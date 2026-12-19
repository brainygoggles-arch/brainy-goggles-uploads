// YOUR SNOT JUST STOPPED (series "It Just Stopped"). One line = one picture. Pure functions of time.
import { ctx, clamp, lerp, seg, eo, eio, eob, rnd, TAU, L, Le, Wd } from './core/lib.js';
import * as K from './core/kit.js';
import * as A from './core/acts.js';
import { gog } from './core/gog.js';
const { P } = K, INK = '#141414', SLIME = '#B9E37A', SLIMED = '#8DBF4E', FLESH = '#F28B9C';
const outline = (w = 8, c = INK) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
const pop = (lt, at, dur = 0.22) => (lt < at ? 0 : eob(seg(lt, at, at + dur)));
const path = (f, fill, w = 8) => { ctx.beginPath(); f(ctx); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (w) outline(w); };
const at = (x, y, s, f, rot = 0) => { if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); f(); ctx.restore(); };
const smile = (x, y, w, up = 1, lw = 7) => { ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x, y + w * 0.9 * up, x + w, y); outline(lw); };
const eyes = (x, y, g, r, lx = 0, ly = 0) => { for (const s of [-1, 1]) { K.ell(x + s * g + lx * r * 0.7, y + ly * r * 0.7, r * 0.8, r * 1.1, INK, 0); K.circ(x + s * g + lx * r * 0.7 - r * 0.25, y + ly * r * 0.7 - r * 0.4, r * 0.3, '#fff', 0); } };
const mouth = (x, y, w, mood) => { if (mood === 'sad') smile(x, y + w * 0.5, w, -0.7); else if (mood === 'o' || mood === 'shock') K.ell(x, y + w * 0.3, w * 0.45, w * 0.6, '#7A2A2E', 6); else if (mood === 'flat') K.line([[x - w * 0.6, y + w * 0.3], [x + w * 0.6, y + w * 0.3]], 7); else smile(x, y, w); };
const word = (txt, x, y, size, fill, rot = 0, sc = 1) => at(x, y, sc, () => { ctx.font = `italic 900 ${size}px Montserrat`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = size * 0.2; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.strokeText(txt, 0, 0); ctx.fillStyle = fill; ctx.fillText(txt, 0, 0); }, rot);
let S, CUES;
const add = (o) => S.push(o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
const shot = (i, cam, zoom, note, draw, snd = 'whoosh') => { const a = i === 0 ? 0 : L(i) - 0.07; add({ id: 'L' + i, at: a, cam, zoom, note, draw: (lt, d, t) => draw(lt, d, t, (q, ln) => Wd(q, ln) - a - 0.04) }); if (i && snd) cue(a, snd, { gain: 0.4 }); };
const loud = (a, b, t, x = 540, y = 800) => { A.bg(a); A.rays(x, y, b, 14, t * 3); };
const blink = (t, k = 0) => { const ph = (t + k * 1.3) % 3.1; return ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0; };
// the hero framed by his head, with a big nose. nose sits at head-space (401, 268)
const NOSE = (cx, cy, r) => [cx + 15 * r / 155, cy + 47 * r / 155];
const head = (cx, cy, r, o = {}) => A.closeup(cx, cy, r, { ...o, fx: () => { A.nose(o.nk || 1.35, o.ncol || '#FFB9A6'); if (o.fx2) o.fx2(); } });

// ---- this film's cast ----
const tissue = (x, y, s, mood = 'happy', rot = 0) => at(x, y, s, () => {
  path((c) => { c.moveTo(-200, -150); for (let i = 0; i < 4; i++) c.quadraticCurveTo(-150 + i * 100, -200, -100 + i * 100, -150); c.lineTo(200, 190); c.quadraticCurveTo(0, 220, -200, 190); c.closePath(); }, '#FFFFFF', 10);
  K.line([[-150, -90], [-120, 150]], 5, '#E3E5EC'); K.line([[150, -90], [120, 150]], 5, '#E3E5EC');
  eyes(0, -10, 52, 16); mouth(0, 50, 34, mood); for (const q of [-1, 1]) K.ell(q * 100, 40, 22, 12, '#FFC9C2', 0); }, rot);
const rose = (x, y, s, petals = 1, mood = 'happy', rot = 0) => at(x, y, s, () => {
  K.line([[0, 60], [0, 520]], 26); K.line([[0, 60], [0, 520]], 14, '#4FA85A');
  for (const q of [-1, 1]) K.ell(q * 70, 300, 70, 30, '#63BF56', 7, q * 0.5);
  if (petals > 0.02) for (let i = 0; i < 7; i++) { const a = i * TAU / 7, k = clamp(petals * 7 - i); if (k > 0) K.ell(Math.cos(a) * 92, Math.sin(a) * 80 - 10, 86 * k, 70 * k, i % 2 ? '#F2546A' : '#E83D58', 8, a); }
  K.circ(0, -10, 92, '#E83D58', 9); ctx.beginPath(); ctx.arc(0, -10, 50, 0.4, 5.6); outline(7);
  eyes(0, -14, 34, 11); mouth(0, 26, 22, mood); }, rot);
const puff = (x, y, r, col = '#C9A8FF', mood = 'happy', lx = 0) => at(x, y, r / 60, () => {
  const C = [[-34, 8, 40], [0, -16, 48], [36, 6, 40], [0, 22, 38]];
  for (const [a, b, q] of C) K.circ(a, b, q, col, 14); for (const [a, b, q] of C) K.circ(a, b, q, col, 0);
  eyes(0, 0, 18, 7, lx); mouth(0, 18, 12, mood); });
const bunny = (x, y, r, mood = 'happy', lx = 0, t = 0) => at(x, y, r / 60, () => {
  path((c) => { for (let i = 0; i <= 22; i++) { const a = i * TAU / 22, q = i % 2 ? 50 : 64 + 4 * Math.sin(t * 9 + i); i ? c.lineTo(Math.cos(a) * q, Math.sin(a) * q) : c.moveTo(q, 0); } c.closePath(); }, '#B7B4BF', 6);
  eyes(0, -4, 18, 7, lx); mouth(0, 16, 12, mood); });
const germ = (x, y, r, mood = 'happy', t = 0, col = '#7ED957') => at(x, y, r / 60, () => {
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.2 * Math.sin(t * 6 + i); K.line([[Math.cos(a) * 50, Math.sin(a) * 50], [Math.cos(a) * 78, Math.sin(a) * 78]], 9); K.circ(Math.cos(a) * 80, Math.sin(a) * 80, 10, col, 5); }
  K.circ(0, 0, 56, col, 8); if (mood === 'mean') { K.line([[-34, -26], [-10, -16]], 8); K.line([[34, -26], [10, -16]], 8); }
  eyes(0, -2, 20, 8); mouth(0, 18, 14, mood === 'mean' ? 'happy' : mood); });
const blob = (x, y, r, mood = 'happy', t = 0) => at(x, y, r / 100, () => {   // the snot buddy
  path((c) => { c.moveTo(-100, 70); c.quadraticCurveTo(-112, -40, -40, -86); c.quadraticCurveTo(0, -112 - 6 * Math.sin(t * 6), 40, -86); c.quadraticCurveTo(112, -40, 100, 70); c.quadraticCurveTo(0, 96, -100, 70); c.closePath(); }, SLIME, 10);
  K.ell(-44, -50, 22, 13, 'rgba(255,255,255,0.85)', 0, -0.6); eyes(0, -6, 34, 13); mouth(0, 32, 26, mood); for (const q of [-1, 1]) K.ell(q * 70, 26, 18, 10, '#FFB6A0', 0); });
// inside the nose: a pink tunnel; floor = wet slime (w 1) or dry cracked (w 0)
const inside = (t, w = 1, y = 1020) => { A.bg('#FFD3DA', '#FFB9C5');
  path((c) => { c.moveTo(-200, -200); c.lineTo(1300, -200); c.lineTo(1300, 420); for (let i = 12; i >= 0; i--) c.quadraticCurveTo(i * 110 - 55, 500, i * 110 - 110, 420); c.closePath(); }, FLESH, 12);
  path((c) => { c.moveTo(-200, 2200); c.lineTo(-200, y); for (let i = 0; i <= 13; i++) c.quadraticCurveTo(-200 + i * 120 + 60, y - 50, -200 + (i + 1) * 120, y); c.lineTo(1500, 2200); c.closePath(); }, w > 0.5 ? FLESH : '#E2A393', 12);
  if (w > 0.02) { ctx.globalAlpha = w; path((c) => { c.moveTo(-200, 2200); c.lineTo(-200, y - 40); for (let i = 0; i <= 13; i++) c.quadraticCurveTo(-200 + i * 120 + 60, y - 85 - 14 * Math.sin(t * 3 + i), -200 + (i + 1) * 120, y - 40); c.lineTo(1500, 2200); c.closePath(); }, SLIME, 10); for (let i = 0; i < 6; i++) K.ell(80 + i * 190, y + 40 + (i % 2) * 70, 40, 14, 'rgba(255,255,255,0.7)', 0, -0.2); ctx.globalAlpha = 1; }
  else for (let i = 0; i < 7; i++) K.line([[60 + i * 160, y + 10], [100 + i * 160, y + 110], [70 + i * 160, y + 220]], 7, '#9C5B4E'); };
const sensor = (x, y, on = 0, t = 0) => at(x, y, 1.5, () => { K.ell(0, 0, 70, 54, on ? '#FFE27A' : '#E9B4BD', 9); if (on) { for (let i = 0; i < 8; i++) { const a = i * TAU / 8; K.line([[Math.cos(a) * 90, Math.sin(a) * 74], [Math.cos(a) * (120 + 10 * Math.sin(t * 12)), Math.sin(a) * (100 + 10 * Math.sin(t * 12))]], 8, '#F2B705'); } eyes(0, -4, 22, 9); smile(0, 18, 16); } else { for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 22, -4, 12, 0.2, Math.PI - 0.2); outline(7); } K.line([[-12, 22], [12, 22]], 7); } });
const person = (x, y, s, { skin = '#F3C7A2', hair = '#3B2A20', shirt = '#6C8FE0', mood = 'flat', lx = 0, ly = 0 } = {}) => at(x, y, s, () => {
  path((c) => { c.moveTo(-190, 1700); c.lineTo(-180, 260); c.quadraticCurveTo(-160, 150, 0, 145); c.quadraticCurveTo(160, 150, 180, 260); c.lineTo(190, 1700); c.closePath(); }, shirt, 10); K.rrect(-34, 80, 68, 90, 24, skin, 9);
  K.circ(0, 0, 115, skin, 10); for (const q of [-1, 1]) K.circ(q * 114, 10, 20, skin, 8);
  path((c) => { c.arc(0, 0, 115, Math.PI * 1.03, Math.PI * 1.97); c.quadraticCurveTo(50, -70, -112, -22); c.closePath(); }, hair, 9);
  if (mood === 'achoo') { K.line([[-62, -8], [-40, 4], [-62, 16]], 8); K.line([[62, -8], [40, 4], [62, 16]], 8); K.ell(0, 66, 40, 34, '#7A2A2E', 8); }
  else if (mood === 'pre') { for (const q of [-1, 1]) { ctx.beginPath(); ctx.arc(q * 42, 8, 14, Math.PI + 0.3, -0.3); outline(8); } K.ell(0, 62, 16, 22, '#7A2A2E', 7); K.line([[-60, -40], [-24, -30]], 8); K.line([[60, -40], [24, -30]], 8); }
  else { eyes(0, 6, 42, 14, lx, ly); mood === 'smile' ? smile(0, 46, 28, 1, 8) : K.line([[-22, 58], [22, 58]], 8); }
  K.ell(0, 30, 20, 16, '#E8A88A', 6); });
const sleeve = (x, y, s, rot = 0, mood = 'happy') => at(x, y, s, () => { K.rrect(-420, -110, 520, 220, 40, '#5B8DEF', 11); for (let i = 0; i < 5; i++) K.line([[-380 + i * 90, -96], [-380 + i * 90, 96]], 5, '#86ADF6'); K.rrect(80, -124, 90, 248, 30, '#3F6FD0', 11); for (let i = 0; i < 4; i++) K.line([[96 + i * 20, -110], [96 + i * 20, 110]], 4, '#2C55A8'); K.circ(230, 0, 78, '#FFFFFF', 10); eyes(-200, -10, 40, 14); mouth(-200, 34, 24, mood); }, rot);
const rug = (x, y, s, t, shake = 0) => at(x, y, s, () => { const wv = (u) => Math.sin(u * 5 + t * 18) * 60 * shake * u; path((c) => { c.moveTo(0, -150); for (let i = 1; i <= 8; i++) c.lineTo(i * 80, -150 + wv(i / 8)); for (let i = 8; i >= 0; i--) c.lineTo(i * 80, 150 + wv(i / 8)); c.closePath(); }, '#E8584E', 11); for (let i = 1; i < 8; i++) { const u = i / 8; K.line([[i * 80, -120 + wv(u)], [i * 80, 120 + wv(u)]], 7, '#FFD43B'); } for (let i = 0; i < 6; i++) K.line([[640, -130 + i * 52 + wv(1)], [690, -136 + i * 52 + wv(1)]], 6); });
const jug = (x, y, s, fill, t) => at(x, y, s, () => { const body = (c) => { c.moveTo(-150, -200); c.lineTo(150, -200); c.lineTo(150, 300); c.quadraticCurveTo(150, 330, 120, 330); c.lineTo(-120, 330); c.quadraticCurveTo(-150, 330, -150, 300); c.closePath(); };
  path(body, '#EEF6F8', 11); ctx.save(); ctx.beginPath(); body(ctx); ctx.clip(); const top = lerp(330, -170, fill); path((c) => { c.moveTo(-200, 400); c.lineTo(-200, top); for (let i = 0; i < 4; i++) c.quadraticCurveTo(-150 + i * 100, top - 24 * Math.sin(t * 5 + i), -100 + i * 100, top); c.lineTo(200, 400); c.closePath(); }, SLIME, 7); ctx.restore(); ctx.beginPath(); body(ctx); outline(11);
  path((c) => { c.moveTo(-150, -200); c.lineTo(-100, -300); c.lineTo(100, -300); c.lineTo(150, -200); c.closePath(); }, '#EEF6F8', 11); K.rrect(-40, -350, 80, 56, 12, P.red, 9); K.rrect(150, -120, 80, 260, 40, null, 20); K.rrect(150, -120, 80, 260, 40, null, 8); });
const clock = (x, y, s, h) => at(x, y, s, () => { K.circ(0, 0, 150, '#fff', 12); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; K.line([[Math.cos(a) * 118, Math.sin(a) * 118], [Math.cos(a) * 134, Math.sin(a) * 134]], 7); } const ah = h / 12 * TAU - TAU / 4, am = h * TAU - TAU / 4; K.line([[0, 0], [Math.cos(ah) * 70, Math.sin(ah) * 70]], 14); K.line([[0, 0], [Math.cos(am) * 108, Math.sin(am) * 108]], 9, P.red); K.circ(0, 0, 12, INK, 0); });
const flake = (x, y, r) => { for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; K.line([[x - Math.cos(a) * r, y - Math.sin(a) * r], [x + Math.cos(a) * r, y + Math.sin(a) * r]], 6, '#fff'); } };
const itch = (x, y, t, k = 1) => { for (let i = 0; i < 3; i++) { const a = -0.9 + i * 0.9, r = 120 + 14 * Math.sin(t * 20 + i); ctx.beginPath(); for (let j = 0; j <= 8; j++) { const q = r + j * 12; const px = x + Math.cos(a) * q + Math.sin(j * 2 + t * 30) * 10 * k, py = y + Math.sin(a) * q - 60; j ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } outline(8, P.red); } };
const heat = (x, y, t) => { for (let i = 0; i < 3; i++) { const u = (t * 1.2 + i / 3) % 1; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.moveTo(x - 40 + i * 40, y - 20 - u * 240); ctx.quadraticCurveTo(x - 10 + i * 40, y - 70 - u * 240, x - 40 + i * 40, y - 120 - u * 240); outline(10, '#FF8A5C'); ctx.globalAlpha = 1; } };
// frame 0 and the last frame share this: the tissue at his nose
const opener = (lt, t, pull, mood = 'shock') => { loud('#9ED8F5', '#B4E2F8', t); const [nx, ny] = NOSE(540, 640, 330);
  head(540, 640, 330, { mood: pull > 0.5 ? mood : 'sus', look: [0, 0.6], blink: 0, nk: 1.4 }); tissue(nx, ny + 215 + 300 * eo(pull), 1.4, pull > 0.5 ? 'shock' : 'o', -0.05); };

export function buildShots() {
  S = []; CUES = [];
  // 0: he blows into a big tissue; it comes away bone dry. "stopped" = the tissue drops, both shocked
  shot(0, [540, 800], 0.06, 'frame 0: big tissue at his nose (honk), it pulls away DRY on "stopped"', (lt, d, t, w) => { const s = w('stopped', 0); opener(lt, t, seg(lt, s - 0.2, s + 0.15)); if (lt > s) A.tag('DRY', 540, 330, pop(lt, s) * 1.2, '#FFE27A'); });
  cue(0.02, 'honk', { gain: 0.8 }); cue(Wd('stopped', 0), 'boing', { gain: 0.55 });
  // 1-6: the rose
  shot(1, [540, 820], 0.08, 'he sniffs a big smiling rose', (lt, d, t, w) => { A.bg('#FFE3EC', '#FFC9DA'); const [nx, ny] = NOSE(470, 600, 300); head(470, 600, 300, { mood: 'smile', look: [0.5, 0.8], blink: blink(t, 1) }); rose(nx + 140, ny + 170 - 20 * eo(seg(lt, 0, 0.5)), 1.15, 1, 'happy', -0.5); for (let i = 0; i < 4; i++) { const u = (t * 0.8 + i / 4) % 1; ctx.globalAlpha = 1 - u * 0.6; puff(lerp(nx + 260, nx + 40, u), lerp(ny + 120, ny + 10, u) - 30 * Math.sin(u * 6), 40, '#FFB3D1'); ctx.globalAlpha = 1; } });
  cue(Wd('sniff', 1), 'sniff', { dur: 0.5, gain: 0.8 });
  shot(2, [540, 760], 0.12, 'NOTHING: the smell puffs bounce off his nose', (lt, d, t, w) => { A.bg('#E6E3EE', '#D3CEDF'); const [nx, ny] = NOSE(540, 620, 360); head(540, 620, 360, { mood: 'calm', look: [0, 0], blink: 0 }); for (let i = 0; i < 4; i++) { const u = clamp(lt * 1.4 - i * 0.18), hit = u > 0.5; const x = hit ? lerp(nx, nx + (i % 2 ? 420 : -420), (u - 0.5) * 2) : lerp(nx + (i % 2 ? 380 : -380), nx, u * 2), y = hit ? ny - 260 * Math.sin((u - 0.5) * 2 * Math.PI * 0.6) : ny + 40; if (u > 0 && u < 1) puff(x, y, 72, '#FFB3D1', hit ? 'o' : 'happy'); } A.tag('?', 800, 300, pop(lt, 0.3) * 1.1, '#fff'); });
  cue(L(2) + 0.25, 'boing', { gain: 0.35 }); cue(L(2) + 0.45, 'boing', { gain: 0.3 });
  shot(3, [540, 820], 0.1, 'he jams the whole rose against his nose', (lt, d, t, w) => { A.bg('#FFE3EC', '#FFC9DA'); const [nx, ny] = NOSE(540, 600, 340); head(540, 600, 340, { mood: 'sus', look: [0, 1], blink: 0 }); const k = eo(seg(lt, 0, 0.4)); rose(nx + 40, lerp(ny + 380, ny + 150, k) + 6 * Math.sin(t * 30), 1.15, 1, 'shock', -0.08); });
  shot(4, [540, 780], 0.14, 'HUGE sniff: the petals get sucked off the rose', (lt, d, t, w) => { loud('#FFC2D4', '#FFD3E0', t, 540, 700); const [nx, ny] = NOSE(540, 560, 300); head(540, 560, 300, { mood: 'calm', look: [0, 1], blink: 0, nk: 1.35 + 0.25 * Math.abs(Math.sin(t * 10)) }); const p = seg(lt, 0.15, d); rose(540, 1120, 1.0, 1 - p, p > 0.6 ? 'sad' : 'shock'); for (let i = 0; i < 9; i++) { const u = clamp(p * 1.6 - i * 0.08); if (u > 0 && u < 1) K.ell(lerp(540 + Math.cos(i) * 90, nx, eio(u)), lerp(1110, ny + 20, eio(u)), 40 * (1 - u * 0.6), 30 * (1 - u * 0.6), '#E83D58', 6, i + u * 6); } for (let i = 0; i < 6; i++) { const a = -2 + i * 0.25, u = (t * 2 + i / 6) % 1; K.line([[nx + Math.cos(a) * (360 - u * 200), ny + 320 - u * 200], [nx + Math.cos(a) * (300 - u * 200), ny + 260 - u * 200]], 6, '#fff'); } });
  cue(Wd('harder', 4) - 0.1, 'inhale', { dur: 0.9, gain: 0.9 });
  shot(5, [540, 840], 0.06, 'still nothing: bald stem, he shrugs', (lt, d, t, w) => { K.room('blue', 1230); gog({ x: 330, y: 1700, s: 1.45, pose: 'shrug', mood: 'sad', look: [0.4, 0], blink: blink(t, 2) }); rose(800, 860, 0.95, 0, 'sad', 0.15 + 0.05 * Math.sin(t * 3)); K.mark('?', 800, 470, pop(lt, w('nothing', 5)) * 1.3); });
  shot(6, [540, 820], 0.1, 'WAIT: he holds up a finger', (lt, d, t, w) => { loud('#FFE071', '#FFE98F', t); gog({ x: 540, y: 1760, s: 1.75, pose: 'hold-on', mood: 'think', look: [0.3, -0.4], blink: 0 }); K.mark('!', 820, 430, pop(lt, 0.05) * 1.6); });
  cue(Wd('Wait', 6), 'pop', { gain: 0.6 });
  // 7-8: why (inside the nose)
  shot(7, [540, 800], 0.08, 'inside the nose: smell puffs sink into the snot and wake the smell sensor', (lt, d, t, w) => { inside(t, 1); sensor(540, 1150, lt > w('snot', 7) ? 1 : 0, t); for (let i = 0; i < 4; i++) { const u = clamp(lt * 0.75 - i * 0.12), x = 230 + i * 207; if (u <= 0) continue; const y = u < 0.7 ? lerp(520, 950, u / 0.7) : 950 + (u - 0.7) * 260; ctx.globalAlpha = u < 0.7 ? 1 : 1 - (u - 0.7) / 0.3; puff(x, y, 100, '#C9A8FF', 'happy', 0); ctx.globalAlpha = 1; } A.tag('SNOT', 540, 330, pop(lt, w('snot', 7)) * 1.1, SLIME); });
  cue(Wd('soak', 7), 'bubbles', { dur: 1.0, gain: 0.6 }); cue(Wd('snot', 7), 'sparkle', { gain: 0.5 });
  shot(8, [540, 800], 0.08, 'dry floor: the puffs bounce off, the sensor sleeps', (lt, d, t, w) => { inside(t, 0); sensor(540, 1150, 0, t); for (let i = 0; i < 4; i++) { const u = (lt * 1.1 + i * 0.27) % 1, x = 230 + i * 207; const y = 940 - 420 * Math.abs(Math.sin(u * Math.PI)); puff(x, y, 95, '#C9A8FF', 'o'); } A.tag('NO SMELL', 540, 330, pop(lt, w('smell', 8)) * 1.05, P.red, '#fff'); });
  cue(Wd('smell', 8), 'thud', { gain: 0.5 });
  // 9-11: try it now
  shot(9, [540, 820], 0.1, 'a cosy sweater sleeve swings up to YOUR nose (camera)', (lt, d, t, w) => { loud('#BFE3FF', '#D2EBFF', t); const k = eob(seg(lt, 0, 0.35)); sleeve(lerp(1500, 760, k), 760, 1.35, -0.15 + 0.03 * Math.sin(t * 6)); A.tag('TRY IT', 380, 340, pop(lt, w('right', 9)) * 1.1, '#FFE27A'); });
  cue(Wd('Sniff', 9), 'sniff', { dur: 0.5, gain: 0.7 });
  shot(10, [540, 820], 0.1, 'smell lines rise off the sleeve toward you', (lt, d, t, w) => { A.bg('#D2EBFF', '#BFE3FF'); sleeve(760, 860, 1.35, -0.15); for (let i = 0; i < 5; i++) { const u = (t * 0.7 + i / 5) % 1; ctx.globalAlpha = 1 - u; ctx.beginPath(); const x0 = 260 + i * 110; ctx.moveTo(x0, 700 - u * 420); ctx.bezierCurveTo(x0 + 40, 640 - u * 420, x0 - 40, 600 - u * 420, x0, 540 - u * 420); outline(12, '#7E6BD9'); ctx.globalAlpha = 1; } K.mark('?', 800, 380, pop(lt, w('that', 10)) * 1.4); });
  shot(11, [540, 800], 0.1, 'the snot buddy takes a bow, hearts', (lt, d, t, w) => { loud('#D7F5B0', '#E4F9C6', t); blob(540, 820 - 20 * Math.abs(Math.sin(t * 5)), 240, 'happy', t); for (let i = 0; i < 5; i++) { const u = (t * 0.6 + i / 5) % 1; ctx.globalAlpha = 1 - u; word('♥', 200 + i * 170, 560 - u * 300, 90, '#FF6F8E'); ctx.globalAlpha = 1; } A.tag('THANKS', 540, 340, pop(lt, w('Thank', 11)) * 1.1, '#fff'); });
  cue(Wd('Thank', 11), 'sparkle', { gain: 0.5 });
  // 12-16: cleaning
  shot(12, [540, 860], 0.06, 'his messy room, he rolls his eyes: fine', (lt, d, t, w) => { K.room('yellow', 1230); K.windowPane(800, 520); gog({ x: 330, y: 1700, s: 1.4, pose: 'thumbs-up', mood: 'sus', look: [0.6, -0.5], blink: blink(t, 3) }); rug(560, 1160, 0.75, t, 0); for (let i = 0; i < 4; i++) bunny(640 + i * 90, 1080 - (i % 2) * 40, 34, 'happy', 0, t); });
  shot(13, [540, 820], 0.08, 'he shakes the rug: dust bunnies burst out', (lt, d, t, w) => { K.room('yellow', 1300); gog({ x: 270, y: 1720, s: 1.35, view: 'front', mood: 'smile', look: [1, 0], blink: 0, bob: 10 * Math.abs(Math.sin(t * 14)) }); rug(430, 900 + 30 * Math.sin(t * 14), 0.78, t, 1); const p = seg(lt, w('shake', 13), d + 0.4); for (let i = 0; i < 10; i++) { const u = clamp(p * 1.4 - i * 0.05); if (u > 0) bunny(700 + u * (120 + 30 * i) - 40, 900 - u * (200 + 50 * (i % 4)) + 300 * u * u, 40, i % 3 ? 'happy' : 'o', 0, t); } });
  cue(Wd('shake', 13), 'chug', { dur: 0.9, gain: 0.7 });
  shot(14, [540, 760], 0.12, 'close: a stream of dust bunnies dives up his nose', (lt, d, t, w) => { A.bg('#FFE9A0', '#FFD96A'); const [nx, ny] = NOSE(540, 600, 340); head(540, 600, 340, { mood: lt > w('nose', 14) ? 'shock' : 'calm', look: [0, 1], blink: 0 }); for (let i = 0; i < 9; i++) { const u = (lt * 1.2 + i / 9) % 1, x = lerp(1050, nx + 20, eio(u)), y = lerp(1250, ny + 30, eio(u)); if (u < 0.96) bunny(x, y, 46 * (1 - u * 0.6), 'happy', -1, t); } });
  cue(L(14) + 0.1, 'zip', { gain: 0.5 }); cue(Wd('nose', 14), 'zip', { gain: 0.4 });
  shot(15, [540, 800], 0.06, 'inside: dry floor, the bunnies slide on through, WHEE', (lt, d, t, w) => { inside(t, 0); for (let i = 0; i < 5; i++) { const u = (lt * 0.8 + i / 5) % 1; bunny(lerp(-100, 1180, u), 940 - 70 * Math.abs(Math.sin(u * 9 + i)), 100, 'happy', 1, t); } word('WHEE!', 540, 640, 170, '#fff', -0.08, pop(lt, w('going', 15)) * (1 + 0.04 * Math.sin(t * 18))); });
  cue(Wd('keeps', 15), 'slide', { dur: 0.8, gain: 0.6 });
  shot(16, [540, 800], 0.08, 'with snot: the bunnies are stuck in the slime, TRAP', (lt, d, t, w) => { inside(t, 1); for (let i = 0; i < 4; i++) { const x = 230 + i * 207; bunny(x + 8 * Math.sin(t * 12 + i), 960 + 10 * Math.sin(t * 9 + i), 95, 'sad', 0, t); } A.tag('TRAP', 540, 640, pop(lt, w('trap', 16)) * 1.2, SLIME); });
  cue(Wd('trap', 16), 'plop', { gain: 0.8 });
  // 17-21: outside
  shot(17, [540, 860], 0.06, 'he opens the front door onto snow', (lt, d, t, w) => { A.bg('#BFD9F2', '#E6F2FB'); for (let i = 0; i < 18; i++) { const u = (t * 0.3 + rnd(i)) % 1; flake(rnd(i + 3) * 1080, u * 1300, 14); } K.rrect(-100, 1240, 1300, 900, 0, '#fff', 10); const o = eio(seg(lt, 0, 0.6)); K.rrect(200, 300, 520, 960, 16, '#7A4A2E', 12); at(200, 300, 1, () => { ctx.scale(1 - 0.85 * o, 1); K.rrect(0, 0, 520, 960, 12, '#C98A4C', 12); K.circ(460, 500, 22, P.gold, 8); }); gog({ x: 470, y: 1650, s: 1.2, view: 'front', mood: 'calm', look: [0, 0], blink: blink(t, 4) }); });
  shot(18, [540, 820], 0.08, 'cold wind blasts him, snow streaks sideways', (lt, d, t, w) => { A.bg('#9FC3E6', '#CFE3F5'); const [sx, sy] = A.shake(t, 6); gog({ x: 500 + sx, y: 1700, s: 1.5, view: 'front', mood: 'shock', look: [-0.6, 0], lean: -0.08, blink: 0 }); for (let i = 0; i < 14; i++) { const u = (t * 1.8 + rnd(i)) % 1, y = 300 + rnd(i + 4) * 900; K.line([[1200 - u * 1500, y], [1200 - u * 1500 + 180, y]], 8, '#fff'); flake(1200 - u * 1500 + 220, y, 12); } });
  cue(L(18), 'wind', { dur: 1.6, gain: 1 });
  shot(19, [540, 780], 0.12, 'his nose glows red and steams: OW', (lt, d, t, w) => { const b = w('burns', 19), k = lt > b; k ? loud('#FF8A6E', '#FFA28A', t) : A.bg('#CFE3F5', '#9FC3E6'); const [sx, sy] = A.shake(t, k ? 9 : 0); const [nx, ny] = NOSE(540 + sx, 640 + sy, 360); head(540 + sx, 640 + sy, 360, { mood: k ? 'shock' : 'sad', look: [0, 1], blink: 0, nk: k ? 1.6 : 1.35, ncol: k ? '#FF4D4D' : '#FFB9A6' }); if (k) heat(nx, ny - 60, t); if (lt > w('Ow', 19)) word('OW!', 700, 330, 190, '#FFE27A', 0.1, pop(lt, w('Ow', 19))); });
  cue(Wd('burns', 19), 'sizzle', { dur: 0.9, gain: 0.7 }); cue(Wd('Ow', 19), 'boing', { gain: 0.5 });
  shot(20, [540, 800], 0.08, 'inside: the floor is sandpaper; a sandpaper buddy scrubs', (lt, d, t, w) => { inside(t, 0); ctx.save(); ctx.beginPath(); ctx.rect(-200, 1000, 1500, 1100); ctx.clip(); K.rrect(-200, 1000, 1500, 1100, 0, '#D9B27A', 0); for (let i = 0; i < 160; i++) K.circ(rnd(i) * 1100, 1020 + rnd(i + 7) * 500, 4 + 4 * rnd(i + 2), '#A7844F', 0); ctx.restore(); const k = eo(seg(lt, 0, 0.4)); at(540 + 120 * Math.sin(t * 7), lerp(1500, 760, k), 1.25, () => { K.rrect(-260, -170, 520, 340, 24, '#D9B27A', 11); for (let i = 0; i < 60; i++) K.circ(-230 + rnd(i + 30) * 460, -140 + rnd(i + 60) * 280, 5, '#A7844F', 0); eyes(0, -20, 60, 18); smile(0, 50, 40, 1); }, 0.08 * Math.sin(t * 7)); A.tag('ROUGH', 540, 340, pop(lt, w('sandpaper', 20)) * 1.05, '#fff'); });
  cue(Wd('sandpaper', 20), 'hiss', { dur: 0.6, gain: 0.8 });
  shot(21, [540, 800], 0.08, 'a wet slime buddy slides in and the dry floor turns shiny', (lt, d, t, w) => { const k = eo(seg(lt, w('wet', 21) - 0.3, w('wet', 21) + 0.3)); inside(t, k); blob(lerp(-200, 540, eo(seg(lt, 0, 0.8))), 840, 200, k > 0.5 ? 'happy' : 'o', t); if (k > 0.5) A.tag('WET', 540, 560, pop(lt, w('wet', 21)) * 1.1, SLIME); });
  cue(Wd('wet', 21), 'plop', { gain: 0.8 });
  // 22-27: the bus
  const bus = (t) => { A.bg('#FFE7A8', '#FFD77A'); K.rrect(-100, 160, 1280, 520, 0, '#9FD3F2', 12); for (const x of [120, 560]) K.rrect(x, 200, 400, 420, 20, '#CDEBFA', 9); for (let i = 0; i < 4; i++) { const u = (t * 0.5 + i / 4) % 1; K.rrect(1200 - u * 1500, 520, 140, 60, 30, '#fff', 0); } K.rrect(-100, 1250, 1280, 900, 0, '#6B7280', 10); };
  shot(22, [540, 860], 0.06, 'on the bus: he sits next to a man', (lt, d, t, w) => { bus(t); const b = 6 * Math.abs(Math.sin(t * 9)); person(730, 820 + b, 1.05, { hair: '#2B2430', skin: '#C68E66', shirt: '#57A98B', mood: 'flat', lx: -0.6 }); gog({ x: 330, y: 1700 + b, s: 1.35, view: 'front', mood: 'smile', look: [0.4, 0], blink: blink(t, 5) }); });
  cue(L(22) + 0.1, 'step', { gain: 0.4 });
  shot(23, [600, 800], 0.12, 'the man winds up... ACHOO, a green spray', (lt, d, t, w) => { bus(t); const s = w('sneezes', 23) + 0.25, k = lt > s; person(720, 840, 1.25, { hair: '#2B2430', skin: '#C68E66', shirt: '#57A98B', mood: k ? 'achoo' : 'pre' }); if (k) { const u = seg(lt, s, s + 0.5); for (let i = 0; i < 12; i++) { const a = Math.PI + (rnd(i) - 0.5) * 0.9; K.circ(720 + Math.cos(a) * u * (300 + 300 * rnd(i + 3)), 900 + Math.sin(a) * u * 300, 12 + 8 * rnd(i + 5), SLIME, 4); } word('ACHOO!', 420, 380, 170, '#fff', -0.1, pop(lt, s)); } });
  cue(Wd('sneezes', 23) + 0.2, 'achoo', { gain: 0.9 });
  shot(24, [540, 800], 0.12, 'germs zoom right at YOU (camera), grinning', (lt, d, t, w) => { loud('#D9F7B5', '#E6FAD0', t); for (let i = 0; i < 7; i++) { const u = clamp(lt * 0.9 + i * 0.06), a = i * 0.9; germ(540 + Math.cos(a) * 250 * (1 - u * 0.3), 760 + Math.sin(a) * 280 * (1 - u * 0.3), lerp(30, 120, u), 'mean', t, i % 2 ? '#7ED957' : '#5BC86A'); } });
  cue(L(24) + 0.05, 'zip', { gain: 0.6 });
  shot(25, [540, 760], 0.12, 'the germs fly straight up his nose', (lt, d, t, w) => { A.bg('#E6FAD0', '#C9F09E'); const [nx, ny] = NOSE(540, 600, 340); head(540, 600, 340, { mood: 'shock', look: [0, 1], blink: 0 }); for (let i = 0; i < 7; i++) { const u = (lt * 1.1 + i / 7) % 1; if (u < 0.95) germ(lerp(i % 2 ? -100 : 1180, nx, eio(u)), lerp(1250, ny + 30, eio(u)), 50 * (1 - 0.6 * u), 'mean', t); } });
  cue(Wd('straight', 25), 'zip', { gain: 0.4 });
  shot(26, [540, 800], 0.06, 'inside: dry floor, germs skate through laughing', (lt, d, t, w) => { inside(t, 0); for (let i = 0; i < 4; i++) { const u = (lt * 0.7 + i / 4) % 1; germ(lerp(-120, 1200, u), 930 - 50 * Math.abs(Math.sin(u * 8 + i)), 100, 'happy', t); } });
  shot(27, [540, 800], 0.08, 'with snot: germs stuck in a slime net, sulking. NET', (lt, d, t, w) => { inside(t, 1); for (let i = 0; i < 4; i++) germ(230 + i * 207, 930 + 8 * Math.sin(t * 8 + i), 95, 'sad', t); ctx.globalAlpha = 0.85; for (let i = 0; i < 8; i++) K.line([[80 + i * 130, 790], [160 + i * 130, 1060]], 9, SLIMED); for (let i = 0; i < 8; i++) K.line([[160 + i * 130, 790], [80 + i * 130, 1060]], 9, SLIMED); ctx.globalAlpha = 1; A.tag('NET', 540, 620, pop(lt, w('net', 27)) * 1.2, SLIME); });
  cue(Wd('net', 27), 'plop', { gain: 0.8 });
  // 28-31: bedtime
  const night = () => { A.bg('#2A2F5E', '#3C4384'); K.circ(880, 300, 92, '#FFF1B8', 0); K.circ(918, 274, 82, '#2C3161', 0); for (let i = 0; i < 10; i++) K.circ(60 + rnd(i) * 700, 140 + rnd(i + 5) * 300, 5 + 4 * rnd(i + 9), '#fff', 0); };
  shot(28, [540, 820], 0.06, 'night: tucked in bed, eyes closed', (lt, d, t, w) => { night(); K.rrect(60, 640, 960, 640, 70, '#8A5A34', 13); K.rrect(180, 700, 720, 300, 110, '#fff', 11); head(540, 830, 230, { mood: 'calm', blink: 1 }); path((c) => { c.moveTo(-60, 1120); c.quadraticCurveTo(540, 1040, 1140, 1120); c.lineTo(1140, 2100); c.lineTo(-60, 2100); c.closePath(); }, '#F28C6A', 12); });
  shot(29, [540, 760], 0.1, 'close: his eyes pop open, itch squiggles at the nose', (lt, d, t, w) => { night(); const [nx, ny] = NOSE(540, 680, 340); head(540, 680, 340, { mood: 'sus', look: [0, 1], blink: 0 }); if (lt > w('itches', 29) - 0.1) itch(nx, ny, t); });
  shot(30, [540, 760], 0.1, 'the itch turns into a red glow with steam', (lt, d, t, w) => { night(); const [sx, sy] = A.shake(t, 5); const [nx, ny] = NOSE(540 + sx, 680 + sy, 340); head(540 + sx, 680 + sy, 340, { mood: 'shock', look: [0, 1], blink: 0, ncol: '#FF4D4D', nk: 1.55 }); heat(nx, ny - 60, t); });
  cue(Wd('burns', 30), 'sizzle', { dur: 0.7, gain: 0.6 });
  shot(31, [540, 800], 0.06, 'he rubs his nose while the clock races to 3 am', (lt, d, t, w) => { night(); gog({ x: 400, y: 1720, s: 1.45, pose: 'facepalm', mood: 'sad', blink: 0, look: [0, 0] }); clock(820, 560, 0.9, 11 + 4 * seg(lt, 0, d)); });
  cue(L(31) + 0.2, 'tock'); cue(L(31) + 0.6, 'tock'); cue(L(31) + 1.0, 'tock');
  // 32-37: the number
  shot(32, [540, 820], 0.12, 'QUICK GUESS: finger up, a big ?', (lt, d, t, w) => { loud('#FFD24A', '#FFDC70', t); gog({ x: 500, y: 1760, s: 1.75, pose: 'hold-on', mood: 'sus', look: [0.2, 0] }); K.mark('?', 800, 440, 2.2 * pop(lt, w('guess', 32)) * (1 + 0.05 * Math.sin(t * 14))); });
  cue(Wd('guess', 32), 'pop');
  shot(33, [540, 800], 0.08, 'a snot blob: how much a day?', (lt, d, t, w) => { A.bg('#E4F9C6', '#C9F09E'); blob(540, 820, 230, 'o', t); A.tag('A DAY?', 540, 340, pop(lt, w('day', 33)) * 1.1, '#fff'); });
  cue(Wd('slime', 33), 'plop', { gain: 0.6 });
  shot(34, [540, 760], 0.06, 'a quart jug fills to the top with slime: 1 QUART+', (lt, d, t, w) => { loud('#C9F09E', '#DAF5B8', t); const f = eo(seg(lt, 0.05, w('quart', 34) + 0.2)); jug(540, 760, 1.2, f * 1.02, t); if (f > 0.98) for (let i = 0; i < 3; i++) K.ell(400 + i * 140, 360 + 20 * Math.sin(t * 6 + i), 40, 26, SLIME, 6); A.tag('1 QUART+', 540, 1220, pop(lt, w('quart', 34)) * 1.0, '#FFE27A'); });
  cue(L(34) + 0.05, 'bubbles', { dur: 1.0, gain: 0.8 }); cue(Wd('quart', 34), 'bell', { gain: 0.6 });
  shot(35, [540, 760], 0.12, 'gulp: he swallows, a slime blob slides down his throat', (lt, d, t, w) => { A.bg('#FFE3C2', '#FFC99C'); const g = w('swallow', 35); head(540, 620, 340, { mood: lt > g ? 'happy' : 'calm', look: [0, 0.2], blink: blink(t, 6) }); const u = seg(lt, g, g + 0.7); if (u > 0 && u < 1) blob(565, lerp(1000, 1500, u), 70, 'happy', t); });
  cue(Wd('swallow', 35) + 0.05, 'gulp', { gain: 0.9 });
  shot(36, [540, 800], 0.08, 'a clock spins through the day, a gulp every tick', (lt, d, t, w) => { loud('#FFE3C2', '#FFD3AA', t); clock(540, 700, 1.6, 8 + 12 * seg(lt, 0, d)); for (let i = 0; i < 3; i++) { const k = pop(lt, 0.1 + i * 0.3); at(240 + i * 300, 1130, k * 0.6, () => blob(0, 0, 100, 'happy', t)); } });
  for (let i = 0; i < 3; i++) cue(L(36) + 0.1 + i * 0.3, 'gulp', { gain: 0.5 });
  shot(37, [540, 820], 0.06, 'he smiles, totally unaware; a tiny slime buddy rides a slide', (lt, d, t, w) => { K.room('mint', 1230); gog({ x: 380, y: 1700, s: 1.45, pose: 'thumbs-up', mood: 'smile', look: [-0.3, -0.4], blink: blink(t, 7) }); const u = (lt * 0.6) % 1; K.line([[700, 500], [880, 1100]], 16, '#9FD3F2'); blob(lerp(720, 870, u), lerp(510, 1040, u) - 60, 70, 'happy', t); });
  cue(L(37) + 0.2, 'slide', { dur: 0.6, gain: 0.5 });
  // 38-40: the question and the loop
  shot(38, [540, 820], 0.06, 'smells he would miss pop around him: rose, cookie, pizza, rain', (lt, d, t, w) => { loud('#FFE3EC', '#FFD0DF', t); head(540, 760, 250, { mood: 'think', look: [Math.cos(t * 3) * 0.8, Math.sin(t * 3) * 0.6], blink: blink(t, 8) });
    const items = [[250, 420, () => rose(0, 0, 0.6, 1, 'happy')], [830, 420, () => { K.circ(0, 0, 110, '#D39A5F', 10); for (const [a, b] of [[-40, -30], [30, -50], [20, 30], [-30, 40], [50, 10]]) K.circ(a, b, 14, '#5A3420', 0); }], [250, 1080, () => { path((c) => { c.moveTo(0, -120); c.lineTo(120, 100); c.lineTo(-120, 100); c.closePath(); }, '#FFC83D', 10); K.rrect(-130, 90, 260, 40, 16, '#D39A5F', 9); for (const [a, b] of [[0, -30], [-40, 50], [40, 50]]) K.circ(a, b, 18, P.red, 6); }], [830, 1080, () => { for (const [a, b, r] of [[-50, 0, 60], [10, -30, 76], [70, 0, 58]]) K.circ(a, b, r, '#CFE3F5', 9); for (const [a, b, r] of [[-50, 0, 60], [10, -30, 76], [70, 0, 58]]) K.circ(a, b, r, '#CFE3F5', 0); for (let i = 0; i < 4; i++) K.line([[-50 + i * 40, 70], [-62 + i * 40, 120]], 8, '#5B8DEF'); }]];
    items.forEach(([x, y, f], i) => { const k = pop(lt, 0.1 + i * 0.22); if (k > 0) at(x, y + 10 * Math.sin(t * 4 + i), k, f); }); });
  for (let i = 0; i < 4; i++) cue(L(38) + 0.1 + i * 0.22, 'pop', { gain: 0.5 });
  shot(39, [540, 820], 0.08, 'gross? he crosses his arms, then shrugs; the snot buddy bounces', (lt, d, t, w) => { K.room('blue', 1230); gog({ x: 330, y: 1700, s: 1.4, pose: lt > w('Sure', 39) ? 'shrug' : 'arms-crossed', mood: lt > w('Sure', 39) ? 'smile' : 'sus', look: [0.5, 0.2], blink: blink(t, 9) }); blob(800, 1000 - 16 * Math.abs(Math.sin(t * 5)), 140, 'happy', t); });
  cue(Wd('Sure', 39), 'boing', { gain: 0.4 });
  shot(40, [540, 800], 0.06, 'until the day: the tissue rises back to his nose = frame 0 (loop)', (lt, d, t, w) => { opener(lt, t, 1 - eio(seg(lt, 0, d - 0.15)), 'calm'); });
  return { shots: S, cues: CUES };
}
