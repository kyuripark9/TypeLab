/* The LinkedIn carousel: eight 1080×1350 slides that follow the post as it went up with the video (ad/linkedin/post.md,
   "AI is changing what it means to be a designer"): the hook, TypeLab in a line, its four bullets (22 typefaces, 55
   controls and History, the construction grid and Points, effects, library and export), and why I built it with what I learned. In TypeLab's own look
   (cream graph paper, warm ink, one lemon highlighter, a hot red for a note in the margin); every specimen drawn by
   TypeLab's engine, and the app shown in real screenshots, whole. Made to be read on a phone, where a slide shows
   about 390 px wide: one idea a slide, titles about 80 to 90 px, nothing under 20 px, and a line at the foot of each
   slide that gives a reason to swipe to the next. Writes slides.html beside this file; capture.mjs turns it into
   PNGs and a PDF.

     tools/node.sh node --import tsx ad/linkedin/source/build.mts      (from the repository root) */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildFont, card, design, word } from './letters.mts';
import { CONTROLS, choicesOff, controlOff, type ControlKey } from '../../../shared/content/controls.ts';
import type { Params } from '../../../shared/params/index.ts';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../../..');
const INTRO = resolve(ROOT, 'Asset/intro');
const TOTAL = 8;
const lineup = readFileSync(resolve(ROOT, 'client/fonts/Lineup.otf')).toString('base64');
const mine = (name: string, sets: string[] = []) => design(`${INTRO}/${name}.typelab.json`, sets);

/** A slide's frame: the logo and its number at the top; the address, and the reason to swipe on, at the foot. */
function slide(n: number, body: string, next: string, cls = '') {
  const no = String(n).padStart(2, '0');
  return `<section class="slide ${cls}" id="s${no}">
  <header class="top"><span class="logo">TYPELAB</span><span class="num">${no} / ${String(TOTAL).padStart(2, '0')}</span></header>
  ${body}
  <footer class="foot"><span>typelab.ink</span><span class="next">${next}</span></footer>
</section>`;
}
const label = (t: string) => `<div class="label"><i></i>${t}</div>`;

/** A card with a few settings, warning when one of them isn't on that card's panel (a slide shows only what the app offers). */
async function look(id: string, sets: string[] = []) {
  const p = await card(id, sets);
  for (const s of sets) {
    const k = s.split('=')[0] as ControlKey;
    if (k in CONTROLS && controlOff(k, p)) console.warn(`${id}: ${k} is off on this card`);
  }
  if (choicesOff(p, 'fill').has(p.fill)) console.warn(`${id}: fill ${p.fill} is off on this card`);
  return p;
}
/** The largest size up to `cap` at which `text` stays within `max` px. */
function fit(p: Params, text: string, cap: number, max: number) {
  while (word(p, text, cap, { tight: true }).w > max && cap > 16) cap -= 1;
  return cap;
}
/** A numbered marker on a screenshot, at a share of its width and height, and the list that says what each is. */
const pin = (n: number, x: number, y: number) => `<span class="pinmark" style="left:${x}%;top:${y}%">${n}</span>`;
const legend = (items: string[], start = 1) => `<ol class="legend">${items.map((t, i) => `<li><span class="pinmark">${i + start}</span>${t}</li>`).join('')}</ol>`;

/* ---------- 01 The hook: the T of TypeLab's logo in the inspector, on its construction grid, the pointer on a serif ---------- */
function hook() {
  // img/tgrid.png: the design Lineup (the logo's face) opened in the app, T in Parts with its construction grid, the
  // pointer resting on the foot serif, which the inspector lights (both serifs, pale under the grid) for a moment.
  // The pointer is drawn over it where it was (a screenshot leaves it out): 600, 633 of the window, the crop at 212, 52.
  return slide(1, `
  <figure class="shot hero"><img src="img/tgrid.png" alt=""><svg class="cursor" style="left:${(600 - 212) / 816 * 100}%;top:${(633 - 52) / 752 * 100}%" viewBox="0 0 24 34" width="34" height="48"><path d="M2 2v26l7-6 5 10 5-2.4-5-9.6h9z" fill="#201f1d" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg></figure>
  <h1>AI is changing what it means <span class="mk">to be a designer.</span></h1>`,
  'Here&rsquo;s what I built &rarr;', 'hook');
}

/* ---------- 02 Meet TypeLab: a month, almost a thousand contributions, the editor as it is ---------- */
function meet() {
  return slide(2, `
  ${label('Meet TypeLab')}
  <h2>My first <span class="mk">AI-native</span> project.</h2>
  <p class="body">A font design tool that lets you rapidly prototype new font designs.</p>
  <figure class="shot full"><img src="img/editor.png" alt=""></figure>
  <div class="stats">
    <div><b>1</b><span>month</span></div>
    <div><b>~1,000</b><span>GitHub contributions</span></div>
  </div>`,
  'What it does &rarr;');
}

/* ---------- 03 22 original typefaces: each one's name in its own letters ---------- */
const OWN: [string, string, string][] = [
  ['grotesque', 'Mainline', 'Neo Grotesque'], ['humanist', 'Parlance', 'Humanist'], ['geometric', 'Compass', 'Geometric'],
  ['soft', 'Cotton', 'Rounded'], ['industrial', 'Turnpike', 'Industrial'], ['squircle', 'Orbital', 'Superellipse'],
  ['chunkyround', 'Gumdrop', 'Chunky Rounded'], ['block', 'Bulwark', 'Block'],
  ['serif', 'Almanac', 'Transitional'], ['oldstyle', 'Vellum', 'Old Style'], ['didone', 'Couture', 'Didone'],
  ['serifitalic', 'Sonnet', 'Serif Italic'], ['fatface', 'Ballyhoo', 'Fat Face'],
  ['softslab', 'Hearth', 'Soft Slab'], ['woodtype', 'Timber', 'Wood Type'], ['code', 'Kernel', 'Code'], ['typewriter', 'Dispatch', 'Typewriter'],
  ['comic', 'Funnies', 'Comic'], ['casual', 'Jotter', 'Casual'], ['informal', 'Boardwalk', 'Retro Script'],
  ['chancery', 'Serenade', 'Formal Script'], ['blackletter', 'Cathedral', 'Blackletter']
];
async function typefaces() {
  let wall = '';
  for (const [id, name] of OWN) wall += `<span class="own">${word(await look(id), name, 40, { tight: true, top: 1.12, bot: 0.34 }).svg}</span>`;
  return slide(3, `
  ${label('Start')}
  <h2>Start from <span class="mk">22 original typefaces.</span></h2>
  <div class="sheet wall">${wall}</div>
  <p class="body">From sans to script, every one TypeLab&rsquo;s own, free under the Open Font License.</p>`,
  'Then make it yours &rarr;');
}

/* ---------- 04 55 controls: "Typography" on the Soft Slab card reshaped step by step, and the same steps in History ---------- */
async function controls() {
  // each step adds to the ones before it, as the panel shows it: a picked choice or a slider (the same steps were made in
  // the app on this card for the History beside them, img/history.png)
  const steps: [string, string, string[], 'card' | 'pick' | 'slider'][] = [
    ['Start', 'Soft Slab', [], 'card'],
    ['Letter a, g', 'Single &middot; Two-storey', ['story=single', 'gForm=double'], 'pick'],
    ['Width', '100', ['width=1'], 'slider'],
    ['Facets', '100', ['chamfer=1'], 'slider'],
    ['Slant', '60', ['slant=0.6'], 'slider']
  ];
  const ps: Params[] = [];
  let sets: string[] = [];
  for (const [, , add] of steps) { sets = [...sets, ...add]; ps.push(await look('softslab', sets)); }
  const cap = Math.min(...ps.map(p => fit(p, 'Typography', 64, 560)));
  const rows = steps.map(([name, value, , kind], i) => {
    const ctl = kind === 'slider'
      ? `<span class="cn">${name}</span><span class="track"><b style="width:${value}%"></b><i style="left:${value}%"></i></span><b class="cvv">${value}</b>`
      : `<span class="cn">${name}</span><span class="pick${kind === 'card' ? ' card' : ''}">${value}</span>`;
    return `<div class="srow2"><div class="ctl2">${ctl}</div>${word(ps[i], 'Typography', cap, { tight: true, top: 1.06, bot: 0.34 }).svg}</div>`;
  }).join('');
  return slide(4, `
  ${label('Reshape')}
  <h2>Reshape every letter with <span class="mk">55 controls.</span></h2>
  <div class="reshape">
    <div class="sheet sliders2">${rows}</div>
    <div class="histcol">
      <figure class="hshot"><img src="img/history.png" alt=""></figure>
      <p class="hnote">Every step stays in <b>History</b>. Go back to any of them.</p>
    </div>
  </div>`,
  'Or go letter by letter &rarr;');
}

/* ---------- 05 Redraw a letter: its construction grid taken in hand, and its points (the app, from a test server) ---------- */
function points() {
  return slide(5, `
  ${label('Grid &amp; points')}
  <h2>Redraw any letter, <span class="mk">on its grid or point by point.</span></h2>
  <div class="pair">
    <figure class="shot g1">${pin(1, 56.5, 39)}${pin(2, 38.4, 56.5)}<img src="img/grid.png" alt=""></figure>
    <figure class="shot g2">${pin(3, 54.6, 29.6)}${pin(4, 48.1, 4.4)}<img src="img/points.png" alt=""></figure>
  </div>
  ${legend(['Drag the grid&rsquo;s lines and circles', 'Letters built on it change too', 'Or move each point and handle', 'Only c: one letter alone'])}`,
  'Then add texture &rarr;');
}

/* ---------- 06 Effects: twelve of them, each on a card where it reads well ---------- */
async function effects() {
  const fx: [string, string, string[]][] = [
    ['Halftone', 'woodtype', ['fill=halftone']], ['Pixels', 'grotesque', ['fill=pixels', 'module=0.25']], ['Rough edges', 'softslab', ['rough=0.8']],
    ['Dots', 'chunkyround', ['fill=dots']], ['Hexagons', 'fatface', ['fill=hex']], ['Blobs', 'woodtype', ['fill=blobs', 'module=0.6']],
    ['Liquid', 'grotesque', ['fill=liquid', 'module=0.2']], ['Lines', 'softslab', ['fill=lines']], ['Shadow', 'softslab', ['fill=shadow']],
    ['Outline', 'grotesque', ['fill=outline']], ['Wireframe', 'fatface', ['fill=wire']], ['Slice', 'didone', ['slice=0.6']]
  ];
  let tiles = '';
  for (const [name, id, sets] of fx) {
    const p = await look(id, sets);
    tiles += `<div class="fxt"><span class="fxname">${name}</span>${word(p, 'Type', fit(p, 'Type', 74, 240), { tight: true, top: 1.08, bot: 0.3 }).svg}</div>`;
  }
  return slide(6, `
  ${label('Effects')}
  <h2>Add effects like halftone, pixels and <span class="mk">rough print edges.</span></h2>
  <div class="fxgrid">${tiles}</div>`,
  'Then keep it &rarr;');
}

/* ---------- 07 Library and export: My designs, and the Export window with a family's weights and italics picked; beside
   the fonts, the window's other files: every letter as an .svg to edit elsewhere, and the design file (.json) that opens
   again in TypeLab (Open design file…) ---------- */
function library() {
  const fmt = (ext: string, what: string) => `<span class="fmt"><b>${ext}</b>${what}</span>`;
  return slide(7, `
  ${label('Library &amp; export')}
  <h2>One library. <span class="mk">Real fonts out.</span></h2>
  <div class="lib">
    <figure class="shot ui">${pin(1, 25.7, 19.5)}<img src="img/library.png" alt=""></figure>
    <figure class="shot dlg">${pin(2, 10.5, 44)}${pin(3, 98, 33.5)}${pin(4, 93, 89.3)}<img src="img/export.png" alt=""></figure>
  </div>
  ${legend(['Keep your fonts in one library', 'Choose the weights and italics for each family', 'Download real .otf fonts to install and type with',
    `<div class="more"><span>Or download files to keep editing</span>${fmt('.svg', 'Every letter as outlines, to edit in Illustrator or Figma')}${fmt('.json', 'The design file, to open again in TypeLab and keep going')}</div>`])}`,
  'Why I built it &rarr;');
}

/* ---------- 08 Why I built it, and what I learned ---------- */
async function why() {
  const tries: [string, string[]][] = [
    ['grotesque', ['width=1', 'weight=1']], ['didone', ['width=0', 'weight=0.9']], ['squircle', ['chamfer=1']],
    ['oldstyle', []], ['chancery', []], ['woodtype', ['fill=halftone']]
  ];
  let tiles = '';
  for (const [i, [id, sets]] of tries.entries()) {
    const p = await look(id, sets);
    tiles += `<div class="try${i === 1 ? ' on' : ''}">${word(p, 'Vision', fit(p, 'Vision', 48, 240), { tight: true, top: 1.12, bot: 0.34 }).svg}${i === 1 ? '<span class="note n8">this one</span>' : ''}</div>`;
  }
  const tools = ['Figma', 'Blender', 'Adobe suite'].map(t => `<span>${t}</span>`).join('') + '<span class="ai">+ AI</span>';
  return slide(8, `
  ${label('Why I built it')}
  <h2 class="h2m">The hardest step is always <span class="mk">a coherent first vision.</span></h2>
  <p class="body">I&rsquo;ve faced it again and again designing typefaces. TypeLab helps you get past it.</p>
  <div class="tries">${tiles}</div>
  <div class="learned">
    <div class="tools">${tools}</div>
    <p class="lead">There has never been an easier time to express your creative vision <span class="mk">this vividly and quickly.</span> The rigorous design taste I developed before AI will continue to be useful in the future.</p>
  </div>
  <div class="cta"><span class="url">typelab.ink</span><span class="go">Try it in your browser &rarr;</span></div>`,
  'Thank you!', 'last');
}

const CSS = `
@font-face { font-family: "TypeLab Lineup"; src: url(data:font/otf;base64,${lineup}) format("opentype"); }
:root {
  --paper: #fef5ec; --surface: #fdfaf6; --well: #f8f1e9;
  --ink: #201f1d; --ink-2: #46423d; --ink-3: #6b655e; --line: #e9e1d8; --line-2: #d6cec6;
  --marker: #f7f780; --custom: #ff034a;
  --ui: "Manrope", system-ui, sans-serif; --serif: "Gambetta", Georgia, serif; --mono: "Geist Mono", ui-monospace, monospace;
  --hand: "Just Me Again Down Here", cursive; --logo: "TypeLab Lineup", Georgia, serif;
  --grain: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='g' x='0' y='0' width='100%' height='100%' color-interpolation-filters='sRGB'><feTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' seed='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .125 0 0 0 0 .122 0 0 0 0 .114 1 0 0 0 0'/><feComponentTransfer><feFuncA type='table' tableValues='.14 .13 .12 .1 .08 .05 .02 .005 0 0 0 0 0 0 0 0 0 0 0 0 0'/></feComponentTransfer></filter><rect width='100%' height='100%' filter='url(%23g)'/></svg>");
}
* { box-sizing: border-box; margin: 0; padding: 0; }
html { background: #d9d2ca; }
body { font: 500 36px/1.35 var(--ui); color: var(--ink); letter-spacing: -.01em; -webkit-font-smoothing: antialiased; display: grid; gap: 40px; justify-content: center; padding: 40px 0; }
.slide { width: 1080px; height: 1350px; position: relative; overflow: hidden; padding: 136px 72px 150px; display: flex; flex-direction: column; gap: 34px;
  background: linear-gradient(to right, rgba(32,31,29,.045) 1px, transparent 1px) 0 0 / 54px 54px,
              linear-gradient(to bottom, rgba(32,31,29,.045) 1px, transparent 1px) 0 0 / 54px 54px,
              var(--grain),
              radial-gradient(60% 55% at 16% 20%, rgba(32,31,29,.035), transparent 70%),
              radial-gradient(55% 60% at 86% 78%, rgba(32,31,29,.04), transparent 70%),
              var(--paper); }
.top, .foot { position: absolute; left: 72px; right: 72px; display: flex; justify-content: space-between; align-items: center; }
.top { top: 52px; padding-bottom: 20px; border-bottom: 2px solid var(--ink); font: 500 22px/1 var(--mono); letter-spacing: .06em; color: var(--ink-2); }
.logo { font: 400 34px/1 var(--logo); letter-spacing: .04em; color: var(--ink); }
.foot { bottom: 48px; font: 500 22px/1 var(--mono); letter-spacing: .06em; color: var(--ink-2); text-transform: uppercase; }
.next { font: 700 26px/1 var(--ui); letter-spacing: -.01em; text-transform: none; color: var(--ink); background: var(--marker); padding: 16px 26px; border-radius: 99px; box-shadow: inset 0 0 0 2px var(--ink); }
.label { display: flex; align-items: center; gap: 14px; font: 500 22px/1 var(--mono); letter-spacing: .14em; text-transform: uppercase; color: var(--ink); flex: none; }
.label i { width: 18px; height: 18px; background: var(--marker); box-shadow: inset 0 0 0 2px var(--ink); }
h1, h2 { font-family: var(--serif); font-weight: 450; letter-spacing: -.028em; line-height: 1.02; color: var(--ink); text-wrap: balance; flex: none; }
h1 { font-size: 92px; }
h2 { font-size: 84px; }
.mk { background: linear-gradient(transparent 52%, var(--marker) 52%, var(--marker) 94%, transparent 94%); -webkit-box-decoration-break: clone; box-decoration-break: clone; padding: 0 .06em; margin: 0 -.06em; }
.body { font-size: 34px; line-height: 1.35; color: var(--ink-2); text-wrap: pretty; flex: none; }
.sheet { background: var(--surface); box-shadow: 0 0 0 2px var(--line-2); flex: none; }
.note { position: absolute; font: 400 54px/1 var(--hand); color: var(--custom); transform: rotate(-4deg); white-space: nowrap; }
svg.w { display: block; }

/* screenshots, whole, with numbered marks */
.shot { position: relative; flex: none; background: var(--surface); box-shadow: 0 0 0 2px var(--line-2), 0 24px 48px -16px rgba(32,31,29,.32); }
.shot img { display: block; width: 100%; }
.shot.wide { margin: 0 -36px; }
.pinmark { position: absolute; width: 38px; height: 38px; margin: -19px 0 0 -19px; border-radius: 50%; background: var(--ink); color: #fff; font: 700 20px/38px var(--ui); font-variant-numeric: tabular-nums; letter-spacing: 0; text-align: center; box-shadow: 0 0 0 2.5px #fff; z-index: 2; }
.legend { list-style: none; display: flex; flex-direction: column; gap: 16px; flex: none; }
.legend li { display: flex; align-items: center; gap: 18px; font-size: 30px; line-height: 1.2; color: var(--ink-2); }
.legend .pinmark { position: static; margin: 0; flex: none; box-shadow: none; }

/* 01 */
.hook { gap: 40px; }
.spec { position: relative; border-top: 2px solid var(--ink); }
.specrow { border-bottom: 1.5px solid var(--line-2); padding: 14px 0; }
.n1 { right: 0; top: 250px; }
.hook h1 { margin-top: auto; }

/* 01 */
.hero { flex: 1; min-height: 0; align-self: center; aspect-ratio: 816 / 752; height: auto; max-height: 820px; }
.hero img { height: 100%; width: auto; }
.cursor { position: absolute; margin: -3px 0 0 -3px; filter: drop-shadow(0 2px 3px rgba(0,0,0,.3)); z-index: 2; }

/* 04 */
.reshape { display: grid; grid-template-columns: 1fr 292px; gap: 26px; align-items: start; flex: none; margin: auto 0; }
.sliders2 { padding: 2px 26px; }
.srow2 { display: flex; flex-direction: column; gap: 4px; border-bottom: 1.5px solid var(--line); padding: 14px 0 10px; }
.srow2:last-child { border-bottom: 0; }
.ctl2 { display: flex; align-items: center; gap: 16px; height: 32px; }
.cn { font: 600 22px/1 var(--ui); color: var(--ink-2); min-width: 128px; }
.ctl2 .track { width: 190px; flex: none; }
.cvv { font: 500 22px/1 var(--mono); color: var(--ink); margin-left: 12px; }
.ctl2 .pick { align-self: center; font-size: 20px; padding: 7px 16px; }
.histcol { display: flex; flex-direction: column; gap: 22px; }
.hshot { box-shadow: 0 24px 48px -20px rgba(32,31,29,.4); }
.hshot img { display: block; width: 100%; }
.hnote { font-size: 28px; line-height: 1.3; color: var(--ink-2); }
.hnote b { color: var(--ink); }

/* 05 */
.pair { position: relative; height: 660px; flex: none; }
.pair .g1 { position: absolute; left: 0; top: 0; width: 700px; }
.pair .g2 { position: absolute; right: -14px; bottom: 0; width: 560px; box-shadow: 0 0 0 2px var(--line-2), 0 30px 60px -18px rgba(32,31,29,.5); }
.pair + .legend { display: grid; grid-template-columns: 1fr 1fr; gap: 14px 20px; }
.pair + .legend li { font-size: 25px; }

/* 02 */
.stats { display: grid; grid-template-columns: 1fr 1.6fr; border-top: 2px solid var(--ink); margin-top: auto; flex: none; }
.stats div { display: flex; align-items: baseline; gap: 16px; padding-top: 22px; }
.stats div + div { border-left: 1.5px solid var(--line-2); padding-left: 32px; }
.stats b { font: 450 96px/1 var(--serif); letter-spacing: -.03em; }
.stats span { font: 500 22px/1.2 var(--mono); letter-spacing: .08em; text-transform: uppercase; color: var(--ink-2); }

/* 03 */
.wall { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 18px 38px; padding: 34px 30px; }

/* 04 */
.sliders { padding: 10px 34px; }
.srow { display: grid; grid-template-columns: 250px 1fr; align-items: center; gap: 40px; border-bottom: 1.5px solid var(--line); padding: 18px 0; }
.srow:last-child { border-bottom: 0; }
.ctl { display: flex; flex-direction: column; gap: 18px; }
.cv { display: flex; justify-content: space-between; align-items: baseline; font: 600 26px/1 var(--ui); color: var(--ink-2); }
.cv b { font: 500 26px/1 var(--mono); color: var(--ink); }
.track { position: relative; height: 6px; background: rgba(32,31,29,.2); border-radius: 6px; }
.track b { position: absolute; left: 0; top: 0; bottom: 0; background: var(--ink); border-radius: 6px; }
.track i { position: absolute; top: 50%; width: 30px; height: 30px; border-radius: 50%; background: #fffdf9; box-shadow: 0 0 0 2px rgba(32,31,29,.85), 0 2px 5px rgba(32,31,29,.2); transform: translate(-50%, -50%); }
.sword { display: flex; }
.pick { font: 600 24px/1 var(--ui); padding: 11px 20px; border-radius: 99px; background: var(--marker); box-shadow: inset 0 0 0 2px var(--ink); align-self: flex-start; }
.pick.card { background: var(--surface); }

/* 06 */
.fxgrid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; flex: none; margin-top: auto; }
.fxt { height: 168px; position: relative; display: flex; align-items: center; justify-content: center; padding-top: 22px; background: var(--surface); box-shadow: 0 0 0 2px var(--line-2); }
.fxname { position: absolute; left: 14px; top: 12px; font: 500 18px/1 var(--mono); letter-spacing: .1em; text-transform: uppercase; color: var(--ink-2); }

/* 07 */
.lib { position: relative; height: 580px; flex: none; }
.legend li:has(.more) { align-items: flex-start; }
.more { display: flex; flex-direction: column; gap: 6px; }
.fmt { display: grid; grid-template-columns: 74px 1fr; font-size: 24px; line-height: 1.3; color: var(--ink-3); }
.fmt b { font-weight: 700; color: var(--ink); }
.lib .ui { position: absolute; left: 0; top: 0; width: 820px; }
.lib .dlg { position: absolute; right: -14px; bottom: 0; width: 560px; box-shadow: 0 0 0 2px var(--line-2), 0 30px 60px -18px rgba(32,31,29,.5); }

/* 08 */
.tries { position: relative; display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-top: auto; flex: none; }
.try { height: 168px; display: flex; align-items: center; justify-content: center; background: var(--surface); box-shadow: 0 0 0 2px var(--line-2); }
.try.on { background: var(--marker); box-shadow: 0 0 0 3px var(--ink); }
.n8 { left: 50%; bottom: 100%; margin: 0 0 14px -60px; font-size: 52px; }

/* 09 */
.tools { display: flex; flex-wrap: wrap; gap: 14px; flex: none; }
.tools span { font: 600 28px/1 var(--ui); padding: 16px 26px; border-radius: 99px; background: var(--surface); box-shadow: inset 0 0 0 2px var(--line-2); color: var(--ink-2); }
.tools .ai { background: var(--marker); box-shadow: inset 0 0 0 2px var(--ink); color: var(--ink); }
.learned { display: flex; flex-direction: column; gap: 40px; margin: auto 0; flex: none; }
.last h2 { font-size: 86px; }
.learned .body.big { border-top: 2px solid var(--ink); padding-top: 32px; }
.body.big { font-size: 40px; color: var(--ink); }
.cta { display: flex; align-items: center; gap: 24px; flex: none; }
.cta .url { font: 450 80px/1 var(--serif); letter-spacing: -.02em; background: var(--marker); padding: 18px 40px 24px; border-radius: 999px; box-shadow: inset 0 0 0 2.5px var(--ink); }
.cta .go { font: 700 32px/1.2 var(--ui); }

/* 08, merged */
.last .h2m { font-size: 66px; }
.last .tries { margin-top: 0; }
.last .try { height: 118px; position: relative; }
.last .n8 { position: absolute; left: auto; top: auto; right: 10px; bottom: 6px; margin: 0; font-size: 36px; transform: rotate(-6deg); }
.learned { gap: 18px; margin: 0; border-top: 2px solid var(--ink); padding-top: 24px; }
.learned .tools span { font-size: 22px; padding: 11px 20px; }
.lead { font: 450 40px/1.14 var(--serif); letter-spacing: -.02em; color: var(--ink); text-wrap: pretty; }
.last .cta { margin-top: auto; }
.last .cta .url { font-size: 60px; padding: 14px 32px 18px; }
.last .cta .go { font-size: 28px; }

@page { size: 1080px 1350px; margin: 0; }
@media print { html, body { background: none; } body { display: block; padding: 0; } .slide { break-after: page; } }
`;

const slides = [hook(), meet(), await typefaces(), await controls(), points(), await effects(), library(), await why()];
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>TypeLab carousel</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@500;600;700&family=Geist+Mono:wght@400;500&family=Just+Me+Again+Down+Here&display=block">
<link rel="stylesheet" href="https://api.fontshare.com/v2/css?f[]=gambetta@1&display=block">
<style>${CSS}</style></head><body>
${slides.join('\n')}
</body></html>`;
writeFileSync(resolve(HERE, 'slides.html'), html);
console.log(resolve(HERE, 'slides.html'), (html.length / 1e6).toFixed(1) + ' MB');
