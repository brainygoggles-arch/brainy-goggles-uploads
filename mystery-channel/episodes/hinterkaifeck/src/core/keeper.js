// THE KEEPER v2 — the Unsolved Shadows style's lead: an original character, drawn as ONE fixed rig so he never drifts.
// Silhouette identity: tall and lean (8.5 heads), head carried slightly forward, swept-back spiky hair,
// turned-up collar, long belted coat to mid-calf, a thin scarf tail that moves with him, slim boots.
// Built as a rig (hip → torso → neck → head; 2-bone IK legs and arms) with tapered, rounded limbs, so every
// pose and every walk frame keeps the same proportions. Feet on (0,0), ~590 units tall, faces +x.
//   keeper(c, { x, y, s, face: 1 | -1 | 'back', pose: 'stand'|'hip'|'pockets'|'lookup'|'walk', walk: phase, t })
const INK = '#030505';
const D = { thigh: 150, shin: 144, ankle: 12, torso: 176, neck: 22, upper: 98, fore: 90 };

function ik(ax, ay, tx, ty, l1, l2, bend) {
  const dx = tx - ax, dy = ty - ay, d0 = Math.hypot(dx, dy) || 1, d = Math.min(d0, l1 + l2 - 0.5);
  const a = Math.atan2(dy, dx), b = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const k = a + bend * b;
  return { kx: ax + Math.cos(k) * l1, ky: ay + Math.sin(k) * l1, ex: ax + (dx / d0) * d, ey: ay + (dy / d0) * d };
}
function limb(c, ax, ay, bx, by, wa, wb) {             // tapered capsule
  const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  c.beginPath(); c.moveTo(ax + nx * wa / 2, ay + ny * wa / 2); c.lineTo(bx + nx * wb / 2, by + ny * wb / 2); c.lineTo(bx - nx * wb / 2, by - ny * wb / 2); c.lineTo(ax - nx * wa / 2, ay - ny * wa / 2); c.closePath(); c.fill();
  c.beginPath(); c.arc(ax, ay, wa / 2, 0, Math.PI * 2); c.arc(bx, by, wb / 2, 0, Math.PI * 2); c.fill();
}
function smooth(c, P) {                                 // closed smooth outline through points (midpoint quadratics)
  const n = P.length, m = (i) => [(P[i % n][0] + P[(i + 1) % n][0]) / 2, (P[i % n][1] + P[(i + 1) % n][1]) / 2];
  c.beginPath(); const s0 = m(n - 1); c.moveTo(s0[0], s0[1]);
  for (let i = 0; i < n; i++) { const q = m(i); c.quadraticCurveTo(P[i][0], P[i][1], q[0], q[1]); }
  c.closePath(); c.fill();
}
function boot(c, ax, ay, lift) {
  c.save(); c.translate(ax, ay); c.rotate(-0.25 * lift);
  c.beginPath(); c.moveTo(-11, -30); c.lineTo(12, -30); c.lineTo(16, -12); c.quadraticCurveTo(44, -10, 46, 2); c.lineTo(46, 10); c.lineTo(-14, 10); c.lineTo(-15, -4); c.closePath(); c.fill();
  c.restore();
}

export function keeper(c, o) {
  const s = o.s ?? 1, t = o.t ?? 0;
  c.save(); c.translate(o.x, o.y); c.scale(s, s); c.fillStyle = INK; c.strokeStyle = INK; c.lineCap = 'round'; c.lineJoin = 'round';
  if (o.face === 'back') { back(c, o, t); c.restore(); return; }
  c.scale(o.face ?? 1, 1);
  const pose = o.walk != null ? 'walk' : (o.pose ?? (o.hip ? 'hip' : 'stand')), ph = o.walk ?? 0;
  const breath = Math.sin(t * 1.7) * 1.6;
  // ── hips + feet ──
  let H, feet;
  if (pose === 'walk') {
    H = [0, -298 - 5 * Math.cos(2 * ph)];
    feet = [0, 1].map((i) => { const p = ph + i * Math.PI; return { x: 44 * Math.sin(p), lift: Math.max(0, Math.cos(p)) }; });
  } else { H = [-2, -303]; feet = [{ x: -12, lift: 0 }, { x: 20, lift: 0 }]; }
  const lean = pose === 'walk' ? 0.07 : 0.03;
  const N = [H[0] + Math.sin(lean) * D.torso, H[1] - Math.cos(lean) * D.torso + breath];
  const S = [N[0] - 2, N[1] + 18];
  const headTilt = pose === 'lookup' ? -0.32 : 0.1;
  const HC = [N[0] + 10 + 30 * Math.sin(headTilt), N[1] - 50];
  // ── back limbs first (all one ink, so order only matters for readability of overlaps) ──
  const legs = feet.map((f) => { const ay = -D.ankle - 26 * f.lift; const L = ik(H[0], H[1], f.x, ay, D.thigh, D.shin, -1); return { ...L, f, ay }; });
  for (const L of legs) { limb(c, H[0], H[1], L.kx, L.ky, 30, 22); limb(c, L.kx, L.ky, L.ex, L.ey, 22, 15); boot(c, L.ex, L.ey + D.ankle, L.f.lift); }
  // arms: hand targets per pose
  const sw = Math.sin(ph);
  const targets = {
    stand: [[S[0] + 6, S[1] + 182], [S[0] + 18, S[1] + 180]],
    hip: [[H[0] - 24, H[1] - 26], [S[0] + 16, S[1] + 182]],
    pockets: [[H[0] - 6, H[1] - 10], [H[0] + 22, H[1] - 6]],
    lookup: [[H[0] - 24, H[1] - 26], [H[0] + 22, H[1] - 6]],
    walk: [[S[0] - 52 * sw, S[1] + 172], [S[0] + 52 * sw, S[1] + 172]],
  }[pose];
  const arms = targets.map(([tx, ty]) => ik(S[0], S[1], tx, ty, D.upper, D.fore, 1));
  limb(c, S[0], S[1], arms[0].kx, arms[0].ky, 24, 19); limb(c, arms[0].kx, arms[0].ky, arms[0].ex, arms[0].ey, 19, 14);
  // ── the coat: long, belted, flaring at the hem; collar turned up to the jaw ──
  const sway = pose === 'walk' ? 10 * Math.sin(ph) : 2 * Math.sin(t * 1.1);
  const fy = Math.max(...legs.map((L) => L.ky)) + 40;                               // hem a little below the knees
  smooth(c, [
    [N[0] + 22, N[1] - 34], [N[0] + 18, N[1] - 4], [S[0] + 38, S[1] - 4], [S[0] + 36, S[1] + 64], [H[0] + 26, H[1] - 58],
    [H[0] + 32, H[1] + 10], [H[0] + 40 + sway * 0.6, fy - 4], [H[0] + 36 + sway * 0.6, fy + 6], [H[0] - 46 - sway, fy + 12], [H[0] - 50 - sway, fy],
    [H[0] - 32, H[1] + 6], [H[0] - 28, H[1] - 58], [S[0] - 38, S[1] + 70], [S[0] - 40, S[1] - 2], [N[0] - 14, N[1] - 8], [N[0] - 20, N[1] - 40],
  ]);
  c.fillRect(H[0] - 32, H[1] - 66, 64, 12);                                         // belt
  limb(c, H[0] - 26, H[1] - 58, H[0] - 34 - sway * 0.5, H[1] - 10, 7, 5);             // belt tail
  // scarf tail: short, hangs down the back, sways a little
  { const sx = N[0] - 16, sy = N[1] - 14, L = 96, ang = 2.1 + 0.08 * Math.sin(t * 2.2) + (pose === 'walk' ? 0.25 : 0);
    c.beginPath(); c.moveTo(sx + 6, sy - 6);
    for (let i = 1; i <= 8; i++) { const u = i / 8, w = 5 * Math.sin(t * 4 - u * 4) * u; c.lineTo(sx + Math.cos(ang) * L * u + w, sy + Math.sin(ang) * L * u); }
    for (let i = 8; i >= 0; i--) { const u = i / 8, w = 5 * Math.sin(t * 4 - u * 4) * u; c.lineTo(sx + Math.cos(ang) * L * u + w + 14 * (1 - u) + 5, sy + Math.sin(ang) * L * u - 4); }
    c.closePath(); c.fill(); }
  // ── head: egg skull carried forward, small nose, firm chin, swept-back spikes ──
  c.save(); c.translate(HC[0], HC[1]); c.rotate(headTilt);
  c.beginPath(); c.ellipse(0, 0, 24, 30, 0.1, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.moveTo(18, -12); c.lineTo(30, 2); c.lineTo(21, 7); c.closePath(); c.fill();          // nose
  c.beginPath(); c.moveTo(-8, 20); c.quadraticCurveTo(14, 34, 22, 18); c.lineTo(20, 12); c.lineTo(-6, 10); c.closePath(); c.fill();   // jaw
  c.beginPath(); c.moveTo(16, -24);
  for (const [x, y] of [[4, -42], [-2, -30], [-16, -46], [-16, -30], [-34, -38], [-26, -20], [-44, -18], [-24, -6]]) c.lineTo(x, y);
  c.lineTo(-10, 0); c.closePath(); c.fill();
  c.restore();
  limb(c, N[0], N[1], HC[0] - 4, HC[1] + 22, 16, 14);                                 // neck (under the collar)
  // front arm last (over the coat)
  limb(c, S[0], S[1], arms[1].kx, arms[1].ky, 24, 19); limb(c, arms[1].kx, arms[1].ky, arms[1].ex, arms[1].ey, 19, 14);
  c.beginPath(); c.ellipse(arms[1].ex + 3, arms[1].ey + 8, 8, 12, 0.2, 0, Math.PI * 2); c.fill();                       // hand
  c.restore();
}

function back(c, o, t) {                                 // seen from behind (walking away): same proportions
  const ph = o.walk, sw = ph == null ? 0 : Math.sin(ph), bob = ph == null ? 0 : -5 * Math.abs(Math.cos(ph));
  c.translate(0, bob);
  for (const k of [-1, 1]) { const lift = Math.max(0, k * sw) * 24; limb(c, k * 15, -300, k * 15, -160 - lift * 0.4, 32, 26); limb(c, k * 15, -160 - lift * 0.4, k * 14, -26 - lift, 26, 19); c.beginPath(); c.ellipse(k * 14, -14 - lift, 15, 14, 0, 0, Math.PI * 2); c.fill(); }
  smooth(c, [[-22, -530], [22, -530], [26, -488], [48, -472], [50, -400], [40, -320], [46 + 4 * sw, -156], [48 + 4 * sw, -138], [-48 + 4 * sw, -138], [-46 + 4 * sw, -156], [-40, -320], [-50, -400], [-48, -472], [-26, -488]]);
  c.fillRect(-40, -352, 80, 12);
  for (const k of [-1, 1]) { const e = 6 * k * sw; limb(c, k * 44, -464, k * 52 + e, -370, 24, 19); limb(c, k * 52 + e, -370, k * 48 + 2 * e, -280, 19, 14); }
  c.beginPath(); c.ellipse(0, -556, 25, 30, 0, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.moveTo(-24, -562); for (const [x, y] of [[-34, -590], [-14, -580], [-6, -604], [6, -582], [20, -600], [24, -578], [36, -584], [24, -558]]) c.lineTo(x, y); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(10, -506); for (let i = 1; i <= 8; i++) { const u = i / 8; c.lineTo(10 + 12 * u + 5 * Math.sin(t * 4 - u * 4) * u, -506 + 100 * u); } for (let i = 8; i >= 0; i--) { const u = i / 8; c.lineTo(24 + 12 * u + 5 * Math.sin(t * 4 - u * 4) * u, -506 + 100 * u); } c.closePath(); c.fill();
}

// character sheet (review only): poses on fog
export function drawKeeperSheet(ctx, W, H) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a3634'); g.addColorStop(0.5, '#7b918b'); g.addColorStop(1, '#4e625d');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const cells = [['STAND', { pose: 'stand' }], ['HAND ON HIP', { pose: 'hip' }], ['POCKETS', { pose: 'pockets' }],
    ['WALK 1', { walk: 0.4 }], ['WALK 2', { walk: 1.9 }], ['WALK 3', { walk: 3.5 }],
    ['LOOK UP', { pose: 'lookup' }], ['TURNED', { pose: 'hip', face: -1 }], ['FROM BEHIND', { face: 'back', walk: 0.8 }]];
  cells.forEach(([label, o], i) => {
    const cx = (i % 3) * 360 + 180, by = Math.floor(i / 3) * 620 + 560;
    ctx.fillStyle = 'rgba(3,5,5,0.25)'; ctx.fillRect(cx - 150, by, 300, 8);
    keeper(ctx, { x: cx, y: by, s: 0.82, t: i * 0.7, ...o });
    ctx.fillStyle = '#d6e6e1'; ctx.font = '900 30px Inter'; ctx.textAlign = 'center'; ctx.fillText(label, cx, by + 50);
  });
}
