// node render.mjs [ids...]  -> out/NN-name.png (1068 x 5336, 1:5) + marks/*.png + bg/*.png
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
import fs from 'fs';
const STRIPS = [
  ['01', 'skylane-lane-s',    'halftone', 'laneS',      112],
  ['02', 'skylane-fold',      'ember',    'fold',       108],
  ['03', 'skylane-turbine',   'sweep',    'turbine',    112],
  ['04', 'skylane-ticket',    'fluted',   'ticket',     124],
  ['05', 'skylane-runway-l',  'waves',    'runwayL',    104],
  ['06', 'skylane-route',     'dusk',     'route',      122],
  ['07', 'altura-horizon',    'cabin',    'horizon',    120],
  ['08', 'altura-window',     'sky',      'window',     118],
  ['09', 'altura-altitude-a', 'streak',   'altitudeA',  126],
  ['10', 'altura-four-windows','split',   'fourWindows',114],
  ['11', 'altura-sunrise',    'band',     'sunrise',    122],
  ['12', 'altura-contour',    'stipple',  'contour',    112],
];
const only = process.argv.slice(2);
const b = await chromium.launch(); const p = await b.newPage();
await p.setContent('<html><body></body></html>'); await p.addScriptTag({ path: 'strips.js' });
for (const d of ['out', 'marks', 'bg']) fs.mkdirSync(d, { recursive: true });
const save = (f, u) => fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64'));
for (const [n, name, bg, mark, size] of STRIPS) {
  if (only.length && !only.includes(n)) continue;
  save(`out/${n}-${name}.png`, await p.evaluate(a => drawStrip(...a), [bg, mark, size]));
  if (process.env.ALL) { save(`bg/${n}-${bg}.png`, await p.evaluate(a => drawBg(a), bg)); save(`marks/${n}-${mark}.png`, await p.evaluate(a => drawMark(...a), [mark, 1024])); }
  console.log(n, name);
}
await b.close();
