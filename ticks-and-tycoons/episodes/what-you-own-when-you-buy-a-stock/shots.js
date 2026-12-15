// tt-0007 "What do you actually own?": a code-drawn pizza shop is cut into 10 x 10 pieces; one piece becomes "yours"
// and then acts out what an owner gets and does not get. Main device: the shop itself as a sliced puzzle.
import { ctx, setCtx, C, FONT, W, H, clamp, lerp, seg, E, rr, fillAll, text, chip, penStroke, penCircle, rise, measure, rnd, TAU } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { buildCandles, makeChart } from './core/chart.js';
import { BOX, BUB, BUB_CENTER, header, hookHeadline } from './core/scene.js';

// ---- tones (tints of the channel palette; green/red stay for price only)
const WALL = '#2A3037', WALL2 = '#323942', DARK = '#1B2026', INKD = '#C9C3B6', CRUST = '#C68E34', CHEESE = '#F4C768', PEP = '#8C5A28', GLOW = '#F2B544';
const S = 900;                                   // the shop is drawn in a 900 x 900 local box
const YC = 7, YR = 3;                            // your piece: column, row (awning scallops + door top: easy to recognise)

const circ = (x, y, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
const box = (x, y, w, h, r, col, edge, lw = 3) => { rr(x, y, w, h, r); if (col) { ctx.fillStyle = col; ctx.fill(); } if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); } };

function pizza(x, y, r, rot = 0, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot);
  circ(0, 0, r, CRUST); circ(0, 0, r * 0.86, CHEESE);
  for (const [px, py] of [[-0.42, -0.3], [0.1, -0.55], [0.5, -0.2], [-0.5, 0.25], [0.0, 0.05], [0.42, 0.4], [-0.1, 0.56]]) circ(px * r, py * r, r * 0.135, PEP);
  ctx.strokeStyle = CRUST; ctx.lineWidth = Math.max(1.5, r * 0.025);
  for (let i = 0; i < 4; i++) { const q = i * Math.PI / 4 + 0.2; ctx.beginPath(); ctx.moveTo(Math.cos(q) * r * 0.86, Math.sin(q) * r * 0.86); ctx.lineTo(-Math.cos(q) * r * 0.86, -Math.sin(q) * r * 0.86); ctx.stroke(); }
  ctx.restore();
}
function oven(x, y, s, t, a = 1) {               // centre x, base y, width 2*s
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y);
  box(s * 0.32, -s * 1.75, s * 0.3, s * 0.4, 4, '#59616B');                                             // chimney
  ctx.fillStyle = '#6B737D'; ctx.beginPath(); ctx.moveTo(-s, 0); ctx.lineTo(-s, -s * 0.55); ctx.arc(0, -s * 0.55, s, Math.PI, 0); ctx.lineTo(s, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#565E68'; ctx.lineWidth = s * 0.03;
  for (let i = 1; i < 8; i++) { const q = Math.PI + i * Math.PI / 8; ctx.beginPath(); ctx.moveTo(Math.cos(q) * s * 0.66, -s * 0.5 + Math.sin(q) * s * 0.66); ctx.lineTo(Math.cos(q) * s * 0.98, -s * 0.55 + Math.sin(q) * s * 0.98); ctx.stroke(); }
  ctx.fillStyle = '#14171A'; ctx.beginPath(); ctx.moveTo(-s * 0.6, -s * 0.16); ctx.lineTo(-s * 0.6, -s * 0.5); ctx.arc(0, -s * 0.5, s * 0.6, Math.PI, 0); ctx.lineTo(s * 0.6, -s * 0.16); ctx.closePath(); ctx.fill();
  for (let i = -2; i <= 2; i++) {                // flames
    const h = s * (0.42 + 0.14 * Math.sin(t * 9 + i * 2.3) - Math.abs(i) * 0.07), fx = i * s * 0.19;
    ctx.fillStyle = i % 2 ? CRUST : GLOW; ctx.beginPath(); ctx.moveTo(fx - s * 0.14, -s * 0.17); ctx.quadraticCurveTo(fx - s * 0.12, -s * 0.17 - h * 0.6, fx + Math.sin(t * 7 + i) * s * 0.04, -s * 0.17 - h); ctx.quadraticCurveTo(fx + s * 0.13, -s * 0.17 - h * 0.5, fx + s * 0.14, -s * 0.17); ctx.fill();
  }
  box(-s * 1.06, -s * 0.16, s * 2.12, s * 0.16, 6, '#7F8791'); ctx.restore();
}
/** the pizza shop in a 900 x 900 local box. lights 1 = open and busy, 0 = dark and closed */
function shop(t, { lights = 1, tagless = true } = {}) {
  const on = lights;
  box(70, 150, 760, 720, 10, WALL);
  ctx.save(); rr(70, 150, 760, 720, 10); ctx.clip(); ctx.fillStyle = WALL2;                              // bricks
  for (let r = 0; r < 15; r++) for (let c = 0; c < 7; c++) if (rnd(r * 9 + c) > 0.45) ctx.fillRect(70 + c * 118 + (r % 2 ? 52 : 0), 156 + r * 48, 104, 38);
  ctx.restore();
  box(40, 862, 820, 26, 8, '#4A5058');                                                                  // step
  // sign
  box(110, 40, 680, 152, 22, DARK, INKD, 6);
  text('PIZZA SHOP', 450, 144, { f: FONT.serif(900), size: 92, align: 'center', color: C.ink, alpha: 0.35 + 0.65 * on });
  for (let i = 0; i < 12; i++) circ(140 + i * 56.4, 58, 6, on > 0.5 && Math.floor(t * 3 + i) % 3 ? GLOW : '#5A5040');
  // window
  box(110, 330, 440, 380, 12, '#12161A');
  ctx.save(); rr(110, 330, 440, 380, 12); ctx.clip();
  ctx.globalAlpha *= 0.12 + 0.9 * on * 0.28; ctx.fillStyle = GLOW; ctx.fillRect(110, 330, 440, 380); ctx.globalAlpha = 1;
  ctx.restore();
  ctx.save(); rr(110, 330, 440, 380, 12); ctx.clip(); ctx.globalAlpha *= 0.25 + 0.75 * on;
  oven(232, 650, 96, on > 0.5 ? t : 0); box(110, 648, 440, 70, 0, '#59616B');
  pizza(438, 566, 84, on > 0.5 ? t * 0.5 : 0); ctx.restore();
  box(110, 330, 440, 380, 12, null, INKD, 10);
  ctx.strokeStyle = INKD; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(342, 330); ctx.lineTo(342, 420); ctx.stroke();
  // door
  box(608, 330, 190, 532, 10, '#3B434D', INKD, 8); box(634, 360, 138, 270, 8, on > 0.5 ? '#5B4A2A' : '#15191D', INKD, 5); circ(776, 668, 11, INKD);
  const oy = 468; box(642, oy, 122, 58, 8, on > 0.5 ? C.ink : '#2A3037', on > 0.5 ? null : INKD, 3);
  text(on > 0.5 ? 'OPEN' : 'CLOSED', 703, oy + 40, { f: FONT.sans(900), size: on > 0.5 ? 34 : 26, align: 'center', color: on > 0.5 ? C.desk : INKD });
  // awning
  for (let i = 0; i < 18; i++) { const x = 45 + i * 45, q = (i - 9) * 45 * 0.97; ctx.fillStyle = i % 2 ? C.cool : C.ink; ctx.beginPath(); ctx.moveTo(450 + q, 206); ctx.lineTo(450 + q + 43.8, 206); ctx.lineTo(x + 45, 302); ctx.arc(x + 22.5, 302, 22.5, 0, Math.PI); ctx.closePath(); ctx.fill(); }
  if (on < 0.5) { ctx.save(); ctx.globalAlpha = 0.45; ctx.fillStyle = C.desk; ctx.fillRect(40, 30, 820, 840); ctx.restore(); }
}
function drawShop(t, x, y, size, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(size / S, size / S); shop(t, o); ctx.restore(); }
let off = null;
/** the shop picture for this frame, once, so 100 pieces can be cut from it */
function shopImage(t, o) {
  if (!off) { off = document.createElement('canvas'); off.width = off.height = S; }
  const main = ctx, oc = off.getContext('2d'); oc.setTransform(1, 0, 0, 1, 0, 0); oc.globalAlpha = 1; oc.letterSpacing = '0px'; oc.clearRect(0, 0, S, S); setCtx(oc); shop(t, o); setCtx(main); return off;
}
/** your piece: a sharp crop of the shop on a solid tile with an amber edge. centre x,y */
function piece(x, y, size, t, { rot = 0, legs = -1, edge = 1, a = 1, dead = 0 } = {}) {
  const c = S / 10, k = size / c;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot);
  if (legs >= 0) {
    ctx.strokeStyle = C.ink; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [sx, ph] of [[-0.2, 0], [0.2, Math.PI]]) { const q = Math.sin(legs + ph), up = Math.max(0, Math.cos(legs + ph)) * 16; ctx.beginPath(); ctx.moveTo(sx * size, size / 2); ctx.lineTo(sx * size + q * 14, size / 2 + 34 - up * 0.5); ctx.lineTo(sx * size + q * 28, size / 2 + 72 - up); ctx.lineTo(sx * size + q * 28 + 22, size / 2 + 72 - up); ctx.stroke(); }
  }
  ctx.save(); rr(-size / 2, -size / 2, size, size, size * 0.09); ctx.fillStyle = WALL; ctx.fill(); ctx.clip();
  ctx.scale(k, k); ctx.translate(-(YC + 0.5) * c, -(YR + 0.5) * c); shop(t); ctx.restore();
  if (dead > 0) { rr(-size / 2, -size / 2, size, size, size * 0.09); ctx.globalAlpha *= 0.6 * dead; ctx.fillStyle = C.desk; ctx.fill(); ctx.globalAlpha /= 0.6 * dead; }
  if (edge > 0) { rr(-size / 2, -size / 2, size, size, size * 0.09); ctx.strokeStyle = C.amber; ctx.lineWidth = Math.max(4, size * 0.035) * edge; ctx.stroke(); }
  ctx.restore();
}
/** 100 pieces. gap in px between them; skip = leave a hole for your piece; per(i,c,r) -> {dx,dy,s,a} */
function grid(img, x, y, size, gap, { skip = false, per } = {}) {
  const c = S / 10, d = size / 10, o = -(gap * 9) / 2;
  for (let r = 0; r < 10; r++) for (let q = 0; q < 10; q++) {
    if (skip && q === YC && r === YR) continue;
    const m = per ? per(r * 10 + q, q, r) : null, s = d * (m?.s ?? 1), px = x + o + q * (d + gap) + d / 2 + (m?.dx ?? 0), py = y + o + r * (d + gap) + d / 2 + (m?.dy ?? 0);
    ctx.save(); ctx.globalAlpha *= m?.a ?? 1;
    if (gap > 0.5) { rr(px - s / 2, py - s / 2, s, s, 6); ctx.fillStyle = C.panel; ctx.fill(); ctx.strokeStyle = C.panelEdge; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.drawImage(img, q * c, r * c, c, c, px - s / 2, py - s / 2, s + (gap < 0.5 ? 0.6 : 0), s + (gap < 0.5 ? 0.6 : 0)); ctx.restore();
  }
}
const slot = (x, y, size, gap) => { const d = size / 10, o = -(gap * 9) / 2; return [x + o + YC * (d + gap) + d / 2, y + o + YR * (d + gap) + d / 2]; };
function coin(x, y, r, a = 1, bright = true) {
  ctx.save(); ctx.globalAlpha *= a; circ(x, y, r, bright ? C.amber : '#7A6130'); circ(x, y, r * 0.78, bright ? '#D99C30' : '#66512A');
  text('$', x, y + r * 0.36, { f: FONT.sans(900), size: r * 1.05, align: 'center', color: bright ? C.desk : '#2A2215' }); ctx.restore();
}
const panel = (b) => box(b.x, b.y, b.w, b.h, 28, C.panel, C.panelEdge, 2);
const hypo = (b) => text('Hypothetical example', b.x + 34, b.y + 52, { f: FONT.sans(700), size: 30, color: C.muted });
const ground = (y) => { ctx.save(); ctx.strokeStyle = C.panelEdge; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); ctx.restore(); };

export function buildShots() {
  const shots = [], cues = [], add = (s) => shots.push(s), cue = (t, type, o = {}) => cues.push({ t, type, ...o });

  // ---------- timing
  const tOwn = Wd('actually', 0), tSay = L(1), tPz = Wd('The', 1), tOv = T.words.filter((w) => w.line === 1 && /^the$/i.test(w.w))[1].s, tGuess = Wd('take', 1);
  const tCut = L(2), tHund = Wd('hundred', 2), tPieces = Wd('pieces', 2), tEach = L(3), tShare = Wd('share', 3), tOne = Wd('one', 3);
  const tBut = L(4), tWalk = Wd('walk', 4), tTake = Wd('take', 4), tFree = Wd('free', 4), tThose = T.words.filter((w) => w.line === 4 && /^the$/i.test(w.w))[0].s;
  const tUsu = L(5), tVote = Wd('vote', 5), tAnd = Wd('and', 5), tMoney = Wd('extra', 5), tSome = Wd('some', 5);
  const tWell = L(6), tMore = Wd('more', 6), tBroke = T.words.filter((w) => w.line === 6 && /^shop$/i.test(w.w))[1].s, tBr = Wd('broke', 6), tZero = Wd('zero', 6);
  const tSo = L(7), tNum = Wd('number', 7), tIts = Wd("it's", 7), tTiny = Wd('tiny', 7), tComp = Wd('company', 7), tBe = L(8), tWhat = Wd('what', 8), tG2 = Wd('guess', 8);

  // ---------- 1. HOOK: the shop, alive from frame 0; a tag on a string swings from the awning and turns over to "?"
  const tag = (t, x, y) => {
    const sw = Math.sin(t * 3.4 + 0.9) * 0.16 * Math.exp(-t * 0.12), f = Math.cos(Math.PI * E.inout3(seg(t, tOwn - 0.1, tOwn + 0.4))), back = f < 0;
    ctx.save(); ctx.translate(x, y); ctx.rotate(sw); ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 96); ctx.stroke(); circ(0, 0, 9, C.ink);
    ctx.translate(0, 92); ctx.scale(Math.max(0.03, Math.abs(f)), 1);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(-128, 10, 256, 220, 26); ctx.fill();
    ctx.fillStyle = C.amber; rr(-132, 0, 264, 218, 26); ctx.fill(); circ(0, 24, 10, C.desk);
    if (!back) { text('1 STOCK', 0, 104, { f: FONT.sans(900), size: 47, align: 'center', color: C.desk }); text('it’s yours', 0, 172, { f: FONT.serif(900, true), size: 48, align: 'center', color: C.desk }); }
    else text('?', 0, 190, { f: FONT.serif(900), size: 190, align: 'center', color: C.desk });
    ctx.restore();
  };
  const hook = (t) => {
    fillAll(C.desk); ground(1300);
    const k = E.cam(seg(t, tSay + 0.1, tPz + 0.1)), z = 1 + 0.03 * seg(t, 0, tSay) + 0.13 * k, px = 540, py = lerp(900, 932, k);
    ctx.save(); ctx.translate(540, 880); ctx.scale(z, z); ctx.translate(-px, -py + 20);
    drawShop(t, 90, 440, 880); tag(t, 790, 735 - 0); ctx.restore();
    const a = 1 - seg(t, tSay + 0.1, tSay + 0.4);
    if (a > 0) { ctx.save(); ctx.globalAlpha = a; hookHeadline('You bought a stock.', 'So what’s yours?'); ctx.restore(); }
  };
  add({ id: 'H1', at: 0, note: 'pizza shop alive in frame 0; "1 stock" tag swings, flips to "?" on "actually"; pushes into the window on "pizza shop"', draw: (lt, d, t) => hook(t) });
  cue(tOwn, 'slide', { dur: 0.4, gain: 0.22 });

  // ---------- 2. GUESS: pizza? oven? or...?
  add({ id: 'G2', at: tPz - 0.08, note: 'guess board: pizza on "The pizza?", oven on "The oven?", mystery piece + countdown ring on "Take a guess"',
    draw(lt, d, t) {
      fillAll(C.desk); hookHeadline('Which one', 'is yours?');
      const item = (t0, x, y, lab, fn, ly = 268) => { const r = rise(t - t0, 0, 0.25); ctx.save(); ctx.globalAlpha = lerp(0.2, 1, r.a); ctx.translate(0, r.dy * 2); fn(); text(lab, x, y + ly, { f: FONT.serif(900), size: 62, align: 'center' }); ctx.restore(); };
      item(tPz - 0.4, 285, 660, 'The pizza?', () => pizza(285, 660, 185, t * 0.35));
      item(tOv - 0.05, 775, 660, 'The oven?', () => oven(775, 835, 170, t));
      item(tGuess - 0.1, 540, 1130, 'Or something else?', () => {
        ctx.save(); ctx.setLineDash([16, 12]); box(455, 1005, 170, 170, 20, C.panel, C.muted, 5); ctx.restore(); text('?', 540, 1136, { f: FONT.serif(900, true), size: 130, align: 'center', color: C.amber });
        const k = seg(t, tGuess, tCut - 0.05); if (t > tGuess - 0.1) { ctx.strokeStyle = C.amber; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(540, 1090, 148, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - k)); ctx.stroke(); }
      }, 182);
    } });
  cue(tPz, 'tock', { gain: 0.35 }); cue(tOv, 'tock', { gain: 0.35 }); cue(tGuess + 0.1, 'tock', { gain: 0.3 }); cue(tGuess + 0.6, 'tock', { gain: 0.25 });

  // ---------- 3. CUT: pen lines slice the shop, the pieces part; 4. one lifts out
  const GX = 140, GY = 480, GS = 800, GAP = 9;
  add({ id: 'C3', at: tCut - 0.06, note: 'pen cuts 9 down + 9 across; 100 pieces part on "pieces"; shimmer on "each"; one lifts out on "one is yours"',
    draw(lt, d, t) {
      fillAll(C.desk);
      const g = GAP * E.cam(seg(t, tHund, tPieces + 0.35)), img = shopImage(t), tw = tEach + 0.05;
      const lift = E.cam(seg(t, tOne - 0.15, tOne + 0.75)), dim = lerp(1, 0.22, E.out3(seg(t, tOne - 0.1, tOne + 0.4)));
      ctx.save(); ctx.globalAlpha = dim;
      grid(img, GX, GY, GS, g, { skip: t > tOne - 0.15, per: (i, q, r) => { const w = seg(t, tw + (q + r) * 0.05, tw + (q + r) * 0.05 + 0.4); return { s: 1 - 0.22 * Math.sin(w * Math.PI) }; } });
      ctx.restore();
      const t0 = tCut + 0.05, span = (tHund - t0) / 18;
      for (let i = 1; i < 10; i++) {
        const fade = 1 - seg(t, tHund + 0.1, tHund + 0.5); if (fade <= 0) break; ctx.save(); ctx.globalAlpha = fade;
        penStroke([[GX + i * GS / 10, GY - 14], [GX + i * GS / 10, GY + GS + 14]], seg(t, t0 + i * span * 0.9, t0 + i * span * 0.9 + 0.3), C.amber, 6, i);
        penStroke([[GX - 14, GY + i * GS / 10], [GX + GS + 14, GY + i * GS / 10]], seg(t, t0 + (i + 9) * span * 0.85, t0 + (i + 9) * span * 0.85 + 0.3), C.amber, 6, i + 20); ctx.restore();
      }
      if (t > tOne - 0.15) {
        const [sx, sy] = slot(GX, GY, GS, g); piece(lerp(sx, 540, lift), lerp(sy, 850, lift), lerp(GS / 10, 380, lift), t, { rot: 0.05 * Math.sin(lift * Math.PI) });
        const a = rise(t - tOne - 0.55, 0); text('1 of 100', 540, 1132 + a.dy, { f: FONT.mono(700), size: 64, align: 'center', color: C.amber, alpha: a.a }); text('Your share', 540, 1212 + a.dy, { f: FONT.serif(900), size: 72, align: 'center', alpha: a.a });
      }
      if (t < tShare - 0.12) header('HYPOTHETICAL EXAMPLE', '100 equal pieces', seg(t, tHund - 0.5, tHund - 0.15)); else header('HYPOTHETICAL EXAMPLE', '1 piece = 1 share', seg(t, tShare - 0.12, tShare + 0.2));
    } });
  cue(tCut + 0.05, 'slide', { dur: 1.2, gain: 0.3 }); cue(tPieces, 'thud', { gain: 0.3 }); cue(tOne + 0.1, 'pop', { gain: 0.3 });

  // ---------- 5. NOT YOURS: your piece walks in for a free pizza; the glass lid comes down
  add({ id: 'N5', at: tBut - 0.05, note: 'your piece walks in on legs, reaches for the pizza; glass lid drops on "free pizza"; "shop\'s" labels on "The shop owns those"',
    draw(lt, d, t) {
      fillAll(C.desk); panel(BOX);
      ctx.save(); rr(BOX.x, BOX.y, BOX.w, BOX.h, 28); ctx.clip();
      ctx.fillStyle = '#1C2025'; for (let r = 0; r < 9; r++) for (let c = 0; c < 8; c++) if (rnd(r * 7 + c + 3) > 0.5) ctx.fillRect(50 + c * 140 + (r % 2 ? 60 : 0), 440 + r * 62, 126, 50);
      ctx.fillStyle = '#1E2328'; ctx.fillRect(50, 1210, 980, 120); ctx.fillStyle = C.panelEdge; ctx.fillRect(50, 1206, 980, 6);
      oven(250, 1000 - 60, 150, t);  box(84, 940, 332, 36, 8, '#59616B'); box(110, 976, 280, 232, 0, '#22272D');
      box(560, 990, 420, 34, 10, INKD); box(590, 1024, 360, 184, 0, '#343B44');                                     // counter
      const jolt = Math.sin(seg(t, tFree + 0.25, tFree + 0.55) * Math.PI) * 6;
      pizza(770, 846 + jolt * 0, 132, 0.2); box(700, 976, 140, 16, 6, '#7F8791');
      const lid = E.in3(seg(t, tFree - 0.1, tFree + 0.25)), ly = lerp(-520, 0, lid);
      if (lid > 0) { ctx.save(); ctx.translate(0, ly - jolt); ctx.fillStyle = 'rgba(236,230,217,0.10)'; ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(606, 988); ctx.lineTo(606, 830); ctx.arc(770, 830, 164, Math.PI, 0); ctx.lineTo(934, 988); ctx.closePath(); ctx.fill(); ctx.stroke(); circ(770, 650, 17, C.ink); ctx.strokeStyle = 'rgba(236,230,217,0.45)'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(770, 830, 136, Math.PI * 1.08, Math.PI * 1.32); ctx.stroke(); ctx.restore(); }
      const w = seg(t, tBut, tFree - 0.05), back = E.out3(seg(t, tFree + 0.22, tFree + 0.8)), x = lerp(-40, 478, E.linear(w)) - 14 * back;
      const moving = w < 1 ? t * 13 : back > 0 && back < 1 ? back * 6 : 0;
      piece(x, 1120 - Math.abs(Math.sin(moving)) * 8, 160, t, { legs: moving, rot: w < 1 ? 0.05 * Math.sin(t * 13) : -0.14 * Math.sin(back * Math.PI) });
      ctx.restore(); hypo(BOX);
      const a = seg(t, tThose - 0.1, tThose + 0.15), b = seg(t, tThose + 0.25, tThose + 0.5);
      if (a > 0) chip('The shop’s', 770, 1094, { f: FONT.sans(800), size: 46, align: 'center', alpha: a, bg: C.ink }); if (b > 0) chip('The shop’s', 222, 1060, { f: FONT.sans(800), size: 44, align: 'center', alpha: b, bg: C.ink });
      header('WHAT YOU DON’T GET', 'Free pizza', seg(lt, 0.1, 0.4), { size: 80 });
    } });
  cue(tFree + 0.22, 'thud', { gain: 0.5 }); cue(tThose, 'tock', { gain: 0.3 });

  // ---------- 6. WHAT YOU GET: a vote drops in; a row of coins is shared out, one to your piece
  const P1 = { x: 50, y: 430, w: 980, h: 430 }, P2 = { x: 50, y: 884, w: 980, h: 440 };
  add({ id: 'V6', at: tUsu - 0.05, note: 'ballot box: slip drops on "vote"; then the till hands one coin to every piece, one lands on yours on "some"',
    draw(lt, d, t) {
      fillAll(C.desk); panel(P1);
      const inn = E.out3(seg(lt, 0, 0.35)); piece(220, 650, 190, t, { a: inn });
      const v = E.inout3(seg(t, tVote - 0.65, tVote + 0.1)), vx = lerp(330, 690, v), vy = lerp(640, 520, Math.sin(v * Math.PI / 2)) + 200 * E.in3(seg(t, tVote - 0.02, tVote + 0.25));
      if (v > 0) { ctx.save(); ctx.beginPath(); ctx.rect(50, 430, 980, 196); if (v < 1) ctx.rect(50, 430, 520, 430); ctx.clip(); ctx.translate(vx, vy); ctx.rotate(0.25 * (1 - v)); box(-62, -44, 124, 88, 8, C.ink); penStroke([[-28, 0], [-8, 22], [32, -24]], 1, C.desk, 13, 3); ctx.restore(); }
      box(560, 626, 260, 184, 14, '#3B434D', INKD, 6); box(610, 620, 160, 16, 8, C.desk); text('VOTE', 690, 742, { f: FONT.sans(900), size: 62, align: 'center' });
      const r1 = rise(t - tVote, -0.1); text('Usually', P1.x + 40, P1.y + 62, { f: FONT.mono(600), size: 40, color: C.amber, alpha: inn });
      {
        const p = lerp(0.22, 1, E.out3(seg(t, tAnd - 0.1, tAnd + 0.25))); ctx.save(); ctx.globalAlpha = p; panel(P2);
        text('Sometimes', P2.x + 40, P2.y + 62, { f: FONT.mono(600), size: 40, color: C.amber });
        text('part of the profit', P2.x + 290, P2.y + 62, { f: FONT.sans(700), size: 38, color: C.muted });
        drawShop(t, 88, 1010, 280);
        for (let i = 0; i < 10; i++) {                               // ten sample pieces; yours is the amber one
          const c = i % 5, r = Math.floor(i / 5), x = 500 + c * 108, y = 1080 + r * 150, mine = i === 7; if (mine) piece(x, y, 96, t); else box(x - 42, y - 42, 84, 84, 10, WALL2, '#4A5058', 3);
          const t0 = mine ? tSome - 0.5 : tMoney - 0.15 + i * 0.06, k = E.inout3(seg(t, t0, t0 + 0.45));
          if (k > 0) coin(lerp(228, x, k), lerp(1180, y, k) - Math.sin(k * Math.PI) * 90, mine ? 36 : 26, 1, mine);
        }
        ctx.restore();
      }
      header('WHAT YOU DO GET', t < tAnd - 0.05 ? 'A say' : 'A say, maybe cash', t < tAnd - 0.05 ? seg(lt, 0.05, 0.35) : 1, { size: 80 });
    } });
  cue(tVote + 0.12, 'thud', { gain: 0.35 }); cue(tSome - 0.05, 'pop', { gain: 0.4 }); cue(tMoney, 'slide', { dur: 0.6, gain: 0.2 });

  // ---------- 7. THE PRICE: hypothetical candles up, then the lights go out and price falls to zero
  const CB = { x: 50, y: 724, w: 980, h: 600 };
  const path = [[10, 10.7, 9.7, 10.5], [10.5, 11.3, 10.3, 11.1], [11.1, 11.3, 10.6, 10.8], [10.8, 12, 10.7, 11.8], [11.8, 12.7, 11.6, 12.5], [12.5, 12.7, 11.9, 12.1], [12.1, 13.4, 12, 13.2], [13.2, 14.2, 13, 14], [14, 15.2, 13.8, 15],
    [15, 15.3, 13.2, 13.5], [13.5, 13.8, 11.4, 11.7], [11.7, 12.5, 11.5, 12.2], [12.2, 12.4, 9.4, 9.7], [9.7, 9.9, 7.4, 7.7], [7.7, 8.4, 7.5, 8.1], [8.1, 8.2, 5.1, 5.4], [5.4, 5.6, 2.5, 2.8], [2.8, 2.9, 0, 0.03]];
  const { candles } = buildCandles({ legs: path.map(([o, h, l, c]) => ({ o, h, l, c })) });
  const ch = makeChart(candles, CB), v0 = { ...ch.fit(0, 17, 0.1, { right: 1.4 }), lo: -1.6, hi: 17 };
  add({ id: 'P7', at: tWell - 0.05, note: 'busy shop + hypothetical candles rising on "worth more"; lights out + price falls to the zero line on "zero"',
    draw(lt, d, t) {
      fillAll(C.desk);
      const bro = t > tBr - 0.1, up = lerp(1, 9, E.inout3(seg(t, tWell + 0.15, tMore + 0.35))), dn = 9 * E.inout3(seg(t, tBr + 0.05, tZero + 0.15));
      box(50, 430, 980, 270, 28, C.panel, C.panelEdge, 2);
      drawShop(t, 84, 440, 250, { lights: bro ? 0 : 1 });
      if (!bro) { const a = rise(lt, 0.1); text('Shop does well', 390, 560 + a.dy, { f: FONT.serif(900), size: 66, alpha: a.a }); text('your piece can gain', 392, 622 + a.dy, { f: FONT.sans(700), size: 42, color: C.muted, alpha: a.a }); for (let i = 0; i < 4; i++) { const u = seg(t, tWell + 0.2 + i * 0.35, tWell + 1.2 + i * 0.35); if (u > 0 && u < 1) pizza(318 + u * 660, 668, 19, u * 9, Math.sin(u * Math.PI)); } }
      else { const a = rise(t - tBr + 0.1, 0); text('Shop goes broke', 390, 560 + a.dy, { f: FONT.serif(900), size: 66, alpha: a.a }); text('your piece can hit $0', 392, 622 + a.dy, { f: FONT.sans(700), size: 42, color: C.muted, alpha: a.a }); }
      ch.draw({ view: v0, reveal: up + dn }); text('Price of one share, in $', CB.x + CB.w - 34, CB.y + 52, { f: FONT.sans(700), size: 30, color: C.muted, align: 'right' });
      ch.level(0, seg(t, tZero - 0.5, tZero + 0.1), { label: 'zero', labelAt: 'start' });
      header('WHAT CAN CHANGE', 'Up, down, or zero', seg(lt, 0.05, 0.35));
    } });
  cue(tBr, 'slide', { dur: 1.2, gain: 0.25 }); cue(tZero + 0.15, 'thud', { gain: 0.45 });

  // ---------- 8. TAKEAWAY: a lone number bursts into pieces that rebuild the shop, yours last
  add({ id: 'K8', at: tSo - 0.15, trans: 'fade', note: 'a flickering price on its own; on "It\'s" the pieces fly in and build the shop; yours clicks in on "tiny piece"',
    draw(lt, d, t) {
      fillAll(C.desk);
      const go = seg(t, tIts - 0.25, tComp), n = 1 - seg(t, tIts - 0.2, tIts + 0.15), val = (12 + Math.sin(Math.floor(t * 7) * 1.7) * 0.4).toFixed(2);
      if (n > 0) { text('$' + val, 540, 900, { f: FONT.mono(700), size: 230, align: 'center', alpha: n * E.out3(seg(lt, 0.4, 0.65)) }); penStroke([[150, 842], [930, 806]], E.pen(seg(t, tNum - 0.05, tNum + 0.3)) * (n > 0 ? 1 : 0), n > 0.4 ? C.amber : 'rgba(242,181,68,0.3)', 14, 8); }
      const img = shopImage(t), g = lerp(GAP, 2, E.cam(seg(t, tTiny, tComp + 0.3)));
      if (go > 0) {
        grid(img, GX, GY, GS, g, { skip: true, per: (i, q, r) => { const t0 = tIts - 0.2 + rnd(i) * 0.45, k = E.out3(seg(t, t0, t0 + 0.55)), an = rnd(i + 50) * TAU; return { dx: Math.cos(an) * 700 * (1 - k), dy: Math.sin(an) * 900 * (1 - k), a: k }; } });
        const [sx, sy] = slot(GX, GY, GS, g), k = E.inout3(seg(t, tTiny - 0.1, tTiny + 0.6)); piece(lerp(540, sx, k), lerp(1000, sy, k), lerp(300, GS / 10 + 10, k), t, { a: seg(t, tIts + 0.05, tIts + 0.25) });
        penCircle(sx, sy, 92, 84, E.pen(seg(t, tTiny + 0.6, tTiny + 1.1)), C.amber, 9, 5);
      }
      header('REMEMBER', t < tIts - 0.1 ? 'Not just a number' : 'A piece of a company', t < tIts - 0.1 ? seg(lt, 0.2, 0.5) : seg(t, tIts - 0.1, tIts + 0.2));
    } });
  cue(tIts - 0.1, 'slide', { dur: 0.6, gain: 0.3 }); cue(tTiny + 0.55, 'thud', { gain: 0.4 });

  // ---------- 9. ANSWER: the teacher steps forward with the three guesses
  add({ id: 'A9', at: tBe - 0.08, note: 'teacher centred; pizza / oven / a piece return as the three answers',
    draw(lt, d, t) {
      fillAll(C.desk); text('What did you guess?', 540, 262, { f: FONT.serif(900, true), size: 88, align: 'center', color: C.amber, alpha: 1 });
      const it = (i, x, lab, fn) => { const r = rise(lt, 0.1 + i * 0.14, 0.3); ctx.save(); ctx.globalAlpha = r.a; ctx.translate(0, r.dy); box(x - 138, 900, 276, 372, 26, C.panel, C.panelEdge, 3); fn(); text(lab, x, 1230, { f: FONT.sans(800), size: 48, align: 'center' }); ctx.restore(); };
      it(0, 212, 'Pizza', () => pizza(212, 1046, 100, t * 0.4)); it(1, 520, 'Oven', () => oven(520, 1146, 94, t)); it(2, 828, 'A piece', () => piece(828, 1046, 178, t, { rot: 0.04 * Math.sin(t * 4) }));
    } });
  cue(tBe + 0.1, 'tock', { gain: 0.3 });

  const bubble = [
    { t: tHund - 0.55, ...BUB, enter: true, look: 'chart', side: -1 },
    { t: tShare, ...BUB, look: 'cam', side: -1, dur: 0.3 },
    { t: tWalk, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: tThose, ...BUB, look: 'cam', side: -1, dur: 0.3 },
    { t: tWell + 0.3, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: tSo, ...BUB, look: 'cam', side: -1, dur: 0.3 },
    { t: tBe + 0.3, ...BUB_CENTER, y: 580, r: 220, look: 'cam', dur: 0.55 },
  ];
  return { shots, cues, bubble };
}
