// V2: colourful set. Original marks, multi-hue backgrounds. Uses helpers from strips.js.
(() => {
const TAU = Math.PI * 2;
const pal = (stops, t) => {           // smooth palette lookup, stops = ['#hex', ...], t 0..1 (wraps)
  t = ((t % 1) + 1) % 1; const n = stops.length - 1, i = Math.min(n - 1, Math.floor(t * n)), f = t * n - i;
  const s = f * f * (3 - 2 * f); return mix(hex(stops[i]), hex(stops[i + 1]), s);
};
// per-pixel painter at half resolution, fn(X, Y) -> [r,g,b] in css coords
function paint(ctx, fn) {
  const d = ctx.createImageData(W, H), p = d.data;
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) {
    const c = fn(x / S, y / S);
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const i = ((y + dy) * W + x + dx) * 4; p[i] = c[0]; p[i + 1] = c[1]; p[i + 2] = c[2]; p[i + 3] = 255; }
  }
  ctx.putImageData(d, 0, 0);
}
function mesh(ctx, base, blobs, bl, gr, tint, ta) {
  ctx.fillStyle = base; ctx.fillRect(0, 0, W, H);
  for (const b of blobs) blob(ctx, ...b);
  if (bl) blur(ctx, bl); grain(ctx, gr, tint, ta);
}
function glowArc(ctx, cx, cy, r, a0, a1, w, col, gl, al = 1) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = w * S; ctx.strokeStyle = rgb(hex(col), al);
  ctx.shadowColor = rgb(hex(col), 1); ctx.shadowBlur = gl * S; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(cx * S, cy * S, r * S, a0, a1); ctx.stroke(); ctx.restore();
}
function vignette(ctx, a = .45) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(.25, 'rgba(0,0,0,0)'); g.addColorStop(.75, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

// ---------------- marks (100 x 100) ----------------
const L2 = {
  prism: c => {                       // triangle split into three facets
    const A = [50, 4], B = [98, 90], C = [2, 90], O = [50, 61];
    c.beginPath(); c.moveTo(...A); c.lineTo(...B); c.lineTo(...C); c.closePath(); c.fill();
    c.globalCompositeOperation = 'destination-out'; c.lineWidth = 6; c.lineCap = 'butt';
    for (const v of [A, B, C]) { c.beginPath(); c.moveTo(...O); c.lineTo(v[0] + (v[0] - O[0]) * .2, v[1] + (v[1] - O[1]) * .2); c.stroke(); }
    c.fill(circ(50, 61, 8));
  },
  orbit: c => {                       // two interlocked rings
    const ring = (x, y) => { const p = new Path2D(); p.arc(x, y, 34, 0, TAU); p.arc(x, y, 21, 0, TAU, true); return p; };
    c.fill(ring(34, 50)); c.globalCompositeOperation = 'xor'; c.fill(ring(66, 50));
  },
  bloom: c => {                       // eight-petal bloom with an open heart
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8; c.fill(circ(50 + Math.cos(a) * 30, 50 + Math.sin(a) * 30, 17)); }
    c.globalCompositeOperation = 'destination-out'; c.fill(circ(50, 50, 15));
    c.globalCompositeOperation = 'source-over'; c.fill(circ(50, 50, 7));
  },
  knot: c => {                       // modular 2x2: square, two quarters, circle
    c.fill(rrect(0, 0, 46, 46, 8));
    let q = new Path2D(); q.moveTo(54, 46); q.arc(54, 46, 46, -Math.PI / 2, 0); q.closePath(); c.fill(q);
    q = new Path2D(); q.moveTo(46, 54); q.arc(46, 54, 46, Math.PI / 2, Math.PI); q.closePath(); c.fill(q);
    c.fill(circ(77, 77, 23));
  },
  spark: c => {                       // four-point spark with satellites
    c.fill(P('M50 0Q55 45 100 50Q55 55 50 100Q45 55 0 50Q45 45 50 0Z'));
    for (const [x, y] of [[16, 16], [84, 16], [16, 84], [84, 84]]) c.fill(circ(x, y, 7));
  },
  waves: c => {                       // three stacked waves
    c.lineWidth = 12; c.lineCap = 'round';
    for (const y of [22, 50, 78]) { c.beginPath(); c.moveTo(6, y); c.bezierCurveTo(28, y - 22, 40, y + 22, 50, y); c.bezierCurveTo(60, y - 22, 72, y + 22, 94, y); c.stroke(); }
  },
  hexblades: c => {                   // hexagon of six swirling blades
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6 - Math.PI / 2, d = a2 => [50 + Math.cos(a2) * 50, 50 + Math.sin(a2) * 50];
      const o = [50 + Math.cos(a + 1.2) * 11, 50 + Math.sin(a + 1.2) * 11];
      c.beginPath(); c.moveTo(...o); c.lineTo(...d(a)); c.lineTo(...d(a + TAU / 6)); c.closePath(); c.fill();
    }
    c.globalCompositeOperation = 'destination-out'; c.lineWidth = 4;
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6 - Math.PI / 2; c.beginPath(); c.moveTo(50 + Math.cos(a + 1.2) * 11, 50 + Math.sin(a + 1.2) * 11); c.lineTo(50 + Math.cos(a) * 60, 50 + Math.sin(a) * 60); c.stroke(); }
  },
  eclipse: c => {                     // crescent with its moon
    c.fill(circ(46, 50, 46)); c.globalCompositeOperation = 'destination-out'; c.fill(circ(64, 44, 36));
    c.globalCompositeOperation = 'source-over'; c.fill(circ(68, 42, 14));
  },
  gate: c => {                        // rainbow arch in three bands
    c.lineWidth = 10; c.lineCap = 'butt';
    for (const r of [45, 30, 15]) { c.beginPath(); c.moveTo(50 - r, 98); c.lineTo(50 - r, 53); c.arc(50, 53, r, Math.PI, 0); c.lineTo(50 + r, 98); c.stroke(); }
  },
  fluxS: c => {                       // S drawn from two open rings
    c.lineWidth = 15; c.lineCap = 'butt';
    c.beginPath(); c.arc(50, 29, 22, 0, Math.PI * .5, true); c.stroke();
    c.beginPath(); c.arc(50, 71, 22, -Math.PI * .5, Math.PI, false); c.stroke();
  },
  nova: c => {                        // twelve-ray burst
    c.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12, r1 = 20, r2 = i % 2 ? 36 : 48; c.lineWidth = i % 2 ? 6 : 8;
      c.beginPath(); c.moveTo(50 + Math.cos(a) * r1, 50 + Math.sin(a) * r1); c.lineTo(50 + Math.cos(a) * r2, 50 + Math.sin(a) * r2); c.stroke();
    }
    c.fill(circ(50, 50, 11));
  },
};
// isometric cube, three faces with hairline gaps
L2.cube = c => {
  const R = 48, k = Math.sqrt(3) / 2, g = 2.6, ur = [50 + R * k, 50 - R / 2], ul = [50 - R * k, 50 - R / 2], lr = [50 + R * k, 50 + R / 2], ll = [50 - R * k, 50 + R / 2], t = [50, 2], b = [50, 98], o = [50, 50];
  const face = (pts, dx, dy) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0] + dx, p[1] + dy) : c.moveTo(p[0] + dx, p[1] + dy)); c.closePath(); c.fill(); };
  face([o, ul, t, ur], 0, -g); face([o, ur, lr, b], g * k, g / 2); face([o, b, ll, ul], -g * k, g / 2);
  c.globalCompositeOperation = 'destination-out'; c.fill(circ(50, 50, 8));
};
Object.assign(LOGOS, L2);

// ---------------- colourful backgrounds ----------------
const B2 = {
  popHalftone(ctx) {
    vgrad(ctx, [[0, '#2B1BFF'], [.4, '#B21CFF'], [.7, '#FF2E8A'], [1, '#FF9A1F']]);
    blob(ctx, 230, 300, 160, '#00D1FF', .6, 1.6); blob(ctx, 20, 1000, 170, '#FFD23A', .5, 1.3);
    const cell = 16.7, ink = '#14002E';
    for (let y = cell / 2; y < CH; y += cell) for (let x = cell / 2; x < CW + cell; x += cell) {
      const t = y / CH, v = clamp(.95 - t * .85 + .18 * Math.sin(x * .035 + y * .012) + .08 * Math.sin(y * .04), .1, .92);
      const s = cell * v, rr = s * clamp(.15 + t * .6, 0, .5);
      ctx.fillStyle = ink; ctx.beginPath(); ctx.roundRect((x - s / 2) * S, (y - s / 2) * S, s * S, s * S, rr * S); ctx.fill();
    }
    grain(ctx, 10);
  },
  aurora(ctx) {
    const P1 = ['#00FFA3', '#00C2FF', '#7B4DFF', '#FF4FD8', '#00FFA3'];
    paint(ctx, (X, Y) => {
      const u = X * .018 + 1.5 * Math.sin(Y * .006 + X * .01) + .6 * Math.sin(Y * .017);
      const curtain = Math.pow(.5 + .5 * Math.sin(u * 3.1), 3) * sstep(0, 500, Y) * (1 - sstep(900, 1334, Y) * .7);
      const base = mix(hex('#04061E'), hex('#120A3A'), Y / CH), col = pal(P1, Y / 1600 + X / 900);
      return mix(base, col, clamp(curtain * 1.1));
    });
    blur(ctx, 10);
    blob(ctx, 130, 1250, 220, '#2A0B6A', .7, .8);
    for (let i = 0; i < 160; i++) { ctx.fillStyle = `rgba(255,255,255,${.3 + rnd() * .6})`; const r = rnd() * 1.1 + .3; ctx.beginPath(); ctx.arc(rnd() * W, rnd() * H * .35, r * S, 0, TAU); ctx.fill(); }
    grain(ctx, 12);
  },
  holo(ctx) {
    const P1 = ['#5A1EE0', '#E0249A', '#FF7A2C', '#FFD23A', '#16C7A0', '#16A5E8', '#5A1EE0'];
    paint(ctx, (X, Y) => {
      const t = Y * .0009 + .22 * Math.sin(X * .02 + Y * .004) + .12 * Math.sin(Y * .011 - X * .015);
      const shine = Math.pow(.5 + .5 * Math.sin(Y * .02 + X * .03 + 2 * Math.sin(Y * .004)), 8);
      return mix(pal(P1, t), [255, 255, 255], shine * .35);
    });
    blur(ctx, 6); grain(ctx, 14);
  },
  sunsetFluted(ctx) {
    const base = canvas(), b = base.getContext('2d');
    const g = b.createLinearGradient(0, 0, 0, H);
    [[0, '#FFC93C'], [.22, '#FF7A1A'], [.42, '#FF2E63'], [.62, '#B5179E'], [.82, '#560BAD'], [1, '#160646']].forEach(s => g.addColorStop(...s));
    b.fillStyle = g; b.fillRect(0, 0, W, H);
    blob(b, 250, 600, 150, '#3A0CA3', .8, 1.8); blob(b, 0, 300, 140, '#FFE45C', .6, 2); blob(b, 200, 1100, 160, '#F72585', .6, 1.5);
    blur(b, 20);
    const n = 7, bw = W / n;
    for (let i = 0; i < n; i++) {
      ctx.drawImage(base, i * bw - bw * .45, 0, bw * 1.9, H, i * bw, 0, bw, H);
      const sh = ctx.createLinearGradient(i * bw, 0, (i + 1) * bw, 0);
      sh.addColorStop(0, 'rgba(255,255,255,.16)'); sh.addColorStop(.15, 'rgba(255,255,255,0)'); sh.addColorStop(.75, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.28)');
      ctx.fillStyle = sh; ctx.fillRect(i * bw, 0, bw, H);
    }
    grain(ctx, 8);
  },
  neon(ctx) {
    ctx.fillStyle = '#05030D'; ctx.fillRect(0, 0, W, H);
    blob(ctx, 267, 250, 220, '#3B0A8C', .55, 1.5); blob(ctx, 0, 1150, 240, '#06306B', .6, 1.3);
    for (let i = 0; i < 3; i++) glowArc(ctx, 520 + i * 10, 140, 470 - i * 14, Math.PI * .62, Math.PI * .98, 2.2 - i * .5, ['#00E5FF', '#5CF2FF', '#B3FAFF'][i], 22 - i * 6);
    for (let i = 0; i < 3; i++) glowArc(ctx, -260 - i * 8, 1250, 520 - i * 14, -Math.PI * .42, -Math.PI * .02, 2.2 - i * .5, ['#FF2BD6', '#FF6BE4', '#FFC2F3'][i], 22 - i * 6);
    glowArc(ctx, 133, 667, 330, -Math.PI * .1, Math.PI * .25, 1, '#A26BFF', 16, .7);
    blob(ctx, 133, 667, 120, '#7A2BFF', .25, 1);
    grain(ctx, 9);
  },
  limeStipple(ctx) {
    ctx.fillStyle = '#3B1E6E'; ctx.fillRect(0, 0, W, H);
    const f = (x, y) => .5 + .5 * Math.sin(y * .0068 - x * .011 + .4 + 1.4 * Math.sin(y * .0037 + x * .012));
    dither(ctx, f, '#C6FF3A', '#2A1260', 1.0);
    const d = ctx.getImageData(0, 0, W, H), p = d.data;   // re-saturate after stipple
    for (let i = 0; i < p.length; i += 4) { const m = (p[i] + p[i + 1] + p[i + 2]) / 3; for (let k = 0; k < 3; k++) p[i + k] = clamp(m + (p[i + k] - m) * 1.5, 0, 255); }
    ctx.putImageData(d, 0, 0); grain(ctx, 12);
  },
  tropicWaves(ctx) {
    const P1 = ['#0047FF', '#00C2FF', '#00D68F', '#FFE03A', '#FF6A3D', '#FF3FA4', '#7A2BFF', '#0047FF'];
    paint(ctx, (X, Y) => { const u = Y * .9 - X * .6 + 30 * Math.sin(Y * .005 + X * .014); return pal(P1, u / 1100); });
    blur(ctx, 8);
    grain(ctx, 10);
  },
  lava(ctx) {
    mesh(ctx, '#1A0033', [
      [240, 80, 200, '#FF1F3D', .95, 1.2], [20, 260, 170, '#FF7A00', .9, 1.4], [200, 520, 180, '#FF2BB0', .85, 1.3],
      [40, 760, 190, '#6A00F4', .9, 1.4], [250, 980, 190, '#FF4D1A', .85, 1.3], [60, 1240, 200, '#FF2BB0', .8, 1.1], [267, 1334, 120, '#FFC23A', .7, 1]
    ], 16, 9);
  },
  ocean(ctx) {
    mesh(ctx, '#04103A', [
      [0, 40, 190, '#00E0C6', .9, 1.3], [267, 300, 200, '#2B2FD9', .9, 1.5], [60, 620, 190, '#00A6FF', .8, 1.4],
      [240, 860, 180, '#1A0B7A', .9, 1.3], [30, 1100, 200, '#00E0C6', .75, 1.2], [260, 1300, 160, '#8A3BFF', .7, 1]
    ], 14, 34, '#3D2BFF', .22);
  },
  candy(ctx) {
    mesh(ctx, '#5B2BE0', [
      [40, 60, 200, '#FF3D9A', .95, 1.3], [250, 330, 190, '#FF8A5B', .9, 1.4], [30, 620, 190, '#A77BFF', .85, 1.4],
      [240, 820, 170, '#FF2E7A', .85, 1.3], [60, 1080, 200, '#FFB23A', .75, 1.2], [250, 1300, 170, '#3A1BB0', .85, 1]
    ], 16, 22, '#FFFFFF', .04);
  },
  acid(ctx) {
    ctx.fillStyle = '#170A52'; ctx.fillRect(0, 0, W, H);
    blob(ctx, 0, 0, 240, '#3A0FA8', .8, 1.5); blob(ctx, 267, 1334, 260, '#0A2A8A', .8, 1.3);
    const band = (y0, k, w, col, a) => {
      ctx.save(); ctx.translate(133 * S, y0 * S); ctx.rotate(k);
      const g = ctx.createLinearGradient(0, -w * S, 0, w * S);
      g.addColorStop(0, rgb(hex(col), 0)); g.addColorStop(.5, rgb(hex(col), a)); g.addColorStop(1, rgb(hex(col), 0));
      ctx.fillStyle = g; ctx.fillRect(-700 * S, -w * S, 1400 * S, w * 2 * S); ctx.restore();
    };
    band(540, -.55, 150, '#00C8FF', .55); band(560, -.55, 70, '#B6FF00', .9); band(570, -.55, 18, '#F2FFB0', .8);
    band(1150, -.55, 90, '#FF2BD6', .55);
    blur(ctx, 4); grain(ctx, 24);
  },
  prism(ctx) {
    const g = ctx.createConicGradient(0.6, 190 * S, 760 * S);
    ['#FF3B3B', '#FF9F1C', '#FFE53B', '#3BFF7A', '#1CC8FF', '#6B3BFF', '#FF3BD1', '#FF3B3B'].forEach((c, i, a) => g.addColorStop(i / (a.length - 1), c));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    blob(ctx, 133, 667, 120, '#1A0A3A', .35, 1.4);
    blur(ctx, 40); vignette(ctx, .4); grain(ctx, 12);
  },
};
Object.assign(BG, B2);
})();
