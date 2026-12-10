// Chart engine: designed (not random) hypothetical price paths, candles that form along their real intra-candle path,
// a data-space camera, and pen annotations. Every function is a pure function of its inputs (no frame-to-frame state).
import { ctx, C, FONT, font, clamp, lerp, seg, E, rnd, rr, text, chip, penStroke, measure } from './lib.js';

// ---------------------------------------------------------------- scenario builder
/**
 * buildCandles({ start, seed, legs }) → { candles, pivots }
 * legs: [{ to, n, wick?, counter? }]  each leg walks from the last close to `to` in n candles. The leg's last candle
 * makes the swing extreme at ≈`to` (so swing points are exactly where the lesson needs them). `counter` (0..1) = share
 * of small candles against the leg (realism). `wick` = wick size as a share of the average body.
 * Explicit candles: { o, h, l, c } items can be mixed in as legs (e.g. a precise engulfing pattern).
 */
export function buildCandles({ start = 100, seed = 1, legs = [] }) {
  const candles = [], pivots = []; let last = start, k = 0;
  const push = (o, h, l, c, v) => candles.push({ i: candles.length, o, h: Math.max(h, o, c), l: Math.min(l, o, c), c, v: v ?? 1 });
  for (const leg of legs) {
    if (leg.o != null) { push(leg.o, leg.h, leg.l, leg.c, leg.v); last = leg.c; continue; }
    const n = Math.max(1, leg.n), dir = Math.sign(leg.to - last) || 1, move = leg.to - last, step = move / n;
    const avg = Math.abs(step), wick = leg.wick ?? 0.45, counter = leg.counter ?? 0.25;
    let p = last;
    for (let j = 0; j < n; j++) {
      k++;
      const final = j === n - 1;
      const target = final ? leg.to - dir * avg * 0.18 : last + step * (j + 1);
      const isCounter = !final && j > 0 && rnd(seed * 13 + k) < counter;
      let o = p, c;
      if (isCounter) c = o - dir * avg * (0.25 + 0.35 * rnd(seed * 17 + k));
      else c = target + (rnd(seed * 19 + k) - 0.5) * avg * 0.35;
      const top = Math.max(o, c), bot = Math.min(o, c);
      let h = top + avg * wick * (0.2 + rnd(seed * 23 + k)), l = bot - avg * wick * (0.2 + rnd(seed * 29 + k));
      if (final) { if (dir > 0) h = leg.to; else l = leg.to; }
      const v = (leg.vol ?? 1) * (0.6 + 0.8 * rnd(seed * 37 + k)) * (isCounter ? 0.6 : 1);
      push(o, h, l, c, v); p = c;
    }
    pivots.push({ i: candles.length - 1, price: leg.to, type: dir > 0 ? 'H' : 'L' });
    last = p;
  }
  return { candles, pivots };
}

/** where price is inside a forming candle at fraction f (0..1): path open → first extreme → second extreme → close */
export function formingState(cd, f) {
  const bull = cd.c >= cd.o, path = bull ? [cd.o, cd.l, cd.h, cd.c] : [cd.o, cd.h, cd.l, cd.c];
  const d = [Math.abs(path[1] - path[0]), Math.abs(path[2] - path[1]), Math.abs(path[3] - path[2])], tot = d[0] + d[1] + d[2] || 1;
  let dist = clamp(f) * tot, p = path[0], hi = cd.o, lo = cd.o;
  for (let s = 0; s < 3; s++) {
    const u = d[s] ? clamp(dist / d[s]) : 1, q = lerp(path[s], path[s + 1], u);
    hi = Math.max(hi, path[s], q); lo = Math.min(lo, path[s], q); p = q;
    if (u < 1) break; dist -= d[s];
  }
  return { o: cd.o, c: p, h: hi, l: lo };
}

// ---------------------------------------------------------------- chart + camera
const niceStep = (range, n) => { const raw = range / n, m = Math.pow(10, Math.floor(Math.log10(raw))), r = raw / m; return (r < 1.5 ? 1 : r < 3.5 ? 2 : r < 7.5 ? 5 : 10) * m; };

export function makeChart(candles, box = { x: 60, y: 300, w: 960, h: 980 }, opts = {}) {
  const axisW = opts.axisW ?? 150, padL = 26, inner = { x: box.x + padL, y: box.y + 40, w: box.w - axisW - padL, h: box.h - 80 };
  const ch = { candles, box, inner, decimals: opts.decimals ?? 0, view: null };

  /** a camera framing candles i0..i1 with price padding pad (share of range); returns {i0,i1,lo,hi} */
  ch.fit = (i0, i1, pad = 0.12, extra = {}) => {
    const s = candles.slice(Math.max(0, Math.floor(i0)), Math.ceil(i1) + 1);
    let lo = Math.min(...s.map((c) => c.l), extra.lo ?? Infinity), hi = Math.max(...s.map((c) => c.h), extra.hi ?? -Infinity);
    const r = hi - lo || 1; return { i0: i0 - 0.6, i1: i1 + (extra.right ?? 1.6), lo: lo - r * pad, hi: hi + r * pad };
  };
  ch.mix = (a, b, k) => ({ i0: lerp(a.i0, b.i0, k), i1: lerp(a.i1, b.i1, k), lo: lerp(a.lo, b.lo, k), hi: lerp(a.hi, b.hi, k) });
  ch.X = (i) => inner.x + ((i - ch.view.i0) / (ch.view.i1 - ch.view.i0)) * inner.w;
  ch.Y = (p) => inner.y + (1 - (p - ch.view.lo) / (ch.view.hi - ch.view.lo)) * inner.h;
  ch.slot = () => inner.w / (ch.view.i1 - ch.view.i0);
  ch.clip = () => { ctx.beginPath(); ctx.rect(box.x, box.y, box.w - axisW + 6, box.h); ctx.clip(); };

  /**
   * draw({ view, reveal, panel, grid, axis, tag, volume, dimBefore, focus })
   * reveal: number of candles shown; the fractional part is the candle currently forming.
   * focus: [i0, i1] keeps those candles bright and dims the rest (for "look at these three candles").
   */
  ch.draw = (st) => {
    ch.view = st.view;
    const reveal = st.reveal ?? candles.length;
    const lastI = Math.min(candles.length - 1, Math.max(0, Math.ceil(reveal) - 1)), lastP = reveal % 1 > 0 ? formingState(candles[lastI], E.inout3(reveal % 1)).c : candles[lastI].c;
    const tagY = reveal > 0 && st.priceTag !== false ? ch.Y(lastP) : -1e9;
    if (st.panel !== false) { ctx.save(); rr(box.x, box.y, box.w, box.h, 28); ctx.fillStyle = C.panel; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.panelEdge; ctx.stroke(); ctx.restore(); }
    const v = ch.view, step = niceStep(v.hi - v.lo, 5);
    // grid + price axis
    ctx.save(); ctx.font = font(FONT.mono(500), 34); ctx.textBaseline = 'middle';
    for (let p = Math.ceil(v.lo / step) * step; p <= v.hi; p += step) {
      const y = ch.Y(p); if (y < inner.y - 10 || y > inner.y + inner.h + 10) continue;
      if (st.grid !== false) { ctx.strokeStyle = C.grid; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(inner.x, y); ctx.lineTo(inner.x + inner.w, y); ctx.stroke(); }
      if (st.axis !== false && Math.abs(y - tagY) > 34) { ctx.fillStyle = C.muted; ctx.textAlign = 'left'; ctx.fillText(p.toFixed(ch.decimals), inner.x + inner.w + 22, y); }
    }
    ctx.restore();
    // candles
    ctx.save(); ch.clip();
    const slot = ch.slot(), bw = Math.max(4, slot * 0.62), full = Math.floor(reveal), frac = reveal - full;
    const vmax = Math.max(...candles.map((c) => c.v));
    for (let i = Math.max(0, Math.floor(v.i0) - 1); i < Math.min(candles.length, Math.ceil(v.i1) + 1); i++) {
      if (i > full || (i === full && frac <= 0)) break;
      const cd = i < full ? candles[i] : formingState(candles[i], E.inout3(frac));
      const bull = cd.c >= cd.o, col = bull ? C.bull : C.bear, x = ch.X(i);
      const dim = st.focus && (i < st.focus[0] || i > st.focus[1]) ? 0.28 : 1;
      ctx.globalAlpha = dim;
      if (st.volume) { const vh = (candles[i].v / vmax) * inner.h * 0.16 * (i < full ? 1 : frac); ctx.fillStyle = bull ? C.bullDim : C.bearDim; ctx.fillRect(x - bw / 2, inner.y + inner.h - vh, bw, vh); }
      ctx.strokeStyle = col; ctx.lineWidth = Math.max(2, slot * 0.07); ctx.beginPath(); ctx.moveTo(x, ch.Y(cd.h)); ctx.lineTo(x, ch.Y(cd.l)); ctx.stroke();
      const y0 = ch.Y(Math.max(cd.o, cd.c)), y1 = ch.Y(Math.min(cd.o, cd.c));
      ctx.fillStyle = col; rr(x - bw / 2, y0, bw, Math.max(2, y1 - y0), Math.min(6, bw * 0.12)); ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.restore();
    // live price tag on the last visible candle
    if (st.priceTag !== false && reveal > 0) {
      const i = Math.min(candles.length - 1, frac > 0 ? full : full - 1), cd = i === full ? formingState(candles[i], E.inout3(frac)) : candles[i];
      const y = clamp(ch.Y(cd.c), inner.y, inner.y + inner.h), bull = cd.c >= cd.o;
      ctx.save(); ctx.setLineDash([6, 8]); ctx.strokeStyle = bull ? C.bull : C.bear; ctx.globalAlpha = 0.5; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(ch.X(i), y); ctx.lineTo(inner.x + inner.w, y); ctx.stroke(); ctx.restore();
      chip(cd.c.toFixed(ch.decimals), inner.x + inner.w + 10, y, { size: 34, bg: bull ? C.bull : C.bear, fg: C.desk, pad: 10 });
    }
    if (st.tag !== false) text('Hypothetical example', box.x + 34, box.y + 52, { f: FONT.sans(700), size: 30, color: C.muted });
  };

  // ------------------------------------------------------------ annotations (call after draw, same view)
  /** horizontal level: draws on left→right with progress p; label tab at the right edge */
  ch.level = (price, p, { label, color = C.amber, from, dash = true, alpha = 1, labelAt = 'end' } = {}) => {
    if (p <= 0) return; const y = ch.Y(price), x0 = from != null ? ch.X(from) : inner.x, x1 = inner.x + inner.w;
    ctx.save(); ch.clip(); ctx.globalAlpha = alpha; ctx.strokeStyle = color; ctx.lineWidth = 4; if (dash) ctx.setLineDash([18, 12]);
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(lerp(x0, x1, E.pen(clamp(p))), y); ctx.stroke(); ctx.restore();
    if (label && p > 0.6) { const k = seg(p, 0.6, 1); const st = labelAt === 'start'; chip(label, st ? x0 - 10 : x1 - 8, st ? y + 40 : y - 38, { f: FONT.sans(800), size: 36, align: st ? 'left' : 'right', bg: color, fg: C.desk, alpha: k * alpha }); }
  };
  /** price zone between lo and hi across candles a..b (b omitted = to the right edge) */
  ch.zone = (lo, hi, a, b, k, { color = C.amberDim, edge = C.amber, label, labelSide = 'left' } = {}) => {
    if (k <= 0) return; const x0 = ch.X(a), x1 = b == null ? inner.x + inner.w : ch.X(b), y0 = ch.Y(hi), y1 = ch.Y(lo);
    ctx.save(); ch.clip(); ctx.globalAlpha = E.out3(clamp(k));
    const xe = lerp(x0, x1, E.cam(clamp(k * 1.4)));
    ctx.fillStyle = color; ctx.fillRect(x0, y0, xe - x0, y1 - y0);
    ctx.strokeStyle = edge; ctx.lineWidth = 2; ctx.globalAlpha *= 0.7; ctx.strokeRect(x0, y0, xe - x0, y1 - y0); ctx.restore();
    if (label) { const a2 = seg(k, 0.5, 1); text(label, labelSide === 'left' ? x0 + 16 : xe - 16, y0 - 16, { f: FONT.sans(800), size: 36, color: edge, align: labelSide === 'left' ? 'left' : 'right', alpha: a2 }); }
  };
  /** pen line from (i0,p0) to (i1,p1), optionally extended past i1 by ext candles */
  ch.trend = (i0, p0, i1, p1, k, { color = C.amber, width = 6, ext = 0, seed = 3 } = {}) => {
    const s = (p1 - p0) / (i1 - i0), pts = [[ch.X(i0), ch.Y(p0)], [ch.X(i1 + ext), ch.Y(p1 + s * ext)]];
    ctx.save(); ch.clip(); penStroke(pts, E.pen(clamp(k)), color, width, seed); ctx.restore();
  };
  /** swing label (HH, HL, LH, LL…) above/below candle i at price p */
  ch.swing = (i, price, label, k, { above = true, color = C.ink } = {}) => {
    if (k <= 0) return; const x = ch.X(i), y = ch.Y(price) + (above ? -46 : 58), e = E.out3(clamp(k));
    if (x < inner.x - 20 || x > inner.x + inner.w + 20) return;
    ctx.save(); ch.clip(); ctx.globalAlpha = e; ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, ch.Y(price), 7, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    text(label, x, y + (1 - e) * (above ? 12 : -12), { f: FONT.mono(700), size: 40, color, align: 'center', alpha: e }); ctx.restore();
  };
  /** small note in the panel tied to a candle: a short pen tick + text */
  ch.note = (i, price, str, k, { dx = 40, dy = -80, color = C.amber, size = 40, align = 'left' } = {}) => {
    if (k <= 0) return; const x = ch.X(i), y = ch.Y(price);
    ctx.save(); penStroke([[x + Math.sign(dx) * 10, y + Math.sign(dy) * 10], [x + dx * 0.8, y + dy * 0.8]], E.pen(seg(k, 0, 0.5)), color, 4, 9); ctx.restore();
    text(str, x + dx, y + dy, { f: FONT.sans(800), size, color, align, alpha: E.out3(seg(k, 0.35, 1)) });
  };
  return ch;
}
