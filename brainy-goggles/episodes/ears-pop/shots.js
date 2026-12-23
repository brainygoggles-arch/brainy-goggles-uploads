// WHY DO YOUR EARS POP? SWALLOW RIGHT NOW. Swallow: did your ears click? That was a secret door: a tiny tunnel from your
// throat to your ear. It stays shut; every gulp pops it open; air slips through; that's the click. On a plane the air outside
// changes fast, the little door can't keep up, the eardrum gets pulled in and sounds go far away. One big gulp: POP, you're back.
// Opening style "face": frame 0 = one big hero face mid-gulp with a yellow CLICK star at his ear. The last shot returns to it (loop).
import { ctx, clamp, lerp, seg, eo, eio, eob, L, Wd, T, TAU, rnd } from './core/lib.js';
import * as K from './core/kit.js';
import * as A from './core/acts.js';
import { gog } from './core/gog.js';
const { P } = K, INK = '#141414';
const TUBE = '#BFE6F7', TUBE_D = '#8FD3F4', XRAY = '#E3F5FF', PINK = '#FFB9C6', DOOR = '#F2A65A', DOOR_D = '#D9853B', GOLD = '#FFD43B';
const st = (w = K.LW, c = INK) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
const fl = (c) => { ctx.fillStyle = c; ctx.fill(); };
const at = (x, y, s, r, f) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s); f(); ctx.restore(); };

/** a cute prop face; s 1 = eyes 88 px apart */
function face(x, y, s, mood = 'calm', look = [0, 0]) {
  at(x, y, s, 0, () => {
    const lx = look[0] * 7, ly = look[1] * 5;
    for (const sx of [-1, 1]) {
      const ex = sx * 44;
      if (mood === 'happy') { ctx.beginPath(); ctx.arc(ex, 6, 13, Math.PI * 1.1, Math.PI * 1.9); st(8); }
      else if (mood === 'sleep' || mood === 'strain') { ctx.beginPath(); ctx.moveTo(ex - 14, mood === 'strain' ? -8 * sx : 0); ctx.lineTo(ex + 14, mood === 'strain' ? 8 * sx : 0); st(8); }
      else { const r = mood === 'shock' ? 18 : 14; K.circ(ex + lx, ly, r, INK, 0); K.circ(ex + lx - 5, ly - 5, r * 0.32, '#fff', 0); }
      K.ell(sx * 78, 30, 18, 11, '#FF8FA0', 0);
    }
    ctx.beginPath();
    if (mood === 'happy') { ctx.moveTo(-26, 26); ctx.quadraticCurveTo(0, 62, 26, 26); ctx.closePath(); fl('#7A2A2E'); st(7); }
    else if (mood === 'shock') { ctx.ellipse(0, 42, 15, 20, 0, 0, TAU); fl('#7A2A2E'); st(6); }
    else if (mood === 'sad') { ctx.moveTo(-20, 46); ctx.quadraticCurveTo(0, 28, 20, 46); st(7); }
    else if (mood === 'strain') { ctx.roundRect(-24, 30, 48, 20, 8); fl('#fff'); st(6); }
    else if (mood === 'sleep') { ctx.moveTo(-12, 36); ctx.quadraticCurveTo(0, 42, 12, 36); st(6); }
    else { ctx.moveTo(-18, 32); ctx.quadraticCurveTo(4, 48, 22, 30); st(7); }
  });
}
/** yellow impact star, p 0..1 grows then fades */
function star(x, y, s, p, rot = 0) {
  if (p <= 0 || p >= 1) return;
  at(x, y, s * (0.7 + 0.3 * eo(clamp(p * 3))), rot + p * 0.5, () => {
    ctx.globalAlpha = clamp((1 - p) / 0.3); ctx.beginPath();
    for (let i = 0; i < 20; i++) { const r = i % 2 ? 48 : 100, a = i * Math.PI / 10; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    ctx.closePath(); fl(GOLD); st(7); ctx.globalAlpha = 1;
  });
}
/** a little arched wooden door with a face; open 0..1 swings it (squashes its width), light behind */
function door(x, y, s, open = 0, mood = 'calm', look = [0, 0]) {
  at(x, y, s, 0, () => {
    ctx.beginPath(); ctx.moveTo(-110, 150); ctx.lineTo(-110, -60); ctx.arc(0, -60, 110, Math.PI, 0); ctx.lineTo(110, 150); ctx.closePath(); fl('#FFF3C4'); st(8);
    if (open > 0) { ctx.save(); ctx.globalAlpha = open; ctx.beginPath(); ctx.moveTo(-96, 150); ctx.lineTo(-96, -60); ctx.arc(0, -60, 96, Math.PI, 0); ctx.lineTo(96, 150); ctx.closePath(); fl('#FFFBE6'); ctx.restore(); }
    const w = 1 - 0.82 * open;
    ctx.save(); ctx.translate(-96, 0); ctx.scale(w, 1);
    ctx.beginPath(); ctx.moveTo(0, 150); ctx.lineTo(0, -60); ctx.arc(96, -60, 96, Math.PI, 0); ctx.lineTo(192, 150); ctx.closePath(); fl(DOOR); st(8 / Math.max(w, 0.3));
    for (const yy of [-40, 40]) { ctx.beginPath(); ctx.moveTo(20, yy); ctx.lineTo(172, yy); st(4 / Math.max(w, 0.3), DOOR_D); }
    ctx.restore();
    if (open < 0.5) { K.circ(-96 + 160 * w, 30, 11, GOLD, 4); face(-96 + 96 * w, -50, 0.55 * w + 0.05, mood, look); }
  });
}
/** a see-through tunnel along a quadratic curve [a, c, b], drawn to fraction p */
function tunnel(pts, p = 1, w = 70, glow = 0) {
  if (p <= 0) return;
  const n = 40, path = [];
  for (let i = 0; i <= n * p; i++) {
    const u = i / n, [a, c, b] = pts;
    path.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]);
  }
  if (path.length < 2) return;
  K.line(path, w + 14, INK); K.line(path, w, glow ? '#DDF6FF' : TUBE);
  if (glow) { ctx.globalAlpha = 0.5 * glow; K.line(path, w * 0.4, '#FFFFFF'); ctx.globalAlpha = 1; }
}
/** the eardrum: a round drum skin with a face, dent 0..1 pulls it in (shown as a deeper dish) */
function eardrum(x, y, s, dent = 0, mood = 'calm', look = [0, 0]) {
  at(x, y, s, 0, () => {
    K.circ(0, 0, 150, '#F7D9A8', 9);
    ctx.beginPath(); ctx.ellipse(0, 0, 122 - 30 * dent, 122 - 30 * dent, 0, 0, TAU); fl(dent ? `rgb(${Math.round(255 - 40 * dent)},${Math.round(236 - 50 * dent)},${Math.round(210 - 50 * dent)})` : '#FFEFD6'); st(5);
    if (dent > 0) { ctx.globalAlpha = dent; K.ell(0, 0, 70, 70, '#E8B98A', 0); ctx.globalAlpha = 1; }
    face(0, 8, 0.95 - 0.25 * dent, mood, look);
  });
}
/** a puff of air with a face */
function airPuff(x, y, s, mood = 'happy') {
  at(x, y, s, 0, () => {
    for (const [dx, dy, r] of [[-40, 6, 44], [10, -18, 52], [52, 10, 40]]) K.circ(dx, dy, r, '#FFFFFF', 6);
    for (const [dx, dy, r] of [[-40, 6, 38], [10, -18, 46], [52, 10, 34]]) K.circ(dx, dy, r, '#FFFFFF', 0);
    face(6, 2, 0.42, mood);
  });
}
/** a glass of water (side), level 0..1 */
function glass(x, y, s, rot = 0, level = 0.7) {
  at(x, y, s, rot, () => {
    ctx.save(); ctx.beginPath(); ctx.moveTo(-70, -170); ctx.lineTo(70, -170); ctx.lineTo(56, 170); ctx.lineTo(-56, 170); ctx.closePath(); ctx.clip();
    ctx.fillStyle = '#EAF7FD'; ctx.fillRect(-90, -190, 180, 380);
    ctx.fillStyle = TUBE_D; ctx.fillRect(-90, 170 - 340 * level, 180, 400); ctx.restore();
    ctx.beginPath(); ctx.moveTo(-70, -170); ctx.lineTo(70, -170); ctx.lineTo(56, 170); ctx.lineTo(-56, 170); ctx.closePath(); st(7);
    ctx.beginPath(); ctx.moveTo(-40, -130); ctx.lineTo(-32, 100); st(10, '#FFFFFF');
  });
}
/** a plane window with clouds; tilt rotates the outside view; t moves clouds; speed scales cloud motion */
function planeWindow(x, y, s, t, tilt = 0, speed = 1) {
  at(x, y, s, 0, () => {
    K.rrect(-200, -280, 400, 560, 190, '#E7E9EF', 9);
    ctx.save(); ctx.beginPath(); ctx.roundRect(-150, -225, 300, 450, 150); ctx.clip();
    ctx.rotate(tilt);
    ctx.fillStyle = '#8FD3F4'; ctx.fillRect(-400, -500, 800, 1000);
    ctx.fillStyle = '#C8ECFA'; ctx.fillRect(-400, 60, 800, 600);
    for (let i = 0; i < 5; i++) {
      const yy = ((i * 170 - t * 160 * speed) % 850 + 850) % 850 - 420, xx = (rnd(i) - 0.5) * 220;
      for (const [dx, dy, r] of [[-40, 6, 40], [10, -16, 50], [56, 8, 36]]) K.circ(xx + dx, yy + dy, r, '#FFFFFF', 0);
    }
    ctx.restore();
    ctx.beginPath(); ctx.roundRect(-150, -225, 300, 450, 150); st(8);
    K.rrect(-120, -258, 240, 22, 11, '#CED2DB', 5);
  });
}
/** an air gauge: needle angle a (rad, 0 = up) */
function gauge(x, y, s, a, label = 'AIR') {
  at(x, y, s, 0, () => {
    K.circ(0, 0, 130, '#FFFFFF', 9);
    for (let i = 0; i < 9; i++) { const q = -2.2 + i * 0.55; K.line([[Math.sin(q) * 92, -Math.cos(q) * 92], [Math.sin(q) * 112, -Math.cos(q) * 112]], 6); }
    ctx.beginPath(); ctx.arc(0, 0, 100, -Math.PI / 2 + 1.1, -Math.PI / 2 + 2.2); st(14, P.red);
    K.line([[0, 0], [Math.sin(a) * 92, -Math.cos(a) * 92]], 10, INK); K.circ(0, 0, 16, INK, 0);
    K.label(label, 0, 66, 34);
  });
}
/** pack of gum with one pink bubble */
function gum(x, y, s, b = 1) {
  at(x, y, s, 0, () => {
    K.rrect(-110, -60, 220, 120, 24, '#7ED6A5', 8); K.rrect(-110, -60, 70, 120, 24, '#FFFFFF', 8);
    K.label('GUM', 30, 14, 46);
    if (b > 0) { K.circ(70, -150, 80 * b, PINK, 8); K.circ(44, -176, 16 * b, '#FFE3EA', 0); }
  });
}
/** sound rings; faint 0..1 makes them faint */
function rings(x, y, s, t, dir = 1, faint = 0) {
  for (let i = 0; i < 3; i++) {
    const u = ((t * 1.4 + i / 3) % 1);
    ctx.globalAlpha = (1 - u) * (1 - 0.8 * faint);
    ctx.beginPath(); ctx.arc(x, y, (40 + u * 120) * s * (1 - 0.5 * faint), dir > 0 ? -0.7 : Math.PI - 0.7, dir > 0 ? 0.7 : Math.PI + 0.7); st(9 * s);
    ctx.globalAlpha = 1;
  }
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const pop = (lt, at, dur = 0.22) => (lt < at ? 0 : eob(seg(lt, at, at + dur)));
  const blink = (t, k = 0) => { const ph = (t + k * 1.3) % 3.1; return ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0; };
  // head-space helpers (front closeup): head centre (386, 221), r 155. EAR = his right edge (screen right).
  const HC = [386, 221], EARH = [548, 236];
  const headToScreen = (cx, cy, r, [hx, hy]) => [cx + (hx - HC[0]) * r / 155, cy + (hy - HC[1]) * r / 155];
  // the gulp: cheeks puff, then a bump runs down his throat (drawn in head space)
  const gulpFx = (g) => () => { if (g <= 0) return; A.cheeks(clamp(1 - g * 1.6)); };
  const F0 = { cx: 420, cy: 720, r: 290 };   // the frame-0 face

  // 1 · frame 0: ONE big face mid-gulp, a yellow CLICK star at his ear, he jolts (eyes wide)
  add({ id: 'S01', at: 0, cam: [520, 700], zoom: 0.05, note: 'big hero face (front), cheeks puffed mid-gulp, CLICK star at his ear at 0.0 s, eyes go wide', draw(lt, d, t) {
    K.room('blue', 1700); K.windowPane(860, 300, 200, 230);
    const g = clamp(0.25 + lt / 0.9), [sx, sy] = A.shake(lt, lt < 0.3 ? 8 : 0);
    A.closeup(F0.cx + sx, F0.cy + sy, F0.r, { mood: lt < 0.12 ? 'calm' : 'shock', look: [0.7, -0.2], blink: 0, fx: gulpFx(g) });
    const [ex, ey] = headToScreen(F0.cx, F0.cy, F0.r, EARH);
    star(ex + 40, ey - 10, 1.05, lt < 1.25 ? 0.02 + lt / 1.3 : 1);
    if (lt < 1.4) A.tag('CLICK!', ex - 60, ey - 250, pop(lt, 0.0, 0.18) * 0.95);
  } });
  cue(0.0, 'pop', { gain: 0.7 }); cue(0.02, 'gulp', { gain: 0.35 });

  // 2 · "Did your ears click?": tight three-quarter head, he listens; sound rings at his ear, "?" on "click"
  { const st0 = cut(1);
  add({ id: 'S02', at: st0, cam: [540, 760], zoom: 0.07, note: 'hero head close (q34), listening, rings at his ear, "?" on "click"', draw(lt, d, t) {
    K.room('blue', 1700);
    const ck = Wd('click', 1) - st0;
    gog({ x: 400, y: 2290, s: 2.3, view: 'q34', mood: lt < ck ? 'think' : 'sus', look: [1, -0.6], blink: blink(t, 1), tilt: -0.12 * eo(seg(lt, 0, 0.4)) });
    rings(700, 640, 1.3, t, 1);
    const k = pop(lt, ck); if (k) K.mark('?', 780, 400, 1.2 * k);
  } });
  cue(st0, 'whoosh', { gain: 0.4 }); cue(Wd('click', 1), 'boing', { gain: 0.4 }); }

  // 3 · "That was a secret door.": a tiny door with a face, glowing; it creaks open on "door"
  { const st0 = cut(2);
  add({ id: 'S03', at: st0, cam: [540, 760], zoom: 0.07, note: 'pink wall, a little door with a face swings open on "door", light pours out; hero peeks from the left', draw(lt, d, t) {
    A.bg('#F6E7F0', '#EBD3E2');
    const dr = Wd('door', 2) - st0, se = Wd('secret', 2) - st0, o = eio(seg(lt, dr - 0.1, dr + 0.35));
    if (o > 0) { ctx.globalAlpha = 0.5 * o; A.rays(600, 760, '#FFF1B8', 14, t); ctx.globalAlpha = 1; }
    door(600, 790, 2.1, o, lt < se ? 'calm' : 'shock', [-0.6, 0]);
    A.closeup(220, 500, 150, { view: 'q34', mood: lt < dr ? 'sus' : 'shock', look: [1, 0.4], blink: blink(t, 2) });
    K.sparkles(600, 560, 1.2, seg(lt, dr, dr + 0.9));
  } });
  cue(st0, 'whoosh', { gain: 0.4 }); cue(Wd('secret', 2), 'pop', { gain: 0.35 }); cue(Wd('door', 2), 'slide', { dur: 0.4, gain: 0.45 }); cue(Wd('door', 2) + 0.1, 'sparkle', { dur: 0.6, gain: 0.35 }); }

  // 4 · "A tiny tunnel runs from your throat": see-through head, a tunnel grows up from the back of his throat
  { const st0 = cut(3);
  add({ id: 'S04', at: st0, cam: [540, 720], zoom: 0.06, note: 'front close-up, head turns see-through, a blue tunnel grows from his throat on "throat"', draw(lt, d, t) {
    K.room('blue', 1700);
    const C = { cx: 470, cy: 700, r: 270 }, tn = Wd('tunnel', 3) - st0, th = Wd('throat', 3) - st0;
    A.closeup(C.cx, C.cy, C.r, { mood: lt < tn ? 'calm' : 'shock', look: [0.4, 0.6], blink: blink(t, 3), fx: () => {
      ctx.globalAlpha = 0.55 * eo(seg(lt, 0, 0.4)); K.circ(386, 221, 150, XRAY, 0); ctx.globalAlpha = 1;
      tunnel([[396, 366], [500, 350], [548, 236]], 0.12 + 0.5 * eio(seg(lt, tn, th + 0.5)), 26);
      if (lt > th) K.circ(396, 366, 22 * pop(lt, th), '#FF8FA0', 5);
    } });
  } });
  cue(st0, 'whoosh', { gain: 0.4 }); cue(Wd('tunnel', 3), 'slide', { dur: 1.2, gain: 0.4 }); cue(Wd('throat', 3), 'pop', { gain: 0.4 }); }

  // 5 · "to your ear.": the tunnel reaches his ear, the ear end glows
  { const st0 = cut(4);
  add({ id: 'S05', at: st0, cam: [640, 620], zoom: 0.08, note: 'same see-through head, closer: tunnel finishes at his ear on "ear", ear glows gold', draw(lt, d, t) {
    K.room('blue', 1700);
    const C = { cx: 400, cy: 720, r: 330 }, er = Wd('ear', 4) - st0;
    A.closeup(C.cx, C.cy, C.r, { mood: lt < er ? 'shock' : 'happy', look: [0.9, -0.1], blink: blink(t, 4), fx: () => {
      ctx.globalAlpha = 0.55; K.circ(386, 221, 150, XRAY, 0); ctx.globalAlpha = 1;
      tunnel([[396, 366], [500, 350], [548, 236]], 0.62 + 0.38 * eio(seg(lt, 0, er + 0.1)), 26, lt > er ? 1 : 0);
    } });
    const [ex, ey] = headToScreen(C.cx, C.cy, C.r, EARH), g = pop(lt, er);
    if (g) { ctx.globalAlpha = 0.4 * g; K.circ(ex, ey, 110 * g, GOLD, 0); ctx.globalAlpha = 1; K.circ(ex + 10, ey, 40 * g, '#F7D9A8', 6); }
  } });
  cue(st0, 'whoosh', { gain: 0.35 }); cue(Wd('ear', 4), 'bell', { gain: 0.35 }); }

  // 6 · "It stays shut.": inside the tunnel, the little door is shut and asleep
  { const st0 = cut(5);
  add({ id: 'S06', at: st0, cam: [540, 760], zoom: 0.06, note: 'inside the blue tunnel: the door is shut, asleep (zzz); SHUT pill on "shut"', draw(lt, d, t) {
    A.bg('#DDF2FB', '#BFE6F7');
    K.rrect(-200, 380, 1480, 760, 0, '#CDEEFB', 0); K.line([[-200, 380], [1280, 380]], 10); K.line([[-200, 1140], [1280, 1140]], 10);
    door(540, 800, 2.0, 0, 'sleep');
    for (let i = 0; i < 3; i++) { const u = ((lt * 0.7 + i / 3) % 1); ctx.globalAlpha = Math.sin(u * Math.PI); K.label('z', 760 + u * 60, 470 - u * 120 - i * 6, 54 + i * 8); ctx.globalAlpha = 1; }
    const k = pop(lt, Wd('shut', 5) - st0); if (k) K.pill('SHUT', 540, 1060, 1.0 * k, P.red);
  } });
  cue(st0, 'whoosh', { gain: 0.4 }); cue(Wd('shut', 5), 'thud', { gain: 0.45 }); }

  // 7 · "Every gulp pops it open.": hero drinks a glass; on "pops" the door in the bubble swings open
  { const st0 = cut(6);
  add({ id: 'S07', at: st0, cam: [540, 760], zoom: 0.05, note: 'hero close tips a glass on "gulp"; inset circle: the door pops open on "pops"', draw(lt, d, t) {
    K.room('yellow', 1700); K.windowPane(160, 280, 180, 210);
    const gp = Wd('gulp', 6) - st0, pp = Wd('pops', 6) - st0, tip = eio(seg(lt, 0, gp));
    A.closeup(360, 860, 230, { mood: lt < pp ? 'calm' : 'happy', look: [0.6, 0.2], blink: lt < gp ? blink(t, 5) : 0.9, fx: gulpFx(seg(lt, gp, pp + 0.4)) });
    glass(lerp(640, 580, tip), lerp(1180, 1020, tip), 0.9, -0.9 * tip, lerp(0.75, 0.45, seg(lt, gp, pp)));
    K.circ(690, 470, 180, '#FFFFFF', 8);
    ctx.save(); ctx.beginPath(); ctx.arc(690, 470, 174, 0, TAU); ctx.clip(); ctx.fillStyle = '#CDEEFB'; ctx.fillRect(490, 270, 400, 400);
    door(690, 500, 1.1, eob(seg(lt, pp, pp + 0.3)), 'sleep'); ctx.restore();
    ctx.beginPath(); ctx.arc(690, 470, 180, 0, TAU); st(8);
    star(800, 330, 0.7, seg(lt, pp, pp + 0.6));
  } });
  cue(st0, 'whoosh', { gain: 0.4 }); cue(Wd('gulp', 6), 'gulp', { gain: 0.6 }); cue(Wd('pops', 6), 'pop', { gain: 0.55 }); }

  // 8 · "Air slips through.": side view of the tunnel, door open, happy air puffs slide through toward the drum
  { const st0 = cut(7);
  add({ id: 'S08', at: st0, cam: [540, 780], zoom: 0.06, note: 'tunnel side view: open door left, air puffs with faces slide right to the eardrum on "slips"', draw(lt, d, t) {
    A.bg('#DDF2FB', '#BFE6F7');
    K.rrect(-200, 560, 1480, 460, 0, '#CDEEFB', 0); K.line([[-200, 560], [1280, 560]], 10); K.line([[-200, 1020], [1280, 1020]], 10);
    door(240, 830, 1.15, 0.95, 'happy');
    eardrum(800, 790, 1.05, 0, 'calm', [-0.8, 0]);
    const sl = Wd('slips', 7) - st0;
    for (let i = 0; i < 3; i++) { const u = seg(lt, sl - 0.3 + i * 0.25, sl + 0.9 + i * 0.25); if (u > 0 && u < 1) airPuff(lerp(280, 620, eio(u)), 780 + Math.sin(t * 6 + i) * 14 + (i - 1) * 40, 1.1, 'happy'); }
  } });
  cue(st0, 'whoosh', { gain: 0.4 }); cue(Wd('slips', 7), 'slide', { dur: 0.9, gain: 0.45 }); }

  // 9 · "That's the click.": the drum, close: on "click" a CLICK star, it smiles
  { const st0 = cut(8);
  add({ id: 'S09', at: st0, cam: [540, 760], zoom: 0.07, note: 'eardrum close, a puff bumps it, CLICK star + pill on "click", drum smiles', draw(lt, d, t) {
    A.bg('#FFF4D6', '#FFE6A8');
    const ck = Wd('click', 8) - st0, k = pop(lt, ck);
    eardrum(560, 760, 1.8, 0, lt < ck ? 'shock' : 'happy', [-0.5, 0]);
    airPuff(lerp(150, 230, eo(seg(lt, 0, ck))), 760, 1.3, 'happy');
    star(730, 500, 1.2, seg(lt, ck, ck + 0.7));
    if (k) K.pill('CLICK', 540, 1150, 1.15 * k, INK);
  } });
  cue(st0, 'whoosh', { gain: 0.4 }); cue(Wd('click', 8), 'pop', { gain: 0.6 }); }

  // 10 · "Now you're on a plane.": hero in a plane seat beside an oval window, clouds drifting
  { const st0 = cut(9);
  add({ id: 'S10', at: st0, cam: [540, 760], zoom: 0.05, note: 'plane cabin: oval window right with clouds, hero close on the left, smiling, looks out on "plane"', draw(lt, d, t) {
    A.bg('#F1EFEA', '#DCD8CF');
    K.rrect(-100, 1180, 1280, 900, 0, '#7FA7D9', 8);
    planeWindow(670, 640, 0.95, t);
    const pl = Wd('plane', 9) - st0;
    K.rrect(60, 1000, 520, 400, 60, '#4A6FA5', 8);
    A.closeup(320, 760, 210, { view: 'q34', mood: 'smile', look: lt < pl ? [-0.3, 0] : [1, -0.3], blink: blink(t, 6), tilt: 0.04 * Math.sin(lt * 2) });
  } });
  cue(st0, 'whoosh', { gain: 0.4 }); cue(L(9) + 0.1, 'wind', { dur: 1.4, gain: 0.35 }); cue(Wd('plane', 9), 'bell', { gain: 0.3 }); }

  // 11 · "The air outside changes fast.": the window view tilts down, clouds rush; an AIR gauge swings on "fast"
  { const st0 = cut(10);
  add({ id: 'S11', at: st0, cam: [540, 740], zoom: 0.06, note: 'window close, plane tips down (clouds rush), AIR gauge needle swings hard on "changes"/"fast", FAST tag', draw(lt, d, t) {
    A.bg('#F1EFEA', '#DCD8CF');
    const ch = Wd('changes', 10) - st0, fs = Wd('fast', 10) - st0;
    planeWindow(400, 680, 1.35, t, -0.35 * eio(seg(lt, 0, ch)), 1 + 3 * seg(lt, 0, ch));
    const a = lerp(-1.4, 1.6, eio(seg(lt, ch - 0.2, fs))) + (lt > fs ? 0.08 * Math.sin(lt * 30) * Math.max(0, 1 - (lt - fs)) : 0);
    gauge(740, 1060, 1.05, a);
    const k = pop(lt, fs); if (k) A.tag('FAST', 730, 760, 0.9 * k, GOLD);
  } });
  cue(st0, 'whoosh', { gain: 0.4 }); cue(Wd('changes', 10), 'zip', { gain: 0.4 }); cue(Wd('fast', 10), 'boing', { gain: 0.45 }); }

  // 12 · "Your little door can't keep up.": the door, stuck shut, strains and sweats; air puffs pile up against it
  { const st0 = cut(11);
  add({ id: 'S12', at: st0, cam: [540, 780], zoom: 0.07, note: 'inside the tunnel: door shut, straining face, shaking, sweat drops; puffs pile up', draw(lt, d, t) {
    A.bg('#DDF2FB', '#BFE6F7');
    K.rrect(-200, 380, 1480, 760, 0, '#CDEEFB', 0); K.line([[-200, 380], [1280, 380]], 10); K.line([[-200, 1140], [1280, 1140]], 10);
    const cn = Wd("can't", 11) - st0, [sx, sy] = A.shake(lt, lt > cn ? 7 : 2);
    door(580 + sx, 800 + sy, 2.0, 0.04 * Math.abs(Math.sin(lt * 20)), lt > cn ? 'strain' : 'shock');
    for (let i = 0; i < 2; i++) { const u = (lt * 1.2 + i * 0.5) % 1; K.ell(800 + i * 40, 520 + u * 90, 12, 18, '#8FD3F4', 4); }
    for (let i = 0; i < 4; i++) { const u = pop(lt, 0.1 + i * 0.25); if (u) airPuff(180 + (i % 2) * 70, 560 + i * 120, 1.0 * u, 'sad'); }
  } });
  cue(st0, 'whoosh', { gain: 0.4 }); cue(Wd("can't", 11), 'thud', { gain: 0.45 }); cue(Wd('up', 11), 'boing', { gain: 0.35 }); }

  // 13 · "Your eardrum gets pulled in.": the drum caves in, arrows pointing inward, shocked face
  { const st0 = cut(12);
  add({ id: 'S13', at: st0, cam: [540, 760], zoom: 0.06, note: 'eardrum close: on "pulled" it caves in (deeper dish, smaller face), arrows push in', draw(lt, d, t) {
    A.bg('#FFF4D6', '#FFE6A8');
    const pu = Wd('pulled', 12) - st0, dn = eio(seg(lt, pu - 0.1, pu + 0.5));
    eardrum(490, 760, 1.75, dn, lt < pu ? 'calm' : 'shock', [0, 0.3]);
    for (const [x, dir] of [[170, 1], [810, -1]]) { const k = pop(lt, pu); if (k) at(x + dir * 30 * dn, 760, k, dir > 0 ? 0 : Math.PI, () => { K.line([[-60, 0], [50, 0]], 22); ctx.beginPath(); ctx.moveTo(90, 0); ctx.lineTo(30, -44); ctx.lineTo(30, 44); ctx.closePath(); fl(INK); }); }
  } });
  cue(st0, 'whoosh', { gain: 0.4 }); cue(Wd('pulled', 12), 'slide', { dur: 0.5, gain: 0.45 }); }

  // 14 · "Sounds go far away.": a flight attendant talks, her sound rings go faint; hero squints, "?"
  { const st0 = cut(13);
  add({ id: 'S14', at: st0, cam: [540, 760], zoom: 0.05, note: 'cabin: attendant (pal) talks on the right, her rings go faint on "far away"; hero close, sus, "?"', draw(lt, d, t) {
    A.bg('#F1EFEA', '#DCD8CF');
    const fa = Wd('far', 13) - st0, fd = seg(lt, fa - 0.4, fa + 0.4);
    A.pal(740, 1180, 0.85, { mouth: 'talk', t, flip: true });
    rings(600, 720, 1.0, t, -1, fd);
    A.closeup(300, 760, 200, { view: 'q34', mood: lt < fa ? 'think' : 'sus', look: [1, -0.1], blink: blink(t, 7), tilt: 0.12 * eo(seg(lt, 0.2, 0.8)) });
    const k = pop(lt, fa); if (k) K.mark('?', 360, 420, k);
  } });
  cue(st0, 'whoosh', { gain: 0.4 }); cue(Wd('far', 13), 'boing', { gain: 0.3 }); }

  // 15 · "Then one big gulp.": hero, front, eyes shut tight, cheeks puff, gulp runs down
  { const st0 = cut(14);
  add({ id: 'S15', at: st0, cam: [540, 700], zoom: 0.08, note: 'front close-up in the cabin, eyes shut tight, cheeks puff, then the gulp bump on "gulp"', draw(lt, d, t) {
    A.bg('#F1EFEA', '#DCD8CF');
    const gp = Wd('gulp', 14) - st0;
    A.closeup(480, 720, 290, { mood: 'think', look: [0, 0], blink: lt > gp - 0.6 ? 1 : 0, fx: (m) => { if (lt < gp) A.cheeks(eo(seg(lt, 0.1, 0.6))); else gulpFx(0.4 + seg(lt, gp, gp + 0.5) * 0.6)(m); } });
  } });
  cue(st0, 'whoosh', { gain: 0.4 }); cue(Wd('gulp', 14), 'gulp', { gain: 0.7 }); }

  // 16 · "POP! You're back.": big POP star at his head, he cheers full-body
  { const st0 = Wd('POP', 15) - 0.06;
  add({ id: 'S16', at: st0, cam: [540, 820], zoom: 0.05, note: 'mint room, hero cheers (front, happy); POP star + tag on POP; sparkles on "back"', draw(lt, d, t) {
    K.room('mint', 1500);
    const bk = Wd('back', 15) - st0;
    gog({ x: 500, y: 1560, s: 1.2, view: 'front', pose: 'cheer', mood: 'happy', blink: blink(t, 8), bob: 30 * Math.abs(Math.sin(lt * 5)) * seg(lt, 0.1, 0.4) });
    star(760, 430, 1.4, seg(lt, 0.0, 0.8));
    A.tag('POP!', 740, 320, pop(lt, 0.02, 0.2));
    K.sparkles(500, 520, 1.4, seg(lt, bk, bk + 0.8));
  } });
  cue(Wd('POP', 15) - 0.02, 'pop', { gain: 0.8 }); cue(Wd('back', 15), 'sparkle', { dur: 0.6, gain: 0.4 }); }

  // 17 · "What pops yours? Gum, or a yawn?": hero between a gum pack (left, on "Gum") and a yawn face (right, on "yawn")
  { const st0 = cut(16);
  add({ id: 'S17', at: st0, cam: [540, 800], zoom: 0.05, note: 'hero head centre, gum pack with pink bubble pops in on "Gum" left; a big yawning face on "yawn" right', draw(lt, d, t) {
    K.room('mint', 1600);
    const gm = Wd('Gum', 16) - st0, yw = Wd('yawn', 16) - st0;
    A.closeup(500, 620, 170, { mood: lt < gm ? 'smile' : 'think', look: lt < gm ? [0, 0.2] : lt < yw ? [-0.9, 0.4] : [0.9, 0.4], blink: blink(t, 9), tilt: 0.06 * Math.sin(lt * 3) });
    const g = pop(lt, gm); if (g) gum(270, 1080, 1.0 * g, eo(seg(lt, gm + 0.15, gm + 0.8)));
    const y = pop(lt, yw); if (y) at(740, 1060, y, 0, () => { K.circ(0, 0, 115, '#FFFFFF', 8); K.ell(0, 30, 44, 60, '#7A2A2E', 7); for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sx * 44 - 18, -36); ctx.lineTo(sx * 44 + 18, -36); st(8); } K.label('YAWN', 0, 170, 46); });
  } });
  cue(st0, 'whoosh', { gain: 0.4 }); cue(Wd('Gum', 16), 'pop', { gain: 0.45 }); cue(Wd('yawn', 16), 'boing', { gain: 0.4 }); }

  // 18 · "Try it again.": back to the frame-0 face, cheeks start to puff (no star yet): loops into frame 0
  { const st0 = cut(17);
  add({ id: 'S18', at: st0, cam: [520, 700], zoom: 0.02, note: 'the frame-0 face again, cheeks puffing toward the gulp; loops into frame 0', draw(lt, d, t) {
    K.room('blue', 1700); K.windowPane(860, 300, 200, 230);
    A.closeup(F0.cx, F0.cy, F0.r, { mood: lt < 0.5 ? 'smile' : 'calm', look: lt < 0.5 ? [0, 0] : [0.7, -0.2], blink: blink(t, 10), fx: gulpFx(0.25 * seg(lt, 0.2, d)) });
  } });
  cue(st0, 'whoosh', { gain: 0.35 }); }

  return { shots: S, cues: CUES };
}
