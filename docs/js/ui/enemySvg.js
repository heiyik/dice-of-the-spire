                                                    
import { renderEnemyPixelSpriteHtml } from '../assets/enemySprites.js';

export function renderEnemySvg(
  artworkId        ,
  element              ,
  templateId         ,
  isBoss = false,
)         {
  return renderEnemyPixelSpriteHtml(templateId ?? artworkId, artworkId, element, isBoss);
}
