// tt-0029 "How does a company get on the stock market?" (IPO: a company's first sale of shares to the public)
// Main device: THE MONEY TRAIL. Pieces travel one way, coins travel back along a dashed amber trail, so the viewer sees who gets
// paid. The taco truck, "Big Co.", the people, the market board codes and the candle chart are a hypothetical example.
import { ctx, C, FONT, lerp, clamp, seg, E, rr, fillAll, text, chip, penStroke, penCircle, rise } from './core/lib.js';
import { L, Wd, lineWords } from './core/timing.js';
import { buildCandles, makeChart } from './core/chart.js';
import { BOX, BUB, header, stamp } from './core/scene.js';

// ---------------------------------------------------------------- drawing helpers
function disc(x, y, r, color, alpha = 1) { if (alpha <= 0) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
/** quadratic arc point between a and b, lifted by h */
function arcPt(a, b, u, h) { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 - h; const v = 1 - u; return [v * v * a[0] + 2 * v * u * mx + u * u * b[0], v * v * a[1] + 2 * v * u * my + u * u * b[1]]; }
function arcPts(a, b, h, n = 24) { const p = []; for (let i = 0; i <= n; i++) p.push(arcPt(a, b, i / n, h)); return p; }

/** a coin: amber disc with a dark "$" */
function coin(x, y, r = 26, alpha = 1) {
  if (alpha <= 0) return; disc(x, y, r, C.amber, alpha);
  ctx.save(); ctx.globalAlpha *= alpha; ctx.strokeStyle = 'rgba(15,17,19,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r * 0.74, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  text('$', x, y + r * 0.36, { f: FONT.mono(700), size: r * 1.05, color: C.desk, align: 'center', alpha });
}
/** one piece of the business: a small cream tile with an amber edge */
function piece(x, y, s = 1, alpha = 1, rot = 0) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  rr(-26, -20, 52, 40, 6); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.amber; ctx.stroke();
  ctx.fillStyle = C.amber; ctx.fillRect(-26, -20, 52, 9); ctx.restore();
}
/** a simple person: round head + rounded body. hi = amber outline (the viewer) */
function person(x, y, s = 1, { alpha = 1, hi = false, bob = 0 } = {}) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y + bob); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  ctx.fillStyle = hi ? C.amberDim : '#2A3038'; rr(-48, -20, 96, 120, 44); ctx.fill();
  ctx.fillStyle = hi ? C.amberDim : '#3A424C'; ctx.beginPath(); ctx.arc(0, -62, 38, 0, Math.PI * 2); ctx.fill();
  if (hi) { ctx.strokeStyle = C.amber; ctx.lineWidth = 5; rr(-48, -20, 96, 120, 44); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -62, 38, 0, Math.PI * 2); ctx.stroke(); }
  ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(-13, -66, 5, 0, Math.PI * 2); ctx.arc(13, -66, 5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, -52, 12, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
  ctx.restore();
}
/** the taco truck, centred at x, wheels on y (ground). ghost = dashed amber outline drawing on. grid = 0..1 cut lines on the side */
function truck(x, y, s = 1, { alpha = 1, ghost = 0, wheel = 0, grid = 0 } = {}) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  if (ghost > 0) {
    const outline = [[-170, -40], [-170, -250], [90, -250], [90, -190], [150, -190], [180, -120], [180, -40], [-170, -40]];
    ctx.save(); ctx.setLineDash([16, 12]); penStroke(outline, E.pen(seg(ghost, 0, 0.85)), C.amber, 6, 13); ctx.restore();
    if (ghost > 0.75) { ctx.save(); ctx.globalAlpha *= seg(ghost, 0.75, 1); ctx.setLineDash([10, 10]); ctx.strokeStyle = C.amber; ctx.lineWidth = 5;
      [-100, 110].forEach((wx) => { ctx.beginPath(); ctx.arc(wx, -34, 34, 0, Math.PI * 2); ctx.stroke(); }); ctx.restore(); }
    ctx.restore(); return;
  }
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(0, 4, 200, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#D9D2C3'; rr(90, -190, 92, 150, 18); ctx.fill();
  ctx.fillStyle = '#1F2429'; rr(104, -176, 62, 56, 10); ctx.fill();
  ctx.fillStyle = C.ink; rr(-170, -250, 266, 210, 16); ctx.fill();
  ctx.fillStyle = '#1F2429'; rr(-140, -200, 200, 82, 8); ctx.fill();
  ctx.fillStyle = C.amber; ctx.fillRect(-152, -214, 230, 22);
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(-133 + i * 38.4, -192, 19.2, 0, Math.PI); ctx.fill(); }
  rr(-128, -306, 180, 50, 10); ctx.fillStyle = C.amber; ctx.fill();
  ctx.fillStyle = '#B98A33'; ctx.fillRect(-70, -258, 8, 10); ctx.fillRect(-10, -258, 8, 10);
  text('TACOS', -38, -269, { f: FONT.sans(900), size: 36, color: C.desk, align: 'center', spacing: 3 });
  ctx.fillStyle = '#CFC8B8'; rr(-150, -104, 226, 52, 6); ctx.fill();
  if (grid > 0) {
    const gx0 = -170, gy0 = -250, gw = 266, gh = 210;
    for (let c = 1; c < 4; c++) penStroke([[gx0 + gw * c / 4, gy0], [gx0 + gw * c / 4, gy0 + gh]], E.pen(seg(grid, c * 0.12, c * 0.12 + 0.4)), C.amber, 5, 20 + c);
    for (let r = 1; r < 3; r++) penStroke([[gx0, gy0 + gh * r / 3], [gx0 + gw, gy0 + gh * r / 3]], E.pen(seg(grid, 0.3 + r * 0.15, 0.7 + r * 0.15)), C.amber, 5, 30 + r);
  }
  [-100, 110].forEach((wx) => {
    ctx.fillStyle = '#0B0D0F'; ctx.beginPath(); ctx.arc(wx, -34, 36, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C.muted; ctx.beginPath(); ctx.arc(wx, -34, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#0B0D0F'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(wx + Math.cos(wheel) * 14, -34 + Math.sin(wheel) * 14); ctx.lineTo(wx - Math.cos(wheel) * 14, -34 - Math.sin(wheel) * 14); ctx.stroke();
  });
  ctx.restore();
}
/** a plain office building "Big Co." with floors; extra = extra floors rising (fractional) */
function building(x, yBase, w, fh, { floors = 5, extra = 0, label = 'Big Co.', alpha = 1, s = 1 } = {}) {
  if (alpha <= 0) return; ctx.save(); ctx.translate(x, yBase); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  const total = floors + extra, h = total * fh + 40;
  ctx.fillStyle = C.panel; rr(-w / 2, -h, w, h, 14); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.panelEdge; ctx.stroke();
  for (let f = 0; f < Math.ceil(total); f++) {
    const fy = -40 - (f + 1) * fh, newF = f >= floors, a = newF ? clamp(total - f) : 1;
    for (let c = 0; c < 4; c++) { ctx.fillStyle = newF ? `rgba(242,181,68,${0.6 * a})` : 'rgba(236,230,217,0.16)'; rr(-w / 2 + 22 + c * ((w - 44) / 4), fy + fh * 0.18, (w - 44) / 4 - 14, fh * 0.6, 4); ctx.fill(); }
  }
  ctx.fillStyle = '#1F2429'; rr(-30, -40, 60, 40, 4); ctx.fill();
  rr(-w / 2 + 16, -h - 56, w - 32, 50, 10); ctx.fillStyle = C.amber; ctx.fill();
  text(label, 0, -h - 19, { f: FONT.sans(900), size: 34, color: C.desk, align: 'center' });
  ctx.restore();
}
/** shop front for the closing street */
function shop(x, yBase, name, { w = 270, h = 300 } = {}) {
  ctx.save(); ctx.translate(x, yBase);
  ctx.fillStyle = C.panel; rr(-w / 2, -h, w, h, 12); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.panelEdge; ctx.stroke();
  ctx.fillStyle = C.amber; ctx.fillRect(-w / 2 - 8, -h + 50, w + 16, 22);
  for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(-w / 2 - 8 + (w + 16) / 14 + i * (w + 16) / 7, -h + 72, (w + 16) / 14, 0, Math.PI); ctx.fill(); }
  ctx.fillStyle = '#1F2429'; rr(-w / 2 + 24, -h + 110, w * 0.42, 120, 6); ctx.fill(); rr(w * 0.1, -h + 110, w * 0.3, h - 110, 6); ctx.fill();
  text(name, 0, -h + 36, { f: FONT.sans(900), size: 36, color: C.ink, align: 'center' });
  ctx.restore();
}

export function buildShots() {
  const shots = [], cues = [], add = (s) => shots.push(s), cue = (t, type, o = {}) => cues.push({ t, type, ...o });

  // ---------------------------------------------------------------- timing (all on the accepted take)
  const lastWord = (i) => { const w = lineWords(i); return w[w.length - 1].s; };
  const tGet = Wd('get', 0), tMarket = Wd('market', 0);
  const tSecond = Wd('second', 1), tTruck2 = lastWord(1);
  const tTiny = Wd('tiny', 2), tPublic = Wd('public', 2);
  const tFirst3 = Wd('first', 3), tIPO3 = Wd('ipo', 3);
  const tInit = Wd('initial', 4), tPub4 = Wd('public', 4), tOffer = Wd('offering', 4), tMoney4 = Wd('money', 4), tGrow = Wd('grow', 4);
  const tNext = Wd('next', 5), tWho = Wd('who', 5), tMoney5 = Wd('money', 5);
  const tUsually = Wd('usually', 6), tNot = Wd('not', 6), tWhoever = Wd('whoever', 6), tSold = Wd('sold', 6);
  const tIPO7 = Wd('ipo', 7), tFirst7 = Wd('first', 7), tAfter = Wd('after', 7), tPeople = Wd('people', 7), tTrade = Wd('trade', 7), tEach = Wd('each', 7);
  const tRise = Wd('rise', 8), tFall = Wd('fall', 8), tDay = Wd('day', 8);
  const tShop = Wd('shop', 9), tPiece = Wd('piece', 9);

  // ---------------------------------------------------------------- 1. HOOK (line 0): the truck rolls up to the market's door
  const CODES = [['MPLC', '42.10'], ['PBTY', '18.75'], ['RVRS', '7.32'], ['OAKN', '63.08'], ['HLXT', '24.51']];
  add({ id: 'hook', at: 0, noBubble: true, note: 'frame 0: the taco truck already rolling in from the left toward a tall "Stock market" building with a board of made-up codes and a velvet rope at the door; dashed trail on "get onto", big amber "?" on "market"',
    draw(lt, d, t) {
      fillAll(C.desk);
      const roll = E.out3(seg(t, 0, 1.45)), tx = lerp(90, 250, roll);
      ctx.fillStyle = '#14171A'; ctx.fillRect(0, 1180, 1080, 170);
      ctx.fillStyle = C.faint; for (let x = -200 - (tx % 120); x < 1100; x += 120) ctx.fillRect(x, 1262, 60, 8);
      const bx = 590, bw = 360, top = 330, base = 1180;
      ctx.save(); rr(bx, top, bw, base - top, 18); ctx.fillStyle = C.panel; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.panelEdge; ctx.stroke(); ctx.restore();
      ctx.save(); ctx.fillStyle = '#1C2025'; ctx.beginPath(); ctx.moveTo(bx - 14, top + 6); ctx.lineTo(bx + bw / 2, top - 74); ctx.lineTo(bx + bw + 14, top + 6); ctx.closePath(); ctx.fill(); ctx.restore();
      text('STOCK', bx + bw / 2, top + 76, { f: FONT.serif(900), size: 58, align: 'center' });
      text('MARKET', bx + bw / 2, top + 136, { f: FONT.serif(900), size: 58, align: 'center' });
      ctx.save(); rr(bx + 30, top + 172, bw - 60, 330, 12); ctx.fillStyle = '#0B0D0F'; ctx.fill(); ctx.restore();
      CODES.forEach(([c, p], i) => {
        const y = top + 226 + i * 62, jig = Math.floor(t * 3 + i * 1.7) % 4;
        text(c, bx + 54, y, { f: FONT.mono(700), size: 36, color: C.ink });
        text((parseFloat(p) + (jig - 1.5) * 0.01).toFixed(2), bx + bw - 54, y, { f: FONT.mono(600), size: 36, color: C.muted, align: 'right' });
      });
      for (let c = 0; c < 4; c++) { ctx.fillStyle = '#1F2429'; ctx.fillRect(bx + 34 + c * 92, top + 530, 26, base - top - 560); }
      ctx.save(); rr(bx + 120, base - 230, 120, 230, 10); ctx.fillStyle = '#0B0D0F'; ctx.fill(); ctx.restore();
      const ry = base - 10;
      [bx + 86, bx + 274].forEach((px) => { ctx.fillStyle = C.amber; ctx.fillRect(px - 7, ry - 120, 14, 120); disc(px, ry - 126, 14, C.amber); });
      ctx.save(); ctx.strokeStyle = C.amber; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(bx + 92, ry - 110); ctx.quadraticCurveTo(bx + 180, ry - 50, bx + 268, ry - 110); ctx.stroke(); ctx.restore();
      truck(tx, 1220, 0.95, { wheel: tx / 30 });
      const k = seg(t, tGet - 0.2, tGet + 0.5);
      if (k > 0) { ctx.save(); ctx.setLineDash([4, 18]); penStroke(arcPts([tx + 190, 1000], [bx + 120, 1010], 120), E.pen(k), C.amber, 8, 7); ctx.restore(); }
      const q = rise(t, tMarket - 0.25, 0.3);
      if (q.a > 0) text('?', 440, 800 + q.dy, { f: FONT.serif(900, true), size: 230, color: C.amber, align: 'center', alpha: q.a });
    } });
  cue(tGet - 0.1, 'slide', { dur: 0.5, gain: 0.16 }); cue(tMarket - 0.2, 'tock', { gain: 0.26 });

  // ---------------------------------------------------------------- 2. WANTS (line 1): a second truck as a dashed outline
  add({ id: 'wants', at: L(1) - 0.05, note: 'cut; header "The taco truck / Wants a second one"; the truck at left; a dashed amber second truck pen-draws on "second"; "$ ?" chip on "truck"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('THE TACO TRUCK', 'Wants a second one', 1, { maxW: 620 });
      ctx.fillStyle = '#14171A'; ctx.fillRect(0, 1130, 1080, 200);
      text('Truck #1', 290, 1260, { f: FONT.sans(800), size: 46, color: C.muted, align: 'center' });
      truck(290, 1150, 1.05);
      truck(760, 1150, 1.05, { ghost: seg(t, tSecond - 0.15, tSecond + 0.65) });
      const b = rise(t, tSecond - 0.1);
      if (b.a > 0) text('Truck #2', 770, 1260 + b.dy, { f: FONT.sans(800), size: 46, color: C.amber, align: 'center', alpha: b.a });
      const a = rise(t, tTruck2 - 0.1);
      if (a.a > 0) chip('$ ?', 770, 760 + a.dy, { f: FONT.mono(700), size: 64, align: 'center', alpha: a.a });
    } });
  cue(tSecond - 0.1, 'slide', { dur: 0.7, gain: 0.12 });

  // ---------------------------------------------------------------- 3. PIECES (line 2): cut into pieces, sold to the public, coins come back
  const CROWD = [140, 300, 460, 620, 780, 940].map((x, i) => [x, 1165 - (i % 2) * 18]);
  const GRIDC = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) GRIDC.push([c, r]);
  add({ id: 'pieces', at: L(2) - 0.05, note: 'cut; truck top centre, six people below; amber grid cuts the side into 12 pieces on "tiny pieces"; pieces fly to the people on "public" (2 each); coins run back into the truck',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('SHE SELLS', 'Tiny pieces of it', 1, { maxW: 620 });
      const TX = 520, TY = 860, S = 1.25;
      truck(TX, TY, S, { grid: seg(t, tTiny - 0.25, tTiny + 0.45) });
      GRIDC.forEach(([c, r], j) => {
        const cw = 266 / 4 * S, chh = 210 / 3 * S;
        const px = TX + (-170 * S) + cw * (c + 0.5), py = TY + (-250 * S) + chh * (r + 0.5);
        const u = E.inout3(seg(t, tPublic - 0.55 + j * 0.07, tPublic + 0.05 + j * 0.07)); if (u <= 0) return;
        ctx.save(); ctx.globalAlpha = Math.min(1, u * 3); ctx.fillStyle = '#1F2429'; rr(px - cw / 2 + 5, py - chh / 2 + 5, cw - 10, chh - 10, 6); ctx.fill(); ctx.restore();
        const who = CROWD[j % 6], dst = [who[0] + (j < 6 ? -24 : 24), who[1] - 140];
        const p = arcPt([px, py], dst, u, 160);
        piece(p[0], p[1], lerp(1.1, 0.8, u), 1, (1 - u) * 0.4);
      });
      CROWD.forEach(([x, y], i) => person(x, y, 0.95, { bob: Math.sin(t * 3 + i) * 3 }));
      const pa = rise(t, tPublic - 0.1);
      if (pa.a > 0) chip('The public', 540, 1310 + pa.dy, { f: FONT.sans(800), size: 44, align: 'center', alpha: pa.a });
      const ck = seg(t, tPublic + 0.15, tPublic + 0.75);
      if (ck > 0) CROWD.forEach(([x, y], i) => {
        const u = E.inout3(seg(ck, i * 0.06, 0.65 + i * 0.06)); if (u <= 0 || u >= 1) return;
        const p = arcPt([x, y - 60], [TX - 40, TY - 150], u, 90); coin(p[0], p[1], 24);
      });
    } });
  cue(tTiny - 0.1, 'slide', { dur: 0.5, gain: 0.12 }); cue(tPublic - 0.45, 'pop', { gain: 0.24 }); cue(tPublic + 0.35, 'tock', { gain: 0.22 });

  // ---------------------------------------------------------------- 4. IPO (line 3): for a company, the first sale; the stamp
  add({ id: 'ipo', at: L(3) - 0.05, note: 'cut; header "For a company / Its first big sale"; building "Big Co." (invented) with pieces drifting out and coins back to two people; "1st sale to the public" on "first sale"; the one stamp "IPO" on "IPO"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('FOR A COMPANY', 'Its first big sale', 1, { maxW: 620 });
      building(300, 1250, 360, 88, { floors: 7 });
      const rb = rise(t, tFirst3 - 0.12);
      if (rb.a > 0) {
        chip('1st sale', 770, 620 + rb.dy, { f: FONT.serif(900), size: 64, align: 'center', alpha: rb.a });
        text('to the public', 770, 720 + rb.dy, { f: FONT.sans(800), size: 46, color: C.ink, align: 'center', alpha: rb.a });
      }
      if (t > tFirst3 - 0.2) for (let j = 0; j < 4; j++) {
        const u = (((t - tFirst3 + 0.2) + j * 0.45) % 1.8) / 1.8;
        const p = arcPt([470, 1000], [860, 1080], u, 80), c = arcPt([900, 1140], [470, 1110], u, -40);
        piece(p[0], p[1], 0.8, Math.sin(u * Math.PI)); coin(c[0], c[1], 18, Math.sin(u * Math.PI));
      }
      [[860, 1240], [960, 1225]].forEach(([x, y], i) => person(x, y, 0.8, { bob: Math.sin(t * 3 + i) * 3 }));
      stamp('IPO', tIPO3 - 0.08, t, { x: 700, y: 900, size: 120, rot: -0.05 });
    } });
  cue(tFirst3 - 0.1, 'tock', { gain: 0.2 }); cue(tIPO3 - 0.06, 'thud', { gain: 0.3 });

  // ---------------------------------------------------------------- 5. LETTERS (line 4): I / P / O, then the money helps it grow
  const LET = [['I', 'Initial', '= first', tInit], ['P', 'Public', '= anyone can buy', tPub4], ['O', 'Offering', '= up for sale', tOffer]];
  add({ id: 'letters', at: L(4) - 0.05, note: 'cut; I / P / O stacked big, each word + meaning rises on its word; at the bottom the building: coins pour in on "money", two new amber floors rise on "grow"',
    draw(lt, d, t) {
      fillAll(C.desk);
      LET.forEach(([ch, word, mean, tw], i) => {
        const y = 420 + i * 170, a = rise(t, tw - 0.1);
        text(ch, 90, y, { f: FONT.serif(900), size: 150, color: C.amber });
        if (a.a > 0) {
          text(word, 230, y - 50 - a.dy, { f: FONT.serif(900), size: 72, alpha: a.a });
          text(mean, 232, y + 10 - a.dy, { f: FONT.sans(800), size: 46, color: C.muted, alpha: a.a });
        }
      });
      const grow = E.settle(seg(t, tGrow - 0.15, tGrow + 0.6)) * 2;
      building(330, 1300, 300, 56, { floors: 4, extra: grow });
      const ck = seg(t, tMoney4 - 0.15, tMoney4 + 0.7);
      for (let j = 0; j < 5; j++) {
        const u = E.inout3(seg(ck, j * 0.1, 0.6 + j * 0.1)); if (u <= 0 || u >= 1) continue;
        const p = arcPt([820, 1150 - (j % 2) * 40], [400, 1300 - 4 * 56 - 70], u, 120); coin(p[0], p[1], 24);
      }
      const ma = rise(t, tMoney4 - 0.15);
      if (ma.a > 0) text('Money in', 820, 1240 + ma.dy, { f: FONT.sans(800), size: 42, color: C.amber, align: 'center', alpha: ma.a });
      const ga = rise(t, tGrow - 0.1);
      if (ga.a > 0) chip('It grows', 690, 1000 + ga.dy, { f: FONT.sans(800), size: 50, align: 'center', alpha: ga.a });
    } });
  cue(tMoney4 - 0.05, 'tock', { gain: 0.2 }); cue(tGrow - 0.05, 'pop', { gain: 0.22 });

  // ---------------------------------------------------------------- 6. GUESS + ANSWER (lines 5-6): who gets your money a week later?
  const YOU = [540, 1200], CO = [250, 700], OWN = [830, 700];
  add({ id: 'guess', at: L(5) - 0.05, trans: 'wipe', note: 'wipe (the one wipe); "One week later"; you with a coin at the bottom, the company (left) and another owner (right); two dashed trails + "?" on "Who gets"; timer dots in the pause; X on the company trail on "not"; the coin runs to the owner and the piece runs to you on "Whoever sold"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('QUICK GUESS', 'Who gets your money?', 1, { maxW: 620 });
      const wk = rise(t, tNext - 0.12);
      if (wk.a > 0) chip('One week later', 70, 430 + wk.dy, { f: FONT.mono(700), size: 38, alpha: wk.a, bg: C.panelEdge, fg: C.ink });
      building(CO[0], CO[1] + 160, 230, 46, { floors: 5 });
      person(OWN[0], OWN[1] + 60, 1.05, { bob: Math.sin(t * 2.6) * 3 });
      person(YOU[0], YOU[1], 1.1, { hi: true, bob: Math.sin(t * 2.2 + 1) * 3 });
      text('You', YOU[0], YOU[1] + 150, { f: FONT.sans(800), size: 44, color: C.amber, align: 'center' });
      const la = rise(t, tWho - 0.1).a;
      text('The company', CO[0], CO[1] - 190, { f: FONT.sans(800), size: 42, color: C.ink, align: 'center', alpha: la });
      text('Another owner', OWN[0] - 20, OWN[1] - 75, { f: FONT.sans(800), size: 42, color: C.ink, align: 'center', alpha: la });
      const tr = seg(t, tWho - 0.15, tWho + 0.45), notK = seg(t, tNot - 0.1, tNot + 0.35);
      const trailCo = arcPts([YOU[0] - 70, YOU[1] - 100], [CO[0] + 140, CO[1] + 90], 60), trailOw = arcPts([YOU[0] + 70, YOU[1] - 100], [OWN[0] - 70, OWN[1] + 90], 60);
      if (tr > 0) {
        ctx.save(); ctx.setLineDash([4, 18]); ctx.globalAlpha = 1 - 0.6 * notK; penStroke(trailCo, E.pen(tr), C.amber, 8, 11); ctx.restore();
        ctx.save(); ctx.setLineDash([4, 18]); penStroke(trailOw, E.pen(tr), C.amber, 8, 12); ctx.restore();
        const qa = seg(t, tWho + 0.2, tWho + 0.45) * (1 - seg(t, tUsually - 0.25, tUsually));
        text('?', 300, 1010, { f: FONT.serif(900, true), size: 110, color: C.amber, align: 'center', alpha: qa });
        text('?', 790, 1010, { f: FONT.serif(900, true), size: 110, color: C.amber, align: 'center', alpha: qa });
      }
      const dk = seg(t, tMoney5 + 0.5, tUsually - 0.05);
      if (dk > 0 && t < tUsually) for (let i = 0; i < 3; i++) disc(480 + i * 60, 1340 - 330, 14, dk > (i + 0.2) / 3 ? C.amber : C.faint);
      if (notK > 0) {
        const m = trailCo[12];
        penStroke([[m[0] - 50, m[1] - 50], [m[0] + 50, m[1] + 50]], E.pen(seg(notK, 0, 0.5)), C.amber, 10, 3);
        penStroke([[m[0] + 50, m[1] - 50], [m[0] - 50, m[1] + 50]], E.pen(seg(notK, 0.4, 1)), C.amber, 10, 4);
      }
      const ua = rise(t, tUsually - 0.1);
      if (ua.a > 0) { const m = trailCo[12]; chip('Usually not', m[0] - 10, m[1] + 100 + ua.dy, { f: FONT.sans(800), size: 40, align: 'center', alpha: ua.a, bg: C.panelEdge, fg: C.amber }); }
      const cu = E.inout3(seg(t, tWhoever - 0.05, tSold + 0.35)), pu = E.inout3(seg(t, tSold - 0.05, tSold + 0.55));
      const cp = cu <= 0 ? [YOU[0] + 72, YOU[1] - 10] : trailOw[Math.round(cu * (trailOw.length - 1))];
      piece(lerp(OWN[0] + 72, YOU[0] - 76, pu), lerp(OWN[1] + 70, YOU[1] - 10, pu) - Math.sin(pu * Math.PI) * 200, 1.1);
      coin(cp[0], cp[1], 28);
      const wa = rise(t, tWhoever - 0.1);
      if (wa.a > 0) chip('Whoever sold it', OWN[0] - 60, 545 + wa.dy, { f: FONT.sans(800), size: 40, align: 'center', alpha: wa.a });
    } });
  cue(L(5) - 0.05, 'slide', { dur: 0.4, gain: 0.18 }); cue(tWho - 0.05, 'tock', { gain: 0.2 }); cue(tNot - 0.05, 'tock', { gain: 0.26 }); cue(tWhoever, 'slide', { dur: 0.5, gain: 0.14 });

  // ---------------------------------------------------------------- 7. LANES (line 7): the first sale vs. people trading after
  const ROW = [170, 400, 630, 860];
  add({ id: 'lanes', at: L(7) - 0.05, note: 'cut; lane 1 "IPO = the first sale" (company -> people, coins back, "Money to the company"); lane 2 "After that": a piece hops person to person and a coin hops back on "people trade with each other"',
    draw(lt, d, t) {
      fillAll(C.desk);
      const a1 = rise(t, tIPO7 - 0.15);
      text('IPO', 70, 340 - a1.dy, { f: FONT.serif(900), size: 80, color: C.amber, alpha: a1.a });
      text('= the first sale', 250, 334 - a1.dy, { f: FONT.sans(800), size: 50, alpha: rise(t, tFirst7 - 0.1).a });
      ctx.save(); rr(50, 400, 980, 320, 24); ctx.fillStyle = C.panel; ctx.fill(); ctx.restore();
      building(190, 700, 170, 40, { floors: 4, s: 0.95 });
      [520, 690, 860].forEach((x, i) => person(x, 680, 0.75, { bob: Math.sin(t * 3 + i) * 2 }));
      const l1 = seg(t, tFirst7 - 0.2, tFirst7 + 0.8);
      [520, 690, 860].forEach((x, i) => {
        const u = E.inout3(seg(l1, i * 0.12, 0.6 + i * 0.12)); if (u <= 0 || u >= 1) return;
        const p = arcPt([280, 520], [x, 570], u, 70), c = arcPt([x, 620], [280, 580], u, -30); piece(p[0], p[1], 0.75); coin(c[0], c[1], 18);
      });
      text('Money to the company', 650, 470, { f: FONT.sans(800), size: 36, color: C.amber, align: 'center', alpha: seg(l1, 0.5, 1) });
      const a2 = rise(t, tAfter - 0.12);
      if (a2.a > 0) {
        text('After that', 70, 830 - a2.dy, { f: FONT.serif(900), size: 76, alpha: a2.a });
        ctx.save(); ctx.globalAlpha = a2.a; rr(50, 865, 980, 385, 24); ctx.fillStyle = C.panel; ctx.fill(); ctx.restore();
        ROW.forEach((x, i) => person(x, 1160, 0.85, { alpha: a2.a, bob: Math.sin(t * 3 + i) * 2 }));
        const hops = [tPeople - 0.1, tTrade + 0.1, tEach - 0.05];
        let at = 0; hops.forEach((h, i) => { if (t > h) at = i + E.inout3(seg(t, h, h + 0.4)); });
        const hi = Math.min(2, Math.floor(at)), hu = at - hi;
        const px = lerp(ROW[hi], ROW[hi + 1], hu), py = 1010 - Math.sin(hu * Math.PI) * 80;
        piece(px + 42, py, 0.95, a2.a);
        if (hu > 0 && hu < 1) coin(lerp(ROW[hi + 1], ROW[hi], hu) - 30, 1040 + Math.sin(hu * Math.PI) * 40, 22);
        const ta = rise(t, tTrade - 0.1);
        if (ta.a > 0) text('People trade with people', 540, 930 + ta.dy, { f: FONT.sans(800), size: 42, color: C.amber, align: 'center', alpha: ta.a });
        text('Big Co. is not in these trades', 540, 1290, { f: FONT.sans(700), size: 34, color: C.muted, align: 'center', alpha: rise(t, tEach + 0.15).a });
      }
    } });
  cue(tFirst7 - 0.05, 'tock', { gain: 0.2 }); cue(tPeople - 0.05, 'pop', { gain: 0.18 }); cue(tTrade + 0.15, 'pop', { gain: 0.18 }); cue(tEach, 'pop', { gain: 0.18 });

  // ---------------------------------------------------------------- 8. PRICE (line 8): from day one it can rise or fall
  const { candles } = buildCandles({ start: 20, seed: 29, legs: [{ to: 24.2, n: 4, counter: 0 }, { to: 16.6, n: 5, counter: 0.2 }, { to: 21.4, n: 3, counter: 0 }] });
  const ch = makeChart(candles, BOX, { decimals: 0 });
  const VIEW = ch.fit(0, candles.length - 1, 0.2, { right: 7 }); VIEW.i0 -= 1.1;
  add({ id: 'price', at: L(8) - 0.05, note: 'cut; hypothetical candle chart from a dashed "First sale price" line at 20; candles form up then down then partly back; "Rise" chip on "rise", "Fall" chip on "fall"; pen circle "Day 1" on the first candle on "day one"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('FROM DAY ONE', 'Up or down', 1, { maxW: 620 });
      const rv = t < tRise ? 4 * seg(t, L(8) + 0.05, tRise - 0.05) : t < tFall + 0.25 ? 4 + 5 * seg(t, tRise, tFall + 0.25) : 9 + 3 * seg(t, tFall + 0.25, tDay + 0.6);
      ch.draw({ view: VIEW, reveal: Math.max(0.01, rv) });
      const lk = seg(t, L(8) - 0.05, L(8) + 0.5); ch.level(20, lk, { from: -0.5 });
      if (lk > 0.6) chip('First sale price', ch.inner.x + ch.inner.w - 8, ch.Y(20) + 42, { f: FONT.sans(800), size: 34, align: 'right', alpha: seg(lk, 0.6, 1) });
      const ra = rise(t, tRise - 0.1), fa = rise(t, tFall - 0.1);
      if (ra.a > 0) chip('Rise', ch.X(1.5), ch.Y(24.6) + ra.dy, { f: FONT.sans(800), size: 44, bg: C.bull, align: 'center', alpha: ra.a });
      if (fa.a > 0) chip('Fall', ch.X(7.5), ch.Y(15.6) + fa.dy, { f: FONT.sans(800), size: 44, bg: C.bear, align: 'center', alpha: fa.a });
      const dk = seg(t, tDay - 0.15, tDay + 0.45);
      if (dk > 0) { const c0 = candles[0]; penCircle(ch.X(0), ch.Y((c0.h + c0.l) / 2), 50, (ch.Y(c0.l) - ch.Y(c0.h)) / 2 + 44, dk, C.amber, 6, 8);
        text('Day 1', ch.X(0), ch.Y(c0.l) + 104, { f: FONT.sans(800), size: 42, color: C.amber, align: 'center', alpha: seg(dk, 0.4, 1) }); }
    } });
  cue(tRise - 0.05, 'tock', { gain: 0.18 }); cue(tFall - 0.05, 'tock', { gain: 0.18 });

  // ---------------------------------------------------------------- 9. QUESTION (line 9): which shop near you?
  const SHOPS = [[220, 'Bakery'], [540, 'Bike shop'], [860, 'Tacos']];
  add({ id: 'question', at: L(9) - 0.05, trans: 'fade', note: 'fade; a street of three shop fronts (bakery, bike shop, tacos), each with a dashed empty piece and "?"; a pen circle walks shop to shop; "Your pick?" chip on "piece"',
    draw(lt, d, t) {
      fillAll(C.desk);
      header('YOUR TURN', 'Which shop near you?', 1, { maxW: 620 });
      ctx.fillStyle = '#14171A'; ctx.fillRect(0, 1060, 1080, 280);
      SHOPS.forEach(([x, n]) => {
        shop(x, 1060, n);
        ctx.save(); ctx.setLineDash([10, 10]); ctx.strokeStyle = C.amber; ctx.lineWidth = 4; rr(x - 40, 610, 80, 62, 8); ctx.stroke(); ctx.restore();
        text('?', x, 660, { f: FONT.serif(900, true), size: 54, color: C.amber, align: 'center' });
      });
      if (t > tShop - 0.1) {
        const walk = seg(t, tShop - 0.1, tPiece + 0.3) * 2.999, si = Math.floor(walk), sk = walk - si;
        penCircle(SHOPS[si][0], 880, 160, 250, Math.min(1, sk * 1.8), C.amber, 6, 15 + si);
      }
      const pa = rise(t, tPiece - 0.12);
      if (pa.a > 0) chip('Your pick?', 540, 1215 + pa.dy, { f: FONT.serif(900), size: 72, align: 'center', alpha: pa.a });
    } });
  cue(tPiece - 0.08, 'pop', { gain: 0.26 });

  // ---------------------------------------------------------------- presenter: enters after the hook, stays in the corner
  const bubble = [
    { t: L(1) + 0.1, ...BUB, enter: true },
    { t: L(2) + 0.4, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(5) + 0.2, ...BUB, look: 'cam', dur: 0.3 },
    { t: L(8) + 0.2, ...BUB, look: 'chart', side: -1, dur: 0.3 },
    { t: L(9) + 0.1, ...BUB, look: 'cam', dur: 0.3 },
  ];
  return { shots, cues, bubble };
}
