import { ENEMY_ARCHETYPES, generateEncounterEnemies, instantiateEnemy } from './catalog/enemies.js';
import { getStageModifier, rollStageModifier } from './catalog/modifiers.js';
import {
  BASE_RUN_REROLLS,
  MAX_CHARGE_HOLD_DICE,
  MAX_STAGES,
  createVirtualDie,
} from './constants.js';
import { computeDamageAgainstEnemy, evaluateHand,                  } from './pokerEvaluator.js';
             
                
              
      
          
              
                   
               
             
                
                       
              
                
            
           
                  
            
                 

function getCounterElementForEnemy(element              )              {
  switch (element) {
    case 'fire':
      return 'water';
    case 'water':
      return 'wood';
    case 'wood':
      return 'fire';
    case 'undead':
      return 'light';
  }
}

let logCounter = 1;
let vfxEventCounter = 1;

function makeLog(key        , params                                  ) {
  logCounter += 1;
  return { id: `log_${Date.now()}_${logCounter}`, key, params };
}

export function getAllCombatDice(run          )        {
  const virtual = run.combat?.virtualDie ? [run.combat.virtualDie] : [];
  return [...run.dice, ...virtual];
}

export function getMaxPlayableDice(run          )         {
  const mod = getStageModifier(run.combat?.stageModifierId);
  return mod?.maxPlayDice ?? 5;
}

export function isRerollDisabled(run          )          {
  const mod = getStageModifier(run.combat?.stageModifierId);
  return Boolean(mod?.rerollDisabled);
}

export function resolveEffectiveFace(roll               , die     )          {
  const base = die.faces[roll.rolledFaceIndex] ?? die.faces[0];
  if (!roll.overrideRank && !roll.overrideSuit) {
    return base;
  }
  return {
    ...base,
    ranks: roll.overrideRank ? [roll.overrideRank] : [...base.ranks],
    suits: roll.overrideSuit ? [roll.overrideSuit] : [...base.suits],
    rankKind: roll.overrideRank ? 'single' : base.rankKind,
    suitKind: roll.overrideSuit ? 'single' : base.suitKind,
  };
}

export function computeHealMultiplier(equipment                 )         {
  let delta = 0;
  for (const eq of equipment) {
    if (eq.effects.healMultiplierDelta) delta += eq.effects.healMultiplierDelta;
  }
  return Math.max(0.25, 1 + delta);
}

export function computeShieldDelta(equipment                 )         {
  let delta = 0;
  for (const eq of equipment) {
    if (eq.effects.shieldGainDelta) delta += eq.effects.shieldGainDelta;
  }
  return delta;
}

export function getMaxRerolls(equipment                 )         {
  let bonus = 0;
  for (const eq of equipment) {
    if (eq.effects.maxRerollBonus) bonus += eq.effects.maxRerollBonus;
  }
  return Math.max(1, BASE_RUN_REROLLS + bonus);
}

export function applyHeal(run          , rawAmount        )                                          {
  if (rawAmount <= 0) return { run, actualHealed: 0 };
  const mult = computeHealMultiplier(run.equipment);
  const amount = Math.max(1, Math.round(rawAmount * mult));
  const nextHp = Math.min(run.maxHp, run.hp + amount);
  return {
    run: { ...run, hp: nextHp },
    actualHealed: nextHp - run.hp,
  };
}

function applyShieldDamageToEnemy(enemy            , damage        , piercing         )             {
  if (damage <= 0 || enemy.hp <= 0) return enemy;
  if (piercing) {
    return { ...enemy, hp: Math.max(0, enemy.hp - damage) };
  }
  const absorbed = Math.min(enemy.shield, damage);
  const leftover = damage - absorbed;
  return {
    ...enemy,
    shield: enemy.shield - absorbed,
    hp: Math.max(0, enemy.hp - leftover),
  };
}

function rollDiceArray(
  dice       ,
  rng              ,
)                                                    {
  let rerollCharges = 0;
  const rolls                  = dice.map((die, idx) => {
    const faceIdx = Math.floor(rng() * 6);
    const face = die.faces[faceIdx];
    const isCharge = face?.effect === 'reroll_charge';
    if (isCharge) {
      rerollCharges += face.effectValue ?? 1;
    }
    return {
      dieIndex: idx,
      rolledFaceIndex: faceIdx,
      rollNonce: 1,
      rerollChargeTriggered: isCharge,
    };
  });
  return { rolls, rerollCharges };
}

export function startCombat(
  run          ,
  stage        ,
  isElite         ,
  isBoss         ,
  rng               = Math.random,
  stageModifierId                         ,
)           {
  const resolvedModId                         =
    stageModifierId !== undefined
      ? stageModifierId
      : isBoss
        ? rollStageModifier('boss', rng).id
        : isElite
          ? rollStageModifier('elite', rng).id
          : null;
  const mod = getStageModifier(resolvedModId);
  const actIdx = stage <= 10 ? 0 : stage <= 20 ? 1 : 2;

  const baseEnemies = generateEncounterEnemies(stage, isElite, isBoss, rng);
  const startEnemyShield = mod?.enemyStartShieldByAct ? mod.enemyStartShieldByAct[actIdx] : 0;
  const enemies =
    startEnemyShield > 0
      ? baseEnemies.map((e) => ({ ...e, shield: e.shield + startEnemyShield }))
      : baseEnemies;

  let startShield = 0;
  let startSelfDmg = 0;
  let minRerollsFloor = 0;
  let autoWeaknessInfuse = false;
  for (const eq of run.equipment) {
    if (eq.effects.startCombatShield) startShield += eq.effects.startCombatShield;
    if (eq.effects.startCombatSelfDamage) startSelfDmg += eq.effects.startCombatSelfDamage;
    if (eq.effects.minRerollsPerStage) {
      minRerollsFloor = Math.max(minRerollsFloor, eq.effects.minRerollsPerStage);
    }
    if (eq.effects.startCombatAutoWeaknessInfuse) {
      autoWeaknessInfuse = true;
    }
  }

  const nextHp = Math.max(1, run.hp - startSelfDmg);
  const { rolls, rerollCharges } = rollDiceArray(run.dice, rng);
  const nextRerollsLeft = Math.max(run.rerollsLeft, minRerollsFloor) + rerollCharges;

  const initialInfused                =
    autoWeaknessInfuse && enemies[0] ? [getCounterElementForEnemy(enemies[0].element)] : [];

  const combat              = {
    stage,
    isElite,
    isBoss,
    stageModifierId: resolvedModId,
    turn: 1,
    enemies,
    rolls,
    virtualDie: null,
    selectedDiceIndices: [],
    lastPlayedIndices: [],
    chargedNextHand: false,
    pendingChargeBuff: false,
    pendingHeldIndices: [],
    lastComboHandType: null,
    comboStreak: 0,
    lastComboElements: [],
    elemComboStreak: 0,
    playerWeakTurns: mod?.startPlayerWeakTurns ?? 0,
    handPlayedThisTurn: false,
    activeTurnInfusedElements: initialInfused,
    nextHandDamageMult: 1,
    nextElementalDamageMult: 1,
    preferredHandOverride: null,
    combatLog: [makeLog('log.combat_start', { stage })],
    goldEarnedInCombat: 0,
    lastEnemyDamageToPlayer: 0,
    lastEnemyActions: [],
  };

  return {
    ...run,
    phase: 'combat',
    hp: nextHp,
    shield: startShield,
    rerollsLeft: nextRerollsLeft,
    combat,
  };
}

export function toggleSelectDie(run          , dieIndex        )           {
  if (!run.combat) return run;
  const maxIndex = getAllCombatDice(run).length - 1;
  if (dieIndex < 0 || dieIndex > maxIndex) return run;

  const maxPlay = getMaxPlayableDice(run);
  const current = run.combat.selectedDiceIndices;
  const exists = current.includes(dieIndex);
  let next          ;
  if (exists) {
    next = current.filter((i) => i !== dieIndex);
  } else {
    if (current.length >= maxPlay) {
      return run;
    }
    next = [...current, dieIndex];
  }

  return {
    ...run,
    combat: {
      ...run.combat,
      selectedDiceIndices: next,
      preferredHandOverride: null,
    },
  };
}

export function setSelectedDice(run          , indices          )           {
  if (!run.combat) return run;
  const allLen = getAllCombatDice(run).length;
  const maxPlay = getMaxPlayableDice(run);
  const filtered = indices
    .filter((i, pos) => i >= 0 && i < allLen && indices.indexOf(i) === pos)
    .slice(0, maxPlay);
  return {
    ...run,
    combat: {
      ...run.combat,
      selectedDiceIndices: filtered,
      preferredHandOverride: null,
    },
  };
}

export function rerollDice(
  run          ,
  targetIndices          ,
  rng               = Math.random,
)           {
  if (!run.combat || run.rerollsLeft <= 0 || isRerollDisabled(run)) {
    return run;
  }
  const uniqueTargets = Array.from(new Set(targetIndices)).slice(0, 5);
  if (uniqueTargets.length === 0 || targetIndices.length > 5) {
    return run;
  }

  const mod = getStageModifier(run.combat.stageModifierId);
  const rerollPenalty = mod?.rerollSelfDamage ?? 0;
  const nextHp = Math.max(0, run.hp - rerollPenalty);

  const dice = getAllCombatDice(run);
  const rerollSet = new Set(uniqueTargets);
  let bonusCharges = 0;

  const nextRolls = run.combat.rolls.map((roll) => {
    if (!rerollSet.has(roll.dieIndex)) return roll;
    const die = dice[roll.dieIndex];
    const nextFaceIdx = Math.floor(rng() * 6);
    const face = die?.faces[nextFaceIdx];
    let triggered = roll.rerollChargeTriggered ?? false;
    if (!triggered && face?.effect === 'reroll_charge') {
      bonusCharges += face.effectValue ?? 1;
      triggered = true;
    }
    return {
      dieIndex: roll.dieIndex,
      rolledFaceIndex: nextFaceIdx,
      rollNonce: roll.rollNonce + 1,
      rerollChargeTriggered: triggered,
    };
  });

  const nextCombat              = {
    ...run.combat,
    rolls: nextRolls,
    selectedDiceIndices: [],
    preferredHandOverride: null,
    combatLog: [
      ...run.combat.combatLog.slice(-14),
      makeLog('log.reroll', { count: uniqueTargets.length }),
    ],
  };

  if (nextHp <= 0) {
    return {
      ...run,
      hp: 0,
      phase: 'defeat',
      rerollsLeft: Math.max(0, run.rerollsLeft - 1 + bonusCharges),
      combat: nextCombat,
    };
  }

  return {
    ...run,
    hp: nextHp,
    rerollsLeft: Math.max(0, run.rerollsLeft - 1 + bonusCharges),
    combat: nextCombat,
  };
}

export function previewSelectedHand(
  run          ,
  selectedEnemyId               ,
)                              {
  const maxPlay = getMaxPlayableDice(run);
  if (
    !run.combat ||
    run.combat.selectedDiceIndices.length < 1 ||
    run.combat.selectedDiceIndices.length > maxPlay
  ) {
    return null;
  }
  const allDice = getAllCombatDice(run);
  const faces = run.combat.selectedDiceIndices.map((idx) => {
    const roll = run.combat .rolls.find((r) => r.dieIndex === idx) ;
    return resolveEffectiveFace(roll, allDice[idx]);
  });

  const ctx              = {
    equipment: run.equipment,
    scalingBonuses: run.scalingBonuses,
    handLevels: run.handLevels,
    isCharged: run.combat.chargedNextHand,
    playerShield: run.shield,
    playerWeakTurns: run.combat.playerWeakTurns,
    activeTurnInfusedElements: run.combat.activeTurnInfusedElements,
    nextHandDamageMult: run.combat.nextHandDamageMult,
    nextElementalDamageMult: run.combat.nextElementalDamageMult,
    enemies: run.combat.enemies,
    selectedEnemyId,
    lastComboHandType: run.combat.lastComboHandType,
    comboStreak: run.combat.comboStreak,
    lastComboElements: run.combat.lastComboElements,
    elemComboStreak: run.combat.elemComboStreak,
    stageModifier: getStageModifier(run.combat.stageModifierId),
  };

  return evaluateHand(faces, ctx, run.combat.preferredHandOverride);
}

export function setPreferredHandOverride(run          , handType                      )           {
  if (!run.combat) return run;
  return {
    ...run,
    combat: {
      ...run.combat,
      preferredHandOverride: handType,
    },
  };
}

                                    
                         
                    
                   
                   
                        
 

export function useConsumableInCombat(
  run          ,
  instanceId        ,
  payload                    = {},
  rng               = Math.random,
)           {
  if (!run.combat) return run;
  const itemIdx = run.consumables.findIndex((c) => c.instanceId === instanceId);
  if (itemIdx < 0) return run;

  const item = run.consumables[itemIdx];
  let nextRun           = {
    ...run,
    consumables: run.consumables.filter((c) => c.instanceId !== instanceId),
  };
  const combat = { ...nextRun.combat  };
  let enemies = combat.enemies.map((e) => ({ ...e }));

  const findTarget = ()                         =>
    enemies.find((e) => e.id === payload.targetEnemyId && e.hp > 0) ?? enemies.find((e) => e.hp > 0);

  switch (item.id) {
    case 'hourglass': {
      nextRun.rerollsLeft += 1;
      break;
    }
    case 'ruby_potion': {
      const healed = applyHeal(nextRun, 18);
      nextRun = healed.run;
      break;
    }
    case 'bastion_scroll': {
      const gain = Math.max(0, 14 + computeShieldDelta(nextRun.equipment));
      nextRun.shield += gain;
      break;
    }
    case 'shatter_hammer': {
      const target = findTarget();
      if (target) {
        target.shield = 0;
        const vulnMult = target.vulnerableTurns > 0 ? 1.35 : 1;
        const drMult =
          target.damageReductionTurns > 0 ? Math.max(0.1, 1 - (target.damageReductionPct || 0.35)) : 1;
        const dmg = Math.round(3 * vulnMult * drMult);
        target.hp = Math.max(0, target.hp - dmg);
      }
      break;
    }
    case 'element_infusion': {
      const el = payload.element ?? 'fire';
      if (!combat.activeTurnInfusedElements.includes(el)) {
        combat.activeTurnInfusedElements = [...combat.activeTurnInfusedElements, el];
      }
      break;
    }
    case 'alchemist_chisel': {
      const dieIdx = payload.dieIndex ?? 0;
      const rank = payload.rank ?? 6;
      combat.rolls = combat.rolls.map((r) => (r.dieIndex === dieIdx ? { ...r, overrideRank: rank } : r));
      break;
    }
    case 'prismatic_dye': {
      const dieIdx = payload.dieIndex ?? 0;
      const suit = payload.suit ?? 'ruby';
      combat.rolls = combat.rolls.map((r) => (r.dieIndex === dieIdx ? { ...r, overrideSuit: suit } : r));
      break;
    }
    case 'arcane_bolt': {
      const target = findTarget();
      if (target) {
        const vulnMult = target.vulnerableTurns > 0 ? 1.35 : 1;
        const drMult =
          target.damageReductionTurns > 0 ? Math.max(0.1, 1 - (target.damageReductionPct || 0.35)) : 1;
        const dmg = Math.round(16 * vulnMult * drMult);
        const updated = applyShieldDamageToEnemy(target, dmg, false);
        enemies = enemies.map((e) => (e.id === target.id ? updated : e));
      }
      break;
    }
    case 'shield_bash': {
      const target = findTarget();
      const bashDmg = nextRun.shield;
      if (target && bashDmg > 0) {
        const vulnMult = target.vulnerableTurns > 0 ? 1.35 : 1;
        const drMult =
          target.damageReductionTurns > 0 ? Math.max(0.1, 1 - (target.damageReductionPct || 0.35)) : 1;
        const dmg = Math.round(bashDmg * vulnMult * drMult);
        const updated = applyShieldDamageToEnemy(target, dmg, false);
        enemies = enemies.map((e) => (e.id === target.id ? updated : e));
      }
      nextRun.shield = Math.floor(nextRun.shield / 2);
      break;
    }
    case 'element_catalyst': {
      combat.nextElementalDamageMult = Number((combat.nextElementalDamageMult * 1.45).toFixed(3));
      break;
    }
    case 'breaker_seal': {
      enemies = enemies.map((e) =>
        e.hp > 0 ? { ...e, shield: 0, vulnerableTurns: e.vulnerableTurns + 2 } : e,
      );
      nextRun.shield = 0;
      break;
    }
    case 'phantom_die': {
      const rank = payload.rank ?? 6;
      const virtualDie = createVirtualDie(rank, rng);
      const rolledIdx = Math.floor(rng() * 6);
      combat.virtualDie = virtualDie;
      combat.rolls = [
        ...combat.rolls.filter((r) => r.dieIndex !== 6),
        { dieIndex: 6, rolledFaceIndex: rolledIdx, rollNonce: 1 },
      ];
      nextRun.hp = Math.max(0, nextRun.hp - 5);
      break;
    }
    case 'fireflask': {
      enemies = enemies.map((e) => {
        if (e.hp <= 0) return e;
        const vulnMult = e.vulnerableTurns > 0 ? 1.35 : 1;
        const drMult = e.damageReductionTurns > 0 ? Math.max(0.1, 1 - (e.damageReductionPct || 0.35)) : 1;
        const dmg = Math.round(18 * vulnMult * drMult);
        return applyShieldDamageToEnemy(e, dmg, false);
      });
      nextRun.hp = Math.max(0, nextRun.hp - 4);
      break;
    }
    case 'element_overdrive': {
      combat.activeTurnInfusedElements = ['fire', 'water', 'wood', 'light'];
      combat.nextHandDamageMult = Number((combat.nextHandDamageMult * 1.55).toFixed(3));
      nextRun.hp = Math.max(0, nextRun.hp - 6);
      break;
    }
    case 'blood_pact': {
      combat.nextHandDamageMult = Number((combat.nextHandDamageMult * 2.0).toFixed(3));
      nextRun.hp = Math.max(0, nextRun.hp - 12);
      break;
    }
  }

  combat.enemies = enemies;
  combat.combatLog = [...combat.combatLog.slice(-14), makeLog('log.use_consumable', { item: item.nameKey })];
  nextRun.combat = combat;

  if (nextRun.hp <= 0) {
    return { ...nextRun, hp: 0, phase: 'defeat' };
  }

  if (enemies.every((e) => e.hp <= 0)) {
    return finalizeCombatVictory(nextRun);
  }

  return nextRun;
}

/**
 * Charge / Hold Turn: Player holds up to 4 selected dice for 1 turn; enemies act once,
 * all unheld dice reroll for free, and next turn player attack deals x1.5 damage.
 */
export function chargeHoldTurn(run          , rng               = Math.random)           {
  if (!run.combat) return run;
  const held = run.combat.selectedDiceIndices;
  if (held.length > MAX_CHARGE_HOLD_DICE) {
    return run;
  }

  const allDice = getAllCombatDice(run);
  const holdSet = new Set(held);
  const unheldIndices = allDice.map((_, idx) => idx).filter((idx) => !holdSet.has(idx));

  const preparedRun           = {
    ...run,
    combat: {
      ...run.combat,
      lastPlayedIndices: unheldIndices,
      pendingChargeBuff: true,
      pendingHeldIndices: [...held],
      preferredHandOverride: null,
      lastPlayedSummary: undefined,
      combatLog: [
        ...run.combat.combatLog.slice(-14),
        makeLog('log.charge_hold', { held: held.length }),
      ],
    },
  };

  return resolveEnemyTurnStep(preparedRun, rng);
}

export function resolvePlayerAttackStep(
  run          ,
  selectedEnemyId               ,
  rng               = Math.random,
)           {
  const maxPlay = getMaxPlayableDice(run);
  if (
    !run.combat ||
    run.combat.selectedDiceIndices.length < 1 ||
    run.combat.selectedDiceIndices.length > maxPlay
  ) {
    return run;
  }

  const preview = previewSelectedHand(run, selectedEnemyId);
  if (!preview) return run;

  const evalResult = preview.best;
  const playedIndices = [...run.combat.selectedDiceIndices];
  let nextRun = { ...run };
  const combat = { ...nextRun.combat  };

  // Consume Charge buff once played
  combat.chargedNextHand = false;

  // Update stats & scaling equipment
  const nextScaling = { ...nextRun.scalingBonuses };
  for (const eq of nextRun.equipment) {
    const inc = eq.effects.scalingHands?.[evalResult.handType];
    if (inc) {
      nextScaling[evalResult.handType] = (nextScaling[evalResult.handType] ?? 0) + inc;
    }
    if (
      eq.effects.multiHitScalingBonus &&
      (evalResult.handType === 'two_pair' || evalResult.handType === 'full_house')
    ) {
      nextScaling[evalResult.handType] =
        (nextScaling[evalResult.handType] ?? 0) + eq.effects.multiHitScalingBonus;
    }
  }
  nextRun.scalingBonuses = nextScaling;

  // Player self-damage + astral_omni reroll penalty
  let extraHpPenalty = 0;
  if (evalResult.nextTurnRerollPenalty < 0) {
    const needed = Math.abs(evalResult.nextTurnRerollPenalty);
    const taken = Math.min(nextRun.rerollsLeft, needed);
    nextRun.rerollsLeft -= taken;
    const unpaid = needed - taken;
    if (unpaid > 0) {
      extraHpPenalty = unpaid * 4;
    }
  }

  const totalSelfDmg = evalResult.selfDamage + extraHpPenalty;
  if (totalSelfDmg > 0) {
    nextRun.hp = Math.max(0, nextRun.hp - totalSelfDmg);
  }
  if (evalResult.clearAllShield) {
    nextRun.shield = 0;
  }
  if (evalResult.shieldGain > 0) {
    nextRun.shield += evalResult.shieldGain;
  }
  if (evalResult.healGain > 0) {
    nextRun.hp = Math.min(nextRun.maxHp, nextRun.hp + evalResult.healGain);
  }
  if (evalResult.goldGain > 0) {
    nextRun.gold += evalResult.goldGain;
    combat.goldEarnedInCombat += evalResult.goldGain;
  }

  // Execute hits against mutable cloned enemies list
  const enemies = combat.enemies.map((e) => ({ ...e }));
  const hitEvents                = [];
  const aggMap = new Map 
           
                                                                                  
   ();
  let anyCountered = false;
  let totalDealt = 0;

  const applyHitToTarget = (
    targetEnemy            ,
    dmgAmount        ,
    isCountered         ,
    counterMult        ,
    isAoeHit = false,
    isReflectHit = false,
    applyStatuses = true,
  ) => {
    if (targetEnemy.hp <= 0) return;
    const post = applyShieldDamageToEnemy(targetEnemy, dmgAmount, !isReflectHit && evalResult.isPiercing);
    targetEnemy.shield = post.shield;
    targetEnemy.hp = post.hp;

    if (targetEnemy.hp > 0 && applyStatuses) {
      if (evalResult.vulnerableTurns > 0) {
        targetEnemy.vulnerableTurns += evalResult.vulnerableTurns;
      }
      if (evalResult.stunApplied) {
        if (targetEnemy.isBoss) {
          targetEnemy.weakTurns += 2;
        } else {
          targetEnemy.stunned = true;
        }
      }
    }

    if (isCountered) anyCountered = true;
    totalDealt += dmgAmount;
    hitEvents.push({
      enemyId: targetEnemy.id,
      damage: dmgAmount,
      isCountered,
      counterMult,
      isAoe: isAoeHit,
      isReflect: isReflectHit,
    });
    const prev = aggMap.get(targetEnemy.id);
    if (prev) {
      prev.damage += dmgAmount;
      prev.isCountered = prev.isCountered || isCountered;
      prev.counterMult = Math.max(prev.counterMult, counterMult);
    } else {
      aggMap.set(targetEnemy.id, {
        enemyId: targetEnemy.id,
        damage: dmgAmount,
        isCountered,
        counterMult,
      });
    }
  };

  const pickRandomLiving = ()                    => {
    const alive = enemies.filter((e) => e.hp > 0);
    if (alive.length === 0) return null;
    const raw = Math.floor(rng() * alive.length);
    const idx = Math.max(0, Math.min(alive.length - 1, raw));
    return alive[idx];
  };

  const livingAtStart = enemies.filter((e) => e.hp > 0);
  const selectedTarget =
    livingAtStart.find((e) => e.id === selectedEnemyId) ?? livingAtStart[0] ?? null;

  if (evalResult.isSplitAoeThenRandom) {
    // Hit 1: 50% AOE across all living enemies
    for (const enemy of livingAtStart) {
      const calc = computeDamageAgainstEnemy(
        evalResult.preElementDamage,
        enemy,
        evalResult.attackElements,
        nextRun.equipment,
      );
      const hit1Dmg = Math.floor(calc.effectiveDamage / 2) + evalResult.multiHitFlatBonus;
      applyHitToTarget(enemy, hit1Dmg, calc.isCountered, calc.counterMult, true, false, false);
    }
    // Hit 2: 50% random single living enemy (or same enemy if only 1 left)
    const randTarget = pickRandomLiving();
    if (randTarget) {
      const calc = computeDamageAgainstEnemy(
        evalResult.preElementDamage,
        randTarget,
        evalResult.attackElements,
        nextRun.equipment,
      );
      const hit2Dmg =
        calc.effectiveDamage - Math.floor(calc.effectiveDamage / 2) + evalResult.multiHitFlatBonus;
      applyHitToTarget(randTarget, hit2Dmg, calc.isCountered, calc.counterMult, false, false, true);
    }
    // Bonus Echo hits (Echo Gauntlet) -> random living target
    for (let eHit = 0; eHit < evalResult.extraEchoHits; eHit += 1) {
      const echoTarget = pickRandomLiving();
      if (!echoTarget) break;
      const calc = computeDamageAgainstEnemy(
        evalResult.preElementDamage,
        echoTarget,
        evalResult.attackElements,
        nextRun.equipment,
      );
      const baseHalf = Math.floor(calc.effectiveDamage / 2);
      const echoDmg =
        Math.max(1, Math.round(baseHalf * evalResult.extraEchoRatio)) + evalResult.multiHitFlatBonus;
      applyHitToTarget(echoTarget, echoDmg, calc.isCountered, calc.counterMult, false, false, false);
    }
  } else if (evalResult.hitCount >= 2) {
    // Hit 1 hits player-selected enemy (or all living enemies if AOE face is included)
    const firstTargets = evalResult.isAoe ? livingAtStart : selectedTarget ? [selectedTarget] : [];
    for (const target of firstTargets) {
      const calc = computeDamageAgainstEnemy(
        evalResult.preElementDamage,
        target,
        evalResult.attackElements,
        nextRun.equipment,
      );
      const hit1Dmg = Math.floor(calc.effectiveDamage / evalResult.hitCount) + evalResult.multiHitFlatBonus;
      applyHitToTarget(
        target,
        hit1Dmg,
        calc.isCountered,
        calc.counterMult,
        evalResult.isAoe,
        false,
        true,
      );
    }
    // Hits 2..hitCount: random living enemy (if only 1 living, hits that same enemy)
    for (let h = 1; h < evalResult.hitCount; h += 1) {
      const randTarget = pickRandomLiving();
      if (!randTarget) break;
      const calc = computeDamageAgainstEnemy(
        evalResult.preElementDamage,
        randTarget,
        evalResult.attackElements,
        nextRun.equipment,
      );
      const hit1Part = Math.floor(calc.effectiveDamage / evalResult.hitCount);
      const thisPart =
        h === evalResult.hitCount - 1
          ? calc.effectiveDamage - hit1Part * (evalResult.hitCount - 1)
          : hit1Part;
      applyHitToTarget(
        randTarget,
        thisPart + evalResult.multiHitFlatBonus,
        calc.isCountered,
        calc.counterMult,
        false,
        false,
        h === evalResult.hitCount - 1,
      );
    }
    // Bonus Echo hits -> random living enemy
    for (let eHit = 0; eHit < evalResult.extraEchoHits; eHit += 1) {
      const echoTarget = pickRandomLiving();
      if (!echoTarget) break;
      const calc = computeDamageAgainstEnemy(
        evalResult.preElementDamage,
        echoTarget,
        evalResult.attackElements,
        nextRun.equipment,
      );
      const hit1Part = Math.floor(calc.effectiveDamage / evalResult.hitCount);
      const echoDmg =
        Math.max(1, Math.round(hit1Part * evalResult.extraEchoRatio)) + evalResult.multiHitFlatBonus;
      applyHitToTarget(echoTarget, echoDmg, calc.isCountered, calc.counterMult, false, false, false);
    }
  } else {
    // Single-hit attack (or AOE single hit)
    const targets = evalResult.isAoe ? livingAtStart : selectedTarget ? [selectedTarget] : [];
    for (const target of targets) {
      const calc = computeDamageAgainstEnemy(
        evalResult.preElementDamage,
        target,
        evalResult.attackElements,
        nextRun.equipment,
      );
      applyHitToTarget(
        target,
        calc.effectiveDamage,
        calc.isCountered,
        calc.counterMult,
        evalResult.isAoe,
        false,
        true,
      );
    }
  }

  // Fortress Mirror shield-reflect trigger
  for (const eq of nextRun.equipment) {
    if (eq.effects.shieldReflectRatio && evalResult.shieldGain > 0) {
      const reflectTarget = pickRandomLiving();
      if (reflectTarget) {
        const reflectDmg = Math.max(1, Math.round(evalResult.shieldGain * eq.effects.shieldReflectRatio));
        applyHitToTarget(reflectTarget, reflectDmg, false, 1, false, true, false);
      }
    }
    if (eq.effects.counterHeal && anyCountered && nextRun.hp > 0) {
      nextRun = applyHeal(nextRun, eq.effects.counterHeal).run;
    }
  }

  nextRun.stats = {
    ...nextRun.stats,
    handsPlayed: nextRun.stats.handsPlayed + 1,
    highestSingleHandDamage: Math.max(nextRun.stats.highestSingleHandDamage, totalDealt),
  };

  // Update consecutive element combo streak
  if (evalResult.attackElements.length === 0) {
    combat.lastComboElements = [];
    combat.elemComboStreak = 0;
  } else {
    const matching = combat.lastComboElements.filter((el) =>
      evalResult.attackElements.includes(el),
    );
    if (combat.elemComboStreak >= 1 && matching.length > 0) {
      combat.lastComboElements = matching;
      combat.elemComboStreak = evalResult.elemComboStreakApplied + evalResult.extraElemComboSteps;
    } else {
      combat.lastComboElements = [...evalResult.attackElements];
      combat.elemComboStreak = 1 + evalResult.extraElemComboSteps;
    }
  }

  vfxEventCounter += 1;
  combat.enemies = enemies;
  combat.lastPlayedIndices = playedIndices;
  combat.selectedDiceIndices = [];
  combat.lastComboHandType = evalResult.handType;
  combat.comboStreak = evalResult.comboStreakApplied;
  combat.lastEnemyDamageToPlayer = 0;
  combat.lastEnemyActions = [];
  combat.lastPlayedSummary = {
    eventId: vfxEventCounter,
    handType: evalResult.handType,
    totalDamage: totalDealt,
    attackElements: evalResult.attackElements,
    counteredEnemyIds: hitEvents.filter((h) => h.isCountered).map((h) => h.enemyId),
    isAoe: evalResult.isAoe || evalResult.isSplitAoeThenRandom,
    hitCount: hitEvents.length,
    shieldGain: evalResult.shieldGain,
    healGain: evalResult.healGain,
    selfDamage: totalSelfDmg,
    targetEvents: Array.from(aggMap.values()),
    hitEvents,
  };
  combat.combatLog = [
    ...combat.combatLog.slice(-14),
    makeLog('log.play_hand', {
      hand: evalResult.handType,
      dmg: totalDealt,
    }),
  ];

  nextRun.combat = combat;

  if (nextRun.hp <= 0) {
    return { ...nextRun, hp: 0, phase: 'defeat' };
  }

  if (enemies.every((e) => e.hp <= 0)) {
    return finalizeCombatVictory(nextRun);
  }

  return nextRun;
}

export function resolveEnemyTurnStep(run          , rng               = Math.random)           {
  if (!run.combat) return run;
  let nextRun = { ...run };
  let combat = { ...nextRun.combat  };
  const hpBeforeEnemy = nextRun.hp;

  // Turn-end self damage (e.g., gambler_pocketwatch)
  for (const eq of nextRun.equipment) {
    if (eq.effects.turnEndSelfDamage) {
      nextRun.hp = Math.max(0, nextRun.hp - eq.effects.turnEndSelfDamage);
    }
  }
  if (nextRun.hp <= 0) {
    return { ...nextRun, hp: 0, phase: 'defeat' };
  }

  const nextEnemies               = [];
  const summoned               = [];
  const enemyActions                     = [];
  const scale = Math.pow(1.18, Math.max(0, combat.stage - MAX_STAGES));

  for (const enemy of combat.enemies) {
    if (enemy.hp <= 0) {
      nextEnemies.push(enemy);
      continue;
    }

    const updated = { ...enemy };
    updated.damageReductionTurns = Math.max(0, updated.damageReductionTurns - 1);
    if (updated.damageReductionTurns === 0) {
      updated.damageReductionPct = 0;
    }

    if (updated.stunned) {
      updated.stunned = false;
    } else {
      const intent = updated.intent;
      const weakFactor = updated.weakTurns > 0 ? 0.75 : 1;
      const calcAtk = (base        ) => Math.max(1, Math.round((base + updated.attackBonus) * weakFactor));

      let actionDmgToHp = 0;
      let actionBlocked = 0;
      let actionHits = 1;
      let actionShieldGained = 0;
      let actionBuffVal = 0;
      let actionDrApplied = false;
      let actionSummoned = false;

      const applyHitToPlayer = (dmg        ) => {
        const absorbed = Math.min(nextRun.shield, dmg);
        actionBlocked += absorbed;
        nextRun.shield -= absorbed;
        const leftover = dmg - absorbed;
        actionDmgToHp += leftover;
        nextRun.hp = Math.max(0, nextRun.hp - leftover);
      };

      switch (intent.type) {
        case 'attack': {
          applyHitToPlayer(calcAtk(intent.value));
          break;
        }
        case 'multi_attack': {
          const hits = intent.hits ?? 2;
          actionHits = hits;
          for (let h = 0; h < hits; h += 1) {
            applyHitToPlayer(calcAtk(intent.value));
          }
          break;
        }
        case 'shield': {
          actionShieldGained = intent.shieldValue ?? 10;
          updated.shield += actionShieldGained;
          break;
        }
        case 'damage_reduction': {
          actionDrApplied = true;
          updated.damageReductionTurns = 1;
          updated.damageReductionPct = intent.damageReductionPct ?? 0.35;
          break;
        }
        case 'buff_attack': {
          actionBuffVal = intent.value;
          updated.attackBonus += intent.value;
          break;
        }
        case 'summon_totem': {
          const livingCount = combat.enemies.filter((e) => e.hp > 0).length + summoned.length;
          if (livingCount < 3) {
            const totemIds = ['fate_totem_fire', 'fate_totem_water', 'fate_totem_wood'];
            const pick = totemIds[Math.floor(rng() * totemIds.length)];
            summoned.push(instantiateEnemy(pick, scale));
            actionSummoned = true;
          }
          break;
        }
      }

      enemyActions.push({
        enemyId: enemy.id,
        intentType: intent.type,
        damageToPlayer: actionDmgToHp,
        blockedByShield: actionBlocked,
        hits: actionHits,
        shieldGained: actionShieldGained,
        buffValue: actionBuffVal,
        damageReductionApplied: actionDrApplied,
        summoned: actionSummoned,
      });
    }

    const arch = ENEMY_ARCHETYPES[updated.templateId];
    if (arch && arch.intents.length > 0) {
      const nextPatternIdx = (updated.intentPatternIndex + 1) % arch.intents.length;
      const nextTemplateIntent = arch.intents[nextPatternIdx];
      updated.intentPatternIndex = nextPatternIdx;
      updated.intent = {
        ...nextTemplateIntent,
        value:
          nextTemplateIntent.value > 0
            ? Math.max(1, Math.round(nextTemplateIntent.value * (1 + (scale - 1) * 0.75)))
            : 0,
        shieldValue: nextTemplateIntent.shieldValue
          ? Math.round(nextTemplateIntent.shieldValue * (1 + (scale - 1) * 0.6))
          : undefined,
      };
    }

    updated.vulnerableTurns = Math.max(0, updated.vulnerableTurns - 1);
    updated.weakTurns = Math.max(0, updated.weakTurns - 1);
    nextEnemies.push(updated);
  }

  const enemyDmgToPlayer = Math.max(0, hpBeforeEnemy - nextRun.hp);

  if (nextRun.hp <= 0) {
    nextRun.combat = {
      ...combat,
      enemies: [...nextEnemies, ...summoned],
      pendingChargeBuff: false,
      pendingHeldIndices: [],
      lastEnemyDamageToPlayer: enemyDmgToPlayer,
      lastEnemyActions: enemyActions,
    };
    return { ...nextRun, hp: 0, phase: 'defeat' };
  }

  // === START NEXT PLAYER TURN ===
  // Shield expires (or retains ratio if Iron Bastion Seal equipped)
  let retainRatio = 0;
  for (const eq of nextRun.equipment) {
    if (eq.effects.retainShieldRatio) {
      retainRatio = Math.max(retainRatio, eq.effects.retainShieldRatio);
    }
    if (eq.effects.turnStartSelfDamage) {
      nextRun.hp = Math.max(0, nextRun.hp - eq.effects.turnStartSelfDamage);
    }
  }
  nextRun.shield = retainRatio > 0 ? Math.floor(nextRun.shield * retainRatio) : 0;

  if (nextRun.hp <= 0) {
    nextRun.combat = {
      ...combat,
      enemies: [...nextEnemies, ...summoned],
      pendingChargeBuff: false,
      pendingHeldIndices: [],
      lastEnemyDamageToPlayer: enemyDmgToPlayer,
      lastEnemyActions: enemyActions,
    };
    return { ...nextRun, hp: 0, phase: 'defeat' };
  }

  // Balatro keep-unplayed (or Charge-held) dice: re-roll ONLY `lastPlayedIndices`
  const allDice = getAllCombatDice(nextRun);
  const playedSet = new Set(combat.lastPlayedIndices);
  let bonusCharges = 0;

  const nextRolls                  = combat.rolls.map((prevRoll) => {
    if (!playedSet.has(prevRoll.dieIndex)) {
      return {
        dieIndex: prevRoll.dieIndex,
        rolledFaceIndex: prevRoll.rolledFaceIndex,
        rollNonce: prevRoll.rollNonce,
        rerollChargeTriggered: false,
      };
    }
    const die = allDice[prevRoll.dieIndex];
    const nextFaceIdx = Math.floor(rng() * 6);
    const face = die?.faces[nextFaceIdx];
    const isCharge = face?.effect === 'reroll_charge';
    if (isCharge) {
      bonusCharges += face.effectValue ?? 1;
    }
    return {
      dieIndex: prevRoll.dieIndex,
      rolledFaceIndex: nextFaceIdx,
      rollNonce: prevRoll.rollNonce + 1,
      rerollChargeTriggered: isCharge,
    };
  });

  const nextCharged = Boolean(combat.pendingChargeBuff);
  const nextSelected = nextCharged ? [...combat.pendingHeldIndices] : [];

  nextRun.rerollsLeft += bonusCharges;
  combat = {
    ...combat,
    turn: combat.turn + 1,
    enemies: [...nextEnemies, ...summoned],
    rolls: nextRolls,
    selectedDiceIndices: nextSelected,
    lastPlayedIndices: [],
    chargedNextHand: nextCharged,
    pendingChargeBuff: false,
    pendingHeldIndices: [],
    playerWeakTurns: Math.max(0, combat.playerWeakTurns - 1),
    activeTurnInfusedElements: [],
    nextHandDamageMult: 1,
    nextElementalDamageMult: 1,
    preferredHandOverride: null,
    lastEnemyDamageToPlayer: enemyDmgToPlayer,
    lastEnemyActions: enemyActions,
  };

  return {
    ...nextRun,
    combat,
  };
}

export function playSelectedHand(
  run          ,
  selectedEnemyId               ,
  rng               = Math.random,
)           {
  const afterAttack = resolvePlayerAttackStep(run, selectedEnemyId, rng);
  if (
    afterAttack.phase !== 'combat' ||
    !afterAttack.combat ||
    afterAttack.combat.enemies.every((e) => e.hp <= 0)
  ) {
    return afterAttack;
  }
  return resolveEnemyTurnStep(afterAttack, rng);
}

function finalizeCombatVictory(run          )           {
  if (!run.combat) return run;
  const enemiesKilled = run.combat.enemies.length;
  const goldBonus = run.combat.isBoss ? 55 : run.combat.isElite ? 38 : 22;

  let nextRun           = {
    ...run,
    gold: run.gold + goldBonus,
    shield: 0,
    stats: {
      ...run.stats,
      stagesCleared: run.stats.stagesCleared + 1,
      enemiesDefeated: run.stats.enemiesDefeated + enemiesKilled,
    },
  };

  for (const eq of nextRun.equipment) {
    if (eq.effects.winHeal) {
      nextRun = applyHeal(nextRun, eq.effects.winHeal).run;
    }
  }

  return nextRun;
}
