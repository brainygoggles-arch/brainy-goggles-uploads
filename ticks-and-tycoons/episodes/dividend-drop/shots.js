// tt-0024 "Paid $1, so why did the stock drop?": a dividend is cash a company may pay its owners; from the ex-dividend date a buyer
// no longer gets the next payment, so that day the price often drops by about the dividend (the cash has left the company).
// Main device: the split-off price tag (a price breaks into two pieces; one piece leaves, what is left is smaller, nothing is lost):
// first on a lemon tree's sale sign ($10 -> $9 + $1 to the owner's basket), then on the share ($50 -> $49 + $1 into your pocket).
// Everyday object: a lemon tree for sale; recurring prop: a jeans back pocket. Hook type: cause-and-effect mismatch (paid, yet down).
// Not reused from recent Shorts: potted plants, start bars, flags, rulers, cards, magnifier, faces, TV, phone, crowd of dots, coasters,
// yo-yos, chalk, quiz lamps, finger vote, timer, shutters, split screen. Green/red = price direction only. All numbers hypothetical.
import { ctx, C, FONT, W, H, clamp, lerp, seg, E, rr, text, chip, penStroke, penCircle, rise, measure, rnd, TAU } from './core/lib.js';
import { L, Le, Wd, T, lineWords } from './core/timing.js';
import { makeChart, buildCandles } from './core/chart.js';
import { BOX, BUB, header, stamp, possibleFuture } from './core/scene.js';

const LEAF = '#1A2026', BARK = '#3A3530', WOOD = '#2A2520', POCK = '#18202B';
const box = (x, y, w, h, r, col, edge, lw = 3) => { rr(x, y, w, h, r); if (col) { ctx.fillStyle = col; ctx.fill(); } if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); } };
const disc = (x, y, r, col, edge, lw = 3) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); if (col) { ctx.fillStyle = col; ctx.fill(); } if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); } };
const tag = (x = 70, y = 1318) => text('Hypothetical example', x, y, { f: FONT.sans(700), size: 30, color: C.muted });

// ---------------------------------------------------------------- props
/** jeans back pocket, top centre (x, y), width w */
function pocket(x, y, w, { label, alpha = 1 } = {}) {
  if (alpha <= 0) return; const h = w * 1.05;
  ctx.save(); ctx.globalAlpha *= alpha;
  ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); ctx.lineTo(x + w * 0.44, y + h * 0.78); ctx.lineTo(x, y + h); ctx.lineTo(x - w * 0.44, y + h * 0.78); ctx.closePath();
  ctx.fillStyle = POCK; ctx.fill(); ctx.strokeStyle = C.cool; ctx.lineWidth = 5; ctx.stroke();
  ctx.save(); ctx.setLineDash([10, 9]); ctx.strokeStyle = C.cool; ctx.globalAlpha *= 0.55; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - w / 2 + 16, y + 18); ctx.lineTo(x + w / 2 - 16, y + 18); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - w * 0.3, y + h * 0.42); ctx.lineTo(x, y + h * 0.56); ctx.lineTo(x + w * 0.3, y + h * 0.42); ctx.stroke(); ctx.restore();
  if (label) text(label, x, y + h + 62, { f: FONT.sans(800), size: 42, color: C.cool, align: 'center' });
  ctx.restore();
}
/** a $ coin (spin = horizontal squash) */
function coin(x, y, r, { label = '$1', spin = 1, alpha = 1 } = {}) {
  if (alpha <= 0) return; const s = Math.max(0.12, Math.abs(spin));
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); ctx.scale(s, 1);
  disc(0, 0, r, C.amber, '#B9862C', 4); disc(0, 0, r * 0.78, null, '#C8952F', 2);
  if (s > 0.45) text(label, 0, r * 0.3, { f: FONT.mono(700), size: r * 0.82, color: C.desk, align: 'center' });
  ctx.restore();
}
function lemon(x, y, s = 1, alpha = 1) {
  if (alpha <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.ellipse(0, 0, 26, 19, -0.35, 0, TAU); ctx.fillStyle = C.amber; ctx.fill(); ctx.strokeStyle = '#B9862C'; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(12, -20, 9, 4, -0.9, 0, TAU); ctx.fillStyle = C.muted; ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------- lemon tree scene
const GROUND = 1180, TX = 360;
const LEMONS = [[-120, 610], [-30, 560], [70, 600], [150, 680], [-170, 720], [-60, 700], [40, 760], [120, 820], [-110, 830], [10, 650]];
const BASKET = { x: 610, y: 1105 };
function treeScene(t, { lemonK = () => 1, pickK = () => 0 } = {}) {
  ctx.save(); ctx.strokeStyle = C.panelEdge; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(70, GROUND + 10); ctx.quadraticCurveTo(540, GROUND - 20, 1010, GROUND + 14); ctx.stroke(); ctx.restore();
  const sw = Math.sin(t * 1.1) * 3;
  ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = BARK; ctx.lineWidth = 30;
  ctx.beginPath(); ctx.moveTo(TX, GROUND); ctx.quadraticCurveTo(TX + 14, 1020, TX + sw, 860); ctx.stroke();
  ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(TX + 4, 960); ctx.lineTo(TX - 80, 880); ctx.stroke(); ctx.beginPath(); ctx.moveTo(TX + 6, 930); ctx.lineTo(TX + 90, 850); ctx.stroke();
  ctx.restore();
  const blobs = [[0, 690, 150], [-130, 740, 105], [130, 735, 110], [-70, 600, 105], [80, 610, 100], [0, 820, 110], [-150, 830, 70], [150, 840, 72]];
  for (const [dx, y, r] of blobs) disc(TX + dx + sw, y, r, null, C.faint, 6);
  for (const [dx, y, r] of blobs) disc(TX + dx + sw, y, r - 3, LEAF);
  LEMONS.forEach(([dx, y], i) => {
    const k = lemonK(i); if (k <= 0) return; const p = clamp(pickK(i));
    const x0 = TX + dx + sw, x1 = BASKET.x - 60 + (i % 5) * 30, y1 = BASKET.y + 8 - Math.floor(i / 5) * 18;
    const e = E.inout3(p), x = lerp(x0, x1, e), yy = lerp(y, y1, e) - Math.sin(e * Math.PI) * 120;
    lemon(x, yy, E.settle(clamp(k)), 1);
  });
}
function basket(alpha = 1) {
  if (alpha <= 0) return; const { x, y } = BASKET;
  ctx.save(); ctx.globalAlpha *= alpha;
  ctx.beginPath(); ctx.moveTo(x - 110, y); ctx.lineTo(x + 110, y); ctx.lineTo(x + 86, y + 72); ctx.lineTo(x - 86, y + 72); ctx.closePath(); ctx.fillStyle = WOOD; ctx.fill(); ctx.strokeStyle = C.muted; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = 'rgba(138,143,150,0.5)'; ctx.lineWidth = 2; for (let i = 1; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x - 110 + i * 8, y + i * 24); ctx.lineTo(x + 110 - i * 8, y + i * 24); ctx.stroke(); }
  text("Owner's basket", x, y + 132, { f: FONT.sans(800), size: 40, color: C.ink, align: 'center' });
  ctx.restore();
}
const SIGN = { x: 845, y: 880 };
function sign(k, { price = '$10', strike = 0, newPrice = '', newK = 0 } = {}) {
  if (k <= 0) return; const e = E.out3(clamp(k)), { x, y } = SIGN;
  ctx.save(); ctx.globalAlpha *= e; ctx.translate(0, (1 - e) * 30);
  ctx.fillStyle = WOOD; ctx.fillRect(x - 9, y + 160, 18, GROUND - y - 160);
  box(x - 125, y, 250, 170, 14, WOOD, C.muted, 4);
  text('For sale', x, y + 52, { f: FONT.sans(800), size: 40, color: C.ink, align: 'center' });
  const px = newPrice ? x - 56 : x;
  text(price, px, y + 132, { f: FONT.mono(700), size: 64, color: C.ink, align: 'center', alpha: newPrice ? lerp(1, 0.55, clamp(strike)) : 1 });
  if (strike > 0) penStroke([[px - 62, y + 112], [px + 62, y + 104]], E.pen(clamp(strike)), C.amber, 7, 61);
  if (newPrice && newK > 0) { const r = rise(newK, 0, 1); text(newPrice, x + 70, y + 132 - r.dy, { f: FONT.mono(700), size: 64, color: C.amber, align: 'center', alpha: r.a }); }
  ctx.restore();
}

// ---------------------------------------------------------------- hypothetical chart (ex-dividend day)
const base = buildCandles({ start: 49.8, seed: 7, legs: [
  { to: 50.45, n: 3 }, { to: 49.72, n: 3 }, { to: 50.38, n: 3 }, { to: 49.86, n: 2 }, { o: 49.9, h: 50.14, l: 49.82, c: 50.0 },
] }).candles;
const CAND = [...base, { i: base.length, o: 49.05, h: 49.22, l: 48.82, c: 48.96, v: 1 }];
const N = CAND.length, EXI = N - 1;
const VIEW = { i0: -0.7, i1: N + 2.6, lo: 48.3, hi: 51.0 };

export function buildShots() {
  const shots = [], cues = [];
  const add = (s) => shots.push(s), cue = (t, type, o = {}) => cues.push({ t, type, gain: 0.16, ...o });
  const t1 = L(1), t2 = L(2), t3 = L(3), t4 = L(4), t5 = L(5), t6 = L(6), t7 = L(7), t8 = L(8), t9 = L(9);

  // ---------------------------------------------------------------- 0 · hook: paid a dollar, price drops
  const tOne = Wd('one', 0), tWhy = Wd('why', 0), tStock = Wd('stock', 0), tDrop = Wd('drop', 0);
  const PKT = { x: 540, y: 930, w: 300 };
  const priceAt = (t) => 50 - Math.round(100 * E.inout3(seg(t, tStock - 0.1, tDrop + 0.25))) / 100;
  const hookFrame = (t) => {
    box(90, 360, 900, 390, 28, C.panel, C.panelEdge, 2);
    text('Lemon Co. \u00B7 price of 1 share', 130, 438, { f: FONT.sans(700), size: 40, color: C.muted });
    const blink = 0.5 + 0.5 * Math.sin(t * 5); disc(930, 425, 10, C.muted, null); ctx.save(); ctx.globalAlpha = blink * 0.6; disc(930, 425, 17, null, C.muted, 2); ctx.restore();
    const p = priceAt(t), down = p < 50;
    text(p.toFixed(2), 520, 620, { f: FONT.mono(700), size: 168, color: down ? C.bear : C.ink, align: 'center' });
    const d = rise(t, tDrop + 0.05);
    chip('\u25BC 1.00', 520, 700 - d.dy, { f: FONT.mono(700), size: 44, bg: C.bear, fg: C.desk, align: 'center', alpha: d.a, pad: 14 });
    text('Hypothetical example', 960, 728, { f: FONT.sans(700), size: 30, color: C.muted, align: 'right' });
    const k = seg(t, 0, tOne + 0.15), cy = lerp(800, 1040, E.in3(k));
    coin(PKT.x, cy, 54, { spin: Math.cos(t * 7) });
    pocket(PKT.x, PKT.y, PKT.w, { label: 'Your pocket' });
    const c1 = rise(t, tOne - 0.05);
    chip('+$1', PKT.x + 190, 1010 - c1.dy, { f: FONT.mono(700), size: 56, bg: C.amber, fg: C.desk, alpha: c1.a, pad: 14 });
  };
  add({ id: 'hook', at: 0, noBubble: true, note: 'cause-and-effect mismatch: a spinning $1 coin already falling into a jeans pocket in frame 0 under a price board "Lemon Co. · price of 1 share 50.00"; "+$1" on "one"; amber "?" on "why"; price ticks 50.00 -> 49.00 red on "stock drop", "▼ 1.00"', draw: (lt, d, t) => {
    hookFrame(t);
    const q = rise(t, tWhy - 0.1); text('?', 890, 640 - q.dy, { f: FONT.serif(900, true), size: 150, color: C.amber, align: 'center', alpha: q.a });
  } });
  cue(tOne - 0.05, 'tock', { gain: 0.1 }); cue(tDrop - 0.05, 'thud', { gain: 0.1 });

  // ---------------------------------------------------------------- 1 · make a guess
  const tMake = Wd('make', 1), tGuess = Wd('guess', 1);
  add({ id: 'guess', at: t1, noBubble: true, note: 'same frame; "A mistake?" on "Make", "Totally normal?" on "guess", a pen underline under each in turn', draw: (lt, d, t) => {
    hookFrame(t);
    text('?', 890, 640, { f: FONT.serif(900, true), size: 150, color: C.amber, align: 'center' });
    const a = rise(t, tMake - 0.1), b = rise(t, tGuess - 0.1);
    text('A mistake?', 250, 845 - a.dy, { f: FONT.serif(900, true), size: 54, color: C.ink, align: 'center', alpha: a.a });
    text('or', 452, 840, { f: FONT.sans(700), size: 40, color: C.muted, align: 'center', alpha: b.a });
    text('Totally normal?', 720, 845 - b.dy, { f: FONT.serif(900, true), size: 54, color: C.ink, align: 'center', alpha: b.a });
    penStroke([[125, 870], [375, 866]], E.pen(seg(t, tMake + 0.05, tMake + 0.45)), C.amber, 6, 71);
    penStroke([[525, 870], [915, 866]], E.pen(seg(t, tGuess + 0.1, tGuess + 0.55)), C.amber, 6, 72);
  } });
  cue(tMake - 0.05, 'zip', { gain: 0.05 }); cue(tGuess, 'zip', { gain: 0.05 });

  // ---------------------------------------------------------------- 2-3 · lemon tree for sale; picked first; bare tree costs less
  const tSale = Wd('sale', 2), tFull = Wd('full', 2);
  const tPicks = Wd('picks', 3), tNext = Wd('next', 3), tLess = Wd('less', 3), tBare = Wd('bare', 3);
  add({ id: 'tree', at: t2, note: 'lemon tree on a hill line; stake sign "For sale $10" rises on "sale"; ten amber lemons pop in one by one on "full of lemons"', draw: (lt, d, t) => {
    header('PICTURE THIS', 'A lemon tree for sale', rise(lt, 0).a);
    treeScene(t, { lemonK: (i) => seg(t, tFull - 0.1 + i * 0.09, tFull + 0.15 + i * 0.09) });
    sign(seg(t, tSale - 0.3, tSale + 0.1));
  } });
  cue(tSale - 0.25, 'slide', { dur: 0.4, gain: 0.05 }); cue(tFull, 'pop', { gain: 0.07 });
  add({ id: 'picked', at: t3, note: 'carry: the same tree; lemons arc into the owner\'s basket on "picks"; on "less" the sign\'s $10 is struck, "$9" written beside it, and a "$1" piece breaks off the sign and flies to the basket (the split-off tag); "Bare tree" chip on "bare"', draw: (lt, d, t) => {
    header('PICKED FIRST', 'Lemons go to the owner', 1);
    basket(rise(lt, 0, 0.3).a);
    treeScene(t, { pickK: (i) => seg(t, tPicks - 0.1 + i * 0.07, tPicks + 0.55 + i * 0.07) });
    sign(1, { price: '$10', strike: seg(t, tLess - 0.15, tLess + 0.25), newPrice: '$9', newK: seg(t, tLess + 0.15, tLess + 0.4) });
    const f = seg(t, tLess + 0.2, tLess + 0.9);
    if (f > 0) { const e = E.inout3(f), x = lerp(SIGN.x + 70, BASKET.x + 110, e), y = lerp(SIGN.y + 210, BASKET.y - 40, e) - Math.sin(e * Math.PI) * 60;
      chip('$1', x, y, { f: FONT.mono(700), size: 46, bg: C.amber, fg: C.desk, align: 'center', pad: 12 }); }
    const n = rise(t, tNext - 0.1); text('Next buyer', SIGN.x, SIGN.y - 30 - n.dy, { f: FONT.sans(800), size: 40, color: C.muted, align: 'center', alpha: n.a });
    const b = rise(t, tBare - 0.1); chip('Bare tree', TX, 455 - b.dy, { f: FONT.sans(800), size: 46, bg: C.ink, fg: C.desk, align: 'center', alpha: b.a, pad: 14 });
  } });
  cue(tPicks, 'slide', { dur: 0.7, gain: 0.05 }); cue(tLess - 0.1, 'zip', { gain: 0.06 }); cue(tLess + 0.85, 'tock', { gain: 0.08 });

  // ---------------------------------------------------------------- 4 · dividend = cash a company may pay its owners
  const tDiv = Wd('dividend', 4), tLem4 = Wd('lemons', 4), tCash = Wd('cash', 4), tMay = Wd('may', 4);
  const SHOP = { x: 330, y: 520, w: 470, h: 300 };
  const POCKETS = [210, 430, 650, 870];
  add({ id: 'dividend', at: t4, note: 'a "Lemon Co." shop (amber-striped awning) with four owner pockets below; the one stamp "Dividend" on "dividend"; lemon = $ icons on "lemons"; $1 coins hop from the shop door into each pocket on "cash"; "May pay. Not promised." on "may"', draw: (lt, d, t) => {
    const sx = SHOP.x - SHOP.w / 2, a0 = rise(lt, 0);
    ctx.save(); ctx.globalAlpha = a0.a;
    for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? C.panel : C.amber; ctx.fillRect(sx + i * SHOP.w / 6, SHOP.y, SHOP.w / 6, 60); }
    box(sx, SHOP.y + 60, SHOP.w, SHOP.h - 60, 6, C.panel, C.panelEdge, 3);
    text('Lemon Co.', SHOP.x, SHOP.y + 150, { f: FONT.serif(900), size: 66, color: C.ink, align: 'center' });
    text('the company', SHOP.x, SHOP.y + 200, { f: FONT.sans(700), size: 34, color: C.muted, align: 'center' });
    box(SHOP.x - 50, SHOP.y + SHOP.h - 80, 100, 80, 6, C.desk, C.panelEdge, 3);
    ctx.restore();
    POCKETS.forEach((x, i) => pocket(x, 1060, 150, { alpha: rise(lt, 0.1 + i * 0.06).a }));
    text('Owners', 70, 1020, { f: FONT.sans(800), size: 40, color: C.cool, alpha: rise(lt, 0.3).a });
    const l = rise(t, tLem4 - 0.1), lf = 1 - seg(t, tCash + 0.6, tCash + 0.9);
    lemon(690, 640 - l.dy, 1.4, l.a * lf); text('=', 775, 662 - l.dy, { f: FONT.mono(700), size: 64, color: C.ink, align: 'center', alpha: l.a * lf }); coin(865, 640 - l.dy, 42, { alpha: l.a * lf });
    POCKETS.forEach((x, i) => {
      const f = seg(t, tCash - 0.05 + i * 0.16, tCash + 0.55 + i * 0.16); if (f <= 0) return;
      const e = E.inout3(f), cx = lerp(SHOP.x, x, e), cy = lerp(SHOP.y + SHOP.h - 40, 1110, e) - Math.sin(e * Math.PI) * 140;
      coin(cx, cy, 34, { spin: f < 1 ? Math.cos(t * 9 + i) : 1 });
    });
    const m = rise(t, tMay - 0.1);
    chip('May pay.', 640, 735 - m.dy, { f: FONT.sans(800), size: 44, bg: C.ink, fg: C.desk, alpha: m.a, pad: 14 });
    text('Not promised.', 645, 820 - m.dy, { f: FONT.sans(800), size: 42, color: C.amber, alpha: m.a });
    stamp('Dividend', tDiv - 0.08, t, { x: 450, y: 420, size: 80, rot: -0.04 });
  } });
  cue(tDiv - 0.08, 'thud', { gain: 0.13 }); cue(tCash, 'pop', { gain: 0.07 }); cue(tCash + 0.48, 'pop', { gain: 0.06 }); cue(tMay - 0.1, 'tock', { gain: 0.07 });

  // ---------------------------------------------------------------- 5 · the ex-dividend date: buy on it or later, you miss it
  const tBuy = Wd('buy', 5), tEx = Wd('exdividend', 5), tLater = Wd('later', 5), tMiss = Wd('miss', 5);
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], DX = (i) => 204 + i * 168, DY = 600;
  add({ id: 'exdate', at: t5, note: 'a week of five day tiles; Wed gets an amber outline and the chip "Ex-dividend date" on "ex-dividend"; a cool "Buy" pin lands under Wed on "Buy" and slides to Fri on "later" (Thu, Fri tint amber); $1 coins under each day, Wed-Fri crossed out on "miss"; captions "Bought before: gets the $1" / "On it or later: misses it"', draw: (lt, d, t) => {
    header('WHO GETS THE $1?', 'The ex-dividend date', rise(lt, 0).a);
    const exK = seg(t, tEx - 0.15, tEx + 0.2);
    DAYS.forEach((dn, i) => {
      const a = rise(lt, 0.05 + i * 0.05).a;
      ctx.save(); ctx.globalAlpha = a;
      box(DX(i) - 74, DY, 148, 180, 16, C.panel, C.panelEdge, 2);
      if (i === 2 && exK > 0) box(DX(i) - 74, DY, 148, 180, 16, C.amberDim, C.amber, Math.max(1, 5 * exK));
      if (i > 2) { const lk = seg(t, tLater - 0.2 + (i - 3) * 0.15, tLater + 0.1 + (i - 3) * 0.15); if (lk > 0) { ctx.globalAlpha = a * lk; box(DX(i) - 74, DY, 148, 180, 16, C.amberDim, null); } }
      ctx.restore();
      text(dn, DX(i), DY + 108, { f: FONT.sans(800), size: 46, color: i === 2 && exK > 0.5 ? C.amber : C.ink, align: 'center', alpha: a });
      coin(DX(i), DY + 330, 40, { alpha: a });
      if (i >= 2) { const xk = seg(t, tMiss - 0.15 + (i - 2) * 0.1, tMiss + 0.2 + (i - 2) * 0.1);
        penStroke([[DX(i) - 46, DY + 284], [DX(i) + 46, DY + 376]], E.pen(xk), C.ink, 7, 80 + i); penStroke([[DX(i) + 46, DY + 284], [DX(i) - 46, DY + 376]], E.pen(seg(xk, 0.3, 1)), C.ink, 7, 90 + i); }
    });
    const c = rise(t, tEx - 0.1); chip('Ex-dividend date', DX(2), DY - 60 - c.dy, { f: FONT.sans(800), size: 42, bg: C.amber, fg: C.desk, align: 'center', alpha: c.a, pad: 14 });
    const pa = rise(t, tBuy - 0.1), px = lerp(DX(2), DX(4), E.inout3(seg(t, tLater - 0.2, tLater + 0.45)));
    ctx.save(); ctx.globalAlpha = pa.a; ctx.beginPath(); ctx.moveTo(px, DY + 192); ctx.lineTo(px - 18, DY + 218); ctx.lineTo(px + 18, DY + 218); ctx.closePath(); ctx.fillStyle = C.cool; ctx.fill(); ctx.restore();
    text('Buy', px, DY + 262 - pa.dy, { f: FONT.sans(800), size: 38, color: C.cool, align: 'center', alpha: pa.a * (1 - seg(t, tMiss - 0.3, tMiss - 0.1)) });
    const g = rise(t, tMiss + 0.25);
    text('Bought before:', (DX(0) + DX(1)) / 2, DY + 450 - g.dy, { f: FONT.sans(800), size: 38, color: C.cool, align: 'center', alpha: g.a });
    text('gets the $1', (DX(0) + DX(1)) / 2, DY + 498 - g.dy, { f: FONT.sans(800), size: 38, color: C.cool, align: 'center', alpha: g.a });
    text('On it or later:', DX(3), DY + 450 - g.dy, { f: FONT.sans(800), size: 38, color: C.muted, align: 'center', alpha: g.a });
    text('misses it', DX(3), DY + 498 - g.dy, { f: FONT.sans(800), size: 38, color: C.muted, align: 'center', alpha: g.a });
  } });
  cue(tEx - 0.1, 'pop', { gain: 0.08 }); cue(tLater - 0.2, 'slide', { dur: 0.6, gain: 0.05 }); cue(tMiss - 0.1, 'zip', { gain: 0.06 });

  // ---------------------------------------------------------------- 6 · the chart: ex-dividend day opens about $1 lower
  const ch = makeChart(CAND, BOX, { decimals: 2 });
  const tDay = Wd('day', 6), tPrice = Wd('price', 6), tDrops = Wd('drops', 6), tAbout = Wd('about', 6);
  const revAt = (t) => lerp(EXI, N, E.inout3(seg(t, tPrice - 0.1, tDrops + 0.45)));
  const chartFrame = (t, { divStrike = 0, cutK = 0 } = {}) => {
    ch.draw({ view: VIEW, reveal: revAt(t) });
    const xl = ch.X(EXI - 0.5);
    ctx.save(); ch.clip(); ctx.setLineDash([14, 12]); ctx.strokeStyle = C.amber; ctx.lineWidth = 4; ctx.globalAlpha = E.out3(seg(t, tDay - 0.3, tDay + 0.1));
    ctx.beginPath(); ctx.moveTo(xl, BOX.y + 150); ctx.lineTo(xl, BOX.y + BOX.h - 40); ctx.stroke(); ctx.restore();
    const el = rise(t, tDay - 0.15); text('Ex-dividend date', xl, BOX.y + 128 - el.dy, { f: FONT.sans(800), size: 38, color: C.amber, align: 'center', alpha: el.a });
    const dc = rise(t, t6 + 0.2); const dw = chip('Dividend: $1.00', BOX.x + 34, BOX.y + BOX.h - 70 - dc.dy, { f: FONT.mono(700), size: 38, bg: C.panelEdge, fg: C.amber, alpha: dc.a, pad: 12 });
    if (divStrike > 0) penStroke([[dw.x0 - 6, BOX.y + BOX.h - 66], [dw.x0 + dw.w + 6, BOX.y + BOX.h - 74]], E.pen(divStrike), C.ink, 6, 101);
    if (cutK > 0) { const r = rise(cutK, 0, 1); chip('Can be cut', BOX.x + 34, BOX.y + BOX.h - 150 - r.dy, { f: FONT.sans(800), size: 40, bg: C.amber, fg: C.desk, alpha: r.a, pad: 12 }); }
    const bk = seg(t, tAbout - 0.35, tAbout + 0.15);
    if (bk > 0) {
      const bx = ch.X(EXI) + ch.slot() * 0.85, y0 = ch.Y(50.0), y1 = ch.Y(49.05);
      ctx.save(); ch.clip(); ctx.setLineDash([6, 8]); ctx.strokeStyle = C.muted; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ch.X(EXI - 1), y0); ctx.lineTo(bx + 14, y0); ctx.stroke(); ctx.restore();
      penStroke([[bx, y0], [bx, lerp(y0, y1, E.pen(bk))]], 1, C.amber, 7, 111);
      penStroke([[bx - 12, y0], [bx + 12, y0]], 1, C.amber, 5, 112); if (bk > 0.95) penStroke([[bx - 12, y1], [bx + 12, y1]], 1, C.amber, 5, 113);
      const a = rise(t, tAbout - 0.05); chip('about $1', xl - 22, ch.Y(49.36) - a.dy, { f: FONT.mono(700), size: 42, bg: C.amber, fg: C.desk, align: 'right', alpha: a.a, pad: 12 });
    }
  };
  add({ id: 'chart', at: t6, trans: 'wipe', note: 'hypothetical candles drifting near 50.00; dashed amber "Ex-dividend date" line on "day"; the ex-day candle opens about 1.00 lower and forms down to 48.96 on "price ... drops"; dotted 50.00 line and pen bracket "about $1" on "about"; chip "Dividend: $1.00"', draw: (lt, d, t) => {
    header('HYPOTHETICAL \u00B7 LEMON CO.', 'Ex-dividend day', rise(lt, 0.3).a); chartFrame(t);
  } });
  cue(tDay - 0.2, 'slide', { dur: 0.5, gain: 0.05 }); cue(tDrops - 0.05, 'thud', { gain: 0.1 }); cue(tAbout - 0.05, 'tock', { gain: 0.08 });

  // ---------------------------------------------------------------- 7 · takeaway: the split-off tag, $1 into your pocket
  const tDollar = Wd('dollar', 7), tDis = Wd('disappear', 7), tMoved = Wd('moved', 7), tPocket = Wd('pocket', 7);
  add({ id: 'takeaway', at: t7 - 0.1, trans: 'fade', note: 'the main device: one "$50.00" tag; on "dollar" it splits into "$49.00" (your share, stays) and a "$1" coin piece; "$49 + $1 = $50" on "disappear"; on "moved" the coin drops into your pocket; "Nothing lost" on "pocket"', draw: (lt, d, t) => {
    const sp = E.inout3(seg(t, tDollar + 0.25, tDollar + 0.75)), a0 = rise(lt, 0.1);
    if (sp < 0.02) chip('$50.00', 540, 640 - a0.dy, { f: FONT.mono(700), size: 110, bg: C.panelEdge, fg: C.ink, align: 'center', alpha: a0.a, pad: 30 });
    else {
      chip('$49.00', lerp(480, 330, sp), 640, { f: FONT.mono(700), size: 110, bg: C.panelEdge, fg: C.ink, align: 'center', pad: 30 });
      text('Your share', lerp(480, 330, sp), 790, { f: FONT.sans(800), size: 44, color: C.muted, align: 'center', alpha: sp });
    }
    pocket(760, 960, 300, { label: 'Your pocket', alpha: a0.a });
    if (sp >= 0.02) {
      const mv = E.inout3(seg(t, tMoved - 0.15, tMoved + 0.45));
      const cx = lerp(lerp(720, 790, sp), 760, mv), cy = lerp(640, 1080, E.in3(mv));
      if (mv < 1) { if (cy > 940) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 962); ctx.clip(); coin(cx, cy, 70, { spin: Math.cos(t * 8) }); ctx.restore(); } else coin(cx, cy, 70, { spin: mv > 0 ? Math.cos(t * 8) : 1 }); }
    }
    const q = rise(t, tDis - 0.05);
    text('$49 + $1 = $50', 470, 470 - q.dy, { f: FONT.mono(700), size: 70, color: C.amber, align: 'center', alpha: q.a });
    const g = rise(t, tPocket + 0.1);
    chip('Nothing lost', 300, 1010 - g.dy, { f: FONT.sans(800), size: 46, bg: C.ink, fg: C.desk, align: 'center', alpha: g.a, pad: 14 });
    tag(70, 1260);
  } });
  cue(tDollar - 0.05, 'zip', { gain: 0.06 }); cue(tMoved + 0.35, 'tock', { gain: 0.1 });

  // ---------------------------------------------------------------- 8 · limits: many reasons; dividends can be cut
  const tMany = Wd('many', 8), tCut = Wd('cut', 8);
  add({ id: 'limits', at: t8, note: 'back on the chart; dotted up and down possible paths leave the ex-day candle on "many reasons"; "Dividend: $1.00" struck through and "Can be cut" on "cut"', draw: (lt, d, t) => {
    header('HYPOTHETICAL \u00B7 LEMON CO.', 'Not a rule', rise(lt, 0).a);
    chartFrame(t, { divStrike: seg(t, tCut - 0.2, tCut + 0.2), cutK: seg(t, tCut, tCut + 0.3) });
    possibleFuture(ch, [[EXI, 48.96], [EXI + 1.2, 49.5], [EXI + 2.4, 50.2]], seg(t, tMany - 0.2, tMany + 0.7), C.muted, '', '');
    possibleFuture(ch, [[EXI, 48.96], [EXI + 1.2, 48.75], [EXI + 2.4, 48.5]], seg(t, tMany - 0.05, tMany + 0.85), C.muted, '', '');
  } });
  cue(tMany - 0.2, 'slide', { dur: 0.7, gain: 0.05 }); cue(tCut - 0.1, 'zip', { gain: 0.06 });

  // ---------------------------------------------------------------- 9 · question: a $2 dividend
  const tTwo = Wd('twodollar', 9), tAb9 = Wd('about', 9);
  add({ id: 'question', at: t9, note: '"Your turn"; a share card "Lemon Co. · 1 share $50.00"; a "$2" coin and "dividend" on "two-dollar"; "Ex-day: about $" + dashed blank "?" on "About"', draw: (lt, d, t) => {
    const a = rise(lt, 0.05); text('Your turn', 470, 520 - a.dy, { f: FONT.serif(900, true), size: 92, color: C.amber, align: 'center', alpha: a.a });
    const c = rise(lt, 0.15);
    ctx.save(); ctx.globalAlpha = c.a; box(170, 610 - c.dy, 740, 260, 26, C.panel, C.panelEdge, 2); ctx.restore();
    text('Lemon Co. \u00B7 1 share', 220, 680 - c.dy, { f: FONT.sans(700), size: 40, color: C.muted, alpha: c.a });
    text('$50.00', 220, 820 - c.dy, { f: FONT.mono(700), size: 116, color: C.ink, alpha: c.a });
    const b = rise(t, tTwo - 0.1);
    coin(790, 750 - b.dy, 66, { label: '$2', alpha: b.a });
    text('dividend', 790, 850 - b.dy, { f: FONT.sans(800), size: 38, color: C.amber, align: 'center', alpha: b.a });
    const q = rise(t, tAb9 - 0.1);
    text('Ex-day: about $', 450, 1100 - q.dy, { f: FONT.mono(700), size: 60, color: C.ink, align: 'center', alpha: q.a });
    ctx.save(); ctx.globalAlpha = q.a; ctx.setLineDash([10, 8]); box(745, 1030 - q.dy, 150, 96, 16, null, C.amber, 5); ctx.restore();
    text('?', 820, 1100 - q.dy, { f: FONT.mono(700), size: 64, color: C.amber, align: 'center', alpha: q.a });
    tag(70, 1260);
  } });
  cue(tTwo - 0.1, 'tock', { gain: 0.08 }); cue(tAb9 - 0.1, 'pop', { gain: 0.09 });

  const bubble = [
    { t: t2 + 0.15, ...BUB, enter: true, look: 'cam' },
    { t: t6 + 0.6, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: t7 + 0.3, ...BUB, look: 'cam', dur: 0.4 },
  ];
  return { shots, cues, bubble };
}
