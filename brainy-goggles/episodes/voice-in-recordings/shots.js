// WHY DO YOU SOUND SO WEIRD IN VIDEOS? Two voices, two looks: DEEP (fat, indigo, only in your head) and THIN (skinny, coral, what phones get).
import { ctx, clamp, lerp, seg, eo, eio, eob, L, Wd, T } from './core/lib.js';
import * as K from './core/kit.js';
import * as V from './core/voice.js';
import { gog, gogHead } from './core/gog.js';
const { P } = K;

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const pop = (lt, at, dur = 0.2) => (lt < at ? 0 : eob(seg(lt, at, at + dur)));
  const blink = (t, k = 0) => { const ph = (t + k * 1.3) % 3.1; return ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0; };
  const talk = (t) => 0.5 + 0.5 * Math.sin(t * 21) * Math.cos(t * 8.3);
  const wh = (t, g = 0.45) => cue(t, 'whoosh', { gain: g });

  // 0 · you boom "HELLO" at Mom; she has never heard that one
  add({ id: 'S00', at: 0, cam: [480, 760], zoom: 0.07, note: 'living room: hero says a deep HELLO, Mom puzzled, label MOM NEVER HEARD THIS', draw(lt, d, t) {
    V.wall('lilac', 1330); V.frame(850, 470, 170, 200, '#CDE9F7', 0.02); K.rrect(-200, 1130, 1500, 420, 80, '#8FC9B9', 6); K.rrect(-200, 1260, 1500, 500, 60, '#A5D8CA', 6);
    const nv = Wd('never', 0);
    V.mom(820, 905, 1.12, { mood: 'puzzled', look: [-0.9, -0.2], tilt: 0.06 + 0.05 * Math.sin(lt * 5), blink: blink(t, 1) });
    gogHead({ cx: 285, cy: 905, s: 1.72, view: 'q34', mood: 'smile', look: [0.8, 0], talk: talk(t), tilt: 0.03 * Math.sin(t * 9) });
    V.bubble('deep', 400, 430, 1.28 + 0.03 * Math.sin(t * 14), [-10, 205], 'hello', t);
    const k = 1 + 0.08 * (lt > nv ? Math.max(0, 1 - (lt - nv) / 0.3) : 0); V.tag('MOM NEVER HEARD THIS', 530, 205, k, 1.04);
    if (lt > nv) K.mark('?', 1000, 690, pop(lt, nv) * 0.95);
  } });
  cue(0.02, 'boing', { gain: 0.45 }); cue(Wd('never', 0), 'pop');

  // 1 · close: the deep voice rolls round inside your own head
  { const st = cut(1), yo = Wd('you', 1) - st;
  add({ id: 'S01', at: st, cam: [540, 800], zoom: 0.08, note: 'huge head, deep rings swell round it, ONLY YOU HEAR IT on "you"', draw(lt, d, t) {
    V.wall('plum', 2300); V.rings(540, 800, 330, 720, t, 'deep', 4, 1.3);
    gogHead({ cx: 540, cy: 800, s: 2.5, mood: lt > yo ? 'happy' : 'smile', look: [0, 0.1], tilt: 0.07 * Math.sin(t * 8) });
    V.tag('ONLY YOU HEAR IT', 540, 260, pop(lt, yo - 0.05), 1.2);
  } });
  wh(st); cue(Wd('you', 1), 'pop'); }

  // 2 · the video: skinny little voice, you cringe
  { const st = cut(2), we = Wd('weird', 2) - st;
  add({ id: 'S02', at: st, cam: [600, 720], zoom: 0.08, note: 'big phone plays your clip, thin hello squeaks out, hero cringes', draw(lt, d, t) {
    V.wall('peach', 1560);
    V.phone(700, 720, 1.42, 0.05 + 0.012 * Math.sin(t * 34), () => { gogHead({ cx: 0, cy: -20, s: 0.92, mood: 'smile', talk: talk(t), tilt: 0.05 * Math.sin(t * 9) }); V.playbar(270, 0.2 + lt * 0.22); });
    V.wave([520, 420], [120, 250], eo(seg(lt, 0.05, 0.5)), 'thin', t, 1.1);
    V.bubble('thin', 300, 590, 1.25 * pop(lt, 0.15), [150, 60], 'hello', t);
    gogHead({ cx: 225, cy: 1010, s: 1.36, pose: 'shocked', mood: lt > we ? 'sad' : 'sus', look: [0.9, lt > we ? -0.4 : 0.2], blink: blink(t, 2) });
  } });
  wh(st); cue(st + 0.15, 'whistle', { gain: 0.25 }); }

  // 3 · wait: that thin one is what she hears
  { const st = cut(3);
  add({ id: 'S03', at: st, cam: [540, 800], zoom: 0.09, note: 'hero shock close-up, thin wave crosses past his face', draw(lt, d, t) {
    V.wall('lemon', 2300); V.wave([1150, 330], [-80, 330], eo(seg(lt, 0, 0.5)), 'thin', t, 1.5);
    gogHead({ cx: 540, cy: 800, s: 2.3, mood: 'shock', look: [0.7 * Math.sin(lt * 4), -0.8], tilt: -0.05, squash: -0.5 * (1 - eo(seg(lt, 0, 0.25))) });
    K.mark('!', 900, 520, pop(lt, 0.12) * 1.3);
  } });
  wh(st); cue(st + 0.12, 'boing', { gain: 0.5 });
  const sb = Wd('what', 3) - 0.06, sh = Wd('she', 3) - sb;
  add({ id: 'S03b', at: sb, cam: [600, 800], zoom: 0.07, note: 'Mom gets the thin hello, MOM HEARS THIS on "she"', draw(lt, d, t) {
    V.wall('lilac', 1500); V.frame(170, 420, 230, 190, '#FFE3C4', -0.03);
    V.mom(620, 800, 1.75, { mood: lt > sh ? 'happy' : 'smile', look: [-0.9, 0], tilt: -0.05 + 0.04 * Math.sin(t * 6) });
    V.wave([-60, 850], [330, 850], eo(seg(lt, 0, 0.3)), 'thin', t, 1.5); V.bubble('thin', 190, 660, 1.2 * pop(lt, 0.05), [-60, 120], 'hello', t);
    V.tag('MOM HEARS THIS', 540, 235, pop(lt, sh - 0.04), 1.25);
  } });
  wh(sb, 0.3); cue(Wd('she', 3), 'pop'); }

  // 4 + 5 + 6 · the test: plug your ears, say hello, BOOM
  { const st = cut(4), ea = Wd('ears', 4) - st;
  add({ id: 'S04', at: st, cam: [540, 800], zoom: 0.05, note: 'fingers go into his ears on "ears", TRY IT', draw(lt, d, t) {
    V.wall('mint', 2300); V.tiles(2300); const p = eio(seg(lt, 0.02, ea + 0.12));
    gogHead({ cx: 540, cy: 780, s: 2.05, mood: 'smile', look: [0, 0.1], armsUp: true, over: V.plug(p), squash: 0.3 * pop(lt, ea + 0.1) * (1 - seg(lt, ea + 0.2, ea + 0.4)) });
    V.tag('TRY IT NOW', 540, 265, 1 + 0.04 * Math.sin(t * 12), 1.25);
  } });
  wh(st); cue(st + ea + 0.1, 'plop', { gain: 0.8 }); }
  { const st = cut(5), he = Wd('hello', 5) - st;
  add({ id: 'S05', at: st, cam: [540, 820], zoom: 0.08, note: 'ears plugged, mouth opens, HELLO grows on "hello"', draw(lt, d, t) {
    V.wall('mint', 2300); V.tiles(2300); const on = lt > he; if (on) V.rings(540, 860, 300, 760, t, 'deep', 3, 1.8);
    const a = on ? 1 : 0; gogHead({ cx: 540 + a * 5 * Math.sin(t * 60), cy: 870, s: 2.2, mood: on ? 'smile' : 'calm', talk: on && lt < he + 0.55 ? talk(t) : null, armsUp: true, over: V.plug(1) });
    V.bubble('deep', 540, 345, 1.45 * pop(lt, he - 0.03, 0.28), [0, 190], 'hello', t);
  } });
  wh(st, 0.3); cue(Wd('hello', 5), 'thud', { gain: 0.8 }); }
  { const st = cut(6), bo = Wd('boom', 6) - st;
  add({ id: 'S06', at: st, cam: [540, 800], zoom: 0.14, note: 'on "boom" the whole head shakes, rays, shock face', draw(lt, d, t) {
    V.wall('plum', 2300); const on = lt > bo ? 1 : 0, u = seg(lt, bo, bo + 0.35);
    ctx.save(); ctx.translate(540, 800); ctx.rotate(t * 0.25); ctx.fillStyle = 'rgba(255,255,255,0.28)'; for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(1500, -150); ctx.lineTo(1500, 150); ctx.fill(); } ctx.restore();
    V.rings(540, 800, 330, 900, t, 'deep', 4, 1 + on);
    const sh = on * 16 * (1 - 0.6 * u); gogHead({ cx: 540 + sh * Math.sin(t * 75), cy: 800 + sh * Math.cos(t * 63), s: 2.35 + 0.15 * on * eo(u), mood: on ? 'shock' : 'sus', look: on ? [0, 0] : [0.6 * Math.sin(lt * 9), 0.25], armsUp: true, over: V.plug(1) });
  } });
  wh(st, 0.3); cue(Wd('boom', 6), 'slam', { gain: 0.8 }); }

  // 7 + 8 · it came through your skull (see-through head)
  { const st = cut(7);
  add({ id: 'S07', at: st, cam: [540, 800], zoom: 0.1, note: 'head turns see-through: voice rises from the throat', draw(lt, d, t) {
    V.wall('sky', 2300); gogHead({ cx: 540, cy: 770, s: 2.25, inside: V.xray(0, t, seg(lt, 0, 0.3)) });
    V.rings(540, 1150, 8, 110, t, 'deep', 2, 1.5);
  } });
  wh(st); cue(st + 0.1, 'bubbles', { dur: 0.8, gain: 0.3 }); }
  { const st = cut(8), sk = Wd('skull', 8) - st;
  add({ id: 'S08', at: st, cam: [540, 780], zoom: 0.1, note: 'closer: skull glows and buzzes on "skull"', draw(lt, d, t) {
    V.wall('sky', 2300); const g = lt > sk ? 1 : 0; if (g) V.rings(540, 760, 400, 760, t, 'deep', 3, 1.8);
    gogHead({ cx: 540 + g * 5 * Math.sin(t * 66), cy: 760, s: 2.85, inside: V.xray(g, t, 1), tilt: 0.03 * Math.sin(t * 5) });
  } });
  wh(st, 0.3); cue(Wd('skull', 8), 'thud', { gain: 0.9 }); }

  // 9 + 10 · two ways to your ear: air and bone
  const route = (pts, p, col, w, t) => { const n = Math.max(2, Math.round(pts.length * p)); for (const [lw, c] of [[w + 12, P.ink], [w, col]]) { ctx.beginPath(); pts.slice(0, n).forEach((q, i) => (i ? ctx.lineTo(...q) : ctx.moveTo(...q))); ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); } };
  const bez = (a, b, c, d, amp, n, t, sp) => { const o = []; for (let i = 0; i <= 300; i++) { const u = i / 300, v = 1 - u, x = v * v * v * a[0] + 3 * v * v * u * b[0] + 3 * v * u * u * c[0] + u * u * u * d[0], y = v * v * v * a[1] + 3 * v * v * u * b[1] + 3 * v * u * u * c[1] + u * u * u * d[1]; const dx = 3 * v * v * (b[0] - a[0]) + 6 * v * u * (c[0] - b[0]) + 3 * u * u * (d[0] - c[0]), dy = 3 * v * v * (b[1] - a[1]) + 6 * v * u * (c[1] - b[1]) + 3 * u * u * (d[1] - c[1]), l = Math.hypot(dx, dy) || 1, k = amp * Math.sin(u * n * Math.PI * 2 - t * sp) * Math.min(1, u * 8, (1 - u) * 8); o.push([x - dy / l * k, y + dx / l * k]); } return o; };
  const ways = (s, cx, cy, pa, pb, t) => {   // mouth (right) → round the outside to the ear (left) / straight through the head
    const R = 133 * s, m = [cx + R * 0.52, cy + R * 0.52], ear = [cx - R * 0.72, cy + R * 0.12];
    if (pb > 0) route(bez(m, [cx + R * 0.3, cy + R * 0.95], [cx - R * 0.3, cy + R * 0.75], ear, 24, 2, t, 11), pb, V.DEEP, 44, t);
    if (pa > 0) route(bez(m, [cx + R * 2.9, cy - R * 1.0], [cx - R * 1.6, cy - R * 2.9], [cx - R * 1.04, cy + R * 0.1], 17, 19, t, 22), pa, V.THIN, 11, t);
  };
  { const st = cut(9);
  add({ id: 'S09', at: st, cam: [540, 800], zoom: 0.05, note: 'hero talks; the air path curls from mouth to ear', draw(lt, d, t) {
    V.wall('peach', 2300); gogHead({ cx: 500, cy: 800, s: 2.1, view: 'q34', mood: 'smile', talk: talk(t), look: [0.6, 0] }); ways(2.1, 500, 800, eio(seg(lt, 0.1, 0.65)), 0, t);
    V.tag('AIR', 560, 300, pop(lt, 0.4), 1.25);
  } });
  wh(st); cue(st + 0.3, 'pop'); }
  { const st = cut(10), bn = Wd('bones', 10) - st;
  add({ id: 'S10', at: st, cam: [480, 760], zoom: 0.07, note: 'the second path: fat wave straight through the head on "bones"', draw(lt, d, t) {
    V.wall('sky', 2300); gogHead({ cx: 520, cy: 830, s: 2.3, view: 'q34', mood: lt > bn ? 'shock' : 'smile', talk: lt > bn + 0.3 ? null : talk(t), look: [0.2, 0.9] }); ways(2.3, 520, 830, 1, eio(seg(lt, bn - 0.05, bn + 0.5)), t);
    V.tag('AIR', 580, 285, 1, 1.15); V.tag('BONE', 300, 1140, pop(lt, bn), 1.3);
  } });
  wh(st, 0.35); cue(Wd('bones', 10), 'pop'); cue(Wd('carry', 10), 'slide', { dur: 0.6, gain: 0.5 }); }

  // 11 · bone makes it deeper: skull as a bass speaker
  { const st = cut(11), bn = Wd('bone', 11) - st, dp = Wd('deeper', 11) - st;
  add({ id: 'S11', at: st, cam: [560, 760], zoom: 0.07, note: 'thin goes into the skull, fat HELLO comes out on "deeper"', draw(lt, d, t) {
    V.wall('rose', 1500); const on = seg(lt, dp - 0.1, dp + 0.2);
    V.wave([-60, 900], [330, 900], eo(seg(lt, 0, 0.35)), 'thin', t, 1.5); if (on > 0) { V.rings(560, 880, 300, 720, t, 'deep', 3, 1.7); }
    V.skull(560, 880, 1.6, t, 0.25 + on);
    V.wave([850, 900], [1180, 900], on, 'deep', t, 1.3);
    V.bubble('deep', 560, 350, 1.45 * pop(lt, dp - 0.04, 0.3), [0, 190], 'hello', t); if (lt < dp - 0.04) V.bubble('thin', 250, 620, 1.3 * pop(lt, 0.08), [-60, 130], 'hello', t);
  } });
  wh(st); cue(Wd('deeper', 11), 'thud', { gain: 0.9 }); }

  // 12 · the phone never gets the bone part
  { const st = cut(12), nv = Wd('never', 12) - st;
  add({ id: 'S12', at: st, cam: [600, 760], zoom: 0.07, note: 'phone shakes its head; the fat wave is stopped with a red cross on "never"', draw(lt, d, t) {
    V.wall('lemon', 1560); gogHead({ cx: 170, cy: 880, s: 1.75, view: 'q34', mood: 'smile', talk: talk(t), look: [0.9, 0] });
    V.phone(840, 790, 1.32, lt > nv ? 0.06 * Math.sin((lt - nv) * 16) * Math.max(0.15, 1 - (lt - nv)) : 0, () => {
      for (const e of [-1, 1]) { K.ell(e * 62, -70, 17, 25 * (1 - blink(t, 4)), P.ink, 0); K.line([[e * 62 - 22, -116 - e * 9], [e * 62 + 22, -116 + e * 9]], 8); ctx.globalAlpha = 0.8; K.ell(e * 100, -10, 22, 12, P.blush, 0); ctx.globalAlpha = 1; }
      ctx.beginPath(); ctx.moveTo(-26, 30); ctx.quadraticCurveTo(0, 6, 26, 30); ctx.lineWidth = 8; ctx.strokeStyle = P.ink; ctx.lineCap = 'round'; ctx.stroke();
    }, { bg: '#E4F6F4' });
    V.wave([350, 1090], [590, 1090], eo(seg(lt, 0, 0.3)), 'thin', t, 1.4); V.wave([60, 500], [575, 500], eo(seg(lt, 0.05, 0.45)), 'deep', t, 1.25);
    V.cross(500, 500, pop(lt, nv) * 1.15); V.tag('NO BONE SOUND', 540, 215, pop(lt, Wd('part', 12) - st - 0.3), 1.15);
  } });
  wh(st); cue(Wd('never', 12), 'thud', { gain: 0.6 }); cue(Wd('part', 12) - 0.3, 'pop'); }

  // 13 · so the video you is thinner … and higher
  { const st = cut(13), th = Wd('thinner', 13) - st, hi = Wd('higher', 13) - st;
  add({ id: 'S13', at: st, cam: [540, 800], zoom: 0.03, note: 'full-screen video: he squeezes thin on "thinner", shoots up on "higher"', draw(lt, d, t) {
    V.wall('peach', 1640); const a = eob(seg(lt, th, th + 0.25)), b = eob(seg(lt, hi, hi + 0.3)), sx = lerp(1, 0.5, a), sy = lerp(1, 1.18, a);
    V.wave([-60, lerp(1120, 480, b)], [1140, lerp(1120, 480, b)], eo(seg(lt, 0, 0.4)), 'thin', t, 1.6);
    ctx.save(); ctx.translate(540, 900 - 190 * b); ctx.scale(sx, sy); gogHead({ cx: 0, cy: 0, s: 1.95, mood: a > 0.5 ? 'shock' : 'smile', talk: lt < th ? talk(t) : null, look: [0, b > 0.3 ? 0.9 : 0] }); ctx.restore();
    ctx.save(); ctx.translate(540, 0); V.playbar(1780, 0.3 + lt * 0.2, 860); ctx.restore(); K.rrect(60, 130, 190, 84, 24, P.red); K.label('REC', 172, 174, 44, '#fff'); K.circ(98, 172, 11, '#fff', 0);
    V.bubble('thin', 850, 440 - 120 * b, 1.2 * pop(lt, th), [-125, 100], 'hello', t);
  } });
  wh(st); cue(Wd('thinner', 13), 'zip', { gain: 0.5 }); cue(Wd('higher', 13), 'whistle', { gain: 0.35 }); }

  // 14 · that voice you hate
  { const st = cut(14);
  add({ id: 'S14', at: st, cam: [520, 780], zoom: 0.09, note: 'facepalm close-up next to the phone', draw(lt, d, t) {
    V.wall('sky', 1640); V.phone(890, 1010, 0.95, 0.16, () => { gogHead({ cx: 0, cy: 0, s: 0.9, mood: 'happy', tilt: 0.1 * Math.sin(t * 9) }); V.playbar(270, 0.6 + lt * 0.2); }); V.wave([780, 620], [1140, 520], 1, 'thin', t, 1.2);
    gogHead({ cx: 400, cy: 760, s: 2.15, pose: 'facepalm', mood: 'sad', look: [0.3, 0.6], squash: -0.4 * (1 - eo(seg(lt, 0, 0.3))), lean: 0.02 * Math.sin(t * 5) });
  } });
  wh(st); cue(st + 0.1, 'plop', { gain: 0.6 }); }

  // 15 · Mom loves it
  { const st = cut(15), mm = Wd('your', 15) - 0.06, lv = Wd('loves', 15);
  add({ id: 'S15', at: st, cam: [540, 800], zoom: 0.08, note: 'hero peeks up, the phone message flies off with a small heart', draw(lt, d, t) {
    V.wall('lemon', 2300); const u = eio(seg(lt, 0.35, 1.05)); gogHead({ cx: 370, cy: 850, s: 2.1, view: 'q34', mood: lt > 0.5 ? 'smile' : 'think', look: [0.9, -0.2 - 0.6 * u], blink: blink(t, 1) });
    V.bubble('thin', lerp(872, 840, u), lerp(1050, 330, u), 1.15, [-150, 110], 'hello', t); V.heart(lerp(985, 960, u), lerp(975, 250, u), 1.1 * pop(lt, 0.45));
  } });
  wh(st, 0.35);
  add({ id: 'S15b', at: mm, cam: [540, 800], zoom: 0.08, note: 'Mom hugs the phone, heart eyes on "loves"', draw(lt, d, t) {
    V.wall('rose', 1560); const on = lt > lv - mm;
    [60, 250, 150, 700, 1020, 860].forEach((hx, i) => { const u = seg(lt, lv - mm + i * 0.07, lv - mm + 0.85 + i * 0.07); if (u > 0 && u < 1) V.heart(hx, 760 - 560 * eo(u) - (i % 2) * 70, (1 + 0.35 * (i % 3)) * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.1))); });
    V.mom(470, 800, 1.7, { mood: on ? 'love' : 'happy', tilt: 0.1 + 0.03 * Math.sin(t * 5) });
    V.phone(850, 880, 0.92, 0.12 + 0.03 * Math.sin(t * 5), () => { gogHead({ cx: 0, cy: 0, s: 0.9, mood: 'smile', talk: talk(t) }); V.playbar(270, 0.4 + lt * 0.2); }); V.sleeve([1040, 2100], [985, 1270], 1.25); V.sleeve([420, 2100], [670, 1270], 1.25);
  } });
  wh(mm, 0.3); cue(lv, 'sparkle', { dur: 0.7, gain: 0.5 }); }

  // 16 · which one is the real you? (ends where the film starts: the deep HELLO)
  { const st = cut(16), re = Wd('real', 16) - st;
  add({ id: 'S16', at: st, cam: [540, 800], zoom: 0.05, note: 'shrug between the deep bubble (HEAD) and the thin one (PHONE)', draw(lt, d, t) {
    V.wall('lilac', 1500); const side = lt < 0.55 ? -1 : lt < re ? 1 : 0;
    gogHead({ cx: 540, cy: 900, s: 1.75, pose: 'shrug', mood: side ? 'think' : 'smile', look: [side * 1, side ? -0.15 : 0], tilt: 0.06 * side, blink: side ? 0 : blink(t, 0) });
    const kd = 0.92 * (side < 0 ? 1.08 : 1), kt = 1.2 * (side > 0 ? 1.12 : 1);
    V.bubble('deep', 290, 450, kd * pop(lt, 0), [70, 180], 'hello', t); V.bubble('thin', 830, 460, kt * pop(lt, 0.3), [-50, 135], 'hello', t);
    V.tag('IN YOUR HEAD', 290, 260, pop(lt, 0.08), 0.92); V.tag('ON VIDEO', 830, 275, pop(lt, 0.55), 0.92);
  } });
  wh(st); cue(st + 0.1, 'pop', { gain: 0.6 }); cue(st + 0.55, 'pop', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
