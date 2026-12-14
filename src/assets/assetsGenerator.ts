/**
 * Centralized HD-2D Procedural Asset Generator & Cache Facade.
 *
 * Extension Guide:
 * - Adjust Global Theme / Act / Element / Rarity Colors: edit `HD2D_THEME` in `./palette.ts`.
 * - Add / Modify Enemy Pixel Art: register a new `templateId` entry in `ENEMY_SPRITE_REGISTRY` (`./enemySprites.ts`).
 * - Add / Modify Hero Class Sprites: update `HERO_SPRITE_BUILDERS` (`./heroSprites.ts`).
 * - Add / Modify Equipment, Consumable, Intent or Status Badges: edit `ITEM_ICON_REGISTRY` / `STATUS_ICON_REGISTRY` (`./iconSprites.ts`).
 * - Add / Modify 3D Die Face Pixel Art & Icons: edit `drawFunctionalIcon` / `SUIT_HEX` in `../webgl/faceTexture.ts`.
 */
export * from './palette';
export * from './pixelEngine';
export * from './heroSprites';
export * from './enemySprites';
export * from './iconSprites';
export * from './backgroundRenderer';

import { HERO_CLASS_LIST } from '../engine/constants';
import { CONSUMABLE_CATALOG } from '../engine/catalog/consumables';
import { ENEMY_ARCHETYPES } from '../engine/catalog/enemies';
import { EQUIPMENT_CATALOG } from '../engine/catalog/equipment';
import { getEnemySpriteDataUrls } from './enemySprites';
import { getHeroSpriteDataUrls } from './heroSprites';
import { getPixelItemIconUrl, getPixelStatusIconUrl, STATUS_ICON_REGISTRY } from './iconSprites';

export function preloadCoreAssets(): void {
  if (typeof document === 'undefined') return;
  for (const cls of HERO_CLASS_LIST) {
    getHeroSpriteDataUrls(cls.id, 'avatar');
  }
  for (const arch of Object.values(ENEMY_ARCHETYPES)) {
    getEnemySpriteDataUrls(arch.templateId, arch.artworkId, arch.element);
  }
  for (const eq of Object.values(EQUIPMENT_CATALOG)) {
    getPixelItemIconUrl(eq.id);
  }
  for (const con of Object.values(CONSUMABLE_CATALOG)) {
    getPixelItemIconUrl(con.id);
  }
  for (const statusId of Object.keys(STATUS_ICON_REGISTRY)) {
    getPixelStatusIconUrl(statusId);
  }
}
