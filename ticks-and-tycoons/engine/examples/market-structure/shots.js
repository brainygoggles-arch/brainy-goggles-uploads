// SAMPLE SHORT: "The one candle that breaks an uptrend" (market structure). Story: cold-open puzzle → topic →
// rewind → the steps → the break → what it does NOT mean → takeaway → loops back to the opening frame.
import { ctx, C, FONT, W, H, clamp, lerp, seg, E, rr, fillAll, text, chip, penStroke, penCircle, rise, measure } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { buildCandles, makeChart } from './core/chart.js';

export function buildShots() {
  const shots = [], cues = [], add = (s) => shots.push(s), cue = (t, type, o = {}) => cues.push({ t, type, ...o });

  // ---------------------------------------------------------------- the lesson's price path (hypothetical, designed)
  const { candles, pivots: P } = buildCandles({ start: 100, seed: 4, legs: [
    { to: 108, n: 6 }, { to: 104, n: 3 }, { to: 113, n: 5 }, { to: 109, n: 3 }, { to: 118, n: 5 }, { to: 113.5, n: 3 },
    { to: 121, n: 4 }, { to: 116, n: 3, counter: 0 }, { to: 110.5, n: 3, counter: 0 } ] });
  const N = candles.length, lastHL = P[5], upTo = P[6].i + 1;
  const brk = candles.findIndex((c, i) => i > P[6].i && c.c < lastHL.price), cb = candles[brk];
  const BOX = { x: 50, y: 430, w: 980, h: 890 };
  const ch = makeChart(candles, BOX);
  const lowsHL = [P[1], P[3], P[5]], highsHH = [P[2], P[4], P[6]];
  const zig = [[0, 100], ...P.slice(0, 7).map((p) => [p.i, p.type === 'H' ? candles[p.i].h : candles[p.i].l])];

  // ---------------------------------------------------------------- shared pieces
  const BUB = { x: 884, y: 262, r: 128 };                                   // presenter: top-right, above the panel
  const header = (kicker, title, k, { size = 70, maxW = 600, y = 210 } = {}) => {
    if (k <= 0) return; const r = rise(k, 0, 1);
    text(kicker, 70, y - r.dy, { f: FONT.mono(600), size: 30, color: C.amber, alpha: r.a, spacing: 1 });
    let sz = size; while (measure(title, FONT.serif(900), sz) > maxW && sz > 40) sz -= 2;
    text(title, 70, y + 84 - r.dy, { f: FONT.serif(900), size: sz, alpha: r.a });
  };
  const dim = (a) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; rr(BOX.x, BOX.y, BOX.w, BOX.h, 28); ctx.fillStyle = 'rgba(15,17,19,0.72)'; ctx.fill(); ctx.restore(); };
  const circleBreak = (k) => penCircle(ch.X(brk), ch.Y((cb.o + cb.c) / 2), ch.slot() * 0.95, Math.abs(ch.Y(cb.o) - ch.Y(cb.c)) / 2 + 46, k, C.amber, 6, 4);
  const zigzag = (k, upto = 7, color = C.amber, alpha = 0.75) => { if (k <= 0) return; ctx.save(); ch.clip(); ctx.globalAlpha = alpha; penStroke(zig.slice(0, upto + 1).map(([i, p]) => [ch.X(i), ch.Y(p)]), E.pen(k), color, 5, 31); ctx.restore(); };

  // ---------------------------------------------------------------- timing (all on the narration clock)
  const tBroke = Wd('broke', 1), tTitle = L(2), tRew = L(3), tBuild = L(4), tSteps = Wd('steps', 5);
  const tHH = Wd('higher', 6), tHL = Wd("that's", 7) + 0.05, tDef = Wd('defending', 8), tIntact = Wd('intact', 8);
  const tWatch = L(9), tFall = L(10), tStamp = L(11), tCrash = Wd('crash', 12), tRecover = Wd('recover', 12), tPattern = L(13), tCard = L(14) - 0.15;
  const tLoop = T.dur - 0.5;

  // camera framings
  const vHook0 = ch.fit(P[4].i - 3, brk, 0.16, { right: 3 }), vHook1 = ch.fit(P[5].i - 1, brk, 0.12, { right: 2.2 });
  const vStart = ch.fit(0, 8, 0.3, { hi: 112, right: 2 }), vWide = ch.fit(0, upTo - 1, 0.1);
  const vFocus = ch.fit(P[1].i - 1, upTo - 1, 0.08), vBreak = ch.fit(P[3].i, N - 1, 0.1, { right: 2.6 });
  const vFut = ch.fit(P[3].i, N - 1, 0.08, { right: 8, lo: 104, hi: 121 });

  // ---------------------------------------------------------------- 1. HOOK: the frame that has to stop the scroll
  // The very first frame is already mid-move: falling candles, a question on screen. No fade-in, no logo.
  const hookDraw = (t) => {
    fillAll(C.desk);
    const reveal = lerp(brk - 1.35, brk + 1, E.inout3(seg(t, 0, tBroke + 0.15)));
    ch.draw({ view: ch.mix(vHook0, vHook1, E.cam(seg(t, 0, tTitle))), reveal });
    ch.level(lastHL.price, seg(t, tBroke - 0.2, tBroke + 0.4), { from: lastHL.i - 0.5 });
    circleBreak(seg(t, tBroke + 0.1, tBroke + 0.7));
    text('Where did this', 70, 232, { f: FONT.serif(900), size: 92 });
    text('trend break?', 70, 340, { f: FONT.serif(900, true), size: 92, color: C.amber });
  };
  add({ id: 'H1', at: 0, note: 'cold open: falling candles + on-screen question; break circled on "broke"', draw: (lt) => hookDraw(lt) });
  cue(tBroke + 0.1, 'thud', { gain: 0.55 });

  // ---------------------------------------------------------------- 2. TOPIC: the host arrives, the title lands
  add({ id: 'T2', at: tTitle - 0.05, note: 'chart dims, title "Market structure", presenter enters top-right',
    draw(lt, d, t) {
      fillAll(C.desk);
      ch.draw({ view: vHook1, reveal: brk + 1 }); ch.level(lastHL.price, 1, { from: lastHL.i - 0.5 }); circleBreak(1);
      dim(E.out3(seg(lt, 0, 0.35)));
      header('PRICE ACTION · LESSON 1', 'Market structure', seg(lt, 0.15, 0.55), { size: 92 });
      penStroke([[72, 330], [520, 326]], E.pen(seg(t, Wd('structure', 2) - 0.1, Wd('structure', 2) + 0.5)), C.amber, 6, 17);
    } });
  cue(tTitle + 0.15, 'tock', { gain: 0.45 });

  // ---------------------------------------------------------------- 3. REWIND
  add({ id: 'R3', at: tRew - 0.05, note: 'candles un-form backwards, camera pulls wide',
    draw(lt, d, t) {
      fillAll(C.desk);
      const k = E.inout3(seg(lt, 0.2, 1.15));
      ch.draw({ view: ch.mix(vHook1, vStart, E.cam(seg(lt, 0.2, 1.3))), reveal: lerp(brk + 1, 4, k) });
      dim(0.55 * (1 - seg(lt, 0.1, 0.5)));
      const c = chip('◀◀  REWIND', 70, 236, { f: FONT.mono(700), size: 40, bg: C.ink, fg: C.desk, alpha: 1 - seg(lt, 1.2, 1.5) });
      header('CHAPTER 1', 'The steps', seg(lt, 1.35, 1.75));
    } });
  cue(tRew + 0.2, 'zip', { gain: 0.5 });

  // ---------------------------------------------------------------- 4. THE STEPS: build, straight-line myth, zigzag
  add({ id: 'S4', at: tBuild - 0.1, note: 'uptrend builds; dashed straight line vs the real zigzag on "steps"',
    draw(lt, d, t) {
      fillAll(C.desk);
      const reveal = lerp(4, upTo, E.inout3(seg(t, tBuild, tSteps + 0.4)));
      ch.draw({ view: ch.mix(vStart, vWide, E.cam(seg(t, tBuild + 0.4, tSteps + 0.6))), reveal });
      const sl = seg(t, tBuild + 0.2, tBuild + 1.4), fade = 1 - seg(t, tSteps - 0.2, tSteps + 0.5);
      if (fade > 0) { ctx.save(); ch.clip(); ctx.globalAlpha = 0.85 * fade; ctx.setLineDash([16, 14]); penStroke([[ch.X(0), ch.Y(100)], [ch.X(upTo - 1), ch.Y(121)]], E.pen(sl), C.cool, 5, 11); ctx.restore(); }
      zigzag(seg(t, tSteps - 0.05, tSteps + 1.1));
      header('CHAPTER 1', 'The steps', 1);
    } });

  // ---------------------------------------------------------------- 5. HIGHER HIGHS / HIGHER LOWS / INTACT
  add({ id: 'S5', at: tHH - 0.35, trans: 'cut', note: 'camera pushes in; HH on "higher high", HL on "that\'s a higher low"; structure line on "defending"',
    draw(lt, d, t) {
      fillAll(C.desk);
      ch.draw({ view: ch.mix(vWide, vFocus, E.cam(seg(lt, 0, 0.9))), reveal: upTo });
      zigzag(1, 7, C.amber, 0.35 * (1 - seg(t, tHH, tHH + 0.6)) + 0.12);
      highsHH.forEach((p, k) => ch.swing(p.i, p.price, 'HH', seg(t, tHH + k * 0.3, tHH + k * 0.3 + 0.3), { color: C.bull }));
      lowsHL.forEach((p, k) => ch.swing(p.i, candles[p.i].l, 'HL', seg(t, tHL + k * 0.3, tHL + k * 0.3 + 0.3), { above: false, color: C.amber }));
      ch.trend(P[1].i, candles[P[1].i].l, P[5].i, candles[P[5].i].l, seg(t, tDef, tDef + 1.1), { ext: 6, width: 5 });
      if (t > tIntact - 0.1) { const r = rise(t - tIntact, -0.05); chip('Structure: intact', ch.inner.x + 8, BOX.y + 120 - r.dy, { f: FONT.sans(800), size: 40, bg: C.bull, alpha: r.a }); }
      header('CHAPTER 1', 'The steps', 1);
    } });
  [0, 1, 2].forEach((k) => { cue(tHH + k * 0.3, 'tock', { gain: 0.25 }); cue(tHL + k * 0.3, 'tock', { gain: 0.25 }); });

  // ---------------------------------------------------------------- 6. THE BREAK
  add({ id: 'B6', at: tWatch - 0.05, note: 'hard cut: tighter frame, others dimmed, level at the last higher low; price falls and closes below',
    draw(lt, d, t) {
      fillAll(C.desk);
      const reveal = t < tFall ? upTo : lerp(upTo, N, seg(t, tFall + 0.2, Le(10) - 0.1));
      ch.draw({ view: vBreak, reveal, focus: [P[5].i - 1, N] });
      lowsHL.forEach((p, k) => ch.swing(p.i, candles[p.i].l, 'HL', 1, { above: false, color: C.amber }));
      ch.swing(P[6].i, P[6].price, 'HH', 1, { color: C.bull });
      ch.level(lastHL.price, seg(t, tWatch + 0.3, tWatch + 1.1), { label: 'last higher low', from: lastHL.i - 0.5, labelAt: 'start' });
      const tb = tFall + 0.2 + (brk + 1 - upTo) / (N - upTo) * (Le(10) - 0.3 - tFall);
      circleBreak(seg(t, Math.max(tb, Wd('closes', 10) - 0.1), Math.max(tb, Wd('closes', 10) - 0.1) + 0.6));
      ch.note(brk, cb.l, 'closed below', seg(t, Wd('below', 10), Wd('below', 10) + 0.7), { dx: -60, dy: 110, align: 'right' });
      header('CHAPTER 2', 'The break', seg(lt, 0, 0.3));
      // the stamp
      if (t > tStamp) {
        const k = seg(t, tStamp + 0.05, tStamp + 0.2), sc = lerp(1.08, 1, E.out3(k));
        ctx.save(); ctx.translate(540, BOX.y + 250); ctx.rotate(-0.04); ctx.scale(sc, sc); ctx.globalAlpha = k;
        const w = measure('Break of structure', FONT.serif(900, true), 84) + 70;
        rr(-w / 2, -70, w, 124, 22); ctx.fillStyle = C.desk; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.amber; ctx.stroke();
        text('Break of structure', 0, 26, { f: FONT.serif(900, true), size: 84, color: C.amber, align: 'center' }); ctx.restore();
      }
    } });
  cue(tWatch + 0.3, 'slide', { dur: 0.7, gain: 0.25 }); cue(Wd('closes', 10), 'thud', { gain: 0.5 }); cue(tStamp + 0.08, 'slam', { gain: 0.45 });

  // ---------------------------------------------------------------- 7. WHAT IT DOESN'T MEAN: two possible futures
  const futDown = [[N - 1, candles[N - 1].c], [N + 1, 108.6], [N + 3, 107.8], [N + 5, 105.4], [N + 7, 104.6]];
  const futUp = [[N - 1, candles[N - 1].c], [N + 1, 112.4], [N + 3, 111.6], [N + 5, 115.2], [N + 7, 117.4]];
  add({ id: 'F7', at: L(12) - 0.1, note: 'view opens to the right; dotted "possible" futures: down on "crash", up on "recover"',
    draw(lt, d, t) {
      fillAll(C.desk);
      ch.draw({ view: ch.mix(vBreak, vFut, E.cam(seg(lt, 0, 0.9))), reveal: N, focus: [P[5].i - 1, N] });
      ch.level(lastHL.price, 1, { from: lastHL.i - 0.5 }); circleBreak(1);
      const branch = (pts, k, col, label, sub) => {
        if (k <= 0) return; ctx.save(); ch.clip(); ctx.setLineDash([3, 14]); penStroke(pts.map(([i, p]) => [ch.X(i), ch.Y(p)]), E.pen(seg(k, 0, 0.7)), col, 7, 41); ctx.restore();
        const [ei, ep] = pts[pts.length - 1], a = E.out3(seg(k, 0.5, 1));
        text(label, ch.X(ei) - 24, ch.Y(ep) + (ep > 112 ? -52 : 62), { f: FONT.sans(800), size: 40, color: col, align: 'right', alpha: a });
        text(sub, ch.X(ei) - 24, ch.Y(ep) + (ep > 112 ? -10 : 104), { f: FONT.mono(600), size: 32, color: C.muted, align: 'right', alpha: a });
      };
      const fadeAll = 1 - 0.6 * seg(t, tPattern, tPattern + 0.5);
      ctx.save(); ctx.globalAlpha = fadeAll;
      branch(futDown, seg(t, tCrash - 0.1, tCrash + 1.0), C.bear, 'A crash?', 'not promised');
      branch(futUp, seg(t, tRecover - 0.1, tRecover + 1.0), C.bull, 'A recovery?', 'still possible');
      ctx.restore();
      // "lost the pattern": the zigzag returns, and its last step is shown broken
      if (t > tPattern) {
        zigzag(1, 7, C.amber, 0.8);
        ctx.save(); ch.clip(); ctx.setLineDash([12, 10]); penStroke([[ch.X(P[6].i), ch.Y(P[6].price)], [ch.X(brk), ch.Y(cb.c)]], E.pen(seg(t, tPattern + 0.6, tPattern + 1.4)), C.bear, 5, 51); ctx.restore();
      }
      header(t < tPattern ? 'CHAPTER 2' : 'CHAPTER 3', t < tPattern ? 'The break' : 'What it tells you', t < tPattern ? 1 : seg(t, tPattern, tPattern + 0.35));
    } });
  cue(tCrash, 'slide', { dur: 0.8, gain: 0.2 }); cue(tRecover, 'slide', { dur: 0.8, gain: 0.2 });

  // ---------------------------------------------------------------- 8. TAKEAWAY: the host steps forward
  add({ id: 'K8', at: tCard, trans: 'fade', noSubs: true, note: 'presenter moves to centre; takeaway in serif; zigzag icon',
    draw(lt, d, t) {
      fillAll(C.desk);
      const a = rise(lt, 0.45), b = rise(t - Wd('ask', 14) + 0.1, 0), c = rise(t - Wd('still', 14), 0);
      text("Don't just ask where price is.", 540, 960 + a.dy, { f: FONT.sans(800), size: 50, color: C.muted, align: 'center', alpha: a.a });
      text('Ask if the steps', 540, 1094 + b.dy, { f: FONT.serif(900), size: 92, align: 'center', alpha: b.a });
      text('are still there.', 540, 1200 + c.dy, { f: FONT.serif(900, true), size: 92, color: C.amber, align: 'center', alpha: c.a });
      const icon = [[300, 1420], [380, 1382], [420, 1402], [500, 1356], [540, 1378], [620, 1330], [660, 1352], [740, 1308]];
      penStroke(icon, E.pen(seg(t, Wd('steps', 14), Wd('steps', 14) + 0.8)), C.amber, 6, 61);
    } });

  // ---------------------------------------------------------------- 9. LOOP: back to the opening frame
  add({ id: 'L9', at: tLoop, noBubble: true, noSubs: true, note: 'cut back to the first frame so the loop is seamless', draw: () => hookDraw(0) });

  // presenter bubble: enters with the title, glances at the chart while it's being read, steps forward for the takeaway
  const bubble = [
    { t: tTitle + 0.1, ...BUB, enter: true, look: 'cam' },
    { t: tHH + 0.2, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: tIntact + 0.6, ...BUB, look: 'cam', dur: 0.3 },
    { t: tWatch + 0.6, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: tStamp + 0.4, ...BUB, look: 'cam', dur: 0.3 },
    { t: tCard + 0.7, x: 540, y: 560, r: 230, look: 'cam', dur: 0.9 },
  ];
  return { shots, cues, bubble };
}
