import {
  chargeHoldTurn,
  getAllCombatDice,
  getMaxPlayableDice,
  isChargeDisabled,
  isRerollDisabled,
  playSelectedHand,
  previewSelectedHand,
  rerollDice,
  resolveEffectiveFace,
  setPreferredHandOverride,
  setSelectedDice,
  useConsumableInCombat,
} from '../dist/js/engine/combat.js';
import {
  MAX_CHARGE_HOLD_DICE,
  MAX_EQUIPMENT_SLOTS,
  MAX_STAGES,
} from '../dist/js/engine/constants.js';
import { installFromTray } from '../dist/js/engine/customization.js';
import {
  REST_FORGE_COST,
  REST_GRIND_COST,
  REST_HEAL50_COST,
  advanceAfterCombatWin,
  advanceAfterNonCombatNode,
  buyShopConsumable,
  buyShopEquipment,
  buyShopSkillTome,
  claimBossEquipmentReward,
  createNewRun,
  finishCustomizationAndRollRoutes,
  forgeStarterFaceAtRest,
  getMaxConsumableSlots,
  getSkillTomePrice,
  pickFaceReward,
  resolveEventChoice,
  selectRouteOption,
  skipBossEquipmentForGold,
  upgradeSkillAtRest,
  useRestOption,
} from '../dist/js/engine/runState.js';

function createSeededRng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function parseArgs(argv) {
  const opts = { runs: 150, seed: 20261211, strategy: 'tactical', heroClass: 'all' };
  for (const arg of argv) {
    if (arg.startsWith('--runs=')) {
      const n = Number(arg.slice(7));
      if (Number.isFinite(n) && n > 0) opts.runs = Math.floor(n);
    } else if (arg.startsWith('--seed=')) {
      const s = Number(arg.slice(7));
      if (Number.isFinite(s)) opts.seed = Math.floor(s);
    } else if (arg.startsWith('--strategy=')) {
      const st = arg.slice(11);
      if (st === 'all' || st === 'greedy' || st === 'tactical') opts.strategy = st;
    } else if (arg.startsWith('--class=')) {
      const hc = arg.slice(8);
      if (hc === 'all' || hc === 'warrior' || hc === 'wizard' || hc === 'rogue') {
        opts.heroClass = hc;
      }
    }
  }
  return opts;
}

function combinations(arr, k, out = [], start = 0, curr = []) {
  if (curr.length === k) {
    out.push([...curr]);
    return out;
  }
  for (let i = start; i <= arr.length - (k - curr.length); i += 1) {
    curr.push(arr[i]);
    combinations(arr, k, out, i + 1, curr);
    curr.pop();
  }
  return out;
}

function generateCandidateSubsets(run, maxPlay, thorough) {
  const combat = run.combat;
  const allDice = getAllCombatDice(run);
  const indices = combat.rolls.map((r) => r.dieIndex);
  const effectiveMax = Math.min(maxPlay, indices.length);
  const seen = new Set();
  const list = [];

  const pushSubset = (sub) => {
    if (sub.length === 0 || sub.length > effectiveMax) return;
    const sorted = [...sub].sort((a, b) => a - b);
    const key = sorted.join(',');
    if (!seen.has(key)) {
      seen.add(key);
      list.push(sorted);
    }
  };

  // All max-size hands (usually 6 for 6 dice, 21 for 7 dice)
  for (const comb of combinations(indices, effectiveMax)) {
    pushSubset(comb);
  }

  // Group dice by rank, suit, and shield
  const byRank = new Map();
  const bySuit = new Map();
  const shields = [];
  const dieMeta = combat.rolls.map((roll) => {
    const face = resolveEffectiveFace(roll, allDice[roll.dieIndex]);
    if (face.isShieldPips) shields.push(roll.dieIndex);
    for (const r of face.ranks) {
      if (!byRank.has(r)) byRank.set(r, []);
      byRank.get(r).push(roll.dieIndex);
    }
    for (const s of face.suits) {
      if (!bySuit.has(s)) bySuit.set(s, []);
      bySuit.get(s).push(roll.dieIndex);
    }
    return { idx: roll.dieIndex, face, topRank: Math.max(...face.ranks) };
  });

  // Same-rank subsets (pairs, trips, quads, full houses)
  const pairGroups = [];
  for (const grp of byRank.values()) {
    const uniq = Array.from(new Set(grp));
    if (uniq.length >= 2) {
      pushSubset(uniq.slice(0, effectiveMax));
      pairGroups.push(uniq);
      if (uniq.length >= 3) pushSubset(uniq.slice(0, 3));
      if (uniq.length >= 2 && shields.length > 0) {
        pushSubset([...uniq.slice(0, 2), shields[0]]);
      }
    }
  }
  // Combine pairs for two_pair / full_house
  for (let i = 0; i < pairGroups.length; i += 1) {
    for (let j = i + 1; j < pairGroups.length; j += 1) {
      const merged = Array.from(new Set([...pairGroups[i].slice(0, 3), ...pairGroups[j].slice(0, 2)]));
      if (merged.length <= effectiveMax) pushSubset(merged);
      const fourTwoPair = Array.from(new Set([...pairGroups[i].slice(0, 2), ...pairGroups[j].slice(0, 2)]));
      if (fourTwoPair.length <= effectiveMax) pushSubset(fourTwoPair);
    }
  }

  // Same-suit subsets (preserve elemental trigger!)
  for (const grp of bySuit.values()) {
    const uniq = Array.from(new Set(grp));
    pushSubset(uniq.slice(0, effectiveMax));
    if (uniq.length <= 4 && shields.length > 0) {
      const withShields = Array.from(new Set([...uniq, ...shields])).slice(0, effectiveMax);
      pushSubset(withShields);
    }
  }

  // Single highest-value colored die / shield die (saves other dice Balatro-style)
  const sortedByVal = [...dieMeta].sort((a, b) => {
    const score = (d) =>
      (d.face.isShieldPips ? 3 : 0) +
      (d.face.suits.length > 0 ? 4 : 0) +
      (d.face.effect ? 5 : 0) +
      d.topRank * 0.2;
    return score(b) - score(a);
  });
  if (sortedByVal[0]) pushSubset([sortedByVal[0].idx]);
  if (sortedByVal.length >= 2) pushSubset([sortedByVal[0].idx, sortedByVal[1].idx]);

  // If thorough & <= 7 dice, add size-4 subsets when not too many
  if (thorough && indices.length <= 6) {
    for (const comb of combinations(indices, Math.min(4, effectiveMax))) {
      pushSubset(comb);
    }
  }

  return list;
}

function scoreEvalOption(ev, run, targetEnemy, strategy) {
  if (!ev) return -Infinity;
  const selfPenalty = ev.selfDamage * 2.2 + (ev.nextTurnRerollPenalty < 0 ? 6 : 0);
  if (run.hp - ev.selfDamage <= 0) return -10000;

  let lethalBonus = 0;
  for (const tp of ev.targetPreviews) {
    const enemy = run.combat.enemies.find((e) => e.id === tp.enemyId);
    if (enemy && enemy.hp > 0 && tp.effectiveDamage >= enemy.hp + (ev.isPiercing ? 0 : enemy.shield)) {
      lethalBonus += enemy.isBoss ? 180 : 90;
    }
  }

  const incomingThreat = run.combat.enemies
    .filter((e) => e.hp > 0 && !e.stunned)
    .reduce((acc, e) => {
      if (e.intent.type === 'attack') return acc + e.intent.value + e.attackBonus;
      if (e.intent.type === 'multi_attack') {
        return acc + (e.intent.value + e.attackBonus) * (e.intent.hits ?? 2);
      }
      return acc;
    }, 0);

  const shieldWeight = run.hp < run.maxHp * 0.55 || incomingThreat >= 12 ? 1.45 : 0.75;
  const healWeight = run.hp < run.maxHp * 0.75 ? 1.8 : 0.5;
  const controlBonus =
    (ev.stunApplied && targetEnemy && !targetEnemy.isBoss ? 22 : ev.stunApplied ? 10 : 0) +
    ev.vulnerableTurns * (targetEnemy && targetEnemy.hp > 25 ? 4 : 1);

  // Small reward for holding fewer dice only when damage/utility doesn't drop (Balatro carry-over)
  const dieCountBonus = strategy === 'tactical' ? (6 - Math.min(5, ev.formingIndices.length)) * 0.15 : 0;

  return (
    ev.totalEffectiveDamage * 2.0 +
    ev.shieldGain * shieldWeight +
    ev.healGain * healWeight +
    controlBonus +
    lethalBonus +
    dieCountBonus -
    selfPenalty
  );
}

function chooseBestCombatMove(run, strategy) {
  const combat = run.combat;
  const living = combat.enemies.filter((e) => e.hp > 0);
  if (living.length === 0) return { indices: [0], enemyId: null, handOverride: null, evalResult: null };

  const maxPlay = getMaxPlayableDice(run);
  const subsets = generateCandidateSubsets(run, maxPlay, strategy === 'tactical');

  let bestScore = -Infinity;
  let bestChoice = {
    indices: subsets[0] ?? [combat.rolls[0].dieIndex],
    enemyId: living[0].id,
    handOverride: null,
    evalResult: null,
  };

  for (const enemy of living) {
    for (const sub of subsets) {
      const selRun = setSelectedDice(run, sub);
      const preview = previewSelectedHand(selRun, enemy.id);
      if (!preview) continue;

      for (const alt of preview.alternatives) {
        const s = scoreEvalOption(alt, selRun, enemy, strategy);
        if (s > bestScore) {
          bestScore = s;
          bestChoice = {
            indices: sub,
            enemyId: enemy.id,
            handOverride: alt.handType === preview.best.handType ? null : alt.handType,
            evalResult: alt,
          };
        }
      }
    }
  }

  return bestChoice;
}

function estimateIncomingEnemyDamage(run) {
  return run.combat.enemies
    .filter((e) => e.hp > 0 && !e.stunned)
    .reduce((acc, e) => {
      const wk = e.weakTurns > 0 ? 0.75 : 1;
      const base = Math.max(1, Math.round((e.intent.value + e.attackBonus) * wk));
      if (e.intent.type === 'attack') return acc + base;
      if (e.intent.type === 'multi_attack') return acc + base * (e.intent.hits ?? 2);
      return acc;
    }, 0);
}

function pickChargeHoldIndices(run) {
  const combat = run.combat;
  const allDice = getAllCombatDice(run);
  const items = combat.rolls.map((r) => ({
    idx: r.dieIndex,
    face: resolveEffectiveFace(r, allDice[r.dieIndex]),
  }));

  const byRank = new Map();
  for (const it of items) {
    for (const r of it.face.ranks) {
      if (!byRank.has(r)) byRank.set(r, []);
      byRank.get(r).push(it.idx);
    }
  }
  const bySuit = new Map();
  for (const it of items) {
    for (const s of it.face.suits) {
      if (!bySuit.has(s)) bySuit.set(s, []);
      bySuit.get(s).push(it.idx);
    }
  }

  // Prefer keeping rank clusters >= 2 up to 4 dice, else dominant suit up to 4
  let best = [];
  for (const grp of byRank.values()) {
    const uniq = Array.from(new Set(grp)).slice(0, MAX_CHARGE_HOLD_DICE);
    if (uniq.length > best.length) best = uniq;
  }
  if (best.length >= 2) return best;

  for (const grp of bySuit.values()) {
    const uniq = Array.from(new Set(grp)).slice(0, MAX_CHARGE_HOLD_DICE);
    if (uniq.length > best.length) best = uniq;
  }
  return best.slice(0, MAX_CHARGE_HOLD_DICE);
}

function pickRerollIndices(run, keepIndices) {
  const keepSet = new Set(keepIndices);
  const rerollTargets = run.combat.rolls
    .map((r) => r.dieIndex)
    .filter((i) => !keepSet.has(i));
  if (rerollTargets.length > 0 && rerollTargets.length <= 5) return rerollTargets;
  return run.combat.rolls.slice(0, 5).map((r) => r.dieIndex);
}

function tryUseConsumables(run, strategy, rng, metrics) {
  let next = run;
  let safety = 0;
  while (next.phase === 'combat' && next.combat && next.consumables.length > 0 && safety < 5) {
    safety += 1;
    const living = next.combat.enemies.filter((e) => e.hp > 0);
    if (living.length === 0) break;

    let usedAny = false;
    for (const c of [...next.consumables]) {
      const target = [...living].sort((a, b) => b.hp - a.hp)[0];
      const shieldedEnemy = living.find((e) => e.shield >= 8);

      if (c.id === 'ruby_potion' && next.hp <= next.maxHp - 18) {
        next = useConsumableInCombat(next, c.instanceId, {}, rng);
        usedAny = true;
      } else if (
        c.id === 'bastion_scroll' &&
        estimateIncomingEnemyDamage(next) >= 10 &&
        next.shield < 12
      ) {
        next = useConsumableInCombat(next, c.instanceId, {}, rng);
        usedAny = true;
      } else if (c.id === 'hourglass' && next.rerollsLeft === 0 && !isRerollDisabled(next)) {
        next = useConsumableInCombat(next, c.instanceId, {}, rng);
        usedAny = true;
      } else if (c.id === 'shatter_hammer' && shieldedEnemy) {
        next = useConsumableInCombat(next, c.instanceId, { targetEnemyId: shieldedEnemy.id }, rng);
        usedAny = true;
      } else if (c.id === 'breaker_seal' && living.filter((e) => e.shield >= 6).length >= 1 && next.shield <= 4) {
        next = useConsumableInCombat(next, c.instanceId, {}, rng);
        usedAny = true;
      } else if (c.id === 'arcane_bolt' && (living[0].hp <= 16 || next.combat.isElite || next.combat.isBoss)) {
        const killable = living.find((e) => e.hp + e.shield <= 16) ?? target;
        next = useConsumableInCombat(next, c.instanceId, { targetEnemyId: killable.id }, rng);
        usedAny = true;
      } else if (c.id === 'fireflask' && next.hp > 18 && (living.length >= 2 || next.combat.isBoss)) {
        next = useConsumableInCombat(next, c.instanceId, {}, rng);
        usedAny = true;
      } else if (c.id === 'shield_bash' && next.shield >= 14) {
        next = useConsumableInCombat(next, c.instanceId, { targetEnemyId: target.id }, rng);
        usedAny = true;
      } else if (
        strategy === 'tactical' &&
        c.id === 'phantom_die' &&
        getAllCombatDice(next).length === 6 &&
        next.hp > 30 &&
        (next.combat.isElite || next.combat.isBoss)
      ) {
        next = useConsumableInCombat(next, c.instanceId, { rank: 6 }, rng);
        usedAny = true;
      } else if (
        (c.id === 'blood_pact' || c.id === 'element_overdrive' || c.id === 'element_catalyst') &&
        (next.combat.isBoss || next.combat.isElite) &&
        (c.id !== 'blood_pact' || next.hp > 25) &&
        (c.id !== 'element_overdrive' || next.hp > 16)
      ) {
        next = useConsumableInCombat(next, c.instanceId, {}, rng);
        usedAny = true;
      } else if (c.id === 'element_infusion' && living.length > 0) {
        const el =
          living[0].element === 'undead'
            ? 'light'
            : living[0].element === 'wood'
              ? 'fire'
              : living[0].element === 'fire'
                ? 'water'
                : 'wood';
        next = useConsumableInCombat(next, c.instanceId, { element: el }, rng);
        usedAny = true;
      }

      if (usedAny) {
        metrics.consumablesUsed += 1;
        break;
      }
    }
    if (!usedAny) break;
  }
  return next;
}

function handleFaceRewardAndCustomize(run, strategy, rng) {
  let next = run;
  const rankFaces = [...next.faceRewards].sort((a, b) => {
    const score = (f) => f.tier * 10 + (f.isShieldPips ? 4 : 0) + (f.drawback ? -2 : 2);
    return score(b) - score(a);
  });

  while (next.phase === 'face_reward') {
    const pick = rankFaces.shift();
    if (!pick) break;
    next = pickFaceReward(next, pick.id);
  }

  if (next.phase === 'customize' && next.customizeDraft) {
    let draft = next.customizeDraft;
    while (draft.tray.length > 0) {
      const trayFace = draft.tray[0];
      // Prefer replacing a colored non-shield starter face so we retain starter silver shields
      let targetDie = 0;
      let targetSlot = 1;
      let found = false;
      for (let d = 0; d < draft.dice.length && !found; d += 1) {
        for (let f = 0; f < 6; f += 1) {
          const slot = draft.dice[d].faces[f];
          if (slot.isStarter && !slot.isShieldPips) {
            targetDie = d;
            targetSlot = f;
            found = true;
            break;
          }
        }
      }
      if (!found) {
        for (let d = 0; d < draft.dice.length && !found; d += 1) {
          for (let f = 0; f < 6; f += 1) {
            if (draft.dice[d].faces[f].isStarter) {
              targetDie = d;
              targetSlot = f;
              found = true;
              break;
            }
          }
        }
      }
      if (!found && strategy === 'tactical') {
        // Replace lowest-tier functional face if all 36 slots are customized
        let lowestTier = 99;
        for (let d = 0; d < draft.dice.length; d += 1) {
          for (let f = 0; f < 6; f += 1) {
            if (draft.dice[d].faces[f].tier < lowestTier) {
              lowestTier = draft.dice[d].faces[f].tier;
              targetDie = d;
              targetSlot = f;
            }
          }
        }
      }
      const prevLen = draft.tray.length;
      draft = installFromTray(draft, trayFace.id, targetDie, targetSlot);
      if (draft.tray.length === prevLen) break;
    }
    next = { ...next, customizeDraft: draft };
    next = finishCustomizationAndRollRoutes(next, rng);
  }

  return next;
}

function handleEquipReward(run, rng) {
  let next = run;
  const ranked = [...next.equipRewards].sort((a, b) => b.tier - a.tier);
  if (next.equipment.length < MAX_EQUIPMENT_SLOTS) {
    next = claimBossEquipmentReward(next, ranked[0].id, null, rng);
  } else {
    const lowestOwned = [...next.equipment].sort((a, b) => a.tier - b.tier)[0];
    if (lowestOwned && ranked[0].tier > lowestOwned.tier) {
      next = claimBossEquipmentReward(next, ranked[0].id, lowestOwned.id, rng);
    } else {
      next = skipBossEquipmentForGold(next, rng);
    }
  }
  return next;
}

function handleShop(run, strategy, rng, metrics) {
  let next = run;
  if (!next.shop) return advanceAfterNonCombatNode(next, rng);

  // Priority 1: Buy high-impact Skill Tomes in tactical strategy
  if (strategy === 'tactical') {
    const preferredOrder = ['one_pair', 'two_pair', 'full_house', 'flush', 'straight', 'three_of_a_kind', 'high_card'];
    for (let i = 0; i < (next.shop.tomeOffers ?? []).length; i += 1) {
      const h = next.shop.tomeOffers[i];
      if (!h) continue;
      const price = getSkillTomePrice(h);
      if (next.gold >= price && (preferredOrder.includes(h) || next.gold >= 110)) {
        next = buyShopSkillTome(next, i);
        metrics.tomesBought += 1;
      }
    }
  }

  // Priority 2: Buy Equipment if slot open
  if (next.equipment.length < MAX_EQUIPMENT_SLOTS) {
    const offers = next.shop.equipmentOffers
      .map((item, idx) => ({ item, idx }))
      .filter((x) => x.item !== null)
      .sort((a, b) => b.item.tier - a.item.tier || a.item.price - b.item.price);
    for (const { idx } of offers) {
      if (next.equipment.length >= MAX_EQUIPMENT_SLOTS) break;
      const item = next.shop.equipmentOffers[idx];
      if (item && next.gold >= item.price) {
        next = buyShopEquipment(next, idx);
      }
    }
  }

  // Priority 3: Buy healing / combat Consumables if room
  const maxCons = getMaxConsumableSlots(next.equipment);
  for (let i = 0; i < next.shop.consumableOffers.length; i += 1) {
    if (next.consumables.length >= maxCons) break;
    const item = next.shop.consumableOffers[i];
    if (item && next.gold >= item.price) {
      next = buyShopConsumable(next, i);
    }
  }

  return advanceAfterNonCombatNode(next, rng);
}

function handleRest(run, strategy, rng, metrics) {
  let next = run;
  const hpRatio = next.hp / next.maxHp;

  if (hpRatio <= 0.72 && next.gold >= REST_HEAL50_COST) {
    next = useRestOption(next, 'heal50');
    metrics.restHeals += 1;
  }

  if (strategy === 'tactical') {
    if (next.gold >= REST_GRIND_COST && next.hp >= next.maxHp * 0.55) {
      const pickOrder = next.heroClass === 'wizard'
        ? ['flush', 'one_pair', 'two_pair', 'three_of_a_kind', 'full_house']
        : ['one_pair', 'two_pair', 'three_of_a_kind', 'full_house'];
      const targetHand =
        pickOrder.sort((a, b) => (next.handLevels[a] ?? 1) - (next.handLevels[b] ?? 1))[0] ?? 'one_pair';
      next = upgradeSkillAtRest(next, targetHand);
      metrics.restGrinds += 1;
    }
    if (next.gold >= REST_FORGE_COST && next.hp >= next.maxHp * 0.65) {
      const preferredSuit = next.heroClass === 'wizard' ? 'ruby' : 'ruby';
      let forged = false;
      for (let d = 0; d < next.dice.length && !forged; d += 1) {
        for (let f = 0; f < 6; f += 1) {
          const face = next.dice[d].faces[f];
          if (face.isStarter && !face.isShieldPips && face.suits[0] !== preferredSuit) {
            next = forgeStarterFaceAtRest(next, d, f, preferredSuit);
            metrics.restForges += 1;
            forged = true;
            break;
          }
        }
      }
    }
  }

  return advanceAfterNonCombatNode(next, rng);
}

function handleEvent(run, strategy, rng) {
  let next = run;
  if (!next.event) return advanceAfterNonCombatNode(next, rng);
  if (!next.event.resolvedTextKey) {
    const validChoices = next.event.choices.filter(
      (c) => (!c.requiresGold || next.gold >= c.requiresGold) && c.id !== 'leave' && c.id !== 'decline',
    );
    const preferred = validChoices.find(
      (c) =>
        (next.hp < next.maxHp * 0.55 && (c.id === 'pray' || c.id === 'drink')) ||
        (strategy === 'tactical' && (c.id === 'offer_gold' || c.id === 'commission' || c.id === 'bottle')) ||
        next.hp > 35,
    );
    const chosenId = preferred ? preferred.id : (next.event.choices[next.event.choices.length - 1]?.id ?? 'leave');
    next = resolveEventChoice(next, chosenId, rng);
  }
  if (next.phase === 'face_reward' || next.phase === 'customize') {
    return handleFaceRewardAndCustomize(next, strategy, rng);
  }
  if (next.phase === 'event') {
    return advanceAfterNonCombatNode(next, rng);
  }
  return next;
}

function handleRouteSelect(run, strategy, rng) {
  const opts = run.routeOptions;
  if (!opts || opts.length === 0) return run;

  const hpPct = run.hp / run.maxHp;
  const scoreRoute = (o) => {
    if (o.type === 'boss') return 100;
    if (o.type === 'rest') {
      if (hpPct < 0.62) return 95;
      return strategy === 'tactical' && run.gold >= 60 ? 55 : 20;
    }
    if (o.type === 'shop') {
      return run.gold >= 75 ? 85 : run.gold >= 40 ? 60 : 25;
    }
    if (o.type === 'elite') {
      if (strategy === 'tactical' && hpPct >= 0.68) return 75;
      if (strategy === 'greedy' && hpPct >= 0.78) return 55;
      return 18;
    }
    if (o.type === 'event') return 45;
    return 50; // combat
  };

  const picked = [...opts].sort((a, b) => scoreRoute(b) - scoreRoute(a))[0];
  return selectRouteOption(run, picked.id, rng);
}

function simulateSingleRun(runSeed, heroClass, strategy, agg) {
  const rng = createSeededRng(runSeed);
  let run = createNewRun(runSeed, heroClass, rng);

  const metrics = {
    charges: 0,
    rerolls: 0,
    consumablesUsed: 0,
    tomesBought: 0,
    restHeals: 0,
    restGrinds: 0,
    restForges: 0,
    timeoutLosses: 0,
  };

  let guardSteps = 0;
  while (run.phase !== 'victory' && run.phase !== 'defeat' && guardSteps < 400) {
    guardSteps += 1;

    if (run.phase === 'combat' && run.combat) {
      const combatStartHp = run.hp;
      const combatStage = run.stage;
      const combatAct = run.act;
      const tierKey = run.combat.isBoss ? 'boss' : run.combat.isElite ? 'elite' : 'normal';
      const bucketKey = `act${combatAct}_${tierKey}`;
      const modId = run.combat.stageModifierId ?? null;
      const initialEnemies = run.combat.enemies.map((e) => e.templateId).join('+');

      let turnsInCombat = 0;
      while (run.phase === 'combat' && run.combat && turnsInCombat < 40) {
        turnsInCombat += 1;

        run = tryUseConsumables(run, strategy, rng, metrics);
        if (run.phase !== 'combat' || !run.combat) break;
        if (run.combat.enemies.every((e) => e.hp <= 0)) {
          run = advanceAfterCombatWin(run, rng);
          break;
        }

        // Reroll logic: tactical/greedy reroll up to 1 time on weak high_card against tough fights
        let bestMove = chooseBestCombatMove(run, strategy);
        const modDisabled = isRerollDisabled(run);
        if (
          !modDisabled &&
          run.rerollsLeft > 0 &&
          bestMove.evalResult &&
          (bestMove.evalResult.handType === 'high_card' ||
            (strategy === 'tactical' && bestMove.evalResult.handType === 'one_pair' && (run.combat.isElite || run.combat.isBoss))) &&
          turnsInCombat <= 2 &&
          !bestMove.evalResult.targetPreviews.some((p) => {
            const en = run.combat.enemies.find((e) => e.id === p.enemyId);
            return en && p.effectiveDamage >= en.hp;
          })
        ) {
          const keep = pickChargeHoldIndices(run);
          const rerollTargets = pickRerollIndices(run, keep);
          if (rerollTargets.length > 0 && rerollTargets.length <= 5) {
            run = rerollDice(run, rerollTargets, rng);
            metrics.rerolls += 1;
            if (run.phase !== 'combat' || !run.combat) break;
            bestMove = chooseBestCombatMove(run, strategy);
          }
        }

        // Charge / Hold logic (tactical strategy, respects boss_fate_lock)
        const incoming = estimateIncomingEnemyDamage(run);
        const isLethal = Boolean(
          bestMove.evalResult?.targetPreviews.some((p) => {
            const en = run.combat.enemies.find((e) => e.id === p.enemyId);
            return en && en.hp > 0 && p.effectiveDamage >= en.hp + (bestMove.evalResult.isPiercing ? 0 : en.shield);
          }),
        );
        if (
          strategy === 'tactical' &&
          !isChargeDisabled(run) &&
          !run.combat.chargedNextHand &&
          !isLethal &&
          bestMove.evalResult &&
          (bestMove.evalResult.handType === 'high_card' || bestMove.evalResult.handType === 'one_pair') &&
          Math.max(0, incoming - run.shield) <= run.hp - 12 &&
          turnsInCombat <= 4
        ) {
          const holdIndices = pickChargeHoldIndices(run);
          if (holdIndices.length <= MAX_CHARGE_HOLD_DICE) {
            run = setSelectedDice(run, holdIndices);
            run = chargeHoldTurn(run, rng);
            metrics.charges += 1;
            continue;
          }
        }

        // Execute selected poker hand
        run = setSelectedDice(run, bestMove.indices);
        run = setPreferredHandOverride(run, bestMove.handOverride);
        const evalPre = previewSelectedHand(run, bestMove.enemyId);
        if (evalPre?.best) {
          const hType = evalPre.best.handType;
          const prev = agg.hands[hType] ?? { count: 0, totalDmg: 0 };
          prev.count += 1;
          prev.totalDmg += evalPre.best.totalEffectiveDamage;
          agg.hands[hType] = prev;
        }
        run = playSelectedHand(run, bestMove.enemyId, rng);

        if (run.phase === 'combat' && run.combat && run.combat.enemies.every((e) => e.hp <= 0)) {
          run = advanceAfterCombatWin(run, rng);
          break;
        }
      }

      if (run.phase === 'combat' && turnsInCombat >= 40) {
        metrics.timeoutLosses += 1;
        run = { ...run, hp: 0, phase: 'defeat' };
      }

      const combatWon = run.phase !== 'defeat';
      const hpLost = Math.max(0, combatStartHp - run.hp);
      const bStats = agg.buckets[bucketKey] ?? { fights: 0, wins: 0, totalTurns: 0, totalHpLost: 0 };
      bStats.fights += 1;
      if (combatWon) bStats.wins += 1;
      bStats.totalTurns += turnsInCombat;
      bStats.totalHpLost += hpLost;
      agg.buckets[bucketKey] = bStats;

      if (modId) {
        const ms = agg.modifiers[modId] ?? { fights: 0, wins: 0, totalHpLost: 0 };
        ms.fights += 1;
        if (combatWon) ms.wins += 1;
        ms.totalHpLost += hpLost;
        agg.modifiers[modId] = ms;
      }

      if (!combatWon) {
        const dKey = `Stg ${combatStage} | ${initialEnemies}${modId ? ` [${modId}]` : ''}`;
        agg.deaths[dKey] = (agg.deaths[dKey] ?? 0) + 1;
      }
    } else if (run.phase === 'face_reward' || run.phase === 'customize') {
      run = handleFaceRewardAndCustomize(run, strategy, rng);
    } else if (run.phase === 'equip_reward') {
      run = handleEquipReward(run, rng);
    } else if (run.phase === 'route_select') {
      run = handleRouteSelect(run, strategy, rng);
    } else if (run.phase === 'shop') {
      run = handleShop(run, strategy, rng, metrics);
    } else if (run.phase === 'rest') {
      run = handleRest(run, strategy, rng, metrics);
    } else if (run.phase === 'event') {
      run = handleEvent(run, strategy, rng);
    } else {
      break;
    }
  }

  agg.runs += 1;
  agg.stagesReached.push(run.stage);
  if (run.phase === 'victory') agg.victories += 1;
  if (run.act >= 2 || run.phase === 'victory') agg.act1Clears += 1;
  if (run.act >= 3 || run.phase === 'victory') agg.act2Clears += 1;

  agg.totalCharges += metrics.charges;
  agg.totalRerolls += metrics.rerolls;
  agg.totalConsumables += metrics.consumablesUsed;
  agg.totalTomes += metrics.tomesBought;
  agg.totalGrinds += metrics.restGrinds;
  agg.totalForges += metrics.restForges;
  agg.totalRestHeals += metrics.restHeals;
  agg.totalEquip += run.equipment.length;
  agg.totalGoldSpent += run.stats.goldSpent;
  agg.totalHands += run.stats.handsPlayed;
  agg.timeouts += metrics.timeoutLosses;
}

function runStrategyBatch(heroClass, strategy, numRuns, baseSeed) {
  const agg = {
    heroClass,
    runs: 0,
    victories: 0,
    act1Clears: 0,
    act2Clears: 0,
    stagesReached: [],
    buckets: {},
    modifiers: {},
    deaths: {},
    hands: {},
    totalCharges: 0,
    totalRerolls: 0,
    totalConsumables: 0,
    totalTomes: 0,
    totalGrinds: 0,
    totalForges: 0,
    totalRestHeals: 0,
    totalEquip: 0,
    totalGoldSpent: 0,
    totalHands: 0,
    timeouts: 0,
  };

  const t0 = performance.now();
  for (let i = 0; i < numRuns; i += 1) {
    simulateSingleRun(baseSeed + i * 7919, heroClass, strategy, agg);
  }
  const elapsedMs = performance.now() - t0;

  return { agg, elapsedMs };
}

function pct(num, den) {
  return den === 0 ? '0.0%' : `${((num / den) * 100).toFixed(1)}%`;
}

function printReport(heroClass, strategy, { agg, elapsedMs }) {
  const sortedStages = [...agg.stagesReached].sort((a, b) => a - b);
  const avgStage = (agg.stagesReached.reduce((a, b) => a + b, 0) / agg.runs).toFixed(2);
  const medStage = sortedStages[Math.floor(sortedStages.length / 2)] ?? 0;

  console.log(`\n======================================================================`);
  console.log(` CLASS: ${heroClass.toUpperCase()} (${strategy.toUpperCase()}) | ${agg.runs} Runs | Elapsed: ${elapsedMs.toFixed(0)} ms | Timeouts: ${agg.timeouts}`);
  console.log(`======================================================================`);
  console.log(
    ` Progress : Act1 Clear=${pct(agg.act1Clears, agg.runs)} | Act2 Clear=${pct(agg.act2Clears, agg.runs)} | Full Victory(Stg30)=${pct(agg.victories, agg.runs)}`,
  );
  console.log(` Stage    : Avg=${avgStage} / ${MAX_STAGES} | Median=${medStage}`);
  console.log(
    ` Economy  : AvgGoldSpent=${(agg.totalGoldSpent / agg.runs).toFixed(0)}g | AvgRelics=${(agg.totalEquip / agg.runs).toFixed(2)} | SkillLvUps=${((agg.totalTomes + agg.totalGrinds) / agg.runs).toFixed(2)} (Tomes=${(agg.totalTomes / agg.runs).toFixed(2)}, Grinds=${(agg.totalGrinds / agg.runs).toFixed(2)}) | Forges=${(agg.totalForges / agg.runs).toFixed(2)}`,
  );
  console.log(
    ` Actions  : AvgHands=${(agg.totalHands / agg.runs).toFixed(1)} | AvgCharges=${(agg.totalCharges / agg.runs).toFixed(2)} | AvgRerolls=${(agg.totalRerolls / agg.runs).toFixed(2)} | AvgItemsUsed=${(agg.totalConsumables / agg.runs).toFixed(2)} | AvgRestHeals=${(agg.totalRestHeals / agg.runs).toFixed(2)}`,
  );

  console.log(`\n--- Combat Breakdown (Act x Encounter Tier) ---`);
  const bucketKeys = [
    'act1_normal', 'act1_elite', 'act1_boss',
    'act2_normal', 'act2_elite', 'act2_boss',
    'act3_normal', 'act3_elite', 'act3_boss',
  ];
  for (const k of bucketKeys) {
    const b = agg.buckets[k];
    if (!b || b.fights === 0) continue;
    console.log(
      `  ${k.padEnd(12)} | Fights=${String(b.fights).padStart(4)} | Win=${pct(b.wins, b.fights).padStart(6)} | AvgTurns=${(b.totalTurns / b.fights).toFixed(2)} | AvgHpLost=${(b.totalHpLost / b.fights).toFixed(1)}`,
    );
  }

  console.log(`\n--- Hand Type Distribution ---`);
  const totalHandPlays = Object.values(agg.hands).reduce((acc, h) => acc + h.count, 0);
  for (const ht of ['high_card', 'one_pair', 'two_pair', 'three_of_a_kind', 'flush', 'straight', 'full_house', 'four_of_a_kind', 'straight_flush', 'five_of_a_kind']) {
    const h = agg.hands[ht];
    if (!h || h.count === 0) continue;
    console.log(
      `  ${ht.padEnd(16)} | Plays=${String(h.count).padStart(5)} (${pct(h.count, totalHandPlays).padStart(5)}) | AvgEstDmg=${(h.totalDmg / h.count).toFixed(1)}`,
    );
  }

  const deadList = Object.entries(agg.deaths)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);
  if (deadList.length > 0) {
    console.log(`\n--- Top Deadliest Encounters ---`);
    for (const [label, cnt] of deadList) {
      console.log(`  ${String(cnt).padStart(3)} deaths | ${label}`);
    }
  }

  const modList = Object.entries(agg.modifiers).sort((a, b) => b[1].fights - a[1].fights);
  if (modList.length > 0) {
    console.log(`\n--- Boss Stage Curses ---`);
    for (const [mId, m] of modList) {
      console.log(
        `  ${mId.padEnd(24)} | Fights=${String(m.fights).padStart(3)} | Win=${pct(m.wins, m.fights).padStart(6)} | AvgHpLost=${(m.totalHpLost / m.fights).toFixed(1)}`,
      );
    }
  }
}

const opts = parseArgs(process.argv.slice(2));
const classes = opts.heroClass === 'all' ? ['warrior', 'wizard', 'rogue'] : [opts.heroClass];
const strategies = opts.strategy === 'all' ? ['greedy', 'tactical'] : [opts.strategy];

console.log(`Dice of the Spire - V6 3-Class Headless Balance Simulation (seed=${opts.seed}, runs/class=${opts.runs})`);
for (const strat of strategies) {
  for (let cIdx = 0; cIdx < classes.length; cIdx += 1) {
    const hc = classes[cIdx];
    const res = runStrategyBatch(hc, strat, opts.runs, opts.seed + cIdx * 997);
    printReport(hc, strat, res);
  }
}
