                                                                           
import { HD2D_THEME } from '../assets/palette.js';
import { PixelBuffer } from '../assets/pixelEngine.js';

export const SUIT_HEX                                                                       = {
  ruby: { main: '#c72c32', highlight: '#ff8a82', dark: '#5e0e13' },
  sapphire: { main: '#1e63b8', highlight: '#7ac1ff', dark: '#0c2752' },
  emerald: { main: '#1a8b52', highlight: '#6ee7a4', dark: '#0a3d23' },
  topaz: { main: '#d49017', highlight: '#ffe278', dark: '#613c05' },
};

const PIP_LAYOUTS                                        = {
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

const dataUrlCache = new Map                ();
const canvasCache = new Map                           ();

export function getFaceSignature(face         , isVirtual = false)         {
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

function drawPixelShieldPip(b             , cx        , cy        , size        ) {
  const r = Math.max(2.5, size);
  const x0 = Math.round(cx - r);
  const y0 = Math.round(cy - r);
  const w = Math.round(r * 2);
  const midH = Math.max(2, Math.round(r * 1.1));

  // Dark steel outline perimeter + drop shadow
  b.rect(x0, y0, w + 1, midH + 1, '#1e293b');
  b.tri(x0, y0 + midH, x0 + w, y0 + midH, cx, cy + r + 0.6, '#1e293b');

  // Silver-steel beveled body
  b.rect(x0 + 1, y0 + 1, w - 1, midH - 1, '#cbd5e1');
  b.tri(x0 + 1, y0 + midH, x0 + w - 1, y0 + midH, cx, cy + r - 0.5, '#94a3b8');

  // Left bright brushed steel reflection + top specular edge
  b.rect(x0 + 1, y0 + 1, Math.max(1, Math.floor((w - 1) / 2)), midH - 1, '#f1f5f9');
  b.line(x0 + 1, y0 + 1, x0 + w - 1, y0 + 1, '#ffffff');
  // Vertical central ridge & top steel rivets
  b.line(Math.round(cx), y0 + 2, Math.round(cx), Math.round(cy + r - 1.5), '#ffffff');
  if (w >= 6) {
    b.px(x0 + 2, y0 + 2, '#f8fafc');
    b.px(x0 + w - 2, y0 + 2, '#475569');
  }
}

function drawPixelGemPip(
  b             ,
  cx        ,
  cy        ,
  radius        ,
  suit           ,
  isDualSplit = false,
  secondSuit            ,
) {
  const pal1 = HD2D_THEME.suits[suit];
  const pal2 = secondSuit ? HD2D_THEME.suits[secondSuit] : pal1;
  const r = Math.max(2, radius);
  const minX = Math.round(cx - r);
  const maxX = Math.round(cx + r);
  const minY = Math.round(cy - r);
  const maxY = Math.round(cy + r);

  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > r + 0.45) continue;
      if (dist > r - 0.55) {
        b.px(x, y, HD2D_THEME.outline);
        continue;
      }
      const pal = isDualSplit && secondSuit && dx + dy > 0 ? pal2 : pal1;
      let col = pal.mid;
      if (dx + dy < -r * 0.45) col = pal.highlight;
      else if (dx + dy < 0) col = pal.light;
      else if (dx + dy > r * 0.42) col = pal.dark;
      b.px(x, y, col);
    }
  }
  if (isDualSplit && secondSuit) {
    b.line(cx - r * 0.65, cy + r * 0.65, cx + r * 0.65, cy - r * 0.65, '#f5d27a');
  }
  b.px(Math.round(cx - r * 0.35), Math.round(cy - r * 0.35), '#ffffff');
}

function drawPixelFunctionalEmblem(b             , face         , cy        ) {
  // Subtle behind-pips 16-bit emblem or halo for rapid glance recognition
  if (face.templateId === 'sharp_edge' || face.templateId === 'arcane_ember') {
    const isEmber = face.templateId === 'arcane_ember';
    const col = isEmber ? '#f97316' : '#facc15';
    const hi = isEmber ? '#fef08a' : '#ffffff';
    b.line(8, cy - 8, 12, cy - 4, col);
    b.line(23, cy - 8, 19, cy - 4, col);
    b.px(8, cy - 8, hi);
    b.px(23, cy - 8, hi);
  } else if (face.templateId === 'greed_coin') {
    b.disc(16, cy, 7, '#b45309');
    b.disc(16, cy, 5.5, '#facc15');
    b.rect(15, cy - 3, 2, 6, '#fef08a');
  } else if (face.templateId === 'armor_crack') {
    b.rect(10, cy - 6, 12, 10, '#7e22ce');
    b.line(16, cy - 6, 13, cy + 4, '#fef08a');
  } else if (face.templateId === 'life_leech') {
    b.disc(13, cy - 2, 3.2, '#e11d48');
    b.disc(19, cy - 2, 3.2, '#e11d48');
    b.tri(10, cy - 1, 22, cy - 1, 16, cy + 6, '#e11d48');
    b.px(12, cy - 3, '#fecdd3');
  } else if (face.templateId === 'swift_reroll') {
    b.rect(7, cy - 7, 18, 14, '#0c4a6e');
    b.line(10, cy - 4, 21, cy - 4, '#38bdf8');
    b.line(21, cy - 4, 18, cy - 7, '#e0f2fe');
    b.line(10, cy + 4, 21, cy + 4, '#38bdf8');
    b.line(10, cy + 4, 13, cy + 7, '#e0f2fe');
  } else if (face.templateId === 'echo_spark_face') {
    b.line(13, cy - 7, 9, cy, '#fde047');
    b.line(9, cy, 13, cy, '#ffffff');
    b.line(13, cy, 9, cy + 6, '#f59e0b');
    b.line(22, cy - 7, 18, cy, '#fde047');
    b.line(18, cy, 22, cy, '#ffffff');
    b.line(22, cy, 18, cy + 6, '#f59e0b');
  } else if (face.effect === 'aoe' || face.effect === 'abyss_aoe') {
    const col = face.effect === 'abyss_aoe' ? '#f43f5e' : '#fb923c';
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2;
      const rx = Math.round(16 + Math.cos(a) * 9);
      const ry = Math.round(cy + Math.sin(a) * 9);
      b.px(rx, ry, col);
      if (i % 3 === 0) {
        b.px(Math.round(16 + Math.cos(a) * 11), Math.round(cy + Math.sin(a) * 11), '#fef08a');
      }
    }
  } else if (face.effect === 'mult_damage') {
    b.rectOutline(7, cy - 8, 18, 16, '#ef4444');
    b.px(7, cy - 9, '#fef08a');
    b.px(24, cy - 9, '#fef08a');
  } else if (face.effect === 'shield_thorns') {
    for (const [tx, ty] of [
      [7, cy - 5],
      [24, cy - 5],
      [7, cy + 3],
      [24, cy + 3],
    ]) {
      b.line(tx, ty, 16, cy, '#f43f5e');
    }
  } else if (face.effect === 'element_resonance' && face.resonanceElement) {
    const elCol = HD2D_THEME.elements[face.resonanceElement]?.secondary ?? '#fde047';
    for (let i = 0; i < 16; i += 1) {
      const a = (i / 16) * Math.PI * 2;
      b.px(Math.round(16 + Math.cos(a) * 9.5), Math.round(cy + Math.sin(a) * 9.5), elCol);
    }
  }
}

export function drawFaceCanvas(face         , isVirtual = false, size = 256)                    {
  const sig = `${getFaceSignature(face, isVirtual)}@${size}`;
  const cached = canvasCache.get(sig);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d') ;
  ctx.imageSmoothingEnabled = false;
  const scale = size / 256;
  ctx.scale(scale, scale);

  // Compose onto a crisp 32x32 16-bit pixel grid, then paint at 8x (256x256)
  const b = new PixelBuffer(32, 32);
  const tPal = HD2D_THEME.tiers[face.tier];

  // 1. Dithered Material Background
  if (isVirtual) {
    b.ditherRect(0, 0, 32, 32, '#99d5f5', '#6aaad9', 4);
    b.rect(4, 4, 24, 24, '#bfe7fc');
  } else {
    b.ditherRect(0, 0, 32, 32, tPal.baseA, tPal.baseB, 4);
  }

  // 2. Dual-Suit Diagonal Split Wash (preserved for clear dual-suit readability)
  if (face.suits.length === 2 && !face.isShieldPips) {
    const c1 = HD2D_THEME.suits[face.suits[0]].highlight;
    const c2 = HD2D_THEME.suits[face.suits[1]].highlight;
    for (let y = 3; y < 29; y += 1) {
      for (let x = 3; x < 29; x += 1) {
        if ((x + y) % 2 === 0) {
          b.px(x, y, x + y < 31 ? c1 : c2);
        }
      }
    }
    b.line(3, 28, 28, 3, '#f3cb65');
  }

  // 3. Crisp 16-Bit Tier Border & Corner Embellishments
  b.rectOutline(0, 0, 32, 32, tPal.frameOuter);
  b.rectOutline(1, 1, 30, 30, isVirtual ? '#38bdf8' : tPal.frameInner);
  if (face.tier >= 2) {
    b.rectOutline(2, 2, 28, 28, tPal.frameOuter);
  }
  // Corner accents (platinum L-brackets / amethyst gems / obsidian crowns)
  if (face.tier >= 1) {
    for (const [cx, cy] of [
      [2, 2],
      [28, 2],
      [2, 28],
      [28, 28],
    ]) {
      b.rect(cx, cy, 2, 2, tPal.corner);
    }
  }
  if (face.tier === 4) {
    b.px(15, 2, '#fef08a');
    b.px(16, 2, '#fef08a');
    b.px(2, 15, '#fef08a');
    b.px(29, 15, '#fef08a');
  }

  // 4. Prismatic Edge Strips or Dual Suit Corner Gems
  if (face.suits.length === 4 && !face.isShieldPips) {
    b.rect(4, 2, 12, 1, HD2D_THEME.suits.ruby.light);
    b.rect(16, 2, 12, 1, HD2D_THEME.suits.sapphire.light);
    b.rect(4, 29, 12, 1, HD2D_THEME.suits.emerald.light);
    b.rect(16, 29, 12, 1, HD2D_THEME.suits.topaz.light);
  } else if (face.suits.length === 2 && !face.isShieldPips) {
    drawPixelGemPip(b, 5, 5, 2, face.suits[0]);
    drawPixelGemPip(b, 26, 5, 2, face.suits[1]);
  }

  // 5. Drawback Crimson Corner Pip
  if (face.drawback) {
    b.rect(26, 26, 3, 3, '#ef4444');
    b.px(27, 27, '#fef08a');
  }

  const primarySuit            = face.suits[0] ?? 'ruby';
  const secondSuit                        = face.suits.length === 2 ? face.suits[1] : undefined;
  const hasBanner = Boolean(face.badgeText) || face.effect !== 'none';
  const shiftPy = hasBanner ? -2.5 : 0;

  // 6. Central Pips or Multi-Rank Crest
  if (face.rankKind === 'single') {
    const rank = face.ranks[0];
    const coords = PIP_LAYOUTS[rank];
    const pipR = face.isShieldPips
      ? rank === 1
        ? 4.2
        : rank <= 3
          ? 3.1
          : 2.6
      : rank === 1
        ? 4.0
        : rank <= 3
          ? 2.8
          : 2.3;

    if (!face.isStarter && face.effect !== 'none') {
      drawPixelFunctionalEmblem(b, face, Math.round(15 + shiftPy));
    }

    for (const [nx, ny] of coords) {
      const px = nx * 24 + 4;
      const py = ny * (hasBanner ? 21 : 24) + (hasBanner ? 3 : 4);
      if (face.isShieldPips) {
        drawPixelShieldPip(b, px, py, pipR);
      } else {
        drawPixelGemPip(b, px, py, pipR, primarySuit, face.suits.length === 2, secondSuit);
      }
    }
  } else {
    // Non-single rank functional face (Dual, Odd, Even, Wild): HD-2D Pixel Shield/Gem Medallion + Crisp Rank Label
    if (face.isShieldPips) {
      drawPixelShieldPip(b, 16, 13.5, 8.2);
    } else if (face.suits.length === 4) {
      b.disc(16, 13, 8.2, '#4c1d95');
      b.disc(16, 13, 6.8, '#d97706');
      b.px(11, 9, '#ef4444');
      b.px(21, 9, '#38bdf8');
      b.px(11, 17, '#4ade80');
      b.px(21, 17, '#fef08a');
    } else {
      drawPixelGemPip(b, 16, 13.5, 8.2, primarySuit, face.suits.length === 2, secondSuit);
    }
  }

  // Paint crisp 32x32 pixel grid -> 256x256
  b.paintToContext(ctx, 8);

  // 7. Crisp Stepped Pixel-Framed Typography for Dual/Odd/Even/Wild + Stat Badges
  if (face.rankKind !== 'single') {
    ctx.save();
    ctx.fillStyle = face.isShieldPips ? '#0f172a' : '#fffdf5';
    ctx.strokeStyle = face.isShieldPips ? 'rgba(255,255,255,0.85)' : 'rgba(12,6,4,0.92)';
    ctx.lineWidth = 6;
    ctx.lineJoin = 'round';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (face.rankKind === 'dual') {
      ctx.font = '900 46px monospace';
      const txt = `${face.ranks[0]}/${face.ranks[1]}`;
      ctx.strokeText(txt, 128, 110);
      ctx.fillText(txt, 128, 110);
    } else if (face.rankKind === 'odd') {
      ctx.font = '900 34px monospace';
      ctx.strokeText('1·3·5', 128, 102);
      ctx.fillText('1·3·5', 128, 102);
      ctx.font = '900 18px sans-serif';
      ctx.fillText('ODD', 128, 132);
    } else if (face.rankKind === 'even') {
      ctx.font = '900 34px monospace';
      ctx.strokeText('2·4·6', 128, 102);
      ctx.fillText('2·4·6', 128, 102);
      ctx.font = '900 18px sans-serif';
      ctx.fillText('EVEN', 128, 132);
    } else {
      ctx.font = '900 40px monospace';
      ctx.strokeText('★1-6', 128, 112);
      ctx.fillText('★1-6', 128, 112);
    }
    ctx.restore();
  }

  if (face.badgeText) {
    ctx.save();
    // Stepped 16-bit Pixel Plaque at bottom
    ctx.fillStyle = '#090605';
    ctx.fillRect(24, 184, 208, 50);
    ctx.fillStyle = face.tier >= 3 ? '#1e1033' : '#1b1411';
    ctx.fillRect(28, 188, 200, 42);
    ctx.strokeStyle = face.tier === 4 ? '#fde047' : face.tier === 3 ? '#d8b4fe' : tPal.frameInner;
    ctx.lineWidth = 4;
    ctx.strokeRect(26, 186, 204, 46);

    ctx.fillStyle = face.tier >= 3 ? '#fef08a' : '#fff7ed';
    ctx.font = '900 26px monospace, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#090605';
    ctx.strokeText(face.badgeText, 128, 210);
    ctx.fillText(face.badgeText, 128, 210);
    ctx.restore();
  }

  canvasCache.set(sig, canvas);
  return canvas;
}

export function renderFaceToDataUrl(face         , isVirtual = false)         {
  const sig = getFaceSignature(face, isVirtual);
  const existing = dataUrlCache.get(sig);
  if (existing) return existing;
  const canvas = drawFaceCanvas(face, isVirtual, 160);
  const url = canvas.toDataURL();
  dataUrlCache.set(sig, url);
  return url;
}
