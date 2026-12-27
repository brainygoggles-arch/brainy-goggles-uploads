// WHY IS YOUR BREATH WARM AND COLD? Blow on your hand through pursed lips: cool. Open wide and go "haaa": warm. Same breath.
// The fast jet grabs room air ("hitchhikers") and drags it along, so most of what hits your hand is cool room air.
// The slow haaa has no hitchhikers: just warm you. Opening style "face" (try-in-3s): frame 0 = one huge face blowing cold
// puffs onto his own raised hand, frost on the fingers. Loop: the last shot returns to the frame-0 picture.
import { ctx, clamp, lerp, seg, eo, eio, eob, L, Wd, TAU, rnd } from './core/lib.js';
import * as K from './core/kit.js';
import * as A from './core/acts.js';
import { gog } from './core/gog.js';
const { P } = K, INK = '#141414';
const COOL = '#BFE6FF', COOLD = '#7FC8EE', WARM = '#FFC07A', WARMD = '#F08A3C', FROST = '#E4F6FF', GLOW = '#FFE3B8';
const st = (w = K.LW, c = INK) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
const fl = (c) => { ctx.fillStyle = c; ctx.fill(); };
const at = (x, y, s, r, f) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s); f(); ctx.restore(); };
// head space (A.closeup) -> screen
const HS = (cx, cy, r) => (hx, hy) => [cx + (hx - 386) * r / 155, cy + (hy - 221) * r / 155];

/** dot eyes + mouth for props. mood: happy | sad | sly | wow | sleepy */
function face(x, y, s, mood = 'happy') {
  at(x, y, s, 0, () => {
    for (const ex of [-17, 17]) {
      if (mood === 'sleepy') { ctx.beginPath(); ctx.moveTo(ex - 8, 0); ctx.lineTo(ex + 8, 0); st(5); continue; }
      ctx.beginPath(); ctx.arc(ex, 0, mood === 'wow' ? 8 : 6.5, 0, TAU); fl(INK); ctx.beginPath(); ctx.arc(ex - 2, -2.5, 2.4, 0, TAU); fl('#fff');
    }
    ctx.beginPath();
    if (mood === 'sad') ctx.arc(0, 26, 10, 1.15 * Math.PI, 1.85 * Math.PI);
    else if (mood === 'wow') ctx.ellipse(0, 20, 7, 9, 0, 0, TAU);
    else if (mood === 'sly') { ctx.moveTo(-10, 16); ctx.quadraticCurveTo(4, 24, 13, 12); }
    else ctx.arc(0, 12, 10, 0.15 * Math.PI, 0.85 * Math.PI);
    st(4.5);
    ctx.globalAlpha = 0.55; for (const bx of [-30, 30]) { ctx.beginPath(); ctx.ellipse(bx, 14, 7, 4, 0, 0, TAU); fl('#FF9FA8'); } ctx.globalAlpha = 1;
  });
}
/** a big open hand, fingers up. frost 0..1 (cool tint + sparkles) or warm 0..1 (glow); wig = finger wiggle time */
function hand(x, y, s, rot = 0, { frost = 0, warm = 0, wig = null, mood = null } = {}) {
  at(x, y, s, rot, () => {
    const w = (i) => (wig == null ? 0 : Math.sin(wig * 9 + i) * 6);
    const parts = [{ ell: [0, 0, 98, 108] },
      { cap: [[-62, -50], [-78 + w(0), -190]], w: 46 }, { cap: [[-22, -70], [-26 + w(1), -232]], w: 48 },
      { cap: [[20, -70], [24 + w(2), -228]], w: 48 }, { cap: [[60, -50], [74 + w(3), -180]], w: 44 },
      { cap: [[-78, 30], [-152, -46]], w: 50 }];
    const fill = frost > 0 ? `rgb(${Math.round(lerp(255, 206, frost))},${Math.round(lerp(255, 236, frost))},255)` : warm > 0 ? `rgb(255,${Math.round(lerp(255, 222, warm))},${Math.round(lerp(255, 180, warm))})` : '#FFFFFF';
    K.merged(parts, fill);
    ctx.beginPath(); ctx.moveTo(-50, 40); ctx.quadraticCurveTo(-10, 70, 40, 52); st(4, '#9AA0AA');
    if (mood) face(0, -10, 1.2, mood);
  });
  if (frost > 0) { K.sparkles(x - 60 * s, y - 200 * s, 0.8 * s, frost); K.sparkles(x + 70 * s, y - 150 * s, 0.7 * s, clamp(frost * 1.3 - 0.2)); }
  if (warm > 0) { ctx.save(); ctx.globalAlpha = 0.4 * warm; for (const r of [150, 200]) { ctx.beginPath(); ctx.arc(x, y - 60 * s, r * s, 0, TAU); st(10, WARMD); } ctx.restore(); }
}
/** a puff of air: a little cloud. col fill; mood face or none; thumb: hitchhiker thumb out (0..1) */
function puff(x, y, s, col, { mood = null, thumb = 0, rot = 0, a = 1 } = {}) {
  if (s <= 0 || a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  at(x, y, s, rot, () => {
    if (thumb > 0) K.merged([{ cap: [[48, 10], [80, -4 - 34 * thumb]], w: 22 }], col);
    K.merged([{ ell: [0, 0, 60, 46] }, { ell: [-40, 10, 34, 30] }, { ell: [40, 12, 34, 28] }, { ell: [8, -30, 34, 30] }], col);
    if (mood) face(0, 2, 0.9, mood);
  });
  ctx.restore();
}
/** a pursed "o" mouth in head space */
function pursed(k = 1) { ctx.beginPath(); ctx.ellipse(401, 314, Math.max(2, 15 * k), Math.max(2, 18 * k), 0, 0, TAU); fl('#7A2A2E'); st(8); }
/** cold puffs from (x0, y0) toward (x1, y1); u animates */
function coldStream(x0, y0, x1, y1, u, a = 1, n = 4) {
  if (a <= 0) return;
  const ang = Math.atan2(y1 - y0, x1 - x0);
  for (let j = 0; j < n; j++) { const ph = (u * 1.6 + j / n) % 1; const x = lerp(x0, x1, ph), y = lerp(y0, y1, ph), r = 12 + 40 * ph;
    ctx.globalAlpha = a * (1 - ph * 0.6); ctx.beginPath(); ctx.arc(x, y, r, ang - 1.0, ang + 1.0); st(12, '#4FA8DD'); }
  ctx.globalAlpha = 1;
}
/** a big slow warm cloud drifting from (x0, y0) to (x1, y1), p 0..1 */
function warmCloud(x0, y0, x1, y1, p, t, s = 1) {
  if (p <= 0) return;
  for (let j = 2; j >= 0; j--) { const q = clamp(p * 1.2 - j * 0.15); if (q <= 0) continue;
    const x = lerp(x0, x1, eo(q)) + Math.sin(t * 2 + j) * 8 - j * 40, y = lerp(y0, y1, eo(q)) - j * 30;
    puff(x, y, s * (0.6 + 0.5 * q) * (1 - j * 0.18), WARM, { a: 0.95 - j * 0.2, mood: j === 0 && q > 0.5 ? 'happy' : null }); }
}
/** the fast jet: a tapered stream of lines from (x0,y0) to the right, length len */
function jet(x0, y0, len, t, a = 1) {
  if (a <= 0 || len < 5) return;
  ctx.save(); ctx.globalAlpha = a;
  for (let j = -1; j <= 1; j++) { const off = j * 18, ph = (t * 3 + j * 0.3) % 1;
    ctx.beginPath(); ctx.moveTo(x0, y0 + off * 0.2); ctx.lineTo(x0 + len, y0 + off); st(9, j ? COOLD : WARMD);
    const px = x0 + len * ph; K.line([[px, y0 + off * ph], [Math.min(x0 + len, px + 60), y0 + off * ph]], 10, '#FFFFFF'); }
  ctx.restore();
}
/** where the flipped 'wave' pose's raised hand sits, for a closeup at (cx, cy, r) */
const RH = (cx, cy, r) => [cx + 390 * r / 290, cy - 225 * r / 290];
function frostOn(x, y, s, k) { if (k <= 0) return; ctx.save(); ctx.globalAlpha = 0.45 * k; K.circ(x, y, 85 * s, FROST, 0); ctx.restore(); K.sparkles(x - 30 * s, y - 50 * s, 0.75 * s, k); K.sparkles(x + 45 * s, y + 20 * s, 0.6 * s, clamp(k * 1.3 - 0.2)); }
function warmOn(x, y, s, k) { if (k <= 0) return; ctx.save(); ctx.globalAlpha = 0.45 * k; K.circ(x, y, 90 * s, GLOW, 0); ctx.globalAlpha = 0.5 * k; for (const r of [110, 150]) { ctx.beginPath(); ctx.arc(x, y, r * s, 0, TAU); st(9, WARMD); } ctx.restore(); }
function redX(x, y, k) { if (k <= 0) return; at(x, y, k, 0.1, () => { K.circ(0, 0, 52, P.red, 7); K.line([[-22, -22], [22, 22]], 12, '#fff'); K.line([[22, -22], [-22, 22]], 12, '#fff'); }); }
/** a soup bowl with steam */
function soup(x, y, s, t, steam = 1, bend = 0) {
  at(x, y, s, 0, () => {
    for (let j = 0; j < 3; j++) { const ph = (t * 0.6 + j / 3) % 1; ctx.globalAlpha = steam * (1 - ph);
      ctx.beginPath(); for (let k = 0; k <= 6; k++) { const yy = -40 - k * 22 - ph * 60, xx = -60 + j * 60 + Math.sin(k * 1.2 + t * 4 + j) * 14 + bend * k * 14; k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } st(8, '#FFFFFF'); }
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.moveTo(-170, -10); ctx.quadraticCurveTo(-160, 130, 0, 140); ctx.quadraticCurveTo(160, 130, 170, -10); ctx.closePath(); fl('#F26B5B'); st(7);
    K.ell(0, -10, 170, 30, '#F7B267', 7); K.ell(-50, -14, 20, 6, '#FFD49A', 0); K.ell(40, -6, 16, 5, '#FFD49A', 0);
    face(0, 62, 1.1, 'happy');
  });
}
/** a winter window with falling snow */
function snowWindow(x, y, w, h, t) {
  K.windowPane(x, y, w, h);
  ctx.save(); ctx.beginPath(); ctx.rect(x - w / 2 + 12, y - h / 2 + 12, w - 24, h - 24); ctx.clip();
  for (let j = 0; j < 14; j++) { const sx = x - w / 2 + rnd(j) * w, sy = y - h / 2 + ((rnd(j + 9) * h + t * 60 * (0.6 + rnd(j + 4))) % h); K.circ(sx, sy, 5 + rnd(j + 2) * 4, '#FFFFFF', 0); }
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const pop = (lt, at, dur = 0.22) => (lt < at ? 0 : eob(seg(lt, at, at + dur)));
  const blink = (t, k = 0) => { const ph = (t + k * 1.3) % 3.1; return ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0; };

  // the frame-0 picture (also the loop's last): huge face blowing cold puffs onto his own raised hand
  const opening = (lt, t, frostAt = 99) => {
    K.room('blue', 1500); snowWindow(170, 360, 170, 210, t);
    const cx = 440, cy = 745, r = 225, h = HS(cx, cy, r), m = h(401, 330);
    A.closeup(cx, cy, r, { pose: 'wave', flip: true, mood: 'calm', look: [0.9, -0.2], blink: 0, noMouth: true, fx: () => { A.cheeks(1.12); pursed(1); A.brows(0.15, -4); } });
    const fr = clamp(0.4 + 0.15 * Math.min(1, lt * 2) + (lt > frostAt ? eo(seg(lt, frostAt, frostAt + 0.4)) * 0.45 : 0)), rh = RH(cx, cy, r);
    frostOn(rh[0], rh[1], r / 290, fr);
    coldStream(m[0] + 245 * r / 290, m[1] - 70 * r / 290, rh[0] - 30, rh[1] + 50, lt, 1, 4);
  };

  // 1 · frame 0: blow on your hand; frost creeps up the fingers
  { const cd = Wd('COLD', 0);
  add({ id: 'S01', at: 0, cam: [520, 800], zoom: 0.05, note: 'huge face, cheeks puffed, cold puffs on his raised hand, frost grows', draw(lt, d, t) { opening(lt, t, cd - 0.2); } });
  cue(0.0, 'wind', { dur: 1.1, gain: 0.4 }); }

  // 1b · "COLD, right?": close on the hand, frost and shiver, COLD! tag
  { const s0 = Wd('COLD', 0) - 0.1;
  add({ id: 'S01b', at: s0, cam: [560, 900], zoom: 0.06, note: 'hand fills the frame, frost covers it, shivers, COLD! tag', draw(lt, d, t) {
    K.room('blue', 1500);
    const sh = A.shake(lt, 4);
    hand(560 + sh[0], 1080 + sh[1], 1.45, -0.08, { frost: 1, mood: 'wow' });
    coldStream(140, 560, 440, 800, lt, 0.9, 5);
    A.tag('COLD!', 540, 470, pop(lt, 0.08) * 1.0, FROST);
  } });
  cue(s0, 'slam', { gain: 0.35 }); cue(s0 + 0.15, 'sparkle', { dur: 0.8, gain: 0.35 }); }

  // 2 · "Now open wide. Go haaa.": the face opens wide; on "haaa" a warm cloud rolls onto the hand
  { const s0 = cut(1), ow = Wd('open', 1) - s0, ha = Wd('haaa', 1) - s0;
  add({ id: 'S02', at: s0, cam: [500, 820], zoom: 0.05, note: 'same face, mouth wide open on "open", warm cloud rolls onto the hand on "haaa"', draw(lt, d, t) {
    K.room('yellow', 1500); snowWindow(160, 330, 170, 210, t);
    const cx = 440, cy = 745, r = 225, h = HS(cx, cy, r), m = h(401, 330), o = eo(seg(lt, ow - 0.1, ow + 0.2));
    A.closeup(cx, cy, r, { pose: 'wave', flip: true, mood: 'calm', look: [0.9, -0.2], blink: blink(t, 1), noMouth: true, fx: () => {
      A.brows(0.0, -10);
      if (o < 0.5) { A.cheeks(1.1); pursed(1 - o); } else A.openMouth({ w: 40 + 14 * o, h: 30 + 34 * o, tongue: 1, teeth: true, y: 322 });
    } });
    const wm = clamp((lt - ha) * 1.2);
    const rh = RH(cx, cy, r);
    frostOn(rh[0], rh[1], r / 290, clamp(0.6 - wm * 2)); warmOn(rh[0], rh[1], r / 290, wm > 0.3 ? clamp(wm * 1.5) : 0);
    warmCloud(m[0] + 40, m[1] - 10, rh[0] - 30, rh[1] + 80, clamp((lt - ha + 0.1) / 0.9), t, 0.9);
  } });
  cue(s0, 'whoosh', { gain: 0.35 }); cue(Wd('haaa', 1), 'inhale', { dur: 0.8, gain: 0.35 }); }

  // 3 · "WARM!": the hand glows, the hero shocked, WARM! tag
  { const s0 = cut(2);
  add({ id: 'S03', at: s0, cam: [540, 820], zoom: 0.05, note: 'shocked hero beside his glowing warm hand, WARM! tag', draw(lt, d, t) {
    K.room('mint', 1500);
    A.closeup(390, 720, 240, { pose: 'shocked', mood: 'shock', look: [0.6, 0.3] });
    warmOn(760, 900, 1.1, 1); puff(760, 900 + Math.sin(t * 4) * 8, 1.5, WARM, { mood: 'happy' });
    A.tag('WARM!', 640, 470, pop(lt, 0.05), GLOW);
  } });
  cue(s0 + 0.05, 'boing', { gain: 0.5 }); }

  // 3b · "Same breath. Same lungs.": one mouth, a cool puff and a warm puff come out side by side, "=" between
  { const s1 = Wd('Same', 2) - 0.1, sl = Wd('lungs', 2) - s1;
  add({ id: 'S03b', at: s1, cam: [540, 760], zoom: 0.06, note: 'close face; a cool puff and a warm puff leave the same mouth, "=" pops; SAME tag on "lungs"', draw(lt, d, t) {
    K.room('blue', 1500);
    const cx = 540, cy = 520, r = 250, h = HS(cx, cy, r), m = h(401, 330);
    A.closeup(cx, cy, r, { mood: 'think', look: [0, 0.6], blink: blink(t, 2), noMouth: true, fx: () => { A.openMouth({ w: 40, h: 34, tongue: 1, teeth: true, y: 322 }); } });
    const u = eo(seg(lt, 0, 0.5));
    puff(lerp(m[0], 290, u), lerp(m[1], 1030, u), 1.25 * u, COOL, { mood: 'happy' });
    puff(lerp(m[0], 790, u), lerp(m[1], 1030, u), 1.25 * u, WARM, { mood: 'happy' });
    const k = pop(lt, 0.45); if (k) K.label('=', 540, 1030, 120 * k);
    const k2 = pop(lt, sl); if (k2) A.tag('SAME', 540, 1190, k2 * 0.85);
  } });
  cue(s1, 'whoosh', { gain: 0.35 }); cue(s1 + 0.45, 'pop', { gain: 0.5 }); cue(Wd('lungs', 2), 'pop', { gain: 0.45 }); }

  // 4 · "So who cooled it down?": the cool puff in the spotlight, the hero squints at it; "?" on "down"
  { const s0 = cut(3), dn = Wd('down', 3) - s0;
  add({ id: 'S04', at: s0, cam: [540, 820], zoom: 0.06, note: 'hero sus, squinting at a cool puff with a sly face; "?" on "down"', draw(lt, d, t) {
    K.room('blue', 1500);
    A.closeup(360, 740, 230, { mood: 'sus', look: [1, 0.2], blink: blink(t, 3), tilt: 0.08 });
    puff(740, 780 + Math.sin(t * 3) * 10, 1.3, COOL, { mood: 'sly' });
    const k = pop(lt, dn); if (k) K.mark('?', 740, 560, k);
  } });
  cue(s0, 'whoosh', { gain: 0.35 }); cue(Wd('down', 3), 'boing', { gain: 0.5 }); }

  // 5 · "Hitchhikers.": three room-air buddies pop up, thumbs out, on a dotted road
  { const s0 = cut(4);
  add({ id: 'S05', at: s0, cam: [540, 860], zoom: 0.06, note: 'three blue room-air buddies pop up one by one, thumbs out; ROOM AIR tag', draw(lt, d, t) {
    K.room('mint', 1500);
    ctx.save(); ctx.setLineDash([40, 30]); K.line([[60, 1130], [1020, 1130]], 8, '#FFFFFF'); ctx.restore();
    [[270, 960], [530, 900], [770, 960]].forEach(([x, y], i) => { const k = pop(lt, 0.05 + i * 0.18);
      puff(x, y + Math.sin(t * 4 + i) * 6, 1.25 * k, COOL, { mood: i === 1 ? 'sly' : 'happy', thumb: clamp((lt - 0.2 - i * 0.18) * 3) }); });
    A.tag('ROOM AIR', 540, 560, pop(lt, 0.55) * 0.9, COOL);
  } });
  cue(s0 + 0.05, 'pop', { gain: 0.45 }); cue(s0 + 0.23, 'pop', { gain: 0.45 }); cue(s0 + 0.41, 'pop', { gain: 0.45 }); }

  // 6 · "Blow fast, and your breath grabs the room air.": side view, hero blows a thin fast jet; on "grabs" the buddies are
  //     yanked into it
  { const s0 = cut(5), fa = Wd('fast', 5) - s0, gr = Wd('grabs', 5) - s0;
  add({ id: 'S06', at: s0, cam: [540, 820], zoom: 0.05, note: 'side view: thin fast jet from his lips; buddies above and below get yanked in on "grabs"', draw(lt, d, t) {
    K.room('blue', 1500);
    gog({ x: 330, y: 1540, s: 1.1, view: 'q34', mood: 'happy', look: [1, 0], blink: blink(t, 4) });
    const mx = 510, my = 860, len = 330 * eo(seg(lt, fa - 0.2, fa + 0.2));
    jet(mx, my, len, t, 1);
    const g = eo(seg(lt, gr - 0.05, gr + 0.6));
    [[560, 600, 0], [770, 640, 1], [600, 1100, 2], [780, 1060, 3]].forEach(([x, y, i]) => {
      const tx = mx + 40 + i * 85 + g * 30 * Math.sin(t * 6 + i), ty = my + (i % 2 ? 24 : -24);
      puff(lerp(x, tx, g), lerp(y, ty, g), 0.7, COOL, { mood: g > 0.3 ? 'wow' : 'happy', thumb: 1 - g, rot: g * 0.3 * (i % 2 ? 1 : -1) }); });
    if (g > 0 && g < 1) K.speedLines(650, 740, 70, 3, 34);
  } });
  cue(s0, 'whoosh', { gain: 0.35 }); cue(Wd('fast', 5), 'whistle', { dur: 0.7, gain: 0.3 }); cue(Wd('grabs', 5), 'zip', { gain: 0.5 }); }

  // 7 · "It drags that air along for the ride.": close on the jet, buddies ride it like a slide; WHEE on "ride"
  { const s0 = cut(6), rd = Wd('ride', 6) - s0;
  add({ id: 'S07', at: s0, cam: [540, 840], zoom: 0.07, note: 'close on the jet racing right; buddies ride it; a tiny warm puff squeezed in; WHEE on "ride"', draw(lt, d, t) {
    K.room('yellow', 1500);
    const y = 880;
    for (let j = 0; j < 5; j++) { const ph = (t * 0.9 + j * 0.13) % 1; const yy = y - 230 + j * 115; if (Math.abs(yy - y) < 90) continue; K.line([[-50 + ph * 300 + j * 60, yy], [120 + ph * 300 + j * 60, yy]], 8, j % 2 ? COOLD : '#FFFFFF'); }
    K.rrect(-60, y - 70, 1200, 140, 70, COOL, 7);
    K.line([[-60, y + 10], [1140, y + 10]], 8, WARMD);
    [220, 395, 570, 745].forEach((x, i) => { const bx = x + ((lt * 60 + i * 30) % 60) - 30; puff(bx, y - 40 + Math.sin(t * 8 + i) * 10, 0.95, COOL, { mood: 'happy', rot: -0.15 }); });
    puff(330 + lt * 50, y + 30, 0.55, WARM, { mood: 'wow' });
    A.tag('WHEE!', 540, 560, pop(lt, rd) * 0.95, '#FFFFFF');
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(s0 + 0.1, 'slide', { dur: 1.6, gain: 0.3 }); cue(Wd('ride', 6), 'pop', { gain: 0.45 }); }

  // 8 · "So most of what hits your hand": the stream lands on a big hand: lots of blue buddies, one small warm puff
  { const s0 = cut(7), hh = Wd('hits', 7) - s0;
  add({ id: 'S08', at: s0, cam: [560, 860], zoom: 0.06, note: 'buddies fly in from the left and pile onto a big hand on "hits"; one small warm puff trails', draw(lt, d, t) {
    K.room('blue', 1500);
    const k = eo(seg(lt, 0, hh + 0.1));
    hand(760, 1110, 1.1, -0.2, { frost: 0.5 * k, mood: lt > hh ? 'wow' : null });
    [[520, 760], [600, 880], [470, 960], [640, 640]].forEach(([x, y], i) => { const q = clamp(k * 1.4 - i * 0.12); puff(lerp(-100, x, q), lerp(y - 60, y, q), 0.8, COOL, { mood: 'happy' }); });
    puff(lerp(-100, 330, clamp(k * 1.4 - 0.5)), 1090, 0.5, WARM, { mood: 'sad' });
  } });
  cue(s0, 'whoosh', { gain: 0.35 }); cue(Wd('hits', 7), 'plop', { gain: 0.5 }); }

  // 9 · "is cool room air, not you.": ROOM AIR tag on the pile; on "not you" the small warm puff gets a red X
  { const s0 = cut(8), ra = Wd('room', 8) - s0, nt = Wd('not', 8) - s0;
  add({ id: 'S09', at: s0, cam: [560, 860], zoom: 0.05, note: 'closer: buddies cover the frosty hand, ROOM AIR on "room"; red X by the small warm puff on "not"', draw(lt, d, t) {
    K.room('blue', 1500);
    hand(640, 1150, 1.3, -0.1, { frost: 0.85, mood: 'wow' });
    [[420, 760], [620, 620], [790, 780], [500, 950], [760, 990]].forEach(([x, y], i) => puff(x + Math.sin(t * 5 + i) * 6, y, 0.85, COOL, { mood: i % 2 ? 'sly' : 'happy' }));
    A.tag('ROOM AIR', 540, 450, pop(lt, ra) * 0.9, COOL);
    const n = pop(lt, nt - 0.05); puff(220, 1110, 0.6, WARM, { mood: 'sad' }); redX(290, 1030, n * 0.7);
  } });
  cue(s0, 'whoosh', { gain: 0.3 }); cue(Wd('room', 8), 'pop', { gain: 0.45 }); cue(Wd('not', 8), 'boing', { gain: 0.5 }); }

  // 10 · "Go haaa, and it's slow.": front face mouth wide, a big slow warm cloud drifts out; buddies doze
  { const s0 = cut(9), ha = Wd('haaa', 9) - s0, sl = Wd('slow', 9) - s0;
  add({ id: 'S10', at: s0, cam: [520, 820], zoom: 0.05, note: 'mouth wide open, a big slow warm cloud drifts toward his hand; two buddies doze, z', draw(lt, d, t) {
    K.room('yellow', 1500); snowWindow(200, 330, 170, 210, t);
    const cx = 425, cy = 730, r = 225, h = HS(cx, cy, r), m = h(401, 330);
    A.closeup(cx, cy, r, { pose: 'wave', flip: true, mood: 'calm', look: [0.9, -0.2], blink: 0, noMouth: true, fx: () => { A.brows(0.1, -6); A.openMouth({ w: 54, h: 62, tongue: 1, teeth: true, y: 322 }); } });
    const rh = RH(cx, cy, r); warmOn(rh[0], rh[1], r / 290, clamp((lt - ha - 0.6) * 1.2));
    warmCloud(m[0] + 30, m[1] - 10, rh[0] - 30, rh[1] + 80, clamp((lt - ha + 0.1) / 1.8), t, 1.0);
    [[700, 1080], [810, 1120]].forEach(([x, y]) => puff(x, y, 0.55, COOL, { mood: 'sleepy' }));
    if (lt > sl) K.label('z', 840 + 10 * Math.sin(t * 3), 1010 - ((lt - sl) * 40) % 40, 56);
  } });
  cue(s0, 'whoosh', { gain: 0.3 }); cue(Wd('haaa', 9), 'inhale', { dur: 0.9, gain: 0.3 }); }

  // 11 · "No hitchhikers. Just warm you.": buddies left standing, sad, thumbs out; then the glowing hand + hero thumbs-up
  { const s0 = cut(10), nh = Wd('hitchhikers', 10) - s0, jw = Wd('Just', 10) - s0;
  add({ id: 'S11', at: s0, cam: [540, 860], zoom: 0.05, note: 'buddies left behind, sad, thumbs out (red X on "hitchhikers"); then warm glowing hand + hero thumbs-up on "Just"', draw(lt, d, t) {
    K.room('mint', 1500);
    if (lt < jw - 0.08) {
      ctx.save(); ctx.setLineDash([40, 30]); K.line([[60, 1130], [1020, 1130]], 8, '#FFFFFF'); ctx.restore();
      [[270, 920], [530, 880], [770, 920]].forEach(([x, y]) => puff(x, y, 1.1, COOL, { mood: 'sad', thumb: 1 }));
      redX(540, 620, pop(lt, nh));
    } else {
      A.closeup(360, 760, 225, { pose: 'thumbs-up', mood: 'happy', look: [0.6, 0.2] });
      warmOn(760, 880, 1.1, 1); puff(760, 880 + Math.sin(t * 4) * 8, 1.45, WARM, { mood: 'happy' });
    }
  } });
  cue(s0, 'whoosh', { gain: 0.3 }); cue(Wd('hitchhikers', 10), 'boing', { gain: 0.45 }); cue(Wd('Just', 10) - 0.08, 'sparkle', { dur: 0.8, gain: 0.35 }); }

  // 12 · "Blow on soup. Haaa on cold hands.": a hot soup bowl he blows on; on "Haaa" a snowy window and his cold hands
  { const s0 = cut(11), hh = Wd('Haaa', 11) - s0;
  add({ id: 'S12', at: s0, cam: [540, 860], zoom: 0.05, note: 'soup: he blows, steam bends away; on "Haaa": big snowy window, he haaas on both hands', draw(lt, d, t) {
    if (lt < hh - 0.08) {
      K.room('yellow', 1500); K.table(-100, 1180, 1130, 1700);
      A.closeup(370, 680, 220, { mood: 'calm', look: [0.8, 0.8], blink: 0, noMouth: true, fx: () => { A.cheeks(1.1); pursed(0.9); } });
      soup(720, 1040, 0.85, t, 1, 0.6);
      coldStream(500, 800, 660, 920, lt, 0.9, 4);
    } else {
      K.room('blue', 1500); snowWindow(540, 420, 560, 340, t);
      const cx = 540, cy = 780, r = 220, h = HS(cx, cy, r), m = h(401, 330);
      A.closeup(cx, cy, r, { pose: 'scared', mood: 'calm', look: [0, 0.8], blink: 0, noMouth: true, fx: () => { A.openMouth({ w: 46, h: 52, tongue: 1, teeth: true, y: 322 }); } });
      const wm = clamp((lt - hh) * 1.5);
      frostOn(390, 1000, 0.8, 1 - wm); frostOn(710, 1000, 0.8, 1 - wm); warmOn(390, 1000, 0.8, wm); warmOn(710, 1000, 0.8, wm);
      warmCloud(m[0], m[1] + 20, m[0] + 20, m[1] + 160, clamp((lt - hh) / 1.2), t, 0.8);
    }
  } });
  cue(s0, 'whoosh', { gain: 0.3 }); cue(s0 + 0.2, 'wind', { dur: 0.6, gain: 0.25 }); cue(Wd('Haaa', 11), 'whoosh', { gain: 0.3 }); }

  // 13 · "Did yours get cold?": hero squints at you, his own hand raised, a "?"
  { const s0 = cut(12), cd = Wd('cold', 12) - s0;
  add({ id: 'S13', at: s0, cam: [540, 820], zoom: 0.06, note: 'hero close, squinting at the viewer, frosty hand raised; "?" on "cold"', draw(lt, d, t) {
    K.room('mint', 1500);
    A.closeup(400, 700, 280, { mood: 'sus', look: [0, 0], blink: blink(t, 5), tilt: -0.08 });
    const k = pop(lt, cd); if (k) K.mark('?', 800, 640, k);
  } });
  cue(s0, 'whoosh', { gain: 0.3 }); cue(Wd('cold', 12), 'pop', { gain: 0.45 }); }

  // 14 · "Now one more time." back to the frame-0 picture (loop)
  { const s0 = cut(13);
  add({ id: 'S14', at: s0, cam: [520, 800], zoom: 0.05, note: 'frame-0 picture again: huge face blowing on his hand (loop)', draw(lt, d, t) { opening(lt * 0.35, t); } });
  cue(s0, 'whoosh', { gain: 0.3 }); cue(Wd('more', 13), 'wind', { dur: 0.9, gain: 0.35 }); }

  return { shots: S, cues: CUES };
}
