// node render.mjs [ids...]  -> out/NN-name.png (1068 x 5336, 1:5) + marks/*.png + bg/*.png
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
import fs from 'fs';
const STRIPS = [
  ['01', 'prism',     'popHalftone',  'prism',     118],
  ['02', 'orbit',     'aurora',       'orbit',     130],
  ['03', 'bloom',     'holo',         'bloom',     116],
  ['04', 'modular',   'sunsetFluted', 'knot',      112],
  ['05', 'spark',     'neon',         'spark',     118],
  ['06', 'waves',     'limeStipple',  'waves',     116],
  ['07', 'hexblades', 'tropicWaves',  'hexblades', 116],
  ['08', 'eclipse',   'lava',         'eclipse',   114],
  ['09', 'gate',      'ocean',        'gate',      112],
  ['10', 'flux-s',    'candy',        'fluxS',     110],
  ['11', 'nova',      'acid',         'nova',      120],
  ['12', 'cube',      'prism',        'cube',      112],
];
const only = process.argv.slice(2);
const b = await chromium.launch(); const p = await b.newPage();
await p.setContent('<html><body></body></html>'); await p.addScriptTag({ path: 'strips.js' }); await p.addScriptTag({ path: 'strips2.js' });
for (const d of ['out2', 'marks2', 'bg2']) fs.mkdirSync(d, { recursive: true });
const save = (f, u) => fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64'));
for (const [n, name, bg, mark, size] of STRIPS) {
  if (only.length && !only.includes(n)) continue;
  save(`out2/${n}-${name}.png`, await p.evaluate(a => drawStrip(...a), [bg, mark, size]));
  if (process.env.ALL) { save(`bg2/${n}-${bg}.png`, await p.evaluate(a => drawBg(a), bg)); save(`marks2/${n}-${mark}.png`, await p.evaluate(a => drawMark(...a), [mark, 1024])); }
  console.log(n, name);
}
await b.close();
