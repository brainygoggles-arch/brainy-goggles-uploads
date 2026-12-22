// WHY DO KNUCKLES CRACK? NOW TRY IT TWICE. Crack a knuckle, try the same one again: nothing, not for about twenty minutes.
// Inside the knuckle is a pocket of slippery juice; pull, a gap opens, gas jumps out of the juice as a bubble (POP). Scientists
// filmed it in an MRI scanner: the bubble showed up in a flash. The joint needs time to reset; the next knuckle is ready.
// Opening style "object": frame 0 = one giant hand, the index knuckle mid-CRACK. The last shot returns to the same hand (loop).
import { ctx, clamp, lerp, seg, eo, eio, eob, L, Wd, T, TAU, rnd } from './core/lib.js';
import * as K from './core/kit.js';
import * as A from './core/acts.js';
import { gog } from './core/gog.js';
const { P } = K, INK = '#141414';
const JUICE = '#8FD3F4', JUICE_D = '#5FB8E6', BONE = '#FFF3D6', XRAY = '#E3F5FF', SKIN = '#FFFFFF', GREEN = '#3FB66B';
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
      else if (mood === 'sleep') { ctx.beginPath(); ctx.arc(ex, -4, 13, Math.PI * 0.1, Math.PI * 0.9); st(8); }
      else { const r = mood === 'shock' ? 18 : 14; K.circ(ex + lx, ly, r, INK, 0); K.circ(ex + lx - 5, ly - 5, r * 0.32, '#fff', 0); }
      K.ell(sx * 78, 30, 18, 11, '#FF8FA0', 0);
    }
    ctx.beginPath();
    if (mood === 'happy') { ctx.moveTo(-26, 26); ctx.quadraticCurveTo(0, 62, 26, 26); ctx.closePath(); fl('#7A2A2E'); st(7); }
    else if (mood === 'shock') { ctx.ellipse(0, 42, 15, 20, 0, 0, TAU); fl('#7A2A2E'); st(6); }
    else if (mood === 'sad') { ctx.moveTo(-20, 46); ctx.quadraticCurveTo(0, 28, 20, 46); st(7); }
    else if (mood === 'sleep') { ctx.moveTo(-12, 36); ctx.quadraticCurveTo(0, 42, 12, 36); st(6); }
    else { ctx.moveTo(-18, 32); ctx.quadraticCurveTo(4, 48, 22, 30); st(7); }
  });
}

// ── the giant hand: the back of a right hand, fingers up. (0, 0) = middle of the palm. fold[i] 0..1 bends finger i
//    (0 index .. 3 pinky) down at its knuckle. KN(i) = that knuckle's position in hand space.
const FX = [-138, -46, 46, 138], FLEN = [250, 285, 262, 205], KY = -150;
const KN = (i) => [FX[i], KY];
function hand(x, y, s, { fold = [0, 0, 0, 0], xray = 0, rot = 0 } = {}) {
  at(x, y, s, rot, () => {
    const parts = [{ cap: [[0, 120], [0, 2400]], w: 270 }, { ell: [0, 10, 212, 200] },
      { cap: [[-150, 70], [-250, -30], [-292, -128]], w: 94 }];
    const tips = FX.map((fx, i) => [fx, KY - FLEN[i] * (1 - 0.62 * fold[i])]);
    FX.forEach((fx, i) => parts.push({ cap: [[fx, KY + 40], tips[i]], w: 88 }));
    K.merged(parts, xray ? XRAY : SKIN);
    if (xray) {   // bones inside, cream with a thin outline
      ctx.globalAlpha = xray;
      FX.forEach((fx, i) => {
        const tip = tips[i], len = KY - tip[1];
        K.line([[fx * 0.55, 150], [fx, KY + 22]], 34, INK); K.line([[fx * 0.55, 150], [fx, KY + 22]], 24, BONE);
        K.circ(fx, KY + 8, 26, BONE, 4);
        if (len > 60) { K.line([[fx, KY - 26], [fx, tip[1] + 26]], 30, INK); K.line([[fx, KY - 26], [fx, tip[1] + 26]], 20, BONE); }
      });
      ctx.globalAlpha = 1;
    }
    // knuckle bumps, finger creases, nails
    FX.forEach((fx, i) => {
      const f = fold[i], tip = tips[i];
      if (f > 0.35) { K.ell(fx, KY - 6, 40, 32, xray ? XRAY : SKIN, 5); ctx.beginPath(); ctx.arc(fx, KY - 2, 18, Math.PI * 1.1, Math.PI * 1.9); st(4); }
      else { ctx.beginPath(); ctx.arc(fx, KY + 6, 26, Math.PI * 1.18, Math.PI * 1.82); st(5); }
      const py = lerp(KY, tip[1], 0.5);
      if (f < 0.5) { ctx.beginPath(); ctx.moveTo(fx - 18, py); ctx.quadraticCurveTo(fx, py - 8, fx + 18, py); st(4); }
      if (f < 0.3) K.rrect(fx - 22, tip[1] + 8, 44, 48, 16, '#FFE1DA', 4);
    });
    ctx.beginPath(); ctx.moveTo(-232, -40); ctx.quadraticCurveTo(-222, -60, -206, -66); st(4);
  });
}
/** screen position of knuckle i for a hand drawn at x, y, s (no rotation) */
const knAt = (x, y, s, i) => [x + KN(i)[0] * s, y + KN(i)[1] * s];

// ── the joint, side view, x-ray: (0, 0) = middle of the joint. gap = px the right bone has slid away.
function joint(cx, cy, s, { gap = 0, mood = 'happy', look = [0, 0], wob = 0, bubble = 0, bmood = 'happy', dots = 0, t = 0, grey = false, dark = 0 } = {}) {
  at(cx, cy, s, 0, () => {
    const skin = grey ? '#9AA3AD' : XRAY, bone = grey ? '#E8EBEE' : BONE, juice = grey ? '#6C7681' : JUICE;
    // the finger around it (skin), fingertip on the right
    K.merged([{ cap: [[-900, 0], [640 + gap, 0]], w: 560 }], skin);
    if (!grey) K.rrect(560 + gap, -250, 150, 92, 36, '#FFE1DA', 6);
    // the pocket of juice (capsule)
    const w2 = 230 + gap / 2, hh = 215 + wob * 10 * Math.sin(t * 9);
    ctx.beginPath(); ctx.roundRect(-w2 + gap / 2, -hh, w2 * 2, hh * 2, 120); fl(juice); st(7);
    // left bone (from the hand) with a round head
    K.line([[-1000, 0], [-150, 0]], 168, INK); K.line([[-1000, 0], [-150, 0]], 156, bone);
    K.ell(-112, 0, 112, 122, bone, 7);
    // right bone (finger) with a cupped base, slid right by gap
    ctx.save(); ctx.translate(gap, 0);
    ctx.beginPath(); ctx.moveTo(112, -118); ctx.lineTo(1000, -78); ctx.lineTo(1000, 78); ctx.lineTo(112, 118);
    ctx.quadraticCurveTo(14, 60, 18, 0); ctx.quadraticCurveTo(14, -60, 112, -118); ctx.closePath(); fl(bone); st(7);
    ctx.restore();
    const gx = gap / 2 + 9;   // middle of the gap between the two bones
    // the juice's face, in the top strip of the pocket
    if (!grey) face(gap / 2, -164, 0.6, mood, look);
    // gas dots coming out of the juice, gathering in the gap
    for (let i = 0; i < 14 && dots > 0; i++) {
      const a = rnd(i) * TAU, r0 = 150 + rnd(i + 9) * 60, k = clamp(dots * 1.4 - rnd(i + 4) * 0.4);
      const px = gx + Math.cos(a) * r0 * (1 - k), py = Math.sin(a) * r0 * 0.9 * (1 - k) + Math.sin(t * 8 + i) * 6;
      if (k < 1) K.circ(px, py, 9 + 5 * rnd(i + 2), '#FFFFFF', 4);
    }
    if (bubble > 0) {   // the bubble in the gap
      const r = 84 * bubble;
      if (dark) { K.circ(gx, 0, r * 0.8, '#101418', 0); }
      else { K.circ(gx, 0, r, '#FFFFFF', 7); K.circ(gx - r * 0.38, -r * 0.4, r * 0.16, '#DFF3FB', 0); if (bubble > 0.6) face(gx, 6, 0.5 * bubble, bmood); }
    }
  });
}

/** a dud puff (a crack that didn't happen) */
function puff(x, y, s, p, mood = 'sad') {
  if (p <= 0) return;
  at(x, y, s * (0.6 + 0.4 * eo(clamp(p * 2))), 0, () => {
    ctx.globalAlpha = clamp(2.2 - p * 2);
    for (const [dx, dy, r] of [[-40, 6, 44], [10, -18, 52], [52, 10, 40]]) K.circ(dx, dy, r, '#E4E7EC', 6);
    for (const [dx, dy, r] of [[-40, 6, 38], [10, -18, 46], [52, 10, 34]]) K.circ(dx, dy, r, '#E4E7EC', 0);
    face(6, 2, 0.42, mood);
    ctx.globalAlpha = 1;
  });
}
/** a reset ring around a knuckle: p 0..1 filled */
function ring(x, y, r, p, col = '#FFC83D') {
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); st(18, INK); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); st(10, '#FFFFFF');
  if (p > 0) { ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + p * TAU); st(10, col); }
}
/** a big MRI scanner ring, centre x, y, radius r */
function scanner(x, y, r) {
  K.rrect(x - r * 1.05, y + r * 0.55, r * 2.1, r * 0.75, 40, '#E9EEF4');
  K.circ(x, y, r, '#FFFFFF', 8); K.circ(x, y, r * 0.86, '#F1F5FA', 0);
  K.circ(x, y, r * 0.55, '#2F3542', 8);
  K.rrect(x - r * 0.5, y - r * 0.82, r, 34, 17, '#BFE6F7', 6);
}
/** a monitor showing the scan; inner draws inside the screen (clipped) */
function monitor(x, y, w, h, inner) {
  K.rrect(x - 26, y + h / 2, 52, 120, 10, '#BCC3CE'); K.rrect(x - 120, y + h / 2 + 110, 240, 30, 14, '#BCC3CE');
  K.rrect(x - w / 2 - 22, y - h / 2 - 22, w + 44, h + 44, 30, '#3A3F47');
  ctx.save(); ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 14); ctx.fillStyle = '#20252B'; ctx.fill(); ctx.clip(); inner(); ctx.restore();
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 14); st(6);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const pop = (lt, at, dur = 0.22) => (lt < at ? 0 : eob(seg(lt, at, at + dur)));
  const blink = (t, k = 0) => { const ph = (t + k * 1.3) % 3.1; return ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0; };
  const HX = 540, HY = 930, HS = 1.22;   // the opening hand

  // 1 · frame 0: ONE giant hand, the index knuckle already mid-CRACK (burst), the hand jolts; it straightens
  add({ id: 'S01', at: 0, cam: [520, 760], zoom: 0.05, note: 'giant hand, index knuckle CRACK burst at 0.0 s, jolt, finger springs back', draw(lt, d, t) {
    K.room('yellow', 1500); K.windowPane(880, 300, 220, 250);
    const jolt = Math.max(0, 1 - lt / 0.35), [jx, jy] = A.shake(lt, 14 * jolt);
    const f0 = lt < 0.45 ? 0.72 : lerp(0.72, 0, eob(seg(lt, 0.45, 0.85)));
    const [kx, ky] = knAt(HX + jx, HY + jy, HS, 0);
    hand(HX + jx, HY + jy, HS, { fold: [f0, 0, 0, 0] });
    if (lt < 0.55) at(kx, ky - 20, 1.0 + 0.25 * eo(clamp(lt / 0.3)), lt * 0.6, () => {   // yellow impact star behind the knuckle
      ctx.globalAlpha = clamp((0.55 - lt) / 0.2); ctx.beginPath();
      for (let i = 0; i < 20; i++) { const r = i % 2 ? 62 : 128, a = i * Math.PI / 10; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      ctx.closePath(); fl('#FFD43B'); st(7); ctx.globalAlpha = 1; });
    if (lt < 0.55 && f0 > 0.35) { K.ell(kx, ky - 6 * HS, 40 * HS, 32 * HS, SKIN, 6); ctx.beginPath(); ctx.arc(kx, ky - 2 * HS, 18 * HS, Math.PI * 1.1, Math.PI * 1.9); st(5); }

    K.burst(kx, ky - 30, 1.5, clamp(0.4 + lt / 0.45));
    if (lt < 0.6) for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.42, r0 = 110 + 160 * eo(clamp(lt / 0.4)); K.line([[kx + Math.cos(a) * r0, ky - 30 + Math.sin(a) * r0], [kx + Math.cos(a) * (r0 + 60), ky - 30 + Math.sin(a) * (r0 + 60)]], 10); }
  } });
  cue(0.0, 'crack', { gain: 0.9 }); cue(0.08, 'pop', { gain: 0.35 });

  // 2 · "Now crack that knuckle again": the hero, close, glares at his raised hand; on "again" he bends the same finger hard
  { const st0 = Wd('Now', 0) - 0.06;
  add({ id: 'S02', at: st0, cam: [540, 820], zoom: 0.06, note: 'hero close on the left, his big hand on the right; on "again" the index folds, he strains', draw(lt, d, t) {
    K.room('yellow', 1500);
    const ag = Wd('again', 0) - st0, f = eio(seg(lt, ag - 0.25, ag + 0.05));
    A.closeup(330, 700, 205, { view: 'q34', mood: lt < ag ? 'sus' : 'think', look: [1, -0.2], blink: blink(t, 1), tilt: -0.06 });
    const [sx, sy] = A.shake(lt, f > 0.9 ? 5 : 0);
    hand(700 + sx, 1060 + sy, 0.9, { fold: [0.72 * f, 0, 0, 0], rot: 0.1 });
  } });
  cue(st0, 'whoosh', { gain: 0.45 }); cue(Wd('again', 0) - 0.1, 'slide', { dur: 0.35, gain: 0.4 }); }

  // 3 · "Nothing, right?": tight on the knuckle; a sad little dud puff, no crack
  { const st0 = cut(1);
  add({ id: 'S03', at: st0, cam: [520, 760], zoom: 0.07, note: 'tight on the folded knuckle: a sad grey dud puff instead of a burst', draw(lt, d, t) {
    K.room('yellow', 1700);
    const [sx, sy] = A.shake(lt, lt < 0.5 ? 6 : 0);
    hand(560 + sx, 1260 + sy, 2.0, { fold: [0.72, 0, 0, 0] });
    const [kx, ky] = knAt(560, 1260, 2.0, 0);
    puff(kx + 60, ky - 230, 2.6, seg(lt, 0.05, 1.3), 'sad');
  } });
  cue(st0, 'whoosh', { gain: 0.4 }); cue(L(1) + 0.08, 'plop', { gain: 0.3 }); }

  // 4 · "It won't pop.": the hero, front close-up, puzzled; a "?" on "pop"
  { const st0 = Wd('It', 1) - 0.1;
  add({ id: 'S04', at: st0, cam: [540, 760], zoom: 0.06, note: 'hero front close-up, sad-puzzled, looks at his fist; "?" pops on "pop"', draw(lt, d, t) {
    K.room('blue', 1700);
    const p = Wd('pop', 1) - st0;
    A.closeup(520, 720, 250, { mood: lt < p ? 'sus' : 'sad', look: [0.7, 0.6], blink: blink(t, 2), tilt: 0.1 * eo(seg(lt, 0.1, 0.5)) });
    hand(770, 1300, 0.8, { fold: [0.72, 0, 0, 0], rot: -0.12 });
    const k = pop(lt, p); if (k) K.mark('?', 770, 470, 1.2 * k);
  } });
  cue(st0, 'whoosh', { gain: 0.4 }); cue(Wd('pop', 1), 'boing', { gain: 0.45 }); }

  // 5 · "Not for about twenty minutes!": a big 20 MIN stopwatch slams onto the knuckle
  { const st0 = cut(2);
  add({ id: 'S05', at: st0, cam: [540, 760], zoom: 0.05, note: 'hand mid-size, stopwatch "20 MIN" slams onto the index knuckle on "twenty", hero shocked bottom right', draw(lt, d, t) {
    K.room('yellow', 1500);
    hand(470, 1120, 1.05, { fold: [0.72, 0, 0, 0] });
    const tw = Wd('twenty', 2) - st0, [kx, ky] = knAt(470, 1120, 1.05, 0);
    const u = seg(lt, tw - 0.3, tw), y = lerp(-200, ky - 230, eio(u)), sq = lt > tw ? Math.max(0, 1 - (lt - tw) / 0.25) : 0;
    at(kx + 40, y, 1, 0, () => { ctx.scale(1 + 0.15 * sq, 1 - 0.15 * sq); K.stopwatch(0, 0, 2.3, lt > tw ? (lt - tw) * 25 : 0, '20 MIN'); });
    if (lt > tw) K.burst(kx + 40, ky - 120, 1.4, seg(lt, tw, tw + 0.4));
    A.closeup(750, 640, 112, { mood: lt > tw ? 'shock' : 'calm', look: [-0.8, 0.3], blink: blink(t, 3) });
  } });
  cue(st0, 'whoosh', { gain: 0.45 }); cue(Wd('twenty', 2), 'slam', { gain: 0.55 }); cue(Wd('minutes', 2) + 0.2, 'tock', { gain: 0.5 }); cue(Wd('minutes', 2) + 0.55, 'tock', { gain: 0.5 }); }

  // 6 · "Inside your knuckle...": the hand turns see-through, the index knuckle glows blue
  { const st0 = cut(3);
  add({ id: 'S06', at: st0, cam: [400, 800], zoom: 0.12, note: 'hand fades to x-ray (bones inside), the index knuckle glows blue on "knuckle"', draw(lt, d, t) {
    K.room('blue', 1500);
    const xr = eo(seg(lt, 0.0, 0.5)), kn = Wd('knuckle', 3) - st0;
    hand(560, 1100, 1.25, { fold: [0, 0, 0, 0], xray: xr });
    const [kx, ky] = knAt(560, 1100, 1.25, 0), g = pop(lt, kn);
    if (g) { K.circ(kx, ky + 8, 48 * g, JUICE, 6); ring(kx, ky + 8, 92 * g, 0, '#fff'); }
  } });
  cue(st0, 'whoosh', { gain: 0.45 }); cue(Wd('knuckle', 3), 'pop', { gain: 0.5 }); }

  // 7 · "...a pocket of slippery juice.": inside the joint, side view; the juice has a face and wobbles
  { const st0 = Wd('pocket', 3) - 0.12;
  add({ id: 'S07', at: st0, cam: [540, 800], zoom: 0.05, note: 'side-view x-ray joint: two bone ends in a blue juice pocket with a happy face; wobble + shine on "slippery"', draw(lt, d, t) {
    A.bg('#F6E7F0', '#EBD3E2');
    const sl = Wd('slippery', 3) - st0;
    joint(520, 820, 1.45, { gap: 0, mood: 'happy', wob: lt > sl ? 1 : 0.3, t });
    K.sparkles(760, 560, 1.2, seg(lt, sl, sl + 0.8));
  } });
  cue(st0, 'whoosh', { gain: 0.45 }); cue(Wd('slippery', 3), 'sparkle', { dur: 0.7, gain: 0.4 }); }

  // 8 · "Pull on it, and a little gap opens.": an arrow pulls the finger bone right; a gap opens on "gap"
  { const st0 = cut(4);
  add({ id: 'S08', at: st0, cam: [560, 820], zoom: 0.06, note: 'the finger bone slides right on "pull", arrow, the gap opens on "gap", juice face shocked', draw(lt, d, t) {
    A.bg('#F6E7F0', '#EBD3E2');
    const pl = Wd('Pull', 4) - st0, gp = Wd('gap', 4) - st0, g = 110 * eio(seg(lt, pl, gp + 0.25));
    joint(430, 820, 1.35, { gap: g, mood: lt > gp ? 'shock' : 'calm', look: [0.4, 0.5], t });
    const k = pop(lt, pl);
    if (k) at(560 + g * 0.8, 430, k, 0, () => { K.line([[-110, 0], [90, 0]], 22); ctx.beginPath(); ctx.moveTo(130, 0); ctx.lineTo(70, -44); ctx.lineTo(70, 44); ctx.closePath(); fl(INK); });
  } });
  cue(st0, 'whoosh', { gain: 0.45 }); cue(Wd('Pull', 4), 'slide', { dur: 0.9, gain: 0.45 }); cue(Wd('gap', 4), 'pop', { gain: 0.4 }); }

  // 9 · "Gas jumps out of the juice.": little gas dots jump out of the juice and rush into the gap
  { const st0 = cut(5);
  add({ id: 'S09', at: st0, cam: [540, 820], zoom: 0.08, note: 'gas dots jump out of the juice on "jumps" and gather in the gap', draw(lt, d, t) {
    A.bg('#F6E7F0', '#EBD3E2');
    const j = Wd('jumps', 5) - st0;
    joint(420, 820, 1.45, { gap: 110, mood: 'shock', look: [0.3, 0.5], dots: seg(lt, j - 0.1, j + 1.0), t });
  } });
  cue(st0, 'whoosh', { gain: 0.4 }); cue(Wd('jumps', 5), 'bubbles', { dur: 1.1, gain: 0.45 }); }

  // 10 · "POP! A bubble.": tighter, the bubble appears in the gap with a burst; it smiles on "bubble"
  { const st0 = Wd('POP', 5) - 0.06;
  add({ id: 'S10', at: st0, cam: [540, 800], zoom: 0.07, note: 'tight on the gap: a bubble pops into being on POP (burst + crack), happy face on "bubble"', draw(lt, d, t) {
    A.bg('#F6E7F0', '#EBD3E2');
    const b = pop(lt, 0.04, 0.3), bb = Wd('bubble', 5) - st0, s = 1.9, gx = 450 + (55 + 9) * s;
    joint(450, 820, s, { gap: 110, mood: 'happy', bubble: b, bmood: lt > bb ? 'happy' : 'shock', t });
    K.burst(gx, 820, 1.8, seg(lt, 0.04, 0.5));
  } });
  cue(Wd('POP', 5) - 0.02, 'crack', { gain: 0.8 }); cue(Wd('bubble', 5), 'boing', { gain: 0.35 }); }

  // 11 · "Scientists filmed it inside a real finger.": a lab, a scanner ring, a hand goes in; the hero watches a monitor
  { const st0 = cut(6);
  add({ id: 'S11', at: st0, cam: [540, 760], zoom: 0.05, note: 'blue lab: scanner ring, a hand slides into it, monitor lights up with a finger on "finger"', draw(lt, d, t) {
    K.room('blue', 1450);
    scanner(560, 560, 300);
    const u = eo(seg(lt, 0.1, 1.0));
    ctx.save(); ctx.beginPath(); ctx.rect(560, 200, 700, 800); ctx.clip();
    hand(lerp(1060, 820, u), 560, 0.42, { fold: [0, 0, 0, 0], rot: -Math.PI / 2 });
    ctx.restore();
    const fg = Wd('finger', 6) - st0, on = seg(lt, fg - 0.2, fg + 0.1);
    monitor(330, 1030, 360, 250, () => { if (on > 0) { ctx.globalAlpha = on; joint(330, 1030, 0.28, { gap: 40, grey: true }); ctx.globalAlpha = 1; } });
    gog({ x: 735, y: 1540, s: 0.7, view: 'q34', flip: true, mood: lt < fg ? 'think' : 'smile', look: [-0.9, -0.2], blink: blink(t, 4) });
  } });
  cue(st0, 'whoosh', { gain: 0.45 }); cue(L(6) + 0.2, 'slide', { dur: 0.8, gain: 0.35 }); cue(Wd('finger', 6), 'bell', { gain: 0.35 }); }

  // 12 · "The bubble showed up in a flash.": the monitor, close: on "flash" a white flash and a dark bubble in the gap
  { const st0 = cut(7);
  add({ id: 'S12', at: st0, cam: [540, 760], zoom: 0.05, note: 'monitor close-up of the scan; white flash on "flash", a dark gas bubble appears in the gap; hero shocked small', draw(lt, d, t) {
    K.room('blue', 1500);
    const fs = Wd('flash', 7) - st0, g = lerp(30, 90, eio(seg(lt, 0.2, fs)));
    monitor(530, 740, 640, 500, () => {
      joint(490, 740, 0.55, { gap: g, grey: true, bubble: lt > fs ? 1 : 0, dark: 1 });
      K.circ(250, 530, 12, P.red, 0); K.label('REC', 312, 532, 32, '#FFFFFF');
      if (lt > fs) { ctx.fillStyle = `rgba(255,255,255,${Math.max(0, 1 - (lt - fs) / 0.35)})`; ctx.fillRect(0, 0, 1080, 1920); }
    });
    A.closeup(760, 1150, 88, { mood: lt > fs ? 'shock' : 'think', look: [-0.6, -0.8], blink: blink(t, 5) });
  } });
  cue(st0, 'whoosh', { gain: 0.4 }); cue(Wd('flash', 7), 'sparkle', { dur: 0.5, gain: 0.5 }); cue(Wd('flash', 7), 'pop', { gain: 0.45 }); }

  // 13 · "Then that knuckle needs time to reset.": back to the hand; the cracked knuckle sleeps inside a slowly filling ring
  { const st0 = cut(8);
  add({ id: 'S13', at: st0, cam: [500, 800], zoom: 0.05, note: 'hand in the kitchen, a reset ring fills slowly around the index knuckle, which sleeps (zzz)', draw(lt, d, t) {
    K.room('yellow', 1500); K.windowPane(880, 300, 220, 250);
    hand(540, 1130, 1.15, { fold: [0, 0, 0, 0] });
    const [kx, ky] = knAt(540, 1130, 1.15, 0), rs = Wd('reset', 8) - st0;
    ring(kx, ky + 6, 70, 0.04 + 0.22 * eio(seg(lt, 0.2, d)));
    face(kx, ky + 4, 0.42, 'sleep');
    for (let i = 0; i < 3; i++) { const u = ((lt * 0.7 + i / 3) % 1); ctx.globalAlpha = Math.sin(u * Math.PI); K.label('z', kx - 60 - u * 70, ky - 110 - u * 140 - i * 6, 46 + i * 8); ctx.globalAlpha = 1; }
    const k = pop(lt, rs); if (k) K.stopwatch(kx + 10, ky - 360, 1.3 * k, (lt - rs) * 4, '20 MIN');
  } });
  cue(st0, 'whoosh', { gain: 0.45 }); cue(Wd('reset', 8), 'tock', { gain: 0.5 }); cue(Wd('reset', 8) + 0.4, 'tock', { gain: 0.45 }); }

  // 14 · "But the one next to it? Ready to go.": the next knuckle lights up green, READY; the hero points, happy
  { const st0 = cut(9);
  add({ id: 'S14', at: st0, cam: [520, 800], zoom: 0.05, note: 'same hand; on "next" the middle knuckle glows green, READY pill on "Ready"; hero points', draw(lt, d, t) {
    K.room('yellow', 1500); K.windowPane(880, 300, 220, 250);
    hand(470, 1130, 1.1, { fold: [0, 0, 0, 0] });
    const [ax, ay] = knAt(470, 1130, 1.1, 0), [bx, by] = knAt(470, 1130, 1.1, 1);
    ring(ax, ay + 6, 64, 0.28);
    face(ax, ay + 4, 0.38, 'sleep');
    const nx = Wd('next', 9) - st0, rd = Wd('Ready', 9) - st0, g = pop(lt, nx);
    if (g) { ctx.globalAlpha = 0.35 * g; K.circ(bx, by + 4, 110 * g, GREEN, 0); ctx.globalAlpha = 1; ring(bx, by + 6, 64, g, GREEN); face(bx, by + 4, 0.38, lt > rd ? 'happy' : 'calm'); }
    const k = pop(lt, rd); if (k) { K.pill('READY', bx + 60, by - 300, 1.1 * k, GREEN); K.sparkles(bx, by - 30, 1, seg(lt, rd, rd + 0.8)); }
    gog({ x: 755, y: 1560, s: 0.64, view: 'front', pose: lt > nx ? 'point' : null, flip: true, mood: lt > rd ? 'happy' : 'smile', look: [-0.8, -0.4], blink: blink(t, 6) });
  } });
  cue(st0, 'whoosh', { gain: 0.45 }); cue(Wd('next', 9), 'pop', { gain: 0.5 }); cue(Wd('Ready', 9), 'sparkle', { dur: 0.8, gain: 0.45 }); }

  // 15 · "So which knuckle are you cracking first?": the hero, cheeky, wiggles his fingers at you
  { const st0 = cut(10);
  add({ id: 'S15', at: st0, cam: [540, 780], zoom: 0.05, note: 'hero front close-up, cheeky smile, his hand up beside him wiggling fingers', draw(lt, d, t) {
    K.room('mint', 1600);
    A.closeup(390, 700, 230, { mood: 'smile', look: [0.3, 0.1], blink: blink(t, 7), tilt: 0.06 * Math.sin(lt * 3) });
    const w = (i) => 0.25 * Math.max(0, Math.sin(lt * 9 - i * 0.9));
    hand(720, 1120, 0.78, { fold: [w(0), w(1), w(2), w(3)], rot: 0.1 });
  } });
  cue(st0, 'whoosh', { gain: 0.4 }); }

  // 16 · loop: back to the giant hand of frame 0, the index finger bending, ready to CRACK
  { const st0 = Wd('cracking', 10) - 0.05;
  add({ id: 'S16', at: st0, cam: [520, 760], zoom: 0.02, note: 'the frame-0 hand again; the index folds toward the crack (no burst yet): loops into frame 0', draw(lt, d, t) {
    K.room('yellow', 1500); K.windowPane(880, 300, 220, 250);
    const f = 0.72 * eio(seg(lt, 0.1, d - 0.05));
    hand(HX, HY, HS, { fold: [f, 0, 0, 0] });
  } });
  cue(st0, 'whoosh', { gain: 0.35 }); }

  return { shots: S, cues: CUES };
}
