// tt-0021 "The market went up. Why did your stock go down?": what a stock market index is (one number made from many stock prices),
// and why one stock can go down on a day "the market" goes up.
// Main device: a crowd of dots under one scoreboard number (many stocks feed one index number; most dots turn up, your ringed dot goes down),
// ending as a stadium crowd of faces with one face turned the other way. Second devices: an old TV news set with a live ticker (hook, and the
// "market" -> "index" swap) and a classroom of kids holding score papers under a class-average meter.
// Not reused from recent Shorts: yo-yos, hands from the top, chat bubbles, coins, cards, coasters, chalk signs, jugs, scale, shutter,
// thought cloud, split screen, finger vote, guess timer, hopping arrow, centred-teacher takeaway. Green/red = price direction only.
// All numbers are hypothetical except the 500-company count (Nasdaq).
import { ctx, C, FONT, W, H, clamp, lerp, seg, E, rr, text, chip, penStroke, penCircle, rise, measure, rnd, TAU } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { makeChart, buildCandles } from './core/chart.js';
import { BOX, BUB, header, stamp } from './core/scene.js';

const BODY = '#1B1F24', SCREEN = '#12161A', KID = '#343C45', KIDE = '#454E58', PAPER = '#ECE6D9';
const box = (x, y, w, h, r, col, edge, lw = 3) => { rr(x, y, w, h, r); if (col) { ctx.fillStyle = col; ctx.fill(); } if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); } };
const line = (pts, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
const disc = (x, y, r, col, edge, lw = 3) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); if (col) { ctx.fillStyle = col; ctx.fill(); } if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); } };
const tri = (x, y, s, up, col, a = 1) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col; ctx.beginPath(); if (up) { ctx.moveTo(x - s, y + s * 0.6); ctx.lineTo(x + s, y + s * 0.6); ctx.lineTo(x, y - s * 0.8); } else { ctx.moveTo(x - s, y - s * 0.6); ctx.lineTo(x + s, y - s * 0.6); ctx.lineTo(x, y + s * 0.8); } ctx.closePath(); ctx.fill(); ctx.restore(); };
const fmt = (v) => Math.round(v).toLocaleString('en-US');

// ---------------------------------------------------------------- TV + phone
/** old TV set; content(sx, sy, sw, sh) draws inside the clipped screen */
function tv(x, y, w, h, t, content) {
  const sway = Math.sin(t * 1.3) * 0.06;
  ctx.save(); ctx.translate(x + w / 2, y + 4); line([[0, 0], [Math.sin(-0.5 + sway) * 150, -Math.cos(-0.5 + sway) * 150]], C.faint, 6); line([[0, 0], [Math.sin(0.55 + sway) * 130, -Math.cos(0.55 + sway) * 130]], C.faint, 6); disc(0, 0, 14, BODY, C.panelEdge, 3); ctx.restore();
  line([[x + w * 0.2, y + h], [x + w * 0.14, y + h + 50]], C.faint, 10); line([[x + w * 0.8, y + h], [x + w * 0.86, y + h + 50]], C.faint, 10);
  box(x, y, w, h, 44, BODY, C.panelEdge, 4);
  const sx = x + 34, sy = y + 34, sw = w - 68, sh = h - 68;
  box(sx, sy, sw, sh, 30, SCREEN, '#2A3037', 3);
  ctx.save(); rr(sx, sy, sw, sh, 30); ctx.clip(); content(sx, sy, sw, sh); ctx.restore();
}
/** the news screen: LIVE chip, headline, ticker */
function newsScreen(sx, sy, sw, sh, t, { strike = 0, size = 1 } = {}) {
  const live = 0.65 + 0.35 * Math.sin(t * 5);
  chip('LIVE', sx + 36, sy + 58 * size + 10, { f: FONT.mono(700), size: 30 * size, bg: C.amber, fg: C.desk, alpha: live, pad: 12 });
  text('News', sx + 36 + 120 * size, sy + 70 * size + 12, { f: FONT.sans(800), size: 34 * size, color: C.muted });
  const hy = sy + sh * 0.43;
  text('The market', sx + 40, hy, { f: FONT.serif(900), size: 104 * size });
  if (strike > 0) { ctx.save(); penStroke([[sx + 30, hy - 34 * size], [sx + 40 + measure('The market', FONT.serif(900), 104 * size) + 10, hy - 40 * size]], E.pen(strike), C.amber, 9, 12); ctx.restore(); }
  tri(sx + 76 * size, hy + 92 * size, 30 * size, true, C.bull);
  text('Up today', sx + 128 * size, hy + 120 * size, { f: FONT.sans(900), size: 88 * size, color: C.bull });
  // ticker band
  const bh = 74 * size, by = sy + sh - bh; ctx.fillStyle = '#1F252B'; ctx.fillRect(sx, by, sw, bh);
  const unit = 'MARKET UP  \u25B2   STOCKS MIXED   MARKET UP  \u25B2   ', uw = measure(unit, FONT.mono(600), 34 * size), off = (t * 140) % uw;
  for (let k = -1; k < 4; k++) text(unit, sx + k * uw - off, by + 50 * size, { f: FONT.mono(600), size: 34 * size, color: C.muted });
}
/** phone showing your stock going down */
function phone(x, y, w, h, lineK) {
  box(x, y, w, h, 44, BODY, '#3A4048', 4);
  box(x + 20, y + 54, w - 40, h - 90, 26, C.panel, null);
  box(x + w / 2 - 40, y + 22, 80, 12, 6, '#3A4048', null);
  text('Your stock', x + 46, y + 128, { f: FONT.sans(800), size: 44 });
  tri(x + 70, y + 196, 22, false, C.bear);
  text('Down', x + 106, y + 218, { f: FONT.sans(900), size: 66, color: C.bear });
  const pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push([x + 50 + u * (w - 100), y + 270 + u * (h - 400) + Math.sin(i * 1.9) * 16]); }
  penStroke(pts, lineK, C.bear, 7, 21);
}

// ---------------------------------------------------------------- classroom
const OLD = [70, 76, 62, 74, 68, 66, 71, 85, 72, 60, 75, 69, 70, 66, 72];
const NEW = [75, 81, 67, 79, 73, 71, 76, 70, 77, 65, 80, 74, 75, 71, 77];
const avg = (a) => a.reduce((s, v) => s + v, 0) / a.length;
const AV0 = avg(OLD), AV1 = avg(NEW);     // 70.4 -> 74.1 (shown rounded: 70 -> 74)
const YOU = 7;                            // the kid whose score went down (85 -> 70)
const seat = (i) => { const row = Math.floor(i / 5), col = i % 5; return [150 + col * 195 + (row === 1 ? 20 : 0), 806 + row * 228]; };
/** kid seen from the front holding a score paper; back = seen from behind (turned the other way) */
function kid(x, y, s, { score = '', paperUp = 1, dim = 0, back = 0, mark = 0 } = {}) {
  ctx.save(); ctx.globalAlpha *= 1 - dim * 0.65; ctx.translate(x, y); ctx.scale(s, s);
  box(-58, -70, 116, 110, 40, KID, KIDE, 3);                      // shoulders
  disc(0, -118, 46, KID, KIDE, 3);                                 // head
  if (back) { ctx.save(); ctx.beginPath(); ctx.arc(0, -122, 44, Math.PI * 0.95, Math.PI * 2.05); ctx.fillStyle = '#262B32'; ctx.fill(); ctx.restore(); }
  else { disc(-15, -122, 5.5, PAPER); disc(15, -122, 5.5, PAPER); ctx.beginPath(); ctx.arc(0, -108, 13, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = PAPER; ctx.lineWidth = 3; ctx.stroke(); }
  if (!back && paperUp > 0) {
    const py = lerp(30, -20, E.out3(paperUp));
    ctx.save(); ctx.globalAlpha *= clamp(paperUp * 3); ctx.translate(0, py); ctx.rotate(-0.04);
    box(-62, -44, 124, 88, 8, PAPER, null);
    text(score, -8, 20, { f: FONT.mono(700), size: 52, color: C.desk, align: 'center' });
    if (mark) { const up = mark > 0; tri(44, -2, 11, up, up ? C.cool : C.amber); }
    ctx.restore();
  }
  ctx.restore();
}
function classMeter(k, { y = 470 } = {}) {
  box(70, y - 62, 940, 170, 26, C.panel, C.panelEdge, 2);
  text('Class average', 110, y, { f: FONT.sans(800), size: 46, color: C.muted });
  const v = lerp(AV0, AV1, E.inout3(clamp(k)));
  text(fmt(v), 970, y + 34, { f: FONT.mono(700), size: 100, color: C.ink, align: 'right' });
  tri(820, y + 4, 20, true, C.cool, seg(k, 0.9, 1));
  const bx = 110, bw = 600, f = (v - 50) / 50; box(bx, y + 42, bw, 18, 9, '#1F252B', null); box(bx, y + 42, bw * f, 18, 9, C.cool, null);
}

// ---------------------------------------------------------------- index scoreboard + dot crowd
const GRID = { cols: 25, rows: 20, x0: 132, y0: 664, dx: 33.5, dy: 32, r: 11.5 };
const DOT = (i) => [GRID.x0 + (i % GRID.cols) * GRID.dx, GRID.y0 + Math.floor(i / GRID.cols) * GRID.dy];
const MYDOT = 12 * 25 + 17;
const isRed = (i) => i === MYDOT || (rnd(i * 3.7 + 11) < 0.16);
function scoreboard(t, k, value, { count = -1, countA = 0, delta = 0 } = {}) {
  if (k <= 0) return; const r = rise(k, 0, 1); ctx.save(); ctx.globalAlpha *= r.a; ctx.translate(0, r.dy);
  box(70, 410, 940, 200, 28, C.panel, C.panelEdge, 2);
  text('INDEX', 110, 470, { f: FONT.mono(700), size: 32, color: C.amber, spacing: 2 });
  text('Hypothetical number', 230, 470, { f: FONT.sans(700), size: 28, color: C.muted });
  text(fmt(value), 106, 578, { f: FONT.mono(700), size: 100 });
  if (delta > 0) { tri(470, 540, 22, true, C.bull, delta); text('+38', 504, 560, { f: FONT.mono(700), size: 56, color: C.bull, alpha: delta }); }
  if (count >= 0) { text(String(Math.round(count)), 970, 540, { f: FONT.mono(700), size: 84, color: C.amber, align: 'right', alpha: countA });
    text('big companies', 970, 586, { f: FONT.sans(800), size: 34, color: C.muted, align: 'right', alpha: countA }); }
  ctx.restore();
}
/** n dots shown (fractional = filling); colourK 0..1 wave of up/down colour; myK = ring on your dot */
function dotGrid(n, colourK = 0, myK = 0) {
  for (let i = 0; i < GRID.cols * GRID.rows; i++) {
    const [x, y] = DOT(i), shown = clamp(n - i); if (shown <= 0) { disc(x, y, GRID.r * 0.35, '#1C2126'); continue; }
    const col = i % GRID.cols, ck = seg(colourK, (col / GRID.cols) * 0.7, (col / GRID.cols) * 0.7 + 0.3);
    disc(x, y, GRID.r * lerp(0.35, 1, E.out3(shown)), '#3A4048');
    if (ck > 0) { ctx.save(); ctx.globalAlpha *= ck; disc(x, y, GRID.r, isRed(i) ? C.bear : C.bull); ctx.restore(); }
  }
  if (myK > 0) { const [x, y] = DOT(MYDOT); penCircle(x, y, 26, 26, E.pen(myK), C.amber, 6, 7); }
}

// ---------------------------------------------------------------- stadium faces (takeaway)
function face(x, y, r, { look = 1, turn = 0, back = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(turn * 0.28);
  disc(0, 0, r, KID, KIDE, 3);
  if (back) { ctx.beginPath(); ctx.arc(0, -r * 0.08, r * 0.94, Math.PI * 0.92, Math.PI * 2.08); ctx.fillStyle = '#262B32'; ctx.fill(); ctx.restore(); return; }
  const ex = look * r * 0.14;
  disc(-r * 0.32 + ex, -r * 0.16, r * 0.1, PAPER); disc(r * 0.32 + ex, -r * 0.16, r * 0.1, PAPER);
  ctx.beginPath(); ctx.arc(ex * 0.6, r * 0.16, r * 0.34, 0.2 * Math.PI, 0.8 * Math.PI); ctx.strokeStyle = PAPER; ctx.lineWidth = Math.max(2, r * 0.08); ctx.stroke();
  ctx.restore();
}

export function buildShots() {
  const shots = [], cues = [];
  const add = (s) => shots.push(s), cue = (t, type, o = {}) => cues.push({ t, type, gain: 0.16, ...o });
  const t1 = L(1), t2 = L(2), t3 = L(3), t4 = L(4), t5 = L(5), t6 = L(6), t7 = L(7), t8 = L(8), t9 = L(9), t10 = L(10);

  // ---------------------------------------------------------------- 0 · hook: TV says up, phone says down
  const tSo = Wd('so', 0), tYour = Wd('your', 0), tDown = Wd('down', 0);
  add({ id: 'hook', at: 0, note: 'old TV: LIVE, "The market / Up today", ticker scrolling from frame 0; phone slides up in front on "So" (Your stock / Down); amber ? on "down"', draw: (lt, d, t) => {
    tv(110, 300, 860, 680, t, (sx, sy, sw, sh) => newsScreen(sx, sy, sw, sh, t));
    const pk = E.out3(seg(t, tSo - 0.25, tSo + 0.45)), py = lerp(1960, 860, pk);
    if (pk > 0) phone(560, py, 400, 470, E.pen(seg(t, tYour, tDown + 0.5)));
    const q = rise(t, tDown - 0.08); if (q.a > 0) text('?', 330, 1250 - q.dy, { f: FONT.serif(900), size: 260, color: C.amber, align: 'center', alpha: q.a });
  } });
  cue(tSo - 0.25, 'slide', { dur: 0.5, gain: 0.12 }); cue(tDown - 0.08, 'pop', { gain: 0.12 });

  // ---------------------------------------------------------------- 1 · guess: two quiz lamps
  const tGuess = Wd('guess', 1);
  add({ id: 'guess', at: t1, note: 'TV smaller on the left; "Your guess?"; two quiz lamps "News right?" / "News wrong?" light in turn from "Guess" through the pause', draw: (lt, d, t) => {
    tv(70, 470, 620, 480, t, (sx, sy, sw, sh) => newsScreen(sx, sy, sw, sh, t, { size: 0.7 }));
    const on = t < tGuess ? -1 : Math.floor((t - tGuess) / 0.42) % 2, r = rise(t, tGuess - 0.1);
    [['News', 'right?', 290], ['News', 'wrong?', 790]].forEach(([a1, a2, x], j) => {
      const lit = on === j;
      ctx.save(); ctx.globalAlpha *= r.a;
      if (lit) { const g = ctx.createRadialGradient(x, 1150, 40, x, 1150, 190); g.addColorStop(0, 'rgba(242,181,68,0.35)'); g.addColorStop(1, 'rgba(242,181,68,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, 1150, 190, 0, TAU); ctx.fill(); }
      disc(x, 1150, 100, lit ? C.amber : '#22272D', lit ? '#FFD78A' : C.faint, 5);
      text(a1, x, 1138, { f: FONT.sans(800), size: 40, color: lit ? C.desk : C.muted, align: 'center' });
      text(a2, x, 1188, { f: FONT.sans(900), size: 46, color: lit ? C.desk : C.ink, align: 'center' });
      ctx.restore();
    });
    text('Your', 840, 680 - r.dy, { f: FONT.serif(900, true), size: 72, color: C.amber, align: 'center', alpha: r.a }); text('guess?', 840, 760 - r.dy, { f: FONT.serif(900, true), size: 72, color: C.amber, align: 'center', alpha: r.a });
  } });
  for (let k = 0; k < 6; k++) { const tt = tGuess + k * 0.42; if (tt < t2 - 0.1) cue(tt, 'tock', { gain: 0.07 }); }

  // ---------------------------------------------------------------- 2 · class: papers up, average climbs
  const tClass = Wd('class', 2), tAvg = Wd('average', 2), tUp2 = Wd('up', 2);
  add({ id: 'class', at: t2, note: 'three rows of kids lift score papers one by one; "Class average" meter counts 70 -> 74 (from the papers) between "average" and "up"; cool arrows; slow push', draw: (lt, d, t) => {
    const z = lerp(1, 1.04, E.cam(seg(lt, 0, d)));
    ctx.save(); ctx.translate(540, 1000); ctx.scale(z, z); ctx.translate(-540, -1000);
    for (let i = 14; i >= 0; i--) { const [x, y] = seat(i); kid(x, y, 0.92, { score: String(NEW[i]), paperUp: seg(t, tClass - 0.3 + i * 0.06, tClass + i * 0.06), mark: t > tUp2 - 0.1 && i !== YOU ? 1 : 0 }); }
    ctx.restore();
    const m = rise(t, t2); ctx.save(); ctx.globalAlpha *= m.a; classMeter(seg(t, tAvg, tUp2 + 0.3)); ctx.restore();
  } });
  for (let k = 0; k < 4; k++) cue(tClass + k * 0.25, 'pop', { gain: 0.06 });

  // ---------------------------------------------------------------- 3 · one kid went down; both are true
  const tOne3 = Wd('one', 3), tDown3 = Wd('down', 3), tBoth = Wd('both', 3), tTrue = Wd('true', 3);
  add({ id: 'one-kid', at: t3, note: 'carry: others dim; one kid ringed; "Last test: 85" above, struck on "down", amber down arrow on the 70; chips "Average up" / "One kid down" on "Both are true"', draw: (lt, d, t) => {
    const dimK = seg(t, tOne3 - 0.2, tOne3 + 0.2) * (1 - seg(t, tBoth - 0.1, tBoth + 0.3) * 0.6);
    for (let i = 14; i >= 0; i--) { const [x, y] = seat(i); kid(x, y, 0.92, { score: String(NEW[i]), mark: i === YOU ? (t > tDown3 ? -1 : 0) : 1, dim: i === YOU ? 0 : dimK }); }
    const [kx, ky] = seat(YOU);
    penCircle(kx, ky - 60, 112, 140, E.pen(seg(t, tOne3, tOne3 + 0.5)), C.amber, 6, 5);
    const lk = rise(t, tOne3 + 0.1);
    const lout = 1 - seg(t, tBoth - 0.25, tBoth - 0.05);
    if (lk.a > 0 && lout > 0) { ctx.save(); ctx.globalAlpha *= lout;
      const c = chip('This kid, last test: 85', 540, 618 - lk.dy, { f: FONT.mono(700), size: 40, bg: '#22272D', fg: C.ink, align: 'center', alpha: lk.a });
      penStroke([[c.x0 + c.w - 90, 620], [c.x0 + c.w - 10, 614]], E.pen(seg(t, tDown3 - 0.1, tDown3 + 0.3)), C.amber, 6, 8); ctx.restore(); }
    classMeter(1);
    const b1 = rise(t, tBoth - 0.1), b2 = rise(t, tTrue - 0.15);
    chip('\u2713 Average up', 90, 618 - b1.dy, { f: FONT.sans(800), size: 42, bg: C.cool, fg: C.desk, alpha: b1.a });
    chip('\u2713 One kid down', 990, 618 - b2.dy, { f: FONT.sans(800), size: 42, bg: C.amber, fg: C.desk, align: 'right', alpha: b2.a });
  } });
  cue(tOne3, 'pop', { gain: 0.1 }); cue(tBoth - 0.1, 'pop', { gain: 0.1 }); cue(tTrue - 0.15, 'pop', { gain: 0.1 });

  // ---------------------------------------------------------------- 4 · the market on the news is an index (the one stamp)
  const tMkt4 = Wd('market', 4), tIndex4 = Wd('index', 4);
  add({ id: 'index-name', at: t4, note: 'back to the TV; amber pen strikes "The market" on "market"; stamp "Index" on "index"', draw: (lt, d, t) => {
    tv(110, 470, 860, 640, t, (sx, sy, sw, sh) => newsScreen(sx, sy, sw, sh, t, { strike: seg(t, tMkt4, tMkt4 + 0.45) }));
    stamp('Index', tIndex4 - 0.08, t, { x: 560, y: 760, size: 120, rot: -0.06 });
  } });
  cue(tMkt4, 'slide', { dur: 0.35, gain: 0.08 }); cue(tIndex4 - 0.03, 'thud', { gain: 0.2 });

  // ---------------------------------------------------------------- 5 · one number made from many stock prices
  const tOne5 = Wd('one', 5), tMade = Wd('made', 5), tMany = Wd('many', 5);
  const CH = [['$23.10', 1, 190, 760], ['$88.40', 0, 540, 720], ['$5.62', 1, 860, 790], ['$140.00', 1, 260, 900], ['$61.25', 0, 640, 880], ['$12.80', 1, 900, 980],
    ['$9.05', 0, 170, 1060], ['$47.30', 1, 480, 1040], ['$230.10', 1, 790, 1120], ['$33.75', 1, 280, 1200], ['$74.60', 0, 620, 1230], ['$18.90', 1, 900, 1270]];
  add({ id: 'one-number', at: t5, trans: 'wipe', note: 'twelve stock price chips float; scoreboard "INDEX 4,812" rises on "one number"; the chips fly into it from "made" to "prices"', draw: (lt, d, t) => {
    scoreboard(t, seg(t, tOne5 - 0.1, tOne5 + 0.2), 4812);
    CH.forEach(([s, up, x, y], j) => {
      const tj = tMade + j * 0.09, fk = E.in3(seg(t, tj, tj + 0.55)), a0 = rise(t, t5 + 0.05 + j * 0.03);
      if (fk >= 1) return;
      const fx = lerp(x, 300, fk), fy = lerp(y + Math.sin(t * 2 + j) * 8, 540, fk), sc = lerp(1, 0.4, fk);
      ctx.save(); ctx.globalAlpha *= a0.a * (1 - fk * 0.8); ctx.translate(fx, fy - a0.dy); ctx.scale(sc, sc);
      const c = chip(s, 0, 0, { f: FONT.mono(700), size: 44, bg: '#22272D', fg: C.ink, align: 'center', pad: 18 });
      tri(c.x0 + c.w + 26, 0, 14, !!up, up ? C.bull : C.bear);
      ctx.restore();
    });
  } });
  CH.forEach((_, j) => { if (j % 3 === 0) cue(tMade + j * 0.09 + 0.45, 'zip', { gain: 0.06 }); });
  void tMany;

  // ---------------------------------------------------------------- 6 · five hundred big companies
  const tFamous = Wd('famous', 6), tFive = Wd('five', 6), tComp = Wd('companies', 6);
  add({ id: 'five-hundred', at: t6, note: 'scoreboard stays; a grid of 500 dots fills row by row while a counter runs to 500 on "five hundred"; "big companies"; Source: Nasdaq', draw: (lt, d, t) => {
    const n = 500 * E.inout3(seg(t, tFamous, tComp + 0.4));
    scoreboard(t, 1, 4812, { count: 500 * E.inout3(seg(t, tFamous, tFive + 0.55)), countA: seg(t, tFamous - 0.1, tFamous + 0.2) });
    dotGrid(n);
    text('Source: Nasdaq (500 companies in the S&P 500)', 540, 1322, { f: FONT.mono(500), size: 27, color: C.muted, align: 'center', alpha: seg(t, tFive, tFive + 0.3) });
  } });
  cue(tFive - 0.05, 'tock', { gain: 0.1 });

  // ---------------------------------------------------------------- 7 · most rise, the number rises, yours falls
  const tMost = Wd('most', 7), tRise = Wd('rise', 7), tNum7 = Wd('number', 7), tRises = Wd('rises', 7), tYours = Wd('yours', 7), tFalls = Wd('falls', 7);
  add({ id: 'most-rise', at: t7, note: 'carry: dots light green (most) and red (a few) in a wave on "most of them rise"; number climbs 4,812 -> 4,850, +38 on "rises"; your dot ringed + "Yours" chip on "yours", red arrow on "falls"; slow push to your dot', draw: (lt, d, t) => {
    const [mx, my] = DOT(MYDOT), z = lerp(1, 1.12, E.cam(seg(t, tYours - 0.5, tYours + 0.6)));
    ctx.save(); ctx.beginPath(); ctx.rect(0, 626, W, 720); ctx.clip();
    ctx.translate(mx, my); ctx.scale(z, z); ctx.translate(-mx, -my);
    dotGrid(500, seg(t, tMost - 0.1, tRise + 0.5), seg(t, tYours - 0.05, tYours + 0.45));
    ctx.restore();
    scoreboard(t, 1, lerp(4812, 4850, E.inout3(seg(t, tNum7, tRises + 0.4))), { delta: seg(t, tRises + 0.35, tRises + 0.6) });
    const yk = rise(t, tYours + 0.05);
    if (yk.a > 0) { const c = chip('Yours', mx - 50, my - 74 - yk.dy, { f: FONT.sans(800), size: 44, bg: C.amber, fg: C.desk, align: 'right', alpha: yk.a }); tri(c.x0 + c.w + 28, my - 74 - yk.dy, 16, false, C.bear, yk.a * seg(t, tFalls - 0.1, tFalls + 0.2)); }
  } });
  cue(tRises, 'pop', { gain: 0.1 }); cue(tYours + 0.05, 'pop', { gain: 0.1 });

  // ---------------------------------------------------------------- 8 · same day: your candles fall, the index line climbs
  const tWrong8 = Wd('wrong', 8), tAbout = Wd('about', 8);
  const { candles } = buildCandles({ start: 50, seed: 4, legs: [{ to: 50.7, n: 3 }, { to: 49.6, n: 4 }, { to: 50.1, n: 2 }, { to: 48.4, n: 5 }, { to: 48.8, n: 2 }, { to: 47.5, n: 4, counter: 0.1 }] });
  const N = candles.length, ch = makeChart(candles, { x: 50, y: 700, w: 980, h: 630 }), vAll = ch.fit(0, N - 1, 0.1, { right: 2.4, lo: 47.2, hi: 51.2 });
  const IDX = []; for (let i = 0; i < N; i++) IDX.push(47.7 + (i / (N - 1)) * 3.0 + Math.sin(i * 1.7) * 0.18);
  add({ id: 'same-day', at: t8, note: 'hypothetical one-day chart: your candles form falling while a cool "Index" line climbs across the same panel; "News: not wrong" on "wrong", "Just not about your stock" on "about"', draw: (lt, d, t) => {
    header('HYPOTHETICAL \u00B7 ONE DAY', 'Same day, two paths', rise(t, t8).a);
    const rv = lerp(4, N, E.inout3(seg(t, t8, tAbout)));
    ch.draw({ view: vAll, reveal: rv, axis: false, priceTag: false });
    const m = Math.max(1, Math.min(N - 1, rv - 0.01)), pts = []; for (let i = 0; i <= Math.floor(m); i++) pts.push([ch.X(i), ch.Y(IDX[i])]);
    if (m % 1 > 0 && Math.floor(m) + 1 < N) { const i = Math.floor(m), u = m % 1; pts.push([lerp(ch.X(i), ch.X(i + 1), u), lerp(ch.Y(IDX[i]), ch.Y(IDX[i + 1]), u)]); }
    ctx.save(); ch.clip(); penStroke(pts, 1, C.cool, 8, 33); ctx.restore();
    const e = pts[pts.length - 1]; disc(e[0], e[1], 10, C.cool);
    const ia = rise(t, t8 + 0.4); chip('Index \u25B2', e[0] - 20, e[1] - 56 - ia.dy, { f: FONT.sans(800), size: 40, bg: C.cool, fg: C.desk, align: 'right', alpha: ia.a });
    const li = Math.min(N - 1, Math.floor(rv - 0.01)), ya = rise(t, t8 + 0.6);
    chip('Your stock \u25BC', ch.X(li) - 20, ch.Y(candles[li].l) + 64 + ya.dy, { f: FONT.sans(800), size: 40, bg: C.bear, fg: C.desk, align: 'right', alpha: ya.a });
    const w1 = rise(t, tWrong8 - 0.1), w2 = rise(t, tAbout - 0.1);
    chip('News: not wrong', 90, 500 - w1.dy, { f: FONT.sans(800), size: 42, bg: '#22272D', fg: C.ink, alpha: w1.a });
    text('Just not about your stock', 96, 620 - w2.dy, { f: FONT.serif(900, true), size: 54, color: C.amber, alpha: w2.a });
  } });
  cue(tWrong8 - 0.1, 'pop', { gain: 0.09 }); cue(tAbout - 0.1, 'pop', { gain: 0.09 });

  // ---------------------------------------------------------------- 9 · takeaway: the market is a crowd, your stock is one face
  const tYour9 = Wd('your', 9), tFace = Wd('face', 9);
  const ROWS = 6, COLS = 8, ME = [3, 5];
  add({ id: 'crowd', at: t9 - 0.15, trans: 'fade', note: 'stadium crowd of round faces all looking right; "The market is a crowd." / "Your stock is one face in it."; one face turns the other way on "Your" and gets an amber ring on "face"; slow pull back', draw: (lt, d, t) => {
    const z = lerp(1.07, 1, E.cam(seg(lt, 0, d)));
    ctx.save(); ctx.translate(540, 1050); ctx.scale(z, z); ctx.translate(-540, -1050);
    for (let r = 0; r < ROWS; r++) {
      ctx.fillStyle = r % 2 ? '#14171B' : '#171B20'; ctx.fillRect(-100, 752 + r * 94, W + 200, 94);
      for (let c = 0; c < COLS; c++) {
        const x = 110 + c * 122 + (r % 2 ? 50 : 0), y = 800 + r * 94 + Math.sin(t * 3 + r + c * 1.3) * 3, me = r === ME[0] && c === ME[1];
        const k = me ? E.out3(seg(t, tYour9 - 0.2, tYour9 + 0.3)) : 0;
        face(x, y, 38, { look: lerp(1, -1.3, k), turn: -k * 0.5, back: k > 0.5 ? 1 : 0 });
      }
    }
    const mx = 110 + ME[1] * 122 + (ME[0] % 2 ? 50 : 0), my = 800 + ME[0] * 94;
    penCircle(mx, my, 56, 56, E.pen(seg(t, tFace - 0.15, tFace + 0.4)), C.amber, 6, 4);
    ctx.restore();
    const a = rise(t, t9 - 0.05), b = rise(t, tYour9 - 0.12);
    let s1 = 84; while (measure('The market is a crowd.', FONT.serif(900), s1) > 920) s1 -= 2;
    let s2 = 74; while (measure('Your stock is one face in it.', FONT.serif(900, true), s2) > 920) s2 -= 2;
    text('The market is a crowd.', 540, 530 + a.dy, { f: FONT.serif(900), size: s1, align: 'center', alpha: a.a });
    text('Your stock is one face in it.', 540, 650 + b.dy, { f: FONT.serif(900, true), size: s2, color: C.amber, align: 'center', alpha: b.a });
  } });
  cue(tFace - 0.1, 'slide', { dur: 0.35, gain: 0.07 });

  // ---------------------------------------------------------------- 10 · question: back to the class, one kid turns the other way
  const tGoing = Wd('going', 10), tOther = Wd('other', 10);
  add({ id: 'question', at: t10, note: 'the class again, every paper up with a cool arrow; your kid turns around (back view) on "going"; amber "You?" chip on "other way"', draw: (lt, d, t) => {
    const dk = seg(t, tOther - 0.3, tOther) * 0.75;
    for (let i = 14; i >= 0; i--) { const [x, y] = seat(i); kid(x, y, 0.92, { score: String(NEW[i]), mark: i === YOU ? 0 : 1, back: i === YOU && t > tGoing - 0.2 ? 1 : 0, dim: i === YOU ? 0 : dk }); }
    classMeter(1);
    const [kx, ky] = seat(YOU), q = rise(t, tOther - 0.1);
    penCircle(kx, ky - 60, 112, 140, E.pen(seg(t, tOther - 0.1, tOther + 0.35)), C.amber, 6, 6);
    chip('You?', kx, ky + 6 - q.dy, { f: FONT.sans(900), size: 54, bg: C.amber, fg: C.desk, align: 'center', alpha: q.a });
  } });
  cue(tOther - 0.1, 'pop', { gain: 0.1 });

  const bubble = [
    { t: t1 + 0.15, ...BUB, enter: true, look: 'cam' },
    { t: t8 + 0.4, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: t9 + 0.2, ...BUB, look: 'cam', dur: 0.3 },
  ];
  return { shots, cues, bubble };
}
