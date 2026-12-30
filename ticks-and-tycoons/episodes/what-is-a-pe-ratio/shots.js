// tt-0036 "Is a $100 stock expensive?" (the P/E ratio: price compared with one year of profit)
// Main device: YEARS OF PROFIT AS COINS. Each coin is one year of profit; the P/E is how many coins (years) fill the price.
// The gumball machines, their prices and profits, the made-up company and every chart are a hypothetical example.
import { ctx, C, FONT, lerp, clamp, seg, E, rr, rnd, fillAll, text, chip, penStroke, penCircle, rise, measure } from './core/lib.js';
import { L, lineWords } from './core/timing.js';
import { buildCandles, makeChart } from './core/chart.js';
import { BUB, BUB_CENTER, header, hookHeadline, stamp } from './core/scene.js';

// ---------------------------------------------------------------- drawing helpers
const BRONZE = '#A8792C', BRONZE_D = '#7E5A20', BLUE = '#4F6E94', BLUE_D = '#3C5675', METAL = '#8A8F96', METAL_D = '#5B6570',
  PAPER = '#E9E1CF', INKP = '#2A2F36', COIN = '#F2B544', COIN_D = '#B9852A';
const BALLS = ['#F2B544', '#7FA7D9', '#ECE6D9', '#C98A3A', '#5A7CA8', '#D9CDB4'];
function disc(x, y, r, color, alpha = 1) { if (alpha <= 0 || r <= 0) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
function ring(x, y, r, color, w, alpha = 1, dash = null) { if (alpha <= 0) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.strokeStyle = color; ctx.lineWidth = w; if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }

/** gumball machine; origin = ground centre; s = scale (1 = about 680 tall) */
function machine(x, y, s, { body = BRONZE, dark = BRONZE_D, price = '', alpha = 1, t = 0, jig = 0, seed = 1 } = {}) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(0, -4, 190, 18, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = dark; rr(-150, -60, 300, 60, 14); ctx.fill();
  ctx.fillStyle = body; ctx.beginPath(); ctx.moveTo(-120, -60); ctx.lineTo(-100, -300); ctx.lineTo(100, -300); ctx.lineTo(120, -60); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#15181C'; rr(-46, -150, 92, 56, 12); ctx.fill(); ctx.fillStyle = dark; ctx.fillRect(-46, -108, 92, 14);
  ctx.save(); ctx.beginPath(); ctx.arc(0, -460, 170, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = 'rgba(20,24,28,0.9)'; ctx.fillRect(-180, -640, 360, 360);
  for (let i = 0; i < 46; i++) {
    const row = Math.floor(i / 8), col = i % 8, bx = -150 + col * 42 + (row % 2) * 21 + (rnd(seed * 11 + i) - 0.5) * 8,
      by = -312 - row * 38 + (rnd(seed * 7 + i) - 0.5) * 6 + Math.sin(t * 9 + i) * jig * 5;
    disc(bx, by, 20, BALLS[Math.floor(rnd(seed * 3 + i) * BALLS.length)]); disc(bx - 7, by - 7, 5, 'rgba(255,255,255,0.35)');
  }
  ctx.restore();
  ring(0, -460, 170, 'rgba(236,230,217,0.55)', 6);
  ctx.save(); ctx.strokeStyle = 'rgba(236,230,217,0.35)'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, -460, 140, -2.6, -1.9); ctx.stroke(); ctx.restore();
  ctx.fillStyle = dark; rr(-60, -652, 120, 40, 12); ctx.fill(); ctx.fillStyle = body; rr(-30, -680, 60, 34, 10); ctx.fill();
  ctx.fillStyle = dark; rr(-110, -310, 220, 26, 10); ctx.fill();
  ctx.restore();
  if (price) chip(price, x, y - 215 * s, { f: FONT.mono(700), size: Math.round(66 * s), align: 'center', bg: PAPER, fg: INKP, alpha, pad: Math.round(18 * s) });
}
/** a coin = one year of profit; origin = centre */
function coin(x, y, r, label = '', alpha = 1, { dashed = false } = {}) {
  if (alpha <= 0) return;
  if (dashed) { ring(x, y, r, C.cool, 5, alpha, [10, 8]); if (label) text(label, x, y + r * 0.22, { f: FONT.mono(700), size: Math.round(r * 0.6), color: C.cool, align: 'center', alpha }); return; }
  disc(x, y + r * 0.12, r, COIN_D, alpha); disc(x, y, r, COIN, alpha); ring(x, y, r * 0.78, COIN_D, Math.max(2, r * 0.07), alpha * 0.8);
  if (label) text(label, x, y + r * 0.22, { f: FONT.mono(700), size: Math.round(r * 0.6), color: INKP, align: 'center', alpha });
}
/** the yearly profit coin of a machine: rolls out of the chute (k: 0..1) to the upper left of the globe, "a year" above it */
function yearCoin(x, gy, s, label, k, la, r = 62) {
  if (k <= 0) return; const ex = x - 205 * s, ey = gy - 640 * s, sx = x, sy = gy - 122 * s;
  const cx = lerp(sx, ex, E.out3(k)), cy = lerp(sy, ey, E.out3(k)) - Math.sin(k * Math.PI) * 60 * s;
  coin(cx, cy, r * s, label, clamp(k * 2));
  if (la > 0) text('a year', ex, ey - (r + 30) * s, { f: FONT.sans(800), size: Math.max(36, Math.round(50 * s)), color: C.amber, align: 'center', alpha: la });
}

export function buildShots() {
  const shots = [], cues = [], add = (s) => shots.push(s), cue = (t, type, o = {}) => cues.push({ t, type, ...o });
  const W_ = (w, i, n = 0) => { const hits = lineWords(i).filter((x) => String(x.w).toLowerCase().replace(/[^a-z']/g, '') === w); if (!hits[n]) throw new Error(`exact word ${w} not in line ${i}`); return hits[n].s; };

  // ---------------------------------------------------------------- timing (all on the accepted take)
  const tExp0 = W_('expensive', 0), tStock0 = W_('stock', 0);
  const tHund1 = W_('hundred', 1), tTen1 = W_('ten', 1), tYear1 = W_('year', 1);
  const tThirty2 = W_('thirty', 2), tOne2 = W_('one', 2, 1), tYear2 = W_('year', 2);
  const tGuess3 = W_('guess', 3), tPric3 = W_('pricier', 3);
  const tDiv4 = W_('divide', 4), tPrice4 = W_('price', 4), tYear4 = W_('year', 4);
  const tHund5 = W_('hundred', 5), tTenA = W_('ten', 5, 0), tTenB = W_('ten', 5, 1), tThirtyA = W_('thirty', 5, 0), tOne5 = W_('one', 5), tThirtyB = W_('thirty', 5, 1);
  const tStock6 = W_('stock', 6), tPE6 = W_('pe', 6), tPrice6 = W_('price', 6), tEarn6 = W_('earnings', 6), tProf6 = W_('profit', 6);
  const tYears7 = W_('years', 7), tPay7 = W_('pay', 7), tIf7 = W_('if', 7), tSame7 = W_('same', 7);
  const tCheap8 = W_('cheap', 8), tStill8 = W_('still', 8), tExp8 = W_('expensive', 8);
  const tHigh9 = W_('high', 9), tExpect9 = W_('expect', 9), tGrow9 = W_('grow', 9);
  const tDid10 = W_('did', 10), tThirty10 = W_('thirtydollar', 10), tMach10 = W_('machine', 10);

  // ---------------------------------------------------------------- 1. HOOK (line 0): a split-flap price board flipping to $100
  const FL = ['$', '1', '0', '0'], FX0 = 255, GLY = '0123456789$';
  add({ id: 'hook', at: 0, noBubble: true, note: 'frame 0: split-flap price board "Made-up Co. · 1 share", four flaps flipping and landing on "$100" one by one (moving from frame 0); headline "Is $100 / expensive?"; "Price of one share" on "stock"; amber pen circle round "$100" on "expensive"',
    draw(lt, d, t) {
      fillAll(C.desk);
      hookHeadline('Is $100', 'expensive?', { y: 270, size: 110 });
      ctx.fillStyle = '#14171A'; rr(70, 560, 940, 600, 30); ctx.fill(); ctx.strokeStyle = C.panelEdge; ctx.lineWidth = 3; ctx.stroke();
      text('Made-up Co. · 1 share', 540, 650, { f: FONT.sans(800), size: 50, color: C.muted, align: 'center' });
      for (let i = 0; i < 4; i++) {
        const x = FX0 + i * 190, y = 720, w = 170, h = 300, settle = 0.3 + i * 0.22;
        const flipping = t < settle, ph = (t * 14 + i * 0.37) % 1;
        const ch = flipping ? GLY[Math.floor(rnd(Math.floor(t * 14) * 7 + i * 13) * GLY.length)] : FL[i];
        ctx.fillStyle = '#1E2328'; rr(x - w / 2, y, w, h, 16); ctx.fill();
        const sy = flipping ? Math.abs(Math.cos(ph * Math.PI)) : 1;
        ctx.save(); ctx.translate(x, y + h / 2); ctx.scale(1, Math.max(0.08, sy)); text(ch, 0, 78, { f: FONT.mono(700), size: 220, color: C.ink, align: 'center' }); ctx.restore();
        ctx.fillStyle = C.desk; ctx.fillRect(x - w / 2, y + h / 2 - 3, w, 6);
        disc(x - w / 2 + 10, y + h / 2, 6, METAL_D); disc(x + w / 2 - 10, y + h / 2, 6, METAL_D);
      }
      const sa = rise(t, tStock0 - 0.15);
      if (sa.a > 0) text('Price of one share', 540, 1110 - sa.dy, { f: FONT.mono(600), size: 44, color: C.muted, align: 'center', alpha: sa.a });
      if (t > tExp0 - 0.15) penCircle(540, 870, 430, 190, E.pen(seg(t, tExp0 - 0.15, tExp0 + 0.45)), C.amber, 8, 7);
    } });
  for (let i = 0; i < 4; i++) cue(0.3 + i * 0.22, 'tock', { gain: 0.08 });
  cue(0.02, 'slide', { dur: 0.9, gain: 0.05 }); cue(tExp0 - 0.1, 'slide', { dur: 0.6, gain: 0.08 });

  // ---------------------------------------------------------------- 2. MACHINES (lines 1-2): $100 makes $10 a year; $30 makes $1 a year
  add({ id: 'machines', at: L(1) - 0.05, note: 'cut; header "MACHINE 1 / Costs $100" -> "TWO MACHINES / Price and profit"; bronze gumball machine with "$100" plate on "hundred"; on "ten a year" a "$10" coin rolls out of the chute, "a year" above it; line 2 (carry): machine 1 slides left and shrinks, blue machine 2 slides in with "$30" plate on "thirty"; on "one dollar a year" a small "$1" coin',
    draw(lt, d, t) {
      fillAll(C.desk);
      const mk = E.cam(seg(t, L(2) - 0.1, L(2) + 0.7));
      if (mk < 0.5) header('MACHINE 1', 'Price and profit', 1 - seg(mk, 0.2, 0.5), { maxW: 600 });
      else header('MACHINE 2', 'Price and profit', seg(mk, 0.5, 0.8), { maxW: 600 });
      const ax = lerp(560, 290, mk), as = lerp(0.95, 0.72, mk), gy = 1290;
      const ma = rise(t, L(1) - 0.05, 0.3);
      machine(ax, gy - ma.dy, as, { price: t > tHund1 - 0.15 ? '$100' : '', alpha: ma.a, t, jig: 1 - seg(t, L(1), L(1) + 1.2), seed: 1 });
      yearCoin(ax, gy, as, '$10', seg(t, tTen1 - 0.35, tTen1 + 0.15), rise(t, tYear1 - 0.15).a);
      if (mk > 0) {
        const bx = lerp(1350, 790, mk);
        machine(bx, gy, 0.72, { body: BLUE, dark: BLUE_D, price: t > tThirty2 - 0.15 ? '$30' : '', t, jig: 1 - seg(t, L(2) + 0.5, L(2) + 1.5), seed: 5 });
        yearCoin(bx, gy, 0.72, '$1', seg(t, tOne2 - 0.35, tOne2 + 0.15), rise(t, tYear2 - 0.15).a, 40);
      }
    } });
  cue(L(1), 'slide', { dur: 0.4, gain: 0.07 }); cue(tHund1 - 0.1, 'tock', { gain: 0.12 }); cue(tTen1 - 0.3, 'pop', { gain: 0.16 });
  cue(L(2) - 0.05, 'slide', { dur: 0.7, gain: 0.07 }); cue(tThirty2 - 0.1, 'tock', { gain: 0.12 }); cue(tOne2 - 0.3, 'pop', { gain: 0.14 });

  // ---------------------------------------------------------------- 3. GUESS (line 3): which one is really pricier?
  add({ id: 'guess', at: L(3) - 0.05, note: 'cut; header "GUESS / Which is really pricier?"; both machines with plates and their yearly coins; a soft spotlight sweeps between the machines through the pause; chips "1" / "2" under them',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('GUESS', 'Which is really pricier?', 1, { maxW: 600 });
      const sw = 0.5 - 0.5 * Math.cos((t - tGuess3) * 2.4), sx = lerp(290, 790, sw), sa = seg(t, tGuess3 - 0.2, tGuess3 + 0.2);
      if (sa > 0) { ctx.save(); ctx.globalAlpha = 0.12 * sa; ctx.fillStyle = C.ink; ctx.beginPath(); ctx.moveTo(510, 430); ctx.lineTo(570, 430); ctx.lineTo(sx + 240, 1240); ctx.lineTo(sx - 240, 1240); ctx.closePath(); ctx.fill(); ctx.restore(); }
      machine(290, 1220, 0.68, { price: '$100', t, seed: 1 }); machine(790, 1220, 0.68, { body: BLUE, dark: BLUE_D, price: '$30', t, seed: 5 });
      yearCoin(290, 1220, 0.68, '$10', 1, 1); yearCoin(790, 1220, 0.68, '$1', 1, 1, 40);
      chip('1', 290, 1290, { f: FONT.sans(900), size: 48, align: 'center', bg: C.panelEdge, fg: C.ink, pad: 26 });
      chip('2', 790, 1290, { f: FONT.sans(900), size: 48, align: 'center', bg: C.panelEdge, fg: C.ink, pad: 26 });
    } });
  cue(L(3), 'slide', { dur: 0.4, gain: 0.07 }); cue(tPric3 + 0.2, 'slide', { dur: 1.0, gain: 0.04 });

  // ---------------------------------------------------------------- 4. DIVIDE (lines 4-5): price ÷ one year of profit -> coins = years
  const CR = 32, CS = 72, AX = 290, BX = 770, BASE = 1200;
  const slot = (cx, i) => [cx - 2 * CS + (i % 5) * CS, BASE - Math.floor(i / 5) * CS];
  add({ id: 'divide', at: L(4) - 0.05, note: 'cut; header "DIVIDE / Price by profit"; formula "Price ÷ 1 year of profit" writes on its words; line 5 (carry): "$100 ÷ $10" and 10 coins drop into a stack (one per year), chip "10 years"; "$30 ÷ $1" and 30 coins, chip "30 years"; stamp "Pricier!" over the 30 stack on the second "thirty" (the one stamp)',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('DIVIDE', 'Price by profit', 1, { maxW: 600 });
      const f1 = rise(t, tPrice4 - 0.15), f2 = rise(t, tDiv4 - 0.1), f3 = rise(t, tYear4 - 0.25);
      const mv = E.cam(seg(t, L(5) - 0.35, L(5) + 0.45)), fy = lerp(800, 510, mv), fs = lerp(104, 64, mv);
      if (f1.a > 0) text('Price', 540, fy - lerp(150, 0, mv) + f1.dy, { f: FONT.serif(900), size: fs, align: 'center', alpha: f1.a * (1 - seg(mv, 0, 0.35)) });
      if (f2.a > 0) text('÷', 540, fy - lerp(20, 0, mv) + f2.dy, { f: FONT.mono(700), size: fs, color: C.amber, align: 'center', alpha: f2.a * (1 - seg(mv, 0, 0.35)) });
      if (f3.a > 0) text('1 year of profit', 540, fy + lerp(120, 0, mv) + f3.dy, { f: FONT.serif(900, true), size: fs, color: C.amber, align: 'center', alpha: f3.a * (1 - seg(mv, 0, 0.35)) });
      const sm = seg(mv, 0.6, 1); if (sm > 0) { text('Price', 110, 510, { f: FONT.serif(900), size: 64, alpha: sm }); text('÷', 330, 510, { f: FONT.mono(700), size: 64, color: C.amber, align: 'center', alpha: sm }); text('1 year of profit', 395, 510, { f: FONT.serif(900, true), size: 64, color: C.amber, alpha: sm }); }
      if (t < L(5)) { const ca = rise(t, tYear4 - 0.25); if (ca.a > 0) { coin(540, 1200 + ca.dy, 60, '$', ca.a * (1 - mv)); } }
      const tEq = Math.max(tHund5 - 0.15, L(5) + 0.45); const ka = rise(t, tEq); if (ka.a > 0) text('1 coin = 1 year of profit', 540, 590 + ka.dy, { f: FONT.sans(700), size: 40, color: C.muted, align: 'center', alpha: ka.a });
      const ea = rise(t, tEq), eb = rise(t, tThirtyA - 0.15);
      if (ea.a > 0) text('$100 ÷ $10', AX, 664 + ea.dy, { f: FONT.mono(700), size: 50, align: 'center', alpha: ea.a });
      if (eb.a > 0) text('$30 ÷ $1', BX, 664 + eb.dy, { f: FONT.mono(700), size: 50, align: 'center', alpha: eb.a });
      for (let i = 0; i < 10; i++) { const k = E.out3(seg(t, tTenA - 0.1 + i * 0.07, tTenA + 0.12 + i * 0.07)); if (k <= 0) continue; const [x, y] = slot(AX, i); coin(x, lerp(y - 120, y, k), CR, '', k); }
      for (let i = 0; i < 30; i++) { const k = E.out3(seg(t, tOne5 - 0.15 + i * 0.03, tOne5 + 0.07 + i * 0.03)); if (k <= 0) continue; const [x, y] = slot(BX, i); coin(x, lerp(y - 120, y, k), CR, '', k); }
      const ya = rise(t, tTenB - 0.12), yb = rise(t, tThirtyB - 0.12);
      if (ya.a > 0) chip('10 years', AX, 1290 + ya.dy, { f: FONT.mono(700), size: 50, align: 'center', alpha: ya.a, bg: C.panelEdge, fg: C.ink });
      if (yb.a > 0) chip('30 years', BX, 1290 + yb.dy, { f: FONT.mono(700), size: 50, align: 'center', alpha: yb.a });
      if (t >= tThirtyB - 0.1) stamp('Pricier!', tThirtyB - 0.1, t, { x: BX, y: 750, size: 64, rot: -0.06 });
    } });
  cue(L(4), 'slide', { dur: 0.4, gain: 0.07 }); cue(tPrice4 - 0.1, 'tock', { gain: 0.1 }); cue(tYear4 - 0.2, 'tock', { gain: 0.1 });
  for (let i = 0; i < 10; i += 3) cue(tTenA + 0.1 + i * 0.07, 'tock', { gain: 0.07 }); for (let i = 0; i < 30; i += 6) cue(tOne5 + 0.05 + i * 0.03, 'tock', { gain: 0.06 });
  cue(tThirtyB - 0.05, 'thud', { gain: 0.26 });

  // ---------------------------------------------------------------- 5. FOR A STOCK (line 6): the P/E
  const { candles: CC } = buildCandles({ start: 24, seed: 36, legs: [{ to: 28.5, n: 6, counter: 0.3 }, { to: 26.2, n: 3, counter: 0.3 }, { to: 31.2, n: 5, counter: 0.3 }, { to: 30.0, n: 2 }] });
  const BOXC = { x: 50, y: 420, w: 980, h: 470 }, chC = makeChart(CC, BOXC, { decimals: 0 }), NC = CC.length, lastC = CC[NC - 1].c;
  const VC = chC.fit(0, NC - 1, 0.15, { lo: 21, hi: 34, right: 2 });
  add({ id: 'stock', at: L(6) - 0.05, trans: 'wipe', note: 'wipe (the one wipe); header "FOR A STOCK / Same idea, one share"; hypothetical candle chart "Made-up Co." ending near $30 with a "$30 a share" level (Hypothetical example tag); card below: big "P/E" + pen circle on "P/E", "Price  $30" on "price", "÷ Earnings  $1" on "earnings", "(profit, 1 year)" and "= 30" on "profit"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('FOR A STOCK', 'Same idea, one share', 1, { maxW: 600 });
      chC.draw({ view: VC, reveal: NC });
      text('Made-up Co.', BOXC.x + 34, BOXC.y + 100, { f: FONT.sans(800), size: 40, color: C.amber });
      chC.level(lastC, seg(t, tStock6 - 0.1, tStock6 + 0.5), {});
      const lv = seg(t, tStock6 + 0.2, tStock6 + 0.5); if (lv > 0) chip('$30 a share', chC.X(0.2), chC.Y(lastC) - 38, { f: FONT.sans(800), size: 36, alpha: lv });
      ctx.fillStyle = C.panel; rr(70, 920, 940, 400, 26); ctx.fill(); ctx.strokeStyle = C.panelEdge; ctx.lineWidth = 2; ctx.stroke();
      const pa = rise(t, tPE6 - 0.15);
      if (pa.a > 0) text('P/E', 230, 1165 + pa.dy, { f: FONT.serif(900), size: 150, color: C.amber, align: 'center', alpha: pa.a });
      if (t > tPE6) penCircle(230, 1115, 150, 105, E.pen(seg(t, tPE6, tPE6 + 0.5)), C.amber, 6, 13);
      const r1 = rise(t, tPrice6 - 0.12), r2 = rise(t, tEarn6 - 0.12), r3 = rise(t, tProf6 - 0.12);
      if (r1.a > 0) { text('Price', 430, 1020 + r1.dy, { f: FONT.sans(800), size: 50, alpha: r1.a }); text('$30', 960, 1020 + r1.dy, { f: FONT.mono(700), size: 54, align: 'right', alpha: r1.a }); }
      if (r2.a > 0) { text('÷ Earnings', 430, 1110 + r2.dy, { f: FONT.sans(800), size: 50, alpha: r2.a }); text('$1', 960, 1110 + r2.dy, { f: FONT.mono(700), size: 54, align: 'right', alpha: r2.a }); }
      if (r3.a > 0) { text('(profit, 1 year)', 430, 1162 + r3.dy, { f: FONT.sans(700), size: 38, color: C.muted, alpha: r3.a });
        ctx.save(); ctx.globalAlpha = r3.a; ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(430, 1200); ctx.lineTo(960, 1200); ctx.stroke(); ctx.restore();
        text('= 30', 960, 1280 + r3.dy, { f: FONT.mono(700), size: 64, color: C.amber, align: 'right', alpha: r3.a }); }
    } });
  cue(tStock6 - 0.05, 'slide', { dur: 0.4, gain: 0.05 }); cue(tPE6 - 0.1, 'pop', { gain: 0.2 }); cue(tPrice6 - 0.08, 'tock', { gain: 0.1 }); cue(tEarn6 - 0.08, 'tock', { gain: 0.1 }); cue(tProf6 - 0.05, 'tock', { gain: 0.12 });

  // ---------------------------------------------------------------- 6. YEARS (line 7): the years of profit you pay for, if profit stays the same
  const BX0 = 110, BX1 = 970, BY = 700, BH = 120;
  add({ id: 'years', at: L(7) - 0.05, note: 'cut; header "WHAT 30 MEANS / Years of profit"; "Price: $30" over a long bar that fills with 30 coin segments (Year 1, 10, 20, 30 ticks) on "years of profit"; "30 years of $1 = $30" on "pay"; on "if profit stays the same" a cool dashed flat line "$1 every year" and a cool chip "If profit stays the same"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('WHAT 30 MEANS', 'Years of profit', 1, { maxW: 600 });
      text('Price: $30', BX0, BY - 40, { f: FONT.mono(700), size: 50 });
      ctx.fillStyle = C.panel; rr(BX0, BY, BX1 - BX0, BH, 20); ctx.fill(); ctx.strokeStyle = C.faint; ctx.lineWidth = 3; ctx.stroke();
      const sw = (BX1 - BX0 - 20) / 30;
      for (let i = 0; i < 30; i++) {
        const k = E.out3(seg(t, tYears7 - 0.2 + i * 0.045, tYears7 + i * 0.045)); if (k <= 0) continue;
        ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = i % 2 ? COIN : COIN_D; rr(BX0 + 10 + i * sw + 2, BY + 12 + (1 - k) * 30, sw - 4, BH - 24, 6); ctx.fill(); ctx.restore();
      }
      [[0, 'Year 1'], [9, '10'], [19, '20'], [29, '30']].forEach(([i, s], j) => { const a = rise(t, tYears7 - 0.1 + i * 0.045); if (a.a > 0) text(s, j === 0 ? BX0 + 10 : BX0 + 10 + (i + 0.5) * sw, BY + BH + 60 + a.dy, { f: FONT.mono(600), size: 40, color: C.muted, align: j === 0 ? 'left' : 'center', alpha: a.a }); });
      const pa = rise(t, tPay7 - 0.12);
      if (pa.a > 0) text('30 years of $1 = $30', 540, 1010 + pa.dy, { f: FONT.mono(700), size: 58, color: C.amber, align: 'center', alpha: pa.a });
      const ia = rise(t, tIf7 - 0.15), lk = seg(t, tIf7 - 0.1, tSame7 + 0.2);
      if (lk > 0) { ctx.save(); ctx.setLineDash([18, 12]); penStroke([[BX0, 1150], [BX1, 1150]], E.pen(lk), C.cool, 6, 9); ctx.restore();
        text('$1 every year', BX1, 1120, { f: FONT.mono(600), size: 40, color: C.cool, align: 'right', alpha: ia.a }); }
      if (ia.a > 0) chip('If profit stays the same', 540, 1260 + ia.dy, { f: FONT.sans(800), size: 50, align: 'center', bg: C.cool, fg: C.desk, alpha: ia.a });
    } });
  cue(L(7), 'slide', { dur: 0.4, gain: 0.07 }); cue(tYears7 - 0.15, 'slide', { dur: 1.3, gain: 0.05 }); cue(tPay7 - 0.1, 'tock', { gain: 0.1 }); cue(tIf7 - 0.1, 'pop', { gain: 0.12 });

  // ---------------------------------------------------------------- 7. CHEAP (line 8): a cheap price can still be expensive
  add({ id: 'cheap', at: L(8) - 0.05, note: 'cut; the two machines small at the top with chips "10 years" / "30 years"; serif "A cheap price" on "cheap" / "can still be expensive." (amber italic) on "still"; pen underline on "expensive"',
    draw(lt, d, t) {
      fillAll(C.desk);
      machine(290, 880, 0.52, { price: '$100', t, seed: 1 }); machine(790, 880, 0.52, { body: BLUE, dark: BLUE_D, price: '$30', t, seed: 5 });
      chip('10 years', 290, 945, { f: FONT.mono(700), size: 44, align: 'center', bg: C.panelEdge, fg: C.ink });
      chip('30 years', 790, 945, { f: FONT.mono(700), size: 44, align: 'center' });
      const a = rise(t, tCheap8 - 0.15), b = rise(t, tStill8 - 0.15);
      if (a.a > 0) text('A cheap price', 540, 1110 + a.dy, { f: FONT.serif(900), size: 88, align: 'center', alpha: a.a });
      if (b.a > 0) text('can still be expensive.', 540, 1215 + b.dy, { f: FONT.serif(900, true), size: 80, color: C.amber, align: 'center', alpha: b.a });
      if (t > tExp8 - 0.1) penStroke([[560, 1250], [740, 1256], [940, 1248]], E.pen(seg(t, tExp8 - 0.1, tExp8 + 0.45)), C.amber, 7, 17);
    } });
  cue(L(8), 'slide', { dur: 0.4, gain: 0.07 }); cue(tCheap8 - 0.1, 'tock', { gain: 0.1 }); cue(tExp8 - 0.05, 'slide', { dur: 0.45, gain: 0.08 });

  // ---------------------------------------------------------------- 8. HIGH P/E (line 9): not bad; people may expect profit to grow
  add({ id: 'grow', at: L(9) - 0.05, note: 'cut; header "A HIGH P/E / Isn\'t good or bad"; machine 2 on the left with "$30" and a "P/E 30" chip on "high"; on "expect profit to grow" coins of growing size: "$1" (solid, "Now"), "$2?" and "$3?" (dashed cool outlines, "Later?" / "Maybe"), muted "A hope, not a promise"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('A HIGH P/E', "Isn't good or bad", 1, { maxW: 600 });
      machine(250, 1230, 0.6, { body: BLUE, dark: BLUE_D, price: '$30', t, seed: 5 });
      const ha = rise(t, tHigh9 - 0.1); if (ha.a > 0) chip('P/E 30', 250, 760 + ha.dy, { f: FONT.mono(700), size: 56, align: 'center', alpha: ha.a });
      const c0 = rise(t, tExpect9 - 0.2), c1 = rise(t, tExpect9 + 0.15), c2 = rise(t, tGrow9 - 0.1);
      if (c0.a > 0) { coin(560, 960 - c0.dy, 46, '$1', c0.a); text('Now', 560, 1070, { f: FONT.sans(800), size: 40, color: C.muted, align: 'center', alpha: c0.a }); }
      if (c1.a > 0) { coin(715, 935 - c1.dy, 66, '$2?', c1.a, { dashed: true }); text('Later?', 715, 1070, { f: FONT.sans(800), size: 40, color: C.cool, align: 'center', alpha: c1.a }); }
      if (c2.a > 0) { coin(880, 905 - c2.dy, 84, '$3?', c2.a, { dashed: true }); text('Maybe', 880, 1070, { f: FONT.sans(800), size: 40, color: C.cool, align: 'center', alpha: c2.a }); }
      const na = rise(t, tGrow9 + 0.3); if (na.a > 0) text('A hope, not a promise', 715, 1190 + na.dy, { f: FONT.sans(800), size: 44, color: C.muted, align: 'center', alpha: na.a });
    } });
  cue(L(9), 'slide', { dur: 0.4, gain: 0.07 }); cue(tHigh9 - 0.05, 'tock', { gain: 0.1 }); cue(tExpect9 - 0.15, 'pop', { gain: 0.1 }); cue(tExpect9 + 0.2, 'pop', { gain: 0.1 }); cue(tGrow9 - 0.05, 'pop', { gain: 0.12 });

  // ---------------------------------------------------------------- 9. QUESTION (line 10): did you guess the thirty-dollar machine?
  add({ id: 'question', at: L(10) - 0.05, trans: 'fade', note: 'fade (the one fade); teacher steps forward (centred); machine 2 small with "$30" rises on "thirty-dollar"; chips "Yes" / "No" after "machine"; big amber "?"',
    draw(lt, d, t) {
      fillAll(C.desk);
      const ma = rise(t, tThirty10 - 0.2, 0.3);
      machine(540, 1180, 0.42, { body: BLUE, dark: BLUE_D, price: '$30', t, seed: 5, alpha: ma.a });
      const a0 = rise(t, tMach10 + 0.05, 0.3);
      chip('Yes', 250, 1250 + a0.dy, { f: FONT.sans(900), size: 64, align: 'center', alpha: a0.a, bg: C.panelEdge, fg: C.ink, pad: 30 });
      chip('No', 830, 1250 + a0.dy, { f: FONT.sans(900), size: 64, align: 'center', alpha: a0.a, bg: C.panelEdge, fg: C.ink, pad: 30 });
      const qa = rise(t, tDid10 + 0.05, 0.3);
      if (qa.a > 0) text('?', 840, 1000 - qa.dy, { f: FONT.serif(900, true), size: 170, color: C.amber, align: 'center', alpha: qa.a });
    } });
  cue(tThirty10 - 0.1, 'tock', { gain: 0.1 }); cue(tMach10 + 0.1, 'pop', { gain: 0.16 });

  // ---------------------------------------------------------------- presenter: enters after the hook, glances at the scene, steps forward for the question
  const bubble = [
    { t: L(1) + 0.1, ...BUB, enter: true },
    { t: L(1) + 0.9, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(3) + 0.1, ...BUB, look: 'cam', dur: 0.3 },
    { t: L(4) + 0.3, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(6) + 0.2, ...BUB, look: 'cam', dur: 0.3 },
    { t: L(6) + 1.4, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(8) + 0.2, ...BUB, look: 'cam', dur: 0.3 },
    { t: L(9) + 0.4, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(10) + 0.3, ...BUB_CENTER, look: 'cam', dur: 0.8 },
  ];
  return { shots, cues, bubble };
}
