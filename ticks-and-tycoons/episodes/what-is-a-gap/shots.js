// tt-0014 "The market was closed. How did the price jump?": what a gap on a chart is.
// Main device: a roll-down shop shutter. It closes the apple stall at night, then rolls down over the right side of a
// hypothetical candle chart. When it rolls up, the next candle opens somewhere new: the empty space is the gap.
// Green/red = price direction only. Apples are golden, the teaching pen is amber.
import { ctx, C, FONT, W, H, clamp, lerp, seg, E, rr, fillAll, text, chip, penStroke, penCircle, rise, measure, rnd, TAU } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { buildCandles, makeChart } from './core/chart.js';
import { BOX, BUB, header, stamp } from './core/scene.js';

const circ = (x, y, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
const box = (x, y, w, h, r, col, edge, lw = 3) => { rr(x, y, w, h, r); if (col) { ctx.fillStyle = col; ctx.fill(); } if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); } };
const line = (pts, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
const scene = (x, y, s, fn, a = 1, rot = 0) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); fn(); ctx.restore(); };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mixc = (a, b, k) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(k)))).join(',')})`; };
const PAPER = '#E9E1CF', INKD = '#2A2118', WOOD = '#8A6F52', WOODD = '#5C4A38', APPLE = '#D9AE4C', METAL = '#46505A', METALD = '#353D46', SLATE = '#1D2522';

// ---------------------------------------------------------------- sky, moon, sun, stars (k: 0 night .. 1 morning)
function sky(k, horizon = 1160) {
  const g = ctx.createLinearGradient(0, 0, 0, horizon);
  g.addColorStop(0, mixc('#0B0F15', '#34465A', k)); g.addColorStop(1, mixc('#182029', '#8C7A5E', k));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, horizon);
  ctx.fillStyle = mixc('#1A1F25', '#4A4238', k); ctx.fillRect(0, horizon, W, H - horizon);
  line([[0, horizon], [W, horizon]], mixc('#262D35', '#5E5444', k), 6);
}
function stars(a, t) { if (a <= 0) return; for (let i = 0; i < 26; i++) { const tw = 0.55 + 0.45 * Math.sin(t * (1.5 + rnd(i) * 2) + i); circ(80 + rnd(i + 2) * 920, 150 + rnd(i + 7) * 330, 2 + rnd(i + 3) * 2.5, `rgba(236,230,217,${0.7 * a * tw})`); } }
function moon(x, y, a, k = 0) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; circ(x, y, 58, '#E4DCC8'); circ(x + 26, y - 14, 50, mixc('#0B0F15', '#34465A', k)); ctx.restore(); }
function sun(x, y, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; circ(x, y, 110, 'rgba(232,194,122,0.18)'); circ(x, y, 66, '#E8C27A'); ctx.restore(); }

// ---------------------------------------------------------------- the apple stall (origin = ground, centre). 800 wide.
/** shut 0..1 shutter down · board: price shown · strike: pen strike over board price · write: second price written (0..1) · lock 0..1 · closed 0..1 */
function stall(x, y, s, t, { shut = 0, board = '$2', strike = 0, write = 0, newPrice = '$3', lock = 0, closed = 0, light = 0 } = {}) {
  scene(x, y, s, () => {
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(0, 6, 460, 26, 0, 0, TAU); ctx.fill();
    box(-400, -660, 800, 360, 0, mixc('#161B21', '#2C2B29', light));                                  // inside back wall
    box(-392, -800, 22, 800, 4, WOODD); box(370, -800, 22, 800, 4, WOODD);                            // posts
    // chalk board inside
    box(70, -630, 280, 300, 12, WOOD); box(86, -614, 248, 268, 8, SLATE);
    text('Apples', 210, -556, { f: FONT.serif(700, true), size: 46, color: '#D9D2C2', align: 'center' });
    if (write < 1) text(board, 210, -400, { f: FONT.mono(700), size: 120, color: '#ECE6D9', align: 'center', alpha: write > 0 ? 0.55 : 1 });
    if (strike > 0 && write < 1) penStroke([[120, -420], [300, -470]], E.pen(strike), C.amber, 10, 7);
    if (write > 0) { ctx.save(); ctx.beginPath(); ctx.rect(86, -614, 248 * clamp(write), 268); ctx.clip(); text(newPrice, 210, -400, { f: FONT.mono(700), size: 120, color: '#ECE6D9', align: 'center' }); ctx.restore(); }
    // crates of golden apples on the left of the counter
    [[-330, -300], [-130, -300]].forEach(([cx, cy]) => {
      for (let i = 0; i < 6; i++) { const ax = cx + 26 + (i % 3) * 52 + (i > 2 ? 26 : 0), ay = cy - 30 - (i > 2 ? 40 : 0); circ(ax, ay, 27, APPLE); circ(ax - 9, ay - 9, 7, 'rgba(255,255,255,0.35)'); line([[ax, ay - 26], [ax + 4, ay - 38]], WOODD, 4); }
      box(cx, cy - 26, 190, 26, 4, WOOD);
    });
    // counter
    box(-400, -300, 800, 300, 0, '#6E5843'); for (let i = 1; i < 4; i++) line([[-400, -300 + i * 75], [400, -300 + i * 75]], WOODD, 3);
    box(-420, -312, 840, 24, 6, WOOD);
    // shutter (rolls down from the awning)
    if (shut > 0) {
      const hh = 360 * clamp(shut);
      ctx.save(); ctx.beginPath(); ctx.rect(-400, -660, 800, hh); ctx.clip();
      box(-400, -660, 800, hh, 0, METAL);
      for (let yy = -660 + hh - 22; yy > -660; yy -= 26) line([[-400, yy], [400, yy]], METALD, 4);
      ctx.restore();
      box(-404, -660 + hh - 18, 808, 22, 4, '#2A3038'); box(-40, -660 + hh - 30, 80, 14, 7, '#8A8F96');
      if (lock > 0) scene(0, -660 + hh + 36, 1, () => { ctx.strokeStyle = '#B9B3A6'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, -10 - 22 * (1 - E.out3(lock)), 22, Math.PI, 0); ctx.stroke(); box(-34, -10, 68, 56, 8, '#B9B3A6'); circ(0, 12, 7, '#2A3038'); }, clamp(lock * 3));
      if (closed > 0) scene(140, -640, 1, () => { line([[-60, -10], [-40, 40]], '#8A8F96', 3); line([[60, -10], [40, 40]], '#8A8F96', 3); box(-110, 40, 220, 86, 10, '#ECE6D9'); text('Closed', 0, 100, { f: FONT.serif(900, true), size: 50, color: C.desk, align: 'center' }); }, closed, 0.06 * Math.sin(t * 2.2));
    }
    // awning (striped, scalloped) + name plank
    for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? '#ECE6D9' : '#C9B48A'; ctx.fillRect(-420 + i * 105, -810, 105, 130); ctx.beginPath(); ctx.arc(-420 + i * 105 + 52.5, -680, 52.5, 0, Math.PI); ctx.fill(); }
    box(-200, -900, 400, 86, 10, WOOD); text('Fresh apples', 0, -842, { f: FONT.serif(900, true), size: 48, color: '#F3E9D2', align: 'center' });
  });
}

// ---------------------------------------------------------------- chart scenario (hypothetical daily candles)
const PRE = buildCandles({ start: 100, seed: 4, legs: [{ to: 103.2, n: 4 }, { to: 101.8, n: 2 }, { to: 104.2, n: 4 }] }).candles;
const NP = PRE.length;                                        // 10 days before the gap
const G_LO = Math.max(...PRE.map((c) => c.h));                // bottom edge of the gap = highest price before it
const P_CLOSE = PRE[NP - 1].c;
const GAPC = { o: 108.0, h: 109.1, l: 107.6, c: 108.8 };
const AFTER_A = [{ o: 108.8, h: 110.2, l: 108.3, c: 109.7 }, { o: 109.7, h: 110.4, l: 108.9, c: 109.2 }, { o: 109.2, h: 111.0, l: 109.0, c: 110.6 }];
const FILL = [{ o: 108.8, h: 109.0, l: 106.9, c: 107.2 }, { o: 107.2, h: 107.6, l: 105.4, c: 105.7 }, { o: 105.7, h: 106.0, l: 103.8, c: 104.3 }];
const KEEP = [{ o: 108.8, h: 110.2, l: 108.3, c: 109.9 }, { o: 109.9, h: 111.6, l: 109.5, c: 111.2 }, { o: 111.2, h: 112.8, l: 110.8, c: 112.5 }];
const mk = (rest) => [...PRE.map((c) => ({ ...c })), { ...GAPC }, ...rest.map((c) => ({ ...c }))].map((c, i) => ({ ...c, i, v: c.v ?? 1 }));
const DA = mk(AFTER_A), DF = mk(FILL), DK = mk(KEEP);
const CA = makeChart(DA, BOX, { decimals: 0 });
const VIEW = { i0: -0.8, i1: 15.2, lo: 97.5, hi: 113.5 };
const PUSH = { i0: 4.4, i1: 14.2, lo: 100.5, hi: 112.5 };
const ZOOM = { i0: 6.4, i1: 12.6, lo: 101.6, hi: 110.4 };
const BOXA = { x: 50, y: 420, w: 980, h: 440 }, BOXB = { x: 50, y: 890, w: 980, h: 440 };
const CF = makeChart(DF, BOXA), CK = makeChart(DK, BOXB);
const MINI = { i0: 3.4, i1: 15.4, lo: 100, hi: 114.5 };
// gap down for the closing question
const QD = buildCandles({ start: 101, seed: 9, legs: [{ to: 102.4, n: 3 }, { to: 98.6, n: 4 }, { to: 99.6, n: 2 }, { to: 97.6, n: 2 }] }).candles;
const QDATA = [...QD, { o: 93.4, h: 93.9, l: 92.2, c: 92.7 }, { o: 92.7, h: 93.6, l: 91.6, c: 93.1 }].map((c, i) => ({ ...c, i, v: c.v ?? 1 }));
const BOXQ = { x: 70, y: 840, w: 940, h: 470 };
const CQ = makeChart(QDATA, BOXQ, { axisW: 130 });
const QVIEW = { i0: -0.8, i1: 14.4, lo: 89.5, hi: 104.5 };

/** the shop shutter drawn over a chart, from candle position iLeft to the right edge of the plot. k 0..1 down */
function chartShutter(ch, iLeft, k, t, { closed = 0, news = 0 } = {}) {
  if (k <= 0) return; const x0 = ch.X(iLeft), x1 = ch.inner.x + ch.inner.w + 8, y0 = ch.box.y + 8, full = ch.box.h - 16, hh = full * clamp(k);
  ctx.save(); ch.clip(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, hh); ctx.clip();
  box(x0, y0, x1 - x0, hh, 0, METAL); for (let yy = y0 + hh - 22; yy > y0; yy -= 26) line([[x0, yy], [x1, yy]], METALD, 4);
  ctx.restore();
  ctx.save(); ch.clip(); box(x0 - 4, y0 + hh - 18, x1 - x0 + 8, 22, 4, '#2A3038'); box((x0 + x1) / 2 - 36, y0 + hh - 30, 72, 14, 7, '#8A8F96'); ctx.restore();
  const cx = (x0 + x1) / 2;
  if (closed > 0 && k > 0.6) scene(cx, y0 + hh * 0.22, 1, () => { box(-120, 0, 240, 86, 10, '#ECE6D9'); text('Closed', 0, 60, { f: FONT.serif(900, true), size: 50, color: C.desk, align: 'center' }); moon(0, -70, 0.9, 0); }, closed * clamp((k - 0.6) / 0.4), 0.05 * Math.sin(t * 2.2));
  if (news > 0 && k > 0.6) scene(cx, y0 + hh * 0.62, lerp(1.25, 1, E.out3(news)), () => {
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(-118, -66, 244, 150, 8); ctx.fill(); box(-124, -74, 244, 150, 8, PAPER);
    for (let i = 0; i < 3; i++) line([[-96, 12 + i * 22], [96 - i * 30, 12 + i * 22]], 'rgba(42,33,24,0.35)', 6);
    text('News!', 0, -14, { f: FONT.serif(900, true), size: 56, color: INKD, align: 'center' }); circ(0, -84, 9, C.amber);
  }, clamp(news * 3), -0.05);
}
/** small amber dots inside a candle's range: each dot = trades at that price */
function tradeDots(ch, cd, k, seed) {
  if (k <= 0) return; const x = ch.X(cd.i), n = Math.max(3, Math.round((cd.h - cd.l) / 0.28)), bw = ch.slot() * 0.62;
  ctx.save(); ch.clip();
  for (let j = 0; j < n; j++) { const kk = seg(k, j / n * 0.7, j / n * 0.7 + 0.3); if (kk <= 0) continue; const p = lerp(cd.l, cd.h, (j + 0.5) / n), dx = (rnd(seed * 11 + j) - 0.5) * bw * 0.55; circ(x + dx, ch.Y(p), 8 * kk, C.amber); }
  ctx.restore();
}

export function buildShots() {
  const shots = [], cues = [], add = (s) => shots.push(s), cue = (t, type, o = {}) => cues.push({ t, type, ...o });
  const tPrice = Wd('price', 0), tJump = Wd('jump', 0);
  const tQuick = L(1), tGuess = Wd('guess', 1), tOver = Wd('overnight', 1);
  const tNight = L(2), tShut = Wd('shut', 2), tNo = Wd('no', 2);
  const tBut = L(3), tNews = Wd('news', 3), tStorm = Wd('storm', 3);
  const tNext = L(4), tFirst = Wd('first', 4), tThree = Wd('three', 4), tDollars = Wd('dollars', 4);
  const tA = L(5), tCloses = Wd('closes', 5);
  const tIf = L(6), tNews6 = Wd('news', 6), tOpen = Wd('open', 6), tSome = Wd('somewhere', 6);
  const tOn = L(7), tEmpty = Wd('empty', 7), tGap = Wd('gap', 7);
  const tNobody = L(8), tPrices = Wd('prices', 8), tInside = Wd('inside', 8);
  const tPriceM = L(9), tFill = Wd('fill', 9), tOr = Wd('or', 9), tNot = Wd('not', 9);
  const tSo = L(10), tThis = Wd('this', 10), tUp = Wd('up', 10), tDown = Wd('down', 10);

  // ---------- 0. HOOK: shutter slams on $2 at night; on "price" it rolls up into morning on $3
  add({ id: 'H0', at: 0, noBubble: true, note: 'apple stall at night; shutter slams down in frame 0, "Last night: $2"; on "price" the shutter rolls up into morning, board $3, "This morning: $3" + amber jump arrow on "jump"',
    draw(lt, d, t) {
      const up = E.cam(seg(t, tPrice - 0.15, tPrice + 0.45)), down = lerp(0.35, 1, E.in3(seg(t, 0, 0.45))), k = up;
      sky(k); stars(1 - k, t); moon(830, 330, 1 - k, k); sun(880, 470 + (1 - k) * 220, k);
      stall(540, 1250, 0.85, t, { shut: up > 0 ? 1 - up : down, board: up > 0.3 ? '$3' : '$2', closed: up > 0 ? 0 : seg(t, 0.45, 0.65), light: k });
      chip('Last night: $2', 70, 300, { f: FONT.sans(800), size: 46, bg: C.ink, fg: C.desk });
      if (t > tPrice + 0.2) { const r = rise(t, tPrice + 0.2); chip('This morning: $3', 1010, 300 + r.dy, { f: FONT.sans(800), size: 46, align: 'right', bg: C.amber, fg: C.desk, alpha: r.a }); }
      if (t > tJump - 0.1) { const pk = seg(t, tJump - 0.1, tJump + 0.3); penStroke([[452, 262], [500, 196], [548, 262]], E.pen(pk), C.amber, 9, 4); if (pk > 0.95) penStroke([[528, 240], [550, 266], [560, 236]], 1, C.amber, 8, 5); }
    } });
  cue(0.02, 'slide', { dur: 0.5, gain: 0.22 }); cue(0.5, 'thud', { gain: 0.35 }); cue(tPrice - 0.1, 'slide', { dur: 0.55, gain: 0.22 }); cue(tJump, 'pop', { gain: 0.25 });

  // ---------- 1. GUESS: night again, clock spins through the hours; "Your guess?" + timer
  add({ id: 'G1', at: tQuick - 0.06, noBubble: true, note: 'stall shut at night; chip "Your guess?" with an amber timer; a night clock spins from 6 to 6; big "?" on "overnight"',
    draw(lt, d, t) {
      sky(0); stars(1, t);
      stall(540, 1250, 0.85, t, { shut: 1, closed: 1, board: '$3' });
      chip('Your guess?', 70, 300, { f: FONT.serif(900, true), size: 80, bg: C.ink, fg: C.desk, pad: 26 });
      const tk = 1 - seg(t, tGuess, L(2) - 0.1); box(70, 382, 450, 14, 7, '#2A3139'); if (tk > 0.01) box(70, 382, 450 * tk, 14, 7, C.amber);
      scene(830, 330, 1, () => {
        circ(0, 0, 112, '#E4DCC8'); circ(0, 0, 100, '#F1EBDD');
        for (let i = 0; i < 12; i++) { const q = (i / 12) * TAU; line([[Math.sin(q) * 84, -Math.cos(q) * 84], [Math.sin(q) * 94, -Math.cos(q) * 94]], INKD, i % 3 ? 3 : 6); }
        const hrs = 6 + 12 * E.inout3(seg(t, tQuick, L(2) - 0.05)), hq = (hrs / 12) * TAU, mq = hrs * TAU;
        line([[0, 0], [Math.sin(hq) * 52, -Math.cos(hq) * 52]], INKD, 9); line([[0, 0], [Math.sin(mq) * 80, -Math.cos(mq) * 80]], INKD, 5); circ(0, 0, 9, C.amber);
      });
      const q = E.out3(seg(t, tOver - 0.1, tOver + 0.2)); if (q > 0) scene(400, 1000, lerp(1.3, 1, q), () => text('?', 0, 0, { f: FONT.serif(900), size: 230, color: C.amber, align: 'center' }), q);
    } });
  cue(tGuess, 'tock', { gain: 0.22 }); cue(tOver, 'pop', { gain: 0.22 });

  // ---------- 2. NIGHT: wider street, street lamp, padlock on "shut", "Sales tonight: 0"
  add({ id: 'N2', at: tNight - 0.08, noBubble: true, note: 'wider night street: shut stall, street lamp with a warm pool; padlock clicks shut on "shut"; chip "Sales tonight: 0" on "No one buys"',
    draw(lt, d, t) {
      sky(0, 1220); stars(1, t * 0.7);
      line([[150, 1220], [150, 420]], '#3A434D', 16); line([[150, 430], [240, 430]], '#3A434D', 12); box(206, 430, 70, 34, 8, '#59616B');
      ctx.save(); const g = ctx.createRadialGradient(240, 470, 10, 240, 900, 520); g.addColorStop(0, 'rgba(242,181,68,0.22)'); g.addColorStop(1, 'rgba(242,181,68,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(206, 464); ctx.lineTo(276, 464); ctx.lineTo(560, 1220); ctx.lineTo(-80, 1220); ctx.closePath(); ctx.fill(); ctx.restore();
      stall(600, 1220, 0.78 + 0.02 * E.cam(seg(lt, 0, d)), t, { shut: 1, closed: 1, lock: seg(t, tShut - 0.15, tShut + 0.15), board: '$3' });
      if (t > tNo - 0.1) { const r = rise(t, tNo - 0.1); chip('Sales tonight: 0', 1010, 330 + r.dy, { f: FONT.sans(800), size: 56, align: 'right', bg: C.ink, fg: C.desk, alpha: r.a }); }
    } });
  cue(tShut + 0.05, 'tock', { gain: 0.3 }); cue(tNo, 'pop', { gain: 0.2 });

  // ---------- 3. STORM: orchard in the rain; newspaper slides in on "news"
  const TREES = [[230, 1120, 1.0], [560, 1150, 1.15], [880, 1110, 0.95]];
  add({ id: 'S3', at: tBut - 0.08, noBubble: true, note: 'apple orchard at night in the rain; newspaper slides down on "news"; headline "Storm hits apple farms" on "storm"; apples drop from the trees',
    draw(lt, d, t) {
      sky(0, 1170); const storm = seg(t, tStorm - 0.3, tStorm + 0.6);
      for (let i = 0; i < 6; i++) circ(80 + i * 190, 640 + (i % 2) * 30, 150, mixc('#1A212A', '#232B35', storm));
      TREES.forEach(([x, y, s], k) => scene(x, y, s, () => {
        box(-22, -260, 44, 260, 8, WOODD);
        [[-90, -330, 110], [70, -340, 120], [0, -440, 130], [-30, -300, 100]].forEach(([cx, cy, r]) => circ(cx, cy, r, '#26313B'));
        for (let i = 0; i < 7; i++) {
          const ax = -110 + rnd(k * 9 + i) * 220, ay0 = -460 + rnd(k * 5 + i + 3) * 210, td = tStorm + 0.15 + rnd(k * 3 + i) * 1.4, u = Math.max(0, t - td);
          const ay = Math.min(-14, ay0 + 1400 * u * u); circ(ax + u * 30, ay, 20, APPLE);
        }
      }));
      ctx.save(); ctx.strokeStyle = 'rgba(127,167,217,0.35)'; ctx.lineWidth = 3; const n = Math.round(40 + 70 * storm);
      for (let i = 0; i < n; i++) { const x = (rnd(i) * 1300 + t * 260) % 1300 - 120, y = (rnd(i + 50) * 1300 + t * 1500) % 1300 + 80; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 16, y + 48); ctx.stroke(); }
      ctx.restore();
      const nk = E.out3(seg(t, tNews - 0.15, tNews + 0.3));
      if (nk > 0) scene(540, lerp(-200, 380, nk), 1, () => {
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; rr(-452, -150, 916, 316, 10); ctx.fill(); box(-460, -160, 920, 316, 10, PAPER);
        text('NIGHT NEWS', -420, -100, { f: FONT.mono(700), size: 34, color: INKD, spacing: 2 }); line([[-420, -80], [420, -80]], INKD, 3);
        text('Hypothetical example', 420, -100, { f: FONT.sans(700), size: 28, color: '#6B6255', align: 'right' });
        const hk = seg(t, tStorm - 0.1, tStorm + 0.35);
        ctx.save(); ctx.beginPath(); ctx.rect(-440, -80, 880 * hk, 140); ctx.clip(); text('Storm hits apple farms', 0, 20, { f: FONT.serif(900), size: 76, color: INKD, align: 'center' }); ctx.restore();
        for (let i = 0; i < 2; i++) line([[-420, 82 + i * 30], [420 - i * 200, 82 + i * 30]], 'rgba(42,33,24,0.3)', 8);
      }, 1, -0.02);
    } });
  cue(tNews - 0.1, 'zip', { gain: 0.2 }); cue(tStorm, 'thud', { gain: 0.3 });

  // ---------- 4. MORNING: shutter rolls up, $2 struck, $3 written, first sale
  add({ id: 'M4', at: tNext - 0.08, noBubble: true, note: 'morning; the shutter rolls up; board "$2" struck and "$3" written on "three"; a hand with coins comes in on "first"; chip "First sale: $3" on "dollars"',
    draw(lt, d, t) {
      const up = E.cam(seg(t, tNext, tNext + 0.6));
      sky(0.35 + 0.65 * up); sun(880, 470 + (1 - up) * 160, up);
      stall(540, 1250, 0.85, t, { shut: 1 - up, board: '$2', strike: seg(t, tThree - 0.35, tThree - 0.05), write: seg(t, tThree - 0.05, tThree + 0.35), light: up });
      const hk = E.out3(seg(t, tFirst - 0.15, tFirst + 0.35));
      if (hk > 0) scene(lerp(1260, 720, hk), 1100, 0.9, () => {
        box(0, -36, 320, 72, 34, '#C9A27E'); circ(4, 0, 46, '#C9A27E'); box(-40, -28, 70, 30, 14, '#C9A27E');
        [[-34, -48], [6, -60], [46, -50]].forEach(([cx, cy]) => { circ(cx, cy, 30, '#E8C27A'); circ(cx, cy, 20, '#D2A85A'); });
      });
      if (t > tDollars - 0.1) { const r = rise(t, tDollars - 0.1); chip('First sale: $3', 70, 330 + r.dy, { f: FONT.sans(800), size: 56, bg: C.amber, fg: C.desk, alpha: r.a }); }
    } });
  cue(tNext, 'slide', { dur: 0.6, gain: 0.2 }); cue(tThree - 0.3, 'tock', { gain: 0.2 }); cue(tFirst + 0.2, 'tock', { gain: 0.18 });

  // ---------- 5. CHART: a stock chart; the shutter comes down over it on "closes"
  add({ id: 'C5', at: tA - 0.06, note: 'header "A STOCK CHART / One candle a day"; hypothetical daily candles, last ones form; on "closes" the stall shutter rolls down over the right side of the chart with a "Closed" sign + moon; teacher enters',
    draw(lt, d, t) {
      fillAll(C.desk); header('A STOCK CHART', 'One candle a day', E.out3(seg(lt, 0, 0.3)), { size: 84 });
      CA.draw({ view: VIEW, reveal: lerp(7, NP, E.inout3(seg(t, tA, tCloses - 0.1))) });
      chartShutter(CA, NP - 0.45, E.in3(seg(t, tCloses - 0.05, tCloses + 0.45)), t, { closed: seg(t, tCloses + 0.45, tCloses + 0.7) });
    } });
  cue(tCloses, 'slide', { dur: 0.45, gain: 0.2 }); cue(tCloses + 0.48, 'thud', { gain: 0.3 });

  // ---------- 6. OPEN: news pinned on the shutter; it rolls up, the next candle opens at 108
  add({ id: 'O6', at: tIf - 0.06, note: 'same chart; "News!" slip pinned on the shutter on "news"; on "open" the shutter rolls up and the gap candle forms from 108; chips "Closed 103.9" / "Opened 108.0" on "somewhere new"',
    draw(lt, d, t) {
      fillAll(C.desk); header('NEXT MORNING', 'The market opens', E.out3(seg(lt, 0, 0.3)), { size: 84 });
      const up = E.cam(seg(t, tOpen - 0.2, tOpen + 0.3));
      CA.draw({ view: VIEW, reveal: NP + E.out3(seg(t, tOpen + 0.05, tSome + 0.5)) });
      CA.level(P_CLOSE, seg(t, tSome - 0.1, tSome + 0.3), { from: NP - 1, color: C.muted, alpha: 0.9 });
      chartShutter(CA, NP - 0.45, 1 - up, t, { closed: 1, news: seg(t, tNews6 - 0.1, tNews6 + 0.25) });
      if (t > tSome - 0.05) { const r = rise(t, tSome - 0.05); chip('Closed ' + P_CLOSE.toFixed(1), CA.inner.x + CA.inner.w - 8, CA.Y(P_CLOSE) + 70 + r.dy, { f: FONT.mono(700), size: 40, align: 'right', bg: C.ink, fg: C.desk, alpha: r.a }); }
      if (t > tSome + 0.2) { const r = rise(t, tSome + 0.2); chip('Opened 108.0', CA.X(NP) - 30, CA.Y(GAPC.o) - 120 + r.dy, { f: FONT.mono(700), size: 44, align: 'right', bg: C.amber, fg: C.desk, alpha: r.a }); }
    } });
  cue(tNews6, 'pop', { gain: 0.22 }); cue(tOpen - 0.15, 'slide', { dur: 0.45, gain: 0.2 }); cue(tSome + 0.2, 'tock', { gain: 0.2 });

  // ---------- 7. GAP: camera push, amber zone on the empty space, stamp "A gap"
  add({ id: 'G7', at: tOn - 0.06, note: 'same chart; camera pushes in; three more candles form; amber zone fills the empty space on "empty space"; stamp "A gap" on "gap"',
    draw(lt, d, t) {
      fillAll(C.desk); const z = E.cam(seg(t, tOn, tOn + 1.2)), v = CA.mix(VIEW, PUSH, z);
      CA.draw({ view: v, reveal: NP + 1 + 3 * E.inout3(seg(t, tOn + 0.1, tEmpty - 0.1)) });
      CA.zone(G_LO, GAPC.l, NP - 1.35, NP + 3.4, seg(t, tEmpty - 0.12, tEmpty + 0.5), {});
      if (t > tEmpty) { const r = rise(t, tEmpty); text('Empty space', CA.X(NP + 1), CA.Y((G_LO + GAPC.l) / 2) + 16 + r.dy, { f: FONT.sans(800), size: 46, color: C.amber, align: 'center', alpha: r.a }); }
      stamp('A gap', tGap - 0.08, t, { x: 360, y: 300, size: 96 });
    } });
  cue(tEmpty, 'slide', { dur: 0.4, gain: 0.16 }); cue(tGap, 'slam', { gain: 0.3 });

  // ---------- 8. NOBODY TRADED: close view; trade dots in the candles; inside the gap, rungs with "0 trades"
  const RUNGS = [105, 106, 107];
  add({ id: 'E8', at: tNobody - 0.06, note: 'close view of the gap; amber trade dots fill each candle (trades happened there); inside the gap, price rungs 105/106/107 each get a "0 trades" chip on "Nobody", "prices", "inside"',
    draw(lt, d, t) {
      fillAll(C.desk); header('INSIDE THE GAP', 'No trades here', E.out3(seg(lt, 0, 0.3)), { size: 84 });
      CA.draw({ view: ZOOM, reveal: NP + 4, priceTag: false });
      CA.zone(G_LO, GAPC.l, NP - 1.35, NP + 3.4, 1, {});
      [7, 8, 9, 10, 11, 12].forEach((i, k) => tradeDots(CA, DA[i], seg(t, tNobody - 0.05 + k * 0.08, tNobody + 0.9 + k * 0.08), i));
      RUNGS.forEach((p, k) => {
        const t0 = [tNobody, tPrices, tInside][k] - 0.1, a = E.out3(seg(t, t0, t0 + 0.25)); if (a <= 0) return;
        ctx.save(); CA.clip(); ctx.globalAlpha = a; ctx.setLineDash([10, 10]); line([[CA.X(NP - 1.3), CA.Y(p)], [CA.X(NP + 3.3), CA.Y(p)]], C.amber, 3); ctx.restore();
        text(String(p), CA.X(NP - 1.15), CA.Y(p) - 14, { f: FONT.mono(700), size: 40, color: C.amber, alpha: a });
        chip('0 trades', CA.inner.x + CA.inner.w - 12, CA.Y(p) - 2, { f: FONT.sans(800), size: 40, align: 'right', bg: C.ink, fg: C.desk, alpha: a });
      });
    } });
  cue(tNobody, 'tock', { gain: 0.2 }); cue(tPrices, 'tock', { gain: 0.2 }); cue(tInside, 'tock', { gain: 0.2 });

  // ---------- 9. FILL? two mini charts: one comes back and fills the gap, one keeps going
  add({ id: 'F9', at: tPriceM - 0.08, trans: 'wipe', note: 'wipe; two hypothetical mini charts with the same gap; top: price comes back down into the gap on "fill" ("Came back"); bottom: price keeps going up on "may not" ("Didn\'t come back")',
    draw(lt, d, t) {
      fillAll(C.desk);
      const rf = NP + 1 + 3 * E.inout3(seg(t, tFill - 0.5, tFill + 0.6)), rk = NP + 1 + 3 * E.inout3(seg(t, tOr, tNot + 0.4));
      CF.draw({ view: MINI, reveal: rf }); CK.draw({ view: MINI, reveal: rk });
      const filled = seg(rf, NP + 3.4, NP + 4);
      CF.zone(G_LO, GAPC.l, NP - 1.35, NP + 3.6, 1 - 0.7 * filled, {});
      CK.zone(G_LO, GAPC.l, NP - 1.35, NP + 3.6, 1, {});
      if (filled > 0.5) { const r = rise(t, tFill + 0.45); chip('Came back', CF.inner.x + 20, CF.Y(112.2) + r.dy, { f: FONT.sans(800), size: 46, align: 'left', bg: C.amber, fg: C.desk, alpha: r.a }); }
      if (rk > NP + 3.6) { const r = rise(t, tNot + 0.25); chip('Didn\u2019t come back', CK.inner.x + 20, CK.Y(112.2) + r.dy, { f: FONT.sans(800), size: 46, align: 'left', bg: C.ink, fg: C.desk, alpha: r.a }); }
    } });
  cue(tFill, 'slide', { dur: 0.6, gain: 0.16 }); cue(tNot, 'slide', { dur: 0.5, gain: 0.16 });

  // ---------- 10. QUESTION: teacher centred; a new chart, shutter rolls up on a gap down
  add({ id: 'Q10', at: tSo - 0.1, trans: 'fade', note: 'fade; teacher steps to the centre; a new hypothetical chart with the shutter down; on "this one" it rolls up to show a gap down; chips "Gap up?" / "Gap down?" on their words',
    draw(lt, d, t) {
      fillAll(C.desk);
      const up = E.cam(seg(t, tThis - 0.1, tThis + 0.4));
      CQ.draw({ view: QVIEW, reveal: QD.length + 2 * E.out3(seg(t, tThis + 0.1, tThis + 0.9)) });
      chartShutter(CQ, QD.length - 0.45, 1 - up, t, { closed: 1 });
      const a = rise(t, tUp - 0.1), b = rise(t, tDown - 0.1);
      chip('Gap up?', 300, 770 + a.dy, { f: FONT.serif(900, true), size: 64, align: 'center', bg: C.ink, fg: C.desk, alpha: a.a, pad: 24 });
      chip('Gap down?', 760, 770 + b.dy, { f: FONT.serif(900, true), size: 64, align: 'center', bg: C.amber, fg: C.desk, alpha: b.a, pad: 24 });
    } });
  cue(tThis, 'slide', { dur: 0.45, gain: 0.2 }); cue(tUp, 'tock', { gain: 0.2 }); cue(tDown, 'pop', { gain: 0.22 });

  const bubble = [
    { t: tA + 0.2, ...BUB, enter: true, look: 'cam' },
    { t: tIf + 0.2, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: tPriceM, ...BUB, look: 'cam', dur: 0.2 },
    { t: tSo + 0.3, x: 540, y: 470, r: 200, look: 'cam', dur: 0.5 },
  ];
  return { shots, cues, bubble };
}
