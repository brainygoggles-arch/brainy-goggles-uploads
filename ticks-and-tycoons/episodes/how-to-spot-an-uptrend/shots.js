// tt-0013 "Going up, or just bouncing around?": how to spot an uptrend (higher tops AND higher bottoms, like stairs).
// Main device: in a dark room only a kid's headlamp is visible; its glowing trail is the "price line". Lights on: the kid
// was hopping up the stairs. Tops are marked amber, bottoms cool blue (two things told apart). Then the same zigzag on a
// hypothetical candle chart, a trampoline / sideways contrast, and an honest "stairs end" beat.
// Green/red = price direction only. The teaching pen is amber.
import { ctx, C, FONT, W, H, clamp, lerp, seg, E, rr, fillAll, text, chip, penStroke, penCircle, rise, measure, rnd, TAU } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { buildCandles, makeChart } from './core/chart.js';
import { BOX, BUB, BUB_CENTER, header, hookHeadline, stamp, takeaway, possibleFuture } from './core/scene.js';

const circ = (x, y, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
const box = (x, y, w, h, r, col, edge, lw = 3) => { rr(x, y, w, h, r); if (col) { ctx.fillStyle = col; ctx.fill(); } if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); } };
const line = (pts, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
const dashed = (pts, col, w, k, seed = 3) => { if (k <= 0) return; ctx.save(); ctx.setLineDash([18, 14]); penStroke(pts, E.pen(clamp(k)), col, w, seed); ctx.restore(); };
const scene = (x, y, s, fn, a = 1, rot = 0) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); fn(); ctx.restore(); };
const pop = (t, t0) => E.out3(seg(t, t0, t0 + 0.22));
const TOPC = C.amber, BOTC = C.cool;
const SKIN = '#D9A77C', HAIR = '#3A2E24', SHIRT = '#5F86B8', PANTS = '#2B3138', WOOD = '#5A4636', WOODT = '#7A624A', WALL = '#1A2027';

// ---------------------------------------------------------------- the kid (head centre hx,hy; h = head-to-feet height)
const HS = 160, HC = 126;
function kid(hx, hy, h, { arms = 0, lamp = 1 } = {}) {
  const hip = hy + 92, feet = hy + h, legL = Math.max(10, feet - hip), knee = Math.sqrt(Math.max(0, 36 * 36 - (legL * legL) / 4));
  [-9, 9].forEach((dx) => {                                                    // legs bend forward when crouched
    const kx = hx + dx + knee * 0.9, ky = hip + legL / 2;
    line([[hx + dx, hip], [kx, ky], [hx + dx + 4, feet - 6]], PANTS, 15);
    box(hx + dx - 6, feet - 12, 30, 12, 5, '#ECE6D9');
  });
  box(hx - 25, hy + 28, 50, 70, 16, SHIRT);                                    // shirt
  const sh = hy + 44, up = arms;                                               // arms: 0 down, 1 up
  [-1, 1].forEach((s) => {
    const ex = hx + s * lerp(24, 34, up), ey = lerp(sh + 30, sh - 26, up), hx2 = hx + s * lerp(20, 44, up), hy2 = lerp(sh + 56, sh - 60, up);
    line([[hx + s * 18, sh], [ex, ey], [hx2, hy2]], SHIRT, 12); circ(hx2, hy2, 8, SKIN);
  });
  circ(hx, hy, 28, SKIN);
  ctx.fillStyle = HAIR; ctx.beginPath(); ctx.arc(hx, hy - 3, 29, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
  circ(hx + 10, hy + 2, 3.6, '#1A1410'); circ(hx + 22, hy + 2, 3.6, '#1A1410');   // eyes look right (up the stairs)
  line([[hx + 10, hy + 13], [hx + 18, hy + 16], [hx + 25, hy + 12]], '#1A1410', 3);
  line([[hx - 27, hy - 9], [hx + 27, hy - 12]], '#2A2F36', 6);                  // headlamp strap
  if (lamp) { box(hx + 18, hy - 22, 18, 18, 5, '#59616B'); circ(hx + 30, hy - 13, 6, '#FFE3A1'); }
}

// ---------------------------------------------------------------- stairs geometry + the hop path
const FY = 1290, SR = 72, X0 = 140, SW = 96, NST = 8;
const stepTop = (k) => FY - k * SR, stepX = (k) => X0 + k * SW;
const base = (k) => stepTop(k) - HC;                                          // head height when crouched on step k
const J = (k) => 78 + 34 * rnd(k * 5 + 2);                                    // jump height varies a little per hop
const P = 0.82, T0 = -0.8;                                                    // hop period; hops already running at frame 0
const HOOK_HOPS = 7;
let tLast = 15;                                                               // start of the final hop (set in buildShots)
const hopStart = (k) => (k < HOOK_HOPS ? T0 + k * P : tLast);
const hopDur = (k) => (k < HOOK_HOPS ? P : 0.72);
function hopPos(k, u) {
  const x = lerp(stepX(k), stepX(k + 1), u), y = lerp(base(k), base(k + 1), u) - J(k) * 4 * u * (1 - u);
  return [x, y];
}
const lampOff = ([x, y]) => [x + 30, y - 13];
/** kid state at time t: head position, height, arms */
function kidAt(t) {
  for (let k = NST - 1; k >= 0; k--) {
    const s = hopStart(k); if (t < s) continue;
    const u = (t - s) / hopDur(k);
    if (u <= 1) { const [x, y] = hopPos(k, u); const air = Math.sin(Math.PI * u); return { x, y, h: HC + (HS - HC) * air, arms: k === NST - 1 ? air : air * 0.5 }; }
    const st = E.out3(seg(t, s + hopDur(k), s + hopDur(k) + 0.3)), x = stepX(k + 1), y = base(k + 1) - (HS - HC) * st;
    return { x, y, h: HC + (HS - HC) * st, arms: k === NST - 1 ? 1 - 0.3 * st : 0 };
  }
  return { x: stepX(0), y: base(0) - (HS - HC), h: HS, arms: 0 };
}
/** lamp trail: sampled lamp positions for the hops so far */
function trailPts(t, includeLast = false) {
  const pts = [];
  for (let k = 0; k < NST; k++) {
    if (k >= HOOK_HOPS && !includeLast) break;
    const s = hopStart(k); if (t <= s) break;
    const uEnd = clamp((t - s) / hopDur(k));
    for (let j = 0; j <= 24; j++) { const u = (j / 24) * uEnd; pts.push(lampOff(hopPos(k, u))); if (uEnd === 0) break; }
  }
  return pts;
}
const TOPS = Array.from({ length: NST }, (_, k) => { let best = 0, by = 1e9; for (let j = 0; j <= 40; j++) { const [, y] = hopPos(k, j / 40); if (y < by) { by = y; best = j / 40; } } return lampOff(hopPos(k, best)); });
const BOTS = Array.from({ length: NST + 1 }, (_, k) => lampOff([stepX(k), base(k)]));

// ---------------------------------------------------------------- rooms
function stairsRoom() {
  fillAll(WALL);
  for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 2 ? '#1C232A' : '#1A2027'; ctx.fillRect(i * 120, 0, 120, FY); }   // wallpaper stripes
  ctx.save(); const g = ctx.createRadialGradient(300, 300, 30, 300, 300, 900); g.addColorStop(0, 'rgba(242,181,68,0.16)'); g.addColorStop(1, 'rgba(242,181,68,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, FY); ctx.restore();
  box(250, 170, 100, 24, 10, '#59616B'); box(266, 192, 68, 10, 4, '#F0D9AE');                                     // ceiling lamp
  box(140, 560, 170, 130, 8, '#2A3139', '#59616B', 6); line([[160, 670], [205, 615], [235, 645], [270, 600], [292, 670]], '#4A5058', 6);  // picture
  ctx.fillStyle = '#1E2329'; ctx.fillRect(0, FY, W, H - FY); line([[0, FY], [W, FY]], '#2C333B', 6);
  for (let k = 1; k <= NST; k++) {                                            // steps 1..8 (8 = the top landing)
    const x0 = stepX(k) - SW / 2, x1 = W + 20, y = stepTop(k);
    ctx.fillStyle = WOOD; ctx.fillRect(x0, y, x1 - x0, FY - y);
    ctx.fillStyle = WOODT; ctx.fillRect(x0 - 6, y - 4, x1 - x0 + 6, 14);
    line([[x0, y + 10], [x0, FY]], '#3E3026', 3);
  }
  line([[stepX(1) - 20, stepTop(1) - 150], [stepX(NST) - 40, stepTop(NST) - 150]], '#8A6F52', 10);                 // banister
  for (let k = 1; k < NST; k++) line([[stepX(k) - 20, stepTop(k)], [stepX(k) - 20, stepTop(k) - 150 - (SR / SW) * -0]], '#6B5440', 6);
  box(965, stepTop(NST) - 250, 130, 250, 6, '#2A3139', '#4A5058', 5); circ(985, stepTop(NST) - 120, 7, '#8A8F96');   // door on the landing
}
/** dark overlay with the headlamp glow */
function darkness(a, lamp) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#07080A'; ctx.fillRect(-10, -10, W + 20, H + 20); ctx.restore();
  if (lamp) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a;
    const g = ctx.createRadialGradient(lamp[0], lamp[1], 2, lamp[0], lamp[1], 90); g.addColorStop(0, 'rgba(255,227,161,0.55)'); g.addColorStop(1, 'rgba(255,227,161,0)');
    ctx.fillStyle = g; ctx.fillRect(lamp[0] - 100, lamp[1] - 100, 200, 200); ctx.restore();
  }
}
function trail(pts, a = 1) {
  if (pts.length < 2 || a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.shadowColor = 'rgba(255,227,161,0.7)'; ctx.shadowBlur = 18;
  line(pts, '#F6E7C6', 7); ctx.restore();
}
function lampDot(p) { circ(p[0], p[1], 11, '#FFF1CC'); }
/** dots on tops / bottoms (appear one by one between t0 and t1) */
function marks(list, t, t0, t1, col, r = 13) {
  list.forEach((p, i) => { const k = pop(t, lerp(t0, t1, i / Math.max(1, list.length - 1))); if (k <= 0) return; scene(p[0], p[1], lerp(1.6, 1, k), () => { circ(0, 0, r + 5, C.desk); circ(0, 0, r, col); }, k); });
}
/** the whole stairs picture at time t */
function stairsShot(t, { dark = 1, tops = null, bots = null, topLine = 0, botLine = 0, last = false } = {}) {
  stairsRoom();
  const kd = kidAt(t); kid(kd.x, kd.y, kd.h, { arms: kd.arms });
  const lp = lampOff([kd.x, kd.y]);
  darkness(dark, lp);
  trail(trailPts(t, last), 1);
  const nT = HOOK_HOPS, nB = HOOK_HOPS + 1;
  if (topLine > 0) dashed(TOPS.slice(0, nT), TOPC, 6, topLine, 11);
  if (botLine > 0) dashed(BOTS.slice(0, nB), BOTC, 6, botLine, 12);
  if (tops) marks(TOPS.slice(0, nT), t, tops[0], tops[1], TOPC);
  if (bots) marks(BOTS.slice(0, nB), t, bots[0], bots[1], BOTC);
  if (dark > 0.5) lampDot(lp);
}

// ---------------------------------------------------------------- trampoline (backyard at night)
const TB = { x: 560, bed: 1180, J: 210, P: 0.74, v: 250 };
const phase = (tau) => (((tau % TB.P) + TB.P) % TB.P) / TB.P;
const trampY = (tau) => { const u = phase(tau); return TB.bed - HC - TB.J * 4 * u * (1 - u); };
function trampShot(t, { topL = 0, botL = 0, tops = null, bots = null } = {}) {
  fillAll('#121821');
  ctx.save(); const g = ctx.createRadialGradient(860, 520, 10, 860, 520, 500); g.addColorStop(0, 'rgba(236,230,217,0.10)'); g.addColorStop(1, 'rgba(236,230,217,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 1300); ctx.restore();
  circ(880, 500, 46, '#D8D2C4'); circ(862, 488, 46, '#121821');                                                    // moon
  for (let i = 0; i < 18; i++) circ(60 + rnd(i) * 960, 640 + rnd(i + 9) * 300, 2 + rnd(i + 3) * 2, 'rgba(236,230,217,0.5)');
  ctx.fillStyle = '#18201A'; ctx.fillRect(0, 1250, W, 700); line([[0, 1250], [W, 1250]], '#243028', 5);              // grass
  for (let i = 0; i < 9; i++) { ctx.fillStyle = '#20262C'; ctx.fillRect(i * 125, 1060, 110, 190); }                   // fence
  const u = phase(t), dip = Math.max(0, 1 - Math.min(u, 1 - u) * 8) * 18;
  line([[TB.x - 250, TB.bed + 10], [TB.x - 220, 1250]], '#59616B', 10); line([[TB.x + 250, TB.bed + 10], [TB.x + 220, 1250]], '#59616B', 10);
  ctx.save(); ctx.fillStyle = '#0C0E10'; ctx.beginPath(); ctx.moveTo(TB.x - 260, TB.bed); ctx.quadraticCurveTo(TB.x, TB.bed + 30 + dip * 2, TB.x + 260, TB.bed); ctx.lineTo(TB.x + 260, TB.bed + 14); ctx.quadraticCurveTo(TB.x, TB.bed + 44 + dip * 2, TB.x - 260, TB.bed + 14); ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.save(); ctx.strokeStyle = SHIRT; ctx.lineWidth = 12; ctx.beginPath(); ctx.ellipse(TB.x, TB.bed + 8, 262, 26, 0, 0, TAU); ctx.stroke(); ctx.restore();
  const hy = trampY(t), air = Math.sin(Math.PI * u);
  kid(TB.x, hy + dip * 0.6, HC + (HS - HC) * air, { arms: air });
  // trail: the lamp, written right-to-left as time goes by (like a chart)
  const pts = []; for (let j = 0; j <= 160; j++) { const tau = t - j / 60; const x = TB.x + 30 - (t - tau) * TB.v; if (x < 20) break; pts.push([x, trampY(tau) - 13]); }
  trail(pts, 1);
  const topY = TB.bed - HC - TB.J - 13, botY = TB.bed - HC - 13;
  if (topL > 0) dashed([[70, topY], [W - 70, topY]], TOPC, 6, topL, 21);
  if (botL > 0) dashed([[70, botY], [W - 70, botY]], BOTC, 6, botL, 22);
  const lab = (s, y, col, k) => { if (k > 0) chip(s, 70, y, { f: FONT.sans(800), size: 40, bg: col, fg: C.desk, alpha: k }); };
  if (tops != null) lab('Tops', topY - 52, TOPC, pop(t, tops));
  if (bots != null) lab('Bottoms', botY + 52, BOTC, pop(t, bots));
}

// ---------------------------------------------------------------- charts (hypothetical)
const UP = buildCandles({ start: 100, seed: 4, legs: [{ to: 104.6, n: 3 }, { to: 102.3, n: 2 }, { to: 107.5, n: 3 }, { to: 105.1, n: 2 }, { to: 110.3, n: 3 }, { to: 107.9, n: 2 }, { to: 113.1, n: 3 }, { to: 110.7, n: 2 }, { to: 115.9, n: 3 }] });
const RG = buildCandles({ start: 100.8, seed: 9, legs: [{ to: 106.0, n: 3 }, { to: 100.2, n: 3 }, { to: 105.9, n: 3 }, { to: 100.3, n: 3 }, { to: 106.0, n: 3 }, { to: 100.2, n: 3 }, { to: 105.9, n: 2 }] });
const CU = makeChart(UP.candles, BOX), CRG = makeChart(RG.candles, BOX);
const UPV = CU.fit(0, UP.candles.length - 1, 0.14), RGV = CRG.fit(0, RG.candles.length - 1, 0.5);
const UPT = UP.pivots.filter((p) => p.type === 'H'), UPB = [{ i: 0, price: UP.candles[0].l }, ...UP.pivots.filter((p) => p.type === 'L')];
const zig = (ch) => [[0, UP.candles[0].l], ...UP.pivots.map((p) => [p.i, p.price])].map(([i, p]) => [ch.X(i), ch.Y(p)]);

export function buildShots() {
  const shots = [], cues = [], add = (s) => shots.push(s), cue = (t, type, o = {}) => cues.push({ t, type, ...o });
  const tTell = Wd('tell', 0);
  const tGuess = Wd('guess', 1), tUp1 = Wd('up', 1), tBo1 = Wd('bouncing', 1);
  const tTrick = L(2), tTops = Wd('tops', 2), tBots = Wd('bottoms', 2);
  const tEach = L(3), tTop3 = Wd('top', 3), tHigher3 = Wd('higher', 3), tBot3 = Wd('bottom', 3), tToo3 = Wd('too', 3);
  const tIts = L(4), tKid = Wd('kid', 4), tHop = Wd('hopping', 4), tStairs = Wd('stairs', 4);
  const tOn = L(5), tTramp = Wd('trampoline', 5), tTops5 = Wd('tops', 5), tBots5 = Wd('bottoms', 5), tLevel = Wd('level', 5);
  const tA = L(6), tStock = Wd('stock', 6), tDraws = Wd('draws', 6), tZig = Wd('zigzag', 6);
  const tH7 = L(7), tTops7 = Wd('tops', 7), tBots7 = Wd('bottoms', 7), tCalled = Wd('called', 7), tUpt = Wd('uptrend', 7);
  const tSame = L(8), tTops8 = Wd('tops', 8), tBots8 = Wd('bottoms', 8), tBounce8 = Wd('bouncing', 8);
  const tBut = L(9), tEnd = Wd('end', 9), tAn = Wd('an', 9), tStop = Wd('stop', 9);
  const tGo = L(10), tTops10 = Wd('tops', 10), tAnd10 = Wd('and', 10), tBots10 = Wd('bottoms', 10);
  const tSo = L(11), tGuess11 = Wd('guess', 11), tUp11 = Wd('up', 11), tBo11 = Wd('bouncing', 11);
  tLast = tStairs - 0.5;

  const guessChips = (t, ta, tb, timer = null) => {
    const a = pop(t, ta - 0.1), b = pop(t, tb - 0.1);
    if (a > 0) chip('Up?', 70, 440 - (1 - a) * 12, { f: FONT.serif(900, true), size: 72, bg: C.ink, fg: C.desk, pad: 26, alpha: a });
    if (b > 0) chip('Just bouncing?', 300, 440 - (1 - b) * 12, { f: FONT.serif(900, true), size: 72, bg: C.ink, fg: C.desk, pad: 26, alpha: b });
    if (timer) { const tk = 1 - seg(t, timer[0], timer[1]); if (tk > 0 && b > 0) { box(70, 515, 760, 14, 7, '#2A3139'); box(70, 515, 760 * tk, 14, 7, C.amber); } }
  };

  // ---------- 0. HOOK: a dark room; only a headlamp hops, drawing a glowing line
  add({ id: 'H0', at: 0, noBubble: true, note: 'dark room: only a headlamp dot hops left to right, leaving a glowing trail (moving at frame 0); headline "Going up? / Or just bouncing?"',
    draw(lt, d, t) {
      stairsShot(t, { dark: 0.97 });
      hookHeadline('Going up?', 'Or just bouncing?', { y: 232, size: 96, maxW: 940 });
    } });
  cue(0.02, 'tock', { gain: 0.12 }); cue(T0 + P * 2, 'tock', { gain: 0.12 }); cue(tTell, 'pop', { gain: 0.2 });

  // ---------- 1. GUESS: two answer chips + a timer during the pause
  add({ id: 'G1', at: L(1) - 0.06, noBubble: true, note: 'same dark room, the lamp keeps hopping; "Guess now"; chips "Up?" on "up" and "Just bouncing?" on "bouncing"; amber timer runs out in the pause',
    draw(lt, d, t) {
      stairsShot(t, { dark: 0.97 });
      const r = rise(t, tGuess - 0.1); text('Guess now', 70, 330 + r.dy, { f: FONT.serif(900), size: 96, alpha: r.a });
      guessChips(t, tUp1, tBo1, [tBo1, tTrick - 0.05]);
    } });
  cue(tUp1, 'tock', { gain: 0.2 }); cue(tBo1, 'tock', { gain: 0.2 });

  // ---------- 2. THE TRICK: mark the tops (amber), then the bottoms (blue)
  add({ id: 'K2', at: tTrick - 0.06, note: 'still dark; header "The trick"; amber dots land on each top on "TOPS", blue dots on each bottom on "BOTTOMS"; small labels',
    draw(lt, d, t) {
      stairsShot(t, { dark: 0.97, tops: [tTops - 0.1, tTops + 0.55], bots: [tBots - 0.1, tBots + 0.55] });
      header('THE TRICK', 'Tops and bottoms', E.out3(seg(lt, 0, 0.3)), { size: 80 });
      if (t > tTops - 0.1) chip('Tops', TOPS[0][0] - 40, TOPS[0][1] - 62, { f: FONT.sans(800), size: 40, bg: TOPC, fg: C.desk, alpha: pop(t, tTops - 0.1) });
      if (t > tBots - 0.1) chip('Bottoms', BOTS[0][0] - 60, BOTS[0][1] + 64, { f: FONT.sans(800), size: 40, bg: BOTC, fg: C.desk, alpha: pop(t, tBots - 0.1) });
    } });
  cue(tTops, 'tock', { gain: 0.2 }); cue(tBots, 'tock', { gain: 0.2 });

  // ---------- 3. EACH ONE HIGHER: join the tops, then the bottoms
  add({ id: 'K3', at: tEach - 0.06, note: 'still dark; dashed amber line joins the tops on "top is higher", dashed blue line joins the bottoms on "bottom is higher"; "Higher tops" / "Higher bottoms" chips',
    draw(lt, d, t) {
      stairsShot(t, { dark: 0.97, tops: [-9, -8], bots: [-9, -8], topLine: seg(t, tTop3 - 0.1, tTop3 + 1.2), botLine: seg(t, tBot3 - 0.1, tBot3 + 1.0) });
      header('EACH ONE', 'Higher than the last', 1, { size: 76 });
      const a = pop(t, tHigher3 - 0.1), b = pop(t, tToo3 - 0.25);
      if (a > 0) chip('Higher tops', 70, 470 - (1 - a) * 12, { f: FONT.sans(800), size: 44, bg: TOPC, fg: C.desk, alpha: a });
      if (b > 0) chip('Higher bottoms', 430, 1230 - (1 - b) * 12, { f: FONT.sans(800), size: 44, bg: BOTC, fg: C.desk, alpha: b });
    } });
  cue(tTop3, 'slide', { dur: 1.0, gain: 0.14 }); cue(tBot3, 'slide', { dur: 0.9, gain: 0.14 });

  // ---------- 4. LIGHTS ON: it was a kid hopping up the stairs
  add({ id: 'R4', at: tIts - 0.06, note: 'lights come on just before "kid": the trail was a kid with a headlamp hopping up the stairs; marks stay; on "stairs" he hops onto the top landing, arms up',
    draw(lt, d, t) {
      const on = E.out3(seg(t, tKid - 0.3, tKid));
      stairsShot(t, { dark: 0.97 * (1 - on), tops: [-9, -8], bots: [-9, -8], topLine: 1, botLine: 1, last: true });
      if (on > 0.5) { const r = rise(t, tHop - 0.1); chip('A kid on the stairs!', 70, 470 + r.dy, { f: FONT.serif(900, true), size: 70, bg: C.ink, fg: C.desk, pad: 24, alpha: r.a }); }
    } });
  cue(tKid - 0.28, 'thud', { gain: 0.28 }); cue(tStairs, 'pop', { gain: 0.24 });

  // ---------- 5. TRAMPOLINE: tops and bottoms stay level
  add({ id: 'P5', at: tOn - 0.06, note: 'backyard at night: the same kid bounces on a trampoline, his lamp trail scrolls left like a chart; flat dashed amber line through the tops on "tops", blue through the bottoms on "bottoms"; "Same height" on "level"',
    draw(lt, d, t) {
      trampShot(t, { topL: seg(t, tTops5 - 0.1, tTops5 + 0.6), botL: seg(t, tBots5 - 0.1, tBots5 + 0.6), tops: tTops5 - 0.1, bots: tBots5 - 0.1 });
      if (t > tLevel - 0.1) { const r = rise(t, tLevel - 0.1); text('Same height', 470, 600 + r.dy, { f: FONT.serif(900, true), size: 92, color: C.amber, align: 'center', alpha: r.a }); }
    } });
  cue(tTramp, 'tock', { gain: 0.16 }); cue(tLevel, 'pop', { gain: 0.2 });

  // ---------- 6. SAME ZIGZAG on a chart
  add({ id: 'Z6', at: tA - 0.06, note: 'hypothetical candle chart builds left to right while a glowing ink zigzag joins its turns; header "On a chart"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('ON A CHART', 'The same zigzag', E.out3(seg(lt, 0, 0.3)), { size: 80 });
      const k = E.inout3(seg(t, tA + 0.1, tZig + 0.4));
      CU.draw({ view: UPV, reveal: 0.01 + k * UP.candles.length });
      ctx.save(); CU.clip(); ctx.shadowColor = 'rgba(255,227,161,0.6)'; ctx.shadowBlur = 14; penStroke(zig(CU), E.pen(seg(t, tStock, tZig + 0.5)), '#F6E7C6', 6, 31); ctx.restore();
    } });
  cue(tDraws, 'slide', { dur: 1.2, gain: 0.14 });

  // ---------- 7. UPTREND: tops + bottoms marked, ghost stairs, the name
  add({ id: 'U7', at: tH7 - 0.06, note: 'same chart (carry): amber dots on the tops on "tops", blue dots on the bottoms on "bottoms", dashed rising lines; faint stairs drawn under the bottoms on "called"; stamp "Uptrend" on "uptrend"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('ON A CHART', 'The same zigzag', 1, { size: 80 });
      CU.draw({ view: UPV });
      ctx.save(); CU.clip();
      ctx.globalAlpha = 0.55; line(zig(CU), '#F6E7C6', 4); ctx.globalAlpha = 1;
      const gk = seg(t, tCalled - 0.25, tCalled + 0.5);                           // ghost stairs under the bottoms
      if (gk > 0) { const st = []; UPB.forEach((p, i) => { const x = CU.X(p.i), y = CU.Y(p.price); if (i) st.push([x, st[st.length - 1][1]]); st.push([x, y]); }); st.push([CU.X(22.5), st[st.length - 1][1]]); ctx.globalAlpha = 0.6; penStroke(st, E.pen(gk), C.ink, 4, 17); ctx.globalAlpha = 1; }
      dashed(UPT.map((p) => [CU.X(p.i), CU.Y(p.price)]), TOPC, 5, seg(t, tTops7 + 0.2, tBots7), 13);
      dashed(UPB.map((p) => [CU.X(p.i), CU.Y(p.price)]), BOTC, 5, seg(t, tBots7 + 0.2, tCalled), 14);
      ctx.restore();
      marks(UPT.map((p) => [CU.X(p.i), CU.Y(p.price)]), t, tTops7 - 0.1, tTops7 + 0.4, TOPC, 11);
      marks(UPB.map((p) => [CU.X(p.i), CU.Y(p.price)]), t, tBots7 - 0.1, tBots7 + 0.4, BOTC, 11);
      stamp('Uptrend', tUpt - 0.08, t, { x: 640, y: 1090, size: 92 });
    } });
  cue(tTops7, 'tock', { gain: 0.18 }); cue(tBots7, 'tock', { gain: 0.18 }); cue(tUpt - 0.05, 'slam', { gain: 0.26 });

  // ---------- 8. JUST BOUNCING: same tops, same bottoms
  add({ id: 'S8', at: tSame - 0.06, note: 'a second hypothetical chart going sideways: flat amber line through the tops on "tops", blue through the bottoms on "bottoms"; "Just bouncing" chip on "bouncing"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('ANOTHER CHART', 'Going nowhere', E.out3(seg(lt, 0, 0.3)), { size: 80 });
      CRG.draw({ view: RGV, reveal: 0.01 + E.inout3(seg(t, tSame, tTops8 + 0.4)) * RG.candles.length });
      CRG.level(106.0, seg(t, tTops8 - 0.1, tTops8 + 0.5), { color: TOPC });
      if (t > tTops8 + 0.2) chip('Same tops', CRG.inner.x + 10, CRG.Y(106.0) - 40, { f: FONT.sans(800), size: 36, bg: TOPC, fg: C.desk, alpha: pop(t, tTops8 + 0.2) });
      CRG.level(100.2, seg(t, tBots8 - 0.1, tBots8 + 0.5), { color: BOTC, label: 'Same bottoms', labelAt: 'start' });
      if (t > tBounce8 - 0.1) { const r = rise(t, tBounce8 - 0.1); chip('Just bouncing', 590, CRG.Y(98.5) + r.dy, { f: FONT.serif(900, true), size: 76, bg: C.ink, fg: C.desk, pad: 26, align: 'center', alpha: r.a }); }
    } });
  cue(tTops8, 'tock', { gain: 0.18 }); cue(tBots8, 'tock', { gain: 0.18 });

  // ---------- 9a. STAIRS END
  add({ id: 'E9', at: tBut - 0.06, note: 'back to the lit stairs: the kid stands on the top landing by a door; pen ring round him on "end"; "No more stairs"',
    draw(lt, d, t) {
      stairsShot(t, { dark: 0, last: true });
      penCircle(stepX(NST) + 10, stepTop(NST) - 90, 150, 140, E.pen(seg(t, tEnd - 0.1, tEnd + 0.5)), C.amber, 8, 5);
      if (t > tEnd - 0.1) { const r = rise(t, tEnd - 0.1); text('No more stairs', 70, 470 + r.dy, { f: FONT.serif(900, true), size: 92, color: C.amber, alpha: r.a }); }
    } });
  cue(tEnd, 'tock', { gain: 0.2 });

  // ---------- 9b. AN UPTREND CAN STOP: two dotted possible futures
  const FUTV = CU.fit(8, 22, 0.1, { right: 8, lo: 104, hi: 121 });
  add({ id: 'E9b', at: tAn - 0.06, note: 'the uptrend chart again, camera moves to its right end; two dotted possible paths on "stop": one keeps going, one turns down (no prediction)',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('CAREFUL', 'It can stop any time', E.out3(seg(lt, 0, 0.3)), { size: 80 });
      CU.draw({ view: CU.mix(UPV, FUTV, E.cam(seg(t, tAn, tAn + 0.9))) });
      const last = UP.candles[UP.candles.length - 1].c;
      possibleFuture(CU, [[22, last], [24, 117.2], [26, 116.6], [28, 119.6]], seg(t, tStop - 0.25, tStop + 0.8), C.bull, 'Could keep going');
      possibleFuture(CU, [[22, last], [24, 113.8], [26, 114.6], [28, 109.4]], seg(t, tStop + 0.05, tStop + 1.1), C.bear, 'Could stop');
    } });
  cue(tStop, 'slide', { dur: 0.9, gain: 0.14 });

  // ---------- 10. TAKEAWAY
  add({ id: 'K10', at: tGo - 0.1, trans: 'fade', note: 'teacher steps to the middle; card "Going up means" / "higher tops" / "and higher bottoms" on their words; a small amber pen staircase under it',
    draw(lt, d, t) {
      fillAll(C.desk);
      takeaway(t, 'Going up means', 'higher tops', 'and higher bottoms', tGo, tTops10 - 0.3, tAnd10 - 0.1, { y: 880 });
      const st = []; for (let k = 0; k < 6; k++) { st.push([300 + k * 80, 1300 - k * 32]); st.push([300 + (k + 1) * 80, 1300 - k * 32]); }
      penStroke(st, E.pen(seg(t, tBots10 - 0.1, tBots10 + 0.7)), C.amber, 6, 8);
    } });
  cue(tTops10, 'tock', { gain: 0.18 }); cue(tAnd10, 'tock', { gain: 0.18 });

  // ---------- 11. LOOP: the dark room again; your guess?
  add({ id: 'L11', at: tSo - 0.08, noBubble: true, note: 'back to the dark room with the glowing trail (loop to frame 0); "Your guess?"; "Up?" and "Just bouncing?" chips return on "up" / "bouncing"',
    draw(lt, d, t) {
      stairsShot(T0 + P * HOOK_HOPS + 0.6, { dark: 0.97 });
      const r = rise(t, tGuess11 - 0.2); text('Your guess?', 70, 330 + r.dy, { f: FONT.serif(900), size: 96, alpha: r.a });
      guessChips(t, tUp11, tBo11);
    } });
  cue(tGuess11, 'tock', { gain: 0.2 }); cue(tBo11, 'pop', { gain: 0.22 });

  const bubble = [
    { t: tTrick + 0.2, ...BUB, enter: true, look: 'chart', side: -1 },
    { t: tIts + 0.3, ...BUB, look: 'cam', dur: 0.3 },
    { t: tA + 0.3, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: tBut + 0.2, ...BUB, look: 'cam', dur: 0.3 },
    { t: tGo + 0.55, x: 540, y: 520, r: 210, look: 'cam', dur: 0.5 },
  ];
  return { shots, cues, bubble };
}
