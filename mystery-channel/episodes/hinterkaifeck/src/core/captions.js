// Captions: 1-3 words, Inter Black, white with a thick ink outline, ONE yellow word, centre lower third.
// Each script line has "caps": "WHAT IF *YOU | SWALLOW *GUM?"  ("|" = next caption, "*" = the yellow word).
// Without "caps", the line is chunked automatically (2-3 words, the longest word goes yellow).
// A chunk appears 0.05 s before its first word and stays until the next chunk (or shortly after the line ends).
import { ctx, C, clamp, lerp, seg, eob, eo } from './lib.js';
import { T, lineWords } from './timing.js';

export const CAP = { y: 1400, size: 150, maxW: 900 };
let caps = [];

function autoChunks(text) {
  const ws = text.toUpperCase().split(/\s+/).filter(Boolean), out = [];
  for (let i = 0; i < ws.length;) { const n = ws.length - i === 4 ? 2 : Math.min(3, ws.length - i); out.push(ws.slice(i, i + n)); i += n; }
  return out.map((c) => { const k = c.reduce((b, w, j) => (w.replace(/[^A-Z]/g, '').length > c[b].replace(/[^A-Z]/g, '').length ? j : b), 0); return c.map((w, j) => (j === k ? '*' + w : w)).join(' '); });
}

export function buildCaptions(script) {
  caps = [];
  script.lines.forEach((ln, i) => {
    const chunks = (ln.caps ? ln.caps.split('|') : autoChunks(ln.text)).map((s) => s.trim()).filter(Boolean);
    const ws = lineWords(i); if (!ws.length) return;
    const counts = chunks.map((c) => c.split(/\s+/).length), N = counts.reduce((a, b) => a + b, 0);
    const nm = (w) => String(w).toLowerCase().replace(/[^a-z0-9']+/g, '');
    let acc = 0, from = 0;
    chunks.forEach((c, j) => {
      // find the chunk's first word in the spoken line (from where the last chunk started); else place it by word count
      const first = nm(c.split(/\s+/)[0]);
      let idx = j === 0 ? 0 : ws.findIndex((w, k) => k > from && first && (nm(w.w) === first || (first.length > 2 && nm(w.w).startsWith(first))));
      if (idx < 0) idx = Math.max(from + (j ? 1 : 0), Math.min(ws.length - 1, Math.round(acc * ws.length / N)));
      acc += counts[j]; from = idx;
      caps.push({ line: i, s: ws[idx].s - 0.05, words: c.split(/\s+/).map((w) => ({ txt: w.replace('*', ''), hi: w.startsWith('*') })) });
    });
  });
  if (caps[0]) caps[0].s = -1;
  caps.forEach((c, k) => {
    const next = caps[k + 1], lineEnd = T.lines[c.line].end;
    c.e = next ? (next.s - lineEnd > 0.7 && next.line !== c.line ? lineEnd + 0.35 : next.s) : T.dur;
  });
  return caps;
}
export const captionList = () => caps;

// HORROR captions: small cream typewriter text low in frame, the key word in a dried-blood red. Quiet, never shouty.
export function drawCaptionHorror(t) {
  const c = caps.find((c) => t >= c.s && t < c.e); if (!c) return;
  const lt = t - c.s, size = 58, y = 1500;
  const full = c.words.map((w) => w.txt).join(' '), shown = Math.min(full.length, Math.floor(lt * 34) + 1);
  const fadeOut = clamp((c.e - t) / 0.18);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.font = `700 ${size}px "FreeMono", monospace`; ctx.letterSpacing = '1px'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  const W0 = ctx.measureText(full).width; let x = 540 - W0 / 2, k = 0;
  ctx.globalAlpha = fadeOut;
  ctx.shadowColor = 'rgba(0,0,0,0.95)'; ctx.shadowBlur = 18;
  for (const w of c.words) {
    for (const ch of (k ? ' ' : '') + w.txt) {
      if (k >= shown) break;
      ctx.fillStyle = w.hi && ch !== ' ' ? '#c9483c' : '#e9e1cf';
      ctx.fillText(ch, x, y); x += ctx.measureText(ch).width + 1; k++;
    }
  }
  if (shown < full.length || (lt % 0.8) < 0.4) { ctx.fillStyle = '#e9e1cf'; ctx.fillRect(x + 4, y - size * 0.35, size * 0.42, size * 0.7); }
  ctx.restore();
}


// MYSTERY captions: Inter Black caps, small, white with one phosphor-green word; they arrive with a 0.12 s RGB glitch.
export function drawCaptionSignal(t) {
  const c = caps.find((c) => t >= c.s && t < c.e); if (!c) return;
  const lt = t - c.s, size = 74, y = 1490, sp = size * 0.28;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '1px'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  c.words.forEach((w) => (w.w = ctx.measureText(w.txt).width));
  const Wt = c.words.reduce((a, w) => a + w.w, 0) + sp * (c.words.length - 1);
  const g = lt < 0.12 ? 1 - lt / 0.12 : 0, a = clamp((c.e - t) / 0.12);
  const pass = (dx, col, alpha) => {
    let x = 540 - Wt / 2 + dx; ctx.globalAlpha = alpha * a;
    for (const w of c.words) { ctx.fillStyle = col || (w.hi ? '#7dffb0' : '#f2f4f2'); ctx.fillText(w.txt, x, y); x += w.w + sp; }
  };
  ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 16; pass(0, null, 1); ctx.shadowBlur = 0;
  if (g > 0) { ctx.globalCompositeOperation = 'lighter'; pass(-10 * g, 'rgb(255,40,60)', 0.7 * g); pass(10 * g, 'rgb(40,120,255)', 0.7 * g); ctx.globalCompositeOperation = 'source-over'; }
  if (g > 0.3) { ctx.fillStyle = '#000'; ctx.fillRect(540 - Wt / 2 - 20, y - 6 + 20 * Math.sin(lt * 90), Wt + 40, 5); }
  ctx.restore();
}


// UNSOLVED SHADOWS captions: quiet pale-teal caps on the dark floor, one word in radio cyan with a soft glow; fade + slight rise.
export function drawCaptionFog(t) {
  const c = caps.find((c) => t >= c.s && t < c.e); if (!c) return;
  const lt = t - c.s, size = 76, sp = size * 0.3, y = 1500 - 14 * (1 - eo(seg(lt, 0, 0.25)));
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '4px'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  c.words.forEach((w) => (w.w = ctx.measureText(w.txt).width));
  let Wt = c.words.reduce((a, w) => a + w.w, 0) + sp * (c.words.length - 1);
  if (Wt > 960) { const k = 960 / Wt; ctx.translate(540, y); ctx.scale(k, k); ctx.translate(-540, -y); }
  const ca = clamp(lt / 0.1 + 0.25) * clamp((c.e - t) / 0.1); ctx.save(); ctx.translate(540, y); ctx.scale(1, 0.2); const sg = ctx.createRadialGradient(0, 0, 0, 0, 0, 620); sg.addColorStop(0, 'rgba(2,6,6,0.6)'); sg.addColorStop(0.5, 'rgba(2,6,6,0.42)'); sg.addColorStop(1, 'rgba(2,6,6,0)'); ctx.fillStyle = sg; ctx.fillRect(-620, -620, 1240, 1240); ctx.restore();
  ctx.globalAlpha = ca;
  let x = 540 - Wt / 2;
  for (const w of c.words) {
    if (w.hi) { ctx.shadowColor = 'rgba(120,255,235,0.85)'; ctx.shadowBlur = 26; ctx.fillStyle = '#a8fff0'; }
    else { ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 14; ctx.fillStyle = '#e6f1ee'; }
    ctx.fillText(w.txt, x, y); x += w.w + sp;
  }
  ctx.restore();
}

export function drawCaption(t) {
  const c = caps.find((c) => t >= c.s && t < c.e); if (!c) return;
  const lt = t - c.s, size = CAP.size;
  ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '-2px';
  const sp = size * 0.26;
  c.words.forEach((w) => (w.w = ctx.measureText(w.txt).width));
  const width = (ws) => ws.reduce((a, w) => a + w.w, 0) + sp * (ws.length - 1);
  let lines = [c.words];
  if (width(c.words) > CAP.maxW && c.words.length > 1) {
    let best = null;
    for (let i = 1; i < c.words.length; i++) { const a = c.words.slice(0, i), b = c.words.slice(i), m = Math.max(width(a), width(b)); if (!best || m < best.m) best = { m, l: [a, b] }; }
    lines = best.l;
  }
  const fit = Math.min(1, CAP.maxW / Math.max(...lines.map(width)));
  const sc = (lt < 0.2 ? lerp(0.65, 1, eob(seg(lt, 0, 0.2))) : 1) * fit;
  ctx.save(); ctx.translate(540, CAP.y); ctx.scale(sc, sc);
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
  const lh = size, y0 = -(lines.length - 1) * lh / 2;
  lines.forEach((ln, li) => {
    let x = -width(ln) / 2; const y = y0 + li * lh;
    for (const w of ln) {
      ctx.lineWidth = 30; ctx.strokeStyle = C.ink; ctx.strokeText(w.txt, x, y + 10); ctx.strokeText(w.txt, x, y);
      ctx.fillStyle = w.hi ? C.yellow : C.white; ctx.fillText(w.txt, x, y); x += w.w + sp;
    }
  });
  ctx.letterSpacing = '0px'; ctx.restore();
}
