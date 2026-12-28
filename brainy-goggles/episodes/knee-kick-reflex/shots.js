// YOUR LEG KICKS BY ITSELF. Tap just under your kneecap: the leg kicks and your brain never decided it. The message
// only goes to your back (spinal cord) and turns straight around to the thigh muscle, in about 15-30 thousandths of a
// second, while a choice takes about 130-200 (Backyard Brains). Hook your fingers and pull (Jendrassik): the kick gets
// bigger, because a busy brain stops getting in the way (Cleveland Clinic, MSD Manual).
// Opening style "object" (try-in-3s): frame 0 = one huge doodle leg mid-kick, the little hammer just tapped, burst.
// Loop: the last shot returns to the frame-0 picture.
import { ctx, clamp, lerp, seg, eo, eio, eob, L, Le, Wd, TAU, rnd, T } from './core/lib.js';
import * as K from './core/kit.js';
import * as A from './core/acts.js';
import { gog } from './core/gog.js';
const { P } = K, INK = '#141414';
const RUB = '#FF9F68', SIG = '#FFD43B', NERVE = '#FFE58A', BONE = '#F4ECDD', BONED = '#D9CBB0', CHAIR = '#9FD3B5';
const st = (w = K.LW, c = INK) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
const fl = (c) => { ctx.fillStyle = c; ctx.fill(); };
const at = (x, y, s, r, f) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s); f(); ctx.restore(); };

/** dot eyes + mouth for props. mood: happy | sad | sly | wow | strain | yell */
function face(x, y, s, mood = 'happy', rot = 0) {
  at(x, y, s, rot, () => {
    for (const ex of [-17, 17]) {
      if (mood === 'strain') { const d = ex < 0 ? 1 : -1; ctx.beginPath(); ctx.moveTo(ex - 8 * d, -7); ctx.lineTo(ex + 7 * d, 0); ctx.lineTo(ex - 8 * d, 7); st(5); continue; }
      ctx.beginPath(); ctx.arc(ex, 0, mood === 'wow' || mood === 'yell' ? 8 : 6.5, 0, TAU); fl(INK); ctx.beginPath(); ctx.arc(ex - 2, -2.5, 2.4, 0, TAU); fl('#fff');
    }
    ctx.beginPath();
    if (mood === 'sad') ctx.arc(0, 26, 10, 1.15 * Math.PI, 1.85 * Math.PI);
    else if (mood === 'wow') ctx.ellipse(0, 20, 7, 9, 0, 0, TAU);
    else if (mood === 'yell') { ctx.ellipse(0, 24, 13, 15, 0, 0, TAU); ctx.fillStyle = '#7A2B3A'; ctx.fill(); }
    else if (mood === 'sly') { ctx.moveTo(-10, 16); ctx.quadraticCurveTo(4, 24, 13, 12); }
    else if (mood === 'strain') { ctx.moveTo(-12, 18); ctx.lineTo(12, 18); }
    else ctx.arc(0, 12, 10, 0.15 * Math.PI, 0.85 * Math.PI);
    st(4.5);
    ctx.globalAlpha = 0.55; for (const bx of [-30, 30]) { ctx.beginPath(); ctx.ellipse(bx, 14, 7, 4, 0, 0, TAU); fl('#FF9FA8'); } ctx.globalAlpha = 1;
  });
}
/** kick angle (rad, + = foot swings forward/right) after a tap at tHit with size amp */
function kickA(lt, tHit, amp = 0.75) {
  const u = lt - tHit - 0.04; if (u < 0) return 0;
  if (u < 0.16) return amp * eo(u / 0.16);
  return amp * Math.exp(-(u - 0.16) * 3.2) * Math.cos((u - 0.16) * 6.5);
}
/** side view leg on a chair: knee (kx, ky), thigh to the left, shin length sl, kick angle a (foot swings right) */
function leg(kx, ky, a, { sl = 430, mood = 'happy', chair = true } = {}) {
  const dd = [Math.sin(a), Math.cos(a)], f = [Math.cos(a), -Math.sin(a)];
  const fx = kx + dd[0] * sl, fy = ky + dd[1] * sl;
  if (chair) { K.rrect(-200, ky + 70, kx - 20 + 200, 64, 20, CHAIR, 7); K.rrect(kx - 140, ky + 130, 44, 900, 14, '#7FBF9C', 7); }
  K.merged([{ cap: [[-300, ky - 10], [kx - 20, ky]], w: 190 }, { cap: [[kx, ky], [fx, fy]], w: 150 }, { ell: [kx + 10, ky + 5, 112, 100] },
    { cap: [[fx - f[0] * 10, fy - f[1] * 10], [fx + f[0] * 120, fy + f[1] * 120]], w: 110 }], '#FFFFFF');
  ctx.beginPath(); ctx.arc(kx + 50, ky - 10, 46, -1.2, 0.9); st(5, '#9AA0AA');
  K.rrect(-320, ky - 106, kx - 200 + 320, 194, 30, '#6FA8DC', 7); for (const xx of [kx - 330, kx - 250]) { ctx.beginPath(); ctx.moveTo(xx, ky - 100); ctx.lineTo(xx + 20, ky + 80); st(4, '#4F86BC'); }
  K.merged([{ cap: [[fx - f[0] * 40 - dd[0] * 40, fy - f[1] * 40 - dd[1] * 40], [fx + f[0] * 135 + dd[0] * 10, fy + f[1] * 135 + dd[1] * 10]], w: 120 }], '#4FB7B3');
  face(kx + dd[0] * sl * 0.5 + f[0] * 10, ky + dd[1] * sl * 0.5 + f[1] * 10, 1.35, mood, -a);
  return { spot: [kx + dd[0] * 85 + f[0] * 78, ky + dd[1] * 85 + f[1] * 78], foot: [fx, fy] };
}
/** reflex hammer: rubber head centre (hx, hy), handle goes off along angle ang */
function hammer(hx, hy, ang = 0.6, s = 1, mood = 'happy') {
  at(hx, hy, s, ang, () => {
    K.merged([{ cap: [[20, 0], [330, 0]], w: 26 }], '#C9CED6');
    K.merged([{ poly: [[-55, -95], [60, 0], [-55, 95]], sharp: true }], RUB);
    face(-14, 0, 0.85, mood, -ang);
  });
}
/** the message: a little yellow envelope with a face */
function env(x, y, s = 1, mood = 'happy', rot = 0) {
  at(x, y, s, rot, () => {
    K.rrect(-70, -48, 140, 96, 14, SIG, 6);
    ctx.beginPath(); ctx.moveTo(-64, -42); ctx.lineTo(0, 6); ctx.lineTo(64, -42); st(5);
    face(0, 22, 0.8, mood);
  });
}
/** the back: a stack of bone blocks with a face (x centre, y top, n blocks) */
function spine(x, y, n = 6, mood = 'happy', jit = 0, t = 0) {
  for (let i = 0; i < n; i++) { const yy = y + i * 98, j = jit ? Math.sin(t * 50 + i) * jit : 0; K.rrect(x - 80 + j, yy, 160, 80, 26, BONE, 6); K.rrect(x - 22 + j, yy + 80, 44, 18, 6, BONED, 4); }
  face(x, y + Math.floor(n / 2) * 98 + 32, 1.2, mood);
}
function nerve(pts, k = 1, w = 16) { if (k <= 0) return; ctx.save(); ctx.globalAlpha = k; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); st(w + 10, INK); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); st(w, NERVE); ctx.restore(); }
function along(pts, u) {
  const segs = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(l); tot += l; }
  let r = clamp(u, 0, 1) * tot; for (let i = 0; i < segs.length; i++) { if (r <= segs[i]) { const k = r / segs[i]; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; } r -= segs[i]; }
  return pts[pts.length - 1];
}
function room(t) { K.room('blue', 1560); K.windowPane(760, 300, 220, 260); }

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const pop = (lt, at, dur = 0.22) => (lt < at ? 0 : eob(seg(lt, at, at + dur)));
  const blink = (t, k = 0) => { const ph = (t + k * 1.3) % 3.1; return ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0; };
  const END = T.dur;

  // the frame-0 picture: huge leg mid-kick, hammer just tapped, a burst at the spot. hitT = tap time in shot time
  const hero0 = (lt, hitT, { amp = 0.75 } = {}) => {
    room(lt);
    const a = kickA(lt, hitT, amp);
    ctx.save(); ctx.translate(340, 650); ctx.scale(1.3, 1.3); ctx.translate(-430, -600);
    const g = leg(470, 560, a, { sl: 400, mood: a > 0.3 ? 'wow' : 'happy' });
    const back = clamp((lt - hitT) / 0.12, 0, 1), swing = lt < hitT ? eio(clamp(1 - (hitT - lt) / 0.4, 0, 1)) : 1 - eo(back) * 0.6;
    hammer(g.spot[0] + 40 + (1 - swing) * 120, g.spot[1] + 40 - (1 - swing) * 30, 0.55, 0.95);
    const bp = clamp((lt - hitT) / 0.35, 0, 1); if (bp > 0 && bp < 1) K.burst(g.spot[0] + 20, g.spot[1], 1.1, bp);
    ctx.restore();
  };

  // 1 · frame 0: the leg is already kicking; kicks again on "KICKS"
  { const k1 = Wd('KICKS', 0);
  add({ id: 'S01', at: 0, cam: [540, 820], zoom: 0.04, note: 'frame 0: huge leg mid-kick, hammer, burst; kicks again on KICKS', draw(lt, d, t) {
    if (lt < k1 - 0.3) hero0(lt * 0.6 + 0.2, 0.0); else hero0(lt, k1 - 0.05, { amp: 0.8 });
  } });
  cue(0.0, 'tock', { gain: 0.6 }); cue(0.08, 'boing', { gain: 0.35 }); cue(k1 - 0.05, 'tock', { gain: 0.6 }); cue(k1, 'boing', { gain: 0.4 }); }

  // 2 · close on the knee: the target spot just under the kneecap, tap on "kneecap"
  { const s = cut(1), tk = Wd('kneecap', 1), tu = Wd('under', 1);
  add({ id: 'S02', at: s, cam: [560, 760], zoom: 0.05, note: 'close-up of the knee, a target ring under the kneecap, HERE arrow, tap + kick on "kneecap"', draw(lt, d, t) {
    room(t);
    ctx.save(); ctx.translate(450, 660); ctx.scale(1.6, 1.6); ctx.translate(-470, -600);
    const a = kickA(lt, tk - s, 0.6);
    const g = leg(470, 560, a, { sl: 400, mood: a > 0.25 ? 'wow' : 'happy' });
    const rp = pop(lt, 0.15), pulse = 1 + 0.08 * Math.sin(t * 9);
    if (rp > 0 && a < 0.15) { ctx.save(); ctx.globalAlpha = 0.9; for (const r of [52, 30]) { ctx.beginPath(); ctx.arc(g.spot[0], g.spot[1], r * rp * pulse, 0, TAU); st(7, '#E8475F'); } ctx.restore(); }
    const sw = lt < tk - s ? eio(clamp(1 - (tk - s - lt) / 0.45, 0, 1)) : 1 - 0.6 * eo(clamp((lt - (tk - s)) / 0.15, 0, 1));
    hammer(g.spot[0] + 40 + (1 - sw) * 130, g.spot[1] + 40 - (1 - sw) * 20, 0.55, 0.9);
    const bp = clamp((lt - (tk - s)) / 0.35, 0, 1); if (bp > 0 && bp < 1) K.burst(g.spot[0] + 20, g.spot[1], 0.9, bp);
    ctx.restore();
    A.tag('HERE', 300, 470, 0.9 * pop(lt, tu - s));
    if (pop(lt, tu - s) > 0) { K.line([[300, 560], [380, 680]], 10); K.line([[380, 680], [350, 640]], 10); K.line([[380, 680], [392, 634]], 10); }
  } });
  cue(s, 'whoosh', { gain: 0.45 }); cue(tu, 'pop', { gain: 0.5 }); cue(tk, 'tock', { gain: 0.6 }); cue(tk + 0.05, 'boing', { gain: 0.4 }); }

  // 3 · the brain didn't get a vote: big hero face, a ballot box with a sad face, NO VOTE tag on "vote"
  { const s = cut(2), tv = Wd('vote', 2), tbr = Wd('brain', 2);
  add({ id: 'S03', at: s, cam: [540, 800], zoom: 0.05, note: 'hero head huge (sus), ballot box sad, NO VOTE tag on "vote"', draw(lt, d, t) {
    A.bg('#CFE6FF', '#E8F2FF');
    A.closeup(320, 600, 250, { mood: lt < tbr - s ? 'shock' : 'sus', look: [0.8, 0.5], blink: blink(t, 2) });
    const bx = 720, by = 1000, sh = lt > tv - s ? A.shake(t, 4 * (1 - clamp((lt - (tv - s)) / 0.4, 0, 1))) : [0, 0];
    ctx.save(); ctx.translate(sh[0], sh[1]);
    K.rrect(bx - 140, by - 120, 280, 230, 22, '#FFFFFF', 7); K.rrect(bx - 70, by - 128, 140, 18, 8, INK, 0); face(bx, by - 10, 1.3, lt > tv - s ? 'sad' : 'happy');
    const pu = clamp((lt - 0.3) / 1.2, 0, 1); if (lt < tv - s) K.rrect(bx - 45, lerp(by - 420, by - 190, eio(pu)), 90, 60, 6, '#FFFFFF', 5);
    ctx.restore();
    A.tag('NO VOTE', bx - 70, by - 220, 0.85 * pop(lt, tv - s), '#FFD43B');
  } });
  cue(s, 'whoosh', { gain: 0.45 }); cue(tv, 'slam', { gain: 0.45 }); }

  // the route scene: leg on the right, back (spine) on the left, head waiting at the top
  const KX = 640, KY = 900;
  const ROUTE = (spot) => [spot, [KX - 40, KY - 70], [230, KY - 70], [230, KY - 260]];
  const routeScene = (lt, t, { a = 0, envU = -1, back = 'happy', headMood = 'think', nk = 1, ret = -1, yell = 0, spJit = 0 } = {}) => {
    room(t);
    A.closeup(640, 420, 150, { mood: headMood, look: [-0.8, 0.7], blink: blink(t, 4) });
    spine(230, KY - 600, 6, back, spJit, t);
    const g = leg(KX, KY, a, { sl: 280, chair: false });
    const R = ROUTE(g.spot); nerve(R, nk);
    ctx.save(); ctx.setLineDash([18, 16]); ctx.beginPath(); ctx.moveTo(230, KY - 640); ctx.quadraticCurveTo(300, 380, 470, 420); st(6, '#7C8698'); ctx.restore();
    if (envU >= 0) { const p = along(R, envU); env(p[0], p[1] - 10, 0.9, 'happy'); }
    if (ret >= 0) { const R2 = [[230, KY - 260], [230, KY - 70], [KX - 110, KY - 70]]; const p = along(R2, ret); env(p[0], p[1] - 10, 0.9, 'wow'); }
    if (yell > 0) { ctx.save(); ctx.translate(470, KY - 420); ctx.scale(yell, yell); K.rrect(-150, -80, 300, 140, 40, '#FFFFFF', 7); K.label('KICK!', 0, -5, 76, INK); ctx.restore(); }
    return g;
  };

  // 4 · "The message doesn't wait for your head.": envelope pops out of the knee and runs along the thigh; head waits
  { const s = cut(3), tm = Wd('message', 3), th = Wd('head', 3);
  add({ id: 'S04', at: s, cam: [480, 800], zoom: 0.05, note: 'envelope pops from the knee on "message", runs along the thigh; head at top waits (think -> shock on "head")', draw(lt, d, t) {
    const u = clamp((lt - (tm - s)) / 1.8, 0, 0.55);
    routeScene(lt, t, { envU: lt > tm - s ? u : -1, headMood: lt < th - s ? 'think' : 'shock', nk: eo(clamp(lt / 0.4, 0, 1)) });
    A.tag('HEAD?', 800, 250, 0.7 * pop(lt, th - s), '#FFFFFF');
  } });
  cue(s, 'whoosh', { gain: 0.45 }); cue(tm, 'pop', { gain: 0.5 }); cue(tm + 0.1, 'zip', { gain: 0.4 }); cue(th, 'boing', { gain: 0.3 }); }

  // 5 · "It zips to your back and turns right around.": envelope reaches the spine, BACK tag, U-turn on "turns"
  { const s = cut(4), tb = Wd('back', 4), ta = Wd('turns', 4);
  add({ id: 'S05', at: s, cam: [400, 820], zoom: 0.05, note: 'envelope zips into the spine on "back" (BACK tag), U-turns on "turns right around"', draw(lt, d, t) {
    const u = lerp(0.55, 1, eo(clamp(lt / (tb - s + 0.1), 0, 1)));
    const turning = lt > ta - s;
    routeScene(lt, t, { envU: turning ? -1 : u, ret: turning ? 0.12 * eo(clamp((lt - (ta - s)) / 0.6, 0, 1)) : -1, back: lt > tb - s ? 'wow' : 'happy', headMood: 'sad' });
    A.tag('BACK', 300, 260, 0.8 * pop(lt, tb - s));
    if (turning) { const p = eo(clamp((lt - (ta - s)) / 0.6, 0, 1)); ctx.save(); ctx.globalAlpha = p; K.arc(330, KY - 200, 90, -Math.PI * 0.9, Math.PI * 0.4); ctx.restore(); }
  } });
  cue(s, 'whoosh', { gain: 0.45 }); cue(tb, 'pop', { gain: 0.5 }); cue(ta, 'zip', { gain: 0.45 }); }

  // 6 · "Your back yells at the leg: KICK!": spine yells (bubble KICK!), envelope races back, the leg kicks on KICK
  { const s = cut(5), tk = Wd('KICK', 5), ty = Wd('yells', 5);
  add({ id: 'S06', at: s, cam: [480, 880], zoom: 0.06, note: 'spine yells, KICK! bubble on "yells", envelope runs back, leg kicks on KICK', draw(lt, d, t) {
    const r = lerp(0.12, 1, eio(clamp(lt / (tk - s), 0, 1)));
    routeScene(lt, t, { a: kickA(lt, tk - s - 0.02, 0.6), ret: lt < tk - s + 0.05 ? r : -1, back: lt > ty - s ? 'yell' : 'happy', headMood: 'shock', yell: pop(lt, ty - s, 0.3), spJit: lt > ty - s ? 3 : 0 });
    const bp = clamp((lt - (tk - s)) / 0.35, 0, 1); if (bp > 0 && bp < 1) K.burst(KX + 100, KY + 120, 1, bp);
  } });
  cue(s, 'whoosh', { gain: 0.45 }); cue(ty, 'pop', { gain: 0.5 }); cue(tk, 'boing', { gain: 0.55 }); cue(tk, 'thud', { gain: 0.35 }); }

  // 7 · "It's faster than you could ever decide.": the race: KICK 0.02 s stops at once, the hero still thinking
  { const s = cut(6), tf = Wd('faster', 6), td = Wd('decide', 6);
  add({ id: 'S07', at: s, cam: [540, 760], zoom: 0.05, note: 'two stopwatches: KICK 0.02 s pops on "faster"; hero head thinking, 0.17 s on "decide"', draw(lt, d, t) {
    A.bg('#FFF4C9', '#FFE7A8');
    const p1 = pop(lt, tf - s), p2 = pop(lt, td - s);
    K.stopwatch(300, 600, 2.0, p1 > 0 ? 1.2 : 0, '');
    K.pill('0.02 s', 300, 860, 1.1 * p1);
    A.tag('KICK', 300, 330, 0.7 * p1);
    K.stopwatch(700, 460, 1.3, lt * 12, '');
    K.pill('0.17 s', 700, 660, 1.0 * p2);
    A.closeup(700, 880, 130, { mood: 'think', look: [0, -0.9], blink: blink(t, 1) });
    if (p1 > 0) K.sparkles(300, 600, 1.4, clamp((lt - (tf - s)) / 0.6, 0, 1));
  } });
  cue(s, 'whoosh', { gain: 0.45 }); cue(tf, 'bell', { gain: 0.4 }); cue(td, 'tock', { gain: 0.5 }); }

  // 8 · "Now hook your fingers together and pull.": two hands hooked, straining apart, arrows, hero head above
  { const s = cut(7), th = Wd('hook', 7), tp = Wd('pull', 7);
  add({ id: 'S08', at: s, cam: [540, 820], zoom: 0.06, note: 'hooked fingers close-up, hands strain apart on "pull", arrows, hero head above', draw(lt, d, t) {
    A.bg('#D7F5E6', '#EAFBF2');
    const pp = eo(clamp((lt - (tp - s)) / 0.3, 0, 1)), hk = eio(clamp((lt - (th - s) + 0.2) / 0.5, 0, 1));
    const sh = A.shake(t, 5 * pp), gap = lerp(120, 0, hk) + pp * 22;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 1080, 610); ctx.clip();
    A.closeup(540, 400, 170, { mood: pp > 0 ? 'sus' : 'smile', look: [0, 0.9], blink: blink(t, 3) }); ctx.restore();
    ctx.save(); ctx.translate(sh[0], sh[1]);
    const Y = 900, lx = 330 - gap, rx = 750 + gap;
    // left hand: arm from below, palm, four fingers reaching right with tips curled down
    K.merged([{ cap: [[lx - 60, Y + 140], [lx - 170, Y + 700]], w: 130 }, { ell: [lx, Y, 120, 150] },
      ...[-105, -40, 25, 90].map((dy) => ({ cap: [[lx + 60, Y + dy], [lx + 200, Y + dy], [lx + 225, Y + dy + 38]], w: 46 }))], '#FFFFFF');
    // right hand: mirrored, fingers reaching left with tips curled up, between the left ones
    K.merged([{ cap: [[rx + 60, Y + 140], [rx + 170, Y + 700]], w: 130 }, { ell: [rx, Y + 10, 120, 150] },
      ...[-72, -7, 58, 123].map((dy) => ({ cap: [[rx - 60, Y + dy], [rx - 200, Y + dy], [rx - 225, Y + dy - 38]], w: 46 }))], '#FFFFFF');
    ctx.restore();
    if (pp > 0) { for (const sgn of [-1, 1]) { const x0 = 540 + sgn * 260; K.line([[x0, Y + 230], [x0 + sgn * 100, Y + 230]], 12); K.line([[x0 + sgn * 100, Y + 230], [x0 + sgn * 68, Y + 198]], 12); K.line([[x0 + sgn * 100, Y + 230], [x0 + sgn * 68, Y + 262]], 12); } }
    A.tag('PULL', 540, 1110, 0.8 * pop(lt, tp - s));
  } });
  cue(s, 'whoosh', { gain: 0.45 }); cue(th, 'pop', { gain: 0.4 }); cue(tp, 'slide', { gain: 0.4, dur: 0.4 }); }

  // 9 · "Tap again. The kick gets BIGGER!": leg again, tap, a huge kick on "BIGGER" (BIGGER! tag)
  { const s = cut(8), tb = Wd('BIGGER', 8);
  add({ id: 'S09', at: s, cam: [540, 820], zoom: 0.05, note: 'leg again; tap just before "BIGGER", much bigger kick with BIGGER! tag', draw(lt, d, t) {
    room(t);
    const hit = tb - s - 0.12;
    const a = kickA(lt, hit, 1.0);
    ctx.save(); ctx.translate(430, 700); ctx.scale(1.15, 1.15); ctx.translate(-430, -640);
    const g = leg(470, 560, a, { sl: 400, mood: a > 0.3 ? 'wow' : 'happy' });
    const sw = lt < hit ? eio(clamp(1 - (hit - lt) / 0.5, 0, 1)) : 1 - 0.6 * eo(clamp((lt - hit) / 0.15, 0, 1));
    hammer(g.spot[0] + 40 + (1 - sw) * 120, g.spot[1] + 40 - (1 - sw) * 30, 0.55, 0.95);
    const bp = clamp((lt - hit) / 0.4, 0, 1); if (bp > 0 && bp < 1) K.burst(g.spot[0] + 20, g.spot[1], 1.4, bp);
    ctx.restore();
    A.tag('BIGGER!', 330, 330, 0.9 * pop(lt, tb - s));
  } });
  cue(s, 'whoosh', { gain: 0.45 }); cue(tb - 0.12, 'tock', { gain: 0.6 }); cue(tb, 'boing', { gain: 0.6 }); }

  // 10 · "Your busy brain stops getting in the way.": hero head BUSY, a gate on the nerve lifts on "stops", envelope zooms
  { const s = cut(9), tbz = Wd('busy', 9), tst = Wd('stops', 9);
  add({ id: 'S10', at: s, cam: [540, 800], zoom: 0.05, note: 'hero head BUSY tag, dashed rope to a gate on the nerve; gate lifts on "stops", envelope zips through', draw(lt, d, t) {
    room(t);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 1080, 900); ctx.clip();
    A.closeup(360, 560, 220, { mood: lt < tbz - s ? 'smile' : 'think', look: [0.3, -0.7], blink: blink(t, 5) }); ctx.restore();
    A.tag('BUSY', 360, 270, 0.75 * pop(lt, tbz - s), '#FFFFFF');
    const lift = eo(clamp((lt - (tst - s)) / 0.35, 0, 1));
    nerve([[120, 1140], [880, 1140]], 1);
    ctx.save(); ctx.globalAlpha = 1 - lift; ctx.setLineDash([16, 14]); ctx.beginPath(); ctx.moveTo(470, 720); ctx.quadraticCurveTo(640, 820, 708, 1010); st(8, '#7C8698'); ctx.restore();
    K.rrect(690, 1000, 36, 200, 10, '#FFFFFF', 6);
    at(708, 1020, 1, lift * 1.3, () => { K.rrect(-260, -16, 260, 32, 12, '#FFFFFF', 6); for (let i = 0; i < 4; i++) K.rrect(-240 + i * 64, -16, 30, 32, 4, '#E8475F', 0); });
    const eu = clamp((lt - (tst - s) - 0.1) / 0.9, 0, 1); env(lerp(200, 980, eu), 1130, 0.9, eu > 0 ? 'wow' : 'sad');
  } });
  cue(s, 'whoosh', { gain: 0.45 }); cue(tbz, 'pop', { gain: 0.5 }); cue(tst, 'slide', { gain: 0.4, dur: 0.35 }); cue(tst + 0.15, 'zip', { gain: 0.4 }); }

  // 11 · "Did yours kick?": hero face to camera, hammer held up, "?" mark
  { const s = cut(10);
  add({ id: 'S11', at: s, cam: [540, 720], zoom: 0.05, note: 'hero face to camera, smile, hammer up, ? mark', draw(lt, d, t) {
    A.bg('#FFE3EC', '#FFF0F5');
    A.closeup(480, 640, 280, { mood: 'smile', look: [0.2, 0.1], blink: blink(t, 6) });
    hammer(800, 900, -0.9, 1.0, 'happy');
    K.mark('?', 800, 420, 1.6 * pop(lt, 0.2));
  } });
  cue(s, 'whoosh', { gain: 0.4 }); cue(s + 0.2, 'pop', { gain: 0.4 }); }

  // 12a · "No?": hero sus  ·  12b · loop: back to the frame-0 picture
  { const s = cut(11), tt = Wd('Try', 11);
  add({ id: 'S12', at: s, cam: [540, 720], zoom: 0.03, note: 'hero sus on "No?"', draw(lt, d, t) {
    A.bg('#FFE3EC', '#FFF0F5');
    A.closeup(500, 640, 290, { mood: 'sus', look: [0.6, 0.2], blink: 0 });
    hammer(810, 910, -0.9, 1.0, 'sad');
  } });
  cue(s, 'whoosh', { gain: 0.35 });
  add({ id: 'S13', at: tt - 0.08, cam: [540, 820], zoom: 0.03, note: 'loop: the frame-0 leg; tap just before the end so the last frame matches frame 0', draw(lt, d, t) {
    const endLt = END - (tt - 0.08);
    hero0(lt, endLt - 0.22);
  } });
  cue(tt - 0.08, 'whoosh', { gain: 0.4 }); cue(END - 0.22, 'tock', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
