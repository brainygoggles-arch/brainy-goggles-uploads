// WHY DO YOU FEEL TWO NOSES? Cross your middle finger over your pointer and rub your nose tip with both tips: most people
// feel two noses (Scientific American; Gustavus). Uncross: one (Hanover ISLE: uncrossed you feel one pen). The two sides
// that now touch the nose normally face away from each other, so usually they are touched by two different objects
// (Hanover ISLE); when both are touched at once the brain reads it as two things, "I must have two noses" (Scientific
// American); the brain assumes the usual finger position (Illusions Index). Stronger with eyes closed (Illusions Index);
// a pen works too (Popular Science).
// Opening style "object" (try-in-3s): frame 0 = a huge crossed hand rising from the bottom, two noses with faces in its V.
// Loop: the last shot returns to the frame-0 picture.
import { ctx, clamp, lerp, seg, eo, eio, eob, L, Le, Wd, TAU, rnd } from './core/lib.js';
import * as K from './core/kit.js';
import * as A from './core/acts.js';
const { P } = K, INK = '#141414';
const SKIN = '#FFFFFF', NOSE = '#FFB9A6', GLOW = '#FFE45C', BRAIN = '#FFB3C7';
const st = (w = K.LW, c = INK) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
const fl = (c) => { ctx.fillStyle = c; ctx.fill(); };
const at = (x, y, s, r, f) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s); f(); ctx.restore(); };

/** dot eyes (+ optional mouth) for props. mood: happy | sad | sly | wow | sus */
function eyes(x, y, s, mood = 'happy', look = [0, 0], mouth = true) {
  at(x, y, s, 0, () => {
    for (const ex of [-17, 17]) {
      ctx.beginPath(); ctx.arc(ex + look[0] * 5, look[1] * 4, mood === 'wow' ? 8.5 : 6.5, 0, TAU); fl(INK);
      ctx.beginPath(); ctx.arc(ex - 2 + look[0] * 5, -2.5 + look[1] * 4, 2.4, 0, TAU); fl('#fff');
      if (mood === 'sus') { ctx.beginPath(); ctx.moveTo(ex - 11, -11); ctx.lineTo(ex + 11, -9 + (ex < 0 ? -3 : 3)); st(4.5); }
    }
    if (mouth) {
      ctx.beginPath();
      if (mood === 'sad') ctx.arc(0, 26, 10, 1.15 * Math.PI, 1.85 * Math.PI);
      else if (mood === 'wow') ctx.ellipse(0, 20, 7, 9, 0, 0, TAU);
      else if (mood === 'sly' || mood === 'sus') { ctx.moveTo(-10, 16); ctx.quadraticCurveTo(4, 24, 13, 12); }
      else ctx.arc(0, 12, 10, 0.15 * Math.PI, 0.85 * Math.PI);
      st(4.5);
    }
    ctx.globalAlpha = 0.55; for (const bx of [-30, 30]) { ctx.beginPath(); ctx.ellipse(bx, 14, 7, 4, 0, 0, TAU); fl('#FF9FA8'); } ctx.globalAlpha = 1;
  });
}
/** a cute nose prop (front view): bridge + round tip + two nostrils, eyes on the bridge */
function noseProp(x, y, s = 1, mood = 'happy', rot = 0, look = [0, 0]) {
  if (s <= 0.01) return;
  at(x, y, s, rot, () => {
    K.merged([{ cap: [[0, -95], [0, 10]], w: 92 }, { ell: [0, 30, 92, 70] }, { ell: [-62, 52, 40, 32] }, { ell: [62, 52, 40, 32] }], NOSE);
    ctx.beginPath(); ctx.ellipse(-22, 0, 16, 9, -0.6, 0, TAU); fl('rgba(255,255,255,0.75)');
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * 30, 74, 15, 10, sx * 0.35, 0, TAU); fl('#7A3A3A'); }
    eyes(0, -50, 1.1, mood, look, false);
  });
}
/** points along a finger: quadratic from base b through control c to tip e */
const qpt = (b, c, e, u) => [(1 - u) * (1 - u) * b[0] + 2 * (1 - u) * u * c[0] + u * u * e[0], (1 - u) * (1 - u) * b[1] + 2 * (1 - u) * u * c[1] + u * u * e[1]];
function fingerGeo(base, tip, bend) { const c = [(base[0] + tip[0]) / 2 + bend, (base[1] + tip[1]) / 2]; return { b: base, c, e: tip }; }
function tube(g, w) {
  ctx.beginPath(); ctx.moveTo(...g.b); ctx.quadraticCurveTo(...g.c, ...g.e); st(w + 2 * K.LW, INK);
  ctx.beginPath(); ctx.moveTo(...g.b); ctx.quadraticCurveTo(...g.c, ...g.e); st(w, SKIN);
}
/** one side of the finger near the tip: side +1 = the finger's own right side (screen right when it points up) */
function sideOf(g, w, side, u0 = 0.74) {
  const pts = [];
  for (let i = 0; i <= 14; i++) {
    const u = lerp(u0, 0.97, i / 14), p = qpt(g.b, g.c, g.e, u), q = qpt(g.b, g.c, g.e, Math.min(1, u + 0.01));
    const dx = q[0] - p[0], dy = q[1] - p[1], n = Math.hypot(dx, dy) || 1;
    pts.push([p[0] + (-dy / n) * side * (w / 2 - 2), p[1] + (dx / n) * side * (w / 2 - 2)]);
  }
  return pts;
}
function nail(g) {
  const p = qpt(g.b, g.c, g.e, 0.9), q = qpt(g.b, g.c, g.e, 0.99), a = Math.atan2(q[1] - p[1], q[0] - p[0]);
  ctx.beginPath(); ctx.ellipse(p[0], p[1], 22, 17, a, 0, TAU); fl('#FBE3E3'); st(3.5, '#9AA0AA');
}
/** a hand seen from the back, pointer + middle finger up, the V of the tips at (x, y). k 0..1 = uncrossed .. crossed.
 *  o.glow 0..1: the two "stranger" sides light up; o.faces: little faces on those sides; o.fmood, o.lookP, o.lookM */
function hand(x, y, s = 1, k = 0, o = {}) {
  if (s <= 0.01) return;
  const W = 74, kk = eio(clamp(k, 0, 1));
  at(x, y, s, o.rot || 0, () => {
    const pT = [lerp(-46, 56, kk), lerp(18, 4, kk)], mT = [lerp(46, -56, kk), lerp(-14, -4, kk)];
    const gp = fingerGeo([-44, 330], pT, lerp(-8, -10, kk)), gm = fingerGeo([42, 330], mT, lerp(8, 30, kk));
    // the fingers, then the fist and wrist over their roots (ring + pinky curled), the middle finger crossing over the pointer
    tube(gp, W); nail(gp);
    tube(gm, W); nail(gm);
    K.merged([{ cap: [[0, 470], [0, 1100]], w: 240 }, { ell: [10, 430, 175, 125] }, { ell: [118, 338, 60, 50] }], SKIN);
    ctx.beginPath(); ctx.moveTo(86, 318); ctx.quadraticCurveTo(118, 300, 152, 318); st(4, '#9AA0AA');
    ctx.beginPath(); ctx.moveTo(-90, 340); ctx.quadraticCurveTo(-40, 322, 10, 330); st(4, '#9AA0AA');
    // the thumb folds over the front of the fist
    K.merged([{ cap: [[-105, 448], [25, 405]], w: 76 }], SKIN);
    const gl = o.glow || 0;
    if (gl > 0) {
      ctx.save(); ctx.globalAlpha = gl;
      for (const [g, sd] of [[gp, -1], [gm, 1]]) { const pts = sideOf(g, W, sd); K.line(pts, 20, GLOW); K.line(pts, 6, '#F2B705'); }
      ctx.restore();
    }
    if (o.faces > 0) {
      // little faces next to the glowing sides; each looks the way its side faces
      for (const [g, sd, lk] of [[gp, -1, o.lookP ?? -1], [gm, 1, o.lookM ?? 1]]) {
        const pts = sideOf(g, W, sd), p = pts[5];
        const dir = Math.sign(p[0] - qpt(g.b, g.c, g.e, 0.7)[0]) || sd;
        const fx = p[0] + dir * 52, fy = p[1] + 40;
        ctx.save(); ctx.translate(fx, fy); ctx.scale(o.faces, o.faces);
        ctx.beginPath(); ctx.arc(0, 0, 44, 0, TAU); fl(GLOW); st(5);
        eyes(0, -4, 0.66, o.fmood || 'happy', [lk, 0], true);
        ctx.restore();
      }
    }
  });
}
/** the hero's head only (no body): head centre (cx, cy), radius r */
function head(cx, cy, r, o) { ctx.save(); ctx.beginPath(); ctx.rect(-400, -400, 1880, cy + r * 1.08 + 400); ctx.clip(); A.closeup(cx, cy, r, o); ctx.restore(); }
/** head-space nose (head centre 386,221 r 155) with nostrils, shifted dx */
function heroNose(dx = 0, k = 1.25) { ctx.save(); ctx.translate(dx, 0); A.nose(k, NOSE); for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(401 + sx * 12 * k, 276 + 6 * k, 6 * k, 4.5 * k, sx * 0.4, 0, TAU); fl('#7A3A3A'); } ctx.restore(); }
/** screen position of the hero's nose for head(cx, cy, r) */
const noseAt = (cx, cy, r, dx = 0) => [cx + (401 + dx - 386) * r / 155, cy + (276 - 221) * r / 155];
function shut(w = 24) { for (const ex of [332, 470]) { ctx.beginPath(); ctx.moveTo(ex - w, 222); ctx.quadraticCurveTo(ex, 246, ex + w, 222); st(11); } }
function brain(x, y, s, mood = 'happy', look = [0, 0]) {
  at(x, y, s, 0, () => {
    K.merged([{ ell: [-70, 0, 130, 110] }, { ell: [70, 0, 130, 110] }, { ell: [0, -50, 150, 90] }, { ell: [0, 50, 140, 70] }], BRAIN);
    for (const [a, b, c] of [[[-150, -20], [-100, -60], [-60, -10]], [[60, -70], [110, -30], [150, -60]], [[-40, 70], [0, 45], [40, 75]]]) { ctx.beginPath(); ctx.moveTo(...a); ctx.quadraticCurveTo(...b, ...c); st(5, '#D97A97'); }
    eyes(0, 0, 1.3, mood, look);
  });
}
/** a pencil with a face, standing up; the point at the top */
function pencil(x, y, s = 1, rot = 0, mood = 'happy') {
  at(x, y, s, rot, () => {
    K.rrect(-34, -150, 68, 300, 10, '#FFD43B'); K.rrect(-34, 120, 68, 40, 8, '#F7A1B5');
    ctx.beginPath(); ctx.moveTo(-34, -150); ctx.lineTo(0, -230); ctx.lineTo(34, -150); ctx.closePath(); fl('#F6D7B0'); st();
    ctx.beginPath(); ctx.moveTo(-10, -211); ctx.lineTo(0, -230); ctx.lineTo(10, -211); ctx.closePath(); fl(INK);
    eyes(0, -30, 0.7, mood);
  });
}
/** a mug with a face */
function mug(x, y, s = 1, mood = 'happy') {
  at(x, y, s, 0, () => {
    ctx.beginPath(); ctx.arc(110, 0, 58, -1.2, 1.2); st(26, INK); ctx.beginPath(); ctx.arc(110, 0, 58, -1.2, 1.2); st(14, '#7EC8F2');
    K.rrect(-110, -130, 220, 260, 34, '#7EC8F2'); eyes(0, -10, 1, mood);
  });
}
/** a pen with a face, held upright */
function pen(x, y, s = 1, a = 1, mood = 'happy') {
  if (a <= 0 || s <= 0.01) return;
  ctx.save(); ctx.globalAlpha = a;
  at(x, y, s, 0, () => { K.rrect(-26, -230, 52, 380, 20, '#5B8DEF'); K.rrect(-26, -230, 52, 70, 18, '#2E4F9E'); eyes(0, -60, 0.6, mood, [0, 0], false); });
  ctx.restore();
}
/** a thought bubble centred at (x, y), its tail pointing down-left; f draws inside (local coords, clipped) */
function thought(x, y, w, h, p, f) {
  if (p <= 0.01) return;
  at(x, y, p, 0, () => {
    K.circ(-w * 0.48, h * 0.72, 20, '#FFFFFF'); K.circ(-w * 0.36, h * 0.56, 30, '#FFFFFF');
    K.rrect(-w / 2, -h / 2, w, h, 90, '#FFFFFF', 7);
    ctx.save(); ctx.beginPath(); ctx.roundRect(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20, 80); ctx.clip(); ctx.fillStyle = '#EAF6FD'; ctx.fillRect(-w, -h, 2 * w, 2 * h); f(); ctx.restore();
  });
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const pop = (lt, at, dur = 0.22) => (lt < at ? 0 : eob(seg(lt, at, at + dur)));
  const blink = (t, k = 0) => { const ph = (t + k * 1.3) % 3.1; return ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0; };
  const bob = (t, a = 14) => Math.sin(t * 4.2) * a;

  // frame-0 picture (also the loop's last): a huge crossed hand from the bottom, two noses with faces sitting in its V
  const pic0 = (lt, t, spread, mood, rub = 0, spark = 0) => {
    K.room('yellow', 1700); K.windowPane(760, 250, 210, 240);
    K.burst(540, 720, 2.3, 1);
    for (const sd of [-1, 1]) noseProp(540 + sd * spread, 720 + bob(t + sd, 6), 1.35, mood, sd * 0.08, [-sd * 0.6, 0.4]);
    hand(540 + rub, 880, 1.7, 1);
    if (spark > 0) K.sparkles(540, 820, 1.3, spark);
  };

  // S01 "You have TWO noses. Feel it." frame 0: the two noses are already there; they wobble apart on "TWO", the hand rubs on "Feel"
  { const tF = Wd('Feel', 0);
    add({ id: 'S01', at: 0, cam: [540, 760], zoom: 0.05, note: 'frame 0: huge crossed hand, two noses with faces in its V; rub on "Feel"',
      draw(lt, d, t) {
        const sp = lerp(96, 112, eob(seg(lt, 0, 0.35))) + 8 * pop(lt, Wd('TWO', 0));
        const rub = lt > tF ? Math.sin((lt - tF) * 22) * 16 * (1 - seg(lt, tF + 0.6, tF + 0.9)) : 0;
        pic0(lt, t, sp, lt < Wd('TWO', 0) ? 'wow' : 'happy', rub, seg(lt, tF - 0.05, tF + 0.6));
      } });
    cue(0.02, 'boing', { gain: 0.55 }); cue(Wd('TWO', 0), 'pop', { gain: 0.55 }); cue(tF, 'slide', { gain: 0.35, dur: 0.5 }); }

  // S02 "Cross these two fingers. Rub your nose tip." hero head; his hand rises, the fingers cross on "Cross", rub his nose on "Rub"
  { const s = cut(1), tC = Wd('Cross', 1) - s, tR = Wd('Rub', 1) - s;
    add({ id: 'S02', at: s, cam: [540, 760], zoom: 0.05, note: 'hero head; fingers cross on "Cross"; tips rub his nose on "Rub"',
      draw(lt, d, t) {
        K.room('blue', 1700); K.windowPane(160, 230, 220, 240);
        const cx = 540, cy = 560, r = 250, [nx, ny] = noseAt(cx, cy, r);
        const up = eio(seg(lt, tR - 0.25, tR + 0.15)), rub = lt > tR ? Math.sin((lt - tR) * 20) * 14 : 0;
        head(cx, cy, r, { mood: up > 0.5 ? 'think' : 'smile', look: up > 0.5 ? [0, 0.9] : [0.2, 0.9], blink: blink(t, 1), fx: () => heroNose(0) });
        hand(nx + rub, lerp(1100, ny + 40, up), 0.95, eio(seg(lt, tC - 0.05, tC + 0.4)));
        if (up < 0.5) K.pill('CROSS', 830, 930, 0.85 * pop(lt, tC + 0.05), P.ink);
      } });
    cue(s, 'whoosh', { gain: 0.45 }); cue(Wd('Cross', 1) + 0.1, 'zip', { gain: 0.45 }); cue(Wd('Rub', 1), 'slide', { gain: 0.4, dur: 0.6 }); }

  // S03 "Two noses, right? Uncross them. One." his nose doubles (shock); on "Uncross" the fingers uncross; on "One" one nose
  { const s = cut(2), tT = Wd('Two', 2) - s, tU = Wd('Uncross', 2) - s, tO = Wd('One', 2) - s;
    add({ id: 'S03', at: s, cam: [540, 700], zoom: 0.06, note: 'hero nose doubles on "Two"; uncross on "Uncross"; merges back to one on "One"',
      draw(lt, d, t) {
        K.room('mint', 1700);
        const cx = 540, cy = 520, r = 270;
        const split = eob(seg(lt, tT - 0.05, tT + 0.25)) * (1 - eio(seg(lt, tO - 0.1, tO + 0.15)));
        const one = lt > tO;
        head(cx, cy, r, { noEyes: !one, mood: one ? 'sus' : 'shock', blink: 0, look: [0, 0.6], fx: () => {
          if (!one) { A.brows(-0.4, -8); A.wide({ l: [0.3, 0.6], r: [-0.3, 0.6], k: 1.1, pk: 0.85 }); }
          if (split > 0.02) { heroNose(-44 * split); heroNose(44 * split); } else heroNose(0);
        } });
        const [nx, ny] = noseAt(cx, cy, r);
        hand(nx, ny + 45, 1.0, 1 - eio(seg(lt, tU - 0.05, tU + 0.35)));
        if (!one) K.pill('2', 790, 360, pop(lt, tT + 0.1), P.red);
        else K.pill('1', 790, 360, pop(lt, tO), P.ink);
      } });
    cue(s, 'whoosh', { gain: 0.45 }); cue(Wd('Two', 2), 'boing', { gain: 0.55 }); cue(Wd('Uncross', 2) + 0.05, 'zip', { gain: 0.4 }); cue(Wd('One', 2), 'pop', { gain: 0.55 }); }

  // S04 "See these two sides? They're strangers." the uncrossed hand big; the two outer sides light up with faces; they turn away
  { const s = cut(3), tS = Wd('sides', 3) - s, tX = Wd('strangers', 3) - s;
    add({ id: 'S04', at: s, cam: [540, 760], zoom: 0.05, note: 'big uncrossed hand; outer sides glow + faces on "sides"; faces look away, sus, on "strangers"',
      draw(lt, d, t) {
        K.room('yellow', 1700);
        const away = lt > tX;
        hand(540, 560, 1.55, 0, { glow: seg(lt, tS - 0.2, tS + 0.15), faces: pop(lt, tS), fmood: away ? 'sus' : 'happy', lookP: away ? -1 : 0.7, lookM: away ? 1 : -0.7 });
        if (away) K.pill('STRANGERS', 540, 310, pop(lt, tX + 0.05), P.ink);
        K.sparkles(540, 470, 1, seg(lt, tS - 0.1, tS + 0.6));
      } });
    cue(s, 'whoosh', { gain: 0.45 }); cue(Wd('sides', 3), 'sparkle', { gain: 0.35, dur: 0.5 }); cue(Wd('strangers', 3), 'boing', { gain: 0.45 }); }

  // S05 "Normally, they only touch two different things." the left side taps a pencil, the right side a mug; "2 THINGS"
  { const s = cut(4), tO = Wd('only', 4) - s, tT = Wd('two', 4) - s, tD = Wd('different', 4) - s;
    add({ id: 'S05', at: s, cam: [540, 760], zoom: 0.05, note: 'hand with glowing sides; pencil touches the left on "only", mug the right on "two"; 2 THINGS pill',
      draw(lt, d, t) {
        K.room('blue', 1700);
        const pin = eob(seg(lt, tO - 0.2, tO + 0.15)), min = eob(seg(lt, tT - 0.2, tT + 0.15));
        pencil(lerp(-120, 250, pin), 640, 1.0, 0.12, 'happy');
        mug(lerp(1200, 735, min), 660, 0.78, 'happy');
        hand(540, 600, 1.35, 0, { glow: 1, faces: 1, fmood: 'happy', lookP: -1, lookM: 1 });
        K.pill('2 THINGS', 540, 310, pop(lt, tD), P.ink);
      } });
    cue(s, 'whoosh', { gain: 0.45 }); cue(Wd('only', 4), 'plop', { gain: 0.45 }); cue(Wd('two', 4), 'plop', { gain: 0.45 }); cue(Wd('different', 4), 'pop', { gain: 0.45 }); }

  // S06 "Now cross them. They both touch one nose." the fingers cross: the glowing sides now face each other; one nose slides in
  { const s = cut(5), tC = Wd('cross', 5) - s, tB = Wd('both', 5) - s, tN = Wd('nose', 5) - s;
    add({ id: 'S06', at: s, cam: [540, 720], zoom: 0.05, note: 'cross on "cross": glow sides face each other (wow); ONE nose slides into the V on "one nose"',
      draw(lt, d, t) {
        K.room('mint', 1700);
        const k = eio(seg(lt, tC - 0.05, tC + 0.45)), nin = eo(seg(lt, tB - 0.1, tN));
        noseProp(540, lerp(-200, 540, nin), 1.0, lt > tN ? 'wow' : 'happy');
        hand(540, 640, 1.45, k, { glow: 1, faces: 1 - seg(lt, tC - 0.1, tC + 0.2), fmood: 'happy', lookP: -1, lookM: 1 });
        K.mark('!', 540, 330, 0.8 * pop(lt, tC + 0.3) * (lt < tN ? 1 : 0));
        if (lt > tN) { K.sparkles(540, 560, 1.1, seg(lt, tN, tN + 0.6)); K.pill('1 NOSE', 540, 300, pop(lt, tN + 0.05), P.ink); }
      } });
    cue(s, 'whoosh', { gain: 0.45 }); cue(Wd('cross', 5) + 0.1, 'zip', { gain: 0.45 }); cue(Wd('nose', 5), 'plop', { gain: 0.55 }); }

  // S07 "Your brain thinks: two sides, two things." the brain counts: two glowing dots fly up into it, "1 + 1", then "= 2"
  { const s = cut(6), tS = Wd('sides', 6) - s, tT = Wd('things', 6) - s;
    add({ id: 'S07', at: s, cam: [540, 700], zoom: 0.05, note: 'brain with a face; two glow dots fly up from the hand on "sides"; pills 1 + 1 and = 2 THINGS',
      draw(lt, d, t) {
        K.room('yellow', 1700);
        brain(540, 470, 1.15 + 0.03 * Math.sin(lt * 6), lt > tT ? 'sly' : 'happy', [0, 0.5]);
        hand(540, 1010, 0.8, 1, { glow: 1 });
        for (const sd of [-1, 1]) { const u = eo(seg(lt, 0.15 + (sd > 0 ? 0.15 : 0), tS + 0.1)); if (u > 0 && u < 1) K.circ(lerp(540 + sd * 50, 540 + sd * 120, u), lerp(990, 600, u), 26, GLOW); }
        K.pill('1 + 1', 540, 720, pop(lt, tS), P.ink);
        K.pill('= 2 THINGS', 540, 840, pop(lt, tT), P.red);
      } });
    cue(s, 'whoosh', { gain: 0.45 }); cue(Wd('sides', 6), 'pop', { gain: 0.45 }); cue(Wd('things', 6), 'bell', { gain: 0.4 }); }

  // S08 "Nobody told your brain you crossed them!" the brain happily pictures an UNCROSSED hand; the real crossed one pops in
  { const s = cut(7), tN = Wd('Nobody', 7) - s, tC = Wd('crossed', 7) - s;
    add({ id: 'S08', at: s, cam: [540, 720], zoom: 0.05, note: 'brain dreams of an uncrossed hand (thought bubble); the real crossed hand pops in with ! on "crossed"',
      draw(lt, d, t) {
        K.room('blue', 1700);
        thought(610, 450, 420, 380, pop(lt, tN - 0.1, 0.3), () => { hand(0, -90, 0.5, 0); });
        brain(330, 840, 0.95, lt > tC + 0.1 ? 'wow' : 'happy', [0.6, -0.6]);
        const rp = pop(lt, tC);
        if (rp > 0) { hand(760, 900, 0.8 * rp, 1, { glow: 1 }); K.mark('!', 810, 680, 0.9 * rp); }
      } });
    cue(s, 'whoosh', { gain: 0.45 }); cue(Wd('Nobody', 7), 'boing', { gain: 0.5 }); cue(Wd('crossed', 7), 'pop', { gain: 0.55 }); }

  // S09 "So it counts two noses." the hero again: two noses on his face, he laughs; "2 NOSES"
  { const s = cut(8), tT = Wd('two', 8) - s;
    add({ id: 'S09', at: s, cam: [540, 680], zoom: 0.06, note: 'hero with two noses, happy; crossed hand in the V; 2 NOSES pill on "two"',
      draw(lt, d, t) {
        K.room('mint', 1700); K.windowPane(780, 230, 200, 230);
        const cx = 540, cy = 610, r = 260, sp = eob(seg(lt, tT - 0.1, tT + 0.2));
        head(cx, cy, r, { mood: 'happy', look: [0, 0.7], blink: blink(t, 4), fx: () => { heroNose(-40 * sp); heroNose(40 * sp); } });
        const [nx, ny] = noseAt(cx, cy, r);
        hand(nx, ny + 45 + bob(t, 4), 1.0, 1);
        K.pill('2 NOSES', 540, 1120, pop(lt, tT + 0.05), P.red);
      } });
    cue(s, 'whoosh', { gain: 0.45 }); cue(Wd('two', 8), 'boing', { gain: 0.5 }); }

  // S10 "Eyes closed, it's even stronger. Try a pen." eyes shut, the crossed tips hold a pen; on "pen" it doubles into two pens
  { const s = cut(9), tE = Wd('closed', 9) - s, tS = Wd('stronger', 9) - s, tP = Wd('pen', 9) - s;
    add({ id: 'S10', at: s, cam: [540, 700], zoom: 0.05, note: 'hero shuts his eyes on "closed"; sparkles on "stronger"; crossed tips on a pen that doubles on "pen"',
      draw(lt, d, t) {
        K.room('yellow', 1700);
        const shutE = lt > tE;
        head(330, 480, 200, { noEyes: shutE, mood: 'smile', blink: shutE ? 0 : blink(t, 2), look: [0.6, 0.4], fx: () => { if (shutE) shut(26); heroNose(0); } });
        const pin = eob(seg(lt, tP - 0.25, tP + 0.1)), dbl = eio(seg(lt, tP + 0.05, tP + 0.4));
        pen(700 - 60 * dbl, 720, 1.0 * pin, 1, 'happy');
        if (dbl > 0) pen(700 + 60 * dbl, 720, 1.0, 0.55 * dbl, 'happy');
        hand(700, 880, 1.05, 1);
        K.sparkles(330, 370, 1.1, seg(lt, tS - 0.1, tS + 0.7));
        if (dbl > 0.5) K.pill('2 PENS?', 680, 320, pop(lt, tP + 0.3), P.ink);
      } });
    cue(s, 'whoosh', { gain: 0.45 }); cue(Wd('closed', 9), 'pop', { gain: 0.35 }); cue(Wd('stronger', 9), 'sparkle', { gain: 0.35, dur: 0.6 }); cue(Wd('pen', 9) + 0.1, 'boing', { gain: 0.5 }); }

  // S11 "So... how many noses do you have?" back to the frame-0 picture for the loop
  { const s = cut(10);
    add({ id: 'S11', at: s, cam: [540, 760], zoom: 0.05, note: 'frame-0 picture again (loop)',
      draw(lt, d, t) { pic0(lt, t, 96 + 16 * eob(seg(lt, 0, 0.35)), lt < Wd('noses', 10) - s ? 'sly' : 'wow'); } });
    cue(s, 'whoosh', { gain: 0.4 }); cue(Wd('noses', 10), 'pop', { gain: 0.4 }); }

  return { shots: S, cues: CUES };
}
