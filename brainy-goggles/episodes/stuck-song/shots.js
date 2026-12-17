// UGH, WHY IS THAT SONG STUCK IN YOUR HEAD? A pink note rides the hero's head; a singing waffle takes over; gum shuts it up.
import { ctx, clamp, lerp, seg, eo, eio, eob, rnd, TAU, L, Wd } from './core/lib.js';
import * as K from './core/kit.js';
import * as A from './core/acts.js';
import { gog } from './core/gog.js';
const { P } = K, INK = '#141414';
const outline = (w = 8, c = INK) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
const pop = (lt, at, dur = 0.22) => (lt < at ? 0 : eob(seg(lt, at, at + dur)));
const path = (f, fill, w = 8) => { ctx.beginPath(); f(ctx); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (w) outline(w); };
const at = (x, y, s, f, rot = 0) => { if (!s) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); f(); ctx.restore(); };
const smile = (x, y, w, up = 1, lw = 8) => { ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x, y + w * 0.9 * up, x + w, y); outline(lw); };
const eye = (x, y, r, m = 'open', lx = 0, ly = 0) => {
  if (m === 'shut') { ctx.beginPath(); ctx.moveTo(x - r, y); ctx.quadraticCurveTo(x, y - r * 1.2, x + r, y); return outline(7); }
  if (m === 'x') { for (const q of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x - r * 0.8, y - r * 0.8 * q); ctx.lineTo(x + r * 0.8, y + r * 0.8 * q); outline(8); } return; }
  K.ell(x + lx * r * 0.4, y + ly * r * 0.4, r * 0.8, r * 1.05, INK, 0); K.circ(x + lx * r * 0.4 - r * 0.25, y + ly * r * 0.4 - r * 0.4, r * 0.3, '#fff', 0); };
const mouth = (x, y, w, h) => { path((c) => { c.moveTo(x - w, y); c.quadraticCurveTo(x, y - w * 0.15, x + w, y); c.quadraticCurveTo(x + w * 0.9, y + h, x, y + h); c.quadraticCurveTo(x - w * 0.9, y + h, x - w, y); c.closePath(); }, P.mouth, 7); ctx.save(); ctx.clip(); K.ell(x, y + h, w * 0.7, h * 0.42, P.tongue, 0); ctx.restore(); };
const loud = (a, b, t, x = 540, y = 800) => { A.bg(a); A.rays(x, y, b, 14, t * 3); };
/** a plain little note, used as confetti */
const mini = (x, y, s, rot = 0, col = INK, two = false) => at(x, y, s, () => { K.ell(0, 0, 22, 16, col, 0, -0.35); K.line([[19, -6], [19, -78]], 9, col); if (two) { K.ell(64, -8, 22, 16, col, 0, -0.35); K.line([[83, -14], [83, -86]], 9, col); K.line([[19, -78], [83, -86]], 16, col); } else { ctx.beginPath(); ctx.moveTo(19, -78); ctx.quadraticCurveTo(52, -62, 46, -30); outline(10, col); } }, rot);
const fly = (t, n, col, o = {}) => { const { x = 540, y = 800, r = 620, s = 1.1, sp = 0.45 } = o; for (let i = 0; i < n; i++) { const u = (t * sp + rnd(i + 3)) % 1, a = i * TAU / n + 0.4; ctx.globalAlpha = Math.min(1, 4 * (1 - u)); mini(x + Math.cos(a) * r * (0.45 + u * 0.75), y + Math.sin(a) * r * (0.45 + u * 0.75), s * (0.7 + 0.6 * u), 0.3 * Math.sin(t * 5 + i), col, i % 2); } ctx.globalAlpha = 1; };
/** the stuck song: a cheeky pink note. Origin = the bottom of its round head */
const song = (x, y, s, rot = 0, { t = 0, sq = 0, look = 0 } = {}) => at(x, y, s, () => { ctx.scale(1 + sq * 0.16, 1 - sq * 0.2);
  path((c) => { c.moveTo(62, -110); c.lineTo(62, -372); c.quadraticCurveTo(190, -330, 176, -196); c.quadraticCurveTo(150, -262, 98, -268); c.lineTo(98, -110); c.closePath(); }, '#FF5FA2', 10);
  K.ell(0, -92, 118, 92, '#FF5FA2', 10, -0.12); K.ell(-44, -138, 26, 13, 'rgba(255,255,255,0.65)', 0, -0.5);
  eye(-36, -104, 15, 'open', look, 0.2); eye(30, -110, 15, 'open', look, 0.2); mouth(0, -78, 30, 20 + 16 * Math.abs(Math.sin(t * 9))); }, rot);
/** Wobbly Waffle. Origin = centre. o: mood sing|smug|x|oops, t, legs, mic */
const waffle = (x, y, s, rot = 0, { mood = 'sing', t = 0, legs = true, look = 0, sq = 0, butter = true } = {}) => at(x, y, s, () => { ctx.scale(1 + sq * 0.14, 1 - sq * 0.16); const sw = Math.sin(t * 12);
  if (legs) { for (const q of [-1, 1]) { const k = sw * q * 12; K.line([[q * 70, 170], [q * 78 + k, 262]], 16); K.ell(q * 92 + k, 268, 36, 18, '#E8433A', 8); const ay = -40 - 50 * sw * q; K.line([[q * 178, 10], [q * 240, ay + 30], [q * 262, ay - 34]], 16); K.circ(q * 264, ay - 44, 24, '#fff', 8); } }
  K.rrect(-186, -186, 372, 372, 92, '#E2A24A', 11); K.rrect(-162, -162, 324, 324, 74, '#F6C66E', 0);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (!((i === 0 || i === 3) && (j === 0 || j === 3))) K.rrect(-146 + i * 76, -146 + j * 76, 64, 64, 14, '#DE9A40', 0);
  K.rrect(-112, -66, 224, 178, 70, '#F9D385', 0);
  if (butter) { at(6, -152, 1, () => { K.rrect(-58, -34, 116, 62, 14, P.butter, 8); K.rrect(-42, -24, 40, 12, 6, 'rgba(255,255,255,0.8)', 0); }, -0.08); }
  const em = mood === 'x' ? 'x' : mood === 'sing' ? 'shut' : 'open'; eye(-50, -10, 20, em, look); eye(50, -10, 20, em, look);
  for (const q of [-1, 1]) K.ell(q * 88, 34, 22, 13, '#FF9E8C', 0);
  if (mood === 'sing') mouth(0, 26, 42, 34 + 30 * Math.abs(Math.sin(t * 10))); else if (mood === 'smug') smile(0, 36, 34, 0.8, 9); else if (mood === 'oops') K.ell(0, 56, 18, 24, P.mouth, 7); else smile(0, 62, 26, -0.8, 9); }, rot);
/** the hero's big face */
const face = (cx, cy, r, w, m, o = {}) => A.closeup(cx, cy, r, { noEyes: true, noMouth: true, ...o, fx: () => { if (o.br !== undefined) A.brows(o.br, o.bdy || 0); A.wide({ k: 1.2, ...w }); m && m(); o.top && o.top(); } });
const grr = () => { ctx.beginPath(); ctx.moveTo(352, 330); for (let i = 1; i <= 6; i++) ctx.lineTo(352 + i * 16, 330 + (i % 2 ? -13 : 7)); outline(10); };
const flat = (w = 32) => { ctx.beginPath(); ctx.moveTo(401 - w, 322); ctx.lineTo(401 + w, 322); outline(10); };
const smirk = () => { ctx.beginPath(); ctx.moveTo(360, 322); ctx.quadraticCurveTo(410, 342, 446, 304); outline(10); };
const spiral = () => [[332, 219], [470, 219]].forEach(([x, y], i) => { K.circ(x, y, 60, '#fff', 8); });
const swirl = (t) => { spiral(); [[332, 219], [470, 219]].forEach(([x, y], i) => { ctx.beginPath(); for (let j = 0; j <= 60; j++) { const a = j * 0.26 + t * 9 * (i ? -1 : 1), r = j * 0.82; ctx[j ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); } outline(7); }); };
/** pink gum bubble with a shine */
const bubble = (x, y, r) => { if (r < 4) return; K.circ(x, y, r, '#FF8CC0', 10); K.ell(x - r * 0.4, y - r * 0.42, r * 0.2, r * 0.12, 'rgba(255,255,255,0.85)', 0, -0.7); };
/** one person in the crowd */
const SK = ['#F3C7A2', '#8D5A3B', '#FFD9B8', '#C98B5E', '#5F3B28', '#EDB98C', '#A86E47', '#FFE0C6', '#75492F', '#D9A074'], HR = ['#3B2A20', '#17130F', '#D98B3A', '#17130F', '#241811', '#8A4B2A', '#17130F', '#E9C46A', '#241811', '#B9BEC8'], SH = ['#4E8FE0', '#F2B632', '#3FB66B', '#E8433A', '#8E6BE8', '#F28C6A', '#19B5B0', '#E86BAA', '#5B77C9', '#F2B632'];
const person = (i, x, y, s, { t = 0, mood = 'ugh', look = 0, long = 231 } = {}) => at(x, y, s, () => { path((c) => { c.moveTo(-104, long); c.lineTo(-104, 230); c.quadraticCurveTo(-100, 104, 0, 100); c.quadraticCurveTo(100, 104, 104, 230); c.lineTo(104, long); c.closePath(); }, SH[i], 9);
  if (i % 3 === 0) { for (const q of [-1, 1]) K.ell(q * 84, 20, 34, 92, HR[i], 9); } K.circ(0, 0, 96, SK[i], 9);
  path((c) => { c.arc(0, 0, 96, Math.PI * 1.02, Math.PI * 1.98); c.quadraticCurveTo(40 * (i % 2 ? -1 : 1), -62, -95, -6); c.closePath(); }, HR[i], 9);
  for (const q of [-1, 1]) eye(q * 34, 12, 13, 'open', look, mood === 'ugh' ? -0.9 : 0); mood === 'ugh' ? smile(0, 52, 20, -0.8, 8) : smile(0, 42, 24, 0.9, 8); });
const toaster = (x, y, s, t) => at(x, y, s, () => { K.rrect(-330, -190, 660, 430, 90, '#E9473F', 12); K.rrect(-300, -168, 250, 34, 17, 'rgba(255,255,255,0.45)', 0); K.rrect(-250, 232, 110, 40, 14, '#3B3F45', 9); K.rrect(140, 232, 110, 40, 14, '#3B3F45', 9); K.circ(236, 120, 42, '#FFF3D6', 9); K.line([[236, 120], [258, 96]], 9); eye(-70, 20, 22); eye(50, 20, 22); smile(-10, 62, 40, 0.9, 10); });
/** the stage inside the head */
const stage = (t, col, inner) => { A.bg('#16AFAA', '#0F8F8B'); A.closeup(540, 790, 560, { noEyes: true, noMouth: true }); const win = () => { ctx.beginPath(); ctx.ellipse(540, 850, 462, 372, 0, 0, TAU); };
  ctx.save(); win(); ctx.fillStyle = col; ctx.fill(); ctx.clip();
  for (const q of [-1, 1]) { ctx.fillStyle = 'rgba(255,240,170,0.5)'; ctx.beginPath(); ctx.moveTo(540 + q * 420, 420); ctx.lineTo(540 - q * 40 + q * 60 * Math.sin(t * 2), 1200); ctx.lineTo(540 + q * 330 + q * 60 * Math.sin(t * 2), 1200); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = '#B5476E'; ctx.fillRect(-100, 1085, 1300, 600); K.line([[-100, 1085], [1200, 1085]], 9);
  ctx.translate(540, 1150); ctx.scale(0.86, 0.86); ctx.translate(-540, -1200); inner(); ctx.restore(); win(); outline(14); };
const mic = (x, y, s, rot = 0) => at(x, y, s, () => { K.rrect(-13, 0, 26, 130, 12, '#3B3F45', 7); K.circ(0, -18, 38, '#BCC3CE', 8); K.line([[-30, -22], [30, -22]], 5); K.line([[-24, -2], [24, -2]], 5); }, rot);
/** strip of the song: n blocks, the k-th one is the tiny piece */
const COL = ['#4E8FE0', '#8E6BE8', '#3FB66B', '#F28C6A', '#FF5FA2', '#19B5B0', '#F2B632'];
const block = (x, y, w, h, c, i, on = 1) => { K.rrect(x, y, w, h, 18, on ? c : '#C9CCD8', 9); mini(x + w / 2 - 12, y + h / 2 + 34, 1, 0, on ? '#fff' : '#E9EAF0', i % 2 && w > 120); };
/** the piece bent into a loop with running arrows */
const ring = (x, y, R, t, w = 92) => { ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); outline(w + 20); ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); outline(w, '#FF5FA2'); for (let i = 0; i < 10; i++) { const a = t * 3.4 + i * TAU / 10; i % 2 ? at(x + Math.cos(a) * R, y + Math.sin(a) * R, 1, () => { ctx.beginPath(); ctx.moveTo(-14, -20); ctx.lineTo(12, 0); ctx.lineTo(-14, 20); outline(13, '#fff'); }, a + Math.PI / 2) : mini(x + Math.cos(a) * R - 8, y + Math.sin(a) * R + 24, 0.72, 0, '#fff'); } };

export function buildShots() {
  const S = [], CUES = []; const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  /** a picture that starts at time a */
  const shotAt = (id, a, cam, zoom, note, draw, snd = 'whoosh') => { S.push({ id, at: a, cam, zoom, note, draw: (lt, d, t) => draw(lt, d, t, (word, ln) => Wd(word, ln) - a - 0.04) }); if (a > 0 && snd) cue(a, snd, { gain: 0.4 }); };
  const shot = (i, ...r) => shotAt('L' + i, i === 0 ? 0 : L(i) - 0.07, ...r);
  /** the opening picture; also the last one */
  const stuck = (t, hit = 0, dx = 0) => { loud('#16AFAA', '#2AC3BB', t); fly(t, 8, 'rgba(255,255,255,0.75)', { y: 780 }); const [sx, sy] = A.shake(t, 5 + 7 * hit); const b = Math.abs(Math.sin(t * 7.5 + 0.9));
    face(540 + sx + dx, 880 + sy, 350, { l: [0.15, -0.95], r: [-0.1, -0.95], k: 1.24 }, grr, { br: -0.55, bdy: -4 }); song(555 + sx + dx, 610 + sy - b * 46, 1.12, 0.14 * Math.sin(t * 7.5), { t, sq: 0.9 * (1 - b) ** 2 }); };

  // 0 · the face: a note bounces on his head and will not leave
  shot(0, [540, 800], 0.1, 'furious face, a pink note bounces on his head', (lt, d, t, w) => stuck(t, seg(lt, w('stuck', 0), w('stuck', 0) + 0.1)));
  cue(0.0, 'boing', { gain: 0.6 }); cue(Wd('stuck', 0), 'plop', { gain: 0.6 }); cue(Wd('again', 0) + 0.1, 'boing', { gain: 0.45 });

  // 1 · the whole song is a long strip; only one tiny piece is stuck
  shot(1, [540, 640], 0.06, 'a long song strip slides by; everything turns grey except one tiny piece', (lt, d, t, w) => { A.bg('#FFE7A8', '#FFD06B'); const one = lt > w('one', 1), tn = pop(lt, w('tiny', 1), 0.3), off = -900 * eo(seg(lt, 0, w('one', 1)));
    for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) { const k = r === 1 && i === 6, x = -60 + i * 190 + off * (r === 1 ? 1 : 0.8) + (r % 2 ? 0 : 60); if (!k) block(x, 190 + r * 210, 178, 180, COL[(i + r * 2) % 7], i, !one); }
    const bx = -60 + 6 * 190 + off; at(lerp(bx + 89, 540, tn), lerp(490, 500, tn), 1 + 1.0 * tn, () => block(-89, -90, 178, 180, '#FF5FA2', 1, 1), 0.06 * Math.sin(t * 9) * tn);
    A.closeup(540, 1035, 200, { mood: one ? 'shock' : 'calm', look: [0, -1] }); });
  cue(Wd('one', 1), 'pop'); cue(Wd('tiny', 1), 'boing', { gain: 0.45 });
  // 2 · the piece bends into a loop
  shot(2, [540, 720], 0.08, 'the tiny piece bends into a spinning loop, 20 SEC in the middle', (lt, d, t, w) => { loud('#6D5BD0', '#7E6CE0', t, 540, 720); ring(540, 740, 410 * (0.75 + 0.25 * eob(seg(lt, 0, 0.3))), t); const n = Math.min(20, Math.round(20 * seg(lt, 0.1, w('seconds', 2) + 0.1))); K.label(String(n), 540, 700, 320, '#fff'); K.label('SECONDS', 540, 890, 104, '#FFD43B'); });
  for (let k = 0; k < 7; k++) cue(L(2) + 0.1 + k * 0.1, 'tock', { gain: 0.45 });
  shotAt('L2b', Wd('on', 2) - 0.06, [540, 800], 0.12, 'on repeat: the loop spins around his dizzy head', (lt, d, t) => { loud('#FF7A59', '#FF8F70', t); ring(540, 800, 430, t * 1.7, 100); A.closeup(540 + 14 * Math.sin(t * 6), 800, 285, { noEyes: true, noMouth: true, tilt: 0.12 * Math.sin(t * 6), fx: () => { swirl(t); ctx.beginPath(); ctx.moveTo(350, 325); for (let i = 1; i <= 20; i++) ctx.lineTo(350 + i * 5, 325 + 9 * Math.sin(i * 0.9 + t * 8)); outline(10); } }); });
  cue(Wd('repeat', 2), 'zip', { gain: 0.5 });

  // 3 · my turn: the toaster
  shot(3, [540, 800], 0.07, 'smirking hero behind a toaster; a waffle pops out on "mine"', (lt, d, t, w) => { K.room('mint', 1100); K.windowPane(190, 330, 250, 290); const m = w('mine', 3), u = seg(lt, m, m + 0.28), up = u < 1 ? eo(u) : 1; const j = lt < m ? 5 * Math.sin(t * 60) : 0;
    face(745, 520, 225, { l: [-0.5, 0.6], r: [-0.5, 0.6], k: 1.1 }, smirk, { br: 0.35 }); ctx.save(); ctx.beginPath(); ctx.rect(-300, -300, 1700, 300 + 850); ctx.clip(); if (lt > m) waffle(385, lerp(1010, 640, up), 0.95, 0.1 * Math.sin(t * 10), { mood: 'smug', t, legs: false, look: 1 }); ctx.restore(); K.rrect(-100, 1150, 1300, 900, 10, P.wood, 10); toaster(450 + j, 1010, 1, t); });
  cue(L(3) + 0.15, 'tock', { gain: 0.6 }); cue(L(3) + 0.32, 'tock', { gain: 0.6 }); cue(Wd('mine', 3), 'boing', { gain: 0.6 });

  // 4-5 · the waffle sings
  shot(4, [540, 760], 0.1, 'the waffle sings and wobbles, huge', (lt, d, t) => { loud('#FF5FA2', '#FF78B2', t, 540, 720); fly(t, 10, '#fff', { y: 720, sp: 0.8, s: 1.3 }); waffle(540, 700 - 40 * Math.abs(Math.sin(t * 6)), 1.75, 0.3 * Math.sin(t * 6), { t, mood: 'sing', sq: 0.5 * Math.cos(t * 12) }); });
  shot(5, [540, 760], 0.06, 'three waffles in a kick line', (lt, d, t) => { loud('#F2B632', '#F8C650', t, 540, 720); fly(t, 8, '#fff', { y: 560, sp: 0.8 }); for (const [x, y, s, p] of [[190, 560, 0.95, 1], [890, 560, 0.95, 2], [540, 830, 1.3, 0]]) waffle(x, y - 36 * Math.abs(Math.sin(t * 6 + p)), s, 0.3 * Math.sin(t * 6 + p * 2), { t: t + p, mood: 'sing' }); });
  shotAt('L5b', Wd('whoops', 5) - 0.07, [540, 900], 0.05, 'whoops: the waffle falls flat on its face in syrup', (lt, d, t) => { loud('#4E8FE0', '#639EE6', t, 540, 900); const u = seg(lt, 0, 0.2), hit = u >= 1, k = eo(seg(lt, 0.2, 0.42)); ctx.fillStyle = '#FFF3D6'; ctx.fillRect(-300, 1010, 1700, 1300); K.line([[-300, 1010], [1400, 1010]], 10);
    if (hit) { K.ell(540, 1030, 480 * k, 66 * k, '#A8571C', 10); for (let i = 0; i < 9; i++) { const a = Math.PI + (i + 0.5) * Math.PI / 9, r = 260 + 330 * k; K.circ(540 + Math.cos(a) * r, 990 + Math.sin(a) * r * 0.75 + 260 * seg(lt, 0.25, 0.75) ** 2, 26 - 16 * rnd(i), '#A8571C', 7); } }
    waffle(540, hit ? 780 : lerp(500, 780, u * u), 1.45, hit ? 1.571 : lerp(0.3, 1.571, u), { t: hit ? 0 : t, mood: hit ? 'x' : 'oops', butter: !hit, sq: 0 }); if (hit) at(300 - 110 * k, 640 - 200 * Math.sin(Math.PI * seg(lt, 0.2, 0.7)) + 250 * seg(lt, 0.45, 0.75), 1.3, () => K.rrect(-58, -34, 116, 62, 14, P.butter, 8), lt * 8); }, 'zip');
  cue(Wd('whoops', 5) + 0.12, 'slam', { gain: 0.7 }); cue(Wd('whoops', 5) + 0.2, 'plop', { gain: 0.7 });

  // 6 · the dare
  shot(6, [540, 820], 0.12, 'he stares at you; tiny waffles creep out from behind his head on "hear"', (lt, d, t, w) => { A.bg('#253063', '#3C4A8C'); const h = w('not', 6); for (let i = 0; i < 6; i++) { const k = pop(lt, h + 0.12 * i, 0.3); if (!k) continue; const a = -Math.PI + (i + 0.5) * Math.PI / 6; waffle(540 + Math.cos(a) * 425 * k, 830 + Math.sin(a) * 520 * k, 0.46, 0.35 * Math.sin(t * 8 + i), { t: t + i, mood: 'sing' }); } face(540, 850, 315, { l: [0, 0], k: 1.16 }, smirk, { br: lt > h ? -0.1 : 0.35 }); });
  // 7 · one idea
  shot(7, [540, 800], 0.05, 'thinking face, a light bulb', (lt, d, t, w) => { K.room('yellow', 1500); const b = pop(lt, w('idea', 7)); gog({ x: 500, y: 2090, s: 2.1, pose: 'think', mood: 'think', look: [0.5, -1] }); at(850, 330, 1.15 * b, () => { for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + t; K.line([[Math.cos(a) * 130, Math.sin(a) * 130], [Math.cos(a) * 168, Math.sin(a) * 168]], 13, '#F2B632'); } K.circ(0, 0, 100, '#FFE45C', 10); K.rrect(-44, 84, 88, 64, 14, '#BCC3CE', 9); K.line([[-40, 116], [40, 116]], 6); smile(0, 24, 30, 0.9); eye(-30, -12, 13); eye(30, -12, 13); }); });
  cue(Wd('idea', 7), 'pop');
  shotAt('L7b', Wd('the', 7) - 0.05, [540, 800], 0.07, 'inside the head: a tiny him with a microphone on a stage', (lt, d, t) => { stage(t, '#FF9DB5', () => { gog({ x: 540, y: 1190, s: 0.98, view: 'front', mood: 'calm', noEyes: true, noMouth: true, tilt: 0.1 * Math.sin(t * 6), bob: 14 * Math.abs(Math.sin(t * 6)), fx: () => { for (const x of [332, 470]) eye(x, 222, 24, 'shut'); A.openMouth({ w: 40, h: 34 + 18 * Math.sin(t * 11), y: 322, teeth: false }); } }); mic(640, 800 - 14 * Math.abs(Math.sin(t * 6)), 1.15, 0.55); fly(t, 6, '#fff', { y: 700, r: 400 }); }); });
  // 8 · a duet that will not stop
  shot(8, [540, 800], 0.07, 'the inner voice and the waffle sing together', (lt, d, t) => { stage(t, '#8E6BE8', () => { const b = 26 * Math.abs(Math.sin(t * 7)); gog({ x: 330, y: 1210, s: 0.82, view: 'front', noEyes: true, noMouth: true, mood: 'calm', tilt: 0.14 * Math.sin(t * 7), bob: b, fx: () => { for (const x of [332, 470]) eye(x, 222, 24, 'shut'); A.openMouth({ w: 46, h: 40 + 18 * Math.sin(t * 11), y: 324, teeth: false }); } }); waffle(735, 870 - b, 0.92, 0.22 * Math.sin(t * 7), { t, mood: 'sing' }); fly(t, 4, '#fff', { y: 560, r: 380, sp: 0.8 }); }); });

  // 9 · give the mouth a job
  shot(9, [540, 760], 0.1, 'the mouth gets a NOW HIRING sign', (lt, d, t, w) => { A.bg('#CDEBD6', '#8FD3A8'); const j = lt > w('job', 9) ? 1 : 0; face(540, 880, 355, { l: j ? [0, 0.9] : [0, 0.2], k: 1.12 }, () => (j ? A.openMouth({ w: 40, h: 34, y: 322 }) : flat(30)), { br: j ? -0.2 : 0.1 }); at(540, lerp(-200, 265, eob(seg(lt, w('mouth', 9) - 0.1, w('mouth', 9) + 0.25))), 1, () => { K.line([[-260, -400], [-260, -60]], 9); K.line([[260, -400], [260, -60]], 9); K.rrect(-400, -92, 800, 184, 26, '#FFD43B', 11); K.label('NOW HIRING', 0, 6, 108); }, 0.02 * Math.sin(t * 5)); });
  cue(Wd('mouth', 9), 'pop'); cue(Wd('job', 9), 'bell', { gain: 0.5 });
  // 10 · gum
  shot(10, [540, 880], 0.08, 'a gum stick flies in, cheeks chew, a bubble grows on "gum"', (lt, d, t, w) => { loud('#19B5B0', '#2CC7C0', t); const g = w('some', 10), b = seg(lt, w('gum', 10), d); const ch = Math.sin(t * 22); face(540, 760, 400, { l: lt < g ? [0.3, 0.8] : [0, -0.2 + 0.9 * b], k: 1.2 }, () => (lt < g ? A.openMouth({ w: 46, h: 46, y: 320 }) : A.cheeks(1, ch)), { br: -0.1, bdy: -8 }); if (lt < g) { const u = eo(seg(lt, 0, g)); at(lerp(1150, 600, u), lerp(1300, 1010, u), lerp(1.5, 0.7, u), () => { K.rrect(-190, -46, 380, 92, 16, '#FF8CC0', 10); K.rrect(20, -50, 180, 100, 10, '#E3E5EC', 10); }, -0.5); } else bubble(575, 1030 + 60 * b, 170 * eob(b)); });
  cue(Wd('some', 10), 'gulp', { gain: 0.3 }); cue(Wd('gum', 10), 'bubbles', { gain: 0.8, dur: 0.6 });
  // 11 · the test: both chew
  shot(11, [540, 830], 0.06, 'hero and a friend chew; TEST clipboard; the waffle sings beside them', (lt, d, t) => { K.room('blue', 1500); const chew = (x, y, k) => Math.sin(t * 20 + k); A.closeup(300, 900, 250, { noEyes: true, noMouth: true, fx: () => { A.wide({ k: 1.1, l: [0.6, -0.7] }); A.cheeks(1, Math.sin(t * 20)); } }); A.pal(800, 1180, 1.65, { mouth: 'shut', t }); bubble(330, 1080, 62 + 22 * Math.sin(t * 5)); bubble(764, 872, 78 + 26 * Math.sin(t * 5 + 2)); waffle(540, 330, 0.8, 0.28 * Math.sin(t * 7), { t, mood: 'sing' }); fly(t, 6, '#FF5FA2', { y: 330, r: 420, s: 0.95, sp: 0.8 }); });
  // 12 · the tune fades
  shot(12, [540, 800], 0.03, 'back in the head: gum over his mouth, the waffle shrinks, volume drops', (lt, d, t, w) => { const u = eio(seg(lt, w('tune', 12) - 0.2, w('less', 12) + 0.25)); stage(t * (1 - u * 0.8), '#FF9DB5', () => { gog({ x: 315, y: 1210, s: 0.86, view: 'front', mood: 'calm', noEyes: true, noMouth: true, fx: () => { A.wide({ k: 1.05, l: [0.6, 0] }); } }); bubble(338, 830, 88 + 8 * Math.sin(t * 9)); waffle(745, lerp(900, 1080, u), lerp(0.82, 0.3, u), 0.2 * Math.sin(t * 7) * (1 - u), { t, mood: u > 0.35 ? 'sad' : 'sing' }); for (let i = 0; i < 5; i++) { const on = i < Math.round(lerp(5, 1, u)); K.rrect(520 + i * 62, 500 - i * 24, 44, 60 + i * 24, 12, on ? '#3FB66B' : 'rgba(255,255,255,0.55)', 8); } }); });
  cue(Wd('tune', 12), 'slide', { gain: 0.6, dur: 0.8 }); cue(Wd('less', 12) + 0.2, 'plop', { gain: 0.5 });

  // 13-14 · nine in ten
  const grid = [[230, 520], [540, 520], [850, 520], [150, 830], [410, 830], [930, 830], [230, 1140], [540, 1140], [850, 1140]];
  shot(13, [540, 780], 0.05, 'ten people, notes land on 9 of them, one is spared', (lt, d, t, w) => { A.bg('#FFE08A', '#FFC94D'); const row = (k) => { grid.forEach(([x, y], i) => { if (Math.floor(i / 3) === k) person(i, x, y, 1.02, { t, mood: lt > 0.21 + i * 0.07 ? 'ugh' : 'ok' }); }); if (k === 1) person(9, 670, 830, 1.02, { t, mood: 'ok', look: 0.9 * Math.sin(t * 5) }); };
    for (let k = 0; k < 3; k++) { row(k); const y = 665 + k * 310, h = k === 2 ? 900 : 200; for (let i = 0; i < 6; i++) K.rrect(-150 + (k % 2) * 70 + i * 216, y, 206, h, 44, k % 2 ? '#C23A54' : '#D94A63', 9); } grid.forEach(([x, y], i) => { const k = seg(lt, 0.06 + i * 0.07, 0.24 + i * 0.07); if (k > 0) song(x + 4, lerp(y - 180, y - 88, k * k) - (k >= 1 ? 9 * Math.abs(Math.sin(t * 7 + i)) : 0), 0.3 * eo(clamp(k * 2)), 0.14 * Math.sin(t * 7 + i), { t: t + i }); }); A.tag('9 IN 10', 540, 225, pop(lt, w('nine', 13)) * 1.2, '#fff'); });
  for (let i = 0; i < 9; i++) cue(L(13) + 0.12 + i * 0.07, 'pop', { gain: 0.3 }); cue(Wd('ten', 13), 'pop', { gain: 0.6 });
  shot(14, [540, 820], 0.08, 'days of the week tick off, then the note lands on "week"', (lt, d, t, w) => { A.bg('#BFE3F2', '#8FCBE6'); const u = seg(lt, w('week', 14) + 0.06, w('week', 14) + 0.36); person(5, 70, 1080, 1.9, { t, long: 900 }); person(3, 1010, 1080, 1.9, { t, long: 900 }); for (const [x, p] of [[78, 0], [1014, 1]]) song(x, 908 - 34 * Math.abs(Math.sin(t * 7 + p)), 0.7, 0.1 * Math.sin(t * 7), { t });
    person(0, 540, 940, 2.9, { long: 600, mood: u >= 1 ? 'ugh' : 'ok', look: 0.9 * Math.sin(t * 4) }); if (u > 0) song(552, lerp(60, 686, u * u) - (u >= 1 ? 36 * Math.abs(Math.sin((t - L(14)) * 7)) : 0), 0.95, 0.1 * Math.sin(t * 8), { t });
    [...'MTWTFSS'].forEach((c, i) => { const on = lt > 0.1 + i * (w('week', 14) - 0.1) / 7; at(132 + i * 136, 215, on ? 1 : 0.9, () => { K.rrect(-58, -66, 116, 132, 24, on ? '#FFD43B' : '#fff', 9); K.label(c, 0, 6, 84); }); }); });
  for (let i = 0; i < 7; i++) cue(L(14) + 0.04 + i * (Wd('week', 14) - L(14) - 0.07) / 7, 'tock', { gain: 0.4 });
  cue(Wd('week', 14) + 0.36, 'boing', { gain: 0.4 });

  // 15 · sorry about the waffle
  shot(15, [540, 820], 0.1, 'deadpan hero, the waffle sits on his head and sings', (lt, d, t, w) => { K.room('mint', 1500); const b = Math.abs(Math.sin(t * 5)); const lk = lt > w('waffle', 15); face(540, 900, 335, { l: lk ? [0, -0.95] : [0, 0], k: 1.12 }, () => flat(26), { br: 0.25 }); waffle(540, 440 - 22 * b, 1.05, 0.14 * Math.sin(t * 5), { t, mood: lk ? 'smug' : 'sing', legs: false, sq: 0.4 * (1 - b) }); });
  cue(Wd('waffle', 15), 'tock', { gain: 0.5 });
  // 16 · your turn, and the pink note is back (meets frame 0)
  shot(16, [540, 820], 0.06, 'he leans in and asks; on "your head" the pink note lands and we are back at the start', (lt, d, t, w) => { const y = w('your', 16); if (lt > y + 0.12) return stuck(t + 0.15, 0); loud('#16AFAA', '#2AC3BB', t); face(540, 880, 350, { l: [0, 0], k: 1.16 }, smirk, { br: 0.3 }); const u = seg(lt, y - 0.16, y + 0.12); if (u > 0) song(555, lerp(-150, 600, u * u), 1.12, 0.1, { t }); at(850, 330, pop(lt, 0.08) * (u > 0 ? 1 - u : 1), () => K.mark('?', 0, 0, 1.7)); });
  cue(Wd('which', 16) + 0.05, 'pop'); cue(Wd('your', 16) + 0.1, 'pop', { gain: 0.5 });

  // the waffle's own little tune (made up here), and its echo when you try not to hear it
  const N = [523, 440, 587, 392];
  const sing = (t0, step, g, notes) => notes.forEach((f, i) => cue(t0 + i * step, 'mallet', { gain: g, f }));
  sing(L(4), 0.27, 0.9, [...N, ...N, 523, 440, 587]); sing(Wd('it', 6) + 0.19, 0.1, 0.4, N); sing(L(8), 0.3, 0.5, N); sing(L(11), 0.3, 0.5, [...N, ...N.slice(0, 2)]); sing(L(12) + 0.1, 0.34, 0.3, N); sing(Wd('waffle', 15) + 0.35, 0.13, 0.5, N);
  return { shots: S, cues: CUES };
}
