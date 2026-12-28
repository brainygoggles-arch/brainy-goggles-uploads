// PLUG YOUR EARS: THAT RUMBLE IS YOUR ARM. Plug your ears with your fingertips: a low rumble. It's not your blood, it's
// your arm: the muscles holding your fingers in never pull just once, a steady pull is many tiny tugs (about 20-30 a
// second, Wollaston 1810), and your fingers carry that buzz into your ear. Wollaston said it sounded like far-off carriages.
// Opening style "face" (try-in-3s): frame 0 = hero in bed, blanket to his chin, fingers in his ears, rumble lines,
// shocked face. Loop: the last shot returns to the frame-0 picture.
import { ctx, clamp, lerp, seg, eo, eio, eob, L, Le, Wd, TAU, rnd } from './core/lib.js';
import * as K from './core/kit.js';
import * as A from './core/acts.js';
import { gog } from './core/gog.js';
const { P } = K, INK = '#141414';
const MUS = '#FF9DB0', MUSD = '#E86F8A', MUSL = '#FFC7D3', BLANKET = '#8EC5F0', BLANKETD = '#6FAEE0', BUZZ = '#FFD43B', SEPIA = '#EBD6AE';
const st = (w = K.LW, c = INK) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
const fl = (c) => { ctx.fillStyle = c; ctx.fill(); };
const at = (x, y, s, r, f) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s); f(); ctx.restore(); };

/** dot eyes + mouth for props. mood: happy | sad | sly | wow | sleepy | strain */
function face(x, y, s, mood = 'happy') {
  at(x, y, s, 0, () => {
    for (const ex of [-17, 17]) {
      if (mood === 'sleepy') { ctx.beginPath(); ctx.moveTo(ex - 8, 0); ctx.lineTo(ex + 8, 0); st(5); continue; }
      if (mood === 'strain') { const d = ex < 0 ? 1 : -1; ctx.beginPath(); ctx.moveTo(ex - 8 * d, -7); ctx.lineTo(ex + 7 * d, 0); ctx.lineTo(ex - 8 * d, 7); st(5); continue; }
      ctx.beginPath(); ctx.arc(ex, 0, mood === 'wow' ? 8 : 6.5, 0, TAU); fl(INK); ctx.beginPath(); ctx.arc(ex - 2, -2.5, 2.4, 0, TAU); fl('#fff');
    }
    ctx.beginPath();
    if (mood === 'sad') ctx.arc(0, 26, 10, 1.15 * Math.PI, 1.85 * Math.PI);
    else if (mood === 'wow') ctx.ellipse(0, 20, 7, 9, 0, 0, TAU);
    else if (mood === 'sly') { ctx.moveTo(-10, 16); ctx.quadraticCurveTo(4, 24, 13, 12); }
    else if (mood === 'strain') { ctx.moveTo(-12, 18); ctx.lineTo(12, 18); }
    else ctx.arc(0, 12, 10, 0.15 * Math.PI, 0.85 * Math.PI);
    st(4.5);
    ctx.globalAlpha = 0.55; for (const bx of [-30, 30]) { ctx.beginPath(); ctx.ellipse(bx, 14, 7, 4, 0, 0, TAU); fl('#FF9FA8'); } ctx.globalAlpha = 1;
  });
}
/** zigzag "rumble" arc around (x, y): radius r, from angle a0 to a1, amplitude amp, t animates */
function zig(x, y, r, a0, a1, amp, t, w = 9, col = INK) {
  const n = 14; ctx.beginPath();
  for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n), rr = r + (i % 2 ? amp : -amp) * (0.7 + 0.3 * Math.sin(t * 50 + i)); const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  st(w, col);
}
function rumble(x, y, r, t, k = 1) {
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = k;
  for (const s of [-1, 1]) for (const j of [0, 1]) { const base = s < 0 ? Math.PI : 0, rr = r * (1.32 + j * 0.2); zig(x, y + 0.1 * r, rr, base - 0.42, base + 0.42, 12 + 4 * j, t + j * 0.13, 9 - j * 2); }
  for (const s of [-1, 1]) { const ph = (t * 1.8 + (s > 0 ? 0.5 : 0)) % 1, base = s < 0 ? Math.PI : 0; ctx.globalAlpha = k * (1 - ph); zig(x, y + 0.1 * r, r * (1.3 + 0.55 * ph), base - 0.5, base + 0.5, 12, t, 7); }
  ctx.restore();
}
/** a cute muscle: pink lozenge with stripes and a face. jit = shake px, t time */
function muscle(x, y, s, rot = 0, { mood = 'happy', jit = 0, t = 0, len = 1 } = {}) {
  const jx = jit ? Math.sin(t * 63) * jit : 0, jy = jit ? Math.cos(t * 57) * jit : 0;
  at(x + jx, y + jy, s, rot, () => {
    K.merged([{ ell: [0, 0, 170 * len, 78] }, { cap: [[-170 * len, 0], [-235 * len, 0]], w: 34 }, { cap: [[170 * len, 0], [235 * len, 0]], w: 34 }], MUS);
    for (const yy of [-38, 0, 38]) { ctx.beginPath(); ctx.moveTo(-120 * len, yy * 0.8); ctx.quadraticCurveTo(0, yy * 1.25, 120 * len, yy * 0.8); st(4, MUSD); }
    K.ell(-60 * len, -40, 34, 12, MUSL, 0);
    face(0, -2, 1.5, mood);
  });
  if (jit) for (const s2 of [-1, 1]) { ctx.save(); ctx.globalAlpha = 0.8; zig(x, y, 300 * s, s2 < 0 ? Math.PI - 0.35 : -0.35, s2 < 0 ? Math.PI + 0.35 : 0.35, 10, t, 7); ctx.restore(); }
}
/** one forearm: from (x0, y0) (under the blanket) up to a fist at (hx, hy); w = width; finger points to (fx, fy) */
function forearm(x0, y0, hx, hy, w, fx, fy, fill = '#FFFFFF') {
  K.merged([{ cap: [[x0, y0], [hx, hy]], w }, { cap: [[hx, hy], [fx, fy]], w: w * 0.42 }, { ell: [hx, hy, w * 0.78, w * 0.86] }], fill);
  const ang = Math.atan2(fy - hy, fx - hx);
  for (const d of [-0.35, 0.05, 0.45]) { const px = hx + Math.cos(ang + Math.PI / 2) * d * w, py = hy + Math.sin(ang + Math.PI / 2) * d * w; ctx.beginPath(); ctx.moveTo(px - Math.cos(ang) * w * 0.25, py - Math.sin(ang) * w * 0.25); ctx.lineTo(px + Math.cos(ang) * w * 0.12, py + Math.sin(ang) * w * 0.12); st(4, '#9AA0AA'); }
}
/** a blood drop with a face */
function drop(x, y, s, mood = 'sad', rot = 0) {
  at(x, y, s, rot, () => {
    ctx.beginPath(); ctx.moveTo(0, -150); ctx.bezierCurveTo(40, -80, 105, -20, 105, 40); ctx.arc(0, 40, 105, 0, Math.PI); ctx.bezierCurveTo(-105, -20, -40, -80, 0, -150); ctx.closePath(); fl('#F2607A'); st(7);
    K.ell(-45, 10, 16, 28, '#FFB3C0', 0, -0.4);
    face(0, 50, 1.6, mood);
  });
}
function redX(x, y, k) { if (k <= 0) return; at(x, y, k, 0.1, () => { K.circ(0, 0, 70, P.red, 8); K.line([[-30, -30], [30, 30]], 15, '#fff'); K.line([[30, -30], [-30, 30]], 15, '#fff'); }); }
/** a little wagon: box on two wheels; t turns the wheels */
function wagon(x, y, s, t) {
  at(x, y, s, 0, () => {
    K.rrect(-90, -110, 180, 80, 12, P.wood, 6); K.line([[-90, -80], [90, -80]], 4, '#9C6B3E');
    K.line([[90, -60], [150, -40]], 7);
    for (const wx of [-55, 55]) { K.circ(wx, -20, 34, '#FFFFFF', 6); const a = t * 7; K.line([[wx + Math.cos(a) * 30, -20 + Math.sin(a) * 30], [wx - Math.cos(a) * 30, -20 - Math.sin(a) * 30]], 4); K.line([[wx + Math.cos(a + 1.57) * 30, -20 + Math.sin(a + 1.57) * 30], [wx - Math.cos(a + 1.57) * 30, -20 - Math.sin(a + 1.57) * 30]], 4); }
  });
}
function bedroomWall(t) {
  K.room('yellow', 1500);
  ctx.save(); ctx.beginPath(); ctx.rect(757, 207, 206, 246); ctx.clip(); ctx.fillStyle = '#3C4E86'; ctx.fillRect(740, 190, 240, 280);
  K.circ(905, 270, 34, '#FFF4C2', 0); for (let j = 0; j < 6; j++) K.circ(770 + rnd(j) * 180, 230 + rnd(j + 5) * 200, 3 + rnd(j + 2) * 3, '#FFFFFF', 0); ctx.restore();
  ctx.beginPath(); ctx.rect(745, 195, 230, 270); st(10, P.wood); ctx.beginPath(); ctx.moveTo(860, 195); ctx.lineTo(860, 465); ctx.moveTo(745, 330); ctx.lineTo(975, 330); st(8, P.wood);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const pop = (lt, at, dur = 0.22) => (lt < at ? 0 : eob(seg(lt, at, at + dur)));
  const blink = (t, k = 0) => { const ph = (t + k * 1.3) % 3.1; return ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0; };

  // the bed scene in base coordinates: pillow, hero (head cx, cy, r), blanket to the chin, both forearms up to the ears
  const BX = 490, BY = 690, BR = 250;
  const ARM = (s) => ({ x0: BX + s * 1.42 * BR, y0: BY + 1.25 * BR, hx: BX + s * 1.04 * BR, hy: BY + 0.16 * BR, fx: BX + s * 0.86 * BR, fy: BY + 0.08 * BR });
  const bed = (t, { mood = 'shock', look = [0, 0], blinkK = 0, shake = 3, hot = 0, rum = 1, fx = null } = {}) => {
    const sh = A.shake(t, shake);
    ctx.save(); ctx.translate(sh[0], sh[1]);
    K.rrect(BX - 470, BY - 140, 940, 900, 60, P.wood, 7);                                   // headboard
    K.ell(BX, BY + 170, 400, 150, '#FFFFFF', 7);                                              // pillow
    A.closeup(BX, BY, BR, { mood, look, blink: blinkK, fx });
    ctx.beginPath(); ctx.moveTo(-200, BY + 0.8 * BR); for (let i = 0; i <= 8; i++) ctx.quadraticCurveTo(-200 + (i + 0.5) * 185, BY + 0.8 * BR + (i % 2 ? 18 : -18), -200 + (i + 1) * 185, BY + 0.8 * BR);
    ctx.lineTo(1480, 2600); ctx.lineTo(-200, 2600); ctx.closePath(); fl(BLANKET); st(7);
    for (let i = 0; i < 9; i++) { const sx = 40 + (i % 3) * 360 + (Math.floor(i / 3) % 2) * 180, sy = BY + 1.3 * BR + Math.floor(i / 3) * 230; K.circ(sx, sy, 14, BLANKETD, 0); }
    for (const s of [-1, 1]) { const a = ARM(s), j = A.shake(t + s, shake * 1.6); forearm(a.x0, a.y0, a.hx + j[0], a.hy + j[1], 92, a.fx + j[0], a.fy + j[1], hot ? `rgb(255,${Math.round(lerp(255, 236, hot))},${Math.round(lerp(255, 150, hot))})` : '#FFFFFF'); }
    ctx.restore();
    rumble(BX, BY, BR, t, rum);
  };
  // the frame-0 framing: the bed scene pushed in so his head + arms fill the width
  const wide = (f) => { ctx.save(); ctx.translate(540, 820); ctx.scale(1.15, 1.15); ctx.translate(-490, -770); f(); ctx.restore(); };
  // the bed scene zoomed onto the hero's LEFT forearm (screen left)
  const armFocus = (z = 1.45, f = [400, 790]) => { ctx.translate(540, 900); ctx.scale(z, z); ctx.translate(-f[0], -f[1]); };
  const AF = (x, y) => [540 + (x - 400) * 1.45, 900 + (y - 790) * 1.45];
  const LA = ARM(-1), MID = [lerp(LA.x0, LA.hx, 0.5), lerp(LA.y0, LA.hy, 0.5)], FANG = Math.atan2(LA.hy - LA.y0, LA.hx - LA.x0);

  // 1 · frame 0: in bed, fingers in his ears, shocked face, rumble lines
  { const rb = Wd('RUMBLE', 0);
  add({ id: 'S01', at: 0, cam: [500, 820], zoom: 0.05, note: 'frame 0: hero in bed, blanket to chin, fingers in ears, rumble zigzags, shocked; RUMBLE? tag on "rumble"', draw(lt, d, t) {
    bedroomWall(t); wide(() => bed(t, { mood: 'shock', look: [0, -0.2] }));
    A.tag('RUMBLE?', 500, 330, pop(lt, rb) * 0.95, BUZZ);
  } });
  cue(0.0, 'thud', { gain: 0.45 }); cue(0.05, 'heartbeat', { dur: 1.4, gain: 0.25 }); cue(rb, 'pop', { gain: 0.45 }); }

  // 2 · "That's not your blood.": a blood drop shakes its head; red X on "blood"
  { const s0 = cut(1), bl = Wd('blood', 1) - s0, e = Wd('ARM', 1) - 0.12;
  add({ id: 'S02', at: s0, cam: [540, 820], zoom: 0.06, note: 'a big blood drop with a face shakes its head "no"; red X on "blood"', draw(lt, d, t) {
    K.room('mint', 1500);
    const no = Math.sin(lt * 14) * 0.12 * clamp(lt / 0.3);
    drop(540, 800, 2.1, lt < bl ? 'wow' : 'sad', no);
    redX(800, 470, pop(lt, bl));
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('blood', 1), 'boing', { gain: 0.4 });

  // 2b · "It's your ARM.": zoom onto his forearm, it glows and buzzes; ARM! tag
  add({ id: 'S02b', at: e, cam: [540, 860], zoom: 0.06, note: 'close on his forearm by his ear: it glows yellow and buzzes; ARM! tag', draw(lt, d, t) {
    bedroomWall(t);
    ctx.save(); armFocus(); bed(t, { mood: 'shock', look: [-0.8, 0.3], shake: 2, hot: eo(seg(lt, 0, 0.3)), rum: 0 }); ctx.restore();
    { const m = AF(MID[0], MID[1]); for (const s of [0, 1]) { ctx.save(); ctx.globalAlpha = 0.85; zig(m[0], m[1], 190 + 60 * s, Math.PI * 0.6, Math.PI * 1.4, 14, t + s, 8); ctx.restore(); } }
    A.tag('ARM!', 380, 330, pop(lt, 0.06), BUZZ);
  } }); }
  cue(Wd('ARM', 1) - 0.12, 'slam', { gain: 0.35 }); cue(Wd('ARM', 1), 'zip', { gain: 0.35 });

  // 3 · "Your arm is holding your fingers in.": cutaway window on the forearm, a pink muscle inside, pulling
  { const s0 = cut(2), hd = Wd('holding', 2) - s0;
  add({ id: 'S03', at: s0, cam: [540, 900], zoom: 0.05, note: 'forearm close-up; a round window opens on it: a pink muscle inside, straining, arrows pull toward the elbow on "holding"', draw(lt, d, t) {
    bedroomWall(t);
    ctx.save(); armFocus(); bed(t, { mood: 'think', look: [-0.8, 0.3], shake: 0, rum: 0 }); ctx.restore();
    const o = eo(seg(lt, 0.05, 0.4)), am = AF(MID[0], MID[1]), cxm = 330, cym = 520, R0 = 250;
    if (o > 0) { K.circ(am[0], am[1], 26, '#FFE6EC', 5); ctx.beginPath(); ctx.moveTo(am[0], am[1] - 26); ctx.lineTo(lerp(am[0], cxm, o), lerp(am[1] - 26, cym + R0 * o, o)); st(6); K.circ(cxm, cym, R0 * o, '#FFE6EC', 7); }
    if (o > 0.6) muscle(cxm, cym, 0.82 * eo(seg(lt, 0.2, 0.5)), -Math.PI / 2 + 0.25, { mood: lt < hd ? 'happy' : 'strain', len: lt < hd ? 1 : 1 - 0.1 * eo(seg(lt, hd, hd + 0.3)) });
  } });
  cue(s0, 'whoosh', { gain: 0.35 }); cue(s0 + 0.15, 'pop', { gain: 0.4 }); cue(Wd('holding', 2), 'slide', { dur: 0.4, gain: 0.3 }); }

  // 4 · "And it's secretly shaking.": extreme close on the muscle, sly face, it jitters; SHAKING tag
  { const s0 = cut(3), sk = Wd('shaking', 3) - s0;
  add({ id: 'S04', at: s0, cam: [540, 860], zoom: 0.07, note: 'the muscle fills the frame, sly face; it starts to jitter on "secretly", SHAKING tag on "shaking"', draw(lt, d, t) {
    A.bg('#FFE6EC', '#FFD3DE');
    const jit = lt < Wd('secretly', 3) - s0 ? 0 : 7;
    muscle(500, 830, 1.5, -0.08, { mood: 'sly', jit, t });
    A.tag('SHAKING', 500, 400, pop(lt, sk) * 0.9, BUZZ);
  } });
  cue(s0, 'whoosh', { gain: 0.35 }); cue(Wd('secretly', 3), 'hiss', { dur: 0.9, gain: 0.2 }); cue(Wd('shaking', 3), 'pop', { gain: 0.45 }); }

  // 5 · "A muscle doesn't pull just once.": the muscle gives ONE big pull on a rope; "1 PULL" pill, red X on "once"
  { const s0 = cut(4), on = Wd('once', 4) - s0;
  add({ id: 'S05', at: s0, cam: [540, 860], zoom: 0.05, note: 'muscle pulls a rope with one big smooth tug; "1 PULL" pill, red X on "once"', draw(lt, d, t) {
    K.room('mint', 1500);
    const pull = eio(seg(lt, 0.1, 0.9)) * 60;
    K.line([[755 - pull, 860], [1150, 860]], 14, P.wood);
    muscle(450 - pull * 0.3, 860, 1.3, 0, { mood: 'strain', len: 1 - pull / 600 });
    A.tag('1 PULL', 520, 480, 0.95, '#FFFFFF');
    redX(770, 420, pop(lt, on) * 1.2);
  } });
  cue(s0, 'whoosh', { gain: 0.35 }); cue(s0 + 0.1, 'slide', { dur: 0.7, gain: 0.3 }); cue(Wd('once', 4), 'boing', { gain: 0.4 }); }

  // 6 · "It tugs in tiny jerks,": inside the muscle: a stack of tiny fibers, each jerking its rope in turn
  const fibers = (lt, t, fast) => {
    for (let i = 0; i < 5; i++) { const y = 620 + i * 135, ph = (t * (fast ? 6.5 : 3.2) + i * 0.37) % 1, k = ph < 0.25 ? Math.sin(ph / 0.25 * Math.PI) : 0;
      K.line([[600, y], [1150, y]], 9, P.wood);
      at(380 - 30 * k, y, 0.72, 0, () => { K.merged([{ ell: [0, 0, 330, 50] }], MUS); ctx.beginPath(); ctx.moveTo(-250, 0); ctx.lineTo(250, 0); st(4, MUSD); face(0, -4, 1.4, k > 0.3 ? 'strain' : 'happy'); });
      if (k > 0.3) K.speedLines(660, y + 30, 44, 2, 22); }
  };
  { const s0 = cut(5), tw = Wd('twenty', 5) - 0.1;
  add({ id: 'S06', at: s0, cam: [540, 900], zoom: 0.05, note: 'five tiny pink fibers with faces, each jerks its rope in turn (tug, tug, tug)', draw(lt, d, t) { A.bg('#FFE6EC', '#FFD3DE'); fibers(lt, t, false); A.tag('TUG!', 690, 430, pop(lt, Wd('tugs', 5) - s0) * 0.9, '#FFFFFF'); } });
  cue(s0, 'whoosh', { gain: 0.35 }); for (let k = 0; k < 5; k++) cue(s0 + 0.2 + k * 0.32, 'tock', { gain: 0.3 });

  // 6b · "twenty to thirty a second.": stopwatch 1 SEC, fibers go fast, "20-30 TUGS" pill
  add({ id: 'S06b', at: tw, cam: [540, 860], zoom: 0.06, note: 'stopwatch ticks one second; fibers jerk fast; pill 20-30 TUGS on "twenty"', draw(lt, d, t) {
    A.bg('#FFE6EC', '#FFD3DE'); ctx.save(); ctx.translate(0, 60); fibers(lt, t, true); ctx.restore();
    K.stopwatch(250, 440, 1.25, clamp(lt / 1.6), '1 SEC');
    A.tag('20-30 TUGS', 650, 440, 0.72 * pop(lt, 0.1), BUZZ);
  } }); }
  cue(Wd('twenty', 5) - 0.1, 'whoosh', { gain: 0.3 }); cue(Wd('twenty', 5), 'pop', { gain: 0.45 }); cue(Wd('twenty', 5) + 0.1, 'tock', { gain: 0.3 }); cue(Wd('thirty', 5), 'tock', { gain: 0.3 });

  // 7 · "Your fingers carry that buzz right into your ear.": a buzz pulse travels up the forearm into his head
  { const s0 = cut(6), er = Wd('ear', 6) - 0.1;
  add({ id: 'S07', at: s0, cam: [540, 860], zoom: 0.05, note: 'zoomed bed scene, left forearm; yellow zigzag pulses run up the arm into the fist and his head', draw(lt, d, t) {
    bedroomWall(t);
    ctx.save(); armFocus(); bed(t, { mood: 'think', look: [-0.9, 0.2], shake: 1.5, rum: 0 });
    for (let j = 0; j < 3; j++) { const ph = ((lt * 0.9 + j / 3) % 1), px = lerp(LA.x0, LA.fx, ph), py = lerp(LA.y0, LA.fy, ph);
      ctx.save(); ctx.globalAlpha = 1 - 0.3 * ph; zig(px, py, 62, FANG + Math.PI / 2 - 0.9, FANG + Math.PI / 2 + 0.9, 7, t, 6, '#E0A800'); zig(px, py, 62, FANG - Math.PI / 2 - 0.9, FANG - Math.PI / 2 + 0.9, 7, t, 6, '#E0A800'); ctx.restore(); }
    ctx.restore();
  } });
  cue(s0, 'whoosh', { gain: 0.35 }); cue(s0 + 0.2, 'zip', { gain: 0.3 }); cue(s0 + 1.2, 'zip', { gain: 0.3 });

  // 7b · "...into your ear.": wide bed scene again, rumble rings, his face lights up; BUZZ! tag
  add({ id: 'S07b', at: er, cam: [500, 820], zoom: 0.06, note: 'back to the bed: fingers in ears, rumble lines, happy "aha" face; BUZZ! tag on "ear"', draw(lt, d, t) {
    bedroomWall(t); wide(() => bed(t, { mood: 'happy', look: [0, 0], blinkK: blink(t, 2) }));
    A.tag('BUZZ!', 500, 330, pop(lt, 0.08) * 0.95, BUZZ);
  } }); }
  cue(Wd('ear', 6) - 0.1, 'whoosh', { gain: 0.3 }); cue(Wd('ear', 6), 'pop', { gain: 0.45 });

  // 8 · "A scientist heard this back in 1810.": a sepia portrait (top hat, finger in ear) on the wall; 1810 pill
  { const s0 = cut(7), yr = Wd('eighteen', 7) - s0;
  add({ id: 'S08', at: s0, cam: [560, 820], zoom: 0.05, note: 'sepia portrait of an 1810 scientist (silhouette, top hat, finger in ear) on the wall; hero points at it; 1810 pill on "eighteen"', draw(lt, d, t) {
    K.room('yellow', 1500);
    K.rrect(410, 300, 460, 560, 18, P.wood, 7); K.rrect(445, 335, 390, 490, 8, SEPIA, 5);
    ctx.save(); ctx.beginPath(); ctx.rect(445, 335, 390, 490); ctx.clip();
    const sx = 640, sy = 640;
    K.merged([{ ell: [sx, sy + 250, 170, 120] }, { ell: [sx, sy, 92, 105] }], '#6B4A2E');
    K.rrect(sx - 70, sy - 230, 140, 150, 10, '#3E2A1A', 5); K.rrect(sx - 115, sy - 95, 230, 26, 10, '#3E2A1A', 5);
    K.merged([{ cap: [[sx + 150, sy + 260], [sx + 120, sy + 40]], w: 50 }, { cap: [[sx + 120, sy + 40], [sx + 92, sy + 10]], w: 22 }], '#6B4A2E');
    ctx.restore();
    gog({ x: 200, y: 1640, s: 0.95, view: 'front', pose: 'point', mood: 'smile', look: [1, -0.6], blink: blink(t, 3) });
    A.tag('1810', 640, 960, pop(lt, yr), BUZZ);
  } });
  cue(s0, 'whoosh', { gain: 0.35 }); cue(Wd('eighteen', 7), 'pop', { gain: 0.45 }); }

  // 9 · "He said it sounded like wagons far away.": a thought cloud with tiny wagons rattling over cobbles; hero laughs
  { const s0 = cut(8), wg = Wd('wagons', 8) - s0;
  add({ id: 'S09', at: s0, cam: [540, 760], zoom: 0.05, note: 'hero close, amused; thought cloud above: tiny wagons rattle over a cobbled hill from "wagons"', draw(lt, d, t) {
    K.room('mint', 1500);
    A.closeup(330, 1000, 200, { mood: lt < wg ? 'think' : 'happy', look: [0.6, -0.8], blink: blink(t, 4) });
    ctx.save(); ctx.translate(-70, 0);
    for (const [x, y, r] of [[470, 820, 18], [520, 760, 28]]) K.circ(x, y, r, '#FFFFFF', 6);
    K.merged([{ ell: [600, 480, 300, 190] }, { ell: [400, 470, 140, 120] }, { ell: [800, 470, 140, 120] }, { ell: [600, 340, 170, 120] }, { ell: [600, 620, 200, 100] }], '#FFFFFF');
    ctx.save(); ctx.beginPath(); ctx.ellipse(600, 480, 330, 210, 0, 0, TAU); ctx.clip();
    ctx.beginPath(); ctx.moveTo(250, 600); ctx.quadraticCurveTo(600, 520, 950, 600); ctx.lineTo(950, 760); ctx.lineTo(250, 760); ctx.closePath(); fl('#BFE3B0'); st(5);
    for (let i = 0; i < 12; i++) K.ell(300 + i * 55, 590 - Math.sin(i / 11 * Math.PI) * 38, 18, 8, '#D8D2C4', 3);
    const k = clamp((lt - wg) / 2.2);
    if (lt > wg - 0.05) for (const j of [0, 1]) { const x = lerp(250, 950, clamp(k + j * 0.4)), y = 590 - Math.sin(clamp((x - 300) / 600) * Math.PI) * 38 + Math.sin(t * 40 + j) * 3; wagon(x, y, 0.85, t); }
    ctx.restore(); ctx.restore();
  } });
  cue(s0, 'whoosh', { gain: 0.35 }); cue(Wd('wagons', 8), 'chug', { dur: 1.4, gain: 0.3 }); }

  // 10 · "What does yours sound like?": hero squints at you; "?" on "yours"
  { const s0 = cut(9), yr = Wd('yours', 9) - s0;
  add({ id: 'S10', at: s0, cam: [540, 820], zoom: 0.06, note: 'hero close, squinting at the viewer; "?" pops on "yours"', draw(lt, d, t) {
    K.room('blue', 1500);
    A.closeup(420, 720, 270, { mood: 'sus', look: [0, 0], blink: blink(t, 5), tilt: -0.08 });
    const k = pop(lt, yr); if (k) K.mark('?', 760, 560, 1.5 * k);
  } });
  cue(s0, 'whoosh', { gain: 0.3 }); cue(Wd('yours', 9), 'pop', { gain: 0.45 }); }

  // 11 · "Try it one more time.": back to the frame-0 picture (loop)
  { const s0 = cut(10);
  add({ id: 'S11', at: s0, cam: [500, 820], zoom: 0.05, note: 'frame-0 picture again: in bed, fingers in ears, rumble, shocked (loop)', draw(lt, d, t) { bedroomWall(t); wide(() => bed(t, { mood: 'shock', look: [0, -0.2] })); } });
  cue(s0, 'whoosh', { gain: 0.3 }); cue(Wd('more', 10), 'thud', { gain: 0.35 }); }

  return { shots: S, cues: CUES };
}
