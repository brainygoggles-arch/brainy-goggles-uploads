// CAN'T WIGGLE YOUR EARS? THEY STILL TRY. Most people can't wiggle their ears on purpose, but the muscles around the ear
// nearest a sound you notice still make tiny involuntary movements toward it (Strauss et al., eLife 2020; digest "Perk up
// your ears"): dogs, cats, monkeys perk their ears toward sounds; humans lost it. Our ancestors lost ear-turning about
// 25 million years ago (Schröer, Saarland, Frontiers in Neuroscience 2025; NPR). The harder it is to hear, the more the
// top (superior auricular) muscle works (same 2025 study, electrodes on 20 people). The movements are tiny: "probably no
// perceivable benefit". Some people can still wiggle their ears (eLife digest; NPR "party trick").
// Opening style "object" (try-in-3s): frame 0 = one giant ear with a face, straining to wiggle. Loop: the last shot returns to it.
import { ctx, clamp, lerp, seg, eo, eio, eob, L, Le, Wd, TAU } from './core/lib.js';
import * as K from './core/kit.js';
import * as A from './core/acts.js';
const { P } = K, INK = '#141414';
const SKIN = '#FFFFFF', HOLE = '#F4C9C9', MUSC = '#F08A8A', MUSC_HOT = '#E8433A', GLOW = '#FFE45C', DOG = '#F2C27B', FUR = '#A9825F';
const st = (w = K.LW, c = INK) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
const fl = (c) => { ctx.fillStyle = c; ctx.fill(); };
const at = (x, y, s, r, f) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s); f(); ctx.restore(); };

/** dot eyes (+ optional mouth) for props. mood: happy | sad | wow | sus | strain */
function eyes(x, y, s, mood = 'happy', look = [0, 0], mouth = true) {
  at(x, y, s, 0, () => {
    for (const ex of [-17, 17]) {
      if (mood === 'strain') { const d = ex < 0 ? 1 : -1; ctx.beginPath(); ctx.moveTo(ex - 9 * d, -8); ctx.lineTo(ex + 7 * d, 0); ctx.lineTo(ex - 9 * d, 8); st(5); continue; }
      ctx.beginPath(); ctx.arc(ex + look[0] * 5, look[1] * 4, mood === 'wow' ? 8.5 : 6.5, 0, TAU); fl(INK);
      ctx.beginPath(); ctx.arc(ex - 2 + look[0] * 5, -2.5 + look[1] * 4, 2.4, 0, TAU); fl('#fff');
      if (mood === 'sus') { ctx.beginPath(); ctx.moveTo(ex - 11, -11); ctx.lineTo(ex + 11, -9 + (ex < 0 ? -3 : 3)); st(4.5); }
    }
    if (mouth) {
      ctx.beginPath();
      if (mood === 'sad') ctx.arc(0, 26, 10, 1.15 * Math.PI, 1.85 * Math.PI);
      else if (mood === 'wow') ctx.ellipse(0, 20, 7, 9, 0, 0, TAU);
      else if (mood === 'strain') { ctx.moveTo(-12, 18); ctx.lineTo(12, 18); }
      else if (mood === 'sus') { ctx.moveTo(-10, 16); ctx.quadraticCurveTo(4, 24, 13, 12); }
      else ctx.arc(0, 12, 10, 0.15 * Math.PI, 0.85 * Math.PI);
      st(4.5);
    }
    ctx.globalAlpha = 0.55; for (const bx of [-30, 30]) { ctx.beginPath(); ctx.ellipse(bx, 14, 7, 4, 0, 0, TAU); fl('#FF9FA8'); } ctx.globalAlpha = 1;
  });
}
/** one ear muscle band from a to b; k 0..1 = how hard it works (glow) */
function band(a, b, w, k = 0) {
  if (k > 0.02) { ctx.save(); ctx.globalAlpha *= Math.min(1, k); ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); st(w + 34, GLOW); ctx.restore(); }
  ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); st(w + 2 * K.LW, INK);
  ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); st(w, k > 0.5 ? MUSC_HOT : MUSC);
  const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy), nx = -dy / n, ny = dx / n;
  for (const o of [-w * 0.22, w * 0.22]) { ctx.beginPath(); ctx.moveTo(a[0] + nx * o + dx * 0.15, a[1] + ny * o + dy * 0.15); ctx.lineTo(b[0] + nx * o - dx * 0.15, b[1] + ny * o - dy * 0.15); st(3, 'rgba(120,30,30,0.45)'); }
}
/** a side-view ear, attached at (x, y) on its head side. side 1 = sticks out to the right, -1 mirrored.
 *  o.tw = twitch angle (rad), o.musc = {top, front, back, show} 0..1 (bands drawn behind), o.face = mood, o.look */
function ear(x, y, s, side = 1, o = {}) {
  if (s <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(side * s, s);
  const m = o.musc;
  if (m && (m.show ?? 1) > 0.01) {
    ctx.save(); ctx.globalAlpha = m.show ?? 1;
    if (m.top !== undefined) band([45, -120], [70, -300], 46, m.top);
    if (m.front !== undefined) band([-5, -30], [-190, -60], 40, m.front);
    if (m.back !== undefined) band([110, 0], [290, 20], 46, m.back);
    ctx.restore();
  }
  ctx.rotate(o.tw || 0);
  ctx.beginPath(); ctx.moveTo(-10, -120);
  ctx.bezierCurveTo(60, -175, 145, -110, 122, -20);
  ctx.bezierCurveTo(108, 50, 62, 70, 56, 112);
  ctx.bezierCurveTo(50, 165, -12, 168, -22, 118);
  ctx.bezierCurveTo(-32, 60, -36, -60, -10, -120); ctx.closePath();
  fl(o.fill || SKIN); st(o.lw || 8 / s);
  ctx.beginPath(); ctx.moveTo(12, -82); ctx.bezierCurveTo(72, -112, 98, -50, 78, 0); ctx.bezierCurveTo(64, 40, 34, 42, 28, 74); st((o.lw || 8 / s) * 0.8);
  ctx.beginPath(); ctx.ellipse(22, 18, 17, 20, 0, 0, TAU); fl(HOLE); st((o.lw || 8 / s) * 0.6);
  if (o.face) { ctx.scale(side, 1); eyes(side * 66, -38, 1.0, o.face, o.look || [0, 0], true); }
  ctx.restore();
}
/** the hero's head only (no body): head centre (cx, cy), radius r. o.ears = {twL, twR, muscL, muscR, sc} adds ears */
function head(cx, cy, r, o) {
  ctx.save(); ctx.beginPath(); ctx.rect(-400, -400, 1880, cy + r * 1.08 + 400); ctx.clip();
  const e = o.ears || {};
  A.closeup(cx, cy, r, { ...o, fx: () => {
    const sc = e.sc || 0.42;
    ear(386 - 146, 236, sc, -1, { tw: e.twL || 0, musc: e.muscL, lw: 9 / sc });
    ear(386 + 146, 236, sc, 1, { tw: e.twR || 0, musc: e.muscR, lw: 9 / sc });
  } });
  ctx.restore();
}
/** screen point of a head-space point for head(cx, cy, r) */
const hp = (cx, cy, r, x, y) => [cx + (x - 386) * r / 155, cy + (y - 221) * r / 155];
/** a cute phone, ringing (rr 0..1) */
function phone(x, y, s, rr = 0, t = 0) {
  if (s <= 0.01) return;
  at(x + Math.sin(t * 60) * 8 * rr, y, s, Math.sin(t * 45) * 0.08 * rr, () => {
    K.rrect(-70, -130, 140, 260, 26, '#5B8DEF'); K.rrect(-54, -104, 108, 180, 12, '#DFF3FB', 4);
    eyes(0, -20, 0.85, rr > 0 ? 'wow' : 'happy');
  });
  if (rr > 0) for (const k of [1, 2]) { ctx.save(); ctx.globalAlpha = 0.9 * rr; ctx.beginPath(); ctx.arc(x, y, 120 * s + 45 * k, -0.5, 0.5); st(7); ctx.beginPath(); ctx.arc(x, y, 120 * s + 45 * k, Math.PI - 0.5, Math.PI + 0.5); st(7); ctx.restore(); }
}
/** twitch marks: little curved lines beside a point (dir -1 left / 1 right) */
function twitchMarks(x, y, dir, p) {
  if (p <= 0.02) return;
  ctx.save(); ctx.globalAlpha = p;
  for (const k of [0, 1, 2]) { ctx.beginPath(); ctx.arc(x - dir * 60, y, 60 + k * 28, dir > 0 ? -0.55 : Math.PI - 0.55, dir > 0 ? 0.55 : Math.PI + 0.55); st(7); }
  ctx.restore();
}
/** a dog head with two big ears; a = ear lift 0..1 */
function dog(x, y, s, a = 0, mood = 'happy', look = [0, 0]) {
  at(x, y, s, 0, () => {
    for (const sd of [-1, 1]) {
      ctx.save(); ctx.translate(sd * 80, -70); ctx.rotate(sd * lerp(1.9, 0.25, a));
      ctx.beginPath(); ctx.ellipse(0, -80, 46, 95, 0, 0, TAU); fl('#C98A4C'); st(K.LW); ctx.restore();
    }
    K.circ(0, 0, 130, DOG);
    K.ell(0, 62, 70, 50, '#FBE3C2');
    ctx.beginPath(); ctx.ellipse(0, 34, 22, 15, 0, 0, TAU); fl(INK);
    eyes(0, -30, 1.4, mood, look, false);
    ctx.beginPath(); ctx.moveTo(-16, 70); ctx.quadraticCurveTo(0, 84, 16, 70); st(5);
  });
}
/** our long-ago animal family: a little furry critter with big round ears that turn (turn -1..1); earK = ear size */
function critter(x, y, s, turn = 0, mood = 'happy', look = [0, 0], earK = 1) {
  at(x, y, s, 0, () => {
    ctx.beginPath(); ctx.moveTo(90, 130); ctx.bezierCurveTo(230, 150, 230, 0, 160, -10); st(18, INK); ctx.beginPath(); ctx.moveTo(90, 130); ctx.bezierCurveTo(230, 150, 230, 0, 160, -10); st(8, FUR);
    K.ell(0, 120, 110, 90, FUR);
    for (const sd of [-1, 1]) {
      const ex = sd * 112 + turn * 22, rx = 48 * earK * (1 - 0.55 * Math.max(0, -sd * turn)), ry = 56 * earK;
      K.ell(ex, -10, Math.max(6, rx), ry, FUR); K.ell(ex, -10, Math.max(3, rx * 0.55), ry * 0.6, HOLE, 0);
    }
    K.circ(0, 0, 110, FUR);
    K.ell(0, 14, 78, 74, '#EBCFAE', 0); K.ell(-30, -18, 34, 30, '#EBCFAE', 0); K.ell(30, -18, 34, 30, '#EBCFAE', 0);
    eyes(turn * 14, -6, 1.35, mood, look);
  });
}
/** an old picture frame with a sepia inside */
function frame(x, y, w, h, f) {
  K.rrect(x - w / 2 - 26, y - h / 2 - 26, w + 52, h + 52, 18, P.wood);
  ctx.save(); ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 8); ctx.fillStyle = '#F6E7C8'; ctx.fill(); ctx.clip(); f(); ctx.restore();
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 8); st(K.LW);
}
/** a wall outlet with a plug in it and a cable from (fx, fy); glowU 0..1 = a spark along the cable */
function plugged(ox, oy, fx, fy, glowU = -1) {
  K.outlet(ox, oy, 1.25);
  const path = () => { ctx.beginPath(); ctx.moveTo(fx, fy); ctx.bezierCurveTo(fx + 120, fy + 180, ox - 200, oy + 160, ox - 60, oy); };
  path(); st(22, INK); path(); st(11, '#FFC83D');
  K.rrect(ox - 75, oy - 30, 50, 60, 10, '#3A3A44');
  if (glowU >= 0 && glowU <= 1) {
    const u = glowU, b = (p0, p1, p2, p3) => (1 - u) ** 3 * p0 + 3 * (1 - u) ** 2 * u * p1 + 3 * (1 - u) * u * u * p2 + u ** 3 * p3;
    K.circ(b(fx, fx + 120, ox - 200, ox - 60), b(fy, fy + 180, oy + 160, oy), 18, GLOW);
  }
}
/** a monitor with a line trace; spike 0..1 */
function monitor(x, y, s, spike, t) {
  at(x, y, s, 0, () => {
    K.rrect(-40, 110, 80, 50, 6, '#3A3A44');
    K.rrect(-170, -120, 340, 240, 22, '#3A3A44'); K.rrect(-150, -100, 300, 200, 12, '#123B2E', 0);
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) { const xx = -140 + i * 280 / 60, mid = Math.abs(i - 38) < 6 ? spike * (i % 2 ? -70 : 60) : 0; const yy = Math.sin(i * 1.7 + t * 9) * 5 + mid; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
    st(7, '#5CFF9D');
  });
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const pop = (lt, at, dur = 0.22) => (lt < at ? 0 : eob(seg(lt, at, at + dur)));
  const blink = (t, k = 0) => { const ph = (t + k * 1.3) % 3.1; return ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0; };
  const jig = (t, a, f = 38) => Math.sin(t * f) * a;

  // frame-0 picture (also the loop's last): one giant ear with a face, straining to wiggle (jiggle + strain lines)
  const pic0 = (lt, t, mood, strain, musc, tw = 0, q = 0) => {
    K.room('mint', 1700);
    K.burst(540, 760, 2.4, 1);
    const s = 3.2, ex = 540 - 50 * s, ey = 730;
    ear(ex + jig(t, 6 * strain), ey, s, 1, { face: mood, look: [0.3, -0.2], musc, tw: tw + jig(t, 0.02 * strain, 44) });
    if (strain > 0.05) { ctx.save(); ctx.globalAlpha = strain; for (const sd of [-1, 1]) { K.line([[540 + sd * 300, 380], [540 + sd * 350, 340]], 8); K.line([[540 + sd * 330, 450], [540 + sd * 395, 435]], 8); } ctx.restore(); }
    if (q > 0) K.mark('?', 790, 380, 0.9 * q);
  };

  // S01 "Wiggle your ears! Can't? They still TRY." frame 0: the giant ear strains (moves at once); sad "?" on "Can't";
  // its three muscles light up and it twitches on "TRY"
  { const tC = Wd("Can't", 0), tT = Wd('TRY', 0);
    add({ id: 'S01', at: 0, cam: [540, 760], zoom: 0.05, note: 'frame 0: giant ear with a face straining; ? + sad on "Can\'t"; muscles glow + twitch on "TRY"',
      draw(lt, d, t) {
        const on = lt >= tT - 0.05, glow = on ? 0.6 + 0.4 * Math.sin((lt - tT) * 14) : 0;
        const strain = lt < tC ? 1 : 0;
        const mood = lt < tC ? 'strain' : lt < tT ? 'sad' : 'wow';
        pic0(lt, t, mood, strain, on ? { top: glow, front: glow, back: glow, show: eo(seg(lt, tT - 0.05, tT + 0.2)) } : null,
          on ? -0.05 * Math.sin((lt - tT) * 30) * (1 - seg(lt, tT + 0.4, tT + 0.7)) : 0, lt >= tC && lt < tT ? pop(lt, tC) : 0);
        if (on) K.pill('STILL TRYING', 540, 1180, pop(lt, tT + 0.05), P.red);
      } });
    cue(0.02, 'boing', { gain: 0.55 }); cue(tC, 'pop', { gain: 0.45 }); cue(tT, 'zip', { gain: 0.5 }); }

  // S02 "Hear a sound on your left?" hero head close; a phone rings on the left on "sound"; his left ear twitches toward it
  { const s = cut(1), tS = Wd('sound', 1) - s, tL = Wd('left', 1) - s;
    add({ id: 'S02', at: s, cam: [540, 700], zoom: 0.05, note: 'hero head close; phone rings at left on "sound"; ear twitches + marks on "left"',
      draw(lt, d, t) {
        K.room('blue', 1700); K.windowPane(800, 230, 200, 230);
        const ring = lt > tS ? 1 : 0, tw = lt > tL ? -0.2 * eob(seg(lt, tL, tL + 0.2)) * (0.8 + 0.2 * Math.sin(lt * 30)) : 0;
        const cx = 570, cy = 640, r = 230;
        head(cx, cy, r, { mood: lt > tL ? 'shock' : 'calm', look: lt > tS ? [-1, 0] : [0, 0.2], blink: blink(t, 1), ears: { twL: tw } });
        phone(200, 560, 0.9, ring, t);
        const [ex, ey] = hp(cx, cy, r, 386 - 200, 236);
        twitchMarks(ex, ey, -1, lt > tL ? pop(lt, tL) : 0);
      } });
    cue(s, 'whoosh', { gain: 0.45 }); cue(Wd('sound', 1), 'alarm', { gain: 0.3, dur: 0.6 }); cue(Wd('left', 1), 'boing', { gain: 0.5 }); }

  // S03 "Tiny muscles by your left ear twitch toward it." the ear huge, muscles appear on "muscles"; the back one glows and
  // the ear twitches toward the phone on "twitch"
  { const s = cut(2), tM = Wd('muscles', 2) - s, tW = Wd('twitch', 2) - s;
    add({ id: 'S03', at: s, cam: [540, 760], zoom: 0.06, note: 'close on the left ear; three muscles pop in on "muscles"; one glows, ear twitches left on "twitch"',
      draw(lt, d, t) {
        K.room('blue', 1700);
        K.circ(1260, 780, 480, SKIN);   // the side of his head (off to the right)
        const k = lt > tW ? 0.7 + 0.3 * Math.sin((lt - tW) * 16) : 0;
        const tw = lt > tW ? -0.1 * Math.abs(Math.sin((lt - tW) * 9)) : 0;
        ear(800, 800, 2.0, -1, { musc: { top: 0.1, front: 0, back: k, show: eo(seg(lt, tM - 0.1, tM + 0.25)) }, tw, face: lt > tW ? 'wow' : 'happy', look: [-1, 0] });
        phone(190, 400, 0.6, 1, t);
        twitchMarks(420, 760, -1, lt > tW ? 0.9 : 0);
        if (lt > tM) K.pill('TINY MUSCLES', 540, 1200, pop(lt, tM + 0.05), P.ink);
      } });
    cue(s, 'whoosh', { gain: 0.45 }); cue(Wd('muscles', 2), 'pop', { gain: 0.45 }); cue(Wd('twitch', 2), 'boing', { gain: 0.5 }); }

  // S04 "Like a dog. Just way too tiny to see." a dog's ears shoot up on "dog"; on "tiny" a magnifier on the hero's ear
  { const s = cut(3), tD = Wd('dog', 3) - s, tT = Wd('tiny', 3) - s;
    add({ id: 'S04', at: s, cam: [540, 720], zoom: 0.05, note: 'dog ears swing up on "dog" (BIG); hero head right, magnifier on his ear on "tiny": TINY pill',
      draw(lt, d, t) {
        K.room('yellow', 1700);
        dog(320, 600, 1.05, eob(seg(lt, tD - 0.1, tD + 0.25)), 'happy', [-0.8, -0.3]);
        if (lt > tD && lt < tT - 0.1) K.pill('BIG', 320, 260, pop(lt, tD + 0.05), P.ink);
        const cx = 640, cy = 900, r = 165, tw = lt > tT ? -0.04 * Math.sin(lt * 30) : 0;
        head(cx, cy, r, { mood: lt > tT ? 'sus' : 'smile', look: [-0.7, -0.2], blink: blink(t, 2), ears: { twL: tw } });
        const mp = pop(lt, tT - 0.15, 0.25);
        if (mp > 0) {
          const [ex, ey] = hp(cx, cy, r, 386 - 175, 236);
          ctx.save(); ctx.translate(ex, ey); ctx.scale(mp, mp);
          ctx.beginPath(); ctx.moveTo(-60, 60); ctx.lineTo(-150, 150); st(30, INK); ctx.beginPath(); ctx.moveTo(-60, 60); ctx.lineTo(-150, 150); st(18, P.wood);
          ctx.beginPath(); ctx.arc(0, 0, 90, 0, TAU); ctx.fillStyle = 'rgba(223,243,251,0.35)'; ctx.fill(); st(14, INK);
          ctx.restore();
          K.pill('TINY', 540, 300, pop(lt, tT + 0.05), P.red);
        }
      } });
    cue(s, 'whoosh', { gain: 0.45 }); cue(Wd('dog', 3), 'boing', { gain: 0.55 }); cue(Wd('tiny', 3), 'pop', { gain: 0.4 }); }

  // S05 "Long ago, our animal family turned their ears to listen." an old picture of a furry critter; its ears turn on "turned"
  { const s = cut(4), tL = Wd('Long', 4) - s, tT = Wd('turned', 4) - s, tLi = Wd('listen', 4) - s;
    add({ id: 'S05', at: s, cam: [540, 700], zoom: 0.06, note: 'old picture frame: furry critter; LONG AGO tag; ears swivel on "turned"; ! on "listen"',
      draw(lt, d, t) {
        K.room('yellow', 1700);
        const turn = lt > tT ? Math.sin((lt - tT) * 5) : 0;
        frame(540, 760, 620, 680, () => { critter(540, 760, 1.5, turn, lt > tLi ? 'wow' : 'happy', [turn, -0.2]); });
        A.tag('LONG AGO', 540, 300, pop(lt, Math.max(0.05, tL), 0.25), '#FFD43B');
        if (lt > tLi) K.mark('!', 770, 520, 0.7 * pop(lt, tLi));
      } });
    cue(s, 'whoosh', { gain: 0.45 }); cue(Wd('turned', 4), 'slide', { gain: 0.4, dur: 0.6 }); cue(Wd('listen', 4), 'pop', { gain: 0.4 }); }

  // S06 "We lost that about twenty-five million years ago." critter ears shrink; counter to 25,000,000 YEARS; hero shrugs
  { const s = cut(5), tLo = Wd('lost', 5) - s, tN = Wd('twenty-five', 5) - s, tY = Wd('years', 5) - s;
    add({ id: 'S06', at: s, cam: [540, 760], zoom: 0.05, note: 'critter ears shrink on "lost"; counter runs to 25,000,000 on "twenty-five"..."years"; hero shrug',
      draw(lt, d, t) {
        K.room('mint', 1700);
        const shrink = 1 - 0.7 * eio(seg(lt, tLo - 0.05, tLo + 0.5));
        critter(260, 520, 0.9, 0, lt > tLo ? 'sad' : 'happy', [0, -0.3], shrink);
        ctx.save(); ctx.beginPath(); ctx.rect(-400, -400, 1880, 1700); ctx.clip();
        A.closeup(670, 730, 140, { pose: 'shrug', mood: 'sad', blink: blink(t, 3) });
        ctx.restore();
        const u = eo(seg(lt, tN - 0.05, tY + 0.1)), n = Math.round(25e6 * u);
        if (lt > tN - 0.1) K.pill(n.toLocaleString('en-US') + ' YEARS', 540, 300, pop(lt, tN - 0.1), P.ink);
      } });
    cue(s, 'whoosh', { gain: 0.45 }); cue(Wd('lost', 5), 'slide', { gain: 0.35, dur: 0.4 }); cue(Wd('twenty-five', 5), 'tock', { gain: 0.4 }); cue(Wd('years', 5), 'bell', { gain: 0.35 }); }

  // S07 "But the wires are still plugged in." hero head; a cable from his ear plugs into a wall outlet; a spark runs
  { const s = cut(6), tW = Wd('wires', 6) - s, tP = Wd('plugged', 6) - s;
    add({ id: 'S07', at: s, cam: [540, 720], zoom: 0.05, note: 'hero head (sly); cable from his right-side ear to an outlet on "wires"; spark + sparkles on "plugged"',
      draw(lt, d, t) {
        K.room('blue', 1700);
        const cx = 440, cy = 640, r = 230;
        const [ex, ey] = hp(cx, cy, r, 386 + 205, 180);
        const cp = eo(seg(lt, tW - 0.15, tW + 0.3));
        if (cp > 0) plugged(lerp(ex + 60, 820, cp), lerp(ey, 1020, cp), ex, ey, lt > tP ? ((lt - tP) * 1.6) % 1 : -1);
        head(cx, cy, r, { mood: lt > tP ? 'smile' : 'sus', look: [0.8, 0.4], blink: blink(t, 4), ears: { twR: lt > tP ? 0.06 * Math.sin(lt * 26) : 0, muscR: { top: lt > tP ? 0.8 : 0, show: cp } } });
        K.sparkles(820, 1020, 1.1, seg(lt, tP - 0.05, tP + 0.7));
        if (lt > tP) K.pill('STILL ON', 640, 300, pop(lt, tP + 0.05), P.green);
      } });
    cue(s, 'whoosh', { gain: 0.45 }); cue(Wd('wires', 6), 'zip', { gain: 0.4 }); cue(Wd('plugged', 6), 'pop', { gain: 0.5 }); }

  // S08 "Listen hard, and the top muscle works harder." a tiny speaker whispers far away; hero strains; his top ear muscle
  // glows hotter, a meter fills on "harder"
  { const s = cut(7), tTop = Wd('top', 7) - s, tH = Wd('harder', 7) - s;
    add({ id: 'S08', at: s, cam: [540, 720], zoom: 0.05, note: 'hero strains (think), tiny whispering speaker far right; top muscle appears on "top", glows hot + meter full on "harder"',
      draw(lt, d, t) {
        K.room('mint', 1700);
        const cx = 450, cy = 720, r = 230, hot = lt > tH ? 1 : lt > tTop ? 0.45 : 0;
        head(cx, cy, r, { mood: 'think', look: [1, -0.3], blink: 0, tilt: 0.12 * eio(seg(lt, 0, 0.4)), ears: { muscR: { top: hot * (0.8 + 0.2 * Math.sin(lt * 18)), show: eo(seg(lt, tTop - 0.15, tTop + 0.15)) }, twR: lt > tH ? 0.05 * Math.sin(lt * 28) : 0 } });
        K.rrect(770, 430, 90, 120, 16, '#7EC8F2'); for (const yy of [465, 490, 515]) K.line([[790, yy], [840, yy]], 4);
        for (const k of [1, 2]) { ctx.save(); ctx.globalAlpha = 0.35 + 0.3 * Math.sin(lt * 8 + k); ctx.beginPath(); ctx.arc(770, 490, 30 + 26 * k, Math.PI - 0.5, Math.PI + 0.5); st(5); ctx.restore(); }
        const lvl = lt < tTop ? 0.2 : lt < tH ? 0.55 : lerp(0.55, 1, eob(seg(lt, tH, tH + 0.3)));
        K.rrect(785, 640, 70, 380, 20, P.white); K.rrect(797, 652 + 356 * (1 - lvl), 46, 356 * lvl, 14, lvl > 0.9 ? P.red : '#FFC83D', 0);
        if (lt > tH) K.pill('HARDER', 450, 1190, pop(lt, tH + 0.05), P.red);
      } });
    cue(s, 'whoosh', { gain: 0.45 }); cue(Wd('top', 7), 'pop', { gain: 0.4 }); cue(Wd('harder', 7), 'zip', { gain: 0.45 }); }

  // S09 "Scientists caught it with sensors by the ear." sensor stickers by his ear, wired to a monitor; spike on "caught"
  { const s = cut(8), tC = Wd('caught', 8) - s;
    add({ id: 'S09', at: s, cam: [540, 720], zoom: 0.05, note: 'hero head with sensor stickers by the ear; monitor line spikes on "caught": GOTCHA',
      draw(lt, d, t) {
        K.room('blue', 1700);
        const cx = 400, cy = 780, r = 210, spike = lt > tC ? 0.6 + 0.4 * Math.sin((lt - tC) * 20) : 0;
        head(cx, cy, r, { mood: lt > tC ? 'happy' : 'calm', look: [0.9, -0.2], blink: blink(t, 5), ears: { twR: lt > tC ? 0.04 * Math.sin(lt * 30) : 0 } });
        const pts = [[386 + 150, 115], [386 + 215, 140], [386 + 235, 300]].map(([x, y]) => hp(cx, cy, r, x, y));
        monitor(710, 470, 0.8, spike, t);
        pts.forEach(([x, y], i) => { const p = pop(lt, 0.1 + i * 0.12); if (p <= 0) return;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 100, y - 40 - i * 40, 590, 520 + i * 25); st(6, INK);
          K.circ(x, y, 24 * p, P.white); K.circ(x, y, 10 * p, '#5B8DEF', 0); });
        if (lt > tC) K.pill('GOTCHA', 710, 290, pop(lt, tC + 0.05), P.red);
      } });
    cue(s, 'whoosh', { gain: 0.45 }); cue(s + 0.12, 'pop', { gain: 0.3 }); cue(Wd('caught', 8), 'bell', { gain: 0.4 }); }

  // S10 "Some people still can." hero wiggles his ears big and laughs
  { const s = cut(9), tA = Wd('Are', 9) - 0.05;
    add({ id: 'S10', at: s, cam: [540, 700], zoom: 0.05, note: 'hero happy, ears wiggling big, sparkles; on "Are" cut to the frame-0 ear',
      draw(lt, d, t) {
        K.room('yellow', 1700); K.windowPane(160, 230, 200, 230);
        const w = 0.25 * Math.sin(lt * 18);
        head(540, 700, 250, { mood: 'happy', look: [0, 0], blink: blink(t, 6), ears: { twL: -w, twR: w } });
        K.sparkles(540, 440, 1.3, seg(lt, 0.1, 1.2));
        K.pill('PARTY TRICK', 540, 1190, pop(lt, 0.2), P.ink);
      } });
    cue(s, 'whoosh', { gain: 0.45 }); cue(s + 0.15, 'boing', { gain: 0.5 }); cue(s + 0.45, 'boing', { gain: 0.35 });

    // S11 "Are you one? Try again." back to the frame-0 picture for the loop (the giant ear strains again on "Try")
    add({ id: 'S11', at: tA, cam: [540, 760], zoom: 0.05, note: 'frame-0 giant ear again (loop): strains on "Try"',
      draw(lt, d, t) { const tT = Wd('Try', 9) - tA; pic0(lt, t, lt < tT ? 'sus' : 'strain', lt < tT ? 0 : 1, null); } });
    cue(tA, 'whoosh', { gain: 0.4 }); cue(Wd('Try', 9), 'pop', { gain: 0.4 }); }

  return { shots: S, cues: CUES };
}
