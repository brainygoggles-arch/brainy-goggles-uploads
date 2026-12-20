// WHY DO WE HICCUP? YOUR THROAT SLAMS A DOOR. A big muscle under your lungs kicks by itself, you gulp air, and a flap in your
// throat slams shut: that slam is the "hic". You did it before you were born. Soda, a big meal or excitement can start it.
// Most stop in minutes; one farmer's lasted 68 years. Nobody knows for sure why we have them.
// Opening style "face" (test simple-first-second): frame 0 = the hero behind a table, mid-HIC, water jumping out of his glass.
// The last shot ends on the same picture just before the hic (loop).
import { ctx, clamp, lerp, seg, eo, eio, eob, L, Wd, T, TAU, rnd } from './core/lib.js';
import * as K from './core/kit.js';
import * as A from './core/acts.js';
import { gog } from './core/gog.js';
const { P } = K, INK = '#141414';
const PINK = '#F7A8B8', PINK2 = '#FBD0D8', WATER = '#8FD3FF', MUSCLE = '#EF7B7B', AIR = '#D4F0FF';
const st = (w = K.LW, c = INK) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
const fl = (c) => { ctx.fillStyle = c; ctx.fill(); };

// ---------- props (flat fill + one ink outline, cute faces) ----------
function face(x, y, s, mood = 'calm', look = [0, 0]) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const lx = look[0] * 7, ly = look[1] * 5;
  for (const sx of [-1, 1]) {
    const ex = sx * 44;
    if (mood === 'happy') { ctx.beginPath(); ctx.arc(ex, 6, 13, Math.PI * 1.1, Math.PI * 1.9); st(8); }
    else if (mood === 'squint') { ctx.beginPath(); ctx.moveTo(ex - 13 * sx, -10); ctx.lineTo(ex + 10 * sx, 0); ctx.lineTo(ex - 13 * sx, 10); st(8); }
    else { const r = mood === 'shock' ? 17 : 14; K.circ(ex + lx, ly, r, INK, 0); K.circ(ex + lx - 5, ly - 5, r * 0.32, '#fff', 0); }
    K.ell(sx * 78, 30, 20, 12, '#FF8FA0', 0);
  }
  ctx.beginPath();
  if (mood === 'happy') { ctx.moveTo(-26, 26); ctx.quadraticCurveTo(0, 62, 26, 26); ctx.closePath(); fl('#7A2A2E'); st(7); }
  else if (mood === 'shock') { ctx.ellipse(0, 40, 14, 18, 0, 0, TAU); fl('#7A2A2E'); st(6); }
  else if (mood === 'sad') { ctx.moveTo(-20, 46); ctx.quadraticCurveTo(0, 30, 20, 46); st(7); }
  else if (mood === 'squint') { ctx.roundRect(-24, 28, 48, 20, 8); fl('#fff'); st(6); }
  else { ctx.moveTo(-18, 32); ctx.quadraticCurveTo(4, 48, 22, 30); st(7); }
  ctx.restore();
}
/** a glass of water standing on y (its bottom) */
function glass(x, y, s, lvl = 1) {
  const shape = () => { ctx.beginPath(); ctx.moveTo(-70, -200); ctx.lineTo(70, -200); ctx.lineTo(56, 0); ctx.lineTo(-56, 0); ctx.closePath(); };
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shape(); fl('#EEF8FF');
  const wl = -150 + (1 - lvl) * 50;
  ctx.save(); shape(); ctx.clip(); ctx.fillStyle = WATER; ctx.fillRect(-80, wl, 160, 220); K.line([[-80, wl], [80, wl]], 4, '#5FB4E6'); ctx.restore();
  shape(); st(7);
  ctx.globalAlpha = 0.7; K.rrect(-50, -170, 14, 120, 7, '#fff', 0); ctx.globalAlpha = 1;
  ctx.restore();
}
/** water drops thrown up out of the glass, k = seconds since the jolt */
function splash(x, y, k, s = 1) {
  if (k < 0 || k > 0.9) return;
  for (let i = 0; i < 7; i++) {
    const vx = (rnd(i) - 0.5) * 520, vy = -700 - rnd(i + 9) * 500, g = 2600;
    const px = x + vx * k * s, py = y + (vy * k + 0.5 * g * k * k) * s, r = (16 + rnd(i + 3) * 16) * s * (1 - k * 0.5);
    if (py < y + 30) { K.circ(px, py, r, WATER, 5); K.circ(px - r * 0.3, py - r * 0.3, r * 0.25, '#fff', 0); }
  }
}
function tableTop(y = 1110) {
  ctx.fillStyle = P.wood; ctx.fillRect(-300, y, 1680, 900); K.line([[-300, y], [1380, y]], 6);
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(-300, y + 12, 1680, 10);
}
/** the throat, seen as a pink tube, with a little wooden door hinged on the left wall. shut 0..1 (1 = closed, may overshoot) */
function throat(shut, mood, t, air = 0) {
  A.bg('#FFE3EA', '#FBCFDA');
  const xl = 260, xr = 820;
  ctx.fillStyle = PINK2; ctx.fillRect(xl, -300, xr - xl, 2500);
  ctx.fillStyle = PINK; ctx.fillRect(-300, -300, xl + 300, 2500); ctx.fillRect(xr, -300, 600, 2500);
  for (const x of [xl, xr]) K.line([[x, -300], [x, 2300]], K.LW * 1.4);
  for (let i = 0; i < 9; i++) { const y = i * 230 - 100; ctx.beginPath(); ctx.moveTo(xl, y); ctx.quadraticCurveTo(540, y + 40, xr, y); st(4, '#F3B6C3'); }
  if (air > 0) for (let i = 0; i < 5; i++) { const x = 340 + i * 100, y = ((t * 900 + i * 170) % 900 + 900) % 900 - 150; ctx.globalAlpha = air * 0.9; K.line([[x, 250 + y], [x, 250 + y + 120]], 12, '#FFFFFF'); ctx.globalAlpha = 1; }
  const hx = xl + 8, hy = 860, a = lerp(-1.05, 0, shut);
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(a);
  K.rrect(0, -60, 548, 120, 24, P.wood, 7);
  for (const d of [110, 470]) K.line([[d, -42], [d, 42]], 5, '#B07A45');
  K.circ(500, 20, 14, '#B08A3E', 5);
  face(290, -6, 0.95, mood, [0.2, 0.3]);
  ctx.restore();
  K.circ(hx, hy, 22, '#B08A3E', 6);
}
/** a curled baby (tiny goggles); jolt = px bounce */
function baby(x, y, s, jolt = 0, mood = 'calm') {
  ctx.save(); ctx.translate(x, y - jolt); ctx.scale(s, s);
  K.ell(30, 120, 170, 120, '#FFFFFF', 7, 0.4);
  K.ell(150, 200, 54, 38, '#FFFFFF', 6, -0.3);
  K.circ(-60, -40, 140, '#FFFFFF', 7);
  K.rrect(-190, -132, 260, 30, 15, '#3B3F45', 0);
  for (const gx of [-110, -20]) { K.circ(gx, -117, 30, '#B08A3E', 6); K.circ(gx, -117, 17, '#3B3F45', 0); }
  face(-60, -10, 0.8, mood, [0.3, 0.2]);
  ctx.restore();
}
/** two lung balloons on the dome muscle; kick 0..1 pulls the dome down, puff 0..1 grows the lungs */
function chest(kick, puff, mood = 'calm') {
  A.bg('#E4F3FC', '#C6E5F7');
  K.rrect(140, 240, 800, 1000, 260, '#F2FAFF', 6);
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(200, 380 + i * 120); ctx.quadraticCurveTo(540, 300 + i * 120, 880, 380 + i * 120); st(5, '#C9DDE8'); }
  const ls = 1 + 0.12 * puff;
  for (const sx of [-1, 1]) {
    ctx.save(); ctx.translate(540 + sx * 175, 640); ctx.scale(ls, ls);
    ctx.beginPath(); ctx.moveTo(0, -260); ctx.bezierCurveTo(sx * 170, -230, sx * 190, 80, sx * 150, 230); ctx.bezierCurveTo(sx * 80, 260, -sx * 70, 260, -sx * 70, 180);
    ctx.bezierCurveTo(-sx * 80, 0, -sx * 60, -200, 0, -260); ctx.closePath(); fl(PINK); st(K.LW * 1.2);
    face(sx * 40, 20, 0.55, puff > 0.4 ? 'shock' : 'calm', [-sx * 0.3, 0.6]);
    ctx.restore();
  }
  K.line([[540, 300], [540, 400]], 22); K.line([[540, 300], [540, 400]], 10, PINK);
  const dy = 960 + 90 * kick, top = dy - 150 * (1 - 0.75 * kick);
  ctx.beginPath(); ctx.moveTo(170, dy + 40); ctx.quadraticCurveTo(540, top - 60, 910, dy + 40); ctx.lineTo(910, dy + 110); ctx.quadraticCurveTo(540, top + 10, 170, dy + 110); ctx.closePath(); fl(MUSCLE); st(K.LW * 1.2);
  face(540, (top + dy) / 2 + 30, 0.6, mood, [0, -0.6]);
}
function sodaCan(x, y, s, t, mood = 'happy') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  K.rrect(-70, -120, 140, 240, 26, '#FF6B6B', 7); K.rrect(-60, -134, 120, 26, 10, '#D9DEE6', 6);
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-67, -40, 134, 60); K.line([[-70, -40], [70, -40]], 5); K.line([[-70, 20], [70, 20]], 5);
  face(0, -14, 0.5, mood);
  for (let i = 0; i < 4; i++) { const by = -170 - ((t * 160 + i * 45) % 160); K.circ(-30 + i * 20, by, 9 + (i % 2) * 4, '#FFFFFF', 4); }
  ctx.restore();
}
function burger(x, y, s, mood = 'happy') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  K.rrect(-120, 40, 240, 50, 22, '#F2C98A', 7); K.rrect(-130, 10, 260, 34, 14, '#8B5A3C', 6);
  ctx.beginPath(); ctx.moveTo(-135, 8); for (let i = 0; i <= 9; i++) ctx.lineTo(-135 + i * 30, i % 2 ? 22 : -4); st(12, '#7CC96B');
  ctx.beginPath(); ctx.moveTo(-125, 0); ctx.quadraticCurveTo(-125, -110, 0, -112); ctx.quadraticCurveTo(125, -110, 125, 0); ctx.closePath(); fl('#F2C98A'); st(7);
  for (const [sx, sy] of [[-60, -80], [10, -92], [70, -70]]) K.ell(sx, sy, 8, 5, '#FFF4D6', 0);
  face(0, -40, 0.5, mood);
  ctx.restore();
}
function popper(x, y, s, p) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.35);
  const cols = ['#FFD43B', '#8FD3FF', '#FF8FA0', '#9BE07A'];
  if (p > 0) for (let i = 0; i < 12; i++) { const a = -Math.PI / 2 + (rnd(i) - 0.5) * 1.6, r = 60 + 230 * eo(p) * (0.5 + rnd(i + 4) * 0.6); K.rrect(Math.cos(a) * r - 10, -80 + Math.sin(a) * r - 6, 20, 12, 3, cols[i % 4], 3); }
  ctx.beginPath(); ctx.moveTo(-50, 120); ctx.lineTo(50, 120); ctx.lineTo(0, -80); ctx.closePath(); fl('#B9A2FF'); st(7);
  K.line([[-30, 60], [30, 60]], 5); K.line([[-15, 0], [15, 0]], 5);
  ctx.restore();
}
function calendar(x, y, s, num, flip = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  K.rrect(-150, -170, 300, 340, 24, '#FFFFFF', 7); K.rrect(-150, -170, 300, 80, 24, '#FF6B6B', 7);
  for (const d of [-70, 70]) K.rrect(d - 10, -195, 20, 50, 10, '#3B3F45', 0);
  K.label(String(num), 0, 50, 110);
  if (flip > 0 && flip < 1) { ctx.save(); ctx.globalAlpha = 1 - flip; ctx.translate(0, -90); ctx.scale(1, 1 - flip); K.rrect(-150, 0, 300, 250, 16, '#FFFFFF', 6); ctx.restore(); }
  ctx.restore();
}
function strawHat(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  K.ell(0, 20, 190, 46, '#F2D16B', 7); ctx.beginPath(); ctx.moveTo(-100, 20); ctx.quadraticCurveTo(-100, -110, 0, -112); ctx.quadraticCurveTo(100, -110, 100, 20); ctx.closePath(); fl('#F2D16B'); st(7);
  K.rrect(-100, -20, 200, 30, 8, '#E0574F', 6);
  ctx.restore();
}
function barn() {
  A.bg('#FFE9C7', '#FFD9A0');
  ctx.fillStyle = '#B9E58C'; ctx.fillRect(-300, 1180, 1680, 900); K.line([[-300, 1180], [1380, 1180]], 6);
  ctx.save(); ctx.globalAlpha = 0.5; K.rrect(700, 420, 420, 420, 10, '#E86A5A', 6);
  ctx.beginPath(); ctx.moveTo(680, 440); ctx.lineTo(910, 260); ctx.lineTo(1140, 440); ctx.closePath(); fl('#C94F43'); st(6); ctx.restore();
  for (let i = 0; i < 4; i++) K.rrect(-40 + i * 120, 1060, 22, 140, 6, P.wood, 5);
  K.rrect(-60, 1090, 440, 22, 6, P.wood, 5);
}
const tag = (txt, x, y, k, fill = '#FFD43B', sc = 1) => { if (k > 0) A.tag(txt, x, y, k * sc, fill); };

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const pop = (lt, at, dur = 0.22) => (lt < at ? 0 : eob(seg(lt, at, at + dur)));
  const blink = (t, k = 0) => { const ph = (t + k * 1.3) % 3.1; return ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0; };
  const wh = (t, g = 0.45) => cue(t, 'whoosh', { gain: g });
  const jolt = (k, a = 1) => (k < 0 ? 0 : a * Math.exp(-k * 7) * Math.abs(Math.cos(k * 18)));

  // The opening picture as a function of k = seconds from the hic (k < 0 = just before; the last shot ends on it: loop)
  const HX = 420, HY = 2150, HS = 2.2, GX = 780, GY = 1240;
  const scene0 = (k, t, k2 = -1, label = true) => {
    A.bg('#FFF1C9', '#FBE39A'); K.windowPane(730, 300, 230, 260);
    const hit = k >= -0.03, j = Math.max(jolt(k), jolt(k2, 0.7)), [sx, sy] = A.shake(t, 6 * j);
    gog({ x: HX + sx, y: HY + sy, s: HS, view: 'front', mood: hit ? 'shock' : 'sus', look: hit ? [0.2, -0.3] : [0.7, 0.5],
          blink: hit ? 0 : blink(t, 1), bob: 45 * j, squash: hit ? -0.12 * j : 0 });
    tableTop(GY);
    const gj = 22 * j;
    glass(GX, GY - gj, 1.3, hit ? 0.75 : 1);
    splash(GX, GY - 280 - gj, k < 0 ? k : k + 0.12, 1.5); if (k2 > 0) splash(GX, GY - 280 - gj, k2, 1.1);
    const tk = k < 0 ? 0 : k < 0.16 ? 0.75 + 0.25 * eob(seg(k, 0, 0.16)) : 1;
    if (label) tag(k2 > 0 ? 'SLAM!' : 'HIC!', 330, 360, tk, k2 > 0 ? '#FFFFFF' : '#FFD43B', 1.15);
  };

  // 0 · frame 0: HIC! water jumps out of the glass; a second jolt on "slammed"
  { const sl = Wd('slammed', 0);
  add({ id: 'S00', at: 0, cam: [540, 860], zoom: 0.07, note: 'hero big behind a table, HIC jolt, water jumps out of his glass; SLAM! on "slammed"', draw(lt, d, t) { scene0(lt, t, lt - sl); } });
  cue(0.0, 'plop', { gain: 0.55 }); cue(sl, 'slam', { gain: 0.4 }); }

  // 1 · inside your throat: a little wooden door in a pink tube swings shut on "throat"
  { const s1 = cut(1), th = Wd('throat', 1) - s1;
  add({ id: 'S01', at: s1, cam: [540, 860], zoom: 0.08, note: 'pink throat tube, a cute wooden door swings shut on "throat" (whispered)', draw(lt, d, t) {
    const sh = lt < th - 0.15 ? 0.08 * Math.sin(lt * 4) : eob(seg(lt, th - 0.15, th + 0.1));
    throat(sh, lt < th ? 'calm' : 'shock', t, 0.5);
    if (lt > th) K.burst(800, 860, 1.0, seg(lt, th, th + 0.35));
  } });
  wh(s1, 0.35); cue(Wd('throat', 1), 'slam', { gain: 0.4 }); }

  // 2 · and you did it before you were born: a curled baby (tiny goggles) hiccups in a bubble
  { const s2 = cut(2), dd = Wd('did', 2) - s2, bn = Wd('born', 2) - s2;
  add({ id: 'S02', at: s2, cam: [540, 820], zoom: 0.07, note: 'baby with tiny goggles curled in a round bubble; jolts with "hic!" on "did" and "born"', draw(lt, d, t) {
    A.bg('#FFE9F2', '#FFD3E4');
    K.circ(520, 800, 330, '#FFF5F8', 8); ctx.save(); ctx.globalAlpha = 0.6; K.circ(380, 600, 50, '#FFFFFF', 0); ctx.restore();
    const j = Math.max(jolt(lt - dd, 1), jolt(lt - bn, 1.3));
    baby(540, 800, 1.0, 50 * j, j > 0.2 ? 'shock' : 'happy');
    tag('hic!', 730, 420, pop(lt, dd) * (lt < bn - 0.1 ? 1 : 0), '#FFFFFF', 0.8);
    tag('hic!', 330, 440, pop(lt, bn), '#FFD43B', 1.0);
  } });
  wh(s2); cue(Wd('did', 2), 'pop', { gain: 0.45 }); cue(Wd('born', 2), 'boing', { gain: 0.45 }); }

  // 3 · a big muscle under your lungs kicks by itself: the dome under two lung balloons kicks down on "kicks"
  { const s3 = cut(3), mu = Wd('muscle', 3) - s3, ki = Wd('kicks', 3) - s3;
  add({ id: 'S03', at: s3, cam: [540, 820], zoom: 0.06, note: 'x-ray chest: lungs on a red dome muscle (squints on "muscle"); it kicks down on "kicks", lungs puff, KICK! tag', draw(lt, d, t) {
    const kk = lt < ki ? 0 : Math.exp(-(lt - ki) * 2.5) * eob(seg(lt, ki, ki + 0.12));
    ctx.save(); ctx.translate(540, 760); ctx.scale(0.86, 0.86); ctx.translate(-540, -760);
    chest(kk, kk, lt < ki ? (lt > mu ? 'squint' : 'calm') : 'happy');
    ctx.restore();
    tag('KICK!', 540, 1170, pop(lt, ki), '#FFD43B', 0.9);
  } });
  wh(s3); cue(Wd('muscle', 3), 'pop', { gain: 0.35 }); cue(Wd('kicks', 3), 'thud', { gain: 0.6 }); }

  // 4 · you gulp air: hero close-up, mouth open, air rushing in
  { const s4 = cut(4), gu = Wd('gulp', 4) - s4;
  add({ id: 'S04', at: s4, cam: [540, 820], zoom: 0.08, note: 'hero close-up, mouth pops open on "gulp", white air streaks rush into it', draw(lt, d, t) {
    A.bg('#E4F3FC', '#C6E5F7');
    const op = lt > gu - 0.05;
    A.closeup(480, 800, 290, { view: 'front', mood: op ? 'shock' : 'calm', look: [0.3, -0.2], blink: 0, fx: op ? () => A.openMouth({ w: 58, h: 52 }) : null });
    if (op) for (let i = 0; i < 4; i++) { const u = ((lt - gu) * 2.2 + i * 0.25) % 1, x = lerp(860, 600, u), y = lerp(650 + i * 70, 930, u); ctx.globalAlpha = 1 - u; K.line([[x, y], [x + 80, y - 30 + i * 10]], 12, '#FFFFFF'); ctx.globalAlpha = 1; }
  } });
  wh(s4); cue(Wd('gulp', 4), 'inhale', { gain: 0.5 }); }

  // 5 · then a flap in your throat SLAMS shut: the door again, closer, air rushing; SLAM! on "slams"
  { const s5 = cut(5), fp = Wd('flap', 5) - s5, sl = Wd('slams', 5) - s5;
  add({ id: 'S05', at: s5, cam: [560, 860], zoom: 0.1, note: 'throat door open, air rushing down; it wobbles on "flap" and SLAMS on "slams" (burst, shake, SLAM!)', draw(lt, d, t) {
    const [ox, oy] = lt > sl ? A.shake(t, 10 * Math.exp(-(lt - sl) * 5)) : [0, 0];
    ctx.save(); ctx.translate(ox, oy);
    const sh = lt < sl - 0.12 ? 0.06 * Math.sin(lt * 6) * (lt > fp ? 1 : 0.3) : eob(seg(lt, sl - 0.12, sl + 0.05));
    throat(sh, lt < sl ? 'calm' : 'squint', t, lt < sl ? 1 : 0.2);
    if (lt > sl) K.burst(800, 860, 1.3, seg(lt, sl, sl + 0.35));
    ctx.restore();
    tag('SLAM!', 540, 420, pop(lt, sl), '#FFFFFF', 1.05);
  } });
  wh(s5); cue(Wd('slams', 5), 'slam', { gain: 0.65 }); }

  // 6 · that slam is the hic: back to the hero at the table; another HIC with a splash on "hic"
  { const s6 = cut(6), hk = Wd('hic', 6) - s6;
  add({ id: 'S06', at: s6, cam: [560, 840], zoom: 0.08, note: 'the opening table scene: he braces (sus), HIC jolt + splash + HIC! on "hic"', draw(lt, d, t) { scene0(lt - hk, t); } });
  wh(s6, 0.35); cue(Wd('hic', 6) - 0.03, 'plop', { gain: 0.5 }); }

  // 7 · soda, a big meal, or getting excited can start it: three things pop in, one per word
  { const s7 = cut(7), so = Wd('soda', 7) - s7, me = Wd('meal', 7) - s7, ex = Wd('excited', 7) - s7;
  add({ id: 'S07', at: s7, cam: [540, 820], zoom: 0.06, note: 'soda can (fizz) on "soda", burger on "meal", party popper bursts on "excited"; each jolts', draw(lt, d, t) {
    A.bg('#DDF6EC', '#C3EEDD'); A.rays(540, 800, '#ffffff44', 14, t);
    const a = pop(lt, so - 0.05), b = pop(lt, me - 0.05), c = pop(lt, ex - 0.05);
    if (a) sodaCan(290, 640 - 30 * jolt(lt - so - 0.4), 1.7 * a, t);
    if (b) burger(675, 720 - 30 * jolt(lt - me - 0.4), 1.35 * b);
    if (c) popper(500, 1010, 1.6 * c, seg(lt, ex, ex + 0.6));
  } });
  wh(s7); cue(Wd('soda', 7), 'bubbles', { gain: 0.45, dur: 0.8 }); cue(Wd('meal', 7), 'pop', { gain: 0.45 }); cue(Wd('excited', 7), 'sparkle', { gain: 0.5, dur: 0.8 }); }

  // 8 · most stop in minutes. The record? stopwatch, then the hero thinks with a big "?"
  { const s8 = cut(8), mi = Wd('minutes', 8) - s8, rc = Wd('the', 8) - s8 - 0.05;
  add({ id: 'S08', at: s8, cam: [540, 840], zoom: 0.07, note: 'big stopwatch spins, "MINUTES" pill on "minutes"; on "The record?" hero close-up thinking, big "?"', draw(lt, d, t) {
    if (lt < rc) {
      A.bg('#E4F3FC', '#C6E5F7');
      K.stopwatch(540, 720, 3.4, lt * 40, '');
      const p = pop(lt, mi - 0.05); if (p) K.pill('MINUTES', 540, 1110, p * 1.3);
    } else {
      A.bg('#FFF1C9', '#FBE39A');
      A.closeup(460, 820, 280, { view: 'front', mood: 'think', look: [0.7, -0.6], blink: blink(t, 3), tilt: 0.08 * eo(seg(lt, rc, rc + 0.3)) });
      const q = pop(lt, rc + 0.15); if (q) K.mark('?', 790, 500, q * 1.3);
    }
  } });
  wh(s8); for (let i = 0; i < 4; i++) cue(s8 + 0.2 + i * 0.35, 'tock', { gain: 0.4 }); cue(Wd('minutes', 8), 'pop', { gain: 0.5 }); cue(s8 + rc, 'whoosh', { gain: 0.35 }); cue(s8 + rc + 0.15, 'boing', { gain: 0.4 }); }

  // 9 · one farmer: sixty-eight years. A straw hat that hics, a calendar flipping fast, "68 YEARS"
  { const s9 = cut(9), fa = Wd('farmer', 9) - s9, sx = Wd('sixty', 9) - s9;
  add({ id: 'S09', at: s9, cam: [540, 820], zoom: 0.06, note: 'farm: straw hat on a fence post jolts (hic) from "farmer"; calendar years race 1922 to 1990, "68 YEARS" pill on "sixty-eight"', draw(lt, d, t) {
    barn();
    K.rrect(298, 930, 44, 260, 8, P.wood, 6);
    strawHat(320, 900 - 40 * jolt(lt < fa ? -1 : (lt - fa) % 0.9), 1.0, -0.1 + 0.05 * Math.sin(lt * 5));
    const yr = Math.min(1990, Math.floor(1922 + 68 * eio(seg(lt, fa, sx + 0.5))));
    calendar(660, 680, 1.35, yr);
    const p = pop(lt, sx); if (p) K.pill('68 YEARS', 540, 1090, p * 1.35, '#E0574F');
  } });
  wh(s9); cue(Wd('farmer', 9), 'boing', { gain: 0.4 }); cue(Wd('sixty', 9), 'slide', { gain: 0.4, dur: 0.6 }); cue(Wd('years', 9), 'pop', { gain: 0.55 }); }

  // 10 · over four hundred million hics: a counter rolls up, little "hic" tags pop everywhere
  { const s10 = cut(10), ml = Wd('million', 10) - s10;
  add({ id: 'S10', at: s10, cam: [540, 820], zoom: 0.07, note: 'counter pill rolls to 420,000,000 by "million"; small hic! tags pop around', draw(lt, d, t) {
    A.bg('#E9E1FF', '#D7CCF7'); A.rays(540, 800, '#ffffff44', 16, t);
    const n = Math.floor(420000000 * eo(seg(lt, 0, ml + 0.3)));
    K.pill(n.toLocaleString('en-US'), 490, 800, 1.55);
    const spots = [[250, 450], [760, 420], [520, 560], [240, 1060], [800, 1010], [540, 1150]];
    spots.forEach(([x, y], i) => tag('hic!', x, y, pop(lt, 0.15 + i * 0.25) * 0.7, ['#FFFFFF', '#FFD43B', AIR][i % 3], 1));
  } });
  wh(s10); for (let i = 0; i < 6; i++) cue(s10 + 0.15 + i * 0.25, 'pop', { gain: 0.3 }); }

  // 11 · and nobody knows for sure why we have them: hero shrugs, "?" marks
  { const s11 = cut(11), nb = Wd('nobody', 11) - s11, wy = Wd('why', 11) - s11;
  add({ id: 'S11', at: s11, cam: [540, 860], zoom: 0.06, note: 'hero shrugs on "nobody", two "?" on "why"', draw(lt, d, t) {
    A.bg('#E4F3FC', '#C6E5F7'); ctx.fillStyle = P.floor; ctx.fillRect(-300, 1500, 1680, 900); K.line([[-300, 1500], [1380, 1500]], 6);
    const sh = lt > nb;
    gog({ x: 540, y: 1640, s: 1.3, view: 'front', pose: sh ? 'shrug' : null, mood: sh ? 'sad' : 'think', look: [0, -0.4], blink: blink(t, 2) });
    const q = pop(lt, wy); if (q) { K.mark('?', 210, 500, q); K.mark('?', 830, 440, q * 0.85); }
  } });
  wh(s11); cue(Wd('nobody', 11), 'pop', { gain: 0.45 }); cue(Wd('why', 11), 'boing', { gain: 0.35 }); }

  // 12 · so what's your cure? quick, before... answer tags, then back to the table: he braces for the next hic (= frame 0)
  { const s12 = cut(12), cu = Wd('cure', 12) - s12, qk = Wd('quick', 12) - s12 - 0.08;
  add({ id: 'S12', at: s12, cam: [540, 860], zoom: 0.06, note: 'hero close-up thinking, WATER? / BOO? / SUGAR? tags around "cure"; on "quick" the table scene, braced; ends on frame 0', draw(lt, d, t) {
    if (lt < qk) {
      A.bg('#FFF1C9', '#FBE39A');
      A.closeup(540, 820, 280, { view: 'front', mood: 'think', look: [-0.5, -0.6], blink: blink(t, 5) });
      tag('WATER?', 300, 400, pop(lt, cu - 0.25), AIR, 0.8); tag('BOO?', 780, 360, pop(lt, cu - 0.05), '#FFB38A', 0.8); tag('SUGAR?', 760, 1150, pop(lt, cu + 0.15), '#B9E58C', 0.8);
    } else {
      scene0((s12 + lt) - T.dur, t);
    }
  } });
  wh(s12); cue(Wd('cure', 12) - 0.25, 'pop', { gain: 0.35 }); cue(Wd('cure', 12) - 0.05, 'pop', { gain: 0.35 }); cue(Wd('cure', 12) + 0.15, 'pop', { gain: 0.35 }); cue(s12 + qk, 'whoosh', { gain: 0.3 }); }

  return { shots: S, cues: CUES };
}
