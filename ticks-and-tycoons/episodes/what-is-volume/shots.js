// tt-0011 "Two shops, same price. Why is one empty?": volume = how many were sold.
// Two juice shops share one price. Their sold cups pile up in two blocks; the blocks turn into the volume bars under a chart.
// Green/red = price direction only, so the volume bars are blue.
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


// ---------------------------------------------------------------- cups, tags, shops
const ORANGE = '#D9A25E', TAGK = '#24201A';
/** paper cup with a blue band, lid and straw. origin = middle of the base, 100 tall */
function cup(x, y, s, { straw = true, rot = 0, a = 1, band = C.cool } = {}) {
  scene(x, y, s, () => {
    if (straw) line([[6, -96], [16, -136], [36, -142]], '#59616B', 8);
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.moveTo(-36, -90); ctx.lineTo(36, -90); ctx.lineTo(27, 0); ctx.lineTo(-27, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = band; ctx.beginPath(); ctx.moveTo(-34, -66); ctx.lineTo(34, -66); ctx.lineTo(30, -30); ctx.lineTo(-30, -30); ctx.closePath(); ctx.fill();
    box(-41, -102, 82, 16, 7, '#B9B3A6');
  }, a, rot);
}
/** simple cup for the sold pile: fills a cell cw x ch. x,y = bottom middle */
function pileCup(x, y, cw, chh) {
  const w = cw * 0.86, h = chh * 0.9; ctx.fillStyle = C.ink; ctx.beginPath(); ctx.moveTo(x - w / 2, y - h); ctx.lineTo(x + w / 2, y - h); ctx.lineTo(x + w * 0.36, y); ctx.lineTo(x - w * 0.36, y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.cool; ctx.beginPath(); ctx.moveTo(x - w * 0.46, y - h * 0.72); ctx.lineTo(x + w * 0.46, y - h * 0.72); ctx.lineTo(x + w * 0.4, y - h * 0.3); ctx.lineTo(x - w * 0.4, y - h * 0.3); ctx.closePath(); ctx.fill();
}
/** price tag on a string from (x,y) */
function tag(x, y, s, { rot = 0, glow = 0, a = 1 } = {}) {
  scene(x, y, s, () => { line([[0, -60], [0, 16]], C.muted, 6); ctx.fillStyle = glow > 0.5 ? C.amber : C.ink; ctx.beginPath(); ctx.moveTo(-46, 4); ctx.lineTo(46, 4); ctx.lineTo(94, 48); ctx.lineTo(94, 168); ctx.lineTo(-94, 168); ctx.lineTo(-94, 48); ctx.closePath(); ctx.fill(); circ(0, 26, 10, C.desk); text('$5', 0, 142, { f: FONT.mono(700), size: 104, align: 'center', color: TAGK }); }, a, rot);
}
/** a customer seen from behind */
function back(x, y, s, P, { arm = 0, rot = 0 } = {}) {
  scene(x, y, s, () => {
    if (arm) { line([[62, 70], [92, -20], [72, -120 - 18 * arm]], 'rgba(15,17,19,0.4)', 42); line([[92, -20], [72, -120 - 18 * arm]], P.skin, 26); circ(72, -126 - 18 * arm, 20, P.skin); line([[62, 70], [92, -20]], P.shirt, 38); }
    ctx.fillStyle = P.shirt; ctx.beginPath(); ctx.moveTo(-84, 300); ctx.lineTo(-84, 74); ctx.quadraticCurveTo(-80, 30, 0, 22); ctx.quadraticCurveTo(80, 30, 84, 74); ctx.lineTo(84, 300); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.skin; ctx.fillRect(-18, -16, 36, 46); ell(-49, -56, 8, 14, P.skin); ell(49, -56, 8, 14, P.skin); ell(0, -64, 52, 64, P.hair); if (P.style === 1) box(-56, -80, 112, 120, 40, P.hair); if (P.style === 3) circ(0, -136, 26, P.hair);
  }, 1, rot);
}
const fly = (x, y, t) => { const f = Math.sin(t * 60) * 6; ell(x, y, 9, 6, C.ink); ell(x - 5, y - 8 - f * 0.4, 9, 5, 'rgba(236,230,217,0.55)'); ell(x + 6, y - 8 + f * 0.4, 9, 5, 'rgba(236,230,217,0.55)'); };
const SELL_A = { skin: SKIN[0], hair: HAIR[1], style: 3, shirt: '#59616B', seed: 4 }, SELL_B = { skin: SKIN[3], hair: HAIR[0], style: 2, shirt: '#59616B', seed: 7 };
/** one juice shop, 1080 wide and 570 tall, top at y. busy = packed. glow lights the tag */
function shop(y, t, busy, { glow = 0, hop = 0, seller = {}, crowd = 1, flyOn = 1 } = {}) {
  ctx.save(); ctx.translate(0, y);
  ctx.fillStyle = busy ? '#222C36' : '#191E24'; ctx.fillRect(0, -400, W, 1900);
  for (let r = 0; r < 14; r++) for (let i = 0; i < 8; i++) box(i * 160 + (r % 2 ? -80 : 0) + 4, -160 + r * 54, 152, 46, 5, busy ? '#26313C' : '#1C2229');
  box(110, 128, 860, 300, 14, '#59616B'); box(126, 144, 828, 284, 8, busy ? '#4B4232' : '#14181C');
  if (busy) { ctx.save(); ctx.globalAlpha *= 0.5; ell(540, 180, 380, 120, '#7A6440'); ctx.restore(); }
  for (let i = 0; i < 4; i++) { box(156 + i * 62, 230, 44, 62, 8, busy ? '#6B5A3C' : '#22282F'); circ(178 + i * 62, 216, 21, busy ? ORANGE : '#4A4236'); } box(146, 290, 260, 12, 3, busy ? '#7A624A' : '#2A3038');   // shelf with jars + oranges
  // sign: an orange slice + JUICE, the same on both shops
  box(250, 20, 470, 104, 26, busy ? C.ink : '#8A8F96'); circ(318, 72, 38, ORANGE); circ(318, 72, 30, '#F0D9AE'); for (let i = 0; i < 6; i++) line([[318, 72], [318 + 28 * Math.cos(i * TAU / 6), 72 + 28 * Math.sin(i * TAU / 6)]], ORANGE, 4); text('JUICE', 380, 102, { f: FONT.sans(900), size: 84, color: C.desk });
  // seller
  const sx = 540, bob = busy ? Math.sin(t * 11) * 7 : Math.sin(t * 1.6) * 3;
  ctx.save(); ctx.beginPath(); ctx.rect(126, 100, 828, 328); ctx.clip();
  if (busy) person(sx + 14 * Math.sin(t * 5), 322 + bob, 0.92, SELL_A, t, { torso: true, mood: 'open', look: [Math.sin(t * 5), 0.5], arms: [[-120, 40 + 46 * Math.sin(t * 11)], [120, 40 - 46 * Math.sin(t * 11)]], ...seller });
  else person(sx, 352 + bob, 0.92, SELL_B, t, { torso: true, mood: 'worry', look: [Math.sin(t * 1.3) * 0.9, 0.2], arms: [[-44, -14], [44, -14]], ...seller });
  ctx.restore();
  box(84, 424, 912, 40, 10, busy ? '#8A6F52' : '#5C4A38'); box(104, 464, 872, 700, 4, busy ? '#5C4A38' : '#3B3129'); for (let i = 1; i < 6; i++) line([[104 + i * 145, 470], [104 + i * 145, 1160]], busy ? '#4B3C2D' : '#30271F', 5);
  tag(838, 178, 0.98, { rot: 0.06 * Math.sin(t * 2.4 + 1), glow });
  if (busy) {
    for (let i = 0; i < 3; i++) { const p = (t * 1.5 + i / 3) % 1, fx = lerp(440, 250 + i * 130, p), fy = 400 - Math.sin(p * Math.PI) * 150 + p * 20; cup(fx, fy, 0.62, { rot: (p - 0.5) * 0.5 }); }
    const xs = [60, 214, 372, 540, 706, 866, 1020], n = Math.round(xs.length * crowd);
    xs.slice(0, n).forEach((x, i) => { const h = Math.abs(Math.sin(t * 6.4 + i * 1.7)) * (14 + 34 * hop); if (i % 3 === 1) { const px = x, py = 462 - h * 0.6 + (i % 2) * 22; person(px, py, 0.78, who(i + 1, i % 2 ? 'b' : 's'), t, { torso: true, mood: 'happy', look: [0.2, 0.3], arms: [null, [60, -2]] }); cup(px + 46, py + 34, 0.62); } else back(x, 458 - h + (i % 2) * 26, 0.78, who(i + 2, i % 2 ? 's' : 'b'), { arm: i % 2 ? 1 + Math.sin(t * 8 + i) : 0.6 }); });
  } else {
    if (flyOn) { cup(266, 426, 0.62); cup(330, 426, 0.62); }
    if (flyOn) fly(700 + 60 * Math.sin(t * 2.1), 350 + 36 * Math.sin(t * 5.3), t);
    line([[60, 560], [60, 610]], '#3A434D', 10);
  }
  ctx.restore();
}
/** both shops, one above the other */
function split(t, o = {}) {
  shop(790, t, false, o.b || {}); ctx.save(); ctx.beginPath(); ctx.rect(0, -400, W, 1170); ctx.clip(); shop(200, t, true, o.a || {}); ctx.restore();
  ctx.fillStyle = C.desk; ctx.fillRect(0, 764, W, 20);
}

// ---------------------------------------------------------------- the pile of sold cups: 5 across, so the block is a true bar (90 cups = 18 rows)
const CW = 60, RH = 43, BY = 1290, AX = 120, BX = 630;
const pile = (x0, n) => { for (let i = 0; i < n; i++) pileCup(x0 + (i % 5 + 0.5) * CW, BY - Math.floor(i / 5) * RH, CW, RH); };
const floor = () => { box(70, BY, 940, 12, 5, '#48525E'); };

// ---------------------------------------------------------------- volume chart (one panel: price above, volume below)
const PB = { x: 50, y: 430, w: 980, h: 600 }, VB = 1290, VH = 232;
const VOL = [34, 46, 28, 40, 55, 90, 60, 42, 48, 30, 38, 12, 34, 52, 44], TALL = 5, SHORT = 11;
const D1 = buildCandles({ start: 50, seed: 4, legs: [{ to: 52, n: 3 }, { to: 51, n: 2 }, { o: 51.1, l: 50.9, h: 54.3, c: 54 }, { to: 52.8, n: 3 }, { to: 55.6, n: 3 }, { to: 54.6, n: 1 }, { to: 57, n: 2 }] }).candles;
const CH = makeChart(D1, PB); const V1 = CH.fit(0, D1.length - 1, 0.1, { right: 0.6 });
const barH = (v, hmax = VH) => hmax * v / 90;
/** volume bars under chart c. k(i) = growth 0..1, col(i) = color */
function bars(c, vol, base, hmax, k = () => 1, col = () => C.cool, a = () => 1) { const bw = c.slot() * 0.68; vol.forEach((v, i) => { const h = barH(v, hmax) * clamp(k(i)); if (h < 1) return; ctx.save(); ctx.globalAlpha *= a(i); ctx.fillStyle = col(i); rr(c.X(i) - bw / 2, base - h, bw, h, Math.min(7, h / 2)); ctx.fill(); ctx.restore(); }); }
const volPanel = () => { box(50, 430, 980, 890, 28, C.panel, C.panelEdge, 2); line([[76, 1030], [1004, 1030]], C.panelEdge, 3); };
/** price tile = one share */
const share = (x, y, s, { rot = 0, a = 1, lab = true } = {}) => scene(x, y, s, () => { box(-60, -60, 120, 120, 16, C.amber); box(-48, -48, 96, 96, 10, null, 'rgba(15,17,19,0.35)', 4); if (lab) text('1', 0, 28, { f: FONT.mono(700), size: 80, align: 'center', color: C.desk }); }, a, rot);

export function buildShots() {
  const shots = [], cues = [], add = (s) => shots.push(s), cue = (t, type, o = {}) => cues.push({ t, type, ...o });
  const nth = (word, ln, n) => T.words.filter((w) => w.line === ln && w.w.toLowerCase().replace(/[^a-z0-9']/g, '') === word)[n].s;
  const tSame = Wd('same', 0), tWhy = Wd('why', 0), tPack = Wd('packed', 0), tEmp = Wd('empty', 0), tQ = L(1), tPoint = Wd('point', 1), tPick = Wd('pick', 1);
  const tBoth = L(2), tFive = Wd('5', 2), tSo = Wd('so', 2), tCups = Wd('cups', 2), t90 = L(3), tHere = Wd('here', 3), t3 = Wd('3', 3), tThere = Wd('there', 3);
  const tSt = L(4), tIts = Wd("it's", 4), tVol = Wd('volume', 4), tSh = L(5), tTiny = Wd('tiny', 5), tComp = Wd('company', 5), tV2 = Wd('volume', 5), tDay = Wd('day', 5);
  const tSee = L(6), tBars = Wd('bars', 6), tTall = Wd('tall', 6), tBusy = Wd('busy', 6), tShort = Wd('short', 6), tQuiet = Wd('quiet', 6);
  const tOn = L(7), tEasy = Wd('easier', 7), tBuyer = Wd('buyer', 7), tDoes = L(8), tNext = Wd('next', 8), tNo = Wd('no', 8), tCr = Wd('crowds', 8), tFalls = Wd('falls', 8);
  const tPr = L(9), tMuch = Wd('much', 9), tV3 = Wd('volume', 9), tMany = Wd('many', 9), tBe = L(10), tDid = Wd('did', 10), tBz = Wd('busy', 10);

  // ---------- 1. HOOK
  add({ id: 'H1', at: 0, note: 'two juice shops stacked: top packed and hopping, bottom empty with a fly; "$5" tags light up on "same price" and a pen line joins them',
    draw(lt, d, t) {
      const g = t > tSame - 0.1 && t < tWhy - 0.05 ? 1 : 0, hop = bell(t, tPack - 0.1, 0.6);
      const z = 1 + 0.05 * E.cam(seg(t, tEmp - 0.5, tEmp + 0.6));
      ctx.save(); ctx.translate(540, 1100); ctx.scale(z, z); ctx.translate(-540, -1100); split(t, { a: { glow: g, hop }, b: { glow: g, seller: t > tEmp - 0.05 ? { mood: 'worry', look: [0, 0.9] } : {} } });
      penStroke([[944, 480], [1000, 560], [1006, 780], [1000, 960], [944, 1050]], E.pen(seg(t, tSame - 0.05, tSame + 0.5)) * (t < tWhy ? 1 : 0), C.amber, 10, 6);
      ctx.restore();
    } });
  cue(0.02, 'pop', { gain: 0.25 }); cue(tSame, 'tock', { gain: 0.3 }); cue(tPack, 'pop', { gain: 0.3 });

  // ---------- 2. POINT: both sellers look at you; the timer bar between them runs down
  add({ id: 'P2', at: tQ - 0.06, note: 'close on both sellers: hands grab cups from the busy one, the lonely one holds a "Pick me?" sign; a timer bar runs down between them while you point',
    draw(lt, d, t) {
      const inn = E.out3(seg(lt, 0, 0.35));
      ctx.fillStyle = '#191E24'; ctx.fillRect(0, 780, W, 1200); ctx.fillStyle = '#14181C'; ctx.fillRect(60, 800, 960, 560); ctx.fillStyle = '#4B4232'; ctx.fillRect(0, 0, W, 770); ctx.save(); ctx.globalAlpha = 0.5; ell(540, 320, 480, 260, '#7A6440'); ctx.restore();
      // lonely seller
      const up = E.out3(seg(t, tPoint - 0.1, tPoint + 0.3)), hop = Math.abs(Math.sin((t - tPoint) * 6)) * 20 * seg(t, tPoint, tPoint + 0.3);
      person(330, 1140 + (1 - inn) * 60 - hop, 1.45, SELL_B, t, { torso: true, mood: t > tPick ? 'open' : 'happy', look: [0.2, 0], arms: [null, [150, -36 * up + 60 * (1 - up)]] });
      scene(744, 1090 - hop * 0.8 + (1 - up) * 160, 1, () => { box(-12, 90, 24, 190, 6, '#7A624A'); box(-212, -92, 424, 190, 18, C.ink); text('Pick me?', 0, 28, { f: FONT.serif(900, true), size: 84, align: 'center', color: C.desk }); }, up, 0.04 * Math.sin(t * 7));
      box(0, 1330, W, 700, 0, '#3B3129'); box(0, 1318, W, 32, 0, '#5C4A38');
      // busy seller
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 764); ctx.clip();
      person(540 + 20 * Math.sin(t * 5.5), 500 + 10 * Math.sin(t * 12) - (1 - inn) * 50, 1.45, SELL_A, t, { torso: true, mood: 'open', look: [Math.sin(t * 5.5), 0.3], arms: [[-128, 30 + 40 * Math.sin(t * 12)], [128, 30 - 40 * Math.sin(t * 12)]] });
      box(0, 712, W, 70, 0, '#8A6F52'); for (let i = 0; i < 5; i++) cup(150 + i * 195, 716, 0.9);
      [[40, 480, 0], [1040, 440, 1], [70, 640, 2], [1010, 620, 3], [900, 300, 4]].forEach(([hx, hy, i]) => { const q = hx < 540 ? 1 : -1, r = 120 + 46 * Math.sin(t * 7 + i * 2), P = who(i + 1, i % 2 ? 's' : 'b'), ex = hx + q * r, ox = q > 0 ? -80 : 1160; line([[ox, hy + 60], [lerp(ox, ex, 0.62), lerp(hy + 60, hy, 0.62)]], P.shirt, 66); line([[lerp(ox, ex, 0.62), lerp(hy + 60, hy, 0.62)], [ex, hy]], P.skin, 44); circ(ex, hy, 32, P.skin); cup(ex + q * 14, hy + 30, 0.86, { rot: q * 0.1 * Math.sin(t * 7 + i) }); });
      ctx.restore();
      // timer bar
      box(0, 752, W, 60, 0, C.desk); const k = 1 - seg(t, tPoint + 0.1, tBoth - 0.12); box(70, 770, 940, 24, 12, '#2A3139'); if (k > 0.01) box(70, 770, 940 * k, 24, 12, C.amber);
    } });
  [0, 1, 2].forEach((i) => cue(tPick + 0.35 + i * 0.4, 'tock', { gain: 0.2 }));

  // ---------- 3. SAME TAG, so count cups: tags swing away, cups rain into two piles
  add({ id: 'C3', at: tBoth - 0.08, note: 'two identical $5 tags with "="; they lift out and cups start to drop; 90 cups build a block 5 wide, then only 3 on the right',
    draw(lt, d, t) {
      fillAll(C.desk); const out = E.in3(seg(t, tSo - 0.22, tSo + 0.12)), sw = Math.exp(-lt * 2.2) * 0.35 * Math.cos(lt * 7);
      if (out < 1) { const y = 520 - 1100 * out, gl = t > tFive - 0.08 ? 1 : 0; tag(280, y, 2.1, { rot: sw, glow: gl }); tag(800, y, 2.1, { rot: -sw, glow: gl }); text('=', 540, y + 280, { f: FONT.mono(700), size: 150, align: 'center', color: C.amber, alpha: E.out3(seg(t, tFive - 0.05, tFive + 0.15)) }); }
      const on = E.out3(seg(t, tSo - 0.1, tSo + 0.12)); if (on <= 0) return;
      ctx.save(); ctx.globalAlpha *= on; floor(); ctx.restore();
      hypo(540, 1346 - 0, 'center');
      const n = Math.round(90 * Math.pow(seg(t, tSo + 0.05, tHere + 0.05), 2.1)), m = t > t3 - 0.1 ? Math.min(3, 1 + Math.floor((t - t3 + 0.1) / 0.17)) : 0;
      const dimA = t > t3 - 0.1 ? 0.45 : 1; ctx.save(); ctx.globalAlpha *= dimA; pile(AX, n);
      if (n < 90 && t > tSo) for (let i = 0; i < 4; i++) { const p = (t * 3 + i / 4) % 1, top = BY - Math.floor(n / 5) * RH; pileCup(AX + (((i * 2 + Math.floor(t * 3 + i / 4)) % 5) + 0.5) * CW, lerp(220, top, p * p), CW, RH); }
      ctx.restore(); pile(BX, m);
      const num = (v, x, y, k, hot) => { if (k <= 0) return; scene(x, y, lerp(1.2, 1, E.out3(clamp(k))), () => text(String(v), 0, 0, { f: FONT.mono(700), size: 210, align: 'center', color: hot ? C.amber : C.ink }), clamp(k)); };
      num(n, 610, 620, n > 0 ? 1 : 0, t > t90 - 0.1 && t < t3 - 0.1);
      if (m) { num(m, 780, 1150, seg(t, t3 - 0.12, t3 + 0.05), true); text('sold', 780, 1215, { f: FONT.sans(800), size: 54, align: 'center', color: C.muted, alpha: seg(t, t3, t3 + 0.3) }); }
      text('sold', 610, 685, { f: FONT.sans(800), size: 54, align: 'center', color: C.muted, alpha: seg(t, t90, t90 + 0.3) * dimA });
      if (t > t3 - 0.1) { const f = t - t3; fly(800 + 90 * Math.sin(f * 3), 930 + 40 * Math.sin(f * 6.1), t); }
    } });
  cue(tBoth, 'tock', { gain: 0.3 }); cue(tCups, 'slide', { dur: tHere - tCups, gain: 0.28 }); cue(t90 + 0.75, 'thud', { gain: 0.35 }); [0, 1, 2].forEach((i) => cue(t3 - 0.08 + i * 0.17, 'pop', { gain: 0.25 }));

  // ---------- 4. CARRY: the two piles shrink into two bars under a chart
  add({ id: 'V4', at: tSt - 0.06, note: 'carry: the 90-cup block and the 3-cup row shrink into two blue bars; more days rise beside them, a candle chart forms above; "Volume" on its word',
    draw(lt, d, t) {
      fillAll(C.desk); const k = E.cam(seg(t, tSt + 0.02, tSt + 0.85)), p = E.out3(seg(t, tSt + 0.3, tSt + 0.8)); CH.view = V1;
      ctx.save(); ctx.globalAlpha *= p; volPanel(); ctx.restore(); if (p < 1) { ctx.save(); ctx.globalAlpha *= 1 - p; floor(); ctx.restore(); }
      const rev = D1.length * E.out3(seg(t, tSt + 0.6, tVol + 0.15)); if (rev > 0.05) CH.draw({ view: V1, reveal: rev, panel: false, priceTag: false, axis: true }); else if (p > 0) hypo();
      bars(CH, VOL, VB, VH, (i) => (i === TALL || i === SHORT ? 0 : E.out3(seg(t, tSt + 0.8 + i * 0.05, tSt + 1.15 + i * 0.05))));
      const bw = CH.slot() * 0.68; [[AX, 90, TALL, 18], [BX, 3, SHORT, 1]].forEach(([x0, n, i, rows]) => {
        const w = n === 3 ? 3 * CW : 5 * CW, h = rows * RH, X = lerp(x0, CH.X(i) - bw / 2, k), w2 = lerp(w, bw, k), h2 = lerp(h, barH(VOL[i]), k), s = E.inout3(seg(t, tSt, tSt + 0.5));
        if (s < 1) { ctx.save(); ctx.globalAlpha *= 1 - s; ctx.translate(X, VB - h2); ctx.scale(w2 / w, h2 / h); ctx.translate(-x0, -(BY - h)); pile(x0, n); ctx.restore(); }
        ctx.save(); ctx.globalAlpha *= s; ctx.fillStyle = C.cool; rr(X, VB - h2, w2, h2, 7); ctx.fill(); ctx.restore(); });
      text('Price', 84, 530, { f: FONT.sans(800), size: 40, color: C.ink, alpha: p }); const vk = seg(t, tVol - 0.12, tVol + 0.15);
      if (vk > 0) { const r = rise(vk, 0, 1); text('Volume', 70, 300 - r.dy, { f: FONT.serif(900), size: 140, alpha: r.a }); text('how many were sold', 72, 384, { f: FONT.sans(800), size: 48, color: C.amber, alpha: seg(t, tVol + 0.1, tVol + 0.35) }); }
    } });
  cue(tSt + 0.1, 'slide', { dur: 0.7, gain: 0.25 }); cue(tVol, 'thud', { gain: 0.4 });

  // ---------- 5. SHARE: an office tower of lit windows; one window comes out = one share
  const tower = (t, out) => {
    box(210, 470, 560, 900, 10, '#2A333D'); box(420, 420, 140, 60, 8, '#2A333D'); line([[490, 420], [490, 400]], '#59616B', 10); circ(490, 396, 12, Math.sin(t * 6) > 0 ? C.ink : C.muted);
    for (let r = 0; r < 9; r++) for (let c = 0; c < 7; c++) { const x = 250 + c * 70, y = 510 + r * 90, me = r === 2 && c === 4; box(x, y, 52, 66, 5, me && out > 0 ? C.desk : rnd(r * 9 + c) + 0.12 * Math.sin(t * 2 + r * c) > 0.32 ? '#E0C07A' : '#48525E'); }
  };
  add({ id: 'S5', at: tSh - 0.06, note: 'office tower at night, camera moves in; one lit window pops out and becomes an amber tile: "1 share"',
    draw(lt, d, t) {
      fillAll('#12161B'); for (let i = 0; i < 24; i++) circ(rnd(i) * 1080, 220 + rnd(i + 40) * 800, 2 + rnd(i + 80) * 2.5, '#4A5058');
      for (const [x, y, w] of [[-40, 900, 230], [800, 820, 320]]) { box(x, y, w, 900, 6, '#1A2027'); for (let i = 0; i < 12; i++) box(x + 30 + (i % 3) * 66, y + 40 + Math.floor(i / 3) * 90, 34, 44, 4, '#232B34'); } ctx.fillStyle = '#1B2026'; ctx.fillRect(0, 1330, W, 700);
      const k = E.inout3(seg(t, tTiny - 0.3, tTiny + 0.3)), z = 1 + 0.06 * E.cam(seg(lt, 0, d)); ctx.save(); ctx.translate(380, 1330); ctx.scale(z, z); ctx.translate(-490, -1330); tower(t, k); ctx.restore();
      text('A company', 70, 282, { f: FONT.serif(900), size: 84, alpha: E.out3(seg(t, tSh, tSh + 0.25)) });
      if (k > 0) { const x = lerp(446, 838, k), y = lerp(720, 660, k) + 8 * Math.sin(t * 3) * k; share(x, y, lerp(0.44, 1.7, k), { rot: 0.07 * Math.sin(t * 2.6), lab: k > 0.4 }); text('1 share', x, y + 178, { f: FONT.sans(800), size: 66, align: 'center', color: C.amber, alpha: seg(k, 0.7, 1) }); }
    } });
  cue(tTiny, 'pop', { gain: 0.35 });

  // ---------- 6. CLICKER: shares hop from seller to buyer, a hand counter clicks, the sun crosses the sky
  add({ id: 'K6', at: tV2 - 0.08, note: 'shares hop from a seller to a buyer over a big click counter; it runs to 90 while the sun goes from morning to evening',
    draw(lt, d, t) {
      fillAll(C.desk); const day = seg(t, tV2 - 0.05, tDay + 0.15), ang = Math.PI * (1 - day), n = Math.round(90 * E.inout3(seg(t, tV2, tDay)));
      ctx.save(); ctx.setLineDash([4, 16]); ctx.strokeStyle = '#3A434D'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(400, 560, 300, 250, 0, Math.PI, TAU); ctx.stroke(); ctx.restore(); circ(400 + 300 * Math.cos(ang), 560 - 250 * Math.sin(ang), 46, '#E0C07A'); line([[60, 560], [740, 560]], '#3A434D', 6);
      text('one day', 400, 470, { f: FONT.serif(700, true), size: 60, align: 'center', color: C.muted });
      person(170, 800, 1.1, who(2, 's'), t, { torso: true, mood: 'happy', look: [1, 0], arms: [null, [120, 10]] }); person(910, 800, 1.1, who(4, 'b'), t, { torso: true, mood: 'open', look: [-1, 0], arms: [[-120, 10], null] });
      text('sells', 170, 1062, { f: FONT.sans(800), size: 50, align: 'center', color: C.muted }); text('buys', 910, 1062, { f: FONT.sans(800), size: 50, align: 'center', color: C.muted });
      for (let i = 0; i < 4; i++) { const p = (lt * 2.1 + i / 4) % 1; share(lerp(300, 780, p), 800 - Math.sin(p * Math.PI) * 130, 0.58, { rot: p * 1.2 - 0.6, lab: false }); }
      const press = (lt * 8.4) % 1 < 0.5 && day < 1 ? 14 : 0;
      box(500, 898 + press, 80, 70, 14, '#B9B3A6'); box(290, 950, 500, 340, 60, '#59616B'); box(312, 972, 456, 296, 46, '#3A434D');
      box(346, 1010, 388, 160, 14, C.desk); String(n).padStart(3, '0').split('').forEach((c, i) => { box(358 + i * 124, 1020, 116, 140, 10, C.ink); text(c, 416 + i * 124, 1132, { f: FONT.mono(700), size: 132, align: 'center', color: i === 0 && n < 100 ? '#B9B3A6' : C.desk }); });
      text('shares sold', 540, 1236, { f: FONT.sans(800), size: 52, align: 'center', color: C.amber });
    } });
  cue(tV2 + 0.1, 'slide', { dur: 1.6, gain: 0.2 }); cue(tDay, 'tock', { gain: 0.35 });

  // ---------- 7. READ THE BARS
  add({ id: 'B7', at: tSee - 0.08, note: 'chart with volume bars; pen ring around the bars; camera goes into the tall bar (packed with people), then the short bar (one person and a fly)',
    draw(lt, d, t) {
      const b = E.cam(seg(t, tTall - 0.45, tTall + 0.12)), c = E.cam(seg(t, tShort - 0.5, tShort + 0.1)); CH.view = V1;
      const xt = CH.X(TALL), xs = CH.X(SHORT), fx = lerp(lerp(540, xt, b), xs, c), fy = lerp(lerp(875, 1172, b), 1176, c), z = lerp(lerp(1, 3.4, b), 3.4, c);
      fillAll(C.desk); ctx.save(); ctx.beginPath(); ctx.rect(0, 420, W, 910); ctx.clip(); ctx.translate(540, 875); ctx.scale(z, z); ctx.translate(-fx, -fy);
      volPanel(); if (b < 0.45) { ctx.save(); ctx.globalAlpha *= 1 - b / 0.45; CH.draw({ view: V1, panel: false, priceTag: false, tag: false }); ctx.restore(); } text('Price', 84, 530, { f: FONT.sans(800), size: 40, alpha: 1 - b });
      const hot = (i) => (i === TALL && b > 0.4 && c < 0.6) || (i === SHORT && c > 0.6);
      bars(CH, VOL, VB, VH, () => 1, () => C.cool, (i) => (b < 0.4 || hot(i) ? 1 : 0.3));
      const bw = CH.slot() * 0.68;
      if (b > 0.3) { ctx.save(); ctx.beginPath(); ctx.rect(xt - bw / 2, 900, bw, VB - 900); ctx.clip(); ctx.globalAlpha *= seg(b, 0.3, 0.8); for (let r = 0; r < 7; r++) for (let q = 0; q < 3; q++) { const j = Math.abs(Math.sin(t * 8 + r + q * 2)) * 2.5; back(xt - bw / 2 + 7 + q * (bw - 14) / 2, VB - 218 + r * 34 - j, 0.115, who(r * 3 + q, 's'), { arm: (r + q) % 2 }); } ctx.restore(); }
      if (c > 0.3) { ctx.save(); ctx.globalAlpha *= seg(c, 0.4, 0.9); const hh = barH(VOL[SHORT]); person(xs, VB - hh - 36, 0.115, who(3, 's'), t, { legs: true, mood: 'flat', look: [Math.sin(t * 3), 0] }); ctx.restore(); }
      ctx.restore(); text('Hypothetical example', 996, 474, { f: FONT.sans(700), size: 30, color: C.muted, align: 'right' });
      if (b < 0.2) penCircle(500, 1184, 450, 130, E.pen(seg(t, tBars - 0.1, tBars + 0.45)) * (b < 0.02 ? 1 : 0), C.amber, 9, 4);
      const h1 = t < tTall - 0.2 ? 1 : 0; if (h1) header('UNDER THE CHART', 'Volume bars', E.out3(seg(lt, 0, 0.3)), { size: 92 });
      const lab = (t0, t1, a, bb, tw) => { if (t < t0 || t > t1) return; const r = rise(t, t0); text(a, 70, 300 + r.dy, { f: FONT.serif(900), size: 90, alpha: r.a }); const r2 = rise(t, tw - 0.1); text(bb, 70 + measure(a + ' ', FONT.serif(900), 90), 300 + r2.dy, { f: FONT.serif(900, true), size: 90, color: C.amber, alpha: r2.a }); };
      lab(tTall - 0.1, tShort - 0.1, 'Tall =', 'busy', tBusy); lab(tShort - 0.1, 99, 'Short =', 'quiet', tQuiet);
    } });
  cue(tBars, 'slide', { dur: 0.5, gain: 0.25 }); cue(tBusy, 'pop', { gain: 0.3 }); cue(tQuiet, 'tock', { gain: 0.25 });

  // ---------- 8. BUSY DAY: you hold up a share, a crowd slides in, one buyer takes it
  add({ id: 'E8', at: tOn - 0.07, noBubble: true, note: 'you alone with one share for sale; the crowd slides in from both sides with hands up; a pen ring lands on one buyer',
    draw(lt, d, t) {
      fillAll('#1B222A'); ctx.fillStyle = '#222B34'; ctx.fillRect(0, 1180, W, 900); for (let i = 0; i < 5; i++) { box(60 + i * 210, 330, 130, 220, 65, '#232D37'); } line([[0, 620], [1080, 620]], '#2A3541', 8);
      const k = E.out3(seg(t, tOn + 0.02, tOn + 0.75)), buy = E.inout3(seg(t, tBuyer - 0.35, tBuyer + 0.1));
      const C1 = [[150, 760, 0, -1], [330, 700, 1, -1], [750, 700, 2, 1], [930, 760, 3, 1], [60, 930, 5, -1], [1030, 930, 6, 1]];
      C1.forEach(([x, y, i, q]) => { const hh = Math.max(0, Math.sin(t * 7 + i * 1.9)), up = seg(t, tEasy - 0.5 + i * 0.07, tEasy - 0.1 + i * 0.07); person(x + q * 620 * (1 - k), y - hh * 16, 1, who(i + 1, i % 2 ? 'b' : 's'), t, { mood: up > 0.5 ? 'open' : 'happy', look: [-q, 0.3], arms: q < 0 ? [null, up > 0 ? [78, lerp(200, -150 - hh * 16, up)] : null] : [up > 0 ? [-78, lerp(200, -150 - hh * 16, up)] : null, null] }); });
      // the buyer, front right
      const bx = 800 + 620 * (1 - k); person(bx, 960, 1.25, who(9, 'b'), t, { mood: 'open', look: [-1, 0], arms: [[lerp(-60, -126, buy), lerp(-120, 10, buy)], null] });
      person(380, 960, 1.35, ME, t, { mood: k > 0.5 ? 'open' : 'flat', look: [buy > 0.3 ? 1 : Math.sin(t * 3) * 0.6, 0], arms: [null, [lerp(86, 134, buy), lerp(-130, 4, buy)]] });
      share(lerp(380 + 86 * 1.35, 604, buy), lerp(960 - 150 * 1.35, 950, buy), 0.95, { rot: 0.06 * Math.sin(t * 4) });
      text('A busy day', 70, 300, { f: FONT.serif(900), size: 100 }); penCircle(bx, 900, 150, 160, E.pen(seg(t, tBuyer - 0.1, tBuyer + 0.4)), C.amber, 10, 8);
      const sk = seg(t, tBuyer, tBuyer + 0.2); if (sk > 0) chip('A buyer', 800, 690, { f: FONT.sans(800), size: 54, align: 'center', alpha: sk });
    } });
  cue(tOn + 0.1, 'slide', { dur: 0.6, gain: 0.22 }); cue(tBuyer, 'pop', { gain: 0.35 });

  // ---------- 9. WHAT NEXT? a tall last bar and an empty slot with "?"; then "No": same tall bar, two different endings
  const pre = [{ to: 52, n: 3 }, { to: 51, n: 2 }];
  const DQ = buildCandles({ start: 50, seed: 8, legs: [{ to: 53, n: 4 }, { to: 51.5, n: 3 }, { to: 54.5, n: 3 }] }).candles, VQ = [30, 42, 25, 38, 30, 22, 34, 28, 40, 90];
  const CQ = makeChart(DQ, PB), VQv = CQ.fit(0, 9, 0.22, { right: 3.4 });
  add({ id: 'Q9', at: tDoes - 0.07, note: 'a chart ends on its tallest bar; the next slot is empty with a dashed frame and a "?"',
    draw(lt, d, t) {
      fillAll(C.desk); volPanel(); CQ.draw({ view: VQv, panel: false, priceTag: false }); const g = E.out3(seg(t, tDoes + 0.1, tDoes + 0.5));
      bars(CQ, VQ, VB, VH, (i) => (i === 9 ? g : 1), (i) => (i === 9 ? C.amber : C.cool)); header('A BUSY DAY', 'Up next?', E.out3(seg(lt, 0, 0.25)), { size: 100 });
      const q = E.out3(seg(t, Wd('price', 8) - 0.1, Wd('price', 8) + 0.25)), x = CQ.X(10.9); if (q > 0) { ctx.save(); ctx.globalAlpha *= q; ctx.setLineDash([16, 14]); ctx.lineDashOffset = -t * 40; ctx.strokeStyle = C.amber; ctx.lineWidth = 6; rr(x - 82, 580, 164, 330, 22); ctx.stroke(); ctx.restore(); scene(x, 800 + 8 * Math.sin(t * 6), 1 + 0.12 * bell(t, tNext - 0.05, 0.4), () => text('?', 0, 0, { f: FONT.serif(900), size: 190, align: 'center', color: C.amber }), q); }
      text('Volume', 84, 1080, { f: FONT.sans(800), size: 40, color: C.cool });
    } });
  cue(tDoes + 0.2, 'pop', { gain: 0.25 }); cue(tNext, 'tock', { gain: 0.25 });
  const M1 = { x: 50, y: 430, w: 980, h: 300 }, M2 = { x: 50, y: 880, w: 980, h: 300 };
  const DU = buildCandles({ start: 50, seed: 5, legs: [...pre, { o: 51, l: 50.8, h: 53.6, c: 53.4 }, { to: 55.6, n: 5, counter: 0.1 }] }).candles, DD = buildCandles({ start: 50, seed: 5, legs: [...pre, { o: 51, h: 51.2, l: 48.4, c: 48.6 }, { to: 46.2, n: 5, counter: 0.1 }] }).candles;
  const VU = [30, 24, 36, 28, 32, 90, 50, 42, 36, 30, 34], VD = [30, 24, 36, 28, 32, 90, 72, 60, 66, 48, 40], CU = makeChart(DU, M1, { axisW: 30 }), CD = makeChart(DD, M2, { axisW: 30 }), VVu = { i0: -0.6, i1: 10.6, lo: 49.2, hi: 56.2 }, VVd = { i0: -0.6, i1: 10.6, lo: 45.8, hi: 52.8 };
  add({ id: 'N10', at: tNo - 0.08, note: '"No." Two charts with the same tall bar: after it one price went up, the other fell with tall bars all the way; the falling one is the bright one on "falls"',
    draw(lt, d, t) {
      fillAll(C.desk); const r = E.inout3(seg(t, tNo + 0.1, tFalls + 0.1)), rev = 5 + 6 * r, f = E.out3(seg(t, tFalls - 0.25, tFalls + 0.1));
      scene(70, 318, lerp(1.25, 1, E.out3(seg(lt, 0, 0.16))), () => text('No.', 0, 0, { f: FONT.serif(900), size: 170, color: C.amber }));
      [[CU, VVu, VU, M1, 'Busy, and price rose', 1 - 0.6 * f], [CD, VVd, VD, M2, 'Busy, and price fell', 1]].forEach(([c, v, vol, m, s, a]) => {
        ctx.save(); ctx.globalAlpha *= a; box(m.x, m.y, m.w, 430, 24, C.panel, C.panelEdge, 2); c.draw({ view: v, reveal: rev, panel: false, priceTag: false, tag: false, axis: false, grid: false });
        bars(c, vol, m.y + 412, 104, (i) => clamp(rev - i), (i) => (i === 5 ? C.amber : C.cool)); text(s, m === M2 ? m.x + m.w - 34 : m.x + 34, m.y + 62, { f: FONT.sans(800), size: 44, align: m === M2 ? 'right' : 'left' }); ctx.restore(); });
      text('Hypothetical examples', 74, 408, { f: FONT.sans(700), size: 30, color: C.muted });
    } });
  cue(tNo, 'thud', { gain: 0.5 });

  // ---------- 10. TAKEAWAY: one tag, one pile
  add({ id: 'T11', at: tPr - 0.1, trans: 'fade', note: 'teacher steps to the middle; left card: the $5 tag, "how much"; right card: the pile of cups, "how many"',
    draw(lt, d, t) {
      fillAll(C.desk); const card = (x, t0, top, bot, t1, fn) => { const r = rise(t, t0 - 0.15, 0.3); if (r.a <= 0) return; ctx.save(); ctx.globalAlpha *= r.a; ctx.translate(0, r.dy); box(x, 700, 450, 610, 28, C.panel, C.panelEdge, 3); text(top, x + 225, 786, { f: FONT.serif(900), size: 80, align: 'center' }); fn(x + 225); ctx.restore(); const q = rise(t, t1 - 0.12); text(bot, x + 225, 1268 + q.dy, { f: FONT.serif(900, true), size: 76, align: 'center', color: C.amber, alpha: q.a }); };
      card(70, tPr, 'Price', 'how much', tMuch - 0.15, (x) => tag(x, 924, 1.42, { rot: 0.07 * Math.sin(t * 2.5) }));
      card(560, tV3, 'Volume', 'how many', tMany - 0.15, (x) => { const n = Math.round(45 * E.out3(seg(t, tV3, tMany + 0.1))); for (let i = 0; i < n; i++) pileCup(x - 162 + (i % 9) * 40.5, 1180 - Math.floor(i / 9) * 66, 42, 64); });
    } });
  cue(tMuch, 'tock', { gain: 0.25 }); cue(tV3 + 0.1, 'slide', { dur: 0.6, gain: 0.2 });

  // ---------- 11. LOOP: back at the shops; the teacher is the empty shop's first customer
  add({ id: 'L12', at: tBe - 0.06, note: 'back to the two shops (loop); the teacher bubble slides in front of the empty shop and its seller lights up and holds out a cup',
    draw(lt, d, t) {
      const g = E.out3(seg(t, tDid - 0.2, tDid + 0.2)); split(t, { a: { hop: bell(t, tBz - 0.05, 0.6) }, b: { flyOn: 0, seller: g > 0 ? { mood: 'open', look: [-0.9, 0.4], arms: [[-130, lerp(120, 8, g)], null] } : {} } });
      if (g > 0) cup(540 - 130 * 0.92, 1142 + 34 - 40 * g + Math.sin(t * 1.6) * 3, 0.8, { a: g });
    } });
  cue(tDid, 'pop', { gain: 0.3 });

  const bubble = [{ t: tSt + 0.5, ...BUB, enter: true, look: 'chart', side: -1 }, { t: tSee, ...BUB, look: 'chart', side: -1, dur: 0.3 }, { t: tNo, ...BUB, look: 'cam', dur: 0.2 }, { t: tPr + 0.5, x: 540, y: 440, r: 190, dur: 0.5 }, { t: tBe - 0.06, x: 252, y: 1196, r: 128, dur: 0.01, enter: true, look: 'cam' }];
  return { shots, cues, bubble };
}
