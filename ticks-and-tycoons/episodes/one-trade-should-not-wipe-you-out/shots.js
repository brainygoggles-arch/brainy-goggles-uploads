// tt-0019 "All your lunch money on one coin flip?": why one trade should not be able to wipe you out.
// Main device: silver coins and trade cards that flip like coins. Lunch money = a 10-coin stack on a dark desk next to a lunch tray;
// one all-in flip vs one coin per flip; then trade cards flipping to Win / Loss on a hypothetical chart and beside a glass coin jar.
// Not reused from recent Shorts: roller coasters, chalk price signs, jugs, balance scale, dividing card, shutter, thought cloud, split screen, finger vote.
// Green/red = price direction only (candles). Win / Loss cards are ink and muted, never green/red. Everything is hypothetical.
import { ctx, C, FONT, W, H, clamp, lerp, seg, E, rr, text, chip, penStroke, penCircle, rise, measure, rnd, TAU } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { makeChart, buildCandles } from './core/chart.js';
import { BOX, BUB, BUB_CENTER, header, hookHeadline, stamp, takeaway } from './core/scene.js';

const SIL = '#C3C9D0', SILD = '#8E959D', SILL = '#E6EAEE', INKD = '#262B31', DESK = '#171B20', DESKE = '#262C33';
const box = (x, y, w, h, r, col, edge, lw = 3) => { rr(x, y, w, h, r); if (col) { ctx.fillStyle = col; ctx.fill(); } if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); } };
const line = (pts, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
const disc = (x, y, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
const oval = (x, y, rx, ry, col, edge, lw = 3) => { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, TAU); if (col) { ctx.fillStyle = col; ctx.fill(); } if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); } };
const fly = (a, b, k, h) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k) - h * Math.sin(Math.PI * clamp(k))];

// ---------------------------------------------------------------- coins
/** an upright coin seen face-on, squashed vertically by sy (-1..1) as it tumbles; letter H on one side, T on the other */
function coin(x, y, r, sy, { letter = true, a = 1 } = {}) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a;
  const s = Math.abs(sy), ry = r * Math.max(0.05, s), th = r * (0.05 + 0.13 * (1 - s));
  oval(x, y + th, r, ry, SILD); ctx.fillStyle = SILD; ctx.fillRect(x - r, y, 2 * r, th);
  oval(x, y, r, ry, sy >= 0 ? SIL : '#B4BBC3', SILD, Math.max(1.5, r * 0.03));
  oval(x, y, r * 0.8, ry * 0.8, null, SILD, Math.max(1.2, r * 0.025));
  if (letter && s > 0.18) { ctx.save(); ctx.translate(x, y); ctx.scale(1, s); text(sy >= 0 ? 'H' : 'T', 0, r * 0.36, { f: FONT.serif(900), size: r * 1.0, color: INKD, align: 'center' }); ctx.restore(); }
  if (s > 0.3) { ctx.save(); ctx.globalAlpha *= 0.5; oval(x - r * 0.32, y - ry * 0.42, r * 0.22, ry * 0.12, SILL); ctx.restore(); }
  ctx.restore();
}
/** a stack of n coins seen from the side (bottom coin rests on y) */
function stack(x, y, n, w = 130, a = 1) {
  if (n <= 0 || a <= 0) return; ctx.save(); ctx.globalAlpha *= a; const h = 15, ry = w * 0.12;
  for (let i = 0; i < n; i++) { const yy = y - i * h; ctx.fillStyle = SILD; ctx.fillRect(x - w / 2, yy - h, w, h); oval(x, yy, w / 2, ry, SILD); line([[x - w / 2, yy - h * 0.5], [x + w / 2, yy - h * 0.5]], '#A3AAB2', 1.5); }
  oval(x, y - n * h, w / 2, ry, SIL, SILD, 2); oval(x, y - n * h, w * 0.38, ry * 0.76, null, SILD, 1.5);
  ctx.restore();
}
// ---------------------------------------------------------------- the desk, the lunch tray, the bet spot
function desk(y0 = 1010) { ctx.fillStyle = DESK; ctx.fillRect(0, y0, W, 1345 - y0); line([[0, y0], [W, y0]], DESKE, 4); for (let i = 0; i < 5; i++) { const y = y0 + 60 + i * 62; if (y < 1340) line([[0, y], [W, y - 8]], 'rgba(38,44,51,0.5)', 2); } }
function tray(x, y, full = 1, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(-160, -78, 320, 156, 26, '#2A3038', '#39414B', 4); box(-140, -60, 280, 120, 18, '#232930');
  if (full > 0) {
    ctx.save(); ctx.globalAlpha *= full;
    ctx.fillStyle = '#D9B98A'; ctx.beginPath(); ctx.moveTo(-120, 40); ctx.lineTo(-20, 40); ctx.lineTo(-70, -42); ctx.closePath(); ctx.fill();
    line([[-112, 30], [-28, 30]], '#C98B86', 9); line([[-104, 18], [-36, 18]], '#E3C76A', 6);
    disc(55, 8, 36, '#E08A3C'); disc(44, -4, 8, '#F0A860'); line([[55, -28], [60, -40]], '#7A5A3A', 4);
    box(98, -46, 34, 82, 6, C.cool); line([[124, -46], [130, -66]], C.ink, 4); box(102, -20, 26, 16, 3, 'rgba(15,17,19,0.35)');
    ctx.restore();
  }
  if (full < 1) { ctx.save(); ctx.globalAlpha *= 1 - full; for (let i = 0; i < 9; i++) disc(-110 + rnd(i) * 220, -40 + rnd(i + 9) * 80, 3 + rnd(i + 3) * 3, '#8C7A5E'); ctx.restore(); }
  ctx.restore();
}
function betSpot(x, y, a = 1, label = true) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.setLineDash([16, 12]); oval(x, y, 120, 36, 'rgba(242,181,68,0.08)', C.amber, 4); ctx.restore();
  if (label) text('Bet', x, y + 84, { f: FONT.sans(800), size: 40, color: C.amber, align: 'center', alpha: a });
}
// ---------------------------------------------------------------- trade cards (flip like a coin: front "?" or "Trade", back Win / Loss)
function card(x, y, w, h, flip, front, back, { a = 1, size = 56, sub = '', ty = 0 } = {}) {
  if (a <= 0) return; const sx = Math.cos(Math.PI * clamp(flip)), s = Math.abs(sx), showBack = sx < 0;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(Math.max(0.02, s), 1);
  if (!showBack) { box(-w / 2, -h / 2, w, h, Math.min(24, w * 0.12), '#1E2329', C.faint, 4); text(front, 0, ty + size * 0.36, { f: FONT.serif(900), size, color: C.ink, align: 'center' }); }
  else { const win = back === 'Win'; box(-w / 2, -h / 2, w, h, Math.min(24, w * 0.12), win ? C.ink : '#3A4048', win ? null : C.muted, 4); text(back, 0, ty + size * 0.36, { f: FONT.sans(800), size: size * 0.9, color: win ? INKD : C.ink, align: 'center' }); }
  ctx.restore();
  if (sub) text(sub, x, y + h / 2 + 50, { f: FONT.mono(600), size: 38, color: C.muted, align: 'center', alpha: a });
}
// ---------------------------------------------------------------- a glass coin jar
function jar(x, y, n, a = 1, label = 'Your money') {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a;
  box(x - 100, y - 210, 200, 250, 34, 'rgba(127,167,217,0.06)', '#4A5058', 4); box(x - 80, y - 236, 160, 30, 10, '#2A3038', '#4A5058', 3);
  stack(x, y + 18, n, 128); line([[x - 74, y - 170], [x - 74, y - 40]], 'rgba(236,230,217,0.12)', 8);
  ctx.restore();
  text(label, x, y + 98, { f: FONT.sans(800), size: 44, color: C.muted, align: 'center', alpha: a });
  chip(n + (n === 1 ? ' coin' : ' coins'), x, y + 160, { f: FONT.mono(700), size: 42, align: 'center', bg: n > 0 ? C.ink : '#3A4048', fg: n > 0 ? INKD : C.ink, alpha: a });
}

// ---------------------------------------------------------------- hypothetical chart with six trades
const { candles: CD } = buildCandles({ start: 100, seed: 19, legs: [
  { to: 104.2, n: 5 }, { to: 101.2, n: 4 }, { to: 106.0, n: 5 }, { to: 102.4, n: 4 }, { to: 107.2, n: 5 }, { to: 103.2, n: 4 }, { to: 105.0, n: 3 }] });
const TRADES = [[1, 4], [6, 8], [10, 13], [15, 17], [19, 22], [24, 27]].map(([a, b]) => ({ a, b, win: CD[b].c > CD[a].c }));

export function buildShots() {
  const shots = [], cues = [], add = (s) => shots.push(s), cue = (t, type, o = {}) => cues.push({ t, type, ...o });
  const STACK = [250, 1200], SPOT = [540, 1200], TRAY = [830, 1150];

  // ---------------------------------------------------------------- 0 · hook: a coin already spinning; the whole stack slides onto the bet spot
  const tWhole = Wd('whole', 0), tMoney = Wd('money', 0), tFlip = Wd('flip', 0), t1 = L(1);
  const spinY = (t) => 690 + 34 * Math.sin(t * 2.2), spin = (t) => Math.cos(t * 9.5 + 0.9);
  const hookScene = (t, slide) => {
    desk(); tray(TRAY[0], TRAY[1], 1, 0.9);
    betSpot(SPOT[0], SPOT[1], 0.6 + 0.4 * slide, false);
    const x = lerp(STACK[0], SPOT[0], slide); stack(x, STACK[1], 10, 140);
    coin(540, spinY(t), 128, spin(t));
    for (let i = 0; i < 3; i++) { const a = t * 6 + i * 2.1; line([[540 + Math.cos(a) * 170, spinY(t) + Math.sin(a) * 40], [540 + Math.cos(a + 0.5) * 170, spinY(t) + Math.sin(a + 0.5) * 40]], 'rgba(236,230,217,0.18)', 4); }
  };
  add({ id: 'hook', at: 0, note: 'coin spinning in frame 0 over a dark desk; lunch tray; the whole 10-coin stack slides onto the bet spot on "whole lunch money"; "10 coins" chip', draw: (lt, d, t) => {
    hookHeadline('Your whole lunch money', 'on one coin flip?', { y: 250, size: 92 });
    hookScene(t, E.inout3(seg(t, tWhole - 0.1, tMoney + 0.2)));
    chip('Lunch money: 10 coins', 540, 1000, { f: FONT.sans(800), size: 46, align: 'center', bg: C.ink, fg: INKD });
    const p = E.pen(seg(t, tFlip - 0.1, tFlip + 0.35)); if (p > 0) penCircle(540, spinY(t), 170, 170, p, C.amber, 7, 4);
  } });
  cue(tWhole, 'slide', { dur: 0.7, gain: 0.16 }); cue(tFlip, 'tock', { gain: 0.18 });

  // ---------------------------------------------------------------- 1 · call it: close-up of the tumbling coin, Heads? / Tails? light up; lands at "Tails"
  const tHeads = Wd('heads', 1), tTails1 = Wd('tails', 1), tTails = Wd('tails', 2), t2 = L(2);
  const tLand = tTails - 0.05;
  add({ id: 'call', at: t1, note: 'close-up: the coin tumbles high; "Heads?" lights on "heads", "Tails?" on "tails"; the coin drops and lands just before "Tails."', draw: (lt, d, t) => {
    header('YOUR TURN', 'Call it out loud', seg(t, t1, t1 + 0.3));
    desk(1150);
    const fall = E.in3(seg(t, tLand - 0.45, tLand)), y = lerp(780 + 30 * Math.sin(t * 2.4), 1070, fall), r = 175;
    const sy = t < tLand ? Math.cos(t * 11) : -0.42;
    ctx.save(); ctx.globalAlpha = 0.35 * (1 - fall * 0.3); oval(540, 1185, 150 - 60 * (1 - fall), 22, '#0B0D0F'); ctx.restore();
    coin(540, y, r, sy);
    [[255, 'Heads?', tHeads], [825, 'Tails?', tTails1]].forEach(([x, s, tn]) => {
      const on = E.out3(seg(t, tn - 0.12, tn + 0.1)), off = t >= tLand ? 0.35 : 1;
      chip(s, x, 1250, { f: FONT.sans(800), size: 58, align: 'center', bg: on > 0.5 ? C.amber : '#2A3038', fg: on > 0.5 ? C.desk : C.ink, alpha: (0.5 + 0.5 * on) * off, pad: 24 });
    });
  } });
  cue(tHeads - 0.05, 'pop', { gain: 0.16 }); cue(tTails1 - 0.05, 'pop', { gain: 0.16 }); cue(tLand, 'thud', { gain: 0.32 });

  // ---------------------------------------------------------------- 2 · tails: if you said heads, the whole stack slides away and the tray empties
  const tSaid = Wd('said', 2), tHeads2 = Wd('heads', 2), tLunch = Wd('lunch', 2), tGone = Wd('gone', 2), t3 = L(3);
  add({ id: 'gone', at: t2, note: 'wide desk: the coin lies on tails next to the bet spot; "You said: Heads" struck on "heads"; the 10-coin stack slides off on "lunch is gone", tray empties, "0 coins left"', draw: (lt, d, t) => {
    header('IT LANDED', 'Tails!', seg(t, t2, t2 + 0.3));
    desk();
    const go = E.in3(seg(t, tLunch - 0.15, tGone + 0.2));
    tray(TRAY[0], TRAY[1], 1 - E.out3(seg(t, tLunch, tGone + 0.3)), 0.9);
    betSpot(SPOT[0], SPOT[1], 1 - go, false);
    stack(lerp(SPOT[0], SPOT[0] - 760, go), SPOT[1], 10, 140);
    coin(540, 780, 150, -0.62);
    chip('Tails', 540, 610, { f: FONT.serif(900), size: 60, align: 'center', bg: C.ink, fg: INKD });
    const r = rise(t, tSaid - 0.12); if (r.a > 0) { chip('You said: Heads', 70, 470 - r.dy, { f: FONT.sans(800), size: 46, bg: '#2A3038', fg: C.ink, alpha: r.a }); const p = E.pen(seg(t, tHeads2 - 0.05, tHeads2 + 0.35)); if (p > 0) penStroke([[64, 474], [470, 462]], p, C.amber, 8, 9); }
    const g = rise(t, tGone - 0.1); if (g.a > 0) chip('0 coins left', 540, 955 - g.dy, { f: FONT.mono(700), size: 46, align: 'center', bg: '#3A4048', fg: C.ink, alpha: g.a }); if (0) chip('', 0, 0 - g.dy, { f: FONT.mono(700), size: 46, bg: '#3A4048', fg: C.ink, alpha: g.a });
  } });
  cue(tLunch - 0.1, 'slide', { dur: 0.7, gain: 0.2 });

  // ---------------------------------------------------------------- 3-4 · one coin at a time: three losing flips, seven left
  const tOne3 = Wd('one', 3), tLose = Wd('lose', 4), tRow = Wd('row', 4), tStill = Wd('still', 4), tSeven = Wd('seven', 4), t5 = L(5);
  const ROW = (i) => [130 + i * 91, 900];
  // coin 0 hops onto the spot on "one coin" and waits; the three tosses all happen inside "Lose three in a row?"
  const SCH = []; { const t0 = tLose - 0.1; SCH.push({ hop: tOne3 - 0.05, toss: t0 }); SCH.push({ hop: t0 + 0.42, toss: t0 + 0.64 }); SCH.push({ hop: t0 + 0.88, toss: t0 + 1.08 }); }
  const LOSTX = (k) => [140 + k * 60, 1250];
  const oneScene = (t) => {
    header(t < L(4) ? 'TRY AGAIN' : 'THREE TAILS', t < L(4) ? 'One coin at a time' : 'Lose, lose, lose', seg(t, t < L(4) ? t3 : L(4), (t < L(4) ? t3 : L(4)) + 0.3));
    desk(1080); tray(TRAY[0] + 20, 1210, 1, 0.75); betSpot(540, 1210, 1, false);
    let left = 10;
    for (let i = 9; i >= 0; i--) {                                    // coin 0 is bet first, then 1, 2 (three losses); coin 3 waits on the spot
      const used = i < 3;
      if (!used) { coin(ROW(i)[0], ROW(i)[1], 40, 1, { letter: false }); continue; }
      const sc = SCH[i], hop = E.inout3(seg(t, sc.hop, sc.hop + 0.22)), tf = sc.toss, toss = seg(t, tf, tf + 0.2), away = E.in3(seg(t, tf + 0.22, tf + 0.42));
      if (away >= 1) { coin(LOSTX(i)[0], LOSTX(i)[1], 30, 0.45, { a: 0.55 }); left--; continue; }
      let [x, y] = fly(ROW(i), [540, 1180], hop, 160); let sy = 1;
      if (toss > 0) { y -= 150 * Math.sin(Math.PI * toss); sy = toss < 1 ? Math.cos(toss * 13) : -0.5; }
      if (away > 0) { const p = fly([540, 1180], LOSTX(i), away, 60); x = p[0]; y = p[1]; }
      coin(x, y, 46, sy, { letter: toss > 0 });
      if (toss >= 1 && away < 1) chip('T', 540, 1080, { f: FONT.serif(900), size: 44, align: 'center', bg: C.ink, fg: INKD, alpha: 1 - away });
    }
    if (t > SCH[0].toss + 0.45) text('Lost', 70, 1316, { f: FONT.sans(800), size: 40, color: C.muted });
    chip(left + ' coins', 70, 470, { f: FONT.mono(700), size: 50, bg: C.ink, fg: INKD });
    if (t >= tStill - 0.1) { const p = E.pen(seg(t, tStill - 0.1, tSeven + 0.2)); penCircle(ROW(6)[0], 900, 318, 84, p, C.amber, 7, 12); const r = rise(t, tSeven - 0.12); if (r.a > 0) chip('7 left', ROW(6)[0], 760 - r.dy, { f: FONT.sans(800), size: 56, align: 'center', alpha: r.a }); }
  };
  add({ id: 'onecoin', at: t3, note: 'ten coins in a row; on "one coin" the first coin hops onto the bet spot', draw: (lt, d, t) => oneScene(t) });
  add({ id: 'three', at: L(4), note: 'carry: three flips land tails and slide to the lost pile (counter 9, 8, 7); circle and "7 left" on "still have seven"', draw: (lt, d, t) => oneScene(t) });
  cue(tOne3, 'pop', { gain: 0.15 }); SCH.forEach((sc) => cue(sc.toss + 0.2, 'tock', { gain: 0.16 })); cue(tSeven, 'pop', { gain: 0.16 });

  // ---------------------------------------------------------------- 5 · on a chart: six trades, cards flip to Win / Loss; the losses are circled
  const tTrades = Wd('trades', 5), tFlips = Wd('flips', 5), tNobody = Wd('nobody', 5), tEvery = Wd('every', 5), t6 = L(6);
  const ch = makeChart(CD, BOX), view = { i0: -1, i1: 30.5, lo: 95.5, hi: 112 };
  add({ id: 'chart', at: t5, trans: 'wipe', note: 'wipe: hypothetical chart; six trade brackets drop in on "trades"; cards above them flip to Win / Loss (from the candle data) by "nobody"; losses circled on "every one"', draw: (lt, d, t) => {
    header('ON A CHART', 'Every trade is a flip', seg(t, t5, t5 + 0.3));
    ch.draw({ view, reveal: CD.length, priceTag: false });
    ctx.save(); ch.clip();
    TRADES.forEach((tr, j) => {
      const tj = lerp(tTrades - 0.1, tFlips + 0.2, j / 5), k = E.out3(seg(t, tj, tj + 0.3)); if (k <= 0) return;
      const x0 = ch.X(tr.a), x1 = ch.X(tr.b), y0 = ch.Y(CD[tr.a].c), y1 = ch.Y(CD[tr.b].c);
      ctx.save(); ctx.globalAlpha = k; ctx.setLineDash([10, 9]); line([[x0, y0], [x1, y1]], C.amber, 4); ctx.restore();
      disc(x0, y0, 10 * k, C.amber); disc(x1, y1, 10 * k, C.ink);
      const hi = Math.max(...CD.slice(tr.a, tr.b + 1).map((c) => c.h)), lo = Math.min(...CD.slice(tr.a, tr.b + 1).map((c) => c.l)), cx = (x0 + x1) / 2, cy = tr.win ? ch.Y(hi) - 80 : ch.Y(lo) + 80;
      const fl = seg(t, lerp(tFlips, tNobody - 0.1, j / 5), lerp(tFlips, tNobody - 0.1, j / 5) + 0.3);
      card(cx, cy - (1 - k) * 30 * (tr.win ? 1 : -1), 128, 80, fl, '?', tr.win ? 'Win' : 'Loss', { a: k, size: 50 });
      if (!tr.win) penCircle(cx, cy, 90, 58, E.pen(seg(t, tEvery - 0.25 + j * 0.06, tEvery + 0.2 + j * 0.06)), C.amber, 6, 20 + j);
    });
    ctx.restore();
    const r = rise(t, tTrades - 0.05); if (r.a > 0) { text('Buy here', BOX.x + 40, BOX.y + BOX.h - 46 - r.dy, { f: FONT.sans(800), size: 40, color: C.amber, alpha: r.a }); text('Sell here', BOX.x + 270, BOX.y + BOX.h - 46 - r.dy, { f: FONT.sans(800), size: 40, color: C.ink, alpha: r.a }); disc(BOX.x + 24, BOX.y + BOX.h - 58 - r.dy, 9, C.amber); disc(BOX.x + 254, BOX.y + BOX.h - 60 - r.dy, 9, C.ink); }
  } });
  cue(tTrades, 'zip', { gain: 0.12 }); cue(tNobody, 'tock', { gain: 0.18 });

  // ---------------------------------------------------------------- 6 · all your money on one trade card: it flips to Loss, every coin falls away
  const tAll6 = Wd('all', 6), tMon6 = Wd('money', 6), tLoss6 = Wd('loss', 6), tTake = Wd('take', 6), t7 = L(7);
  const JAR = [250, 1020], CARD = [730, 860];
  add({ id: 'allin', at: t6, note: 'jar of 10 coins and one big trade card; all 10 coins fly onto the card on "all your money"; card flips to Loss on "one loss"; the stack falls away on "take it all"; jar 0', draw: (lt, d, t) => {
    header('ALL IN', 'All on one trade', seg(t, t6, t6 + 0.3));
    const fl = seg(t, tLoss6 - 0.1, tLoss6 + 0.25), drop = E.in3(seg(t, tTake - 0.05, tTake + 0.45));
    let inJar = 10, onCard = 0;
    for (let i = 0; i < 10; i++) { const ti = tAll6 - 0.15 + i * 0.07; if (t >= ti + 0.35) { inJar--; onCard++; } }
    jar(JAR[0], JAR[1], inJar);
    card(CARD[0], CARD[1], 300, 400, fl, 'Trade', 'Loss', { size: 70, ty: -120 });
    for (let i = 0; i < 10; i++) { const ti = tAll6 - 0.15 + i * 0.07, k = E.inout3(seg(t, ti, ti + 0.35)); if (k > 0 && k < 1) { const [x, y] = fly([JAR[0], JAR[1] - 120], [CARD[0], CARD[1] + 150 - i * 15], k, 200); coin(x, y, 34, 0.4, { letter: false }); } }
    if (onCard > 0) { const sx = Math.abs(Math.cos(Math.PI * fl)); stack(CARD[0], CARD[1] + 170 + drop * 700, onCard, 130 * Math.max(0.15, fl > 0 && fl < 1 ? sx : 1), 1 - seg(drop, 0.6, 1)); }
    const r = rise(t, tTake + 0.2); if (r.a > 0) chip('Nothing left', CARD[0], 1180 - r.dy, { f: FONT.sans(800), size: 46, align: 'center', bg: '#3A4048', fg: C.ink, alpha: r.a });
  } });
  cue(tAll6, 'slide', { dur: 0.6, gain: 0.16 }); cue(tLoss6, 'tock', { gain: 0.2 }); cue(tTake + 0.1, 'thud', { gain: 0.24 });

  // ---------------------------------------------------------------- 7 · one coin on the card: it flips to Loss, one coin gone; Try 2 slides in
  const tEach = Wd('each', 7), tLoss7 = Wd('loss', 7), tSmall = Wd('small', 7), tAnother = Wd('another', 7), t8 = L(8);
  add({ id: 'small', at: t7, note: 'jar full again; one coin flies onto the card on "each"; flips to Loss on "loss", the coin drops; jar 9; old card slides out and "Try 2" slides in on "another try"; stamp', draw: (lt, d, t) => {
    header('SMALL BET', 'Just one coin', seg(t, t7, t7 + 0.3));
    const hop = E.inout3(seg(t, tEach - 0.2, tEach + 0.15)), fl = seg(t, tLoss7 - 0.05, tLoss7 + 0.25), drop = E.in3(seg(t, tSmall - 0.05, tSmall + 0.35));
    const out = E.inout3(seg(t, tAnother - 0.35, tAnother + 0.15));
    jar(JAR[0], JAR[1], hop < 1 ? 10 : 9);
    card(CARD[0] - out * 700, CARD[1], 300, 400, fl, 'Trade', 'Loss', { size: 70, a: 1 - out, ty: -120 });
    card(CARD[0] + (1 - out) * 600, CARD[1], 300, 400, 0, 'Trade', '', { size: 70, sub: 'Try 2', a: out, ty: -120 });
    if (hop > 0 && drop < 1) { const [x, y] = fly([JAR[0], JAR[1] - 120], [CARD[0], CARD[1] + 150], hop, 200); coin(x - out * 700, y + drop * 600, 34, 0.4, { letter: false, a: 1 - seg(drop, 0.6, 1) }); }
    const g = rise(t, tSmall - 0.1); if (g.a > 0 && out < 1) chip('Lost: 1 coin', CARD[0] - out * 700, 1180 - g.dy, { f: FONT.mono(700), size: 42, align: 'center', bg: '#3A4048', fg: C.ink, alpha: g.a * (1 - out) });
    if (out > 0.5) { const k = E.out3(seg(t, tAnother + 0.05, tAnother + 0.35)), [x, y] = fly([JAR[0], JAR[1] - 120], [CARD[0], CARD[1] + 150], k, 200); if (k > 0) coin(x, y, 34, 0.4, { letter: false }); }
    stamp('Another try', tAnother - 0.05, t, { x: 520, y: 548, size: 76 });
  } });
  cue(tEach, 'pop', { gain: 0.14 }); cue(tLoss7, 'tock', { gain: 0.18 }); cue(tAnother, 'thud', { gain: 0.26 });

  // ---------------------------------------------------------------- 8 · honest limits: "A sure win" struck; a row of tries keeps coming
  const tProm = Wd('promise', 8), tWin = Wd('win', 8), tThey = Wd('they', 8), tKeep = Wd('keep', 8), tGoing = Wd('going', 8), t9 = L(9);
  add({ id: 'limits', at: t8, note: '"A sure win" card struck through on "promise a win" + "Not promised"; a row of Try cards (2-7) slides in from "They let you" to "keep going"', draw: (lt, d, t) => {
    header('TO BE FAIR', 'No sure wins', seg(t, t8, t8 + 0.3));
    box(170, 520, 740, 200, 28, '#1E2329', C.faint, 4); text('A sure win', 540, 650, { f: FONT.serif(900), size: 92, align: 'center' });
    const p = E.pen(seg(t, tProm - 0.1, tWin + 0.2)); if (p > 0) penStroke([[150, 640], [930, 600]], p, C.amber, 12, 31);
    const r = rise(t, tWin); if (r.a > 0) text('Not promised', 540, 800 - r.dy, { f: FONT.sans(800), size: 50, color: C.amber, align: 'center', alpha: r.a });
    for (let j = 0; j < 6; j++) {
      const tj = lerp(tThey - 0.1, tGoing, j / 5), k = E.out3(seg(t, tj, tj + 0.3)); if (k <= 0) continue;
      const x = 150 + j * 156, y = 1060;
      card(x + (1 - k) * 80, y, 120, 150, 0, '?', '', { size: 60, a: k, sub: 'Try ' + (j + 2) });
    }
    const g = E.pen(seg(t, tKeep - 0.1, tGoing + 0.4)); if (g > 0) { penStroke([[90, 1240], [990, 1240]], g, C.amber, 6, 33); if (g > 0.95) line([[960, 1222], [992, 1240], [960, 1258]], C.amber, 6); }
  } });
  cue(tProm, 'slide', { dur: 0.5, gain: 0.14 }); cue(tKeep, 'pop', { gain: 0.14 });

  // ---------------------------------------------------------------- 9 · takeaway (the send line)
  const tShould = Wd('should', 9), tCost = Wd('cost', 9), t10 = L(10);
  add({ id: 'takeaway', at: t9 - 0.2, trans: 'fade', note: 'teacher centred; "One flip should never / cost your whole lunch." with a small coin spinning above the subtitles', draw: (lt, d, t) => {
    ctx.fillStyle = C.desk; ctx.fillRect(0, 0, W, H);
    takeaway(t, 'Remember', 'One flip should never', 'cost your whole lunch.', t9, tShould - 0.15, tCost - 0.12, { y: 930 });
    coin(540, 1272, 40, Math.cos(t * 7), { a: seg(t, t9 + 0.3, t9 + 0.7) });
  } });

  // ---------------------------------------------------------------- 10 · the question: back at the desk, the coin spinning again (loops into the hook)
  const tHeads10 = Wd('heads', 10), tTails10 = Wd('tails', 10);
  add({ id: 'question', at: t10, note: 'back at the desk: the coin spins again over the stack on the bet spot; Heads / Tails chips light on their words; loops into frame 0', draw: (lt, d, t) => {
    hookHeadline('What did you call?', 'Heads or tails?', { y: 250, size: 88, maxW: 640 });
    hookScene(t, 1);
    [[230, 'Heads', tHeads10], [850, 'Tails', tTails10]].forEach(([x, s, tn]) => { const r = rise(t, tn - 0.12); if (r.a > 0) chip(s, x, 900 - r.dy, { f: FONT.sans(800), size: 56, align: 'center', bg: C.amber, fg: C.desk, alpha: r.a, pad: 24 }); });
  } });
  cue(tHeads10, 'pop', { gain: 0.15 }); cue(tTails10, 'pop', { gain: 0.15 });

  const bubble = [
    { t: t1 + 0.15, ...BUB, enter: true, look: 'cam' },
    { t: t3 + 0.2, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: t5 + 0.4, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: t6 + 0.1, ...BUB, look: 'cam', dur: 0.2 },
    { t: t8, ...BUB, look: 'cam', dur: 0.2 },
    { t: t9 + 0.9, ...BUB_CENTER, look: 'cam', dur: 0.65 },
    { t: t10 + 0.3, ...BUB, look: 'cam', dur: 0.45 },
  ];
  return { shots, cues, bubble };
}
