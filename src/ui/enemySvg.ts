import type { EnemyElement } from '../engine/types';
import { renderEnemyPixelSpriteHtml } from '../assets/enemySprites';

export function renderEnemySvg(
  artworkId: string,
  element: EnemyElement,
  templateId?: string,
  isBoss = false,
): string {
  return renderEnemyPixelSpriteHtml(templateId ?? artworkId, artworkId, element, isBoss);
}
