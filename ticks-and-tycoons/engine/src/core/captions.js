// Subtitles (STYLE.md §3): sentence case, Archivo 800, max 2 lines, centred in the band y 1360-1560, on a soft plate.
// The phrase on screen follows the voice (words.json); the line's "key" term is drawn in amber. No per-word popping.
import { ctx, C, FONT, font, clamp, seg, E } from './lib.js';
import { T, lineWords } from './timing.js';

export const SUB = { y: 1462, size: 62, maxW: 860, maxWords: 9, lh: 78 };
let subs = [];
const nm = (w) => String(w).toLowerCase().replace(/[^a-z0-9']+/g, '');

function wrap(words) {
  ctx.save(); ctx.font = font(FONT.sans(800), SUB.size);
  const lines = [[]]; let w = 0; const sp = ctx.measureText(' ').width;
  for (const t of words) { const tw = ctx.measureText(t).width; if (w + tw > SUB.maxW && lines[lines.length - 1].length) { lines.push([]); w = 0; } lines[lines.length - 1].push(t); w += tw + sp; }
  if (lines.length === 2) {                                            // balance the two lines: no single word left on line 2; prefer a break after punctuation
    const wd = (a) => ctx.measureText(a.join(' ')).width; let best = null;
    for (let k = 1; k < words.length; k++) { const a = wd(words.slice(0, k)), b = wd(words.slice(k)); if (Math.max(a, b) > SUB.maxW) continue; const c = Math.max(a, b) - (/[.?!,]$/.test(words[k - 1]) ? 160 : 0); if (!best || c < best.c) best = { c, k }; }
    if (best) { lines[0] = words.slice(0, best.k); lines[1] = words.slice(best.k); }
  }
  ctx.restore(); return lines;
}

export function buildCaptions(script) {
  subs = [];
  script.lines.forEach((ln, i) => {
    const spoken = lineWords(i); if (!spoken.length) return;
    const shown = ln.text.split(/\s+/).filter(Boolean);              // display words keep the script's punctuation/case
    // key term = a contiguous phrase; mark only words that are part of an exact sequence match
    const key = (ln.key || '').split(/\s+/).map(nm).filter(Boolean), isKey = shown.map(() => false);
    if (key.length) for (let s = 0; s + key.length <= shown.length; s++) if (key.every((k, j) => nm(shown[s + j]) === k)) for (let j = 0; j < key.length; j++) isKey[s + j] = true;
    // balanced phrases: split into the fewest chunks that fit (≤ maxWords, ≤ 2 lines), sizes as even as possible,
    // each boundary nudged to a nearby punctuation mark; never leave a 1-2 word orphan
    const fits = (a, b) => b - a <= SUB.maxWords && wrap(shown.slice(a, b)).length <= 2;
    // sentence ends first, then balanced chunks inside each sentence, nudged to commas; no 1-2 word orphans
    const sentences = []; let s0 = 0;
    shown.forEach((w, k) => { if (/[.?!]$/.test(w) || k === shown.length - 1) { sentences.push([s0, k + 1]); s0 = k + 1; } });
    const cuts = [0];
    for (const [sa, sb] of sentences) {
      const len = sb - sa; let n = 1;
      for (; n < len; n++) { let ok = true; for (let c = 0; c < n; c++) if (!fits(sa + Math.round(c * len / n), sa + Math.round((c + 1) * len / n))) ok = false; if (ok) break; }
      for (let c = 1; c < n; c++) {
        let b = sa + Math.round(c * len / n);
        for (const dlt of [0, 1, -1, 2, -2, 3, -3]) { const k = b + dlt; if (k > cuts[cuts.length - 1] + 2 && k < sb - 2 && /[,;:]$/.test(shown[k - 1]) && fits(cuts[cuts.length - 1], k)) { b = k; break; } }
        if (/^(a|an|the|of|to|and|you'd|i'll)$/i.test(shown[b - 1]) && b - 1 > cuts[cuts.length - 1] + 2 && fits(b - 1, sb)) b -= 1;   // never end a phrase on "a", "the"...
        cuts.push(b);
      }
      cuts.push(sb);
    }
    // merge a short sentence into the previous chunk when both fit together (keeps the rhythm calm)
    for (let c = cuts.length - 2; c > 0; c--) if (cuts[c + 1] - cuts[c] <= 2 && fits(cuts[c - 1], cuts[c + 1])) cuts.splice(c, 1);
    for (let c = 0; c < cuts.length - 1; c++) {
      const a = cuts[c], b = cuts[c + 1], si = Math.min(spoken.length - 1, Math.round(a * spoken.length / shown.length));
      subs.push({ line: i, s: spoken[si].s - 0.08, words: shown.slice(a, b).map((t, j) => ({ t, key: isKey[a + j] })) });
    }
  });
  subs.forEach((c, k) => { const nx = subs[k + 1], end = T.lines[c.line].end; c.e = nx ? (nx.s - end > 0.6 && nx.line !== c.line ? end + 0.3 : nx.s) : T.dur - 0.2; });
  return subs;
}
export const captionList = () => subs;

export function drawCaption(t, alpha = 1) {
  const c = subs.find((c) => t >= c.s && t < c.e); if (!c || alpha <= 0) return;
  const k = E.out3(seg(t, c.s, c.s + 0.14)) * Math.min(1, (c.e - t) / 0.1) * alpha;
  ctx.save(); ctx.font = font(FONT.sans(800), SUB.size); ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  const lines = wrap(c.words.map((w) => w.t)); const sp = ctx.measureText(' ').width;
  let idx = 0; const rows = lines.map((ln) => { const ws = c.words.slice(idx, idx + ln.length); idx += ln.length; return ws; });
  const widths = rows.map((r) => r.reduce((a, w) => a + ctx.measureText(w.t).width, 0) + sp * (r.length - 1));
  const bw = Math.max(...widths) + 64, bh = rows.length * SUB.lh + 40, y0 = SUB.y - bh / 2;
  ctx.globalAlpha = k * 0.78; ctx.fillStyle = '#0B0C0E'; ctx.beginPath(); ctx.roundRect(540 - bw / 2, y0, bw, bh, 26); ctx.fill();
  ctx.globalAlpha = k;
  rows.forEach((r, ri) => {
    let x = 540 - widths[ri] / 2; const y = y0 + 20 + SUB.lh * (ri + 0.5) + (1 - k) * 8;
    for (const w of r) { ctx.fillStyle = w.key ? C.amber : C.ink; ctx.fillText(w.t, x, y); x += ctx.measureText(w.t).width + sp; }
  });
  ctx.restore();
}
