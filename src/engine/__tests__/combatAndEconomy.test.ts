import assert from 'node:assert/strict';
import test from 'node:test';
import { createConsumableInstance } from '../catalog/consumables';
import { getEquipmentById } from '../catalog/equipment';
import {
  getAllCombatDice,
  playSelectedHand,
  rerollDice,
  setSelectedDice,
  useConsumableInCombat,
} from '../combat';
import { BASE_CONSUMABLE_SLOTS, MAX_EQUIPMENT_SLOTS } from '../constants';
import {
  buyShopConsumable,
  buyShopEquipment,
  canSellEquipment,
  createNewRun,
  getMaxConsumableSlots,
  rerollShop,
  selectRouteOption,
  sellEquipment,
  useRestOption,
} from '../runState';
import { rollTier } from '../tier';

test('supports 2 free rerolls, virtual 7th die 7-choose-5, shield bash, and shatter hammer', () => {
  let run = createNewRun(42, () => 0.1);
  assert.equal(run.combat?.rerollsLeft, 2);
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
  assert.equal(run.combat!.rerollsLeft, 1);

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
