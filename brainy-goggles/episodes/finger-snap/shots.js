// WHAT REALLY MAKES THE FINGER SNAP SOUND? Myth vs fact, try-twice. The pop is not your fingers rubbing: your middle finger
// slams into your palm (a tiny clap), about 20x faster than a blink. The thumb holds it back like a slingshot; slippery lotion
// lets go too soon, grippy rubber holds too long: flat. It needs just the right grip. Snap again: feel where it lands (loop).
// Opening style "object": frame 0 = one giant hand right after the snap, POP burst at the palm. The last shot returns to it.
import { ctx, clamp, lerp, seg, eo, eio, eob, L, Wd, T, TAU } from './core/lib.js';
import * as K from './core/kit.js';
import { gog } from './core/gog.js';
const { P } = K, INK = '#141414';
const SKIN = '#FFFFFF', GLOVE = '#FF9FC0', LOTION = '#FFFFFF', GLOW = '#FFC83D';
const st = (w = K.LW, c = INK) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
const fl = (c) => { ctx.fillStyle = c; ctx.fill(); };
const at = (x, y, s, r, f) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s); f(); ctx.restore(); };

/** a cute prop face; s 1 = eyes 88 px apart. moods: calm happy shock sad ow (squeezed > < eyes) */
function face(x, y, s, mood = 'calm', look = [0, 0]) {
  at(x, y, s, 0, () => {
    const lx = look[0] * 7, ly = look[1] * 5;
    for (const sx of [-1, 1]) {
      const ex = sx * 44, dd = -sx;
      if (mood === 'happy') { ctx.beginPath(); ctx.arc(ex, 6, 13, Math.PI * 1.1, Math.PI * 1.9); st(8); }
      else if (mood === 'ow') { ctx.beginPath(); ctx.moveTo(ex - 12 * dd, -12); ctx.lineTo(ex + 12 * dd, 0); ctx.lineTo(ex - 12 * dd, 12); st(7); }
      else { const r = mood === 'shock' ? 18 : 14; K.circ(ex + lx, ly, r, INK, 0); K.circ(ex + lx - 5, ly - 5, r * 0.32, '#fff', 0); }
      K.ell(sx * 78, 30, 18, 11, '#FF8FA0', 0);
    }
    ctx.beginPath();
    if (mood === 'happy') { ctx.moveTo(-26, 26); ctx.quadraticCurveTo(0, 62, 26, 26); ctx.closePath(); fl('#7A2A2E'); st(7); }
    else if (mood === 'shock' || mood === 'ow') { ctx.ellipse(0, 42, 15, 20, 0, 0, TAU); fl('#7A2A2E'); st(6); }
    else if (mood === 'sad') { ctx.moveTo(-20, 46); ctx.quadraticCurveTo(0, 28, 20, 46); st(7); }
    else { ctx.moveTo(-18, 32); ctx.quadraticCurveTo(4, 48, 22, 30); st(7); }
  });
}
/** big outlined word (like K.mark) */
function bigWord(txt, x, y, s = 1, fill = '#fff', size = 130) {
  if (s <= 0) return;
  at(x, y, s, -0.08, () => { ctx.font = `italic 900 ${size}px Montserrat`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.lineWidth = 18; ctx.strokeStyle = INK; ctx.strokeText(txt, 0, 0); ctx.fillStyle = fill; ctx.fillText(txt, 0, 0); });
}

// ── the snapping hand: a right hand, palm to us, thumb on the left. (0, 0) = middle of the palm.
//    u 0 = cocked (middle fingertip pressed on the thumb tip), 1 = slammed onto the palm. LAND = where it hits the palm.
const MK = [40, -170], FL = 280, A0 = Math.PI - 0.1, A1 = 1.92, LAND = [-40, 60];
function snapHand(x, y, s, { u = 0, fill = SKIN, mood = 'calm', look = [0, 0], wob = 0, t = 0, lotion = 0, glow = 0, cuff = false, wl = 1400 } = {}) {
  at(x, y, s, 0, () => {
    // wrist + palm as one silhouette
    K.merged([{ cap: [[20, 160], [40, wl]], w: 250 }, { ell: [0, 20, 188, 192] }], fill);
    if (cuff) { ctx.beginPath(); ctx.moveTo(-105, 330); ctx.quadraticCurveTo(25, 355, 150, 330); st(7); ctx.beginPath(); ctx.moveTo(-105, 360); ctx.quadraticCurveTo(25, 385, 150, 360); st(5); }
    ctx.beginPath(); ctx.moveTo(-120, 120); ctx.quadraticCurveTo(-20, 60, 120, 110); st(4);   // palm line
    // a glowing target where the finger lands
    if (glow > 0) { ctx.globalAlpha = clamp(glow); K.circ(LAND[0], LAND[1], 70 + 12 * Math.sin(t * 10), 'rgba(255,200,61,0.45)', 0); ctx.beginPath(); ctx.arc(LAND[0], LAND[1], 88 + 12 * Math.sin(t * 10), 0, TAU); st(6, GLOW); ctx.globalAlpha = 1; }
    face(92, 112, 0.62, mood, look);   // the palm's face
    // folded ring and pinky fingers (nubs on the palm), folded index behind the thumb
    for (const [a, b, w] of [[[95, -150], [110, -40], 80], [[165, -100], [168, 0], 70], [[-70, -160], [-60, -60], 84]]) K.merged([{ cap: [a, b], w }], fill);
    // thumb
    K.merged([{ cap: [[-150, 60], [-245, -100]], w: 104 }], fill);
    at(-250, -118, 1, -0.53, () => K.rrect(-26, -20, 52, 40, 16, '#FFE1DA', 4));
    // middle finger
    const a = lerp(A0, A1, u) + wob * 0.05 * Math.sin(t * 40);
    const tip = [MK[0] + Math.cos(a) * FL, MK[1] + Math.sin(a) * FL];
    K.merged([{ cap: [MK, tip], w: 90 }], fill);
    if (lotion > 0) { ctx.globalAlpha = clamp(lotion); for (const [k, r] of [[0.78, 30], [0.9, 24], [0.62, 20]]) K.circ(MK[0] + Math.cos(a) * FL * k + 10, MK[1] + Math.sin(a) * FL * k - 6, r, LOTION, 4); ctx.globalAlpha = 1; }
  });
}
const handPt = (x, y, s, p) => [x + p[0] * s, y + p[1] * s];

/** a lotion bottle with a face and a pump */
function bottle(x, y, s, mood = 'happy', press = 0) {
  at(x, y, s, -0.35, () => {
    K.rrect(-24, -200 + press * 20, 48, 70, 10, '#F4F4F8');
    K.rrect(-70, -215 + press * 20, 110, 30, 12, '#F4F4F8');
    K.rrect(-90, -140, 180, 300, 48, '#FFD3E4');
    K.rrect(-60, -40, 120, 70, 14, '#fff', 4);
    face(0, 80, 0.62, mood);
  });
}
/** a big eye with a lid closing (lid 0 open .. 1 shut) */
function eye(x, y, s, lid = 0) {
  at(x, y, s, 0, () => {
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 200, 130, 0, 0, TAU); ctx.clip();
    ctx.fillStyle = '#fff'; ctx.fillRect(-220, -150, 440, 300);
    K.circ(0, 6, 78, '#6FB7E8', 5); K.circ(0, 6, 38, INK, 0); K.circ(-18, -14, 14, '#fff', 0);
    const ly = lerp(-140, 136, lid); ctx.fillStyle = '#F5D8C6'; ctx.fillRect(-220, -160, 440, ly + 160);
    ctx.beginPath(); ctx.moveTo(-210, ly); ctx.lineTo(210, ly); st(7);
    ctx.restore();
    ctx.beginPath(); ctx.ellipse(0, 0, 200, 130, 0, 0, TAU); st(8);
    const lz = lerp(-130, 130, lid);
    for (let i = -2; i <= 2; i++) { const ex = i * 62, ey = lz * (1 - Math.abs(i) * 0.12); ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex * 1.15, ey - 38); st(6); }
  });
}
/** a slingshot Y */
function slingshot(x, y, s, pull = 0) {
  at(x, y, s, 0, () => {
    K.merged([{ cap: [[0, 60], [0, 200]], w: 44 }, { cap: [[0, 60], [-70, -60]], w: 40 }, { cap: [[0, 60], [70, -60]], w: 40 }], P.wood);
    ctx.beginPath(); ctx.moveTo(-70, -60); ctx.lineTo(0, -60 + pull * 110); ctx.lineTo(70, -60); st(7, '#E8433A');
    K.circ(0, -60 + pull * 110, 20, P.steel, 5);
  });
}
/** a red X or a green check */
const xMark = (x, y, s) => { if (s <= 0) return; K.line([[x - 40 * s, y - 40 * s], [x + 40 * s, y + 40 * s]], 16 * s, P.red); K.line([[x - 40 * s, y + 40 * s], [x + 40 * s, y - 40 * s]], 16 * s, P.red); };
const check = (x, y, s) => { if (s <= 0) return; K.line([[x - 44 * s, y], [x - 12 * s, y + 34 * s], [x + 48 * s, y - 38 * s]], 18 * s, P.green); };
/** a little grey puff (a weak, flat snap) */
function puff(x, y, s, p) { if (p <= 0 || p >= 1) return; ctx.globalAlpha = 1 - p; for (const [dx, dy] of [[-30, 0], [20, -16], [34, 18]]) K.circ(x + dx * s * (1 + p), y + dy * s * (1 + p), 22 * s * (0.6 + p), '#C9CED6', 4); ctx.globalAlpha = 1; }

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const pop = (lt, at, dur = 0.22) => (lt < at ? 0 : eob(seg(lt, at, at + dur)));
  const blink = (t, k = 0) => { const ph = (t + k * 1.3) % 3.1; return ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0; };
  const snapU = (lt, at, dur = 0.07) => (lt < at ? 0 : eo(seg(lt, at, at + dur)));   // the finger flies down
  const END = T.dur;

  // FRAME-0 picture (shared with the last shot): the giant hand just after the snap
  const HX = 560, HY = 800, HS = 1.5, LP = handPt(HX, HY, HS, LAND);

  // 0 · "That snap? It's NOT your fingers." frame 0 = slammed + POP; cocks back, snaps again on NOT
  { const nt = Wd('NOT', 0);
  add({ id: 'S01', at: 0, cam: [560, 760], zoom: 0.05, note: 'frame 0: giant hand just snapped, POP! burst at the palm; cocks back, snaps again on NOT', draw(lt, d, t) {
    const back = eio(seg(lt, 0.35, 0.8)), u = lt < nt ? 1 - back : snapU(lt, nt);
    const p = lt < 0.6 ? 0.29 + lt * 0.9 : (lt >= nt ? seg(lt, nt, nt + 0.5) : 0);
    K.room('blue');
    snapHand(HX, HY, HS, { u, t, mood: (lt < 0.5 || (lt > nt && lt < nt + 0.7)) ? 'ow' : 'calm', look: [-1, -0.6] });
    if (u > 0.9) K.speedLines(LP[0] - 150, LP[1] - 40, 90, 3, 36);
    K.burst(LP[0], LP[1], 1.5, p);
    const k = lt < 0.9 ? 1 - seg(lt, 0.7, 0.9) : pop(lt, nt);
    bigWord('POP!', 700, 330, k * 0.95, P.butter);
    if (lt > nt + 0.25) K.mark('?', 250, 330, pop(lt, nt + 0.25) * 0.9);
  } });
  cue(0.02, 'pop', { gain: 0.8 }); cue(nt, 'pop', { gain: 0.8 }); cue(nt + 0.25, 'boing', { gain: 0.35 }); }

  // 1 · close on the palm: the middle finger SLAMS into it, the palm says ow; PALM pill on "palm"
  { const s0 = cut(1), sl = Wd('slamming', 1) - s0, pm = Wd('palm', 1) - s0;
  add({ id: 'S02', at: s0, cam: [520, 900], zoom: 0.06, note: 'close: finger cocked and trembling, SLAMS on "slamming", PALM pill on "palm"', draw(lt, d, t) {
    K.room('mint');
    const X = 600, Y = 880, Sc = 1.9, lp = handPt(X, Y, Sc, LAND), u = snapU(lt, sl - 0.05);
    snapHand(X, Y, Sc, { u, t, wob: lt < sl ? 1 : 0, mood: lt > sl ? 'ow' : 'calm', look: [-1, -0.6] });
    if (u > 0.5) K.speedLines(lp[0] - 190, lp[1] - 60, 110, 3, 40);
    K.burst(lp[0], lp[1], 1.9, seg(lt, sl, sl + 0.5));
    if (lt > pm - 0.05) K.pill('PALM', 330, 1120, pop(lt, pm - 0.05) * 1.05);
  } });
  cue(s0, 'whoosh', { gain: 0.5 }); cue(Wd('slamming', 1), 'slam', { gain: 0.6 }); cue(Wd('palm', 1), 'pop', { gain: 0.5 }); }

  // 2 · "Like a tiny clap." two little hands clap in front of the hero
  { const s0 = cut(2), cl = Wd('clap', 2) - s0;
  add({ id: 'S03', at: s0, cam: [540, 800], zoom: 0.05, note: 'hero grins; two tiny palms clap together on "clap", burst + sparkles', draw(lt, d, t) {
    K.room('yellow');
    gog({ x: 300, y: 1650, s: 1.0, view: 'q34', mood: lt > cl ? 'happy' : 'smile', look: [1, -0.6], blink: blink(t, 2), bob: lt > cl && lt < cl + 0.35 ? 30 * Math.sin((lt - cl) * 9) : 0 });
    const g = lt < cl ? 120 * (1 - eio(seg(lt, 0, cl))) : 0;
    for (const sx of [-1, 1]) at(680 + sx * (95 + g), 620, 1.5, sx * -0.2, () => {
      K.merged([{ ell: [0, 30, 60, 80] }, { cap: [[sx * 40, 50], [sx * 95, 0]], w: 38 }, ...[-36, -12, 12, 36].map((fx) => ({ cap: [[fx, 0], [fx, -100 + Math.abs(fx) * 0.6]], w: 30 }))], SKIN);
    });
    K.burst(680, 560, 1.5, seg(lt, cl, cl + 0.45)); K.sparkles(680, 560, 1.4, lt > cl ? seg(lt, cl, cl + 0.8) : 0);
  } });
  cue(s0, 'whoosh', { gain: 0.5 }); cue(Wd('clap', 2), 'pop', { gain: 0.7 }); cue(Wd('clap', 2) + 0.05, 'sparkle', { gain: 0.4 }); }

  // 3 · "Twenty times faster than a blink." an eye slowly blinking; the hand snaps again and again; 20x pill
  { const s0 = cut(3), tw = Wd('Twenty', 3) - s0;
  add({ id: 'S04', at: s0, cam: [540, 760], zoom: 0.05, note: 'big eye blinking slowly (top), small hand snaps 3 times (bottom), 20x pill on "Twenty"', draw(lt, d, t) {
    K.room('blue');
    eye(540, 470, 1.15, Math.sin(Math.PI * seg(lt, 0.1, d - 0.05)));
    const k = (lt - 0.15) % 0.7, u = lt < 0.15 ? 0 : (k < 0.45 ? snapU(k, 0.0) : 1 - eio(seg(k, 0.45, 0.7)));
    snapHand(560, 1020, 0.85, { u, t, mood: k < 0.45 && lt > 0.15 ? 'ow' : 'calm' });
    const lp = handPt(560, 1020, 0.85, LAND); K.burst(lp[0], lp[1], 0.9, lt > 0.15 ? seg(k, 0, 0.35) : 0);
    if (lt > tw - 0.05) K.pill('20x', 700, 300, pop(lt, tw - 0.05) * 1.2, P.red);
  } });
  cue(s0, 'whoosh', { gain: 0.5 }); cue(Wd('Twenty', 3), 'pop', { gain: 0.6 });
  for (let k = s0 + 0.15; k < L(4) - 0.1; k += 0.7) cue(k, 'pop', { gain: 0.35 }); }

  // 4 · "Your thumb holds it back, like a slingshot." close on thumb + finger straining; a slingshot pulls; release on "slingshot"
  { const s0 = cut(4), ss = Wd('slingshot', 4) - s0;
  add({ id: 'S05', at: s0, cam: [500, 700], zoom: 0.07, note: 'close on thumb holding the trembling finger, sweat; slingshot stretches; release on "slingshot"', draw(lt, d, t) {
    K.room('mint');
    const X = 620, Y = 1040, Sc = 1.7, u = snapU(lt, ss + 0.15);
    snapHand(X, Y, Sc, { u, t, wob: lt < ss + 0.15 ? 1 : 0, mood: 'calm', look: [-1, -1] });
    const tp = handPt(X, Y, Sc, [-230, -220]);
    if (lt < ss + 0.15) { for (const [dx, dy, k] of [[70, -40, 0], [100, 10, 0.5]]) { const q = ((lt + k) % 0.9) / 0.9; K.ell(tp[0] + dx + 10 * q, tp[1] + dy + 60 * q, 12, 18, '#8FD3F4', 4); } }
    const lp = handPt(X, Y, Sc, LAND); K.burst(lp[0], lp[1], 1.8, seg(lt, ss + 0.15, ss + 0.6));
    slingshot(760, 380, 0.9, lt < ss ? 0.3 + 0.7 * eio(seg(lt, 0.2, ss)) : Math.max(0, 1 - seg(lt, ss, ss + 0.12)));
  } });
  cue(s0, 'whoosh', { gain: 0.5 }); cue(Wd('holds', 4), 'slide', { dur: 0.6, gain: 0.3 }); cue(Wd('slingshot', 4) + 0.15, 'zip', { gain: 0.6 }); cue(Wd('slingshot', 4) + 0.2, 'pop', { gain: 0.6 }); }

  // 5a · "Slippery lotion? It slips too soon." bottle squirts the finger; it slides off early, slow, a grey puff
  { const s0 = cut(5), lo = Wd('lotion', 5) - s0, sp = Wd('slips', 5) - s0, ft = Wd('Flat', 5) - 0.08;
  add({ id: 'S06', at: s0, cam: [540, 760], zoom: 0.05, note: 'lotion bottle squirts the fingertip on "lotion"; on "slips" the finger slides off early and slow; grey puff', draw(lt, d, t) {
    K.room('yellow');
    const X = 620, Y = 900, Sc = 1.4, q = seg(lt, lo - 0.15, lo + 0.2);
    const u = lt < sp ? 0 : 0.85 * eio(seg(lt, sp, sp + 0.6));
    snapHand(X, Y, Sc, { u, t, lotion: seg(lt, lo, lo + 0.1), mood: lt > sp + 0.6 ? 'sad' : 'calm', look: [-1, -0.5] });
    bottle(250, 480, 0.9, lt < sp ? 'happy' : 'shock', q > 0 && q < 1 ? 1 : 0);
    if (q > 0 && q < 1) { const a = [320, 300], b = handPt(X, Y, Sc, [-200, -200]); K.circ(lerp(a[0], b[0], q), lerp(a[1], b[1], q) - 60 * Math.sin(Math.PI * q), 22, LOTION, 4); }
    if (lt > sp && lt < sp + 0.6) { const tp = handPt(X, Y, Sc, [-150, -200]); K.speedLines(tp[0] + 40, tp[1] + 40, 60, 2, 30); }
    const lp = handPt(X, Y, Sc, [-70, 20]); puff(lp[0], lp[1], 1.4, seg(lt, sp + 0.6, sp + 1.2));
  } });
  cue(s0, 'whoosh', { gain: 0.5 }); cue(Wd('lotion', 5) - 0.1, 'hiss', { dur: 0.3, gain: 0.35 }); cue(Wd('slips', 5), 'slide', { dur: 0.6, gain: 0.5 });
  // 5b · "Flat." the hero deflates, FLAT pill
  add({ id: 'S07', at: ft, cam: [540, 820], zoom: 0.06, note: 'hero facepalm, sad, FLAT pill on "Flat"', draw(lt, d, t) {
    K.room('blue');
    gog({ x: 540, y: 1700, s: 1.15, view: 'front', pose: 'facepalm', mood: 'sad', blink: 0, squash: 0.15 * Math.sin(Math.min(lt, 0.4) * 8) });
    K.pill('FLAT', 540, 330, pop(lt, 0.05) * 1.2, P.red);
  } });
  cue(ft + 0.08, 'boing', { gain: 0.45 }); }

  // 6a · "Grippy rubber? It holds too long." pink rubber glove: the finger is stuck, strains, peels off slowly
  { const s0 = cut(6), rb = Wd('rubber', 6) - s0, hl = Wd('holds', 6) - s0, ft = Wd('Flat', 6) - 0.08;
  add({ id: 'S08', at: s0, cam: [540, 780], zoom: 0.05, note: 'pink rubber glove hand; finger stuck and straining on "holds"; STUCK pill; slow peel, grey puff', draw(lt, d, t) {
    K.room('mint');
    const X = 600, Y = 900, Sc = 1.4, rel = hl + 0.75;
    const u = lt < rel ? 0 : 0.8 * eio(seg(lt, rel, rel + 0.6));
    snapHand(X, Y, Sc, { u, t, fill: GLOVE, cuff: true, wob: lt > hl && lt < rel ? 1 : 0, mood: lt > rel + 0.5 ? 'sad' : 'calm', look: [-1, -0.6] });
    if (lt > rb - 0.05 && lt < rb + 0.6) K.sparkles(X - 150, Y - 380, 0.8, seg(lt, rb - 0.05, rb + 0.6));
    const lp = handPt(X, Y, Sc, [-60, 20]); puff(lp[0], lp[1], 1.4, seg(lt, rel + 0.5, rel + 1.0));
    if (lt > hl) K.pill('STUCK', 560, 280, pop(lt, hl) * 0.95);
  } });
  cue(s0, 'whoosh', { gain: 0.5 }); cue(Wd('rubber', 6), 'pop', { gain: 0.4 }); cue(Wd('holds', 6), 'slide', { dur: 0.8, gain: 0.35 });
  // 6b · "Flat." dry: hero arms crossed, FLAT again
  add({ id: 'S09', at: ft, cam: [540, 820], zoom: 0.05, note: 'hero arms crossed, sus, FLAT pill again (dry)', draw(lt, d, t) {
    K.room('yellow');
    gog({ x: 560, y: 1720, s: 1.15, view: 'front', pose: 'arms-crossed', mood: 'sus', blink: blink(t, 3) });
    K.pill('FLAT', 540, 330, pop(lt, 0.05) * 1.2, P.red);
  } });
  cue(ft + 0.08, 'boing', { gain: 0.35 }); }

  // 7 · "It needs just the right grip." two failed hands with red X; the bare hand snaps big with sparkles and a check
  { const s0 = cut(7), rg = Wd('right', 7) - s0;
  add({ id: 'S10', at: s0, cam: [540, 800], zoom: 0.05, note: 'lotion hand and glove hand small with red X; big bare hand snaps on "right", burst, sparkles, green check', draw(lt, d, t) {
    K.room('blue');
    snapHand(290, 480, 0.5, { u: 0.8, lotion: 1, mood: 'sad', wl: 420 }); xMark(290, 330, pop(lt, 0.15));
    snapHand(790, 480, 0.5, { u: 0.8, fill: GLOVE, cuff: true, mood: 'sad', wl: 420 }); xMark(790, 330, pop(lt, 0.35));
    const X = 560, Y = 1060, Sc = 1.05, u = snapU(lt, rg);
    snapHand(X, Y, Sc, { u, t, mood: lt > rg ? 'happy' : 'calm', look: [-1, -0.6] });
    const lp = handPt(X, Y, Sc, LAND); K.burst(lp[0], lp[1], 1.3, seg(lt, rg, rg + 0.5)); K.sparkles(lp[0], lp[1] - 40, 1.3, lt > rg ? seg(lt, rg, rg + 0.9) : 0);
    if (lt > rg + 0.1) check(790, 860, pop(lt, rg + 0.1) * 1.3);
  } });
  cue(s0, 'whoosh', { gain: 0.5 }); cue(s0 + 0.15, 'pop', { gain: 0.3 }); cue(s0 + 0.35, 'pop', { gain: 0.3 }); cue(Wd('right', 7), 'pop', { gain: 0.8 }); cue(Wd('right', 7) + 0.05, 'sparkle', { gain: 0.45 }); }

  // 8a · "Snap again." the hero points at you
  { const s0 = cut(8), fe = Wd('Feel', 8) - 0.08;
  add({ id: 'S11', at: s0, cam: [540, 820], zoom: 0.06, note: 'hero grins and points at the viewer on "Snap again"', draw(lt, d, t) {
    K.room('mint');
    gog({ x: 540, y: 1720, s: 1.2, view: 'front', pose: 'point', mood: 'smile', blink: blink(t, 1), tilt: 0.06 * Math.sin(lt * 5) });
  } });
  cue(s0, 'whoosh', { gain: 0.5 }); cue(Wd('Snap', 8), 'pop', { gain: 0.4 });
  // 8b · "Feel where it lands?" back to the frame-0 hand: a glowing target on the palm; the snap lands at the very end (loop)
  add({ id: 'S12', at: fe, cam: [560, 760], zoom: 0.03, note: 'the frame-0 hand cocked, glowing target where it lands; snaps at the very end = frame 0', draw(lt, d, t) {
    const sl = END - fe - 0.12, u = snapU(lt, sl, 0.06);
    K.room('blue');
    snapHand(HX, HY, HS, { u, t, glow: lt < sl ? seg(lt, 0, 0.25) : 0, mood: lt >= sl ? 'ow' : 'calm', look: [-1, -0.6] });
    if (u > 0.9) K.speedLines(LP[0] - 150, LP[1] - 40, 90, 3, 36);
    K.burst(LP[0], LP[1], 1.5, lt >= sl ? Math.min(0.29, seg(lt, sl, sl + 0.5)) : 0);
    if (lt >= sl) bigWord('POP!', 700, 330, 0.95, P.butter);
  } });
  cue(END - 0.12, 'pop', { gain: 0.7 }); }

  return { shots: S, cues: CUES };
}
