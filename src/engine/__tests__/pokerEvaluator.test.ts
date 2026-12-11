import assert from 'node:assert/strict';
import test from 'node:test';
import { getEquipmentById } from '../catalog/equipment';
import { createFaceInstance } from '../catalog/faces';
import { getStageModifier } from '../catalog/modifiers';
import { createStarterFace, POKER_HANDS } from '../constants';
import { evaluateHand, type EvalContext } from '../pokerEvaluator';
import type { DieFace, EnemyElement, EnemyState } from '../types';

function makeEnemy(
  id: string,
  element: EnemyElement,
  hp = 50,
  shield = 0,
  vuln = 0,
  drTurns = 0,
): EnemyState {
  return {
    id,
    templateId: 'test',
    nameKey: 'test',
    artworkId: 'goblin',
    element,
    isBoss: false,
    maxHp: hp,
    hp,
    shield,
    attackBonus: 0,
    vulnerableTurns: vuln,
    weakTurns: 0,
    damageReductionTurns: drTurns,
    damageReductionPct: drTurns > 0 ? 0.35 : 0,
    stunned: false,
    intent: { type: 'attack', value: 5 },
    intentPatternIndex: 0,
  };
}

function makeBaseCtx(enemies: EnemyState[]): EvalContext {
  return {
    equipment: [],
    scalingBonuses: {},
    playerShield: 0,
    playerWeakTurns: 0,
    activeTurnInfusedElements: [],
    nextHandDamageMult: 1,
    nextElementalDamageMult: 1,
    enemies,
    selectedEnemyId: enemies[0]?.id ?? null,
  };
}

function makeFixedFace(
  rank: 1 | 2 | 3 | 4 | 5 | 6,
  suit: 'ruby' | 'sapphire' | 'emerald' | 'topaz',
): DieFace {
  return {
    ...createStarterFace(0, rank - 1, suit),
    isShieldPips: false,
    suits: [suit],
    suitKind: 'single',
  };
}

function makeSilverShieldFace(rank: 1 | 2 | 3 | 4 | 5 | 6): DieFace {
  return {
    ...createStarterFace(0, 0),
    id: `silver_${rank}`,
    templateId: `silver_${rank}`,
    ranks: [rank],
    suits: [],
    suitKind: 'none',
    isShieldPips: true,
    isStarter: rank === 1,
  };
}

test('recognizes all 10 standard poker hands accurately', () => {
  const ctx = makeBaseCtx([makeEnemy('e1', 'wood')]);

  assert.equal(
    evaluateHand(
      [1, 2, 3, 4, 5].map((r) => makeFixedFace(r as 1 | 2 | 3 | 4 | 5, 'sapphire')),
      ctx,
    ).best.handType,
    'straight_flush',
  );

  assert.equal(
    evaluateHand(
      [
        makeFixedFace(4, 'ruby'),
        makeFixedFace(4, 'sapphire'),
        makeFixedFace(4, 'emerald'),
        makeFixedFace(4, 'topaz'),
        makeFixedFace(4, 'ruby'),
      ],
      ctx,
    ).best.handType,
    'five_of_a_kind',
  );

  assert.equal(
    evaluateHand(
      [
        makeFixedFace(6, 'ruby'),
        makeFixedFace(6, 'sapphire'),
        makeFixedFace(6, 'emerald'),
        makeFixedFace(6, 'topaz'),
        makeFixedFace(2, 'ruby'),
      ],
      ctx,
    ).best.handType,
    'four_of_a_kind',
  );

  assert.equal(
    evaluateHand(
      [
        makeFixedFace(3, 'ruby'),
        makeFixedFace(3, 'sapphire'),
        makeFixedFace(3, 'emerald'),
        makeFixedFace(5, 'topaz'),
        makeFixedFace(5, 'ruby'),
      ],
      ctx,
    ).best.handType,
    'full_house',
  );

  assert.equal(
    evaluateHand(
      [
        makeFixedFace(2, 'ruby'),
        makeFixedFace(3, 'sapphire'),
        makeFixedFace(4, 'emerald'),
        makeFixedFace(5, 'topaz'),
        makeFixedFace(6, 'ruby'),
      ],
      ctx,
    ).best.handType,
    'straight',
  );

  assert.equal(
    evaluateHand(
      [1, 2, 4, 5, 6].map((r) => makeFixedFace(r as 1 | 2 | 4 | 5 | 6, 'emerald')),
      ctx,
    ).best.handType,
    'flush',
  );

  assert.equal(
    evaluateHand(
      [
        makeFixedFace(2, 'ruby'),
        makeFixedFace(2, 'sapphire'),
        makeFixedFace(2, 'emerald'),
        makeFixedFace(4, 'topaz'),
        makeFixedFace(6, 'ruby'),
      ],
      ctx,
    ).best.handType,
    'three_of_a_kind',
  );

  assert.equal(
    evaluateHand(
      [
        makeFixedFace(1, 'ruby'),
        makeFixedFace(1, 'sapphire'),
        makeFixedFace(5, 'emerald'),
        makeFixedFace(5, 'topaz'),
        makeFixedFace(6, 'ruby'),
      ],
      ctx,
    ).best.handType,
    'two_pair',
  );

  assert.equal(
    evaluateHand(
      [
        makeFixedFace(3, 'ruby'),
        makeFixedFace(3, 'sapphire'),
        makeFixedFace(1, 'emerald'),
        makeFixedFace(4, 'topaz'),
        makeFixedFace(6, 'ruby'),
      ],
      ctx,
    ).best.handType,
    'one_pair',
  );

  assert.equal(
    evaluateHand(
      [
        makeFixedFace(1, 'ruby'),
        makeFixedFace(2, 'sapphire'),
        makeFixedFace(4, 'emerald'),
        makeFixedFace(5, 'topaz'),
        makeFixedFace(6, 'ruby'),
      ],
      ctx,
    ).best.handType,
    'high_card',
  );
});

test('solves dual, odd, even, wild-rank, wild-suit, and omni-wild faces with drawbacks', () => {
  const ctx = makeBaseCtx([makeEnemy('e1', 'undead')]);
  const oddFace = createFaceInstance('odd_spirit', () => 0);
  const evenFace = createFaceInstance('even_spirit', () => 0);
  const wildRank = createFaceInstance('wild_rank', () => 0);
  const omniWild = createFaceInstance('astral_omni', () => 0);

  const straightRes = evaluateHand(
    [makeFixedFace(1, 'ruby'), makeFixedFace(2, 'sapphire'), oddFace, evenFace, wildRank],
    ctx,
  );
  assert.equal(straightRes.best.handType, 'full_house');
  assert.ok(straightRes.alternatives.some((a) => a.handType === 'straight'));
  assert.equal(straightRes.best.selfDamage, 4);

  const omniPair = evaluateHand(
    [
      omniWild,
      makeFixedFace(6, 'ruby'),
      makeFixedFace(6, 'ruby'),
      makeFixedFace(6, 'ruby'),
      makeFixedFace(6, 'ruby'),
    ],
    ctx,
  );
  assert.equal(omniPair.best.handType, 'five_of_a_kind');
  assert.equal(omniPair.best.selfDamage, 6);
  assert.equal(omniPair.best.nextTurnRerollPenalty, -1);

  const dualSuit: DieFace = { ...createFaceInstance('dual_suit', () => 0), ranks: [1], suits: ['ruby', 'sapphire'] };
  const wildSuit: DieFace = { ...createFaceInstance('wild_suit', () => 0), ranks: [2] };
  const flushRes = evaluateHand(
    [dualSuit, wildSuit, makeFixedFace(4, 'sapphire'), makeFixedFace(5, 'sapphire'), makeFixedFace(6, 'sapphire')],
    ctx,
  );
  assert.equal(flushRes.best.handType, 'flush');
  assert.equal(flushRes.best.naturalElement, 'water');

  const shieldBlocked = evaluateHand(
    [wildSuit, makeFixedFace(2, 'ruby'), makeSilverShieldFace(1), makeFixedFace(4, 'topaz'), makeFixedFace(6, 'sapphire')],
    ctx,
  );
  assert.equal(shieldBlocked.best.shieldGain, 0);
});

test('AOE face upgrades single-target to AOE with -25% (min -4) base penalty', () => {
  const ctx = makeBaseCtx([makeEnemy('e1', 'undead'), makeEnemy('e2', 'undead')]);
  const aoeFace: DieFace = { ...createFaceInstance('aoe_blast', () => 0), ranks: [5], suits: ['emerald'] };
  const res = evaluateHand(
    [makeFixedFace(1, 'ruby'), makeFixedFace(2, 'sapphire'), makeFixedFace(3, 'emerald'), makeFixedFace(4, 'topaz'), aoeFace],
    ctx,
  ).best;

  assert.equal(res.handType, 'straight');
  assert.equal(res.isAoe, true);
  assert.equal(res.baseAoePenalty, 8); // round(30 * 0.25)
  assert.equal(res.preElementDamage, 22);
  assert.equal(res.totalEffectiveDamage, 44);
});

test('enforces Fire>Wood>Water>Fire, Light>Undead counters, Rings, Tomes, Prism, Catalyst, and Shield-half dmg', () => {
  const woodEnemy = makeEnemy('w1', 'wood');
  const undeadEnemy = makeEnemy('u1', 'undead');
  const fireEnemy = makeEnemy('f1', 'fire');

  const allRubyFlush = [1, 2, 4, 5, 6].map((r) => makeFixedFace(r as 1 | 2 | 4 | 5 | 6, 'ruby'));
  const fireVsWood = evaluateHand(allRubyFlush, makeBaseCtx([woodEnemy])).best;
  assert.equal(fireVsWood.handType, 'flush');
  assert.deepEqual(fireVsWood.attackElements, ['fire']);
  assert.equal(fireVsWood.targetPreviews[0].isCountered, true);
  assert.equal(fireVsWood.targetPreviews[0].effectiveDamage, 25); // round(20 * 1.25)

  const fireVsUndead = evaluateHand(allRubyFlush, makeBaseCtx([undeadEnemy])).best;
  assert.equal(fireVsUndead.targetPreviews[0].isCountered, false);
  assert.equal(fireVsUndead.targetPreviews[0].effectiveDamage, 20);

  const allTopazStraightFlush = [1, 2, 3, 4, 5].map((r) => makeFixedFace(r as 1 | 2 | 3 | 4 | 5, 'topaz'));
  const lightVsUndead = evaluateHand(allTopazStraightFlush, makeBaseCtx([undeadEnemy])).best;
  assert.equal(lightVsUndead.targetPreviews[0].isCountered, true);
  assert.equal(lightVsUndead.targetPreviews[0].effectiveDamage, 95); // round(68 * 1.4)
  assert.equal(evaluateHand(allTopazStraightFlush, makeBaseCtx([fireEnemy])).best.targetPreviews[0].isCountered, false);

  const mixedHand = [
    makeFixedFace(1, 'ruby'),
    makeFixedFace(2, 'sapphire'),
    makeFixedFace(3, 'emerald'),
    makeFixedFace(4, 'topaz'),
    makeFixedFace(5, 'ruby'),
  ];
  const richCtx: EvalContext = {
    ...makeBaseCtx([woodEnemy]),
    playerShield: 10,
    nextElementalDamageMult: 1.45,
    equipment: [
      getEquipmentById('ring_fire'),
      getEquipmentById('tome_fire'),
      getEquipmentById('elemental_prism'),
      getEquipmentById('spiked_bulwark'),
    ],
  };
  const richEval = evaluateHand(mixedHand, richCtx).best;
  assert.ok(richEval.attackElements.includes('fire'));
  assert.equal(richEval.shieldDamageBonus, 5);
  assert.equal(richEval.prismElementBonus, 4);
  assert.equal(richEval.targetPreviews[0].counterMult, 1.6);
});

test('supports 1-4 dice hands (High Card through Four of a Kind) with single-color elements', () => {
  const woodCtx = makeBaseCtx([makeEnemy('w1', 'wood')]);
  const oneRuby = evaluateHand([makeFixedFace(5, 'ruby')], woodCtx).best;
  assert.equal(oneRuby.handType, 'high_card');
  assert.deepEqual(oneRuby.attackElements, ['fire']);

  const twoPair = evaluateHand(
    [makeFixedFace(2, 'ruby'), makeFixedFace(2, 'ruby'), makeFixedFace(5, 'ruby'), makeFixedFace(5, 'ruby')],
    woodCtx,
  ).best;
  assert.equal(twoPair.handType, 'two_pair');
  assert.deepEqual(twoPair.attackElements, ['fire']);

  const mixedPair = evaluateHand([makeFixedFace(3, 'ruby'), makeFixedFace(3, 'sapphire')], woodCtx).best;
  assert.equal(mixedPair.handType, 'one_pair');
  assert.deepEqual(mixedPair.attackElements, []);
});

test('computes tiered consecutive same-hand combo multipliers and resets on different hand', () => {
  const ctx = makeBaseCtx([makeEnemy('e1', 'undead', 200)]);

  // high_card: +10% per consecutive stack (baseDamage=4)
  const firstSlash = evaluateHand([makeFixedFace(2, 'ruby')], ctx).best;
  assert.equal(firstSlash.comboStreakApplied, 1);
  assert.equal(firstSlash.comboMult, 1);
  assert.equal(firstSlash.totalEffectiveDamage, 4);

  const secondSlash = evaluateHand([makeFixedFace(2, 'ruby')], {
    ...ctx,
    lastComboHandType: 'high_card',
    comboStreak: 1,
  }).best;
  assert.equal(secondSlash.comboStreakApplied, 2);
  assert.equal(secondSlash.comboMult, 1.1);

  const thirdSlash = evaluateHand([makeFixedFace(2, 'ruby')], {
    ...ctx,
    lastComboHandType: 'high_card',
    comboStreak: 2,
  }).best;
  assert.equal(thirdSlash.comboStreakApplied, 3);
  assert.equal(thirdSlash.comboMult, 1.2);
  assert.equal(thirdSlash.totalEffectiveDamage, 5); // round(4 * 1.2)

  // flush: +25% per consecutive stack (baseDamage=20)
  const rubyFlush = [1, 2, 4, 5, 6].map((r) => makeFixedFace(r as 1 | 2 | 4 | 5 | 6, 'ruby'));
  const flush2 = evaluateHand(rubyFlush, {
    ...ctx,
    lastComboHandType: 'flush',
    comboStreak: 1,
  }).best;
  assert.equal(flush2.comboStreakApplied, 2);
  assert.equal(flush2.comboMult, 1.25);
  assert.equal(flush2.totalEffectiveDamage, 25); // round(20 * 1.25)

  const flush3 = evaluateHand(rubyFlush, {
    ...ctx,
    lastComboHandType: 'flush',
    comboStreak: 2,
  }).best;
  assert.equal(flush3.comboStreakApplied, 3);
  assert.equal(flush3.comboMult, 1.5);

  // four_of_a_kind: +40% per consecutive stack
  const quads2 = evaluateHand(
    [makeFixedFace(6, 'ruby'), makeFixedFace(6, 'sapphire'), makeFixedFace(6, 'emerald'), makeFixedFace(6, 'topaz')],
    {
      ...ctx,
      lastComboHandType: 'four_of_a_kind',
      comboStreak: 1,
    },
  ).best;
  assert.equal(quads2.handType, 'four_of_a_kind');
  assert.equal(quads2.comboMult, 1.4);

  // Switching hand resets streak back to 1
  const switched = evaluateHand([makeFixedFace(3, 'ruby'), makeFixedFace(3, 'sapphire')], {
    ...ctx,
    lastComboHandType: 'flush',
    comboStreak: 3,
  }).best;
  assert.equal(switched.handType, 'one_pair');
  assert.equal(switched.comboStreakApplied, 1);
  assert.equal(switched.comboMult, 1);
});

test('all poker hands have zero inherent shield/heal and Full House deals 38 split 50% AOE + 50% random', () => {
  for (const def of Object.values(POKER_HANDS)) {
    assert.equal(def.shieldGain, 0);
    assert.equal(def.healGain, 0);
  }
  assert.equal(POKER_HANDS.full_house.baseDamage, 38);
  assert.equal(POKER_HANDS.full_house.isPiercing, false);
  assert.equal(POKER_HANDS.full_house.hitCount, 2);
  assert.equal(POKER_HANDS.full_house.isSplitAoeThenRandom, true);
});

test('shield-pip faces are colorless silver, grant 1:1 shield, and stay transparent to forming-dice element', () => {
  const ctx = makeBaseCtx([makeEnemy('e1', 'wood', 200)]);
  const heavyShield: DieFace = { ...createFaceInstance('heavy_shield', () => 0), ranks: [4] };
  const dualShield: DieFace = { ...createFaceInstance('dual_shield', () => 0), ranks: [3, 5] };

  assert.deepEqual(heavyShield.suits, []);
  assert.deepEqual(dualShield.suits, []);

  // Pair of 5s (mixed Ruby/Sapphire) + Silver Shield(1) + Silver Heavy Shield(4) = 5 shield, colorless
  const res = evaluateHand(
    [
      makeFixedFace(5, 'ruby'),
      makeFixedFace(5, 'sapphire'),
      makeSilverShieldFace(1),
      heavyShield,
    ],
    ctx,
  ).best;
  assert.equal(res.handType, 'one_pair');
  assert.equal(res.shieldGain, 5);
  assert.deepEqual(res.attackElements, []);

  // 4 Ruby Two Pair + 1 Silver Shield => triggers Fire element + 1 Shield!
  const twoPairWithShield = evaluateHand(
    [
      makeFixedFace(2, 'ruby'),
      makeFixedFace(2, 'ruby'),
      makeFixedFace(5, 'ruby'),
      makeFixedFace(5, 'ruby'),
      makeSilverShieldFace(1),
    ],
    ctx,
  ).best;
  assert.equal(twoPairWithShield.handType, 'two_pair');
  assert.equal(twoPairWithShield.naturalElement, 'fire');
  assert.deepEqual(twoPairWithShield.attackElements, ['fire']);
  assert.equal(twoPairWithShield.shieldGain, 1);

  // 1 Silver Shield + 2R + 3R + 4R + 5R Straight => Straight with Fire element + 1 Shield!
  const straightWithShield = evaluateHand(
    [
      makeSilverShieldFace(1),
      makeFixedFace(2, 'ruby'),
      makeFixedFace(3, 'ruby'),
      makeFixedFace(4, 'ruby'),
      makeFixedFace(5, 'ruby'),
    ],
    ctx,
  );
  assert.equal(straightWithShield.best.handType, 'straight');
  assert.equal(straightWithShield.best.naturalElement, 'fire');
  assert.equal(straightWithShield.best.shieldGain, 1);

  // 4 Ruby + 1 Silver Shield does NOT achieve Flush (Flush requires 5 colored same-suit dice)
  assert.equal(
    straightWithShield.alternatives.some((a) => a.handType === 'flush' || a.handType === 'straight_flush'),
    false,
  );

  // Pure silver shields only => colorless attack + shield gain
  const pureShields = evaluateHand([makeSilverShieldFace(1), makeSilverShieldFace(1)], ctx).best;
  assert.equal(pureShields.handType, 'one_pair');
  assert.deepEqual(pureShields.attackElements, []);
  assert.equal(pureShields.shieldGain, 2);

  // Forming pair (2 Red) + kicker (1 Sapphire) => Fire element because forming dice are all Ruby!
  const pairPlusColoredKicker = evaluateHand(
    [makeFixedFace(4, 'ruby'), makeFixedFace(4, 'ruby'), makeFixedFace(6, 'sapphire')],
    ctx,
  ).best;
  assert.equal(pairPlusColoredKicker.handType, 'one_pair');
  assert.deepEqual(pairPlusColoredKicker.attackElements, ['fire']);

  // Dual-rank shield uses higher rank (5)
  const dualRes = evaluateHand(
    [makeFixedFace(2, 'ruby'), makeFixedFace(3, 'sapphire'), dualShield],
    ctx,
  ).best;
  assert.equal(dualRes.shieldGain, 5);
});

test('computes consecutive same-element combo multiplier (+0.1/hit), handLevels, Charge x1.75, and new faces/relics', () => {
  const ctx = makeBaseCtx([makeEnemy('e1', 'undead', 200)]);

  // 1st Fire play: primes element combo at x1.0
  const fire1 = evaluateHand([makeFixedFace(3, 'ruby')], ctx).best;
  assert.equal(fire1.elemComboStreakApplied, 1);
  assert.equal(fire1.elemComboMult, 1);
  assert.equal(fire1.elemComboElement, 'fire');

  // 2nd consecutive Fire play (one_pair baseDamage=7): round(7 * 1.1) = 8
  const fire2 = evaluateHand([makeFixedFace(3, 'ruby'), makeFixedFace(3, 'ruby')], {
    ...ctx,
    lastComboElements: ['fire'],
    elemComboStreak: 1,
    lastComboHandType: 'high_card',
    comboStreak: 1,
  }).best;
  assert.equal(fire2.elemComboStreakApplied, 2);
  assert.equal(fire2.elemComboMult, 1.1);
  assert.equal(fire2.comboMult, 1);
  assert.equal(fire2.totalEffectiveDamage, 8);

  // 3rd consecutive Fire play matching Skill Combo too: round(7 * 1.15 * 1.2) = 10
  const fire3SameSkill = evaluateHand([makeFixedFace(3, 'ruby'), makeFixedFace(3, 'ruby')], {
    ...ctx,
    lastComboElements: ['fire'],
    elemComboStreak: 2,
    lastComboHandType: 'one_pair',
    comboStreak: 1,
  }).best;
  assert.equal(fire3SameSkill.comboMult, 1.15);
  assert.equal(fire3SameSkill.elemComboMult, 1.2);
  assert.equal(fire3SameSkill.elemComboStreakApplied, 3);
  assert.equal(fire3SameSkill.totalEffectiveDamage, Math.round(7 * 1.15 * 1.2));

  // handLevels Lv.3 high_card (4 + 2*2 = 8) + isCharged (x1.75) => 14
  const chargedLv3 = evaluateHand([makeFixedFace(2, 'ruby')], {
    ...ctx,
    handLevels: { high_card: 3 },
    isCharged: true,
  }).best;
  assert.equal(chargedLv3.totalEffectiveDamage, 14);

  // elemental_conduit raises streak step to +0.20 (+1.2 on 2nd Fire hit -> round(7 * 1.2) = 8)
  const conduitFire = evaluateHand([makeFixedFace(3, 'ruby'), makeFixedFace(3, 'ruby')], {
    ...ctx,
    lastComboElements: ['fire'],
    elemComboStreak: 1,
    equipment: [getEquipmentById('elemental_conduit')],
  }).best;
  assert.equal(conduitFire.elemComboMult, 1.2);

  // shield_thorns_face: colorless +3 shield + 35% of playerShield (10) -> +3 shield thorns dmg
  const thornFace = { ...createFaceInstance('shield_thorns_face', () => 0), ranks: [3] };
  assert.deepEqual(thornFace.suits, []);
  const thornEval = evaluateHand([thornFace], { ...ctx, playerShield: 10 }).best;
  assert.equal(thornEval.shieldGain, 3);
  assert.equal(thornEval.shieldThornsDamage, 3);
  assert.equal(thornEval.totalEffectiveDamage, 7);

  // echo_spark_face adds +6 bonus damage to one_pair
  const sparkFace = { ...createFaceInstance('echo_spark_face', () => 0), ranks: [3], suits: ['ruby'] as ('ruby')[] };
  const sparkEval = evaluateHand([makeFixedFace(3, 'ruby'), sparkFace], ctx).best;
  assert.equal(sparkEval.handType, 'one_pair');
  assert.equal(sparkEval.totalEffectiveDamage, 13); // 7 + 6

  // Switching to Water resets element streak back to 1
  const waterSwitch = evaluateHand([makeFixedFace(3, 'sapphire')], {
    ...ctx,
    lastComboElements: ['fire'],
    elemComboStreak: 3,
  }).best;
  assert.equal(waterSwitch.elemComboStreakApplied, 1);
  assert.equal(waterSwitch.elemComboMult, 1);
  assert.equal(waterSwitch.elemComboElement, 'water');

  // Mixed non-elemental play resets element streak to 0
  const nonElem = evaluateHand([makeFixedFace(3, 'ruby'), makeFixedFace(3, 'sapphire')], {
    ...ctx,
    lastComboElements: ['fire'],
    elemComboStreak: 3,
  }).best;
  assert.equal(nonElem.elemComboStreakApplied, 0);
  assert.equal(nonElem.elemComboMult, 1);
});

test('applies enemy damageReductionTurns (-35%) and Elite/Boss stage modifiers accurately', () => {
  const drEnemy = makeEnemy('dr1', 'undead', 100, 0, 0, 1);
  const resDr = evaluateHand([makeFixedFace(4, 'ruby'), makeFixedFace(4, 'sapphire')], makeBaseCtx([drEnemy])).best;
  // Base one_pair (7) * 0.65 = 4.55 -> 5
  assert.equal(resDr.targetPreviews[0].effectiveDamage, 5);

  const normalEnemy = makeEnemy('n1', 'undead', 100);
  const bluntRes = evaluateHand([makeFixedFace(4, 'ruby')], {
    ...makeBaseCtx([normalEnemy]),
    stageModifier: getStageModifier('elite_blunt_blade'),
  }).best;
  assert.equal(bluntRes.totalEffectiveDamage, 2); // 4 - 2

  const abyssRes = evaluateHand([makeFixedFace(4, 'ruby')], {
    ...makeBaseCtx([normalEnemy]),
    stageModifier: getStageModifier('boss_abyssal_pressure'),
  }).best;
  assert.equal(abyssRes.totalEffectiveDamage, 1); // max(1, 4 - 4)

  const shatterRes = evaluateHand(
    [makeSilverShieldFace(1), makeSilverShieldFace(1), makeSilverShieldFace(1)],
    {
      ...makeBaseCtx([normalEnemy]),
      stageModifier: getStageModifier('boss_shatter_aura'),
    },
  ).best;
  assert.equal(shatterRes.shieldGain, 1); // floor(3 * 0.5)

  const tollRes = evaluateHand([makeFixedFace(4, 'ruby')], {
    ...makeBaseCtx([normalEnemy]),
    stageModifier: getStageModifier('boss_blood_toll'),
  }).best;
  assert.equal(tollRes.selfDamage, 3);

  const dullRes = evaluateHand([makeFixedFace(4, 'ruby'), makeFixedFace(4, 'sapphire')], {
    ...makeBaseCtx([normalEnemy]),
    stageModifier: getStageModifier('elite_dull_color'),
  }).best;
  assert.equal(dullRes.totalEffectiveDamage, 6); // round(7 * 0.8)
});



