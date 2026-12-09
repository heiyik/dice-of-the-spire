import assert from 'node:assert/strict';
import test from 'node:test';
import { createConsumableInstance } from '../catalog/consumables';
import { getEquipmentById } from '../catalog/equipment';
import {
  getAllCombatDice,
  getMaxRerolls,
  playSelectedHand,
  previewSelectedHand,
  rerollDice,
  resolveEnemyTurnStep,
  resolvePlayerAttackStep,
  setSelectedDice,
  startCombat,
  useConsumableInCombat,
} from '../combat';
import { BASE_CONSUMABLE_SLOTS, createStarterFace, MAX_EQUIPMENT_SLOTS } from '../constants';
import {
  advanceAfterCombatWin,
  advanceAfterNonCombatNode,
  buyShopConsumable,
  buyShopEquipment,
  canSellEquipment,
  createNewRun,
  finishCustomizationAndRollRoutes,
  getMaxConsumableSlots,
  pickFaceReward,
  rerollShop,
  selectRouteOption,
  sellEquipment,
  useRestOption,
} from '../runState';
import { rollTier } from '../tier';
import type { Die } from '../types';

test('supports 2 run rerolls, virtual 7th die 7-choose-5, shield bash, and shatter hammer', () => {
  let run = createNewRun(42, () => 0.1);
  assert.equal(run.rerollsLeft, 2);
  assert.equal(run.equipment.length, 0);
  assert.equal(run.consumables.length, 0);
  assert.equal(getAllCombatDice(run).length, 6);

  run = {
    ...run,
    shield: 20,
    consumables: [
      createConsumableInstance('phantom_die'),
      createConsumableInstance('shield_bash'),
      createConsumableInstance('shatter_hammer'),
    ],
  };
  run.combat!.enemies[0].shield = 15;
  run.combat!.enemies[0].hp = 50;

  run = useConsumableInCombat(run, run.consumables[0].instanceId, { rank: 6 }, () => 0);
  assert.equal(run.hp, 65);
  assert.equal(getAllCombatDice(run).length, 7);

  run = useConsumableInCombat(run, run.consumables[1].instanceId, {
    targetEnemyId: run.combat!.enemies[0].id,
  });
  assert.equal(run.combat!.enemies[0].shield, 0);
  assert.equal(run.combat!.enemies[0].hp, 47);

  run = useConsumableInCombat(run, run.consumables[0].instanceId, {
    targetEnemyId: run.combat!.enemies[0].id,
  });
  assert.equal(run.combat!.enemies[0].hp, 27);
  assert.equal(run.shield, 10);

  run = rerollDice(run, [0, 1], () => 0.5);
  assert.equal(run.rerollsLeft, 1);

  run = setSelectedDice(run, [0, 1, 2, 3, 6]);
  assert.equal(run.combat!.selectedDiceIndices.length, 5);
  const afterPlay = playSelectedHand(run, run.combat!.enemies[0].id, () => 0);
  assert.equal(afterPlay.stats.handsPlayed, 1);
});

test('enforces equipment cap 3, dynamic consumable cap 2->3->5, shop reroll/sell, and rest heal scaling', () => {
  let run = createNewRun(99, () => 0.2);
  assert.equal(getMaxConsumableSlots(run.equipment), BASE_CONSUMABLE_SLOTS);

  run = {
    ...run,
    gold: 500,
    routeOptions: [{ id: 'shop1', type: 'shop', titleKey: 'r', descKey: 'd' }],
    consumables: [
      createConsumableInstance('hourglass'),
      createConsumableInstance('ruby_potion'),
    ],
  };
  run = selectRouteOption(run, 'shop1', () => 0.1);
  assert.equal(run.phase, 'shop');

  const satchel = getEquipmentById('traveler_satchel');
  const bandolier = getEquipmentById('alchemist_bandolier');
  const belt = getEquipmentById('titan_belt');
  const chalice = getEquipmentById('chalice_of_renewal');
  run.shop!.equipmentOffers = [satchel, bandolier, belt];
  run.shop!.consumableOffers = [
    createConsumableInstance('bastion_scroll'),
    createConsumableInstance('fireflask'),
    createConsumableInstance('blood_pact'),
  ];

  const blockedBuy = buyShopConsumable(run, 0);
  assert.equal(blockedBuy.consumables.length, 2);

  run = buyShopEquipment(run, 0);
  assert.equal(getMaxConsumableSlots(run.equipment), 3);
  run = buyShopConsumable(run, 0);
  assert.equal(run.consumables.length, 3);

  assert.equal(canSellEquipment(run, 'traveler_satchel'), false);

  run = buyShopEquipment(run, 1);
  run = buyShopEquipment(run, 2);
  assert.equal(run.equipment.length, MAX_EQUIPMENT_SLOTS);
  assert.equal(getMaxConsumableSlots(run.equipment), 5);

  assert.equal(canSellEquipment(run, 'traveler_satchel'), true);
  const goldBeforeSell = run.gold;
  run = sellEquipment(run, 'traveler_satchel');
  assert.equal(run.gold, goldBeforeSell + Math.floor(satchel.price * 0.5));

  const rerollBefore = run.shop!.rerollCost;
  run = rerollShop(run, () => 0.5);
  assert.equal(run.shop!.rerollCost, rerollBefore + 10);

  run = {
    ...run,
    phase: 'rest',
    hp: 20,
    maxHp: 70,
    gold: 100,
    equipment: [chalice],
  };
  run = useRestOption(run, 'light');
  assert.equal(run.hp, 54);
});

test('guarantees elite and boss rewards never roll Tier 1', () => {
  for (let i = 0; i < 40; i += 1) {
    const tier = rollTier(1, 'elite', () => i / 40);
    assert.ok(tier >= 2);
  }
});

test('allows 1-4 dice hands with single-color elements and keeps unplayed dice intact next turn', () => {
  let run = createNewRun(7, () => 0);
  const fixedDice: Die[] = [
    { index: 0, faces: Array.from({ length: 6 }, (_, f) => createStarterFace(0, f, 'ruby')) },
    { index: 1, faces: Array.from({ length: 6 }, (_, f) => createStarterFace(1, f, 'sapphire')) },
    { index: 2, faces: Array.from({ length: 6 }, (_, f) => createStarterFace(2, f, 'sapphire')) },
    { index: 3, faces: Array.from({ length: 6 }, (_, f) => createStarterFace(3, f, 'ruby')) },
    { index: 4, faces: Array.from({ length: 6 }, (_, f) => createStarterFace(4, f, 'ruby')) },
    { index: 5, faces: Array.from({ length: 6 }, (_, f) => createStarterFace(5, f, 'ruby')) },
  ];
  // Set dice 0,3,4,5 to rank 4 ruby (faceIndex 3 -> rank 4), dice 1,2 to rank 2 sapphire (faceIndex 1 -> rank 2)
  run = {
    ...run,
    dice: fixedDice,
    combat: {
      ...run.combat!,
      enemies: [{ ...run.combat!.enemies[0], hp: 200, maxHp: 200 }],
      rolls: [
        { dieIndex: 0, rolledFaceIndex: 3, rollNonce: 1 },
        { dieIndex: 1, rolledFaceIndex: 1, rollNonce: 1 },
        { dieIndex: 2, rolledFaceIndex: 1, rollNonce: 1 },
        { dieIndex: 3, rolledFaceIndex: 3, rollNonce: 1 },
        { dieIndex: 4, rolledFaceIndex: 3, rollNonce: 1 },
        { dieIndex: 5, rolledFaceIndex: 3, rollNonce: 1 },
      ],
    },
  };

  // 1 ruby die -> high_card with fire element
  let preview = previewSelectedHand(setSelectedDice(run, [0]), run.combat!.enemies[0].id);
  assert.equal(preview?.best.handType, 'high_card');
  assert.deepEqual(preview?.best.attackElements, ['fire']);

  // 2 sapphire dice same rank -> one_pair with water element
  preview = previewSelectedHand(setSelectedDice(run, [1, 2]), run.combat!.enemies[0].id);
  assert.equal(preview?.best.handType, 'one_pair');
  assert.deepEqual(preview?.best.attackElements, ['water']);

  // 3 ruby dice same rank -> three_of_a_kind with fire element
  preview = previewSelectedHand(setSelectedDice(run, [0, 3, 4]), run.combat!.enemies[0].id);
  assert.equal(preview?.best.handType, 'three_of_a_kind');
  assert.deepEqual(preview?.best.attackElements, ['fire']);

  // 4 ruby dice same rank -> four_of_a_kind (and NOT flush, which requires 5)
  preview = previewSelectedHand(setSelectedDice(run, [0, 3, 4, 5]), run.combat!.enemies[0].id);
  assert.equal(preview?.best.handType, 'four_of_a_kind');
  assert.equal(preview?.alternatives.some((a) => a.handType === 'flush'), false);

  // Play indices [0, 3] and verify resolvePlayerAttackStep VFX summary + Balatro kept unplayed dice
  const selRun = setSelectedDice(run, [0, 3]);
  const attacked = resolvePlayerAttackStep(selRun, run.combat!.enemies[0].id);
  assert.ok(attacked.combat?.lastPlayedSummary);
  assert.deepEqual(attacked.combat?.lastPlayedSummary?.attackElements, ['fire']);

  const nextTurn = playSelectedHand(selRun, run.combat!.enemies[0].id, () => 0.8);
  assert.equal(nextTurn.combat!.rolls[0].rollNonce, 2);
  assert.equal(nextTurn.combat!.rolls[3].rollNonce, 2);
  // Unplayed dice 1, 2, 4, 5 retain rollNonce === 1 and exact rolledFaceIndex
  for (const idx of [1, 2, 4, 5]) {
    assert.equal(nextTurn.combat!.rolls[idx].rollNonce, 1);
    assert.equal(nextTurn.combat!.rolls[idx].rolledFaceIndex, run.combat!.rolls[idx].rolledFaceIndex);
  }
});

test('enforces max-5 rerolls, run-wide persistence, rest refill, and Perpetual Hourglass', () => {
  let run = createNewRun(123, () => 0.1);
  assert.equal(run.rerollsLeft, 2);

  // Reroll 6 dice must be rejected
  const blocked6 = rerollDice(run, [0, 1, 2, 3, 4, 5], () => 0.4);
  assert.equal(blocked6, run);
  assert.equal(blocked6.rerollsLeft, 2);

  // Reroll 5 dice consumes 1 run reroll
  run = rerollDice(run, [0, 1, 2, 3, 4], () => 0.4);
  assert.equal(run.rerollsLeft, 1);

  // Next stage does not automatically reset rerollsLeft back to 2
  run = startCombat(run, 2, false, false, () => 0.1);
  assert.equal(run.rerollsLeft, 1);

  // Rest base refills run.rerollsLeft up to getMaxRerolls (including Pocketwatch bonus)
  const pocketwatch = getEquipmentById('gambler_pocketwatch');
  run = {
    ...run,
    rerollsLeft: 0,
    equipment: [pocketwatch],
    routeOptions: [{ id: 'rest1', type: 'rest', titleKey: 'r', descKey: 'd' }],
  };
  assert.equal(getMaxRerolls(run.equipment), 3);
  run = selectRouteOption(run, 'rest1', () => 0.1);
  assert.equal(run.phase, 'rest');
  assert.equal(run.rerollsLeft, 3);

  // Perpetual Hourglass: Tier 3, Max HP -10 on buy, ensures >=1 reroll at stage start without capping 2->1
  const hourglassRelic = getEquipmentById('perpetual_hourglass');
  assert.equal(hourglassRelic.tier, 3);
  assert.equal(hourglassRelic.effects.maxHpBonus, -10);
  assert.equal(hourglassRelic.effects.minRerollsPerStage, 1);

  let relicRun = createNewRun(321, () => 0.1);
  relicRun = {
    ...relicRun,
    gold: 300,
    routeOptions: [{ id: 'shop_h', type: 'shop', titleKey: 'r', descKey: 'd' }],
  };
  relicRun = selectRouteOption(relicRun, 'shop_h', () => 0.1);
  relicRun.shop!.equipmentOffers = [hourglassRelic, null, null];
  const baseMaxHp = relicRun.maxHp;
  relicRun = buyShopEquipment(relicRun, 0);
  assert.equal(relicRun.maxHp, baseMaxHp - 10);

  // 0 rerolls -> refilled to 1 at combat start
  relicRun = startCombat({ ...relicRun, rerollsLeft: 0 }, 3, false, false, () => 0.1);
  assert.equal(relicRun.rerollsLeft, 1);

  // 2 rerolls -> preserved as 2 at combat start
  relicRun = startCombat({ ...relicRun, rerollsLeft: 2 }, 4, false, false, () => 0.1);
  assert.equal(relicRun.rerollsLeft, 2);
});

test('tracks consecutive combo streaks within a fight, records lastEnemyActions, and resets on new fight', () => {
  let run = createNewRun(555, () => 0);
  run.combat!.enemies[0].hp = 250;
  run.combat!.enemies[0].maxHp = 250;
  run.combat!.enemies[0].intent = { type: 'attack', value: 8 };
  // Give fixed rank-1 ruby faces so picking [0] always evaluates high_card
  const fixedDice: Die[] = Array.from({ length: 6 }, (_, i) => ({
    index: i,
    faces: Array.from({ length: 6 }, (__, f) => createStarterFace(i, f, 'ruby')) as Die['faces'],
  }));
  run = {
    ...run,
    dice: fixedDice,
    shield: 3,
  };

  run = resolvePlayerAttackStep(setSelectedDice(run, [0]), run.combat!.enemies[0].id);
  assert.equal(run.combat!.lastComboHandType, 'high_card');
  assert.equal(run.combat!.comboStreak, 1);

  run = resolveEnemyTurnStep(run, () => 0.5);
  assert.ok(run.combat!.lastEnemyActions && run.combat!.lastEnemyActions.length >= 1);
  const firstAction = run.combat!.lastEnemyActions![0];
  assert.equal(firstAction.intentType, 'attack');
  // Shield after high_card (+4) plus existing shield (+3) = 7 vs 8 dmg -> blocked=7, damageToPlayer=1
  assert.equal(firstAction.blockedByShield, 7);
  assert.equal(firstAction.damageToPlayer, 1);

  const preview2 = previewSelectedHand(setSelectedDice(run, [0]), run.combat!.enemies[0].id);
  assert.equal(preview2?.best.comboStreakApplied, 2);
  assert.equal(preview2?.best.comboMult, 1.1);

  run = resolvePlayerAttackStep(setSelectedDice(run, [0]), run.combat!.enemies[0].id);
  assert.equal(run.combat!.comboStreak, 2);

  // Starting a fresh stage combat resets streak to 0
  run = startCombat(run, 2, false, false, () => 0.1);
  assert.equal(run.combat!.lastComboHandType, null);
  assert.equal(run.combat!.comboStreak, 0);
});

test('pre-generates 5-stage branching ActMap per act, tracks visited nodes, and refreshes on Act 2', () => {
  let run = createNewRun(777, () => 0.2);
  assert.ok(run.actMap);
  assert.equal(run.actMap!.act, 1);
  assert.equal(run.actMap!.startStage, 1);
  // Stages 1(1) + 2(3) + 3(3) + 4(3) + 5(1 Boss) = 11 nodes
  assert.equal(run.actMap!.nodes.length, 11);
  assert.equal(run.actMap!.visitedNodeIds.length, 1);
  assert.equal(run.actMap!.currentNodeId, 'map_s1_start');

  // Win Stage 1 -> pick face -> finish customization -> route_select for Stage 2
  run.combat!.enemies.forEach((e) => {
    e.hp = 0;
  });
  run = advanceAfterCombatWin(run, () => 0.2);
  run = pickFaceReward(run, run.faceRewards[0].id);
  run = finishCustomizationAndRollRoutes(run, () => 0.2);

  assert.equal(run.phase, 'route_select');
  assert.equal(run.routeOptions.length, 3);
  const pickedStage2 = run.routeOptions[0];
  run = selectRouteOption(run, pickedStage2.id, () => 0.2);
  assert.equal(run.stage, 2);
  assert.equal(run.actMap!.currentNodeId, pickedStage2.id);
  assert.ok(run.actMap!.visitedNodeIds.includes(pickedStage2.id));

  // Advance stages cleanly up to Stage 5 Boss -> then Act 2 Stage 6 generates fresh ActMap
  if (run.phase === 'combat') {
    run.combat!.enemies.forEach((e) => {
      e.hp = 0;
    });
    run = advanceAfterCombatWin(run, () => 0.2);
    run = pickFaceReward(run, run.faceRewards[0].id);
    run = finishCustomizationAndRollRoutes(run, () => 0.2);
  } else {
    run = advanceAfterNonCombatNode(run, () => 0.2);
  }
  assert.equal(run.phase, 'route_select');

  // Force stage 5 victory into Act 2 transition
  let stage5Run = startCombat({ ...run, stage: 5, act: 1 }, 5, false, true, () => 0.2);
  stage5Run.combat!.enemies.forEach((e) => {
    e.hp = 0;
  });
  stage5Run = advanceAfterCombatWin(stage5Run, () => 0.2);
  stage5Run = pickFaceReward(stage5Run, stage5Run.faceRewards[0].id);
  stage5Run = finishCustomizationAndRollRoutes(stage5Run, () => 0.2);

  assert.equal(stage5Run.act, 2);
  assert.ok(stage5Run.actMap);
  assert.equal(stage5Run.actMap!.act, 2);
  assert.equal(stage5Run.actMap!.startStage, 6);
  assert.equal(stage5Run.routeOptions.length, 3);
});


