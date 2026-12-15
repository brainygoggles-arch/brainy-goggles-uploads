// UNSOLVED SHADOWS CAST — one rig, many characters. A character is a SPEC (data), the rig draws it in any pose, so each
// character stays identical in every shot and every story. All originals. Feet at (0,0), faces +x, base ~590 tall.
//   figure(c, spec, { x, y, s, face: 1|-1|'back', pose: 'stand'|'hip'|'pockets'|'lookup'|'walk', walk: phase, t })
//   → returns anchors in canvas space: { glow: {x,y}|null, beam: {x,y,ang}|null } for lanterns / torches.
const INK = '#030505';

export const CAST = {
  keeper:  { name: 'THE KEEPER', role: 'lead · night watchman', h: 1.0, hs: 1, w: 1, stoop: 0.03, hair: 'spikes', hat: null, top: 'longcoat', scarf: true, prop: null, gait: { stride: 44, rate: 1 } },
  ivy:     { name: 'IVY', role: 'investigator', h: 0.93, hs: 0.98, w: 0.86, lw: 1.1, stoop: 0.0, hair: 'bob', hat: null, top: 'jacket', prop: 'satchel', gait: { stride: 46, rate: 1.1 } },
  hale:    { name: 'DET. HALE', role: 'police detective', h: 1.02, hs: 1.02, w: 1.22, stoop: 0.05, hair: 'short', hat: 'fedora', top: 'shortcoat', prop: 'flashlight', gait: { stride: 40, rate: 0.95 } },
  tomas:   { name: 'OLD TOMAS', role: 'caretaker · witness', h: 0.9, hs: 1.02, w: 1.02, stoop: 0.26, hair: 'none', hat: 'widebrim', top: 'cardigan', prop: 'cane', gait: { stride: 22, rate: 0.7, limp: 1 } },
  ren:     { name: 'REN', role: 'the child', h: 0.6, hs: 1.38, w: 0.95, lw: 1.4, stoop: 0.0, hair: 'none', hat: 'hood', top: 'hoodie', prop: 'lantern', gait: { stride: 34, rate: 1.4 } },
  mara:    { name: 'MARA', role: 'hiker · lost party', h: 0.96, hs: 1, w: 1.08, stoop: 0.08, hair: 'bun', hat: 'beanie', top: 'puffer', prop: 'pole', pack: true, gait: { stride: 40, rate: 0.9 } },
  pale:    { name: 'THE PALE LADY', role: 'apparition', h: 1.04, hs: 0.96, w: 0.82, stoop: 0.12, hair: 'long', hat: null, top: 'dress', prop: null, pale: true, gait: { stride: 0, rate: 0.5, glide: 1 } },
  george:  { name: 'GEORGE', role: '', h: 1.0, hs: 1.06, w: 1.22, lw: 1.5, stoop: 0.06, hair: 'short', hat: null, top: 'jacket', prop: null, gait: { stride: 50, rate: 1 } },
  jennie:  { name: 'JENNIE', role: '', h: 0.9, hs: 1.06, w: 1.0, lw: 1.3, stoop: 0.04, hair: 'bun', hat: null, top: 'skirt', prop: null, gait: { stride: 48, rate: 1 } },
  teenA:   { name: 'SON', role: '', h: 0.95, hs: 1.08, w: 1.02, lw: 1.45, stoop: 0.05, hair: 'short', hat: null, top: 'jacket', prop: null, gait: { stride: 50, rate: 1 } },
  teenB:   { name: 'DAUGHTER', role: '', h: 0.86, hs: 1.08, w: 0.9, lw: 1.3, stoop: 0.04, hair: 'bob', hat: null, top: 'skirt', prop: null, gait: { stride: 46, rate: 1 } },
  tot:     { name: 'TODDLER', role: '', h: 0.44, hs: 1.75, w: 1.0, lw: 1.4, stoop: 0, hair: 'bob', hat: null, top: 'skirt', prop: null, gait: { stride: 40, rate: 1.6 } },
  farmer:  { name: 'THE FARMER', role: '', h: 0.96, hs: 1.04, w: 1.18, stoop: 0.1, hair: 'short', hat: 'flatcap', beard: true, top: 'shortcoat', prop: null, gait: { stride: 36, rate: 0.9 } },
  lantern: { name: 'THE FARMER', role: '', h: 0.96, hs: 1.04, w: 1.18, stoop: 0.1, hair: 'short', hat: 'flatcap', beard: true, top: 'shortcoat', prop: 'oil', gait: { stride: 36, rate: 0.9 } },
  nbA:     { name: 'NEIGHBOR', role: '', h: 1.02, hs: 1, w: 1.05, stoop: 0.04, hair: 'short', hat: 'fedora', top: 'longcoat', prop: null, gait: { stride: 42, rate: 1 } },
  nbB:     { name: 'NEIGHBOR', role: '', h: 0.93, hs: 1, w: 1.1, stoop: 0.08, hair: 'short', hat: 'flatcap', top: 'shortcoat', prop: null, gait: { stride: 38, rate: 1 } },
  nbL:     { name: 'NEIGHBOR', role: '', h: 1.0, hs: 1, w: 1.1, stoop: 0.05, hair: 'short', hat: 'fedora', top: 'shortcoat', prop: 'oil', gait: { stride: 40, rate: 1 } },
  maid1:   { name: 'THE MAID', role: '', h: 0.9, hs: 0.98, w: 0.84, lw: 0.9, stoop: 0.09, hair: 'bun', hat: null, top: 'skirt', prop: 'case', gait: { stride: 34, rate: 1.1 } },
  maid2:   { name: 'THE NEW MAID', role: '', h: 0.9, hs: 0.98, w: 0.86, lw: 0.9, stoop: 0.03, hair: 'bob', hat: 'brimlet', top: 'skirt', prop: 'case', gait: { stride: 32, rate: 1 } },
  stranger:{ name: 'THE STRANGER', role: 'unknown', h: 1.12, hs: 0.92, w: 1.05, stoop: 0.0, hair: 'none', hat: null, top: 'shroud', prop: null, faceless: true, gait: { stride: 30, rate: 0.6 } },
};

const D = { thigh: 150, shin: 144, ankle: 12, torso: 176, upper: 98, fore: 90 };
function ik(ax, ay, tx, ty, l1, l2, bend) {
  const dx = tx - ax, dy = ty - ay, d0 = Math.hypot(dx, dy) || 1, d = Math.min(d0, l1 + l2 - 0.5);
  const a = Math.atan2(dy, dx), b = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))), k = a + bend * b;
  return { kx: ax + Math.cos(k) * l1, ky: ay + Math.sin(k) * l1, ex: ax + (dx / d0) * d, ey: ay + (dy / d0) * d };
}
function limb(c, ax, ay, bx, by, wa, wb) {
  const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  c.beginPath(); c.moveTo(ax + nx * wa / 2, ay + ny * wa / 2); c.lineTo(bx + nx * wb / 2, by + ny * wb / 2); c.lineTo(bx - nx * wb / 2, by - ny * wb / 2); c.lineTo(ax - nx * wa / 2, ay - ny * wa / 2); c.closePath(); c.fill();
  c.beginPath(); c.arc(ax, ay, wa / 2, 0, 7); c.arc(bx, by, wb / 2, 0, 7); c.fill();
}
function smooth(c, P) {
  const n = P.length, m = (i) => [(P[i % n][0] + P[(i + 1) % n][0]) / 2, (P[i % n][1] + P[(i + 1) % n][1]) / 2];
  c.beginPath(); const s0 = m(n - 1); c.moveTo(s0[0], s0[1]); for (let i = 0; i < n; i++) { const q = m(i); c.quadraticCurveTo(P[i][0], P[i][1], q[0], q[1]); } c.closePath(); c.fill();
}
function boot(c, ax, ay, lift, small) {
  c.save(); c.translate(ax, ay); c.rotate(-0.25 * lift); if (small) c.scale(0.85, 0.85);
  c.beginPath(); c.moveTo(-11, -30); c.lineTo(12, -30); c.lineTo(16, -12); c.quadraticCurveTo(44, -10, 46, 2); c.lineTo(46, 10); c.lineTo(-14, 10); c.lineTo(-15, -4); c.closePath(); c.fill(); c.restore();
}

// ── heads (side view, local: centre of skull, facing +x) ──
function headSide(c, sp, t) {
  const hat = sp.hat, hair = sp.hair;
  if (hair === 'long') { c.beginPath(); c.moveTo(14, -26); c.quadraticCurveTo(-10, -44, -30, -16); c.quadraticCurveTo(-40, 40, -36, 120 + 6 * Math.sin(t * 1.3)); c.lineTo(-10, 118 + 6 * Math.sin(t * 1.3 + 1)); c.quadraticCurveTo(-14, 40, 6, 2); c.closePath(); c.fill(); }
  if (sp.faceless) { c.beginPath(); c.ellipse(0, 0, 22, 34, 0, 0, 7); c.fill(); return; }
  c.beginPath(); c.ellipse(0, 0, 24, 30, 0.1, 0, 7); c.fill();
  if (hat !== 'hood') {
    c.beginPath(); c.moveTo(18, -12); c.lineTo(sp.hs > 1.2 ? 26 : 30, 2); c.lineTo(21, 7); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-8, 20); c.quadraticCurveTo(14, 34, 22, 18); c.lineTo(20, 12); c.lineTo(-6, 10); c.closePath(); c.fill();
  }
  if (hair === 'spikes') { c.beginPath(); c.moveTo(16, -24); for (const [x, y] of [[4, -42], [-2, -30], [-16, -46], [-16, -30], [-34, -38], [-26, -20], [-44, -18], [-24, -6]]) c.lineTo(x, y); c.lineTo(-10, 0); c.closePath(); c.fill(); }
  if (hair === 'bob') { c.beginPath(); c.moveTo(20, -18); c.quadraticCurveTo(10, -40, -14, -36); c.quadraticCurveTo(-40, -26, -36, 8); c.quadraticCurveTo(-34, 28, -24, 32); c.lineTo(-4, 30); c.lineTo(-6, 8); c.quadraticCurveTo(8, -6, 22, -10); c.closePath(); c.fill(); }
  if (hair === 'short') { c.beginPath(); c.ellipse(-4, -8, 26, 26, 0, Math.PI * 0.75, Math.PI * 2.05); c.fill(); }
  if (hair === 'bun') { c.beginPath(); c.arc(-24, -22, 13, 0, 7); c.fill(); }
  if (hat === 'fedora') { c.save(); c.rotate(-0.08); c.beginPath(); c.ellipse(2, -22, 46, 8, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(-24, -22); c.quadraticCurveTo(-26, -52, 0, -54); c.quadraticCurveTo(26, -52, 24, -22); c.fill(); c.restore(); }
  if (sp.beard) { c.beginPath(); c.moveTo(-6, 12); c.quadraticCurveTo(0, 52, 24, 38); c.quadraticCurveTo(30, 22, 24, 8); c.closePath(); c.fill(); }
  if (hat === 'flatcap') { c.beginPath(); c.moveTo(-30, -10); c.quadraticCurveTo(-36, -42, -2, -42); c.quadraticCurveTo(26, -42, 30, -20); c.lineTo(46, -13); c.quadraticCurveTo(40, -8, 24, -11); c.closePath(); c.fill(); }
  if (hat === 'brimlet') { c.beginPath(); c.ellipse(2, -24, 40, 6, 0.06, 0, 7); c.fill(); c.beginPath(); c.moveTo(-24, -24); c.quadraticCurveTo(-22, -46, 0, -46); c.quadraticCurveTo(22, -46, 24, -24); c.fill(); }
  if (hat === 'widebrim') { c.beginPath(); c.ellipse(0, -22, 62, 9, 0.04, 0, 7); c.fill(); c.beginPath(); c.moveTo(-26, -22); c.quadraticCurveTo(-24, -46, 0, -46); c.quadraticCurveTo(24, -46, 26, -22); c.fill(); }
  if (hat === 'beanie') { c.beginPath(); c.moveTo(-28, -6); c.quadraticCurveTo(-30, -48, 2, -46); c.quadraticCurveTo(30, -44, 24, -12); c.closePath(); c.fill(); c.beginPath(); c.arc(-4, -50, 8, 0, 7); c.fill(); }
  if (hat === 'hood') { c.beginPath(); c.moveTo(34, -16); c.lineTo(22, -40); c.quadraticCurveTo(4, -50, -6, -44); c.quadraticCurveTo(-42, -38, -40, 6); c.quadraticCurveTo(-38, 36, -18, 44); c.lineTo(20, 40); c.quadraticCurveTo(8, 20, 14, 2); c.closePath(); c.fill(); }
}

export function figure(c, sp, o) {
  const s = (o.s ?? 1) * sp.h, t = o.t ?? 0, face = o.face ?? 1, out = { glow: null, beam: null };
  c.save(); c.translate(o.x, o.y); c.scale(s, s);
  const fill = o.ink ?? (sp.pale ? 'rgba(178,204,197,0.82)' : INK); c.fillStyle = fill; c.strokeStyle = fill; c.lineCap = 'round'; c.lineJoin = 'round';
  if (sp.pale) c.filter = 'blur(2.5px)';
  const toCanvas = (lx, ly) => ({ x: o.x + (face === 'back' ? lx : lx * face) * s, y: o.y + ly * s });
  if (face === 'back') { backView(c, sp, o, t, out, toCanvas); c.restore(); return out; }
  c.scale(face, 1);
  const pose = o.walk != null ? 'walk' : (o.pose ?? 'stand'), g = sp.gait, ph = (o.walk ?? 0), w = sp.w, hs = sp.hs;
  const breath = Math.sin(t * 1.7) * 1.6;
  let H, feet;
  if (pose === 'walk' && !g.glide) {
    const limp = g.limp ? 0.35 * Math.max(0, Math.sin(ph)) : 0;
    H = [0, -298 - 5 * Math.cos(2 * ph) + 8 * limp];
    feet = [0, 1].map((i) => { const p = ph + i * Math.PI; return { x: g.stride * Math.sin(p), lift: Math.max(0, Math.cos(p)) * (g.stride / 44) }; });
  } else { H = [-2, g.glide ? -303 + 4 * Math.sin(t * 1.2) : -303]; feet = [{ x: -12, lift: 0 }, { x: 20, lift: 0 }]; }
  const lean = sp.stoop + (pose === 'walk' ? 0.05 : 0);
  const N = [H[0] + Math.sin(lean) * D.torso, H[1] - Math.cos(lean) * D.torso + breath];
  const S = [N[0] - 2, N[1] + 18];
  const headTilt = pose === 'lookup' ? -0.32 : 0.1 + sp.stoop * 0.6;
  const HC = [N[0] + 10 * hs + 30 * Math.sin(headTilt) + sp.stoop * 40, N[1] - 50 * hs + sp.stoop * 18];
  // legs (hidden under a dress)
  const legs = feet.map((f) => { const ay = -D.ankle - 26 * f.lift; const L = ik(H[0], H[1], f.x, ay, D.thigh, D.shin, -1); return { ...L, f, ay }; });
  const lw = w * (sp.lw ?? 1);
  if (sp.top !== 'dress' && sp.top !== 'shroud') for (const L of legs) { limb(c, H[0], H[1], L.kx, L.ky, 30 * lw, 22 * lw); limb(c, L.kx, L.ky, L.ex, L.ey, 22 * lw, 15 * lw); boot(c, L.ex, L.ey + D.ankle, L.f.lift, sp.h < 0.7); }
  // arm targets (prop-specific)
  const sw = Math.sin(ph);
  let back = { stand: [S[0] + 6, S[1] + 182], hip: [H[0] - 24, H[1] - 26], pockets: [H[0] - 6, H[1] - 10], lookup: [H[0] - 24, H[1] - 26], walk: [S[0] - 52 * sw * (g.stride / 44), S[1] + 172], hold: [S[0] + 40, S[1] + 90], reach: [S[0] + 6, S[1] + 182] }[pose];
  let front = { stand: [S[0] + 18, S[1] + 180], hip: [S[0] + 16, S[1] + 182], pockets: [H[0] + 22, H[1] - 6], lookup: [H[0] + 22, H[1] - 6], walk: [S[0] + 52 * sw * (g.stride / 44), S[1] + 172], hold: [S[0] + 62, S[1] + 74], reach: [S[0] + 168, S[1] + 6] }[pose];
  const caneX = feet[1].x + 40 + (pose === 'walk' ? 14 * Math.sin(ph) : 0);
  if (sp.prop === 'cane') front = [caneX, -150];
  if (sp.prop === 'pole') front = [S[0] + 60 + (pose === 'walk' ? 30 * sw : 0), S[1] + 120];
  if (sp.prop === 'lantern') front = [S[0] + 54, S[1] + 140];
  if (sp.prop === 'flashlight') front = [S[0] + 150, S[1] + 40];
  if (sp.prop === 'oil') front = o.raise != null ? [S[0] + 70 + 40 * o.raise, S[1] + 110 - 130 * o.raise] : [S[0] + 70, S[1] + 110];
  if (sp.prop === 'case') front = [S[0] + 14 + (pose === 'walk' ? 10 * sw : 0), S[1] + 176];
  if (o.point != null) front = [S[0] + 18 + 150 * o.point, S[1] + 180 - 150 * o.point];
  if (g.glide) { back = [S[0] - 10, S[1] + 180]; front = [S[0] + 10, S[1] + 180]; }
  const A = [back, front].map(([tx, ty]) => ik(S[0], S[1], tx, ty, D.upper, D.fore, 1));
  limb(c, S[0], S[1], A[0].kx, A[0].ky, 24 * w, 19 * w); limb(c, A[0].kx, A[0].ky, A[0].ex, A[0].ey, 19 * w, 14 * w);
  // backpack / satchel behind the body
  if (sp.pack) { c.beginPath(); c.roundRect(S[0] - 86, S[1] - 20, 62, 190, 18); c.fill(); c.beginPath(); c.ellipse(S[0] - 52, S[1] - 26, 34, 16, 0, 0, 7); c.fill(); }
  if (sp.prop === 'satchel') { c.beginPath(); c.roundRect(H[0] - 64, H[1] - 50, 44, 56, 8); c.fill(); }
  // the garment
  const sway = pose === 'walk' ? 10 * Math.sin(ph) : 2 * Math.sin(t * 1.1), knee = Math.max(...legs.map((L) => L.ky));
  const sh = 38 * w, wa = 28 * w;
  if (sp.top === 'longcoat' || sp.top === 'cardigan' || sp.top === 'shortcoat') {
    const fy = sp.top === 'longcoat' ? knee + 40 : sp.top === 'cardigan' ? knee + 10 : knee - 30;
    smooth(c, [[N[0] + 22, N[1] - (sp.top === 'longcoat' ? 34 : 8)], [N[0] + 18, N[1] - 4], [S[0] + sh, S[1] - 4], [S[0] + sh - 2, S[1] + 64], [H[0] + wa - 2, H[1] - 58],
      [H[0] + wa + 4, H[1] + 10], [H[0] + 40 * w + sway * 0.6, fy - 4], [H[0] + 36 * w + sway * 0.6, fy + 6], [H[0] - 46 * w - sway, fy + 12], [H[0] - 50 * w - sway, fy],
      [H[0] - wa - 4, H[1] + 6], [H[0] - wa, H[1] - 58], [S[0] - sh, S[1] + 70], [S[0] - sh - 2, S[1] - 2], [N[0] - 14, N[1] - 8], [N[0] - 20, N[1] - (sp.top === 'longcoat' ? 40 : 10)]]);
    if (sp.top !== 'cardigan') c.fillRect(H[0] - wa - 4, H[1] - 66, 2 * wa + 8, 12);
  } else if (sp.top === 'jacket' || sp.top === 'hoodie' || sp.top === 'puffer') {
    const bulk = sp.top === 'puffer' ? 12 : sp.top === 'hoodie' ? 8 : 0, hem = H[1] + (sp.top === 'jacket' ? 30 : 16);
    smooth(c, [[N[0] + 16, N[1] - 6], [S[0] + sh + bulk, S[1] - 2], [S[0] + sh + bulk + 2, S[1] + 70], [H[0] + wa + bulk, H[1] - 40], [H[0] + wa + bulk + 2, hem], [H[0] - wa - bulk - 4, hem + 4], [H[0] - wa - bulk, H[1] - 40], [S[0] - sh - bulk, S[1] + 70], [S[0] - sh - bulk, S[1] - 4], [N[0] - 16, N[1] - 6]]);
    if (sp.top === 'hoodie' && sp.hat !== 'hood') { c.beginPath(); c.ellipse(N[0] - 22, N[1] + 6, 26, 18, -0.3, 0, 7); c.fill(); }
  } else if (sp.top === 'skirt') {
    const st = pose === 'walk' ? g.stride * Math.sin(ph) : 0, hem = -62;
    smooth(c, [[N[0] + 14, N[1] - 6], [S[0] + sh, S[1]], [S[0] + sh - 2, S[1] + 70], [H[0] + wa - 4, H[1] - 48], [H[0] + wa + 12, H[1] + 10], [H[0] + 50 + Math.abs(st) * 0.5, hem - 12], [H[0] + 54 + Math.abs(st) * 0.5, hem], [H[0] - 56 - Math.abs(st) * 0.5, hem], [H[0] - 52 - Math.abs(st) * 0.5, hem - 14], [H[0] - wa - 12, H[1] + 10], [H[0] - wa + 2, H[1] - 48], [S[0] - sh, S[1] + 70], [S[0] - sh, S[1]], [N[0] - 14, N[1] - 6]]);
  } else if (sp.top === 'dress' || sp.top === 'shroud') {
    const fl = 1 + 0.05 * Math.sin(t * 1.5), hem = sp.top === 'shroud' ? -6 : -14;
    smooth(c, [[N[0] + 14, N[1] - 4], [S[0] + sh - 6, S[1] + 2], [S[0] + sh - 4, S[1] + 80], [H[0] + wa - 4, H[1] - 40], [H[0] + 60 * fl + sway, hem - 20], [H[0] + 70 * fl + sway, hem], [H[0] - 76 * fl - sway, hem], [H[0] - 66 * fl - sway, hem - 24], [H[0] - wa, H[1] - 40], [S[0] - sh + 4, S[1] + 80], [S[0] - sh + 2, S[1]], [N[0] - 14, N[1] - 4]]);
  }
  if (sp.scarf) { const sx = N[0] - 16, sy = N[1] - 14, L = 96, ang = 2.1 + 0.08 * Math.sin(t * 2.2) + (pose === 'walk' ? 0.25 : 0); c.beginPath(); c.moveTo(sx + 6, sy - 6); for (let i = 1; i <= 8; i++) { const u = i / 8, ww = 5 * Math.sin(t * 4 - u * 4) * u; c.lineTo(sx + Math.cos(ang) * L * u + ww, sy + Math.sin(ang) * L * u); } for (let i = 8; i >= 0; i--) { const u = i / 8, ww = 5 * Math.sin(t * 4 - u * 4) * u; c.lineTo(sx + Math.cos(ang) * L * u + ww + 14 * (1 - u) + 5, sy + Math.sin(ang) * L * u - 4); } c.closePath(); c.fill(); }
  // head + neck
  c.save(); c.translate(HC[0], HC[1]); c.rotate(headTilt); c.scale(hs, hs); headSide(c, sp, t); c.restore();
  limb(c, N[0], N[1], HC[0] - 4, HC[1] + 22 * hs, 16, 14);
  // front arm + prop
  limb(c, S[0], S[1], A[1].kx, A[1].ky, 24 * w, 19 * w); limb(c, A[1].kx, A[1].ky, A[1].ex, A[1].ey, 19 * w, 14 * w);
  const hx = A[1].ex, hy = A[1].ey; out.hand = toCanvas(hx, hy);
  c.beginPath(); c.ellipse(hx + 3, hy + 8, 8 * w, 12, 0.2, 0, 7); c.fill();
  if (sp.prop === 'cane') { c.lineWidth = 7; c.beginPath(); c.moveTo(hx - 12, hy - 4); c.quadraticCurveTo(hx, hy - 16, hx + 4, hy); c.lineTo(hx + 8, 0); c.stroke(); }
  if (sp.prop === 'pole') { c.lineWidth = 5; c.beginPath(); c.moveTo(hx, hy - 20); c.lineTo(hx + 30, 0); c.stroke(); }
  if (sp.prop === 'lantern') { c.lineWidth = 3; c.beginPath(); c.moveTo(hx, hy + 6); c.lineTo(hx, hy + 30); c.stroke(); c.fillRect(hx - 14, hy + 30, 28, 8); c.fillStyle = '#e9fff8'; c.fillRect(hx - 10, hy + 38, 20, 30); c.fillStyle = fill; c.fillRect(hx - 14, hy + 68, 28, 8); out.glow = toCanvas(hx, hy + 53); }
  if (sp.prop === 'case') { c.save(); c.translate(hx, hy + 10); c.rotate(0.06 * sw); c.lineWidth = 6; c.beginPath(); c.arc(0, 8, 14, Math.PI, 0); c.stroke(); c.beginPath(); c.roundRect(-52, 10, 104, 70, 8); c.fill(); c.restore(); }
  if (sp.prop === 'oil') { const a = 0.1 * Math.sin(t * 3.1) + (pose === 'walk' ? 0.12 * Math.sin(ph) : 0); c.save(); c.translate(hx, hy + 6); c.rotate(a); c.lineWidth = 4; c.beginPath(); c.arc(0, 26, 22, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); c.beginPath(); c.moveTo(-16, 30); c.lineTo(16, 30); c.lineTo(9, 16); c.lineTo(-9, 16); c.closePath(); c.fill(); c.fillRect(-20, 72, 40, 14); c.fillStyle = '#ffe9c4'; c.beginPath(); c.ellipse(0, 51, 15, 21, 0, 0, 7); c.fill(); c.fillStyle = fill; c.fillRect(-19, 30, 4, 44); c.fillRect(15, 30, 4, 44); c.restore(); out.glow = toCanvas(hx + Math.sin(-a) * 51, hy + 57); }
  if (sp.prop === 'flashlight') { c.save(); c.translate(hx, hy); c.rotate(Math.atan2(hy - S[1], hx - S[0])); c.fillRect(-6, -8, 46, 16); c.fillRect(36, -11, 12, 22); c.restore(); const a = Math.atan2(hy - S[1], hx - S[0]); out.beam = { ...toCanvas(hx + Math.cos(a) * 48, hy + Math.sin(a) * 48), ang: face === -1 ? Math.PI - a : a }; }
  c.restore(); return out;
}

function backView(c, sp, o, t, out, toCanvas) {
  const ph = o.walk, sw = ph == null ? 0 : Math.sin(ph), bob = ph == null || sp.gait.glide ? 0 : -5 * Math.abs(Math.cos(ph)), w = sp.w, hs = sp.hs;
  c.translate(0, bob);
  const robe = sp.top === 'dress' || sp.top === 'shroud', sk = sp.top === 'skirt';
  const lw = w * (sp.lw ?? 1); if (!robe) for (const k of [-1, 1]) { const lift = Math.max(0, k * sw) * 24; limb(c, k * 16 * w, -300, k * 15 * w, -160 - lift * 0.4, 32 * lw, 26 * lw); limb(c, k * 15 * w, -160 - lift * 0.4, k * 14 * w, -30 - lift, 26 * lw, 20 * lw); c.beginPath(); c.roundRect(k * 14 * w - 14, -34 - lift, 28, 34, [6, 6, 4, 4]); c.fill(); }
  const shw = 46 * w, hemY = { longcoat: -138, cardigan: -170, shortcoat: -220, jacket: -270, hoodie: -284, puffer: -284, dress: -6, shroud: -4, skirt: -62 }[sp.top], hw = robe ? 74 : sk ? 66 : sp.top === 'longcoat' ? 48 * w : 44 * w;
  smooth(c, [[-22, -520], [22, -520], [26, -488], [shw, -472], [shw + 4, -400], [40 * w, -320], [hw - 2 + 4 * sw, hemY - 18], [hw + 4 * sw, hemY], [-hw + 4 * sw, hemY], [-hw + 2 + 4 * sw, hemY - 18], [-40 * w, -320], [-shw - 4, -400], [-shw, -472], [-26, -488]]);
  if (sp.pack) { c.beginPath(); c.roundRect(-52, -500, 104, 200, 22); c.fill(); c.beginPath(); c.ellipse(0, -506, 58, 18, 0, 0, 7); c.fill(); }
  for (const k of [-1, 1]) { const e = 6 * k * sw; limb(c, k * (shw - 2), -464, k * (shw + 6) + e, -370, 24 * w, 19 * w); limb(c, k * (shw + 6) + e, -370, k * (shw + 2) + 2 * e, -280, 19 * w, 14 * w); }
  c.save(); c.translate(0, -552); c.scale(hs, hs);
  if (sp.hair === 'long') { c.beginPath(); c.moveTo(-26, -10); c.quadraticCurveTo(-34, 60, -28, 130); c.lineTo(28, 130); c.quadraticCurveTo(34, 60, 26, -10); c.fill(); }
  c.beginPath(); c.ellipse(0, 0, sp.faceless ? 22 : 25, sp.faceless ? 34 : 30, 0, 0, 7); c.fill();
  if (sp.hair === 'spikes') { c.beginPath(); c.moveTo(-24, -6); for (const [x, y] of [[-34, -34], [-14, -24], [-6, -48], [6, -26], [20, -44], [24, -22], [36, -28], [24, -2]]) c.lineTo(x, y); c.closePath(); c.fill(); }
  if (sp.hair === 'bob') { c.beginPath(); c.ellipse(0, -2, 32, 34, 0, Math.PI, 0); c.lineTo(32, 28); c.lineTo(-32, 28); c.closePath(); c.fill(); }
  if (sp.hair === 'bun' && !sp.hat) { c.beginPath(); c.arc(0, -36, 13, 0, 7); c.fill(); }
  if (sp.hat === 'fedora') { c.beginPath(); c.ellipse(0, -22, 50, 9, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(-26, -22); c.quadraticCurveTo(-26, -54, 0, -54); c.quadraticCurveTo(26, -54, 26, -22); c.fill(); }
  if (sp.hat === 'widebrim') { c.beginPath(); c.ellipse(0, -22, 64, 10, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(-26, -22); c.quadraticCurveTo(-24, -46, 0, -46); c.quadraticCurveTo(24, -46, 26, -22); c.fill(); }
  if (sp.hat === 'beanie') { c.beginPath(); c.moveTo(-28, -4); c.quadraticCurveTo(-30, -48, 0, -48); c.quadraticCurveTo(30, -48, 28, -4); c.closePath(); c.fill(); c.beginPath(); c.arc(0, -52, 8, 0, 7); c.fill(); }
  if (sp.hat === 'hood') { c.beginPath(); c.moveTo(-40, 40); c.quadraticCurveTo(-44, -44, 0, -44); c.quadraticCurveTo(44, -44, 40, 40); c.closePath(); c.fill(); }
  c.restore();
  if (sp.prop === 'case') { c.save(); c.translate(shw + 4, -276); c.rotate(0.05 * sw); c.lineWidth = 6; c.beginPath(); c.arc(0, 4, 12, Math.PI, 0); c.stroke(); c.beginPath(); c.roundRect(-18, 6, 42, 74, 6); c.fill(); c.restore(); }
  if (sp.hat === 'brimlet') { c.beginPath(); c.ellipse(0, -576, 42, 7, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(0, -584, 25, 20, 0, Math.PI, 0); c.fill(); }
  if (sp.hat === 'flatcap') { c.beginPath(); c.ellipse(0, -566, 34, 18, 0, Math.PI, 0); c.lineTo(32, -556); c.lineTo(-32, -556); c.fill(); }
  if (sp.prop === 'lantern') { c.fillStyle = '#e9fff8'; c.fillRect(shw + 2, -260, 20, 30); out.glow = toCanvas(shw + 12, -245); }
  if (sp.prop === 'cane' || sp.prop === 'pole') { c.lineWidth = 6; c.beginPath(); c.moveTo(shw + 4, -290); c.lineTo(shw + 16, 0); c.stroke(); }
}

// ── review sheets (not used in videos) ──
function fogBG(ctx, W, H) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#24302f'); g.addColorStop(0.55, '#7b918b'); g.addColorStop(1, '#4b5e59'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
function glowAt(ctx, p, r = 90) { if (!p) return; const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); g.addColorStop(0, 'rgba(220,255,246,0.9)'); g.addColorStop(1, 'rgba(160,240,225,0)'); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(p.x - r, p.y - r, 2 * r, 2 * r); ctx.restore(); }
function beamAt(ctx, b) { if (!b) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(b.x, b.y); ctx.rotate(b.ang); const g = ctx.createLinearGradient(0, 0, 260, 0); g.addColorStop(0, 'rgba(220,255,246,0.55)'); g.addColorStop(1, 'rgba(220,255,246,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(260, -60); ctx.lineTo(260, 60); ctx.closePath(); ctx.fill(); ctx.restore(); }
export function drawCastLineup(ctx, W, H) {
  fogBG(ctx, W, H); const ids = ['stranger', 'pale', 'keeper', 'ivy', 'mara', 'tomas', 'ren', 'hale'], base = H - 260;
  ctx.fillStyle = 'rgba(3,5,5,0.85)'; ctx.fillRect(0, base, W, H - base);
  ctx.fillStyle = '#d6e6e1'; ctx.font = '900 54px Inter'; ctx.textAlign = 'left'; ctx.fillText('UNSOLVED SHADOWS · CAST', 60, 90);
  ctx.font = '700 28px Inter'; ctx.fillStyle = '#a9bdb7'; ctx.fillText('one rig · every character is a spec · original designs', 60, 136);
  ids.forEach((id, i) => {
    const sp = CAST[id], cx = 140 + i * ((W - 420) / 7);
    const a = figure(ctx, sp, { x: cx, y: base, s: 1.05, pose: id === 'keeper' ? 'hip' : id === 'ivy' ? 'pockets' : 'stand', t: i, face: id === 'stranger' ? 1 : 1 });
    glowAt(ctx, a.glow); beamAt(ctx, a.beam);
    ctx.fillStyle = '#e4efeb'; ctx.font = '900 30px Inter'; ctx.textAlign = 'center'; ctx.fillText(sp.name, cx, base + 70);
    ctx.fillStyle = '#9fb3ad'; ctx.font = '700 22px Inter'; ctx.fillText(sp.role.toUpperCase(), cx, base + 106);
  });
}
export function drawCastPoses(ctx, W, H) {
  fogBG(ctx, W, H); const ids = ['keeper', 'ivy', 'hale', 'tomas', 'ren', 'mara', 'pale', 'stranger'];
  ids.forEach((id, i) => {
    const sp = CAST[id], col = i % 4, row = Math.floor(i / 4), x0 = col * (W / 4), base = row * (H / 2) + H / 2 - 150;
    ctx.fillStyle = 'rgba(3,5,5,0.5)'; ctx.fillRect(x0 + 20, base, W / 4 - 40, 6);
    const poses = [{ pose: 'stand' }, { walk: 1.9 }, { face: 'back', walk: 0.8 }];
    poses.forEach((p, k) => { const a = figure(ctx, sp, { x: x0 + 95 + k * 175, y: base, s: 0.78, t: i + k, ...p }); glowAt(ctx, a.glow, 70); beamAt(ctx, a.beam); });
    ctx.fillStyle = '#e4efeb'; ctx.font = '900 34px Inter'; ctx.textAlign = 'center'; ctx.fillText(sp.name, x0 + W / 8, base + 64);
    ctx.fillStyle = '#9fb3ad'; ctx.font = '700 22px Inter'; ctx.fillText('STAND · WALK · FROM BEHIND', x0 + W / 8, base + 98);
  });
}
