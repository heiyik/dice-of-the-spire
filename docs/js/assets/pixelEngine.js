export const SpriteCache = new Map                ();
const CanvasCache = new Map                           ();

export class PixelBuffer {
                  width        ;
                  height        ;
          grid                   ;

  constructor(width        , height        ) {
    this.width = width;
    this.height = height;
    this.grid = new Array               (width * height).fill(null);
  }

         get(x        , y        )                {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    if (ix < 0 || ix >= this.width || iy < 0 || iy >= this.height) return null;
    return this.grid[iy * this.width + ix];
  }

         px(x        , y        , color               )       {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    if (ix < 0 || ix >= this.width || iy < 0 || iy >= this.height) return this;
    this.grid[iy * this.width + ix] = color;
    return this;
  }

         rect(x        , y        , w        , h        , color        )       {
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const w0 = Math.floor(w);
    const h0 = Math.floor(h);
    for (let dy = 0; dy < h0; dy += 1) {
      for (let dx = 0; dx < w0; dx += 1) {
        this.px(x0 + dx, y0 + dy, color);
      }
    }
    return this;
  }

         rectOutline(x        , y        , w        , h        , color        )       {
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const x1 = x0 + Math.floor(w) - 1;
    const y1 = y0 + Math.floor(h) - 1;
    this.line(x0, y0, x1, y0, color);
    this.line(x0, y1, x1, y1, color);
    this.line(x0, y0, x0, y1, color);
    this.line(x1, y0, x1, y1, color);
    return this;
  }

         ditherRect(
    x        ,
    y        ,
    w        ,
    h        ,
    colorA        ,
    colorB        ,
    mod = 4,
  )       {
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const w0 = Math.floor(w);
    const h0 = Math.floor(h);
    for (let dy = 0; dy < h0; dy += 1) {
      for (let dx = 0; dx < w0; dx += 1) {
        const useB = mod === 2 ? (dx + dy) % 2 === 1 : (dx * 3 + dy * 5) % mod === 0;
        this.px(x0 + dx, y0 + dy, useB ? colorB : colorA);
      }
    }
    return this;
  }

         ellipse(cx        , cy        , rx        , ry        , color               )       {
    const minX = Math.floor(cx - rx - 1);
    const maxX = Math.ceil(cx + rx + 1);
    const minY = Math.floor(cy - ry - 1);
    const maxY = Math.ceil(cy + ry + 1);
    const rx2 = Math.max(0.25, rx * rx);
    const ry2 = Math.max(0.25, ry * ry);
    for (let py = minY; py <= maxY; py += 1) {
      for (let px = minX; px <= maxX; px += 1) {
        const dx = px - cx;
        const dy = py - cy;
        if ((dx * dx) / rx2 + (dy * dy) / ry2 <= 1.0) {
          this.px(px, py, color);
        }
      }
    }
    return this;
  }

         disc(cx        , cy        , r        , color               )       {
    return this.ellipse(cx, cy, r, r, color);
  }

         line(x0        , y0        , x1        , y1        , color        )       {
    let ix0 = Math.round(x0);
    let iy0 = Math.round(y0);
    const ix1 = Math.round(x1);
    const iy1 = Math.round(y1);
    const dx = Math.abs(ix1 - ix0);
    const sx = ix0 < ix1 ? 1 : -1;
    const dy = -Math.abs(iy1 - iy0);
    const sy = iy0 < iy1 ? 1 : -1;
    let err = dx + dy;
    while (true) {
      this.px(ix0, iy0, color);
      if (ix0 === ix1 && iy0 === iy1) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        ix0 += sx;
      }
      if (e2 <= dx) {
        err += dx;
        iy0 += sy;
      }
    }
    return this;
  }

         tri(
    x0        ,
    y0        ,
    x1        ,
    y1        ,
    x2        ,
    y2        ,
    color        ,
  )       {
    const minX = Math.floor(Math.min(x0, x1, x2));
    const maxX = Math.ceil(Math.max(x0, x1, x2));
    const minY = Math.floor(Math.min(y0, y1, y2));
    const maxY = Math.ceil(Math.max(y0, y1, y2));
    const edge = (ax        , ay        , bx        , by        , px        , py        ) =>
      (px - ax) * (by - ay) - (py - ay) * (bx - ax);
    const area = edge(x0, y0, x1, y1, x2, y2);
    if (Math.abs(area) < 1e-4) {
      this.line(x0, y0, x1, y1, color);
      this.line(x1, y1, x2, y2, color);
      return this;
    }
    for (let y = minY; y <= maxY; y += 1) {
      for (let x = minX; x <= maxX; x += 1) {
        const px = x + 0.5;
        const py = y + 0.5;
        const w0 = edge(x1, y1, x2, y2, px, py);
        const w1 = edge(x2, y2, x0, y0, px, py);
        const w2 = edge(x0, y0, x1, y1, px, py);
        if (area > 0 ? w0 >= 0 && w1 >= 0 && w2 >= 0 : w0 <= 0 && w1 <= 0 && w2 <= 0) {
          this.px(x, y, color);
        }
      }
    }
    return this;
  }

         stamp(rows          , palette                        , ox = 0, oy = 0)       {
    for (let ry = 0; ry < rows.length; ry += 1) {
      const row = rows[ry];
      for (let rx = 0; rx < row.length; rx += 1) {
        const ch = row[rx];
        if (ch === '.' || ch === ' ') continue;
        const col = palette[ch];
        if (col) this.px(ox + rx, oy + ry, col);
      }
    }
    return this;
  }

         autoOutline(outlineColor = '#120b09')       {
    const snap = this.grid.slice();
    const w = this.width;
    const h = this.height;
    const dirs = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        if (snap[y * w + x] !== null) continue;
        let touchesOpaque = false;
        for (const [dx, dy] of dirs) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && nx < w && ny >= 0 && ny < h && snap[ny * w + nx] !== null) {
            touchesOpaque = true;
            break;
          }
        }
        if (touchesOpaque) {
          this.grid[y * w + x] = outlineColor;
        }
      }
    }
    return this;
  }

         applyTopLeftRim(rimColor        , excludeColors              = new Set())       {
    const snap = this.grid.slice();
    const w = this.width;
    const h = this.height;
    for (let y = 1; y < h - 1; y += 1) {
      for (let x = 1; x < w - 1; x += 1) {
        const cur = snap[y * w + x];
        if (!cur || excludeColors.has(cur)) continue;
        const top = snap[(y - 1) * w + x];
        const left = snap[y * w + (x - 1)];
        const down = snap[(y + 1) * w + x];
        if ((top === null || excludeColors.has(top)) && (left === null || excludeColors.has(left)) && down) {
          this.grid[y * w + x] = rimColor;
        }
      }
    }
    return this;
  }

         paintToContext(ctx                          , scale = 4, offsetX = 0, offsetY = 0)       {
    const s = Math.max(1, Math.floor(scale));
    for (let y = 0; y < this.height; y += 1) {
      for (let x = 0; x < this.width; x += 1) {
        const col = this.grid[y * this.width + x];
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect(offsetX + x * s, offsetY + y * s, s, s);
      }
    }
  }

         toCanvas(scale = 4)                           {
    if (typeof document === 'undefined') return null;
    const s = Math.max(1, Math.floor(scale));
    const canvas = document.createElement('canvas');
    canvas.width = this.width * s;
    canvas.height = this.height * s;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.imageSmoothingEnabled = false;
      this.paintToContext(ctx, s);
    }
    return canvas;
  }

         toDataUrl(scale = 4)         {
    const c = this.toCanvas(scale);
    if (!c) return '';
    return c.toDataURL('image/png');
  }
}

export function getCachedPixelDataUrl(
  key        ,
  width        ,
  height        ,
  scale        ,
  drawFn                            ,
)         {
  const fullKey = `${key}|${width}x${height}@${scale}`;
  const cached = SpriteCache.get(fullKey);
  if (cached !== undefined) return cached;
  const buf = new PixelBuffer(width, height);
  drawFn(buf);
  const url = buf.toDataUrl(scale);
  if (url) {
    SpriteCache.set(fullKey, url);
  }
  return url;
}

export function getCachedPixelCanvas(
  key        ,
  width        ,
  height        ,
  scale        ,
  drawFn                            ,
)                           {
  const fullKey = `${key}|${width}x${height}@${scale}`;
  const cached = CanvasCache.get(fullKey);
  if (cached) return cached;
  const buf = new PixelBuffer(width, height);
  drawFn(buf);
  const canvas = buf.toCanvas(scale);
  if (canvas) {
    CanvasCache.set(fullKey, canvas);
  }
  return canvas;
}
