import assert from 'node:assert/strict';
import test from 'node:test';
import { getEquipmentById } from '../catalog/equipment';
import { createFaceInstance } from '../catalog/faces';
import { createStarterFace } from '../constants';
import { evaluateHand, type EvalContext } from '../pokerEvaluator';
import type { DieFace, EnemyElement, EnemyState } from '../types';

function makeEnemy(id: string, element: EnemyElement, hp = 50, shield = 0, vuln = 0): EnemyState {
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

function makeFixedFace(rank: 1 | 2 | 3 | 4 | 5 | 6, suit: 'ruby' | 'sapphire' | 'emerald' | 'topaz'): DieFace {
  return createStarterFace(0, rank - 1, suit);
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
  assert.equal(straightRes.best.handType, 'straight');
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
    [wildSuit, makeFixedFace(2, 'ruby'), makeFixedFace(1, 'emerald'), makeFixedFace(4, 'topaz'), makeFixedFace(6, 'sapphire')],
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
  assert.equal(res.baseAoePenalty, 6); // round(22 * 0.25)
  assert.equal(res.preElementDamage, 16);
  assert.equal(res.totalEffectiveDamage, 32);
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
  assert.equal(fireVsWood.targetPreviews[0].effectiveDamage, 19); // round(15 * 1.25)

  const fireVsUndead = evaluateHand(allRubyFlush, makeBaseCtx([undeadEnemy])).best;
  assert.equal(fireVsUndead.targetPreviews[0].isCountered, false);
  assert.equal(fireVsUndead.targetPreviews[0].effectiveDamage, 15);

  const allTopazStraightFlush = [1, 2, 3, 4, 5].map((r) => makeFixedFace(r as 1 | 2 | 3 | 4 | 5, 'topaz'));
  const lightVsUndead = evaluateHand(allTopazStraightFlush, makeBaseCtx([undeadEnemy])).best;
  assert.equal(lightVsUndead.targetPreviews[0].isCountered, true);
  assert.equal(lightVsUndead.targetPreviews[0].effectiveDamage, 43); // round(34 * 1.25)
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

  // high_card: +10% per consecutive stack (baseDamage=6)
  const firstSlash = evaluateHand([makeFixedFace(1, 'ruby')], ctx).best;
  assert.equal(firstSlash.comboStreakApplied, 1);
  assert.equal(firstSlash.comboMult, 1);
  assert.equal(firstSlash.totalEffectiveDamage, 6);

  const secondSlash = evaluateHand([makeFixedFace(1, 'ruby')], {
    ...ctx,
    lastComboHandType: 'high_card',
    comboStreak: 1,
  }).best;
  assert.equal(secondSlash.comboStreakApplied, 2);
  assert.equal(secondSlash.comboMult, 1.1);

  const thirdSlash = evaluateHand([makeFixedFace(1, 'ruby')], {
    ...ctx,
    lastComboHandType: 'high_card',
    comboStreak: 2,
  }).best;
  assert.equal(thirdSlash.comboStreakApplied, 3);
  assert.equal(thirdSlash.comboMult, 1.2);

  // flush: +25% per consecutive stack
  const rubyFlush = [1, 2, 4, 5, 6].map((r) => makeFixedFace(r as 1 | 2 | 4 | 5 | 6, 'ruby'));
  const flush2 = evaluateHand(rubyFlush, {
    ...ctx,
    lastComboHandType: 'flush',
    comboStreak: 1,
  }).best;
  assert.equal(flush2.comboStreakApplied, 2);
  assert.equal(flush2.comboMult, 1.25);
  assert.equal(flush2.totalEffectiveDamage, 19); // round(15 * 1.25)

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


