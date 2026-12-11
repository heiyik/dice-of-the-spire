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

test('supports 0 base run rerolls, virtual 7th die 7-choose-5, shield bash, and shatter hammer', () => {
  let run = createNewRun(42, 'warrior', () => 0.1);
  assert.equal(run.rerollsLeft, 0);
  assert.equal(run.equipment.length, 0);
  assert.equal(run.consumables.length, 0);
  assert.equal(getAllCombatDice(run).length, 6);

  run = {
    ...run,
    rerollsLeft: 2,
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

test('enforces equipment cap 3, dynamic consumable cap 2->3->5, shop reroll/sell, and rest heal50 scaling', () => {
  let run = createNewRun(99, 'warrior', () => 0.2);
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

  // Rest heal50 costs 25g and restores 50% Max HP (35 -> scaled x1.6 with Chalice = 56; 10 + 56 = 66)
  run = {
    ...run,
    phase: 'rest',
    hp: 10,
    maxHp: 70,
    gold: 100,
    equipment: [chalice],
  };
  run = useRestOption(run, 'heal50');
  assert.equal(run.hp, 66);
  assert.equal(run.gold, 75);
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

test('enforces max-5 rerolls, 0 base rerolls, no rest refill, Pocketwatch, Aegis, and Perpetual Hourglass', () => {
  let run = createNewRun(123, 'warrior', () => 0.1);
  assert.equal(run.rerollsLeft, 0);

  // Give 2 rerolls for mechanics verification
  run = { ...run, rerollsLeft: 2 };

  // Reroll 6 dice must be rejected
  const blocked6 = rerollDice(run, [0, 1, 2, 3, 4, 5], () => 0.4);
  assert.equal(blocked6, run);
  assert.equal(blocked6.rerollsLeft, 2);

  // Reroll 5 dice consumes 1 run reroll
  run = rerollDice(run, [0, 1, 2, 3, 4], () => 0.4);
  assert.equal(run.rerollsLeft, 1);

  // Next stage preserves rerollsLeft
  run = startCombat(run, 2, false, false, () => 0.1);
  assert.equal(run.rerollsLeft, 1);

  // Rest base does NOT refill rerollsLeft in V6
  const restCheck = {
    ...run,
    rerollsLeft: 0,
    routeOptions: [{ id: 'rest1', type: 'rest' as const, titleKey: 'r', descKey: 'd' }],
  };
  assert.equal(getMaxRerolls([]), 0);
  const enteredRest = selectRouteOption(restCheck, 'rest1', () => 0.1);
  assert.equal(enteredRest.phase, 'rest');
  assert.equal(enteredRest.rerollsLeft, 0);

  // Gambler Pocketwatch grants +1 reroll on shop buy and min 1 reroll at stage start; Aegis lowers Max HP by 12
  const pocketwatch = getEquipmentById('gambler_pocketwatch');
  const aegis = getEquipmentById('aegis_of_thorns');
  assert.equal(pocketwatch.effects.minRerollsPerStage, 1);
  assert.equal(aegis.effects.maxHpBonus, -12);

  // Perpetual Hourglass: Tier 3, Max HP -10 on buy, ensures >=1 reroll at stage start without capping 2->1
  const hourglassRelic = getEquipmentById('perpetual_hourglass');
  assert.equal(hourglassRelic.tier, 3);
  assert.equal(hourglassRelic.effects.maxHpBonus, -10);
  assert.equal(hourglassRelic.effects.minRerollsPerStage, 1);

  let relicRun = createNewRun(321, 'warrior', () => 0.1);
  relicRun = {
    ...relicRun,
    gold: 600,
    routeOptions: [{ id: 'shop_h', type: 'shop', titleKey: 'r', descKey: 'd' }],
  };
  relicRun = selectRouteOption(relicRun, 'shop_h', () => 0.1);
  relicRun.shop!.equipmentOffers = [hourglassRelic, pocketwatch, aegis];
  const baseMaxHp = relicRun.maxHp;
  relicRun = buyShopEquipment(relicRun, 0);
  assert.equal(relicRun.maxHp, baseMaxHp - 10);
  assert.equal(relicRun.rerollsLeft, 1);

  relicRun = buyShopEquipment(relicRun, 1);
  assert.equal(relicRun.rerollsLeft, 2);

  relicRun = buyShopEquipment(relicRun, 2);
  assert.equal(relicRun.maxHp, baseMaxHp - 22);

  // 0 rerolls -> refilled to 1 at combat start
  relicRun = startCombat({ ...relicRun, rerollsLeft: 0 }, 3, false, false, () => 0.1);
  assert.equal(relicRun.rerollsLeft, 1);

  // 2 rerolls -> preserved as 2 at combat start
  relicRun = startCombat({ ...relicRun, rerollsLeft: 2 }, 4, false, false, () => 0.1);
  assert.equal(relicRun.rerollsLeft, 2);
});

test('tracks consecutive combo streaks, persists unlimited armor across turns, and resets armor/streaks on stage transition', () => {
  let run = createNewRun(555, 'warrior', () => 0);
  run.combat!.enemies[0].hp = 250;
  run.combat!.enemies[0].maxHp = 250;
  run.combat!.enemies[0].intent = { type: 'attack', value: 3 };
  // Give fixed dice where faceIndex 2 is rank-3 Silver Shield and faceIndex 1 is rank-2 Ruby
  const fixedDice: Die[] = Array.from({ length: 6 }, (_, i) => ({
    index: i,
    faces: Array.from({ length: 6 }, (__, f) =>
      createStarterFace(i, f, 'ruby', { rank: (f + 1) as 1 | 2 | 3 | 4 | 5 | 6, isShield: f === 2 }),
    ) as Die['faces'],
  }));
  run = {
    ...run,
    dice: fixedDice,
    shield: 10,
    combat: {
      ...run.combat!,
      rolls: run.combat!.rolls.map((r, idx) => ({
        ...r,
        rolledFaceIndex: idx === 1 ? 2 : 1, // die 0 = 2 Ruby, die 1 = 3 Silver Shield
      })),
    },
  };

  // Play die 0 (2 Ruby) + die 1 (3 Silver Shield): High Card + Fire element + 3 Armor (10+3=13)
  run = resolvePlayerAttackStep(setSelectedDice(run, [0, 1]), run.combat!.enemies[0].id);
  assert.equal(run.combat!.lastComboHandType, 'high_card');
  assert.equal(run.combat!.comboStreak, 1);
  assert.deepEqual(run.combat!.lastComboElements, ['fire']);
  assert.equal(run.shield, 13);

  // Enemy attacks for 3 -> Armor absorbs 3, remaining 10 persists across turn transition!
  run = resolveEnemyTurnStep(run, () => 0.25);
  assert.ok(run.combat!.lastEnemyActions && run.combat!.lastEnemyActions.length >= 1);
  const firstAction = run.combat!.lastEnemyActions![0];
  assert.equal(firstAction.intentType, 'attack');
  assert.equal(firstAction.blockedByShield, 3);
  assert.equal(firstAction.damageToPlayer, 0);
  assert.equal(run.shield, 10);

  const preview2 = previewSelectedHand(setSelectedDice(run, [0]), run.combat!.enemies[0].id);
  assert.equal(preview2?.best.comboStreakApplied, 2);
  assert.equal(preview2?.best.comboMult, 1.1);
  assert.equal(preview2?.best.elemComboStreakApplied, 2);
  assert.equal(preview2?.best.elemComboMult, 1.1);

  run = resolvePlayerAttackStep(setSelectedDice(run, [0]), run.combat!.enemies[0].id);
  assert.equal(run.combat!.comboStreak, 2);
  assert.equal(run.combat!.elemComboStreak, 2);

  // Starting a fresh stage combat resets streaks AND clears armor to 0
  run = startCombat(run, 2, false, false, () => 0.1);
  assert.equal(run.shield, 0);
  assert.equal(run.combat!.lastComboHandType, null);
  assert.equal(run.combat!.comboStreak, 0);
  assert.equal(run.combat!.elemComboStreak, 0);
});

test('pre-generates 4-lane tree DAG ActMap per act with 1-2 Shops & Rests, no elite curses, and Boss curse', () => {
  for (let s = 0; s < 50; s += 1) {
    let call = 0;
    const seqRng = () => {
      call += 1;
      return ((s * 37 + call * 13) % 97) / 97;
    };
    const r = createNewRun(100 + s, 'warrior', seqRng);
    assert.ok(r.actMap);
    const nodes = r.actMap!.nodes;
    assert.ok(nodes.length >= 18 && nodes.length <= 34, `Unexpected node count ${nodes.length}`);
    const byId = new Map(nodes.map((n) => [n.id, n]));
    const shops = nodes.filter((n) => n.type === 'shop');
    const rests = nodes.filter((n) => n.type === 'rest');
    assert.ok(shops.length >= 1 && shops.length <= 2, `Expected 1-2 shops, got ${shops.length}`);
    assert.ok(rests.length >= 1 && rests.length <= 2, `Expected 1-2 rests, got ${rests.length}`);

    // Verify no orphan nodes (every stage 2..10 node has >=1 incoming edge) & valid non-crossing lanes
    const inDegree = new Map<string, number>();
    for (const n of nodes) {
      assert.ok(n.lane >= 0 && n.lane <= 3);
      for (const nextId of n.nextIds) {
        inDegree.set(nextId, (inDegree.get(nextId) ?? 0) + 1);
        const nextNode = byId.get(nextId)!;
        assert.ok(nextNode);
        if (n.stage > 1 && nextNode.stage < 10) {
          assert.ok(
            Math.abs(nextNode.lane - n.lane) <= 1,
            `Edge ${n.id}(lane ${n.lane}) -> ${nextNode.id}(lane ${nextNode.lane}) crosses >1 lane`,
          );
        }
      }
    }
    for (const n of nodes) {
      if (n.stage > r.actMap!.startStage) {
        assert.ok((inDegree.get(n.id) ?? 0) >= 1, `Orphan node ${n.id}`);
      }
    }

    const eliteNodes = nodes.filter((n) => n.type === 'elite');
    for (const en of eliteNodes) {
      assert.equal(en.stageModifierId, undefined);
    }
    const bossNode = nodes.find((n) => n.stage === 10);
    assert.equal(bossNode?.type, 'boss');
    assert.ok(bossNode?.stageModifierId && bossNode.stageModifierId.startsWith('boss_'));
  }

  let run = createNewRun(777, () => 0.2);
  assert.equal(run.actMap!.act, 1);
  assert.equal(run.actMap!.startStage, 1);
  assert.equal(run.actMap!.visitedNodeIds.length, 1);
  assert.equal(run.actMap!.currentNodeId, 'map_s1_start');

  // Win Stage 1 -> pick 1 face -> finish customization -> route_select for Stage 2 (2..4 branches)
  run.combat!.enemies.forEach((e) => {
    e.hp = 0;
  });
  run = advanceAfterCombatWin(run, () => 0.2);
  assert.equal(run.faceRewards.length, 3);
  assert.equal(run.faceRewardPickCount, 1);
  run = pickFaceReward(run, run.faceRewards[0].id);
  run = finishCustomizationAndRollRoutes(run, () => 0.2);

  assert.equal(run.phase, 'route_select');
  assert.ok(run.routeOptions.length >= 2 && run.routeOptions.length <= 4);
  const pickedStage2 = run.routeOptions[0];
  run = selectRouteOption(run, pickedStage2.id, () => 0.2);
  assert.equal(run.stage, 2);
  assert.equal(run.actMap!.currentNodeId, pickedStage2.id);
  assert.ok(run.actMap!.visitedNodeIds.includes(pickedStage2.id));

  // Force Stage 10 Boss victory -> equip_reward (3-choose-1) -> Act 2 Stage 11
  let stage10Run = startCombat({ ...run, stage: 10, act: 1 }, 10, false, true, () => 0.2);
  stage10Run.combat!.enemies.forEach((e) => {
    e.hp = 0;
  });
  stage10Run = advanceAfterCombatWin(stage10Run, () => 0.2);
  assert.equal(stage10Run.phase, 'equip_reward');
  assert.equal(stage10Run.equipRewards.length, 3);
});

test('supports Elite 4-choose-2 face rewards and Boss 3-choose-1 equipment replace or +60g skip', async () => {
  const rs = await import('../runState');
  let run = createNewRun(404, () => 0.25);

  // Elite fight win -> 4 faces, pick 2 -> customize with 2 tray faces
  let eliteRun = startCombat(run, 4, true, false, () => 0.25);
  eliteRun.combat!.enemies.forEach((e) => {
    e.hp = 0;
  });
  eliteRun = advanceAfterCombatWin(eliteRun, () => 0.25);
  assert.equal(eliteRun.phase, 'face_reward');
  assert.equal(eliteRun.faceRewards.length, 4);
  assert.equal(eliteRun.faceRewardPickCount, 2);

  eliteRun = pickFaceReward(eliteRun, eliteRun.faceRewards[0].id);
  assert.equal(eliteRun.phase, 'face_reward');
  assert.equal(eliteRun.faceRewardPickedIds.length, 1);
  eliteRun = pickFaceReward(eliteRun, eliteRun.faceRewards[0].id);
  assert.equal(eliteRun.faceRewardPickedIds.length, 0);
  eliteRun = pickFaceReward(eliteRun, eliteRun.faceRewards[0].id);
  eliteRun = pickFaceReward(eliteRun, eliteRun.faceRewards[1].id);
  assert.equal(eliteRun.phase, 'customize');
  assert.equal(eliteRun.customizeDraft?.tray.length, 2);

  // Boss equip reward with <3 slots claims directly into Act 2 AND heals 50% Max HP
  let bossRun = startCombat({ ...run, hp: 20, maxHp: 70, stage: 10, act: 1 }, 10, false, true, () => 0.25);
  bossRun.combat!.enemies.forEach((e) => {
    e.hp = 0;
  });
  bossRun = advanceAfterCombatWin(bossRun, () => 0.25);
  const reward0 = bossRun.equipRewards[0];
  const expectedBonus = reward0.effects.maxHpBonus ?? 0;
  const claimed = rs.claimBossEquipmentReward(bossRun, reward0.id, null, () => 0.25);
  assert.equal(claimed.equipment.length, 1);
  assert.equal(claimed.equipment[0].id, reward0.id);
  assert.equal(claimed.phase, 'route_select');
  assert.equal(claimed.act, 2);
  assert.equal(claimed.actMap?.startStage, 11);
  if (expectedBonus === 0) {
    assert.equal(claimed.hp, 55); // 20 + round(70 * 0.5) = 55
  }

  // Boss equip reward with 3/3 slots requires replaceEquipId or skip for +60g (and still heals 50% Max HP!)
  let fullBossRun = {
    ...bossRun,
    hp: 20,
    maxHp: 70,
    equipment: [
      getEquipmentById('titan_belt'),
      getEquipmentById('twin_signet'),
      getEquipmentById('tidal_grimoire'),
    ].filter((eq) => !bossRun.equipRewards.some((r) => r.id === eq.id)),
  };
  if (fullBossRun.equipment.length === 3) {
    const blockedClaim = rs.claimBossEquipmentReward(fullBossRun, fullBossRun.equipRewards[0].id);
    assert.equal(blockedClaim.phase, 'equip_reward');
    const replaced = rs.claimBossEquipmentReward(
      fullBossRun,
      fullBossRun.equipRewards[0].id,
      'titan_belt',
      () => 0.25,
    );
    assert.equal(replaced.equipment.length, 3);
    assert.equal(replaced.equipment.some((e) => e.id === 'titan_belt'), false);
    assert.equal(replaced.phase, 'route_select');
  }

  const skipped = rs.skipBossEquipmentForGold({ ...bossRun, hp: 18, maxHp: 70 }, () => 0.25);
  assert.equal(skipped.gold, bossRun.gold + 60);
  assert.equal(skipped.phase, 'route_select');
  assert.equal(skipped.act, 2);
  assert.equal(skipped.hp, 53); // 18 + 35 = 53
});

test('enforces pure single-action enemy intents, 1-turn damage reduction, Undead Elite/Boss gating, Boss-only curses, and Charge lock', async () => {
  const enMod = await import('../catalog/enemies');
  const tierMod = await import('../tier');
  const mod = await import('../combat');

  assert.equal(tierMod.TIER_WEIGHTS_BY_ACT_AND_SOURCE[1].normal[3], 35);
  assert.equal(tierMod.TIER_WEIGHTS_BY_ACT_AND_SOURCE[1].normal[4], 5);

  for (const arch of Object.values(enMod.ENEMY_ARCHETYPES)) {
    for (const intent of arch.intents) {
      assert.ok(
        ['attack', 'multi_attack', 'shield', 'damage_reduction', 'buff_attack', 'summon_totem'].includes(
          intent.type,
        ),
      );
      if (intent.type === 'shield' || intent.type === 'damage_reduction' || intent.type === 'summon_totem') {
        assert.equal(intent.value, 0);
      }
    }
  }

  for (const act of [1, 2, 3]) {
    const stage = (act - 1) * 10 + 2;
    for (const rVal of [0, 0.25, 0.5, 0.75, 0.99]) {
      const enemies = enMod.generateEncounterEnemies(stage, false, false, () => rVal);
      for (const e of enemies) {
        assert.notEqual(e.element, 'undead');
      }
    }
  }

  assert.equal(enMod.generateEncounterEnemies(4, true, false, () => 0.1)[0].element, 'undead');
  assert.notEqual(enMod.generateEncounterEnemies(4, true, false, () => 0.9)[0].element, 'undead');

  let drRun = createNewRun(808, 'warrior', () => 0.1);
  drRun.combat!.enemies[0].hp = 100;
  drRun.combat!.enemies[0].maxHp = 100;
  drRun.combat!.enemies[0].intent = { type: 'damage_reduction', value: 0, damageReductionPct: 0.35 };
  drRun = resolveEnemyTurnStep(drRun, () => 0.9);
  assert.equal(drRun.combat!.enemies[0].damageReductionTurns, 1);
  assert.equal(drRun.combat!.enemies[0].damageReductionPct, 0.35);

  drRun.combat!.enemies[0].intent = { type: 'shield', value: 0, shieldValue: 10 };
  drRun = resolveEnemyTurnStep(drRun, () => 0.1);
  assert.equal(drRun.combat!.enemies[0].damageReductionTurns, 0);
  assert.equal(drRun.combat!.enemies[0].shield, 10);

  const baseRun = createNewRun(909, 'warrior', () => 0.1);
  // Elites NEVER receive stage modifiers in V6
  const eliteClean = startCombat(baseRun, 4, true, false, () => 0.1, 'elite_blood_reroll');
  assert.equal(eliteClean.combat!.stageModifierId, null);

  const shackleRun = startCombat(baseRun, 10, false, true, () => 0.1, 'boss_four_dice_shackle');
  assert.equal(mod.getMaxPlayableDice(shackleRun), 4);
  const sel5 = setSelectedDice(shackleRun, [0, 1, 2, 3, 4]);
  assert.equal(sel5.combat!.selectedDiceIndices.length, 4);

  // boss_fate_lock disables BOTH Reroll and Charge
  const fateRun = startCombat({ ...baseRun, rerollsLeft: 2 }, 10, false, true, () => 0.1, 'boss_fate_lock');
  assert.equal(mod.isRerollDisabled(fateRun), true);
  assert.equal(mod.isChargeDisabled(fateRun), true);
  assert.equal(rerollDice(fateRun, [0], () => 0.5).rerollsLeft, fateRun.rerollsLeft);
  const blockedCharge = mod.chargeHoldTurn(setSelectedDice(fateRun, [0]), () => 0.5);
  assert.equal(blockedCharge.combat!.chargedNextHand, false);
  assert.equal(blockedCharge.combat!.turn, 1);
});

test('supports Charge/Hold mechanic (0-4 dice held, enemy acts once, unheld reroll, x1.75 next attack)', async () => {
  const { chargeHoldTurn } = await import('../combat');
  let run = createNewRun(707, 'warrior', () => 0.1);
  run.combat!.enemies = [{ ...run.combat!.enemies[0], hp: 120, maxHp: 120, intent: { type: 'attack', value: 5 } }];
  run.combat!.rolls = run.combat!.rolls.map((r, i) => ({
    ...r,
    rolledFaceIndex: 1, // all rank 2
    rollNonce: 1,
    dieIndex: i,
  }));
  // Selecting 5 dice cannot Charge
  const rejected5 = chargeHoldTurn(setSelectedDice(run, [0, 1, 2, 3, 4]), () => 0.7);
  assert.equal(rejected5.combat!.turn, 1);
  assert.equal(rejected5.combat!.chargedNextHand, false);

  // Hold 2 dice ([0, 2]), chargeHoldTurn acts enemies once, rerolls [1,3,4,5], keeps [0,2] selected + chargedNextHand=true
  const charged = chargeHoldTurn(setSelectedDice(run, [0, 2]), () => 0.7);
  assert.equal(charged.combat!.turn, 2);
  assert.equal(charged.hp, run.hp - 5);
  assert.equal(charged.combat!.chargedNextHand, true);
  assert.deepEqual(charged.combat!.selectedDiceIndices, [0, 2]);
  assert.equal(charged.combat!.rolls[0].rollNonce, 1);
  assert.equal(charged.combat!.rolls[2].rollNonce, 1);
  assert.equal(charged.combat!.rolls[1].rollNonce, 2);
  assert.equal(charged.combat!.rolls[3].rollNonce, 2);

  // Preview reflects x1.75 Charge bonus & resolved attack consumes chargedNextHand
  const preview = previewSelectedHand(charged, charged.combat!.enemies[0].id);
  assert.ok(preview!.best.totalEffectiveDamage >= Math.round(7 * 1.75));
  const afterAtk = resolvePlayerAttackStep(charged, charged.combat!.enemies[0].id);
  assert.equal(afterAtk.combat!.chargedNextHand, false);

  // Charge with 0 dice held is also allowed and rerolls all 6 dice
  const zeroHold = chargeHoldTurn(setSelectedDice(run, []), () => 0.7);
  assert.equal(zeroHold.combat!.chargedNextHand, true);
  assert.equal(zeroHold.combat!.rolls.every((r) => r.rollNonce === 2), true);
});

test('resolves Full House (50% AOE + 50% random), Multi-Hit random follow-ups, Skill Tomes, Rest Grind/Forge & reworked iron_bastion_seal', async () => {
  const rs = await import('../runState');
  let run = createNewRun(818, 'warrior', () => 0.1);

  // 1) Shop Skill Tome + Rest Grind + Rest Forge
  run = {
    ...run,
    gold: 250,
    phase: 'shop',
    shop: {
      equipmentOffers: [null, null, null],
      consumableOffers: [null, null, null],
      tomeOffers: ['two_pair', 'high_card', null],
      rerollCost: 15,
      freeRerollsRemaining: 0,
    },
  };
  run = rs.buyShopSkillTome(run, 0);
  assert.equal(run.handLevels.two_pair, 2);
  assert.equal(run.shop!.tomeOffers[0], null);

  run = { ...run, phase: 'rest', gold: 100 };
  run = rs.upgradeSkillAtRest(run, 'two_pair');
  assert.equal(run.handLevels.two_pair, 3);
  assert.equal(run.gold, 70);

  // Forge faceIndex 1 on die 0 to silver shield, and faceIndex 2 (Warrior rank-3 shield) to sapphire
  run = rs.forgeStarterFaceAtRest(run, 0, 1, 'shield');
  assert.equal(run.dice[0].faces[1].isShieldPips, true);
  assert.deepEqual(run.dice[0].faces[1].suits, []);
  assert.equal(run.gold, 35);
  run = rs.forgeStarterFaceAtRest(run, 0, 2, 'sapphire');
  assert.equal(run.dice[0].faces[2].isShieldPips, false);
  assert.deepEqual(run.dice[0].faces[2].suits, ['sapphire']);
  assert.equal(run.gold, 0);

  // 2) Full House 50% AOE + 50% random (non-piercing) vs 2 enemies
  const mixedFH: Die[] = [0, 1, 2, 3, 4, 5].map((i) => ({
    index: i,
    faces: Array.from({ length: 6 }, (_, f) => {
      const rank = (i < 3 ? 3 : 5) as 3 | 5;
      const suit = i % 2 === 0 ? 'ruby' : 'sapphire';
      return { ...createStarterFace(i, f, suit), ranks: [rank], suits: [suit], isShieldPips: false };
    }) as Die['faces'],
  }));
  let fhRun = startCombat({ ...run, dice: mixedFH, equipment: [] }, 1, false, false, () => 0.1);
  fhRun.combat!.enemies = [
    { ...fhRun.combat!.enemies[0], id: 'e1', hp: 100, maxHp: 100, shield: 10, element: 'undead' },
    { ...fhRun.combat!.enemies[0], id: 'e2', hp: 100, maxHp: 100, shield: 0, element: 'undead' },
  ];
  const afterFH = resolvePlayerAttackStep(setSelectedDice(fhRun, [0, 1, 2, 3, 4]), 'e1', () => 0.99);
  const summaryFH = afterFH.combat!.lastPlayedSummary!;
  assert.equal(summaryFH.handType, 'full_house');
  // Hit 1 AOE 50% (19 dmg -> e1 shield absorbs 10, 9 HP; e2 takes 19), Hit 2 random (e2 when rng=0.99 -> 19 more)
  assert.equal(afterFH.combat!.enemies[0].shield, 0);
  assert.equal(afterFH.combat!.enemies[0].hp, 91);
  assert.equal(afterFH.combat!.enemies[1].hp, 62);
  assert.equal(summaryFH.hitEvents!.length, 3);

  // 3) Multi-hit Two Pair: Hit 1 hits selected e1, Hit 2 hits random living e2 (rng=0.99); echo_gauntlet adds 3rd hit
  const twoPairDice: Die[] = [0, 1, 2, 3, 4, 5].map((i) => ({
    index: i,
    faces: Array.from({ length: 6 }, (_, f) => {
      const rank = (i < 2 ? 2 : 5) as 2 | 5;
      const suit = i % 2 === 0 ? 'ruby' : 'sapphire';
      return { ...createStarterFace(i, f, suit), ranks: [rank], suits: [suit], isShieldPips: false };
    }) as Die['faces'],
  }));
  let tpRun = startCombat(
    { ...run, dice: twoPairDice, equipment: [getEquipmentById('echo_gauntlet')], handLevels: { ...run.handLevels, two_pair: 1 } },
    1,
    false,
    false,
    () => 0.1,
  );
  tpRun.combat!.enemies = [
    { ...tpRun.combat!.enemies[0], id: 'e1', hp: 100, maxHp: 100, shield: 0, element: 'undead' },
    { ...tpRun.combat!.enemies[0], id: 'e2', hp: 100, maxHp: 100, shield: 0, element: 'undead' },
  ];
  const afterTP = resolvePlayerAttackStep(setSelectedDice(tpRun, [0, 1, 2, 3]), 'e1', () => 0.99);
  assert.equal(afterTP.combat!.lastPlayedSummary!.hitEvents!.length, 3);
  assert.equal(afterTP.combat!.lastPlayedSummary!.hitEvents![0].enemyId, 'e1');
  assert.equal(afterTP.combat!.lastPlayedSummary!.hitEvents![1].enemyId, 'e2');

  // 4) fortress_mirror + iron_bastion_seal (+4 start combat armor, +1 armor gain, -2 base dmg, 100% turn persistence) + prismatic_catalyst_orb
  let mirrorRun = startCombat(
    {
      ...run,
      equipment: [
        getEquipmentById('fortress_mirror'),
        getEquipmentById('iron_bastion_seal'),
        getEquipmentById('prismatic_catalyst_orb'),
      ],
    },
    1,
    false,
    false,
    () => 0.1,
  );
  assert.equal(mirrorRun.shield, 4); // iron_bastion_seal +4 startCombatShield
  assert.ok(mirrorRun.combat!.activeTurnInfusedElements.length >= 1);
  mirrorRun.combat!.enemies = [{ ...mirrorRun.combat!.enemies[0], id: 'solo', hp: 100, maxHp: 100, shield: 0, intent: { type: 'shield', value: 0, shieldValue: 5 } }];
  mirrorRun.combat!.rolls[1] = { dieIndex: 1, rolledFaceIndex: 2, rollNonce: 1 }; // die 1 face 2 is Warrior silver 3-shield
  mirrorRun = resolvePlayerAttackStep(setSelectedDice(mirrorRun, [1]), 'solo', () => 0.1); // +3+1=4 shield -> total 8 shield & reflects 8 dmg
  assert.ok(mirrorRun.combat!.lastPlayedSummary!.hitEvents!.some((ev) => ev.isReflect));
  assert.equal(mirrorRun.shield, 8);
  const afterMirrorEnemy = resolveEnemyTurnStep(mirrorRun, () => 0.1);
  assert.equal(afterMirrorEnemy.shield, 8); // Uncapped persistent armor does NOT decay on turn start!
});



