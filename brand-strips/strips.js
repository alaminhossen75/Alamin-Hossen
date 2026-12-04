// Brand strips: logo marks for SkyLane and Altura Air, drawn on 1:5 canvases.
// Runs in the browser (see render.mjs). Everything is drawn in a 267 x 1334 css frame at scale S.
const S = 4, CW = 267, CH = 1334, W = CW * S, H = CH * S;

// ---------- helpers ----------
const rnd = (seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647)(7);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const rgb = (c, a = 1) => `rgba(${c.map(Math.round).join(',')},${a})`;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

function canvas(w = W, h = H) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

// soft blob: radial gradient, coordinates in css px
function blob(ctx, x, y, r, col, a = 1, sy = 1) {
  ctx.save(); ctx.translate(x * S, y * S); ctx.scale(1, sy);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * S);
  g.addColorStop(0, rgb(hex(col), a)); g.addColorStop(1, rgb(hex(col), 0));
  ctx.fillStyle = g; ctx.fillRect(-r * S, -r * S, r * 2 * S, r * 2 * S); ctx.restore();
}
function vgrad(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  stops.forEach(([o, c]) => g.addColorStop(o, c)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function blur(ctx, px) {
  const c = canvas(); const x = c.getContext('2d'); x.drawImage(ctx.canvas, 0, 0);
  ctx.save(); ctx.filter = `blur(${px * S}px)`; ctx.drawImage(c, 0, 0); ctx.restore();
}
// film grain; `tint` adds coloured speckle (e.g. the blue/violet dust on teal)
function grain(ctx, amt, tint = null, tintAmt = 0) {
  const d = ctx.getImageData(0, 0, W, H), p = d.data, t = tint && hex(tint);
  for (let i = 0; i < p.length; i += 4) {
    const n = (rnd() + rnd() - 1) * amt;
    let r = p[i] + n, g = p[i + 1] + n, b = p[i + 2] + n;
    if (t && rnd() < tintAmt) { r = (r + t[0]) / 2; g = (g + t[1]) / 2; b = (b + t[2]) / 2; }
    p[i] = r; p[i + 1] = g; p[i + 2] = b;
  }
  ctx.putImageData(d, 0, 0);
}
// two-colour stipple: each pixel picks colour A or B by a field + noise (the green/violet dither)
function dither(ctx, field, A, B, amt) {
  const d = ctx.getImageData(0, 0, W, H), p = d.data, a = hex(A), b = hex(B);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4, v = field(x / S, y / S) + (rnd() - .5) * amt;
    const c = v > .5 ? a : b, k = .55;
    p[i] = p[i] * (1 - k) + c[0] * k; p[i + 1] = p[i + 1] * (1 - k) + c[1] * k; p[i + 2] = p[i + 2] * (1 - k) + c[2] * k;
  }
  ctx.putImageData(d, 0, 0);
}

// ---------- logos (100 x 100 design box) ----------
const P = s => new Path2D(s);
function circ(x, y, r) { const p = new Path2D(); p.arc(x, y, r, 0, Math.PI * 2); return p; }
function rrect(x, y, w, h, r) { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; }
function rot(path, deg, cx = 50, cy = 50) {
  const p = new Path2D(), m = new DOMMatrix().translate(cx, cy).rotate(deg).translate(-cx, -cy);
  p.addPath(path, m); return p;
}

const LOGOS = {
  // SkyLane ------------------------------------------------------------
  laneS: c => {               // an S built from two slanted runway lanes
    c.fill(P('M31.2 10H100L93.4 32H48L41.4 54H18Z'));
    c.fill(P('M58.6 46H82L68.8 90H0L6.6 68H52Z'));
  },
  fold: c => {                // folded paper-plane in three facets
    c.fill(P('M98 4L2 42L34 55Z'));
    c.fill(P('M98 4L41 60L56 98Z'));
    c.fill(P('M34 62L41 68L27 86Z'));
  },
  turbine: c => {             // six swept turbine blades
    for (let i = 0; i < 6; i++) {
      const a = i * 60 * Math.PI / 180, b = p => [50 + Math.cos(a + p[1]) * p[0], 50 + Math.sin(a + p[1]) * p[0]];
      const q = new Path2D(), r = d => d * Math.PI / 180;
      const p1 = b([15, r(0)]), p2 = b([49, r(14)]), p3 = b([49, r(60)]), p4 = b([15, r(38)]), k1 = b([36, r(-6)]), k2 = b([32, r(30)]);
      q.moveTo(...p1); q.quadraticCurveTo(...k1, ...p2);
      q.arc(50, 50, 49, a + r(14), a + r(60)); q.quadraticCurveTo(...k2, ...p4);
      q.arc(50, 50, 15, a + r(38), a, true); q.closePath(); c.fill(q);
    }
  },
  ticket: c => {              // boarding pass with a departure arrow cut out
    c.fill(rrect(0, 16, 100, 68, 13));
    c.globalCompositeOperation = 'destination-out';
    c.fill(circ(0, 50, 11)); c.fill(circ(100, 50, 11));
    for (let y = 24; y < 78; y += 14) c.fill(rrect(66, y, 4, 8, 2));
    c.fill(P('M20 36L34 50L20 64H31L45 50L31 36Z'));
  },
  runwayL: c => {             // L for Lane, with runway centre-line dashes
    c.fill(P('M8 4H40V64H96V96H8Z'));
    c.globalCompositeOperation = 'destination-out';
    for (const y of [12, 31, 50]) c.fill(rrect(21, y, 6, 13, 1.5));
    for (const x of [48, 67]) c.fill(rrect(x, 77, 13, 6, 1.5));
  },
  route: c => {               // DAC to DXB: two pins joined by the flight arc
    c.lineWidth = 9; c.lineCap = 'butt';
    c.beginPath(); c.arc(50, 70, 36, Math.PI * 1.04, Math.PI * 1.96); c.stroke();
    c.fill(circ(14, 70, 14)); c.fill(circ(86, 70, 14)); c.fill(circ(50, 25, 8));
    c.globalCompositeOperation = 'destination-out';
    c.fill(circ(14, 70, 5.5)); c.fill(circ(86, 70, 5.5));
  },
  // Altura Air ---------------------------------------------------------
  horizon: c => {             // the app icon, refined: arch, sun, horizon
    const q = new Path2D(); q.arc(50, 62, 46, Math.PI, 0); q.arc(50, 62, 30, 0, Math.PI, true); q.closePath(); c.fill(q);
    c.fill(circ(50, 62, 11)); c.fill(rrect(0, 70, 100, 11, 5.5));
  },
  window: c => {              // cabin window with a cloud line
    c.fill(rrect(18, 0, 64, 100, 32));
    c.globalCompositeOperation = 'destination-out';
    c.fill(rrect(28, 10, 44, 80, 22));
    c.globalCompositeOperation = 'source-over';
    c.save(); c.clip(rrect(28, 10, 44, 80, 22));
    c.fill(P('M20 74C26 66 34 64 40 68C44 58 56 56 61 64C66 60 74 62 80 66V100H20Z')); c.restore();
  },
  altitudeA: c => {           // nested chevrons: an A that climbs
    c.save(); c.beginPath(); c.rect(-10, -10, 120, 106); c.clip();
    c.lineWidth = 6.2; c.lineJoin = 'miter'; c.lineCap = 'butt';
    c.lineWidth = 6.4;
    for (let k = 0; k < 4; k++) {
      const dx = 11.5 * k, ay = 6 + 22 * k, fx = 50 - 46 * (106 - ay) / 88;
      c.beginPath(); c.moveTo(fx, 106); c.lineTo(50, ay); c.lineTo(100 - fx, 106); c.stroke();
    }
    c.restore();
  },
  fourWindows: c => {         // four windows facing outward, one cabin
    const w = rrect(39, 2, 22, 40, 11);
    for (let i = 0; i < 4; i++) c.fill(rot(w, 45 + i * 90));
    c.fill(circ(50, 50, 7));
  },
  sunrise: c => {             // sun breaking the horizon at altitude
    const q = new Path2D(); q.arc(50, 68, 24, Math.PI, 0); q.closePath(); c.fill(q);
    c.lineCap = 'round'; c.lineWidth = 7;
    for (let i = 0; i < 7; i++) {
      const a = Math.PI + (i + .5) * Math.PI / 7;
      c.beginPath(); c.moveTo(50 + Math.cos(a) * 34, 68 + Math.sin(a) * 34); c.lineTo(50 + Math.cos(a) * 47, 68 + Math.sin(a) * 47); c.stroke();
    }
    c.fill(rrect(0, 74, 100, 9, 4.5)); c.fill(rrect(18, 88, 64, 7, 3.5));
  },
  contour: c => {             // altitude contour rings closing on a point
    c.lineWidth = 8; c.lineCap = 'round';
    [[44, 0.15], [31, 0.65], [18, 1.15]].forEach(([r, o]) => {
      c.beginPath(); c.arc(50, 50, r, Math.PI * (o + .32), Math.PI * (o + 1.88)); c.stroke();
    });
    c.fill(circ(50, 50, 6.5));
  },
};

// draws the logo white, auto-fit: its larger side = `size` css px, centred at (cx, cy)
function logo(ctx, name, size = 112, cx = CW / 2, cy = CH / 2) {
  const R = 12, oc = canvas(120 * R, 120 * R), c = oc.getContext('2d');
  c.scale(R, R); c.translate(10, 10); c.fillStyle = c.strokeStyle = '#fff'; LOGOS[name](c);
  const d = c.getImageData(0, 0, oc.width, oc.height).data; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (let y = 0; y < oc.height; y++) for (let x = 0; x < oc.width; x++) if (d[(y * oc.width + x) * 4 + 3] > 8) {
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1, k = size * S / Math.max(bw, bh);
  ctx.drawImage(oc, x0, y0, bw, bh, cx * S - bw * k / 2, cy * S - bh * k / 2, bw * k, bh * k);
}

// ---------- backgrounds ----------
const BG = {
  // halftone squares: ink on SkyLane orange, crisp at top, soft dots at bottom
  halftone(ctx) {
    ctx.fillStyle = '#FF4A12'; ctx.fillRect(0, 0, W, H);
    const cell = 17.8, ink = '#161012';
    for (let y = cell / 2; y < CH; y += cell) for (let x = cell / 2 - 4; x < CW + cell; x += cell) {
      const t = y / CH;
      let v = 1.02 - t * 0.95 + 0.12 * Math.sin(x * .03 + y * .011) + 0.06 * Math.sin(y * .05);
      if (x > 150 && y < 110) v -= sstep(150, 200, x) * (1 - sstep(70, 110, y)) * .9; // a lit window, top right
      v = clamp(v, 0.12, 0.95);
      const s = cell * v, rr = s * clamp((t - .45) * 1.4, 0, .5);
      ctx.fillStyle = ink;
      if (t > .55) { ctx.save(); ctx.filter = `blur(${(t - .55) * 7 * S}px)`; }
      ctx.beginPath(); ctx.roundRect((x - s / 2) * S, (y - s / 2) * S, s * S, s * S, rr * S); ctx.fill();
      if (t > .55) ctx.restore();
    }
    // a runway window in the lit patch
    ctx.fillStyle = ink; ctx.beginPath(); ctx.roundRect(196 * S, 20 * S, 22 * S, 50 * S, 3 * S); ctx.fill();
    grain(ctx, 10);
  },
  // warm orange melting into a pale mist (the J reference)
  ember(ctx) {
    vgrad(ctx, [[0, '#FF8A12'], [.45, '#FF6A0A'], [.7, '#FFA06A'], [1, '#E4D6CF']]);
    blob(ctx, 230, 380, 170, '#FF5A00', .8, 1.6); blob(ctx, 40, 150, 140, '#FFA21A', .7, 1.4);
    blob(ctx, 120, 1100, 260, '#EFE4DE', .7, .9); blob(ctx, 210, 880, 150, '#FF8B5A', .45, 1.2);
    blur(ctx, 18); grain(ctx, 9);
  },
  // jet black with an orange light-sweep
  sweep(ctx) {
    ctx.fillStyle = '#050505'; ctx.fillRect(0, 0, W, H);
    const arc = (cx, cy, r, a0, a1, w, col, glow, al = 1) => {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = w * S; ctx.strokeStyle = rgb(hex(col), al);
      ctx.shadowColor = rgb(hex(col), .9); ctx.shadowBlur = glow * S;
      ctx.beginPath(); ctx.arc(cx * S, cy * S, r * S, a0, a1); ctx.stroke(); ctx.restore();
    };
    for (let i = 0; i < 4; i++) arc(560 + i * 14, 1250, 520 - i * 12, Math.PI * 1.05, Math.PI * 1.42, 22 - i * 4, '#2A120A', 30, .6);
    for (let i = 0; i < 3; i++) arc(560 + i * 30, 1250, 470 - i * 40, Math.PI * 1.05, Math.PI * 1.45, 30, '#3A1408', 40, .5);
    arc(560, 1250, 520, Math.PI * 1.08, Math.PI * 1.42, 2.4, '#FF6A2A', 26);
    arc(560, 1250, 512, Math.PI * 1.1, Math.PI * 1.36, 1, '#FFE0CC', 12, .9);
    arc(590, 1250, 430, Math.PI * 1.1, Math.PI * 1.4, 1.2, '#C0502A', 14, .6);
    arc(-300, 300, 600, -0.05, 0.5, 2, '#FF5A1F', 22, .9);
    arc(-300, 300, 594, 0.0, 0.4, .8, '#FFD6C0', 8, .7);
    arc(-300, 330, 600, 0.02, 0.42, 6, '#401406', 28, .6);
    blob(ctx, 230, 700, 140, '#FF5A1F', .12, 1.5); blob(ctx, 60, 1200, 200, '#331008', .5, .8);
    grain(ctx, 8);
  },
  // fluted glass over orange, red and ink
  fluted(ctx) {
    const base = canvas(), b = base.getContext('2d');
    const g = b.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#FF9A6A'); g.addColorStop(.3, '#FF5A1F'); g.addColorStop(.6, '#E2300C'); g.addColorStop(.85, '#8A1606'); g.addColorStop(1, '#2A0A12');
    b.fillStyle = g; b.fillRect(0, 0, W, H);
    blob(b, 260, 690, 160, '#140506', .95, 1.8); blob(b, 0, 300, 120, '#FFB08A', .5, 2);
    blur(b, 20);
    const n = 6, bw = W / n;
    for (let i = 0; i < n; i++) {
      ctx.drawImage(base, i * bw - bw * .35, 0, bw * 1.7, H, i * bw, 0, bw, H);
      const sh = ctx.createLinearGradient(i * bw, 0, (i + 1) * bw, 0);
      sh.addColorStop(0, 'rgba(255,255,255,.10)'); sh.addColorStop(.12, 'rgba(255,255,255,0)'); sh.addColorStop(.8, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.25)');
      ctx.fillStyle = sh; ctx.fillRect(i * bw, 0, bw, H);
    }
    grain(ctx, 7);
  },
  // diagonal flowing bands, orange and ink
  waves(ctx) {
    const d = ctx.createImageData(W, H), p = d.data, A = hex('#FF5A1F'), B = hex('#1A1210'), C = hex('#FFB08A');
    for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) {
      const X = x / S, Y = y / S, u = Y * .9 - X * .55 + 28 * Math.sin(Y * .006 + X * .012);
      const s = .5 + .5 * Math.sin(u * .022), e = .5 + .5 * Math.sin(u * .022 + 1.1);
      let c = mix(B, A, sstep(.15, .85, s)); c = mix(c, C, sstep(.9, 1, e) * .55);
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const i = ((y + dy) * W + x + dx) * 4; p[i] = c[0]; p[i + 1] = c[1]; p[i + 2] = c[2]; p[i + 3] = 255; }
    }
    ctx.putImageData(d, 0, 0); blur(ctx, 14); grain(ctx, 9);
  },
  // mesh: ink, plum and orange (the magenta/red reference)
  dusk(ctx) {
    ctx.fillStyle = '#2A0B10'; ctx.fillRect(0, 0, W, H);
    blob(ctx, 0, 120, 160, '#000000', .9, 1.5); blob(ctx, 260, 60, 190, '#C2260A', .9, 1.3);
    blob(ctx, 210, 440, 180, '#FF5A1F', .55, 1.2); blob(ctx, 120, 650, 170, '#7A1A3A', .7, 1.4);
    blob(ctx, 0, 880, 170, '#D8204A', .55, 1.3); blob(ctx, 260, 920, 160, '#120408', .9, 1.4);
    blob(ctx, 40, 1300, 200, '#E2401A', .8, 1.1); blob(ctx, 250, 1280, 150, '#2A0804', .8, 1);
    blur(ctx, 14); grain(ctx, 7);
  },
  // Altura ---------------------------------------------------------
  cabin(ctx) {   // cream, coral and navy haze
    vgrad(ctx, [[0, '#0F1424'], [.35, '#2B2A44'], [.6, '#FF7A45'], [.8, '#FFB089'], [1, '#F6F2EC']]);
    blob(ctx, 230, 300, 170, '#3A2E5A', .7, 1.5); blob(ctx, 30, 760, 160, '#FF8A55', .6, 1.3);
    blob(ctx, 240, 1000, 180, '#F6F2EC', .55, 1.2); blob(ctx, 60, 120, 120, '#05070E', .8, 1.6);
    blur(ctx, 16); grain(ctx, 16);
  },
  sky(ctx) {     // speckled sky blue, a coral dawn at the foot
    vgrad(ctx, [[0, '#62B4E6'], [.7, '#5AA6E2'], [.9, '#6C7FD8'], [1, '#B07AA8']]);
    blob(ctx, 267, 1334, 140, '#FF7A45', .55, 1);
    grain(ctx, 38, '#3D5BD9', .28);
  },
  streak(ctx) {  // navy night with a coral-pink light band
    ctx.fillStyle = '#0B0F22'; ctx.fillRect(0, 0, W, H);
    const band = (y0, k, w, col, a) => {
      ctx.save(); ctx.translate(133 * S, y0 * S); ctx.rotate(k);
      const g = ctx.createLinearGradient(0, -w * S, 0, w * S);
      g.addColorStop(0, rgb(hex(col), 0)); g.addColorStop(.5, rgb(hex(col), a)); g.addColorStop(1, rgb(hex(col), 0));
      ctx.fillStyle = g; ctx.fillRect(-600 * S, -w * S, 1200 * S, w * 2 * S); ctx.restore();
    };
    band(14, -.16, 12, '#FFC2A0', .9); band(18, -.16, 40, '#7A4AC0', .5);
    band(320, .34, 90, '#7A3AA0', .55); band(330, .34, 55, '#FF7A6A', .8); band(340, .34, 16, '#FFD3C4', .65);
    band(990, -.3, 110, '#6A3AB0', .6); band(1000, -.3, 60, '#FF6A7A', .85); band(1010, -.3, 18, '#FFD0C8', .6);
    band(1300, -.1, 70, '#8A4AD0', .6);
    blur(ctx, 6); grain(ctx, 12);
  },
  split(ctx) {   // coral to navy, heavy grain
    const g = ctx.createLinearGradient(0, 0, W, H * .35);
    g.addColorStop(0, '#FF6A3A'); g.addColorStop(.35, '#6A4A8A'); g.addColorStop(.6, '#232C6A'); g.addColorStop(1, '#141A3A');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    blob(ctx, 0, 300, 160, '#FF7A45', .7, 2.5); blob(ctx, 267, 1250, 200, '#7A6ADA', .5, 1.5);
    blur(ctx, 10); grain(ctx, 44, '#FF9A70', .08);
  },
  band(ctx) {    // a coral column on slate (the orange band reference)
    ctx.fillStyle = '#4E5168'; ctx.fillRect(0, 0, W, H);
    for (let y = 0; y < CH; y += 4) {
      const x = 150 + 60 * Math.sin(y * .004 + .6) - y * .06;
      ctx.fillStyle = rgb(hex('#FF4A1A'), .16);
      ctx.beginPath(); ctx.ellipse(x * S, y * S, (34 + 14 * Math.sin(y * .01)) * S, 8 * S, 0, 0, Math.PI * 2); ctx.fill();
    }
    blob(ctx, 30, 1300, 140, '#FF4A1A', .9, 1.4); blob(ctx, 267, 40, 90, '#2A2C40', .4, 3);
    blur(ctx, 14); grain(ctx, 30);
  },
  stipple(ctx) { // navy and peach in a two-tone stipple
    ctx.fillStyle = '#2A2848'; ctx.fillRect(0, 0, W, H);
    const f = (x, y) => .5 + .5 * Math.sin(y * .0075 - x * .009 + 1.2 + 1.3 * Math.sin(y * .004 + x * .013) + .6 * Math.sin(x * .03 - y * .002));
    dither(ctx, (x, y) => f(x, y), '#FFB089', '#1C1A3A', 1.1);
    grain(ctx, 14);
  },
};

window.drawStrip = (bg, mark, size) => {
  const c = canvas(), ctx = c.getContext('2d');
  BG[bg](ctx); logo(ctx, mark, size);
  return c.toDataURL('image/png');
};
window.drawBg = bg => { const c = canvas(), ctx = c.getContext('2d'); BG[bg](ctx); return c.toDataURL('image/png'); };
window.drawMark = (mark, px) => {   // transparent white mark, larger side = px
  const c = canvas(px * 1.2, px * 1.2), ctx = c.getContext('2d');
  const sv = [W, H]; // logo() uses W/H/S constants via css coords; draw at a custom canvas instead
  const R = 12, oc = canvas(120 * R, 120 * R), o = oc.getContext('2d');
  o.scale(R, R); o.translate(10, 10); o.fillStyle = o.strokeStyle = '#fff'; LOGOS[mark](o);
  const d = o.getImageData(0, 0, oc.width, oc.height).data; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (let y = 0; y < oc.height; y++) for (let x = 0; x < oc.width; x++) if (d[(y * oc.width + x) * 4 + 3] > 8) {
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1, k = px / Math.max(bw, bh);
  const out = canvas(Math.round(bw * k), Math.round(bh * k)); out.getContext('2d').drawImage(oc, x0, y0, bw, bh, 0, 0, out.width, out.height);
  return out.toDataURL('image/png');
};
