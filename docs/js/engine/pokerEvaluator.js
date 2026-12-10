import {
  ALL_SUITS,
  BASE_COUNTER_MULT,
  COMBO_STEP_BY_HAND,
  ELEMENT_COMBO_STEP,
  ELEMENT_COUNTERS,
  LIGHT_COUNTER_MULT,
  POKER_HAND_ORDER,
  POKER_HANDS,
  SUIT_TO_ELEMENT,
} from './constants.js';
             
          
              
             
                
                 
                       
                
            
                
            
                      
                 

                              
                             
                                                         
                       
                          
                                           
                             
                                  
                        
                                 
                                           
                       
                                    
                           
                                       
 

/**
 * Checks whether an injective assignment exists from `targets` indices (0..targets.length-1)
 * to distinct dice indices (0..faces.length-1) such that `faces[dieIdx].ranks.includes(targets[tIdx])`.
 */
export function canAssignRanks(faces           , targets             )          {
  const n = targets.length;
  if (n > faces.length) return false;

  const dfs = (targetIdx        , usedMask        )          => {
    if (targetIdx === n) return true;
    const needed = targets[targetIdx];
    for (let i = 0; i < faces.length; i += 1) {
      if ((usedMask & (1 << i)) !== 0) continue;
      if (faces[i].ranks.includes(needed)) {
        if (dfs(targetIdx + 1, usedMask | (1 << i))) {
          return true;
        }
      }
    }
    return false;
  };

  return dfs(0, 0);
}

function canAchieveHand(faces           , handType               )                                                  {
  const commonSuits =
    faces.length >= 1 ? ALL_SUITS.filter((suit) => faces.every((f) => f.suits.includes(suit))) : [];
  const canFlush = faces.length === 5 && commonSuits.length > 0;

  if (faces.length < 1 || faces.length > 5) {
    return { possible: false, commonSuits: [] };
  }

  switch (handType) {
    case 'high_card':
      return { possible: true, commonSuits };

    case 'one_pair': {
      if (faces.length < 2) return { possible: false, commonSuits };
      for (let r = 1             ; r <= 6; r = (r + 1)             ) {
        if (canAssignRanks(faces, [r, r])) return { possible: true, commonSuits };
      }
      return { possible: false, commonSuits };
    }

    case 'two_pair': {
      if (faces.length < 4) return { possible: false, commonSuits };
      for (let r1 = 1             ; r1 <= 5; r1 = (r1 + 1)             ) {
        for (let r2 = (r1 + 1)             ; r2 <= 6; r2 = (r2 + 1)             ) {
          if (canAssignRanks(faces, [r1, r1, r2, r2])) return { possible: true, commonSuits };
        }
      }
      return { possible: false, commonSuits };
    }

    case 'three_of_a_kind': {
      if (faces.length < 3) return { possible: false, commonSuits };
      for (let r = 1             ; r <= 6; r = (r + 1)             ) {
        if (canAssignRanks(faces, [r, r, r])) return { possible: true, commonSuits };
      }
      return { possible: false, commonSuits };
    }

    case 'flush':
      return { possible: canFlush, commonSuits };

    case 'straight': {
      if (faces.length !== 5) return { possible: false, commonSuits };
      const ok =
        canAssignRanks(faces, [1, 2, 3, 4, 5]) || canAssignRanks(faces, [2, 3, 4, 5, 6]);
      return { possible: ok, commonSuits };
    }

    case 'full_house': {
      if (faces.length !== 5) return { possible: false, commonSuits };
      for (let r1 = 1             ; r1 <= 6; r1 = (r1 + 1)             ) {
        for (let r2 = 1             ; r2 <= 6; r2 = (r2 + 1)             ) {
          if (r1 === r2) continue;
          if (canAssignRanks(faces, [r1, r1, r1, r2, r2])) return { possible: true, commonSuits };
        }
      }
      return { possible: false, commonSuits };
    }

    case 'four_of_a_kind': {
      if (faces.length < 4) return { possible: false, commonSuits };
      for (let r = 1             ; r <= 6; r = (r + 1)             ) {
        if (canAssignRanks(faces, [r, r, r, r])) return { possible: true, commonSuits };
      }
      return { possible: false, commonSuits };
    }

    case 'straight_flush': {
      if (!canFlush) return { possible: false, commonSuits };
      const ok =
        canAssignRanks(faces, [1, 2, 3, 4, 5]) || canAssignRanks(faces, [2, 3, 4, 5, 6]);
      return { possible: ok, commonSuits };
    }

    case 'five_of_a_kind': {
      if (faces.length !== 5) return { possible: false, commonSuits };
      for (let r = 1             ; r <= 6; r = (r + 1)             ) {
        if (canAssignRanks(faces, [r, r, r, r, r])) return { possible: true, commonSuits };
      }
      return { possible: false, commonSuits };
    }
  }
}

function buildEvaluationForHand(
  faces           ,
  handType               ,
  naturalSuit                  ,
  ctx             ,
)                 {
  const def = POKER_HANDS[handType];
  const scalingBonus = ctx.scalingBonuses[handType] ?? 0;
  const rawBase = def.baseDamage + scalingBonus;

  const hasAoeFace = faces.some((f) => f.effect === 'aoe');
  const hasAbyssFace = faces.some((f) => f.effect === 'abyss_aoe');
  const isAoe = def.isAoe || hasAoeFace || hasAbyssFace;

  // Compute AOE face base penalty & bonus + Shield pips across ALL played dice
  let baseAoePenalty = 0;
  let flatFaceDamage = 0;
  let faceMult = 1;
  let faceShieldGain = 0;
  let faceHealGain = 0;
  let faceGoldGain = 0;
  let faceVulnTurns = 0;
  let selfDamage = ctx.stageModifier?.playHandSelfDamage ?? 0;
  let nextTurnRerollPenalty = 0;
  let blockHandShield = false;
  let shieldDrawbackDelta = 0;
  let clearAllShield = false;

  for (const f of faces) {
    if (f.isShieldPips) {
      faceShieldGain += Math.max(...f.ranks);
    } else if (f.effect === 'shield') {
      faceShieldGain += f.effectValue ?? 0;
    }

    if (f.effect === 'flat_damage') {
      flatFaceDamage += f.effectValue ?? 0;
    } else if (f.effect === 'mult_damage' || f.effect === 'abyss_aoe') {
      faceMult *= f.effectValue ?? 1;
    } else if (f.effect === 'aoe') {
      if (def.isAoe) {
        flatFaceDamage += f.effectValue ?? 4;
      }
    } else if (f.effect === 'heal') {
      faceHealGain += f.effectValue ?? 0;
    } else if (f.effect === 'gold') {
      faceGoldGain += f.effectValue ?? 0;
    } else if (f.effect === 'vulnerable') {
      faceVulnTurns += f.effectValue ?? 0;
    }

    if (f.drawback) {
      if (f.drawback.selfDamage) selfDamage += f.drawback.selfDamage;
      if (f.drawback.flatDamagePenalty) flatFaceDamage -= f.drawback.flatDamagePenalty;
      if (f.drawback.baseDamagePercentPenalty) {
        const minPen = f.drawback.minBasePenalty ?? 0;
        baseAoePenalty += Math.max(minPen, Math.round(rawBase * f.drawback.baseDamagePercentPenalty));
      }
      if (f.drawback.blockHandShield) blockHandShield = true;
      if (f.drawback.shieldDelta) shieldDrawbackDelta += f.drawback.shieldDelta;
      if (f.drawback.nextTurnRerollDelta) nextTurnRerollPenalty += f.drawback.nextTurnRerollDelta;
      if (f.drawback.clearAllShield) clearAllShield = true;
    }
  }

  const effectiveBase = Math.max(1, rawBase - baseAoePenalty + (ctx.stageModifier?.baseDamageDelta ?? 0));

  // Equipment aggregation
  let equipHandMult = 1;
  let equipFinalMult = 1;
  let equipHealDelta = 0;
  let shieldDamageBonus = 0;
  let equipShieldDelta = 0;
  let blockShieldByEquip = false;
  const forcedElements                = [];
  let counterOverride                = null;
  let elementalFlatFromEquip = 0;
  let nonElementalMult = 1;
  let elementalAllMult = 1;
  const elementTomeMults                                       = {};

  for (const eq of ctx.equipment) {
    const fx = eq.effects;
    if (fx.allHandMult) equipHandMult *= fx.allHandMult;
    if (fx.handMults?.[handType]) equipHandMult *= fx.handMults[handType] ;
    if (fx.finalDamageMult) equipFinalMult *= fx.finalDamageMult;
    if (fx.healMultiplierDelta) equipHealDelta += fx.healMultiplierDelta;
    if (fx.shieldDamageRatio) shieldDamageBonus += Math.floor(ctx.playerShield * fx.shieldDamageRatio);
    if (fx.shieldGainDelta) equipShieldDelta += fx.shieldGainDelta;
    if (fx.blockShieldOnHands?.includes(handType)) blockShieldByEquip = true;
    if (fx.forcedElements) {
      for (const el of fx.forcedElements) {
        if (!forcedElements.includes(el)) forcedElements.push(el);
      }
    }
    if (fx.elementDamageMults) {
      for (const [el, mult] of Object.entries(fx.elementDamageMults)                           ) {
        elementTomeMults[el] = (elementTomeMults[el] ?? 1) * mult;
      }
    }
    if (fx.counterMultiplierOverride) {
      counterOverride = Math.max(counterOverride ?? 0, fx.counterMultiplierOverride);
    }
    if (fx.elementalFlatDamage) elementalFlatFromEquip += fx.elementalFlatDamage;
    if (fx.nonElementalFinalMult) nonElementalMult *= fx.nonElementalFinalMult;
    if (fx.elementalAllDamageMult) elementalAllMult *= fx.elementalAllDamageMult;
  }

  // Merge attack elements
  const naturalElement = naturalSuit ? SUIT_TO_ELEMENT[naturalSuit] : null;
  const attackElements                = [];
  const pushEl = (el                    ) => {
    if (el && !attackElements.includes(el)) attackElements.push(el);
  };
  pushEl(naturalElement);
  for (const el of forcedElements) pushEl(el);
  for (const el of ctx.activeTurnInfusedElements) pushEl(el);

  const hasElements = attackElements.length > 0;

  let elementSpecificMult = 1;
  let resonanceBonus = 0;
  let prismElementBonus = 0;

  if (hasElements) {
    for (const el of attackElements) {
      if (elementTomeMults[el]) elementSpecificMult *= elementTomeMults[el] ;
    }
    elementSpecificMult *= elementalAllMult;
    elementSpecificMult *= ctx.nextElementalDamageMult;
    prismElementBonus = elementalFlatFromEquip;
  }

  for (const f of faces) {
    if (f.effect === 'element_resonance' && f.resonanceElement && attackElements.includes(f.resonanceElement)) {
      resonanceBonus += f.effectValue ?? 7;
    }
  }

  // Skill combo multiplier (same handType)
  const isConsecutiveCombo = ctx.lastComboHandType === handType && (ctx.comboStreak ?? 0) >= 1;
  const comboStreakApplied = isConsecutiveCombo ? (ctx.comboStreak ?? 0) + 1 : 1;
  const comboMult = isConsecutiveCombo
    ? Number((1 + (ctx.comboStreak ?? 0) * COMBO_STEP_BY_HAND[handType]).toFixed(2))
    : 1;

  // Element combo multiplier (same element consecutively: 1st = x1.0, 2nd = x1.1, +0.1 each)
  const prevElems = ctx.lastComboElements ?? [];
  const prevElemStreak = ctx.elemComboStreak ?? 0;
  let elemComboStreakApplied = 0;
  let elemComboMult = 1;
  let elemComboElement                     = null;
  if (attackElements.length > 0) {
    const matching = prevElems.filter((el) => attackElements.includes(el));
    if (prevElemStreak >= 1 && matching.length > 0) {
      elemComboStreakApplied = prevElemStreak + 1;
      elemComboMult = Number((1 + prevElemStreak * ELEMENT_COMBO_STEP).toFixed(2));
      elemComboElement = matching[0];
    } else {
      elemComboStreakApplied = 1;
      elemComboMult = 1;
      elemComboElement = attackElements[0];
    }
  }

  const totalMult =
    equipHandMult * faceMult * ctx.nextHandDamageMult * elementSpecificMult * comboMult * elemComboMult;
  const weakMult = ctx.playerWeakTurns > 0 ? 0.75 : 1;
  const nonElemMultApplied = hasElements
    ? 1
    : nonElementalMult * (ctx.stageModifier?.nonElementalMult ?? 1);

  const preElementRaw =
    Math.round(effectiveBase * totalMult) +
    flatFaceDamage +
    resonanceBonus +
    prismElementBonus +
    shieldDamageBonus;

  const preElementDamage = Math.max(
    0,
    Math.round(Math.max(0, preElementRaw) * equipFinalMult * nonElemMultApplied * weakMult),
  );

  // Target previews
  const livingEnemies = ctx.enemies.filter((e) => e.hp > 0);
  let targetEnemies               = [];
  if (isAoe) {
    targetEnemies = livingEnemies;
  } else if (livingEnemies.length > 0) {
    const selected = livingEnemies.find((e) => e.id === ctx.selectedEnemyId) ?? livingEnemies[0];
    targetEnemies = [selected];
  }

  const targetPreviews                        = targetEnemies.map((enemy) => {
    const counteringEls = attackElements.filter((el) => ELEMENT_COUNTERS[el] === enemy.element);
    const isCountered = counteringEls.length > 0;
    const baseCounter =
      counteringEls.includes('light') && enemy.element === 'undead'
        ? LIGHT_COUNTER_MULT
        : BASE_COUNTER_MULT;
    const cMult = isCountered ? (counterOverride ? Math.max(counterOverride, baseCounter) : baseCounter) : 1;
    const vMult = enemy.vulnerableTurns > 0 ? 1.35 : 1;
    const drMult =
      enemy.damageReductionTurns > 0 ? Math.max(0.1, 1 - (enemy.damageReductionPct || 0.35)) : 1;
    const effectiveDamage = Math.max(0, Math.round(preElementDamage * cMult * vMult * drMult));
    return {
      enemyId: enemy.id,
      rawDamage: preElementDamage,
      effectiveDamage,
      isCountered,
      counterMult: cMult,
    };
  });

  const totalEffectiveDamage = targetPreviews.reduce((acc, t) => acc + t.effectiveDamage, 0);

  // Shield, Heal, Vulnerable, Stun
  let shieldGain = 0;
  if (!clearAllShield && !blockHandShield && !blockShieldByEquip) {
    const positiveShield = def.shieldGain + faceShieldGain;
    const deltaAdjust = positiveShield > 0 ? equipShieldDelta : Math.min(0, equipShieldDelta);
    const rawShield = Math.max(0, positiveShield + shieldDrawbackDelta + deltaAdjust);
    shieldGain = ctx.stageModifier?.shieldGainMult
      ? Math.floor(rawShield * ctx.stageModifier.shieldGainMult)
      : rawShield;
  }

  const healMult = Math.max(0.25, 1 + equipHealDelta);
  const rawHeal = def.healGain + faceHealGain;
  const healGain = rawHeal > 0 ? Math.max(1, Math.round(rawHeal * healMult)) : 0;

  return {
    handType,
    baseDamage: rawBase,
    scalingBonus,
    baseAoePenalty,
    totalMult: Number(totalMult.toFixed(2)),
    comboStreakApplied,
    comboMult,
    elemComboStreakApplied,
    elemComboMult,
    elemComboElement,
    flatFaceDamage,
    shieldDamageBonus,
    resonanceBonus,
    prismElementBonus,
    preElementDamage,
    isAoe,
    isPiercing: def.isPiercing,
    hitCount: def.hitCount,
    shieldGain,
    healGain,
    goldGain: faceGoldGain,
    vulnerableTurns: def.vulnerableTurns + faceVulnTurns,
    stunApplied: def.stunApplied,
    selfDamage,
    nextTurnRerollPenalty,
    clearAllShield,
    naturalElement,
    attackElements,
    targetPreviews,
    totalEffectiveDamage,
  };
}

function scoreEvaluation(ev                )         {
  const handOrder = POKER_HANDS[ev.handType].tierOrder;
  const utilityScore =
    ev.shieldGain * 0.45 +
    ev.healGain * 0.8 +
    (ev.stunApplied ? 12 : 0) +
    ev.vulnerableTurns * 2.5 -
    ev.selfDamage * 0.6;
  return ev.totalEffectiveDamage * 100 + utilityScore * 10 + handOrder;
}

export function evaluateHand(
  faces           ,
  ctx             ,
  preferredOverride                       = null,
)                       {
  const candidates                   = [];

  for (const handType of POKER_HAND_ORDER) {
    const { possible, commonSuits } = canAchieveHand(faces, handType);
    if (!possible) continue;

    if (commonSuits.length === 0) {
      candidates.push(buildEvaluationForHand(faces, handType, null, ctx));
    } else {
      // Pick the natural suit color among commonSuits that maximizes effectiveness
      let bestColorEval                        = null;
      for (const suit of commonSuits) {
        const evalCandidate = buildEvaluationForHand(faces, handType, suit, ctx);
        if (!bestColorEval || scoreEvaluation(evalCandidate) > scoreEvaluation(bestColorEval)) {
          bestColorEval = evalCandidate;
        }
      }
      if (bestColorEval) candidates.push(bestColorEval);
    }
  }

  candidates.sort((a, b) => scoreEvaluation(b) - scoreEvaluation(a));

  const fallback = candidates[0] ?? buildEvaluationForHand(faces, 'high_card', null, ctx);
  const preferred = preferredOverride
    ? candidates.find((c) => c.handType === preferredOverride)
    : undefined;

  return {
    best: preferred ?? fallback,
    alternatives: candidates,
  };
}
