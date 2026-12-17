// tt-0010 "Your screen said $50. Why did you pay $51?": a little brother is sent to buy shoes with one of two notes.
// Note 1 "Just get them!" = market order (fast, price not promised). Note 2 "$50, not one dollar more!" = limit order (price kept, may come home empty).
// The same small boy runs the errand in the street, then runs along the price on a chart. Green/red = price direction only.
import { ctx, C, FONT, W, H, clamp, lerp, seg, E, rr, fillAll, text, chip, penStroke, penCircle, rise, measure, rnd, TAU } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { buildCandles, makeChart } from './core/chart.js';
import { BOX, BUB, BUB_CENTER, header } from './core/scene.js';

const BLUE = ['#5F86B8', '#7FA7D9', '#48698F', '#6C93C4'], SAND = ['#C9B48A', '#B79F73', '#D8C7A3', '#A8926A'];
const SKIN = ['#C08D6E', '#8A5A40', '#E0B394', '#6E4632', '#D19C78'], HAIR = ['#17130F', '#3A2418', '#17130F', '#0F0C0A', '#5A3A22', '#8A8F96'];
const circ = (x, y, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
const ell = (x, y, a, b, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, a, b, 0, 0, TAU); ctx.fill(); };
const box = (x, y, w, h, r, col, edge, lw = 3) => { rr(x, y, w, h, r); if (col) { ctx.fillStyle = col; ctx.fill(); } if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); } };
const usd = (v) => '$' + Math.round(v);
const bell = (t, a, d) => Math.sin(seg(t, a, a + d) * Math.PI);

const who = (i, side = 'b') => ({ skin: SKIN[i % 5], hair: HAIR[(i * 5 + 1) % 6], style: i % 6, shirt: (side === 'b' ? BLUE : SAND)[i % 4], seed: i });
/** a person. origin = chin. arms: [[x,y] left hand, [x,y] right hand] in local units (null = hanging). legs: feet at y 300 */
function person(x, y, s, P, t, { arms = [null, null], mood = 'happy', look = [0, 0], rot = 0, legs = false, a = 1, walk = 0, feet = true, low = -1, torso = false, headset = false, helmet = false } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const bl = ((t * 0.9 + 0.6 + P.seed * 1.37) % 3.1) < 0.1 ? 0.12 : 1, st = P.style;
  if (st === 1) { rr(-60, -112, 120, 168, 52); ctx.fillStyle = P.hair; ctx.fill(); }                                // long hair behind
  if (legs) { ctx.strokeStyle = '#3B444F'; ctx.lineWidth = 46; for (const q of [-1, 1]) { const w = Math.sin(walk + (q > 0 ? Math.PI : 0)) * 34; ctx.beginPath(); ctx.moveTo(q * 26, 170); ctx.lineTo(q * 28 + w, 276); ctx.stroke(); ctx.save(); ctx.strokeStyle = C.ink; ctx.lineWidth = 24; ctx.beginPath(); ctx.moveTo(q * 28 + w - 6, 290); ctx.lineTo(q * 28 + w + 16, 290); ctx.stroke(); ctx.restore(); } }
  const bot = legs || torso ? 190 : 262;
  if (!legs && !torso) { ctx.fillStyle = '#2E3741'; ctx.beginPath(); ctx.moveTo(-72, 240); ctx.lineTo(72, 240); ctx.lineTo(68, 610); ctx.lineTo(8, 610); ctx.lineTo(0, 330); ctx.lineTo(-8, 610); ctx.lineTo(-68, 610); ctx.closePath(); ctx.fill(); ctx.fillStyle = C.ink; if (feet) for (const q of [-40, 40]) { rr(q - 38, 596, 76, 28, 13); ctx.fill(); } }
  ctx.fillStyle = P.skin; ctx.fillRect(-19, -14, 38, 52);
  ctx.fillStyle = P.shirt; ctx.beginPath(); ctx.moveTo(legs ? -70 : -80, bot); ctx.lineTo(-82, 74); ctx.quadraticCurveTo(-80, 34, -30, 24); ctx.quadraticCurveTo(0, 50, 30, 24); ctx.quadraticCurveTo(80, 34, 82, 74); ctx.lineTo(legs ? 70 : 80, bot); ctx.closePath(); ctx.fill();
  ell(0, -62, 50, 62, P.skin); ell(-49, -58, 8, 14, P.skin); ell(49, -58, 8, 14, P.skin);
  // hair
  ctx.fillStyle = P.hair;
  if (st === 0) { ctx.beginPath(); ctx.moveTo(-53, -62); ctx.bezierCurveTo(-62, -124, -10, -146, 30, -134); ctx.bezierCurveTo(62, -126, 62, -94, 54, -66); ctx.bezierCurveTo(44, -98, 18, -104, -6, -100); ctx.bezierCurveTo(-30, -96, -44, -86, -53, -62); ctx.fill(); }
  if (st === 1) { ctx.beginPath(); ctx.moveTo(-54, -40); ctx.bezierCurveTo(-70, -168, 70, -172, 54, -40); ctx.bezierCurveTo(48, -84, 24, -100, -10, -104); ctx.bezierCurveTo(-32, -94, -46, -74, -54, -40); ctx.fill(); }
  if (st === 2) { for (let i = 0; i < 9; i++) { const q = Math.PI * (1.02 + i * 0.12); circ(Math.cos(q) * 48, -76 + Math.sin(q) * 46, 25, P.hair); } }
  if (st === 3) { circ(0, -138, 24, P.hair); ctx.beginPath(); ctx.moveTo(-53, -66); ctx.bezierCurveTo(-58, -156, 58, -156, 53, -66); ctx.bezierCurveTo(34, -104, -34, -104, -53, -66); ctx.fill(); }
  if (st === 4) { ctx.fillStyle = C.ink; ctx.beginPath(); ctx.moveTo(-56, -78); ctx.bezierCurveTo(-58, -146, 58, -146, 56, -78); ctx.closePath(); ctx.fill(); rr(-60, -92, 120, 24, 11); ctx.fillStyle = C.muted; ctx.fill(); }
  if (st === 5) { ctx.beginPath(); ctx.moveTo(-50, -54); ctx.bezierCurveTo(-50, 22, 50, 22, 50, -54); ctx.bezierCurveTo(36, -34, -36, -34, -50, -54); ctx.fill(); ctx.beginPath(); ctx.moveTo(-52, -72); ctx.bezierCurveTo(-54, -154, 54, -154, 52, -72); ctx.bezierCurveTo(40, -112, -40, -112, -52, -72); ctx.fill(); }
  if (helmet) { ctx.fillStyle = C.amber; ctx.beginPath(); ctx.moveTo(-62, -84); ctx.bezierCurveTo(-62, -164, 62, -164, 62, -84); ctx.closePath(); ctx.fill(); ctx.strokeStyle = C.desk; ctx.lineWidth = 6; for (const q of [-22, 22]) { ctx.beginPath(); ctx.moveTo(q, -100); ctx.lineTo(q * 0.8, -132); ctx.stroke(); } }
  if (headset) { ctx.strokeStyle = C.ink; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(0, -66, 62, Math.PI * 1.02, Math.PI * 1.98); ctx.stroke(); box(-70, -80, 22, 46, 10, C.ink); box(48, -80, 22, 46, 10, C.ink); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-60, -38); ctx.quadraticCurveTo(-56, -6, -26, -12); ctx.stroke(); }
  // face
  const [gx, gy] = look;
  for (const ex of [-19, 19]) { ell(ex, -66, 11, 12 * bl, '#F4EFE6'); if (bl > 0.5) circ(ex + gx * 4.5, -66 + gy * 5, 5.6, '#1D1410'); }
  ctx.strokeStyle = '#17130F'; ctx.lineWidth = 5; const bu = mood === 'open' || mood === 'oh' ? 8 : 0, wy = mood === 'worry' ? 6 : mood === 'strain' ? -6 : 0;
  ctx.beginPath(); ctx.moveTo(-30, -86 - bu + wy); ctx.lineTo(-10, -88 - bu - wy); ctx.moveTo(10, -88 - bu - wy); ctx.lineTo(30, -86 - bu + wy); ctx.stroke();
  ctx.fillStyle = '#5B2A24'; ctx.strokeStyle = '#5B2A24'; ctx.lineWidth = 5; const my = -27;
  if (mood === 'open') { ctx.beginPath(); ctx.moveTo(-20, my - 7); ctx.quadraticCurveTo(0, my - 2, 20, my - 7); ctx.quadraticCurveTo(16, my + 18, 0, my + 18); ctx.quadraticCurveTo(-16, my + 18, -20, my - 7); ctx.fill(); ctx.fillStyle = '#F4EFE6'; ctx.fillRect(-13, my - 5, 26, 6); }
  else if (mood === 'oh') ell(0, my + 2, 10, 13, '#5B2A24');
  else if (mood === 'strain') { box(-17, my - 6, 34, 14, 5, '#F4EFE6', '#5B2A24', 4); ctx.beginPath(); ctx.moveTo(0, my - 6); ctx.lineTo(0, my + 8); ctx.lineWidth = 2; ctx.stroke(); }
  else { ctx.beginPath(); if (mood === 'worry') { ctx.moveTo(-14, my + 5); ctx.quadraticCurveTo(0, my - 8, 14, my + 5); } else if (mood === 'flat') { ctx.moveTo(-13, my); ctx.lineTo(13, my); } else { ctx.moveTo(-18, my - 4); ctx.quadraticCurveTo(0, my + 15, 18, my - 4); } ctx.stroke(); }
  // arms: two-bone reach, sleeve then skin, darker edge so they read over the shirt
  arms.forEach((h, i) => {
    const q = i ? 1 : -1, sx = q * 64, sy = 62, [hx0, hy0] = h || [q * 92, 236], U = 96;
    let dx = hx0 - sx, dy = hy0 - sy, d = Math.hypot(dx, dy) || 1; const dm = Math.min(d, U * 2 - 2); dx *= dm / d; dy *= dm / d; d = dm;
    const hx = sx + dx, hy = sy + dy, hgt = Math.sqrt(Math.max(0, U * U - d * d / 4)), nx = -dy / d, ny = dx / d, sg = low === i || (Math.abs(dx) > 70 && hy > 0) ? (ny > 0 ? 1 : -1) : (nx * q > 0 ? 1 : -1), ex = sx + dx / 2 + nx * hgt * sg, ey = sy + dy / 2 + ny * hgt * sg;
    ctx.strokeStyle = 'rgba(15,17,19,0.45)'; ctx.lineWidth = 44; ctx.beginPath(); ctx.moveTo(sx, sy + 6); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.strokeStyle = P.skin; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(hx, hy); ctx.stroke(); circ(hx, hy, 19, P.skin);
    ctx.strokeStyle = P.shirt; ctx.lineWidth = 37; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
  });
  ctx.restore();
}

/** speech bubble: rounded box + tail towards (tx,ty) */
function say(x, y, str, tx, ty, k, { size = 54, bg = C.ink, fg = C.desk } = {}) {
  if (k <= 0) return; const w = measure(str, FONT.sans(800), size) + 56, h = size * 1.75, q = E.out3(clamp(k));
  ctx.save(); ctx.globalAlpha *= q; ctx.translate(0, (1 - q) * 12); ctx.fillStyle = bg; rr(x - w / 2, y - h / 2, w, h, 28); ctx.fill();
  const bx = clamp(tx, x - w / 2 + 50, x + w / 2 - 50); ctx.beginPath(); ctx.moveTo(bx - 24, y + h / 2 - 3); ctx.lineTo(bx + 24, y + h / 2 - 3); ctx.lineTo(lerp(bx, tx, 0.7), Math.min(ty, y + h / 2 + 46)); ctx.closePath(); ctx.fill();
  text(str, x, y + size * 0.35, { f: FONT.sans(800), size, align: 'center', color: fg }); ctx.restore();
}
const ME = { skin: SKIN[2], hair: HAIR[4], style: 0, shirt: C.ink, seed: 3 };
const panel = (b) => box(b.x, b.y, b.w, b.h, 28, C.panel, C.panelEdge, 2);
const hypo = (x = 84, y = 482, align = 'left') => text('Hypothetical example', x, y, { f: FONT.sans(700), size: 30, color: C.muted, align });
const line = (pts, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
const scene = (x, y, s, fn, a = 1, rot = 0) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); fn(); ctx.restore(); };


// ---------------------------------------------------------------- the little brother, shoes, notes, shop, home
const BRO = '#48698F', PAPER = '#E5DCC6';
/** little brother, about 300 tall. origin = ground between his feet. run = phase (null = standing). hands in local units */
function kid(x, y, s, t, { dir = 1, run = null, hands = [null, null], mood = 'happy', look = [0, 0], hop = 0, rot = 0, a = 1, pockets = 0, shake = 0 } = {}) {
  if (a <= 0) return; const r = run != null, bob = r ? Math.abs(Math.sin(run)) * 14 : 3 * Math.sin(t * 2.6);
  scene(x, y - hop, s, () => {
    ctx.scale(dir, 1); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const hip = -92 - bob;
    for (const q of [0, 1]) {                                                                                          // legs: shorts, skin, big shoes
      const p = r ? run + q * Math.PI : 0, fx = r ? Math.sin(p) * 62 : (q ? 24 : -24), fy = r ? -Math.max(0, Math.cos(p)) * 44 : 0, hx = q ? 18 : -18, kx = (hx + fx) / 2 + (r ? 18 : 0), ky = (hip + fy - 16) / 2;
      line([[hx, hip], [kx, ky], [fx, fy - 18]], SKIN[2], 24); line([[hx, hip], [lerp(hx, kx, 0.8), lerp(hip, ky, 0.8)]], '#3B444F', 38); line([[fx - 10, fy - 11], [fx + 20, fy - 11]], C.ink, 23);
    }
    ctx.translate(0, -bob);
    box(-74, -186, 58, 92, 20, '#59616B'); box(-70, -150, 46, 40, 10, '#48525E');                                       // backpack
    ctx.fillStyle = C.cool; ctx.beginPath(); ctx.moveTo(-46, -84); ctx.lineTo(-44, -172); ctx.quadraticCurveTo(0, -200, 44, -172); ctx.lineTo(46, -84); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip(); for (const yy of [-160, -128, -96]) { ctx.fillStyle = C.ink; ctx.fillRect(-60, yy, 120, 13); } ctx.restore();
    if (pockets > 0) for (const q of [-1, 1]) { ctx.fillStyle = C.ink; ctx.beginPath(); ctx.moveTo(q * 30, -86); ctx.lineTo(q * (34 + 34 * pockets), -70 + 12 * pockets); ctx.lineTo(q * (26 + 16 * pockets), -48 + 8 * pockets); ctx.lineTo(q * 22, -72); ctx.closePath(); ctx.fill(); }
    ctx.save(); ctx.translate(0, -190); ctx.rotate(rot + 0.16 * shake); const hx = 10 * shake;
    ell(0 + hx * 0.3, -56, 62, 62, SKIN[2]); ell(-58, -48, 10, 14, '#CF9F80'); ell(58, -48, 10, 14, '#CF9F80');
    ctx.fillStyle = HAIR[4]; ctx.beginPath(); ctx.moveTo(-62, -54); ctx.quadraticCurveTo(-66, -92, -40, -104); ctx.lineTo(40, -104); ctx.quadraticCurveTo(66, -92, 62, -54); ctx.quadraticCurveTo(46, -82, 0, -80); ctx.quadraticCurveTo(-46, -82, -62, -54); ctx.fill();
    ctx.fillStyle = BRO; ctx.beginPath(); ctx.moveTo(-64, -82); ctx.bezierCurveTo(-62, -146, 62, -146, 64, -82); ctx.closePath(); ctx.fill(); box(8, -92, 92, 18, 9, '#35506F'); circ(0, -131, 8, '#35506F');   // cap, brim forward
    const bl = (t * 0.8 + 0.3) % 2.7 < 0.1 ? 0.12 : 1, ox = 8 + hx;
    for (const ex of [-22, 22]) { ell(ex + ox, -54, 14, 16 * bl, '#F4EFE6'); if (bl > 0.5) circ(ex + ox + look[0] * 6 * dir, -54 + look[1] * 6, 7.5, '#1D1410'); }
    for (const [fx, fy] of [[-34, -32], [-26, -27], [34, -32], [42, -27]]) circ(fx + ox * 0.7, fy, 2.6, '#B98F72');                      // freckles
    const my = -20; ctx.strokeStyle = '#5B2A24'; ctx.lineWidth = 6;
    if (mood === 'open') { ctx.fillStyle = '#5B2A24'; ctx.beginPath(); ctx.moveTo(ox - 22, my - 6); ctx.lineTo(ox + 22, my - 6); ctx.quadraticCurveTo(ox + 18, my + 20, ox, my + 20); ctx.quadraticCurveTo(ox - 18, my + 20, ox - 22, my - 6); ctx.fill(); ctx.fillStyle = '#F4EFE6'; ctx.fillRect(ox - 14, my - 6, 28, 7); }
    else if (mood === 'oh') ell(ox, my + 2, 11, 13, '#5B2A24');
    else { ctx.beginPath(); if (mood === 'worry') { ctx.moveTo(ox - 16, my + 6); ctx.quadraticCurveTo(ox, my - 10, ox + 16, my + 6); } else if (mood === 'flat') { ctx.moveTo(ox - 15, my); ctx.lineTo(ox + 15, my); } else { ctx.moveTo(ox - 18, my - 4); ctx.quadraticCurveTo(ox, my + 14, ox + 18, my - 4); } ctx.stroke(); }
    if (mood === 'worry' || mood === 'flat') { ctx.strokeStyle = HAIR[4]; ctx.lineWidth = 5; const w = mood === 'worry' ? 6 : 0; ctx.beginPath(); ctx.moveTo(ox - 34, -74 + w); ctx.lineTo(ox - 12, -76 - w); ctx.moveTo(ox + 12, -76 - w); ctx.lineTo(ox + 34, -74 + w); ctx.stroke(); }
    ctx.restore();
    hands.forEach((h, i) => { const q = i ? 1 : -1, sx = q * 42, sy = -162, p = r ? run + (i ? 0 : Math.PI) : 0, [hx2, hy2] = h || (r ? [sx * 0.5 + Math.sin(p) * 62, -106 - Math.abs(Math.sin(p)) * 14] : [q * 62, -92]), mx = (sx + hx2) / 2 + q * 8, myy = (sy + hy2) / 2 + 14;
      line([[sx, sy], [mx, myy], [hx2, hy2]], 'rgba(15,17,19,0.4)', 30); line([[mx, myy], [hx2, hy2]], SKIN[2], 20); circ(hx2, hy2, 15, SKIN[2]); line([[sx, sy], [mx, myy]], C.cool, 27); });
  }, a, 0);
}
/** world position of a kid's hand (for things he holds) */
const held = (x, y, s, dir, h, hop = 0) => [x + h[0] * s * dir, y + h[1] * s - hop];
/** a sneaker, 300 wide, toe to the right. origin = middle of the sole */
function shoe(x, y, s, { rot = 0, a = 1, col = C.cool, dir = 1 } = {}) {
  scene(x, y, s, () => {
    ctx.scale(dir, 1); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-142, -28); ctx.lineTo(-146, -146); ctx.quadraticCurveTo(-142, -176, -112, -166); ctx.quadraticCurveTo(-84, -138, -52, -150); ctx.lineTo(-34, -182); ctx.quadraticCurveTo(-8, -188, 2, -164);
    ctx.quadraticCurveTo(34, -104, 98, -96); ctx.quadraticCurveTo(150, -88, 148, -28); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(150, -14, 74, 0, TAU); ctx.fill(); line([[-96, -20], [-44, -110]], C.ink, 17); line([[-58, -20], [-6, -110]], C.ink, 17); ctx.fillStyle = 'rgba(15,17,19,0.22)'; ctx.fillRect(-150, -170, 34, 150); ctx.restore();
    for (let i = 0; i < 4; i++) line([[-20 + i * 24, -152 + i * 17], [6 + i * 22, -164 + i * 21]], C.ink, 8);
    box(-154, -34, 310, 36, 16, C.ink); line([[-140, -12], [142, -12]], '#B9B3A6', 5);
  }, a, rot);
}
const pair = (x, y, s, o = {}) => { shoe(x - 22 * s, y - 16 * s, s * 0.96, { ...o, col: '#5F86B8' }); shoe(x + 14 * s, y, s, o); };
/** price tag on a short string, hanging from (x,y) */
function price(x, y, str, { s = 1, rot = 0, bg = C.ink, a = 1 } = {}) { scene(x, y, s, () => { line([[0, -26], [0, 8]], C.muted, 5); box(-88, 4, 176, 92, 16, bg); circ(0, 18, 7, C.desk); text(str, 0, 78, { f: FONT.mono(700), size: 64, align: 'center', color: C.desk }); }, a, rot); }
const badge = (x, y, n, r = 46, k = 1) => { if (k <= 0) return; circ(x, y, r, C.amber); text(String(n), x, y + r * 0.42, { f: FONT.mono(700), size: r * 1.25, align: 'center', color: C.desk }); };
/** text that gets written: revealed left to right */
function written(str, x, y, f, size, k, o = {}) { if (k <= 0) return 0; const w = measure(str, f, size), x0 = o.align === 'center' ? x - w / 2 : x; ctx.save(); ctx.beginPath(); ctx.rect(x0 - 10, y - size * 1.2, (w + 24) * clamp(k), size * 1.8); ctx.clip(); text(str, x0, y, { f, size, color: o.color || C.desk }); ctx.restore(); return x0 + w * clamp(k); }
/** one of the two notes. x,y = centre */
function note(n, x, y, s, { rot = 0, k = [1, 1], under = 1, a = 1 } = {}) {
  scene(x, y, s, () => {
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(-400, -158, 812, 350, 14); ctx.fill(); box(-406, -172, 812, 350, 14, PAPER); for (let i = 0; i < 4; i++) line([[-380, -92 + i * 78], [380, -92 + i * 78]], '#CBBF9F', 3);
    ctx.save(); ctx.globalAlpha *= 0.55; scene(0, -172, 1, () => box(-74, -20, 148, 42, 4, '#B9B3A6'), 1, -0.03); ctx.restore(); badge(-322, 4, n, 56);
    if (n === 1) { written('Just get', -220, -12, FONT.serif(900, true), 112, k[0]); written('them!', -220, 112, FONT.serif(900, true), 112, k[1]); }
    else { written('$50', -220, -16, FONT.mono(700), 118, k[0]); written('not $1 more!', -220, 106, FONT.mono(700), 78, k[1]); penStroke([[-214, 132], [40, 126], [334, 134]], E.pen(clamp(under)), '#A97A22', 11, 4); }
  }, a, rot);
}
/** small folded note in a hand */
const noteMini = (x, y, n, s = 1, rot = 0) => scene(x, y, s, () => { box(-44, -58, 88, 104, 8, PAPER, '#B9A97F', 3); text(String(n), 0, 18, { f: FONT.mono(700), size: 68, align: 'center', color: C.desk }); }, 1, rot);
const GY = 1290;
const sky = () => { fillAll('#12161B'); for (let i = 0; i < 26; i++) circ(rnd(i) * 1080, 380 + rnd(i + 40) * 330, 2 + rnd(i + 80) * 2.5, '#4A5058'); };
const road = (off) => { ctx.fillStyle = '#1B2026'; ctx.fillRect(0, GY, W, 800); ctx.fillStyle = '#2A3139'; ctx.fillRect(0, GY, W, 12); for (let i = -1; i < 9; i++) box(i * 180 - (((off % 180) + 180) % 180), GY + 56, 96, 12, 6, '#3A434D'); };
const tree = (x, h, r) => { line([[x, GY], [x, GY - h]], '#3B3129', 26); circ(x, GY - h - r * 0.5, r, '#26343A'); circ(x - r * 0.6, GY - h + 6, r * 0.7, '#223036'); circ(x + r * 0.6, GY - h + 4, r * 0.72, '#2B3B42'); };
const lamp = (x) => { line([[x, GY], [x, GY - 520], [x + 70, GY - 520]], '#48525E', 14); box(x + 46, GY - 528, 70, 30, 10, '#E0C07A'); };
/** the shoe stall: counter, awning, two pairs. x = left edge, 920 wide */
function stall(x, t, { fifty = 1, pop51 = 0, pop50 = 0, sold = 0, shoes51 = 1 } = {}) {
  box(x, 560, 920, GY - 560, 8, '#1E252C'); for (const q of [x + 8, x + 888]) box(q, 520, 24, GY - 520, 4, '#59616B');
  for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? C.ink : BRO; ctx.beginPath(); ctx.moveTo(x - 20 + i * 120, 510); ctx.lineTo(x + 100 + i * 120, 510); ctx.lineTo(x + 100 + i * 120, 600); ctx.arc(x + 40 + i * 120, 600, 60, 0, Math.PI); ctx.closePath(); ctx.fill(); }
  box(x + 250, 408, 420, 112, 16, C.ink); text('SHOES', x + 460, 494, { f: FONT.sans(900), size: 84, align: 'center', color: C.desk });
  box(x + 20, 996, 880, GY - 996, 6, '#5C4A38'); box(x - 4, 972, 928, 40, 10, '#7A624A'); for (let i = 1; i < 6; i++) line([[x + 20 + i * 147, 1020], [x + 20 + i * 147, GY - 8]], '#4B3C2D', 5);
  if (shoes51) pair(x + 400, 972, 0.8); price(x + 400, 1060 - 10 * pop51, '$51', { s: 1 + 0.45 * pop51, rot: 0.05 * Math.sin(t * 4), bg: pop51 > 0.4 ? C.amber : C.ink });
  if (fifty) pair(x + 688, 972, 0.8); if (!sold) price(x + 688, 1060 - 6 * pop50, '$50', { s: 1 + 0.25 * pop50, rot: 0.05 * Math.sin(t * 4 + 1), bg: pop50 > 0.4 ? C.amber : C.ink });
  if (sold > 0) { const k = E.out3(sold); scene(x + 688, 1110, lerp(1.25, 1, k), () => { box(-112, -52, 224, 104, 14, C.desk, C.ink, 6); text('SOLD', 0, 24, { f: FONT.sans(900), size: 70, align: 'center', color: C.ink }); }, k, -0.07); }
}
/** your hallway with the front door. open 0..1 */
function hall(t, open, { glow = 0 } = {}) {
  fillAll('#252D35'); for (let i = 0; i < 10; i++) box(i * 120 - 10, 380, 4, GY - 380, 0, '#2B343D'); ctx.fillStyle = '#3B3129'; ctx.fillRect(0, GY, W, 800); ctx.fillStyle = '#54463A'; ctx.fillRect(0, GY - 26, W, 26);
  box(600, 470, 400, GY - 470, 6, '#7A624A'); box(626, 496, 348, GY - 496, 2, '#12161B');
  ctx.save(); ctx.beginPath(); ctx.rect(626, 496, 348, GY - 496); ctx.clip(); for (let i = 0; i < 12; i++) circ(630 + rnd(i) * 340, 510 + rnd(i + 9) * 300, 3, '#4A5058'); ctx.fillStyle = '#1B2026'; ctx.fillRect(620, 1130, 360, 200);
  box(700, 930, 200, 200, 6, '#27313B'); for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? C.ink : BRO; ctx.fillRect(692 + i * 54, 930, 54, 40); } box(716, 868, 168, 56, 8, lerp(0, 1, glow) > 0.5 ? C.ink : '#48525E'); shoe(800, 918, 0.2, { col: C.desk }); if (glow > 0.5) box(730, 1000, 140, 100, 4, '#E0C07A'); ctx.restore();
  ctx.fillStyle = BRO; const w = lerp(348, 60, open); ctx.beginPath(); ctx.moveTo(974, 496); ctx.lineTo(974 - w, 496 + 46 * open); ctx.lineTo(974 - w, GY - 4 + 24 * open); ctx.lineTo(974, GY); ctx.closePath(); ctx.fill(); circ(974 - w + 30 * (1 - open) + 10, 900, 11, C.ink);
  box(90, 520, 200, 150, 8, '#54463A'); box(104, 534, 172, 122, 4, '#1B2026'); circ(160, 606, 26, SKIN[2]); circ(220, 614, 21, SKIN[2]); ctx.fillStyle = C.ink; ctx.fillRect(134, 630, 52, 26); ctx.fillStyle = C.cool; ctx.fillRect(199, 634, 42, 22);   // family photo
}
/** you in socks: one toe sticks out */
function meSocks(x, s, t, o = {}) {
  const y = GY - 300 * s; person(x, y, s, ME, t, { legs: true, ...o }); const wig = 3 * Math.sin(t * 9);
  for (const q of [-1, 1]) { line([[x + (q * 28 - 8) * s, GY - 13 * s], [x + (q * 28 + 22) * s, GY - 13 * s]], '#8A8F96', 27 * s); line([[x + (q * 28 - 10) * s, GY - 32 * s], [x + (q * 28 - 10) * s, GY - 14 * s]], '#8A8F96', 30 * s); } ell(x + 60 * s, GY - (15 + wig * 0.5) * s, 12 * s, 10 * s, SKIN[2]);
}

export function buildShots() {
  const shots = [], cues = [], add = (s) => shots.push(s), cue = (t, type, o = {}) => cues.push({ t, type, ...o });
  const nth = (word, ln, n) => T.words.filter((w) => w.line === ln && w.w.toLowerCase().replace(/[^a-z0-9']/g, '') === word)[n].s;
  const tWhy = Wd('why', 0), t51 = Wd('51', 0), tNews = L(1), tOld = Wd('old', 1), tWhat = Wd("it's", 1), tBuyer = Wd('last', 1), tPaid = Wd('paid', 1);
  const tSay = L(2), tSend = Wd('send', 2), tBro = Wd('little', 2), tShoes = Wd('shoes', 2);
  const tN1 = L(3), tJust = Wd('just', 3), tThem = Wd('them', 3), tN2 = L(4), tFif = Wd('50', 4), tNot = nth('not', 4, 0), tMore = Wd('more', 4);
  const tQ = L(5), tOneF = Wd('one', 5), tTwoF = Wd('two', 5);
  const tA = L(6), tFast = Wd('fast', 6), tBut = Wd('but', 6), tPair = Wd('50', 6), tSold = Wd('sold', 6), tPays = Wd('pays', 6), tP51 = Wd('51', 6);
  const tM = L(7), tMk = Wd('market', 7), tF2 = Wd('fast', 7), tNoP = Wd('no', 7), tPr = Wd('price', 7);
  const tL = L(8), tLim = Wd('limit', 8), tYou = Wd('you', 8), tNever = Wd('never', 8), tMo = Wd('more', 8), tLim2 = nth('limit', 8, 1);
  const tB = L(9), tNob = Wd('nobody', 9), tHe = Wd('he', 9), tHome = Wd('home', 9), tNoth = Wd('nothing', 9);
  const tC = L(10), tCf = Wd('fast', 10), tCy = Wd('your', 10), tCp = Wd('price', 10), tE = L(11), tEy = Wd('you', 11), tEf = Wd('fast', 11), tEp = Wd('picky', 11);

  // ---------- 1. HOOK: the phone says $50, a receipt prints out of it and says $51
  add({ id: 'H1', at: 0, note: 'phone with a shoe and $50; from frame 0 a receipt jerks out of it; "$51" prints on its word, the $50 wobbles',
    draw(lt, d, t) {
      fillAll(C.desk); ctx.fillStyle = 'rgba(127,167,217,0.07)'; ctx.beginPath(); ctx.arc(540, 620, 620, 0, TAU); ctx.fill();
      const j = (a) => E.out3(seg(t, a, a + 0.22)), out = 0.22 + 0.2 * j(0.02) + 0.2 * j(0.42) + 0.18 * j(0.85) + 0.2 * j(1.3), buzz = Math.sin(t * 90) * 5 * (t < 1.6 ? Math.max(...[0.02, 0.42, 0.85, 1.3].map((a) => bell(t, a, 0.24))) : 0);
      const hit = E.out3(seg(t, t51 - 0.1, t51 + 0.06)), q = t > t51 ? Math.exp(-(t - t51) * 5) : 0, push = E.cam(seg(t, tWhy - 0.25, t51 + 0.1)), z = lerp(1, 1.08, push);
      ctx.save(); ctx.translate(540, 900); ctx.scale(z, z); ctx.translate(-540, -948 - 14 * push);
      // receipt, behind the phone's lower edge
      const top = 985, len = 400 * out, ry = top - 400 + len; ctx.save(); ctx.beginPath(); ctx.rect(0, top, W, 900); ctx.clip(); ctx.translate(buzz * 0.5, 0);
      ctx.fillStyle = PAPER; ctx.beginPath(); ctx.moveTo(300, ry); ctx.lineTo(780, ry); ctx.lineTo(780, ry + 372); for (let i = 0; i < 12; i++) ctx.lineTo(760 - i * 40, ry + (i % 2 ? 372 : 396)); ctx.lineTo(300, ry + 372); ctx.closePath(); ctx.fill();
      text('You paid', 540, ry + 116, { f: FONT.sans(800), size: 62, align: 'center', color: '#59513F' });
      if (t < t51 - 0.1) { for (let i = 0; i < 3; i++) box(405 + i * 98, ry + 232, 70, 18, 6, '#B9A97F'); } else scene(540, ry + 300, lerp(1.35, 1, hit), () => text('$51', 0, 0, { f: FONT.mono(700), size: 184, align: 'center', color: C.desk }), hit);
      ctx.restore();
      // phone
      ctx.save(); ctx.translate(540 + buzz, 600); ctx.rotate(0.012 * Math.sin(t * 2)); box(-298, -410, 596, 806, 70, '#090A0B', '#59616B', 9); box(-270, -382, 540, 750, 48, '#1B2430'); box(-64, -366, 128, 18, 9, '#090A0B');
      const sb = Math.abs(Math.sin(t * 4.2)) * 16 * (1 - push * 0.6); ell(0, 70, 210, 20, 'rgba(0,0,0,0.35)'); pair(-2, 66 - sb, 1.4, { rot: -0.04 });
      scene(0, 298, 1 + 0.05 * q, () => text('$50', 0, 0, { f: FONT.mono(700), size: 210, align: 'center', color: C.ink }), 1, 0.07 * Math.sin(t * 40) * q);
      ctx.restore(); box(280, 984, 520, 14, 7, '#59616B'); ctx.restore();
    } });
  cue(0.03, 'zip', { gain: 0.3 }); cue(0.43, 'tock', { gain: 0.22 }); cue(0.86, 'tock', { gain: 0.22 }); cue(1.31, 'tock', { gain: 0.22 }); cue(t51, 'thud', { gain: 0.5 });

  // ---------- 2. OLD NEWS: the $50 is a newspaper front page about the last buyer
  add({ id: 'N2', at: tNews - 0.08, note: 'newspaper spins in: "Shoes sold for $50"; it yellows on "old news"; camera goes into the photo of the last buyer',
    draw(lt, d, t) {
      fillAll(C.desk); const k = E.out3(seg(lt, 0, 0.42)), old = E.inout3(seg(t, tOld - 0.1, tOld + 0.45)), z = E.cam(seg(t, tWhat - 0.15, tBuyer + 0.15)), s = lerp(0.12, 1, k) * lerp(1, 1.27, z);
      scene(lerp(540, 540, z), lerp(800, 700, z), s, () => {
        box(-400, -540, 820, 1080, 6, 'rgba(0,0,0,0.4)'); box(-410, -552, 820, 1080, 4, '#ECE6D9'); ctx.save(); ctx.globalAlpha *= old; box(-410, -552, 820, 1080, 4, '#CDB27C'); ctx.restore();
        if (old > 0) { ctx.save(); ctx.globalAlpha *= old * 0.5; ctx.strokeStyle = '#8A6A3C'; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(268, 402, 84, 0.3, TAU * 0.93); ctx.stroke(); ctx.restore(); }
        const ink = '#24201A'; text('THE LAST SALE', 0, -452, { f: FONT.serif(900), size: 92, align: 'center', color: ink }); line([[-370, -420], [370, -420]], ink, 5); line([[-370, -408], [370, -408]], ink, 2);
        text('Shoes sold', -370, -300, { f: FONT.serif(900), size: 88, color: ink }); text('for', -370, -204, { f: FONT.serif(900), size: 88, color: ink }); text('$50', -220, -204, { f: FONT.mono(700), size: 104, color: ink });
        // photo
        box(-370, -160, 740, 470, 4, '#3A342A'); ctx.save(); ctx.beginPath(); ctx.rect(-370, -160, 740, 470); ctx.clip(); ctx.fillStyle = '#4A4436'; ctx.fillRect(-370, -160, 740, 470); for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? '#6B6250' : '#857B64'; ctx.fillRect(-370 + i * 93, -160, 93, 70); }
        ctx.save(); ctx.filter = 'sepia(0.75) saturate(0.55)'; const b = 6 * Math.sin(t * 5) * seg(t, tWhat, tBuyer); person(-60, 96 + b, 0.98, who(1), t, { arms: [null, [140, -14]], mood: 'open', look: [0.6, -0.1] }); pair(140, 58 + b, 0.78, { rot: -0.08 }); ctx.restore(); ctx.restore();
        for (let i = 0; i < 4; i++) { line([[-370, 356 + i * 40], [-30, 356 + i * 40]], 'rgba(36,32,26,0.35)', 9); line([[20, 356 + i * 40], [i === 3 ? 180 : 370, 356 + i * 40]], 'rgba(36,32,26,0.35)', 9); }
      }, 1, lerp(-5.6, -0.035, k));
      const c = seg(t, tBuyer - 0.12, tBuyer + 0.1); chip('The last buyer', 540, 1178, { f: FONT.sans(800), size: 60, align: 'center', alpha: c, pad: 24 });
    } });
  cue(tNews - 0.05, 'zip', { gain: 0.3 }); cue(tNews + 0.32, 'thud', { gain: 0.3 }); cue(tBuyer - 0.05, 'pop', { gain: 0.3 });

  // ---------- 3. HOME: your toe is out, so you send your little brother
  const KS = 1.55;
  add({ id: 'S3', at: tSay - 0.06, note: 'your hallway, a toe through your sock; little brother hops in on "little brother"; the shop across the street lights up on "shoes"',
    draw(lt, d, t) {
      const inn = E.out3(seg(t, tSend - 0.05, tBro + 0.12)), go = E.in3(seg(t, tShoes + 0.28, tN1 - 0.05)), kx = lerp(1180, 660, inn); hall(t, E.out3(seg(lt, 0, 0.5)), { glow: seg(t, tShoes - 0.1, tShoes) });
      meSocks(285, 1.62, t, { arms: [null, t > tBro ? [136, 118 + 8 * Math.sin(t * 9)] : [100, 130]], mood: t > tBro ? 'open' : 'happy', look: t > tSend ? [0.9, 0.5] : [0.2, 0.9] });
      const salute = t > tBro + 0.2 && t < tShoes - 0.05; kid(kx + 40 * go, GY, KS, t, { dir: inn < 1 ? -1 : t > tShoes ? 1 : -1, run: inn < 1 || t > tShoes ? t * 17 : null, hands: salute ? [null, [58, -252]] : [null, null], mood: 'open', look: [t > tShoes ? 0.8 : -0.8, -0.4], hop: 60 * bell(t, tBro + 0.05, 0.3) });
      text('Hypothetical example', 70, 300, { f: FONT.sans(700), size: 30, color: C.muted });
      const w = seg(t, tSay, tSay + 0.1) * (1 - seg(t, tBro - 0.15, tBro)); if (w > 0) penCircle(285 + 62 * 1.62, GY - 20, 62, 44, E.pen(seg(lt, 0.0, 0.3)), C.amber, 8, 3);
    } });
  cue(tBro + 0.3, 'tock', { gain: 0.35 }); cue(tShoes, 'pop', { gain: 0.35 });

  // ---------- 4. THE TWO NOTES get written
  const desk = () => { fillAll('#3A2E24'); for (let i = 0; i < 9; i++) line([[0, 140 + i * 210], [W, 150 + i * 210]], '#33281F', 8); };
  const pencil = (x, y, k) => { if (k <= 0) return; scene(x, y, 0.82, () => { ctx.fillStyle = PAPER; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(44, -16); ctx.lineTo(44, 16); ctx.closePath(); ctx.fill(); ctx.fillStyle = C.desk; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(16, -6); ctx.lineTo(16, 6); ctx.fill(); box(44, -16, 250, 32, 0, '#7FA7D9'); box(294, -16, 44, 32, 8, C.ink); }, k, -0.62); };
  add({ id: 'W4', at: tN1 - 0.06, note: 'a pencil writes note 1 as it is read, then note 2; the limit is underlined on "not one dollar more"',
    draw(lt, d, t) {
      desk(); const a1 = seg(t, tJust - 0.06, tThem - 0.02), a2 = seg(t, tThem, tThem + 0.4), b = E.out3(seg(t, tN2 - 0.12, tN2 + 0.18)), b1 = seg(t, tFif - 0.06, tFif + 0.55), b2 = seg(t, tNot - 0.06, tMore + 0.1), u = seg(t, tMore + 0.05, tMore + 0.42);
      const dim = 0.62 * b; note(1, 540, 650, 1.06, { rot: -0.03, k: [a1, a2] }); if (dim > 0) { ctx.save(); ctx.globalAlpha = dim * 0.6; scene(540, 650, 1.06, () => box(-408, -174, 816, 354, 14, '#3A2E24'), 1, -0.03); ctx.restore(); }
      if (b > 0) note(2, 540, lerp(1500, 1105, b), 1.06, { rot: 0.02, k: [b1, b2], under: u });
      const pos = t < tN2 - 0.1 ? (a2 > 0 ? [540 + (-220 + 330 * a2) * 1.06, 758] : [540 + (-220 + 470 * a1) * 1.06, 628]) : b2 > 0 ? (u > 0 ? [540 + (-214 + 548 * u) * 1.06, 1248] : [540 + (-220 + 560 * b2) * 1.06, 1210]) : [540 + (-220 + 215 * b1) * 1.06, 1085];
      pencil(pos[0], pos[1] + 5 * Math.sin(t * 38) * (a1 > 0 && a1 < 1 || a2 > 0 && a2 < 1 || b1 > 0 && b1 < 1 || b2 > 0 && b2 < 1 ? 1 : 0), t < tN2 - 0.1 ? 1 : b);
      const h2 = t > tN2 - 0.1; header('HIS SHOPPING NOTE', h2 ? 'Or this one?' : 'This note?', h2 ? seg(t, tN2 - 0.1, tN2 + 0.12) : seg(lt, 0.02, 0.24), { size: 84, maxW: 650 });
    } });
  cue(tJust, 'slide', { dur: 1.0, gain: 0.2 }); cue(tN2 - 0.08, 'slide', { dur: 0.25, gain: 0.3 }); cue(tFif, 'slide', { dur: 0.5, gain: 0.18 }); cue(tNot, 'slide', { dur: 1.3, gain: 0.2 });

  // ---------- 5. ONE FINGER OR TWO: he waits for your answer
  const hand = (x, y, s, n, t, up) => scene(x, y, s, () => {
    const D = '#B98F72'; line([[0, 250], [0, 400]], '#ECE6D9', 190); line([[0, 190], [0, 290]], SKIN[2], 128);
    const f = (fx, rot, l) => scene(fx, 60, 1, () => { box(-33, -l, 66, l + 60, 33, SKIN[2], D, 5); line([[-14, -l * 0.5], [14, -l * 0.5]], D, 4); }, 1, rot);
    const k = E.settle(up); if (n === 1) f(-36, -0.04, 230 * k); else { f(-46, -0.16, 226 * k); f(30, 0.14, 232 * k); }
    box(-100, 20, 200, 210, 62, SKIN[2], D, 5); for (let i = n; i < 4; i++) box(-92 + i * 47, 10, 46, 104, 22, SKIN[2], D, 5); line([[-84, 168], [-20, 130], [44, 140]], SKIN[2], 52); line([[-60, 140], [-16, 108], [46, 114]], D, 5);
  }, 1, 0.04 * Math.sin(t * 3 + n * 2));
  add({ id: 'Q5', at: tQ - 0.05, note: 'two hands pop up, one finger and two fingers, on their words; he looks from one to the other and taps his foot through the pause',
    draw(lt, d, t) {
      fillAll(C.desk); const u1 = seg(t, tOneF - 0.12, tOneF + 0.16), u2 = seg(t, tTwoF - 0.12, tTwoF + 0.16), w = t > tTwoF + 0.3, lk = w ? Math.sin((t - tTwoF) * 4.6) : t > tTwoF - 0.1 ? 1 : t > tOneF - 0.1 ? -1 : 0, side = clamp(lk * 3, -1, 1);
      for (const q of [0, 1]) { const on = q ? Math.max(0, side) : Math.max(0, -side); box(60 + q * 490, 440, 470, 880, 30, '#16191D', C.panelEdge, 3); if (u2 > 0.5) { ctx.save(); ctx.globalAlpha = 0.5 * on; box(60 + q * 490, 440, 470, 880, 30, '#23282E', C.amber, 5); ctx.restore(); } }
      hand(295, 850 - 14 * Math.abs(Math.sin(t * 3)), 0.95, 1, t, u1); hand(785, 850 - 14 * Math.abs(Math.sin(t * 3 + 1)), 0.95, 2, t, u2);
      noteTag(295, 525, 'Just get them!', u1); noteTag(785, 525, 'Not over $50!', u2, true);
      kid(540, 1330, 0.92, t, { mood: w ? 'flat' : 'happy', look: [side, -0.8], hop: 10 * Math.abs(Math.sin(t * 7)) * (w ? 0 : 1), shake: 0.5 * side, hands: w ? [[-40, -112], [40, -112]] : [null, null] });
      header('YOUR TURN', 'Which note?', seg(lt, 0.02, 0.22), { size: 92 });
    } });
  const noteTag = (x, y, str, k, two) => { if (k <= 0) return; const a = E.out3(k); scene(x, y, 1, () => { box(-205, -52, 410, 104, 14, PAPER); text(str, 0, 18, { f: two ? FONT.sans(800) : FONT.sans(800), size: 54, align: 'center', color: C.desk }); }, a, two ? 0.02 : -0.02); };
  cue(tOneF, 'pop', { gain: 0.35 }); cue(tTwoF, 'pop', { gain: 0.4 }); for (let i = 0; i < 2; i++) cue(tTwoF + 0.62 + i * 0.42, 'tock', { gain: 0.18 });

  // ---------- 6. NOTE 1: he sprints, but the $50 pair has just gone
  const D6 = 2700, off6 = (t) => { const k = seg(t, tA - 0.1, tBut + 0.02); return D6 * (1 - Math.pow(1 - k, 1.9)); };
  add({ id: 'R6', at: tA - 0.06, note: 'he sprints down the street with note 1; at the stall the last buyer lifts the $50 pair; SOLD; he grabs the $51 pair',
    draw(lt, d, t) {
      sky(); const o = off6(t), x0 = 80 + D6 - o, run = t < tBut + 0.05; for (let i = 0; i < 6; i++) { const x = i * 420 - o * 0.45; box(x + 900, GY - 360 - (i % 3) * 90, 300, 360 + (i % 3) * 90, 6, i % 2 ? '#1B232B' : '#1F2932'); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) if (rnd(i * 9 + r * 3 + c) > 0.45) box(x + 935 + c * 90, GY - 320 + r * 88, 44, 52, 4, '#59513F'); }
      road(o); for (const [x, f] of [[300, 0], [900, 1], [1500, 0], [2050, 1]]) f ? lamp(x - o) : tree(x - o, 260, 96);
      const take = E.inout3(seg(t, tPair - 0.1, tPair + 0.5)), away = E.in3(seg(t, tPair + 0.45, tSold + 0.32)), sold = seg(t, tSold - 0.08, tSold + 0.1), pay = E.inout3(seg(t, tPays - 0.05, tPays + 0.32)), grab = E.inout3(seg(t, tP51 - 0.02, tP51 + 0.3));
      const pop = seg(t, tP51 - 0.14, tP51 + 0.06);
      // the last buyer, behind the counter line: arrives first, lifts the pair, leaves to the right
      stall(x0, t, { fifty: take <= 0 ? 1 : 0, sold, pop51: pop, pop50: seg(t, tPair - 0.12, tPair + 0.06) * (1 - seg(t, tPair + 0.5, tPair + 0.65)), shoes51: grab <= 0 ? 1 : 0 });
      const bx = x0 + 878 + 420 * away, by = GY - 300 * 1.3, px = lerp(x0 + 688, bx - 20, E.in3(take)), py = lerp(972, by - 190, E.out3(take)); person(bx, by, 1.3, who(1), t, { legs: true, walk: away > 0 ? t * 13 : 0, arms: take > 0 ? [[-70, -110], [50, -110]] : [[-66, 60], null], mood: 'open', look: take > 0.5 ? [0.5, -0.6] : [-0.7, 0.4] }); if (take > 0) pair(px, py, 0.8, { rot: -0.05 });
      // him
      const kx = lerp(400, 250, E.cam(seg(t, tFast, tBut + 0.1))), ph = t * 21, glad = t > tP51 + 0.1, hs = run ? [null, [56, -150]] : glad ? [[-50, -300], [52, -300]] : pay > 0 ? [null, [80, -170]] : t > tPair ? [[-60, -150], [60, -150]] : [null, [70, -190]];
      for (let i = 0; i < 5; i++) if (run) { const q = (t * 3.2 + i * 0.21) % 1; line([[kx - 110 - q * 200, GY - 60 - i * 78], [kx - 220 - q * 200, GY - 60 - i * 78]], 'rgba(236,230,217,0.3)', 7); }
      kid(kx, GY, 1.28, t, { run: run ? ph : null, hands: hs, mood: run || glad ? 'open' : 'oh', look: glad ? [0, -0.5] : [0.9, -0.3], hop: glad ? 34 * Math.abs(Math.sin((t - tP51) * 8)) : 0 });
      const hop = glad ? 34 * Math.abs(Math.sin((t - tP51) * 8)) : 0;
      if (run) { const [nx, ny] = held(kx, GY, 1.28, 1, [56, -158]); noteMini(nx + 18, ny, 1, 1.05, 0.1 * Math.sin(ph)); }
      if (pay > 0 && pay < 1) { const bxx = lerp(kx + 100, x0 + 400, pay), byy = lerp(GY - 220, 930, pay) - 120 * Math.sin(pay * Math.PI); scene(bxx, byy, 1, () => { box(-84, -42, 168, 84, 10, '#B9B3A6', '#59616B', 4); text('$51', 0, 18, { f: FONT.mono(700), size: 50, align: 'center', color: C.desk }); }, 1, 0.3 * pay); }
      if (grab > 0) { const sx = lerp(x0 + 400, kx, grab), sy = lerp(972, GY - 392 - hop, grab) - 120 * Math.sin(grab * Math.PI); pair(sx, sy, 0.8); }
      const tt = t < tSold - 0.13 ? ['NOTE 1: JUST GET THEM!', "He's fast", seg(lt, 0.02, 0.2)] : t < tPays - 0.1 ? ['NOTE 1: JUST GET THEM!', 'Just sold!', seg(t, tSold - 0.12, tSold + 0.08)] : ['NOTE 1: JUST GET THEM!', 'He pays $51', 1];
      ctx.save(); text(tt[0], 70, 210, { f: FONT.mono(600), size: 34, color: C.amber, spacing: 1, alpha: Math.max(tt[2], t > tBut ? 1 : 0) }); const ttl = tt[1], r = rise(tt[2], 0, 1); if (ttl.includes('$')) { text('He pays', 70, 312, { f: FONT.serif(900), size: 100 }); text('$51', 70 + measure('He pays ', FONT.serif(900), 100) + 8, 312, { f: FONT.mono(700), size: 104, color: C.amber, alpha: seg(t, tP51 - 0.12, tP51 + 0.05) }); } else text(ttl, 70, 312 + r.dy, { f: FONT.serif(900), size: 100, alpha: r.a }); ctx.restore();
    } });
  cue(tA, 'zip', { gain: 0.3 }); cue(tPair, 'pop', { gain: 0.25 }); cue(tSold, 'slam', { gain: 0.35 }); cue(tPays + 0.02, 'slide', { dur: 0.3, gain: 0.25 }); cue(tP51 + 0.02, 'pop', { gain: 0.4 });

  // ---------- 7-9. THE SAME ERRAND ON A CHART
  const { candles } = buildCandles({ start: 49.35, seed: 4, legs: [{ to: 50.15, n: 4, wick: 0.5 }, { to: 49.72, n: 2 }, { o: 49.78, h: 50.06, l: 49.7, c: 50.0 },
    { o: 50.0, h: 50.38, l: 49.97, c: 50.32 }, { o: 50.32, h: 50.72, l: 50.28, c: 50.66 }, { o: 50.66, h: 51.04, l: 50.6, c: 51.0 },
    { o: 51.0, h: 51.36, l: 50.9, c: 51.26 }, { o: 51.26, h: 51.34, l: 50.82, c: 50.9 }, { o: 50.9, h: 50.98, l: 50.5, c: 50.62 }, { o: 50.62, h: 51.1, l: 50.56, c: 51.02 },
    { o: 51.02, h: 51.5, l: 50.96, c: 51.42 }, { o: 51.42, h: 51.62, l: 51.26, c: 51.54 }, { o: 51.54, h: 52.06, l: 51.5, c: 51.98 }, { o: 51.98, h: 52.5, l: 51.92, c: 52.4 }] });
  const ch = makeChart(candles, BOX, { decimals: 2, axisW: 170 });
  const vA = { i0: -0.7, i1: 15.6, lo: 49.0, hi: 52.0 }, vB = { i0: 5.95, i1: 18.6, lo: 49.1, hi: 52.1 }, vC = { i0: 7, i1: 20, lo: 49.1, hi: 52.9 };
  add({ id: 'M7', at: tM - 0.05, note: 'hypothetical chart: you tap buy when the screen says $50; price climbs while he is on the way; on "fast" he sprints to the new price and pays $51',
    draw(lt, d, t) {
      fillAll(C.desk); const rev = 7 + 3 * E.inout3(seg(t, tM + 0.35, tF2 + 0.15)); ch.draw({ view: vA, reveal: rev });
      ch.level(50, seg(t, tM - 0.05, tM + 0.35), { label: '', from: 6, color: C.ink, alpha: 0.75 });
      const y50 = ch.Y(50), y51 = ch.Y(51), x0 = ch.X(6), x1 = ch.X(9) , k = E.inout3(seg(t, tF2 - 0.02, tF2 + 0.42)), jump = 150 * Math.sin(k * Math.PI);
      chip('Your screen: $50', ch.X(6) + 30, y50 + 52, { f: FONT.sans(800), size: 42, bg: C.ink, alpha: seg(lt, 0.2, 0.4) });
      const kx = lerp(x0 - 8, x1, k), ky = lerp(ch.Y(50.06), ch.Y(51.04), k) - jump * 0.6; kid(kx, ky, 0.72, t, { run: k < 1 ? t * 22 : null, hands: [null, k < 1 ? [52, -160] : [58, -230]], mood: k < 1 ? 'open' : 'oh', look: [k < 1 ? 0.8 : -0.2, k < 1 ? -0.5 : 0.8] }); const [nx, ny] = held(kx, ky, 0.72, 1, k < 1 ? [52, -166] : [58, -236]); noteMini(nx + 30, ny - 4, 1, 0.64, 0.12);
      if (k > 0.05 && k < 1) for (let i = 0; i < 3; i++) line([[kx - 60 - i * 10, ky - 40 - i * 45], [kx - 150 - i * 12, ky - 10 - i * 45]], 'rgba(236,230,217,0.35)', 6);
      const p = seg(t, tNoP - 0.05, tNoP + 0.15); if (p > 0) { circ(x1, y51, 13 * p, C.amber); line([[x1 + 16, y51 + 10], [x1 + 60, y51 + 54]], C.amber, 5); chip('You pay $51', x1 + 30, y51 + 84, { f: FONT.sans(800), size: 46, pad: 12, alpha: p }); }
      const h2 = t > tF2 - 0.1, h1 = t > tMk - 0.12; header(h1 ? 'NOTE 1 = MARKET ORDER' : 'NOW BUY A STOCK', h2 ? 'No price promise' : h1 ? 'Market order' : 'You tap buy', h2 ? seg(t, tF2 - 0.1, tF2 + 0.12) : h1 ? seg(t, tMk - 0.12, tMk + 0.08) : seg(lt, 0.02, 0.2), { size: 92, maxW: 640 });
    } });
  cue(tMk - 0.1, 'tock', { gain: 0.3 }); cue(tF2, 'zip', { gain: 0.35 }); cue(tNoP, 'pop', { gain: 0.35 });

  add({ id: 'L8', at: tL - 0.06, note: 'back at the stall with note 2: the $50 pair is sold, he says no to $51',
    draw(lt, d, t) {
      sky(); road(0); stall(80, t, { fifty: 0, sold: 1, pop51: bell(t, tL + 0.25, 1.2) }); const no = t > tL + 0.5, sh = no ? Math.sin((t - tL - 0.5) * 15) * Math.exp(-(t - tL - 0.5) * 1.1) : 0, inn = E.out3(seg(lt, 0, 0.35)), kx = lerp(-80, 250, inn);
      kid(kx, GY, 1.28, t, { run: inn < 0.98 ? t * 20 : null, hands: [null, [66, -232]], mood: no ? 'flat' : 'happy', look: no ? [0.5, 0] : [0.9, -0.2], shake: sh }); const [nx, ny] = held(kx, GY, 1.28, 1, [66, -240]); noteMini(nx + 50, ny + 2, 2, 1.05, 0.14);
      say(330, 650, 'Too much!', 265, 770, seg(t, tL + 0.5, tL + 0.68), { size: 60 });
      text('NOTE 2: NOT OVER $50!', 70, 210, { f: FONT.mono(600), size: 34, color: C.amber, spacing: 1 }); const r = rise(seg(t, tLim - 0.12, tLim + 0.1), 0, 1); text('Limit order', 70, 312 + r.dy, { f: FONT.serif(900), size: 100, alpha: r.a });
    } });
  cue(tL + 0.5, 'tock', { gain: 0.35 }); cue(tLim, 'pop', { gain: 0.25 });

  // the limit line: he stands on it and never goes above
  add({ id: 'X9', at: tYou - 0.07, note: 'same chart: amber limit line at $50 with him on it; above = no, at or below = yes; then price climbs away and he waits',
    draw(lt, d, t) {
      fillAll(C.desk); const cl = E.cam(seg(t, tB - 0.1, tNob + 0.55)), climb = E.inout3(seg(t, tB, tHe - 0.15)), rev = 10 + 4 * E.inout3(seg(lt, 0.1, tB - tYou)) + 4 * climb; ch.draw({ view: ch.mix(vB, vC, cl), reveal: rev });
      const y = ch.Y(50), ix = ch.inner.x, iw = ch.inner.w, kL = seg(lt, 0.02, 0.4), up = seg(t, tMo - 0.12, tMo + 0.1) * (1 - 0.0 * cl), dn = seg(t, tLim2 - 0.2, tLim2);
      ctx.save(); ch.clip(); ctx.globalAlpha = 0.9 * E.out3(kL); ctx.fillStyle = C.amberDim; ctx.fillRect(ix - 20, y, iw + 30, 2000); ctx.restore(); ch.level(50, kL, { label: '', color: C.amber, dash: false });
      chip('Your limit: $50', ix + 64, y + 56, { f: FONT.sans(800), size: 48, alpha: seg(lt, 0.2, 0.4) });
      text('$50 or less: yes', ix + 66, y + 136, { f: FONT.sans(800), size: 44, color: C.ink, alpha: dn * (1 - seg(t, tB - 0.1, tB + 0.1)) });
      const wx = BOX.x + 34; text('More than $50: no', wx, BOX.y + 116, { f: FONT.sans(800), size: 46, color: C.ink, alpha: up * (1 - seg(t, tB - 0.1, tB + 0.15)) });
      const kx = lerp(ch.X(16.6), ch.X(17.2), cl), bored = t > tNob; kid(kx, y - 4, 0.72, t, { dir: -1, hands: bored ? [null, null] : [null, [66, -178]], mood: bored ? 'worry' : 'flat', look: [-0.5, bored ? -1 : -0.4], rot: bored ? 0.1 : 0, shake: bored ? 0 : 0.6 * Math.sin(t * 14) * bell(t, tNever - 0.05, 0.9) }); if (!bored) { const [nx, ny] = held(kx, y - 4, 0.72, -1, [66, -186]); noteMini(nx - 30, ny - 2, 2, 0.64, -0.12); } else noteMini(kx + 46, y - 74, 2, 0.6, 0.1);
      const nb = seg(t, tNob - 0.05, tNob + 0.2); text('Nobody sells at $50', ix + 66, y + 136, { f: FONT.sans(800), size: 46, color: C.ink, alpha: nb });
      const h2 = t > tB - 0.05; header('NOTE 2 = LIMIT ORDER', h2 ? 'So he waits…' : 'Never above $50', h2 ? seg(t, tB - 0.05, tB + 0.2) : seg(lt, 0.05, 0.28), { size: 92, maxW: 640 });
    } });
  cue(tYou, 'slide', { dur: 0.4, gain: 0.25 }); cue(tMo, 'tock', { gain: 0.3 }); cue(tLim2, 'pop', { gain: 0.25 });

  // ---------- 10. HOME with nothing
  add({ id: 'E10', at: tHe - 0.06, note: 'same hallway: he is back; pockets inside out and a moth flies out on "nothing"; your toe is still cold',
    draw(lt, d, t) {
      hall(t, 1, { glow: 0 }); const inn = E.out3(seg(lt, 0, 0.42)), emp = E.out3(seg(t, tNoth - 0.1, tNoth + 0.12)), kx = lerp(860, 660, inn);
      meSocks(285, 1.62, t, { arms: emp > 0 ? [null, null] : [null, null], mood: emp > 0.5 ? 'worry' : 'open', look: [0.9, 0.5] });
      kid(kx, GY, KS, t, { dir: -1, run: inn < 0.95 ? t * 15 : null, hands: emp > 0 ? [lrp([-62, -92], [-112, -140], emp), lrp([62, -92], [112, -140], emp)] : [null, null], mood: 'worry', look: [-0.6, emp > 0.5 ? -0.3 : 0.6], pockets: emp });
      if (emp > 0) { const q = t - tNoth, mx = kx + 120 + q * 110 + 34 * Math.sin(q * 11), my = GY - 170 - q * 1150 - 22 * Math.sin(q * 15), f = 0.35 + 0.65 * Math.abs(Math.sin(q * 34)); ctx.save(); for (const s of [-1, 1]) { ctx.fillStyle = C.ink; ctx.beginPath(); ctx.ellipse(mx + s * 30 * f, my - 6, 30 * f, 34, s * 0.4, 0, TAU); ctx.fill(); circ(mx + s * 32 * f, my - 8, 8 * f, '#8A8F96'); } ell(mx, my, 8, 30, '#8A8F96'); ctx.restore(); }
      text('Hypothetical example', 70, 300, { f: FONT.sans(700), size: 30, color: C.muted });
    } });
  const lrp = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  cue(tNoth, 'pop', { gain: 0.35 });

  // ---------- 11. TWO SWITCHES: turn one on, the other flips off
  const FL = [[tCf - 0.02, 0, 1], [tCy + 0.02, 1, 1], [tCy + 0.16, 0, 0], [tCp + 0.34, 0, 1], [tCp + 0.46, 1, 0]];
  const state = (i, t) => { let v = 0; for (const [a, w, to] of FL) if (w === i && t > a) v = lerp(v, to, E.out3(seg(t, a, a + 0.14))); return v; };
  add({ id: 'T11', at: tC - 0.06, note: 'two big switches, Fast and Your price; he jumps on one and the other flips off, again and again',
    draw(lt, d, t) {
      fillAll(C.desk); const Y = [720, 1120], kAt = [[tC - 1, 540, 0.0], [tCf, 0, 0], [tCy + 0.02, 1, 0], [tCp + 0.34, 0, 0]];
      ['Fast', 'Your price'].forEach((s, i) => { const v = state(i, t), y = Y[i]; box(70, y - 165, 940, 350, 40, '#16191D', v > 0.5 ? C.amber : C.panelEdge, 5); text(s, 122, y + 40, { f: FONT.serif(900), size: s.length > 5 ? 88 : 124, color: v > 0.5 ? C.ink : C.muted });
        box(640, y - 72, 320, 164, 82, v > 0.5 ? C.amber : '#2A3139'); circ(lerp(722, 878, v), y + 10, 66, C.ink); });
      const st = t < tCf - 0.22 ? null : t < tCy - 0.2 ? 0 : t < tCp + 0.12 ? 1 : 0; let kx = 800, ky; const j = (a, y0, y1) => { const k = seg(t, a - 0.22, a + 0.02); return [lerp(y0, y1, k) - 150 * Math.sin(k * Math.PI), k]; }, top = (i) => Y[i] - 60;
      let r; if (st === null) { ky = 555; } else if (st === 0 && t < tCy) { r = j(tCf, 555, top(0)); ky = r[0]; } else if (st === 1) { r = j(tCy + 0.02, top(0), top(1)); ky = r[0]; } else { r = j(tCp + 0.34, top(1), top(0)); ky = r[0]; }
      const tired = t > tCp + 0.5; kid(kx, ky, 0.72, t, { mood: st === null ? 'happy' : tired ? 'worry' : st === 1 ? 'oh' : 'open', look: [-0.4, st === 1 ? -0.9 : 0.9], hands: r && r[1] < 1 ? [[-80, -190], [80, -190]] : [null, null] });
      header('HERE IS THE CATCH', "Can't always get both", seg(lt, 0.02, 0.25), { size: 84, maxW: 940, y: 190 });
    }, noBubble: true });
  FL.forEach(([a, i, to]) => cue(a, to ? 'tock' : 'pop', { gain: to ? 0.45 : 0.25 }));

  // ---------- 12. WHICH ARE YOU?
  add({ id: 'Y12', at: tE - 0.1, trans: 'wipe', note: 'teacher steps forward; note 1 "Fast" and note 2 "Picky" lift on their words; he waits between them',
    draw(lt, d, t) {
      fillAll(C.desk); text('Which one are you?', 540, 270, { f: FONT.serif(900), size: 98, align: 'center', alpha: seg(lt, 0.05, 0.3) });
      [['Fast', tEf, 272, 1, -0.04], ['Picky', tEp, 808, 2, 0.04]].forEach(([s, a, x, n, ro]) => { const k = E.settle(seg(t, a - 0.12, a + 0.14)), up = 26 * k; scene(x, 1020 - up, 0.95 + 0.05 * k, () => { box(-196, -130, 408, 300, 14, 'rgba(0,0,0,0.4)'); box(-204, -142, 408, 300, 14, PAPER); box(-60, -160, 120, 40, 4, '#B9B3A6'); badge(0, -56, n, 46); text(s, 0, 98, { f: FONT.serif(900, true), size: 110, align: 'center', color: C.desk }); }, seg(lt, 0.1, 0.35), ro); });
      const w = t > tEp + 0.35 ? Math.sin((t - tEp) * 7) : t > tEp - 0.1 ? 1 : t > tEf - 0.1 ? -1 : 0; kid(540, 1330, 0.72, t, { mood: 'happy', look: [clamp(w * 2, -1, 1), -0.8], shake: 0.4 * clamp(w * 2, -1, 1), hop: 14 * bell(t, tEf, 0.25) + 14 * bell(t, tEp, 0.25), a: seg(lt, 0.1, 0.35) });
    } });
  cue(tEf, 'pop', { gain: 0.35 }); cue(tEp, 'pop', { gain: 0.35 });

  for (const s of shots) if (['H1', 'N2', 'S3', 'R6', 'L8', 'E10'].includes(s.id)) s.noBubble = true;
  const bubble = [{ t: tN1 - 0.06, ...BUB, look: 'chart', side: -1, enter: true }, { t: tQ, ...BUB, look: 'cam', dur: 0.3 }, { t: tM + 0.3, ...BUB, look: 'chart', side: -1, dur: 0.3 }, { t: tNoP, ...BUB, look: 'cam', dur: 0.3 }, { t: tYou + 0.3, ...BUB, look: 'chart', side: -1, dur: 0.3 }, { t: tC, ...BUB_CENTER, y: 580, look: 'cam', alpha: 0, dur: 0.2 }, { t: tE + 0.42, ...BUB_CENTER, y: 580, look: 'cam', alpha: 1, dur: 0.28 }];
  return { shots, cues, bubble };
}
