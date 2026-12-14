                                                       
import {
  renderPixelIntentIconHtml,
  renderPixelItemIconHtml,
  renderRestPixelDioramaHtml,
  renderShopPixelDioramaHtml,
} from '../assets/iconSprites.js';

export function renderItemIconSvg(itemId        , className = 'item-icon-svg')         {
  return renderPixelItemIconHtml(itemId, className);
}

export function renderIntentIconSvg(type                             )         {
  return renderPixelIntentIconHtml(type);
}

export function renderShopSceneSvg()         {
  return renderShopPixelDioramaHtml();
}

export function renderRestHearthSvg()         {
  return renderRestPixelDioramaHtml();
}
