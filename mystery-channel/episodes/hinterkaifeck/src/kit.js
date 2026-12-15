// World kit for "The Footprints Never Left This House": snow with real perspective, pines, the farm, smoke, snowfall, lamps.
import { ctx, clamp, lerp, seg, eio, rnd, TAU } from './core/lib.js';
import { project } from './core/cine.js';
export const W = 1080, H = 1920, INK = '#030505', CY = [150, 245, 228], WARM = [255, 190, 112], MOON = [176, 214, 208], PALE = '#d5e6e1', DIM = '#93aaa4';
export const mix3 = (a, b, k) => a.map((v, i) => (v + (b[i] - v) * k) | 0);
export const rgb = (a, al = 1) => `rgba(${a[0] | 0},${a[1] | 0},${a[2] | 0},${al})`;
export const scr = (c, fn) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); fn(c); c.restore(); };
export const UI = (fn) => scr(ctx, fn);
export const smooth = (t, a, b) => { const k = clamp((t - a) / (b - a)); return k * k * k * (k * (6 * k - 15) + 10); };
const SP = {};
export function sprite(col) { const k = col.join(); if (SP[k]) return SP[k]; const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, rgb(col, 1)); r.addColorStop(0.35, rgb(col, 0.55)); r.addColorStop(0.7, rgb(col, 0.14)); r.addColorStop(1, rgb(col, 0)); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return (SP[k] = cv); }
export function puff(c, col, x, y, r, a, sy = 1) { if (a <= 0.004) return; c.globalAlpha = clamp(a); c.drawImage(sprite(col), x - r, y - r * sy, 2 * r, 2 * r * sy); c.globalAlpha = 1; }

export function skyP(cam, top, low, o = {}) {
  return { Z: 9e5, draw: (c) => scr(c, () => { const h = H / 2 + (cam.pitch || 0); const g = c.createLinearGradient(0, h - 1500, 0, h + 60); g.addColorStop(0, rgb(top)); g.addColorStop(0.55, rgb(mix3(top, low, 0.55))); g.addColorStop(1, rgb(low)); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (o.moon) { const [mx, my, mr] = o.moon; puff(c, MOON, mx, my, mr * 5, 0.35); c.fillStyle = '#c9dbd6'; c.beginPath(); c.arc(mx, my, mr, 0, TAU); c.fill(); c.fillStyle = 'rgba(120,145,140,0.35)'; for (const [a, b, r] of [[-0.3, -0.2, 0.25], [0.3, 0.25, 0.2], [0.05, 0.5, 0.14], [0.35, -0.35, 0.12]]) { c.beginPath(); c.arc(mx + a * mr, my + b * mr, r * mr, 0, TAU); c.fill(); } }
    for (let i = 0; i < 6; i++) puff(c, mix3(top, low, 0.8), ((rnd(i + 40) * 1500 + (o.t || 0) * (6 + 5 * rnd(i)) * (o.cloud || 1)) % 1700) - 300, h - 200 - 800 * rnd(i + 9), 420 + 200 * rnd(i + 3), 0.3, 0.28); }) };
}
/** snow ground in true perspective, with drifts, and (optionally) a trail of footprints */
export function snowP(cam, far, near, o = {}) {
  return { Z: o.Z ?? 60000, draw: (c) => scr(c, () => { const h = H / 2 + (cam.pitch || 0) - 1; if (cam.roll) { c.translate(W / 2, h); c.rotate(cam.roll); c.translate(-W / 2, -h); }
    const g = c.createLinearGradient(0, h, 0, H); g.addColorStop(0, rgb(far)); g.addColorStop(0.16, rgb(mix3(far, near, 0.3))); g.addColorStop(1, rgb(near)); c.fillStyle = g; c.fillRect(-200, h, W + 400, H - h + 200);
    const lite = mix3(near, [205, 224, 219], 0.4), dark = mix3(near, [0, 0, 0], 0.45);
    for (let i = 0; i < 90; i++) { const Z0 = 150 + 120 * i * (0.6 + rnd(i)), Z = Z0 + Math.ceil(Math.max(0, cam.z + 90 - Z0) / 6000) * 6000, d = Z - cam.z; if (d < 90 || d > 7000) continue; const X = (rnd(i + 70) - 0.5) * 3600 + cam.x * 0.9, p = project(cam, Z, X, 0), wv = (160 + 240 * rnd(i + 5)) * p.s; puff(c, i % 2 ? lite : dark, p.x, p.y, wv, 0.2 * clamp(d / 260) * clamp(1.4 - d / 5000), clamp(0.05 + 22 / d, 0.04, 0.2)); }
    if (o.under) o.under(c);
    if (o.prints) prints(c, cam, { ...o.prints, ink: o.prints.ink ?? mix3(near, [4, 10, 10], 0.82), rim: o.prints.rim ?? mix3(near, [220, 238, 233], 0.5) });
    if (o.over) o.over(c); }) };
}
const SOLE = [[-0.5, 0.38], [-0.82, 0.52], [-1.02, 0.7], [-0.92, 0.9], [-0.35, 1.03], [0.35, 1.0], [0.82, 0.86], [0.86, 0.66], [0.62, 0.5], [0.5, 0.38]], HEEL = [[-0.5, -0.02], [-0.76, 0.1], [-0.74, 0.3], [-0.3, 0.32], [0.3, 0.32], [0.7, 0.3], [0.72, 0.1], [0.45, -0.02]];
export function prints(c, cam, { path, z0, z1, gap = 74, ink, rim, show = () => 1, dir = 1, size = 1 }) {
  for (let i = Math.floor((z1 - z0) / gap); i >= 0; i--) { const Z = z0 + i * gap, d = Z - cam.z; if (d < 46 || d > 5200) continue; const k = show(i, Z); if (k <= 0.01) continue;
    const side = i % 2 ? 1 : -1, X = path(Z) + side * 17, slope = path(Z + 10) - path(Z - 10), a = project(cam, Z, X, 0), b = project(cam, Z + 46 * size, X + slope * 2.3, 0), al = k * clamp(1.15 - d / 4600) * clamp((d - 46) / 60);
    const len = 48 * size, hw = 11.5 * size, M = (u, v, ox = 0, oy = 0) => { const q = project(cam, Z + (dir > 0 ? v : 1 - v) * len, X + u * hw * side + slope * v * 2.2, 0); return [q.x + ox * q.s, q.y + oy * q.s * Math.min(1, 260 / d)]; };
    const shape = (P, ox, oy) => { const Q = P.map(([u, v]) => M(u, v, ox, oy)), n = Q.length, m = (j) => [(Q[j % n][0] + Q[(j + 1) % n][0]) / 2, (Q[j % n][1] + Q[(j + 1) % n][1]) / 2]; c.beginPath(); c.moveTo(...m(n - 1)); for (let j = 0; j < n; j++) c.quadraticCurveTo(...Q[j], ...m(j)); c.closePath(); };
    for (const P of [SOLE, HEEL]) { c.globalAlpha = al * 0.6; c.fillStyle = rgb(rim); shape(P, 2.4, 3.2); c.fill(); c.globalAlpha = al * 0.95; c.fillStyle = rgb(ink); shape(P, 0, 0); c.fill();
      if (d < 1100) { c.save(); shape(P, 0, 0); c.clip(); c.globalAlpha = al * 0.55; c.fillStyle = rgb(mix3(ink, rim, 0.3)); shape(P, 2.2, 4.2); c.fill(); if (P === SOLE && d < 700) { c.strokeStyle = rgb(ink); c.lineWidth = 1.5 * a.s; c.globalAlpha = al * 0.7; for (const v of [0.5, 0.61, 0.72, 0.83]) { c.beginPath(); c.moveTo(...M(-0.8, v, 1, 3)); c.lineTo(...M(0.7, v, 1, 3)); c.stroke(); } } c.restore(); } } }
  c.globalAlpha = 1;
}
export function snowfall(c, t, o = {}) {
  const n = o.n ?? 130, w = o.wind ?? 60, k = o.k ?? 1; c.save();
  for (let i = 0; i < n; i++) { const d = Math.pow(rnd(i * 3.7), 2.2), v = 70 + 330 * d, r = 1.3 + 7 * d; const x = ((rnd(i + 11) * 1400 + t * w * (0.5 + 1.6 * d) + 26 * Math.sin(t * (0.7 + rnd(i)) + i)) % 1400 + 1400) % 1400 - 160, y = ((rnd(i + 5) * 2100 + t * v) % 2100) - 90;
    if (r > 4) puff(c, [222, 238, 234], x, y, r * 2.2, 0.5 * k * (1 - 0.35 * d)); else { c.globalAlpha = (0.28 + 0.5 * d) * k; c.fillStyle = '#dcebe7'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } }
  c.restore(); c.globalAlpha = 1;
}
export function pine(c, x, base, h, col, snow, seed = 1) {
  const w = h * (0.21 + 0.05 * rnd(seed)), n = 9, L = [], R = []; c.fillStyle = col; c.fillRect(x - h * 0.018, base - h * 0.16, h * 0.036, h * 0.17); if (pine.mound) { const q = pine.mound; puff(c, q, x, base + h * 0.012, h * 0.13, 1, 0.2); puff(c, q, x, base + h * 0.016, h * 0.09, 1, 0.22); c.fillStyle = col; }
  for (let i = 0; i < n; i++) { const u = i / n, v = (i + 1) / n, y0 = base - h * (0.1 + 0.9 * u), y1 = base - h * (0.1 + 0.9 * v), a = w * Math.pow(1 - u, 0.85) * (0.86 + 0.28 * rnd(seed + i)), b = w * Math.pow(1 - u, 0.85) * (0.86 + 0.28 * rnd(seed + i + 20)); L.push([x - a, y0 + h * 0.016], [x - a * 0.46, y1 + h * 0.034]); R.push([x + b, y0 + h * 0.016], [x + b * 0.46, y1 + h * 0.034]); }
  c.beginPath(); c.moveTo(x, base - h * 0.1); for (const p of L) c.lineTo(...p); c.lineTo(x, base - h * 1.02); for (const p of R.reverse()) c.lineTo(...p); c.closePath(); c.fill();
  if (snow) { c.strokeStyle = snow; c.lineCap = 'round'; c.lineWidth = h * 0.009; for (let i = 0; i < L.length; i += 2) { const p = L[i], q = L[i + 1]; c.beginPath(); c.moveTo(p[0] + h * 0.012, p[1] - h * 0.014); c.quadraticCurveTo((p[0] + q[0]) / 2 + h * 0.01, (p[1] + q[1]) / 2, q[0], q[1] - h * 0.01); c.stroke(); } }
}
export function forest(c, x0, x1, n, hmin, hmax, col, snow, seed = 1, base = 0) { for (let i = 0; i < n; i++) pine(c, lerp(x0, x1, (i + 0.6 * rnd(seed + i)) / n), base + 10, lerp(hmin, hmax, rnd(seed + i * 3)), col, snow, seed + i); }

// ── the farm (an illustration): one long low house and stable under a big roof, with a barn wing gable toward us ──
export const FARM = { attic: [620, -585], chim: [-430, -792], door: [-370, -95], wins: [-770, -590, -170, 10, 190], winY: -172 };
export function farm(c, x, base, k, o) {
  c.save(); c.translate(x, base); c.scale(k, k); const { wall, roof, snow, line = 'rgba(0,0,0,0.35)' } = o, dark = o.pane ?? '#0a1211';
  const win = (wx, wy, w, h, v) => { c.fillStyle = v > 0.01 ? rgb(mix3([12, 20, 19], o.light ?? [255, 206, 138], clamp(v))) : dark; c.fillRect(wx - w / 2, wy - h / 2, w, h); c.fillStyle = wall; c.fillRect(wx - 2.5, wy - h / 2, 5, h); c.fillRect(wx - w / 2, wy - 2.5, w, 5); };
  c.fillStyle = wall; c.fillRect(-470, -800, 80, 240); c.fillStyle = snow; c.beginPath(); c.roundRect(-482, -812, 104, 22, 10); c.fill();
  c.fillStyle = wall; c.fillRect(-900, -270, 1300, 290);
  c.fillStyle = roof; c.beginPath(); c.moveTo(-960, -246); c.lineTo(-850, -650); c.lineTo(420, -650); c.lineTo(560, -246); c.closePath(); c.fill();
  c.fillStyle = snow; c.beginPath(); c.moveTo(-866, -640); c.quadraticCurveTo(-200, -676, 424, -650); c.lineTo(470, -520); c.quadraticCurveTo(300, -470, 120, -520); c.quadraticCurveTo(-60, -450, -260, -505); c.quadraticCurveTo(-520, -440, -690, -500); c.quadraticCurveTo(-820, -460, -908, -470); c.closePath(); c.fill();
  c.fillStyle = snow; c.beginPath(); c.moveTo(-962, -246); c.quadraticCurveTo(-200, -274, 400, -250); c.lineTo(400, -236); c.lineTo(-962, -232); c.fill();
  FARM.wins.forEach((wx, i) => win(wx, FARM.winY, 78, 92, o.win ? o.win[i] ?? 0 : 0));
  c.fillStyle = o.door > 0.01 ? rgb(mix3([10, 16, 15], [255, 206, 138], o.door)) : '#0b1312'; c.fillRect(-420, -190, 100, 200); c.strokeStyle = line; c.lineWidth = 6; c.strokeRect(-420, -190, 100, 200);
  // barn wing
  c.fillStyle = wall; c.beginPath(); c.moveTo(340, 20); c.lineTo(340, -330); c.lineTo(620, -800); c.lineTo(900, -330); c.lineTo(900, 20); c.closePath(); c.fill();
  c.strokeStyle = line; c.lineWidth = 9; c.beginPath(); c.moveTo(350, -335); c.lineTo(890, -335); c.moveTo(620, -335); c.lineTo(620, -480); c.moveTo(450, -335); c.lineTo(520, -620); c.moveTo(790, -335); c.lineTo(720, -620); c.moveTo(505, -480); c.lineTo(735, -480); c.stroke();
  for (let i = 0; i < 15; i++) { c.lineWidth = 2; c.beginPath(); c.moveTo(356 + i * 38, -328); c.lineTo(356 + i * 38, 14); c.stroke(); }
  c.fillStyle = '#080e0d'; c.fillRect(520, -250, 200, 270); c.strokeRect(520, -250, 200, 270); if (!o.barnOpen) { c.lineWidth = 6; c.beginPath(); c.moveTo(620, -250); c.lineTo(620, 20); c.moveTo(524, -246); c.lineTo(616, 16); c.moveTo(716, -246); c.lineTo(624, 16); c.stroke(); }
  win(620, -585, 70, 86, o.attic ?? 0);
  c.strokeStyle = snow; c.lineWidth = 34; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(316, -316); c.lineTo(620, -822); c.lineTo(924, -316); c.stroke();
  c.strokeStyle = roof; c.lineWidth = 12; c.beginPath(); c.moveTo(330, -300); c.lineTo(620, -790); c.lineTo(910, -300); c.stroke();
  c.fillStyle = snow; c.beginPath(); c.moveTo(-980, 26); c.quadraticCurveTo(-700, -22, -430, 6); c.quadraticCurveTo(-370, 12, -310, 6); c.quadraticCurveTo(0, -24, 340, 2); c.quadraticCurveTo(440, -20, 515, 8); c.lineTo(725, 8); c.quadraticCurveTo(820, -20, 960, 26); c.closePath(); c.fill();
  c.restore();
}
export const at = (cam, Z, x, base, k, p) => { const q = project(cam, Z, x + p[0] * k, base + p[1] * k); return { x: q.x, y: q.y, s: q.s * k }; };
/** chimney smoke: soft puffs that rise, widen, bend with the wind and thin out (screen space) */
export function smoke(c, t, x, y, s, o = {}) {
  const n = o.n ?? 34, life = o.life ?? 5, wind = o.wind ?? 95, rise = o.rise ?? 190, col = o.col ?? [196, 214, 209];
  for (let i = 0; i < n; i++) { const a = ((t / life + i / n) % 1 + 1) % 1, id = i + Math.floor(t / life + i / n) * 37, T = a * life; const px = x + s * (wind * T * (0.35 + 0.65 * a) + (30 + 70 * a) * Math.sin(T * 1.5 + rnd(id) * 6) * a), py = y - s * (rise * T * (1 - 0.28 * a)) ; puff(c, col, px, py, s * (26 + 190 * a * (0.8 + 0.5 * rnd(id + 3))), (o.a ?? 0.5) * Math.min(1, a * 9) * Math.pow(1 - a, 1.3)); }
}
export function lampGlow(c, x, y, r, k = 1, col = WARM) { c.save(); c.globalCompositeOperation = 'lighter'; puff(c, col, x, y, r, 0.5 * k); puff(c, [255, 236, 205], x, y, r * 0.16, 0.9 * k); c.restore(); }
export function label(g, text, x, y, size = 34, col = PALE, a = 1, sp = 5) { g.save(); g.globalAlpha = clamp(a); g.font = `900 ${size}px Inter`; g.letterSpacing = sp + 'px'; g.textAlign = 'center'; g.fillStyle = col; g.shadowColor = 'rgba(0,0,0,0.75)'; g.shadowBlur = 16; g.fillText(text, x + sp / 2, y); g.restore(); }
export const flame = (t, s = 0) => 0.86 + 0.08 * Math.sin(t * 11 + s) + 0.06 * Math.sin(t * 17.3 + s * 2);
export function planks(c, x0, y0, x1, y1, step, base, line, vertical = false, seed = 0) {
  c.fillStyle = base; c.fillRect(x0, y0, x1 - x0, y1 - y0); let i = 0;
  for (let p = vertical ? x0 : y0; p < (vertical ? x1 : y1); p += step, i++) { const v = rnd(i + seed); c.fillStyle = v > 0.5 ? `rgba(255,255,255,${(v - 0.5) * 0.09})` : `rgba(0,0,0,${(0.5 - v) * 0.3})`; vertical ? c.fillRect(p, y0, step, y1 - y0) : c.fillRect(x0, p, x1 - x0, step); c.fillStyle = line; vertical ? c.fillRect(p, y0, 4, y1 - y0) : c.fillRect(x0, p, x1 - x0, 4);
    c.strokeStyle = 'rgba(0,0,0,0.14)'; c.lineWidth = 2; for (let j = 0; j < 2; j++) { const q = p + step * (0.3 + 0.35 * j); c.beginPath(); if (vertical) { c.moveTo(q, y0); c.bezierCurveTo(q + 8, lerp(y0, y1, 0.3), q - 8, lerp(y0, y1, 0.6), q + 3, y1); } else { c.moveTo(x0, q); c.bezierCurveTo(lerp(x0, x1, 0.3), q + 7, lerp(x0, x1, 0.6), q - 7, x1, q + 3); } c.stroke(); } }
}
export function key(c, x, y, s, a, col, edge) { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); for (const [w, st] of edge ? [[0, edge], [1, col]] : [[1, col]]) { c.strokeStyle = st; c.fillStyle = st; const o = w ? 0 : -3; c.save(); c.translate(o, o); c.lineWidth = 15; c.beginPath(); c.ellipse(0, 40, 30, 34, 0, 0, TAU); c.stroke(); c.fillRect(-8, 72, 16, 170); c.fillRect(-15, 84, 30, 12); c.fillRect(0, 196, 44, 14); c.fillRect(0, 222, 52, 18); c.restore(); } c.restore(); }
export function cow(c, x, base, s, t, face, col, munch = 1) {
  const n = 0.1 * Math.sin(t * 1.3 + x) * munch; c.save(); c.translate(x, base); c.scale(s * face, s); c.fillStyle = col; c.strokeStyle = col; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-250, -330); c.bezierCurveTo(-180, -372, 60, -352, 170, -350); c.bezierCurveTo(230, -350, 250, -260, 226, -190); c.bezierCurveTo(140, -130, -120, -120, -216, -160); c.bezierCurveTo(-276, -200, -280, -290, -250, -330); c.fill();
  for (const lx of [-212, -150, 130, 190]) { c.beginPath(); c.moveTo(lx - 24, -190); c.lineTo(lx + 24, -190); c.lineTo(lx + 13, 0); c.lineTo(lx - 13, 0); c.closePath(); c.fill(); }
  c.lineWidth = 9; c.beginPath(); c.moveTo(-254, -318); c.quadraticCurveTo(-296 + 20 * Math.sin(t * 1.6 + x), -200, -272 + 34 * Math.sin(t * 1.6 + x), -100); c.stroke();
  c.save(); c.translate(206, -304); c.rotate(0.5 + n); c.beginPath(); c.moveTo(-40, -44); c.quadraticCurveTo(90, -70, 140, -42); c.lineTo(140, 44); c.quadraticCurveTo(60, 74, -30, 80); c.closePath(); c.fill(); c.translate(140, 0); c.rotate(0.35 + n * 0.7);
  c.beginPath(); c.moveTo(-30, -52); c.quadraticCurveTo(30, -62, 60, -34); c.lineTo(134, -20); c.quadraticCurveTo(156, 8, 132, 34); c.lineTo(50, 48); c.quadraticCurveTo(-10, 54, -34, 40); c.closePath(); c.fill();
  c.beginPath(); c.ellipse(-12, -62, 40, 15, -0.5 + 0.2 * Math.sin(t * 2.3 + x), 0, TAU); c.fill(); c.lineWidth = 11; c.beginPath(); c.moveTo(12, -54); c.quadraticCurveTo(20, -98, 50, -102); c.stroke(); c.restore(); c.restore();
}
export function arm(c, x0, y0, x1, y1, w, col, skin = col) { // a sleeve and a hand reaching from (x0,y0) to (x1,y1)
  const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0); c.save(); c.translate(x0, y0); c.rotate(a); c.fillStyle = col; c.beginPath(); c.moveTo(0, -w * 1.25); c.quadraticCurveTo(L * 0.5, -w * 1.05, L - w * 1.9, -w * 0.72); c.lineTo(L - w * 1.9, w * 0.72); c.quadraticCurveTo(L * 0.5, w * 1.2, 0, w * 1.5); c.closePath(); c.fill(); c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(L - w * 2.2, -w * 0.78, w * 0.3, w * 1.56);
  c.strokeStyle = skin; c.fillStyle = skin; c.lineCap = 'round'; c.beginPath(); c.ellipse(L - w * 1.2, 0, w * 0.95, w * 0.55, 0, 0, TAU); c.fill(); for (let i = 0; i < 4; i++) { c.lineWidth = w * 0.27; c.beginPath(); c.moveTo(L - w * 0.7, -w * 0.36 + i * w * 0.24); c.quadraticCurveTo(L - w * 0.1, -w * 0.42 + i * w * 0.24, L + w * (0.28 - 0.09 * Math.abs(i - 1)), w * (0.02 + i * 0.2)); c.stroke(); } c.lineWidth = w * 0.3; c.beginPath(); c.moveTo(L - w * 1.2, w * 0.3); c.quadraticCurveTo(L - w * 0.6, w * 0.8, L - w * 0.1, w * 0.72); c.stroke(); c.restore();
}

export function hen(c, x, base, s, t, face) { const k = Math.pow(Math.max(0, Math.sin(t * 2.6 + x)), 3), a = 0.1 + 1.15 * k; c.save(); c.translate(x, base); c.scale(s * face, s); c.fillStyle = c.strokeStyle = '#0d0a07'; c.lineCap = 'round'; c.lineWidth = 5; for (const l of [-8, 10]) { c.beginPath(); c.moveTo(l, -40); c.lineTo(l + 2, -2); c.lineTo(l + 14, 0); c.stroke(); } c.beginPath(); c.moveTo(-74, -108); c.quadraticCurveTo(-50, -70, -10, -84); c.quadraticCurveTo(40, -96, 44, -62); c.quadraticCurveTo(34, -26, -6, -28); c.quadraticCurveTo(-52, -34, -74, -108); c.fill(); c.translate(26, -72); c.rotate(a); c.beginPath(); c.moveTo(-20, 8); c.quadraticCurveTo(-6, -30, 6, -56); c.quadraticCurveTo(26, -66, 32, -46); c.lineTo(48, -40); c.lineTo(32, -34); c.quadraticCurveTo(24, -6, 18, 14); c.fill(); c.beginPath(); c.arc(12, -62, 7, 0, 7); c.arc(22, -63, 6, 0, 7); c.fill(); c.restore(); }
