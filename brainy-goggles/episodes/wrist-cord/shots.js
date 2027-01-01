// ARE YOU MISSING THIS WRIST MUSCLE? The palmaris longus test: thumb to pinky, bend the wrist, a cord stands up in the
// middle of the wrist, or it doesn't. Traditionally about 15% of people lack it (Dimitriou 2015; meta-analyses 15.6-20%,
// Boltuch 2020), sometimes on one side only (Cetin 2013); grip strength is not affected (Cetin 2013, Dimitriou 2015);
// surgeons use it as a tendon graft, e.g. Tommy John surgery (Johns Hopkins). Opening style "object": frame 0 = a huge
// forearm, thumb on pinky, the cord already standing up with a wow face. Rewatch reason: try-twice (the other wrist).
import { ctx, clamp, lerp, seg, eo, eio, eob, L, Le, Wd, TAU } from './core/lib.js';
import * as K from './core/kit.js';
import * as A from './core/acts.js';
import { gog } from './core/gog.js';
const { P } = K, INK = '#141414';
const SKIN = '#FFD3B6', SKIND = '#EFAE8E', CORD = '#FFE7D8', GLOVE = '#7EC3F0', BALL = '#F59AB0', BOX = '#E3B47E', BOXD = '#C8955E';
const OK = '#3FB66B', NO = '#E8433A', YEL = '#FFD43B';
const st = (w = K.LW, c = INK) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
const fl = (c) => { ctx.fillStyle = c; ctx.fill(); };
const at = (x, y, s, r, f) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s); f(); ctx.restore(); };

/** dot eyes + mouth for props. mood: happy | wow | sad | sly | laugh | flat */
function face(x, y, s, mood = 'happy', look = [0, 0]) {
  at(x, y, s, 0, () => {
    for (const ex of [-26, 26]) {
      if (mood === 'laugh') { ctx.beginPath(); ctx.arc(ex, 4, 11, Math.PI * 1.1, Math.PI * 1.9); st(6); continue; }
      ctx.beginPath(); ctx.arc(ex + look[0] * 4, look[1] * 4, mood === 'wow' ? 11 : 9, 0, TAU); fl(INK);
      ctx.beginPath(); ctx.arc(ex + look[0] * 4 - 3, look[1] * 4 - 3, 3.2, 0, TAU); fl('#fff');
      if (mood === 'sly') { ctx.beginPath(); ctx.moveTo(ex - 14, -18 + (ex < 0 ? -4 : 4)); ctx.lineTo(ex + 14, -18 + (ex < 0 ? 4 : -4)); st(5); }
    }
    for (const ex of [-42, 42]) { ctx.beginPath(); ctx.ellipse(ex, 22, 11, 7, 0, 0, TAU); fl('rgba(255,120,140,0.55)'); }
    ctx.beginPath();
    if (mood === 'sad') { ctx.arc(0, 34, 13, 1.15 * Math.PI, 1.85 * Math.PI); st(6); }
    else if (mood === 'wow') { ctx.ellipse(0, 26, 9, 12, 0, 0, TAU); fl(INK); }
    else if (mood === 'laugh') { ctx.moveTo(-22, 14); ctx.quadraticCurveTo(0, 50, 22, 14); ctx.closePath(); fl('#7A2A2E'); st(5); }
    else if (mood === 'sly') { ctx.moveTo(-20, 18); ctx.quadraticCurveTo(6, 34, 24, 12); st(6); }
    else if (mood === 'flat') { ctx.moveTo(-16, 24); ctx.lineTo(16, 24); st(6); }
    else { ctx.arc(0, 14, 15, 0.15 * Math.PI, 0.85 * Math.PI); st(6); }
  });
}
/** an outlined tube along a path (fingers, thumb, cord) */
function tube(pts, w, fill, lw = K.LW) {
  const path = () => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); if (pts.length === 3) ctx.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); else ctx.lineTo(pts[1][0], pts[1][1]); };
  path(); st(w + lw * 2, INK); path(); st(w, fill);
}
/** the cord (tendon) on the wrist, from y0 to y1 at x 0; p 0..1 how far it stands up */
function cord(p, y0 = 40, y1 = 330, o = {}) {
  if (p <= 0) return;
  const w = 30 + 36 * p;
  ctx.save(); ctx.globalAlpha = Math.min(1, p * 1.6);
  ctx.beginPath(); ctx.moveTo(w * 0.7, y0 + 10); ctx.lineTo(w * 0.9, y1); st(10 * p, SKIND);   // its shadow on the skin
  tube([[0, y0], [0, y1]], w, CORD, 5);
  ctx.beginPath(); ctx.moveTo(-w * 0.18, y0 + 14); ctx.lineTo(-w * 0.18, y1 - 14); st(6 * p, '#FFFFFF');
  ctx.restore();
  if (o.mood && p > 0.6) face(0, (y0 + y1) / 2 - 10, o.fs || 0.5, o.mood, o.look);
}
/** the empty place where the cord would be (dashed), k 0..1 */
function slot(k, y0 = 40, y1 = 330) {
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = k; ctx.setLineDash([16, 14]);
  ctx.beginPath(); ctx.roundRect(-26, y0, 52, y1 - y0, 26); st(6, '#8A5A44'); ctx.restore();
}
/** a forearm + hand, palm toward us, wrist centre at (x, y). pose: 'touch' (thumb on pinky) | 'open' | 'grip'.
 *  bend 0..1 tips the hand toward us. cord 0..1 (the tendon stands up), cordMood, slot 0..1 (dashed empty place). */
function arm(x, y, s = 1, r = 0, o = {}) {
  const { pose = 'touch', bend = 1, cord: cp = 0, cordMood = null, cordLook, slot: sk = 0, flip = false, glow = 0, fs = 0.5, cut = 0, sleeve = '#7FB3E8' } = o;
  at(x, y, s, r, () => {
    if (glow > 0) { ctx.save(); ctx.globalAlpha = 0.55 * glow; K.ell(0, -40, 330, 480, '#FFF6B8', 0); ctx.restore(); }
    ctx.save(); if (flip) ctx.scale(-1, 1);
    // forearm (ends in a shirt sleeve when cut)
    if (cut) { ctx.save(); ctx.beginPath(); ctx.rect(-400, -900, 800, cut + 880); ctx.clip(); }
    ctx.beginPath(); ctx.moveTo(-122, 0); ctx.lineTo(-178, 1500); ctx.lineTo(178, 1500); ctx.lineTo(122, 0); ctx.closePath(); fl(SKIN); st();
    if (cut) { ctx.restore(); if (sleeve) K.rrect(-175, cut - 150, 350, 170, 46, sleeve, K.LW); }
    // the hand (squashed toward the wrist when bent)
    ctx.save(); ctx.scale(1, 1 - 0.16 * bend);
    if (pose === 'grip') {
      K.circ(0, -250, 150, BALL, K.LW);
      ctx.beginPath(); ctx.roundRect(-150, -200, 300, 230, 90); fl(SKIN); st();
      for (let i = 0; i < 4; i++) tube([[-128, -330 + i * 52], [0, -350 + i * 52], [128, -330 + i * 52]], 44, SKIN);
      tube([[-150, -90], [-175, -230], [-60, -280]], 58, SKIN);
    } else {
      const fingers = pose === 'open' ? [[-98, 205, -0.08], [-33, 228, -0.02], [33, 214, 0.04], [98, 170, 0.12]] : [[-98, 205, -0.06], [-33, 228, 0], [33, 214, 0.05]];
      for (const [fx, len, a] of fingers) tube([[fx, -280], [fx + Math.sin(a) * len, -300 - Math.cos(a) * len]], 56, SKIN);
      ctx.beginPath(); ctx.roundRect(-152, -330, 304, 370, 96); fl(SKIN); st();
      ctx.beginPath(); ctx.moveTo(-70, -150); ctx.quadraticCurveTo(0, -110, 80, -190); st(4, SKIND);   // a palm line
      if (pose === 'touch') {
        tube([[104, -290], [100, -360], [50, -352]], 54, SKIN);                  // pinky bends in
        tube([[-150, -70], [-140, -280], [30, -345]], 64, SKIN);                // thumb crosses to meet it
      } else tube([[-150, -70], [-215, -200], [-235, -300]], 62, SKIN);
    }
    ctx.restore();
    // wrist creases
    ctx.beginPath(); ctx.moveTo(-96, 52); ctx.quadraticCurveTo(0, 70, 96, 52); st(4, SKIND);
    ctx.beginPath(); ctx.moveTo(-84, 84); ctx.quadraticCurveTo(0, 100, 84, 84); st(4, SKIND);
    slot(sk);
    ctx.restore();
    cord(cp, 40, 330, { mood: cordMood, look: cordLook, fs });
  });
}
/** a baseball with a face */
function baseball(x, y, s, mood = 'happy', look) {
  if (s <= 0) return;
  at(x, y, s, 0, () => {
    K.circ(0, 0, 110, '#FFFFFF', 7);
    ctx.beginPath(); ctx.arc(-150, 0, 92, -0.75, 0.75); st(5, NO);
    ctx.beginPath(); ctx.arc(150, 0, 92, Math.PI - 0.75, Math.PI + 0.75); st(5, NO);
    face(0, 6, 0.95, mood, look);
  });
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const pop = (lt, at, dur = 0.22) => (lt < at ? 0 : eob(seg(lt, at, at + dur)));
  const blink = (t, k = 0) => { const ph = (t + k * 1.3) % 3.1; return ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0; };
  const wob = (t, a = 0.03, f = 2.2) => a * Math.sin(t * f);

  // frame 0 and the loop: a huge forearm, thumb on pinky, the cord already standing up with a wow face
  const opening = (lt, t) => {
    A.bg('#FFF1E4', '#FFD9C2');
    A.rays(540, 980, 'rgba(255,255,255,0.35)', 14, t);
    arm(540, 880, 1.32, wob(t, 0.025), { pose: 'touch', bend: 1, cord: 1, cordMood: 'wow', cordLook: [0, -0.5], fs: 0.95 });
    K.sparkles(700, 1060, 0.9, 0.5 + 0.5 * Math.sin(t * 6));
  };

  // 1 · "Thumb to pinky. Bend your wrist."  (S01) then "See a cord?" close on the cord (S01b)
  const see = Wd('See', 0) - 0.06;
  add({ id: 'S01', at: 0, cam: [540, 860], zoom: 0.05, note: 'frame 0: huge forearm, thumb on pinky, cord up with a wow face; burst where thumb meets pinky on "pinky"; bend arc on "Bend"', draw(lt, d, t) {
    opening(lt, t);
    const p0 = Wd('pinky', 0) - 0.05; if (lt > p0 && lt < p0 + 0.6) K.burst(580, 350, 0.6, seg(lt, p0, p0 + 0.5));
    const bd = pop(lt, Wd('Bend', 0)); if (bd) K.arc(540, 560, 360, -2.6, -2.6 + 1.3 * bd, 7);
  } });
  cue(0.02, 'boing', { gain: 0.35 }); cue(Wd('pinky', 0) - 0.02, 'pop', { gain: 0.5 }); cue(Wd('Bend', 0), 'slide', { dur: 0.4, gain: 0.35 });

  add({ id: 'S01b', at: see, cam: [540, 760], zoom: 0.07, note: 'close on the wrist: the cord smiles, goes wow, CORD? tag on "cord"', draw(lt, d, t) {
    A.bg('#FFEBDD', '#FFD2B8');
    const c = Wd('cord', 0) - see;
    arm(540, 420, 2.3, 0.02 * Math.sin(lt * 30) * Math.exp(-3 * Math.max(0, lt - c)), { pose: 'touch', bend: 1, cord: 1, cordMood: lt < c ? 'happy' : 'wow', cordLook: [0, -0.6], fs: 0.8 });
    A.tag('CORD?', 540, 360, pop(lt, c), YEL);
  } });
  cue(see, 'whoosh', { gain: 0.45 }); cue(Wd('cord', 0), 'boing', { gain: 0.5 });

  // 2 · "No cord? You might be missing a muscle."  an arm with a flat wrist; the hero peeks in shocked on "missing"
  { const s0 = cut(1), ms = Wd('missing', 1) - s0;
  add({ id: 'S02', at: s0, cam: [540, 800], zoom: 0.06, note: 'a different arm: flat wrist, dashed empty place + "?" on "cord"; on "missing" the hero peeks in shocked, MISSING? tag', draw(lt, d, t) {
    A.bg('#E8F1FF', '#C8DBF6');
    const hx = lt < ms ? 540 : lerp(540, 430, eo(seg(lt, ms, ms + 0.3)));
    arm(hx, 620, 1.6, wob(t, 0.02), { pose: 'touch', bend: 1, cord: 0, slot: eo(seg(lt, 0.15, 0.5)) });
    const q = pop(lt, Wd('cord', 1) - s0 - 0.05); if (q) K.mark('?', hx + 160, 820, q);
    if (lt >= ms - 0.05) {
      const k = eob(seg(lt, ms - 0.05, ms + 0.3));
      A.closeup(lerp(1050, 760, k), 1030, 160, { mood: 'shock', look: [-1, -0.2], blink: blink(t, 2) });
      A.tag('MISSING?', 470, 360, pop(lt, ms + 0.05), '#FFFFFF');
    }
  } });
  cue(s0, 'whoosh', { gain: 0.45 }); cue(Wd('cord', 1), 'pop', { gain: 0.45 }); cue(Wd('missing', 1) - 0.05, 'boing', { gain: 0.5 }); }

  // 3 · "About one in six people are."  six wrists pop in; five cords wave, one is empty; 1 IN 6 on "six"
  { const s0 = cut(2), sx = Wd('six', 2) - s0;
  add({ id: 'S03', at: s0, cam: [540, 760], zoom: 0.05, note: 'six arms in two rows pop in one by one; the last (bottom right) has no cord and glows with a "?"; 1 IN 6 tag on "six"', draw(lt, d, t) {
    A.bg('#EAFBF1', '#C6EDD6');
    const pos = [[275, 580], [490, 580], [705, 580], [275, 1060], [490, 1060], [705, 1060]];
    pos.forEach(([x, y], i) => {
      const k = pop(lt, 0.05 + i * 0.1); if (!k) return;
      const miss = i === 5;
      arm(x, y, 0.58 * k, wob(t + i, 0.04, 3), { pose: 'touch', bend: 1, cord: miss ? 0 : 1, cordMood: miss ? null : 'happy', fs: 1.0, slot: miss ? 1 : 0, glow: miss && lt > sx ? 1 : 0, cut: i < 3 ? 520 : 0, sleeve: null });
      if (miss && lt > sx) K.mark('?', x + 100, y - 200, pop(lt, sx) * 0.6);
    });
    const k = pop(lt, sx); if (k) A.tag('1 IN 6', 490, 820, k, YEL);
  } });
  cue(s0, 'whoosh', { gain: 0.45 }); for (let i = 0; i < 6; i++) cue(s0 + 0.05 + i * 0.1, 'pop', { gain: 0.25 }); cue(Wd('six', 2), 'bell', { gain: 0.35 }); }

  // 4 · "Now check your other wrist."  two arms side by side, the left one has the cord; the right one lights up on "other"
  { const s0 = cut(3), ot = Wd('other', 3) - s0;
  add({ id: 'S04', at: s0, cam: [540, 800], zoom: 0.05, note: 'two arms side by side (left has the cord, happy face); the hero between them looks left, then right as the right arm glows on "other"', draw(lt, d, t) {
    A.bg('#FFF6D8', '#FBE3A6');
    const g = eo(seg(lt, ot, ot + 0.35));
    arm(320, 740, 0.88, -0.06, { pose: 'touch', bend: 1, cord: 1, cordMood: 'happy', fs: 0.75 });
    arm(760, 740, 0.88, 0.06, { pose: 'touch', bend: 1, flip: true, cord: 0, glow: g });
    if (g > 0) K.mark('?', 760, 380, pop(lt, ot) * 0.8);
    A.closeup(540, 1110, 120, { mood: lt < ot ? 'smile' : 'sus', look: lt < ot ? [-1, -0.3] : [1, -0.3], blink: blink(t, 3), tilt: lt < ot ? -0.08 : 0.1 });
  } });
  cue(s0, 'whoosh', { gain: 0.45 }); cue(Wd('other', 3), 'pop', { gain: 0.45 }); }

  // 5 · "It can be DIFFERENT!"  the right wrist: no cord. YES / NO tags, the hero shocked
  { const s0 = cut(4), df = Wd('DIFFERENT', 4) - s0;
  add({ id: 'S05', at: s0, cam: [540, 760], zoom: 0.06, note: 'closer: left cord laughs (YES), right wrist is empty (NO) with a dashed place; the hero pops up shocked on "DIFFERENT"', draw(lt, d, t) {
    A.bg('#FFE9EC', '#FBC9D1');
    A.rays(540, 900, 'rgba(255,255,255,0.35)', 14, t);
    arm(320, 700, 0.95, -0.05 + wob(t, 0.03, 5), { pose: 'touch', bend: 1, cord: 1, cordMood: 'laugh', fs: 0.8 });
    arm(760, 700, 0.95, 0.05, { pose: 'touch', bend: 1, flip: true, cord: 0, slot: 1 });
    A.tag('YES', 320, 360, pop(lt, 0.05), OK, '#fff'); A.tag('NO', 760, 360, pop(lt, df - 0.1), NO, '#fff');
    const k = eob(seg(lt, df - 0.1, df + 0.25));
    A.closeup(540, lerp(1500, 1100, k), 135, { mood: 'shock', look: [1, -0.4], blink: 0 });
  } });
  cue(s0, 'whoosh', { gain: 0.45 }); cue(Wd('DIFFERENT', 4) - 0.08, 'boing', { gain: 0.55 }); }

  // 6 · "And you'd never notice. Your grip works fine without it."  the hero shrugs; then a hand squeezes a ball: GRIP OK
  { const s0 = cut(5), gp = Wd('Your', 5) - s0 - 0.06;
  add({ id: 'S06', at: s0, cam: [540, 820], zoom: 0.05, note: 'hero shrugs, "?" on "notice"; on "Your grip" cut to an arm with no cord squeezing a squishy ball, GRIP OK on "fine"', draw(lt, d, t) {
    if (lt < gp) {
      K.room('mint', 1300);
      gog({ x: 540, y: 1820, s: 1.55, view: 'front', pose: 'shrug', mood: lt < Wd('never', 5) - s0 ? 'calm' : 'smile', blink: blink(t, 4), bob: 6 * Math.abs(Math.sin(lt * 4)) });
      K.mark('?', 800, 420, pop(lt, Wd('notice', 5) - s0) * 0.8);
    } else {
      const u = lt - gp, sq = 0.5 + 0.5 * Math.sin(u * 7);
      A.bg('#EDEBFF', '#D2CDF7');
      arm(540, 900, 1.45, 0, { pose: 'grip', bend: 0.2 + 0.2 * sq, cord: 0, slot: 0.7 });
      A.tag('GRIP OK', 540, 360, pop(lt, Wd('fine', 5) - s0 - 0.05), OK, '#fff');
    }
  } });
  cue(s0, 'whoosh', { gain: 0.45 }); cue(Wd('notice', 5), 'pop', { gain: 0.4 }); cue(s0 + gp, 'whoosh', { gain: 0.4 }); cue(Wd('fine', 5), 'bell', { gain: 0.35 }); }

  // 7 · "So hand doctors borrow it. A spare part!"  a blue glove lifts the happy cord into a SPARE PART box
  { const s0 = cut(6), br = Wd('borrow', 6) - s0, sp = Wd('spare', 6) - s0;
  add({ id: 'S07', at: s0, cam: [540, 820], zoom: 0.05, note: 'the cord character waves on a wrist; a blue glove comes in on "doctors", lifts it on "borrow", drops it in a box; SPARE PART tag on "spare"', draw(lt, d, t) {
    A.bg('#E6F6FF', '#BFE3F7');
    const lift = eio(seg(lt, br, sp - 0.05));
    arm(340, 900, 1.2, -0.08, { pose: 'open', bend: 0, cord: 0, slot: lift });
    const bx = 690, by = 1130;
    ctx.beginPath(); ctx.moveTo(bx - 150, by - 150); ctx.lineTo(bx + 150, by - 150); ctx.lineTo(bx + 150, by + 80); ctx.lineTo(bx - 150, by + 80); ctx.closePath(); fl(BOXD); st();
    const cx = lerp(345, bx, lift), cy0 = lerp(860, by - 220, lift) - 180 * Math.sin(lift * Math.PI);
    at(cx, cy0, 1, lerp(-0.08, 0.1, lift) + wob(t, 0.06, 6) * (lift < 0.05 ? 1 : 0), () => { tube([[0, 0], [0, 240]], 60, CORD, 6); face(0, 90, 0.75, lift > 0.2 && lift < 0.95 ? 'wow' : 'happy'); });
    ctx.beginPath(); ctx.moveTo(bx - 190, by - 70); ctx.lineTo(bx - 150, by + 100); ctx.lineTo(bx + 150, by + 100); ctx.lineTo(bx + 190, by - 70); ctx.closePath(); fl(BOX); st();
    const gin = eo(seg(lt, Wd('doctors', 6) - s0 - 0.2, br));
    if (gin > 0) { const gx = lerp(1250, cx + 60, gin), gy = lerp(150, cy0 - 20, gin);
      at(gx, gy, 1, 0, () => { tube([[40, -30], [420, -260]], 120, GLOVE); for (const a of [0.9, 1.3, 1.75]) tube([[0, 0], [-95 * Math.cos(a - 0.5), 95 * Math.sin(a - 0.5)]], 38, GLOVE); }); }
    A.tag('SPARE PART', 520, 360, pop(lt, sp - 0.05), YEL);
    if (lt > sp) K.sparkles(bx, by - 260, 1, seg(lt, sp, sp + 0.8));
  } });
  cue(s0, 'whoosh', { gain: 0.45 }); cue(Wd('borrow', 6), 'zip', { gain: 0.4 }); cue(Wd('spare', 6) - 0.05, 'plop', { gain: 0.5 }); cue(Wd('part', 6), 'sparkle', { dur: 0.7, gain: 0.35 }); }

  // 8 · "Some baseball pitchers get it in their elbow."  a pitcher's bent arm holds a baseball; the cord lands at the elbow
  { const s0 = cut(7), bb = Wd('baseball', 7) - s0, el = Wd('elbow', 7) - s0;
  add({ id: 'S08', at: s0, cam: [540, 820], zoom: 0.06, note: 'side view of a bent throwing arm; a baseball with a face pops into the hand on "baseball"; the cord glows into place at the elbow on "elbow", sparkles', draw(lt, d, t) {
    A.bg('#EAF7E6', '#C9E9BE');
    ctx.beginPath(); ctx.arc(540, 1750, 820, Math.PI, TAU); fl('#9FD48A'); st();
    tube([[120, 1350], [260, 1130], [420, 960]], 170, SKIN);
    tube([[420, 960], [510, 720], [570, 520]], 150, SKIN);
    K.circ(580, 490, 100, SKIN);
    baseball(650, 430, pop(lt, bb) * 1.25, lt < el ? 'happy' : 'laugh', [-0.5, 0.4]);
    const k = eo(seg(lt, el - 0.1, el + 0.3));
    if (k > 0) { ctx.save(); ctx.globalAlpha = 0.6 * k; K.circ(420, 960, 160 * k, '#FFF6B8', 0); ctx.restore();
      at(420, 960, 1, 0.75, () => { tube([[0, -110 * k], [0, 110 * k]], 46, CORD, 5); if (k > 0.8) face(0, 0, 0.55, 'happy'); }); K.sparkles(420, 800, 1, seg(lt, el, el + 0.8)); }
    A.tag('ELBOW', 620, 1060, pop(lt, el), YEL);
  } });
  cue(s0, 'whoosh', { gain: 0.45 }); cue(Wd('baseball', 7), 'pop', { gain: 0.5 }); cue(Wd('elbow', 7), 'sparkle', { dur: 0.7, gain: 0.4 }); }

  // 9 · "Got one? Two? Zero?" two wrists count along (1, 2, 0); "Check again." loops to the frame-0 picture
  { const s0 = cut(8), o1 = Wd('one', 8) - s0, o2 = Wd('Two', 8) - s0, o0 = Wd('Zero', 8) - s0, ck = Wd('Check', 8) - 0.06;
  add({ id: 'S09', at: s0, cam: [540, 820], zoom: 0.04, note: 'two wrists side by side: 1 (left cord), 2 (both), 0 (none) on the words, a number tag each time', draw(lt, d, t) {
    A.bg('#FFF1E4', '#FFD9C2');
    const n = lt < o2 - 0.04 ? 1 : lt < o0 - 0.04 ? 2 : 0;
    arm(320, 740, 0.88, -0.06, { pose: 'touch', bend: 1, cord: n >= 1 ? 1 : 0, cordMood: 'happy', fs: 0.75, slot: n === 0 ? 1 : 0 });
    arm(760, 740, 0.88, 0.06, { pose: 'touch', bend: 1, flip: true, cord: n === 2 ? 1 : 0, cordMood: 'happy', fs: 0.75, slot: n === 2 ? 0 : 1 });
    const mk = n === 1 ? o1 : n === 2 ? o2 : o0;
    A.tag(String(n), 540, 380, pop(lt, mk - 0.04) * 1.3, YEL);
  } });
  cue(s0, 'whoosh', { gain: 0.45 }); cue(Wd('one', 8), 'pop', { gain: 0.45 }); cue(Wd('Two', 8), 'pop', { gain: 0.45 }); cue(Wd('Zero', 8), 'boing', { gain: 0.45 });
  add({ id: 'S10', at: ck, cam: [540, 860], zoom: 0.0, note: 'loop: back to the frame-0 forearm with the cord up, on "Check again"', draw(lt, d, t) { opening(lt, t); } });
  cue(ck, 'whoosh', { gain: 0.4 }); }

  return { shots: S, cues: CUES };
}
