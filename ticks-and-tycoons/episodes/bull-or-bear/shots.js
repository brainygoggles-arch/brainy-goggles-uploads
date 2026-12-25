// tt-0026 "Bull or bear: which one means prices fall?" (bull market vs bear market, the 20% rule of thumb)
// Main device: THE ANIMAL'S MOVE DRAWS THE LINE. A bull's horn toss leaves an up-stroke, a bear's paw swipe leaves
// down-strokes; later the same two heads ride the chart (bull on the long climb, bear on the long fall).
// Everything is hypothetical: both charts, the toy and its price.
import { ctx, C, FONT, W, H, clamp, lerp, seg, E, rr, fillAll, text, chip, penStroke, penCircle, rise, measure } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { buildCandles, makeChart } from './core/chart.js';
import { BOX, BUB, header, stamp } from './core/scene.js';

const BODY = '#343A42', BODY2 = '#262B32', SNOUT = '#4A5058';

// ---------------------------------------------------------------- the two cartoon animals (original drawings)
function eyes(blink, look = 0) {
  for (const ex of [-34, 34]) {
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.ellipse(ex, -14, 13, 13 * (1 - blink * 0.9), 0, 0, Math.PI * 2); ctx.fill();
    if (blink < 0.6) { ctx.fillStyle = C.desk; ctx.beginPath(); ctx.arc(ex + look * 5, -12, 6.5, 0, Math.PI * 2); ctx.fill(); }
  }
}
function outline(w = 5) { ctx.lineWidth = w; ctx.strokeStyle = C.ink; ctx.lineJoin = 'round'; ctx.stroke(); }
/** bull head, centre (x, y), scale s. toss 0..1 lifts and tips the head up (the horn push). */
function bullHead(x, y, s, { toss = 0, blink = 0, look = 0, alpha = 1 } = {}) {
  if (alpha <= 0) return;
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y - toss * 46 * s); ctx.scale(s, s); ctx.rotate(-toss * 0.22);
  for (const d of [-1, 1]) {                                                    // horns: curve out, then up
    ctx.beginPath(); ctx.moveTo(d * 52, -62); ctx.quadraticCurveTo(d * 128, -66, d * 132, -150);
    ctx.quadraticCurveTo(d * 104, -96, d * 46, -92); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill();
    ctx.save(); ctx.translate(d * 96, -28); ctx.rotate(d * 0.5); ctx.beginPath(); ctx.ellipse(0, 0, 34, 15, 0, 0, Math.PI * 2);
    ctx.fillStyle = BODY; ctx.fill(); outline(4); ctx.restore();                // ears
  }
  ctx.beginPath(); ctx.moveTo(-70, -70); ctx.quadraticCurveTo(0, -104, 70, -70); ctx.quadraticCurveTo(84, 10, 58, 62);
  ctx.quadraticCurveTo(0, 86, -58, 62); ctx.quadraticCurveTo(-84, 10, -70, -70); ctx.closePath(); ctx.fillStyle = BODY; ctx.fill(); outline();
  ctx.beginPath(); ctx.moveTo(-26, -92); ctx.lineTo(-8, -66); ctx.lineTo(4, -94); ctx.lineTo(16, -66); ctx.lineTo(28, -90); ctx.lineTo(30, -76);
  ctx.quadraticCurveTo(0, -60, -30, -76); ctx.closePath(); ctx.fillStyle = BODY2; ctx.fill();                       // forelock
  eyes(blink, look);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.lineCap = 'round';                                                  // brows: determined
  ctx.beginPath(); ctx.moveTo(-50, -38); ctx.lineTo(-20, -30); ctx.moveTo(50, -38); ctx.lineTo(20, -30); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 52, 62, 40, 0, 0, Math.PI * 2); ctx.fillStyle = SNOUT; ctx.fill(); outline(4);        // muzzle
  ctx.fillStyle = C.desk; for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(d * 24, 50, 8, 12, d * 0.3, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
/** bear head, centre (x, y), scale s. */
function bearHead(x, y, s, { blink = 0, look = 0, lean = 0, alpha = 1 } = {}) {
  if (alpha <= 0) return;
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(lean);
  for (const d of [-1, 1]) {
    ctx.beginPath(); ctx.arc(d * 68, -70, 34, 0, Math.PI * 2); ctx.fillStyle = BODY; ctx.fill(); outline(4);
    ctx.beginPath(); ctx.arc(d * 68, -70, 17, 0, Math.PI * 2); ctx.fillStyle = BODY2; ctx.fill();
  }
  ctx.beginPath(); ctx.ellipse(0, 0, 96, 86, 0, 0, Math.PI * 2); ctx.fillStyle = BODY; ctx.fill(); outline();
  eyes(blink, look);
  ctx.beginPath(); ctx.ellipse(0, 40, 48, 34, 0, 0, Math.PI * 2); ctx.fillStyle = SNOUT; ctx.fill(); outline(4);
  ctx.beginPath(); ctx.moveTo(-17, 22); ctx.quadraticCurveTo(0, 16, 17, 22); ctx.quadraticCurveTo(10, 38, 0, 40); ctx.quadraticCurveTo(-10, 38, -17, 22);
  ctx.fillStyle = C.desk; ctx.fill();
  ctx.strokeStyle = C.desk; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 40); ctx.lineTo(0, 52);
  ctx.moveTo(-14, 58); ctx.quadraticCurveTo(0, 52, 14, 58); ctx.stroke();
  ctx.restore();
}
/** a bear paw (claws pointing along dir, radians) */
function paw(x, y, s, dir, alpha = 1) {
  if (alpha <= 0) return;
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); ctx.rotate(dir); ctx.scale(s, s);
  for (const o of [-22, 0, 22]) { ctx.beginPath(); ctx.moveTo(30, o - 7); ctx.lineTo(62, o); ctx.lineTo(30, o + 7); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill(); }
  ctx.beginPath(); ctx.arc(0, 0, 46, 0, Math.PI * 2); ctx.fillStyle = BODY; ctx.fill(); outline();
  ctx.fillStyle = BODY2; ctx.beginPath(); ctx.ellipse(-6, 0, 18, 22, 0, 0, Math.PI * 2); ctx.fill();
  for (const o of [-24, 0, 24]) { ctx.beginPath(); ctx.arc(24, o, 8, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
const blinkAt = (t, off = 0) => { const p = (t + off) % 3.7; return p < 0.16 ? Math.sin((p / 0.16) * Math.PI) : 0; };
const arrowHead = (x1, y1, an, k, color, w = 9) => {
  if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1 - 34 * Math.cos(an - 0.5), y1 - 34 * Math.sin(an - 0.5)); ctx.lineTo(x1, y1);
  ctx.lineTo(x1 - 34 * Math.cos(an + 0.5), y1 - 34 * Math.sin(an + 0.5)); ctx.stroke(); ctx.restore();
};
const quote = (str, x, y, a, align = 'left') => {
  if (a.a <= 0) return; const w = measure(str, FONT.serif(700, true), 50) + 56, x0 = align === 'right' ? x - w : x;
  ctx.save(); ctx.globalAlpha *= a.a; rr(x0, y - 50 + a.dy, w, 86, 22); ctx.fillStyle = C.panel; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.panelEdge; ctx.stroke(); ctx.restore();
  text(str, x0 + 28, y + 10 + a.dy, { f: FONT.serif(700, true), size: 50, alpha: a.a });
};

export function buildShots() {
  const shots = [], cues = [], add = (s) => shots.push(s), cue = (t, type, o = {}) => cues.push({ t, type, ...o });

  // ---------------------------------------------------------------- timing (all on the accepted take)
  const tBulls = Wd('bulls', 0), tBears = Wd('bears', 0), tGuess = Wd('guess', 1), tFalling = Wd('falling', 1);
  const tTrick = Wd('trick', 2), tBull3 = Wd('bull', 3), tHorns = Wd('horns', 3), tUp = Wd('up', 3);
  const tBear4 = Wd('bear', 4), tSwipes = Wd('swipes', 4), tPaws = Wd('paws', 4), tDown = Wd('down', 4);
  const tWhole = Wd('whole', 5), tMonths = Wd('months', 5), tBullM = Wd('bull', 5);
  const tLong = Wd('long', 6), tFall = Wd('fall', 6), tBearM = Wd('bear', 6);
  const tBig = Wd('big', 7), tTwenty = Wd('twenty', 7), tTop = Wd('top', 7);
  const tTen = Wd('ten', 8), tToy = Wd('toy', 8), tDrop = Wd('dropping', 8), tEight = Wd('eight', 8);
  const tAlready = Wd('already', 9), tNot = Wd('not', 9), tNext = Wd('next', 9);
  const tChart = Wd('chart', 10), tBullQ = Wd('bull', 10), tBearQ = Wd('bear', 10);

  // ---------------------------------------------------------------- 1. HOOK (lines 0-1): two heads on the money news, bobbing from frame 0
  add({ id: 'hook', at: 0, noBubble: true, note: 'frame 0: "On the money news" + bull and bear heads bobbing, bull quote drifting; bear quote on "bears"; on "guess" "Your guess?" + red down arrow + "?" between them on "falling"',
    draw(lt, d, t) {
      fillAll(C.desk);
      text('ON THE MONEY NEWS', 70, 250, { f: FONT.mono(600), size: 34, color: C.amber, spacing: 2 });
      quote('\u201CThe bulls are back!\u201D', 70 + Math.sin(t * 1.3) * 6, 360, { a: 1, dy: 0 });
      quote('\u201CHere come the bears!\u201D', 1010 + Math.sin(t * 1.1 + 1) * 6, 470, rise(t, tBears - 0.25), 'right');
      const nb = Math.exp(-Math.pow((t - tBulls - 0.1) / 0.18, 2)), nr = Math.exp(-Math.pow((t - tBears - 0.1) / 0.18, 2));
      bullHead(285, 880 + Math.sin(t * 2.4) * 8 + nb * 22, 1.45, { blink: blinkAt(t, 0.4), look: t > tGuess ? 1 : 0 });
      bearHead(795, 880 + Math.sin(t * 2.1 + 1.6) * 8 + nr * 22, 1.45, { blink: blinkAt(t, 2.1), look: t > tGuess ? -1 : 0, lean: Math.sin(t * 1.4) * 0.03 });
      const a = rise(t, tBulls - 0.12), b = rise(t, tBears - 0.12);
      text('Bull', 285, 1200 + a.dy, { f: FONT.serif(900), size: 96, align: 'center', alpha: a.a });
      text('Bear', 795, 1200 + b.dy, { f: FONT.serif(900), size: 96, align: 'center', alpha: b.a });
      // the guess
      const g = rise(t, tGuess - 0.12);
      if (g.a > 0) chip('Your guess?', 540, 600 + g.dy, { f: FONT.sans(800), size: 54, align: 'center', alpha: g.a });
      const fk = seg(t, tFalling - 0.15, tFalling + 0.35);
      if (fk > 0) {
        penStroke([[540, 790], [540, 1000]], E.pen(fk), C.bear, 10, 11); arrowHead(540, 1000, Math.PI / 2, seg(fk, 0.8, 1), C.bear);
        const q = rise(t, tFalling + 0.2);
        text('prices', 540, 1080 + q.dy, { f: FONT.sans(800), size: 42, color: C.bear, align: 'center', alpha: q.a });
        text('?', 540, 760 + q.dy, { f: FONT.serif(900), size: 110, color: C.amber, align: 'center', alpha: q.a });
      }
    } });
  cue(tBulls - 0.05, 'pop', { gain: 0.3 }); cue(tBears - 0.05, 'pop', { gain: 0.3 }); cue(tGuess - 0.1, 'tock', { gain: 0.3 }); cue(tFalling - 0.1, 'slide', { dur: 0.45, gain: 0.25 });

  // ---------------------------------------------------------------- 2. THE TRICK (lines 2-4): the move draws the line
  const BX = 287, BY = 1080, RX = 763, RY = 720;                     // bull low (pushes up), bear high (swipes down)
  const swipePath = (u) => { const a = lerp(-0.55, 1.05, u); return [RX + 40 + Math.cos(a) * 230 - 110, RY + 110 + Math.sin(a) * 340]; };
  add({ id: 'trick', at: L(2) - 0.05, note: 'cut; teacher enters; header "An easy trick"; bull (low, left) tosses its horns on "horns" and leaves a green up-stroke + "Prices up"; bear (high, right) swipes its paw on "swipes" leaving three red claw strokes + "Prices down"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('AN EASY TRICK', 'Watch how they fight', rise(t, L(2) - 0.05).a, { maxW: 620 });
      for (const [x0] of [[50], [555]]) { ctx.save(); rr(x0, 430, 475, 890, 28); ctx.fillStyle = C.panel; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.panelEdge; ctx.stroke(); ctx.restore(); }
      // bull: horn push on "horns"
      const tk = E.out3(seg(t, tHorns - 0.2, tHorns + 0.15)) - 0.25 * E.inout3(seg(t, tHorns + 0.5, tHorns + 1.1));
      const upK = seg(t, tHorns - 0.05, tUp + 0.1);
      if (upK > 0) { penStroke([[BX, 860], [BX, 560]], E.pen(upK), C.bull, 12, 13); arrowHead(BX, 560, -Math.PI / 2, seg(upK, 0.85, 1), C.bull, 11); }
      bullHead(BX, BY, 1.05, { toss: tk, blink: blinkAt(t, 0.4), look: t < tBull3 ? 1 : 0, alpha: t < tBull3 - 0.2 ? 0.55 + 0.45 * seg(t, L(2), tBull3 - 0.2) : 1 });
      const ua = rise(t, tUp - 0.12);
      if (ua.a > 0) chip('\u25B2 Prices up', BX, 500 + ua.dy, { f: FONT.sans(800), size: 44, align: 'center', bg: C.bull, alpha: ua.a });
      text('Horns go up', BX, 1260, { f: FONT.sans(800), size: 44, color: C.muted, align: 'center', alpha: rise(t, tHorns).a });
      // bear: paw swipe on "swipes"
      const dimB = t < tBear4 - 0.2 ? 0.55 : 1;
      bearHead(RX, RY, 1.05, { blink: blinkAt(t, 2.1), look: t < tBear4 ? -1 : 0, alpha: dimB });
      const sk = E.inout3(seg(t, tSwipes - 0.1, tPaws + 0.25));
      if (sk > 0) {
        for (const [o, sd] of [[-26, 3], [0, 5], [26, 7]]) {
          const pts = []; for (let i = 0; i <= 30; i++) { const u = (i / 30) * sk, [px, py] = swipePath(u); pts.push([px + o * 0.9, py + o * 0.3]); }
          if (sk > 0.12) penStroke(pts.slice(3), 1, C.bear, 9, sd);
        }
        const [px, py] = swipePath(sk), [qx, qy] = swipePath(Math.min(1, sk + 0.02));
        paw(px, py, 0.9, Math.atan2(qy - py, qx - px), 1 - seg(t, tDown + 0.2, tDown + 0.6));
      }
      const da = rise(t, tDown - 0.12);
      if (da.a > 0) chip('\u25BC Prices down', RX, 1255 + da.dy, { f: FONT.sans(800), size: 44, align: 'center', bg: C.bear, alpha: da.a });
      text('Paws go down', RX, 500, { f: FONT.sans(800), size: 44, color: C.muted, align: 'center', alpha: rise(t, tPaws).a });
    } });
  cue(tHorns - 0.15, 'thud', { gain: 0.35 }); cue(tUp - 0.1, 'pop', { gain: 0.3 }); cue(tSwipes - 0.1, 'slide', { dur: 0.7, gain: 0.35 }); cue(tDown - 0.1, 'pop', { gain: 0.3 });

  // ---------------------------------------------------------------- 3. THE MARKET CHART (lines 5-7): bull rides the climb, bear rides the fall
  const { candles } = buildCandles({ start: 100, seed: 5, legs: [
    { to: 111, n: 8 }, { to: 107, n: 3 }, { to: 125, n: 9 }, { to: 120.5, n: 3 }, { to: 140, n: 9 },
    { to: 127, n: 5 }, { to: 131.5, n: 2 }, { to: 116, n: 6 }, { to: 119.5, n: 2 }, { to: 107, n: 5 } ] });
  const N = candles.length, TOPI = 31, TOP = 140, LINE20 = TOP * 0.8;
  const ch = makeChart(candles, BOX, { decimals: 0 });
  const view = ch.fit(0, N - 1, 0.1, { right: 2.2, hi: 147 });
  const viewPast = ch.fit(0, N - 1, 0.1, { right: 14, hi: 158 });
  const rideHead = (i, which, t, k = 1) => {
    const cd = candles[Math.min(N - 1, i)];
    if (which === 'bull') bullHead(ch.X(i), ch.Y(cd.h) - 62, 0.38, { blink: blinkAt(t, 0.4), alpha: k });
    else bearHead(ch.X(i), ch.Y(cd.h) - 58, 0.38, { blink: blinkAt(t, 2.1), alpha: k });
  };
  const tagNote = () => text('1 candle = 1 week', BOX.x + BOX.w - 180, BOX.y + 52, { f: FONT.mono(600), size: 28, color: C.muted, align: 'right' });
  add({ id: 'market', at: L(5) - 0.05, trans: 'wipe', note: 'wipe (the one wipe) -> "The whole market" weekly chart climbs with the bull riding the newest candle; "Months of rises" bracket on "months"; amber "Bull market" zone on "bull"; then the fall with the bear riding; cool "Bear market" zone on "bear"; top level 140 on "big", the -20% line at 112 + bracket on "twenty", circle the top on "top"',
    draw(lt, d, t) {
      fillAll(C.desk);
      const hk = t < tBullM - 0.1 ? 'Up for months' : t < L(6) ? 'Bull market' : t < tBearM - 0.1 ? 'A long, big fall' : t < L(7) ? 'Bear market' : 'How big a fall?';
      header('THE WHOLE MARKET', hk, 1, { maxW: 620 });
      const rev = t < L(6) ? lerp(1, TOPI + 1, E.inout3(seg(t, L(5), tMonths + 0.35))) : lerp(TOPI + 1, N, E.inout3(seg(t, L(6), tFall + 0.55)));
      ch.draw({ view, reveal: rev });
      tagNote();
      // zones (drawn after candles so they read as a highlighter)
      ch.zone(95, 147, -0.5, TOPI + 0.5, seg(t, tBullM - 0.15, tBullM + 0.5) * (t < L(7) ? 1 : 0.6), {});
      const zl = 1 - seg(t, L(7), L(7) + 0.3);
      text('Bull market', ch.inner.x + 22, ch.Y(136), { f: FONT.sans(800), size: 48, color: C.amber, align: 'left', alpha: seg(t, tBullM - 0.1, tBullM + 0.2) * zl });
      ch.zone(95, 147, TOPI + 0.5, N - 0.5, seg(t, tBearM - 0.15, tBearM + 0.5) * (t < L(7) ? 1 : 0.6), { color: C.coolDim, edge: C.cool });
      text('Bear market', ch.X(TOPI + 10.5), ch.Y(101), { f: FONT.sans(800), size: 46, color: C.cool, align: 'center', alpha: seg(t, tBearM - 0.1, tBearM + 0.2) * zl });
      // months bracket under the climb
      const mk = seg(t, tMonths - 0.15, tMonths + 0.35);
      if (mk > 0 && t < L(7)) {
        const y = ch.Y(99), x0 = ch.X(0), x1 = ch.X(TOPI);
        penStroke([[x0, y - 16], [x0, y], [x1, y], [x1, y - 16]], E.pen(mk), C.amber, 5, 17);
        text('Months of rises', (x0 + x1) / 2, y + 44, { f: FONT.sans(800), size: 38, color: C.amber, align: 'center', alpha: seg(mk, 0.5, 1) });
      }
      // riders
      const ri = Math.min(N - 1, Math.max(0, Math.ceil(rev) - 1));
      if (t < L(6)) rideHead(ri, 'bull', t); else if (t < L(7)) rideHead(ri, 'bear', t);
      // how big: the top, the -20% line, the bracket
      ch.level(TOP, seg(t, tBig - 0.1, tBig + 0.5), { label: 'Top 140' });
      ch.level(LINE20, seg(t, tTwenty - 0.15, tTwenty + 0.45), { label: '\u221220% \u2192 112' });
      const bk = seg(t, tTwenty + 0.1, tTwenty + 0.6);
      if (bk > 0) {
        const x = ch.X(TOPI + 3.2); penStroke([[x - 14, ch.Y(TOP)], [x, ch.Y(TOP)], [x, ch.Y(LINE20)], [x - 14, ch.Y(LINE20)]], E.pen(bk), C.amber, 6, 19);
        text('20% down', x + 18, (ch.Y(TOP) + ch.Y(LINE20)) / 2 + 14, { f: FONT.sans(800), size: 42, color: C.amber, alpha: seg(bk, 0.5, 1) });
      }
      const ck = seg(t, tTop - 0.1, tTop + 0.4);
      if (ck > 0) penCircle(ch.X(TOPI), ch.Y(TOP) - 6, 34, 34, E.pen(ck), C.amber, 5, 23);
    } });
  cue(L(5), 'zip', { gain: 0.3 }); cue(tBullM - 0.1, 'tock', { gain: 0.3 }); cue(tBearM - 0.1, 'tock', { gain: 0.3 }); cue(tTwenty - 0.1, 'slide', { dur: 0.5, gain: 0.25 });

  // ---------------------------------------------------------------- 4. THE TOY (line 8): $10 -> $8 is 20% down
  const toy = (x, y, t) => {                                          // a little wind-up robot (original)
    const bob = Math.sin(t * 3) * 4; ctx.save(); ctx.translate(x, y + bob);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -250); ctx.lineTo(0, -292); ctx.stroke();
    ctx.fillStyle = C.amber; ctx.beginPath(); ctx.arc(0, -300, 12, 0, Math.PI * 2); ctx.fill();
    rr(-95, -250, 190, 150, 26); ctx.fillStyle = BODY; ctx.fill(); outline();
    ctx.fillStyle = C.amber; for (const ex of [-40, 40]) { ctx.beginPath(); ctx.arc(ex, -185, 18, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-30, -135); ctx.lineTo(30, -135); ctx.stroke();
    rr(-120, -90, 240, 210, 26); ctx.fillStyle = BODY; ctx.fill(); outline();
    rr(-60, -50, 120, 70, 12); ctx.fillStyle = BODY2; ctx.fill();
    for (const dx of [-1, 1]) { rr(dx * 150 - 22, -70, 44, 140, 18); ctx.fillStyle = BODY; ctx.fill(); outline(4); }
    for (const dx of [-60, 60]) { rr(dx - 26, 120, 52, 80, 14); ctx.fillStyle = BODY; ctx.fill(); outline(4); }
    ctx.restore();
  };
  add({ id: 'toy', at: L(8) - 0.05, note: 'cut; header "Same idea, smaller"; a toy robot with a $10 tag on "ten"; amber strike on "dropping", red $8 on "eight", "$2 off $10 = 20%"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('SAME IDEA, SMALLER', 'A 20% drop', 1, { maxW: 620 });
      ctx.save(); rr(50, 430, 980, 890, 28); ctx.fillStyle = C.panel; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.panelEdge; ctx.stroke(); ctx.restore();
      text('Hypothetical example', 84, 482, { f: FONT.sans(700), size: 30, color: C.muted });
      toy(330, 1030, t);
      // price tag on a string from the robot's hand
      const a = rise(t, tTen - 0.15);
      ctx.save(); ctx.globalAlpha = a.a; ctx.strokeStyle = C.muted; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(500, 1000); ctx.quadraticCurveTo(560, 900, 620, 800); ctx.stroke();
      ctx.translate(0, a.dy); rr(600, 640, 340, 330, 30); ctx.fillStyle = C.ink; ctx.fill();
      ctx.fillStyle = C.panel; ctx.beginPath(); ctx.arc(640, 680, 12, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      text('$10', 770, 790 + a.dy, { f: FONT.mono(700), size: 110, color: C.desk, align: 'center', alpha: a.a });
      const sk = seg(t, tDrop, tDrop + 0.4);
      if (sk > 0) penStroke([[665, 760], [880, 760]], E.pen(sk), C.amber, 9, 29);
      const e = rise(t, tEight - 0.15);
      text('\u25BC $8', 770, 920 + e.dy, { f: FONT.mono(700), size: 96, color: C.bear, align: 'center', alpha: e.a });
      const f = rise(t, tEight + 0.25);
      text('$2 off $10', 770, 1110 + f.dy, { f: FONT.mono(700), size: 52, align: 'center', alpha: f.a });
      text('= 20% down', 770, 1180 + f.dy, { f: FONT.mono(700), size: 52, color: C.amber, align: 'center', alpha: f.a });
    } });
  cue(tTen - 0.1, 'pop', { gain: 0.3 }); cue(tDrop, 'slide', { dur: 0.4, gain: 0.25 }); cue(tEight - 0.1, 'tock', { gain: 0.35 });

  // ---------------------------------------------------------------- 5. LOOKS BACK (line 9): the label covers the past; fog over next
  add({ id: 'past', at: L(9) - 0.05, note: 'cut; same market chart, camera leaves room on the right; amber "Already happened" span over all candles on "already"; fog + "? Next" past the last candle on "next"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('THE NAME LOOKS BACK', 'Not ahead', 1, { maxW: 620 });
      const k = E.cam(seg(t, L(9), L(9) + 1.0)), v = ch.mix(view, viewPast, k);
      ch.draw({ view: v, reveal: N });
      const ak = seg(t, tAlready - 0.15, tAlready + 0.5);
      if (ak > 0) {
        const y = ch.Y(150) + 10, x0 = ch.X(0) - 10, x1 = ch.X(N - 1) + 10;
        penStroke([[x0, y + 18], [x0, y], [x1, y], [x1, y + 18]], E.pen(ak), C.amber, 6, 31);
        text('Already happened', (x0 + x1) / 2, y - 22, { f: FONT.sans(800), size: 44, color: C.amber, align: 'center', alpha: seg(ak, 0.5, 1) });
      }
      const fk = E.out3(seg(t, tNot - 0.1, tNext + 0.2));
      if (fk > 0) {
        const fx = ch.X(N - 0.4), g = ctx.createLinearGradient(fx, 0, fx + 120, 0);
        g.addColorStop(0, 'rgba(22,25,29,0)'); g.addColorStop(1, 'rgba(36,41,47,0.95)');
        ctx.save(); ctx.globalAlpha = fk; ch.clip(); ctx.fillStyle = g; ctx.fillRect(fx, ch.inner.y, ch.inner.x + ch.inner.w - fx, ch.inner.h); ctx.restore();
        const q = rise(t, tNext - 0.15);
        if (q.a > 0) chip('? Next', (fx + ch.inner.x + ch.inner.w) / 2 + 10, ch.Y(118) + q.dy, { f: FONT.sans(800), size: 44, align: 'center', bg: C.cool, alpha: q.a });
      }
      tagNote();
    } });
  cue(tAlready - 0.1, 'slide', { dur: 0.5, gain: 0.25 }); cue(tNext - 0.1, 'tock', { gain: 0.3 });

  // ---------------------------------------------------------------- 6. QUESTION (line 10): a new chart, bull or bear?
  const { candles: q2 } = buildCandles({ start: 62, seed: 9, legs: [
    { to: 70, n: 6 }, { to: 67, n: 2 }, { to: 80, n: 6 }, { to: 74, n: 3 }, { to: 77, n: 2 }, { to: 66, n: 5 }, { to: 69, n: 2 }, { to: 60, n: 5 } ] });
  const QB = { x: 50, y: 430, w: 980, h: 720 }, chq = makeChart(q2, QB, { decimals: 0 });
  const vq = chq.fit(0, q2.length - 1, 0.1, { right: 2.2 });
  const qTop = q2.reduce((b, c, i) => (c.h > q2[b].h ? i : b), 0), qLow = q2.length - 1;
  add({ id: 'quiz', at: L(10) - 0.05, trans: 'fade', note: 'fade -> "Your turn": a new hypothetical weekly chart, top 80 to about 60 over months; "-25% from the top" bracket on "chart"; "Bull?" / "Bear?" with the two small heads on "bull" / "bear"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('YOUR TURN', 'Bull or bear?', 1, { maxW: 620 });
      chq.draw({ view: vq, reveal: q2.length });
      text('1 candle = 1 week', QB.x + QB.w - 180, QB.y + 52, { f: FONT.mono(600), size: 28, color: C.muted, align: 'right' });
      const hi = q2[qTop].h, lo = q2[qLow].l, pct = Math.round((1 - lo / hi) * 100);
      const bk = seg(t, tChart - 0.15, tChart + 0.4);
      if (bk > 0) {
        const x = chq.X(qLow) + 46;
        chq.level(hi, bk, { label: 'Top ' + hi.toFixed(0), from: qTop });
        penStroke([[x - 14, chq.Y(hi)], [x, chq.Y(hi)], [x, chq.Y(lo)], [x - 14, chq.Y(lo)]], E.pen(bk), C.amber, 6, 37);
        text('\u2212' + pct + '%', x - 24, chq.Y(lo) + 64, { f: FONT.mono(700), size: 48, color: C.amber, align: 'right', alpha: seg(bk, 0.5, 1) });
      }
      const a = rise(t, tBullQ - 0.15), b = rise(t, tBearQ - 0.15);
      bullHead(260, 1250 + a.dy, 0.42, { blink: blinkAt(t, 0.4), alpha: a.a }); text('Bull?', 330, 1272 + a.dy, { f: FONT.serif(900), size: 64, alpha: a.a });
      bearHead(640, 1250 + b.dy, 0.42, { blink: blinkAt(t, 2.1), alpha: b.a }); text('Bear?', 710, 1272 + b.dy, { f: FONT.serif(900), size: 64, alpha: b.a });
    } });
  cue(tBullQ - 0.1, 'pop', { gain: 0.3 }); cue(tBearQ - 0.1, 'pop', { gain: 0.3 });

  // ---------------------------------------------------------------- presenter: enters after the hook, glances at the charts
  const bubble = [
    { t: L(2) + 0.1, ...BUB, enter: true },
    { t: L(5) + 0.5, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(8) + 0.1, ...BUB, look: 'cam', dur: 0.3 },
    { t: L(9) + 0.3, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(10) + 0.3, ...BUB, look: 'cam', dur: 0.3 },
  ];
  return { shots, cues, bubble };
}
