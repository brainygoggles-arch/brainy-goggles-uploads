// WHY DOES HITTING YOUR FUNNY BONE ZAP YOUR PINKY? You bonk your elbow; your pinky zings. Your funny bone isn't a bone: it's a
// wire, a big nerve running through your elbow with just skin on top. Bonk: it gets squished against the bone. That wire carries
// feeling from your pinky, so your brain feels the hit way out there. Feel the bump inside your elbow: the wire hides behind it.
// The zing fades in minutes. Opening style "object": frame 0 = a big doodle arm, elbow slamming a table corner, the pinky zapping.
// The last shot swings the arm back toward the table and ends on the frame-0 picture (loop).
import { ctx, clamp, lerp, seg, eo, eio, eob, L, Wd, T, TAU, rnd } from './core/lib.js';
import * as K from './core/kit.js';
import * as A from './core/acts.js';
import { gog } from './core/gog.js';
const { P } = K, INK = '#141414';
const XRAY = '#DDF2FF', GOLD = '#FFD43B', GOLD_L = '#FFE98A', BONE = '#FFFDF4', SKIN = '#FFC9B8', FLESH = '#FFE6DC';
const st = (w = K.LW, c = INK) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
const fl = (c) => { ctx.fillStyle = c; ctx.fill(); };
const at = (x, y, s, r, f) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s); f(); ctx.restore(); };
const add2 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const nrm = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };

/** a cute prop face; s 1 = eyes 88 px apart */
function face(x, y, s, mood = 'calm', look = [0, 0]) {
  at(x, y, s, 0, () => {
    const lx = look[0] * 7, ly = look[1] * 5;
    for (const sx of [-1, 1]) {
      const ex = sx * 44;
      if (mood === 'happy') { ctx.beginPath(); ctx.arc(ex, 6, 13, Math.PI * 1.1, Math.PI * 1.9); st(8); }
      else if (mood === 'dizzy') { for (const q of [1, -1]) { ctx.beginPath(); ctx.moveTo(ex - 12, -12 * q); ctx.lineTo(ex + 12, 12 * q); st(7); } }
      else if (mood === 'sneaky') { ctx.beginPath(); ctx.moveTo(ex - 14, -2); ctx.lineTo(ex + 14, -2); st(7); K.circ(ex + 6 * look[0], 6, 8, INK, 0); }
      else { const r = mood === 'shock' ? 18 : 14; K.circ(ex + lx, ly, r, INK, 0); K.circ(ex + lx - 5, ly - 5, r * 0.32, '#fff', 0); }
      K.ell(sx * 78, 30, 18, 11, '#FF8FA0', 0);
    }
    ctx.beginPath();
    if (mood === 'happy') { ctx.moveTo(-26, 26); ctx.quadraticCurveTo(0, 62, 26, 26); ctx.closePath(); fl('#7A2A2E'); st(7); }
    else if (mood === 'shock' || mood === 'dizzy') { ctx.ellipse(0, 42, 15, 20, 0, 0, TAU); fl('#7A2A2E'); st(6); }
    else if (mood === 'sad') { ctx.moveTo(-20, 46); ctx.quadraticCurveTo(0, 28, 20, 46); st(7); }
    else if (mood === 'cheeky' || mood === 'sneaky') { ctx.moveTo(-22, 30); ctx.quadraticCurveTo(6, 52, 28, 24); st(7); }
    else { ctx.moveTo(-18, 32); ctx.quadraticCurveTo(4, 48, 22, 30); st(7); }
  });
}
/** yellow lightning zaps around a point; k 0..1 strength, t animates */
function zaps(x, y, r, k, t) {
  if (k <= 0) return;
  for (let i = 0; i < 6; i++) {
    const a = i * TAU / 6 + Math.sin(t * 7 + i) * 0.25, f = 0.6 + 0.4 * Math.sin(t * 23 + i * 2);
    const u = [Math.cos(a), Math.sin(a)], n = [-u[1], u[0]], p0 = [x + u[0] * r, y + u[1] * r], len = 80 * k * f;
    const pts = [p0, add2(add2(p0, u, len * 0.4), n, 16), add2(add2(p0, u, len * 0.6), n, -16), add2(p0, u, len)];
    K.line(pts, 20, INK); K.line(pts, 9, GOLD);
  }
}
/** partial polyline to fraction p */
function part(pts, p) {
  const seglen = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1])), tot = seglen.reduce((a, b) => a + b, 0);
  let left = clamp(p) * tot; const out = [pts[0]];
  for (let i = 0; i < seglen.length; i++) {
    if (left >= seglen[i]) { out.push(pts[i + 1]); left -= seglen[i]; continue; }
    const u = left / seglen[i]; out.push([lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u)]); break;
  }
  return out;
}
/** the doodle arm in the hero's look. S shoulder, E elbow, H wrist; ps = side of the pinky (+1/-1).
 *  o: { w, xray, pinky 0..1 glow, ring 0..1, wire 0..1 drawn, dot -1 or 0..1 (a glow running pinky->shoulder),
 *       pmood (pinky face or null), bump 0..1 (gold ring at the inner elbow), t } */
function arm(S, E, H, ps = 1, o = {}) {
  const w = o.w ?? 120, d = nrm(sub(H, E)), n = [-d[1] * ps, d[0] * ps], du = nrm(sub(E, S)), nu = [-du[1] * ps, du[0] * ps];
  const Pc = add2(H, d, 0.5 * w), pr = 0.6 * w, fw = 0.27 * w;
  const fingers = [-0.42, -0.14, 0.14, 0.42].map((off, i) => { const b = add2(add2(Pc, d, 0.42 * w), n, off * w), len = (i === 3 ? 0.6 : i === 0 ? 0.72 : 0.85) * w; return [b, add2(b, d, len)]; });
  const tb = add2(Pc, n, -0.55 * w), thumb = [tb, add2(add2(tb, d, 0.45 * w), n, -0.45 * w)];
  const fill = o.xray ? XRAY : '#FFFFFF';
  for (const pass of [0, 1]) {
    const c = pass ? fill : INK, e = pass ? 0 : 13;
    K.line([S, E, H], w + e, c); K.circ(Pc[0], Pc[1], pr + e / 2, c, 0);
    for (const f of fingers) K.line(f, fw + e, c);
    K.line(thumb, fw + e, c);
  }
  if (o.pinky > 0) { ctx.globalAlpha = o.pinky; K.line(fingers[3], fw, GOLD); ctx.globalAlpha = 1; }
  if (o.ring > 0) { ctx.globalAlpha = o.ring; K.line(fingers[2].map((q) => add2(q, n, fw * 0.24)), fw * 0.5, GOLD); ctx.globalAlpha = 1; }
  if (o.xray) {
    const bone = (pts, ww) => { K.line(pts, ww + 8, '#9FC7DE'); K.line(pts, ww, BONE); };
    bone([add2(S, du, 30), add2(E, du, -18)], 0.3 * w); bone([add2(E, d, 18), add2(H, d, -10)], 0.24 * w);
    const b = add2(E, nu, 0.16 * w); K.circ(b[0], b[1], 0.2 * w, BONE, 4);
  }
  const wire = [add2(S, nu, 0.18 * w), add2(add2(E, nu, 0.32 * w), du, -0.2 * w), add2(add2(E, n, 0.3 * w), d, 0.25 * w), add2(H, n, 0.3 * w), fingers[3][0], add2(fingers[3][1], d, -0.12 * w)];
  if (o.wire > 0) { const pp = part(wire, o.wire); K.line(pp, 0.13 * w + 10, INK); K.line(pp, 0.13 * w, GOLD); }
  if (o.dot >= 0 && o.dot <= 1) { const pp = part([...wire].reverse(), o.dot), q = pp[pp.length - 1]; ctx.globalAlpha = 0.45; K.circ(q[0], q[1], 0.36 * w, GOLD_L, 0); ctx.globalAlpha = 1; K.circ(q[0], q[1], 0.15 * w, '#FFFFFF', 5); }
  if (o.bump > 0) { const b = add2(E, nu, 0.38 * w); ctx.globalAlpha = o.bump; ctx.beginPath(); ctx.arc(b[0], b[1], 0.32 * w * (1 + 0.15 * Math.sin((o.t || 0) * 8)), 0, TAU); st(9, GOLD); ctx.globalAlpha = 1; }
  if (o.pmood) { const m = add2(fingers[3][0], d, 0.36 * w); face(m[0], m[1], fw / 125, o.pmood, o.plook || [0, 0]); }
  return { Pc, pinky: fingers[3][1], elbow: E, bump: add2(E, nu, 0.38 * w), d, n, nu };
}
/** a wooden table corner with a cheeky face; the corner tip is at (x, y) */
function tableCorner(x, y, s, mood = 'cheeky', look = [0, 0]) {
  at(x, y, s, 0, () => {
    K.rrect(-40, 70, 60, 420, 12, P.woodDark);
    K.rrect(-520, 0, 540, 90, 16, P.wood);
    K.rrect(-520, 0, 540, 26, 12, '#DDA66C', 0); ctx.beginPath(); ctx.roundRect(-520, 0, 540, 90, 16); st(K.LW);
    face(-200, 44, 0.42, mood, look);
  });
}
/** a doodle bone with a face */
function boneProp(x, y, s, mood = 'happy', rot = 0) {
  at(x, y, s, rot, () => {
    const parts = () => { ctx.beginPath(); ctx.roundRect(-190, -48, 380, 96, 30); for (const [bx, by] of [[-200, -50], [-200, 50], [200, -50], [200, 50]]) { ctx.moveTo(bx + 62, by); ctx.arc(bx, by, 62, 0, TAU); } };
    parts(); st(K.LW * 2 + 2); parts(); fl(BONE);
    face(0, -4, 0.62, mood, [0, 0.2]);
  });
}
/** cross-section at the elbow: bone below with a groove, the wire (with a face) in it, a thin skin band on top */
function slice(cx, cy, squash = 0, mood = 'calm', skinK = 1) {
  K.rrect(cx - 460, cy - 120, 920, 760, 60, FLESH, 0);
  if (skinK > 0) { ctx.globalAlpha = skinK; K.rrect(cx - 470, cy - 150, 940, 46, 23, SKIN); ctx.globalAlpha = 1; }
  ctx.beginPath(); ctx.moveTo(cx - 420, cy - 40); ctx.lineTo(cx - 130, cy - 40); ctx.arc(cx, cy - 40, 130, Math.PI, 0, true); ctx.lineTo(cx + 420, cy - 40);
  ctx.lineTo(cx + 420, cy + 560); ctx.lineTo(cx - 420, cy + 560); ctx.closePath(); fl(BONE); st(K.LW + 2);
  K.label('BONE', cx + 230, cy + 300, 56, '#9AA3B5');
  const r = 112, ry = r * (1 - 0.45 * squash), rx = r * (1 + 0.3 * squash);
  K.ell(cx, cy - 40 + (r - ry) * 0.9 - 4, rx, ry, GOLD, K.LW + 2);
  face(cx, cy - 50 + (r - ry) * 0.9, 0.8 - 0.1 * squash, mood, [0, -0.4]);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const pop = (lt, at, dur = 0.22) => (lt < at ? 0 : eob(seg(lt, at, at + dur)));
  const blink = (t, k = 0) => { const ph = (t + k * 1.3) % 3.1; return ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0; };
  const F0 = { S: [-260, 640], E: [270, 1060], H: [530, 700], W: 160, TC: [320, 1135] };

  // 1 · frame 0: the elbow slams the table corner (burst, BONK!), the pinky already zaps
  add({ id: 'S01', at: 0, cam: [480, 820], zoom: 0.05, note: 'big doodle arm, elbow on a cheeky table corner, BONK burst, the pinky zapping with a shocked face', draw(lt, d, t) {
    K.room('yellow', 1700); K.windowPane(800, 250, 180, 210);
    const [sx, sy] = A.shake(lt, 9 * clamp(1 - lt / 0.6));
    tableCorner(F0.TC[0] + sx * 0.3, F0.TC[1], 1.15, 'cheeky', [0.4, -0.6]);
    const a = arm(add2(F0.S, [sx, sy]), add2(F0.E, [sx, sy]), add2(F0.H, [sx, sy]), 1, { w: F0.W, pinky: 0.6 + 0.4 * seg(lt, 0, 1), pmood: 'shock', t });
    K.burst(F0.E[0] - 10, F0.E[1] + 50, 1.4, clamp(0.25 + lt / 0.9));
    zaps(a.pinky[0], a.pinky[1], 46, 0.55 + 0.45 * Math.sin(t * 9) ** 2, t);
    if (lt < 1.8) A.tag('BONK!', 640, 1110, 1.0 * pop(lt, 0.0, 0.16));
  } });
  cue(0.0, 'thud', { gain: 0.8 }); cue(0.05, 'boing', { gain: 0.35 });

  // 2 · "Your PINKY zings!": close on the hand, the pinky glows and zaps; the hero (top-left) is shocked
  { const s0 = cut(1);
  add({ id: 'S02', at: s0, cam: [560, 760], zoom: 0.07, note: 'big hand fills the frame, pinky gold with a shocked face, zaps on "PINKY"; hero head top-left in shock', draw(lt, d, t) {
    K.room('yellow', 1800);
    const pk = Wd('PINKY', 1) - s0, z = pop(lt, pk);
    const a = arm([700, 2200], [690, 1700], [640, 1140], -1, { w: 210, pinky: 0.4 + 0.6 * z, pmood: 'shock', plook: [-0.6, 0], t });
    zaps(a.pinky[0], a.pinky[1], 60, z * (0.7 + 0.3 * Math.sin(t * 11)), t);
    A.closeup(250, 420, 120, { view: 'q34', mood: 'shock', look: [1, 0.6], blink: 0 });
    if (z) A.tag('ZING!', 640, 360, 0.85 * z);
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('PINKY', 1), 'zip', { gain: 0.5 }); cue(Wd('zings', 1), 'sparkle', { dur: 0.6, gain: 0.4 }); }

  // 3 · "Because your funny bone isn't a bone.": a happy bone; on "isn't" it gets crossed out and turns sad
  { const s0 = cut(2);
  add({ id: 'S03', at: s0, cam: [540, 780], zoom: 0.06, note: 'a doodle bone with a face, centre; crossed out with NOT A BONE on "isn\'t a bone"; hero sus bottom-left', draw(lt, d, t) {
    A.bg('#EAF1FB', '#D7E4F5');
    const nb = Wd('isn', 2) - s0, k1 = eo(seg(lt, nb + 0.15, nb + 0.4)), k2 = eo(seg(lt, nb + 0.4, nb + 0.65));
    boneProp(540, 720, 1.12, k1 > 0 ? 'sad' : 'happy', 0.08 * Math.sin(lt * 3));
    if (k1 > 0) K.line([[300, 520], [lerp(300, 820, k1), lerp(520, 920, k1)]], 30, INK);
    if (k2 > 0) K.line([[820, 520], [lerp(820, 300, k2), lerp(520, 920, k2)]], 30, INK);
    if (k2 >= 1) K.pill('NOT A BONE', 540, 925, pop(lt, nb + 0.65) * 1.2);
    A.closeup(300, 1110, 115, { view: 'q34', mood: lt < nb ? 'think' : 'sus', look: [1, -0.6], blink: blink(t, 2) });
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('isn', 2) + 0.15, 'slam', { gain: 0.45 }); cue(Wd('isn', 2) + 0.65, 'pop', { gain: 0.4 }); }

  // 4 · "It's a wire.": the arm turns see-through and a gold wire shoots from the shoulder to the pinky on "wire"
  { const s0 = cut(3);
  add({ id: 'S04', at: s0, cam: [540, 800], zoom: 0.06, note: 'see-through arm across the frame, bones pale, the gold wire draws shoulder to pinky on "wire"', draw(lt, d, t) {
    K.room('blue', 1700);
    const wi = Wd('wire', 3) - s0, p = eio(seg(lt, wi - 0.25, wi + 0.4));
    const a = arm([-200, 600], [300, 1000], [560, 640], 1, { w: 165, xray: 1, wire: p, pinky: p > 0.98 ? 1 : 0, pmood: p > 0.98 ? 'shock' : 'calm', t });
    if (p > 0.98) zaps(a.pinky[0], a.pinky[1], 40, 0.5, t);
    if (lt > wi) K.pill('WIRE', 560, 1080, pop(lt, wi) * 1.7);
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('wire', 3) - 0.2, 'zip', { gain: 0.5 }); cue(Wd('wire', 3) + 0.2, 'pop', { gain: 0.4 }); }

  // 5 · "A big nerve runs through your elbow,": close on the see-through elbow; the wire runs past the bony bump; NERVE pill
  { const s0 = cut(4);
  add({ id: 'S05', at: s0, cam: [480, 760], zoom: 0.07, note: 'close see-through elbow, the gold wire past the bony bump, NERVE pill on "nerve", a glow runs along it', draw(lt, d, t) {
    K.room('blue', 1800);
    const nv = Wd('nerve', 4) - s0, el = Wd('elbow', 4) - s0;
    const a = arm([0, -300], [280, 900], [610, 600], 1, { w: 230, xray: 1, wire: 1, dot: seg(lt, nv, el + 0.6), t });
    if (lt > nv) K.pill('NERVE', 540, 1080, pop(lt, nv) * 1.7);
    K.sparkles(a.bump[0], a.bump[1], 1.0, seg(lt, el, el + 0.7));
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('nerve', 4), 'pop', { gain: 0.45 }); cue(Wd('elbow', 4), 'sparkle', { dur: 0.5, gain: 0.35 }); }

  // 6 · "with just skin on top.": cross-section: the wire sits in a groove in the bone, only a thin skin band above it
  { const s0 = cut(5);
  add({ id: 'S06', at: s0, cam: [540, 720], zoom: 0.06, note: 'cross-section: bone with a groove, the wire (face) in it, a thin pink skin band slides on top on "skin"; JUST SKIN pill', draw(lt, d, t) {
    A.bg('#FFF4EC', '#FBE3D6');
    const sk = Wd('skin', 5) - s0;
    slice(540, 640, 0, lt < sk ? 'calm' : 'shock', eo(seg(lt, sk - 0.15, sk + 0.2)));
    if (lt > sk) { K.line([[700, 420], [620, 480]], 8, INK); K.pill('JUST SKIN', 640, 360, pop(lt, sk) * 1.5); }
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('skin', 5), 'pop', { gain: 0.45 }); }

  // 7 · "Bonk! It gets squished against the bone.": the table corner slams down, the wire squashes flat, dizzy
  { const s0 = cut(6);
  add({ id: 'S07', at: s0, cam: [540, 720], zoom: 0.05, note: 'same cross-section, a table corner drops on "Bonk", wire squashed flat and dizzy, burst, shake', draw(lt, d, t) {
    A.bg('#FFF4EC', '#FBE3D6');
    const bk = Wd('Bonk', 6) - s0, sq = Wd('squished', 6) - s0, hit = bk + 0.12;
    const drop = lt < hit ? -700 * (1 - eio(seg(lt, 0, hit))) : 0, [sx, sy] = A.shake(lt, lt > hit && lt < hit + 0.5 ? 10 : 0);
    ctx.save(); ctx.translate(sx, sy);
    const squash = lt < hit ? 0 : eob(seg(lt, hit, hit + 0.25)) * (1 - 0.3 * seg(lt, sq + 0.6, sq + 1.4));
    slice(540, 640, squash, lt < hit ? 'shock' : 'dizzy', 1);
    at(470, 488 + drop, 1, Math.PI, () => tableCorner(0, 0, 0.9, 'cheeky', [0, 0.6]));
    if (lt > hit) K.burst(540, 470, 1.1, seg(lt, hit, hit + 0.7));
    ctx.restore();
    if (lt > sq) A.tag('SQUISH!', 360, 1060, 0.9 * pop(lt, sq));
  } });
  cue(s0, 'whoosh', { gain: 0.35 }); cue(Wd('Bonk', 6) + 0.12, 'thud', { gain: 0.8 }); cue(Wd('squished', 6), 'plop', { gain: 0.5 }); }

  // 8 · "But that wire carries feeling from your pinky.": see-through arm, a glow runs from the pinky up the wire; pinky + half ring glow
  { const s0 = cut(7);
  add({ id: 'S08', at: s0, cam: [540, 760], zoom: 0.06, note: 'see-through arm, gold wire; on "pinky" the pinky and half the ring finger glow gold and a light runs from the pinky up the arm', draw(lt, d, t) {
    K.room('blue', 1700);
    const fe = Wd('feeling', 7) - s0, pk = Wd('pinky', 7) - s0, g = eo(seg(lt, pk - 0.1, pk + 0.25));
    A.closeup(700, 380, 100, { view: 'q34', flip: true, mood: lt < pk ? 'think' : 'smile', look: [-1, 0.3], blink: blink(t, 3) });
    const a = arm([1260, 1500], [760, 1060], [470, 640], -1, { w: 150, xray: 1, wire: 1, pinky: Math.max(0.25 * seg(lt, fe, pk), g), ring: g, dot: lt > pk ? seg(lt, pk, pk + 0.7) : -1, pmood: lt > pk ? 'happy' : 'calm', t });
    if (lt > pk) K.sparkles(a.pinky[0], a.pinky[1], 0.9, seg(lt, pk, pk + 0.8));
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('pinky', 7), 'bell', { gain: 0.4 }); cue(Wd('pinky', 7) + 0.1, 'slide', { dur: 0.6, gain: 0.35 }); }

  // 9 · "So your brain feels the hit way out there!": hero head with a dashed path to his hand; OUCH! lands on the pinky on "there"
  { const s0 = cut(8);
  add({ id: 'S09', at: s0, cam: [540, 760], zoom: 0.06, note: 'hero head top-left thinking, dashed path to a big hand bottom-right, OUCH! on the pinky on "there", hero shocked', draw(lt, d, t) {
    K.room('mint', 1700);
    const br = Wd('brain', 8) - s0, th = Wd('there', 8) - s0, o = pop(lt, th);
    A.closeup(370, 470, 160, { view: 'q34', mood: lt < br ? 'calm' : lt < th ? 'think' : 'shock', look: [1, 0.8], blink: blink(t, 4) });
    const a = arm([900, 2000], [830, 1600], [700, 1080], 1, { w: 170, pinky: o, pmood: lt > th ? 'shock' : 'calm', t });
    ctx.save(); ctx.globalAlpha = seg(lt, br, br + 0.3); K.arc(560, 1000, 360, -2.4, -0.55 - 0.2 * (1 - seg(lt, br, th))); ctx.restore();
    if (o) { zaps(a.pinky[0], a.pinky[1], 44, o * 0.8, t); A.tag('OUCH!', 620, 560, 0.85 * o); }
    if (lt > br && lt < th) K.mark('?', 560, 300, 0.9 * pop(lt, br));
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('brain', 8), 'pop', { gain: 0.35 }); cue(Wd('there', 8), 'zip', { gain: 0.5 }); }

  // 10 · "Feel the bump inside your elbow?": bent arm, a finger from the other hand touches the bony bump; gold ring; TRY IT
  { const s0 = cut(9);
  add({ id: 'S10', at: s0, cam: [500, 760], zoom: 0.06, note: 'bent arm, the other hand\'s finger touches the bump inside the elbow on "bump", gold ring pulses, TRY IT pill; hero smiles top-right', draw(lt, d, t) {
    K.room('yellow', 1700);
    const bp = Wd('bump', 9) - s0, k = eio(seg(lt, 0.05, bp));
    const a = arm([170, -200], [360, 800], [700, 420], -1, { w: 170, bump: seg(lt, bp, bp + 0.2), t });
    const dir = nrm([-0.55, -0.83]), w2 = 120, tip = add2(a.bump, dir, -40 * (1 - k)), wr = add2(tip, dir, -1.72 * w2);
    arm(add2(wr, dir, -900), add2(wr, dir, -420), wr, 1, { w: w2, t });
    if (lt > bp) K.pill('TRY IT', 620, 1080, pop(lt, bp) * 1.7);
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('bump', 9), 'pop', { gain: 0.45 }); }

  // 11 · "The wire hides right behind it.": close see-through elbow, the wire peeks out from behind the bump with a sneaky face
  { const s0 = cut(10);
  add({ id: 'S11', at: s0, cam: [500, 760], zoom: 0.07, note: 'close see-through elbow, the gold wire bulges out from behind the bump with a sneaky face on "hides"', draw(lt, d, t) {
    K.room('blue', 1800);
    const hd = Wd('hides', 10) - s0, be = Wd('behind', 10) - s0;
    const a = arm([150, -300], [470, 880], [1150, 720], 1, { w: 280, xray: 1, wire: 1, t });
    const pk = eob(seg(lt, hd - 0.1, hd + 0.3)), b = a.bump, out = add2(add2(b, a.nu, 150 * pk - 60), [0, -6 * Math.sin(t * 6)]);
    K.circ(b[0], b[1], 0.2 * 280 * 0.8, BONE, 5);
    if (pk > 0) { K.circ(out[0], out[1], 88, GOLD, K.LW + 2); face(out[0], out[1] - 4, 0.85, lt < be ? 'sneaky' : 'happy', [0.8, 0]); }
    if (lt > be) K.mark('!', b[0] + 200, b[1] - 120, 0.9 * pop(lt, be));
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('hides', 10), 'boing', { gain: 0.45 }); }

  // 12 · "The zing fades in minutes.": stopwatch ticks, the pinky's face calms from shock to happy, zaps shrink
  { const s0 = cut(11);
  add({ id: 'S12', at: s0, cam: [540, 760], zoom: 0.05, note: 'big hand, the pinky face goes shock -> happy as the zaps fade, a stopwatch on "minutes"', draw(lt, d, t) {
    K.room('mint', 1800);
    const fd = Wd('fades', 11) - s0, mn = Wd('minutes', 11) - s0, z = 1 - seg(lt, fd, mn + 0.5);
    const a = arm([380, 2200], [380, 1700], [400, 1140], 1, { w: 200, pinky: z, pmood: z > 0.4 ? 'shock' : 'happy', t });
    zaps(a.pinky[0], a.pinky[1], 50, z * 0.9, t);
    const sw = pop(lt, mn - 0.15);
    if (sw) K.stopwatch(630, 560, 2.0 * sw, clamp((lt - mn) / 1.2) * 0.9 * 60, 'MIN');
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('minutes', 11), 'tock', { gain: 0.4 }); cue(Wd('minutes', 11) + 0.4, 'tock', { gain: 0.35 }); }

  // 13 · "What did you bonk yours on?": door edge, chair arm and table corner pop in with cheeky faces; hero asks
  { const s0 = cut(12);
  add({ id: 'S13', at: s0, cam: [540, 800], zoom: 0.05, note: 'hero head centre-top asks; a door edge, a chair arm and a table corner pop in with cheeky faces, one by one', draw(lt, d, t) {
    K.room('yellow', 1700);
    const bk = Wd('bonk', 12) - s0, yo = Wd('yours', 12) - s0;
    A.closeup(540, 430, 150, { mood: lt < bk ? 'smile' : 'sus', look: lt < yo ? [-0.6, 0.6] : [0.6, 0.6], blink: blink(t, 6), tilt: 0.06 * Math.sin(lt * 3) });
    const d1 = pop(lt, 0.15), d2 = pop(lt, bk), d3 = pop(lt, yo);
    if (d1) at(300, 1000, d1, 0, () => { K.rrect(-90, -250, 180, 500, 14, '#9EC9E8'); K.circ(50, 0, 16, GOLD, 5); face(-10, -110, 0.42, 'cheeky', [0.5, 0.4]); });
    if (d2) at(540, 1040, d2, 0, () => { K.rrect(-130, -40, 260, 70, 30, '#E8896B'); K.rrect(-110, 30, 40, 180, 12, '#C96E52'); K.rrect(70, 30, 40, 180, 12, '#C96E52'); face(0, -6, 0.36, 'cheeky', [0, 0.4]); });
    if (d3) tableCorner(800, 1000, 0.7 * d3, 'cheeky', [-0.6, 0.4]);
  } });
  cue(s0, 'whoosh', { gain: 0.4 }); cue(s0 + 0.25, 'pop', { gain: 0.35 }); cue(Wd('bonk', 12), 'pop', { gain: 0.4 }); cue(Wd('yours', 12), 'boing', { gain: 0.4 }); }

  // 14 · "Now you know what's happening when...": the frame-0 room, the arm swings down and ends on the frame-0 pose (loop)
  { const s0 = cut(13);
  add({ id: 'S14', at: s0, cam: [480, 820], zoom: 0.02, note: 'frame-0 room again, the arm swings down toward the corner and arrives on the frame-0 pose at the end: loops into "You BONK your elbow"', draw(lt, d, t) {
    const u = eio(seg(lt, 0.1, d - 0.05)), off = [0, -260 * (1 - u)];
    K.room('yellow', 1700); K.windowPane(800, 250, 180, 210);
    tableCorner(F0.TC[0], F0.TC[1], 1.15, u > 0.6 ? 'cheeky' : 'calm', [0.4, -0.6 - 0.4 * (1 - u)]);
    arm(add2(F0.S, off, 0.3), add2(F0.E, off), add2(F0.H, off, 0.8), 1, { w: F0.W, pmood: 'calm', plook: [0, 0.6], t });
  } });
  cue(s0, 'whoosh', { gain: 0.35 }); }

  return { shots: S, cues: CUES };
}
