// tt-0028 "Why is Ford's stock just the letter F?" (ticker symbol: a short code of letters for one stock)
// Main device: THE NAME SQUEEZE + a "HELLO, my nickname is" BADGE. Real facts (Ford = F; ZM vs ZOOM, 2020 trading pause) are sourced
// in script.json; the app watchlist, its invented companies and the candle chart are a hypothetical example.
import { ctx, C, FONT, lerp, seg, E, rr, fillAll, text, chip, penStroke, penCircle, rise, measure } from './core/lib.js';
import { L, Wd, lineWords } from './core/timing.js';
import { buildCandles, makeChart } from './core/chart.js';
import { BUB, BUB_CENTER, header, stamp, takeaway } from './core/scene.js';

// ---------------------------------------------------------------- helpers
const normW = (w) => String(w).toLowerCase().replace(/[^a-z0-9']+/g, '');
/** start of the word in line `line` that equals `word` exactly (Wd matches prefixes: 'f' would hit "Ford's") */
const WdX = (word, line) => { const h = lineWords(line).find((w) => normW(w.w) === normW(word)); if (!h) throw new Error(`word ${word} not in line ${line}`); return h.s; };
function poly(pts, color, width, alpha = 1, dash = null) {
  if (pts.length < 2 || alpha <= 0) return;
  ctx.save(); ctx.globalAlpha *= alpha; ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke(); ctx.restore();
}
function dot(x, y, r, color, alpha = 1) { if (alpha <= 0) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
function panel(B) { ctx.save(); rr(B.x, B.y, B.w, B.h, 28); ctx.fillStyle = C.panel; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.panelEdge; ctx.stroke(); ctx.restore(); }

/** a strip of paper ticker tape from x0 (left end) of length len at y; str printed along it, offset scrolls the print */
function tape(x0, y, len, str, { h = 86, size = 50, offset = 0, alpha = 1, clipRight = null } = {}) {
  if (alpha <= 0 || len <= 0) return;
  ctx.save(); ctx.globalAlpha *= alpha;
  ctx.beginPath(); ctx.rect(x0, y - h / 2 - 4, clipRight != null ? Math.min(len, clipRight - x0) : len, h + 8); ctx.clip();
  ctx.fillStyle = C.ink; ctx.fillRect(x0, y - h / 2, len, h);
  ctx.fillStyle = 'rgba(15,17,19,0.10)'; ctx.fillRect(x0, y + h / 2 - 10, len, 10);
  ctx.fillStyle = C.faint; for (let x = x0 + 14 - (offset % 28); x < x0 + len; x += 28) { ctx.beginPath(); ctx.arc(x, y - h / 2 + 11, 3.5, 0, Math.PI * 2); ctx.fill(); }
  ctx.font = `700 ${size}px "IBM Plex Mono"`; ctx.fillStyle = C.desk; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.fillText(str, x0 + 24 - offset, y + 8);
  ctx.restore();
}

/** "HELLO, my nickname is" badge centred at (x, y); content drawn by fn(cx, cy) inside the white area */
function badge(x, y, k, fn, { w = 620, h = 420, rot = -0.03 } = {}) {
  if (k <= 0) return; const e = E.out3(k);
  ctx.save(); ctx.translate(x, y + (1 - e) * 40); ctx.rotate(rot); ctx.globalAlpha *= e;
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(-w / 2 + 10, -h / 2 + 14, w, h, 30); ctx.fill();
  ctx.fillStyle = C.amber; rr(-w / 2, -h / 2, w, h, 30); ctx.fill();
  ctx.fillStyle = C.ink; rr(-w / 2 + 22, -h / 2 + 128, w - 44, h - 150, 16); ctx.fill();
  text('HELLO', 0, -h / 2 + 70, { f: FONT.sans(900), size: 66, color: C.desk, align: 'center', spacing: 4 });
  text('my nickname is', 0, -h / 2 + 112, { f: FONT.sans(800), size: 32, color: C.desk, align: 'center' });
  fn(0, -h / 2 + 128 + (h - 150) / 2);
  ctx.restore();
}

export function buildShots() {
  const shots = [], cues = [], add = (s) => shots.push(s), cue = (t, type, o = {}) => cues.push({ t, type, ...o });

  // ---------------------------------------------------------------- timing (all on the accepted take)
  const tJust = Wd('just', 0), tLetter0 = Wd('letter', 0), tF = WdX('f', 0);
  const tTicker1 = Wd('ticker', 1), tShort1 = Wd('short', 1), tOne1 = Wd('one', 1);
  const tPrinted = Wd('printed', 2), tShort2 = Wd('short', 2), tSaved = Wd('saved', 2);
  const tApp = Wd('app', 3), tCode3 = Wd('code', 3), tEvery = Wd('every', 3), tChart3 = Wd('chart', 3);
  const tWhich4 = Wd('which', 4);
  const tZM5 = Wd('z', 5), tZOOM5 = Wd('zoom', 5), tVideo = Wd('video', 5), tCompany5 = Wd('company', 5);
  const tZM6 = Wd('z', 6), tDiff = Wd('different', 6);
  const t2020 = Wd('2020', 7), tWatch = Wd('watchdog', 7), tPaused = Wd('paused', 7);
  const tMixing = Wd('mixing', 8), tTwo8 = Wd('two', 8);
  const tTicker9 = Wd('ticker', 9), tRead = Wd('read', 9);
  const tYours = Wd('yours', 10);

  // ---------------------------------------------------------------- 1. HOOK (line 0): a long name squeezes into one letter
  const NAME = 'Ford Motor Company', NY = 860;
  let NSZ = 104;
  const tapeStr = 'F    '.repeat(24);
  add({ id: 'hook', at: 0, noBubble: true, note: 'frame 0: paper ticker tape already scrolling across the top; "Ford Motor Company" in big serif; on "just one letter" every letter but F slides into the F; on "F?" it grows into a huge amber mono F, pen circle + "?"; source line',
    draw(lt, d, t) {
      fillAll(C.desk);
      tape(-20, 300, 1120, tapeStr, { offset: 120 + t * 170 });
      text('THE STOCK OF', 540, 600, { f: FONT.mono(600), size: 38, color: C.amber, align: 'center', spacing: 3, alpha: 1 - seg(t, tLetter0, tLetter0 + 0.4) });
      const sq = E.inout3(seg(t, tJust - 0.15, tLetter0 + 0.35));
      while (measure(NAME, FONT.serif(900), NSZ) > 900 && NSZ > 60) NSZ -= 2;
      const full = measure(NAME, FONT.serif(900), NSZ), x0 = 540 - full / 2;
      for (let i = 1; i < NAME.length; i++) {
        const acc = measure(NAME.slice(0, i), FONT.serif(900), NSZ);
        const x = lerp(x0 + acc, x0 + 30, sq * sq), a = 1 - seg(sq, 0.15 + 0.4 * (i / NAME.length), 0.6 + 0.3 * (i / NAME.length));
        if (a <= 0) continue;
        text(NAME[i], x, NY - Math.sin(sq * Math.PI) * 30 * (i % 2 ? 1 : -1), { f: FONT.serif(900), size: NSZ, alpha: a });
      }
      // the F: from the start of the name to a huge mono F in the centre
      const g = E.inout3(seg(t, tLetter0 + 0.2, tF + 0.15));
      const fsz = lerp(NSZ, 420, g), fy = lerp(NY, NY + 110, g);
      if (g < 0.55) text('F', lerp(x0, 540 - fsz * 0.3, g), fy, { f: FONT.serif(900), size: fsz, alpha: 1 - seg(g, 0.3, 0.55) });
      if (g > 0.3) text('F', lerp(x0 + 30, 540, g), fy, { f: FONT.mono(700), size: fsz, color: C.amber, align: 'center', alpha: seg(g, 0.3, 0.55) });
      const pc = seg(t, tF - 0.05, tF + 0.45);
      if (pc > 0) {
        penCircle(540, NY - 30, 210, 230, E.pen(pc), C.ink, 7, 5);
        const q = rise(t, tF + 0.15); chip('?', 800, NY - 230 + q.dy, { f: FONT.serif(900), size: 96, alpha: q.a, pad: 26 });
      }
      text('Source: Ford Motor Co. shareholder site (NYSE: F)', 540, 1290, { f: FONT.mono(500), size: 28, color: C.muted, align: 'center', alpha: seg(t, tF - 0.2, tF + 0.2) });
    } });
  cue(0.05, 'slide', { dur: 3.2, gain: 0.1 }); cue(tJust - 0.1, 'zip', { gain: 0.22 }); cue(tF - 0.08, 'thud', { gain: 0.3 }); cue(tF + 0.15, 'pop', { gain: 0.25 });

  // ---------------------------------------------------------------- 2. THE BADGE (line 1): the code is its nickname
  add({ id: 'badge', at: L(1) - 0.05, note: 'cut; teacher enters; "HELLO, my nickname is F" badge; "= Ford Motor Company" under it; "Ticker" chip + underline on "ticker"; "1 stock" card tied to the badge on "one stock"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('TICKER', t < tShort1 - 0.1 ? 'Its nickname' : 'A short code for one stock', 1, { maxW: 620 });
      badge(470, 760, seg(t, L(1) - 0.05, L(1) + 0.35), (cx, cy) => {
        text('F', cx, cy + 80, { f: FONT.mono(700), size: 230, color: C.desk, align: 'center' });
      });
      const r = rise(t, tTicker1 - 0.12), u = seg(t, tTicker1 - 0.12, tTicker1 + 0.35);
      if (r.a > 0) {
        chip('Ticker', 470, 480 + r.dy, { f: FONT.sans(800), size: 54, align: 'center', alpha: r.a });
        penStroke([[380, 1000], [560, 1008]], E.pen(u), C.amber, 8, 11);
      }
      const n = rise(t, L(1) + 0.3); text('= Ford Motor Company', 470, 1090 + n.dy, { f: FONT.serif(700, true), size: 58, align: 'center', alpha: n.a });
      const o = seg(t, tOne1 - 0.15, tOne1 + 0.3);
      if (o > 0) {
        const e = E.out3(o), x = 860, y = 1230;
        poly([[700, 1110], [lerp(700, x - 95, e), lerp(1110, y - 20, e)]], C.amber, 4, e, [10, 10]);
        ctx.save(); ctx.globalAlpha = e; rr(x - 95, y - 55, 190, 110, 18); ctx.fillStyle = C.panel; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.amber; ctx.stroke(); ctx.restore();
        text('1 stock', x, y + 16, { f: FONT.sans(800), size: 44, align: 'center', alpha: e });
      }
    } });
  cue(L(1) - 0.05, 'slide', { dur: 0.35, gain: 0.2 }); cue(tTicker1 - 0.1, 'tock', { gain: 0.28 }); cue(tOne1 - 0.1, 'pop', { gain: 0.22 });

  // ---------------------------------------------------------------- 3. PAPER TAPE (line 2): long name vs short code
  const PB = { x: 50, y: 430, w: 980, h: 900 };
  add({ id: 'tape', at: L(2) - 0.05, note: 'cut; panel "Long ago"; a tape printer at the left prints two strips: the long name runs off the panel on "printed", then the short code "F" on "short"; amber bracket "Saved space" over the empty tape on "saved"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('LONG AGO', t < tShort2 - 0.1 ? 'Prices printed on paper tape' : 'Short codes saved space', 1, { maxW: 620 });
      panel(PB);
      const pxL = 80, pxR = 240;                                           // the printer: a box with two slots and a glass dome
      ctx.save(); ctx.fillStyle = C.panelEdge; rr(pxL, 640, pxR - pxL, 340, 18); ctx.fill();
      ctx.fillStyle = C.desk; rr(pxR - 14, 640, 14, 100, 4); ctx.fill(); rr(pxR - 14, 860, 14, 100, 4); ctx.fill();
      ctx.strokeStyle = C.muted; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc((pxL + pxR) / 2, 640, 66, Math.PI, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(127,167,217,0.10)'; ctx.fill();
      ctx.beginPath(); ctx.arc((pxL + pxR) / 2, 612, 18, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      text('Tape', (pxL + pxR) / 2, 1030, { f: FONT.sans(700), size: 34, color: C.muted, align: 'center' });
      text('printer', (pxL + pxR) / 2, 1068, { f: FONT.sans(700), size: 34, color: C.muted, align: 'center' });
      text('Hypothetical drawing', PB.x + 34, PB.y + 52, { f: FONT.sans(700), size: 30, color: C.muted });
      const k1 = E.inout3(seg(t, Wd('prices', 2) - 0.15, tPrinted + 1.1)), k2 = E.inout3(seg(t, tShort2 - 0.15, tShort2 + 0.35));
      const sx = pxR, long = 'FORD MOTOR COMPANY  FORD', lenLong = measure(long, FONT.mono(700), 62) + 48;
      if (k1 > 0) text('Full name', sx + 24, 610, { f: FONT.sans(800), size: 44, color: C.muted, alpha: seg(k1, 0.1, 0.4) });
      tape(sx, 690, lenLong * k1, long, { h: 104, size: 62, clipRight: PB.x + PB.w - 2 });
      const lenShort = measure('F', FONT.mono(700), 62) + 48;
      if (k2 > 0) text('Code', sx + 24, 830, { f: FONT.sans(800), size: 44, color: C.amber, alpha: seg(k2, 0.2, 0.6) });
      tape(sx, 910, lenShort * k2, 'F', { h: 104, size: 62 });
      const b = seg(t, tSaved - 0.15, tSaved + 0.4);
      if (b > 0) {
        const xa = sx + lenShort + 24, xb = PB.x + PB.w - 50, y = 990;
        penStroke([[xa, y - 18], [xa, y], [xb, y], [xb, y - 18]], E.pen(b), C.amber, 6, 21);
        text('Saved space', (xa + xb) / 2, y + 80, { f: FONT.serif(900, true), size: 70, color: C.amber, align: 'center', alpha: seg(b, 0.4, 1) });
      }
    } });
  cue(tPrinted - 0.15, 'slide', { dur: 1.2, gain: 0.18 }); cue(tShort2 - 0.1, 'tock', { gain: 0.25 }); cue(tSaved - 0.1, 'slide', { dur: 0.4, gain: 0.18 });

  // ---------------------------------------------------------------- 4. TODAY: THE APP (lines 3-4), hypothetical watchlist + chart
  const AB = { x: 50, y: 430, w: 980, h: 900 };
  const rows = [{ code: 'PBTY', name: 'Pebble Toys', px: '24.10', up: true }, { code: 'MPLC', name: 'Maple Co.', px: '61.35', up: false }, { code: 'LMNC', name: 'Lemon Co.', px: '8.72', up: true }];
  const { candles } = buildCandles({ start: 22.6, seed: 5, legs: [{ to: 23.6, n: 4 }, { to: 23.0, n: 2 }, { to: 24.3, n: 5 }, { to: 23.8, n: 2 }, { to: 24.2, n: 3 }] });
  candles[candles.length - 1].c = 24.1; candles[candles.length - 1].h = Math.max(candles[candles.length - 1].h, 24.15);
  const CB = { x: 70, y: 860, w: 940, h: 450 };
  const ch = makeChart(candles, CB, { decimals: 2, axisW: 160 }), view = ch.fit(0, candles.length - 1, 0.2, { right: 1.4 });
  add({ id: 'app', at: L(3) - 0.05, trans: 'wipe', note: 'wipe (the one wipe) -> hypothetical stock app: 3 rows of invented codes + prices rise on "app"; codes circled on "code"; price chips pulse on "every price"; PBTY chart forms below on "chart"; line 4: PBTY row + chart header glow, "Tells you which stock" chip on "which"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('TODAY', t < L(4) - 0.1 ? 'The code is on every price' : 'Which stock is this?', 1, { maxW: 620 });
      panel(AB);
      text('Hypothetical example \u00B7 made-up companies', AB.x + 34, AB.y + 52, { f: FONT.sans(700), size: 30, color: C.muted });
      const sel = seg(t, tWhich4 - 0.15, tWhich4 + 0.25);
      rows.forEach((r, i) => {
        const y = 570 + i * 92, a = rise(t, Math.min(tApp - 0.3, L(3) + 0.15) + i * 0.1);
        if (a.a <= 0) return;
        const dim = i > 0 ? 1 - 0.6 * sel : 1;
        ctx.save(); ctx.globalAlpha = a.a * dim;
        if (i === 0 && sel > 0) { ctx.save(); ctx.globalAlpha *= sel; rr(AB.x + 20, y - 42 + a.dy, AB.w - 40, 84, 14); ctx.fillStyle = C.amberDim; ctx.fill(); ctx.restore(); }
        text(r.code, AB.x + 60, y + 18 + a.dy, { f: FONT.mono(700), size: 50, color: C.ink });
        text(r.name, AB.x + 260, y + 15 + a.dy, { f: FONT.sans(700), size: 40, color: C.muted });
        const pulse = Math.exp(-Math.pow((t - tEvery - 0.15 - i * 0.12) / 0.18, 2));
        chip(r.px, AB.x + AB.w - 50, y + a.dy, { size: 42 + 6 * pulse, bg: r.up ? C.bull : C.bear, fg: C.desk, align: 'right', pad: 12 });
        ctx.restore();
        const cc = seg(t, tCode3 - 0.12 + i * 0.12, tCode3 + 0.3 + i * 0.12) * (1 - seg(t, tEvery + 0.6, tEvery + 0.9));
        if (cc > 0) penCircle(AB.x + 118, y, 100, 44, E.pen(cc), C.amber, 5, 13 + i);
      });
      const ck = seg(t, tChart3 - 0.25, tChart3 + 0.15);
      if (ck > 0) {
        ctx.save(); ctx.globalAlpha = E.out3(ck);
        const rev = lerp(3, candles.length, E.inout3(seg(t, tChart3 - 0.15, L(4) + 0.8)));
        ch.draw({ view, reveal: rev, tag: false });
        text('PBTY \u00B7 1 candle = 1 day', CB.x + 34, CB.y + 52, { f: FONT.mono(700), size: 32, color: sel > 0.5 ? C.amber : C.ink });
        ctx.restore();
      }
      if (sel > 0) {
        const a = rise(t, tWhich4 - 0.12);
        penCircle(AB.x + 118, 570, 100, 44, E.pen(sel), C.amber, 5, 31);
        chip('\u2191 Tells you which stock', AB.x + 50, 818 + a.dy, { f: FONT.sans(800), size: 40, alpha: a.a });
      }
    } });
  cue(L(3) - 0.05, 'zip', { gain: 0.25 }); cue(tApp - 0.25, 'slide', { dur: 0.4, gain: 0.18 }); cue(tCode3 - 0.1, 'tock', { gain: 0.22 }); cue(tChart3 - 0.1, 'slide', { dur: 0.6, gain: 0.16 }); cue(tWhich4 - 0.1, 'pop', { gain: 0.25 });

  // ---------------------------------------------------------------- 5. ZM OR ZOOM (lines 5-8): two real look-alike codes
  function codeCard(x, y, code, { glow = 0, alpha = 1, blur = 0 } = {}) {
    if (alpha <= 0) return; ctx.save(); ctx.globalAlpha *= alpha;
    ctx.fillStyle = C.panel; rr(x - 200, y - 170, 400, 340, 30); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.panelEdge; ctx.stroke();
    if (glow > 0.01) { ctx.save(); ctx.globalAlpha *= glow; ctx.lineWidth = 8; ctx.strokeStyle = C.amber; rr(x - 208, y - 178, 416, 356, 34); ctx.stroke(); ctx.restore(); }
    let sz = 150; while (measure(code, FONT.mono(700), sz) > 330) sz -= 4;
    if (blur > 0.02) { for (let k = -2; k <= 2; k++) text(code, x + k * blur * 18, y + 52, { f: FONT.mono(700), size: sz, align: 'center', alpha: 0.3 }); }
    else text(code, x, y + 52, { f: FONT.mono(700), size: sz, align: 'center' });
    ctx.restore();
  }
  const CY = 860;
  add({ id: 'zoom', at: L(5) - 0.05, note: 'cut; two big code cards ZM and ZOOM ("Real codes"); "?" under each on its word; "Video calls?" chip + timer dots in the pause; amber check + "Zoom Video / video calls" under ZM on "Z-M"; "Zoom Technologies / a tiny, different company" under ZOOM on "different"; "2020" chip on "2020", "by the US market watchdog (the SEC)" on "watchdog"; stamp "Trading paused" over ZOOM on "paused" + source line; cards blur and swap twice on "mixing", then settle',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('REAL CODES', t < L(6) - 0.1 ? 'Two look-alike codes' : t < L(7) - 0.1 ? 'Two different companies' : 'Mixed up in 2020', 1, { maxW: 620 });
      const s1 = E.inout3(seg(t, tMixing - 0.1, tMixing + 0.3)), s2 = E.inout3(seg(t, tMixing + 0.35, tTwo8 + 0.15));
      const swap = s1 - s2, blur = Math.sin(Math.PI * s1) + Math.sin(Math.PI * s2), lift = Math.sin(Math.PI * swap) * 70;
      const settled = 1 - Math.min(seg(t, tMixing - 0.15, tMixing - 0.02), 1 - seg(t, tTwo8 + 0.15, tTwo8 + 0.35));   // labels + stamp hide for the whole shuffle
      const ins = rise(t, L(5) - 0.05), ansK = seg(t, tZM6 - 0.1, tZM6 + 0.3);
      codeCard(lerp(300, 780, swap), CY + ins.dy - lift, 'ZM', { glow: ansK * (1 - seg(t, L(7), L(7) + 0.3)), alpha: ins.a, blur: blur * 0.5 });
      codeCard(lerp(780, 300, swap), CY + ins.dy + lift, 'ZOOM', { alpha: ins.a, blur: blur * 0.5 });
      const pz = rise(t, tZM5 - 0.12), po = rise(t, tZOOM5 - 0.12);
      if (t < tZM6 - 0.1) {
        if (pz.a > 0) text('?', 300, 1140 + pz.dy, { f: FONT.serif(900), size: 96, color: C.amber, align: 'center', alpha: pz.a });
        if (po.a > 0) text('?', 780, 1140 + po.dy, { f: FONT.serif(900), size: 96, color: C.amber, align: 'center', alpha: po.a });
      }
      const qk = rise(t, tVideo - 0.12), qOut = 1 - seg(t, tZM6 - 0.2, tZM6);
      if (qk.a * qOut > 0) {
        chip('Video calls?', 540, 560 + qk.dy, { f: FONT.sans(800), size: 56, align: 'center', alpha: qk.a * qOut });
        for (let i = 0; i < 3; i++) dot(490 + i * 50, 640, 11, C.amber, qk.a * qOut * (0.15 + 0.85 * (1 - seg(t, tCompany5 + 0.3 + i * 0.3, tCompany5 + 0.45 + i * 0.3))));
      }
      if (ansK > 0 && settled > 0) {
        const a = E.out3(ansK) * settled;
        ctx.save(); ctx.globalAlpha = settled; penStroke([[392, 738], [420, 766], [470, 708]], E.pen(ansK), C.amber, 10, 23); ctx.restore();
        text('Zoom Video', 300, 1110, { f: FONT.sans(800), size: 46, align: 'center', alpha: a });
        text('video calls', 300, 1164, { f: FONT.sans(700), size: 40, color: C.muted, align: 'center', alpha: a });
      }
      const dk = rise(t, tDiff - 0.12);
      if (dk.a > 0 && settled > 0) {
        text('Zoom Technologies', 780, 1110 + dk.dy, { f: FONT.sans(800), size: 44, align: 'center', alpha: dk.a * settled });
        text('a tiny, different', 780, 1164 + dk.dy, { f: FONT.sans(700), size: 40, color: C.muted, align: 'center', alpha: dk.a * settled });
        text('company', 780, 1212 + dk.dy, { f: FONT.sans(700), size: 40, color: C.muted, align: 'center', alpha: dk.a * settled });
      }
      const yk = rise(t, t2020 - 0.12);
      if (yk.a > 0) chip('2020', 540, 560 + yk.dy, { size: 56, align: 'center', alpha: yk.a });
      const wk = rise(t, tWatch - 0.12);
      if (wk.a > 0) text('by the US market watchdog (the SEC)', 540, 650 + wk.dy, { f: FONT.sans(700), size: 40, color: C.muted, align: 'center', alpha: wk.a });
      if (settled > 0.5) stamp('Trading paused', tPaused - 0.1, t, { x: 780, y: CY + 150, size: 54, rot: -0.06 });
      const sk = seg(t, tPaused, tPaused + 0.4);
      if (sk > 0) text('Sources: Fortune; The Motley Fool (26 Mar 2020)', 540, 1300, { f: FONT.mono(500), size: 28, color: C.muted, align: 'center', alpha: sk });
    } });
  cue(L(5) - 0.05, 'slide', { dur: 0.35, gain: 0.2 }); cue(tVideo - 0.1, 'pop', { gain: 0.25 }); cue(tZM6 - 0.08, 'tock', { gain: 0.3 });
  cue(t2020 - 0.1, 'tock', { gain: 0.22 }); cue(tPaused - 0.08, 'slam', { gain: 0.28 }); cue(tMixing - 0.1, 'slide', { dur: 0.9, gain: 0.2 });

  // ---------------------------------------------------------------- 6. TAKEAWAY (line 9)
  add({ id: 'takeaway', at: L(9) - 0.05, trans: 'fade', note: 'fade -> teacher steps forward; "Remember" / "A ticker is a stock\'s nickname." / "Read every letter." rise on their words',
    draw(lt, d, t) {
      fillAll(C.desk);
      takeaway(t, 'Remember', 'A ticker is a stock\u2019s nickname.', 'Read every letter.', L(9), tTicker9 - 0.12, tRead - 0.12, { y: 900 });
    } });
  cue(tRead - 0.1, 'pop', { gain: 0.22 });

  // ---------------------------------------------------------------- 7. QUESTION (line 10): your own badge, blank
  add({ id: 'question', at: L(10) - 0.05, note: 'cut; the badge again, blank "_ _ _" with a blinking amber cursor; "Your ticker?" chip on "yours"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('YOUR TURN', 'What would yours be?', 1, { maxW: 620 });
      badge(470, 800, 1, (cx, cy) => {
        text('_ _ _', cx, cy + 50, { f: FONT.mono(700), size: 150, color: C.desk, align: 'center' });
        if (Math.floor(lt * 2.5) % 2 === 0) { ctx.save(); ctx.fillStyle = C.amber; ctx.fillRect(cx + 230, cy - 70, 10, 140); ctx.restore(); }
      });
      const a = rise(t, tYours - 0.15);
      if (a.a > 0) chip('Your ticker?', 470, 1150 + a.dy, { f: FONT.serif(900), size: 72, align: 'center', alpha: a.a });
    } });
  cue(tYours - 0.1, 'pop', { gain: 0.28 });

  // ---------------------------------------------------------------- presenter: enters after the hook
  const bubble = [
    { t: L(1) + 0.1, ...BUB, enter: true },
    { t: L(3) + 0.6, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(5) + 0.2, ...BUB, look: 'cam', dur: 0.3 },
    { t: L(9) + 0.85, ...BUB_CENTER, dur: 0.9 },
    { t: L(10) - 0.05, ...BUB, dur: 0.5 },
  ];
  return { shots, cues, bubble };
}
