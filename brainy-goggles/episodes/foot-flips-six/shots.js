// WHY YOUR FOOT FLIPS WHEN YOU DRAW A 6. Spin your right foot in circles, draw a 6 with your right hand: the foot often
// changes direction by itself. Hand and foot on the same side couple easily in the SAME direction; moving them in opposite
// directions needs great care and "tends to reverse spontaneously to the easy pattern" (Baldissera, Cavallari & Civaschi,
// Neurosci Lett 1982). In a lab (10 people), the opposite coupling broke down once it got faster, "because of an inevitable
// reversal to the in-phase movement" (Baldissera et al., Exp Brain Res 1991). A 6 is drawn the other way round (counter-
// clockwise as you see it). Opening style "face": frame 0 = the hero's huge shocked face. Loop: the last shot returns to it.
import { ctx, clamp, lerp, seg, eo, eio, eob, L, Le, Wd, TAU } from './core/lib.js';
import * as K from './core/kit.js';
import * as A from './core/acts.js';
const { P } = K, INK = '#141414';
const GO = '#3FB66B', NO = '#E8433A', SKIN = '#FFFFFF', SHADE = '#E3E5EC';
const st = (w = K.LW, c = INK) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
const fl = (c) => { ctx.fillStyle = c; ctx.fill(); };
const at = (x, y, s, r, f) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s); f(); ctx.restore(); };

/** dot eyes (+ mouth) for props. mood: happy | sad | wow | sus | dizzy */
function eyes(x, y, s, mood = 'happy', look = [0, 0], t = 0) {
  at(x, y, s, 0, () => {
    for (const ex of [-17, 17]) {
      if (mood === 'dizzy') { ctx.beginPath(); for (let i = 0; i <= 20; i++) { const a = i * 0.55 + t * 9, r = i * 0.55; i ? ctx.lineTo(ex + Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(ex, 0); } st(4); continue; }
      if (mood === 'happy') { ctx.beginPath(); ctx.arc(ex, 4, 8, Math.PI * 1.1, Math.PI * 1.9); st(5); continue; }
      ctx.beginPath(); ctx.arc(ex + look[0] * 5, look[1] * 4, mood === 'wow' ? 8.5 : 6.5, 0, TAU); fl(INK);
      ctx.beginPath(); ctx.arc(ex - 2 + look[0] * 5, -2.5 + look[1] * 4, 2.4, 0, TAU); fl('#fff');
      if (mood === 'sus') { ctx.beginPath(); ctx.moveTo(ex - 11, -12); ctx.lineTo(ex + 11, -10 + (ex < 0 ? -3 : 3)); st(4.5); }
      if (mood === 'sad') { ctx.beginPath(); ctx.moveTo(ex - 10, -12 + (ex < 0 ? 4 : -4)); ctx.lineTo(ex + 10, -12 + (ex < 0 ? -4 : 4)); st(4.5); }
    }
    ctx.beginPath();
    if (mood === 'sad' || mood === 'dizzy') ctx.arc(0, 28, 10, 1.15 * Math.PI, 1.85 * Math.PI);
    else if (mood === 'wow') ctx.ellipse(0, 20, 7, 9, 0, 0, TAU);
    else if (mood === 'sus') { ctx.moveTo(-10, 16); ctx.quadraticCurveTo(4, 24, 13, 12); }
    else ctx.arc(0, 12, 10, 0.15 * Math.PI, 0.85 * Math.PI);
    st(4.5);
    ctx.globalAlpha = 0.55; for (const bx of [-30, 30]) { ctx.beginPath(); ctx.ellipse(bx, 14, 7, 4, 0, 0, TAU); fl('#FF9FA8'); } ctx.globalAlpha = 1;
  });
}
/** the hero's white foot, side view, toe to the right (o.flip -1 = toe left), with a cute face. o.mood, o.look */
function foot(x, y, s, rot = 0, o = {}) {
  if (s <= 0.01) return;
  const f = o.flip || 1;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * f, s);
  K.merged([{ cap: [[-70, -330], [-60, -40]], w: 120 }, { ell: [25, 0, 160, 74] }, { ell: [-85, 4, 82, 66] }], SKIN);
  ctx.beginPath(); ctx.ellipse(10, 44, 150, 14, 0, 0, Math.PI); ctx.fillStyle = SHADE; ctx.fill();
  ctx.scale(f, 1); eyes(f * 70, -8, 1.25, o.mood || 'happy', o.look || [0, 0], o.t || 0);
  ctx.restore();
}
/** the hero's white hand, pointer finger up, cute face on the palm. Tip of the finger = local TIP */
const TIP = [-52, -268];
function hand(x, y, s, rot = 0, o = {}) {
  if (s <= 0.01) return;
  at(x, y, s, rot, () => {
    K.merged([{ cap: [[0, 60], [10, 300]], w: 110 }, { ell: [5, 0, 100, 100] }, { cap: [[-52, -60], [-52, -242]], w: 54 },
      { ell: [0, -86, 32, 30] }, { ell: [50, -78, 32, 30] }, { ell: [92, -50, 28, 28] }, { cap: [[-86, 30], [-138, -26]], w: 46 }], SKIN);
    for (const [x0, y0, x1, y1] of [[-22, -70, -10, -40], [26, -64, 30, -36], [72, -44, 70, -20]]) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); st(4); }
    eyes(22, 24, 1.15, o.mood || 'happy', o.look || [0, 0], o.t || 0);
  });
}
/** a thick spinning ring arrow around (x, y). dir 1 = clockwise on screen, -1 = the other way. ph = rotation (rad) */
function ring(x, y, r, dir, ph, col, k = 1, ry = 0.5) {
  if (k <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= Math.min(1, k);
  const a0 = ph, a1 = ph + dir * 4.6, N = 40, pt = (a) => [Math.cos(a) * r, Math.sin(a) * r * ry];
  const path = () => { ctx.beginPath(); for (let i = 0; i <= N; i++) { const [px, py] = pt(lerp(a0, a1, i / N)); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } };
  path(); st(28 + 2 * K.LW, INK); path(); st(28, col);
  const [ex, ey] = pt(a1), [bx, by] = pt(a1 - dir * 0.08); let tx = ex - bx, ty = ey - by; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
  const nx = -ty, ny = tx;
  ctx.beginPath(); ctx.moveTo(ex + tx * 62, ey + ty * 62); ctx.lineTo(ex + nx * 40, ey + ny * 40); ctx.lineTo(ex - nx * 40, ey - ny * 40); ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = K.LW; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.restore();
}
/** points of a "6" written the usual way (local units, about 300 tall): top right, down the left side, round the loop */
const SIX = (() => {
  const p = [], q = (a, c, b, u) => (1 - u) * (1 - u) * a + 2 * u * (1 - u) * c + u * u * b;
  for (let i = 0; i <= 24; i++) { const u = i / 24; p.push([q(70, -110, -90, u), q(-190, -170, 60, u)]); }
  for (let i = 1; i <= 48; i++) { const a = Math.PI - i / 48 * TAU * 0.95; p.push([Math.cos(a) * 90, 60 + Math.sin(a) * 85]); }
  return p;
})();
/** draw the 6 from u 0..1 at (x, y) scale s; returns the screen point of the pen */
function six(x, y, s, u, col = NO, w = 30) {
  const n = Math.max(1, Math.round(u * (SIX.length - 1))), pts = SIX.slice(0, n + 1).map(([a, b]) => [x + a * s, y + b * s]);
  if (u > 0.01) for (const [lw, c] of [[w + 2 * K.LW, INK], [w, col]]) { ctx.beginPath(); pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); st(lw, c); }
  return pts[pts.length - 1];
}
/** hand drawing: puts the finger tip on (px, py) */
const handAt = (px, py, s, o) => hand(px - TIP[0] * s, py - TIP[1] * s, s, 0, o);
/** a foot that circles around (x, y) with its ring underneath */
function spinFoot(x, y, s, dir, ph, col, o = {}, rk = 1) {
  ring(x + 20 * s, y + 20 * s, 230 * s, dir, ph, col, rk, 0.42);
  const ox = Math.cos(ph) * 40 * s, oy = Math.sin(ph) * 22 * s;
  foot(x + ox, y + oy, s, 0.08 * Math.sin(ph), o);
}
const sweat = (x, y, s, k) => { if (k <= 0) return; at(x, y, s * k, 0, () => { ctx.beginPath(); ctx.moveTo(0, -40); ctx.bezierCurveTo(26, -6, 26, 26, 0, 28); ctx.bezierCurveTo(-26, 26, -26, -6, 0, -40); fl('#9FD8F5'); st(5); }); };
/** the hero's head only, clipped at the chin (as in ears-still-try) */
function head(cx, cy, r, o) { ctx.save(); ctx.beginPath(); ctx.rect(-400, -400, 1880, cy + r * 1.08 + 400); ctx.clip(); A.closeup(cx, cy, r, o); ctx.restore(); }
const heart = (x, y, s) => at(x, y, s, 0, () => { ctx.beginPath(); ctx.moveTo(0, 30); ctx.bezierCurveTo(-60, -10, -30, -60, 0, -30); ctx.bezierCurveTo(30, -60, 60, -10, 0, 30); fl(NO); st(6); });

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const pop = (lt, at, dur = 0.22) => (lt < at ? 0 : eob(seg(lt, at, at + dur)));
  const blink = (t, k = 0) => { const ph = (t + k * 1.3) % 3.1; return ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0; };
  const sh = (t, a) => [Math.sin(t * 61) * a, Math.cos(t * 53) * a];

  // frame-0 picture (also the loop's last): the hero's huge face, shocked, shaking, eyes dropping to his own foot
  const pic0 = (lt, t) => {
    K.room('yellow', 1700); K.windowPane(820, 250, 180, 210);
    const [dx, dy] = sh(t, 5);
    head(540 + dx, 700 + dy, 330, { mood: 'shock', look: [0.35, lerp(0.2, 0.95, eo(seg(lt, 0.02, 0.35)))], blink: 0 });
    for (const sd of [-1, 1]) { K.line([[540 + sd * 360, 340], [540 + sd * 410, 300]], 9); K.line([[540 + sd * 385, 440], [540 + sd * 440, 430]], 9); }
  };

  // S01 "Your foot's gonna DISOBEY you." frame 0: huge shocked face; a sly little foot pops up bottom right on "DISOBEY",
  // already spinning the wrong way in a red ring
  { const tD = Wd('DISOBEY', 0);
    add({ id: 'S01', at: 0, cam: [540, 680], zoom: 0.05, note: 'frame 0: hero huge shocked face looking down; sly foot pops up bottom right on "DISOBEY" + red ring',
      draw(lt, d, t) {
        pic0(lt, t);
        const p = pop(lt, tD - 0.05, 0.3);
        if (p > 0) { const ph = -(lt - tD) * 9; ring(745, 1150, 125 * p, -1, ph, NO, p, 0.42); foot(745 + Math.cos(ph) * 18, 1120 - 40 * (1 - p) + Math.sin(ph) * 10, 0.5 * p, -0.15, { mood: 'sus', look: [-0.8, -0.6] }); }
      } });
    cue(0.02, 'boing', { gain: 0.5 }); cue(tD - 0.05, 'pop', { gain: 0.5 }); cue(tD + 0.1, 'zip', { gain: 0.35 }); }

  // S02 "Spin your right foot in circles." one big foot circling clockwise (green ring); RIGHT FOOT pill on "right"
  { const s = cut(1), tR = Wd('right', 1) - s, tC = Wd('circles', 1) - s;
    add({ id: 'S02', at: s, cam: [540, 820], zoom: 0.06, note: 'big foot circling clockwise in a green ring; RIGHT FOOT pill on "right"; sparkles on "circles"',
      draw(lt, d, t) {
        K.room('mint', 1240);
        spinFoot(560, 860, 1.25, 1, lt * 7, GO, { mood: 'happy', t });
        if (lt > tR - 0.05) K.pill('RIGHT FOOT', 540, 330, pop(lt, tR - 0.05), P.ink);
        K.sparkles(820, 560, 0.9, seg(lt, tC - 0.05, tC + 0.6));
      } });
    cue(s, 'whoosh', { gain: 0.45 }); cue(Wd('right', 1), 'pop', { gain: 0.4 }); cue(Wd('circles', 1), 'slide', { gain: 0.35, dur: 0.6 }); }

  // S03 "Now draw a six with your right hand." the hand traces a red 6 in the air, top left; the foot keeps circling below
  { const s = cut(2), tD = Wd('draw', 2) - s, tS = Wd('six', 2) - s, e = Le(2) - s + 0.1;
    add({ id: 'S03', at: s, cam: [540, 760], zoom: 0.05, note: 'hand traces a red 6 top left from "draw"; foot still circling clockwise (green) bottom right',
      draw(lt, d, t) {
        K.room('blue', 1240);
        spinFoot(640, 1010, 0.72, 1, lt * 7 + 2, GO, { mood: 'happy', t });
        const u = eio(seg(lt, tD, e)), [px, py] = six(360, 540, 1.2, Math.max(0.02, u));
        handAt(px, py, 0.72, { mood: lt > tS ? 'wow' : 'happy', look: [0.4, 0.3] });
        if (lt > tS) K.pill('6', 760, 330, pop(lt, tS), NO);
      } });
    cue(s, 'whoosh', { gain: 0.45 }); cue(Wd('draw', 2), 'slide', { gain: 0.4, dur: 0.9 }); cue(Wd('six', 2), 'pop', { gain: 0.4 }); }

  // S04 "It FLIPPED!" close on the foot: on "FLIPPED" its ring snaps red and the other way, a burst, a shocked foot
  { const s = cut(3), tF = Wd('FLIPPED', 3) - s, tA = Wd('And', 3) - 0.06;
    add({ id: 'S04', at: s, cam: [540, 800], zoom: 0.07, note: 'close on the foot; on "FLIPPED" the ring flips red + reverses, burst, foot shocked; FLIPPED! pill',
      draw(lt, d, t) {
        K.room('mint', 1240);
        const on = lt >= tF - 0.04, dir = on ? -1 : 1, ph = on ? -(lt - tF) * 9 : lt * 7;
        K.burst(560, 840, 2.2, on ? eo(seg(lt, tF - 0.04, tF + 0.3)) : 0);
        spinFoot(560, 860, 1.3, dir, ph, on ? NO : GO, { mood: on ? 'wow' : 'happy', look: [0, -0.5], t });
        if (on) K.pill('FLIPPED!', 540, 330, pop(lt, tF), NO);
      } });
    cue(s, 'whoosh', { gain: 0.4 }); cue(Wd('FLIPPED', 3) - 0.04, 'boing', { gain: 0.6 });

    // S05 "And you never told it to." the hero, suspicious, glares down; the foot below looks away innocently, whistling
    const tN = Wd('never', 3) - tA;
    add({ id: 'S05', at: tA, cam: [540, 700], zoom: 0.05, note: 'hero head (sus) glares down at the foot; foot looks away innocently, still spinning red; ? + notes on "never"',
      draw(lt, d, t) {
        K.room('yellow', 1700);
        head(420, 560, 220, { mood: 'sus', look: [0.7, 0.9], blink: blink(t, 2), tilt: 0.08 * eio(seg(lt, 0, 0.3)) });
        spinFoot(690, 1030, 0.62, -1, -lt * 9, NO, { mood: 'sus', look: [1, -0.9], t });
        if (lt > tN) { K.mark('?', 820, 760, 0.6 * pop(lt, tN)); for (const k of [0, 1]) { const y = 930 - ((lt * 0.8 + k * 0.5) % 1) * 120; K.label('♪', 860 - k * 30, y, 70); } }
      } });
    cue(tA, 'whoosh', { gain: 0.35 }); cue(Wd('never', 3), 'whistle', { gain: 0.3 }); }

  // S06 "Your hand and foot on one side are best buddies." the hand slides in on "hand", the foot on "foot"; they lean
  // together, hearts, BEST BUDDIES on "buddies" (the cause told as a joke picture, Viral fixes C)
  { const s = cut(4), tH = Wd('hand', 4) - s, tF = Wd('foot', 4) - s, tB = Wd('buddies', 4) - s;
    add({ id: 'S06', at: s, cam: [540, 760], zoom: 0.05, note: 'hand slides in on "hand", foot on "foot"; they lean together + hearts; BEST BUDDIES on "buddies"',
      draw(lt, d, t) {
        K.room('yellow', 1240);
        const ph = eo(seg(lt, tH - 0.15, tH + 0.25)), pf = eo(seg(lt, tF - 0.15, tF + 0.25)), lean = eio(seg(lt, tB - 0.3, tB + 0.1));
        hand(lerp(-200, 360, ph), 700, 0.95, 0.14 * lean, { mood: 'happy' });
        foot(lerp(1300, 700, pf), 990, 0.95, -0.1 * lean, { flip: -1, mood: lt > tF ? 'happy' : 'wow', look: [-1, 0] });
        if (lt > tB) { for (const [x, y, k] of [[540, 420, 1], [430, 350, 0.6], [660, 340, 0.7]]) heart(x, y - 10 * Math.sin(lt * 5 + k), 0.9 * k * pop(lt, tB + 0.05 * k));
          K.pill('BEST BUDDIES', 540, 1190, pop(lt, tB), P.ink); }
      } });
    cue(s, 'whoosh', { gain: 0.45 }); cue(Wd('hand', 4), 'slide', { gain: 0.3, dur: 0.3 }); cue(Wd('foot', 4), 'slide', { gain: 0.3, dur: 0.3 }); cue(Wd('buddies', 4), 'sparkle', { gain: 0.4, dur: 0.6 }); }

  // S07 "They like to spin the same way." both spin, two matching green clockwise rings from "spin"; SAME WAY on "same"
  { const s = cut(5), tS = Wd('spin', 5) - s, tM = Wd('same', 5) - s;
    add({ id: 'S07', at: s, cam: [540, 760], zoom: 0.05, note: 'hand (top) and foot (bottom) both circling clockwise, matching green rings from "spin"; SAME WAY pill on "same"',
      draw(lt, d, t) {
        K.room('mint', 1240);
        const sp = lt * 2 + (lt > tS ? (lt - tS) * 5 : 0), rk = eo(seg(lt, tS - 0.15, tS + 0.15));
        ring(540, 620, 190, 1, sp, GO, rk, 0.5);
        hand(540 + Math.cos(sp) * 40, 600 + Math.sin(sp) * 20, 0.72, 0.1 * Math.sin(sp), { mood: 'happy' });
        spinFoot(560, 1010, 0.7, 1, sp + 0.3, GO, { mood: 'happy', t }, rk);
        if (lt > tM) K.pill('SAME WAY', 540, 290, pop(lt, tM), GO);
      } });
    cue(s, 'whoosh', { gain: 0.45 }); cue(Wd('spin', 5), 'zip', { gain: 0.35 }); cue(Wd('same', 5), 'bell', { gain: 0.35 }); }

  // S08 "A six spins the other way round." a big red 6 traced, its red ring the other way on "other"; the foot looks worried
  { const s = cut(6), tS = Wd('six', 6) - s, tO = Wd('other', 6) - s, tR = Wd('round', 6) - s;
    add({ id: 'S08', at: s, cam: [540, 700], zoom: 0.05, note: 'big red 6 traced from "six"; red ring the other way pops on "other"; foot below looks up worried, ? on "round"',
      draw(lt, d, t) {
        K.room('blue', 1240);
        const u = eio(seg(lt, tS - 0.1, tO + 0.3));
        ring(540, 570, 350, -1, -(lt - tO) * 6, '#FF8A7A', lt > tO ? pop(lt, tO) : 0, 0.95);
        const [px, py] = six(540, 600, 1.35, Math.max(0.02, u), NO, 40);
        handAt(px, py, 0.55, { mood: 'happy', look: [0, 0.3] });
        spinFoot(690, 1080, 0.48, 1, lt * 7, GO, { mood: lt > tO ? 'wow' : 'happy', look: [-0.6, -1], t }, 0.9);
        if (lt > tR) K.mark('?', 870, 940, 0.55 * pop(lt, tR));
      } });
    cue(s, 'whoosh', { gain: 0.45 }); cue(Wd('six', 6), 'slide', { gain: 0.35, dur: 0.8 }); cue(Wd('other', 6), 'thud', { gain: 0.45 }); cue(Wd('round', 6), 'pop', { gain: 0.35 }); }

  // S09 "So your foot gives up and copies it." the foot sweats and sags on "gives up", then on "copies" its ring flips red,
  // the same way as the 6's: COPYCAT
  { const s = cut(7), tG = Wd('gives', 7) - s, tC = Wd('copies', 7) - s;
    add({ id: 'S09', at: s, cam: [540, 800], zoom: 0.06, note: 'foot sad + sweat on "gives up"; on "copies" its ring flips red to match the red 6 above; COPYCAT pill',
      draw(lt, d, t) {
        K.room('mint', 1240);
        six(300, 450, 0.75, 1, NO, 26); ring(300, 440, 205, -1, -lt * 6, '#FF8A7A', 1, 0.95);
        const on = lt >= tC - 0.04, dir = on ? -1 : 1, ph = on ? -(lt - tC) * 8 : lt * 4;
        spinFoot(620, 930, 1.05, dir, ph, on ? NO : GO, { mood: lt < tG ? 'wow' : on ? 'dizzy' : 'sad', look: [-0.8, -0.8], t });
        sweat(830, 640, 1, lt > tG && !on ? pop(lt, tG) : 0);
        if (on) K.pill('COPYCAT', 600, 1190, pop(lt, tC), NO);
      } });
    cue(s, 'whoosh', { gain: 0.45 }); cue(Wd('gives', 7), 'slide', { gain: 0.3, dur: 0.5 }); cue(Wd('copies', 7) - 0.04, 'boing', { gain: 0.5 }); }

  // S10 "In a lab, people tried to keep them opposite." lab: the hero concentrates hard (think, sweat); the hand's ring
  // green one way, the foot's red the other: LAB TEST tag on "lab", OPPOSITE on "opposite"
  { const s = cut(8), tL = Wd('lab', 8) - s, tO = Wd('opposite', 8) - s;
    add({ id: 'S10', at: s, cam: [540, 720], zoom: 0.05, note: 'lab: hero head straining (think + sweat) left; right: hand ring green clockwise, foot ring red the other way; LAB TEST, OPPOSITE',
      draw(lt, d, t) {
        K.room('blue', 1240); K.shelf(810, 230, 0.8);
        head(330, 640, 190, { mood: 'think', look: [1, 0.3], blink: blink(t, 4) });
        sweat(170, 500, 0.9, pop(lt, 0.4));
        const ph = lt * 4;
        ring(720, 560, 135, 1, ph, GO, 1, 0.5); hand(720 + Math.cos(ph) * 22, 585 + Math.sin(ph) * 11, 0.48, 0, { mood: 'sus' });
        spinFoot(730, 1030, 0.52, -1, -ph, NO, { mood: 'sus', t });
        A.tag('LAB TEST', 360, 300, pop(lt, Math.max(0.05, tL - 0.05), 0.25), '#FFD43B');
        if (lt > tO) K.pill('OPPOSITE', 540, 1190, pop(lt, tO), P.ink);
      } });
    cue(s, 'whoosh', { gain: 0.45 }); cue(Wd('lab', 8), 'pop', { gain: 0.4 }); cue(Wd('opposite', 8), 'tock', { gain: 0.4 }); }

  // S11 "Speed up, and the foot slipped right back." a stopwatch races, the rings spin faster; on "slipped" the foot's ring
  // snaps to match the hand's (both green), burst, dizzy foot: SLIPPED BACK
  { const s = cut(9), tS = Wd('Speed', 9) - s, tP = Wd('slipped', 9) - s;
    add({ id: 'S11', at: s, cam: [540, 760], zoom: 0.06, note: 'stopwatch races from "Speed"; rings spin faster, opposite; on "slipped" the foot snaps to match (green), burst, dizzy',
      draw(lt, d, t) {
        K.room('yellow', 1240);
        const ph = 4 * lt + 6 * eio(seg(lt, tS, tP)) * (lt - tS > 0 ? lt - tS : 0) * 2;
        K.stopwatch(300, 520, 1.4, (lt * 12) % 60, 'FASTER');
        ring(720, 500, 130, 1, ph, GO, 1, 0.5); hand(720 + Math.cos(ph) * 22, 525 + Math.sin(ph) * 11, 0.46, 0, { mood: lt > tP ? 'happy' : 'wow' });
        const on = lt >= tP - 0.04;
        K.burst(560, 990, 1.8, on ? eo(seg(lt, tP - 0.04, tP + 0.3)) : 0);
        spinFoot(560, 1000, 0.75, on ? 1 : -1, on ? ph : -ph, on ? GO : NO, { mood: on ? 'dizzy' : 'wow', t });
        if (on) K.pill('SLIPPED BACK', 540, 290, pop(lt, tP), NO);
      } });
    cue(s, 'whoosh', { gain: 0.45 }); cue(Wd('Speed', 9), 'tock', { gain: 0.4 }); cue(Wd('slipped', 9) - 0.04, 'slam', { gain: 0.45 }); }

  // S12 "Did yours flip?" hero points at the viewer, smiling; S13 "Spin it again." back to the frame-0 picture (loop)
  { const s = cut(10), tSp = Wd('Spin', 10) - 0.05, tF = Wd('flip', 10) - s;
    add({ id: 'S12', at: s, cam: [540, 700], zoom: 0.05, note: 'hero points at the viewer, smile; ? beside him on "flip"; on "Spin" cut to the frame-0 face',
      draw(lt, d, t) {
        K.room('mint', 1700); K.windowPane(170, 250, 180, 210);
        A.closeup(330, 660, 200, { pose: 'point', mood: 'smile', look: [0, 0.1], blink: blink(t, 6) });
        if (lt > tF) K.mark('?', 760, 460, 0.8 * pop(lt, tF));
      } });
    cue(s, 'whoosh', { gain: 0.4 }); cue(Wd('flip', 10), 'pop', { gain: 0.4 });
    add({ id: 'S13', at: tSp, cam: [540, 680], zoom: 0.05, note: 'frame-0 shocked face again (loop)', draw(lt, d, t) { pic0(lt, t); } });
    cue(tSp, 'whoosh', { gain: 0.35 }); }

  return { shots: S, cues: CUES };
}
