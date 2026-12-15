// CINE: a 2.5D multiplane camera + INSIDE-style layered lighting for dark cinematic shorts.
//   Scene = depth planes (Z = distance from the camera rig's zero; the action plane sits at Z 1000).
//   Camera = { x, y, z, focus, ap }: moving the camera (not the layers) gives true parallax; z dollies in depth.
//   Per frame: planes are drawn as ALBEDO (flat material colours) into buffers, blurred by their distance from the
//   focus plane (depth of field), then a LIGHT MAP (ambient + hand-placed lights) is multiplied over them, then
//   additive atmosphere (glows, shafts, fog, motes), then grade, vignette and film grain.
import { W, H, clamp, lerp, rnd, TAU } from './lib.js';

export const FOC = 1000;                                   // scale 1 at distance 1000 (action plane, camera z 0)
const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
const BUF = { scene: mk(), layer: mk(), light: mk(), fx: mk() };
const X = (c) => c.getContext('2d');

/** screen position and scale of a world point on plane Z for camera cam */
export function project(cam, Z, x, y) {
  const s = FOC / Math.max(1, Z - cam.z);
  return { x: W / 2 + (x - cam.x) * s, y: H / 2 + (cam.pitch || 0) + (y - cam.y) * s, s };
}
/** run fn with ctx transformed so world units on plane Z map to the screen */
export function onPlane(c, cam, Z, fn) {
  const s = FOC / Math.max(1, Z - cam.z);
  c.save(); c.translate(W / 2, H / 2 + (cam.pitch || 0)); if (cam.roll) c.rotate(cam.roll); c.scale(s, s); c.translate(-cam.x, -cam.y); fn(c, s); c.restore();
}
/** blur (px) of a plane at Z for the camera's focus plane; ap = aperture strength */
export function blurFor(cam, Z) {
  const d = Z - cam.z, f = (cam.focus ?? 1000) - cam.z;
  return clamp((cam.ap ?? 26) * Math.abs(1 / Math.max(1, d) - 1 / Math.max(1, f)) * f, 0, 40);
}

/**
 * Render one frame.
 * planes: [{ Z, draw(c, s) }] far → near (drawn on their plane);  post-light planes (silhouettes) set { after: true }.
 * lights(c): draw additive light into the light map (screen space, helpers below); ambient: CSS colour of the dark.
 * atmos(c): additive atmosphere after lighting (glow sprites, shafts, motes) in screen space.
 */
export function render(ctx, cam, { planes, ambient = '#202634', lights, atmos, grade, grain = 0.08, vignette = 0.75, frame = 0, exposure = 1 }) {
  const sc = X(BUF.scene), ly = X(BUF.layer);
  sc.setTransform(1, 0, 0, 1, 0, 0); sc.globalCompositeOperation = 'source-over'; sc.filter = 'none';
  sc.fillStyle = '#000'; sc.fillRect(0, 0, W, H);
  const drawPlane = (p) => {
    const b = blurFor(cam, p.Z);
    ly.setTransform(1, 0, 0, 1, 0, 0); ly.clearRect(0, 0, W, H);
    onPlane(ly, cam, p.Z, p.draw);
    return b;
  };
  for (const p of planes.filter((p) => !p.after)) {
    if (p.Z - cam.z < 20) continue;
    const b = drawPlane(p);
    sc.filter = b > 0.6 ? `blur(${b.toFixed(1)}px)` : 'none'; sc.drawImage(BUF.layer, 0, 0); sc.filter = 'none';
  }
  // light map: ambient + lights, multiplied over the albedo
  const lc = X(BUF.light);
  lc.setTransform(1, 0, 0, 1, 0, 0); lc.globalCompositeOperation = 'source-over'; lc.fillStyle = ambient; lc.fillRect(0, 0, W, H);
  lc.globalCompositeOperation = 'lighter'; if (lights) lights(lc); lc.globalCompositeOperation = 'source-over';
  sc.globalCompositeOperation = 'multiply'; sc.globalAlpha = 1; sc.drawImage(BUF.light, 0, 0);
  if (exposure !== 1) { sc.globalCompositeOperation = exposure > 1 ? 'screen' : 'multiply'; sc.fillStyle = exposure > 1 ? `rgba(255,255,255,${(exposure - 1).toFixed(3)})` : `rgba(0,0,0,${(1 - exposure).toFixed(3)})`; if (exposure < 1) { sc.globalCompositeOperation = 'source-over'; } sc.fillRect(0, 0, W, H); }
  sc.globalCompositeOperation = 'source-over';
  // additive atmosphere
  if (atmos) { sc.save(); atmos(sc); sc.restore(); }
  // post-light planes (near silhouettes, rim-lit characters already lit)
  for (const p of planes.filter((p) => p.after)) {
    if (p.Z - cam.z < 20) continue;
    const b = drawPlane(p);
    sc.filter = b > 0.6 ? `blur(${b.toFixed(1)}px)` : 'none'; sc.drawImage(BUF.layer, 0, 0); sc.filter = 'none';
  }
  // grade
  if (grade) { sc.save(); grade(sc); sc.restore(); }
  // vignette
  if (vignette > 0) {
    const g = sc.createRadialGradient(W / 2, H / 2, H * 0.22, W / 2, H / 2, H * 0.72);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${vignette})`);
    sc.fillStyle = g; sc.fillRect(0, 0, W, H);
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.filter = 'none';
  ctx.drawImage(BUF.scene, 0, 0);
  if (grain > 0) filmGrain(ctx, frame, grain);
}

// ── light helpers (draw into the light map, screen space, 'lighter') ──
/** a soft point light: radius r px, colour [r,g,b], intensity k (0..~1.5) */
export function pointLight(c, x, y, r, rgb, k = 1) {
  if (k <= 0.001) return;
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  const [R, G, B] = rgb;
  g.addColorStop(0, `rgba(${R},${G},${B},${Math.min(1, k)})`);
  g.addColorStop(0.25, `rgba(${R},${G},${B},${Math.min(1, k * 0.55)})`);
  g.addColorStop(0.6, `rgba(${R},${G},${B},${Math.min(1, k * 0.16)})`);
  g.addColorStop(1, `rgba(${R},${G},${B},0)`);
  c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r);
}
/** a cone (flashlight / phone torch): from (x,y), direction ang (rad), half-angle half, length len */
export function coneLight(c, x, y, ang, half, len, rgb, k = 1, soft = 0.35) {
  if (k <= 0.001) return;
  c.save(); c.translate(x, y); c.rotate(ang);
  const [R, G, B] = rgb;
  for (let i = 0; i < 3; i++) {                    // three nested cones = soft edge
    const h = half * (1 + soft * i), a = k * [0.55, 0.3, 0.15][i];
    const g = c.createLinearGradient(0, 0, len, 0);
    g.addColorStop(0, `rgba(${R},${G},${B},${a})`); g.addColorStop(0.55, `rgba(${R},${G},${B},${a * 0.6})`); g.addColorStop(1, `rgba(${R},${G},${B},0)`);
    c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.lineTo(len, -Math.tan(h) * len); c.lineTo(len, Math.tan(h) * len); c.closePath(); c.fill();
  }
  c.restore();
}

// ── atmosphere helpers (screen space, drawn additively onto the lit scene) ──
export function glowSprite(c, x, y, r, rgb, k = 1) {
  if (k <= 0.001) return;
  c.save(); c.globalCompositeOperation = 'lighter';
  const g = c.createRadialGradient(x, y, 0, x, y, r); const [R, G, B] = rgb;
  g.addColorStop(0, `rgba(${R},${G},${B},${0.9 * k})`); g.addColorStop(0.12, `rgba(${R},${G},${B},${0.45 * k})`); g.addColorStop(1, `rgba(${R},${G},${B},0)`);
  c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore();
}
/** volumetric shaft: a soft additive cone (dust in the air catching the light) */
export function shaft(c, x, y, ang, half, len, rgb, k = 0.25) {
  c.save(); c.globalCompositeOperation = 'lighter'; coneLight(c, x, y, ang, half, len, rgb, k, 0.6); c.restore();
}
/** dust motes drifting in a region, lit by a light at (lx, ly) */
export function motes(c, t, n, x0, y0, x1, y1, lx, ly, lr, rgb, k = 1, seed = 1) {
  c.save(); c.globalCompositeOperation = 'lighter'; const [R, G, B] = rgb;
  for (let i = 0; i < n; i++) {
    const sp = 6 + 14 * rnd(seed + i);
    let x = x0 + ((rnd(seed + i * 3) * (x1 - x0) + Math.sin(t * 0.4 + i) * 30 + t * sp * 0.6) % (x1 - x0));
    let y = y0 + ((rnd(seed + i * 7) * (y1 - y0) + t * sp) % (y1 - y0));
    const d = Math.hypot(x - lx, y - ly), a = clamp(1 - d / lr) * k * (0.35 + 0.65 * rnd(seed + i * 11));
    if (a < 0.02) continue;
    c.fillStyle = `rgba(${R},${G},${B},${a})`; c.beginPath(); c.arc(x, y, 1.2 + 2.2 * rnd(seed + i * 5), 0, TAU); c.fill();
  }
  c.restore();
}
/** drifting fog bank in screen space (a few big soft blobs) */
export function fog(c, t, y0, y1, rgb, k = 0.18, seed = 3) {
  c.save(); c.globalCompositeOperation = 'screen'; const [R, G, B] = rgb;
  for (let i = 0; i < 7; i++) {
    const x = ((rnd(seed + i) * 1.6 - 0.3) * W + t * (12 + 10 * rnd(seed + i * 2))) % (W * 1.6) - W * 0.3;
    const y = lerp(y0, y1, rnd(seed + i * 5)), r = 380 + 300 * rnd(seed + i * 9);
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${R},${G},${B},${k})`); g.addColorStop(1, `rgba(${R},${G},${B},0)`);
    c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  c.restore();
}

// ── film grain: a few pre-made noise tiles, picked per frame ──
let TILES = null;
function filmGrain(c, frame, k) {
  if (!TILES) {
    TILES = [];
    for (let n = 0; n < 6; n++) {
      const t = document.createElement('canvas'); t.width = t.height = 256; const g = t.getContext('2d'); const im = g.createImageData(256, 256);
      for (let i = 0; i < im.data.length; i += 4) { const v = 128 + (Math.random() - 0.5) * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
      g.putImageData(im, 0, 0); TILES.push(t);
    }
  }
  const t = TILES[frame % TILES.length], ox = (frame * 97) % 256, oy = (frame * 61) % 256;
  c.save(); c.globalCompositeOperation = 'overlay'; c.globalAlpha = k;
  const pat = c.createPattern(t, 'repeat'); c.translate(-ox, -oy); c.fillStyle = pat; c.fillRect(0, 0, W + 256, H + 256);
  c.restore();
}
