import type { DieFace, RankValue, SuitColor, Tier } from '../engine/types';

export const SUIT_HEX: Record<SuitColor, { main: string; highlight: string; dark: string }> = {
  ruby: { main: '#c72c32', highlight: '#ff8a82', dark: '#5e0e13' },
  sapphire: { main: '#1e63b8', highlight: '#7ac1ff', dark: '#0c2752' },
  emerald: { main: '#1a8b52', highlight: '#6ee7a4', dark: '#0a3d23' },
  topaz: { main: '#d49017', highlight: '#ffe278', dark: '#613c05' },
};

const TIER_FRAME_HEX: Record<Tier | 0, string> = {
  0: '#8b7355',
  1: '#b87642',
  2: '#c5ccd6',
  3: '#e8b946',
  4: '#d9384a',
};

const PIP_LAYOUTS: Record<RankValue, [number, number][]> = {
  1: [[0.5, 0.5]],
  2: [
    [0.29, 0.29],
    [0.71, 0.71],
  ],
  3: [
    [0.27, 0.27],
    [0.5, 0.5],
    [0.73, 0.73],
  ],
  4: [
    [0.3, 0.3],
    [0.7, 0.3],
    [0.3, 0.7],
    [0.7, 0.7],
  ],
  5: [
    [0.28, 0.28],
    [0.72, 0.28],
    [0.5, 0.5],
    [0.28, 0.72],
    [0.72, 0.72],
  ],
  6: [
    [0.31, 0.24],
    [0.69, 0.24],
    [0.31, 0.5],
    [0.69, 0.5],
    [0.31, 0.76],
    [0.69, 0.76],
  ],
};

const dataUrlCache = new Map<string, string>();
const canvasCache = new Map<string, HTMLCanvasElement>();

export function getFaceSignature(face: DieFace, isVirtual = false): string {
  return [
    face.templateId,
    face.isStarter ? 'S' : 'F',
    face.isShieldPips ? 'SH' : 'NM',
    face.tier,
    face.ranks.join(','),
    face.suits.join(','),
    face.effect,
    face.effectValue ?? 0,
    face.resonanceElement ?? '',
    face.badgeText ?? '',
    face.drawback ? 'D' : 'N',
    isVirtual ? 'V' : 'R',
  ].join('|');
}

function drawShieldShape(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x, y - r * 1.06);
  ctx.lineTo(x + r * 0.88, y - r * 0.92);
  ctx.quadraticCurveTo(x + r * 0.98, y + r * 0.25, x, y + r * 1.12);
  ctx.quadraticCurveTo(x - r * 0.98, y + r * 0.25, x - r * 0.88, y - r * 0.92);
  ctx.closePath();
}

function drawShieldPip(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
) {
  const r = radius * 1.16;
  ctx.save();
  // Subtle drop shadow under shield
  drawShieldShape(ctx, x + 1, y + 3, r + 2);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
  ctx.fill();

  // Brushed silver-steel shield body
  drawShieldShape(ctx, x, y, r);
  ctx.save();
  ctx.clip();
  const bodyGrad = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
  bodyGrad.addColorStop(0, '#ffffff');
  bodyGrad.addColorStop(0.28, '#e2e8f0');
  bodyGrad.addColorStop(0.62, '#94a3b8');
  bodyGrad.addColorStop(1, '#475569');
  ctx.fillStyle = bodyGrad;
  ctx.fillRect(x - r - 2, y - r * 1.2, r * 2 + 4, r * 2.5);

  // Subtle right-half steel shade for 3D heater shield ridge
  ctx.fillStyle = 'rgba(30, 41, 59, 0.18)';
  ctx.fillRect(x, y - r * 1.2, r + 2, r * 2.5);
  ctx.restore();

  // Outer silver rim & inner bright steel bevel
  drawShieldShape(ctx, x, y, r);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = Math.max(2, r * 0.14);
  ctx.stroke();

  drawShieldShape(ctx, x, y, r * 0.78);
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.85)';
  ctx.lineWidth = Math.max(1.2, r * 0.08);
  ctx.stroke();

  // Central vertical heater crest & top specular rivets
  ctx.beginPath();
  ctx.moveTo(x, y - r * 0.65);
  ctx.lineTo(x, y + r * 0.75);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.lineWidth = Math.max(1.3, r * 0.09);
  ctx.lineCap = 'round';
  ctx.stroke();

  const rivetR = Math.max(1.2, r * 0.09);
  ctx.fillStyle = '#f8fafc';
  for (const rx of [x - r * 0.48, x + r * 0.48]) {
    ctx.beginPath();
    ctx.arc(rx, y - r * 0.56, rivetR, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawGemPip(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  suit: SuitColor,
  isDualSplit = false,
  secondSuit?: SuitColor,
) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius + 3, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(20, 12, 8, 0.42)';
  ctx.fill();

  const drawHalf = (c: SuitColor, clipStart: number, clipEnd: number) => {
    const pal = SUIT_HEX[c];
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, radius, clipStart, clipEnd);
    ctx.closePath();
    ctx.clip();

    const grad = ctx.createRadialGradient(x - radius * 0.3, y - radius * 0.3, 1, x, y, radius);
    grad.addColorStop(0, pal.highlight);
    grad.addColorStop(0.5, pal.main);
    grad.addColorStop(1, pal.dark);
    ctx.fillStyle = grad;
    ctx.fillRect(x - radius - 2, y - radius - 2, radius * 2 + 4, radius * 2 + 4);
    ctx.restore();
  };

  if (isDualSplit && secondSuit) {
    drawHalf(suit, Math.PI * 0.75, Math.PI * 1.75);
    drawHalf(secondSuit, -Math.PI * 0.25, Math.PI * 0.75);
    ctx.strokeStyle = '#f5d27a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - radius * 0.7, y + radius * 0.7);
    ctx.lineTo(x + radius * 0.7, y - radius * 0.7);
    ctx.stroke();
  } else {
    drawHalf(suit, 0, Math.PI * 2);
  }

  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(240, 214, 150, 0.75)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(x - radius * 0.32, y - radius * 0.32, radius * 0.22, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.fill();
  ctx.restore();
}

function drawSuitCornerGems(ctx: CanvasRenderingContext2D, suits: SuitColor[], size: number) {
  if (suits.length === 4) {
    const colors: SuitColor[] = ['ruby', 'sapphire', 'emerald', 'topaz'];
    const pad = 12;
    const mid = size / 2;
    const segs: [number, number, number, number, SuitColor][] = [
      [pad, pad, mid, pad, colors[0]],
      [mid, pad, size - pad, pad, colors[1]],
      [size - pad, size - pad, mid, size - pad, colors[2]],
      [mid, size - pad, pad, size - pad, colors[3]],
    ];
    ctx.lineWidth = 6;
    for (const [x1, y1, x2, y2, c] of segs) {
      ctx.strokeStyle = SUIT_HEX[c].main;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
  } else if (suits.length === 2) {
    drawGemPip(ctx, 38, 38, 14, suits[0]);
    drawGemPip(ctx, size - 38, 38, 14, suits[1]);
  }
}

export function drawFaceCanvas(face: DieFace, isVirtual = false, size = 256): HTMLCanvasElement {
  const sig = `${getFaceSignature(face, isVirtual)}@${size}`;
  const cached = canvasCache.get(sig);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const scale = size / 256;
  ctx.scale(scale, scale);

  const S = 256;

  // Noble clean tier backgrounds
  if (isVirtual) {
    const grad = ctx.createRadialGradient(128, 128, 20, 128, 128, 175);
    grad.addColorStop(0, '#d8f3ff');
    grad.addColorStop(1, '#6098c8');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, S, S);
  } else if (face.isStarter || face.tier === 0) {
    const grad = ctx.createRadialGradient(115, 110, 20, 128, 128, 180);
    grad.addColorStop(0, '#fcf5e6');
    grad.addColorStop(0.7, '#efe1c1');
    grad.addColorStop(1, '#d8c39b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, S, S);
  } else if (face.tier === 1) {
    // Common: Satin Parchment Bronze
    const grad = ctx.createRadialGradient(120, 112, 18, 128, 128, 178);
    grad.addColorStop(0, '#f8efe0');
    grad.addColorStop(0.75, '#e8d7b8');
    grad.addColorStop(1, '#cfb388');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, S, S);
  } else if (face.tier === 2) {
    // Rare: Porcelain Silver-Ice
    const grad = ctx.createRadialGradient(120, 112, 18, 128, 128, 180);
    grad.addColorStop(0, '#f4f8fd');
    grad.addColorStop(0.7, '#dce7f5');
    grad.addColorStop(1, '#b5c8df');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, S, S);
  } else if (face.tier === 3) {
    // Epic: Royal Velvet Amethyst
    const grad = ctx.createRadialGradient(128, 120, 14, 128, 128, 180);
    grad.addColorStop(0, '#462875');
    grad.addColorStop(0.68, '#281548');
    grad.addColorStop(1, '#140924');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, S, S);
  } else {
    // Legendary: Imperial Obsidian & Warm Gold Aura
    const grad = ctx.createRadialGradient(128, 124, 14, 128, 128, 180);
    grad.addColorStop(0, '#3a2815');
    grad.addColorStop(0.55, '#1d140c');
    grad.addColorStop(1, '#090604');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, S, S);

    const aura = ctx.createRadialGradient(128, 120, 10, 128, 120, 108);
    aura.addColorStop(0, 'rgba(253, 224, 71, 0.28)');
    aura.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, S, S);
  }

  // Dual suit clean split wash
  if (face.suits.length === 2 && !face.isShieldPips) {
    ctx.save();
    ctx.globalAlpha = face.tier >= 3 ? 0.30 : 0.20;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(S, 0);
    ctx.lineTo(0, S);
    ctx.closePath();
    ctx.fillStyle = SUIT_HEX[face.suits[0]].main;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(S, S);
    ctx.lineTo(S, 0);
    ctx.lineTo(0, S);
    ctx.closePath();
    ctx.fillStyle = SUIT_HEX[face.suits[1]].main;
    ctx.fill();
    ctx.restore();
  }

  // Crisp Tier-specific Border Framing
  const frameColor = TIER_FRAME_HEX[face.tier];
  if (face.isStarter || face.tier === 0) {
    ctx.strokeStyle = frameColor;
    ctx.lineWidth = 7;
    ctx.strokeRect(12, 12, S - 24, S - 24);
  } else if (face.tier === 1) {
    ctx.strokeStyle = '#a86e3b';
    ctx.lineWidth = 9;
    ctx.strokeRect(12, 12, S - 24, S - 24);
    ctx.strokeStyle = 'rgba(255, 245, 220, 0.6)';
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, S - 40, S - 40);
  } else if (face.tier === 2) {
    ctx.strokeStyle = '#4f6d9a';
    ctx.lineWidth = 10;
    ctx.strokeRect(12, 12, S - 24, S - 24);
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(21, 21, S - 42, S - 42);
    // Crisp platinum L-corners
    ctx.strokeStyle = '#60a5fa';
    ctx.lineWidth = 3.5;
    for (const [cx, cy, dx, dy] of [
      [26, 26, 16, 16],
      [230, 26, -16, 16],
      [26, 230, 16, -16],
      [230, 230, -16, -16],
    ]) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + dy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + dx, cy);
      ctx.stroke();
    }
  } else if (face.tier === 3) {
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 11;
    ctx.strokeRect(11, 11, S - 22, S - 22);
    ctx.strokeStyle = '#f5d27a';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(21, 21, S - 42, S - 42);
    for (const [cx, cy] of [
      [26, 26],
      [230, 26],
      [26, 230],
      [230, 230],
    ]) {
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 7);
      ctx.lineTo(cx + 7, cy);
      ctx.lineTo(cx, cy + 7);
      ctx.lineTo(cx - 7, cy);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    // T4 Legendary: triple gold crown border
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 12;
    ctx.strokeRect(11, 11, S - 22, S - 22);
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 3;
    ctx.strokeRect(21, 21, S - 42, S - 42);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(27, 27, S - 54, S - 54);
    for (const [cx, cy] of [
      [28, 28],
      [228, 28],
      [28, 228],
      [228, 228],
    ]) {
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 8);
      ctx.lineTo(cx + 8, cy);
      ctx.lineTo(cx, cy + 8);
      ctx.lineTo(cx - 8, cy);
      ctx.closePath();
      ctx.fill();
    }
  }

  if (face.suits.length >= 2 && !face.isShieldPips) {
    drawSuitCornerGems(ctx, face.suits, S);
  }

  const primarySuit: SuitColor = face.suits[0] ?? 'ruby';
  const secondSuit: SuitColor | undefined = face.suits.length === 2 ? face.suits[1] : undefined;

  if (face.rankKind === 'single') {
    const rank = face.ranks[0];
    const coords = PIP_LAYOUTS[rank];
    const hasBanner = Boolean(face.badgeText) || face.effect !== 'none';
    const pipRadius = face.isShieldPips
      ? rank === 1
        ? 31
        : rank <= 3
          ? 23
          : 19
      : rank === 1
        ? 29
        : rank <= 3
          ? 21
          : 18;
    const yShift = hasBanner ? -22 : 0;

    // Effect visual halos behind pips for instant recognition at a glance
    if (face.effect === 'aoe' || face.effect === 'abyss_aoe') {
      ctx.save();
      ctx.beginPath();
      ctx.arc(128, 122 + yShift, 68, 0, Math.PI * 2);
      ctx.strokeStyle = face.effect === 'abyss_aoe' ? '#f43f5e' : '#f97316';
      ctx.lineWidth = 4.5;
      ctx.setLineDash([10, 6]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    } else if (face.effect === 'mult_damage') {
      ctx.save();
      ctx.beginPath();
      ctx.arc(128, 122 + yShift, 64, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(239, 68, 68, 0.14)';
      ctx.fill();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.restore();
    } else if (face.effect === 'shield_thorns') {
      ctx.save();
      ctx.beginPath();
      ctx.arc(128, 122 + yShift, 66, 0, Math.PI * 2);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 3.5;
      ctx.setLineDash([6, 6]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    for (const [nx, ny] of coords) {
      if (face.isShieldPips) {
        drawShieldPip(ctx, nx * S, ny * S + yShift, pipRadius);
      } else {
        drawGemPip(ctx, nx * S, ny * S + yShift, pipRadius, primarySuit, face.suits.length === 2, secondSuit);
      }
    }

    if (face.suits.length === 4) {
      ctx.beginPath();
      ctx.arc(128, 128 + yShift, 54, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffd666';
      ctx.lineWidth = 3.5;
      ctx.setLineDash([8, 6]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  } else {
    ctx.save();
    if (face.isShieldPips) {
      drawShieldShape(ctx, 128, 110, 66);
      const crestGrad = ctx.createLinearGradient(68, 48, 188, 174);
      crestGrad.addColorStop(0, '#ffffff');
      crestGrad.addColorStop(0.45, '#cbd5e1');
      crestGrad.addColorStop(1, '#475569');
      ctx.fillStyle = crestGrad;
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = '#1e293b';
      ctx.stroke();
    } else {
      const suitPal = SUIT_HEX[primarySuit];
      ctx.beginPath();
      ctx.arc(128, 112, 64, 0, Math.PI * 2);
      const crestGrad = ctx.createRadialGradient(115, 96, 8, 128, 112, 64);
      if (face.suits.length === 4) {
        crestGrad.addColorStop(0, '#fff3bf');
        crestGrad.addColorStop(0.5, '#d49017');
        crestGrad.addColorStop(1, '#4f2264');
      } else {
        crestGrad.addColorStop(0, suitPal.highlight);
        crestGrad.addColorStop(0.55, suitPal.main);
        crestGrad.addColorStop(1, suitPal.dark);
      }
      ctx.fillStyle = crestGrad;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = face.tier >= 3 ? '#fef08a' : '#f3d280';
      ctx.stroke();
    }

    ctx.fillStyle = face.isShieldPips ? '#0f172a' : '#fff9eb';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = face.isShieldPips ? 'rgba(255,255,255,0.75)' : 'rgba(0,0,0,0.8)';
    ctx.shadowBlur = 5;

    if (face.rankKind === 'dual') {
      ctx.font = '900 48px Georgia, serif';
      ctx.fillText(`${face.ranks[0]}/${face.ranks[1]}`, 128, 113);
    } else if (face.rankKind === 'odd') {
      ctx.font = '900 36px Georgia, serif';
      ctx.fillText('1·3·5', 128, 104);
      ctx.font = '800 18px sans-serif';
      ctx.fillText('ODD', 128, 136);
    } else if (face.rankKind === 'even') {
      ctx.font = '900 36px Georgia, serif';
      ctx.fillText('2·4·6', 128, 104);
      ctx.font = '800 18px sans-serif';
      ctx.fillText('EVEN', 128, 136);
    } else {
      ctx.font = '900 42px Georgia, serif';
      ctx.fillText('★1-6', 128, 114);
    }
    ctx.restore();
  }

  if (face.badgeText) {
    ctx.save();
    ctx.fillStyle = face.tier >= 3 ? 'rgba(14, 8, 22, 0.95)' : 'rgba(18, 14, 12, 0.92)';
    ctx.strokeStyle = face.tier === 4 ? '#fde047' : face.tier === 3 ? '#d8b4fe' : frameColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(28, 186, 200, 48, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = face.tier >= 3 ? '#fef08a' : '#ffffff';
    ctx.font = '900 26px Georgia, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.85)';
    ctx.strokeText(face.badgeText, 128, 211);
    ctx.fillText(face.badgeText, 128, 211);
    ctx.restore();
  }

  canvasCache.set(sig, canvas);
  return canvas;
}

export function renderFaceToDataUrl(face: DieFace, isVirtual = false): string {
  const sig = getFaceSignature(face, isVirtual);
  const existing = dataUrlCache.get(sig);
  if (existing) return existing;
  const canvas = drawFaceCanvas(face, isVirtual, 160);
  const url = canvas.toDataURL();
  dataUrlCache.set(sig, url);
  return url;
}
