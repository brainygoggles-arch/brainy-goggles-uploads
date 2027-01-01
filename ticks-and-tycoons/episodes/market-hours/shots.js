// tt-0040 "Is the stock market open on New Year's Day?" (regular trading hours)
// Main devices: THE HOURS PLAQUE (a door sign that fills in its rows on their words) and THE 24-HOUR RING
// (regular hours in amber, extra hours at some apps in cool blue). Everyday object first: a tear-off calendar and a library door.
// Every chart, bar and price trace is a hypothetical example. No exchange, broker, app or company is named.
import { ctx, C, FONT, lerp, clamp, seg, E, rr, TAU, fillAll, text, chip, penStroke, penCircle, rise, measure } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { buildCandles, makeChart } from './core/chart.js';
import { header, hookHeadline, stamp, takeaway } from './core/scene.js';

// ---------------------------------------------------------------- drawing helpers
const PAPER = C.ink, PAPER_SH = '#CFC8BA';

/** one tear-off calendar page; (x,y) = top-left */
function calPage(x, y, w, h, mon, day, wk, note, { rot = 0, alpha = 1, px = 0, py = 0 } = {}) {
  if (alpha <= 0) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x + px, y + py); ctx.rotate(rot);
  rr(0, 0, w, h, 22); ctx.fillStyle = PAPER; ctx.fill();
  ctx.save(); rr(0, 0, w, h, 22); ctx.clip(); ctx.fillStyle = C.faint; ctx.fillRect(0, 0, w, h * 0.2); ctx.restore();
  for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(w * (0.2 + k * 0.2), h * 0.02, 12, 0, TAU); ctx.fillStyle = C.desk; ctx.fill(); }
  ctx.restore();
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x + px, y + py); ctx.rotate(rot);
  text(mon, w / 2, h * 0.145, { f: FONT.mono(700), size: h * 0.09, color: C.ink, align: 'center', spacing: 6 });
  text(day, w / 2, h * 0.6, { f: FONT.serif(900), size: h * 0.36, color: C.desk, align: 'center' });
  text(wk, w / 2, h * 0.76, { f: FONT.sans(800), size: h * 0.075, color: '#3A3F46', align: 'center' });
  if (note) text(note, w / 2, h * 0.89, { f: FONT.serif(700, true), size: h * 0.068, color: '#8A6A1E', align: 'center' });
  ctx.restore();
}

/** a sign hanging on a string that spins around its vertical axis; ang 0 = OPEN side, PI = CLOSED side */
function hangSign(cx, nailY, w, h, ang, { alpha = 1, gap = 70 } = {}) {
  if (alpha <= 0) return; const sx = Math.cos(ang), top = nailY + gap, hw = Math.max(4, Math.abs(sx) * w / 2);
  ctx.save(); ctx.globalAlpha *= alpha;
  ctx.strokeStyle = C.muted; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - hw * 0.7, top + 6); ctx.lineTo(cx, nailY); ctx.lineTo(cx + hw * 0.7, top + 6); ctx.stroke();
  ctx.fillStyle = C.muted; ctx.beginPath(); ctx.arc(cx, nailY, 9, 0, TAU); ctx.fill();
  const front = sx >= 0;
  rr(cx - hw, top, hw * 2, h, 18); ctx.fillStyle = front ? PAPER : C.panelEdge; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = front ? PAPER_SH : C.amber; ctx.stroke();
  ctx.translate(cx, top + h / 2); ctx.scale(Math.max(0.02, Math.abs(sx)), 1);
  text(front ? 'OPEN' : 'CLOSED', 0, h * 0.2, { f: FONT.sans(900), size: h * 0.52, color: front ? C.desk : C.amber, align: 'center', spacing: 4 });
  ctx.restore();
}

/** a building front with two glass doors; kind 'library' (books) or 'market' (columns). Returns the plaque rect. */
function building(x, y, w, h, kind, a = 1) {
  if (a <= 0) return null; ctx.save(); ctx.globalAlpha *= a;
  ctx.fillStyle = C.panel; ctx.strokeStyle = C.faint; ctx.lineWidth = 4;
  if (kind === 'market') {
    ctx.beginPath(); ctx.moveTo(x - 20, y + h * 0.16); ctx.lineTo(x + w / 2, y); ctx.lineTo(x + w + 20, y + h * 0.16); ctx.closePath(); ctx.fill(); ctx.stroke();
    rr(x, y + h * 0.18, w, h * 0.07, 6); ctx.fill(); ctx.stroke();
    for (const fx of [0.08, 0.2, 0.8, 0.92]) { rr(x + w * fx - 18, y + h * 0.27, 36, h * 0.66, 8); ctx.fill(); ctx.stroke(); }
  } else {
    rr(x, y, w, h * 0.22, 14); ctx.fill(); ctx.stroke();
    const cols = [C.faint, C.muted, C.faint, '#5D6470', C.muted];
    for (let k = 0; k < 9; k++) { ctx.fillStyle = cols[k % 5]; rr(x + w * 0.66 + k * 20, y + h * 0.05 + (k % 3) * 4, 14, h * 0.12 - (k % 3) * 4, 3); ctx.fill(); }
  }
  const dx = x + w * 0.27, dw = w * 0.46, dy = y + h * 0.3, dh = h * 0.63;
  ctx.fillStyle = '#1B2025'; rr(dx, dy, dw, dh, 10); ctx.fill(); ctx.strokeStyle = C.muted; ctx.lineWidth = 5; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(dx + dw / 2, dy); ctx.lineTo(dx + dw / 2, dy + dh); ctx.stroke();
  ctx.fillStyle = C.muted; rr(dx + dw / 2 - 30, dy + dh * 0.55, 12, 60, 6); ctx.fill(); rr(dx + dw / 2 + 18, dy + dh * 0.55, 12, 60, 6); ctx.fill();
  ctx.fillStyle = C.faint; ctx.fillRect(x - 30, y + h * 0.93, w + 60, h * 0.07);
  ctx.restore();
  text(kind === 'market' ? 'STOCK MARKET' : 'LIBRARY', x + (kind === 'market' ? w / 2 : 30), y + h * (kind === 'market' ? 0.235 : 0.14), { f: FONT.mono(700), size: w * 0.07, color: C.ink, align: kind === 'market' ? 'center' : 'left', alpha: a, spacing: 5 });
  return { x: dx + dw / 2 + 24, y: dy + 50, w: dw / 2 - 48, h: dh * 0.42 };
}

/** small "hours" plaque (the library's, or the blank market one) */
function smallPlaque(p, rows, a = 1, blank = false) {
  if (!p || a <= 0) return; ctx.save(); ctx.globalAlpha *= a; rr(p.x, p.y, p.w, p.h, 10); ctx.fillStyle = PAPER; ctx.fill(); ctx.restore();
  text('HOURS', p.x + p.w / 2, p.y + 44, { f: FONT.mono(700), size: 30, color: C.desk, align: 'center', alpha: a, spacing: 3 });
  rows.forEach((r, i) => {
    const yy = p.y + 96 + i * 44;
    if (blank) { ctx.save(); ctx.globalAlpha *= a; ctx.setLineDash([8, 7]); ctx.strokeStyle = '#9A9386'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p.x + 18, yy - 8); ctx.lineTo(p.x + p.w - 18, yy - 8); ctx.stroke(); ctx.restore(); }
    else text(r, p.x + p.w / 2, yy, { f: FONT.mono(600), size: 26, color: '#2A2E33', align: 'center', alpha: a });
  });
}

/** big readable hours card beside the building, tied to the door plaque by a pen line */
const CARD = { x: 735, y: 700, w: 280, h: 470 };
function bigCard(p, rows, a = 1, blank = false, lineK = 1) {
  if (a <= 0) return;
  if (p && lineK > 0) penStroke([[p.x + p.w + 6, p.y + p.h / 2], [CARD.x - 10, CARD.y + 120]], E.pen(lineK), C.muted, 4, 27);
  ctx.save(); ctx.globalAlpha *= a; rr(CARD.x, CARD.y, CARD.w, CARD.h, 18); ctx.fillStyle = PAPER; ctx.fill(); ctx.restore();
  text('HOURS', CARD.x + 30, CARD.y + 70, { f: FONT.mono(700), size: 44, color: C.desk, alpha: a, spacing: 3 });
  rows.forEach((r, i) => {
    const yy = CARD.y + 160 + i * 96;
    if (blank) { ctx.save(); ctx.globalAlpha *= a; ctx.setLineDash([12, 9]); ctx.strokeStyle = '#9A9386'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(CARD.x + 30, yy); ctx.lineTo(CARD.x + CARD.w - 30, yy); ctx.stroke(); ctx.restore(); }
    else { text(r[0], CARD.x + 30, yy, { f: FONT.sans(800), size: 44, color: '#2A2E33', alpha: a }); text(r[1], CARD.x + 30, yy + 48, { f: FONT.mono(600), size: 44, color: '#5A5F66', alpha: a }); }
  });
}

/** one candle drawn by hand at screen x (the Monday candle that slides in) */
function handCandle(ch, x, cd, a = 1) {
  if (a <= 0) return; const bull = cd.c >= cd.o, col = bull ? C.bull : C.bear, slot = ch.slot(), bw = Math.max(4, slot * 0.62);
  ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = col; ctx.lineWidth = Math.max(2, slot * 0.07);
  ctx.beginPath(); ctx.moveTo(x, ch.Y(cd.h)); ctx.lineTo(x, ch.Y(cd.l)); ctx.stroke();
  const y0 = ch.Y(Math.max(cd.o, cd.c)), y1 = ch.Y(Math.min(cd.o, cd.c));
  ctx.fillStyle = col; rr(x - bw / 2, y0, bw, Math.max(2, y1 - y0), Math.min(6, bw * 0.12)); ctx.fill(); ctx.restore();
}

// 24-hour ring (New York time): midnight at the top, clockwise
const ANG = (hr) => -Math.PI / 2 + (hr / 24) * TAU;
function arcOn(cx, cy, r, h0, h1, k, color, width) {
  if (k <= 0) return; ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'butt';
  const a0 = ANG(h0), a1 = ANG(lerp(h0, h1, E.pen(clamp(k))));
  ctx.beginPath(); ctx.arc(cx, cy, r, Math.min(a0, a1), Math.max(a0, a1)); ctx.stroke(); ctx.restore();
}

export function buildShots() {
  const shots = [], cues = [], add = (s) => shots.push(s), cue = (t, type, o = {}) => cues.push({ t, type, ...o });

  // ---------------------------------------------------------------- timing (all on the accepted take)
  const tDay0 = Wd('day', 0), tStock0 = Wd('stock', 0), tOpen0 = Wd('open', 0);
  const tGuess1 = Wd('guess', 1), tOpen1 = Wd('open', 1), tClosed1 = Wd('closed', 1);
  const tLib2 = Wd('library', 2), tHours2 = Wd('opening', 2);
  const tMkts3 = Wd('markets', 3), tToo3 = Wd('too', 3);
  const tReg4 = Wd('regular', 4), tNine4 = Wd('nine', 4), tFour4 = Wd('four', 4), tNY4 = Wd('new', 4), tWk4 = Wd('weekdays', 4);
  const tWe5 = Wd('weekends', 5), tHol5 = Wd('holidays', 5), tToday5 = Wd('today', 5), tClosed5 = Wd('closed', 5);
  const tOne6 = Wd('one', 6);
  const tToday7 = Wd('today', 7), tNoBar7 = Wd('bar', 7), tSkips7 = Wd('skips', 7);
  const tExtra8 = Wd('extra', 8);
  const tFewer9 = Wd('fewer', 9), tPeople9 = Wd('people', 9), tPrices9 = Wd('prices', 9), tJump9 = Wd('jump', 9);
  const tStock10 = Wd('stock', 10), tOpening10 = Wd('opening', 10), tLib10 = Wd('library', 10);
  const tThink11 = Wd('think', 11), tOpen11 = Wd('open', 11);

  // ---------------------------------------------------------------- 1. HOOK (line 0): the Dec 31 page is already tearing off
  const CX = 290, CY = 470, CW = 500, CH = 560;
  add({ id: 'hook', at: 0, noBubble: true, note: 'frame 0: headline "New Year\'s Day." / "Is the market open?"; a tear-off calendar: the "DEC 31 Thursday" page is already lifting and flying off up-left, revealing "JAN 1 Friday New Year\'s Day" (gone by "Day"); on "stock" an OPEN/CLOSED sign drops in on a string below and starts to spin; on "open" an amber "?" beside it',
    draw(lt, d, t) {
      fillAll(C.desk);
      ctx.save(); for (let k = 3; k >= 1; k--) { rr(CX + k * 6, CY + k * 7, CW, CH, 22); ctx.fillStyle = k === 1 ? PAPER_SH : '#9C968A'; ctx.fill(); } ctx.restore();
      calPage(CX, CY, CW, CH, 'JAN', '1', 'Friday', "New Year's Day");
      const k = E.out3(seg(t, -0.15, tDay0 - 0.05));
      if (k < 1) calPage(CX, CY, CW, CH, 'DEC', '31', 'Thursday', '', { rot: -0.7 * k, px: -700 * k, py: 160 * k, alpha: 1 - seg(k, 0.8, 1) });
      hookHeadline("New Year's Day.", 'Is the market open?', { y: 250, size: 92 });
      const sa = seg(t, tStock0 - 0.15, tStock0 + 0.25);
      if (sa > 0) hangSign(540, 1090 + (1 - E.settle(sa)) * -60, 380, 130, (t - tStock0) * 3.2, { alpha: E.out3(sa), gap: 40 });
      const q = rise(t, tOpen0 - 0.1);
      if (q.a > 0) text('?', 830, 1250 - q.dy, { f: FONT.serif(900, true), size: 180, color: C.amber, align: 'center', alpha: q.a });
    } });
  cue(0.02, 'slide', { dur: 0.7, gain: 0.06 }); cue(tStock0 - 0.05, 'tock', { gain: 0.08 }); cue(tOpen0 - 0.05, 'pop', { gain: 0.1 });

  // ---------------------------------------------------------------- 2. GUESS (line 1): the big sign keeps spinning
  add({ id: 'guess', at: L(1) - 0.04, noBubble: true, note: 'cut; header "QUICK, GUESS" / "Open or closed?"; the OPEN/CLOSED sign big in the middle, spinning on its string (a faster turn on "guess", never settling); chips "Open?" (left) on "open" and "Closed?" (right) on "closed"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('QUICK, GUESS', 'Open or closed?', 1, { maxW: 900 });
      const spin = (t - tStock0) * 3.2 + Math.PI * 2 * E.inout3(seg(t, tGuess1 - 0.2, tClosed1 + 0.3));
      hangSign(540, 560, 720, 250, spin, { gap: 90 });
      const a1 = rise(t, tOpen1 - 0.12), a2 = rise(t, tClosed1 - 0.12);
      if (a1.a > 0) chip('Open?', 300, 1160 - a1.dy, { f: FONT.sans(800), size: 56, align: 'center', bg: C.panelEdge, fg: C.ink, alpha: a1.a });
      if (a2.a > 0) chip('Closed?', 780, 1160 - a2.dy, { f: FONT.sans(800), size: 56, align: 'center', bg: C.panelEdge, fg: C.ink, alpha: a2.a });
    } });
  cue(L(1), 'slide', { dur: 0.4, gain: 0.05 }); cue(tOpen1 - 0.08, 'tock', { gain: 0.08 }); cue(tClosed1 - 0.08, 'tock', { gain: 0.08 });

  // ---------------------------------------------------------------- 3. LIBRARY (line 2) → STOCK MARKET door (line 3)
  const BX = 90, BY = 520, BW = 620, BH = 780;
  add({ id: 'library', at: L(2) - 0.04, note: 'cut; header "THINK OF" / "A library"; a library front with two glass doors and book spines on the sign band; a small paper plaque "HOURS Mon-Fri 9-6 / Sat 10-2 / Sun closed" on the right door (made-up); pen circle round the plaque on "opening"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('THINK OF', 'A library', 1, { maxW: 600 });
      const p = building(BX, BY, BW, BH, 'library', rise(t, L(2) - 0.04, 0.3).a);
      smallPlaque(p, ['', '', ''], rise(t, tLib2 + 0.1).a, true);
      bigCard(p, [['Mon-Fri', '9-6'], ['Sat', '10-2'], ['Sun', 'closed']], rise(t, tLib2 + 0.2).a, false, seg(t, tLib2 + 0.1, tLib2 + 0.5));
      if (t > tHours2 - 0.15) penCircle(CARD.x + CARD.w / 2, CARD.y + CARD.h / 2, CARD.w * 0.62, CARD.h * 0.58, E.pen(seg(t, tHours2 - 0.15, tHours2 + 0.35)), C.amber, 6, 21);
    } });
  cue(L(2), 'slide', { dur: 0.3, gain: 0.05 }); cue(tHours2 - 0.1, 'pop', { gain: 0.1 });

  add({ id: 'market-door', at: L(3) - 0.02, note: 'cut; header "THE BIG US" / "Stock markets"; a columned building "STOCK MARKET" (no real exchange named) with the same two doors; a paper plaque "HOURS" with dashed empty rows on "markets"; pen tick under it on "too"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('THE BIG US', 'Stock markets', 1, { maxW: 600 });
      const p = building(BX, BY, BW, BH, 'market', 1);
      smallPlaque(p, ['', '', ''], rise(t, tMkts3 - 0.1).a, true);
      bigCard(p, [0, 1, 2], rise(t, tMkts3).a, true, seg(t, tMkts3, tMkts3 + 0.4));
      if (t > tToo3 - 0.1) penStroke([[CARD.x + 10, CARD.y + CARD.h + 30], [CARD.x + CARD.w / 2, CARD.y + CARD.h + 36], [CARD.x + CARD.w - 10, CARD.y + CARD.h + 28]], E.pen(seg(t, tToo3 - 0.15, tToo3 + 0.15)), C.amber, 6, 23);
    } });
  cue(L(3), 'slide', { dur: 0.3, gain: 0.05 });

  // ---------------------------------------------------------------- 4-5. THE HOURS PLAQUE (lines 4-5): rows write on their words
  const PX = 80, PY = 450, PW = 920, PH = 860;
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  add({ id: 'plaque', at: L(4) - 0.4, note: 'carry: the hours card grows into a big paper plaque (0.3 s, in the pause before the line); "Regular hours" on "Regular"; "9:30" on "nine", "- 4:00" on "four"; "New York time" on "New"; Mon-Fri chips on "weekdays"; line 5: dim "Sat" "Sun" chips on "Weekends", a dim "Holidays" chip on "holidays", an amber-outlined row "Today: Jan 1 · New Year\'s Day" on "today", the one stamp "Closed" on "Closed"',
    draw(lt, d, t) {
      fillAll(C.desk);
      const g = E.cam(seg(lt, 0, 0.3));
      const sp = CARD;
      const x = lerp(sp.x, PX, g), y = lerp(sp.y, PY, g), w = lerp(sp.w, PW, g), h = lerp(sp.h, PH, g);
      ctx.save(); rr(x, y, w, h, lerp(18, 28, g)); ctx.fillStyle = PAPER; ctx.fill(); ctx.restore();
      if (g < 1) return;
      const ink = C.desk, L1 = PX + 60, INK2 = '#5A5F66', AMB2 = '#A8751A';
      text('HOURS', L1, PY + 76, { f: FONT.mono(700), size: 34, color: INK2, spacing: 4 });
      const r0 = rise(t, tReg4 - 0.12); if (r0.a > 0) text('Regular hours', L1, PY + 170 - r0.dy, { f: FONT.serif(900), size: 84, color: AMB2, alpha: r0.a });
      const r1 = rise(t, tNine4 - 0.12), r2 = rise(t, tFour4 - 0.12);
      if (r1.a > 0) text('9:30', L1, PY + 320 - r1.dy, { f: FONT.mono(700), size: 120, color: ink, alpha: r1.a });
      if (r2.a > 0) text('\u2013 4:00', L1 + measure('9:30 ', FONT.mono(700), 120), PY + 320 - r2.dy, { f: FONT.mono(700), size: 120, color: ink, alpha: r2.a });
      const r3 = rise(t, tNY4 - 0.12); if (r3.a > 0) text('New York time', L1, PY + 396 - r3.dy, { f: FONT.sans(800), size: 50, color: INK2, alpha: r3.a });
      DAYS.forEach((dn, i) => { const a = rise(t, tWk4 - 0.15 + i * 0.09); if (a.a > 0) chip(dn, L1 + i * 160, PY + 490 - a.dy, { f: FONT.sans(800), size: 48, bg: C.desk, fg: C.ink, alpha: a.a, pad: 22 }); });
      let cx2 = L1;
      [['Sat', tWe5 - 0.15], ['Sun', tWe5 - 0.05], ['Holidays', tHol5 - 0.15]].forEach(([dn, t0]) => {
        const w = measure(dn, FONT.sans(800), 48) + 44, a = rise(t, t0);
        if (a.a > 0) chip(dn, cx2, PY + 600 - a.dy, { f: FONT.sans(800), size: 48, bg: '#C2BBAD', fg: INK2, alpha: a.a, pad: 22 });
        cx2 += w + 16;
      });
      const tA = rise(t, tToday5 - 0.15);
      if (tA.a > 0) {
        ctx.save(); ctx.globalAlpha *= tA.a; rr(L1 - 14, PY + 680 - tA.dy, PW - 92, 110, 18); ctx.strokeStyle = C.amber; ctx.lineWidth = 6; ctx.stroke(); ctx.restore();
        text('Today: Jan 1', L1 + 14, PY + 752 - tA.dy, { f: FONT.sans(900), size: 52, color: ink, alpha: tA.a });
        text("New Year's Day", PX + PW - 60, PY + 752 - tA.dy, { f: FONT.serif(700, true), size: 46, color: AMB2, align: 'right', alpha: tA.a });
      }
      stamp('Closed', tClosed5 - 0.08, t, { x: 848, y: PY + 612, size: 62, rot: -0.07 });
    } });
  cue(L(4) - 0.4, 'slide', { dur: 0.3, gain: 0.05 }); cue(tNine4 - 0.08, 'tock', { gain: 0.08 }); cue(tWk4 - 0.1, 'tock', { gain: 0.07 });
  cue(tToday5 - 0.1, 'pop', { gain: 0.1 }); cue(tClosed5 - 0.05, 'thud', { gain: 0.16 });

  // ---------------------------------------------------------------- 6-7. DAILY CHART (lines 6-7): one bar a day; the holiday has no bar
  const { candles } = buildCandles({ start: 50, seed: 11, legs: [{ to: 52.6, n: 2, wick: 0.5 }, { to: 51.3, n: 1 }, { to: 53.4, n: 1 }, { to: 54.6, n: 1 }] });
  // candles 0-3 = Mon-Thu, candle 4 = the next Monday
  const CB = { x: 50, y: 440, w: 980, h: 880 };
  const ch = makeChart(candles, CB);
  const v0 = ch.fit(0, 4, 0.18, { right: 3.4 }); { const r = v0.hi - v0.lo; v0.lo -= r * 0.42; v0.hi += r * 0.3; }
  const dayY = CB.y + CB.h - 70;
  add({ id: 'chart', at: L(6) - 0.04, note: 'cut; header "ONE BAR" / "= one day of trading"; a hypothetical daily candle chart; Mon-Thu bars form one by one with day names under them; on "one" a pen bracket under Wed and "1 bar = 1 day"; line 7: on "today" dashed empty slots "Fri Jan 1" (amber) and "Sat" "Sun"; "No bar" / "Holiday" on "bar"; on "skips" the slots fold away and Monday\'s bar slides in right after Thursday, a pen arc over the join "skipped"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('ONE BAR', '= one day of trading', 1, { maxW: 620 });
      const reveal = lerp(0, 4, clamp(seg(t, L(6) + 0.05, tOne6 - 0.1)));
      ch.draw({ view: v0, reveal, priceTag: false });
      const slot = ch.slot();
      for (let i = 0; i < 4; i++) { const a = rise(t, lerp(L(6) + 0.05, tOne6 - 0.1, i / 4)); if (a.a > 0) text(DAYS[i], ch.X(i), dayY - a.dy, { f: FONT.sans(800), size: 40, color: C.muted, align: 'center', alpha: a.a }); }
      const bk = seg(t, tOne6 - 0.12, tOne6 + 0.3);
      if (bk > 0 && t < tToday7 + 0.2) {
        const x = ch.X(2), yb = dayY + 24, fa = 1 - seg(t, tToday7 - 0.2, tToday7 + 0.2);
        ctx.save(); ctx.globalAlpha *= fa; penStroke([[x - slot * 0.42, yb - 4], [x - slot * 0.42, yb + 14], [x + slot * 0.42, yb + 14], [x + slot * 0.42, yb - 4]], E.pen(bk), C.amber, 6, 31); ctx.restore();
        const na = rise(t, tOne6 + 0.05); text('1 bar = 1 day', x, ch.Y(Math.max(...candles.slice(0, 4).map((c) => c.h))) - 40 - na.dy, { f: FONT.sans(800), size: 46, color: C.amber, align: 'center', alpha: na.a * fa });
      }
      const sA = E.out3(seg(t, tToday7 - 0.15, tToday7 + 0.2)), fold = E.cam(seg(t, tSkips7 - 0.15, tSkips7 + 0.4));
      const top = ch.Y(v0.hi) + 120, bot = dayY - 60;
      if (sA > 0) [['Fri', 'Jan 1'], ['Sat', ''], ['Sun', '']].forEach(([n1, n2], j) => {
        const xi = lerp(4 + j, 3.5, fold), a = sA * (1 - seg(fold, 0, 0.35)), x = ch.X(xi); if (a <= 0.01) return;
        const sw = slot * 0.8 * (1 - fold * 0.8);
        ctx.save(); ctx.globalAlpha *= a; ctx.setLineDash([10, 9]); ctx.strokeStyle = j === 0 ? C.amber : C.faint; ctx.lineWidth = 3; ctx.strokeRect(x - sw / 2, top, sw, bot - top); ctx.restore();
        text(n1, x, dayY, { f: FONT.sans(800), size: 40, color: j === 0 ? C.amber : C.faint, align: 'center', alpha: a });
        if (n2) text(n2, x, dayY + 44, { f: FONT.mono(600), size: 30, color: C.amber, align: 'center', alpha: a });
      });
      const nb = rise(t, tNoBar7 - 0.12);
      if (nb.a > 0) { const a = nb.a * (1 - seg(fold, 0, 0.35)); text('No bar', ch.X(4), top - 22 - nb.dy, { f: FONT.sans(900), size: 40, color: C.amber, align: 'center', alpha: a }); text('Holiday', ch.X(4), ch.Y(48.6), { f: FONT.serif(700, true), size: 30, color: C.amber, align: 'center', alpha: a }); }
      if (fold > 0) {
        const x = ch.X(lerp(7, 4, fold)), a = E.out3(seg(fold, 0, 0.3));
        handCandle(ch, x, candles[4], a);
        text('Mon', x, dayY, { f: FONT.sans(800), size: 40, color: C.muted, align: 'center', alpha: a });
      }
      if (t > tSkips7 + 0.3) {
        const x0 = ch.X(3), x1 = ch.X(4), yA = top + 40;
        penStroke([[x0, yA + 30], [(x0 + x1) / 2, yA - 24], [x1, yA + 30]], E.pen(seg(t, tSkips7 + 0.3, tSkips7 + 0.6)), C.amber, 6, 33);
        const sa = rise(t, tSkips7 + 0.4); text('skipped', (x0 + x1) / 2, yA - 44 - sa.dy, { f: FONT.serif(700, true), size: 44, color: C.amber, align: 'center', alpha: sa.a });
      }
    } });
  cue(L(6), 'slide', { dur: 0.3, gain: 0.05 }); cue(tOne6 - 0.08, 'tock', { gain: 0.08 }); cue(tToday7 - 0.1, 'pop', { gain: 0.1 }); cue(tSkips7 - 0.05, 'slide', { dur: 0.7, gain: 0.06 });

  // ---------------------------------------------------------------- 8-9. THE 24-HOUR RING (lines 8-9): regular vs extra hours
  const RX = 430, RY = 800, RR = 260;
  const crowdReg = Array.from({ length: 16 }, (_, k) => ({ hr: lerp(9.5, 16, (k + 0.5) / 16), dr: 48 + (k % 3) * 18 }));
  const crowdExt = [{ hr: 6.6, dr: 52 }, { hr: 18.3, dr: 60 }, { hr: 8.3, dr: 70 }];
  const trace = [];
  for (let k = 0; k <= 160; k++) {
    const hr = lerp(4, 20, k / 160), ext = hr < 9.5 || hr > 16, amp = ext ? 18 : 5;
    const w1 = Math.sin(k * 1.9) * 0.6 + Math.sin(k * 0.73 + 1) * 0.4;
    trace.push([hr, (ext && k % 7 < 2 ? 1.6 : 1) * amp * w1]);
  }
  add({ id: 'ring', at: L(8) - 0.04, note: 'cut; header "SOME TRADING APPS" / "Extra hours"; "Hypothetical example · New York time"; a 24-hour clock ring (Midnight top, 6 AM right, 6 PM left); the regular hours 9:30-4:00 draw in as a thick amber arc with "9:30-4:00 Regular" in the centre; on "extra" thinner cool-blue arcs grow before (4 AM-9:30) and after (4-8 PM); legend "Regular hours" / "Extra hours (some apps)"; line 9: people dots thick along the amber arc and sparse along the blue arcs on "people", "fewer people"; on "prices" a thin price trace runs round inside the ring, calm in amber hours and jumpy in blue hours; "Bigger jumps" on "jump"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('SOME TRADING APPS', 'Extra hours', 1, { maxW: 600 });
      text('Hypothetical example \u00b7 New York time', 70, 440, { f: FONT.sans(700), size: 30, color: C.muted });
      ctx.save(); ctx.strokeStyle = C.panelEdge; ctx.lineWidth = 46; ctx.beginPath(); ctx.arc(RX, RY, RR, 0, TAU); ctx.stroke(); ctx.restore();
      for (let h = 0; h < 24; h++) { const a = ANG(h), r0 = RR - 40, r1 = RR - (h % 6 ? 52 : 64); ctx.save(); ctx.strokeStyle = C.faint; ctx.lineWidth = h % 6 ? 2 : 4; ctx.beginPath(); ctx.moveTo(RX + Math.cos(a) * r0, RY + Math.sin(a) * r0); ctx.lineTo(RX + Math.cos(a) * r1, RY + Math.sin(a) * r1); ctx.stroke(); ctx.restore(); }
      [['Midnight', 0, 0, -RR - 46], ['6 AM', 6, RR + 44, 12], ['6 PM', 18, -RR - 44, 12]].forEach(([s, h, dx, dy]) => text(s, RX + dx, RY + dy, { f: FONT.mono(600), size: 32, color: C.muted, align: h === 6 ? 'left' : h === 18 ? 'right' : 'center' }));
      arcOn(RX, RY, RR, 9.5, 16, seg(t, L(8) + 0.05, L(8) + 0.9), C.amber, 46);
      const ek = seg(t, tExtra8 - 0.15, tExtra8 + 0.55);
      arcOn(RX, RY, RR, 9.5, 4, ek, C.cool, 26); arcOn(RX, RY, RR, 16, 20, ek, C.cool, 26);
      const ca = rise(t, L(8) + 0.5);
      text('9:30\u20134:00', RX, RY - 6 - ca.dy, { f: FONT.mono(700), size: 46, color: C.amber, align: 'center', alpha: ca.a });
      text('Regular', RX, RY + 44 - ca.dy, { f: FONT.sans(800), size: 36, color: C.muted, align: 'center', alpha: ca.a });
      const la = rise(t, L(8) + 0.4), lb = rise(t, tExtra8);
      if (la.a > 0) { ctx.save(); ctx.globalAlpha *= la.a; ctx.fillStyle = C.amber; rr(70, 1218 - la.dy, 46, 22, 6); ctx.fill(); ctx.restore(); text('Regular hours', 134, 1240 - la.dy, { f: FONT.sans(800), size: 42, alpha: la.a }); }
      if (lb.a > 0) { ctx.save(); ctx.globalAlpha *= lb.a; ctx.fillStyle = C.cool; rr(70, 1280 - lb.dy, 46, 14, 5); ctx.fill(); ctx.restore(); text('Extra hours (some apps)', 134, 1298 - lb.dy, { f: FONT.sans(800), size: 42, color: C.cool, alpha: lb.a }); }
      const pa = seg(t, tPeople9 - 0.2, tPeople9 + 0.5);
      if (pa > 0) {
        [...crowdReg.map((p) => [p, C.ink]), ...crowdExt.map((p) => [p, C.cool])].forEach(([p, col], k) => {
          const a = E.out3(seg(pa, k * 0.03, k * 0.03 + 0.4)); if (a <= 0) return;
          const an = ANG(p.hr), r = RR + p.dr; ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(RX + Math.cos(an) * r, RY + Math.sin(an) * r, 10, 0, TAU); ctx.fill(); ctx.restore();
        });
        const fa = rise(t, tFewer9 + 0.3); text('fewer people', 810, 560 - fa.dy, { f: FONT.sans(800), size: 40, color: C.cool, align: 'center', alpha: fa.a * E.out3(pa) });
      }
      const tk = seg(t, tPrices9 - 0.1, tJump9 + 0.6);
      if (tk > 0) {
        const rb = RR - 92, pts = trace.map(([hr, dv]) => { const an = ANG(hr); return [RX + Math.cos(an) * (rb + dv), RY + Math.sin(an) * (rb + dv)]; });
        penStroke(pts, tk, C.ink, 4, 41);
      }
      const ja = rise(t, tJump9 - 0.1);
      if (ja.a > 0) text('Bigger jumps', 810, 1040 - ja.dy, { f: FONT.serif(700, true), size: 46, color: C.cool, align: 'center', alpha: ja.a });
    } });
  cue(L(8), 'slide', { dur: 0.8, gain: 0.05 }); cue(tExtra8 - 0.1, 'slide', { dur: 0.5, gain: 0.05 }); cue(tPeople9 - 0.1, 'pop', { gain: 0.08 }); cue(tJump9 - 0.05, 'tock', { gain: 0.08 });

  // ---------------------------------------------------------------- 10. TAKEAWAY (line 10): the teacher steps forward
  add({ id: 'takeaway', at: L(10) - 0.05, trans: 'fade', note: 'fade (the one fade); the teacher steps forward (centred); "The market keeps" on "stock", "opening hours." (amber italic) on "opening"; chips "Library" = "Stock market" on "library"',
    draw(lt, d, t) {
      fillAll(C.desk);
      takeaway(t, '', 'The market keeps', 'opening hours.', 0, tStock10 - 0.12, tOpening10 - 0.12, { y: 930 });
      const a = rise(t, tLib10 - 0.15);
      if (a.a > 0) {
        chip('Library', 330, 1250 - a.dy, { f: FONT.sans(800), size: 46, align: 'center', bg: C.panelEdge, fg: C.ink, alpha: a.a });
        text('=', 540, 1268 - a.dy, { f: FONT.serif(900), size: 80, color: C.amber, align: 'center', alpha: a.a });
        chip('Stock market', 770, 1250 - a.dy, { f: FONT.sans(800), size: 46, align: 'center', bg: C.panelEdge, fg: C.ink, alpha: a.a });
      }
    } });
  cue(tOpening10 - 0.05, 'pop', { gain: 0.09 });

  // ---------------------------------------------------------------- 11. QUESTION (line 11)
  add({ id: 'question', at: L(11) - 0.04, note: 'cut (teacher stays centred); "Did you think" / "it was open today?" (amber italic); chips "Yes" / "No" on "open"',
    draw(lt, d, t) {
      fillAll(C.desk);
      takeaway(t, '', 'Did you think', 'it was open today?', 0, L(11), tThink11 - 0.1, { y: 900 });
      const a = rise(t, tOpen11 - 0.15);
      if (a.a > 0) {
        chip('Yes', 380, 1250 - a.dy, { f: FONT.sans(800), size: 58, align: 'center', bg: C.panelEdge, fg: C.ink, alpha: a.a, pad: 30 });
        chip('No', 700, 1250 - a.dy, { f: FONT.sans(800), size: 58, align: 'center', bg: C.panelEdge, fg: C.ink, alpha: a.a, pad: 30 });
      }
    } });
  cue(tOpen11 - 0.08, 'tock', { gain: 0.08 });

  // ---------------------------------------------------------------- presenter bubble
  const BUB = { x: 884, y: 262, r: 128 }, BUB_CENTER = { x: 540, y: 560, r: 230 };
  const bubble = [
    { t: L(2) + 0.1, ...BUB, enter: true },
    { t: L(2) + 0.9, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(4) + 0.6, ...BUB, look: 'cam', dur: 0.3 },
    { t: L(5) + 0.2, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(8) + 0.1, ...BUB, look: 'cam', dur: 0.3 },
    { t: L(8) + 1.0, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(10) + 0.05, ...BUB_CENTER, look: 'cam', dur: 0.8 },
  ];
  return { shots, cues, bubble };
}
