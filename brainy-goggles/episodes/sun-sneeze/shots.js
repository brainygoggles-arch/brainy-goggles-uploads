// WHY DOES THE SUN MAKE YOU SNEEZE? (photic sneeze reflex). Step from dark into bright light and some people sneeze:
// about 1 in 4 (estimates 10-35 %, SciAm; 18-35 %, SciAm). It runs in families (autosomal dominant: a sneezer's
// mom or dad usually does it too). Aristotle blamed the sun's heat on the nose; in the early 1600s Francis Bacon stepped
// into the sun with his eyes shut: the heat was still there, the sneeze was not. So the light on the eyes sets it off.
// Leading idea (not proven): signals from the eye spill over to the nerve that makes you sneeze.
// Opening style "face": frame 0 = the hero mid-ACHOO outdoors under the sun, one big face.
// Rewatch reason: hidden detail: mom and dad on the hill behind him in frame 0 are sneezing too (pays off at line 3),
// plus a seamless loop ("Find out next time..." -> "you step into the sun. ACHOO!").
import { ctx, clamp, lerp, seg, eo, eio, eob, rnd, L, Le, Wd, TAU } from './core/lib.js';
import * as K from './core/kit.js';
import * as A from './core/acts.js';
import { gog } from './core/gog.js';
const { P } = K, INK = '#141414';
const YEL = '#FFD43B', SUN = '#FFC83D', SUN2 = '#FFE27A', WALL1 = '#E4F1FF', WALL2 = '#C9E0FB', DARK1 = '#5A6488', DARK2 = '#3F4768';
const SEPIA1 = '#F6E7C8', SEPIA2 = '#E8CFA0', PINK = '#FFB3A7';
const st = (w = K.LW, c = INK) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
const fl = (c) => { ctx.fillStyle = c; ctx.fill(); };
const at = (x, y, s, r, f) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s); f(); ctx.restore(); };

// ---- head-space extras (front head: centre (386, 221), r 155; eyes at y 219, mouth x 401) ----
/** the sneeze face: big open mouth + scrunched brows (use with blink: 1 and noMouth: true) */
const sneezeFx = (k = 1) => () => {
  A.openMouth({ w: 30 + 26 * k, h: 26 + 30 * k, tongue: 1, teeth: true, y: 322 });
  A.brows(0.35, -10);
};
/** about to sneeze: small "o" mouth, brows up */
const windFx = (k = 1) => () => {
  ctx.beginPath(); ctx.ellipse(401, 318, 12 + 8 * k, 14 + 10 * k, 0, 0, TAU); fl('#7A2A2E'); st(7);
  A.brows(-0.25, -14 * k);
};
/** a tall old-time hat (1600s) */
const hatFx = () => {
  ctx.beginPath(); ctx.ellipse(386, 92, 200, 34, 0, 0, TAU); fl(INK);
  ctx.beginPath(); ctx.moveTo(262, 84); ctx.lineTo(282, -120); ctx.quadraticCurveTo(386, -142, 490, -120); ctx.lineTo(510, 84); ctx.closePath(); fl('#2A2A33'); st(8);
  ctx.beginPath(); ctx.rect(270, 30, 232, 34); fl('#B08A3E'); st(6);
};
/** mom's bow and dad's mustache for the family photo */
const bowFx = () => { for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(470, 80); ctx.lineTo(470 + d * 70, 40); ctx.lineTo(470 + d * 70, 120); ctx.closePath(); fl('#FF7FA8'); st(7); } K.circ(470, 80, 20, '#FF7FA8'); };
const stacheFx = () => { for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(401 + d * 34, 282, 38, 16, d * -0.25, 0, TAU); fl('#6B4A2E'); st(6); } };

/** spray droplets shooting out of a sneeze from (x, y), dir: 1 = right, -1 = left, p 0..1 */
function spray(x, y, p, dir = 1, s = 1) {
  if (p <= 0) return;
  ctx.save(); ctx.globalAlpha = Math.max(0, 1 - Math.max(0, p - 0.6) / 0.4);
  for (let i = 0; i < 16; i++) {
    const a = (rnd(i) - 0.5) * 1.1, d = (90 + rnd(i + 20) * 300) * eo(p) * s;
    const xx = x + dir * Math.cos(a) * d, yy = y + Math.sin(a) * d * 0.8, r = (7 + rnd(i + 40) * 10) * s;
    ctx.beginPath(); ctx.arc(xx, yy, r, 0, TAU); fl('#BFE6FF'); st(4 * s);
  }
  ctx.restore();
}
/** sunshine: a sun with slowly turning rays */
function sunny(x, y, t, r = 120, rays = true) {
  if (rays) A.rays(x, y, 'rgba(255,236,150,0.55)', 14, t);
  K.circ(x, y, r, SUN);
  ctx.beginPath(); ctx.arc(x, y, r * 0.72, 0, TAU); ctx.fillStyle = SUN2; ctx.fill();
}
/** a doorway from a dark room out into the sun: door hole x0..x1, top y0, floor y1; glow 0..1 */
function sunDoor(x0, x1, y0, y1, t, glow = 1) {
  A.bg(DARK1, DARK2);
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
  const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#FFF6C8'); g.addColorStop(1, '#FFE07A'); ctx.fillStyle = g; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  A.rays((x0 + x1) / 2, y0 + 120, `rgba(255,255,255,${0.45 * glow})`, 12, t);
  ctx.restore();
  ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); st(10, '#2A2F45');
  ctx.save(); ctx.globalAlpha = 0.5 * glow; ctx.beginPath(); ctx.moveTo(x0, y1); ctx.lineTo(x1, y1); ctx.lineTo(x1 + 260, 2100); ctx.lineTo(x0 - 260, 2100); ctx.closePath(); fl('#FFE9A0'); ctx.restore();
}
/** the family photo: a frame with three heads (dad, kid = the hero, mom). sneeze[i] 0/1 per head */
function familyPhoto(cx, cy, s, t, sneeze = [1, 1, 1]) {
  at(cx, cy, s, -0.04, () => {
    K.rrect(-250, -160, 500, 320, 26, '#C98D57', 7);
    K.rrect(-214, -124, 428, 248, 14, '#FFF3D6', 6);
    ctx.save(); ctx.beginPath(); ctx.roundRect(-214, -124, 428, 248, 14); ctx.clip();
    sunny(170, -100, t, 60, false);
    const heads = [[-130, 20, 58, stacheFx], [0, 38, 46, null], [130, 20, 58, bowFx]];
    heads.forEach(([x, y, r, extra], i) => {
      const k = sneeze[i];
      A.closeup(x, y, r, { mood: 'smile', blink: k > 0.5 ? 1 : 0, noMouth: k > 0.5, fx: () => { if (extra) extra(); if (k > 0.5) sneezeFx(0.6)(); } });
      if (k > 0.5) spray(x + (i === 2 ? 40 : -40), y + 30, 0.35 + 0.1 * Math.sin(t * 3 + i), i === 2 ? 1 : -1, 0.35);
    });
    ctx.restore();
  });
}
/** dot eyes + mouth for props */
function miniFace(x, y, s, mood = 'happy') {
  at(x, y, s, 0, () => {
    for (const ex of [-26, 26]) {
      ctx.beginPath(); ctx.arc(ex, 0, mood === 'wow' ? 12 : 9, 0, TAU); fl(INK);
      ctx.beginPath(); ctx.arc(ex - 3, -3, 3.2, 0, TAU); fl('#fff');
    }
    for (const ex of [-44, 44]) { ctx.beginPath(); ctx.ellipse(ex, 22, 11, 7, 0, 0, TAU); fl('rgba(255,120,140,0.55)'); }
    ctx.beginPath();
    if (mood === 'wow') { ctx.ellipse(0, 28, 10, 13, 0, 0, TAU); fl(INK); }
    else if (mood === 'ah') { ctx.ellipse(0, 30, 14, 18, 0, 0, TAU); fl('#7A2A2E'); st(5); }
    else { ctx.arc(0, 14, 15, 0.15 * Math.PI, 0.85 * Math.PI); st(6); }
  });
}
/** a cute thermometer: red level 0..1 */
function thermo(x, y, s, lvl, mood = 'happy') {
  at(x, y, s, 0, () => {
    K.rrect(-60, -420, 120, 520, 60, '#FFFFFF', 7);
    ctx.save(); ctx.beginPath(); ctx.roundRect(-30, -390, 60, 470, 30); ctx.clip();
    ctx.fillStyle = '#E8505B'; ctx.fillRect(-30, 80 - 470 * lvl, 60, 470 * lvl); ctx.restore();
    K.circ(0, 130, 100, '#E8505B', 7);
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(34, -340 + i * 70); ctx.lineTo(54, -340 + i * 70); st(5); }
    miniFace(0, 130, 0.9, mood);
  });
}
/** a big cute eyeball character with a mouth; yell 0/1 */
function eyeChar(x, y, s, t, yell = 0) {
  at(x, y, s, Math.sin(t * 20) * 0.03 * yell, () => {
    K.circ(0, 0, 170, '#FFFFFF', 8);
    K.circ(20, -10, 86, '#4FA3E0', 7); K.circ(20, -10, 44, INK); K.circ(2, -30, 14, '#fff');
    ctx.beginPath(); ctx.arc(0, 0, 170, Math.PI * 1.15, Math.PI * 1.85); st(12);
    if (yell > 0.5) { ctx.beginPath(); ctx.ellipse(10, 120, 36, 30, 0, 0, TAU); fl('#7A2A2E'); st(6); }
    else { ctx.beginPath(); ctx.arc(10, 100, 20, 0.15 * Math.PI, 0.85 * Math.PI); st(6); }
  });
}
/** a cute nose character; mood: happy | wow | ah */
function noseChar(x, y, s, t, mood = 'happy', wig = 0) {
  at(x, y, s, Math.sin(t * 30) * 0.06 * wig, () => {
    ctx.beginPath(); ctx.moveTo(-40, -190); ctx.quadraticCurveTo(-10, -230, 30, -190); ctx.lineTo(120, 60); ctx.quadraticCurveTo(150, 150, 60, 150);
    ctx.lineTo(-60, 150); ctx.quadraticCurveTo(-150, 150, -120, 60); ctx.closePath(); fl(PINK); st(8);
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(d * 48, 118, 22, 14, 0, 0, TAU); fl('#C9665E'); }
    miniFace(0, -40, 1, mood);
  });
}
/** sound waves from (x, y) toward angle a */
function waves(x, y, a, t, k = 1) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  for (let i = 0; i < 3; i++) { const ph = (t * 2.2 + i / 3) % 1; ctx.globalAlpha = k * Math.sin(ph * Math.PI); ctx.beginPath(); ctx.arc(0, 0, 40 + ph * 160, -0.5, 0.5); st(9); }
  ctx.restore();
}

/** the sunny outdoors of frame 0 and the parents shot: sky, sun top-left, a grassy hill */
function outdoors(t) {
  A.bg('#A9D8FF', '#E3F3FF'); sunny(200, 330, t, 120);
  ctx.beginPath(); ctx.moveTo(-300, 1260); ctx.quadraticCurveTo(540, 1180, 1380, 1250); ctx.lineTo(1380, 2200); ctx.lineTo(-300, 2200); ctx.closePath(); fl('#A8DB7E'); st(7);
}
/** mom (bow) or dad (mustache): the hero's rig, standing at (x, y); sneeze true/false */
function parent(x, y, s, t, who, sneeze) {
  const extra = who === 'mom' ? bowFx : stacheFx;
  gog({ x, y: y - (sneeze ? Math.abs(Math.sin(t * 5)) * 6 : 0), s, mood: sneeze ? 'calm' : 'smile', blink: sneeze ? 1 : 0, noMouth: sneeze, tilt: sneeze ? 0.1 : 0, fx: () => { extra(); if (sneeze) sneezeFx(0.7)(); } });
  if (sneeze) spray(x + (who === 'mom' ? -40 : 40) * s / 0.4, y - 560 * s, 0.4 + 0.1 * Math.sin(t * 3 + x), who === 'mom' ? -1 : 1, 0.45 * s / 0.4);
}
export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const pop = (lt, at, dur = 0.22) => (lt < at ? 0 : eob(seg(lt, at, at + dur)));
  const blink = (t, k = 0) => { const ph = (t + k * 1.3) % 3.1; return ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0; };

  // frame 0 and the loop: one big face mid-ACHOO under the sun; mom and dad on the hill behind sneeze too
  const opening = (lt, t) => {
    outdoors(t);
    parent(820, 1250, 0.4, t, 'dad', true); parent(700, 1262, 0.36, t, 'mom', true);
    const jolt = Math.sin(Math.min(1, lt / 0.25) * Math.PI) * 18;
    A.closeup(430, 700 + jolt, 290, { mood: 'calm', blink: 1, noMouth: true, tilt: 0.12, fx: sneezeFx(1) });
    spray(520, 860 + jolt, 0.45 + 0.35 * clamp(lt / 0.5), 1, 1.2);
    K.burst(680, 800, 0.9, 0.5 + 0.5 * clamp(lt / 0.4));
  };

  // 1 · "You step into the sun." frame 0 (S01) -> the hero steps out of the dark into the light, winding up (S01b); "ACHOO!" (S01c)
  { const s1 = Wd('into', 0) - 0.1, ac = Wd('ACHOO', 0) - 0.05;
  add({ id: 'S01', at: 0, cam: [500, 760], zoom: 0.05, note: 'frame 0: big face mid-ACHOO outdoors under the sun, spray flying, burst; mom and dad on the hill behind sneeze too (hidden detail)', draw(lt, d, t) { opening(lt, t); } });
  cue(0.02, 'pop', { gain: 0.35 });
  add({ id: 'S01b', at: s1, cam: [460, 820], zoom: 0.06, note: 'he steps from the dark room into the bright door, squints, nose scrunches (ah-)', draw(lt, d, t) {
    sunDoor(120, 960, 240, 1900, t, eo(seg(lt, 0, 0.4)));
    const k = eo(seg(lt, 0, 0.5));
    A.closeup(lerp(420, 520, k), 820 - 30 * k, 250, { mood: 'calm', blink: 0.75, noMouth: true, tilt: -0.16 * k, look: [0, -0.5], fx: windFx(k) });
  } });
  cue(s1, 'whoosh', { gain: 0.4 }); cue(s1 + 0.05, 'step', { gain: 0.4 }); cue(Wd('sun', 0), 'inhale', { gain: 0.3, dur: 0.5 });
  add({ id: 'S01c', at: ac, cam: [520, 800], zoom: 0.07, note: 'ACHOO: head snaps forward, eyes shut, spray explodes, ACHOO! tag', draw(lt, d, t) {
    sunDoor(120, 960, 240, 1900, t);
    const sn = eo(seg(lt, 0.02, 0.18)), sh = A.shake(t, 10 * Math.exp(-lt * 4));
    A.closeup(520 + sh[0], 800 + 40 * sn + sh[1], 260, { mood: 'calm', blink: 1, noMouth: true, tilt: 0.18 * sn, fx: sneezeFx(1) });
    spray(600, 960 + 40 * sn, seg(lt, 0.05, 0.9), 1, 1.2);
    A.tag('ACHOO!', 540, 330, pop(lt, 0.06), YEL);
  } });
  cue(ac + 0.05, 'boing', { gain: 0.3 }); }

  // 2 · "About one in four people do this." 2x2 grid in the sun: three smile, the fourth sneezes on "four"; 1 IN 4
  { const s0 = cut(1), f4 = Wd('four', 1) - s0;
  add({ id: 'S02', at: s0, cam: [540, 800], zoom: 0.04, note: 'four faces in the sun (2x2); on "four" the bottom-right one sneezes; 1 IN 4 tag', draw(lt, d, t) {
    A.bg(SUN2, '#FFD66B'); sunny(540, 160, t, 90);
    const pos = [[190, 820], [380, 820], [570, 820], [760, 820]];
    pos.forEach(([x, y], i) => {
      const k = pop(lt, 0.02 + i * 0.08); if (!k) return;
      const sn = i === 3 && lt > f4;
      A.closeup(x, y + (sn ? Math.sin(Math.min(1, (lt - f4) / 0.2) * Math.PI) * 14 : 0), 100 * k, { mood: sn ? 'calm' : 'smile', blink: sn ? 1 : blink(t, i), noMouth: sn, look: sn ? [0, 0] : [0.3, 0], fx: sn ? sneezeFx(0.9) : undefined });
      if (sn) spray(x + 50, y + 50, seg(lt, f4, f4 + 0.8), 1, 0.55);
    });
    A.tag('1 IN 4', 480, 520, pop(lt, f4 - 0.02), YEL);
  } });
  cue(s0, 'whoosh', { gain: 0.45 }); for (let i = 0; i < 4; i++) cue(s0 + 0.02 + i * 0.08, 'pop', { gain: 0.2 }); cue(Wd('four', 1), 'boing', { gain: 0.35 }); }

  // 3 · "If you do," sly hero points at the wall photo (S03) -> "your mom or dad probably does too." the photo from frame 0 fills the frame (S03b)
  { const s0 = cut(2), yr = Wd('your', 2) - 0.08, mm = Wd('mom', 2), dd = Wd('dad', 2), too = Wd('too', 2);
  add({ id: 'S03', at: s0, cam: [500, 760], zoom: 0.05, note: 'hero close, sly, pointing back at mom and dad on the hill (the frame-0 background)', draw(lt, d, t) {
    outdoors(t);
    parent(800, 1290, 0.4, t, 'dad', false); parent(680, 1300, 0.36, t, 'mom', false);
    gog({ x: 330, y: 2060, s: 1.7, pose: 'point', mood: 'sus', look: [0.9, -0.2], blink: blink(t, 2) });
  } });
  cue(s0, 'whoosh', { gain: 0.4 });
  add({ id: 'S03b', at: yr, cam: [540, 760], zoom: 0.08, note: 'mom and dad from the frame-0 background, close: mom sneezes on "mom", dad on "dad"', draw(lt, d, t) {
    outdoors(t);
    parent(370, 1700, 1.0, t, 'mom', lt > mm - yr); parent(720, 1700, 1.0, t, 'dad', lt > dd - yr);
  } });
  cue(yr, 'whoosh', { gain: 0.4 }); cue(mm + 0.05, 'pop', { gain: 0.4 }); cue(dd + 0.05, 'pop', { gain: 0.4 }); cue(too + 0.05, 'boing', { gain: 0.3 }); }

  // 4 · "A man tested it four hundred years ago." the hero as a 1600s man with a tall hat, sepia, 400 YEARS AGO pill
  { const s0 = cut(3), hu = Wd('four', 3) - s0;
  add({ id: 'S04', at: s0, cam: [540, 780], zoom: 0.05, note: 'sepia room, the hero in a tall old hat, think pose; an old window; "400 YEARS AGO" pill on "four"', draw(lt, d, t) {
    A.bg(SEPIA1, SEPIA2);
    K.windowPane(760, 480, 220, 300);
    gog({ x: 470, y: 1760, s: 1.55, pose: 'think', mood: 'think', look: [0.6, -0.5], blink: blink(t, 1), fx: hatFx });
    K.pill('400 YEARS AGO', 540, 1150, pop(lt, hu - 0.02) * 1.1);
  } });
  cue(s0, 'whoosh', { gain: 0.45 }); cue(Wd('four', 3), 'bell', { gain: 0.35 }); }

  // 5 · "He walked into the sun," he walks out into bright sun, eyes shut (S05) -> "eyes shut." close on the shut eyes (S05b)
  { const s0 = cut(4), es = Wd('eyes', 4) - 0.1;
  add({ id: 'S05', at: s0, cam: [540, 820], zoom: 0.06, note: 'the hat man walks out into the sunny yard, eyes shut, careful steps', draw(lt, d, t) {
    A.bg('#FFF1B8', '#FFE07A'); sunny(760, 330, t, 110);
    ctx.beginPath(); ctx.rect(-300, 1500, 1680, 700); fl('#B7DE8A'); ctx.beginPath(); ctx.moveTo(-300, 1500); ctx.lineTo(1380, 1500); st(7);
    const k = seg(lt, 0, 1.3), x = lerp(330, 500, k), b = Math.abs(Math.sin(lt * 7)) * 18;
    gog({ x, y: 1700, s: 1.5, view: 'q34', mood: 'smile', blink: 1, bob: b, fx: hatFx });
  } });
  cue(s0, 'whoosh', { gain: 0.45 }); cue(s0 + 0.3, 'step', { gain: 0.4 }); cue(s0 + 0.75, 'step', { gain: 0.4 });
  add({ id: 'S05b', at: es, cam: [540, 720], zoom: 0.07, note: 'big face in the sunlight, eyes squeezed shut, sun rays on the face; hat', draw(lt, d, t) {
    A.bg('#FFF3C4', '#FFE27A'); sunny(170, 230, t, 110);
    A.closeup(540, 880, 250, { mood: 'smile', blink: 1, tilt: -0.08, fx: hatFx });
  } });
  cue(es, 'whoosh', { gain: 0.35 }); }

  // 6 · "Still warm." a thermometer climbs to red (S06) -> "No sneeze!" the hat man proud, thumbs up, NO SNEEZE (S06b)
  { const s0 = cut(5), ns = Wd('No', 5) - 0.08;
  add({ id: 'S06', at: s0, cam: [540, 780], zoom: 0.06, note: 'a happy thermometer in the sun climbs to red on "warm"', draw(lt, d, t) {
    A.bg('#FFF3C4', '#FFD66B'); sunny(780, 300, t, 100);
    thermo(460, 1000, 1.2, lerp(0.25, 0.85, eo(seg(lt, 0.05, 0.6))), 'happy');
  } });
  cue(s0, 'whoosh', { gain: 0.45 }); cue(s0 + 0.1, 'slide', { gain: 0.3, dur: 0.5 });
  add({ id: 'S06b', at: ns, cam: [540, 760], zoom: 0.06, note: 'the hat man, eyes still shut, thumbs up, proud; NO SNEEZE tag', draw(lt, d, t) {
    A.bg('#FFF3C4', '#FFE27A'); sunny(170, 260, t, 100);
    gog({ x: 560, y: 1880, s: 1.6, pose: 'thumbs-up', mood: 'happy', blink: 1, fx: hatFx, squash: lt < 0.2 ? 0.3 * (1 - lt / 0.2) : 0 });
    A.tag('NO SNEEZE!', 540, 1165, pop(lt, 0.08), '#FFFFFF');
  } });
  cue(ns, 'whoosh', { gain: 0.35 }); cue(ns + 0.1, 'pop', { gain: 0.45 }); }

  // 7 · "So it's the light in your EYES." big face, sun beams straight into his eyes; eyes go wide on "EYES"
  { const s0 = cut(6), ey = Wd('EYES', 6) - s0;
  add({ id: 'S07', at: s0, cam: [540, 720], zoom: 0.07, note: 'beams of light from the top-left hit his eyes; eyes go wide on "EYES", sparkle', draw(lt, d, t) {
    A.bg('#2F3654', '#444D72');
    const k = eo(seg(lt, 0.05, 0.5)), wide = lt > ey;
    A.closeup(560, 760, 290, { mood: wide ? 'shock' : 'calm', look: [-0.6, -0.6], blink: 0, fx: wide ? () => A.wide({ l: [-0.5, -0.5], r: [-0.5, -0.5], k: 1.05 }) : undefined });
    ctx.save(); ctx.globalAlpha = 0.6 * k;
    for (const ex of [460, 660]) { ctx.beginPath(); ctx.moveTo(-100, -60); ctx.lineTo(-40, -140); ctx.lineTo(ex + 10, 750); ctx.lineTo(ex - 10, 770); ctx.closePath(); fl('#FFE98A'); }
    ctx.restore();
    if (wide) K.sparkles(560, 640, 1.2, seg(lt, ey, ey + 0.6));
  } });
  cue(s0, 'whoosh', { gain: 0.45 }); cue(Wd('EYES', 6), 'sparkle', { gain: 0.35, dur: 0.6 }); }

  // 8 · "One idea:" hero thinks, a ? pops (S08) -> "your eyes yell BRIGHT, and your nose hears it." an eye yells, the nose next door jumps (S08b)
  { const s0 = cut(7), ye = Wd('your', 7) - 0.08, br = Wd('BRIGHT', 7), no = Wd('nose', 7), he = Wd('hears', 7);
  add({ id: 'S08', at: s0, cam: [540, 760], zoom: 0.05, note: 'hero close, think pose, a ? mark pops on "idea"', draw(lt, d, t) {
    A.bg('#EFE6FF', '#D9CCF7');
    gog({ x: 520, y: 1880, s: 1.65, pose: 'think', mood: 'think', look: [0.5, -0.8], blink: blink(t, 3) });
    K.mark('?', 800, 420, pop(lt, Wd('idea', 7) - s0 - 0.05) * 1.2);
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('idea', 7), 'pop', { gain: 0.4 });
  add({ id: 'S08b', at: ye, cam: [540, 800], zoom: 0.05, note: 'an eye character (top left) yells BRIGHT with sound waves; the nose character (bottom right) next door hears it: wow, then ah-', draw(lt, d, t) {
    A.bg('#FFF6D8', '#FFE7A8');
    const yb = br - ye, nh = he - ye, yell = lt > yb - 0.1 ? 1 : 0;
    eyeChar(340, 560, 1.2, t, yell);
    waves(510, 730, 0.8, t, yell ? seg(lt, yb - 0.1, yb + 0.2) : 0);
    const nm = lt > nh ? 'ah' : lt > no - ye ? 'wow' : 'happy';
    noseChar(700, 1040, 1.05, t, nm, lt > nh ? 1 : 0);
    A.tag('BRIGHT!', 340, 310, pop(lt, yb - 0.02), YEL);
    if (lt > nh) K.mark('!', 840, 740, pop(lt, nh) * 0.9);
  } });
  cue(ye, 'whoosh', { gain: 0.4 }); cue(br, 'slam', { gain: 0.3 }); cue(he, 'boing', { gain: 0.35 }); }

  // 9 · "Are you one?" big smiling face at the viewer, YOU? (S09) -> "Find out next time..." he leans toward the sunny door (S09b) -> frame 0 (loop)
  { const s0 = cut(8), fo = Wd('Find', 8) - 0.08, lp = Wd('time', 8) + 0.3;
  add({ id: 'S09', at: s0, cam: [540, 760], zoom: 0.06, note: 'big hero face smiling straight at the viewer; YOU? tag', draw(lt, d, t) {
    A.bg('#E4F1FF', '#C9E0FB'); A.rays(540, 760, 'rgba(255,255,255,0.4)', 14, t);
    A.closeup(540, 760, 260, { mood: 'smile', look: [0, 0.1], blink: blink(t, 4), tilt: -0.08 });
    A.tag('YOU?', 540, 1165, pop(lt, Wd('you', 8) - s0 - 0.04), YEL);
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('you', 8), 'pop', { gain: 0.4 });
  add({ id: 'S09b', at: fo, cam: [500, 800], zoom: 0.05, note: 'dark room, the door glows bright; he leans toward it, sly, about to sneeze', draw(lt, d, t) {
    sunDoor(160, 900, 220, 1900, t, eo(seg(lt, 0, 0.6)));
    A.closeup(480, 820, 240, { mood: 'sus', look: [0.4, -0.3], blink: 0, noMouth: true, tilt: -0.1, fx: windFx(eo(seg(lt, 0.2, 0.9))) });
  } });
  cue(fo, 'whoosh', { gain: 0.35 });
  add({ id: 'S10', at: lp, cam: [500, 760], zoom: 0.0, note: 'loop: back to the frame-0 picture', draw(lt, d, t) { opening(0, t); } }); }

  return { shots: S, cues: CUES };
}
