import { ENEMY_ARCHETYPES, generateEncounterEnemies, instantiateEnemy } from './catalog/enemies.js';
import {
  BASE_REROLLS_PER_TURN,
  createVirtualDie,
} from './constants.js';
import { evaluateHand,                  } from './pokerEvaluator.js';
             
                
              
      
          
              
             
                
                       
                
            
           
            
                 

let logCounter = 1;
function makeLog(key        , params                                  ) {
  logCounter += 1;
  return { id: `log_${Date.now()}_${logCounter}`, key, params };
}

export function getAllCombatDice(run          )        {
  const virtual = run.combat?.virtualDie ? [run.combat.virtualDie] : [];
  return [...run.dice, ...virtual];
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

export function computeBaseRerolls(equipment                 )         {
  let bonus = 0;
  for (const eq of equipment) {
    if (eq.effects.rerollBonus) bonus += eq.effects.rerollBonus;
  }
  return Math.max(0, BASE_REROLLS_PER_TURN + bonus);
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
)           {
  const enemies = generateEncounterEnemies(stage, isElite, isBoss, rng);

  let startShield = 0;
  let startSelfDmg = 0;
  for (const eq of run.equipment) {
    if (eq.effects.startCombatShield) startShield += eq.effects.startCombatShield;
    if (eq.effects.startCombatSelfDamage) startSelfDmg += eq.effects.startCombatSelfDamage;
  }

  const nextHp = Math.max(1, run.hp - startSelfDmg);
  const { rolls, rerollCharges } = rollDiceArray(run.dice, rng);
  const rerollsLeft = computeBaseRerolls(run.equipment) + rerollCharges;

  const combat              = {
    stage,
    isElite,
    isBoss,
    turn: 1,
    enemies,
    rolls,
    virtualDie: null,
    selectedDiceIndices: [],
    rerollsLeft,
    nextTurnRerollModifier: 0,
    playerWeakTurns: 0,
    handPlayedThisTurn: false,
    activeTurnInfusedElements: [],
    nextHandDamageMult: 1,
    nextElementalDamageMult: 1,
    preferredHandOverride: null,
    combatLog: [makeLog('log.combat_start', { stage })],
    goldEarnedInCombat: 0,
  };

  return {
    ...run,
    phase: 'combat',
    hp: nextHp,
    shield: startShield,
    combat,
  };
}

export function toggleSelectDie(run          , dieIndex        )           {
  if (!run.combat) return run;
  const maxIndex = getAllCombatDice(run).length - 1;
  if (dieIndex < 0 || dieIndex > maxIndex) return run;

  const current = run.combat.selectedDiceIndices;
  const exists = current.includes(dieIndex);
  let next          ;
  if (exists) {
    next = current.filter((i) => i !== dieIndex);
  } else {
    if (current.length >= 5) {
      // Drop oldest selection if player taps a 6th die? Better: replace earliest or stay capped?
      // Keeping capped at 5 prevents accidental deselection; let's keep capped at 5 cleanly.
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
  const filtered = indices.filter((i, pos) => i >= 0 && i < allLen && indices.indexOf(i) === pos).slice(0, 5);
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
  if (!run.combat || run.combat.rerollsLeft <= 0 || targetIndices.length === 0) {
    return run;
  }

  const dice = getAllCombatDice(run);
  const rerollSet = new Set(targetIndices);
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
      rerollChargeTriggered: triggered,
    };
  });

  return {
    ...run,
    combat: {
      ...run.combat,
      rolls: nextRolls,
      rerollsLeft: Math.max(0, run.combat.rerollsLeft - 1 + bonusCharges),
      preferredHandOverride: null,
      combatLog: [
        ...run.combat.combatLog.slice(-14),
        makeLog('log.reroll', { count: targetIndices.length }),
      ],
    },
  };
}

export function previewSelectedHand(
  run          ,
  selectedEnemyId               ,
)                              {
  if (!run.combat || run.combat.selectedDiceIndices.length !== 5) return null;
  const allDice = getAllCombatDice(run);
  const faces = run.combat.selectedDiceIndices.map((idx) => {
    const roll = run.combat .rolls.find((r) => r.dieIndex === idx) ;
    return resolveEffectiveFace(roll, allDice[idx]);
  });

  const ctx              = {
    equipment: run.equipment,
    scalingBonuses: run.scalingBonuses,
    playerShield: run.shield,
    playerWeakTurns: run.combat.playerWeakTurns,
    activeTurnInfusedElements: run.combat.activeTurnInfusedElements,
    nextHandDamageMult: run.combat.nextHandDamageMult,
    nextElementalDamageMult: run.combat.nextElementalDamageMult,
    enemies: run.combat.enemies,
    selectedEnemyId,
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
  let combat = { ...nextRun.combat  };
  let enemies = combat.enemies.map((e) => ({ ...e }));

  const findTarget = ()                         =>
    enemies.find((e) => e.id === payload.targetEnemyId && e.hp > 0) ?? enemies.find((e) => e.hp > 0);

  switch (item.id) {
    case 'hourglass': {
      combat.rerollsLeft += 1;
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
        const dmg = target.vulnerableTurns > 0 ? Math.round(3 * 1.35) : 3;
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
        const dmg = target.vulnerableTurns > 0 ? Math.round(16 * 1.35) : 16;
        const updated = applyShieldDamageToEnemy(target, dmg, false);
        enemies = enemies.map((e) => (e.id === target.id ? updated : e));
      }
      break;
    }
    case 'shield_bash': {
      const target = findTarget();
      const bashDmg = nextRun.shield;
      if (target && bashDmg > 0) {
        const dmg = target.vulnerableTurns > 0 ? Math.round(bashDmg * 1.35) : bashDmg;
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
      const virtualDie = createVirtualDie(rank);
      const rolledIdx = Math.floor(rng() * 6);
      combat.virtualDie = virtualDie;
      combat.rolls = [
        ...combat.rolls.filter((r) => r.dieIndex !== 6),
        { dieIndex: 6, rolledFaceIndex: rolledIdx },
      ];
      nextRun.hp = Math.max(0, nextRun.hp - 5);
      break;
    }
    case 'fireflask': {
      enemies = enemies.map((e) => {
        if (e.hp <= 0) return e;
        const dmg = e.vulnerableTurns > 0 ? Math.round(18 * 1.35) : 18;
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

export function playSelectedHand(
  run          ,
  selectedEnemyId               ,
  rng               = Math.random,
)           {
  if (!run.combat || run.combat.selectedDiceIndices.length !== 5) {
    return run;
  }

  const preview = previewSelectedHand(run, selectedEnemyId);
  if (!preview) return run;

  const evalResult = preview.best;
  let nextRun = { ...run };
  let combat = { ...nextRun.combat  };

  // Update stats & scaling equipment
  const nextScaling = { ...nextRun.scalingBonuses };
  for (const eq of nextRun.equipment) {
    const inc = eq.effects.scalingHands?.[evalResult.handType];
    if (inc) {
      nextScaling[evalResult.handType] = (nextScaling[evalResult.handType] ?? 0) + inc;
    }
  }
  nextRun.scalingBonuses = nextScaling;
  nextRun.stats = {
    ...nextRun.stats,
    handsPlayed: nextRun.stats.handsPlayed + 1,
    highestSingleHandDamage: Math.max(nextRun.stats.highestSingleHandDamage, evalResult.totalEffectiveDamage),
  };

  // Player self-damage, shield, heal, gold
  if (evalResult.selfDamage > 0) {
    nextRun.hp = Math.max(0, nextRun.hp - evalResult.selfDamage);
  }
  if (evalResult.clearAllShield) {
    nextRun.shield = 0;
  }
  if (evalResult.shieldGain > 0) {
    nextRun.shield += evalResult.shieldGain;
  }
  if (evalResult.healGain > 0) {
    // evalResult.healGain already includes heal multiplier!
    nextRun.hp = Math.min(nextRun.maxHp, nextRun.hp + evalResult.healGain);
  }
  if (evalResult.goldGain > 0) {
    nextRun.gold += evalResult.goldGain;
    combat.goldEarnedInCombat += evalResult.goldGain;
  }

  // Apply damage & statuses to enemies
  const previewMap = new Map(evalResult.targetPreviews.map((p) => [p.enemyId, p]));
  let enemies = combat.enemies.map((enemy) => {
    const targetInfo = previewMap.get(enemy.id);
    if (!targetInfo || enemy.hp <= 0) return enemy;

    let updated = { ...enemy };
    if (evalResult.hitCount === 2) {
      const hit1 = Math.floor(targetInfo.effectiveDamage / 2);
      const hit2 = targetInfo.effectiveDamage - hit1;
      updated = applyShieldDamageToEnemy(updated, hit1, evalResult.isPiercing);
      updated = applyShieldDamageToEnemy(updated, hit2, evalResult.isPiercing);
    } else {
      updated = applyShieldDamageToEnemy(updated, targetInfo.effectiveDamage, evalResult.isPiercing);
    }

    if (updated.hp > 0) {
      if (evalResult.vulnerableTurns > 0) {
        updated.vulnerableTurns += evalResult.vulnerableTurns;
      }
      if (evalResult.stunApplied) {
        if (updated.isBoss) {
          updated.weakTurns += 2;
        } else {
          updated.stunned = true;
        }
      }
    }
    return updated;
  });

  combat.enemies = enemies;
  combat.nextTurnRerollModifier += evalResult.nextTurnRerollPenalty;
  combat.lastPlayedSummary = {
    handType: evalResult.handType,
    totalDamage: evalResult.totalEffectiveDamage,
    attackElements: evalResult.attackElements,
    counteredEnemyIds: evalResult.targetPreviews.filter((t) => t.isCountered).map((t) => t.enemyId),
  };
  combat.combatLog = [
    ...combat.combatLog.slice(-14),
    makeLog('log.play_hand', {
      hand: evalResult.handType,
      dmg: evalResult.totalEffectiveDamage,
    }),
  ];

  nextRun.combat = combat;

  if (nextRun.hp <= 0) {
    return { ...nextRun, hp: 0, phase: 'defeat' };
  }

  if (enemies.every((e) => e.hp <= 0)) {
    return finalizeCombatVictory(nextRun);
  }

  // === ENEMY TURN ===
  return resolveEnemyTurn(nextRun, rng);
}

function resolveEnemyTurn(run          , rng              )           {
  if (!run.combat) return run;
  let nextRun = { ...run };
  let combat = { ...nextRun.combat  };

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

  for (const enemy of combat.enemies) {
    if (enemy.hp <= 0) {
      nextEnemies.push(enemy);
      continue;
    }

    const updated = { ...enemy };
    if (updated.stunned) {
      updated.stunned = false;
    } else {
      const intent = updated.intent;
      const weakFactor = updated.weakTurns > 0 ? 0.75 : 1;
      const calcAtk = (base        ) => Math.max(1, Math.round((base + updated.attackBonus) * weakFactor));

      const applyHitToPlayer = (dmg        ) => {
        const absorbed = Math.min(nextRun.shield, dmg);
        nextRun.shield -= absorbed;
        const leftover = dmg - absorbed;
        nextRun.hp = Math.max(0, nextRun.hp - leftover);
      };

      switch (intent.type) {
        case 'attack': {
          applyHitToPlayer(calcAtk(intent.value));
          break;
        }
        case 'multi_attack': {
          const hits = intent.hits ?? 2;
          for (let h = 0; h < hits; h += 1) {
            applyHitToPlayer(calcAtk(intent.value));
          }
          break;
        }
        case 'shield': {
          updated.shield += intent.shieldValue ?? 10;
          if (intent.value > 0) applyHitToPlayer(calcAtk(intent.value));
          break;
        }
        case 'buff_attack': {
          updated.attackBonus += intent.value;
          break;
        }
        case 'debuff_weak': {
          combat.playerWeakTurns += 2;
          if (intent.value > 0) applyHitToPlayer(calcAtk(intent.value));
          break;
        }
        case 'summon_totem': {
          applyHitToPlayer(calcAtk(intent.value));
          const livingCount = combat.enemies.filter((e) => e.hp > 0).length + summoned.length;
          if (livingCount < 3) {
            const totemIds = ['fate_totem_fire', 'fate_totem_water', 'fate_totem_wood'];
            const pick = totemIds[Math.floor(rng() * totemIds.length)];
            const scale = Math.pow(1.18, Math.max(0, combat.stage - 15));
            summoned.push(instantiateEnemy(pick, scale));
          }
          break;
        }
      }
    }

    // Advance intent & tick debuffs
    const arch = ENEMY_ARCHETYPES[updated.templateId];
    if (arch && arch.intents.length > 0) {
      const nextPatternIdx = (updated.intentPatternIndex + 1) % arch.intents.length;
      const scale = Math.pow(1.18, Math.max(0, combat.stage - 15));
      const nextTemplateIntent = arch.intents[nextPatternIdx];
      updated.intentPatternIndex = nextPatternIdx;
      updated.intent = {
        ...nextTemplateIntent,
        value: Math.max(1, Math.round(nextTemplateIntent.value * (1 + (scale - 1) * 0.75))),
        shieldValue: nextTemplateIntent.shieldValue
          ? Math.round(nextTemplateIntent.shieldValue * (1 + (scale - 1) * 0.6))
          : undefined,
      };
    }

    updated.vulnerableTurns = Math.max(0, updated.vulnerableTurns - 1);
    updated.weakTurns = Math.max(0, updated.weakTurns - 1);
    nextEnemies.push(updated);
  }

  if (nextRun.hp <= 0) {
    nextRun.combat = { ...combat, enemies: [...nextEnemies, ...summoned] };
    return { ...nextRun, hp: 0, phase: 'defeat' };
  }

  // === START NEXT PLAYER TURN ===
  nextRun.shield = 0; // StS style shield expires at start of player turn
  for (const eq of nextRun.equipment) {
    if (eq.effects.turnStartSelfDamage) {
      nextRun.hp = Math.max(0, nextRun.hp - eq.effects.turnStartSelfDamage);
    }
  }
  if (nextRun.hp <= 0) {
    return { ...nextRun, hp: 0, phase: 'defeat' };
  }

  const allDice = [...nextRun.dice, ...(combat.virtualDie ? [combat.virtualDie] : [])];
  const { rolls, rerollCharges } = rollDiceArray(allDice, rng);
  const rerollsLeft = Math.max(0, computeBaseRerolls(nextRun.equipment) + combat.nextTurnRerollModifier + rerollCharges);

  combat = {
    ...combat,
    turn: combat.turn + 1,
    enemies: [...nextEnemies, ...summoned],
    rolls,
    selectedDiceIndices: [],
    rerollsLeft,
    nextTurnRerollModifier: 0,
    playerWeakTurns: Math.max(0, combat.playerWeakTurns - 1),
    activeTurnInfusedElements: [],
    nextHandDamageMult: 1,
    nextElementalDamageMult: 1,
    preferredHandOverride: null,
  };

  return {
    ...nextRun,
    combat,
  };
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

  // On-win healing equipment (chalice_of_renewal)
  for (const eq of nextRun.equipment) {
    if (eq.effects.winHeal) {
      nextRun = applyHeal(nextRun, eq.effects.winHeal).run;
    }
  }

  return nextRun;
}
