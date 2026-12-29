// THERE'S A SAUSAGE BETWEEN YOUR FINGERS. Tips of your pointer fingers almost touching, look past them at the far wall:
// a little floating finger-sausage appears. Close one eye: gone. Cause: each eye sees the fingers from its own spot
// (Scientific American: two slightly different vantage points); looking far away, the near fingers no longer land on
// matching spots, so their two pictures come apart and the brain lays them on top of each other (Bach, Univ. Freiburg);
// where the two copies' fingertips overlap you see the sausage. Move the fingers farther away and it shrinks (Myers,
// Psychology, fig. 5.22). Close one eye and it disappears (finger sausage illusion sheet).
// Opening style "object" (try-in-3s): frame 0 = two huge pointer fingers, a floating sausage with a face between them.
// Loop: the last shot returns to the frame-0 picture.
import { ctx, setCtx, clamp, lerp, seg, eo, eio, eob, L, Le, Wd, TAU, rnd, T } from './core/lib.js';
import * as K from './core/kit.js';
import * as A from './core/acts.js';
const { P } = K, INK = '#141414';
const SKIN = '#FFFFFF', SAUS = '#FFD9C7', BLUE = '#7EC8F2', ORNG = '#FFB36B', BRAIN = '#FFB3C7';
const st = (w = K.LW, c = INK) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
const fl = (c) => { ctx.fillStyle = c; ctx.fill(); };
const at = (x, y, s, r, f) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s); f(); ctx.restore(); };

/** dot eyes + mouth for props. mood: happy | sad | sly | wow | angry */
function face(x, y, s, mood = 'happy', rot = 0) {
  at(x, y, s, rot, () => {
    for (const ex of [-17, 17]) {
      ctx.beginPath(); ctx.arc(ex, 0, mood === 'wow' ? 8 : 6.5, 0, TAU); fl(INK); ctx.beginPath(); ctx.arc(ex - 2, -2.5, 2.4, 0, TAU); fl('#fff');
      if (mood === 'angry') { const d = Math.sign(ex); ctx.beginPath(); ctx.moveTo(ex + 11 * d, -20); ctx.lineTo(ex - 9 * d, -11); st(4.5); }
    }
    ctx.beginPath();
    if (mood === 'sad') ctx.arc(0, 26, 10, 1.15 * Math.PI, 1.85 * Math.PI);
    else if (mood === 'wow') ctx.ellipse(0, 20, 7, 9, 0, 0, TAU);
    else if (mood === 'angry') { ctx.ellipse(0, 22, 11, 8, 0, 0, TAU); ctx.fillStyle = '#7A2B3A'; ctx.fill(); }
    else if (mood === 'sly') { ctx.moveTo(-10, 16); ctx.quadraticCurveTo(4, 24, 13, 12); }
    else ctx.arc(0, 12, 10, 0.15 * Math.PI, 0.85 * Math.PI);
    st(4.5);
    ctx.globalAlpha = 0.55; for (const bx of [-30, 30]) { ctx.beginPath(); ctx.ellipse(bx, 14, 7, 4, 0, 0, TAU); fl('#FF9FA8'); } ctx.globalAlpha = 1;
  });
}
/** one hand pointing sideways: the fist on the outer side, the pointer finger's tip at (tx, ty). dir +1 = points right */
function hand(tx, ty, dir, s = 1, fill = SKIN) {
  at(tx, ty, s, 0, () => {
    const d = dir, fx = -d * 235;
    K.merged([{ cap: [[fx - d * 360, 150], [fx - d * 80, 90]], w: 170 }, { ell: [fx - d * 40, 70, 170, 140] },
      { cap: [[fx, 0], [-d * 41, 0]], w: 82 }, { cap: [[fx + d * 10, 72], [fx + d * 110, 74]], w: 66 }, { cap: [[fx, 132], [fx + d * 85, 134]], w: 62 }], fill);
    ctx.beginPath(); ctx.moveTo(fx + d * 20, 40); ctx.lineTo(fx + d * 110, 40); st(4, '#9AA0AA');           // finger line
    ctx.beginPath(); ctx.roundRect(d > 0 ? -74 : 40, -25, 34, 30, 10); ctx.fillStyle = '#FBE3E3'; ctx.fill(); st(3.5, '#9AA0AA');   // nail
  });
}
/** the floating sausage: centre (x, y), length len, with a face */
function sausage(x, y, len = 200, s = 1, mood = 'happy', a = 1) {
  if (a <= 0 || s <= 0.01) return;
  ctx.save(); ctx.globalAlpha = a;
  at(x, y, s, 0, () => {
    K.merged([{ cap: [[-len / 2 + 41, 0], [len / 2 - 41, 0]], w: 82 }], SAUS);
    ctx.beginPath(); ctx.moveTo(-len / 2 + 34, -22); ctx.quadraticCurveTo(-len / 4, -30, -len / 2 + 70 + len * 0.1, -26); st(6, '#FFFFFF');
    face(0, 0, 0.95, mood);
  });
  ctx.restore();
}
/** the two fingertips with a gap g around cx; blur px; scale s */
function fingers(cx, cy, g, s = 1, blur = 0, fill = SKIN) {
  if (blur) ctx.filter = `blur(${blur}px)`;
  hand(cx - g / 2, cy, 1, s, fill); hand(cx + g / 2, cy, -1, s, fill);
  if (blur) ctx.filter = 'none';
}
function wall(kind = 'blue') { K.room(kind, 1700); }
let GC = null;
/** draw fn fully opaque on a side canvas (same camera), then lay it on the frame at alpha a: one clean see-through copy */
function ghost(fn, a) {
  const main = ctx, m = main.getTransform();
  if (!GC) { GC = document.createElement('canvas'); GC.width = main.canvas.width; GC.height = main.canvas.height; }
  const o = GC.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, GC.width, GC.height); o.setTransform(m);
  setCtx(o); fn(); setCtx(main);
  main.save(); main.setTransform(1, 0, 0, 1, 0, 0); main.globalAlpha = a; main.drawImage(GC, 0, 0); main.restore();
}
/** the hero's head only (no body): head centre (cx, cy), radius r */
function head(cx, cy, r, o) { ctx.save(); ctx.beginPath(); ctx.rect(-400, -400, 1880, cy + r * 1.08 + 400); ctx.clip(); A.closeup(cx, cy, r, o); ctx.restore(); }
const copies = (dx, y = 920, s = 0.95) => { const k = clamp(dx / 45, 0, 1); if (k < 1) ghost(() => fingers(540, y, 150, s), 1 - k); if (k > 0) { ghost(() => fingers(540 - dx, y, 150, s, 0, BLUE), 0.8 * k); ghost(() => fingers(540 + dx, y, 150, s, 0, ORNG), 0.62 * k); } };
/** a cartoon camera with a face (stands for one eye) */
function cam(x, y, s, rot, mood) {
  if (s <= 0.01) return;
  at(x, y, s, rot, () => {
    K.rrect(-90, -62, 180, 124, 24, '#8FA3B8', 6); K.rrect(-60, -88, 56, 30, 8, '#8FA3B8', 6);
    K.circ(32, 0, 44, '#BFE6F7', 6); K.circ(32, 0, 18, INK, 0);
    face(-44, -4, 0.55, mood);
  });
}
/** a photo card: what one eye sees. off = how far the fingers sit from the middle */
function card(x, y, w, h, off, tint, lab, s = 1, a = 1, ff = SKIN) {
  if (s <= 0.01) return;
  ctx.save(); ctx.globalAlpha = a;
  at(x, y, s, 0, () => {
    K.rrect(-w / 2, -h / 2, w, h, 26, '#FFFFFF', 7);
    ctx.save(); ctx.beginPath(); ctx.roundRect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 18); ctx.clip();
    ctx.fillStyle = tint; ctx.fillRect(-w, -h, 2 * w, 2 * h);
    fingers(off, -10, 60, 0.5, 0, ff);
    ctx.restore();
    if (lab) K.label(lab, 0, -h / 2 - 50, 64, P.ink);
  });
  ctx.restore();
}
function brain(x, y, s, mood = 'happy') {
  at(x, y, s, 0, () => {
    K.merged([{ ell: [-70, 0, 130, 110] }, { ell: [70, 0, 130, 110] }, { ell: [0, -50, 150, 90] }, { ell: [0, 50, 140, 70] }], BRAIN);
    for (const [a, b, c] of [[[-150, -20], [-100, -60], [-60, -10]], [[60, -70], [110, -30], [150, -60]], [[-40, 70], [0, 45], [40, 75]]]) { ctx.beginPath(); ctx.moveTo(...a); ctx.quadraticCurveTo(...b, ...c); st(5, '#D97A97'); }
    face(0, 0, 1.3, mood);
  });
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const pop = (lt, at, dur = 0.22) => (lt < at ? 0 : eob(seg(lt, at, at + dur)));
  const blink = (t, k = 0) => { const ph = (t + k * 1.3) % 3.1; return ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0; };
  const bob = (t, a = 14) => Math.sin(t * 4.2) * a;

  // frame-0 picture: two huge fingers, tips apart, the sausage floating between them, a burst behind it
  const hero0 = (t, k, mood) => {
    wall('yellow'); K.windowPane(700, 250, 230, 260);
    K.burst(540, 820, 2.1, 1);
    fingers(540, 860, 200, 1.6);
    sausage(540, 852 + bob(t, 10), 320, 1.7 * k, mood);
  };

  // S01 frame 0: the sausage is already there (object opening, try-in-3s)
  add({ id: 'S01', at: 0, cam: [540, 840], zoom: 0.05, note: 'frame 0: two huge fingers, sausage with a face between them',
    draw(lt, d, t) { hero0(t, 1 + 0.1 * Math.sin(clamp(lt / 0.35, 0, 1) * Math.PI), lt < Wd('SAUSAGE', 0) ? 'wow' : 'happy'); } });
  cue(0.02, 'boing', { gain: 0.55 }); cue(Wd('SAUSAGE', 0), 'pop', { gain: 0.5 });

  // S02 "Try it. Tips almost touching. Look past them." hero head behind his hands; tips slide in on "touching";
  // on "past" the fingers go blurry and the sausage pops up between them (the second surprise, about 5 s)
  { const s = cut(1), tT = Wd('touching', 1) - s, tP = Wd('past', 1) - s;
    add({ id: 'S02', at: s, cam: [540, 760], zoom: 0.05, note: 'hero head + hands; tips close on "touching"; blur + sausage on "past"',
      draw(lt, d, t) {
        wall('blue'); K.windowPane(400, 120, 280, 240);
        const far = seg(lt, tP - 0.1, tP + 0.25);
        head(540, 560, 250, { mood: far > 0.5 ? 'shock' : 'smile', look: far > 0.5 ? [0, -0.5] : [0, 0.9], blink: far > 0.5 ? 0 : blink(t, 1) });
        const g = lerp(340, 110, eio(seg(lt, 0.25, tT + 0.3)));
        fingers(540, 1060, g, 0.95, 14 * far);
        sausage(540, 1048 + bob(t, 8), 200, 0.95 * pop(lt, tP + 0.05), 'happy');
        if (far < 0.5) K.pill('ALMOST', 540, 930, 0.8 * pop(lt, tT + 0.1), P.ink);
      } });
    cue(s, 'whoosh', { gain: 0.45 }); cue(Wd('touching', 1), 'slide', { gain: 0.4, dur: 0.3 }); cue(Wd('past', 1) + 0.05, 'pop', { gain: 0.6 }); }

  // S03 "See it float? Now close one eye." the sausage floats up close; on "close" the hero shuts one eye
  { const s = cut(2), tC = Wd('close', 2) - s;
    add({ id: 'S03', at: s, cam: [540, 820], zoom: 0.06, note: 'sausage floats big; hero shuts one eye on "close"',
      draw(lt, d, t) {
        wall('mint');
        const wink = seg(lt, tC - 0.05, tC + 0.2);
        head(540, 470, 250, { mood: 'smile', noEyes: true, fx: () => {
          ctx.beginPath(); ctx.arc(470, 222, 24, 0, TAU); fl(INK); ctx.beginPath(); ctx.arc(464, 215, 7, 0, TAU); fl('#fff');
          if (wink < 0.5) { ctx.beginPath(); ctx.arc(332, 222, 24, 0, TAU); fl(INK); ctx.beginPath(); ctx.arc(326, 215, 7, 0, TAU); fl('#fff'); }
          else { ctx.beginPath(); ctx.moveTo(298, 222); ctx.quadraticCurveTo(332, 248, 366, 222); st(11); }
        } });
        fingers(540, 1010, 130, 1.05, 12);
        sausage(540, 990 - 40 * eio(seg(lt, 0, 0.8)) + bob(t, 16), 240, 1.12, wink > 0.5 ? 'wow' : 'happy');
        K.sparkles(540, 960, 1.1, seg(lt, 0, 0.9));
      } });
    cue(s, 'whoosh', { gain: 0.45 }); cue(s + 0.1, 'sparkle', { gain: 0.35, dur: 0.6 }); cue(Wd('close', 2) + 0.05, 'pop', { gain: 0.4 }); }

  // S04 "GONE! Open it... it's back." puff, empty gap, GONE! pill; on "back" it pops back
  { const s = cut(3), tG = Wd('GONE', 3) - s, tB = Wd('back', 3) - s;
    add({ id: 'S04', at: s, cam: [540, 880], zoom: 0.05, note: 'puff + empty gap on GONE; sausage pops back on "back"',
      draw(lt, d, t) {
        wall('yellow');
        const back = lt > tB;
        head(540, 470, 240, { mood: back ? 'happy' : 'shock', look: [0, 0.8], blink: 0 });
        fingers(540, 1010, 130, 1.08, 10);
        const gone = seg(lt, tG, tG + 0.16);
        if (!back) { sausage(540, 990, 240, 1.12 * (1 - gone), 'wow'); if (gone > 0) { K.burst(540, 990, 1.2, seg(lt, tG, tG + 0.45)); K.pill('GONE!', 540, 845, pop(lt, tG + 0.04), P.red); } }
        else sausage(540, 990 + bob(t, 10), 240, 1.12 * pop(lt, tB), 'happy');
      } });
    cue(s, 'whoosh', { gain: 0.4 }); cue(Wd('GONE', 3), 'zip', { gain: 0.55 }); cue(Wd('back', 3), 'boing', { gain: 0.55 }); }

  // S05 "You have two cameras. And they disagree." two little cameras over his eyes; on "disagree" they glare at each other
  { const s = cut(4), tD = Wd('disagree', 4) - s, tC = Wd('cameras', 4) - s;
    add({ id: 'S05', at: s, cam: [540, 700], zoom: 0.06, note: 'hero head, two cameras pop over his eyes; they glare on "disagree"',
      draw(lt, d, t) {
        wall('blue');
        head(540, 760, 330, { mood: lt > tD ? 'sus' : 'smile', look: [0, -0.5], blink: blink(t, 2) });
        const dis = seg(lt, tD - 0.05, tD + 0.25), p1 = pop(lt, tC - 0.12), p2 = pop(lt, tC + 0.04);
        cam(400, 735 - 20 * dis, 1.05 * p1, 0.22 * dis, dis > 0.5 ? 'angry' : 'happy');
        at(680, 735 - 20 * dis, 1, 0, () => { ctx.scale(-1, 1); cam(0, 0, 1.05 * p2, 0.22 * dis, dis > 0.5 ? 'angry' : 'happy'); });
        if (dis > 0) { ctx.beginPath(); ctx.moveTo(520, 560); ctx.lineTo(562, 600); ctx.lineTo(522, 625); ctx.lineTo(566, 668); st(10, P.red); }
      } });
    cue(s, 'whoosh', { gain: 0.45 }); cue(Wd('cameras', 4), 'pop', { gain: 0.45 }); cue(Wd('disagree', 4), 'boing', { gain: 0.45 }); }

  // S06 "Each eye sees your fingers from its own spot." two photo cards: the fingers sit in different places
  { const s = cut(5), tO = Wd('own', 5) - s;
    add({ id: 'S06', at: s, cam: [540, 820], zoom: 0.04, note: 'cards LEFT / RIGHT, fingers slide to different spots on "own"',
      draw(lt, d, t) {
        wall('mint');
        head(540, 405, 160, { mood: 'think', look: [0, 1], blink: blink(t, 3) });
        const sh = eo(seg(lt, 0.2, tO + 0.2)) * 60;
        card(300, 940, 350, 480, sh, '#EAF6FD', 'LEFT', pop(lt, 0.05), 1, BLUE);
        card(680, 940, 350, 480, -sh, '#FFF1E2', 'RIGHT', pop(lt, 0.25), 1, ORNG);
      } });
    cue(s, 'whoosh', { gain: 0.45 }); cue(s + 0.05, 'pop', { gain: 0.35 }); cue(s + 0.25, 'pop', { gain: 0.35 }); cue(Wd('own', 5), 'slide', { gain: 0.35, dur: 0.3 }); }

  // S07 "Look far away, and the two pictures slide apart." see-through blue and orange copies of the fingers slide apart
  { const s = cut(6), tS = Wd('slide', 6) - s;
    add({ id: 'S07', at: s, cam: [540, 880], zoom: 0.05, note: 'far window; blue + orange copies of the fingers slide apart on "slide"',
      draw(lt, d, t) {
        wall('blue'); K.windowPane(450, 260, 180, 200);
        K.mark('!', 540, 560, 0.7 * pop(lt, Wd('far', 6) - s));
        const dx = 140 * eio(seg(lt, tS - 0.1, tS + 0.6));
        copies(dx);
        if (dx > 40) K.pill('APART', 540, 1180, pop(lt, tS + 0.35), P.ink);
      } });
    cue(s, 'whoosh', { gain: 0.45 }); cue(Wd('slide', 6), 'slide', { gain: 0.5, dur: 0.6 }); }

  // S08 "Your brain stacks them anyway." a brain slides the orange card onto the blue one
  { const s = cut(7), tK = Wd('stacks', 7) - s;
    add({ id: 'S08', at: s, cam: [540, 860], zoom: 0.05, note: 'brain with a face stacks the two cards on "stacks"',
      draw(lt, d, t) {
        wall('yellow');
        brain(490, 440, 1.05, lt > tK + 0.3 ? 'sly' : 'happy');
        const k = eio(seg(lt, tK - 0.1, tK + 0.35));
        card(lerp(300, 490, k), 980, 350, 460, 60, '#EAF6FD', '', 1, 1, BLUE);
        card(lerp(680, 490, k), 980, 350, 460, -60, '#FFF1E2', '', 1, lerp(1, 0.6, k), ORNG);
      } });
    cue(s, 'whoosh', { gain: 0.45 }); cue(Wd('stacks', 7) + 0.25, 'plop', { gain: 0.5 }); }

  // S09 "Where the fingertips cross over? Sausage." the overlap glows, then becomes the sausage
  { const s = cut(8), tX = Wd('cross', 8) - s, tS = Wd('Sausage', 8) - s, dx = 140;
    add({ id: 'S09', at: s, cam: [540, 900], zoom: 0.07, note: 'stacked copies; overlap glows on "cross"; turns into the sausage on "Sausage"',
      draw(lt, d, t) {
        wall('mint');
        const tr = seg(lt, tS - 0.05, tS + 0.2);
        copies(dx);
        const gl = seg(lt, tX - 0.1, tX + 0.3);
        if (gl > 0 && tr < 1) { ctx.save(); ctx.globalAlpha = gl * (1 - tr); K.rrect(540 - 72, 920 - 41, 144, 82, 41, '#FFE45C', 6); ctx.restore(); K.mark('?', 540, 740, 0.8 * pop(lt, tX) * (1 - tr)); }
        if (tr > 0) { K.burst(540, 920, 1.2, seg(lt, tS, tS + 0.5)); sausage(540, 920 + bob(t, 8), 240, 1.05 * pop(lt, tS), 'happy'); }
      } });
    cue(s, 'whoosh', { gain: 0.45 }); cue(Wd('cross', 8), 'sparkle', { gain: 0.35, dur: 0.4 }); cue(Wd('Sausage', 8), 'pop', { gain: 0.6 }); }

  // S10 "Move your hands farther away. It shrinks." the hands back off and the sausage shrinks, a bit sad
  { const s = cut(9), tA = Wd('away', 9) - s, tR = Wd('shrinks', 9) - s;
    add({ id: 'S10', at: s, cam: [540, 860], zoom: 0.04, note: 'hands move away (smaller); sausage shrinks on "shrinks"',
      draw(lt, d, t) {
        wall('blue'); K.windowPane(720, 240, 200, 220);
        const k = eio(seg(lt, 0.2, tA + 0.4)), sc = lerp(1.1, 0.62, k);
        fingers(540, lerp(900, 840, k), lerp(150, 110, k), sc, 8);
        const sh = eio(seg(lt, tR - 0.1, tR + 0.4));
        sausage(540, lerp(888, 832, k) + bob(t, 6), lerp(250, 150, sh), sc, sh > 0.5 ? 'sad' : 'wow');
        if (sh > 0.3) K.pill('SMALLER', 540, 1120, pop(lt, tR + 0.1), P.ink);
      } });
    cue(s, 'whoosh', { gain: 0.45 }); cue(Wd('away', 9), 'slide', { gain: 0.4, dur: 0.4 }); cue(Wd('shrinks', 9), 'boing', { gain: 0.4 }); }

  // S11 "Did yours float? Look again." back to the frame-0 picture for the loop
  { const s = cut(10);
    add({ id: 'S11', at: s, cam: [540, 840], zoom: 0.05, note: 'frame-0 picture again (loop)',
      draw(lt, d, t) { hero0(t, 1, lt < Wd('Look', 10) - s ? 'sly' : 'wow'); } });
    cue(s, 'whoosh', { gain: 0.4 }); cue(Wd('float', 10), 'pop', { gain: 0.4 }); }

  return { shots: S, cues: CUES };
}
