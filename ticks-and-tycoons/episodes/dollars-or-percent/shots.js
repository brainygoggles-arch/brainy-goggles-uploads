// tt-0023 "Up $10 or up $1: which stock did better?": a dollar move means little until you compare it with where the price
// started (percent change = jump / start x 100). +$10 on $500 = 2%; +$1 on $5 = 20%; $100 in each grows $2 vs $20.
// Main device: "same-height start bars": each starting height is stretched to the same bar, and the jump is stacked on top, so the
// jump shows as a share of the start (first for a tree and a sprout, later for $100 in each stock). Everyday object: two potted plants
// whose height is the price. Charts: two hypothetical stocks drawn on the SAME percent scale (each view spans 24% of its start price).
// Hook type: myth to bust, asked as a beginner's question ("bigger dollar jump = did better?").
// Not reused from recent Shorts: name flags, rulers, trading cards, magnifier, friend faces, TV, phone, coins, coasters, yo-yos,
// chalk signs, quiz lamps, finger vote, timer, shutters. Green/red = price direction only. All numbers hypothetical.
import { ctx, C, FONT, W, H, clamp, lerp, seg, E, rr, text, chip, penStroke, penCircle, rise, measure, rnd, TAU } from './core/lib.js';
import { L, Le, Wd, T, lineWords } from './core/timing.js';
import { makeChart, buildCandles } from './core/chart.js';
import { BUB, BUB_CENTER, header, stamp, dimPanel, possibleFuture, takeaway } from './core/scene.js';

const POT = '#1C2228', POTE = '#2C333B', LEAF = '#1A2026';
const box = (x, y, w, h, r, col, edge, lw = 3) => { rr(x, y, w, h, r); if (col) { ctx.fillStyle = col; ctx.fill(); } if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); } };
const disc = (x, y, r, col, edge, lw = 3) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); if (col) { ctx.fillStyle = col; ctx.fill(); } if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); } };
/** n-th (0-based) word in line i that starts with `word` */
const Wn = (word, i, n = 0) => { const m = lineWords(i).filter((w) => String(w.w).toLowerCase().replace(/[^a-z0-9']+/g, '').startsWith(word)); if (!m[n]) throw new Error(`word ${word}#${n} not in line ${i}`); return m[n].s; };

// ---------------------------------------------------------------- plants (height = price)
const PT = 1075;                       // pot top (soil line)
const TREE = { x: 320, h0: 690, h1: 690 * 1.02 }, SPR = { x: 770, h0: 100, h1: 120 };
function pot(x, w, edge) {
  ctx.save(); ctx.beginPath(); ctx.moveTo(x - w / 2, PT + 22); ctx.lineTo(x + w / 2, PT + 22); ctx.lineTo(x + w * 0.38, PT + 140); ctx.lineTo(x - w * 0.38, PT + 140); ctx.closePath();
  ctx.fillStyle = POT; ctx.fill(); ctx.strokeStyle = POTE; ctx.lineWidth = 3; ctx.stroke();
  box(x - w / 2 - 12, PT - 4, w + 24, 32, 10, POT, edge, 4); ctx.restore();
}
function tree(h, t, edge) {
  const x = TREE.x, top = PT - h, sway = Math.sin(t * 1.3) * 3;
  ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#3A3530'; ctx.lineWidth = 26;
  ctx.beginPath(); ctx.moveTo(x, PT); ctx.quadraticCurveTo(x - 8, PT - h * 0.45, x + sway, top + 230); ctx.stroke();
  ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(x - 4, PT - h * 0.42); ctx.lineTo(x - 70, PT - h * 0.55); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 2, PT - h * 0.5); ctx.lineTo(x + 64, PT - h * 0.62); ctx.stroke();
  const blobs = [[0, 130, 130], [-95, 190, 95], [95, 185, 100], [-55, 85, 85], [60, 80, 88], [0, 250, 95]];
  for (const [dx, dy, r] of blobs) disc(x + dx + sway, top + dy, r, null, edge, 8);
  for (const [dx, dy, r] of blobs) disc(x + dx + sway, top + dy, r - 3, LEAF);
  ctx.restore();
  pot(x, 260, edge);
}
function sprout(h, t, edge) {
  const x = SPR.x, top = PT - h, sway = Math.sin(t * 2 + 1) * 4;
  ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = edge; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x, PT); ctx.quadraticCurveTo(x + 6, PT - h * 0.5, x + sway, top + 22); ctx.stroke();
  const leaf = (ang, len) => { ctx.save(); ctx.translate(x + sway, top + 26); ctx.rotate(ang); ctx.beginPath(); ctx.ellipse(len / 2, 0, len / 2, len * 0.22, 0, 0, TAU); ctx.fillStyle = LEAF; ctx.fill(); ctx.lineWidth = 4; ctx.stroke(); ctx.restore(); };
  leaf(-Math.PI * 0.82, 52 * (h / 110)); leaf(-Math.PI * 0.18, 56 * (h / 110));
  disc(x + sway, top + 4, 10, LEAF, edge, 4);
  ctx.restore();
  pot(x, 150, edge);
}
/** growth band at a plant top: dotted old-top line + pen bracket from old top to new top */
function growth(x, hOld, hNew, color, k, { side = 1, w = 120 } = {}) {
  if (k <= 0) return; const y0 = PT - hOld, y1 = PT - hNew, a = E.out3(clamp(k * 2));
  ctx.save(); ctx.globalAlpha = a; ctx.setLineDash([8, 10]); ctx.strokeStyle = C.muted; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - w, y0); ctx.lineTo(x + w, y0); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
  const bx = x + side * (w + 22), p = E.pen(clamp(k));
  penStroke([[bx, y0], [bx, lerp(y0, y1, p)]], 1, color, 8, 11);
  penStroke([[bx - 12, y0], [bx + 12, y0]], 1, color, 5, 12);
  if (p > 0.98) penStroke([[bx - 12, y1], [bx + 12, y1]], 1, color, 5, 13);
}

// ---------------------------------------------------------------- same-height start bars (the main device)
const BAR = { base: 1250, full: 440, w: 210, xa: 330, xb: 750 };
/** one bar: start (full height) + jump stacked on top as pct of start */
function startBar(x, pct, color, k, jk, { startLabel, jumpLabel, name, nameColor }) {
  const e = E.out3(clamp(k)); if (e <= 0) return;
  const h = BAR.full * e, y = BAR.base - h;
  box(x - BAR.w / 2, y, BAR.w, h, 14, '#1F2429', C.panelEdge, 2);
  if (startLabel) text(startLabel, x, y + 70, { f: FONT.mono(700), size: 46, color: C.ink, align: 'center', alpha: seg(e, 0.6, 1) });
  text('start', x, y + 116, { f: FONT.sans(700), size: 34, color: C.muted, align: 'center', alpha: seg(e, 0.6, 1) });
  if (name) text(name, x, BAR.base + 62, { f: FONT.sans(800), size: 44, color: nameColor, align: 'center', alpha: e });
  const j = E.out3(clamp(jk)); if (j <= 0) return;
  const jh = BAR.full * pct * j;
  ctx.save(); rr(x - BAR.w / 2, y - jh - 4, BAR.w, Math.max(4, jh), 8); ctx.fillStyle = color; ctx.fill(); ctx.restore();
  if (jumpLabel && jh > 60) text(jumpLabel, x, y - jh / 2 + 14, { f: FONT.mono(700), size: 46, color: C.desk, align: 'center', alpha: seg(j, 0.5, 1) });
  else if (jumpLabel) chip(jumpLabel, x + BAR.w / 2 + 18, y - jh / 2 - 2, { f: FONT.mono(700), size: 46, bg: color, fg: C.desk, alpha: seg(j, 0.5, 1), pad: 12 });
}

// ---------------------------------------------------------------- two hypothetical stocks on the same percent scale
const base = buildCandles({ start: 497, seed: 5, legs: [
  { to: 501.6, n: 3 }, { to: 495.6, n: 3 }, { to: 501.0, n: 3 }, { to: 497.4, n: 2 }, { o: 497.6, h: 500.6, l: 497.2, c: 500.0 },
] }).candles;
const candA = [...base.map((c) => ({ ...c })), { i: base.length, o: 500.0, h: 510.6, l: 499.4, c: 510.0, v: 1 }];
const candB = [...base.map((c) => ({ ...c, o: c.o / 100, h: c.h / 100, l: c.l / 100, c: c.c / 100 })), { i: base.length, o: 5.0, h: 6.06, l: 4.99, c: 6.0, v: 1 }];
const N = candA.length;
const BA = { x: 50, y: 400, w: 980, h: 440 }, BB = { x: 50, y: 868, w: 980, h: 440 };

export function buildShots() {
  const shots = [], cues = [];
  const add = (s) => shots.push(s), cue = (t, type, o = {}) => cues.push({ t, type, gain: 0.16, ...o });
  const t1 = L(1), t2 = L(2), t3 = L(3), t4 = L(4), t5 = L(5), t6 = L(6), t7 = L(7), t8 = L(8), t9 = L(9), t10 = L(10);

  // ---------------------------------------------------------------- 0-1 · hook: two potted plants growing, the dollar jumps on top
  const tTen0 = Wd('ten', 0), tOne0 = Wd('one', 0), tWho = Wd('who', 0);
  const tTreeH = (t) => lerp(TREE.h0, TREE.h1, E.inout3(seg(t, 0, tTen0 + 0.5)));
  const tSprH = (t) => lerp(SPR.h0, SPR.h1, E.inout3(seg(t, 0.2, tOne0 + 0.5)));
  const plants = (t, { th, sh, labels = 'stock' } = {}) => {
    tree(th ?? TREE.h1, t, C.amber); sprout(sh ?? SPR.h1, t, C.cool);
    text(labels === 'stock' ? 'Your stock' : 'Tree', TREE.x, PT + 196, { f: FONT.sans(800), size: 44, color: C.amber, align: 'center' });
    text(labels === 'stock' ? "Friend's stock" : 'Sprout', SPR.x, PT + 196, { f: FONT.sans(800), size: 44, color: C.cool, align: 'center' });
  };
  const hookChips = (t, k = 1) => {
    const a = rise(t, tTen0 - 0.1), b = rise(t, tOne0 - 0.1);
    chip('\u25B2 +$10', 470, PT - TREE.h1 + 20 - a.dy, { f: FONT.mono(700), size: 78, bg: C.bull, fg: C.desk, alpha: a.a * k, pad: 18 });
    chip('\u25B2 +$1', SPR.x, PT - SPR.h1 - 70 - b.dy, { f: FONT.mono(700), size: 44, bg: C.bull, fg: C.desk, align: 'center', alpha: b.a * k, pad: 12 });
  };
  const tag = (y = 1318) => text('Hypothetical example', 70, y, { f: FONT.sans(700), size: 30, color: C.muted });
  add({ id: 'hook', at: 0, noBubble: true, note: 'myth as a question: two potted plants already growing in frame 0 (tall tree = "Your stock", tiny sprout = "Friend\'s stock"; height = price); big green "+$10" on "ten", small "+$1" on "one"; "Who did better?" on "Who"', draw: (lt, d, t) => {
    plants(t, { th: tTreeH(t), sh: tSprH(t) });
    growth(TREE.x, TREE.h0, tTreeH(t), C.amber, seg(t, tTen0 - 0.2, tTen0 + 0.4), { w: 200 });
    growth(SPR.x, SPR.h0, tSprH(t), C.cool, seg(t, tOne0 - 0.2, tOne0 + 0.4), { w: 90 });
    hookChips(t);
    text('Who did better?', 540, 270, { f: FONT.serif(900, true), size: 104, color: C.amber, align: 'center' });
    tag();
  } });
  cue(tTen0 - 0.1, 'pop', { gain: 0.11 }); cue(tOne0 - 0.1, 'pop', { gain: 0.08 });

  const tPick = Wd('pick', 1);
  add({ id: 'pick', at: t1, noBubble: true, note: 'same frame; pen circles the "+$10" chip, then the "+$1" chip; "Ten, or one?" replaces the headline', draw: (lt, d, t) => {
    plants(t); growth(TREE.x, TREE.h0, TREE.h1, C.amber, 1, { w: 200 }); growth(SPR.x, SPR.h0, SPR.h1, C.cool, 1, { w: 90 }); hookChips(t);
    const q = rise(t, t1); text('Ten, or one?', 540, 270 - q.dy, { f: FONT.serif(900, true), size: 104, color: C.ink, align: 'center', alpha: q.a });
    penCircle(615, PT - TREE.h1 + 20, 190, 78, E.pen(seg(t, t1 + 0.05, t1 + 0.6)), C.ink, 6, 3);
    penCircle(SPR.x, PT - SPR.h1 - 70, 120, 56, E.pen(seg(t, tPick, tPick + 0.55)), C.ink, 6, 4);
    tag();
  } });
  cue(t1 + 0.05, 'zip', { gain: 0.05 }); cue(tPick, 'zip', { gain: 0.05 });

  // ---------------------------------------------------------------- 2-3 · the plants themselves: inches, then where each started
  const tTen2 = Wd('ten', 2), tOne2 = Wd('one', 2), tHund = Wd('hundred', 3), tFive3 = Wn('five', 3, 1), tSpr3 = Wd('sprout', 3);
  const regrow = (t) => [lerp(TREE.h0, TREE.h1, E.inout3(seg(t, tTen2 - 0.4, tTen2 + 0.4))), lerp(SPR.h0, SPR.h1, E.inout3(seg(t, tOne2 - 0.4, tOne2 + 0.4)))];
  const inchFrame = (t) => {
    const [th, sh] = regrow(t);
    plants(t, { th, sh, labels: 'plant' });
    growth(TREE.x, TREE.h0, th, C.amber, seg(t, tTen2 - 0.4, tTen2 + 0.3), { w: 200 });
    growth(SPR.x, SPR.h0, sh, C.cool, seg(t, tOne2 - 0.4, tOne2 + 0.3), { w: 90 });
    const a = rise(t, tTen2 - 0.05), b = rise(t, tOne2 - 0.05);
    chip('+10 in', TREE.x + 245, PT - TREE.h1 + 6 - a.dy, { f: FONT.mono(700), size: 46, bg: C.amber, fg: C.desk, alpha: a.a, pad: 12 });
    chip('+1 in', SPR.x, PT - SPR.h1 - 64 - b.dy, { f: FONT.mono(700), size: 46, bg: C.cool, fg: C.desk, align: 'center', alpha: b.a, pad: 12 });
  };
  add({ id: 'inches', at: t2, note: 'cut: the same plants, labels now "Tree" / "Sprout"; each re-grows on its word with a pen bracket: "+10 in" (amber) on "ten", "+1 in" (cool) on "one"', draw: (lt, d, t) => {
    header('JUST PLANTS', 'Who grew more?', rise(lt, 0).a); inchFrame(t);
  } });
  cue(tTen2 - 0.05, 'tock', { gain: 0.09 }); cue(tOne2 - 0.05, 'tock', { gain: 0.09 });
  add({ id: 'started', at: t3, note: 'height lines: "500 in" along the tree on "hundred"; "5 in" next to the sprout on the second "five"; the sprout\'s growth band glows (1 of 5)', draw: (lt, d, t) => {
    header('JUST PLANTS', 'Where did each start?', 1); inchFrame(t);
    const k1 = seg(t, tHund - 0.35, tHund + 0.25), k2 = seg(t, tSpr3 - 0.1, tFive3 + 0.1);
    const xT = 96; penStroke([[xT, PT], [xT, lerp(PT, PT - TREE.h0, E.pen(k1))]], 1, C.ink, 5, 21);
    if (k1 > 0.98) { penStroke([[xT - 14, PT], [xT + 14, PT]], 1, C.ink, 4, 22); penStroke([[xT - 14, PT - TREE.h0], [xT + 14, PT - TREE.h0]], 1, C.ink, 4, 23); }
    const r1 = rise(t, tHund + 0.1); chip('500 in', xT - 22, PT - TREE.h0 / 2, { f: FONT.mono(700), size: 44, bg: C.ink, fg: C.desk, alpha: r1.a, pad: 10 });
    const xS = SPR.x - 120; penStroke([[xS, PT], [xS, lerp(PT, PT - SPR.h0, E.pen(k2))]], 1, C.ink, 5, 24);
    const r2 = rise(t, tFive3 - 0.05); chip('5 in', xS - 14, PT - SPR.h0 / 2, { f: FONT.mono(700), size: 44, bg: C.ink, fg: C.desk, align: 'right', alpha: r2.a, pad: 10 });
    const g = seg(t, tFive3 + 0.1, tFive3 + 0.5), pulse = g > 0 ? 0.5 + 0.5 * Math.sin((t - tFive3) * 6) : 0;
    if (g > 0) { ctx.save(); ctx.globalAlpha = g * (0.35 + 0.35 * pulse); ctx.fillStyle = C.cool; ctx.fillRect(SPR.x - 60, PT - SPR.h1, 120, SPR.h1 - SPR.h0); ctx.restore(); }
    const r3 = rise(t, tFive3 + 0.3); text('1 inch on 5!', SPR.x, PT - SPR.h1 - 140 - r3.dy, { f: FONT.serif(900, true), size: 58, color: C.cool, align: 'center', alpha: r3.a });
  } });
  cue(tHund - 0.35, 'slide', { dur: 0.6, gain: 0.06 }); cue(tFive3 - 0.05, 'pop', { gain: 0.08 });

  // ---------------------------------------------------------------- 4 · percent change: same-height start bars
  const tJump = Wd('jump', 4), tStarted = Wd('started', 4), tPct4 = Wd('percent', 4);
  const plantBars = (t, jk = 1) => {
    startBar(BAR.xa, 0.02, C.amber, seg(t, t4 + 0.05, t4 + 0.5), jk * seg(t, tJump - 0.1, tJump + 0.4), { startLabel: '500 in', jumpLabel: '+10 in', name: 'Tree', nameColor: C.amber });
    startBar(BAR.xb, 0.2, C.cool, seg(t, t4 + 0.2, t4 + 0.65), jk * seg(t, tJump + 0.05, tJump + 0.55), { startLabel: '5 in', jumpLabel: '+1 in', name: 'Sprout', nameColor: C.cool });
  };
  add({ id: 'percent', at: t4, note: 'the main device: both starting heights stretched to the same bar ("start"); the jumps stack on top on "jump" (thin amber +10 in, thick cool +1 in); the one stamp "Percent change" on "percent"; "jump ÷ start" under it; "2%" / "20%" land above the bars', draw: (lt, d, t) => {
    header('SAME START HEIGHT', 'Jump vs start', rise(lt, 0).a);
    plantBars(t);
    const s = rise(t, tStarted - 0.05); text('jump \u00F7 start', 540, 600 - s.dy, { f: FONT.mono(700), size: 50, color: C.ink, align: 'center', alpha: s.a });
    stamp('Percent change', tPct4 - 0.08, t, { x: 470, y: 475, size: 70, rot: -0.04 });
    const p = rise(t, tPct4 + 0.45);
    chip('2%', BAR.xa, BAR.base - BAR.full - 64 - p.dy, { f: FONT.mono(700), size: 50, bg: C.panel, fg: C.amber, align: 'center', alpha: p.a, pad: 14 });
    chip('20%', BAR.xb, BAR.base - BAR.full - 150 - p.dy, { f: FONT.mono(700), size: 50, bg: C.panel, fg: C.cool, align: 'center', alpha: p.a, pad: 14 });
  } });
  cue(tJump - 0.1, 'slide', { dur: 0.5, gain: 0.05 }); cue(tPct4 - 0.08, 'thud', { gain: 0.14 });

  // ---------------------------------------------------------------- 5-6 · two hypothetical stocks, same percent scale
  const chA = makeChart(candA, BA, { decimals: 2 }), chB = makeChart(candB, BB, { decimals: 2 });
  const vA = { i0: -0.7, i1: N + 3.2, lo: 492, hi: 612 }, vB = { i0: -0.7, i1: N + 3.2, lo: 4.92, hi: 6.12 };
  const tTen5 = Wd('ten', 5), tTwo5 = Wd('two', 5), tOne6 = Wd('one', 6), tTw6 = Wd('twenty', 6);
  const revA = (t) => lerp(N - 1, N, E.inout3(seg(t, tTen5 - 0.1, tTwo5 - 0.1)));
  const revB = (t) => lerp(N - 1, N, E.inout3(seg(t, tOne6 - 0.1, tTw6 - 0.1)));
  const chartFrame = (t, { chips = 1 } = {}) => {
    chA.draw({ view: vA, reveal: revA(t) }); chB.draw({ view: vB, reveal: revB(t) });
    text('Your stock', BA.x + 34, BA.y + 100, { f: FONT.sans(800), size: 44, color: C.amber });
    text("Friend's stock", BB.x + 34, BB.y + 100, { f: FONT.sans(800), size: 44, color: C.cool });
    const a = rise(t, tTwo5 - 0.1), b = rise(t, tTw6 - 0.1);
    chip('+$10 on $500 = 2%', chA.X(N - 1) - 40, chA.Y(510) - 120 - a.dy, { f: FONT.mono(700), size: 44, bg: C.amber, fg: C.desk, align: 'right', alpha: a.a * chips, pad: 12 });
    chip('+$1 on $5 = 20%', chB.X(N - 1) - 40, chB.Y(5.6) - b.dy, { f: FONT.mono(700), size: 44, bg: C.cool, fg: C.desk, align: 'right', alpha: b.a * chips, pad: 12 });
  };
  add({ id: 'stocks', at: t5, trans: 'wipe', note: 'two hypothetical charts stacked, both on the same percent scale (each spans 24% of its start); top: last candle 500 -> 510 on "ten dollars", chip "+$10 on $500 = 2%" on "two"; bottom waits', draw: (lt, d, t) => {
    header('HYPOTHETICAL \u00B7 SAME SCALE', 'Two stocks', rise(lt, 0.3).a); chartFrame(t);
  } });
  cue(tTwo5 - 0.1, 'pop', { gain: 0.08 });
  add({ id: 'stocks2', at: t6, note: 'bottom: last candle 5.00 -> 6.00 on "one dollar", tall against its own start; chip "+$1 on $5 = 20%" on "twenty"', draw: (lt, d, t) => {
    header('HYPOTHETICAL \u00B7 SAME SCALE', 'Two stocks', 1); chartFrame(t);
  } });
  cue(tTw6 - 0.1, 'pop', { gain: 0.1 });

  // ---------------------------------------------------------------- 7 · $100 in each (same-height start bars again)
  const tHund7 = Wd('hundred', 7), tTwo7 = Wd('two', 7), tTheirs = Wd('theirs', 7);
  add({ id: 'hundred', at: t7, note: 'the start bars again, now "$100" each (Yours / Theirs); green jump +$2 on "two", +$20 on "Theirs"; totals $102 / $120', draw: (lt, d, t) => {
    header('HYPOTHETICAL \u00B7 $100 IN EACH', 'Same money in', rise(lt, 0).a);
    startBar(BAR.xa, 0.02, C.bull, seg(t, t7 + 0.05, t7 + 0.5), seg(t, tTwo7 - 0.15, tTwo7 + 0.35), { startLabel: '$100', jumpLabel: '+$2', name: 'Yours', nameColor: C.amber });
    startBar(BAR.xb, 0.2, C.bull, seg(t, t7 + 0.2, t7 + 0.65), seg(t, tTheirs - 0.15, tTheirs + 0.35), { startLabel: '$100', jumpLabel: '+$20', name: 'Theirs', nameColor: C.cool });
    const a = rise(t, tTwo7 + 0.3), b = rise(t, tTheirs + 0.3);
    text('$102', BAR.xa, BAR.base - BAR.full - 60 - a.dy, { f: FONT.mono(700), size: 60, color: C.ink, align: 'center', alpha: a.a });
    text('$120', BAR.xb, BAR.base - BAR.full * 1.2 - 50 - b.dy, { f: FONT.mono(700), size: 60, color: C.ink, align: 'center', alpha: b.a });
    tag(400);
  } });
  cue(tTwo7 - 0.1, 'tock', { gain: 0.08 }); cue(tTheirs - 0.1, 'tock', { gain: 0.1 });

  // ---------------------------------------------------------------- 8 · limits: what comes next is unknown
  const tNot = Wd('not', 8);
  add({ id: 'next', at: t8, note: 'back on the two charts; on "not" two dotted possible paths (up and down) leave each last candle, header "Next? Unknown"; the 2% / 20% chips stay dimmed as "what happened"', draw: (lt, d, t) => {
    header('HYPOTHETICAL \u00B7 SAME SCALE', 'Next? Unknown', 1); chartFrame(t, { chips: 1 - 0.6 * E.out3(seg(t, tNot - 0.2, tNot + 0.2)) });
    const k = seg(t, tNot - 0.1, tNot + 0.8), k2 = seg(t, tNot + 0.05, tNot + 0.95);
    possibleFuture(chA, [[N - 1, 510], [N + 0.8, 520], [N + 2.4, 534]], k, C.muted, '', '');
    possibleFuture(chA, [[N - 1, 510], [N + 0.8, 503], [N + 2.4, 496]], k2, C.muted, '', '');
    possibleFuture(chB, [[N - 1, 6.0], [N + 0.8, 6.06], [N + 2.4, 6.1]], k, C.muted, '', '');
    possibleFuture(chB, [[N - 1, 6.0], [N + 0.8, 5.6], [N + 2.4, 5.2]], k2, C.muted, '', '');
  } });
  cue(tNot - 0.1, 'slide', { dur: 0.7, gain: 0.05 });

  // ---------------------------------------------------------------- 9 · takeaway (teacher centred)
  const tOne9 = Wd('one', 9);
  add({ id: 'takeaway', at: t9 - 0.1, trans: 'fade', note: 'teacher steps to the centre; "Ten dollars can be tiny." / "One dollar can be huge." on a solid desk', draw: (lt, d, t) => {
    takeaway(t, '', 'Ten dollars can be tiny.', 'One dollar can be huge.', 0, Wd('ten', 9) - 0.1, tOne9 - 0.15, { y: 900 });
  } });

  // ---------------------------------------------------------------- 10 · question: a $2 sprout
  const tTwoD = Wd('two', 10), tWhat = Wd('what', 10);
  add({ id: 'question', at: t10, note: 'a fresh sprout in a pot labelled "$2 stock" grows a "+$1" band on "two-dollar"; "+$1 on $2 = ?%" with an outlined blank on "What"', draw: (lt, d, t) => {
    const h = lerp(140, 210, E.inout3(seg(t, tTwoD - 0.2, tTwoD + 0.6)));
    ctx.save(); ctx.translate(-SPR.x + 540, 0); sprout(h, t, C.cool); growth(SPR.x, 140, h, C.bull, seg(t, tTwoD - 0.2, tTwoD + 0.5), { w: 90 }); ctx.restore();
    const a = rise(t, t10 + 0.1); text('Your turn', 540, 560 - a.dy, { f: FONT.serif(900, true), size: 84, color: C.amber, align: 'center', alpha: a.a });
    const b = rise(t, tTwoD + 0.2);
    chip('$2 stock', 540, PT + 84, { f: FONT.mono(700), size: 44, bg: C.ink, fg: C.desk, align: 'center', alpha: b.a, pad: 12 });
    chip('\u25B2 +$1', 540 + 150, PT - 210 + 30, { f: FONT.mono(700), size: 44, bg: C.bull, fg: C.desk, alpha: b.a, pad: 12 });
    const q = rise(t, tWhat - 0.1);
    text('+$1 on $2 =', 470, 760 - q.dy, { f: FONT.mono(700), size: 64, color: C.ink, align: 'center', alpha: q.a });
    ctx.save(); ctx.globalAlpha = q.a; ctx.setLineDash([10, 8]); box(700, 690 - q.dy, 190, 96, 16, null, C.amber, 5); ctx.restore();
    text('?%', 795, 762 - q.dy, { f: FONT.mono(700), size: 64, color: C.amber, align: 'center', alpha: q.a });
    tag();
  } });
  cue(tTwoD - 0.1, 'tock', { gain: 0.08 }); cue(tWhat - 0.1, 'pop', { gain: 0.09 });

  const bubble = [
    { t: t2 + 0.15, ...BUB, enter: true, look: 'cam' },
    { t: t5 + 0.6, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: t9 + 0.4, ...BUB_CENTER, look: 'cam', dur: 0.8 },
    { t: t10 + 0.35, ...BUB, look: 'cam', dur: 0.5 },
  ];
  return { shots, cues, bubble };
}
