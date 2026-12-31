// tt-0037 "What's that bar with a dot under a stock price?" (the 52-week high and low)
// Main device: THE DOT ON A BAR. One ink dot with an amber ring rides a bar whose ends are the year's lowest and highest.
// The weather numbers, the made-up companies, their prices and every chart are a hypothetical example.
import { ctx, C, FONT, lerp, clamp, seg, E, rr, TAU, fillAll, text, chip, penStroke, penCircle, rise } from './core/lib.js';
import { L, lineWords } from './core/timing.js';
import { buildCandles, makeChart } from './core/chart.js';
import { BUB, BUB_CENTER, header, hookHeadline, stamp } from './core/scene.js';

// ---------------------------------------------------------------- drawing helpers
const PAPER = '#E9E1CF';
function disc(x, y, r, color, alpha = 1) { if (alpha <= 0 || r <= 0) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore(); }
function ring(x, y, r, color, w, alpha = 1, dash = null) { if (alpha <= 0 || r <= 0) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.strokeStyle = color; ctx.lineWidth = w; if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); ctx.restore(); }
/** the dot: ink fill, amber ring (the same dot in every scene) */
function dot(x, y, r = 24, alpha = 1, pulse = 0) {
  if (alpha <= 0) return;
  if (pulse > 0 && pulse < 1) ring(x, y, r + 10 + pulse * 26, C.amber, 4, alpha * (1 - pulse) * 0.8);
  disc(x, y, r + 7, C.desk, alpha); disc(x, y, r, C.ink, alpha); ring(x, y, r, C.amber, 7, alpha);
}
/** a bar track from x0 to x1 (drawn on with k), thickness th */
function track(x0, x1, y, th, k = 1, alpha = 1) {
  if (k <= 0 || alpha <= 0) return; const xe = lerp(x0 + th, x1, E.out3(clamp(k)));
  ctx.save(); ctx.globalAlpha *= alpha; rr(x0, y - th / 2, xe - x0, th, th / 2); ctx.fillStyle = C.panelEdge; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = C.faint; ctx.stroke(); ctx.restore();
  ctx.save(); ctx.globalAlpha *= alpha * clamp(k * 3); ctx.fillStyle = C.muted; ctx.fillRect(x0 - 2, y - th, 4, th * 2); ctx.restore();
  if (k >= 0.98) { ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = C.muted; ctx.fillRect(x1 - 2, y - th, 4, th * 2); ctx.restore(); }
}
/** a thermometer on its side: bulb at x0 (cold end), mercury filled to x merc */
function thermo(x0, x1, y, th, bulbR, merc, mercA = 1, alpha = 1) {
  ctx.save(); ctx.globalAlpha *= alpha;
  ctx.strokeStyle = C.faint; ctx.lineWidth = 8;
  ctx.beginPath(); if (bulbR > 1) { ctx.arc(x0, y, bulbR, 0, TAU); ctx.stroke(); }
  rr(x0, y - th / 2, x1 - x0, th, th / 2); ctx.stroke();
  ctx.fillStyle = C.panel; if (bulbR > 1) { ctx.beginPath(); ctx.arc(x0, y, bulbR, 0, TAU); ctx.fill(); } rr(x0, y - th / 2, x1 - x0, th, th / 2); ctx.fill();
  if (mercA > 0) {
    ctx.globalAlpha *= mercA; ctx.fillStyle = C.amber; const ih = Math.max(6, th - 26);
    if (bulbR > 14) { ctx.beginPath(); ctx.arc(x0, y, bulbR - 14, 0, TAU); ctx.fill(); }
    rr(x0, y - ih / 2, Math.max(ih, merc - x0), ih, ih / 2); ctx.fill();
  }
  ctx.restore();
}
function snowflake(x, y, r, color, alpha = 1) {
  if (alpha <= 0) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); ctx.strokeStyle = color; ctx.lineWidth = r * 0.12; ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r); ctx.moveTo(0, -r * 0.6); ctx.lineTo(-r * 0.25, -r * 0.82); ctx.moveTo(0, -r * 0.6); ctx.lineTo(r * 0.25, -r * 0.82); ctx.stroke(); }
  ctx.restore();
}
function sun(x, y, r, color, alpha = 1, t = 0) {
  if (alpha <= 0) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); ctx.rotate(t * 0.4);
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(0, 0, r * 0.52, 0, TAU); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = r * 0.12; ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) { ctx.rotate(Math.PI / 4); ctx.beginPath(); ctx.moveTo(0, -r * 0.7); ctx.lineTo(0, -r); ctx.stroke(); }
  ctx.restore();
}
/** a "no" strike across a chip from x0 to x1 */
function strike(x0, x1, y, k) { if (k > 0) penStroke([[x0 - 10, y + 14], [x1 + 10, y - 14]], E.pen(clamp(k)), C.amber, 8, 21); }
/** two short dotted "maybe" paths from a dot: one up, one down, each ending in "?" */
function maybePaths(x, y, k, dx = 110) {
  if (k <= 0) return;
  ctx.save(); ctx.setLineDash([3, 13]);
  const sx = Math.sign(dx);
  penStroke([[x + 30 * sx, y - 10], [x + dx * 0.6, y - 40], [x + dx, y - 85]], E.pen(seg(k, 0, 0.7)), C.bull, 7, 31);
  penStroke([[x + 30 * sx, y + 10], [x + dx * 0.6, y + 40], [x + dx, y + 85]], E.pen(seg(k, 0, 0.7)), C.bear, 7, 33);
  ctx.restore();
  const a = E.out3(seg(k, 0.5, 1));
  text('?', x + dx + 30 * sx, y - 70, { f: FONT.serif(900, true), size: 60, color: C.ink, align: 'center', alpha: a });
  text('?', x + dx + 30 * sx, y + 118, { f: FONT.serif(900, true), size: 60, color: C.ink, align: 'center', alpha: a });
}

export function buildShots() {
  const shots = [], cues = [], add = (s) => shots.push(s), cue = (t, type, o = {}) => cues.push({ t, type, ...o });
  const W_ = (w, i, n = 0) => { const hits = lineWords(i).filter((x) => String(x.w).toLowerCase().replace(/[^a-z']/g, '') === w); if (!hits[n]) throw new Error(`exact word ${w} not in line ${i}`); return hits[n].s; };

  // ---------------------------------------------------------------- timing (all on the accepted take)
  const tBar0 = W_('bar', 0), tDot0 = W_('dot', 0), tPrice0 = W_('price', 0);
  const tCold1 = W_('coldest', 1), tHot1 = W_('hottest', 1);
  const tToday2 = W_('today', 2), tBetw2 = W_('between', 2);
  const tFifty3 = W_('fiftytwo', 3), tLow3 = W_('low', 3), tHigh3 = W_('high', 3);
  const tFifty4 = W_('fiftytwo', 4), tOne4 = W_('one', 4);
  const tLow5 = W_('lowest', 5), tHigh5 = W_('highest', 5), tDot5 = W_('dot', 5), tToday5 = W_('today', 5);
  const tDot6 = W_('dot', 6), tTop6 = W_('top', 6), tGood6 = W_('good', 6), tBad6 = W_('bad', 6);
  const tNei7 = W_('neither', 7), tMap7 = W_('map', 7), tPast7 = W_('past', 7), tFut7 = W_('future', 7);
  const tTop8 = W_('top', 8), tMean8 = W_('mean', 8), tPric8 = W_('pricey', 8);
  const tNear9 = W_('near', 9), tBot9 = W_('bottom', 9), tMean9 = W_('mean', 9), tDeal9 = W_('deal', 9);
  const tGood10 = W_('good', 10), tBad10 = W_('bad', 10), tDid10 = W_('did', 10);

  // the made-up year: low $40, high $90, today $82
  const LO = 40, HI = 90, NOW = 82, POS = (NOW - LO) / (HI - LO);

  // ---------------------------------------------------------------- 1. HOOK (line 0): a bare price, then its year bar draws in under it
  const HX0 = 170, HX1 = 910, HY = 1010, HP = (p) => lerp(HX0 + 20, HX1 - 20, p);
  add({ id: 'hook', at: 0, noBubble: true, note: 'frame 0: headline "What\'s that bar / with a dot?"; quote card "Made-up Co." with a big "$82.00"; the bar draws in under the price and the dot rolls along it from frame 0, settling near the top; "$40" / "$90" end labels; pen underline under the bar on "bar"; pen circle round the dot on "dot"; "Price of one share" on "price"',
    draw(lt, d, t) {
      fillAll(C.desk);
      hookHeadline("What's that bar", 'with a dot?', { y: 270, size: 104 });
      ctx.fillStyle = '#14171A'; rr(70, 560, 940, 640, 30); ctx.fill(); ctx.strokeStyle = C.panelEdge; ctx.lineWidth = 3; ctx.stroke();
      text('Made-up Co.', 540, 650, { f: FONT.sans(800), size: 50, color: C.muted, align: 'center' });
      text('$82.00', 540, 850, { f: FONT.mono(700), size: 190, color: C.ink, align: 'center' });
      const pa = rise(t, tPrice0 - 0.15); if (pa.a > 0) text('Price of one share', 540, 925 - pa.dy, { f: FONT.mono(600), size: 44, color: C.muted, align: 'center', alpha: pa.a });
      track(HX0, HX1, HY, 30, seg(t, 0, 0.8));
      const rk = seg(t, 0.05, 1.7), p = lerp(0, POS, E.out3(rk)) + Math.sin(rk * Math.PI * 2.2) * 0.09 * (1 - rk);
      dot(HP(clamp(p)), HY, 26, clamp(t * 6 + 0.4));
      const ea = rise(t, 0.55); if (ea.a > 0) { text('$40', HX0, HY + 80 - ea.dy, { f: FONT.mono(700), size: 44, color: C.muted, align: 'center', alpha: ea.a }); text('$90', HX1, HY + 80 - ea.dy, { f: FONT.mono(700), size: 44, color: C.muted, align: 'center', alpha: ea.a }); }
      if (t > tBar0 - 0.15) penStroke([[HX0 + 40, HY + 34], [540, HY + 40], [HX1 - 40, HY + 33]], E.pen(seg(t, tBar0 - 0.15, tBar0 + 0.4)), C.amber, 7, 5);
      if (t > tDot0 - 0.15) penCircle(HP(POS), HY, 62, 56, E.pen(seg(t, tDot0 - 0.15, tDot0 + 0.4)), C.amber, 7, 9);
    } });
  cue(0.02, 'slide', { dur: 0.8, gain: 0.06 }); cue(tBar0 - 0.1, 'slide', { dur: 0.5, gain: 0.07 }); cue(tDot0 - 0.1, 'tock', { gain: 0.12 });

  // ---------------------------------------------------------------- 2. WEATHER (lines 1-2): a thermometer year, today in between
  const TY = 900, TB = 190, TE = 910, TX = (deg) => lerp(270, 880, (deg - 20) / 70);
  const mercAt = (t) => {   // temperature over the shot: mid -> coldest -> hottest -> today
    let v = 55;
    v = lerp(v, 20, E.inout3(seg(t, tCold1 - 0.35, tCold1 + 0.25)));
    v = lerp(v, 90, E.inout3(seg(t, tHot1 - 0.35, tHot1 + 0.25)));
    v = lerp(v, 80, E.inout3(seg(t, tToday2 - 0.4, tToday2 + 0.3)));
    return v;
  };
  add({ id: 'weather', at: L(1) - 0.05, note: 'cut; header "A YEAR OF WEATHER / Coldest and hottest"; a thermometer on its side (amber mercury); on "coldest" the mercury drops to 20 with a cool snowflake + "Coldest day" "20°F"; on "hottest" it climbs to 90 with an amber sun + "Hottest day" "90°F"; line 2: mercury settles at 80, the dot lands on it with "Today 80°F"; pen bracket end to end on "between"; "Example numbers"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('A YEAR OF WEATHER', 'Coldest and hottest', 1, { maxW: 600 });
      const ta = rise(t, L(1) - 0.05, 0.3);
      thermo(TB, TE, TY + ta.dy, 64, 64, TX(mercAt(t)), 1, ta.a);
      for (let g = 20; g <= 90; g += 10) { ctx.save(); ctx.globalAlpha = 0.6 * ta.a; ctx.fillStyle = C.muted; ctx.fillRect(TX(g) - 2, TY + 42, 4, g === 20 || g === 90 ? 22 : 14); ctx.restore(); }
      const ca = rise(t, tCold1 - 0.2), ha = rise(t, tHot1 - 0.2);
      if (ca.a > 0) { snowflake(TX(20), 705 - ca.dy, 46, C.cool, ca.a); text('Coldest day', 110, 610 - ca.dy, { f: FONT.sans(800), size: 46, color: C.cool, alpha: ca.a }); text('20°F', TX(20), 836 - ca.dy, { f: FONT.mono(700), size: 44, color: C.cool, align: 'center', alpha: ca.a }); }
      if (ha.a > 0) { sun(TX(90), 705 - ha.dy, 52, C.amber, ha.a, t); text('Hottest day', 970, 610 - ha.dy, { f: FONT.sans(800), size: 46, color: C.amber, align: 'right', alpha: ha.a }); text('90°F', TX(90), 836 - ha.dy, { f: FONT.mono(700), size: 44, color: C.amber, align: 'center', alpha: ha.a }); }
      const da = rise(t, tToday2 - 0.15);
      if (da.a > 0) { dot(TX(80), TY, 26, da.a, seg(t, tToday2, tToday2 + 0.6)); text('Today 80°F', TX(80), TY + 120 - da.dy, { f: FONT.sans(800), size: 46, align: 'center', alpha: da.a }); }
      if (t > tBetw2 - 0.3) penStroke([[TX(20), 1060], [TX(20), 1090], [TX(90), 1090], [TX(90), 1060]], E.pen(seg(t, tBetw2 - 0.3, tBetw2 + 0.35)), C.amber, 6, 13);
      const na = rise(t, tBetw2); if (na.a > 0) text('Example numbers', 540, 1180 + na.dy, { f: FONT.sans(700), size: 44, color: C.muted, align: 'center', alpha: na.a });
    } });
  cue(L(1), 'slide', { dur: 0.4, gain: 0.07 }); cue(tCold1 - 0.15, 'tock', { gain: 0.1 }); cue(tHot1 - 0.15, 'tock', { gain: 0.1 }); cue(tToday2 - 0.1, 'pop', { gain: 0.14 }); cue(tBetw2 - 0.25, 'slide', { dur: 0.5, gain: 0.06 });

  // ---------------------------------------------------------------- 3. THE STOCK'S BAR (lines 3-4): the thermometer flattens into the 52-week bar
  const BX0 = 150, BX1 = 930, BY = 850, BP = (p) => lerp(BX0 + 20, BX1 - 20, p);
  add({ id: 'bar', at: L(3) - 0.05, note: 'carry: the thermometer flattens into the bar (bulb shrinks, mercury fades, ends slide out), the dot moves onto the bar; header "A STOCK\'S BAR / Works the same"; "Last 52 weeks" on "fifty-two"; "52-week low" + "$40" on "low", "52-week high" + "$90" on "high"; line 4: 52 week ticks pop along under the bar, "52 weeks" on "fifty-two", "= 1 year" on "one year"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header("A STOCK'S BAR", 'Works the same', 1, { maxW: 600 });
      const m = E.cam(seg(t, L(3) - 0.05, L(3) + 0.8));
      const y = lerp(TY, BY, m), x0 = lerp(TB, BX0, m), x1 = lerp(TE, BX1, m);
      if (m < 1) thermo(x0, x1, y, lerp(64, 30, m), lerp(64, 0, m), TX(80), 1 - m, 1 - seg(m, 0.85, 1));
      if (m > 0.85) track(BX0, BX1, BY, 30, 1, seg(m, 0.85, 1));
      snowflake(TX(20), 705, 46, C.cool, 1 - seg(m, 0, 0.4)); sun(TX(90), 705, 52, C.amber, 1 - seg(m, 0, 0.4), t);
      dot(lerp(TX(80), BP(POS), m), y, 26);
      const fa = rise(t, tFifty3 - 0.15), fo = 1 - seg(t, tLow3 - 0.4, tLow3 - 0.2);
      if (fa.a > 0 && fo > 0) text('Last 52 weeks', 540, 700 - fa.dy, { f: FONT.mono(700), size: 44, color: C.muted, align: 'center', alpha: fa.a * fo });
      const la = rise(t, tLow3 - 0.15), ha = rise(t, tHigh3 - 0.15);
      if (la.a > 0) { chip('52-week low', BX0, 740 - la.dy, { f: FONT.sans(800), size: 42, alpha: la.a }); text('$40', BX0 + 4, 960 - la.dy, { f: FONT.mono(700), size: 64, alpha: la.a }); }
      if (ha.a > 0) { chip('52-week high', BX1, 740 - ha.dy, { f: FONT.sans(800), size: 42, align: 'right', alpha: ha.a }); text('$90', BX1 - 4, 960 - ha.dy, { f: FONT.mono(700), size: 64, align: 'right', alpha: ha.a }); }
      for (let i = 0; i < 52; i++) {
        const k = E.out3(seg(t, tFifty4 - 0.15 + i * 0.016, tFifty4 + 0.05 + i * 0.016)); if (k <= 0) continue;
        const x = lerp(BX0 + 8, BX1 - 8, i / 51);
        ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = i % 13 === 0 || i === 51 ? C.amber : C.muted; ctx.fillRect(x - 3, 1010 + (1 - k) * 16, 6, i % 13 === 0 || i === 51 ? 44 : 30); ctx.restore();
      }
      const wa = rise(t, tFifty4 - 0.1), ya = rise(t, tOne4 - 0.15);
      if (wa.a > 0) text('52 weeks', 520, 1170 + wa.dy, { f: FONT.serif(900), size: 84, align: 'right', alpha: wa.a });
      if (ya.a > 0) text('= 1 year', 560, 1170 + ya.dy, { f: FONT.serif(900, true), size: 84, color: C.amber, alpha: ya.a });
    } });
  cue(L(3), 'slide', { dur: 0.7, gain: 0.07 }); cue(tLow3 - 0.1, 'tock', { gain: 0.11 }); cue(tHigh3 - 0.1, 'tock', { gain: 0.11 });
  cue(tFifty4 - 0.1, 'slide', { dur: 0.9, gain: 0.05 }); cue(tOne4 - 0.1, 'pop', { gain: 0.14 });

  // ---------------------------------------------------------------- 4. ONE YEAR ON A CHART (line 5): lowest, highest, and the dot is today
  const built = buildCandles({ start: 62, seed: 37, legs: [{ to: 40, n: 14, counter: 0.25 }, { to: 71, n: 12, counter: 0.3 }, { to: 60, n: 5, counter: 0.3 }, { to: 90, n: 11, counter: 0.3 }, { to: 78, n: 6, counter: 0.3 }, { to: 83, n: 4, counter: 0.2 }] });
  const CC = built.candles.map((c) => ({ ...c }));
  for (const c of CC) { c.o = clamp(c.o, LO, HI); c.c = clamp(c.c, LO, HI); c.l = Math.min(Math.max(LO, c.l), c.o, c.c); c.h = Math.max(Math.min(HI, c.h), c.o, c.c); }
  const N = CC.length, lastC = CC[N - 1]; lastC.c = NOW; lastC.h = Math.min(HI, Math.max(lastC.h, NOW + 0.6)); lastC.l = Math.min(lastC.l, lastC.o, NOW);
  if (Math.min(...CC.map((c) => c.l)) !== LO || Math.max(...CC.map((c) => c.h)) !== HI || N !== 52) throw new Error('year chart must span exactly 40..90 in 52 weeks: ' + N + ' ' + Math.min(...CC.map((c) => c.l)) + ' ' + Math.max(...CC.map((c) => c.h)));
  const BOXC = { x: 50, y: 420, w: 980, h: 680 }, chC = makeChart(CC, BOXC, { decimals: 0 }), VC = chC.fit(0, N - 1, 0.1, { lo: 36, hi: 99, right: 2 });
  const UX0 = 170, UX1 = 910, UY = 1215, UP = (p) => lerp(UX0 + 20, UX1 - 20, p);
  add({ id: 'year', at: L(5) - 0.05, note: 'cut; header "ONE YEAR / Lowest, highest, today"; hypothetical chart "Made-up Co. · weekly" of 52 weekly candles 62 -> 40 -> 71 -> 60 -> 90 -> 78 -> 82 forming fast (tag); amber level "Lowest $40" on "lowest", "Highest $90" on "highest"; the dot on the last candle on "dot"; the bar under the chart: "$40" / "$90" ends with the levels, its dot on "dot", chip "Today $82" on "today"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('ONE YEAR', 'Lowest, highest, today', 1, { maxW: 600 });
      chC.draw({ view: VC, reveal: lerp(1, N, E.inout3(seg(t, L(5) - 0.05, L(5) + 1.0))) });
      text('Made-up Co. · weekly', BOXC.x + 34, BOXC.y + 104, { f: FONT.sans(800), size: 44, color: C.amber });
      chC.level(LO, seg(t, tLow5 - 0.15, tLow5 + 0.45), { label: 'Lowest  $40' });
      chC.level(HI, seg(t, tHigh5 - 0.15, tHigh5 + 0.45), { label: 'Highest  $90', labelAt: 'start' });
      const da = rise(t, tDot5 - 0.12);
      if (da.a > 0) dot(chC.X(N - 1), chC.Y(NOW), 18, da.a, seg(t, tDot5, tDot5 + 0.6));
      track(UX0, UX1, UY, 26, 1, rise(t, L(5) + 0.2).a);
      const l1 = rise(t, tLow5 - 0.1), l2 = rise(t, tHigh5 - 0.1);
      if (l1.a > 0) text('$40', UX0, UY + 74 - l1.dy, { f: FONT.mono(700), size: 42, color: C.amber, align: 'center', alpha: l1.a });
      if (l2.a > 0) text('$90', UX1, UY + 74 - l2.dy, { f: FONT.mono(700), size: 42, color: C.amber, align: 'center', alpha: l2.a });
      if (da.a > 0) dot(UP(POS), UY, 22, da.a, seg(t, tDot5, tDot5 + 0.6));
      const ta = rise(t, tToday5 - 0.15); if (ta.a > 0) chip('Today  $82', UP(POS), UY - 70 - ta.dy, { f: FONT.sans(800), size: 44, align: 'center', bg: PAPER, fg: C.desk, alpha: ta.a });
    } });
  cue(L(5), 'slide', { dur: 1.0, gain: 0.05 }); cue(tLow5 - 0.1, 'tock', { gain: 0.1 }); cue(tHigh5 - 0.1, 'tock', { gain: 0.1 }); cue(tDot5 - 0.08, 'pop', { gain: 0.15 });

  // ---------------------------------------------------------------- 5. QUICK GUESS (line 6): near the top: good sign, or bad?
  const GX0 = 150, GX1 = 930, GY = 860, GP = (p) => lerp(GX0 + 24, GX1 - 24, p);
  add({ id: 'guess', at: L(6) - 0.05, note: 'cut; header "QUICK GUESS / Good sign, or bad?"; a big bar with "$40" / "$90" ends; the dot near the top pulses on "dot", "Near the top" with a pen arrow on "top"; chips "Good sign?" / "Bad sign?" on their words (neutral colours), the highlight swaps through the pause while a countdown ring fills round the dot',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('QUICK GUESS', 'Good sign, or bad?', 1, { maxW: 600 });
      track(GX0, GX1, GY, 40, 1);
      text('$40', GX0, GY + 90, { f: FONT.mono(700), size: 50, color: C.muted, align: 'center' });
      text('$90', GX1, GY + 90, { f: FONT.mono(700), size: 50, color: C.muted, align: 'center' });
      const gx = GP(POS);
      dot(gx, GY, 32, 1, seg(t, tDot6 - 0.05, tDot6 + 0.6));
      const ra = seg(t, tBad6 + 0.1, Math.max(tBad6 + 0.2, L(7) - 0.1));
      if (ra > 0) { ctx.save(); ctx.strokeStyle = C.amber; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(gx, GY, 60, -Math.PI / 2, -Math.PI / 2 + TAU * ra); ctx.stroke(); ctx.restore(); }
      const na = rise(t, tTop6 - 0.15);
      if (na.a > 0) { text('Near the top', gx - 40, 690 - na.dy, { f: FONT.sans(800), size: 46, color: C.amber, align: 'right', alpha: na.a }); penStroke([[gx - 30, 712], [gx - 12, 760], [gx - 4, 800]], E.pen(seg(t, tTop6 - 0.1, tTop6 + 0.3)), C.amber, 6, 17); }
      const g = rise(t, tGood6 - 0.15), b = rise(t, tBad6 - 0.15);
      const sw = t > tBad6 + 0.15 ? Math.floor((t - tBad6 - 0.15) / 0.22) % 2 : -1;
      if (g.a > 0) chip('Good sign?', 300, 1110 + g.dy, { f: FONT.sans(900), size: 58, align: 'center', alpha: g.a, bg: sw === 0 ? C.amber : C.panelEdge, fg: sw === 0 ? C.desk : C.ink, pad: 28 });
      if (b.a > 0) chip('Bad sign?', 790, 1110 + b.dy, { f: FONT.sans(900), size: 58, align: 'center', alpha: b.a, bg: sw === 1 ? C.amber : C.panelEdge, fg: sw === 1 ? C.desk : C.ink, pad: 28 });
    } });
  cue(L(6), 'slide', { dur: 0.4, gain: 0.07 }); cue(tDot6 - 0.05, 'pop', { gain: 0.12 }); cue(tGood6 - 0.1, 'tock', { gain: 0.1 }); cue(tBad6 - 0.1, 'tock', { gain: 0.1 });
  for (let k = 0; k < 3; k++) cue(tBad6 + 0.15 + k * 0.22, 'tock', { gain: 0.05 });

  // ---------------------------------------------------------------- 6. NEITHER (line 7): the bar is a map of the past, not the future
  const BOXN = { x: 50, y: 680, w: 980, h: 620 }, chN = makeChart(CC, BOXN, { decimals: 0 }), VN = chN.fit(0, N - 1, 0.1, { lo: 36, hi: 94, right: 22 });
  add({ id: 'neither', at: L(7) - 0.05, trans: 'wipe', note: 'wipe (the one wipe); the one stamp "Neither!" on "neither"; header "THE BAR IS / A map of the past" on "map"; the same year chart with an empty dashed cool "Future" area to the right and a big "?" on "future"; "Past" over the candles on "past" (tag)',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('THE BAR IS', 'A map of the past', rise(t, tMap7 - 0.2).a, { maxW: 600 });
      chN.draw({ view: VN, reveal: N });
      const pa = rise(t, tPast7 - 0.15);
      if (pa.a > 0) { text('Past', BOXN.x + 34, BOXN.y + 115 - pa.dy, { f: FONT.sans(800), size: 48, color: C.ink, alpha: pa.a }); penStroke([[BOXN.x + 34, BOXN.y + 132], [BOXN.x + 140, BOXN.y + 132]], E.pen(seg(t, tPast7 - 0.1, tPast7 + 0.3)), C.amber, 5, 23); }
      dot(chN.X(N - 1), chN.Y(NOW), 16, 1);
      const fk = seg(t, tFut7 - 0.2, tFut7 + 0.4);
      if (fk > 0) {
        const fx0 = chN.X(N - 0.2), fx1 = chN.inner.x + chN.inner.w, fy0 = chN.inner.y + 10, fy1 = chN.inner.y + chN.inner.h - 10;
        ctx.save(); ctx.globalAlpha = E.out3(fk); ctx.fillStyle = C.coolDim; ctx.fillRect(fx0, fy0, fx1 - fx0, fy1 - fy0);
        ctx.setLineDash([14, 10]); ctx.strokeStyle = C.cool; ctx.lineWidth = 4; ctx.strokeRect(fx0, fy0, fx1 - fx0, fy1 - fy0); ctx.restore();
        text('Future', (fx0 + fx1) / 2, fy0 + 62, { f: FONT.sans(800), size: 44, color: C.cool, align: 'center', alpha: E.out3(fk) });
        text('?', (fx0 + fx1) / 2, (fy0 + fy1) / 2 + 70, { f: FONT.serif(900, true), size: 190, color: C.cool, align: 'center', alpha: E.out3(seg(fk, 0.3, 1)) });
      }
      stamp('Neither!', tNei7 - 0.08, t, { x: 520, y: 560, size: 92 });
    } });
  cue(L(7) - 0.05, 'zip', { gain: 0.08 }); cue(tNei7 - 0.03, 'thud', { gain: 0.26 }); cue(tPast7 - 0.1, 'tock', { gain: 0.1 }); cue(tFut7 - 0.15, 'slide', { dur: 0.6, gain: 0.07 });

  // ---------------------------------------------------------------- 7. TOP OR BOTTOM (lines 8-9): not "too pricey", not "a good deal"
  const RX0 = 150, RX1 = 930, RP = (p) => lerp(RX0 + 20, RX1 - 20, p), AY = 660, BYB = 1070, POS2 = (12 - 10) / (30 - 10);
  add({ id: 'twodots', at: L(8) - 0.05, note: 'cut; header "TOP OR BOTTOM / Says nothing about next"; row A "Made-up Co." bar $40-$90 with the dot near the top; chip "Too pricey?" on "top", amber strike on "mean", dotted up/down "?" paths on "pricey"; row B (on "near") "Other Co." bar $10-$30 with the dot near the bottom; chip "Good deal?" on "bottom", strike on "mean", paths on "deal"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('TOP OR BOTTOM', 'Says nothing about next', 1, { maxW: 600 });
      text('Made-up Co.', RX0, AY - 70, { f: FONT.sans(800), size: 44, color: C.muted });
      track(RX0, RX1, AY, 26, 1);
      text('$40', RX0, AY + 70, { f: FONT.mono(700), size: 44, color: C.muted, align: 'center' }); text('$90', RX1, AY + 70, { f: FONT.mono(700), size: 44, color: C.muted, align: 'center' });
      dot(RP(POS), AY, 24, 1);
      const ca = rise(t, tTop8 - 0.15);
      if (ca.a > 0) { const c = chip('Too pricey?', RX1, AY + 210 + ca.dy, { f: FONT.sans(900), size: 54, align: 'right', alpha: ca.a, bg: C.panelEdge, fg: C.ink, pad: 26 }); strike(c.x0, c.x0 + c.w, AY + 210, seg(t, tMean8 - 0.1, tMean8 + 0.35)); }
      maybePaths(RP(POS), AY, seg(t, tPric8 - 0.1, tPric8 + 0.6), -90);
      const ba = rise(t, tNear9 - 0.15, 0.3);
      if (ba.a > 0) {
        ctx.save(); ctx.globalAlpha = ba.a;
        text('Other Co.', RX1, BYB - 70 + ba.dy, { f: FONT.sans(800), size: 44, color: C.muted, align: 'right' });
        track(RX0, RX1, BYB + ba.dy, 26, 1);
        text('$10', RX0, BYB + 70 + ba.dy, { f: FONT.mono(700), size: 44, color: C.muted, align: 'center' }); text('$30', RX1, BYB + 70 + ba.dy, { f: FONT.mono(700), size: 44, color: C.muted, align: 'center' });
        dot(RP(POS2), BYB + ba.dy, 24, 1);
        ctx.restore();
      }
      const da = rise(t, tBot9 - 0.15);
      if (da.a > 0) { const c = chip('Good deal?', 470, BYB + 190 + da.dy, { f: FONT.sans(900), size: 54, align: 'left', alpha: da.a, bg: C.panelEdge, fg: C.ink, pad: 26 }); strike(c.x0, c.x0 + c.w, BYB + 190, seg(t, tMean9 - 0.1, tMean9 + 0.35)); }
      maybePaths(RP(POS2), BYB, seg(t, tDeal9 - 0.15, tDeal9 + 0.55), 90);
    } });
  cue(L(8), 'slide', { dur: 0.4, gain: 0.07 }); cue(tTop8 - 0.1, 'tock', { gain: 0.1 }); cue(tMean8 - 0.05, 'slide', { dur: 0.35, gain: 0.08 }); cue(tPric8 - 0.05, 'pop', { gain: 0.1 });
  cue(tNear9 - 0.1, 'slide', { dur: 0.3, gain: 0.06 }); cue(tBot9 - 0.1, 'tock', { gain: 0.1 }); cue(tMean9 - 0.05, 'slide', { dur: 0.35, gain: 0.08 }); cue(tDeal9 - 0.1, 'pop', { gain: 0.1 });

  // ---------------------------------------------------------------- 8. QUESTION (line 10): did you guess good, or bad?
  add({ id: 'question', at: L(10) - 0.05, trans: 'fade', note: 'fade (the one fade); teacher steps forward (centred); the bar with the dot near the top; chips "Good" / "Bad" on their words; big amber "?"',
    draw(lt, d, t) {
      fillAll(C.desk);
      track(RX0, RX1, 960, 26, 1);
      text('$40', RX0, 1030, { f: FONT.mono(700), size: 44, color: C.muted, align: 'center' }); text('$90', RX1, 1030, { f: FONT.mono(700), size: 44, color: C.muted, align: 'center' });
      dot(RP(POS), 960, 24, 1);
      const g = rise(t, tGood10 - 0.15, 0.3), b = rise(t, tBad10 - 0.15, 0.3), q = rise(t, tDid10 + 0.05, 0.3);
      chip('Good', 250, 1190 + g.dy, { f: FONT.sans(900), size: 64, align: 'center', alpha: g.a, bg: C.panelEdge, fg: C.ink, pad: 30 });
      chip('Bad', 830, 1190 + b.dy, { f: FONT.sans(900), size: 64, align: 'center', alpha: b.a, bg: C.panelEdge, fg: C.ink, pad: 30 });
      if (q.a > 0) text('?', 540, 1250 - q.dy, { f: FONT.serif(900, true), size: 170, color: C.amber, align: 'center', alpha: q.a });
    } });
  cue(tGood10 - 0.1, 'tock', { gain: 0.1 }); cue(tBad10 - 0.1, 'pop', { gain: 0.14 });

  // ---------------------------------------------------------------- presenter: enters after the hook, glances at the scene, steps forward for the question
  const bubble = [
    { t: L(1) + 0.1, ...BUB, enter: true },
    { t: L(1) + 0.9, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(3) + 0.1, ...BUB, look: 'cam', dur: 0.3 },
    { t: L(5) + 0.3, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(6) + 0.1, ...BUB, look: 'cam', dur: 0.3 },
    { t: L(7) + 0.8, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(8) + 0.2, ...BUB, look: 'cam', dur: 0.3 },
    { t: L(10) + 0.3, ...BUB_CENTER, look: 'cam', dur: 0.8 },
  ];
  return { shots, cues, bubble };
}
