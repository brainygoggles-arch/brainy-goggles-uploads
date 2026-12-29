// tt-0034 "Stocks and bonds: the same thing?" (a stock makes you a part owner; a bond is a loan you give)
// Main device: TWO PAPERS FOR ONE STAND. Deal one is a puzzle piece cut out of a drawing of the stand (you own a piece);
// deal two is a handwritten IOU note (she owes you). The stand, the friend, the deals, "Lemon Stand Co." and every
// price and chart are a hypothetical example.
import { ctx, C, FONT, lerp, clamp, seg, E, rr, fillAll, text, chip, penStroke, penCircle, rise } from './core/lib.js';
import { L, lineWords } from './core/timing.js';
import { buildCandles, makeChart } from './core/chart.js';
import { BUB, BUB_CENTER, header, stamp } from './core/scene.js';

// ---------------------------------------------------------------- drawing helpers
const WOOD = '#8B6A3E', WOOD_D = '#6E5230', WOOD_L = '#A07C4A', PAPER = '#E9E1CF', PAPER_D = '#C9BFA9', LEMON = '#E8C766', INKP = '#2A2F36';
function disc(x, y, r, color, alpha = 1) { if (alpha <= 0 || r <= 0) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
function arrow(x0, y0, x1, y1, k, color, width = 9) {
  if (k <= 0) return; const xe = lerp(x0, x1, E.out3(k)), ye = lerp(y0, y1, E.out3(k)), a = Math.atan2(y1 - y0, x1 - x0);
  ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(xe, ye); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(xe + Math.cos(a) * 16, ye + Math.sin(a) * 16); ctx.lineTo(xe + Math.cos(a + 2.4) * 26, ye + Math.sin(a + 2.4) * 26); ctx.lineTo(xe + Math.cos(a - 2.4) * 26, ye + Math.sin(a - 2.4) * 26); ctx.closePath(); ctx.fill();
  ctx.restore();
}

/** lemonade stand; origin = bottom centre of the counter; s scale (1 = 660 wide). pour: pitcher tilt */
function stand(x, y, s = 1, { pour = 0, sign = true } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = WOOD_D; ctx.fillRect(-300, -560, 26, 560); ctx.fillRect(274, -560, 26, 560);
  if (sign) {
    ctx.fillStyle = WOOD; rr(-250, -600, 500, 120, 18); ctx.fill(); ctx.strokeStyle = WOOD_D; ctx.lineWidth = 6; ctx.stroke();
    text('Lemonade', 0, -518, { f: FONT.serif(900, true), size: 78, color: LEMON, align: 'center' });
  }
  ctx.fillStyle = WOOD_L; rr(-330, -290, 660, 40, 10); ctx.fill();
  for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? WOOD : WOOD_D; ctx.fillRect(-310 + i * 103.3, -250, 103.3, 250); }
  [150, 220].forEach((cx) => { ctx.fillStyle = PAPER; ctx.beginPath(); ctx.moveTo(cx - 26, -360); ctx.lineTo(cx + 26, -360); ctx.lineTo(cx + 20, -290); ctx.lineTo(cx - 20, -290); ctx.closePath(); ctx.fill(); ctx.fillStyle = LEMON; ctx.fillRect(cx - 23, -350, 46, 12); });
  ctx.save(); ctx.translate(-120, -290); ctx.rotate(-0.5 * pour);
  ctx.fillStyle = 'rgba(236,230,217,0.18)'; rr(-60, -150, 120, 150, 22); ctx.fill();
  ctx.fillStyle = LEMON; rr(-54, -110, 108, 104, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(236,230,217,0.6)'; ctx.lineWidth = 5; rr(-60, -150, 120, 150, 22); ctx.stroke();
  ctx.beginPath(); ctx.arc(66, -80, 30, -1.3, 1.3); ctx.stroke();
  disc(-20, -60, 14, '#F4E2A0'); disc(16, -40, 10, '#F4E2A0');
  ctx.restore();
  ctx.restore();
}
/** simple round-headed kid; origin = feet; hair 'pony' | 'short' */
function kid(x, y, s, { shirt = '#2F3A46', hair = 'short', alpha = 1, wave = 0 } = {}) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  ctx.fillStyle = shirt; rr(-40, -150, 80, 110, 34); ctx.fill();
  ctx.strokeStyle = '#1F2429'; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-14, -50); ctx.lineTo(-14, 0); ctx.moveTo(14, -50); ctx.lineTo(14, 0); ctx.stroke();
  ctx.strokeStyle = shirt; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(34, -130); ctx.lineTo(62, -170 - wave * 30); ctx.stroke();
  ctx.fillStyle = '#C89B72'; ctx.beginPath(); ctx.arc(0, -192, 42, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3B2A20';
  if (hair === 'pony') { ctx.beginPath(); ctx.arc(0, -200, 44, Math.PI * 1.02, Math.PI * 1.98); ctx.fill(); ctx.beginPath(); ctx.ellipse(48, -196, 14, 30, 0.5, 0, Math.PI * 2); ctx.fill(); }
  else { ctx.beginPath(); ctx.arc(0, -204, 43, Math.PI * 1.05, Math.PI * 1.95); ctx.fill(); }
  disc(-14, -192, 5, INKP); disc(14, -192, 5, INKP);
  ctx.strokeStyle = INKP; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-12, -174); ctx.quadraticCurveTo(0, -164, 12, -174); ctx.stroke();
  ctx.restore();
}
/** paper bill; centre x,y */
function bill(x, y, s = 1, label = '$10', alpha = 1, rot = 0) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  ctx.fillStyle = PAPER; rr(-90, -46, 180, 92, 10); ctx.fill(); ctx.strokeStyle = C.amber; ctx.lineWidth = 5; rr(-80, -36, 160, 72, 8); ctx.stroke();
  text(label, 0, 16, { f: FONT.mono(700), size: 46, color: INKP, align: 'center' }); ctx.restore();
}
/** hanging paper tag: pin at px,py; swing angle a */
function tag(px, py, a, label, { w = 300, h = 180, size = 76, alpha = 1, color = INKP } = {}) {
  if (alpha <= 0) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(px, py); ctx.rotate(a);
  ctx.strokeStyle = PAPER_D; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 50); ctx.stroke();
  ctx.fillStyle = PAPER; ctx.beginPath(); ctx.moveTo(-w / 2 + 30, 50); ctx.lineTo(w / 2 - 30, 50); ctx.lineTo(w / 2, 80); ctx.lineTo(w / 2, 50 + h); ctx.lineTo(-w / 2, 50 + h); ctx.lineTo(-w / 2, 80); ctx.closePath(); ctx.fill();
  disc(0, 72, 9, C.desk);
  text(label, 0, 50 + h * 0.62 + 14, { f: FONT.serif(900), size, color, align: 'center' });
  ctx.restore();
}
/** the stand drawn on paper and cut into a 3x3 grid; the top-right cell is the piece that lifts out. origin = centre */
function standCard(x, y, w, h, { lift = 0, dx = 0, dy = 0, alpha = 1 } = {}) {
  if (alpha <= 0) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y);
  const cw = w / 3, chh = h / 3, px = -w / 2 + 2 * cw, py = -h / 2;
  const art = () => { ctx.fillStyle = PAPER; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.save(); ctx.translate(0, h * 0.44); stand(0, 0, w / 860); ctx.restore(); };
  ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.rect(px + cw, py, -cw, chh); ctx.clip('evenodd'); art(); ctx.restore();
  if (lift > 0) { ctx.save(); ctx.globalAlpha *= clamp(lift * 3); ctx.fillStyle = C.panel; ctx.fillRect(px, py, cw, chh); ctx.setLineDash([8, 8]); ctx.strokeStyle = C.amber; ctx.lineWidth = 3; ctx.strokeRect(px + 3, py + 3, cw - 6, chh - 6); ctx.restore(); }
  else { ctx.save(); ctx.beginPath(); ctx.rect(px, py, cw, chh); ctx.clip(); art(); ctx.restore(); }
  ctx.strokeStyle = 'rgba(42,47,54,0.45)'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]);
  for (let i = 1; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-w / 2 + i * cw, -h / 2); ctx.lineTo(-w / 2 + i * cw, h / 2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2 + i * chh); ctx.lineTo(w / 2, -h / 2 + i * chh); ctx.stroke(); }
  ctx.setLineDash([]);
  if (lift > 0) {
    ctx.save(); ctx.translate(dx, dy - lift * 30);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(px + 10, py + 14, cw, chh);
    ctx.beginPath(); ctx.rect(px, py, cw, chh); ctx.clip(); art();
    ctx.strokeStyle = C.amber; ctx.lineWidth = 8; ctx.strokeRect(px + 4, py + 4, cw - 8, chh - 8);
    ctx.restore();
  }
  ctx.restore();
  return { cx: x + px + cw / 2 + dx, cy: y + py + chh / 2 + dy - lift * 30, ch: chh };
}
/** a small puzzle-piece icon */
function pieceIcon(x, y, s, color = C.amber, alpha = 1) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= alpha; ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(-40, -40); ctx.lineTo(-12, -40); ctx.arc(0, -40, 12, Math.PI, 0); ctx.lineTo(40, -40); ctx.lineTo(40, -12); ctx.arc(40, 0, 12, -Math.PI / 2, Math.PI / 2); ctx.lineTo(40, 40); ctx.lineTo(-40, 40); ctx.closePath(); ctx.fill(); ctx.restore();
}
/** lined IOU note; origin = centre. lines: [{ str, k, size, dy, mono, color }] handwriting draws on with k; torn: 0..1 */
function iou(x, y, w, h, lines = [], { alpha = 1, rot = 0, torn = 0, label = '' } = {}) {
  if (alpha <= 0) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); ctx.rotate(rot);
  const half = (side) => {
    ctx.save();
    if (torn > 0) { const g = torn * 46; ctx.translate(side * g, side * g * 0.25); ctx.rotate(side * torn * 0.12); }
    ctx.beginPath();
    const zig = []; for (let i = 0; i <= 12; i++) zig.push([torn > 0 ? (i % 2 ? 12 : -12) : 0, -h / 2 + (i / 12) * h]);
    if (side < 0) { ctx.moveTo(-w / 2, -h / 2); zig.forEach(([zx, zy]) => ctx.lineTo(zx, zy)); ctx.lineTo(-w / 2, h / 2); }
    else { ctx.moveTo(w / 2, -h / 2); zig.forEach(([zx, zy]) => ctx.lineTo(zx, zy)); ctx.lineTo(w / 2, h / 2); }
    ctx.closePath(); ctx.clip();
    ctx.fillStyle = PAPER; ctx.fillRect(-w / 2 - 20, -h / 2, w + 40, h);
    ctx.strokeStyle = 'rgba(127,167,217,0.45)'; ctx.lineWidth = 2; for (let ly = -h / 2 + 70; ly < h / 2; ly += 56) { ctx.beginPath(); ctx.moveTo(-w / 2, ly); ctx.lineTo(w / 2, ly); ctx.stroke(); }
    if (label) text(label, -w / 2 + 30, -h / 2 + 50, { f: FONT.sans(900), size: 34, color: '#8A6418' });
    lines.forEach(({ str, k, size = 64, dy = 0, mono = false, color = INKP }, i) => {
      if (k <= 0) return; const ly = -h / 2 + 118 + i * Math.max(70, size * 1.25) + dy, f = mono ? FONT.mono(700) : FONT.serif(700, true);
      ctx.save(); ctx.font = f.replace('SIZE', size); const tw = ctx.measureText(str).width; ctx.beginPath(); ctx.rect(-w / 2 + 30, ly - size, (tw + 14) * E.pen(clamp(k)), size * 1.4); ctx.clip();
      text(str, -w / 2 + 36, ly, { f, size, color }); ctx.restore();
    });
    ctx.restore();
  };
  half(-1); half(1);
  ctx.restore();
}
/** rubber stamp seen from the side; origin = bottom centre of the rubber */
function rubberStamp(x, y, rot, label = 'STOCK', alpha = 1) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha *= alpha;
  ctx.fillStyle = WOOD_D; rr(-26, -230, 52, 130, 20); ctx.fill(); ctx.fillStyle = WOOD; ctx.beginPath(); ctx.ellipse(0, -240, 58, 36, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = WOOD_L; rr(-130, -110, 260, 80, 12); ctx.fill();
  ctx.fillStyle = C.amber; rr(-122, -32, 244, 32, 6); ctx.fill();
  text(label, 0, -56, { f: FONT.sans(900), size: 40, color: C.desk, align: 'center' });
  ctx.restore();
}
function company(x, y, s, alpha = 1) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  ctx.fillStyle = '#3A424C'; ctx.fillRect(-80, -240, 160, 240); ctx.fillStyle = '#2E353D'; ctx.fillRect(80, -150, 70, 150);
  ctx.fillStyle = C.ink; for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) ctx.fillRect(-58 + c * 44, -220 + r * 34, 24, 18);
  ctx.fillStyle = C.desk; ctx.fillRect(-20, -50, 40, 50); ctx.restore();
}
function government(x, y, s, alpha = 1) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  ctx.fillStyle = '#A9A296'; ctx.beginPath(); ctx.moveTo(-150, -190); ctx.lineTo(0, -270); ctx.lineTo(150, -190); ctx.closePath(); ctx.fill();
  ctx.fillRect(-150, -190, 300, 22); for (let i = 0; i < 5; i++) ctx.fillRect(-130 + i * 60, -160, 24, 130);
  ctx.fillRect(-165, -30, 330, 30); ctx.restore();
}
function calPage(x, y, s, top, big, alpha = 1) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  ctx.fillStyle = PAPER; rr(-90, -90, 180, 180, 14); ctx.fill(); ctx.fillStyle = C.amber; rr(-90, -90, 180, 52, [14, 14, 0, 0]); ctx.fill();
  text(top, 0, -53, { f: FONT.sans(900), size: 28, color: C.desk, align: 'center' });
  text(big, 0, 58, { f: FONT.mono(700), size: 76, color: INKP, align: 'center' }); ctx.restore();
}

export function buildShots() {
  const shots = [], cues = [], add = (s) => shots.push(s), cue = (t, type, o = {}) => cues.push({ t, type, ...o });
  const W_ = (w, i, n = 0) => { const hits = lineWords(i).filter((x) => String(x.w).toLowerCase().replace(/[^a-z']/g, '') === w); if (!hits[n]) throw new Error(`exact word ${w} not in line ${i}`); return hits[n].s; };

  // ---------------------------------------------------------------- timing (all on the accepted take)
  const tStocks0 = W_('stocks', 0), tBonds0 = W_('bonds', 0), tSame = W_('same', 0), tThing = W_('thing', 0);
  const tFriend = W_('friend', 1), tTen = W_('ten', 1), tDollars = W_('dollars', 1);
  const tPiece2 = W_('piece', 2), tStand2 = W_('stand', 2);
  const tPays = W_('pays', 3), tBack3 = W_('back', 3), tPlus3 = W_('plus', 3), tDollar3 = W_('dollar', 3);
  const tWhich = W_('which', 4);
  const tOne5 = W_('one', 5), tPart = W_('part', 5);
  const tNothing = W_('nothing', 6), tUp = W_('up', 6), tDown = W_('down', 6);
  const tBond7 = W_('bond', 7), tLoan7 = W_('loan', 7), tCompany = W_('company', 7), tGov = W_('government', 7);
  const tMoney8 = W_('money', 8), tBack8 = W_('back', 8), tSet = W_('set', 8), tDay = W_('day', 8);
  const tExtra = W_('extra', 9), tInterest = W_('interest', 9);
  const tBreak = W_('break', 10), tBonds10 = W_('bond\'s', 10), tPrice10 = W_('price', 10), tChange = W_('change', 10);
  const tStock11 = W_('stock', 11), tOwner11 = W_('owner', 11), tBond11 = W_('bond', 11), tLender = W_('lender', 11);
  const tBond12 = W_('bond', 12), tPiece12 = W_('piece', 12), tLoan12 = W_('loan', 12);

  // ---------------------------------------------------------------- 1. HOOK (line 0): tags "Stocks" / "Bonds" swinging over a lemonade stand
  add({ id: 'hook', at: 0, noBubble: true, note: 'frame 0: lemonade stand (pitcher pouring) under a string; two paper tags "Stocks" / "Bonds" already swinging, each kicks on its word; amber "=" between them before "same"; big amber "?" on "same"; pen circle round the "=" on "thing"',
    draw(lt, d, t) {
      fillAll(C.desk);
      ctx.fillStyle = '#14171A'; ctx.fillRect(0, 1290, 1080, 70);
      stand(540, 1320, 0.8, { pour: 0.35 + 0.25 * Math.sin(t * 2.0) });
      ctx.strokeStyle = PAPER_D; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(40, 470); ctx.quadraticCurveTo(540, 560, 1040, 470); ctx.stroke();
      const kick = (t0) => (t > t0 ? 0.16 * Math.exp(-3 * (t - t0)) * Math.sin((t - t0) * 9) : 0);
      tag(285, 510, Math.sin(t * 2.6) * 0.07 + kick(tStocks0 - 0.05), 'Stocks', { w: 330, h: 190 });
      tag(795, 510, Math.sin(t * 2.6 + 1.6) * 0.07 + kick(tBonds0 - 0.05), 'Bonds', { w: 330, h: 190 });
      const ea = rise(t, tBonds0 + 0.2, 0.3);
      if (ea.a > 0) text('=', 540, 710 - ea.dy, { f: FONT.mono(700), size: 130, color: C.amber, align: 'center', alpha: ea.a });
      const qa = rise(t, tSame - 0.1, 0.3);
      if (qa.a > 0) text('?', 540, 470 - qa.dy, { f: FONT.serif(900, true), size: 190, color: C.amber, align: 'center', alpha: qa.a });
      if (t > tThing - 0.1) penCircle(540, 668, 100, 84, E.pen(seg(t, tThing - 0.1, tThing + 0.35)), C.amber, 6, 12);
    } });
  cue(0.05, 'slide', { dur: 0.6, gain: 0.07 }); cue(tStocks0 - 0.04, 'tock', { gain: 0.12 }); cue(tBonds0 - 0.04, 'tock', { gain: 0.12 }); cue(tSame - 0.1, 'pop', { gain: 0.2 });

  // ---------------------------------------------------------------- 2. FRIEND (line 1): she needs ten dollars for her stand
  add({ id: 'friend', at: L(1) - 0.05, note: 'cut; header "YOUR FRIEND / Needs ten dollars"; the friend behind her stand (left), waving; an empty jar "$0" on the counter that wobbles on "friend"; chip "Needs $10" on "ten"; "You" kid on the right, a $10 bill rises from the kid on "dollars"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('YOUR FRIEND', 'Needs ten dollars', 1, { maxW: 600 });
      ctx.fillStyle = '#14171A'; ctx.fillRect(0, 1290, 1080, 70);
      const fr = rise(t, L(1) - 0.05, 0.3);
      kid(360, 1160 - fr.dy, 1.25, { shirt: '#3A3424', hair: 'pony', alpha: fr.a, wave: 0.5 + 0.5 * Math.sin(t * 5) });
      stand(360, 1300, 0.78, { sign: false });
      const wob = Math.sin(t * 7) * 0.06 * seg(t, tFriend, tFriend + 0.2) * (1 - seg(t, tDollars, tDollars + 0.6));
      ctx.save(); ctx.translate(408, 1074); ctx.rotate(wob); ctx.fillStyle = 'rgba(236,230,217,0.12)'; rr(-52, -112, 104, 112, 18); ctx.fill(); ctx.strokeStyle = 'rgba(236,230,217,0.6)'; ctx.lineWidth = 5; rr(-52, -112, 104, 112, 18); ctx.stroke();
      text('$0', 0, -40, { f: FONT.mono(700), size: 40, color: C.ink, align: 'center' }); ctx.restore();
      const na = rise(t, tTen - 0.12);
      if (na.a > 0) chip('Needs $10', 360, 640 + na.dy, { f: FONT.sans(800), size: 56, align: 'center', alpha: na.a });
      const ya = rise(t, L(1) + 0.3, 0.3);
      kid(850, 1290 - ya.dy, 1.0, { alpha: ya.a });
      text('You', 850, 1040 - ya.dy, { f: FONT.sans(800), size: 48, color: C.cool, align: 'center', alpha: ya.a });
      const bk = E.out3(seg(t, tDollars - 0.15, tDollars + 0.35));
      if (bk > 0) bill(850, lerp(1150, 900, bk), 0.95, '$10', bk, -0.08);
    } });
  cue(L(1), 'slide', { dur: 0.4, gain: 0.07 }); cue(tTen - 0.08, 'pop', { gain: 0.16 }); cue(tDollars - 0.05, 'tock', { gain: 0.12 });

  // ---------------------------------------------------------------- 3. DEAL ONE (line 2): a piece of her stand (a puzzle piece lifts out)
  const SC = { x: 430, y: 850, w: 640, h: 560 };
  add({ id: 'deal1', at: L(2) - 0.05, note: 'cut; header "DEAL ONE / A piece of her stand"; the stand drawn on paper, cut into a 3x3 grid (dashed cut lines); on "piece" the top-right piece lifts (amber edge) and slides out to the right; "Yours" chip under it on "stand"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('DEAL ONE', 'A piece of her stand', 1, { maxW: 600 });
      const lift = E.out3(seg(t, tPiece2 - 0.15, tPiece2 + 0.25)), slide = E.cam(seg(t, tPiece2 + 0.1, tStand2 + 0.4));
      const p = standCard(SC.x, SC.y, SC.w, SC.h, { lift, dx: slide * 170, dy: slide * 150 });
      const ya = rise(t, tStand2 - 0.05);
      if (ya.a > 0) chip('Yours', p.cx, p.cy + p.ch / 2 + 60 + ya.dy, { f: FONT.sans(800), size: 54, align: 'center', alpha: ya.a });
    } });
  cue(L(2), 'slide', { dur: 0.4, gain: 0.07 }); cue(tPiece2 - 0.1, 'pop', { gain: 0.18 }); cue(tPiece2 + 0.15, 'slide', { dur: 0.5, gain: 0.07 });

  // ---------------------------------------------------------------- 4. DEAL TWO (line 3): she pays you back, plus a dollar (an IOU note writes itself)
  add({ id: 'deal2', at: L(3) - 0.05, note: 'cut; header "DEAL TWO / She pays you back"; a lined IOU note; handwriting draws on its words: "I owe you" (pays), "$10 back" (back), "+ $1" (plus a dollar, darker amber); signed "- your friend"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('DEAL TWO', 'She pays you back', 1, { maxW: 600 });
      const na = rise(t, L(3) - 0.05, 0.3);
      iou(520, 860 - na.dy, 760, 560, [
        { str: 'I owe you', k: seg(t, tPays - 0.25, tPays + 0.35), size: 70 },
        { str: '$10 back', k: seg(t, tBack3 - 0.2, tBack3 + 0.35), mono: true, size: 70 },
        { str: '+ $1', k: seg(t, tPlus3 - 0.15, tDollar3 + 0.25), mono: true, size: 70, color: '#9A6A10' },
        { str: '- your friend', k: seg(t, tDollar3 + 0.2, tDollar3 + 0.6), size: 46, dy: 6 },
      ], { alpha: na.a, rot: -0.03, label: 'IOU' });
    } });
  cue(L(3), 'slide', { dur: 0.4, gain: 0.07 }); cue(tPays - 0.15, 'slide', { dur: 0.5, gain: 0.05 }); cue(tBack3 - 0.1, 'tock', { gain: 0.12 }); cue(tPlus3 - 0.05, 'pop', { gain: 0.16 });

  // ---------------------------------------------------------------- 5. GUESS + ANSWER (lines 4-5): a rubber stamp swings over both papers, then presses Deal 1
  const P1 = { x: 300, y: 900 }, P2 = { x: 770, y: 900 }, tPress = tOne5 - 0.05;
  add({ id: 'guess', at: L(4) - 0.05, note: 'cut; header "GUESS / Which deal is a stock?"; both papers side by side (Deal 1 = stand card with its piece lifted, Deal 2 = IOU); a rubber stamp "STOCK" swings over them like a pendulum; "1 or 2?" chip on "which"; line 5 (same shot): the stamp drops on Deal 1 on "one" (the one stamp "Stock"), Deal 2 dims, piece icon + "Part owner" chip on "part owner"',
    draw(lt, d, t) {
      fillAll(C.desk);
      const hk = seg(t, L(5) - 0.15, L(5) + 0.15);
      if (hk < 0.5) { ctx.save(); ctx.globalAlpha = 1 - hk * 2; header('GUESS', 'Which deal is a stock?', 1, { maxW: 600 }); ctx.restore(); }
      if (hk > 0.5) { ctx.save(); ctx.globalAlpha = hk * 2 - 1; header('DEAL ONE', 'Is the stock', 1, { maxW: 600 }); ctx.restore(); }
      const dim2 = 1 - 0.65 * seg(t, tPress + 0.1, tPress + 0.5);
      standCard(P1.x, P1.y, 400, 350, { lift: 0.6 });
      iou(P2.x, P2.y, 400, 350, [{ str: 'I owe you', k: 1, size: 44 }, { str: '$10 + $1', k: 1, size: 46, mono: true }], { alpha: dim2, rot: 0.03, label: 'IOU' });
      text('Deal 1', P1.x, P1.y + 250, { f: FONT.sans(800), size: 52, align: 'center' });
      text('Deal 2', P2.x, P2.y + 250, { f: FONT.sans(800), size: 52, align: 'center', alpha: dim2 });
      const sa = rise(t, L(4) - 0.05, 0.3), swing = Math.sin((t - L(4)) * 3.4), aim = seg(t, tPress - 0.45, tPress - 0.2);
      const drop = E.in3(seg(t, tPress - 0.22, tPress)), up = E.out3(seg(t, tPress + 0.12, tPress + 0.5));
      const sx = lerp(535 + swing * 235, P1.x, aim), sy = lerp(lerp(690, P1.y + 30, drop), 560, up);
      if (t < tPress + 0.5) rubberStamp(sx, sy, swing * 0.12 * (1 - aim), 'STOCK', sa.a * (1 - up));
      const ga = rise(t, tWhich - 0.12), gf = 1 - seg(t, tPress - 0.3, tPress);
      if (ga.a > 0 && gf > 0) chip('1 or 2?', 540, 1250 + ga.dy, { f: FONT.sans(900), size: 60, align: 'center', alpha: ga.a * gf });
      if (t >= tPress) stamp('Stock', tPress, t, { x: P1.x, y: P1.y + 20, size: 92, rot: -0.08 });
      const oa = rise(t, tPart - 0.12);
      if (oa.a > 0) { pieceIcon(330, 1250 + oa.dy, 0.6, C.amber, oa.a); chip('Part owner', 560, 1250 + oa.dy, { f: FONT.sans(800), size: 60, align: 'center', alpha: oa.a }); }
    } });
  cue(L(4), 'slide', { dur: 0.4, gain: 0.07 }); cue(tWhich - 0.05, 'tock', { gain: 0.12 }); cue(tPress, 'thud', { gain: 0.3 }); cue(tPart - 0.08, 'pop', { gain: 0.16 });

  // ---------------------------------------------------------------- 6. STOCK CHART (line 6): nothing is promised; it can go up or down
  const { candles: CS } = buildCandles({ start: 20, seed: 41, legs: [{ to: 21.5, n: 5, counter: 0.35 }, { to: 20.8, n: 2 }, { to: 24.2, n: 4, counter: 0.1 }, { to: 19.6, n: 4, counter: 0 }] });
  const BOXS = { x: 50, y: 540, w: 980, h: 760 }, chS = makeChart(CS, BOXS, { decimals: 0 });
  const VS = chS.fit(0, CS.length - 1, 0.15, { right: 1.6 }), NS = CS.length, UPN = 4, DNN = 4;
  add({ id: 'stockchart', at: L(6) - 0.05, note: 'cut; header "A STOCK / Nothing is promised"; chip "No promised payment" on "nothing"; hypothetical candle chart "Lemon Stand Co." (Hypothetical example tag); 4 candles form climbing on "up" (green "up" note), then 4 falling on "down" (red "down" note)',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('A STOCK', 'Nothing is promised', 1, { maxW: 600 });
      const uk = seg(t, tUp - 0.5, tUp + 0.35), dk = seg(t, tDown - 0.15, tDown + 0.55);
      chS.draw({ view: VS, reveal: NS - UPN - DNN + 0.001 + UPN * uk + DNN * dk });
      text('Lemon Stand Co.', BOXS.x + 34, BOXS.y + 100, { f: FONT.sans(800), size: 40, color: C.amber });
      text('1 share = 1 piece', BOXS.x + 34, BOXS.y + 146, { f: FONT.mono(600), size: 30, color: C.muted });
      const na = rise(t, tNothing - 0.12);
      if (na.a > 0) chip('No promised payment', 400, 470 + na.dy, { f: FONT.sans(800), size: 46, align: 'center', alpha: na.a, bg: C.panelEdge, fg: C.ink });
      if (uk > 0.6) chS.note(NS - DNN - 1, 24.2, 'up', seg(t, tUp - 0.05, tUp + 0.35), { dx: -70, dy: -30, color: C.bull, align: 'right' });
      if (dk > 0.6) chS.note(NS - 1, 19.6, 'down', seg(t, tDown + 0.1, tDown + 0.5), { dx: -80, dy: 50, color: C.bear, align: 'right' });
    } });
  cue(L(6), 'slide', { dur: 0.4, gain: 0.07 }); cue(tNothing - 0.08, 'tock', { gain: 0.14 }); cue(tUp - 0.05, 'tock', { gain: 0.1 }); cue(tDown, 'thud', { gain: 0.18 });

  // ---------------------------------------------------------------- 7. BOND (line 7): deal two is a bond: a loan to a company or government
  const YOU = { x: 170, y: 1270 };
  add({ id: 'bond', at: L(7) - 0.05, trans: 'wipe', note: 'wipe (the one wipe); header "DEAL TWO / Is a bond"; the IOU note top-left, "Bond" chip next to it on "bond"; "You" kid bottom-left; on "loan" a $10 bill leaves You + chip "A loan"; on "company" an office building + amber arrow; "or" + a columned "Government" building + second arrow on "government"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('DEAL TWO', 'Is a bond', 1, { maxW: 600 });
      iou(300, 570, 440, 300, [{ str: 'I owe you', k: 1, size: 44 }, { str: '$10 + $1', k: 1, size: 46, mono: true }], { rot: -0.05, label: 'IOU' });
      const ba = rise(t, tBond7 - 0.12);
      if (ba.a > 0) chip('Bond', 640, 560 + ba.dy, { f: FONT.serif(900), size: 80, align: 'center', alpha: ba.a });
      kid(YOU.x, YOU.y, 0.95);
      text('You', YOU.x, YOU.y - 285, { f: FONT.sans(800), size: 46, color: C.cool, align: 'center' });
      const lk = E.cam(seg(t, tLoan7 - 0.15, tCompany + 0.1));
      bill(lerp(YOU.x + 70, 450, lk), lerp(YOU.y - 200, 960, lk), 0.85, '$10', clamp(seg(t, tLoan7 - 0.25, tLoan7 - 0.05)), -0.05);
      const la = rise(t, tLoan7 - 0.1);
      if (la.a > 0) chip('A loan', 450, 860 + la.dy, { f: FONT.sans(800), size: 54, align: 'center', alpha: la.a });
      const ca = rise(t, tCompany - 0.15);
      company(800, 960 - ca.dy, 0.85, ca.a); if (ca.a > 0) text('Company', 810, 1015 - ca.dy, { f: FONT.sans(800), size: 42, align: 'center', alpha: ca.a });
      arrow(545, 940, 690, 880, seg(t, tCompany - 0.15, tCompany + 0.25), C.amber, 8);
      const ga = rise(t, tGov - 0.15);
      government(810, 1235 - ga.dy, 0.72, ga.a); if (ga.a > 0) text('Government', 810, 1290 - ga.dy, { f: FONT.sans(800), size: 42, align: 'center', alpha: ga.a });
      arrow(545, 990, 650, 1130, seg(t, tGov - 0.15, tGov + 0.25), C.amber, 8);
    } });
  cue(tBond7 - 0.08, 'pop', { gain: 0.18 }); cue(tLoan7 - 0.12, 'slide', { dur: 0.5, gain: 0.07 }); cue(tCompany - 0.08, 'tock', { gain: 0.12 }); cue(tGov - 0.08, 'tock', { gain: 0.12 });

  // ---------------------------------------------------------------- 8. PROMISE (lines 8-9): money back on a set day, plus a little extra: interest
  const TL = { x0: 150, x1: 880, y: 820 };
  add({ id: 'promise', at: L(8) - 0.05, note: 'cut; header "THE PROMISE / Money back, on a set day"; a timeline "Today" -> end draws on; calendar page "SET DAY" + label on "set day"; the $10 bill rides the line on "money back" and drops down to "You" on "day"; chip "Back to you" on "back"; "+$1" coin pops on "extra"; "Interest" chip + pen underline under the coin on "interest"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('THE PROMISE', 'Back on a set day', 1, { maxW: 600 });
      const lk = E.pen(seg(t, L(8) - 0.05, tSet + 0.1));
      ctx.save(); ctx.strokeStyle = C.faint; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(TL.x0, TL.y); ctx.lineTo(lerp(TL.x0, TL.x1, lk), TL.y); ctx.stroke(); ctx.restore();
      for (let i = 0; i <= 6; i++) if (lk >= i / 6) disc(lerp(TL.x0, TL.x1, i / 6), TL.y, 10, C.muted);
      text('Today', TL.x0, TL.y + 80, { f: FONT.sans(800), size: 46, align: 'center' });
      const sd = rise(t, tSet - 0.15);
      if (sd.a > 0) { calPage(TL.x1, TL.y - 180 - sd.dy, 1, 'SET DAY', '1', sd.a); text('Set day', TL.x1, TL.y + 80 + sd.dy, { f: FONT.sans(800), size: 46, color: C.amber, align: 'center', alpha: sd.a }); }
      kid(640, 1310, 0.7); text('You', 545, 1250, { f: FONT.sans(800), size: 40, color: C.cool, align: 'right' });
      const ride = E.cam(seg(t, tMoney8 - 0.1, tDay)), drop = E.out3(seg(t, tDay, tDay + 0.45));
      bill(lerp(TL.x0 + 70, 740, ride), lerp(TL.y - 80, 1070, drop), 0.9, '$10', 1, -0.04);
      const ba = rise(t, tBack8 - 0.12);
      if (ba.a > 0) chip('Back to you', 330, 1010 + ba.dy, { f: FONT.sans(800), size: 50, align: 'center', alpha: ba.a, bg: C.panelEdge, fg: C.ink });
      const xa = rise(t, tExtra - 0.15, 0.3);
      if (xa.a > 0) { disc(880, 1070 - xa.dy, 48, C.amber, xa.a); text('+$1', 880, 1084 - xa.dy, { f: FONT.mono(700), size: 38, color: C.desk, align: 'center', alpha: xa.a }); }
      const ia = rise(t, tInterest - 0.12);
      if (ia.a > 0) { chip('Interest', 330, 1150 + ia.dy, { f: FONT.serif(900), size: 64, align: 'center', alpha: ia.a });
        penStroke([[826, 1145], [934, 1147]], E.pen(seg(t, tInterest, tInterest + 0.4)), C.amber, 7, 5); }
    } });
  cue(L(8), 'slide', { dur: 0.6, gain: 0.06 }); cue(tSet - 0.1, 'pop', { gain: 0.16 }); cue(tBack8 - 0.1, 'slide', { dur: 0.6, gain: 0.07 }); cue(tExtra - 0.1, 'pop', { gain: 0.18 }); cue(tInterest - 0.05, 'tock', { gain: 0.14 });

  // ---------------------------------------------------------------- 9. LIMITS (line 10): promises can break; a bond's price can change
  const BP = { x: 560, y: 700, w: 460, h: 460 };
  const PTS = [[0, 10.0], [1, 10.2], [2, 9.9], [3, 10.4], [4, 10.1], [5, 9.5], [6, 9.8], [7, 9.3], [8, 9.7]];
  add({ id: 'limits', at: L(10) - 0.05, note: 'cut; header "BUT / No sure thing"; left: the IOU note tears in two on "break" + chip "May not pay"; right: a small panel "Bond price" (Hypothetical example tag) where a cool line wobbles on "price can change" + chip "Can change"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('BUT', 'No sure thing', 1, { maxW: 600 });
      const torn = E.out3(seg(t, tBreak - 0.15, tBreak + 0.4));
      iou(290, 930, 420, 400, [{ str: 'I owe you', k: 1, size: 46 }, { str: '$10 + $1', k: 1, size: 48, mono: true }], { rot: -0.03, torn, label: 'IOU' });
      const ma = rise(t, tBreak + 0.05);
      if (ma.a > 0) chip('May not pay', 290, 1230 + ma.dy, { f: FONT.sans(800), size: 50, align: 'center', alpha: ma.a });
      const pa = rise(t, tBonds10 - 0.3, 0.3);
      if (pa.a > 0) {
        ctx.save(); ctx.globalAlpha = pa.a; rr(BP.x, BP.y, BP.w, BP.h, 26); ctx.fillStyle = C.panel; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.panelEdge; ctx.stroke();
        text('Hypothetical example', BP.x + 28, BP.y + 46, { f: FONT.sans(700), size: 26, color: C.muted });
        text('Bond price', BP.x + 28, BP.y + 98, { f: FONT.sans(800), size: 40, color: C.cool });
        ctx.strokeStyle = C.grid; ctx.lineWidth = 2; for (let i = 0; i < 4; i++) { const y = BP.y + 170 + i * 80; ctx.beginPath(); ctx.moveTo(BP.x + 28, y); ctx.lineTo(BP.x + BP.w - 28, y); ctx.stroke(); }
        const X = (i) => BP.x + 50 + (i / 8) * (BP.w - 100), Y = (v) => BP.y + 170 + ((10.6 - v) / 1.4) * 240;
        penStroke(PTS.map(([i, v]) => [X(i), Y(v)]), E.pen(seg(t, tPrice10 - 0.2, tChange + 0.5)), C.cool, 7, 17);
        ctx.restore();
      }
      const ca = rise(t, tChange - 0.1);
      if (ca.a > 0) chip('Can change', BP.x + BP.w / 2, 1230 + ca.dy, { f: FONT.sans(800), size: 50, align: 'center', alpha: ca.a, bg: C.panelEdge, fg: C.ink });
    } });
  cue(L(10), 'slide', { dur: 0.4, gain: 0.07 }); cue(tBreak - 0.08, 'slam', { gain: 0.14 }); cue(tPrice10 - 0.1, 'slide', { dur: 0.8, gain: 0.05 });

  // ---------------------------------------------------------------- 10. REMEMBER (line 11): stock = owner, bond = lender (the hook's tags return)
  add({ id: 'remember', at: L(11) - 0.05, note: 'cut; the hook string returns; the "Stock" tag drops in and swings, the "Bond" tag drops in on "bond"; on "owner" a puzzle-piece icon + "Owner" under Stock; on "lender" a mini IOU note + "Lender" (amber italic) under Bond',
    draw(lt, d, t) {
      fillAll(C.desk);
      ctx.strokeStyle = PAPER_D; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(40, 480); ctx.quadraticCurveTo(540, 570, 1040, 480); ctx.stroke();
      const inL = E.settle(seg(t, L(11) - 0.05, tStock11 + 0.3)), inR = E.settle(seg(t, tBond11 - 0.35, tBond11 + 0.1));
      ctx.save(); ctx.translate(0, (1 - inL) * -120); ctx.globalAlpha = clamp(inL * 1.5); tag(285, 520, Math.sin(t * 2.6) * 0.05, 'Stock', { w: 330, h: 190 }); ctx.restore();
      if (inR > 0) { ctx.save(); ctx.translate(0, (1 - inR) * -120); ctx.globalAlpha = clamp(inR * 1.5); tag(795, 520, Math.sin(t * 2.6 + 1.6) * 0.05, 'Bond', { w: 330, h: 190 }); ctx.restore(); }
      const oa = rise(t, tOwner11 - 0.15);
      if (oa.a > 0) { pieceIcon(285, 930 - oa.dy, 1.4, C.amber, oa.a); text('Owner', 285, 1150 - oa.dy, { f: FONT.serif(900), size: 96, align: 'center', alpha: oa.a }); }
      const la = rise(t, tLender - 0.15);
      if (la.a > 0) { iou(795, 930 - la.dy, 220, 160, [], { alpha: la.a, rot: 0.04, label: 'IOU' }); text('Lender', 795, 1150 - la.dy, { f: FONT.serif(900, true), size: 96, color: C.amber, align: 'center', alpha: la.a }); }
    } });
  cue(L(11), 'slide', { dur: 0.5, gain: 0.07 }); cue(tOwner11 - 0.1, 'pop', { gain: 0.18 }); cue(tBond11 - 0.2, 'slide', { dur: 0.4, gain: 0.06 }); cue(tLender - 0.1, 'pop', { gain: 0.18 });

  // ---------------------------------------------------------------- 11. QUESTION (line 12): is a bond a piece, or a loan?
  add({ id: 'question', at: L(12) - 0.05, trans: 'fade', note: 'fade (the one fade); teacher steps forward (centred); "Bond" chip on "bond"; two answer tags "A piece?" / "A loan?" swing on a string below, each one\'s text turns amber-brown on its word; big amber "?" after "loan"',
    draw(lt, d, t) {
      fillAll(C.desk);
      ctx.strokeStyle = PAPER_D; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(40, 900); ctx.quadraticCurveTo(540, 980, 1040, 900); ctx.stroke();
      const pk = seg(t, tPiece12 - 0.15, tPiece12 + 0.1) * (1 - seg(t, tLoan12 - 0.2, tLoan12)), lk = seg(t, tLoan12 - 0.15, tLoan12 + 0.1);
      tag(275, 935, Math.sin(t * 2.4) * 0.06, 'A piece?', { w: 370, h: 170, size: 62, color: pk > 0.5 ? '#9A6A10' : INKP });
      tag(805, 935, Math.sin(t * 2.4 + 1.6) * 0.06, 'A loan?', { w: 370, h: 170, size: 62, color: lk > 0.5 ? '#9A6A10' : INKP });
      const ba = rise(t, tBond12 - 0.15);
      if (ba.a > 0) chip('Bond', 540, 850 + ba.dy, { f: FONT.serif(900), size: 56, align: 'center', alpha: ba.a });
      const qa = rise(t, tLoan12 + 0.2, 0.3);
      if (qa.a > 0) text('?', 540, 1330 - qa.dy, { f: FONT.serif(900, true), size: 160, color: C.amber, align: 'center', alpha: qa.a });
    } });
  cue(tPiece12 - 0.08, 'tock', { gain: 0.12 }); cue(tLoan12 - 0.08, 'tock', { gain: 0.12 }); cue(tLoan12 + 0.25, 'pop', { gain: 0.18 });

  // ---------------------------------------------------------------- presenter: enters after the hook, glances at the scene, steps forward for the question
  const bubble = [
    { t: L(1) + 0.1, ...BUB, enter: true },
    { t: L(2) + 0.3, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(4) + 0.2, ...BUB, look: 'cam', dur: 0.3 },
    { t: L(6) + 0.3, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(8) + 0.2, ...BUB, look: 'cam', dur: 0.3 },
    { t: L(10) + 0.3, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(11) + 0.2, ...BUB, look: 'cam', dur: 0.3 },
    { t: L(12) + 0.3, ...BUB_CENTER, look: 'cam', dur: 0.8 },
  ];
  return { shots, cues, bubble };
}
