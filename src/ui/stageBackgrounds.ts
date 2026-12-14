import type { GamePhase } from '../engine/types';
import { AmbientBgController, getCachedBackdropCanvas } from '../assets/backgroundRenderer';

export { AmbientBgController, getCachedBackdropCanvas };

export function renderStageBackgroundSvg(act: 1 | 2 | 3, phase: GamePhase, isBoss: boolean): string {
  const canvas = getCachedBackdropCanvas(act, phase, isBoss);
  if (canvas) {
    const url = canvas.toDataURL('image/png');
    return `<img class="stage-bg-svg" src="${url}" alt="" aria-hidden="true" />`;
  }
  return '';
}
