                                                                                        
import { escapeHtml } from './i18n.js';

                                   
                                               
                     
                     
                         
                      
 

const ELEMENT_COLOR                                                                                    = {
  fire: { stroke: '#fb923c', glow: '#ef4444', spark: '#fde047' },
  water: { stroke: '#7dd3fc', glow: '#2563eb', spark: '#e0f2fe' },
  wood: { stroke: '#86efac', glow: '#16a34a', spark: '#bbf7d0' },
  light: { stroke: '#fef08a', glow: '#f59e0b', spark: '#ffffff' },
  physical: { stroke: '#f8fafc', glow: '#dc2626', spark: '#fde68a' },
};

                       
            
            
             
             
               
               
                  
                
                  
 

                   
                                     
                
               
               
                  
 

                    
             
             
             
             
                
               
               
                  
 

function createVfxCanvasRunner(layer             , width        , height        , durationMs        ) {
  const canvas = document.createElement('canvas');
  canvas.className = 'vfx-canvas';
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  layer.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  const particles                = [];
  const beams            = [];
  const trails             = [];
  let last = typeof performance !== 'undefined' ? performance.now() : 0;
  let elapsed = 0;

  const spawnBurst = (
    x        ,
    y        ,
    count        ,
    colors          ,
    speedMin = 40,
    speedMax = 190,
    gravity = 160,
  ) => {
    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.6;
      const spd = speedMin + Math.random() * (speedMax - speedMin);
      particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 35,
        size: 3 + (i % 3) * 1.5,
        life: 0,
        maxLife: 0.28 + Math.random() * 0.28,
        color: colors[i % colors.length],
        gravity,
      });
    }
  };

  const step = (now        ) => {
    if (!layer.isConnected || !ctx) return;
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
    last = now;
    elapsed += dt * 1000;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Combo connecting energy beams between played dice
    for (let i = beams.length - 1; i >= 0; i -= 1) {
      const beam = beams[i];
      beam.life += dt;
      if (beam.life >= beam.maxLife) {
        beams.splice(i, 1);
        continue;
      }
      const alpha = Math.max(0, 1 - beam.life / beam.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = beam.glow;
      ctx.lineWidth = 8;
      ctx.beginPath();
      beam.points.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();

      ctx.strokeStyle = beam.color;
      ctx.lineWidth = 3;
      ctx.stroke();

      for (const pt of beam.points) {
        ctx.fillStyle = beam.color;
        ctx.fillRect(pt.x - 4, pt.y - 4, 8, 8);
      }
      ctx.restore();
    }

    // Draw spell / strike trails
    for (let i = trails.length - 1; i >= 0; i -= 1) {
      const tr = trails[i];
      tr.life += dt;
      if (tr.life >= tr.maxLife) {
        trails.splice(i, 1);
        continue;
      }
      const prog = Math.min(1, tr.life / tr.maxLife);
      const alpha = 1 - prog;
      const hx = tr.x0 + (tr.x1 - tr.x0) * prog;
      const hy = tr.y0 + (tr.y1 - tr.y0) * prog;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = tr.glow;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(tr.x0 + (tr.x1 - tr.x0) * Math.max(0, prog - 0.35), tr.y0 + (tr.y1 - tr.y0) * Math.max(0, prog - 0.35));
      ctx.lineTo(hx, hy);
      ctx.stroke();
      ctx.strokeStyle = tr.color;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }

    // Draw HD-2D crisp pixel particles
    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x - p.size * 0.5), Math.round(p.y - p.size * 0.5), p.size, p.size);
    }
    ctx.globalAlpha = 1;

    if (elapsed < durationMs + 160 && (particles.length > 0 || beams.length > 0 || trails.length > 0 || elapsed < durationMs * 0.6)) {
      requestAnimationFrame(step);
    }
  };

  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(step);
  }

  return { particles, beams, trails, spawnBurst };
}

function buildSlashSvg(kind                          , variant        )         {
  const pal = ELEMENT_COLOR[kind];
  if (kind === 'fire') {
    return `
      <svg viewBox="0 0 120 120" class="vfx-slash-svg vfx-fire">
        <path d="M18 96 Q60 44 104 20" stroke="${pal.glow}" stroke-width="14" stroke-linecap="round" fill="none" opacity="0.6"/>
        <path d="M16 98 Q62 42 106 22" stroke="${pal.stroke}" stroke-width="6" stroke-linecap="round" fill="none"/>
        <circle cx="38" cy="40" r="6" fill="#fef08a"/>
        <circle cx="88" cy="76" r="5" fill="#fb923c"/>
        <circle cx="64" cy="56" r="9" fill="#ef4444" opacity="0.7"/>
      </svg>
    `;
  }
  if (kind === 'water') {
    return `
      <svg viewBox="0 0 120 120" class="vfx-slash-svg vfx-water">
        <path d="M14 78 C36 28, 78 24, 108 62" stroke="${pal.glow}" stroke-width="14" stroke-linecap="round" fill="none" opacity="0.55"/>
        <path d="M14 78 C36 28, 78 24, 108 62" stroke="${pal.stroke}" stroke-width="6" stroke-linecap="round" fill="none"/>
        <circle cx="32" cy="38" r="5" fill="#e0f2fe"/>
        <circle cx="86" cy="34" r="6" fill="#38bdf8"/>
      </svg>
    `;
  }
  if (kind === 'wood') {
    return `
      <svg viewBox="0 0 120 120" class="vfx-slash-svg vfx-wood">
        <path d="M18 24 L102 96" stroke="${pal.glow}" stroke-width="12" stroke-linecap="round" opacity="0.55"/>
        <path d="M18 24 L102 96" stroke="${pal.stroke}" stroke-width="5" stroke-linecap="round"/>
        <path d="M100 22 L20 94" stroke="${pal.stroke}" stroke-width="5" stroke-linecap="round"/>
      </svg>
    `;
  }
  if (kind === 'light') {
    return `
      <svg viewBox="0 0 120 120" class="vfx-slash-svg vfx-light">
        <rect x="46" y="4" width="28" height="112" rx="14" fill="${pal.glow}" opacity="0.45"/>
        <rect x="55" y="4" width="10" height="112" rx="5" fill="${pal.stroke}"/>
        <polygon points="60,24 68,52 96,60 68,68 60,96 52,68 24,60 52,52" fill="#fffbeb"/>
      </svg>
    `;
  }
  const reverse = variant % 2 === 1;
  return `
    <svg viewBox="0 0 120 120" class="vfx-slash-svg vfx-physical">
      <path d="${reverse ? 'M98 20 L22 100' : 'M20 22 L98 98'}" stroke="${pal.glow}" stroke-width="13" stroke-linecap="round" opacity="0.55"/>
      <path d="${reverse ? 'M98 20 L22 100' : 'M20 22 L98 98'}" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>
    </svg>
  `;
}

function buildEnemyClawSvg(variant        )         {
  const flip = variant % 2 === 1;
  return `
    <svg viewBox="0 0 120 120" class="vfx-slash-svg">
      <g ${flip ? 'transform="scale(-1,1) translate(-120,0)"' : ''}>
        <path d="M22 22 L96 84" stroke="#ef4444" stroke-width="10" stroke-linecap="round" opacity="0.72"/>
        <path d="M36 16 L104 72" stroke="#fca5a5" stroke-width="6" stroke-linecap="round"/>
        <path d="M16 40 L82 100" stroke="#dc2626" stroke-width="7" stroke-linecap="round"/>
      </g>
    </svg>
  `;
}

function spawnHitOnCard(
  layer             ,
  stageRect         ,
  enemyEl             ,
  kind                          ,
  damage        ,
  isCountered         ,
  counterMult        ,
  variant        ,
  runner                                          ,
  originPt                           ,
) {
  const rect = enemyEl.getBoundingClientRect();
  const cx = rect.left - stageRect.left + rect.width * 0.5;
  const cy = rect.top - stageRect.top + rect.height * 0.46;
  const pal = ELEMENT_COLOR[kind];

  enemyEl.classList.remove('enemy-hit-shake');
  void enemyEl.offsetWidth;
  enemyEl.classList.add('enemy-hit-shake');

  if (originPt) {
    runner.trails.push({
      x0: originPt.x,
      y0: originPt.y,
      x1: cx,
      y1: cy,
      color: pal.spark,
      glow: pal.glow,
      life: 0,
      maxLife: 0.22,
    });
  }

  runner.spawnBurst(cx, cy, isCountered ? 22 : 14, [pal.spark, pal.stroke, pal.glow], 65, 210, 140);

  const hitFx = document.createElement('div');
  hitFx.className = 'vfx-slash-wrap';
  hitFx.style.left = `${cx}px`;
  hitFx.style.top = `${cy}px`;
  hitFx.innerHTML = buildSlashSvg(kind, variant);
  layer.appendChild(hitFx);

  const dmgPop = document.createElement('div');
  dmgPop.className = `vfx-dmg-float ${isCountered ? 'crit' : ''}`;
  dmgPop.style.left = `${cx}px`;
  dmgPop.style.top = `${Math.max(12, cy - 18)}px`;
  dmgPop.innerHTML = isCountered
    ? `-${damage} <span class="vfx-crit-tag">⚡×${escapeHtml(String(counterMult))}</span>`
    : `-${damage}`;
  layer.appendChild(dmgPop);
}

export function playAttackVfx(
  stageRoot             ,
  summary                               ,
  options                   ,
)       {
  if (!summary) return;
  const stageRect = stageRoot.getBoundingClientRect();
  if (stageRect.width <= 0 || stageRect.height <= 0) return;

  const existing = stageRoot.querySelector('.vfx-layer');
  if (existing) existing.remove();

  const layer = document.createElement('div');
  layer.className = 'vfx-layer';
  stageRoot.appendChild(layer);

  const runner = createVfxCanvasRunner(layer, stageRect.width, stageRect.height, 740);
  const primaryKind                           = summary.attackElements[0] ?? 'physical';
  const pal = ELEMENT_COLOR[primaryKind];

  // Combo Dice Connecting Link Beam & Spark Bursts
  const pts = options?.playedDiePoints ?? [];
  let launchOrigin                           = { x: stageRect.width * 0.5, y: stageRect.height * 0.7 };
  if (pts.length >= 1) {
    const avgX = pts.reduce((a, p) => a + p.x, 0) / pts.length;
    const avgY = pts.reduce((a, p) => a + p.y, 0) / pts.length;
    launchOrigin = { x: avgX, y: avgY };
    for (const pt of pts) {
      runner.spawnBurst(pt.x, pt.y, 6, [pal.spark, pal.stroke, '#fde047'], 28, 95, 20);
    }
    if (pts.length >= 2) {
      runner.beams.push({
        points: pts,
        color: pal.spark,
        glow: pal.glow,
        life: 0,
        maxLife: 0.42,
      });
    }
  }

  // Combo Name Banner Popup (non-blocking above tray)
  if (options?.handTitle) {
    const tags           = [];
    if (options.chargeMult && options.chargeMult > 1) tags.push(`⚡×${options.chargeMult}`);
    if (options.comboMult && options.comboMult > 1) tags.push(`🔥×${options.comboMult}`);
    if (options.elemComboMult && options.elemComboMult > 1) tags.push(`✦×${options.elemComboMult}`);
    const banner = document.createElement('div');
    banner.className = `vfx-combo-banner kind-${primaryKind}`;
    banner.style.left = `${Math.max(90, Math.min(stageRect.width - 90, launchOrigin.x))}px`;
    banner.style.top = `${Math.max(46, launchOrigin.y - 46)}px`;
    banner.innerHTML = `<strong>⚔ ${escapeHtml(options.handTitle)}</strong>${tags.length ? ` <span class="vfx-combo-tags">${escapeHtml(tags.join(' '))}</span>` : ''}`;
    layer.appendChild(banner);
  }

  // Micro screen shake on heavy blows / AoE / counters
  if (summary.isAoe || summary.counteredEnemyIds.length > 0 || summary.totalDamage >= 42) {
    stageRoot.classList.remove('stage-micro-shake');
    void stageRoot.offsetWidth;
    stageRoot.classList.add('stage-micro-shake');
  }

  if (summary.isAoe) {
    const arenaEl = stageRoot.querySelector('#combat-arena')                      ;
    if (arenaEl) {
      const aRect = arenaEl.getBoundingClientRect();
      const wave = document.createElement('div');
      wave.className = `vfx-aoe-wave vfx-aoe-${primaryKind}`;
      wave.style.left = `${aRect.left - stageRect.left + aRect.width * 0.5}px`;
      wave.style.top = `${aRect.top - stageRect.top + aRect.height * 0.5}px`;
      layer.appendChild(wave);
    }
  }

  if (summary.hitEvents && summary.hitEvents.length > 0) {
    summary.hitEvents.forEach((ev, idx) => {
      const delay = idx * 105;
      window.setTimeout(() => {
        if (!layer.isConnected) return;
        const enemyEl = stageRoot.querySelector(
          `[data-enemy-id="${CSS.escape(ev.enemyId)}"]`,
        )                      ;
        if (!enemyEl) return;
        const kind                           = ev.isReflect ? 'water' : primaryKind;
        spawnHitOnCard(
          layer,
          stageRect,
          enemyEl,
          kind,
          ev.damage,
          ev.isCountered,
          ev.counterMult,
          idx,
          runner,
          launchOrigin,
        );
      }, delay);
    });
  } else {
    const hitCount = summary.hitCount >= 2 ? 2 : 1;
    summary.targetEvents.forEach((ev, idx) => {
      const enemyEl = stageRoot.querySelector(`[data-enemy-id="${CSS.escape(ev.enemyId)}"]`)                      ;
      if (!enemyEl) return;
      if (hitCount === 2) {
        const hit1 = Math.floor(ev.damage / 2);
        const hit2 = ev.damage - hit1;
        spawnHitOnCard(layer, stageRect, enemyEl, primaryKind, hit1, ev.isCountered, ev.counterMult, idx, runner, launchOrigin);
        window.setTimeout(() => {
          if (!layer.isConnected) return;
          spawnHitOnCard(layer, stageRect, enemyEl, primaryKind, hit2, ev.isCountered, ev.counterMult, idx + 1, runner);
        }, 135);
      } else {
        spawnHitOnCard(layer, stageRect, enemyEl, primaryKind, ev.damage, ev.isCountered, ev.counterMult, idx, runner, launchOrigin);
      }
    });
  }

  const playerBar = stageRoot.querySelector('#combat-player-bar')                      ;
  const pRect = playerBar?.getBoundingClientRect();
  const px = pRect ? pRect.left - stageRect.left + pRect.width * 0.38 : stageRect.width * 0.42;
  const py = pRect ? pRect.top - stageRect.top + pRect.height * 0.5 : stageRect.height * 0.56;

  if (summary.shieldGain > 0) {
    runner.spawnBurst(px, py, 14, ['#ffffff', '#cbd5e1', '#7dd3fc'], 36, 130, -80);
    const shPop = document.createElement('div');
    shPop.className = 'vfx-shield-block-float';
    shPop.style.left = `${px - 24}px`;
    shPop.style.top = `${Math.max(12, py - 18)}px`;
    shPop.textContent = `+${summary.shieldGain} 🛡`;
    layer.appendChild(shPop);
  }
  if (summary.healGain > 0) {
    runner.spawnBurst(px + 28, py, 14, ['#bbf7d0', '#4ade80', '#22c55e'], 36, 125, -90);
    const hPop = document.createElement('div');
    hPop.className = 'vfx-heal-float';
    hPop.style.left = `${px + 28}px`;
    hPop.style.top = `${Math.max(12, py - 18)}px`;
    hPop.textContent = `+${summary.healGain} ♥`;
    layer.appendChild(hPop);
  }

  window.setTimeout(() => {
    layer.remove();
  }, 780);
}

export function playEnemyHitVfx(stageRoot             , damage        )       {
  if (damage <= 0) return;
  const vignette = document.createElement('div');
  vignette.className = 'vfx-player-vignette';
  vignette.innerHTML = `<div class="vfx-player-hit-pop">-${damage} HP</div>`;
  stageRoot.appendChild(vignette);

  window.setTimeout(() => {
    vignette.remove();
  }, 460);
}

export function playEnemyTurnVfx(stageRoot             , actions                                )       {
  if (!actions || actions.length === 0) return;
  const stageRect = stageRoot.getBoundingClientRect();
  if (stageRect.width <= 0 || stageRect.height <= 0) return;

  const existing = stageRoot.querySelector('.vfx-layer.vfx-enemy-layer');
  if (existing) existing.remove();

  const layer = document.createElement('div');
  layer.className = 'vfx-layer vfx-enemy-layer';
  stageRoot.appendChild(layer);

  const runner = createVfxCanvasRunner(layer, stageRect.width, stageRect.height, 840);
  const playerBar = stageRoot.querySelector('#combat-player-bar')                      ;
  const arenaEl = stageRoot.querySelector('#combat-arena')                      ;
  const barRect = playerBar?.getBoundingClientRect();
  const barX = barRect ? barRect.left - stageRect.left + barRect.width * 0.42 : stageRect.width * 0.5;
  const barY = barRect ? barRect.top - stageRect.top + barRect.height * 0.5 : stageRect.height * 0.56;

  let totalPlayerDmg = 0;

  actions.forEach((ev, idx) => {
    const delay = idx * 120;
    window.setTimeout(() => {
      if (!layer.isConnected) return;
      const enemyEl = stageRoot.querySelector(
        `[data-enemy-id="${CSS.escape(ev.enemyId)}"]`,
      )                      ;

      if (enemyEl && (ev.intentType === 'attack' || ev.intentType === 'multi_attack')) {
        enemyEl.classList.remove('enemy-lunge');
        void enemyEl.offsetWidth;
        enemyEl.classList.add('enemy-lunge');
      }

      const eRect = enemyEl?.getBoundingClientRect();
      const ex = eRect ? eRect.left - stageRect.left + eRect.width * 0.5 : stageRect.width * 0.5;
      const ey = eRect ? eRect.top - stageRect.top + eRect.height * 0.5 : stageRect.height * 0.25;

      if (ev.intentType === 'shield' && ev.shieldGained > 0) {
        runner.spawnBurst(ex, ey, 12, ['#93c5fd', '#e2e8f0', '#3b82f6'], 30, 110, -40);
        const dome = document.createElement('div');
        dome.className = 'vfx-enemy-shield';
        dome.style.left = `${ex}px`;
        dome.style.top = `${ey}px`;
        layer.appendChild(dome);

        const shieldTxt = document.createElement('div');
        shieldTxt.className = 'vfx-shield-block-float';
        shieldTxt.style.left = `${ex}px`;
        shieldTxt.style.top = `${Math.max(10, ey - 14)}px`;
        shieldTxt.textContent = `+${ev.shieldGained} 🛡`;
        layer.appendChild(shieldTxt);
      }

      if (ev.intentType === 'damage_reduction' || ev.damageReductionApplied) {
        runner.spawnBurst(ex, ey, 12, ['#c4b5fd', '#a855f7', '#ffffff'], 25, 95, -20);
        const ward = document.createElement('div');
        ward.className = 'vfx-enemy-dr';
        ward.style.left = `${ex}px`;
        ward.style.top = `${ey}px`;
        layer.appendChild(ward);

        const drTxt = document.createElement('div');
        drTxt.className = 'vfx-shield-block-float';
        drTxt.style.color = '#c4b5fd';
        drTxt.style.left = `${ex}px`;
        drTxt.style.top = `${Math.max(10, ey - 14)}px`;
        drTxt.textContent = `🛡 -35%`;
        layer.appendChild(drTxt);
      }

      if (ev.intentType === 'buff_attack' && ev.buffValue > 0) {
        runner.spawnBurst(ex, ey, 14, ['#fb923c', '#fde047', '#ef4444'], 35, 115, -70);
        const aura = document.createElement('div');
        aura.className = 'vfx-enemy-buff';
        aura.style.left = `${ex}px`;
        aura.style.top = `${ey}px`;
        layer.appendChild(aura);

        const buffTxt = document.createElement('div');
        buffTxt.className = 'vfx-dmg-float';
        buffTxt.style.left = `${ex}px`;
        buffTxt.style.top = `${Math.max(10, ey - 18)}px`;
        buffTxt.textContent = `+${ev.buffValue} ⚔`;
        layer.appendChild(buffTxt);
      }

      if (ev.intentType === 'summon_totem' && arenaEl) {
        const aRect = arenaEl.getBoundingClientRect();
        const px = aRect.left - stageRect.left + aRect.width * 0.62;
        const py = aRect.top - stageRect.top + aRect.height * 0.5;
        runner.spawnBurst(px, py, 16, ['#c084fc', '#fde047', '#7e22ce'], 45, 130, -30);
        const portal = document.createElement('div');
        portal.className = 'vfx-enemy-summon';
        portal.style.left = `${px}px`;
        portal.style.top = `${py}px`;
        layer.appendChild(portal);
      }

      if (ev.intentType === 'attack' || ev.intentType === 'multi_attack') {
        const claw = document.createElement('div');
        claw.className = 'vfx-enemy-slash';
        claw.style.left = `${barX}px`;
        claw.style.top = `${barY}px`;
        claw.innerHTML = buildEnemyClawSvg(idx);
        layer.appendChild(claw);

        if (ev.hits >= 2) {
          window.setTimeout(() => {
            if (!layer.isConnected) return;
            const claw2 = document.createElement('div');
            claw2.className = 'vfx-enemy-slash';
            claw2.style.left = `${barX + 18}px`;
            claw2.style.top = `${barY}px`;
            claw2.innerHTML = buildEnemyClawSvg(idx + 1);
            layer.appendChild(claw2);
          }, 125);
        }

        if (playerBar) {
          playerBar.classList.remove('player-bar-hit');
          void playerBar.offsetWidth;
          playerBar.classList.add('player-bar-hit');
        }

        if (ev.blockedByShield > 0) {
          runner.spawnBurst(barX - 24, barY, 10, ['#ffffff', '#cbd5e1', '#7dd3fc'], 40, 120, 80);
          const blk = document.createElement('div');
          blk.className = 'vfx-shield-block-float';
          blk.style.left = `${barX - 42}px`;
          blk.style.top = `${Math.max(10, barY - 14)}px`;
          blk.textContent = `🛡 -${ev.blockedByShield}`;
          layer.appendChild(blk);
        }
        if (ev.damageToPlayer > 0) {
          runner.spawnBurst(barX + 20, barY, 12, ['#ef4444', '#fca5a5', '#fde047'], 50, 145, 100);
          const pop = document.createElement('div');
          pop.className = 'vfx-dmg-float';
          pop.style.color = '#fca5a5';
          pop.style.left = `${barX + 36}px`;
          pop.style.top = `${Math.max(10, barY - 14)}px`;
          pop.textContent = `-${ev.damageToPlayer} HP`;
          layer.appendChild(pop);
        }
      }
    }, delay);

    totalPlayerDmg += ev.damageToPlayer;
  });

  if (totalPlayerDmg > 0) {
    playEnemyHitVfx(stageRoot, totalPlayerDmg);
  }

  window.setTimeout(() => {
    layer.remove();
  }, 880);
}
