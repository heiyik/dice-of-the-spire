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

test('6 starting dice have 36 starter faces split 2 ruby / 2 sapphire / 2 emerald / 0 topaz per die with rank-1 shield pips', () => {
  const diceA = createStartingDice(() => 0.1);
  const diceB = createStartingDice(() => 0.9);
  assert.equal(diceA.length, 6);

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

    const localSuits: Record<SuitColor, number> = { ruby: 0, sapphire: 0, emerald: 0, topaz: 0 };
    for (const face of die.faces) {
      assert.equal(face.isStarter, true);
      assert.equal(face.suits.length, 1);
      localSuits[face.suits[0]] += 1;
      globalSuitCounts[face.suits[0]] += 1;
      if (face.ranks[0] === 1) {
        assert.equal(face.isShieldPips, true);
      } else {
        assert.ok(!face.isShieldPips);
      }
    }
    assert.deepEqual(localSuits, { ruby: 2, sapphire: 2, emerald: 2, topaz: 0 });
  }

  assert.deepEqual(globalSuitCounts, {
    ruby: 12,
    sapphire: 12,
    emerald: 12,
    topaz: 0,
  });

  const suitsA = diceA.flatMap((d) => d.faces.map((f) => f.suits[0])).join(',');
  const suitsB = diceB.flatMap((d) => d.faces.map((f) => f.suits[0])).join(',');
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
