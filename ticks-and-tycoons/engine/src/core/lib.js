// Trading Shorts engine: canvas, palette, easing and drawing primitives. See STYLE.md ("Night Desk").
export const W = 1080, H = 1920, FPS = 30;
export let ctx = null;
export function setCtx(c) { ctx = c; }

export const C = {
  desk: '#0F1113', panel: '#16191D', panelEdge: '#22272D', grid: '#1F2429',
  ink: '#ECE6D9', muted: '#8A8F96', faint: '#4A5058',
  bull: '#3CCB8F', bear: '#EE5D5D', amber: '#F2B544', cool: '#7FA7D9',
  bullDim: 'rgba(60,203,143,0.16)', bearDim: 'rgba(238,93,93,0.16)', amberDim: 'rgba(242,181,68,0.14)', coolDim: 'rgba(127,167,217,0.14)',
};
export const FONT = {
  serif: (w = 900, it = false) => `${it ? 'italic ' : ''}${w} SIZEpx Fraunces`,
  sans: (w = 800) => `${w} SIZEpx Archivo`,
  mono: (w = 600) => `${w} SIZEpx "IBM Plex Mono"`,
};
export const font = (f, size) => f.replace('SIZE', Math.round(size));

// ---------- math ----------
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (t, a, b) => clamp((t - a) / ((b - a) || 1e-6));
export const TAU = Math.PI * 2;
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// easing: one per kind of action (STYLE.md §4)
export const E = {
  linear: (t) => t,
  out3: (t) => 1 - Math.pow(1 - t, 3),
  in3: (t) => t * t * t,
  inout3: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  cam: (t) => (t < 0.5 ? 16 * Math.pow(t, 5) : 1 - Math.pow(-2 * t + 2, 5) / 2),          // quint in-out: heavy camera
  pen: (t) => { const s = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; return s; }, // hand speed: ease both ends
  settle: (t) => { const k = 1 - Math.pow(1 - t, 3); return k + Math.sin(t * Math.PI) * 0.04 * (1 - t); }, // tiny overshoot
};

// ---------- primitives ----------
export function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
export function fillAll(color) { ctx.fillStyle = color; ctx.fillRect(-400, -400, W + 800, H + 800); }
export function text(str, x, y, { f = FONT.sans(), size = 48, color = C.ink, align = 'left', base = 'alphabetic', alpha = 1, spacing = 0 } = {}) {
  ctx.save(); ctx.globalAlpha *= alpha; ctx.font = font(f, size); ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = base;
  ctx.letterSpacing = spacing + 'px'; ctx.fillText(str, x, y); ctx.restore();
}
export function measure(str, f, size) { ctx.save(); ctx.font = font(f, size); const w = ctx.measureText(str).width; ctx.restore(); return w; }

/** A pen stroke along a polyline that draws on with progress p (0..1). Pressure taper at both ends. */
export function penStroke(pts, p, color = C.amber, width = 7, seed = 1) {
  if (p <= 0 || pts.length < 2) return;
  // resample by length so progress is uniform along the path
  const segs = []; let tot = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(l); tot += l; }
  const target = tot * clamp(p), n = Math.max(2, Math.ceil(tot / 6));
  const at = (d) => { let acc = 0; for (let i = 0; i < segs.length; i++) { if (acc + segs[i] >= d) { const u = (d - acc) / (segs[i] || 1); return [lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u)]; } acc += segs[i]; } return pts[pts.length - 1]; };
  ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = color;
  let prev = at(0);
  for (let k = 1; k <= n; k++) {
    const d = (k / n) * tot; if (d > target + 0.01) break;
    const q = at(d), u = d / tot;
    const wob = (rnd(seed * 31 + k) - 0.5) * 0.8;          // tiny hand wobble
    const taper = Math.min(1, u * 8, (1 - u) * 8 + 0.35);   // pressure: thin start, slight lift at the end
    ctx.lineWidth = width * (0.55 + 0.45 * taper);
    ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(q[0] + wob, q[1] + wob); ctx.stroke(); prev = [q[0] + wob, q[1] + wob];
  }
  ctx.restore();
}
/** hand-drawn ellipse (slightly open, overlapping end) for circling something */
export function penCircle(x, y, rx, ry, p, color = C.amber, width = 6, seed = 2) {
  const pts = []; const a0 = -2.2 + rnd(seed) * 0.4, span = TAU * 1.08;
  for (let i = 0; i <= 60; i++) { const a = a0 + span * (i / 60), r = 1 + (rnd(seed * 7 + i) - 0.5) * 0.03 + 0.04 * (i / 60); pts.push([x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r]); }
  penStroke(pts, p, color, width, seed);
}
/** a small rounded chip: mono or sans text on a tinted fill */
export function chip(str, x, y, { f = FONT.mono(600), size = 40, fg = C.desk, bg = C.amber, align = 'left', alpha = 1, pad = 16 } = {}) {
  const w = measure(str, f, size) + pad * 2, h = size * 1.45;
  const x0 = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x;
  ctx.save(); ctx.globalAlpha *= alpha; rr(x0, y - h / 2, w, h, h * 0.28); ctx.fillStyle = bg; ctx.fill();
  ctx.font = font(f, size); ctx.fillStyle = fg; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(str, x0 + pad, y + size * 0.04); ctx.restore();
  return { x0, w, h };
}
/** label that rises 12 px and fades in over 0.25 s from time t0 (STYLE.md §4) */
export const rise = (lt, t0, d = 0.25) => { const k = E.out3(seg(lt, t0, t0 + d)); return { a: k, dy: (1 - k) * 12 }; };
