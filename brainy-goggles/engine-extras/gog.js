// The goggles character: traced body + head art (rig/*.svg) with a live face drawn on top.
// gog({ x, y, s, view: 'front'|'q34', pose, flip, mood, look: [lx, ly], blink, tilt, bob, lean, squash })
//   x, y   = point between the feet on the ground     s = size (1 ≈ 700 px tall)
//   mood   = calm | smile | happy | shock | sad | sus | think        (the face; works with every view and pose)
//   pose   = optional gesture body (front-facing), e.g. 'shrug'. POSES() lists them:
//            hold-on shrug point think shocked cheer facepalm arms-crossed thumbs-up wave present scared
import { ctx } from './lib.js';

const R = { meta: null, img: {}, poses: {} };
const INK = '#141414', TAU = Math.PI * 2;

export async function loadRig() {
  R.meta = await (await fetch('rig/rigmeta.json', { cache: 'no-store' })).json();
  for (const v of ['front', 'q34']) for (const part of ['body', 'head']) {
    const im = new Image(); im.src = `rig/${v}-${part}.svg`; await im.decode(); R.img[`${v}-${part}`] = im;
  }
  // gesture poses: traced bodies (+ an 'over' layer for hands that sit in front of the face)
  try {
    R.poses = await (await fetch('rig/poses/poses.json', { cache: 'no-store' })).json();
    await Promise.all(Object.entries(R.poses).flatMap(([name, p]) => ['body', ...(p.over ? ['over'] : [])].map(async (part) => {
      const im = new Image(); im.src = `rig/poses/${name}-${part}.svg`; await im.decode(); R.img[`pose:${name}-${part}`] = im;
    })));
  } catch (e) { R.poses = {}; }
}
export const POSES = () => Object.keys(R.poses);

function stroke(w = 9) { ctx.lineWidth = w; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }

function face(m, view, mood, look, blink, o = {}) {
  const [A, B] = m.eyes, lx = look[0] * 9, ly = look[1] * 7;
  const big = mood === 'shock' ? 1.22 : 1;
  const eyes = [A, B].map(([x, y, rx, ry]) => [x + lx, y + ly, rx * big, ry * big]);
  // eyes
  if (!o.noEyes) eyes.forEach(([x, y, rx, ry], i) => {
    if (mood === 'happy') {               // closed happy arcs  ^ ^
      ctx.beginPath(); ctx.moveTo(x - rx * 1.1, y + ry * 0.25); ctx.quadraticCurveTo(x, y - ry * 0.9, x + rx * 1.1, y + ry * 0.25); stroke(10); return;
    }
    const k = Math.max(0.08, 1 - blink);
    if (k < 0.15) { ctx.beginPath(); ctx.moveTo(x - rx, y); ctx.lineTo(x + rx, y); stroke(8); return; }
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry * k, 0, 0, TAU); ctx.fillStyle = INK; ctx.fill();
    if (mood === 'sus') {                 // half-shut lids
      ctx.save(); ctx.beginPath(); ctx.rect(x - rx * 2, y - ry * 2, rx * 4, ry * 1.55); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
      ctx.beginPath(); ctx.moveTo(x - rx * 1.35, y - ry * 0.4 + (i ? -3 : 3)); ctx.lineTo(x + rx * 1.35, y - ry * 0.4 + (i ? 3 : -3)); stroke(8);
    }
  });
  // eyebrows: one shared downward shift keeps them under the goggles without changing their shape relative to each other
  const BR = [];
  const brow = (i, dy, ang, len = 1) => BR.push({ i, dy, ang, len });
  if (mood === 'sus') { brow(0, 20, 0.12); brow(1, 20, 0.12); }
  if (mood === 'think') { brow(0, 2, 0.1); brow(1, -16, -0.15); }
  if (mood === 'shock') { brow(0, -20, 0, 0.9); brow(1, -20, 0, 0.9); }
  if (mood === 'sad') { brow(0, -4, -0.35); brow(1, -4, -0.35); }
  let shift = 0;
  const geo = BR.map(({ i, dy, ang, len }) => {
    const [x, y, rx, ry] = eyes[i], hw = rx * 1.5 * len, cy = y - ry - 20 + dy;
    const lim = (m.browMin ? m.browMin[i] : -1e9) + 13;
    shift = Math.max(shift, lim - (cy - Math.abs(ang) * hw));
    return { x, cy, hw, ang, s: i ? 1 : -1 };
  });
  geo.forEach(({ x, cy, hw, ang, s }) => { const c = cy + shift; ctx.beginPath(); ctx.moveTo(x - hw, c + s * ang * hw); ctx.lineTo(x + hw, c - s * ang * hw); stroke(9); });
  // mouth (below the eyes, nudged toward the side the face turns)
  const mx = (A[0] + B[0]) / 2 + (view === 'q34' ? 14 : 0) + lx * 0.6, my = (A[1] + B[1]) / 2 + 92 + ly * 0.5;
  if (o.noMouth) return;
  ctx.beginPath();
  if (mood === 'smile') { ctx.moveTo(mx - 28, my - 6); ctx.quadraticCurveTo(mx, my + 18, mx + 28, my - 6); stroke(9); }
  else if (mood === 'happy') { ctx.moveTo(mx - 38, my - 12); ctx.quadraticCurveTo(mx, my + 52, mx + 38, my - 12); ctx.closePath(); ctx.fillStyle = INK; ctx.fill(); stroke(8); }
  else if (mood === 'shock') { ctx.ellipse(mx, my + 4, 15, 19, 0, 0, TAU); ctx.fillStyle = INK; ctx.fill(); }
  else if (mood === 'sad') { ctx.moveTo(mx - 26, my + 10); ctx.quadraticCurveTo(mx, my - 12, mx + 26, my + 10); stroke(9); }
  else if (mood === 'sus') { ctx.moveTo(mx - 10, my + 2); ctx.lineTo(mx + 22, my - 4); stroke(9); }
  else if (mood === 'think') { ctx.moveTo(mx - 4, my); ctx.quadraticCurveTo(mx + 12, my - 8, mx + 24, my + 2); stroke(9); }
}

export function gog(o) {
  const { x, y, s = 1, view = 'front', pose = null, flip = false, mood = 'calm', look = [0, 0], blink = 0, bob = 0, lean = 0, squash = 0 } = o;
  let { tilt = 0 } = o;
  const P = pose && R.poses[pose];
  if (P && P.over) tilt = 0;                           // hands-on-face poses keep the head level (the hand layer doesn't tilt)
  if (pose && !P) throw new Error(`unknown pose "${pose}" (have: ${Object.keys(R.poses).join(', ')})`);
  const hv = P ? 'front' : view;                       // which head art + face geometry
  const m = P ? { ...P, eyes: R.meta.front.eyes, browMin: R.meta.front.browMin } : R.meta[view], K = s * 0.86;
  const bodyImg = P ? R.img[`pose:${pose}-body`] : R.img[`${view}-body`];
  // soft ground shadow (shrinks when he is up in the air)
  const air = Math.min(1, Math.max(0, bob) / 160);
  ctx.save(); ctx.fillStyle = 'rgba(30,30,50,0.13)'; ctx.beginPath(); ctx.ellipse(x, y + 4, 220 * s * (1 - 0.35 * air), 22 * s * (1 - 0.35 * air), 0, 0, TAU); ctx.fill(); ctx.restore();
  ctx.save();
  ctx.translate(x, y - bob); ctx.rotate(lean);
  ctx.scale((flip ? -1 : 1) * K * (1 + squash * 0.07), K * (1 - squash * 0.07));
  ctx.translate(-m.feet[0], -m.feet[1]);
  ctx.drawImage(bodyImg, 0, 0, m.W, m.H);
  // neck plug: a white piece of neck behind the head, so no background shows between head and body
  if (m.plug) { ctx.beginPath(); ctx.ellipse(m.neck[0] + m.plug[0], m.neck[1] + 1, m.plug[1], 12, 0, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); }
  ctx.translate(m.neck[0], m.neck[1]); ctx.rotate(flip ? -tilt : tilt); ctx.translate(-m.neck[0], -m.neck[1] + (m.headDrop || 0));   // head sits slightly into the body
  if (P) {                                              // pose: the front head art, moved to where this pose's head sits
    ctx.save(); ctx.translate(P.headOffset[0], P.headOffset[1]);
    const fm = R.meta.front; ctx.drawImage(R.img['front-head'], 0, 0, fm.W, fm.H);
    face(fm, 'front', mood, [flip ? -look[0] : look[0], look[1]], blink, o); if (o.fx) o.fx(fm);
    ctx.restore();
    if (P.over) {                                       // hands in front of the face go back on top, untilted
      ctx.translate(m.neck[0], m.neck[1] - (m.headDrop || 0)); ctx.rotate(flip ? tilt : -tilt); ctx.translate(-m.neck[0], -m.neck[1]);
      ctx.drawImage(R.img[`pose:${pose}-over`], 0, 0, m.W, m.H);
    }
  } else {
    ctx.drawImage(R.img[`${view}-head`], 0, 0, m.W, m.H);
    face(m, view, mood, [flip ? -look[0] : look[0], look[1]], blink, o); if (o.fx) o.fx(m);
  }
  ctx.restore();
}
