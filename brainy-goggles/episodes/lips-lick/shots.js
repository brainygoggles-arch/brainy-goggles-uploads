// WHY DOES LICKING YOUR LIPS MAKE THEM DRIER? Lick your lips, then blow: cold. That's your spit drying up, and it pulls water
// out of your lips. Spit is made to break down food, so it nibbles at your lips too. Lip balm helps, spit doesn't. Dry lips beg
// you to lick again. Opening style "face": frame 0 = one huge hero face mid-lick, tongue out over cracked pink lips; a red STOP
// sign slams in on "STOP". Loop: the last shot returns to the frame-0 face on "lick again".
import { ctx, clamp, lerp, seg, eo, eio, eob, L, Wd, T, TAU, rnd } from './core/lib.js';
import * as K from './core/kit.js';
import * as A from './core/acts.js';
const { P } = K, INK = '#141414';
const LIP = '#F2899A', LIPDRY = '#E3A79B', SPIT = '#A8DDF7', FROST = '#D8F3FF', WATER = '#5DB8EC', BALM = '#7ED3A8';
const MX = 401, MY = 318;
const st = (w = K.LW, c = INK) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
const fl = (c) => { ctx.fillStyle = c; ctx.fill(); };
const at = (x, y, s, r, f) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s); f(); ctx.restore(); };
const mixC = (a, b, k) => { const h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); const x = h(a), y = h(b); return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], k))).join(',')})`; };

/** the lip outline path, in HEAD space; pk 0..1 = puckered for a blow */
function lipPath(w, pk) {
  ctx.beginPath(); ctx.moveTo(MX - w, MY);
  ctx.quadraticCurveTo(MX - w * 0.55, MY - 30 - 4 * pk, MX - 12, MY - 20); ctx.lineTo(MX, MY - 13); ctx.lineTo(MX + 12, MY - 20);
  ctx.quadraticCurveTo(MX + w * 0.55, MY - 30 - 4 * pk, MX + w, MY);
  ctx.quadraticCurveTo(MX + w * 0.62, MY + 38 + 10 * pk, MX, MY + 40 + 10 * pk); ctx.quadraticCurveTo(MX - w * 0.62, MY + 38 + 10 * pk, MX - w, MY);
  ctx.closePath();
}
/** big pink lips. dry 0..1 cracks + flakes · wet 0..1 shine · frost 0..1 ice rim · pk pucker · bites [[x, y, r]] chunks gone · shrink */
function lips({ dry = 0, wet = 0, frost = 0, pk = 0, bites = [], shrink = 0 } = {}) {
  const w = 74 * (1 - 0.38 * pk) * (1 - 0.12 * shrink);
  ctx.save();
  if (bites.length) { ctx.beginPath(); ctx.rect(MX - 200, MY - 120, 400, 240); bites.forEach(([bx, by, r]) => { ctx.moveTo(bx + r, by); ctx.arc(bx, by, r, 0, TAU); }); ctx.clip('evenodd'); }
  lipPath(w, pk); fl(mixC(LIP, LIPDRY, dry)); st(8);
  ctx.save(); lipPath(w, pk); ctx.clip();
  ctx.beginPath(); ctx.moveTo(MX - w + 4, MY); ctx.quadraticCurveTo(MX, MY + 8, MX + w - 4, MY); st(pk > 0.5 ? 5 : 6);
  if (pk > 0.4) { ctx.beginPath(); ctx.ellipse(MX, MY + 4, 10 * pk, 8 * pk, 0, 0, TAU); fl('#7A2A2E'); }
  if (dry > 0) {                                                                                 // cracks: short zigzags
    ctx.globalAlpha = clamp(dry * 1.4);
    for (let j = 0; j < 9; j++) { if (rnd(j + 3) > dry + 0.15) continue; const x = MX - w * 0.8 + (j / 8) * w * 1.6, up = j % 2;
      const y0 = up ? MY - 22 : MY + 30, y1 = up ? MY - 6 : MY + 10;
      ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x + 5, (y0 + y1) / 2); ctx.lineTo(x - 3, y1); st(3.5, '#7A3A3A'); }
    ctx.globalAlpha = 1;
  }
  if (wet > 0) { ctx.globalAlpha = 0.85 * wet; ctx.beginPath(); ctx.ellipse(MX - w * 0.35, MY + 22, w * 0.22, 6, -0.1, 0, TAU); fl('#FFFFFF');
    ctx.beginPath(); ctx.ellipse(MX + w * 0.3, MY - 14, w * 0.16, 4.5, 0.15, 0, TAU); fl('#FFFFFF');
    ctx.globalAlpha = 0.25 * wet; lipPath(w, pk); fl(SPIT); ctx.globalAlpha = 1; }
  if (frost > 0) { ctx.globalAlpha = 0.75 * frost; lipPath(w, pk); fl(FROST); ctx.globalAlpha = 1; }
  ctx.restore();
  if (dry > 0.3) { ctx.globalAlpha = clamp((dry - 0.3) * 2); for (const [fx, fy, r] of [[MX - w * 0.55, MY - 24, 0.4], [MX + w * 0.4, MY + 34, -0.3], [MX + w * 0.75, MY - 8, 0.8]]) {
    at(fx, fy, 1, r, () => { ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(9, -5); ctx.lineTo(4, 7); ctx.closePath(); fl('#FFFFFF'); st(3); }); } ctx.globalAlpha = 1; }
  if (frost > 0) {                                                                               // ice spikes on the rim
    ctx.globalAlpha = frost;
    for (let j = 0; j < 12; j++) { const a = (j / 12) * TAU, x = MX + Math.cos(a) * (w + 4), y = MY + 6 + Math.sin(a) * 40, l = (10 + 8 * rnd(j)) * frost;
      ctx.beginPath(); ctx.moveTo(x - 6 * Math.sin(a), y + 6 * Math.cos(a)); ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); ctx.lineTo(x + 6 * Math.sin(a), y - 6 * Math.cos(a)); ctx.closePath(); fl(FROST); st(3); }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  if (bites.length) { ctx.save(); lipPath(w, pk); ctx.clip(); bites.forEach(([bx, by, r]) => { ctx.beginPath(); ctx.arc(bx, by, r, 0, TAU); st(6); }); ctx.restore(); }
}
/** a pink tongue sweeping over the lips; sx -1..1 where its tip is; out 0..1 how far it sticks out */
function lickTongue(sx, out = 1) {
  if (out <= 0) return;
  const x = MX + sx * 46, y = MY + 6, l = 54 * out;
  ctx.beginPath(); ctx.moveTo(MX - 26, MY + 2); ctx.quadraticCurveTo(x - 34, y + l * 0.4, x - 6, y + l * 0.55); ctx.quadraticCurveTo(x + 34, y + l * 0.45, MX + 26, MY + 2); ctx.closePath();
  fl('#F06F7E'); st(7); ctx.beginPath(); ctx.moveTo(MX + sx * 10, MY + 8); ctx.lineTo(x - 4, y + l * 0.4); st(4, '#B8404F');
}
/** cold puffs blowing out of puckered lips, toward the lower right; u animates */
function blowPuffs(u, a = 1) {
  if (a <= 0) return;
  for (let j = 0; j < 4; j++) { const ph = (u * 1.4 + j / 4) % 1; ctx.globalAlpha = a * (1 - ph);
    const x = MX + 30 + 230 * ph, y = MY + 30 + 120 * ph, r = 14 + 34 * ph;
    ctx.beginPath(); ctx.arc(x, y, r, -0.9, 1.2); st(9, '#7FC8EE'); }
  ctx.globalAlpha = 1;
}
/** a plain water drop, tip up */
function drop(x, y, s, col) { at(x, y, s, 0, () => { ctx.beginPath(); ctx.moveTo(0, -26); ctx.quadraticCurveTo(18, -2, 16, 8); ctx.arc(0, 8, 16, 0, Math.PI); ctx.quadraticCurveTo(-18, -2, 0, -26); fl(col); st(4); }); }
/** wavy vapor wisps rising off the lips; p 0..1 strength; carry: little water drops pulled along */
function wisps(t, p, carry = 0) {
  if (p <= 0) return;
  for (let j = 0; j < 6; j++) { const side = j % 2 ? 1 : -1, r = j >> 1, ph = (t * 0.8 + j * 0.17) % 1;
    const x0 = MX + side * (52 + r * 6), y0 = MY - 14 + r * 22;
    ctx.globalAlpha = p * (1 - ph) * 0.95;
    ctx.beginPath(); for (let k = 0; k <= 7; k++) { const xx = x0 + side * (k * 13 + ph * 70), yy = y0 - k * 5 - ph * 30 + Math.sin(k * 1.1 + t * 5 + j) * 5; k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } st(8, '#8CCBEA');
    if (carry > 0) { ctx.globalAlpha = carry * (1 - ph); drop(x0 + side * (40 + ph * 190), y0 + 6 - ph * 12, 0.6, WATER); }
  }
  ctx.globalAlpha = 1;
}
/** a spit drop with a face that chomps; s 1 = about 120 px; chomp 0..1 (mouth open) */
function spitDrop(x, y, s, rot = 0, chomp = 0, mood = 'happy') {
  if (s <= 0) return;
  at(x, y, s, rot, () => {
    ctx.beginPath(); ctx.moveTo(0, -70); ctx.quadraticCurveTo(46, -10, 44, 18); ctx.arc(0, 18, 44, 0, Math.PI); ctx.quadraticCurveTo(-46, -10, 0, -70); fl(SPIT); st(7);
    ctx.beginPath(); ctx.ellipse(-16, -8, 8, 5, -0.5, 0, TAU); fl('rgba(255,255,255,0.85)');
    for (const ex of [-14, 14]) { ctx.beginPath(); ctx.arc(ex, 8, 6, 0, TAU); fl(INK); ctx.beginPath(); ctx.arc(ex - 2, 6, 2, 0, TAU); fl('#fff'); }
    if (mood === 'sad') { ctx.beginPath(); ctx.arc(0, 40, 10, 1.15 * Math.PI, 1.85 * Math.PI); st(4.5); return; }
    const o = 4 + 16 * chomp; ctx.beginPath(); ctx.roundRect(-16, 24, 32, o, 6); fl('#7A2A2E'); st(4.5);
    ctx.fillStyle = '#fff'; for (const tx of [-9, 0, 9]) { ctx.beginPath(); ctx.moveTo(tx - 4, 25); ctx.lineTo(tx + 4, 25); ctx.lineTo(tx, 25 + 5 + 2 * chomp); ctx.closePath(); ctx.fill(); }
  });
}
/** a cracker with holes; bites [[x, y, r]] in cracker space (centre 0,0, size 300); s scale */
function cracker(x, y, s, bites = [], crumbs = 0) {
  at(x, y, s, -0.08, () => {
    ctx.save(); ctx.beginPath(); ctx.rect(-260, -260, 520, 520); bites.forEach(([bx, by, r]) => { ctx.moveTo(bx + r, by); ctx.arc(bx, by, r, 0, TAU); }); ctx.clip('evenodd');
    ctx.beginPath(); ctx.roundRect(-150, -150, 300, 300, 26); fl('#EBC27C'); st(8);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.arc(-80 + i * 80, -80 + j * 80, 9, 0, TAU); fl('#C9944C'); }
    ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.roundRect(-150, -150, 300, 300, 26); ctx.clip(); bites.forEach(([bx, by, r]) => { ctx.beginPath(); ctx.arc(bx, by, r, 0, TAU); st(8); }); ctx.restore();
    for (let i = 0; i < crumbs; i++) { ctx.beginPath(); ctx.arc(-170 + rnd(i) * 340, 175 + rnd(i + 30) * 40, 5 + rnd(i + 7) * 6, 0, TAU); fl('#D9A05B'); }
  });
}
/** a lip balm tube with a face, lying sideways; cap off */
function balm(x, y, s, rot = 0) {
  at(x, y, s, rot, () => {
    K.rrect(-150, -48, 210, 96, 22, BALM, 7); K.rrect(60, -40, 40, 80, 8, '#FFFFFF', 7); K.rrect(100, -34, 46, 68, [6, 24, 24, 6], '#F7B3C2', 7);
    for (const ex of [-70, -30]) { ctx.beginPath(); ctx.arc(ex, -6, 7, 0, TAU); fl(INK); ctx.beginPath(); ctx.arc(ex - 2, -9, 2.5, 0, TAU); fl('#fff'); }
    ctx.beginPath(); ctx.arc(-50, 10, 11, 0.15 * Math.PI, 0.85 * Math.PI); st(4.5);
    ctx.beginPath(); ctx.ellipse(-88, 14, 9, 5, 0, 0, TAU); fl('#FFC9C2');
  });
}
function redX(x, y, k) { if (k <= 0) return; at(x, y, k, 0.1, () => { K.circ(0, 0, 62, P.red, 7); K.line([[-26, -26], [26, 26]], 14, '#fff'); K.line([[26, -26], [-26, 26]], 14, '#fff'); }); }
/** a red STOP sign (octagon) */
function stopSign(x, y, k, rot = 0.12) {
  if (k <= 0) return;
  at(x, y, k, rot, () => {
    ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = (i + 0.5) * TAU / 8; ctx.lineTo(Math.cos(a) * 130, Math.sin(a) * 130); } ctx.closePath(); fl(P.red); st(8);
    ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = (i + 0.5) * TAU / 8; ctx.lineTo(Math.cos(a) * 112, Math.sin(a) * 112); } ctx.closePath(); st(6, '#FFFFFF');
    K.label('STOP', 0, 8, 62, '#FFFFFF');
  });
}
/** a hand tally counter showing n */
function counter(x, y, s, n, click = 0) {
  if (s <= 0) return;
  at(x, y, s, -0.06, () => {
    K.rrect(70, -130 + 12 * click, 40, 50, 10, '#8A8F99', 6);
    K.rrect(-120, -90, 240, 180, 60, '#C9CDD6', 7); K.rrect(-82, -46, 164, 84, 14, '#FFFFFF', 6);
    K.label(String(n).padStart(2, '0'), 0, 12, 72, INK);
    K.circ(0, 120, 34, '#C9CDD6', 7); K.circ(0, 120, 16, '#E9EBF0', 5);
  });
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const pop = (lt, at, dur = 0.22) => (lt < at ? 0 : eob(seg(lt, at, at + dur)));
  const blink = (t, k = 0) => { const ph = (t + k * 1.3) % 3.1; return ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0; };

  // the frame-0 picture, also the loop's last picture: one huge face, eyes down on his lips, tongue swiping over cracked lips
  const opening = (lt, stopAt = 99, shock = 99) => {
    K.room('blue', 1500); K.windowPane(150, 300, 150, 190);
    const sh = lt > stopAt ? A.shake(lt, lt < stopAt + 0.3 ? 5 : 0) : [0, 0], licking = lt < stopAt + 0.15;
    A.closeup(440 + sh[0], 720 + sh[1], 300, { noEyes: true, noMouth: true, fx: () => {
      const s = lt > shock;
      A.brows(s ? -0.45 : 0.25, s ? -12 : 2); A.wide({ l: [0.15, s ? 0.1 : 0.75], r: [-0.15, s ? 0.1 : 0.75], k: s ? 1.18 : 1.05, pk: 0.85 });
      A.nose(0.8);
      lips({ dry: 0.7 + (s ? 0.3 * eo(seg(lt, shock, shock + 0.4)) : 0), wet: licking ? 0.5 : 0 });
      if (licking) lickTongue(Math.sin(lt * 9), 1); else lickTongue(0, 1 - eo(seg(lt, stopAt + 0.15, stopAt + 0.35)));
    } });
    stopSign(762, 345, 0.92 * pop(lt, stopAt));
  };

  // 1 · frame 0: the huge licking face; the STOP sign slams in on "STOP", the tongue darts back in
  { const sp = Wd('STOP', 0);
  add({ id: 'S01', at: 0, cam: [480, 760], zoom: 0.05, note: 'huge face licking cracked lips; STOP sign slams in on "STOP", tongue darts in, eyes pop', draw(lt) {
    opening(lt, sp - 0.04, sp + 0.1);
  } });
  cue(0.02, 'gulp', { gain: 0.35 }); cue(sp - 0.04, 'slam', { gain: 0.55 }); }

  // 1b · "lips drier": extreme close on the lips; cracks spread on "drier", flakes pop off
  { const s0 = Wd('lips', 0) - 0.12, dr = Wd('drier', 0) - s0;
  add({ id: 'S01b', at: s0, cam: [480, 800], zoom: 0.06, note: 'extreme close on the lips (eyes at top), cracks spread on "drier", flakes', draw(lt, d, t) {
    K.room('mint', 1500);
    A.closeup(440, 480, 480, { noEyes: true, noMouth: true, fx: () => {
      A.brows(-0.3, -8); A.wide({ l: [0, 0.8], r: [0, 0.8], k: 1.1, pk: 0.8 }); A.nose(0.9);
      lips({ dry: lerp(0.45, 1, eo(seg(lt, dr - 0.1, dr + 0.4))) });
    } });
  } });
  cue(s0, 'whoosh', { gain: 0.35 }); cue(Wd('drier', 0), 'zip', { gain: 0.45 }); }

  // 2 · "Okay, lick them once. Now blow.": hero close, cheeky; the tongue swipes once on "lick" (lips go shiny); on "blow" he
  //     puckers and blows cold puffs
  { const s0 = cut(1), lk = Wd('lick', 1) - s0, bl = Wd('blow', 1) - s0;
  add({ id: 'S02', at: s0, cam: [480, 780], zoom: 0.05, note: 'hero close; one tongue swipe on "lick", lips shiny; pucker and blow puffs on "blow"', draw(lt, d, t) {
    K.room('yellow', 1500);
    A.closeup(470, 700, 350, { noEyes: true, noMouth: true, fx: () => {
      const sw = seg(lt, lk, lk + 0.55), pk = eo(seg(lt, bl - 0.12, bl + 0.1)), wet = clamp((lt - lk - 0.2) * 3);
      A.brows(0.2, -4); A.wide({ l: [0.25, 0.2], r: [0.25, 0.2], k: 1.0, pk: 0.9 }); A.nose(0.8);
      if (pk > 0) A.cheeks(1 + 0.12 * pk);
      lips({ dry: 0.5, wet, pk });
      if (sw > 0 && sw < 1) lickTongue(lerp(-1, 1, eio(sw)), Math.sin(sw * Math.PI));
      if (lt > bl) blowPuffs(lt, clamp((lt - bl) * 4));
    } });
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('lick', 1), 'gulp', { gain: 0.35 }); cue(Wd('blow', 1), 'wind', { dur: 0.9, gain: 0.45 }); }

  // 3 · "Cold, right?": very close; frost grows over the lips on "Cold", the face shivers, COLD! tag
  { const s0 = cut(2), cd = Wd('Cold', 2) - s0, dy = Wd('drying', 2) - 0.1;
  add({ id: 'S03', at: s0, cam: [500, 760], zoom: 0.06, note: 'very close: frost grows over the lips on "Cold", shiver, COLD! tag', draw(lt, d, t) {
    K.room('blue', 1500);
    const f = eo(seg(lt, 0, cd + 0.3)), sh = A.shake(lt, 3 * f);
    A.closeup(480 + sh[0], 640 + sh[1], 380, { noEyes: true, noMouth: true, fx: () => {
      A.brows(0.35, -16); A.wide({ l: [0.1, 0.45], r: [-0.1, 0.45], k: 1.15, pk: 0.85 }); A.nose(0.85, '#B9DDF7');
      lips({ dry: 0.4, wet: 0.7, frost: f });
    } });
    K.sparkles(250, 1050, 1.0, seg(lt, cd, cd + 1.2)); K.sparkles(760, 1080, 0.9, seg(lt, cd + 0.2, cd + 1.4));
    const k = pop(lt, cd); if (k) A.tag('COLD!', 520, 1150, k * 0.95, FROST);
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('Cold', 2), 'sparkle', { dur: 1.0, gain: 0.4 }); cue(Wd('Cold', 2), 'pop', { gain: 0.45 });

  // 3b · "drying up": extreme close on the shiny lips; wisps lift the shine away
  add({ id: 'S03b', at: dy, cam: [480, 800], zoom: 0.06, note: 'extreme close lips; vapor wisps rise off them, the wet shine shrinks', draw(lt, d, t) {
    K.room('mint', 1500);
    A.closeup(440, 480, 480, { noEyes: true, noMouth: true, fx: () => {
      A.brows(0.2, -6); A.wide({ l: [0, 0.8], r: [0, 0.8], k: 1.1, pk: 0.8 }); A.nose(0.9);
      lips({ dry: 0.4, wet: 1 - eo(seg(lt, 0.1, 1.2)) });
      wisps(t, eo(seg(lt, 0, 0.3)));
    } });
  } });
  cue(dy, 'whoosh', { gain: 0.3 }); cue(dy + 0.1, 'hiss', { dur: 1.0, gain: 0.25 }); }

  // 4 · "And it pulls water out of your lips.": the wisps tug blue drops OUT of the lips; the lips shrink and crack
  { const s0 = cut(3), wa = Wd('water', 3) - s0, lp = Wd('lips', 3) - s0;
  add({ id: 'S04', at: s0, cam: [480, 800], zoom: 0.07, note: 'wisps pull water drops up out of the lips from "water"; lips shrink, cracks open on "lips"', draw(lt, d, t) {
    K.room('blue', 1500);
    A.closeup(440, 480, 480, { noEyes: true, noMouth: true, fx: () => {
      const c = eo(seg(lt, lp - 0.1, lp + 0.4));
      A.brows(-0.35, -10); A.wide({ l: [0, 0.85], r: [0, 0.85], k: 1.15, pk: 0.8 }); A.nose(0.9);
      lips({ dry: 0.3 + 0.7 * c, shrink: c });
      wisps(t, 0.9, clamp((lt - wa + 0.2) * 3));
    } });
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('water', 3), 'bubbles', { dur: 1.0, gain: 0.3 }); cue(Wd('lips', 3), 'zip', { gain: 0.45 }); }

  // 5 · "Worse,": hero shocked face, hands on cheeks; "spit is made to break down food": chomping spit drops eat a cracker
  { const s0 = cut(4), sp = Wd('spit', 4) - 0.1, fd = Wd('food', 4) - sp;
  add({ id: 'S05', at: s0, cam: [500, 800], zoom: 0.05, note: 'hero shocked, hands on cheeks, on "Worse"', draw(lt, d, t) {
    K.room('yellow', 1500);
    A.closeup(470, 780, 290, { pose: 'shocked', mood: 'shock', look: [0, 0.2] });
  } });
  add({ id: 'S05b', at: sp, cam: [480, 800], zoom: 0.06, note: 'kitchen: three chomping spit drops eat a cracker; bites grow, crumbs fall; half gone by "food"', draw(lt, d, t) {
    K.room('yellow', 1500); K.counter(-100, 1180, 1050, 1500); K.plate(480, 1060, 2.6);
    const b = clamp(lt / (fd + 0.3)), ch = (k) => 0.5 + 0.5 * Math.sin(t * 22 + k);
    const bites = [[-150, -60, 70 * clamp(b * 2)], [150, 40, 80 * clamp(b * 1.6)], [-20, 150, 70 * clamp(b * 1.3 - 0.2)]].filter((q) => q[2] > 2);
    cracker(480, 820, 1.45, bites, Math.round(b * 14));
    spitDrop(210, 700, 1.6, 0.35, ch(0)); spitDrop(780, 860, 1.6, -0.35, ch(2)); spitDrop(470, 1130, 1.3, 0, ch(4));
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('Worse', 4), 'boing', { gain: 0.35 }); cue(sp, 'whoosh', { gain: 0.35 });
  for (let i = 0; i < 6; i++) cue(sp + 0.25 + i * 0.32, 'tock', { gain: 0.3 }); }

  // 6 · "So it nibbles at your lips too.": back on the lips; the same spit drops chomp chunks out of the lip edge; his eyes look
  //     down in horror
  { const s0 = cut(5), nb = Wd('nibbles', 5) - s0;
  add({ id: 'S06', at: s0, cam: [480, 800], zoom: 0.06, note: 'close face; spit drops nibble bites out of the lower lip from "nibbles"; eyes down, horrified', draw(lt, d, t) {
    K.room('mint', 1500);
    const ch = (k) => 0.5 + 0.5 * Math.sin(t * 22 + k), b = clamp((lt - nb) / 1.2);
    A.closeup(440, 470, 480, { noEyes: true, noMouth: true, fx: () => {
      A.brows(-0.45, -6); A.wide({ l: [0.05, 0.9], r: [-0.05, 0.9], k: 1.12, pk: 0.8 }); A.nose(0.9);
      const bites = [[MX - 38, MY + 46, 22 * clamp(b * 2)], [MX + 26, MY + 48, 20 * clamp(b * 1.6 - 0.2)], [MX + 70, MY + 18, 16 * clamp(b * 1.4 - 0.4)]].filter((q) => q[2] > 1);
      lips({ dry: 0.6, bites });
      spitDrop(MX - 40, MY + 42, 0.5, 0.15, ch(0)); spitDrop(MX + 28, MY + 46, 0.5, -0.15, ch(2)); spitDrop(MX + 82, MY + 14, 0.44, -0.9, ch(4));
    } });
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); for (let i = 0; i < 5; i++) cue(Wd('nibbles', 5) + i * 0.3, 'tock', { gain: 0.3 }); }

  // 7 · "Lip balm helps. Spit doesn't.": a smiling lip balm tube swipes across smooth new lips (sparkles); a sad spit drop
  //     gets a red X on "doesn't"
  { const s0 = cut(6), bm = Wd('balm', 6) - s0, sp = Wd('Spit', 6) - s0, dn = Wd("doesn't", 6) - s0;
  add({ id: 'S07', at: s0, cam: [500, 800], zoom: 0.05, note: 'lip balm tube swipes the lips on "balm", lips smooth + sparkles; sad spit drop + red X on "doesn\'t"', draw(lt, d, t) {
    K.room('yellow', 1500);
    const sw = eio(seg(lt, bm - 0.2, bm + 0.5)), smooth = clamp((lt - bm) * 2);
    A.closeup(470, 640, 330, { noEyes: true, noMouth: true, fx: () => {
      A.brows(0.25, -6); A.wide({ l: [0.3, 0.4], r: [0.3, 0.4], k: 1.05, pk: 0.85 }); A.nose(0.8);
      lips({ dry: 0.7 * (1 - smooth), wet: 0.6 * smooth });
    } });
    if (lt < sp - 0.1) balm(lerp(120, 900, sw), 846 + 14 * Math.sin(sw * Math.PI), 1.35, -0.05);
    K.sparkles(500, 846, 1.3, seg(lt, bm + 0.2, bm + 1.3));
    const k = pop(lt, sp - 0.05); if (k) { spitDrop(790, 1110, 1.45 * k, 0, 0, 'sad'); redX(800, 950, pop(lt, dn) * 1.05); }
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('balm', 6), 'slide', { dur: 0.6, gain: 0.35 }); cue(Wd('balm', 6) + 0.3, 'sparkle', { dur: 1.0, gain: 0.3 });
  cue(Wd('Spit', 6), 'plop', { gain: 0.4 }); cue(Wd("doesn't", 6), 'thud', { gain: 0.45 }); }

  // 8 · "Be honest. How many times did you just lick them?": hero squints at you (sus); a tally counter clicks up from "times"
  { const s0 = cut(7), tm = Wd('times', 7) - s0;
  add({ id: 'S08', at: s0, cam: [500, 800], zoom: 0.05, note: 'hero sus at camera; tally counter clicks up from "times"', draw(lt, d, t) {
    K.room('blue', 1500);
    A.closeup(320, 700, 265, { mood: 'sus', look: [-0.15, 0.1], blink: blink(t, 3), tilt: -0.08, noMouth: true, fx: () => { lips({ dry: 0.5 }); } });
    const n = lt < tm ? 0 : Math.min(9, 1 + Math.floor((lt - tm) / 0.28)), cl = lt > tm ? ((lt - tm) % 0.28) < 0.1 ? 1 : 0 : 0;
    counter(700, 1080, 1.4 * pop(lt, 0.1), n, cl);
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); for (let i = 0; i < 6; i++) cue(Wd('times', 7) + i * 0.28, 'tock', { gain: 0.3 }); }

  // 9 · "Dry lips just beg you to lick again.": very close cracked lips; the tongue sneaks out on "beg"; on "lick again" back to
  //     the frame-0 face (loop)
  { const s0 = cut(8), bg = Wd('beg', 8) - s0, lk = Wd('lick', 8) - 0.12;
  add({ id: 'S09', at: s0, cam: [480, 800], zoom: 0.05, note: 'extreme close cracked lips, tongue tip sneaks out on "beg"', draw(lt, d, t) {
    K.room('mint', 1500);
    A.closeup(440, 480, 480, { noEyes: true, noMouth: true, fx: () => {
      A.brows(0.3, -2); A.wide({ l: [0.4, 0.8], r: [0.4, 0.8], k: 1.05, pk: 0.9 }); A.nose(0.9);
      lips({ dry: 0.95 });
      lickTongue(0.2 * Math.sin(lt * 5), 0.55 * eo(seg(lt, bg - 0.1, bg + 0.4)));
    } });
  } });
  add({ id: 'S10', at: lk, cam: [480, 760], zoom: 0.05, note: 'loop: the frame-0 licking face again on "lick again"', draw(lt) { opening(lt); } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('beg', 8), 'boing', { gain: 0.25 }); cue(lk, 'whoosh', { gain: 0.3 }); cue(lk + 0.1, 'gulp', { gain: 0.3 }); }

  return { shots: S, cues: CUES };
}
