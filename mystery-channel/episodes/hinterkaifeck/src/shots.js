// THE FOOTPRINTS NEVER LEFT THIS HOUSE (Hinterkaifeck, 1922). Illustrated reconstruction: no bodies, no injuries, nobody accused.
import { ctx, clamp, lerp, seg, eo, eio, rnd, TAU } from './core/lib.js';
import { T, L, Le, Wd } from './core/timing.js';
import { render, project, pointLight, shaft, motes, fog } from './core/cine.js';
import { CAST, figure } from './core/cast.js';
import * as K from './kit.js';
const { W, H, INK, WARM, MOON, PALE, DIM, smooth, scr, UI, mix3, rgb, skyP, snowP, snowfall, pine, forest, farm, FARM, at, smoke, hen, lampGlow, label, flame, planks, key, cow, arm, puff } = K;
const flat = { ambient: '#ffffff', grain: 0.05, vignette: 0.6, lights: () => {} };
const grade = (c) => { c.globalCompositeOperation = 'soft-light'; c.fillStyle = 'rgba(34,86,84,0.22)'; c.fillRect(0, 0, W, H); };
const NT = [13, 21, 23], NL = [92, 116, 113], GF = [98, 122, 118], GN = [58, 78, 76];       // night sky top/low, ground far/near
const FN = { wall: '#101a1a', roof: '#0b1313', snow: '#7f9995' };                           // the farm by night
const hand = (t, a = 1, s = 0) => [a * (5 * Math.sin(t * 0.9 + s) + 3 * Math.sin(t * 1.7 + s)), a * (4 * Math.sin(t * 1.1 + s + 2) + 2 * Math.sin(t * 2.1))]; // a breath of handheld

export function buildShots() {
  const S = [], CUES = [], add = (o) => { const dr = o.draw; o.draw = (...a) => { pine.mound = MD[o.id] || null; dr(...a); }; S.push(o); return o; }, cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i, d = -0.14) => L(i) + d, END = T.dur;
  const MD = { S01: [98, 122, 118], S03: [84, 108, 104], S09: [100, 124, 119], S10: [84, 104, 101], S19: [64, 86, 84] }; const R = (cam, f, o) => render(ctx, cam, { ...flat, frame: f, grade, ...o });
  cue(0, 'wind', { dur: END }); cue(0, 'pad', { dur: END - 0.2 });

  // 1 · glide low over the snow, along the footprints, toward the farm
  const tr = (Z) => -88 * clamp((Z - 2400) / 1800) * 1 + 120 * Math.sin(Z / 900) * clamp(1 - Z / 4200);
  add({ id: 'S01', at: 0, note: 'low glide along the footprints to the farm', draw(lt, d, t, f) {
    const u = lt / d, z = lerp(0, 1500, u * 0.55 + 0.45 * eio(u)), [hx, hy] = hand(t), cam = { x: tr(z + 420) * 0.8 + hx, y: -lerp(120, 165, u) + hy, z, focus: z + 1200, ap: 3, pitch: lerp(-330, -250, eio(u)), roll: 0.006 * Math.sin(t * 0.8) };
    const FZ = 4300, at1 = 0.75 + 0.25 * Math.sin(t * 1.3);
    R(cam, f, { planes: [skyP(cam, NT, NL, { moon: [815, 250, 62], t }), { Z: 5600, draw: (c) => forest(c, -4200, 4200, 34, 900, 1700, '#33474a', null, 4) },
      snowP(cam, GF, GN, { prints: { path: tr, z0: 130, z1: FZ - 60 } }), { Z: FZ, draw: (c) => farm(c, 330, 0, 1.35, { ...FN, attic: at1 }) },
      { Z: 2500, draw: (c) => { pine(c, -1250, 0, 1500, '#131f20', '#4d6562', 3); pine(c, 1330, 0, 1300, '#131f20', '#4d6562', 8); } }, { Z: 1750, draw: (c) => { pine(c, -900, 0, 1500, '#070d0d', '#33484a', 12); pine(c, 960, 0, 1250, '#070d0d', '#33484a', 22); } }],
      atmos: (c) => { const p = at(cam, FZ, 330, 0, 1.35, FARM.attic); lampGlow(c, p.x, p.y, 170, 0.55 * at1); fog(c, t, 620, 820, [112, 138, 133], 0.12, 2); snowfall(c, t, { n: 150 }); } });
  } });
  for (let i = 0; i < 6; i++) cue(0.25 + i * 0.5, 'crunch', { gain: 0.5 + 0.06 * i, pan: i % 2 ? 0.2 : -0.2 });

  // 2 · from above: one line of prints to the door, clean snow everywhere else
  add({ id: 'S02', at: cut(2), note: 'overhead: prints end at the door; pull back, nothing leads away', draw(lt, d, t, f) {
    const u = lt / d, zo = lerp(1.75, 0.74, eio(u)), cy = lerp(-250, 230, eio(u)), cam = { x: 0, y: 0, z: 0, focus: 1000, ap: 0 };
    R(cam, f, { vignette: 0.75, planes: [{ Z: 1000, draw: (c) => scr(c, () => {
      c.fillStyle = '#6f8985'; c.fillRect(0, 0, W, H); c.translate(540, 900); c.rotate(lerp(-0.05, 0.035, u)); c.scale(zo, zo); c.translate(0, -cy);
      for (let i = 0; i < 70; i++) puff(c, i % 2 ? [158, 182, 176] : [66, 88, 86], (rnd(i) - 0.5) * 2600, (rnd(i + 50) - 0.4) * 3000, 150 + 260 * rnd(i + 9), 0.22, 0.45);
      // the house seen from above: wall shadow, roof planes with snow, ridge, chimney
      c.fillStyle = 'rgba(8,16,16,0.55)'; c.fillRect(-1500, -420, 3000, 80); c.fillStyle = '#8ba5a0'; c.fillRect(-1500, -1500, 3000, 1090); c.fillStyle = '#a2bab5'; c.fillRect(-1500, -1500, 3000, 560); c.fillStyle = '#5d7673'; c.fillRect(-1500, -946, 3000, 12);
      for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(20,34,34,0.12)'; c.fillRect(-1500 + i * 76, -940, 5, 530); } c.fillStyle = '#0c1413'; c.fillRect(250, -860, 90, 110); c.fillStyle = '#b7ccc7'; c.fillRect(262, -850, 66, 86);
      c.fillStyle = '#0b1312'; c.fillRect(-64, -412, 128, 26); c.fillStyle = '#93aca7'; c.fillRect(-84, -386, 168, 46);
      const path = (y) => 60 * Math.sin(y / 330) + 130 * clamp((y - 300) / 1400); for (let i = 0; i < 34; i++) { const y = -318 + i * 62, side = i % 2 ? 1 : -1, x = path(y) + side * 20, a = -(path(y + 10) - path(y - 10)) / 20; c.save(); c.translate(x, y); c.rotate(a + side * 0.07); for (const [o, col] of [[5, 'rgba(190,212,206,0.7)'], [0, '#142120']]) { c.fillStyle = col; c.beginPath(); c.ellipse(o * 0.7, -8 + o, 11, 18, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(o * 0.7, 20 + o, 8.5, 9, 0, 0, TAU); c.fill(); } c.restore(); }
    }) }], atmos: (c) => snowfall(c, t, { n: 110, k: 0.9, wind: 30 }) });
  } });
  cue(cut(2), 'impact', { gain: 0.45 }); cue(cut(2), 'drone', { dur: 1.9 });

  // 3 · a long sideways glide through the pines reveals the lonely farm
  add({ id: 'S03', at: cut(3), note: 'dolly through the forest, farm revealed; GERMANY 1922', draw(lt, d, t, f) {
    const u = lt / d, e = u * 0.6 + 0.4 * eio(u), cam = { x: lerp(-1050, 300, e), y: -lerp(330, 520, e), z: lerp(0, 420, e), focus: 3000, ap: 4, pitch: -120 }, FZ = 4200;
    R(cam, f, { planes: [skyP(cam, NT, [104, 130, 126], { moon: [210 - 60 * e, 640, 66], t }), { Z: 7000, draw: (c) => forest(c, -6500, 7500, 46, 700, 1500, '#4d6463', null, 9) }, snowP(cam, GF, GN), { Z: 5400, draw: (c) => forest(c, -5200, -900, 16, 800, 1500, '#2f4242', '#6d8783', 30) },
      { Z: FZ, draw: (c) => farm(c, 420, 0, 1.15, { ...FN, win: [0, 0.8 * flame(t), 0, 0.9 * flame(t, 3), 0] }) }, { Z: 2300, draw: (c) => { for (const [x, i] of [[-2500, 0], [-1750, 2], [-1350, 4], [-640, 6]]) pine(c, x, 0, 1400 + 500 * rnd(i + 2), '#152122', '#4b6461', i + 3); pine(c, 2300, 0, 1900, '#152122', '#4b6461', 41); } },
      { Z: 1300, draw: (c) => { for (const [x, i] of [[-1560, 0], [-860, 2], [-420, 4]]) pine(c, x, 60, 1500 + 300 * rnd(i), '#060b0b', '#2b3e3e', i + 60); } }],
      atmos: (c) => { for (const i of [1, 3]) { const p = at(cam, FZ, 420, 0, 1.15, [FARM.wins[i], FARM.winY]); lampGlow(c, p.x, p.y, 110, 0.6 * flame(t, i)); } const q = at(cam, FZ, 420, 0, 1.15, FARM.chim); smoke(c, t, q.x, q.y, q.s, { a: 0.35 }); fog(c, t, 820, 1150, [112, 138, 133], 0.16, 6); snowfall(c, t, { n: 140, wind: 80 }); } });
    UI((g) => { const a = smooth(t, L(3), L(3) + 0.5) * (1 - smooth(t, cut(5) - 0.6, cut(5) - 0.1)); label(g, '1922', 540, 330 - 14 * (1 - a), 150, PALE, a, 14); label(g, 'HINTERKAIFECK, GERMANY', 540, 396, 38, DIM, a, 6); label(g, 'ILLUSTRATED RECONSTRUCTION', 540, 1800, 22, DIM, a * 0.8, 4); });
  } });
  cue(Wd('1922', 3), 'bell', { gain: 1 });

  // 4 · the farmer shows a neighbor the prints
  add({ id: 'S04', at: cut(5), note: 'farmer points at the prints, neighbor listens', draw(lt, d, t, f) {
    const u = lt / d, [hx, hy] = hand(t), cam = { x: lerp(-70, 40, u) + hx, y: -330 + hy, z: lerp(0, 130, eio(u)), focus: 1000, ap: 7, pitch: 60 }, pt = smooth(t, L(5) + 0.1, L(5) + 0.7);
    R(cam, f, { planes: [skyP(cam, [60, 80, 80], [150, 174, 168], { t }), { Z: 4600, draw: (c) => forest(c, -4000, 4000, 34, 700, 1300, '#6f8986', null, 14) }, snowP(cam, [146, 168, 162], [104, 128, 123], { prints: { path: (Z) => 215 + (Z - 600) * 0.06 + 30 * Math.sin(Z / 300), z0: 420, z1: 3300, gap: 80 } }),
      { Z: 3000, draw: (c) => farm(c, 560, 0, 1, { wall: '#33474a', roof: '#263739', snow: '#b4c8c3' }) },
      { Z: 1040, draw: (c) => { c.fillStyle = '#0d1515'; for (let i = -4; i < 6; i++) { c.fillRect(i * 250 - 12, -240, 24, 260); } c.fillRect(-1400, -200, 1120, 18); c.fillRect(-1400, -110, 1120, 18); } },
      { Z: 1000, draw: (c) => { figure(c, CAST.nbA, { x: -270, y: 0, face: 1, pose: 'pockets', t: t + 1 }); figure(c, CAST.farmer, { x: 30, y: 8, face: 1, pose: 'stand', point: 0.2 + 0.5 * pt, t }); } }],
      atmos: (c) => { for (const [x, y, s] of [[-222, -575, 0], [92, -535, 1.3]]) { const b = ((t + s) % 2.2) / 2.2, p = project(cam, 1000, x + 70 * b, y + 10 - 30 * b); puff(c, [215, 230, 226], p.x, p.y, 20 + 60 * b, 0.4 * (1 - b) * clamp(b * 8)); } fog(c, t, 700, 1000, [170, 192, 186], 0.12, 5); snowfall(c, t, { n: 90 }); } });
  } });

  // 5 · one continuous move: the room, dust from the ceiling with every step, then up the ladder into the attic
  const A0 = cut(6), tUp = L(7) - 0.1, steps = [0.15, 0.55, 0.95, 1.35].map((x) => L(6) + x);
  const climb = (t) => smooth(t, tUp, tUp + 1.35);
  add({ id: 'S05', at: A0, note: 'cutaway house: steps overhead, dust falls, farmer climbs with a lantern, empty attic', draw(lt, d, t, f) {
    const k = smooth(t, tUp + 0.05, tUp + 1.5), far = smooth(t, tUp + 1.2, cut(9)), [hx, hy] = hand(t, 0.8), shake = steps.reduce((a, s) => a + (t > s ? 5 * Math.exp(-(t - s) * 9) * Math.sin((t - s) * 60) : 0), 0);
    const cam = { x: lerp(-20, -120, far) + lerp(0, 70, k) * (1 - far) + hx, y: lerp(-470, -1235, k) + hy + shake, z: lerp(0, 90, smooth(t, A0, tUp)) - 60 * k + 40 * far, focus: 1000, ap: 7 };
    const cl = climb(t), walkT = clamp((t - tUp - 1.35) / 1.4), fx = 285 - 250 * smooth(t, tUp + 1.35, tUp + 2.6), up = t < tUp + 1.35; let lamp = { x: 0, y: 0 };
    R(cam, f, { ambient: '#22302f', vignette: 0.65, planes: [
      { Z: 1260, draw: (c) => { c.fillStyle = '#86988f'; c.fillRect(-1300, -820, 2600, 900); for (let i = 0; i < 12; i++) puff(c, [60, 74, 68], -1100 + i * 210, -300 + 240 * rnd(i), 200, 0.25); c.fillStyle = '#5c6b64'; c.fillRect(-1300, -250, 2600, 270); for (let i = 0; i < 26; i++) { c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(-1300 + i * 100, -250, 5, 270); }
        c.fillStyle = '#31403d'; c.fillRect(-470, -640, 260, 320); c.fillStyle = '#8fb3ad'; c.fillRect(-450, -620, 220, 280); c.fillStyle = '#31403d'; c.fillRect(-346, -620, 12, 280); c.fillRect(-450, -490, 220, 12);
        planks(c, -1500, -2300, 1500, -838, 92, '#6f6a5c', 'rgba(0,0,0,0.42)', true, 5); c.fillStyle = '#a9cfc8'; c.beginPath(); c.arc(-330, -1500, 74, 0, TAU); c.fill(); c.fillStyle = '#3a3a33'; c.fillRect(-336, -1576, 12, 152); c.fillRect(-406, -1506, 152, 12); c.strokeStyle = '#3a3a33'; c.lineWidth = 16; c.beginPath(); c.arc(-330, -1500, 78, 0, TAU); c.stroke(); } },
      { Z: 1130, draw: (c) => { c.fillStyle = '#57504a'; c.fillRect(440, -2300, 190, 1480); c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = 4; for (let y = -2300, r = 0; y < -840; y += 44, r++) { c.beginPath(); c.moveTo(440, y); c.lineTo(630, y); c.stroke(); for (let x = 440 + (r % 2) * 32; x < 630; x += 64) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 44); c.stroke(); } }
        c.strokeStyle = '#181712'; c.lineWidth = 44; c.lineCap = 'butt'; c.beginPath(); c.moveTo(-1150, -800); c.lineTo(0, -2060); c.lineTo(1150, -800); c.moveTo(-560, -1440); c.lineTo(560, -1440); c.stroke();
        const a = 0.16 * Math.sin(t * 1.7) + 0.03 * Math.sin(t * 3.9); c.save(); c.translate(-150, -1430); c.rotate(a); c.strokeStyle = '#0f0f0c'; c.lineWidth = 7; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 260); c.stroke(); c.lineWidth = 10; c.beginPath(); c.arc(0, 288, 28, -1.4, 2.6); c.stroke(); c.restore(); } },
      { Z: 1000, draw: (c) => { c.fillStyle = '#12100d'; c.fillRect(-2000, 0, 4000, 900); c.fillStyle = '#1d1a15'; c.fillRect(-1700, -826, 1870, 66); c.fillRect(400, -826, 1300, 66); for (let i = 0; i < 14; i++) if (i * 190 - 1500 < 120 || i * 190 - 1500 > 400) { c.fillStyle = '#0c0b09'; c.fillRect(i * 190 - 1500, -790, 46, 62); }
        c.fillStyle = '#100f0c'; c.beginPath(); c.moveTo(-1200, -826); c.bezierCurveTo(-1050, -1090, -800, -1070, -700, -980); c.bezierCurveTo(-600, -960, -540, -880, -470, -826); c.fill(); c.strokeStyle = '#100f0c'; c.lineWidth = 4; for (let i = 0; i < 44; i++) { const x = -1120 + i * 14.5, y = -880 - 130 * Math.sin((i / 44) * 3.1); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 46 * (rnd(i) - 0.5), y - 40 - 40 * rnd(i + 4)); c.stroke(); }
        c.fillRect(-720, -250, 300, 18); c.fillRect(-700, -240, 16, 240); c.fillRect(-460, -240, 16, 240); c.fillRect(-590, -300, 34, 50); // table
        c.strokeStyle = '#15120e'; c.lineWidth = 15; c.beginPath(); c.moveTo(236, 10); c.lineTo(236, -1010); c.moveTo(340, 10); c.lineTo(340, -1010); c.stroke(); c.lineWidth = 11; for (let y = -60; y > -1000; y -= 82) { c.beginPath(); c.moveTo(236, y); c.lineTo(340, y); c.stroke(); }
        if (t < tUp) { const look = t > steps[0] + 0.1; figure(c, CAST.lantern, { x: -60 + 250 * smooth(t, tUp - 0.75, tUp), y: 0, face: 1, pose: look && t < tUp - 0.7 ? 'lookup' : 'stand', walk: t > tUp - 0.75 ? (250 * smooth(t, tUp - 0.75, tUp)) / 36 : undefined, t, raise: 0.3 }); lamp = { x: 40 + 250 * smooth(t, tUp - 0.75, tUp), y: -330 }; }
        else if (up) { figure(c, CAST.farmer, { x: 288, y: -826 * cl, face: 'back', walk: cl * 22, t }); lamp = { x: 372, y: -826 * cl - 330 }; }
        else { const r = figure(c, CAST.lantern, { x: fx, y: -826, face: -1, walk: walkT > 0 && walkT < 0.99 ? (285 - fx) / 36 : undefined, t, raise: smooth(t, tUp + 1.5, tUp + 2.2) }); lamp = r.glow || lamp; }
        if (up && t >= tUp) { c.fillStyle = '#ffe0b0'; c.beginPath(); c.ellipse(lamp.x, lamp.y, 13, 18, 0, 0, TAU); c.fill(); } } },
      { Z: 760, draw: (c) => { c.fillStyle = '#020303'; c.fillRect(-1500, -3000, 960, 4200); c.fillRect(600, -3000, 1200, 4200); } }],
      lights: (c) => { const fl = flame(t), q = project(cam, 1000, lamp.x, lamp.y), w = project(cam, 1260, -340, -480), m = project(cam, 1260, -330, -1500); pointLight(c, q.x, q.y, 900, [255, 205, 140], 1.15 * fl); pointLight(c, q.x, q.y, 420, [255, 220, 170], 0.5 * fl); pointLight(c, w.x, w.y, 560, [110, 160, 156], 0.5); pointLight(c, m.x, m.y, 620, [110, 165, 160], 0.55); const s = project(cam, 1000, -573, -330); pointLight(c, s.x, s.y, 560, [255, 190, 110], 0.6 * flame(t, 4)); },
      atmos: (c) => { const q = project(cam, 1000, lamp.x, lamp.y), fl = flame(t); lampGlow(c, q.x, q.y, 210, 0.6 * fl); const s = project(cam, 1000, -573, -322); lampGlow(c, s.x, s.y, 120, 0.7 * flame(t, 4)); const m = project(cam, 1260, -330, -1500); shaft(c, m.x, m.y, 1.15, 0.12, 1100, [150, 205, 198], 0.22); motes(c, t, 70, 0, 100, W, 1500, q.x, q.y, 620, [255, 226, 180], 0.7, 4);
        steps.forEach((s0, i) => { const a = t - s0; if (a < 0 || a > 1.6) return; const bx = -330 + i * 120; for (let j = 0; j < 46; j++) { const v = rnd(j + i * 60), x = bx + (rnd(j + 9 + i) - 0.5) * 130 + 26 * a * (v - 0.5), y = -756 + 60 * a * v + 330 * a * a * (0.5 + v); const p = project(cam, 1000, x, y); if (y > 0) continue; puff(c, [240, 220, 184], p.x, p.y, 5 + 9 * rnd(j), 1.0 * (1 - a / 1.6)); } const p = project(cam, 1000, bx, -700 + 90 * a); puff(c, [220, 204, 172], p.x, p.y, 80 + 190 * a, 0.5 * (1 - a / 1.6), 0.8); }); } });
  } });
  steps.forEach((s, i) => cue(s, 'creak', { gain: 0.9, pan: -0.4 + i * 0.15 })); cue(steps[0] - 0.4, 'drone', { dur: 2.3 }); for (let i = 0; i < 4; i++) cue(tUp + 0.1 + i * 0.3, 'step', { gain: 0.45 });

  // 6 · the newspaper on the table, under a swinging lamp; a shadow crosses it
  add({ id: 'S06', at: cut(9), note: 'unknown newspaper slides into the light; a shadow passes', draw(lt, d, t, f) {
    const u = lt / d, sw = 0.5 * Math.sin(t * 2.0), cam = { x: 0, y: 0, z: lerp(-120, 170, eio(u)), focus: 1000, ap: 0, roll: lerp(-0.07, 0.03, eio(u)), pitch: -60 }, sl = eo(seg(lt, 0.0, 0.9)), sh = seg(t, Wd('house', 9) - 0.1, Le(9) + 0.45);
    R(cam, f, { ambient: '#1b2423', vignette: 0.8, planes: [{ Z: 1000, draw: (c) => { planks(c, -1200, -1500, 1200, 1500, 190, '#7d6a52', 'rgba(0,0,0,0.5)', false, 11);
        c.save(); c.translate(lerp(900, 0, sl), lerp(260, -20, sl)); c.rotate(lerp(0.5, -0.06, sl)); c.shadowColor = 'rgba(0,0,0,0.7)'; c.shadowBlur = 40; c.shadowOffsetX = -24 * sw + 8; c.shadowOffsetY = 22; c.fillStyle = '#d9d3bd'; c.beginPath(); c.moveTo(-390, -560); c.lineTo(384, -566); c.lineTo(392, 548); c.quadraticCurveTo(150, 566, -20, 556); c.lineTo(-386, 560); c.closePath(); c.fill(); c.shadowColor = 'transparent';
        c.fillStyle = '#1c1a15'; c.textAlign = 'center'; c.font = '700 88px "FreeSerif", "DejaVu Serif", "Liberation Serif", serif'; c.fillText('Münchner Zeitung', 0, -440, 720); c.fillRect(-350, -408, 700, 6); c.fillRect(-350, -396, 700, 2); c.font = '700 27px "FreeSerif", "Liberation Serif", serif'; c.fillText('München   ·   März 1922', 0, -360); c.fillRect(-350, -342, 700, 3);
        for (let col = 0; col < 3; col++) { const x = -345 + col * 238; c.fillStyle = 'rgba(28,26,21,0.85)'; c.fillRect(x, -318, 190 - 40 * rnd(col), 18); c.fillRect(x, -290, 130 + 60 * rnd(col + 4), 18); c.fillStyle = 'rgba(28,26,21,0.42)'; for (let r = 0; r < 37; r++) { if (col === 1 && r > 3 && r < 16) continue; c.fillRect(x, -250 + r * 21, r % 9 === 8 ? 90 : 208 - 16 * rnd(r + col * 50), 7); } } c.fillStyle = 'rgba(28,26,21,0.5)'; c.fillRect(-107, -168, 208, 250); c.fillStyle = '#b9b29a'; c.beginPath(); c.moveTo(-100, 70); c.lineTo(-40, -40); c.lineTo(10, 10); c.lineTo(50, -60); c.lineTo(94, 70); c.fill();
        c.fillStyle = 'rgba(60,50,30,0.10)'; c.fillRect(-390, -10, 782, 12); c.fillStyle = 'rgba(255,255,255,0.14)'; c.fillRect(-390, 2, 782, 6); c.restore(); } }],
      lights: (c) => { const x = 540 + 260 * sw; pointLight(c, x, 820, 1050, [255, 214, 158], 1.2 * flame(t)); pointLight(c, x, 800, 480, [255, 226, 180], 0.5); },
      atmos: (c) => { motes(c, t, 50, 0, 0, W, H, 540 + 260 * sw, 800, 800, [255, 226, 180], 0.5, 8); } });
    if (sh > 0 && sh < 1) UI((g) => { g.globalCompositeOperation = 'multiply'; g.filter = 'blur(26px)'; g.fillStyle = 'rgba(8,12,12,0.86)'; const x = lerp(-620, 1500, sh); g.beginPath(); g.ellipse(x, 640, 150, 190, 0.1, 0, TAU); g.fill(); g.beginPath(); g.moveTo(x - 90, 780); g.quadraticCurveTo(x - 400, 900, x - 430, 2000); g.lineTo(x + 430, 2000); g.quadraticCurveTo(x + 400, 900, x + 90, 780); g.fill(); g.filter = 'none'; });
  } });
  cue(cut(9) + 0.05, 'paper', { gain: 1 }); cue(Wd('house', 9), 'whoosh', { gain: 0.9 });

  // 7 · the key rack: the last hook is empty
  add({ id: 'S07', at: cut(10), note: 'glide past hanging keys to the empty hook', draw(lt, d, t, f) {
    const e = smooth(lt, 0.05, d * 0.78), cam = { x: lerp(-470, 330, e), y: 60, z: lerp(0, 190, e), focus: 1000, ap: 8, pitch: -60 }, HX = [-620, -300, 20, 340];
    R(cam, f, { ambient: '#1a2322', vignette: 0.8, planes: [{ Z: 1060, draw: (c) => { planks(c, -1800, -1600, 1800, 1700, 210, '#7a735f', 'rgba(0,0,0,0.5)', true, 21); } },
      { Z: 1000, draw: (c) => { c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(-840, -170, 1440, 190); c.fillStyle = '#4b3b2a'; c.beginPath(); c.roundRect(-850, -190, 1440, 180, 16); c.fill(); c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(-850, -186, 1440, 7);
        c.save(); c.globalAlpha = 0.32; key(c, HX[3] + 2, -60, 1.5, 0, '#d8cfb4'); c.restore();
        HX.forEach((x, i) => { if (i < 3) { const a = (0.05 + 0.03 * i) * Math.sin(t * (2.3 + 0.3 * i) + i * 2); c.save(); c.globalAlpha = 0.4; key(c, x + 26, -44, 1.5, a, '#000'); c.restore(); key(c, x, -60, 1.5, a, '#16130f', '#8b7d62'); } c.strokeStyle = '#0c0a08'; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, -116); c.lineTo(x, -66); c.quadraticCurveTo(x, -30, x + 26, -44); c.stroke(); c.fillStyle = '#0c0a08'; c.beginPath(); c.arc(x, -118, 15, 0, TAU); c.fill(); }); } }],
      lights: (c) => { const p = project(cam, 1000, lerp(-420, 350, e), 60); pointLight(c, p.x, p.y, 900, [255, 208, 148], 1.15 * flame(t)); pointLight(c, p.x, p.y, 380, [255, 226, 180], 0.5 * e); },
      atmos: (c) => motes(c, t, 60, 0, 0, W, H, 540, 800, 800, [255, 226, 180], 0.6, 5) });
  } });
  for (const x of [0.15, 0.5, 0.8]) cue(cut(10) + x, 'jingle', { gain: 0.8 }); cue(Wd('missing', 10), 'impact', { gain: 0.3 });

  // 8 · neighbors at the door; he closes it and the light goes with it
  add({ id: 'S08', at: cut(11), note: 'neighbors offer help; the door closes, light narrows to nothing', draw(lt, d, t, f) {
    const u = lt / d, cl = smooth(t, L(12) - 0.1, L(12) + 0.75), op = 1 - cl, cam = { x: lerp(-70, 10, u), y: -400, z: lerp(0, 110, eio(u)), focus: 1000, ap: 5, pitch: 40 }, dx0 = 60, dx1 = 330, ex = lerp(dx0, dx1, op), fl = flame(t);
    R(cam, f, { ambient: rgb(mix3([88, 112, 110], [150, 160, 148], 0)), planes: [
      { Z: 1200, draw: (c) => { c.fillStyle = '#2d3f3f'; c.fillRect(-2200, -2600, 4400, 2640); planks(c, -2200, -1500, 2200, 20, 120, '#34484a', 'rgba(0,0,0,0.35)', false, 3); c.fillStyle = '#101918'; c.fillRect(dx0 - 34, -700, dx1 - dx0 + 68, 720); c.fillStyle = '#ffd9a0'; c.fillRect(dx0, -666, dx1 - dx0, 690); c.fillStyle = '#101918'; c.fillRect(-560, -600, 270, 270); c.fillStyle = '#1b2827'; c.fillRect(-540, -580, 230, 230); c.fillStyle = '#101918'; c.fillRect(-430, -580, 10, 230); c.fillRect(-540, -470, 230, 10); c.fillStyle = '#8fa9a4'; c.beginPath(); c.roundRect(-590, -332, 330, 24, 10); c.fill();
        figure(c, CAST.farmer, { x: 206, y: 6, s: 0.98, face: -1, pose: 'stand', t }); if (cl > 0) { c.fillStyle = '#1a2424'; c.fillRect(ex, -666, dx1 - ex, 690); c.fillStyle = 'rgba(0,0,0,0.4)'; for (let i = 1; i < 4; i++) c.fillRect(ex + (i * (dx1 - ex)) / 4, -666, 4, 690); c.fillStyle = '#0a1110'; c.fillRect(ex, -666, 12, 690); } } },
      { Z: 1190, draw: (c) => { c.fillStyle = '#5c7572'; c.beginPath(); c.moveTo(-3000, 10); c.quadraticCurveTo(-600, -14, 40, 12); c.lineTo(360, 12); c.quadraticCurveTo(900, -16, 3000, 8); c.lineTo(3000, 1600); c.lineTo(-3000, 1600); c.fill(); for (let i = 0; i < 26; i++) puff(c, i % 2 ? [128, 150, 146] : [44, 60, 58], -1500 + i * 120, 70 + 420 * rnd(i), 200, 0.25, 0.2); if (op > 0.01) { const g = c.createLinearGradient(0, 10, 0, 620); g.addColorStop(0, `rgba(255,205,140,${0.95 * fl})`); g.addColorStop(1, 'rgba(255,190,120,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(dx0, 14); c.lineTo(ex, 14); c.lineTo(lerp(dx0 - 170, dx1 + 190, op), 620); c.lineTo(dx0 - 170, 620); c.fill(); } } },
      { Z: 1000, draw: (c) => { figure(c, CAST.nbA, { x: -330, y: 40, face: 1, pose: 'stand', point: 0.35 * smooth(t, L(11), L(11) + 0.5) * (1 - cl), t: t + 2 }); figure(c, CAST.nbB, { x: -90, y: 62, face: 1, pose: 'pockets', t }); } }],
      lights: (c) => { const p = project(cam, 1200, (dx0 + ex) / 2, -340); pointLight(c, p.x, p.y, 780, [255, 206, 146], 0.95 * op * fl); },
      atmos: (c) => { const p = project(cam, 1200, (dx0 + ex) / 2, -360); puff(c, WARM, p.x, p.y, 520 * (0.3 + 0.7 * op), 0.14 * op * fl); snowfall(c, t, { n: 100 }); } });
  } });
  cue(L(12) + 0.2, 'creak', { gain: 0.7 }); cue(L(12) + 0.72, 'thud', { gain: 1 });

  // 9 · the old maid walks away; behind her a light comes on in the attic
  add({ id: 'S09', at: cut(13), note: 'tracking shot: maid hurries off with her case, attic lights up', draw(lt, d, t, f) {
    const v = 150, x = v * lt, cam = { x: x + 10 + 30 * Math.sin(lt * 0.5), y: -370, z: lerp(60, 0, lt / d), focus: 1000, ap: 7, pitch: 60 }, on = smooth(t, L(14), L(14) + 0.35) * (0.8 + 0.2 * Math.sin(t * 9)), FZ = 3600, FX = -1010;
    R(cam, f, { planes: [skyP(cam, [24, 36, 38], [122, 146, 141], { t }), { Z: 6000, draw: (c) => forest(c, -6000, 6500, 44, 700, 1400, '#5a7371', null, 24) }, snowP(cam, [122, 146, 141], [78, 100, 97], { prints: { path: (Z) => 0, z0: 1e6, z1: 1e6 } }), { Z: FZ, draw: (c) => farm(c, FX, 0, 1.25, { wall: '#1d2b2c', roof: '#152021', snow: '#93aca7', attic: on }) },
      { Z: 1750, draw: (c) => { pine(c, 900, 0, 1500, '#1a2829', '#5b7471', 33); pine(c, 1500, 0, 1700, '#1a2829', '#5b7471', 35); pine(c, -1250, 0, 1500, '#1a2829', '#5b7471', 36); } },
      { Z: 1000, draw: (c) => { c.fillStyle = 'rgba(12,20,20,0.55)'; for (let i = 0; i < 40; i++) { const px = -40 - i * 68 + Math.floor(x / 68) * 68; if (px > x - 30) continue; c.beginPath(); c.ellipse(px, 8 + (i % 2) * 12, 22, 5, 0, 0, TAU); c.fill(); } figure(c, CAST.maid1, { x, y: 8, face: 1, walk: x / 34, t }); } },
      { Z: 640, draw: (c) => { pine(c, -560, 260, 1500, '#030505', null, 80); pine(c, 1180, 260, 1500, '#030505', null, 83); } }],
      atmos: (c) => { const p = at(cam, FZ, FX, 0, 1.25, FARM.attic); lampGlow(c, p.x, p.y, 190, 0.85 * on); fog(c, t, 800, 1100, [140, 164, 158], 0.14, 3); snowfall(c, t, { n: 130, wind: -120 }); } });
  } });
  for (let i = 0; i < 10; i++) cue(cut(13) + 0.1 + i * 0.36, 'crunch', { gain: 0.5, pan: i % 2 ? 0.15 : -0.15 }); cue(L(14), 'drone', { dur: 1.7 });

  // 10 · the new maid walks up to the house; the windows go dark one by one
  add({ id: 'S10', at: cut(15), note: 'new maid arrives at dusk; windows go out one by one, the attic stays lit', draw(lt, d, t, f) {
    const u = lt / d, k = smooth(t, cut(15), Le(15) + 0.2), nt = smooth(t, Le(15) - 0.2, L(16) + 0.7), cam = { x: lerp(-60, 60, u), y: -lerp(230, 560, eio(u)), z: lerp(0, 620, eio(u)), focus: lerp(1100, 3000, k), ap: 4, pitch: lerp(-160, -60, u) }, FZ = 3300, FX = 420, mz = lerp(950, 2950, k), off = [0.0, 0.5, 0.22, 0.74, 0.96].map((o) => 1 - smooth(t, L(16) + o - 0.05, L(16) + o + 0.1));
    const dr = 1 - smooth(t, Le(15) + 0.15, L(16) + 0.1);
    R(cam, f, { planes: [skyP(cam, mix3([38, 52, 54], [10, 16, 18], nt), mix3([150, 160, 146], [64, 84, 84], nt), { t }), { Z: 5200, draw: (c) => forest(c, -4600, 5200, 40, 800, 1600, rgb(mix3([78, 98, 95], [30, 44, 45], nt)), null, 50) }, snowP(cam, mix3([148, 164, 154], [70, 90, 89], nt), mix3([98, 118, 113], [40, 56, 56], nt), { prints: { path: (Z) => 30 * Math.sin(Z / 400), z0: 500, z1: Math.max(520, mz - 40), gap: 62, size: 0.85 } }),
      { Z: FZ, draw: (c) => farm(c, FX, 0, 1.12, { wall: rgb(mix3([30, 43, 43], [14, 22, 22], nt)), roof: rgb(mix3([22, 32, 32], [10, 16, 16], nt)), snow: rgb(mix3([164, 180, 170], [98, 120, 117], nt)), win: off.map((o, i) => o * 0.95 * flame(t, i)), door: dr, attic: smooth(t, Le(16) - 0.25, Le(16) + 0.2) * 0.9 }) },
      ...(k < 0.995 ? [{ Z: mz, draw: (c) => figure(c, CAST.maid2, { x: 30 * Math.sin(mz / 400), y: 0, face: 'back', walk: (mz - 950) / 38, t }) }] : []), { Z: 900, draw: (c) => { pine(c, -640, 60, 1700, '#040707', '#22302f', 90); pine(c, 760, 60, 1500, '#040707', '#22302f', 93); } }],
      atmos: (c) => { off.forEach((o, i) => { const p = at(cam, FZ, FX, 0, 1.12, [FARM.wins[i], FARM.winY]); lampGlow(c, p.x, p.y, 130, 0.6 * o * flame(t, i)); }); const p = at(cam, FZ, FX, 0, 1.12, FARM.door); lampGlow(c, p.x, p.y, 230, 0.22 * dr); const a = at(cam, FZ, FX, 0, 1.12, FARM.attic); lampGlow(c, a.x, a.y, 200, 0.8 * smooth(t, Le(16) - 0.25, Le(16) + 0.2)); fog(c, t, 820, 1050, [120, 140, 134], 0.1, 8); snowfall(c, t, { n: 120 }); } });
    UI((g) => label(g, 'MARCH 31, 1922', 540, 330, 54, PALE, smooth(t, L(15), L(15) + 0.4) * (1 - smooth(t, Le(15) - 0.3, Le(15) + 0.1)), 8));
  } });
  for (let i = 0; i < 6; i++) cue(cut(15) + 0.2 + i * 0.4, 'crunch', { gain: 0.45 - 0.05 * i }); [0, 0.5, 0.22, 0.74, 0.96].forEach((o) => cue(L(16) + o, 'puffout', { gain: 0.7 }));

  // 11 · next morning: two coffee sellers knock; nobody comes
  const kn = [0, 0.2, 0.4].map((x) => L(17) + 0.05 + x).concat([0, 0.18, 0.36].map((x) => L(17) + 1.35 + x));
  add({ id: 'S11', at: cut(17), note: 'two callers knock on the closed door in pale daylight', draw(lt, d, t, f) {
    const u = lt / d, cam = { x: lerp(40, -20, eio(u)), y: -410, z: lerp(120, 20, eio(u)), focus: 1000, ap: 5, pitch: 40 }, hit = kn.reduce((a, s) => a + Math.max(0, 1 - Math.abs(t - s) / 0.09), 0);
    R(cam, f, { planes: [{ Z: 1200, draw: (c) => { planks(c, -2200, -1500, 2200, 20, 120, '#8ba19b', 'rgba(20,34,34,0.35)', false, 3); c.fillStyle = '#b9ccc7'; c.fillRect(-2200, -1620, 4400, 130); c.fillStyle = '#25332f'; c.fillRect(126, -700, 338, 720); planks(c, 160, -666, 430, 24, 68, '#3b4b48', 'rgba(0,0,0,0.5)', true, 8); c.fillStyle = '#101716'; c.fillRect(176, -330, 44, 12); c.beginPath(); c.arc(186, -324, 12, 0, TAU); c.fill(); for (const y of [-560, -150]) c.fillRect(330, y, 100, 14);
        c.fillStyle = '#25332f'; c.fillRect(-610, -610, 300, 300); c.fillStyle = '#0d1514'; c.fillRect(-588, -588, 256, 256); c.fillStyle = '#25332f'; c.fillRect(-466, -588, 12, 256); c.fillRect(-588, -466, 256, 12); c.fillStyle = '#d3e2dd'; c.beginPath(); c.roundRect(-640, -318, 360, 30, 12); c.fill(); for (let i = 0; i < 9; i++) { c.fillStyle = 'rgba(215,232,228,0.8)'; const x = -1100 + i * 260; c.beginPath(); c.moveTo(x, -1492); c.lineTo(x + 9, -1390 - 50 * rnd(i)); c.lineTo(x + 18, -1492); c.fill(); } } },
      { Z: 1190, draw: (c) => { c.fillStyle = '#bccfca'; c.beginPath(); c.moveTo(-3000, 10); c.quadraticCurveTo(-300, -20, 3000, 8); c.lineTo(3000, 1600); c.lineTo(-3000, 1600); c.fill(); for (let i = 0; i < 26; i++) puff(c, i % 2 ? [222, 235, 231] : [120, 142, 137], -1500 + i * 120, 70 + 480 * rnd(i), 210, 0.3, 0.2); } },
      { Z: 1000, draw: (c) => { figure(c, { ...CAST.nbB, pack: true }, { x: -290, y: 60, face: t > L(17) + 1.2 ? -1 : 1, pose: t > L(17) + 1.2 ? 'lookup' : 'stand', t: t + 1 }); figure(c, { ...CAST.nbA, pack: true }, { x: -2, y: 40, face: 1, pose: 'stand', point: 0.97 + 0.09 * hit - 0.3 * smooth(t, kn[5] + 0.15, kn[5] + 0.6), t }); } }],
      atmos: (c) => { fog(c, t, 900, 1500, [200, 216, 211], 0.08, 4); snowfall(c, t, { n: 70, k: 0.8 }); } });
  } });
  kn.forEach((s) => cue(s, 'knock', { gain: 1, pan: 0.25 }));

  // 12 · smoke climbs from the chimney; the camera climbs with it
  add({ id: 'S12', at: cut(18), note: 'crane up with the chimney smoke', draw(lt, d, t, f) {
    const u = lt / d, cam = { x: lerp(-30, 60, u), y: lerp(-330, -900, eio(u)), z: lerp(150, -120, eio(u)), focus: 1000, ap: 5, pitch: 0 };
    const roof = (c) => { c.fillStyle = '#1b2827'; c.fillRect(-2400, 20, 4800, 2200); c.lineWidth = 5; for (let q = 0; q < 14; q++) for (let i = 0; i < 34; i++) { c.strokeStyle = 'rgba(0,0,0,0.5)'; c.beginPath(); c.arc(-2300 + i * 140 + (q % 2) * 70, 60 + q * 74, 70, 0.12, Math.PI - 0.12); c.stroke(); c.strokeStyle = 'rgba(150,178,172,0.10)'; c.beginPath(); c.arc(-2300 + i * 140 + (q % 2) * 70, 64 + q * 74, 70, 0.5, Math.PI - 0.5); c.stroke(); }
      c.fillStyle = '#b4cac5'; c.beginPath(); c.moveTo(-2400, 250); for (let i = 0; i <= 120; i++) { const x = -2400 + i * 40; c.lineTo(x, 235 + 46 * Math.sin(x / 170) + 24 * Math.sin(x / 67 + 2)); } c.lineTo(2400, 6); c.quadraticCurveTo(0, -34, -2400, 6); c.fill(); c.fillStyle = '#d2e2de'; c.beginPath(); c.moveTo(-2400, 30); c.quadraticCurveTo(0, -4, 2400, 30); c.lineTo(2400, 2); c.quadraticCurveTo(0, -40, -2400, 2); c.fill(); };
    R(cam, f, { planes: [skyP(cam, [52, 70, 72], [158, 180, 174], { t, cloud: 3 }), { Z: 3600, draw: (c) => { forest(c, -3400, 3600, 34, 800, 1500, '#748d89', null, 60, 900); } }, { Z: 1000, draw: (c) => { roof(c); c.fillStyle = '#17211f'; c.fillRect(-130, -420, 260, 432); c.strokeStyle = 'rgba(150,175,168,0.16)'; c.lineWidth = 4; for (let y = -420, r = 0; y < -30; y += 40, r++) { c.beginPath(); c.moveTo(-130, y); c.lineTo(130, y); c.stroke(); for (let x = -130 + (r % 2) * 33; x < 130; x += 65) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 40); c.stroke(); } } c.fillStyle = '#0d1413'; c.fillRect(-156, -452, 312, 40); c.fillStyle = '#cfe0db'; c.beginPath(); c.roundRect(-160, -470, 110, 26, 12); c.roundRect(60, -470, 100, 26, 12); c.fill(); c.fillStyle = '#d2e2de'; c.beginPath(); c.moveTo(-300, 12); c.quadraticCurveTo(-170, -34, -120, -44); c.lineTo(120, -44); c.quadraticCurveTo(170, -34, 300, 12); c.fill(); } }],
      atmos: (c) => { const p = project(cam, 1000, 0, -452); c.globalCompositeOperation = 'source-over'; smoke(c, t + 20, p.x, p.y, 1.5 * p.s, { n: 60, life: 5, rise: 210, wind: 80, a: 0.75, col: [60, 76, 74] }); smoke(c, t + 33, p.x + 10, p.y, 1.35 * p.s, { n: 46, life: 4.4, rise: 230, wind: 95, a: 0.5, col: [205, 220, 215] }); lampGlow(c, p.x, p.y + 6, 120, 0.35 * flame(t)); snowfall(c, t, { n: 70, k: 0.7 }); } });
  } });

  // 13 · the stable: a fork drops hay for the cows; we never see who holds it
  add({ id: 'S13', at: cut(19), note: 'stable: hay is forked to the cows by someone out of frame', draw(lt, d, t, f) {
    const u = lt / d, cam = { x: lerp(-120, 60, eio(u)), y: -330, z: lerp(0, 120, u), focus: 1000, ap: 7, pitch: 40 }, a = smooth(lt, -0.1, 0.5), dump = smooth(lt, 0.55, 0.95), fx = lerp(900, 300, a) + 420 * smooth(lt, 1.15, 1.8), sw = 0.1 * Math.sin(t * 1.9), lx = -70 + 60 * sw, ly = -820;
    R(cam, f, { ambient: '#26312d', vignette: 0.7, planes: [{ Z: 1300, draw: (c) => { planks(c, -1700, -1700, 1700, 100, 130, '#7c705a', 'rgba(0,0,0,0.5)', true, 31); c.fillStyle = '#9fc4bd'; c.fillRect(-620, -960, 190, 150); c.fillStyle = '#17140f'; c.fillRect(-530, -960, 12, 150); } },
      { Z: 1120, draw: (c) => { cow(c, -330, 10, 1.25, t, 1, '#15120e'); } }, { Z: 1000, draw: (c) => { c.fillStyle = '#1b1711'; c.fillRect(-2000, 0, 4000, 1000); for (const x of [-560, 590]) c.fillRect(x, -1700, 56, 1720); c.fillRect(-2000, -1180, 4000, 60); 
        c.fillStyle = '#0d0b08'; c.beginPath(); c.moveTo(-70, -130); c.lineTo(270, -130); c.lineTo(230, 24); c.lineTo(-30, 24); c.fill(); c.strokeStyle = '#9b8450'; c.lineWidth = 5; c.lineCap = 'round'; hen(c, 400, 22, 1.5, t, -1); hen(c, 520, 40, 1.3, t + 1.1, -1); const pile = 26 + 46 * dump; for (let i = 0; i < 70; i++) { const x = -56 + 312 * rnd(i), y = -128 - pile * rnd(i + 7) * Math.sin(((x + 56) / 312) * 3.1); c.beginPath(); c.moveTo(x - 26 * rnd(i + 3), y); c.lineTo(x + 26 * rnd(i + 5), y - 14 + 24 * rnd(i + 9)); c.stroke(); } } },
      { Z: 900, draw: (c) => { c.save(); c.translate(fx, -380 + 40 * a); c.rotate(-0.12 - 0.55 * dump); c.strokeStyle = '#3d2d1a'; c.lineCap = 'round'; c.lineWidth = 17; c.beginPath(); c.moveTo(-10, 0); c.lineTo(900, 90); c.stroke(); c.lineWidth = 9; for (const o of [-34, 0, 34]) { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-60, o * 1.4, -190, o * 1.1 - 12); c.stroke(); } if (dump < 1) { c.strokeStyle = '#a98f57'; c.lineWidth = 5; for (let i = 0; i < 60; i++) { if (rnd(i + 77) < dump) continue; const x = -170 + 170 * rnd(i), y = -20 - 70 * rnd(i + 3); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 50 * (rnd(i + 5) - 0.5), y + 40 * (rnd(i + 8) - 0.5)); c.stroke(); } } arm(c, 980, 190, 500, 50, 50, '#241d15', '#8f6a48'); c.restore();
        c.strokeStyle = '#a98f57'; c.lineWidth = 4; for (let i = 0; i < 34; i++) { const s0 = 0.58 + 0.38 * rnd(i), q = lt - s0; if (q < 0 || q > 0.5) continue; const x = lerp(150, 60, rnd(i + 2)) + 60 * (rnd(i + 4) - 0.5), y = -330 + 900 * q * q; c.save(); c.translate(x, y); c.rotate(i + q * 6); c.beginPath(); c.moveTo(-18, 0); c.lineTo(18, 0); c.stroke(); c.restore(); } } },
      { Z: 1001, draw: (c) => { c.strokeStyle = '#080604'; c.lineWidth = 6; c.beginPath(); c.moveTo(-70, -1150); c.lineTo(lx, ly - 40); c.stroke(); c.fillStyle = '#080604'; c.fillRect(lx - 26, ly - 44, 52, 14); c.fillRect(lx - 26, ly + 30, 52, 16); c.fillStyle = '#ffe3b4'; c.beginPath(); c.ellipse(lx, ly, 20, 28, 0, 0, TAU); c.fill(); } }],
      lights: (c) => { const p = project(cam, 1000, lx, ly); pointLight(c, p.x, p.y, 1150, [255, 202, 136], 1.2 * flame(t)); const q = project(cam, 1000, 60, -240); pointLight(c, q.x, q.y, 620, [255, 208, 150], 0.5); },
      atmos: (c) => { const p = project(cam, 1000, lx, ly); lampGlow(c, p.x, p.y, 260, 0.8 * flame(t)); motes(c, t, 80, 0, 100, W, 1500, p.x, p.y, 900, [255, 224, 172], 0.8, 6); } });
  } });
  cue(cut(19) + 0.5, 'hay', { gain: 1 });

  // 14 · a warm kitchen, a set place; a hand takes the bread
  add({ id: 'S14', at: cut(20), note: 'kitchen table: a hand comes out of the dark and takes bread', draw(lt, d, t, f) {
    const u = lt / d, cam = { x: lerp(60, -20, eio(u)), y: -210, z: lerp(60, 260, eio(u)), focus: 1000, ap: 8, pitch: 10 }, r = smooth(lt, -0.05, 0.72), b = smooth(lt, 1.0, 1.95), hx = lerp(860, 96, r) + 820 * b, hy = lerp(-250, -150, r) - 60 * Math.sin(b * 3.1), hold = lt > 0.86, cx = -300;
    const slice = (c, x, y, a) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#4b3319'; c.beginPath(); c.roundRect(-74, -88, 148, 112, [66, 66, 14, 14]); c.fill(); c.fillStyle = '#d9b983'; c.beginPath(); c.roundRect(-62, -77, 124, 93, [56, 56, 9, 9]); c.fill(); c.fillStyle = 'rgba(110,76,36,0.35)'; for (let i = 0; i < 10; i++) { c.beginPath(); c.arc(-46 + 92 * rnd(i), -58 + 64 * rnd(i + 4), 3 + 4 * rnd(i + 8), 0, TAU); c.fill(); } c.restore(); };
    R(cam, f, { ambient: '#1a2220', vignette: 0.8, planes: [{ Z: 1500, draw: (c) => { planks(c, -2000, -1700, 2000, 900, 170, '#5e5d50', 'rgba(0,0,0,0.45)', true, 44); c.fillStyle = '#0e1312'; c.fillRect(260, -900, 360, 420); c.fillStyle = '#3f5a58'; c.fillRect(284, -876, 312, 372); c.fillStyle = '#0e1312'; c.fillRect(434, -876, 12, 372); c.fillRect(284, -700, 312, 12); } },
      { Z: 1000, draw: (c) => { planks(c, -1400, 0, 1400, 900, 120, '#6b4f31', 'rgba(0,0,0,0.5)', false, 51); c.fillStyle = '#8a6841'; c.fillRect(-1400, -12, 2800, 26);
        c.fillStyle = '#c9bd9e'; c.fillRect(cx - 24, -190, 48, 180); c.fillStyle = '#2a241a'; c.beginPath(); c.ellipse(cx, -8, 92, 18, 0, 0, TAU); c.fill(); c.fillStyle = '#d8cdaf'; c.beginPath(); c.moveTo(cx - 24, -190); c.quadraticCurveTo(cx - 34, -140, cx - 26, -110); c.lineTo(cx - 14, -190); c.fill(); c.strokeStyle = '#1a140c'; c.lineWidth = 4; c.beginPath(); c.moveTo(cx, -190); c.lineTo(cx + 2, -206); c.stroke();
        const fl = 1 + 0.12 * Math.sin(t * 13) + 0.08 * Math.sin(t * 21), lean = 7 * Math.sin(t * 5) - 14 * b * (1 - b) * 4; c.fillStyle = '#ffd68a'; c.beginPath(); c.moveTo(cx - 15, -212); c.quadraticCurveTo(cx - 20, -246, cx + lean, -212 - 78 * fl); c.quadraticCurveTo(cx + 22, -244, cx + 15, -212); c.quadraticCurveTo(cx, -198, cx - 15, -212); c.fill(); c.fillStyle = '#fff6dc'; c.beginPath(); c.ellipse(cx + lean * 0.2, -222, 7, 17, 0, 0, TAU); c.fill();
        c.fillStyle = '#3a2611'; c.beginPath(); c.moveTo(-150, -10); c.bezierCurveTo(-190, -130, -90, -172, 10, -166); c.lineTo(34, -10); c.closePath(); c.fill(); c.fillStyle = '#d9b983'; c.beginPath(); c.ellipse(24, -86, 22, 76, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(240,206,150,0.5)'; c.lineWidth = 7; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-112 + i * 42, -112 - i * 9); c.lineTo(-92 + i * 42, -140 - i * 7); c.stroke(); }
        if (!hold) slice(c, 128, -18, 0.05); c.fillStyle = '#8a9794'; c.beginPath(); c.moveTo(-210, 24); c.lineTo(-20, 16); c.quadraticCurveTo(10, 24, -20, 34); c.lineTo(-210, 36); c.fill(); c.fillStyle = '#20160c'; c.beginPath(); c.roundRect(-310, 20, 106, 20, 8); c.fill();
        c.fillStyle = '#2c3836'; c.beginPath(); c.moveTo(330, -110); c.quadraticCurveTo(340, 0, 410, 4); c.lineTo(490, 4); c.quadraticCurveTo(560, 0, 570, -110); c.fill(); c.fillStyle = '#47514d'; c.beginPath(); c.ellipse(450, -110, 120, 17, 0, 0, TAU); c.fill(); } },
      { Z: 985, draw: (c) => { if (hold) slice(c, hx + 24, hy + 112 - 20 * b, 0.05 - 0.5 * b); arm(c, hx + 900, hy - 330, hx + 66, hy + 64, 74, '#2d2620', '#b98a60'); } }],
      lights: (c) => { const p = project(cam, 1000, cx, -240), fl = flame(t); pointLight(c, p.x, p.y, 1050, [255, 198, 124], 1.25 * fl); pointLight(c, p.x + 260, p.y + 120, 620, [255, 208, 150], 0.5 * fl); },
      atmos: (c) => { const p = project(cam, 1000, cx, -240); lampGlow(c, p.x, p.y, 320, 0.8 * flame(t)); const q = project(cam, 1000, 450, -120); smoke(c, t + 9, q.x, q.y, 0.75, { n: 16, life: 2.6, rise: 170, wind: 12, a: 0.22, col: [235, 226, 208] }); } });
  } });
  cue(cut(20) + 0.85, 'cloth', { gain: 1 }); cue(cut(20), 'drone', { dur: 2.3 });

  // 15 · four days later: three lanterns in the fog; into the barn's black doorway
  add({ id: 'S15', at: cut(21), note: 'neighbors with lanterns walk to the barn; camera goes into the dark door', draw(lt, d, t, f) {
    const k = smooth(t, L(21), Le(21) + 0.1), push = smooth(t, Le(21) - 1.15, cut(22)), FZ = 2500, FX = -640, cam = { x: lerp(-190, 54, k), y: -lerp(330, 190, push) , z: lerp(0, 600, k) + 1650 * push * push, focus: 1500 + 900 * push, ap: 5, pitch: lerp(20, 0, push) }, Z0 = lerp(950, 1850, k), pos = [[-190, 60], [60, 0], [300, 130]], gl = []; const op = smooth(t, Le(21) - 1.0, Le(21) - 0.3);
    R(cam, f, { planes: [skyP(cam, [30, 42, 44], [116, 138, 133], { t }), { Z: 4600, draw: (c) => forest(c, -4200, 4200, 36, 900, 1600, '#50686a', null, 70) }, snowP(cam, [118, 140, 135], [74, 96, 93]), { Z: FZ, draw: (c) => { farm(c, FX, 0, 1.12, { wall: '#1a2727', roof: '#121c1c', snow: '#8ea6a1', barnOpen: op > 0.02 }); const x = FX + 620 * 1.12; c.fillStyle = '#000'; c.fillRect(x - 112, -280, 224, 300); if (op < 1) { c.fillStyle = '#121c1c'; const w = 112 * (1 - op); c.fillRect(x - 112, -280, w, 300); c.fillRect(x + 112 - w, -280, w, 300); } } },
      ...pos.map(([x, dz], i) => ({ Z: Z0 + dz, draw: (c) => { const al = 1 - smooth(push, 0.25 + 0.1 * i, 0.5 + 0.1 * i); c.globalAlpha = al; const r = figure(c, i === 2 ? CAST.nbB : CAST.nbA, { x: lerp(x, 54 + x * 0.3, k), y: 0, face: 'back', walk: (k * 900) / 40 + i * 2, t }); const p = { x: lerp(x, 54 + x * 0.3, k) + 66, y: -215 + 8 * Math.sin(t * 6 + i) }; c.fillStyle = '#05090a'; c.fillRect(p.x - 3, p.y - 60, 6, 40); c.fillRect(p.x - 17, p.y - 24, 34, 8); c.fillRect(p.x - 17, p.y + 18, 34, 9); c.fillStyle = '#ffe3b4'; c.fillRect(p.x - 12, p.y - 16, 24, 34); c.globalAlpha = 1; gl.push([Z0 + dz, p, al, i]); } })).sort((a, b) => b.Z - a.Z)],
      atmos: (c) => { fog(c, t, 780, 1150, [150, 172, 166], 0.14 * (1 - push), 3); for (const [Z, p, al, i] of gl) { const q = project(cam, Z, p.x, p.y); lampGlow(c, q.x, q.y, 230 * q.s + 60, 0.75 * al * flame(t, i)); puff(c, WARM, q.x, q.y + 230 * q.s, 260 * q.s, 0.22 * al, 0.22); } snowfall(c, t, { n: 110, k: 1 - push }); } });
    UI((g) => { label(g, 'APRIL 4, 1922', 540, 330, 54, PALE, smooth(t, L(21), L(21) + 0.4) * (1 - smooth(t, Le(21) - 1.1, Le(21) - 0.7)), 8); const b = smooth(t, cut(22) - 0.28, cut(22) - 0.02); if (b > 0) { g.fillStyle = `rgba(0,0,0,${b})`; g.fillRect(0, 0, W, H); } });
  } });
  for (let i = 0; i < 7; i++) cue(cut(21) + 0.15 + i * 0.3, 'crunch', { gain: 0.5 }); cue(Le(21) - 1.0, 'creak', { gain: 1 });

  // 16 · six candles go out, one after another
  const CX = [-330, -198, -66, 66, 198, 330], OUT = [0, 3, 1, 5, 2, 4].map((o, i) => [i, L(22) + 0.25 + o * 0.3]);
  add({ id: 'S16', at: cut(22), note: 'six candles go out one by one', draw(lt, d, t, f) {
    const cam = { x: lerp(-20, 20, lt / d), y: -110, z: lerp(0, 110, eio(lt / d)), focus: 1000, ap: 6, pitch: 0 }, on = OUT.map(([i, s]) => (1 - smooth(t, s, s + 0.14)) * smooth(lt, 0, 0.35)), hgt = (i) => 190 + 70 * rnd(i + 3);
    R(cam, f, { ambient: '#0b1110', vignette: 0.8, planes: [{ Z: 1500, draw: (c) => planks(c, -1700, -1800, 1700, 1200, 190, '#4d5a55', 'rgba(0,0,0,0.5)', true, 61) }, { Z: 1000, draw: (c) => { planks(c, -1500, 0, 1500, 1200, 130, '#4d4232', 'rgba(0,0,0,0.5)', false, 63); CX.forEach((x, i) => { const h = hgt(i); c.fillStyle = '#b9ae92'; c.beginPath(); c.roundRect(x - 22, -h, 44, h + 6, 6); c.fill(); c.fillStyle = '#d8cdaf'; c.beginPath(); c.roundRect(x - 26, -h, 12, 60 + 50 * rnd(i), 6); c.fill(); c.strokeStyle = '#17120b'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, -h); c.lineTo(x + 2, -h - 15); c.stroke(); if (on[i] > 0.02) { const k = on[i] * (1 + 0.12 * Math.sin(t * 12 + i * 3)), ln = 6 * Math.sin(t * 4 + i); c.fillStyle = '#ffd68a'; c.beginPath(); c.moveTo(x - 13 * k, -h - 16); c.quadraticCurveTo(x - 17 * k, -h - 46 * k, x + ln, -h - 16 - 66 * k); c.quadraticCurveTo(x + 18 * k, -h - 44 * k, x + 13 * k, -h - 16); c.fill(); } }); } }],
      lights: (c) => CX.forEach((x, i) => { const p = project(cam, 1000, x, -hgt(i) - 40); pointLight(c, p.x, p.y, 620, [255, 200, 130], 0.5 * on[i] * flame(t, i)); }),
      atmos: (c) => CX.forEach((x, i) => { const p = project(cam, 1000, x, -hgt(i) - 40); lampGlow(c, p.x, p.y, 170, 0.75 * on[i] * flame(t, i)); const a = t - OUT[i][1]; if (a > 0 && a < 2.2) for (let j = 0; j < 26; j++) { const q = a - j * 0.035; if (q < 0) continue; puff(c, [170, 186, 180], p.x + 22 * Math.sin(q * 3.4 + i) * q, p.y + 14 - 210 * q, 7 + 24 * q, 0.34 * (1 - a / 2.2) * clamp(1.4 - q), 1); } }) });
  } });
  OUT.forEach(([, s]) => cue(s, 'puffout', { gain: 1 })); cue(cut(22), 'impact', { gain: 0.7 });

  // 17 · days pass; a light moves from window to window
  add({ id: 'S17', at: cut(23), note: 'days and nights pass over the farm; a light moves from window to window', draw(lt, d, t, f) {
    const u = lt / d, cam = { x: lerp(40, -60, u), y: -lerp(420, 330, u), z: lerp(0, 700, eio(u)), focus: 3000, ap: 3, pitch: -60 }, FZ = 3300, FX = 60, ph = u * 3.5, dn = 0.5 - 0.5 * Math.cos(ph * TAU), N = (a, b) => mix3(b, a, dn), pos = (u * 5.6) % 5, win = FARM.wins.map((_, i) => clamp(1 - Math.abs(pos - 0.5 - i) * 1.3) * (1 - 0.25 * dn));
    R(cam, f, { planes: [skyP(cam, N([84, 106, 108], [10, 16, 18]), N([176, 196, 190], [70, 92, 91]), { t: t * 9, cloud: 5, moon: dn < 0.5 ? [lerp(150, 950, (ph + 0.5) % 1), 800 - 270 * Math.sin(((ph + 0.5) % 1) * 3.14), 54] : null }), { Z: 5400, draw: (c) => forest(c, -4600, 4600, 40, 800, 1500, rgb(N([120, 144, 139], [32, 46, 47])), null, 90) }, snowP(cam, N([176, 196, 190], [74, 96, 94]), N([138, 162, 156], [42, 58, 58])),
      { Z: FZ, draw: (c) => farm(c, FX, 0, 1.3, { wall: rgb(N([44, 60, 60], [13, 21, 21])), roof: rgb(N([34, 48, 48], [9, 15, 15])), snow: rgb(N([202, 218, 213], [100, 122, 118])), win }) }],
      atmos: (c) => { win.forEach((w, i) => { const p = at(cam, FZ, FX, 0, 1.3, [FARM.wins[i], FARM.winY]); lampGlow(c, p.x, p.y, 160, 0.8 * w); }); const q = at(cam, FZ, FX, 0, 1.3, FARM.chim); smoke(c, t * 1.8, q.x, q.y, q.s, { a: 0.55, n: 40, col: N([90, 108, 105], [150, 170, 165]) }); fog(c, t * 4, 820, 1080, [130, 154, 148], 0.1, 4); } });
    UI((g) => { const i = Math.min(3, Math.floor(u * 4)), a = smooth(lt, 0, 0.3); label(g, ['APRIL 1', 'APRIL 2', 'APRIL 3', 'APRIL 4'][i], 540, 320, 64, PALE, a, 8); });
  } });
  for (let i = 0; i < 4; i++) cue(cut(23) + i * 0.72, 'tick', { gain: 0.9 });

  // 18 · a hundred years later the farm is gone; only the field and the fog
  add({ id: 'S18', at: cut(24), note: 'the farm dissolves into fog; an empty field; STILL UNSOLVED', draw(lt, d, t, f) {
    const u = lt / d, g0 = smooth(t, L(24) + 0.1, L(24) + 1.5), cam = { x: lerp(-60, 60, u), y: -330, z: lerp(250, 0, eio(u)), focus: 2000, ap: 0, pitch: -40 }, FZ = 3300;
    R(cam, f, { planes: [skyP(cam, [64, 84, 86], [160, 182, 176], { t }), { Z: 5400, draw: (c) => forest(c, -4600, 4600, 40, 800, 1500, '#78918d', null, 90) }, snowP(cam, mix3([160, 182, 176], [112, 130, 116], g0), mix3([118, 142, 137], [46, 60, 50], g0)), { Z: FZ, draw: (c) => { c.globalAlpha = 1 - g0; farm(c, 60, 0, 1.3, { wall: '#2b3c3c', roof: '#1f2d2d', snow: '#b4c9c4' }); c.globalAlpha = 1; } },
      { Z: 1400, draw: (c) => scr(c, () => { c.lineCap = 'round'; for (let i = 0; i < 620; i++) { const Z = 3400 - 2500 * Math.pow(i / 620, 0.75), q = project(cam, Z, (rnd(i) - 0.5) * 1.25 * Z, 0), h = (50 + 110 * rnd(i + 5)) * q.s, w = (12 * Math.sin(t * 1.5 + q.x / 190) + 20 * (rnd(i + 2) - 0.5)) * q.s; c.globalAlpha = g0 * clamp(1.25 - Z / 4200); c.strokeStyle = i % 4 ? '#16211b' : '#5d7264'; c.lineWidth = Math.max(1, 4.5 * q.s); c.beginPath(); c.moveTo(q.x, q.y); c.quadraticCurveTo(q.x + w * 0.3, q.y - h * 0.6, q.x + w, q.y - h); c.stroke(); } c.globalAlpha = 1; }) }],
      atmos: (c) => { const p = at(cam, FZ, 60, 0, 1.3, [0, -300]); for (let i = 0; i < 9; i++) puff(c, [168, 190, 184], p.x - 300 + i * 80 + 30 * Math.sin(t + i), p.y + 60 * Math.sin(i * 2), 190, 0.4 * Math.sin(Math.min(1, g0 * 1.15) * 3.14)); fog(c, t, 780, 1150, [168, 190, 184], 0.16, 7); } });
    UI((g) => { const a = smooth(t, Wd("it's", 24) - 0.05, Wd("it's", 24) + 0.45); label(g, 'STILL UNSOLVED', 540, 470, 84, PALE, a, lerp(22, 8, a)); });
  } });
  cue(L(24) + 0.1, 'whoosh', { gain: 0.8 }); cue(Wd('solved', 24), 'bell', { gain: 1 });

  // 19 · footprints press into the snow on their own, coming toward us
  const PN = 13, pT = (j) => cut(25) + 0.12 * j; // j = 0 is the farthest print
  add({ id: 'S19', at: cut(25), note: 'new prints press into the snow by themselves, toward the camera', draw(lt, d, t, f) {
    const u = lt / d, [hx, hy] = hand(t, 1.4), cam = { x: hx, y: -190 + hy, z: lerp(60, 0, eio(u)), focus: 700, ap: 3, pitch: -300 };
    R(cam, f, { planes: [skyP(cam, [8, 14, 16], [66, 88, 87], { t }), { Z: 3200, draw: (c) => forest(c, -2600, 2600, 26, 1000, 2000, '#16201f', '#3c5250', 99) }, { Z: 2300, draw: (c) => { for (const [x, i] of [[-1150, 1], [-760, 2], [700, 3], [1120, 4]]) pine(c, x, 0, 1700 + 200 * rnd(i), '#080d0d', '#2a3b3a', i + 110); } },
      snowP(cam, [72, 94, 92], [60, 80, 78], { prints: { path: (Z) => 40 * Math.sin(Z / 260), z0: 225, z1: 225 + PN * 80, gap: 80, dir: -1, size: 1.35, show: (i) => eo(seg(t, pT(PN - i), pT(PN - i) + 0.16)) } })],
      atmos: (c) => { for (let j = 0; j <= PN; j++) { const a = t - pT(j); if (a < 0 || a > 0.7) continue; const i = PN - j, Z = 225 + i * 80, p = project(cam, Z, 40 * Math.sin(Z / 260) + (i % 2 ? 17 : -17), 0); for (let q = 0; q < 10; q++) puff(c, [214, 232, 228], p.x + (rnd(q + j) - 0.5) * 90 * p.s * (0.3 + a), p.y - 60 * p.s * a * rnd(q + 4) * (1 - a), 16 * p.s * (0.4 + a), 0.35 * (1 - a / 0.7), 0.6); } fog(c, t, 600, 820, [96, 120, 117], 0.14, 5); snowfall(c, t, { n: 150 }); } });
  } });
  for (let j = 0; j <= PN; j++) if (pT(j) < cut(26)) cue(pT(j), 'crunch', { gain: 0.3 + 0.05 * j, pan: j % 2 ? 0.15 : -0.15 }); cue(cut(25) + 0.2, 'drone', { dur: 2.2 });

  // 20 · up to the attic window; someone steps into the light; the light goes out
  add({ id: 'S20', at: cut(26), note: 'push to the attic window; a shape steps into it on "already"; light out on "attic"', draw(lt, d, t, f) {
    const tA = Wd('already', 26), tO = Le(26) + 0.1, k = smooth(t, cut(26), tO + 0.2), far = seg(t, tO, END), cam = { x: lerp(120, 0, k), y: lerp(-420, -770, k), z: lerp(-500, 420, k) + 40 * far, focus: 1000, ap: 4, pitch: 0, roll: lerp(0.03, 0, k) }, st = smooth(t, tA - 0.25, tA + 0.55), on = t < tO ? 0.95 * flame(t) : Math.max(0, 1 - (t - tO) / 0.09);
    const X = 0, Y = -840;
    R(cam, f, { vignette: 0.75, planes: [skyP(cam, [8, 13, 15], [52, 72, 72], { t }), { Z: 1000, draw: (c) => { c.save(); c.beginPath(); c.moveTo(-900, 600); c.lineTo(-900, -420); c.lineTo(0, -1500); c.lineTo(900, -420); c.lineTo(900, 600); c.closePath(); c.clip(); planks(c, -900, -1500, 900, 600, 84, '#1c2a2a', 'rgba(0,0,0,0.55)', true, 77); c.restore(); c.strokeStyle = '#0a1111'; c.lineWidth = 40; c.beginPath(); c.moveTo(-880, -400); c.lineTo(880, -400); c.moveTo(-560, -420); c.lineTo(-330, -1100); c.moveTo(560, -420); c.lineTo(330, -1100); c.stroke();
        c.fillStyle = '#060b0b'; c.fillRect(X - 172, Y - 212, 344, 424); c.fillStyle = on > 0.01 ? rgb(mix3([9, 14, 14], [255, 208, 142], on)) : '#090e0e'; c.fillRect(X - 146, Y - 186, 292, 372);
        c.save(); c.beginPath(); c.rect(X - 146, Y - 186, 292, 372); c.clip(); const g = c.createRadialGradient(X + 70, Y + 60, 10, X + 70, Y + 60, 300); g.addColorStop(0, `rgba(255,240,206,${0.8 * on})`); g.addColorStop(1, 'rgba(120,60,10,0)'); c.fillStyle = g; c.fillRect(X - 146, Y - 186, 292, 372); if (on > 0.02) { c.save(); c.translate(X + lerp(330, 6, st), Y + 4 + 3 * Math.sin(t * 1.5) + 6 * Math.abs(Math.sin(st * 9.4)) * (1 - st)); c.fillStyle = '#050605'; c.beginPath(); c.moveTo(-34, -6); c.lineTo(34, -6); c.quadraticCurveTo(40, 22, 66, 34); c.quadraticCurveTo(116, 52, 124, 104); c.lineTo(138, 330); c.lineTo(-138, 330); c.lineTo(-124, 104); c.quadraticCurveTo(-116, 52, -66, 34); c.quadraticCurveTo(-40, 22, -34, -6); c.fill();
          c.beginPath(); c.moveTo(-40, 26); c.lineTo(-52, -20); c.lineTo(-14, 10); c.lineTo(14, 10); c.lineTo(52, -20); c.lineTo(40, 26); c.fill(); c.beginPath(); c.ellipse(0, -52, 38, 48, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(0, -80, 84, 13, 0.02, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-44, -80); c.bezierCurveTo(-46, -128, -30, -138, -12, -132); c.quadraticCurveTo(0, -126, 12, -132); c.bezierCurveTo(30, -138, 46, -128, 44, -80); c.fill(); c.restore(); } c.restore();
        c.fillStyle = '#060b0b'; c.fillRect(X - 8, Y - 186, 16, 372); c.fillRect(X - 146, Y - 8, 292, 16); c.fillStyle = '#89a39e'; c.beginPath(); c.roundRect(X - 200, Y + 200, 400, 34, 16); c.fill(); c.beginPath(); c.roundRect(X - 186, Y - 228, 372, 24, 12); c.fill();
        c.strokeStyle = '#89a39e'; c.lineWidth = 92; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-960, -370); c.lineTo(0, -1540); c.lineTo(960, -370); c.stroke(); c.strokeStyle = '#0a1111'; c.lineWidth = 30; c.beginPath(); c.moveTo(-930, -330); c.lineTo(0, -1478); c.lineTo(930, -330); c.stroke(); } }],
      atmos: (c) => { const p = project(cam, 1000, X, Y); puff(c, WARM, p.x, p.y, 700 * p.s, 0.2 * on); snowfall(c, t, { n: 160 }); } });
    const b = smooth(t, END - 0.5, END - 0.04); if (b > 0) UI((g) => { g.fillStyle = `rgba(0,0,0,${b})`; g.fillRect(0, 0, W, H); });
  } });
  cue(Wd('already', 26) - 0.1, 'creak', { gain: 1 }); cue(Le(26) + 0.1, 'cutoff', { gain: 1 }); cue(Le(26) + 0.12, 'impact', { gain: 1 });
  return { shots: S, cues: CUES };
}
