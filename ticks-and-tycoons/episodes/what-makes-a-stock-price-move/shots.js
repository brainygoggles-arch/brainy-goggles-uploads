// tt-0008 "1 ticket, 10 buyers": a crowd bids one concert ticket up, the scene flips to ten sellers and one buyer, then the
// same push and pull moves a stock. Main device: a vertical tug of war whose rope carries the price block, level with the candles.
// Colour code: buyers wear blue, sellers wear sand. Green/red = price direction only.
import { ctx, C, FONT, W, H, clamp, lerp, seg, E, rr, fillAll, text, chip, penStroke, penCircle, rise, measure, rnd, TAU } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { buildCandles, makeChart, formingState } from './core/chart.js';
import { BOX, BUB, BUB_CENTER, header, hookHeadline } from './core/scene.js';

const BLUE = ['#5F86B8', '#7FA7D9', '#48698F', '#6C93C4'], SAND = ['#C9B48A', '#B79F73', '#D8C7A3', '#A8926A'];
const SKIN = ['#C08D6E', '#8A5A40', '#E0B394', '#6E4632', '#D19C78'], HAIR = ['#17130F', '#3A2418', '#17130F', '#0F0C0A', '#5A3A22', '#8A8F96'];
const circ = (x, y, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
const ell = (x, y, a, b, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, a, b, 0, 0, TAU); ctx.fill(); };
const box = (x, y, w, h, r, col, edge, lw = 3) => { rr(x, y, w, h, r); if (col) { ctx.fillStyle = col; ctx.fill(); } if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); } };
const usd = (v) => '$' + Math.round(v);
const bell = (t, a, d) => Math.sin(seg(t, a, a + d) * Math.PI);

// ---------------------------------------------------------------- people
const who = (i, side = 'b') => ({ skin: SKIN[i % 5], hair: HAIR[(i * 5 + 1) % 6], style: i % 6, shirt: (side === 'b' ? BLUE : SAND)[i % 4], seed: i });
/** a person. origin = chin. arms: [[x,y] left hand, [x,y] right hand] in local units (null = hanging). legs: feet at y 300 */
function person(x, y, s, P, t, { arms = [null, null], mood = 'happy', look = [0, 0], rot = 0, legs = false, a = 1, walk = 0, feet = true, low = -1 } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const bl = ((t * 0.9 + 0.6 + P.seed * 1.37) % 3.1) < 0.1 ? 0.12 : 1, st = P.style;
  if (st === 1) { rr(-60, -112, 120, 168, 52); ctx.fillStyle = P.hair; ctx.fill(); }                                // long hair behind
  if (legs) { ctx.strokeStyle = '#3B444F'; ctx.lineWidth = 46; for (const q of [-1, 1]) { const w = Math.sin(walk + (q > 0 ? Math.PI : 0)) * 34; ctx.beginPath(); ctx.moveTo(q * 26, 170); ctx.lineTo(q * 28 + w, 276); ctx.stroke(); ctx.save(); ctx.strokeStyle = C.ink; ctx.lineWidth = 24; ctx.beginPath(); ctx.moveTo(q * 28 + w - 6, 290); ctx.lineTo(q * 28 + w + 16, 290); ctx.stroke(); ctx.restore(); } }
  const bot = legs ? 190 : 262;
  if (!legs) { ctx.fillStyle = '#2E3741'; ctx.beginPath(); ctx.moveTo(-72, 240); ctx.lineTo(72, 240); ctx.lineTo(68, 610); ctx.lineTo(8, 610); ctx.lineTo(0, 330); ctx.lineTo(-8, 610); ctx.lineTo(-68, 610); ctx.closePath(); ctx.fill(); ctx.fillStyle = C.ink; if (feet) for (const q of [-40, 40]) { rr(q - 38, 596, 76, 28, 13); ctx.fill(); } }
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

// ---------------------------------------------------------------- props
/** paper ticket, centre x,y, width w. kind 'ticket' | 'share'. price: text on the stub */
function ticket(x, y, w, { rot = 0, sx = 1, a = 1, kind = 'ticket', price = null, pcol = C.desk } = {}) {
  const k = w / 560; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k * sx, k);
  const body = () => { ctx.beginPath(); ctx.roundRect(-280, -125, 560, 250, 22); ctx.moveTo(130 + 22, -125); ctx.arc(130, -125, 22, 0, Math.PI, false); ctx.moveTo(130 + 22, 125); ctx.arc(130, 125, 22, 0, Math.PI, true); };
  ctx.save(); ctx.translate(0, 12); ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(-280, -125, 560, 250, 22); ctx.fill(); ctx.restore();
  ctx.fillStyle = kind === 'share' ? '#E5DCC6' : C.ink; if (kind === 'share') { rr(-280, -125, 560, 250, 22); ctx.fill(); } else { body(); ctx.fill('evenodd'); }
  if (kind === 'share') {
    box(-262, -107, 524, 214, 14, null, C.amber, 6); box(-250, -95, 500, 190, 9, null, '#B79F73', 2);
    if (w < 300) text('1 SHARE', 0, 34, { f: FONT.serif(900), size: 104, align: 'center', color: C.desk }); else text('1 SHARE', 0, 2, { f: FONT.serif(900), size: 94, align: 'center', color: C.desk }); if (w >= 300) text('a tiny piece of a company', 0, 54, { f: FONT.sans(700), size: 35, align: 'center', color: '#5A5040' });
  } else {
    ctx.fillStyle = C.amber; ctx.save(); body(); ctx.clip('evenodd'); ctx.fillRect(130, -130, 160, 260); ctx.restore();
    ctx.setLineDash([10, 10]); ctx.strokeStyle = C.desk; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(130, -96); ctx.lineTo(130, 96); ctx.stroke(); ctx.setLineDash([]);
    if (price) text(price, 208, 22, { f: FONT.mono(700), size: price.length > 3 ? 54 : 66, align: 'center', color: pcol });
    else { ctx.save(); ctx.translate(208, 0); ctx.fillStyle = C.desk; ell(-12, 34, 22, 17, C.desk); ctx.fillRect(4, -56, 9, 92); ctx.beginPath(); ctx.moveTo(4, -56); ctx.quadraticCurveTo(44, -40, 36, 4); ctx.quadraticCurveTo(30, -22, 4, -26); ctx.fill(); ctx.restore(); }
    text('LIVE TONIGHT', -76, -50, { f: FONT.mono(700), size: 36, align: 'center', color: '#5A5040' });
    text('Concert', -76, 34, { f: FONT.serif(900), size: 84, align: 'center', color: C.desk }); text('ADMIT ONE', -76, 92, { f: FONT.mono(700), size: 36, align: 'center', color: '#5A5040' });
  }
  ctx.restore();
}
/** price plate: dark tile, amber edge; dir 1/-1 shows an up/down triangle in the direction colour */
function plate(x, y, str, size, { dir = 0, a = 1, sc = 1 } = {}) {
  const col = dir > 0 ? C.bull : dir < 0 ? C.bear : C.ink, tw = measure(str, FONT.mono(700), size), w = tw + size * (dir ? 1.75 : 0.9), h = size * 1.45;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(sc, sc); box(-w / 2, -h / 2, w, h, h * 0.24, C.panel, dir ? col : C.amber, 6);
  const tx = dir ? -size * 0.42 : 0; text(str, tx, size * 0.35, { f: FONT.mono(700), size, align: 'center', color: col });
  if (dir) { const ax = tw / 2 + size * 0.2, q = size * 0.27; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(ax - q, dir > 0 ? q * 0.8 : -q * 0.8); ctx.lineTo(ax + q, dir > 0 ? q * 0.8 : -q * 0.8); ctx.lineTo(ax, dir > 0 ? -q : q); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
/** speech bubble: rounded box + tail towards (tx,ty) */
function say(x, y, str, tx, ty, k, { size = 54, bg = C.ink, fg = C.desk } = {}) {
  if (k <= 0) return; const w = measure(str, FONT.sans(800), size) + 56, h = size * 1.75, q = E.out3(clamp(k));
  ctx.save(); ctx.globalAlpha *= q; ctx.translate(0, (1 - q) * 12); ctx.fillStyle = bg; rr(x - w / 2, y - h / 2, w, h, 28); ctx.fill();
  const bx = clamp(tx, x - w / 2 + 50, x + w / 2 - 50); ctx.beginPath(); ctx.moveTo(bx - 24, y + h / 2 - 3); ctx.lineTo(bx + 24, y + h / 2 - 3); ctx.lineTo(lerp(bx, tx, 0.7), Math.min(ty, y + h / 2 + 46)); ctx.closePath(); ctx.fill();
  text(str, x, y + size * 0.35, { f: FONT.sans(800), size, align: 'center', color: fg }); ctx.restore();
}
/** bidding paddle held at (x,y): disc with a number */
function paddle(x, y, r, str, a = 1) { ctx.save(); ctx.globalAlpha *= a; box(x - 10, y, 20, r * 1.75, 8, '#8A6A34'); circ(x, y, r, C.amber); circ(x, y, r * 0.86, C.desk); text(str, x, y + r * 0.24, { f: FONT.mono(700), size: r * 0.68, align: 'center' }); ctx.restore(); }
const panel = (b) => box(b.x, b.y, b.w, b.h, 28, C.panel, C.panelEdge, 2);
const hypo = (x = 84, y = 482, align = 'left') => text('Hypothetical example', x, y, { f: FONT.sans(700), size: 30, color: C.muted, align });
function arrow(x, y, w, h, dir, col, a = 1) { ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(1, dir); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, -h / 2); ctx.lineTo(w / 2, -h / 2 + w * 0.56); ctx.lineTo(w * 0.23, -h / 2 + w * 0.56); ctx.lineTo(w * 0.23, h / 2); ctx.lineTo(-w * 0.23, h / 2); ctx.lineTo(-w * 0.23, -h / 2 + w * 0.56); ctx.lineTo(-w / 2, -h / 2 + w * 0.56); ctx.closePath(); ctx.fill(); ctx.restore(); }

export function buildShots() {
  const shots = [], cues = [], add = (s) => shots.push(s), cue = (t, type, o = {}) => cues.push({ t, type, ...o });
  const nth = (word, line, n) => T.words.filter((w) => w.line === line && w.w.toLowerCase().replace(/[^a-z']/g, '') === word)[n].s;
  // ---------- timing
  const tTen = Wd('ten', 0), tWant = Wd('want', 0), tWhat = Wd('what', 0), tPrice = Wd('price', 0);
  const tUp = Wd('up', 1), tDown = Wd('down', 1), tSay = Wd('say', 1), tLoud = Wd('loud', 1);
  const tUp2 = L(2), tSome = Wd('someone', 2), tPay = Wd("i'll", 2), tMore = Wd('more', 2), tSome2 = nth('someone', 2, 1), tDoes = Wd('does', 2);
  const tFlip = Wd('flip', 3), tTen2 = Wd('ten', 3), tOnly = Wd('only', 3), tOne = Wd('one', 3);
  const tSell = L(4), tTake = Wd("i'll", 4), tLess = Wd('less', 4), tSo = Wd('so', 4), tGoes = Wd('goes', 4), tDn = Wd('down', 4);
  const tStock = Wd('stock', 5), tSame = Wd('same', 5), tNo = Wd('no', 5), tBoss = Wd('boss', 5);
  const tIts = L(6), tLast = Wd('last', 6), tBuyer = Wd('buyer', 6), tSeller = Wd('seller', 6), tAgr = Wd('agreed', 6);
  const tBuy = L(7), tClimb = Wd('climbs', 7), tSel = Wd('sellers', 7), tDrop = Wd('drops', 7);
  const tBut = L(8), tMinds = Wd('minds', 8), tNob = Wd('nobody', 8), tMove = Wd('move', 8);
  const tYou = L(9), tPayM = Wd('more', 9), tEv = Wd('everyone', 9), tEnd = L(10), tMost = Wd('most', 10), tTick = Wd('ticket', 10);

  // ---------- 1. HOOK: ten people reach for one ticket, moving from frame 0
  const FR = [90, 270, 450, 630, 810, 990], BK = [185, 355, 725, 895];
  const cone = (x, tx, a) => { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = C.ink; ctx.beginPath(); ctx.moveTo(x - 26, -60); ctx.lineTo(x + 26, -60); ctx.lineTo(tx + 420, 1300); ctx.lineTo(tx - 420, 1300); ctx.closePath(); ctx.fill(); ctx.restore(); };
  function crowd(t, { hop = 0, mood = 'open', reach = 1, dy = 0, at = () => 1, skip = -1, lx = 540, ly = 600 } = {}) {
    const one = (i, x, y, s) => {
      const b = Math.abs(Math.sin(t * 4.2 + i * 1.9)) * 16 * reach + hop * bell(t, tTen - 0.05 + i * 0.07, 0.34) * 46, k = at(i); if (k <= 0 || i === skip) return;
      const side = x < lx ? 1 : 0, w = Math.sin(t * 7 + i * 2.1) * 16, up = -188 - 14 * Math.sin(t * 5 + i);
      const hi = [(side ? 1 : -1) * 78 + w, lerp(150, up, reach)], lo = i % 3 === 0 ? [(side ? -1 : 1) * 84 - w, lerp(160, up + 40, reach)] : null;
      person(x, y - b + dy + (1 - E.out3(k)) * 420, s, who(i), t, { arms: side ? [lo, hi] : [hi, lo], mood: i % 4 === 2 ? 'oh' : mood, look: [clamp((lx - x) / 350, -1, 1), -0.9], rot: Math.sin(t * 2.4 + i) * 0.03, feet: i < 6 });
    };
    BK.forEach((x, j) => one(6 + j, x, 1065, 0.98)); FR.forEach((x, j) => one(j, x, 1296, 1.08));
  }
  const hook = (t) => {
    fillAll(C.desk); const z = 1 + 0.045 * seg(t, 0, 4.7);
    ctx.save(); ctx.translate(540, 900); ctx.scale(z, z); ctx.translate(-540, -900);
    cone(120, 540 + 40 * Math.sin(t * 0.9), 0.06); cone(960, 540 - 40 * Math.sin(t * 0.9), 0.06);
    ticket(540, 555 + 14 * Math.sin(t * 2.1), 560, { rot: 0.05 * Math.sin(t * 1.7 + 0.5) });
    crowd(t, { hop: 1 });
    const q = seg(t, tPrice - 0.15, tPrice + 0.15); plate(540, 760 + 14 * Math.sin(t * 2.1), q > 0.5 ? '$?' : '$50', 104, { sc: 1 + 0.16 * Math.sin(q * Math.PI) });
    ctx.restore(); hookHeadline('One ticket left.', 'Ten people want it.', { maxW: 900 });
  };
  add({ id: 'H1', at: 0, note: 'ten people reach for one ticket from frame 0; wave of hops on "Ten"; price plate turns to $? on "price"', draw: (lt, d, t) => hook(t) });
  cue(tTen, 'pop', { gain: 0.25 }); cue(tPrice, 'tock', { gain: 0.35 });

  // ---------- 2. SAY IT: up arrow / down arrow / a microphone that listens
  add({ id: 'Q2', at: tUp - 0.08, note: 'big up and down arrows light on their words; microphone with live sound bars on "Say it out loud" and through the pause',
    draw(lt, d, t) {
      fillAll(C.desk); text('Up, or down?', 540, 290, { f: FONT.serif(900), size: 118, align: 'center' });
      const both = t > tSay - 0.1, uk = both ? 0.5 + 0.5 * Math.sin(t * 7) : seg(t, tUp - 0.1, tUp) * (1 - seg(t, tDown - 0.15, tDown)), dk = both ? 0.5 - 0.5 * Math.sin(t * 7) : seg(t, tDown - 0.1, tDown);
      arrow(250, 640 - 34 * uk, 270, 390, 1, C.bull, 0.3 + 0.7 * uk); arrow(830, 640 + 34 * dk, 270, 390, -1, C.bear, 0.3 + 0.7 * dk);
      plate(540, 640, '$50', 92);
      const on = E.out3(seg(t, tSay - 0.15, tSay + 0.1)); ctx.save(); ctx.globalAlpha = lerp(0.28, 1, on); ctx.translate(540, 1105);       // mic
      for (let i = 0; i < 7; i++) for (const q of [-1, 1]) { const h = 14 + (12 + 74 * Math.abs(Math.sin(t * 9 + i * 1.3)) * (1 - i * 0.1)) * on; box(q * (128 + i * 46) - 11, -h, 22, h * 2, 11, C.amber); }
      box(-54, -130, 108, 186, 54, C.ink); ctx.strokeStyle = C.faint; ctx.lineWidth = 7; for (const yy of [-82, -48, -14]) { ctx.beginPath(); ctx.moveTo(-30, yy); ctx.lineTo(30, yy); ctx.stroke(); }
      ctx.strokeStyle = C.ink; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 4, 82, 0.1, Math.PI - 0.1); ctx.moveTo(0, 88); ctx.lineTo(0, 138); ctx.moveTo(-48, 138); ctx.lineTo(48, 138); ctx.stroke(); ctx.restore();
    } });
  cue(tUp, 'tock', { gain: 0.35 }); cue(tDown, 'tock', { gain: 0.35 }); cue(tSay, 'pop', { gain: 0.3 });

  // ---------- 3. UP: three bidders, three paddles, the ticket climbs
  const bids = [[tMore - 0.12, 60], [tSome2 + 0.1, 75], [tDoes - 0.1, 90]];
  const bidNow = (t) => { let v = 50; for (const [b, p] of bids) v = lerp(v, p, E.out3(seg(t, b, b + 0.3))); return v; };
  const bidding = (t) => {
    fillAll(C.desk); panel(BOX); ctx.save(); rr(BOX.x, BOX.y, BOX.w, BOX.h, 28); ctx.clip();
    const v = bidNow(t), ty = 825 - (v - 50) * 6, tx = 742;
    ctx.strokeStyle = C.grid; ctx.lineWidth = 3; for (let p = 50; p <= 90; p += 10) { const y = 825 - (p - 50) * 6; ctx.beginPath(); ctx.moveTo(170, y); ctx.lineTo(1010, y); ctx.stroke(); text('$' + p, 84, y + 13, { f: FONT.mono(600), size: 36, color: C.muted }); }
    if (v > 50.5) { ctx.save(); ctx.setLineDash([4, 16]); ctx.lineCap = 'round'; ctx.strokeStyle = C.bull; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(tx, 840); ctx.lineTo(tx, Math.min(840, ty + 80)); ctx.stroke(); ctx.restore(); }
    ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1320); ctx.clip();
    const bidder = (i, x, t0, str, hx) => {
      const k = E.settle(seg(t, t0 - 0.25, t0 + 0.05)), s = 1.15, y = 1236 - 18 * bell(t, t0 - 0.15, 0.35) - 5 * Math.sin(t * 3 + i), q = hx > x ? 1 : 0, hl = [(hx - x) / s, lerp(236, -112, k)];
      if (k > 0.05) { const sx = (q ? 64 : -64), dx = hl[0] - sx, dy = hl[1] - 62, d = Math.hypot(dx, dy), dm = Math.min(d, 190) / d; paddle(x + (sx + dx * dm) * s, y + (62 + dy * dm) * s - 98, 62, str, seg(k, 0.1, 0.5)); }
      person(x, y, s, who(i), t, { arms: q ? [null, hl] : [hl, null], mood: t > t0 - 0.2 && t < t0 + 0.7 ? 'open' : t > t0 ? 'happy' : 'flat', look: [clamp((tx - x) / 300, -1, 1), -0.8] }); };
    bidder(0, 232, bids[0][0], '$60', 118); bidder(3, 560, bids[1][0], '$75', 676); bidder(1, 840, bids[2][0], '$90', 954); ctx.restore();
    ticket(tx, ty, 330, { rot: 0.04 * Math.sin(t * 3) }); plate(400, ty, usd(v), 92, { dir: v > 50.5 ? 1 : 0 });
    say(400, 985, 'I’ll pay more!', 285, 1110, seg(t, tPay - 0.1, tPay + 0.12) * (1 - seg(t, tSome2 - 0.2, tSome2)), { size: 50 });
    hypo(); header('ONE TICKET, TEN BUYERS', 'Up it goes', seg(t, tUp2 - 0.05, tUp2 + 0.2), { size: 88 });
  };
  add({ id: 'U3', at: tUp2 - 0.1, note: 'bidders raise paddles on "pay more", "someone else", "does"; ticket + price climb $50 > $60 > $75 > $90', draw: (lt, d, t) => bidding(t) });
  cue(bids[0][0], 'pop', { gain: 0.35 }); cue(bids[1][0], 'pop', { gain: 0.35 }); cue(bids[2][0], 'pop', { gain: 0.4 });

  // ---------- 4. FLIP: the whole picture turns over; ten sellers, one buyer. 5. the sellers undercut each other
  const SX = [130, 335, 540, 745, 950];
  const pOf = (i, t) => { let v = 50; const o = [2, 6, 0, 8, 3, 5, 1, 9, 4, 7].indexOf(i); if (o >= 0) { const t1 = tTake + 0.3 + o * 0.11; if (t > t1) v = 40; if (t > t1 + 0.75) v = 30; if (t > tDn - 0.25 + o * 0.03) v = 20; } return v; };
  const low = (t) => { let v = 50; for (let i = 0; i < 10; i++) v = Math.min(v, pOf(i, t)); return v; };
  const sellers = (t) => {
    fillAll(C.desk);
    const one = (i) => { const r = i < 5 ? 0 : 1, x = SX[i % 5], y = (r ? 985 : 745), s = 0.74, k = seg(t, tTen2 - 0.52 + i * 0.05, tTen2 - 0.3 + i * 0.05), v = pOf(i, t); if (k <= 0) return;
      const sh = t > tTake ? Math.sin(t * 9 + i * 1.7) * 7 : Math.sin(t * 2.6 + i) * 3, y1 = y + (1 - E.out3(k)) * 60, ty = y1 - 152 - Math.abs(sh);
      const ch = v < 50 ? bell(t, [0, tTake + 0.3 + [2, 6, 0, 8, 3, 5, 1, 9, 4, 7].indexOf(i) * 0.11][1], 0.25) : 0;
      ctx.save(); ctx.globalAlpha = E.out3(k); person(x, y1, s, who(i + 2, 's'), t, { arms: [[-74, (ty + 18 - y1) / s], [74, (ty + 18 - y1) / s]], mood: t > tTake ? (i % 3 ? 'open' : 'worry') : 'happy', look: [clamp((540 - x) / 400, -1, 1), 0.9], feet: i > 4 });
      ctx.save(); ctx.translate(x + sh * 0.3, ty); ctx.scale(1, 1 - 0.8 * ch); box(-82, -42, 164, 84, 12, C.ink); ctx.fillStyle = C.amber; ctx.fillRect(-82, -42, 22, 84); text(usd(v), 12, 20, { f: FONT.mono(700), size: 58, align: 'center', color: v < 50 ? '#B23A3A' : C.desk }); ctx.restore(); ctx.restore(); };
    for (let i = 0; i < 5; i++) one(i);
    for (let i = 5; i < 10; i++) one(i);
    // the one buyer
    const b = E.out3(seg(t, tOnly - 0.1, tOnly + 0.3)), by = lerp(1640, 1262, b);
    if (b > 0) { ctx.save(); ctx.fillStyle = C.desk; ctx.globalAlpha = 0.72 * b; ctx.fillRect(0, 1088, W, 900); ctx.restore();
      person(540, by, 1.22, who(0), t, { arms: [[-128, 150], [128, 150]], mood: t > tGoes ? 'happy' : t > tTake ? 'happy' : 'flat', look: [Math.sin(t * 1.6) * 0.9, -0.7], rot: 0.03 * Math.sin(t * 2) });
      const c1 = seg(t, tOne - 0.1, tOne + 0.15); chip('1 buyer', 300, 1240, { f: FONT.sans(800), size: 54, align: 'center', bg: C.cool, alpha: c1 * (1 - seg(t, tSell + 0.0, tSell + 0.2)) }); }
    if (t > tTake) plate(228, 1230, usd(low(t)), 88, { dir: low(t) < 50 ? -1 : 0, a: seg(t, tTake, tTake + 0.2) });
    if (t > tTake - 0.1) { const k = seg(t, tTake - 0.1, tTake + 0.1); ctx.save(); ctx.globalAlpha = E.out3(k); ctx.fillStyle = C.ink; rr(676, 1170, 362, 96, 28); ctx.fill(); ctx.beginPath(); ctx.moveTo(772, 1174); ctx.lineTo(822, 1174); ctx.lineTo(764, 1126); ctx.closePath(); ctx.fill(); text('I’ll take less!', 857, 1236, { f: FONT.sans(800), size: 50, align: 'center', color: C.desk }); ctx.restore(); }
    const second = t > tTake - 0.1; header(second ? 'TEN SELLERS, ONE BUYER' : 'NOW FLIP IT', second ? 'Down it goes' : 'Ten tickets', second ? seg(t, tTake - 0.1, tTake + 0.15) : 1, { size: 88 });
    text('Hypothetical example', 70, 385, { f: FONT.sans(700), size: 30, color: C.muted });
  };
  const tF0 = tFlip - 0.02, tF1 = tF0 + 0.62;
  add({ id: 'F4', at: L(3) - 0.05, note: 'on "flip" the whole picture turns over; ten sellers pop up with ten tickets; one calm buyer rises on "only one buyer"; prices on the tickets are cut 50 > 40 > 30 > 20 on "take less ... down"',
    draw(lt, d, t) {
      const k = E.inout3(seg(t, tF0, tF1)), q = Math.cos(k * Math.PI); fillAll('#090A0B');
      ctx.save(); ctx.translate(540, 900); ctx.scale(1 - 0.1 * Math.sin(k * Math.PI), Math.max(0.004, Math.abs(q))); ctx.translate(-540, -900); ctx.beginPath(); ctx.rect(0, k > 0 && k < 1 ? -40 : -900, W, k > 0 && k < 1 ? 1960 : 3800); ctx.clip();
      if (q > 0) bidding(tF0 - 0.05 + Math.min(0, t - tF0)); else sellers(t); ctx.restore();
    } });
  cue(tF0 + 0.05, 'slide', { dur: 0.5, gain: 0.35 }); cue(tOne, 'tock', { gain: 0.35 }); cue(tTake + 0.35, 'tock', { gain: 0.3 }); cue(tLess + 0.3, 'tock', { gain: 0.3 }); cue(tDn - 0.1, 'thud', { gain: 0.35 });

  // ---------- 6. THE SAME WITH A STOCK: the ticket turns into a share, buyers one side, sellers the other
  add({ id: 'S6', at: L(5) - 0.04, note: 'the ticket spins into "1 share" on "stock"; buyers (blue) and sellers (sand) on either side',
    draw(lt, d, t) {
      fillAll(C.desk); const k = E.inout3(seg(t, tStock - 0.2, tStock + 0.3)), q = Math.cos(k * Math.PI);
      ticket(540, 640 + 10 * Math.sin(t * 2.2), 640, { kind: q > 0 ? 'ticket' : 'share', sx: Math.max(0.03, Math.abs(q)), rot: 0.03 * Math.sin(t * 2) });
      const a = E.out3(seg(t, tStock - 0.1, tStock + 0.35)), b = E.out3(seg(t, tStock + 0.1, tStock + 0.55));
      [[0, 110], [2, 270], [3, 430]].forEach(([i, x], j) => person(lerp(x - 520, x, a), 1262 + (j % 2 ? -70 : 0) - Math.abs(Math.sin(t * 4 + j)) * 10, 1.0, who(i), t, { arms: [null, [78, -172 + 10 * Math.sin(t * 6 + j)]], mood: j === 1 ? 'open' : 'happy', look: [0.8, -0.8] }));
      [[4, 970], [5, 810], [7, 650]].forEach(([i, x], j) => person(lerp(x + 520, x, b), 1262 + (j % 2 ? -70 : 0) - Math.abs(Math.sin(t * 4 + j + 1)) * 10, 1.0, who(i, 's'), t, { arms: [[-78, -172 + 10 * Math.sin(t * 6 + j)], null], mood: j === 1 ? 'open' : 'happy', look: [-0.8, -0.8] }));
      chip('Buyers', 270, 925, { f: FONT.sans(800), size: 52, align: 'center', bg: C.cool, alpha: seg(t, tSame - 0.25, tSame) }); chip('Sellers', 810, 925, { f: FONT.sans(800), size: 52, align: 'center', bg: '#D8C7A3', alpha: seg(t, tSame - 0.1, tSame + 0.15) });
      header('NOW A STOCK', 'Same push and pull', seg(lt, 0.15, 0.4), { size: 74 });
    } });
  cue(tStock, 'slide', { dur: 0.4, gain: 0.25 });

  // ---------- 7. NO BOSS: a spotlight finds the price boss's chair. Empty.
  add({ id: 'B7', at: tNo - 0.08, note: 'spotlight swings onto an empty chair behind a desk with a "Price boss" name plate and a big lever nobody holds',
    draw(lt, d, t) {
      fillAll('#0B0C0E'); const sw = lerp(-330, 0, E.out3(seg(t, tNo - 0.08, tBoss + 0.05)));
      ctx.save(); ctx.fillStyle = '#1B2026'; ctx.beginPath(); ctx.moveTo(500, 330); ctx.lineTo(580, 330); ctx.lineTo(960 + sw, 1330); ctx.lineTo(120 + sw, 1330); ctx.closePath(); ctx.fill(); ctx.restore();
      ctx.fillStyle = '#22272D'; ctx.beginPath(); ctx.ellipse(540, 1316, 440, 40, 0, 0, TAU); ctx.fill();
      ctx.save(); const tw = 0.06 * Math.sin(t * 2.4); ctx.translate(540, 0); ctx.scale(1 - Math.abs(tw) * 0.6, 1);          // chair, slowly turning, empty
      box(-150, 520, 300, 470, 70, '#48698F', '#6C93C4', 8); for (const [bx, by] of [[-60, 640], [60, 640], [0, 740], [-60, 840], [60, 840]]) circ(bx, by, 10, '#2F4763'); box(-214, 830, 70, 190, 30, '#3B5878'); box(144, 830, 70, 190, 30, '#3B5878'); ctx.restore();
      ctx.save(); ctx.strokeStyle = 'rgba(236,230,217,0.5)'; ctx.lineWidth = 3; for (let i = 0; i <= 4; i++) { const q = i * Math.PI / 8; ctx.beginPath(); ctx.moveTo(390, 832); ctx.lineTo(390 - Math.cos(q) * 78, 832 - Math.sin(q) * 110); ctx.stroke(); } for (const r of [34, 62, 92]) { ctx.beginPath(); ctx.ellipse(390, 832, r * 0.74, r, 0, Math.PI, Math.PI * 1.5); ctx.stroke(); } ctx.restore(); // cobweb
      box(130, 1000, 820, 46, 12, '#8A6A34'); box(170, 1046, 740, 262, 0, '#5E4824'); box(200, 1076, 680, 202, 10, null, '#8A6A34', 5);
      box(345, 1112, 390, 130, 14, C.amber); text('Price boss', 540, 1196, { f: FONT.serif(900), size: 64, align: 'center', color: C.desk });
      box(760, 960, 110, 42, 10, '#59616B'); ctx.save(); ctx.translate(815, 966); ctx.rotate(0.32); box(-9, -150, 18, 150, 8, C.ink); circ(0, -160, 27, C.amber); ctx.restore();
      header('WHO SETS THE PRICE?', 'No boss', seg(t, tBoss - 0.12, tBoss + 0.1), { size: 96 });
    } });
  cue(tBoss, 'thud', { gain: 0.4 });

  // ---------- 8. LAST PRICE: a buyer and a seller shake hands, the deal prints on the tape
  const TP = { x: 50, y: 430, w: 980, h: 190 };
  add({ id: 'D8', at: tIts - 0.05, note: 'trade tape rolls; buyer and seller step in; share and cash swap on "buyer / seller"; handshake on "agreed", $50 prints as the last price',
    draw(lt, d, t) {
      fillAll(C.desk); panel(TP); hypo(84, 480); const done = t > tAgr, shift = E.cam(seg(t, tAgr - 0.05, tAgr + 0.35));
      ctx.save(); rr(TP.x, TP.y, TP.w, TP.h, 28); ctx.clip(); ['$52', '$49', '$51', '$50'].forEach((p, i) => { const x = 190 + i * 235 - 0 * shift + (1 - shift) * 235 - 0, last = i === 3; if (last && shift <= 0) return; if (last) return plate(x, 558, p, 62, { a: shift }); text(p, x, 580, { f: FONT.mono(600), size: 62, align: 'center', color: i === 2 && !done ? C.ink : C.muted }); });
      ctx.restore();
      const lk = seg(t, tLast - 0.1, tLast + 0.15); text('last price', 996, 480, { f: FONT.sans(800), size: 36, align: 'right', color: C.amber, alpha: lk }); 
      if (!done) penCircle(190 + 3 * 235, 558, 92, 50, E.pen(seg(t, tLast - 0.05, tLast + 0.4)) , C.amber, 7, 4);
      const bx = lerp(-260, 262, E.out3(seg(lt, 0, 0.5))), sx = lerp(1340, 818, E.out3(seg(lt, 0.1, 0.6))), s = 1.7, y = 1032 + 5 * Math.sin(t * 2.3);
      const sh = E.inout3(seg(t, tAgr - 0.3, tAgr)), pump = done ? Math.sin((t - tAgr) * 16) * 16 * Math.exp(-(t - tAgr) * 3) : 0;
      const bh = [lerp(bx + 156, 536, sh), lerp(1430, 1262, sh) + pump], shd = [lerp(sx - 156, 544, sh), lerp(1430, 1262, sh) + pump], sw = E.inout3(seg(t, tBuyer, tSeller + 0.05));
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1335); ctx.clip();
      person(bx, y, s, who(0), t, { low: 1, arms: [null, [(bh[0] - bx) / s, (bh[1] - y) / s]], mood: done ? 'happy' : 'flat', look: [0.9, 0.1] });
      person(sx, 1032 + 5 * Math.sin(t * 2.3 + 1), s, who(8, 's'), t, { low: 0, arms: [[(shd[0] - sx) / s, (shd[1] - y) / s], null], mood: done ? 'happy' : 'flat', look: [-0.9, 0.1] }); ctx.restore();
      if (lt > 0.4) { const cx = lerp(262, 818, sw), kx = lerp(818, 262, sw), ar = Math.sin(sw * Math.PI); const al = seg(lt, 0.4, 0.6); ctx.save(); ctx.globalAlpha = al; box(cx - 70, 716 - 46 - ar * 0, 140, 72, 10, C.amber); text('$50', cx, 722, { f: FONT.mono(700), size: 50, align: 'center', color: C.desk }); ticket(kx, 690 + ar * 112, 170, { kind: 'share' }); ctx.restore(); }
      chip('Buyer', 262, 1290, { f: FONT.sans(800), size: 50, align: 'center', bg: C.cool, alpha: seg(t, tBuyer - 0.12, tBuyer + 0.1) }); chip('Seller', 818, 1290, { f: FONT.sans(800), size: 50, align: 'center', bg: '#D8C7A3', alpha: seg(t, tSeller - 0.12, tSeller + 0.1) });
      header('SO WHAT IS A PRICE?', 'The last deal', seg(lt, 0.05, 0.35), { size: 88 });
    } });
  cue(tBuyer, 'slide', { dur: 0.6, gain: 0.2 }); cue(tAgr + 0.05, 'thud', { gain: 0.4 });

  // ---------- 9. TUG OF WAR: buyers pull the price up, sellers pull it down; the candles follow. 10. people swap sides
  const path = [[50, 50.9, 49.7, 50.7], [50.7, 52.2, 50.5, 51.9], [51.9, 52.2, 51.2, 51.5], [51.5, 53.6, 51.4, 53.3], [53.3, 55.2, 53.1, 54.9], [54.9, 55.3, 54.2, 54.5], [54.5, 57, 54.4, 56.7], [56.7, 58.9, 56.5, 58.6],
    [58.6, 58.8, 56.6, 56.9], [56.9, 57.2, 54.5, 54.8], [54.8, 55.6, 54.6, 55.3], [55.3, 55.5, 52, 52.3], [52.3, 52.5, 49.6, 49.9], [49.9, 50.6, 49.7, 50.3], [50.3, 50.4, 47.3, 47.6], [47.6, 47.8, 44.9, 45.2],
    [45.2, 46.6, 45, 46.3], [46.3, 46.5, 45.3, 45.6], [45.6, 46.9, 45.2, 46.6]];
  const { candles } = buildCandles({ legs: path.map(([o, h, l, c]) => ({ o, h, l, c })) });
  const CB = { x: 384, y: 430, w: 646, h: 890 }, ch = makeChart(candles, CB, { axisW: 124 }), V = { i0: -0.8, i1: 22.6, lo: 30, hi: 75 }, CX = 218;
  const rev = (t) => 1 + 7 * E.inout3(seg(t, tBuy + 0.35, tClimb + 0.65)) + 8 * E.inout3(seg(t, tSel + 0.35, tDrop + 0.75)) + 3 * seg(t, tBut + 0.2, tNob - 0.15);
  const priceAt = (r) => { const f = Math.floor(r), q = r - f; return q > 0 && f < candles.length ? formingState(candles[f], E.inout3(q)).c : candles[Math.min(f, candles.length) - 1].c; };
  const tug = (t) => {
    fillAll(C.desk); panel(BOX); const r = rev(t), p = priceAt(r); ch.view = V;
    const up = seg(t, tBuy + 0.1, tBuy + 0.5) * (1 - seg(t, tSel, tSel + 0.35)), dn = seg(t, tSel, tSel + 0.4) * (1 - seg(t, tBut, tBut + 0.3)), y = ch.Y(p), LD = 700, FL = 1236, s = 0.42;
    ch.draw({ view: V, reveal: r, panel: false });
    ctx.save(); ctx.strokeStyle = C.panelEdge; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(384, 452); ctx.lineTo(384, 1298); ctx.stroke(); ctx.restore();
    const rope = (y0, y1) => { ctx.save(); ctx.strokeStyle = '#B79F73'; ctx.lineWidth = 13; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(CX, y0); ctx.lineTo(CX, y1); ctx.stroke(); ctx.strokeStyle = '#7E6A45'; ctx.lineWidth = 3; const o = (y * 1) % 22; for (let q = Math.min(y0, y1) - 22 + (o < 0 ? o + 22 : o); q < Math.max(y0, y1); q += 22) if (q > Math.min(y0, y1)) { ctx.beginPath(); ctx.moveTo(CX - 6, q); ctx.lineTo(CX + 6, q + 9); ctx.stroke(); } ctx.restore(); };
    rope(566, y - 34); rope(y + 34, FL - 10);
    const swap = (k) => E.inout3(seg(t, tBut + 0.35 + k * 0.28, tBut + 1.0 + k * 0.28));
    const tugger = (i, x, top, join, o = {}) => {                  // top: on the ledge; join 0..1 = runs in from the left
      if (join <= 0) return; const eff = top ? up : dn, feet = (top ? LD : FL) + (o.dy || 0), yy = feet - 300 * s, pull = Math.sin(t * 8 + i * 2) * 12 * (0.35 + eff), xx = lerp(top ? -80 : -80, x, E.out3(join));
      const hx = (CX - xx) / s, hy = top ? 66 : 20; person(xx, yy, s, who(i, o.side || (top ? 'b' : 's')), t, { legs: true, walk: join < 1 ? t * 14 : 0, arms: join < 1 ? [null, null] : [[hx, hy + pull], [hx, hy + 48 - pull]], mood: eff > 0.4 ? 'strain' : 'flat', look: [Math.sign(hx) * 0.8, top ? 0.6 : -0.6], rot: join < 1 ? 0 : (top ? -1 : -1) * Math.sign(hx) * 0.10 * (0.4 + eff) * (1 + 0.3 * Math.sin(t * 8 + i)) });
    };
    ctx.save(); rr(BOX.x, BOX.y, BOX.w, BOX.h, 28); ctx.clip();
    const bj = (k) => seg(t, tBuy + 0.0 + k * 0.1, tBuy + 0.4 + k * 0.1), sj = (k) => seg(t, tSel - 0.1 + k * 0.1, tSel + 0.3 + k * 0.1);
    // ledge
    box(60, LD, CX - 60 - 22, 18, 6, C.faint); box(CX + 22, LD, 372 - CX - 22, 18, 6, C.faint); box(60, FL, 312, 12, 6, C.faint);
    const s1 = swap(0), s2 = swap(1), s3 = swap(2), yk = -16 * dn, lift = -26 * up;
    tugger(2, 92, true, bj(1) * (s3 > 0 ? 0 : 1)); tugger(3, 340, true, bj(0)); tugger(0, 146, true, 1, { dy: 0 }); tugger(1, 290, true, 1);
    tugger(6, 92, false, s1 > 0 ? 0 : sj(1), { dy: lift }); tugger(9, 340, false, s2 > 0 ? 0 : sj(0), { dy: lift }); tugger(4, 146, false, 1, { dy: lift }); tugger(7, 290, false, 1, { dy: lift });
    const hop = (k, i, x, up2) => { if (k <= 0) return; if (k >= 1) return tugger(i, x, up2, 1, { side: up2 ? 'b' : 's' }); const q = up2 ? k : 1 - k, yy = lerp(FL, LD, q) - 300 * s - Math.sin(k * Math.PI) * 40; person(x + Math.sin(k * Math.PI) * (x < CX ? -10 : 12), yy, s, who(i, (k > 0.5) === up2 ? 'b' : 's'), t, { legs: true, walk: t * 16, arms: [[-86, -120], [86, -120]], mood: 'oh', look: [0, up2 ? -1 : 1], rot: 0.14 * Math.sin(k * Math.PI * 2) }); };
    hop(s1, 6, 92, true); hop(s2, 9, 340, true); hop(s3, 2, 92, false); ctx.restore();
    // the price block, level with the live candle
    const lx = ch.X(Math.max(0, Math.ceil(r) - 1)); ctx.save(); ctx.setLineDash([8, 10]); ctx.strokeStyle = C.amber; ctx.globalAlpha = 0.75; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(CX + 80, y); ctx.lineTo(lx - 14, y); ctx.stroke(); ctx.restore();
    box(CX - 82, y - 42, 164, 84, 16, C.amber); text(usd(p), CX, y + 21, { f: FONT.mono(700), size: 60, align: 'center', color: C.desk });
    return { y, r };
  };
  add({ id: 'T9', at: tBuy - 0.06, note: 'tug of war: more buyers run in and haul the price block up with the candles ("climbs"); then sellers haul it down ("drops")',
    draw(lt, d, t) { tug(t); const b = t > tSel - 0.1;
      const a1 = seg(t, tBuy - 0.02, tBuy + 0.2) , a2 = seg(t, tSel - 0.1, tSel + 0.1); chip('Buyers', CX, 476, { f: FONT.sans(800), size: 42, align: 'center', bg: C.cool, alpha: a1 }); chip('Sellers', CX, 1284, { f: FONT.sans(800), size: 42, align: 'center', bg: '#D8C7A3', alpha: a1 });
      header('A TUG OF WAR', b ? 'Sellers pull down' : 'Buyers pull up', b ? a2 : seg(lt, 0.05, 0.3), { size: 72 }); } });
  cue(tBuy + 0.4, 'slide', { dur: 1.4, gain: 0.25 }); cue(tClimb + 0.6, 'pop', { gain: 0.3 }); cue(tSel + 0.4, 'slide', { dur: 1.6, gain: 0.25 }); cue(tDrop + 0.7, 'thud', { gain: 0.35 });
  add({ id: 'M10', at: tBut - 0.05, note: 'same tug: people change shirts and sides on "change their minds"; price wobbles; an empty "?" candle slot on "nobody knows"',
    draw(lt, d, t) { const o = tug(t); chip('Buyers', CX, 476, { f: FONT.sans(800), size: 42, align: 'center', bg: C.cool }); chip('Sellers', CX, 1284, { f: FONT.sans(800), size: 42, align: 'center', bg: '#D8C7A3' });
      const k = E.out3(seg(t, tNob - 0.12, tNob + 0.2)); if (k > 0) { const x = ch.X(20.6), y = ch.Y(46.6), w = 60, h = 210, pu = 1 + 0.03 * Math.sin(t * 6); ctx.save(); ctx.globalAlpha = k; ctx.translate(x, y); ctx.scale(pu, pu); ctx.fillStyle = C.panel; ctx.setLineDash([14, 10]); ctx.strokeStyle = C.amber; ctx.lineWidth = 5; rr(-w / 2, -h / 2, w, h, 12); ctx.fill(); ctx.stroke(); text('?', 0, 28, { f: FONT.serif(900), size: 80, align: 'center', color: C.amber }); ctx.restore(); }
      const n = t > tNob - 0.12; header(n ? 'WHAT COMES NEXT?' : 'ANY MINUTE', n ? 'Nobody knows' : 'People switch sides', n ? k : seg(lt, 0.05, 0.3), { size: 76 }); } });
  for (let k = 0; k < 3; k++) cue(tBut + 0.6 + k * 0.28, 'pop', { gain: 0.22 }); cue(tNob, 'tock', { gain: 0.35 });

  // ---------- 11. THAT'S YOU: alone with the ticket you would pay $50; then everyone shows up
  add({ id: 'Y11', at: tYou - 0.06, note: '"You" look at the ticket alone and think $50; on "everyone else" the crowd pops up behind, your eyes widen and the thought jumps to $90',
    draw(lt, d, t) {
      fillAll(C.desk); const e = seg(t, tEv - 0.15, tEv + 0.4), wow = t > tEv - 0.02, j = bell(t, tEv, 0.35) * 26;
      if (e > 0) { const XS = [90, 270, 810, 990, 180, 360, 720, 900]; [4, 5, 6, 7, 0, 1, 2, 3].forEach((i) => { const x = XS[i], bk = i >= 4, k = E.out3(seg(t, tEv - 0.15 + (i % 4) * 0.06, tEv + 0.2 + (i % 4) * 0.06)); if (k <= 0) return; const L1 = x < 540; person(x, (bk ? 930 : 1120) + (1 - k) * 500 - Math.abs(Math.sin(t * 5 + i * 1.7)) * 16, bk ? 0.9 : 1, who(i + 1), t, { feet: !bk, arms: L1 ? [null, [80, -180 + 14 * Math.sin(t * 7 + i)]] : [[-80, -180 + 14 * Math.sin(t * 7 + i)], null], mood: i % 3 ? 'open' : 'oh', look: [L1 ? 0.8 : -0.8, -0.7] }); }); }
      ticket(540, 560, 430, { rot: 0.04 * Math.sin(t * 2.4) });
      const me = { skin: SKIN[2], hair: HAIR[4], style: 0, shirt: C.ink, seed: 3 };
      person(540, 1150 - j, 1.5, me, t, { arms: [[-96, 190], [96, 190]], mood: wow ? 'open' : 'flat', look: [0, -0.9] });
      text('Hypothetical example', 70, 385, { f: FONT.sans(700), size: 30, color: C.muted });
      chip('You', 540, 1290, { f: FONT.sans(800), size: 56, align: 'center' });
      const v = wow ? 90 : 50, px = 540, py = 752; plate(px, py, usd(lerp(50, 90, E.out3(seg(t, tEv, tEv + 0.4)))), 92, { dir: wow ? 1 : 0, sc: 1 + 0.18 * bell(t, tEv, 0.35) });
      header('SOUND FAMILIAR?', t < tEv - 0.1 ? 'Just you' : 'Everyone wants it', t < tEv - 0.1 ? seg(lt, 0.05, 0.3) : seg(t, tEv - 0.1, tEv + 0.15), { size: 78 });
    } });
  cue(tEv, 'thud', { gain: 0.35 });

  // ---------- 12. ANSWER: the teacher steps forward; the ticket waits for your number
  add({ id: 'A12', at: tEnd - 0.12, trans: 'fade', note: 'teacher centred; the last ticket with an empty price and a blinking cursor for the viewer to fill in',
    draw(lt, d, t) {
      fillAll(C.desk); text('Your limit?', 540, 262, { f: FONT.serif(900, true), size: 104, align: 'center', color: C.amber });
      const r = rise(lt, 0.2, 0.35); ctx.save(); ctx.globalAlpha = r.a; ctx.translate(0, r.dy); ticket(540, 985, 520, { rot: -0.03 + 0.02 * Math.sin(t * 2.2) });
      const sc = 1 + 0.06 * bell(t, tMost - 0.05, 0.4); ctx.save(); ctx.translate(540, 1218); ctx.scale(sc, sc); box(-240, -78, 480, 156, 34, C.panel, C.amber, 7); text('$', -186, 42, { f: FONT.mono(700), size: 112, color: C.ink }); for (let i = 0; i < 3; i++) box(-92 + i * 102, 36, 80, 9, 4, C.faint); if (Math.sin(t * 8) > -0.2) box(-90 + 102 * Math.floor(((t * 1.6) % 3)), -48, 9, 78, 4, C.amber); ctx.restore(); ctx.restore();
    } });
  cue(tMost, 'tock', { gain: 0.3 });

  const bubble = [
    { t: tUp2 + 0.25, ...BUB, enter: true, look: 'chart', side: -1 },
    { t: tOnly, ...BUB, look: 'cam', side: -1, dur: 0.3 }, { t: tTake, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: tSame, ...BUB, look: 'cam', side: -1, dur: 0.3 }, { t: tBuy + 0.3, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: tNob, ...BUB, look: 'cam', side: -1, dur: 0.3 }, { t: tEv, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: tEnd + 0.45, ...BUB_CENTER, y: 575, r: 222, look: 'cam', dur: 0.55 },
  ];
  return { shots, cues, bubble };
}
