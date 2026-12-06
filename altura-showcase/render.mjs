// Scrubs every CSS animation on index.html frame-by-frame and encodes an MP4.
// usage: node render.mjs [fps] [--preview t1,t2,...]
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { execFileSync } from 'child_process';
import fs from 'fs';
const here = new URL('.', import.meta.url).pathname;
const args = process.argv.slice(2);
const fps = Number(args.find(a => /^\d+$/.test(a)) || 30);
const pi = args.indexOf('--preview');
const preview = pi >= 0 ? args[pi + 1].split(',').map(Number) : null;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: Number(process.env.SCALE || 1) });
await page.goto('file://' + here + (process.env.PAGE || 'index.html'));
await page.evaluate(async () => { for (const w of [400,500,600,700,800]) await document.fonts.load(w + " 20px 'Manrope'"); await document.fonts.ready; });
const total = await page.evaluate(() => window.__TOTAL);
await page.evaluate(() => document.getAnimations().forEach(a => a.pause()));
// set every animation to time t, then wait two paint frames so the screenshot sees a fully repainted page
const seek = t => page.evaluate(ms => { document.getAnimations().forEach(a => { a.currentTime = ms; }); return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); }, t * 1000);

if (preview) {
  fs.mkdirSync(here + 'preview', { recursive: true });
  for (const t of preview) { await seek(t); await page.screenshot({ path: `${here}preview/t${String(Math.round(t*10)).padStart(4,"0")}.png` }); }
  console.log('preview done');
} else {
  const dir = here + 'frames';
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
  // thumbnail: the clip opens on the finished design for THUMB seconds (default 0.3s),
  // so the video preview shows the design, then the animation plays from the start
  const thumb = Number(process.env.THUMB ?? 0.3);
  const hold = await page.evaluate(() => window.__HOLD);
  const pre = hold != null ? Math.round(thumb * fps) : 0;
  const n = pre + Math.round(total * fps);
  for (let f = 0; f < n; f++) {
    await seek(f < pre ? hold : (f - pre) / fps);
    await page.screenshot({ path: `${dir}/${String(f).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 94 });
    if (f % 150 === 0) console.log(`frame ${f}/${n}`);
  }
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-framerate', String(fps), '-i', `${dir}/%05d.jpg`, '-c:v', 'libx264', '-preset', 'slow', '-tune', 'animation', '-crf', String(process.env.CRF || 16), '-pix_fmt', 'yuv420p', '-movflags', '+faststart', here + (process.env.OUT || 'skylane-reel.mp4')]);
  fs.rmSync(dir, { recursive: true, force: true });
  console.log('wrote video', { frames: n, seconds: total });
}
await browser.close();
