// tt-0031 "Kept a toy car 40 years. Is that trading?" (investing vs trading: the big difference is how long you keep it)
// Main device: THE KEEP-TIME RIBBON. A ribbon grows under a thing for as long as someone keeps it: Grandpa's toy car grows one
// long amber ribbon while a calendar flips 1986 -> 2026; Sam's swap-meet cars each grow a tiny cool ribbon on a 9:00 -> 12:00 clock.
// Then the same two kinds of ribbon sit under one hypothetical candle chart. Amber = Grandpa / investor, cool = Sam / trader.
// Grandpa, Sam, the toy cars, the made-up stock and every chart are a hypothetical example.
import { ctx, C, FONT, lerp, clamp, seg, E, rr, fillAll, text, chip, penStroke, penCircle, rise, rnd } from './core/lib.js';
import { L, lineWords } from './core/timing.js';
import { buildCandles, makeChart } from './core/chart.js';
import { BUB, BUB_CENTER, header, stamp } from './core/scene.js';

// ---------------------------------------------------------------- drawing helpers
const SKIN = '#3A424C', BODY = '#2A3038', FLOORC = '#14171A';
function disc(x, y, r, color, alpha = 1) { if (alpha <= 0 || r <= 0) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }

/** a toy car, origin = centre of the ground line under the wheels */
function car(x, y, s = 1, color = C.amber, { alpha = 1, roll = 0 } = {}) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(0, 2, 78, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(-44, -44); ctx.lineTo(-26, -76); ctx.lineTo(24, -76); ctx.lineTo(46, -44); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1F2429'; ctx.beginPath(); ctx.moveTo(-34, -46); ctx.lineTo(-21, -68); ctx.lineTo(-3, -68); ctx.lineTo(-3, -46); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(5, -46); ctx.lineTo(5, -68); ctx.lineTo(20, -68); ctx.lineTo(35, -46); ctx.closePath(); ctx.fill();
  ctx.fillStyle = color; rr(-76, -48, 152, 36, 14); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; rr(-64, -44, 70, 6, 3); ctx.fill();
  ctx.fillStyle = C.ink; rr(64, -40, 10, 8, 3); ctx.fill();
  [-44, 44].forEach((wx) => { disc(wx, -12, 16, '#0B0C0E'); disc(wx, -12, 7, C.muted);
    ctx.strokeStyle = '#0B0C0E'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(wx, -12); ctx.lineTo(wx + Math.cos(roll) * 7, -12 + Math.sin(roll) * 7); ctx.stroke(); });
  ctx.restore();
}
/** Grandpa: grey hair, round glasses, moustache. mood 1 = smile */
function grandpa(x, y, s = 1, { mood = 1, alpha = 1, bob = 0 } = {}) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y + bob); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  ctx.fillStyle = BODY; rr(-62, -6, 124, 150, 50); ctx.fill();
  ctx.fillStyle = C.amberDim; rr(-14, -2, 28, 90, 10); ctx.fill();
  ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(0, -58, 46, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.ink; [[-40, -76, 14], [40, -76, 14], [-30, -96, 12], [30, -96, 12]].forEach(([hx, hy, r]) => { ctx.beginPath(); ctx.arc(hx, hy, r, 0, Math.PI * 2); ctx.fill(); });
  ctx.strokeStyle = C.ink; ctx.lineWidth = 3.5; [-17, 17].forEach((ex) => { ctx.beginPath(); ctx.arc(ex, -60, 13, 0, Math.PI * 2); ctx.stroke(); });
  ctx.beginPath(); ctx.moveTo(-4, -60); ctx.lineTo(4, -60); ctx.stroke();
  disc(-17, -60, 4.5, C.ink); disc(17, -60, 4.5, C.ink);
  ctx.fillStyle = C.ink; ctx.beginPath(); ctx.ellipse(-11, -34, 13, 6, 0.2, 0, Math.PI * 2); ctx.ellipse(11, -34, 13, 6, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.lineCap = 'round'; const m = lerp(-1, 1, mood);
  ctx.beginPath(); ctx.moveTo(-12, -22); ctx.quadraticCurveTo(0, -22 + 8 * m, 12, -22); ctx.stroke();
  ctx.restore();
}
/** Sam: a kid with a cool cap */
function sam(x, y, s = 1, { mood = 1, alpha = 1, bob = 0 } = {}) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y + bob); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  ctx.fillStyle = BODY; rr(-56, -10, 112, 130, 46); ctx.fill();
  ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(0, -56, 42, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.cool; ctx.beginPath(); ctx.arc(0, -66, 43, Math.PI * 1.02, Math.PI * 1.98); ctx.fill(); rr(-62, -78, 62, 14, 7); ctx.fill();
  disc(-14, -54, 5, C.ink); disc(14, -54, 5, C.ink);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.lineCap = 'round'; const m = lerp(-1, 1, mood);
  ctx.beginPath(); ctx.moveTo(-14, -36); ctx.quadraticCurveTo(0, -36 + 11 * m, 14, -36); ctx.stroke();
  ctx.restore();
}
/** wall calendar showing a year; flip 0..1 = a page lifting */
function calendar(x, y, year, { s = 1, alpha = 1, flip = 0 } = {}) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  ctx.fillStyle = C.panel; rr(-130, -20, 260, 230, 18); ctx.fill(); ctx.strokeStyle = C.panelEdge; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = C.amber; rr(-130, -20, 260, 62, 18); ctx.fill(); ctx.fillRect(-130, 20, 260, 22);
  [-70, 70].forEach((rx) => { disc(rx, -20, 12, C.desk); ctx.fillStyle = C.muted; rr(rx - 5, -42, 10, 34, 5); ctx.fill(); });
  text('YEAR', 0, 30, { f: FONT.mono(700), size: 28, color: C.desk, align: 'center', spacing: 4 });
  const lift = flip > 0 ? Math.sin(flip * Math.PI) : 0;
  text(String(year), 0, 150 - lift * 10, { f: FONT.mono(700), size: 92, color: C.ink, align: 'center', alpha: 1 - lift * 0.5 });
  if (lift > 0.02) { ctx.save(); ctx.globalAlpha *= lift * 0.8; ctx.fillStyle = C.panelEdge; rr(-120, 46, 240, 150 * (1 - flip), 10); ctx.fill(); ctx.restore(); }
  ctx.restore();
}
/** analog clock: hour h (fractional) */
function clock(x, y, r, h) {
  ctx.save(); ctx.translate(x, y);
  disc(0, 0, r + 8, C.panelEdge); disc(0, 0, r, C.panel);
  ctx.strokeStyle = C.muted; ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; ctx.lineWidth = i % 3 ? 3 : 6; ctx.beginPath(); ctx.moveTo(Math.sin(a) * r * 0.8, -Math.cos(a) * r * 0.8); ctx.lineTo(Math.sin(a) * r * 0.92, -Math.cos(a) * r * 0.92); ctx.stroke(); }
  const ha = (h % 12) / 12 * Math.PI * 2, ma = (h % 1) * Math.PI * 2;
  ctx.strokeStyle = C.ink; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(ha) * r * 0.5, -Math.cos(ha) * r * 0.5); ctx.stroke();
  ctx.strokeStyle = C.cool; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(ma) * r * 0.76, -Math.cos(ma) * r * 0.76); ctx.stroke();
  disc(0, 0, 9, C.ink); ctx.restore();
}
/** a stopwatch whose hand spins */
function stopwatch(x, y, r, t, alpha = 1) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= alpha;
  ctx.fillStyle = C.muted; rr(-14, -r - 30, 28, 22, 6); ctx.fill(); rr(-26, -r - 40, 52, 14, 6); ctx.fill();
  disc(0, 0, r + 7, C.cool); disc(0, 0, r, C.panel);
  const a = t * 5.5; ctx.strokeStyle = C.cool; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(a) * r * 0.78, -Math.cos(a) * r * 0.78); ctx.stroke(); disc(0, 0, 8, C.ink);
  ctx.restore();
}
/** a keep-time ribbon from x0 to x1 at y, height h */
function ribbon(x0, x1, y, h, color, alpha = 1) {
  if (alpha <= 0 || x1 - x0 < 1) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = color; rr(x0, y - h / 2, x1 - x0, h, h / 2); ctx.fill(); ctx.restore();
}
function check(x, y, k, size = 60) { if (k > 0) penStroke([[x - size * 0.5, y], [x - size * 0.12, y + size * 0.4], [x + size * 0.6, y - size * 0.5]], E.pen(k), C.amber, 12, 4); }
/** Grandpa's den: shelf with the amber toy car, Grandpa on the left, dust specks */
function shelfScene(t) {
  ctx.fillStyle = FLOORC; ctx.fillRect(0, 1180, 1080, 170); ctx.fillStyle = C.panelEdge; ctx.fillRect(0, 1180, 1080, 4);
  ctx.fillStyle = '#3A424C'; rr(430, 860, 530, 26, 8); ctx.fill(); ctx.fillStyle = '#2A3038'; ctx.fillRect(490, 886, 18, 60); ctx.fillRect(882, 886, 18, 60);
  car(690, 860, 1.45, C.amber);
  for (let i = 0; i < 9; i++) { const ph = (t * 0.12 + rnd(i * 5)) % 1; disc(470 + rnd(i * 3) * 460, 730 - ph * 200, 3, C.muted, 0.5 * Math.sin(ph * Math.PI)); }
  grandpa(230, 990, 1.5, { bob: Math.sin(t * 1.6) * 3 });
}

export function buildShots() {
  const shots = [], cues = [], add = (s) => shots.push(s), cue = (t, type, o = {}) => cues.push({ t, type, ...o });
  const W_ = (w, i, n = 0) => { const hits = lineWords(i).filter((x) => String(x.w).toLowerCase().replace(/[^a-z']/g, '') === w); if (!hits[n]) throw new Error(`exact word ${w} not in line ${i}`); return hits[n].s; };

  // ---------------------------------------------------------------- timing (all on the accepted take)
  const tForty = W_('forty', 0), tYears0 = W_('years', 0), tTrading0 = W_('trading', 0);
  const tGuess = W_('guess', 1), tYes = W_('yes', 1), tNo1 = W_('no', 1);
  const tBuys = W_('buys', 2);
  const tSells = W_('sells', 3), tLunch = W_('lunch', 3);
  const tNot = W_('not', 4), tBuy4 = W_('buy', 4), tHow = W_('how', 4), tKeep = W_('keep', 4);
  const tInv = W_('investing', 5), tKeeping = W_('keeping', 5), tYears5 = W_('years', 5);
  const tTrad = W_('trading', 6), tOften = W_('often', 6), tWeeks = W_('weeks', 6), tDays = W_('days', 6), tMin = W_('minutes', 6);
  const tInvestor = W_('investor', 7), tBuys7 = W_('buys', 7), tHolds = W_('holds', 7);
  const tTrader = W_('trader', 8), tIn = W_('in', 8), tOut = W_('out', 8), tAgain = W_('again', 8);
  const tSure = W_('sure', 9), tBoth = W_('both', 9), tLose = W_('lose', 9);
  const tGrandpa10 = W_('grandpa', 10), tNope = W_('nope', 10), tInv10 = W_('investing', 10);
  const tYou = W_('you', 11), tGrandpa11 = W_('grandpa', 11), tSam11 = W_('sam', 11);

  // ---------------------------------------------------------------- 1. HOOK + GUESS (lines 0-1)
  const Y0 = 1986, Y1 = 2026, RIB = [120, 960], RIBY = 1295;
  const yearAt = (t) => Math.round(lerp(Y0, Y1, E.inout3(seg(t, 0, tYears0 + 0.1))));
  add({ id: 'hook', at: 0, noBubble: true, note: 'frame 0: Grandpa beside a shelf with his amber toy car; the wall calendar is already flipping 1986 -> 2026 and the amber "Kept" ribbon grows with it; "40 years" chip on "forty"; big amber "?" on "trading"; Yes / No chips on their words, pen circle walks, timer dots in the pause',
    draw(lt, d, t) {
      fillAll(C.desk);
      const yr = yearAt(t), fl = t < tYears0 + 0.1 ? ((t * 9) % 1) : 0;
      calendar(780, 330, yr, { s: 1.2, flip: fl });
      shelfScene(t);
      const rk = E.inout3(seg(t, 0, tYears0 + 0.1));
      text('Kept', RIB[0], RIBY - 34, { f: FONT.sans(800), size: 40, color: C.muted });
      ctx.fillStyle = C.faint; rr(RIB[0], RIBY - 5, RIB[1] - RIB[0], 10, 5); ctx.fill();
      ribbon(RIB[0], lerp(RIB[0] + 24, RIB[1], rk), RIBY, 34, C.amber);
      text(`${yr - Y0} yrs`, RIB[1], RIBY - 34, { f: FONT.mono(700), size: 40, color: C.amber, align: 'right' });
      const fa = rise(t, tForty - 0.12), fFade = 1 - seg(t, tGuess - 0.3, tGuess - 0.1);
      if (fa.a > 0 && fFade > 0) chip('40 years', 690, 690 + fa.dy, { f: FONT.mono(700), size: 56, align: 'center', alpha: fa.a * fFade });
      const qa = rise(t, tTrading0 - 0.1, 0.3);
      if (qa.a > 0) text('?', 420, 660 - qa.dy, { f: FONT.serif(900, true), size: 230, color: C.amber, align: 'center', alpha: qa.a });
      const ya = rise(t, tYes - 0.12), na = rise(t, tNo1 - 0.12);
      if (ya.a > 0) chip('Yes', 590, 690 + ya.dy, { f: FONT.sans(800), size: 64, align: 'center', alpha: ya.a, bg: C.panelEdge, fg: C.ink });
      if (na.a > 0) chip('No', 810, 690 + na.dy, { f: FONT.sans(800), size: 64, align: 'center', alpha: na.a, bg: C.panelEdge, fg: C.ink });
      if (t > tYes - 0.05) { const walk = seg(t, tYes - 0.05, L(2) - 0.05) * 3.999, si = Math.floor(walk), sk = walk - si;
        penCircle(si % 2 ? 810 : 590, 690, 92, 64, Math.min(1, sk * 1.6), C.amber, 6, 21 + si); }
      const dk = seg(t, tNo1 + 0.35, L(2) - 0.05);
      if (dk > 0) for (let i = 0; i < 3; i++) disc(640 + i * 60, 790, 13, dk > (i + 0.2) / 3 ? C.amber : C.faint);
    } });
  cue(0.05, 'slide', { dur: 2.4, gain: 0.08 }); cue(tYears0 + 0.1, 'tock', { gain: 0.22 }); cue(tTrading0 - 0.05, 'pop', { gain: 0.2 });
  cue(tYes - 0.08, 'tock', { gain: 0.16 }); cue(tNo1 - 0.08, 'tock', { gain: 0.16 });

  // ---------------------------------------------------------------- 2. SAM AT THE SWAP MEET (lines 2-3)
  const T9 = L(2) + 0.05, T12 = tLunch + 0.15, hourAt = (t) => lerp(9, 12, E.inout3(seg(t, T9, T12)));
  const STRIP = [200, 930], STRIPY = 1262, hx = (h) => lerp(STRIP[0], STRIP[1], (h - 9) / 3);
  const CARS = [{ hi: 9.1, ho: 9.6 }, { hi: 9.7, ho: 10.35 }, { hi: 10.4, ho: 11.0 }, { hi: 11.1, ho: 11.85 }];
  const SLOT = 560, TABLE = 1110;
  add({ id: 'sam', at: L(2) - 0.05, note: 'cut; header "Meet Sam / Saturday swap meet"; Sam behind a table; clock 9:00 -> 12:00; cool cars slide in from the left ("Bought" on "buys"), sit, slide out right ("Sold" on "sells"); each grows a tiny cool ribbon on the 9-12 strip; 12:00 + "By lunch" on "lunch"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('MEET SAM', 'Saturday swap meet', 1, { maxW: 600 });
      const h = hourAt(t);
      clock(200, 560, 110, h);
      text(`${Math.floor(h)}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')}`, 200, 740, { f: FONT.mono(700), size: 52, color: C.cool, align: 'center' });
      sam(600, 920, 1.45, { bob: Math.sin(t * 3) * 3 });
      ctx.fillStyle = '#1F2429'; rr(270, TABLE, 600, 100, 10); ctx.fill();
      ctx.save(); rr(270, TABLE, 600, 46, 10); ctx.clip(); for (let i = 0; i < 12; i++) { ctx.fillStyle = i % 2 ? C.coolDim : C.panelEdge; ctx.fillRect(270 + i * 50, TABLE, 50, 46); } ctx.restore();
      CARS.forEach((c) => {
        if (h < c.hi - 0.25 || h > c.ho + 0.3) return;
        const inK = E.out3(clamp((h - (c.hi - 0.25)) / 0.25)), outK = E.in3(clamp((h - c.ho) / 0.3));
        const x = lerp(-120, SLOT, inK) + outK * 700;
        car(x, TABLE, 1.0, C.cool, { roll: x / 16 });
      });
      text('9:00', STRIP[0], STRIPY + 50, { f: FONT.mono(600), size: 30, color: C.muted, align: 'center' });
      text('12:00', STRIP[1], STRIPY + 50, { f: FONT.mono(600), size: 30, color: C.muted, align: 'center' });
      ctx.fillStyle = C.faint; rr(STRIP[0], STRIPY - 4, STRIP[1] - STRIP[0], 8, 4); ctx.fill();
      CARS.forEach((c) => { if (h < c.hi) return; ribbon(hx(c.hi), hx(Math.min(h, c.ho)), STRIPY, 26, C.cool); });
      text('Kept', STRIP[0] - 34, STRIPY + 12, { f: FONT.sans(800), size: 34, color: C.muted, align: 'right' });
      const ba = rise(t, tBuys - 0.12), bFade = 1 - seg(t, tSells - 0.3, tSells - 0.1);
      if (ba.a > 0 && bFade > 0) chip('Bought', 330, 950 + ba.dy, { f: FONT.sans(800), size: 48, align: 'center', alpha: ba.a * bFade, bg: C.cool, fg: C.desk });
      const sa = rise(t, tSells - 0.12);
      if (sa.a > 0) chip('Sold', 850, 950 + sa.dy, { f: FONT.sans(800), size: 48, align: 'center', alpha: sa.a, bg: C.cool, fg: C.desk });
      const la = rise(t, tLunch - 0.12);
      if (la.a > 0) { chip('By lunch', 200, 830 + la.dy, { f: FONT.sans(800), size: 48, align: 'center', alpha: la.a }); penCircle(200, 560, 140, 140, E.pen(seg(t, tLunch - 0.1, tLunch + 0.4)), C.amber, 6, 8); }
    } });
  cue(tBuys - 0.1, 'slide', { dur: 0.4, gain: 0.12 }); cue(tSells - 0.1, 'slide', { dur: 0.4, gain: 0.12 }); cue(tLunch - 0.05, 'tock', { gain: 0.22 });

  // ---------------------------------------------------------------- 3. SEND LINE (line 4): same car, different time
  const R1 = 640, R2 = 1010, RX0 = 330, RX1 = 980;
  add({ id: 'time', at: L(4) - 0.05, note: 'cut; two rows: Grandpa + amber car, Sam + cool car; pen link + "Same toy car" on "not what you buy"; on "how long" the ribbons grow (one across the frame "40 years", one tiny "3 hours"); the one stamp "Time" on "keep"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('SO WHAT IS DIFFERENT?', 'Not the car', 1, { maxW: 600 });
      grandpa(110, R1 + 10, 0.78); car(240, R1 + 40, 0.9, C.amber);
      sam(110, R2 + 10, 0.82); car(240, R2 + 40, 0.9, C.cool);
      text('Grandpa', RX0, R1 - 70, { f: FONT.sans(800), size: 44, color: C.amber });
      text('Sam', RX0, R2 - 70, { f: FONT.sans(800), size: 44, color: C.cool });
      const lk = seg(t, tNot - 0.1, tBuy4 + 0.3);
      if (lk > 0) { penStroke([[240, R1 + 70], [240, R2 - 60]], E.pen(lk), C.amber, 6, 12);
        chip('Same toy car', 240, (R1 + R2) / 2 + 20, { f: FONT.sans(800), size: 42, align: 'center', alpha: seg(lk, 0.4, 1), bg: C.panelEdge, fg: C.ink }); }
      ctx.fillStyle = C.faint; rr(RX0, R1 - 5, RX1 - RX0 - 30, 10, 5); ctx.fill(); rr(RX0, R2 - 5, RX1 - RX0 - 30, 10, 5); ctx.fill();
      const gk = E.inout3(seg(t, tHow - 0.1, tKeep + 0.3));
      if (gk > 0) { ribbon(RX0, lerp(RX0 + 20, RX1 - 30, gk), R1, 44, C.amber); ribbon(RX0, RX0 + 10 + 18 * clamp(gk * 3), R2, 44, C.cool); }
      const ra = rise(t, tKeep - 0.05);
      if (ra.a > 0) { text('40 years', RX1 - 30, R1 + 78 + ra.dy, { f: FONT.mono(700), size: 46, color: C.amber, align: 'right', alpha: ra.a });
        text('3 hours', RX0, R2 + 78 + ra.dy, { f: FONT.mono(700), size: 46, color: C.cool, alpha: ra.a }); }
      stamp('Time', tKeep - 0.08, t, { x: 650, y: 1215, size: 96, rot: -0.04 });
    } });
  cue(tNot - 0.05, 'slide', { dur: 0.4, gain: 0.1 }); cue(tHow - 0.05, 'slide', { dur: 0.9, gain: 0.12 }); cue(tKeep - 0.06, 'thud', { gain: 0.3 });

  // ---------------------------------------------------------------- 4. TERMS (lines 5-6): Investing / Trading cards
  add({ id: 'terms', at: L(5) - 0.05, trans: 'wipe', note: 'wipe (the one wipe); header "In stock words / Two names"; card "Investing" (amber, calendar pages flip, "Years" on "years"), then card "Trading" (cool, stopwatch spins, chips Weeks / Days / Minutes on each word)',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('IN STOCK WORDS', 'Two names', 1, { maxW: 600 });
      const ia = rise(t, tInv - 0.15, 0.3);
      if (ia.a > 0) {
        ctx.save(); ctx.globalAlpha = ia.a; rr(50, 410 + ia.dy, 980, 430, 28); ctx.fillStyle = C.panel; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.amber; ctx.stroke(); ctx.restore();
        text('Investing', 100, 540 + ia.dy, { f: FONT.serif(900), size: 104, color: C.amber, alpha: ia.a });
        text('buy, then keep', 104, 630 + ia.dy, { f: FONT.sans(800), size: 50, alpha: ia.a });
        const pk = seg(t, tKeeping - 0.1, tYears5 + 0.2), yr = 2026 + Math.floor(pk * 9.99);
        calendar(840, 530, yr, { s: 0.8, alpha: ia.a, flip: pk > 0 && pk < 1 ? (pk * 10) % 1 : 0 });
        const ya = rise(t, tYears5 - 0.12);
        if (ya.a > 0) { ribbon(270, 700, 760, 34, C.amber, ya.a); chip('Years', 104, 760 + ya.dy, { f: FONT.mono(700), size: 40, alpha: ya.a, bg: C.desk, fg: C.amber, pad: 12 }); }
      }
      const ta = rise(t, tTrad - 0.15, 0.3);
      if (ta.a > 0) {
        ctx.save(); ctx.globalAlpha = ta.a; rr(50, 880 + ta.dy, 980, 440, 28); ctx.fillStyle = C.panel; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.cool; ctx.stroke(); ctx.restore();
        text('Trading', 100, 1010 + ta.dy, { f: FONT.serif(900), size: 104, color: C.cool, alpha: ta.a });
        text('buy and sell often', 104, 1100 + ta.dy, { f: FONT.sans(800), size: 50, alpha: ta.a });
        stopwatch(860, 1040, 86, t, ta.a);
        [['Weeks', tWeeks, 104], ['Days', tDays, 330], ['Minutes', tMin, 510]].forEach(([w, tw, x]) => { const a = rise(t, tw - 0.12);
          if (a.a > 0) chip(w, x, 1230 + a.dy, { f: FONT.mono(700), size: 46, alpha: a.a, bg: C.cool, fg: C.desk }); });
        const ok = seg(t, tOften - 0.05, tOften + 0.4); if (ok > 0) penStroke([[350, 1120], [530, 1120]], E.pen(ok), C.cool, 5, 14);
      }
    } });
  cue(tInv - 0.1, 'pop', { gain: 0.2 }); cue(tYears5 - 0.08, 'tock', { gain: 0.16 }); cue(tTrad - 0.1, 'pop', { gain: 0.2 });
  [tWeeks, tDays, tMin].forEach((tw) => cue(tw - 0.08, 'tock', { gain: 0.14 }));

  // ---------------------------------------------------------------- 5. CHART (lines 7-8): one stock, two ways to hold it
  const { candles: SC } = buildCandles({ start: 20, seed: 61, legs: [{ to: 24, n: 6, counter: 0.3 }, { to: 21.5, n: 4 }, { to: 26, n: 5, counter: 0.25 }, { to: 23, n: 4 },
    { to: 27.5, n: 5, counter: 0.25 }, { to: 25.2, n: 3 }, { to: 28.6, n: 4, counter: 0.2 }] });
  const CB = { x: 50, y: 400, w: 980, h: 640 }, sch = makeChart(SC, CB, { decimals: 0 });
  const SV = sch.fit(0, SC.length - 1, 0.1, { right: 1.8 }); SV.i0 -= 3.5;
  const BUYI = 1, TR = [[3, 6], [8, 10], [12, 15], [17, 19], [21, 24], [26, 28]];
  const LANE1 = 1135, LANE2 = 1250;
  add({ id: 'chart', at: L(7) - 0.05, note: 'cut; header "One stock / Two ways"; hypothetical candle chart of a made-up stock; amber "Buy" dot on "buys", the amber Investor ribbon runs to the right edge on "holds"; cool in/out dots + short Trader ribbons on "in and out", more on "again and again" (on rises and on drops, no wins shown)',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('ONE STOCK', 'Two ways', 1, { maxW: 600 });
      ctx.save(); rr(50, 400, 980, 930, 28); ctx.fillStyle = C.panel; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.panelEdge; ctx.stroke(); ctx.restore();
      sch.draw({ view: SV, reveal: SC.length, panel: false, priceTag: false });
      text('Made-up stock', CB.x + 34, CB.y + 100, { f: FONT.sans(800), size: 38, color: C.ink });
      ctx.fillStyle = C.panelEdge; ctx.fillRect(80, 1062, 920, 2);
      const bk = seg(t, tBuys7 - 0.12, tBuys7 + 0.2), xb = sch.X(BUYI), xe = sch.inner.x + sch.inner.w;
      text('Investor', 84, LANE1 - 34, { f: FONT.sans(800), size: 36, color: C.amber, alpha: seg(t, tInvestor - 0.25, tInvestor) });
      if (bk > 0) { disc(xb, sch.Y(SC[BUYI].c), 13 * E.settle(bk), C.amber); sch.note(BUYI, SC[BUYI].c, 'Buy', bk, { dx: -30, dy: -110, size: 42, align: 'right' }); disc(xb, LANE1, 12, C.amber, bk); }
      const hk = E.inout3(seg(t, tBuys7 + 0.1, tHolds + 0.6));
      if (hk > 0) { ribbon(xb, lerp(xb + 10, xe, hk), LANE1, 30, C.amber);
 }
      const ha = rise(t, tHolds - 0.1); if (ha.a > 0) text('Holds \u2192', xe, LANE1 + 58 + ha.dy, { f: FONT.sans(800), size: 34, color: C.amber, align: 'right', alpha: ha.a });
      text('Trader', 84, LANE2 - 34, { f: FONT.sans(800), size: 36, color: C.cool, alpha: seg(t, tTrader - 0.25, tTrader) });
      TR.forEach(([a, b], k) => {
        const ti = k === 0 ? tIn - 0.12 : tAgain - 0.1 + (k - 1) * 0.22, to = k === 0 ? tOut - 0.12 : ti + 0.16;
        const ik = seg(t, ti, ti + 0.15), ok = seg(t, to, to + 0.15); if (ik <= 0) return;
        disc(sch.X(a), sch.Y(SC[a].c), 10 * ik, C.cool); if (ok > 0) disc(sch.X(b), sch.Y(SC[b].c), 10 * ok, C.cool);
        const gx = lerp(sch.X(a), sch.X(b), E.out3(clamp((t - ti) / Math.max(0.15, to - ti + 0.1))));
        ribbon(sch.X(a) - 8, gx + 8, LANE2, 26, C.cool);
      });
      const ia = rise(t, tIn - 0.12), oa = rise(t, tOut - 0.12), ifade = 1 - seg(t, tAgain - 0.2, tAgain);
      if (ia.a > 0 && ifade > 0) chip('In', sch.X(TR[0][0]), LANE2 + 52 + ia.dy, { f: FONT.sans(800), size: 34, align: 'center', alpha: ia.a * ifade, bg: C.cool, fg: C.desk, pad: 10 });
      if (oa.a > 0 && ifade > 0) chip('Out', sch.X(TR[0][1]), LANE2 + 52 + oa.dy, { f: FONT.sans(800), size: 34, align: 'center', alpha: oa.a * ifade, bg: C.cool, fg: C.desk, pad: 10 });
    } });
  cue(tBuys7 - 0.08, 'pop', { gain: 0.2 }); cue(tHolds - 0.1, 'slide', { dur: 0.9, gain: 0.1 });
  cue(tIn - 0.08, 'tock', { gain: 0.14 }); cue(tOut - 0.08, 'tock', { gain: 0.14 }); for (let k = 1; k < TR.length; k += 2) cue(tAgain - 0.08 + (k - 1) * 0.22, 'tock', { gain: 0.1 });

  // ---------------------------------------------------------------- 6. LIMITS (line 9): neither is a sure win
  const mini = (seed, legs, box) => { const { candles } = buildCandles({ start: 20, seed, legs }); const ch = makeChart(candles, box, { axisW: 20 }); return { candles, ch, view: ch.fit(0, candles.length - 1, 0.12, { right: 1.0 }) }; };
  const GB = { x: 50, y: 430, w: 475, h: 620 }, SB2 = { x: 555, y: 430, w: 475, h: 620 };
  const MG = mini(71, [{ to: 23, n: 6, counter: 0.3 }, { to: 21.5, n: 3 }, { to: 24, n: 4, counter: 0.2 }, { to: 18.5, n: 3, counter: 0 }], { x: GB.x, y: GB.y + 110, w: GB.w, h: GB.h - 110 });
  const MS = mini(77, [{ to: 22, n: 3 }, { to: 20.5, n: 2 }, { to: 23, n: 3 }, { to: 21, n: 2 }, { to: 23.5, n: 3 }, { to: 18.8, n: 3, counter: 0 }], { x: SB2.x, y: SB2.y + 110, w: SB2.w, h: SB2.h - 110 });
  add({ id: 'limits', at: L(9) - 0.05, note: 'cut; header "Neither one / Is a sure win"; two panels "Grandpa\'s way" / "Sam\'s way" with hypothetical mini charts; both form falling candles on "lose"; "No sure win" + "Both can lose money" chips',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('NEITHER ONE', 'Is a sure win', 1, { maxW: 600 });
      [[MG, GB, 'Grandpa\u2019s way', C.amber], [MS, SB2, 'Sam\u2019s way', C.cool]].forEach(([m, box, lab, col]) => {
        ctx.save(); rr(box.x, box.y, box.w, box.h, 28); ctx.fillStyle = C.panel; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.panelEdge; ctx.stroke(); ctx.restore();
        const n = m.candles.length, fk = seg(t, tLose - 0.25, tLose + 0.5);
        m.ch.draw({ view: m.view, reveal: n - 3 + 0.001 + 3 * fk, axis: false, priceTag: false, tag: false, panel: false });
        text('Hypothetical', box.x + 30, box.y + 52, { f: FONT.sans(700), size: 28, color: C.muted });
        text(lab, box.x + 30, box.y + 108, { f: FONT.sans(800), size: 42, color: col });
      });
      const sa = rise(t, tSure - 0.12);
      if (sa.a > 0) chip('No sure win', 540, 1115 + sa.dy, { f: FONT.sans(800), size: 48, align: 'center', alpha: sa.a, bg: C.panelEdge, fg: C.ink });
      const la = rise(t, tBoth - 0.12);
      if (la.a > 0) chip('Both can lose money', 540, 1235 + la.dy, { f: FONT.sans(800), size: 52, align: 'center', alpha: la.a });
    } });
  cue(tSure - 0.08, 'tock', { gain: 0.16 }); cue(tLose - 0.1, 'thud', { gain: 0.26 });

  // ---------------------------------------------------------------- 7. ANSWER (line 10): back to Grandpa's shelf
  add({ id: 'answer', at: L(10) - 0.05, note: 'cut; back to Grandpa\'s shelf, calendar at 2026, full amber ribbon "40 yrs"; Yes / No chips on "Grandpa trading"; "No" lights + check at "Nope"; "More like investing" chip on "investing"',
    draw(lt, d, t) {
      fillAll(C.desk);
      calendar(560, 360, 2026, { s: 1.05 });
      shelfScene(t);
      text('Kept', RIB[0], RIBY - 34, { f: FONT.sans(800), size: 40, color: C.muted });
      ribbon(RIB[0], RIB[1], RIBY, 34, C.amber);
      text('40 yrs', RIB[1], RIBY - 34, { f: FONT.mono(700), size: 40, color: C.amber, align: 'right' });
      const ca = rise(t, tGrandpa10 - 0.1), on = t > tNope - 0.05;
      if (ca.a > 0) { chip('Yes', 590, 690 + ca.dy, { f: FONT.sans(800), size: 64, align: 'center', alpha: ca.a * (1 - 0.6 * seg(t, tNope, tNope + 0.3)), bg: C.panelEdge, fg: C.ink });
        chip('No', 810, 690 + ca.dy, { f: FONT.sans(800), size: 64, align: 'center', alpha: ca.a, bg: on ? C.amber : C.panelEdge, fg: on ? C.desk : C.ink }); }
      check(920, 675, seg(t, tNope - 0.05, tNope + 0.3), 64);
      const ia = rise(t, tInv10 - 0.15);
      if (ia.a > 0) chip('More like investing', 640, 1170 + ia.dy, { f: FONT.sans(800), size: 54, align: 'center', alpha: ia.a });
    } });
  cue(tNope - 0.05, 'tock', { gain: 0.24 }); cue(tInv10 - 0.1, 'pop', { gain: 0.2 });

  // ---------------------------------------------------------------- 8. QUESTION (line 11): Grandpa or Sam?
  add({ id: 'question', at: L(11) - 0.05, trans: 'fade', note: 'fade; teacher steps forward (centred); Grandpa with his amber car left, Sam with a cool car right; pen circle on Grandpa, then on Sam, on their names; "You?" chip on "you"',
    draw(lt, d, t) {
      fillAll(C.desk);
      ctx.fillStyle = FLOORC; ctx.fillRect(0, 1240, 1080, 110);
      grandpa(200, 1110, 0.95); car(390, 1240, 0.8, C.amber);
      sam(690, 1115, 0.95); car(880, 1240, 0.8, C.cool);
      text('Keeps for years', 290, 1306, { f: FONT.sans(800), size: 40, color: C.amber, align: 'center' });
      text('Buys and sells', 790, 1306, { f: FONT.sans(800), size: 40, color: C.cool, align: 'center' });
      if (t > tGrandpa11 - 0.1) { const two = t > tSam11 - 0.1; penCircle(two ? 790 : 290, 1120, 205, 140, E.pen(seg(t, two ? tSam11 - 0.1 : tGrandpa11 - 0.1, (two ? tSam11 : tGrandpa11) + 0.35)), C.amber, 6, two ? 17 : 16); }
      const ya = rise(t, tYou - 0.12);
      if (ya.a > 0) chip('You?', 540, 905 + ya.dy, { f: FONT.serif(900), size: 76, align: 'center', alpha: ya.a });
    } });
  cue(tYou - 0.08, 'pop', { gain: 0.24 });

  // ---------------------------------------------------------------- presenter: enters after the hook, steps forward for the question
  const bubble = [
    { t: L(2) + 0.1, ...BUB, enter: true },
    { t: L(4) + 0.3, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(5) + 0.2, ...BUB, look: 'cam', dur: 0.3 },
    { t: L(7) + 0.3, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(9) + 0.3, ...BUB, look: 'cam', dur: 0.3 },
    { t: L(11) + 0.8, ...BUB_CENTER, dur: 0.8 },
  ];
  return { shots, cues, bubble };
}
