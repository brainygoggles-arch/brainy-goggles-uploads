// tt-0018 "Two stocks, both $50. Why was one a wild ride?": volatility = how much a price swings up and down.
// Main device: two roller coasters with the same start and finish height; the coaster track IS the price line, and later becomes the candles.
// Follow-cam rides, a hand that holds up one or two fingers, a fog bank where the track (and the chart) stops, and a sliding "day" cursor.
// Not reused from recent Shorts: jugs, price signs, balance scale, shutter, thought cloud, stairs/headlamp trail, order notes, timer bar.
// Green/red = price direction only (candles, up/down arrows). All prices are hypothetical.
import { ctx, C, FONT, W, H, clamp, lerp, seg, E, rr, text, chip, penStroke, penCircle, rise, measure, rnd, TAU } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { makeChart } from './core/chart.js';
import { BOX, BUB, BUB_CENTER, header, hookHeadline, stamp, takeaway } from './core/scene.js';

const box = (x, y, w, h, r, col, edge, lw = 3) => { rr(x, y, w, h, r); if (col) { ctx.fillStyle = col; ctx.fill(); } if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); } };
const line = (pts, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
const disc = (x, y, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
const scene = (x, y, s, fn, a = 1, rot = 0) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); fn(); ctx.restore(); };
const ONE = C.cool, TWO = '#D9B98A', STEEL = '#30373F', GROUND = '#15191D', HILL = '#171B20', SKIN = '#C08D6E', SKIND = '#A97A5F', PAPER = '#E9E1CF';

// ---------------------------------------------------------------- the two rides: height -1..1 along the year (1 = $20 above or below $50)
const curve = (p) => (u) => { u = clamp(u); let i = 0; while (i < p.length - 2 && u > p[i + 1][0]) i++; const [a, ha] = p[i], [b, hb] = p[i + 1]; return lerp(ha, hb, (1 - Math.cos(Math.PI * clamp((u - a) / (b - a)))) / 2); };
const CALM = curve([[0, 0], [0.15, 0.09], [0.32, -0.06], [0.5, 0.1], [0.68, -0.07], [0.85, 0.06], [1, 0]]);
const WILD = curve([[0, 0], [0.04, 0], [0.26, 1], [0.41, -0.2], [0.51, 0.35], [0.69, -1], [0.95, 0], [1, 0]]);
const UP = 0.26, LOW = 0.69;
const price = (f, u) => 50 + 20 * f(u);

// ---------------------------------------------------------------- roller coaster: track + supports, and a train that follows it
const mkTrack = (f, x0, x1, y0, amp) => ({ X: (u) => lerp(x0, x1, u), Y: (u) => y0 - amp * f(u), x0, x1 });
function track(tr, col, ground, { s = 1, a = 1, posts = true, u0 = 0, u1 = 1, step = 58 } = {}) {
  ctx.save(); ctx.globalAlpha *= a;
  const len = Math.abs(tr.X(u1) - tr.X(u0)), n = Math.max(20, Math.round(len / 7)), pt = (k) => { const u = lerp(u0, u1, k / n); return [tr.X(u), tr.Y(u)]; };
  if (posts) {
    const m = Math.max(2, Math.round(len / (step * s))); let prev = null;
    for (let i = 0; i <= m; i++) {
      const u = lerp(u0, u1, i / m), x = tr.X(u), y = tr.Y(u) + 6 * s;
      line([[x, y], [x, ground]], STEEL, 6 * s);
      if (prev) { const lo = Math.max(prev[1], y); for (let yy = ground; yy > lo + 60 * s; yy -= 90 * s) line([[prev[0], yy], [x, Math.max(lo, yy - 90 * s)]], '#252B32', 4 * s); }
      prev = [x, y];
    }
  }
  const top = [], bot = [];
  for (let k = 0; k <= n; k++) {
    const p = pt(k), q = pt(Math.min(n, k + 1)), o = pt(Math.max(0, k - 1)), dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    top.push([p[0], p[1]]); bot.push([p[0] + nx * 15 * s, p[1] + ny * 15 * s]);
    if (k % 4 === 0) line([top[k], bot[k]], col, 4 * s);
  }
  line(bot, col, 5 * s); line(top, col, 8 * s); ctx.restore();
}
function rider(mood, t, hair, shirt) {        // origin = seat; faces right
  const w = mood === 'wild', d = mood === 'dizzy', bob = w ? Math.sin(t * 26) * 2 : Math.sin(t * 2.4) * 1.5;
  box(-17, -42, 34, 46, 12, shirt);
  if (w) { line([[-12, -34], [-30, -66 + bob], [-40, -100 + bob]], shirt, 11); line([[12, -34], [24, -68 - bob], [16, -104 - bob]], shirt, 11); disc(-41, -106 + bob, 8, SKIN); disc(16, -110 - bob, 8, SKIN); }
  scene(0, -62 + bob, 1, () => {
    if (w) { ctx.fillStyle = hair; ctx.beginPath(); ctx.moveTo(4, -24); ctx.quadraticCurveTo(-30, -30, -52, -18 + Math.sin(t * 22) * 5); ctx.quadraticCurveTo(-34, -10, -46, 0 + Math.sin(t * 19) * 5); ctx.lineTo(-14, 6); ctx.closePath(); ctx.fill(); }
    disc(0, 0, 23, SKIN);
    ctx.fillStyle = hair; ctx.beginPath(); ctx.arc(0, -3, 24, Math.PI * 0.95, Math.PI * 1.93); ctx.closePath(); ctx.fill();
    if (!w) disc(-20, -10, 9, hair);
    if (d) { [[4, -1], [17, -1]].forEach(([x, y]) => { line([[x - 4, y - 4], [x + 4, y + 4]], '#2A1C14', 3); line([[x + 4, y - 4], [x - 4, y + 4]], '#2A1C14', 3); }); }
    else if (w) { disc(6, -2, 6, '#F1EBE2'); disc(17, -2, 6, '#F1EBE2'); disc(8, -2, 3, '#2A1C14'); disc(19, -2, 3, '#2A1C14'); }
    else { line([[2, -1], [6, 1], [10, -1]], '#2A1C14', 2.6); line([[15, -1], [18, 1], [21, -1]], '#2A1C14', 2.6); }
    if (w) { ctx.fillStyle = '#5B2A24'; ctx.beginPath(); ctx.ellipse(12, 12, 6, 7, 0, 0, TAU); ctx.fill(); }
    else if (d) line([[5, 12], [9, 9], [13, 13], [17, 10]], '#5B2A24', 3);
    else { ctx.strokeStyle = '#5B2A24'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(11, 6, 7, 0.3, 2.6); ctx.stroke(); }
  });
  if (mood === 'calm') { line([[8, -30], [30, -26], [36, -36]], shirt, 10); disc(37, -40, 7, SKIN); box(31, -62, 15, 22, 3, PAPER); line([[40, -62], [44, -74], [34, -76]], C.amber, 3); }
  if (d) for (let i = 0; i < 3; i++) { const an = t * 5 + i * 2.1; text('✦', Math.cos(an) * 34, -98 + Math.sin(an) * 9, { f: FONT.sans(800), size: 20, color: C.amber, align: 'center' }); }
}
const HAIR = ['#17130F', '#6B3F22', '#3A2A20'], SHIRT = ['#5F6F82', '#8A6F55', '#6D6480'];
/** the train on a track: head at u; cars spaced by px along x */
function train(tr, u, s, mood, t, col, { n = 3 } = {}) {
  const span = tr.X(1) - tr.X(0);
  for (let c = n - 1; c >= 0; c--) {
    const uu = u - (c * 78 * s) / span, e = 14 * s / span, x = tr.X(uu), y = tr.Y(uu), ang = Math.atan2(tr.Y(uu + e) - tr.Y(uu - e), tr.X(uu + e) - tr.X(uu - e));
    if (c < n - 1) { const vb = uu - 39 * s / span; line([[tr.X(vb) - 6 * s, tr.Y(vb) - 20 * s], [x, y - 20 * s]], '#4A5058', 6 * s); }
    scene(x, y, s, () => {
      scene(-2, -30, 1, () => rider(mood, t + c * 0.4, HAIR[c % 3], SHIRT[c % 3]));
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-36, -44); ctx.lineTo(-34, -12); ctx.lineTo(34, -12); ctx.quadraticCurveTo(c ? 36 : 50, -26, c ? 34 : 28, -40); ctx.quadraticCurveTo(0, -26, -36, -44); ctx.closePath(); ctx.fill();
      box(-34, -20, 68, 8, 3, 'rgba(0,0,0,0.25)'); disc(-20, -8, 8, '#0F1113'); disc(20, -8, 8, '#0F1113'); disc(-20, -8, 3.5, C.muted); disc(20, -8, 3.5, C.muted);
    }, 1, ang);
  }
}
// ---------------------------------------------------------------- the park at night
function wheel(x, y, r, t, gy) {
  line([[x, y], [x - r * 0.45, gy]], '#1E2329', 10); line([[x, y], [x + r * 0.45, gy]], '#1E2329', 10);
  ctx.strokeStyle = '#1E2329'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  for (let i = 0; i < 10; i++) { const a = t * 0.25 + (i / 10) * TAU, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r; line([[x, y], [X, Y]], '#1B2025', 4); box(X - 13, Y - 4, 26, 24, 7, '#262C33'); disc(X, Y - 6, 4, i % 2 ? '#5E5236' : '#3E4C5E'); }
}
function stars(t, y1 = 900, dx = 0) { for (let i = 0; i < 46; i++) { const x = ((rnd(i) * 1300 - dx) % 1180 + 1180) % 1180 - 50, y = 200 + rnd(i + 50) * (y1 - 200); ctx.globalAlpha = 0.25 + 0.25 * Math.sin(t * 1.6 + i); disc(x, y, 1.6 + rnd(i + 9) * 1.6, C.ink); } ctx.globalAlpha = 1; }

/** flag with a price at a station */
function flag(x, y, str, k, { side = 1, h = 120 } = {}) {
  if (k <= 0) return; const e = E.out3(clamp(k));
  line([[x, y], [x, y - h * e]], C.muted, 6); disc(x, y - h * e, 7, C.muted);
  if (e > 0.3) chip(str, x, y - h * e + 30, { size: 40, align: side > 0 ? 'left' : 'right', bg: C.ink, alpha: seg(e, 0.3, 0.9), pad: 14 });
}
// ---------------------------------------------------------------- a hand holding up n fingers
function hand(x, y, n, s, k, wig = 0, ext = 1) {
  if (k <= 0) return;
  scene(x, y + (1 - E.out3(clamp(k))) * 420, s, () => {
    ctx.rotate(wig);
    box(-74, 150, 148, 330, 26, '#262B32'); box(-84, 140, 168, 52, 20, '#323942'); line([[-60, 166], [60, 166]], C.amber, 4);
    box(-52, 90, 104, 80, 24, SKIND);
    const fin = (fx, up, len, rot) => scene(fx, -10, 1, () => { if (up && ext > 0.12) { len *= ext; box(-21, -len, 42, len + 40, 21, SKIN); if (ext > 0.6) box(-12, -len + 8, 24, 30, 12, '#D9AE92'); if (ext > 0.6) line([[-9, -len * 0.45], [9, -len * 0.45]], SKIND, 3); } else { box(-20, -26, 40, 66, 19, SKIN, SKIND, 3); } }, 1, rot);
    box(-82, -14, 164, 142, 46, SKIN);
    fin(-54, true, 168, n === 2 ? -0.16 : -0.04); fin(-12, n === 2, 182, 0.08); fin(28, false, 0, 0.02); fin(62, false, 0, 0.06);
    ctx.save(); ctx.rotate(0.42); box(-46, 28, 118, 42, 21, '#CB987A', SKIND, 3); ctx.restore();
  });
}
// ---------------------------------------------------------------- hypothetical candles that follow the two rides (same scale)
function candlesFrom(f, n, noise, wick, lo, hi, seed) {
  const out = []; let o = 50;
  for (let i = 0; i < n; i++) {
    const c = i === n - 1 ? 50 : clamp(price(f, (i + 1) / n) + (rnd(seed + i * 3.7) - 0.5) * 2 * noise, lo + 0.2, hi - 0.2);
    const h = Math.min(hi, Math.max(o, c) + wick * (0.2 + rnd(seed + i * 5.1))), l = Math.max(lo, Math.min(o, c) - wick * (0.2 + rnd(seed + i * 7.3)));
    out.push({ i, o, h: Math.max(h, o, c), l: Math.min(l, o, c), c, v: 1 }); o = c;
  }
  return out;
}
const N = 30;
const CC = candlesFrom(CALM, N, 0.45, 0.55, 48, 52, 3), CW = candlesFrom(WILD, N, 1.3, 1.7, 30, 70, 11);

/** vertical double arrow between two y's */
function span(x, y0, y1, k, col = C.amber, w = 7) {
  if (k <= 0) return; if (Math.abs(y1 - y0) < 60) w = 4; const e = E.pen(clamp(k)), m = (y0 + y1) / 2, a = lerp(m, y0, e), b = lerp(m, y1, e), h = Math.min(18, Math.abs(b - a) * 0.28);
  line([[x, a], [x, b]], col, w); line([[x - h, a + h], [x, a], [x + h, a + h]], col, w); line([[x - h, b - h], [x, b], [x + h, b - h]], col, w);
}
function arrow(x, y0, y1, k, col) { if (k <= 0) return; const y = lerp(y0, y1, E.pen(clamp(k))), d = Math.sign(y1 - y0); line([[x, y0], [x, y]], col, 12); line([[x - 24, y - d * 26], [x, y], [x + 24, y - d * 26]], col, 12); }

export function buildShots() {
  const shots = [], cues = [], add = (s) => shots.push(s), cue = (t, type, o = {}) => cues.push({ t, type, ...o });

  // ---------------------------------------------------------------- 0 · hook: two coasters, same start height, same finish height
  const X0 = 150, X1 = 930;
  const H1 = mkTrack(CALM, X0, X1, 640, 175), H2 = mkTrack(WILD, X0, X1, 1060, 175), G1 = 760, G2 = 1300;
  const tFifty = Wd('fifty', 0), tDol = Wd('dollars', 0), tWhy = Wd('why', 0), tBump = Wd('bumpy', 0), t1 = L(1);
  const rides = (t, u, mood2) => {
    stars(t, 1000); wheel(820, 560, 150, t, G1);
    ctx.fillStyle = GROUND; ctx.fillRect(0, G1, W, 14); ctx.fillRect(0, G2, W, 40);
    track(H1, ONE, G1); track(H2, TWO, G2);
    text('Stock 1', 70, 530, { f: FONT.sans(800), size: 44, color: ONE }); text('Stock 2', 70, 824, { f: FONT.sans(800), size: 44, color: TWO });
    train(H1, u, 0.72, 'calm', t, ONE); train(H2, u, 0.72, mood2, t, TWO);
  };
  add({ id: 'hook', at: 0, note: 'both trains already rolling in frame 0; reach the finish on "fifty"; $50 flags; pen traces the bumpy track on "Why... bumpy"', draw: (lt, d, t) => {
    hookHeadline('Both ended at $50.', 'Why was one so bumpy?', { y: 262, size: 92 });
    const u = lerp(0.17, 1, E.linear(seg(t, 0, tFifty + 0.1)));
    rides(t, u, u >= 1 ? 'dizzy' : 'wild');
    const k = seg(t, tFifty - 0.1, tFifty + 0.25);
    flag(1000, 655, '$50', k, { side: -1, h: 192 }); flag(1000, 1075, '$50', k, { side: -1, h: 192 });
    const p = E.pen(seg(t, tWhy - 0.05, tBump + 0.25));
    if (p > 0) { const pts = []; for (let i = 0; i <= 90; i++) pts.push([H2.X(i / 90), H2.Y(i / 90) - 4]); penStroke(pts, p, C.amber, 13, 4); }
  } });
  cue(tFifty, 'tock', { gain: 0.25 }); cue(tWhy, 'slide', { dur: 0.9, gain: 0.14 });

  // ---------------------------------------------------------------- 1 · pick a ride: one finger or two
  const tOne1 = Wd('one', 1), tTwo1 = Wd('two', 1), t2 = L(2);
  add({ id: 'pick', at: t1, note: 'two hands pop up: one finger on "one", two fingers on "two"; mini tracks under them', draw: (lt, d, t) => {
    header('YOUR TURN', 'Pick your ride', seg(t, t1, t1 + 0.3));
    [[70, 1, tOne1, CALM, ONE], [550, 2, tTwo1, WILD, TWO]].forEach(([x, n, tn, f, col]) => {
      const on = E.out3(seg(t, tn - 0.15, tn + 0.15));
      box(x, 450, 450, 860, 30, C.panel, on > 0.5 ? col : C.panelEdge, on > 0.5 ? 5 : 2);
      text(String(n), x + 34, 530, { f: FONT.serif(900), size: 84, color: col });
      ctx.save(); rr(x + 4, 454, 442, 580, 28); ctx.clip();
      hand(x + 225, 770, n, 1.12, seg(t, t1 + 0.02, t1 + 0.4), Math.sin((t - tn) * 5) * 0.05 * on, E.out3(seg(t, tn - 0.15, tn + 0.12))); ctx.restore();
      line([[x + 30, 1036], [x + 420, 1036]], C.panelEdge, 4);
      const tr = mkTrack(f, x + 50, x + 400, 1160, 80); track(tr, col, 1280, { s: 0.6, step: 60 });
      const u = ((t - t1) * 0.42 + 0.35) % 1.0; train(tr, clamp(u, 0.3, 1), 0.42, n === 1 ? 'calm' : 'wild', t, col, { n: 2 });
    });
  } });
  cue(tOne1 - 0.1, 'pop', { gain: 0.18 }); cue(tTwo1 - 0.1, 'pop', { gain: 0.18 });

  const WIN = { x: 50, y: 410, w: 980, h: 920 };                          // the follow-cam looks through a window, so nothing runs under the header
  const windowed = (fn) => { ctx.save(); rr(WIN.x, WIN.y, WIN.w, WIN.h, 28); ctx.clip(); ctx.fillStyle = '#121519'; ctx.fillRect(WIN.x, WIN.y, WIN.w, WIN.h); fn(); ctx.restore(); box(WIN.x, WIN.y, WIN.w, WIN.h, 28, null, C.panelEdge, 3); };
  // ---------------------------------------------------------------- 2 · ride one, follow-cam: nice and flat
  const tFlat = Wd('flat', 2), tNice = Wd('nice', 2), t3 = L(3);
  add({ id: 'ride1', at: t2, note: 'camera rides along ride one: a calm rider sips juice; pen line on "nice and flat"', draw: (lt, d, t) => {
    const cam = (t - t2) * 330; header('RIDE ONE', 'Easy does it', seg(t, t2, t2 + 0.3)); windowed(() => { stars(t, 1000, cam * 0.05); wheel(900 - cam * 0.16, 800, 250, t, 1180);
    ctx.fillStyle = HILL; ctx.beginPath(); ctx.moveTo(-20, 1200); for (let x = -20; x <= W + 20; x += 20) ctx.lineTo(x, 1130 - 40 * Math.sin((x + cam * 0.4) / 170) - 18 * Math.sin((x + cam * 0.4) / 61)); ctx.lineTo(W + 20, 1340); ctx.lineTo(-20, 1340); ctx.fill();
    ctx.fillStyle = GROUND; ctx.fillRect(0, 1240, W, 100);
    const wy = (x) => 960 - 13 * Math.sin((x + cam) / 210), off = cam % 96;
    const tr = { X: (u) => lerp(-140 - off, W + 140 - off, u), Y: (u) => wy(lerp(-140 - off, W + 140 - off, u)) };
    track(tr, ONE, 1250, { s: 1.6, step: 80 });
    train(tr, (700 + 140 + off) / (W + 280), 2.05, 'calm', t, ONE);
    const k = seg(t, tNice - 0.1, tFlat + 0.15);
    if (k > 0) { penStroke([[110, 640], [960, 640]], E.pen(k), C.amber, 9, 6); const r = rise(t, tFlat - 0.12); if (r.a > 0) chip('Nice and flat', 540, 560 - r.dy, { f: FONT.sans(800), size: 52, align: 'center', alpha: r.a }); }
    }); } });
  cue(tNice, 'slide', { dur: 0.6, gain: 0.12 });

  // ---------------------------------------------------------------- 3 · ride two, follow-cam: climbs, drops, climbs again
  const tClimb = Wd('climbs', 3), tDrop = Wd('drops', 3), tAnd3 = Wd('and', 3), tAgain = Wd('again', 3), t4 = L(4);
  const BIG = [[-900, -0.4], [120, -0.55], [1100, 1], [1880, -0.95], [3050, 1], [4200, 0.2]], bigY = (X) => { let i = 0; while (i < BIG.length - 2 && X > BIG[i + 1][0]) i++; const [a, ha] = BIG[i], [b, hb] = BIG[i + 1]; return -330 * lerp(ha, hb, (1 - Math.cos(Math.PI * clamp((X - a) / (b - a)))) / 2); };
  const KEY = [[t3 - 0.05, 330], [tDrop - 0.12, 1080], [tAnd3 + 0.2, 1850], [t4 + 0.1, 2960]];
  const carX = (t) => { let i = 0; while (i < KEY.length - 2 && t > KEY[i + 1][0]) i++; const [a, xa] = KEY[i], [b, xb] = KEY[i + 1], k = clamp((t - a) / (b - a)); return lerp(xa, xb, i === 1 ? E.pen(k) * 0.6 + k * 0.4 : k); };
  const smoothX = (t) => (carX(t - 0.06) + carX(t) + carX(t + 0.06)) / 3;
  add({ id: 'ride2', at: t3, note: 'camera follows ride two: peak just before "drops", dive on "drops", up again on "climbs again"', draw: (lt, d, t) => {
    const X = smoothX(t), cy = bigY(X), camY = cy * 0.72, sx = (wx) => wx - X + 560, sy = (wy) => wy - camY + 940;
    header('RIDE TWO', 'Hold on tight', seg(t, t3, t3 + 0.3)); windowed(() => {
    stars(t, 1300, X * 0.06); scene(0, -camY * 0.25, 1, () => wheel(960 - X * 0.17, 900, 230, t, 1700));
    const tr = { X: (u) => sx(X - 900 + u * 1800), Y: (u) => sy(bigY(X - 900 + u * 1800)) };
    ctx.fillStyle = GROUND; ctx.fillRect(0, Math.min(1360, sy(560)), W, 900);
    const m = 15, base = Math.floor((X - 900) / 120) * 120;                                       // posts pinned to the world, not the camera
    for (let i = 0; i <= m; i++) { const wx = base + i * 120, y = sy(bigY(wx)), y2 = sy(bigY(wx + 120)); line([[sx(wx), y], [sx(wx), 1400]], STEEL, 10); for (let q = Math.max(y, y2) + 40, z = 0; q < 1400; q += 170, z++) line([[sx(z % 2 ? wx : wx + 120), q], [sx(z % 2 ? wx + 120 : wx), q + 170]], '#20262C', 6); }
    track(tr, TWO, 1400, { s: 1.5, posts: false });
    const fall = seg(t, tDrop - 0.1, tDrop + 0.1) * (1 - seg(t, tAnd3 + 0.1, tAnd3 + 0.3));
    if (fall > 0) for (let i = 0; i < 12; i++) { const px = 120 + rnd(i) * 760, py = 480 + ((rnd(i + 20) * 820 - t * 1500) % 820 + 820) % 820; line([[px, py], [px - 30, py - 110]], `rgba(236,230,217,${0.22 * fall})`, 5); }
    train(tr, 0.5, 1.5, 'wild', t, TWO);
    }); } });
  cue(tDrop - 0.05, 'slide', { dur: 0.7, gain: 0.26 });

  // ---------------------------------------------------------------- 4 · both rides laid over each other: same start, same finish, very different ride
  const tStart = Wd('start', 4), tFin = Wd('finish', 4), tVery = Wd('very', 4), tDiff = Wd('different', 4), t5 = L(5);
  const S1 = mkTrack(CALM, 130, 950, 860, 300), S2 = mkTrack(WILD, 130, 950, 860, 300);
  add({ id: 'overlay', at: t4, note: 'the two tracks on top of each other; pen circles on "start" and "finish"; the space between them fills on "very different"', draw: (lt, d, t) => {
    stars(t, 1200); ctx.fillStyle = GROUND; ctx.fillRect(0, 1270, W, 60);
    header('SIDE BY SIDE', 'Same park, two rides', seg(t, t4, t4 + 0.3));
    const fk = E.cam(seg(t, tVery - 0.1, tDiff + 0.45));
    if (fk > 0) { ctx.fillStyle = 'rgba(242,181,68,0.20)'; ctx.beginPath(); const m = 120, kk = Math.round(m * fk); for (let i = 0; i <= kk; i++) ctx.lineTo(S2.X(i / m), S2.Y(i / m)); for (let i = kk; i >= 0; i--) ctx.lineTo(S1.X(i / m), S1.Y(i / m)); ctx.fill(); }
    track(S2, TWO, 1280, { step: 82 }); track(S1, ONE, 1280, { posts: false });
    const u = lerp(0.12, 1, seg(t, t4, t5 - 0.3)); train(S2, u, 0.62, u >= 1 ? 'dizzy' : 'wild', t, TWO, { n: 2 }); train(S1, Math.max(0.12, u - 0.12), 0.62, 'calm', t, ONE, { n: 2 });
    penCircle(130, 862, 62, 62, E.pen(seg(t, tStart - 0.25, tStart + 0.2)), C.amber, 8, 3); penCircle(950, 862, 62, 62, E.pen(seg(t, tFin - 0.25, tFin + 0.2)), C.amber, 8, 8);
    const a = rise(t, tStart - 0.12), b = rise(t, tFin - 0.12);
    if (a.a > 0) chip('Start: $50', 70, 1000 - a.dy, { f: FONT.sans(800), size: 44, alpha: a.a }); if (b.a > 0) chip('Finish: $50', 1010, 720 - b.dy, { f: FONT.sans(800), size: 44, align: 'right', alpha: b.a });
  } });
  cue(tStart, 'tock', { gain: 0.2 }); cue(tFin, 'tock', { gain: 0.2 });

  // ---------------------------------------------------------------- 5-6 · on a chart: the tracks turn into candles; volatility; low / high
  const tChart = Wd('chart', 5), tHow = Wd('how', 5), tSw5 = Wd('swings', 5), tVol = Wd('volatility', 5);
  const t6 = L(6), tLow = Wd('low', 6), tBig6 = Wd('big', 6), tHigh = Wd('high', 6), t7 = L(7);
  const B1 = { x: 50, y: 430, w: 980, h: 400 }, B2 = { x: 50, y: 850, w: 980, h: 480 };
  const c1 = makeChart(CC, B1), c2 = makeChart(CW, B2);
  const scale = B2.h - 80, v2 = { i0: -0.8, i1: N + 3.2, lo: 24, hi: 80 }, r1 = 56 * (B1.h - 80) / scale, v1 = { i0: -0.8, i1: N + 3.2, lo: 50 - r1 / 2, hi: 50 + r1 / 2 };   // same dollars per pixel in both panels
  const ghost = (ch, f, col, a) => { if (a <= 0) return; const pts = []; for (let i = 0; i <= 90; i++) pts.push([ch.X((i / 90) * (N - 1)), ch.Y(price(f, i / 90))]); ctx.save(); ctx.globalAlpha *= a; line(pts, col, 9); for (let i = 0; i <= 90; i += 3) line([[pts[i][0], pts[i][1]], [pts[i][0], pts[i][1] + 14]], col, 4); ctx.restore(); };
  const chartScene = (t) => {
    ctx.fillStyle = C.desk; ctx.fillRect(0, 0, W, H);
    const rev = N * seg(t, tChart - 0.05, tHow + 0.55), g = 1 - seg(t, tHow, tHow + 0.6);
    const fCalm = t >= t6 && t < tBig6 - 0.05 ? 1 : 0, fWild = t >= tBig6 - 0.05 ? 1 : 0;
    header(t < t6 ? 'ON A CHART' : 'SMALL OR BIG?', t < t6 ? 'The ride as a chart' : 'Measure the swings', seg(t, t < t6 ? t5 : t6, (t < t6 ? t5 : t6) + 0.3));
    c1.draw({ view: v1, reveal: rev }); ghost(c1, CALM, ONE, g); c2.draw({ view: v2, reveal: rev }); ghost(c2, WILD, TWO, g);
    text('Stock 1', B1.x + 34, B1.y + B1.h - 34, { f: FONT.sans(800), size: 44, color: ONE }); text('Stock 2', B2.x + 34, B2.y + B2.h - 30, { f: FONT.sans(800), size: 44, color: TWO });
    if (t < t6) {
      const k = seg(t, tSw5 - 0.25, tSw5 + 0.25); span(c1.X(N + 1), c1.Y(52), c1.Y(48), k); span(c2.X(N + 1), c2.Y(70), c2.Y(30), k);
      stamp('Volatility', tVol - 0.05, t, { x: 646, y: 850, size: 84 });
    } else {
      const k1 = seg(t, t6 - 0.05, t6 + 0.4), k2 = seg(t, tBig6 - 0.1, tBig6 + 0.4);
      c1.zone(48, 52, -0.6, N + 0.3, k1); if (k2 > 0) c2.zone(30, 70, -0.6, N + 0.3, k2);
      span(c1.X(N + 1), c1.Y(52), c1.Y(48), 1); span(c2.X(N + 1), c2.Y(70), c2.Y(30), 1);
      const a = rise(t, tLow - 0.12), b = rise(t, tHigh - 0.12);
      if (a.a > 0) chip('Low volatility', 800, B1.y + 84 - a.dy, { f: FONT.sans(800), size: 50, align: 'right', alpha: a.a });
      if (b.a > 0) chip('High volatility', 800, c2.Y(70) + 40 - b.dy, { f: FONT.sans(800), size: 50, align: 'right', alpha: b.a });
      ctx.save(); ctx.fillStyle = `rgba(15,17,19,${0.6 * fCalm * seg(t, t6, t6 + 0.25)})`; rr(B2.x, B2.y, B2.w, B2.h, 28); ctx.fill(); ctx.fillStyle = `rgba(15,17,19,${0.5 * fWild * seg(t, tBig6 - 0.05, tBig6 + 0.2)})`; rr(B1.x, B1.y, B1.w, B1.h, 28); ctx.fill(); ctx.restore();
    }
  };
  add({ id: 'chart', at: t5, trans: 'wipe', note: 'wipe: the two tracks sit on two charts and turn into candles; swing arrows on "swings"; stamp on "volatility"', draw: (lt, d, t) => chartScene(t) });
  add({ id: 'lowhigh', at: t6, note: 'carry: small band + "Low volatility"; big band + "High volatility"', draw: (lt, d, t) => chartScene(t) });
  cue(tVol, 'thud', { gain: 0.3 }); cue(tLow, 'pop', { gain: 0.16 }); cue(tHigh, 'pop', { gain: 0.16 });

  // ---------------------------------------------------------------- 7 · both ways; the track runs into fog
  const tBoth = Wd('both', 7), tWays = Wd('ways', 7), tDont = Wd("don't", 7), tNext = Wd('next', 7), t8 = L(8);
  const c3 = makeChart(CW, BOX), vA = { i0: -0.8, i1: N + 1.5, lo: 22, hi: 80 }, vB = { i0: 12, i1: N + 13, lo: 22, hi: 80 };
  add({ id: 'fog', at: t7, note: 'one big chart: up arrow and down arrow from the $50 line on "both ways"; camera slides right, the track runs into fog on "what\'s next"', draw: (lt, d, t) => {
    header('CAREFUL', 'Up and down', seg(t, t7, t7 + 0.3));
    const k = E.cam(seg(t, tWays + 0.25, tNext - 0.05));
    c3.draw({ view: c3.mix(vA, vB, k), reveal: N, priceTag: false });
    c3.level(50, seg(t, t7 + 0.02, t7 + 0.5), {});
    const xu = c3.X(UP * N - 0.5), xd = c3.X(LOW * N - 0.5), ka = seg(t, tBoth - 0.25, tBoth + 0.1), kb = seg(t, tBoth + 0.05, tWays + 0.1);
    const fo = 1 - seg(k, 0.12, 0.4); ctx.save(); c3.clip(); ctx.save(); ctx.globalAlpha = fo; arrow(xu, c3.Y(50) - 10, c3.Y(68), ka, C.ink); ctx.restore(); arrow(xd, c3.Y(50) + 10, c3.Y(32), kb, C.ink);
    text('+$20', xu, c3.Y(70) - 26, { f: FONT.mono(700), size: 52, color: C.bull, align: 'center', alpha: fo * E.out3(seg(ka, 0.6, 1)) }); text('−$20', xd, c3.Y(30) + 60, { f: FONT.mono(700), size: 52, color: C.bear, align: 'center', alpha: E.out3(seg(kb, 0.6, 1)) });
    ctx.restore();
    if (k > 0.02) {
      ctx.save(); rr(BOX.x, BOX.y, BOX.w, BOX.h, 28); ctx.clip(); ctx.globalAlpha = seg(k, 0.05, 0.4);
      const tr = { X: (u) => c3.X(N - 0.6 + u * 16), Y: () => c3.Y(50) }; track(tr, TWO, BOX.y + BOX.h, { step: 74 });
      train(tr, 0.19 + 0.09 * seg(t, tDont, tNext), 0.95, 'calm', t, TWO, { n: 1 });
      const f0 = c3.X(N + 8.6); ctx.globalAlpha = 1;
      for (let i = 0; i < 26; i++) disc(f0 + 60 + rnd(i) * 460 + Math.sin(t * 0.7 + i) * 14, BOX.y + rnd(i + 40) * BOX.h, 100 + rnd(i + 80) * 80, '#262C33');
      for (let i = 0; i < 11; i++) disc(f0 + 40 + rnd(i + 5) * 60 + Math.sin(t * 0.9 + i * 1.7) * 18, BOX.y + 10 + i * 88, 74 + rnd(i + 60) * 34, '#2F363E');
      box(f0 + 90, BOX.y, 700, BOX.h, 0, '#2F363E');
      text('?', Math.max(850, Math.min(900, f0 + 190)), 900, { f: FONT.serif(900, true), size: 260, color: C.amber, align: 'center', alpha: E.out3(seg(t, tNext - 0.3, tNext)) });
      ctx.restore();
    }
  } });
  cue(tBoth - 0.1, 'tock', { gain: 0.18 }); cue(tWays, 'tock', { gain: 0.18 }); cue(tNext - 0.1, 'pop', { gain: 0.16 });

  // ---------------------------------------------------------------- 8 · the day you get off: a day cursor slides over both rides
  const tBump8 = Wd('bumpy', 8), tDay = Wd('day', 8), tOff = Wd('off', 8), tMat = Wd('matters', 8), t9 = L(9);
  const R1 = mkTrack(CALM, 110, 960, 900, 270), R2 = mkTrack(WILD, 110, 960, 900, 270);
  add({ id: 'getoff', at: t8, note: 'both rides on one hypothetical price picture; a day line stops at the top ($70 vs $50), then at the bottom ($30 vs $49); "Get off = sell"', draw: (lt, d, t) => {
    header('WHEN DO YOU GET OFF?', 'Pick a day', seg(t, t8, t8 + 0.3));
    box(BOX.x, BOX.y, BOX.w, BOX.h, 28, C.panel, C.panelEdge, 2); text('Hypothetical example', BOX.x + 34, BOX.y + 52, { f: FONT.sans(700), size: 30, color: C.muted });
    track(R2, TWO, 0, { posts: false }); track(R1, ONE, 0, { posts: false });
    const tA = tBump8 + 0.1, tB = tOff, u = lerp(lerp(0.03, UP, E.inout3(seg(t, t8 + 0.05, tA))), LOW, E.inout3(seg(t, tDay - 0.2, tB)));
    const x = R2.X(u); ctx.save(); ctx.setLineDash([14, 12]); line([[x, BOX.y + 90], [x, BOX.y + BOX.h - 90]], C.ink, 4); ctx.restore();
    disc(x, R2.Y(u), 15, C.amber); disc(x, R1.Y(u), 15, C.amber);
    const pin = (uu, t0, side) => {
      const r = rise(t, t0); if (r.a <= 0) return; const px = R2.X(uu), up = WILD(uu) > 0;
      if (t > t0) { disc(px, R2.Y(uu), 15, C.amber); disc(px, R1.Y(uu), 15, C.amber); }
      chip('$' + Math.round(price(WILD, uu)), px + side * 30, R2.Y(uu) + (up ? -46 : 62) - r.dy, { size: 60, align: side > 0 ? 'left' : 'right', bg: TWO, alpha: r.a });
      const s1 = up ? -side : side; chip('$' + Math.round(price(CALM, uu)), px + s1 * 26, R1.Y(uu) + (up ? 66 : -74) - r.dy, { size: 48, align: s1 > 0 ? 'left' : 'right', bg: ONE, alpha: r.a });
    };
    pin(UP, tA, 1); pin(LOW, tB - 0.05, 1);
    text('Stock 1', 110, 1240, { f: FONT.sans(800), size: 44, color: ONE }); text('Stock 2', 110, 1294, { f: FONT.sans(800), size: 44, color: TWO });
    const g = rise(t, tDay + 0.08); if (g.a > 0) chip('Get off = sell', 110, 1130 - g.dy, { f: FONT.sans(800), size: 52, alpha: g.a });
  } });
  cue(tBump8 + 0.1, 'tock', { gain: 0.18 }); cue(tOff, 'tock', { gain: 0.24 });

  // ---------------------------------------------------------------- 9 · takeaway (the send line)
  const tFinal = Wd('final', 9), tCan = Wd('can', 9), t10 = L(10);
  add({ id: 'takeaway', at: t9 - 0.25, trans: 'fade', note: 'teacher centred; "The final price / can hide a wild ride." while a tiny train rolls past under it', draw: (lt, d, t) => {
    ctx.fillStyle = C.desk; ctx.fillRect(0, 0, W, H);
    takeaway(t, 'Remember', 'The final price', 'can hide a wild ride.', t9, tFinal - 0.12, tCan - 0.12, { y: 930 });
    const tr = mkTrack((u) => Math.sin(u * 21), -60, W + 60, 1296, 26); track(tr, TWO, 0, { posts: false, s: 0.8, a: 0.55 * seg(t, t9 + 0.2, t9 + 0.6) });
    train(tr, lerp(0.02, 0.92, seg(t, t9 + 0.3, t10 + 0.3)), 0.62, 'wild', t, TWO, {});
  } });

  // ---------------------------------------------------------------- 10 · the question: back at the two rides (loops into the hook)
  const tOne10 = Wd('one', 10), tTwo10 = Wd('two', 10);
  add({ id: 'question', at: t10, note: 'back at the two coasters, trains rolling again; 1 and 2 light up on their words; loops into frame 0', draw: (lt, d, t) => {
    hookHeadline('Did you pick', 'one or two?', { y: 262, size: 92, maxW: 640 });
    rides(t, lerp(0.1, 0.27, seg(t, t10, T.dur)), 'wild');
    [[tOne10, 1, 560], [tTwo10, 2, 900]].forEach(([tn, n, y]) => { const r = rise(t, tn - 0.12); if (r.a > 0) chip(String(n), 930, y - r.dy, { size: 92, align: 'center', bg: C.amber, alpha: r.a, pad: 34 }); });
  } });
  cue(tOne10, 'pop', { gain: 0.16 }); cue(tTwo10, 'pop', { gain: 0.16 });

  const bubble = [
    { t: t1 + 0.15, ...BUB, enter: true, look: 'cam' },
    { t: t2 + 0.2, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: t4, ...BUB, look: 'cam', dur: 0.2 },
    { t: t5 + 0.4, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: t7, ...BUB, look: 'cam', dur: 0.2 },
    { t: t8 + 0.3, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: t9 + 0.9, ...BUB_CENTER, look: 'cam', dur: 0.65 },
    { t: t10 + 0.3, ...BUB, look: 'cam', dur: 0.45 },
  ];
  return { shots, cues, bubble };
}
