// Builds index.html: an animated showcase of SkyLane flight-booking micro-interactions.
// All motion is CSS animation so render.mjs can scrub it frame-by-frame.
import fs from 'fs';
const here = new URL('.', import.meta.url).pathname;
const logo = n => fs.readFileSync(here + `logo-${n}.svg`, 'utf8').replace('<svg ', '<svg class="lg" ');
const EK = logo('emirates'), BG = logo('biman-bangladesh-airlines'), QR = logo('qatar-airways');

// ---- timeline (seconds)
const N = 10, T = 4.4, INTRO = 2.0, OUTRO = 2.2, SLIDE = 0.65;
const TOT = INTRO + N * T + OUTRO;
const CW = 1080, GAP = 0, STEP = CW + GAP, X0 = 0;
const pct = s => (s / TOT * 100).toFixed(4) + '%';
const EASE = 'animation-timing-function:cubic-bezier(.65,0,.35,1)';

// ---- icons (Hugeicons stroke-rounded, free; plane/nav filled)
const PLANE = 'M15.8667 3.7804C16.7931 3.03188 17.8307 2.98644 18.9644 3.00233C19.5508 3.01055 19.844 3.01467 20.0792 3.10588C20.4524 3.2506 20.7494 3.54764 20.8941 3.92081C20.9853 4.15601 20.9894 4.4492 20.9977 5.03557C21.0136 6.16926 20.9681 7.20686 20.2196 8.13326C19.5893 8.91337 18.5059 9.32101 17.9846 10.1821C17.5866 10.8395 17.772 11.5203 17.943 12.2209L19.2228 17.4662C19.4779 18.5115 19.2838 19.1815 18.5529 19.9124C18.164 20.3013 17.8405 20.2816 17.5251 19.779L13.6627 13.6249L11.8181 15.0911C11.1493 15.6228 10.8149 15.8886 10.6392 16.2627C10.2276 17.1388 10.4889 18.4547 10.5022 19.4046C10.5096 19.9296 10.0559 20.9644 9.41391 20.9993C9.01756 21.0209 8.88283 20.5468 8.75481 20.2558L7.52234 17.4544C7.2276 16.7845 7.21552 16.7724 6.54556 16.4777L3.74415 15.2452C3.45318 15.1172 2.97914 14.9824 3.00071 14.5861C3.03565 13.9441 4.07036 13.4904 4.59536 13.4978C5.54532 13.5111 6.86122 13.7724 7.73734 13.3608C8.11142 13.1851 8.37724 12.8507 8.90888 12.1819L10.3751 10.3373L4.22103 6.47489C3.71845 6.15946 3.69872 5.83597 4.08755 5.44715C4.8185 4.7162 5.48851 4.52214 6.53377 4.77718L11.7791 6.05703C12.4797 6.22798 13.1605 6.41343 13.8179 6.0154C14.679 5.49411 15.0866 4.41074 15.8667 3.7804Z';
const sv = (inner, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none">${inner}</svg>`;
const plane = (c = 'currentColor', cls = '') => sv(`<path d="${PLANE}" fill="${c}" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"/>`, cls);
const st = (d, c = 'currentColor', w = 1.8) => `<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const check = (c = 'currentColor', w = 2.4) => sv(st('M5 14L8.5 17.5L19 6.5', c, w));
const arrowR = (c = 'currentColor') => sv(st('M20 12H4', c, 2) + st('M15 17C15 17 20 13.3176 20 12C20 10.6824 15 7 15 7', c, 2));
const arrowL = (c = 'currentColor') => sv(st('M4 12H20', c, 2) + st('M9 17C9 17 4 13.3176 4 12C4 10.6824 9 7 9 7', c, 2));
const arrowUp = (c = 'currentColor') => sv(st('M12 20V4', c, 2) + st('M17 9C17 9 13.3176 4 12 4C10.6824 4 7 9 7 9', c, 2));
const lock = (c = 'currentColor') => sv(st('M16.5 9V6.5C16.5 4.01472 14.4853 2 12 2C9.51471 2 7.5 4.01472 7.5 6.5V9', c, 2) + `<rect x="4" y="9" width="16" height="13" rx="4" stroke="${c}" stroke-width="2"/>` + st('M12 14.5V17', c, 2));
const NAV = {
  home: c => sv(`<path d="M3 11.99V14.5C3 17.8 3 19.45 4.03 20.47C5.05 21.5 6.7 21.5 10 21.5H14C17.3 21.5 18.95 21.5 19.97 20.47C21 19.45 21 17.8 21 14.5V11.99C21 10.31 21 9.47 20.64 8.74C20.29 8.01 19.62 7.5 18.3 6.46L16.3 4.91C14.23 3.3 13.2 2.5 12 2.5C10.8 2.5 9.77 3.3 7.7 4.91L5.7 6.46C4.38 7.5 3.71 8.01 3.36 8.74C3 9.47 3 10.31 3 11.99Z" fill="${c}" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"/>`),
  trips: c => sv(`<path d="M2.46 9.34C2.22 9.34 1.99 9.14 2 8.88C2.07 7.34 2.25 6.33 2.78 5.54C3.08 5.08 3.46 4.68 3.89 4.36C5.06 3.5 6.7 3.5 9.99 3.5H14.01C17.3 3.5 18.94 3.5 20.11 4.36C20.54 4.68 20.92 5.08 21.22 5.54C21.75 6.33 21.93 7.34 22 8.88C22.01 9.14 21.78 9.34 21.54 9.34C20.15 9.34 19.03 10.53 19.03 12C19.03 13.47 20.15 14.66 21.54 14.66C21.78 14.66 22.01 14.86 22 15.12C21.93 16.66 21.75 17.67 21.22 18.46C20.92 18.92 20.54 19.32 20.11 19.64C18.94 20.5 17.3 20.5 14.01 20.5H9.99C6.7 20.5 5.06 20.5 3.89 19.64C3.46 19.32 3.08 18.92 2.78 18.46C2.25 17.67 2.07 16.66 2 15.12C1.99 14.86 2.22 14.66 2.46 14.66C3.85 14.66 4.97 13.47 4.97 12C4.97 10.53 3.85 9.34 2.46 9.34Z" fill="${c}" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"/>`),
  explore: c => sv(`<path d="M11.92 4.79C16.7 3.16 19.08 2.35 20.37 3.63C21.65 4.92 20.84 7.3 19.21 12.08L18.1 15.33C16.85 19 16.23 20.83 15.2 20.98C14.92 21.02 14.63 21 14.36 20.91C13.34 20.58 12.8 18.65 11.72 14.78C11.48 13.93 11.36 13.5 11.09 13.17C11.01 13.07 10.93 12.99 10.83 12.91C10.5 12.64 10.07 12.52 9.22 12.28C5.35 11.2 3.42 10.66 3.09 9.64C3 9.37 2.98 9.08 3.02 8.8C3.17 7.77 5 7.15 8.67 5.9L11.92 4.79Z" fill="${c}" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"/>`),
  profile: c => sv(`<path d="M20 21C19.71 17.27 16.73 14.32 13 14.07L12 14C11.64 14.01 11.31 14.02 11 14.04C7.3 14.22 4.28 17.31 4 21Z" fill="${c}" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"/><circle cx="12" cy="7" r="4" fill="${c}" stroke="${c}" stroke-width="1.5"/>`),
};
const cursor = `<svg class="cur" viewBox="0 0 28 28"><path d="M6 3.5L22 15.2L14.6 16.4L10.9 23.6Z" fill="#141414" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
const brand = (size = 16) => `<span class="brand" style="font-size:${size}px">${plane('#FF5A1F')}<b>SkyLane</b></span>`;

// ---- cards
const cards = [];
const card = (title, body) => cards.push({ title, body });

card('Welcome', `
<div class="phone dark">
  <div class="island"></div>
  <div class="w-logo">${brand(13)}</div>
  <div class="w-h">Your next trip is<br><span>one tap</span> away</div>
  <div class="w-glow"></div>
  <div class="w-trail t1"></div><div class="w-trail t2"></div><div class="w-trail t3"></div>
  <div class="w-plane a">${plane('#FFFFFF')}</div>
  <div class="w-ch ch1 a"><i>${sv(`<path d="M15 2L15.54 4.39C16 6.42 17.58 8 19.61 8.46L22 9L19.61 9.54C17.58 10 16 11.58 15.54 13.61L15 16L14.46 13.61C14 11.58 12.42 10 10.39 9.54L8 9L10.39 8.46C12.42 8 14 6.42 14.46 4.39Z" fill="#FF5A1F"/>`)}</i><div><b>Fares from $329</b><s>DAC → DXB · this week</s></div></div>
  <div class="w-ch ch2 a"><i class="lgw">${EK}</i><div><b>EK 585 · 09:40</b><s>Seat 14A · Window</s></div></div>
  <div class="w-ch ch3 a">${check('#fff')}<b>1-tap booking</b></div>
  <div class="w-cta"><b>Get Started</b><span class="w-go a">${arrowR('#fff')}</span></div>
</div>`);

card('Search', `
<div class="panel s-panel">
  <div class="p-h">Where to next?</div>
  <div class="s-row r1 a"><span class="code">DXB</span><div><b>Dubai</b><s>5h 25m · Non-stop</s></div><em>$338</em></div>
  <div class="s-row r2 a"><span class="code">BKK</span><div><b>Bangkok</b><s>2h 45m · Non-stop</s></div><em>$289</em></div>
  <div class="s-row r3 a"><span class="code">IST</span><div><b>Istanbul</b><s>8h 10m · 1 stop</s></div><em>$412</em></div>
  <div class="s-ask">
    <span class="ph a">Ask for anything…</span>
    <span class="typed a">Dubai, next weekend</span>
    <span class="send a">${arrowUp('#fff')}</span>
  </div>
</div>`);

card('Trip length', `
<div class="panel l-panel">
  <div class="p-h">How long is your trip?</div>
  <div class="bubble"><span class="n n1 a">3 nights</span><span class="n n2 a">5 nights</span><span class="n n3 a">7 nights</span></div>
  <div class="ruler"><div class="ticks a"></div><div class="needle"></div></div>
  <div class="dates"><span>Sat, Dec 12</span>${arrowR('#8C8C8C')}<span class="dd"><b class="d1 a">Tue, Dec 15</b><b class="d2 a">Thu, Dec 17</b><b class="d3 a">Sat, Dec 19</b></span></div>
</div>`);

const mt = (lg, name, sub, price, note, cls = '') => `<div class="mt ${cls}"><i class="lgw">${lg}</i><div class="mt-t"><b>${name}</b><s>${sub}</s></div><div class="mt-p"><b>${price}</b><s>${note}</s></div></div>`;
card('Flight pick', `
<div class="f-wrap">
  <div class="f-h"><b>3 flights to Dubai</b><s>Sat, 12 Dec · 1 adult · Economy</s></div>
  <div class="f-list">
    <div class="sel a"></div>
    ${mt(EK, 'Emirates <em class="best a">Best</em>', '09:40 → 13:05 · Non-stop', '$338', 'Save $54')}
    ${mt(BG, 'Biman', '11:15 → 14:55 · Non-stop', '$352', 'On time 96%')}
    ${mt(QR, 'Qatar Airways', '10:05 → 18:15 · 1 stop', '$329', '+2h 45m')}
  </div>
</div>`);

const seats = () => {
  const taken = new Set(['12B', '12E', '13A', '13F', '14C', '14D', '15B', '15E', '16A', '16F']);
  let h = `<div class="g-row g-head">${['A', 'B', 'C', '', 'D', 'E', 'F'].map(l => l ? `<span class="g-l">${l}</span>` : '<span class="g-a"></span>').join('')}</div>`;
  for (let r = 12; r <= 16; r++) {
    h += `<div class="g-row">` + ['A', 'B', 'C', '', 'D', 'E', 'F'].map(l => {
      if (!l) return `<span class="g-a">${r}</span>`;
      const id = r + l;
      if (id === '14A') return `<span class="seat pick a"><em>${id}</em>${check('#fff', 2.6)}</span>`;
      return `<span class="seat ${taken.has(id) ? 'tk' : ''}"><em>${id}</em></span>`;
    }).join('') + `</div>`;
  }
  return h;
};
card('Seat map', `
<div class="g-wrap">
  <div class="g-top"><b>Economy Class</b><span class="lgd"><i class="av"></i>Available<i class="sl"></i>Selected<i class="tk"></i>Taken</span></div>
  <div class="grid">${seats()}<span class="g-cur a">${cursor}</span></div>
  <div class="g-pill a">${check('#FF5A1F', 2.6)}<b>14A · Window</b><s>+$12</s></div>
</div>`);

card('Payment', `
<div class="pay-stage">
  <div class="sum">
    <div class="sum-h"><i class="lgw">${EK}</i><div><b>Emirates · EK 585</b><s>DAC → DXB · Sat, 12 Dec</s></div></div>
    <div class="kv"><span>Fare · Economy Flex</span><b>$338</b></div>
    <div class="kv"><span>Seat 14A · Window</span><b>$12</b></div>
    <div class="kv"><span>Taxes & fees</span><b class="ok">Included</b></div>
    <div class="dash"></div>
    <div class="kv tot"><span>Total</span><b>$350</b></div>
  </div>
  <div class="pay a">${lock('#fff')}<b>Pay $350 securely</b></div>
  <div class="burst a"><div class="b-in">
    <span class="b-ok a">${check('#FF5A1F', 2.8)}</span>
    <b class="b-t a">Booking confirmed</b><s class="b-s a">PNR 7KQ2LM · Seat 14A</s>
  </div></div>
</div>`);

card('Code input', `
<div class="panel o-panel">
  <div class="p-h">Enter the code</div>
  <div class="o-sub"><s class="o1 a">Sent to +880 17•• •••482</s><b class="o2 a">You're in</b></div>
  <div class="boxes">
    ${['4', '8', '2', '1'].map((d, i) => `<span class="bx b${i} a"><em class="a">${d}</em></span>`).join('')}
    <span class="o-ok a">${check('#fff', 2.8)}</span>
  </div>
</div>`);

const tabs = ['home', 'trips', 'explore', 'profile'], tabL = ['Home', 'Trips', 'Explore', 'Profile'];
card('Tab bar', `
<div class="t-wrap">
  <div class="t-card">
    <div class="t-r"><i class="lgw">${EK}</i><b>Upcoming · EK 585</b><s>Sat, 12 Dec</s></div>
    <div class="t-route"><b>DAC</b><span class="t-line"></span><i class="t-pl">${plane('#fff')}</i><span class="t-line"></span><b>DXB</b></div>
    <div class="t-r2"><span>09:40 · Dhaka</span><span>Dubai · 13:05</span></div>
  </div>
  <div class="nav">
    <div class="pill a">${tabs.map((t, i) => `<span class="pl p${i} a">${NAV[t]('#141414')}<b>${tabL[i]}</b></span>`).join('')}</div>
    ${tabs.map((t, i) => `<span class="dot d${i} a">${NAV[t]('#EDEDED')}</span>`).join('')}
  </div>
</div>`);

card('Boarding pass', `
<div class="bp-wrap">
  <div class="toast a">${check('#1F9D55', 2.6)}<b>Added to Wallet</b></div>
  <div class="bp a">
    <div class="bp-top">
      <div class="bp-r"><span class="bp-al"><i class="lgw r">${EK}</i><b>Emirates · EK 585</b></span><s>Economy Flex</s></div>
      <div class="bp-route"><b>DAC</b><span class="bp-line"></span>${plane('#FF5A1F', 'bp-pl')}<span class="bp-line"></span><b>DXB</b></div>
      <div class="bp-r"><span><s>Dhaka</s><b>09:40</b></span><span class="rt"><s>Dubai</s><b>13:05</b></span></div>
    </div>
    <div class="bp-tear"><i></i><i></i></div>
    <div class="bp-grid">${[['Passenger', 'R. Ahmed'], ['Seat', '14A'], ['Gate', 'B12'], ['Date', '12 Dec'], ['Boarding', '09:05'], ['Terminal', '1']].map(([l, v]) => `<span><s>${l}</s><b>${v}</b></span>`).join('')}</div>
    <div class="bc"><div class="bars"></div><div class="scan a"></div><s>EK585 · 7KQ2LM · 014A</s></div>
  </div>
</div>`);

card('Miles progress', `
<div class="panel m-panel">
  <div class="p-h">SkyLane Miles</div>
  <div class="m-sub">Gold tier unlocks at 5,000 mi</div>
  <div class="ring">
    <svg viewBox="0 0 240 240"><circle cx="120" cy="120" r="100" class="rb"/><circle cx="120" cy="120" r="100" class="rf a"/></svg>
    <div class="orbit a"><i>${plane('#fff')}</i></div>
    <div class="m-c"><span class="mv"><b class="v0 a">0</b><b class="v1 a">1,250</b><b class="v2 a">2,500</b><b class="v3 a">3,750</b></span><s>/ 5,000 mi</s></div>
  </div>
  <div class="m-chips"><span class="mc c1 a">+1,250 · DXB</span><span class="mc c2 a">+1,250 · BKK</span><span class="mc c3 a">+1,250 · DOH</span></div>
</div>`);

// ---- generated keyframes: track, arrows, cursor, tab bar
let track = '@keyframes track{', press = '@keyframes press{', curK = '@keyframes curClick{';
track += `0%{transform:translate(${X0}px,90px);opacity:0}${pct(INTRO - 0.7)}{transform:translate(${X0}px,90px);opacity:0;${EASE}}${pct(INTRO)}{transform:translate(${X0}px,0);opacity:1}`;
press += `0%{transform:scale(1)}`; curK += `0%{transform:translate(0,0) scale(1)}`;
for (let i = 0; i < N - 1; i++) {
  const s = INTRO + (i + 1) * T;
  const x0 = X0 - i * STEP, x1 = X0 - (i + 1) * STEP;
  track += `${pct(s - SLIDE)}{transform:translate(${x0}px,0);opacity:1;${EASE}}${pct(s)}{transform:translate(${x1}px,0);opacity:1}`;
  press += `${pct(s - SLIDE - 0.2)}{transform:scale(1)}${pct(s - SLIDE - 0.08)}{transform:scale(.86)}${pct(s - SLIDE + 0.08)}{transform:scale(1)}`;
  curK += `${pct(s - SLIDE - 0.55)}{transform:translate(14px,16px) scale(1)}${pct(s - SLIDE - 0.2)}{transform:translate(0,0) scale(1)}${pct(s - SLIDE - 0.08)}{transform:translate(0,0) scale(.82)}${pct(s - SLIDE + 0.1)}{transform:translate(0,0) scale(1)}`;
}
const xl = X0 - (N - 1) * STEP;
track += `${pct(TOT - OUTRO + 0.3)}{transform:translate(${xl}px,0);opacity:1;${EASE}}${pct(TOT - OUTRO + 0.9)}{transform:translate(${xl}px,-40px);opacity:0}100%{transform:translate(${xl}px,-40px);opacity:0}}`;
press += `100%{transform:scale(1)}}`; curK += `100%{transform:translate(0,0) scale(1)}}`;
const fadeUI = `@keyframes ui{0%{opacity:0}${pct(INTRO - 0.5)}{opacity:0}${pct(INTRO)}{opacity:1}${pct(TOT - OUTRO + 0.3)}{opacity:1}${pct(TOT - OUTRO + 0.8)}{opacity:0}100%{opacity:0}}`;
const intro = `@keyframes intro{0%{opacity:0;transform:translateY(16px)}${pct(0.45)}{opacity:1;transform:translateY(0)}${pct(INTRO - 0.75)}{opacity:1;transform:translateY(0)}${pct(INTRO - 0.35)}{opacity:0;transform:translateY(-20px)}100%{opacity:0}}
@keyframes outro{0%{opacity:0;transform:translateY(16px)}${pct(TOT - OUTRO + 0.7)}{opacity:0;transform:translateY(16px)}${pct(TOT - OUTRO + 1.2)}{opacity:1;transform:translateY(0)}100%{opacity:1;transform:translateY(0)}}`;

// tab bar morph (4 states, each 25% of the loop; 8% morph)
const SLOT = 68, PAD = 8, PILLW = 130;
const dotLeft = (i, k) => i < k ? PAD + i * SLOT : PAD + k * SLOT + PILLW + 8 + (i - k - 1) * SLOT;
let tabCss = '';
const at = (k, f) => { const s = []; for (let j = 0; j < 4; j++) { const a = j * 25 + 8, b = (j + 1) * 25; s.push([a, f(j)], [b, f(j)]); } return `0%{${f(3)}}` + s.map(([p, v]) => `${p}%{${v};animation-timing-function:cubic-bezier(.65,0,.35,1)}`).join(''); };
for (let i = 0; i < 4; i++) {
  tabCss += `@keyframes dot${i}{${at(0, k => `left:${dotLeft(i, k)}px;opacity:${i === k ? 0 : 1}`)}}.c8 .d${i}{animation-name:dot${i}}`;
  tabCss += `@keyframes pl${i}{${at(0, k => `opacity:${i === k ? 1 : 0}`)}}.c8 .p${i}{animation-name:pl${i}}`;
}
tabCss += `@keyframes pill{${at(0, k => `left:${PAD + k * SLOT}px`)}}.c8 .pill{animation-name:pill}`;

const css = fs.readFileSync(here + 'style.css', 'utf8');
const html = `<!doctype html><html><head><meta charset="utf-8"><title>SkyLane micro-interactions</title>
<style>${css}
${track}${press}${curK}${fadeUI}${intro}${tabCss}
.track{animation:track ${TOT}s linear both}
.arw,.gcur,.badge{animation:ui ${TOT}s linear both}
.arw.r .btn{animation:press ${TOT}s linear both}
.gcur svg{animation:curClick ${TOT}s linear both;transform-origin:8px 4px}
.intro{animation:intro ${TOT}s linear both}.outro{animation:outro ${TOT}s linear both}
</style></head><body>
<div class="stagebg"></div>
<div class="track">${cards.map((c, i) => `<section class="card c${i + 1}" style="--d:${(INTRO + i * T).toFixed(3)}s">
<header><h3>${c.title}</h3><span class="cnt"><b>${i + 1}</b>/${N}</span></header>
<div class="stage">${c.body}</div>
<footer><i class="ftile">${plane('#FF5A1F')}</i><span>Flight booking UI by <b>SkyLane</b></span></footer></section>`).join('')}</div>
<div class="arw l"><div class="btn">${arrowL('#fff')}</div></div>
<div class="arw r"><div class="btn">${arrowR('#fff')}</div></div>
<div class="gcur">${cursor}</div>
<div class="badge">${plane('#FF5A1F')}<b>SkyLane UI</b></div>
<div class="intro">${brand(84)}<p>${N} flight-booking micro-interactions</p></div>
<div class="outro">${brand(84)}<p>Flight booking app · UI concept</p></div>
<script>window.__TOTAL=${TOT};</script>
</body></html>`;
fs.writeFileSync(here + 'index.html', html);
console.log('built', { TOT, cards: cards.length });
