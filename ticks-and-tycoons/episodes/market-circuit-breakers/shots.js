// tt-0041 "Can the whole stock market hit pause?" (market-wide circuit breakers)
// Main device: THE BREAKER SWITCH. A home breaker clicks off when too much is plugged in; the market's panel has three
// switches (7%, 13%, 20%) that sit ON their level lines and flip as a hypothetical index line falls into them.
// Everyday objects first: a video player that pauses, then a wall of plugs. Every chart and price path is hypothetical.
import { ctx, C, FONT, lerp, clamp, seg, E, rr, TAU, rnd, fillAll, text, chip, penStroke, penCircle, rise, measure } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { header, hookHeadline, stamp, takeaway } from './core/scene.js';

// ---------------------------------------------------------------- drawing helpers
const METAL = '#2A3038', METAL_EDGE = '#3A424C';

/** a breaker switch: lever up (ON) or down (OFF). flip: 0 = ON, 1 = OFF (animated in between). (x,y) = centre */
function breakerSwitch(x, y, w, h, flip, { alpha = 1, label = null, lit = true } = {}) {
  if (alpha <= 0) return; const f = E.settle(clamp(flip));
  ctx.save(); ctx.globalAlpha *= alpha;
  rr(x - w / 2, y - h / 2, w, h, w * 0.14); ctx.fillStyle = '#1B2025'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = METAL_EDGE; ctx.stroke();
  const sw = w * 0.36, sh = h * 0.62; rr(x - sw / 2, y - sh / 2, sw, sh, sw * 0.3); ctx.fillStyle = '#0B0D0F'; ctx.fill();
  const ly = lerp(y - sh / 2 + sh * 0.27, y + sh / 2 - sh * 0.27, f), lh = sh * 0.46;
  rr(x - sw * 0.62, ly - lh / 2, sw * 1.24, lh, sw * 0.24); ctx.fillStyle = f < 0.5 ? (lit ? C.amber : C.ink) : C.faint; ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x - sw * 0.5, ly - 3, sw, 6);
  ctx.restore();
  const on = f < 0.5;
  text(on ? 'ON' : 'OFF', x, y - h / 2 - 16, { f: FONT.mono(700), size: Math.max(36, w * 0.24), color: on ? C.amber : C.muted, align: 'center', alpha });
  if (label) text(label, x, y + h / 2 + Math.max(40, w * 0.3), { f: FONT.mono(700), size: Math.max(34, w * 0.26), color: C.ink, align: 'center', alpha });
}

/** metal box with a title band */
function metalBox(x, y, w, h, title, a = 1, size = 40) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a;
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; rr(x + 8, y + 12, w, h, 26); ctx.fill();
  rr(x, y, w, h, 26); ctx.fillStyle = METAL; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = METAL_EDGE; ctx.stroke();
  for (const [sx, sy] of [[x + 28, y + 28], [x + w - 28, y + 28], [x + 28, y + h - 28], [x + w - 28, y + h - 28]]) { ctx.beginPath(); ctx.arc(sx, sy, 8, 0, TAU); ctx.fillStyle = C.faint; ctx.fill(); }
  ctx.restore();
  if (title) text(title, x + w / 2, y + 74, { f: FONT.mono(700), size, color: C.ink, align: 'center', alpha: a, spacing: 4 });
}

/** simple appliance icons (flat, ink). kind: toaster | kettle | lamp | fan */
function appliance(kind, x, y, s, a = 1, dark = 0, t = 0) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  const ink = dark > 0.5 ? C.faint : C.ink, ink2 = dark > 0.5 ? '#2C3137' : C.muted;
  ctx.fillStyle = ink; ctx.strokeStyle = ink; ctx.lineWidth = 6; ctx.lineCap = 'round';
  if (kind === 'toaster') {
    if (dark < 0.5) { ctx.fillStyle = '#C9A46A'; const up = 6 + Math.sin(t * 6) * 4; rr(-42, -78 - up, 22, 30, 6); ctx.fill(); rr(16, -78 - up, 22, 30, 6); ctx.fill(); ctx.fillStyle = ink; }
    rr(-70, -60, 140, 90, 26); ctx.fill(); ctx.fillStyle = C.desk; rr(-44, -60, 26, 14, 5); ctx.fill(); rr(14, -60, 26, 14, 5); ctx.fill();
    ctx.fillStyle = ink2; rr(56, -30, 18, 10, 4); ctx.fill();
  } else if (kind === 'kettle') {
    ctx.beginPath(); ctx.moveTo(-50, 30); ctx.lineTo(-38, -50); ctx.lineTo(38, -50); ctx.lineTo(50, 30); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(62, -12, 24, -1.4, 1.4); ctx.stroke(); rr(-20, -64, 40, 14, 6); ctx.fill();
    if (dark < 0.5) { ctx.strokeStyle = C.muted; ctx.lineWidth = 4; for (let k = 0; k < 2; k++) { const o = ((t * 0.8 + k * 0.5) % 1); ctx.beginPath(); ctx.moveTo(-10 + k * 20, -74 - o * 40); ctx.quadraticCurveTo(-20 + k * 20, -90 - o * 40, -10 + k * 20, -106 - o * 40); ctx.stroke(); } }
  } else if (kind === 'lamp') {
    if (dark < 0.5) { ctx.fillStyle = 'rgba(242,181,68,0.18)'; ctx.beginPath(); ctx.moveTo(-40, -30); ctx.lineTo(40, -30); ctx.lineTo(70, 30); ctx.lineTo(-70, 30); ctx.closePath(); ctx.fill(); ctx.fillStyle = ink; }
    ctx.beginPath(); ctx.moveTo(-40, -30); ctx.lineTo(40, -30); ctx.lineTo(24, -80); ctx.lineTo(-24, -80); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(0, 24); ctx.stroke(); rr(-36, 20, 72, 12, 5); ctx.fill();
  } else if (kind === 'fan') {
    ctx.beginPath(); ctx.arc(0, -40, 46, 0, TAU); ctx.lineWidth = 6; ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(0, 24); ctx.stroke(); rr(-34, 20, 68, 12, 5); ctx.fill();
    const sp = dark < 0.5 ? t * 9 : 0; for (let k = 0; k < 3; k++) { const an = sp + k * TAU / 3; ctx.save(); ctx.translate(0, -40); ctx.rotate(an); ctx.beginPath(); ctx.ellipse(0, -20, 11, 22, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  }
  ctx.restore();
}

/** a small person (head + shoulders) */
function person(x, y, s, col = C.ink, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col;
  ctx.beginPath(); ctx.arc(x, y - 52 * s, 30 * s, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - 50 * s, y + 40 * s); ctx.quadraticCurveTo(x - 50 * s, y - 14 * s, x, y - 14 * s); ctx.quadraticCurveTo(x + 50 * s, y - 14 * s, x + 50 * s, y + 40 * s); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function pauseIcon(x, y, r, a = 1, sc = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = 'rgba(15,17,19,0.82)'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.amber; ctx.stroke();
  ctx.fillStyle = C.amber; rr(-r * 0.34, -r * 0.42, r * 0.22, r * 0.84, 6); ctx.fill(); rr(r * 0.12, -r * 0.42, r * 0.22, r * 0.84, 6); ctx.fill();
  ctx.restore();
}

function panel(b) { ctx.save(); rr(b.x, b.y, b.w, b.h, 28); ctx.fillStyle = C.panel; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.panelEdge; ctx.stroke(); ctx.restore(); }

/** deterministic wobbly fall between two percent values over n points */
function fallPts(p0, p1, n, seed, amp = 0.5) {
  const out = []; for (let k = 0; k <= n; k++) { const u = k / n, base = lerp(p0, p1, E.inout3(u) * 0.35 + u * 0.65); const w = (k === 0 || k === n) ? 0 : (rnd(seed * 17 + k) - 0.45) * amp; out.push(base + w); } return out;
}

export function buildShots() {
  const shots = [], cues = [], add = (s) => shots.push(s), cue = (t, type, o = {}) => cues.push({ t, type, ...o });

  // ---------------------------------------------------------------- timing (all on the accepted take)
  const tStop0 = Wd('stop', 0), tDay0 = Wd('day', 0);
  const tHow1 = Wd('how', 1), tBig1 = Wd('big', 1), tDrop1 = Wd('drop', 1);
  const tPlug2 = Wd('plug', 2), tToo2 = Wd('too', 2), tMany2 = Wd('many', 2), tThings2 = Wd('things', 2), tClick2 = Wd('click', 2), tOff2 = Wd('off', 2);
  const tSwitch3 = Wd('switch', 3), tCircuit3 = Wd('circuit', 3);
  const tUS4 = Wd('us', 4), tMkts4 = Wd('markets', 4), tToo4 = Wd('too', 4);
  const tOne5 = Wd('one', 5), tMade5 = Wd('made', 5), tFive5 = Wd('five', 5), tHund5 = Wd('hundred', 5), tComp5 = Wd('companies', 5);
  const tSeven6 = Wd('seven', 6), tYest6 = Wd('yesterday', 6), tStop6 = Wd('stop', 6), tFift6 = Wd('fifteen', 6);
  const tThir7 = Wd('thirteen', 7), tStop7 = Wd('stop', 7), tAgain7 = Wd('again', 7), tTw7 = Wd('twenty', 7), tDone7 = Wd('done', 7);
  const tPeople8 = Wd('people', 8), tThink8 = Wd('think', 8);
  const tPrices9 = Wd('prices', 9), tKeep9 = Wd('keep', 9), tFall9 = Wd('falling', 9);
  const tStock10 = Wd('stock', 10), tPause10 = Wd('pause', 10), tButton10 = Wd('button', 10);
  const tGuess11 = Wd('guessed', 11), tSeven11 = Wd('seven', 11);

  // ---------------------------------------------------------------- 1. HOOK (line 0): a video player; on "stop" it pauses
  const VP = { x: 70, y: 560, w: 940, h: 600 };
  const hookPath = fallPts(0, -6, 60, 3, 0.9);
  add({ id: 'hook', at: 0, noBubble: true, note: 'frame 0: headline "The whole market," / "just stop?"; a video player already playing: a thin falling price line (red = price going down) draws across it, the playhead moves along the bar, LIVE chip; on "stop" a big amber pause icon presses in, the line and playhead freeze, the LIVE chip turns to "PAUSED" (muted); amber "?" on "day"',
    draw(lt, d, t) {
      fillAll(C.desk);
      hookHeadline('The whole market,', 'just stop?', { y: 250, size: 96 });
      ctx.save(); rr(VP.x, VP.y, VP.w, VP.h, 26); ctx.fillStyle = '#121518'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.panelEdge; ctx.stroke(); ctx.restore();
      text('Hypothetical example', VP.x + 34, VP.y + 56, { f: FONT.sans(700), size: 30, color: C.muted });
      const frozen = t >= tStop0 - 0.05, tp = frozen ? tStop0 - 0.05 : t;
      const prog = clamp(0.34 + tp * 0.3);
      chip(frozen ? 'PAUSED' : 'LIVE', VP.x + VP.w - 30, VP.y + 48, { f: FONT.mono(700), size: 30, align: 'right', bg: frozen ? C.panelEdge : C.amber, fg: frozen ? C.muted : C.desk, pad: 12 });
      const gx0 = VP.x + 50, gx1 = VP.x + VP.w - 60, gy0 = VP.y + 120, gy1 = VP.y + VP.h - 130;
      ctx.save(); ctx.strokeStyle = C.grid; ctx.lineWidth = 2; for (let k = 0; k < 4; k++) { const y = lerp(gy0, gy1, k / 3); ctx.beginPath(); ctx.moveTo(gx0, y); ctx.lineTo(gx1, y); ctx.stroke(); } ctx.restore();
      const n = Math.max(2, Math.round(prog * 60)), pts = hookPath.slice(0, n + 1).map((p, k) => [lerp(gx0, gx1, k / 60), lerp(gy0 + 20, gy1, -p / 6)]);
      penStroke(pts, 1, C.bear, 6, 11);
      const last = pts[pts.length - 1]; ctx.save(); ctx.fillStyle = C.bear; ctx.beginPath(); ctx.arc(last[0], last[1], 10, 0, TAU); ctx.fill(); ctx.restore();
      const by = VP.y + VP.h - 60, bx0 = VP.x + 130, bx1 = VP.x + VP.w - 50;
      ctx.save(); ctx.fillStyle = C.faint; rr(bx0, by - 5, bx1 - bx0, 10, 5); ctx.fill(); ctx.fillStyle = C.amber; rr(bx0, by - 5, (bx1 - bx0) * prog, 10, 5); ctx.fill();
      ctx.beginPath(); ctx.arc(bx0 + (bx1 - bx0) * prog, by, 16, 0, TAU); ctx.fill(); ctx.restore();
      ctx.save(); ctx.fillStyle = C.ink; ctx.translate(VP.x + 66, by);
      if (frozen) { ctx.beginPath(); ctx.moveTo(-14, -20); ctx.lineTo(20, 0); ctx.lineTo(-14, 20); ctx.closePath(); ctx.fill(); }
      else { rr(-16, -20, 11, 40, 3); ctx.fill(); rr(5, -20, 11, 40, 3); ctx.fill(); }
      ctx.restore();
      if (frozen) { const k = seg(t, tStop0 - 0.05, tStop0 + 0.15); pauseIcon(VP.x + VP.w / 2, VP.y + VP.h / 2 - 20, 110, E.out3(k), lerp(1.12, 1, E.out3(k))); }
      const q = rise(t, tDay0 - 0.1);
      if (q.a > 0) text('?', 540, 1322 - q.dy, { f: FONT.serif(900, true), size: 150, color: C.amber, align: 'center', alpha: q.a });
    } });
  cue(tStop0 - 0.05, 'thud', { gain: 0.14 }); cue(tDay0 - 0.08, 'pop', { gain: 0.09 });

  // ---------------------------------------------------------------- 2. GUESS (line 1): a drop ruler with a bobbing marker
  const RX = 330, RY0 = 560, RY1 = 1270, yP = (p) => lerp(RY0, RY1, p / 50);
  add({ id: 'guess', at: L(1) - 0.04, noBubble: true, note: 'cut; header "QUICK GUESS" / "How big a drop?"; a vertical drop ruler 0% to -50% (ticks every 5%); an amber marker slides up and down it without settling; chips "1%?" on "how", "7%?" on "big", "50%?" on "drop", each at its height with a pen tick',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('QUICK GUESS', 'How big a drop?', 1, { maxW: 900 });
      ctx.save(); ctx.fillStyle = C.panel; rr(RX - 22, RY0 - 20, 44, RY1 - RY0 + 40, 20); ctx.fill(); ctx.restore();
      for (let p = 0; p <= 50; p += 5) { const y = yP(p), big = p % 25 === 0; ctx.save(); ctx.strokeStyle = C.faint; ctx.lineWidth = big ? 4 : 2; ctx.beginPath(); ctx.moveTo(RX - (big ? 60 : 40), y); ctx.lineTo(RX - 22, y); ctx.stroke(); ctx.restore(); if (big) text((p ? '\u2212' : '') + p + '%', RX - 74, y + 12, { f: FONT.mono(600), size: 34, color: C.muted, align: 'right' }); }
      const mp = 25 + 22 * Math.sin((t - L(1)) * 3.1);
      ctx.save(); ctx.fillStyle = C.amber; const my = yP(mp); ctx.beginPath(); ctx.moveTo(RX + 30, my); ctx.lineTo(RX + 66, my - 22); ctx.lineTo(RX + 66, my + 22); ctx.closePath(); ctx.fill(); ctx.restore();
      [['1%?', 1, tHow1], ['7%?', 7, tBig1], ['50%?', 50, tDrop1]].forEach(([s, p, t0], j) => {
        const a = rise(t, t0 - 0.12); if (a.a <= 0) return; const y = yP(p) + (p === 1 ? -34 : p === 7 ? 40 : 0);
        penStroke([[RX + 90, yP(p)], [RX + 200, y]], E.pen(seg(t, t0 - 0.12, t0 + 0.1)), C.muted, 4, 50 + j);
        chip(s, RX + 220, y - a.dy, { f: FONT.mono(700), size: 56, bg: C.panelEdge, fg: C.ink, alpha: a.a, pad: 22 });
      });
    } });
  cue(L(1), 'slide', { dur: 0.4, gain: 0.05 }); cue(tHow1 - 0.08, 'tock', { gain: 0.07 }); cue(tBig1 - 0.08, 'tock', { gain: 0.07 }); cue(tDrop1 - 0.08, 'tock', { gain: 0.07 });

  // ---------------------------------------------------------------- 3. HOME (line 2): too many plugs, click, power off
  const STRIP = { x: 110, y: 1180, w: 520, h: 56 };
  const APPS = [['toaster', 180, 1000, tPlug2], ['kettle', 330, 1000, tToo2], ['lamp', 480, 990, tMany2], ['fan', 610, 985, tThings2]];
  const BRK = { x: 730, y: 560, w: 250, h: 380 };
  add({ id: 'home', at: L(2) - 0.04, note: 'cut; header "AT HOME" / "Too many plugs"; a room wall with a ceiling lamp (warm cone), a power strip on the floor; toaster, kettle, lamp, fan pop in with cords on "plug", "too", "many", "things" (toast bobbing, fan spinning, steam); a metal breaker box on the right wall, switch ON; on "click" the switch flips OFF and the room goes dark (lamp cone gone, appliances grey, fan stops); "Power off" chip on "off"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('AT HOME', 'Too many plugs', 1, { maxW: 600 });
      const off = t >= tClick2 - 0.02, dk = E.out3(seg(t, tClick2 - 0.02, tClick2 + 0.15));
      ctx.save(); rr(60, 470, 960, 840, 28); ctx.fillStyle = '#171B20'; ctx.fill(); ctx.restore();
      ctx.save(); ctx.fillStyle = '#1E2329'; ctx.fillRect(60, 1240, 960, 70); ctx.restore();
      ctx.save(); ctx.strokeStyle = C.faint; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(380, 470); ctx.lineTo(380, 560); ctx.stroke(); ctx.fillStyle = off ? C.faint : C.ink; ctx.beginPath(); ctx.moveTo(330, 600); ctx.lineTo(430, 600); ctx.lineTo(400, 560); ctx.lineTo(360, 560); ctx.closePath(); ctx.fill(); ctx.restore();
      if (dk < 1) { ctx.save(); ctx.globalAlpha = 1 - dk; ctx.fillStyle = 'rgba(242,181,68,0.10)'; ctx.beginPath(); ctx.moveTo(330, 600); ctx.lineTo(430, 600); ctx.lineTo(640, 1240); ctx.lineTo(120, 1240); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.arc(380, 604, 16, 0, TAU); ctx.fillStyle = C.amber; ctx.fill(); ctx.restore(); }
      ctx.save(); rr(STRIP.x, STRIP.y, STRIP.w, STRIP.h, 14); ctx.fillStyle = off ? C.faint : C.muted; ctx.fill(); ctx.restore();
      for (let k = 0; k < 4; k++) { ctx.save(); ctx.fillStyle = C.desk; rr(STRIP.x + 40 + k * 120, STRIP.y + 14, 60, 28, 8); ctx.fill(); ctx.restore(); }
      if (!off) { ctx.save(); ctx.fillStyle = C.amber; ctx.beginPath(); ctx.arc(STRIP.x + STRIP.w - 20, STRIP.y + 28, 7, 0, TAU); ctx.fill(); ctx.restore(); }
      ctx.save(); ctx.strokeStyle = C.faint; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(STRIP.x + STRIP.w, STRIP.y + 28); ctx.quadraticCurveTo(720, STRIP.y + 20, 760, 1240); ctx.stroke(); ctx.restore();
      APPS.forEach(([kind, x, y, t0], k) => {
        const a = seg(t, t0 - 0.12, t0 + 0.1); if (a <= 0) return;
        penStroke([[x, y + 40], [x + 10, y + 120], [STRIP.x + 70 + k * 120, STRIP.y + 14]], E.pen(a), off ? C.faint : C.muted, 5, 60 + k);
        appliance(kind, x, y - (1 - E.out3(a)) * 14, 1, E.out3(a), dk, t);
      });
      metalBox(BRK.x, BRK.y, BRK.w, BRK.h, 'BREAKER', 1, 30);
      breakerSwitch(BRK.x + BRK.w / 2, BRK.y + 230, 110, 180, seg(t, tClick2 - 0.06, tClick2 + 0.08));
      if (dk > 0) { ctx.save(); ctx.globalAlpha = 0.38 * dk; ctx.fillStyle = '#05070A'; rr(60, 470, 960, 840, 28); ctx.fill(); ctx.restore(); breakerSwitch(BRK.x + BRK.w / 2, BRK.y + 230, 110, 180, 1, { alpha: dk }); }
      if (t > tClick2 - 0.1) penCircle(BRK.x + BRK.w / 2, BRK.y + 230, 100, 150, E.pen(seg(t, tClick2 - 0.1, tClick2 + 0.3)), C.amber, 6, 71);
      const pa = rise(t, tOff2 - 0.15); if (pa.a > 0) chip('Power off', BRK.x + BRK.w / 2, BRK.y + BRK.h + 70 - pa.dy, { f: FONT.sans(800), size: 44, align: 'center', bg: C.panelEdge, fg: C.ink, alpha: pa.a });
    } });
  APPS.forEach(([, , , t0]) => cue(t0 - 0.06, 'tock', { gain: 0.06 })); cue(tClick2 - 0.04, 'slam', { gain: 0.14 });

  // ---------------------------------------------------------------- 4. THE SWITCH (line 3): close-up, named
  const BB = { x: 240, y: 480, w: 600, h: 700 };
  add({ id: 'breaker', at: L(3) - 0.04, note: 'cut (push in to the box); header "THAT SWITCH" / "Has a name"; the metal breaker box big, four small switches ON (amber) and one big switch OFF in the middle; it wiggles on "switch"; a pen circle on "circuit" and the serif label "Circuit breaker" (amber italic) below the box',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('THAT SWITCH', 'Has a name', 1, { maxW: 600 });
      metalBox(BB.x, BB.y, BB.w, BB.h, 'HOME BREAKER BOX', 1, 34);
      [[BB.x + 130, BB.y + 250], [BB.x + 130, BB.y + 510], [BB.x + BB.w - 130, BB.y + 250], [BB.x + BB.w - 130, BB.y + 510]].forEach(([x, y]) => breakerSwitch(x, y, 90, 140, 0));
      const wig = Math.sin(seg(t, tSwitch3 - 0.1, tSwitch3 + 0.35) * Math.PI * 3) * 8 * (1 - seg(t, tSwitch3, tSwitch3 + 0.4));
      breakerSwitch(BB.x + BB.w / 2 + wig, BB.y + 380, 150, 250, 1);
      if (t > tCircuit3 - 0.2) penCircle(BB.x + BB.w / 2, BB.y + 380, 120, 190, E.pen(seg(t, tCircuit3 - 0.2, tCircuit3 + 0.25)), C.amber, 7, 81);
      const a = rise(t, tCircuit3 - 0.1);
      if (a.a > 0) text('Circuit breaker', 540, BB.y + BB.h + 84 - a.dy, { f: FONT.serif(900, true), size: 80, color: C.amber, align: 'center', alpha: a.a });
    } });
  cue(L(3), 'slide', { dur: 0.3, gain: 0.05 }); cue(tCircuit3 - 0.1, 'pop', { gain: 0.1 });

  // ---------------------------------------------------------------- 5. THE MARKET'S PANEL (line 4): three switches, all ON
  const MB = { x: 110, y: 520, w: 860, h: 640 };
  add({ id: 'market-panel', at: L(4) - 0.04, note: 'cut; header "US STOCK MARKETS" / "Have them too"; a wider metal panel "US STOCK MARKETS" with three big switches, all ON (amber), appearing left to right on "US", "markets", "too"; each has a "?" label (the numbers come later); pen underline under the panel on "too"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('US STOCK MARKETS', 'Have them too', 1, { maxW: 600 });
      metalBox(MB.x, MB.y, MB.w, MB.h, 'US STOCK MARKETS', 1, 38);
      [tUS4, tMkts4, tToo4].forEach((t0, k) => { const a = rise(t, t0 - 0.15); if (a.a > 0) breakerSwitch(MB.x + 180 + k * 250, MB.y + 340 - a.dy, 150, 250, 0, { alpha: a.a, label: '?' }); });
      if (t > tToo4 - 0.1) penStroke([[MB.x + 40, MB.y + MB.h + 40], [MB.x + MB.w / 2, MB.y + MB.h + 48], [MB.x + MB.w - 40, MB.y + MB.h + 36]], E.pen(seg(t, tToo4 - 0.1, tToo4 + 0.3)), C.amber, 6, 91);
    } });
  [tUS4, tMkts4, tToo4].forEach((t0) => cue(t0 - 0.1, 'tock', { gain: 0.06 }));

  // ---------------------------------------------------------------- 6. ONE NUMBER (line 5): the S&P 500 card fed by 500 dots
  const GX = 168, GY = 780, COLS = 25, ROWS = 20, GAP = 31;
  add({ id: 'index', at: L(5) - 0.04, note: 'cut; header "THEY WATCH" / "One number"; a card "S&P 500" (mono) on "one"; a pen arrow from the grid up to the card on "made"; 500 small ink dots (25 x 20) sweep in on "five hundred"; "500 big US companies" on "companies"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('THEY WATCH', 'One number', 1, { maxW: 600 });
      const ca = rise(t, tOne5 - 0.15);
      if (ca.a > 0) {
        ctx.save(); ctx.globalAlpha *= ca.a; rr(290, 520 - ca.dy, 500, 170, 24); ctx.fillStyle = C.panel; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.amber; ctx.stroke(); ctx.restore();
        text('S&P 500', 540, 632 - ca.dy, { f: FONT.mono(700), size: 84, color: C.ink, align: 'center', alpha: ca.a });
      }
      if (t > tMade5 - 0.1) penStroke([[540, GY - 30], [546, 770], [540, 712]], E.pen(seg(t, tMade5 - 0.1, tMade5 + 0.25)), C.amber, 6, 95);
      if (t > tMade5) { const a = seg(t, tMade5 + 0.15, tMade5 + 0.3); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = C.amber; ctx.beginPath(); ctx.moveTo(540, 700); ctx.lineTo(520, 732); ctx.lineTo(560, 732); ctx.closePath(); ctx.fill(); ctx.restore(); }
      const dk = seg(t, tFive5 - 0.15, tHund5 + 0.5);
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        const idx = r * COLS + c, u = (c + r * 0.6) / (COLS + ROWS * 0.6), a = E.out3(seg(dk, u * 0.75, u * 0.75 + 0.25)); if (a <= 0) continue;
        ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = idx % 7 === 0 ? C.muted : C.ink; ctx.beginPath(); ctx.arc(GX + c * GAP, GY + r * GAP * 0.72 + 14, 9, 0, TAU); ctx.fill(); ctx.restore();
      }
      const la = rise(t, tComp5 - 0.15);
      if (la.a > 0) text('500 big US companies', 540, 1318 - la.dy, { f: FONT.sans(800), size: 52, color: C.amber, align: 'center', alpha: la.a });
    } });
  cue(tOne5 - 0.1, 'pop', { gain: 0.09 }); cue(tFive5 - 0.1, 'slide', { dur: 0.6, gain: 0.05 });

  // ---------------------------------------------------------------- 7. THE FALL (lines 6-7): line falls into the switches
  const CB = { x: 50, y: 440, w: 980, h: 900 };
  const cx0 = CB.x + 60, cx1 = CB.x + 690, cyTop = CB.y + 170, cyBot = CB.y + CB.h - 90;
  const PY = (p) => lerp(cyTop, cyBot, -p / 22), UX = (u) => lerp(cx0, cx1, u);
  const SWX = CB.x + 850;
  const f1 = fallPts(0, -7, 24, 5, 0.9), f2 = fallPts(-7, -13, 12, 7, 0.8), f3 = fallPts(-13, -20, 12, 9, 0.8);
  const SEGS = [
    { u0: 0.00, u1: 0.36, pts: f1, t0: L(6) - 0.1, t1: tYest6 + 0.55 },
    { u0: 0.36, u1: 0.54, flat: -7, t0: tStop6 - 0.15, t1: tFift6 + 0.7 },
    { u0: 0.54, u1: 0.66, pts: f2, t0: tThir7 - 0.15, t1: tThir7 + 0.75 },
    { u0: 0.66, u1: 0.82, flat: -13, t0: tStop7 - 0.15, t1: tAgain7 + 0.5 },
    { u0: 0.82, u1: 0.96, pts: f3, t0: tTw7 - 0.15, t1: tTw7 + 0.6 },
  ];
  const LV = [[-7, '\u22127%', tSeven6, tStop6], [-13, '\u221213%', tThir7, tStop7], [-20, '\u221220%', tTw7, tTw7 + 0.6]];
  add({ id: 'fall', at: L(6) - 0.04, note: 'cut; header "THE RULE" / "Three switches"; "Hypothetical example"; a top muted dashed level "Yesterday\'s close 0%"; three amber dashed levels -7% / -13% / -20% each ending in its breaker switch on the right (ON); a red line (price going down) falls to -7% by "yesterday"; on "stop" switch 1 flips OFF, the line runs flat as a dotted "paused" stretch with a "15 min" chip on "fifteen", the one stamp "Paused"; line 7: falls to -13% on "thirteen", switch 2 OFF on "stop", flat, "15 min" on "again"; on "twenty" falls to -20%, switch 3 OFF, the line stops and "Done for the day" appears on "done"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('THE RULE', 'Three switches', 1, { maxW: 600 });
      panel(CB);
      text('Hypothetical example', CB.x + 34, CB.y + 52, { f: FONT.sans(700), size: 30, color: C.muted });
      const y0 = PY(0); ctx.save(); ctx.setLineDash([10, 10]); ctx.strokeStyle = C.faint; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx0, y0); ctx.lineTo(CB.x + CB.w - 40, y0); ctx.stroke(); ctx.restore();
      text("Yesterday's close", cx0, y0 - 18, { f: FONT.sans(800), size: 34, color: C.muted });
      text('0%', CB.x + CB.w - 40, y0 - 18, { f: FONT.mono(600), size: 34, color: C.muted, align: 'right' });
      LV.forEach(([p, s, tA, tB]) => {
        const a = seg(t, tA - 0.3, tA + 0.2); if (a <= 0) return; const y = PY(p);
        ctx.save(); ctx.globalAlpha = E.out3(a); ctx.setLineDash([16, 12]); ctx.strokeStyle = C.amber; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx0, y); ctx.lineTo(SWX - 64, y); ctx.stroke(); ctx.restore();
        text(s, cx0 + 6, y - 16, { f: FONT.mono(700), size: 40, color: C.amber, alpha: E.out3(a) });
        breakerSwitch(SWX, y + 8, 96, 128, seg(t, tB - 0.08, tB + 0.06), { alpha: E.out3(a) });
      });
      let lastPt = null;
      SEGS.forEach((sg, k) => {
        const p = seg(t, sg.t0, sg.t1); if (p <= 0) return;
        if (sg.flat != null) {
          const y = PY(sg.flat), xa = UX(sg.u0), xb = lerp(xa, UX(sg.u1), p);
          ctx.save(); ctx.setLineDash([4, 12]); ctx.lineCap = 'round'; ctx.strokeStyle = C.muted; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(xa, y); ctx.lineTo(xb, y); ctx.stroke(); ctx.restore();
          lastPt = [xb, y];
        } else {
          const n = sg.pts.length - 1, pts = sg.pts.map((q, j) => [lerp(UX(sg.u0), UX(sg.u1), j / n), PY(q)]);
          penStroke(pts, p, C.bear, 6, 100 + k);
          const m = Math.min(n, Math.floor(p * n)); lastPt = pts[m];
        }
      });
      if (lastPt && t < tDone7 + 0.2) { ctx.save(); ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(lastPt[0], lastPt[1], 9, 0, TAU); ctx.fill(); ctx.restore(); }
      const c1 = rise(t, tFift6 - 0.15); if (c1.a > 0) chip('15 min', UX(0.43), PY(-7) + 58 - c1.dy, { f: FONT.mono(700), size: 34, align: 'center', bg: C.panelEdge, fg: C.ink, alpha: c1.a, pad: 14 });
      const c2 = rise(t, tAgain7 - 0.15); if (c2.a > 0) chip('15 min', UX(0.785), PY(-13) - 56 - c2.dy, { f: FONT.mono(700), size: 34, align: 'center', bg: C.panelEdge, fg: C.ink, alpha: c2.a, pad: 14 });
      const dn = seg(t, tDone7 - 0.2, tDone7 + 0.2);
      if (dn > 0) {
                const a = rise(t, tDone7 - 0.15); chip('Done for the day', UX(0.62), PY(-20) + 92 - a.dy, { f: FONT.sans(800), size: 44, align: 'center', bg: C.amber, fg: C.desk, alpha: a.a });
      }
      stamp('Paused', tStop6 - 0.05, t, { x: 480, y: PY(-7) - 100, size: 66, rot: -0.05 });
    } });
  cue(L(6), 'slide', { dur: 0.4, gain: 0.05 }); cue(tStop6 - 0.08, 'slam', { gain: 0.14 }); cue(tFift6 - 0.08, 'tock', { gain: 0.07 });
  cue(tStop7 - 0.08, 'slam', { gain: 0.12 }); cue(tTw7 + 0.52, 'slam', { gain: 0.12 }); cue(tDone7 - 0.1, 'thud', { gain: 0.14 });

  // ---------------------------------------------------------------- 8. TIME TO THINK (line 8): a 15-minute ring + three people
  const TX = 540, TY = 760, TR = 200;
  add({ id: 'think', at: L(8) - 0.04, note: 'cut; header "WHY PAUSE?" / "Time to think"; a big ring timer "15:00" counting down (amber arc shrinking); three small people below appear on "people", each with a thought bubble that fills with "..." on "think"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('WHY PAUSE?', 'Time to think', 1, { maxW: 600 });
      const el = Math.max(0, t - L(8)) * 3;
      const left = 900 - el, mm = Math.floor(left / 60), ss = Math.floor(left % 60);
      ctx.save(); ctx.strokeStyle = C.panelEdge; ctx.lineWidth = 30; ctx.beginPath(); ctx.arc(TX, TY, TR, 0, TAU); ctx.stroke();
      ctx.strokeStyle = C.amber; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(TX, TY, TR, -Math.PI / 2, -Math.PI / 2 + TAU * (left / 900)); ctx.stroke(); ctx.restore();
      text(`${mm}:${String(ss).padStart(2, '0')}`, TX, TY + 36, { f: FONT.mono(700), size: 110, color: C.ink, align: 'center' });
      text('pause', TX, TY + 96, { f: FONT.sans(800), size: 36, color: C.muted, align: 'center' });
      [330, 540, 750].forEach((x, k) => {
        const a = rise(t, tPeople8 - 0.2 + k * 0.08); if (a.a <= 0) return;
        person(x, 1250 - a.dy, 1.1, C.ink, a.a);
        const b = seg(t, tThink8 - 0.2 + k * 0.08, tThink8 + 0.1 + k * 0.08); if (b <= 0) return;
        ctx.save(); ctx.globalAlpha = E.out3(b); ctx.fillStyle = C.panelEdge; rr(x - 70, 1050, 140, 74, 30); ctx.fill(); ctx.beginPath(); ctx.arc(x - 24, 1134, 10, 0, TAU); ctx.fill(); ctx.restore();
        text('...', x, 1098, { f: FONT.serif(900), size: 60, color: C.amber, align: 'center', alpha: E.out3(b) });
      });
    } });
  cue(tPeople8 - 0.1, 'pop', { gain: 0.08 }); cue(tThink8 - 0.1, 'tock', { gain: 0.07 });

  // ---------------------------------------------------------------- 9. AFTER THE PAUSE (line 9): the fall can go on (the one wipe)
  const AB = { x: 50, y: 440, w: 980, h: 880 };
  const ax0 = AB.x + 60, ax1 = AB.x + AB.w - 80, ayT = AB.y + 160, ayB = AB.y + AB.h - 110, AY = (p) => lerp(ayT, ayB, -p / 14);
  const g1 = fallPts(0, -7, 14, 21, 0.8), g2 = fallPts(-7, -12, 14, 23, 0.9);
  add({ id: 'after', at: L(9) - 0.04, trans: 'wipe', note: 'wipe (the one wipe); header "AFTER THE PAUSE" / "The fall can go on"; "Hypothetical example"; a red line falls to -7%, a dotted muted "paused" stretch, then on "keep" the red line goes on falling; "Can keep falling" on "falling"; a cool chip "A pause is not a fix"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('AFTER THE PAUSE', 'The fall can go on', 1, { maxW: 600 });
      panel(AB); text('Hypothetical example', AB.x + 34, AB.y + 52, { f: FONT.sans(700), size: 30, color: C.muted });
      const yq = AY(-7); ctx.save(); ctx.setLineDash([16, 12]); ctx.strokeStyle = C.amber; ctx.globalAlpha = 0.6; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ax0, yq); ctx.lineTo(ax1, yq); ctx.stroke(); ctx.restore();
      text('\u22127%', ax1, yq - 16, { f: FONT.mono(700), size: 36, color: C.amber, align: 'right' });
      const pA = g1.map((q, j) => [lerp(ax0, lerp(ax0, ax1, 0.36), j / 14), AY(q)]);
      penStroke(pA, 1, C.bear, 6, 121);
      const xa = lerp(ax0, ax1, 0.36), xb = lerp(ax0, ax1, 0.5);
      ctx.save(); ctx.setLineDash([4, 12]); ctx.lineCap = 'round'; ctx.strokeStyle = C.muted; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(xa, yq); ctx.lineTo(xb, yq); ctx.stroke(); ctx.restore();
      text('paused', (xa + xb) / 2, yq + 56, { f: FONT.serif(700, true), size: 40, color: C.muted, align: 'center' });
      const k = seg(t, tKeep9 - 0.2, tFall9 + 0.6);
      const pB = g2.map((q, j) => [lerp(xb, lerp(ax0, ax1, 0.95), j / 14), AY(q)]);
      penStroke(pB, k, C.bear, 6, 123);
      const fa = rise(t, tFall9 - 0.1);
      if (fa.a > 0) text('Can keep falling', lerp(ax0, ax1, 0.45), AY(-12) + 60 - fa.dy, { f: FONT.serif(900, true), size: 58, color: C.ink, align: 'center', alpha: fa.a });
      const ca = rise(t, tPrices9 - 0.1);
      if (ca.a > 0) chip('A pause is not a fix', AB.x + AB.w - 40, AB.y + 50 - ca.dy, { f: FONT.sans(800), size: 36, align: 'right', bg: C.coolDim, fg: C.cool, alpha: ca.a });
    } });
  cue(L(9), 'zip', { gain: 0.06 }); cue(tKeep9 - 0.1, 'slide', { dur: 0.7, gain: 0.05 });

  // ---------------------------------------------------------------- 10. TAKEAWAY (line 10): the teacher steps forward (the one fade)
  add({ id: 'takeaway', at: L(10) - 0.05, trans: 'fade', note: 'fade (the one fade); the teacher steps forward (centred); "Even the stock market" on "stock", "has a pause button." (amber italic) on "pause"; a pause icon presses in on "button"',
    draw(lt, d, t) {
      fillAll(C.desk);
      takeaway(t, '', 'Even the stock market', 'has a pause button.', 0, tStock10 - 0.15, tPause10 - 0.12, { y: 900 });
      const k = seg(t, tButton10 - 0.12, tButton10 + 0.08); if (k > 0) pauseIcon(540, 1250, 56, E.out3(k), lerp(1.12, 1, E.out3(k)));
    } });
  cue(tButton10 - 0.08, 'pop', { gain: 0.09 });

  // ---------------------------------------------------------------- 11. QUESTION (line 11)
  add({ id: 'question', at: L(11) - 0.04, note: 'cut (teacher stays centred); "Would you have guessed" / "seven percent?" (amber italic); chips "Yes" / "No" on "seven"',
    draw(lt, d, t) {
      fillAll(C.desk);
      takeaway(t, '', 'Would you have guessed', 'seven percent?', 0, L(11), tGuess11 - 0.1, { y: 900 });
      const a = rise(t, tSeven11 - 0.15);
      if (a.a > 0) {
        chip('Yes', 380, 1260 - a.dy, { f: FONT.sans(800), size: 58, align: 'center', bg: C.panelEdge, fg: C.ink, alpha: a.a, pad: 30 });
        chip('No', 700, 1260 - a.dy, { f: FONT.sans(800), size: 58, align: 'center', bg: C.panelEdge, fg: C.ink, alpha: a.a, pad: 30 });
      }
    } });
  cue(tSeven11 - 0.08, 'tock', { gain: 0.08 });

  // ---------------------------------------------------------------- presenter bubble
  const BUB = { x: 884, y: 262, r: 128 }, BUB_CENTER = { x: 540, y: 560, r: 230 };
  const bubble = [
    { t: L(2) + 0.1, ...BUB, enter: true },
    { t: L(2) + 0.9, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(4) + 0.3, ...BUB, look: 'cam', dur: 0.3 },
    { t: L(6) + 0.4, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(8) + 0.1, ...BUB, look: 'cam', dur: 0.3 },
    { t: L(9) + 0.6, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(10) + 0.75, ...BUB_CENTER, look: 'cam', dur: 0.8 },
  ];
  return { shots, cues, bubble };
}
