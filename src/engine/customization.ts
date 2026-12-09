import type { CustomizeDraft, Die, DieFace } from './types';

function cloneFace(face: DieFace): DieFace {
  return {
    ...face,
    ranks: [...face.ranks],
    suits: [...face.suits],
    drawback: face.drawback ? { ...face.drawback } : undefined,
  };
}

export function cloneDice(dice: Die[]): Die[] {
  return dice.map((d) => ({
    ...d,
    faces: d.faces.map(cloneFace) as Die['faces'],
  }));
}

export function createCustomizeDraft(dice: Die[], newFaces: DieFace[]): CustomizeDraft {
  const snapshot = cloneDice(dice);
  const working = cloneDice(dice);
  const clonedNew = newFaces.map(cloneFace);

  return {
    entrySnapshot: snapshot,
    entryTray: clonedNew.map(cloneFace),
    dice: working,
    tray: clonedNew,
    selectedDieIndex: 0,
    selectedFaceIndex: 0,
    selectedTrayFaceId: clonedNew[0]?.id ?? null,
    swapSource: null,
    lastErrorKey: null,
  };
}

/**
 * Installs a functional face from the staging tray onto dice[dieIndex].faces[faceIndex].
 * - If the target slot holds a starter face: the starter face is overwritten (permanently lost on commit).
 * - If the target slot holds an existing functional face: the old functional face returns to the tray so it can be moved elsewhere.
 */
export function installFromTray(
  draft: CustomizeDraft,
  trayFaceId: string,
  dieIndex: number,
  faceIndex: number,
): CustomizeDraft {
  const trayIdx = draft.tray.findIndex((f) => f.id === trayFaceId);
  if (trayIdx < 0) {
    return draft;
  }
  const targetDie = draft.dice[dieIndex];
  if (!targetDie || faceIndex < 0 || faceIndex > 5) {
    return draft;
  }

  const nextDice = cloneDice(draft.dice);
  const nextTray = draft.tray.map(cloneFace);
  const [incoming] = nextTray.splice(trayIdx, 1);
  const previous = nextDice[dieIndex].faces[faceIndex];

  if (!previous.isStarter) {
    nextTray.push(cloneFace(previous));
  }
  nextDice[dieIndex].faces[faceIndex] = incoming;

  return {
    ...draft,
    dice: nextDice,
    tray: nextTray,
    selectedDieIndex: dieIndex,
    selectedFaceIndex: faceIndex,
    selectedTrayFaceId: nextTray[0]?.id ?? null,
    swapSource: null,
    lastErrorKey: null,
  };
}

/**
 * Swaps two functional faces across any dice (or within the same die).
 * Strictly rejects if EITHER face is a starter face (isStarter === true).
 */
export function swapFunctionalFaces(
  draft: CustomizeDraft,
  dieA: number,
  faceA: number,
  dieB: number,
  faceB: number,
): CustomizeDraft {
  if (dieA === dieB && faceA === faceB) {
    return { ...draft, swapSource: null, lastErrorKey: null };
  }
  const slotA = draft.dice[dieA]?.faces[faceA];
  const slotB = draft.dice[dieB]?.faces[faceB];
  if (!slotA || !slotB) return draft;

  if (slotA.isStarter || slotB.isStarter) {
    return {
      ...draft,
      swapSource: null,
      lastErrorKey: 'custom.error.starter_locked',
    };
  }

  const nextDice = cloneDice(draft.dice);
  nextDice[dieA].faces[faceA] = cloneFace(slotB);
  nextDice[dieB].faces[faceB] = cloneFace(slotA);

  return {
    ...draft,
    dice: nextDice,
    selectedDieIndex: dieB,
    selectedFaceIndex: faceB,
    swapSource: null,
    lastErrorKey: null,
  };
}

export function resetCustomizeDraft(draft: CustomizeDraft): CustomizeDraft {
  const restoredTray = draft.entryTray.map(cloneFace);
  return {
    ...draft,
    dice: cloneDice(draft.entrySnapshot),
    tray: restoredTray,
    selectedTrayFaceId: restoredTray[0]?.id ?? null,
    swapSource: null,
    lastErrorKey: null,
  };
}

export function commitCustomization(draft: CustomizeDraft): {
  dice: Die[];
  discardedCount: number;
  installedCount: number;
} {
  // Count how many functional faces changed or were installed from tray
  const installedCount = Math.max(0, draft.entryTray.length - draft.tray.length);
  return {
    dice: cloneDice(draft.dice),
    discardedCount: draft.tray.length,
    installedCount,
  };
}
