// WHY DOES YOUR SHOWER CURTAIN ATTACK YOU? It comes at you even with cold water, so it isn't hot air rising. Best idea (a 2001
// computer model): the falling drops drag air down, it curls back up and spins in a sideways whirl, the middle of the spin
// pushes less, so the room air shoves the curtain in. Fix: weights or magnets at the bottom. Opening style "object": frame 0 =
// a huge pink curtain with a sneaky grin already bulging onto the hero in the shower. Loop: the last shot returns to it.
import { ctx, clamp, lerp, seg, eo, eio, eob, L, Wd, T, TAU, rnd } from './core/lib.js';
import * as K from './core/kit.js';
import * as A from './core/acts.js';
import { gog } from './core/gog.js';
const { P } = K, INK = '#141414';
const CURT = '#FFB3C7', CURT2 = '#FF8FB0', WATER = '#7CC6F2', COLD = '#4FA8F0', AIR = '#3E9BD0', TILE = '#CFEFE2', STEAM = '#FFFFFF';
const st = (w = K.LW, c = INK) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
const fl = (c) => { ctx.fillStyle = c; ctx.fill(); };
const at = (x, y, s, r, f) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s); f(); ctx.restore(); };

/** bathroom tiles filling the frame */
function tiles(col = TILE, step = 130) {
  ctx.fillStyle = col; ctx.fillRect(-300, -300, 1680, 2520);
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 6;
  for (let x = -260; x < 1400; x += step) { ctx.beginPath(); ctx.moveTo(x, -300); ctx.lineTo(x, 2300); ctx.stroke(); }
  for (let y = -260; y < 2300; y += step) { ctx.beginPath(); ctx.moveTo(-300, y); ctx.lineTo(1400, y); ctx.stroke(); }
}
/** a little face: dot eyes with highlight, blush, mouth by mood (grin | happy | sad | calm | shock) */
function face(x, y, s = 1, mood = 'grin', look = [0, 0]) {
  at(x, y, s, 0, () => {
    for (const ex of [-26, 26]) { ctx.beginPath(); ctx.arc(ex + look[0] * 5, -6 + look[1] * 4, 10, 0, TAU); fl(INK); ctx.beginPath(); ctx.arc(ex + look[0] * 5 + 3, -10 + look[1] * 4, 3.5, 0, TAU); fl('#fff'); }
    for (const ex of [-44, 44]) { ctx.beginPath(); ctx.ellipse(ex, 14, 12, 7, 0, 0, TAU); ctx.fillStyle = 'rgba(255,110,140,0.55)'; ctx.fill(); }
    ctx.beginPath();
    if (mood === 'grin') { ctx.moveTo(-22, 14); ctx.quadraticCurveTo(0, 40, 24, 10); st(6); ctx.beginPath(); ctx.moveTo(-34, -30); ctx.lineTo(-14, -22); ctx.moveTo(34, -30); ctx.lineTo(14, -22); st(6); }
    else if (mood === 'happy') { ctx.arc(0, 12, 14, 0.1 * Math.PI, 0.9 * Math.PI); st(6); }
    else if (mood === 'sad') { ctx.arc(0, 30, 12, 1.15 * Math.PI, 1.85 * Math.PI); st(6); }
    else if (mood === 'shock') { ctx.ellipse(0, 22, 9, 12, 0, 0, TAU); fl(INK); }
    else { ctx.moveTo(-10, 20); ctx.lineTo(10, 20); st(6); }
  });
}
/** a shower curtain hanging from a rod at y0 down to y1. x0 = fixed edge, x1 = free edge; bulge = how far the cloth bows
 *  toward +dir (px); the bow peaks at about 55 % of the height. */
function curtain(x0, x1, y0, y1, bulge, t, dir = 1, mood = 'grin', faceS = 1, look = [0, 0]) {
  const N = 40, dx = (u, k) => dir * bulge * k * Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.85 + 0.08)), 1.3) + 6 * Math.sin(t * 3 + u * 6) * k;
  const edge = (xb, k) => Array.from({ length: N + 1 }, (_, i) => { const u = i / N; return [xb + dx(u, k), y0 + (y1 - y0) * u]; });
  const a = edge(x0, 0.35), b = edge(x1, 1);
  const path = () => { ctx.beginPath(); a.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); for (let i = N; i >= 0; i--) ctx.lineTo(b[i][0], b[i][1]); ctx.closePath(); };
  path(); ctx.save(); fl(CURT); ctx.clip();
  for (let f = 1; f < 5; f++) { const k = f / 5; ctx.beginPath(); a.forEach(([x, y], i) => { const xx = lerp(x, b[i][0], k); i ? ctx.lineTo(xx, y) : ctx.moveTo(xx, y); }); st(5, CURT2); }
  for (let i = 0; i < 9; i++) for (let j = 0; j < 14; j++) { const u = (j + 0.5) / 14, kk = (i + (j % 2) * 0.5 + 0.3) / 9, ii = Math.round(u * N); ctx.beginPath(); ctx.arc(lerp(a[ii][0], b[ii][0], kk), a[ii][1], 9, 0, TAU); fl('#FFFFFF'); }
  ctx.restore(); path(); st(K.LW);
  for (let i = 0; i <= 5; i++) { const x = lerp(x0, x1, i / 5); ctx.beginPath(); ctx.arc(x, y0 - 4, 16, 0, TAU); st(6); }
  const pi = Math.round(N * 0.55), px = lerp(a[pi][0], b[pi][0], 0.62), py = b[pi][1];
  if (mood) face(px, py, faceS, mood, look);
  return [b[pi][0], py];
}
function rod(x0, x1, y) { K.line([[x0, y], [x1, y]], 22); K.line([[x0, y], [x1, y]], 10, '#FFFFFF'); }
/** shower head on a pipe from the wall */
function showerHead(x, y, s = 1, flip = 1) {
  at(x, y, s, 0, () => {
    K.line([[flip * 220, -120], [flip * 220, -40], [0, -40]], 26); K.line([[flip * 220, -120], [flip * 220, -40], [0, -40]], 13, '#E8F3F8');
    ctx.beginPath(); ctx.moveTo(-70, 30); ctx.lineTo(70, 30); ctx.lineTo(30, -40); ctx.lineTo(-30, -40); ctx.closePath(); fl('#E8F3F8'); st(6);
    for (const hx of [-45, -15, 15, 45]) { ctx.beginPath(); ctx.arc(hx, 30, 5, 0, TAU); fl(INK); }
  });
}
function drop(x, y, s = 1, col = WATER, mood = null) {
  at(x, y, s, 0, () => { ctx.beginPath(); ctx.moveTo(0, -34); ctx.bezierCurveTo(16, -12, 22, 4, 22, 12); ctx.arc(0, 12, 22, 0, Math.PI); ctx.bezierCurveTo(-22, 4, -16, -12, 0, -34); fl(col); st(5 / Math.max(1, s * 0.6)); });
  if (mood) face(x, y + 12 * s, s * 0.3, mood);
}
function spray(x, y0, y1, w, t, col = WATER, n = 16) {
  for (let i = 0; i < n; i++) {
    const ph = (t * 1.4 + i / n) % 1, sx = ((i * 7) % n) / (n - 1) - 0.5;
    drop(x + sx * w * (0.4 + 0.6 * ph), lerp(y0, y1, ph), 0.55, col);
  }
}
/** a sideways whirl: arrows chasing round a circle; k = size 0..1 */
function whirl(x, y, r, t, k = 1, col = AIR, sp = 1.6) {
  if (k <= 0) return; const R = r * k;
  for (let j = 0; j < 4; j++) {
    const a0 = t * sp + j * TAU / 4, a1 = a0 + TAU / 4 * 0.7;
    ctx.beginPath(); ctx.arc(x, y, R, a0, a1); st(26, INK); ctx.beginPath(); ctx.arc(x, y, R, a0, a1); st(14, col);
    const ex = x + R * Math.cos(a1), ey = y + R * Math.sin(a1), tx = -Math.sin(a1), ty = Math.cos(a1), nx = Math.cos(a1), ny = Math.sin(a1);
    ctx.beginPath(); ctx.moveTo(ex + tx * 34, ey + ty * 34); ctx.lineTo(ex + nx * 26, ey + ny * 26); ctx.lineTo(ex - nx * 26, ey - ny * 26); ctx.closePath(); fl(col); st(6);
  }
}
/** a straight air arrow (dashed, moving) from a to b */
function airArrow(x0, y0, x1, y1, t, p = 1, w = 14, col = AIR) {
  if (p <= 0) return; const x = lerp(x0, x1, p), y = lerp(y0, y1, p), ang = Math.atan2(y1 - y0, x1 - x0);
  ctx.save(); ctx.setLineDash([26, 18]); ctx.lineDashOffset = -t * 140; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); st(w + 10, INK); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); st(w, col); ctx.restore();
  at(x, y, 1, ang, () => { ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(-14, -28); ctx.lineTo(-14, 28); ctx.closePath(); fl(col); st(6); });
}
/** a puffy cloud with a face (steam, or room air) */
function cloud(x, y, s, mood = 'happy', col = STEAM, look = [0, 0]) {
  if (s <= 0) return;
  at(x, y, s, 0, () => {
    K.merged([{ ell: [-90, 10, 70, 70] }, { ell: [-20, -40, 90, 90] }, { ell: [80, -10, 80, 80] }, { ell: [120, 40, 55, 55] }, { ell: [0, 40, 80, 80] }, { ell: [-120, 50, 50, 50] }], col);
  });
  face(x, y + 10 * s, s * 0.9, mood, look);
}
function knob(x, y, s, cold) {
  if (s <= 0) return; at(x, y, s, cold ? 0.9 : -0.9, () => { K.circ(0, 0, 80, '#FFFFFF', 7); K.circ(0, 0, 54, cold ? COLD : P.red, 6); K.rrect(-14, -78, 28, 70, 12, '#FFFFFF', 6); });
}
function snowflake(x, y, s, t) {
  if (s <= 0) return;
  at(x, y, s, t * 0.6, () => { for (let i = 0; i < 6; i++) { ctx.rotate(TAU / 6); K.line([[0, 0], [0, -70]], 16); K.line([[0, -40], [-20, -58]], 12); K.line([[0, -40], [20, -58]], 12);
    K.line([[0, 0], [0, -70]], 7, '#FFFFFF'); K.line([[0, -40], [-20, -58]], 5, '#FFFFFF'); K.line([[0, -40], [20, -58]], 5, '#FFFFFF'); } });
}
function redX(x, y, k) { if (k <= 0) return; at(x, y, k, 0.1, () => { K.circ(0, 0, 70, P.red, 7); K.line([[-30, -30], [30, 30]], 16, '#fff'); K.line([[30, -30], [-30, 30]], 16, '#fff'); }); }
function wheel(x, y, r, t, k = 1) {
  if (k <= 0) return; at(x, y, k, t * 2.2, () => { K.circ(0, 0, r, '#FFD99A', 7); K.circ(0, 0, r * 0.72, '#FFF4DE', 6); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; K.line([[0, 0], [Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72]], 8); } K.circ(0, 0, r * 0.16, '#FFD99A', 6); });
}
function monitor(x, y, w, h, inner) {
  K.rrect(x - 30, y + h / 2, 60, 90, 8, '#E8F3F8', 6); K.rrect(x - 120, y + h / 2 + 80, 240, 30, 12, '#E8F3F8', 6);
  K.rrect(x - w / 2, y - h / 2, w, h, 30, '#3B4A6B', 7); K.rrect(x - w / 2 + 28, y - h / 2 + 28, w - 56, h - 56, 14, '#EAF7FF', 5);
  ctx.save(); ctx.beginPath(); ctx.roundRect(x - w / 2 + 28, y - h / 2 + 28, w - 56, h - 56, 14); ctx.clip(); inner(); ctx.restore();
}
function calendar(x, y, s, n) {
  if (s <= 0) return;
  at(x, y, s, 0.06, () => { K.rrect(-90, -100, 180, 200, 20, '#FFFFFF', 7); K.rrect(-90, -100, 180, 56, 20, P.red, 7); K.rrect(-87, -60, 174, 16, 0, P.red, 0);
    K.label('DAY', 0, -72, 34, '#FFFFFF'); K.label(String(n), 0, 30, 96); });
}
function weight(x, y, s) { at(x, y, s, 0, () => { K.rrect(-16, -62, 32, 30, 10, null, 7); K.rrect(-46, -40, 92, 70, 14, '#4A5A8A', 6); }); }
function magnet(x, y, s) {
  if (s <= 0) return;
  at(x, y, s, Math.PI, () => { ctx.beginPath(); ctx.arc(0, 0, 50, Math.PI, 0); ctx.lineTo(50, 40); ctx.lineTo(20, 40); ctx.lineTo(20, 0); ctx.arc(0, 0, 20, 0, Math.PI, true); ctx.lineTo(-20, 40); ctx.lineTo(-50, 40); ctx.closePath(); fl('#9B8CFF'); st(6);
    K.rrect(-50, 22, 30, 26, 4, '#FFFFFF', 5); K.rrect(20, 22, 30, 26, 4, '#FFFFFF', 5); });
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const pop = (lt, at, dur = 0.22) => (lt < at ? 0 : eob(seg(lt, at, at + dur)));
  const blink = (t, k = 0) => { const ph = (t + k * 1.3) % 3.1; return ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0; };

  // the frame-0 picture, also the loop's last picture: inside the shower, a huge grinning curtain already bulging onto the
  // shocked hero; on "ATTACKS" it lunges and slaps his shoulder
  const opening = (lt, hitAt = 99, t = 0) => {
    tiles(); rod(-60, 1140, 236);
    showerHead(640, 330, 1.05, 1);
    spray(640, 380, 1250, 220, t);
    const hit = lt > hitAt ? eob(seg(lt, hitAt, hitAt + 0.25)) * (1 - 0.35 * eio(seg(lt, hitAt + 0.5, hitAt + 1.2))) : 0;
    const sh = hit > 0.2 ? A.shake(lt, 6) : [0, 0];
    A.closeup(690 + sh[0], 720 + sh[1], 175, { mood: 'shock', look: [-0.8, 0.1], blink: 0, tilt: 0.12 });
    curtain(-40, 330, 250, 1560, 250 + 120 * hit + 18 * Math.sin(lt * 4), lt, 1, 'grin', 1.35, [0.6, 0]);
    if (hit > 0.3) K.burst(600, 900, 0.8, seg(lt, hitAt + 0.05, hitAt + 0.4));
  };

  // 1 · "Your shower curtain ATTACKS you!"
  add({ id: 'S01', at: 0, cam: [520, 760], zoom: 0.05, note: 'frame 0: huge grinning pink curtain bulging onto the shocked hero in the shower; lunges + burst on "ATTACKS"', draw(lt, d, t) {
    opening(lt, Wd('ATTACKS', 0) - 0.04, t);
  } });
  cue(0.03, 'hiss', { gain: 0.35, dur: 2.0 }); cue(Wd('ATTACKS', 0), 'slam', { gain: 0.5 }); cue(Wd('ATTACKS', 0) + 0.05, 'boing', { gain: 0.35 });

  // 2 · "Even in COLD water!": closer on the hero, shivering, blue drops; the knob snaps to blue with a snowflake on "COLD";
  //     the curtain still pushes in from the left
  { const s0 = cut(1), cd = Wd('COLD', 1) - s0;
  add({ id: 'S02', at: s0, cam: [560, 720], zoom: 0.05, note: 'hero close, shivering; knob snaps blue + snowflake on "COLD"; drops turn blue; curtain still pushing in', draw(lt, d, t) {
    tiles('#D7ECFA'); rod(-60, 1140, 236);
    const cold = lt > cd, sh = cold ? A.shake(lt, 3) : [0, 0];
    spray(600, 250, 1250, 300, t, cold ? COLD : WATER, 18);
    A.closeup(640 + sh[0], 760, 215, { mood: cold ? 'shock' : 'sad', look: [-0.6, -0.3], blink: blink(t, 2) });
    curtain(-60, 250, 250, 1560, 230 + 20 * Math.sin(lt * 5), lt, 1, 'grin', 1.1, [0.5, 0]);
    knob(230, 430, 1.0 * pop(lt, 0.05), cold);
    if (cold) snowflake(830, 380, 1.0 * pop(lt, cd), t);
    const k = pop(lt, cd + 0.1); if (k) A.tag('COLD!', 250, 640, k * 0.9, '#BFE6FF');
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('COLD', 1) - 0.05, 'zip', { gain: 0.4 }); cue(Wd('COLD', 1) + 0.05, 'sparkle', { dur: 0.6, gain: 0.35 }); }

  // 2b · "So it's not hot air.": a big steam cloud (HOT AIR?) floats up, a red X lands on "hot"; hero arms crossed
  { const s0 = Wd('So', 1) - 0.1, ht = Wd('hot', 1) - s0;
  add({ id: 'S02b', at: s0, cam: [520, 700], zoom: 0.05, note: 'big steam cloud HOT AIR? rises; red X on "hot"; hero arms crossed, sus', draw(lt, d, t) {
    tiles('#FFE9D6');
    const dead = lt > ht;
    cloud(470, 620 - 40 * eo(seg(lt, 0, 0.6)), 1.5 * pop(lt, 0, 0.3), dead ? 'sad' : 'happy');
    const k = pop(lt, 0.15); if (k) A.tag('HOT AIR?', 470, 360, k * 0.85, '#FFD43B');
    redX(660, 560, 1.4 * pop(lt, ht));
    gog({ x: 740, y: 1240, s: 0.6, view: 'front', pose: 'arms-crossed', mood: 'sus', look: [-0.7, -0.5], blink: blink(t, 1) });
  } });
  cue(s0, 'whoosh', { gain: 0.35 }); cue(Wd('hot', 1), 'pop', { gain: 0.5 }); }

  // 3 · "Best idea? Your shower makes a sideways tornado.": a side view of the shower: water falls on the left, the curtain on
  //     the right; on "tornado" a big spinning whirl pops up between them; BEST IDEA tag on "Best"
  { const s0 = cut(2), bi = Wd('Best', 2) - s0, tn = Wd('tornado', 2) - s0;
  add({ id: 'S03', at: s0, cam: [520, 720], zoom: 0.06, note: 'side view: water left, curtain right; BEST IDEA on "Best"; a big spinning whirl pops on "tornado", hero peeks up in shock', draw(lt, d, t) {
    tiles('#E4F0FF'); rod(560, 1140, 236);
    showerHead(260, 330, 1, -1); spray(260, 380, 1180, 140, t, WATER, 14);
    curtain(840, 640, 250, 1300, 120 + 60 * eio(seg(lt, tn, tn + 0.5)), lt, -1, lt > tn ? 'shock' : 'calm', 0.8, [-0.6, 0]);
    if (lt > tn - 0.25) whirl(460, 760, 200, t, eob(seg(lt, tn - 0.25, tn + 0.15)));
    const k = pop(lt, bi); if (k) A.tag('BEST IDEA', 470, 360, k * 0.8, '#FFD43B');
    A.closeup(220, 1080, 105, { mood: lt > tn ? 'shock' : 'think', look: [0.6, -0.8], blink: blink(t, 3) });
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('Best', 2), 'pop', { gain: 0.4 }); cue(Wd('tornado', 2) - 0.2, 'wind', { gain: 0.45, dur: 1.3 }); }

  // 4 · "The falling drops drag air down with them.": close on three big drops with faces falling; dashed air arrows ride down
  //     beside them from "air"
  { const s0 = cut(3), ar = Wd('air', 3) - s0;
  add({ id: 'S04', at: s0, cam: [540, 760], zoom: 0.05, note: 'three big drops with faces fall; air arrows ride down beside them from "air"', draw(lt, d, t) {
    tiles('#E4F0FF', 160);
    [[260, 0], [500, 0.33], [740, 0.66]].forEach(([x, o], i) => {
      const ph = (lt * 0.55 + o) % 1, y = lerp(420, 1150, ph);
      drop(x, y, 3.4, WATER, 'happy');
      const a = eo(seg(lt, ar - 0.1 + i * 0.1, ar + 0.4 + i * 0.1));
      airArrow(x + 110, y - 300, x + 110, y - 20, t, a, 12);
    });
    const k = pop(lt, ar + 0.1); if (k) A.tag('AIR', 540, 280, k * 0.8, '#BFE6FF');
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('drag', 3), 'slide', { dur: 0.8, gain: 0.35 }); }

  // 5 · "It curls back up and spins, like a wheel.": the air loop draws itself round, then spins; a wheel rolls in on "wheel"
  { const s0 = cut(4), sp = Wd('spins', 4) - s0, wh = Wd('wheel', 4) - s0;
  add({ id: 'S05', at: s0, cam: [520, 760], zoom: 0.05, note: 'air path curls from down to up and closes into a spinning loop on "spins"; a wheel pops beside it on "wheel"', draw(lt, d, t) {
    tiles('#E4F0FF', 160);
    spray(230, 260, 1140, 70, t, WATER, 8);
    const p = eio(seg(lt, 0, sp));
    if (lt < sp) {
      const a0 = -Math.PI / 2 - 0.2, a1 = a0 - TAU * 0.85 * Math.max(0.4, p);
      ctx.beginPath(); ctx.arc(500, 720, 230, a0, a1, true); st(30, INK); ctx.beginPath(); ctx.arc(500, 720, 230, a0, a1, true); st(16, AIR);
    } else whirl(500, 720, 230, t, 1);
    wheel(760, 1060, 105, t, pop(lt, wh));
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('spins', 4), 'wind', { gain: 0.4, dur: 1.0 }); cue(Wd('wheel', 4), 'pop', { gain: 0.45 }); }

  // 6 · "The middle of that spin pushes less.": very close on the loop; in its middle a tiny weak puff with stubby push
  //     arrows; LESS PUSH tag on "less"
  { const s0 = cut(5), md = Wd('middle', 5) - s0, ls = Wd('less', 5) - s0;
  add({ id: 'S06', at: s0, cam: [540, 740], zoom: 0.06, note: 'very close loop; weak little puff in the middle with tiny arrows from "middle"; LESS PUSH on "less"', draw(lt, d, t) {
    tiles('#E4F0FF', 180);
    whirl(500, 760, 300, t, 1, AIR, 2);
    const k = pop(lt, md);
    if (k) { cloud(500, 760, 0.55 * k, lt > ls ? 'sad' : 'calm', '#FFFFFF'); for (const a of [0, Math.PI / 2, Math.PI, 1.5 * Math.PI]) airArrow(500 + Math.cos(a) * 150, 760 + Math.sin(a) * 150, 500 + Math.cos(a) * 200, 760 + Math.sin(a) * 200, t, k * (lt > ls ? 0.4 : 1), 8); }
    const k2 = pop(lt, ls); if (k2) A.tag('LESS PUSH', 500, 330, k2 * 0.8, '#FFD43B');
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('middle', 5), 'pop', { gain: 0.35 }); cue(Wd('less', 5), 'boing', { gain: 0.3 }); }

  // 7 · "So the room air shoves your curtain in.": outside the shower: a big ROOM AIR cloud shoves the curtain with arrows;
  //     on "in" the curtain lunges toward the hero, who gets slapped
  { const s0 = cut(6), sv = Wd('shoves', 6) - s0, inn = Wd('in.', 6) - s0;
  add({ id: 'S07', at: s0, cam: [540, 740], zoom: 0.05, note: 'ROOM AIR cloud on the left shoves arrows into the curtain from "shoves"; it lunges onto the hero on "in"', draw(lt, d, t) {
    tiles('#FFF3D9'); rod(-60, 1140, 236);
    const push = eio(seg(lt, sv, inn + 0.1)), hit = lt > inn;
    A.closeup(740 + (hit ? A.shake(lt, 4)[0] : 0), 700, 125, { mood: hit ? 'shock' : 'calm', look: [-0.8, 0], blink: hit ? 0 : blink(t, 1) });
    curtain(380, 540, 250, 1300, 60 + 150 * push, lt, 1, 'grin', 0.85, [0.6, 0]);
    cloud(270, 780, 0.75, 'grin', '#FFFFFF', [1, 0]);
    for (const y of [620, 800, 980]) airArrow(330, y, 400 + 110 * push, y, t, eo(seg(lt, sv - 0.2, sv + 0.3)), 14);
    const k = pop(lt, 0.1); if (k) A.tag('ROOM AIR', 300, 480, k * 0.62, '#BFE6FF');
    if (hit) K.burst(650, 760, 0.6, seg(lt, inn, inn + 0.35));
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('shoves', 6), 'wind', { gain: 0.45, dur: 0.9 }); cue(Wd('in.', 6), 'slam', { gain: 0.45 }); }

  // 8 · "An engineer's computer took two weeks to show it.": a computer screen runs the whirl in a tiny shower; a calendar
  //     flips from day 1 to day 14 and 2 WEEKS pops on "two weeks"; hero impressed
  { const s0 = cut(7), tw = Wd('two', 7) - s0;
  add({ id: 'S08', at: s0, cam: [520, 720], zoom: 0.05, note: 'monitor shows the whirl beside the water; calendar flips 1->14 to "two weeks", 2 WEEKS tag; hero impressed', draw(lt, d, t) {
    tiles('#EDE6FF');
    monitor(490, 640, 640, 470, () => {
      ctx.fillStyle = '#EAF7FF'; ctx.fillRect(0, 0, 1080, 1920);
      spray(320, 430, 840, 60, t, WATER, 8);
      whirl(490, 650, 100, t, 1, AIR, 2.4);
      ctx.beginPath(); ctx.moveTo(680, 430); ctx.quadraticCurveTo(580, 650, 680, 860); st(14, CURT2);
    });
    const n = Math.max(1, Math.min(14, Math.round(1 + 13 * eio(seg(lt, 0.2, tw + 0.5)))));
    calendar(760, 1050, 0.9 * pop(lt, 0.1), n);
    const k = pop(lt, tw + 0.3); if (k) A.tag('2 WEEKS', 490, 320, k * 0.85, '#FFD43B');
    A.closeup(300, 1080, 110, { mood: lt > tw ? 'happy' : 'think', look: [0.5, -0.8], blink: blink(t, 2) });
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(s0 + 0.3, 'tock', { gain: 0.3 }); cue(Wd('two', 7), 'tock', { gain: 0.35 }); cue(Wd('weeks', 7) + 0.1, 'pop', { gain: 0.45 }); }

  // 9 · "Fix? Put weights or magnets on the bottom.": the curtain hangs calm and straight; weights drop onto its hem on
  //     "weights", a magnet clacks on "magnets"; hero thumbs-up
  { const s0 = cut(8), wt = Wd('weights', 8) - s0, mg = Wd('magnets', 8) - s0;
  add({ id: 'S09', at: s0, cam: [540, 760], zoom: 0.04, note: 'curtain hangs calm; weights drop on its hem on "weights", magnet on "magnets"; hero thumbs-up', draw(lt, d, t) {
    tiles(); rod(-60, 1140, 236);
    K.rrect(-100, 1130, 1280, 120, 30, '#FFFFFF', 7);
    const calm = lt > mg;
    curtain(130, 560, 250, 1120, calm ? 6 : 40 * (1 - eio(seg(lt, wt, mg))) + 10 * Math.sin(lt * 6), lt, 1, calm ? 'happy' : 'grin', 1.1);
    [[210, 0], [480, 0.1]].forEach(([x, o]) => { const f = seg(lt, wt - 0.1 + o, wt + 0.15 + o); if (f > 0) weight(x, lerp(700, 1100, f * f), 1.35); });
    magnet(345, 1090, 1.3 * pop(lt, mg));
    const k = pop(lt, 0.05); if (k) A.tag('FIX', 345, 420, k * 0.85, '#B9F3C9');
    gog({ x: 790, y: 1135, s: 0.55, view: 'front', pose: 'thumbs-up', mood: 'happy', flip: true, look: [-0.7, 0], blink: blink(t, 3) });
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('weights', 8) + 0.12, 'thud', { gain: 0.45 }); cue(Wd('magnets', 8) + 0.05, 'pop', { gain: 0.45 }); }

  // 10 · "Does yours grab your leg?": hero close, sus at you; "Mine does.": the curtain swoops in onto him, he facepalms;
  //      "Because...": back to the frame-0 picture (loop)
  { const s0 = cut(9), mn = Wd('Mine', 9) - s0, bc = Wd('Because', 9) - 0.12;
  add({ id: 'S10', at: s0, cam: [540, 760], zoom: 0.05, note: 'hero sus at camera on the question; the curtain swoops onto him on "Mine does", facepalm', draw(lt, d, t) {
    tiles(); rod(-60, 1140, 236);
    const mine = lt > mn;
    if (!mine) A.closeup(610, 760, 230, { mood: 'sus', look: [0, 0.1], blink: blink(t, 1), tilt: -0.08 });
    else gog({ x: 640, y: 1650, s: 1.25, view: 'front', pose: 'facepalm', mood: 'sad', blink: 0 });
    curtain(-60, 200, 250, 1560, mine ? 230 + 40 * eob(seg(lt, mn, mn + 0.3)) : 110 + 15 * Math.sin(lt * 4), lt, 1, 'grin', 1.0, [0.6, 0]);
  } });
  add({ id: 'S11', at: bc, cam: [520, 760], zoom: 0.05, note: 'loop: the frame-0 picture again on "Because..."', draw(lt, d, t) { opening(lt, 99, t); } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('Mine', 9), 'boing', { gain: 0.35 }); cue(bc, 'whoosh', { gain: 0.35 }); }

  return { shots: S, cues: CUES };
}
