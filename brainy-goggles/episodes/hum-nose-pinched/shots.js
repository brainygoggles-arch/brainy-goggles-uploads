// WHY CAN'T YOU HUM WHILE HOLDING YOUR NOSE? Your hum dies when you pinch your nose. With your lips shut, a hum's air leaves
// through your nose; pinch it and the air is trapped. Your throat is a buzzer that runs on air: no air moving, no buzz. Keep
// pinching and open your mouth: the sound comes right back. Opening style "face": frame 0 = one huge hero face, fingers pinching
// his nose, cheeks puffed, a dazed music note dropping. Loop: the last shot returns to the frame-0 face on "Because...".
import { ctx, clamp, lerp, seg, eo, eio, eob, L, Wd, T, TAU, rnd } from './core/lib.js';
import * as K from './core/kit.js';
import * as A from './core/acts.js';
import { gog } from './core/gog.js';
const { P } = K, INK = '#141414';
const NOTE = '#9B8CFF', NOTE2 = '#FF9CC2', WIND = '#8FD3F4', BUZZ = '#FF8A5B', GREEN = '#3FB66B';
const st = (w = K.LW, c = INK) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
const fl = (c) => { ctx.fillStyle = c; ctx.fill(); };
const at = (x, y, s, r, f) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s); f(); ctx.restore(); };
const seg2 = (pts) => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach((p) => ctx.lineTo(p[0], p[1])); };

/** a music note with a cute face. (x, y) = the note head; s 1 = about 120 px tall. mood: happy | calm | dead */
function note(x, y, s, rot = 0, mood = 'happy', col = NOTE) {
  if (s <= 0) return;
  at(x, y, s, rot, () => {
    ctx.beginPath(); ctx.moveTo(26, -6); ctx.lineTo(26, -104); st(16); ctx.beginPath(); ctx.moveTo(26, -6); ctx.lineTo(26, -104); st(7, col);
    ctx.beginPath(); ctx.moveTo(26, -104); ctx.quadraticCurveTo(62, -88, 58, -52); st(16); ctx.beginPath(); ctx.moveTo(26, -104); ctx.quadraticCurveTo(62, -88, 58, -52); st(7, col);
    ctx.beginPath(); ctx.ellipse(0, 0, 34, 26, -0.35, 0, TAU); fl(col); st(7);
    if (mood === 'dead') {
      for (const ex of [-11, 11]) { ctx.beginPath(); ctx.moveTo(ex - 6, -8); ctx.lineTo(ex + 6, 4); ctx.moveTo(ex + 6, -8); ctx.lineTo(ex - 6, 4); st(4); }
      ctx.beginPath(); ctx.moveTo(-7, 12); ctx.quadraticCurveTo(0, 8, 7, 12); st(3.5);
    } else {
      for (const ex of [-11, 11]) { ctx.beginPath(); ctx.arc(ex, -3, 4.5, 0, TAU); fl(INK); }
      ctx.beginPath(); if (mood === 'happy') ctx.arc(0, 6, 7, 0.15 * Math.PI, 0.85 * Math.PI); else ctx.ellipse(0, 9, 3.5, 4, 0, 0, TAU); st(3.5);
    }
  });
}
/** the pinching hand, in HEAD space (head centre 386,221 r 155): thumb and pointer squeeze the sides of the nose. k 0..1 slides it in */
function pinch(k = 1) {
  if (k <= 0) return;
  const dx = (1 - k) * 260, dy = (1 - k) * 320;
  const parts = [[[830 + dx, 540 + dy], [566 + dx, 318 + dy], 84], [[566 + dx, 318 + dy], [566 + dx, 318 + dy], 112],
    [[540 + dx, 292 + dy], [447 + dx * 1.2, 258 + dy], 40], [[548 + dx, 340 + dy], [357 + dx * 1.4, 281 + dy], 40]];
  for (const pass of [0, 1]) parts.forEach(([a, b, w]) => { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); st(pass ? w : w + 14, pass ? '#FFFFFF' : INK); });
  ctx.beginPath(); ctx.moveTo(556 + dx, 296 + dy); ctx.quadraticCurveTo(520 + dx, 280 + dy, 470 + dx * 1.2, 270 + dy); st(4, '#E3E5EC');
}
/** a big pink nose with two nostrils, in head space */
function bigNose(k = 1.2) { A.nose(k); for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(401 + sx * 12 * k, 276 + 6 * k, 6 * k, 4.5 * k, sx * 0.4, 0, TAU); fl('#7A3A3A'); } }
/** a shut mouth line */
function shut(w = 28) { ctx.beginPath(); ctx.moveTo(401 - w, 322); ctx.quadraticCurveTo(401, 328, 401 + w, 322); st(9); }
/** a zipper over the mouth; p 0..1 = how far it is closed */
function zipper(p) {
  const x0 = 340, x1 = 462, xz = lerp(x0, x1, p);
  if (p < 1) { ctx.beginPath(); ctx.ellipse((xz + x1) / 2, 322, (x1 - xz) / 2 + 2, 16 * (1 - p) + 2, 0, 0, TAU); fl('#7A2A2E'); st(5); }
  ctx.beginPath(); ctx.moveTo(x0, 322); ctx.lineTo(xz, 322); st(10);
  for (let x = x0 + 6; x < xz; x += 12) { ctx.beginPath(); ctx.moveTo(x, 314); ctx.lineTo(x, 330); st(4); }
  K.rrect(xz - 10, 308, 20, 28, 5, '#B08A3E', 4); K.rrect(xz - 6, 334, 12, 22, 5, '#D9B864', 4);
}
/** curved wind puffs leaving both nostrils downward; u animates; a alpha */
function wind(u, a = 1, len = 1) {
  if (a <= 0) return;
  for (const sx of [-1, 1]) for (let j = 0; j < 3; j++) {
    const ph = (u * 1.6 + j / 3) % 1, x0 = 401 + sx * 16, y0 = 290;
    const x1 = x0 + sx * (30 + 90 * ph) * len, y1 = y0 + (20 + 80 * ph) * len;
    ctx.globalAlpha = a * (1 - ph);
    ctx.beginPath(); ctx.moveTo(x0 + sx * 10 * ph * len, y0 + 10 * ph); ctx.quadraticCurveTo(x0 + sx * 50 * len * ph, y0 + 70 * ph * len, x1, y1); st(10, WIND);
  }
  ctx.globalAlpha = 1;
}
/** the throat buzzer with a face; on = 0..1 buzzing; sad */
function buzzer(x, y, t, on, sad = false) {
  const j = on > 0 ? Math.sin(t * 90) * 4 * on : 0;
  at(x + j, y, 1, 0, () => {
    K.rrect(-78, -50, 156, 100, 30, BUZZ, 7);
    for (const gx of [-46, -28, 28, 46]) { ctx.beginPath(); ctx.moveTo(gx, -26); ctx.lineTo(gx, 26); st(5); }
    for (const ex of [-10, 10]) { ctx.beginPath(); ctx.arc(ex, -8, 5.5, 0, TAU); fl(INK); }
    ctx.beginPath(); if (sad) ctx.arc(0, 22, 9, 1.15 * Math.PI, 1.85 * Math.PI); else ctx.arc(0, 4, 10, 0.15 * Math.PI, 0.85 * Math.PI); st(4.5);
  });
  if (on > 0) { ctx.globalAlpha = on; for (const sx of [-1, 1]) { const bx = x + sx * 100; seg2([[bx, y - 40], [bx + sx * 18, y - 20], [bx, y], [bx + sx * 18, y + 20], [bx, y + 40]]); st(7); } ctx.globalAlpha = 1; }
}
/** an air arrow going up from y0 to y1, with a moving dash; p 0..1 how far it has grown */
function airUp(x, y0, y1, p, t) {
  if (p <= 0) return;
  const y = lerp(y0, y1, p);
  ctx.save(); ctx.setLineDash([22, 16]); ctx.lineDashOffset = t * 120; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y); st(12, '#3E9BD0'); ctx.restore();
  ctx.beginPath(); ctx.moveTo(x - 22, y + 24); ctx.lineTo(x, y); ctx.lineTo(x + 22, y + 24); st(12, '#3E9BD0');
}
function redX(x, y, k) { if (k <= 0) return; at(x, y, k, 0.1, () => { K.circ(0, 0, 62, P.red, 7); K.line([[-26, -26], [26, 26]], 14, '#fff'); K.line([[26, -26], [-26, 26]], 14, '#fff'); }); }
function exitSign(x, y, k) { if (k <= 0) return; at(x, y, k, -0.06, () => { K.rrect(-110, -50, 220, 100, 18, GREEN, 7); K.label('EXIT', 0, 4, 58, '#FFFFFF'); }); }

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const pop = (lt, at, dur = 0.22) => (lt < at ? 0 : eob(seg(lt, at, at + dur)));
  const blink = (t, k = 0) => { const ph = (t + k * 1.3) % 3.1; return ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0; };

  // the frame-0 picture, also the loop's last picture: one huge face, nose pinched, cheeks puffed, a dazed note dropping
  const opening = (lt, dieAt = 99) => {
    K.room('blue', 1500); K.windowPane(860, 300, 170, 200);
    const sh = A.shake(lt, 2.2);
    A.closeup(545 + sh[0], 790 + sh[1], 315, { noEyes: true, noMouth: true, fx: () => {
      A.brows(-0.45, -10); A.wide({ l: [-0.1, 0.55], r: [0.1, 0.55], k: 1.2, pk: 0.8 });
      A.cheeks(1.18 + 0.04 * Math.sin(lt * 9)); bigNose(1.25); pinch(1);
    } });
    const dead = lt > dieAt, u = dead ? eio(seg(lt, dieAt, dieAt + 0.7)) : 0;
    note(250 + 15 * Math.sin(lt * 3), lerp(560 + 40 * Math.min(lt, 1), 1150, u), 1.35, dead ? lerp(-0.2, 1.7, u) : -0.2 + 0.15 * Math.sin(lt * 5), dead ? 'dead' : 'calm');
    if (dead && u > 0.95) K.burst(260, 1190, 0.6, seg(lt, dieAt + 0.65, dieAt + 0.95));
  };

  // 1 · frame 0: the huge pinched face, a note wobbling beside it; on "DIES" the note gets X eyes and drops
  add({ id: 'S01', at: 0, cam: [500, 760], zoom: 0.05, note: 'huge face, nose pinched, cheeks puffed, wide eyes; a dazed note beside him dies and drops on "DIES"', draw(lt) {
    opening(lt, Wd('DIES', 0) - 0.02);
  } });
  cue(0.02, 'pop', { gain: 0.55 }); cue(Wd('DIES', 0), 'boing', { gain: 0.45 }); cue(Wd('DIES', 0) + 0.65, 'thud', { gain: 0.5 });

  // 2 · "Try it.": hero thumbs-up, close; then he hums (eyes shut, happy), notes float out; on "gone" the hand clamps the nose,
  //     notes freeze and fall, eyes pop open
  { const s0 = cut(1), hm = Wd('it', 1) + 0.3, gn = Wd('gone', 1);
  add({ id: 'S02', at: s0, cam: [520, 820], zoom: 0.04, note: 'hero close, thumbs-up, smile on "Try it"', draw(lt, d, t) {
    K.room('yellow', 1500);
    A.closeup(460, 800, 260, { pose: 'thumbs-up', mood: 'happy', look: [0.2, 0.3], blink: blink(t, 2) });
  } });
  add({ id: 'S02b', at: hm, cam: [500, 780], zoom: 0.06, note: 'hero hums, notes float out around his nose; on "gone" the hand clamps the nose, notes drop, eyes pop', draw(lt, d, t) {
    K.room('mint', 1500);
    const g = gn - hm, done = lt > g, k = eo(seg(lt, g - 0.25, g));
    A.closeup(480, 820, 300, { noEyes: done, noMouth: true, mood: 'happy', blink: done ? 0 : 1, fx: () => {
      if (done) { A.brows(-0.4, -8); A.wide({ l: [0.4, 0.5], r: [-0.4, 0.5], k: 1.15, pk: 0.85 }); A.cheeks(1.15); } else shut(26);
      bigNose(1.15); pinch(k);
      [[300, 170, -0.4], [520, 150, 0.35], [250, 330, -0.25], [560, 320, 0.3]].forEach(([nx, ny, r], i) => {
        const b = seg(lt, i * 0.25, i * 0.25 + 0.3); if (!b) return;
        if (!done) note(nx + 14 * Math.sin(t * 3 + i), ny - 30 * ((lt - i * 0.25) % 1.5), 0.7 * eob(b), r, 'happy', i % 2 ? NOTE2 : NOTE);
        else { const f = seg(lt, g, g + 0.6); note(nx, ny + f * f * 500, 0.7 * (1 - f), r + f * 2, 'dead', i % 2 ? NOTE2 : NOTE); }
      });
    } });
    const m = pop(lt, g + 0.05); if (m) K.mark('!', 800, 400, 0.9 * m);
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('Try', 1), 'pop', { gain: 0.4 }); cue(hm, 'whoosh', { gain: 0.35 }); cue(hm + 0.1, 'sparkle', { dur: 1.2, gain: 0.25 });
  cue(gn - 0.1, 'slam', { gain: 0.45 }); cue(gn + 0.1, 'boing', { gain: 0.35 }); }

  // 3 · "Wait. Your hum comes out of your NOSE!": very close; lips sealed, notes POUR out of both nostrils; eyes cross down at
  //     the nose; NOSE tag on "NOSE"
  { const s0 = cut(2), cm = Wd('comes', 2) - s0, ns = Wd('NOSE', 2) - s0;
  add({ id: 'S03', at: s0, cam: [500, 760], zoom: 0.07, note: 'very close face, mouth shut, notes pour out of the nostrils from "comes", eyes cross down; NOSE tag on "NOSE"', draw(lt, d, t) {
    K.room('blue', 1500);
    A.closeup(500, 700, 400, { noEyes: true, noMouth: true, fx: () => {
      const cr = eio(seg(lt, cm - 0.2, cm + 0.3));
      A.brows(lt > ns ? -0.45 : 0.2, -8); A.wide({ l: [0.5 * cr, 0.7 * cr], r: [-0.5 * cr, 0.7 * cr], k: 1.15, pk: 0.85 });
      shut(24); bigNose(1.3);
      for (let i = 0; i < 8; i++) {
        const st0 = cm - 0.15 + i * 0.16; if (lt < st0) continue;
        const u = ((lt - st0) % 1.3) / 1.3, sx = i % 2 ? 1 : -1;
        note(401 + sx * (20 + 210 * u), 290 + 160 * u + 40 * Math.sin(u * 6 + i), 0.55 * eob(clamp(u * 4)), sx * (0.2 + 0.5 * u), 'happy', i % 3 ? NOTE : NOTE2);
      }
    } });
    const k = pop(lt, ns); if (k) A.tag('NOSE!', 540, 330, k * 0.95, '#FFD43B');
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('comes', 2), 'sparkle', { dur: 1.4, gain: 0.35 }); cue(Wd('NOSE', 2), 'pop', { gain: 0.55 }); }

  // 4 · "Finger under your nose. Hum. Feel the wind?": hero close, a finger slides under his nose; on "Hum" wind puffs hit it and
  //     it wiggles; FEEL IT tag on "Feel"
  { const s0 = cut(3), hu = Wd('Hum', 3) - s0, fe = Wd('Feel', 3) - s0;
  add({ id: 'S04', at: s0, cam: [500, 780], zoom: 0.06, note: 'hero close, finger slides under his nose; wind puffs on "Hum", finger wiggles; FEEL IT tag on "Feel"', draw(lt, d, t) {
    K.room('yellow', 1500);
    const fin = eo(seg(lt, 0.05, 0.45)), w = lt > hu ? Math.sin(t * 40) * 3 : 0;
    A.closeup(470, 800, 320, { noEyes: true, noMouth: true, fx: () => {
      A.brows(lt > hu ? -0.3 : 0.15, -4); A.wide({ l: [0.1, 0.75], r: [-0.1, 0.75], k: 1.1, pk: 0.85 });
      shut(22); bigNose(1.2);
      wind(lt, lt > hu ? clamp((lt - hu) * 4) : 0, 0.9);
      const fx = lerp(760, 0, fin);
      ctx.beginPath(); ctx.moveTo(720 + fx, 330 + w); ctx.lineTo(330 + fx, 312 + w); st(56, INK);
      ctx.beginPath(); ctx.arc(740 + fx, 400 + w, 80, 0, TAU); fl(INK);
      ctx.beginPath(); ctx.arc(740 + fx, 400 + w, 73, 0, TAU); fl('#FFFFFF');
      ctx.beginPath(); ctx.moveTo(720 + fx, 330 + w); ctx.lineTo(330 + fx, 312 + w); st(42, '#FFFFFF');
      ctx.beginPath(); ctx.moveTo(352 + fx, 300 + w); ctx.quadraticCurveTo(342 + fx, 312 + w, 352 + fx, 324 + w); st(4, '#C9CCD6');
    } });
    const k = pop(lt, fe); if (k) A.tag('FEEL IT', 540, 330, k * 0.85, '#FFD43B');
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('Hum', 3), 'wind', { dur: 1.2, gain: 0.4 }); cue(Wd('Feel', 3), 'pop', { gain: 0.45 }); }

  // 5 · "Lips shut? Your nose is the only way out.": a zipper closes his lips on "shut"; a green EXIT sign pops by the nose
  //     on "only", with an arrow
  { const s0 = cut(4), sh = Wd('shut', 4) - s0, on = Wd('only', 4) - s0;
  add({ id: 'S05', at: s0, cam: [480, 780], zoom: 0.06, note: 'zipper zips his lips on "shut"; EXIT sign by the nose on "only", arrow to the nostrils', draw(lt, d, t) {
    K.room('mint', 1500);
    A.closeup(440, 820, 320, { noEyes: true, noMouth: true, fx: () => {
      A.brows(lt > sh ? -0.3 : 0.1, -4); A.wide({ l: [0.6, 0.2], r: [0.6, 0.2], k: 1.1, pk: 0.85 });
      zipper(eio(seg(lt, sh - 0.3, sh + 0.15))); bigNose(1.2);
      wind(lt, lt > on ? 0.9 : 0, 0.8);
    } });
    const k = pop(lt, on); exitSign(735, 1020, 1.25 * k);
    if (k > 0.5) { ctx.beginPath(); ctx.moveTo(590, 1000); ctx.quadraticCurveTo(560, 975, 535, 950); st(12); ctx.beginPath(); ctx.moveTo(532, 990); ctx.lineTo(530, 948); ctx.lineTo(572, 950); st(12); }
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('shut', 4) - 0.3, 'zip', { gain: 0.5 }); cue(Wd('only', 4), 'bell', { gain: 0.35 }); }

  // 6 · "Pinch it, and the air is trapped.": the hand slides in and clamps on "Pinch"; his cheeks balloon on "trapped";
  //     TRAPPED pill
  { const s0 = cut(5), pn = Wd('Pinch', 5) - s0, tr = Wd('trapped', 5) - s0;
  add({ id: 'S06', at: s0, cam: [500, 800], zoom: 0.06, note: 'hand clamps the nose on "Pinch"; cheeks balloon on "trapped", eyes bulge; TRAPPED pill', draw(lt, d, t) {
    K.room('blue', 1500);
    const b = eob(seg(lt, tr - 0.1, tr + 0.35)), sh = lt > tr ? A.shake(lt, 3) : [0, 0];
    A.closeup(470 + sh[0], 800 + sh[1], 320, { noEyes: true, noMouth: true, fx: () => {
      A.brows(-0.45, -10); A.wide({ l: [0, 0.2], r: [0, 0.2], k: 1.1 + 0.15 * b, pk: 0.8 });
      A.cheeks(1.0 + 0.35 * b); bigNose(1.2); pinch(eo(seg(lt, pn - 0.25, pn + 0.1)));
    } });
    const k = pop(lt, tr + 0.05); if (k) K.pill('TRAPPED', 480, 330, k, P.ink);
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('Pinch', 5), 'slam', { gain: 0.4 }); cue(Wd('trapped', 5), 'boing', { gain: 0.45 }); }

  // 7 · "Your throat is a buzzer that runs on air.": head higher, a buzzer with a face pops on his throat on "buzzer"; on "air"
  //     air arrows rush up through it and it buzzes
  const throat = (sad, pinchK = 0) => {
    K.room('yellow', 1500);
    A.closeup(520, 520, 250, { noEyes: true, noMouth: true, fx: () => {
      A.brows(sad ? -0.35 : 0.15, -4); A.wide({ l: [0, 0.8], r: [0, 0.8], k: 1.05, pk: 0.85 });
      shut(22); bigNose(1.1); pinch(pinchK);
    } });
  };
  { const s0 = cut(6), bz = Wd('buzzer', 6) - s0, ai = Wd('air', 6) - s0;
  add({ id: 'S07', at: s0, cam: [520, 760], zoom: 0.05, note: 'head high, a buzzer with a face pops on his throat on "buzzer"; air arrows rush up on "air", it buzzes', draw(lt, d, t) {
    throat(false);
    const k = pop(lt, bz); if (k) at(520, 840, k * 1.25, 0, () => buzzer(0, 0, t, lt > ai ? 1 : 0));
    const p = eo(seg(lt, ai - 0.15, ai + 0.4));
    if (p > 0) for (const x of [400, 640]) airUp(x, 1240, 1000 - 140 * p, p, t);
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('buzzer', 6), 'pop', { gain: 0.5 }); cue(Wd('air', 6), 'zip', { gain: 0.35 }); cue(Wd('air', 6) + 0.1, 'alarm', { dur: 0.5, gain: 0.18 }); }

  // 8 · "No air moving? No buzz.": the hand pinches; the arrows fade, the buzzer goes still and sad; NO AIR pill; red X on "buzz"
  { const s0 = cut(7), mv = Wd('moving', 7) - s0, bz = Wd('buzz', 7) - s0;
  add({ id: 'S08', at: s0, cam: [540, 860], zoom: 0.06, note: 'nose pinched; air arrows fade, buzzer stops and turns sad; NO AIR pill on "moving", red X on "buzz"', draw(lt, d, t) {
    throat(true, 0);
    const fade = 1 - seg(lt, 0.1, 0.6);
    at(520, 840, 1.25, 0, () => buzzer(0, 0, t, fade, lt > 0.4));
    if (fade > 0) { ctx.globalAlpha = fade; for (const x of [400, 640]) airUp(x, 1240, 860, 1, t); ctx.globalAlpha = 1; }
    const k = pop(lt, mv); if (k) K.pill('NO AIR', 260, 1040, k * 0.9, P.ink);
    redX(690, 770, pop(lt, bz));
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('moving', 7), 'pop', { gain: 0.45 }); cue(Wd('buzz', 7), 'thud', { gain: 0.5 }); }

  // 9 · "Keep pinching, and open your mouth.": hand on his nose, cheeks a little puffed; his mouth pops open on "open"
  { const s0 = cut(8), op = Wd('open', 8) - s0;
  add({ id: 'S09', at: s0, cam: [500, 800], zoom: 0.06, note: 'nose pinched, cheeks puffed; mouth pops open on "open"', draw(lt, d, t) {
    K.room('mint', 1500);
    const o = eob(seg(lt, op - 0.05, op + 0.2));
    A.closeup(460, 800, 320, { noEyes: true, noMouth: true, fx: () => {
      A.brows(0.1, -4); A.wide({ l: [0.3, 0.1], r: [0.3, 0.1], k: 1.08, pk: 0.85 });
      if (o > 0.05) A.openMouth({ w: 44 * o + 10, h: 50 * o + 8, y: 352 }); else A.cheeks(1.1);
      bigNose(1.2); pinch(1);
    } });
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('open', 8), 'pop', { gain: 0.45 }); }

  // 10 · "The sound comes right back!": notes burst out of the open mouth, sparkles; BACK! tag
  { const s0 = cut(9), bk = Wd('back', 9) - s0;
  add({ id: 'S10', at: s0, cam: [500, 780], zoom: 0.07, note: 'notes burst out of the open mouth (nose still pinched); sparkles; BACK! tag on "back"', draw(lt, d, t) {
    K.room('yellow', 1500);
    A.closeup(470, 820, 320, { noEyes: true, noMouth: true, fx: () => {
      A.brows(0.3, -14); A.wide({ l: [0.4, -0.2], r: [0.4, -0.2], k: 1.1, pk: 0.85 });
      A.openMouth({ w: 54, h: 58, y: 356 }); bigNose(1.2); pinch(1);
      for (let i = 0; i < 9; i++) {
        const s1 = i * 0.12; if (lt < s1) continue;
        const u = ((lt - s1) % 1.2) / 1.2, a = (i % 2 ? -1 : 1) * (0.25 + 0.12 * (i >> 1));
        note(401 + (i % 2 ? -1 : 1) * (40 + 340 * u), 380 + 60 * u + 70 * Math.sin(u * 5 + i) * u, 0.6 * eob(clamp(u * 5)), Math.cos(a) * 0.5, 'happy', i % 2 ? NOTE2 : NOTE);
      }
    } });
    K.sparkles(470, 560, 1.3, seg(lt, 0.1, 1.2));
    const k = pop(lt, bk); if (k) A.tag('BACK!', 520, 330, k * 0.95, '#FFD43B');
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(s0 + 0.1, 'sparkle', { dur: 1.2, gain: 0.4 }); cue(Wd('back', 9), 'pop', { gain: 0.5 }); }

  // 11 · "Could you hum even one second?": hero sus, close; a stopwatch beside him ticks to 1 second
  { const s0 = cut(10), on = Wd('one', 10) - s0;
  add({ id: 'S11', at: s0, cam: [500, 800], zoom: 0.05, note: 'hero sus at camera; stopwatch ticks to 1 on "one"', draw(lt, d, t) {
    K.room('blue', 1500);
    A.closeup(380, 840, 250, { mood: 'sus', look: [-0.2, 0.1], blink: blink(t, 3), tilt: -0.08 });
    const s = Math.min(1, lt / Math.max(0.1, on + 0.2));
    K.stopwatch(730, 520, 1.7 * pop(lt, 0.05), s, '1 SEC?');
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(s0 + 0.2, 'tock', { gain: 0.3 }); cue(Wd('one', 10), 'tock', { gain: 0.35 }); }

  // 12 · "Mine quit fast.": hero shrugs, sheepish; "Because...": back to the frame-0 face (loop)
  { const s0 = cut(11), bc = Wd('Because', 11) - 0.12;
  add({ id: 'S12', at: s0, cam: [500, 800], zoom: 0.04, note: 'hero shrug, sheepish smile', draw(lt, d, t) {
    K.room('mint', 1500);
    A.closeup(470, 820, 270, { pose: 'shrug', mood: 'smile', look: [0, 0.1], blink: blink(t, 1) });
  } });
  add({ id: 'S13', at: bc, cam: [500, 760], zoom: 0.05, note: 'loop: the frame-0 face again on "Because..."', draw(lt) { opening(lt); } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('quit', 11), 'boing', { gain: 0.3 }); cue(bc, 'whoosh', { gain: 0.35 }); }

  return { shots: S, cues: CUES };
}
