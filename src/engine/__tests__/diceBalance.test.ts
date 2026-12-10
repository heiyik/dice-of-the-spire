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

test('6 starting dice have 6 colorless silver rank-1 shield faces and 10/10/10 R/B/G colored faces (0 topaz)', () => {
  const diceA = createStartingDice(() => 0.1);
  const diceB = createStartingDice(() => 0.9);
  assert.equal(diceA.length, 6);

  let shieldCount = 0;
  const globalSuitCounts: Record<SuitColor, number> = {
    ruby: 0,
    sapphire: 0,
    emerald: 0,
    topaz: 0,
  };

  for (const die of diceA) {
    assert.equal(die.faces.length, 6);
    const ranks = die.faces.map((f) => f.ranks[0]).sort((a, b) => a - b);
    assert.deepEqual(ranks, [1, 2, 3, 4, 5, 6]);

    for (const face of die.faces) {
      assert.equal(face.isStarter, true);
      if (face.ranks[0] === 1) {
        assert.equal(face.isShieldPips, true);
        assert.equal(face.suitKind, 'none');
        assert.deepEqual(face.suits, []);
        shieldCount += 1;
      } else {
        assert.ok(!face.isShieldPips);
        assert.equal(face.suitKind, 'single');
        assert.equal(face.suits.length, 1);
        globalSuitCounts[face.suits[0]] += 1;
      }
    }
  }

  assert.equal(shieldCount, 6);
  assert.deepEqual(globalSuitCounts, {
    ruby: 10,
    sapphire: 10,
    emerald: 10,
    topaz: 0,
  });

  const suitsA = diceA.flatMap((d) => d.faces.map((f) => f.suits[0] ?? 'silver')).join(',');
  const suitsB = diceB.flatMap((d) => d.faces.map((f) => f.suits[0] ?? 'silver')).join(',');
  assert.notEqual(suitsA, suitsB);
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
