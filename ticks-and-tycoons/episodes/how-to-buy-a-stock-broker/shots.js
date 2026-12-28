// tt-0032 "Can you just walk in and buy a stock?" (how you actually buy a stock: a broker carries your order to the market)
// Main device: THE ORDER SLIP AND ITS RUNNER. Your tap prints a paper order slip; someone has to carry it into the place you
// can't go. First a burger order carried into a kitchen by a delivery driver, then a stock order carried into the market by the
// broker (the same driver, relabelled). The slip is paper with amber writing; the driver / broker wears an amber cap.
// The burger, the app, the made-up company, its prices and the chart are a hypothetical example. No real broker is shown.
import { ctx, C, FONT, lerp, clamp, seg, E, rr, fillAll, text, chip, penStroke, penCircle, rise, measure } from './core/lib.js';
import { L, lineWords } from './core/timing.js';
import { buildCandles, makeChart } from './core/chart.js';
import { BUB, BUB_CENTER, header, stamp } from './core/scene.js';

// ---------------------------------------------------------------- drawing helpers
const SKIN = '#3A424C', BODY = '#2A3038', FLOORC = '#14171A', PAPER = '#ECE6D9';
function disc(x, y, r, color, alpha = 1) { if (alpha <= 0 || r <= 0) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
function xMark(x, y, k, size = 70, width = 12) {
  if (k <= 0) return;
  penStroke([[x - size, y - size], [x + size, y + size]], E.pen(seg(k, 0, 0.55)), C.amber, width, 3);
  penStroke([[x + size, y - size], [x - size, y + size]], E.pen(seg(k, 0.45, 1)), C.amber, width, 4);
}
function check(x, y, k, size = 60) { if (k > 0) penStroke([[x - size * 0.5, y], [x - size * 0.12, y + size * 0.4], [x + size * 0.6, y - size * 0.5]], E.pen(k), C.amber, 12, 4); }

/** a cartoon person; origin = feet on the floor. walk = phase (radians), moving = legs swing. cap: amber delivery cap. dark: silhouette */
function person(x, y, s = 1, { shirt = BODY, cap = false, walk = 0, moving = false, alpha = 1, dark = false, mood = 1, face = 1 } = {}) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  const sw = moving ? Math.sin(walk) : 0, skin = dark ? '#0B0C0E' : SKIN, body = dark ? '#0B0C0E' : shirt;
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(0, 2, 60, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = dark ? '#0B0C0E' : '#1F2429'; ctx.lineWidth = 22; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-14, -70); ctx.lineTo(-14 + sw * 22, -8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(14, -70); ctx.lineTo(14 - sw * 22, -8); ctx.stroke();
  ctx.fillStyle = body; rr(-48, -190, 96, 130, 40); ctx.fill();
  if (dark) { ctx.strokeStyle = C.faint; ctx.lineWidth = 3; ctx.stroke(); }
  ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(0, -238, 46, 0, Math.PI * 2); ctx.fill();
  if (dark) { ctx.strokeStyle = C.faint; ctx.lineWidth = 3; ctx.stroke(); }
  if (cap) {
    ctx.fillStyle = C.amber; ctx.beginPath(); ctx.arc(0, -246, 47, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
    if (face >= 0) rr(-4, -256, 70, 14, 7); else rr(-66, -256, 70, 14, 7); ctx.fill();
  }
  if (!dark) {
    const fx = 6 * face;
    disc(-15 + fx, -236, 5.5, C.ink); disc(15 + fx, -236, 5.5, C.ink);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 4.5; ctx.lineCap = 'round'; const m = lerp(-1, 1, mood);
    ctx.beginPath(); ctx.moveTo(-13 + fx, -214); ctx.quadraticCurveTo(fx, -214 + 10 * m, 13 + fx, -214); ctx.stroke();
  }
  ctx.restore();
}
/** paper order slip, centre at x,y; zigzag bottom edge */
function slip(x, y, s, l1, l2, { alpha = 1, rot = 0 } = {}) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  const w = 230, h = 150;
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-w / 2 + 8, -h / 2 + 10, w, h);
  ctx.fillStyle = PAPER; ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(w / 2, -h / 2); ctx.lineTo(w / 2, h / 2);
  for (let i = 0; i <= 10; i++) ctx.lineTo(w / 2 - (i * w) / 10, h / 2 + (i % 2 ? 0 : 10));
  ctx.closePath(); ctx.fill();
  text('ORDER', -w / 2 + 20, -h / 2 + 38, { f: FONT.mono(700), size: 26, color: '#6B5A2E', spacing: 3 });
  text(l1, 0, l2 ? 10 : 30, { f: FONT.sans(800), size: 44, color: '#14171A', align: 'center' });
  if (l2) text(l2, 0, 56, { f: FONT.mono(700), size: 34, color: '#8A6418', align: 'center' });
  ctx.restore();
}
/** brown paper bag with a burger sticker; origin = bottom centre */
function bag(x, y, s = 1, alpha = 1) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  ctx.fillStyle = '#8B6A3E'; ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(-44, -110); ctx.lineTo(44, -110); ctx.lineTo(50, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6E5230'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-44 + i * 22, -110); ctx.lineTo(-33 + i * 22, -124); ctx.lineTo(-22 + i * 22, -110); ctx.fill(); }
  ctx.fillStyle = C.amber; ctx.beginPath(); ctx.arc(0, -60, 22, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#5A3A22'; rr(-24, -58, 48, 9, 4); ctx.fill(); ctx.fillStyle = C.amber; rr(-22, -48, 44, 10, 5); ctx.fill();
  ctx.restore();
}
/** phone; screen(x0,y0,w,h) draws the app */
function phone(x, y, w, h, screen) {
  ctx.save(); ctx.fillStyle = '#05060A'; rr(x - 10, y - 10, w + 20, h + 20, 46); ctx.fill(); ctx.strokeStyle = C.panelEdge; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = C.panel; rr(x + 8, y + 8, w - 16, h - 16, 36); ctx.fill();
  ctx.fillStyle = '#05060A'; rr(x + w / 2 - 50, y + 18, 100, 22, 11); ctx.fill();
  ctx.save(); rr(x + 8, y + 8, w - 16, h - 16, 36); ctx.clip(); screen(x + 8, y + 8, w - 16, h - 16); ctx.restore();
  ctx.restore();
}
/** big app button; press 0..1 */
function appButton(label, cx, cy, w, h, press = 0, size = 64) {
  ctx.save(); const d = press * 6; ctx.fillStyle = '#8A6418'; rr(cx - w / 2, cy - h / 2 + 8, w, h, 22); ctx.fill();
  ctx.fillStyle = C.amber; rr(cx - w / 2, cy - h / 2 + d, w, h - 2, 22); ctx.fill();
  text(label, cx, cy + size * 0.35 + d, { f: FONT.sans(900), size, color: C.desk, align: 'center' }); ctx.restore();
}
/** a thumb coming up from below; tip at (x, y) */
function thumb(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.35);
  ctx.fillStyle = '#4A535E'; rr(-46, -10, 92, 250, 46); ctx.fill();
  ctx.fillStyle = '#5A646F'; rr(-30, 6, 60, 54, 22); ctx.fill();
  ctx.restore();
}
/** hanging sign board (y = top of the strings + 120); swing 0..1 settles */
function sign(x, y, label, { w = 380, alpha = 1, swing = 1, size = 58 } = {}) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y - 120); ctx.rotate(Math.sin(swing * 9) * 0.12 * (1 - swing)); ctx.globalAlpha *= alpha;
  ctx.strokeStyle = C.muted; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-w * 0.32, 0); ctx.lineTo(-w * 0.32, 70); ctx.moveTo(w * 0.32, 0); ctx.lineTo(w * 0.32, 70); ctx.stroke();
  disc(-w * 0.32, 0, 8, C.muted); disc(w * 0.32, 0, 8, C.muted);
  ctx.fillStyle = C.panel; rr(-w / 2, 70, w, 130, 20); ctx.fill(); ctx.strokeStyle = C.amber; ctx.lineWidth = 4; ctx.stroke();
  let sz = size; while (measure(label, FONT.serif(900), sz) > w - 50 && sz > 30) sz -= 2;
  text(label, 0, 135 + sz * 0.35, { f: FONT.serif(900), size: sz, color: C.ink, align: 'center' });
  ctx.restore();
}
function footprint(x, y, rot, alpha) { if (alpha <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha *= alpha; ctx.fillStyle = C.muted; ctx.beginPath(); ctx.ellipse(0, 0, 13, 22, 0, 0, Math.PI * 2); ctx.fill(); disc(0, -30, 7, C.muted); ctx.restore(); }
function dashed(pts, color = C.faint, width = 6, alpha = 1) { if (alpha <= 0) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.setLineDash([16, 16]); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.beginPath(); pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.stroke(); ctx.restore(); }
/** a share card held by the seller */
function shareCard(x, y, s = 1, alpha = 1, glow = 0) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  if (glow > 0) { ctx.fillStyle = `rgba(127,167,217,${0.25 * glow})`; rr(-110, -80, 220, 160, 26); ctx.fill(); }
  ctx.fillStyle = C.panel; rr(-90, -60, 180, 120, 16); ctx.fill(); ctx.strokeStyle = C.cool; ctx.lineWidth = 4; ctx.stroke();
  text('1 share', 0, 14, { f: FONT.sans(800), size: 38, color: C.cool, align: 'center' });
  ctx.restore();
}
/** office building icon with an amber cap on its roof; origin = bottom centre */
function office(x, y, s = 1, alpha = 1) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  ctx.fillStyle = '#2A3038'; rr(-120, -250, 240, 250, 14); ctx.fill();
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { ctx.fillStyle = (r + c) % 3 ? '#3A424C' : C.amberDim; rr(-90 + c * 66, -225 + r * 52, 48, 32, 6); ctx.fill(); }
  ctx.fillStyle = C.desk; rr(-26, -70, 52, 70, 6); ctx.fill();
  ctx.fillStyle = C.amber; ctx.beginPath(); ctx.arc(0, -252, 70, Math.PI * 1.02, Math.PI * 1.98); ctx.fill(); rr(-6, -264, 110, 18, 9); ctx.fill();
  ctx.restore();
}
function arrow(x0, y0, x1, y1, k, color, width = 10) {
  if (k <= 0) return; const xe = lerp(x0, x1, E.out3(k)), ye = lerp(y0, y1, E.out3(k)), a = Math.atan2(y1 - y0, x1 - x0);
  ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(xe, ye); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(xe + Math.cos(a) * 18, ye + Math.sin(a) * 18); ctx.lineTo(xe + Math.cos(a + 2.4) * 30, ye + Math.sin(a + 2.4) * 30); ctx.lineTo(xe + Math.cos(a - 2.4) * 30, ye + Math.sin(a - 2.4) * 30); ctx.closePath(); ctx.fill();
  ctx.restore();
}
const pathAt = (pts, k) => {
  const segs = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(l); tot += l; }
  let d = clamp(k) * tot; for (let i = 0; i < segs.length; i++) { if (d <= segs[i]) { const u = d / (segs[i] || 1); return [lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u)]; } d -= segs[i]; } return pts[pts.length - 1];
};

export function buildShots() {
  const shots = [], cues = [], add = (s) => shots.push(s), cue = (t, type, o = {}) => cues.push({ t, type, ...o });
  const W_ = (w, i, n = 0) => { const hits = lineWords(i).filter((x) => String(x.w).toLowerCase().replace(/[^a-z']/g, '') === w); if (!hits[n]) throw new Error(`exact word ${w} not in line ${i}`); return hits[n].s; };

  // ---------------------------------------------------------------- timing (all on the accepted take)
  const tWalk0 = W_('walk', 0), tStock0 = W_('stock', 0), tBuy0 = W_('buy', 0), tShare0 = W_('share', 0);
  const tNot = W_('not', 1), tOrdering = W_('ordering', 1);
  const tWalk2 = W_('walk', 2), tKitchen = W_('kitchen', 2), tDriver2 = W_('driver', 2), tGoes = W_('goes', 2), tFor2 = W_('for', 2);
  const tStocks3 = W_('stocks', 3), tDriver3 = W_('driver', 3), tBroker3 = W_('broker', 3);
  const tCompany = W_('company', 4), tBuys4 = W_('buys', 4), tSells4 = W_('sells', 4), tFor4 = W_('for', 4);
  const tAccount = W_('account', 5), tTap5 = W_('tap', 5), tBuy5 = W_('buy', 5);
  const tSends = W_('sends', 6), tOrder6 = W_('order', 6), tMarket6 = W_('market', 6), tMeet = W_('meet', 6), tSeller = W_('seller', 6);
  const tPick = W_('pick', 7), tSet = W_('set', 7), tPrice7 = W_('price', 7);
  const tChoose = W_('choose', 8), tPrice8 = W_('price', 8), tDown = W_('down', 8);
  const tTap9 = W_('tap', 9), tWho = W_('who', 9), tReally = W_('really', 9), tMarket9 = W_('market', 9);

  // ---------------------------------------------------------------- 1. HOOK (line 0): a thumb taps "Buy", a slip prints, footprints head for the market
  const FP = [[560, 1250], [630, 1170], [690, 1090], [760, 1020], [820, 950], [890, 880]];
  add({ id: 'hook', at: 0, noBubble: true, note: 'frame 0: a thumb is already pressing "Buy 1 share" on a pretend app; a paper order slip prints out of the phone top and floats right; footprints walk toward the sign on "walk into"; a "Stock market" sign swings in on "stock market"; "1 share" on the slip on "share"; big amber "?"',
    draw(lt, d, t) {
      fillAll(C.desk);
      ctx.fillStyle = FLOORC; ctx.fillRect(0, 1290, 1080, 70);
      FP.forEach(([fx, fy], i) => { const ti = tWalk0 - 0.05 + i * 0.16; footprint(fx + (i % 2 ? 18 : -18), fy, 0.7, 0.75 * seg(t, ti, ti + 0.12)); });
      const sk = seg(t, tStock0 - 0.15, tStock0 + 0.9);
      if (sk > 0) sign(800, 660, 'Stock market', { w: 420, alpha: E.out3(seg(sk, 0, 0.15)), swing: sk });
      const press = t < 0.45 ? Math.sin(seg(t, 0, 0.45) * Math.PI) : (t > tBuy0 - 0.1 && t < tBuy0 + 0.3 ? Math.sin(seg(t, tBuy0 - 0.1, tBuy0 + 0.3) * Math.PI) : 0);
      phone(90, 470, 400, 780, (x0, y0, w) => {
        text('Made-up Co.', x0 + 34, y0 + 120, { f: FONT.sans(800), size: 44, color: C.ink });
        text('pretend app', x0 + 34, y0 + 170, { f: FONT.mono(600), size: 28, color: C.muted });
        ctx.fillStyle = C.panelEdge; rr(x0 + 34, y0 + 220, w - 68, 230, 18); ctx.fill();
        ctx.strokeStyle = C.faint; ctx.lineWidth = 5; ctx.beginPath(); [[0, 160], [60, 120], [120, 140], [180, 80], [240, 100], [w - 108, 50]].forEach(([px, py], i) => (i ? ctx.lineTo(x0 + 54 + px, y0 + 220 + py) : ctx.moveTo(x0 + 54 + px, y0 + 220 + py))); ctx.stroke();
        text('Amount: 1 share', x0 + 34, y0 + 500, { f: FONT.mono(700), size: 30, color: C.ink });
        appButton('Buy', x0 + w / 2, y0 + 600, w - 68, 130, press, 64);
      });
      const lift = t > 0.45 ? 20 * seg(t, 0.45, 0.8) * (1 - seg(t, tBuy0 - 0.35, tBuy0 - 0.1)) : 0;
      thumb(420, 1080 + 60 * (1 - press) + lift, 1);
      const pk = E.out3(seg(t, -0.12, 0.6)), fk = E.inout3(seg(t, 0.75, tWalk0 + 0.7));
      if (pk > 0) {
        const sx = lerp(290, 640, fk), sy = lerp(lerp(470, 340, pk), 360, fk) + Math.sin(t * 2.2) * 6 * fk;
        slip(sx, sy, 1.15, 'Buy', t > tShare0 - 0.1 ? '1 share' : '', { rot: lerp(0, 0.06, fk) });
      }
      const qa = rise(t, tShare0 + 0.05, 0.3);
      if (qa.a > 0) text('?', 930, 470 - qa.dy, { f: FONT.serif(900, true), size: 200, color: C.amber, align: 'center', alpha: qa.a });
    } });
  cue(0.05, 'tock', { gain: 0.2 }); cue(0.3, 'slide', { dur: 0.5, gain: 0.08 }); cue(tStock0 - 0.1, 'pop', { gain: 0.18 }); cue(tBuy0 - 0.05, 'tock', { gain: 0.14 }); cue(tShare0 + 0.05, 'pop', { gain: 0.2 });

  // ---------------------------------------------------------------- 2. KITCHEN (lines 1-3): you can't walk in; a driver goes in for you; the driver is a broker
  const FLOOR = 1240, WALL = { x: 560, y: 560, w: 470, h: FLOOR - 560 }, DOOR = { x: 700, w: 190, y: 860 };
  const kidX = (t) => lerp(lerp(200, 540, E.inout3(seg(t, tWalk2 - 0.25, tKitchen + 0.05))), 400, E.inout3(seg(t, tKitchen + 0.2, tDriver2)));
  const drvIn = (t) => E.inout3(seg(t, tDriver2 - 0.25, tGoes + 0.25));
  const drvOut = (t) => E.inout3(seg(t, tFor2 - 0.15, tFor2 + 0.55));
  const morph = (t) => E.inout3(seg(t, tStocks3 - 0.1, tStocks3 + 0.45));
  add({ id: 'kitchen', at: L(1) - 0.05, note: 'cut; header "THINK OF / Ordering a burger"; small phone left (Burger app, "Order" tapped on "ordering"); kitchen wall with a "Staff only" swinging door; "You" kid walks to the door on "walk", amber X on "kitchen"; amber-cap driver walks in from the right on "driver goes in", the door swings, he comes out with the bag on "for you"; line 3: Kitchen -> Stock market, bag -> order slip, app -> "Buy 1 share", pen circle on the driver on "driver", stamp "Broker" on "broker"',
    draw(lt, d, t) {
      fillAll(C.desk);
      const m = morph(t);
      if (m < 1) { ctx.save(); ctx.globalAlpha = 1 - m; header('THINK OF', 'Ordering a burger', 1, { maxW: 600 }); ctx.restore(); }
      if (m > 0) { ctx.save(); ctx.globalAlpha = m; header('SAME WITH STOCKS', 'The driver is a broker', 1, { maxW: 600 }); ctx.restore(); }
      ctx.fillStyle = FLOORC; ctx.fillRect(0, FLOOR, 1080, 120); ctx.fillStyle = C.panelEdge; ctx.fillRect(0, FLOOR, 1080, 4);
      ctx.fillStyle = C.panel; rr(WALL.x, WALL.y, WALL.w, WALL.h, 18); ctx.fill(); ctx.strokeStyle = C.panelEdge; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#1F2429'; for (let i = 0; i < 6; i++) ctx.fillRect(WALL.x + 20 + i * 76, WALL.y + 170, 56, 10);
      const swingK = Math.max(Math.sin(seg(t, tGoes - 0.15, tGoes + 0.45) * Math.PI), Math.sin(seg(t, tFor2 - 0.35, tFor2 + 0.25) * Math.PI));
      ctx.fillStyle = '#0B0C0E'; ctx.fillRect(DOOR.x, DOOR.y, DOOR.w, FLOOR - DOOR.y);
      const dw = DOOR.w * (1 - 0.75 * swingK);
      ctx.fillStyle = '#3A424C'; rr(DOOR.x, DOOR.y, dw, FLOOR - DOOR.y, 8); ctx.fill();
      disc(DOOR.x + dw / 2, DOOR.y + 90, 34 * (dw / DOOR.w), '#1F2429');
      if (dw > 150) { ctx.fillStyle = C.desk; rr(DOOR.x + dw / 2 - 74, DOOR.y + 170, 148, 50, 10); ctx.fill(); text('Staff only', DOOR.x + dw / 2, DOOR.y + 205, { f: FONT.sans(800), size: 28, color: C.ink, align: 'center' }); }
      ctx.save(); ctx.globalAlpha = 1 - m; sign(WALL.x + WALL.w / 2, WALL.y + 30, 'Kitchen', { w: 360, size: 60 }); ctx.restore();
      ctx.save(); ctx.globalAlpha = m; sign(WALL.x + WALL.w / 2, WALL.y + 30, 'Stock market', { w: 400, size: 56 }); ctx.restore();
      const tap = Math.sin(seg(t, tOrdering - 0.1, tOrdering + 0.3) * Math.PI);
      phone(70, 430, 300, 440, (x0, y0, w) => {
        ctx.save(); ctx.globalAlpha = 1 - m;
        text('Burger app', x0 + 24, y0 + 92, { f: FONT.sans(800), size: 36, color: C.ink });
        bag(x0 + w / 2, y0 + 270, 1.0);
        appButton('Order', x0 + w / 2, y0 + 350, w - 50, 84, tap, 44); ctx.restore();
        ctx.save(); ctx.globalAlpha = m;
        text('Made-up Co.', x0 + 24, y0 + 92, { f: FONT.sans(800), size: 36, color: C.ink });
        text('pretend app', x0 + 24, y0 + 134, { f: FONT.mono(600), size: 24, color: C.muted });
        slip(x0 + w / 2, y0 + 225, 0.8, 'Buy', '1 share');
        appButton('Buy', x0 + w / 2, y0 + 350, w - 50, 84, 0, 44); ctx.restore();
      });
      const kx = kidX(t), kWalk = t > tWalk2 - 0.25 && t < tDriver2;
      person(kx, FLOOR, 0.95, { shirt: '#2F3A46', walk: t * 11, moving: kWalk, mood: t > tKitchen ? 0.3 : 1 });
      const ya = rise(t, tNot - 0.1);
      if (ya.a > 0) text('You', kx, FLOOR - 300 - ya.dy, { f: FONT.sans(800), size: 44, color: C.ink, align: 'center', alpha: ya.a });
      { const xf = 1 - seg(t, tDriver2 - 0.3, tDriver2); if (xf > 0) { ctx.save(); ctx.globalAlpha = xf; xMark(DOOR.x + DOOR.w / 2, DOOR.y + 160, seg(t, tKitchen - 0.1, tKitchen + 0.35), 70, 14); ctx.restore(); } }
      let dx = null, dAlpha = 1;
      if (t >= tDriver2 - 0.25 && t < tFor2 - 0.15) { dx = lerp(1150, DOOR.x + DOOR.w / 2, drvIn(t)); dAlpha = 1 - seg(t, tGoes + 0.05, tGoes + 0.3); }
      else if (t >= tFor2 - 0.15) { dx = lerp(DOOR.x + DOOR.w / 2, 630, drvOut(t)); dAlpha = seg(t, tFor2 - 0.15, tFor2 + 0.1); }
      if (dx != null && dAlpha > 0) {
        const moving = (t < tGoes + 0.25) || (t > tFor2 - 0.15 && t < tFor2 + 0.55);
        person(dx, FLOOR, 0.95, { shirt: '#3A3424', cap: true, walk: t * 11, moving, alpha: dAlpha, face: -1 });
        if (t > tFor2 - 0.15) {
          const hx = dx - 75, hy = FLOOR - 120;
          bag(hx, hy + 60, 0.95, dAlpha * (1 - m));
          slip(hx - 20, hy - 20, 0.72, 'Buy', '1 share', { alpha: dAlpha * m, rot: -0.05 });
        }
        const da = rise(t, tDriver2 - 0.1);
        if (da.a > 0 && t < tGoes + 0.1) text('Driver', dx, FLOOR - 320 - da.dy, { f: FONT.sans(800), size: 44, color: C.amber, align: 'center', alpha: da.a * dAlpha });
      }
      const fa = rise(t, tFor2 - 0.1), fFade = 1 - seg(t, tStocks3 - 0.2, tStocks3);
      if (fa.a > 0 && fFade > 0) chip('For you', 640, 880 + fa.dy, { f: FONT.sans(800), size: 48, align: 'center', alpha: fa.a * fFade });
      if (t > tDriver3 - 0.1) penCircle(630, FLOOR - 150, 120, 175, E.pen(seg(t, tDriver3 - 0.1, tDriver3 + 0.4)), C.amber, 6, 12);
      stamp('Broker', tBroker3 - 0.08, t, { x: 700, y: 820, size: 92, rot: -0.04 });
    } });
  cue(tOrdering - 0.05, 'tock', { gain: 0.16 }); cue(tWalk2 - 0.2, 'slide', { dur: 0.6, gain: 0.08 }); cue(tKitchen - 0.05, 'tock', { gain: 0.22 });
  cue(tDriver2 - 0.2, 'slide', { dur: 0.6, gain: 0.08 }); cue(tGoes, 'zip', { gain: 0.1 }); cue(tFor2 - 0.1, 'zip', { gain: 0.1 });
  cue(tStocks3 - 0.05, 'slide', { dur: 0.4, gain: 0.1 }); cue(tBroker3 - 0.06, 'thud', { gain: 0.3 });

  // ---------------------------------------------------------------- 3. TERM (line 4): a broker is a company that buys and sells stocks for you
  add({ id: 'term', at: L(4) - 0.05, trans: 'wipe', note: 'wipe (the one wipe); header "IN STOCK WORDS / What a broker is"; card: serif "Broker" + "a company that buys / and sells stocks for you" on "company"; office building with the amber cap on its roof; "Buys" amber arrow on "buys", "Sells" cool arrow on "sells"; "You" kid circled on "for you"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('IN STOCK WORDS', 'What a broker is', 1, { maxW: 600 });
      ctx.save(); rr(50, 410, 980, 900, 28); ctx.fillStyle = C.panel; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.amber; ctx.stroke(); ctx.restore();
      text('Broker', 100, 560, { f: FONT.serif(900), size: 120, color: C.amber });
      const ca = rise(t, tCompany - 0.12);
      if (ca.a > 0) { text('a company that buys', 104, 650 + ca.dy, { f: FONT.sans(800), size: 54, alpha: ca.a }); text('and sells stocks for you', 104, 720 + ca.dy, { f: FONT.sans(800), size: 54, alpha: ca.a }); }
      const oa = rise(t, tCompany - 0.12, 0.35);
      office(330, 1240, 1.0, oa.a);
      text('Broker', 330, 1290, { f: FONT.sans(800), size: 34, color: C.amber, align: 'center', alpha: oa.a });
      const bk = seg(t, tBuys4 - 0.12, tBuys4 + 0.3), sk = seg(t, tSells4 - 0.12, tSells4 + 0.3);
      arrow(480, 990, 720, 990, bk, C.amber); if (bk > 0) chip('Buys', 600, 935, { f: FONT.sans(800), size: 42, align: 'center', alpha: E.out3(bk) });
      arrow(720, 1110, 480, 1110, sk, C.cool); if (sk > 0) chip('Sells', 600, 1170, { f: FONT.sans(800), size: 42, align: 'center', alpha: E.out3(sk), bg: C.cool });
      person(860, 1250, 0.72, { shirt: '#2F3A46', face: -1 });
      text('You', 860, 1030, { f: FONT.sans(800), size: 40, color: C.ink, align: 'center', alpha: seg(t, tCompany, tCompany + 0.3) });
      if (t > tFor4 - 0.12) penCircle(860, 1130, 100, 150, E.pen(seg(t, tFor4 - 0.12, tFor4 + 0.4)), C.amber, 6, 14);
    } });
  cue(tCompany - 0.08, 'pop', { gain: 0.18 }); cue(tBuys4 - 0.08, 'tock', { gain: 0.16 }); cue(tSells4 - 0.08, 'tock', { gain: 0.16 });

  // ---------------------------------------------------------------- 4. TRIP (lines 5-6): account, tap buy, the slip rides to the market and meets a seller
  const YOU = 190, BRK = 540, MKT = 880, ROW = 1050, PY = 1190, PATH = [[YOU, PY], [BRK, PY], [MKT, PY]];
  const slipK = (t) => E.inout3(seg(t, tSends - 0.1, tMarket6 + 0.35));
  const backK = (t) => E.inout3(seg(t, tSeller + 0.3, tSeller + 0.95));
  add({ id: 'trip', at: L(5) - 0.05, note: 'cut; header "HOW IT WORKS / Your order\u2019s trip"; three stations: You (phone), Broker (amber-cap driver), Seller under a "Market" sign holding a "1 share" card; cool link + "Account" chip + check on "account"; Buy tapped on "tap buy" prints a slip; the slip rides the dashed path to the broker and on to the market on "sends ... market"; "Matched" + check on "meet a seller"; the share card rides back to You',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('HOW IT WORKS', 'Your order\u2019s trip', 1, { maxW: 600 });
      const press = Math.sin(seg(t, tTap5 - 0.1, tBuy5 + 0.2) * Math.PI);
      phone(YOU - 110, 620, 220, 360, (x0, y0, w) => {
        text('pretend app', x0 + w / 2, y0 + 80, { f: FONT.mono(600), size: 22, color: C.muted, align: 'center' });
        const ak = seg(t, tAccount - 0.1, tAccount + 0.3);
        if (ak > 0) chip('Account', x0 + w / 2, y0 + 150, { f: FONT.sans(800), size: 30, align: 'center', alpha: E.out3(ak), bg: C.cool, pad: 12 });
        appButton('Buy', x0 + w / 2, y0 + 260, w - 40, 80, press, 40);
      });
      person(BRK, ROW, 0.85, { shirt: '#3A3424', cap: true, face: 1 });
      sign(MKT, 560, 'Market', { w: 260, size: 50 });
      person(MKT, ROW, 0.85, { shirt: '#2F3A46', face: -1 });
      const meet = seg(t, tMeet - 0.15, tMeet + 0.2), cardBack = backK(t);
      if (cardBack <= 0) shareCard(MKT - 40, ROW - 130, 0.8, 1, meet);
      [['You', YOU], ['Broker', BRK], ['Seller', MKT]].forEach(([lab, x]) => text(lab, x, ROW + 64, { f: FONT.sans(800), size: 42, color: lab === 'Broker' ? C.amber : C.ink, align: 'center' }));
      const lk = seg(t, tAccount - 0.15, tAccount + 0.35);
      if (lk > 0) { penStroke([[YOU + 125, 720], [BRK - 75, 720]], E.pen(lk), C.cool, 6, 22); check(365, 680, seg(t, tAccount + 0.1, tAccount + 0.45), 40); }
      dashed(PATH, C.faint, 6, seg(t, tTap5 - 0.2, tTap5));
      const pr = E.out3(seg(t, tBuy5 - 0.05, tBuy5 + 0.35));
      if (pr > 0 && meet < 1) {
        const k = slipK(t), [px] = pathAt(PATH, k);
        slip(px, PY - 30 * (1 - pr), 0.62, 'Buy', '1 share', { alpha: pr * (1 - meet), rot: k > 0 && k < 1 ? Math.sin(t * 6) * 0.04 : 0 });
      }
      const oa = rise(t, tOrder6 - 0.1), oFade = 1 - seg(t, tMeet - 0.2, tMeet);
      if (oa.a > 0 && oFade > 0) chip('Your order', 540, 1290 + oa.dy, { f: FONT.sans(800), size: 40, align: 'center', alpha: oa.a * oFade, bg: C.panelEdge, fg: C.ink });
      if (meet > 0) { const ma = rise(t, tMeet - 0.1); chip('Matched', MKT - 60, 1290 + ma.dy, { f: FONT.sans(800), size: 44, align: 'center', alpha: ma.a }); check(MKT + 100, 1280, seg(t, tSeller - 0.05, tSeller + 0.3), 44); }
      if (cardBack > 0) { const cx = lerp(MKT - 40, YOU + 20, cardBack); shareCard(cx, lerp(ROW - 130, PY - 20, Math.sin(cardBack * Math.PI) * 0.0 + cardBack), 0.7, 1, 0); }
    } });
  cue(tAccount - 0.08, 'tock', { gain: 0.16 }); cue(tTap5 - 0.05, 'tock', { gain: 0.18 }); cue(tSends - 0.05, 'slide', { dur: 1.2, gain: 0.1 }); cue(tMeet - 0.05, 'pop', { gain: 0.22 }); cue(tSeller + 0.3, 'slide', { dur: 0.6, gain: 0.08 });

  // ---------------------------------------------------------------- 5. LIMITS (lines 7-8): the broker doesn't pick your stock or set its price; you choose; it can go down
  const { candles: SC } = buildCandles({ start: 20, seed: 83, legs: [{ to: 23.5, n: 7, counter: 0.3 }, { to: 22, n: 3 }, { to: 25.2, n: 6, counter: 0.25 }, { to: 24.4, n: 2 }, { to: 25.6, n: 2 }, { to: 22.2, n: 4, counter: 0 }] });
  const CB = { x: 50, y: 430, w: 980, h: 680 }, sch = makeChart(SC, CB, { decimals: 2 });
  const SV = sch.fit(0, SC.length - 1, 0.12, { right: 1.6 });
  const N = SC.length, FALL = 4;
  add({ id: 'limits', at: L(7) - 0.05, note: 'cut; header "BUT A BROKER / Doesn\u2019t pick or price"; hypothetical candle chart of "Made-up Co."; chips "Pick your stock?" / "Set the price?" each crossed with an amber X on "pick" / "set"; pen circle on the price tag on "price"; "You choose" on "choose"; the last 4 candles form falling on "go down" + "Can still go down"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('BUT A BROKER', 'Doesn\u2019t pick or price', 1, { maxW: 600 });
      const fk = seg(t, tPrice8 - 0.2, tDown + 0.45);
      sch.draw({ view: SV, reveal: N - FALL + 0.001 + FALL * fk });
      text('Made-up Co.', CB.x + 34, CB.y + 100, { f: FONT.sans(800), size: 38, color: C.ink });
      if (t > tPrice7 - 0.1 && t < tChoose - 0.1) penCircle(sch.inner.x + sch.inner.w + 75, sch.Y(SC[N - FALL - 1].c), 92, 46, E.pen(seg(t, tPrice7 - 0.1, tPrice7 + 0.4)), C.amber, 6, 31);
      const cFade = 1 - seg(t, tChoose - 0.35, tChoose - 0.1);
      const pa = rise(t, tPick - 0.15), sa = rise(t, tSet - 0.15);
      if (pa.a > 0 && cFade > 0) { chip('Pick your stock?', 290, 1210 + pa.dy, { f: FONT.sans(800), size: 44, align: 'center', alpha: pa.a * cFade, bg: C.panelEdge, fg: C.ink }); ctx.save(); ctx.globalAlpha = cFade; xMark(290, 1210, seg(t, tPick, tPick + 0.4), 40, 9); ctx.restore(); }
      if (sa.a > 0 && cFade > 0) { chip('Set the price?', 790, 1210 + sa.dy, { f: FONT.sans(800), size: 44, align: 'center', alpha: sa.a * cFade, bg: C.panelEdge, fg: C.ink }); ctx.save(); ctx.globalAlpha = cFade; xMark(790, 1210, seg(t, tSet, tSet + 0.4), 40, 9); ctx.restore(); }
      const ya = rise(t, tChoose - 0.12);
      if (ya.a > 0) chip('You choose', 270, 1210 + ya.dy, { f: FONT.sans(800), size: 50, align: 'center', alpha: ya.a });
      const da = rise(t, tDown - 0.1);
      if (da.a > 0) chip('Can still go down', 760, 1210 + da.dy, { f: FONT.sans(800), size: 44, align: 'center', alpha: da.a, bg: C.panelEdge, fg: C.ink });
    } });
  cue(tPick - 0.05, 'tock', { gain: 0.16 }); cue(tSet - 0.05, 'tock', { gain: 0.16 }); cue(tChoose - 0.08, 'pop', { gain: 0.2 }); cue(tDown - 0.1, 'thud', { gain: 0.24 });

  // ---------------------------------------------------------------- 6. QUESTION (line 9): who really goes into the market?
  add({ id: 'question', at: L(9) - 0.05, trans: 'fade', note: 'fade; teacher steps forward (centred); below: phone taps "Buy" on "tap buy", a dark silhouette in an amber cap carries the slip toward the "Stock market" sign; big "?" on "who", pen circle on the silhouette on "really goes"',
    draw(lt, d, t) {
      fillAll(C.desk);
      ctx.fillStyle = FLOORC; ctx.fillRect(0, 1290, 1080, 70);
      const press = Math.sin(seg(t, tTap9 - 0.1, tTap9 + 0.3) * Math.PI);
      phone(70, 900, 200, 340, (x0, y0, w) => { text('pretend app', x0 + w / 2, y0 + 90, { f: FONT.mono(600), size: 20, color: C.muted, align: 'center' }); appButton('Buy', x0 + w / 2, y0 + 240, w - 36, 76, press, 38); });
      sign(880, 1030, 'Stock market', { w: 320, size: 46 });
      const wk = E.inout3(seg(t, tTap9 + 0.1, tMarket9 + 0.3)), sx = lerp(400, 570, wk);
      if (t > tTap9 + 0.05) {
        const a = seg(t, tTap9 + 0.05, tTap9 + 0.3);
        person(sx, 1290, 0.95, { cap: true, dark: true, walk: t * 10, moving: wk > 0 && wk < 1, alpha: a });
        slip(sx - 85, 1165, 0.55, 'Buy', '1 share', { alpha: a });
      }
      const qa = rise(t, tWho - 0.1, 0.3);
      if (qa.a > 0) text('?', sx, 960 - qa.dy, { f: FONT.serif(900, true), size: 140, color: C.amber, align: 'center', alpha: qa.a });
      if (t > tReally - 0.1) penCircle(sx, 1150, 120, 190, E.pen(seg(t, tReally - 0.1, tReally + 0.45)), C.amber, 6, 19);
    } });
  cue(tTap9 - 0.05, 'tock', { gain: 0.18 }); cue(tWho - 0.05, 'pop', { gain: 0.22 });

  // ---------------------------------------------------------------- presenter: enters after the hook, glances at the scene, steps forward for the question
  const bubble = [
    { t: L(1) + 0.1, ...BUB, enter: true },
    { t: L(2) + 0.3, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(4) + 0.2, ...BUB, look: 'cam', dur: 0.3 },
    { t: L(7) + 0.3, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(8) + 0.2, ...BUB, look: 'cam', dur: 0.3 },
    { t: L(9) + 0.8, ...BUB_CENTER, dur: 0.8 },
  ];
  return { shots, cues, bubble };
}
