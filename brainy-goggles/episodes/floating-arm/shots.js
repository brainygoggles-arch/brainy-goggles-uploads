// THE FLOATING ARM TRICK (Kohnstamm phenomenon): push the backs of your hands out against a door frame for about 30 s,
// step out, and your arms float up by themselves (about 75% of people; De Havas et al. 2017 review). If something blocks
// the rising arm it just waits, and goes on up to the same height when the block is gone (De Havas et al. 2015).
// Scientists still argue where the push comes from (brain, muscle or both: "a hybrid model").
// Opening style "face": frame 0 = the hero right in front of a doorway, arms already up, shocked face, floating.
// Rewatch reason: seamless loop ("Thirty seconds? Step out. Let go." -> "Your arms float up."). Hidden detail: a tiny
// ghost already peeks over his shoulder in frame 0.
import { ctx, clamp, lerp, seg, eo, eio, eob, L, Le, Wd, TAU } from './core/lib.js';
import * as K from './core/kit.js';
import * as A from './core/acts.js';
import { gog } from './core/gog.js';
const { P } = K, INK = '#141414';
const WOOD = '#C98D57', WOODD = '#A8703F', WALL1 = '#EDE6FF', WALL2 = '#D6CBF7', GHOST = '#F3EEFF';
const YEL = '#FFD43B';
const st = (w = K.LW, c = INK) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
const fl = (c) => { ctx.fillStyle = c; ctx.fill(); };
const at = (x, y, s, r, f) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s); f(); ctx.restore(); };

/** dot eyes + mouth for props. mood: happy | wow | sad | sly | laugh | flat | strain */
function face(x, y, s, mood = 'happy', look = [0, 0]) {
  at(x, y, s, 0, () => {
    for (const ex of [-26, 26]) {
      if (mood === 'laugh') { ctx.beginPath(); ctx.arc(ex, 4, 11, Math.PI * 1.1, Math.PI * 1.9); st(6); continue; }
      if (mood === 'strain') { const d = ex < 0 ? 1 : -1; ctx.beginPath(); ctx.moveTo(ex - d * 12, -10); ctx.lineTo(ex + d * 10, 0); ctx.lineTo(ex - d * 12, 10); st(6); continue; }
      ctx.beginPath(); ctx.arc(ex + look[0] * 4, look[1] * 4, mood === 'wow' ? 11 : 9, 0, TAU); fl(INK);
      ctx.beginPath(); ctx.arc(ex + look[0] * 4 - 3, look[1] * 4 - 3, 3.2, 0, TAU); fl('#fff');
      if (mood === 'sly') { ctx.beginPath(); ctx.moveTo(ex - 14, -18 + (ex < 0 ? -4 : 4)); ctx.lineTo(ex + 14, -18 + (ex < 0 ? 4 : -4)); st(5); }
    }
    for (const ex of [-42, 42]) { ctx.beginPath(); ctx.ellipse(ex, 22, 11, 7, 0, 0, TAU); fl('rgba(255,120,140,0.55)'); }
    ctx.beginPath();
    if (mood === 'sad') { ctx.arc(0, 34, 13, 1.15 * Math.PI, 1.85 * Math.PI); st(6); }
    else if (mood === 'wow') { ctx.ellipse(0, 26, 9, 12, 0, 0, TAU); fl(INK); }
    else if (mood === 'laugh') { ctx.moveTo(-22, 14); ctx.quadraticCurveTo(0, 50, 22, 14); ctx.closePath(); fl('#7A2A2E'); st(5); }
    else if (mood === 'sly') { ctx.moveTo(-20, 18); ctx.quadraticCurveTo(6, 34, 24, 12); st(6); }
    else if (mood === 'flat') { ctx.moveTo(-16, 24); ctx.lineTo(16, 24); st(6); }
    else if (mood === 'strain') { ctx.roundRect(-20, 14, 40, 18, 6); fl('#fff'); st(5); }
    else { ctx.arc(0, 14, 15, 0.15 * Math.PI, 0.85 * Math.PI); st(6); }
  });
}
/** the hallway wall behind everything */
function wall(a = WALL1, b = WALL2) { A.bg(a, b); }
/** a wooden door frame: posts at x0 and x1, lintel at top y, floor at y1. bend 0..1 bows the posts outward (pushed) */
function doorFrame(x0, x1, top, y1, o = {}) {
  const { bend = 0, shake = 0, mood = null, look = [0, 0], w = 70 } = o;
  const post = (x, dir) => {
    const bx = x + dir * 26 * bend + Math.sin(shake * 80) * 4 * bend;
    ctx.beginPath(); ctx.moveTo(x - w / 2, top); ctx.quadraticCurveTo(bx - w / 2, (top + y1) / 2, x - w / 2, y1);
    ctx.lineTo(x + w / 2, y1); ctx.quadraticCurveTo(bx + w / 2, (top + y1) / 2, x + w / 2, top); ctx.closePath(); fl(WOOD); st();
    ctx.beginPath(); ctx.moveTo(x + dir * w * 0.18, top + 30); ctx.quadraticCurveTo(bx + dir * w * 0.18, (top + y1) / 2, x + dir * w * 0.18, y1 - 30); st(4, WOODD);
  };
  post(x0, -1); post(x1, 1);
  K.rrect(x0 - w / 2 - 24, top - 64, x1 - x0 + w + 48, 76, 14, WOOD);
  if (mood) face((x0 + x1) / 2, top - 26, 0.62, mood, look);
}
/** a cute lilac ghost, centre (x, y), s scale, p 0..1 appear, arms: 'wave' | 'push' | 'none' */
function ghost(x, y, s, t, o = {}) {
  const { p = 1, mood = 'happy', look = [0, 0], arms = 'wave', alpha = 1 } = o;
  if (p <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha = alpha * Math.min(1, p * 1.5);
  at(x, y + Math.sin(t * 3.2) * 10, s * (0.6 + 0.4 * p), Math.sin(t * 2.1) * 0.05, () => {
    if (arms === 'push') { for (const d of [-1, 1]) { const arm = () => { ctx.beginPath(); ctx.moveTo(d * 70, -10); ctx.quadraticCurveTo(d * 110, -60, d * 80, -130); }; arm(); st(30, INK); arm(); st(18, GHOST); } }
    ctx.beginPath(); ctx.moveTo(-100, 90); ctx.lineTo(-100, -20); ctx.bezierCurveTo(-100, -150, 100, -150, 100, -20); ctx.lineTo(100, 90);
    for (let i = 0; i < 4; i++) { const xa = 100 - i * 50, ph = Math.sin(t * 6 + i) * 8; ctx.quadraticCurveTo(xa - 25, 130 + ph, xa - 50, 90); }
    ctx.closePath(); fl(GHOST); st(7);
    ctx.beginPath(); ctx.ellipse(-50, 60, 24, 40, 0.3, 0, TAU); fl('rgba(207,194,245,0.6)');
    if (arms === 'wave') { const wv = Math.sin(t * 9) * 0.35; at(100, 0, 1, -0.6 + wv, () => { ctx.beginPath(); ctx.ellipse(34, 0, 38, 20, 0, 0, TAU); fl(GHOST); st(6); }); }
    face(0, -20, 0.9, mood, look);
  });
  ctx.restore();
}
/** a wooden plank with a face (the block) */
function plank(x, y, s, r, mood = 'sly') {
  at(x, y, s, r, () => { K.rrect(-230, -50, 460, 100, 24, WOOD); ctx.beginPath(); ctx.moveTo(-170, 20); ctx.lineTo(120, 20); st(4, WOODD); face(0, -8, 0.7, mood); });
}
/** rising arrows (float lines) around (x, y) */
function floatLines(x, y, t, k = 1) {
  if (k <= 0) return;
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const ph = (t * 0.9 + i / 3) % 1, yy = y + 90 - ph * 180, xx = x + (i - 1) * 46;
    ctx.globalAlpha = k * Math.sin(ph * Math.PI);
    ctx.beginPath(); ctx.moveTo(xx, yy + 50); ctx.lineTo(xx, yy); st(7);
    ctx.beginPath(); ctx.moveTo(xx - 16, yy + 16); ctx.lineTo(xx, yy); ctx.lineTo(xx + 16, yy + 16); st(7);
  }
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const pop = (lt, at, dur = 0.22) => (lt < at ? 0 : eob(seg(lt, at, at + dur)));
  const blink = (t, k = 0) => { const ph = (t + k * 1.3) % 3.1; return ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0; };
  const hover = (t) => 18 + 14 * Math.sin(t * 2.6);

  const HX = 520, HY = 1530, HS = 1.35;
  // frame 0 and the loop: in front of a doorway, arms already up, floating, shocked; a tiny ghost peeks over his shoulder
  const opening = (lt, t) => {
    wall();
    doorFrame(40, 1040, 260, 1640, { w: 74 });
    ctx.beginPath(); ctx.rect(-300, 1640, 1680, 600); fl('#CDB8F0');
    ghost(790, 800, 0.32, t, { mood: 'sly', look: [-1, 0], arms: 'none', alpha: 0.75 });
    const b = hover(t);
    gog({ x: HX, y: HY, s: HS, pose: 'cheer', mood: 'shock', look: [0, -0.8], blink: blink(t, 1), bob: b });
    floatLines(110, 470 - b, t); floatLines(930, 470 - b, t + 0.4);
  };

  // 1 · "Your arms float up." (S01)  "You're not doing it." close on his face looking up, BY ITSELF? (S01b)
  { const nt = Wd("You're", 0) - 0.06;
  add({ id: 'S01', at: 0, cam: [500, 820], zoom: 0.05, note: 'frame 0: hero in front of a doorway, arms up in cheer pose, shocked, hovering with float arrows by his fists; tiny ghost peeks over his shoulder; pop on FLOAT', draw(lt, d, t) {
    opening(lt, t);
  } });
  cue(0.03, 'whistle', { gain: 0.3, dur: 0.6 }); cue(Wd('FLOAT', 0) - 0.03, 'boing', { gain: 0.45 });
  add({ id: 'S01b', at: nt, cam: [540, 760], zoom: 0.07, note: 'close on the head: eyes up at his own fist, suspicious; BY ITSELF? tag on "not"', draw(lt, d, t) {
    wall('#E6DEFF', '#CFC2F5');
    doorFrame(80, 1000, 260, 1900, { w: 90 });
    const b = hover(t) * 1.4;
    gog({ x: 540, y: 2010, s: 2.0, pose: 'cheer', mood: 'sus', look: [0.8, -1], blink: blink(t, 2), bob: b });
    floatLines(170, 520 - b, t); floatLines(910, 520 - b, t + 0.4);
    A.tag('BY ITSELF?', 540, 1180, pop(lt, Wd('not', 0) - nt - 0.04), YEL);
  } });
  cue(nt, 'whoosh', { gain: 0.4 }); cue(Wd('not', 0) - 0.02, 'pop', { gain: 0.45 }); }

  // 2 · "Stand in a doorway." the hero in the door, hands on both posts (S02); "Push out. Hard." close, posts bow, PUSH! (S02b)
  { const s0 = cut(1), ps = Wd('Push', 1) - 0.06, hd = Wd('Hard', 1);
  add({ id: 'S02', at: s0, cam: [540, 800], zoom: 0.06, note: 'hero steps into a door frame, shrug pose, hands touching both posts; the frame looks down at him', draw(lt, d, t) {
    wall();
    ctx.beginPath(); ctx.rect(-300, 1600, 1680, 600); fl('#CDB8F0');
    const k = eo(seg(lt, 0, 0.35));
    gog({ x: 540, y: 1600, s: 1.32, pose: 'shrug', mood: 'smile', look: [0, -0.3], blink: blink(t, 3), bob: 30 * (1 - k) });
    doorFrame(118, 962, 280, 1600, { w: 80, mood: 'happy', look: [0, 1] });
  } });
  cue(s0, 'whoosh', { gain: 0.45 }); cue(s0 + 0.3, 'step', { gain: 0.4 });
  add({ id: 'S02b', at: ps, cam: [540, 760], zoom: 0.08, note: 'closer: gritted teeth, hands press the posts, the posts bow outward on "Push", shake and a burst at each hand on "Hard"; PUSH! tag', draw(lt, d, t) {
    wall('#E8E0FF', '#D2C6F7');
    const h = Math.max(0, lt - (hd - ps)), sh = h > 0 ? Math.sin(h * 70) * 8 * Math.exp(-h * 2) : 0;
    const bend = eo(seg(lt, 0.05, 0.4)) * (1 + 0.5 * (h > 0 ? 1 : 0));
    gog({ x: 540 + sh, y: 1880, s: 1.75, pose: 'shrug', mood: 'sus', look: [0, 0], blink: 0, squash: h > 0 ? 0.3 : 0.1, fx: () => A.grit() });
    doorFrame(12, 1068, 120, 2100, { w: 90, bend, shake: t, mood: h > 0 ? 'wow' : 'sly', look: [0, 1] });
    if (h > 0) { K.burst(70, 1090, 0.9, seg(h, 0, 0.5)); K.burst(1010, 1090, 0.9, seg(h, 0, 0.5)); }
    A.tag('PUSH!', 540, 330, pop(lt, 0.02) * (h > 0 ? 1.2 : 1), YEL);
  } });
  cue(ps, 'whoosh', { gain: 0.4 }); cue(Wd('Push', 1), 'slide', { dur: 0.5, gain: 0.35 }); cue(hd, 'thud', { gain: 0.55 }); }

  // 3 · "Block them? They just wait."  arms up, a plank with a face lands on his fists; he stops; a WAIT pill with a pause sign
  { const s0 = cut(2), bl = Wd('Block', 2) - s0, wt = Wd('wait', 2) - s0;
  add({ id: 'S03', at: s0, cam: [540, 820], zoom: 0.05, note: 'hero floating (cheer) in a mint hall; a sly plank drops onto his fists on "Block"; he is pressed still, waiting; WAIT pill with a pause sign on "wait"', draw(lt, d, t) {
    wall('#E6FAF0', '#C4EBD6');
    const land = eo(seg(lt, bl, bl + 0.25));
    const b = land < 1 ? hover(t) * (1 - land) + 10 * land : 10;
    gog({ x: 540, y: 1560, s: 1.2, pose: 'cheer', mood: land > 0.9 ? 'sus' : 'shock', look: [0, -1], blink: blink(t, 4), bob: b, squash: land > 0.9 && lt < bl + 0.45 ? 0.35 : 0 });
    if (land <= 0.05) { floatLines(190, 640 - b, t); floatLines(890, 640 - b, t + 0.4); }
    plank(540, lerp(-120, 510, land), 1.35, 0, lt > wt ? 'laugh' : 'sly');
    if (lt > bl + 0.2 && lt < bl + 0.7) K.burst(540, 560, 1, seg(lt, bl + 0.2, bl + 0.7));
    const k = pop(lt, wt - 0.05);
    if (k) { at(540, 1150, k, 0, () => { K.rrect(-210, -70, 420, 140, 40, '#FFFFFF'); ctx.fillStyle = INK; ctx.fillRect(-160, -34, 22, 68); ctx.fillRect(-122, -34, 22, 68); K.label('WAIT', 40, 4, 80); }); }
  } });
  cue(s0, 'whoosh', { gain: 0.45 }); cue(Wd('Block', 2) + 0.2, 'plop', { gain: 0.55 }); cue(Wd('wait', 2) - 0.05, 'tock', { gain: 0.45 }); }

  // 4 · "Move the block, and up they go!"  the plank slides off; he floats up again, happy; UP! on "go"
  { const s0 = cut(3), mv = Wd('Move', 3) - s0, up = Wd('up', 3) - s0;
  add({ id: 'S04', at: s0, cam: [540, 760], zoom: 0.06, note: 'the plank slides away to the right on "Move"/"block"; on "up" the hero rises again (same height as before), happy, float arrows; UP! tag on "go"', draw(lt, d, t) {
    wall('#E6FAF0', '#C4EBD6');
    const off = eio(seg(lt, mv + 0.1, up - 0.05)), rise = eo(seg(lt, up - 0.1, up + 0.6));
    const b = 10 + rise * 150 + rise * 10 * Math.sin(t * 2.6);
    gog({ x: 540, y: 1560, s: 1.2, pose: 'cheer', mood: rise > 0.2 ? 'happy' : 'sus', look: rise > 0.2 ? [0, -0.6] : [0.6, -1], blink: blink(t, 5), bob: b });
    plank(540 + off * 900, 510 - off * 60, 1.35, off * 0.5, off > 0.3 ? 'wow' : 'sly');
    if (rise > 0) { floatLines(190, 640 - b, t, rise); floatLines(890, 640 - b, t + 0.4, rise); }
    A.tag('UP!', 540, 330, pop(lt, Wd('go', 3) - s0 - 0.05), YEL);
  } });
  cue(s0, 'whoosh', { gain: 0.45 }); cue(Wd('Move', 3) + 0.1, 'slide', { dur: 0.5, gain: 0.4 }); cue(Wd('up', 3) - 0.05, 'whistle', { dur: 0.6, gain: 0.35 }); }

  // 5 · "There's a ghost in your shoulder."  dim lilac light; a cute ghost pops out of his shoulder and waves
  { const s0 = cut(4), gh = Wd('ghost', 4) - s0;
  add({ id: 'S05', at: s0, cam: [560, 760], zoom: 0.06, note: 'dim spooky lilac; hero (arms up) looks at his shoulder; on "ghost" a cute ghost pops out of the shoulder and waves; hero shocked', draw(lt, d, t) {
    wall('#C9BCF2', '#9E8FDA');
    A.rays(700, 700, 'rgba(255,255,255,0.12)', 12, t);
    gog({ x: 440, y: 1680, s: 1.4, pose: 'cheer', mood: lt < gh ? 'think' : 'shock', look: lt < gh ? [0.6, 0.2] : [1, -0.2], blink: blink(t, 6), bob: hover(t) });
    const k = eob(seg(lt, gh - 0.05, gh + 0.35));
    ghost(lerp(610, 730, k), lerp(1010, 880, k), 1.0, t, { p: k, mood: 'happy', look: [-0.6, 0] });
    if (lt > gh && lt < gh + 0.6) K.sparkles(790, 740, 1, seg(lt, gh, gh + 0.6));
  } });
  cue(s0, 'whoosh', { gain: 0.45 }); cue(Wd('ghost', 4) - 0.05, 'boing', { gain: 0.5 }); cue(Wd('shoulder', 4), 'sparkle', { dur: 0.6, gain: 0.3 }); }

  // 6 · "It keeps pushing after you stop."  the ghost under his fist pushes it up with both hands; STILL ON; a STOP sign is ignored
  { const s0 = cut(5), kp = Wd('keeps', 5) - s0, sp = Wd('stop', 5) - s0;
  add({ id: 'S06', at: s0, cam: [540, 780], zoom: 0.05, note: 'the ghost braces under his right fist and pushes up (effort face); STILL ON tag on "keeps"; a red STOP sign pops on "stop" and the ghost keeps going', draw(lt, d, t) {
    wall('#D8CCFA', '#B5A6EA');
    const b = hover(t);
    gog({ x: 390, y: 1720, s: 1.45, pose: 'cheer', mood: lt < sp ? 'sus' : 'shock', look: [1, -0.4], blink: blink(t, 7), bob: b });
    ghost(760, 800 - b + Math.sin(t * 9) * 6, 0.85, t, { mood: 'strain', arms: 'push' });
    A.tag('STILL ON', 470, 1170, pop(lt, kp), YEL);
    const k = pop(lt, sp - 0.05);
    if (k) at(190, 1110, k * 0.7, -0.1, () => { ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + TAU / 16; ctx.lineTo(Math.cos(a) * 110, Math.sin(a) * 110); } ctx.closePath(); fl('#E8433A'); st(7); K.label('STOP', 0, 4, 54, '#FFFFFF'); });
  } });
  cue(s0, 'whoosh', { gain: 0.45 }); cue(Wd('keeps', 5), 'pop', { gain: 0.4 }); cue(Wd('stop', 5) - 0.05, 'boing', { gain: 0.45 }); }

  // 7 · "Scientists still argue where it hides."  hero in the think pose; the ghost zips from BRAIN? to MUSCLE? and hides
  { const s0 = cut(6), wh = Wd('where', 6) - s0, hi = Wd('hides', 6) - s0;
  add({ id: 'S07', at: s0, cam: [540, 760], zoom: 0.05, note: 'pale blue: hero thinking; BRAIN? pill above his head, MUSCLE? pill at his shoulder; the ghost zips between them on "where" and hides behind his head on "hides"', draw(lt, d, t) {
    wall('#EAF6FF', '#C7E2F7');
    const b1 = pop(lt, 0.1), b2 = pop(lt, 0.35);
    const z = eio(seg(lt, wh - 0.1, hi - 0.1)), hide = eo(seg(lt, hi - 0.1, hi + 0.3));
    const gx = lerp(lerp(800, 300, z), 700, hide), gy = lerp(lerp(400, 870, z), 560, hide);
    if (hide > 0.5) ghost(gx, gy, 0.55 * (1 - 0.15 * hide), t, { mood: 'sly', look: [-1, 0], arms: 'none' });   // behind his head
    gog({ x: 540, y: 1600, s: 1.3, pose: 'think', mood: 'think', look: [lt < wh ? -0.8 : 0.8, -0.8], blink: blink(t, 8) });
    if (hide <= 0.5) ghost(gx, gy, 0.55, t, { mood: 'sly', look: [-1, 0], arms: 'none' });
    if (b1) K.pill('BRAIN?', 560, 400, b1 * 1.15);
    if (b2) K.pill('MUSCLE?', 300, 1010, b2 * 1.05);
  } });
  cue(s0, 'whoosh', { gain: 0.45 }); cue(s0 + 0.1, 'pop', { gain: 0.35 }); cue(s0 + 0.35, 'pop', { gain: 0.35 }); cue(Wd('where', 6) - 0.1, 'zip', { gain: 0.4 }); cue(Wd('hides', 6) - 0.05, 'plop', { gain: 0.35 }); }

  // 8 · "Three in four people feel it." four heroes in doorways: three float, one shrugs; 3 IN 4.  "Are you one?" close (S08b)
  { const s0 = cut(7), fr = Wd('four', 7) - s0, ar = Wd('Are', 7) - 0.06;
  add({ id: 'S08', at: s0, cam: [540, 800], zoom: 0.04, note: 'four small heroes in a 2x2 grid, each in a mini door frame: three float up (cheer), the bottom-right one shrugs flat; 3 IN 4 tag on "four"', draw(lt, d, t) {
    wall();
    const pos = [[300, 880], [760, 880], [300, 1450], [760, 1450]];
    pos.forEach(([x, y], i) => {
      const k = pop(lt, 0.03 + i * 0.09); if (!k) return;
      doorFrame(x - 190, x + 190, y - 520, y, { w: 34 });
      if (i < 3) gog({ x, y: y - 8, s: 0.6 * k, pose: 'cheer', mood: 'happy', blink: blink(t, i), bob: 16 + 10 * Math.sin(t * 2.6 + i) });
      else gog({ x, y: y - 8, s: 0.6 * k, pose: 'shrug', mood: 'sad', blink: blink(t, i) });
    });
    const k = pop(lt, fr - 0.04); if (k) A.tag('3 IN 4', 540, 1165, k, YEL);
  } });
  cue(s0, 'whoosh', { gain: 0.45 }); for (let i = 0; i < 4; i++) cue(s0 + 0.03 + i * 0.09, 'pop', { gain: 0.22 }); cue(Wd('four', 7), 'bell', { gain: 0.35 });
  add({ id: 'S08b', at: ar, cam: [540, 760], zoom: 0.06, note: 'big hero face, smiling, eyes straight at the viewer; YOU? tag', draw(lt, d, t) {
    wall('#FFF1D6', '#FBDDA3');
    A.rays(540, 760, 'rgba(255,255,255,0.35)', 14, t);
    A.closeup(540, 760, 250, { mood: 'smile', look: [0, 0.1], blink: blink(t, 3), tilt: -0.08 });
    A.tag('YOU?', 540, 1150, pop(lt, Wd('you', 7) - ar - 0.04), YEL);
  } });
  cue(ar, 'whoosh', { gain: 0.4 }); cue(Wd('you', 7) - 0.02, 'pop', { gain: 0.4 }); }

  // 9 · "Thirty seconds?" pushing in the door with a big stopwatch; "Step out." he steps forward; "Let go." -> frame 0 (loop)
  { const s0 = cut(8), sp = Wd('Step', 8) - s0, lg = Wd('Let', 8) - 0.06;
  add({ id: 'S09', at: s0, cam: [540, 800], zoom: 0.05, note: 'hero in the door frame pushing (shrug, gritted teeth); a big stopwatch ticks to 30 on "Thirty"; on "Step" he steps forward out of the frame toward us', draw(lt, d, t) {
    wall();
    ctx.beginPath(); ctx.rect(-300, 1600, 1680, 600); fl('#CDB8F0');
    const out = eio(seg(lt, sp - 0.05, sp + 0.45));
    doorFrame(150, 930, 300, 1600, { w: 80, bend: 0.6 * (1 - out), shake: t, mood: out > 0.5 ? 'wow' : 'sly', look: [0, 1] });
    const sw = Math.min(30, 24 + lt * 14);
    gog({ x: 540, y: lerp(1600, 1700, out), s: lerp(1.2, 1.32, out), pose: 'shrug', mood: out > 0.4 ? 'shock' : 'sus', look: [0, -0.2], blink: 0, bob: 40 * Math.sin(out * Math.PI), fx: out < 0.4 ? () => A.grit() : undefined });
    K.stopwatch(540, 520, 1.25, sw, Math.round(sw) + ' s');
  } });
  cue(s0, 'whoosh', { gain: 0.45 }); for (let i = 0; i < 4; i++) cue(s0 + 0.15 + i * 0.32, 'tock', { gain: 0.35 }); cue(Wd('Step', 8), 'step', { gain: 0.5 });
  add({ id: 'S10', at: lg, cam: [500, 820], zoom: 0.0, note: 'loop: back to the frame-0 picture (arms float up) on "Let go"', draw(lt, d, t) { opening(lt, t); } });
  cue(lg, 'whistle', { gain: 0.3, dur: 0.6 }); }

  return { shots: S, cues: CUES };
}
