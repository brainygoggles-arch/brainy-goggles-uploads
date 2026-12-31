// tt-0038 "One share costs $100. You have $10. Stuck?" (fractional shares)
// Main device: THE PUMP COUNTER. A two-row pump display (dollars on top, amount below) first sells gas by the dollar,
// then the same display sells a share by the dollar, and the amount row shows the piece you get.
// The gas price, the made-up names, their prices and every chart are a hypothetical example.
import { ctx, C, FONT, lerp, clamp, seg, E, rr, TAU, fillAll, text, chip, penStroke, penCircle, rise } from './core/lib.js';
import { L, lineWords } from './core/timing.js';
import { buildCandles, makeChart, formingState } from './core/chart.js';
import { BUB, BUB_CENTER, header, hookHeadline, stamp } from './core/scene.js';

// ---------------------------------------------------------------- drawing helpers
const PAPER = '#E9E1CF';
/** a paper money bill (neutral paper, never green: green is only for price going up) */
function bill(x, y, w, h, label, alpha = 1) {
  if (alpha <= 0) return; ctx.save(); ctx.globalAlpha *= alpha;
  rr(x, y, w, h, 14); ctx.fillStyle = PAPER; ctx.fill();
  ctx.strokeStyle = 'rgba(15,17,19,0.45)'; ctx.lineWidth = 3; rr(x + 12, y + 12, w - 24, h - 24, 8); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + w * 0.5, y + h * 0.5, h * 0.26, 0, TAU); ctx.stroke();
  ctx.restore();
  text(label, x + 26, y + h * 0.5 + h * 0.15, { f: FONT.mono(700), size: h * 0.36, color: C.desk, alpha });
  text(label, x + w - 26, y + h * 0.5 + h * 0.15, { f: FONT.mono(700), size: h * 0.36, color: C.desk, align: 'right', alpha });
}
/** one share as a block: panel with an amber edge; fillK = share of it that is yours (amber fill from the left) */
function shareBlock(x, y, w, h, { price = '$100', fillK = 0, alpha = 1, priceSize = 110 } = {}) {
  if (alpha <= 0) return; ctx.save(); ctx.globalAlpha *= alpha;
  rr(x, y, w, h, 24); ctx.fillStyle = C.panel; ctx.fill();
  if (fillK > 0) { ctx.save(); rr(x, y, w, h, 24); ctx.clip(); ctx.fillStyle = C.amber; ctx.fillRect(x, y, w * clamp(fillK), h); ctx.restore(); }
  rr(x, y, w, h, 24); ctx.strokeStyle = C.amber; ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
  text('1 share', x + w / 2, y + 74, { f: FONT.sans(800), size: 46, color: C.muted, align: 'center', alpha });
  text(price, x + w / 2, y + h / 2 + priceSize * 0.42, { f: FONT.mono(700), size: priceSize, color: C.ink, align: 'center', alpha });
}
/** the pump display: two rows (dollars, amount) in a dark glass window */
function display(x, y, w, dollars, amount, unit, digits, alpha = 1, unitAlpha = 1) {
  if (alpha <= 0) return; ctx.save(); ctx.globalAlpha *= alpha;
  rr(x, y, w, 300, 20); ctx.fillStyle = '#0A0C0E'; ctx.fill(); ctx.strokeStyle = C.faint; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
  text('DOLLARS', x + 30, y + 52, { f: FONT.mono(600), size: 30, color: C.muted, alpha, spacing: 2 });
  text('$' + dollars.toFixed(2), x + w - 30, y + 128, { f: FONT.mono(700), size: 78, color: C.ink, align: 'right', alpha });
  text(unit, x + 30, y + 190, { f: FONT.mono(600), size: 30, color: C.muted, alpha: alpha * unitAlpha, spacing: 2 });
  text(amount.toFixed(digits), x + w - 30, y + 268, { f: FONT.mono(700), size: 78, color: C.amber, align: 'right', alpha });
}
/** the pump body (left of the frame); the display sits in its top window */
function pumpBody(x, y, w, h, alpha = 1) {
  if (alpha <= 0) return; ctx.save(); ctx.globalAlpha *= alpha;
  rr(x, y, w, h, 30); ctx.fillStyle = '#1A1E23'; ctx.fill(); ctx.strokeStyle = C.panelEdge; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = C.panelEdge; ctx.fillRect(x - 20, y + h - 24, w + 40, 24);   // base
  ctx.restore();
}
/** a toggle for the guess: Yes | No with a sliding knob (pos 0 = Yes, 1 = No) */
function toggle(cx, cy, pos, knobA, alpha = 1) {
  const w = 560, h = 150, x = cx - w / 2, y = cy - h / 2;
  ctx.save(); ctx.globalAlpha *= alpha; rr(x, y, w, h, h / 2); ctx.fillStyle = C.panel; ctx.fill(); ctx.strokeStyle = C.panelEdge; ctx.lineWidth = 4; ctx.stroke();
  if (knobA > 0) { ctx.globalAlpha *= knobA; rr(lerp(x + 12, x + w / 2 + 2, pos), y + 12, w / 2 - 14, h - 24, (h - 24) / 2); ctx.fillStyle = C.amber; ctx.fill(); }
  ctx.restore();
  const yesOn = knobA > 0 && pos < 0.5, noOn = knobA > 0 && pos >= 0.5;
  text('Yes', x + w * 0.25, cy + 22, { f: FONT.sans(900), size: 62, color: yesOn ? C.desk : C.ink, align: 'center', alpha });
  text('No', x + w * 0.75, cy + 22, { f: FONT.sans(900), size: 62, color: noOn ? C.desk : C.ink, align: 'center', alpha });
}
/** a small tile (an app or a stock) with a status line; ok = offers pieces */
function tile(x, y, name, status, ok, a, sa) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; rr(x, y, 250, 190, 22); ctx.fillStyle = C.panel; ctx.fill(); ctx.strokeStyle = ok ? C.panelEdge : C.faint; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
  text(name, x + 125, y + 72, { f: FONT.sans(800), size: 46, align: 'center', alpha: a });
  if (sa > 0) chip(status, x + 125, y + 138, { f: FONT.sans(800), size: 34, align: 'center', bg: ok ? C.amber : C.panelEdge, fg: ok ? C.desk : C.muted, alpha: a * sa, pad: 14 });
}

export function buildShots() {
  const shots = [], cues = [], add = (s) => shots.push(s), cue = (t, type, o = {}) => cues.push({ t, type, ...o });
  const W_ = (w, i, n = 0) => { const hits = lineWords(i).filter((x) => String(x.w).toLowerCase().replace(/[^a-z']/g, '') === w); if (!hits[n]) throw new Error(`exact word ${w} not in line ${i}`); return hits[n].s; };

  // ---------------------------------------------------------------- timing (all on the accepted take)
  const tTen0 = W_('ten', 0), tHund0 = W_('hundred', 0), tStuck0 = W_('stuck', 0);
  const tGuess1 = W_('guess', 1), tYes1 = W_('yes', 1), tNo1 = W_('no', 1);
  const tGas2 = W_('gas', 2);
  const tWhole3 = W_('whole', 3), tTank3 = W_('tank', 3);
  const tAsk4 = W_('ask', 4), tDol4 = W_('dollars', 4), tMath4 = W_('math', 4);
  const tYes5 = W_('yes', 5), tApps5 = W_('apps', 5), tDol5 = W_('dollar', 5), tGas5 = W_('gas', 5);
  const tFrac6 = W_('fractional', 6), tPiece6 = W_('piece', 6), tOne6 = W_('one', 6);
  const tDol7 = W_('dollars', 7), tTenth7 = W_('tenth', 7);
  const tUp8 = W_('up', 8), tDown8 = W_('down', 8), tToo8 = W_('too', 8);
  const tApp9 = W_('app', 9), tStock9 = W_('stock', 9), tOff9 = W_('offers', 9);
  const t25_10 = W_('twentyfive', 10), tHd10 = W_('hundreddollar', 10), tHow10 = W_('how', 10);

  // ---------------------------------------------------------------- 1. HOOK (line 0): a $10 bill slides up to a $100 share and stops short
  const BLK = { x: 590, y: 560, w: 340, h: 400 }, MB0 = 130, MB1 = 930, MBY = 1150, MBX = (v) => lerp(MB0, MB1, v / 100);
  add({ id: 'hook', at: 0, noBubble: true, note: 'frame 0: headline "$10 in your hand." / "$100 for one share?"; a $10 bill already sliding in from the left toward a "1 share $100" block; a money bar under them: amber $10 fill on "ten", dashed $100 outline on "hundred"; on "stuck" the bill nudges the block and bounces back, pen bracket over the gap "$90 short"',
    draw(lt, d, t) {
      fillAll(C.desk);
      hookHeadline('$10 in your hand.', '$100 for one share?', { y: 270, size: 96 });
      shareBlock(BLK.x, BLK.y, BLK.w, BLK.h);
      const slide = E.out3(seg(t, 0, 1.0));
      const nudge = Math.sin(seg(t, tStuck0 - 0.05, tStuck0 + 0.45) * Math.PI) * 70;
      bill(lerp(-260, 110, slide) + nudge, 680, 400, 190, '$10');
      // money bar: $0..$100
      const ba = rise(t, 0.3, 0.3);
      ctx.save(); ctx.globalAlpha = ba.a; rr(MB0, MBY - 22, MB1 - MB0, 44, 22); ctx.fillStyle = C.panelEdge; ctx.fill(); ctx.restore();
      const fk = E.out3(seg(t, tTen0 - 0.1, tTen0 + 0.35));
      if (fk > 0) { ctx.save(); rr(MB0, MBY - 22, Math.max(44, (MBX(10) - MB0) * fk), 44, 22); ctx.fillStyle = C.amber; ctx.fill(); ctx.restore(); text('$10', MB0, MBY + 82, { f: FONT.mono(700), size: 48, color: C.amber, alpha: fk }); }
      const hk = seg(t, tHund0 - 0.15, tHund0 + 0.4);
      if (hk > 0) {
        ctx.save(); ctx.setLineDash([16, 12]); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.globalAlpha = E.out3(hk);
        rr(MB0 - 8, MBY - 30, (MB1 - MB0 + 16) * E.out3(hk), 60, 30); ctx.stroke(); ctx.restore();
        text('$100', MB1, MBY + 82, { f: FONT.mono(700), size: 48, align: 'right', alpha: E.out3(hk) });
      }
      if (t > tStuck0 - 0.1) {
        penStroke([[MBX(12), MBY - 50], [MBX(12), MBY - 76], [MB1 - 10, MBY - 76], [MB1 - 10, MBY - 50]], E.pen(seg(t, tStuck0 - 0.1, tStuck0 + 0.4)), C.amber, 6, 7);
        const sa = rise(t, tStuck0 + 0.05); if (sa.a > 0) text('$90 short', (MBX(12) + MB1) / 2, MBY - 100 - sa.dy, { f: FONT.sans(800), size: 50, color: C.amber, align: 'center', alpha: sa.a });
      }
    } });
  cue(0.02, 'slide', { dur: 0.9, gain: 0.06 }); cue(tTen0 - 0.08, 'tock', { gain: 0.1 }); cue(tHund0 - 0.1, 'slide', { dur: 0.4, gain: 0.06 }); cue(tStuck0, 'thud', { gain: 0.14 });

  // ---------------------------------------------------------------- 2. QUICK GUESS (line 1): Yes or no? A toggle rocks through the pause
  add({ id: 'guess', at: L(1) - 0.05, note: 'cut; header "QUICK GUESS / Can you buy some?"; the $10 bill and the $100 block side by side with a "?" between; a Yes | No toggle: the knob lands on Yes on "yes", on No on "no", then rocks between them through the pause',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('QUICK GUESS', 'Can you buy some?', rise(t, tGuess1 - 0.3).a, { maxW: 600 });
      bill(110, 600, 340, 162, '$10');
      shareBlock(630, 520, 300, 330, { priceSize: 96 });
      text('?', 540, 730, { f: FONT.serif(900, true), size: 130, color: C.amber, align: 'center', alpha: rise(t, L(1) + 0.2).a });
      let pos = 0; const ka = seg(t, tYes1 - 0.12, tYes1);
      pos = lerp(pos, 1, E.inout3(seg(t, tNo1 - 0.1, tNo1 + 0.1)));
      if (t > tNo1 + 0.35) pos = 0.5 + 0.5 * Math.cos((t - tNo1 - 0.35) * TAU / 0.6);
      toggle(540, 1060, pos, ka, rise(t, L(1) - 0.05, 0.3).a);
    } });
  cue(L(1), 'slide', { dur: 0.3, gain: 0.06 }); cue(tYes1 - 0.05, 'tock', { gain: 0.11 }); cue(tNo1 - 0.05, 'tock', { gain: 0.11 });
  for (let k = 0; k < 2; k++) cue(tNo1 + 0.65 + k * 0.6, 'tock', { gain: 0.05 });

  // ---------------------------------------------------------------- 3. GAS PUMP (lines 2-4): ask for $10 of gas, the pump does the math
  const PX = 110, PY = 470, PW = 420, PH = 800, DX = PX + 30, DY = PY + 40, DW = PW - 60;
  const TKX = 680, TKY = 560, TKW = 230, TKH = 620, TANK = 12;   // tank holds 12 gallons (example)
  const pumpDollars = (t) => 10 * E.inout3(seg(t, tDol4 - 0.05, tMath4 + 0.1));
  add({ id: 'pump', at: L(2) - 0.05, note: 'cut; header "THINK OF / A gas pump"; a pump (left) with a two-row display DOLLARS / GALLONS and "$2.50 a gallon"; a hose to a car tank (right). Line 3: dashed "Full tank" line at the top of the tank on "whole", muted "Not needed" on "tank". Line 4: chip "$10 of gas, please" on "ask"; dollars count 0 -> 10.00 and gallons 0 -> 4.000 from "dollars" to "math"; the tank fills to 4 of 12; pen circle round 4.000 on "math"; "Example numbers"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('THINK OF', 'A gas pump', 1, { maxW: 600 });
      const pa = rise(t, L(2) - 0.05, 0.3);
      pumpBody(PX, PY + pa.dy, PW, PH, pa.a);
      const dl = pumpDollars(t);
      display(DX, DY + pa.dy, DW, dl, dl / 2.5, 'GALLONS', 3, pa.a);
      text('$2.50 a gallon', PX + PW / 2, PY + 420 + pa.dy, { f: FONT.mono(600), size: 38, color: C.muted, align: 'center', alpha: pa.a });
      // nozzle holster + hose to the tank
      ctx.save(); ctx.globalAlpha = pa.a; ctx.fillStyle = C.panelEdge; rr(PX + PW - 20, PY + 520, 60, 120, 12); ctx.fill();
      ctx.strokeStyle = C.faint; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(PX + PW + 20, PY + 620); ctx.bezierCurveTo(PX + PW + 90, PY + 760, TKX - 80, TKY + TKH + 40, TKX - 6, TKY + TKH - 80); ctx.stroke(); ctx.restore();
      // tank (cut-away)
      const ta = rise(t, tGas2 - 0.15, 0.3);
      if (ta.a > 0) {
        ctx.save(); ctx.globalAlpha = ta.a; rr(TKX, TKY, TKW, TKH, 30); ctx.fillStyle = C.panel; ctx.fill();
        const lvl = (dl / 2.5) / TANK; if (lvl > 0) { ctx.save(); rr(TKX, TKY, TKW, TKH, 30); ctx.clip(); ctx.fillStyle = C.amberDim; ctx.fillRect(TKX, TKY + TKH * (1 - lvl), TKW, TKH * lvl); ctx.fillStyle = C.amber; ctx.fillRect(TKX, TKY + TKH * (1 - lvl) - 3, TKW, 6); ctx.restore(); }
        rr(TKX, TKY, TKW, TKH, 30); ctx.strokeStyle = C.faint; ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
        text('Car tank', TKX + TKW / 2, TKY - 30, { f: FONT.sans(800), size: 44, color: C.muted, align: 'center', alpha: ta.a });
      }
      const fa = seg(t, tWhole3 - 0.15, tWhole3 + 0.35);
      if (fa > 0) {
        ctx.save(); ctx.setLineDash([14, 10]); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.globalAlpha = 0.8;
        ctx.beginPath(); ctx.moveTo(TKX - 20, TKY + 40); ctx.lineTo(lerp(TKX - 20, TKX + TKW + 20, E.pen(fa)), TKY + 40); ctx.stroke(); ctx.restore();
        text('Full tank', TKX + TKW / 2, TKY + 100, { f: FONT.sans(800), size: 40, align: 'center', alpha: E.out3(seg(fa, 0.5, 1)) });
      }
      const nn = rise(t, tTank3 - 0.05); if (nn.a > 0) text('Not needed', TKX + TKW / 2, TKY + 150 - nn.dy, { f: FONT.sans(800), size: 36, color: C.muted, align: 'center', alpha: nn.a });
      const aa = rise(t, tAsk4 - 0.15);
      if (aa.a > 0) chip('$10 of gas, please', PX + PW / 2, PY + 500 - aa.dy, { f: FONT.sans(800), size: 40, align: 'center', bg: PAPER, fg: C.desk, alpha: aa.a });
      const ga = rise(t, tMath4 - 0.1);
      if (ga.a > 0) text('4 gallons', TKX + TKW / 2, TKY + TKH * (1 - 4 / TANK) - 24 - ga.dy, { f: FONT.mono(700), size: 36, color: C.amber, align: 'center', alpha: ga.a });
      if (t > tMath4 - 0.15) penCircle(DX + DW - 148, DY + 246, 136, 46, E.pen(seg(t, tMath4 - 0.15, tMath4 + 0.35)), C.amber, 6, 11);
      const ea = rise(t, tMath4 + 0.1); if (ea.a > 0) text('Example numbers', PX + PW / 2, PY + PH - 70 + ea.dy, { f: FONT.sans(700), size: 40, color: C.muted, align: 'center', alpha: ea.a });
    } });
  cue(L(2), 'slide', { dur: 0.4, gain: 0.07 }); cue(tWhole3 - 0.1, 'slide', { dur: 0.4, gain: 0.05 }); cue(tAsk4 - 0.1, 'tock', { gain: 0.1 });
  cue(tDol4, 'slide', { dur: 1.3, gain: 0.05 }); cue(tMath4 - 0.05, 'pop', { gain: 0.13 });

  // ---------------------------------------------------------------- 4. THE SAME PUMP, FOR A SHARE (line 5): buy by the dollar
  const shareDollars = (t) => 10 * E.inout3(seg(t, tDol5 - 0.1, tGas5 + 0.2));
  add({ id: 'sharepump', at: L(5) - 0.05, note: 'carry: the same pump; the tank and hose fade, the "1 share $100" block takes the tank\'s place; the stamp "Yes!" on "yes" (the one stamp); header "STOCK APPS / Buy by the dollar" on "apps"; GALLONS relabels to SHARES, "$2.50 a gallon" to "$100 a share"; on "dollar" dollars count 0 -> 10.00, shares 0 -> 0.100 and the block fills amber to 10%; pen underline under the dollars row; "like $10 of gas" on "gas"',
    draw(lt, d, t) {
      fillAll(C.desk);
      const m = seg(t, L(5) - 0.05, L(5) + 0.5);
      header('THINK OF', 'A gas pump', 1 - seg(t, tApps5 - 0.5, tApps5 - 0.3), { maxW: 600 });
      header('STOCK APPS', 'Buy by the dollar', rise(t, tApps5 - 0.2).a, { maxW: 600 });
      pumpBody(PX, PY, PW, PH);
      const relabel = seg(t, tApps5 - 0.1, tApps5 + 0.25);
      const dl = t < tApps5 - 0.1 ? 10 : t < tDol5 - 0.1 ? 10 * (1 - E.inout3(seg(t, tApps5 - 0.1, tApps5 + 0.3))) : shareDollars(t);
      const usingShares = t >= tApps5 - 0.1;
      const amt = usingShares ? (t < tDol5 - 0.1 ? 0 : dl / 100) : dl / 2.5;
      display(DX, DY, DW, dl, amt, usingShares ? 'SHARES' : 'GALLONS', 3, 1, usingShares ? relabel : 1 - relabel);
      text('$2.50 a gallon', PX + PW / 2, PY + 420, { f: FONT.mono(600), size: 38, color: C.muted, align: 'center', alpha: 1 - relabel });
      text('$100 a share', PX + PW / 2, PY + 420, { f: FONT.mono(600), size: 38, color: C.ink, align: 'center', alpha: relabel });
      // tank + hose fade away, the share block comes in
      ctx.save(); ctx.globalAlpha = 1 - m; rr(TKX, TKY, TKW, TKH, 30); ctx.fillStyle = C.panel; ctx.fill(); ctx.strokeStyle = C.faint; ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
      const ba = rise(t, L(5) + 0.1, 0.4);
      shareBlock(620, 600 + ba.dy, 320, 380, { fillK: t >= tDol5 - 0.1 ? dl / 100 : 0, alpha: ba.a, priceSize: 100 });
      const fa = rise(t, tGas5 - 0.1); if (fa.a > 0) { chip('$10 = 0.1 share', 780, 1040 - fa.dy, { f: FONT.mono(700), size: 40, align: 'center', alpha: fa.a }); }
      if (t > tDol5 - 0.15) penStroke([[DX + 30, DY + 148], [DX + DW / 2, DY + 152], [DX + DW - 30, DY + 147]], E.pen(seg(t, tDol5 - 0.15, tDol5 + 0.3)), C.amber, 6, 15);
      const ga = rise(t, tGas5 - 0.1); if (ga.a > 0) text('like $10 of gas', PX + PW / 2, PY + 520 - ga.dy, { f: FONT.sans(800), size: 40, color: C.muted, align: 'center', alpha: ga.a });
      stamp('Yes!', tYes5 - 0.08, t, { x: 780, y: 1235, size: 96 });
    } });
  cue(tYes5 - 0.03, 'thud', { gain: 0.24 }); cue(tApps5 - 0.1, 'tock', { gain: 0.1 }); cue(tDol5 - 0.05, 'slide', { dur: 1.1, gain: 0.05 }); cue(tGas5 - 0.05, 'pop', { gain: 0.12 });

  // ---------------------------------------------------------------- 5. A PIECE OF ONE SHARE (lines 6-7): the block is cut into tenths, one lifts out
  const PB = { x: 330, y: 470, w: 600, h: 600 }, SL = PB.w / 10;
  add({ id: 'piece', at: L(6) - 0.05, note: 'cut; header "FRACTIONAL SHARE / A piece of one share" on "fractional"; a big "1 share $100" block; 9 pen cuts draw down it on "fractional" (ten slices); on "piece" the first slice slides out to the left, filled amber; pen bracket under the block "1 share" on "one"; line 7: the $10 bill slides in under the slice on "dollars", the other 9 slices dim, chips "One tenth" / "= 0.1 share" on "tenth"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('FRACTIONAL SHARE', 'A piece of one share', rise(t, tFrac6 - 0.25).a, { maxW: 600 });
      const lift = E.inout3(seg(t, tPiece6 - 0.15, tPiece6 + 0.45)), dim = 1 - 0.6 * seg(t, tTenth7 - 0.2, tTenth7 + 0.2);
      // the 9 slices that stay
      ctx.save(); rr(PB.x, PB.y, PB.w, PB.h, 24); ctx.fillStyle = C.panel; ctx.fill(); ctx.restore();
      ctx.save(); ctx.globalAlpha = dim; rr(PB.x, PB.y, PB.w, PB.h, 24); ctx.strokeStyle = C.amber; ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
      text('$100', PB.x + PB.w / 2 + SL / 2, PB.y + PB.h / 2 + 50, { f: FONT.mono(700), size: 120, color: C.ink, align: 'center', alpha: dim * (1 - 0.6 * seg(t, tFrac6, tFrac6 + 0.5)) });
      for (let i = 1; i < 10; i++) {
        const k = seg(t, tFrac6 - 0.1 + i * 0.05, tFrac6 + 0.15 + i * 0.05); if (k <= 0) continue;
        penStroke([[PB.x + SL * i, PB.y + 8], [PB.x + SL * i, PB.y + PB.h - 8]], E.pen(k), i === 1 ? C.amber : C.faint, 4, 40 + i);
      }
      // the lifted slice
      if (lift > 0) {
        const sx = lerp(PB.x, 130, lift);
        ctx.save(); ctx.fillStyle = C.desk; ctx.fillRect(PB.x + 3, PB.y + 3, SL - 3, PB.h - 6); ctx.restore();   // hole it leaves
        ctx.save(); ctx.setLineDash([10, 10]); ctx.strokeStyle = C.faint; ctx.lineWidth = 3; ctx.globalAlpha = lift; ctx.strokeRect(PB.x + 6, PB.y + 6, SL - 9, PB.h - 12); ctx.restore();
        ctx.save(); rr(sx, PB.y, SL, PB.h, 14); ctx.fillStyle = C.amber; ctx.fill(); ctx.restore();
        const pl = rise(t, tPiece6 + 0.1); if (pl.a > 0) chip('A piece', 70, PB.y - 50 - pl.dy, { f: FONT.sans(800), size: 42, alpha: pl.a });
      }
      if (t > tOne6 - 0.15) { ctx.save(); ctx.globalAlpha = 1 - seg(t, tTenth7 - 0.3, tTenth7); penStroke([[PB.x + 10, PB.y + PB.h + 30], [PB.x + 10, PB.y + PB.h + 58], [PB.x + PB.w - 10, PB.y + PB.h + 58], [PB.x + PB.w - 10, PB.y + PB.h + 30]], E.pen(seg(t, tOne6 - 0.15, tOne6 + 0.35)), C.amber, 6, 17); ctx.restore(); }
      const oa = rise(t, tOne6); if (oa.a > 0) text('1 share = $100', PB.x + PB.w / 2, PB.y + PB.h + 130 - oa.dy, { f: FONT.mono(700), size: 50, align: 'center', alpha: oa.a * (1 - seg(t, tDol7 - 0.4, tDol7 - 0.2)) });
      // line 7: your $10 buys the slice
      const bk = E.out3(seg(t, tDol7 - 0.25, tDol7 + 0.35));
      if (bk > 0) bill(lerp(-300, 70, bk), PB.y + PB.h + 70, 240, 114, '$10');
      const ta = rise(t, tTenth7 - 0.15);
      if (ta.a > 0) { text('One tenth', 360, PB.y + PB.h + 150 - ta.dy, { f: FONT.serif(900), size: 76, alpha: ta.a }); text('= 0.1 share', 360, PB.y + PB.h + 222 - ta.dy, { f: FONT.mono(700), size: 56, color: C.amber, alpha: ta.a }); }
    } });
  cue(tFrac6 - 0.05, 'slide', { dur: 0.7, gain: 0.06 }); cue(tPiece6 - 0.1, 'slide', { dur: 0.5, gain: 0.08 }); cue(tOne6 - 0.1, 'tock', { gain: 0.1 });
  cue(tDol7 - 0.2, 'slide', { dur: 0.5, gain: 0.06 }); cue(tTenth7 - 0.08, 'pop', { gain: 0.14 });

  // ---------------------------------------------------------------- 6. YOUR PIECE MOVES WITH THE PRICE (line 8): $100 -> $120 -> $90, the piece $10 -> $12 -> $9
  const RAW = [[100, 100.9, 99.5, 100.6], [100.6, 101.2, 100.1, 100.4], [100.4, 101.5, 100.2, 101.2], [101.2, 101.4, 100.3, 100.5], [100.5, 100.8, 99.4, 99.7],
    [99.7, 100.2, 99.0, 99.3], [99.3, 100.0, 98.9, 99.8], [99.8, 100.3, 99.3, 99.5], [99.5, 100.1, 99.2, 99.9], [99.9, 100.4, 99.4, 99.6], [99.6, 100.6, 99.2, 100.0],
    [100.0, 103.6, 99.7, 103.1], [103.1, 106.8, 102.6, 106.2], [106.2, 109.5, 105.1, 105.6], [105.6, 112.8, 105.2, 112.1], [112.1, 116.9, 111.6, 116.3], [116.3, 120.0, 115.8, 119.2],
    [119.2, 119.6, 115.0, 115.6], [115.6, 116.4, 111.2, 111.9], [111.9, 113.4, 111.4, 112.9], [112.9, 113.2, 107.5, 108.1], [108.1, 108.7, 103.4, 104.0], [104.0, 104.5, 98.6, 99.2],
    [99.2, 100.1, 94.5, 95.0], [95.0, 95.6, 89.6, 90.0]];
  const CC = buildCandles({ start: 100, legs: RAW.map(([o, h, l, c]) => ({ o, h, l, c })) }).candles, N = CC.length, PK = 16;   // index 16 = the $120 top
  if (CC[10].c !== 100 || CC[PK].h !== 120 || Math.max(...CC.map((c) => c.h)) !== 120 || CC[N - 1].c !== 90) throw new Error('price path must start at 100, top at 120 on candle 16, end at 90');
  const BOXP = { x: 50, y: 430, w: 980, h: 640 }, chP = makeChart(CC, BOXP, { decimals: 0 }), VP = chP.fit(0, N - 1, 0.12, { lo: 86, hi: 124, right: 2.5 });
  const revealAt = (t) => {
    if (t < tUp8 + 0.1) return lerp(11, PK + 1, E.inout3(seg(t, L(8) + 0.05, tUp8 + 0.1)));
    return lerp(PK + 1, N, E.inout3(seg(t, tUp8 + 0.1, tToo8 + 0.2)));
  };
  const priceAt = (r) => { const full = Math.floor(r), fr = r - full; if (fr > 0 && full < N) return formingState(CC[full], E.inout3(fr)).c; return CC[Math.max(0, Math.min(N, full) - 1)].c; };
  add({ id: 'moves', at: L(8) - 0.05, trans: 'wipe', note: 'wipe (the one wipe); header "YOUR PIECE / Moves with the price"; hypothetical chart "Made-up Co." starting at $100 (dashed "Start $100" level), rising to $120 by "up", falling to $90 by "too" (tag); a card under it "Your piece · 0.1 share" whose value is 0.1 x the live price: $10.00 -> $12.00 -> $9.00, green while above $10 and red while below',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('YOUR PIECE', 'Moves with the price', 1, { maxW: 600 });
      const r = revealAt(t), p = priceAt(r);
      chP.draw({ view: VP, reveal: r });
      text('Made-up Co.', BOXP.x + 34, BOXP.y + 104, { f: FONT.sans(800), size: 44, color: C.amber });
      chP.level(100, seg(t, L(8) - 0.05, L(8) + 0.5), { label: 'Start  $100', color: C.muted, labelAt: 'start', from: 0 });
      // the piece card
      const v = p * 0.1, col = v > 10.004 ? C.bull : v < 9.996 ? C.bear : C.ink;
      ctx.save(); rr(70, 1110, 880, 210, 26); ctx.fillStyle = C.panel; ctx.fill(); ctx.strokeStyle = C.panelEdge; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
      text('Your piece', 110, 1190, { f: FONT.sans(800), size: 50 });
      text('0.1 share', 110, 1262, { f: FONT.mono(600), size: 40, color: C.muted });
      text('$' + v.toFixed(2), 910, 1250, { f: FONT.mono(700), size: 104, color: col, align: 'right' });
    } });
  cue(L(8) - 0.05, 'zip', { gain: 0.08 }); cue(tUp8 - 0.1, 'tock', { gain: 0.1 }); cue(tDown8 - 0.1, 'tock', { gain: 0.1 });

  // ---------------------------------------------------------------- 7. NOT EVERYWHERE (line 9): some apps and some stocks only sell whole shares
  const TX = [70, 360, 650];
  add({ id: 'noteverywhere', at: L(9) - 0.05, note: 'cut; header "NOT EVERYWHERE / Some sell whole shares only"; row "Apps": App A / App B / App C appear on "app", statuses "Pieces" / "Whole only" / "Pieces"; row "Stocks": Stock X / Stock Y / Stock Z on "stock", statuses "Pieces" / "Pieces" / "Whole only"; pen circles round the two "Whole only" tiles on "offers"; "Made-up names"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('NOT EVERYWHERE', 'Some sell whole shares only', 1, { maxW: 600 });
      const a1 = rise(t, L(9) + 0.0, 0.3), s1 = seg(t, tApp9 + 0.05, tApp9 + 0.3);
      if (a1.a > 0) text('Apps', 70, 520 - a1.dy, { f: FONT.mono(600), size: 36, color: C.muted, alpha: a1.a });
      ['App A', 'App B', 'App C'].forEach((n, i) => tile(TX[i], 550 + a1.dy, n, i === 1 ? 'Whole only' : 'Pieces', i !== 1, rise(t, L(9) + i * 0.08, 0.3).a, s1));
      const a2 = rise(t, tStock9 - 0.3, 0.3), s2 = seg(t, tStock9 + 0.05, tStock9 + 0.3);
      if (a2.a > 0) text('Stocks', 70, 880 - a2.dy, { f: FONT.mono(600), size: 36, color: C.muted, alpha: a2.a });
      ['Stock X', 'Stock Y', 'Stock Z'].forEach((n, i) => tile(TX[i], 910 + a2.dy, n, i === 2 ? 'Whole only' : 'Pieces', i !== 2, rise(t, tStock9 - 0.3 + i * 0.08, 0.3).a, s2));
      const ck = seg(t, tOff9 - 0.15, tOff9 + 0.35);
      if (ck > 0) { penCircle(TX[1] + 125, 645, 142, 116, E.pen(ck), C.amber, 6, 21); penCircle(TX[2] + 125, 1005, 142, 116, E.pen(seg(ck, 0.2, 1)), C.amber, 6, 23); }
      const ma = rise(t, tOff9 + 0.3); if (ma.a > 0) text('Made-up names', 540, 1200 + ma.dy, { f: FONT.sans(700), size: 40, color: C.muted, align: 'center', alpha: ma.a });
    } });
  cue(L(9), 'slide', { dur: 0.3, gain: 0.06 }); cue(tApp9 - 0.1, 'tock', { gain: 0.1 }); cue(tStock9 - 0.1, 'tock', { gain: 0.1 }); cue(tOff9 - 0.1, 'slide', { dur: 0.5, gain: 0.06 });

  // ---------------------------------------------------------------- 8. QUESTION (line 10): $25 and a $100 share: how much do you own?
  add({ id: 'question', at: L(10) - 0.05, trans: 'fade', note: 'fade (the one fade); teacher steps forward (centred); a $25 bill on "twenty-five", the "1 share $100" block on "hundred-dollar", a big amber "?" between them on "how"',
    draw(lt, d, t) {
      fillAll(C.desk);
      const b = E.out3(seg(t, t25_10 - 0.25, t25_10 + 0.3)), s = rise(t, tHd10 - 0.15, 0.3), q = rise(t, tHow10 - 0.1, 0.3);
      if (b > 0) bill(lerp(-280, 80, b), 960, 340, 162, '$25');
      shareBlock(610, 880, 320, 330, { alpha: s.a, priceSize: 96 });
      if (q.a > 0) text('?', 515, 1130 - q.dy, { f: FONT.serif(900, true), size: 190, color: C.amber, align: 'center', alpha: q.a });
    } });
  cue(t25_10 - 0.2, 'slide', { dur: 0.4, gain: 0.06 }); cue(tHd10 - 0.1, 'tock', { gain: 0.1 }); cue(tHow10 - 0.05, 'pop', { gain: 0.14 });

  // ---------------------------------------------------------------- presenter: enters after the hook, glances at the scene, steps forward for the question
  const bubble = [
    { t: L(1) + 0.1, ...BUB, enter: true },
    { t: L(2) + 0.4, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(5) + 0.1, ...BUB, look: 'cam', dur: 0.3 },
    { t: L(6) + 0.6, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(7) + 0.2, ...BUB, look: 'cam', dur: 0.3 },
    { t: L(8) + 0.5, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(9) + 0.2, ...BUB, look: 'cam', dur: 0.3 },
    { t: L(10) + 1.0, ...BUB_CENTER, look: 'cam', dur: 0.8 },
  ];
  return { shots, cues, bubble };
}
