// WHY YOU JERK AWAKE JUST AS YOU FALL ASLEEP (Brainy Goggles, ~29.5 s, loop).
// Top-down bed shots (hero on his back = drawn upright, pillow behind, blanket over him) bookend the Short so the last
// frame matches frame 0. Every draw is a pure function of time.
import { ctx, clamp, lerp, seg, eo, eio, eob, L, Le, Wd, TAU, rnd } from './core/lib.js';
import * as K from './core/kit.js';
import { gog } from './core/gog.js';
const { P } = K;

// ── local props (flat fill + LW ink outline, same look as kit.js) ──
const SHEET = '#E4ECFA', SHEET2 = '#D2DDF3', BLANKET = '#8FB7E8', BLANKET2 = '#7AA6DD', NIGHT = '#2B2F5C';
function sheetBg(dark = 0) {
  ctx.fillStyle = SHEET; ctx.fillRect(-300, -300, 1680, 2520);
  ctx.strokeStyle = SHEET2; ctx.lineWidth = 10;
  for (let i = -4; i < 14; i++) { ctx.beginPath(); ctx.moveTo(i * 150, -300); ctx.lineTo(i * 150 + 300, 2300); ctx.stroke(); }
  if (dark > 0) { ctx.fillStyle = `rgba(43,47,92,${dark})`; ctx.fillRect(-300, -300, 1680, 2520); }
}
function pillow(x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); K.rrect(-330, -190, 660, 380, 150, P.white); K.line([[-250, 120], [-200, 140]], 5); K.line([[200, 140], [250, 120]], 5); ctx.restore(); }
function blanket(y, wob = 0) {
  ctx.save(); ctx.beginPath(); ctx.moveTo(-60, y + 30);
  ctx.bezierCurveTo(300, y - 20 + wob, 780, y - 20 - wob, 1140, y + 30); ctx.lineTo(1140, 2300); ctx.lineTo(-60, 2300); ctx.closePath();
  ctx.fillStyle = BLANKET; ctx.fill(); ctx.lineWidth = K.LW; ctx.strokeStyle = P.ink; ctx.stroke();
  ctx.fillStyle = P.white; ctx.beginPath(); ctx.moveTo(-60, y + 30); ctx.bezierCurveTo(300, y - 20 + wob, 780, y - 20 - wob, 1140, y + 30);
  ctx.lineTo(1140, y + 110); ctx.bezierCurveTo(780, y + 60 - wob, 300, y + 60 + wob, -60, y + 110); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = BLANKET2; ctx.lineWidth = 14; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-60, y + 260 + i * 170); ctx.lineTo(1140, y + 240 + i * 170); ctx.stroke(); }
  ctx.restore();
}
function zz(x, y, lt, k = 0) { for (let i = 0; i < 3; i++) { const u = ((lt * 0.55 + i / 3 + k) % 1); ctx.globalAlpha = Math.sin(u * Math.PI); K.label('z', x + u * 120 + i * 10, y - u * 220, 70 + i * 18, P.ink); ctx.globalAlpha = 1; } }
// the whole top-down bed: s = scale around (540, 900), mood/pose/blink for the hero
function bedTop(o) {
  const { s = 1, dark = 0, mood = 'calm', pose = null, blink = 0, bob = 0, squash = 0, look = [0, 0], tilt = 0, wob = 0 } = o;
  sheetBg(dark);
  ctx.save(); ctx.translate(540, 900); ctx.scale(s, s); ctx.translate(-540, -900);
  pillow(540, 860, 1.25);
  gog({ x: 540, y: 1910 - bob, s: 1.85, view: 'front', mood, pose, blink, look, squash, tilt });
  blanket(1240 + (pose ? 170 : 0) + bob * 0.25, wob);
  ctx.restore();
}
function faceAt(x, y, mood, s) { // tiny prop face (dot eyes, blush, small mouth)
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const sx of [-1, 1]) {
    if (mood === 'sleep') { K.line([[sx * 22 - 8, 0], [sx * 22 + 8, 0]], 5); continue; }
    K.ell(sx * 22, 0, mood === 'scared' ? 8 : 6.5, mood === 'scared' ? 11 : 9, P.ink, 0); K.circ(sx * 22 - 2, -3, 2.4, P.white, 0);
  }
  if (mood === 'scared') K.ell(0, 22, 7, 9, P.mouth, 4); else { ctx.beginPath(); ctx.moveTo(-9, 16); ctx.quadraticCurveTo(0, 26, 9, 16); ctx.lineWidth = 5; ctx.strokeStyle = P.ink; ctx.stroke(); }
  ctx.globalAlpha = 0.6; for (const sx of [-1, 1]) K.ell(sx * 40, 14, 10, 6, P.blush, 0); ctx.globalAlpha = 1;
  ctx.restore();
}
function bedSide(x, y, s = 1, mood = 'happy') { // a bed seen from the side, with a face on the frame
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  K.rrect(-430, -330, 70, 430, 20, P.wood); K.rrect(360, -200, 70, 300, 20, P.wood);
  K.rrect(-380, -150, 760, 120, 40, P.white); K.rrect(-380, -60, 760, 140, 26, P.woodDark);
  faceAt(0, -90, mood, 1.6);
  ctx.restore();
}
function mug(x, y, s = 1, mood = 'scared', steam = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.arc(120, -10, 55, -1.3, 1.3); ctx.lineWidth = 22; ctx.strokeStyle = P.ink; ctx.stroke(); ctx.lineWidth = 10; ctx.strokeStyle = P.white; ctx.stroke();
  K.rrect(-120, -150, 240, 260, 40, P.white); K.ell(0, -150, 120, 26, '#7A4A2A');
  faceAt(0, -20, mood, 1.3);
  ctx.strokeStyle = P.ink; ctx.lineWidth = 6;
  for (let i = -1; i <= 1; i++) { ctx.globalAlpha = steam; ctx.beginPath(); const sx = i * 50; ctx.moveTo(sx, -200); ctx.bezierCurveTo(sx + 30, -240, sx - 30, -280, sx, -320); ctx.stroke(); }
  ctx.globalAlpha = 1; ctx.restore();
}
function miniBed(x, y, s, jump, k) { // a small top-down bed with a sleeper face, for the 7-in-10 grid
  ctx.save(); ctx.translate(x, y - jump * 40); ctx.rotate(jump * 0.12 * Math.sin(k * 3)); ctx.scale(s, s);
  K.rrect(-70, -95, 140, 190, 24, SHEET); K.rrect(-55, -85, 110, 50, 20, P.white, 4);
  K.circ(0, -40, 40, P.white); faceAt(0, -40, jump > 0.5 ? 'scared' : 'sleep', 0.75);
  ctx.beginPath(); ctx.roundRect(-70, 0, 140, 95, [0, 0, 24, 24]); ctx.fillStyle = BLANKET; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = P.ink; ctx.stroke();
  ctx.restore();
}
function flashOverlay(a) { if (a <= 0) return; ctx.fillStyle = `rgba(255,255,245,${a})`; ctx.fillRect(-300, -300, 1680, 2520); }

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const pop = (lt, at, dur = 0.22) => (lt < at ? 0 : eob(seg(lt, at, at + dur)));
  const blink = (t, k = 0) => { const ph = (t + k * 1.3) % 3.1; return ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0; };

  // 0 · "Almost asleep." the hero on his back, eyes drooping, z's rising, the bed already sinking a little
  add({ id: 'S00', at: 0, cam: [540, 900], zoom: 0.05, note: 'top-down bed close, sleepy face, z rising; matches the last frame', draw(lt, d, t) {
    bedTop({ s: 1 - 0.03 * eio(seg(lt, 0.2, d)), mood: 'calm', blink: 0.78 + 0.1 * Math.sin(lt * 2.2), tilt: 0.05 * Math.sin(lt * 1.5) });
    zz(700, 560, lt);
  } });
  cue(0.02, 'inhale', { gain: 0.45 });

  // 1 · "Then you FALL!" the bed drops away into the dark, then SNAP: he jolts on "FALL"
  { const st = cut(1), f = Wd('FALL', 1);
  add({ id: 'S01', at: st, cam: [540, 860], zoom: 0.04, note: 'bed shrinks into dark with speed lines, jolt + scared hands + burst on FALL', draw(lt, d, t) {
    const fl = f - st, u = seg(lt, 0.0, fl), hit = lt >= fl, a = hit ? seg(lt, fl, fl + 0.35) : 0;
    const s = hit ? 1.04 - 0.04 * eo(a) : 1 - 0.35 * eio(u);
    bedTop({ s, dark: hit ? 0.0 : 0.85 * eio(u), mood: hit ? 'shock' : 'calm', pose: hit ? 'scared' : null, blink: hit ? 0 : 0.85, bob: hit ? 60 * Math.sin(Math.PI * a) : 0, squash: hit ? (a < 0.2 ? 0.6 : 0) : 0, wob: hit ? 40 * Math.sin(a * 20) * (1 - a) : 0 });
    if (!hit) for (let i = 0; i < 6; i++) { const x = 140 + i * 160, y = 1500 - ((lt * 2400 + i * 330) % 1500); K.line([[x, y], [x, y - 120 - 60 * rnd(i)]], 8, P.white); }
    if (hit) { K.burst(540, 520, 1.5, a); const k = pop(lt, fl); if (k) K.mark('!', 820, 420, k * 1.1); }
  } });
  cue(st, 'whoosh', { gain: 0.6, dur: 0.5 }); cue(f, 'thud', { gain: 0.8 }); cue(f + 0.02, 'boing', { gain: 0.5 }); }

  // 2 · "But your bed never moved." side view: hero sits up, bed with a calm face, nothing moved
  { const st = cut(2), mv = Wd('moved', 2);
  add({ id: 'S02', at: st, cam: [540, 1000], zoom: 0.06, note: 'bedroom side view, hero sitting up, bed face happy; "?" on "moved"', draw(lt, d, t) {
    K.room('blue', 1500); K.windowPane(800, 380, 220, 260);
    ctx.fillStyle = NIGHT; ctx.fillRect(696, 256, 208, 248); K.circ(760, 330, 34, '#FFF3B0', 4);
    gog({ x: 470, y: 1470, s: 1.45, view: 'front', mood: lt < mv - st ? 'shock' : 'sus', look: [0.6, 0.8], blink: blink(t, 1), tilt: 0.06 * Math.sin(lt * 3) });
    bedSide(520, 1330, 1.15, 'happy');
    const k = pop(lt, mv - st - 0.05); if (k) K.mark('?', 820, 760, k);
  } });
  cue(st, 'whoosh', { gain: 0.5 }); cue(mv, 'pop', { gain: 0.55 }); }

  // 3 · "Some people even hear a BANG." close on his head: BANG bursts on the word
  { const st = cut(3), b = Wd('BANG', 3);
  add({ id: 'S03', at: st, cam: [540, 760], zoom: 0.05, note: 'head close-up, listening, BANG burst on the word', draw(lt, d, t) {
    K.room('mint', 2400);
    const bt = b - st, hit = lt >= bt, a = hit ? seg(lt, bt, bt + 0.4) : 0;
    gog({ x: 540, y: 2050, s: 2.0, view: 'front', mood: hit ? 'shock' : 'think', look: hit ? [0, -0.2] : [-0.9, -0.3], blink: hit ? 0 : blink(t, 2), squash: hit ? 0.5 * (1 - eo(a)) : 0, tilt: hit ? 0 : -0.08 });
    if (hit) { K.burst(540, 420, 2.0, a); ctx.save(); ctx.translate(540, 360); const k = pop(lt, bt); ctx.scale(k, k); ctx.rotate(-0.08); K.rrect(-230, -80, 460, 150, 40, P.butter); K.label('BANG!', 0, 30, 110); ctx.restore(); }
  } });
  cue(st, 'whoosh', { gain: 0.5 }); cue(b, 'slam', { gain: 0.75 }); }

  // 4 · "Or see a flash, inside their head." white flash on "flash", sparkles around the head
  { const st = cut(4), fl = Wd('flash', 4);
  add({ id: 'S04', at: st, cam: [540, 820], zoom: 0.06, note: 'same close-up, white flash on "flash", sparkles round the head', draw(lt, d, t) {
    K.room('blue', 2400);
    const ft = fl - st, after = lt >= ft;
    gog({ x: 540, y: 2080, s: 2.05, view: 'front', mood: after ? 'shock' : 'sus', look: [0, -0.9], blink: after ? 0 : blink(t, 3) });
    K.sparkles(540, 380, 2.2, after ? seg(lt, ft, ft + 1.2) : 0);
    flashOverlay(after ? 0.95 * (1 - eo(seg(lt, ft, ft + 0.5))) : 0);
  } });
  cue(st, 'whoosh', { gain: 0.5 }); cue(fl - 0.02, 'sparkle', { gain: 0.6, dur: 0.8 }); }

  // 5 · "Up to seven in ten people get this." 10 little beds, 7 jolt; pill "7 IN 10" on "seven"
  { const st = cut(5), sv = Wd('seven', 5);
  add({ id: 'S05', at: st, cam: [540, 860], zoom: 0.05, note: '10 mini beds (2x5), seven jump one after another from "seven"; pill', draw(lt, d, t) {
    ctx.fillStyle = '#C9CFF0'; ctx.fillRect(-300, -300, 1680, 2520);
    const s0 = sv - st, jumpers = [0, 2, 3, 5, 6, 8, 9];
    for (let i = 0; i < 10; i++) {
      const r = Math.floor(i / 5), c = i % 5, x = 540 + (c - 2) * 136, y = 760 + r * 360;
      const order = jumpers.indexOf(i), at = s0 + order * 0.12;
      const j = order >= 0 && lt > at ? Math.max(0, Math.sin(Math.min(1, (lt - at) / 0.35) * Math.PI)) + (lt - at > 0.35 ? 0.6 : 0) : 0;
      miniBed(x, y, 0.9, Math.min(1, j), i);
    }
    const k = pop(lt, s0 - 0.05); if (k) K.pill('7 IN 10', 540, 420, k * 1.7);
  } });
  cue(st, 'whoosh', { gain: 0.5 }); cue(sv, 'pop'); for (let i = 0; i < 7; i++) cue(sv + i * 0.12, 'boing', { gain: 0.25 }); }

  // 6 · "Nobody knows why for sure." shrug, question marks
  { const st = cut(6), sh = Wd('why', 6);
  add({ id: 'S06', at: st, cam: [540, 900], zoom: 0.05, note: 'yellow room close, hero shrugs on "why", two "?" pop', draw(lt, d, t) {
    K.room('yellow', 1700); K.windowPane(160, 380, 220, 260);
    const on = lt >= sh - st - 0.05;
    gog({ x: 560, y: 1900, s: 1.55, view: 'front', pose: on ? 'shrug' : null, mood: on ? 'sad' : 'think', look: [0.3, -0.4], blink: blink(t, 4), bob: on ? 20 * Math.sin(Math.PI * seg(lt, sh - st, sh - st + 0.3)) : 0 });
    const k1 = pop(lt, sh - st), k2 = pop(lt, sh - st + 0.25); if (k1) K.mark('?', 200, 760, k1); if (k2) K.mark('?', 880, 700, k2 * 0.85);
  } });
  cue(st, 'whoosh', { gain: 0.5 }); cue(sh, 'boing', { gain: 0.45 }); }

  // 7 · "One idea: your muscles go floppy," back in bed; ONE IDEA pill; he goes limp
  { const st = cut(7), id = Wd('idea', 7), fp = Wd('floppy', 7);
  add({ id: 'S07', at: st, cam: [540, 900], zoom: 0.05, note: 'top-down bed, "ONE IDEA" pill on "idea", melts floppy on "floppy"', draw(lt, d, t) {
    const m = eio(seg(lt, fp - st - 0.2, fp - st + 0.4));
    bedTop({ mood: m > 0.5 ? 'happy' : 'calm', blink: 0.6 + 0.35 * m, squash: -0.35 * m, tilt: 0.18 * m * Math.sin(lt * 2), wob: 18 * m * Math.sin(lt * 5) });
    const k = pop(lt, id - st - 0.05); if (k) K.pill('ONE IDEA', 540, 300, k * 1.1);
    if (m > 0.1) { ctx.globalAlpha = m; for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { const x = 540 + sx * (330 + i * 40), y = 900 + i * 70; ctx.beginPath(); for (let j = 0; j <= 10; j++) ctx.lineTo(x + 14 * Math.sin(j + lt * 8), y + j * 12); ctx.lineWidth = 6; ctx.strokeStyle = P.ink; ctx.stroke(); } ctx.globalAlpha = 1; }
  } });
  cue(st, 'whoosh', { gain: 0.45 }); cue(id, 'pop'); cue(fp, 'slide', { gain: 0.45, dur: 0.5 }); }

  // 8 · "and your brain thinks you're falling." the dream: he tumbles through the sky
  { const st = cut(8), fa = Wd('falling', 8);
  add({ id: 'S08', at: st, cam: [540, 900], zoom: 0.07, note: 'sky, clouds rush up, he falls with hands up, scared', draw(lt, d, t) {
    ctx.fillStyle = P.sky; ctx.fillRect(-300, -300, 1680, 2520);
    for (let i = 0; i < 5; i++) { const x = 120 + ((i * 260) % 900), y = 2100 - ((lt * 900 + i * 460) % 2400); for (const [dx, r] of [[-70, 60], [0, 85], [75, 62]]) K.circ(x + dx, y, r, P.white, 0); }
    const sw = Math.sin(lt * 3) * 0.12;
    gog({ x: 540, y: 1580, s: 1.25, view: 'front', pose: 'scared', mood: 'shock', look: [0, 1], lean: sw, bob: 20 * Math.sin(lt * 6) });
    for (let i = 0; i < 4; i++) { const x = 300 + i * 160, y = 520 - ((lt * 1600 + i * 90) % 300); K.line([[x, y], [x, y - 110]], 7, P.white); }
  } });
  cue(st, 'whoosh', { gain: 0.7, dur: 1.2 }); cue(fa, 'wind', { gain: 0.4, dur: 0.9 }); }

  // 9 · "So it yanks you awake." back in bed: SNAP on "yanks"
  { const st = cut(9), y = Wd('yanks', 9);
  add({ id: 'S09', at: st, cam: [540, 860], zoom: 0.04, note: 'top-down bed, jolt with scared hands + burst on "yanks"', draw(lt, d, t) {
    const yt = y - st, hit = lt >= yt, a = hit ? seg(lt, yt, yt + 0.35) : 0;
    bedTop({ s: hit ? 1.04 - 0.04 * eo(a) : 1, mood: hit ? 'shock' : 'calm', pose: hit ? 'scared' : null, blink: hit ? 0 : 0.85, bob: hit ? 60 * Math.sin(Math.PI * a) : 0, squash: hit && a < 0.2 ? 0.6 : 0, wob: hit ? 40 * Math.sin(a * 20) * (1 - a) : 0 });
    if (hit) K.burst(540, 520, 1.5, a);
  } });
  cue(st, 'whoosh', { gain: 0.4 }); cue(y, 'thud', { gain: 0.8 }); cue(y + 0.02, 'boing', { gain: 0.5 }); }

  // 10 · "It's normal. And more likely when you're tired," thumbs-up, then droopy and tired
  { const st = cut(10), n = Wd('normal', 10), ti = Wd('tired', 10);
  add({ id: 'S10', at: st, cam: [540, 900], zoom: 0.05, note: 'mint room, thumbs-up on "normal", droopy eyes + z on "tired"', draw(lt, d, t) {
    K.room('mint', 1700);
    const tired = lt >= ti - st - 0.05;
    gog({ x: 540, y: 1900, s: 1.55, view: 'front', pose: lt >= n - st - 0.05 && !tired ? 'thumbs-up' : null, mood: tired ? 'sad' : 'happy', blink: tired ? 0.75 : blink(t, 5), tilt: tired ? 0.15 * eo(seg(lt, ti - st, ti - st + 0.4)) : 0 });
    if (tired) zz(660, 560, lt);
  } });
  cue(st, 'whoosh', { gain: 0.45 }); cue(n, 'pop'); cue(ti, 'pop', { gain: 0.4 }); }

  // 11 · "stressed, or had coffee." facepalm on "stressed", a jittery coffee mug pops up on "coffee"
  { const st = cut(11), c = Wd('coffee', 11);
  add({ id: 'S11', at: st, cam: [540, 900], zoom: 0.05, note: 'yellow room, facepalm, mug with steam pops on "coffee"', draw(lt, d, t) {
    K.room('yellow', 1700);
    const on = lt >= c - st - 0.05, k = pop(lt, c - st - 0.05);
    gog({ x: on ? 330 : 540, y: 1900, s: 1.45, view: 'front', pose: on ? null : 'facepalm', mood: on ? 'shock' : 'sad', look: [1, 0.3], blink: on ? 0 : blink(t, 6) });
    if (k) mug(690 + 6 * Math.sin(lt * 40), 1080, k * 1.1, 'scared', 1);
  } });
  cue(st, 'whoosh', { gain: 0.45 }); cue(c, 'pop'); }

  // 12 · "So which one kicks, your arm or your leg?" he points at you; ARM? / LEG? pills pop on their words
  { const st = cut(12), ar = Wd('arm', 12), lg = Wd('leg', 12);
  add({ id: 'S12', at: st, cam: [540, 900], zoom: 0.05, note: 'blue room, hero points, ARM? left on "arm", LEG? right on "leg"', draw(lt, d, t) {
    K.room('blue', 1700);
    gog({ x: 430, y: 1900, s: 1.5, view: 'front', pose: 'point', mood: 'smile', look: [0, 0.2], blink: blink(t, 7), bob: 8 * Math.abs(Math.sin(lt * 4)) });
    const k1 = pop(lt, ar - st - 0.05), k2 = pop(lt, lg - st - 0.05);
    if (k1) K.pill('ARM?', 300, 360, k1 * 1.2); if (k2) K.pill('LEG?', 770, 360, k2 * 1.2);
  } });
  cue(st, 'whoosh', { gain: 0.45 }); cue(ar, 'pop'); cue(lg, 'pop'); }

  // 13 · "Tonight, close your eyes, and relax..." back to the bed, eyes close: ends on frame 0's picture
  { const st = cut(13);
  add({ id: 'S13', at: st, cam: [540, 900], zoom: 0.03, note: 'top-down bed, eyes close slowly; last frame = frame 0', draw(lt, d, t) {
    const e = eio(seg(lt, 0.3, d - 0.3));
    bedTop({ s: 1.03 - 0.03 * e, mood: 'calm', blink: lerp(0.2, 0.8, e), tilt: 0.05 * Math.sin(lt * 1.5) * e });
    if (e > 0.6) { ctx.globalAlpha = seg(e, 0.6, 1); zz(700, 560, lt); ctx.globalAlpha = 1; }
  } });
  cue(st, 'whoosh', { gain: 0.35 }); }

  return { shots: S, cues: CUES };
}
