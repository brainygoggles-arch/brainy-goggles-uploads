// YOUR VOICE JUST QUIT (series "It Just Stopped"). One line = one picture. Pure functions of time.
import { ctx, clamp, lerp, seg, eo, eio, eob, rnd, TAU, L, Le, Wd } from './core/lib.js';
import * as K from './core/kit.js';
import * as A from './core/acts.js';
import { gog } from './core/gog.js';
const { P } = K, INK = '#141414', FLESH = '#F7A8B5', FLAP = '#FF8FA3', PUFF = '#E8505B';
const outline = (w = 8, c = INK) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
const pop = (lt, at, dur = 0.22) => (lt < at ? 0 : eob(seg(lt, at, at + dur)));
const path = (f, fill, w = 8) => { ctx.beginPath(); f(ctx); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (w) outline(w); };
const at = (x, y, s, f, rot = 0) => { if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); f(); ctx.restore(); };
const smile = (x, y, w, up = 1, lw = 7) => { ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x, y + w * 0.9 * up, x + w, y); outline(lw); };
const eyes = (x, y, g, r, lx = 0, ly = 0, shut = 0) => { for (const s of [-1, 1]) { if (shut) { ctx.beginPath(); ctx.arc(x + s * g, y, r, 0.2, Math.PI - 0.2); outline(Math.max(4, r * 0.5)); continue; } K.ell(x + s * g + lx * r * 0.7, y + ly * r * 0.7, r * 0.8, r * 1.1, INK, 0); K.circ(x + s * g + lx * r * 0.7 - r * 0.25, y + ly * r * 0.7 - r * 0.4, r * 0.3, '#fff', 0); } };
const mouth = (x, y, w, mood) => { if (mood === 'sad') smile(x, y + w * 0.5, w, -0.7); else if (mood === 'o' || mood === 'shock') K.ell(x, y + w * 0.3, w * 0.45, w * 0.6, '#7A2A2E', 6); else if (mood === 'flat') K.line([[x - w * 0.6, y + w * 0.3], [x + w * 0.6, y + w * 0.3]], 7); else smile(x, y, w); };
const blush = (x, y, g, r) => { for (const q of [-1, 1]) K.ell(x + q * g, y, r, r * 0.55, '#FFC9C2', 0); };
const zText = (txt, x, y, size, fill, rot = 0) => at(x, y, 1, () => { ctx.font = `italic 900 ${size}px Montserrat`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = size * 0.18; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.strokeText(txt, 0, 0); ctx.fillStyle = fill; ctx.fillText(txt, 0, 0); }, rot);
let S, CUES;
const add = (o) => S.push(o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
const shot = (i, cam, zoom, note, draw, snd = 'whoosh') => { const a = i === 0 ? 0 : L(i) - 0.07; add({ id: 'L' + i, at: a, cam, zoom, note, draw: (lt, d, t) => draw(lt, d, t, (q, ln) => Wd(q, ln) - a - 0.04) }); if (i && snd) cue(a, snd, { gain: 0.4 }); };
const loud = (a, b, t, x = 540, y = 800) => { A.bg(a); A.rays(x, y, b, 14, t * 3); };
const blink = (t, k = 0) => { const ph = (t + k * 1.3) % 3.1; return ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0; };
const MX = 401;     // mouth x in head space (acts.js)

// ---- the hero framed by his head; o.m: 'yell' (huge open mouth), 'open', 'breath', else the rig's own mood mouth ----
const head = (cx, cy, r, o = {}) => A.closeup(cx, cy, r, { ...o, noMouth: !!o.m, fx: () => {
  if (o.m === 'yell') { const k = o.strain || 0; A.openMouth({ w: 70 + k * 8, h: 66 + k * 8, tongue: 1, teeth: true }); A.brows(-0.35, -6); }
  else if (o.m === 'open') A.openMouth({ w: 40, h: 34 });
  else if (o.m === 'breath') K.ell(MX, 322, 24, 20, '#7A2A2E', 8);
  if (o.buzz) buzzLines(386, 400, o.t || 0, o.buzz);
  if (o.hand) hand(420, 392, 0.85, o.hand);
  if (o.phone) phoneAt(540, 250, 0.58, 0.12);
} });
// a viewer's doodle hand pressed on the throat (head space; under the chin). k 0..1 slides it in
const hand = (x, y, s, k = 1) => at(x + 520 * (1 - k), y, s, () => {   // a viewer's hand from the right, fingertips on his throat
  K.rrect(150, -40, 700, 120, 60, '#F3C7A2', 9);
  for (let i = 0; i < 4; i++) K.rrect(0 + i * 12, -44 + i * 30, 190, 34, 17, '#F3C7A2', 7);
  K.rrect(120, -40, 120, 120, 40, '#F3C7A2', 0); K.ell(200, -52, 60, 24, '#F3C7A2', 7, -0.4);
});
const buzzLines = (x, y, t, k = 1) => { ctx.globalAlpha = clamp(k); for (const s of [-1, 1]) for (let j = 0; j < 3; j++) { const r = 120 + j * 40; ctx.beginPath(); for (let q = -6; q <= 6; q++) { const a = (s > 0 ? 0 : Math.PI) + q * 0.075, rr = r + (q % 2 ? 14 : -14) * Math.sin(t * 50 + j); q === -6 ? ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } outline(11, '#F2B705'); } ctx.globalAlpha = 1; };
// speech bubble; txt '' = empty; '...' = three dots
const bubble = (x, y, s, txt = '', t = 0, shake = 0, flip = false) => at(x + Math.sin(t * 50) * shake, y, s, () => {
  const f = flip ? -1 : 1; path((c) => { c.moveTo(-60 * f, 120); c.lineTo(-200 * f, 240); c.lineTo(10 * f, 135); c.closePath(); }, '#fff', 10);
  path((c) => { c.ellipse(0, 0, 230, 150, 0, 0, TAU); }, '#fff', 10); K.ell(-40 * f, 128, 60, 20, '#fff', 0);
  if (txt === '...') for (let i = 0; i < 3; i++) K.circ(-70 + i * 70, 8, 18, INK, 0);
  else if (txt) { ctx.font = 'italic 900 100px Montserrat'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = INK; ctx.fillText(txt, 0, 6); }
});

// ---- this film's cast ----
const sandwich = (x, y, s, mood = 'happy') => at(x, y, s, () => {
  K.rrect(-170, 10, 340, 70, 34, '#E9B66B', 9); K.rrect(-185, -18, 370, 34, 16, '#7ACB5A', 8); K.rrect(-175, -42, 350, 30, 12, '#E85A4F', 8); K.rrect(-165, -62, 330, 26, 10, '#FFD43B', 7);
  path((c) => { c.moveTo(-180, -60); c.quadraticCurveTo(-170, -170, 0, -170); c.quadraticCurveTo(170, -170, 180, -60); c.closePath(); }, '#E9B66B', 9);
  eyes(0, -110, 40, 12); mouth(0, -78, 20, mood);
});
const dog = (x, y, s, { lx = 0, chew = 0, wag = 0, sand = 1, t = 0, smug = 0 } = {}) => at(x, y, s, () => {
  const tw = Math.sin(t * 18) * 0.5 * wag, tx = 250 + Math.cos(-1 + tw) * 150, ty = 20 + Math.sin(-1 + tw) * 150;
  K.line([[250, 20], [tx, ty]], 36); K.line([[250, 20], [tx, ty]], 20, '#E3A15A');
  for (const lx2 of [-60, 40, 150, 230]) K.rrect(lx2 - 26, 100, 52, 160, 24, '#E3A15A', 9);
  K.ell(90, 60, 200, 120, '#E3A15A', 10); K.ell(130, 40, 70, 46, '#FFFFFF', 0);
  at(-120, -110, 1, () => { K.ell(-112, -50, 58, 118, '#9C5B2E', 9, 0.35); K.ell(112, -50, 58, 118, '#9C5B2E', 9, -0.35); K.circ(0, 0, 150, '#E3A15A', 10); K.ell(0, 72, 92, 64, '#FFE8C9', 8);
    if (smug) { for (const q of [-1, 1]) { ctx.beginPath(); ctx.arc(q * 54, -30, 20, Math.PI + 0.3, -0.3); outline(9); } } else eyes(0, -30, 54, 18, lx);
    K.ell(0, 36, 30, 22, INK, 0); blush(0, 52, 100, 22);
    if (sand > 0.02) at(40, 150 + chew * 6, sand * 0.75, () => sandwich(0, 0, 1, 'shock'));
    else { ctx.beginPath(); ctx.moveTo(-44, 96 + chew * 8); ctx.quadraticCurveTo(0, 132 + chew * 18, 44, 96 + chew * 8); outline(8); } });
});
const fishSandwich = (x, y, s, mood = 'happy', t = 0) => at(x, y, s, () => {
  path((c) => { c.moveTo(180, -30); c.lineTo(310, -120 + 12 * Math.sin(t * 9)); c.lineTo(310, 60 + 12 * Math.sin(t * 9)); c.closePath(); }, '#7FB8E6', 9);
  K.rrect(-170, 10, 340, 70, 34, '#E9B66B', 9); K.ell(0, -22, 215, 50, '#7FB8E6', 9);
  path((c) => { c.moveTo(-180, -40); c.quadraticCurveTo(-170, -160, 0, -160); c.quadraticCurveTo(170, -160, 180, -40); c.closePath(); }, '#E9B66B', 9);
  for (let i = 0; i < 5; i++) K.ell(-80 + i * 40, -122 + (i % 2) * 14, 7, 4, '#FFF3D6', 0);
  K.circ(-160, -22, 15, '#fff', 5); K.circ(-160, -22, 6, INK, 0); eyes(0, -96, 38, 11); mouth(0, -64, 18, mood);
});
const speaker = (x, y, s, { talk = 0, t = 0, mood = 'flat' } = {}) => at(x, y, s, () => {
  K.rrect(-40, 150, 80, 900, 20, '#8F96A3', 9);
  K.rrect(-200, -230, 400, 420, 60, '#5C6370', 10); K.rrect(-160, -190, 320, 190, 40, '#3B3F45', 8);
  for (let i = 0; i < 5; i++) K.line([[-130, -160 + i * 34], [130, -160 + i * 34]], 6, '#6E7580');
  eyes(0, 60, 70, 16); const o = talk ? 10 + 22 * Math.abs(Math.sin(t * 13)) : 6;
  if (talk) K.ell(0, 132, 34, o, '#7A2A2E', 7); else mouth(0, 118, 30, mood);
});
const menu = (x, y, s) => at(x, y, s, () => { K.rrect(-260, -330, 520, 660, 30, '#E85A4F', 11); K.rrect(-220, -290, 440, 580, 20, '#FFF6E5', 8);
  for (let i = 0; i < 5; i++) { K.circ(-160, -210 + i * 110, 34, ['#E9B66B', '#FFD43B', '#7FB8E6', '#7ACB5A', '#E9B66B'][i], 6); K.rrect(-100, -226 + i * 110, 230, 30, 14, '#E3D3B8', 0); } });
const boss = (x, y, s, mood = 'flat') => at(x, y, s, () => {
  path((c) => { c.moveTo(-200, 520); c.lineTo(-190, 230); c.quadraticCurveTo(-170, 150, 0, 145); c.quadraticCurveTo(170, 150, 190, 230); c.lineTo(200, 520); c.closePath(); }, '#4A5578', 10);
  path((c) => { c.moveTo(-30, 160); c.lineTo(0, 330); c.lineTo(30, 160); c.closePath(); }, '#E85A4F', 7);
  K.circ(0, 0, 130, '#F3C7A2', 10); path((c) => { c.arc(0, 0, 130, Math.PI * 1.05, Math.PI * 1.95); c.quadraticCurveTo(0, -60, -126, -32); c.closePath(); }, '#6B6B6B', 9);
  if (mood === 'creep') { eyes(0, 6, 46, 19); K.ell(0, 68, 20, 28, '#7A2A2E', 7); K.line([[-78, -50], [-24, -34]], 8); K.line([[78, -50], [24, -34]], 8); }
  else { eyes(0, 6, 46, 15); K.line([[-30, 62], [30, 62]], 8); }
});
const phone = (x, y, s, { ring = 0, t = 0, screen = 'boss', mood = 'flat', off = 0 } = {}) => at(x + Math.sin(t * 60) * 10 * ring, y, s, () => {
  K.rrect(-200, -380, 400, 760, 60, '#2E3138', 11); K.rrect(-170, -320, 340, 620, 30, screen === 'boss' ? '#BFE3FF' : '#E9F7EF', 7);
  if (screen === 'boss') { ctx.save(); ctx.beginPath(); ctx.roundRect(-170, -320, 340, 620, 30); ctx.clip(); boss(0, -40, 0.7, mood); ctx.restore(); }
  if (screen === 'call') { const C = [['#FF8FA3', 'heart'], ['#E3A15A', 'dog'], ['#FFD43B', 'pal']]; C.forEach(([c], i) => { K.circ(0, -190 + i * 170, 64, c, 7); eyes(0, -200 + i * 170, 22, 8); smile(0, -172 + i * 170, 14, 1, 5); }); }
  if (off > 0) { ctx.globalAlpha = off; K.rrect(-170, -320, 340, 620, 30, '#1C1E22', 0); ctx.globalAlpha = 1; }
  K.circ(0, 336, 22, '#4A4E57', 5);
});
const phoneAt = (x, y, s, rot) => at(x, y, s, () => { K.rrect(-110, -230, 220, 460, 40, '#2E3138', 10); K.rrect(-90, -190, 180, 380, 20, '#BFE3FF', 6); }, rot);
const ringWaves = (x, y, t) => { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x, y, 330 + i * 60 + 12 * Math.sin(t * 24 + i), s > 0 ? -0.45 : Math.PI - 0.45, s > 0 ? 0.45 : Math.PI + 0.45); outline(12, '#FF6B6B'); } };
const spider = (x, y, s, { mood = 'happy', t = 0, lx = 0, shut = 0 } = {}) => at(x, y, s, () => {
  K.line([[0, -1600], [0, -140]], 6, '#EDEDED');
  for (const q of [-1, 1]) for (let i = 0; i < 4; i++) { const w = 12 * Math.sin(t * 4 + i); K.line([[q * 90, -20 + i * 26], [q * (190 + 18 * i), -100 + i * 50 + w], [q * (270 + 8 * i), 50 + i * 46]], 22); }
  K.circ(0, 0, 150, '#5A4A78', 11);
  eyes(0, -20, 54, 22, lx, 0, shut); blush(0, 40, 92, 22); mouth(0, 58, 30, mood);
});
// two flaps inside a throat tube (front cut). buzz 0/1, swell 0..1, air 0..1, xmark 0..1
const flaps = (x, y, s, { t = 0, buzz = 0, swell = 0, air = 0, mood = 'happy', xmark = 0 } = {}) => at(x, y, s, () => {
  path((c) => { c.roundRect(-340, -560, 680, 1120, 200); }, '#FFD3DA', 12);
  path((c) => { c.roundRect(-250, -560, 500, 1120, 120); }, FLESH, 0);
  for (let i = 0; i < 5; i++) K.line([[-250, -460 + i * 220], [250, -460 + i * 220]], 5, '#F28B9C');
  if (air > 0) for (let i = 0; i < 4; i++) { const u = (t * 1.6 + i / 4) % 1; ctx.globalAlpha = (1 - u) * air; K.circ(-50 + (i % 2) * 100, lerp(500, -520, u), 34, '#fff', 6); ctx.globalAlpha = 1; }
  const gap = buzz ? 22 + 20 * Math.sin(t * 70) : 26, col = swell > 0.5 ? PUFF : FLAP, sw = 1 + 0.3 * swell;
  for (const q of [-1, 1]) { const cx = q * (gap + 112 * sw); K.ell(cx, 0, 120 * sw, 66 * sw, col, 10); eyes(cx, -10, 30, 10, -q * 0.3); mouth(cx, 22, 18, swell > 0.5 ? 'sad' : mood); if (swell > 0.5) blush(cx, 20, 52, 16); }
  if (buzz > 0) for (const q of [-1, 1]) for (let j = 0; j < 2; j++) K.line([[q * (290 + j * 40), -60], [q * (310 + j * 40), 0], [q * (290 + j * 40), 60]], 8, '#F2B705');
  if (xmark > 0) at(0, -330, xmark, () => { K.line([[-90, -90], [90, 90]], 34, P.red); K.line([[90, -90], [-90, 90]], 34, P.red); });
});
const germ = (x, y, r, t = 0, col = '#7ED957') => at(x, y, r / 60, () => {
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.2 * Math.sin(t * 6 + i); K.line([[Math.cos(a) * 50, Math.sin(a) * 50], [Math.cos(a) * 78, Math.sin(a) * 78]], 9); K.circ(Math.cos(a) * 80, Math.sin(a) * 80, 10, col, 5); }
  K.circ(0, 0, 56, col, 8); K.line([[-34, -26], [-10, -16]], 8); K.line([[34, -26], [10, -16]], 8); eyes(0, -2, 20, 8); smile(0, 18, 14); });
const bolt = (x, y, s) => at(x, y, s, () => path((c) => { c.moveTo(-20, -90); c.lineTo(40, -10); c.lineTo(6, -4); c.lineTo(30, 90); c.lineTo(-40, 10); c.lineTo(-4, 4); c.closePath(); }, '#FFD43B', 7));
const yard = () => { A.bg('#9ED8F5', '#C8ECFB'); K.circ(880, 250, 80, '#FFE27A', 9);
  for (let i = 0; i < 9; i++) K.rrect(-60 + i * 140, 700, 110, 460, [50, 50, 0, 0], '#FFF6E5', 8); K.rrect(-100, 840, 1300, 40, 10, '#F2E3C6', 7);
  path((c) => { c.moveTo(-200, 1120); for (let i = 0; i <= 14; i++) c.lineTo(-200 + i * 110, 1100 + (i % 2) * 20); c.lineTo(1400, 2300); c.lineTo(-200, 2300); c.closePath(); }, '#8ED36B', 10); };
const night = () => { A.bg('#2A2F5E', '#3C4384'); K.circ(880, 300, 92, '#FFF1B8', 0); K.circ(918, 274, 82, '#2C3161', 0); for (let i = 0; i < 10; i++) K.circ(60 + rnd(i) * 700, 140 + rnd(i + 5) * 300, 5 + 4 * rnd(i + 9), '#fff', 0); };
const inside = (t) => loud('#FFE3EC', '#FFD3E0', t, 540, 900);

// frame 0 and the last frame share this: a huge yelling face, an EMPTY bubble
const opener = (lt, t, k = 1) => { loud('#9ED8F5', '#B9E4F8', t, 540, 700); const [sx, sy] = A.shake(t, 6 * k);
  head(420 + sx, 780 + sy, 310, { m: 'yell', strain: k, mood: 'shock', look: [0.4, -0.4], blink: 0 }); bubble(715, 350, 0.72, '', t, 3 * k); };

export function buildShots() {
  S = []; CUES = [];
  // 0: frame 0 = he yells as hard as he can; the bubble is EMPTY. On "quit" a red X slams on the bubble
  shot(0, [540, 760], 0.06, 'frame 0: huge yelling face, EMPTY speech bubble; red X lands on the bubble on "quit"', (lt, d, t, w) => { opener(lt, t); const q = w('quit', 0); if (lt > q) at(715, 350, pop(lt, q) * 0.8, () => { K.line([[-110, -110], [110, 110]], 40, P.red); K.line([[110, -110], [-110, 110]], 40, P.red); }); });
  cue(0.0, 'inhale', { dur: 0.35, gain: 0.8 }); cue(Wd('quit', 0), 'slam', { gain: 0.5 });
  // 1-4: the dog and the sandwich (backyard)
  shot(1, [540, 900], 0.08, 'backyard: the dog snatches the sandwich off the plate and runs', (lt, d, t, w) => { yard(); const g = w('grabs', 1), run = seg(lt, g + 0.1, d); K.ell(300, 1210, 200, 40, '#FFFFFF', 9); if (lt < g) sandwich(300, 1190, 0.75, 'happy'); dog(lerp(620, 700, eo(run)), 1060, 1.3, { lx: -0.7, sand: lt > g ? 1 : 0, wag: 1, t }); if (lt > g) K.speedLines(980, 1000, 110, 3, 60); });
  cue(Wd('grabs', 1), 'zip', { gain: 0.5 });
  shot(2, [540, 760], 0.14, 'he yells with everything: huge mouth, face shaking, empty bubble pops in', (lt, d, t, w) => { loud('#FFB4A8', '#FFCDC4', t, 540, 700); const [sx, sy] = A.shake(t, 9); head(420 + sx, 780 + sy, 320, { m: 'yell', strain: 1.2, mood: 'shock', look: [0.5, -0.2], blink: 0 }); bubble(715, 350, 0.72 * pop(lt, w('yell', 2)), '', t, 4); });
  cue(Wd('yell', 2) - 0.05, 'inhale', { dur: 0.4, gain: 0.6 });
  shot(3, [540, 800], 0.05, 'NOTHING: the bubble shows three little dots; he freezes', (lt, d, t, w) => { A.bg('#E6E3EE', '#D3CEDF'); head(420, 790, 310, { m: 'open', mood: 'calm', look: [0.6, -0.5], blink: 0 }); bubble(715, 350, 0.72, '...', t, 0); });
  cue(L(3) + 0.15, 'pop', { gain: 0.4 });
  shot(4, [540, 820], 0.1, 'the dog stares right at you, smug, and gulps the whole sandwich', (lt, d, t, w) => { yard(); const e = w('eats', 4), sand = 1 - seg(lt, e, e + 0.35); dog(690, 1040, 1.9, { lx: 0, smug: lt > e + 0.35 ? 1 : 0, sand: sand > 0.05 ? sand : 0, chew: lt > e ? Math.abs(Math.sin(t * 16)) : 0, wag: lt > e ? 1 : 0.2, t }); });
  cue(Wd('eats', 4) + 0.05, 'gulp', { gain: 0.8 });
  // 5-9: try it + the flaps
  shot(5, [540, 860], 0.06, 'TRY IT: a hand slides in and presses on his throat', (lt, d, t, w) => { loud('#C9F0FF', '#DDF6FF', t); head(540, 660, 270, { mood: 'sus', look: [0, 0.8], blink: blink(t, 1), hand: eo(seg(lt, 0, 0.45)) }); });
  shot(6, [540, 860], 0.08, 'he says zzzz: yellow buzz lines and z letters fly out', (lt, d, t, w) => { loud('#FFF1A8', '#FFF7CF', t); const z = w('zzzz', 6); head(540, 660, 270, { mood: lt > z ? 'happy' : 'sus', look: [0, 0.8], blink: blink(t, 2), hand: 1, buzz: seg(lt, z, z + 0.2), t }); if (lt > z) for (let i = 0; i < 4; i++) { const u = clamp((lt - z) * 1.3 - i * 0.18); if (u > 0 && u < 1) zText('z', lerp(660, 850, u), lerp(800, 560, u) + 16 * Math.sin(t * 30 + i), 110, '#FFD43B'); } });
  cue(Wd('zzzz', 6), 'zip', { gain: 0.4, dur: 0.6 });
  shot(7, [540, 860], 0.12, 'FEEL THAT BUZZ: throat lines buzz, BUZZ tag', (lt, d, t, w) => { loud('#FFE27A', '#FFEEA8', t); const [sx, sy] = A.shake(t, 2); head(540 + sx, 660 + sy, 270, { mood: 'happy', look: [0, 0.8], blink: blink(t, 3), hand: 1, buzz: 1, t }); A.tag('BUZZ', 540, 320, pop(lt, w('buzz', 7)) * 1.2, '#FFD43B'); });
  shot(8, [540, 820], 0.06, 'inside his throat: two little flaps with faces buzz, air puffs rise', (lt, d, t, w) => { inside(t); flaps(540, 900, 1.2, { t, buzz: 1, air: 1 }); A.tag('2 FLAPS', 540, 250, pop(lt, w('flaps', 8)), '#fff'); });
  cue(Wd('flaps', 8), 'pop', { gain: 0.5 });
  shot(9, [540, 820], 0.1, 'today they swell up red and puffy and stop buzzing (X)', (lt, d, t, w) => { inside(t); const pf = w('puffed', 9), p = eo(seg(lt, pf - 0.1, pf + 0.4)); flaps(540, 900, 1.2, { t, buzz: p < 0.5 ? 1 : 0, swell: p, air: 0.6, xmark: pop(lt, w('buzz', 9)) }); A.tag('PUFFY', 540, 250, pop(lt, pf), '#FFB4A8'); });
  cue(Wd('puffed', 9), 'boing', { gain: 0.45 }); cue(Wd('buzz', 9), 'thud', { gain: 0.5 });
  // 10-15: the drive-through
  shot(10, [540, 820], 0.06, 'drive-through: a speaker box with a face next to a big menu', (lt, d, t, w) => { loud('#FFD9A0', '#FFE6BF', t, 540, 600); K.rrect(-200, 1240, 1500, 900, 0, '#9AA0AA', 0); menu(330, 700, 0.8); speaker(720, 640, 0.85, { mood: 'happy', t }); });
  shot(11, [540, 800], 0.08, 'he leans in to order: mouth wide, an empty bubble at the speaker', (lt, d, t, w) => { loud('#FFD9A0', '#FFE6BF', t, 540, 600); speaker(720, 700, 0.66, { mood: 'flat', t }); head(350, 820, 240, { m: 'yell', strain: 0.4, mood: 'shock', look: [1, -0.2], blink: 0 }); bubble(590, 360, 0.62 * pop(lt, w('order', 11)), '', t, 0); });
  shot(12, [540, 780], 0.1, 'the speaker talks: two ? marks', (lt, d, t, w) => { loud('#FFD9A0', '#FFE6BF', t, 540, 600); speaker(540, 720, 1.5, { talk: 1, t }); K.mark('?', 270, 420, pop(lt, w('Anybody', 12)) * 1.8); K.mark('?', 830, 380, pop(lt, w('Anybody', 12) + 0.15)); });
  cue(Wd('Hello', 12), 'bell', { gain: 0.3 });
  shot(13, [540, 820], 0.06, 'inside: air puffs fly past the puffy flaps, X, NO BUZZ tag', (lt, d, t, w) => { inside(t); flaps(540, 900, 1.2, { t, swell: 1, air: 1, xmark: pop(lt, w('no', 13)) }); A.tag('NO BUZZ', 540, 250, pop(lt, w('voice', 13)), '#fff'); });
  cue(Wd('air', 13), 'wind', { dur: 0.8, gain: 0.4 });
  shot(14, [540, 800], 0.08, 'a winking fish sandwich rises into frame, tail flapping', (lt, d, t, w) => { loud('#CDEBFF', '#E1F3FF', t); fishSandwich(500, lerp(1400, 860, eo(seg(lt, 0.05, 0.5))), 1.35, 'happy', t); });
  cue(L(14) + 0.3, 'plop', { gain: 0.5 });
  shot(15, [540, 820], 0.06, 'he hates fish: facepalm, the fish sandwich smiles', (lt, d, t, w) => { K.room('blue', 1230); gog({ x: 330, y: 1700, s: 1.45, pose: 'facepalm', mood: 'sad', look: [0.4, 0], blink: blink(t, 4) }); fishSandwich(780, 880, 0.85, 'happy', t); });
  cue(Wd('hate', 15), 'boing', { gain: 0.35 });
  // 16-19: the boss call
  shot(16, [540, 800], 0.1, 'a big phone rings and shakes: the boss on screen, BOSS tag', (lt, d, t, w) => { loud('#FFC2C2', '#FFD6D6', t); ringWaves(540, 760, t); phone(540, 800, 1.2, { ring: 1, t, screen: 'boss' }); A.tag('BOSS', 540, 250, pop(lt, w('boss', 16)), '#fff'); });
  cue(L(16) + 0.05, 'alarm', { gain: 0.25, dur: 0.8 });
  shot(17, [540, 820], 0.08, 'phone at his ear, he just breathes: little air puffs, no words', (lt, d, t, w) => { loud('#E6E3EE', '#D8D3E6', t); head(410, 780, 300, { m: 'breath', mood: 'calm', look: [0.4, 0], blink: blink(t, 5), phone: 1 }); const b = w('breathe', 17); if (lt > b) for (let i = 0; i < 3; i++) { const u = clamp((lt - b) * 1.2 - i * 0.25); if (u > 0 && u < 1) { ctx.globalAlpha = 1 - u; K.circ(lerp(520, 260, u), lerp(1050, 1230, u), 40 + 30 * u, '#fff', 6); ctx.globalAlpha = 1; } } });
  cue(Wd('breathe', 17), 'inhale', { dur: 0.8, gain: 0.6 });
  shot(18, [540, 800], 0.1, 'the boss on the phone screen is creeped out, shivers, screen goes dark on "hangs"', (lt, d, t, w) => { loud('#D7E9FF', '#E6F1FF', t); const [sx] = A.shake(t, 4); const h = w('hangs', 18); phone(540 + sx, 800, 1.2, { t, screen: 'boss', mood: 'creep', off: lt > h ? eo(seg(lt, h, h + 0.3)) * 0.9 : 0 }); });
  cue(Wd('hangs', 18), 'tock', { gain: 0.6 });
  shot(19, [540, 820], 0.06, 'inside: a cold germ touches a flap and they puff; then yell bolts puff them more', (lt, d, t, w) => { inside(t); const c = w('cold', 19), y = w('yelling', 19), g = eo(seg(lt, 0, c + 0.2)); flaps(540, 920, 1.1, { t, swell: lt > y + 0.2 ? 1 : lt > c + 0.2 ? 0.6 : 0 }); if (lt < y) germ(lerp(1000, 700, g), lerp(300, 700, g), 90, t); else for (let i = 0; i < 3; i++) bolt(260 + i * 280, 320 + 20 * Math.sin(t * 30 + i), pop(lt, y + i * 0.08) * 1.2); });
  cue(Wd('cold', 19), 'pop', { gain: 0.5 }); cue(Wd('yelling', 19), 'slam', { gain: 0.4 });
  // 20-22: the spider at night
  shot(20, [540, 800], 0.08, 'night bedroom: a giant cute spider drops down on its thread', (lt, d, t, w) => { night(); K.rrect(60, 1140, 960, 500, 60, '#8A5A34', 12); K.rrect(120, 1100, 840, 160, 60, '#fff', 10); const gi = w('giant', 20); spider(540, lerp(-300, 700, eob(seg(lt, gi - 0.2, gi + 0.4))), 1.3, { t }); });
  cue(Wd('giant', 20), 'boing', { gain: 0.4 });
  shot(21, [540, 760], 0.14, 'he screams with all he has: biggest mouth, shaking', (lt, d, t, w) => { loud('#3C4384', '#525BA8', t, 540, 700); const [sx, sy] = A.shake(t, 11); head(540 + sx, 760 + sy, 340, { m: 'yell', strain: 1.5, mood: 'shock', look: [0, -0.8], blink: 0 }); });
  cue(Wd('scream', 21) - 0.05, 'inhale', { dur: 0.4, gain: 0.7 });
  shot(22, [540, 800], 0.06, 'silence: the spider just blinks; an empty "..." bubble', (lt, d, t, w) => { night(); const m = w('move', 22); spider(460, 820, 1.5, { t, shut: lt > m && lt < m + 0.25 ? 1 : 0 }); bubble(700, 360, 0.6, '...', t, 0, true); });
  // 23-24: the number
  shot(23, [540, 820], 0.08, 'inside: the healthy flaps buzz together, fast', (lt, d, t, w) => { inside(t); flaps(540, 900, 1.2, { t, buzz: 1, air: 1 }); });
  cue(Wd('buzz', 23), 'zip', { gain: 0.4, dur: 0.5 });
  shot(24, [540, 800], 0.06, '1 SEC on a stopwatch, a 100+ pill counts up', (lt, d, t, w) => { loud('#FFE27A', '#FFEEA8', t); const p = seg(lt, 0, w('second', 24) + 0.2); K.stopwatch(540, 600, 2.6, p, '1 SEC'); const n = Math.round(100 * eo(seg(lt, 0, w('hundred', 24) + 0.1))); K.pill(n >= 100 ? '100+' : String(n), 540, 1060, 2.4 * pop(lt, 0.05), P.red); });
  cue(Wd('hundred', 24), 'bell', { gain: 0.5 });
  // 25-28: it comes back, the question, the loop
  shot(25, [540, 820], 0.06, 'next morning: sunlight, he cheers, sparkles', (lt, d, t, w) => { loud('#FFE9A8', '#FFF3C9', t, 540, 500); gog({ x: 540, y: 1700, s: 1.5, pose: 'cheer', mood: 'happy', blink: blink(t, 6), bob: 30 * Math.abs(Math.sin(t * 6)) }); K.sparkles(540, 420, 1.4, seg(lt, 0, d)); });
  cue(L(25) + 0.1, 'sparkle', { dur: 0.6, gain: 0.5 });
  shot(26, [540, 800], 0.06, 'who would you call first? a phone with three smiling contacts and a big ?', (lt, d, t, w) => { loud('#D9F2E6', '#E9F8F0', t); phone(540, 960, 0.95, { t, screen: 'call' }); K.mark('?', 540, 440, pop(lt, w('first', 26)) * 1.8 * (1 + 0.05 * Math.sin(t * 12))); });
  cue(Wd('first', 26), 'pop', { gain: 0.5 });
  shot(27, [540, 800], 0.1, 'he yells into the phone all day: a HI! bubble keeps popping', (lt, d, t, w) => { loud('#FFD3A8', '#FFE2C4', t); head(400, 800, 300, { m: 'yell', strain: 0.7, mood: 'happy', look: [0.6, -0.4], blink: 0, phone: 1 }); const ph = (lt - 0.1) % 0.7; if (lt > 0.1) bubble(720, 390, 0.62 * eob(clamp(ph / 0.2)), 'HI!', t, 0); });
  for (let i = 0; i < 4; i++) cue(L(27) + 0.1 + i * 0.7, 'pop', { gain: 0.35 });
  shot(28, [540, 760], 0.06, 'that\'s how it quits: back to the yelling face with the empty bubble = frame 0 (loop)', (lt, d, t, w) => { opener(lt, t, eio(seg(lt, 0, 0.6))); });
  return { shots: S, cues: CUES };
}
