import type { EnemyIntentType } from '../engine/types';
import {
  renderPixelIntentIconHtml,
  renderPixelItemIconHtml,
  renderRestPixelDioramaHtml,
  renderShopPixelDioramaHtml,
} from '../assets/iconSprites';

export function renderItemIconSvg(itemId: string, className = 'item-icon-svg'): string {
  return renderPixelItemIconHtml(itemId, className);
}

export function renderIntentIconSvg(type: EnemyIntentType | 'stunned'): string {
  return renderPixelIntentIconHtml(type);
}

export function renderShopSceneSvg(): string {
  return renderShopPixelDioramaHtml();
}

export function renderRestHearthSvg(): string {
  return renderRestPixelDioramaHtml();
}
