// FIND YOUR BLIND SPOT. A real test on the screen: shut your left eye, stare at the X, bring the phone closer, and the red dot
// vanishes while the line under it stays whole (your brain draws it in). Each eye has a hole where its cable to the brain leaves:
// no seeing cells there. The brain paints over it; with both eyes open each eye covers the other's hole.
// Opening style "object": frame 0 = the test card, the red dot (with a face) already wobbling. Loop: the last shot is the
// frame-0 card again on "Look again." -> "This dot can VANISH."
import { ctx, clamp, lerp, seg, eo, eio, eob, L, Wd, T, TAU, rnd } from './core/lib.js';
import * as K from './core/kit.js';
import * as A from './core/acts.js';
const { P } = K, INK = '#141414';
const JELLY = '#E3F4FF', RETINA = '#FFB7C5', IRIS = '#5BA7E8', DOT = '#F0483E', BRAIN = '#FFA8C0', CELL = '#B9A7F2', YEL = '#FFD43B';
const st = (w = K.LW, c = INK) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
const fl = (c) => { ctx.fillStyle = c; ctx.fill(); };
const at = (x, y, s, r, f) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s); f(); ctx.restore(); };

// the test card: X on the left, red dot on the right on a black line. These stay in the SAME place in every test shot.
const XX = 165, DX = 765, CY = 820, DR = 74;
function eyesFace(x, y, s, mood = 'calm', look = [0, 0]) {
  at(x, y, s, 0, () => {
    for (const sx of [-1, 1]) { K.circ(sx * 17 + look[0] * 5, -6 + look[1] * 5, mood === 'shock' ? 9 : 7, INK, 0); K.circ(sx * 17 + look[0] * 5 - 2.5, -9 + look[1] * 5, 2.6, '#fff', 0); }
    if (mood === 'shock') { ctx.beginPath(); ctx.ellipse(0, 18, 8, 10, 0, 0, TAU); fl(INK); }
    else if (mood === 'sus') { ctx.beginPath(); ctx.moveTo(-10, 18); ctx.lineTo(10, 15); st(4); }
    else { ctx.beginPath(); ctx.arc(0, 10, 10, 0.15 * Math.PI, 0.85 * Math.PI); st(4); }
    if (mood !== 'shock') { K.ell(-30, 10, 8, 5, '#FF9AA8', 0); K.ell(30, 10, 8, 5, '#FF9AA8', 0); }
  });
}
function testCard(t, { dot = 1, mood = 'calm', wob = 0, xPulse = 0, glow = 0, sc = 1, behind = null } = {}) {
  K.room('blue', 1500);
  if (behind) behind();
  K.rrect(70, 560, 940, 520, 44, '#FFFFFF', 8);
  K.line([[560, CY], [960, CY]], 14, INK);
  if (glow > 0) { ctx.save(); ctx.globalAlpha = 0.75 * Math.sin(Math.PI * glow); K.line([[560, CY], [960, CY]], 40, YEL); ctx.restore(); K.line([[560, CY], [960, CY]], 14, INK); }
  at(XX, CY, 1 + 0.25 * xPulse, 0, () => { K.line([[-42, -42], [42, 42]], 20, INK); K.line([[42, -42], [-42, 42]], 20, INK); });
  if (dot > 0) {
    const sx = Math.sin(t * 31) * 6 * wob, sy = Math.cos(t * 27) * 4 * wob;
    ctx.save(); ctx.globalAlpha = dot;
    at(DX + sx, CY + sy, sc, 0, () => { K.circ(0, 0, DR, DOT, 7); eyesFace(0, 0, 1.3, mood, [-0.6, 0]); });
    ctx.restore();
  }
}
/** a cute pink brain with a face. (x, y) centre, s 1 = about 300 px wide */
function brain(x, y, s, mood = 'smile', t = 0) {
  at(x, y, s, Math.sin(t * 2) * 0.03, () => {
    const bumps = [[-95, -20, 70], [-50, -70, 72], [20, -82, 74], [85, -45, 70], [105, 20, 62], [40, 55, 70], [-40, 58, 70], [-100, 30, 60]];
    ctx.beginPath(); bumps.forEach(([bx, by, r]) => { ctx.moveTo(bx + r, by); ctx.arc(bx, by, r, 0, TAU); });
    ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke();
    bumps.forEach(([bx, by, r]) => { ctx.beginPath(); ctx.arc(bx, by, r - 1, 0, TAU); fl(BRAIN); });
    ctx.beginPath(); ctx.moveTo(0, -140); ctx.quadraticCurveTo(-20, -70, 5, -30); st(6, '#D9668A');
    ctx.beginPath(); ctx.moveTo(-140, -10); ctx.quadraticCurveTo(-105, -40, -70, -20); st(6, '#D9668A');
    ctx.beginPath(); ctx.moveTo(140, 0); ctx.quadraticCurveTo(110, -30, 80, -10); st(6, '#D9668A');
    eyesFace(0, 30, 1.6, mood);
  });
}
/** side view of the eyeball: front (lens and iris) on the RIGHT, back wall on the LEFT. (cx, cy) centre, R radius */
function eyeball(cx, cy, R, { nerve = true, hole = 0 } = {}) {
  if (nerve) K.rrect(cx - R - 150, cy - 36, 200, 72, 32, RETINA);
  K.circ(cx, cy, R, '#FFFFFF', 8);
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R - 4, 0, TAU); ctx.clip();
  K.circ(cx, cy, R * 0.86, JELLY, 0);
  ctx.beginPath(); ctx.arc(cx, cy, R * 0.93, Math.PI * 0.62, Math.PI * 1.38); st(R * 0.09, RETINA);
  if (hole > 0) K.circ(cx - R * 0.93, cy, R * 0.085 * hole, INK, 0);
  ctx.restore();
  ctx.beginPath(); ctx.arc(cx + R * 0.86, cy, R * 0.36, -1.05, 1.05); fl('#F4FBFF'); st(7);
  K.ell(cx + R * 0.93, cy, R * 0.07, R * 0.3, IRIS, 6);
  K.ell(cx + R * 0.78, cy, R * 0.09, R * 0.2, '#FFFFFF', 6);
}
/** a seeing cell: a little rounded rod with a face */
function cell(x, y, s, mood = 'smile', lean = 0) { at(x, y, s, lean, () => { K.rrect(-28, -150, 56, 160, 28, CELL, 6); eyesFace(0, -105, 0.75, mood); }); }
/** a paint roller, handle up */
function roller(x, y, s) { at(x, y, s, 0, () => { K.line([[0, -20], [0, -150], [60, -150]], 12, INK); K.rrect(-70, -20, 140, 56, 22, '#FFFFFF', 7); }); }
/** a pencil, tip at (x, y) */
function pencil(x, y, s, r = -0.6) { at(x, y, s, r, () => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(30, -16); ctx.lineTo(30, 16); ctx.closePath(); fl('#F3D2A2'); st(6); K.rrect(30, -16, 200, 32, 4, YEL, 6); K.rrect(230, -16, 40, 32, 10, '#FF9AA8', 6); }); }
function tagIn(text, x, y, k, fill = YEL) { if (k) A.tag(text, x, y, k * 0.85, fill); }

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const pop = (lt, at, dur = 0.22) => (lt < at ? 0 : eob(seg(lt, at, at + dur)));
  const blink = (t, k = 0) => { const ph = (t + k * 1.3) % 3.1; return ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0; };
  const CAM = [(XX + DX) / 2, CY];

  // the frame-0 picture, also the loop's last picture: the test card, the dot wobbling; it flickers on "VANISH"
  const opening = (lt, t, vanishAt = 99, heroAt = 99) => {
    const on = lt > vanishAt && lt < vanishAt + 0.6;
    const flick = on ? 0.5 + 0.5 * Math.cos((lt - vanishAt) * 40) : 1;
    const up = eob(seg(lt, heroAt, heroAt + 0.3));
    testCard(t, { dot: flick, mood: lt > vanishAt ? 'shock' : 'calm', wob: on ? 1.4 : 0.7, sc: 1 + 0.06 * Math.sin(lt * 7),
      behind: lt > heroAt ? () => { ctx.save(); ctx.beginPath(); ctx.rect(-300, -300, 1680, 870); ctx.clip(); A.closeup(470, lerp(720, 390, up), 150, { mood: 'smile', look: [0.7, 0.8], blink: blink(t, 1) }); ctx.restore(); } : null });
    if (lt > vanishAt && lt < vanishAt + 1.4) K.mark('!', DX, 640, 0.8 * pop(lt, vanishAt + 0.05));
  };

  // 1 · "This dot can VANISH. Try it.": frame 0 = the test card; the dot flickers, scared, on "VANISH"
  { const va = Wd('VANISH', 0);
  add({ id: 'S01', at: 0, cam: CAM, zoom: 0.01, note: 'test card: X left, red dot with a face on a line right; dot flickers and gasps on "VANISH"', draw(lt, d, t) {
    opening(lt, t, va, Wd('Try', 0) - 0.1);
  } });
  cue(0.02, 'boing', { gain: 0.45 }); cue(va, 'zip', { gain: 0.45 }); }

  // 2 · "Close your left eye. Stare at the X.": same card (the test stays put); the hero's head above it shuts his LEFT eye
  //     on "Close" and his open eye looks down at the X; the X pulses on "X"
  { const s0 = cut(1), cl = Wd('Close', 1) - s0, xs = Wd('X', 1) - s0;
  add({ id: 'S02', at: s0, cam: CAM, zoom: 0.01, note: 'card stays; hero head above shuts his left eye on "Close", looks at the X; X pulses on "X"', draw(lt, d, t) {
    const shut = eo(seg(lt, cl, cl + 0.15)), lookX = eio(seg(lt, xs - 0.5, xs));
    testCard(t, { mood: 'sus', wob: 0.3, xPulse: lt > xs ? Math.sin(Math.min(1, (lt - xs) / 0.35) * Math.PI) : 0, behind: () => A.closeup(470, 390, 150, { noEyes: true, noMouth: true, fx: () => {
      A.brows(-0.15, 4);
      const [ex, ey] = [332, 219], px = ex - 22 * lookX, py = ey + 22 * lookX;
      ctx.beginPath(); ctx.arc(ex, ey, 50, 0, TAU); fl('#fff'); st(8);
      K.circ(px, py, 19, INK, 0); K.circ(px - 6, py - 7, 5.5, '#fff', 0);
      const [fx, fy] = [470, 219];
      if (shut < 1) { ctx.beginPath(); ctx.ellipse(fx, fy, 50, 50 * (1 - shut) + 1, 0, 0, TAU); fl('#fff'); st(8); }
      if (shut > 0) { ctx.beginPath(); ctx.moveTo(fx - 42, fy + 4); ctx.quadraticCurveTo(fx, fy + 30, fx + 42, fy + 4); st(10); }
      ctx.beginPath(); ctx.moveTo(380, 322); ctx.quadraticCurveTo(401, 312, 422, 324); st(9);
    } }) });
  } });
  cue(s0, 'whoosh', { gain: 0.3 }); cue(Wd('Close', 1), 'pop', { gain: 0.35 }); cue(Wd('X', 1), 'tock', { gain: 0.5 }); }

  // 3 · "Move your phone slowly closer.": the card slowly grows (the camera comes closer, like the phone); the dot gets nervous
  { const s0 = cut(2), sl = Wd('slowly', 2) - s0;
  add({ id: 'S03', at: s0, cam: CAM, zoom: 0.06, note: 'card grows slowly (phone coming closer); arrows push in; dot nervous, sweat drop on "slowly"', draw(lt, d, t) {
    testCard(t, { mood: 'shock', wob: 0.5 + 1.2 * seg(lt, 0, d) });
    const k = pop(lt, sl); if (k) at(DX + 50, CY - 62, k, 0.3, () => { ctx.beginPath(); ctx.moveTo(0, -26); ctx.quadraticCurveTo(18, 0, 0, 12); ctx.quadraticCurveTo(-18, 0, 0, -26); fl('#9FD8F5'); st(5); });
    const a = eo(seg(lt, 0.1, 0.5)), wig = 14 * Math.sin(lt * 6);
    if (a > 0) for (const sx of [-1, 1]) at(540 + sx * (300 + wig), 420, a, sx < 0 ? 0 : Math.PI, () => { K.line([[-60, 0], [40, 0]], 16, INK); K.line([[10, -32], [44, 0], [10, 32]], 16, INK); });
  } });
  cue(s0, 'whoosh', { gain: 0.3 }); cue(s0 + 0.2, 'slide', { dur: 2.2, gain: 0.25 }); cue(Wd('slowly', 2), 'pop', { gain: 0.3 }); }

  // 4 · "Gone! But the line didn't break.": the dot pops away on "Gone"; the line is whole and glows on "line";
  //     the hero's head above, shocked; NO GAP tag on "break"
  { const s0 = cut(3), gn = Wd('Gone', 3) - s0, ln = Wd('line', 3) - s0, br = Wd('break', 3) - s0;
  add({ id: 'S04', at: s0, cam: CAM, zoom: 0.04, note: 'dot poofs on "Gone"; line whole and glows on "line"; hero head shocked above; NO GAP on "break"', draw(lt, d, t) {
    const g = seg(lt, gn, gn + 0.18);
    testCard(t, { dot: 1 - g, mood: 'shock', wob: 1, glow: seg(lt, ln - 0.1, ln + 0.7), behind: () => A.closeup(470, 390, 150, { mood: 'shock', look: [0.8, 0.9], blink: 0 }) });
    if (lt > gn && lt < gn + 0.6) { K.burst(DX, CY, 0.9, seg(lt, gn, gn + 0.5)); K.sparkles(DX, CY, 1.1, seg(lt, gn, gn + 0.6)); }
    tagIn('NO GAP', 600, 1000, pop(lt, br));
  } });
  cue(s0, 'whoosh', { gain: 0.3 }); cue(Wd('Gone', 3), 'pop', { gain: 0.6 }); cue(Wd('Gone', 3) + 0.05, 'sparkle', { dur: 0.5, gain: 0.35 }); cue(Wd('line', 3), 'zip', { gain: 0.35 }); cue(Wd('break', 3), 'pop', { gain: 0.4 }); }

  // 5 · "Your brain just drew it in.": close on the line; a dashed circle where the dot was; a pink brain with a pencil
  //     draws the missing piece of line across it on "drew"
  { const s0 = cut(4), dw = Wd('drew', 4) - s0;
  add({ id: 'S05', at: s0, cam: [540, 820], zoom: 0.05, note: 'close: line with a gap and dashed circle; a brain with a pencil draws the gap shut on "drew"', draw(lt, d, t) {
    K.room('mint', 1500);
    K.rrect(60, 640, 960, 400, 44, '#FFFFFF', 8);
    const gx0 = 470, gx1 = 690, u = eio(seg(lt, dw - 0.1, dw + 0.55));
    K.line([[110, 860], [gx0, 860]], 18, INK); K.line([[gx1, 860], [970, 860]], 18, INK);
    ctx.save(); ctx.setLineDash([18, 14]); ctx.beginPath(); ctx.arc(580, 860, 110, 0, TAU); st(6, '#8A93A8'); ctx.restore();
    if (u > 0) K.line([[gx0, 860], [lerp(gx0, gx1, u), 860]], 18, INK);
    pencil(lerp(gx0, gx1, u), 852, 1.2, -0.95);
    brain(330, 430, 1.12, lt > dw + 0.5 ? 'smile' : 'sus', t);
    if (lt > dw + 0.55) K.sparkles(580, 860, 0.9, seg(lt, dw + 0.55, dw + 1.1));
  } });
  cue(s0, 'whoosh', { gain: 0.35 }); cue(Wd('drew', 4), 'slide', { dur: 0.6, gain: 0.35 }); cue(Wd('drew', 4) + 0.6, 'sparkle', { dur: 0.4, gain: 0.3 }); }

  // 6 · "That's because there's a hole in your eye.": giant side-view eyeball; a black hole appears at the back on "hole"
  { const s0 = cut(5), hl = Wd('hole', 5) - s0;
  add({ id: 'S06', at: s0, cam: [480, 820], zoom: 0.07, note: 'giant eyeball side view; black hole pops at the back wall on "hole"; red ring; HOLE tag', draw(lt, d, t) {
    K.room('blue', 1500);
    eyeball(460, 820, 310, { hole: pop(lt, hl) });
    const k = pop(lt, hl + 0.05);
    if (k) { ctx.save(); ctx.setLineDash([16, 12]); ctx.beginPath(); ctx.arc(460 - 310 * 0.93, 820, 70 * k, 0, TAU); st(7, P.red); ctx.restore(); }
    tagIn('HOLE', 320, 360, k, '#FFFFFF');
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('hole', 5), 'thud', { gain: 0.55 }); }

  // 7 · "It's where your eye's cable to your brain plugs in.": eyeball right, a thick pink cable from its back to the brain
  //     top-left; a spark runs along it on "cable"; on "plugs" it snaps in at the eye
  { const s0 = cut(6), cb = Wd('cable', 6) - s0, pg = Wd('plugs', 6) - s0;
  add({ id: 'S07', at: s0, cam: [520, 760], zoom: 0.05, note: 'eyeball right, cable from its back to a brain top-left; spark runs on "cable"; snap on "plugs"', draw(lt, d, t) {
    K.room('yellow', 1500);
    const ex = 600, ey = 930, R = 200;
    const gap = lt < pg ? 50 : 50 * (1 - eob(seg(lt, pg, pg + 0.2)));
    const p0 = [ex - R * 0.95 - gap, ey], c1 = [200, 990], c2 = [170, 660], p1 = [320, 540];
    ctx.beginPath(); ctx.moveTo(...p0); ctx.bezierCurveTo(...c1, ...c2, ...p1); st(64, INK);
    ctx.beginPath(); ctx.moveTo(...p0); ctx.bezierCurveTo(...c1, ...c2, ...p1); st(50, RETINA);
    eyeball(ex, ey, R, { nerve: false, hole: 1 });
    brain(360, 430, 0.9, lt > pg ? 'smile' : 'calm', t);
    const u = seg(lt, cb, cb + 0.9);
    if (u > 0 && u < 1) { const bz = (a, b2, c, d2, s) => (1 - s) ** 3 * a + 3 * (1 - s) ** 2 * s * b2 + 3 * (1 - s) * s * s * c + s ** 3 * d2;
      K.circ(bz(p0[0], c1[0], c2[0], p1[0], u), bz(p0[1], c1[1], c2[1], p1[1], u), 22, YEL, 5); }
    if (lt > pg && lt < pg + 0.5) K.burst(ex - R * 0.95, ey, 0.6, seg(lt, pg, pg + 0.5));
    tagIn('CABLE', 650, 600, pop(lt, cb));
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('cable', 6), 'zip', { gain: 0.4 }); cue(Wd('plugs', 6), 'plop', { gain: 0.55 }); }

  // 8 · "No seeing cells there. Not one.": the back wall up close: little seeing cells with faces, and a gap in the middle
  //     where the cable leaves; on "Not" a 0 pops into the gap; the cells beside it lean away, unsure
  { const s0 = cut(7), nt = Wd('Not', 7) - s0;
  add({ id: 'S08', at: s0, cam: [540, 820], zoom: 0.03, note: 'row of seeing cells with faces, a dark gap in the middle (the cable); NO CELLS tag; 0 on "Not"', draw(lt, d, t) {
    ctx.fillStyle = '#FFE3EA'; ctx.fillRect(-300, -300, 1680, 2520);
    K.rrect(-40, 1000, 1160, 400, 0, RETINA, 8);
    K.rrect(450, 980, 180, 600, 60, '#C25A78', 8); K.ell(540, 1005, 90, 30, INK, 0);
    [260, 335, 410, 670, 745, 820].forEach((x, i) => { const k = pop(lt, 0.05 + i * 0.07); if (!k) return;
      const lean = lt > nt ? (x < 540 ? -0.12 : 0.12) * eo(seg(lt, nt, nt + 0.3)) : 0; cell(x, 1000, 1.25 * k, lt > nt ? 'sus' : 'smile', lean); });
    const k = pop(lt, nt); if (k) at(540, 760, k, 0, () => { K.circ(0, 0, 95, YEL, 8); K.label('0', 0, 8, 120, P.ink); });
    tagIn('NO CELLS', 540, 420, pop(lt, 0.3), '#FFFFFF');
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); [0.05, 0.19, 0.33].forEach((d) => cue(s0 + d, 'pop', { gain: 0.25 })); cue(Wd('Not', 7), 'boing', { gain: 0.45 }); }

  // 9 · "So your brain quietly paints over it.": the picture you see with a black hole on the line; the brain's roller paints
  //     the hole away on "paints" (the line stays)
  { const s0 = cut(8), pt = Wd('paints', 8) - s0;
  add({ id: 'S09', at: s0, cam: [540, 820], zoom: 0.05, note: 'card with a black hole on the line; a roller paints it away on "paints"; brain sly, then smiles', draw(lt, d, t) {
    K.room('mint', 1500);
    K.rrect(60, 640, 960, 400, 44, '#FFFFFF', 8);
    K.line([[110, 860], [970, 860]], 18, INK);
    const u = eio(seg(lt, pt - 0.15, pt + 0.7)), rx = lerp(450, 720, u);
    ctx.save(); ctx.beginPath(); ctx.rect(rx, 600, 1000, 460); ctx.clip(); K.circ(580, 860, 100, INK, 0); ctx.restore();
    if (u > 0 && u < 1) roller(rx, 830, 1.3);
    brain(330, 430, 1.12, u >= 1 ? 'smile' : 'sus', t);
    if (lt > pt + 0.75) K.sparkles(580, 860, 0.9, seg(lt, pt + 0.75, pt + 1.3));
  } });
  cue(s0, 'whoosh', { gain: 0.35 }); cue(Wd('paints', 8), 'slide', { dur: 0.8, gain: 0.4 }); cue(Wd('paints', 8) + 0.8, 'sparkle', { dur: 0.4, gain: 0.3 }); }

  // 10 · "With both eyes open, each one covers the other's hole.": the hero face below, both eyes open; above him two
  //      overlapping views (one per eye), each with its hole in a different place; on "covers" the holes fill in
  { const s0 = cut(9), cv = Wd('covers', 9) - s0;
  add({ id: 'S10', at: s0, cam: [540, 760], zoom: 0.05, note: 'two overlapping view circles with holes in different places; holes fill on "covers"; hero face below', draw(lt, d, t) {
    K.room('yellow', 1500);
    const f = eo(seg(lt, cv, cv + 0.4)), a = pop(lt, 0.05), b = pop(lt, 0.2);
    ctx.save(); ctx.globalAlpha = 0.8;
    if (a) K.circ(400, 560, 220 * a, '#FFC9D6', 0);
    if (b) K.circ(620, 560, 220 * b, '#BFE3FF', 0);
    ctx.restore();
    if (a) K.circ(400, 560, 220 * a, null, 8); if (b) K.circ(620, 560, 220 * b, null, 8);
    if (a) K.circ(260, 600, 38 * (1 - f) * a, INK, 0);
    if (b) K.circ(760, 600, 38 * (1 - f) * b, INK, 0);
    if (f > 0 && f < 1) { K.sparkles(260, 600, 0.6, f); K.sparkles(760, 600, 0.6, f); }
    A.closeup(540, 1030, 170, { mood: f > 0.5 ? 'happy' : 'smile', look: [0, -0.8], blink: blink(t, 2) });
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(s0 + 0.05, 'pop', { gain: 0.3 }); cue(s0 + 0.2, 'pop', { gain: 0.3 }); cue(Wd('covers', 9), 'sparkle', { dur: 0.5, gain: 0.35 }); }

  // 11 · "Did yours vanish? Look again.": back to the test card (the loop); a ? on "vanish"; on "Look" the exact frame-0 picture
  { const s0 = cut(10), lk = Wd('Look', 10) - 0.06;
  add({ id: 'S11', at: s0, cam: CAM, zoom: 0.01, note: 'the test card again, dot back, sus; ? on "vanish"', draw(lt, d, t) {
    testCard(t, { mood: 'sus', wob: 0.6 });
    const k = pop(lt, Wd('vanish', 10) - s0); if (k) K.mark('?', 800, 640, 1.0 * k);
  } });
  add({ id: 'S12', at: lk, cam: CAM, zoom: 0.01, note: 'the opening picture again (loop): the last frame matches frame 0', draw(lt, d, t) {
    opening(lt - (T.dur - lk), t);
  } });
  cue(s0, 'whoosh', { gain: 0.35 }); cue(Wd('vanish', 10), 'pop', { gain: 0.4 }); }

  return { shots: S, cues: CUES };
}
