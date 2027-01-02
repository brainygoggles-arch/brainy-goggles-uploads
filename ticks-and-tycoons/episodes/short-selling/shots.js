// tt-0042 "How can you sell a stock you don't own?" (short selling)
// Main device: THE TWO-STEP SLIP. A paper slip with two rows, "1 Sold for" and "2 Buy one back", that fills in as the
// story goes: $10 first, then the buy-back price ($6 if it drops; $50 and more if it climbs). Everyday first (a borrowed
// comic book), then shares, then a hypothetical candle chart whose top keeps moving away. Every price is hypothetical.
import { ctx, C, FONT, lerp, clamp, seg, E, rr, TAU, fillAll, text, chip, penStroke, penCircle, rise, measure } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { header, hookHeadline, stamp, takeaway } from './core/scene.js';
import { buildCandles, makeChart, formingState } from './core/chart.js';

// ---------------------------------------------------------------- drawing helpers
const PAPER = '#ECE6D9', PAPER_INK = '#1A1D21', PAPER_MUTED = '#6B6F75';

/** a small person (head + shoulders), optional label under it */
function person(x, y, s, col = C.ink, a = 1, label = null, la = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col;
  ctx.beginPath(); ctx.arc(x, y - 52 * s, 30 * s, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - 50 * s, y + 40 * s); ctx.quadraticCurveTo(x - 50 * s, y - 14 * s, x, y - 14 * s); ctx.quadraticCurveTo(x + 50 * s, y - 14 * s, x + 50 * s, y + 40 * s); ctx.closePath(); ctx.fill();
  ctx.restore();
  if (label && la > 0) text(label, x, y + 40 * s + 56, { f: FONT.sans(800), size: 44, color: C.muted, align: 'center', alpha: a * la });
}

/** an invented comic book cover ("Comet Kid #1"), centred at x,y. s = scale, rot = tilt */
function comic(x, y, s = 1, { a = 1, rot = 0, tag = null, tagA = 1, swing = 0 } = {}) {
  if (a <= 0) return; const w = 200, h = 270;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(-w / 2 + 8, -h / 2 + 10, w, h, 10); ctx.fill();
  rr(-w / 2, -h / 2, w, h, 10); ctx.fillStyle = '#20262D'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.amber; ctx.stroke();
  ctx.fillStyle = C.amber; rr(-w / 2 + 12, -h / 2 + 12, w - 24, 52, 8); ctx.fill();
  ctx.restore();
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  text('COMET KID', 0, -h / 2 + 49, { f: FONT.sans(900), size: 25, color: C.desk, align: 'center' });
  ctx.strokeStyle = C.cool; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-70, 90); ctx.quadraticCurveTo(-20, 40, 30, -10); ctx.stroke();
  ctx.fillStyle = C.ink; ctx.beginPath();
  for (let k = 0; k < 10; k++) { const an = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 18 : 42; ctx.lineTo(44 + Math.cos(an) * r, -22 + Math.sin(an) * r); }
  ctx.closePath(); ctx.fill();
  text('#1', w / 2 - 22, h / 2 - 20, { f: FONT.mono(700), size: 30, color: C.ink, align: 'right' });
  ctx.restore();
  if (tag && tagA > 0) {            // a paper tag on a string from the top-right corner, swinging a little
    const cx = x + (w / 2 - 14) * s, cy = y - (h / 2 - 14) * s;
    const tw = measure(tag, FONT.sans(800), 32) + 36;
    ctx.save(); ctx.globalAlpha *= a * tagA; ctx.translate(cx, cy); ctx.rotate(-0.95 + swing);
    ctx.strokeStyle = C.muted; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 88); ctx.stroke();
    ctx.translate(0, 88); ctx.rotate(0.95 - swing);
    rr(-tw / 2, 0, tw, 56, 10); ctx.fillStyle = PAPER; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 12, 5, 0, TAU); ctx.fillStyle = C.desk; ctx.fill();
    ctx.restore();
    ctx.save(); ctx.globalAlpha *= a * tagA; ctx.translate(cx, cy); ctx.rotate(-0.95 + swing); ctx.translate(0, 88); ctx.rotate(0.95 - swing);
    text(tag, 0, 44, { f: FONT.sans(800), size: 32, color: PAPER_INK, align: 'center' });
    ctx.restore();
  }
}

/** a paper bill with an amount */
function bill(x, y, s, amount, a = 1, rot = 0) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-90, -46, 180, 92, 10); ctx.fillStyle = '#2B3A33'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.muted; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 0, 30, 30, 0, 0, TAU); ctx.strokeStyle = C.muted; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  text(amount, 0, 14, { f: FONT.mono(700), size: 40, color: C.ink, align: 'center' }); ctx.restore();
}

/** THE TWO-STEP SLIP (main device). rows: [{ n, label, value, k (write-on 0..1), valueK, dashed, color }]; (x,y) = top-left */
function slip(x, y, w, rows, { a = 1, title = 'MY TWO STEPS', circle = null } = {}) {
  if (a <= 0) return; const h = 120 + rows.length * 130;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; rr(x + 10, y + 14, w, h, 18); ctx.fill();
  rr(x, y, w, h, 18); ctx.fillStyle = PAPER; ctx.fill();
  ctx.fillStyle = C.desk; for (let k = 0; k < 8; k++) { ctx.beginPath(); ctx.arc(x, y + 40 + k * (h - 80) / 7, 7, 0, TAU); ctx.fill(); }
  ctx.restore();
  text(title, x + 44, y + 66, { f: FONT.mono(700), size: 34, color: PAPER_MUTED, alpha: a, spacing: 3 });
  rows.forEach((r, j) => {
    const ry = y + 120 + j * 130;
    ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = '#CFC8B8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 40, ry); ctx.lineTo(x + w - 40, ry); ctx.stroke(); ctx.restore();
    const k = r.k ?? 1; if (k <= 0) return; const q = rise(k, 0, 1);
    ctx.save(); ctx.globalAlpha *= a * q.a; ctx.beginPath(); ctx.arc(x + 80, ry + 66 - q.dy, 30, 0, TAU); ctx.fillStyle = PAPER_INK; ctx.fill(); ctx.restore();
    text(String(r.n), x + 80, ry + 80 - q.dy, { f: FONT.mono(700), size: 38, color: PAPER, align: 'center', alpha: a * q.a });
    text(r.label, x + 134, ry + 82 - q.dy, { f: FONT.sans(800), size: 50, color: PAPER_INK, alpha: a * q.a });
    const vk = r.valueK ?? k; if (vk <= 0) return; const v = rise(vk, 0, 1);
    if (r.dashed) { ctx.save(); ctx.globalAlpha *= a * v.a; ctx.setLineDash([10, 8]); ctx.strokeStyle = PAPER_MUTED; ctx.lineWidth = 3; rr(x + w - 210, ry + 22, 170, 88, 12); ctx.stroke(); ctx.restore(); }
    text(r.value, x + w - 56, ry + 86 - v.dy, { f: FONT.mono(700), size: 64, color: r.color || PAPER_INK, align: 'right', alpha: a * v.a });
  });
  if (circle) penCircle(circle.x, circle.y, circle.rx, circle.ry, circle.k, C.amber, 7, circle.seed || 5);
}

function arrowHead(x, y, ang, s, col, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(ang); ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-s, -s * 0.6); ctx.lineTo(-s, s * 0.6); ctx.closePath(); ctx.fill(); ctx.restore();
}
const qpt = (p0, p1, p2, u) => [lerp(lerp(p0[0], p1[0], u), lerp(p1[0], p2[0], u), u), lerp(lerp(p0[1], p1[1], u), lerp(p1[1], p2[1], u), u)];
const qpath = (p0, p1, p2, n = 24) => Array.from({ length: n + 1 }, (_, k) => qpt(p0, p1, p2, k / n));

export function buildShots() {
  const shots = [], cues = [], add = (s) => shots.push(s), cue = (t, type, o = {}) => cues.push({ t, type, ...o });

  // ---------------------------------------------------------------- timing (all on the accepted take)
  const tSell0 = Wd('sell', 0), tDont0 = Wd("don't", 0), tOwn0 = Wd('own', 0);
  const tFriend1 = Wd('friend', 1), tLends1 = Wd('lends', 1), tNew1 = Wd('new', 1), tComic1 = Wd('comic', 1);
  const tSell2 = Wd('sell', 2), tTen2 = Wd('ten', 2), tDol2 = Wd('dollars', 2);
  const tLater3 = Wd('later', 3), tBuy3 = Wd('buy', 3), tBack3 = Wd('back', 3), tFor3 = Wd('for', 3), tHim3 = Wd('him', 3);
  const tWhich4 = Wd('which', 4), tWay4 = Wd('way', 4), tGo4 = Wd('go', 4);
  const tDown5 = Wd('down', 5), tSix5 = Wd('six', 5), tCosts5 = Wd('costs', 5), tLess5 = Wd('less', 5);
  const tCalled6 = Wd('called', 6), tShort6 = Wd('short', 6), tSelling6 = Wd('selling', 6);
  const tBorrow7 = Wd('borrow', 7), tSell7 = Wd('sell', 7), tBuy7 = Wd('buy', 7), tLater7 = Wd('later', 7);
  const tGoes8 = Wd('goes', 8), tTw8 = Wd('twenty', 8), tFif8 = Wd('fifty', 8);
  const tStill9 = Wd('still', 9), tBuy9 = Wd('buy', 9), tBack9 = Wd('back', 9);
  const tNo10 = Wd('no', 10), tTop10 = Wd('top', 10), tKeep10 = Wd('keep', 10), tGrow10 = Wd('growing', 10);
  const tWhich11 = Wd('which', 11), tShort11 = Wd('short', 11), tHope11 = Wd('hope', 11);

  // ---------------------------------------------------------------- 1. HOOK (line 0): a borrowed comic sliding to a buyer
  add({ id: 'hook', at: 0, noBubble: true, note: 'frame 0: headline "Sell something" / "you don\'t own?"; a shop counter; the comic book "Comet Kid #1" already sliding across it toward a buyer on the right, a paper tag "Not mine" swinging on a string; on "sell" a "Sold!" chip rises over the buyer; on "don\'t" a pen circle round the "Not mine" tag; amber "?" on "own"',
    draw(lt, d, t) {
      fillAll(C.desk);
      hookHeadline('Sell something', "you don't own?", { y: 250, size: 100 });
      ctx.save(); ctx.fillStyle = '#1B2025'; rr(40, 1060, 1000, 60, 14); ctx.fill(); ctx.fillStyle = '#14181C'; ctx.fillRect(80, 1120, 920, 190); ctx.restore();
      person(905, 980, 1.5, C.ink, 1, null);
      text('Buyer', 905, 1200, { f: FONT.sans(800), size: 44, color: C.muted, align: 'center' });
      const u = E.out3(seg(t, -0.9, 1.5)), cx = lerp(170, 560, u);
      const swing = Math.sin(t * 5.2) * 0.22 * (1 - 0.6 * seg(t, 1.2, 2.6));
      comic(cx, 900, 1.15, { rot: lerp(-0.12, -0.04, u), tag: 'Not mine', swing });
      const s = rise(t, tSell0 - 0.12); if (s.a > 0) chip('Sold!', 905, 700 - s.dy, { f: FONT.sans(800), size: 56, align: 'center', bg: C.amber, fg: C.desk, alpha: s.a, pad: 26 });
      if (t > tDont0 - 0.15) { const tx = cx + 86 * 1.15 + 88 * Math.sin(0.95 - swing), ty = 900 - 121 * 1.15 + 88 * Math.cos(0.95 - swing) + 28; penCircle(tx, ty, 105, 58, E.pen(seg(t, tDont0 - 0.15, tDont0 + 0.3)), C.amber, 6, 11); }
      const q = rise(t, tOwn0 - 0.1);
      if (q.a > 0) text('?', 540, 1300 - q.dy, { f: FONT.serif(900, true), size: 150, color: C.amber, align: 'center', alpha: q.a });
    } });
  cue(0.05, 'slide', { dur: 1.2, gain: 0.05 }); cue(tSell0 - 0.08, 'pop', { gain: 0.09 }); cue(tOwn0 - 0.08, 'tock', { gain: 0.08 });

  // ---------------------------------------------------------------- 2. LEND (line 1): the friend hands over the comic
  const FR = [230, 1120], YOU = [810, 1120];
  add({ id: 'lend', at: L(1) - 0.04, note: 'cut; header "STORY TIME" / "A borrowed comic"; a friend (left) appears with the comic on "friend"; on "lends" the comic floats along a dashed pen arc to "You" (right); a "NEW" chip on "new"; the paper tag "Borrowed" ties on on "comic"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('STORY TIME', 'A borrowed comic', 1, { maxW: 600 });
      const fa = { a: 1 }; person(FR[0], FR[1], 1.6, C.ink, 1, 'Friend', seg(t, tFriend1 - 0.15, tFriend1 + 0.1));
      person(YOU[0], YOU[1], 1.6, C.ink, 1, 'You');
      const p0 = [FR[0] + 40, 820], p1 = [540, 470], p2 = [YOU[0] - 40, 820];
      const k = E.inout3(seg(t, tLends1 - 0.1, tLends1 + 0.75));
      if (k > 0) { ctx.save(); ctx.setLineDash([4, 14]); penStroke(qpath(p0, p1, p2), k, C.muted, 5, 21); ctx.restore(); }
      const [cx, cy] = qpt(p0, p1, p2, k);
      comic(cx, cy + 10, 0.95, { a: fa.a, rot: lerp(-0.08, 0.06, k), tag: 'Borrowed', tagA: seg(t, tComic1 - 0.15, tComic1 + 0.15), swing: Math.sin(t * 4) * 0.12 });
      const n = rise(t, tNew1 - 0.12); if (n.a > 0) chip('NEW', cx - 110, cy - 150 - n.dy, { f: FONT.mono(700), size: 38, align: 'center', bg: C.cool, fg: C.desk, alpha: n.a });
    } });
  cue(tLends1 - 0.05, 'slide', { dur: 0.7, gain: 0.05 }); cue(tNew1 - 0.08, 'tock', { gain: 0.06 }); cue(tComic1 - 0.08, 'pop', { gain: 0.07 });

  // ---------------------------------------------------------------- 3. SELL (line 2): you sell it; $10 comes back; slip row 1
  const SL = { x: 110, y: 930, w: 860 };
  add({ id: 'sell', at: L(2) - 0.04, note: 'cut; header "STEP 1" / "Sell it"; You (left) and a Buyer (right); on "sell" the comic slides to the buyer, the "Borrowed" tag still on it; on "ten" a $10 bill slides back to You; the two-step slip below writes row 1 "Sold for  $10" on "dollars"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('STEP 1', 'Sell it', 1, { maxW: 600 });
      person(230, 760, 1.35, C.ink, 1, 'You'); person(850, 760, 1.35, C.ink, 1, 'Buyer');
      const k = E.inout3(seg(t, tSell2 - 0.1, tSell2 + 0.5));
      comic(lerp(380, 640, k), 600, 0.7, { rot: lerp(0.06, -0.06, k), tag: 'Borrowed', swing: Math.sin(t * 4) * 0.1 });
      const b = E.inout3(seg(t, tTen2 - 0.15, tTen2 + 0.35));
      if (b > 0) bill(lerp(700, 380, b), 800, 1, '$10', Math.min(1, b * 3), lerp(0.08, -0.05, b));
      slip(SL.x, SL.y, SL.w, [{ n: 1, label: 'Sold for', value: '$10', k: seg(t, tDol2 - 0.3, tDol2), valueK: seg(t, tDol2 - 0.15, tDol2 + 0.1) }]);
    } });
  cue(tSell2 - 0.05, 'slide', { dur: 0.5, gain: 0.05 }); cue(tTen2 - 0.1, 'tock', { gain: 0.07 }); cue(tDol2 - 0.1, 'pop', { gain: 0.07 });

  // ---------------------------------------------------------------- 4. BUY BACK (line 3): slip row 2 with "$ ?"; arrow back to the friend
  const SB = { x: 110, y: 470, w: 860 };
  add({ id: 'buyback', at: L(3) - 0.04, note: 'cut (the slip moves up); header "STEP 2" / "Give one back"; slip row 1 "Sold for $10"; a "Later" chip on "later"; row 2 "Buy one back" writes on "buy", its value a dashed box "$ ?"; below, a copy of the comic travels along a pen arrow to the Friend on "him"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('STEP 2', 'Give one back', 1, { maxW: 600 });
      slip(SB.x, SB.y, SB.w, [
        { n: 1, label: 'Sold for', value: '$10' },
        { n: 2, label: 'Buy one back', value: '$ ?', k: seg(t, tBuy3 - 0.25, tBuy3 + 0.05), valueK: seg(t, tBack3 - 0.1, tBack3 + 0.15), dashed: true, color: PAPER_MUTED },
      ]);
      const la = rise(t, tLater3 - 0.15); if (la.a > 0) chip('Later', SB.x + SB.w - 20, SB.y - 6 - la.dy, { f: FONT.sans(800), size: 40, align: 'right', bg: C.panelEdge, fg: C.ink, alpha: la.a });
      const fa = { a: 1, dy: 0 }; person(820, 1170, 1.15, C.ink, 1, null);
      if (fa.a > 0) text('Friend', 820, 1290, { f: FONT.sans(800), size: 40, color: C.muted, align: 'center', alpha: fa.a });
      const k = E.inout3(seg(t, tFor3 - 0.2, tHim3 + 0.25));
      const p0 = [300, 1130], p1 = [500, 1000], p2 = [730, 1120];
      if (fa.a > 0) { penStroke(qpath(p0, p1, p2), k, C.amber, 6, 31); if (k > 0.95) arrowHead(p2[0], p2[1], Math.atan2(p2[1] - 1060, p2[0] - 615), 22, C.amber); }
      comic(210, 1160, 0.5, { a: fa.a, rot: -0.05 });
    } });
  cue(L(3), 'slide', { dur: 0.3, gain: 0.05 }); cue(tBuy3 - 0.1, 'tock', { gain: 0.07 }); cue(tHim3 - 0.1, 'pop', { gain: 0.07 });

  // ---------------------------------------------------------------- 5. GUESS (line 4): a price tag bobbing on a vertical track
  const TX = 540, TY0 = 560, TY1 = 1230, TMID = (TY0 + TY1) / 2, TAMP = (TY1 - TY0) / 2 - 90;
  add({ id: 'guess', at: L(4) - 0.04, note: 'cut; header "QUICK GUESS" / "Which way?"; a vertical track with an up arrowhead on top and a down arrowhead at the bottom; a paper price tag rides up and down it, its number changing live ($14 near the top, $6 near the bottom); "Up?" chip at the top on "which", "Down?" chip at the bottom on "way"; big amber "?" on "go"; the tag keeps bobbing through the pause',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('QUICK GUESS', 'Which way?', 1, { maxW: 600 });
      ctx.save(); ctx.fillStyle = C.panel; rr(TX - 18, TY0, 36, TY1 - TY0, 18); ctx.fill(); ctx.restore();
      arrowHead(TX, TY0 - 30, -Math.PI / 2, 44, C.muted); arrowHead(TX, TY1 + 30, Math.PI / 2, 44, C.muted);
      const ph = Math.sin((t - L(4)) * 2.6), y = TMID - ph * TAMP, price = 10 + ph * 4;
      ctx.save(); rr(TX - 150, y - 56, 300, 112, 18); ctx.fillStyle = PAPER; ctx.fill(); ctx.beginPath(); ctx.arc(TX - 112, y, 10, 0, TAU); ctx.fillStyle = C.desk; ctx.fill(); ctx.restore();
      text('$' + price.toFixed(0), TX + 20, y + 24, { f: FONT.mono(700), size: 70, color: PAPER_INK, align: 'center' });
      const a1 = rise(t, tWhich4 - 0.12); if (a1.a > 0) chip('Up?', TX + 190, TY0 + 30 - a1.dy, { f: FONT.sans(800), size: 60, bg: C.panelEdge, fg: C.ink, alpha: a1.a, pad: 26 });
      const a2 = rise(t, tWay4 - 0.12); if (a2.a > 0) chip('Down?', TX + 190, TY1 - 30 - a2.dy, { f: FONT.sans(800), size: 60, bg: C.panelEdge, fg: C.ink, alpha: a2.a, pad: 26 });
      const a3 = rise(t, tGo4 - 0.1); if (a3.a > 0) text('?', 230, 960 - a3.dy, { f: FONT.serif(900, true), size: 220, color: C.amber, align: 'center', alpha: a3.a });
    } });
  cue(tWhich4 - 0.08, 'tock', { gain: 0.07 }); cue(tWay4 - 0.08, 'tock', { gain: 0.07 });

  // ---------------------------------------------------------------- 6. DOWN (line 5): the price drops to $6; slip row 2 fills $6
  const MB = { x: 50, y: 430, w: 980, h: 470 };
  const dropPts = [10, 10.3, 9.6, 9.8, 8.9, 8.4, 8.7, 7.6, 7.1, 7.3, 6.4, 6.0];
  const SD = { x: 110, y: 940, w: 860 };
  add({ id: 'down', at: L(5) - 0.04, note: 'cut; header "IF IT DROPS" / "Costs less"; "Down!" chip on "Down"; a small hypothetical price panel: a red line (price going down) walks from $10 to $6 under a dashed muted "$10" start line; "$6" chip at its end on "six"; below, the slip: row 1 $10, row 2 "Buy one back" fills "$6" on "six"; pen circle round "$6" on "costs"; "Costs less" chip on "less"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('IF IT DROPS', 'Costs less', 1, { maxW: 600 });
      ctx.save(); rr(MB.x, MB.y, MB.w, MB.h, 28); ctx.fillStyle = C.panel; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.panelEdge; ctx.stroke(); ctx.restore();
      text('Hypothetical example', MB.x + 34, MB.y + 52, { f: FONT.sans(700), size: 30, color: C.muted });
      const X = (i) => lerp(MB.x + 70, MB.x + MB.w - 200, i / (dropPts.length - 1)), Y = (p) => lerp(MB.y + 120, MB.y + MB.h - 60, (11 - p) / 5.5);
      ctx.save(); ctx.setLineDash([10, 10]); ctx.strokeStyle = C.faint; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(MB.x + 70, Y(10)); ctx.lineTo(MB.x + MB.w - 40, Y(10)); ctx.stroke(); ctx.restore();
      text('$10', MB.x + MB.w - 40, Y(10) - 16, { f: FONT.mono(700), size: 38, color: C.muted, align: 'right' });
      const k = seg(t, L(5) + 0.05, tSix5 + 0.1);
      const pts = dropPts.map((p, i) => [X(i), Y(p)]);
      penStroke(pts, k, C.bear, 7, 41);
      if (k > 0) { const m = Math.min(pts.length - 1, Math.floor(k * (pts.length - 1) + 0.001)); ctx.save(); ctx.fillStyle = C.bear; ctx.beginPath(); ctx.arc(pts[m][0], pts[m][1], 11, 0, TAU); ctx.fill(); ctx.restore(); }
      const s6 = rise(t, tSix5 - 0.05); if (s6.a > 0) chip('$6', X(dropPts.length - 1) + 30, Y(6) - s6.dy, { f: FONT.mono(700), size: 44, bg: C.bear, fg: C.desk, alpha: s6.a });
      const dn = rise(t, tDown5 - 0.12); if (dn.a > 0) chip('Down!', MB.x + MB.w - 34, MB.y + 52 - dn.dy, { f: FONT.sans(800), size: 44, align: 'right', bg: C.amber, fg: C.desk, alpha: dn.a });
      const vK = seg(t, tSix5 - 0.1, tSix5 + 0.15);
      slip(SD.x, SD.y, SD.w, [
        { n: 1, label: 'Sold for', value: '$10' },
        { n: 2, label: 'Buy one back', value: vK > 0 ? '$6' : '$ ?', valueK: 1, dashed: vK <= 0, color: vK > 0 ? PAPER_INK : PAPER_MUTED },
      ], { circle: t > tCosts5 - 0.15 ? { x: SD.x + SD.w - 110, y: SD.y + 120 + 130 + 64, rx: 95, ry: 58, k: E.pen(seg(t, tCosts5 - 0.15, tCosts5 + 0.25)), seed: 43 } : null });
      const cl = rise(t, tLess5 - 0.12); if (cl.a > 0) chip('Costs less', SD.x + SD.w - 10, SD.y - 4 - cl.dy, { f: FONT.sans(800), size: 42, align: 'right', bg: C.amber, fg: C.desk, alpha: cl.a });
    } });
  cue(tDown5 - 0.08, 'pop', { gain: 0.09 }); cue(tSix5 - 0.08, 'tock', { gain: 0.07 }); cue(tCosts5 - 0.1, 'slide', { dur: 0.3, gain: 0.04 });

  // ---------------------------------------------------------------- 7. THE NAME (line 6): the one wipe into the stock world
  add({ id: 'name', at: L(6) - 0.04, trans: 'wipe', note: 'wipe (the one wipe: from the comic to stocks); header "WITH STOCKS" / "It has a name"; muted "This is called" on "called"; big serif "Short" on "short", amber italic "selling" on "selling"; pen underline on "selling"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('WITH STOCKS', 'It has a name', 1, { maxW: 600 });
      const a = rise(t, tCalled6 - 0.2); if (a.a > 0) text('This is called', 540, 720 - a.dy, { f: FONT.sans(800), size: 56, color: C.muted, align: 'center', alpha: a.a });
      const b = rise(t, tShort6 - 0.12); if (b.a > 0) text('Short', 540, 900 - b.dy, { f: FONT.serif(900), size: 170, color: C.ink, align: 'center', alpha: b.a });
      const c = rise(t, tSelling6 - 0.12); if (c.a > 0) text('selling', 540, 1080 - c.dy, { f: FONT.serif(900, true), size: 170, color: C.amber, align: 'center', alpha: c.a });
      if (t > tSelling6) penStroke([[300, 1130], [540, 1142], [790, 1124]], E.pen(seg(t, tSelling6, tSelling6 + 0.4)), C.amber, 7, 51);
    } });
  cue(L(6), 'zip', { gain: 0.06 }); cue(tShort6 - 0.08, 'pop', { gain: 0.09 });

  // ---------------------------------------------------------------- 8. THREE STEPS (line 7)
  const STEPS = [['1', 'Borrow shares', tBorrow7], ['2', 'Sell them now', tSell7], ['3', 'Buy them back later', tBuy7]];
  add({ id: 'steps', at: L(7) - 0.04, note: 'cut; header "SHORT SELLING" / "Three steps"; three step rows stack down on "borrow", "sell", "buy": each with a number disc and a small share-certificate icon; a paper "Borrowed" tag on row 1; pen arrows join the rows; "later" circled on "later"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('SHORT SELLING', 'Three steps', 1, { maxW: 600 });
      STEPS.forEach(([n, s, t0], j) => {
        const y = 540 + j * 250, a = rise(t, t0 - 0.15); if (a.a <= 0) return;
        ctx.save(); ctx.globalAlpha *= a.a; rr(70, y - a.dy, 940, 180, 24); ctx.fillStyle = C.panel; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.panelEdge; ctx.stroke(); ctx.restore();
        ctx.save(); ctx.globalAlpha *= a.a; ctx.beginPath(); ctx.arc(150, y + 90 - a.dy, 44, 0, TAU); ctx.fillStyle = C.amber; ctx.fill(); ctx.restore();
        text(n, 150, y + 108 - a.dy, { f: FONT.mono(700), size: 52, color: C.desk, align: 'center', alpha: a.a });
        ctx.save(); ctx.globalAlpha *= a.a; rr(226, y + 44 - a.dy, 110, 92, 10); ctx.fillStyle = PAPER; ctx.fill(); ctx.fillStyle = '#CFC8B8'; for (let r = 0; r < 3; r++) ctx.fillRect(242, y + 80 + r * 18 - a.dy, 78 - r * 18, 7); ctx.restore();
        text('SHARE', 281, y + 70 - a.dy, { f: FONT.mono(700), size: 20, color: PAPER_MUTED, align: 'center', alpha: a.a });
        text(s, 370, y + 110 - a.dy, { f: FONT.sans(800), size: 56, color: C.ink, alpha: a.a });
        if (j > 0) { penStroke([[150, y - 66], [150, y - 14]], E.pen(seg(t, t0 - 0.15, t0 + 0.1)), C.muted, 5, 60 + j); arrowHead(150, y - 8, Math.PI / 2, 18, C.muted, a.a); }
      });
      const b0 = rise(t, tBorrow7 + 0.15); if (b0.a > 0) chip('Borrowed', 990, 540 + 90 - b0.dy, { f: FONT.sans(800), size: 30, align: 'right', bg: PAPER, fg: PAPER_INK, alpha: b0.a, pad: 12 });
      if (t > tLater7 - 0.15) { const w = measure('Buy them back later', FONT.sans(800), 56), wl = measure('later', FONT.sans(800), 56); penCircle(370 + w - wl / 2, 540 + 500 + 92, wl / 2 + 28, 50, E.pen(seg(t, tLater7 - 0.15, tLater7 + 0.3)), C.amber, 6, 63); }
    } });
  STEPS.forEach(([, , t0]) => cue(t0 - 0.1, 'tock', { gain: 0.07 }));

  // ---------------------------------------------------------------- 9-11. THE CLIMB (lines 8-10): one hypothetical chart, the top moves away
  const { candles } = buildCandles({ start: 10, seed: 7, legs: [
    { to: 10.8, n: 3, counter: 0.5, wick: 0.6 }, { to: 9.4, n: 2, wick: 0.6 }, { to: 12.5, n: 2 },
    { to: 18.8, n: 3, counter: 0 }, { o: 18.6, h: 20.6, l: 18.1, c: 20 },
    { to: 45, n: 4, counter: 0 }, { o: 45.5, h: 50.8, l: 44.6, c: 50 },
    { to: 80, n: 4, counter: 0 }, { o: 79, h: 96, l: 78, c: 94 },
  ] });
  const CB = { x: 50, y: 430, w: 980, h: 890 };
  const ch = makeChart(candles, CB, { decimals: 0 });
  const curPrice = (rev) => { const full = Math.floor(rev), fr = rev - full; if (fr > 0 && full < candles.length) return formingState(candles[full], E.inout3(fr)).c; return candles[Math.min(candles.length, Math.max(1, full)) - 1].c; };
  const curHigh = (rev) => { let h = 0; const full = Math.floor(rev), fr = rev - full; for (let i = 0; i < Math.min(full, candles.length); i++) h = Math.max(h, candles[i].h); if (fr > 0 && full < candles.length) h = Math.max(h, formingState(candles[full], E.inout3(fr)).h); return h; };
  const revealAt = (t) => {
    if (t < tGoes8 - 0.2) return 5 + seg(t, L(8), tGoes8 - 0.2) * 0.9;
    if (t < tTw8 + 0.1) return lerp(5.9, 11, E.inout3(seg(t, tGoes8 - 0.2, tTw8 + 0.1)));
    if (t < tFif8 + 0.2) return lerp(11, 16, E.inout3(seg(t, tTw8 + 0.1, tFif8 + 0.2)));
    if (t < tNo10 - 0.4) return 16;
    return lerp(16, 21, E.inout3(seg(t, tNo10 - 0.4, tGrow10 + 0.3)));
  };
  const CAP = 66;                                    // during "no top" the camera stops following, so price runs out of the top
  const viewAt = (t, rev) => { const hi = Math.max(16, curHigh(rev) * 1.16); return { i0: -0.8, i1: 22.6, lo: 0, hi: Math.min(hi, CAP) }; };
  const lossBracket = (t, rev, a) => {
    if (a <= 0) return; const p = Math.max(curPrice(rev), candles[Math.max(0, Math.min(candles.length, Math.floor(rev)) - 1)].c), x = ch.inner.x + ch.inner.w - 60, y0 = ch.Y(10), y1 = Math.max(ch.inner.y - 30, ch.Y(p));
    ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = C.amber; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 24, y0); ctx.lineTo(x, y0); ctx.lineTo(x, y1); ctx.lineTo(x - 24, y1); ctx.stroke(); ctx.restore();
    const my = y0 - 70;
    chip('Loss $' + Math.max(0, Math.round(p - 10)), x - 40, my, { f: FONT.mono(700), size: 44, align: 'right', bg: C.amber, fg: C.desk, alpha: a });
  };
  const soldLevel = () => ch.level(10, 1, { label: 'You sold at $10', labelAt: 'start', from: 0 });

  add({ id: 'climb', at: L(8) - 0.04, note: 'cut; header "WHAT IF IT GOES UP?" / "The price climbs"; hypothetical candle chart starting near $10 with an amber dashed level "You sold at $10"; on "goes up" green candles (price going up) climb to $20 by "Twenty" and $50 by "Fifty"; the camera pulls back as price climbs so the price stays in view; "$20" / "$50" notes on their words',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('WHAT IF IT GOES UP?', 'The price climbs', 1, { maxW: 600 });
      const rev = revealAt(t); ch.draw({ view: viewAt(t, rev), reveal: rev });
      soldLevel();
      const a20 = seg(t, tTw8 - 0.05, tTw8 + 0.3); if (a20 > 0 && t < tFif8 - 0.2) ch.note(10, 20.6, '$20', a20, { dx: -70, dy: -70, color: C.ink, size: 48, align: 'right' });
      const a50 = seg(t, tFif8 - 0.05, tFif8 + 0.3); if (a50 > 0) ch.note(15, 50.8, '$50', a50, { dx: -70, dy: -50, color: C.ink, size: 48, align: 'right' });
    } });
  cue(tGoes8 - 0.1, 'slide', { dur: 1.2, gain: 0.05 }); cue(tTw8 - 0.08, 'tock', { gain: 0.07 }); cue(tFif8 - 0.08, 'thud', { gain: 0.1 });

  add({ id: 'still', at: L(9) - 0.04, note: 'cut (same chart, held: continuity); header "STEP 2 STILL COMES" / "Buy it back"; a paper slip row "2 Buy back $50" rises inside the panel on "still"/"buy"; an amber bracket from the $10 level up to the price with chip "Loss $40" on "back"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('STEP 2 STILL COMES', 'Buy it back', 1, { maxW: 600 });
      const rev = revealAt(t); ch.draw({ view: viewAt(t, rev), reveal: rev });
      soldLevel();
      lossBracket(t, rev, seg(t, tBack9 - 0.2, tBack9 + 0.05));
      const s = rise(t, tStill9 - 0.15);
      if (s.a > 0) { ctx.save(); ctx.globalAlpha *= s.a; rr(110, 560 - s.dy, 470, 140, 18); ctx.fillStyle = PAPER; ctx.fill(); ctx.restore();
        text('2  Buy back', 140, 648 - s.dy, { f: FONT.sans(800), size: 46, color: PAPER_INK, alpha: s.a });
        const v = rise(t, tBuy9 - 0.1); if (v.a > 0) text('$50', 550, 652 - s.dy - v.dy, { f: FONT.mono(700), size: 60, color: PAPER_INK, align: 'right', alpha: s.a * v.a }); }
    } });
  cue(tStill9 - 0.1, 'pop', { gain: 0.07 }); cue(tBack9 - 0.1, 'tock', { gain: 0.07 });

  add({ id: 'no-top', at: L(10) - 0.04, note: 'cut (same chart); header "A PRICE HAS" / "No top"; the camera stops following and green candles run out of the top of the panel; a dashed amber arrow points up out of the panel on "no"/"top", the one stamp "No top"; the amber loss bracket grows with the price and its chip counts up ("Loss $40" ... "Loss $84") through "loss" / "growing"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('A PRICE HAS', 'No top', 1, { maxW: 600 });
      const rev = revealAt(t); ch.draw({ view: viewAt(t, rev), reveal: rev });
      soldLevel();
      lossBracket(t, rev, 1);
      const k = seg(t, tNo10 - 0.2, tTop10 + 0.1), ax = 360;
      if (k > 0) { ctx.save(); ctx.setLineDash([14, 12]); penStroke([[ax, 690], [ax, 550]], E.pen(k), C.amber, 6, 71); ctx.restore(); if (k > 0.9) arrowHead(ax, 532, -Math.PI / 2, 30, C.amber); }
      stamp('No top', tTop10 - 0.05, t, { x: 360, y: 760, size: 90, rot: -0.05 });
    } });
  cue(tTop10 - 0.08, 'slam', { gain: 0.12 }); cue(tKeep10 - 0.1, 'slide', { dur: 0.9, gain: 0.05 });

  // ---------------------------------------------------------------- 12. QUESTION (line 11): the teacher steps forward (the one fade)
  add({ id: 'question', at: L(11) - 0.05, trans: 'fade', note: 'fade (the one fade); the teacher steps forward (centred); "Which way does a" on "which", "short seller hope?" (amber italic) on "short"; chips "Up" / "Down" on "hope"',
    draw(lt, d, t) {
      fillAll(C.desk);
      takeaway(t, '', 'Which way does a', 'short seller hope?', 0, tWhich11 - 0.15, tShort11 - 0.12, { y: 900 });
      const a = rise(t, tHope11 - 0.15);
      if (a.a > 0) {
        chip('Up', 380, 1262 - a.dy, { f: FONT.sans(800), size: 58, align: 'center', bg: C.panelEdge, fg: C.ink, alpha: a.a, pad: 30 });
        chip('Down', 700, 1262 - a.dy, { f: FONT.sans(800), size: 58, align: 'center', bg: C.panelEdge, fg: C.ink, alpha: a.a, pad: 30 });
      }
    } });
  cue(tHope11 - 0.08, 'tock', { gain: 0.08 });

  // ---------------------------------------------------------------- presenter bubble
  const BUB = { x: 884, y: 262, r: 128 }, BUB_CENTER = { x: 540, y: 560, r: 230 };
  const bubble = [
    { t: L(1) + 0.1, ...BUB, enter: true },
    { t: L(2) + 0.6, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(4) + 0.1, ...BUB, look: 'cam', dur: 0.3 },
    { t: L(5) + 0.5, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(7) + 0.1, ...BUB, look: 'cam', dur: 0.3 },
    { t: L(8) + 0.5, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(11) + 0.75, ...BUB_CENTER, look: 'cam', dur: 0.8 },
  ];
  return { shots, cues, bubble };
}
