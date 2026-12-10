                                                                           

export const SUIT_HEX                                                                       = {
  ruby: { main: '#c72c32', highlight: '#ff8a82', dark: '#5e0e13' },
  sapphire: { main: '#1e63b8', highlight: '#7ac1ff', dark: '#0c2752' },
  emerald: { main: '#1a8b52', highlight: '#6ee7a4', dark: '#0a3d23' },
  topaz: { main: '#d49017', highlight: '#ffe278', dark: '#613c05' },
};

const TIER_FRAME_HEX                           = {
  0: '#8b7355',
  1: '#b87642',
  2: '#c5ccd6',
  3: '#e8b946',
  4: '#d9384a',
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

function drawShieldShape(ctx                          , x        , y        , r        ) {
  ctx.beginPath();
  ctx.moveTo(x, y - r * 1.05);
  ctx.bezierCurveTo(x + r * 0.55, y - r * 1.05, x + r * 1.0, y - r * 0.85, x + r * 1.0, y - r * 0.35);
  ctx.bezierCurveTo(x + r * 1.0, y + r * 0.45, x + r * 0.48, y + r * 0.92, x, y + r * 1.15);
  ctx.bezierCurveTo(x - r * 0.48, y + r * 0.92, x - r * 1.0, y + r * 0.45, x - r * 1.0, y - r * 0.35);
  ctx.bezierCurveTo(x - r * 1.0, y - r * 0.85, x - r * 0.55, y - r * 1.05, x, y - r * 1.05);
  ctx.closePath();
}

function drawShieldPip(
  ctx                          ,
  x        ,
  y        ,
  radius        ,
  suit           ,
  isDualSplit = false,
  secondSuit            ,
) {
  const r = radius * 1.14;
  ctx.save();
  drawShieldShape(ctx, x, y + 2, r + 2.5);
  ctx.fillStyle = 'rgba(16, 10, 6, 0.5)';
  ctx.fill();

  const pal = SUIT_HEX[suit];
  drawShieldShape(ctx, x, y, r);
  ctx.save();
  ctx.clip();
  if (isDualSplit && secondSuit) {
    const pal2 = SUIT_HEX[secondSuit];
    ctx.fillStyle = pal.main;
    ctx.fillRect(x - r - 2, y - r * 1.2, r + 2, r * 2.5);
    ctx.fillStyle = pal2.main;
    ctx.fillRect(x, y - r * 1.2, r + 2, r * 2.5);
  } else {
    const grad = ctx.createRadialGradient(x - r * 0.28, y - r * 0.35, 1, x, y, r * 1.2);
    grad.addColorStop(0, pal.highlight);
    grad.addColorStop(0.55, pal.main);
    grad.addColorStop(1, pal.dark);
    ctx.fillStyle = grad;
    ctx.fillRect(x - r - 2, y - r * 1.2, r * 2 + 4, r * 2.5);
  }
  ctx.restore();

  drawShieldShape(ctx, x, y, r);
  ctx.strokeStyle = '#f8e6b4';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Inner metallic boss / highlight ridge
  ctx.beginPath();
  ctx.moveTo(x - r * 0.42, y - r * 0.48);
  ctx.lineTo(x + r * 0.32, y - r * 0.48);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.68)';
  ctx.lineWidth = Math.max(1.5, r * 0.14);
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();
}

function drawGemPip(
  ctx                          ,
  x        ,
  y        ,
  radius        ,
  suit           ,
  isDualSplit = false,
  secondSuit            ,
) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius + 3, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(20, 12, 8, 0.45)';
  ctx.fill();

  const drawHalf = (c           , clipStart        , clipEnd        ) => {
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

function drawSuitCornerGems(ctx                          , suits             , size        ) {
  if (suits.length === 4) {
    const colors              = ['ruby', 'sapphire', 'emerald', 'topaz'];
    const pad = 12;
    const mid = size / 2;
    const segs                                                = [
      [pad, pad, mid, pad, colors[0]],
      [mid, pad, size - pad, pad, colors[1]],
      [size - pad, size - pad, mid, size - pad, colors[2]],
      [mid, size - pad, pad, size - pad, colors[3]],
    ];
    ctx.lineWidth = 7;
    for (const [x1, y1, x2, y2, c] of segs) {
      ctx.strokeStyle = SUIT_HEX[c].main;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
  } else if (suits.length === 2) {
    drawGemPip(ctx, 36, 36, 13, suits[0]);
    drawGemPip(ctx, size - 36, 36, 13, suits[1]);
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
  const scale = size / 256;
  ctx.scale(scale, scale);

  const S = 256;

  if (isVirtual) {
    const grad = ctx.createRadialGradient(128, 128, 20, 128, 128, 175);
    grad.addColorStop(0, '#c2f0ff');
    grad.addColorStop(1, '#4c88b8');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, S, S);
  } else if (face.isStarter) {
    const grad = ctx.createRadialGradient(115, 110, 20, 128, 128, 180);
    grad.addColorStop(0, '#fbf3e0');
    grad.addColorStop(0.7, '#efe1c1');
    grad.addColorStop(1, '#d8c39b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, S, S);
  } else {
    const grad = ctx.createRadialGradient(128, 120, 18, 128, 128, 180);
    grad.addColorStop(0, '#3a2b24');
    grad.addColorStop(0.75, '#251a15');
    grad.addColorStop(1, '#150e0b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, S, S);
  }

  if (face.suits.length === 2) {
    ctx.save();
    ctx.globalAlpha = face.isStarter ? 0.16 : 0.24;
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

  const frameColor = TIER_FRAME_HEX[face.tier];
  ctx.strokeStyle = frameColor;
  ctx.lineWidth = face.isStarter ? 8 : 11;
  ctx.strokeRect(12, 12, S - 24, S - 24);

  ctx.strokeStyle = 'rgba(255, 232, 180, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, S - 40, S - 40);

  if (face.isStarter && !isVirtual) {
    const corners                     = [
      [26, 26],
      [230, 26],
      [26, 230],
      [230, 230],
    ];
    for (const [cx, cy] of corners) {
      ctx.beginPath();
      ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#9c7b47';
      ctx.fill();
    }
  }

  if (face.suits.length >= 2) {
    drawSuitCornerGems(ctx, face.suits, S);
  }

  const primarySuit            = face.suits[0] ?? 'ruby';
  const secondSuit                        = face.suits.length === 2 ? face.suits[1] : undefined;

  if (face.rankKind === 'single') {
    const rank = face.ranks[0];
    const coords = PIP_LAYOUTS[rank];
    const pipRadius = rank === 1 ? 29 : rank <= 3 ? 21 : 18;
    const yShift = face.effect !== 'none' || face.badgeText ? -14 : 0;

    for (const [nx, ny] of coords) {
      if (face.isShieldPips) {
        drawShieldPip(ctx, nx * S, ny * S + yShift, pipRadius, primarySuit, face.suits.length === 2, secondSuit);
      } else {
        drawGemPip(ctx, nx * S, ny * S + yShift, pipRadius, primarySuit, face.suits.length === 2, secondSuit);
      }
    }

    if (face.suits.length === 4) {
      ctx.beginPath();
      ctx.arc(128, 128 + yShift, 52, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffd666';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  } else {
    const suitPal = SUIT_HEX[primarySuit];
    ctx.save();
    if (face.isShieldPips) {
      drawShieldShape(ctx, 128, 114, 60);
    } else {
      ctx.beginPath();
      ctx.arc(128, 118, 62, 0, Math.PI * 2);
    }
    const crestGrad = ctx.createRadialGradient(115, 102, 8, 128, 118, 62);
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
    ctx.strokeStyle = '#f3d280';
    ctx.stroke();

    ctx.fillStyle = '#fff9eb';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.7)';
    ctx.shadowBlur = 5;

    if (face.rankKind === 'dual') {
      ctx.font = '900 44px Georgia, serif';
      ctx.fillText(`${face.ranks[0]}/${face.ranks[1]}`, 128, 118);
    } else if (face.rankKind === 'odd') {
      ctx.font = '900 32px Georgia, serif';
      ctx.fillText('1·3·5', 128, 112);
      ctx.font = '700 18px sans-serif';
      ctx.fillText('ODD', 128, 142);
    } else if (face.rankKind === 'even') {
      ctx.font = '900 32px Georgia, serif';
      ctx.fillText('2·4·6', 128, 112);
      ctx.font = '700 18px sans-serif';
      ctx.fillText('EVEN', 128, 142);
    } else {
      ctx.font = '900 38px Georgia, serif';
      ctx.fillText('★1-6', 128, 120);
    }
    ctx.restore();
  }

  if (face.badgeText) {
    ctx.save();
    ctx.fillStyle = 'rgba(18, 12, 10, 0.88)';
    ctx.strokeStyle = frameColor;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(48, 196, 160, 38, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffe9b3';
    ctx.font = '800 22px Georgia, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(face.badgeText, 128, 215);
    ctx.restore();
  }

  if (face.drawback) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(224, 224, 12, 0, Math.PI * 2);
    ctx.fillStyle = '#b91c1c';
    ctx.fill();
    ctx.strokeStyle = '#fecaca';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', 224, 225);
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
