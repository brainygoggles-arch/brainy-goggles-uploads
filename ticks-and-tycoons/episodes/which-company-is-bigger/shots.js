// tt-0017 "Which company is bigger: the $10 stock or the $500 stock?": market cap = price x number of shares.
// Main device: two tall glass measuring jugs that fill with lemonade up to each stand's TOTAL value (share tickets pour in).
// Hook: two chalkboard price signs on poles over two stands still hidden under sheets (chalk writes the prices in frame 0).
// Different from recent Shorts: no balance scale, share card dividing, shutter, time-lapse, party popper, thought cloud,
// split-flap board, guess timer, stairs or sliced shop grid. Green/red = price direction only (chart candles).
import { ctx, C, FONT, W, H, clamp, lerp, seg, E, rr, text, chip, penStroke, penCircle, rise, measure, rnd, TAU } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { buildCandles, makeChart } from './core/chart.js';
import { BOX, BUB, BUB_CENTER, header, hookHeadline, stamp, takeaway } from './core/scene.js';

const box = (x, y, w, h, r, col, edge, lw = 3) => { rr(x, y, w, h, r); if (col) { ctx.fillStyle = col; ctx.fill(); } if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); } };
const line = (pts, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
const scene = (x, y, s, fn, a = 1, rot = 0) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); fn(); ctx.restore(); };
const PAPER = '#E9E1CF', PAPERD = '#9C8A63', INKD = '#2A2118', SLATE = '#23292B', WOOD = '#8B6A43', WOODD = '#5E4529', SAND = '#C9A877',
  SHEET = '#2C3238', SHEETL = '#3A4148', LEMON = '#EDE3A6', CHALK = '#E4E0D6';
const fmt = (n) => '$' + Math.round(n).toLocaleString('en-US');
let NOW = 0;

// ---------------------------------------------------------------- chalkboard price sign on a pole (centre x, top y)
function sign(x, y, price, k = 1, { a = 1, sub = 'a share', s = 1, pole = true } = {}) {
  scene(x, y, s, () => {
    if (pole) box(-12, 250, 24, 120, 4, WOODD);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(-166, 8, 332, 262, 16); ctx.fill();
    box(-170, 0, 340, 262, 16, WOOD); box(-152, 18, 304, 226, 8, SLATE);
    text(sub, 0, 70, { f: FONT.sans(800), size: 34, color: 'rgba(228,224,214,0.7)', align: 'center' });
    if (k > 0) {
      const w = measure(price, FONT.mono(700), 100);
      ctx.save(); ctx.beginPath(); ctx.rect(-w / 2 - 10, 80, (w + 20) * clamp(k), 150); ctx.clip();
      text(price, 0, 192, { f: FONT.mono(700), size: 100, color: CHALK, align: 'center' }); ctx.restore();
      if (k < 1) { const cx = -w / 2 - 10 + (w + 20) * k; scene(cx, 150 + Math.sin(k * 40) * 14, 1, () => { box(-9, -30, 18, 60, 5, '#F4F1EA'); }, 1, 0.5); }
    }
  }, a);
}
// ---------------------------------------------------------------- lemonade stand (centre x, roof y)
function stand(x, y, { s = 1, a = 1 } = {}) {
  scene(x, y, s, () => {
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(0, 372, 220, 18, 0, 0, TAU); ctx.fill();
    box(-180, 30, 14, 300, 4, WOODD); box(166, 30, 14, 300, 4, WOODD);
    for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? PAPER : SAND; ctx.beginPath(); const x0 = -200 + i * (400 / 6); ctx.moveTo(x0, 0); ctx.lineTo(x0 + 400 / 6, 0); ctx.lineTo(x0 + 400 / 6, 56); ctx.quadraticCurveTo(x0 + 200 / 6, 80, x0, 56); ctx.closePath(); ctx.fill(); }
    box(-200, -10, 400, 14, 6, WOOD);
    box(-196, 190, 392, 170, 10, WOOD); box(-180, 206, 360, 138, 6, '#A9845A');
    text('LEMONADE', 0, 292, { f: FONT.serif(900), size: 50, color: '#3B2A18', align: 'center' });
    box(-204, 176, 408, 20, 6, WOODD);
    ctx.fillStyle = 'rgba(236,230,217,0.22)'; ctx.beginPath(); ctx.moveTo(-60, 176); ctx.lineTo(-52, 96); ctx.lineTo(8, 96); ctx.lineTo(16, 176); ctx.closePath(); ctx.fill();
    ctx.fillStyle = LEMON; ctx.beginPath(); ctx.moveTo(-58, 176); ctx.lineTo(-54, 126); ctx.lineTo(10, 126); ctx.lineTo(14, 176); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(236,230,217,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(20, 130, 22, -1.3, 1.3); ctx.stroke();
    [70, 118].forEach((cx) => { ctx.fillStyle = PAPER; ctx.beginPath(); ctx.moveTo(cx - 18, 176); ctx.lineTo(cx - 22, 132); ctx.lineTo(cx + 22, 132); ctx.lineTo(cx + 18, 176); ctx.closePath(); ctx.fill(); });
  }, a);
}
// ---------------------------------------------------------------- the sheet still covering a stand (lift 0..1)
function sheetCover(x, y, t, lift = 0, q = 0) {
  if (lift >= 1) return; const dy = -380 * E.in3(lift), a = 1 - E.in3(lift);
  scene(x, y + dy, 1, () => {
    ctx.fillStyle = SHEET; ctx.beginPath(); ctx.moveTo(-200, 10); ctx.quadraticCurveTo(0, -40, 200, 10);
    for (let i = 0; i <= 10; i++) { const xx = 230 - i * 46, yy = 372 + Math.sin(t * 2.2 + i * 1.3) * 7; ctx.lineTo(xx, yy); }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = SHEETL; ctx.lineWidth = 4; [[-110, 40, -140, 340], [-10, 20, -20, 350], [100, 40, 130, 345]].forEach(([a1, b1, a2, b2]) => { ctx.beginPath(); ctx.moveTo(a1, b1); ctx.quadraticCurveTo((a1 + a2) / 2 + Math.sin(t * 1.7) * 8, (b1 + b2) / 2, a2, b2); ctx.stroke(); });
    if (q > 0) text('?', 0, 250 - (1 - q) * 12, { f: FONT.serif(900, true), size: 170, color: C.amber, align: 'center', alpha: q });
  }, a);
}
// ---------------------------------------------------------------- share ticket
function ticket(x, y, price, { w = 120, h = 70, rot = 0, a = 1 } = {}) {
  scene(x, y, 1, () => {
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; rr(-w / 2 + 3, -h / 2 + 5, w, h, 8); ctx.fill();
    ctx.fillStyle = PAPER; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 8); ctx.fill();
    ctx.fillStyle = C.desk; [-1, 1].forEach((sg) => { ctx.beginPath(); ctx.arc(sg * w / 2, 0, h * 0.13, 0, TAU); ctx.fill(); });
    ctx.strokeStyle = PAPERD; ctx.setLineDash([4, 4]); ctx.lineWidth = 2; ctx.strokeRect(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16); ctx.setLineDash([]);
    if (price) text(price, 0, h * 0.17, { f: FONT.mono(700), size: h * 0.42, color: INKD, align: 'center' });
  }, a, rot);
}
// ---------------------------------------------------------------- glass measuring jug filled to `val` (of max 10,000)
const JUG = { w: 250, h: 600, max: 10000 };
const jugY = (base, v) => base - (JUG.h - 30) * (v / JUG.max);
function jug(x, base, val, { a = 1 } = {}) {
  const { w, h } = JUG, top = base - h, fillH = (h - 30) * clamp(val / JUG.max);
  scene(0, 0, 1, () => {
    ctx.fillStyle = 'rgba(236,230,217,0.06)'; rr(x - w / 2, top, w, h, 26); ctx.fill();
    if (fillH > 0) {
      ctx.save(); rr(x - w / 2, top, w, h, 26); ctx.clip();
      const sy = base - fillH, wv = (k) => Math.sin(NOW * 3 + k) * 5;
      ctx.fillStyle = LEMON; ctx.globalAlpha *= 0.88; ctx.beginPath(); ctx.moveTo(x - w / 2, base + 4);
      for (let i = 0; i <= 10; i++) ctx.lineTo(x - w / 2 + (i / 10) * w, sy + wv(i * 0.9));
      ctx.lineTo(x + w / 2, base + 4); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    ctx.strokeStyle = 'rgba(236,230,217,0.75)'; ctx.lineWidth = 5; rr(x - w / 2, top, w, h, 26); ctx.stroke();
    ctx.strokeStyle = 'rgba(236,230,217,0.5)'; ctx.beginPath(); ctx.arc(x + w / 2 + 6, top + 170, 60, -1.3, 1.3); ctx.stroke();
    for (let v = 2000; v <= 10000; v += 2000) {
      const yy = jugY(base, v);
      line([[x - w / 2, yy], [x - w / 2 + 34, yy]], 'rgba(236,230,217,0.75)', 3);
      text(v / 1000 + 'k', x - w / 2 + 42, yy + 11, { f: FONT.mono(600), size: 30, color: C.muted });
    }
  }, a);
}

// ---------------------------------------------------------------- chart scenario (hypothetical daily candles of the $10 stock)
const { candles: CND } = buildCandles({ start: 9.55, seed: 5, legs: [{ to: 10.35, n: 6 }, { to: 9.9, n: 3 }, { to: 10.5, n: 4 }, { to: 10.15, n: 3 }] });
const NC = CND.length, LAST = CND[NC - 1].c;

export function buildShots() {
  const shots = [], cues = [], add = (s) => shots.push(s), cue = (t, type, o = {}) => cues.push({ t, type, ...o });
  const XL = 300, XR = 780, SIGN_Y = 510, ROOF_Y = 860;

  // ---------------------------------------------------------------- 0-1 · hook + guess: two price signs, two hidden stands
  const tTen0 = Wd('ten', 0), tFive0 = Wd('five', 0), tHund0 = Wd('hundred', 0), tWhich = Wd('which', 0), tBig0 = Wd('bigger', 0);
  const t1 = L(1), tGuess = Wd('guess', 1), t2 = L(2);
  const hookScene = (t) => {
    const q = E.out3(seg(t, tBig0 - 0.1, tBig0 + 0.2));
    sheetCover(XL, ROOF_Y, t, 0, q); sheetCover(XR, ROOF_Y, t + 1.3, 0, q);
    sign(XL, SIGN_Y, '$10', E.inout3(seg(t, 0, tTen0 + 0.35)));
    sign(XR, SIGN_Y, '$500', E.inout3(seg(t, tFive0 - 0.35, tHund0 + 0.45)));
    const r = rise(t, tWhich - 0.15);
    if (r.a > 0) { text('Company size?', XL, 1300 - r.dy, { f: FONT.sans(800), size: 44, color: C.muted, align: 'center', alpha: r.a }); text('Company size?', XR, 1300 - r.dy, { f: FONT.sans(800), size: 44, color: C.muted, align: 'center', alpha: r.a }); }
  };
  add({ id: 'hook', at: 0, note: 'chalk writes $10 in frame 0, $500 on "five hundred"; sheets ruffle; ? on the sheets on "bigger"', draw: (lt, d, t) => {
    hookHeadline('Which company', 'is bigger?', { y: 250, size: 96 });
    hookScene(t);
  } });
  cue(tBig0, 'tock', { gain: 0.25 });
  add({ id: 'guess', at: t1, note: 'carry: header "Make your guess"; amber pointer hops between the signs; "Your guess?" chip', draw: (lt, d, t) => {
    header('YOUR TURN', 'Make your guess', seg(t, t1, t1 + 0.3));
    hookScene(t);
    const hop = Math.floor((t - t1) / 0.45) % 2, px = hop ? XR : XL, k = E.out3(seg((t - t1) % 0.45, 0, 0.18));
    if (t > t1 + 0.15) scene(px, SIGN_Y - 20 - (1 - k) * 16, 1, () => { penStroke([[0, -60], [0, -4]], 1, C.amber, 8, 5); penStroke([[-22, -28], [0, -2], [22, -28]], 1, C.amber, 8, 6); });
    const r = rise(t, tGuess - 0.15);
    if (r.a > 0) chip('Your guess?', 540, 440 - r.dy, { f: FONT.sans(800), size: 50, align: 'center', bg: C.amber, alpha: r.a });
  } });
  cue(tGuess, 'pop', { gain: 0.18 });

  // ---------------------------------------------------------------- 2 · sheets off: two lemonade stands; pieces called shares
  const tLem = Wd('lemonade', 2), tPieces = Wd('pieces', 2), tShares2 = Wd('shares', 2);
  add({ id: 'stands', at: t2, note: 'sheets fly off on "lemonade"; ticket stack on "pieces"; 1 piece = 1 share on "shares"', draw: (lt, d, t) => {
    header('PICTURE THIS', 'Two lemonade stands', seg(t, t2, t2 + 0.3));
    const lift = seg(t, tLem - 0.15, tLem + 0.45);
    stand(XL, ROOF_Y); stand(XR, ROOF_Y);
    sheetCover(XL, ROOF_Y, t, lift); sheetCover(XR, ROOF_Y, t + 1.3, lift);
    sign(XL, SIGN_Y, '$10'); sign(XR, SIGN_Y, '$500');
    const pk = E.out3(seg(t, tPieces - 0.1, tPieces + 0.3));
    if (pk > 0) {
      for (let i = 0; i < 4; i++) ticket(200 + i * 5, 1300 - i * 9 + (1 - pk) * 20, '', { w: 150, h: 80, rot: -0.05 + i * 0.02, a: pk });
      const sk = E.out3(seg(t, tShares2 - 0.15, tShares2 + 0.2));
      if (sk > 0) { text('1 piece', 320, 1312, { f: FONT.sans(800), size: 58, alpha: sk }); text('= 1 share', 560, 1314, { f: FONT.serif(900, true), size: 72, color: C.amber, alpha: sk }); }
    }
  } });
  cue(tLem, 'slide', { dur: 0.5, gain: 0.2 }); cue(tShares2, 'pop', { gain: 0.18 });

  // ---------------------------------------------------------------- 3-4 · stand one: 10 tickets of $500; stand two: 1,000 tickets of $10
  const t3 = L(3), tTen3 = Wd('ten', 3), tFive3 = Wd('five', 3);
  const t4 = L(4), tThou4 = Wd('thousand', 4), tTen4 = Wd('ten', 4), t5 = L(5);
  const ticketsScene = (t) => {
    const one = t < t4;
    header(one ? 'STAND ONE' : 'STAND TWO', one ? 'Few shares, high price' : 'Many shares, low price', seg(t, one ? t3 : t4, (one ? t3 : t4) + 0.3));
    const fL = one ? 1 : 0.35, fR = one ? 0.35 : 1;
    stand(XL, 960, { s: 0.75, a: fL }); stand(XR, 960, { s: 0.75, a: fR });
    for (let i = 0; i < 10; i++) {
      const k = E.out3(seg(t, tTen3 - 0.1 + i * 0.06, tTen3 + 0.25 + i * 0.06)); if (k <= 0) continue;
      const col = i % 3, row = Math.floor(i / 3), last = i === 9;
      ticket(lerp(XL, last ? XL : 160 + col * 140, k), lerp(1040, 520 + row * 100, k), '$500', { w: 130, h: 76, rot: (col - 1) * 0.05, a: fL });
    }
    const c1 = rise(t, tTen3 - 0.1), p1 = rise(t, tFive3 - 0.15);
    if (c1.a > 0) chip('10 shares', XL, 1250 - c1.dy, { f: FONT.sans(800), size: 48, align: 'center', bg: C.ink, alpha: c1.a * fL });
    if (p1.a > 0) text('$500 each', XL, 1330 - p1.dy, { f: FONT.mono(700), size: 46, color: C.amber, align: 'center', alpha: p1.a * fL });
    const kk = seg(t, tThou4 - 0.15, tThou4 + 0.9), n = Math.round(1000 * E.inout3(kk));
    for (let i = 0; i < n; i++) {
      const col = i % 25, row = Math.floor(i / 25);
      ctx.fillStyle = (i * 7) % 11 === 0 ? '#D8CDB2' : PAPER; ctx.fillRect(620 + col * 13, 480 + row * 9, 10, 6.5);
    }
    if (kk > 0) { const r = rise(t, tThou4 - 0.15); chip(n.toLocaleString('en-US') + ' shares', XR, 1250 - r.dy, { f: FONT.sans(800), size: 48, align: 'center', bg: C.ink, alpha: r.a }); }
    const p2 = rise(t, tTen4 - 0.15);
    if (p2.a > 0) text('$10 each', XR, 1330 - p2.dy, { f: FONT.mono(700), size: 46, color: C.amber, align: 'center', alpha: p2.a });
  };
  add({ id: 'stand1', at: t3, note: 'left stand lit; ten $500 tickets fly out on "ten"; 10 shares / $500 each on their words', draw: (lt, d, t) => ticketsScene(t) });
  add({ id: 'stand2', at: t4, note: 'carry: right stand lit; 1,000 tiny tickets count up on "thousand"; $10 each on "ten"', draw: (lt, d, t) => ticketsScene(t) });
  for (let i = 0; i < 4; i++) cue(tTen3 + i * 0.15, 'pop', { gain: 0.1 });
  cue(tThou4, 'slide', { dur: 0.9, gain: 0.16 });

  // ---------------------------------------------------------------- 5-6 · multiply: tickets pour into jugs; the $10 one fills higher
  const tMult = Wd('multiply', 5), tFiveK = Wd('thousand', 5), t6 = L(6), tTwo6 = Wd('two', 6), tTenK = Wd('thousand', 6), tBig6 = Wd('bigger', 6), tTenD = Wd('tendollar', 6);
  const BASE = 1100;
  const jugScene = (t) => {
    NOW = t;
    header('NOW MULTIPLY', 'Fill the jug', seg(t, t5, t5 + 0.3));
    const vL = 5000 * E.inout3(seg(t, tMult + 0.1, tFiveK + 0.1)), vR = 10000 * E.inout3(seg(t, tTwo6 - 0.1, tTenK + 0.25));
    jug(XL, BASE, vL); jug(XR, BASE, vR);
    [[XL, tMult + 0.1, tFiveK + 0.1, '$500', 10], [XR, tTwo6 - 0.1, tTenK + 0.25, '$10', 14]].forEach(([x, a0, a1, p, n]) => {
      for (let i = 0; i < n; i++) { const s0 = lerp(a0, a1 - 0.25, i / n), k = seg(t, s0, s0 + 0.35); if (k <= 0 || k >= 1) continue; ticket(x + (rnd(i * 3 + x) - 0.5) * 120, lerp(440, BASE - 120, E.in3(k)), p, { w: 100, h: 56, rot: (rnd(i) - 0.5) * 0.8, a: 1 - seg(k, 0.85, 1) }); }
    });
    const fa = clamp(seg(t, t5 + 0.2, t5 + 0.45));
    text('10 × $500', XL, BASE + 80, { f: FONT.mono(700), size: 48, align: 'center', alpha: fa });
    text('1,000 × $10', XR, BASE + 80, { f: FONT.mono(700), size: 48, align: 'center', alpha: fa });
    const a = rise(t, tFiveK - 0.15), b = rise(t, tTenK - 0.15);
    if (a.a > 0) chip(fmt(5000), XL, jugY(BASE, 5000) - 60 - a.dy, { size: 52, align: 'center', bg: C.ink, alpha: a.a });
    if (b.a > 0) chip(fmt(10000), XR, BASE - JUG.h - 62 - b.dy, { size: 52, align: 'center', bg: C.amber, alpha: b.a });
    const ck = E.pen(seg(t, tBig6 - 0.15, tBig6 + 0.4));
    if (ck > 0) penCircle(XR, BASE - 300, 180, 330, ck, C.amber, 7, 9);
    const s = rise(t, tTenD - 0.15);
    if (s.a > 0) { text('the $500 stock', XL, BASE + 150 - s.dy, { f: FONT.sans(800), size: 44, color: C.muted, align: 'center', alpha: s.a }); text('the $10 stock', XR, BASE + 150 - s.dy, { f: FONT.sans(800), size: 44, color: C.amber, align: 'center', alpha: s.a }); }
  };
  add({ id: 'jugs', at: t5, note: 'two empty jugs; $500 tickets pour in, left fills to $5,000 on "five thousand"', draw: (lt, d, t) => jugScene(t) });
  add({ id: 'jugs2', at: t6, note: 'carry: right fills to $10,000 on "ten thousand"; pen circle on "bigger"', draw: (lt, d, t) => jugScene(t) });
  cue(tFiveK, 'tock', { gain: 0.22 }); cue(tTenK, 'tock', { gain: 0.25 }); cue(tBig6, 'thud', { gain: 0.3 });

  // ---------------------------------------------------------------- 7-8 · the name: market cap = price x shares; one way to measure size
  const t7 = L(7), tPrice7 = Wd('price', 7), tTimes = Wd('times', 7), tNum = Wd('number', 7), tMkt = Wd('market', 7);
  const t8 = L(8), tWay = Wd('way', 8), tMeasure = Wd('measure', 8), t9 = L(9);
  const capScene = (t) => {
    const hi = (t0) => E.out3(seg(t, t0 - 0.12, t0 + 0.12)), y = 560;
    [['Price', 465, tPrice7, FONT.sans(800), 'right'], ['×', 525, tTimes, FONT.mono(700), 'center'], ['Shares', 585, tNum, FONT.sans(800), 'left']].forEach(([s, x, t0, f, al]) => {
      const h = hi(t0); if (h > 0) text(s, x, y + (1 - h) * 12, { f, size: 100, align: al, alpha: h });
    });
    stamp('= Market cap', tMkt - 0.05, t, { x: 500, y: 770, size: 96 });
    const gone = 1 - seg(t, tMkt + 0.05, tMkt + 0.3), ka = hi(tPrice7) * gone, kb = hi(tNum) * gone;
    if (ka > 0) { sign(330, 960, '$10', 1, { s: 0.55, pole: false, a: ka }); text('price of 1 share', 330, 1150, { f: FONT.sans(800), size: 38, color: C.muted, align: 'center', alpha: ka }); }
    if (kb > 0) {
      ctx.save(); ctx.globalAlpha = kb;
      for (let i = 0; i < 400; i++) { ctx.fillStyle = (i * 7) % 11 === 0 ? '#D8CDB2' : PAPER; ctx.fillRect(640 + (i % 20) * 11, 975 + Math.floor(i / 20) * 7.5, 8.5, 5); }
      ctx.restore(); text('how many shares', 750, 1150, { f: FONT.sans(800), size: 38, color: C.muted, align: 'center', alpha: kb });
    }
    const e = rise(t, tMkt + 0.3);
    if (e.a > 0) {
      text('$500 × 10 = $5,000', 540, 990 - e.dy, { f: FONT.mono(600), size: 50, color: C.muted, align: 'center', alpha: e.a });
      text('$10 × 1,000 = $10,000', 540, 1070 - e.dy, { f: FONT.mono(700), size: 50, align: 'center', alpha: e.a });
    }
    const tk = E.pen(seg(t, tMeasure - 0.2, tMeasure + 0.5));
    if (tk > 0) {
      const x1 = lerp(170, 930, tk);
      box(170, 1236, x1 - 170, 44, 4, '#D9C27A');
      for (let x = 190; x < x1; x += 26) line([[x, 1236], [x, 1236 + ((x - 190) % 130 === 0 ? 24 : 12)]], '#3B2A18', 3);
      box(90, 1212, 96, 92, 20, '#B8955A'); box(113, 1233, 50, 50, 25, '#7E6338');
    }
    const w = rise(t, tWay - 0.15);
    if (w.a > 0 && t >= t8) chip('one way to measure', 540, 1170 - w.dy, { f: FONT.sans(800), size: 44, align: 'center', bg: C.ink, alpha: w.a });
  };
  add({ id: 'cap', at: t7, note: 'Price x Shares light up on their words; stamp "= Market cap"; both sums', draw: (lt, d, t) => capScene(t) });
  add({ id: 'measure', at: t8, note: 'carry: tape measure pulls out on "measure"; chip "one way to measure"', draw: (lt, d, t) => capScene(t) });
  cue(tMkt, 'thud', { gain: 0.3 }); cue(tMeasure, 'slide', { dur: 0.6, gain: 0.15 });

  // ---------------------------------------------------------------- 9 · a price chart shows one share, not the company
  const tChart = Wd('chart', 9), tOne9 = Wd('one', 9), tNot9 = Wd('not', 9), tComp9 = Wd('company', 9), t10 = L(10);
  const ch = makeChart(CND, BOX, { decimals: 2 });
  const view = ch.fit(0, NC - 1, 0.25, { right: 3.5, lo: 8.4, hi: 11.2 });
  add({ id: 'chart', at: t9, note: 'hypothetical chart of the $10 stock forms; "price of 1 share" on "one share"; "Number of shares? Not on this chart" on "not the company"', draw: (lt, d, t) => {
    header('ON A CHART', 'Price of one share', seg(t, t9, t9 + 0.3));
    ch.draw({ view, reveal: NC * clamp(seg(t, t9 + 0.05, tChart + 0.6)) });
    ch.level(LAST, seg(t, tOne9 - 0.3, tOne9 + 0.2), { from: NC - 4 });
    const r = rise(t, tOne9 - 0.15);
    if (r.a > 0) chip('$' + LAST.toFixed(2) + ' = price of 1 share', ch.X(NC - 1) + 10, ch.Y(LAST) - 90 - r.dy, { f: FONT.sans(800), size: 42, align: 'right', bg: C.amber, alpha: r.a });
    const n = rise(t, tNot9 - 0.1);
    if (n.a > 0) {
      ctx.save(); ctx.globalAlpha = n.a; ctx.fillStyle = 'rgba(15,17,19,0.85)'; rr(110, 1085 - n.dy, 640, 160, 18); ctx.fill(); ctx.setLineDash([12, 10]); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; rr(110, 1085 - n.dy, 640, 160, 18); ctx.stroke(); ctx.restore();
      text('Number of shares?', 140, 1150 - n.dy, { f: FONT.sans(800), size: 48, alpha: n.a });
      const c = rise(t, tComp9 - 0.1);
      text('Not on this chart', 140, 1215 - n.dy, { f: FONT.serif(900, true), size: 48, color: C.amber, alpha: c.a });
    }
  } });
  cue(tOne9, 'tock', { gain: 0.2 });

  // ---------------------------------------------------------------- 10 · takeaway (the send line)
  const tPricey = Wd('pricey', 10), tDoesnt = Wd("doesn't", 10), t11 = L(11);
  add({ id: 'takeaway', at: t10, trans: 'fade', note: 'teacher centred; "A pricey share / doesn\'t mean a big company."', draw: (lt, d, t) => {
    takeaway(t, 'Remember', 'A pricey share', "doesn't mean a big company.", t10, tPricey - 0.12, tDoesnt - 0.12);
  } });

  // ---------------------------------------------------------------- 11 · the question: back to the $500 sign
  const tPrice11 = Wd('price', 11), tAsk = Wd('ask', 11), tWhat = Wd('what', 11);
  add({ id: 'question', at: t11, note: 'the $500 sign from the hook returns; "Shares: ?" on "price"; "What would you ask?" chip on "what"', draw: (lt, d, t) => {
    sign(540, 640, '$500', 1, { a: clamp(seg(t, t11, t11 + 0.25)), s: 1.1, pole: false });
    const r = rise(t, tPrice11 - 0.1);
    if (r.a > 0) { text('Shares:', 500, 1080 - r.dy, { f: FONT.sans(800), size: 64, align: 'right', alpha: r.a }); text('?', 530, 1086 - r.dy, { f: FONT.mono(700), size: 96, color: C.amber, alpha: r.a }); }
    const w = rise(t, tWhat - 0.12);
    if (w.a > 0) chip('What would you ask?', 540, 1240 - w.dy, { f: FONT.sans(800), size: 54, align: 'center', bg: C.amber, alpha: w.a });
  } });
  cue(tAsk, 'pop', { gain: 0.18 });

  const bubble = [
    { t: t1 + 0.15, ...BUB, enter: true, look: 'cam' },
    { t: t5 + 0.2, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: t7, ...BUB, look: 'cam', dur: 0.2 },
    { t: t9 + 0.2, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: t10 + 0.9, ...BUB_CENTER, look: 'cam', dur: 0.65 },
    { t: t11 + 0.2, x: 540, y: 380, r: 140, look: 'cam', dur: 0.5 },
  ];
  return { shots, cues, bubble };
}
