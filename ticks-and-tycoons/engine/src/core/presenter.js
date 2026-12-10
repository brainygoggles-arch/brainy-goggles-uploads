// Presenter bubble (picture-in-picture). For now a 2D STAND-IN for the Blender presenter, driven by the same data
// the 3D rig will use: data/mouth.json (Rhubarb visemes A-H, X) and data/level.json (voice loudness per frame).
// Later, drawPresenter() draws the Blender render (transparent video frames) inside the same circle instead.
import { ctx, C, clamp, lerp, seg, E, rnd, TAU } from './lib.js';

let MOUTH = [], LEVEL = { fps: 30, v: [] };
export async function loadPresenter() {
  const get = async (f) => { const r = await fetch(f, { cache: 'no-store' }); if (!r.ok) throw new Error(`missing ${f}`); return r.json(); };
  MOUTH = (await get('data/mouth.json')).mouthCues; LEVEL = await get('data/level.json');
}
export const level = (t) => { const i = Math.floor(t * LEVEL.fps); return LEVEL.v[Math.max(0, Math.min(LEVEL.v.length - 1, i))] || 0; };
const smoothLevel = (t) => { let s = 0, n = 0; for (let k = -6; k <= 6; k++) { s += level(t + k / 30); n++; } return s / n; };

// mouth shapes: [width, open height, roundness 0..1, teeth 0..1]   (Preston Blair set used by Rhubarb)
const SHAPE = { X: [30, 2, 0, 0], A: [32, 1, 0, 0], B: [38, 9, 0, 1], C: [42, 19, 0.1, 0.6], D: [44, 28, 0.1, 0.5],
  E: [32, 21, 0.6, 0.2], F: [22, 15, 1, 0], G: [38, 7, 0, 1], H: [38, 16, 0.1, 0.3] };
function mouthAt(t) {
  let i = MOUTH.findIndex((c) => t >= c.start && t < c.end); if (i < 0) return SHAPE.X;
  const cur = SHAPE[MOUTH[i].value] || SHAPE.X, prev = i > 0 ? SHAPE[MOUTH[i - 1].value] || SHAPE.X : SHAPE.X;
  const k = E.out3(seg(t, MOUTH[i].start, MOUTH[i].start + 0.06));     // 60 ms blend between shapes, no snapping
  return cur.map((v, j) => lerp(prev[j], v, k));
}
// blinks at irregular, human intervals (never a fixed rhythm); a double-blink now and then
const BLINKS = (() => { const b = []; let t = 1.1; for (let i = 0; t < 400; i++) { b.push(t); if (rnd(i * 3.1) < 0.15) b.push(t + 0.28); t += 2.4 + rnd(i * 7.7) * 3.2; } return b; })();
const blinkAt = (t) => { for (const b of BLINKS) { const d = t - b; if (d >= 0 && d < 0.16) return Math.sin((d / 0.16) * Math.PI); } return 0; };

/** draw the bubble. look: 'cam' | 'chart' (gaze towards the chart side), side: which side the chart is on (-1 left, 1 right) */
export function drawPresenter(t, { x, y, r, alpha = 1, look = 'cam', lookK = 1, side = -1 }) {
  if (r <= 1 || alpha <= 0) return;
  const s = r / 150, lv = smoothLevel(t);
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y);
  // drop shadow plate + bubble
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.arc(0, 8 * s, r + 6 * s, 0, TAU); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip();
  ctx.fillStyle = '#1B2026'; ctx.fillRect(-r, -r, 2 * r, 2 * r);
  ctx.fillStyle = 'rgba(242,181,68,0.10)'; ctx.beginPath(); ctx.arc(-r * 0.9, -r * 0.6, r * 1.1, 0, TAU); ctx.fill(); // desk-lamp spill
  ctx.scale(s, s);
  // head motion: small nods tied to speech emphasis (not constant wobble), slow sway when quiet
  const gaze = look === 'chart' ? lookK : 0;
  const nod = (lv - 0.35) * 5 * (0.6 + 0.4 * Math.sin(t * 2.1)), tilt = Math.sin(t * 0.7) * 0.025 + gaze * side * 0.05;
  // torso: hoodie
  ctx.fillStyle = '#262B32'; ctx.beginPath(); ctx.moveTo(-150, 170); ctx.bezierCurveTo(-140, 80, -80, 60, 0, 58); ctx.bezierCurveTo(80, 60, 140, 80, 150, 170); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1D2127'; ctx.beginPath(); ctx.moveTo(-58, 62); ctx.quadraticCurveTo(0, 108, 58, 62); ctx.quadraticCurveTo(0, 82, -58, 62); ctx.fill();          // hood fold
  ctx.strokeStyle = C.amber; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-20, 80); ctx.lineTo(-24, 122); ctx.moveTo(20, 80); ctx.lineTo(24, 118); ctx.stroke(); // drawstrings
  ctx.fillStyle = '#A97A5F'; ctx.fillRect(-20, 36, 40, 32);                                                                             // neck
  ctx.save(); ctx.translate(0, 20 + nod); ctx.rotate(tilt);
  // head
  ctx.fillStyle = '#C08D6E'; ctx.beginPath(); ctx.ellipse(0, -28, 52, 64, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#B07E60'; ctx.beginPath(); ctx.ellipse(-50, -24, 9, 15, 0, 0, TAU); ctx.ellipse(50, -24, 9, 15, 0, 0, TAU); ctx.fill(); // ears
  // hair: short sides, textured top swept to one side
  ctx.fillStyle = '#17130F'; ctx.beginPath(); ctx.moveTo(-54, -30); ctx.bezierCurveTo(-60, -92, -10, -112, 30, -100); ctx.bezierCurveTo(62, -92, 62, -60, 54, -34);
  ctx.bezierCurveTo(44, -64, 20, -70, -6, -66); ctx.bezierCurveTo(-30, -62, -44, -52, -54, -30); ctx.fill();
  // eyes: gaze + blink
  const bl = blinkAt(t), gx = gaze * side * 6, gy = gaze * 3;
  for (const ex of [-20, 20]) {
    ctx.fillStyle = '#F1EBE2'; ctx.beginPath(); ctx.ellipse(ex, -30, 10, 7 * (1 - bl * 0.95), 0, 0, TAU); ctx.fill();
    if (bl < 0.6) { ctx.fillStyle = '#2A1C14'; ctx.beginPath(); ctx.arc(ex + gx, -30 + gy, 5, 0, TAU); ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(ex + gx + 1.5, -32 + gy, 1.4, 0, TAU); ctx.fill(); }
  }
  // brows: lift a little on emphasis (loud moments), asymmetric
  const br = clamp((lv - 0.55) * 2) * 4;
  ctx.strokeStyle = '#17130F'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-31, -46 - br); ctx.quadraticCurveTo(-20, -51 - br, -9, -47 - br * 0.6); ctx.moveTo(9, -47 - br * 0.3); ctx.quadraticCurveTo(20, -51 - br * 0.5, 31, -46 - br * 0.5); ctx.stroke();
  // nose
  ctx.strokeStyle = '#9C6C50'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-2, -22); ctx.quadraticCurveTo(-6, -6, 3, -4); ctx.stroke();
  // mouth (viseme)
  const [mw, mh, round, teeth] = mouthAt(t), w = mw * (1 - round * 0.25), my = 14;
  ctx.fillStyle = '#5B2A24'; ctx.beginPath(); ctx.ellipse(0, my, w / 2, Math.max(1.5, mh / 2), 0, 0, TAU); ctx.fill();
  if (teeth > 0.2 && mh > 4) { ctx.save(); ctx.beginPath(); ctx.ellipse(0, my, w / 2, mh / 2, 0, 0, TAU); ctx.clip(); ctx.fillStyle = '#EFE8DE'; ctx.fillRect(-w / 2, my - mh / 2, w, Math.min(6, mh * 0.4) * teeth + 1); ctx.restore(); }
  ctx.strokeStyle = '#7A4536'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, my, w / 2, Math.max(1.5, mh / 2), 0, 0, TAU); ctx.stroke();
  ctx.restore(); ctx.restore();
  // ring: thin amber, breathes slightly with the voice
  ctx.strokeStyle = C.amber; ctx.lineWidth = 4 + lv * 3; ctx.globalAlpha *= 0.9; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
  ctx.restore();
}

/** bubble placement over time from keyframes [{ t, x, y, r, look }], moving with the heavy camera curve */
export function bubbleAt(keys, t) {
  if (!keys.length || t < keys[0].t) return null;
  let i = keys.length - 1; while (i > 0 && keys[i].t > t) i--;
  const a = keys[i], b = keys[i + 1], d = a.dur ?? 0.6;
  if (!b || t < b.t - (b.dur ?? 0.6)) {
    const enter = a.enter ? E.out3(seg(t, a.t, a.t + 0.35)) : 1;
    return { ...a, r: a.r * (a.enter ? lerp(0.82, 1, enter) : 1), alpha: (a.alpha ?? 1) * enter };
  }
  const k = E.cam(seg(t, b.t - (b.dur ?? 0.6), b.t));
  return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), r: lerp(a.r, b.r, k), alpha: lerp(a.alpha ?? 1, b.alpha ?? 1, k), look: k < 0.5 ? a.look : b.look, side: b.side ?? a.side };
}
