                                                                                        
import { escapeHtml } from './i18n.js';

const ELEMENT_COLOR                                                                     = {
  fire: { stroke: '#fb923c', glow: '#ef4444' },
  water: { stroke: '#7dd3fc', glow: '#2563eb' },
  wood: { stroke: '#86efac', glow: '#16a34a' },
  light: { stroke: '#fef08a', glow: '#f59e0b' },
  physical: { stroke: '#f8fafc', glow: '#dc2626' },
};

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
) {
  const rect = enemyEl.getBoundingClientRect();
  const cx = rect.left - stageRect.left + rect.width * 0.5;
  const cy = rect.top - stageRect.top + rect.height * 0.46;

  enemyEl.classList.remove('enemy-hit-shake');
  void enemyEl.offsetWidth;
  enemyEl.classList.add('enemy-hit-shake');

  const hitFx = document.createElement('div');
  hitFx.className = 'vfx-slash-wrap';
  hitFx.style.left = `${cx}px`;
  hitFx.style.top = `${cy}px`;
  hitFx.innerHTML = buildSlashSvg(kind, variant);
  layer.appendChild(hitFx);

  const dmgPop = document.createElement('div');
  dmgPop.className = `vfx-dmg-float ${isCountered ? 'crit' : ''}`;
  dmgPop.style.left = `${cx}px`;
  dmgPop.style.top = `${Math.max(12, cy - 16)}px`;
  dmgPop.innerHTML = isCountered
    ? `-${damage} <span class="vfx-crit-tag">⚡×${escapeHtml(String(counterMult))}</span>`
    : `-${damage}`;
  layer.appendChild(dmgPop);
}

export function playAttackVfx(stageRoot             , summary                               )       {
  if (!summary) return;
  const stageRect = stageRoot.getBoundingClientRect();
  if (stageRect.width <= 0 || stageRect.height <= 0) return;

  const existing = stageRoot.querySelector('.vfx-layer');
  if (existing) existing.remove();

  const layer = document.createElement('div');
  layer.className = 'vfx-layer';
  stageRoot.appendChild(layer);

  const primaryKind                           = summary.attackElements[0] ?? 'physical';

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
        spawnHitOnCard(layer, stageRect, enemyEl, kind, ev.damage, ev.isCountered, ev.counterMult, idx);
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
        spawnHitOnCard(layer, stageRect, enemyEl, primaryKind, hit1, ev.isCountered, ev.counterMult, idx);
        window.setTimeout(() => {
          if (!layer.isConnected) return;
          spawnHitOnCard(layer, stageRect, enemyEl, primaryKind, hit2, ev.isCountered, ev.counterMult, idx + 1);
        }, 135);
      } else {
        spawnHitOnCard(layer, stageRect, enemyEl, primaryKind, ev.damage, ev.isCountered, ev.counterMult, idx);
      }
    });
  }

  if (summary.shieldGain > 0) {
    const shieldStat = document.querySelector('#hud-root .hud-shield-stat');
    if (shieldStat) {
      shieldStat.classList.remove('hud-pulse-shield');
      void (shieldStat               ).offsetWidth;
      shieldStat.classList.add('hud-pulse-shield');
    }
  }
  if (summary.healGain > 0) {
    const hpStat = document.querySelector('#hud-root .hud-hp-stat');
    if (hpStat) {
      hpStat.classList.remove('hud-pulse-heal');
      void (hpStat               ).offsetWidth;
      hpStat.classList.add('hud-pulse-heal');
    }
  }

  window.setTimeout(() => {
    layer.remove();
  }, 720);
}

export function playEnemyHitVfx(stageRoot             , damage        )       {
  if (damage <= 0) return;
  const vignette = document.createElement('div');
  vignette.className = 'vfx-player-vignette';
  vignette.innerHTML = `<div class="vfx-player-hit-pop">-${damage} HP</div>`;
  stageRoot.appendChild(vignette);

  const hpStat = document.querySelector('#hud-root .hud-hp-stat');
  if (hpStat) {
    hpStat.classList.remove('hud-pulse-hurt');
    void (hpStat               ).offsetWidth;
    hpStat.classList.add('hud-pulse-hurt');
  }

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

      // Per-intent visual on enemy / arena (pure single action per turn)
      if (ev.intentType === 'shield' && ev.shieldGained > 0) {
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
        const portal = document.createElement('div');
        portal.className = 'vfx-enemy-summon';
        portal.style.left = `${aRect.left - stageRect.left + aRect.width * 0.62}px`;
        portal.style.top = `${aRect.top - stageRect.top + aRect.height * 0.5}px`;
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
          const blk = document.createElement('div');
          blk.className = 'vfx-shield-block-float';
          blk.style.left = `${barX - 42}px`;
          blk.style.top = `${Math.max(10, barY - 14)}px`;
          blk.textContent = `🛡 -${ev.blockedByShield}`;
          layer.appendChild(blk);
        }
        if (ev.damageToPlayer > 0) {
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
  }, 850);
}

