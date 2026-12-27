// CAN YOU ROLL YOUR TONGUE? IT'S NOT JUST GENES. Roll your tongue right now. Twins with the same genes: one rolls, the other
// can't (7 of 33 pairs). Schools still teach the one-gene story; the scientist who started it later said he was embarrassed.
// Some people learn it by practicing, kids more easily. Opening style "face": frame 0 = one huge hero face, tongue rolled into
// a tube, eyes crossed down at it. Loop: the last shot returns to that face; the tongue rolls up again on "once".
import { ctx, clamp, lerp, seg, eo, eio, eob, L, Le, Wd, T, TAU, rnd } from './core/lib.js';
import * as K from './core/kit.js';
import * as A from './core/acts.js';
const { P } = K, INK = '#141414';
const TONGUE = '#F06F7E', TDARK = '#B8404F', HOLE = '#7A2A2E', DNA1 = '#6FB7F2', DNA2 = '#F59AB5', CHALK = '#2F5D50';
const MX = 401, MY = 311;
const st = (w = K.LW, c = INK) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
const fl = (c) => { ctx.fillStyle = c; ctx.fill(); };
const at = (x, y, s, r, f) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s); f(); ctx.restore(); };

/** HEAD space: an open mouth with the tongue sticking out. curl 0 = flat, 1 = rolled into a tube (seen from the front);
 *  len = how far it sticks out; wob = side wobble (trying hard) */
function tongue(curl = 0, len = 78, wob = 0) {
  ctx.beginPath(); ctx.ellipse(MX, MY + 4, 44, 26, 0, 0, TAU); fl(HOLE); st(8);              // the open mouth
  const tipY = MY + len, w = 34 * (1 - 0.32 * curl), x = MX + wob;
  ctx.beginPath(); ctx.moveTo(MX - 32, MY + 2);
  ctx.quadraticCurveTo(x - w - 6, tipY - 10, x - w * 0.9, tipY); ctx.quadraticCurveTo(x, tipY + 26 * (1 - curl) + 6, x + w * 0.9, tipY);
  ctx.quadraticCurveTo(x + w + 6, tipY - 10, MX + 32, MY + 2); ctx.quadraticCurveTo(MX, MY - 14, MX - 32, MY + 2); fl(TONGUE); st(7);
  ctx.beginPath(); ctx.ellipse(MX, MY + 4, 44, 26, 0, Math.PI * 1.02, Math.PI * 1.98); st(8);   // upper lip over the tongue
  if (curl < 0.5) { ctx.beginPath(); ctx.moveTo(MX + wob * 0.3, MY + 14); ctx.lineTo(x, tipY + 4); st(4, TDARK); }
  if (curl > 0) {
    ctx.globalAlpha = clamp(curl * 1.6);
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(MX + s * 24, MY + 16); ctx.quadraticCurveTo(x + s * w * 0.7, tipY - 30, x + s * w * 0.45, tipY - 2); st(5, TDARK); }
    // the tube's open end: a ring with a dark hole
    ctx.beginPath(); ctx.ellipse(x, tipY + 2, w * 0.95, 10 + 12 * curl, 0, 0, TAU); fl(TONGUE); st(6);
    ctx.beginPath(); ctx.ellipse(x, tipY + 4, w * 0.42 * curl + 2, 5 + 6 * curl, 0, 0, TAU); fl(HOLE);
    ctx.globalAlpha = 1;
  }
}
/** a cute DNA twist with a face; s 1 = about 330 px tall; t animates the twist */
function dna(x, y, s, t, mood = 'happy') {
  if (s <= 0) return;
  at(x, y, s, 0.12, () => {
    const N = 26, H = 330, ph = t * 2.2;
    for (let k = 0; k <= N; k += 2) { const yy = -H / 2 + (k / N) * H, a = ph + k * 0.5, xa = 62 * Math.sin(a);
      ctx.beginPath(); ctx.moveTo(-xa, yy); ctx.lineTo(xa, yy); st(13); ctx.beginPath(); ctx.moveTo(-xa, yy); ctx.lineTo(xa, yy); st(6, k % 4 ? '#FFD86B' : '#9BE3B4'); }
    for (const [sg, col] of [[1, DNA1], [-1, DNA2]]) {
      const path = () => { ctx.beginPath(); for (let k = 0; k <= 60; k++) { const yy = -H / 2 + (k / 60) * H, xa = sg * 62 * Math.sin(ph + k * 0.5 * N / 60); k ? ctx.lineTo(xa, yy) : ctx.moveTo(xa, yy); } };
      path(); st(26); path(); st(14, col);
    }
    K.circ(0, 0, 52, '#FFFFFF', 7);
    for (const ex of [-18, 18]) { ctx.beginPath(); ctx.arc(ex, -6, 7, 0, TAU); fl(INK); ctx.beginPath(); ctx.arc(ex - 2, -9, 2.4, 0, TAU); fl('#fff'); }
    ctx.beginPath(); if (mood === 'sad') ctx.arc(0, 26, 12, 1.15 * Math.PI, 1.85 * Math.PI); else if (mood === 'shock') ctx.ellipse(0, 18, 8, 11, 0, 0, TAU); else ctx.arc(0, 8, 13, 0.15 * Math.PI, 0.85 * Math.PI);
    if (mood === 'shock') { fl(HOLE); st(4); } else st(5);
    ctx.beginPath(); ctx.ellipse(-32, 14, 9, 5, 0, 0, TAU); fl('#FFC9C2'); ctx.beginPath(); ctx.ellipse(32, 14, 9, 5, 0, 0, TAU); fl('#FFC9C2');
  });
}
/** a tiny twin pair token: two little round faces; odd = the pair that differs (one tube tongue, one flat) */
function pair(x, y, s, odd = 0) {
  if (s <= 0) return;
  at(x, y, s, 0, () => {
    if (odd > 0) { ctx.globalAlpha = odd; K.rrect(-56, -38, 112, 76, 22, '#FFE066', 5); ctx.globalAlpha = 1; }
    for (const [dx, k] of [[-24, 0], [24, 1]]) { K.circ(dx, -2, 21, '#FFFFFF', 4.5);
      for (const ex of [-7, 7]) { ctx.beginPath(); ctx.arc(dx + ex, -6, 3, 0, TAU); fl(INK); }
      if (odd > 0.5 && k === 1) { ctx.beginPath(); ctx.arc(dx, 11, 5, 1.15 * Math.PI, 1.85 * Math.PI); st(3); }
      else { ctx.beginPath(); ctx.ellipse(dx, 8, 5, 4, 0, 0, TAU); fl(HOLE); ctx.beginPath(); ctx.ellipse(dx, 15, 5, 5, 0, 0, TAU); fl(TONGUE); st(2.5); }
    }
  });
}
/** a chalkboard in a wooden frame */
function chalkboard(x, y, w, h) { K.rrect(x - 18, y - 18, w + 36, h + 36, 14, P.wood || '#C98B52', 7); K.rrect(x, y, w, h, 8, CHALK, 6); }
function chalkText(text, x, y, size, k = 1) { if (k <= 0) return; ctx.save(); ctx.globalAlpha = k; K.label(text, x, y, size, '#F4F1E6'); ctx.restore(); }
/** a red stamp tilted, with a word */
function stamp(text, x, y, k) { if (k <= 0) return; at(x, y, k, -0.18, () => { ctx.font = '900 96px Montserrat'; const w = ctx.measureText(text).width + 70;
  ctx.beginPath(); ctx.roundRect(-w / 2, -70, w, 140, 18); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = P.red; ctx.stroke(); K.label(text, 0, 6, 96, P.red); }); }
/** an old paper page with a tongue doodle; yellowed */
function oldPaper(x, y, s, rot = -0.06) { if (s <= 0) return; at(x, y, s, rot, () => {
  K.rrect(-170, -220, 340, 440, 10, '#F3E3B8', 7);
  for (let i = 0; i < 7; i++) K.line([[-120, -10 + i * 30], [i % 3 === 2 ? 40 : 120, -10 + i * 30]], 7, '#C9B07A');
  ctx.save(); ctx.translate(-0.75 * MX, -150 - 0.75 * MY); ctx.scale(0.75, 0.75); tongue(1, 70); ctx.restore();
}); }
function sweat(x, y, s, k) { if (k <= 0) return; at(x, y, s * k, 0.3, () => { ctx.beginPath(); ctx.moveTo(0, -30); ctx.quadraticCurveTo(22, 0, 18, 12); ctx.arc(0, 12, 18, 0, Math.PI); ctx.quadraticCurveTo(-22, 0, 0, -30); fl('#A8DDF7'); st(5); }); }
function blushes(k) { if (k <= 0) return; ctx.globalAlpha = 0.75 * k; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(MX + s * 108 - 15, 282, 40, 22, 0, 0, TAU); fl('#FF8FA3'); } ctx.globalAlpha = 1; }
/** a mirror on the wall */
function mirror(x, y, w, h) { K.rrect(x - 14, y - 14, w + 28, h + 28, 40, '#9FB3C8', 7); K.rrect(x, y, w, h, 30, '#E6F4FB', 5);
  K.line([[x + w * 0.2, y + h * 0.25], [x + w * 0.4, y + h * 0.1]], 10, '#FFFFFF'); K.line([[x + w * 0.2, y + h * 0.42], [x + w * 0.55, y + h * 0.15]], 10, '#FFFFFF'); }

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const pop = (lt, at, dur = 0.22) => (lt < at ? 0 : eob(seg(lt, at, at + dur)));
  const blink = (t, k = 0) => { const ph = (t + k * 1.3) % 3.1; return ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0; };

  // the frame-0 picture, also the loop's last picture: one huge proud face, tongue rolled into a tube, eyes crossed down at it
  const opening = (lt, t, curlFrom = -1) => {
    K.room('blue', 1500); K.windowPane(860, 300, 150, 190);
    const c = curlFrom < 0 ? 1 : eo(seg(lt, curlFrom, curlFrom + 0.35));
    A.closeup(450, 700, 300, { noEyes: true, noMouth: true, fx: () => {
      A.brows(0.3, -14); A.wide({ l: [0.35, 0.8], r: [-0.35, 0.8], k: 1.1, pk: 0.85 }); A.nose(0.8);
      tongue(c, 80 + 4 * Math.sin(t * 6), 0);
    } });
    K.sparkles(250, 1030, 0.9, (t * 0.6) % 1); K.sparkles(690, 1060, 0.8, (t * 0.6 + 0.5) % 1);
  };

  // 1 · frame 0: the huge face with the rolled tongue ("Roll your tongue.")
  { const ct = Wd("Can't", 0) - 0.1;
  const tg = Wd('tongue', 0);
  add({ id: 'S01', at: 0, cam: [460, 760], zoom: 0.05, note: 'huge proud face, tongue rolled into a tube, eyes crossed down at it; burst at the tube on "tongue"', draw(lt, d, t) {
    opening(lt, t); K.burst(450, 1000, 1.3, seg(lt, tg - 0.05, tg + 0.45)); const k = pop(lt, tg); if (k) K.sparkles(450, 1000, 1.3 * k, seg(lt, tg, tg + 0.8));
  } });
  cue(0.02, 'boing', { gain: 0.4 }); cue(tg, 'sparkle', { dur: 0.6, gain: 0.35 });
  // 1b · "Can't? It's NOT just genes.": the tongue drops flat, sad face; a shocked DNA twist pops in on "NOT", a "?" on "genes"
  const ge = Wd('genes', 0) - ct, nt = Wd('NOT', 0) - ct;
  add({ id: 'S01b', at: ct, cam: [480, 760], zoom: 0.06, note: 'face, tongue flat, sad on "Can\'t"; DNA twist on "NOT", "?" on "genes"', draw(lt, d, t) {
    K.room('mint', 1500);
    A.closeup(340, 660, 250, { noEyes: true, noMouth: true, fx: () => {
      A.brows(-0.4, -6); A.wide({ l: [0.2, 0.7], r: [-0.1, 0.7], k: 1.05, pk: 0.9 }); A.nose(0.8);
      tongue(0, 72, 7 * Math.sin(lt * 14) * (1 - clamp(lt / 1.0)));
    } });
    dna(720, 780, 1.0 * pop(lt, nt - 0.05), t, 'shock');
    const k = pop(lt, ge); if (k) K.mark('?', 760, 480, 1.0 * k);
  } });
  cue(ct, 'whoosh', { gain: 0.4 }); cue(Wd('NOT', 0) - 0.05, 'pop', { gain: 0.5 }); cue(Wd('genes', 0), 'boing', { gain: 0.35 }); }

  // 2 · "Twins with the exact same genes?": two identical heads side by side, a SAME pill between them; on "same" the LEFT
  //     twin's tongue starts to roll (the change lands by about 5 s)
  { const s0 = cut(1), sm = Wd('same', 1) - s0;
  add({ id: 'S02', at: s0, cam: [475, 760], zoom: 0.05, note: 'two identical heads, tongues out flat; SAME pill on "same"; left tongue starts rolling', draw(lt, d, t) {
    K.room('yellow', 1500);
    const cl = 0.5 * eo(seg(lt, sm, sm + 0.6));
    A.closeup(300, 700, 175, { noEyes: true, noMouth: true, fx: () => { A.brows(0.2, -4); A.wide({ l: [0.6, 0.1], r: [0.6, 0.1], k: 1.0, pk: 0.9 }); A.nose(0.8); tongue(cl, 76); } });
    A.closeup(650, 700, 175, { noEyes: true, noMouth: true, fx: () => { A.brows(0.2, -4); A.wide({ l: [-0.6, 0.1], r: [-0.6, 0.1], k: 1.0, pk: 0.9 }); A.nose(0.8); tongue(0, 76, lt > sm ? 6 * Math.sin(lt * 16) : 0); } });
    const k = pop(lt, sm - 0.05); if (k) K.pill('SAME', 475, 420, 1.15 * k);
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('Twins', 1), 'pop', { gain: 0.4 }); cue(Wd('same', 1), 'pop', { gain: 0.45 }); }

  // 3 · "One rolls. The other can't!": closer on the twins; left tube + sparkles + happy brows on "rolls"; right twin's tongue
  //     wobbles flat, sweat drop, shocked on "can't"
  { const s0 = cut(2), rl = Wd('rolls', 2) - s0, cn = Wd("can't", 2) - s0;
  add({ id: 'S03', at: s0, cam: [475, 780], zoom: 0.06, note: 'twins closer: left rolls (sparkles) on "rolls"; right flat, shocked, sweat on "can\'t"', draw(lt, d, t) {
    K.room('yellow', 1500);
    const cl = lerp(0.5, 1, eo(seg(lt, rl - 0.1, rl + 0.25))), sh = lt > cn ? A.shake(lt, lt < cn + 0.35 ? 4 : 0) : [0, 0];
    A.closeup(300, 720, 180, { noEyes: true, noMouth: true, fx: () => { A.brows(0.35, -12); A.wide({ l: [0.3, 0.8], r: [-0.3, 0.8], k: 1.05, pk: 0.85 }); A.nose(0.8); tongue(cl, 80); } });
    const sk = lt > cn - 0.05;
    A.closeup(655 + sh[0], 720 + sh[1], 180, { noEyes: true, noMouth: true, fx: () => {
      A.brows(sk ? -0.45 : 0.1, sk ? -10 : 0); A.wide({ l: [-0.5, sk ? 0.0 : 0.4], r: [-0.5, sk ? 0.0 : 0.4], k: sk ? 1.2 : 1.0, pk: 0.9 }); A.nose(0.8);
      tongue(0, 74, sk ? 9 * Math.sin(lt * 18) : 0);
    } });
    K.sparkles(300, 940, 0.9, seg(lt, rl, rl + 1.1));
    sweat(800, 560, 1.0, pop(lt, cn));
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('rolls', 2), 'sparkle', { dur: 0.8, gain: 0.35 }); cue(Wd("can't", 2), 'boing', { gain: 0.45 }); }

  // 4 · "That happened in seven of thirty-three pairs.": a grid of 33 tiny twin pairs; 7 light up yellow one by one from
  //     "seven"; a 7 / 33 pill on "thirty-three"
  { const s0 = cut(3), sv = Wd('seven', 3) - s0, tt = Wd('thirty-three', 3) - s0;
  const ODD = [2, 7, 11, 16, 20, 25, 30];
  add({ id: 'S04', at: s0, cam: [490, 820], zoom: 0.05, note: '33 tiny twin pairs; 7 light up from "seven"; 7 / 33 pill on "thirty-three"', draw(lt, d, t) {
    K.room('mint', 1500);
    for (let i = 0; i < 33; i++) { const c = i % 6, r = Math.floor(i / 6), x = 200 + c * 120 + (r === 5 ? 120 : 0), y = 430 + r * 115;
      const j = ODD.indexOf(i), on = j < 0 ? 0 : clamp((lt - sv - j * 0.11) * 6);
      pair(x, y, 1.08 * pop(lt, 0.02 * i, 0.18) * (1 + 0.15 * (on > 0 && on < 1 ? 1 - on : 0)), on); }
    const k = pop(lt, tt); if (k) K.pill('7 / 33', 540, 1170, 1.3 * k);
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); for (let j = 0; j < 7; j++) cue(Wd('seven', 3) + j * 0.11, 'tock', { gain: 0.3 }); cue(Wd('thirty-three', 3), 'pop', { gain: 0.45 }); }

  // 5 · "But schools still teach the one-gene story.": chalkboard "1 GENE" + tongue doodle; hero (arms crossed, sus) in front;
  //     MYTH stamp slams on "story"
  { const s0 = cut(4), sc = Wd('schools', 4) - s0, sy = Wd('story', 4) - s0;
  add({ id: 'S05', at: s0, cam: [520, 760], zoom: 0.05, note: 'chalkboard 1 GENE; hero arms crossed, sus; MYTH stamp on "story"', draw(lt, d, t) {
    K.room('yellow', 1500);
    chalkboard(170, 330, 690, 430);
    chalkText('1 GENE', 600, 470, 110, eo(seg(lt, sc - 0.1, sc + 0.3)));
    ctx.save(); ctx.translate(300, 530); ctx.scale(1.25, 1.25); ctx.translate(-MX, -MY); ctx.globalAlpha = eo(seg(lt, sc + 0.1, sc + 0.5)); tongue(1, 70); ctx.restore();
    A.closeup(700, 960, 190, { pose: 'arms-crossed', mood: 'sus', look: [-0.6, -0.3], blink: blink(t, 2) });
    stamp('MYTH', 470, 650, 1.05 * pop(lt, sy - 0.05));
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('schools', 4), 'slide', { dur: 0.5, gain: 0.3 }); cue(Wd('story', 4) - 0.05, 'slam', { gain: 0.5 }); }

  // 6 · "Even the scientist who started it": an old yellow page with the tongue doodle and a 1940 pill; the hero proud
  { const s0 = cut(5), sc = Wd('scientist', 5) - s0;
  add({ id: 'S06', at: s0, cam: [500, 760], zoom: 0.05, note: 'old yellow paper with tongue doodle, 1940 pill; hero proud, looking at it', draw(lt, d, t) {
    K.room('blue', 1500);
    oldPaper(690, 780, 1.1 * pop(lt, 0.05, 0.3));
    A.closeup(300, 720, 200, { mood: 'smile', look: [0.8, 0.1], blink: blink(t, 1), tilt: 0.08 });
    const k = pop(lt, sc); if (k) K.pill('1940', 690, 470, 1.1 * k);
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('scientist', 5), 'pop', { gain: 0.45 }); }

  // 7 · "later said he was embarrassed!": facepalm, blushing; 1965 pill; sweat on "embarrassed"
  { const s0 = cut(6), em = Wd('embarrassed', 6) - s0;
  add({ id: 'S07', at: s0, cam: [480, 760], zoom: 0.07, note: 'hero facepalm, blush grows; 1965 pill; sweat drop on "embarrassed"', draw(lt, d, t) {
    K.room('mint', 1500);
    A.closeup(470, 720, 260, { pose: 'facepalm', mood: 'sad', fx: () => blushes(eo(seg(lt, em - 0.2, em + 0.4))) });
    K.pill('1965', 480, 360, 1.1 * pop(lt, 0.05));
    sweat(760, 520, 1.2, pop(lt, em));
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('embarrassed', 6), 'boing', { gain: 0.45 }); }

  // 8 · "Good news: some people learn it by practicing.": hero at a bathroom mirror, tongue out, trying hard (wobble); a DAY
  //     counter ticks; on "practicing" the tongue curls up partway
  { const s0 = cut(7), pr = Wd('practicing', 7) - s0, gd = Wd('Good', 7) - s0;
  add({ id: 'S08', at: s0, cam: [500, 760], zoom: 0.05, note: 'hero close by a mirror, trying (wobble), DAY counter ticks, tongue curls on "practicing"', draw(lt, d, t) {
    K.room('blue', 1500); mirror(560, 300, 340, 560);
    const day = Math.min(7, 1 + Math.floor(Math.max(0, lt - gd) / 0.32)), cl = 0.7 * eo(seg(lt, pr, pr + 0.5));
    A.closeup(380, 720, 240, { noEyes: true, noMouth: true, fx: () => {
      A.brows(lt > pr ? 0.35 : -0.25, -8); A.wide({ l: [0.7, 0.2], r: [0.7, 0.2], k: 1.05, pk: 0.9 }); A.nose(0.8);
      tongue(cl, 76, lt < pr ? 8 * Math.sin(lt * 16) : 0);
    } });
    K.pill('DAY ' + day, 730, 1000, 1.0 * pop(lt, gd));
    K.sparkles(380, 1000, 0.8, seg(lt, pr + 0.2, pr + 1.2));
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); for (let i = 0; i < 6; i++) cue(Wd('Good', 7) + 0.32 * (i + 1), 'tock', { gain: 0.25 }); cue(Wd('practicing', 7) + 0.2, 'sparkle', { dur: 0.8, gain: 0.35 }); }

  // 9 · "Kids learn it easier. Some grown-ups too.": a small kid head rolls with sparkles on "Kids"; the big hero beside him
  //     gets it on "grown-ups"
  { const s0 = cut(8), kd = Wd('Kids', 8) - s0, gr = Wd('grown-ups', 8) - s0;
  add({ id: 'S09', at: s0, cam: [480, 780], zoom: 0.05, note: 'small kid head rolls (sparkles) on "Kids"; big hero rolls + happy brows on "grown-ups"', draw(lt, d, t) {
    K.room('yellow', 1500);
    const ck = eo(seg(lt, kd, kd + 0.35)), cb = eo(seg(lt, gr - 0.1, gr + 0.35));
    A.closeup(260, 820, 140, { noEyes: true, noMouth: true, fx: () => { A.brows(0.35, -10); A.wide({ l: [0.3, 0.7], r: [-0.3, 0.7], k: 1.1, pk: 0.85 }); A.nose(0.7); tongue(ck, 80); } });
    A.closeup(630, 640, 205, { noEyes: true, noMouth: true, fx: () => {
      const ok = cb > 0.5;
      A.brows(ok ? 0.4 : -0.2, -8); A.wide({ l: [ok ? 0.3 : -0.6, ok ? 0.8 : 0.4], r: [ok ? -0.3 : -0.6, ok ? 0.8 : 0.4], k: 1.05, pk: 0.9 }); A.nose(0.8);
      tongue(cb, 78, cb < 0.2 ? 6 * Math.sin(lt * 15) : 0);
    } });
    K.sparkles(260, 1010, 0.8, seg(lt, kd + 0.1, kd + 1.1)); K.sparkles(630, 880, 1.0, seg(lt, gr, gr + 1.0));
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('Kids', 8), 'sparkle', { dur: 0.7, gain: 0.3 }); cue(Wd('grown-ups', 8), 'pop', { gain: 0.45 }); }

  // 10 · "So, roller or not? Tell me.": hero points at you, sus then smile on "Tell"; ROLLER? tag on "roller"
  { const s0 = cut(9), rl = Wd('roller', 9) - s0, tl = Wd('Tell', 9) - s0;
  add({ id: 'S10', at: s0, cam: [500, 780], zoom: 0.05, note: 'hero points at you, sus then smile on "Tell me"; ROLLER? tag', draw(lt, d, t) {
    K.room('mint', 1500);
    A.closeup(420, 700, 230, { pose: 'point', mood: lt > tl ? 'smile' : 'sus', look: [0.1, 0.1], blink: blink(t, 3) });
    const k = pop(lt, rl - 0.05); if (k) A.tag('ROLLER?', 520, 1140, 0.95 * k);
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('roller', 9) - 0.05, 'pop', { gain: 0.45 }); }

  // 11 · "Now try once more.": back to the frame-0 face (loop); the tongue rolls up on "once" so the last frame = frame 0
  { const s0 = cut(10), on = Wd('once', 10) - s0;
  add({ id: 'S11', at: s0, cam: [460, 760], zoom: 0.05, note: 'loop: frame-0 face; tongue rolls up on "once", ends rolled like frame 0', draw(lt, d, t) { opening(lt, t, on); } });
  cue(s0, 'whoosh', { gain: 0.35 }); cue(Wd('once', 10), 'boing', { gain: 0.3 }); }

  return { shots: S, cues: CUES };
}
