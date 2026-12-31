// WHY YOU FEEL YOUR PHONE BUZZ WHEN IT DIDN'T. Phantom vibrations: 68% of 169 hospital staff (Rothberg, BMJ 2010),
// 90% of phone owners (Rosenberg 2015, PsyBlog). Probably clothes rubbing or a muscle twitch (BMJ "candidate sensations";
// CBS Minnesota: Drouin, Schrater); skin is bad at telling where a buzz comes from; the brain guesses "text".
// Off vibrate stopped it for 27 of 36 who tried (BMJ). Opening style "object": frame 0 = a big jeans pocket with a buzzing phone.
import { ctx, clamp, lerp, seg, eo, eio, eob, L, Le, Wd, TAU } from './core/lib.js';
import * as K from './core/kit.js';
import * as A from './core/acts.js';
import { gog } from './core/gog.js';
const { P } = K, INK = '#141414';
const JEAN = '#4F7FC8', JEAND = '#3A64A6', STITCH = '#F2B544', PH = '#3B4252', SCR = '#BFE6F7', MUS = '#F28C8C', OK = '#3FB66B', NO = '#E8433A', YEL = '#FFD43B';
const st = (w = K.LW, c = INK) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
const fl = (c) => { ctx.fillStyle = c; ctx.fill(); };
const at = (x, y, s, r, f) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s); f(); ctx.restore(); };
const shk = (t, a) => [Math.sin(t * 71) * a, Math.cos(t * 59) * a * 0.6];

/** dot eyes + mouth for props. mood: happy | sly | laugh | wow | sad | flat */
function face(x, y, s, mood = 'happy', look = [0, 0]) {
  at(x, y, s, 0, () => {
    for (const ex of [-26, 26]) {
      if (mood === 'laugh') { ctx.beginPath(); ctx.arc(ex, 4, 11, Math.PI * 1.1, Math.PI * 1.9); st(6); continue; }
      ctx.beginPath(); ctx.arc(ex + look[0] * 4, look[1] * 4, mood === 'wow' ? 11 : 9, 0, TAU); fl(INK);
      ctx.beginPath(); ctx.arc(ex + look[0] * 4 - 3, look[1] * 4 - 3, 3.2, 0, TAU); fl('#fff');
      if (mood === 'sly') { ctx.beginPath(); ctx.moveTo(ex - 14, -18 + (ex < 0 ? -4 : 4)); ctx.lineTo(ex + 14, -18 + (ex < 0 ? 4 : -4)); st(5); }
      if (mood === 'flat') { ctx.beginPath(); ctx.moveTo(ex - 14, -8); ctx.lineTo(ex + 14, -8); st(6); }
    }
    for (const ex of [-44, 44]) { ctx.beginPath(); ctx.ellipse(ex, 22, 12, 7, 0, 0, TAU); fl('rgba(255,140,150,0.55)'); }
    ctx.beginPath();
    if (mood === 'sad') { ctx.arc(0, 34, 13, 1.15 * Math.PI, 1.85 * Math.PI); st(6); }
    else if (mood === 'wow') { ctx.ellipse(0, 26, 9, 12, 0, 0, TAU); fl(INK); }
    else if (mood === 'laugh') { ctx.moveTo(-22, 14); ctx.quadraticCurveTo(0, 50, 22, 14); ctx.closePath(); fl('#7A2A2E'); st(5); }
    else if (mood === 'sly') { ctx.moveTo(-20, 18); ctx.quadraticCurveTo(6, 34, 24, 12); st(6); }
    else if (mood === 'flat') { ctx.moveTo(-16, 24); ctx.lineTo(16, 24); st(6); }
    else { ctx.arc(0, 14, 15, 0.15 * Math.PI, 0.85 * Math.PI); st(6); }
  });
}
/** zig-zag buzz marks on both sides of (x, y); p 0..1 strength */
function buzz(x, y, w, h, t, p = 1) {
  if (p <= 0) return;
  for (const sd of [-1, 1]) for (let k = 0; k < 2; k++) {
    const ox = x + sd * (w / 2 + 40 + k * 46 + 6 * Math.sin(t * 40 + k)), a = p * (0.6 + 0.4 * Math.abs(Math.sin(t * 25 + k + sd)));
    ctx.save(); ctx.globalAlpha = Math.min(1, a); ctx.beginPath();
    for (let i = 0; i <= 6; i++) { const yy = y - h * 0.32 + (h * 0.64) * i / 6; ctx.lineTo(ox + (i % 2 ? 14 : -14) * sd, yy); }
    st(9); ctx.restore();
  }
}
/** a phone, front view, centre (x, y); screen: 'face' | 'zero' | 'toggle'; tog 0 (on) .. 1 (off) */
function phone(x, y, s = 1, r = 0, o = {}) {
  const { mood = 'happy', look = [0, 0], screen = 'face', tog = 0 } = o;
  if (s <= 0) return;
  at(x, y, s, r, () => {
    K.rrect(-150, -290, 300, 580, 56, PH, 8);
    K.rrect(-122, -250, 244, 480, 34, SCR, 6);
    K.rrect(-34, -272, 68, 12, 6, '#20242C', 0);
    if (screen === 'face') face(0, -10, 1.35, mood, look);
    if (screen === 'zero') { K.label('0', 0, -70, 190, INK); K.label('NEW', 0, 70, 64, INK); face(0, 160, 0.7, mood); }
    if (screen === 'toggle') {
      K.label('VIBRATE', 0, -120, 46, INK);
      const on = 1 - tog, kx = lerp(-44, 44, on);
      K.rrect(-92, -30, 184, 96, 48, on > 0.5 ? OK : '#AEB6C2', 6);
      K.circ(kx, 18, 38, '#FFFFFF', 6);
      face(0, 160, 0.7, mood);
    }
  });
}
/** big jeans thigh with a waistband, filling the frame */
function jeans(cx, cy, s = 1, o = {}) {
  const { mood = null, look = [0, 0] } = o;
  at(cx, cy, s, 0, () => {
    K.rrect(-430, -520, 860, 1500, 120, JEAN, 8);
    K.rrect(-470, -620, 940, 150, 40, JEAND, 8);
    K.rrect(-60, -606, 120, 122, 20, JEAN, 6);
    ctx.save(); ctx.setLineDash([18, 14]); ctx.beginPath(); ctx.moveTo(-420, -464); ctx.lineTo(420, -464); st(5, STITCH);
    ctx.beginPath(); ctx.moveTo(-300, 980); ctx.lineTo(-300, 180); st(5, STITCH); ctx.restore();
    if (mood) face(30, 480, 2.6, mood, look);
  });
}
/** the pocket front panel (drawn over the phone so it looks tucked in) */
function pocketFront(cx, cy, s = 1) {
  at(cx, cy, s, 0, () => {
    ctx.beginPath(); ctx.moveTo(-330, -470); ctx.quadraticCurveTo(-40, -380, 40, -60); ctx.lineTo(330, -60); ctx.lineTo(330, 300); ctx.lineTo(-330, 300); ctx.closePath(); fl(JEAN);
    ctx.beginPath(); ctx.moveTo(-330, -470); ctx.quadraticCurveTo(-40, -380, 40, -60); ctx.lineTo(330, -60); st(8);
    ctx.save(); ctx.setLineDash([18, 14]); ctx.beginPath(); ctx.moveTo(-330, -430); ctx.quadraticCurveTo(-70, -350, 0, -30); ctx.lineTo(330, -30); st(5, STITCH); ctx.restore();
    K.circ(40, -60, 16, STITCH, 5);
  });
}
/** a tiny cute muscle (pink bean with stripes) */
function muscle(x, y, s, t, tw = 0, mood = 'happy') {
  if (s <= 0) return;
  const j = tw > 0 ? shk(t, 10 * tw) : [0, 0];
  at(x + j[0], y + j[1], s * (1 + 0.12 * tw * Math.abs(Math.sin(t * 30))), 0, () => {
    K.ell(0, 0, 150, 92, MUS, 7);
    for (const dx of [-80, -30, 20, 70]) { ctx.beginPath(); ctx.moveTo(dx, -70); ctx.quadraticCurveTo(dx + 14, 0, dx, 70); st(4, '#D96A6A'); }
    face(0, -4, 0.9, mood);
  });
}
function bubble(x, y, s, k = 1) {   // a text-message bubble with three dots
  if (k <= 0) return;
  at(x, y, s * k, 0, () => {
    ctx.beginPath(); ctx.roundRect(-150, -95, 300, 190, 70); ctx.moveTo(-90, 90); ctx.lineTo(-130, 150); ctx.lineTo(-40, 92); fl(OK);
    ctx.beginPath(); ctx.roundRect(-150, -95, 300, 190, 70); st(8);
    for (const dx of [-70, 0, 70]) K.circ(dx, 0, 22, '#fff', 0);
  });
}
function think(x, y, w, h, k) {      // a thought cloud with two little puffs toward the lower left
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  K.circ(-w * 0.45, h * 0.72, 22, '#fff', 6); K.circ(-w * 0.36, h * 0.55, 34, '#fff', 6);
  K.rrect(-w / 2 + 40, -h / 2, w - 40, h * 0.9, 110, '#fff', 7);
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const pop = (lt, at, dur = 0.22) => (lt < at ? 0 : eob(seg(lt, at, at + dur)));
  const blink = (t, k = 0) => { const ph = (t + k * 1.3) % 3.1; return ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0; };

  // frame 0 and the loop: the big jeans pocket, a phone peeking out, buzzing hard
  const opening = (lt, t, buzzK, mood = 'wow') => {
    A.bg('#EAF2FB', '#C9DDF0');
    jeans(540, 900, 1);
    const j = buzzK > 0 ? shk(t, 9 * buzzK) : [0, 0];
    phone(520 + j[0], 700 + j[1], 1.12, -0.12, { mood, look: [0, -0.4] });
    buzz(520, 600, 320, 420, t, buzzK);
    pocketFront(540, 1100, 1);
  };

  // 1 · "Your phone BUZZED. Except it didn't."
  add({ id: 'S01', at: 0, cam: [540, 760], zoom: 0.06, note: 'frame 0: huge jeans pocket, phone peeking out, buzzing (wow face); on "didn\'t" it stops, sly face, red X', draw(lt, d, t) {
    const dn = Wd('didn', 0), on = lt < dn - 0.05;
    opening(lt, t, on ? 1 : 0, on ? 'wow' : 'sly');
    const x = pop(lt, dn); if (x) at(800, 360, x, 0, () => { K.circ(0, 0, 70, NO, 7); ctx.beginPath(); ctx.moveTo(-28, -28); ctx.lineTo(28, 28); ctx.moveTo(28, -28); ctx.lineTo(-28, 28); st(14, '#fff'); });
  } });
  cue(0.0, 'vbuzz', { gain: 0.5, dur: 0.5 }); cue(0.55, 'vbuzz', { gain: 0.45, dur: 0.5 }); cue(Wd('didn', 0), 'boing', { gain: 0.5 });

  // 2 · "You check. Nothing. Not one text."
  { const s0 = cut(1);
  add({ id: 'S02', at: s0, cam: [540, 760], zoom: 0.05, note: 'hero head close at bottom left peeking at a big phone: "0 NEW" on "Nothing"; crossed-out text bubble on "text"', draw(lt, d, t) {
    const no = Wd('Nothing', 1) - s0, tx = Wd('text', 1) - s0;
    A.bg('#EEF5FB', '#D3E5F2');
    const up = eo(seg(lt, 0, 0.35));
    phone(640, lerp(1200, 720, up), 1.2, 0.08, { screen: lt > no - 0.05 ? 'zero' : 'face', mood: lt > no ? 'sad' : 'happy' });
    A.closeup(260, 1080, 150, { mood: lt < no ? 'think' : 'sus', look: [1, -0.6], blink: blink(t, 1) });
    const b = pop(lt, tx - 0.05);
    if (b) { bubble(300, 420, 0.8, b); ctx.save(); ctx.globalAlpha = Math.min(1, b); ctx.beginPath(); ctx.moveTo(170, 330); ctx.lineTo(430, 520); st(18, NO); ctx.restore(); }
  } });
  cue(s0, 'whoosh', { gain: 0.45 }); cue(Wd('Nothing', 1), 'tock', { gain: 0.5 }); cue(Wd('text', 1), 'pop', { gain: 0.5 }); }

  // 3 · "Up to nine in ten phone owners get this."
  { const s0 = cut(2);
  add({ id: 'S03', at: s0, cam: [540, 820], zoom: 0.05, note: 'ten phones in two rows pop in; nine buzz, one sleeps; 9 IN 10 tag on "ten"', draw(lt, d, t) {
    const nn = Wd('nine', 2) - s0, tn = Wd('ten', 2) - s0;
    A.bg('#FCF0C6', '#F4DA88');
    if (lt > nn - 0.1) for (const i of [0, 4, 5, 9]) { const x = 220 + (i % 5) * 150, y = 640 + Math.floor(i / 5) * 360; buzz(x, y, 100, 240, t + i * 0.3, 0.5); }
    for (let i = 0; i < 10; i++) {
      const r = Math.floor(i / 5), c = i % 5, x = 220 + c * 150, y = 640 + r * 360;
      const k = pop(lt, 0.05 + i * 0.05); if (!k) continue;
      const bz = i !== 7 && lt > nn - 0.1, j = bz ? shk(t + i, 5) : [0, 0];
      phone(x + j[0], y + j[1], 0.4 * k, (i % 2 ? 0.08 : -0.08), { mood: i === 7 ? 'flat' : (bz ? 'wow' : 'happy') });
      
    }
    const g = pop(lt, tn - 0.05); if (g) A.tag('9 IN 10', 540, 330, g, YEL);
  } });
  cue(s0, 'whoosh', { gain: 0.45 }); cue(Wd('nine', 2), 'vbuzz', { gain: 0.4, dur: 0.8 }); cue(Wd('ten', 2), 'pop', { gain: 0.6 }); }

  // 4 · "So what buzzed? Probably your pants."
  { const s0 = cut(3);
  add({ id: 'S04', at: s0, cam: [540, 820], zoom: 0.06, note: 'empty jeans (no phone) with a face: "?" on "buzzed"; on "pants" the jeans turn sly, wiggle and buzz, PANTS! tag', draw(lt, d, t) {
    const bz = Wd('buzzed', 3) - s0, pt = Wd('pants', 3) - s0;
    A.bg('#EAF7EE', '#CDEBD6');
    const wig = lt > pt ? Math.sin((lt - pt) * 22) * 10 * Math.exp(-(lt - pt) * 2) : 0;
    ctx.save(); ctx.translate(wig, 0);
    jeans(540, 600, 0.8, { mood: lt > pt ? 'sly' : 'wow', look: [0, -0.5] });
    pocketFront(540, 760, 0.8);
    ctx.restore();
    const q = pop(lt, bz); if (q && lt < pt) K.mark('?', 800, 380, q);
    if (lt > pt) { buzz(540, 1000, 700, 380, t, 0.8); A.tag('PANTS!', 540, 300, pop(lt, pt), YEL); }
  } });
  cue(s0, 'whoosh', { gain: 0.45 }); cue(Wd('buzzed', 3), 'boing', { gain: 0.45 }); cue(Wd('pants', 3), 'slide', { gain: 0.5, dur: 0.4 }); }

  // 5 · "Or one tiny muscle twitch."
  { const s0 = cut(4);
  add({ id: 'S05', at: s0, cam: [540, 760], zoom: 0.07, note: 'close on the thigh: a round peek-window opens on "tiny", a cute muscle inside twitches on "twitch" with burst lines', draw(lt, d, t) {
    const tn = Wd('tiny', 4) - s0, tw = Wd('twitch', 4) - s0;
    A.bg('#EAF2FB', '#C9DDF0');
    jeans(540, 420, 1.3);
    const o = eo(seg(lt, 0.0, tn + 0.1));
    if (o > 0) {
      ctx.save(); ctx.beginPath(); ctx.arc(540, 780, 300 * o, 0, TAU); ctx.clip();
      ctx.fillStyle = '#FFD9CC'; ctx.fillRect(200, 440, 680, 680);
      muscle(540, 790, 1.15, t, lt > tw - 0.05 ? 1 : 0, lt > tw ? 'wow' : 'happy');
      ctx.restore(); ctx.beginPath(); ctx.arc(540, 780, 300 * o, 0, TAU); st(10);
    }
    if (lt > tw - 0.05) { K.burst(540, 780, 1.3, seg(lt, tw, tw + 0.35)); buzz(540, 780, 560, 300, t, 1); }
  } });
  cue(s0, 'whoosh', { gain: 0.45 }); cue(Wd('tiny', 4) - 0.2, 'pop', { gain: 0.45 }); cue(Wd('twitch', 4), 'boing', { gain: 0.55 }); cue(Wd('twitch', 4) + 0.1, 'vbuzz', { gain: 0.35, dur: 0.4 }); }

  // 6 · "Your skin mixes them up with your phone."
  { const s0 = cut(5);
  add({ id: 'S06', at: s0, cam: [540, 760], zoom: 0.05, note: 'hero big, confused; a buzzing muscle (left) and a buzzing phone (right) above him; "=" pops on "mixes", "?" on "phone"', draw(lt, d, t) {
    const mx = Wd('mixes', 5) - s0, ph = Wd('phone', 5) - s0;
    A.bg('#EEF5FB', '#D3E5F2');
    A.closeup(540, 900, 215, { mood: lt < mx ? 'think' : 'sus', look: [lt < ph ? -0.8 : 0.8, -0.9], blink: blink(t, 3), tilt: lt > mx ? 0.12 : -0.05 });
    const a = pop(lt, 0.05), b = pop(lt, 0.2);
    muscle(300, 420, 0.6 * a, t, 1, 'happy'); buzz(300, 420, 180, 140, t, a * 0.6);
    phone(780, 420, 0.46 * b, 0.1, { mood: 'happy' }); buzz(780, 420, 140, 280, t + 0.5, b * 0.6);
    const e = pop(lt, mx); if (e) at(540, 420, e, 0, () => { K.rrect(-70, -44, 140, 30, 12, YEL, 6); K.rrect(-70, 14, 140, 30, 12, YEL, 6); });
    const q = pop(lt, ph - 0.05); if (q) K.mark('?', 540, 250, q * 0.9);
  } });
  cue(s0, 'whoosh', { gain: 0.45 }); cue(Wd('mixes', 5), 'pop', { gain: 0.5 }); cue(Wd('phone', 5), 'boing', { gain: 0.4 }); }

  // 7 · "And your brain loves one guess. A text!"
  { const s0 = cut(6);
  add({ id: 'S07', at: s0, cam: [540, 760], zoom: 0.05, note: 'hero grins, a thought cloud grows on "brain" with typing dots; a green text bubble with a red 1 pops on "text", sparkles', draw(lt, d, t) {
    const br = Wd('brain', 6) - s0, tx = Wd('text', 6) - s0;
    A.bg('#FCF0C6', '#F4DA88');
    A.closeup(330, 960, 200, { mood: lt < tx ? 'smile' : 'happy', look: [0.8, -1], blink: blink(t, 4), bob: lt > tx ? 10 * Math.abs(Math.sin((lt - tx) * 9)) : 0 });
    const c = pop(lt, br - 0.1, 0.3); think(620, 470, 520, 360, c);
    if (c && lt < tx) { const dd = Math.floor((lt * 4) % 4); for (let i = 0; i < 3; i++) K.circ(560 + i * 80, 440, 18, i < dd ? INK : '#C9CED8', 0); }
    const b = pop(lt, tx - 0.05);
    if (b) { bubble(640, 430, 1.0, b); at(780, 330, b, 0, () => { K.circ(0, 0, 44, NO, 6); K.label('1', 0, 4, 58, '#fff'); }); K.sparkles(640, 430, 1.4, seg(lt, tx, tx + 0.6)); }
  } });
  cue(s0, 'whoosh', { gain: 0.45 }); cue(Wd('brain', 6), 'sparkle', { gain: 0.35, dur: 0.4 }); cue(Wd('text', 6), 'bell', { gain: 0.5 }); }

  // 8 · "Want it gone? Turn off vibrate."
  { const s0 = cut(7);
  add({ id: 'S08', at: s0, cam: [540, 760], zoom: 0.06, note: 'big phone, VIBRATE switch on (green) and buzzing; switch flips off on "off", buzzing stops, phone smiles; hero peeks in', draw(lt, d, t) {
    const of = Wd('off', 7) - s0;
    A.bg('#EAF7EE', '#CDEBD6');
    const tg = eio(seg(lt, of - 0.05, of + 0.2)), on = tg < 0.5, j = on ? shk(t, 6) : [0, 0];
    phone(560 + j[0], 760 + j[1], 1.4, 0, { screen: 'toggle', tog: tg, mood: on ? 'wow' : 'happy' });
    buzz(560, 760, 420, 600, t, on ? 0.9 : 0);
    A.closeup(240, 1170, 115, { mood: on ? 'sus' : 'smile', look: [1, -1], blink: blink(t, 5) });
  } });
  cue(s0, 'whoosh', { gain: 0.45 }); cue(s0 + 0.1, 'vbuzz', { gain: 0.35, dur: 0.6 }); cue(Wd('off', 7), 'zip', { gain: 0.55 }); }

  // 9 · "In one study, that worked for three in four."
  { const s0 = cut(8);
  add({ id: 'S09', at: s0, cam: [540, 800], zoom: 0.05, note: 'four phones buzz; from "three" three of them go calm with green checks, one keeps buzzing; 3 IN 4 tag on "four"', draw(lt, d, t) {
    const th = Wd('three', 8) - s0, fo = Wd('four', 8) - s0;
    A.bg('#EEF5FB', '#D3E5F2');
    if (pop(lt, 0.23)) buzz(810, 820, 110, 280, t + 3, 0.6);
    for (let i = 0; i < 4; i++) {
      const x = 270 + i * 180, y = 820, calm = i < 3 && lt > th + i * 0.08, j = calm ? [0, 0] : shk(t + i, 5);
      phone(x + j[0], y + j[1], 0.45 * pop(lt, 0.05 + i * 0.06), 0, { mood: calm ? 'happy' : 'wow' });
      
      if (calm) at(x, y - 240, pop(lt, th + i * 0.08), 0, () => { K.circ(0, 0, 44, OK, 6); ctx.beginPath(); ctx.moveTo(-20, 2); ctx.lineTo(-5, 18); ctx.lineTo(22, -16); st(10, '#fff'); });
    }
    const g = pop(lt, fo - 0.05); if (g) A.tag('3 IN 4', 540, 330, g, YEL);
  } });
  cue(s0, 'whoosh', { gain: 0.45 }); cue(Wd('three', 8), 'pop', { gain: 0.45 }); cue(Wd('four', 8), 'bell', { gain: 0.45 }); }

  // 10 · "So, how many fake buzzes today? Oh, wait. There's one."
  { const s0 = cut(9), oh = Wd('Oh', 9), lp = Wd('There', 9) - 0.06;
  add({ id: 'S10', at: s0, cam: [540, 780], zoom: 0.05, note: 'hero points at you, FAKE BUZZES? tag; on "Oh" he goes shocked, looking down, buzz lines at his hip', draw(lt, d, t) {
    const ohl = oh - s0, fk = Wd('fake', 9) - s0;
    A.bg('#FCF0C6', '#F4DA88');
    gog({ x: 420, y: 1900, s: 1.6, view: 'front', pose: lt < ohl ? 'point' : 'shocked', mood: lt < ohl ? 'sus' : 'shock', look: lt < ohl ? [0, 0] : [0.3, 1], blink: lt < ohl ? blink(t, 6) : 0 });
    const q = pop(lt, fk - 0.05); if (q && lt < ohl) A.tag('FAKE BUZZES?', 540, 300, q * 0.85, YEL);
    if (lt > ohl) { K.mark('!', 830, 420, pop(lt, ohl)); buzz(420, 1500, 500, 200, t, 0.8); }
  } });
  add({ id: 'S11', at: lp, cam: [540, 760], zoom: 0.0, note: 'loop: back to the frame-0 pocket buzzing on "There\'s one."', draw(lt, d, t) { opening(lt, t, 1, 'wow'); } });
  cue(s0, 'whoosh', { gain: 0.45 }); cue(Wd('fake', 9), 'pop', { gain: 0.45 }); cue(oh, 'vbuzz', { gain: 0.5, dur: 0.5 }); cue(lp, 'whoosh', { gain: 0.4 }); cue(lp + 0.15, 'vbuzz', { gain: 0.45, dur: 0.5 }); }

  return { shots: S, cues: CUES };
}
