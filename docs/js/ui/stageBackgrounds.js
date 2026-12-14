                                                 
import { AmbientBgController, getCachedBackdropCanvas } from '../assets/backgroundRenderer.js';

export { AmbientBgController, getCachedBackdropCanvas };

export function renderStageBackgroundSvg(act           , phase           , isBoss         )         {
  const canvas = getCachedBackdropCanvas(act, phase, isBoss);
  if (canvas) {
    const url = canvas.toDataURL('image/png');
    return `<img class="stage-bg-svg" src="${url}" alt="" aria-hidden="true" />`;
  }
  return '';
}
