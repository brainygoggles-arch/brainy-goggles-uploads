// WHY YOUR STOMACH GROWLS: IT'S CLEANING. When the belly has been empty for a while, a squeezing wave sweeps leftovers and
// germs along; air and juice squished through it make the growl. Often it's the gut lower down. Eating stops the wave.
// Opening style "face" (test simple-first-second): frame 0 is the hero, red-faced, his belly growling in a silent library.
// The last shot ends on the same picture (loop).
import { ctx, clamp, lerp, seg, eo, eio, eob, L, Wd, T, TAU, rnd } from './core/lib.js';
import * as K from './core/kit.js';
import * as A from './core/acts.js';
import { gog } from './core/gog.js';
const { P } = K, INK = '#141414';
const PINK = '#F7A8B8', PINK2 = '#FBD0D8', PINKD = '#E07F95', GERM = '#9BE07A', JUICE = '#FFD86B', AIR = '#D4F0FF', CRUMB = '#E3A45B';
const st = (w = K.LW, c = INK) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
const fl = (c) => { ctx.fillStyle = c; ctx.fill(); };

// ---------- props (flat fill + one ink outline, cute faces) ----------
function face(x, y, s, mood = 'calm', look = [0, 0]) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const lx = look[0] * 7, ly = look[1] * 5;
  for (const sx of [-1, 1]) {
    const ex = sx * 44;
    if (mood === 'happy') { ctx.beginPath(); ctx.arc(ex, 6, 13, Math.PI * 1.1, Math.PI * 1.9); st(8); }
    else if (mood === 'strain') { ctx.beginPath(); ctx.moveTo(ex - 13 * sx, -10); ctx.lineTo(ex + 10 * sx, 0); ctx.lineTo(ex - 13 * sx, 10); st(8); }
    else { const r = mood === 'shock' || mood === 'roar' ? 17 : 14; K.circ(ex + lx, ly, r, INK, 0); K.circ(ex + lx - 5, ly - 5, r * 0.32, '#fff', 0); }
    K.ell(sx * 78, 30, 20, 12, '#FF8FA0', 0);
  }
  ctx.beginPath();
  if (mood === 'roar') { ctx.ellipse(0, 52, 30, 38, 0, 0, TAU); fl('#7A2A2E'); st(7); ctx.beginPath(); ctx.ellipse(0, 72, 16, 10, 0, 0, TAU); fl('#F08A8A'); }
  else if (mood === 'happy') { ctx.moveTo(-26, 26); ctx.quadraticCurveTo(0, 62, 26, 26); ctx.closePath(); fl('#7A2A2E'); st(7); }
  else if (mood === 'shock') { ctx.ellipse(0, 40, 14, 18, 0, 0, TAU); fl('#7A2A2E'); st(6); }
  else if (mood === 'sad') { ctx.moveTo(-20, 46); ctx.quadraticCurveTo(0, 30, 20, 46); st(7); }
  else if (mood === 'strain') { ctx.roundRect(-24, 28, 48, 20, 8); fl('#fff'); st(6); }
  else { ctx.moveTo(-18, 32); ctx.quadraticCurveTo(4, 48, 22, 30); st(7); }
  ctx.restore();
}
/** the stomach: a pink bean with a face. sq 0..1 pinches its waist; food 0..1 shows food inside */
function stomachPath(sq = 0) {
  const w = 1 - 0.38 * sq;
  ctx.beginPath(); ctx.moveTo(-120, -230);
  ctx.bezierCurveTo(-40, -250, 40, -200, 70, -150);
  ctx.bezierCurveTo(200, -120, 250 * (0.85 + 0.15 * w), 20, 200, 150);
  ctx.bezierCurveTo(150, 260, -60, 280, -170, 190);
  ctx.bezierCurveTo(-250, 120, -230 * w, 0, -150 * w, -60);
  ctx.bezierCurveTo(-110, -110, -170, -180, -120, -230); ctx.closePath();
}
function stomach(x, y, s, { mood = 'calm', look = [0, 0], sq = 0, wob = 0, rot = 0, food = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot + wob * 0.04); ctx.scale(s * (1 + wob * 0.03), s * (1 - wob * 0.03));
  ctx.beginPath(); ctx.moveTo(-120, -225); ctx.lineTo(-138, -320); ctx.lineWidth = 70; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 56; ctx.strokeStyle = PINK; ctx.stroke();
  stomachPath(sq); fl(PINK);
  ctx.save(); stomachPath(sq); ctx.clip(); ctx.globalAlpha = 0.6; K.ell(-60, -40, 60, 110, PINK2, 0, 0.4); ctx.globalAlpha = 1;
  if (food > 0) for (let i = 0; i < 9; i++) K.circ(-110 + rnd(i) * 260, 170 - rnd(i + 5) * 110 * food, 22 + rnd(i + 2) * 14, i % 2 ? CRUMB : '#9AD06A', 4);
  ctx.restore();
  stomachPath(sq); st(K.LW * 1.3);
  face(10, 0, 1.25, mood, look);
  ctx.restore();
}
function broom(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  K.rrect(-12, -420, 24, 380, 12, P.wood, 6);
  ctx.beginPath(); ctx.moveTo(-40, -60); ctx.lineTo(40, -60); ctx.lineTo(95, 70); ctx.lineTo(-95, 70); ctx.closePath(); fl('#F2C14E'); st(6);
  for (const d of [-55, -20, 15, 50]) { ctx.beginPath(); ctx.moveTo(d * 0.6, -40); ctx.lineTo(d, 62); st(4, '#B98A2E'); }
  K.rrect(-46, -78, 92, 30, 10, '#E0574F', 6);
  ctx.restore();
}
function crumb(x, y, s, mood = 'calm', rot = 0) { if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-60, -40); ctx.lineTo(50, -55); ctx.lineTo(70, 30); ctx.lineTo(10, 60); ctx.lineTo(-65, 35); ctx.closePath(); fl(CRUMB); st(6);
  face(0, -2, 0.55, mood); ctx.restore(); }
function germ(x, y, s, mood = 'calm', t = 0) { if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + 0.2 * Math.sin(t * 6 + i); ctx.beginPath(); ctx.moveTo(Math.cos(a) * 55, Math.sin(a) * 55); ctx.lineTo(Math.cos(a) * 82, Math.sin(a) * 82); st(6); K.circ(Math.cos(a) * 86, Math.sin(a) * 86, 9, GERM, 5); }
  K.circ(0, 0, 62, GERM, 6); face(0, -6, 0.6, mood); ctx.restore(); }
function bubble(x, y, r, col = AIR) { if (r <= 1) return; K.circ(x, y, r, col, Math.max(4, r * 0.08)); K.circ(x - r * 0.35, y - r * 0.35, r * 0.22, '#fff', 0); }
/** the inside "hallway" of the gut, sideways: a pink tube; pinch = squeeze ring position (px), depth 0..1 */
function hallway(pinch, depth = 0.55, y0 = 560, y1 = 1180) {
  const mid = (y0 + y1) / 2, h = (y1 - y0) / 2, ww = 170;
  const r = (x) => h * (1 - depth * Math.exp(-Math.pow((x - pinch) / ww, 2)));
  ctx.beginPath(); ctx.moveTo(-200, mid - r(-200)); for (let x = -200; x <= 1280; x += 20) ctx.lineTo(x, mid - r(x));
  for (let x = 1280; x >= -200; x -= 20) ctx.lineTo(x, mid + r(x)); ctx.closePath(); fl(PINK2);
  ctx.save(); ctx.clip(); for (let i = -2; i < 14; i++) { const x = i * 110; ctx.beginPath(); ctx.moveTo(x, mid - h); ctx.quadraticCurveTo(x + 30, mid, x, mid + h); st(5, '#F3B6C3'); } ctx.restore();
  ctx.beginPath(); ctx.moveTo(-200, mid - r(-200)); for (let x = -200; x <= 1280; x += 20) ctx.lineTo(x, mid - r(x)); st(K.LW * 1.4);
  ctx.beginPath(); ctx.moveTo(-200, mid + r(-200)); for (let x = -200; x <= 1280; x += 20) ctx.lineTo(x, mid + r(x)); st(K.LW * 1.4);
  if (depth > 0.1) for (const sgn of [-1, 1]) for (const dx of [-60, 0, 60]) { const xx = pinch + dx, yy = mid + sgn * (r(xx) + 30); ctx.beginPath(); ctx.moveTo(xx - 14, yy - sgn * 18); ctx.lineTo(xx, yy); ctx.lineTo(xx + 14, yy - sgn * 18); st(7, PINKD); }
  return { mid, r };
}
/** a row of books with faces on a shelf; look 0..1 turns their eyes to camera and opens their mouths */
function books(y, s, look = 0, t = 0, n = 6, x0 = 60, x1 = 1020) {
  const cols = ['#8EC5FF', '#FFB38A', '#B9E58C', '#D3B5FF', '#FFE07A', '#9BE3DD', '#FF9EB5'];
  const w = (x1 - x0) / n;
  K.rrect(x0 - 40, y, x1 - x0 + 80, 34, 8, P.wood, 6);
  for (let i = 0; i < n; i++) {
    const h = (300 + 60 * rnd(i + 3)) * s, bw = w * 0.86, x = x0 + i * w + (w - bw) / 2;
    K.rrect(x, y - h, bw, h, 14, cols[i % cols.length], 6);
    K.rrect(x + 10, y - h + 40, bw - 20, 16, 6, '#ffffff88', 0);
    const fy = y - h * 0.48, side = i < n / 2 ? 1 : -1, lk = eo(clamp(look * 1.3 - i * 0.05));
    for (const sx of [-1, 1]) { const ex = x + bw / 2 + sx * bw * 0.2, r = (13 + 5 * lk) * Math.min(1.6, s * 1.2); K.circ(ex, fy, r + 7, '#fff', 4); K.circ(ex + side * (1 - lk) * 8, fy + (1 - lk) * 4, r * 0.62, INK, 0); }
    ctx.beginPath(); ctx.ellipse(x + bw / 2, fy + 46 * s, 9 + 4 * lk, 6 + 8 * lk, 0, 0, TAU); fl('#7A2A2E'); st(4);
  }
}
function library(floor = 1500) {
  A.bg('#E9E1FF', '#D7CCF7');
  ctx.fillStyle = '#CDBFF0'; ctx.fillRect(-300, floor, 1680, 900); K.line([[-300, floor], [1380, floor]], 6);
}
/** wobbly sound lines on both sides of a point */
function growlLines(x, y, k, t, spread = 300) {
  if (k <= 0) return;
  for (const sx of [-1, 1]) for (let j = 0; j < 3; j++) {
    const r0 = spread * 0.5 + j * 46, ph = t * 30 + j;
    ctx.beginPath();
    let first = true;
    for (let a = -0.55; a <= 0.551; a += 0.05) { const rr = r0 + 9 * Math.sin(a * 22 + ph); const xx = x + sx * Math.cos(a) * rr, yy = y + Math.sin(a) * rr; if (first) { ctx.moveTo(xx, yy); first = false; } else ctx.lineTo(xx, yy); }
    ctx.globalAlpha = k * (1 - j * 0.22); st(8); ctx.globalAlpha = 1;
  }
}
function blushFx(k) { return () => { if (k <= 0) return; ctx.globalAlpha = 0.85 * k; K.ell(300, 292, 48, 26, '#FF6F86', 0); K.ell(472, 292, 48, 26, '#FF6F86', 0); ctx.globalAlpha = 1; }; }
/** hero-space point -> screen, front view (rig: feet 385.5, 881; k = 0.86 * s) */
const bodyPt = (x, y, s, rx, ry) => [x + (rx - 385.5) * 0.86 * s, y + (ry - 881) * 0.86 * s];
/** the x-ray belly drawn over the hero's front body: stomach up top, curly gut below. glowS / glowG 0..1 */
function xray(x, y, s, glowS = 0, glowG = 0, t = 0) {
  const [cx, cy] = bodyPt(x, y, s, 386, 600), k = 0.86 * s;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
  ctx.globalAlpha = 0.92; K.ell(0, 40, 165, 190, '#E6F7FF', 5); ctx.globalAlpha = 1;
  ctx.save(); ctx.translate(-10 + 4 * Math.sin(t * 40) * glowS, -70); ctx.scale(0.3, 0.3); stomachPath(0); fl(glowS > 0.5 ? '#FF7F9A' : PINK); st(20); ctx.restore();
  const wig = 6 * Math.sin(t * 36) * glowG;
  ctx.save(); ctx.translate(0, 70 + wig);
  ctx.beginPath(); ctx.moveTo(-90, -30);
  for (let i = 0; i < 3; i++) { const yy = i * 40; ctx.bezierCurveTo(60, yy - 40, 120, yy - 10, 90, yy + 10); ctx.bezierCurveTo(40, yy + 40, -130, yy, -90, yy + 30); }
  ctx.lineWidth = 34; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); ctx.lineWidth = 22; ctx.strokeStyle = glowG > 0.5 ? '#FF7F9A' : '#F3B6C3'; ctx.stroke();
  ctx.restore();
  ctx.restore();
}
function sandwich(x, y, s, bite = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-150, 40); ctx.lineTo(150, 40); ctx.lineTo(150, 72); ctx.lineTo(-150, 72); ctx.closePath(); fl('#F2C98A'); st(6);
  ctx.beginPath(); ctx.moveTo(-160, 30); for (let i = 0; i <= 8; i++) ctx.lineTo(-160 + i * 40, i % 2 ? 46 : 22); st(12, '#7CC96B');
  K.rrect(-150, 12, 300, 20, 8, '#F27C6A', 5);
  ctx.beginPath(); ctx.moveTo(-150, 10); ctx.quadraticCurveTo(-150, -60, 0, -64); ctx.quadraticCurveTo(150, -60, 150, 10); ctx.closePath(); fl('#F2C98A'); st(6);
  ctx.restore();
  if (bite > 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (const d of [-30, 10, 50]) K.circ(-160, d - 10, 36 * bite, '#FFF1C9', 0); ctx.restore(); }
}
const tag = (txt, x, y, k, fill = '#FFD43B', sc = 1) => { if (k > 0) A.tag(txt, x, y, k * sc, fill); };

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const pop = (lt, at, dur = 0.22) => (lt < at ? 0 : eob(seg(lt, at, at + dur)));
  const blink = (t, k = 0) => { const ph = (t + k * 1.3) % 3.1; return ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0; };
  const wh = (t, g = 0.45) => cue(t, 'whoosh', { gain: g });
  const lineWords = (i) => T.words.filter((w) => w.line === i).map((w) => w.s);

  // The opening picture as a function of k = seconds from frame 0 (k < 0 = just before; the last shot ends on it: loop)
  const HX = 540, HY = 1770, HS = 1.9;
  const scene0 = (k, t) => {
    library(1560);
    ctx.save(); ctx.globalAlpha = 0.5; books(470, 0.8, 0, t, 7, -20, 1100); ctx.restore();
    const gr = k >= -0.04, g = k >= 0 ? Math.exp(-k * 1.3) : 0, [sx, sy] = A.shake(t, 7 * g);
    gog({ x: HX + sx, y: HY + sy, s: HS, view: 'front', mood: gr ? 'shock' : 'sus', look: gr ? [0, 0.9] : [Math.sin(t * 2.2) * 0.8, 0.1], blink: gr ? 0 : blink(t, 1), squash: gr ? 0.25 * g : 0, fx: blushFx(gr ? 1 : 0.35) });
    const [bx, by] = bodyPt(HX, HY, HS, 386, 610);
    growlLines(bx, by, gr ? Math.min(1, 0.45 + g) : 0, t, 520);
    tag('GRRR!', 270, 330, gr ? (k < 0 ? 0.8 : k < 0.18 ? 0.8 + 0.2 * eob(seg(k, 0, 0.18)) : 1) : 0, '#FFD43B', 1.05);
  };

  // 0 · frame 0: your stomach just growled, in a silent library
  add({ id: 'S00', at: 0, cam: [540, 900], zoom: 0.07, note: 'hero big and red-faced in a library, belly growl lines, GRRR!', draw(lt, d, t) { scene0(lt, t); } });
  cue(0.0, 'growl', { gain: 1.0, dur: 1.2 }); cue(0.05, 'pop', { gain: 0.4 });

  // 1 · everyone heard: the books on the shelves all turn and stare
  { const s1 = cut(1), hd = Wd('heard', 1) - s1;
  add({ id: 'S01', at: s1, cam: [540, 860], zoom: 0.08, note: 'close on two shelves of cute books; every book turns its eyes to camera by "heard"', draw(lt, d, t) {
    library(1700);
    books(800, 1.0, seg(lt, 0.05, hd + 0.1), t, 4, 150, 930);
    books(1290, 0.9, seg(lt, 0.25, hd + 0.3), t, 4, 150, 930);
  } });
  wh(s1, 0.35); cue(Wd('everyone', 1), 'pop', { gain: 0.4 }); cue(Wd('heard', 1), 'pop', { gain: 0.5 }); }

  // 2 · not just yelling "feed me": the stomach itself roars, FEED ME? tag, then a "?" as it tilts
  { const s2 = cut(2), fd = Wd('feed', 2) - s2, nt = Wd('not', 2) - s2;
  add({ id: 'S02', at: s2, cam: [540, 820], zoom: 0.06, note: 'big stomach character roars; "FEED ME?" tag on "feed"; "?" on "not"', draw(lt, d, t) {
    A.bg('#FFE9D6', '#FFD5B8');
    const roar = lt < fd + 0.55;
    stomach(560, 880, 1.45, { mood: roar ? 'roar' : 'calm', look: [0.4, -0.5], wob: Math.sin(t * 30) * (roar ? 1 : 0.2), rot: -0.08 * eo(seg(lt, nt, nt + 0.4)) });
    tag('FEED ME?', 540, 330, pop(lt, fd - 0.05), '#FFFFFF', 1.05);
    const q = pop(lt, nt); if (q) K.mark('?', 860, 560, q * 1.1);
  } });
  wh(s2); cue(s2 + 0.05, 'growl', { gain: 0.6, dur: 0.8 }); cue(Wd('feed', 2), 'pop', { gain: 0.5 }); cue(Wd('not', 2), 'boing', { gain: 0.4 }); }

  // 3 · it's CLEANING: the stomach grabs a broom, sparkles
  { const s3 = cut(3), cl = Wd('cleaning', 3) - s3;
  add({ id: 'S03', at: s3, cam: [540, 840], zoom: 0.07, note: 'stomach grabs a broom on "cleaning", sweeps, sparkles; CLEANING! tag', draw(lt, d, t) {
    A.bg('#DDF6EC', '#C3EEDD'); A.rays(540, 860, '#ffffff55', 14, t);
    const sw = Math.sin(lt * 9) * eo(seg(lt, cl, cl + 0.2));
    stomach(440, 860, 1.25, { mood: lt < cl ? 'calm' : 'happy', look: [1, 0.3], wob: 0.3 * sw });
    const b = pop(lt, cl - 0.12); if (b) broom(770 + 40 * sw, 1090, 1.0 * b, -0.35 + 0.25 * sw);
    K.sparkles(780, 1080, 1.2, seg(lt, cl, cl + 0.8));
    tag('CLEANING!', 540, 330, pop(lt, cl), '#9BE3DD', 1.05);
  } });
  wh(s3); cue(Wd('cleaning', 3) - 0.05, 'sparkle', { gain: 0.6, dur: 1.0 }); cue(Wd('cleaning', 3), 'pop', { gain: 0.5 }); }

  // 4 · after about two hours empty: the empty stomach watches a stopwatch race; 2 HOURS on "two"
  { const s4 = cut(4), tw = Wd('two', 4) - s4;
  add({ id: 'S04', at: s4, cam: [540, 840], zoom: 0.06, note: 'empty, droopy stomach left, big stopwatch spins fast, "2 HOURS" pill on "two"', draw(lt, d, t) {
    A.bg('#E4F3FC', '#C6E5F7');
    stomach(320, 1010, 1.15, { mood: 'sad', look: [1, -0.8], sq: 0.2, rot: 0.1 });
    K.stopwatch(690, 640, 1.85, lt * 45, '');
    const p = pop(lt, tw - 0.05); if (p) K.pill('2 HOURS', 690, 900, p * 1.3);
  } });
  wh(s4); for (let i = 0; i < 5; i++) cue(cut(4) + 0.15 + i * 0.32, 'tock', { gain: 0.45 }); cue(Wd('two', 4), 'pop', { gain: 0.55 }); }

  // 5 · it squeezes, like a broom sweeping a hallway: inside the gut, a squeeze ring travels; a broom rides it
  { const s5 = cut(5), sq = Wd('squeezes', 5) - s5, br = Wd('broom', 5) - s5;
  add({ id: 'S05', at: s5, cam: [540, 870], zoom: 0.06, note: 'inside view: pink tube; a squeeze ring pinches on "squeezes" and moves right; broom pops in on "broom" and sweeps along', draw(lt, d, t) {
    A.bg('#FFE3EA', '#FBCFDA');
    const px = lerp(220, 640, eio(seg(lt, sq, d)));
    const dep = 0.55 * eo(seg(lt, sq - 0.1, sq + 0.3));
    hallway(px, dep);
    const b = pop(lt, br - 0.1); if (b) broom(px - 40 + 20 * Math.sin(lt * 10), 1060, 0.9 * b, -0.5 + 0.2 * Math.sin(lt * 10));
    for (let i = 0; i < 3; i++) { const x0 = 420 + i * 190, cx = Math.max(x0, px + 120 + i * 80); crumb(cx, 900 - (i % 2) * 90, 1.0, cx > x0 + 5 ? 'shock' : 'calm', 0.3 * i); }
  } });
  wh(s5); cue(Wd('squeezes', 5), 'slide', { gain: 0.55, dur: 0.7 }); cue(Wd('broom', 5), 'pop', { gain: 0.5 }); cue(Wd('sweeping', 5), 'slide', { gain: 0.45, dur: 0.9 }); }

  // 6 · it sweeps out leftovers and germs: crumbs and germs get pushed off to the right, scared
  { const s6 = cut(6), lf = Wd('leftovers', 6) - s6, gm = Wd('germs', 6) - s6;
  add({ id: 'S06', at: s6, cam: [600, 880], zoom: 0.07, note: 'squeeze pushes a pile: crumbs pop on "leftovers", germs on "germs", all slide right; BYE! tag', draw(lt, d, t) {
    A.bg('#FFE3EA', '#FBCFDA');
    const px = lerp(160, 380, eio(seg(lt, 0, d)));
    hallway(px, 0.6);
    broom(px - 30 + 18 * Math.sin(lt * 11), 1060, 0.9, -0.5 + 0.2 * Math.sin(lt * 11));
    const push = (x0) => Math.min(800, Math.max(x0, px + 170) + 30 * Math.max(0, lt - 0.6));
    for (let i = 0; i < 3; i++) { const a = lf - 0.1 + i * 0.08; crumb(push(420 + i * 120), 1000 - i * 90, lt > a ? 0.95 + 0.2 * (pop(lt, a) - 1) + 0.12 * (1 - seg(lt, a, a + 0.3)) : 0.95, lt > a ? 'shock' : 'calm', 0.4 * i + (lt > a ? lt - a : 0)); }
    for (let i = 0; i < 2; i++) { const a = gm - 0.1 + i * 0.1; if (lt > a) germ(push(640 + i * 160), 760 + i * 150, 0.8 * pop(lt, a), 'shock', t); }
    tag('BYE!', 780, 400, pop(lt, gm + 0.3), '#FFFFFF', 0.9);
  } });
  wh(s6); cue(Wd('leftovers', 6), 'pop', { gain: 0.45 }); cue(Wd('germs', 6), 'boing', { gain: 0.5 }); }

  // 7 · air and juice get pushed along: bubbles and yellow juice squeezed past the moving pinch
  { const s7 = cut(7), ai = Wd('air', 7) - s7, ju = Wd('juice', 7) - s7;
  add({ id: 'S07', at: s7, cam: [540, 870], zoom: 0.06, note: 'tube: air bubbles (on "air") and juice blobs (on "juice") get shoved along by the pinch', draw(lt, d, t) {
    A.bg('#FFE3EA', '#FBCFDA');
    const px = lerp(200, 330, eio(seg(lt, 0, d)));
    const { mid } = hallway(px, 0.62);
    const drift = 60 * seg(lt, 0.2, d);
    for (let i = 0; i < 3; i++) { const k = pop(lt, ai + i * 0.07); if (k) bubble(px + 160 + i * 120 + drift + 12 * Math.sin(t * 4 + i), mid - 110 + (i % 2) * 120, (58 + 12 * (i % 2)) * k); }
    for (let i = 0; i < 3; i++) { const k = pop(lt, ju + i * 0.07); if (k) K.ell(px + 200 + i * 110 + drift, mid + 150 - (i % 2) * 260, 46 * k, 34 * k, JUICE, 5); }
    tag('AIR', 300, 400, pop(lt, ai), AIR, 0.85); tag('JUICE', 730, 400, pop(lt, ju), '#FFE07A', 0.85);
  } });
  wh(s7); cue(Wd('air', 7), 'bubbles', { gain: 0.5, dur: 1.6 }); cue(Wd('juice', 7), 'pop', { gain: 0.4 }); }

  // a zoom-in lens on the hero's belly (keeps the x-ray inside the app's safe zone, above the caption)
  const HB = { x: 300, y: 1640, s: 1.4 }, LX = 655, LY = 800, LR = 215;
  const bellyLens = (gS, gG, t, shk = 0) => {
    const [bx, by] = bodyPt(HB.x, HB.y, HB.s, 400, 620), [ox, oy] = A.shake(t, shk);
    ctx.save(); ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(LX + ox - LR * 0.75, LY + oy + LR * 0.66); ctx.lineTo(LX + ox - LR * 0.1, LY + oy + LR); ctx.closePath(); fl('#ffffff'); ctx.restore();
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(LX + ox - LR * 0.75, LY + oy + LR * 0.66); ctx.moveTo(bx, by); ctx.lineTo(LX + ox - LR * 0.1, LY + oy + LR); st(5);
    K.ell(bx, by, 46, 40, '#E6F7FF', 5);
    ctx.save(); ctx.translate(LX + ox, LY + oy);
    ctx.beginPath(); ctx.arc(0, 0, LR, 0, TAU); fl('#E6F7FF'); ctx.save(); ctx.clip();
    ctx.save(); ctx.translate(-12 + 5 * Math.sin(t * 40) * gS, -LR * 0.4); ctx.scale(LR / 560, LR / 560); stomachPath(0); fl(gS > 0.5 ? '#FF7F9A' : PINK); st(14); ctx.restore();
    const wig = 5 * Math.sin(t * 36) * gG, k = LR / 175;
    ctx.save(); ctx.translate(0, LR * 0.3 + wig); ctx.scale(k, k);
    ctx.beginPath(); ctx.moveTo(-90, -30);
    for (let i = 0; i < 3; i++) { const yy = i * 40; ctx.bezierCurveTo(60, yy - 40, 120, yy - 10, 90, yy + 10); ctx.bezierCurveTo(40, yy + 40, -130, yy, -90, yy + 30); }
    ctx.lineWidth = 34; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); ctx.lineWidth = 22; ctx.strokeStyle = gG > 0.5 ? '#FF7F9A' : '#F3B6C3'; ctx.stroke();
    ctx.restore(); ctx.restore();
    ctx.beginPath(); ctx.arc(0, 0, LR, 0, TAU); st(K.LW * 1.6);
    ctx.restore();
  };
  const heroB = (o) => gog({ x: HB.x, y: HB.y, s: HB.s, view: 'front', ...o });

  // 8a · glug, glug: two big bubbles squeeze through the pinch, one per "glug"
  { const s8 = cut(8), w8 = lineWords(8), gA = w8[0] - s8, gB = w8[1] - s8, th = Wd("that's", 8) - 0.08;
  add({ id: 'S08', at: s8, cam: [540, 870], zoom: 0.08, note: 'extreme close on the pinch: a big bubble squeezes through on each "glug" (GLUG tags)', draw(lt, d, t) {
    A.bg('#FFE3EA', '#FBCFDA');
    const { mid } = hallway(540, 0.68);
    [[gA, 0], [gB, 1]].forEach(([g, j]) => {
      const u = seg(lt, g - 0.25, g + 0.2), x = lerp(300, 770, eio(u)), rr = 95 * (1 - 0.5 * Math.exp(-Math.pow((x - 540) / 110, 2)));
      if (lt > g - 0.35) bubble(x, mid, rr * (j ? 0.9 : 1), AIR);
      tag('GLUG', j ? 720 : 320, j ? 440 : 360, pop(lt, g), j ? '#FFE07A' : AIR, 0.95);
    });
  } });
  wh(s8); cue(s8 + gA - 0.02, 'gulp', { gain: 0.6 }); cue(s8 + gB - 0.02, 'gulp', { gain: 0.6 });

  // 8b · that's the growl: back to the hero; a lens on his belly shows the stomach shaking
  add({ id: 'S08b', at: th, cam: [520, 950], zoom: 0.06, note: 'hero left, zoom lens on his belly: stomach glows and shakes on "growl", GRRR! tag', draw(lt, d, t) {
    A.bg('#E9E1FF', '#D7CCF7');
    const gw = Wd('growl', 8) - th, on = lt > gw - 0.05;
    heroB({ mood: on ? 'shock' : 'sus', look: [1, 0.5], blink: 0, fx: blushFx(on ? 0.8 : 0) });
    bellyLens(on ? 1 : 0, 0, t, on ? 6 * Math.exp(-(lt - gw) * 3) : 0);
    tag('GRRR!', 690, 500, pop(lt, gw), '#FFD43B', 0.85);
  } });
  cue(Wd('growl', 8) - 0.05, 'growl', { gain: 0.85, dur: 0.9 }); }

  // 9 · not just your stomach: the lens again, stomach lit; "?" on "not"
  { const s9 = cut(9), ns = Wd('not', 9) - s9;
  add({ id: 'S09', at: s9, cam: [560, 900], zoom: 0.07, note: 'closer: lens with the stomach lit, hero thinks, "?" on "not"', draw(lt, d, t) {
    A.bg('#E4F3FC', '#C6E5F7');
    heroB({ mood: 'think', look: [1, 0.3], blink: blink(t, 2), tilt: 0.08 * eo(seg(lt, ns, ns + 0.3)) });
    bellyLens(1, 0, t * 0.3);
    const q = pop(lt, ns); if (q) K.mark('?', 210, 500, q);
  } });
  wh(s9); cue(Wd('not', 9), 'boing', { gain: 0.4 }); }

  // 10 · often your gut, lower down: in the lens the curly gut lights up and wiggles; LOWER tag
  { const s10 = cut(10), gu = Wd('gut', 10) - s10, lo = Wd('lower', 10) - s10;
  add({ id: 'S10', at: s10, cam: [600, 960], zoom: 0.08, note: 'lens: the curly gut lights and wiggles on "gut" (stomach dims); LOWER tag on "lower"', draw(lt, d, t) {
    A.bg('#E4F3FC', '#C6E5F7');
    const on = lt > gu - 0.05;
    heroB({ mood: on ? 'shock' : 'think', look: [1, 0.6], blink: 0 });
    bellyLens(0, on ? 1 : 0, t, on ? 5 * Math.exp(-(lt - gu) * 2) : 0);
    tag('LOWER', 690, 1110, pop(lt, lo - 0.05), '#FFD43B', 0.85);
  } });
  wh(s10, 0.35); cue(Wd('gut', 10), 'growl', { gain: 0.75, dur: 1.0 }); cue(Wd('lower', 10), 'pop', { gain: 0.45 }); }

  // 11 · eat something, and the sweeping stops: hero bites a sandwich; then the stomach drops its broom
  { const s11 = cut(11), ea = Wd('eat', 11) - s11, sp = Wd('stops', 11) - s11, sw = Wd('sweeping', 11) - s11 - 0.1;
  add({ id: 'S11', at: s11, cam: [540, 860], zoom: 0.06, note: 'hero close-up bites a sandwich on "eat"; at "sweeping" the stomach (fed) drops the broom on "stops"', draw(lt, d, t) {
    if (lt < sw) {
      A.bg('#FFF1C9', '#FBE39A');
      const bite = seg(lt, ea + 0.15, ea + 0.3);
      A.closeup(420, 760, 270, { view: 'front', mood: bite > 0 ? 'happy' : 'smile', look: [0.8, 0.6], blink: 0, fx: bite > 0 ? () => A.cheeks(0.8, Math.sin(lt * 18)) : null });
      sandwich(lerp(860, 700, eo(seg(lt, 0, ea + 0.1))), 1040, 1.15, bite);
    } else {
      A.bg('#DDF6EC', '#C3EEDD');
      const dropT = sp - 0.05, fallen = lt > dropT;
      stomach(440, 860, 1.2, { mood: fallen ? 'happy' : 'calm', look: [1, 0.6], food: 1 });
      broom(790, 1110, 1.0, fallen ? lerp(-0.3, -1.45, eob(seg(lt, dropT, dropT + 0.3))) : -0.3 + 0.25 * Math.sin(lt * 10));
      tag('STOP!', 760, 360, pop(lt, sp), '#FFFFFF', 0.95);
    }
  } });
  wh(s11); cue(Wd('eat', 11) + 0.15, 'gulp', { gain: 0.55 }); cue(s11 + sw, 'whoosh', { gain: 0.35 }); cue(Wd('stops', 11), 'plop', { gain: 0.6 }); }

  // 12 · where did yours growl the loudest? three answer tags pop around the thinking hero
  { const s12 = cut(12), lo = Wd('loudest', 12) - s12;
  add({ id: 'S12', at: s12, cam: [540, 900], zoom: 0.06, note: 'hero close-up thinking; CLASS? / BUS? / DATE? tags pop in during the question', draw(lt, d, t) {
    A.bg('#FFF1C9', '#FBE39A');
    A.closeup(540, 900, 280, { view: 'front', mood: 'think', look: [-0.5, -0.6], blink: blink(t, 5), tilt: 0.06 * Math.sin(lt * 2) });
    tag('CLASS?', 280, 420, pop(lt, 0.15), AIR, 0.9); tag('BUS?', 750, 330, pop(lt, 0.45), '#FFB38A', 0.9); tag('DATE?', 740, 560, pop(lt, lo - 0.1), '#B9E58C', 0.9);
  } });
  wh(s12); cue(s12 + 0.15, 'pop', { gain: 0.4 }); cue(s12 + 0.45, 'pop', { gain: 0.4 }); cue(Wd('loudest', 12) - 0.1, 'pop', { gain: 0.45 }); }

  // 13 · because it always picks the quietest room...: back to the library from frame 0; ends on frame 0's picture (loop)
  { const s13 = cut(13), qr = Wd('quietest', 13) - s13;
  add({ id: 'S13', at: s13, cam: [540, 900], zoom: 0.05, note: 'the library from frame 0: hero calm, looks around; SHHH; by the last frame it is the opening picture', draw(lt, d, t) {
    const k = (s13 + lt) - T.dur;           // seconds until the loop point (negative)
    scene0(k, t);
    tag('SHHH', 760, 420, pop(lt, qr) * (k < -0.12 ? 1 : 0), '#FFFFFF', 0.9);
  } });
  wh(s13, 0.35); cue(Wd('quietest', 13), 'pop', { gain: 0.35 }); }

  return { shots: S, cues: CUES };
}
