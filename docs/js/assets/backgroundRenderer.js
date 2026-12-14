                                                 
import { HD2D_THEME, rgba } from './palette.js';

const BG_W = 640;
const BG_H = 360;
const backdropCache = new Map                           ();

function drawBrickWall(
  ctx                          ,
  w        ,
  h        ,
  fillA        ,
  fillB        ,
  mortar        ,
) {
  const bw = 28;
  const bh = 14;
  ctx.fillStyle = mortar;
  ctx.fillRect(0, 0, w, h);
  for (let row = 0; row * bh < h; row += 1) {
    const offset = row % 2 === 0 ? 0 : Math.floor(bw / 2);
    for (let col = -1; col * bw < w; col += 1) {
      const bx = col * bw + offset;
      const by = row * bh;
      const hash = (row * 17 + col * 31) & 3;
      ctx.fillStyle = hash === 0 ? fillB : fillA;
      ctx.fillRect(bx + 1, by + 1, bw - 2, bh - 2);
      // Subtle top pixel highlight on brick
      ctx.fillStyle = 'rgba(255,255,255,0.03)';
      ctx.fillRect(bx + 1, by + 1, bw - 2, 1);
    }
  }
}

function drawTabletopSurface(
  ctx                          ,
  topY        ,
  tableCol        ,
  feltCol        ,
  rimCol        ,
) {
  // Rim molding separating dungeon arena from 3D dice tabletop
  ctx.fillStyle = '#0e0705';
  ctx.fillRect(0, topY - 4, BG_W, 8);
  ctx.fillStyle = rimCol;
  ctx.fillRect(0, topY - 2, BG_W, 3);
  ctx.fillStyle = 'rgba(255, 240, 195, 0.28)';
  ctx.fillRect(0, topY - 2, BG_W, 1);

  // Tabletop perspective planks / felt inlay
  const tableGrad = ctx.createLinearGradient(0, topY + 2, 0, BG_H);
  tableGrad.addColorStop(0, feltCol);
  tableGrad.addColorStop(0.55, tableCol);
  tableGrad.addColorStop(1, '#0c0605');
  ctx.fillStyle = tableGrad;
  ctx.fillRect(0, topY + 1, BG_W, BG_H - topY);

  // Subtle brass corner filigree inlays (kept at edges so center dice stay crystal clear)
  ctx.strokeStyle = rgba(rimCol, 0.35);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(12, topY + 8, BG_W - 24, BG_H - topY - 14);
}

function paintAct1Backdrop(ctx                          ) {
  const pal = HD2D_THEME.actBackdrops[1];
  drawBrickWall(ctx, BG_W, 245, '#25140c', '#2e190f', '#170b07');

  const grad = ctx.createRadialGradient(BG_W * 0.5, 110, 20, BG_W * 0.5, 120, 380);
  grad.addColorStop(0, rgba(pal.skyBottom, 0.55));
  grad.addColorStop(0.6, rgba(pal.skyMid, 0.72));
  grad.addColorStop(1, rgba(pal.skyTop, 0.94));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, BG_W, 245);

  // Stone vaulted ribs & timber ceiling beams
  ctx.strokeStyle = rgba(pal.stoneLight, 0.42);
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(45, 245);
  ctx.lineTo(45, 105);
  ctx.quadraticCurveTo(160, 22, 275, 105);
  ctx.lineTo(275, 245);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(365, 245);
  ctx.lineTo(365, 105);
  ctx.quadraticCurveTo(480, 22, 595, 105);
  ctx.lineTo(595, 245);
  ctx.stroke();

  // Foreground timber beams on edges
  ctx.fillStyle = '#241209';
  ctx.fillRect(0, 0, BG_W, 14);
  ctx.fillRect(72, 0, 18, 245);
  ctx.fillRect(BG_W - 90, 0, 18, 245);

  // Distant cellar barrels on far edges
  ctx.fillStyle = '#331b0e';
  ctx.strokeStyle = '#62381c';
  ctx.lineWidth = 2;
  for (const [bx, by, rw, rh] of [
    [32, 205, 36, 48],
    [608, 205, 36, 48],
  ]) {
    ctx.beginPath();
    ctx.ellipse(bx, by, rw * 0.5, rh * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Torch sconces & warm volumetric pools
  for (const tx of [81, BG_W - 81]) {
    const tGlow = ctx.createRadialGradient(tx, 104, 4, tx, 104, 86);
    tGlow.addColorStop(0, 'rgba(253, 224, 71, 0.46)');
    tGlow.addColorStop(0.45, 'rgba(234, 88, 12, 0.16)');
    tGlow.addColorStop(1, 'rgba(234, 88, 12, 0)');
    ctx.fillStyle = tGlow;
    ctx.fillRect(tx - 90, 14, 180, 180);

    ctx.fillStyle = '#fde047';
    ctx.fillRect(tx - 2, 95, 4, 8);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(tx - 3, 100, 6, 4);
  }

  drawTabletopSurface(ctx, 242, pal.tableTop, pal.tableFelt, pal.tableRim);
}

function paintAct2Backdrop(ctx                          ) {
  const pal = HD2D_THEME.actBackdrops[2];
  drawBrickWall(ctx, BG_W, 245, '#1f110f', '#2b1613', '#100807');

  const grad = ctx.createRadialGradient(BG_W * 0.5, 130, 30, BG_W * 0.5, 135, 380);
  grad.addColorStop(0, rgba(pal.skyBottom, 0.52));
  grad.addColorStop(0.6, rgba(pal.skyMid, 0.78));
  grad.addColorStop(1, rgba(pal.skyTop, 0.96));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, BG_W, 245);

  // Recessed forge cogs
  ctx.strokeStyle = rgba('#7c3e26', 0.34);
  ctx.lineWidth = 8;
  ctx.setLineDash([12, 8]);
  for (const cx of [90, BG_W - 90]) {
    ctx.beginPath();
    ctx.arc(cx, 92, 54, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Molten lava ducts framing far edges
  for (const lx of [34, BG_W - 42]) {
    const lGrad = ctx.createLinearGradient(0, 35, 0, 242);
    lGrad.addColorStop(0, '#f97316');
    lGrad.addColorStop(1, '#991b1b');
    ctx.fillStyle = lGrad;
    ctx.fillRect(lx, 35, 8, 206);
    const lGlow = ctx.createRadialGradient(lx + 4, 140, 4, lx + 4, 140, 68);
    lGlow.addColorStop(0, 'rgba(249, 115, 22, 0.34)');
    lGlow.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = lGlow;
    ctx.fillRect(lx - 66, 65, 140, 150);
  }

  // Hanging forge iron chains
  ctx.strokeStyle = 'rgba(148, 92, 56, 0.52)';
  ctx.lineWidth = 3;
  ctx.setLineDash([7, 4]);
  for (const cx of [142, BG_W - 142]) {
    ctx.beginPath();
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, 108);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  drawTabletopSurface(ctx, 242, pal.tableTop, pal.tableFelt, pal.tableRim);
}

function paintAct3Backdrop(ctx                          ) {
  const pal = HD2D_THEME.actBackdrops[3];
  const grad = ctx.createRadialGradient(BG_W * 0.5, 112, 16, BG_W * 0.5, 120, 400);
  grad.addColorStop(0, pal.skyBottom);
  grad.addColorStop(0.55, pal.skyMid);
  grad.addColorStop(1, pal.skyTop);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, BG_W, 245);

  // Subtle starfield pixels
  const starCoords = [
    [130, 45], [190, 82], [250, 38], [390, 42], [448, 76], [512, 54],
    [164, 134], [478, 126], [318, 26], [285, 96], [360, 88],
  ];
  for (let i = 0; i < starCoords.length; i += 1) {
    const [sx, sy] = starCoords[i];
    ctx.fillStyle = i % 2 === 0 ? '#fef08a' : '#c4b5fd';
    ctx.fillRect(sx, sy, 2, 2);
  }

  // Giant celestial astrolabe rings behind center arena
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.22)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(BG_W * 0.5, 135, 106, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(192, 132, 252, 0.25)';
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.arc(BG_W * 0.5, 135, 126, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Twin obsidian spire pillars on far sides
  ctx.fillStyle = '#0c0618';
  ctx.fillRect(28, 0, 32, 245);
  ctx.fillRect(BG_W - 60, 0, 32, 245);
  ctx.fillStyle = rgba('#7c3aed', 0.35);
  ctx.fillRect(58, 0, 2, 245);
  ctx.fillRect(BG_W - 62, 0, 2, 245);

  drawTabletopSurface(ctx, 242, pal.tableTop, pal.tableFelt, pal.tableRim);
}

function paintPhaseOverlay(ctx                          , phase           , isBoss         ) {
  if (phase === 'shop') {
    for (let x = 0; x < BG_W; x += 32) {
      ctx.fillStyle = (x / 32) % 2 === 0 ? 'rgba(127, 29, 29, 0.48)' : 'rgba(217, 119, 6, 0.34)';
      ctx.fillRect(x, 0, 32, 24);
    }
    const warm = ctx.createRadialGradient(BG_W * 0.5, 180, 30, BG_W * 0.5, 180, 340);
    warm.addColorStop(0, 'rgba(245, 158, 11, 0.16)');
    warm.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = warm;
    ctx.fillRect(0, 0, BG_W, BG_H);
  } else if (phase === 'rest') {
    const hearth = ctx.createRadialGradient(BG_W * 0.5, 195, 20, BG_W * 0.5, 195, 290);
    hearth.addColorStop(0, 'rgba(249, 115, 22, 0.25)');
    hearth.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = hearth;
    ctx.fillRect(0, 0, BG_W, BG_H);
  }

  if (isBoss) {
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.32)';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([12, 6]);
    ctx.beginPath();
    ctx.arc(BG_W * 0.5, 118, 92, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Universal HD-2D soft radial edge vignette preserving clean center visibility
  const vig = ctx.createRadialGradient(BG_W * 0.5, BG_H * 0.45, BG_W * 0.28, BG_W * 0.5, BG_H * 0.5, BG_W * 0.62);
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, 'rgba(4, 2, 2, 0.58)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, BG_W, BG_H);
}

export function getCachedBackdropCanvas(
  act           ,
  phase           ,
  isBoss         ,
)                           {
  if (typeof document === 'undefined') return null;
  const key = `${act}|${phase}|${isBoss ? 1 : 0}`;
  const existing = backdropCache.get(key);
  if (existing) return existing;

  const canvas = document.createElement('canvas');
  canvas.width = BG_W;
  canvas.height = BG_H;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    if (act === 1) paintAct1Backdrop(ctx);
    else if (act === 2) paintAct2Backdrop(ctx);
    else paintAct3Backdrop(ctx);
    paintPhaseOverlay(ctx, phase, isBoss);
  }
  backdropCache.set(key, canvas);
  return canvas;
}

                       
            
            
             
             
               
                
                
 

export class AmbientBgController {
          container             ;
          canvas                   ;
          ctx                                 ;
          act            = 1;
          gamePhase            = 'title';
          isBoss = false;
          motes                = [];
          rafId = 0;
          destroyed = false;
          lastNow = typeof performance !== 'undefined' ? performance.now() : 0;

  constructor(container             ) {
    this.container = container;
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'stage-bg-canvas';
    this.canvas.width = BG_W;
    this.canvas.height = BG_H;
    this.ctx = this.canvas.getContext('2d');
    this.container.innerHTML = '';
    this.container.appendChild(this.canvas);
    this.initMotes();
    if (typeof requestAnimationFrame === 'function') {
      this.rafId = requestAnimationFrame(this.loop);
    }
  }

          initMotes() {
    this.motes = [];
    for (let i = 0; i < 30; i += 1) {
      this.motes.push({
        x: ((i * 73) % BG_W),
        y: ((i * 47) % BG_H),
        vx: ((i % 5) - 2) * 3.5,
        vy: -5 - (i % 7) * 2.2,
        size: (i % 3) + 1.5,
        alpha: 0.25 + (i % 4) * 0.14,
        phase: i * 0.7,
      });
    }
  }

         setScene(act           , phase           , isBoss         ) {
    this.act = act;
    this.gamePhase = phase;
    this.isBoss = isBoss;
    this.drawFrame(0.016, typeof performance !== 'undefined' ? performance.now() : 0);
  }

          drawFrame(dt        , now        ) {
    const ctx = this.ctx;
    if (!ctx) return;

    const baseCanvas = getCachedBackdropCanvas(this.act, this.gamePhase, this.isBoss);
    ctx.clearRect(0, 0, BG_W, BG_H);
    if (baseCanvas) {
      ctx.drawImage(baseCanvas, 0, 0);
    }

    const pal = HD2D_THEME.actBackdrops[this.act];
    const t = now * 0.001;

    // Subtle atmospheric torch/hearth light flicker
    const pulseAlpha = 0.05 + Math.sin(t * 2.2) * 0.025;
    ctx.fillStyle = rgba(pal.particleGlow, Math.max(0.01, pulseAlpha));
    ctx.fillRect(0, 0, BG_W, BG_H);

    // Floating crisp HD-2D ambient motes (embers/stardust/motes)
    for (const m of this.motes) {
      m.x += m.vx * dt + Math.sin(t * 1.4 + m.phase) * 3.0 * dt;
      m.y += m.vy * dt;
      if (m.y < -6) m.y = BG_H + 4;
      if (m.x < -6) m.x = BG_W + 4;
      if (m.x > BG_W + 6) m.x = -4;

      const twinkle = 0.55 + 0.45 * Math.sin(t * 3.1 + m.phase);
      ctx.fillStyle = rgba(pal.particleColor, m.alpha * twinkle);
      const px = Math.round(m.x);
      const py = Math.round(m.y);
      const ps = Math.max(1, Math.round(m.size));
      ctx.fillRect(px, py, ps, ps);
    }
  }

          loop = (now        ) => {
    if (this.destroyed) return;
    this.rafId = requestAnimationFrame(this.loop);
    if (typeof document !== 'undefined' && document.hidden) {
      this.lastNow = now;
      return;
    }
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastNow) / 1000));
    this.lastNow = now;
    this.drawFrame(dt, now);
  };

         destroy() {
    this.destroyed = true;
    if (typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this.rafId);
    }
  }
}
