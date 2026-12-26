// tt-0027 "What's that smooth line on a stock chart?" (moving average: the average of the last few prices, newest in, oldest out)
// Main device: LEVELING BLOCK TOWERS. Each quiz score is a tower of blocks; the extra blocks of the tall tower hop onto the short
// ones until all towers are equally tall (= the average). Then the same "newest in, oldest out" on a candle chart.
// Everything is hypothetical: the quiz scores, the notebook lines and both candle charts.
import { ctx, C, FONT, lerp, seg, E, rr, rnd, fillAll, text, chip, penStroke, penCircle, rise, measure } from './core/lib.js';
import { L, Wd, lineWords } from './core/timing.js';
import { buildCandles, makeChart } from './core/chart.js';
import { BOX, BUB, header } from './core/scene.js';

// ---------------------------------------------------------------- helpers
const norm = (w) => String(w).toLowerCase().replace(/[^a-z0-9']+/g, '');
/** start of the n-th (0-based) word in line `line` that starts with `word` */
const WdN = (word, line, n) => { const h = lineWords(line).filter((w) => norm(w.w).startsWith(norm(word))); if (!h[n]) throw new Error(`word ${word}#${n} not in line ${line}`); return h[n].s; };
const movingAvg = (vals, n) => vals.map((_, i) => (i < n - 1 ? null : vals.slice(i - n + 1, i + 1).reduce((a, b) => a + b, 0) / n));
/** points of a series up to a fractional index (inclusive), skipping nulls */
function upTo(pts, f) {
  const out = []; const full = Math.floor(f);
  for (let i = 0; i <= Math.min(full, pts.length - 1); i++) if (pts[i]) out.push(pts[i]);
  const fr = f - full;
  if (fr > 0 && full + 1 < pts.length && pts[full] && pts[full + 1]) out.push([lerp(pts[full][0], pts[full + 1][0], fr), lerp(pts[full][1], pts[full + 1][1], fr)]);
  return out;
}
function poly(pts, color, width, alpha = 1, dash = null) {
  if (pts.length < 2 || alpha <= 0) return;
  ctx.save(); ctx.globalAlpha *= alpha; ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke(); ctx.restore();
}
function dot(x, y, r, color, alpha = 1) { if (alpha <= 0) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
function dashLine(x0, y, x1, color, alpha = 1, w = 4) { poly([[x0, y], [x1, y]], color, w, alpha, [18, 12]); }
function arrowHead(x, y, an, k, color, w = 7, s = 26) {
  if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - s * Math.cos(an - 0.5), y - s * Math.sin(an - 0.5)); ctx.lineTo(x, y); ctx.lineTo(x - s * Math.cos(an + 0.5), y - s * Math.sin(an + 0.5)); ctx.stroke(); ctx.restore();
}

// ---------------------------------------------------------------- the notebook (graph paper + spiral rings) and the pencil
function notebook(B) {
  ctx.save(); rr(B.x, B.y, B.w, B.h, 26); ctx.fillStyle = C.panel; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.panelEdge; ctx.stroke();
  rr(B.x, B.y, B.w, B.h, 26); ctx.clip();
  ctx.strokeStyle = C.grid; ctx.lineWidth = 2;
  for (let x = B.x + 40; x < B.x + B.w; x += 56) { ctx.beginPath(); ctx.moveTo(x, B.y); ctx.lineTo(x, B.y + B.h); ctx.stroke(); }
  for (let y = B.y + 70; y < B.y + B.h; y += 56) { ctx.beginPath(); ctx.moveTo(B.x, y); ctx.lineTo(B.x + B.w, y); ctx.stroke(); }
  ctx.restore();
  for (let x = B.x + 60; x < B.x + B.w - 30; x += 74) {                  // spiral rings along the top edge
    ctx.save(); ctx.strokeStyle = C.muted; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(x, B.y + 4, 11, 24, 0, Math.PI * 1.05, Math.PI * 2.95); ctx.stroke();
    ctx.fillStyle = C.desk; ctx.beginPath(); ctx.arc(x, B.y + 26, 8, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  text('Hypothetical example', B.x + 34, B.y + 72, { f: FONT.sans(700), size: 30, color: C.muted });
}
function pencil(x, y, ang = -0.75, a = 1) {                                // tip at (x, y)
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(ang);
  ctx.fillStyle = C.ink; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(44, -15); ctx.lineTo(44, 15); ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.faint; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(13, -4.5); ctx.lineTo(13, 4.5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.amber; ctx.fillRect(44, -15, 230, 30);
  ctx.fillStyle = 'rgba(15,17,19,0.25)'; ctx.fillRect(44, 4, 230, 11);
  ctx.fillStyle = C.muted; ctx.fillRect(274, -16, 30, 32); ctx.fillStyle = C.faint; rr(304, -15, 34, 30, 8); ctx.fill();
  ctx.restore();
}
/** a hypothetical jumpy price series in a notebook box; returns screen points for price and its moving average */
function notebookSeries(B, vals, maN, pad = { l: 90, r: 120, top: 150, bot: 120 }) {
  const ma = movingAvg(vals, maN), lo = Math.min(...vals), hi = Math.max(...vals), n = vals.length;
  const X = (i) => B.x + pad.l + (i / (n - 1)) * (B.w - pad.l - pad.r), Y = (v) => B.y + B.h - pad.bot - ((v - lo) / (hi - lo)) * (B.h - pad.top - pad.bot);
  return { price: vals.map((v, i) => [X(i), Y(v)]), ma: ma.map((v, i) => (v == null ? null : [X(i), Y(v)])), X, Y };
}

// ---------------------------------------------------------------- the quiz towers
const BASE = 1150, BH = 52, BW = 112;
const blockY = (j) => BASE - (j + 1) * BH;                                 // top of block j (0 = bottom)
function block(x, yTop, { color = C.cool, fill = C.coolDim, alpha = 1, ghost = false } = {}) {
  if (alpha <= 0) return; ctx.save(); ctx.globalAlpha *= alpha; rr(x - BW / 2, yTop + 2, BW, BH - 4, 8);
  if (ghost) { ctx.setLineDash([10, 8]); ctx.strokeStyle = C.faint; ctx.lineWidth = 3; ctx.stroke(); }
  else { ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = color; ctx.lineWidth = 3.5; ctx.stroke(); }
  ctx.restore();
}
function card(x, label, { alpha = 1, glow = 0, dy = 0, blank = 0 } = {}) {
  if (alpha <= 0) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, 1232 + dy);
  rr(-88, -66, 176, 132, 18); ctx.fillStyle = C.ink; ctx.fill();
  if (glow > 0.01) { ctx.save(); ctx.globalAlpha *= glow; ctx.lineWidth = 8; ctx.strokeStyle = C.amber; rr(-96, -74, 192, 148, 22); ctx.stroke(); ctx.restore(); }
  ctx.restore();
  text(blank > 0.5 ? '?' : label, x, 1232 + dy + 34, { f: FONT.mono(700), size: 92, color: C.desk, align: 'center', alpha });
}

export function buildShots() {
  const shots = [], cues = [], add = (s) => shots.push(s), cue = (t, type, o = {}) => cues.push({ t, type, ...o });

  // ---------------------------------------------------------------- timing (all on the accepted take)
  const tSmooth = Wd('smooth', 0), tLine0 = Wd('line', 0), tPrice0 = Wd('price', 0);
  const tQuiz = Wd('quiz', 1), tSix1 = WdN('six', 2, 0), tNine = Wd('nine', 2), tSix2 = WdN('six', 2, 1), tGuess = Wd('guess', 2);
  const tAdd = Wd('add', 3), tDivide = Wd('divide', 3), tSeven = Wd('seven', 3);
  const tNext = Wd('next', 4), tThree4 = Wd('three', 4), tOldest4 = Wd('oldest', 4), tDrops = Wd('drops', 4);
  const tNine5 = Wd('nine', 5), tSix5 = WdN('six', 5, 0), tThree5 = Wd('three', 5), tAvg5 = Wd('average', 5), tSixEnd = WdN('six', 5, 1);
  const tMoving = Wd('moving', 6), tLast6 = Wd('last', 6), tPrices6 = Wd('prices', 6);
  const tDay = Wd('day', 7), tJoins = Wd('joins', 7), tOldest7 = Wd('oldest', 7), tLeaves = Wd('leaves', 7);
  const tWiggles = Wd('wiggles', 8), tPrice8 = Wd('price', 8);
  const tRuns = Wd('runs', 9), tLate = Wd('late', 9);
  const tBeen = Wd('been', 10), tNot = Wd('not', 10), tGoing = Wd('going', 10);
  const tPrice11 = Wd('price', 11), tLine11 = Wd('line', 11);

  // ---------------------------------------------------------------- 1. HOOK (line 0): a pencil draws a jumpy price line from frame 0
  const HB = { x: 50, y: 300, w: 980, h: 1030 };
  const hv = []; for (let i = 0; i < 46; i++) hv.push(100 + i * 0.42 + 3.6 * Math.sin(i * 1.25) + 2.6 * Math.sin(i * 2.7 + 1) + (rnd(i + 3) - 0.5) * 3.2);
  const hs = notebookSeries(HB, hv, 7);
  add({ id: 'hook', at: 0, noBubble: true, note: 'frame 0: graph-paper notebook, a pencil already drawing a jumpy (hypothetical) price line; an amber smooth line glides through it from "smooth"; "This smooth line?" chip on "line"; "Price" chip on "price"',
    draw(lt, d, t) {
      fillAll(C.desk);
      text('ON A PRICE CHART', 70, 220, { f: FONT.mono(600), size: 36, color: C.amber, spacing: 2 });
      notebook(HB);
      const pf = lerp(14, hv.length - 1, E.linear(seg(t, 0, 2.7)));
      const pp = upTo(hs.price, pf); poly(pp, C.ink, 6);
      const mf = Math.min(pf, lerp(6, hv.length - 1, E.inout3(seg(t, tSmooth - 0.12, 3.0))));
      if (t > tSmooth - 0.12) poly(upTo(hs.ma, mf), C.amber, 13);
      const tip = pp[pp.length - 1]; pencil(tip[0], tip[1], -0.75 + Math.sin(t * 18) * 0.04, 1 - seg(t, 2.8, 3.2));
      const a = rise(t, tLine0 - 0.12);
      if (a.a > 0) { const [mx, my] = hs.ma[30]; poly([[mx, my - 16], [mx, my - 150]], C.amber, 4, a.a); chip('This smooth line?', mx, my - 172 + a.dy, { f: FONT.sans(800), size: 50, align: 'center', alpha: a.a }); }
      const b = rise(t, tPrice0 - 0.12);
      if (b.a > 0) { const [px, py] = hs.price[16]; poly([[px, py + 16], [px, py + 80]], C.ink, 4, b.a); chip('Price', px, py + 120 + b.dy, { f: FONT.sans(800), size: 46, align: 'center', bg: C.ink, alpha: b.a }); }
    } });
  cue(0.05, 'slide', { dur: 2.6, gain: 0.12 }); cue(tLine0 - 0.08, 'pop', { gain: 0.28 }); cue(tPrice0 - 0.08, 'tock', { gain: 0.25 });

  // ---------------------------------------------------------------- 2. QUIZ TOWERS (lines 1-5): level them out = the average
  const sc = [6, 9, 6, 3];
  const S3 = 240, S4 = 220, xs = (n, k) => 540 + (k - (n - 1) / 2) * (n === 4 ? S4 : S3);
  const tIn4a = tThree4 - 0.25, tIn4b = tThree4 + 0.3, tRe3a = tDrops + 0.4, tRe3b = tDrops + 0.95;
  const cx = (c, t) => {                                                    // x of card c at time t
    const k4 = E.inout3(seg(t, tIn4a, tIn4b)), k3 = E.inout3(seg(t, tRe3a, tRe3b));
    if (c === 3) return lerp(lerp(1260, xs(4, 3), k4), xs(3, 2), k3);
    if (c === 0) return lerp(xs(3, 0), xs(4, 0), k4);
    return lerp(lerp(xs(3, c), xs(4, c), k4), xs(3, c - 1), k3);
  };
  // hops: [from card, block index, to card, to block index, t0]
  const hops1 = [[1, 8, 0, 6, tDivide + 0.1], [1, 7, 2, 6, tDivide + 0.4]];
  const hops2 = [[1, 8, 3, 3, tAvg5 - 0.55], [1, 7, 3, 4, tAvg5 - 0.3], [1, 6, 3, 5, tAvg5 - 0.05]];
  const HOP = 0.55, back1 = tNext - 0.02;                                   // the first leveling flies back as "Next quiz" starts
  const hopPos = (h, t, back = 0) => {
    const [fc, fj, tc, tj, t0] = h, u = E.inout3(seg(t, t0, t0 + HOP)) * (1 - back);
    return [lerp(cx(fc, t), cx(tc, t), u), lerp(blockY(fj), blockY(tj), u) - Math.sin(Math.PI * u) * 150];
  };
  const quizTitle = (t) => (t < tSix1 - 0.15 ? 'Three quiz scores' : t < tGuess - 0.1 ? 'Six, nine, six' : t < tAdd - 0.1 ? 'Guess the average' : t < tNext - 0.1 ? 'Even them out' : t < L(5) ? 'Oldest out, newest in' : 'Even them out again');
  add({ id: 'quiz', at: L(1) - 0.05, note: 'cut; teacher enters; three blank score cards; 6 / 9 / 6 + block towers on each word; "Your guess?" + timer dots on "guess"; 6+9+6=21 on "add", 21÷3 on "divide", two blocks hop 9 -> the 6s, level line "Average 7" on "seven"; blocks fly back; card 3 slides in on "three", "Oldest" on "oldest", first card + tower tip off on "drops"; cards glow 9, 6, 3; three blocks hop 9 -> 3; "Average 6" on "six" with the old 7 line faint ("was 7")',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('YOUR QUIZ SCORES', quizTitle(t), 1, { maxW: 620 });
      ctx.save(); rr(50, 430, 980, 900, 28); ctx.fillStyle = C.panel; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.panelEdge; ctx.stroke(); ctx.restore();
      text('Hypothetical example', 84, 482, { f: FONT.sans(700), size: 30, color: C.muted });
      const away1 = t >= hops1[0][4] && t < back1 + 0.35, away2 = t >= hops2[0][4];
      const back = E.inout3(seg(t, back1, back1 + 0.35));
      const fk = seg(t, tDrops, tDrops + 0.75), fall = fk * fk;
      const wordT = [tSix1, tNine, tSix2, tThree4];
      for (let c = 0; c < 4; c++) {
        if (c === 3 && t < tIn4a) continue;
        const x = cx(c, t), dropA = c === 0 ? 1 - seg(t, tDrops + 0.35, tDrops + 0.75) : 1;
        if (dropA <= 0) continue;
        const cardIn = c === 3 ? 1 : E.out3(seg(t, tQuiz - 0.35 + c * 0.1, tQuiz + 0.05 + c * 0.1));
        const grow = c === 3 ? E.out3(seg(t, tThree4 - 0.05, tThree4 + 0.45)) : E.out3(seg(t, wordT[c] - 0.12, wordT[c] + 0.4));
        const nb = Math.round(sc[c] * grow);
        ctx.save();
        if (c === 0 && fk > 0) { ctx.translate(x, BASE + 60 + fall * 900); ctx.rotate(-fk * 0.9); ctx.translate(-x, -(BASE + 60)); }
        for (let j = 0; j < nb; j++) {
          const ghost = c === 1 && ((away1 && j >= 7) || (away2 && j >= 6));
          block(x, blockY(j), { ghost, alpha: dropA });
        }
        let glow = 0;
        if (c === 0) glow = seg(t, tOldest4 - 0.1, tOldest4 + 0.15);
        const pulse = (tw) => Math.exp(-Math.pow((t - tw - 0.2) / 0.3, 2));
        if (c === 1) glow = pulse(tNine5); if (c === 2) glow = pulse(tSix5); if (c === 3) glow = pulse(tThree5);
        card(x, String(sc[c]), { alpha: cardIn * dropA, dy: (1 - cardIn) * 60, glow, blank: c < 3 && t < wordT[c] - 0.12 ? 1 : 0 });
        ctx.restore();
        if (c === 0) { const o = rise(t, tOldest4 - 0.12); if (o.a > 0 && fk <= 0) chip('Oldest', x, blockY(5) - 40 + o.dy, { f: FONT.sans(800), size: 44, align: 'center', alpha: o.a }); }
      }
      if (away1) for (const h of hops1) { if (t < h[4]) continue; const [x, y] = hopPos(h, t, back); block(x, y, { color: C.amber, fill: C.amberDim }); }
      if (away2) for (const h of hops2) { if (t < h[4]) continue; const [x, y] = hopPos(h, t); block(x, y, { color: C.amber, fill: C.amberDim }); }
      // guess chip + three timer dots
      const g = rise(t, tGuess - 0.12), gOut = 1 - seg(t, tAdd - 0.2, tAdd);
      if (g.a * gOut > 0) {
        chip('Your guess?', 540, 560 + g.dy, { f: FONT.sans(800), size: 54, align: 'center', alpha: g.a * gOut });
        for (let i = 0; i < 3; i++) dot(490 + i * 50, 640, 11, C.amber, g.a * gOut * (0.15 + 0.85 * (1 - seg(t, tGuess + 0.3 + i * 0.35, tGuess + 0.45 + i * 0.35))));
      }
      // equations
      const eOut = 1 - seg(t, tNext - 0.1, tNext + 0.2);
      const e1 = rise(t, tAdd - 0.1), e2 = rise(t, tDivide - 0.1), e3 = rise(t, tSeven - 0.12);
      if (eOut > 0) {
        text('6 + 9 + 6 = 21', 540, 570 + e1.dy, { f: FONT.mono(700), size: 64, align: 'center', alpha: e1.a * eOut });
        text('21 \u00F7 3', 480, 650 + e2.dy, { f: FONT.mono(700), size: 64, align: 'center', alpha: e2.a * eOut });
        text('= 7', 690, 650 + e3.dy, { f: FONT.mono(700), size: 64, color: C.amber, align: 'center', alpha: e3.a * eOut });
      }
      // level lines
      const l7 = seg(t, tSeven - 0.12, tSeven + 0.3), l7fade = t < tNext ? 1 : 0.4;
      if (l7 > 0) {
        const y = blockY(6);
        dashLine(90, y, lerp(90, 990, E.pen(l7)), C.amber, l7fade, 5);
        if (t < tNext - 0.05) chip('Average 7', 1000, y - 34, { f: FONT.sans(800), size: 42, align: 'right', alpha: seg(l7, 0.5, 1) });
        else text(t < tSixEnd - 0.1 ? '7' : 'was 7', 90, y - 14, { f: FONT.mono(700), size: 38, color: C.muted, align: 'left', alpha: seg(t, tNext, tNext + 0.3) });
      }
      const l6 = seg(t, tSixEnd - 0.12, tSixEnd + 0.3);
      if (l6 > 0) {
        const y = blockY(5);
        dashLine(90, y, lerp(90, 990, E.pen(l6)), C.amber, 1, 5);
        chip('Average 6', 1000, y - 34, { f: FONT.sans(800), size: 42, align: 'right', alpha: seg(l6, 0.5, 1) });
        text('(9 + 6 + 3) \u00F7 3 = 6', 540, 590, { f: FONT.mono(700), size: 56, align: 'center', alpha: seg(l6, 0.4, 1) });
      }
    } });
  cue(tQuiz - 0.2, 'slide', { dur: 0.4, gain: 0.2 });
  for (const tw of [tSix1, tNine, tSix2]) cue(tw - 0.05, 'pop', { gain: 0.22 });
  cue(tGuess - 0.1, 'tock', { gain: 0.28 }); cue(tDivide + 0.1, 'slide', { dur: 0.8, gain: 0.2 }); cue(tSeven - 0.1, 'tock', { gain: 0.3 });
  cue(tThree4 - 0.25, 'slide', { dur: 0.5, gain: 0.22 }); cue(tDrops + 0.2, 'thud', { gain: 0.3 }); cue(tAvg5 - 0.55, 'slide', { dur: 1.0, gain: 0.2 }); cue(tSixEnd - 0.1, 'tock', { gain: 0.3 });

  // ---------------------------------------------------------------- 3. THE CHART (lines 6-8): a 5-day moving average, newest in, oldest out
  const { candles } = buildCandles({ start: 100, seed: 3, legs: [
    { to: 105, n: 5 }, { to: 102, n: 3 }, { to: 109, n: 5 }, { to: 105.5, n: 4 }, { to: 112, n: 6 }, { to: 108.5, n: 3 }, { to: 114, n: 4 } ] });
  const N = candles.length, MA = movingAvg(candles.map((c) => c.c), 5);
  const ch = makeChart(candles, BOX, { decimals: 0 });
  const v1 = ch.fit(0, 22, 0.16, { right: 2.6, hi: 116.5 }), v2 = ch.fit(0, N - 1, 0.14, { right: 2.2 });
  const maPts = (f) => { const p = []; for (let i = 4; i < N; i++) p.push([ch.X(i), ch.Y(MA[i])]); return upTo(p, f - 4); };
  const chartTitle = (t) => (t < tLast6 - 0.1 ? 'The smooth line' : t < L(7) ? 'Average of the last 5 days' : t < L(8) ? 'New day in, oldest out' : 'Calmer than the price');
  add({ id: 'chart', at: L(6) - 0.05, trans: 'wipe', note: 'wipe (the one wipe) -> hypothetical daily chart, 22 candles; amber 5-day average line draws on with "moving average"; last 5 closes get dots + "Last 5 days" bracket on "last", dots feed the line point on "prices"; a new candle forms on "day", "+ New" on "joins", "Oldest" + its dot drops on "oldest / leaves", line grows; camera pulls back (line 8), "Line: calmer" on "wiggles", "Price: jumpy" on "price"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('MOVING AVERAGE', chartTitle(t), 1, { maxW: 620 });
      const kCam = E.cam(seg(t, L(8) - 0.05, L(8) + 1.1)), view = ch.mix(v1, v2, kCam);
      const rev = t < L(8) ? 22 + E.inout3(seg(t, tDay - 0.1, tJoins - 0.15)) : 23 + (N - 23) * E.inout3(seg(t, L(8) + 0.1, tWiggles + 0.6));
      const w0 = t < tLeaves ? 17 : 18;                                     // first day of the 5-day group
      const focusK = seg(t, tLast6 - 0.15, tLast6 + 0.2) * (1 - seg(t, L(8) - 0.1, L(8) + 0.3));
      const f0 = t < tJoins - 0.12 ? 17 : t < tLeaves ? 17 : 18, f1 = t < tJoins - 0.12 ? 21 : 22;
      ch.draw({ view, reveal: rev, focus: focusK > 0.5 ? [f0, f1] : null });
      text('1 candle = 1 day', BOX.x + BOX.w - 180, BOX.y + 52, { f: FONT.mono(600), size: 28, color: C.muted, align: 'right' });
      // the average line
      const lineDraw = lerp(4, 21, E.inout3(seg(t, tMoving - 0.2, tMoving + 1.0)));
      const lineF = t < tLeaves ? lineDraw : t < L(8) ? lerp(21, 22, E.inout3(seg(t, tLeaves, tLeaves + 0.45))) : lerp(22, N - 1, E.inout3(seg(t, L(8) + 0.1, tWiggles + 0.6)));
      ctx.save(); ch.clip(); poly(maPts(lineF), C.amber, 9); ctx.restore();
      // dots on the 5 closes + feed lines + bracket
      const dotsK = seg(t, tLast6 - 0.15, tLast6 + 0.5) * (1 - seg(t, L(8) - 0.1, L(8) + 0.2));
      if (dotsK > 0) {
        const target = t < tLeaves ? 21 : 22;
        const fk = t < tLeaves ? seg(t, tPrices6 - 0.1, tPrices6 + 0.4) * (1 - seg(t, tDay - 0.2, tDay)) : seg(t, tLeaves + 0.3, tLeaves + 0.6);
        for (let i = 17; i <= 22; i++) {
          if (i === 22 && t < tJoins - 0.12) continue;
          let a = i === 22 ? seg(t, tJoins - 0.12, tJoins + 0.1) : seg(dotsK, (i - 17) * 0.15, (i - 17) * 0.15 + 0.3), dy = 0;
          if (i === 17 && t > tLeaves - 0.05) { const u = seg(t, tLeaves - 0.05, tLeaves + 0.55); dy = u * u * 260; a *= 1 - u; }
          const px = ch.X(i), py = ch.Y(candles[i].c);
          const inGroup = t < tLeaves ? i <= 21 : i >= 18;
          if (fk > 0 && inGroup && a > 0.5) poly([[px, py], [lerp(px, ch.X(target), fk), lerp(py, ch.Y(MA[target]), fk)]], C.amber, 3, 0.7 * dotsK, [8, 8]);
          dot(px, py + dy, 12, C.amber, a * dotsK);
        }
        const gx = E.inout3(seg(t, tLeaves - 0.05, tLeaves + 0.4));
        const xa = lerp(ch.X(17), ch.X(18), gx) - 18, xb = lerp(ch.X(21), ch.X(22), t < tJoins - 0.12 ? 0 : gx) + 18, by = ch.inner.y + ch.inner.h - 70;
        penStroke([[xa, by - 16], [xa, by], [xb, by], [xb, by - 16]], E.pen(seg(dotsK, 0, 0.6)), C.amber, 5, 41);
        text('Last 5 days', (xa + xb) / 2, by + 46, { f: FONT.sans(800), size: 40, color: C.amber, align: 'center', alpha: seg(dotsK, 0.4, 1) });
      }
      // average point pulse
      const pk = Math.exp(-Math.pow((t - tPrices6 - 0.45) / 0.25, 2)) + Math.exp(-Math.pow((t - tLeaves - 0.6) / 0.25, 2));
      if (pk > 0.02 && t < L(8)) { const i = t < tLeaves ? 21 : 22; dot(ch.X(i), ch.Y(MA[i]), 12 + 10 * pk, C.amber, 0.9); }
      // new day / oldest chips
      const nj = rise(t, tJoins - 0.12), oj = rise(t, tOldest7 - 0.12), chipOut = 1 - seg(t, L(8) - 0.1, L(8) + 0.2);
      if (nj.a * chipOut > 0) chip('+ New', ch.X(22), ch.Y(candles[22].h) - 60 + nj.dy, { f: FONT.sans(800), size: 40, align: 'center', alpha: nj.a * chipOut });
      if (oj.a * chipOut > 0) poly([[ch.X(17), ch.Y(candles[17].l) + 14], [ch.X(17), ch.Y(candles[17].l) + 70]], C.ink, 3, oj.a * chipOut * (1 - seg(t, tLeaves + 0.4, tLeaves + 0.7)));
      if (oj.a * chipOut > 0) chip('Oldest', ch.X(17), ch.Y(candles[17].l) + 108 + oj.dy, { f: FONT.sans(800), size: 40, align: 'center', bg: C.ink, alpha: oj.a * chipOut * (1 - seg(t, tLeaves + 0.4, tLeaves + 0.7)) });
      // line 8: calmer vs jumpy
      const lc = rise(t, tWiggles - 0.12), pc = rise(t, tPrice8 - 0.12);
      if (lc.a > 0) chip('Line: calmer', ch.X(N - 1) + 10, ch.Y(103.5) + lc.dy, { f: FONT.sans(800), size: 44, align: 'right', alpha: lc.a });
      if (pc.a > 0) chip('Price: jumpy', ch.X(11), ch.Y(candles[13].h) - 150 + pc.dy, { f: FONT.sans(800), size: 44, align: 'center', bg: C.ink, alpha: pc.a });
    } });
  cue(L(6) - 0.05, 'zip', { gain: 0.28 }); cue(tLast6 - 0.1, 'tock', { gain: 0.25 }); cue(tJoins - 0.1, 'pop', { gain: 0.28 }); cue(tLeaves - 0.05, 'slide', { dur: 0.5, gain: 0.2 }); cue(tWiggles - 0.1, 'tock', { gain: 0.25 });

  // ---------------------------------------------------------------- 4. IT RUNS LATE (lines 9-10): price turns first, the line turns later
  const { candles: c2 } = buildCandles({ start: 100, seed: 11, legs: [
    { to: 106, n: 5 }, { to: 104, n: 2 }, { to: 112, n: 5 }, { to: 110, n: 2 }, { to: 120, n: 5 }, { to: 117.5, n: 2 }, { to: 118.5, n: 1 }, { to: 108, n: 5 } ] });
  const N2 = c2.length, MA2 = movingAvg(c2.map((c) => c.c), 5);
  const topI = c2.reduce((b, c, i) => (c.c > c2[b].c ? i : b), 0);
  const maTop = MA2.reduce((b, v, i) => (v != null && (MA2[b] == null || v > MA2[b]) ? i : b), 4);
  const ch2 = makeChart(c2, BOX, { decimals: 0 }), vw2 = ch2.fit(0, N2 - 1, 0.16, { right: 2.4, hi: 125 });
  const ma2Pts = (f) => { const p = []; for (let i = 4; i < N2; i++) p.push([ch2.X(i), ch2.Y(MA2[i])]); return upTo(p, f - 4); };
  add({ id: 'late', at: L(9) - 0.05, note: 'cut; new hypothetical chart: price climbs, tops and turns down while candles keep forming; the average line keeps rising a few more days, then bends; circles "Price turns" (top close) and "Line turns" (line top) on "runs", bracket "Later" on "late"; line 10: left arrow "Where price has been" on "been", "Where it\'s going" struck through on "going"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('MADE OF OLD PRICES', t < L(10) ? 'So it runs late' : 'It looks back', 1, { maxW: 620 });
      const rev = lerp(topI + 1, N2, E.inout3(seg(t, L(9) + 0.1, tRuns - 0.1)));
      ch2.draw({ view: vw2, reveal: rev });
      text('1 candle = 1 day', BOX.x + BOX.w - 180, BOX.y + 52, { f: FONT.mono(600), size: 28, color: C.muted, align: 'right' });
      ctx.save(); ch2.clip(); poly(ma2Pts(Math.max(4, rev - 1)), C.amber, 9); ctx.restore();
      const out9 = 1 - seg(t, L(10) - 0.1, L(10) + 0.25);
      const k1 = seg(t, tRuns - 0.15, tRuns + 0.25), k2 = seg(t, tRuns + 0.1, tRuns + 0.5);
      const px = ch2.X(topI), py = ch2.Y(c2[topI].c), mx = ch2.X(maTop), my = ch2.Y(MA2[maTop]);
      if (k1 * out9 > 0) {
        ctx.save(); ctx.globalAlpha = out9; penCircle(px, py, 34, 34, E.pen(k1), C.ink, 5, 43); ctx.restore();
        text('Price turns', px - 20, ch2.Y(c2[topI].h) - 50, { f: FONT.sans(800), size: 40, align: 'right', alpha: seg(k1, 0.5, 1) * out9 });
      }
      if (k2 * out9 > 0) {
        ctx.save(); ctx.globalAlpha = out9; penCircle(mx, my, 32, 32, E.pen(k2), C.amber, 5, 47); ctx.restore();
        poly([[mx, my + 36], [mx, ch2.Y(104.5)]], C.amber, 3, seg(k2, 0.5, 1) * out9);
        text('Line turns', mx, ch2.Y(104.5) + 46, { f: FONT.sans(800), size: 40, color: C.amber, align: 'center', alpha: seg(k2, 0.5, 1) * out9 });
      }
      const k3 = seg(t, tLate - 0.12, tLate + 0.3);
      if (k3 * out9 > 0) {
        const y = ch2.Y(c2[topI].h) - 120;
        ctx.save(); ctx.globalAlpha = out9; penStroke([[px, y + 16], [px, y], [mx, y], [mx, y + 16]], E.pen(k3), C.amber, 5, 53); ctx.restore();
        text('Later', mx + 16, y + 14, { f: FONT.sans(800), size: 40, color: C.amber, alpha: seg(k3, 0.5, 1) * out9 });
      }
      // line 10: looks back, not ahead
      const bk = seg(t, tBeen - 0.2, tBeen + 0.3);
      if (bk > 0) {
        const y = ch2.inner.y + ch2.inner.h - 30, xa = ch2.X(N2 - 1), xb = ch2.X(N2 - 14);
        penStroke([[xa, y], [xb, y]], E.pen(bk), C.amber, 7, 59); arrowHead(xb, y, Math.PI, seg(bk, 0.8, 1), C.amber);
        text('Where price has been', (xa + xb) / 2, y - 26, { f: FONT.sans(800), size: 42, color: C.amber, align: 'center', alpha: seg(bk, 0.5, 1) });
      }
      const gk = rise(t, tNot - 0.12), sk = seg(t, tGoing - 0.05, tGoing + 0.3);
      if (gk.a > 0) {
        const xr = ch2.inner.x + ch2.inner.w - 30, y = ch2.Y(123);
        text('Where it\u2019s going', xr, y + gk.dy, { f: FONT.sans(800), size: 42, color: C.muted, align: 'right', alpha: gk.a });
        const w = measure('Where it\u2019s going', FONT.sans(800), 42);
        if (sk > 0) penStroke([[xr - w - 8, y - 14], [xr + 6, y - 14]], E.pen(sk), C.amber, 7, 61);
      }
    } });
  cue(tRuns - 0.1, 'pop', { gain: 0.25 }); cue(tLate - 0.1, 'slide', { dur: 0.4, gain: 0.2 }); cue(tBeen - 0.15, 'slide', { dur: 0.45, gain: 0.2 }); cue(tGoing - 0.05, 'tock', { gain: 0.28 });

  // ---------------------------------------------------------------- 5. QUESTION (line 11): back to the notebook; price just turned, its line has not
  const QB = { x: 50, y: 430, w: 980, h: 900 };
  const qv = []; for (let i = 0; i < 38; i++) qv.push(i < 35 ? 100 + i * 0.55 + 2.6 * Math.sin(i * 1.3) + (rnd(i + 40) - 0.5) * 2.4 : 100 + 34 * 0.55 - (i - 34) * 2.4);
  const qs = notebookSeries(QB, qv, 7, { l: 90, r: 230, top: 190, bot: 150 });
  add({ id: 'question', at: L(11) - 0.05, trans: 'fade', note: 'fade -> the notebook again (loops to the hook): jumpy price that just turned down at the right, its smooth line still rising; "Price?" chip on "price", "Line?" chip on "line"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('YOUR TURN', 'Which turns first?', 1, { maxW: 620 });
      notebook(QB);
      poly(qs.price, C.ink, 6); poly(qs.ma.filter(Boolean), C.amber, 13);
      const tip = qs.price[qs.price.length - 1]; pencil(tip[0], tip[1], -0.75, 1);
      const a = rise(t, tPrice11 - 0.15), b = rise(t, tLine11 - 0.15);
      if (a.a > 0) chip('Price?', tip[0] - 40, tip[1] + 110 + a.dy, { f: FONT.serif(900), size: 64, align: 'center', bg: C.ink, alpha: a.a });
      const me = qs.ma[qs.ma.length - 1];
      if (b.a > 0) poly([[me[0] - 16, me[1] - 6], [me[0] - 270, me[1] - 90]], C.amber, 4, b.a);
      if (b.a > 0) chip('Line?', me[0] - 360, me[1] - 110 + b.dy, { f: FONT.serif(900), size: 64, align: 'center', alpha: b.a });
    } });
  cue(tPrice11 - 0.1, 'pop', { gain: 0.28 }); cue(tLine11 - 0.1, 'pop', { gain: 0.28 });

  // ---------------------------------------------------------------- presenter: enters after the hook, glances at the charts
  const bubble = [
    { t: L(1) + 0.1, ...BUB, enter: true },
    { t: L(6) + 0.5, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(11) + 0.2, ...BUB, look: 'cam', dur: 0.3 },
  ];
  return { shots, cues, bubble };
}
