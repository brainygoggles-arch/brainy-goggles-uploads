// Extra acting for the hero: drawn in HEAD space (front view) through gog({ fx }). Head centre (386, 221), r 155.
import { ctx, clamp, lerp, seg, eo, eio, eob, rnd, TAU } from './lib.js';
import * as K from './kit.js';
import { gog } from './gog.js';
const { P } = K, INK = '#141414';
const st = (w = 8, c = INK) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
const EYE = [[332, 219], [470, 219]], MX = 401, MY = 311;
/** hero framed by his HEAD: cx, cy = head centre on screen, r = head radius on screen */
export function closeup(cx, cy, r, o = {}) { const s = r / 155 / 0.86; gog({ x: cx - 0.5 * s * 0.86, y: cy + 660 * 0.86 * s, s, view: 'front', mood: 'calm', ...o }); }
/** big round lidless eyes. l/r = pupil offset [-1..1, -1..1] per eye; red 0..1 veins; dry 0..1 cracks; size k */
export function wide({ l = [0, 0], r = l, red = 0, dry = 0, k = 1, pk = 1, wet = 0 } = {}) {
  EYE.forEach(([x, y], i) => {
    const R = 50 * k, [lx, ly] = i ? r : l;
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fillStyle = red ? `rgb(255,${Math.round(255 - 42 * red)},${Math.round(255 - 46 * red)})` : '#fff'; ctx.fill(); ctx.clip();
    if (red) for (let j = 0; j < 9; j++) { const a = j * TAU / 9 + i, w = 0.18 * (rnd(j + i * 9) - 0.5); ctx.globalAlpha = red; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * R, y + Math.sin(a) * R); ctx.quadraticCurveTo(x + Math.cos(a + w * 2) * R * 0.75, y + Math.sin(a + w * 2) * R * 0.75, x + Math.cos(a + w) * R * 0.52, y + Math.sin(a + w) * R * 0.52); st(3.2, P.red); ctx.globalAlpha = 1; }
    const px = x + lx * R * 0.5, py = y + ly * R * 0.5;
    ctx.beginPath(); ctx.arc(px, py, 19 * k * pk, 0, TAU); ctx.fillStyle = INK; ctx.fill();
    ctx.beginPath(); ctx.arc(px - 6 * k, py - 7 * k, 5.5 * k * pk, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill();
    if (dry) { ctx.globalAlpha = dry; for (let j = 0; j < 5; j++) { const a = j * 1.3 + i; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * R * 0.95, y + Math.sin(a) * R * 0.95); ctx.lineTo(x + Math.cos(a + 0.25) * R * 0.66, y + Math.sin(a + 0.25) * R * 0.66); ctx.lineTo(x + Math.cos(a - 0.1) * R * 0.42, y + Math.sin(a - 0.1) * R * 0.42); st(3.5, '#8A6A55'); } ctx.globalAlpha = 1; }
    if (wet) { ctx.globalAlpha = 0.75 * wet; ctx.beginPath(); ctx.ellipse(x, y + R * 0.8, R * 0.95, R * 0.42, 0, 0, TAU); ctx.fillStyle = '#9FD8F5'; ctx.fill(); ctx.globalAlpha = 1; }
    ctx.restore(); ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); st(8);
  });
}
export function nose(k = 1, col = '#FFB9A6') { if (k <= 0) return; ctx.beginPath(); ctx.ellipse(MX, 268, 30 * k, 25 * k, 0, 0, TAU); ctx.fillStyle = col; ctx.fill(); st(8); ctx.beginPath(); ctx.ellipse(MX - 9 * k, 260, 8 * k, 5 * k, -0.4, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fill(); }
/** tear streams down the cheeks, p 0..1 length; t animates the drops */
export function tears(t, p = 1) {
  if (p <= 0) return;
  EYE.forEach(([x, y], i) => { const x0 = x + (i ? 12 : -12), y0 = y + 46, y1 = lerp(y0, 378, p), w = 17;
    ctx.beginPath(); ctx.moveTo(x0 - w * 0.6, y0); ctx.quadraticCurveTo(x0 + (i ? 14 : -14) - w / 2, (y0 + y1) / 2, x0 - w / 2 + (i ? -8 : 8), y1); ctx.arc(x0 + (i ? -8 : 8), y1, w / 2 + 2, Math.PI, 0, true); ctx.quadraticCurveTo(x0 + (i ? 14 : -14) + w / 2, (y0 + y1) / 2, x0 + w * 0.6, y0); ctx.closePath(); ctx.fillStyle = '#8CCFF2'; ctx.fill(); st(5);
  });
}
/** mouths */
export function cheeks(k = 1, chew = 0, crumbs = 0) {
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(MX + s * 96, 318 + chew * s * 7, 62 * k, 52 * k, 0, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.beginPath(); ctx.ellipse(MX + s * 96, 318 + chew * s * 7, 62 * k, 52 * k, 0, s > 0 ? -1.9 : Math.PI - 1.15 , s > 0 ? 1.9 : Math.PI + 1.9); st(8); ctx.beginPath(); ctx.ellipse(MX + s * 104, 322 + chew * s * 7, 22 * k, 13 * k, 0, 0, TAU); ctx.fillStyle = '#FFC9C2'; ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(MX - 26, 322 + chew * 6); ctx.quadraticCurveTo(MX - 8, 310 - chew * 6, MX + 6, 322); ctx.quadraticCurveTo(MX + 18, 330 + chew * 6, MX + 28, 320); st(9);
  for (let i = 0; i < crumbs; i++) { ctx.beginPath(); ctx.arc(MX - 46 + rnd(i) * 92, 336 + rnd(i + 40) * 26, 3 + rnd(i + 9) * 4, 0, TAU); ctx.fillStyle = '#D9A05B'; ctx.fill(); }
}
export function openMouth({ w = 46, h = 40, tongue = 1, teeth = true, y = 318, dry = 0 } = {}) {
  ctx.save(); ctx.beginPath(); ctx.roundRect(MX - w, y - h * 0.6, w * 2, h * 1.35, [14, 14, w * 0.8, w * 0.8]); ctx.fillStyle = '#7A2A2E'; ctx.fill(); ctx.save(); ctx.clip();
  if (tongue) { ctx.beginPath(); ctx.ellipse(MX, y + h * 0.68, w * 0.68, h * 0.42, 0, 0, TAU); ctx.fillStyle = dry ? '#D9A08F' : '#F08A8A'; ctx.fill(); st(4); }
  if (teeth) { ctx.fillStyle = '#fff'; ctx.fillRect(MX - w, y - h * 0.62, w * 2, h * 0.34); ctx.beginPath(); ctx.moveTo(MX - w, y - h * 0.28); ctx.lineTo(MX + w, y - h * 0.28); st(4); }
  ctx.restore(); ctx.beginPath(); ctx.roundRect(MX - w, y - h * 0.6, w * 2, h * 1.35, [14, 14, w * 0.8, w * 0.8]); st(8); ctx.restore();
}
/** tongue out of a smiling/flat mouth, len px */
export function tongueOut(len = 60, dry = 0, wob = 0) {
  ctx.beginPath(); ctx.moveTo(MX - 42, 304); ctx.quadraticCurveTo(MX, 314, MX + 42, 304); st(9);
  if (len > 4) { ctx.beginPath(); ctx.moveTo(MX - 24, 309); ctx.quadraticCurveTo(MX - 30 + wob, 309 + len, MX + wob, 312 + len); ctx.quadraticCurveTo(MX + 30 + wob, 309 + len, MX + 24, 309); ctx.closePath(); ctx.fillStyle = dry ? '#D9A08F' : '#F08A8A'; ctx.fill(); st(7); ctx.beginPath(); ctx.moveTo(MX, 316); ctx.lineTo(MX + wob * 0.7, 300 + len * 0.8); st(4); }
}
export function grit() { ctx.beginPath(); ctx.roundRect(MX - 46, 296, 92, 34, 12); ctx.fillStyle = '#fff'; ctx.fill(); st(8); for (const d of [-23, 0, 23]) { ctx.beginPath(); ctx.moveTo(MX + d, 298); ctx.lineTo(MX + d, 328); st(4); } ctx.beginPath(); ctx.moveTo(MX - 44, 313); ctx.lineTo(MX + 44, 313); st(4); }
export function sealed(p = 0) { ctx.beginPath(); ctx.moveTo(MX - 34, 312); ctx.lineTo(MX + 34, 312); st(10); for (const d of [-20, 0, 20]) { ctx.beginPath(); ctx.moveTo(MX + d - 4, 302 - p * 3); ctx.lineTo(MX + d + 4, 322 + p * 3); st(5); } }
export function brows(a = -0.3, dy = 0) { for (const i of [0, 1]) { const x = EYE[i][0], s = i ? 1 : -1; ctx.beginPath(); ctx.moveTo(x - 34, 156 + dy + s * a * 30); ctx.lineTo(x + 34, 156 + dy - s * a * 30); st(9); } }
/** the friend: a different person (never the hero) */
export function pal(x, y, s = 1, { mouth = 'talk', t = 0, flip = false } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -s : s, s);
  K.ell(70, -330, 70, 130, '#7B4A2E', 7, -0.25);                                                        // ponytail
  ctx.beginPath(); ctx.moveTo(-150, 900); ctx.lineTo(-135, 100); ctx.quadraticCurveTo(-130, -120, 0, -140); ctx.quadraticCurveTo(130, -120, 135, 100); ctx.lineTo(150, 900); ctx.closePath(); ctx.fillStyle = '#F28C6A'; ctx.fill(); st(7);
  K.circ(0, -260, 130, '#F3C7A2', 7);
  ctx.beginPath(); ctx.arc(0, -260, 130, Math.PI * 1.02, Math.PI * 1.98); ctx.quadraticCurveTo(30, -330, -126, -268); ctx.closePath(); ctx.fillStyle = '#7B4A2E'; ctx.fill(); st(7);
  for (const d of [-58, 18]) { ctx.beginPath(); ctx.ellipse(d, -250, 12, 17, 0, 0, TAU); ctx.fillStyle = INK; ctx.fill(); ctx.beginPath(); ctx.arc(d - 3, -257, 4, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); }
  const o = mouth === 'talk' ? 6 + 16 * Math.abs(Math.sin(t * 11)) : 5; ctx.beginPath(); ctx.ellipse(-22, -196, 22, o, 0, 0, TAU); ctx.fillStyle = '#7A2A2E'; ctx.fill(); st(6);
  ctx.restore();
}
/** soft glow / vignette and full-frame fills */
export function bg(a, b = a) { const g = ctx.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, a); g.addColorStop(1, b); ctx.fillStyle = g; ctx.fillRect(-300, -300, 1680, 2520); }
export function rays(x, y, col, n = 16, t = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.15); ctx.fillStyle = col; for (let i = 0; i < n; i++) { ctx.rotate(TAU / n); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(1900, -110); ctx.lineTo(1900, 110); ctx.closePath(); ctx.fill(); } ctx.restore(); }
export function tag(text, x, y, s = 1, fill = '#FFD43B', col = P.ink) { if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.font = '900 84px Montserrat'; const w = ctx.measureText(text).width + 84; K.rrect(-w / 2, -70, w, 140, 34, fill, 8); K.label(text, 0, 5, 84, col); ctx.restore(); }
export function shake(t, a) { return [Math.sin(t * 61) * a, Math.cos(t * 53) * a]; }
