// tt-0015 "Great news came out. Why did the stock fall?": a price can already hold what people expect.
// Main device: a thought cloud of hopes with a star score. At a birthday the kid hopes for a bike (5 stars) and gets a
// skateboard (4 stars). The same cloud then floats over a hypothetical candle chart, fills while price climbs before the
// news, the news opens as a small gift box with 4 stars, and the cloud pops as price falls.
// Green/red = price direction only. Stars and the teaching pen are amber; the gift box is cool blue.
import { ctx, C, FONT, W, H, clamp, lerp, seg, E, rr, fillAll, text, chip, penStroke, penCircle, rise, measure, rnd, TAU } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { buildCandles, makeChart } from './core/chart.js';
import { BOX, BUB, header, stamp } from './core/scene.js';

const circ = (x, y, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
const box = (x, y, w, h, r, col, edge, lw = 3) => { rr(x, y, w, h, r); if (col) { ctx.fillStyle = col; ctx.fill(); } if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); } };
const line = (pts, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
const scene = (x, y, s, fn, a = 1, rot = 0) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); fn(); ctx.restore(); };
const PAPER = '#E9E1CF', INKD = '#2A2118', WOOD = '#8A6F52', WOODD = '#5C4A38', SKIN = '#C08D6E', SAND = '#C9B48A', BLUE = '#7FA7D9', BLUED = '#5F86B5', WALL = '#1B1F25';

// ---------------------------------------------------------------- stars, cloud, gift box, bike, skateboard
function star(cx, cy, r, fill, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.beginPath();
  for (let i = 0; i < 10; i++) { const q = -Math.PI / 2 + (i * Math.PI) / 5, rr2 = i % 2 ? r * 0.45 : r; ctx.lineTo(cx + Math.cos(q) * rr2, cy + Math.sin(q) * rr2); }
  ctx.closePath();
  if (fill > 0) { ctx.save(); ctx.clip(); ctx.fillStyle = C.amber; ctx.fillRect(cx - r, cy - r, 2 * r * clamp(fill), 2 * r); ctx.restore(); }
  ctx.lineWidth = Math.max(2, r * 0.12); ctx.strokeStyle = fill >= 1 ? C.amber : '#8A7B5E'; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
}
/** row of 5 stars; filled = how many are filled (fractional = the next one filling) */
function stars(cx, cy, r, filled, a = 1) { const g = r * 2.3; for (let i = 0; i < 5; i++) star(cx + (i - 2) * g, cy, r, clamp(filled - i), a); }
/** thought cloud centred at cx,cy (w x h), grown by k, with a bubble tail towards [tx,ty] */
function cloud(cx, cy, w, h, k, tail, a = 1) {
  if (k <= 0 || a <= 0) return; const s = lerp(0.6, 1, E.settle(clamp(k)));
  ctx.save(); ctx.globalAlpha *= a * clamp(k * 4);
  if (tail) { const [tx, ty] = tail; [0.86, 0.66, 0.46].forEach((u, i) => { const x = lerp(tx, cx, u), y = lerp(ty, cy + h * 0.3, u); circ(x, y, (10 + i * 7) * s, PAPER); }); }
  ctx.translate(cx, cy); ctx.scale(s, s);
  const puffs = [[-0.36, -0.12, 0.32], [-0.1, -0.3, 0.36], [0.22, -0.24, 0.34], [0.4, 0.02, 0.3], [0.18, 0.22, 0.32], [-0.18, 0.24, 0.32], [-0.42, 0.12, 0.26]];
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; puffs.forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x * w, y * h + 8, r * h * 1.05, 0, TAU); ctx.fill(); });
  ctx.fillStyle = PAPER; puffs.forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x * w, y * h, r * h * 1.05, 0, TAU); ctx.fill(); });
  box(-w * 0.42, -h * 0.3, w * 0.84, h * 0.6, h * 0.2, PAPER);
  ctx.restore();
}
/** cloud popping: little bubbles fly out and fade (k 0..1) */
function cloudPop(cx, cy, w, h, k) {
  if (k <= 0 || k >= 1) return;
  for (let i = 0; i < 16; i++) { const q = (i / 16) * TAU + rnd(i) * 0.4, d = E.out3(k) * (w * 0.5 + rnd(i + 5) * 120); circ(cx + Math.cos(q) * d, cy + Math.sin(q) * d * (h / w + 0.3), (10 + rnd(i + 9) * 16) * (1 - k), `rgba(233,225,207,${0.9 * (1 - k)})`); }
}
/** gift box, origin = bottom centre. lidDy/lidRot move the lid; shake = small wobble */
function gift(x, y, s, { lidDy = 0, lidRot = 0, lidA = 1, shake = 0, inside = false } = {}) {
  scene(x, y, s, () => {
    ctx.rotate(shake * 0.03);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(0, 8, 210, 20, 0, 0, TAU); ctx.fill();
    if (inside) box(-180, -300, 360, 30, 4, '#3D5470');
    box(-180, -290, 360, 290, 10, BLUE); box(-180, -290, 70, 290, 10, BLUED);
    box(-24, -290, 48, 290, 0, C.amber);
    if (lidA > 0) scene(0, -290 + lidDy, 1, () => {
      box(-196, -64, 392, 70, 10, BLUE); box(-196, -64, 80, 70, 10, BLUED); box(-26, -64, 52, 70, 0, C.amber);
      ctx.fillStyle = C.amber; ctx.beginPath(); ctx.ellipse(-46, -82, 52, 30, -0.35, 0, TAU); ctx.ellipse(46, -82, 52, 30, 0.35, 0, TAU); ctx.fill(); circ(0, -74, 22, '#D99A2B');
    }, lidA, lidRot);
  });
}
function bike(x, y, s, p, col = INKD) {
  scene(x, y, s, () => {
    const wheel = (cx) => { const pts = []; for (let i = 0; i <= 36; i++) { const q = (i / 36) * TAU; pts.push([cx + Math.cos(q) * 46, Math.sin(q) * 46]); } return pts; };
    penStroke(wheel(-70), E.pen(seg(p, 0, 0.35)), col, 7, 11); penStroke(wheel(70), E.pen(seg(p, 0.15, 0.5)), col, 7, 12);
    penStroke([[-70, 0], [-14, -62], [44, -62], [70, 0]], E.pen(seg(p, 0.45, 0.75)), col, 7, 13);
    penStroke([[-14, -62], [6, 0], [44, -62]], E.pen(seg(p, 0.6, 0.85)), col, 6, 14);
    penStroke([[44, -62], [36, -90], [56, -92]], E.pen(seg(p, 0.75, 0.95)), col, 6, 15);
    penStroke([[-24, -66], [-4, -66]], E.pen(seg(p, 0.85, 1)), col, 8, 16);
  });
}
function skateboard(x, y, s, rot = 0) {
  scene(x, y, s, () => {
    box(-170, -26, 340, 52, 26, SAND); box(-150, -6, 300, 10, 5, C.amber);
    [[-110, 30], [110, 30]].forEach(([wx, wy]) => { box(wx - 40, wy - 6, 80, 12, 4, '#8A8F96'); circ(wx - 32, wy + 14, 16, C.ink); circ(wx + 32, wy + 14, 16, C.ink); });
  }, 1, rot);
}
// ---------------------------------------------------------------- the kid (origin = head centre)
function kid(x, y, s, t, mood = 1) {
  scene(x, y, s, () => {
    box(-170, 80, 340, 320, 70, '#3A4652'); box(-26, 64, 52, 40, 8, '#A97A5F');
    circ(-86, 6, 20, '#B07E60'); circ(86, 6, 20, '#B07E60');
    circ(0, 0, 90, SKIN);
    ctx.fillStyle = '#17130F'; ctx.beginPath(); ctx.moveTo(-90, -6); ctx.bezierCurveTo(-96, -86, -20, -112, 30, -98); ctx.bezierCurveTo(80, -88, 96, -50, 90, -8); ctx.bezierCurveTo(70, -50, 30, -60, -10, -56); ctx.bezierCurveTo(-46, -52, -70, -36, -90, -6); ctx.fill();
    // party hat
    ctx.save(); ctx.translate(12, -78); ctx.rotate(0.12 + Math.sin(t * 2.4) * 0.03);
    ctx.fillStyle = BLUE; ctx.beginPath(); ctx.moveTo(-58, 0); ctx.lineTo(58, 0); ctx.lineTo(4, -150); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip(); [-30, -70, -110].forEach((yy) => line([[-70, yy + 18], [70, yy - 18]], C.ink, 9)); ctx.restore();
    circ(4, -152, 18, C.amber); ctx.restore();
    // face
    const blink = ((t + 0.4) % 3.3) < 0.13 ? 0.15 : 1;
    [-32, 32].forEach((ex) => { ctx.fillStyle = '#2A1C14'; ctx.beginPath(); ctx.ellipse(ex, -4, 9, 11 * blink, 0, 0, TAU); ctx.fill(); });
    const bt = lerp(4, -2, mood);                                     // brows: tilt in a little when let down
    line([[-48, -32 + bt * 0.2], [-18, -36 - bt]], '#17130F', 6); line([[18, -36 - bt], [48, -32 + bt * 0.2]], '#17130F', 6);
    circ(-50, 24, 13, 'rgba(217,120,100,0.35)'); circ(50, 24, 13, 'rgba(217,120,100,0.35)');
    if (mood > 0.55) { const o = (mood - 0.55) / 0.45; ctx.fillStyle = '#5B2A24'; ctx.beginPath(); ctx.moveTo(-34, 30); ctx.quadraticCurveTo(0, 30 + 50 * o, 34, 30); ctx.quadraticCurveTo(0, 36 + 6 * o, -34, 30); ctx.fill(); }
    else { const c = lerp(-4, 16, mood / 0.55); line([[-28, 40], [0, 40 + c], [28, 38]], '#5B2A24', 6); }
  });
}
/** the party room: wall, bunting. Everything else is drawn by the shot. */
function room(t, bunting = true) {
  fillAll(WALL);
  const g = ctx.createRadialGradient(540, 700, 60, 540, 700, 900); g.addColorStop(0, 'rgba(242,181,68,0.10)'); g.addColorStop(1, 'rgba(242,181,68,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (!bunting) return;
  const sag = (x) => 200 + 60 * Math.sin((x / W) * Math.PI);
  line(Array.from({ length: 21 }, (_, i) => [i * 54, sag(i * 54)]), '#4A5058', 3);
  for (let i = 0; i < 11; i++) { const x = 30 + i * 100, y = sag(x), sw = Math.sin(t * 1.8 + i) * 4; ctx.fillStyle = [SAND, C.ink, BLUE][i % 3]; ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.moveTo(x - 30, y); ctx.lineTo(x + 30, y + 2); ctx.lineTo(x + sw, y + 62); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; }
}
function table() { box(-40, 1080, W + 80, 30, 0, WOOD); box(-40, 1110, W + 80, 900, 0, '#4E3F31'); line([[-40, 1110], [W + 40, 1110]], WOODD, 4); }

// ---------------------------------------------------------------- chart scenario (hypothetical daily candles)
const PRE = buildCandles({ start: 100, seed: 7, legs: [{ to: 101.8, n: 3 }, { to: 99.6, n: 3 }, { to: 101.2, n: 2 }, { to: 112, n: 6, counter: 0.12 }] }).candles;
const NI = PRE.length;                                              // news-day candle index
const CLIMB0 = 8;                                                   // first candle of the climb
const NEWS = [{ o: 111.6, h: 112.3, l: 107.5, c: 107.9 }, { o: 107.9, h: 108.5, l: 105.2, c: 105.7 }];
const DATA = [...PRE.map((c) => ({ ...c })), ...NEWS].map((c, i) => ({ ...c, i, v: c.v ?? 1 }));
const CH = makeChart(DATA, BOX, { decimals: 0 });
const VIEW = { i0: -0.8, i1: NI + 3.4, lo: 95, hi: 121 };
const PUSH = { i0: 5.2, i1: NI + 3.0, lo: 95, hi: 121 };
const WIDE = { i0: -0.8, i1: NI + 2.6, lo: 94, hi: 117 };
const CW = 360, CHH = 190;                                          // chart cloud size

/** highest price around reveal r (for floating the cloud above it) */
function highAt(r) { const i = Math.max(0, Math.min(DATA.length - 1, Math.ceil(r) - 1)); return Math.max(...DATA.slice(Math.max(0, i - 1), i + 1).map((c) => c.h)); }
function cloudPos(ch, r) { const i = Math.max(0, Math.ceil(r) - 1); return { i, x: clamp(ch.X(i) - 40, ch.inner.x + CW / 2 + 10, ch.inner.x + ch.inner.w - CW / 2 - 10), y: Math.max(ch.box.y + 150, ch.Y(highAt(r)) - 190) }; }
function chartCloud(ch, r, k, filled, a = 1) {
  const { i, x, y } = cloudPos(ch, r);
  cloud(x, y, CW, CHH, k, [ch.X(i), ch.Y(highAt(r)) - 30], a);
  if (k > 0.5) { const q = seg(k, 0.5, 1) * a; text('Hopes', x, y - 22, { f: FONT.sans(800), size: 40, color: INKD, align: 'center', alpha: q }); stars(x, y + 36, 24, filled, q); }
  return { x, y };
}
function newsLine(ch, k) {
  if (k <= 0) return; const x = ch.X(NI);
  ctx.save(); ch.clip(); ctx.globalAlpha = E.out3(k); ctx.setLineDash([12, 12]); line([[x, ch.inner.y + 10], [x, ch.inner.y + ch.inner.h]], C.muted, 3); ctx.restore();
  const r = rise(k, 0, 1); chip('News day', x - 70, ch.box.y + ch.box.h - 64 + r.dy, { f: FONT.sans(800), size: 36, align: 'right', bg: C.ink, fg: C.desk, alpha: r.a });
}
/** small gift box sitting on the news-day line; open 0..1 pops the lid and raises the result card */
function newsGift(ch, k, open = 0, circleK = 0) {
  if (k <= 0) return; const x = ch.X(NI), y = ch.box.y + ch.box.h - 30;
  gift(x, y, 0.3 * E.settle(clamp(k)), { lidDy: -260 * E.out3(open), lidRot: -0.6 * E.out3(open), lidA: 1 - seg(open, 0.5, 1), inside: open > 0 });
  const c = E.out3(seg(open, 0.25, 1)); if (c <= 0) return;
  const cy = lerp(y - 60, y - 170, c), cx = clamp(x, ch.inner.x + 170, ch.inner.x + ch.inner.w - 160);
  scene(cx, cy, lerp(0.7, 1, c), () => {
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(-150, -74, 310, 160, 12); ctx.fill(); box(-155, -82, 310, 160, 12, PAPER);
    text('Good', 0, -18, { f: FONT.serif(900, true), size: 54, color: INKD, align: 'center' });
    stars(0, 40, 22, 4);
  }, c);
  if (circleK > 0) penCircle(cx + 2 * 22 * 2.3, cy + 40, 36, 34, E.pen(circleK), C.amber, 6, 21);
  return { cx, cy };
}

export function buildShots() {
  const shots = [], cues = [], add = (s) => shots.push(s), cue = (t, type, o = {}) => cues.push({ t, type, ...o });
  const tFall = Wd('fall', 0);
  const tPic = L(1), tEvery = Wd('everyone', 1), tBike = Wd('bike', 1);
  const tYou = L(2), tOpen = Wd('open', 2), tQuick = Wd('quick', 2);
  const tA3 = L(3), tSkate = Wd('skateboard', 3), tGood3 = Wd('good', 3), tHoped = Wd('hoped', 3), tMore = Wd('more', 3);
  const tA4 = L(4), tExpect = Wd('expect', 4);
  const tHere = L(5), tGreat = Wd('great', 5), tClimbed = Wd('climbed', 5), tEarly = Wd('early', 5);
  const tThen = L(6), tCame = Wd('came', 6), tGood6 = Wd('good', 6), tNot6 = Wd('not', 6), tHoped6 = Wd('hoped', 6);
  const tFewer = L(7), tBuyers = Wd('buyers', 7), tSellers = Wd('sellers', 7), tFell = Wd('fell', 7);
  const tIts = L(8), tBad = Wd('bad', 8), tBetter = Wd('better', 8);
  const tCare = L(9), tPrice9 = Wd('price', 9), tMove = Wd('move', 9), tMany = Wd('many', 9), tReasons = Wd('reasons', 9), tOnce = Wd('once', 9);
  const tNext = L(10), tAsk = Wd('ask', 10);

  // ---------- 0. HOOK: confetti over a split-flap price board; on "fall" it flips down to 46.00
  const CONF = Array.from({ length: 80 }, (_, i) => ({ a: -1.25 + (rnd(i) - 0.5) * 0.9, v: 1500 + rnd(i + 3) * 900, c: [C.amber, C.ink, BLUE, SAND][i % 4], r: rnd(i + 7) * TAU, w: 14 + rnd(i + 11) * 12 }));
  add({ id: 'H0', at: 0, noBubble: true, note: 'party popper fires (confetti already flying in frame 0) under a "GREAT NEWS!" banner; split-flap board 50.00 (Hypothetical example); on "fall" the tiles flip to 46.00 in red with a red down arrow',
    draw(lt, d, t) {
      fillAll(C.desk);
      const g = ctx.createRadialGradient(540, 820, 50, 540, 820, 800); g.addColorStop(0, 'rgba(242,181,68,0.10)'); g.addColorStop(1, 'rgba(242,181,68,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const sw = Math.sin(t * 2.2) * 0.015;
      scene(170, 1290, 1, () => { ctx.fillStyle = SAND; ctx.beginPath(); ctx.moveTo(-40, 50); ctx.lineTo(40, 70); ctx.lineTo(60, -90); ctx.lineTo(-10, -100); ctx.closePath(); ctx.fill(); line([[-20, 20], [44, 30]], C.amber, 10); line([[-6, -40], [52, -30]], C.amber, 10); }, 1, 0.35);
      const tc = t + 0.35;
      CONF.forEach((p, i) => {
        const tt = tc * (0.85 + rnd(i + 13) * 0.3), x = 200 + Math.cos(p.a) * p.v * 0.55 * tt + Math.sin(tt * 3 + i) * 30, y = 1190 + Math.sin(p.a) * p.v * tt + 900 * tt * tt;
        if (y > 1380 || x > 1100) return;
        ctx.save(); ctx.translate(x, y); ctx.rotate(p.r + tt * 6); ctx.scale(1, Math.cos(tt * 7 + i)); ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -5, p.w, 10); ctx.restore();
      });
      line([[40, 250], [540, 300], [1040, 250]], '#4A5058', 3);
      scene(540, 300, 1, () => { box(-400, 0, 800, 170, 14, PAPER); text('GREAT NEWS!', 0, 118, { f: FONT.serif(900, true), size: 104, color: INKD, align: 'center' }); }, 1, sw);
      const bx = 110, by = 620, bw = 860, bh = 420;
      box(bx, by, bw, bh, 26, C.panel, C.panelEdge, 3);
      text('Hypothetical example', bx + 34, by + 56, { f: FONT.sans(700), size: 30, color: C.muted });
      text('STOCK PRICE', bx + bw - 34, by + 56, { f: FONT.mono(600), size: 30, color: C.muted, align: 'right', spacing: 2 });
      const oldS = '50.00', newS = '46.00', tw = 140, gap = 14, x0 = 540 - (5 * tw + 4 * gap) / 2, ty = by + 110, th = 250;
      for (let i = 0; i < 5; i++) {
        const x = x0 + i * (tw + gap), u = seg(t, tFall - 0.12 + i * 0.05, tFall + 0.16 + i * 0.05), isNew = u >= 0.5, ch = isNew ? newS[i] : oldS[i], changed = oldS[i] !== newS[i];
        const sy = changed ? Math.abs(Math.cos(u * Math.PI)) : 1;
        box(x, ty, tw, th, 14, '#0B0D0F');
        ctx.save(); ctx.translate(x + tw / 2, ty + th / 2); ctx.scale(1, Math.max(0.02, sy));
        text(ch, 0, 62, { f: FONT.mono(700), size: 180, color: isNew ? C.bear : C.ink, align: 'center' }); ctx.restore();
        line([[x + 4, ty + th / 2], [x + tw - 4, ty + th / 2]], C.desk, 4);
      }
      if (t > tFall + 0.3) { const r = rise(t, tFall + 0.3); scene(540, 1130 + r.dy, 1, () => { ctx.fillStyle = C.bear; ctx.beginPath(); ctx.moveTo(-60, -40); ctx.lineTo(60, -40); ctx.lineTo(0, 40); ctx.closePath(); ctx.fill(); }, r.a); }
    } });
  cue(0.02, 'pop', { gain: 0.3 }); cue(tFall - 0.1, 'slide', { dur: 0.35, gain: 0.18 }); cue(tFall + 0.15, 'tock', { gain: 0.22 });

  // ---------- 1. BIKE: birthday table, the box shakes; "A bike!" bubbles; thought cloud with a bike + 5 stars
  const SAY = [[200, 470, -0.05], [190, 760, 0.04], [890, 820, -0.04]];
  add({ id: 'B1', at: tPic - 0.06, noBubble: true, note: 'birthday table: kid in a party hat behind a big blue gift box that shakes; three "A bike!" speech bubbles on "Everyone"; thought cloud with a pen-drawn bike and 5 stars on "bike"',
    draw(lt, d, t) {
      room(t);
      kid(540, 545, 1, t, 1);
      gift(540, 1095, 1, { shake: Math.sin(t * 18) * (0.6 + 0.4 * Math.sin(t * 3)) });
      table();
      SAY.forEach(([x, y, rot], i) => { const k = E.out3(seg(t, tEvery - 0.1 + i * 0.18, tEvery + 0.15 + i * 0.18)); if (k <= 0) return;
        scene(x, y, lerp(0.7, 1, k), () => { box(-120, -50, 240, 100, 40, C.ink); ctx.fillStyle = C.ink; ctx.beginPath(); ctx.moveTo(i === 2 ? -40 : 30, 40); ctx.lineTo(i === 2 ? -70 : 70, 84); ctx.lineTo(i === 2 ? -6 : 0, 44); ctx.fill(); text('A bike!', 0, 16, { f: FONT.serif(900, true), size: 50, color: C.desk, align: 'center' }); }, k, rot); });
      const ck = seg(t, tBike - 0.25, tBike + 0.2);
      cloud(800, 390, 340, 230, ck, [665, 460]);
      if (ck > 0.4) bike(800, 390, 0.95, seg(t, tBike - 0.05, tBike + 0.6));
      stars(800, 468, 18, 5 * seg(t, tBike + 0.2, tBike + 0.6), seg(t, tBike + 0.1, tBike + 0.25));
    } });
  cue(tEvery, 'pop', { gain: 0.16 }); cue(tEvery + 0.18, 'pop', { gain: 0.14 }); cue(tEvery + 0.36, 'pop', { gain: 0.14 }); cue(tBike, 'zip', { gain: 0.14 });

  // ---------- 2. GUESS: closer on the box, hands on the lid; "Happy or not?" + timer
  add({ id: 'G2', at: tYou - 0.06, noBubble: true, note: 'closer framing on the box; two hands on the lid, the lid lifts a crack and wiggles on "open"; chip "Happy or not?" with an amber timer that runs out in the pause',
    draw(lt, d, t) {
      const z = lerp(1.15, 1.2, E.cam(seg(lt, 0, d)));
      ctx.save(); ctx.translate(540, 440); ctx.scale(z, z); ctx.translate(-540, -300);
      room(t, false); kid(540, 545, 1, t, 1);
      const lift = E.out3(seg(t, tOpen - 0.1, tOpen + 0.3)) * 26 + Math.max(0, Math.sin(t * 16)) * 8 * seg(t, tOpen, tOpen + 0.3);
      gift(540, 1095, 1, { lidDy: -lift, lidRot: Math.sin(t * 9) * 0.02 });
      [-1, 1].forEach((sd) => scene(540 + sd * 205, 830 - lift, 1, () => { ctx.fillStyle = SKIN; ctx.beginPath(); ctx.ellipse(0, 0, 44, 34, sd * 0.5, 0, TAU); ctx.fill(); box(-sd * 10 - 24, 10, 48, 120, 22, '#3A4652'); }));
      table(); ctx.restore();
      chip('Happy or not?', 70, 300, { f: FONT.serif(900, true), size: 80, bg: C.ink, fg: C.desk, pad: 26 });
      const tk = 1 - seg(t, tQuick, L(3) - 0.15); box(70, 382, 520, 14, 7, '#2A3139'); if (tk > 0.01) box(70, 382, 520 * tk, 14, 7, C.amber);
    } });
  cue(tOpen, 'tock', { gain: 0.18 }); cue(tQuick, 'tock', { gain: 0.2 });

  // ---------- 3. GIFT: lid flies off, a skateboard rises; "Got" 4 stars vs "Hoped" 5 stars; the smile flattens
  add({ id: 'S3', at: tA3 - 0.12, noBubble: true, note: 'table again; lid flies off, a skateboard rises out of the box on "skateboard"; "Got" + 4 stars on "Good gift"; the bike cloud keeps 5 stars and gets "Hoped" on "hoped"; the kid\'s smile flattens on "more"',
    draw(lt, d, t) {
      room(t);
      const mood = lerp(1, 0.25, E.inout3(seg(t, tHoped, tMore + 0.3)));
      kid(540, 545, 1, t, mood);
      const off = E.out3(seg(t, tA3 - 0.1, tA3 + 0.4));
      const mv = E.inout3(seg(t, tSkate + 0.1, tSkate + 0.6)), up = E.out3(seg(t, tSkate - 0.3, tSkate + 0.35)), sx = lerp(540, 250, mv), sy = lerp(980, 640, up), srot = lerp(0, -0.42, mv);
      gift(540, 1095, 1, { lidDy: -700 * off, lidRot: -1.2 * off, lidA: 1 - seg(off, 0.6, 1), inside: true });
      ctx.save(); if (mv < 0.5) { ctx.beginPath(); ctx.rect(0, 0, W, 808); ctx.clip(); } skateboard(sx, sy, 0.95, srot); ctx.restore();
      table();
      cloud(800, 410, 340, 230, 1, [665, 470]);
      bike(800, 400, 0.95, 1); stars(800, 488, 18, 5);
      if (t > tGood3 - 0.1) { const r = rise(t, tGood3 - 0.1); chip('Got', 220, 860 + r.dy, { f: FONT.sans(800), size: 50, align: 'center', bg: C.ink, fg: C.desk, alpha: r.a }); stars(220, 950 + r.dy, 24, 4, r.a); }
      if (t > tHoped - 0.1) { const r = rise(t, tHoped - 0.1); chip('Hoped', 800, 256 + r.dy, { f: FONT.sans(800), size: 50, align: 'center', bg: C.amber, fg: C.desk, alpha: r.a }); }
    } });
  cue(tA3 - 0.05, 'zip', { gain: 0.16 }); cue(tSkate, 'pop', { gain: 0.2 }); cue(tGood3, 'tock', { gain: 0.18 }); cue(tHoped, 'tock', { gain: 0.18 });

  // ---------- 4. CHART: hypothetical candles, sideways; the thought cloud appears over the price on "expect"
  add({ id: 'C4', at: tA4 - 0.06, trans: 'wipe', note: 'wipe; header "A STOCK CHART / Hopes are in the price"; hypothetical daily candles drifting sideways; the thought cloud ("Hopes", 3 stars) appears over the price on "expect"; teacher enters',
    draw(lt, d, t) {
      fillAll(C.desk); header('A STOCK CHART', 'Hopes are in the price', E.out3(seg(lt, 0, 0.3)), { size: 76 });
      const r = lerp(4, CLIMB0, E.inout3(seg(t, tA4, tExpect)));
      const CLOSE = { i0: -0.8, i1: CLIMB0 + 1.2, lo: 97.5, hi: 104.5 };
      CH.draw({ view: CH.mix(CLOSE, VIEW, E.cam(seg(t, tA4 + 0.6, tExpect - 0.1))), reveal: r });
      chartCloud(CH, r, seg(t, tExpect - 0.25, tExpect + 0.2), 3 * seg(t, tExpect, tExpect + 0.6));
    } });
  cue(tExpect, 'zip', { gain: 0.14 });

  // ---------- 5. CLIMB: news-day line + gift box; price climbs early while the cloud fills to 5 stars
  add({ id: 'C5', at: tHere - 0.06, note: 'same chart; "News day" dashed line + small gift box on "Here"; candles climb 101 -> 112 while the cloud rises with price and fills to 5 stars on "great news"; amber pen line "Before the news" under the climb on "climbed early"',
    draw(lt, d, t) {
      fillAll(C.desk); header('BEFORE THE NEWS', 'Hopes push price up', 1, { size: 76 });
      const r = lerp(CLIMB0, NI, E.inout3(seg(t, tHere + 0.3, tEarly + 0.3)));
      CH.draw({ view: VIEW, reveal: r });
      newsLine(CH, seg(t, tHere - 0.1, tHere + 0.3)); newsGift(CH, seg(t, tHere, tHere + 0.4));
      chartCloud(CH, r, 1, 3 + 2 * seg(t, tGreat - 0.1, tGreat + 0.5));
      const bk = seg(t, tClimbed - 0.1, tEarly + 0.2);
      if (bk > 0) { ctx.save(); CH.clip(); penStroke([[CH.X(CLIMB0 - 0.4), CH.Y(PRE[CLIMB0].l) + 60], [CH.X(NI - 1), CH.Y(PRE[NI - 1].l) + 70]], E.pen(bk), C.amber, 7, 31); ctx.restore();
        const rr2 = rise(t, tEarly - 0.1); chip('Before the news', CH.X(0.3), CH.Y(108) + rr2.dy, { f: FONT.sans(800), size: 40, align: 'left', bg: C.amber, fg: C.desk, alpha: rr2.a }); }
    } });
  cue(tHere, 'pop', { gain: 0.16 }); cue(tGreat, 'tock', { gain: 0.16 }); cue(tClimbed, 'slide', { dur: 0.6, gain: 0.14 });

  // ---------- 6. NEWS: push in; the gift box opens: "Good" with 4 stars; pen circle on the missing star
  add({ id: 'N6', at: tThen - 0.06, note: 'camera pushes towards the news day; the small gift box opens on "came": card "Good" with 4 stars on "Good"; cloud still shows 5; pen circle on the empty 5th star on "not as good"',
    draw(lt, d, t) {
      fillAll(C.desk);
      const v = CH.mix(VIEW, PUSH, E.cam(seg(t, tThen, tThen + 1.2)));
      CH.draw({ view: v, reveal: NI });
      newsLine(CH, 1);
      newsGift(CH, 1, seg(t, tCame - 0.15, tCame + 0.5), seg(t, tNot6 - 0.1, tHoped6 + 0.2));
      chartCloud(CH, NI, 1, 5);
    } });
  cue(tCame, 'pop', { gain: 0.2 }); cue(tNot6, 'tock', { gain: 0.16 });

  // ---------- 7. FALL: cloud pops; red news-day candles; "Fewer new buyers" / "More sellers"
  add({ id: 'F7', at: tFewer - 0.06, note: 'same pushed view; the cloud pops into small bubbles on "Fewer"; news-day candles form red from 111.6 down to 105.7; chips "Fewer new buyers" on "buyers" and "More sellers" on "sellers"; red price tag on "fell"',
    draw(lt, d, t) {
      fillAll(C.desk);
      const r = NI + 2 * E.inout3(seg(t, tFewer + 0.2, tFell + 0.2));
      CH.draw({ view: PUSH, reveal: r });
      newsLine(CH, 1);
      const pk = seg(t, tFewer - 0.05, tFewer + 0.45);
      if (pk < 0.15) chartCloud(CH, NI, 1, 5, 1 - pk / 0.15);
      const cp = cloudPos(CH, NI); cloudPop(cp.x, cp.y, CW, CHH, pk);
      newsGift(CH, 1, 1);
      if (t > tBuyers - 0.15) { const q = rise(t, tBuyers - 0.15); chip('Fewer new buyers', CH.box.x + 34, 560 + q.dy, { f: FONT.sans(800), size: 46, bg: C.ink, fg: C.desk, alpha: q.a }); }
      if (t > tSellers - 0.1) { const q = rise(t, tSellers - 0.1); chip('More sellers', CH.box.x + 34, 650 + q.dy, { f: FONT.sans(800), size: 46, bg: C.ink, fg: C.desk, alpha: q.a }); }
    } });
  cue(tFewer, 'pop', { gain: 0.2 }); cue(tBuyers, 'tock', { gain: 0.14 }); cue(tSellers, 'tock', { gain: 0.14 }); cue(tFell, 'thud', { gain: 0.26 });

  // ---------- 8. SEND: "Good or bad?" struck through; stamp "Better than expected?"; 5 vs 4 stars callback
  add({ id: 'K8', at: tIts - 0.06, note: '"Good or bad?" in serif, pen strike on "bad"; stamp "Better than expected?" on "better" (the one stamp); small callback at the bottom: "Hoped" cloud 5 stars vs "Got" card 4 stars',
    draw(lt, d, t) {
      fillAll(C.desk);
      const a = rise(lt, 0.05);
      text('Good or bad?', 540, 620 + a.dy, { f: FONT.serif(900), size: 120, align: 'center', alpha: a.a, color: t > tBad + 0.2 ? C.muted : C.ink });
      const sk = seg(t, tBad - 0.05, tBad + 0.3); if (sk > 0) penStroke([[200, 588], [880, 572]], E.pen(sk), C.amber, 10, 41);
      stamp('Better than expected?', tBetter - 0.08, t, { x: 540, y: 860, size: 80, rot: -0.03 });
      const b = rise(lt, 0.3);
      cloud(300, 1150, 300, 170, b.a, null); text('Hoped', 300, 1132, { f: FONT.sans(800), size: 38, color: INKD, align: 'center', alpha: b.a }); stars(300, 1182, 18, 5, b.a);
      scene(780, 1150, 1, () => { box(-150, -80, 300, 160, 12, PAPER); text('Got', 0, -18, { f: FONT.sans(800), size: 38, color: INKD, align: 'center' }); stars(0, 32, 18, 4); }, b.a);
    } });
  cue(tBad, 'slide', { dur: 0.3, gain: 0.14 }); cue(tBetter, 'slam', { gain: 0.26 });

  // ---------- 9. CAREFUL: wide chart, reason tags pinned on their words; they wiggle together on "at once"
  const TAGS = [['Hopes', 11, 'h', -1, tPrice9], ['Other news', 2, 'h', -1, tMove], ['Future plans', NI, 'h', -1, tMany], ['Whole market', NI + 1, 'l', -1, tReasons]];
  add({ id: 'R9', at: tCare - 0.06, note: 'header "CAREFUL / Never just one reason"; wide view of the whole hypothetical chart; tags "Hopes", "Other news", "Future plans", "Whole market" pinned to candles on "price", "move", "many", "reasons"; all wiggle on "at once"',
    draw(lt, d, t) {
      fillAll(C.desk); header('CAREFUL', 'Never just one reason', 1, { size: 76 });
      CH.draw({ view: WIDE, reveal: NI + 2, priceTag: false });
      const wig = seg(t, tOnce - 0.1, tOnce + 0.5);
      TAGS.forEach(([lab, i, side, dir, t0], k) => {
        const q = rise(t, t0 - 0.1); if (q.a <= 0) return;
        const cd = DATA[i], px = CH.X(i), py = side === 'h' ? CH.Y(cd.h) - 14 : CH.Y(cd.l) + 14, ty = side === 'h' ? py - 110 : py + 180;
        const w = measure(lab, FONT.sans(800), 40) + 32, tx = clamp(px + dir * 40, CH.inner.x + (dir < 0 ? w : 0) + 8, CH.inner.x + CH.inner.w - (dir > 0 ? w : 0) - 8);
        ctx.save(); ctx.globalAlpha = q.a; line([[px, py], [tx + (dir < 0 ? -w / 2 : w / 2), ty]], C.amber, 3); circ(px, py, 7, C.amber); ctx.restore();
        scene(tx, ty + q.dy, 1, () => chip(lab, 0, 0, { f: FONT.sans(800), size: 40, align: dir < 0 ? 'right' : 'left', bg: C.amber, fg: C.desk }), q.a, Math.sin(wig * Math.PI * 3) * 0.06 * (1 - wig) * (k % 2 ? 1 : -1));
      });
    } });
  [tPrice9, tMove, tMany, tReasons].forEach((tt) => cue(tt, 'tock', { gain: 0.14 }));

  // ---------- 10. QUESTION: teacher centred; "Good news!" card and an empty thought cloud with "?"
  add({ id: 'Q10', at: tNext - 0.1, trans: 'fade', note: 'fade; teacher steps to the centre; below him a "Good news!" card (left) and an empty thought cloud (right); a big amber "?" lands in the cloud on "ask"',
    draw(lt, d, t) {
      fillAll(C.desk);
      const a = rise(lt, 0.2);
      scene(300, 1010 + a.dy, 1, () => { ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(-176, -86, 360, 180, 12); ctx.fill(); box(-180, -94, 360, 180, 12, PAPER); text('Good news!', 0, 12, { f: FONT.serif(900, true), size: 58, color: INKD, align: 'center' }); for (let i = 0; i < 2; i++) line([[-130, 46 + i * 24], [130 - i * 60, 46 + i * 24]], 'rgba(42,33,24,0.3)', 6); }, a.a, -0.04);
      cloud(770, 990, 330, 200, seg(lt, 0.3, 0.7), [560, 1060]);
      const q = E.out3(seg(t, tAsk - 0.15, tAsk + 0.2)); if (q > 0) scene(770, 1050, lerp(1.4, 1, q), () => text('?', 0, 0, { f: FONT.serif(900), size: 170, color: C.amber, align: 'center' }), q);
    } });
  cue(tAsk, 'pop', { gain: 0.2 });

  const bubble = [
    { t: tA4 + 0.25, ...BUB, enter: true, look: 'cam' },
    { t: tHere + 0.3, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: tIts, ...BUB, look: 'cam', dur: 0.2 },
    { t: tNext + 0.6, x: 540, y: 520, r: 210, look: 'cam', dur: 0.5 },
  ];
  return { shots, cues, bubble };
}
