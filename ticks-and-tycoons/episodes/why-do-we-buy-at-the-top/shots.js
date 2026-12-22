// tt-0020 "Everyone's buying it. Why do you want it too?": fear of missing out (FOMO), and why the urge to buy is strongest late in a climb.
// Main device: glowing yo-yos on strings (a crowd of hands hanging them from the top of the frame; one yo-yo hangs from the top of the chart
// and can go either way) + chat bubbles that pile up as the price climbs ("everyone talks").
// Not reused from recent Shorts: coins, trade cards, roller coasters, chalk signs, jugs, balance scale, dividing card, shutter, thought cloud,
// split screen, finger vote, headline-over-scene hook. Green/red = price direction only (candles, the two possible paths). All hypothetical.
import { ctx, C, FONT, W, H, clamp, lerp, seg, E, rr, text, chip, penStroke, penCircle, rise, measure, rnd, TAU } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { makeChart, buildCandles } from './core/chart.js';
import { BOX, BUB, BUB_CENTER, header, stamp, takeaway, possibleFuture } from './core/scene.js';

const SKIN = '#2E353D', SKINE = '#4A5058', SLEEVE = '#22272D', KID = '#343C45', KIDE = '#454E58', LOCK = '#191D22', LOCKE = '#262C33';
const YO = C.cool, YOD = '#4F6F98', PAPER = '#ECE6D9';
const box = (x, y, w, h, r, col, edge, lw = 3) => { rr(x, y, w, h, r); if (col) { ctx.fillStyle = col; ctx.fill(); } if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); } };
const line = (pts, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
const disc = (x, y, r, col, edge, lw = 3) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); if (col) { ctx.fillStyle = col; ctx.fill(); } if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); } };

// ---------------------------------------------------------------- yo-yo, hands, kids
/** a glowing yo-yo seen face-on; spin = angle of the stripe */
function yoyo(x, y, r, spin = 0, { a = 1, col = YO, glow = 1 } = {}) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a;
  if (glow > 0) { const g = ctx.createRadialGradient(x, y, r * 0.6, x, y, r * 2.1); g.addColorStop(0, 'rgba(127,167,217,' + (0.28 * glow) + ')'); g.addColorStop(1, 'rgba(127,167,217,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.1, 0, TAU); ctx.fill(); }
  disc(x, y, r, col, YOD, Math.max(2, r * 0.07));
  disc(x, y, r * 0.62, null, YOD, Math.max(1.5, r * 0.05));
  ctx.save(); ctx.translate(x, y); ctx.rotate(spin); line([[-r * 0.55, 0], [r * 0.55, 0]], 'rgba(236,230,217,0.55)', Math.max(2, r * 0.12)); ctx.restore();
  disc(x, y, r * 0.14, '#DDE6F2');
  ctx.restore();
}
/** a hand hanging down from above at (x, y = fingertips); arm goes up off-frame */
function hangingHand(x, y, s = 1, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  box(-34, -420, 68, 330, 30, SLEEVE, LOCKE, 3);          // sleeve
  box(-40, -118, 80, 100, 30, SKIN, SKINE, 3);            // palm
  for (let k = 0; k < 3; k++) box(-34 + k * 24, -30, 20, 44 - Math.abs(k - 1) * 6, 10, SKIN, SKINE, 2.5);   // fingers pinching
  box(26, -96, 22, 58, 11, SKIN, SKINE, 2.5);             // thumb
  ctx.restore();
}
/** hand + string + yo-yo. len = string length (bobs) */
function yoyoOnString(x, y, len, s, t, ph, a = 1) {
  if (a <= 0) return;
  const bob = len * (0.62 + 0.38 * Math.sin(t * 2.6 + ph));
  ctx.save(); ctx.globalAlpha *= a; line([[x, y + 6 * s], [x, y + bob]], 'rgba(236,230,217,0.75)', 2.5); ctx.restore();
  yoyo(x, y + bob + 30 * s, 30 * s, t * 9 + ph, { a });
  hangingHand(x, y, s, a);
}
/** your open hand reaching in from the left edge, palm up, fingers twitching */
function reachHand(x, y, t, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y);
  box(-560, -40, 470, 80, 36, SLEEVE, LOCKE, 3);
  box(-110, -48, 120, 92, 34, SKIN, SKINE, 3);
  for (let k = 0; k < 4; k++) { const tw = Math.sin(t * 7 + k * 0.9) * 6; ctx.save(); ctx.translate(0, -34 + k * 22); ctx.rotate(-0.12 + tw * 0.01); box(0, -9, 70 + (k === 1 || k === 2 ? 10 : 0), 18, 9, SKIN, SKINE, 2.5); ctx.restore(); }
  box(-50, -86, 26, 54, 12, SKIN, SKINE, 2.5);
  ctx.restore();
}
/** a simple round-head kid (neutral grey, no skin tone), optional yo-yo in the right hand */
function kid(x, y, s, t, { yo = 0, ph = 0, a = 1 } = {}) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  box(-48, -150, 96, 150, 34, KID, KIDE, 3);              // body
  disc(0, -196, 44, KID, KIDE, 3);                         // head
  disc(-14, -200, 5, PAPER); disc(14, -200, 5, PAPER);     // eyes
  ctx.beginPath(); ctx.arc(0, -186, 13, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = PAPER; ctx.lineWidth = 3; ctx.stroke();
  line([[40, -120], [70, -70]], KIDE, 14);                 // arm
  ctx.restore();
  if (yo > 0) { const hx = x + 70 * s, hy = y - 70 * s, len = 95 * s * (0.6 + 0.4 * Math.sin(t * 2.8 + ph)) * yo;
    ctx.save(); ctx.globalAlpha *= a * yo; line([[hx, hy], [hx, hy + len]], 'rgba(236,230,217,0.75)', 2); ctx.restore();
    yoyo(hx, hy + len + 16 * s, 17 * s, t * 9 + ph, { a: a * yo }); }
}
/** a chat bubble with a small tail */
function chat(x, y, str, k, { tail = -1, size = 38 } = {}) {
  if (k <= 0) return; const r = rise(k, 0, 1), w = measure(str, FONT.sans(800), size) + 44, h = size * 1.7;
  ctx.save(); ctx.globalAlpha *= r.a; ctx.translate(x, y - r.dy);
  box(-w / 2, -h / 2, w, h, h * 0.42, '#1E2329', C.faint, 3);
  ctx.beginPath(); ctx.moveTo(tail * w * 0.25 - 14, h / 2 - 2); ctx.lineTo(tail * w * 0.25 + 10, h / 2 + 22); ctx.lineTo(tail * w * 0.25 + 14, h / 2 - 2); ctx.closePath(); ctx.fillStyle = '#1E2329'; ctx.fill();
  text(str, 0, size * 0.36, { f: FONT.sans(800), size, align: 'center' });
  ctx.restore();
}
/** paper price tag on a string, swinging; rotation ang */
function tag(x, y, str, ang, { a = 1, size = 96 } = {}) {
  if (a <= 0) return; const w = measure(str, FONT.mono(700), size) + 70, h = size * 1.5;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(ang);
  line([[0, -40], [0, 0]], 'rgba(236,230,217,0.7)', 3);
  ctx.beginPath(); ctx.moveTo(-w / 2 + 30, 0); ctx.lineTo(w / 2 - 30, 0); ctx.lineTo(w / 2, 30); ctx.lineTo(w / 2, h); ctx.lineTo(-w / 2, h); ctx.lineTo(-w / 2, 30); ctx.closePath();
  ctx.fillStyle = PAPER; ctx.fill(); disc(0, 22, 9, C.desk);
  text(str, 0, h * 0.5 + size * 0.42, { f: FONT.mono(700), size, color: C.desk, align: 'center' });
  ctx.restore();
}
/** a simple face that nods (dy) or shakes (dx) */
function face(x, y, r, dx, dy, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x + dx, y + dy);
  disc(0, 0, r, KID, KIDE, 4);
  disc(-r * 0.32, -r * 0.12, r * 0.1, PAPER); disc(r * 0.32, -r * 0.12, r * 0.1, PAPER);
  ctx.beginPath(); ctx.arc(0, r * 0.12, r * 0.36, 0.2 * Math.PI, 0.8 * Math.PI); ctx.strokeStyle = PAPER; ctx.lineWidth = 6; ctx.stroke();
  ctx.restore();
}

// the hook scene (also the loop at the end): hands from the top with yo-yos; your empty hand from the left
const HANDS = [[115, 300, 520, 0.0], [265, 380, 560, 1.7], [415, 260, 470, 3.1], [560, 350, 600, 0.8], [705, 280, 500, 2.4], [850, 370, 540, 4.0], [985, 290, 460, 5.2]];
function hookScene(t, youK, qK) {
  HANDS.forEach(([x, y, len, ph]) => yoyoOnString(x, y, len, 1.3, t, ph));
  const hx = lerp(-260, 470, E.out3(youK));
  reachHand(hx, 1150, t, youK > 0 ? 1 : 0);
  if (youK > 0) chip('You', hx - 330, 1150, { f: FONT.sans(800), size: 44, align: 'center', bg: C.amber, fg: C.desk, alpha: E.out3(youK) });
  if (qK > 0) { const r = rise(qK, 0, 1); text('?', hx + 10, 1040 - r.dy, { f: FONT.serif(900), size: 130, color: C.amber, align: 'center', alpha: r.a }); }
}

export function buildShots() {
  const shots = [], cues = [];
  const add = (s) => shots.push(s), cue = (t, type, o = {}) => cues.push({ t, type, gain: 0.16, ...o });
  const t1 = L(1), t2 = L(2), t3 = L(3), t4 = L(4), t5 = L(5), t6 = L(6), t7 = L(7), t8 = L(8), t9 = L(9), t10 = L(10);

  // ---------------------------------------------------------------- 0 · hook: hands from the top with glowing yo-yos; your empty hand reaches in
  const tSo = Wd('so', 0), tWant = Wd('want', 0), tToo = Wd('too', 0);
  add({ id: 'hook', at: 0, note: 'seven hands hang glowing yo-yos from the top edge, bobbing from frame 0; your empty hand reaches in from the left on "want it too", amber ?', draw: (lt, d, t) => {
    hookScene(t, seg(t, tSo - 0.3, tSo + 0.4), seg(t, tWant - 0.1, tWant + 0.25));
  } });
  cue(tSo - 0.25, 'slide', { dur: 0.45, gain: 0.12 }); cue(tWant - 0.05, 'pop', { gain: 0.13 });

  // ---------------------------------------------------------------- 1 · school hallway: a glowing yo-yo pops into every kid's hand
  const tEvery1 = Wd('everyone', 1), tYo1 = Wd('yoyo', 1);
  add({ id: 'school', at: t1, note: 'hallway of lockers; six kids; a glowing yo-yo pops into each hand between "Everyone" and "yo-yo"; slow push in', draw: (lt, d, t) => {
    const z = lerp(1, 1.06, E.cam(seg(lt, 0, d)));
    ctx.save(); ctx.translate(540, 900); ctx.scale(z, z); ctx.translate(-540, -900);
    for (let i = 0; i < 9; i++) { const x = 20 + i * 118; box(x, 470, 108, 560, 8, LOCK, LOCKE, 3); for (let v = 0; v < 3; v++) line([[x + 30, 520 + v * 18], [x + 78, 520 + v * 18]], LOCKE, 3); disc(x + 88, 760, 6, LOCKE); }
    ctx.fillStyle = '#14171B'; ctx.fillRect(0, 1030, W, 330); line([[0, 1030], [W, 1030]], LOCKE, 4);
    text('School', 70, 420, { f: FONT.mono(600), size: 34, color: C.muted, spacing: 2 });
    const kids = [[120, 1190, 1.0], [280, 1150, 0.92], [440, 1205, 1.05], [610, 1160, 0.95], [770, 1200, 1.02], [930, 1150, 0.9]];
    kids.forEach(([x, y, s], j) => { const tj = lerp(tEvery1 - 0.05, tYo1, j / 5); kid(x, y, s, t, { yo: E.out3(seg(t, tj, tj + 0.25)), ph: j * 1.3 }); });
    ctx.restore();
  } });
  for (let j = 0; j < 6; j++) cue(lerp(Wd('everyone', 1) - 0.05, Wd('yoyo', 1), j / 5), 'pop', { gain: 0.07 });

  // ---------------------------------------------------------------- 2 · price tag: $5 struck out, $15 swings in
  const tFive = Wd('five', 2), tNow = Wd('now', 2), tFif = Wd('fifteen', 2);
  add({ id: 'price', at: t2, note: 'one big glowing yo-yo; paper tag "$5" on "five", amber pen strikes it on "Now", "$15" tag swings in on "fifteen"', draw: (lt, d, t) => {
    text('Price between kids', 540, 470, { f: FONT.mono(600), size: 34, color: C.muted, align: 'center', spacing: 1 });
    line([[540, 520], [540, 700]], 'rgba(236,230,217,0.75)', 3);
    yoyo(540, 800, 110, t * 4, { glow: 1.2 });
    const a5 = rise(t, tFive - 0.15); tag(300, 1010, '$5', Math.sin(t * 3) * 0.04 - 0.08, { a: a5.a, size: 90 });
    const p = E.pen(seg(t, tNow - 0.1, tNow + 0.25)); if (p > 0) penStroke([[200, 1120], [410, 1090]], p, C.amber, 12, 21);
    const k15 = seg(t, tFif - 0.2, tFif + 0.1), sw = Math.sin((t - tFif) * 7) * 0.35 * Math.exp(-Math.max(0, t - tFif) * 2.2);
    if (k15 > 0) tag(760, 980, '$15', (k15 < 1 ? (1 - k15) * 0.6 : 0) + sw, { a: E.out3(k15), size: 110 });
  } });
  cue(tFive - 0.1, 'tock', { gain: 0.12 }); cue(tNow - 0.05, 'zip', { gain: 0.1 }); cue(tFif - 0.15, 'slide', { dur: 0.35, gain: 0.14 });

  // ---------------------------------------------------------------- 3 · the "do": nod yes or shake no
  const tPay = Wd('pay', 3), tNod = Wd('nod', 3), tShake = Wd('shake', 3), e3 = Le(3);
  add({ id: 'nod', at: t3, note: 'the $15 yo-yo on the left; a face nods on "Nod yes" and shakes on "shake no"; amber bar runs through the short pause', draw: (lt, d, t) => {
    text('Would you pay', 300, 520, { f: FONT.serif(900), size: 64, align: 'center' });
    line([[300, 560], [300, 640]], 'rgba(236,230,217,0.75)', 3);
    yoyo(300, 710, 70, t * 4);
    tag(300, 830, '$15', Math.sin(t * 2.5) * 0.05, { size: 84 });
    const nodK = seg(t, tNod - 0.05, tNod + 0.8), shK = seg(t, tShake - 0.05, tShake + 0.9);
    const dy = nodK > 0 && nodK < 1 ? Math.sin(nodK * TAU * 2) * 22 : 0, dx = shK > 0 && shK < 1 ? Math.sin(shK * TAU * 2.5) * 26 : 0;
    face(780, 700, 120, dx, dy, rise(t, tPay - 0.2).a);
    const rn = rise(t, tNod - 0.12), rs = rise(t, tShake - 0.12);
    chip('Nod = yes', 780, 930 - rn.dy, { f: FONT.sans(800), size: 50, align: 'center', bg: nodK > 0 && shK <= 0 ? C.amber : '#2A3038', fg: nodK > 0 && shK <= 0 ? C.desk : C.ink, alpha: rn.a, pad: 22 });
    chip('Shake = no', 780, 1040 - rs.dy, { f: FONT.sans(800), size: 50, align: 'center', bg: shK > 0 ? C.amber : '#2A3038', fg: shK > 0 ? C.desk : C.ink, alpha: rs.a, pad: 22 });
    const bk = seg(t, tShake + 0.3, e3 + 0.15); if (bk > 0) { box(180, 1200, 720, 14, 7, '#22272D'); box(180, 1200, 720 * bk, 14, 7, C.amber); }
  } });
  cue(tNod - 0.05, 'tock', { gain: 0.1 }); cue(tShake - 0.05, 'tock', { gain: 0.1 });

  // ---------------------------------------------------------------- 4 · the name: Fear Of Missing Out -> stamp FOMO
  const tFOMO = Wd('fomo', 4);
  const WORDS4 = [['Fear', Wd('fear', 4)], ['Of', Wd('of', 4)], ['Missing', Wd('missing', 4)], ['Out', Wd('out', 4)]];
  add({ id: 'fomo', at: t4, note: 'the itch gets a name: "Fear / Of / Missing / Out" rise on their words with first letters in amber; the one stamp "FOMO" on "FOMO"', draw: (lt, d, t) => {
    const r0 = rise(t, Wd('itch', 4) - 0.1), r1 = rise(t, Wd('name', 4) - 0.1); text('That itch', 540, 560 - r0.dy, { f: FONT.serif(900), size: 104, align: 'center', alpha: r0.a }); text('has a name', 540, 670 - r1.dy, { f: FONT.serif(900, true), size: 80, color: C.muted, align: 'center', alpha: r1.a });
    WORDS4.forEach(([w, tw], j) => {
      const r = rise(t, tw - 0.1), y = 840 + j * 112, x = 140;
      if (r.a <= 0) return;
      text(w[0], x, y - r.dy, { f: FONT.serif(900), size: 100, color: C.amber, alpha: r.a });
      text(w.slice(1), x + measure(w[0], FONT.serif(900), 100) + 4, y - r.dy, { f: FONT.serif(900), size: 100, alpha: r.a });
    });
    stamp('FOMO', tFOMO - 0.08, t, { x: 790, y: 1040, size: 100, rot: -0.06 });
  } });
  cue(tFOMO - 0.05, 'thud', { gain: 0.2 });

  // ---------------------------------------------------------------- 5 · left out: the kids inside a ring, you outside
  const tLeft = Wd('left', 5);
  add({ id: 'leftout', at: t5, note: 'the kids with yo-yos stand together inside a dashed amber ring that draws on "left out"; "You" stands alone outside, no yo-yo', draw: (lt, d, t) => {
    ctx.fillStyle = '#14171B'; ctx.fillRect(0, 1060, W, 300); line([[0, 1060], [W, 1060]], LOCKE, 4);
    [[470, 1110, 0.95, 0.4], [610, 1130, 1.0, 1.9], [750, 1105, 0.93, 3.2], [540, 1250, 1.0, 2.6], [690, 1255, 0.98, 0.9]].forEach(([x, y, s, ph]) => kid(x, y, s, t, { yo: 1, ph }));
    const p = E.pen(seg(t, tLeft - 0.35, tLeft + 0.35));
    if (p > 0) { ctx.save(); ctx.setLineDash([22, 14]); penCircle(615, 1020, 270, 330, p, C.amber, 6, 13); ctx.restore(); }
    kid(170, 1230, 0.95, t, {});
    const r = rise(t, t5 + 0.1); chip('You', 170, 1290 - r.dy, { f: FONT.sans(800), size: 44, align: 'center', bg: C.amber, fg: C.desk, alpha: r.a });
  } });
  cue(Wd('left', 5) - 0.3, 'slide', { dur: 0.6, gain: 0.1 });

  // ---------------------------------------------------------------- 6-8 · the chart
  const { candles } = buildCandles({ start: 20, seed: 7, legs: [{ to: 23, n: 4 }, { to: 21.5, n: 2 }, { to: 29, n: 5 }, { to: 27, n: 2 }, { to: 40, n: 6 }, { to: 37.5, n: 2 }, { to: 57, n: 6, counter: 0.1 }] });
  const N = candles.length, top = candles[N - 1];
  const ch = makeChart(candles, BOX);
  const vAll = ch.fit(0, N - 1, 0.1, { right: 2.2 }), vTop = ch.fit(9, N - 1, 0.12, { right: 2.6 }), vFut = ch.fit(6, N - 1, 0.1, { right: 10, lo: 30, hi: 72 });
  const tStocks = Wd('stocks', 6), tClimb = Wd('climbs', 6), e6 = Le(6);
  const BUBS = [['Did you see it?', 290, 600, -1], ['It keeps going up!', 330, 730, 1], ['Everyone is buying', 330, 860, -1], ['I just bought!', 760, 1010, 1], ['Are you in?', 800, 1120, -1], ["Don't miss out!", 740, 1230, 1]];
  const bubT = (j) => lerp(tClimb, e6 - 0.1, j / (BUBS.length - 1));
  add({ id: 'chart-talk', at: t6, trans: 'wipe', note: 'amber wipe (only one) to a hypothetical candle chart climbing 20 -> 57; chat bubbles pile up as it climbs, most on "everyone talks"', draw: (lt, d, t) => {
    header('STOCKS CAN FEEL THE SAME', 'A price climbs', rise(t, t6).a, { maxW: 620 });
    const rv = lerp(3, N, E.inout3(seg(t, tStocks, e6 + 0.3)));
    ch.draw({ view: vAll, reveal: rv });
    BUBS.forEach(([s, x, y, tl], j) => chat(x, y, s, seg(t, bubT(j) - 0.1, bubT(j) + 0.2), { tail: tl }));
  } });
  BUBS.forEach((b, j) => cue(lerp(Wd('climbs', 6), Le(6) - 0.1, j / (BUBS.length - 1)) - 0.08, 'pop', { gain: 0.07 }));

  const tFollow = Wd('following', 7), tHigh = Wd('high', 7), tLate = Wd('late', 7);
  add({ id: 'chart-late', at: t7, note: 'carry: camera eases up to the top of the climb; bubbles fade back; muted "Early" low, amber bracket "Late in the climb" along the top; "You" marker drops on the top candle on "high price"', draw: (lt, d, t) => {
    header('FOLLOWING THE CROWD', 'Late in the climb', 1, { maxW: 620 });
    const k = E.cam(seg(t, t7, t7 + 1.2)), v = ch.mix(vAll, vTop, k);
    ch.draw({ view: v });
    ctx.save(); ctx.globalAlpha = 1 - seg(t, t7, t7 + 0.5); BUBS.forEach(([s, x, y, tl]) => chat(x, y, s, 1, { tail: tl })); ctx.restore();
    const bp = E.pen(seg(t, tLate - 0.35, tLate + 0.3));
    if (bp > 0) { const xb = ch.X(N - 1) + 70, y0 = ch.Y(top.h), y1 = ch.Y(40); penStroke([[xb - 22, y1], [xb, y1], [xb, y0], [xb - 22, y0]], bp, C.amber, 7, 41);
      chip('Late in the climb', ch.inner.x + 30, ch.Y(53), { f: FONT.sans(800), size: 44, align: 'left', bg: C.amber, fg: C.desk, alpha: seg(bp, 0.6, 1) }); }
    const ek = rise(t, tFollow); if (ek.a > 0) ch.note(11, candles[11].l, 'Early', ek.a, { dx: 30, dy: 90, color: C.muted, size: 40 });
    const mk = E.out3(seg(t, tHigh - 0.2, tHigh + 0.15));
    if (mk > 0) { const x = ch.X(N - 1), y = ch.Y(top.h) - 40 - (1 - mk) * 120; ctx.save(); ctx.globalAlpha = mk; ctx.fillStyle = C.amber; ctx.beginPath(); ctx.moveTo(x - 22, y - 34); ctx.lineTo(x + 22, y - 34); ctx.lineTo(x, y); ctx.closePath(); ctx.fill(); ctx.restore();
      chip('You', x, y - 76, { f: FONT.sans(800), size: 42, align: 'center', bg: C.amber, fg: C.desk, alpha: mk }); }
  } });
  cue(Wd('high', 7) - 0.1, 'tock', { gain: 0.14 }); cue(Wd('late', 7) - 0.3, 'slide', { dur: 0.5, gain: 0.1 });

  const tKeep = Wd('keep', 8), tTurn = Wd('turn', 8);
  add({ id: 'either-way', at: t8, note: 'a yo-yo hangs over the top candle; two dotted paths draw on "keep climbing" (up, bull) and "turn down" (down, bear); the yo-yo bobs between them', draw: (lt, d, t) => {
    header('FROM THERE?', 'Nobody knows', 1, { maxW: 620 });
    const k = E.cam(seg(t, t8, t8 + 1.0)), v = ch.mix(vTop, vFut, k);
    ch.draw({ view: v });
    const c = top.c;
    possibleFuture(ch, [[N - 1, c], [N + 2.5, c + 4], [N + 4, c + 2.5], [N + 7.5, c + 9]], seg(t, tKeep - 0.2, tKeep + 0.9), C.bull, 'May keep climbing');
    possibleFuture(ch, [[N - 1, c], [N + 2.5, c - 5], [N + 4, c - 3.5], [N + 7.5, c - 13]], seg(t, tTurn - 0.25, tTurn + 0.9), C.bear, 'May turn down');
    const ya = seg(t, t8 + 0.3, t8 + 0.8);
    if (ya > 0) { ctx.save(); ch.clip(); const x = ch.X(N - 3.4), y0 = ch.Y(c + 5), yc = ch.Y(c) - 30 + Math.sin(t * 2.4) * 55;
      ctx.globalAlpha = ya; line([[x, y0], [x, yc - 22]], 'rgba(236,230,217,0.75)', 2.5); disc(x, y0, 7, C.amber); ctx.restore();
      ctx.save(); ch.clip(); yoyo(x, yc, 24, t * 9, { a: ya, glow: 0.8 }); ctx.restore(); }
  } });
  cue(Wd('keep', 8) - 0.15, 'slide', { dur: 0.5, gain: 0.1 }); cue(Wd('turn', 8) - 0.15, 'slide', { dur: 0.5, gain: 0.1 });

  // ---------------------------------------------------------------- 9 · takeaway (the send line)
  const tFeel = Wd('feeling', 9), tNot = Wd('not', 9);
  add({ id: 'takeaway', at: t9 - 0.2, trans: 'fade', note: 'teacher centred; "Remember / The itch is a feeling, / not a reason." with one small yo-yo bobbing above the subtitles', draw: (lt, d, t) => {
    takeaway(t, 'Remember', 'The itch is a feeling,', 'not a reason.', t9, tFeel - 0.3, tNot - 0.12, { y: 930 });
    const a = seg(t, t9 + 0.3, t9 + 0.7); if (a > 0) { const len = 60 + 40 * Math.sin(t * 2.6); ctx.save(); ctx.globalAlpha = a; line([[540, 1190], [540, 1190 + len]], 'rgba(236,230,217,0.75)', 2.5); ctx.restore(); yoyo(540, 1190 + len + 18, 18, t * 9, { a }); }
  } });

  // ---------------------------------------------------------------- 10 · the question: back to the hook (loops into frame 0)
  const tNod10 = Wd('nod', 10), tShake10 = Wd('shake', 10);
  add({ id: 'question', at: t10, noBubble: true, note: 'back to the hook (teacher steps out, like frame 0): hands with yo-yos from the top, your empty hand already in; "Nod = yes" / "Shake = no" chips light on their words; loops to frame 0', draw: (lt, d, t) => {
    hookScene(t, 1, 0);
    [[290, 'Nod = yes', tNod10], [770, 'Shake = no', tShake10]].forEach(([x, s, tn]) => { const r = rise(t, tn - 0.12); if (r.a > 0) chip(s, x, 1290 - r.dy, { f: FONT.sans(800), size: 50, align: 'center', bg: C.amber, fg: C.desk, alpha: r.a, pad: 22 }); });
  } });
  cue(tNod10 - 0.05, 'pop', { gain: 0.13 }); cue(tShake10 - 0.05, 'pop', { gain: 0.13 });

  const bubble = [
    { t: t1 + 0.15, ...BUB, enter: true, look: 'cam' },
    { t: t6 + 0.5, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: t8 + 0.4, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: t9 + 0.9, ...BUB_CENTER, look: 'cam', dur: 0.65 },
  ];
  return { shots, cues, bubble };
}
