// The LinkedIn video's encoder: each output frame is a stack of layers, a picture (the captions and frames made by
// video.mjs) or a frame of the demo video at a given second, each a crop drawn into a rect of the frame at an
// opacity; encoded as H.264 MP4. Reads the demo video's frames as it needs them, so nothing is written but the MP4
// and the stills asked for.
//   reel <edl.json>
// edl: { "w": 1080, "h": 1350, "fps": 30, "out": "x.mp4", "bitrate": 9000000, "video": "demo.mp4",
//        "frames": [ [ { "src": "a.png" | "t": 12.3, "crop": [x,y,w,h]?, "dst": [x,y,w,h]?, "a": 1? }, ... ], ... ],
//        "stills": [ [frameIndex, "out.png"], ... ]? }
// crop is in the source's pixels, dst in the frame's, both from the top left; both default to the whole.
import Foundation
import AVFoundation
import CoreGraphics
import ImageIO
import UniformTypeIdentifiers
import CoreVideo

struct Layer: Decodable { let src: String?; let t: Double?; let crop: [Double]?; let dst: [Double]?; let a: Double? }
struct EDL: Decodable { let w: Int; let h: Int; let fps: Int; let out: String; let bitrate: Int?; let video: String; let frames: [[Layer]]; let stills: [[Still]]? }
enum Still: Decodable {
  case n(Int), s(String)
  init(from d: Decoder) throws { let c = try d.singleValueContainer(); if let i = try? c.decode(Int.self) { self = .n(i) } else { self = .s(try c.decode(String.self)) } }
}

let args = CommandLine.arguments
guard args.count > 1, let data = FileManager.default.contents(atPath: args[1]) else { print("usage: reel edl.json"); exit(1) }
let edl = try JSONDecoder().decode(EDL.self, from: data)
var stills: [Int: String] = [:]
for s in edl.stills ?? [] { if case .n(let i) = s[0], case .s(let p) = s[1] { stills[i] = p } }

let outURL = URL(fileURLWithPath: edl.out)
try? FileManager.default.removeItem(at: outURL)
let writer = try AVAssetWriter(outputURL: outURL, fileType: .mp4)
let input = AVAssetWriterInput(mediaType: .video, outputSettings: [
  AVVideoCodecKey: AVVideoCodecType.h264,
  AVVideoWidthKey: edl.w, AVVideoHeightKey: edl.h,
  AVVideoColorPropertiesKey: [
    AVVideoColorPrimariesKey: AVVideoColorPrimaries_ITU_R_709_2,
    AVVideoTransferFunctionKey: AVVideoTransferFunction_ITU_R_709_2,
    AVVideoYCbCrMatrixKey: AVVideoYCbCrMatrix_ITU_R_709_2],
  AVVideoCompressionPropertiesKey: [
    AVVideoAverageBitRateKey: edl.bitrate ?? 9_000_000,
    AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel,
    AVVideoMaxKeyFrameIntervalKey: edl.fps * 2,
    AVVideoExpectedSourceFrameRateKey: edl.fps]
])
input.expectsMediaDataInRealTime = false
let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: input, sourcePixelBufferAttributes: [
  kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA,
  kCVPixelBufferWidthKey as String: edl.w, kCVPixelBufferHeightKey as String: edl.h])
writer.add(input)
writer.startWriting()
writer.startSession(atSourceTime: .zero)

// the demo video, a frame at a time (its frames sit at whole thirtieths of a second)
let asset = AVURLAsset(url: URL(fileURLWithPath: edl.video))
let srcFps = Double(asset.tracks(withMediaType: .video).first?.nominalFrameRate ?? 30)
let gen = AVAssetImageGenerator(asset: asset)
gen.requestedTimeToleranceBefore = .zero; gen.requestedTimeToleranceAfter = .zero
var vcache: [Int: CGImage] = [:], vorder: [Int] = []
func frame(_ t: Double) -> CGImage? {
  let k = Int((t * srcFps).rounded())
  if let i = vcache[k] { return i }
  guard let i = try? gen.copyCGImage(at: CMTime(value: CMTimeValue(k), timescale: CMTimeScale(srcFps)), actualTime: nil) else { print("no frame at \(t)"); return nil }
  vcache[k] = i; vorder.append(k)
  if vorder.count > 8 { vcache.removeValue(forKey: vorder.removeFirst()) }
  return i
}
var pcache: [String: CGImage] = [:]
func picture(_ path: String) -> CGImage? {
  if let i = pcache[path] { return i }
  guard let s = CGImageSourceCreateWithURL(URL(fileURLWithPath: path) as CFURL, nil),
        let i = CGImageSourceCreateImageAtIndex(s, 0, [kCGImageSourceShouldCache: true] as CFDictionary) else { print("can't read \(path)"); return nil }
  pcache[path] = i
  return i
}

let space = CGColorSpace(name: CGColorSpace.sRGB)!
let H = Double(edl.h)
for (n, layers) in edl.frames.enumerated() {
  while !input.isReadyForMoreMediaData { usleep(2000) }
  var pb: CVPixelBuffer?
  CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &pb)
  guard let buf = pb else { print("no buffer"); exit(1) }
  CVPixelBufferLockBaseAddress(buf, [])
  let ctx = CGContext(data: CVPixelBufferGetBaseAddress(buf), width: edl.w, height: edl.h, bitsPerComponent: 8,
                      bytesPerRow: CVPixelBufferGetBytesPerRow(buf), space: space,
                      bitmapInfo: CGImageAlphaInfo.premultipliedFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue)!
  ctx.interpolationQuality = .high
  ctx.setFillColor(red: 0.996, green: 0.961, blue: 0.925, alpha: 1)
  ctx.fill(CGRect(x: 0, y: 0, width: edl.w, height: edl.h))
  for l in layers {
    guard let img = l.src.map(picture) ?? l.t.map(frame) ?? nil else { continue }
    let iw = Double(img.width), ih = Double(img.height)
    let c = l.crop ?? [0, 0, iw, ih]
    let d = l.dst ?? [0, 0, Double(edl.w), H]
    // the whole picture scaled so that the crop lands on dst, clipped to dst
    let sx = d[2] / c[2], sy = d[3] / c[3]
    let rect = CGRect(x: d[0] - c[0] * sx, y: H - (d[1] - c[1] * sy) - ih * sy, width: iw * sx, height: ih * sy)
    ctx.saveGState()
    ctx.clip(to: CGRect(x: d[0], y: H - d[1] - d[3], width: d[2], height: d[3]))
    ctx.setAlpha(CGFloat(l.a ?? 1))
    ctx.draw(img, in: rect)
    ctx.restoreGState()
  }
  if let path = stills[n], let img = ctx.makeImage() {
    let d = CGImageDestinationCreateWithURL(URL(fileURLWithPath: path) as CFURL, UTType.png.identifier as CFString, 1, nil)!
    CGImageDestinationAddImage(d, img, nil); CGImageDestinationFinalize(d)
  }
  CVPixelBufferUnlockBaseAddress(buf, [])
  adaptor.append(buf, withPresentationTime: CMTime(value: CMTimeValue(n), timescale: CMTimeScale(edl.fps)))
  if n % 300 == 0 { print("frame \(n)/\(edl.frames.count)") }
}
input.markAsFinished()
let done = DispatchSemaphore(value: 0)
writer.finishWriting { done.signal() }
done.wait()
print(writer.status == .completed ? "wrote \(edl.out)" : "failed: \(String(describing: writer.error))")
