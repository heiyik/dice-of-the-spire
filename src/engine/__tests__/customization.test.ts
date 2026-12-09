import assert from 'node:assert/strict';
import test from 'node:test';
import { createFaceInstance } from '../catalog/faces';
import { createStartingDice } from '../constants';
import {
  commitCustomization,
  createCustomizeDraft,
  installFromTray,
  resetCustomizeDraft,
  swapFunctionalFaces,
} from '../customization';

test('blocks moving or swapping starter faces across slots or dice', () => {
  const dice = createStartingDice();
  const funcFace = createFaceInstance('sharp_edge', () => 0);
  let draft = createCustomizeDraft(dice, [funcFace]);

  draft = installFromTray(draft, funcFace.id, 0, 0);
  assert.equal(draft.tray.length, 0);

  const rejected = swapFunctionalFaces(draft, 0, 0, 1, 2);
  assert.equal(rejected.lastErrorKey, 'custom.error.starter_locked');
  assert.equal(rejected.dice[0].faces[0].id, funcFace.id);
  assert.equal(rejected.dice[1].faces[2].isStarter, true);
});

test('allows swapping two functional faces across different dice', () => {
  const dice = createStartingDice();
  const faceA = createFaceInstance('sharp_edge', () => 0);
  const faceB = createFaceInstance('bulwark', () => 0);

  let draft = createCustomizeDraft(dice, [faceA, faceB]);
  draft = installFromTray(draft, faceA.id, 0, 1);
  draft = installFromTray(draft, faceB.id, 3, 4);

  draft = swapFunctionalFaces(draft, 0, 1, 3, 4);
  assert.equal(draft.lastErrorKey, null);
  assert.equal(draft.dice[0].faces[1].id, faceB.id);
  assert.equal(draft.dice[3].faces[4].id, faceA.id);
});

test('returns overwritten functional face to tray, resets cleanly, and deletes unmounted tray faces on commit', () => {
  const dice = createStartingDice();
  const faceA = createFaceInstance('sharp_edge', () => 0);
  const faceB = createFaceInstance('bulwark', () => 0);
  const faceC = createFaceInstance('aoe_blast', () => 0);

  let draft = createCustomizeDraft(dice, [faceA, faceB]);
  draft = installFromTray(draft, faceA.id, 0, 0);
  draft = installFromTray(draft, faceB.id, 0, 0);

  assert.equal(draft.dice[0].faces[0].id, faceB.id);
  assert.ok(draft.tray.some((f) => f.id === faceA.id));

  const restored = resetCustomizeDraft(draft);
  assert.equal(restored.dice[0].faces[0].isStarter, true);
  assert.equal(restored.tray.length, 2);

  const draft2 = createCustomizeDraft(dice, [faceC]);
  const committed = commitCustomization(draft2);
  assert.equal(committed.discardedCount, 1);
  assert.equal(committed.installedCount, 0);
  assert.equal(committed.dice[0].faces[0].isStarter, true);
});
