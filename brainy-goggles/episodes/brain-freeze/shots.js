// WHY DO YOU GET BRAIN FREEZE? IT'S YOUR MOUTH. Something cold hits the roof of your mouth, tiny blood tubes squeeze tight, then pop
// wide open. That sets off a pain alarm whose wire also runs to your forehead: pain at the wrong address (best guess so far).
// Opening style "object" (test simple-first-second): frame 0 = a giant ice cream bite, the hero already in pain; an ice block snaps
// round his head on "freeze". The last shot brings the same cone up to his open mouth (loop).
import { ctx, clamp, lerp, seg, eo, eio, eob, L, Wd, T, TAU, rnd } from './core/lib.js';
import * as K from './core/kit.js';
import * as A from './core/acts.js';
import { gog } from './core/gog.js';
const { P } = K, INK = '#141414';
const PINK = '#F7A8B8', GUM = '#E9788F', TONGUE = '#FF9A9A', ICE = '#C9F1FF', MINT = '#BDF3DF', BLOOD = '#E5484D', RED = '#E0393E';
const st = (w = K.LW, c = INK) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
const fl = (c) => { ctx.fillStyle = c; ctx.fill(); };
const at = (x, y, s, r, f) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s); f(); ctx.restore(); };

function face(x, y, s, mood = 'calm', look = [0, 0]) {
  at(x, y, s, 0, () => {
    const lx = look[0] * 7, ly = look[1] * 5;
    for (const sx of [-1, 1]) {
      const ex = sx * 44;
      if (mood === 'happy') { ctx.beginPath(); ctx.arc(ex, 6, 13, Math.PI * 1.1, Math.PI * 1.9); st(8); }
      else if (mood === 'squint') { ctx.beginPath(); ctx.moveTo(ex - 13 * -sx, -10); ctx.lineTo(ex + 10 * -sx, 0); ctx.lineTo(ex - 13 * -sx, 10); st(8); }
      else { const r = mood === 'shock' ? 18 : 14; K.circ(ex + lx, ly, r, INK, 0); K.circ(ex + lx - 5, ly - 5, r * 0.32, '#fff', 0); }
      if (mood === 'evil') { ctx.beginPath(); ctx.moveTo(ex + sx * 20, -30); ctx.lineTo(ex - sx * 16, -16); st(8); }
      K.ell(sx * 78, 30, 18, 11, '#FF8FA0', 0);
    }
    ctx.beginPath();
    if (mood === 'happy' || mood === 'evil') { ctx.moveTo(-26, 26); ctx.quadraticCurveTo(0, 62, 26, 26); ctx.closePath(); fl('#7A2A2E'); st(7); }
    else if (mood === 'shock') { ctx.ellipse(0, 42, 15, 20, 0, 0, TAU); fl('#7A2A2E'); st(6); }
    else if (mood === 'squint') { ctx.roundRect(-24, 28, 48, 20, 8); fl('#fff'); st(6); }
    else { ctx.moveTo(-18, 32); ctx.quadraticCurveTo(4, 48, 22, 30); st(7); }
  });
}
function flake(x, y, r, a = 0, w = 7, c = '#FFFFFF') {
  at(x, y, 1, a, () => { for (let i = 0; i < 6; i++) { ctx.rotate(TAU / 6); K.line([[0, 0], [0, -r]], w, c); K.line([[-r * 0.25, -r * 0.85], [0, -r * 0.6], [r * 0.25, -r * 0.85]], w, c); } });
}
const SPR = ['#FF6B6B', '#FFD43B', '#6BA8FF', '#FF8FD0'];
/** ice cream cone; (0,0) = middle of the scoop, scoop radius 230 */
function cone(x, y, s, { mood = 'evil', bite = 0, rot = 0 } = {}) {
  at(x, y, s, rot, () => {
    ctx.beginPath(); ctx.moveTo(-170, 130); ctx.lineTo(170, 130); ctx.lineTo(0, 700); ctx.closePath(); fl('#EDBB74');
    ctx.save(); ctx.clip(); for (let i = -4; i < 9; i++) { K.line([[-260 + i * 80, 100], [40 + i * 80, 720]], 6, '#C98F48'); K.line([[260 - i * 80, 100], [-40 - i * 80, 720]], 6, '#C98F48'); } ctx.restore();
    ctx.beginPath(); ctx.moveTo(-170, 130); ctx.lineTo(170, 130); ctx.lineTo(0, 700); ctx.closePath(); st(9);
    const sc = () => { ctx.beginPath(); ctx.moveTo(-226, 60); ctx.bezierCurveTo(-250, -310, 250, -310, 226, 60);
      for (let i = 0; i < 5; i++) { const a = 226 - i * 90.4; ctx.quadraticCurveTo(a - 10, 176, a - 45.2, 172); ctx.quadraticCurveTo(a - 80, 176, a - 90.4, 100); } ctx.closePath(); };
    sc(); fl(MINT); ctx.save(); sc(); ctx.clip();
    for (let i = 0; i < 16; i++) at(-190 + rnd(i) * 380, -170 + rnd(i + 20) * 260, 1, rnd(i + 40) * 3, () => K.rrect(-14, -5, 28, 10, 5, SPR[i % 4], 0));
    if (bite) { for (const [bx, by, br] of [[-105, -235, 62], [0, -262, 74], [105, -235, 62]]) { ctx.beginPath(); ctx.arc(bx, by + 30, br * bite, 0, TAU); fl('#F2FFFA'); st(7); } for (const [bx, by, br] of [[-105, -245, 56], [0, -275, 68], [105, -245, 56]]) { ctx.beginPath(); ctx.arc(bx, by + 30, br * bite, 0, TAU); fl('#F2FFFA'); } }
    ctx.restore(); sc(); st(9);
    face(0, 0, 1.25, mood);
  });
}
/** a slushie cup; (0,0) = middle of the cup */
function slushie(x, y, s, mood = 'evil', rot = 0) {
  at(x, y, s, rot, () => {
    K.line([[40, -150], [90, -420]], 40); K.line([[40, -150], [90, -420]], 26, '#FF6B6B');
    ctx.beginPath(); ctx.moveTo(-190, -170); ctx.bezierCurveTo(-190, -370, 190, -370, 190, -170); ctx.closePath(); fl('#4FC3F7'); st(9);
    for (let i = 0; i < 8; i++) K.circ(-130 + i * 37, -210 - 60 * Math.sin((i + 0.7) / 8 * Math.PI), 12, '#E6FAFF', 0);
    ctx.beginPath(); ctx.moveTo(-190, -170); ctx.lineTo(190, -170); ctx.lineTo(140, 270); ctx.lineTo(-140, 270); ctx.closePath(); fl('#FFFFFF'); ctx.save(); ctx.clip();
    ctx.fillStyle = '#FFD43B'; ctx.fillRect(-200, 130, 400, 70); ctx.restore(); st(9); K.rrect(-206, -196, 412, 46, 22, '#EAF1F6', 9);
    face(0, 0, 1.2, mood);
  });
}
/** a lump of ice cream inside the mouth */
function lump(x, y, s, mood = 'evil', sq = 0) {
  at(x, y, 1, 0, () => { ctx.scale(s * (1 + sq * 0.12), s * (1 - sq * 0.12));
    ctx.beginPath(); ctx.moveTo(-210, 90); ctx.bezierCurveTo(-250, -190, 250, -190, 210, 90); ctx.quadraticCurveTo(170, 150, 120, 110); ctx.quadraticCurveTo(60, 160, 0, 115); ctx.quadraticCurveTo(-60, 160, -120, 110); ctx.quadraticCurveTo(-170, 150, -210, 90); ctx.closePath(); fl(MINT); st(9);
    for (let i = 0; i < 9; i++) at(-150 + rnd(i + 3) * 300, -80 + rnd(i + 20) * 60, 1, rnd(i + 40) * 3, () => K.rrect(-13, -5, 26, 10, 5, SPR[i % 4], 0));
    face(0, 20, 1.15, mood); });
}
const ROOF = 575;
/** the inside of the mouth: roof arch on top (cold 0..1 = blue), teeth at the sides, tongue below. up 0..1 lifts the tongue to the roof */
function mouth(t, { up = 0, cold = 0, warm = 0, mood = 'calm', look = [0, -0.6], spot = 0, mid = null } = {}) {
  A.bg('#7A2438', '#5E1A2C'); K.ell(540, 900, 330, 300, '#4A1220', 0);
  const arch = () => { ctx.beginPath(); ctx.moveTo(-300, -300); ctx.lineTo(1380, -300); ctx.lineTo(1380, 1000); ctx.quadraticCurveTo(540, 150, -300, 1000); ctx.closePath(); };
  arch(); fl(PINK); ctx.save(); arch(); ctx.clip();
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-300, 880 - i * 130); ctx.quadraticCurveTo(540, 30 - i * 130, 1380, 880 - i * 130); st(9, '#EE93A6'); }
  if (cold > 0) { const g = ctx.createRadialGradient(540, ROOF, 20, 540, ROOF, 560); g.addColorStop(0, `rgba(120,205,255,${0.95 * cold})`); g.addColorStop(1, 'rgba(120,205,255,0)'); ctx.fillStyle = g; ctx.fillRect(-300, -300, 1680, 1400); }
  if (warm > 0) { const g = ctx.createRadialGradient(540, ROOF, 20, 540, ROOF, 520); g.addColorStop(0, `rgba(255,180,60,${0.95 * warm})`); g.addColorStop(1, 'rgba(255,180,60,0)'); ctx.fillStyle = g; ctx.fillRect(-300, -300, 1680, 1400); }
  ctx.restore();
  if (cold > 0.3) for (let i = 0; i < 6; i++) flake(210 + i * 130, 330 + 120 * Math.abs(i - 2.5) * 0.5, 34 * cold, t * 0.6 + i, 6);
  arch(); st(10);
  for (const [x, y, r] of [[60, 742, -0.35], [165, 672, -0.28], [915, 672, 0.28], [1020, 742, 0.35]]) at(x, y, 1, r, () => K.rrect(-52, -20, 104, 150, 34, '#FFFFFF', 8));
  if (mid) mid();
  const top = lerp(1010, ROOF - 6, up), n = Math.sin(t * 5) * 6 * (1 - up);
  if (spot > 0) { for (let i = 0; i < 2; i++) { const u = (t * 1.4 + i * 0.5) % 1; ctx.globalAlpha = spot * (1 - u); ctx.beginPath(); ctx.ellipse(540, ROOF, 180 + 200 * u, 80 + 110 * u, 0, 0, TAU); st(16, '#FFD43B'); ctx.globalAlpha = 1; } }
  const hw = lerp(520, 420, up);
  ctx.beginPath(); ctx.moveTo(540 - hw - 260, 2300); ctx.lineTo(540 - hw - 60 * up, top + 520); ctx.bezierCurveTo(540 - hw, top + 60 + n, 540 - hw * 0.55, top + n, 540, top + n); ctx.bezierCurveTo(540 + hw * 0.55, top + n, 540 + hw, top + 60 + n, 540 + hw + 60 * up, top + 520); ctx.lineTo(540 + hw + 260, 2300); ctx.closePath(); fl(TONGUE); st(10);
  for (let i = 0; i < 26; i++) { const bx = 540 + (((i * 0.618) % 1) - 0.5) * hw * 1.6, by = top + 290 + n + i * 30; K.ell(bx, by, 15, 10, '#F58787', 0); }
  K.line([[540, top + 330 + n], [540, top + 560 + n]], 9, '#E77F80');
  face(540, top + lerp(105, 160, up) + n, 1.45, mood, look);
}
/** three blood tubes with faces; w = tube width */
function tubes(t, w, mood, speed, blue = 0) {
  A.bg('#FFC3CF', '#F9A9BA');
  for (let i = 0; i < 9; i++) K.circ(80 + rnd(i) * 920, 260 + rnd(i + 9) * 900, 26 + rnd(i + 5) * 26, '#F7B3C1', 0);
  [410, 690, 970].forEach((y, k) => {
    const path = () => { ctx.beginPath(); for (let x = -120; x <= 1200; x += 30) { const yy = y + Math.sin(x / 170 + k * 2) * 26; x === -120 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); } };
    path(); ctx.lineWidth = w + 20; ctx.strokeStyle = INK; ctx.lineCap = 'butt'; ctx.lineJoin = 'round'; ctx.stroke();
    path(); ctx.lineWidth = w; ctx.strokeStyle = BLOOD; ctx.stroke();
    if (blue > 0) { ctx.globalAlpha = 0.55 * blue; ctx.strokeStyle = '#7CC7F5'; ctx.stroke(); ctx.globalAlpha = 1; }
    if (w > 60) for (let i = 0; i < 7; i++) { const x = ((i * 190 + t * speed + k * 70) % 1330) - 120; if (Math.abs(x - 490) > 160) K.ell(x, y + Math.sin(x / 170 + k * 2) * 26 + (i % 2 ? 1 : -1) * w * 0.14, w * 0.17, w * 0.12, '#FFB3B3', 5); }
    const fy = y + Math.sin(490 / 170 + k * 2) * 26; if (w < 75) { K.ell(490, fy, 135, 68, BLOOD, 10); if (blue > 0) { ctx.globalAlpha = 0.45 * blue; K.ell(490, fy, 131, 64, '#7CC7F5', 0); ctx.globalAlpha = 1; } }
    face(490, fy - 14, clamp(w / 118, 1.05, 1.7), mood, [0.2, 0.4]);
  });
}
const bolt = (x, y, s, r = 0, c = '#FFD43B') => at(x, y, s, r, () => { ctx.beginPath(); [[10, -90], [-46, 14], [-6, 14], [-20, 90], [46, -20], [6, -20], [30, -90]].forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.closePath(); fl(c); st(8); });
/** pain star that throbs */
const star = (x, y, r, t) => at(x, y, 1 + 0.1 * Math.sin(t * 16), t * 0.4, () => { ctx.beginPath(); for (let i = 0; i < 20; i++) { const q = i % 2 ? r * 0.6 : r, a = i * TAU / 20; i ? ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q) : ctx.moveTo(q, 0); } ctx.closePath(); fl(RED); st(8); });
/** the hero's hurt face, in head space */
const hurt = (mouthK = 1) => () => {
  for (const [x, s] of [[332, 1], [470, -1]]) { ctx.beginPath(); ctx.moveTo(x - 24 * s, 196); ctx.lineTo(x + 20 * s, 219); ctx.lineTo(x - 24 * s, 242); st(12); }
  if (mouthK) A.openMouth({ w: 62 * mouthK, h: 56 * mouthK, y: 306 });
};
const tag = (txt, x, y, k, fill = '#FFD43B', sc = 1, col) => { if (k > 0) A.tag(txt, x, y, k * sc, fill, col); };

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const pop = (lt, a, dur = 0.22) => (lt < a ? 0 : eob(seg(lt, a, a + dur)));
  const blink = (t, k = 0) => { const ph = (t + k * 1.3) % 3.1; return ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0; };
  const wh = (t, g = 0.45) => cue(t, 'whoosh', { gain: g });
  const jolt = (k, a = 1) => (k < 0 ? 0 : a * Math.exp(-k * 6) * Math.abs(Math.cos(k * 18)));

  // The opening picture. k = seconds since the bite (k < 0: the cone is on its way up; the last shot ends there), fz = seconds since "freeze"
  const HX = 490, HY = 620, HR = 330, CX = 495, CY = 1115;
  const scene0 = (k, t, fz = -1, rise = 1) => {
    A.bg(fz > 0 ? '#CFEFFF' : '#FFE0EC', fz > 0 ? '#9FDCFA' : '#FFC4D9');
    A.rays(HX, HY, '#ffffff55', 14, t);
    const hit = k >= 0, sh = hit ? 9 * Math.exp(-k * 2) + 3 : 0, [sx, sy0] = A.shake(t, sh), kick = hit ? Math.sin(Math.PI * seg(k, 0, 0.34)) + 0.35 * Math.sin(Math.PI * seg(k, 0.66, 0.92)) : 0, sy = sy0 - 70 * kick;
    if (hit && k < 0.5) K.burst(HX, HY + 160, 4.6, 0.15 + 0.85 * seg(k, 0, 0.45));
    if (hit) for (let i = 0; i < 5; i++) { const a = -2.6 + i * 0.52, r = 415 + 22 * Math.sin(t * 17 + i * 2) + 40 * kick; bolt(HX + Math.cos(a) * r, HY + Math.sin(a) * r * 0.86, 0.95, a + Math.PI / 2, i % 2 ? '#FFFFFF' : '#FFD43B'); }
    A.closeup(HX + sx, HY + sy, HR, hit ? { noEyes: true, noMouth: true, fx: () => { const c = seg(k, 0.5, 1.1); if (c > 0) { ctx.save(); ctx.beginPath(); ctx.arc(388, 222, 158, 0, TAU); ctx.clip(); ctx.globalAlpha = 0.55; ctx.fillStyle = '#8FD8FF'; const y = 385 - 230 * c; ctx.beginPath(); ctx.moveTo(200, 420); ctx.lineTo(200, y); for (let i = 0; i <= 12; i++) ctx.lineTo(220 + i * 28, y + (i % 2 ? -26 : 10)); ctx.lineTo(580, 420); ctx.closePath(); ctx.fill(); ctx.restore(); } hurt(1)(); } } : { mood: 'happy', noMouth: true, blink: 0, fx: () => A.openMouth({ w: 70, h: 62, y: 306 }) });
    if (fz > 0) { const p = eob(seg(fz, 0, 0.16));                                   // the ice block snaps round his head
      at(HX + sx, HY - 20 + sy, p * 1.12, 0, () => { ctx.globalAlpha = 0.5; K.rrect(-345, -330, 690, 560, 60, '#8FD8FF', 0); ctx.globalAlpha = 1; ctx.beginPath(); ctx.roundRect(-345, -330, 690, 560, 60); st(11);
        for (const [a, b, c] of [[-290, -200, 120], [-240, -190, 60], [250, 60, 110]]) K.line([[a, b + c], [a + c * 0.6, b]], 16, 'rgba(255,255,255,0.9)');
        for (let i = 0; i < 6; i++) { const x = -270 + i * 108; ctx.beginPath(); ctx.moveTo(x - 32, 228); ctx.lineTo(x + 32, 228); ctx.lineTo(x, 280 + 45 * rnd(i)); ctx.closePath(); fl('#C9F1FF'); st(7); } });
      for (let i = 0; i < 7; i++) flake(110 + rnd(i) * 760, 260 + ((rnd(i + 7) * 900 + fz * 260) % 900), 30 + rnd(i + 3) * 22, t + i, 7); }
    cone(CX + sx * 0.6, CY + (1 - rise) * 1100, 1.3, { mood: hit ? 'evil' : 'happy', bite: hit ? 1 : 0, rot: 0.05 * Math.sin(t * 5)  });
  };

  // 0 · OW! Brain freeze!
  { const f = Wd('freeze', 0);
  add({ id: 'S00', at: 0, cam: [490, 760], zoom: 0.09, note: 'giant ice cream cone with a bite out of it, hero in pain; an ice block snaps round his head on "freeze"', draw(lt, d, t) { scene0(lt, t, lt - f); } });
  cue(0.0, 'boing', { gain: 0.6 }); cue(f, 'slam', { gain: 0.4 }); cue(f, 'sparkle', { gain: 0.45, dur: 0.6 }); }

  // 1 · but the cold is in your mouth
  { const s = cut(1), c = Wd('cold', 1) - s, m = Wd('mouth', 1) - s;
  add({ id: 'S01', at: s, cam: [540, 700], zoom: 0.1, note: 'inside the mouth: the ice cream lump squashes against the roof, roof turns icy; COLD! on "mouth"', draw(lt, d, t) {
    const p = eo(seg(lt, 0, c + 0.12));
    mouth(t, { cold: seg(lt, c, m), mood: 'shock', mid: () => lump(540, lerp(900, 760, p), 1.35, 'evil', lt > c ? jolt(lt - c) : 0) });
    tag('COLD!', 490, 375, pop(lt, m), '#FFFFFF', 1.15, '#1E88D2');
  } });
  wh(s, 0.4); cue(Wd('cold', 1), 'plop', { gain: 0.5 }); cue(Wd('mouth', 1), 'pop', { gain: 0.45 }); }

  // 2 · so why does your forehead hurt?
  { const s = cut(2), f = Wd('forehead', 2) - s, h = Wd('hurt', 2) - s;
  add({ id: 'S02', at: s, cam: [490, 700], zoom: 0.09, note: 'hero close-up: his forehead lights up red and throbs on "forehead", OUCH; mouth stays blue; "?" on "hurt"', draw(lt, d, t) {
    A.bg('#FFF1C9', '#FFDF8E');
    const hot = lt > f;
    if (hot) for (let i = 0; i < 5; i++) { const a = -2.5 + i * 0.47, r = 400 + 20 * Math.sin(t * 16 + i * 2); bolt(490 + Math.cos(a) * r, 830 + Math.sin(a) * r * 0.9, 0.8, a + Math.PI / 2, '#FFD43B'); }
    const cold = () => { ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.ellipse(401, 314, 66, 34, 0, 0, TAU); fl('#7CC7F5'); ctx.globalAlpha = 1; };
    A.closeup(490 + (hot ? A.shake(t, 4)[0] : 0), 840, 325, hot ? { noEyes: true, noMouth: true, fx: () => { cold(); hurt(0)(); A.grit(); } } : { mood: 'think', noMouth: true, look: [0.2, lerp(1, -1, eio(seg(lt, 0.1, f - 0.1)))], blink: 0, fx: () => { cold(); ctx.beginPath(); ctx.moveTo(380, 312); ctx.quadraticCurveTo(402, 302, 424, 314); st(10); } });
    for (let i = 0; i < 4; i++) flake(250 + i * 160, 1120 + (i % 2) * 60, 34, t + i, 8, '#5DB8EE');
    if (hot) { ctx.globalAlpha = 0.5 + 0.2 * Math.sin(t * 16); K.ell(490, 628, 240, 106, '#FF3B3B', 0); ctx.globalAlpha = 1; }
    tag('OUCH', 300, 355, pop(lt, f), RED, 0.9, '#FFFFFF');
    const q = pop(lt, h); if (q) K.mark('?', 765, 380, q * 1.35);
  } });
  wh(s, 0.4); cue(Wd('forehead', 2), 'thud', { gain: 0.55 }); cue(Wd('hurt', 2), 'pop', { gain: 0.45 }); }

  // 3 · push your tongue straight up. Feel that spot?
  { const s = cut(3), u = Wd('up', 3) - s, f = Wd('feel', 3) - s, sp = Wd('spot', 3) - s;
  add({ id: 'S03', at: s, cam: [540, 720], zoom: 0.07, note: 'TRY IT: the tongue stretches up and touches the roof on "up"; the spot rings yellow on "feel"', draw(lt, d, t) {
    const up = lt < u - 0.25 ? 0.1 * seg(lt, 0, 0.4) : 0.1 + 0.9 * eob(seg(lt, u - 0.25, u + 0.12));
    mouth(t, { up, mood: lt > f ? 'happy' : lt > u - 0.25 ? 'squint' : 'calm', spot: seg(lt, f - 0.1, f + 0.1) });
    tag('TRY IT!', 490, 330, pop(lt, 0.12), '#FFD43B', 1.0 + 0.06 * (lt > sp ? jolt(lt - sp) : 0));
  } });
  wh(s); cue(s + 0.12, 'pop', { gain: 0.4 }); cue(Wd('up', 3) - 0.1, 'boing', { gain: 0.45 }); cue(Wd('feel', 3), 'bell', { gain: 0.35 }); }

  // 4 · cold hits it, and tiny blood tubes squeeze tight
  { const s = cut(4), h = Wd('hits', 4) - s, tn = Wd('tiny', 4) - s, q = Wd('squeeze', 4) - s, g = Wd('tight', 4) - s;
  add({ id: 'S04', at: s, cam: [540, 700], zoom: 0.08, note: 'lump smacks the roof on "hits"; cut in to three blood tubes with faces on "tiny"; they squeeze thin on "squeeze"', draw(lt, d, t) {
    if (lt < tn - 0.05) { const p = eob(seg(lt, 0, h + 0.05)), [ox, oy] = A.shake(t, lt > h ? 9 * Math.exp(-(lt - h) * 6) : 0);
      ctx.save(); ctx.translate(ox, oy); mouth(t, { cold: seg(lt, h - 0.05, h + 0.25), mood: 'shock', mid: () => lump(540, lerp(1050, 735, p), 1.35, 'evil', jolt(lt - h)) });
      K.burst(540, 600, 3, seg(lt, h, h + 0.35)); ctx.restore(); return; }
    const k = eio(seg(lt, q - 0.02, q + 0.28)), wob = lt > g ? 1 : 0;
    tubes(t, lerp(135, 34, k) + 4 * wob * Math.sin(t * 40), k > 0.4 ? 'squint' : 'calm', lerp(420, 60, k), k);
    if (k > 0) { ctx.globalAlpha = 0.35 * k; ctx.fillStyle = '#BFE8FF'; ctx.fillRect(-300, -300, 1680, 2520); ctx.globalAlpha = 1; for (let i = 0; i < 6; i++) flake(170 + (i % 3) * 330, 550 + Math.floor(i / 3) * 280, 46 * k, t + i, 8); }
  } });
  wh(s); cue(Wd('hits', 4), 'thud', { gain: 0.6 }); cue(Wd('tiny', 4), 'pop', { gain: 0.4 }); cue(Wd('squeeze', 4), 'zip', { gain: 0.5 }); }

  // 5 · then they pop wide open
  { const s = cut(5), p = Wd('pop', 5) - s;
  add({ id: 'S05', at: s, cam: [490, 700], zoom: 0.1, note: 'the squeezed tubes burst wide on "pop", faces shocked, blood rushes', draw(lt, d, t) {
    const k = lt < p ? 0 : eob(seg(lt, p, p + 0.16)), [ox, oy] = A.shake(t, lt > p ? 14 * Math.exp(-(lt - p) * 4) : 3);
    ctx.save(); ctx.translate(ox, oy); tubes(t, lerp(34, 208, k), k > 0.3 ? 'shock' : 'squint', 1500, 1 - k); ctx.restore();
    if (lt > p) for (const y of [410, 690, 970]) K.burst(490, y, 2.6, seg(lt, p, p + 0.4));
  } });
  cue(Wd('pop', 5), 'plop', { gain: 0.7 }); cue(Wd('pop', 5) + 0.03, 'boing', { gain: 0.4 }); }

  // 6 · that sets off a pain alarm
  { const s = cut(6), pn = Wd('pain', 6) - s;
  add({ id: 'S06', at: s, cam: [490, 740], zoom: 0.09, note: 'a red alarm light with a screaming face spins its beams; PAIN! sign on "pain"', draw(lt, d, t) {
    const on = Math.sin(t * 20) > 0;
    A.bg(on ? '#FF9AA6' : '#FFC3CF', '#F58A9C'); A.rays(490, 760, on ? '#FFE08A88' : '#FFFFFF66', 8, t * 22);
    const [ox, oy] = A.shake(t, 7);
    K.line([[490, -300], [490, 480]], 30); K.line([[490, -300], [490, 480]], 16, '#FFD43B');
    at(490 + ox, 800 + oy, 1.25, 0.06 * Math.sin(t * 24), () => {
      ctx.beginPath(); ctx.moveTo(-210, 170); ctx.lineTo(-210, -30); ctx.bezierCurveTo(-210, -300, 210, -300, 210, -30); ctx.lineTo(210, 170); ctx.closePath(); fl(on ? '#FF3B3B' : '#D92B32'); st(10);
      K.rrect(-150, -160, 34, 190, 17, 'rgba(255,255,255,0.55)', 0); face(10, -20, 1.8, 'shock'); K.rrect(-260, 160, 520, 90, 24, '#3F4550', 10); });
    tag('PAIN!', 490, 350, pop(lt, pn), '#FFFFFF', 1.15, RED);
  } });
  wh(s, 0.4); cue(s + 0.1, 'alarm', { gain: 0.3, dur: 1.1 }); }

  // 7 · its wire runs up to your forehead
  { const s = cut(7), r = Wd('runs', 7) - s, f = Wd('forehead', 7) - s;
  const pts = [[215, 1090], [190, 960], [205, 830], [250, 700], [330, 610], [430, 575]];
  const along = (u) => { const q = clamp(u) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(q)), v = q - i; return [lerp(pts[i][0], pts[i + 1][0], v), lerp(pts[i][1], pts[i + 1][1], v)]; };
  add({ id: 'S07', at: s, cam: [490, 760], zoom: 0.08, note: 'on his face: a yellow wire grows from the little alarm by his mouth up to his forehead; the spark arrives on "forehead" and it lights up red', draw(lt, d, t) {
    A.bg('#E4F3FC', '#B9DFF6');
    const u = eio(seg(lt, 0.05, f)), hot = lt > f;
    if (hot) for (let i = 0; i < 5; i++) { const a = -2.5 + i * 0.47, q = 405 + 24 * Math.sin(t * 16 + i * 2); bolt(520 + Math.cos(a) * q, 800 + Math.sin(a) * q * 0.9, 0.8, a + Math.PI / 2, '#FFD43B'); }
    A.closeup(520 + (hot ? A.shake(t, 5)[0] : 0), 800, 310, hot ? { noEyes: true, noMouth: true, fx: hurt(0.9) } : { mood: 'sus', look: [lerp(-1, -0.3, u), lerp(0.8, -1, u)], blink: 0 });
    if (hot) { ctx.globalAlpha = 0.5 + 0.2 * Math.sin(t * 16); K.ell(520, 605, 230, 105, '#FF3B3B', 0); ctx.globalAlpha = 1; }
    const P2 = []; for (let i = 0; i <= 40; i++) if (i / 40 <= u + 0.001) P2.push(along(i / 40)); P2.push(along(u));
    K.line(P2, 40); K.line(P2, 24, '#FFD43B');
    const [bx, by] = along(u); star(bx, by, hot ? 95 : 62, t); K.circ(bx, by, hot ? 34 : 22, '#FFFFFF', 0);
    at(225, 1130, 0.52, 0.08 * Math.sin(t * 24), () => { ctx.beginPath(); ctx.moveTo(-160, 90); ctx.lineTo(-160, -30); ctx.bezierCurveTo(-160, -220, 160, -220, 160, -30); ctx.lineTo(160, 90); ctx.closePath(); fl('#FF3B3B'); st(14); face(0, -20, 1.4, 'shock'); K.rrect(-200, 86, 400, 70, 20, '#3F4550', 14); });
  } });
  wh(s, 0.4); cue(s + 0.05, 'zip', { gain: 0.45 }); cue(Wd('forehead', 7), 'thud', { gain: 0.6 }); }

  // 8 · so the pain shows up at the wrong address
  { const s = cut(8), sh = Wd('shows', 8) - s, w = Wd('wrong', 8) - s;
  add({ id: 'S08', at: s, cam: [490, 760], zoom: 0.08, note: 'a front door with a FOREHEAD sign and a face; a parcel "PAIN / to: mouth" lands on "shows"; WRONG ADDRESS stamp on "wrong"', draw(lt, d, t) {
    A.bg('#BFE3F7', '#D8F0FB'); ctx.fillStyle = '#F6D7A8'; ctx.fillRect(-300, -300, 1680, 1480); for (let i = 0; i < 9; i++) K.line([[-300, 120 + i * 130], [1380, 120 + i * 130]], 5, '#E5BF88');
    ctx.fillStyle = '#A9D98B'; ctx.fillRect(-300, 1180, 1680, 1100); K.line([[-300, 1180], [1380, 1180]], 7);
    K.rrect(200, 235, 580, 950, 30, '#FFFFFF', 10); K.rrect(240, 275, 500, 910, 20, '#5BA7E6', 9);
    K.rrect(270, 320, 440, 120, 22, '#FFD43B', 8); K.label('FOREHEAD', 490, 383, 66);
    face(490, 525, 1.5, lt < sh ? 'calm' : 'shock', [0, lt < sh ? -0.8 : 1]);
    K.circ(690, 780, 24, '#FFD43B', 8);
    const p = seg(lt, sh - 0.28, sh), y = lerp(-300, 960, p * p), sq = lt > sh ? jolt(lt - sh) : 0;
    at(490, y + 210, 1, 0, () => { ctx.scale(1 + 0.08 * sq, 1 - 0.1 * sq); K.rrect(-310, -400, 620, 400, 20, '#D9A066', 10); K.line([[-310, -300], [310, -300]], 6, '#B9803F'); K.rrect(-40, -400, 80, 90, 0, '#F2D2A0', 6);
      K.label('PAIN', -40, -205, 128); bolt(195, -215, 0.85); K.rrect(-200, -115, 400, 84, 14, '#FFFFFF', 7); K.label('TO: MOUTH', 0, -71, 56); });
    const q = lt < w ? 0 : lerp(2.2, 1, eo(seg(lt, w, w + 0.14)));
    if (q) at(490, 745, q, -0.1, () => { K.rrect(-350, -115, 700, 230, 26, '#FFFFFF', 0); ctx.beginPath(); ctx.roundRect(-350, -115, 700, 230, 26); st(18, RED); K.label('WRONG', 0, -44, 100, RED); K.label('ADDRESS', 0, 56, 100, RED); });
  } });
  wh(s, 0.4); cue(Wd('shows', 8), 'thud', { gain: 0.6 }); cue(Wd('wrong', 8), 'slam', { gain: 0.5 }); }

  // 9 · that's the best guess so far
  { const s = cut(9), b = Wd('best', 9) - s, g = Wd('guess', 9) - s;
  add({ id: 'S09', at: s, cam: [490, 760], zoom: 0.07, note: 'hero shrugs in front of a blackboard: a mouth, an arrow, a head and a "?"; BEST GUESS tag on "guess"', draw(lt, d, t) {
    A.bg('#DDF6EC', '#BFE9D6'); K.rrect(110, 240, 760, 470, 26, P.wood, 9); K.rrect(140, 270, 700, 410, 14, '#2F5D50', 7);
    const W = 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.ellipse(255, 440, 70, 40, 0, 0, TAU); st(9, W); K.line([[190, 440], [320, 440]], 7, W);
    K.line([[350, 440], [480, 440]], 9, W); K.line([[450, 412], [482, 440], [450, 468]], 9, W); ctx.beginPath(); ctx.arc(575, 440, 62, 0, TAU); st(9, W); bolt(575, 372, 0.5);
    K.label('?', 740, 445, 190, '#FFFFFF');
    const hop = lt > b ? 26 * Math.sin(Math.PI * seg(lt, b, b + 0.28)) : 0;
    gog({ x: 490, y: 1990, s: 1.75, pose: 'shrug', mood: lt > g ? 'smile' : 'calm', look: [0.5, -0.4], blink: blink(t, 2), bob: hop });
    tag('BEST GUESS', 490, 625, pop(lt, g), '#FFD43B', 0.78);
  } });
  wh(s, 0.35); cue(Wd('best', 9), 'boing', { gain: 0.35 }); cue(Wd('guess', 9), 'pop', { gain: 0.4 }); }

  // 10 · the fix? tongue back up. Warm that spot.
  { const s = cut(10), u = Wd('up', 10) - s, w = Wd('warm', 10) - s, sp = Wd('spot', 10) - s;
  add({ id: 'S10', at: s, cam: [540, 720], zoom: 0.08, note: 'the icy roof; the tongue stretches back up on "up"; the ice melts into a warm orange glow on "warm"; AHHH', draw(lt, d, t) {
    const up = eob(seg(lt, u - 0.25, u + 0.12)), wm = seg(lt, w - 0.05, sp + 0.1);
    mouth(t, { up, cold: 1 - wm, warm: wm, mood: lt > w ? 'happy' : lt > u - 0.25 ? 'squint' : 'calm', mid: () => { if (wm > 0) for (let i = 0; i < 6; i++) { const q = (t * 1.1 + i / 6) % 1; ctx.globalAlpha = wm * (1 - q); K.ell(180 + i * 140, 640 + 330 * q, 13, 20, '#8FD3FF', 5); ctx.globalAlpha = 1; } } });
    tag('AHHH', 490, 330, pop(lt, sp), '#FFD43B', 1.1);
  } });
  wh(s); cue(Wd('up', 10) - 0.1, 'boing', { gain: 0.45 }); cue(Wd('warm', 10), 'sparkle', { gain: 0.45, dur: 0.9 }); }

  // 11 · ice cream or slushie: what gets you?
  { const s = cut(11), sl = Wd('slushie', 11) - s, g = Wd('gets', 11) - s;
  add({ id: 'S11', at: s, cam: [490, 760], zoom: 0.07, note: 'split screen: the cone on the left, a slushie pops in on "slushie"; both lean at the viewer on "gets"', draw(lt, d, t) {
    A.bg('#FFD3E4'); ctx.beginPath(); ctx.moveTo(620, -300); ctx.lineTo(1400, -300); ctx.lineTo(1400, 2300); ctx.lineTo(360, 2300); ctx.closePath(); fl('#BFE8FF'); st(10);
    const j = lt > g ? jolt(lt - g) : 0;
    cone(318, 610 - 50 * j, 0.92 * pop(lt, 0.02), { mood: lt > g ? 'evil' : 'happy', rot: -0.08 + 0.05 * Math.sin(t * 5) });
    const p = pop(lt, sl - 0.05); if (p) slushie(682, 850 - 50 * j, 0.92 * p, lt > g ? 'evil' : 'happy', 0.07 - 0.05 * Math.sin(t * 5));
    tag('OR', 500, 420, pop(lt, sl - 0.2), '#FFFFFF', 0.8);
  } });
  wh(s); cue(s + 0.05, 'pop', { gain: 0.45 }); cue(Wd('slushie', 11), 'pop', { gain: 0.5 }); cue(Wd('gets', 11), 'boing', { gain: 0.35 }); }

  // 12 · one more big bite... (the cone comes up to his open mouth = just before frame 0)
  { const s = cut(12), b = Wd('bite', 12) - s;
  add({ id: 'S12', at: s, cam: [490, 760], zoom: 0.0, note: 'the hero, mouth wide open, the cone rises to it: same picture as frame 0, just before the bite (loop)', draw(lt, d, t) { scene0(-1, t, -1, eo(seg(lt, 0, b + 0.05))); } });
  wh(s, 0.4); cue(Wd('big', 12), 'slide', { gain: 0.35, dur: 0.4 }); }

  return { shots: S, cues: CUES };
}
