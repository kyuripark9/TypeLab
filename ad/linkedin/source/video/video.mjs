/* The LinkedIn video: the demo recording (ad/Amibes-Display-demo.mp4, 3:29) cut to about a minute, the whole screen
   as recorded (16:9, nothing cropped), played faster where it waits, with one short caption per step of making a font
   and a closing card. Writes ../../video/TypeLab-LinkedIn-video.mp4 and a cover picture beside it.

   Needs a headless Chrome on CDP_PORT (tools/browser/chrome.sh; it draws the captions) and the Swift compiler.
     CDP_PORT=9371 tools/node.sh node ad/linkedin/source/video/video.mjs [--stills]      (from the repository root)
   --stills also writes a picture from the middle of each step into .work/ to look at. */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { openTab, sleep } from '../../../../tools/browser/cdp.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../../../..');
const DEMO = resolve(ROOT, 'ad/Amibes-Display-demo.mp4');
const OUT = resolve(HERE, '../../video');
const WORK = resolve(HERE, '.work');
const STILLS = process.argv.includes('--stills');
mkdirSync(OUT, { recursive: true }); mkdirSync(WORK, { recursive: true });

const FPS = 30, W = 1920, H = 1080;
const FADE = 8;                      // frames: a caption in and out, and a cut between two stretches of the demo

/* ---------- the steps ----------
   takes: stretches of the demo, from/to in seconds, played `speed` times as fast, held still `hold` seconds at the
   end; one that starts where the last ended runs on without a cut.
   at: where the caption sits, its left edge and its foot (the editor's canvas has room at its lower left). */
const AT = [322, 936];
const scenes = [
  { id: 'hook', lines: ['I designed this font in my browser.', 'Here&rsquo;s how, start to finish &darr;'], at: [56, 1024],
    takes: [{ from: 195, to: 195, hold: 2.8 }] },
  { id: 'style', step: 1, caption: 'Pick a style, type a word',
    takes: [{ from: 69.0, to: 71.4, speed: 1.2 }, { from: 71.4, to: 77.7, speed: 2.5 }] },
  { id: 'sliders', step: 2, caption: 'Shape it with sliders',
    takes: [{ from: 77.7, to: 109.8, speed: 3 }] },
  { id: 'grid', step: 3, caption: 'Refine one letter on its grid',
    takes: [{ from: 109.8, to: 124.6, speed: 2.4 }] },
  { id: 'points', step: 4, caption: 'Redraw any point',
    takes: [{ from: 124.6, to: 138.6, speed: 2.5 }] },
  { id: 'effects', step: 5, caption: 'Try effects',
    takes: [{ from: 138.6, to: 151.0, speed: 2.4 }] },
  { id: 'save', step: 6, caption: 'Save it to your library', at: [322, 840],
    takes: [{ from: 151.0, to: 160.8, speed: 2 }] },
  { id: 'export', step: 7, caption: 'Export a real font family', at: [346, 1012],
    takes: [{ from: 163.4, to: 172.0, speed: 2 }] },
  { id: 'install', step: 8, caption: 'Install it, use it anywhere',
    takes: [{ from: 172.0, to: 186.5, speed: 4.5 }, { from: 186.5, to: 199.4, speed: 3 }, { from: 199.4, to: 207.0, speed: 2, hold: 0.6 }] },
  { id: 'end', end: true, takes: [{ hold: 3.2 }] },
];

/* ---------- the captions, drawn by Chrome on a clear background ---------- */
const lineup = readFileSync(resolve(ROOT, 'client/fonts/Lineup.otf')).toString('base64');
const CSS = `
@font-face { font-family: "TypeLab Lineup"; src: url(data:font/otf;base64,${lineup}) format("opentype"); }
:root { --paper: #fef5ec; --ink: #201f1d; --ink-2: #46423d; --marker: #f7f780;
  --ui: "Manrope", system-ui, sans-serif; --mono: "Geist Mono", ui-monospace, monospace; --logo: "TypeLab Lineup", Georgia, serif; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background: transparent; -webkit-font-smoothing: antialiased; }
.f { width: ${W}px; height: ${H}px; position: relative; display: none; }
.f.on { display: block; }
.pill { position: absolute; display: flex; align-items: center; gap: 18px; padding: 12px 32px 12px 12px; border-radius: 99px;
  background: var(--ink); color: #fff; font: 700 38px/1 var(--ui); letter-spacing: -.015em; white-space: nowrap;
  box-shadow: 0 0 0 2px rgba(254,245,236,.9), 0 12px 30px -10px rgba(0,0,0,.45); }
.pill b { width: 52px; height: 52px; border-radius: 50%; background: var(--marker); color: var(--ink); font: 700 30px/52px var(--ui); text-align: center; }
.say { position: absolute; padding: 26px 40px 30px; border-radius: 28px; background: var(--ink); color: #fff;
  box-shadow: 0 0 0 2px rgba(254,245,236,.9), 0 16px 36px -12px rgba(0,0,0,.5); }
.say p { font: 700 54px/1.15 var(--ui); letter-spacing: -.02em; white-space: nowrap; }
.say p + p { font-weight: 500; font-size: 38px; color: var(--marker); margin-top: 10px; }
.end { background: var(--paper); display: none; flex-direction: column; align-items: center; justify-content: center; gap: 44px; }
.end.on { display: flex; }
.end .mark { font: 400 150px/1 var(--logo); letter-spacing: .04em; color: var(--ink); }
.end .url { font: 700 48px/1 var(--ui); letter-spacing: -.01em; color: var(--ink); background: var(--marker); padding: 22px 40px; border-radius: 99px; box-shadow: inset 0 0 0 2px var(--ink); }
.end .free { font: 500 34px/1 var(--ui); color: var(--ink-2); }
`;
const pos = s => { const [x, y] = s.at ?? AT; return `left:${x}px;bottom:${H - y}px`; };
const page = s => s.end
  ? `<div class="f end" id="${s.id}"><div class="mark">TYPELAB</div><div class="url">typelab.ink</div><div class="free">Free to try</div></div>`
  : s.lines
    ? `<div class="f" id="${s.id}"><div class="say" style="${pos(s)}">${s.lines.map(l => `<p>${l}</p>`).join('')}</div></div>`
    : `<div class="f" id="${s.id}"><div class="pill" style="${pos(s)}"><b>${s.step}</b>${s.caption}</div></div>`;
writeFileSync(resolve(WORK, 'captions.html'), `<!doctype html><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@500;700&family=Geist+Mono:wght@500&display=block">
<style>${CSS}</style>${scenes.map(page).join('\n')}`);

const tab = await openTab({ width: W, height: H, skipIntro: false, skipGuide: false });
await tab.send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
await tab.go(pathToFileURL(resolve(WORK, 'captions.html')).href, 1500);
await tab.ev('document.fonts.ready.then(() => 1)');
console.log(await tab.ev(`['Manrope','TypeLab Lineup'].map(f => f + ': ' + document.fonts.check('500 20px "' + f + '"')).join(', ')`));
for (const s of scenes) {
  await tab.ev(`document.querySelectorAll('.f').forEach(f => f.classList.toggle('on', f.id === ${JSON.stringify(s.id)}))`);
  await sleep(150);
  const r = await tab.send('Page.captureScreenshot', { format: 'png' });
  s.png = resolve(WORK, `cap-${s.id}.png`);
  writeFileSync(s.png, Buffer.from(r.result.data, 'base64'));
}
await tab.close();

/* ---------- the timeline: the demo's frame, its caption over it ---------- */
const frames = [];
let lastVideo = null, lastCap = null, lastTo = null;
for (const s of scenes) {
  s.start = frames.length;
  s.takes.forEach((take, ti) => {
    const speed = take.speed ?? 1;
    const n = s.end ? 0 : Math.round((take.to - take.from) / speed * FPS), all = n + Math.round((take.hold ?? 0) * FPS);
    const cut = lastVideo && !s.end && Math.abs(take.from - lastTo) > 0.05;   // a jump in the demo: cross-fade it
    for (let i = 0; i < all; i++) {
      const fresh = lastCap && ti === 0 && i < FADE ? (i + 1) / (FADE + 1) : 1; // the caption coming in (the first is there from the start)
      const a = cut && i < FADE ? (i + 1) / (FADE + 1) : 1;
      const layers = [];
      if (s.end) {
        if (fresh < 1) layers.push(lastVideo, { src: s.png, a: fresh });
        else layers.push({ src: s.png });
      } else {
        const video = { t: take.from + Math.min(i, n) * speed / FPS };
        if (a < 1) layers.push(lastVideo, { ...video, a }); else layers.push(video);
        if (fresh < 1 && lastCap) layers.push({ ...lastCap, a: 1 - fresh });
        layers.push({ src: s.png, a: fresh });
        if (i === all - 1) lastVideo = video;
      }
      frames.push(layers);
    }
    lastTo = take.to ?? lastTo;
  });
  lastCap = { src: s.png };
}
const total = frames.length;

const stills = [[Math.round(1.0 * FPS), resolve(OUT, 'TypeLab-LinkedIn-video-cover.png')]];
if (STILLS) scenes.forEach((s, k) => {
  const next = scenes[k + 1]?.start ?? total;
  stills.push([Math.round((s.start + next) / 2), resolve(WORK, `still-${s.id}.png`)]);
});
const mp4 = resolve(OUT, 'TypeLab-LinkedIn-video.mp4');
writeFileSync(resolve(WORK, 'edl.json'), JSON.stringify({ w: W, h: H, fps: FPS, out: mp4, bitrate: 10_000_000, video: DEMO, frames, stills }));
console.log(`${total} frames, ${(total / FPS).toFixed(1)} s`);

/* ---------- encode ---------- */
const bin = resolve(WORK, 'reel');
if (!existsSync(bin) || statSync(bin).mtimeMs < statSync(resolve(HERE, 'reel.swift')).mtimeMs)
  execFileSync('swiftc', ['-O', resolve(HERE, 'reel.swift'), '-o', bin], { stdio: 'inherit' });
execFileSync(bin, [resolve(WORK, 'edl.json')], { stdio: 'inherit' });
console.log(mp4, (statSync(mp4).size / 1e6).toFixed(1) + ' MB');
process.exit(0);
