// Reusable scene pieces for Ticks & Tycoons. Every function is a pure function of time (no state between frames).
// Layout constants follow STYLE.md: chart panel BOX, presenter bubble BUB at top-right, subtitles in y 1360-1560.
import { ctx, C, FONT, W, H, clamp, lerp, seg, E, rr, text, chip, penStroke, penCircle, rise, measure } from './lib.js';

export const BOX = { x: 50, y: 430, w: 980, h: 890 };        // standard chart panel (leaves room for header + bubble)
export const BOX_TALL = { x: 50, y: 400, w: 980, h: 930 };   // hook frames without a header row
export const BUB = { x: 884, y: 262, r: 128 };               // presenter bubble, top-right
export const BUB_CENTER = { x: 540, y: 560, r: 230 };        // presenter steps forward (takeaway / personal moment)

/** chapter header: mono kicker (amber) + serif title, auto-shrinks to maxW so it never hits the bubble */
export function header(kicker, title, k, { size = 70, maxW = 600, y = 210, x = 70 } = {}) {
  if (k <= 0) return; const r = rise(k, 0, 1);
  text(kicker, x, y - r.dy, { f: FONT.mono(600), size: 30, color: C.amber, alpha: r.a, spacing: 1 });
  let sz = size; while (measure(title, FONT.serif(900), sz) > maxW && sz > 52) sz -= 2;
  if (measure(title, FONT.serif(900), sz) <= maxW) { text(title, x, y + 84 - r.dy, { f: FONT.serif(900), size: sz, alpha: r.a }); return; }
  // too long for one line: split at the word nearest the middle and draw two lines
  const w = title.split(' '); let best = 1, bd = 1e9;
  for (let i = 1; i < w.length; i++) { const d = Math.abs(measure(w.slice(0, i).join(' '), FONT.serif(900), 48) - measure(w.slice(i).join(' '), FONT.serif(900), 48)); if (d < bd) { bd = d; best = i; } }
  const a = w.slice(0, best).join(' '), b = w.slice(best).join(' ');
  let s2 = 52; while (Math.max(measure(a, FONT.serif(900), s2), measure(b, FONT.serif(900), s2)) > maxW && s2 > 34) s2 -= 2;
  text(a, x, y + 62 - r.dy, { f: FONT.serif(900), size: s2, alpha: r.a });
  text(b, x, y + 62 + s2 * 1.1 - r.dy, { f: FONT.serif(900), size: s2, alpha: r.a });
}

/** big two-line hook headline for the cold open (line 2 in amber italic). Visible from frame 0: no fade-in. */
export function hookHeadline(l1, l2, { y = 232, size = 92, maxW = 940 } = {}) {  // pass maxW: 640 if the presenter bubble is on screen
  let sz = size; while (Math.max(measure(l1, FONT.serif(900), sz), measure(l2, FONT.serif(900, true), sz)) > maxW && sz > 56) sz -= 2;
  text(l1, 70, y, { f: FONT.serif(900), size: sz });
  if (l2) text(l2, 70, y + sz * 1.17, { f: FONT.serif(900, true), size: sz, color: C.amber });
}

/** dim a panel (when the chart steps back behind a title or card) */
export function dimPanel(a, box = BOX) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; rr(box.x, box.y, box.w, box.h, 28); ctx.fillStyle = 'rgba(15,17,19,0.72)'; ctx.fill(); ctx.restore();
}

/** stamp: one emphasis moment per video (e.g. "Break of structure"). A short press, no bounce. */
export function stamp(str, t0, t, { x = 540, y = 680, size = 84, rot = -0.04, color = C.amber } = {}) {
  if (t < t0) return; const k = seg(t, t0 + 0.05, t0 + 0.2), sc = lerp(1.08, 1, E.out3(k));
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.globalAlpha = k;
  const w = measure(str, FONT.serif(900, true), size) + 70;
  rr(-w / 2, -size * 0.83, w, size * 1.48, 22); ctx.fillStyle = C.desk; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = color; ctx.stroke();
  text(str, 0, size * 0.31, { f: FONT.serif(900, true), size, color, align: 'center' }); ctx.restore();
}

/** dotted "possible future" from a chart point: honest uncertainty instead of a prediction. pts = [[i, price], ...] */
export function possibleFuture(ch, pts, k, color, label, sub) {
  if (k <= 0) return; ctx.save(); ch.clip(); ctx.setLineDash([3, 14]);
  penStroke(pts.map(([i, p]) => [ch.X(i), ch.Y(p)]), E.pen(seg(k, 0, 0.7)), color, 7, 41); ctx.restore();
  const [ei, ep] = pts[pts.length - 1], a = E.out3(seg(k, 0.5, 1)), up = ep > pts[0][1], b = ch.box;
  const ly = clamp(ch.Y(ep) + (up ? -52 : 62), b.y + 100, b.y + b.h - 70), lx = Math.min(ch.X(ei) - 24, ch.inner.x + ch.inner.w - 10);
  text(label, lx, ly, { f: FONT.sans(800), size: 40, color, align: 'right', alpha: a });
  if (sub) text(sub, lx, ly + 42, { f: FONT.mono(600), size: 32, color: C.muted, align: 'right', alpha: a });
}

/** big number card (for a verified figure only: always show its source line) */
export function bigNumber(lt, value, caption, source, { y = 760, color = C.amber } = {}) {
  const a = rise(lt, 0.1), b = rise(lt, 0.5), c = rise(lt, 0.9);
  value = String(value).replace(/^-/, '\u2212');
  let sz = 220; while (measure(value, FONT.sans(900), sz) > 940 && sz > 90) sz -= 6;
  text(value, 540, y + a.dy, { f: FONT.sans(900), size: sz, color, align: 'center', alpha: a.a });
  text(caption, 540, y + 120 + b.dy, { f: FONT.sans(800), size: 52, align: 'center', alpha: b.a });
  if (source) text('Source: ' + source, 540, y + 190 + c.dy, { f: FONT.mono(500), size: 28, color: C.muted, align: 'center', alpha: c.a });
}

/**
 * timeline for company stories: milestones appear one by one at their times.
 * items: [{ t, year, label, tone }] tone: 'up' | 'down' | 'neutral'. Vertical, top to bottom, inside BOX.
 */
export function timeline(t, items, { box = BOX, focus = -1 } = {}) {
  const x = box.x + 150, y0 = box.y + 80, step = Math.min(150, (box.h - 140) / Math.max(1, items.length - 1));
  const shown = items.filter((it) => t >= it.t); if (!shown.length) return;
  const last = items.indexOf(shown[shown.length - 1]);
  const lineK = E.out3(seg(t, items[0].t, items[last].t + 0.4));
  ctx.save(); ctx.strokeStyle = C.faint; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 + step * last * lineK + 1); ctx.stroke(); ctx.restore();
  items.forEach((it, i) => {
    if (t < it.t) return; const r = rise(t - it.t, 0), y = y0 + step * i, col = it.tone === 'up' ? C.bull : it.tone === 'down' ? C.bear : C.amber;
    const dim = focus >= 0 && focus !== i ? 0.35 : 1;
    ctx.save(); ctx.globalAlpha = r.a * dim; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    text(String(it.year), x - 34, y + 14 - r.dy, { f: FONT.mono(700), size: 40, color: col, align: 'right', alpha: r.a * dim });
    text(it.label, x + 44, y + 14 - r.dy, { f: FONT.sans(800), size: 44, alpha: r.a * dim });
  });
}

/**
 * simple line chart for real, SOURCED data points (company stories). pts: [{ x: label, v: number, note? }].
 * Draws on progressively with k; labels the first/last/noted points. Never invent points between real ones:
 * the line is straight between sourced points and the panel says so.
 */
export function lineChart(k, pts, { box = BOX, color = C.amber, unit = '', source = '', decimals = 0 } = {}) {
  ctx.save(); rr(box.x, box.y, box.w, box.h, 28); ctx.fillStyle = C.panel; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.panelEdge; ctx.stroke(); ctx.restore();
  const lo = Math.min(...pts.map((p) => p.v)), hi = Math.max(...pts.map((p) => p.v)), pad = (hi - lo) * 0.15 || 1;
  const X = (i) => box.x + 90 + (i / (pts.length - 1)) * (box.w - 200), Y = (v) => box.y + box.h - 140 - ((v - lo + pad) / (hi - lo + 2 * pad)) * (box.h - 260);
  const path = pts.map((p, i) => [X(i), Y(p.v)]);
  penStroke(path, E.pen(clamp(k)), color, 7, 71);
  pts.forEach((p, i) => {
    const pk = seg(k, i / pts.length, i / pts.length + 0.15); if (pk <= 0) return;
    ctx.save(); ctx.globalAlpha = pk; ctx.fillStyle = color; ctx.beginPath(); ctx.arc(X(i), Y(p.v), 9, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    text(String(p.x), X(i), box.y + box.h - 80, { f: FONT.mono(600), size: 30, color: C.muted, align: 'center', alpha: pk });
    if (i === 0 || i === pts.length - 1 || p.note) text(unit + p.v.toFixed(decimals) + (p.note ? '  ' + p.note : ''), X(i), Y(p.v) - 28, { f: FONT.mono(700), size: 36, color: C.ink, align: i === pts.length - 1 ? 'right' : i === 0 ? 'left' : 'center', alpha: pk });
  });
  text(source ? 'Sourced data points: ' + source : 'Sourced data points', box.x + 34, box.y + 52, { f: FONT.sans(700), size: 28, color: C.muted });
}

/** takeaway card under a centred presenter: muted lead line + 2 serif lines (second in amber italic) */
export function takeaway(t, lead, l1, l2, tLead, t1, t2, { y = 960 } = {}) {
  const a = rise(t - tLead, 0), b = rise(t - t1, 0), c = rise(t - t2, 0);
  if (lead) text(lead, 540, y + a.dy, { f: FONT.sans(800), size: 50, color: C.muted, align: 'center', alpha: a.a });
  let sz = 92; while (Math.max(measure(l1, FONT.serif(900), sz), measure(l2 || '', FONT.serif(900, true), sz)) > 940 && sz > 56) sz -= 2;
  text(l1, 540, y + 134 + b.dy, { f: FONT.serif(900), size: sz, align: 'center', alpha: b.a });
  if (l2) text(l2, 540, y + 134 + sz * 1.15 + c.dy, { f: FONT.serif(900, true), size: sz, color: C.amber, align: 'center', alpha: c.a });
}

/** two-column comparison (e.g. risk vs reward, fear vs plan): bars grow to their real proportions */
export function compareBars(t, t0, left, right, { box = BOX } = {}) {
  // left/right: { label, value, color, caption }
  const maxV = Math.max(left.value, right.value), baseY = box.y + box.h - 160, maxH = box.h - 340;
  [left, right].forEach((s, i) => {
    const x = box.x + box.w * (i ? 0.68 : 0.32), k = E.out3(seg(t, t0 + i * 0.4, t0 + i * 0.4 + 0.8)), h = maxH * (s.value / maxV) * k;
    ctx.save(); ctx.fillStyle = s.color; rr(x - 110, baseY - h, 220, h, 14); ctx.fill(); ctx.restore();
    text(s.label, x, baseY + 64, { f: FONT.sans(800), size: 46, align: 'center', alpha: k });
    if (s.caption) text(s.caption, x, baseY - h - 30, { f: FONT.mono(700), size: 48, color: s.color, align: 'center', alpha: k });
  });
}
