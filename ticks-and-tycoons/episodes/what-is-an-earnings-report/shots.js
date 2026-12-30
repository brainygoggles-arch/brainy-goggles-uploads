// tt-0035 "How can you tell a company makes money?" (earnings report: money in, money out, what's left)
// Main device: A REPORT CARD FOR MONEY. A paper card with three rows fills in on its words: first for Maya's car wash,
// then for a made-up company, then for a slow week (a loss). Maya, the car wash, every price, cost and chart are a
// hypothetical example; no real company is named.
import { ctx, C, FONT, lerp, clamp, seg, E, rr, rnd, fillAll, text, chip, penStroke, penCircle, rise, measure } from './core/lib.js';
import { L, lineWords } from './core/timing.js';
import { buildCandles, makeChart } from './core/chart.js';
import { BUB, BUB_CENTER, header, hookHeadline, stamp, possibleFuture } from './core/scene.js';

// ---------------------------------------------------------------- drawing helpers
const PAPER = '#E9E1CF', PAPER_D = '#C9BFA9', INKP = '#2A2F36', CAR = '#4F6E94', CAR_D = '#3C5675', GLASS = '#26303B',
  WOOD = '#8B6A3E', WOOD_D = '#6E5230', CORK = '#B08C5E', CORK_D = '#7A5E3A', BROWN = '#8A6418';
function disc(x, y, r, color, alpha = 1) { if (alpha <= 0 || r <= 0) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
function ring(x, y, r, color, w, alpha = 1) { if (alpha <= 0) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.strokeStyle = color; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
function arrow(x0, y0, x1, y1, k, color, width = 9) {
  if (k <= 0) return; const xe = lerp(x0, x1, E.out3(k)), ye = lerp(y0, y1, E.out3(k)), a = Math.atan2(y1 - y0, x1 - x0);
  ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(xe, ye); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(xe + Math.cos(a) * 16, ye + Math.sin(a) * 16); ctx.lineTo(xe + Math.cos(a + 2.4) * 26, ye + Math.sin(a + 2.4) * 26); ctx.lineTo(xe + Math.cos(a - 2.4) * 26, ye + Math.sin(a - 2.4) * 26); ctx.closePath(); ctx.fill();
  ctx.restore();
}

/** side view of a small car; origin = ground point under the middle; s = scale (1 = 600 wide) */
function car(x, y, s = 1, { color = CAR, dark = CAR_D, alpha = 1, shine = 0 } = {}) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(0, -6, 300, 18, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(-290, -70); ctx.lineTo(-290, -150); ctx.quadraticCurveTo(-285, -175, -250, -180);
  ctx.lineTo(-150, -185); ctx.lineTo(-90, -270); ctx.quadraticCurveTo(-80, -282, -60, -282); ctx.lineTo(110, -282); ctx.quadraticCurveTo(130, -282, 145, -268);
  ctx.lineTo(205, -185); ctx.lineTo(265, -175); ctx.quadraticCurveTo(295, -168, 295, -140); ctx.lineTo(295, -70); ctx.closePath(); ctx.fill();
  ctx.fillStyle = dark; ctx.fillRect(-290, -95, 585, 25);
  ctx.fillStyle = GLASS; ctx.beginPath(); ctx.moveTo(-130, -190); ctx.lineTo(-78, -262); ctx.lineTo(5, -262); ctx.lineTo(5, -190); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(25, -190); ctx.lineTo(25, -262); ctx.lineTo(112, -262); ctx.lineTo(170, -190); ctx.closePath(); ctx.fill();
  if (shine > 0) { ctx.save(); ctx.globalAlpha *= shine; ctx.strokeStyle = 'rgba(236,230,217,0.8)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-60, -250); ctx.lineTo(-30, -205); ctx.moveTo(60, -250); ctx.lineTo(85, -215); ctx.stroke(); ctx.restore(); }
  [-170, 170].forEach((wx) => { disc(wx, -70, 62, '#15181C'); disc(wx, -70, 30, '#8A8F96'); });
  ctx.fillStyle = C.amber; rr(268, -150, 26, 22, 6); ctx.fill();
  ctx.restore();
}
/** a tiny car icon for tallies; origin = centre */
function miniCar(x, y, s = 1, alpha = 1) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  ctx.fillStyle = CAR; rr(-62, -22, 124, 34, 10); ctx.fill(); rr(-34, -46, 70, 30, 10); ctx.fill();
  ctx.fillStyle = GLASS; rr(-26, -40, 25, 20, 4); ctx.fill(); rr(4, -40, 25, 20, 4); ctx.fill();
  disc(-34, 14, 15, '#15181C'); disc(34, 14, 15, '#15181C'); disc(-34, 14, 6, '#8A8F96'); disc(34, 14, 6, '#8A8F96');
  ctx.restore();
}
/** round-headed kid; origin = feet. arm: raise angle of the arm on the left side (holding a sponge if sponge) */
function kid(x, y, s, { shirt = '#3A3424', hair = 'pony', alpha = 1, arm = 0, sponge = false } = {}) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  ctx.fillStyle = shirt; rr(-40, -150, 80, 110, 34); ctx.fill();
  ctx.strokeStyle = '#1F2429'; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-14, -50); ctx.lineTo(-14, 0); ctx.moveTo(14, -50); ctx.lineTo(14, 0); ctx.stroke();
  const hx = -34 - Math.cos(arm) * 70, hy = -130 - Math.sin(arm) * 70;
  ctx.strokeStyle = shirt; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-30, -130); ctx.lineTo(hx, hy); ctx.stroke();
  if (sponge) { ctx.fillStyle = '#E8C766'; rr(hx - 30, hy - 20, 52, 38, 10); ctx.fill(); }
  ctx.fillStyle = '#C89B72'; ctx.beginPath(); ctx.arc(0, -192, 42, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3B2A20';
  if (hair === 'pony') { ctx.beginPath(); ctx.arc(0, -200, 44, Math.PI * 1.02, Math.PI * 1.98); ctx.fill(); ctx.beginPath(); ctx.ellipse(48, -196, 14, 30, 0.5, 0, Math.PI * 2); ctx.fill(); }
  else { ctx.beginPath(); ctx.arc(0, -204, 43, Math.PI * 1.05, Math.PI * 1.95); ctx.fill(); }
  disc(-14, -192, 5, INKP); disc(14, -192, 5, INKP);
  ctx.strokeStyle = INKP; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-12, -174); ctx.quadraticCurveTo(0, -164, 12, -174); ctx.stroke();
  ctx.restore();
}
/** soap bubbles rising from an area (x0..x1 at y), looping; pure function of t */
function bubbles(t, x0, x1, y, n = 16, rise_ = 340) {
  for (let i = 0; i < n; i++) {
    const per = 1.6 + rnd(i * 3.3) * 1.4, ph = ((t + rnd(i * 5.1) * per) % per) / per;
    const bx = lerp(x0, x1, rnd(i * 7.7)) + Math.sin(t * 2 + i) * 14, by = y - ph * rise_, r = 8 + rnd(i * 9.1) * 16;
    const a = Math.min(1, ph * 6, (1 - ph) * 3) * 0.75;
    ring(bx, by, r, 'rgba(236,230,217,0.85)', 3, a); disc(bx - r * 0.35, by - r * 0.35, r * 0.2, 'rgba(236,230,217,0.9)', a);
  }
}
/** money report card; origin = top-left. rows: [{ label, val, k, lk, hl, valColor }] ; div: row index above which a bold rule is drawn */
function card(x, y, w, h, { title, sub, rows = [], div = 1, alpha = 1, rot = 0, rowH = 150, size = 58 } = {}) {
  if (alpha <= 0) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x + w / 2, y + h / 2); ctx.rotate(rot); ctx.translate(-w / 2, -h / 2);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(12, 16, w, h, 18); ctx.fill();
  ctx.fillStyle = PAPER; rr(0, 0, w, h, 18); ctx.fill();
  ctx.fillStyle = C.amber; rr(0, 0, w, 18, [18, 18, 0, 0]); ctx.fill();
  if (title) text(title, 44, 96, { f: FONT.serif(900), size: 56, color: INKP });
  if (sub) text(sub, 44, 150, { f: FONT.sans(800), size: 40, color: '#6B655A' });
  const top = 200;
  rows.forEach((r, i) => {
    const ry = top + i * rowH + rowH * 0.55;
    if (r.hl > 0) { ctx.save(); ctx.globalAlpha *= r.hl; ctx.fillStyle = 'rgba(242,181,68,0.35)'; rr(24, ry - rowH * 0.45, w - 48, rowH * 0.8, 14); ctx.fill(); ctx.restore(); }
    ctx.strokeStyle = 'rgba(42,47,54,0.18)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(40, ry + rowH * 0.42); ctx.lineTo(w - 40, ry + rowH * 0.42); ctx.stroke();
    if (i === div) { ctx.strokeStyle = INKP; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(40, ry - rowH * 0.55 + 6); ctx.lineTo(w - 40, ry - rowH * 0.55 + 6); ctx.stroke(); }
    const la = r.lk ?? 1; if (la > 0) text(r.label, 44, ry + 18, { f: FONT.sans(800), size, color: r.labelColor || INKP, alpha: la });
    if (r.val && r.k > 0) {
      ctx.save(); ctx.font = FONT.mono(700).replace('SIZE', size + 6); const tw = ctx.measureText(r.val).width;
      ctx.beginPath(); ctx.rect(w - 44 - tw - 10, ry - size, (tw + 20) * E.pen(clamp(r.k)), size * 1.5); ctx.clip();
      text(r.val, w - 44, ry + 20, { f: FONT.mono(700), size: size + 6, color: r.valColor || INKP, align: 'right' }); ctx.restore();
    }
  });
  ctx.restore();
}
function soap(x, y, s, alpha = 1) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  ctx.fillStyle = C.cool; rr(-30, -70, 60, 90, 14); ctx.fill(); ctx.fillStyle = '#5A7CA8'; ctx.fillRect(-10, -96, 20, 28); ctx.fillRect(-10, -96, 34, 10);
  ctx.fillStyle = PAPER; rr(-20, -46, 40, 34, 6); ctx.fill(); ctx.restore();
}
function towel(x, y, s, alpha = 1) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  ctx.fillStyle = C.amber; rr(-44, -60, 88, 80, 10); ctx.fill(); ctx.fillStyle = '#C8902E'; ctx.fillRect(-44, -10, 88, 10); ctx.fillRect(-44, 4, 88, 6); ctx.restore();
}
/** office tower for a made-up company; origin = ground centre */
function tower(x, y, s, alpha = 1) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  ctx.fillStyle = '#3A424C'; ctx.fillRect(-110, -560, 220, 560); ctx.fillStyle = '#2E353D'; ctx.fillRect(110, -360, 90, 360);
  ctx.fillStyle = 'rgba(236,230,217,0.75)'; for (let r = 0; r < 11; r++) for (let c = 0; c < 4; c++) if (rnd(r * 9 + c) > 0.25) ctx.fillRect(-88 + c * 48, -530 + r * 46, 28, 24);
  ctx.fillStyle = C.desk; ctx.fillRect(-28, -70, 56, 70); ctx.restore();
}
/** cash box, lid open; origin = bottom centre */
function cashBox(x, y, s, lidA = 0.7, alpha = 1) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  ctx.save(); ctx.translate(-200, -230); ctx.rotate(-lidA); ctx.fillStyle = '#4A535E'; rr(0, -16, 400, 30, 8); ctx.fill(); ctx.restore();
  for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(-150 + i * 100, -236); ctx.rotate((rnd(i) - 0.5) * 0.3); ctx.fillStyle = PAPER; rr(-46, -30, 92, 52, 6); ctx.fill(); ctx.strokeStyle = C.amber; ctx.lineWidth = 3; rr(-40, -24, 80, 40, 5); ctx.stroke(); ctx.restore(); }
  ctx.fillStyle = '#5B6570'; rr(-210, -230, 420, 230, 18); ctx.fill(); ctx.fillStyle = '#4A535E'; ctx.fillRect(-210, -150, 420, 12);
  ctx.restore();
}
/** a small report sheet icon; origin = centre */
function sheet(x, y, s, alpha = 1, rot = 0) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  ctx.fillStyle = PAPER; rr(-40, -52, 80, 104, 8); ctx.fill(); ctx.fillStyle = C.amber; ctx.fillRect(-40, -52, 80, 12);
  ctx.fillStyle = 'rgba(42,47,54,0.5)'; for (let i = 0; i < 3; i++) ctx.fillRect(-26, -22 + i * 22, 52 - i * 8, 8); ctx.restore();
}

export function buildShots() {
  const shots = [], cues = [], add = (s) => shots.push(s), cue = (t, type, o = {}) => cues.push({ t, type, ...o });
  const W_ = (w, i, n = 0) => { const hits = lineWords(i).filter((x) => String(x.w).toLowerCase().replace(/[^a-z']/g, '') === w); if (!hits[n]) throw new Error(`exact word ${w} not in line ${i}`); return hits[n].s; };

  // ---------------------------------------------------------------- timing (all on the accepted take)
  const tCompany0 = W_('company', 0), tMoney0 = W_('money', 0);
  const tCars1 = W_('cars', 1), tTen1 = W_('ten', 1, 0), tTen1b = W_('ten', 1, 1), tEach1 = W_('each', 1);
  const tHow2 = W_('how', 2), tMake2 = W_('make', 2);
  const tHundred = W_('hundred', 3), tSoap = W_('soap', 3), tTowels = W_('towels', 3), tForty = W_('forty', 3);
  const tSixty = W_('sixty', 4), tProfit4 = W_('profit', 4);
  const tEarn5 = W_('earnings', 5), tReport5 = W_('report', 5);
  const tEarn6 = W_('earnings', 6), tAnother = W_('another', 6), tProfit6 = W_('profit', 6);
  const tEvery = W_('every', 7), tMonths = W_('months', 7), tIn7 = W_('in', 7), tOut7 = W_('out', 7), tWhats7 = W_("what's", 7);
  const tUS = W_('us', 8), tAnyone = W_('anyone', 8), tFree = W_('free', 8);
  const tGoes = W_('goes', 9), tComes = W_('comes', 9), tThats9 = W_("that's", 9), tLoss = W_('loss', 9);
  const tReport10 = W_('report', 10), tJump = W_('jump', 10), tDrop = W_('drop', 10);
  const tIn11 = W_('in', 11), tWhats11 = W_("what's", 11), tLeft11 = W_('left', 11);

  // ---------------------------------------------------------------- 1. HOOK (line 0): a car wash already scrubbing a car
  add({ id: 'hook', at: 0, noBubble: true, note: 'frame 0: car wash; blue car, Maya scrubbing with a sponge (moving), bubbles rising, bucket, wooden sign "Car wash $10"; headline "Really making / money?" from frame 0; big amber "$?" rises over the car roof on "money"',
    draw(lt, d, t) {
      fillAll(C.desk);
      hookHeadline('Really making', 'money?', { y: 250, size: 100 });
      ctx.fillStyle = '#14171A'; ctx.fillRect(0, 1290, 1080, 70);
      ctx.fillStyle = WOOD_D; ctx.fillRect(176, 640, 18, 470);
      ctx.save(); ctx.translate(185, 640); ctx.rotate(Math.sin(t * 1.6) * 0.02); ctx.fillStyle = WOOD; rr(-130, -70, 260, 150, 16); ctx.fill(); ctx.strokeStyle = WOOD_D; ctx.lineWidth = 6; ctx.stroke();
      text('Car wash', 0, -10, { f: FONT.serif(900, true), size: 50, color: PAPER, align: 'center' }); text('$10', 0, 56, { f: FONT.mono(700), size: 50, color: C.amber, align: 'center' }); ctx.restore();
      ctx.fillStyle = '#5B6570'; ctx.beginPath(); ctx.moveTo(150, 1180); ctx.lineTo(250, 1180); ctx.lineTo(236, 1290); ctx.lineTo(164, 1290); ctx.closePath(); ctx.fill();
      disc(170, 1176, 22, 'rgba(236,230,217,0.85)'); disc(200, 1168, 26, 'rgba(236,230,217,0.85)'); disc(232, 1176, 20, 'rgba(236,230,217,0.85)');
      car(590, 1292, 0.9, { shine: 0.5 + 0.5 * Math.sin(t * 3) });
      bubbles(t, 380, 820, 1060, 18, 360);
      bubbles(t + 0.7, 160, 240, 1160, 5, 200);
      kid(940, 1292, 1.15, { arm: 0.35 + Math.sin(t * 7.5) * 0.25, sponge: true });
      for (let i = 0; i < 5; i++) { const ph = ((t * 0.9 + rnd(i * 4.4)) % 1); disc(470 + i * 70, 1080 + ph * 120, 6, 'rgba(127,167,217,0.8)', 1 - ph); }
      const qa = rise(t, tMoney0 - 0.12, 0.3);
      if (qa.a > 0) text('$?', 610, 900 - qa.dy, { f: FONT.mono(700), size: 170, color: C.amber, align: 'center', alpha: qa.a });
    } });
  cue(0.05, 'slide', { dur: 0.7, gain: 0.06 }); cue(tCompany0 - 0.05, 'tock', { gain: 0.1 }); cue(tMoney0 - 0.1, 'pop', { gain: 0.2 });

  // ---------------------------------------------------------------- 2. TALLY (line 1): ten cars, ten dollars each
  const GX = 230, GY = 640, GDX = 190, GDY = 330;
  add({ id: 'tally', at: L(1) - 0.05, note: 'cut; header "MAYA\'S CAR WASH / Ten cars today"; ten mini cars fill a 5x2 grid one by one around "ten cars"; a "$10" chip pops on each car on "ten dollars each"; "10 cars" then "$10 each" line under the grid',
    draw(lt, d, t) {
      fillAll(C.desk);
      header("MAYA'S CAR WASH", 'Ten cars today', 1, { maxW: 600 });
      for (let i = 0; i < 10; i++) {
        const r = Math.floor(i / 5), c = i % 5, x = GX + c * GDX - 70, y = GY + r * GDY;
        const k = E.out3(seg(t, L(1) + 0.05 + i * 0.16, L(1) + 0.3 + i * 0.16));
        miniCar(x + (1 - k) * -60, y, 1.05, k);
        const tk = rise(t, tTen1b - 0.1 + i * 0.05, 0.2);
        if (tk.a > 0) chip('$10', x, y + 90 - tk.dy, { size: 40, align: 'center', alpha: tk.a });
      }
      const na = rise(t, tTen1 - 0.1);
      if (na.a > 0) text('10 cars', 540, 1240, { f: FONT.mono(700), size: 56, color: C.ink, align: 'center', alpha: na.a * (1 - seg(t, tEach1 - 0.3, tEach1 - 0.1)) });
      const ea = rise(t, tEach1 - 0.1);
      if (ea.a > 0) text('$10 each', 540, 1240, { f: FONT.mono(700), size: 56, color: C.amber, align: 'center', alpha: ea.a });
    } });
  cue(L(1), 'slide', { dur: 0.4, gain: 0.07 }); cue(tTen1 - 0.2, 'slide', { dur: 0.7, gain: 0.05 }); cue(tTen1b - 0.05, 'tock', { gain: 0.12 });

  // ---------------------------------------------------------------- 3. GUESS (line 2): how much did she make?
  add({ id: 'guess', at: L(2) - 0.05, note: 'cut; header "QUICK GUESS / How much did she make?"; open cash box with bills; "10 x $10 = ?" on "how much"; "$ ?" on the box; countdown ring "Guess!" fills through the pause',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('QUICK GUESS', 'How much did she make?', 1, { maxW: 600 });
      const wob = Math.sin(t * 9) * 0.05 * (1 - seg(t, L(2), L(2) + 0.8));
      cashBox(540, 1240, 1.25, 0.6 + wob);
      text('$ ?', 540, 1120, { f: FONT.mono(700), size: 72, color: C.ink, align: 'center' });
      const ha = rise(t, tHow2 - 0.12);
      if (ha.a > 0) text('10 × $10 = ?', 540, 620 + ha.dy, { f: FONT.mono(700), size: 80, color: C.amber, align: 'center', alpha: ha.a });
      const ck = seg(t, tMake2 + 0.1, L(3) - 0.05);
      if (t > tMake2) {
        ctx.save(); ctx.strokeStyle = C.faint; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(866, 860, 80, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = C.amber; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(866, 860, 80, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ck); ctx.stroke(); ctx.restore();
        text("Guess!", 866, 875, { f: FONT.sans(900), size: 40, color: C.ink, align: 'center' });
      }
    } });
  cue(L(2), 'slide', { dur: 0.4, gain: 0.07 }); cue(tHow2 - 0.08, 'pop', { gain: 0.16 }); cue(tMake2 + 0.15, 'tock', { gain: 0.08 });

  // ---------------------------------------------------------------- 4. ANSWER (lines 3-4): Maya's report card
  add({ id: 'answer', at: L(3) - 0.05, note: 'cut; header "THE ANSWER / Not all of it"; Maya\'s report card: "Money in $100" on "hundred"; soap + towel icons on "soap"/"towels"; "Money out -$40" on "forty"; line 4 (same shot): "What\'s left $60" on "sixty" (row highlight); stamp "Profit" on "profit" (the one stamp)',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('THE ANSWER', 'Not all of it', 1, { maxW: 600 });
      const ca = rise(t, L(3) - 0.05, 0.3);
      card(110, 470 - ca.dy, 860, 700, { title: "Maya's car wash", sub: 'Report card · today', alpha: ca.a, div: 2, rows: [
        { label: 'Money in', val: '$100', k: seg(t, tHundred - 0.15, tHundred + 0.3) },
        { label: 'Money out', val: '−$40', k: seg(t, tForty - 0.15, tForty + 0.3), lk: seg(t, tSoap - 0.3, tSoap) },
        { label: "What's left", val: '$60', k: seg(t, tSixty - 0.15, tSixty + 0.3), lk: seg(t, tSixty - 0.4, tSixty - 0.1), hl: seg(t, tSixty, tSixty + 0.3), valColor: BROWN },
      ] });
      soap(500, 922 - ca.dy, 0.7, rise(t, tSoap - 0.1).a); towel(585, 922 - ca.dy, 0.7, rise(t, tTowels - 0.1).a);
      if (t >= tProfit4 - 0.1) stamp('Profit', tProfit4 - 0.1, t, { x: 700, y: 1250, size: 80, rot: -0.06 });
    } });
  cue(L(3), 'slide', { dur: 0.4, gain: 0.07 }); cue(tHundred - 0.1, 'tock', { gain: 0.12 }); cue(tSoap - 0.08, 'pop', { gain: 0.1 }); cue(tForty - 0.1, 'tock', { gain: 0.12 });
  cue(tSixty - 0.1, 'tock', { gain: 0.14 }); cue(tProfit4 - 0.05, 'thud', { gain: 0.28 });

  // ---------------------------------------------------------------- 5. BIG COMPANIES (lines 5-6): the earnings report; earnings = profit
  add({ id: 'company', at: L(5) - 0.05, note: 'cut; header "BIG COMPANIES / Do the same"; office tower "Made-up Co." (left); on "earnings report" a report sheet slides out to the right (rows Money in / Money out / What\'s left); line 6 (same shot): pen circle round "Earnings" on "earnings", "=" then chip "Earnings = Profit" on "profit"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('BIG COMPANIES', 'Do the same', 1, { maxW: 600 });
      const ta = rise(t, L(5) - 0.05, 0.3);
      tower(250, 1215 - ta.dy, 1.0, ta.a);
      text('Made-up Co.', 250, 625 - ta.dy, { f: FONT.sans(800), size: 46, color: C.amber, align: 'center', alpha: ta.a });
      const sk = E.cam(seg(t, tEarn5 - 0.45, tReport5 + 0.1));
      if (sk > 0) {
        const x = lerp(250, 520, sk), a = clamp(sk * 3);
        card(x, 700, 470, 520, { title: 'Earnings', sub: 'report', alpha: a, rot: lerp(0.15, 0.03, sk), div: 2, rowH: 100, size: 40, rows: [
          { label: 'Money in' }, { label: 'Money out' }, { label: "What's left" } ] });
      }
      if (t > tEarn6 - 0.15) penCircle(700, 772, 140, 46, E.pen(seg(t, tEarn6 - 0.15, tEarn6 + 0.35)), C.amber, 7, 21);
      const pa = rise(t, tProfit6 - 0.15);
      if (pa.a > 0) chip('Earnings = Profit', 540, 1290 + pa.dy, { f: FONT.serif(900), size: 64, align: 'center', alpha: pa.a });
      const aa = rise(t, tAnother - 0.1); if (aa.a > 0 && pa.a < 1) text('=', 540, 1310, { f: FONT.mono(700), size: 70, color: C.amber, align: 'center', alpha: aa.a * (1 - pa.a) });
    } });
  cue(L(5), 'slide', { dur: 0.4, gain: 0.07 }); cue(tEarn5 - 0.4, 'slide', { dur: 0.6, gain: 0.07 }); cue(tEarn6 - 0.1, 'tock', { gain: 0.1 }); cue(tProfit6 - 0.1, 'pop', { gain: 0.18 });

  // ---------------------------------------------------------------- 6. HOW OFTEN (line 7): usually every three months; money in, money out, what's left
  const YS = { x0: 110, x1: 970, y: 580 };
  add({ id: 'often', at: L(7) - 0.05, note: 'cut; header "HOW OFTEN / Usually every three months"; a year strip (12 month letters, 4 blocks); a mini report drops on each block in turn on "every three months"; a card below whose three rows light up on "money in", "money out", "what\'s left"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('HOW OFTEN', 'Usually every three months', 1, { maxW: 600 });
      const bw = (YS.x1 - YS.x0) / 4, M = 'JFMAMJJASOND';
      for (let q = 0; q < 4; q++) {
        ctx.fillStyle = q % 2 ? '#1A1E23' : '#20252B'; rr(YS.x0 + q * bw + 4, YS.y, bw - 8, 90, 14); ctx.fill();
        for (let m = 0; m < 3; m++) text(M[q * 3 + m], YS.x0 + q * bw + bw * (m + 0.5) / 3, YS.y + 62, { f: FONT.mono(600), size: 44, color: C.muted, align: 'center' });
        const dk = E.out3(seg(t, tEvery - 0.25 + q * 0.28, tEvery + 0.05 + q * 0.28));
        sheet(YS.x0 + q * bw + bw / 2, lerp(YS.y - 140, YS.y - 60, dk), 0.95, dk, (q % 2 ? 0.08 : -0.08));
      }
      const la = rise(t, tMonths - 0.1);
      if (la.a > 0) text('One year', YS.x0, YS.y + 140 + la.dy, { f: FONT.sans(800), size: 44, color: C.muted, alpha: la.a });
      const hl = (a, b) => seg(t, a - 0.12, a + 0.1) * (1 - seg(t, b - 0.15, b));
      card(170, 800, 740, 480, { title: 'Every report', div: 2, rowH: 92, size: 46, rows: [
        { label: 'Money in', hl: hl(tIn7 - 0.2, tOut7 - 0.2) },
        { label: 'Money out', hl: hl(tOut7 - 0.2, tWhats7) },
        { label: "What's left", hl: seg(t, tWhats7 - 0.12, tWhats7 + 0.1) },
      ] });
    } });
  cue(L(7), 'slide', { dur: 0.4, gain: 0.07 }); for (let q = 0; q < 4; q++) cue(tEvery + 0.02 + q * 0.28, 'tock', { gain: 0.08 });
  cue(tIn7 - 0.15, 'pop', { gain: 0.1 }); cue(tOut7 - 0.15, 'pop', { gain: 0.1 }); cue(tWhats7 - 0.1, 'pop', { gain: 0.12 });

  // ---------------------------------------------------------------- 7. FREE (line 8): in the US, anyone can read it for free
  add({ id: 'free', at: L(8) - 0.05, note: 'cut; header "IN THE US / Free for anyone"; a cork notice board with the report pinned; five people rise in front of it on "anyone"; a "$0" tag swings from the pin on "free"; muted "Filed with the SEC · free on its EDGAR site"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('IN THE US', 'Free for anyone', 1, { maxW: 600 });
      ctx.fillStyle = CORK_D; rr(150, 470, 780, 560, 20); ctx.fill(); ctx.fillStyle = CORK; rr(172, 492, 736, 516, 12); ctx.fill();
      for (let i = 0; i < 40; i++) disc(190 + rnd(i * 2.2) * 700, 510 + rnd(i * 3.7) * 480, 3, 'rgba(90,66,40,0.45)');
      card(355, 540, 370, 380, { title: 'Earnings', sub: 'Made-up Co.', rot: -0.04, div: 9, rows: [] });
      disc(540, 552, 14, C.amber);
      const fk = seg(t, tFree - 0.2, tFree + 0.1), sw = fk > 0 ? Math.sin((t - tFree) * 6) * 0.25 * Math.exp(-1.2 * Math.max(0, t - tFree)) : 0;
      if (fk > 0) { ctx.save(); ctx.globalAlpha = E.out3(fk); ctx.translate(560, 560); ctx.rotate(-0.5 + sw);
        ctx.strokeStyle = PAPER_D; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 210); ctx.stroke();
        chip('$0', 0, 250, { size: 60, align: 'center', bg: C.amber, fg: C.desk }); ctx.restore(); }
      const shirts = ['#3A3424', '#2F3A46', '#4A3A44', '#34403A', '#3E3A2E'];
      for (let i = 0; i < 5; i++) { const pa = rise(t, tAnyone - 0.25 + i * 0.08, 0.3); kid(230 + i * 155, 1290 + pa.dy * 3, 0.72, { shirt: shirts[i], hair: i % 2 ? 'short' : 'pony', alpha: pa.a, arm: -1.2 }); }
      const ua = rise(t, tUS - 0.1);
      if (ua.a > 0) text('Filed with the SEC · free on EDGAR', 540, 1082 + ua.dy, { f: FONT.sans(700), size: 40, color: C.muted, align: 'center', alpha: ua.a });
    } });
  cue(L(8), 'slide', { dur: 0.4, gain: 0.07 }); cue(tAnyone - 0.2, 'slide', { dur: 0.5, gain: 0.05 }); cue(tFree - 0.1, 'pop', { gain: 0.18 });

  // ---------------------------------------------------------------- 8. LOSS (line 9): more out than in
  add({ id: 'loss', at: L(9) - 0.05, note: 'cut; header "A SLOW WEEK / More out than in"; report card: "Money out -$70" on "goes out", "Money in $50" on "comes in", "What\'s left -$20" on "that\'s" + pen circle + amber chip "Loss" on "loss" (amber: a loss is not a price move)',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('A SLOW WEEK', 'More out than in', 1, { maxW: 600 });
      card(110, 470, 860, 700, { title: "Maya's car wash", sub: 'Report card · a slow week', div: 2, rows: [
        { label: 'Money in', val: '$50', k: seg(t, tComes - 0.15, tComes + 0.3) },
        { label: 'Money out', val: '−$70', k: seg(t, tGoes - 0.15, tGoes + 0.3) },
        { label: "What's left", val: '−$20', k: seg(t, tThats9 - 0.1, tThats9 + 0.3), valColor: BROWN },
      ] });
      if (t > tLoss - 0.2) penCircle(800, 1015, 130, 62, E.pen(seg(t, tLoss - 0.2, tLoss + 0.3)), C.amber, 7, 31);
      const la = rise(t, tLoss - 0.12);
      if (la.a > 0) chip('Loss', 800, 1250 + la.dy, { f: FONT.serif(900), size: 72, align: 'center', alpha: la.a });
    } });
  cue(L(9), 'slide', { dur: 0.4, gain: 0.07 }); cue(tGoes - 0.1, 'tock', { gain: 0.12 }); cue(tComes - 0.1, 'tock', { gain: 0.12 }); cue(tLoss - 0.1, 'thud', { gain: 0.16 });

  // ---------------------------------------------------------------- 9. REPORT DAY (line 10): the price can jump, or drop
  const { candles: CC } = buildCandles({ start: 40, seed: 57, legs: [{ to: 41.6, n: 4, counter: 0.4 }, { to: 39.2, n: 4, counter: 0.3 }, { to: 41.0, n: 4, counter: 0.4 }, { to: 40.2, n: 2 }] });
  const BOXC = { x: 50, y: 470, w: 980, h: 840 }, chC = makeChart(CC, BOXC, { decimals: 0 }), NC = CC.length, last = CC[NC - 1].c;
  const VC = chC.fit(0, NC - 1, 0.2, { lo: 33, hi: 48, right: 6 });
  add({ id: 'reportday', at: L(10) - 0.05, trans: 'wipe', note: 'wipe (the one wipe); header "REPORT DAY / The price can move"; hypothetical candle chart "Made-up Co." drifting sideways (Hypothetical example tag); amber dashed vertical "Report day" line on "report day"; dotted possible paths: green "Could jump" on "jump", red "Could drop" on "drop"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('REPORT DAY', 'The price can move', 1, { maxW: 600 });
      chC.draw({ view: VC, reveal: NC });
      text('Made-up Co.', BOXC.x + 34, BOXC.y + 100, { f: FONT.sans(800), size: 40, color: C.amber });
      const rk = seg(t, tReport10 - 0.3, tReport10 + 0.2);
      if (rk > 0) {
        const x = chC.X(NC - 0.3), y0 = chC.Y(44.2), y1 = chC.Y(37.4);
        ctx.save(); ctx.setLineDash([16, 12]); ctx.strokeStyle = C.amber; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, lerp(y1, y0, E.pen(rk))); ctx.stroke(); ctx.restore();
        chip('Report day', x - 16, chC.Y(44.8), { f: FONT.sans(800), size: 40, align: 'right', alpha: seg(rk, 0.5, 1) });
      }
      possibleFuture(chC, [[NC - 1, last], [NC + 0.5, last + 2.5], [NC + 3.5, 46.5]], seg(t, tJump - 0.35, tJump + 0.4), C.bull, 'Could jump');
      possibleFuture(chC, [[NC - 1, last], [NC + 0.5, last - 2.5], [NC + 3.5, 34.5]], seg(t, tDrop - 0.35, tDrop + 0.4), C.bear, 'Could drop');
    } });
  cue(tReport10 - 0.2, 'slide', { dur: 0.4, gain: 0.06 }); cue(tJump - 0.1, 'tock', { gain: 0.12 }); cue(tDrop - 0.1, 'tock', { gain: 0.12 });

  // ---------------------------------------------------------------- 10. QUESTION (line 11): which would you check first?
  add({ id: 'question', at: L(11) - 0.05, trans: 'fade', note: 'fade (the one fade); teacher steps forward (centred); two answer chips "Money in" / "What\'s left" below, each lights amber on its words; big amber "?" after "left"',
    draw(lt, d, t) {
      fillAll(C.desk);
      const ik = seg(t, tIn11 - 0.4, tIn11 - 0.1) * (1 - seg(t, tWhats11 - 0.25, tWhats11 - 0.05)), wk = seg(t, tWhats11 - 0.15, tWhats11 + 0.1);
      const a0 = rise(t, L(11) + 0.1, 0.3);
      chip('Money in', 270, 1000 + a0.dy, { f: FONT.sans(900), size: 64, align: 'center', alpha: a0.a, bg: ik > 0.5 ? C.amber : C.panelEdge, fg: ik > 0.5 ? C.desk : C.ink, pad: 26 });
      chip("What's left", 790, 1000 + a0.dy, { f: FONT.sans(900), size: 64, align: 'center', alpha: a0.a, bg: wk > 0.5 ? C.amber : C.panelEdge, fg: wk > 0.5 ? C.desk : C.ink, pad: 26 });
      text('or', 530, 1018, { f: FONT.serif(700, true), size: 50, color: C.muted, align: 'center', alpha: a0.a });
      const qa = rise(t, tLeft11 + 0.15, 0.3);
      if (qa.a > 0) text('?', 540, 1290 - qa.dy, { f: FONT.serif(900, true), size: 170, color: C.amber, align: 'center', alpha: qa.a });
    } });
  cue(tIn11 - 0.3, 'tock', { gain: 0.1 }); cue(tWhats11 - 0.1, 'tock', { gain: 0.1 }); cue(tLeft11 + 0.2, 'pop', { gain: 0.18 });

  // ---------------------------------------------------------------- presenter: enters after the hook, glances at the scene, steps forward for the question
  const bubble = [
    { t: L(1) + 0.1, ...BUB, enter: true },
    { t: L(1) + 0.9, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(2) + 0.2, ...BUB, look: 'cam', dur: 0.3 },
    { t: L(3) + 0.3, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(5) + 0.2, ...BUB, look: 'cam', dur: 0.3 },
    { t: L(7) + 0.3, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(8) + 0.2, ...BUB, look: 'cam', dur: 0.3 },
    { t: L(10) + 0.3, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(11) + 0.3, ...BUB_CENTER, look: 'cam', dur: 0.8 },
  ];
  return { shots, cues, bubble };
}
