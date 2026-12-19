// WHY ONIONS MAKE YOU CRY: THEY SHOOT YOU. The knife squeezes the onion's layers until the skin pops and a fast mist sprays out.
// Opening style "object" (test simple-first-second): frame 0 is the onion itself, already firing a spray. Ends on the same picture (loop).
import { ctx, clamp, lerp, seg, eo, eio, eob, L, Wd, T, TAU, rnd } from './core/lib.js';
import * as K from './core/kit.js';
import * as A from './core/acts.js';
import { gog } from './core/gog.js';
const { P } = K, INK = '#141414';
const SKIN = '#F3CF8E', STRIPE = '#D9A45A', FLESH = '#FFF6DC', RING = '#E6D3A0', DROP = '#D4F0FF', STING = '#CFF3A8';
const st = (w = K.LW, c = INK) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };

// ---------- props (flat fill + one ink outline, cute faces) ----------
function bulbPath() {
  ctx.beginPath(); ctx.moveTo(0, -290);
  ctx.bezierCurveTo(60, -200, 250, -170, 240, 10); ctx.bezierCurveTo(232, 150, 110, 210, 0, 210);
  ctx.bezierCurveTo(-110, 210, -232, 150, -240, 10); ctx.bezierCurveTo(-250, -170, -60, -200, 0, -290); ctx.closePath();
}
function onionFace(mood, look = [0, 0], y0 = 0) {
  const lx = look[0] * 8, ly = look[1] * 6;
  for (const sx of [-1, 1]) {
    const ex = sx * 72, ey = y0 - 10;
    if (mood === 'strain') { ctx.beginPath(); ctx.moveTo(ex - 18 * sx, ey - 14); ctx.lineTo(ex + 14 * sx, ey); ctx.lineTo(ex - 18 * sx, ey + 14); st(9); }
    else if (mood === 'happy') { ctx.beginPath(); ctx.arc(ex, ey + 8, 18, Math.PI * 1.1, Math.PI * 1.9); st(9); }
    else { K.circ(ex + lx, ey + ly, 19, INK, 0); K.circ(ex + lx - 6, ey + ly - 7, 6, '#fff', 0); }
    if (mood === 'angry') { ctx.beginPath(); ctx.moveTo(ex - 32 * sx, ey - 26); ctx.lineTo(ex + 28 * sx, ey - 52); st(12); }
    K.ell(sx * 122, y0 + 42, 28, 16, '#FFB0A0', 0);
  }
  ctx.beginPath();
  if (mood === 'angry' || mood === 'happy') { ctx.moveTo(-40, y0 + 40); ctx.quadraticCurveTo(0, y0 + 100, 40, y0 + 40); ctx.closePath(); ctx.fillStyle = '#7A2A2E'; ctx.fill(); st(8); }
  else if (mood === 'strain') { ctx.roundRect(-34, y0 + 42, 68, 26, 10); ctx.fillStyle = '#fff'; ctx.fill(); st(7); ctx.beginPath(); ctx.moveTo(0, y0 + 42); ctx.lineTo(0, y0 + 68); st(5); }
  else { ctx.moveTo(-26, y0 + 50); ctx.quadraticCurveTo(10, y0 + 70, 34, y0 + 44); st(8); }
}
/** whole onion, origin = bulb centre. squish 0..1 flattens it from the top */
function onion(x, y, s, { mood = 'calm', look = [0, 0], squish = 0, rot = 0 } = {}) {
  ctx.save(); ctx.translate(x, y + 210 * s); ctx.rotate(rot); ctx.scale(s * (1 + 0.08 * squish), s * (1 - 0.12 * squish)); ctx.translate(0, -210);
  ctx.beginPath(); ctx.moveTo(0, -282); ctx.quadraticCurveTo(34, -330, 14, -385); st(16); ctx.beginPath(); ctx.moveTo(0, -282); ctx.quadraticCurveTo(34, -330, 14, -385); st(6, '#B98A45');
  for (const r of [-36, -14, 10, 32]) { ctx.beginPath(); ctx.moveTo(r * 0.5, 205); ctx.quadraticCurveTo(r, 232, r * 1.2, 250); st(6); }
  bulbPath(); ctx.fillStyle = SKIN; ctx.fill();
  ctx.save(); bulbPath(); ctx.clip();
  for (const k of [-160, -80, 80, 160]) { ctx.beginPath(); ctx.moveTo(k * 0.25, -270); ctx.quadraticCurveTo(k * 1.3, 0, k * 0.45, 215); st(10, STRIPE); }
  ctx.globalAlpha = 0.5; K.ell(-110, -70, 40, 70, '#FFEBC2', 0, 0.3); ctx.globalAlpha = 1;
  ctx.restore();
  bulbPath(); st(K.LW * 1.4);
  onionFace(mood, look, 0);
  ctx.restore();
}
/** chef knife, origin = middle of the cutting edge; blade points left, handle right */
function knife(x, y, s, rot = 0, { dull = false, shine = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  K.rrect(80, -122, 250, 84, 34, P.wood, 7); K.circ(150, -80, 9, '#E9E2D4', 4); K.circ(250, -80, 9, '#E9E2D4', 4);
  ctx.beginPath(); ctx.moveTo(90, -140); ctx.lineTo(-230, -118); ctx.quadraticCurveTo(-310, -70, -330, 0);
  if (dull) { for (let i = 0; i <= 10; i++) { const xx = lerp(-330, 90, i / 10); ctx.lineTo(xx, i % 2 ? -14 : 0); } }
  else ctx.lineTo(90, 0);
  ctx.closePath(); ctx.fillStyle = dull ? '#A9AFB8' : P.steel; ctx.fill(); st(7);
  if (!dull) { ctx.beginPath(); ctx.moveTo(-300, -16); ctx.lineTo(80, -16); st(6, '#EEF2F7'); }
  ctx.restore();
  if (shine > 0) K.sparkles(x - 180 * s, y - 40 * s, 0.9 * s, shine);
}
function drop(x, y, r, col = DROP) { K.circ(x, y, r, col, Math.max(3, r * 0.22)); K.circ(x - r * 0.3, y - r * 0.32, r * 0.26, '#fff', 0); }
/** a spray of drops from (ox, oy). age = seconds since it started. Pure function of age. */
function spray(ox, oy, age, { n = 22, dir = -Math.PI / 2, spread = 1.6, speed = 1500, r = 16, seed = 1, grow = 0, life = 0.9, g = 900, streak = true, col = DROP, rate = 0.35 } = {}) {
  if (age <= 0) return;
  for (let i = 0; i < n; i++) {
    const d = rnd(i * 1.7 + seed) * rate, tt = age - d; if (tt <= 0 || tt > life) continue;
    const a = dir + (rnd(i * 3.1 + seed * 2) - 0.5) * spread, v = speed * (0.45 + 0.55 * rnd(i * 7.3 + seed));
    const x = ox + Math.cos(a) * v * tt, y = oy + Math.sin(a) * v * tt + 0.5 * g * tt * tt;
    const rr = r * (0.6 + 0.7 * rnd(i * 5.9 + seed)) * (1 + grow * tt);
    if (streak) { ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - Math.cos(a) * v * 0.05, y - Math.sin(a) * v * 0.05); st(rr * 0.7, '#9FD8F5'); ctx.globalAlpha = 1; }
    drop(x, y, rr, col);
  }
}
/** half an onion seen from the cut side (rings = layers); press 0..1 dents the top under the knife; cells show squeeze */
function halfOnion(x, y, s, press = 0, { popped = false, mood = 'strain', cells = true } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const R = 330, dent = 46 * press;
  ctx.beginPath(); ctx.moveTo(-R, 0); ctx.bezierCurveTo(-R, -R * 0.75, -R * 0.55, -R, -60, -R + 4);
  ctx.quadraticCurveTo(0, -R + dent * 2, 60, -R + 4); ctx.bezierCurveTo(R * 0.55, -R, R, -R * 0.75, R, 0); ctx.closePath();
  ctx.fillStyle = SKIN; ctx.fill(); st(K.LW * 1.4);
  for (let k = 1; k <= 5; k++) { const r = R - k * 52; if (r < 40) break; ctx.beginPath(); ctx.ellipse(0, 0, r, r * (1 - 0.1 * press * (k === 1)), 0, Math.PI, TAU); ctx.closePath(); ctx.fillStyle = k % 2 ? FLESH : '#FFF0C8'; ctx.fill(); st(5, RING); }
  if (cells) for (let i = 0; i < 9; i++) {                                              // the outer layer's cells, like tiny water balloons
    const a = Math.PI + (i + 0.5) / 9 * Math.PI, near = Math.exp(-Math.pow((a - Math.PI * 1.5) / 0.45, 2));
    const cx = Math.cos(a) * (R - 26), cy = Math.sin(a) * (R - 26) + near * dent * 0.8;
    const sq = popped ? 0 : press * near;
    K.ell(cx, cy, 20 * (1 + 0.6 * sq), 20 * (1 - 0.45 * sq), '#BFE6F7', 4, a + Math.PI / 2);
  }
  ctx.beginPath(); ctx.moveTo(-R - 30, 0); ctx.lineTo(R + 30, 0); st(8);
  onionFace(mood, [0, -0.4], -120);
  ctx.restore();
}
function balloon(x, y, s, squish = 0, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (1 + 0.35 * squish), s * (1 - 0.3 * squish));
  ctx.beginPath(); ctx.moveTo(0, 170); ctx.lineTo(-16, 196); ctx.lineTo(16, 196); ctx.closePath(); ctx.fillStyle = '#4FA8E0'; ctx.fill(); st(6);
  K.ell(0, 0, 175, 175, '#7CC6F2', K.LW * 1.3); ctx.globalAlpha = 0.6; K.ell(-70, -80, 34, 52, '#E6F6FF', 0, 0.5); ctx.globalAlpha = 1;
  ctx.restore();
  ctx.save(); ctx.translate(x, y + 20 * s); ctx.scale(s, s); onionFace('strain', [0, 0], 0); ctx.restore();
  if (squish > 0.3) { ctx.save(); ctx.translate(x + 200 * s, y - 120 * s); ctx.rotate(0.3 + 0.05 * Math.sin(t * 9)); ctx.beginPath(); ctx.moveTo(0, -36); ctx.quadraticCurveTo(24, 0, 0, 22); ctx.quadraticCurveTo(-24, 0, 0, -36); ctx.fillStyle = DROP; ctx.fill(); st(5); ctx.restore(); }
}
function board(y = 1290) { K.rrect(40, y, 1000, 110, 40, P.wood, 7); K.rrect(70, y + 18, 940, 20, 10, '#DDA066', 0); }
function stingMarks(cx, cy, k, t) { if (k <= 0) return; for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.3, r0 = 70 * k, r1 = 115 * k, j = 6 * Math.sin(t * 30 + i);
  ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a + 0.12) * (r0 + r1) / 2 + j, cy + Math.sin(a + 0.12) * (r0 + r1) / 2); ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); st(8); } }
const tag = (txt, x, y, k, fill = '#FFD43B', sc = 1) => { if (k > 0) A.tag(txt, x, y, k * sc, fill); };

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const pop = (lt, at, dur = 0.22) => (lt < at ? 0 : eob(seg(lt, at, at + dur)));
  const blink = (t, k = 0) => { const ph = (t + k * 1.3) % 3.1; return ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0; };
  const wh = (t, g = 0.45) => cue(t, 'whoosh', { gain: g });

  // The opening picture as a function of k = seconds from frame 0 (k < 0 = the moments before it; used again by the last shot: loop)
  const SH = Wd('shooting', 0), HS = 1.0;
  const scene0 = (k, t) => {
    A.bg('#FFF1C9', '#FBE39A');
    board(1300);
    const down = k < -0.5 ? eio(seg(k, -1.5, -0.5)) : 1, kx = 470, ky = lerp(430, 745, down) + (k >= 0 ? 4 * Math.sin(k * 40) * Math.exp(-k * 3) : 0);
    onion(510, 1010, 1.35, { mood: k < -0.6 ? 'calm' : 'angry', look: [-0.2, -0.6], squish: 0.25 * down });
    knife(kx, ky, 1.05, -0.12);
    ctx.beginPath(); ctx.moveTo(kx - 150, 735); ctx.quadraticCurveTo(kx - 10, 760, kx + 80, 738); st(8);
    const ox = kx - 20, oy = 720, E = 0.2;
    for (let j = Math.max(0, Math.floor((k + 0.4 - 1.1) / E)); j <= Math.floor((k + 0.4) / E); j++)
      spray(ox, oy, k + 0.4 - j * E, { n: 7, dir: -Math.PI / 2 - 0.2, spread: 2.7, speed: 850, r: 14, seed: 3 + j * 13, grow: 4.5, life: 1.1, g: 250, rate: 0.15 });
    if (k > SH - 0.05) spray(ox, oy, k - SH + 0.05, { n: 26, dir: -Math.PI / 2 - 0.2, spread: 2.6, speed: 1300, r: 16, seed: 11, grow: 5, life: 1.0, g: 200, rate: 0.12 });
  };

  // 0 · frame 0: the onion is already shooting. Big onion, knife in, spray flying at the camera.
  add({ id: 'S00', at: 0, cam: [520, 900], zoom: 0.07, note: 'big angry onion, knife pressed in, mist already flying at you; bigger burst on "SHOOTING"', draw(lt, d, t) { scene0(lt, t); } });
  cue(0.0, 'hiss', { gain: 0.55, dur: 0.6 }); cue(0.02, 'pop', { gain: 0.6 }); cue(SH - 0.03, 'hiss', { gain: 0.75, dur: 0.9 }); cue(SH, 'pop', { gain: 0.5 });

  // 1a · the drops fly: hero close-up, drops streak up past his face
  { const st1 = cut(1), fo = Wd('forty', 1);
  add({ id: 'S01', at: st1, cam: [540, 800], zoom: 0.08, note: 'hero close-up, shocked, drops zip up past his face', draw(lt, d, t) {
    A.bg('#E4F3FC', '#C6E5F7');
    const lean = -0.06 * eo(seg(lt, 0, 0.4));
    A.closeup(560, 820, 300, { view: 'front', mood: 'shock', look: [-0.7, 0.6], blink: 0, lean });
    for (let w = 0; w < 3; w++) spray(140 + w * 80, 1550, (lt + w * 0.3) % 0.9, { n: 12, dir: -Math.PI / 2 + 0.3, spread: 0.55, speed: 2400, r: 30, seed: 20 + w, life: 0.9, g: 0, rate: 0.5 });
  } });
  wh(st1); cue(st1 + 0.05, 'zip', { gain: 0.5 });

  // 1b · forty times faster than the knife: a race. The knife creeps; a drop laps it again and again.
  { const s2 = fo - 0.12;
  add({ id: 'S01b', at: s2, cam: [540, 820], zoom: 0.05, note: 'race: knife creeps along the top lane, a drop laps the bottom lane, 40× FASTER on "times"', draw(lt, d, t) {
    A.bg('#FFF1C9', '#FBE39A');
    K.rrect(110, 330, 760, 300, 60, '#FFFBEA', 7); K.rrect(110, 680, 760, 300, 60, '#FFFBEA', 7);
    knife(400 + 40 * lt, 560, 0.75, 0);
    const u = (lt * 2.4) % 1, dx = 200 + u * 600; K.speedLines(dx - 110, 830, 160, 3, 40); drop(dx, 830, 70);
    tag('40× FASTER', 490, 1110, pop(lt, Wd('times', 1) - s2 - 0.05), '#9BE7A8', 1.05);
  } });
  wh(s2, 0.4); cue(s2 + 0.1, 'zip', { gain: 0.45 }); cue(s2 + 0.55, 'zip', { gain: 0.45 }); cue(Wd('times', 1), 'pop', { gain: 0.6 }); }
  }

  // 2a · your knife squeezes each layer: cut-side close-up, the top layer dents, the cells squash
  { const st2 = cut(2), wa = Wd('water', 2);
  add({ id: 'S02', at: st2, cam: [540, 760], zoom: 0.07, note: 'half onion close: knife presses down, outer layer dents, its cells squash; onion strains', draw(lt, d, t) {
    A.bg('#FDE6D4', '#F8D2B6');
    const p = eio(seg(lt, 0.1, d));
    halfOnion(540, 1180, HS, p);
    knife(560, 1180 - HS * 330 + 46 * HS * p * 2 - 6, 0.9, 0);
  } });
  wh(st2); cue(st2 + 0.3, 'slide', { gain: 0.35, dur: 1.2 });

  // 2b · like a water balloon: the same knife on a water balloon, squishing
  { const s3 = wa - 0.1;
  add({ id: 'S02b', at: s3, cam: [540, 760], zoom: 0.06, note: 'water balloon with the onion face squished under the same knife, sweat drop', draw(lt, d, t) {
    A.bg('#E1EEF9', '#C6DEF2');
    const q = 0.25 + 0.6 * eio(seg(lt, 0, d)) + 0.04 * Math.sin(t * 14);
    balloon(540, 880, 1.45, q, t);
    knife(560, 880 - 175 * 1.45 * (1 - 0.3 * q) - 4, 0.95, 0);
  } });
  wh(s3, 0.4); cue(s3 + 0.1, 'boing', { gain: 0.45 }); }
  }

  // 3 · then the skin pops: back on the onion, the knife breaks through, burst + spray
  { const st3 = cut(3), po = Wd('pops', 3);
  add({ id: 'S03', at: st3, cam: [540, 740], zoom: 0.09, note: 'half onion: knife breaks the skin on "pops", burst, spray jumps up, POP!', draw(lt, d, t) {
    A.bg('#FDE6D4', '#F8D2B6');
    const pt = po - st3, broke = lt >= pt;
    halfOnion(540, 1180, HS, broke ? 0.6 : 0.9 + 0.1 * seg(lt, 0, pt), { popped: broke, mood: broke ? 'angry' : 'strain' });
    knife(560, broke ? 1180 - HS * 330 + 46 + 30 * eo(seg(lt, pt, pt + 0.2)) : 1180 - HS * 330 + 86, 0.9, 0);
    if (broke) { K.burst(520, 1180 - HS * 330 + 40, 1.1, seg(lt, pt, pt + 0.35)); spray(520, 1180 - HS * 330 + 40, lt - pt, { n: 36, dir: -Math.PI / 2, spread: 1.6, speed: 1500, r: 24, seed: 31, grow: 1.5, life: 1.0, rate: 0.3 }); }
    tag('POP!', 540, 330, pop(lt, pt), '#FF9EB0', 1.15);
  } });
  wh(st3, 0.4); cue(po, 'pop', { gain: 0.8 }); cue(po + 0.02, 'hiss', { gain: 0.6, dur: 0.8 }); }

  // 4 · a mist sprays up to two feet high: board, onion, fountain; arrow grows to 2 FT; hero leans away
  { const st4 = cut(4), tw = Wd('two', 4);
  add({ id: 'S04', at: st4, cam: [540, 860], zoom: 0.05, note: 'onion on the board, mist fountain rising to the hero\'s face; 2 FT arrow on "two"', draw(lt, d, t) {
    A.bg('#FFF1C9', '#FBE39A');
    gog({ x: 690, y: 1790, s: 1.18, view: 'q34', flip: true, mood: lt < tw - st4 ? 'shock' : 'sus', look: [-0.6, 0.5], blink: blink(t, 1), lean: 0.06 * eo(seg(lt, 0.2, 1)) });
    board(1290);
    onion(330, 1180, 0.48, { mood: 'angry', look: [0.4, -0.5] });
    knife(320, 1070, 0.42, -0.1);
    for (let w = 0; w < 4; w++) spray(330, 1060, (lt + w * 0.28) % 1.1, { n: 12, dir: -Math.PI / 2 + 0.12, spread: 0.6, speed: 1350, r: 11, seed: 40 + w, life: 1.1, g: 1500, rate: 0.3 });
    K.measure(185, 1290, 640, '2 FT', eo(seg(lt, 0.15, tw - st4 + 0.15)));
  } });
  wh(st4); cue(st4 + 0.1, 'hiss', { gain: 0.45, dur: 1.6 }); cue(tw, 'pop', { gain: 0.6 }); }

  // 5 · that mist carries the stuff that stings your eyes: drops drift into his eyes; on "stings" he squints, sting marks
  { const st5 = cut(5), sg = Wd('stings', 5);
  add({ id: 'S05', at: st5, cam: [540, 760], zoom: 0.08, note: 'hero close-up, green-tinted drops drift up into his eyes; squint + sting marks on "stings"', draw(lt, d, t) {
    A.bg('#EAF7EE', '#CDEBD6');
    const sp = sg - st5, hit = lt >= sp;
    A.closeup(540, 800, 300, { view: 'front', mood: hit ? 'sad' : 'sus', look: [0, 0.8], blink: hit ? 0.75 : blink(t, 2), tilt: hit ? 0.06 * Math.sin(t * 20) * Math.exp(-(lt - sp) * 3) : 0 });
    for (let i = 0; i < 9; i++) { const u = seg(lt, i * 0.12, sp + 0.05 + i * 0.02), side = i % 2 ? 1 : -1;
      const tx = 540 + side * 105, ty = 770, x = lerp(540 + side * 300 + (rnd(i) - 0.5) * 200, tx, eio(u)), y = lerp(1500, ty, eio(u));
      if (u < 1) drop(x, y, 18 + 6 * rnd(i + 3), STING); }
    if (hit) { const k = eob(seg(lt, sp, sp + 0.25)); stingMarks(435, 770, k, t); stingMarks(645, 770, k, t); }
    tag('STING!', 540, 300, pop(lt, sp + 0.05), '#FF9EB0', 1.0);
  } });
  wh(st5); cue(st5 + 0.2, 'bubbles', { gain: 0.3, dur: 1.2 }); cue(sg, 'zip', { gain: 0.55 }); }

  // 6 · and boom, you're crying: tears pour, the onion laughs in the corner
  { const st6 = cut(6), bo = Wd('boom', 6);
  add({ id: 'S06', at: st6, cam: [520, 760], zoom: 0.07, note: 'hero crying waterfalls from "boom", burst behind; small onion laughing bottom right', draw(lt, d, t) {
    A.bg('#E4E9FB', '#CBD5F5');
    const b = bo - st6;
    if (lt >= b) A.rays(430, 760, 'rgba(255,255,255,0.35)', 14, t);
    A.closeup(420, 800, 270, { view: 'front', mood: 'sad', look: [0, 0.3], blink: lt >= b ? 1 : 0, fx: () => A.tears(t, lt >= b ? eo(seg(lt, b, b + 0.5)) : 0) });
    onion(785, 1090, 0.34, { mood: 'happy', rot: 0.08 * Math.sin(t * 12) });
  } });
  wh(st6); cue(bo, 'slam', { gain: 0.5 }); cue(bo + 0.1, 'bubbles', { gain: 0.35, dur: 1.4 }); }

  // 7 · the fix: a sharp knife (sparkle) and slow cuts (it glides down slowly)
  { const st7 = cut(7), sh = Wd('sharp', 7), sl = Wd('slow', 7);
  add({ id: 'S07', at: st7, cam: [540, 860], zoom: 0.05, note: 'hero presents; shiny knife sparkles on "sharp", glides down slowly on "slow"; SHARP / SLOW tags', draw(lt, d, t) {
    A.bg('#EAF7EE', '#CDEBD6');
    board(1290);
    gog({ x: 250, y: 1760, s: 1.02, view: 'front', pose: lt >= sh - st7 ? 'present' : 'hold-on', mood: 'smile', look: [0.8, 0], blink: blink(t, 3) });
    onion(650, 1120, 0.62, { mood: 'calm', look: [-0.3, -0.6] });
    const g = eio(seg(lt, sl - st7, d + 0.3)), ky = lerp(700, 930, g);
    knife(600, ky, 0.85, 0, { shine: lt >= sh - st7 ? seg(lt, sh - st7, sh - st7 + 0.8) : 0 });
    tag('SHARP', 600, 330, pop(lt, sh - st7), '#9BE7A8', 0.9);
    tag('SLOW', 600, 480, pop(lt, sl - st7), '#FFD43B', 0.9);
  } });
  wh(st7); cue(sh, 'sparkle', { gain: 0.5, dur: 0.8 }); cue(sl, 'slide', { gain: 0.35, dur: 1.0 }); }

  // 8 · fewer drops, and slower ones: dull vs sharp side by side
  { const st8 = cut(8);
  add({ id: 'S08', at: st8, cam: [540, 860], zoom: 0.04, note: 'split: DULL knife = lots of fast drops; SHARP knife = a few slow drops', draw(lt, d, t) {
    A.bg('#FFF1C9', '#FBE39A');
    K.rrect(110, 380, 375, 860, 40, '#FFE3DC', 6); K.rrect(505, 380, 375, 860, 40, '#E3F6E6', 6);
    for (const [cx, dull] of [[297, true], [692, false]]) {
      onion(cx, 1060, 0.36, { mood: dull ? 'angry' : 'calm', look: [0, -0.6] });
      knife(cx + 10, 965, 0.36, 0, { dull });
      for (let w = 0; w < 3; w++) spray(cx - 10, 960, (lt + w * 0.33) % 1.0, dull
        ? { n: 14, dir: -Math.PI / 2, spread: 1.1, speed: 1500, r: 10, seed: 60 + w, life: 1.0, g: 1600, rate: 0.3 }
        : { n: 3, dir: -Math.PI / 2, spread: 0.7, speed: 600, r: 10, seed: 70 + w, life: 1.0, g: 700, rate: 0.5, streak: false });
    }
    tag('DULL', 297, 470, pop(lt, 0.05), '#FF9EB0', 0.75);
    tag('SHARP', 692, 470, pop(lt, 0.25), '#9BE7A8', 0.75);
  } });
  wh(st8); cue(st8 + 0.1, 'hiss', { gain: 0.35, dur: 1.4 }); cue(st8 + 0.06, 'pop', { gain: 0.4 }); cue(st8 + 0.26, 'pop', { gain: 0.4 }); }

  // 9 · so, is your knife sharp? hero close-up, suspicious, a "?"
  { const st9 = cut(9), kn = Wd('sharp', 9);
  add({ id: 'S09', at: st9, cam: [540, 760], zoom: 0.08, note: 'hero close-up, suspicious look at you, "?" on "sharp"', draw(lt, d, t) {
    A.bg('#F2E1FA', '#E0C6F2');
    A.closeup(520, 820, 300, { view: 'q34', mood: 'sus', look: [-0.4, 0.1], blink: blink(t, 4), tilt: 0.08 * eo(seg(lt, 0.1, 0.6)) });
    const k = pop(lt, kn - st9 - 0.05); if (k) K.mark('?', 830, 470, k);
  } });
  wh(st9); cue(kn, 'boing', { gain: 0.5 }); }

  // 10 · because if it's not... the knife comes down on the onion again: the end frame IS frame 0 (loop)
  { const s10 = cut(10);
  add({ id: 'S10', at: s10, cam: [520, 900], zoom: 0.07, note: 'back to the opening: knife lowers onto the onion, it gets angry, first drops fly; last frame = frame 0', draw(lt, d, t) { scene0(lt - d, t); } });
  wh(s10, 0.35); cue(T.dur - 0.45, 'hiss', { gain: 0.4, dur: 0.4 }); }

  return { shots: S, cues: CUES };
}
