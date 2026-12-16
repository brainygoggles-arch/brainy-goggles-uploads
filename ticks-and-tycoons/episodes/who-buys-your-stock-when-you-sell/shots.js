// tt-0009 "You hit sell. Who just bought your stock?": a small whodunit. A hand in a dark wall slot takes your share; three
// suspects stand in a lineup (company, stranger, trading firm); an old bike shows who really buys; a candle opens into two-sided trades.
// Colour code: sellers wear sand (you: off-white), buyers wear blue. Green/red = price direction only.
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

// ---------------------------------------------------------------- props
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

/** paper share certificate, centre x,y, width w */
function share(x, y, w, { rot = 0, a = 1 } = {}) {
  scene(x, y, w / 560, () => {
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(-280, -113, 560, 250, 22); ctx.fill();
    box(-280, -125, 560, 250, 22, '#E5DCC6'); box(-262, -107, 524, 214, 14, null, C.amber, 8);
    text('1 SHARE', 0, 36, { f: FONT.serif(900), size: 106, align: 'center', color: C.desk });
  }, a, rot);
}
/** the old bike. origin = ground under the middle; wheels r 92 at x -150 / 150. spin = wheel angle */
function bike(x, y, s, { spin = 0, a = 1, rot = 0, col = '#C9853F' } = {}) {
  scene(x, y, s, () => {
    for (const wx of [-150, 150]) {
      ctx.strokeStyle = '#59616B'; ctx.lineWidth = 4; for (let i = 0; i < 6; i++) { const q = spin + i * Math.PI / 6; ctx.beginPath(); ctx.moveTo(wx - Math.cos(q) * 84, -94 - Math.sin(q) * 84); ctx.lineTo(wx + Math.cos(q) * 84, -94 + Math.sin(q) * 84); ctx.stroke(); }
      ctx.strokeStyle = '#B9B3A6'; ctx.lineWidth = 15; ctx.beginPath(); ctx.arc(wx, -94, 86, 0, TAU); ctx.stroke(); circ(wx, -94, 12, C.ink);
    }
    line([[-150, -94], [-10, -94], [108, -226], [-62, -226], [-150, -94]], col, 17); line([[-10, -94], [-76, -268]], col, 17); line([[150, -94], [98, -282]], col, 17);
    line([[98, -282], [78, -296], [66, -292]], C.ink, 14); line([[98, -282], [124, -300], [136, -282]], C.ink, 14); box(-122, -286, 92, 24, 12, C.ink);                       // bars, saddle
    circ(-10, -94, 24, '#59616B'); const p = spin; line([[-10 - Math.cos(p) * 40, -94 - Math.sin(p) * 40], [-10 + Math.cos(p) * 40, -94 + Math.sin(p) * 40]], C.ink, 9);
  }, a, rot);
}
/** paper tag on a string */
function tag(x, y, str, { rot = 0, size = 44, a = 1, bg = C.amber } = {}) { const w = measure(str, FONT.sans(900), size) + 76; scene(x, y, 1, () => { line([[0, -44], [0, 0]], C.muted, 5); ctx.translate(0, 34); box(-w / 2, -size * 0.78, w, size * 1.56, 14, bg); circ(-w / 2 + 22, 0, 8, C.desk); text(str, 13, size * 0.36, { f: FONT.sans(900), size, align: 'center', color: C.desk }); }, a, rot); }
/** the company: an office tower with a face. origin = ground centre, 300 wide, 560 tall */
function tower(x, y, s, t, { look = [0, 0], a = 1, lit = 1, mood = 'flat', legs = true } = {}) {
  scene(x, y, s, () => {
    if (legs) for (const q of [-60, 60]) { line([[q, -60], [q, -14]], '#48525E', 26); box(q - 30, -18, 66, 22, 11, C.ink); }
    box(-150, -600, 300, 548, 16, '#3B4754', '#59677A', 7); box(-110, -648, 220, 52, 10, '#3B4754', '#59677A', 7); line([[0, -652], [0, -704]], '#59677A', 8); circ(0, -708, 11, C.amber);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const on = rnd(r * 7 + c * 3 + 2) > 0.35; box(-122 + c * 65, -318 + r * 62, 48, 40, 6, on && lit > 0.5 ? '#E0C07A' : '#2A333D'); }
    const bl = (t * 0.8 + 0.4) % 3 < 0.1 ? 0.1 : 1; for (const ex of [-50, 50]) { ell(ex, -472, 34, 38 * bl, '#F4EFE6'); if (bl > 0.5) circ(ex + look[0] * 14, -472 + look[1] * 14, 16, '#1D1410'); }
    line(mood === 'happy' ? [[-34, -400], [-14, -386], [14, -386], [34, -400]] : [[-28, -392], [28, -392]], '#F4EFE6', 9);
  }, a);
}
/** a dark hand reaching down from (x,y0) to grip something at (x,y) */
function shadowHand(x, y0, y, k) {
  if (k <= 0) return; const yy = lerp(y0 - 40, y, k);
  line([[x, y0 - 160], [x, yy - 62]], '#59616B', 92); line([[x, y0 - 160], [x, yy - 62]], '#2A3139', 80);
  box(x - 62, yy - 96, 124, 34, 12, C.faint); box(x - 70, yy - 70, 140, 84, 32, '#3A434D', '#59616B', 5);
  for (let i = 0; i < 4; i++) box(x - 68 + i * 35, yy - 18, 31, 76, 15, '#3A434D', '#59616B', 5);
}
/** pointing hand (index finger up), tip at x,y */
function pointer(x, y, s, a = 1) { scene(x, y, s, () => { box(-24, 0, 48, 150, 24, SKIN[2], C.desk, 6); box(-62, 96, 140, 120, 40, SKIN[2], C.desk, 6); box(-20, 60, 40, 80, 0, SKIN[2]); for (const q of [26, 50]) line([[q - 12, 110], [q - 12, 144]], '#B98F72', 5); line([[-56, 150], [-26, 120]], SKIN[2], 34); box(-58, 206, 130, 70, 12, C.ink, C.desk, 6); }, a); }
/** your phone. x = centre, y = top edge. press 0..1 = button down; state: text under the button */
function phone(x, y, press, { btn = 'SELL', status = '', sk = 0, w = 440 } = {}) {
  box(x - w / 2, y, w, 900, 52, '#090A0B', '#59616B', 8); box(x - w / 2 + 22, y + 22, w - 44, 860, 34, '#1B2026'); box(x - 60, y + 34, 120, 16, 8, '#090A0B');
  text('Your app', x, y + 110, { f: FONT.sans(800), size: 44, align: 'center', color: C.muted });
  scene(x, y + 220, 1 - 0.07 * press, () => { box(-160, -62, 320, 136, 34, '#A97A22'); box(-160, -70 + 10 * press, 320, 132, 34, press > 0.5 ? '#FFD07A' : C.amber); text(btn, 0, 22 + 10 * press, { f: FONT.sans(900), size: 80, align: 'center', color: C.desk }); });
  if (status) text(status, x, y + 375, { f: FONT.sans(800), size: 58, align: 'center', alpha: sk });
}
/** the wall slot: a dark hatch. eyes 0..1 open */
function slot(y, t, { eyes = 0, look = [0, 0], lid = 0, web = 0 } = {}) {
  box(150, y - 28, 780, 236, 30, '#2A3139', '#59616B', 6); box(190, y, 700, 180, 18, '#050607', C.amber, 7);
  for (const [bx, by] of [[172, y - 6], [908, y - 6], [172, y + 186], [908, y + 186]]) circ(bx, by, 8, '#59616B');
  if (eyes > 0) { ctx.save(); rr(194, y + 4, 692, 172, 15); ctx.clip(); const bl = (t * 0.9 + 0.2) % 2.3 < 0.1 ? 0.12 : 1; for (const ex of [262, 342]) { ell(ex, y + 84, 32, 36 * eyes * bl, '#F4EFE6'); if (bl > 0.5 && eyes > 0.4) circ(ex + look[0] * 14, y + 84 + look[1] * 14, 15, '#1D1410'); } ctx.restore(); }
  if (web) { ctx.save(); ctx.globalAlpha *= web; for (const q of [0, 0.4, 0.8, 1.2, 1.57]) line([[194, y + 4], [194 + Math.cos(q) * 150, y + 4 + Math.sin(q) * 150]], 'rgba(236,230,217,0.45)', 3); ctx.strokeStyle = 'rgba(236,230,217,0.45)'; for (const r of [50, 90, 128]) { ctx.beginPath(); ctx.arc(194, y + 4, r, 0, Math.PI / 2); ctx.stroke(); } ctx.restore(); }
  if (lid > 0) { ctx.save(); rr(194, y + 4, 692, 172, 15); ctx.clip(); ctx.fillStyle = '#3A434D'; ctx.fillRect(190, y, 700, 180 * lid); for (let i = 1; i < 6; i++) line([[194, y + 180 * lid - i * 30], [886, y + 180 * lid - i * 30]], '#2A3139', 5); ctx.restore(); }
}
/** little phone held in a hand */
const mini = (x, y, str, bg, k = 1) => { box(x - 48, y - 88, 96, 176, 18, '#090A0B', C.muted, 5); box(x - 38, y - 18, 76, 46, 12, bg); text(str, x, y + 14, { f: FONT.sans(900), size: 26, align: 'center', color: C.desk }); };

export function buildShots() {
  const shots = [], cues = [], add = (s) => shots.push(s), cue = (t, type, o = {}) => cues.push({ t, type, ...o });
  const nth = (word, ln, n) => T.words.filter((w) => w.line === ln && w.w.toLowerCase().replace(/[^a-z']/g, '') === word)[n].s;
  const tSell = Wd('sell', 0), tWho = Wd('who', 0), tBought = Wd('bought', 0), tYou0 = nth('you', 0, 1);
  const tQ = L(1), tPoint = Wd('point', 1), tCo = Wd('company', 2), tStr = Wd('stranger', 2), tBig = Wd('big', 2), tFirm = Wd('firm', 2);
  const tB = L(3), tOld = Wd('old', 3), tDoes = Wd('does', 3), tFac = Wd('factory', 3), tBack = Wd('back', 3), tNope = Wd('nope', 3);
  const tKid = L(4), tStreet = Wd('street', 4), tSt = L(5), tSame = Wd('same', 5), tCo2 = Wd('company', 5), tUsu = Wd('usually', 5), tIsnt = Wd("isn't", 5), tDeal = Wd('deal', 5);
  const tYB = L(6), tPers = Wd('person', 6), tJust = Wd('just', 6), tF = L(7), tFirm2 = Wd('firm', 7), tBuying = Wd('buying', 7), tSelling = Wd('selling', 7), tDay = Wd('all', 7), tJob = Wd('job', 7);
  const tLook = L(8), tChart = Wd('chart', 8), tEvery = Wd('every', 8), tTwo = Wd('two', 8), tOne1 = L(9), tSells = Wd('sells', 9), tOne2 = nth('one', 9, 1), tBuys = Wd('buys', 9);
  const tNo = L(10), tNoS = nth('no', 10, 1), tSale = Wd('sale', 10), tThat = L(11), tWait = Wd('wait', 11), tSome = Wd('somebody', 11), tWant = Wd('wanted', 11), tBuy = Wd('buy', 11);
  const tEnd = L(12), tLast = Wd('last', 12), tYou2 = Wd('you', 12), tSold = Wd('sold', 12), tGot = Wd('got', 12);

  // ---------- 1. HOOK: thumb on SELL, the share flies up, a hand in the dark takes it
  const SY = 440;
  const wall = () => { fillAll(C.desk); ctx.strokeStyle = '#171B1F'; ctx.lineWidth = 5; for (let r = 0; r < 20; r++) { const y = 412 + r * 78; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); for (let c = 0; c < 7; c++) { const x = c * 180 + (r % 2 ? 90 : 0); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 78); ctx.stroke(); } } };
  const thumb = (t, t0) => { const d = E.inout3(seg(t, t0 - 0.55, t0)), aw = E.inout3(seg(t, t0 + 0.25, t0 + 0.85)), x = lerp(760, 610, d) + 760 * aw, y = lerp(1330, 1142, d) + 560 * aw; line([[x, y], [x + 60, y + 90]], C.desk, 134); line([[x + 60, y + 90], [x + 420, y + 560]], C.desk, 134); line([[x, y], [x + 60, y + 90]], SKIN[2], 120); line([[x + 60, y + 90], [x + 420, y + 560]], SKIN[2], 120); scene(x - 6, y - 10, 1, () => box(-30, -36, 56, 66, 26, '#F0D3BF'), 1, -0.55); };
  add({ id: 'H1', at: 0, note: 'thumb drops on SELL from frame 0; on "sell" the share shoots out of the phone; eyes open in the dark slot on "who"; a hand takes it on "bought"; eyes look at you on "you"',
    draw(lt, d, t) {
      wall(); const up = E.out3(seg(t, tSell - 0.02, tSell + 0.7)), grab = E.inout3(seg(t, tWho + 0.05, tBought + 0.05)), pull = E.in3(seg(t, tBought + 0.14, tYou0 - 0.02));
      const sy = lerp(lerp(1010, 745, up) + 12 * Math.sin(t * 5) * (1 - pull), 330, pull);
      slot(SY, t, { eyes: E.out3(seg(t, tWho - 0.15, tWho + 0.05)), look: t < tYou0 - 0.05 ? [0.7, 0.9] : [0.5, 0.5] });
      ctx.save(); ctx.beginPath(); ctx.rect(194, pull > 0.02 ? SY + 4 : 0, 692, 1500); ctx.clip();
      if (t > tSell - 0.02) share(570, sy, 400, { rot: (0.05 * Math.sin(t * 4)) * (1 - pull) });
      ctx.save(); if (pull <= 0.02) { ctx.beginPath(); ctx.rect(194, SY + 4, 692, 1500); ctx.clip(); } shadowHand(570, SY - 10, lerp(680, sy - 88, pull > 0 ? 1 : 0) + 0, grab); ctx.restore(); ctx.restore();
      if (pull > 0.02 || grab > 0) { ctx.save(); ctx.strokeStyle = C.amber; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(206, SY); ctx.lineTo(874, SY); ctx.stroke(); ctx.restore(); }
      const pr = bell(t, tSell - 0.12, 0.4); phone(540, 900 + 6 * Math.sin(t * 3), pr > 0.3 ? 1 : 0, {}); thumb(t, tSell - 0.02);
      hookHeadline('You hit sell.', 'Who just bought it?', { y: 215, size: 100, maxW: 900 });
    } });
  cue(tSell, 'tock', { gain: 0.45 }); cue(tSell + 0.1, 'slide', { dur: 0.5, gain: 0.3 }); cue(tWho - 0.05, 'pop', { gain: 0.25 }); cue(tBought + 0.1, 'slide', { dur: 0.4, gain: 0.35 });

  // ---------- 2. THE LINEUP: three dark suspects, a finger that waits for your guess, then the lights
  const XS = [205, 540, 875], lights = [tCo - 0.12, tStr - 0.1, tBig - 0.05], names = ['The company', 'A stranger', 'Trading firm'];
  add({ id: 'Q2', at: tQ - 0.06, note: 'lineup wall with three dark figures; a pointing hand hops between them through the pause; each lights up on its name',
    draw(lt, d, t) {
      fillAll('#0B0C0E'); box(40, 430, 1000, 890, 28, '#14181C', C.panelEdge, 3);
      ctx.save(); rr(40, 430, 1000, 890, 28); ctx.clip(); for (let i = 0; i < 7; i++) line([[40, 520 + i * 100], [1040, 520 + i * 100]], '#20262C', i % 2 ? 4 : 9);
      const on = (i) => E.out3(seg(t, lights[i], lights[i] + 0.2));
      XS.forEach((x, i) => { const k = on(i); if (k > 0) { ctx.save(); ctx.globalAlpha = 0.16 * k; ctx.fillStyle = C.ink; ctx.beginPath(); ctx.moveTo(x - 30, 420); ctx.lineTo(x + 30, 420); ctx.lineTo(x + 165, 1250); ctx.lineTo(x - 165, 1250); ctx.closePath(); ctx.fill(); ctx.restore(); }
        ell(x, 1236, 150, 22, k > 0.5 ? '#3A434D' : '#1B2026');
        ctx.save(); ctx.filter = `brightness(${lerp(0.3, 1, k).toFixed(3)})`; const hop = bell(t, lights[i], 0.3) * 22, sway = 5 * Math.sin(t * 2.6 + i * 2);
        if (i === 0) tower(x + sway * 0.4, 1240 - hop, 0.82, t, { look: [0.4 * Math.sin(t * 2), 0.2], mood: k > 0.5 ? 'happy' : 'flat' });
        if (i === 1) person(x + sway, 830 - hop, 0.66 * 1.0, who(0), t, { arms: [null, k > 0.5 ? [112, -60 + 16 * Math.sin(t * 12)] : null], mood: k > 0.5 ? 'happy' : 'flat', look: [0.5 * Math.sin(t * 2.2), 0] });
        if (i === 2) person(x + sway, 830 - hop, 0.66 * 1.0, who(8, 'b'), t, { headset: true, arms: [[-96, 110], [96, 110]], mood: 'flat', look: [0.5 * Math.sin(t * 2 + 2), 0] });
        ctx.restore();
        if (i === 2) { ctx.save(); ctx.filter = `brightness(${lerp(0.3, 1, k).toFixed(3)})`; box(x - 100, 890, 200, 130, 12, '#2A333D', C.muted, 5); line([[x - 80, 985], [x - 45, 950], [x - 10, 970], [x + 30, 920], [x + 80, 940]], C.cool, 7); ctx.restore(); }
        const c = seg(t, lights[i] - 0.02, lights[i] + 0.15); box(x - 44, 452, 88, 88, 44, k > 0.5 ? C.amber : '#2A333D'); text(String(i + 1), x, 515, { f: FONT.mono(700), size: 54, align: 'center', color: k > 0.5 ? C.desk : C.muted });
        chip(names[i], x, 1285, { f: FONT.sans(800), size: 44, align: 'center', bg: C.ink, alpha: c, pad: 10 }); });
      ctx.restore();
      const pA = seg(t, tPoint - 0.2, tPoint) * (1 - seg(t, lights[0] - 0.05, lights[0] + 0.1)), h = Math.max(0, (t - tPoint) / 0.42), n = Math.floor(h), fr = E.inout3(clamp((h - n) * 1.7)), seq = [0, 1, 2, 1, 0, 1, 2], px = lerp(XS[seq[n % 7]], XS[seq[(n + 1) % 7]], fr);
      pointer(px, 1085 - 30 * Math.sin(Math.PI * fr) , 0.92, pA);
      header('WHO TOOK YOUR SHARE?', 'Point at one', seg(lt, 0.02, 0.22), { size: 92 });
    } });
  cue(tPoint, 'pop', { gain: 0.3 }); lights.forEach((x) => cue(x + 0.05, 'tock', { gain: 0.4 }));

  // ---------- 3. THE BIKE: you push it to the factory; the gate slams. One street, the camera follows.
  const GY = 1235;
  const house = (x, w, h, c, r) => { box(x, GY - h, w, h, 6, c); ctx.fillStyle = r; ctx.beginPath(); ctx.moveTo(x - 24, GY - h); ctx.lineTo(x + w / 2, GY - h - 110); ctx.lineTo(x + w + 24, GY - h); ctx.closePath(); ctx.fill(); box(x + 34, GY - h + 50, 62, 70, 6, '#E0C07A'); box(x + w - 96, GY - h + 50, 62, 70, 6, '#2A333D'); box(x + w / 2 - 34, GY - 120, 68, 120, 6, '#14181C'); };
  const sky = () => { fillAll('#12161B'); for (let i = 0; i < 26; i++) circ(rnd(i) * 1080, 400 + rnd(i + 40) * 330, 2 + rnd(i + 80) * 2.5, '#4A5058'); };
  const road = (off) => { ctx.fillStyle = '#1B2026'; ctx.fillRect(0, GY, W, 800); ctx.fillStyle = '#2A3139'; ctx.fillRect(0, GY, W, 14); for (let i = -1; i < 9; i++) box(i * 180 - (((off % 180) + 180) % 180), GY + 66, 96, 12, 6, '#3A434D'); };
  add({ id: 'B3', at: tB - 0.06, note: 'you beside the old bike with a "For sale" tag; you roll it to the bike factory on "bike factory"; the gate slams on "Nope"',
    draw(lt, d, t) {
      sky(); const m = E.cam(seg(t, tOld + 0.35, tBack - 0.1)), cam = 1010 * m, bx = 640 + 720 * m, shut = E.in3(seg(t, tNope - 0.1, tNope + 0.06)), jolt = t > tNope + 0.06 ? 12 * Math.sin((t - tNope) * 60) * Math.exp(-(t - tNope) * 9) : 0;
      ctx.save(); ctx.translate(-cam * 0.5, 0); house(60, 280, 330, '#27313B', '#3B4754'); house(430, 300, 400, '#222B34', '#48525E'); ctx.restore(); road(cam);
      ctx.save(); ctx.translate(-cam, jolt);
      // factory
      const FX = 1500; box(FX, GY - 560, 620, 560, 10, '#39434E', '#59677A', 6); ctx.fillStyle = '#48525E'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(FX + i * 206, GY - 560); ctx.lineTo(FX + i * 206, GY - 680); ctx.lineTo(FX + 206 + i * 206, GY - 560); ctx.closePath(); ctx.fill(); }
      box(FX + 400, GY - 800, 70, 240, 6, '#59677A'); for (let i = 0; i < 4; i++) { const q = (t * 0.5 + i / 4) % 1; ctx.save(); ctx.globalAlpha = 0.4 * (1 - q); circ(FX + 435 + q * 90, GY - 820 - q * 130, 24 + q * 34, C.muted); ctx.restore(); }
      box(FX + 50, GY - 520, 500, 92, 12, C.ink); text('BIKE FACTORY', FX + 300, GY - 455, { f: FONT.sans(900), size: 58, align: 'center', color: C.desk });
      box(FX + 40, GY - 390, 500, 390, 6, '#0B0C0E', C.muted, 7); circ(FX + 290, GY - 320, 40, '#E0C07A'); box(FX + 110, GY - 90, 360, 22, 6, '#48525E'); bike(FX + 290, GY - 90, 0.62, { col: '#48698F' });
      if (shut > 0) { ctx.save(); ctx.beginPath(); ctx.rect(FX + 44, GY - 386, 492, 386); ctx.clip(); ctx.fillStyle = '#59616B'; ctx.fillRect(FX + 40, GY - 390, 500, 390 * shut); for (let i = 0; i < 8; i++) line([[FX + 40, GY - 390 + 390 * shut - i * 48], [FX + 540, GY - 390 + 390 * shut - i * 48]], '#48525E', 6); ctx.save(); ctx.translate(FX + 290, GY - 390 + 390 * shut - 190); ctx.rotate(-0.06); box(-175, -78, 350, 156, 18, C.amber); text('Nope', 0, 42, { f: FONT.serif(900, true), size: 124, align: 'center', color: C.desk }); ctx.restore(); ctx.restore(); }
      // you + bike
      const w = t * 11 * (m > 0.01 && m < 0.99 ? 1 : 0), yx = bx - lerp(330, 262, m); person(yx, GY - 300 * 1.32 - 6 * Math.abs(Math.sin(w)), 1.32, ME, t, { legs: true, walk: w, arms: m > 0.01 ? [null, [140, 110]] : [null, [100, -70 + 12 * Math.sin(t * 8)]], mood: t > tNope ? 'oh' : 'happy', look: [0.9, t > tNope ? -0.2 : 0.2] });
      bike(bx, GY, 1.12, { spin: (bx - 640) / 100 }); tag(bx - 30, GY - 236, 'FOR SALE', { rot: 0.1 * Math.sin(t * 4), size: 46 });
      ctx.restore();
      hypo(70, 395); const f = t > tFac - 0.25; header(f ? 'BACK TO THE MAKER?' : 'FIRST, AN OLD BIKE', f ? 'Will they buy?' : 'You sell it', f ? seg(t, tFac - 0.25, tFac) : seg(lt, 0.05, 0.3), { size: 88 });
    } });
  cue(tOld + 0.4, 'slide', { dur: 1.2, gain: 0.25 }); cue(tNope, 'slam', { gain: 0.45 });

  // ---------- 4. THE KID rides off with it
  add({ id: 'K4', at: tKid - 0.04, note: 'the kid down the street rides your old bike past the houses, you wave behind',
    draw(lt, d, t) {
      sky(); const off = 300 + lt * 620; for (let i = 0; i < 7; i++) { const x = i * 400 - off * 0.7; house(x, 270 + (i % 3) * 20, 320 + (i % 2) * 90, i % 2 ? '#27313B' : '#222B34', i % 2 ? '#3B4754' : '#48525E'); } road(off);
      const yx = lerp(330, -60, E.in3(seg(lt, 0, 1.6))); person(yx, GY - 300 * 1.0, 1.0, ME, t, { legs: true, arms: [null, [90, -150 + 24 * Math.sin(t * 12)]], mood: 'open', look: [0.9, 0] });
      const kx = lerp(560, 640, E.out3(seg(lt, 0, 1.2))), s = 1.5, sp = t * 10, bob = 5 * Math.sin(t * 10), K = { skin: SKIN[1], hair: HAIR[0], style: 2, shirt: BLUE[1], seed: 6 };
      const foot = (ph) => [kx + (-10 + Math.cos(sp + ph) * 40) * s, GY + (-94 + Math.sin(sp + ph) * 40) * s], hip = [kx - 76 * s, GY - 290 * s + bob];
      const leg = (ph, c) => { const [fx, fy] = foot(ph), mx = (hip[0] + fx) / 2 + 74, my = (hip[1] + fy) / 2 - 34; line([[hip[0], hip[1]], [mx, my], [fx, fy]], c, 46); line([[fx - 10, fy + 8], [fx + 28, fy + 8]], C.ink, 26); };
      leg(Math.PI, '#2A333D'); bike(kx, GY, s, { spin: sp }); person(kx - 30, GY - 625 + bob, 0.98, K, t, { torso: true, rot: 0.22, low: 1, arms: [[150, 160], [178, 153]], mood: 'open', look: [0.7, 0], helmet: true }); leg(0, '#3B444F');
      tag(kx - 40, GY - 300, 'SOLD', { rot: 0.28 + 0.15 * Math.sin(t * 9), size: 50 }); for (let i = 0; i < 4; i++) { const q = (t * 2.2 + i * 0.25) % 1; line([[230 - q * 220, 800 + i * 110], [130 - q * 220, 800 + i * 110]], 'rgba(236,230,217,0.28)', 6); }
      hypo(70, 395); header('SO WHO BUYS IT?', 'The kid does', seg(lt, 0.02, 0.22), { size: 92 });
    } });
  cue(tKid + 0.05, 'pop', { gain: 0.35 });

  // ---------- 5. SAME WITH STOCKS: you and a buyer do the deal; the company stands outside the circle
  add({ id: 'S5', at: tSt - 0.05, note: 'bike turns into a share; it passes from you to a dark buyer; pen ring = "the deal"; the company tower steps out of it, dimmed, on "usually isn\'t"',
    draw(lt, d, t) {
      fillAll(C.desk); panel(BOX); ctx.save(); rr(BOX.x, BOX.y, BOX.w, BOX.h, 28); ctx.clip();
      const out = E.cam(seg(t, tUsu - 0.1, tIsnt + 0.35)), k = E.inout3(seg(t, tSt + 0.1, tSt + 0.5)), pass = E.inout3(seg(t, tSame - 0.1, tCo2 - 0.1));
      tower(lerp(540, 540, out), lerp(1010, 818, out), lerp(0.8, 0.5, out), t, { look: [lerp(0, 0, out), lerp(0.9, 0.2, out)], a: seg(t, tSt + 0.2, tSt + 0.5) * lerp(1, 0.75, out), lit: 1 - out, legs: true });
      ctx.fillStyle = '#14181C'; ctx.fillRect(50, 1010 + 60 * 0, 980, 400); box(50, 1004, 980, 8, 0, C.panelEdge);
      penCircle(540, 1072, 462, 228, E.pen(seg(t, tUsu - 0.05, tDeal - 0.05)), C.amber, 8, 5);
      person(265, 985, 0.86, ME, t, { feet: true, arms: [null, [150, 66]], mood: 'happy', look: [0.8, 0.1] });
      ctx.save(); ctx.filter = 'brightness(0.42)'; person(815, 985, 0.86, who(0), t, { arms: [[-150, 66], null], mood: 'flat', look: [-0.8, 0.1] }); ctx.restore(); text('?', 815, 1180, { f: FONT.serif(900, true), size: 130, align: 'center', color: C.amber });
      const x = lerp(415, 665, pass), y = 1035 - 60 * Math.sin(pass * Math.PI) + 4 * Math.sin(t * 4); if (k < 1) bike(x, 1140, 0.5 * (1 - k) + 0.02, { a: 1 - k }); if (k > 0) share(x, y, 210 * k, { rot: 0.04 * Math.sin(t * 3) });
      chip('You', 265, 1232, { f: FONT.sans(800), size: 46, align: 'center', alpha: seg(lt, 0.1, 0.3), bg: C.ink }); chip('Your buyer', 815, 1232, { f: FONT.sans(800), size: 46, align: 'center', bg: C.cool, alpha: seg(lt, 0.2, 0.4) });
      ctx.restore();
      chip('The deal', 540, 1165, { f: FONT.sans(800), size: 50, align: 'center', alpha: seg(t, tDeal - 0.25, tDeal) });
      text('The company', lerp(540, 690, 1), 560, { f: FONT.sans(800), size: 46, color: C.ink, alpha: seg(t, tCo2 - 0.12, tCo2 + 0.1) }); text('usually not in it', 690, 612, { f: FONT.sans(700), size: 38, color: C.muted, alpha: seg(t, tIsnt - 0.1, tIsnt + 0.12) });
      hypo(); const b = t > tCo2 - 0.15; header('NOW A STOCK', b ? 'Not the company' : 'Same idea', b ? seg(t, tCo2 - 0.15, tCo2 + 0.1) : seg(lt, 0.05, 0.3), { size: 84 });
    } });
  cue(tSt + 0.2, 'pop', { gain: 0.3 }); cue(tSame, 'slide', { dur: 0.6, gain: 0.25 }); cue(tUsu, 'slide', { dur: 0.8, gain: 0.2 });

  // ---------- 6. SUSPECT 2: two rooms, one wall. The light comes on: someone just like you
  add({ id: 'P6', at: tYB - 0.05, note: 'cutaway of two rooms with a wall between; share goes through the slot; light comes on next door on "person": same sofa, same phone, "just like you"',
    draw(lt, d, t) {
      fillAll(C.desk); const on = E.out3(seg(t, tPers - 0.12, tPers + 0.12)), go = E.inout3(seg(t, tYB + 0.1, tPers - 0.05)), jl = seg(t, tJust - 0.1, tJust + 0.15);
      const room = (x, wallc, lit) => { ctx.save(); rr(x, 430, 478, 890, 26); ctx.clip(); ctx.fillStyle = wallc; ctx.fillRect(x, 430, 478, 890); ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(x, 1235, 478, 120); box(x + 176, 420, 126, 60, 20, '#48525E'); if (lit > 0) { ctx.globalAlpha = 0.14 * lit; ctx.fillStyle = C.amber; ctx.beginPath(); ctx.moveTo(x + 180, 480); ctx.lineTo(x + 298, 480); ctx.lineTo(x + 470, 1320); ctx.lineTo(x + 8, 1320); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; } };
      const sit = (x, P, str, bg, lk, wave) => { box(x - 200, 985, 400, 300, 60, '#3B4754'); person(x, 900 + 4 * Math.sin(t * 2.4 + x), 1.3, P, t, { arms: wave > 0 ? [lk > 0 ? null : [-120, -60 + 18 * Math.sin(t * 13)], lk > 0 ? [120, -60 + 18 * Math.sin(t * 13)] : null].map((v, i) => v || [(i ? 1 : -1) * 40, 170]) : [[-40, 170], [40, 170]], mood: wave > 0 ? 'open' : 'happy', look: [lk * (wave > 0 ? 1 : 0.2), wave > 0 ? 0 : 0.8] }); mini(x + (wave > 0 ? -lk * 52 : 0), 1110, str, bg); box(x - 232, 1050, 78, 250, 34, '#48525E'); box(x + 154, 1050, 78, 250, 34, '#48525E'); };
      room(50, '#222A32', 1); sit(289, ME, 'SELL', C.amber, 1, jl); ctx.restore();
      room(552, on > 0.02 ? '#22303F' : '#0B0C0E', on); ctx.save(); ctx.filter = `brightness(${lerp(0.16, 1, on).toFixed(3)})`; sit(791, who(0), 'BUY', C.cool, -1, jl); ctx.restore(); ctx.restore();
      box(528, 430, 24, 890, 0, '#59616B'); box(516, 540, 48, 130, 8, '#090A0B', C.amber, 5);
      share(lerp(230, 850, go), 606 - 0 * go, 190, { rot: 0.03 * Math.sin(t * 5) });
      chip('You', 289, 1270, { f: FONT.sans(800), size: 48, align: 'center', bg: C.ink }); chip(on > 0.3 ? 'Your buyer' : '?', 791, 1270, { f: FONT.sans(800), size: 48, align: 'center', bg: C.cool });
      header('SUSPECT 2: A STRANGER', t > tJust - 0.1 ? 'Just like you' : 'Your buyer is…', t > tJust - 0.1 ? jl : seg(lt, 0.03, 0.25), { size: 84 }); text('Hypothetical example', 70, 395, { f: FONT.sans(700), size: 30, color: C.muted });
    } });
  cue(tYB + 0.2, 'slide', { dur: 0.6, gain: 0.2 }); cue(tPers, 'tock', { gain: 0.45 });

  // ---------- 7. SUSPECT 3: the trading firm buys from one side, sells to the other, all day
  add({ id: 'F7', at: tF - 0.05, note: 'a trading desk in the middle: shares come in from sellers on "buying", go out to buyers on "selling"; the window runs through day and night on "all day"',
    draw(lt, d, t) {
      fillAll(C.desk); panel(BOX); ctx.save(); rr(BOX.x, BOX.y, BOX.w, BOX.h, 28); ctx.clip();
      const dk = t > tDay - 0.1 ? (t - tDay + 0.1) * 1.7 : 0, sun = 0.5 + 0.5 * Math.cos(dk * Math.PI), wy = 520;   // window = the day going by
      box(300, 500, 480, 200, 16, sun > 0.5 ? '#5F86B8' : '#141B2A', '#59677A', 8); ctx.save(); ctx.beginPath(); ctx.rect(306, 506, 468, 188); ctx.clip(); const sa = dk * Math.PI; circ(540 + Math.sin(sa) * 290, 600 - Math.cos(sa) * 40 + (1 - Math.cos(sa)) * 60, 44, C.amber); circ(540 - Math.sin(sa) * 290, 600 + Math.cos(sa) * 40 + (1 + Math.cos(sa)) * 60, 36, C.ink); ctx.restore(); line([[540, 504], [540, 696]], '#59677A', 8);
      person(540, 905, 1.12, who(8, 'b'), t, { headset: true, feet: false, arms: [[-150, 90 + 34 * Math.sin(t * 9)], [150, 90 - 34 * Math.sin(t * 9)]], mood: 'happy', look: [Math.sin(t * 4.5), 0.4] });
      box(300, 1060, 480, 290, 18, '#3B4754', '#59677A', 6); text('TRADING FIRM', 540, 1150, { f: FONT.sans(900), size: 54, align: 'center' }); for (let i = 0; i < 4; i++) share(412 + i * 85, 1032 - 0 * i, 80, { rot: 0 });
      person(150, 960, 0.92, who(4, 's'), t, { feet: false, arms: [null, [110, 40 + 10 * Math.sin(t * 6)]], mood: 'happy', look: [0.9, 0] }); person(930, 960, 0.92, who(1), t, { feet: false, arms: [[-110, 40 + 10 * Math.sin(t * 6 + 1)], null], mood: 'happy', look: [-0.9, 0] });
      const flow = (x0, x1, t0, ph) => { for (let i = 0; i < 8; i++) { const u = (t - t0) / 0.62 - i * 1.02 - ph; if (u < 0 || u > 1) continue; const q = E.inout3(u); share(lerp(x0, x1, q), 900 - 95 * Math.sin(q * Math.PI), 120, { a: Math.min(1, u * 6, (1 - u) * 6) }); } };
      flow(285, 400, tBuying - 0.25, 0); flow(680, 795, tSelling - 0.2, 0);
      ctx.restore();
      const a = seg(t, tBuying - 0.12, tBuying + 0.08), b = seg(t, tSelling - 0.12, tSelling + 0.08); chip('Buys', 170, 690, { f: FONT.sans(800), size: 54, align: 'center', bg: C.cool, alpha: a }); chip('Sells', 910, 690, { f: FONT.sans(800), size: 54, align: 'center', bg: '#D8C7A3', alpha: b });
      chip('Seller', 150, 1275, { f: FONT.sans(800), size: 42, align: 'center', bg: C.ink }); chip('Buyer', 930, 1275, { f: FONT.sans(800), size: 42, align: 'center', bg: C.ink });
      hypo(); header('SUSPECT 3', t > tBuying - 0.15 ? 'Buys and sells' : 'A trading firm', t > tBuying - 0.15 ? seg(t, tBuying - 0.15, tBuying + 0.08) : seg(lt, 0.03, 0.25), { size: 86 });
    } });
  cue(tFirm2, 'tock', { gain: 0.35 }); cue(tBuying, 'pop', { gain: 0.3 }); cue(tSelling, 'pop', { gain: 0.3 });

  // ---------- 8 + 9. THE CHART: the camera goes into one candle; it is made of trades; each trade has two halves
  const path = [[50, 51.2, 49.6, 50.9], [50.9, 52.4, 50.6, 52], [52, 52.3, 50.7, 51.1], [51.1, 51.6, 49.5, 49.9], [49.9, 51, 49.6, 50.7], [50.7, 53.2, 50.4, 52.8], [52.8, 54, 52.4, 53.5], [53.5, 53.8, 52.2, 52.5], [52.5, 53, 51.6, 52.2], [52.2, 55.4, 51.8, 54.9], [54.9, 55.6, 54, 54.4], [54.4, 55, 53.2, 53.6], [53.6, 55.2, 53.3, 54.8]];
  const { candles } = buildCandles({ legs: path.map(([o, h, l, c]) => ({ o, h, l, c })) }), ch = makeChart(candles, BOX, { axisW: 130 });
  const FC = 9, V0 = ch.fit(0, 12, 0.14, { right: 1 }), V1 = { i0: FC - 0.86, i1: FC + 0.86, lo: 51.2, hi: 56 };
  const SA = '#D8C7A3';
  const twoTone = (x, y, r, edge = 3) => { ctx.fillStyle = SA; ctx.beginPath(); ctx.arc(x, y, r, Math.PI / 2, Math.PI * 1.5); ctx.closePath(); ctx.fill(); ctx.fillStyle = C.cool; ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, Math.PI / 2); ctx.closePath(); ctx.fill(); line([[x, y - r], [x, y + r]], C.desk, edge); };
  add({ id: 'C8', at: tLook - 0.05, note: 'candles finish forming; camera dives into one candle on "every trade"; its body opens into two-tone trade dots; one dot grows into a coin with two sides; a seller on "sells", a buyer on "buys"',
    draw(lt, d, t) {
      fillAll(C.desk); const z = E.cam(seg(t, tChart + 0.05, tEvery + 0.25)), v = ch.mix(V0, V1, z);
      ch.draw({ view: v, reveal: 9.2 + 3.8 * E.inout3(seg(lt, 0, 0.9)), focus: t > tChart + 0.2 ? [FC, FC] : null, priceTag: z < 0.05, axis: z < 0.4, tag: true });
      const op = E.out3(seg(t, tEvery + 0.08, tEvery + 0.3)), cd = candles[FC], x = ch.X(FC), bw = Math.max(4, ch.slot() * 0.62), y0 = ch.Y(cd.c), y1 = ch.Y(cd.o), big = E.settle(seg(t, tTwo - 0.2, tTwo + 0.25));
      if (op > 0) { ctx.save(); ctx.globalAlpha = op; box(x - bw / 2, y0, bw, y1 - y0, 16, '#10241D', C.bull, 8); ctx.restore(); const R = 10, K = 5; for (let r = 0; r < R; r++) for (let c = 0; c < K; c++) { const q = E.out3(seg(t, tEvery + 0.1 + (R - r) * 0.028 + c * 0.02, tEvery + 0.3 + (R - r) * 0.028 + c * 0.02)); if (q > 0) twoTone(x - bw / 2 + (c + 0.5) * bw / K + 2 * Math.sin(t * 3 + r + c), y0 + (r + 0.5) * (y1 - y0) / R, Math.min(bw / K, (y1 - y0) / R) * 0.36 * q, 3); } }
      const lab = seg(t, tEvery + 0.2, tEvery + 0.35) * (1 - seg(t, tTwo - 0.25, tTwo - 0.1)); if (lab > 0) chip('1 dot = 1 trade', x, 500 + 762, { f: FONT.sans(800), size: 46, align: 'center', alpha: lab });
      if (big > 0) {
        ctx.save(); ctx.globalAlpha = 0.7 * clamp(big); rr(BOX.x, BOX.y, BOX.w, BOX.h, 28); ctx.fillStyle = C.desk; ctx.fill(); ctx.restore(); const cx = 540, cy = 880, r = 385 * big; circ(cx, cy + 8, r + 12, 'rgba(0,0,0,0.5)'); circ(cx, cy, r + 10, C.amber); twoTone(cx, cy, r, 10);
        const s1 = E.out3(seg(t, tOne1 - 0.08, tOne1 + 0.2)), s2 = E.out3(seg(t, tOne2 - 0.08, tOne2 + 0.2)), bz = seg(big, 0.6, 1);
        ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, Math.max(1, r), 0, TAU); ctx.clip(); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, cx - 4, H); ctx.clip(); person(cx - 180, cy + lerp(660, 60, s1), 1.22, who(5, 's'), t, { feet: false, arms: [null, [120, 60]], mood: 'happy', look: [0.8, 0.2] }); ctx.restore(); ctx.save(); ctx.beginPath(); ctx.rect(cx + 4, 0, W, H); ctx.clip(); person(cx + 180, cy + lerp(660, 60, s2), 1.22, who(2), t, { feet: false, arms: [[-120, 60], null], mood: 'happy', look: [-0.8, 0.2] }); ctx.restore(); ctx.restore();
        const g = E.inout3(seg(t, tOne2 - 0.15, tBuys + 0.15)); if (s1 > 0) share(lerp(cx - 70, cx + 70, g), cy + 190, 200, { a: s1, rot: 0.05 * Math.sin(t * 4) });
        text('Side 1', cx - 180, cy + 26, { f: FONT.serif(900), size: 92, align: 'center', color: C.desk, alpha: bz * (1 - seg(t, tOne1 - 0.1, tOne1)) }); text('Side 2', cx + 180, cy + 26, { f: FONT.serif(900), size: 92, align: 'center', color: C.desk, alpha: bz * (1 - seg(t, tOne2 - 0.1, tOne2)) });
        chip('Sells', cx - 180, 1272, { f: FONT.sans(800), size: 62, align: 'center', bg: SA, alpha: seg(t, tSells - 0.12, tSells + 0.06) }); chip('Buys', cx + 180, 1272, { f: FONT.sans(800), size: 62, align: 'center', bg: C.cool, alpha: seg(t, tBuys - 0.12, tBuys + 0.06) });
        text('Hypothetical example', BOX.x + 34, BOX.y + 52, { f: FONT.sans(700), size: 30, color: C.muted });
      }
      const h = t < tEvery - 0.1 ? ['NOW THE CHART', 'Look closer', seg(lt, 0.05, 0.3)] : t < tTwo - 0.1 ? ['INSIDE ONE CANDLE', 'Lots of trades', seg(t, tEvery - 0.1, tEvery + 0.15)] : ['EVERY TRADE', 'Two sides', seg(t, tTwo - 0.1, tTwo + 0.15)]; header(h[0], h[1], h[2], { size: 88 });
    } });
  cue(tChart + 0.15, 'slide', { dur: 1.0, gain: 0.25 }); cue(tTwo, 'pop', { gain: 0.4 }); cue(tSells, 'tock', { gain: 0.35 }); cue(tBuys, 'tock', { gain: 0.35 });

  // ---------- 10. NO BUYER: back at the wall, the slot is empty; your share comes back
  add({ id: 'N10', at: tNo - 0.05, note: 'the wall again, slot empty with a cobweb; the share waits under it, then drops back into the phone on "No sale"; phone says Not sold',
    draw(lt, d, t) {
      wall(); slot(SY, t, { web: 1 }); text('No one here', 560, SY + 112, { f: FONT.sans(800), size: 62, align: 'center', color: C.muted, alpha: seg(t, tNo + 0.1, tNo + 0.3) });
      const up = E.out3(seg(lt, 0, 0.4)), dn = E.in3(seg(t, tNoS - 0.02, tSale + 0.02)), y = lerp(lerp(1000, 755, up) + 10 * Math.sin(t * 6), 1080, dn); share(540, y, 400, { rot: 0.06 * Math.sin(t * 5) + 0.12 * dn });
      phone(540, 900, 0, { status: dn > 0.9 ? 'Not sold' : 'Waiting…', sk: 1 }); hypo(70, 395); header('WHAT IF NOBODY WANTS IT?', dn > 0.4 ? 'No sale' : 'No buyer', dn > 0.4 ? seg(t, tNoS, tNoS + 0.25) : seg(lt, 0.03, 0.2), { size: 96 });
    } });
  cue(tSale, 'thud', { gain: 0.45 });

  // ---------- 11. BOTH HAPPY: you throw it away, somebody hugs it
  add({ id: 'W11', at: tThat - 0.05, note: 'split picture: you fling the share off ("Finally gone!"), it crosses the line on "Somebody", and the other side hugs it ("Finally mine!")',
    draw(lt, d, t) {
      fillAll('#1D2024'); ctx.fillStyle = '#1C2937'; ctx.beginPath(); ctx.moveTo(588, 420); ctx.lineTo(W + 10, 420); ctx.lineTo(W + 10, H + 10); ctx.lineTo(470, H + 10); ctx.closePath(); ctx.fill(); ctx.fillStyle = C.desk; ctx.fillRect(0, 0, W, 420); line([[588, 424], [470, H + 10]], C.amber, 9);
      const fly = E.inout3(seg(t, tWait + 0.1, tSome + 0.2)), got = seg(t, tSome + 0.15, tSome + 0.35), hug = E.out3(got), jump = 22 * Math.abs(Math.sin(t * 7)) * got;
      const hy = 1080, s = 1.32; person(255, 860, s, ME, t, { arms: fly > 0.02 ? [[-90, -120 + 12 * Math.sin(t * 9)], [100, -120 + 12 * Math.sin(t * 9 + 1)]] : [[-30, 150], [60, 150]], mood: fly > 0.06 ? 'open' : 'worry', look: [0.8, fly > 0 ? -0.3 : 0.6], rot: -0.03 });
      const sx = lerp(275, 815, fly), sy = lerp(hy, hy - jump, fly) - 320 * Math.sin(fly * Math.PI);
      person(815, 860 - jump, s, who(0), t, { arms: got > 0 ? [[lerp(-100, -92, hug), lerp(-110, 172, hug)], [lerp(100, 92, hug), lerp(-110, 172, hug)]] : [[-100, 60 - 170 * seg(t, tSome - 0.4, tSome)], [100, 60 - 170 * seg(t, tSome - 0.4, tSome)]], mood: got > 0 ? 'open' : 'oh', look: [got > 0 ? 0 : -0.6, got > 0 ? 0.7 : -0.8] });
      share(sx, sy, 250, { rot: fly * TAU * (fly < 1 ? 1 : 0) + 0.03 * Math.sin(t * 4) }); if (got > 0) for (const q of [-1, 1]) circ(815 + q * 121, sy + 12, 24, who(0).skin);
      say(270, 560, 'Finally gone!', 270, 660, seg(t, tWait + 0.5, tWait + 0.7), { size: 54 }); say(800, 560, 'Finally mine!', 815, 660, seg(t, tWant - 0.1, tWant + 0.1), { size: 54 });
      chip('You', 240, 1290, { f: FONT.sans(800), size: 50, align: 'center', bg: C.ink }); chip('Somebody', 830, 1290, { f: FONT.sans(800), size: 50, align: 'center', bg: C.cool, alpha: seg(t, tSome - 0.1, tSome + 0.1) });
      header('SAME SHARE', 'Two happy people', seg(lt, 0.03, 0.22), { size: 76 });
    } });
  cue(tWait + 0.2, 'slide', { dur: 0.7, gain: 0.3 }); cue(tSome + 0.2, 'pop', { gain: 0.4 });

  // ---------- 12. YOUR TURN: sold things ride a belt into the dark; who got them?
  const items = [(x, y) => bike(x, y, 0.5, {}), (x, y) => { box(x - 44, y - 168, 88, 166, 18, '#090A0B', C.muted, 6); box(x - 32, y - 148, 64, 118, 8, C.cool); }, (x, y) => { scene(x, y - 78, 1, () => { box(-64, -78, 128, 154, 10, '#A8926A'); box(-64, -78, 22, 154, 6, '#7E6A45'); box(-26, -46, 74, 12, 4, C.ink); box(-26, -20, 52, 10, 4, C.ink); }, 1, 0.06); }, (x, y) => { circ(x, y - 78, 76, '#C9853F'); ctx.strokeStyle = C.desk; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y - 78, 74, 0, TAU); ctx.moveTo(x - 76, y - 78); ctx.lineTo(x + 76, y - 78); ctx.moveTo(x, y - 154); ctx.lineTo(x, y - 2); ctx.stroke(); }];
  add({ id: 'A12', at: tEnd - 0.1, trans: 'wipe', note: 'teacher centred; a belt carries sold things (bike, phone, book, ball) into a dark hatch; eyes open inside on "who got it"',
    draw(lt, d, t) {
      fillAll(C.desk); text('Your turn', 540, 262, { f: FONT.serif(900, true), size: 110, align: 'center', color: C.amber, alpha: E.out3(seg(lt, 0.45, 0.7)) });
      const BY = 1200, off = t * 150; ctx.save(); ctx.beginPath(); ctx.rect(0, 800, 800, 560); ctx.clip();
      for (let i = -2; i < 6; i++) { const x = i * 290 + ((off) % 1160); for (const q of [0, -1160]) { const xx = x + q; if (xx < -200 || xx > 1000 || (i < 0) || (i > 3)) continue; items[i](xx, BY); tag(xx + 8, BY - 250 + (i === 0 ? 40 : 0), 'SOLD', { size: 36, rot: 0.08 * Math.sin(t * 4 + i) }); } } ctx.restore();
      box(-40, BY, 900, 44, 22, '#3A434D', '#59616B', 5); for (let i = 0; i < 10; i++) { const x = i * 92 + 20; circ(x, BY + 22, 13, '#1B2026'); line([[x, BY + 22], [x + Math.cos(t * 5) * 11, BY + 22 + Math.sin(t * 5) * 11]], C.muted, 4); }
      box(770, 905, 270, 350, 24, '#2A3139', '#59616B', 6); box(794, 930, 222, 300, 16, '#050607', C.amber, 6); const k = E.out3(seg(t, tGot - 0.35, tGot - 0.1)), bl = t > tGot + 0.35 && t < tGot + 0.45 ? 0.1 : 1;
      if (k > 0) for (const ex of [868, 942]) { ell(ex, 1060, 27, 31 * k * bl, '#F4EFE6'); if (bl > 0.5) circ(ex - 8, 1062, 13, '#1D1410'); } else text('?', 905, 1125, { f: FONT.serif(900, true), size: 150, align: 'center', color: C.amber });
    } });
  cue(tSold, 'tock', { gain: 0.3 }); cue(tGot - 0.2, 'pop', { gain: 0.3 });

  const bubble = [
    { t: tQ + 0.15, ...BUB, enter: true, look: 'cam', side: -1 }, { t: tCo, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: tB + 0.1, ...BUB, look: 'cam', side: -1, dur: 0.3 }, { t: tFac, ...BUB, look: 'chart', side: -1, dur: 0.3 }, { t: tSt, ...BUB, look: 'cam', side: -1, dur: 0.3 },
    { t: tPers, ...BUB, look: 'chart', side: -1, dur: 0.3 }, { t: tF, ...BUB, look: 'cam', side: -1, dur: 0.3 }, { t: tChart, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: tThat, ...BUB, look: 'cam', side: -1, dur: 0.3 }, { t: tEnd + 0.4, ...BUB_CENTER, y: 560, r: 212, look: 'cam', dur: 0.5 },
  ];
  return { shots, cues, bubble };
}
