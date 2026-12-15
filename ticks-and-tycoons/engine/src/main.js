// Boot + frame compositor. draw(t) is a pure function of film time t.
// Shots: { id, at, draw(lt, d, t), trans: 'cut' | 'fade' | 'wipe', note }. No automatic punch-ins or flashes (STYLE.md §4).
import { W, H, setCtx, ctx, clamp, E, penStroke, C } from './core/lib.js';
import { T, loadTiming } from './core/timing.js';
import { buildCaptions, drawCaption, captionList } from './core/captions.js';
import { buildShots } from './shots.js';
import { loadPresenter, drawPresenter, bubbleAt } from './core/presenter.js';

const cv = document.getElementById('cv');
setCtx(cv.getContext('2d'));
const OP = (window.OP = { ready: false });

function drawShot(S, i, t) {
  const sh = S[i], end = i < S.length - 1 ? S[i + 1].at : T.dur;
  ctx.save(); sh.draw(t - sh.at, end - sh.at, t); ctx.restore();
}
function draw(t) {
  t = clamp(t, 0, T.dur - 1e-4);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.letterSpacing = '0px';
  ctx.fillStyle = C.desk; ctx.fillRect(0, 0, W, H);
  const S = OP._shots; let i = S.length - 1; while (i > 0 && S[i].at > t) i--;
  const sh = S[i], lt = t - sh.at;
  const tr = sh.trans || 'cut', td = tr === 'fade' ? 0.45 : tr === 'wipe' ? 0.5 : 0;
  if (i > 0 && lt < td) {
    if (tr === 'fade') { drawShot(S, i - 1, t); ctx.globalAlpha = E.inout3(lt / td); drawShot(S, i, t); ctx.globalAlpha = 1; }
    else if (tr === 'wipe') {           // amber pen sweeps diagonally; the new shot is revealed behind it
      const k = E.pen(lt / td), x = -200 + k * (W + 600);
      drawShot(S, i - 1, t);
      ctx.save(); ctx.beginPath(); ctx.moveTo(-400, -400); ctx.lineTo(x, -400); ctx.lineTo(x - 700, H + 400); ctx.lineTo(-400, H + 400); ctx.closePath(); ctx.clip(); drawShot(S, i, t); ctx.restore();
      penStroke([[x + 40, -100], [x - 660, H + 100]], 1, C.amber, 70, 5);
    }
  } else drawShot(S, i, t);
  ctx.globalAlpha = 1; ctx.letterSpacing = '0px';
  const b = bubbleAt(OP._bubble, t); if (b && !sh.noBubble) { ctx.save(); drawPresenter(t, b); ctx.restore(); }
  const sc = OP.script, fade = Math.min(sc.fadeIn === false ? 1 : clamp(t / 0.3), sc.fadeOut ? clamp((T.dur - t) / 0.5) : 1);
  if (fade < 1) { ctx.fillStyle = '#000'; ctx.globalAlpha = 1 - fade; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (!sh.noSubs) drawCaption(t);
}

(async () => {
  try {
    await Promise.all(['900 60px Fraunces', '700 60px Fraunces', 'italic 700 60px Fraunces', 'italic 900 60px Fraunces', '900 60px Archivo', '800 60px Archivo', '700 60px Archivo', '600 60px "IBM Plex Mono"', '700 60px "IBM Plex Mono"', '500 60px "IBM Plex Mono"'].map((f) => document.fonts.load(f)));
    const script = await (await fetch('script.json', { cache: 'no-store' })).json();
    await loadTiming();
    await loadPresenter();
    buildCaptions(script);
    const { shots, cues, bubble } = buildShots(script);
    shots.sort((a, b) => a.at - b.at);
    OP._shots = shots; OP.script = script; OP._bubble = bubble || [];
    OP.duration = () => T.dur;
    OP.draw = draw;
    OP.frame = (t, q = 0.92) => { draw(t); return cv.toDataURL('image/jpeg', q); };
    OP.shots = () => shots.map((s, i) => ({ id: s.id, at: +s.at.toFixed(3), end: +(i < shots.length - 1 ? shots[i + 1].at : T.dur).toFixed(3), note: (s.trans || 'cut') + ' · ' + (s.note || '') }));
    OP.captions = () => captionList().map((c) => ({ s: +c.s.toFixed(3), e: +c.e.toFixed(3), text: c.words.map((w) => (w.key ? '*' : '') + w.t).join(' ') }));
    OP.cues = () => cues.slice().sort((a, b) => a.t - b.t);
    OP.ready = true;
    const q = new URLSearchParams(location.search);
    if (!q.has('capture')) {
      if (q.has('t')) draw(+q.get('t'));
      else {
        const audio = new Audio('data/mix.wav'); let t0 = null; const btn = document.getElementById('play'); btn.hidden = false;
        btn.onclick = () => { btn.hidden = true; t0 = performance.now(); audio.currentTime = 0; audio.play().catch(() => {}); };
        const loop = (now) => { const t = t0 == null ? 0 : (now - t0) / 1000; draw(t); if (t0 != null && t > T.dur) { t0 = null; btn.hidden = false; } requestAnimationFrame(loop); };
        requestAnimationFrame(loop);
      }
    }
  } catch (e) { OP.bootError = String(e && e.stack || e); console.error(e); }
})();
