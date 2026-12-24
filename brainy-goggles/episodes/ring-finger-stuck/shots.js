// WHY CAN'T YOU LIFT YOUR RING FINGER? TRY IT. Fold the middle finger under: pointer lifts, pinky lifts, ring finger: nothing.
// Little straps tie the ring finger's lifting cord to the middle and pinky cords, so the folded middle drags it down; one forearm
// muscle pulls all four cords, and pointer and pinky each get an extra muscle of their own. The ring finger gets none.
// Opening style "object": frame 0 = one giant hand on a table, the ring finger straining with a face. The last shot returns to it (loop).
import { ctx, clamp, lerp, seg, eo, eio, eob, L, Wd, T, TAU } from './core/lib.js';
import * as K from './core/kit.js';
import * as A from './core/acts.js';
import { gog } from './core/gog.js';
const { P } = K, INK = '#141414';
const XRAY = '#DDF3FF', CORD = '#FFF6E2', GOLD = '#FFC83D', SKIN = '#FFFFFF', MUSC = '#FF9EAE', GREEN = '#3FB66B';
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
      else if (mood === 'strain') { ctx.beginPath(); ctx.moveTo(ex - 12 * sx, -12); ctx.lineTo(ex + 8 * sx, 0); ctx.lineTo(ex - 12 * sx, 12); st(8); }
      else { const r = mood === 'shock' ? 18 : 14; K.circ(ex + lx, ly, r, INK, 0); K.circ(ex + lx - 5, ly - 5, r * 0.32, '#fff', 0); }
      K.ell(sx * 74, 30, 16, 10, '#FF8FA0', 0);
    }
    ctx.beginPath();
    if (mood === 'happy') { ctx.moveTo(-26, 26); ctx.quadraticCurveTo(0, 62, 26, 26); ctx.closePath(); fl('#7A2A2E'); st(7); }
    else if (mood === 'shock') { ctx.ellipse(0, 42, 15, 20, 0, 0, TAU); fl('#7A2A2E'); st(6); }
    else if (mood === 'strain') { ctx.roundRect(-24, 30, 48, 22, 8); fl('#fff'); st(6); ctx.beginPath(); ctx.moveTo(-24, 41); ctx.lineTo(24, 41); st(4); }
    else if (mood === 'sad') { ctx.moveTo(-20, 46); ctx.quadraticCurveTo(0, 28, 20, 46); st(7); }
    else { ctx.moveTo(-18, 32); ctx.quadraticCurveTo(4, 48, 22, 30); st(7); }
  });
}
function drop(x, y, s = 1) { at(x, y, s, 0, () => { ctx.beginPath(); ctx.moveTo(0, -26); ctx.quadraticCurveTo(18, 2, 0, 14); ctx.quadraticCurveTo(-18, 2, 0, -26); fl('#9FD8F5'); st(5); }); }

// ── the giant hand: back of a right hand standing on its fingertips, fingers DOWN onto a table. (0, 0) = palm centre.
//    Fingers left to right on screen: 0 pinky, 1 ring, 2 middle, 3 pointer. Tips rest on TIPY. fold = middle finger folded
//    under (0..1). lift[i] 0..1 raises finger i off the table. xray 1 = see-through hand with the four lifting cords.
const FX = [-150, -52, 46, 142], FLEN = [205, 262, 285, 250], TIPY = 420;
const KYF = (i) => TIPY - FLEN[i];
function hand(x, y, s, { fold = 1, lift = [0, 0, 0, 0], xray = 0, ringMood = null, ringLook = [0, 0], straps = 0, strapTight = 0, cordPull = 0, glow = [0, 0, 0, 0] } = {}) {
  at(x, y, s, 0, () => {
    const tips = FX.map((fx, i) => (i === 2 ? [fx, TIPY - 12 - (FLEN[2] - 150) * fold] : [fx, TIPY - 110 * lift[i]]));
    const parts = [{ cap: [[0, -100], [0, -2600]], w: 300 }, { ell: [0, 20, 222, 210] },
      { cap: [[178, 60], [268, 200], [300, 330]], w: 92 }];
    FX.forEach((fx, i) => parts.push({ cap: [[fx, KYF(i) - 40], tips[i]], w: i === 2 ? 98 : 88 }));
    FX.forEach((fx, i) => { if (glow[i] > 0) { ctx.globalAlpha = 0.7 * clamp(glow[i]); K.circ(fx, tips[i][1] - 60, 80, '#BFF0C9', 0); ctx.globalAlpha = 1; } });
    K.merged(parts, xray ? XRAY : SKIN);
    if (xray) {
      FX.forEach((fx, i) => {   // the four lifting cords, from the wrist down each finger
        const y1 = i === 2 ? tips[2][1] - 30 : tips[i][1] - 40;
        const pts = [[fx * 0.35, -420], [fx * 0.75, 40], [fx, KYF(i) + 10], [fx, y1]];
        K.line(pts, 30, INK); K.line(pts, 20, i === 2 && cordPull > 0.3 ? '#FFB27A' : CORD);
      });
      if (straps > 0) {   // the straps: from the ring cord to the middle cord and to the pinky cord, above the knuckles
        const dy = 26 * strapTight, k = eo(clamp(straps));
        for (const [[ax, ay], [bx, by]] of [[[FX[1], 60 + dy], [FX[2], 30 + dy * 1.6]], [[FX[1], 70 + dy], [FX[0], 100 + dy * 0.6]]]) {
          const e = [lerp(ax, bx, k), lerp(ay, by, k)];
          K.line([[ax, ay], e], 36, INK); K.line([[ax, ay], e], 24, strapTight > 0.5 ? '#FF8A5B' : GOLD);
        }
      }
    }
    FX.forEach((fx, i) => {   // creases and nails (back of the hand: nails at the low end of each finger)
      const tip = tips[i];
      if (i === 2 && fold > 0.4) { ctx.beginPath(); ctx.arc(fx, tip[1] - 34, 22, Math.PI * 0.15, Math.PI * 0.85); st(5); return; }
      ctx.beginPath(); ctx.arc(fx, KYF(i) - 6, 24, Math.PI * 0.18, Math.PI * 0.82); st(5);
      const py = lerp(KYF(i), tip[1], 0.45);
      ctx.beginPath(); ctx.moveTo(fx - 18, py); ctx.quadraticCurveTo(fx, py + 8, fx + 18, py); st(4);
      if (!xray) K.rrect(fx - 22, tip[1] - 62, 44, 46, 16, '#FFE1DA', 4);
    });
    if (ringMood) face(FX[1], lerp(KYF(1), TIPY, 0.5), 0.56, ringMood, ringLook);
  });
}
const tipAt = (x, y, s, i, lift = 0) => [x + FX[i] * s, y + (TIPY - 110 * lift) * s];
function tableTop(y) { K.rrect(-200, y, 1480, 900, 0, P.wood); K.line([[-200, y + 40], [1480, y + 40]], 5); }
function check(x, y, k) { if (k <= 0) return; at(x, y, k, 0, () => { K.circ(0, 0, 44, GREEN, 6); K.line([[-20, 2], [-5, 18], [22, -16]], 10, '#fff'); }); }
function cross(x, y, k) { if (k <= 0) return; at(x, y, k, 0.1, () => { K.circ(0, 0, 64, P.red, 7); K.line([[-26, -26], [26, 26]], 14, '#fff'); K.line([[26, -26], [-26, 26]], 14, '#fff'); }); }
function arrow(x, y, len, k, col = P.red) { if (k <= 0) return; const l = len * k; K.line([[x, y], [x, y + l]], 26, INK); K.line([[x, y], [x, y + l]], 15, col); ctx.beginPath(); ctx.moveTo(x - 30, y + l - 8); ctx.lineTo(x + 30, y + l - 8); ctx.lineTo(x, y + l + 32); ctx.closePath(); fl(col); st(6); }

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const pop = (lt, at, dur = 0.22) => (lt < at ? 0 : eob(seg(lt, at, at + dur)));
  const blink = (t, k = 0) => { const ph = (t + k * 1.3) % 3.1; return ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0; };
  const HX = 540, HY = 440, HS = 1.7, TY = HY + TIPY * HS;   // the opening hand; TY = the table top (1154)

  // the frame-0 picture, also the loop's last picture: giant hand, middle folded, ring finger straining (trembles, sweat)
  const opening = (lt, tagAt = 99) => {
    K.room('blue', 1500); K.windowPane(860, 260, 190, 220); tableTop(TY);
    const rl = 0.07 + 0.05 * Math.sin(lt * 9);
    ctx.save(); ctx.translate(Math.sin(lt * 52) * 2, 0);
    hand(HX, HY, HS, { fold: 1, lift: [0, rl, 0, 0], ringMood: 'strain' });
    ctx.restore();
    const [rx, ry] = tipAt(HX, HY, HS, 1);
    for (let j = 0; j < 3; j++) { const ph = (lt * 1.6 + j / 3) % 1; ctx.globalAlpha = 1 - ph; drop(rx - 175 - 40 * j, ry - 470 + 170 * ph, 1.4); ctx.globalAlpha = 1; }
    K.line([[rx - 48, ry + 2], [rx - 16, ry + 8]], 6); K.line([[rx + 16, ry + 8], [rx + 48, ry + 2]], 6);
    const k = pop(lt, tagAt); if (k) A.tag('STUCK', 330, 330, k, '#FFD43B');
  };

  // 1 · frame 0: the straining ring finger; STUCK pops on "STUCK"
  add({ id: 'S01', at: 0, cam: [480, 760], zoom: 0.05, note: 'giant hand on the table, ring finger straining with a face, sweat; STUCK tag on "STUCK"', draw(lt) {
    opening(lt, Wd('STUCK', 0) - 0.04);
  } });
  cue(0.0, 'boing', { gain: 0.45 }); cue(Wd('STUCK', 0), 'thud', { gain: 0.6 });

  // 1b · "Try it.": the hero dares you, close, pointing at the camera
  { const s0 = Wd('Try', 0) - 0.12;
  add({ id: 'S01b', at: s0, cam: [540, 760], zoom: 0.06, note: 'hero close, front, points: try it', draw(lt, d, t) {
    K.room('blue', 1500); K.windowPane(860, 260, 190, 220);
    A.closeup(540, 640 - 10 * eob(seg(lt, 0, 0.25)), 230, { pose: 'thumbs-up', mood: 'happy', look: [0, 0.1], blink: blink(t, 2) });
    const k = pop(lt, 0.1); if (k) K.mark('!', 860, 330, k * 0.9);
  } });
  cue(s0, 'whoosh', { gain: 0.45 }); cue(s0 + 0.1, 'pop', { gain: 0.4 }); }

  // 2 · "Fold your middle finger under, like this.": closer; the middle finger folds under on "under"
  { const s0 = cut(1), un = Wd('under', 1) - s0;
  add({ id: 'S02', at: s0, cam: [520, 900], zoom: 0.07, note: 'close on the hand: middle finger folds under on "under"; FOLD tag', draw(lt) {
    K.room('blue', 1500); tableTop(TY);
    const f = eio(seg(lt, un - 0.45, un + 0.15));
    hand(HX, HY, HS, { fold: f, ringMood: 'calm', ringLook: [1, 0] });
    const k = pop(lt, un + 0.1); if (k) A.tag('FOLD', 660, 330, k * 0.85, '#FFFFFF');
    arrow(HX + FX[2] * HS, TY - 640, 150, lt < un + 0.5 ? eo(seg(lt, un - 0.4, un)) : 0, '#FFD43B');
  } });
  cue(s0, 'whoosh', { gain: 0.45 }); cue(Wd('under', 1) - 0.3, 'slide', { dur: 0.4, gain: 0.45 }); cue(Wd('under', 1) + 0.1, 'plop', { gain: 0.5 }); }

  // 3 · "Pointer lifts. Pinky lifts.": pointer pops up (check), then pinky pops up (check)
  { const s0 = cut(2), a = Wd('Pointer', 2) - s0, b = Wd('Pinky', 2) - s0;
  add({ id: 'S03', at: s0, cam: [510, 820], zoom: 0.05, note: 'pointer lifts with a green check on "Pointer", pinky on "Pinky"', draw(lt) {
    K.room('blue', 1500); tableTop(TY);
    const l3 = eob(seg(lt, a + 0.05, a + 0.35)) * (1 - eio(seg(lt, b - 0.2, b + 0.1))), l0 = eob(seg(lt, b + 0.05, b + 0.35));
    hand(HX, HY, HS, { fold: 1, lift: [l0, 0, 0, l3], glow: [l0, 0, 0, l3], ringMood: lt < b ? 'calm' : 'happy', ringLook: [lt < b ? 1 : -1, 0] });
    const [px] = tipAt(HX, HY, HS, 3), [qx] = tipAt(HX, HY, HS, 0);
    check(px + 20, TY + 90, pop(lt, a + 0.1)); check(qx - 10, TY + 90, pop(lt, b + 0.1));
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('Pointer', 2) + 0.08, 'pop', { gain: 0.55 }); cue(Wd('Pinky', 2) + 0.08, 'pop', { gain: 0.55 }); }

  // 3b · "Ring finger? NOTHING!": tight on the ring finger: it strains, shakes, red X on "NOTHING"
  { const s0 = Wd('Ring', 2) - 0.1, no = Wd('NOTHING', 2) - s0;
  add({ id: 'S03b', at: s0, cam: [420, 900], zoom: 0.08, note: 'tight on the ring finger: straining face, shakes; red X on "NOTHING"', draw(lt) {
    K.room('blue', 1500);
    const s = 1.85, hx = 640, hy = 380, ty = hy + TIPY * s; tableTop(ty);
    ctx.save(); ctx.translate(lt < no ? Math.sin(lt * 60) * 6 : 0, 0);
    hand(hx, hy, s, { fold: 1, lift: [0, lt < no ? 0.05 : 0, 0, 0], ringMood: lt < no ? 'strain' : 'shock' });
    ctx.restore();
    const [rx] = tipAt(hx, hy, s, 1);
    if (lt < no) for (let j = 0; j < 2; j++) drop(rx - 170 - 50 * j, ty - 430 + 60 * ((lt * 2 + j * 0.5) % 1), 1.1);
    cross(rx, hy + 150 * s, pop(lt, no));
  } });
  cue(Wd('NOTHING', 2), 'boing', { gain: 0.6 }); }

  // 4 · "It's not weak.": the hero, arms crossed, not buying it; "It's tied down.": cut to the hand bound with rope
  { const s0 = cut(3), td = Wd('tied', 3) - 0.3;
  add({ id: 'S04', at: s0, cam: [540, 820], zoom: 0.05, note: 'hero close, arms crossed, sus; "?" on "weak"', draw(lt, d, t) {
    K.room('mint', 1500);
    A.closeup(540, 640, 220, { pose: 'arms-crossed', mood: 'sus', look: [0.3, 0], blink: blink(t, 1) });
    const k = pop(lt, Wd('weak', 3) - s0); if (k) K.mark('?', 860, 330, 0.8 * k);
  } });
  add({ id: 'S04b', at: td, cam: [450, 860], zoom: 0.07, note: 'the ring finger tied to its neighbours with a rope, knot pops', draw(lt) {
    K.room('blue', 1500); tableTop(TY);
    hand(HX, HY, HS, { fold: 1, ringMood: 'sad', ringLook: [0, -1] });
    const k = eo(seg(lt, 0.15, 0.55)), y = HY + 300 * HS;
    if (k > 0) {
      const x0 = HX + (FX[0] - 70) * HS, x1 = HX + (FX[2] + 70) * HS, xe = lerp(x0, x1, k);
      for (const dy of [0, 28]) { K.line([[x0, y + dy], [xe, y + dy]], 26, INK); K.line([[x0, y + dy], [xe, y + dy]], 16, '#E9B872'); }
      const kk = pop(lt, 0.55); if (kk) at(HX + FX[1] * HS, y + 14, kk, 0, () => { K.circ(0, 0, 36, '#E9B872', 6); K.line([[-20, -8], [20, 8]], 5); });
    }
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(td, 'whoosh', { gain: 0.45 }); cue(td + 0.2, 'zip', { gain: 0.45 }); cue(td + 0.55, 'thud', { gain: 0.5 }); }

  // 5 · "Tiny straps tie its cord to both neighbors.": x-ray hand, four cords; two gold straps grow from the ring cord
  { const s0 = cut(4), sp = Wd('straps', 4) - s0, nb = Wd('neighbors', 4) - s0;
  add({ id: 'S05', at: s0, cam: [480, 760], zoom: 0.06, note: 'x-ray hand: four cords; gold straps grow on "straps", pulse on "neighbors"', draw(lt) {
    K.room('blue', 1500); tableTop(TY);
    const k = seg(lt, sp - 0.1, sp + 0.5), pulse = lt > nb ? 1 + 0.04 * Math.sin((lt - nb) * 14) : 1;
    ctx.save(); ctx.translate(HX, HY + 200); ctx.scale(pulse, pulse); ctx.translate(-HX, -HY - 200);
    hand(HX, HY, HS, { fold: 1, xray: 1, straps: k, ringMood: 'calm', ringLook: [0, -1] });
    ctx.restore();
    const kk = pop(lt, sp + 0.25); if (kk) K.pill('STRAPS', 320, 330, kk, P.ink);
  } });
  cue(s0, 'whoosh', { gain: 0.45 }); cue(Wd('straps', 4), 'zip', { gain: 0.5 }); cue(Wd('neighbors', 4), 'pop', { gain: 0.45 }); }

  // 6 · "Fold the middle one, and its cord pulls down.": x-ray, middle straight then folds; its cord turns orange, arrow down
  { const s0 = cut(5), fo = Wd('Fold', 5) - s0, pd = Wd('pulls', 5) - s0;
  add({ id: 'S06', at: s0, cam: [560, 760], zoom: 0.06, note: 'x-ray: middle finger folds on "Fold", its cord goes orange, arrow down on "pulls"', draw(lt) {
    K.room('blue', 1500); tableTop(TY);
    const f = eio(seg(lt, fo, fo + 0.5)), cp = eo(seg(lt, pd - 0.1, pd + 0.4));
    hand(HX, HY, HS, { fold: f, xray: 1, straps: 1, cordPull: cp, ringMood: 'calm', ringLook: [1, 0] });
    arrow(HX + FX[2] * HS + 150, HY - 160, 260, eo(seg(lt, pd - 0.05, pd + 0.35)));
  } });
  cue(s0, 'whoosh', { gain: 0.45 }); cue(Wd('Fold', 5), 'slide', { dur: 0.45, gain: 0.4 }); cue(Wd('pulls', 5), 'zip', { gain: 0.45 }); }

  // 7 · "The straps drag the ring finger down too.": straps go tight and orange, the ring finger is yanked, shocked then sad
  { const s0 = cut(6), dr = Wd('drag', 6) - s0;
  add({ id: 'S07', at: s0, cam: [420, 820], zoom: 0.08, note: 'tight: straps snap taut on "drag", ring face shocked then sad, arrow', draw(lt) {
    K.room('blue', 1500);
    const s = 1.6, hx = 620, hy = 420, ty = hy + TIPY * s; tableTop(ty);
    const k = eob(seg(lt, dr - 0.05, dr + 0.3));
    const [sx, sy] = A.shake(lt, lt > dr && lt < dr + 0.35 ? 7 : 0);
    hand(hx + sx, hy + sy, s, { fold: 1, xray: 1, straps: 1, strapTight: k, cordPull: 1, ringMood: lt < dr ? 'calm' : (lt < dr + 0.9 ? 'shock' : 'sad'), ringLook: [0.6, 0.6] });
    arrow(hx + FX[1] * s - 190, hy - 120, 230, eo(seg(lt, dr + 0.1, dr + 0.5)));
  } });
  cue(s0, 'whoosh', { gain: 0.45 }); cue(Wd('drag', 6), 'thud', { gain: 0.6 }); }

  // forearm view helpers: the shared muscle in the forearm, its four cords running into the hand's cords
  const FA = { s: 0.72, x: 540, y: 945 };
  const forearm = (lt, mood) => {
    at(FA.x, FA.y, FA.s, 0, () => {
      FX.forEach((fx) => { K.line([[0, -560], [fx * 0.35, -420]], 30, INK); K.line([[0, -560], [fx * 0.35, -420]], 20, CORD); });
      const sq = 1 + 0.05 * Math.sin(lt * 7);
      K.ell(0, -760, 125 * sq, 230 / sq, MUSC, 7); face(0, -780, 0.9, mood, [0, 0.5]);
    });
  };

  // 8 · "And one muscle pulls all four cords.": pull back to the forearm: ONE pink muscle with a face, four cords fan out
  { const s0 = cut(7), fr = Wd('four', 7) - s0;
  add({ id: 'S08', at: s0, cam: [540, 760], zoom: 0.05, note: 'x-ray forearm: one big muscle with a face, four cords; "1 MUSCLE" pill on "four"', draw(lt) {
    K.room('blue', 1500); tableTop(FA.y + TIPY * FA.s);
    hand(FA.x, FA.y, FA.s, { fold: 1, xray: 1, straps: 1 });
    forearm(lt, lt < fr ? 'calm' : 'happy');
    const k = pop(lt, fr); if (k) K.pill('1 MUSCLE', 720, 330, k, P.ink);
  } });
  cue(s0, 'whoosh', { gain: 0.45 }); cue(Wd('four', 7), 'pop', { gain: 0.5 }); }

  // 9 · "Pointer and pinky get their own extra muscle.": a gold helper pops on the pointer side, then one on the pinky side
  { const s0 = cut(8), pt = Wd('Pointer', 8) - s0, pk = Wd('pinky', 8) - s0;
  add({ id: 'S09', at: s0, cam: [540, 760], zoom: 0.05, note: 'x-ray forearm: gold helper on the pointer side on "Pointer", on the pinky side on "pinky"; +1 EACH', draw(lt) {
    K.room('blue', 1500); tableTop(FA.y + TIPY * FA.s);
    hand(FA.x, FA.y, FA.s, { fold: 1, xray: 1, straps: 1, glow: [pop(lt, pk), 0, 0, pop(lt, pt)] });
    forearm(lt, 'calm');
    at(FA.x, FA.y, FA.s, 0, () => {
      for (const [i, w, side] of [[3, pt, 1], [0, pk, -1]]) {
        const k = pop(lt, w); if (!k) continue;
        const mx = side * 270, my = -600;
        K.line([[mx, my + 90], [FX[i] * 0.35, -430]], 26, INK); K.line([[mx, my + 90], [FX[i] * 0.35, -430]], 16, GOLD);
        at(mx, my, k, 0, () => { K.ell(0, 0, 72, 120, GOLD, 7); face(0, -10, 0.6, 'happy'); });
      }
    });
  } });
  cue(s0, 'whoosh', { gain: 0.45 }); cue(Wd('Pointer', 8) + 0.05, 'pop', { gain: 0.5 }); cue(Wd('pinky', 8) + 0.05, 'pop', { gain: 0.5 }); cue(Wd('extra', 8), 'sparkle', { dur: 0.6, gain: 0.4 }); }

  // 10 · "Ring finger? No extra.": the ring finger alone, sad, an empty dashed spot where its helper would be
  { const s0 = cut(9), nx = Wd('No', 9) - s0;
  add({ id: 'S10', at: s0, cam: [480, 800], zoom: 0.06, note: 'tight on the x-ray ring finger: sad, empty dashed outline where a helper would go, "0" on "No"', draw(lt) {
    K.room('mint', 1500);
    const s = 1.5, hx = 660, hy = 320, ty = hy + TIPY * s; tableTop(ty);
    hand(hx, hy, s, { fold: 1, xray: 1, straps: 1, ringMood: lt < nx ? 'calm' : 'sad', ringLook: [-1, -0.5] });
    const x = 230, y = hy + 40;
    ctx.save(); ctx.setLineDash([20, 16]); ctx.beginPath(); ctx.ellipse(x, y, 80, 130, 0, 0, TAU); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
    const k = pop(lt, nx); if (k) K.label('0', x, y + 8, 130 * k, P.ink);
  } });
  cue(s0, 'whoosh', { gain: 0.45 }); cue(Wd('No', 9), 'boing', { gain: 0.45 }); }

  // 11 · "Did yours move even a little?": the hero close, squinting at you, "?" pops
  { const s0 = cut(10);
  add({ id: 'S11', at: s0, cam: [540, 760], zoom: 0.06, note: 'hero close, hold-on pose, sus squint at the viewer; "?" on "little"', draw(lt, d, t) {
    K.room('yellow', 1500);
    A.closeup(540, 640, 220, { pose: 'hold-on', mood: 'sus', look: [0, 0.1], blink: blink(t, 3) });
    const k = pop(lt, Wd('little', 10) - s0); if (k) K.mark('?', 860, 330, 0.9 * k);
  } });
  cue(s0, 'whoosh', { gain: 0.45 }); cue(Wd('little', 10), 'pop', { gain: 0.45 }); }

  // 12 · "Mine didn't. Here's the thing:": back to the frame-0 picture, so the loop lands on "Your ring finger is STUCK"
  { const s0 = cut(11);
  add({ id: 'S12', at: s0, cam: [480, 760], zoom: 0.05, note: 'the opening picture again (loop): the last frame matches frame 0', draw(lt) {
    opening(lt - (T.dur - s0));   // last frame: the same hand state as frame 0 (zoom 0.05 = frame 0's punch-in)
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); }

  return { shots: S, cues: CUES };
}
