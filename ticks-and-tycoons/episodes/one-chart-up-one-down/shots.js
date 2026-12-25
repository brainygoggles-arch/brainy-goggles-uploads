// tt-0025 "One chart says up, one says down. Which is right?" (timeframe: how much time one candle covers)
// Main device: the amber VIEWFINDER (four corner brackets) that frames a small piece of a big picture and opens it up:
// on a mountain ridge (the last few steps dip down) and on a chart of days (today's one candle opens into 5-minute candles).
// Everything is hypothetical: 'Maple Co.', the hiker and both charts.
import { ctx, C, FONT, W, H, clamp, lerp, seg, E, rr, fillAll, text, chip, penStroke, penCircle, rise, measure } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { buildCandles, makeChart, formingState } from './core/chart.js';
import { BOX, BUB, BUB_CENTER, header, stamp } from './core/scene.js';

export function buildShots() {
  const shots = [], cues = [], add = (s) => shots.push(s), cue = (t, type, o = {}) => cues.push({ t, type, ...o });

  // ---------------------------------------------------------------- price paths (designed, hypothetical)
  // today, in 5-minute candles: opens 61.2, pokes up early, then slides down in steps (78 candles = one session)
  const { candles: intra } = buildCandles({ start: 61.2, seed: 7, legs: [
    { to: 61.55, n: 6, counter: 0.3 }, { to: 60.45, n: 14 }, { to: 60.85, n: 6 }, { to: 59.75, n: 16 },
    { to: 60.15, n: 8 }, { to: 59.25, n: 16 }, { to: 59.55, n: 8, counter: 0.3 }, { to: 59.3, n: 4, counter: 0 } ] });
  const today = { o: intra[0].o, h: Math.max(...intra.map((c) => c.h)), l: Math.min(...intra.map((c) => c.l)), c: intra[intra.length - 1].c };
  // weeks of days climbing from about 40 to 61, then today's candle (built from the 5-minute candles above)
  const { candles: daily } = buildCandles({ start: 40, seed: 3, legs: [
    { to: 46, n: 6 }, { to: 43.5, n: 3 }, { to: 51, n: 6 }, { to: 48.6, n: 3 }, { to: 56.5, n: 6 }, { to: 54.8, n: 2 },
    { to: 61.2, n: 5 }, today ] });
  const N = daily.length, NI = intra.length;

  // ---------------------------------------------------------------- layout
  const boxA = { x: 50, y: 430, w: 475, h: 760 }, boxB = { x: 555, y: 430, w: 475, h: 760 };
  const miniA = makeChart(daily, boxA, { axisW: 140, decimals: 2 }), miniB = makeChart(intra, boxB, { axisW: 140, decimals: 2 });
  const hiA = Math.max(...daily.map((c) => c.h)) + 4, hiB = Math.max(...intra.map((c) => c.h)) + 0.45;
  const vA = miniA.fit(0, N - 1, 0.06, { right: 1.4, hi: hiA }), vB = miniB.fit(0, NI - 1, 0.08, { right: 3, hi: hiB });
  const vA2 = miniA.fit(0, N - 1, 0.06, { right: 6, hi: hiA }), vB2 = miniB.fit(0, NI - 1, 0.08, { right: 16, hi: hiB });
  const chD = makeChart(daily, BOX, { decimals: 2 }), chI = makeChart(intra, BOX, { decimals: 2 });
  const vD = chD.fit(0, N - 1, 0.08, { right: 2 }), vI = chI.fit(0, NI - 1, 0.12, { right: 4 });

  // ---------------------------------------------------------------- small drawing helpers
  const viewfinder = (x0, y0, x1, y1, k, { color = C.amber, label } = {}) => {
    if (k <= 0) return; const a = E.out3(clamp(k)), g = lerp(24, 0, a), L0 = Math.min(64, (x1 - x0) * 0.28, (y1 - y0) * 0.28);
    x0 -= g; y0 -= g; x1 += g; y1 += g;
    ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = color; ctx.lineWidth = 7; ctx.lineCap = 'round';
    for (const [cx, cy, sx, sy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) {
      ctx.beginPath(); ctx.moveTo(cx + sx * L0, cy); ctx.lineTo(cx, cy); ctx.lineTo(cx, cy + sy * L0); ctx.stroke();
    }
    ctx.restore();
    if (label) chip(label, x0, y0 - 40, { f: FONT.sans(800), size: 34, alpha: a });
  };
  const arrow = (x0, y0, x1, y1, k, color, w = 8, seed = 5) => {
    if (k <= 0) return; penStroke([[x0, y0], [x1, y1]], E.pen(clamp(k)), color, w, seed);
    if (k < 0.85) return; const an = Math.atan2(y1 - y0, x1 - x0), hl = 30, a = seg(k, 0.85, 1);
    ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1 - hl * Math.cos(an - 0.5), y1 - hl * Math.sin(an - 0.5)); ctx.lineTo(x1, y1);
    ctx.lineTo(x1 - hl * Math.cos(an + 0.5), y1 - hl * Math.sin(an + 0.5)); ctx.stroke(); ctx.restore();
  };
  // a little hiker: feet at (x, y), s = scale, slope = screen dy/dx under her feet, walking = leg swing on/off
  const hiker = (x, y, s, t, walking = 1, slope = 0) => {
    const sw = Math.sin(t * 9) * 0.45 * walking, lean = clamp(slope, -0.6, 0.6) * 0.35;
    ctx.save(); ctx.translate(x, y); ctx.rotate(lean); ctx.scale(s, s);
    ctx.strokeStyle = C.ink; ctx.lineCap = 'round'; ctx.lineWidth = 5;
    for (const d of [1, -1]) { ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(Math.sin(sw * d) * 22, 0); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(3, -50); ctx.stroke();                                       // torso
    ctx.fillStyle = C.amber; rr(-15, -50, 13, 22, 4); ctx.fill();                                               // backpack
    ctx.beginPath(); ctx.moveTo(2, -44); ctx.lineTo(14 + Math.sin(t * 9 + 1) * 4 * walking, -30); ctx.stroke();  // arm
    ctx.strokeStyle = C.muted; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(16, -32); ctx.lineTo(22, 0); ctx.stroke(); // walking stick
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(4, -61, 10, 0, Math.PI * 2); ctx.fill();                    // head
    ctx.restore();
  };

  // ---------------------------------------------------------------- the mountain (world coordinates = screen at zoom 1)
  const MB = { x: 50, y: 430, w: 980, h: 890 };
  const ridge = [[50, 1300], [150, 1215], [215, 1240], [330, 1085], [400, 1115], [510, 960], [580, 985], [690, 830], [745, 790], [770, 797],
    [790, 815], [812, 830], [835, 822], [880, 770], [960, 690], [1030, 650]];
  const ridgeY = (x) => { for (let i = 1; i < ridge.length; i++) if (x <= ridge[i][0]) { const [a, b] = [ridge[i - 1], ridge[i]]; return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])); } return ridge[ridge.length - 1][1]; };
  const slopeAt = (x) => (ridgeY(x + 2) - ridgeY(x - 2)) / 4;
  const DIP = [790, 812];                                           // the dip the hiker is walking down "right now"
  const tHikeA = L(2), tHikeB = Le(2), tNow = Wd('now', 3), tDips = Wd('dips', 3);
  const hikerX = (t) => t < tHikeB ? lerp(120, 752, E.inout3(seg(t, tHikeA + 0.1, tHikeB))) : lerp(752, 806, E.inout3(seg(t, tNow, Le(3) + 0.4)));
  const walking = (t) => (t > tHikeA && t < tHikeB) || (t > tNow && t < Le(3) + 0.4) ? 1 : 0;
  const tZoomIn = tNow + 0.35, tBoth = Wd('both', 4), tFar = Wd('far', 4);
  const zoomK = (t) => t < tBoth ? E.cam(seg(t, tZoomIn, tZoomIn + 1.0)) : 1 - E.cam(seg(t, tBoth + 0.05, tBoth + 1.15));
  const drawMountain = (t) => {
    const k = zoomK(t), z = lerp(1, 4.2, k), S = [lerp(DIP[0], 560, k), lerp(DIP[1], 880, k)];
    ctx.save(); rr(MB.x, MB.y, MB.w, MB.h, 28); ctx.fillStyle = C.panel; ctx.fill(); ctx.clip();
    ctx.translate(S[0], S[1]); ctx.scale(z, z); ctx.translate(-DIP[0], -DIP[1]);
    ctx.fillStyle = C.faint; for (let i = 0; i < 26; i++) { const sx = 70 + ((i * 397) % 940), sy = 460 + ((i * 211) % 330); if (sy < ridgeY(sx) - 60) { ctx.beginPath(); ctx.arc(sx, sy, 2.2, 0, Math.PI * 2); ctx.fill(); } }
    ctx.beginPath(); ctx.moveTo(ridge[0][0], 1400); ridge.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.lineTo(1040, 1400); ctx.closePath();
    ctx.fillStyle = '#1D2329'; ctx.fill();
    ctx.strokeStyle = C.faint; ctx.lineWidth = 5 / Math.sqrt(z); ctx.lineJoin = 'round'; ctx.beginPath(); ridge.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
    const hx = hikerX(t), pts = ridge.filter(([x]) => x < hx).concat([[hx, ridgeY(hx)]]);
    ctx.save(); ctx.setLineDash([8 / Math.sqrt(z), 12 / Math.sqrt(z)]); ctx.strokeStyle = C.amber; ctx.lineWidth = 6 / Math.sqrt(z); ctx.lineCap = 'round';
    ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y - 4) : ctx.moveTo(x, y - 4)); ctx.stroke(); ctx.restore();
    // fog over the path ahead: nobody can see the next steps
    const fx = 845, g = ctx.createLinearGradient(fx - 30, 0, fx + 90, 0); g.addColorStop(0, 'rgba(22,25,29,0)'); g.addColorStop(1, 'rgba(22,25,29,0.97)');
    ctx.fillStyle = g; ctx.fillRect(fx - 30, 400, 300, 1000);
    hiker(hx, ridgeY(hx) - 2, 0.72, t, walking(t), slopeAt(hx));
    ctx.restore();
    return { z, toS: (x, y) => [S[0] + (x - DIP[0]) * z, S[1] + (y - DIP[1]) * z] };
  };

  // ---------------------------------------------------------------- timing
  const tUp = Wd('up', 0), tDown = Wd('down', 0), tPoint = Wd('point', 1), tTruth = Wd('truth', 1);
  const tCandle = Wd('candle', 5), tSet = Wd('set', 5), tMin = Wd('minute', 6), tDay = Wd('day', 6), tWeek = Wd('week', 6), tTF = Wd('timeframe', 6);
  const tClimb = Wd('climbing', 7), tThisOne = L(8), tToday = Wd('today', 8), tSlide = Wd('sliding', 8);
  const tLies = Wd('lies', 9), tNext = Wd('next', 9), tAsk = Wd('ask', 10), tGoing = Wd('going', 10);

  // ---------------------------------------------------------------- the two mini charts (hook and callback)
  const drawMinis = (t, { revA = N, revB = NI, labels = 0, hookChips = false, truth = 0, fog = 0, va = vA, vb = vB } = {}) => {
    miniA.draw({ view: va, reveal: revA }); miniB.draw({ view: vb, reveal: revB });
    // the same hiker rides each chart's newest candle: on top of the climb on A, on top of the slide on B
    const ia = Math.min(N - 1, Math.ceil(revA) - 1), ib = Math.min(NI - 1, Math.ceil(revB) - 1);
    ctx.save(); miniA.clip(); hiker(miniA.X(ia), miniA.Y(daily[ia].h) - 12, 0.6, t, 0, -0.5); ctx.restore();
    ctx.save(); miniB.clip(); hiker(miniB.X(ib), miniB.Y(intra[ib].h) - 12, 0.6, t, 0, 0.5); ctx.restore();
    if (hookChips) {
      const a = rise(t, tUp - 0.12), b = rise(t, tDown - 0.12);
      chip('\u25B2 Up', boxA.x + boxA.w / 2, 1252 + a.dy, { f: FONT.sans(800), size: 50, align: 'center', bg: C.bull, alpha: a.a });
      chip('\u25BC Down', boxB.x + boxB.w / 2, 1252 + b.dy, { f: FONT.sans(800), size: 50, align: 'center', bg: C.bear, alpha: b.a });
    }
    if (labels) {
      const a = rise(t, labels), b = rise(t, labels + 0.25);
      text('1 candle = 1 day', boxA.x + boxA.w / 2, 1262 + a.dy, { f: FONT.mono(700), size: 40, color: C.ink, align: 'center', alpha: a.a });
      text('1 candle = 5 min', boxB.x + boxB.w / 2, 1262 + b.dy, { f: FONT.mono(700), size: 40, color: C.ink, align: 'center', alpha: b.a });
    }
    if (fog > 0) for (const [ch, bx] of [[miniA, boxA], [miniB, boxB]]) {
      const x0 = ch.X(ch === miniA ? N - 0.3 : NI + 1), a = E.out3(clamp(fog));
      ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = 'rgba(15,17,19,0.82)'; ctx.fillRect(x0, bx.y + 80, ch.inner.x + ch.inner.w - x0, bx.h - 120);
      ctx.setLineDash([10, 10]); ctx.strokeStyle = C.amber; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, bx.y + 80); ctx.lineTo(x0, bx.y + bx.h - 40); ctx.stroke(); ctx.restore();
      text('?', (x0 + ch.inner.x + ch.inner.w) / 2, bx.y + bx.h / 2 + 30, { f: FONT.serif(900), size: 96, color: C.amber, align: 'center', alpha: a });
      text('next', (x0 + ch.inner.x + ch.inner.w) / 2, bx.y + bx.h / 2 + 80, { f: FONT.sans(800), size: 28, color: C.amber, align: 'center', alpha: a });
    }
    if (truth > 0) for (const bx of [boxA, boxB]) chip('\u2713 True', bx.x + 34, bx.y + 110, { f: FONT.sans(800), size: 40, alpha: E.out3(clamp(truth)) });
  };

  // ---------------------------------------------------------------- 1. HOOK (lines 0-1): two live charts of one stock disagree
  add({ id: 'hook', at: 0, note: 'two live charts of the same stock (same price tag): A climbs, B slides; the same hiker rides both; Up/Down chips on their words; pen circles on Point / truth',
    draw(lt, d, t) {
      fillAll(C.desk);
      const k = E.inout3(seg(t, 0, tDown + 0.1));
      // same moment = same price: A's newest candle (today) is built from exactly the 5-minute candles B has shown so far
      const revB = lerp(NI - 28, NI, k), full = Math.floor(revB), fr = revB - full;
      const seen = intra.slice(0, full).concat(fr > 0 && full < NI ? [formingState(intra[full], E.inout3(fr))] : []);
      const keep = daily[N - 1];
      daily[N - 1] = { ...keep, o: seen[0].o, h: Math.max(...seen.map((c) => c.h)), l: Math.min(...seen.map((c) => c.l)), c: seen[seen.length - 1].c };
      drawMinis(t, { revA: N, revB, hookChips: true });
      daily[N - 1] = keep;
      text('Maple Co.', 70, 268, { f: FONT.serif(900), size: 96 });
      text('Same stock \u00B7 same moment', 72, 344, { f: FONT.mono(600), size: 38, color: C.amber });
      penCircle(boxA.x + boxA.w / 2, 1252, 125, 62, E.pen(seg(t, tPoint, tPoint + 0.5)), C.amber, 7, 3);
      penCircle(boxB.x + boxB.w / 2, 1252, 150, 62, E.pen(seg(t, tTruth - 0.15, tTruth + 0.35)), C.amber, 7, 8);
      const q = rise(t, tPoint + 0.1); if (q.a > 0) chip('Which one is right?', 1010, 268 + q.dy, { f: FONT.sans(800), size: 36, align: 'right', alpha: q.a });
    } });
  cue(tUp - 0.1, 'pop', { gain: 0.35 }); cue(tDown - 0.1, 'pop', { gain: 0.35 });
  cue(tPoint, 'slide', { dur: 0.5, gain: 0.25 }); cue(tTruth - 0.15, 'slide', { dur: 0.5, gain: 0.25 });

  // ---------------------------------------------------------------- 2. MOUNTAIN (lines 2-4): wide climb, viewfinder on the dip, zoom in, pull back
  add({ id: 'mountain', at: L(2) - 0.05, note: 'hiker climbs a ridge (time-lapse) -> viewfinder on "now" -> zoom into the dip on "dips down" -> Up?/Down? -> "Both" pulls back -> far = up, close = down',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('PICTURE THIS', 'A hiker on a mountain', 1);
      const m = drawMountain(t);
      if (t >= tNow - 0.1 && t < tBoth + 0.2) {
        const [x0, y0] = m.toS(DIP[0] - 52, DIP[1] - 60), [x1, y1] = m.toS(DIP[0] + 52, DIP[1] + 34);
        const fade = 1 - seg(t, tZoomIn + 0.6, tZoomIn + 1.0);
        viewfinder(x0, y0, x1, y1, seg(t, tNow - 0.1, tNow + 0.2) * fade, { label: fade > 0.6 ? 'Right now' : null });
      }
      if (zoomK(t) > 0.9 && t < tBoth + 0.1) {
        const a = rise(t, Math.max(tDips - 0.15, tZoomIn + 0.9));
        const [p0x, p0y] = m.toS(772, 790), [p1x, p1y] = m.toS(812, 822);
        arrow(p0x - 60, p0y - 250, p1x - 10, p1y - 250, seg(t, Math.max(tDips - 0.1, tZoomIn + 0.9), tDips + 0.6), C.cool, 9, 4);
        chip('\u25BC Down', p1x + 10, p1y - 250 + a.dy, { f: FONT.sans(800), size: 48, bg: C.cool, alpha: a.a });
      }
      if (t > Wd('up', 4) - 0.1 && t < tBoth + 0.2) {
        const a = rise(t, Wd('up', 4) - 0.1), b = rise(t, Wd('down', 4) - 0.1), fo = 1 - seg(t, tBoth, tBoth + 0.2);
        chip('Up?', 110, 520 + a.dy, { f: FONT.serif(900), size: 64, bg: C.desk, fg: C.amber, alpha: a.a * fo });
        chip('Down?', 300, 520 + b.dy, { f: FONT.serif(900), size: 64, bg: C.desk, fg: C.cool, alpha: b.a * fo });
      }
      if (t > tBoth + 1.0) {
        arrow(150, 1250, 735, 760, seg(t, tBoth + 1.0, tFar + 0.2), C.amber, 9, 6);
        const a = rise(t, tFar - 0.1), b = rise(t, tFar + 0.35);
        chip('Far back: up', 100, 860 + a.dy, { f: FONT.sans(800), size: 46, alpha: a.a });
        arrow(758, 712, 818, 748, seg(t, tFar + 0.25, tFar + 0.6), C.cool, 7, 7);
        chip('Up close: down', 1010, 650 + b.dy, { f: FONT.sans(800), size: 40, bg: C.cool, align: 'right', alpha: b.a });
      }
    } });
  cue(tNow - 0.05, 'tock', { gain: 0.3 }); cue(tZoomIn, 'slide', { dur: 1.0, gain: 0.3 }); cue(tBoth + 0.05, 'slide', { dur: 1.1, gain: 0.3 });

  // ---------------------------------------------------------------- 3. ONE CANDLE ON A TIME RULER (lines 5-6) -> stamp "Timeframe"
  const RX0 = 120, RX1 = 960, RY = 1080, SEG0 = 400, SEG1 = 680;
  add({ id: 'ruler', at: L(5) - 0.05, note: 'one big candle sits on a time ruler; bracket = the time it covers on "set time"; label flips 1 minute / 1 day / 1 week; stamp "Timeframe"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('ONE CANDLE', 'How much time is inside?', 1);
      const ck = E.out3(seg(t, L(5) + 0.05, tCandle));
      const cx = (SEG0 + SEG1) / 2, bw = 150;
      ctx.save(); ctx.globalAlpha = ck; ctx.strokeStyle = C.bull; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(cx, lerp(800, 500, ck)); ctx.lineTo(cx, lerp(800, 1000, ck)); ctx.stroke();
      ctx.fillStyle = C.bull; rr(cx - bw / 2, lerp(800, 600, ck), bw, lerp(1, 300, ck), 10); ctx.fill(); ctx.restore();
      const cl = rise(t, tCandle - 0.1); text('= a candle', cx + 110, 760 + cl.dy, { f: FONT.sans(800), size: 44, color: C.muted, alpha: cl.a });
      text('Hypothetical example', 70, 450, { f: FONT.sans(700), size: 30, color: C.muted });
      const rk = E.out3(seg(t, L(5) + 0.2, L(5) + 0.8));
      ctx.save(); ctx.globalAlpha = rk; ctx.strokeStyle = C.faint; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(RX0, RY); ctx.lineTo(lerp(RX0, RX1, rk), RY); ctx.stroke();
      for (let x = RX0; x <= RX1; x += 70) { ctx.beginPath(); ctx.moveTo(x, RY - 14); ctx.lineTo(x, RY + 14); ctx.stroke(); }
      ctx.restore();
      text('time \u2192', RX1, RY + 64, { f: FONT.mono(600), size: 32, color: C.muted, align: 'right', alpha: rk });
      const bk = seg(t, tSet - 0.15, tSet + 0.45);
      if (bk > 0) {
        ctx.save(); ctx.fillStyle = C.amberDim; ctx.globalAlpha = E.out3(bk); ctx.fillRect(SEG0, RY - 26, SEG1 - SEG0, 52); ctx.restore();
        penStroke([[SEG0, RY - 40], [SEG0, RY - 60], [SEG1, RY - 60], [SEG1, RY - 40]], E.pen(bk), C.amber, 6, 12);
      }
      const opts = [['1 minute', tMin], ['1 day', tDay], ['1 week', tWeek]];
      let cur = null; for (const o of opts) if (t >= o[1] - 0.12) cur = o;
      const lab = cur ? cur[0] : (t > tSet + 0.3 ? 'a set time' : null);
      if (lab) { const r = rise(t, (cur ? cur[1] : tSet + 0.3) - 0.12, 0.2); chip(lab, (SEG0 + SEG1) / 2, RY + 72 + r.dy, { f: FONT.mono(700), size: 48, align: 'center', alpha: r.a }); }
      stamp('Timeframe', tTF - 0.05, t, { x: 540, y: 1262, size: 72 });
    } });
  [tMin, tDay, tWeek].forEach((tt) => cue(tt - 0.1, 'pop', { gain: 0.3 })); cue(tTF - 0.05, 'tock', { gain: 0.5 });

  // ---------------------------------------------------------------- 4. CHART OF DAYS (line 7) -> viewfinder on today -> opens into 5-minute candles (line 8)
  const tOpen0 = tThisOne + 0.5, tOpen1 = tOpen0 + 0.9;
  add({ id: 'days', at: L(7) - 0.05, trans: 'wipe', note: 'wipe -> chart of days climbing (trend pen on "climbing") -> viewfinder on today\'s candle -> it opens into a 5-minute chart that slides down',
    draw(lt, d, t) {
      fillAll(C.desk);
      const opened = t >= tOpen1;
      header(opened ? 'CHART 2 \u00B7 MAPLE CO.' : 'CHART 1 \u00B7 MAPLE CO.', opened ? '1 candle = 5 minutes' : '1 candle = 1 day', 1);
      chD.draw({ view: vD, reveal: lerp(N - 9, N, E.inout3(seg(t, L(7) + 0.1, tClimb + 0.6))) });
      chD.trend(0, 39.6, N - 2, 61.4, seg(t, tClimb - 0.2, tClimb + 0.6) * (1 - seg(t, tThisOne - 0.3, tThisOne)), { color: C.amber, width: 6 });
      const wk = rise(t, tClimb + 0.1); if (wk.a > 0 && t < tOpen0) chip('weeks of climbing', chD.X(13), chD.Y(43) + wk.dy, { f: FONT.sans(800), size: 40, alpha: wk.a });
      const x = chD.X(N - 1), sl = chD.slot();
      const c0 = [x - sl * 0.8, chD.Y(today.h) - 18, x + sl * 0.8, chD.Y(today.l) + 18];
      const c1 = [BOX.x + 4, BOX.y + 4, BOX.x + BOX.w - 4, BOX.y + BOX.h - 4];
      if (t >= tThisOne - 0.1) {
        // camera pushes into today's single candle until it fills the panel, then it splits into its 5-minute candles
        const k = E.cam(seg(t, tOpen0, tOpen1));
        if (t < tOpen1) {
          const vT = { i0: N - 1 - 0.62, i1: N - 1 + 0.62, lo: vI.lo, hi: vI.hi };
          chD.draw({ view: chD.mix(vD, vT, k), reveal: N, priceTag: k < 0.05 });
          const xx = chD.X(N - 1), sl2 = chD.slot();
          viewfinder(xx - sl2 * 0.8, chD.Y(today.h) - 18, xx + sl2 * 0.8, chD.Y(today.l) + 18, seg(t, tThisOne - 0.1, tThisOne + 0.2) * (1 - seg(t, tOpen0, tOpen0 + 0.25)), { label: 'Today' });
        } else {
          chI.draw({ view: vI, reveal: lerp(0, NI, seg(t, tOpen1, Le(8) - 0.1)) });
        }
      }
      if (opened && t > tToday - 0.2) {
        const a = rise(t, tToday - 0.15); chip('just today', BOX.x + 34, BOX.y + 112 + a.dy, { f: FONT.sans(800), size: 40, alpha: a.a });
        const s = seg(t, tSlide + 0.1, tSlide + 0.8);
        if (s > 0) { chI.view = vI; arrow(chI.X(24), chI.Y(61.3), chI.X(62), chI.Y(60.0), s, C.amber, 7, 17); const r2 = rise(t, tSlide + 0.2); chip('sliding down', chI.X(40), chI.Y(61.25) + r2.dy, { f: FONT.sans(800), size: 40, alpha: r2.a }); }
      }
    } });
  cue(L(7), 'zip', { gain: 0.3 }); cue(tThisOne - 0.05, 'tock', { gain: 0.3 }); cue(tOpen0, 'slide', { dur: 1.0, gain: 0.3 });

  // ---------------------------------------------------------------- 5. CALLBACK (line 9): the same two charts, both true, neither sees the next step
  add({ id: 'both', at: L(9) - 0.05, note: 'hook composition returns, now labelled 1 day / 5 min; "True" on both on "lies"; fog + "?" on "next"',
    draw(lt, d, t) {
      fillAll(C.desk);
      drawMinis(t, { va: vA2, vb: vB2, labels: L(9) + 0.05, truth: seg(t, tLies - 0.1, tLies + 0.2), fog: seg(t, tNext - 0.35, tNext + 0.1) });
      const a = rise(t, L(9) + 0.1); text('Both charts', 70, 268 + a.dy, { f: FONT.serif(900), size: 88, alpha: a.a });
      const b = rise(t, tLies - 0.1); text('tell the truth.', 70, 360 + b.dy, { f: FONT.serif(900, true), size: 72, color: C.amber, alpha: b.a });
    } });
  cue(tLies - 0.1, 'pop', { gain: 0.35 }); cue(tNext - 0.3, 'tock', { gain: 0.25 });

  // ---------------------------------------------------------------- 6. QUESTION (line 10): teacher steps forward; "It's going up!" -> "Your first question?"
  add({ id: 'ask', at: L(10) - 0.05, trans: 'fade', note: 'fade -> teacher centred; speech card "It\'s going up!" on "going"; "Your first question?" + blank on "ask first"',
    draw(lt, d, t) {
      fillAll(C.desk);
      const a = rise(t, tGoing - 0.2);
      if (a.a > 0) {
        ctx.save(); ctx.globalAlpha = a.a; rr(150, 900 + a.dy, 780, 150, 36); ctx.fillStyle = C.panel; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.panelEdge; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(260, 1048 + a.dy); ctx.lineTo(230, 1100 + a.dy); ctx.lineTo(320, 1048 + a.dy); ctx.closePath(); ctx.fillStyle = C.panel; ctx.fill(); ctx.restore();
        text('\u201CIt\u2019s going up!\u201D', 540, 998 + a.dy, { f: FONT.serif(900, true), size: 72, align: 'center', alpha: a.a });
      }
      const b = rise(t, tAsk - 0.15);
      text('Your first question?', 540, 1190 + b.dy, { f: FONT.sans(800), size: 54, color: C.amber, align: 'center', alpha: b.a });
      if (b.a > 0) penStroke([[300, 1268], [780, 1268]], E.pen(seg(t, tAsk, tAsk + 0.6)), C.amber, 6, 21);
    } });
  cue(tGoing - 0.2, 'pop', { gain: 0.3 });

  // ---------------------------------------------------------------- presenter: enters after the hook, glances at the charts, steps forward at the end
  const bubble = [
    { t: L(2) + 0.1, ...BUB, enter: true },
    { t: L(7) + 0.4, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(9) + 0.3, ...BUB, look: 'cam', dur: 0.3 },
    { t: L(10) + 0.75, ...BUB_CENTER, dur: 0.8 },
  ];
  return { shots, cues, bubble };
}
