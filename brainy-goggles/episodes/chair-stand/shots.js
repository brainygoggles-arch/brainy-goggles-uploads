// YOU CAN'T STAND UP WITHOUT LEANING. Sit back, try to stand with no lean: you can't. Your balance point (center of mass)
// sits over the seat, behind your feet, so gravity tips you back (SFI Primary Science; Giancoli 9-12). Lean, "nose over
// toes" (Plymouth NHS), and it moves over your feet: up. A finger on the forehead blocks the lean (Cade Museum).
// Opening style "object" (try-in-3s): frame 0 = a big grinning chair holding the straining hero. The last shot returns to it.
import { ctx, clamp, lerp, seg, eo, eio, eob, L, Le, Wd, TAU } from './core/lib.js';
import * as K from './core/kit.js';
import * as A from './core/acts.js';
import { gog } from './core/gog.js';
const { P } = K, INK = '#141414';
const CH = '#6CC4C9', CHD = '#4AA3A8', CHL = '#9FDDE0', DOT = '#FFD43B', FING = '#FFE3C7', OK = '#3FB66B', NO = '#E8433A';
const st = (w = K.LW, c = INK) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
const fl = (c) => { ctx.fillStyle = c; ctx.fill(); };
const at = (x, y, s, r, f) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s); f(); ctx.restore(); };
const rot = (px, py, cx, cy, a) => [cx + (px - cx) * Math.cos(a) - (py - cy) * Math.sin(a), cy + (px - cx) * Math.sin(a) + (py - cy) * Math.cos(a)];

/** dot eyes + mouth for props. mood: happy | sly | laugh | wow | sad */
function face(x, y, s, mood = 'happy', look = [0, 0]) {
  at(x, y, s, 0, () => {
    for (const ex of [-26, 26]) {
      if (mood === 'laugh') { ctx.beginPath(); ctx.arc(ex, 4, 11, Math.PI * 1.1, Math.PI * 1.9); st(6); continue; }
      ctx.beginPath(); ctx.arc(ex + look[0] * 4, look[1] * 4, mood === 'wow' ? 11 : 9, 0, TAU); fl(INK);
      ctx.beginPath(); ctx.arc(ex + look[0] * 4 - 3, look[1] * 4 - 3, 3.2, 0, TAU); fl('#fff');
      if (mood === 'sly') { ctx.beginPath(); ctx.moveTo(ex - 14, -18 + (ex < 0 ? -4 : 4)); ctx.lineTo(ex + 14, -18 + (ex < 0 ? 4 : -4)); st(5); }
    }
    for (const ex of [-44, 44]) { ctx.beginPath(); ctx.ellipse(ex, 22, 12, 7, 0, 0, TAU); fl('rgba(255,140,150,0.55)'); }
    ctx.beginPath();
    if (mood === 'sad') { ctx.arc(0, 34, 13, 1.15 * Math.PI, 1.85 * Math.PI); st(6); }
    else if (mood === 'wow') { ctx.ellipse(0, 26, 9, 12, 0, 0, TAU); fl(INK); }
    else if (mood === 'laugh') { ctx.moveTo(-22, 14); ctx.quadraticCurveTo(0, 50, 22, 14); ctx.closePath(); fl('#7A2A2E'); st(5); }
    else if (mood === 'sly') { ctx.moveTo(-20, 18); ctx.quadraticCurveTo(6, 34, 24, 12); st(6); }
    else { ctx.arc(0, 14, 15, 0.15 * Math.PI, 0.85 * Math.PI); st(6); }
  });
}

/** the chair, side view, facing right. (x, y) = where the hero's hip sits; f = floor y. */
function chairBack(x, y, s, f) {
  K.rrect(x - 205 * s, y - 590 * s, 92 * s, 590 * s + 20, 40 * s, CH, 7);            // tall backrest
  K.rrect(x - 215 * s, y - 610 * s, 112 * s, 60 * s, 28 * s, CHL, 7);                  // crest
  K.rrect(x - 190 * s, y + 40 * s, 34 * s, f - y - 40 * s, 12 * s, CHD, 6);             // back leg
  K.rrect(x + 70 * s, y + 40 * s, 34 * s, f - y - 40 * s, 12 * s, CHD, 6);              // front leg
}
function chairFront(x, y, s, f, mood = 'sly', look = [0.6, -0.4], fs = 1.15) {
  K.rrect(x - 215 * s, y - 34 * s, 345 * s, 78 * s, 34 * s, CHL, 7);                    // cushion
  K.rrect(x - 200 * s, y + 38 * s, 315 * s, 130 * s, 24 * s, CH, 7);                    // skirt with the face
  face(x - 42 * s, y + 100 * s, fs * s, mood, look);
}
function armrest(x, y, s) {
  K.rrect(x - 222 * s, y - 128 * s, 192 * s, 110 * s, 20 * s, CH, 6);                   // side panel
  K.rrect(x - 225 * s, y - 150 * s, 200 * s, 44 * s, 22 * s, CHL, 7);                   // arm bar
}

/** the seated hero: (x, y) hip on the seat, s scale, f floor. lean (rad, forward +), feet: 0 out in front .. 1 tucked under. */
function seated(o) {
  const { x, y, s = 1, f, lean = 0, feet = 0, kick = 0, mood = 'calm', look = [1, 0], blink = 0, tilt = 0, pose = null, jit = [0, 0], chairMood = 'sly', chairLook, faceS = 1.15 } = o;
  const X = x + jit[0], Y = y + jit[1];
  chairBack(x, y, s, f);
  ctx.save(); ctx.translate(X, Y); ctx.rotate(lean); ctx.translate(-X, -Y);
  ctx.beginPath(); ctx.rect(X - 700, Y - 1500, 1400, 1500 + 8 * s); ctx.clip();
  gog({ x: X, y: Y + 212 * s, s, view: 'q34', mood, look, blink, tilt, pose });
  ctx.restore();
  armrest(x, y, s); chairFront(x, y, s, f, chairMood, chairLook, faceS);
  const knee = [X + lerp(190, 180, feet) * s, Y - 10 * s];
  const footX = lerp(knee[0] + 70 * s, knee[0] - 95 * s, feet);
  let fx = footX, fy = f - 34 * s;
  if (kick) { const L2 = Math.hypot(fx - knee[0], fy - knee[1]), a0 = Math.atan2(fx - knee[0], fy - knee[1]) + kick; fx = knee[0] + Math.sin(a0) * L2; fy = knee[1] + Math.cos(a0) * L2; }
  const toe = [fx + 105 * s, fy + 4 * s];
  K.merged([{ cap: [[X - 20 * s, Y - 18 * s], knee], w: 114 * s }, { ell: [knee[0] + 4 * s, knee[1] + 4 * s, 62 * s, 58 * s] },
    { cap: [knee, [fx, fy]], w: 88 * s }, { cap: [[fx - 18 * s, fy + 6 * s], toe], w: 70 * s }], '#FFFFFF');
  return { knee, foot: [fx, fy], toe, heel: [fx - 30 * s, fy], head: rot(X - 12 * s, Y - 368 * s, X, Y, lean), nose: rot(X + 120 * s, Y - 330 * s, X, Y, lean),
    forehead: rot(X + 112 * s, Y - 430 * s, X, Y, lean), dot: rot(X + 22 * s, Y - 150 * s, X, Y, lean) };
}

/** the glowing balance dot with a tiny face */
function bdot(x, y, s = 1, k = 1, t = 0, mood = 'happy') {
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = 0.35 * Math.min(1, k); ctx.beginPath(); ctx.arc(x, y, (70 + 8 * Math.sin(t * 6)) * s * k, 0, TAU); fl(DOT); ctx.restore();
  K.circ(x, y, 44 * s * k, DOT, 6); face(x, y - 4 * s * k, 0.5 * s * k, mood);
}
/** dashed drop line from (x, y0) to y1, growing with p */
function drop(x, y0, y1, p, col = INK) { if (p <= 0) return; ctx.save(); ctx.setLineDash([22, 16]); ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, lerp(y0, y1, p)); st(8, col); ctx.restore(); }
/** a friend's big finger coming from the right, tip at (tx, ty) */
function finger(tx, ty, s = 1, a = -0.15) {
  const d = [Math.cos(a), Math.sin(a)], b = [tx + d[0] * 330 * s, ty + d[1] * 330 * s];
  K.merged([{ cap: [[tx + d[0] * 30 * s, ty + d[1] * 30 * s], b], w: 78 * s }, { ell: [b[0] + 120 * s, b[1] + 40 * s, 150 * s, 120 * s] }], FING);
  at(tx + d[0] * 60 * s, ty + d[1] * 60 * s, s, a, () => { K.rrect(-30, -24, 50, 40, 16, '#FFF4EA', 4); });
  for (const k of [0, 1, 2]) { ctx.beginPath(); ctx.moveTo(b[0] + (40 + k * 40) * s, b[1] - 30 * s); ctx.lineTo(b[0] + (50 + k * 40) * s, b[1] + 30 * s); st(4, '#D9A77F'); }
}
/** a curved arrow */
function curl(x, y, r, a0, a1, col = NO, w = 14) {
  ctx.beginPath(); ctx.arc(x, y, r, a0, a1, a1 < a0); st(w, col);
  const e = [x + Math.cos(a1) * r, y + Math.sin(a1) * r], tg = a1 < a0 ? a1 - Math.PI / 2 : a1 + Math.PI / 2, dd = [Math.cos(tg), Math.sin(tg)], nn = [-dd[1], dd[0]];
  ctx.beginPath(); ctx.moveTo(e[0] + dd[0] * 34, e[1] + dd[1] * 34); ctx.lineTo(e[0] + nn[0] * 26, e[1] + nn[1] * 26); ctx.lineTo(e[0] - nn[0] * 26, e[1] - nn[1] * 26); ctx.closePath(); fl(col);
}
function arrowHead(x, y, a, col = INK) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(-12, -24); ctx.lineTo(-12, 24); ctx.closePath(); fl(col); ctx.restore(); }
function sweat(x, y, s, t) { for (let i = 0; i < 2; i++) { const u = (t * 1.6 + i * 0.5) % 1; ctx.save(); ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.ellipse(x + i * 40 * s, y + u * 90 * s, 12 * s, 18 * s, 0, 0, TAU); fl('#8FD3F4'); st(4); ctx.restore(); } }
function strainLines(x, y, s, t) { for (let i = 0; i < 3; i++) { const a = -2.2 + i * 0.45, w = 1 + 0.25 * Math.sin(t * 30 + i); ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 60 * s, y + Math.sin(a) * 60 * s); ctx.lineTo(x + Math.cos(a) * (60 + 50 * w) * s, y + Math.sin(a) * (60 + 50 * w) * s); st(8); } }
function livingRoom(fy) { K.room('yellow', fy - 90); K.windowPane(800, 330, 220, 260); K.shelf(250, 420, 0.9); }

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const pop = (lt, at, dur = 0.22) => (lt < at ? 0 : eob(seg(lt, at, at + dur)));
  const blink = (t, k = 0) => { const ph = (t + k * 1.3) % 3.1; return ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0; };
  const shake = (t, a) => [Math.sin(t * 61) * a, Math.abs(Math.cos(t * 47)) * -a];

  // frame 0 and the loop: the big grinning chair holds the straining hero
  const opening = (lt, t, strain, tagK) => {
    const s = 1.32, x = 470, y = 1080, f = 1390;
    livingRoom(f);
    const k = seated({ x, y, s, f, mood: strain > 0.5 ? 'shock' : 'sus', look: [0.4, -0.9], blink: 0, jit: shake(t, 3 + 5 * strain), chairMood: 'sly', chairLook: [0.7, -0.6], faceS: 1.7 });
    strainLines(k.head[0] + 40, k.head[1] - 150, 1.1, t); sweat(k.head[0] + 175, k.head[1] - 90, 1, t);
    for (let i = 0; i < 2; i++) { const u = (t * 1.4 + i * 0.5) % 1; ctx.save(); ctx.globalAlpha = Math.sin(u * Math.PI); ctx.translate(x - 330 + i * 600, 900 - u * 90); ctx.beginPath(); ctx.moveTo(0, -46); ctx.lineTo(34, 0); ctx.lineTo(12, 0); ctx.lineTo(12, 44); ctx.lineTo(-12, 44); ctx.lineTo(-12, 0); ctx.lineTo(-34, 0); ctx.closePath(); fl(P.white); st(6); ctx.restore(); }
    if (tagK > 0) A.tag('NO LEANING!', 540, 300, tagK, NO, '#fff');
    return k;
  };

  // 1 · "Sit back. Now stand up. NO leaning!"
  add({ id: 'S01', at: 0, cam: [520, 900], zoom: 0.06, note: 'frame 0: big grinning chair, hero strains; NO LEANING tag on "NO"', draw(lt, d, t) {
    const sp = Wd('stand', 0);
    opening(lt, t, seg(lt, sp - 0.1, sp + 0.3), pop(lt, Wd('NO', 0) - 0.04));
  } });
  cue(0.02, 'boing', { gain: 0.55 }); cue(Wd('stand', 0), 'thud', { gain: 0.5 }); cue(Wd('NO', 0), 'pop', { gain: 0.6 });

  // 2 · "Can't, right? Your legs work fine."
  { const st0 = cut(1);
  add({ id: 'S02', at: st0, cam: [560, 860], zoom: 0.05, note: 'close: "?" on Can\'t; on "legs" the leg kicks freely, LEGS OK tag on "fine"', draw(lt, d, t) {
    const s = 1.45, x = 420, y = 1060, f = 1400, lg = Wd('legs', 1) - st0;
    livingRoom(f);
    const kick = lt > lg - 0.1 ? 0.55 * Math.sin((lt - lg) * 13) : 0;
    const k = seated({ x, y, s, f, mood: lt < lg ? 'sad' : 'sus', look: lt < lg ? [0.3, -0.2] : [0.6, 0.8], blink: blink(t, 1), kick, tilt: lt < lg ? -0.08 : 0, chairMood: 'laugh' });
    if (lt > lg) K.speedLines(k.foot[0] + 40, k.foot[1] - 120, 80);
    const q = pop(lt, Wd('Can\'t', 1) - st0); if (q && lt < lg) K.mark('?', 820, 470, q);
    const g = pop(lt, Wd('fine', 1) - st0 - 0.05); if (g) A.tag('LEGS OK', 760, 330, g * 0.9, OK, '#fff');
  } });
  cue(st0, 'whoosh', { gain: 0.45 }); cue(Wd('Can\'t', 1), 'boing', { gain: 0.45 }); cue(Wd('legs', 1), 'zip', { gain: 0.5 }); cue(Wd('fine', 1), 'pop', { gain: 0.5 }); }

  // 3 · "And one finger can trap you there."
  { const st0 = cut(2);
  add({ id: 'S03', at: st0, cam: [600, 760], zoom: 0.07, note: 'friend\'s finger slides in on "finger", presses the forehead on "trap"; hero strains, chair laughs', draw(lt, d, t) {
    const s = 1.5, x = 400, y = 1100, f = 1440;
    livingRoom(f);
    const fi = Wd('finger', 2) - st0, tr = Wd('trap', 2) - st0, on = lt > tr;
    const k = seated({ x, y, s, f, mood: on ? 'shock' : 'sus', look: on ? [0.6, -1] : [1, -0.3], blink: on ? 0 : blink(t, 2), jit: on ? shake(t, 5) : [0, 0], chairMood: on ? 'laugh' : 'sly' });
    const u = eo(seg(lt, fi - 0.25, tr));
    finger(lerp(1250, k.forehead[0] + 6, u), lerp(k.forehead[1] - 120, k.forehead[1], u), 1.15, -0.25);
    if (on) { strainLines(k.head[0], k.head[1] - 200, 1.2, t); K.burst(k.forehead[0] + 10, k.forehead[1], 0.6, seg(lt, tr, tr + 0.3)); }
  } });
  cue(st0, 'whoosh', { gain: 0.45 }); cue(Wd('finger', 2) - 0.2, 'slide', { dur: 0.4, gain: 0.45 }); cue(Wd('trap', 2), 'thud', { gain: 0.6 }); cue(Wd('trap', 2) + 0.05, 'boing', { gain: 0.4 }); }

  // 4 · "Your body hides a balance dot. Right here."
  { const st0 = cut(3);
  add({ id: 'S04', at: st0, cam: [520, 800], zoom: 0.06, note: 'close side view; glowing dot pops in on "dot"; on "here" an arrow points at it + BALANCE DOT tag', draw(lt, d, t) {
    const s = 1.55, x = 430, y = 1050, f = 1400, dt = Wd('dot', 3) - st0, hr = Wd('here', 3) - st0;
    livingRoom(f);
    const k = seated({ x, y, s, f, mood: lt < dt ? 'think' : 'shock', look: lt < dt ? [0.8, -0.5] : [0.4, 1], blink: blink(t, 3), tilt: lt > dt ? 0.12 : 0, chairMood: 'wow', chairLook: [-0.4, -0.9] });
    bdot(k.dot[0], k.dot[1], s * 0.9, pop(lt, dt - 0.05, 0.3), t);
    K.sparkles(k.dot[0], k.dot[1], 1.2, seg(lt, dt, dt + 0.6));
    const h = pop(lt, hr - 0.05);
    if (h) { A.tag('BALANCE DOT', 540, 290, h * 0.85, DOT); const ax = k.dot[0] + 300, ay = k.dot[1] - 170; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(ax - 30, ay + 130, k.dot[0] + 95, k.dot[1] - 10); st(12, INK); arrowHead(k.dot[0] + 95, k.dot[1] - 10, 2.9); }
  } });
  cue(st0, 'whoosh', { gain: 0.45 }); cue(Wd('dot', 3), 'sparkle', { dur: 0.6, gain: 0.5 }); cue(Wd('here', 3), 'pop', { gain: 0.55 }); }

  // 5 · "Sitting, it's behind your feet."
  { const st0 = cut(4);
  add({ id: 'S05', at: st0, cam: [540, 880], zoom: 0.05, note: 'whole chair; dashed line falls from the dot to the floor on "behind"; red gap arrow to the feet on "feet"', draw(lt, d, t) {
    const s = 1.12, x = 315, y = 975, f = 1220, bh = Wd('behind', 4) - st0, ft = Wd('feet', 4) - st0;
    livingRoom(f);
    const k = seated({ x, y, s, f, mood: 'sus', look: [0.7, 1], blink: blink(t, 4), chairMood: 'sly' });
    bdot(k.dot[0], k.dot[1], s, 1, t);
    drop(k.dot[0], k.dot[1] + 50, f, eo(seg(lt, bh - 0.3, bh + 0.15)), NO);
    if (lt > bh + 0.1) K.circ(k.dot[0], f, 14, NO, 4);
    const g = eo(seg(lt, ft - 0.1, ft + 0.3));
    if (g > 0) { const x0 = k.dot[0] + 20, x1 = lerp(x0, k.heel[0] - 10, g), yy = f + 70; ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(x1, yy); st(12, NO); arrowHead(x1, yy, 0, NO);
      ctx.save(); ctx.globalAlpha = g; ctx.beginPath(); ctx.ellipse(k.foot[0] + 50, k.foot[1] + 10, 120, 50, 0, 0, TAU); st(8, NO); ctx.restore(); }
  } });
  cue(st0, 'whoosh', { gain: 0.45 }); cue(Wd('behind', 4) - 0.25, 'slide', { dur: 0.35, gain: 0.45 }); cue(Wd('feet', 4), 'pop', { gain: 0.5 }); }

  // 6 · "Push up, and gravity tips you back."
  { const st0 = cut(5);
  add({ id: 'S06', at: st0, cam: [540, 860], zoom: 0.05, note: 'he pushes on "Push"; red arrow down from the dot on "gravity"; chair + hero rock back on "tips", plop on "back"', draw(lt, d, t) {
    const s = 1.2, x = 380, y = 985, f = 1245, pu = Wd('Push', 5) - st0, tp = Wd('tips', 5) - st0, bk = Wd('back', 5) - st0;
    livingRoom(f);
    const r = lt < tp ? 0 : lt < bk + 0.05 ? -0.2 * Math.sin(Math.PI * seg(lt, tp, bk + 0.05)) : -0.03 * Math.sin((lt - bk) * 14) * Math.exp(-(lt - bk) * 4);
    const pv = [x - 175 * s, f];
    ctx.save(); ctx.translate(pv[0], pv[1]); ctx.rotate(r); ctx.translate(-pv[0], -pv[1]);
    const lift = lt > pu && lt < tp ? 12 * eo(seg(lt, pu, pu + 0.3)) : 0;
    const k = seated({ x, y: y - lift, s, f, mood: lt < bk + 0.2 ? 'shock' : 'sad', look: lt < tp ? [0.5, -1] : [-0.6, -0.8], blink: 0, jit: lt > pu && lt < tp ? shake(t, 5) : [0, 0], chairMood: lt > tp ? 'laugh' : 'sly' });
    bdot(k.dot[0], k.dot[1], s, 1, t);
    const gv = pop(lt, Wd('gravity', 5) - st0 - 0.1);
    if (gv) { const gx = k.dot[0], gy = k.dot[1] + 60; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + 150 * gv); st(14, NO); arrowHead(gx, gy + 165 * gv, Math.PI / 2, NO); }
    ctx.restore();
    if (lt > tp - 0.05) curl(x - 175 * s, f - 40, 560, -1.0, -1.0 - 0.8 * eo(seg(lt, tp - 0.05, tp + 0.35)), NO, 14);
    if (lt > bk) K.burst(x + 60, f - 10, 0.8, seg(lt, bk, bk + 0.35));
  } });
  cue(st0, 'whoosh', { gain: 0.45 }); cue(Wd('Push', 5), 'thud', { gain: 0.4 }); cue(Wd('tips', 5), 'whoosh', { gain: 0.6 }); cue(Wd('back', 5) + 0.02, 'plop', { gain: 0.7 }); }

  // 7 · "So you lean. Nose over toes!"
  { const st0 = cut(6);
  add({ id: 'S07', at: st0, cam: [560, 840], zoom: 0.05, note: 'feet slide under, he leans on "lean"; nose glows on "Nose"; green line nose->toes + NOSE OVER TOES tag on "toes"', draw(lt, d, t) {
    const s = 1.2, x = 380, y = 985, f = 1245, ln = Wd('lean', 6) - st0, ns = Wd('Nose', 6) - st0, to = Wd('toes', 6) - st0;
    livingRoom(f);
    const u = eio(seg(lt, ln - 0.3, ln + 0.35));
    const k = seated({ x, y, s, f, lean: 0.62 * u, feet: u, mood: lt < to ? 'smile' : 'happy', look: [0.6, 0.9], blink: blink(t, 5), chairMood: 'wow', chairLook: [0.6, -0.8] });
    bdot(k.dot[0], k.dot[1], s, 1, t);
    if (lt > ns - 0.05) { ctx.save(); ctx.globalAlpha = 0.5 * Math.min(1, pop(lt, ns - 0.05)); ctx.beginPath(); ctx.arc(k.nose[0], k.nose[1], 48, 0, TAU); fl(DOT); ctx.restore(); }
    drop(k.nose[0], k.nose[1] + 30, k.toe[1] - 40, eo(seg(lt, ns, to)), OK);
    if (lt > to) { ctx.beginPath(); ctx.ellipse(k.toe[0] - 10, k.toe[1], 60, 44, 0, 0, TAU); st(8, OK); }
    const g = pop(lt, to - 0.05); if (g) A.tag('NOSE OVER TOES', 540, 290, g * 0.8, OK, '#fff');
  } });
  cue(st0, 'whoosh', { gain: 0.45 }); cue(Wd('lean', 6) - 0.2, 'slide', { dur: 0.5, gain: 0.45 }); cue(Wd('Nose', 6), 'pop', { gain: 0.45 }); cue(Wd('toes', 6), 'bell', { gain: 0.45 }); }

  // 8 · "Now the dot is over your feet. Up!"
  { const st0 = cut(7);
  add({ id: 'S08', at: st0, cam: [560, 860], zoom: 0.05, note: 'leaning: green line from the dot onto the feet on "feet", check; on "Up!" he springs up, cheer pose', draw(lt, d, t) {
    const s = 1.2, x = 380, y = 985, f = 1245, ft = Wd('feet', 7) - st0, up = Wd('Up', 7) - st0;
    livingRoom(f);
    if (lt < up - 0.05) {
      const k = seated({ x, y, s, f, lean: 0.62, feet: 1, mood: 'smile', look: [0.5, 1], blink: blink(t, 6), chairMood: 'wow' });
      bdot(k.dot[0], k.dot[1], s, 1, t);
      drop(k.dot[0], k.dot[1] + 50, f, eo(seg(lt, ft - 0.5, ft + 0.05)), OK);
      if (lt > ft) { K.circ(k.dot[0], f, 14, OK, 4); const c = pop(lt, ft); ctx.save(); ctx.translate(k.dot[0] + 230, f - 420); ctx.scale(c, c); K.circ(0, 0, 58, OK, 6); ctx.beginPath(); ctx.moveTo(-26, 2); ctx.lineTo(-6, 22); ctx.lineTo(28, -20); st(12, '#fff'); ctx.restore(); }
    } else {
      chairBack(x, y, s, f); armrest(x, y, s); chairFront(x, y, s, f, 'laugh');
      const j = seg(lt, up - 0.05, up + 0.45);
      gog({ x: x + 260, y: f + 10, s: 1.12, view: 'front', pose: 'cheer', mood: 'happy', bob: 120 * Math.sin(Math.PI * j), squash: j < 0.1 ? 0.6 : -0.3 * Math.sin(Math.PI * j) });
      K.sparkles(x + 260, f - 820, 1.3, seg(lt, up, up + 0.7));
    }
  } });
  cue(st0, 'whoosh', { gain: 0.4 }); cue(Wd('feet', 7), 'pop', { gain: 0.5 }); cue(Wd('Up', 7) - 0.03, 'boing', { gain: 0.6 }); cue(Wd('Up', 7) + 0.4, 'sparkle', { dur: 0.5, gain: 0.4 }); }

  // 9 · "The finger just blocks your lean."
  { const st0 = cut(8);
  add({ id: 'S09', at: st0, cam: [580, 800], zoom: 0.05, note: 'he tries to lean, the finger stops his head; the dot line lands behind the feet, red X on "blocks"', draw(lt, d, t) {
    const s = 1.2, x = 380, y = 985, f = 1245, bl = Wd('blocks', 8) - st0;
    livingRoom(f);
    const tryL = 0.1 * eo(seg(lt, 0.1, bl - 0.1)) + (lt > bl ? 0.015 * Math.sin(t * 38) : 0);
    const k = seated({ x, y, s, f, lean: tryL, feet: 1, mood: lt < bl ? 'sus' : 'shock', look: [0.7, -1], blink: blink(t, 7), chairMood: 'laugh' });
    finger(k.forehead[0] + 6, k.forehead[1], 1.0, -0.25);
    bdot(k.dot[0], k.dot[1], s, 1, t, 'sad');
    drop(k.dot[0], k.dot[1] + 50, f, eo(seg(lt, 0.3, bl)), NO);
    if (lt > bl) { const c = pop(lt, bl); ctx.save(); ctx.translate(k.dot[0] - 60, f - 330); ctx.scale(c, c); K.circ(0, 0, 58, NO, 6); ctx.beginPath(); ctx.moveTo(-22, -22); ctx.lineTo(22, 22); ctx.moveTo(22, -22); ctx.lineTo(-22, 22); st(12, '#fff'); ctx.restore(); }
  } });
  cue(st0, 'whoosh', { gain: 0.4 }); cue(Wd('blocks', 8), 'slam', { gain: 0.45 }); }

  // 10 · "Who are you trying it on? First, you."
  { const st0 = cut(9), fs = Wd('First', 9) - 0.06;
  add({ id: 'S10', at: st0, cam: [540, 820], zoom: 0.05, note: 'hero grins, points at the viewer on "you"; the friend\'s finger waits top right', draw(lt, d, t) {
    const yo = Wd('you', 9) - st0;
    K.room('yellow', 1300); K.windowPane(800, 330, 220, 260);
    gog({ x: 405, y: 1840, s: 1.55, view: 'front', pose: lt > yo ? 'point' : 'hold-on', mood: lt > yo ? 'smile' : 'sus', look: [0, 0], blink: blink(t, 8), bob: 4 * Math.sin(t * 5) });
    const q = pop(lt, yo); if (q) K.mark('?', 250, 360, q);
  } });
  add({ id: 'S11', at: fs, cam: [520, 900], zoom: 0.0, note: 'loop: back to the frame-0 picture on "First, you."', draw(lt, d, t) { opening(lt, t, 0, 0); } });
  cue(st0, 'whoosh', { gain: 0.45 }); cue(Wd('you', 9), 'pop', { gain: 0.5 }); cue(fs, 'whoosh', { gain: 0.4 }); }

  return { shots: S, cues: CUES };
}
