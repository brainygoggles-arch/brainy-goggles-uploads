// tt-0012 "Why does price keep stopping at 100?": people like round numbers, so order notes can pile up there.
// Main device: paper order notes that stack on the 100 line of a hypothetical chart; candles bump into the pile.
// Green/red = price direction only. Notes are paper (ink), the teaching pen is amber.
import { ctx, C, FONT, W, H, clamp, lerp, seg, E, rr, fillAll, text, chip, penStroke, penCircle, rise, measure, rnd, TAU } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { buildCandles, makeChart } from './core/chart.js';
import { BOX, BUB, BUB_CENTER, header, stamp, takeaway } from './core/scene.js';

const circ = (x, y, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
const box = (x, y, w, h, r, col, edge, lw = 3) => { rr(x, y, w, h, r); if (col) { ctx.fillStyle = col; ctx.fill(); } if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); } };
const line = (pts, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
const scene = (x, y, s, fn, a = 1, rot = 0) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); fn(); ctx.restore(); };
const bell = (t, a, d) => Math.sin(seg(t, a, a + d) * Math.PI);
const PAPER = '#E9E1CF', CARD = '#D9C7A0', CARDK = '#2A2118', FRAME = '#5F86B8';

// ---------------------------------------------------------------- price tag (cardboard, on a string from x,y)
/** str: text on the tag; zn: how many trailing characters turn amber-brown when za > 0.5; strike: pen strike progress */
function tag(x, y, s, str, { rot = 0, a = 1, w = 300, za = 0, zn = 0, size = 112, strike = 0 } = {}) {
  scene(x, y, s, () => {
    line([[0, -70], [0, 18]], C.muted, 6);
    const hw = w / 2; ctx.fillStyle = CARD; ctx.beginPath(); ctx.moveTo(-hw + 50, 6); ctx.lineTo(hw - 50, 6); ctx.lineTo(hw, 54); ctx.lineTo(hw, 196); ctx.lineTo(-hw, 196); ctx.lineTo(-hw, 54); ctx.closePath(); ctx.fill();
    circ(0, 30, 11, C.desk);
    let sz = size; while (measure(str, FONT.mono(700), sz) > w - 34 && sz > 40) sz -= 4;
    const tw = measure(str, FONT.mono(700), sz), x0 = -tw / 2;
    if (zn > 0 && za > 0) {
      const head = str.slice(0, str.length - zn), hwid = measure(head, FONT.mono(700), sz);
      text(head, x0, 160, { f: FONT.mono(700), size: sz, color: CARDK });
      text(str.slice(-zn), x0 + hwid, 160, { f: FONT.mono(700), size: sz, color: za > 0.5 ? '#B5770F' : CARDK });
    } else text(str, 0, 160, { f: FONT.mono(700), size: sz, color: CARDK, align: 'center' });
    if (strike > 0) penStroke([[-hw + 10, 150], [hw - 10, 86]], E.pen(strike), C.amber, 12, 7);
  }, a, rot);
}

// ---------------------------------------------------------------- the bike
function bike(x, y, s, t, spin) {
  scene(x, y, s, () => {
    const wheel = (cx) => {
      ctx.strokeStyle = '#2B3138'; ctx.lineWidth = 26; ctx.beginPath(); ctx.arc(cx, 0, 150, 0, TAU); ctx.stroke();
      ctx.strokeStyle = '#59616B'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, 0, 132, 0, TAU); ctx.stroke();
      for (let i = 0; i < 12; i++) { const q = spin + (i * TAU) / 12; line([[cx, 0], [cx + Math.cos(q) * 130, Math.sin(q) * 130]], '#4A5058', 3); }
      circ(cx, 0, 16, '#8A8F96');
    };
    wheel(-230); wheel(230);
    const P = { rear: [-230, 0], crank: [-20, 10], seat: [-90, -230], head: [150, -250], front: [230, 0] };
    line([P.rear, P.crank, P.head, P.seat, P.rear], FRAME, 22); line([P.seat, P.crank], FRAME, 22); line([P.head, P.front], FRAME, 20);
    line([[150, -250], [168, -320]], '#59616B', 14); line([[120, -330], [230, -318]], '#2B3138', 18);   // stem + handlebar
    line([[-90, -230], [-104, -280]], '#59616B', 12); box(-170, -300, 140, 30, 14, '#2B3138');          // seat post + seat
    const pq = spin * 0.8; line([[-20 + Math.cos(pq) * 60, 10 + Math.sin(pq) * 60], [-20 - Math.cos(pq) * 60, 10 - Math.sin(pq) * 60]], '#8A8F96', 10); circ(-20, 10, 22, '#8A8F96');
    circ(-120, -110, 9, '#8B5A3C'); circ(40, -150, 7, '#8B5A3C'); circ(200, -340, 16, '#B9B3A6');     // rust spots + bell: an OLD bike
  });
}
/** garage at night: closed door slats, warm lamp, floor */
function garage() {
  fillAll('#14181D');
  box(90, 220, 900, 900, 10, '#1A2027'); for (let i = 0; i < 14; i++) box(110, 240 + i * 62, 860, 52, 4, '#20272F');
  ctx.save(); const g = ctx.createRadialGradient(270, 210, 20, 270, 210, 760); g.addColorStop(0, 'rgba(242,181,68,0.20)'); g.addColorStop(1, 'rgba(242,181,68,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 1400); ctx.restore();
  box(220, 180, 100, 26, 10, '#59616B'); box(236, 204, 68, 10, 4, '#F0D9AE');
  ctx.fillStyle = '#1E2329'; ctx.fillRect(0, 1130, W, 800); line([[0, 1130], [W, 1130]], '#2C333B', 6);
}
/** whole bike shot. digits: how many of "100" are written (0..3); ring: pen ring progress */
function bikeShot(t, { roll = 1, digits = 3, ring = 1, swing = 0.04, cursor = false, z = 1 } = {}) {
  ctx.save(); ctx.translate(540, 1020); ctx.scale(z * 1.15, z * 1.15); ctx.translate(-540, -900);
  garage();
  const bx = lerp(-560, 460, roll), spin = -bx / 150;
  ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#0B0D0F'; ctx.beginPath(); ctx.ellipse(bx, 1138, 440, 22, 0, 0, TAU); ctx.fill(); ctx.restore();
  bike(bx, 980, 1, t, spin);
  const hx = bx + 175, hy = 980 - 322, rot = swing * Math.sin(t * 2.6) + (1 - roll) * 0.3 * Math.sin(t * 7);
  const str = '$' + '100'.slice(0, digits);
  scene(hx, hy, 1, () => {
    tag(0, 70, 1.25, digits ? str : '$', { w: 330, size: 116 });
    if (cursor && !digits && Math.floor(t * 2.5) % 2 === 0) box(36, 70 + 120, 10, 100, 3, CARDK);
    if (ring > 0) penCircle(0, 70 + 1.25 * 120, 230, 120, E.pen(ring), C.amber, 9, 3);
  }, 1, rot);
  ctx.restore();
}

// ---------------------------------------------------------------- yard sale items (origin = bottom middle)
const ITEMS = {
  books: () => { box(-80, -60, 160, 60, 6, '#5F86B8'); box(-70, -110, 140, 50, 6, '#C9B48A'); box(-86, -150, 150, 40, 6, '#8A8F96'); },
  lamp: () => { line([[0, 0], [0, -150]], '#59616B', 10); box(-40, -12, 80, 12, 4, '#59616B'); ctx.fillStyle = '#E0C07A'; ctx.beginPath(); ctx.moveTo(-36, -150); ctx.lineTo(36, -150); ctx.lineTo(62, -230); ctx.lineTo(-62, -230); ctx.closePath(); ctx.fill(); },
  chair: () => { ctx.fillStyle = '#7A624A'; ctx.fillRect(-60, -110, 120, 18); ctx.fillRect(-60, -230, 16, 230); ctx.fillRect(44, -110, 16, 110); ctx.fillRect(-60, -232, 110, 16); ctx.fillRect(-60, -180, 110, 12); },
  ball: () => { circ(0, -58, 58, '#C9B48A'); line([[-56, -70], [56, -46]], '#8A6F52', 6); line([[-30, -110], [-20, -8]], '#8A6F52', 6); },
  guitar: () => { ctx.save(); ctx.rotate(-0.15); circ(0, -60, 62, '#8A6F52'); circ(0, -140, 46, '#8A6F52'); circ(0, -84, 18, '#14181D'); box(-11, -320, 22, 200, 4, '#3A2E24'); box(-20, -350, 40, 40, 6, '#3A2E24'); ctx.restore(); },
};

// ---------------------------------------------------------------- order note (paper)
function note(x, y, s, l1, l2, { rot = 0, a = 1, w = 380, h = 330, write = 1, under = 0 } = {}) {
  scene(x, y, s, () => {
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(-w / 2 + 10, -h / 2 + 14, w, h, 10); ctx.fill();
    box(-w / 2, -h / 2, w, h, 10, PAPER); ctx.fillStyle = 'rgba(15,17,19,0.08)'; ctx.fillRect(-w / 2, -h / 2, w, 46);
    for (let i = 0; i < 4; i++) line([[-w / 2 + 30, -h / 2 + 110 + i * 62], [w / 2 - 30, -h / 2 + 110 + i * 62]], 'rgba(127,167,217,0.35)', 2);
    if (write > 0) {
      ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w * clamp(write * 2), h * 0.55); ctx.clip();
      text(l1, 0, -h / 2 + 150, { f: FONT.serif(900, true), size: 96, color: CARDK, align: 'center' }); ctx.restore();
      const k2 = clamp(write * 2 - 1); ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, 0, w * k2, h / 2); ctx.clip();
      text(l2, 0, h / 2 - 66, { f: FONT.mono(700), size: 80, color: CARDK, align: 'center' }); ctx.restore();
    }
    if (under > 0) { const tw = measure(l2, FONT.mono(700), 80); penStroke([[-tw / 2, h / 2 - 40], [tw / 2, h / 2 - 46]], E.pen(under), C.amber, 9, 5); }
  }, a, rot);
}
/** small note for the chart pile: a paper square with its price */
function chipNote(x, y, s, rot, a = 1, lab = '100') {
  scene(x, y, s, () => {
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; rr(-46, -34, 96, 76, 6); ctx.fill();
    box(-50, -40, 100, 76, 6, PAPER); ctx.fillStyle = 'rgba(15,17,19,0.08)'; ctx.fillRect(-50, -40, 100, 16);
    text(lab, 0, 22, { f: FONT.mono(700), size: 36, color: CARDK, align: 'center' });
  }, a, rot);
}

// ---------------------------------------------------------------- the chart: climb to 100, stall (A) or push through (B)
const PRE = [{ to: 93.6, n: 4 }, { to: 92.2, n: 2 }, { to: 96.6, n: 3 }, { to: 95.4, n: 2 }];
const ADD_A = [{ o: 95.6, h: 98.4, l: 95.3, c: 98.1 }, { o: 98.1, h: 100.0, l: 97.7, c: 99.0 }, { o: 99.0, h: 99.95, l: 97.9, c: 98.2 }, { o: 98.2, h: 98.6, l: 96.4, c: 96.7 }, { o: 96.7, h: 97.1, l: 95.2, c: 95.5 }];
const ADD_B = [{ o: 95.6, h: 98.4, l: 95.3, c: 98.1 }, { o: 98.1, h: 100.0, l: 97.7, c: 99.0 }, { o: 99.0, h: 101.4, l: 98.8, c: 101.1 }, { o: 101.1, h: 102.9, l: 100.5, c: 102.6 }, { o: 102.6, h: 104.2, l: 102.0, c: 103.9 }];
const DA = buildCandles({ start: 90, seed: 6, legs: [...PRE, ...ADD_A] }).candles, DB = buildCandles({ start: 90, seed: 6, legs: [...PRE, ...ADD_B] }).candles;
const N0 = 11;                                                         // candles before the climb
const CA = makeChart(DA, BOX), CB = makeChart(DB, BOX);
const VIEW = { i0: -0.8, i1: 21.5, lo: 88.5, hi: 106.5 };
const PUSH = { i0: 4.5, i1: 21.0, lo: 91.5, hi: 104.5 };
// note pile on the 100 line, to the right of the climb, two rows
const COLS = [12.9, 15.8, 18.7];
const PILE = Array.from({ length: 11 }, (_, k) => ({ i: COLS[k % 3] + (Math.floor(k / 3) % 2 ? 0.25 : 0), row: Math.floor(k / 3), rot: (rnd(k * 3 + 1) - 0.5) * 0.12, order: k }));
const LONE = [{ p: 97, i: 19.0 }];
function pileDraw(ch, t, tIn0, tIn1, gone = () => 0) {
  ctx.save(); ch.clip();
  PILE.forEach((n) => {
    const t0 = lerp(tIn0, tIn1, n.order / 11), k = E.out3(seg(t, t0, t0 + 0.35)); if (k <= 0) return;
    const x = ch.X(n.i), y = ch.Y(100) - 44 - n.row * 70, g = gone(n); if (g >= 1) return;
    const fx = x + g * 140 * (rnd(n.order) - 0.3), fy = y - g * 320 + g * g * 80;
    chipNote(lerp(x + 300, fx, k), lerp(y - 260, fy, k), lerp(1.3, 1, k), n.rot + g * 1.4, 1 - g);
  });
  ctx.restore();
}

export function buildShots() {
  const shots = [], cues = [], add = (s) => shots.push(s), cue = (t, type, o = {}) => cues.push({ t, type, ...o });
  const tOne = Wd('one', 0), tHun = Wd('hundred', 0);
  const t97 = Wd('97', 1), t103 = Wd('103', 1), tNice = Wd('nice', 1), tRound = Wd('round', 1), t100 = Wd('100', 1);
  const tLots = L(2), tThat = Wd('that', 2), tRn = Wd('round', 2), tEasy = Wd('easy', 2);
  const tPpl = L(3), tStocks = Wd('stocks', 3), tOrders = Wd('orders', 3);
  const tAn = L(4), tNote = Wd('note', 4), tBuy = Wd('buy', 4), tSell = Wd('sell', 4), tPrice = Wd('price', 4);
  const tSo = L(5), tNotes = Wd('notes', 5), tRp = Wd('round', 5), tL100 = Wd('100', 5);
  const tWatch = L(6), tClimb = Wd('climbs', 6), tHits = Wd('hits', 6), tStops = Wd('stops', 6);
  const tHabit = L(7), tPrice7 = Wd('price', 7), tPush = Wd('push', 7), tToo7 = Wd('too', 7);
  const tPrices = L(8), tRn8 = Wd('round', 8), tPeople = Wd('people', 8), tLove = Wd('love', 8);
  const tSoB = L(9), tHonest = Wd('honest', 9), tPick = Wd('pick', 9);

  // ---------- 0. HOOK: a bike rolls in, blank tag; your price?
  add({ id: 'H0', at: 0, noBubble: true, note: 'garage at night: an old bike rolls in from the left (moving in frame 0), blank tag swings; chip "Your price?" with a timer; "1","0","0" written on "one hundred", pen ring',
    draw(lt, d, t) {
      const roll = E.out3(seg(t, -0.25, 1.3)), dg = t < tOne - 0.1 ? 0 : t < tOne + 0.06 ? 1 : t < tHun ? 2 : 3;
      bikeShot(t, { roll, digits: dg, ring: seg(t, tHun + 0.25, tHun + 0.85), swing: 0.05 + 0.08 * bell(t, tOne - 0.1, 0.6), cursor: true, z: 1 + 0.05 * E.cam(seg(t, 1.2, d)) });
      const k = t < tOne - 0.1 ? 1 : 1 - seg(t, tOne - 0.1, tOne + 0.3);
      if (k > 0) { ctx.save(); ctx.globalAlpha *= k; chip('Your price?', 70, 300, { f: FONT.serif(900, true), size: 80, bg: C.ink, fg: C.desk, pad: 26 }); const tk = 1 - seg(t, 0.2, tOne - 0.1); box(70, 380, 470, 14, 7, '#2A3139'); if (tk > 0.01) box(70, 380, 470 * tk, 14, 7, C.amber); ctx.restore(); }
      if (t > tHun - 0.05) { const r = rise(t, tHun - 0.05); text('Caught you.', 70, 330 + r.dy, { f: FONT.serif(900, true), size: 96, color: C.amber, alpha: r.a }); }
    } });
  cue(0.05, 'slide', { dur: 1.1, gain: 0.22 }); cue(tOne - 0.05, 'tock', { gain: 0.25 }); cue(tOne + 0.1, 'tock', { gain: 0.25 }); cue(tHun + 0.05, 'tock', { gain: 0.3 }); cue(tHun + 0.3, 'pop', { gain: 0.25 });

  // ---------- 1. THREE TAGS: 97 and 103 struck and dropped, round 100 grows
  add({ id: 'T1', at: L(1) - 0.08, noBubble: true, note: 'three tags on a string: $97 $100 $103; 97 struck + falls on "97", 103 on "103"; 100 grows to the centre; pen ring on "round"',
    draw(lt, d, t) {
      fillAll(C.desk); line([[0, 620], [W, 600]], C.muted, 5);
      const fall = (t0) => { const u = Math.max(0, t - t0 - 0.35); return { y: 700 * u * u * 2.2, r: u * 1.6 }; };
      const fa = fall(t97), fb = fall(t103), grow = E.cam(seg(t, tNice - 0.25, tRound + 0.1));
      tag(220, 680 + fa.y, 0.86, '$97', { rot: 0.05 * Math.sin(t * 2.2) - fa.r, strike: seg(t, t97 - 0.05, t97 + 0.3), a: 1 - seg(fa.y, 600, 900) });
      tag(860, 670 + fb.y, 0.86, '$103', { rot: 0.05 * Math.sin(t * 2.4 + 1) + fb.r, strike: seg(t, t103 - 0.05, t103 + 0.3), a: 1 - seg(fb.y, 600, 900) });
      tag(540, lerp(675, 640, grow), lerp(0.86, 1.9, grow), '$100', { rot: 0.04 * Math.sin(t * 2) * (1 - grow) + 0.03 * Math.sin(t * 1.4) * grow, za: seg(t, t100 - 0.1, t100), zn: 2 });
      if (grow > 0.98) penCircle(540, 640 + 1.9 * 116, 320, 175, E.pen(seg(t, tRound - 0.05, tRound + 0.55)), C.amber, 10, 6);
      if (t > tRound - 0.1) { const r = rise(t, tRound - 0.1); text('Nice and round', 540, 1250 + r.dy, { f: FONT.serif(900, true), size: 92, color: C.amber, align: 'center', alpha: r.a }); }
    } });
  cue(t97, 'zip', { gain: 0.2 }); cue(t103, 'zip', { gain: 0.2 }); cue(tRound, 'pop', { gain: 0.3 });

  // ---------- 2. YARD SALE: tags pop in; the end zeros turn amber
  const SALE = [['books', 180, '$10', 1, 'top'], ['lamp', 430, '$20', 1, 'top'], ['chair', 690, '$50', 1, 'top'], ['ball', 920, '$5', 0, 'top'], ['guitar', 540, '$100', 2, 'bot']];
  add({ id: 'Y2', at: tLots - 0.08, noBubble: true, note: 'a yard sale table at night: books, lamp, chair, ball; guitar in front; tags pop in one by one; on "round numbers" the end zeros turn amber',
    draw(lt, d, t) {
      fillAll('#151A20'); for (let i = 0; i < 18; i++) circ(rnd(i) * 1080, 200 + rnd(i + 9) * 300, 2 + rnd(i + 3) * 2, '#4A5058');
      line([[60, 300], [1020, 280]], '#3A434D', 4); for (let i = 0; i < 9; i++) { const x = 100 + i * 110, y = 298 - i * 2.2; circ(x, y + 18, 13, i % 2 ? '#E0C07A' : '#C9B48A'); }
      text('Yard sale', 70, 470, { f: FONT.serif(900), size: 120, alpha: E.out3(seg(lt, 0, 0.25)) });
      box(70, 900, 940, 34, 8, '#8A6F52'); box(110, 934, 26, 300, 4, '#5C4A38'); box(944, 934, 26, 300, 4, '#5C4A38'); ctx.fillStyle = '#1C2229'; ctx.fillRect(0, 1240, W, 700);
      SALE.forEach(([it, x, p, zn, row], i) => {
        if (row === 'top') scene(x, 900, 1, ITEMS[it]); else scene(x, 1235, 1.05, ITEMS[it]);
        const t0 = lerp(tLots, tThat + 0.2, i / (SALE.length - 1)), k = E.out3(seg(t, t0 - 0.1, t0 + 0.2)); if (k <= 0) return;
        const za = seg(t, tRn - 0.12 + i * 0.07, tRn + i * 0.07);
        if (row === 'top') tag(x, 940 + (1 - k) * 20, 0.62, p, { rot: 0.06 * Math.sin(t * 2.2 + i), a: k, za, zn, w: 300 });
        else tag(x + 230, 1105 + (1 - k) * 20, 0.68, p, { rot: 0.05 * Math.sin(t * 2 + 1), a: k, za, zn, w: 320 });
      });
      if (t > tEasy - 0.12) { const r = rise(t, tEasy - 0.12); chip('Easy to think of', 1010, 610 + r.dy, { f: FONT.sans(800), size: 50, align: 'right', alpha: r.a }); }
    } });
  SALE.forEach((_, i) => cue(lerp(tLots, tThat + 0.2, i / (SALE.length - 1)) - 0.05, 'tock', { gain: 0.14 }));

  // ---------- 3. PHONES: three order screens typing round prices
  const PH = [[90, 'Sell', '100.00', -0.05], [410, 'Buy', '50.00', 0.03], [730, 'Sell', '100.00', -0.02]];
  add({ id: 'P3', at: tPpl - 0.08, note: 'three phones with simple order screens; prices type in 100.00 / 50.00 / 100.00 (end zeros amber); teacher enters top right',
    draw(lt, d, t) {
      fillAll(C.desk); header('PEOPLE TRADING STOCKS', 'They do it too', E.out3(seg(lt, 0, 0.3)), { size: 96 });
      PH.forEach(([x, side, price, rot], i) => {
        const t0 = lerp(tStocks, tOrders, i / 3), tp = E.out3(seg(t, tPpl + i * 0.12, tPpl + 0.4 + i * 0.12)); if (tp <= 0) return;
        scene(x + 130, 900 + (1 - tp) * 60, 1.12, () => {
          box(-130, -280, 260, 560, 36, '#2A3139'); box(-116, -262, 232, 524, 26, '#101316');
          text('Order', 0, -200, { f: FONT.sans(800), size: 34, color: C.muted, align: 'center' });
          text(side, 0, -120, { f: FONT.serif(900, true), size: 72, align: 'center' });
          box(-96, -60, 192, 96, 14, '#1C2228', C.panelEdge, 2);
          const n = Math.round(price.length * seg(t, t0, t0 + 0.6)), s = price.slice(0, n), cut = price.length - 2;
          text(s.slice(0, cut), -80, 4, { f: FONT.mono(700), size: 44, color: C.ink }); if (n > cut) text(s.slice(cut), -80 + measure(price.slice(0, cut), FONT.mono(700), 44), 4, { f: FONT.mono(700), size: 44, color: C.amber });
          box(-96, 140, 192, 70, 35, n >= price.length ? C.ink : '#2A3139'); text('Send', 0, 188, { f: FONT.sans(800), size: 36, color: n >= price.length ? C.desk : C.muted, align: 'center' });
        }, tp, rot);
      });
      if (t > tOrders - 0.1) { const r = rise(t, tOrders - 0.1); text('orders', 540, 1290 + r.dy, { f: FONT.serif(900, true), size: 80, color: C.amber, align: 'center', alpha: r.a }); }
    } });
  cue(tStocks, 'tock', { gain: 0.15 }); cue(tOrders, 'pop', { gain: 0.22 });

  // ---------- 4. NOTES: an order is a note
  add({ id: 'N4', at: tAn - 0.08, note: 'header "An order"; a blank pad on "note"; "Buy at 50" written on "buy", "Sell at 100" on "sell"; amber underlines on "price"',
    draw(lt, d, t) {
      fillAll(C.desk); header('AN ORDER', 'A note with a price', E.out3(seg(lt, 0, 0.3)), { size: 92 });
      const pad = E.out3(seg(t, tAn + 0.1, tAn + 0.35)), split = E.cam(seg(t, tBuy - 0.3, tBuy + 0.1));
      if (split < 1) note(540, 870, 1.25, '', '', { a: pad * (1 - split), rot: -0.03, write: 0 });
      if (split > 0) {
        note(lerp(540, 300, split), 860, 1.05, 'Buy', 'at 50', { rot: -0.06, write: seg(t, tBuy - 0.1, tBuy + 0.6), under: seg(t, tPrice - 0.1, tPrice + 0.3), a: split });
        note(lerp(540, 790, split), 930, 1.05, 'Sell', 'at 100', { rot: 0.05, write: seg(t, tSell - 0.1, tSell + 0.6), under: seg(t, tPrice, tPrice + 0.4), a: E.out3(seg(t, tSell - 0.15, tSell)) });
      }
    } });
  cue(tNote, 'slide', { dur: 0.3, gain: 0.18 }); cue(tSell, 'slide', { dur: 0.3, gain: 0.18 });

  // ---------- 5. THE PILE: notes stack on the 100 line
  add({ id: 'C5', at: tSo - 0.08, note: 'hypothetical candle chart near 96; amber dashed line at 100; 14 notes fly in and stack on it; one lonely note at 97 and at 103',
    draw(lt, d, t) {
      fillAll(C.desk); header('A PRICE CHART', 'Notes pile up at 100', E.out3(seg(lt, 0, 0.3)), { size: 84 });
      CA.draw({ view: VIEW, reveal: N0, priceTag: true });
      CA.level(100, seg(t, tSo + 0.05, tSo + 0.7));
      pileDraw(CA, t, tNotes - 0.1, tL100);
      ctx.save(); CA.clip(); LONE.forEach((n, k) => { const kk = E.out3(seg(t, tRp + k * 0.2, tRp + 0.3 + k * 0.2)); if (kk > 0) chipNote(CA.X(n.i), CA.Y(n.p), 1, 0.1 - k * 0.2, kk, String(n.p)); }); ctx.restore();
      if (t > tL100 - 0.1) { const r = rise(t, tL100 - 0.1); chip('Sell notes at 100', 92, 560 + r.dy, { f: FONT.sans(800), size: 46, bg: C.ink, fg: C.desk, alpha: r.a }); }
    } });
  cue(tNotes, 'slide', { dur: tL100 - tNotes, gain: 0.16 });

  // ---------- 6. STALL: watch it climb into the pile and stop
  add({ id: 'S6', at: tWatch - 0.06, note: 'same chart (continuity); "Watch." beat; candles climb to 100 on "climbs", wick pokes the pile on "hits", 3 notes torn off, price turns down on "stops"; pen ring on the top',
    draw(lt, d, t) {
      fillAll(C.desk); const z = E.cam(seg(t, tWatch + 0.1, tClimb + 0.2)), v = CA.mix(VIEW, PUSH, z);
      const rev = N0 + 5 * seg(t, tClimb - 0.05, tStops + 0.5);
      header('WATCH', 'Up to 100, then…', E.out3(seg(lt, 0, 0.3)), { size: 84 });
      CA.draw({ view: v, reveal: rev });
      CA.level(100, 1);
      const tTear = tHits + 0.05;
      pileDraw(CA, 99, 0, 1, (n) => ([0, 3].includes(n.order) ? E.out3(seg(t, tTear + n.order * 0.08, tTear + 0.6 + n.order * 0.08)) : 0));
      penCircle(CA.X(N0 + 1.5), CA.Y(100.05), CA.slot() * 1.8, 60, E.pen(seg(t, tStops - 0.1, tStops + 0.5)), C.amber, 8, 9);
      if (t > tStops + 0.1) { const r = rise(t, tStops + 0.1); chip('Stopped at 100', CA.X(N0 + 2.5), CA.Y(93.6) + r.dy, { f: FONT.sans(800), size: 46, align: 'center', alpha: r.a }); }
    } });
  cue(tClimb, 'slide', { dur: tHits - tClimb, gain: 0.15 }); cue(tHits + 0.05, 'pop', { gain: 0.22 }); cue(tStops, 'thud', { gain: 0.35 });

  // ---------- 7. REPLAY: habit, not a rule; this time it pushes through
  add({ id: 'R7', at: tHabit - 0.1, trans: 'wipe', note: 'wipe; same setup again with the full pile; stamp "Habit, not a rule" on "habit"; on "push right through" candles eat through the notes to 104',
    draw(lt, d, t) {
      fillAll(C.desk); const rev = N0 + 5 * E.inout3(seg(t, tPrice7, tToo7 + 0.2));
      header('REPLAY', 'Another day', E.out3(seg(lt, 0, 0.3)), { size: 84 });
      CB.draw({ view: PUSH, reveal: rev });
      CB.level(100, 1, { alpha: 1 - 0.5 * seg(rev, N0 + 2.2, N0 + 3) });
      pileDraw(CB, 99, 0, 1, (n) => E.out3(seg(rev, N0 + 1.7 + (n.i - 12.9) * 0.35 + n.row * 0.12, N0 + 2.5 + (n.i - 12.9) * 0.35 + n.row * 0.12)));
      if (rev > N0 + 4) { const r = rise(t, tToo7 - 0.1); chip('Pushed through', CB.X(17.8), CB.Y(97.2) + r.dy, { f: FONT.sans(800), size: 46, align: 'center', alpha: r.a }); }
      const sa = 1 - seg(t, tPrice7 - 0.05, tPrice7 + 0.25);
      if (sa > 0) { ctx.save(); ctx.globalAlpha *= sa; stamp('Habit, not a rule', tHabit - 0.02, t, { y: 760, size: 92 }); ctx.restore(); }
    } });
  cue(tHabit, 'slam', { gain: 0.3 }); cue(tPush, 'slide', { dur: 0.8, gain: 0.18 });

  // ---------- 8. TAKEAWAY
  add({ id: 'K8', at: tPrices - 0.1, trans: 'fade', note: 'teacher steps to the middle; card: "Prices often stop at" / "round numbers," / "because people love them" on their words',
    draw(lt, d, t) {
      fillAll(C.desk);
      takeaway(t, 'Prices often stop at', 'round numbers,', 'because people love them', tPrices, tRn8 - 0.1, tPeople - 0.1, { y: 900 });
      [['$10', 260], ['$50', 540], ['$100', 820]].forEach(([s, x], i) => { const k = E.out3(seg(t, tLove + i * 0.12, tLove + 0.3 + i * 0.12)); if (k > 0) tag(x, 1200 - (1 - k) * 20, 0.42, s, { rot: 0.07 * Math.sin(t * 2 + i), a: k, w: 300 }); });
    } });
  cue(tRn8, 'tock', { gain: 0.2 }); cue(tLove, 'pop', { gain: 0.22 });

  // ---------- 9. LOOP: the bike again; your price?
  add({ id: 'L9', at: tSoB - 0.08, note: 'back to the bike (loop) with "$100" circled; "Your price?" chip returns on "be honest", a "?" lands on "pick"',
    draw(lt, d, t) {
      bikeShot(t, { roll: 1, digits: 3, ring: 1, swing: 0.06, z: 1 });
      const r = rise(t, tHonest - 0.1); chip('Your price?', 70, 300 + r.dy, { f: FONT.serif(900, true), size: 80, bg: C.ink, fg: C.desk, pad: 26, alpha: r.a });
      const q = E.out3(seg(t, tPick - 0.1, tPick + 0.2)); if (q > 0) scene(560, 640, lerp(1.3, 1, q), () => text('?', 0, 0, { f: FONT.serif(900), size: 200, color: C.amber, align: 'center' }), q);
    } });
  cue(tHonest, 'tock', { gain: 0.22 }); cue(tPick, 'pop', { gain: 0.22 });

  const bubble = [
    { t: tPpl + 0.25, ...BUB, enter: true, look: 'cam' },
    { t: tSo + 0.2, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: tHabit, ...BUB, look: 'cam', dur: 0.2 },
    { t: tPrices + 0.55, x: 540, y: 520, r: 210, look: 'cam', dur: 0.5 },
    { t: tSoB - 0.08, ...BUB, look: 'cam', dur: 0.01, enter: true },
  ];
  return { shots, cues, bubble };
}
