// tt-0022 "Same stock. Why is one friend up and one down?": your gain or loss depends on the price YOU paid (your cost basis),
// not on what the stock did today. Two friends own the same stock at the same price; one bought lower, one higher.
// Main device: name flags planted at the price each friend paid (Mia amber, Leo cool), first on a tall price ruler next to an
// original trading card, then on the candle chart, with a pen bracket from each flag to today's price (green above, red below).
// Second device: a magnifying glass for the tiny writing (the clue). Hook type: puzzle on the chart.
// Not reused from recent Shorts: TV, phone, ticker, dots, scoreboard, classroom, crowd, yo-yos, hands from the top, chat bubbles,
// coins, Win/Loss cards, coasters, chalk signs, jugs, quiz lamps, finger vote. Green/red = price direction only. All numbers hypothetical.
import { ctx, C, FONT, W, H, clamp, lerp, seg, E, rr, text, chip, penStroke, penCircle, rise, measure, rnd, TAU } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { makeChart, buildCandles } from './core/chart.js';
import { BOX, BUB, BUB_CENTER, header, stamp, dimPanel, possibleFuture, takeaway } from './core/scene.js';

const SKIN = '#343C45', SKINE = '#454E58', PAPER = '#ECE6D9', HAIR = '#1E2328';
const box = (x, y, w, h, r, col, edge, lw = 3) => { rr(x, y, w, h, r); if (col) { ctx.fillStyle = col; ctx.fill(); } if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); } };
const disc = (x, y, r, col, edge, lw = 3) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); if (col) { ctx.fillStyle = col; ctx.fill(); } if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); } };
const MINUS = '\u2212';

// ---------------------------------------------------------------- friends
/** round cartoon friend face; hair: 'bun' (Mia) or 'spike' (Leo); mood 1 smile, -1 frown, 0 neutral */
function friend(x, y, r, { hair = 'bun', mood = 0, ring = null, t = 0, seed = 1 } = {}) {
  const bob = Math.sin(t * 2.2 + seed) * 4;
  ctx.save(); ctx.translate(x, y + bob);
  if (hair === 'bun') { disc(0, -r * 0.95, r * 0.36, HAIR); }
  disc(0, 0, r, SKIN, SKINE, 3);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r - 1.5, 0, TAU); ctx.clip();
  ctx.fillStyle = HAIR;
  if (hair === 'bun') { ctx.beginPath(); ctx.ellipse(0, -r * 0.78, r * 1.05, r * 0.52, 0, 0, TAU); ctx.fill(); }
  else { ctx.beginPath(); ctx.moveTo(-r, -r * 0.35); for (let k = 0; k <= 6; k++) ctx.lineTo(-r + (k / 6) * 2 * r, -r * (k % 2 ? 0.95 : 0.55)); ctx.lineTo(r, -r * 0.35); ctx.lineTo(r, -r * 1.2); ctx.lineTo(-r, -r * 1.2); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  disc(-r * 0.32, -r * 0.05, r * 0.1, PAPER); disc(r * 0.32, -r * 0.05, r * 0.1, PAPER);
  ctx.strokeStyle = PAPER; ctx.lineWidth = Math.max(3, r * 0.07); ctx.lineCap = 'round'; ctx.beginPath();
  if (mood > 0) ctx.arc(0, r * 0.18, r * 0.34, 0.2 * Math.PI, 0.8 * Math.PI);
  else if (mood < 0) ctx.arc(0, r * 0.62, r * 0.3, 1.25 * Math.PI, 1.75 * Math.PI);
  else { ctx.moveTo(-r * 0.22, r * 0.36); ctx.lineTo(r * 0.22, r * 0.36); }
  ctx.stroke();
  if (ring) { ctx.strokeStyle = ring; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, r + 8, 0, TAU); ctx.stroke(); }
  ctx.restore();
}

/** a name flag pinned to a vertical ruler or a chart point, pointing left: [notch]  Name $p  |pin  */
function flag(px, pin, name, price, color, k, { pulse = 0, outline = false, w = 184, lift = 0 } = {}) {
  if (k <= 0) return; const e = E.settle(clamp(k)), h = 62, x1 = px - 14, x0 = x1 - w * e, py = pin - lift;
  ctx.save(); ctx.globalAlpha *= clamp(k * 3);
  if (lift) { ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(px, pin); ctx.lineTo(px, py); ctx.lineTo(x1, py); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(x1, py - h / 2); ctx.lineTo(x0, py - h / 2); ctx.lineTo(x0 + 18, py); ctx.lineTo(x0, py + h / 2); ctx.lineTo(x1, py + h / 2); ctx.closePath();
  if (outline) { ctx.setLineDash([10, 8]); ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.stroke(); ctx.setLineDash([]); } else { ctx.fillStyle = color; ctx.fill(); }
  disc(px, pin, 10, color, C.desk, 3);
  if (e > 0.7) text(name + (price != null ? ' $' + price : ''), x1 - 12, py + 14, { f: FONT.sans(900), size: 40, color: outline ? color : C.desk, align: 'right', alpha: seg(e, 0.7, 1) });
  if (pulse > 0) { ctx.globalAlpha = (1 - pulse) * 0.8; ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(px, pin, 14 + pulse * 40, 0, TAU); ctx.stroke(); }
  ctx.restore();
}

/** vertical pen bracket between two y values at x, grows from yFrom towards yTo with k; label chip at its middle */
function bracket(x, yFrom, yTo, color, label, k, { side = 1, labelK = 1 } = {}) {
  if (k <= 0) return; const p = E.pen(clamp(k)), y = lerp(yFrom, yTo, p);
  ctx.save(); penStroke([[x, yFrom], [x, y]], 1, color, 8, 17); penStroke([[x - 14, yFrom], [x + 14, yFrom]], 1, color, 6, 18);
  if (p > 0.98) penStroke([[x - 14, yTo], [x + 14, yTo]], 1, color, 6, 19); ctx.restore();
  if (label && k > 0.85) { const a = seg(k, 0.85, 1) * labelK; chip(label, x + side * 24, (yFrom + yTo) / 2, { f: FONT.mono(700), size: 42, bg: color, fg: C.desk, align: side > 0 ? 'left' : 'right', alpha: a, pad: 12 }); }
}

// ---------------------------------------------------------------- the trading card + price ruler
const RUL = { x: 600, y0: 1250, y1: 500, max: 10 };
const RY = (v) => lerp(RUL.y0, RUL.y1, v / RUL.max);
function ruler(k = 1) {
  ctx.save(); ctx.globalAlpha *= k;
  box(RUL.x - 20, RUL.y1 - 30, 40, RUL.y0 - RUL.y1 + 60, 14, C.panel, C.panelEdge, 2);
  for (let v = 0; v <= RUL.max; v++) { const y = RY(v), big = v % 5 === 0; ctx.strokeStyle = big ? C.muted : C.faint; ctx.lineWidth = big ? 4 : 3; ctx.beginPath(); ctx.moveTo(RUL.x - (big ? 16 : 9), y); ctx.lineTo(RUL.x + (big ? 16 : 9), y); ctx.stroke(); }
  text('$0', RUL.x + 40, RY(0) + 14, { f: FONT.mono(600), size: 36, color: C.muted });
  text('$10', RUL.x + 40, RY(10) + 14, { f: FONT.mono(600), size: 36, color: C.muted });
  ctx.restore();
}
/** original card: a small comet over hills, "Comet #7" */
function card(x, y, w, h, t, { k = 1, dim = 0, alpha = 1 } = {}) {
  if (k <= 0) return; const e = E.out3(clamp(k)), rot = lerp(-0.18, -0.05, e) + Math.sin(t * 1.4) * 0.012;
  if (alpha <= 0) return; ctx.save(); ctx.globalAlpha *= e * (1 - dim * 0.6) * alpha; ctx.translate(x + w / 2, y + h / 2 + (1 - e) * 60); ctx.rotate(rot);
  box(-w / 2, -h / 2, w, h, 22, '#1C2229', C.amber, 5);
  box(-w / 2 + 20, -h / 2 + 20, w - 40, h * 0.6, 14, '#141A20', null);
  ctx.save(); rr(-w / 2 + 20, -h / 2 + 20, w - 40, h * 0.6, 14); ctx.clip();
  for (let s = 0; s < 14; s++) disc(-w / 2 + 30 + rnd(s * 3.3) * (w - 60), -h / 2 + 30 + rnd(s * 5.1) * h * 0.4, 2 + rnd(s) * 2, C.muted);
  const cx = Math.sin(t * 0.9) * 8, cy = -h * 0.2;
  penStroke([[cx - 110, cy - 50], [cx - 20, cy - 8]], 1, 'rgba(242,181,68,0.55)', 16, 3);
  disc(cx, cy, 26, C.amber); disc(cx - 8, cy - 8, 8, '#FFD78A');
  ctx.fillStyle = '#232B33'; ctx.beginPath(); ctx.moveTo(-w / 2, h * 0.08); ctx.quadraticCurveTo(-w * 0.15, -h * 0.12, w * 0.1, h * 0.06); ctx.quadraticCurveTo(w * 0.3, -h * 0.06, w / 2, h * 0.04); ctx.lineTo(w / 2, h); ctx.lineTo(-w / 2, h); ctx.fill();
  ctx.restore();
  text('Comet', 0, h * 0.25, { f: FONT.serif(900), size: 58, align: 'center' });
  text('#7', 0, h * 0.25 + 62, { f: FONT.mono(700), size: 44, color: C.amber, align: 'center' });
  ctx.restore();
}
/** "Today" pointer on the right of the ruler at value v */
function todayPointer(v, k) {
  if (k <= 0) return; const y = RY(v), a = clamp(k * 3);
  ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = C.ink; ctx.beginPath(); ctx.moveTo(RUL.x + 26, y); ctx.lineTo(RUL.x + 56, y - 20); ctx.lineTo(RUL.x + 56, y + 20); ctx.closePath(); ctx.fill(); ctx.restore();
  chip(v > 4.95 ? 'Today $5' : 'Today', RUL.x + 66, y, { f: FONT.sans(800), size: 42, bg: C.ink, fg: C.desk, alpha: a, pad: 14 });
}

// ---------------------------------------------------------------- chart (hypothetical)
const { candles } = buildCandles({ start: 14, seed: 22, legs: [
  { to: 17, n: 2 }, { to: 15.4, n: 2 }, { to: 21.2, n: 3, counter: 0 }, { to: 18.8, n: 2 }, { to: 27, n: 3 }, { to: 25.2, n: 1 },
  { to: 41.6, n: 5, counter: 0.1 }, { to: 33, n: 3 }, { to: 35.8, n: 1 }, { o: 34.6, h: 35.0, l: 29.4, c: 30.0 },
] });
const N = candles.length;
const MIA_I = candles.findIndex((c) => c.l <= 20 && c.h >= 20 && c.i > 3);
const LEO_I = candles.findIndex((c) => c.l <= 40 && c.h >= 40);

export function buildShots() {
  const shots = [], cues = [];
  const add = (s) => shots.push(s), cue = (t, type, o = {}) => cues.push({ t, type, gain: 0.16, ...o });
  const t1 = L(1), t2 = L(2), t3 = L(3), t4 = L(4), t5 = L(5), t6 = L(6), t7 = L(7), t8 = L(8), t9 = L(9), t10 = L(10), t11 = L(11);

  // ---------------------------------------------------------------- 0 · hook: one live chart, two friends tied to the same price
  const HB = { x: 50, y: 250, w: 980, h: 640 };
  const chH = makeChart(candles, HB, { decimals: 2 }); const vH = chH.fit(0, N - 1, 0.1, { right: 2.2 });
  const tUp0 = Wd('up', 0), tDown0 = Wd('down', 0), tSame0 = Wd('same', 0);
  const FR = { mia: [300, 1100], leo: [780, 1100] };
  const hookFrame = (t, { dim = 0, ties = 1 } = {}) => {
    const rv = lerp(N - 0.75, N, E.inout3(seg(t, 0, tSame0 + 0.4)));
    chH.draw({ view: vH, reveal: rv });
    const ty = clamp(chH.Y(30), chH.inner.y, chH.inner.y + chH.inner.h);
    const tk = E.pen(seg(t, 0, tSame0 + 0.2)) * ties;
    ctx.save(); ctx.setLineDash([6, 12]); ctx.globalAlpha = 0.6;
    penStroke([[992, ty], [1008, ty], [1008, 912], [FR.leo[0], 912], [FR.leo[0], 926]], tk, C.muted, 4, 5);
    penStroke([[992, ty], [1008, ty], [1008, 912], [FR.mia[0], 912], [FR.mia[0], 926]], tk, C.muted, 4, 6);
    ctx.restore();
    dimPanel(dim, HB);
    friend(FR.mia[0], FR.mia[1], 74, { hair: 'bun', mood: t > tUp0 ? 1 : 0, t, seed: 1 });
    friend(FR.leo[0], FR.leo[1], 74, { hair: 'spike', mood: t > tDown0 ? -1 : 0, t, seed: 2.4 });
    text('Mia', FR.mia[0] - 104, FR.mia[1] + 14, { f: FONT.sans(800), size: 44, color: C.amber, align: 'right' });
    text('Leo', FR.leo[0] - 104, FR.leo[1] + 14, { f: FONT.sans(800), size: 44, color: C.cool, align: 'right' });
    const a = rise(t, tUp0 - 0.1), b = rise(t, tDown0 - 0.1);
    chip('\u25B2 +$10', FR.mia[0], 960 - a.dy, { f: FONT.mono(700), size: 46, bg: C.bull, fg: C.desk, align: 'center', alpha: a.a });
    chip('\u25BC ' + MINUS + '$10', FR.leo[0], 960 - b.dy, { f: FONT.mono(700), size: 46, bg: C.bear, fg: C.desk, align: 'center', alpha: b.a });
    text('paid $20', FR.mia[0], 1238, { f: FONT.sans(700), size: 44, color: C.faint, align: 'center' });
    text('paid $40', FR.leo[0], 1238, { f: FONT.sans(700), size: 44, color: C.faint, align: 'center' });
  };
  add({ id: 'hook', at: 0, noBubble: true, note: 'puzzle on the chart: hypothetical chart, last candle forming to 30.00 from frame 0; Mia and Leo under it, dotted ties from the one price tag to both; +$10 (green) on "up", -$10 (red) on "down"; tiny faint "paid $20 / $40" under the faces', draw: (lt, d, t) => {
    hookFrame(t);
    const q = rise(t, tDown0 + 0.15);
    text('Same stock. Same price.', 540, 1318 - q.dy, { f: FONT.serif(900, true), size: 54, color: C.amber, align: 'center', alpha: q.a });
  } });
  cue(tUp0 - 0.1, 'pop', { gain: 0.1 }); cue(tDown0 - 0.1, 'pop', { gain: 0.1 });

  // ---------------------------------------------------------------- 1 · the clue: a magnifying glass over the tiny writing
  const tTiny = Wd('tiny', 1), tWriting = Wd('writing', 1);
  add({ id: 'clue', at: t1, noBubble: true, note: 'same frame, chart dims; magnifier glides in and stops over Mia\'s tiny writing on "tiny", then over Leo\'s after "writing"; inside the lens the price paid reads big; slow push', draw: (lt, d, t) => {
    const z = lerp(1, 1.05, E.cam(seg(lt, 0, d)));
    ctx.save(); ctx.translate(540, 1225); ctx.scale(z, z); ctx.translate(-540, -1225);
    hookFrame(t, { dim: E.out3(seg(lt, 0, 0.5)) * 0.92 });
    ctx.restore();
    const k1 = E.cam(seg(t, t1 + 0.1, tTiny)), k2 = E.cam(seg(t, tWriting + 0.15, tWriting + 0.85));
    const lx = lerp(lerp(1250, FR.mia[0], k1), FR.leo[0], k2), ly = 1222, R = 112;
    const who = k2 > 0.5 ? 'leo' : 'mia', near = k2 > 0.5 ? E.out3(seg(k2, 0.85, 1)) : E.out3(seg(k1, 0.85, 1)) * (1 - E.out3(seg(k2, 0, 0.15)));
    // handle
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#2E353D'; ctx.lineWidth = 30; ctx.beginPath(); ctx.moveTo(lx + R * 0.72, ly + R * 0.72); ctx.lineTo(lx + R * 1.45, ly + R * 1.25); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.arc(lx, ly, R, 0, TAU); ctx.clip(); ctx.fillStyle = '#1A1F25'; ctx.fillRect(lx - R, ly - R, 2 * R, 2 * R);
    ctx.globalAlpha = near; const col = who === 'leo' ? C.cool : C.amber;
    text('paid', lx, ly - 34, { f: FONT.sans(800), size: 44, color: C.muted, align: 'center' });
    text(who === 'leo' ? '$40' : '$20', lx, ly + 56, { f: FONT.mono(700), size: 96, color: col, align: 'center' });
    ctx.restore();
    disc(lx, ly, R, null, '#5A626C', 10); disc(lx, ly, R - 7, null, 'rgba(236,230,217,0.15)', 3);
    const g = rise(t, t1 + 0.15); text('Spot the clue?', 540, 600 - g.dy, { f: FONT.serif(900, true), size: 72, color: C.amber, align: 'center', alpha: g.a });
  } });
  cue(t1 + 0.1, 'slide', { dur: 0.6, gain: 0.07 }); cue(tWriting + 0.15, 'slide', { dur: 0.6, gain: 0.06 });

  // ---------------------------------------------------------------- 2-6 · trading card + price ruler (one continuous set)
  const tCard = Wd('trading', 2), tTwo = Wd('two', 2), tEight = Wd('eight', 2), tFive = Wd('five', 3);
  const tUp4 = Wd('up', 4), tDown4 = Wd('down', 4), tCost = Wd('cost', 5);
  const tToday6 = Wd('today', 6), tMinus = Wd('minus', 6), tPaid6 = Wd('paid', 6);
  const flags = (t, { pulse = -1 } = {}) => {
    const p = pulse >= 0 ? (((t - pulse) % 1.1) / 1.1) * (t > pulse ? 1 : 0) : 0;
    flag(RUL.x - 20, RY(2), 'Mia', 2, C.amber, seg(t, tTwo - 0.15, tTwo + 0.3), { pulse: pulse >= 0 ? p : 0 });
    flag(RUL.x - 20, RY(8), 'Leo', 8, C.cool, seg(t, tEight - 0.15, tEight + 0.3), { pulse: pulse >= 0 ? p : 0 });
  };
  const todayV = (t) => lerp(1.2, 5, E.cam(seg(t, t3 - 0.05, tFive)));
  const brackets = (t, labels = 1) => {
    bracket(RUL.x, RY(2), RY(5), C.bull, null, seg(t, tUp4 - 0.3, tUp4 + 0.25));
    bracket(RUL.x, RY(8), RY(5), C.bear, null, seg(t, tDown4 - 0.3, tDown4 + 0.25));
    const a = rise(t, tUp4 + 0.05), b = rise(t, tDown4 + 0.05);
    chip('+$3', RUL.x + 66, RY(3.5) - a.dy, { f: FONT.mono(700), size: 42, bg: C.bull, fg: C.desk, alpha: a.a * labels, pad: 12 });
    chip(MINUS + '$3', RUL.x + 66, RY(6.5) - b.dy, { f: FONT.mono(700), size: 42, bg: C.bear, fg: C.desk, alpha: b.a * labels, pad: 12 });
  };
  const tag = () => text('Hypothetical example', 70, 1320, { f: FONT.sans(700), size: 30, color: C.muted });
  const CARD = [70, 560, 300, 430];
  add({ id: 'card', at: t2, note: 'original "Comet #7" card tilts in on the left; price ruler $0-$10 on the right; Mia\'s amber flag pins at $2 on "two", Leo\'s cool flag at $8 on "eight"', draw: (lt, d, t) => {
    ruler(E.out3(seg(lt, 0, 0.3))); card(...CARD, t, { k: seg(t, tCard - 0.35, tCard + 0.2) }); flags(t); tag();
  } });
  cue(tTwo - 0.1, 'tock', { gain: 0.09 }); cue(tEight - 0.1, 'tock', { gain: 0.09 });
  add({ id: 'today', at: t3, note: '"Today" pointer slides up the ruler from $0 and stops at $5 on "five"', draw: (lt, d, t) => {
    ruler(); card(...CARD, t); flags(t); todayPointer(todayV(t), seg(lt, 0, 0.2)); tag();
  } });
  cue(t3, 'slide', { dur: tFive - t3, gain: 0.06 });
  add({ id: 'brackets', at: t4, note: 'green bracket $2 -> $5 (+$3) on "up", red bracket $8 -> $5 (-$3) on "down"', draw: (lt, d, t) => {
    ruler(); card(...CARD, t); flags(t); brackets(t); todayPointer(5, 1); tag();
  } });
  cue(tUp4 + 0.05, 'pop', { gain: 0.08 }); cue(tDown4 + 0.05, 'pop', { gain: 0.08 });
  add({ id: 'term', at: t5, note: 'card dims; flags pulse; the one stamp "Cost basis" on "cost"; "= the price you paid" under it', draw: (lt, d, t) => {
    ruler(); card(...CARD, t, { alpha: 1 - E.out3(seg(t, tCost - 0.45, tCost - 0.1)) }); brackets(t); todayPointer(5, 1); flags(t, { pulse: tCost - 0.1 }); tag();
    stamp('Cost basis', tCost - 0.08, t, { x: 235, y: 760, size: 66, rot: -0.05 });
    const r = rise(t, tCost + 0.35); text('= the price you paid', 70, 880 - r.dy, { f: FONT.sans(800), size: 44, color: C.ink, alpha: r.a });
  } });
  cue(tCost - 0.08, 'thud', { gain: 0.14 });
  add({ id: 'rule', at: t6, note: 'formula on the left: "Today\'s price" / "- what you paid" / "= up or down"; then Mia 5 - 2 = +3, Leo 5 - 8 = -3', draw: (lt, d, t) => {
    ruler(); brackets(t, 0.35); todayPointer(5, 1); flags(t); tag();
    const c = rise(t, t6 + 0.05), a = rise(t, tToday6 - 0.1), b = rise(t, tMinus - 0.1), m = rise(t, tMinus + 0.35), l = rise(t, tPaid6);
    text("Today's price", 70, 520 - a.dy, { f: FONT.sans(800), size: 50, alpha: a.a });
    text(MINUS + ' what you paid', 70, 595 - b.dy, { f: FONT.sans(800), size: 50, alpha: b.a });
    penStroke([[70, 630], [400, 630]], E.pen(seg(t, tMinus, tMinus + 0.3)), C.faint, 4, 8);
    text('= up or down', 70, 765 - c.dy, { f: FONT.serif(900, true), size: 52, color: C.amber, alpha: c.a });
    text('Mia', 70, 880 - m.dy, { f: FONT.sans(900), size: 46, color: C.amber, alpha: m.a });
    text('5 ' + MINUS + ' 2 =', 170, 880 - m.dy, { f: FONT.mono(700), size: 52, alpha: m.a });
    text('+3', 410, 880 - m.dy, { f: FONT.mono(700), size: 52, color: C.bull, alpha: m.a });
    text('Leo', 70, 990 - l.dy, { f: FONT.sans(900), size: 46, color: C.cool, alpha: l.a });
    text('5 ' + MINUS + ' 8 =', 170, 990 - l.dy, { f: FONT.mono(700), size: 52, alpha: l.a });
    text(MINUS + '3', 410, 990 - l.dy, { f: FONT.mono(700), size: 52, color: C.bear, alpha: l.a });
  } });
  cue(tMinus + 0.35, 'pop', { gain: 0.07 }); cue(tPaid6, 'pop', { gain: 0.07 });

  // ---------------------------------------------------------------- 7-9 · the stock: flags on the chart
  const ch = makeChart(candles, BOX, { decimals: 2 });
  const vAll = ch.fit(0, N - 1, 0.1, { right: 6.2, lo: 12, hi: 44 }); vAll.i0 -= 4.5;
  const tTwenty = Wd('twenty', 7), tForty = Wd('forty', 7), tThirty = Wd('thirty', 8), tUp8 = Wd('up', 8), tDown8 = Wd('down', 8), tStill = Wd('still', 9);
  const revealAt = (t) => {
    if (t < tTwenty) return lerp(3, MIA_I + 1, E.inout3(seg(t, t7 + 0.3, tTwenty - 0.1)));
    if (t < tForty) return lerp(MIA_I + 1, LEO_I + 1, E.inout3(seg(t, tTwenty + 0.1, tForty - 0.1)));
    return lerp(LEO_I + 1, N, E.inout3(seg(t, tForty + 0.2, tThirty - 0.05)));
  };
  const chartFrame = (t, { brk = true, dim = 0, flagsK = 1, brkA = 1 } = {}) => {
    ch.draw({ view: vAll, reveal: revealAt(t), axis: false });
    const mk = seg(t, tTwenty - 0.15, tTwenty + 0.3) * flagsK, lk = seg(t, tForty - 0.15, tForty + 0.3) * flagsK;
    ch.level(20, mk, { color: C.amber, from: MIA_I, alpha: 0.7 });
    ch.level(40, lk, { color: C.cool, from: LEO_I, alpha: 0.7 });
    flag(ch.X(MIA_I), ch.Y(20), 'Mia', 20, C.amber, mk, { w: 205 });
    flag(ch.X(LEO_I), ch.Y(40), 'Leo', 40, C.cool, lk, { w: 205, lift: 70 });
    if (brk) {
      const bx = ch.X(N - 1) + ch.slot() * 1.6; ctx.save(); ctx.globalAlpha *= brkA;
      bracket(bx, ch.Y(20), ch.Y(30), C.bull, '+$10', seg(t, tUp8 - 0.35, tUp8 + 0.3) * flagsK);
      bracket(bx, ch.Y(40), ch.Y(30), C.bear, MINUS + '$10', seg(t, tDown8 - 0.35, tDown8 + 0.3) * flagsK); ctx.restore();
    }
    dimPanel(dim, BOX);
  };
  add({ id: 'stock', at: t7, trans: 'wipe', note: 'hypothetical candle chart climbs from about 14; Mia\'s flag pins on the candle at 20 on "twenty", Leo\'s at 40 on "forty" (dashed level lines run right)', draw: (lt, d, t) => {
    header('HYPOTHETICAL \u00B7 ONE STOCK', 'Same with the stock', rise(t, t7).a); chartFrame(t);
  } });
  cue(tTwenty - 0.1, 'tock', { gain: 0.09 }); cue(tForty - 0.1, 'tock', { gain: 0.09 });
  add({ id: 'thirty', at: t8, note: 'price falls back; the last candle closes at 30.00 on "thirty"; green bracket 20 -> 30 (+$10) on "up", red 40 -> 30 (-$10) on "down"', draw: (lt, d, t) => {
    header('HYPOTHETICAL \u00B7 ONE STOCK', 'Now it\'s $30', 1); chartFrame(t);
  } });
  cue(tUp8 + 0.05, 'pop', { gain: 0.08 }); cue(tDown8 + 0.05, 'pop', { gain: 0.08 });
  add({ id: 'notfinal', at: t9, note: 'two dotted possible paths from the last candle (one up, one down); "Not sold yet: it can change" on "still"', draw: (lt, d, t) => {
    header('HYPOTHETICAL \u00B7 ONE STOCK', 'Not sold yet', 1); chartFrame(t, { brkA: 1 - 0.8 * E.out3(seg(t, t9, t9 + 0.4)) });
    const k = seg(t, t9 + 0.1, tStill + 0.6);
    possibleFuture(ch, [[N - 1, 30], [N + 1, 33], [N + 3.4, 37.5]], k, C.muted, '', '');
    possibleFuture(ch, [[N - 1, 30], [N + 1, 27.5], [N + 3.4, 23.5]], seg(t, t9 + 0.3, tStill + 0.8), C.muted, '', '');
    const r = rise(t, tStill - 0.1); chip('Not sold yet: it can change', 100, 1265 - r.dy, { f: FONT.sans(800), size: 42, bg: '#22272D', fg: C.ink, alpha: r.a });
  } });
  cue(tStill - 0.1, 'pop', { gain: 0.07 });

  // ---------------------------------------------------------------- 10 · takeaway (teacher centred)
  const tKnow = Wd('know', 10), tPaid10 = Wd('paid', 10);
  add({ id: 'takeaway', at: t10 - 0.1, trans: 'fade', note: 'teacher steps to the centre; "The stock doesn\'t know" / "what you paid." over the dimmed chart', draw: (lt, d, t) => {
    chartFrame(t, { brk: false, flagsK: 1 }); ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = C.desk; ctx.fillRect(0, 0, W, H); ctx.restore();
    takeaway(t, '', "The stock doesn't know", 'what you paid.', 0, tKnow - 0.15, tPaid10 - 0.35, { y: 900 });
  } });

  // ---------------------------------------------------------------- 11 · question: your own flag
  const tMore = Wd('more', 11), tFriend = Wd('friend', 11);
  add({ id: 'question', at: t11, note: 'the ruler again with Mia and Leo; an outlined "You?" flag slides up from below and passes Mia\'s on "more", stopping near $9; "?" on "friend"', draw: (lt, d, t) => {
    ruler(); card(...CARD, t, { dim: 0.5 }); flags(t);
    const v = lerp(0.5, 9.2, E.cam(seg(t, t11 + 0.1, tMore + 0.5)));
    flag(RUL.x - 20, RY(v), 'You?', null, C.ink, seg(t, t11, t11 + 0.3), { outline: true, w: 170 });
    const q = rise(t, tFriend - 0.1); text('?', 800, 900 - q.dy, { f: FONT.serif(900), size: 260, color: C.amber, align: 'center', alpha: q.a }); tag();
  } });
  cue(t11 + 0.1, 'slide', { dur: tMore + 0.4 - t11, gain: 0.06 }); cue(tFriend - 0.1, 'pop', { gain: 0.09 });

  const bubble = [
    { t: t2 + 0.15, ...BUB, enter: true, look: 'cam' },
    { t: t7 + 0.5, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: t10 + 0.5, ...BUB_CENTER, look: 'cam', dur: 0.8 },
    { t: t11 + 0.45, ...BUB, look: 'cam', dur: 0.5 },
  ];
  return { shots, cues, bubble };
}
