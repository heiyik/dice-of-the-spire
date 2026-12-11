import assert from 'node:assert/strict';
import test from 'node:test';
import { createStartingDice } from '../constants';
import type { SuitColor } from '../types';
import {
  FACE_NORMALS,
  FRONT_FACING_QUATERNIONS,
  TOP_UP_QUATERNIONS,
  dist3,
  intersectRayDie,
  quatRotateVec3,
} from '../../webgl/math3d';

test('starting dice match Warrior, Wizard, and Rogue class matrices', () => {
  // 1. Warrior: rank 3 is silver shield, rank 1 is colored, 10/10/10 R/B/G
  const warA = createStartingDice('warrior', () => 0.1);
  const warB = createStartingDice('warrior', () => 0.9);
  assert.equal(warA.length, 6);
  let warShields = 0;
  const warSuits: Record<SuitColor, number> = { ruby: 0, sapphire: 0, emerald: 0, topaz: 0 };
  for (const die of warA) {
    assert.equal(die.faces.length, 6);
    assert.deepEqual(
      die.faces.map((f) => f.ranks[0]).sort((a, b) => a - b),
      [1, 2, 3, 4, 5, 6],
    );
    for (const face of die.faces) {
      assert.equal(face.isStarter, true);
      if (face.ranks[0] === 3) {
        assert.equal(face.isShieldPips, true);
        assert.equal(face.suitKind, 'none');
        assert.deepEqual(face.suits, []);
        warShields += 1;
      } else {
        assert.ok(!face.isShieldPips);
        assert.equal(face.suits.length, 1);
        warSuits[face.suits[0]] += 1;
      }
    }
  }
  assert.equal(warShields, 6);
  assert.deepEqual(warSuits, { ruby: 10, sapphire: 10, emerald: 10, topaz: 0 });
  assert.notEqual(
    warA.flatMap((d) => d.faces.map((f) => f.suits[0] ?? 'silver')).join(','),
    warB.flatMap((d) => d.faces.map((f) => f.suits[0] ?? 'silver')).join(','),
  );

  // 2. Wizard: rank 1 silver shield, 15 ruby + 15 sapphire (0 emerald, 0 topaz)
  const wiz = createStartingDice('wizard', () => 0.35);
  let wizShields = 0;
  const wizSuits: Record<SuitColor, number> = { ruby: 0, sapphire: 0, emerald: 0, topaz: 0 };
  for (const die of wiz) {
    assert.deepEqual(
      die.faces.map((f) => f.ranks[0]).sort((a, b) => a - b),
      [1, 2, 3, 4, 5, 6],
    );
    for (const face of die.faces) {
      if (face.ranks[0] === 1) {
        assert.equal(face.isShieldPips, true);
        wizShields += 1;
      } else {
        assert.ok(!face.isShieldPips);
        wizSuits[face.suits[0]] += 1;
      }
    }
  }
  assert.equal(wizShields, 6);
  assert.deepEqual(wizSuits, { ruby: 15, sapphire: 15, emerald: 0, topaz: 0 });

  // 3. Rogue: 3->2 & 5->4 ([1 shield, 2, 2, 4, 4, 6]), 10/10/10 R/B/G
  const rogue = createStartingDice('rogue', () => 0.55);
  let rogueShields = 0;
  const rogueSuits: Record<SuitColor, number> = { ruby: 0, sapphire: 0, emerald: 0, topaz: 0 };
  for (const die of rogue) {
    assert.deepEqual(
      die.faces.map((f) => f.ranks[0]).sort((a, b) => a - b),
      [1, 2, 2, 4, 4, 6],
    );
    for (const face of die.faces) {
      if (face.ranks[0] === 1) {
        assert.equal(face.isShieldPips, true);
        rogueShields += 1;
      } else {
        assert.ok(!face.isShieldPips);
        rogueSuits[face.suits[0]] += 1;
      }
    }
  }
  assert.equal(rogueShields, 6);
  assert.deepEqual(rogueSuits, { ruby: 10, sapphire: 10, emerald: 10, topaz: 0 });
});

test('WebGL quaternions orient every face to +Y/+Z and ray-die intersection identifies all 6 faces', () => {
  const up: [number, number, number] = [0, 1, 0];
  const front: [number, number, number] = [0, 0, 1];

  for (let f = 0; f < 6; f += 1) {
    const rotTop = quatRotateVec3(TOP_UP_QUATERNIONS[f], FACE_NORMALS[f]);
    assert.ok(dist3(rotTop, up) < 1e-5, `TOP_UP failed for face ${f}: ${rotTop}`);

    const rotFront = quatRotateVec3(FRONT_FACING_QUATERNIONS[f], FACE_NORMALS[f]);
    assert.ok(dist3(rotFront, front) < 1e-5, `FRONT_FACING failed for face ${f}: ${rotFront}`);

    const hit = intersectRayDie([0, 0, 5], [0, 0, -1], [0, 0, 0], FRONT_FACING_QUATERNIONS[f], 0.56);
    assert.ok(hit !== null, `Ray missed face ${f}`);
    assert.equal(hit.faceIndex, f, `Expected faceIndex ${f}, got ${hit.faceIndex}`);
  }
});
