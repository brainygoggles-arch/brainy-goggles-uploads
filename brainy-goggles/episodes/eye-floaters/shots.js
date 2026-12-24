// WHY DO YOU SEE FLOATERS? Stare at a white screen and squiggles drift by; try to look at one and it slides away. They are
// inside your eye: the eye is filled with clear jelly, tiny clumps float in it, light hits them and you see their shadows on the
// back of the eye. Move your eyes and they swirl along, then keep drifting. Most people have them, usually harmless. Blinking
// won't wash them out. Opening style "face": frame 0 = one huge hero face, eyes wide, squiggles drifting across it. Loop: the last
// shot returns to the frame-0 face on "Because...".
import { ctx, clamp, lerp, seg, eo, eio, eob, L, Wd, T, TAU, rnd } from './core/lib.js';
import * as K from './core/kit.js';
import * as A from './core/acts.js';
import { gog } from './core/gog.js';
const { P } = K, INK = '#141414';
const JELLY = '#E3F4FF', RETINA = '#FFB7C5', IRIS = '#5BA7E8', BEAM = '#FFE97A', GREEN = '#3FB66B';
const st = (w = K.LW, c = INK) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
const fl = (c) => { ctx.fillStyle = c; ctx.fill(); };
const at = (x, y, s, r, f) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s); f(); ctx.restore(); };

/** a floater as you see it: a see-through grey squiggle with a few dots. (x, y) = its middle, s 1 = about 260 px long */
function squiggle(x, y, s, t, a = 1, seed = 0, rot = 0) {
  if (a <= 0) return;
  at(x, y, s, rot, () => {
    const pts = [];
    for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push([lerp(-130, 130, u), Math.sin(u * 7 + seed + t * 1.3) * 22 + Math.sin(u * 3 + seed * 2) * 14]); }
    ctx.globalAlpha = 0.85 * a;
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); pts.forEach((p) => ctx.lineTo(p[0], p[1])); st(26, '#4A5268');
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); pts.forEach((p) => ctx.lineTo(p[0], p[1])); st(14, '#A3ABBF');
    for (const [k, r] of [[0.15, 13], [0.62, 10], [0.9, 8]]) { const p = pts[Math.round(k * 24)]; ctx.beginPath(); ctx.arc(p[0] + 6, p[1] - 26, r, 0, TAU); fl('#7F889E'); st(4, '#59627A'); }
    ctx.globalAlpha = 1;
  });
}
/** a clump inside the jelly: a small grey squiggle with a cute face */
function clump(x, y, s, t, mood = 'calm', seed = 0) {
  at(x, y, s, Math.sin(t * 1.7 + seed) * 0.25, () => {
    const path = () => { ctx.beginPath(); ctx.moveTo(-70, Math.sin(seed + t * 3) * 14); for (let i = 1; i <= 12; i++) { const u = i / 12; ctx.lineTo(lerp(-70, 70, u), Math.sin(u * 6 + seed + t * 3) * 14); } };
    path(); st(46, INK); path(); st(34, '#AEB6C8');
    const fy = Math.sin(0.5 * 6 + seed + t * 3) * 14;
    for (const sx of [-1, 1]) { K.circ(sx * 11, fy - 4, 5.5, INK, 0); }
    ctx.beginPath(); if (mood === 'happy') { ctx.arc(0, fy + 3, 7, 0.15 * Math.PI, 0.85 * Math.PI); } else { ctx.ellipse(0, fy + 7, 4, 5, 0, 0, TAU); } st(3.5);
  });
}
/** a side view of the eyeball: front (lens and iris) on the RIGHT, back wall (retina) on the LEFT. (cx, cy) centre, R radius */
function eyeball(cx, cy, R, { jelly = 1, nerve = true } = {}) {
  if (nerve) { K.rrect(cx - R - 120, cy - 34, 160, 68, 30, RETINA); }
  K.circ(cx, cy, R, '#FFFFFF', 8);
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R - 4, 0, TAU); ctx.clip();
  ctx.globalAlpha = jelly; K.circ(cx, cy, R * 0.86, JELLY, 0); ctx.globalAlpha = 1;
  ctx.beginPath(); ctx.arc(cx, cy, R * 0.93, Math.PI * 0.62, Math.PI * 1.38); st(R * 0.09, RETINA);
  ctx.restore();
  // the front: cornea bump, iris and lens
  ctx.beginPath(); ctx.arc(cx + R * 0.86, cy, R * 0.36, -1.05, 1.05); fl('#F4FBFF'); st(7);
  K.ell(cx + R * 0.93, cy, R * 0.07, R * 0.3, IRIS, 6);
  K.ell(cx + R * 0.78, cy, R * 0.09, R * 0.2, '#FFFFFF', 6);
}
/** wooden snow-globe base under the eyeball, with a cute face */
function globeBase(x, y, w) {
  ctx.beginPath(); ctx.moveTo(x - w * 0.42, y); ctx.lineTo(x + w * 0.42, y); ctx.lineTo(x + w / 2, y + 150); ctx.lineTo(x - w / 2, y + 150); ctx.closePath(); fl(P.wood); st(8);
  for (const sx of [-1, 1]) K.circ(x + sx * 40, y + 66, 9, INK, 0);
  ctx.beginPath(); ctx.arc(x, y + 82, 16, 0.15 * Math.PI, 0.85 * Math.PI); st(6);
}
function check(x, y, k) { if (k <= 0) return; at(x, y, k, 0, () => { K.circ(0, 0, 58, GREEN, 7); K.line([[-26, 2], [-7, 22], [28, -20]], 12, '#fff'); }); }

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const pop = (lt, at, dur = 0.22) => (lt < at ? 0 : eob(seg(lt, at, at + dur)));
  const blink = (t, k = 0) => { const ph = (t + k * 1.3) % 3.1; return ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0; };

  // the frame-0 picture, also the loop's last picture: one huge face, eyes wide, chasing squiggles that drift across it
  const HX = 500, HY = 800, HR = 330;
  const opening = (lt, tagAt = 99) => {
    K.room('blue', 1500); K.windowPane(860, 300, 170, 200);
    const sh = A.shake(lt, 1.5);
    const q = Math.sin(lt * 2.2);
    A.closeup(HX + sh[0], HY + sh[1], HR, { noEyes: true, noMouth: true, fx: () => {
      A.brows(-0.45, -8); A.wide({ l: [0.55 + 0.3 * q, -0.5], r: [0.55 + 0.3 * q, -0.5], k: 1.22, pk: 0.8 });
      ctx.beginPath(); ctx.ellipse(401, 330, 24, 30, 0, 0, TAU); fl(INK);
    } });
    squiggle(580 + 60 * Math.sin(lt * 1.1), 560 + 40 * lt, 1.45, lt, 1, 0, -0.35);
    squiggle(330 - 50 * lt, 960 + 20 * Math.sin(lt * 1.6), 1.1, lt, 0.9, 2.1, 0.5);
    squiggle(770, 840 - 30 * lt, 0.8, lt, 0.85, 4.3, 1.2);
    const k = pop(lt, tagAt); if (k) A.tag('FLOATING', 490, 330, k * 0.9, '#FFD43B');
  };

  // 1 · frame 0: the huge face with squiggles drifting over it; FLOATING tag on "FLOATING"
  add({ id: 'S01', at: 0, cam: [500, 760], zoom: 0.05, note: 'huge face, eyes wide, squiggles drifting across; FLOATING tag on "FLOATING"', draw(lt) {
    opening(lt, Wd('FLOATING', 0) - 0.04);
  } });
  cue(0.0, 'inhale', { gain: 0.5 }); cue(Wd('FLOATING', 0), 'pop', { gain: 0.5 });

  // 2 · "Stare at this white screen. See them drift?": the whole screen turns plain white (the viewer's own floaters show up);
  //     a small STARE pill; on "drift" one faint squiggle drifts across
  { const s0 = cut(1), dr = Wd('drift', 1) - s0;
  add({ id: 'S02', at: s0, cam: [540, 900], zoom: 0.03, note: 'plain white screen; STARE pill on "Stare"; one faint squiggle drifts on "drift"', draw(lt, d, t) {
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-300, -300, 1680, 2520);
    const k = pop(lt, 0.08); if (k) K.pill('STARE', 540, 300, k * 0.9, P.ink);
    const u = seg(lt, dr - 0.6, d + 0.4);
    if (u > 0) squiggle(lerp(260, 700, u), lerp(760, 880, u), 1.1, t, 0.55 * clamp(u * 4), 1.3, 0.2);
  } });
  cue(s0, 'whoosh', { gain: 0.35 }); cue(s0 + 0.1, 'pop', { gain: 0.4 }); cue(Wd('drift', 1), 'slide', { dur: 0.7, gain: 0.3 }); }

  // 3 · "Now try to look at one. It slides away!": hero close; his eyes creep toward a squiggle, it zips away on "slides"
  { const s0 = cut(2), sl = Wd('slides', 2) - s0;
  add({ id: 'S03', at: s0, cam: [520, 800], zoom: 0.06, note: 'hero close, eyes creep to a squiggle by his face; it zips away on "slides", he is shocked', draw(lt, d, t) {
    K.room('mint', 1500);
    const gone = lt > sl, aim = eio(seg(lt, 0.3, sl));
    A.closeup(440, 820, 300, { noEyes: true, noMouth: true, fx: () => {
      A.brows(gone ? -0.45 : 0.25, gone ? -6 : 4);
      const p = gone ? [1, -0.1] : [lerp(0, 0.85, aim), lerp(0, -0.7, aim)];
      A.wide({ l: p, r: p, k: 1.12, pk: 0.85 });
      if (gone) { ctx.beginPath(); ctx.ellipse(401, 330, 20, 25, 0, 0, TAU); fl(INK); } else { ctx.beginPath(); ctx.moveTo(375, 330); ctx.quadraticCurveTo(401, 320, 427, 332); st(9); }
    } });
    const z = eo(seg(lt, sl, sl + 0.35));
    const sx = lerp(720, 1400, z), sy = lerp(500, 420, z);
    squiggle(sx, sy, 0.95, t, 1, 0.7, -0.2 + 0.4 * z);
    if (gone && z < 1) K.speedLines(sx - 220, sy + 40, 120);
    const k = pop(lt, sl + 0.15); if (k) K.mark('!', 790, 380, 0.9 * k);
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('slides', 2), 'zip', { gain: 0.55 }); cue(Wd('slides', 2) + 0.2, 'boing', { gain: 0.35 }); }

  // 4 · "Because it's not on the screen.": hero, hold-on pose, sus; a white screen panel gets a red X;
  //     "It's IN your eye.": a giant eyeball, the squiggle INSIDE it, IN HERE tag
  { const s0 = cut(3), ie = Wd('IN', 3) - 0.5;
  add({ id: 'S04', at: s0, cam: [540, 820], zoom: 0.05, note: 'hero hold-on, sus; a white screen panel gets a red X on "screen"', draw(lt, d, t) {
    K.room('yellow', 1500);
    A.closeup(430, 800, 225, { pose: 'hold-on', mood: 'sus', look: [0.7, -0.2], blink: blink(t, 1) });
    K.rrect(655, 400, 225, 340, 26, '#FFFFFF', 8); K.rrect(732, 740, 70, 56, 6, P.shade, 6);
    squiggle(767, 570, 0.55, t, 0.8, 3.3, 0.3);
    const k = pop(lt, Wd('screen', 3) - s0);
    if (k) at(767, 570, k * 0.85, 0.1, () => { K.circ(0, 0, 70, P.red, 7); K.line([[-28, -28], [28, 28]], 15, '#fff'); K.line([[28, -28], [-28, 28]], 15, '#fff'); });
  } });
  add({ id: 'S04b', at: ie, cam: [500, 820], zoom: 0.07, note: 'giant side-view eyeball; the squiggle drifts INSIDE the jelly; IN HERE tag on "IN"', draw(lt, d, t) {
    K.room('blue', 1500);
    eyeball(480, 820, 320);
    squiggle(470 + 30 * Math.sin(t), 800 + 30 * Math.sin(t * 0.7), 0.95, t, 1, 1.1, -0.2);
    const k = pop(lt, Wd('IN', 3) - ie); if (k) A.tag('IN HERE', 470, 330, k * 0.85, '#FFD43B');
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('screen', 3), 'boing', { gain: 0.4 }); cue(ie, 'whoosh', { gain: 0.45 }); cue(Wd('IN', 3), 'thud', { gain: 0.55 }); }

  // 5 · "Your eyeball is a tiny snow globe of jelly.": the eyeball drops onto a snow-globe base and gets shaken; JELLY pill
  { const s0 = cut(4), sg = Wd('snow', 4) - s0, jl = Wd('jelly', 4) - s0;
  add({ id: 'S05', at: s0, cam: [500, 800], zoom: 0.06, note: 'eyeball lands on a wooden globe base on "snow", shakes, specks swirl; JELLY pill on "jelly"', draw(lt, d, t) {
    K.room('mint', 1500);
    const y = 760 - 30 * eob(seg(lt, 0, 0.3)) + 30 * eo(seg(lt, 0.3, 0.5));
    const wob = lt > sg - 0.1 ? Math.sin((lt - sg + 0.1) * 14) * 0.14 * Math.max(0, 1 - (lt - sg) / 2.2) : 0;
    globeBase(470, 1090, 440);
    at(470, y + 330, 1, wob, () => {
      eyeball(0, -330, 330, { nerve: false });
      for (let i = 0; i < 9; i++) { const a = i * 0.7 + Math.max(0, lt - sg) * (2.5 + rnd(i)), r = 60 + 150 * rnd(i + 9); K.circ(-30 + Math.cos(a) * r, -330 + Math.sin(a) * r * 0.9, 9 + 6 * rnd(i + 3), '#AEB6C8', 4); }
    });
    const k = pop(lt, jl); if (k) K.pill('JELLY', 500, 330, k, P.ink);
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('snow', 4), 'plop', { gain: 0.55 }); cue(Wd('snow', 4) + 0.1, 'slide', { dur: 0.9, gain: 0.35 }); cue(Wd('jelly', 4), 'pop', { gain: 0.45 }); }

  // 6 · "Little clumps float in it.": inside the jelly, close: little grey clumps with faces drift and bob
  { const s0 = cut(5);
  add({ id: 'S06', at: s0, cam: [500, 820], zoom: 0.07, note: 'inside the jelly: four little clumps with faces drift and bob', draw(lt, d, t) {
    ctx.fillStyle = JELLY; ctx.fillRect(-300, -300, 1680, 2520);
    for (let i = 0; i < 14; i++) K.circ(120 + 820 * rnd(i), 300 + 1100 * rnd(i + 20), 6 + 10 * rnd(i + 40), '#CFE9FA', 0);
    [[300, 520, 1.5, 0], [690, 650, 1.25, 1.7], [380, 930, 1.35, 3.1], [700, 1060, 1.1, 4.6]].forEach(([x, y, s, sd], i) => {
      const k = pop(lt, 0.1 + i * 0.18); if (!k) return;
      clump(x + 30 * Math.sin(t * 0.8 + sd), y + 24 * Math.sin(t * 1.3 + sd), s * k, t, i % 2 ? 'happy' : 'calm', sd);
    });
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); [0.1, 0.28, 0.46, 0.64].forEach((d) => cue(s0 + d, 'pop', { gain: 0.3 })); cue(s0 + 0.3, 'bubbles', { dur: 1.2, gain: 0.3 }); }

  // 7 · "Light hits them. You see their SHADOWS.": a light beam goes in through the front of the eye; on "SHADOWS" dark
  //     squiggle shadows land on the pink back wall
  { const s0 = cut(6), li = Wd('Light', 6) - s0, sh = Wd('SHADOWS', 6) - s0;
  add({ id: 'S07', at: s0, cam: [480, 820], zoom: 0.06, note: 'eyeball: a yellow beam enters on "Light"; clumps in it; dark shadows hit the back wall on "SHADOWS"; SHADOWS pill', draw(lt, d, t) {
    K.room('blue', 1500);
    const cx = 470, cy = 820, R = 320;
    eyeball(cx, cy, R);
    const b = eo(seg(lt, li - 0.1, li + 0.5));
    if (b > 0) {
      const x1 = lerp(cx + R * 1.3, cx - R * 0.86, b);
      ctx.save(); ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.moveTo(cx + R * 1.3, cy - 80); ctx.lineTo(cx + R * 0.86, cy - 40); ctx.lineTo(x1, cy - 170 * b); ctx.lineTo(x1, cy + 170 * b); ctx.lineTo(cx + R * 0.86, cy + 40); ctx.lineTo(cx + R * 1.3, cy + 80); ctx.closePath(); fl(BEAM); ctx.restore();
    }
    clump(cx + 40, cy - 70 + 10 * Math.sin(t * 1.4), 1.2, t, lt > sh ? 'happy' : 'calm', 0.4);
    clump(cx - 60, cy + 90 + 10 * Math.sin(t * 1.1), 1.0, t, 'calm', 2.4);
    const s = eo(seg(lt, sh - 0.1, sh + 0.3));
    if (s > 0) { ctx.save(); ctx.globalAlpha = 0.8 * s;
      for (const [y, h] of [[cy - 100, 90], [cy + 120, 75]]) { ctx.beginPath(); ctx.moveTo(cx - R * 0.8, y - h); ctx.quadraticCurveTo(cx - R * 0.98, y, cx - R * 0.8, y + h); st(34, '#2A2E3D'); }
      ctx.restore(); }
    const k = pop(lt, sh + 0.05); if (k) K.pill('SHADOWS', 480, 330, k, P.ink);
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('Light', 6), 'sparkle', { dur: 0.6, gain: 0.35 }); cue(Wd('SHADOWS', 6), 'thud', { gain: 0.5 }); }

  // 8 · "Move your eyes. They swirl along, then keep drifting.": hero close, eyes dart left and right; the squiggles swirl after
  //     them with a lag, then keep drifting after his eyes stop
  { const s0 = cut(7), mv = Wd('Move', 7) - s0, kp = Wd('keep', 7) - s0;
  add({ id: 'S08', at: s0, cam: [520, 820], zoom: 0.05, note: 'hero close, eyes dart on "Move"; squiggles swirl along with a lag, keep drifting after he stops on "keep"', draw(lt, d, t) {
    K.room('yellow', 1500);
    const dart = lt < kp - 0.3 ? Math.sin(Math.max(0, lt - mv) * 5.5) : 0;
    A.closeup(500, 860, 300, { noEyes: true, noMouth: true, fx: () => {
      A.brows(lt < kp ? -0.2 : 0.2, -4); A.wide({ l: [dart, -0.3], r: [dart, -0.3], k: 1.12, pk: 0.85 });
      ctx.beginPath(); ctx.moveTo(375, 326); ctx.quadraticCurveTo(401, 348, 427, 326); st(9);
    } });
    const lag = lt < kp - 0.3 ? Math.sin(Math.max(0, lt - mv - 0.35) * 5.5) : Math.sin(Math.max(0, kp - 0.3 - mv - 0.35) * 5.5) * Math.exp(-(lt - kp + 0.3) * 0.8);
    const drift = Math.max(0, lt - kp + 0.3) * 60;
    squiggle(520 + 260 * lag + drift, 470 + 20 * Math.sin(t), 1.0, t, 0.95, 0.2, 0.2 * lag);
    squiggle(330 + 220 * lag + drift * 0.6, 640, 0.7, t, 0.85, 2.2, -0.4 + 0.2 * lag);
    squiggle(720 + 180 * lag - drift * 0.5, 1110, 0.6, t, 0.85, 4.1, 0.8);
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('swirl', 7), 'slide', { dur: 0.8, gain: 0.35 }); cue(Wd('keep', 7), 'wind', { dur: 1.0, gain: 0.25 }); }

  // 9 · "Most people have them. They're usually harmless.": hero thumbs-up, smile; MOST PEOPLE pill, green check on "harmless"
  { const s0 = cut(8), hm = Wd('harmless', 8) - s0;
  add({ id: 'S09', at: s0, cam: [520, 820], zoom: 0.05, note: 'hero close, thumbs-up, smile; MOST PEOPLE pill on "Most"; green check on "harmless"', draw(lt, d, t) {
    K.room('mint', 1500);
    A.closeup(440, 820, 240, { pose: 'thumbs-up', mood: lt < hm ? 'smile' : 'happy', look: [0.1, 0.1], blink: blink(t, 2) });
    squiggle(760, 620 + 20 * Math.sin(t), 0.55, t, 0.7, 1.9, 0.4);
    const k = pop(lt, 0.12); if (k) K.pill('MOST PEOPLE', 500, 330, k * 0.9, P.ink);
    check(780, 860, pop(lt, hm));
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(s0 + 0.12, 'pop', { gain: 0.4 }); cue(Wd('harmless', 8), 'bell', { gain: 0.35 }); }

  // 10 · "How many can you count?": white screen again with three faint squiggles; numbers 1, 2, 3 pop beside them; "?"
  { const s0 = cut(9);
  add({ id: 'S10', at: s0, cam: [540, 860], zoom: 0.04, note: 'white screen, three faint squiggles drift; 1 2 3 pop beside them; "?" on "count"', draw(lt, d, t) {
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-300, -300, 1680, 2520);
    [[330, 520, 0.9, 0.3], [650, 760, 0.75, 2.2], [360, 1020, 0.8, 4.0]].forEach(([x, y, s, sd], i) => {
      const xx = x + 25 * lt, k = pop(lt, 0.15 + i * 0.28);
      squiggle(xx, y, s, t, 0.6, sd, 0.2 * (i - 1));
      if (k) at(xx + (i === 1 ? -200 : 190), y - 70, k, 0, () => { K.circ(0, 0, 50, '#FFD43B', 6); K.label(String(i + 1), 0, 4, 64, P.ink); });
    });
    const k = pop(lt, Wd('count', 9) - s0); if (k) K.mark('?', 780, 340, 0.9 * k);
  } });
  cue(s0, 'whoosh', { gain: 0.35 }); [0.15, 0.43, 0.71].forEach((d) => cue(s0 + d, 'tock', { gain: 0.4 })); cue(Wd('count', 9), 'pop', { gain: 0.4 }); }

  // 11 · "Blink all you want. They stay.": hero close blinks hard twice; the squiggles are still there; sad on "stay"
  { const s0 = cut(10), b1 = Wd('Blink', 10) - s0, b2 = Wd('want', 10) - s0, sy = Wd('stay', 10) - s0, bc = Wd('Because', 10) - 0.1;
  add({ id: 'S11', at: s0, cam: [500, 800], zoom: 0.05, note: 'hero close blinks hard on "Blink" and "want"; squiggles stay; sad on "stay"', draw(lt, d, t) {
    K.room('blue', 1500);
    const bk = (x) => (lt > x - 0.05 && lt < x + 0.3 ? Math.sin(seg(lt, x - 0.05, x + 0.3) * Math.PI) : 0);
    const shut = Math.max(bk(b1), bk(b2));
    A.closeup(480, 820, 300, { mood: lt < sy ? 'sus' : 'sad', blink: shut, look: [0.3, -0.4], squash: 0.2 * shut });
    squiggle(640, 560 + 20 * Math.sin(t), 1.0, t, 0.95, 0.9, -0.3);
    squiggle(300, 1000, 0.7, t, 0.85, 3.4, 0.5);
    const k = pop(lt, sy); if (k) A.tag('STILL THERE', 480, 330, k * 0.8, '#FFFFFF');
  } });
  // 11b · "Because...": back to the frame-0 face, so the loop lands on "There's stuff FLOATING in your eyes!"
  add({ id: 'S12', at: bc, cam: [500, 760], zoom: 0.05, note: 'the opening picture again (loop): the last frame matches frame 0', draw(lt) {
    opening(lt - (T.dur - bc));
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('Blink', 10), 'pop', { gain: 0.3 }); cue(Wd('want', 10), 'pop', { gain: 0.3 }); cue(Wd('stay', 10), 'boing', { gain: 0.35 }); cue(bc, 'whoosh', { gain: 0.35 }); }

  return { shots: S, cues: CUES };
}
