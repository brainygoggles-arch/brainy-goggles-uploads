// tt-0030 "Why not put all your eggs in one basket?" (diversification: spreading your money over many different things)
// Main device: EGGS ARE YOUR MONEY, A CRACK IS A LOSS. One basket drops and every egg breaks; spread over four baskets, one
// company's bad news cracks only its own eggs; then the shelf they all sit on (the whole market) drops and every basket loses one.
// The stands, eggs, made-up companies (Kites, Bread, Tools, Games) and every chart are a hypothetical example.
import { ctx, C, FONT, lerp, clamp, seg, E, rr, fillAll, text, chip, penStroke, penCircle, rise, rnd } from './core/lib.js';
import { L, lineWords } from './core/timing.js';
import { buildCandles, makeChart } from './core/chart.js';
import { BUB, BUB_CENTER, header, stamp } from './core/scene.js';

// ---------------------------------------------------------------- drawing helpers
const SHELL = '#E9E1CF', SHELL_D = '#C9BFA9', WICKER = '#7A5A26', WEAVE = '#B98A33';
function disc(x, y, r, color, alpha = 1) { if (alpha <= 0) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
function arcPt(a, b, u, h) { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 - h; const v = 1 - u; return [v * v * a[0] + 2 * v * u * mx + u * u * b[0], v * v * a[1] + 2 * v * u * my + u * u * b[1]]; }

/** an egg centred at x,y. crack 0..1: a zigzag crack draws on (0-0.45), then (splat) it breaks open on the floor */
function egg(x, y, s = 1, { crack = 0, splat = true, rot = 0, alpha = 1, seed = 1 } = {}) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  const broke = splat ? E.out3(seg(crack, 0.45, 0.85)) : 0;
  if (broke > 0) {                                     // broken on the floor: white + yolk, two shell halves
    ctx.rotate(-rot);
    ctx.fillStyle = 'rgba(236,230,217,0.85)'; ctx.beginPath(); ctx.ellipse(0, 26, 20 + 40 * broke, 6 + 9 * broke, 0, 0, Math.PI * 2); ctx.fill();
    disc(4, 22, 7 + 10 * broke, C.amber);
    [-1, 1].forEach((sd) => {
      ctx.save(); ctx.translate(sd * (8 + 30 * broke), 12 - 4 * broke); ctx.rotate(sd * (0.5 + 0.7 * broke));
      ctx.fillStyle = SHELL; ctx.beginPath(); ctx.moveTo(-22, 0);
      for (let k = 0; k <= 6; k++) ctx.lineTo(-22 + k * 44 / 6, k % 2 ? -6 : 2);
      ctx.ellipse(0, 0, 22, 18, 0, 0, Math.PI, false); ctx.closePath(); ctx.fill(); ctx.restore();
    });
    ctx.restore(); return;
  }
  ctx.fillStyle = SHELL; ctx.beginPath(); ctx.ellipse(0, 0, 26, 34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.globalAlpha *= 0.45; ctx.fillStyle = SHELL_D; ctx.beginPath(); ctx.ellipse(7, 8, 16, 24, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(-9, -14, 6, 9, -0.4, 0, Math.PI * 2); ctx.fill();
  if (crack > 0) {
    const pts = []; for (let k = 0; k <= 6; k++) pts.push([-24 + k * 8, -4 + (k % 2 ? -9 : 7) + (rnd(seed + k) - 0.5) * 4]);
    penStroke(pts, seg(crack, 0, 0.4), '#3A424C', 4, seed);
    if (!splat && crack > 0.45) { ctx.globalAlpha *= seg(crack, 0.45, 0.8); disc(2, 30, 9, C.amber); ctx.fillStyle = C.amber; ctx.fillRect(-1, 18, 6, 14); }
  }
  ctx.restore();
}
/** a wicker basket, origin = centre of the rim. eggs: [{dx, dy, crack}] drawn sitting in it */
function basket(x, y, w, h, { eggs = [], rot = 0, eggS = 1, alpha = 1, handle = true } = {}) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha *= alpha;
  if (handle) { ctx.strokeStyle = WICKER; ctx.lineWidth = Math.max(8, w * 0.04); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-w / 2 + 14, 4); ctx.bezierCurveTo(-w / 2 + 14, -h * 1.6, w / 2 - 14, -h * 1.6, w / 2 - 14, 4); ctx.stroke(); }
  eggs.forEach((e, i) => egg(e.dx, e.dy, eggS, { crack: e.crack || 0, splat: false, seed: 5 + i * 3, rot: (rnd(i * 11) - 0.5) * 0.3 }));
  ctx.fillStyle = WICKER; ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(w / 2, 0); ctx.lineTo(w * 0.4, h); ctx.lineTo(-w * 0.4, h); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.clip(); ctx.strokeStyle = WEAVE; ctx.lineWidth = 3;
  for (let r = 1; r < 4; r++) { ctx.beginPath(); ctx.moveTo(-w / 2, h * r / 4); ctx.lineTo(w / 2, h * r / 4); ctx.stroke(); }
  for (let c = -8; c <= 8; c++) { ctx.beginPath(); ctx.moveTo(c * w / 14, 0); ctx.lineTo(c * w / 14 * 0.8, h); ctx.stroke(); }
  ctx.restore();
  ctx.fillStyle = WEAVE; rr(-w / 2 - 6, -8, w + 12, 16, 8); ctx.fill();
  ctx.restore();
}
/** egg slots in a basket of width w: n eggs in up to two rows */
function slots(n, w, eggS = 1) {
  const out = [], perRow = Math.min(n, Math.max(1, Math.floor((w - 30) / (50 * eggS)))), rows = Math.ceil(n / perRow);
  for (let i = 0; i < n; i++) { const r = Math.floor(i / perRow), c = i % perRow, cnt = Math.min(perRow, n - r * perRow), sp = 50 * eggS;
    out.push({ dx: (c - (cnt - 1) / 2) * sp + (r % 2 ? sp * 0.25 : 0), dy: -22 * eggS + r * 14 * eggS - (rows > 1 && r === 0 ? 10 * eggS : 0) }); }
  return out;
}
/** an open umbrella standing on its point: cool canopy + hooked handle */
function umbrella(x, y, s = 1, alpha = 1) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -64); ctx.lineTo(0, -8); ctx.arc(-9, -8, 9, 0, Math.PI); ctx.stroke();
  ctx.fillStyle = C.cool; ctx.beginPath(); ctx.moveTo(-44, -64); ctx.arc(0, -64, 44, Math.PI, 0);
  for (let k = 3; k >= 0; k--) ctx.quadraticCurveTo(-44 + (k + 0.5) * 22, -56, -44 + k * 22, -64);
  ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(15,17,19,0.35)'; ctx.lineWidth = 3;
  [-22, 0, 22].forEach((dx) => { ctx.beginPath(); ctx.moveTo(0, -108); ctx.quadraticCurveTo(dx * 0.7, -90, dx, -62); ctx.stroke(); });
  ctx.restore();
}
/** an ice cream cone: amber cone, cream scoop */
function cone(x, y, s = 1, alpha = 1) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  ctx.fillStyle = C.amber; ctx.beginPath(); ctx.moveTo(-20, -44); ctx.lineTo(20, -44); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = WICKER; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-12, -36); ctx.lineTo(6, -12); ctx.moveTo(12, -36); ctx.lineTo(-6, -12); ctx.stroke();
  ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(0, -56, 24, Math.PI * 0.95, Math.PI * 2.05); ctx.fill(); ctx.beginPath(); ctx.ellipse(0, -46, 26, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
/** a kid with a cap behind the table (mood 1 = smile, 0 = frown) */
function kid(x, y, s = 1, { mood = 1, alpha = 1, bob = 0, cap = C.cool } = {}) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y + bob); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  ctx.fillStyle = '#2A3038'; rr(-56, -10, 112, 120, 46); ctx.fill();
  ctx.fillStyle = '#3A424C'; ctx.beginPath(); ctx.arc(0, -56, 42, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = cap; ctx.beginPath(); ctx.arc(0, -66, 43, Math.PI * 1.02, Math.PI * 1.98); ctx.fill(); rr(0, -78, 62, 14, 7); ctx.fill();
  ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(-14, -54, 5, 0, Math.PI * 2); ctx.arc(14, -54, 5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath();
  const m = lerp(-1, 1, mood); ctx.moveTo(-13, -36); ctx.quadraticCurveTo(0, -36 + 10 * m, 13, -36); ctx.stroke();
  ctx.restore();
}
/** a market stand: table, striped awning, sign. origin = centre of the ground line */
function stand(x, y, s, { sign = '', signK = 1, kidK = 1, mood = 1, umb = 0, ice = 0, t = 0, cap = C.cool } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#2A3038'; ctx.fillRect(-196, -440, 14, 440); ctx.fillRect(182, -440, 14, 440);
  kid(0, -270, 1, { mood, alpha: kidK, bob: Math.sin(t * 2.4) * 3 * kidK + (1 - kidK) * 30, cap });
  for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? C.ink : C.amber; ctx.fillRect(-210 + i * 70, -460, 70, 46); ctx.beginPath(); ctx.arc(-175 + i * 70, -414, 35, 0, Math.PI); ctx.fill(); }
  if (sign && signK > 0) { ctx.save(); ctx.globalAlpha *= signK; rr(-170, -540, 340, 62, 12); ctx.fillStyle = C.panelEdge; ctx.fill();
    text(sign, 0, -496, { f: FONT.sans(900), size: 38, color: C.ink, align: 'center', spacing: 2 }); ctx.restore(); }
  ctx.fillStyle = '#1F2429'; rr(-210, -150, 420, 150, 10); ctx.fill(); ctx.fillStyle = '#323A44'; rr(-226, -166, 452, 22, 8); ctx.fill();
  ctx.fillStyle = C.amberDim; ctx.fillRect(-210, -110, 420, 16);
  const both = ice > 0 || sign === 'BOTH', uX = both ? [-150, -60] : [-120, 0, 120], iX = [60, 150];
  uX.forEach((ux, i) => { const k = E.out3(clamp(umb * uX.length - i)); if (k > 0) umbrella(ux, -166 + (1 - k) * 20, 0.95, k); });
  iX.forEach((ix, i) => { const k = E.out3(clamp(ice * iX.length - i)); if (k > 0) cone(ix, -166 + (1 - k) * 20, 1.05, k); });
  ctx.restore();
}
function sun(x, y, r, t, alpha = 1) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= alpha; ctx.rotate(t * 0.4);
  ctx.strokeStyle = C.amber; ctx.lineWidth = r * 0.12; ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 1.3, Math.sin(a) * r * 1.3); ctx.lineTo(Math.cos(a) * r * 1.65, Math.sin(a) * r * 1.65); ctx.stroke(); }
  disc(0, 0, r, C.amber); ctx.restore();
}
function cloud(x, y, s, t, alpha = 1, rain = true) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  if (rain) { ctx.strokeStyle = C.cool; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) { const ph = ((t * 1.6 + i * 0.37) % 1), dx = -44 + i * 22; ctx.globalAlpha = alpha * (1 - ph); ctx.beginPath(); ctx.moveTo(dx - 4 * ph, 30 + ph * 50); ctx.lineTo(dx - 4 * ph - 5, 46 + ph * 50); ctx.stroke(); }
    ctx.globalAlpha = alpha; }
  ctx.fillStyle = C.muted; [[-34, 6, 26], [0, -10, 34], [34, 6, 26]].forEach(([cx, cy, r]) => { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); });
  rr(-60, 4, 120, 30, 15); ctx.fill(); ctx.restore();
}
function check(x, y, k, size = 60) { if (k > 0) penStroke([[x - size * 0.5, y], [x - size * 0.12, y + size * 0.4], [x + size * 0.6, y - size * 0.5]], E.pen(k), C.amber, 12, 4); }

export function buildShots() {
  const shots = [], cues = [], add = (s) => shots.push(s), cue = (t, type, o = {}) => cues.push({ t, type, ...o });
  // exact-word lookup (Wd matches prefixes, so "fall" would hit "falls")
  const W_ = (w, i) => { const hit = lineWords(i).find((x) => String(x.w).toLowerCase().replace(/[^a-z']/g, '') === w); if (!hit) throw new Error(`exact word ${w} not in line ${i}`); return hit.s; };

  // ---------------------------------------------------------------- timing (all on the accepted take)
  const tOne0 = W_('one', 0), tBasket0 = W_('basket', 0);
  const tDrop = W_('drop', 1), tEvery = W_('every', 1);
  const tKid = W_('kid', 2), tOnly = W_('only', 2), tUmb = W_('umbrellas', 2);
  const tSunny = W_('sunny', 3), tNobody = W_('nobody', 3);
  const tUmb4 = W_('umbrellas', 4), tIce = W_('ice', 4);
  const tGuess = W_('guess', 5), tRain = W_('rain', 5), tShine = W_('shine', 5);
  const tFriend6 = W_('friend', 6), tSlow = W_('slow', 6), tOther = W_('other', 6);
  const tStocks = W_('stocks', 7), tSpread = W_('spreading', 7), tDiff = W_('different', 7), tDiv = W_('diversification', 7);
  const tBad = W_('bad', 8), tNews = W_('news', 8), tHurts = W_('hurts', 8), tSmall = W_('small', 8);
  const tNo = W_('no', 9);
  const tWhole = W_('whole', 10), tFalls = W_('falls', 10), tFall = W_('fall', 10);
  const tWhich = W_('which', 11), tStand = W_('stand', 11), tRun = W_('run', 11);

  // ---------------------------------------------------------------- 1. HOOK + DROP (lines 0-1): the basket swings, then falls
  const FLOOR = 1240, PIV = [610, 520], BW = 380, BH = 180, HANG = 250;
  const HOOK_EGGS = slots(12, BW, 1.05);
  const tLand = tDrop + 0.42;
  const FLOOR_X = Array.from({ length: 12 }, (_, j) => 120 + j * (820 / 11));
  add({ id: 'hook', at: 0, noBubble: true, note: 'frame 0: the saying as a headline; an arm from the right holds a wicker basket of 12 eggs, already swinging; pen circle + "One basket" on "one basket"; on "Drop" it falls, lands (thud) on "basket,", eggs spill and crack one by one on "every egg breaks"; counter Broken n/12',
    draw(lt, d, t) {
      fillAll(C.desk);
      text('\u201CDon\u2019t put all your eggs', 70, 250, { f: FONT.serif(900), size: 80 });
      text('in one basket.\u201D', 70, 345, { f: FONT.serif(900, true), size: 80, color: C.amber });
      ctx.fillStyle = '#14171A'; ctx.fillRect(0, FLOOR, 1080, 110); ctx.fillStyle = C.panelEdge; ctx.fillRect(0, FLOOR, 1080, 4);
      const back = E.out3(seg(t, tDrop + 0.1, tDrop + 0.6)) * 60;
      ctx.save(); ctx.strokeStyle = '#2A3038'; ctx.lineCap = 'round'; ctx.lineWidth = 70; ctx.beginPath(); ctx.moveTo(1180, PIV[1] - 70); ctx.lineTo(PIV[0] + 40 + back, PIV[1] - 6); ctx.stroke(); ctx.restore();
      disc(PIV[0] + back, PIV[1], 40, '#3A424C');
      let bx, by, rot, eggsIn = HOOK_EGGS;
      const sw0 = 0.13 * Math.sin(tDrop * 2.7 + 0.6);
      if (t < tDrop) { const sw = 0.13 * Math.sin(t * 2.7 + 0.6); rot = sw; bx = PIV[0] - Math.sin(sw) * HANG; by = PIV[1] + Math.cos(sw) * HANG; }
      else { const ft = t - tDrop, x0 = PIV[0] - Math.sin(sw0) * HANG, y0 = PIV[1] + Math.cos(sw0) * HANG, yLand = FLOOR - BH - 4;
        by = Math.min(yLand, y0 + 0.5 * 3300 * ft * ft); bx = lerp(x0, 560, seg(t, tDrop, tLand));
        rot = t < tLand ? sw0 : lerp(sw0, -0.32, E.settle(seg(t, tLand, tLand + 0.35))); if (t >= tLand) by += 30 * E.out3(seg(t, tLand, tLand + 0.35)); }
      if (t >= tLand) eggsIn = [];
      basket(bx, by, BW, BH, { eggs: eggsIn, rot, eggS: 1.05 });
      if (t >= tLand) {
        let broken = 0;
        HOOK_EGGS.forEach((e, j) => {
          const u = E.out3(seg(t, tLand + j * 0.025, tLand + 0.38 + j * 0.025));
          const p = arcPt([bx + e.dx, by + e.dy], [FLOOR_X[j], FLOOR - 36], u, 120 + (j % 3) * 30);
          const ck = seg(t, tEvery - 0.15 + j * 0.075, tEvery + 0.2 + j * 0.075); if (ck > 0.5) broken++;
          egg(p[0], p[1], 1, { crack: ck, rot: (1 - u) * (j % 2 ? 1 : -1) * 2, seed: 3 + j });
        });
        const ca = rise(t, tEvery - 0.15);
        if (ca.a > 0) { chip('Broken', 330, 840 + ca.dy, { f: FONT.sans(800), size: 50, bg: C.panelEdge, fg: C.ink, alpha: ca.a });
          text(`${broken}/12`, 560, 862 + ca.dy, { f: FONT.mono(700), size: 72, color: C.amber, alpha: ca.a }); }
      }
      const ck = seg(t, tOne0 - 0.15, tBasket0 + 0.4), fadeC = 1 - seg(t, tDrop - 0.1, tDrop + 0.1);
      if (ck > 0 && fadeC > 0) { ctx.save(); ctx.globalAlpha = fadeC; penCircle(bx, by + 20, 250, 210, E.pen(ck), C.amber, 7, 3); ctx.restore();
        const ra = rise(t, tOne0 - 0.1); chip('One basket', 540, 1130 + ra.dy, { f: FONT.sans(800), size: 50, align: 'center', alpha: ra.a * fadeC }); }
    } });
  cue(tOne0 - 0.1, 'slide', { dur: 0.45, gain: 0.12 }); cue(tLand, 'thud', { gain: 0.34 });
  for (let j = 0; j < 12; j += 3) cue(tEvery + 0.05 + j * 0.075, 'tock', { gain: 0.14 });

  // ---------------------------------------------------------------- 2. UMBRELLAS + SUNNY (lines 2-3)
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  add({ id: 'umbrellas', at: L(2) - 0.05, note: 'cut; header "Picture this / A kid with a stand"; the kid rises on "kid"; sign + "Only umbrellas" chip on "only"; umbrellas pop on "umbrellas"; sun + five sunny day chips on "sunny"; "Sold: 0" + pen circle on "Nobody buys"; the smile turns down',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('PICTURE THIS', 'A kid with a stand', 1, { maxW: 600 });
      ctx.fillStyle = '#14171A'; ctx.fillRect(0, 1250, 1080, 100);
      const mood = 1 - E.inout3(seg(t, tNobody, tNobody + 0.5));
      stand(540, 1250, 1.2, { sign: 'UMBRELLAS', signK: rise(t, tOnly - 0.15).a, kidK: E.out3(seg(t, tKid - 0.2, tKid + 0.15)), mood, umb: seg(t, tUmb - 0.15, tUmb + 0.45), t });
      const oa = rise(t, tOnly - 0.12), oFade = 1 - seg(t, tSunny - 0.4, tSunny - 0.2);
      if (oa.a > 0 && oFade > 0) chip('Only umbrellas', 540, 470 + oa.dy, { f: FONT.sans(800), size: 50, align: 'center', alpha: oa.a * oFade });
      const sk = E.out3(seg(t, tSunny - 0.2, tSunny + 0.4));
      if (sk > 0) {
        sun(860, 560 + (1 - sk) * 90, 44, t, sk);
        DAYS.forEach((dn, i) => { const a = rise(t, tSunny - 0.1 + i * 0.12);
          if (a.a <= 0) return; ctx.save(); ctx.globalAlpha = a.a; rr(70 + i * 128, 420 - a.dy, 112, 112, 16); ctx.fillStyle = C.panel; ctx.fill(); ctx.restore();
          sun(126 + i * 128, 456 - a.dy, 14, t, a.a); text(dn, 126 + i * 128, 512 - a.dy, { f: FONT.mono(600), size: 30, color: C.muted, align: 'center', alpha: a.a }); });
      }
      const na = rise(t, tNobody - 0.12);
      if (na.a > 0) { chip('Sold: 0', 540, 1165 + na.dy, { f: FONT.mono(700), size: 64, align: 'center', alpha: na.a });
        penCircle(540, 1165, 190, 70, E.pen(seg(t, tNobody, tNobody + 0.5)), C.amber, 6, 9); }
    } });
  cue(tKid - 0.1, 'pop', { gain: 0.16 }); cue(tUmb - 0.1, 'pop', { gain: 0.2 }); cue(tSunny - 0.1, 'slide', { dur: 0.5, gain: 0.12 }); cue(tNobody, 'tock', { gain: 0.22 });

  // ---------------------------------------------------------------- 3. FRIEND + GUESS (lines 4-5): two stands, rain or shine?
  add({ id: 'friend', at: L(4) - 0.05, note: 'cut; header "Her friend / Sells two things" then "Quick guess / Rain or shine?"; left umbrella stand, right the friend\'s stand: umbrellas on "umbrellas", cones on "ice cream"; weather flips sun/rain on "rain or shine"; "?" over both on "Guess"; timer dots in the pause',
    draw(lt, d, t) {
      fillAll(C.desk);
      if (t < L(5) - 0.1) header('HER FRIEND', 'Sells two things', 1, { maxW: 600 });
      else header('QUICK GUESS', 'Rain or shine?', rise(t, L(5) - 0.1).a, { maxW: 600 });
      ctx.fillStyle = '#14171A'; ctx.fillRect(0, 1210, 1080, 140);
      stand(280, 1210, 0.68, { sign: 'UMBRELLAS', umb: 1, t, mood: 0.5 });
      stand(790, 1210, 0.68, { sign: 'BOTH', umb: seg(t, tUmb4 - 0.15, tUmb4 + 0.35), ice: seg(t, tIce - 0.15, tIce + 0.35), t: t + 1, cap: C.amber });
      text('Only umbrellas', 280, 1290, { f: FONT.sans(800), size: 44, color: C.muted, align: 'center' });
      const ba = rise(t, tIce - 0.1); if (ba.a > 0) text('Umbrellas + ice cream', 790, 1290 + ba.dy, { f: FONT.sans(800), size: 44, color: C.amber, align: 'center', alpha: ba.a });
      const wk = seg(t, tRain - 0.2, tRain + 0.1);
      if (wk > 0) { const ph = Math.floor((t - tShine + 0.1) / 0.55) % 2, isRain = t < tShine - 0.1 ? true : ph === 1;
        if (isRain) cloud(540, 580, 1.7, t, wk); else sun(540, 580, 70, t, wk); }
      const qa = rise(t, tGuess - 0.1);
      if (qa.a > 0) { text('?', 280, 780 - qa.dy, { f: FONT.serif(900, true), size: 140, color: C.amber, align: 'center', alpha: qa.a });
        text('?', 790, 780 - qa.dy, { f: FONT.serif(900, true), size: 140, color: C.amber, align: 'center', alpha: qa.a }); }
      const dk = seg(t, tShine + 0.35, L(6) - 0.02);
      if (dk > 0) for (let i = 0; i < 3; i++) disc(480 + i * 60, 740, 13, dk > (i + 0.2) / 3 ? C.amber : C.faint);
    } });
  cue(tUmb4 - 0.1, 'pop', { gain: 0.16 }); cue(tIce - 0.1, 'pop', { gain: 0.2 }); cue(tGuess - 0.05, 'tock', { gain: 0.22 });

  // ---------------------------------------------------------------- 4. ANSWER (line 6): a hypothetical week of sales
  const WX = [380, 500, 620, 740, 860], RAINY = [false, false, true, false, true], UNIT = 42;
  const A = RAINY.map((r) => ({ u: r ? 4 : 0, i: 0 })), B = RAINY.map((r) => ({ u: r ? 4 : 0, i: r ? 0 : 3 }));
  add({ id: 'answer', at: L(6) - 0.05, note: 'cut; header "The friend / Something sells"; 5 days with weather icons; sales bars "Only umbrellas" and "Both" (umbrellas cool, ice cream amber); check on "friend"; bars rise day by day; pen circles on the empty sunny days on "slow"; "Ice cream helps" on "the other can help"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('THE FRIEND', 'Something sells', 1, { maxW: 600 });
      ctx.save(); rr(50, 380, 980, 940, 28); ctx.fillStyle = C.panel; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.panelEdge; ctx.stroke(); ctx.restore();
      text('Hypothetical example', 84, 432, { f: FONT.sans(700), size: 30, color: C.muted });
      ctx.fillStyle = C.cool; rr(540, 410, 26, 26, 6); ctx.fill(); text('Umbrellas', 578, 434, { f: FONT.sans(800), size: 32, color: C.ink });
      ctx.fillStyle = C.amber; rr(770, 410, 26, 26, 6); ctx.fill(); text('Ice cream', 808, 434, { f: FONT.sans(800), size: 32, color: C.ink });
      WX.forEach((x, i) => { if (RAINY[i]) cloud(x, 520, 0.5, t, 1); else sun(x, 520, 22, t, 1);
        text(DAYS[i], x, 600, { f: FONT.mono(600), size: 30, color: C.muted, align: 'center' }); });
      const rows = [[A, 900, 'Only', 'umbrellas', C.muted], [B, 1240, 'Both', 'things', C.amber]];
      rows.forEach(([vals, base, l1, l2, col]) => {
        ctx.fillStyle = C.faint; ctx.fillRect(300, base, 640, 3);
        text(l1, 84, base - 90, { f: FONT.sans(800), size: 46, color: col }); text(l2, 84, base - 40, { f: FONT.sans(800), size: 46, color: col });
        vals.forEach((v, i) => { const k = E.out3(seg(t, L(6) + 0.1 + i * 0.32, L(6) + 0.45 + i * 0.32)); if (k <= 0) return;
          const hu = v.u * UNIT * k, hi = v.i * UNIT * k, x = WX[i];
          if (hu > 0) { ctx.fillStyle = C.cool; rr(x - 36, base - hu, 72, hu, 8); ctx.fill(); }
          if (hi > 0) { ctx.fillStyle = C.amber; rr(x - 36, base - hu - hi, 72, hi, 8); ctx.fill(); }
          if (v.u + v.i === 0) text('0', x, base - 18, { f: FONT.mono(700), size: 40, color: C.muted, align: 'center', alpha: k }); });
      });
      check(265, 1110, seg(t, tFriend6 - 0.1, tFriend6 + 0.3), 64);
      const sk = seg(t, tSlow - 0.15, tSlow + 0.35);
      if (sk > 0) { penCircle(440, 870, 110, 60, E.pen(sk), C.amber, 6, 5); penCircle(740, 870, 60, 60, E.pen(seg(sk, 0.3, 1)), C.amber, 6, 6);
        chip('Sunny: slow', 620, 668, { f: FONT.sans(800), size: 40, align: 'center', alpha: seg(sk, 0.3, 1), bg: C.panelEdge, fg: C.amber }); }
      const ha = rise(t, tOther - 0.12);
      if (ha.a > 0) chip('Ice cream helps', 440, 1010 + ha.dy, { f: FONT.sans(800), size: 44, align: 'center', alpha: ha.a });
    } });
  cue(tFriend6, 'tock', { gain: 0.2 }); cue(tSlow - 0.05, 'slide', { dur: 0.4, gain: 0.1 }); cue(tOther - 0.05, 'pop', { gain: 0.2 });

  // ---------------------------------------------------------------- 5. TERM (line 7): spread the eggs over four baskets
  const SMALL = [190, 413, 637, 860], NAMES = ['Kites', 'Bread', 'Tools', 'Games'], SB = [170, 96];
  const BIG = slots(12, 380, 1.0), SM = slots(3, SB[0], 0.85), SRIM = 1130;
  add({ id: 'spread', at: L(7) - 0.05, trans: 'wipe', note: 'wipe (the one wipe); header "With stocks / Spread your money"; one big basket of 12 eggs + "Your money" chip; eggs hop into four small baskets on "spreading"; labels Kites / Bread / Tools / Games on "different"; the one stamp "Diversification"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('WITH STOCKS', 'Spread your money', rise(t, L(7) - 0.05).a, { maxW: 600 });
      ctx.fillStyle = '#14171A'; ctx.fillRect(0, 1240, 1080, 110);
      const bigA = 1 - seg(t, tDiff - 0.1, tDiff + 0.3), BX = 540, BY = 720;
      const hop = (j) => E.inout3(seg(t, tSpread - 0.1 + j * 0.07, tSpread + 0.35 + j * 0.07));
      basket(BX, BY, 380, 180, { eggs: BIG.filter((_, j) => hop(j) <= 0), alpha: bigA });
      const ma = rise(t, tStocks - 0.1);
      if (ma.a > 0 && bigA > 0) chip('Your money', BX, 960 + ma.dy, { f: FONT.sans(800), size: 48, align: 'center', alpha: ma.a * bigA });
      SMALL.forEach((x, b) => {
        const la = rise(t, tDiff - 0.1 + b * 0.1);
        basket(x, SRIM, SB[0], SB[1], { eggs: SM.filter((_, k) => hop(b * 3 + k) >= 1), eggS: 0.85, alpha: E.out3(seg(t, tSpread - 0.35, tSpread)) });
        if (la.a > 0) chip(NAMES[b], x, 1296 + la.dy, { f: FONT.sans(800), size: 44, align: 'center', alpha: la.a, bg: C.panelEdge, fg: C.ink });
      });
      BIG.forEach((e, j) => { const u = hop(j); if (u <= 0 || u >= 1) return; const b = Math.floor(j / 3), s = SM[j % 3];
        const p = arcPt([BX + e.dx, BY + e.dy], [SMALL[b] + s.dx, SRIM + s.dy], u, 160); egg(p[0], p[1], lerp(1, 0.85, u), { rot: u * 3 }); });
      stamp('Diversification', tDiv - 0.08, t, { x: 540, y: 640, size: 84, rot: -0.04 });
    } });
  cue(tSpread - 0.05, 'slide', { dur: 0.8, gain: 0.12 }); cue(tDiff - 0.05, 'pop', { gain: 0.16 }); cue(tDiv - 0.06, 'thud', { gain: 0.3 });

  // ---------------------------------------------------------------- 6. BAD NEWS (line 8): one company drops, one basket cracks
  const { candles: KC } = buildCandles({ start: 20, seed: 30, legs: [{ to: 21.2, n: 3, counter: 0.3 }, { to: 19.4, n: 2 }, { to: 20.9, n: 3, counter: 0.2 },
    { o: 20.5, h: 20.8, l: 9.6, c: 10.4 }, { o: 10.4, h: 11.7, l: 9.9, c: 11.1 }, { o: 11.1, h: 11.5, l: 10.1, c: 10.6 }] });
  const KBOX = { x: 50, y: 400, w: 980, h: 540 };
  const kch = makeChart(KC, KBOX, { decimals: 0 });
  const KV = kch.fit(0, KC.length - 1, 0.12, { hi: 25, right: 2.2 });
  add({ id: 'badnews', at: L(8) - 0.05, note: 'cut; hypothetical candle chart "Kites" above the four baskets; on "bad news" a big red candle forms + "Bad news" note; the Kites basket shakes and 2 of its 3 eggs crack on "hurts"; bracket + "A small part" chip on "small part"',
    draw(lt, d, t) {
      fillAll(C.desk);
      const rv = 8 + seg(t, tBad - 0.1, tNews + 0.35) + 2 * seg(t, tHurts, tSmall + 0.3);
      kch.draw({ view: KV, reveal: Math.max(8.001, rv) });
      text('Kites', KBOX.x + 34, KBOX.y + 116, { f: FONT.serif(900), size: 64, color: C.ink });
      const nk = seg(t, tNews - 0.15, tNews + 0.45);
      if (nk > 0) kch.note(8, 10.2, 'Bad news', nk, { dx: -60, dy: 40, size: 46, align: 'right' });
      ctx.fillStyle = '#14171A'; ctx.fillRect(0, 1240, 1080, 110);
      const shake = seg(t, tHurts - 0.1, tHurts + 0.4), sh = Math.sin(shake * 40) * 0.08 * (1 - shake);
      SMALL.forEach((x, b) => {
        const eg = SM.map((s, k) => ({ ...s, crack: b === 0 && k < 2 ? seg(t, tHurts + k * 0.15, tHurts + 0.5 + k * 0.15) : 0 }));
        basket(x, SRIM, SB[0], SB[1], { eggs: eg, eggS: 0.85, rot: b === 0 ? sh : 0 });
        chip(NAMES[b], x, 1296, { f: FONT.sans(800), size: 44, align: 'center', bg: b === 0 ? C.amberDim : C.panelEdge, fg: b === 0 ? C.amber : C.ink });
      });
      const sa = rise(t, tSmall - 0.15);
      if (sa.a > 0) { penStroke([[90, 1010], [90, 990], [290, 990], [290, 1010]], E.pen(seg(t, tSmall - 0.15, tSmall + 0.25)), C.amber, 6, 7);
        chip('A small part', 330, 990 + sa.dy, { f: FONT.sans(800), size: 46, alpha: sa.a }); }
    } });
  cue(tBad - 0.05, 'slide', { dur: 0.5, gain: 0.14 }); cue(tHurts + 0.05, 'tock', { gain: 0.18 }); cue(tHurts + 0.2, 'tock', { gain: 0.16 }); cue(tSmall - 0.1, 'pop', { gain: 0.18 });

  // ---------------------------------------------------------------- 7. NO PROMISE + WHOLE MARKET (lines 9-10)
  const MINI = SMALL.map((x, b) => {
    const { candles } = buildCandles({ start: 20, seed: 40 + b * 7, legs: [{ to: 21 + (b % 2), n: 4, counter: 0.3 }, { to: 20 - (b % 3) * 0.4, n: 3 }, { to: 21.5, n: 3, counter: 0.2 }, { to: 15.5 + b * 0.4, n: 3, counter: 0 }] });
    const box = { x: x - 104, y: 470, w: 208, h: 330 }, ch = makeChart(candles, box, { axisW: 14, decimals: 0 });
    return { ch, view: ch.fit(0, candles.length - 1, 0.1, { right: 0.9 }) };
  });
  add({ id: 'market', at: L(9) - 0.05, note: 'cut; header "But / No promise" on "no promise"; four hypothetical mini charts over the four baskets on a shelf "The whole market"; on "whole market falls" the shelf drops a step, all four charts form red candles together and one egg cracks in every basket; "Your mix can fall too" on "fall too"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('BUT', 'No promise', rise(t, tNo - 0.15).a, { maxW: 600 });
      text('Hypothetical example', 84, 450, { f: FONT.sans(700), size: 30, color: C.muted });
      const fk = seg(t, tWhole - 0.1, tFalls + 0.5);
      MINI.forEach(({ ch, view }) => ch.draw({ view, reveal: 10.001 + 3 * fk, axis: false, grid: false, tag: false, priceTag: false }));
      const dk = seg(t, tFalls - 0.15, tFalls + 0.35), sy = 1150 + E.settle(dk) * 50;
      ctx.save(); ctx.translate(540, sy + 12); ctx.rotate(-0.025 * dk); ctx.fillStyle = '#3A424C'; rr(-500, -12, 1000, 26, 8); ctx.fill(); ctx.restore();
      SMALL.forEach((x, b) => {
        const eg = SM.map((s, k) => ({ ...s, crack: k === (b % 3) ? seg(t, tFalls + 0.1 + b * 0.12, tFalls + 0.6 + b * 0.12) : 0 }));
        basket(x, sy - SB[1], SB[0], SB[1], { eggs: eg, eggS: 0.85 });
      });
      text('The whole market', 540, sy + 92, { f: FONT.sans(800), size: 46, color: C.muted, align: 'center' });
      const fa = rise(t, tFall - 0.12);
      if (fa.a > 0) chip('Your mix can fall too', 540, 878 + fa.dy, { f: FONT.sans(800), size: 50, align: 'center', alpha: fa.a });
    } });
  cue(tNo - 0.05, 'tock', { gain: 0.18 }); cue(tFalls - 0.1, 'thud', { gain: 0.3 }); cue(tFall - 0.08, 'pop', { gain: 0.18 });

  // ---------------------------------------------------------------- 8. QUESTION (line 11): which stand would you run?
  add({ id: 'question', at: L(11) - 0.05, trans: 'fade', note: 'fade; the teacher steps forward (centred); the two stands below with their labels; a pen circle walks stand to stand; "Your pick?" chip on "stand"',
    draw(lt, d, t) {
      fillAll(C.desk);
      ctx.fillStyle = '#14171A'; ctx.fillRect(0, 1240, 1080, 110);
      stand(280, 1240, 0.56, { sign: 'UMBRELLAS', umb: 1, t, mood: 0.7 });
      stand(800, 1240, 0.56, { sign: 'BOTH', umb: 1, ice: 1, t: t + 1, cap: C.amber });
      text('Only umbrellas', 280, 1306, { f: FONT.sans(800), size: 44, color: C.muted, align: 'center' });
      text('Both', 800, 1306, { f: FONT.sans(800), size: 44, color: C.amber, align: 'center' });
      if (t > tWhich - 0.1) { const walk = seg(t, tWhich - 0.1, tRun + 0.5) * 1.999, si = Math.floor(walk), sk = walk - si;
        penCircle(si ? 800 : 280, 1130, 170, 180, Math.min(1, sk * 1.8), C.amber, 6, 15 + si); }
      const pa = rise(t, tStand - 0.12);
      if (pa.a > 0) chip('Your pick?', 540, 880 + pa.dy, { f: FONT.serif(900), size: 72, align: 'center', alpha: pa.a });
    } });
  cue(tStand - 0.08, 'pop', { gain: 0.24 });

  // ---------------------------------------------------------------- presenter: enters after the hook, steps forward for the question
  const bubble = [
    { t: L(2) + 0.1, ...BUB, enter: true },
    { t: L(3) + 0.2, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(5) + 0.1, ...BUB, look: 'cam', dur: 0.3 },
    { t: L(8) + 0.2, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(10) + 0.5, ...BUB, look: 'cam', dur: 0.3 },
    { t: L(11) + 0.85, ...BUB_CENTER, dur: 0.8 },
  ];
  return { shots, cues, bubble };
}
