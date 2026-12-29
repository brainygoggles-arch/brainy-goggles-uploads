// tt-0033 "A tiny bit of 100 companies at once?" (what an ETF is: a fund of many stocks, bought like one stock)
// Main device: THE SCOOP AND THE BAG. A bag holds a bit of many kinds; one scoop takes a bit of everything in it.
// First trail mix (nuts, raisins, chocolate), then the ETF bag filled with tiny made-up company cards: the bag is the
// fund, your share is one scoop. The trail mix, the made-up fund, its companies, prices and charts are a hypothetical example.
import { ctx, C, FONT, lerp, clamp, seg, E, rr, fillAll, text, chip, penStroke, penCircle, rise, rnd } from './core/lib.js';
import { L, lineWords } from './core/timing.js';
import { buildCandles, makeChart } from './core/chart.js';
import { BUB, BUB_CENTER, header, stamp } from './core/scene.js';

// ---------------------------------------------------------------- drawing helpers
const NUT = '#B48A58', NUT_D = '#8C6A40', RAISIN = '#4E3644', RAISIN_D = '#36242F', CHOC = '#5E3F28', CHOC_L = '#7A5536';
const PAPER_BAG = '#8B6A3E', PAPER_BAG_D = '#6E5230', STEEL = '#8E969E', STEEL_D = '#5C636B';
function disc(x, y, r, color, alpha = 1) { if (alpha <= 0 || r <= 0) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
function check(x, y, k, size = 60) { if (k > 0) penStroke([[x - size * 0.5, y], [x - size * 0.12, y + size * 0.4], [x + size * 0.6, y - size * 0.5]], E.pen(k), C.amber, 12, 4); }

/** one trail-mix piece: kind 0 nut, 1 raisin, 2 chocolate; centre x,y; s = size (≈ radius) */
function piece(kind, x, y, s, rot = 0, alpha = 1) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha *= alpha;
  if (kind === 0) {          // almond-shaped nut with a centre line
    ctx.fillStyle = NUT; ctx.beginPath(); ctx.ellipse(0, 0, s * 1.15, s * 0.7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = NUT_D; ctx.lineWidth = Math.max(2, s * 0.12); ctx.beginPath(); ctx.moveTo(-s * 0.75, 0); ctx.quadraticCurveTo(0, -s * 0.18, s * 0.75, 0); ctx.stroke();
  } else if (kind === 1) {   // wrinkled raisin
    ctx.fillStyle = RAISIN; ctx.beginPath();
    for (let i = 0; i <= 10; i++) { const a = (i / 10) * Math.PI * 2, r = s * (0.78 + 0.16 * Math.sin(i * 2.7)); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.85); }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = RAISIN_D; ctx.lineWidth = Math.max(2, s * 0.1); ctx.beginPath(); ctx.moveTo(-s * 0.4, -s * 0.15); ctx.quadraticCurveTo(0, s * 0.15, s * 0.35, -s * 0.2); ctx.stroke();
  } else {                   // round chocolate drop with a light rim
    ctx.fillStyle = CHOC; ctx.beginPath(); ctx.arc(0, 0, s * 0.85, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = CHOC_L; ctx.lineWidth = Math.max(2, s * 0.14); ctx.beginPath(); ctx.arc(0, 0, s * 0.55, -2.4, -0.6); ctx.stroke();
  }
  ctx.restore();
}
/** a tiny made-up company card (building icon of varying height); centre x,y; s scale (1 = 64x80) */
function coCard(x, y, s, i, alpha = 1) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  ctx.fillStyle = C.panel; rr(-32, -40, 64, 80, 9); ctx.fill();
  ctx.strokeStyle = i % 3 === 0 ? C.amber : i % 3 === 1 ? C.cool : C.muted; ctx.lineWidth = 4; ctx.stroke();
  const h = 22 + Math.floor(rnd(i * 5.3 + 1) * 3) * 9, w = 26;
  ctx.fillStyle = '#3A424C'; ctx.fillRect(-w / 2, 26 - h, w, h);
  ctx.fillStyle = C.ink; for (let r = 0; r < Math.floor(h / 10); r++) { ctx.fillRect(-8, 30 - h + r * 10, 5, 4); ctx.fillRect(3, 30 - h + r * 10, 5, 4); }
  ctx.restore();
}
/** tiny shop front for the hook grid (awning + door); centre x,y; size px */
function shop(x, y, sz, i, alpha = 1) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= alpha; const s = sz / 40;
  ctx.fillStyle = '#2A3038'; ctx.fillRect(-16 * s, -8 * s, 32 * s, 24 * s);
  ctx.fillStyle = i % 4 === 0 ? C.amber : i % 4 === 1 ? C.cool : i % 4 === 2 ? C.ink : C.muted;
  ctx.beginPath(); ctx.moveTo(-19 * s, -8 * s); ctx.lineTo(-15 * s, -17 * s); ctx.lineTo(15 * s, -17 * s); ctx.lineTo(19 * s, -8 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.desk; ctx.fillRect(-4 * s, 2 * s, 8 * s, 14 * s);
  ctx.restore();
}
/** glass jar; origin = bottom centre; pieces drawn inside (deterministic) */
function jar(x, y, w, h, fill = 0.82) {
  ctx.save(); ctx.translate(x, y);
  ctx.save(); rr(-w / 2, -h, w, h, 40); ctx.clip();
  ctx.fillStyle = 'rgba(236,230,217,0.04)'; ctx.fillRect(-w / 2, -h, w, h);
  const top = -h * fill; let k = 0;
  for (let row = 0; -row * 30 > top - 20; row++) for (let c = 0; c < Math.ceil(w / 52) + 1; c++) {
    const px = -w / 2 + 20 + c * 52 + (row % 2) * 26 + (rnd(k * 3.1) - 0.5) * 14, py = -24 - row * 30 + (rnd(k * 7.7) - 0.5) * 10;
    if (py > top + 6) piece(k % 3, px, py, 19, rnd(k * 1.9) * 6); k++;
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(236,230,217,0.55)'; ctx.lineWidth = 5; rr(-w / 2, -h, w, h, 40); ctx.stroke();
  ctx.fillStyle = 'rgba(236,230,217,0.10)'; rr(-w / 2 + 22, -h + 40, 18, h - 90, 9); ctx.fill();
  ctx.fillStyle = STEEL_D; rr(-w / 2 - 12, -h - 34, w + 24, 40, 12); ctx.fill();   // open lid ring
  ctx.restore();
}
/** metal scoop: bowl centre x,y (bowl opens upward), s scale, rot; contents(fn) drawn inside the bowl in local coords */
function scoop(x, y, s, rot, contents) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.strokeStyle = STEEL_D; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(150, -10); ctx.lineTo(300, -60); ctx.stroke();   // handle
  ctx.fillStyle = STEEL_D; ctx.beginPath(); ctx.ellipse(0, 0, 160, 46, 0, 0, Math.PI * 2); ctx.fill();                                            // back rim
  if (contents) { ctx.save(); ctx.beginPath(); ctx.rect(-170, -200, 340, 220); ctx.clip(); contents(); ctx.restore(); }
  ctx.fillStyle = STEEL; ctx.beginPath(); ctx.moveTo(-160, 0); ctx.bezierCurveTo(-150, 150, 150, 150, 160, 0); ctx.ellipse(0, 0, 160, 46, 0, 0, Math.PI, false); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.ellipse(-70, 55, 40, 14, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
/** heap of trail mix inside a scoop (local coords) */
const HEAP = [[-105, -10, 0], [-60, -30, 1], [-15, -42, 2], [35, -36, 0], [85, -20, 1], [120, -4, 2], [-80, 8, 2], [-30, -8, 0], [20, -12, 1], [70, 4, 0], [-120, 12, 1], [110, 16, 0]];
function trailHeap(alpha = 1, s = 26) { HEAP.forEach(([px, py, kd], i) => piece(kd, px, py, s, rnd(i * 4.3) * 6, alpha)); }
/** heap of tiny company cards inside a scoop (local coords) */
function cardHeap(alpha = 1, seed = 0) { HEAP.slice(0, 9).forEach(([px, py], i) => coCard(px * 1.05, py - 22, 0.62, i + seed, alpha)); }
/** paper bag with a front label; origin = bottom centre */
function paperBag(x, y, w, h, label, { alpha = 1, fillK = 0, inside = null } = {}) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= alpha;
  if (inside) inside(-w / 2, -h, w);
  ctx.fillStyle = PAPER_BAG; ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(-w / 2 + 14, -h); ctx.lineTo(w / 2 - 14, -h); ctx.lineTo(w / 2, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = PAPER_BAG_D; for (let i = 0; i < 8; i++) { const x0 = -w / 2 + 14 + i * (w - 28) / 8; ctx.beginPath(); ctx.moveTo(x0, -h); ctx.lineTo(x0 + (w - 28) / 16, -h - 16); ctx.lineTo(x0 + (w - 28) / 8, -h); ctx.fill(); }
  if (fillK > 0) { ctx.fillStyle = C.amberDim; const fh = (h - 40) * fillK; ctx.fillRect(-w / 2 + 20, -fh - 10, w - 40, fh); ctx.strokeStyle = C.amber; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-w / 2 + 20, -fh - 10); ctx.lineTo(w / 2 - 20, -fh - 10); ctx.stroke(); }
  if (label) { ctx.fillStyle = C.desk; rr(-w * 0.34, -h * 0.58, w * 0.68, h * 0.26, 18); ctx.fill(); ctx.strokeStyle = C.amber; ctx.lineWidth = 4; ctx.stroke();
    text(label, 0, -h * 0.58 + h * 0.13 + 28, { f: FONT.serif(900), size: Math.min(96, h * 0.2), color: C.amber, align: 'center' }); }
  ctx.restore();
}
/** cards peeking out of the top of a bag (drawn before the bag body); n cards */
const peek = (n, seed = 0, k = 1) => (x0, y0, w) => { for (let i = 0; i < n; i++) { const px = x0 + 50 + (i + 0.5) * (w - 100) / n, py = y0 + 40 - 30 * k - (rnd(i * 3.7 + seed) * 26) * k; coCard(px, py, 0.8, i + seed, k); } };
function person(x, y, s, alpha = 1, shirt = '#2F3A46') {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  ctx.fillStyle = shirt; rr(-34, -120, 68, 92, 30); ctx.fill();
  ctx.strokeStyle = '#1F2429'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-12, -40); ctx.lineTo(-12, 0); ctx.moveTo(12, -40); ctx.lineTo(12, 0); ctx.stroke();
  ctx.fillStyle = '#3A424C'; ctx.beginPath(); ctx.arc(0, -150, 32, 0, Math.PI * 2); ctx.fill();
  disc(-10, -152, 4, C.ink); disc(10, -152, 4, C.ink);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(-9, -137); ctx.quadraticCurveTo(0, -130, 9, -137); ctx.stroke();
  ctx.restore();
}
function arrow(x0, y0, x1, y1, k, color, width = 9) {
  if (k <= 0) return; const xe = lerp(x0, x1, E.out3(k)), ye = lerp(y0, y1, E.out3(k)), a = Math.atan2(y1 - y0, x1 - x0);
  ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(xe, ye); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(xe + Math.cos(a) * 16, ye + Math.sin(a) * 16); ctx.lineTo(xe + Math.cos(a + 2.4) * 26, ye + Math.sin(a + 2.4) * 26); ctx.lineTo(xe + Math.cos(a - 2.4) * 26, ye + Math.sin(a - 2.4) * 26); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function dashed(pts, color, width, k, alpha = 1) {
  if (k <= 0 || alpha <= 0) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.setLineDash([14, 14]); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round';
  const [a, b] = pts; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(lerp(a[0], b[0], k), lerp(a[1], b[1], k)); ctx.stroke(); ctx.restore();
}
function buyButton(cx, cy, w, h, press = 0, label = 'Buy', size = 50) {
  ctx.save(); const d = press * 6; ctx.fillStyle = '#8A6418'; rr(cx - w / 2, cy - h / 2 + 8, w, h, 20); ctx.fill();
  ctx.fillStyle = C.amber; rr(cx - w / 2, cy - h / 2 + d, w, h - 2, 20); ctx.fill();
  text(label, cx, cy + size * 0.35 + d, { f: FONT.sans(900), size, color: C.desk, align: 'center' }); ctx.restore();
}

export function buildShots() {
  const shots = [], cues = [], add = (s) => shots.push(s), cue = (t, type, o = {}) => cues.push({ t, type, ...o });
  const W_ = (w, i, n = 0) => { const hits = lineWords(i).filter((x) => String(x.w).toLowerCase().replace(/[^a-z']/g, '') === w); if (!hits[n]) throw new Error(`exact word ${w} not in line ${i}`); return hits[n].s; };

  // ---------------------------------------------------------------- timing (all on the accepted take)
  const tHundred = W_('hundred', 0), tCompanies = W_('companies', 0), tOnce = W_('once', 0);
  const tScoop1 = W_('scoop', 1), tCount = W_('count', 1);
  const tNuts = W_('nuts', 2), tRaisins = W_('raisins', 2), tChoc = W_('chocolate', 2), tEvery = W_('everything', 2), tOne2 = W_('one', 2), tScoop2 = W_('scoop', 2);
  const tEtf3 = W_('etf', 3), tBag3 = W_('bag', 3), tFilled = W_('filled', 3), tStocks3 = W_('stocks', 3);
  const tEtf4 = W_('etf', 4), tExch = W_('exchangetraded', 4), tFund4 = W_('fund', 4);
  const tMoney5 = W_('money', 5), tMany5 = W_('many', 5), tPeople = W_('people', 5), tTogether = W_('together', 5);
  const tBuys6 = W_('buys', 6), tMany6 = W_('many', 6), tHundreds = W_('hundreds', 6);
  const tBuy7 = W_('buy', 7), tStock7 = W_('stock', 7), tLike7 = W_('like', 7), tStock7b = W_('stock', 7, 1);
  const tYes = W_('yes', 8), tShare8 = W_('share', 8), tScoop8 = W_('scoop', 8), tWhole = W_('whole', 8), tBag8 = W_('bag', 8);
  const tPromise = W_('promise', 9), tMost = W_('most', 9), tFall = W_('fall', 9), tFalls = W_('falls', 9);
  const tBuy10 = W_('buy', 10), tEtf10 = W_('etf', 10), tWhats = W_('what\'s', 10), tScoop10 = W_('scoop', 10);

  // ---------------------------------------------------------------- 1. HOOK (line 0): a scoop already digging into a jar; 100 shop fronts fill a grid
  const GX = 560, GY = 560, CELL = 44;
  add({ id: 'hook', at: 0, noBubble: true, note: 'frame 0: a glass jar of trail mix with a metal scoop already digging in (moving); right: an empty dashed grid; 100 tiny shop fronts fill it row by row from "hundred"; "100 companies" under it on "companies"; on "once" a dashed amber line from the grid to the scoop + big amber "?"',
    draw(lt, d, t) {
      fillAll(C.desk);
      ctx.fillStyle = '#14171A'; ctx.fillRect(0, 1250, 1080, 80);
      jar(270, 1250, 380, 560, 0.8);
      // scoop digs: down into the jar, then lifts out heaped (continuous from frame 0)
      const dig = E.inout3(seg(t, 0, 1.0)), lift = E.inout3(seg(t, 1.1, 2.4));
      const sx = lerp(330, 300, dig) + lerp(0, 40, lift), sy = lerp(700, 820, dig) - lerp(0, 230, lift), rot = lerp(-0.5, -0.15, dig) + lerp(0, -0.05, lift);
      scoop(sx, sy, 0.78, rot, () => trailHeap(lerp(0.35, 1, dig), 24));
      // grid
      ctx.save(); ctx.setLineDash([8, 10]); ctx.strokeStyle = C.faint; ctx.lineWidth = 3; rr(GX - 14, GY - 14, CELL * 10 + 28, CELL * 10 + 28, 16); ctx.stroke(); ctx.restore();
      for (let i = 0; i < 100; i++) {
        const r = Math.floor(i / 10), c = i % 10, ti = tHundred - 0.15 + r * 0.07 + c * 0.012;
        const a = E.out3(seg(t, ti, ti + 0.18)); if (a <= 0) continue;
        shop(GX + c * CELL + CELL / 2, GY + r * CELL + CELL / 2 + (1 - a) * 8, 40, i * 7 + r, a);
      }
      const ca = rise(t, tCompanies - 0.1);
      if (ca.a > 0) { text('100', GX, GY + CELL * 10 + 110 - ca.dy, { f: FONT.mono(700), size: 84, color: C.amber, alpha: ca.a }); text('companies', GX + 175, GY + CELL * 10 + 104 - ca.dy, { f: FONT.sans(800), size: 56, alpha: ca.a }); }
      if (t > tOnce - 0.15) penStroke([[GX + 40, GY + CELL * 10 + 150], [lerp(GX + 40, sx + 60, 0.5), 1080], [sx + 120, sy + 20]], E.pen(seg(t, tOnce - 0.15, tOnce + 0.35)), C.amber, 7, 8);
      const qa = rise(t, tOnce + 0.1, 0.3);
      if (qa.a > 0) text('?', 900, 450 - qa.dy, { f: FONT.serif(900, true), size: 210, color: C.amber, align: 'center', alpha: qa.a });
    } });
  cue(0.05, 'slide', { dur: 0.8, gain: 0.08 }); cue(1.2, 'slide', { dur: 0.9, gain: 0.06 }); cue(tHundred - 0.1, 'zip', { gain: 0.1 }); cue(tCompanies - 0.05, 'pop', { gain: 0.16 }); cue(tOnce + 0.05, 'pop', { gain: 0.2 });

  // ---------------------------------------------------------------- 2. SCOOP (lines 1-2): count the kinds in one scoop
  const SCX = 470, SCY = 760, LIST = [[0, 'Nuts', () => tNuts], [1, 'Raisins', () => tRaisins], [2, 'Chocolate', () => tChoc]];
  const PICK = [[-105, -10], [-60, -30], [-15, -42]];    // one of each kind in HEAP (kinds 0, 1, 2)
  add({ id: 'scoop', at: L(1) - 0.05, note: 'cut; header "COUNT THE KINDS / One scoop"; a big scoop heaped with 12 pieces swings in and settles on "scoop"; dotted "?" slots on "count"; on "Nuts" / "raisins" / "chocolate" a pen circle around one piece of that kind + list row 1 Nuts / 2 Raisins / 3 Chocolate; "3 kinds" chip on "everything"; pen underline under the scoop on "one scoop"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('COUNT THE KINDS', 'One scoop', 1, { maxW: 600 });
      const sw = E.settle(seg(t, L(1) - 0.05, tScoop1 + 0.3)), S = 1.35, rot = lerp(0.18, 0, sw);
      scoop(SCX + lerp(-80, 0, sw), SCY, S, rot, () => trailHeap(1, 26));
      // count slots (the viewer counts before the answer)
      const slotA = rise(t, tCount - 0.1);
      LIST.forEach(([kd, name, tf], i) => {
        const y = 1050 + i * 92, ti = tf(), on = seg(t, ti - 0.08, ti + 0.2);
        if (slotA.a > 0 && on < 1) { ctx.save(); ctx.globalAlpha = slotA.a * (1 - on); ctx.setLineDash([6, 8]); ctx.strokeStyle = C.faint; ctx.lineWidth = 3; rr(110, y - 38, 380, 76, 16); ctx.stroke(); ctx.restore(); text('?', 300, y + 18, { f: FONT.serif(900, true), size: 54, color: C.faint, align: 'center', alpha: slotA.a * (1 - on) }); }
        if (on > 0) {
          const r = rise(t, ti - 0.08);
          text(String(i + 1), 130, y + 22 - r.dy, { f: FONT.mono(700), size: 60, color: C.amber, alpha: r.a });
          piece(kd, 220, y - r.dy, 26, 0.2, r.a);
          text(name, 270, y + 20 - r.dy, { f: FONT.sans(800), size: 56, alpha: r.a });
          const [px, py] = PICK[i]; const gx = SCX + px * S, gy = SCY + py * S;
          const cf = 1 - seg(t, ti + 1.1, ti + 1.4);
          if (cf > 0) { ctx.save(); ctx.globalAlpha = cf; penCircle(gx, gy, 52, 42, E.pen(seg(t, ti - 0.08, ti + 0.3)), C.amber, 6, 20 + i); ctx.restore(); }
        }
      });
      const ka = rise(t, tEvery - 0.1);
      if (ka.a > 0) chip('3 kinds', 780, 1140 + ka.dy, { f: FONT.sans(800), size: 60, align: 'center', alpha: ka.a });
      if (t > tOne2 - 0.1) penStroke([[SCX - 200, SCY + 200], [SCX + 215, SCY + 196]], E.pen(seg(t, tOne2 - 0.1, tScoop2 + 0.3)), C.amber, 8, 6);
    } });
  cue(L(1), 'slide', { dur: 0.5, gain: 0.08 }); cue(tCount - 0.05, 'tock', { gain: 0.14 });
  cue(tNuts - 0.05, 'tock', { gain: 0.16 }); cue(tRaisins - 0.05, 'tock', { gain: 0.16 }); cue(tChoc - 0.05, 'tock', { gain: 0.16 }); cue(tEvery - 0.05, 'pop', { gain: 0.18 });

  // ---------------------------------------------------------------- 3. ETF (lines 3-4): the bag, filled with stocks; E / T / F
  const BX = 290, BY = 1260, BW = 400, BH = 520;
  const drop = (t, i) => E.in3(seg(t, tFilled - 0.2 + i * 0.12, tFilled + 0.25 + i * 0.12));
  add({ id: 'etf', at: L(3) - 0.05, trans: 'wipe', note: 'wipe (the one wipe); header "IN STOCK WORDS / An ETF"; big paper bag labelled ETF; stamp "ETF" on "ETF" (the one stamp, gone by line 4); "Like the bag" chip on "bag"; 8 tiny company cards drop into the bag from above on "filled with stocks" and peek out of its top; line 4: big E / T / F with "Exchange-" and "traded" on "exchange-traded", "Fund" on "fund"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('IN STOCK WORDS', 'An ETF', 1, { maxW: 600 });
      const landed = (i) => drop(t, i) >= 1;
      const nIn = [0, 1, 2, 3, 4, 5, 6, 7].filter(landed).length;
      paperBag(BX, BY, BW, BH, 'ETF', { inside: nIn ? peek(nIn, 3, 1) : null });
      for (let i = 0; i < 8; i++) {
        const k = drop(t, i); if (k <= 0 || k >= 1) continue;
        const px = BX - BW / 2 + 50 + (i + 0.5) * (BW - 100) / 8;
        coCard(px, lerp(470, BY - BH + 10, k), 0.8, i + 3, 1);
      }
      const la = rise(t, tBag3 - 0.1), lf = 1 - seg(t, tEtf4 - 0.3, tEtf4);
      if (la.a > 0 && lf > 0) chip('Like the bag', 750, 1000 + la.dy, { f: FONT.sans(800), size: 50, align: 'center', alpha: la.a * lf, bg: C.panelEdge, fg: C.ink });
      const sa = rise(t, tStocks3 - 0.1);
      if (sa.a > 0 && lf > 0) chip('Filled with stocks', 750, 1120 + sa.dy, { f: FONT.sans(800), size: 50, align: 'center', alpha: sa.a * lf });
      if (t < tEtf4 - 0.25) stamp('ETF', tEtf3 - 0.08, t, { x: 770, y: 760, size: 110, rot: -0.05 });
      // line 4: the letters
      const L4 = [['E', 'Exchange-', () => tExch], ['T', 'traded', () => tExch + 0.55], ['F', 'Fund', () => tFund4]];
      L4.forEach(([ch, word, tf], i) => {
        const y = 690 + i * 210, la4 = rise(t, tEtf4 - 0.1 + i * 0.12);
        if (la4.a <= 0) return;
        text(ch, 580, y - la4.dy, { f: FONT.serif(900), size: 170, color: C.amber, alpha: la4.a });
        const wa = rise(t, tf() - 0.1);
        if (wa.a > 0) text(word, 720, y - 40 - wa.dy, { f: FONT.sans(800), size: 62, alpha: wa.a });
      });
    } });
  cue(tEtf3 - 0.06, 'thud', { gain: 0.28 }); cue(tFilled - 0.1, 'zip', { gain: 0.1 });
  for (let i = 0; i < 8; i += 2) cue(tFilled + 0.22 + i * 0.12, 'tock', { gain: 0.1 });
  cue(tExch - 0.05, 'tock', { gain: 0.14 }); cue(tFund4 - 0.05, 'pop', { gain: 0.18 });

  // ---------------------------------------------------------------- 4. FUND (lines 5-6): money from many people put together; it buys many stocks, sometimes hundreds
  const PEOPLE = [140, 250, 360, 470, 610, 720, 830, 940], PROW = 760;
  const slide = (t) => E.cam(seg(t, L(6) - 0.1, tBuys6 + 0.1));
  const G2 = { x: 500, y: 600, w: 500, h: 600 };
  add({ id: 'fund', at: L(5) - 0.05, note: 'cut; header "WHAT A FUND IS / Money, put together"; 8 people in a row; amber dashed lines run from each person into the bag on "many people"; amber fill rises in the bag on "together"; line 6: header "IT BUYS / Many stocks", people leave, bag slides left, amber arrows to a 4x3 grid of company cards on "buys / many stocks"; the grid packs into 300 tiny cards on "hundreds" + chip "Sometimes hundreds"',
    draw(lt, d, t) {
      fillAll(C.desk);
      const hk = seg(t, L(6) - 0.15, L(6) + 0.2);
      if (hk < 1) { ctx.save(); ctx.globalAlpha = 1 - hk; header('WHAT A FUND IS', 'Money, put together', 1, { maxW: 600 }); ctx.restore(); }
      if (hk > 0) { ctx.save(); ctx.globalAlpha = hk; header('IT BUYS', 'Many stocks', 1, { maxW: 600 }); ctx.restore(); }
      const sk = slide(t), pa = 1 - seg(t, L(6) - 0.2, L(6) + 0.2);
      const bx = lerp(540, 250, sk), bw = lerp(380, 300, sk), bh = lerp(420, 360, sk), by = 1260;
      // people + dashed lines into the bag
      PEOPLE.forEach((px, i) => {
        const pe = rise(t, L(5) - 0.05 + i * 0.05);
        person(px, PROW - pe.dy, 0.9, pe.a * pa, i % 2 ? '#2F3A46' : '#3A3424');
        const lk = E.pen(seg(t, tMany5 - 0.2 + i * 0.06, tPeople + 0.35 + i * 0.06));
        dashed([[px, PROW + 20], [bx + (px - 540) * 0.25, by - bh + 30]], C.amber, 6, lk, pa);
      });
      const ma = rise(t, tMoney5 - 0.1);
      if (ma.a > 0 && pa > 0) chip('Money from many people', 400, 480 + ma.dy, { f: FONT.sans(800), size: 44, align: 'center', alpha: ma.a * pa, bg: C.panelEdge, fg: C.ink });
      const fill = E.out3(seg(t, tTogether - 0.15, tTogether + 0.6));
      paperBag(bx, by, bw, bh, 'Fund', { fillK: fill * 0.8 });
      // line 6: arrows + cards grid
      const ak = seg(t, tBuys6 - 0.15, tBuys6 + 0.35);
      if (ak > 0) { arrow(bx + bw / 2 - 10, by - bh * 0.6, G2.x - 20, G2.y + 180, ak, C.amber); arrow(bx + bw / 2 - 10, by - bh * 0.45, G2.x - 20, G2.y + 420, ak, C.amber); }
      const pack = E.cam(seg(t, tHundreds - 0.25, tHundreds + 0.5));
      const n12 = (i) => rise(t, tMany6 - 0.1 + i * 0.05);
      if (pack < 1) for (let i = 0; i < 12; i++) {
        const r = n12(i); if (r.a <= 0) continue; const c = i % 3, rw = Math.floor(i / 3);
        coCard(G2.x + 80 + c * 170, G2.y + 70 + rw * 150 - r.dy, 1.5, i, r.a * (1 - pack));
      }
      if (pack > 0) for (let i = 0; i < 300; i++) {
        const c = i % 15, rw = Math.floor(i / 15), ti = rw * 0.015;
        const a = E.out3(seg(pack, ti, ti + 0.5)); if (a <= 0) continue;
        coCard(G2.x + 18 + c * 32.5, G2.y + 16 + rw * 29.5, 0.4, i, a);
      }
      const ha = rise(t, tHundreds - 0.05);
      if (ha.a > 0) chip('Sometimes hundreds', G2.x + G2.w / 2, G2.y + G2.h + 60 + ha.dy, { f: FONT.sans(800), size: 46, align: 'center', alpha: ha.a });
    } });
  cue(L(5), 'slide', { dur: 0.5, gain: 0.07 }); cue(tMany5 - 0.1, 'zip', { gain: 0.08 }); cue(tTogether - 0.05, 'pop', { gain: 0.16 });
  cue(L(6) - 0.05, 'slide', { dur: 0.6, gain: 0.08 }); cue(tBuys6 - 0.05, 'tock', { gain: 0.14 }); cue(tHundreds - 0.15, 'zip', { gain: 0.12 });

  // ---------------------------------------------------------------- 5. MARKET (line 7): you buy its shares on the stock market, like one stock
  const { candles: CA } = buildCandles({ start: 30, seed: 11, legs: [{ to: 33, n: 5, counter: 0.3 }, { to: 31.6, n: 2 }, { to: 34.5, n: 4 }] });
  const { candles: CB } = buildCandles({ start: 50, seed: 29, legs: [{ to: 52, n: 4, counter: 0.3 }, { to: 51, n: 3 }, { to: 53.6, n: 4 }] });
  const BOXA = { x: 50, y: 560, w: 475, h: 520 }, BOXB = { x: 555, y: 560, w: 475, h: 520 };
  const chA = makeChart(CA, BOXA, { axisW: 92 }), chB = makeChart(CB, BOXB, { axisW: 92 });
  const VA = chA.fit(0, CA.length - 1, 0.25, { right: 1.2 }), VB = chB.fit(0, CB.length - 1, 0.25, { right: 1.2 });
  add({ id: 'market', at: L(7) - 0.05, note: 'cut; header "HOW YOU BUY IT / Like one stock"; two hypothetical chart panels side by side: "Made-up Co." (1 company) and "Made-up Fund" (many inside); candles form in both through the line; chip "On the stock market" on "stock market"; two Buy buttons; "=" between them on "just like a stock", both pressed together',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('HOW YOU BUY IT', 'Like one stock', 1, { maxW: 600 });
      const rv = seg(t, L(7), tStock7b + 0.5);
      chA.draw({ view: VA, reveal: 4 + (CA.length - 4) * rv, priceTag: false });
      chB.draw({ view: VB, reveal: 4 + (CB.length - 4) * rv, priceTag: false });
      text('Made-up Co.', BOXA.x + 34, BOXA.y + 110, { f: FONT.sans(800), size: 40 });
      text('1 company', BOXA.x + 34, BOXA.y + 156, { f: FONT.mono(600), size: 30, color: C.muted });
      text('Made-up Fund', BOXB.x + 34, BOXB.y + 110, { f: FONT.sans(800), size: 40, color: C.amber });
      text('many inside', BOXB.x + 34, BOXB.y + 156, { f: FONT.mono(600), size: 30, color: C.muted });
      const ma = rise(t, tStock7 - 0.12);
      if (ma.a > 0) chip('On the stock market', 540, 500 + ma.dy, { f: FONT.sans(800), size: 40, align: 'center', alpha: ma.a, bg: C.panelEdge, fg: C.ink });
      const ba = rise(t, tBuy7 - 0.1, 0.3);
      const press = Math.sin(seg(t, tLike7 - 0.05, tStock7b + 0.35) * Math.PI);
      if (ba.a > 0) { ctx.save(); ctx.globalAlpha = ba.a; buyButton(287, 1190 + ba.dy, 300, 100, press, 'Buy 1 share', 42); buyButton(792, 1190 + ba.dy, 300, 100, press, 'Buy 1 share', 42); ctx.restore(); }
      const ea = rise(t, tLike7 - 0.1);
      if (ea.a > 0) text('=', 540, 1222 - ea.dy, { f: FONT.mono(700), size: 110, color: C.amber, align: 'center', alpha: ea.a });
    } });
  cue(tBuy7 - 0.05, 'tock', { gain: 0.14 }); cue(tStock7 - 0.08, 'pop', { gain: 0.14 }); cue(tLike7 - 0.05, 'tock', { gain: 0.18 });

  // ---------------------------------------------------------------- 6. ANSWER (line 8): so yes, your share is one scoop of the whole bag
  const AX = 300, AY = 1250, AW = 420, AH = 540;
  add({ id: 'answer', at: L(8) - 0.05, note: 'cut; header "SO YES / One scoop of the bag"; the ETF bag full of company cards (cards peek out of the top); "Yes" chip on "yes" with a check; a scoop dips in and lifts out a mix of cards on "share ... scoop"; "Your share" label on "share"; pen circle around the bag + "The whole fund" on "whole bag"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('SO YES', 'One scoop of the bag', 1, { maxW: 600 });
      paperBag(AX, AY, AW, AH, 'ETF', { inside: peek(9, 1, 1) });
      const ya = rise(t, tYes - 0.12);
      if (ya.a > 0) { chip('Yes', 740, 560 + ya.dy, { f: FONT.sans(900), size: 70, align: 'center', alpha: ya.a }); check(862, 560, seg(t, tYes, tYes + 0.35), 50); }
      const up = E.inout3(seg(t, tShare8 - 0.3, tScoop8 + 0.25));
      const sx = lerp(420, 700, up), sy = lerp(AY - AH + 40, 900, up), rot = lerp(0.35, -0.05, up);
      scoop(sx, sy, 0.95, rot, () => cardHeap(seg(t, tShare8 - 0.3, tShare8), 2));
      const sa = rise(t, tShare8 - 0.1);
      if (sa.a > 0) chip('Your share', 760, 1110 + sa.dy, { f: FONT.sans(800), size: 50, align: 'center', alpha: sa.a });
      if (t > tWhole - 0.12) penCircle(AX, AY - AH * 0.5, AW * 0.68, AH * 0.62, E.pen(seg(t, tWhole - 0.12, tBag8 + 0.3)), C.amber, 6, 33);
      const wa = rise(t, tBag8 - 0.05);
      if (wa.a > 0) chip('The whole fund', 760, 1230 + wa.dy, { f: FONT.sans(800), size: 46, align: 'center', alpha: wa.a, bg: C.panelEdge, fg: C.ink });
    } });
  cue(tYes - 0.08, 'pop', { gain: 0.2 }); cue(tShare8 - 0.2, 'slide', { dur: 0.7, gain: 0.08 }); cue(tWhole - 0.05, 'tock', { gain: 0.14 });

  // ---------------------------------------------------------------- 7. LIMITS (line 9): no promise; if most of them fall, it falls too
  const DOWN = [1, 1, 0, 1, 1, 1, 0, 1, 0, 1];     // 7 of 10 fall
  const { candles: CF } = buildCandles({ start: 40, seed: 57, legs: [{ to: 42.5, n: 6, counter: 0.35 }, { to: 41.4, n: 2 }, { to: 43.2, n: 3 }, { to: 38.6, n: 4, counter: 0 }] });
  const BOXF = { x: 50, y: 700, w: 980, h: 600 }, chF = makeChart(CF, BOXF, { decimals: 0 });
  const VF = chF.fit(0, CF.length - 1, 0.15, { right: 1.6 }), NF = CF.length, FALL = 4;
  add({ id: 'limits', at: L(9) - 0.05, note: 'cut; header "BUT NO PROMISE / It can fall too"; a row of 10 company cards (inside the fund) above a hypothetical chart of "Made-up Fund"; chip "Not a sure thing" on "promise"; on "most of them fall" 7 cards get a red down arrow one by one (3 get a green up arrow: price direction only); the fund\'s last 4 candles form falling on "fall ... falls too"; chip "It falls too"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('BUT NO PROMISE', 'It can fall too', 1, { maxW: 600 });
      text('Inside the fund', 70, 470, { f: FONT.mono(600), size: 30, color: C.muted });
      for (let i = 0; i < 10; i++) {
        const x = 115 + i * 94, y = 560; coCard(x, y, 1.1, i);
        const ak = seg(t, tMost - 0.1 + i * 0.07, tMost + 0.15 + i * 0.07); if (ak <= 0) continue;
        const dn = DOWN[i] === 1, col = dn ? C.bear : C.bull;
        ctx.save(); ctx.globalAlpha = E.out3(ak); ctx.fillStyle = col; ctx.beginPath();
        if (dn) { ctx.moveTo(x - 18, y + 58); ctx.lineTo(x + 18, y + 58); ctx.lineTo(x, y + 84); } else { ctx.moveTo(x - 18, y + 84); ctx.lineTo(x + 18, y + 84); ctx.lineTo(x, y + 58); }
        ctx.closePath(); ctx.fill(); ctx.restore();
      }
      const fk = seg(t, tFall - 0.15, tFalls + 0.5);
      chF.draw({ view: VF, reveal: NF - FALL + 0.001 + FALL * fk });
      text('Made-up Fund', BOXF.x + 34, BOXF.y + 100, { f: FONT.sans(800), size: 40, color: C.amber });
      const pa = rise(t, tPromise - 0.12), pf = 1 - seg(t, tFalls - 0.3, tFalls - 0.05);
      if (pa.a > 0 && pf > 0) chip('Not a sure thing', 560, 1225 + pa.dy, { f: FONT.sans(800), size: 46, align: 'center', alpha: pa.a * pf, bg: C.panelEdge, fg: C.ink });
      const fa = rise(t, tFalls - 0.1);
      if (fa.a > 0) chip('It falls too', 560, 1225 + fa.dy, { f: FONT.sans(800), size: 50, align: 'center', alpha: fa.a });
    } });
  cue(tPromise - 0.08, 'tock', { gain: 0.14 }); cue(tMost - 0.05, 'zip', { gain: 0.08 }); cue(tFalls - 0.1, 'thud', { gain: 0.24 });

  // ---------------------------------------------------------------- 8. QUESTION (line 10): what's in your scoop?
  add({ id: 'question', at: L(10) - 0.05, trans: 'fade', note: 'fade; teacher steps forward (centred); below: one scoop heaped with tiny company cards; "1 ETF share" chip on "ETF share"; big amber "?" over the scoop on "what\'s"; pen circle on the scoop on "scoop"',
    draw(lt, d, t) {
      fillAll(C.desk);
      const bob = Math.sin(t * 2.2) * 6;
      scoop(470, 1080 + bob, 0.9, -0.04, () => cardHeap(1, 5));
      const ea = rise(t, tEtf10 - 0.12);
      if (ea.a > 0) chip('1 ETF share', 270, 900 + ea.dy, { f: FONT.sans(800), size: 48, align: 'center', alpha: ea.a });
      const qa = rise(t, tWhats - 0.1, 0.3);
      if (qa.a > 0) text('?', 860, 1100 - qa.dy, { f: FONT.serif(900, true), size: 200, color: C.amber, align: 'center', alpha: qa.a });
      if (t > tScoop10 - 0.12) penCircle(470, 1060, 200, 120, E.pen(seg(t, tScoop10 - 0.12, tScoop10 + 0.4)), C.amber, 6, 19);
    } });
  cue(tBuy10 - 0.05, 'tock', { gain: 0.14 }); cue(tWhats - 0.05, 'pop', { gain: 0.2 });

  // ---------------------------------------------------------------- presenter: enters after the hook, glances at the scene, steps forward for the question
  const bubble = [
    { t: L(1) + 0.1, ...BUB, enter: true },
    { t: L(2) + 0.3, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(4) + 0.2, ...BUB, look: 'cam', dur: 0.3 },
    { t: L(7) + 0.3, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(8) + 0.2, ...BUB, look: 'cam', dur: 0.3 },
    { t: L(9) + 0.3, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(10) + 0.4, ...BUB_CENTER, look: 'cam', dur: 0.8 },
  ];
  return { shots, cues, bubble };
}
