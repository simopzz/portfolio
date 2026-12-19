// Draws the images of the GitHub profile README (the simopzz/simopzz repo) in the site's marker style.
// GitHub shows them through <img>, where web fonts and scripts don't load, so the lettering is
// converted to outlines and the motion is CSS only. Usage: node scripts/profile-images.mjs [output folder]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import * as fontkit from 'fontkit';
import { site } from '../src/site.ts';

const root = resolve(import.meta.dirname, '..');
const out = resolve(process.argv[2] ?? resolve(root, '../simopzz/assets'));

const css = readFileSync(resolve(root, 'src/styles/global.css'), 'utf8');
const color = (name) => {
  const m = css.match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`));
  if (!m) throw new Error(`--${name} not found in global.css`);
  return m[1];
};
const [paper, ink, ink2, grid, yellow, pink, teal] = ['paper', 'ink', 'ink-2', 'grid', 'yellow', 'pink', 'teal'].map(color);

const hand = fontkit.create(readFileSync(resolve(root, 'public/fonts/caveat-brush.woff2')));

// text as outlines; `bold` thickens them, as the browser does for Caveat Brush on the site
function text(x, y, str, size, { anchor = 'middle', fill = ink, bold = 0 } = {}) {
  const run = hand.layout(str);
  if (run.glyphs.some((g) => g.id === 0)) throw new Error(`Caveat Brush has no glyph for part of "${str}"`);
  const k = size / hand.unitsPerEm;
  const width = run.positions.reduce((n, p) => n + p.xAdvance, 0) * k;
  let pen = x - (anchor === 'middle' ? width / 2 : anchor === 'end' ? width : 0);
  let d = '';
  run.glyphs.forEach((g, i) => {
    const p = run.positions[i];
    d += g.path.scale(k, -k).translate(pen + p.xOffset * k, y - p.yOffset * k).toSVG();
    pen += p.xAdvance * k;
  });
  d = d.replace(/-?\d+\.\d+/g, (n) => String(+(+n).toFixed(1)));
  const stroke = bold ? ` stroke="${fill}" stroke-width="${bold}" stroke-linejoin="round"` : '';
  return { width, svg: `<path d="${d}" fill="${fill}"${stroke}/>` };
}

const line = (d, w = 2.4) => `<path class="ln" pathLength="1" d="${d}" stroke-width="${w}"/>`;
const dashed = (d) => `<path class="late" d="${d}" stroke-width="2.4" stroke-dasharray="9 7"/>`;
const rect = (x, y, w, h) => `M${x} ${y}H${x + w}V${y + h}H${x}Z`;
const head = (x, y, deg) => `<path class="late" transform="translate(${x} ${y}) rotate(${deg})" d="M0 0L-12 -5.5V5.5Z" fill="${ink}" stroke="none"/>`;
const solid = (d) => `<path d="${d}" fill="${paper}" stroke="none"/>`;

function sheet({ w, h, title, under = '', lines = '', words }) {
  const edge = `M7 8L${w - 9} 6L${w - 6} ${h - 9}L9 ${h - 6}Z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img">
<title>${title}</title>
<defs>
<pattern id="grid" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M0 .5H26M.5 0V26" stroke="${grid}"/></pattern>
<linearGradient id="feather"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".025" stop-color="#fff"/><stop offset=".975" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<mask id="ends" maskContentUnits="objectBoundingBox"><path d="M0 0H1V1H0Z" fill="url(#feather)"/></mask>
<filter id="rough" filterUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}"><feTurbulence type="fractalNoise" baseFrequency=".025" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter>
</defs>
<style>
@media (prefers-reduced-motion: no-preference) {
.swipe { transform-box: fill-box; transform-origin: left; animation: swipe .7s .2s cubic-bezier(.65,0,.35,1) backwards }
.ln { animation: draw 1.6s cubic-bezier(.65,0,.35,1) backwards }
.late { animation: show .6s 1.2s backwards }
}
@keyframes swipe { from { transform: scaleX(0) } }
@keyframes draw { from { stroke-dasharray: 1 1; stroke-dashoffset: 1 } to { stroke-dasharray: 1 1; stroke-dashoffset: 0 } }
@keyframes show { from { opacity: 0 } }
</style>
<g filter="url(#rough)"><path d="${edge}" fill="${paper}"/><path d="${edge}" fill="url(#grid)"/><path d="${edge}" fill="none" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/></g>
${under}
<g filter="url(#rough)" fill="none" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round">${lines}</g>
${words}
</svg>
`;
}

const swipe = (x, y, w, h, fill) => `<g mask="url(#ends)"><path class="swipe" d="${rect(x, y, w, h)}" fill="${fill}"/></g>`;

function banner() {
  const name = text(48, 122, site.name, 104, { anchor: 'start' });
  const [title, field] = site.role.split(' — ');
  return sheet({
    w: 846, h: 250, title: `${site.name}, ${site.role}`,
    words: `<g transform="rotate(-1.5 48 122)">${swipe(36, 74, name.width + 24, 56, yellow)}${name.svg}</g>
${text(50, 178, title, 36, { anchor: 'start', bold: 0.9 }).svg}
${text(50, 217, field, 32, { anchor: 'start', fill: ink2 }).svg}`,
  });
}

const label = (x, y, s) => text(x, y, s, 27, { bold: 0.8 }).svg;
const sub = (x, y, s, o) => `<g class="late">${text(x, y, s, 20, { fill: ink2, ...o }).svg}</g>`;
const db = (x, y, w, h) => {
  const a = `A${w / 2} 11 0 0`;
  const d = `M${x} ${y + 11}${a} 1 ${x + w} ${y + 11}V${y + h - 11}${a} 1 ${x} ${y + h - 11}Z`;
  return solid(d) + line(d, 3.2) + line(`M${x} ${y + 11}${a} 0 ${x + w} ${y + 11}`);
};
const box = (x, y, w, h) => solid(rect(x, y, w, h)) + line(rect(x, y, w, h), 3.2);

const dandori = () => sheet({
  w: 680, h: 250, title: 'dandori: the agent proposes, you approve; runs go to Claude, data lives in PostgreSQL',
  under: swipe(258, 104, 146, 24, teal),
  lines: box(34, 80, 92, 90) + line(rect(246, 70, 170, 110), 3.2)
    + solid(rect(498, 34, 148, 72)) + dashed(rect(498, 34, 148, 72)) + db(498, 142, 148, 78)
    + line('M246 108H132') + head(128, 108, 180) + line('M126 144H240') + head(244, 144, 0)
    + line('M416 98H456V70H492') + head(496, 70, 0) + line('M416 152H456V184H492') + head(496, 184, 0),
  words: label(80, 133, 'YOU') + label(331, 124, 'DANDORI') + sub(331, 154, 'go + htmx')
    + label(572, 70, 'CLAUDE') + sub(572, 92, 'agent runs') + label(572, 187, 'POSTGRES') + sub(572, 208, 'pgvector')
    + sub(186, 98, 'proposes') + sub(186, 166, 'approve'),
});

const tegakko = () => sheet({
  w: 680, h: 250, title: 'tegakko: write on the canvas, then you or Claude grade it; results in IndexedDB steer the next session',
  under: swipe(222, 60, 126, 24, pink),
  lines: box(34, 40, 92, 80) + line(rect(210, 34, 150, 92), 3.2) + box(444, 34, 202, 92) + db(318, 158, 168, 70)
    + line('M126 80H204') + head(208, 80, 0) + line('M360 80H438') + head(442, 80, 0)
    + line('M546 126V196H492') + head(488, 196, 180) + line('M318 196H284V132') + head(284, 128, -90),
  words: label(80, 88, 'PEN') + label(285, 80, 'CANVAS') + sub(285, 108, 'from memory')
    + label(545, 78, 'GRADE') + sub(545, 106, 'you, or Claude for kana')
    + label(402, 207, 'INDEXEDDB') + sub(272, 182, 'weak spots first', { anchor: 'end' }) + sub(558, 180, 'saved', { anchor: 'start' }),
});

mkdirSync(out, { recursive: true });
for (const [name, svg] of Object.entries({ banner: banner(), dandori: dandori(), tegakko: tegakko() })) {
  writeFileSync(resolve(out, `${name}.svg`), svg);
  console.log(`${name}.svg  ${(svg.length / 1024).toFixed(1)} KB`);
}
