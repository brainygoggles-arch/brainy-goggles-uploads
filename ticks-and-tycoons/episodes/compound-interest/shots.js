// tt-0039 "Saved $100. Why does it grow faster each year?" (compound interest)
// Main device: THE SNOW STACK. A $100 base block of packed snow; each year one amber layer lands on top, as thick as that
// year's interest ($10, $11, $12.10), and an "Added each year" bar row shows the add-on itself growing.
// The 10% rate, the bank and every number are a hypothetical example with a made-up rate.
import { ctx, C, FONT, lerp, clamp, seg, E, rr, TAU, fillAll, text, chip, penStroke, penCircle, rise, measure } from './core/lib.js';
import { L, lineWords } from './core/timing.js';
import { BOX, header, hookHeadline, stamp } from './core/scene.js';

// ---------------------------------------------------------------- drawing helpers
const SNOW = C.ink, SNOW_SH = '#C9C2B4';
/** a rolling snowball; rot = spin angle; label stays upright */
function snowball(x, y, r, rot, label, { color = SNOW, shade = SNOW_SH, alpha = 1, labelColor = C.desk } = {}) {
  if (r <= 1 || alpha <= 0) return; ctx.save(); ctx.globalAlpha *= alpha;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = color; ctx.fill();
  ctx.save(); ctx.clip(); ctx.beginPath(); ctx.arc(x + r * 0.35, y + r * 0.35, r * 0.95, 0, TAU); ctx.fillStyle = shade; ctx.globalAlpha *= 0.55; ctx.fill(); ctx.restore();
  ctx.fillStyle = 'rgba(15,17,19,0.16)';
  for (let k = 0; k < 6; k++) { const a = rot + k * TAU / 6, q = r * (0.45 + 0.3 * ((k % 3) / 2)); ctx.beginPath(); ctx.arc(x + Math.cos(a) * q, y + Math.sin(a) * q, r * 0.07, 0, TAU); ctx.fill(); }
  ctx.restore();
  if (label) text(label, x, y + r * 0.13, { f: FONT.mono(700), size: Math.max(26, r * 0.36), color: labelColor, align: 'center', alpha });
}
/** snowy ground below a straight slope from (x0,y0) to (x1,y1) */
function slope(x0, y0, x1, y1, alpha = 1, yBottom = 1330) {
  if (alpha <= 0) return; ctx.save(); ctx.globalAlpha *= alpha;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x1, yBottom); ctx.lineTo(x0, yBottom); ctx.closePath();
  ctx.fillStyle = 'rgba(236,230,217,0.09)'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.strokeStyle = 'rgba(236,230,217,0.55)'; ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
}
function panel(box = BOX, tag = 'Hypothetical example \u00b7 made-up rate') {
  ctx.save(); rr(box.x, box.y, box.w, box.h, 28); ctx.fillStyle = C.panel; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.panelEdge; ctx.stroke(); ctx.restore();
  if (tag) text(tag, box.x + 34, box.y + 52, { f: FONT.sans(700), size: 30, color: C.muted });
}
function dashedRect(x, y, w, h, color = C.amber, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.setLineDash([12, 9]); ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.strokeRect(x, y, w, h); ctx.restore();
}
/** a plain bank front (no real bank) */
function bank(x, y, w, a = 1) {
  if (a <= 0) return; const h = w * 1.05; ctx.save(); ctx.globalAlpha *= a;
  ctx.fillStyle = C.panel; ctx.strokeStyle = C.faint; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x - 10, y + h * 0.26); ctx.lineTo(x + w / 2, y); ctx.lineTo(x + w + 10, y + h * 0.26); ctx.closePath(); ctx.fill(); ctx.stroke();
  rr(x, y + h * 0.3, w, h * 0.1, 6); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 4; i++) { const cx = x + w * (0.14 + i * 0.24); rr(cx - w * 0.06, y + h * 0.42, w * 0.12, h * 0.46, 6); ctx.fill(); ctx.stroke(); }
  rr(x - 20, y + h * 0.9, w + 40, h * 0.1, 6); ctx.fill(); ctx.stroke(); ctx.restore();
  text('BANK', x + w / 2, y + h * 0.385, { f: FONT.mono(700), size: w * 0.11, color: C.muted, align: 'center', alpha: a, spacing: 4 });
}
/** the person who owes: a tiny figure */
function person(x, y, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = C.ink;
  ctx.beginPath(); ctx.arc(x, y - 150, 30, 0, TAU); ctx.fill(); rr(x - 30, y - 112, 60, 112, 24); ctx.fill(); ctx.restore();
  text('You', x, y + 52, { f: FONT.sans(800), size: 42, align: 'center', alpha: a });
}

const money = (v) => '$' + v.toFixed(2);

export function buildShots() {
  const shots = [], cues = [], add = (s) => shots.push(s), cue = (t, type, o = {}) => cues.push({ t, type, ...o });
  const W_ = (w, i, n = 0) => { const hits = lineWords(i).filter((x) => String(x.w).toLowerCase().replace(/[^a-z']/g, '') === w); if (!hits[n]) throw new Error(`exact word ${w} not in line ${i}`); return hits[n].s; };

  // ---------------------------------------------------------------- timing (all on the accepted take)
  const tHund0 = W_('hundred', 0), tFast0 = W_('faster', 0);
  const tMore1 = W_('more', 1), tBig1 = W_('bigger', 1);
  const tBank2 = W_('bank', 2), tTen2 = W_('ten', 2);
  const tExtra3 = W_('extra', 3), tInt3 = W_('interest', 3);
  const tOne4 = W_('one', 4), tTen4 = W_('ten', 4), tHund4 = W_('hundred', 4), tTen4b = W_('ten', 4, 1);
  const tGuess5 = W_('guess', 5), tYear5 = W_('year', 5), tTwo5 = W_('two', 5);
  const tEl6 = W_('eleven', 6), tBig6 = W_('bigger', 6), tPile6 = W_('pile', 6);
  const tEarns7 = W_('earns', 7), tComp7 = W_('compound', 7);
  const tThree8 = W_('three', 8), tTw8 = W_('twelve', 8), tCents8 = W_('cents', 8);
  const tMade9 = W_('madeup', 9), tRates9 = W_('rates', 9), tChange9 = W_('change', 9);
  const tSb10 = W_('snowball', 10), tAg10 = W_('against', 10);
  const tFour11 = W_('four', 11), tMore11 = W_('more', 11), tLess11 = W_('less', 11);

  // ---------------------------------------------------------------- 1. HOOK (line 0): the $100 snowball is already rolling
  const hx0 = 0, hy0 = 760, hx1 = 1080, hy1 = 1210, sy = (x) => lerp(hy0, hy1, (x - hx0) / (hx1 - hx0));
  add({ id: 'hook', at: 0, noBubble: true, note: 'frame 0: headline "$100 saved." / "Why does it grow faster?"; a snowy slope; a snowball stamped "$100" already rolling and spinning down it, leaving a track; pen underline under "$100 saved." on "hundred"; on "faster" it swells and an amber "?" appears beside it',
    draw(lt, d, t) {
      fillAll(C.desk);
      hookHeadline('$100 saved.', 'Why does it grow faster?', { y: 270, size: 92 });
      slope(hx0, hy0, hx1, hy1);
      const x = lerp(260, 700, E.out3(seg(t, 0, L(1))));
      const sw = E.out3(seg(t, tFast0 - 0.1, tFast0 + 0.5));
      const r = lerp(80, 92, seg(t, 0, L(1))) + 38 * sw;
      const ang = Math.atan((hy1 - hy0) / (hx1 - hx0)), cx = x - Math.sin(ang) * r, cy = sy(x) - Math.cos(ang) * r;
      ctx.save(); ctx.strokeStyle = 'rgba(236,230,217,0.28)'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(40, sy(40) - 6); ctx.lineTo(x - 10, sy(x - 10) - 6); ctx.stroke(); ctx.restore();
      snowball(cx, cy, r, x / r, '$100');
      if (t > tHund0 - 0.1) penStroke([[74, 290], [300, 293], [540, 288]], E.pen(seg(t, tHund0 - 0.1, tHund0 + 0.3)), C.amber, 6, 3);
      const q = rise(t, tFast0 + 0.1);
      if (q.a > 0) text('?', Math.min(cx + r + 90, 930), cy - r * 0.1 - q.dy, { f: FONT.serif(900, true), size: 170, color: C.amber, align: 'center', alpha: q.a });
    } });
  cue(0.02, 'slide', { dur: 1.6, gain: 0.05 }); cue(tFast0 - 0.05, 'pop', { gain: 0.12 });

  // ---------------------------------------------------------------- 2. SNOWBALL (line 1): each turn it picks up more snow
  const s0x = 0, s0y = 930, s1x = 1080, s1y = 1170, sy2 = (x) => lerp(s0y, s1y, (x - s0x) / (s1x - s0x));
  const GH = [{ p: 0.0, x: 170 }, { p: 0.5, x: 430 }, { p: 1, x: 760 }], rOf = (p) => 44 * Math.pow(2.6, p);
  const rollP = (t) => E.inout3(seg(t, L(1) + 0.05, tBig1 + 0.2));
  const GL = ['a little', 'more', 'even more'];
  add({ id: 'snowball', at: L(1) - 0.02, note: 'cut; header "THINK OF / A snowball"; a long gentle slope; the ball rolls from left to right and grows; at each of 3 stops a ghost outline stays behind with its new ring of snow in amber (thin, thicker, thickest); chips "a little" / "more" / "even more"; "New snow" on "more"; pen underline under "even more" on "bigger"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('THINK OF', 'A snowball', 1, { maxW: 600 });
      slope(s0x, s0y, s1x, s1y);
      const p = rollP(t), x = lerp(GH[0].x, GH[2].x, p), r = rOf(p);
      GH.forEach((g, i) => {
        if (p < g.p - 0.001 || (i === 2 && p < 0.999)) return;
        const gr = rOf(g.p), pr = i ? rOf(GH[i - 1].p) : gr * 0.7, gy = sy2(g.x) - gr;
        ctx.save(); ctx.beginPath(); ctx.arc(g.x, gy, gr, 0, TAU); ctx.arc(g.x, gy, pr, 0, TAU, true); ctx.fillStyle = C.amberDim; ctx.fill();
        ctx.beginPath(); ctx.arc(g.x, gy, gr, 0, TAU); ctx.strokeStyle = C.amber; ctx.lineWidth = 4; ctx.stroke();
        ctx.setLineDash([8, 8]); ctx.beginPath(); ctx.arc(g.x, gy, pr, 0, TAU); ctx.strokeStyle = C.faint; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
        const ca = rise(t, i === 0 ? L(1) + 0.1 : lerp(L(1) + 0.05, tBig1 + 0.2, [0, 0.5, 0.98][i]));
        if (ca.a > 0) chip(GL[i], g.x, sy2(g.x) + 90 - ca.dy, { f: FONT.sans(800), size: 38, align: 'center', bg: C.panelEdge, fg: C.ink, alpha: ca.a });
      });
      if (p < 0.999) snowball(x, sy2(x) - r, r, x / 44, '');
      if (t > tBig1 - 0.1) penStroke([[GH[2].x - 110, sy2(GH[2].x) + 132], [GH[2].x, sy2(GH[2].x) + 136], [GH[2].x + 110, sy2(GH[2].x) + 131]], E.pen(seg(t, tBig1 - 0.1, tBig1 + 0.3)), C.amber, 6, 9);
      const ma = rise(t, tMore1 - 0.1); if (ma.a > 0) text('Amber ring = new snow', 70, 560 - ma.dy, { f: FONT.sans(800), size: 48, color: C.amber, alpha: ma.a });
    } });
  cue(L(1), 'slide', { dur: 2.2, gain: 0.05 }); cue(tBig1 - 0.05, 'tock', { gain: 0.1 });

  // ---------------------------------------------------------------- 3. BANK (lines 2-3): 10% a year, and what interest means
  const SX = 110, SW = 300, SB = 1270, PX = 4, BASE_TOP = SB - 100 * PX;
  function baseBlock(a = 1, x = SX, w = SW, top = BASE_TOP, bottom = SB, label = 'Your $100', lsize = 46) {
    if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; rr(x, top, w, bottom - top, 18); ctx.fillStyle = SNOW; ctx.fill();
    ctx.save(); rr(x, top, w, bottom - top, 18); ctx.clip(); ctx.fillStyle = 'rgba(15,17,19,0.06)'; for (let k = 1; k < 6; k++) ctx.fillRect(x, top + (bottom - top) * k / 6, w, 3); ctx.restore(); ctx.restore();
    text(label, x + w / 2, (top + bottom) / 2 + lsize * 0.35, { f: FONT.sans(900), size: lsize, color: C.desk, align: 'center', alpha: a });
  }
  add({ id: 'bank', at: L(2) - 0.05, note: 'cut; header "SAY YOUR BANK / Adds 10% a year"; a plain bank front (right); the $100 snow block (left, where the stack will grow); chip "10% a year" on "ten", muted "Made-up rate" under it; line 3: an amber dashed slot on top of the block and a dashed arrow from the bank into it on "extra"; "Interest =" / "extra money" / "the bank pays you" above the block on "interest", pen circle round "Interest ="',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('SAY YOUR BANK', 'Adds 10% a year', rise(t, tBank2 - 0.4).a, { maxW: 600 });
      const ba = rise(t, L(2) - 0.05, 0.3);
      bank(600, 560 + ba.dy, 330, ba.a);
      baseBlock(rise(t, L(2), 0.3).a);
      const ca = rise(t, tTen2 - 0.12);
      if (ca.a > 0) { chip('10% a year', 765, 1060 - ca.dy, { f: FONT.mono(700), size: 50, align: 'center', alpha: ca.a }); text('Made-up rate', 765, 1150 - ca.dy, { f: FONT.sans(800), size: 40, color: C.muted, align: 'center', alpha: ca.a }); }
      const ek = seg(t, tExtra3 - 0.15, tExtra3 + 0.45);
      if (ek > 0) {
        dashedRect(SX, BASE_TOP - 40, SW, 40, C.amber, E.out3(ek));
        ctx.save(); ctx.setLineDash([14, 12]); penStroke([[590, 860], [520, 840], [440, 838]], E.pen(ek), C.amber, 6, 13); ctx.restore();
        if (ek > 0.8) { ctx.save(); ctx.fillStyle = C.amber; ctx.beginPath(); ctx.moveTo(420, 838); ctx.lineTo(448, 822); ctx.lineTo(448, 854); ctx.closePath(); ctx.fill(); ctx.restore(); }
      }
      const ia = rise(t, tInt3 - 0.12);
      if (ia.a > 0) {
        text('Interest =', SX, 600 - ia.dy, { f: FONT.serif(900), size: 76, color: C.amber, alpha: ia.a });
        text('extra money', SX, 672 - ia.dy, { f: FONT.sans(800), size: 48, alpha: ia.a });
        text('the bank pays you', SX, 730 - ia.dy, { f: FONT.sans(800), size: 48, alpha: ia.a });
      }
      if (t > tInt3 + 0.1) penCircle(SX + 205, 570, 238, 56, E.pen(seg(t, tInt3 + 0.1, tInt3 + 0.55)), C.amber, 6, 17);
    } });
  cue(L(2), 'slide', { dur: 0.3, gain: 0.06 }); cue(tTen2 - 0.08, 'tock', { gain: 0.1 }); cue(tExtra3 - 0.1, 'slide', { dur: 0.5, gain: 0.05 }); cue(tInt3 - 0.05, 'pop', { gain: 0.12 });

  // ---------------------------------------------------------------- 4-8. THE SNOW STACK: one amber layer a year, each a bit thicker
  const ADD = [10, 11, 12.1];
  const layerTop = (n) => BASE_TOP - PX * ADD.slice(0, n + 1).reduce((a, b) => a + b, 0);    // top y of layer n
  const drop = [tTen4 - 0.1, tEl6 - 0.1, tTw8 - 0.1];
  const layerK = (n, t) => E.out3(seg(t, drop[n], drop[n] + 0.35));
  const total = (t) => {
    let v = 100;
    v = lerp(v, 110, E.inout3(seg(t, tHund4 - 0.2, tTen4b + 0.1)));
    v = lerp(v, 121, E.inout3(seg(t, tEl6 - 0.1, tEl6 + 0.5)));
    v = lerp(v, 133.1, E.inout3(seg(t, tTw8 - 0.1, tCents8 + 0.2)));
    return v;
  };
  const BX = [612, 732, 852], BW = 90, BBASE = 1240, BPX = 21;
  function stack(t, { guessA = 0, splitA = 0, barsA = 1, glow1 = 0 } = {}) {
    panel();
    text('Total', SX, 570, { f: FONT.sans(800), size: 34, color: C.muted });
    text(money(total(t)), SX, 650, { f: FONT.mono(700), size: 80, color: C.ink });
    baseBlock(1);
    for (let n = 0; n < 3; n++) {
      const k = layerK(n, t); if (k <= 0) continue;
      const top = layerTop(n), h = ADD[n] * PX, dy = (1 - k) * -120;
      ctx.save(); ctx.globalAlpha = k; rr(SX, top + dy, SW, h, 8); ctx.fillStyle = C.amber; ctx.fill();
      ctx.strokeStyle = C.panel; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
      if (n === 0 && glow1 > 0) { ctx.save(); ctx.globalAlpha = glow1; ctx.strokeStyle = C.ink; ctx.lineWidth = 4; rr(SX - 4, top - 4, SW + 8, h + 8, 10); ctx.stroke(); ctx.restore(); }
      if (n === 1 && splitA > 0) {   // $10 on your $100 + $1 on last year's $10
        const w10 = SW * 10 / 11; ctx.save(); ctx.globalAlpha = splitA; ctx.fillStyle = 'rgba(15,17,19,0.38)'; ctx.fillRect(SX + 4, top + 3, w10 - 4, h - 6); ctx.fillStyle = C.panel; ctx.fillRect(SX + w10 - 1, top, 3, h); ctx.restore();
      }
      const la = rise(t, drop[n] + 0.2);
      text('+' + money(ADD[n]).replace('.00', ''), SX + SW + 22, top + h / 2 + 14 - la.dy, { f: FONT.mono(700), size: 38, color: C.amber, alpha: la.a });
    }
    if (guessA > 0 && layerK(1, t) < 1) {
      const top = layerTop(1), h = ADD[1] * PX, a = guessA * (1 - layerK(1, t)); dashedRect(SX, top, SW, h, C.amber, a);
      text('+$?', SX + SW + 22, top + h / 2 + 14, { f: FONT.mono(700), size: 38, color: C.amber, alpha: a });
    }
    if (barsA > 0) {
      text('Added each year', 600, 900, { f: FONT.sans(800), size: 38, color: C.muted, alpha: barsA });
      for (let n = 0; n < 3; n++) {
        const k = layerK(n, t), h = ADD[n] * BPX * k;
        text('Yr ' + (n + 1), BX[n] + BW / 2, BBASE + 46, { f: FONT.mono(600), size: 30, color: C.muted, align: 'center', alpha: barsA });
        if (k > 0) {
          ctx.save(); ctx.globalAlpha = barsA; rr(BX[n], BBASE - h, BW, h, 10); ctx.fillStyle = C.amber; ctx.fill(); ctx.restore();
          text(money(ADD[n]).replace('.00', ''), BX[n] + BW / 2, BBASE - h - 18, { f: FONT.mono(700), size: 32, color: C.ink, align: 'center', alpha: barsA * k });
        } else if (n === 1 && guessA > 0) {
          dashedRect(BX[n], BBASE - 10 * BPX, BW, 10 * BPX, C.amber, guessA * barsA);
        }
      }
      ctx.save(); ctx.globalAlpha = barsA; ctx.strokeStyle = C.faint; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(596, BBASE); ctx.lineTo(954, BBASE); ctx.stroke(); ctx.restore();
    }
  }

  add({ id: 'year1', at: L(4) - 0.05, note: 'cut; header "YEAR ONE / Interest lands on top"; panel (tag "Hypothetical example · made-up rate"); the $100 snow block (left) and the "Added each year" bar row (right); on "ten" the first amber layer drops onto the block ("+$10") and bar 1 grows to $10; the total counts $100.00 -> $110.00 over "a hundred and ten"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('YEAR ONE', 'Interest lands on top', rise(t, tOne4 - 0.3).a, { maxW: 600 });
      stack(t);
    } });
  cue(L(4), 'slide', { dur: 0.3, gain: 0.05 }); cue(tTen4 + 0.15, 'thud', { gain: 0.12 }); cue(tTen4b - 0.05, 'tock', { gain: 0.1 });

  add({ id: 'guess', at: L(5) - 0.03, note: 'carry (same stack); header "QUICK GUESS / Year two adds...?"; a dashed empty layer 2 "+$?" and a dashed $10-high bar 2 appear on "year"; chips "$10 again?" and "More?" rock; a countdown ring around a big amber "?" through the pause',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('QUICK GUESS', 'Year two adds...?', rise(t, tGuess5 - 0.3).a, { maxW: 600 });
      const ga = seg(t, tYear5 - 0.2, tYear5 + 0.15);
      stack(t, { guessA: ga });
      const ca = rise(t, tTwo5 - 0.1), rock = Math.sin((t - tTwo5) * TAU / 0.9) * 10;
      if (ca.a > 0) {
        chip('$10 again?', 735 + rock, 580 - ca.dy, { f: FONT.mono(700), size: 40, align: 'center', bg: C.panelEdge, fg: C.ink, alpha: ca.a });
        chip('More?', 735 - rock, 680 - ca.dy, { f: FONT.mono(700), size: 40, align: 'center', bg: C.panelEdge, fg: C.ink, alpha: ca.a });
        const ring = seg(t, tTwo5, L(6) + 0.05);
        ctx.save(); ctx.globalAlpha = ca.a; ctx.strokeStyle = C.amber; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(915, 630, 40, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - ring)); ctx.stroke(); ctx.restore();
        text('?', 915, 652, { f: FONT.serif(900, true), size: 62, color: C.amber, align: 'center', alpha: ca.a });
      }
    } });
  cue(tYear5 - 0.1, 'tock', { gain: 0.09 }); for (let k = 0; k < 2; k++) cue(tTwo5 + 0.3 + k * 0.45, 'tock', { gain: 0.05 });

  const Le6 = L(7);
  add({ id: 'answer', at: L(6) - 0.05, note: 'carry; header "YEAR TWO / 10% of a bigger pile"; on "eleven" layer 2 drops in ("+$11", thicker than layer 1), bar 2 grows taller than bar 1, the total counts to $121.00; on "bigger" a pen bracket runs up the left side of the whole $110 stack; chip "$110 x 10%" / "= $11" on "pile"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('YEAR TWO', '10% of a bigger pile', rise(t, tEl6 - 0.2).a, { maxW: 600 });
      stack(t);
      if (t > tBig6 - 0.15) {
        const top = layerTop(0);
        ctx.save(); ctx.globalAlpha = 1 - seg(t, Le6 - 0.2, Le6); penStroke([[SX - 22, SB - 4], [SX - 44, SB - 4], [SX - 44, top + 4], [SX - 22, top + 4]], E.pen(seg(t, tBig6 - 0.15, tBig6 + 0.35)), C.amber, 6, 19); ctx.restore();
      }
      const pa = rise(t, tPile6 - 0.1);
      if (pa.a > 0) { chip('$110 \u00d7 10%', 780, 590 - pa.dy, { f: FONT.mono(700), size: 42, align: 'center', bg: C.panelEdge, fg: C.ink, alpha: pa.a }); text('= $11', 780, 700 - pa.dy, { f: FONT.mono(700), size: 64, color: C.amber, align: 'center', alpha: pa.a }); }
    } });
  cue(tEl6 + 0.1, 'thud', { gain: 0.14 }); cue(tPile6 - 0.08, 'tock', { gain: 0.1 });

  add({ id: 'onint', at: L(7) - 0.05, note: 'carry; header "COMPOUND INTEREST / Your interest earns too"; the bars fade back; layer 2 splits into a dim $10 part and a bright $1 sliver; card (right): "+$11 is:" / "$10 on your $100" / "+ $1 on last year\'s $10"; layer 1 gets an outline and a pen arrow runs from "+ $1" to the sliver on "earns"; the one stamp "Interest on interest" on "earns"; pen circle round "+ $1" on "compound"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('COMPOUND INTEREST', 'Your interest earns too', 1, { maxW: 600 });
      const sa = seg(t, L(7), L(7) + 0.4), fade = 1 - sa;
      stack(t, { splitA: sa, barsA: fade, glow1: seg(t, tEarns7 - 0.2, tEarns7 + 0.2) });
      const a1 = rise(t, L(7) + 0.05, 0.3), a2 = rise(t, L(7) + 0.35, 0.3), a3 = rise(t, tEarns7 - 0.25, 0.3);
      text('+$11 is:', 600, 570 - a1.dy, { f: FONT.sans(800), size: 40, color: C.muted, alpha: a1.a });
      text('$10', 600, 660 - a2.dy, { f: FONT.mono(700), size: 64, alpha: a2.a });
      text('on your $100', 600, 712 - a2.dy, { f: FONT.sans(800), size: 36, color: C.muted, alpha: a2.a });
      text('+ $1', 600, 810 - a3.dy, { f: FONT.mono(700), size: 64, color: C.amber, alpha: a3.a });
      text("on last year's $10", 600, 862 - a3.dy, { f: FONT.sans(800), size: 36, color: C.muted, alpha: a3.a });
      if (t > tEarns7) { const top = layerTop(1); penStroke([[588, 772], [470, 748], [SX + SW - 14, top + 6]], E.pen(seg(t, tEarns7, tEarns7 + 0.4)), C.amber, 6, 23); }
      if (t > tComp7 - 0.15) penCircle(668, 787, 92, 44, E.pen(seg(t, tComp7 - 0.15, tComp7 + 0.35)), C.amber, 6, 29);
      stamp('Interest on interest', tEarns7 - 0.05, t, { x: 585, y: 1170, size: 56 });
    } });
  cue(L(7), 'slide', { dur: 0.4, gain: 0.05 }); cue(tEarns7, 'thud', { gain: 0.22 }); cue(tComp7 - 0.08, 'tock', { gain: 0.1 });

  add({ id: 'year3', at: L(8) - 0.05, note: 'carry; header "YEAR THREE / Thicker again"; the bars come back; on "twelve" layer 3 drops in ("+$12.10", the thickest), bar 3 grows tallest, the total counts to $133.10; on "cents" a pen line rises over the three bar tops',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('YEAR THREE', 'Thicker again', rise(t, tThree8 - 0.3).a, { maxW: 600 });
      stack(t, { barsA: seg(t, L(8) - 0.05, L(8) + 0.35) });
      if (t > tCents8 - 0.1) penStroke(BX.map((x, n) => [x + BW / 2, BBASE - ADD[n] * BPX - 60]), E.pen(seg(t, tCents8 - 0.1, tCents8 + 0.4)), C.amber, 6, 31);
    } });
  cue(tTw8 + 0.1, 'thud', { gain: 0.13 }); cue(tCents8 - 0.05, 'slide', { dur: 0.4, gain: 0.05 });

  // ---------------------------------------------------------------- 9. CAREFUL (line 9): 10% is made up; real rates change
  add({ id: 'careful', at: L(9) - 0.05, note: 'cut; header "CAREFUL / Just for easy math"; a big "10%" tag; pen strike through it on "made-up", "Made-up number" under it; a small panel with a cool line that wobbles up and down, label "Rate", chip "Real rates change" on "change" (tag "Hypothetical example")',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('CAREFUL', 'Just for easy math', 1, { maxW: 600 });
      const ta = rise(t, L(9) - 0.05, 0.3);
      ctx.save(); ctx.globalAlpha = ta.a; rr(230, 470 + ta.dy, 620, 300, 40); ctx.fillStyle = C.panel; ctx.fill(); ctx.strokeStyle = C.amber; ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
      text('10%', 540, 690 + ta.dy, { f: FONT.mono(700), size: 200, align: 'center', alpha: ta.a });
      if (t > tMade9 - 0.15) penStroke([[250, 700], [540, 610], [830, 540]], E.pen(seg(t, tMade9 - 0.15, tMade9 + 0.3)), C.amber, 10, 33);
      const ma = rise(t, tMade9 + 0.05); if (ma.a > 0) text('Made-up number', 540, 860 - ma.dy, { f: FONT.serif(900, true), size: 72, color: C.amber, align: 'center', alpha: ma.a });
      const ra = rise(t, tRates9 - 0.2, 0.3);
      if (ra.a > 0) {
        const B = { x: 70, y: 930, w: 880, h: 380 };
        ctx.save(); ctx.globalAlpha = ra.a; rr(B.x, B.y, B.w, B.h, 24); ctx.fillStyle = C.panel; ctx.fill(); ctx.strokeStyle = C.panelEdge; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
        text('Hypothetical example', B.x + 30, B.y + 48, { f: FONT.sans(700), size: 28, color: C.muted, alpha: ra.a });
        text('Rate', B.x + 30, B.y + 110, { f: FONT.mono(600), size: 34, color: C.cool, alpha: ra.a });
        const k = E.pen(seg(t, tRates9 - 0.1, tChange9 + 0.5)), pts = [];
        for (let i = 0; i <= 60; i++) { const u = i / 60; pts.push([B.x + 60 + u * (B.w - 120), B.y + 240 - 70 * Math.sin(u * 7.5 + 0.4) * (0.6 + 0.4 * Math.sin(u * 3.1))]); }
        penStroke(pts, k, C.cool, 7, 35);
        const cc = rise(t, tChange9 - 0.1); if (cc.a > 0) chip('Real rates change', B.x + B.w - 30, B.y + 60 - cc.dy, { f: FONT.sans(800), size: 38, align: 'right', bg: C.coolDim, fg: C.cool, alpha: cc.a });
      }
    } });
  cue(L(9), 'slide', { dur: 0.3, gain: 0.06 }); cue(tMade9 - 0.1, 'slide', { dur: 0.35, gain: 0.07 }); cue(tChange9 - 0.05, 'tock', { gain: 0.1 });

  // ---------------------------------------------------------------- 10. DEBT (line 10): the snowball grows against you
  const d0x = 0, d0y = 700, d1x = 1080, d1y = 1130, dy_ = (x) => lerp(d0y, d1y, (x - d0x) / (d1x - d0x));
  add({ id: 'debt', at: L(10) - 0.05, trans: 'wipe', note: 'wipe (the one wipe); header "ON MONEY YOU OWE / Interest is added to it"; a slope; a cool snowball "You owe" rolls down toward a small "You" figure, growing as it goes; pen arrow from the ball toward "You" on "against"; "grows against you" in amber',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('ON MONEY YOU OWE', 'Interest is added to it', 1, { maxW: 600 });
      slope(d0x, d0y, d1x, d1y);
      const px = 880; person(px, dy_(px) + 6);
      const p = E.inout3(seg(t, L(10) + 0.05, tAg10 + 0.3)), x = lerp(170, 560, p), r = lerp(62, 150, 0.2 * p + 0.8 * E.inout3(seg(t, tSb10 - 0.3, tAg10 + 0.4)));
      const ang = Math.atan((d1y - d0y) / (d1x - d0x)), cx = x - Math.sin(ang) * r, cy = dy_(x) - Math.cos(ang) * r;
      snowball(cx, cy, r, x / 50, 'You owe', { color: C.cool, shade: '#5E83B3', labelColor: C.desk });
      if (t > tAg10 - 0.1) { const y = dy_(px) - 80; penStroke([[cx + r + 20, cy], [px - 60, y]], E.pen(seg(t, tAg10 - 0.1, tAg10 + 0.35)), C.amber, 7, 37); }
      const ga = rise(t, tAg10 + 0.15); if (ga.a > 0) text('grows against you', 540, 560 - ga.dy, { f: FONT.serif(900, true), size: 64, color: C.amber, align: 'center', alpha: ga.a });
    } });
  cue(L(10) - 0.05, 'zip', { gain: 0.08 }); cue(tSb10, 'slide', { dur: 1.0, gain: 0.06 }); cue(tAg10 - 0.05, 'tock', { gain: 0.1 });

  // ---------------------------------------------------------------- 11. QUESTION (line 11): year four, more or less than $12?
  const QS = 2.6, QX = 130, QW = 220, QB = 1290, QT = QB - 100 * QS;
  add({ id: 'question', at: L(11) - 0.05, trans: 'fade', note: 'fade (the one fade); the teacher steps forward (centred); a small snow stack (left) with its 3 amber layers and a dashed layer 4 "Year 4: +$?" on "four"; chips "More than $12?" on "more" and "Less than $12?" on "less"',
    draw(lt, d, t) {
      fillAll(C.desk);
      baseBlock(1, QX, QW, QT, QB, '$100', 44);
      let top = QT;
      for (let n = 0; n < 3; n++) { const h = ADD[n] * QS; top -= h; ctx.save(); rr(QX, top, QW, h, 6); ctx.fillStyle = C.amber; ctx.fill(); ctx.strokeStyle = C.desk; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); }
      const fa = rise(t, tFour11 - 0.15);
      if (fa.a > 0) { const h = 13.31 * QS; dashedRect(QX, top - h - 4, QW, h, C.amber, fa.a); text('Year 4: +$?', QX + QW + 24, top - h / 2 + 10 - fa.dy, { f: FONT.mono(700), size: 40, color: C.amber, alpha: fa.a }); }
      const m = rise(t, tMore11 - 0.12), l = rise(t, tLess11 - 0.12);
      if (m.a > 0) chip('More than $12?', 940, 1090 - m.dy, { f: FONT.mono(700), size: 40, align: 'right', bg: C.panelEdge, fg: C.ink, alpha: m.a });
      if (l.a > 0) chip('Less than $12?', 940, 1190 - l.dy, { f: FONT.mono(700), size: 40, align: 'right', bg: C.panelEdge, fg: C.ink, alpha: l.a });
      text('Made-up rate: 10% a year', QX, QB + 44, { f: FONT.sans(700), size: 30, color: C.muted });
    } });
  cue(tFour11 - 0.1, 'tock', { gain: 0.09 }); cue(tMore11 - 0.08, 'pop', { gain: 0.1 }); cue(tLess11 - 0.08, 'pop', { gain: 0.1 });

  // ---------------------------------------------------------------- presenter: enters after the hook, glances at the scene, steps forward for the question
  const BUB = { x: 884, y: 262, r: 128 }, BUB_CENTER = { x: 540, y: 560, r: 230 };
  const bubble = [
    { t: L(1) + 0.1, ...BUB, enter: true },
    { t: L(2) + 0.3, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(4) + 0.1, ...BUB, look: 'cam', dur: 0.3 },
    { t: L(4) + 1.2, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(5) + 0.1, ...BUB, look: 'cam', dur: 0.3 },
    { t: L(7) + 0.6, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(9) + 0.2, ...BUB, look: 'cam', dur: 0.3 },
    { t: L(11) + 0.3, ...BUB_CENTER, look: 'cam', dur: 0.8 },
  ];
  return { shots, cues, bubble };
}
