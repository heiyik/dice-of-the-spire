                                                       
import { escapeHtml } from '../ui/i18n.js';
import { HD2D_THEME } from './palette.js';
import { PixelBuffer, getCachedPixelDataUrl } from './pixelEngine.js';

                                       

function drawShieldBase(b             , bodyHex        , hiHex        , rimHex        ) {
  b.rect(4, 3, 12, 7, bodyHex);
  b.rect(5, 4, 5, 5, hiHex);
  b.tri(4, 10, 15, 10, 9.5, 16, bodyHex);
  b.tri(5, 10, 10, 10, 9.5, 15, hiHex);
  b.line(4, 3, 15, 3, rimHex);
}

function drawTomeBase(b             , coverHex        , spineHex        , rimHex        ) {
  b.rect(4, 3, 12, 14, coverHex);
  b.rect(4, 3, 3, 14, spineHex);
  b.rect(7, 4, 8, 12, coverHex);
  b.rect(7, 15, 8, 2, '#f5ebd6');
  b.rectOutline(4, 3, 12, 14, rimHex);
}

function drawRingBase(b             , bandHex        , bandHi        , gemHex        , gemHi        ) {
  b.ellipse(10, 12, 5.5, 4.5, bandHex);
  b.ellipse(10, 12, 3.2, 2.5, null);
  b.rect(7, 8, 6, 2, bandHi);
  b.rect(7, 4, 6, 5, gemHex);
  b.rect(8, 5, 2, 2, gemHi);
}

function drawPotionBase(b             , liquidHex        , hiHex        , tall = false) {
  b.rect(8, 2, 4, 3, '#92400e');
  b.rect(7, 4, 6, 2, '#d97706');
  if (tall) {
    b.tri(10, 6, 4, 16, 16, 16, liquidHex);
    b.line(8, 9, 6, 14, hiHex);
  } else {
    b.ellipse(10, 12, 5.5, 5, liquidHex);
    b.rect(8, 6, 4, 3, liquidHex);
    b.rect(6, 10, 2, 3, hiHex);
  }
}

export const ITEM_ICON_REGISTRY                         = {
  // === EQUIPMENT (33) ===
  titan_belt: (b) => {
    b.rect(2, 7, 16, 6, '#7c4722');
    b.rect(2, 8, 16, 2, '#a86a37');
    b.rect(6, 5, 8, 10, '#f3c552');
    b.rect(8, 7, 4, 6, '#3a2010');
    b.rect(9, 9, 2, 2, '#ef4444');
  },
  traveler_satchel: (b) => {
    b.line(6, 6, 10, 3, '#d9a760');
    b.line(10, 3, 14, 6, '#d9a760');
    b.rect(4, 6, 12, 11, '#8b552b');
    b.rect(3, 7, 14, 5, '#a86a37');
    b.rect(8, 10, 4, 4, '#f2c44e');
  },
  twin_signet: (b) => {
    b.disc(7, 11, 4, '#f2c44e');
    b.disc(7, 11, 2, null);
    b.disc(13, 9, 4, '#cbd5e1');
    b.disc(13, 9, 2, null);
    b.rect(6, 5, 2, 3, '#dc2626');
    b.rect(12, 3, 2, 3, '#2563eb');
  },
  tidal_grimoire: (b) => {
    drawTomeBase(b, '#1d4ed8', '#1e3a8a', '#7dd3fc');
    b.line(8, 11, 13, 7, '#67e8f9');
    b.line(9, 12, 13, 10, '#e0f2fe');
  },
  immortal_cuirass: (b) => {
    b.rect(5, 4, 10, 12, '#64748b');
    b.rect(3, 5, 3, 5, '#94a3b8');
    b.rect(14, 5, 3, 5, '#94a3b8');
    b.line(10, 4, 10, 15, '#f2c44e');
    b.line(6, 9, 13, 9, '#f2c44e');
    b.rect(9, 8, 2, 2, '#fde047');
  },
  whetstone_of_flow: (b) => {
    b.tri(3, 13, 13, 4, 16, 7, '#6b7280');
    b.tri(6, 16, 3, 13, 16, 7, '#94a3b8');
    b.line(7, 8, 14, 4, '#fde047');
    b.line(4, 16, 15, 16, '#38bdf8');
  },
  paired_sigil: (b) => {
    b.disc(10, 10, 7, '#311f16');
    b.tri(7, 6, 4, 10, 10, 10, '#f59e0b');
    b.tri(7, 14, 4, 10, 10, 10, '#d97706');
    b.tri(13, 6, 10, 10, 16, 10, '#60a5fa');
    b.tri(13, 14, 10, 10, 16, 10, '#2563eb');
  },
  compass_of_flushes: (b) => {
    b.disc(10, 10, 7, '#c7933b');
    b.disc(10, 10, 5, '#f6ebd4');
    b.tri(10, 4, 8, 10, 12, 10, '#dc2626');
    b.tri(10, 16, 8, 10, 12, 10, '#2563eb');
    b.px(10, 10, '#26180f');
  },
  lance_of_order: (b) => {
    b.line(3, 16, 13, 6, '#92400e');
    b.tri(17, 2, 11, 5, 14, 8, '#e2e8f0');
    b.line(9, 8, 12, 11, '#f2c44e');
  },
  spiked_bulwark: (b) => {
    drawShieldBase(b, '#475569', '#94a3b8', '#e2e8f0');
    b.px(3, 6, '#f2c44e');
    b.px(16, 6, '#f2c44e');
    b.rect(9, 6, 2, 6, '#f2c44e');
    b.rect(7, 8, 6, 2, '#f2c44e');
  },
  ring_fire: (b) => drawRingBase(b, '#d97706', '#fbbf24', '#ef4444', '#fef08a'),
  ring_water: (b) => drawRingBase(b, '#64748b', '#cbd5e1', '#3b82f6', '#bae6fd'),
  ring_wood: (b) => drawRingBase(b, '#92400e', '#d97706', '#22c55e', '#bbf7d0'),
  ring_light: (b) => drawRingBase(b, '#d97706', '#fef08a', '#facc15', '#ffffff'),
  tome_fire: (b) => {
    drawTomeBase(b, '#991b1b', '#450a0a', '#fca5a5');
    b.tri(11, 6, 8, 12, 14, 12, '#fb923c');
    b.rect(10, 9, 2, 3, '#fde047');
  },
  tome_water: (b) => {
    drawTomeBase(b, '#1e40af', '#0f172a', '#93c5fd');
    b.tri(11, 6, 8, 11, 14, 11, '#38bdf8');
    b.rect(9, 10, 4, 3, '#e0f2fe');
  },
  tome_wood: (b) => {
    drawTomeBase(b, '#166534', '#052e16', '#86efac');
    b.line(8, 13, 14, 7, '#4ade80');
    b.rect(10, 7, 4, 4, '#22c55e');
  },
  tome_light: (b) => {
    drawTomeBase(b, '#a16207', '#422006', '#fde047');
    b.line(11, 6, 11, 13, '#fef08a');
    b.line(8, 10, 14, 10, '#fef08a');
  },
  tempered_anvil: (b) => {
    b.rect(3, 6, 14, 3, '#64748b');
    b.rect(6, 9, 8, 4, '#475569');
    b.rect(4, 13, 12, 3, '#334155');
    b.rect(4, 6, 8, 1, '#e2e8f0');
    b.px(9, 3, '#fb923c');
    b.px(13, 4, '#fde047');
  },
  chalice_of_renewal: (b) => {
    b.rect(5, 4, 10, 6, '#f59e0b');
    b.tri(5, 10, 14, 10, 10, 12, '#d97706');
    b.rect(9, 12, 2, 4, '#f59e0b');
    b.rect(6, 15, 8, 2, '#f59e0b');
    b.rect(7, 4, 6, 2, '#4ade80');
  },
  sovereign_scepter: (b) => {
    b.line(4, 16, 12, 8, '#b45309');
    b.disc(14, 6, 3.5, '#9333ea');
    b.px(13, 5, '#fef08a');
    b.px(16, 6, '#f5d0fe');
  },
  alchemist_bandolier: (b) => {
    b.line(3, 15, 15, 3, '#78350f');
    b.line(4, 16, 16, 4, '#92400e');
    b.rect(5, 9, 3, 5, '#ef4444');
    b.rect(9, 6, 3, 5, '#38bdf8');
    b.rect(13, 3, 3, 5, '#4ade80');
  },
  elemental_prism: (b) => {
    b.tri(10, 3, 3, 16, 17, 16, '#93c5fd');
    b.tri(10, 5, 6, 15, 14, 15, '#e0f2fe');
    b.line(10, 3, 10, 15, '#fde047');
    b.line(6, 11, 14, 11, '#f472b6');
  },
  perpetual_hourglass: (b) => {
    b.disc(10, 10, 7, '#2e1065');
    b.rect(6, 5, 8, 2, '#f3cb65');
    b.rect(6, 13, 8, 2, '#f3cb65');
    b.tri(7, 7, 13, 7, 10, 10, '#fde047');
    b.tri(7, 13, 13, 13, 10, 10, '#f59e0b');
  },
  fortress_mirror: (b) => {
    drawShieldBase(b, '#64748b', '#cbd5e1', '#f8fafc');
    b.line(6, 6, 13, 12, '#38bdf8');
    b.line(13, 6, 6, 12, '#38bdf8');
    b.rect(9, 8, 2, 2, '#ffffff');
  },
  iron_bastion_seal: (b) => {
    b.disc(10, 10, 7, '#334155');
    drawShieldBase(b, '#94a3b8', '#f8fafc', '#cbd5e1');
    b.rect(9, 7, 2, 4, '#fde047');
  },
  echo_gauntlet: (b) => {
    b.rect(5, 7, 7, 9, '#92400e');
    b.rect(11, 5, 5, 6, '#d97706');
    b.line(4, 13, 14, 4, '#fde047');
    b.line(7, 15, 16, 6, '#fb923c');
  },
  twin_tempo_charm: (b) => {
    b.disc(7, 10, 4, '#b91c1c');
    b.disc(13, 10, 4, '#2563eb');
    b.line(5, 10, 15, 10, '#fde047');
  },
  elemental_conduit: (b) => {
    b.disc(10, 10, 7, '#0f172a');
    b.rect(6, 5, 8, 2, '#ef4444');
    b.rect(6, 9, 8, 2, '#38bdf8');
    b.rect(6, 13, 8, 2, '#4ade80');
    b.rect(9, 8, 2, 4, '#fde047');
  },
  prismatic_catalyst_orb: (b) => {
    b.disc(10, 10, 7, '#312e81');
    b.disc(10, 10, 5, '#7e22ce');
    b.disc(10, 10, 2.5, '#38bdf8');
    b.px(8, 7, '#ffffff');
    b.rectOutline(3, 9, 2, 2, '#fde047');
  },
  gambler_pocketwatch: (b) => {
    b.rect(8, 2, 4, 2, '#d97706');
    b.disc(10, 11, 6.5, '#d97706');
    b.disc(10, 11, 4.5, '#fef3c7');
    b.line(10, 11, 10, 7, '#991b1b');
    b.line(10, 11, 13, 13, '#1f2937');
  },
  aegis_of_thorns: (b) => {
    drawShieldBase(b, '#15803d', '#4ade80', '#86efac');
    b.px(3, 5, '#f43f5e');
    b.px(16, 5, '#f43f5e');
    b.px(3, 11, '#f43f5e');
    b.px(16, 11, '#f43f5e');
    b.rect(9, 7, 2, 4, '#fbbf24');
  },
  core_of_four_elements: (b) => {
    b.disc(10, 10, 7, '#1e1b4b');
    b.rect(9, 4, 2, 2, '#ef4444');
    b.rect(14, 9, 2, 2, '#3b82f6');
    b.rect(9, 14, 2, 2, '#22c55e');
    b.rect(4, 9, 2, 2, '#facc15');
    b.rect(9, 9, 2, 2, '#ffffff');
  },

  // === CONSUMABLES (15) ===
  hourglass: (b) => {
    b.rect(5, 3, 10, 2, '#d97706');
    b.rect(5, 15, 10, 2, '#d97706');
    b.tri(6, 5, 14, 5, 10, 10, '#e0f2fe');
    b.tri(6, 15, 14, 15, 10, 10, '#f59e0b');
  },
  ruby_potion: (b) => {
    drawPotionBase(b, '#dc2626', '#fecaca', false);
    b.line(8, 12, 12, 12, '#ffffff');
    b.line(10, 10, 10, 14, '#ffffff');
  },
  bastion_scroll: (b) => {
    b.rect(5, 3, 10, 14, '#dbeafe');
    drawShieldBase(b, '#2563eb', '#60a5fa', '#93c5fd');
  },
  shatter_hammer: (b) => {
    b.line(4, 16, 11, 9, '#78350f');
    b.rect(9, 3, 8, 6, '#94a3b8');
    b.rect(10, 4, 6, 2, '#f8fafc');
    b.px(15, 12, '#facc15');
  },
  element_infusion: (b) => {
    b.rect(5, 3, 10, 14, '#fef3c7');
    b.rect(7, 6, 2, 2, '#ef4444');
    b.rect(11, 6, 2, 2, '#3b82f6');
    b.rect(7, 10, 2, 2, '#22c55e');
    b.rect(11, 10, 2, 2, '#eab308');
  },
  alchemist_chisel: (b) => {
    b.line(4, 16, 13, 7, '#92400e');
    b.tri(12, 6, 17, 3, 14, 8, '#e2e8f0');
    b.rect(3, 3, 6, 6, '#f6ebd4');
    b.px(6, 6, '#7c2d12');
  },
  prismatic_dye: (b) => {
    drawPotionBase(b, '#a855f7', '#f5d0fe', false);
    b.px(4, 15, '#f43f5e');
    b.px(16, 14, '#38bdf8');
  },
  arcane_bolt: (b) => {
    b.rect(5, 3, 10, 14, '#1e1b4b');
    b.line(12, 5, 8, 10, '#38bdf8');
    b.line(8, 10, 12, 10, '#ffffff');
    b.line(12, 10, 8, 15, '#38bdf8');
  },
  shield_bash: (b) => {
    drawShieldBase(b, '#1d4ed8', '#60a5fa', '#bfdbfe');
    b.line(11, 10, 17, 10, '#fbbf24');
    b.px(15, 8, '#fef08a');
    b.px(15, 12, '#fef08a');
  },
  element_catalyst: (b) => {
    drawPotionBase(b, '#7e22ce', '#e9d5ff', true);
    b.rect(9, 12, 2, 2, '#38bdf8');
  },
  breaker_seal: (b) => {
    b.disc(10, 10, 6.5, '#7c2d12');
    b.line(7, 6, 13, 10, '#fef08a');
    b.line(13, 10, 8, 14, '#fef08a');
  },
  phantom_die: (b) => {
    b.rect(4, 4, 12, 12, '#581c87');
    b.rectOutline(4, 4, 12, 12, '#d8b4fe');
    b.px(7, 7, '#f3e8ff');
    b.px(10, 10, '#ffffff');
    b.px(13, 13, '#c084fc');
  },
  fireflask: (b) => {
    drawPotionBase(b, '#b91c1c', '#fb923c', false);
    b.px(10, 11, '#fde047');
    b.line(10, 2, 13, 2, '#fde047');
  },
  element_overdrive: (b) => {
    drawPotionBase(b, '#be123c', '#fda4af', true);
    b.line(10, 8, 9, 14, '#fde047');
  },
  blood_pact: (b) => {
    b.rect(5, 3, 10, 14, '#450a0a');
    b.tri(10, 6, 7, 12, 13, 12, '#ef4444');
    b.px(9, 9, '#fecaca');
  },
};

export const INTENT_ICON_REGISTRY                         = {
  attack: (b) => {
    b.line(3, 13, 12, 4, '#fecaca');
    b.line(4, 13, 13, 4, '#ffffff');
    b.line(3, 10, 6, 13, '#fde047');
    b.autoOutline(HD2D_THEME.outline);
  },
  multi_attack: (b) => {
    b.line(3, 13, 12, 4, '#fecaca');
    b.line(13, 13, 4, 4, '#fca5a5');
    b.px(3, 11, '#fde047');
    b.px(13, 11, '#fde047');
    b.autoOutline(HD2D_THEME.outline);
  },
  shield: (b) => {
    b.rect(4, 3, 8, 6, '#93c5fd');
    b.tri(4, 9, 11, 9, 7.5, 13, '#3b82f6');
    b.line(8, 4, 8, 11, '#ffffff');
    b.autoOutline(HD2D_THEME.outline);
  },
  damage_reduction: (b) => {
    b.disc(8, 8, 5, '#8b5cf6');
    b.disc(8, 8, 2.5, '#c4b5fd');
    b.autoOutline(HD2D_THEME.outline);
  },
  buff_attack: (b) => {
    b.tri(8, 2, 3, 8, 13, 8, '#fb923c');
    b.rect(6, 8, 4, 6, '#f97316');
    b.px(8, 5, '#fef08a');
    b.autoOutline(HD2D_THEME.outline);
  },
  summon_totem: (b) => {
    b.tri(8, 2, 3, 8, 13, 8, '#c084fc');
    b.tri(8, 14, 3, 8, 13, 8, '#7e22ce');
    b.rect(7, 7, 2, 2, '#fef08a');
    b.autoOutline(HD2D_THEME.outline);
  },
  stunned: (b) => {
    b.line(4, 4, 12, 12, '#fde047');
    b.line(12, 4, 4, 12, '#fde047');
    b.rect(7, 3, 2, 10, '#fef08a');
    b.rect(3, 7, 10, 2, '#fef08a');
    b.autoOutline(HD2D_THEME.outline);
  },
};

export const STATUS_ICON_REGISTRY                         = {
  attack_bonus: INTENT_ICON_REGISTRY.buff_attack,
  damage_reduction: INTENT_ICON_REGISTRY.damage_reduction,
  stunned: INTENT_ICON_REGISTRY.stunned,
  vulnerable: (b) => {
    b.rect(4, 3, 8, 9, '#a855f7');
    b.line(5, 4, 11, 11, '#fef08a');
    b.line(9, 4, 6, 9, '#1e1b4b');
    b.autoOutline(HD2D_THEME.outline);
  },
  weak: (b) => {
    b.rect(6, 2, 4, 6, '#94a3b8');
    b.tri(8, 14, 3, 8, 13, 8, '#64748b');
    b.autoOutline(HD2D_THEME.outline);
  },
  charged: (b) => {
    b.line(9, 2, 5, 8, '#fde047');
    b.line(5, 8, 10, 8, '#ffffff');
    b.line(10, 8, 6, 14, '#f59e0b');
    b.autoOutline(HD2D_THEME.outline);
  },
  combo: (b) => {
    b.tri(8, 2, 4, 11, 12, 11, '#ef4444');
    b.ellipse(8, 11, 4, 3, '#f97316');
    b.rect(7, 8, 2, 4, '#fde047');
    b.autoOutline(HD2D_THEME.outline);
  },
  elem_combo: (b) => {
    b.disc(8, 8, 5, '#0284c7');
    b.rect(7, 4, 2, 8, '#7dd3fc');
    b.rect(4, 7, 8, 2, '#ffffff');
    b.autoOutline(HD2D_THEME.outline);
  },
  infused_fire: (b) => {
    b.tri(8, 2, 4, 11, 12, 11, '#ef4444');
    b.rect(7, 8, 2, 4, '#fde047');
    b.autoOutline(HD2D_THEME.outline);
  },
  infused_water: (b) => {
    b.tri(8, 2, 4, 10, 12, 10, '#3b82f6');
    b.ellipse(8, 11, 3.5, 3, '#60a5fa');
    b.px(7, 10, '#e0f2fe');
    b.autoOutline(HD2D_THEME.outline);
  },
  infused_wood: (b) => {
    b.line(4, 12, 12, 4, '#22c55e');
    b.rect(6, 5, 5, 5, '#4ade80');
    b.autoOutline(HD2D_THEME.outline);
  },
  infused_light: (b) => {
    b.line(8, 2, 8, 14, '#fde047');
    b.line(2, 8, 14, 8, '#fde047');
    b.rect(7, 7, 2, 2, '#ffffff');
    b.autoOutline(HD2D_THEME.outline);
  },
  boss_curse: (b) => {
    b.ellipse(8, 7, 4.5, 4.5, '#e2d9c8');
    b.px(6, 7, '#dc2626');
    b.px(10, 7, '#dc2626');
    b.rect(6, 11, 4, 2, '#cbd5e1');
    b.autoOutline(HD2D_THEME.outline);
  },
  reroll: (b) => {
    b.rect(3, 3, 10, 10, '#f5ebd6');
    b.px(5, 5, '#c72c32');
    b.px(8, 8, '#1e63b8');
    b.px(11, 11, '#1a8b52');
    b.autoOutline(HD2D_THEME.outline);
  },
  gold: (b) => {
    b.disc(8, 8, 5.5, '#f59e0b');
    b.disc(8, 8, 3.5, '#fde047');
    b.rect(7, 5, 2, 6, '#d97706');
    b.autoOutline(HD2D_THEME.outline);
  },
  stage: (b) => {
    b.rect(3, 5, 10, 9, '#64748b');
    b.rect(3, 3, 2, 2, '#94a3b8');
    b.rect(7, 3, 2, 2, '#94a3b8');
    b.rect(11, 3, 2, 2, '#94a3b8');
    b.rect(6, 9, 4, 5, '#1e293b');
    b.autoOutline(HD2D_THEME.outline);
  },
  hp: (b) => {
    b.disc(6, 6, 3, '#ef4444');
    b.disc(10, 6, 3, '#dc2626');
    b.tri(3, 7, 13, 7, 8, 13, '#dc2626');
    b.px(5, 5, '#fecaca');
    b.autoOutline(HD2D_THEME.outline);
  },
  armor: (b) => {
    b.rect(4, 3, 8, 6, '#cbd5e1');
    b.tri(4, 9, 11, 9, 7.5, 13, '#94a3b8');
    b.line(8, 4, 8, 12, '#ffffff');
    b.autoOutline(HD2D_THEME.outline);
  },
};

export function getPixelItemIconUrl(itemId        )         {
  const draw = ITEM_ICON_REGISTRY[itemId];
  return getCachedPixelDataUrl(`item|${itemId}`, 20, 20, 4, (b) => {
    if (draw) {
      draw(b);
    } else {
      b.disc(10, 10, 6, '#78350f');
      b.rect(8, 8, 4, 4, '#fde047');
    }
    b.autoOutline(HD2D_THEME.outline);
  });
}

export function renderPixelItemIconHtml(itemId        , className = 'item-icon-svg')         {
  const url = getPixelItemIconUrl(itemId);
  return `<img class="${escapeHtml(className)} px-icon-img" src="${url}" alt="${escapeHtml(itemId)}" />`;
}

export function getPixelIntentIconUrl(type                             )         {
  const draw = INTENT_ICON_REGISTRY[type] ?? INTENT_ICON_REGISTRY.attack;
  return getCachedPixelDataUrl(`intent|${type}`, 16, 16, 3, draw);
}

export function renderPixelIntentIconHtml(type                             )         {
  const url = getPixelIntentIconUrl(type);
  return `<img class="intent-icon-svg px-icon-img" src="${url}" alt="${escapeHtml(type)}" />`;
}

export function getPixelStatusIconUrl(statusId        )         {
  const draw = STATUS_ICON_REGISTRY[statusId] ?? STATUS_ICON_REGISTRY.combo;
  return getCachedPixelDataUrl(`status|${statusId}`, 16, 16, 3, draw);
}

export function renderPixelStatusIconHtml(statusId        , className = 'status-badge-img')         {
  const url = getPixelStatusIconUrl(statusId);
  return `<img class="${escapeHtml(className)} px-icon-img" src="${url}" alt="${escapeHtml(statusId)}" />`;
}

export function renderShopPixelDioramaHtml()         {
  const url = getCachedPixelDataUrl('diorama|shop', 64, 24, 4, (b) => {
    b.rect(3, 8, 58, 14, '#2c170d');
    b.rectOutline(3, 8, 58, 14, '#c7933b');
    // Red & parchment striped awning
    for (let x = 2; x < 62; x += 6) {
      b.rect(x, 2, 3, 6, '#991b1b');
      b.rect(x + 3, 2, 3, 6, '#fef3c7');
    }
    b.rectOutline(2, 2, 60, 6, '#f2cb6f');
    // Hanging warm lanterns
    b.disc(11, 13, 2.5, '#fbbf24');
    b.px(11, 12, '#ffffff');
    b.disc(53, 13, 2.5, '#fbbf24');
    b.px(53, 12, '#ffffff');
    // Countertop + wares
    b.rect(18, 14, 28, 7, '#5b341b');
    b.rect(18, 14, 28, 1, '#d9a760');
    b.disc(25, 12, 2, '#ef4444');
    b.disc(32, 12, 2, '#38bdf8');
    b.rect(38, 10, 4, 4, '#facc15');
    b.autoOutline('#120b09');
  });
  return `<img class="scene-banner-svg px-diorama-img" src="${url}" alt="" aria-hidden="true" />`;
}

export function renderRestPixelDioramaHtml()         {
  const url = getCachedPixelDataUrl('diorama|rest', 64, 24, 4, (b) => {
    b.rect(4, 2, 56, 20, '#2c1a11');
    b.rectOutline(4, 2, 56, 20, '#c7933b');
    // Stone Hearth Arch
    b.rect(21, 5, 22, 16, '#140b06');
    b.rectOutline(20, 4, 24, 17, '#7c5024');
    // Glowing Campfire Logs + Flame
    b.rect(25, 18, 14, 2, '#5b341b');
    b.tri(32, 7, 26, 18, 38, 18, '#ef4444');
    b.tri(32, 10, 28, 18, 36, 18, '#f97316');
    b.tri(32, 13, 30, 18, 34, 18, '#fde047');
    // Anvil on Left + Healing Brew Cauldron on Right
    b.rect(9, 13, 8, 3, '#64748b');
    b.rect(11, 16, 4, 4, '#475569');
    b.disc(51, 16, 4, '#334155');
    b.rect(48, 12, 6, 2, '#4ade80');
    b.autoOutline('#120b09');
  });
  return `<img class="scene-banner-svg px-diorama-img" src="${url}" alt="" aria-hidden="true" />`;
}
