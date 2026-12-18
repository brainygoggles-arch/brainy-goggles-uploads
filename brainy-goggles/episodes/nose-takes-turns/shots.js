// BREATHE IN. ONE SIDE IS BLOCKED, RIGHT? The nasal cycle: one big nose, two nostrils that take turns.
// Opening style "object" (test simple-first-second): frame 0 is the nose already doing it, one side pulling air, one side puffed shut.
import { ctx, clamp, lerp, seg, eo, eio, eob, L, Wd, T, TAU } from './core/lib.js';
import * as K from './core/kit.js';
import * as A from './core/acts.js';
import { gog } from './core/gog.js';
const { P } = K, INK = '#141414';
const SKIN = '#FFC4B0', SKIN2 = '#F6A992', SWELL = '#F27E93', HOLE = '#3A1F2B', AIR = '#8FD3FF';

// ---------- the nose (front view). l / r = how swollen each side is (0 open … 1 shut), side = viewer's left / right
function noseShape(cx, cy, s) {
  const parts = [(c) => c.roundRect(cx - 95 * s, cy - 560 * s, 190 * s, 600 * s, 90 * s), (c) => c.ellipse(cx, cy + 20 * s, 205 * s, 185 * s, 0, 0, TAU),
    (c) => c.ellipse(cx - 215 * s, cy + 95 * s, 125 * s, 115 * s, 0, 0, TAU), (c) => c.ellipse(cx + 215 * s, cy + 95 * s, 125 * s, 115 * s, 0, 0, TAU)];
  for (const pass of [0, 1]) for (const p of parts) { ctx.beginPath(); p(ctx); if (pass === 0) { ctx.lineWidth = 2 * K.LW * Math.max(1, s * 0.8); ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke(); } else { ctx.fillStyle = SKIN; ctx.fill(); } }
  ctx.globalAlpha = 0.55; K.ell(cx - 60 * s, cy - 40 * s, 55 * s, 38 * s, '#FFE6DC', 0, -0.4); ctx.globalAlpha = 1;          // shine
  ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.ellipse(cx, cy + 150 * s, 150 * s, 40 * s, 0, 0, Math.PI); ctx.fillStyle = SKIN2; ctx.fill(); ctx.globalAlpha = 1;
}
function nostril(x, y, s, sw, sx) {           // sx = -1 left, 1 right (tilt)
  const rx = 78 * s, ry = 46 * s, rot = sx * 0.38, lw = 5 * Math.max(1, s * 0.7);
  K.ell(x, y, rx, ry, SWELL, lw, rot);
  const k = 1 - 0.9 * clamp(sw);
  if (k > 0.02) { ctx.beginPath(); ctx.ellipse(x, y, rx * k * 0.92, ry * k * 0.88, rot, 0, TAU); ctx.fillStyle = HOLE; ctx.fill(); }
  if (sw > 0.05) { ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); ctx.clip();       // puffy bumps of the swollen lining
    for (const [a, b] of [[-0.6, -0.5], [0.55, 0.45], [0, 0.75]]) { ctx.beginPath(); ctx.arc(x + a * rx, y + b * ry, (20 + 22 * sw) * s, 0, TAU); ctx.fillStyle = '#F89AAA'; ctx.fill(); ctx.lineWidth = 3 * s; ctx.strokeStyle = 'rgba(20,20,20,0.35)'; ctx.stroke(); }
    ctx.restore(); ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke(); }
}
function air(x, y, s, f, t, len = 520) {      // air streams rising into a nostril at (x, y); f = flow 0..1
  if (f <= 0.02) return;
  const n = Math.round(1 + 3.4 * f);
  for (let i = 0; i < n; i++) {
    const u = (i / Math.max(1, n - 1) - 0.5), x0 = x + u * 260 * s, y0 = y + len * s, sp = 260 + 700 * f;
    ctx.save(); ctx.setLineDash([42 * s, 30 * s]); ctx.lineDashOffset = t * sp + i * 37;
    for (const [lw, c] of [[16 * s, INK], [9 * s, AIR]]) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 + u * 40 * s, y + len * s * 0.45, x + u * 30 * s, y + 20 * s); ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.stroke(); }
    ctx.restore();
  }
}
function nose({ x = 540, y = 760, s = 1.6, l = 0, r = 1, t = 0, fl = null, fr = null, airLen = 520 }) {
  noseShape(x, y, s);
  const lx = x - 120 * s, rx = x + 120 * s, ny = y + 150 * s;
  nostril(lx, ny, s, l, -1); nostril(rx, ny, s, r, 1);
  air(lx, ny, s, fl === null ? 1 - l : fl, t, airLen); air(rx, ny, s, fr === null ? 1 - r : fr, t, airLen);
}
const tag = (txt, x, y, k, fill = '#FFD43B', sc = 1) => { if (k > 0) A.tag(txt, x, y, k * sc, fill); };
function clock(x, y, r, a) {
  K.circ(x, y, r, '#fff', 10); for (let i = 0; i < 12; i++) { const q = i * TAU / 12; K.line([[x + Math.cos(q) * r * 0.8, y + Math.sin(q) * r * 0.8], [x + Math.cos(q) * r * 0.9, y + Math.sin(q) * r * 0.9]], 8); }
  K.line([[x, y], [x + Math.cos(a / 12 - Math.PI / 2) * r * 0.45, y + Math.sin(a / 12 - Math.PI / 2) * r * 0.45]], 16);
  K.line([[x, y], [x + Math.cos(a - Math.PI / 2) * r * 0.72, y + Math.sin(a - Math.PI / 2) * r * 0.72]], 10); K.circ(x, y, 14, INK, 0);
}
const heroNose = (k = 1.25) => A.nose(k, SKIN);

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const pop = (lt, at, dur = 0.22) => (lt < at ? 0 : eob(seg(lt, at, at + dur)));
  const blink = (t, k = 0) => { const ph = (t + k * 1.3) % 3.1; return ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0; };
  const wh = (t, g = 0.45) => cue(t, 'whoosh', { gain: g });

  // 0 · frame 0: the nose is already doing it. Left side pulls air, right side puffed shut.
  add({ id: 'S00', at: 0, cam: [540, 820], zoom: 0.06, note: 'huge nose, left nostril sucks air in, right one swollen shut; sniff at 0.0', draw(lt, d, t) {
    A.bg('#D9F2E6', '#B9E4CF');
    const sq = 1 + 0.03 * Math.sin(Math.min(lt, 1) * Math.PI);
    nose({ x: 540, y: 780, s: 1.62 * sq, l: 0, r: 0.92, t, fl: 1, fr: 0, airLen: 150 });
  } });
  cue(0.0, 'inhale', { gain: 0.8 });

  // 1 · close on the shut side: BLOCKED on "blocked"
  { const st = cut(1), bl = Wd('blocked', 1) - st;
  add({ id: 'S01', at: st, cam: [700, 860], zoom: 0.08, note: 'closer on the right nostril: puffs shut, BLOCKED on "blocked"', draw(lt, d, t) {
    A.bg('#FCE3D6', '#F8CDBA');
    const sw = 0.75 + 0.2 * eob(seg(lt, bl - 0.1, bl + 0.2)) + 0.03 * Math.sin(t * 9);
    nose({ x: 330, y: 520, s: 2.6, l: 0, r: sw, t, fl: 0.9, fr: 0, airLen: 110 });
    tag('BLOCKED', 700, 260, pop(lt, bl), '#FF8A80', 1.15);
  } });
  wh(st); cue(Wd('blocked', 1), 'thud', { gain: 0.6 }); }

  // 2 · in a few hours: the hero watches the clock race
  { const st = cut(2);
  add({ id: 'S02', at: st, cam: [540, 760], zoom: 0.07, note: 'hero close-up, wall clock hands race (hours fly by)', draw(lt, d, t) {
    A.bg('#E4E9FB', '#CBD5F5');
    clock(760, 520, 230, lt * 26);
    A.closeup(330, 880, 330, { view: 'q34', mood: 'think', look: [0.9, -0.8], blink: blink(t, 1), fx: () => heroNose(1.1) });
  } });
  wh(st); for (let i = 0; i < 4; i++) cue(st + 0.1 + i * 0.22, 'tock', { gain: 0.45 }); }

  // 3 · the swap: on "OTHER" the swelling jumps sides (second surprise, about 4 s)
  { const st = cut(3), ot = Wd('other', 3) - st;
  add({ id: 'S03', at: st, cam: [540, 820], zoom: 0.07, note: 'same huge nose: on "other" right opens, left swells shut; SWITCHED tag', draw(lt, d, t) {
    A.bg('#FFF1C9', '#FBE39A');
    const u = eio(seg(lt, ot - 0.15, ot + 0.35));
    nose({ x: 540, y: 780, s: 1.62, l: u * 0.92, r: (1 - u) * 0.92, t, fl: 1 - u, fr: u, airLen: 150 });
    tag('SWITCHED!', 540, 210, pop(lt, ot + 0.25), '#9BE7A8', 1.05);
  } });
  wh(st); cue(Wd('other', 3), 'boing', { gain: 0.6 }); }

  // 4 · your nose takes turns: the nose ping-pongs, hero amazed
  { const st = cut(4), tu = Wd('turns', 4) - st;
  add({ id: 'S04', at: st, cam: [540, 800], zoom: 0.06, note: 'nose ping-pongs sides (time-lapse), hero shock then happy, TAKES TURNS on "turns"', draw(lt, d, t) {
    A.bg('#F2E1FA', '#E0C6F2');
    const ph = Math.sin(lt * 5.2), l = clamp(0.5 + 0.7 * ph) * 0.92, r = clamp(0.5 - 0.7 * ph) * 0.92;
    nose({ x: 650, y: 560, s: 1.15, l, r, t, airLen: 420 });
    A.closeup(260, 1010, 250, { view: 'q34', mood: lt < tu ? 'shock' : 'happy', look: [0.9, -0.7], blink: blink(t, 2), fx: () => heroNose(1.1) });
    tag('TAKES TURNS', 650, 170, pop(lt, tu - 0.05), '#FFD43B', 0.95);
  } });
  wh(st); cue(Wd('takes', 4), 'pop', { gain: 0.5 }); cue(Wd('turns', 4), 'pop', { gain: 0.6 }); }

  // 5 · inside one side, the soft lining puffs up (the nostril itself stays on screen)
  { const st = cut(5), pu = Wd('puffs', 5) - st;
  add({ id: 'S05', at: st, cam: [540, 760], zoom: 0.09, note: 'extreme close on one nostril: lining swells slowly, then puffs on "puffs"', draw(lt, d, t) {
    A.bg('#FFE0E6', '#FBC4D0');
    const sw = 0.15 + 0.25 * seg(lt, 0, pu) + 0.5 * eob(seg(lt, pu, pu + 0.3)) + 0.02 * Math.sin(t * 10);
    nose({ x: 860, y: 300, s: 3.6, l: sw, r: 0, t, fl: 1 - sw, fr: 0, airLen: 100 });
    tag('PUFF!', 300, 1080, pop(lt, pu), '#FF9EB0', 1.0);
  } });
  wh(st); cue(Wd('puffs', 5), 'boing', { gain: 0.55 }); }

  // 6 · so less air gets through: a thin trickle squeezes in
  { const st = cut(6), le = Wd('less', 6) - st;
  add({ id: 'S06', at: st, cam: [540, 820], zoom: 0.06, note: 'the puffed side: only a thin air stream squeezes in, LESS AIR', draw(lt, d, t) {
    A.bg('#E1EEF9', '#C6DEF2');
    nose({ x: 820, y: 420, s: 2.7, l: 0.85, r: 0, t, fl: lt < le ? 0.5 : 0.12, fr: 0, airLen: 140 });
    tag('LESS AIR', 330, 230, pop(lt, le), '#BFE3FF', 1.05);
  } });
  wh(st); cue(Wd('less', 6), 'hiss', { gain: 0.3, dur: 0.6 }); }

  // 7 · the other side opens up: wide hole, a rush of air
  { const st = cut(7), op = Wd('opens', 7) - st;
  add({ id: 'S07', at: st, cam: [540, 820], zoom: 0.08, note: 'other nostril opens wide on "opens", big rush of air, sparkles', draw(lt, d, t) {
    A.bg('#DDF5E4', '#BFEACC');
    const sw = 0.7 * (1 - eob(seg(lt, op - 0.1, op + 0.3)));
    nose({ x: 260, y: 420, s: 2.7, l: 0, r: sw, t, fl: 0, fr: 1 - sw, airLen: 140 });
    if (lt > op) K.sparkles(880, 980, 1.2, seg(lt, op, op + 0.6));
    tag('OPEN', 760, 230, pop(lt, op + 0.05), '#9BE7A8', 1.1);
  } });
  wh(st); cue(Wd('opens', 7), 'inhale', { gain: 0.6 }); }

  // 8 · you don't notice: hero on his phone, no idea
  { const st = cut(8);
  add({ id: 'S08', at: st, cam: [520, 800], zoom: 0.07, note: 'hero scrolls his phone, calm, no idea', draw(lt, d, t) {
    A.bg('#FFF3D9', '#FDE3AE');
    A.closeup(470, 820, 360, { view: 'q34', mood: 'smile', look: [0.5, 0.9], blink: blink(t, 3), fx: () => heroNose(1.2) });
    ctx.save(); ctx.translate(940, 1170); ctx.rotate(-0.25); K.rrect(-120, -210, 240, 420, 40, '#2D2F3A', 8); K.rrect(-98, -180, 196, 340, 20, '#BFE6F7', 0);
    ctx.save(); ctx.beginPath(); ctx.rect(-98, -180, 196, 340); ctx.clip(); for (let i = 0; i < 4; i++) K.rrect(-80, -190 + ((i * 110 + lt * 160) % 440), 160, 70, 14, '#fff', 0); ctx.restore(); ctx.restore();
  } });
  wh(st); cue(st + 0.2, 'pop', { gain: 0.35 }); }

  // 9 · about the same air: two streams fill one meter that stays full while the sides swap
  { const st = cut(9), sa = Wd('same', 9) - st;
  add({ id: 'S09', at: st, cam: [540, 820], zoom: 0.05, note: 'nose swaps sides, the air meter stays full; SAME AIR on "same"', draw(lt, d, t) {
    A.bg('#E7E2FB', '#D2C8F6');
    const ph = Math.sin(lt * 3.2), l = clamp(0.5 + 0.6 * ph) * 0.9, r = clamp(0.5 - 0.6 * ph) * 0.9;
    nose({ x: 540, y: 470, s: 1.2, l, r, t, airLen: 330 });
    const lvl = 0.86 + 0.02 * Math.sin(t * 6);
    K.rrect(330, 950, 420, 120, 50, '#fff', 8); ctx.save(); ctx.beginPath(); ctx.roundRect(336, 956, 408, 108, 46); ctx.clip(); ctx.fillStyle = AIR; ctx.fillRect(336, 956, 408 * lvl * eo(seg(lt, 0, 0.4)), 108); ctx.restore(); K.rrect(330, 950, 420, 120, 50, null, 8);
    tag('SAME AIR', 540, 170, pop(lt, sa), '#BFE3FF', 1.05);
  } });
  wh(st); cue(Wd('same', 9), 'pop', { gain: 0.6 }); }

  // 10 · but lie on your side: night, hero lies down on a pillow
  const bed = (t, mood) => {
    A.bg('#2C3263', '#3A4382'); for (let i = 0; i < 9; i++) K.circ((i * 173) % 1080, 120 + (i * 97) % 380, 5 + (i % 3) * 2, '#FFF6C9', 0);
    K.rrect(60, 760, 960, 330, 150, '#F4F6FF', 8);
    ctx.save(); ctx.translate(560, 820); ctx.rotate(-Math.PI / 2);
    A.closeup(0, 0, 300, { view: 'front', mood, look: [0.4, 0], blink: mood === 'calm' ? 0.85 : blink(t, 4), fx: () => heroNose(1.3) });
    ctx.restore();
    K.rrect(-100, 1040, 1300, 900, 90, '#7FA8E8', 8); K.line([[-60, 1120], [1140, 1120]], 6); K.rrect(800, 600, 600, 1300, 120, '#7FA8E8', 8); K.line([[880, 640], [880, 1080]], 6);
  };
  { const st = cut(10), sd = Wd('side', 10) - st;
  add({ id: 'S10', at: st, cam: [540, 860], zoom: 0.07, note: 'night: hero lies on his side on a pillow, eyes close', draw(lt, d, t) { bed(t, lt < sd ? 'smile' : 'calm'); } });
  wh(st); cue(Wd('side', 10), 'plop', { gain: 0.6 }); }

  // 11 · the low side gets stuffier: the nose on its side, the bottom nostril swells
  { const st = cut(11), lo = Wd('low', 11) - st, stf = Wd('stuffier', 11) - st;
  add({ id: 'S11', at: st, cam: [540, 820], zoom: 0.08, note: 'nose turned on its side on the pillow; the LOW nostril swells on "stuffier"', draw(lt, d, t) {
    A.bg('#2C3263', '#3A4382');
    K.rrect(-200, 1000, 1500, 500, 120, '#F4F6FF', 8);
    const sw = 0.2 + 0.72 * eio(seg(lt, lo, stf + 0.3));
    ctx.save(); ctx.translate(540, 700); ctx.rotate(-Math.PI / 2); ctx.translate(-540, -700);
    nose({ x: 470, y: 640, s: 1.55, l: sw, r: 0.05, t, fl: 1 - sw, fr: 0.9, airLen: 420 });   // turned -90 deg: l is the LOW side
    ctx.restore();
    tag('LOW SIDE', 330, 1180, pop(lt, lo), '#FF8A80', 0.9);
    if (lt > stf) tag('STUFFY', 540, 230, pop(lt, stf), '#FFD43B', 1.05);
  } });
  wh(st); cue(Wd('low', 11), 'pop', { gain: 0.5 }); cue(Wd('stuffier', 11), 'thud', { gain: 0.6 }); }

  // 12 · so breathe in again: back to the big nose from frame 0 (the loop)
  { const st = cut(12);
  add({ id: 'S12', at: st, cam: [540, 820], zoom: 0.06, note: 'callback: the frame-0 nose, a big sniff', draw(lt, d, t) {
    A.bg('#D9F2E6', '#B9E4CF');
    const sq = 1 + 0.03 * Math.sin(Math.min(lt * 2, 1) * Math.PI);
    nose({ x: 540, y: 780, s: 1.62 * sq, l: 0.5, r: 0.5, t, fl: 0.6, fr: 0.6, airLen: 150 });
  } });
  wh(st); cue(Wd('breathe', 12), 'inhale', { gain: 0.7 }); }

  // 13 · which side is open? hero checks left, then right
  { const st = cut(13);
  add({ id: 'S13', at: st, cam: [540, 800], zoom: 0.08, note: 'hero close-up, eyes dart left then right', draw(lt, d, t) {
    A.bg('#FFE7C7', '#FCD49B');
    const side = lt < 0.45 ? -1 : lt < 0.9 ? 1 : 0;
    A.closeup(540, 800, 380, { view: 'front', mood: 'think', look: [side, 0.7], tilt: 0.06 * side, blink: side ? 0 : blink(t, 5), fx: () => heroNose(1.35) });
    K.mark('?', 900, 420, pop(lt, 0.1) * 1.1);
  } });
  wh(st); cue(st + 0.1, 'pop', { gain: 0.5 }); }

  // 14 · left or right? the nose, one tag per word (lands back on frame 0)
  { const st = cut(14), le = Wd('left', 14) - st, ri = Wd('right', 14) - st;
  add({ id: 'S14', at: st, cam: [540, 820], zoom: 0.05, note: 'the nose again, LEFT? on "left", RIGHT? on "right"', draw(lt, d, t) {
    A.bg('#D9F2E6', '#B9E4CF');
    nose({ x: 540, y: 780, s: 1.62, l: lt > le && lt < ri ? 0 : 0.5, r: lt > ri ? 0 : 0.5, t, airLen: 150 });
    tag('LEFT?', 270, 210, pop(lt, le), '#FFD43B', 0.95); tag('RIGHT?', 810, 210, pop(lt, ri), '#9BE7A8', 0.95);
  } });
  wh(st); cue(Wd('left', 14), 'pop', { gain: 0.55 }); cue(Wd('right', 14), 'pop', { gain: 0.55 }); }

  return { shots: S, cues: CUES };
}
