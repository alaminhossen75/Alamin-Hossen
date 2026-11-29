// Builds index.html: the 6 SkyLane screens (exported from Figma at 2x) shown one per
// 1080x1350 frame, sliding to the next with an arrow-click, like an app-gallery reel.
import fs from 'fs';
const here = new URL('.', import.meta.url).pathname;
const screens = [
  ['Home', '01-home.png'],
  ['Flight options', '02-flight-options.png'],
  ['Flight details', '03-flight-details.png'],
  ['Choose seat', '04-choose-seat.png'],
  ['Review & pay', '05-review-pay.png'],
  ['Boarding pass', '06-boarding-pass.png'],
];
const N = screens.length, T = 3.4, SLIDE = 0.6, IN = 0.5, HOLD = 1.2;
const TOT = IN + N * T + HOLD - SLIDE;
const W = 1080;
const pct = s => (Math.min(s, TOT) / TOT * 100).toFixed(4) + '%';
const EASE = 'animation-timing-function:cubic-bezier(.65,0,.35,1)';

let track = `@keyframes track{0%{transform:translateX(0)}`;
let press = `@keyframes press{0%{transform:scale(1)}`;
let cur = `@keyframes cur{0%{transform:translate(18px,20px) scale(1);opacity:0}${pct(IN)}{opacity:1}`;
for (let i = 0; i < N - 1; i++) {
  const s = IN + (i + 1) * T; // slide ends here
  track += `${pct(s - SLIDE)}{transform:translateX(${-i * W}px);${EASE}}${pct(s)}{transform:translateX(${-(i + 1) * W}px)}`;
  press += `${pct(s - SLIDE - 0.22)}{transform:scale(1)}${pct(s - SLIDE - 0.1)}{transform:scale(.86)}${pct(s - SLIDE + 0.06)}{transform:scale(1)}`;
  cur += `${pct(s - SLIDE - 0.6)}{transform:translate(18px,20px) scale(1)}${pct(s - SLIDE - 0.24)}{transform:translate(0,0) scale(1)}${pct(s - SLIDE - 0.1)}{transform:translate(0,0) scale(.8)}${pct(s - SLIDE + 0.08)}{transform:translate(0,0) scale(1)}`;
}
track += `100%{transform:translateX(${-(N - 1) * W}px)}}`;
press += `100%{transform:scale(1)}}`;
cur += `100%{transform:translate(18px,20px);opacity:1}}`;
const first = IN + T;
const leftArrow = `@keyframes larr{0%,${pct(first - 0.3)}{opacity:0}${pct(first)}{opacity:1}100%{opacity:1}}`;
const intro = `@keyframes rise{0%{opacity:0;transform:translateY(40px)}${pct(IN)}{opacity:1;transform:translateY(0)}100%{opacity:1;transform:translateY(0)}}`;

const plane = c => `<svg viewBox="0 0 24 24" fill="none"><path d="M15.8667 3.7804C16.7931 3.03188 17.8307 2.98644 18.9644 3.00233C19.5508 3.01055 19.844 3.01467 20.0792 3.10588C20.4524 3.2506 20.7494 3.54764 20.8941 3.92081C20.9853 4.15601 20.9894 4.4492 20.9977 5.03557C21.0136 6.16926 20.9681 7.20686 20.2196 8.13326C19.5893 8.91337 18.5059 9.32101 17.9846 10.1821C17.5866 10.8395 17.772 11.5203 17.943 12.2209L19.2228 17.4662C19.4779 18.5115 19.2838 19.1815 18.5529 19.9124C18.164 20.3013 17.8405 20.2816 17.5251 19.779L13.6627 13.6249L11.8181 15.0911C11.1493 15.6228 10.8149 15.8886 10.6392 16.2627C10.2276 17.1388 10.4889 18.4547 10.5022 19.4046C10.5096 19.9296 10.0559 20.9644 9.41391 20.9993C9.01756 21.0209 8.88283 20.5468 8.75481 20.2558L7.52234 17.4544C7.2276 16.7845 7.21552 16.7724 6.54556 16.4777L3.74415 15.2452C3.45318 15.1172 2.97914 14.9824 3.00071 14.5861C3.03565 13.9441 4.07036 13.4904 4.59536 13.4978C5.54532 13.5111 6.86122 13.7724 7.73734 13.3608C8.11142 13.1851 8.37724 12.8507 8.90888 12.1819L10.3751 10.3373L4.22103 6.47489C3.71845 6.15946 3.69872 5.83597 4.08755 5.44715C4.8185 4.7162 5.48851 4.52214 6.53377 4.77718L11.7791 6.05703C12.4797 6.22798 13.1605 6.41343 13.8179 6.0154C14.679 5.49411 15.0866 4.41074 15.8667 3.7804Z" fill="${c}" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
const arrow = d => `<svg viewBox="0 0 24 24" fill="none"><path d="${d === 'r' ? 'M20 12H4' : 'M4 12H20'}" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="${d === 'r' ? 'M15 17C15 17 20 13.3176 20 12C20 10.6824 15 7 15 7' : 'M9 17C9 17 4 13.3176 4 12C4 10.6824 9 7 9 7'}" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const html = `<!doctype html><html><head><meta charset="utf-8"><title>SkyLane screens reel</title><style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1350px;overflow:hidden;background:#FAFAFA;font-family:Inter,system-ui,sans-serif;color:#141414;-webkit-font-smoothing:antialiased}
.track{position:absolute;left:0;top:0;display:flex;animation:track ${TOT}s linear both}
.card{position:relative;width:${W}px;height:1350px;flex:none}
.card h3{position:absolute;left:72px;top:70px;font-size:72px;font-weight:700;letter-spacing:-.05em;line-height:1}
.cnt{position:absolute;right:64px;top:62px;font-size:32px;color:#B8B8B8;background:#fff;border-radius:999px;padding:16px 26px;letter-spacing:-.03em;box-shadow:0 10px 26px rgba(0,0,0,.07),0 1px 2px rgba(0,0,0,.05)}
.cnt b{color:#141414;font-weight:600}
.phone{position:absolute;left:50%;top:196px;width:516px;height:1090px;margin-left:-258px;border-radius:80px;background:#0D0D0D;padding:12px;
  box-shadow:0 0 0 3px #EDEDED,0 0 0 6px #C9CACD,0 0 0 7px #B3B4B8,0 40px 70px rgba(0,0,0,.16),0 12px 24px rgba(0,0,0,.08);animation:rise ${TOT}s linear both}
.phone:before,.phone:after{content:"";position:absolute;left:-9px;width:3px;border-radius:2px;background:#BDBEC2}
.phone:before{top:210px;height:70px}.phone:after{top:300px;height:70px}
.side{position:absolute;right:-9px;top:260px;width:3px;height:100px;border-radius:2px;background:#BDBEC2}
.scr{width:100%;height:100%;border-radius:68px;overflow:hidden;background:#EFEFEF}
.scr img{display:block;width:100%;height:100%;object-fit:cover}
footer{position:absolute;left:0;right:0;top:1196px;display:flex;justify-content:center;align-items:center;gap:22px;font-size:42px;letter-spacing:-.04em;color:#A3A3A3}
footer b{color:#141414;font-weight:700}
.tile{width:68px;height:68px;border-radius:18px;background:#fff;box-shadow:0 6px 18px rgba(0,0,0,.09);display:grid;place-items:center}
.tile svg{width:38px;height:38px}
.badge{position:absolute;left:50%;bottom:0;transform:translateX(-50%);height:74px;padding:0 34px;background:#111;border-radius:30px 30px 0 0;display:flex;align-items:center;gap:14px;color:#fff;font-size:31px;font-weight:600;letter-spacing:-.03em}
.badge i{width:42px;height:42px;border-radius:12px;background:#fff;display:grid;place-items:center}.badge svg{width:28px;height:28px}
.arw{position:absolute;top:632px;width:80px;height:80px;border-radius:50%;background:rgba(20,20,20,.88);display:grid;place-items:center;box-shadow:0 10px 24px rgba(0,0,0,.25)}
.arw svg{width:36px;height:36px}
.arw.l{left:40px;animation:larr ${TOT}s linear both}
.arw.r{right:40px;animation:press ${TOT}s linear both}
.cur{position:absolute;right:46px;top:664px;width:48px;height:48px;animation:cur ${TOT}s linear both;transform-origin:8px 4px;filter:drop-shadow(0 3px 5px rgba(0,0,0,.35))}
${track}${press}${cur}${leftArrow}${intro}
</style></head><body>
<div class="track">${screens.map(([t, img], i) => `<section class="card">
<h3>${t}</h3><span class="cnt"><b>${i + 1}</b>/${N}</span>
<div class="phone"><span class="side"></span><div class="scr"><img src="screens/${img}"></div></div>
</section>`).join('')}</div>
<script>window.__TOTAL=${TOT};</script>
</body></html>`;
fs.writeFileSync(here + 'index.html', html);
console.log('built', { TOT });
