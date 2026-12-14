import {
  ALL_ELEMENTS,
  ALL_RANKS,
  ALL_SUITS,
  COMBO_STEP_BY_HAND,
  HAND_LEVEL_DAMAGE_STEP,
  HERO_CLASSES,
  HERO_CLASS_LIST,
  MAX_CHARGE_HOLD_DICE,
  MAX_EQUIPMENT_SLOTS,
  MAX_STAGES,
  POKER_HAND_ORDER,
  POKER_HANDS,
  STAGES_PER_ACT,
  createStarterFace,
} from '../engine/constants.js';
import { getStageModifier } from '../engine/catalog/modifiers.js';
import {
  computeHealMultiplier,
  getAllCombatDice,
  getMaxPlayableDice,
  isChargeDisabled,
  isRerollDisabled,
  previewSelectedHand,
} from '../engine/combat.js';
import {
  REST_FORGE_COST,
  REST_GRIND_COST,
  REST_HEAL50_COST,
  canSellEquipment,
  getMaxConsumableSlots,
  getSkillTomePrice,
} from '../engine/runState.js';
             
                 
                 
      
          
              
               
              
                
             
              
                
           
            
                         
import { renderHeroSpriteHtml } from '../assets/heroSprites.js';
import { renderPixelStatusIconHtml } from '../assets/iconSprites.js';
import { renderFaceToDataUrl } from '../webgl/faceTexture.js';
import {
  getConsumableEffectChips,
  getEquipmentEffectChips,
  getFaceEffectChips,
  renderEffectChipsHtml,
} from './effectChips.js';
import { renderEnemySvg } from './enemySvg.js';
import { escapeHtml, getLocale, t } from './i18n.js';
import {
  renderIntentIconSvg,
  renderItemIconSvg,
  renderRestHearthSvg,
  renderShopSceneSvg,
} from './itemIcons.js';

const ELEM_ICON                                             = {
  fire: '🔥',
  water: '💧',
  wood: '🌿',
  light: '✨',
  undead: '💀',
};

const ROUTE_ICON                                = {
  combat: '⚔',
  elite: '👹',
  shop: '⛺',
  rest: '🔥',
  event: '❔',
  boss: '👑',
};

function renderHpArmorBarHtml(
  trackClass        ,
  hp        ,
  maxHp        ,
  shield        ,
  labelHtml        ,
)         {
  const scale = Math.max(1, maxHp, hp + shield);
  const hpPct = Math.max(0, Math.min(100, (hp / scale) * 100));
  const armorPct = shield > 0 ? Math.max(2, Math.min(100 - hpPct, (shield / scale) * 100)) : 0;
  return `
    <div class="${trackClass} hp-armor-bar ${shield > 0 ? 'has-armor' : ''}">
      <div class="hp-fill-seg" style="width:${hpPct.toFixed(2)}%"></div>
      ${armorPct > 0 ? `<div class="armor-fill-seg" style="width:${armorPct.toFixed(2)}%"></div>` : ''}
      ${labelHtml}
    </div>
  `;
}

export function renderRotateOverlayHtml(showPortraitLock = false)         {
  return `
    <div class="rotate-overlay ${showPortraitLock ? 'active' : ''}" role="dialog" aria-modal="true">
      <div class="rotate-card">
        <div class="rotate-icon" aria-hidden="true">📱</div>
        <h2>${escapeHtml(t('common.rotate_title'))}</h2>
        <p style="font-size:0.9em;line-height:1.5">${escapeHtml(t('common.rotate_desc'))}</p>
        <button type="button" class="crimson-btn" style="width:100%;padding:0.7em 1em" data-action="enter-landscape-fs">
          ${escapeHtml(t('common.enter_landscape_fs'))}
        </button>
      </div>
    </div>
  `;
}

export function renderMobilePauseOverlayHtml(stage               )         {
  const stageBadge =
    stage !== null
      ? `<div class="pause-stage-pill">${escapeHtml(t('common.pause_stage_badge', { stage }))}</div>`
      : '';
  return `
    <div class="mobile-pause-overlay active" role="dialog" aria-modal="true">
      <div class="mobile-pause-card">
        <div class="pause-icon-ring" aria-hidden="true">⏸</div>
        <h2>${escapeHtml(t('common.pause_title'))}</h2>
        ${stageBadge}
        <p style="font-size:0.88em;line-height:1.5">${escapeHtml(t('common.pause_desc'))}</p>
        <button type="button" class="crimson-btn pause-resume-btn" data-action="resume-mobile-pause">
          ${escapeHtml(t('common.pause_resume_btn'))}
        </button>
      </div>
    </div>
  `;
}

export function renderTitleBodyHtml(savedStage               , muted         , showFsPrompt = false)         {
  const langLabel = getLocale() === 'zh-TW' ? 'EN' : '繁中';
  return `
    <div style="flex:1;display:flex;flex-direction:column;min-height:0;position:relative">
      <div style="display:flex;justify-content:flex-end;gap:0.45em;padding:0.45em 0.8em 0">
        ${showFsPrompt ? `<button class="brass-btn" data-action="enter-landscape-fs">⛶ ${escapeHtml(t('common.fs_banner'))}</button>` : ''}
        <button class="ghost-btn" data-action="lang">${langLabel}</button>
        <button class="ghost-btn" data-action="mute">${muted ? '🔇' : '🔊'}</button>
      </div>
      <div class="title-screen">
        <div class="title-left">
          <span class="title-crest">${escapeHtml(t('game.subtitle'))}</span>
          <h1 class="title-h1">${escapeHtml(t('game.title'))}</h1>
          <p class="title-tagline">${escapeHtml(t('game.tagline'))}</p>
          <div class="title-bullets">
            <div>🎲 ${escapeHtml(t('title.feature_dice'))}</div>
            <div>🃏 ${escapeHtml(t('title.feature_poker'))}</div>
            <div>🛡 ${escapeHtml(t('title.feature_elements'))}</div>
          </div>
          <div class="title-actions">
            <button class="crimson-btn" style="font-size:1.04em;padding:0.55em 1.35em" data-action="new-run">
              ⚔ ${escapeHtml(t('title.new_run'))}
            </button>
            ${
              savedStage !== null
                ? `<button class="brass-btn" data-action="continue-run">📜 ${escapeHtml(t('title.continue', { stage: savedStage }))}</button>`
                : ''
            }
            <button class="ghost-btn" data-action="help">📖 ${escapeHtml(t('title.how_to_play'))}</button>
          </div>
        </div>
        <div class="title-right wood-panel" style="padding:0.65em">
          <div id="showcase-3d-host" class="showcase-die-canvas"></div>
          <div style="font-size:0.76em;color:var(--brass-bright);margin-top:0.25em;font-weight:700">
            ${escapeHtml(t('elem.legend'))}
          </div>
        </div>
      </div>
    </div>
  `;
}

function buildClassPreviewDieFace(classId             , faceIdx        )          {
  const pf = HERO_CLASSES[classId].previewFaces[faceIdx];
  return createStarterFace(0, faceIdx, pf?.suit, {
    rank: pf?.rank ?? ((faceIdx + 1)                         ),
    isShield: Boolean(pf?.isShield),
  });
}

export function renderClassSelectHtml(
  muted         ,
  showFsPrompt = false,
  selectedClass              = 'warrior',
  inspectedFaceKey                = null,
)         {
  const locale = getLocale();
  const langLabel = locale === 'zh-TW' ? 'EN' : '繁中';
  return `
    <div class="class-select-screen">
      <div class="class-select-topbar">
        <button class="ghost-btn" data-action="back-title">← ${escapeHtml(t('class.back_btn'))}</button>
        <div style="text-align:center;flex:1;min-width:0">
          <h2 class="class-select-title">${escapeHtml(t('class.select_title'))}</h2>
          <p class="class-select-sub">${escapeHtml(t('class.select_subtitle'))}</p>
        </div>
        <div style="display:flex;gap:0.35em">
          ${showFsPrompt ? `<button class="brass-btn" data-action="enter-landscape-fs">⛶</button>` : ''}
          <button class="ghost-btn" data-action="lang">${langLabel}</button>
          <button class="ghost-btn" data-action="mute">${muted ? '🔇' : '🔊'}</button>
        </div>
      </div>
      <div class="class-card-grid">
        ${HERO_CLASS_LIST.map((cls) => {
          const facesHtml = cls.previewFaces
            .map((pf, idx) => {
              const face = buildClassPreviewDieFace(cls.id, idx);
              const key = `${cls.id}:${idx}`;
              const suitClass = pf.isShield ? 'is-shield' : `suit-${pf.suit ?? 'ruby'}`;
              const pipTag = pf.isShield ? `${pf.rank}🛡` : String(pf.rank);
              return `
                <button
                  type="button"
                  class="class-die-face-btn ${suitClass} ${inspectedFaceKey === key ? 'is-inspected' : ''}"
                  data-class-preview-face="${key}"
                  aria-label="${escapeHtml(t(cls.nameKey))} #${idx + 1}"
                >
                  <span class="class-die-cube">
                    <img class="class-die-face-img" src="${renderFaceToDataUrl(face)}" alt="" />
                    <span class="class-die-pip-tag">${pipTag}</span>
                  </span>
                </button>
              `;
            })
            .join('');
          const isSelected = selectedClass === cls.id;
          return `
            <div class="parchment-panel class-card class-theme-${cls.id} ${isSelected ? 'is-selected' : ''}" data-focus-class="${cls.id}" style="--class-accent:${cls.accentColor}">
              <span class="class-selected-pill">✦ ${escapeHtml(t('class.selected_badge'))}</span>
              <div class="class-card-head">
                <span class="class-emblem">${renderHeroSpriteHtml(cls.id, 'full')}</span>
                <div style="min-width:0;text-align:left">
                  <h3 class="class-card-name">${escapeHtml(t(cls.nameKey))}</h3>
                  <div class="class-card-desc">${escapeHtml(t(cls.descKey))}</div>
                </div>
              </div>
              <div class="class-dice-showcase">
                <div class="class-dice-showcase-hd">
                  <span>🎲 ${escapeHtml(t('class.dice_showcase_title'))}</span>
                  <span class="class-dice-hint">🔍 ${escapeHtml(t('class.dice_inspect_hint'))}</span>
                </div>
                <div class="class-preview-faces">${facesHtml}</div>
              </div>
              <button type="button" class="class-start-btn class-btn-${cls.id}" data-select-class="${cls.id}">
                <span class="class-start-btn-inner">⚔ ${escapeHtml(t('class.start_btn'))} · ${escapeHtml(t(cls.nameKey))}</span>
              </button>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

export function renderTopHudHtml(run          , muted         , showFsHighlight = false)         {
  const maxCons = getMaxConsumableSlots(run.equipment);
  const isCombat = run.phase === 'combat';
  const actTitle = t(`common.act${run.act}`);
  const clsDef = HERO_CLASSES[run.heroClass ?? 'warrior'];
  const stageLabel =
    run.stage > MAX_STAGES
      ? t('common.stage_endless', { stage: run.stage })
      : t('common.stage', { stage: run.stage });
  const langLabel = getLocale() === 'zh-TW' ? 'EN' : '繁中';

  const equipHtml = Array.from({ length: MAX_EQUIPMENT_SLOTS })
    .map((_, i) => {
      const eq = run.equipment[i];
      if (!eq) return `<div class="hud-icon-slot empty"><span>⚔</span></div>`;
      return `
        <button class="hud-icon-slot clickable rarity-border-${eq.tier}" data-equip-id="${escapeHtml(eq.id)}" data-hold-equip="${escapeHtml(eq.id)}" title="${escapeHtml(t(eq.nameKey))}">
          ${renderItemIconSvg(eq.id)}
        </button>
      `;
    })
    .join('');

  const consHtml = Array.from({ length: maxCons })
    .map((_, i) => {
      const cons = run.consumables[i];
      if (!cons) return `<div class="hud-icon-slot empty"><span>🧪</span></div>`;
      return `
        <button class="hud-icon-slot clickable rarity-border-${cons.tier} ${isCombat ? 'combat-glow' : ''}" data-cons-id="${escapeHtml(cons.instanceId)}" data-hold-cons="${escapeHtml(cons.id)}" title="${escapeHtml(t(cons.nameKey))}">
          ${renderItemIconSvg(cons.id)}
        </button>
      `;
    })
    .join('');

  const hudHpHtml = renderHpArmorBarHtml(
    'hud-hp-armor',
    run.hp,
    run.maxHp,
    run.shield,
    `<div class="hud-hp-armor-label">♥ ${run.hp}/${run.maxHp}${run.shield > 0 ? ` <span class="armor-inline-val">+${run.shield}🛡</span>` : ''}</div>`,
  );

  return `
    <div class="hud-group">
      <div class="hud-stat hud-class-pill" title="${escapeHtml(t(clsDef.descKey))}">${renderHeroSpriteHtml(clsDef.id, 'avatar', 'hud-hero-avatar')}<span class="hud-legend-text">${escapeHtml(t(clsDef.nameKey))}</span></div>
      <div class="hud-stat" title="${escapeHtml(actTitle)}">${renderPixelStatusIconHtml('stage', 'hud-px-icon')}<span>${escapeHtml(stageLabel)}</span></div>
      ${hudHpHtml}
      <div class="hud-stat hud-reroll-stat" title="${escapeHtml(t('common.rerolls'))}">${renderPixelStatusIconHtml('reroll', 'hud-px-icon')}<span>${run.rerollsLeft}</span></div>
      <div class="hud-stat" style="color:#fde047">${renderPixelStatusIconHtml('gold', 'hud-px-icon')}<span>${run.gold}g</span></div>
    </div>
    <div class="hud-group hud-center">
      <div class="hud-slots" title="${escapeHtml(t('common.equip_slots', { count: run.equipment.length }))}">${equipHtml}</div>
      <div class="hud-slots" title="${escapeHtml(t('common.cons_slots', { count: run.consumables.length, max: maxCons }))}">${consHtml}</div>
    </div>
    <div class="hud-group">
      <button class="hud-legend" data-action="open-elements" title="${escapeHtml(t('elem.legend'))}">🔥🌿💧✨</button>
      <button class="ghost-btn" data-action="open-combos" title="${escapeHtml(t('hud.combos_btn'))}">📜 <span class="hud-deck-full">${escapeHtml(t('hud.combos_btn'))}</span></button>
      <button class="ghost-btn" data-action="open-deck">🎲 <span class="hud-deck-full">${escapeHtml(t('common.deck_view'))}</span><span class="hud-deck-short">${escapeHtml(t('common.deck_short'))}</span></button>
      <button class="ghost-btn" data-action="lang" aria-label="Switch Language">${langLabel}</button>
      <button class="ghost-btn" data-action="mute" aria-label="Toggle Sound">${muted ? '🔇' : '🔊'}</button>
      <button class="ghost-btn ${showFsHighlight ? 'fs-highlight' : ''}" data-action="fullscreen" aria-label="Fullscreen">${showFsHighlight ? `⛶ ${escapeHtml(t('common.fs_banner'))}` : '⛶'}</button>
    </div>
  `;
}

function formatIntentBadgeHtml(intent             , attackBonus        , weakTurns        , stunned         )         {
  if (stunned) {
    return `<span class="intent-badge defend" data-status-tip="stunned" title="${escapeHtml(t('combat.stun_badge'))}">${renderIntentIconSvg('stunned')}<span>0</span></span>`;
  }
  const weakFactor = weakTurns > 0 ? 0.75 : 1;
  const atkVal = Math.max(1, Math.round((intent.value + attackBonus) * weakFactor));
  if (intent.type === 'attack') {
    const label = t('combat.intent.attack', { val: atkVal });
    return `<span class="intent-badge" title="${escapeHtml(label)}">${renderIntentIconSvg('attack')}<span>${atkVal}</span></span>`;
  }
  if (intent.type === 'multi_attack') {
    const hits = intent.hits ?? 2;
    const label = t('combat.intent.multi_attack', { val: atkVal, hits });
    return `<span class="intent-badge" title="${escapeHtml(label)}">${renderIntentIconSvg('multi_attack')}<span>${atkVal}×${hits}</span></span>`;
  }
  if (intent.type === 'shield') {
    const sh = intent.shieldValue ?? 10;
    const label = t('combat.intent.shield', { shield: sh });
    return `<span class="intent-badge defend" title="${escapeHtml(label)}">${renderIntentIconSvg('shield')}<span>+${sh}</span></span>`;
  }
  if (intent.type === 'damage_reduction') {
    const pct = Math.round((intent.damageReductionPct ?? 0.35) * 100);
    const label = t('combat.intent.damage_reduction', { pct });
    return `<span class="intent-badge defend" title="${escapeHtml(label)}">${renderIntentIconSvg('damage_reduction')}<span>-${pct}%</span></span>`;
  }
  if (intent.type === 'buff_attack') {
    const label = t('combat.intent.buff_attack', { val: intent.value });
    return `<span class="intent-badge buff" title="${escapeHtml(label)}">${renderIntentIconSvg('buff_attack')}<span>+${intent.value}</span></span>`;
  }
  const label = t('combat.intent.summon_totem');
  return `<span class="intent-badge summon" title="${escapeHtml(label)}">${renderIntentIconSvg('summon_totem')}<span>🗿</span></span>`;
}

export function renderCombatShellHtml()         {
  return `
    <div class="combat-screen">
      <div id="combat-curse-banner" class="combat-curse-slot"></div>
      <div id="combat-arena" class="combat-arena"></div>
      <div id="combat-player-bar" class="player-status-bar"></div>
      <div class="dice-tray-wrapper">
        <div id="combat-3d-host" class="dice-scene-canvas"></div>
      </div>
      <div id="combat-bottom" class="combat-bottom-bar"></div>
    </div>
  `;
}

export function updateCombatPanelsHtml(
  run          ,
  selectedEnemyId               ,
  altHandMenuOpen = false,
) {
  const combat = run.combat ;
  const livingEnemies = combat.enemies.filter((e) => e.hp > 0);
  const effectiveTargetId =
    livingEnemies.find((e) => e.id === selectedEnemyId)?.id ?? livingEnemies[0]?.id ?? null;

  const handPreview = previewSelectedHand(run, effectiveTargetId);
  const targetPreviewMap = new Map(handPreview?.best.targetPreviews.map((p) => [p.enemyId, p]) ?? []);

  const stageMod = getStageModifier(combat.stageModifierId);
  const curseBannerHtml =
    combat.isBoss && stageMod
      ? `<div class="boss-curse-banner">
           <span class="boss-curse-badge">☠ ${escapeHtml(t('combat.boss_curse_title'))}</span>
           <strong class="boss-curse-name">【${escapeHtml(t(stageMod.nameKey))}】</strong>
           <span class="boss-curse-desc">${escapeHtml(t(stageMod.descKey))}</span>
         </div>`
      : '';

  const arenaHtml = combat.enemies
    .map((enemy) => {
      const isDead = enemy.hp <= 0;
      const isTargeted =
        !isDead &&
        (handPreview?.best.isAoe ||
          handPreview?.best.isSplitAoeThenRandom ||
          enemy.id === effectiveTargetId);
      const dmgPreview = targetPreviewMap.get(enemy.id);

      const enemyBarHtml = renderHpArmorBarHtml(
        'enemy-hp-track',
        enemy.hp,
        enemy.maxHp,
        enemy.shield,
        `<div class="enemy-hp-text"><span>${enemy.hp} / ${enemy.maxHp}</span>${enemy.shield > 0 ? `<span class="armor-inline-val">+${enemy.shield}🛡</span>` : ''}</div>`,
      );

      return `
        <div class="enemy-card ${isTargeted ? 'targeted' : ''} ${isDead ? 'dead' : ''}" data-enemy-id="${escapeHtml(enemy.id)}">
          <div class="enemy-target-arrow" aria-hidden="true">▼</div>
          <div class="enemy-header">
            <span class="enemy-name">${escapeHtml(t(enemy.nameKey))}</span>
            <span class="elem-pill elem-${enemy.element}">${ELEM_ICON[enemy.element]} ${escapeHtml(t(`elem.${enemy.element}`))}</span>
          </div>
          <div class="enemy-art-wrap">
            ${renderEnemySvg(enemy.artworkId, enemy.element, enemy.templateId, enemy.isBoss)}
            ${
              dmgPreview && !isDead
                ? `<div class="enemy-dmg-preview ${dmgPreview.isCountered ? 'crit' : ''}">-${dmgPreview.effectiveDamage}${dmgPreview.isCountered ? ` ×${dmgPreview.counterMult}` : ''}</div>`
                : ''
            }
          </div>
          ${enemyBarHtml}
          <div class="enemy-footer">
            ${formatIntentBadgeHtml(enemy.intent, enemy.attackBonus, enemy.weakTurns, enemy.stunned)}
            <div class="status-badges-row">
              ${enemy.attackBonus > 0 ? `<span class="status-icon-badge tier-4" data-status-tip="attack_bonus" data-status-val="+${enemy.attackBonus}">${renderPixelStatusIconHtml('attack_bonus')}<span>+${enemy.attackBonus}</span></span>` : ''}
              ${enemy.damageReductionTurns > 0 ? `<span class="status-icon-badge tier-2" data-status-tip="damage_reduction" data-status-val="-${Math.round((enemy.damageReductionPct || 0.35) * 100)}%">${renderPixelStatusIconHtml('damage_reduction')}<span>-${Math.round((enemy.damageReductionPct || 0.35) * 100)}%</span></span>` : ''}
              ${enemy.vulnerableTurns > 0 ? `<span class="status-icon-badge tier-3" data-status-tip="vulnerable" data-status-val="${enemy.vulnerableTurns}T">${renderPixelStatusIconHtml('vulnerable')}<span>${escapeHtml(t('combat.vuln_badge', { turns: enemy.vulnerableTurns }))}</span></span>` : ''}
              ${enemy.weakTurns > 0 ? `<span class="status-icon-badge tier-1" data-status-tip="weak" data-status-val="${enemy.weakTurns}T">${renderPixelStatusIconHtml('weak')}<span>${escapeHtml(t('combat.weak_badge', { turns: enemy.weakTurns }))}</span></span>` : ''}
            </div>
          </div>
        </div>
      `;
    })
    .join('');

  const nextComboPct =
    combat.lastComboHandType && combat.comboStreak >= 1
      ? Math.round(COMBO_STEP_BY_HAND[combat.lastComboHandType] * 100)
      : 0;
  const firstComboEl = combat.lastComboElements[0] ?? null;

  const playerBarTrack = renderHpArmorBarHtml(
    'player-hp-track',
    run.hp,
    run.maxHp,
    run.shield,
    `<div class="player-hp-text">♥ ${escapeHtml(t('combat.player_hp_label'))} ${run.hp} / ${run.maxHp}${run.shield > 0 ? ` <span class="armor-inline-val">+${run.shield}🛡</span>` : ''}</div>`,
  );

  const heroCls = run.heroClass ?? 'warrior';
  const playerBarHtml = `
    ${renderHeroSpriteHtml(heroCls, 'avatar', 'combat-hero-avatar')}
    <span class="player-turn-pill">${escapeHtml(t('combat.turn', { turn: combat.turn }))}</span>
    ${playerBarTrack}
    ${combat.chargedNextHand ? `<span class="charge-pill status-clickable" data-status-tip="charged" data-status-val="×1.75">${renderPixelStatusIconHtml('charged')}<span>${escapeHtml(t('combat.charge_active'))}</span></span>` : ''}
    ${
      combat.lastComboHandType && combat.comboStreak >= 1
        ? `<span class="combo-pill status-clickable" data-status-tip="combo" data-status-val="+${nextComboPct}%">${renderPixelStatusIconHtml('combo')}<span>${escapeHtml(
            t('combat.combo_ready', {
              streak: combat.comboStreak,
              hand: t(`hand.${combat.lastComboHandType}`),
              pct: nextComboPct,
            }),
          )}</span></span>`
        : ''
    }
    ${
      firstComboEl && combat.elemComboStreak >= 1
        ? `<span class="elem-combo-pill elem-${firstComboEl} status-clickable" data-status-tip="elem_combo" data-status-val="×${(1 + combat.elemComboStreak * 0.1).toFixed(1)}">${renderPixelStatusIconHtml('elem_combo')}<span>${escapeHtml(
            t('combat.elem_combo_ready', {
              elem: t(`elem.${firstComboEl}`),
              streak: combat.elemComboStreak,
            }),
          )}</span></span>`
        : ''
    }
    ${combat.playerWeakTurns > 0 ? `<span class="status-icon-badge tier-4" data-status-tip="weak" data-status-val="${combat.playerWeakTurns}T">${renderPixelStatusIconHtml('weak')}<span>${escapeHtml(t('combat.weak_badge', { turns: combat.playerWeakTurns }))}</span></span>` : ''}
    ${combat.activeTurnInfusedElements.map((el) => `<span class="elem-pill elem-${el} status-clickable" data-status-tip="infused" data-status-val="${escapeHtml(t(`elem.${el}`))}">${renderPixelStatusIconHtml(`infused_${el}`)}<span>${escapeHtml(t(`elem.${el}`))}</span></span>`).join('')}
  `;

  const maxDice = getMaxPlayableDice(run);
  const rerollLocked = isRerollDisabled(run);
  const chargeLocked = isChargeDisabled(run);
  const selectedCount = combat.selectedDiceIndices.length;
  const canReroll = !rerollLocked && run.rerollsLeft > 0 && selectedCount >= 1 && selectedCount <= 5;
  const canCharge = !chargeLocked && selectedCount <= MAX_CHARGE_HOLD_DICE;
  const canPlay = selectedCount >= 1 && selectedCount <= maxDice;

  let previewInner = `<div style="font-size:0.8em;font-weight:700;color:var(--ink-mid);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escapeHtml(t('combat.hold_hint', { max: maxDice }))}</div>`;
  if (handPreview) {
    const b = handPreview.best;
    const lv = run.handLevels?.[b.handType] ?? 1;
    const countered = b.targetPreviews.find((p) => p.isCountered);
    const hasAlts = handPreview.alternatives.length > 1;
    const popoverHtml =
      hasAlts && altHandMenuOpen
        ? `<div class="alt-hand-popover">
             ${handPreview.alternatives
               .slice(0, 6)
               .map(
                 (alt) => `<button class="alt-chip ${b.handType === alt.handType ? 'active' : ''}" data-alt-hand="${alt.handType}">${escapeHtml(t(`hand.${alt.handType}`))} (⚔${alt.totalEffectiveDamage})</button>`,
               )
               .join('')}
           </div>`
        : '';

    const scopeLabel = b.isSplitAoeThenRandom
      ? t('combat.preview_split_fh')
      : b.isAoe
        ? t('combat.preview_aoe')
        : t('combat.preview_single');

    previewInner = `
      <div class="hand-preview-main">
        <span class="hand-title">${escapeHtml(t(`hand.${b.handType}`))}${lv > 1 ? ` <small style="color:#b45309">Lv.${lv}</small>` : ''}</span>
        ${b.comboMult > 1 ? `<span class="combo-pill active-combo">🔥 ${escapeHtml(t('combat.combo_badge', { streak: b.comboStreakApplied, mult: b.comboMult }))}</span>` : ''}
        ${b.elemComboMult > 1 && b.elemComboElement ? `<span class="elem-combo-pill active-combo elem-${b.elemComboElement}">${ELEM_ICON[b.elemComboElement]} ${escapeHtml(t('combat.elem_combo_badge', { streak: b.elemComboStreakApplied, mult: b.elemComboMult }))}</span>` : ''}
        <span class="preview-stat dmg">${escapeHtml(t('combat.preview_damage', { dmg: b.totalEffectiveDamage }))}</span>
        <span class="preview-stat">${escapeHtml(scopeLabel)}</span>
        ${b.isPiercing ? `<span class="preview-stat">${escapeHtml(t('combat.preview_pierce'))}</span>` : ''}
        ${b.attackElements.map((el) => `<span class="elem-pill elem-${el}">${ELEM_ICON[el]} ${escapeHtml(t(`elem.${el}`))}</span>`).join('')}
        ${countered ? `<span class="preview-stat crit">⚡ ${escapeHtml(t('elem.counter_hit', { mult: countered.counterMult }))}</span>` : ''}
        ${b.shieldGain > 0 ? `<span class="preview-stat shield">${escapeHtml(t('combat.preview_shield', { val: b.shieldGain }))}</span>` : ''}
        ${b.healGain > 0 ? `<span class="preview-stat heal">${escapeHtml(t('combat.preview_heal', { val: b.healGain }))}</span>` : ''}
        ${b.selfDamage > 0 ? `<span class="preview-stat" style="background:#fee2e2;color:#991b1b">⚠ ${escapeHtml(t('combat.preview_self_dmg', { val: b.selfDamage }))}</span>` : ''}
      </div>
      ${hasAlts ? `<button class="alt-toggle-btn ${altHandMenuOpen ? 'open' : ''}" data-action="toggle-alt-hands">⇄ ${escapeHtml(t('combat.alternatives'))}</button>` : ''}
      ${popoverHtml}
    `;
  }

  const bottomHtml = `
    <div class="parchment-panel hand-preview-box">${previewInner}</div>
    <div class="wood-panel combat-actions-box">
      <button class="ghost-btn" data-action="reroll-selected" ${!canReroll ? 'disabled' : ''}>
        ${rerollLocked ? `🔒 ${escapeHtml(t('combat.reroll_locked'))}` : `🎲 ${escapeHtml(t('combat.reroll_selected', { left: run.rerollsLeft }))}`}
      </button>
      <button class="charge-btn" data-action="charge-hold" ${!canCharge ? 'disabled' : ''}>
        ${chargeLocked ? `🔒 ${escapeHtml(t('combat.charge_locked'))}` : `⚡ ${escapeHtml(t('combat.charge_hold', { count: selectedCount }))}`}
      </button>
      <button class="crimson-btn" data-action="play-hand" ${!canPlay ? 'disabled' : ''}>
        ⚔ ${escapeHtml(t('combat.play_hand', { count: selectedCount, max: maxDice }))}
      </button>
    </div>
  `;

  return { curseBannerHtml, arenaHtml, playerBarHtml, bottomHtml };
}

export function renderFaceRewardHtml(
  choices           ,
  pickCount = 1,
  pickedIds           = [],
)         {
  const locale = getLocale();
  const isMulti = pickCount > 1;
  const remaining = Math.max(0, pickCount - pickedIds.length);
  const titleText = isMulti
    ? t('reward.title_multi', { pick: pickCount })
    : t('reward.title');

  return `
    <div class="choice-screen">
      <div style="text-align:center">
        <h2 style="font-family:var(--font-serif);font-size:1.48em;color:var(--brass-bright)">${escapeHtml(titleText)}</h2>
        ${
          isMulti
            ? `<div style="font-size:0.86em;font-weight:800;color:#fde68a;margin-top:0.2em">${escapeHtml(t('reward.pick_progress', { done: pickedIds.length, total: pickCount, left: remaining }))}</div>`
            : `<div style="font-size:0.78em;color:#e6d3b1;margin-top:0.15em">🔍 ${escapeHtml(t('ui.hold_for_details'))}</div>`
        }
      </div>
      <div class="choice-cards-row ${choices.length === 4 ? 'four-cards' : ''}">
        ${choices
          .map((face) => {
            const isPicked = pickedIds.includes(face.id);
            const suitDisplay =
              face.suits.length === 0
                ? escapeHtml(t('suit.silver').slice(0, 2))
                : face.suits.length === 4
                  ? '🌈'
                  : face.suits.map((s) => escapeHtml(t(`suit.${s}`).slice(0, 2))).join('/');
            const chipsHtml = renderEffectChipsHtml(getFaceEffectChips(face, locale));
            return `
          <div class="parchment-panel choice-card ${isPicked ? 'picked' : ''}" data-hold-face-id="${escapeHtml(face.id)}">
            <div style="display:flex;flex-direction:column;gap:0.42em">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <span class="tier-badge tier-${face.tier}">${escapeHtml(t(`common.tier_name_${face.tier}`))}</span>
                <span style="font-size:0.76em;font-weight:700;color:var(--ink-mid)">${suitDisplay}</span>
              </div>
              <div style="display:flex;align-items:center;gap:0.55em">
                <img src="${renderFaceToDataUrl(face)}" alt="${escapeHtml(t(face.nameKey))}" class="face-thumb" style="width:4em;height:4em" />
                <div style="min-width:0">
                  <h3 style="font-family:var(--font-serif);font-size:1.02em">${escapeHtml(t(face.nameKey))}</h3>
                  <div style="font-size:0.76em;color:var(--ink-mid);font-weight:700">${face.ranks.join('/')}${face.isShieldPips ? ' 🛡' : ''}</div>
                </div>
              </div>
              ${chipsHtml}
            </div>
            <button class="${isPicked ? 'crimson-btn' : 'brass-btn'}" data-reward-face-id="${escapeHtml(face.id)}">
              ${isPicked ? escapeHtml(t('reward.selected_tag')) : `✨ ${escapeHtml(t('common.confirm'))}`}
            </button>
          </div>
        `;
          })
          .join('')}
      </div>
    </div>
  `;
}

export function renderEquipRewardHtml(run          )         {
  const locale = getLocale();
  const slotsFull = run.equipment.length >= MAX_EQUIPMENT_SLOTS;
  const pendingItem = run.pendingBossEquipId
    ? run.equipRewards.find((e) => e.id === run.pendingBossEquipId) ?? null
    : null;

  return `
    <div class="choice-screen">
      <div style="text-align:center">
        <h2 style="font-family:var(--font-serif);font-size:1.48em;color:var(--brass-bright)">👑 ${escapeHtml(t('equip_reward.title'))}</h2>
        <p style="font-size:0.8em;color:#e6d3b1;margin-top:0.15em">🔍 ${escapeHtml(t('ui.hold_for_details'))}</p>
        ${slotsFull ? `<div style="font-size:0.82em;color:#fca5a5;font-weight:800;margin-top:0.25em">${escapeHtml(t('equip_reward.full_hint'))}</div>` : ''}
      </div>

      ${
        pendingItem
          ? `
        <div class="parchment-panel boss-replace-strip">
          <div style="font-weight:800;font-size:0.95em;color:#7b1d14">${escapeHtml(t('equip_reward.replace_title'))} → <strong>${escapeHtml(t(pendingItem.nameKey))}</strong></div>
          <div class="boss-replace-grid">
            ${run.equipment
              .map(
                (eq) => `
              <button class="parchment-panel choice-card" style="padding:0.6em" data-replace-equip-id="${escapeHtml(eq.id)}" data-hold-equip="${escapeHtml(eq.id)}">
                <div style="display:flex;align-items:center;gap:0.55em">
                  <div class="shop-icon-stage" style="width:2.8em;height:2.8em">${renderItemIconSvg(eq.id)}</div>
                  <div style="text-align:left;min-width:0">
                    <div style="font-weight:800;font-size:0.9em">${escapeHtml(t(eq.nameKey))}</div>
                    ${renderEffectChipsHtml(getEquipmentEffectChips(eq, locale), true)}
                  </div>
                </div>
              </button>
            `,
              )
              .join('')}
          </div>
          <div style="display:flex;gap:0.6em;justify-content:center;flex-wrap:wrap">
            <button class="ghost-btn" style="color:var(--ink-dark);background:rgba(38,24,15,0.12)" data-action="cancel-boss-replace">${escapeHtml(t('equip_reward.cancel_replace'))}</button>
            <button class="crimson-btn" data-action="skip-boss-equip">🪙 ${escapeHtml(t('equip_reward.skip_gold'))}</button>
          </div>
        </div>
      `
          : `
        <div class="choice-cards-row">
          ${run.equipRewards
            .map(
              (eq) => `
            <div class="parchment-panel choice-card rarity-border-${eq.tier}" data-hold-equip="${escapeHtml(eq.id)}">
              <div style="display:flex;flex-direction:column;gap:0.45em">
                <div style="display:flex;justify-content:space-between;align-items:center">
                  <span class="tier-badge tier-${eq.tier}">${escapeHtml(t(`common.tier_name_${eq.tier}`))}</span>
                </div>
                <div style="display:flex;align-items:center;gap:0.6em">
                  <div class="shop-icon-stage" style="width:3.6em;height:3.6em">${renderItemIconSvg(eq.id)}</div>
                  <h3 style="font-family:var(--font-serif);font-size:1.05em">${escapeHtml(t(eq.nameKey))}</h3>
                </div>
                ${renderEffectChipsHtml(getEquipmentEffectChips(eq, locale))}
              </div>
              <button class="brass-btn" data-boss-equip-id="${escapeHtml(eq.id)}">👑 ${escapeHtml(t('common.confirm'))}</button>
            </div>
          `,
            )
            .join('')}
        </div>
        <button class="ghost-btn" data-action="skip-boss-equip">🪙 ${escapeHtml(t('equip_reward.skip_gold'))}</button>
      `
      }
    </div>
  `;
}

export function renderCustomizeShellHtml()         {
  return `
    <div class="customize-screen">
      <div class="custom-left">
        <div id="custom-dice-tabs" class="dice-tabs"></div>
        <div class="customizer-3d-stage">
          <div id="customizer-3d-host" class="customizer-3d-canvas"></div>
          <div id="custom-3d-hint" style="position:absolute;bottom:0.45em;left:0.65em;right:0.65em;text-align:center;font-size:0.75em;color:#f2dec0;background:rgba(15,9,6,0.72);padding:0.28em 0.55em;border-radius:6px;pointer-events:none"></div>
        </div>
      </div>
      <div id="custom-right" class="parchment-panel custom-right"></div>
    </div>
  `;
}

export function updateCustomizePanelsHtml(draft                ) {
  const locale = getLocale();
  const tabsHtml = draft.dice
    .map(
      (d, idx) =>
        `<button class="die-tab-btn ${draft.selectedDieIndex === idx ? 'active' : ''}" data-custom-die="${idx}">🎲 #${idx + 1}</button>`,
    )
    .join('');

  const currentDie = draft.dice[draft.selectedDieIndex] ?? draft.dice[0];
  const activeSlot = currentDie.faces[draft.selectedFaceIndex];
  const selectedTrayFace = draft.tray.find((f) => f.id === draft.selectedTrayFaceId) ?? null;

  const trayHtml =
    draft.tray.length === 0
      ? `<div style="font-size:0.78em;color:var(--ink-mid)">✓ ${escapeHtml(t('custom.tray_empty').split('！')[0])}</div>`
      : `<div class="tray-list">
          ${draft.tray
            .map(
              (face) => `
            <button class="tray-face-card ${draft.selectedTrayFaceId === face.id ? 'selected' : ''}" data-tray-face="${escapeHtml(face.id)}" data-hold-face-id="${escapeHtml(face.id)}">
              <img src="${renderFaceToDataUrl(face)}" alt="${escapeHtml(t(face.nameKey))}" class="face-thumb" />
              <div style="text-align:left;font-size:0.76em;min-width:0">
                <div style="font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><span class="tier-badge tier-${face.tier}" style="margin-right:0.25em">T${face.tier}</span>${escapeHtml(t(face.nameKey))}</div>
                ${renderEffectChipsHtml(getFaceEffectChips(face, locale), true)}
              </div>
            </button>
          `,
            )
            .join('')}
         </div>`;

  const netHtml = currentDie.faces
    .map((face, fIdx) => {
      const isSelected = draft.selectedFaceIndex === fIdx;
      const isSwapSrc =
        draft.swapSource?.dieIndex === draft.selectedDieIndex && draft.swapSource?.faceIndex === fIdx;
      const suitTxt =
        face.suits.length === 0
          ? t('suit.silver').slice(0, 2)
          : face.suits.length === 4
            ? '🌈'
            : face.suits.map((s) => t(`suit.${s}`).slice(0, 1)).join('/');
      return `
        <button class="net-slot-card ${isSelected ? 'active' : ''} ${isSwapSrc ? 'swap-source' : ''}" data-net-face="${fIdx}" data-hold-face-id="${escapeHtml(face.id)}">
          <img src="${renderFaceToDataUrl(face)}" alt="${escapeHtml(t(face.nameKey))}" class="face-thumb" />
          <div style="min-width:0;font-size:0.74em">
            <div style="font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">
              ${face.isStarter ? `🔒 #${fIdx + 1}` : `✨ ${escapeHtml(t(face.nameKey))}`}
            </div>
            <div style="color:var(--ink-mid)">${face.ranks.join('/')}${face.isShieldPips ? '🛡' : ''} · ${escapeHtml(suitTxt)}</div>
          </div>
        </button>
      `;
    })
    .join('');

  const swapBtnLabel = draft.swapSource
    ? draft.swapSource.dieIndex === draft.selectedDieIndex &&
      draft.swapSource.faceIndex === draft.selectedFaceIndex
      ? t('custom.swap_cancel')
      : `⇄ ${t('custom.swap_here')}`
    : `⇄ ${t('custom.swap_btn')}`;

  const rightHtml = `
    <div style="display:flex;justify-content:space-between;align-items:center">
      <h2 style="font-family:var(--font-serif);font-size:1.18em">${escapeHtml(t('custom.title'))}</h2>
      <div style="display:flex;gap:0.4em">
        <button class="ghost-btn" style="color:var(--ink-dark);background:rgba(38,24,15,0.1)" data-action="reset-draft">↺ ${escapeHtml(t('custom.reset_btn'))}</button>
        <button class="crimson-btn" data-action="finish-customize">✓ ${escapeHtml(t('custom.finish_btn'))}</button>
      </div>
    </div>
    ${draft.lastErrorKey ? `<div class="drawback-box">${escapeHtml(t(draft.lastErrorKey))}</div>` : ''}
    <div style="padding:0.42em 0.58em;border-radius:6px;background:rgba(38,24,15,0.1);border:1px solid rgba(125,83,24,0.35)">
      <div style="font-size:0.78em;font-weight:800;margin-bottom:0.3em;color:#7b1d14">${escapeHtml(t('custom.tray_title'))}</div>
      ${trayHtml}
    </div>
    <div>
      <div style="font-size:0.8em;font-weight:800;margin-bottom:0.28em">${escapeHtml(t('custom.net_title', { idx: draft.selectedDieIndex + 1 }))} · 🔍 ${escapeHtml(t('ui.hold_for_details'))}</div>
      <div class="net-grid">${netHtml}</div>
    </div>
    <div class="face-compare-card">
      <div class="face-compare-cols">
        <div class="face-compare-slot current" data-hold-face-id="${escapeHtml(activeSlot.id)}">
          <div class="face-compare-label">${escapeHtml(t('custom.compare_old'))}</div>
          <div style="display:flex;align-items:center;gap:0.42em">
            <img src="${renderFaceToDataUrl(activeSlot)}" alt="${escapeHtml(t(activeSlot.nameKey))}" class="face-thumb" style="width:2.7em;height:2.7em" />
            <div style="min-width:0;font-size:0.76em">
              <div style="font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${activeSlot.isStarter ? `🔒 ${escapeHtml(t(activeSlot.nameKey))}` : `✨ ${escapeHtml(t(activeSlot.nameKey))}`}</div>
              ${renderEffectChipsHtml(getFaceEffectChips(activeSlot, locale), true)}
            </div>
          </div>
        </div>
        ${
          selectedTrayFace
            ? `<div class="face-compare-arrow" aria-hidden="true">➔</div>
               <div class="face-compare-slot incoming" data-hold-face-id="${escapeHtml(selectedTrayFace.id)}">
                 <div class="face-compare-label new-tag">${escapeHtml(t('custom.compare_new'))}</div>
                 <div style="display:flex;align-items:center;gap:0.42em">
                   <img src="${renderFaceToDataUrl(selectedTrayFace)}" alt="${escapeHtml(t(selectedTrayFace.nameKey))}" class="face-thumb" style="width:2.7em;height:2.7em" />
                   <div style="min-width:0;font-size:0.76em">
                     <div style="font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><span class="tier-badge tier-${selectedTrayFace.tier}" style="margin-right:0.2em">T${selectedTrayFace.tier}</span>${escapeHtml(t(selectedTrayFace.nameKey))}</div>
                     ${renderEffectChipsHtml(getFaceEffectChips(selectedTrayFace, locale), true)}
                   </div>
                 </div>
               </div>`
            : ''
        }
      </div>
      <div class="face-compare-actions">
        ${selectedTrayFace ? `<button class="brass-btn" data-action="install-tray">⬇ ${escapeHtml(t('custom.install_here'))}</button>` : ''}
        <button class="ghost-btn" style="color:var(--ink-dark);background:rgba(38,24,15,0.12)" data-action="swap-face">${escapeHtml(swapBtnLabel)}</button>
      </div>
    </div>
  `;

  return { tabsHtml, rightHtml, hintText: t('custom.hint') };
}

export function renderRouteSelectHtml(run          )         {
  const options = run.routeOptions;
  const actMap = run.actMap;

  if (!actMap) {
    return `
      <div class="choice-screen">
        <div style="text-align:center">
          <div style="font-size:0.82em;color:var(--brass-mid);font-weight:700">Stage ${run.stage} → ${run.stage + 1}</div>
          <h2 style="font-family:var(--font-serif);font-size:1.55em;color:var(--brass-bright)">${escapeHtml(t('route.title'))}</h2>
        </div>
        <div class="choice-cards-row ${options.length === 1 ? 'single-card' : ''}">
          ${options
            .map(
              (opt) => `
            <div class="parchment-panel choice-card">
              <div style="display:flex;flex-direction:column;gap:0.5em">
                <div style="font-size:2.2em;text-align:center">${ROUTE_ICON[opt.type]}</div>
                <h3 style="font-family:var(--font-serif);font-size:1.15em;text-align:center">${escapeHtml(t(opt.titleKey))}</h3>
                <p style="font-size:0.88em;line-height:1.45;color:var(--ink-mid);text-align:center">${escapeHtml(t(opt.descKey))}</p>
              </div>
              <button class="${opt.type === 'boss' || opt.type === 'elite' ? 'crimson-btn' : 'brass-btn'}" data-route-id="${escapeHtml(opt.id)}">
                ${escapeHtml(t('common.continue'))} →
              </button>
            </div>
          `,
            )
            .join('')}
        </div>
      </div>
    `;
  }

  const nextStage = run.stage + 1;
  const selectableMap = new Map(options.map((o) => [o.id, o]));
  const visitedSet = new Set(actMap.visitedNodeIds);
  const nodeById = new Map(actMap.nodes.map((n) => [n.id, n]));

  // Compute future reachable set from selectable frontier
  const reachableSet = new Set        ();
  const bfsQueue = options.map((o) => o.id);
  while (bfsQueue.length > 0) {
    const curId = bfsQueue.shift() ;
    if (reachableSet.has(curId)) continue;
    reachableSet.add(curId);
    const curNode = nodeById.get(curId);
    if (curNode) {
      for (const nId of curNode.nextIds) {
        if (!reachableSet.has(nId)) bfsQueue.push(nId);
      }
    }
  }

  const stageCols = Array.from({ length: STAGES_PER_ACT }, (_, cIdx) => {
    const stage = actMap.startStage + cIdx;
    const nodes = actMap.nodes
      .filter((n) => n.stage === stage)
      .sort((a, b) => a.lane - b.lane);
    return { col: cIdx, stage, nodes };
  });

  const coordsMap = new Map                                  ();
  for (const colObj of stageCols) {
    const x = 100 + colObj.col * 200;
    const count = colObj.nodes.length;
    for (const node of colObj.nodes) {
      const y = count <= 1 ? 150 : (node.lane + 0.5) * 75;
      coordsMap.set(node.id, { x, y });
    }
  }

  const edgesSvg           = [];
  for (const node of actMap.nodes) {
    const from = coordsMap.get(node.id);
    if (!from) continue;
    for (const nextId of node.nextIds) {
      const to = coordsMap.get(nextId);
      if (!to) continue;
      const isVisitedEdge = visitedSet.has(node.id) && visitedSet.has(nextId);
      const isActiveEdge = node.id === actMap.currentNodeId && selectableMap.has(nextId);
      const cls = isActiveEdge ? 'active-edge' : isVisitedEdge ? 'visited-edge' : 'future-edge';
      const cx = (from.x + to.x) * 0.5;
      edgesSvg.push(
        `<path class="roadmap-edge ${cls}" d="M${from.x} ${from.y} C${cx} ${from.y}, ${cx} ${to.y}, ${to.x} ${to.y}" />`,
      );
    }
  }

  const headersHtml = stageCols
    .map((colObj) => {
      const isNextCol = colObj.stage === nextStage;
      return `<div class="roadmap-stage-hd ${isNextCol ? 'next-stage' : ''}">${escapeHtml(t('roadmap.stage_col', { stage: colObj.stage }))}</div>`;
    })
    .join('');

  const colsHtml = stageCols
    .map((colObj) => {
      const isSingle = colObj.nodes.length <= 1;
      const nodesHtml = colObj.nodes
        .map((node) => {
          const isSelectable = selectableMap.has(node.id);
          const isCurrent = actMap.currentNodeId === node.id;
          const isVisited = visitedSet.has(node.id);
          const isReachableFuture = reachableSet.has(node.id);
          const icon = ROUTE_ICON[node.type];
          const title = t(node.titleKey);
          const desc = t(node.descKey);
          const dangerCls = node.type === 'boss' || node.type === 'elite' ? 'node-danger' : '';
          const laneCls = isSingle ? 'single-lane' : '';
          const laneStyle = isSingle ? '' : `style="grid-row:${node.lane + 1}"`;
          const mod = getStageModifier(node.stageModifierId);
          const modBadgeHtml = mod
            ? `<div class="roadmap-mod-tag" title="${escapeHtml(t(mod.descKey))}">⚠ ${escapeHtml(t(mod.nameKey))}</div>`
            : '';

          if (isSelectable) {
            return `
              <button class="roadmap-node selectable ${dangerCls} ${laneCls}" ${laneStyle} data-route-id="${escapeHtml(node.id)}">
                <div class="roadmap-node-top">
                  <span class="roadmap-node-icon">${icon}</span>
                  <span class="roadmap-node-title">${escapeHtml(title)}</span>
                </div>
                ${modBadgeHtml}
                <div class="roadmap-node-desc">${escapeHtml(mod ? t(mod.descKey) : desc)}</div>
              </button>
            `;
          }

          if (isCurrent) {
            return `
              <div class="roadmap-node current ${dangerCls} ${laneCls}" ${laneStyle}>
                <div class="roadmap-node-top">
                  <span class="roadmap-node-icon">📍</span>
                  <span class="roadmap-node-title">${escapeHtml(title)}</span>
                </div>
                <div class="roadmap-node-tag">${icon}</div>
              </div>
            `;
          }

          if (isVisited) {
            return `
              <div class="roadmap-node visited ${laneCls}" ${laneStyle}>
                <div class="roadmap-node-top">
                  <span class="roadmap-node-icon">✓</span>
                  <span class="roadmap-node-title">${escapeHtml(title)}</span>
                </div>
                <div class="roadmap-node-tag">${escapeHtml(t('roadmap.visited'))}</div>
              </div>
            `;
          }

          return `
            <div class="roadmap-node future ${dangerCls} ${laneCls} ${!isReachableFuture ? 'unreachable' : ''}" ${laneStyle}>
              <div class="roadmap-node-top">
                <span class="roadmap-node-icon">${icon}</span>
                <span class="roadmap-node-title">${escapeHtml(title)}</span>
              </div>
              ${modBadgeHtml}
            </div>
          `;
        })
        .join('');

      return `<div class="roadmap-col">${nodesHtml}</div>`;
    })
    .join('');

  const unmappedOpts = options.filter((o) => !actMap.nodes.some((n) => n.id === o.id));
  const fallbackHtml =
    unmappedOpts.length > 0
      ? `<div style="display:flex;gap:0.5em;justify-content:center;flex-wrap:wrap">
           ${unmappedOpts
             .map(
               (o) =>
                 `<button class="brass-btn" data-route-id="${escapeHtml(o.id)}">${ROUTE_ICON[o.type]} ${escapeHtml(t(o.titleKey))}</button>`,
             )
             .join('')}
         </div>`
      : '';

  return `
    <div class="roadmap-screen">
      <div class="roadmap-header">
        <div class="roadmap-acts">
          ${([1, 2, 3]         )
            .map(
              (a) =>
                `<span class="roadmap-act-pill ${run.act === a ? 'active' : run.act > a ? 'done' : ''}">${escapeHtml(t(`common.act${a}`))}</span>`,
            )
            .join('')}
        </div>
        <h2 class="roadmap-title">${escapeHtml(t('roadmap.title'))}</h2>
        <div class="roadmap-hint">${escapeHtml(t('roadmap.hint'))}</div>
      </div>
      <div class="wood-panel roadmap-board">
        <div id="roadmap-scroll-wrap" class="roadmap-scroll-wrap">
          <div class="roadmap-track">
            <div class="roadmap-stage-headers">${headersHtml}</div>
            <div class="roadmap-grid-wrap">
              <svg class="roadmap-svg" viewBox="0 0 ${STAGES_PER_ACT * 200} 300" preserveAspectRatio="none" aria-hidden="true">
                ${edgesSvg.join('')}
              </svg>
              <div class="roadmap-cols">${colsHtml}</div>
            </div>
          </div>
        </div>
      </div>
      ${fallbackHtml}
    </div>
  `;
}

export function renderShopHtml(run          )         {
  const locale = getLocale();
  const shop = run.shop ;
  const maxCons = getMaxConsumableSlots(run.equipment);
  const equipFull = run.equipment.length >= MAX_EQUIPMENT_SLOTS;
  const consFull = run.consumables.length >= maxCons;
  const isFree = shop.freeRerollsRemaining > 0;
  const tomes = shop.tomeOffers ?? [];

  return `
    <div class="shop-screen">
      <div class="scene-hero-bar">
        <div class="scene-banner-svg">${renderShopSceneSvg()}</div>
        <div style="flex:1;min-width:0">
          <h2 style="font-family:var(--font-serif);font-size:1.18em;color:var(--brass-bright)">⛺ ${escapeHtml(t('shop.title'))}</h2>
          <p style="font-size:0.75em;color:#f5d593;font-weight:700">🔍 ${escapeHtml(t('shop.hold_hint'))}</p>
        </div>
        <div style="display:flex;gap:0.42em;flex-shrink:0">
          <button class="brass-btn" data-action="reroll-shop" ${!isFree && run.gold < shop.rerollCost ? 'disabled' : ''}>
            🎲 ${escapeHtml(isFree ? t('shop.reroll_free') : t('shop.reroll', { cost: shop.rerollCost }))}
          </button>
          <button class="crimson-btn" data-action="leave-shop">${escapeHtml(t('shop.leave'))} →</button>
        </div>
      </div>

      <div class="shop-shelves-split">
        <div class="shop-shelf-box">
          <div class="shop-shelf-title"><span>${escapeHtml(t('shop.equip_section'))}</span></div>
          <div class="shop-grid">
            ${shop.equipmentOffers
              .map((item, idx) => {
                if (!item) {
                  return `<div class="wood-panel shop-icon-card sold"><span>${escapeHtml(t('shop.sold_out'))}</span></div>`;
                }
                const canBuy = !equipFull && run.gold >= item.price;
                const btnLabel = equipFull
                  ? t('shop.slot_full')
                  : run.gold < item.price
                    ? t('shop.no_gold')
                    : `🪙 ${item.price}g`;
                return `
                  <div class="parchment-panel shop-icon-card rarity-border-${item.tier}" data-hold-equip="${escapeHtml(item.id)}">
                    <span class="tier-badge tier-${item.tier}">${escapeHtml(t(`common.tier_name_${item.tier}`))}</span>
                    <div class="shop-icon-stage">${renderItemIconSvg(item.id)}</div>
                    <div class="shop-card-name">${escapeHtml(t(item.nameKey))}</div>
                    ${renderEffectChipsHtml(getEquipmentEffectChips(item, locale), true)}
                    <button class="brass-btn" style="width:100%;padding:0.28em 0.38em;font-size:0.78em" data-buy-equip="${idx}" ${!canBuy ? 'disabled' : ''}>${escapeHtml(btnLabel)}</button>
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>

        <div class="shop-shelf-box">
          <div class="shop-shelf-title"><span>${escapeHtml(t('shop.cons_section', { max: maxCons }))}</span></div>
          <div class="shop-grid">
            ${shop.consumableOffers
              .map((item, idx) => {
                if (!item) {
                  return `<div class="wood-panel shop-icon-card sold"><span>${escapeHtml(t('shop.sold_out'))}</span></div>`;
                }
                const canBuy = !consFull && run.gold >= item.price;
                const btnLabel = consFull
                  ? t('shop.slot_full')
                  : run.gold < item.price
                    ? t('shop.no_gold')
                    : `🪙 ${item.price}g`;
                return `
                  <div class="parchment-panel shop-icon-card rarity-border-${item.tier}" data-hold-cons="${escapeHtml(item.id)}">
                    <span class="tier-badge tier-${item.tier}">${escapeHtml(t(`common.tier_name_${item.tier}`))}</span>
                    <div class="shop-icon-stage">${renderItemIconSvg(item.id)}</div>
                    <div class="shop-card-name">${escapeHtml(t(item.nameKey))}</div>
                    ${renderEffectChipsHtml(getConsumableEffectChips(item, locale), true)}
                    <button class="brass-btn" style="width:100%;padding:0.28em 0.38em;font-size:0.78em" data-buy-cons="${idx}" ${!canBuy ? 'disabled' : ''}>${escapeHtml(btnLabel)}</button>
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>
      </div>

      ${
        tomes.length > 0
          ? `<div class="shop-shelf-box">
               <div class="shop-shelf-title"><span>${escapeHtml(t('shop.tome_section'))}</span></div>
               <div class="shop-tome-grid">
                 ${tomes
                   .map((tome, idx) => {
                     if (!tome) {
                       return `<div class="wood-panel shop-tome-card" style="opacity:0.42;justify-content:center">${escapeHtml(t('shop.sold_out'))}</div>`;
                     }
                     const curLv = run.handLevels?.[tome] ?? 1;
                     const step = HAND_LEVEL_DAMAGE_STEP[tome];
                     const price = getSkillTomePrice(tome);
                     const canBuy = run.gold >= price;
                     return `
                       <div class="parchment-panel shop-tome-card rarity-border-2">
                         <div class="shop-tome-info">
                           <div class="shop-tome-name">📜 ${escapeHtml(t(`hand.${tome}`))}</div>
                           <div class="shop-tome-lvl">Lv.${curLv}→${curLv + 1} (+${step}⚔)</div>
                         </div>
                         <button class="brass-btn" style="padding:0.28em 0.6em;font-size:0.78em" data-buy-tome="${idx}" ${!canBuy ? 'disabled' : ''}>
                           ${canBuy ? `🪙 ${price}g` : escapeHtml(t('shop.no_gold'))}
                         </button>
                       </div>
                     `;
                   })
                   .join('')}
               </div>
             </div>`
          : ''
      }
    </div>
  `;
}

export function renderRestHtml(run          )         {
  const healMult = computeHealMultiplier(run.equipment);
  const healAmt = Math.max(1, Math.round(Math.round(run.maxHp * 0.5) * healMult));

  return `
    <div class="shop-screen">
      <div class="scene-hero-bar">
        <div class="scene-banner-svg">${renderRestHearthSvg()}</div>
        <div style="flex:1;min-width:0">
          <h2 style="font-family:var(--font-serif);font-size:1.18em;color:var(--brass-bright)">🔥 ${escapeHtml(t('rest.title'))}</h2>
          <p style="font-size:0.75em;color:#e6d3b1;margin-top:0.12em">${escapeHtml(t('rest.subtitle'))}</p>
        </div>
        <button class="crimson-btn" style="flex-shrink:0" data-action="leave-rest">${escapeHtml(t('rest.leave'))} →</button>
      </div>

      <div class="rest-grid-3">
        <div class="parchment-panel rest-station-card rarity-border-1">
          <div class="rest-station-emblem">🛌</div>
          <div>
            <h3 style="font-family:var(--font-serif);font-size:1.05em">${escapeHtml(t('rest.heal50.title'))}</h3>
            ${renderEffectChipsHtml([{ label: `♥ +${healAmt} (50%)`, kind: 'heal' }])}
          </div>
          <button class="brass-btn" style="width:100%;padding:0.38em 0.5em;font-size:0.86em" data-rest-opt="heal50" ${run.gold < REST_HEAL50_COST ? 'disabled' : ''}>
            🪙 ${REST_HEAL50_COST}g
          </button>
        </div>

        <div class="parchment-panel rest-station-card rarity-border-2">
          <div class="rest-station-emblem">📜</div>
          <div>
            <h3 style="font-family:var(--font-serif);font-size:1.05em">${escapeHtml(t('rest.grind.title'))}</h3>
            ${renderEffectChipsHtml([{ label: `Lv +1 · ⚔↑`, kind: 'dmg' }])}
          </div>
          <button class="brass-btn" style="width:100%;padding:0.38em 0.5em;font-size:0.86em" data-action="open-rest-grind" ${run.gold < REST_GRIND_COST ? 'disabled' : ''}>
            🪙 ${REST_GRIND_COST}g
          </button>
        </div>

        <div class="parchment-panel rest-station-card rarity-border-3">
          <div class="rest-station-emblem">🔨</div>
          <div>
            <h3 style="font-family:var(--font-serif);font-size:1.05em">${escapeHtml(t('rest.forge.title'))}</h3>
            ${renderEffectChipsHtml([{ label: `🔴/🔵/🌿/🛡`, kind: 'util' }])}
          </div>
          <button class="brass-btn" style="width:100%;padding:0.38em 0.5em;font-size:0.86em" data-action="open-rest-forge" ${run.gold < REST_FORGE_COST ? 'disabled' : ''}>
            🪙 ${REST_FORGE_COST}g
          </button>
        </div>
      </div>
    </div>
  `;
}

export function renderEventHtml(event            , gold        )         {
  const bodyHtml = !event.resolvedTextKey
    ? `<div style="display:flex;flex-direction:column;gap:0.5em">
         ${event.choices
           .map((ch) => {
             const cant = ch.requiresGold !== undefined && gold < ch.requiresGold;
             return `
               <button class="brass-btn" data-event-choice="${escapeHtml(ch.id)}" ${cant ? 'disabled' : ''} style="justify-content:space-between;padding:0.65em 1em;text-align:left">
                 <span>
                   <strong>${escapeHtml(t(ch.labelKey))}</strong>
                   <span style="display:block;font-size:0.84em;font-weight:500;opacity:0.85">${escapeHtml(t(ch.descKey))}</span>
                 </span>
                 ${ch.requiresGold ? `<span>🪙 ${ch.requiresGold}g</span>` : `<span>→</span>`}
               </button>
             `;
           })
           .join('')}
       </div>`
    : `<div style="display:flex;justify-content:flex-end">
         <button class="crimson-btn" data-action="leave-event">${escapeHtml(t('common.continue'))} →</button>
       </div>`;

  return `
    <div class="choice-screen">
      <div class="parchment-panel" style="width:min(42em,94%);padding:1.2em 1.5em;display:flex;flex-direction:column;gap:0.85em">
        <div style="display:flex;align-items:center;gap:0.6em">
          <span style="font-size:1.8em">📜</span>
          <h2 style="font-family:var(--font-serif);font-size:1.4em">${escapeHtml(t(event.titleKey))}</h2>
        </div>
        <p style="font-size:0.95em;line-height:1.55;color:var(--ink-mid)">
          ${escapeHtml(event.resolvedTextKey ? t(event.resolvedTextKey) : t(event.descKey))}
        </p>
        ${bodyHtml}
      </div>
    </div>
  `;
}

export function renderRunEndHtml(run          , isVictory         )         {
  return `
    <div class="choice-screen">
      <div class="parchment-panel" style="width:min(40em,94%);padding:1.3em 1.6em;display:flex;flex-direction:column;align-items:center;gap:0.9em;text-align:center">
        <div style="font-size:2.6em">${isVictory ? '👑' : '💀'}</div>
        <h2 style="font-family:var(--font-serif);font-size:1.65em">${escapeHtml(isVictory ? t('end.victory_title') : t('end.defeat_title'))}</h2>
        <p style="font-size:0.94em;line-height:1.5;color:var(--ink-mid)">${escapeHtml(isVictory ? t('end.victory_desc') : t('end.defeat_desc', { stage: run.stage }))}</p>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:0.55em;width:100%;padding:0.7em;border-radius:8px;background:rgba(38,24,15,0.08)">
          <div><div style="font-size:0.76em;color:var(--ink-mid)">${escapeHtml(t('end.stats.stages'))}</div><strong style="font-size:1.15em">${run.stats.stagesCleared}</strong></div>
          <div><div style="font-size:0.76em;color:var(--ink-mid)">${escapeHtml(t('end.stats.enemies'))}</div><strong style="font-size:1.15em">${run.stats.enemiesDefeated}</strong></div>
          <div><div style="font-size:0.76em;color:var(--ink-mid)">${escapeHtml(t('end.stats.hands'))}</div><strong style="font-size:1.15em">${run.stats.handsPlayed}</strong></div>
          <div><div style="font-size:0.76em;color:var(--ink-mid)">${escapeHtml(t('end.stats.max_dmg'))}</div><strong style="font-size:1.15em">${run.stats.highestSingleHandDamage}</strong></div>
          <div><div style="font-size:0.76em;color:var(--ink-mid)">${escapeHtml(t('end.stats.faces'))}</div><strong style="font-size:1.15em">${run.stats.facesCustomized}</strong></div>
          <div><div style="font-size:0.76em;color:var(--ink-mid)">${escapeHtml(t('end.stats.gold'))}</div><strong style="font-size:1.15em">${run.stats.goldSpent}g</strong></div>
        </div>
        <div style="display:flex;gap:0.75em;flex-wrap:wrap;justify-content:center">
          ${isVictory ? `<button class="brass-btn" data-action="enter-endless">♾ ${escapeHtml(t('end.enter_endless'))}</button>` : ''}
          <button class="crimson-btn" data-action="restart-run">🎲 ${escapeHtml(t('end.restart'))}</button>
        </div>
      </div>
    </div>
  `;
}

// === MODALS ===
function formatFaceShortLabel(face         )         {
  if (!face.isStarter) return escapeHtml(t(face.nameKey));
  const suitStr =
    face.suits.length === 0
      ? t('suit.silver').slice(0, 2)
      : t(`suit.${face.suits[0]}`).slice(0, 2);
  return `${face.ranks[0]}${face.isShieldPips ? '🛡' : ''} · ${escapeHtml(suitStr)}`;
}

export function renderHelpModalHtml()         {
  return `
    <div class="modal-backdrop" data-action="close-modal">
      <div class="parchment-panel modal-card" data-stop-prop="1">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <h2 style="font-family:var(--font-serif)">${escapeHtml(t('help.title'))}</h2>
          <button class="brass-btn" data-action="close-modal">${escapeHtml(t('common.close'))}</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:0.65em;font-size:0.9em;line-height:1.5">
          <div><strong>${escapeHtml(t('help.sec1_t'))}</strong><p>${escapeHtml(t('help.sec1_b'))}</p></div>
          <div><strong>${escapeHtml(t('help.sec2_t'))}</strong><p>${escapeHtml(t('help.sec2_b'))}</p></div>
          <div><strong>${escapeHtml(t('help.sec3_t'))}</strong><p>${escapeHtml(t('help.sec3_b'))}</p></div>
          <div><strong>${escapeHtml(t('help.sec4_t'))}</strong><p>${escapeHtml(t('help.sec4_b'))}</p></div>
        </div>
      </div>
    </div>
  `;
}

export function renderElementChartModalHtml()         {
  return `
    <div class="modal-backdrop" data-action="close-modal">
      <div class="parchment-panel modal-card" style="width:min(44em,94%)" data-stop-prop="1">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <h2 style="font-family:var(--font-serif)">🔥 ${escapeHtml(t('elem_chart.title'))}</h2>
          <button class="brass-btn" data-action="close-modal">${escapeHtml(t('common.close'))}</button>
        </div>
        <div class="elem-chart-grid">
          <div class="elem-rule-box">
            <div style="font-size:1.15em;font-weight:900;margin-bottom:0.25em">🔥 ➔ 🌿 ➔ 💧 ➔ 🔥</div>
            <div>${escapeHtml(t('elem_chart.cycle'))}</div>
          </div>
          <div class="elem-rule-box">
            <div style="font-size:1.15em;font-weight:900;margin-bottom:0.25em">✨ ✨ ➔ 💀 💀</div>
            <div>${escapeHtml(t('elem_chart.light'))}</div>
          </div>
          <div class="elem-rule-box">
            <div style="font-size:1.05em;font-weight:900;margin-bottom:0.25em">💎 + 🛡 = ✅</div>
            <div>${escapeHtml(t('elem_chart.forming'))}</div>
            <div style="margin-top:0.25em">${escapeHtml(t('elem_chart.shield_rule'))}</div>
          </div>
          <div class="elem-rule-box">
            <div style="font-size:1.05em;font-weight:900;margin-bottom:0.25em">⚡ ×1.1 / ×1.2 · ×1.75</div>
            <div>${escapeHtml(t('elem_chart.streak'))}</div>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderComboTableModalHtml(run          )         {
  return `
    <div class="modal-backdrop" data-action="close-modal">
      <div class="parchment-panel modal-card" style="width:min(48em,95%)" data-stop-prop="1">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <h2 style="font-family:var(--font-serif)">📜 ${escapeHtml(t('combo_table.title'))}</h2>
          <button class="brass-btn" data-action="close-modal">${escapeHtml(t('common.close'))}</button>
        </div>
        <div class="combo-table-wrap">
          <table class="combo-table">
            <thead>
              <tr>
                <th>${escapeHtml(t('combo_table.col_skill'))}</th>
                <th>${escapeHtml(t('combo_table.col_pattern'))}</th>
                <th>${escapeHtml(t('combo_table.col_dmg'))}</th>
                <th>${escapeHtml(t('combo_table.col_step'))}</th>
                <th>${escapeHtml(t('combo_table.col_fx'))}</th>
              </tr>
            </thead>
            <tbody>
              ${POKER_HAND_ORDER.map((ht) => {
                const h = POKER_HANDS[ht];
                const lv = run.handLevels?.[h.type] ?? 1;
                const stepDmg = HAND_LEVEL_DAMAGE_STEP[h.type];
                const curDmg = h.baseDamage + (lv - 1) * stepDmg;
                const streakPct = Math.round(COMBO_STEP_BY_HAND[h.type] * 100);
                return `
                    <tr>
                      <td>
                        <strong>${escapeHtml(t(`hand.${h.type}`))}</strong>
                        <span class="combo-lv-pill">Lv.${lv}</span>
                      </td>
                      <td>${escapeHtml(t(`hand.pattern.${h.type}`))}</td>
                      <td><strong>${curDmg}</strong>${lv > 1 ? ` <span style="color:#b45309;font-size:0.85em">(+${(lv - 1) * stepDmg})</span>` : ''}</td>
                      <td>+${streakPct}%</td>
                      <td>${escapeHtml(t(`hand.desc.${h.type}`))}</td>
                    </tr>
                  `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

export function renderRestSkillGrindModalHtml(run          )         {
  const canAfford = run.gold >= REST_GRIND_COST;
  return `
    <div class="modal-backdrop" data-action="close-modal">
      <div class="parchment-panel modal-card" style="width:min(44em,94%)" data-stop-prop="1">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <h3 style="font-family:var(--font-serif)">${escapeHtml(t('rest.grind_modal_title'))}</h3>
          <button class="ghost-btn" style="color:var(--ink-dark)" data-action="close-modal">${escapeHtml(t('common.cancel'))}</button>
        </div>
        <div class="grind-grid">
          ${[...POKER_HAND_ORDER]
            .reverse()
            .map((ht) => {
              const h = POKER_HANDS[ht];
              const lv = run.handLevels?.[h.type] ?? 1;
              const step = HAND_LEVEL_DAMAGE_STEP[h.type];
              const cur = h.baseDamage + (lv - 1) * step;
              return `
                <button class="brass-btn" data-grind-hand="${h.type}" ${!canAfford ? 'disabled' : ''} style="justify-content:space-between;padding:0.45em 0.7em">
                  <span><strong>${escapeHtml(t(`hand.${h.type}`))}</strong> <span class="combo-lv-pill">Lv.${lv}→${lv + 1}</span></span>
                  <span>⚔ ${cur} → ${cur + step} (🪙${REST_GRIND_COST}g)</span>
                </button>
              `;
            })
            .join('')}
        </div>
      </div>
    </div>
  `;
}

export function renderRestForgeModalHtml(
  run          ,
  selectedDieIdx        ,
  selectedFaceIdx        ,
)         {
  const die = run.dice[selectedDieIdx] ?? run.dice[0];
  const face = die.faces[selectedFaceIdx] ?? die.faces[0];
  const canForge = face.isStarter && run.gold >= REST_FORGE_COST;

  return `
    <div class="modal-backdrop" data-action="close-modal">
      <div class="parchment-panel modal-card" style="width:min(42em,94%)" data-stop-prop="1">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <h3 style="font-family:var(--font-serif)">${escapeHtml(t('rest.forge_modal_title'))}</h3>
          <button class="ghost-btn" style="color:var(--ink-dark)" data-action="close-modal">${escapeHtml(t('common.cancel'))}</button>
        </div>
        <div>
          <div style="font-size:0.82em;font-weight:800;margin-bottom:0.25em">${escapeHtml(t('rest.forge_pick_die'))}</div>
          <div class="forge-die-tabs">
            ${run.dice
              .map(
                (d, idx) =>
                  `<button class="die-tab-btn ${idx === die.index ? 'active' : ''}" data-forge-die="${idx}">🎲 #${idx + 1}</button>`,
              )
              .join('')}
          </div>
        </div>
        <div>
          <div style="font-size:0.82em;font-weight:800;margin-bottom:0.25em">${escapeHtml(t('rest.forge_pick_face'))}</div>
          <div class="forge-face-grid">
            ${die.faces
              .map((f, fIdx) => {
                const isActive = fIdx === selectedFaceIdx;
                return `
                  <button class="hold-die-face ${isActive ? 'active-face' : ''}" data-forge-face="${fIdx}" ${!f.isStarter ? 'disabled style="opacity:0.42"' : ''}>
                    <img src="${renderFaceToDataUrl(f)}" alt="${escapeHtml(t(f.nameKey))}" class="face-thumb" />
                    <span style="font-weight:800;line-height:1.15">${formatFaceShortLabel(f)}</span>
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>
        <div>
          <div style="font-size:0.82em;font-weight:800;margin-bottom:0.25em">${escapeHtml(t('rest.forge_pick_target'))}</div>
          <div class="forge-target-row">
            <button class="brass-btn" data-forge-apply="ruby" ${!canForge ? 'disabled' : ''}>${escapeHtml(t('rest.forge_to_ruby'))}</button>
            <button class="brass-btn" data-forge-apply="sapphire" ${!canForge ? 'disabled' : ''}>${escapeHtml(t('rest.forge_to_sapphire'))}</button>
            <button class="brass-btn" data-forge-apply="emerald" ${!canForge ? 'disabled' : ''}>${escapeHtml(t('rest.forge_to_emerald'))}</button>
            <button class="brass-btn" data-forge-apply="shield" ${!canForge ? 'disabled' : ''}>${escapeHtml(t('rest.forge_to_shield'))}</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderDeckInspectorModalHtml(dice       , initialDieIndex               )         {
  const displayDice = initialDieIndex !== null && dice[initialDieIndex] ? [dice[initialDieIndex]] : dice;
  return `
    <div class="modal-backdrop" data-action="close-modal">
      <div class="parchment-panel modal-card" data-stop-prop="1">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <h2 style="font-family:var(--font-serif)">${escapeHtml(t('common.deck_view'))}</h2>
          <button class="brass-btn" data-action="close-modal">${escapeHtml(t('common.close'))}</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:0.7em">
          ${displayDice
            .map(
              (die) => `
            <div style="padding:0.5em 0.65em;border-radius:6px;background:rgba(38,24,15,0.08);border:1px solid rgba(125,83,24,0.35)">
              <div style="font-weight:800;margin-bottom:0.35em;font-size:0.9em">
                ${die.isVirtual ? escapeHtml(t('combat.virtual_badge')) : `Dice #${die.index + 1}`}
              </div>
              <div style="display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:0.35em">
                ${die.faces
                  .map(
                    (face) => `
                  <div style="display:flex;flex-direction:column;align-items:center;gap:0.18em;padding:0.25em;border-radius:5px;background:rgba(255,255,255,0.65);font-size:0.72em;text-align:center">
                    <img src="${renderFaceToDataUrl(face, Boolean(die.isVirtual))}" alt="${escapeHtml(t(face.nameKey))}" class="face-thumb" />
                    <span style="font-weight:700;line-height:1.15">
                      ${formatFaceShortLabel(face)}
                    </span>
                  </div>
                `,
                  )
                  .join('')}
              </div>
            </div>
          `,
            )
            .join('')}
        </div>
      </div>
    </div>
  `;
}

export function renderEquipModalHtml(eq               , run          )         {
  const isShop = run.phase === 'shop';
  return `
    <div class="modal-backdrop" data-action="close-modal">
      <div class="parchment-panel modal-card" style="width:min(26em,90%)" data-stop-prop="1">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span class="tier-badge tier-${eq.tier}">${escapeHtml(t(`common.tier_name_${eq.tier}`))}</span>
          <button class="ghost-btn" style="color:var(--ink-dark)" data-action="close-modal">${escapeHtml(t('common.close'))}</button>
        </div>
        <div style="display:flex;align-items:center;gap:0.65em">
          <div class="shop-icon-stage" style="width:3.2em;height:3.2em">${renderItemIconSvg(eq.id)}</div>
          <h3 style="font-family:var(--font-serif)">${escapeHtml(t(eq.nameKey))}</h3>
        </div>
        <p style="font-size:0.92em;line-height:1.45">${escapeHtml(t(eq.descKey))}</p>
        ${eq.drawbackKey ? `<div class="drawback-box">${escapeHtml(t('common.drawback_prefix'))}${escapeHtml(t(eq.drawbackKey))}</div>` : ''}
        ${isShop ? `<button class="crimson-btn" data-sell-equip="${escapeHtml(eq.id)}" ${!canSellEquipment(run, eq.id) ? 'disabled' : ''}>${escapeHtml(t('common.sell_half', { gold: Math.floor(eq.price * 0.5) }))}</button>` : ''}
      </div>
    </div>
  `;
}

export function renderConsumableDetailModalHtml(cons                , run          )         {
  const isCombat = run.phase === 'combat';
  const isShop = run.phase === 'shop';
  return `
    <div class="modal-backdrop" data-action="close-modal">
      <div class="parchment-panel modal-card" style="width:min(26em,90%)" data-stop-prop="1">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span class="tier-badge tier-${cons.tier}">${escapeHtml(t(`common.tier_name_${cons.tier}`))}</span>
          <button class="ghost-btn" style="color:var(--ink-dark)" data-action="close-modal">${escapeHtml(t('common.close'))}</button>
        </div>
        <div style="display:flex;align-items:center;gap:0.65em">
          <div class="shop-icon-stage" style="width:3.2em;height:3.2em">${renderItemIconSvg(cons.id)}</div>
          <h3 style="font-family:var(--font-serif)">${escapeHtml(t(cons.nameKey))}</h3>
        </div>
        <p style="font-size:0.92em;line-height:1.45">${escapeHtml(t(cons.descKey))}</p>
        ${cons.drawbackKey ? `<div class="drawback-box">${escapeHtml(t('common.drawback_prefix'))}${escapeHtml(t(cons.drawbackKey))}</div>` : ''}
        <div style="display:flex;gap:0.5em;justify-content:flex-end">
          ${isCombat ? `<button class="brass-btn" data-use-cons="${escapeHtml(cons.instanceId)}">✨ ${escapeHtml(t('common.use'))}</button>` : ''}
          ${isShop ? `<button class="crimson-btn" data-sell-cons="${escapeHtml(cons.instanceId)}">${escapeHtml(t('common.sell_half', { gold: Math.floor(cons.price * 0.5) }))}</button>` : ''}
        </div>
      </div>
    </div>
  `;
}

export function renderDieHoldPopoverHtml(die     , rolledFaceIndex        )         {
  const activeFace = die.faces[rolledFaceIndex] ?? die.faces[0];
  const displayTier = Math.max(1, Math.min(4, activeFace.tier))                 ;
  return `
    <div class="parchment-panel hold-die-card rarity-border-${displayTier}">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <strong style="font-family:var(--font-serif);font-size:1em">
          ${die.isVirtual ? escapeHtml(t('combat.virtual_badge')) : `🎲 Dice #${die.index + 1}`}
        </strong>
        <span class="tier-badge tier-${displayTier}">${escapeHtml(t(`common.tier_name_${displayTier}`))}</span>
      </div>
      <div class="hold-die-grid">
        ${die.faces
          .map(
            (face, fIdx) => `
          <div class="hold-die-face ${fIdx === rolledFaceIndex ? 'active-face' : ''}">
            <img src="${renderFaceToDataUrl(face, Boolean(die.isVirtual))}" alt="${escapeHtml(t(face.nameKey))}" class="face-thumb" />
            <span style="font-weight:800;line-height:1.15">
              ${formatFaceShortLabel(face)}
            </span>
          </div>
        `,
          )
          .join('')}
      </div>
      ${
        !activeFace.isStarter || activeFace.isShieldPips
          ? `<div style="font-size:0.8em;line-height:1.35;background:rgba(38,24,15,0.08);padding:0.35em 0.55em;border-radius:6px">
               <strong>${escapeHtml(t(activeFace.nameKey))}</strong>: ${escapeHtml(t(activeFace.descKey))}
               ${activeFace.drawbackKey ? `<div class="drawback-box" style="margin-top:0.2em">${escapeHtml(t('common.drawback_prefix'))}${escapeHtml(t(activeFace.drawbackKey))}</div>` : ''}
             </div>`
          : ''
      }
    </div>
  `;
}

export function renderItemHoldTooltipHtml(item                                )         {
  return `
    <div class="parchment-panel hold-tooltip-card rarity-border-${item.tier}">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <span class="tier-badge tier-${item.tier}">${escapeHtml(t(`common.tier_name_${item.tier}`))}</span>
        <strong style="font-size:0.84em;color:#784e11">🪙 ${item.price}g</strong>
      </div>
      <div style="display:flex;align-items:center;gap:0.65em">
        <div class="shop-icon-stage" style="width:3.2em;height:3.2em">${renderItemIconSvg(item.id)}</div>
        <h3 style="font-family:var(--font-serif);font-size:1.08em">${escapeHtml(t(item.nameKey))}</h3>
      </div>
      <p style="font-size:0.88em;line-height:1.45">${escapeHtml(t(item.descKey))}</p>
      ${item.drawbackKey ? `<div class="drawback-box">${escapeHtml(t('common.drawback_prefix'))}${escapeHtml(t(item.drawbackKey))}</div>` : ''}
    </div>
  `;
}

export function renderFaceHoldTooltipHtml(face         )         {
  const locale = getLocale();
  const displayTier = Math.max(1, Math.min(4, face.tier))                 ;
  return `
    <div class="parchment-panel hold-tooltip-card rarity-border-${displayTier}">
      <div style="display:flex;justify-content:space-between;align-items:center">
        ${face.tier > 0 ? `<span class="tier-badge tier-${face.tier}">${escapeHtml(t(`common.tier_name_${face.tier}`))}</span>` : `<span class="tier-badge tier-1">Base</span>`}
        <strong style="font-size:0.84em;color:var(--ink-mid)">${face.ranks.join('/')}${face.isShieldPips ? ' 🛡' : ''}</strong>
      </div>
      <div style="display:flex;align-items:center;gap:0.65em">
        <img src="${renderFaceToDataUrl(face)}" alt="${escapeHtml(t(face.nameKey))}" class="face-thumb" style="width:3.8em;height:3.8em" />
        <h3 style="font-family:var(--font-serif);font-size:1.08em">${escapeHtml(t(face.nameKey))}</h3>
      </div>
      ${renderEffectChipsHtml(getFaceEffectChips(face, locale))}
      <p style="font-size:0.88em;line-height:1.45">${escapeHtml(t(face.descKey))}</p>
      ${face.drawbackKey ? `<div class="drawback-box">${escapeHtml(t('common.drawback_prefix'))}${escapeHtml(t(face.drawbackKey))}</div>` : ''}
    </div>
  `;
}

export function renderClassPreviewFaceTooltipHtml(classId             , faceIdx        )         {
  const cls = HERO_CLASSES[classId];
  const pf = cls?.previewFaces[faceIdx];
  if (!pf) return '';
  const face = createStarterFace(0, faceIdx, pf.suit, {
    rank: pf.rank,
    isShield: Boolean(pf.isShield),
  });
  const suit            = pf.suit ?? 'ruby';
  const suitLabel = t(`suit.${suit}`);
  const suitIconMap                            = {
    ruby: '🔥',
    sapphire: '💧',
    emerald: '🌿',
    topaz: '✨',
  };
  const counterIconMap                            = {
    ruby: '🌿',
    sapphire: '🔥',
    emerald: '💧',
    topaz: '💀',
  };
  const title = pf.isShield
    ? t('class.face_tip.shield_title', { rank: pf.rank })
    : t('class.face_tip.suit_title', { suit: suitLabel, rank: pf.rank });
  const desc = pf.isShield
    ? t('class.face_tip.shield_desc', { rank: pf.rank })
    : t('class.face_tip.elem_desc', { suit: suitLabel });
  const ruleNote = t(`class.face_tip.${classId}_${pf.isShield ? 'shield' : 'color'}`);
  const chips = pf.isShield
    ? [
        { label: `+${pf.rank}🛡`, kind: 'shield'          },
        { label: t('suit.silver'), kind: 'util'          },
      ]
    : [
        { label: `${suitIconMap[suit]} ${suitLabel}`, kind: 'elem'          },
        { label: `×${suit === 'topaz' ? '1.4' : '1.25'} ${counterIconMap[suit]}`, kind: 'dmg'          },
      ];

  return `
    <div class="parchment-panel hold-tooltip-card class-face-tooltip">
      <div style="display:flex;align-items:center;gap:0.6em">
        <img src="${renderFaceToDataUrl(face)}" alt="${escapeHtml(title)}" class="face-thumb" style="width:2.7em;height:2.7em" />
        <h3 style="font-family:var(--font-serif);font-size:1.02em;line-height:1.25">${escapeHtml(title)}</h3>
      </div>
      ${renderEffectChipsHtml(chips)}
      <p style="font-size:0.84em;line-height:1.45">${escapeHtml(desc)}</p>
      <div class="class-face-rule-note">✦ ${escapeHtml(ruleNote)}</div>
    </div>
  `;
}

export function renderStatusTooltipHtml(statusKey        , statusVal = '')         {
  const nameKey = `status.${statusKey}.name`;
  const descKey = `status.${statusKey}.desc`;
  const iconKey = statusKey === 'infused' ? 'infused_fire' : statusKey;
  return `
    <div class="parchment-panel hold-tooltip-card">
      <div style="display:flex;align-items:center;gap:0.55em">
        ${renderPixelStatusIconHtml(iconKey, 'status-tip-icon')}
        <h3 style="font-family:var(--font-serif);font-size:1.05em">${escapeHtml(t(nameKey))}</h3>
        ${statusVal ? `<span class="tier-badge tier-4" style="margin-left:auto">${escapeHtml(statusVal)}</span>` : ''}
      </div>
      <p style="font-size:0.86em;line-height:1.45">${escapeHtml(t(descKey, { val: statusVal || '' }))}</p>
    </div>
  `;
}

export function renderTargetedConsumableModalHtml(
  pending                ,
  run          ,
  chiselDieIdx        ,
)         {
  const allDice = getAllCombatDice(run);
  const living = run.combat .enemies.filter((e) => e.hp > 0);
  let body = '';

  if (pending.targetMode === 'enemy') {
    body = `
      <p style="font-size:0.9em">${escapeHtml(t('combat.pick_target_enemy', { item: t(pending.nameKey) }))}</p>
      <div style="display:flex;flex-wrap:wrap;gap:0.5em">
        ${living
          .map(
            (e) =>
              `<button class="crimson-btn" data-target-enemy="${escapeHtml(e.id)}">${escapeHtml(t(e.nameKey))} (${e.hp} HP${e.shield > 0 ? ` / 🛡${e.shield}` : ''})</button>`,
          )
          .join('')}
      </div>
    `;
  } else if (pending.targetMode === 'die_rank') {
    body = `
      <p style="font-size:0.9em">${escapeHtml(t('combat.pick_die_rank'))}</p>
      <div style="display:flex;flex-wrap:wrap;gap:0.35em">
        ${allDice.map((_, idx) => `<button class="die-tab-btn ${chiselDieIdx === idx ? 'active' : ''}" style="padding:0.35em 0.65em" data-chisel-die="${idx}">#${idx + 1}</button>`).join('')}
      </div>
      <div style="display:flex;gap:0.45em;flex-wrap:wrap">
        ${ALL_RANKS.map((r) => `<button class="brass-btn" data-chisel-rank="${r}">${r}</button>`).join('')}
      </div>
    `;
  } else if (pending.targetMode === 'die_suit') {
    body = `
      <p style="font-size:0.9em">${escapeHtml(t('combat.pick_die_suit'))}</p>
      <div style="display:flex;flex-wrap:wrap;gap:0.35em">
        ${allDice.map((_, idx) => `<button class="die-tab-btn ${chiselDieIdx === idx ? 'active' : ''}" style="padding:0.35em 0.65em" data-chisel-die="${idx}">#${idx + 1}</button>`).join('')}
      </div>
      <div style="display:flex;gap:0.45em;flex-wrap:wrap">
        ${ALL_SUITS.map((s) => `<button class="brass-btn" data-chisel-suit="${s}">${escapeHtml(t(`suit.${s}`))}</button>`).join('')}
      </div>
    `;
  } else if (pending.targetMode === 'virtual_die_rank') {
    body = `
      <p style="font-size:0.9em">${escapeHtml(t('combat.pick_virtual_rank'))}</p>
      <div style="display:flex;gap:0.45em;flex-wrap:wrap">
        ${ALL_RANKS.map((r) => `<button class="brass-btn" data-virtual-rank="${r}">🎲 ${r}</button>`).join('')}
      </div>
    `;
  } else if (pending.targetMode === 'choose_element') {
    body = `
      <p style="font-size:0.9em">${escapeHtml(t('combat.pick_element'))}</p>
      <div style="display:flex;gap:0.5em;flex-wrap:wrap">
        ${ALL_ELEMENTS.map((el) => `<button class="elem-pill elem-${el}" style="padding:0.55em 1em;font-size:0.95em" data-infuse-elem="${el}">${ELEM_ICON[el]} ${escapeHtml(t(`elem.${el}`))}</button>`).join('')}
      </div>
    `;
  }

  return `
    <div class="modal-backdrop" data-action="close-modal">
      <div class="parchment-panel modal-card" style="width:min(32em,92%)" data-stop-prop="1">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <h3 style="font-family:var(--font-serif)">${escapeHtml(t(pending.nameKey))}</h3>
          <button class="ghost-btn" style="color:var(--ink-dark)" data-action="close-modal">${escapeHtml(t('common.cancel'))}</button>
        </div>
        ${body}
      </div>
    </div>
  `;
}

export function renderDiscardConfirmModalHtml(trayCount        )         {
  return `
    <div class="modal-backdrop" data-action="close-modal">
      <div class="parchment-panel modal-card" style="width:min(28em,92%)" data-stop-prop="1">
        <h3 style="font-family:var(--font-serif);color:var(--danger)">${escapeHtml(t('custom.finish_btn'))}</h3>
        <p style="font-size:0.92em;line-height:1.5">${escapeHtml(t('custom.confirm_discard', { count: trayCount }))}</p>
        <div style="display:flex;justify-content:flex-end;gap:0.5em">
          <button class="ghost-btn" style="color:var(--ink-dark)" data-action="close-modal">${escapeHtml(t('common.cancel'))}</button>
          <button class="crimson-btn" data-action="confirm-discard-finish">${escapeHtml(t('common.confirm'))}</button>
        </div>
      </div>
    </div>
  `;
}
