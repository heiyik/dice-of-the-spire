                                                   
import { escapeHtml } from '../ui/i18n.js';
import { HD2D_THEME } from './palette.js';
import { PixelBuffer, getCachedPixelDataUrl } from './pixelEngine.js';

                   

function drawWarriorFull(b             , f       ) {
  const bob = f === 1 ? -1 : 0;
  // Crimson plume
  b.ellipse(16, 4 + bob, 4, 2.6, '#b91c1c');
  b.rect(13, 3 + bob, 5, 2, '#ef4444');
  b.px(14, 2 + bob, '#fca5a5');
  b.px(11, 5 + bob, '#991b1b');

  // Plated Greathelm
  b.rect(11, 6 + bob, 10, 9, '#94a3b8');
  b.rect(12, 7 + bob, 7, 3, '#e2e8f0');
  b.rect(18, 7 + bob, 3, 7, '#64748b');
  b.rect(13, 10 + bob, 7, 2, '#1e293b');
  b.px(14, 11 + bob, '#fde047');
  b.px(18, 11 + bob, '#fde047');
  b.line(16, 6 + bob, 16, 14 + bob, '#f8fafc');
  b.rect(12, 13 + bob, 8, 2, '#cbd5e1');

  // Gold-trimmed Pauldrons & Breastplate
  b.ellipse(10, 17 + bob, 3.6, 2.5, '#cbd5e1');
  b.ellipse(22, 17 + bob, 3.6, 2.5, '#94a3b8');
  b.rect(9, 15 + bob, 4, 1, '#f3cb65');
  b.rect(19, 15 + bob, 4, 1, '#c7933b');
  b.rect(11, 15 + bob, 10, 8, '#64748b');
  b.rect(13, 16 + bob, 6, 7, '#b91c1c');
  b.rect(14, 17 + bob, 2, 5, '#dc2626');
  b.rect(11, 21 + bob, 10, 2, '#78350f');
  b.rect(15, 21 + bob, 2, 2, '#facc15');

  // Greaves & Armored Boots
  b.rect(11, 23, 4, 6, '#475569');
  b.rect(17, 23, 4, 6, '#475569');
  b.rect(12, 24, 1, 4, '#cbd5e1');
  b.rect(18, 24, 1, 4, '#94a3b8');
  b.rect(10, 28, 5, 2, '#1e293b');
  b.rect(17, 28, 5, 2, '#1e293b');

  // Broadsword (Left hand raised)
  const sy = f === 1 ? -2 : 0;
  b.rect(5, 7 + sy, 2, 12, '#cbd5e1');
  b.rect(5, 7 + sy, 1, 10, '#ffffff');
  b.px(6, 6 + sy, '#ffffff');
  b.rect(3, 18 + sy, 6, 2, '#f3cb65');
  b.rect(5, 20 + sy, 2, 3, '#78350f');
  b.rect(4, 22 + sy, 3, 2, '#c7933b');

  // Iconic Steel Heater Shield (Right arm)
  const shy = f === 1 ? -1 : 0;
  b.rect(20, 14 + shy, 9, 8, '#cbd5e1');
  b.tri(20, 22 + shy, 28, 22 + shy, 24, 27 + shy, '#94a3b8');
  b.rect(21, 15 + shy, 7, 6, '#e2e8f0');
  b.rect(25, 15 + shy, 3, 7, '#94a3b8');
  b.line(24, 15 + shy, 24, 25 + shy, '#f8fafc');
  b.rect(21, 15 + shy, 1, 1, '#fde047');
  b.rect(27, 15 + shy, 1, 1, '#fde047');
  b.px(24, 19 + shy, '#2563eb');

  b.autoOutline(HD2D_THEME.outline);
}

function drawWizardFull(b             , f       ) {
  const bob = f === 1 ? -1 : 0;
  // Crooked Arcane Hat
  b.tri(16, 2 + bob, 9, 10 + bob, 23, 10 + bob, '#1e40af');
  b.rect(15, 2 + bob, 3, 2, '#3b82f6');
  b.px(19, 3 + bob, '#1e3a8a');
  b.ellipse(16, 11 + bob, 9, 2, '#1d4ed8');
  b.rect(10, 9 + bob, 12, 2, '#f3cb65');
  b.px(16, 9 + bob, '#fef08a');

  // Shadowed Face & Glowing Eyes
  b.rect(12, 11 + bob, 8, 5, '#0f172a');
  b.px(14, 13 + bob, '#67e8f9');
  b.px(18, 13 + bob, '#67e8f9');
  b.px(14, 12 + bob, '#bae6fd');

  // Flowing Dual-Element Crimson + Sapphire Robe
  b.tri(16, 16 + bob, 8, 29, 24, 29, '#1e3a8a');
  b.rect(12, 16 + bob, 4, 12, '#b91c1c');
  b.rect(16, 16 + bob, 5, 12, '#2563eb');
  b.rect(15, 16 + bob, 2, 13, '#f3cb65');
  b.rect(11, 27, 10, 2, '#c7933b');
  b.rect(9, 24, 3, 4, '#991b1b');
  b.rect(20, 24, 3, 4, '#1d4ed8');

  // Arcane Staff on Left
  const stY = f === 1 ? -1 : 0;
  b.line(6, 9 + stY, 7, 29, '#78350f');
  b.line(6, 9 + stY, 6, 28, '#a16207');
  b.disc(6, 7 + stY, 3, '#38bdf8');
  b.px(5, 6 + stY, '#ffffff');
  b.px(7, 8 + stY, '#0284c7');

  // Floating Fire & Water Orbs (Dual Element signature)
  const fireY = f === 1 ? 8 : 10;
  const waterY = f === 1 ? 16 : 14;
  b.disc(26, fireY, 2.2, '#ef4444');
  b.px(25, fireY - 1, '#fef08a');
  b.disc(25, waterY, 2.0, '#38bdf8');
  b.px(24, waterY - 1, '#e0f2fe');

  b.autoOutline(HD2D_THEME.outline);
}

function drawRogueFull(b             , f       ) {
  const crouch = f === 1 ? 1 : 0;
  // Emerald Hood & Scarf
  b.ellipse(16, 8 + crouch, 6, 5, '#15803d');
  b.tri(16, 2 + crouch, 11, 7 + crouch, 21, 7 + crouch, '#16a34a');
  b.px(19, 3 + crouch, '#22c55e');
  b.rect(12, 8 + crouch, 8, 5, '#0f172a');
  b.px(14, 10 + crouch, '#fde047');
  b.px(18, 10 + crouch, '#4ade80');
  b.rect(11, 13 + crouch, 10, 3, '#b91c1c');
  b.rect(19, 14 + crouch, 4, 5, '#991b1b');

  // Leather Brigandine & Dice Pouch
  b.rect(11, 16 + crouch, 10, 7, '#452b18');
  b.rect(13, 16 + crouch, 6, 6, '#166534');
  b.line(12, 16 + crouch, 19, 22 + crouch, '#a16207');
  b.rect(11, 21 + crouch, 10, 2, '#78350f');
  b.rect(18, 21 + crouch, 3, 3, '#d97706');
  b.px(19, 22 + crouch, '#fef3c7');

  // Agile Boots
  b.rect(10, 23, 4, 6, '#292524');
  b.rect(18, 23, 4, 6, '#292524');
  b.rect(9, 28, 5, 2, '#1c1917');
  b.rect(18, 28, 5, 2, '#1c1917');

  // Twin Curved Daggers
  const gl = f === 1 ? '#ffffff' : '#cbd5e1';
  b.line(8, 17 + crouch, 3, 12 + crouch, '#e2e8f0');
  b.line(7, 18 + crouch, 3, 13 + crouch, gl);
  b.rect(7, 17 + crouch, 3, 2, '#f3cb65');

  b.line(23, 19 + crouch, 29, 14 + crouch, '#e2e8f0');
  b.line(24, 20 + crouch, 29, 15 + crouch, gl);
  b.rect(21, 19 + crouch, 3, 2, '#f3cb65');

  b.autoOutline(HD2D_THEME.outline);
}

function drawHeroAvatar(b             , heroClass             , f       ) {
  const bob = f === 1 ? -1 : 0;
  if (heroClass === 'warrior') {
    b.rect(2, 1, 16, 18, '#291a12');
    b.ellipse(10, 4 + bob, 4, 2.4, '#dc2626');
    b.px(8, 3 + bob, '#fca5a5');
    b.rect(5, 6 + bob, 10, 9, '#94a3b8');
    b.rect(6, 7 + bob, 6, 3, '#e2e8f0');
    b.rect(6, 10 + bob, 8, 2, '#1e293b');
    b.px(7, 11 + bob, '#fde047');
    b.px(12, 11 + bob, '#fde047');
    b.rect(4, 15, 12, 4, '#b91c1c');
    b.rect(4, 14, 4, 2, '#f3cb65');
    b.rect(12, 14, 4, 2, '#c7933b');
  } else if (heroClass === 'wizard') {
    b.rect(2, 1, 16, 18, '#131636');
    b.tri(10, 2 + bob, 4, 10 + bob, 16, 10 + bob, '#1e40af');
    b.rect(4, 9 + bob, 12, 2, '#f3cb65');
    b.rect(6, 11 + bob, 8, 5, '#0f172a');
    b.px(8, 13 + bob, '#67e8f9');
    b.px(12, 13 + bob, '#67e8f9');
    b.rect(4, 16, 6, 3, '#b91c1c');
    b.rect(10, 16, 6, 3, '#2563eb');
    b.px(16, 6 + bob, '#ef4444');
    b.px(3, 13 + bob, '#38bdf8');
  } else {
    b.rect(2, 1, 16, 18, '#102418');
    b.ellipse(10, 9 + bob, 6, 5, '#15803d');
    b.tri(10, 3 + bob, 5, 8 + bob, 15, 8 + bob, '#16a34a');
    b.rect(6, 8 + bob, 8, 5, '#0f172a');
    b.px(8, 10 + bob, '#fde047');
    b.px(12, 10 + bob, '#4ade80');
    b.rect(4, 13 + bob, 12, 3, '#b91c1c');
    b.rect(5, 16, 10, 3, '#166534');
    b.line(15, 16, 18, 12 + bob, '#e2e8f0');
  }
  b.autoOutline('#120b09');
  b.rectOutline(0, 0, 20, 20, '#f3cb65');
}

export const HERO_SPRITE_BUILDERS         
              
   
                                                   
                                                     
   
  = {
  warrior: { full: drawWarriorFull, avatar: (b, f) => drawHeroAvatar(b, 'warrior', f) },
  wizard: { full: drawWizardFull, avatar: (b, f) => drawHeroAvatar(b, 'wizard', f) },
  rogue: { full: drawRogueFull, avatar: (b, f) => drawHeroAvatar(b, 'rogue', f) },
};

export function getHeroSpriteDataUrls(heroClass             , variant                   )                   {
  const builder = HERO_SPRITE_BUILDERS[heroClass] ?? HERO_SPRITE_BUILDERS.warrior;
  if (variant === 'avatar') {
    const f0 = getCachedPixelDataUrl(`hero|${heroClass}|avatar|0`, 20, 20, 4, (b) => builder.avatar(b, 0));
    const f1 = getCachedPixelDataUrl(`hero|${heroClass}|avatar|1`, 20, 20, 4, (b) => builder.avatar(b, 1));
    return [f0, f1];
  }
  const f0 = getCachedPixelDataUrl(`hero|${heroClass}|full|0`, 32, 32, 4, (b) => builder.full(b, 0));
  const f1 = getCachedPixelDataUrl(`hero|${heroClass}|full|1`, 32, 32, 4, (b) => builder.full(b, 1));
  return [f0, f1];
}

export function renderHeroSpriteHtml(
  heroClass             ,
  variant                   ,
  extraClass = '',
)         {
  const [f0, f1] = getHeroSpriteDataUrls(heroClass, variant);
  const alt = escapeHtml(heroClass);
  const shadow = variant === 'full' ? '<span class="px-ground-shadow" aria-hidden="true"></span>' : '';
  return `
    <span class="px-sprite-wrap px-hero-wrap px-hero-${variant} hero-tint-${escapeHtml(heroClass)} ${escapeHtml(extraClass)}" aria-hidden="true">
      ${shadow}
      <img class="px-sprite-img px-frame-a" src="${f0}" alt="${alt}" />
      <img class="px-sprite-img px-frame-b" src="${f1}" alt="" />
    </span>
  `;
}
