// tt-0016 "One share became two. Are you richer?": what a stock split is.
// Main device: a brass balance scale that weighs value (a $10 bill vs two $5 bills, then a $100 share vs two $50 shares).
// Second device: share cards that divide like a cell, and a hypothetical chart whose old candles are redrawn to half.
// Green/red = price direction only. Bills and cards are paper; the teaching pen is amber; the scale is brass.
import { ctx, C, FONT, W, H, clamp, lerp, seg, E, rr, text, chip, penStroke, penCircle, rise, measure, rnd, TAU } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { buildCandles, makeChart } from './core/chart.js';
import { BOX, BUB, BUB_CENTER, header, stamp, takeaway } from './core/scene.js';

const circ = (x, y, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
const box = (x, y, w, h, r, col, edge, lw = 3) => { rr(x, y, w, h, r); if (col) { ctx.fillStyle = col; ctx.fill(); } if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); } };
const line = (pts, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
const scene = (x, y, s, fn, a = 1, rot = 0) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); fn(); ctx.restore(); };
const PAPER = '#E9E1CF', PAPERD = '#9C8A63', INKD = '#2A2118', BRASS = '#B8955A', BRASSD = '#7E6338', BRASSL = '#D7B97C', NOTE = '#D3CDB8', NOTED = '#6F6A58';

// ---------------------------------------------------------------- paper share card (centre x,y)
function card(x, y, price, { w = 300, h = 190, rot = 0, a = 1, title = 'SHARE' } = {}) {
  scene(x, y, 1, () => {
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(-w / 2 + 6, -h / 2 + 10, w, h, 14); ctx.fill();
    box(-w / 2, -h / 2, w, h, 14, PAPER);
    box(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24, 8, null, PAPERD, 3);
    box(-w / 2 + 20, -h / 2 + 20, w - 40, h - 40, 6, null, 'rgba(156,138,99,0.45)', 1.5);
    text(title, 0, -h / 2 + 20 + h * 0.17, { f: FONT.mono(700), size: Math.max(18, h * 0.12), color: '#5A4E3C', align: 'center', spacing: 4 });
    text(price, 0, h * 0.2, { f: FONT.mono(700), size: h * 0.34, color: INKD, align: 'center' });
    ctx.strokeStyle = C.amber; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(w / 2 - 44, h / 2 - 42, 16, 0, TAU); ctx.stroke();
  }, a, rot);
}
// ---------------------------------------------------------------- banknote (not green: green means price up on this channel)
function bill(x, y, amt, { s = 1, rot = 0, a = 1 } = {}) {
  scene(x, y, s, () => {
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; rr(-118, -50, 240, 108, 8); ctx.fill();
    box(-120, -54, 240, 108, 8, NOTE);
    box(-110, -44, 220, 88, 5, null, NOTED, 2.5);
    ctx.strokeStyle = NOTED; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(-52, 0, 30, 34, 0, 0, TAU); ctx.stroke();
    text('$', -52, 13, { f: FONT.mono(700), size: 38, color: NOTED, align: 'center' });
    text(amt, 50, 20, { f: FONT.mono(700), size: 56, color: INKD, align: 'center' });
    text(amt.replace('$', ''), -96, -22, { f: FONT.mono(700), size: 18, color: NOTED, align: 'left' });
  }, a, rot);
}
// ---------------------------------------------------------------- brass balance scale. tilt < 0: left pan down.
function scale(cx, by, tilt, leftFn, rightFn, { half = 280, drop = 230 } = {}) {
  // stand
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(cx, by + 492, 210, 18, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = BRASSD; ctx.beginPath(); ctx.moveTo(cx - 170, by + 490); ctx.lineTo(cx + 170, by + 490); ctx.lineTo(cx + 120, by + 452); ctx.lineTo(cx - 120, by + 452); ctx.closePath(); ctx.fill();
  box(cx - 13, by, 26, 456, 6, BRASS); box(cx - 5, by + 10, 6, 430, 3, BRASSL);
  // pointer (shows level)
  scene(cx, by, 1, () => { line([[0, 0], [0, 120]], C.ink, 5); }, 1, -tilt * 1.0);
  box(cx - 40, by + 116, 80, 14, 7, '#3A3F46'); line([[cx, by + 112], [cx, by + 134]], C.muted, 3);
  // beam
  const ex = half * Math.cos(tilt), ey = half * Math.sin(tilt);
  scene(cx, by, 1, () => { box(-half - 10, -9, 2 * half + 20, 18, 9, BRASS); box(-half, -4, 2 * half, 4, 2, BRASSL); }, 1, tilt);
  circ(cx, by, 22, BRASSD); circ(cx, by, 10, BRASSL);
  [[-1, leftFn], [1, rightFn]].forEach(([sgn, fn]) => {
    const hx = cx + sgn * ex, hy = by + sgn * ey, py = hy + drop;
    line([[hx, hy], [hx - 132, py]], 'rgba(215,185,124,0.7)', 3); line([[hx, hy], [hx + 132, py]], 'rgba(215,185,124,0.7)', 3);
    circ(hx, hy, 10, BRASSD);
    if (fn) fn(hx, py - 10);
    ctx.fillStyle = BRASS; ctx.beginPath(); ctx.moveTo(hx - 150, py); ctx.quadraticCurveTo(hx, py + 70, hx + 150, py); ctx.closePath(); ctx.fill();
    box(hx - 152, py - 6, 304, 12, 6, BRASSL);
  });
}
// item dropping onto a pan: returns {dy, a, on}
const dropK = (t, t0, d = 0.32) => { const k = seg(t, t0 - d, t0); return { dy: -150 * (1 - E.in3(k)), a: 1, on: k > 0 }; };

// ---------------------------------------------------------------- chart scenario (hypothetical daily candles)
const PRE = buildCandles({ start: 97, seed: 7, legs: [{ to: 103.4, n: 4 }, { to: 99.2, n: 3 }, { to: 102.8, n: 4 }] }).candles;
const NP = PRE.length;
const P_LAST = PRE[NP - 1].c;
const POST = buildCandles({ start: +(P_LAST / 2).toFixed(2), seed: 9, legs: [{ to: 52.9, n: 3 }, { to: 50.4, n: 2 }, { to: 52.3, n: 2 }] }).candles;
const NQ = POST.length;
function dataAt(k) { // k: 0 raw prices .. 1 old prices redrawn (÷2)
  const f = 1 - 0.5 * k;
  return [...PRE.map((c) => ({ ...c, o: c.o * f, h: c.h * f, l: c.l * f, c: c.c * f })), ...POST.map((c) => ({ ...c }))].map((c, i) => ({ ...c, i, v: 1 }));
}
const RAW_VIEW = { i0: -0.8, i1: NP + NQ + 1.4, lo: 40, hi: 112 };
const adjLo = Math.min(...dataAt(1).map((c) => c.l)), adjHi = Math.max(...dataAt(1).map((c) => c.h));
const ADJ_VIEW = { i0: -0.8, i1: NP + NQ + 1.4, lo: adjLo - (adjHi - adjLo) * 0.45, hi: adjHi + (adjHi - adjLo) * 1.25 };

// ---------------------------------------------------------------- shots
export function buildShots() {
  const shots = [], cues = [], add = (s) => shots.push(s), cue = (t, type, o = {}) => cues.push({ t, type, ...o });

  // 0 · hook: one card divides into two; the total is a question
  const tTwo0 = Wd('two', 0), tAre = Wd('are', 0), tRicher = Wd('richer', 0);
  add({ id: 'hook', at: 0, note: 'one share card bobbing, divides on "two"; Total $? on "Are", circle on "richer"', draw: (lt) => {
    const k = seg(lt, tTwo0, tTwo0 + 0.55), off = 215 * E.settle(k), bob = Math.sin(lt * 2.6) * 10, split = lt >= tTwo0;
    text('You own', 540, 330, { f: FONT.sans(800), size: 54, color: C.muted, align: 'center' });
    const pk = split ? E.out3(seg(lt, tTwo0, tTwo0 + 0.25)) : 1;
    text(split ? '2 shares' : '1 share', 540, 470 - (split ? (1 - pk) * 14 : 0), { f: FONT.serif(900), size: 118, align: 'center', color: split ? C.amber : C.ink, alpha: split ? pk : 1 });
    const cy = 820 + bob * (1 - k * 0.6), rot = Math.sin(lt * 1.9) * 0.02;
    if (!split) {
      card(540, cy, '$100', { w: 400, h: 255, rot });
      const ck = seg(lt, tTwo0 - 0.5, tTwo0 - 0.05);
      if (ck > 0) { ctx.save(); ctx.setLineDash([14, 12]); penStroke([[540, cy - 165], [540, cy + 165]], E.pen(ck), C.amber, 6, 11); ctx.restore(); }
    } else {
      card(540 - off, cy, '$50', { w: 400, h: 255, rot: rot - 0.03 * k });
      card(540 + off, cy, '$50', { w: 400, h: 255, rot: rot + 0.03 * k });
    }
    const r = rise(lt, tAre - 0.1);
    if (r.a > 0) {
      text('Total value:', 470, 1170 - r.dy, { f: FONT.sans(800), size: 62, align: 'right', alpha: r.a });
      text('$?', 500, 1172 - r.dy, { f: FONT.mono(700), size: 84, color: C.amber, alpha: r.a });
    }
    penCircle(553, 1146, 76, 64, E.pen(seg(lt, tRicher - 0.05, tRicher + 0.4)), C.amber, 6, 4);
  } });
  cue(tTwo0, 'pop', { gain: 0.3 }); cue(tRicher, 'tock', { gain: 0.2 });

  // 1 · ten-dollar bill vs two fives on the scale
  const t1 = L(1), tTwo1 = Wd('two', 1), tFives = Wd('fives', 1), tStill1 = Wd('still', 1);
  add({ id: 'bills', at: t1, note: 'scale: $10 left; two $5 drop on "two"/"fives"; levels; chips on "Still"', draw: (lt, d, t) => {
    header('EVERYDAY SWAP', 'A ten for two fives', seg(t, t1, t1 + 0.3));
    const lev = E.settle(seg(t, tFives, tFives + 0.7)), tilt = lerp(-0.17, 0, lev) + (t < tFives && t > tTwo1 ? 0.04 : 0);
    const d1 = dropK(t, tTwo1 + 0.05), d2 = dropK(t, tFives + 0.05);
    scale(540, 640, tilt, (x, y) => bill(x, y - 54, '$10', { rot: -0.03 }), (x, y) => {
      if (d1.on) bill(x - 6, y - 54 + d1.dy, '$5', { rot: 0.04, a: d1.a });
      if (d2.on) bill(x + 14, y - 130 + d2.dy, '$5', { rot: -0.05, a: d2.a });
    });
    const r = rise(t, tStill1 - 0.1);
    if (r.a > 0) {
      chip('$10', 260, 1230 - r.dy, { size: 50, align: 'center', alpha: r.a, bg: C.ink });
      text('=', 540, 1250 - r.dy, { f: FONT.mono(700), size: 80, color: C.amber, align: 'center', alpha: r.a });
      chip('$5 + $5', 820, 1230 - r.dy, { size: 50, align: 'center', alpha: r.a, bg: C.ink });
    }
  } });
  cue(tTwo1 + 0.05, 'tock', { gain: 0.25 }); cue(tFives + 0.05, 'tock', { gain: 0.25 }); cue(tStill1, 'pop', { gain: 0.18 });

  // 2 · the name + every share divides
  const t2 = L(2), tSplit2 = Wd('split', 2), tCuts = Wd('cuts', 2), tMore2 = Wd('more', 2);
  add({ id: 'name', at: t2, note: 'stamp "Stock split"; four cards divide into eight on "cuts"; count 4 -> 8 on "more"', draw: (lt, d, t) => {
    stamp('Stock split', tSplit2 - 0.05, t, { x: 470, y: 460, size: 96 });
    const r0 = rise(t, tCuts - 0.15);
    text('Every share', 120, 720 - r0.dy, { f: FONT.sans(800), size: 54, alpha: r0.a });
    text('→ two shares', 440, 720 - r0.dy, { f: FONT.sans(800), size: 54, color: C.amber, alpha: r0.a });
    for (let row = 0; row < 2; row++) for (let j = 0; j < 2; j++) {
      const n = row * 2 + j, cx = 300 + j * 480, cy = 900 + row * 200, k = seg(t, tCuts + n * 0.14, tCuts + n * 0.14 + 0.5), off = 112 * E.settle(k);
      if (k <= 0) card(cx, cy, '$100', { w: 210, h: 150 });
      else { card(cx - off, cy, '$50', { w: 210, h: 150, rot: -0.02 }); card(cx + off, cy, '$50', { w: 210, h: 150, rot: 0.02 }); }
    }
    const more = t >= tMore2, mk = E.out3(seg(t, tMore2, tMore2 + 0.25));
    chip(more ? '8 shares' : '4 shares', 540, 1260, { size: 50, align: 'center', bg: more ? C.amber : C.ink, alpha: more ? mk : clamp(seg(t, t2 + 0.2, t2 + 0.45)) });
  } });
  cue(tSplit2, 'thud', { gain: 0.3 }); [0, 1, 2, 3].forEach((n) => cue(tCuts + n * 0.14 + 0.05, 'pop', { gain: 0.14 }));

  // 3 · the share on the scale
  const t3 = L(3), tTwo3 = Wd('two', 3), tShares3 = Wd('shares', 3), tFifty3 = Wd('fifty', 3);
  add({ id: 'share', at: t3, note: 'scale: $100 card left; two $50 cards drop on "two"/"shares"; levels on "fifty"', draw: (lt, d, t) => {
    header('YOUR SHARE', 'Same scale, new pans', seg(t, t3, t3 + 0.3));
    const lev = E.settle(seg(t, tFifty3 - 0.1, tFifty3 + 0.6)), tilt = lerp(-0.17, 0, lev) + (t > tTwo3 && t < tFifty3 - 0.1 ? 0.05 : 0);
    const d1 = dropK(t, tTwo3 + 0.05), d2 = dropK(t, tShares3 + 0.1);
    scale(540, 640, tilt, (x, y) => card(x, y - 78, '$100', { w: 250, h: 156, rot: -0.02 }), (x, y) => {
      if (d1.on) card(x - 10, y - 60 + d1.dy, '$50', { w: 230, h: 120, rot: 0.03, a: d1.a });
      if (d2.on) card(x + 12, y - 176 + d2.dy, '$50', { w: 230, h: 120, rot: -0.04, a: d2.a });
    });
    const r = rise(t, tTwo3 - 0.1);
    chip('1 share', 260, 1230, { f: FONT.sans(800), size: 46, align: 'center', bg: C.ink, alpha: clamp(seg(t, t3 + 0.3, t3 + 0.55)) });
    if (r.a > 0) chip('2 shares', 820, 1230 - r.dy, { f: FONT.sans(800), size: 46, align: 'center', bg: C.amber, alpha: r.a });
  } });
  cue(tTwo3 + 0.05, 'tock', { gain: 0.25 }); cue(tShares3 + 0.1, 'tock', { gain: 0.25 });

  // 4-5 · quick math, then the answer
  const t4 = L(4), tTwo4 = Wd('two', 4), tTimes = Wd('times', 4), tFifty4 = Wd('fifty', 4);
  const t5 = L(5), tHund = Wd('hundred', 5), tNot1 = Wd('not', 5), tPoorer = Wd('poorer', 5);
  const mathDraw = (lt, d, t) => {
    header('QUICK MATH', 'Do it in your head', seg(t, t4, t4 + 0.3));
    card(380, 640, '$50', { w: 230, h: 140, rot: -0.04 }); card(700, 640, '$50', { w: 230, h: 140, rot: 0.04 });
    const y = 930, hi = (t0) => E.out3(seg(t, t0 - 0.08, t0 + 0.15));
    [['2', 130, tTwo4], ['×', 248, tTimes], ['$50', 412, tFifty4]].forEach(([s, x, t0]) => { const h = hi(t0); text(s, x, y, { f: FONT.mono(700), size: 120, align: 'center', color: h > 0.5 ? C.amber : C.ink, alpha: 0.45 + 0.55 * h }); });
    text('=', 592, y, { f: FONT.mono(700), size: 120, align: 'center', alpha: 0.45 + 0.55 * hi(tFifty4 + 0.2) });
    const ans = t >= tHund - 0.08, ak = E.out3(seg(t, tHund - 0.08, tHund + 0.2));
    if (!ans) {
      const br = 1 + 0.04 * Math.sin(t * 7);
      scene(800, y - 42, br, () => { box(-80, -90, 160, 180, 18, C.amberDim, C.amber, 4); text('?', 0, 50, { f: FONT.mono(700), size: 140, color: C.amber, align: 'center' }); });
    } else text('$100', 800, y + (1 - ak) * 12, { f: FONT.mono(700), size: 110, color: C.amber, align: 'center', alpha: ak });
    const a1 = rise(t, tNot1 - 0.1), a2 = rise(t, tPoorer - 0.3);
    if (a1.a > 0) chip('Not richer', 300, 1180 - a1.dy, { f: FONT.sans(800), size: 54, align: 'center', bg: C.ink, alpha: a1.a });
    if (a2.a > 0) chip('Not poorer', 780, 1180 - a2.dy, { f: FONT.sans(800), size: 54, align: 'center', bg: C.ink, alpha: a2.a });
  };
  add({ id: 'math', at: t4, note: '2 x $50 = ? lights up on its words', draw: mathDraw });
  add({ id: 'answer', at: t5, note: 'carry: ? -> $100 on "hundred"; Not richer / Not poorer chips', draw: mathDraw });
  cue(tHund - 0.05, 'pop', { gain: 0.25 });

  // 6-7 · the chart: looks like a fall, then old prices redrawn
  const t6 = L(6), tChart = Wd('chart', 6), tPrice6 = Wd('price', 6), tFell = Wd('fell', 6), tHalf = Wd('half', 6);
  const t7 = L(7), tLost = Wd('lost', 7), tRedraw = Wd('redraw', 7), tOld = Wd('old', 7), tMatch = Wd('match', 7);
  const chartDraw = (lt, d, t) => {
    header('ON A CHART', 'Split day', seg(t, t6, t6 + 0.3));
    const rk = E.cam(seg(t, tRedraw - 0.1, tRedraw + 1.1));
    const ch = makeChart(dataAt(rk), BOX, { decimals: 0 });
    const view = ch.mix(RAW_VIEW, ADJ_VIEW, rk);
    const reveal = NP + NQ * clamp(seg(t, t6 + 0.25, tPrice6 + 0.5));
    ch.draw({ view, reveal });
    const sx = ch.X(NP - 0.5), sa = clamp(seg(t, tChart - 0.15, tChart + 0.1));
    if (sa > 0) {
      ctx.save(); ctx.globalAlpha = sa; ctx.setLineDash([10, 10]); ctx.strokeStyle = C.muted; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(sx, BOX.y + 150); ctx.lineTo(sx, BOX.y + BOX.h - 40); ctx.stroke(); ctx.restore();
      chip('Split', sx, BOX.y + 120, { f: FONT.sans(800), size: 36, align: 'center', bg: C.ink, alpha: sa });
    }
    const fa = 1 - clamp(seg(t, tRedraw - 0.2, tRedraw + 0.2)), fc = 1 - clamp(seg(t, tLost - 0.3, tLost));
    const ak = E.pen(seg(t, tFell - 0.1, tFell + 0.45));
    if (ak > 0 && fa > 0) {
      ctx.save(); ctx.globalAlpha = fa;
      const x0 = ch.X(NP - 1) + 30, y0 = ch.Y(P_LAST), x1 = ch.X(NP) + 30, y1 = ch.Y(POST[0].o) - 30;
      penStroke([[x0 + 20, y0 + 10], [x1 + 30, y1]], ak, C.amber, 7, 21);
      if (ak > 0.95) { penStroke([[x1 + 30, y1], [x1 + 4, y1 - 30]], 1, C.amber, 7, 22); penStroke([[x1 + 30, y1], [x1 + 40, y1 - 38]], 1, C.amber, 7, 23); }
      ctx.restore();
      const r = rise(t, tHalf - 0.1);
      if (r.a > 0) chip('Looks like −50%', x0 - 20, ch.Y(76) - r.dy, { f: FONT.sans(800), size: 44, align: 'right', bg: C.amber, alpha: r.a * fc });
    }
    const lk = rise(t, tLost - 0.15);
    if (t >= t7 && lk.a > 0) chip('Nothing lost', 430, 284 - lk.dy, { f: FONT.sans(800), size: 44, bg: C.ink, alpha: lk.a });
    const ok = rise(t, tOld - 0.25);
    if (ok.a > 0) text('Old prices ÷ 2', 100, BOX.y + BOX.h - 52 - ok.dy, { f: FONT.sans(800), size: 50, color: C.amber, alpha: ok.a });
    const mk = rise(t, tMatch - 0.1);
    if (mk.a > 0) chip('Adjusted chart', ch.inner.x + ch.inner.w - 10, BOX.y + BOX.h - 70 - mk.dy, { f: FONT.sans(800), size: 40, align: 'right', bg: C.amber, alpha: mk.a });
  };
  add({ id: 'chart', at: t6, note: 'hypothetical chart near 100, split line, candles near 50; arrow on "fell", -50%? on "half"', draw: chartDraw });
  add({ id: 'redraw', at: t7, note: 'carry: old candles slide down to half on "redraw"; Adjusted chart on "match"', draw: chartDraw });
  cue(tFell, 'slide', { dur: 0.4, gain: 0.18 }); cue(tRedraw - 0.05, 'slide', { dur: 1.0, gain: 0.22 }); cue(tMatch, 'tock', { gain: 0.2 });

  // 8 · takeaway
  const t8 = L(8), tMore8 = Wd('more', 8), tNot8 = Wd('not', 8);
  add({ id: 'takeaway', at: t8, trans: 'fade', note: 'teacher centred; "A split gives you / more pieces, / not more money."', draw: (lt, d, t) => {
    takeaway(t, 'A split gives you', 'more pieces,', 'not more money.', t8 - 0.05, tMore8 - 0.1, tNot8 - 0.1);
  } });

  // 9 · the question
  const t9 = L(9), tBig = Wd('big', 9), tSmaller = Wd('smaller', 9), tOnes = Wd('ones', 9), tWhich = Wd('which', 9);
  add({ id: 'question', at: t9, note: 'one big $100 card vs two smaller $50 cards; chips on "big"/"smaller", Same $100 on "ones", Your pick? on "which"', draw: (lt, d, t) => {
    const a0 = clamp(seg(t, t9, t9 + 0.25));
    card(290, 930, '$100', { w: 360, h: 230, rot: -0.02, a: a0 });
    card(760, 870, '$50', { w: 260, h: 160, rot: 0.04, a: a0 });
    card(800, 1010, '$50', { w: 260, h: 160, rot: -0.03, a: a0 });
    const b = rise(t, tBig - 0.1), s = rise(t, tSmaller - 0.1), o = rise(t, tOnes - 0.1), w = rise(t, tWhich - 0.1);
    if (b.a > 0) chip('One big', 290, 1150 - b.dy, { f: FONT.sans(800), size: 48, align: 'center', bg: C.ink, alpha: b.a });
    if (s.a > 0) chip('Two smaller', 780, 1150 - s.dy, { f: FONT.sans(800), size: 48, align: 'center', bg: C.ink, alpha: s.a });
    if (o.a > 0) text('Same $100', 540, 1265 - o.dy, { f: FONT.serif(900, true), size: 64, color: C.amber, align: 'center', alpha: o.a });
    if (w.a > 0) chip('Your pick?', 540, 690 - w.dy, { f: FONT.sans(800), size: 52, align: 'center', bg: C.amber, alpha: w.a });
  } });
  cue(tWhich, 'pop', { gain: 0.2 });

  const bubble = [
    { t: t1 + 0.15, ...BUB, enter: true, look: 'cam' },
    { t: t6 + 0.2, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: tLost, ...BUB, look: 'cam', dur: 0.2 },
    { t: t8 + 1.1, ...BUB_CENTER, look: 'cam', dur: 0.65 },
    { t: t9 + 0.3, x: 540, y: 470, r: 170, look: 'cam', dur: 0.5 },
  ];
  return { shots, cues, bubble };
}
