import {
  ALL_SUITS,
  BASE_COUNTER_MULT,
  CHARGE_DAMAGE_MULT,
  COMBO_STEP_BY_HAND,
  ELEMENT_COMBO_STEP,
  ELEMENT_COUNTERS,
  HAND_LEVEL_DAMAGE_STEP,
  LIGHT_COUNTER_MULT,
  POKER_HAND_ORDER,
  POKER_HANDS,
  SUIT_TO_ELEMENT,
} from './constants.js';
             
          
              
             
                
                 
                       
                
            
                
            
                      
                 

                              
                             
                                                         
                                                      
                      
                       
                          
                                           
                             
                                  
                        
                                 
                                           
                       
                                    
                           
                                       
 

/**
 * Finds all distinct index sets of `faces` whose elements can injectively satisfy `targets`.
 * Since `faces.length <= 5`, at most 32 subsets exist.
 */
export function findRankAssignments(faces           , targets             )             {
  const n = targets.length;
  if (n > faces.length) return [];

  const seenMasks = new Set        ();
  const results             = [];

  const dfs = (targetIdx        , usedMask        ) => {
    if (targetIdx === n) {
      if (!seenMasks.has(usedMask)) {
        seenMasks.add(usedMask);
        const indices           = [];
        for (let i = 0; i < faces.length; i += 1) {
          if ((usedMask & (1 << i)) !== 0) indices.push(i);
        }
        results.push(indices);
      }
      return;
    }
    const needed = targets[targetIdx];
    for (let i = 0; i < faces.length; i += 1) {
      if ((usedMask & (1 << i)) !== 0) continue;
      if (faces[i].ranks.includes(needed)) {
        dfs(targetIdx + 1, usedMask | (1 << i));
      }
    }
  };

  dfs(0, 0);
  return results;
}

export function canAssignRanks(faces           , targets             )          {
  return findRankAssignments(faces, targets).length > 0;
}

function getCommonSuitsForFormingIndices(
  faces           ,
  formingIndices          ,
  requireAllColored         ,
)              {
  if (formingIndices.length === 0) return [];
  const selected = formingIndices.map((idx) => faces[idx]);
  if (requireAllColored) {
    if (selected.some((f) => f.isShieldPips || f.suits.length === 0)) {
      return [];
    }
    return ALL_SUITS.filter((suit) => selected.every((f) => f.suits.includes(suit)));
  }

  // Non-flush rule: Shield-pip faces are colorless/transparent and do not break element affinity
  const colored = selected.filter((f) => !f.isShieldPips && f.suits.length > 0);
  if (colored.length === 0) return [];
  return ALL_SUITS.filter((suit) => colored.every((f) => f.suits.includes(suit)));
}

                             
                           
                           
 

function getAchievableVariantsForHand(faces           , handType               )                      {
  if (faces.length < 1 || faces.length > 5) return [];

  const allIdx = faces.map((_, i) => i);
  const allSets             = [];
  const maskSeen = new Set        ();
  const addAssignmentSets = (sets            ) => {
    for (const s of sets) {
      const mask = s.reduce((m, i) => m | (1 << i), 0);
      if (!maskSeen.has(mask)) {
        maskSeen.add(mask);
        allSets.push(s);
      }
    }
  };

  switch (handType) {
    case 'high_card':
      allSets.push(allIdx);
      break;

    case 'one_pair': {
      if (faces.length < 2) return [];
      for (let r = 1             ; r <= 6; r = (r + 1)             ) {
        addAssignmentSets(findRankAssignments(faces, [r, r]));
      }
      break;
    }

    case 'two_pair': {
      if (faces.length < 4) return [];
      for (let r1 = 1             ; r1 <= 5; r1 = (r1 + 1)             ) {
        for (let r2 = (r1 + 1)             ; r2 <= 6; r2 = (r2 + 1)             ) {
          addAssignmentSets(findRankAssignments(faces, [r1, r1, r2, r2]));
        }
      }
      break;
    }

    case 'three_of_a_kind': {
      if (faces.length < 3) return [];
      for (let r = 1             ; r <= 6; r = (r + 1)             ) {
        addAssignmentSets(findRankAssignments(faces, [r, r, r]));
      }
      break;
    }

    case 'flush': {
      if (faces.length !== 5) return [];
      const flushSuits = getCommonSuitsForFormingIndices(faces, allIdx, true);
      if (flushSuits.length === 0) return [];
      return [{ formingIndices: allIdx, commonSuits: flushSuits }];
    }

    case 'straight': {
      if (faces.length !== 5) return [];
      addAssignmentSets(findRankAssignments(faces, [1, 2, 3, 4, 5]));
      addAssignmentSets(findRankAssignments(faces, [2, 3, 4, 5, 6]));
      break;
    }

    case 'full_house': {
      if (faces.length !== 5) return [];
      for (let r1 = 1             ; r1 <= 6; r1 = (r1 + 1)             ) {
        for (let r2 = 1             ; r2 <= 6; r2 = (r2 + 1)             ) {
          if (r1 === r2) continue;
          addAssignmentSets(findRankAssignments(faces, [r1, r1, r1, r2, r2]));
        }
      }
      break;
    }

    case 'four_of_a_kind': {
      if (faces.length < 4) return [];
      for (let r = 1             ; r <= 6; r = (r + 1)             ) {
        addAssignmentSets(findRankAssignments(faces, [r, r, r, r]));
      }
      break;
    }

    case 'straight_flush': {
      if (faces.length !== 5) return [];
      const flushSuits = getCommonSuitsForFormingIndices(faces, allIdx, true);
      if (flushSuits.length === 0) return [];
      const ok =
        canAssignRanks(faces, [1, 2, 3, 4, 5]) || canAssignRanks(faces, [2, 3, 4, 5, 6]);
      if (!ok) return [];
      return [{ formingIndices: allIdx, commonSuits: flushSuits }];
    }

    case 'five_of_a_kind': {
      if (faces.length !== 5) return [];
      for (let r = 1             ; r <= 6; r = (r + 1)             ) {
        addAssignmentSets(findRankAssignments(faces, [r, r, r, r, r]));
      }
      break;
    }
  }

  return allSets.map((formingIndices) => ({
    formingIndices,
    commonSuits: getCommonSuitsForFormingIndices(faces, formingIndices, false),
  }));
}

export function computeDamageAgainstEnemy(
  preElementDamage        ,
  enemy            ,
  attackElements               ,
  equipment                 ,
)                                                                         {
  let counterOverride                = null;
  for (const eq of equipment) {
    if (eq.effects.counterMultiplierOverride) {
      counterOverride = Math.max(counterOverride ?? 0, eq.effects.counterMultiplierOverride);
    }
  }

  const counteringEls = attackElements.filter((el) => ELEMENT_COUNTERS[el] === enemy.element);
  const isCountered = counteringEls.length > 0;
  const baseCounter =
    counteringEls.includes('light') && enemy.element === 'undead'
      ? LIGHT_COUNTER_MULT
      : BASE_COUNTER_MULT;
  const cMult = isCountered
    ? counterOverride
      ? Math.max(counterOverride, baseCounter)
      : baseCounter
    : 1;
  const vMult = enemy.vulnerableTurns > 0 ? 1.35 : 1;
  const drMult =
    enemy.damageReductionTurns > 0 ? Math.max(0.1, 1 - (enemy.damageReductionPct || 0.35)) : 1;
  const effectiveDamage = Math.max(0, Math.round(preElementDamage * cMult * vMult * drMult));
  return { effectiveDamage, isCountered, counterMult: cMult };
}

function buildEvaluationForHand(
  faces           ,
  handType               ,
  naturalSuit                  ,
  formingIndices          ,
  ctx             ,
)                 {
  const def = POKER_HANDS[handType];
  const handLevel = Math.max(1, ctx.handLevels?.[handType] ?? 1);
  const levelBonus = (handLevel - 1) * HAND_LEVEL_DAMAGE_STEP[handType];
  const scalingBonus = ctx.scalingBonuses[handType] ?? 0;
  const rawBase = def.baseDamage + levelBonus + scalingBonus;

  const hasAoeFace = faces.some((f) => f.effect === 'aoe');
  const hasAbyssFace = faces.some((f) => f.effect === 'abyss_aoe');
  const isSplitAoeThenRandom = Boolean(def.isSplitAoeThenRandom);
  const isAoe = def.isAoe || hasAoeFace || hasAbyssFace;

  // Compute face bonuses, shield pips across ALL played dice, and drawbacks
  let baseAoePenalty = 0;
  let flatFaceDamage = 0;
  let faceMult = 1;
  let faceShieldGain = 0;
  let shieldThornsDamage = 0;
  let faceHealGain = 0;
  let faceGoldGain = 0;
  let faceVulnTurns = 0;
  let extraElemComboSteps = 0;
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
    } else if (f.effect === 'shield_thorns') {
      shieldThornsDamage += Math.floor(ctx.playerShield * (f.effectValue ?? 0.35));
    } else if (f.effect === 'echo_spark') {
      if (handType === 'one_pair' || handType === 'two_pair' || handType === 'full_house') {
        flatFaceDamage += f.effectValue ?? 6;
        extraElemComboSteps += 1;
      }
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

  // Equipment aggregation
  let equipHandMult = 1;
  let equipFinalMult = 1;
  let equipHealDelta = 0;
  let shieldDamageBonus = 0;
  let equipShieldDelta = 0;
  let blockShieldByEquip = false;
  const forcedElements                = [];
  let elementalFlatFromEquip = 0;
  let nonElementalMult = 1;
  let elementalAllMult = 1;
  let equipBaseDelta = 0;
  let extraEchoHits = 0;
  let extraEchoRatio = 0;
  let multiHitFlatBonus = 0;
  let elemComboStep = ELEMENT_COMBO_STEP;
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
    if (fx.flatBaseDamageDelta) equipBaseDelta += fx.flatBaseDamageDelta;
    if (fx.elemComboStepOverride) elemComboStep = Math.max(elemComboStep, fx.elemComboStepOverride);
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
    if (fx.elementalFlatDamage) elementalFlatFromEquip += fx.elementalFlatDamage;
    if (fx.nonElementalFinalMult) nonElementalMult *= fx.nonElementalFinalMult;
    if (fx.elementalAllDamageMult) elementalAllMult *= fx.elementalAllDamageMult;

    if (def.hitCount >= 2 || isSplitAoeThenRandom) {
      if (fx.extraMultiHitEchoRatio) {
        extraEchoHits += 1;
        extraEchoRatio = Math.max(extraEchoRatio, fx.extraMultiHitEchoRatio);
      }
      if (fx.multiHitFlatBonus) {
        multiHitFlatBonus += fx.multiHitFlatBonus;
      }
    }
    if ((handType === 'two_pair' || handType === 'full_house') && fx.multiHitShieldGain) {
      faceShieldGain += fx.multiHitShieldGain;
    }
  }

  const effectiveBase = Math.max(
    1,
    rawBase - baseAoePenalty + equipBaseDelta + (ctx.stageModifier?.baseDamageDelta ?? 0),
  );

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

  // Element combo multiplier (same element consecutively: 1st = x1.0, 2nd = x1.1 or x1.2 w/ conduit)
  const prevElems = ctx.lastComboElements ?? [];
  const prevElemStreak = ctx.elemComboStreak ?? 0;
  let elemComboStreakApplied = 0;
  let elemComboMult = 1;
  let elemComboElement                     = null;
  if (attackElements.length > 0) {
    const matching = prevElems.filter((el) => attackElements.includes(el));
    if (prevElemStreak >= 1 && matching.length > 0) {
      elemComboStreakApplied = prevElemStreak + 1;
      elemComboMult = Number((1 + prevElemStreak * elemComboStep).toFixed(2));
      elemComboElement = matching[0];
    } else {
      elemComboStreakApplied = 1;
      elemComboMult = 1;
      elemComboElement = attackElements[0];
    }
  } else {
    extraElemComboSteps = 0;
  }

  const chargeMult = ctx.isCharged ? CHARGE_DAMAGE_MULT : 1;

  const totalMult =
    equipHandMult *
    faceMult *
    ctx.nextHandDamageMult *
    elementSpecificMult *
    comboMult *
    elemComboMult *
    chargeMult;
  const weakMult = ctx.playerWeakTurns > 0 ? 0.75 : 1;
  const nonElemMultApplied = hasElements
    ? 1
    : nonElementalMult * (ctx.stageModifier?.nonElementalMult ?? 1);

  const preElementRaw =
    Math.round(effectiveBase * totalMult) +
    flatFaceDamage +
    resonanceBonus +
    prismElementBonus +
    shieldDamageBonus +
    shieldThornsDamage;

  const preElementDamage = Math.max(
    0,
    Math.round(Math.max(0, preElementRaw) * equipFinalMult * nonElemMultApplied * weakMult),
  );

  // Target previews
  const livingEnemies = ctx.enemies.filter((e) => e.hp > 0);
  const selectedTarget =
    livingEnemies.find((e) => e.id === ctx.selectedEnemyId) ?? livingEnemies[0] ?? null;

  let targetPreviews                        = [];
  let totalEffectiveDamage = 0;

  if (isSplitAoeThenRandom) {
    // Full House: Hit 1 = 50% AOE across all living enemies; Hit 2 = 50% random living enemy
    targetPreviews = livingEnemies.map((enemy) => {
      const calc = computeDamageAgainstEnemy(preElementDamage, enemy, attackElements, ctx.equipment);
      const hit1 = Math.floor(calc.effectiveDamage / 2) + multiHitFlatBonus;
      const hit2 = calc.effectiveDamage - Math.floor(calc.effectiveDamage / 2) + multiHitFlatBonus;
      const echo =
        extraEchoHits > 0
          ? Math.max(1, Math.round(Math.floor(calc.effectiveDamage / 2) * extraEchoRatio)) + multiHitFlatBonus
          : 0;
      const cardDmg = livingEnemies.length === 1 ? hit1 + hit2 + echo : hit1;
      return {
        enemyId: enemy.id,
        rawDamage: preElementDamage,
        effectiveDamage: cardDmg,
        isCountered: calc.isCountered,
        counterMult: calc.counterMult,
      };
    });
    if (livingEnemies.length === 1) {
      totalEffectiveDamage = targetPreviews[0].effectiveDamage;
    } else if (livingEnemies.length > 1) {
      const aoeSum = targetPreviews.reduce((acc, t) => acc + t.effectiveDamage, 0);
      const refEnemy = selectedTarget ?? livingEnemies[0];
      const refCalc = computeDamageAgainstEnemy(preElementDamage, refEnemy, attackElements, ctx.equipment);
      const hit2Est = refCalc.effectiveDamage - Math.floor(refCalc.effectiveDamage / 2) + multiHitFlatBonus;
      const echoEst =
        extraEchoHits > 0
          ? Math.max(1, Math.round(Math.floor(refCalc.effectiveDamage / 2) * extraEchoRatio)) + multiHitFlatBonus
          : 0;
      totalEffectiveDamage = aoeSum + hit2Est + echoEst;
    }
  } else {
    let targetEnemies               = [];
    if (isAoe) {
      targetEnemies = livingEnemies;
    } else if (selectedTarget) {
      targetEnemies = [selectedTarget];
    }

    targetPreviews = targetEnemies.map((enemy) => {
      const calc = computeDamageAgainstEnemy(preElementDamage, enemy, attackElements, ctx.equipment);
      const flatMultiExtra = def.hitCount >= 2 ? multiHitFlatBonus * def.hitCount : 0;
      const hit1Single = Math.floor(calc.effectiveDamage / def.hitCount);
      const echoExtra =
        def.hitCount >= 2 && extraEchoHits > 0
          ? (Math.max(1, Math.round(hit1Single * extraEchoRatio)) + multiHitFlatBonus) * extraEchoHits
          : 0;
      return {
        enemyId: enemy.id,
        rawDamage: preElementDamage,
        effectiveDamage: calc.effectiveDamage + flatMultiExtra + echoExtra,
        isCountered: calc.isCountered,
        counterMult: calc.counterMult,
      };
    });

    totalEffectiveDamage = targetPreviews.reduce((acc, t) => acc + t.effectiveDamage, 0);
  }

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
    handLevel,
    levelBonus,
    baseDamage: rawBase,
    scalingBonus,
    baseAoePenalty,
    totalMult: Number(totalMult.toFixed(2)),
    chargeMult,
    comboStreakApplied,
    comboMult,
    elemComboStreakApplied,
    elemComboMult,
    elemComboElement,
    flatFaceDamage,
    shieldDamageBonus,
    shieldThornsDamage,
    resonanceBonus,
    prismElementBonus,
    preElementDamage,
    isAoe,
    isPiercing: def.isPiercing,
    isSplitAoeThenRandom,
    hitCount: def.hitCount,
    extraEchoHits,
    extraEchoRatio,
    multiHitFlatBonus,
    extraElemComboSteps,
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
    formingIndices,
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
    const variants = getAchievableVariantsForHand(faces, handType);
    if (variants.length === 0) continue;

    let bestHandVariant                        = null;
    for (const v of variants) {
      if (v.commonSuits.length === 0) {
        const cand = buildEvaluationForHand(faces, handType, null, v.formingIndices, ctx);
        if (!bestHandVariant || scoreEvaluation(cand) > scoreEvaluation(bestHandVariant)) {
          bestHandVariant = cand;
        }
      } else {
        for (const suit of v.commonSuits) {
          const cand = buildEvaluationForHand(faces, handType, suit, v.formingIndices, ctx);
          if (!bestHandVariant || scoreEvaluation(cand) > scoreEvaluation(bestHandVariant)) {
            bestHandVariant = cand;
          }
        }
      }
    }
    if (bestHandVariant) {
      candidates.push(bestHandVariant);
    }
  }

  candidates.sort((a, b) => scoreEvaluation(b) - scoreEvaluation(a));

  const fallback =
    candidates[0] ??
    buildEvaluationForHand(faces, 'high_card', null, faces.map((_, i) => i), ctx);
  const preferred = preferredOverride
    ? candidates.find((c) => c.handType === preferredOverride)
    : undefined;

  return {
    best: preferred ?? fallback,
    alternatives: candidates,
  };
}
