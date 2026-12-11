import type { Locale } from '../i18n/translations';
import type {
  ConsumableItem,
  DieFace,
  ElementType,
  EquipmentItem,
  HeroClassId,
  PokerHandType,
  SuitColor,
} from '../engine/types';

export type EffectChipKind = 'dmg' | 'shield' | 'heal' | 'util' | 'elem' | 'drawback';

export interface EffectChip {
  label: string;
  kind: EffectChipKind;
}

const SUIT_ICON: Record<SuitColor, string> = {
  ruby: '🔴',
  sapphire: '🔵',
  emerald: '🟢',
  topaz: '🟡',
};

const ELEM_ICON: Record<ElementType, string> = {
  fire: '🔥',
  water: '💧',
  wood: '🌿',
  light: '✨',
};

const HAND_SHORT_LABEL: Record<Locale, Record<PokerHandType, string>> = {
  'zh-TW': {
    high_card: '斬擊',
    one_pair: '重擊',
    two_pair: '雙連',
    three_of_a_kind: '破甲',
    flush: '同花',
    straight: '順子',
    full_house: '葫蘆',
    four_of_a_kind: '鐵支',
    straight_flush: '同花順',
    five_of_a_kind: '五條',
  },
  en: {
    high_card: 'Slash',
    one_pair: '1-Pair',
    two_pair: '2-Pair',
    three_of_a_kind: '3-Kind',
    flush: 'Flush',
    straight: 'Straight',
    full_house: 'Full H.',
    four_of_a_kind: '4-Kind',
    straight_flush: 'St.Flush',
    five_of_a_kind: '5-Kind',
  },
};

export function getHeroClassChips(heroClass: HeroClassId, locale: Locale): EffectChip[] {
  const isZh = locale === 'zh-TW';
  if (heroClass === 'warrior') {
    return [
      { label: '3 ➔ 3🛡', kind: 'shield' },
      { label: isZh ? '1 ➔ 三色1' : '1 ➔ Colored', kind: 'elem' },
      { label: '70♥ · 60g', kind: 'heal' },
    ];
  }
  if (heroClass === 'wizard') {
    return [
      { label: '🔴15 + 🔵15', kind: 'elem' },
      { label: isZh ? '高同花率' : 'Easy Flush', kind: 'util' },
      { label: '1 ➔ 1🛡', kind: 'shield' },
    ];
  }
  return [
    { label: '3➔2 · 5➔4', kind: 'dmg' },
    { label: isZh ? '[1🛡,2,2,4,4,6]' : '[1🛡,2,2,4,4,6]', kind: 'util' },
    { label: isZh ? '高對/五條' : 'Pair / 5-Kind', kind: 'elem' },
  ];
}

export function getFaceEffectChips(face: DieFace, locale: Locale): EffectChip[] {
  const isZh = locale === 'zh-TW';
  const chips: EffectChip[] = [];

  if (face.rankKind === 'dual') {
    chips.push({ label: `${face.ranks[0]}|${face.ranks[1]}`, kind: 'util' });
  } else if (face.rankKind === 'odd') {
    chips.push({ label: isZh ? '1·3·5單' : '1·3·5 ODD', kind: 'util' });
  } else if (face.rankKind === 'even') {
    chips.push({ label: isZh ? '2·4·6雙' : '2·4·6 EVEN', kind: 'util' });
  } else if (face.rankKind === 'wild') {
    chips.push({ label: isZh ? '★1-6點' : '★1-6', kind: 'util' });
  }

  if (face.suitKind === 'dual' && face.suits.length >= 2) {
    chips.push({
      label: `${SUIT_ICON[face.suits[0]]}${SUIT_ICON[face.suits[1]]}`,
      kind: 'elem',
    });
  } else if (face.suitKind === 'wild') {
    chips.push({ label: isZh ? '🌈全色' : '🌈Any Suit', kind: 'elem' });
  }

  if (face.isShieldPips) {
    const rankVal = face.ranks[face.ranks.length - 1] ?? 1;
    chips.push({ label: `🛡+${rankVal}`, kind: 'shield' });
  }

  switch (face.effect) {
    case 'flat_damage':
      chips.push({ label: `⚔+${face.effectValue ?? 4}`, kind: 'dmg' });
      break;
    case 'mult_damage':
      chips.push({ label: `×${face.effectValue ?? 1.35}`, kind: 'dmg' });
      break;
    case 'aoe':
      chips.push({
        label: isZh ? `AOE/+${face.effectValue ?? 4}` : `AOE/+${face.effectValue ?? 4}`,
        kind: 'dmg',
      });
      break;
    case 'abyss_aoe':
      chips.push({ label: `AOE ×${face.effectValue ?? 1.4}`, kind: 'dmg' });
      break;
    case 'heal':
      chips.push({ label: `♥+${face.effectValue ?? 5}`, kind: 'heal' });
      break;
    case 'gold':
      chips.push({ label: `💰+${face.effectValue ?? 5}g`, kind: 'util' });
      break;
    case 'vulnerable':
      chips.push({
        label: isZh ? `💥易傷${face.effectValue ?? 2}T` : `💥Vuln ${face.effectValue ?? 2}T`,
        kind: 'util',
      });
      break;
    case 'element_resonance': {
      const el = face.resonanceElement ?? 'fire';
      chips.push({ label: `${ELEM_ICON[el]}+${face.effectValue ?? 7}⚔`, kind: 'elem' });
      break;
    }
    case 'reroll_charge':
      chips.push({ label: `🎲+${face.effectValue ?? 1}`, kind: 'util' });
      break;
    case 'shield_thorns':
      chips.push({
        label: `⚔${Math.round((face.effectValue ?? 0.35) * 100)}%🛡`,
        kind: 'dmg',
      });
      break;
    case 'echo_spark':
      chips.push({
        label: isZh ? `⚡雙打+${face.effectValue ?? 6} · 屬+1` : `⚡+${face.effectValue ?? 6} · Elem+1`,
        kind: 'elem',
      });
      break;
    case 'none':
      if (face.isStarter && !face.isShieldPips && face.suits[0]) {
        chips.push({ label: `${SUIT_ICON[face.suits[0]]} ${face.ranks[0]}`, kind: 'elem' });
      }
      break;
  }

  if (face.drawback) {
    const db = face.drawback;
    if (db.selfDamage) chips.push({ label: `⚠-${db.selfDamage}♥`, kind: 'drawback' });
    if (db.flatDamagePenalty) chips.push({ label: `⚠-${db.flatDamagePenalty}⚔`, kind: 'drawback' });
    if (db.baseDamagePercentPenalty) {
      chips.push({
        label: isZh
          ? `⚠-${Math.round(db.baseDamagePercentPenalty * 100)}%基傷`
          : `⚠-${Math.round(db.baseDamagePercentPenalty * 100)}%Base`,
        kind: 'drawback',
      });
    }
    if (db.blockHandShield) chips.push({ label: isZh ? '⚠禁甲' : '⚠No Armor', kind: 'drawback' });
    if (db.shieldDelta && db.shieldDelta < 0) {
      chips.push({ label: `⚠${db.shieldDelta}🛡`, kind: 'drawback' });
    }
    if (db.clearAllShield) chips.push({ label: isZh ? '⚠歸零🛡' : '⚠0 Armor', kind: 'drawback' });
    if (db.nextTurnRerollDelta && db.nextTurnRerollDelta < 0) {
      chips.push({ label: `⚠${db.nextTurnRerollDelta}🎲`, kind: 'drawback' });
    }
  }

  return chips;
}

export function getEquipmentEffectChips(eq: EquipmentItem, locale: Locale): EffectChip[] {
  const isZh = locale === 'zh-TW';
  const fx = eq.effects;
  const chips: EffectChip[] = [];

  if (fx.allHandMult && fx.allHandMult > 1) {
    chips.push({ label: `⚔全×${fx.allHandMult}`, kind: 'dmg' });
  }
  if (fx.handMults) {
    const entries = Object.entries(fx.handMults) as [PokerHandType, number][];
    const mult = entries[0]?.[1] ?? 1.4;
    const names = entries.map(([h]) => HAND_SHORT_LABEL[locale][h]).join('/');
    chips.push({ label: `${names} ×${mult}`, kind: 'dmg' });
  }
  if (fx.scalingHands) {
    const entries = Object.entries(fx.scalingHands) as [PokerHandType, number][];
    const delta = entries[0]?.[1] ?? 2;
    const names = entries.map(([h]) => HAND_SHORT_LABEL[locale][h]).join('/');
    chips.push({ label: `📈${names}+${delta}`, kind: 'dmg' });
  }
  if (fx.forcedElements && fx.forcedElements.length > 0) {
    chips.push({
      label: fx.forcedElements.length >= 4
        ? (isZh ? '🌈全4屬' : '🌈4-Elem')
        : `${fx.forcedElements.map((e) => ELEM_ICON[e]).join('')}${isZh ? '附魔' : 'Infuse'}`,
      kind: 'elem',
    });
  }
  if (fx.elementDamageMults) {
    for (const [el, mult] of Object.entries(fx.elementDamageMults) as [ElementType, number][]) {
      chips.push({ label: `${ELEM_ICON[el]}×${mult}`, kind: 'elem' });
    }
  }
  if (fx.elementalAllDamageMult && fx.elementalAllDamageMult > 1) {
    chips.push({ label: `✦×${fx.elementalAllDamageMult}`, kind: 'elem' });
  }
  if (fx.counterMultiplierOverride) {
    chips.push({ label: isZh ? `剋×${fx.counterMultiplierOverride}` : `Ctr×${fx.counterMultiplierOverride}`, kind: 'elem' });
  }
  if (fx.elementalFlatDamage) {
    chips.push({ label: `✦+${fx.elementalFlatDamage}⚔`, kind: 'elem' });
  }
  if (fx.startCombatAutoWeaknessInfuse) {
    chips.push({ label: isZh ? '🎯開局弱點屬' : '🎯Auto Weak', kind: 'elem' });
  }
  if (fx.elemComboStepOverride) {
    chips.push({ label: isZh ? `屬連+${fx.elemComboStepOverride}/層` : `Chain+${fx.elemComboStepOverride}`, kind: 'elem' });
  }
  if (fx.counterHeal) {
    chips.push({ label: isZh ? `剋回+${fx.counterHeal}♥` : `Ctr+${fx.counterHeal}♥`, kind: 'heal' });
  }
  if (fx.maxHpBonus && fx.maxHpBonus > 0) {
    chips.push({ label: `♥+${fx.maxHpBonus}${isZh ? '上限' : 'Max'}`, kind: 'heal' });
  }
  if (fx.healMultiplierDelta && fx.healMultiplierDelta > 0) {
    chips.push({ label: `♥+${Math.round(fx.healMultiplierDelta * 100)}%`, kind: 'heal' });
  }
  if (fx.winHeal) {
    chips.push({ label: `🏆+${fx.winHeal}♥`, kind: 'heal' });
  }
  if (fx.startCombatShield) {
    chips.push({ label: isZh ? `🛡+${fx.startCombatShield}開局` : `🛡+${fx.startCombatShield} Start`, kind: 'shield' });
  }
  if (fx.shieldGainDelta && fx.shieldGainDelta > 0) {
    chips.push({ label: isZh ? `🛡+${fx.shieldGainDelta}/次` : `🛡+${fx.shieldGainDelta}/Gain`, kind: 'shield' });
  }
  if (fx.shieldDamageRatio) {
    chips.push({ label: `⚔+${Math.round(fx.shieldDamageRatio * 100)}%🛡`, kind: 'dmg' });
  }
  if (fx.shieldReflectRatio) {
    chips.push({ label: isZh ? `🛡×${fx.shieldReflectRatio}反傷` : `🛡×${fx.shieldReflectRatio} Thorns`, kind: 'shield' });
  }
  if (fx.extraMultiHitEchoRatio) {
    chips.push({
      label: isZh
        ? `⚡追加${Math.round(fx.extraMultiHitEchoRatio * 100)}%+${fx.multiHitFlatBonus ?? 0}`
        : `⚡Echo${Math.round(fx.extraMultiHitEchoRatio * 100)}%`,
      kind: 'dmg',
    });
  }
  if (fx.multiHitScalingBonus) {
    chips.push({ label: `📈雙連+${fx.multiHitScalingBonus}`, kind: 'dmg' });
  }
  if (fx.multiHitShieldGain) {
    chips.push({ label: `🛡雙連+${fx.multiHitShieldGain}`, kind: 'shield' });
  }
  if (fx.consumableSlotBonus) {
    chips.push({ label: `🎒+${fx.consumableSlotBonus}`, kind: 'util' });
  }
  if (fx.freeShopRerollPerShop) {
    chips.push({ label: isZh ? `🏪免刷×${fx.freeShopRerollPerShop}` : `🏪Free Refresh`, kind: 'util' });
  }
  if (fx.minRerollsPerStage) {
    chips.push({ label: isZh ? `🎲保底≥${fx.minRerollsPerStage}` : `🎲Min ${fx.minRerollsPerStage}`, kind: 'util' });
  }
  if (fx.maxRerollBonus && fx.maxRerollBonus > 0) {
    chips.push({ label: `🎲+${fx.maxRerollBonus}`, kind: 'util' });
  }

  // Drawbacks
  if (fx.maxHpBonus && fx.maxHpBonus < 0) {
    chips.push({ label: isZh ? `⚠${fx.maxHpBonus}♥上限` : `⚠${fx.maxHpBonus} MaxHP`, kind: 'drawback' });
  }
  if (fx.startCombatSelfDamage) {
    chips.push({ label: isZh ? `⚠開局-${fx.startCombatSelfDamage}♥` : `⚠Start-${fx.startCombatSelfDamage}♥`, kind: 'drawback' });
  }
  if (fx.turnStartSelfDamage) {
    chips.push({ label: isZh ? `⚠回始-${fx.turnStartSelfDamage}♥` : `⚠Turn-${fx.turnStartSelfDamage}♥`, kind: 'drawback' });
  }
  if (fx.turnEndSelfDamage) {
    chips.push({ label: isZh ? `⚠回末-${fx.turnEndSelfDamage}♥` : `⚠End-${fx.turnEndSelfDamage}♥`, kind: 'drawback' });
  }
  if (fx.finalDamageMult && fx.finalDamageMult < 1) {
    chips.push({ label: `⚠-${Math.round((1 - fx.finalDamageMult) * 100)}%⚔`, kind: 'drawback' });
  }
  if (fx.nonElementalFinalMult && fx.nonElementalFinalMult < 1) {
    chips.push({ label: isZh ? `⚠無屬-${Math.round((1 - fx.nonElementalFinalMult) * 100)}%` : `⚠NonElem-${Math.round((1 - fx.nonElementalFinalMult) * 100)}%`, kind: 'drawback' });
  }
  if (fx.flatBaseDamageDelta && fx.flatBaseDamageDelta < 0) {
    chips.push({ label: isZh ? `⚠基傷${fx.flatBaseDamageDelta}` : `⚠Base${fx.flatBaseDamageDelta}`, kind: 'drawback' });
  }
  if (fx.shieldGainDelta && fx.shieldGainDelta < 0) {
    chips.push({ label: `⚠${fx.shieldGainDelta}🛡`, kind: 'drawback' });
  }
  if (fx.healMultiplierDelta && fx.healMultiplierDelta < 0) {
    chips.push({ label: `⚠${Math.round(fx.healMultiplierDelta * 100)}%♥`, kind: 'drawback' });
  }
  if (fx.blockShieldOnHands && fx.blockShieldOnHands.length > 0) {
    chips.push({ label: isZh ? '⚠低牌禁甲' : '⚠Low No-Arm', kind: 'drawback' });
  }

  return chips;
}

export function getConsumableEffectChips(c: ConsumableItem, locale: Locale): EffectChip[] {
  const isZh = locale === 'zh-TW';
  switch (c.id) {
    case 'hourglass':
      return [{ label: '🎲+1', kind: 'util' }];
    case 'ruby_potion':
      return [{ label: '♥+18', kind: 'heal' }];
    case 'bastion_scroll':
      return [{ label: '🛡+14', kind: 'shield' }];
    case 'shatter_hammer':
      return [{ label: isZh ? '破甲 · ⚔3' : 'Strip🛡 · ⚔3', kind: 'dmg' }];
    case 'element_infusion':
      return [{ label: isZh ? '✨本手附屬' : '✨Infuse Elem', kind: 'elem' }];
    case 'alchemist_chisel':
      return [{ label: isZh ? '🎲改點1~6' : '🎲Set 1–6', kind: 'util' }];
    case 'prismatic_dye':
      return [{ label: isZh ? '🎨染任意色' : '🎨Set Color', kind: 'elem' }];
    case 'arcane_bolt':
      return [{ label: '⚔16', kind: 'dmg' }];
    case 'shield_bash':
      return [
        { label: isZh ? '⚔100%🛡' : '⚔100% Arm', kind: 'dmg' },
        { label: isZh ? '⚠減半🛡' : '⚠Halve🛡', kind: 'drawback' },
      ];
    case 'element_catalyst':
      return [{ label: '✨×1.45', kind: 'elem' }];
    case 'breaker_seal':
      return [
        { label: isZh ? 'AOE破甲+易傷2T' : 'All Strip+Vuln', kind: 'util' },
        { label: isZh ? '⚠自盾歸零' : '⚠0 Armor', kind: 'drawback' },
      ];
    case 'phantom_die':
      return [
        { label: isZh ? '+第7虛擬骰' : '+7th Phantom', kind: 'util' },
        { label: '⚠-5♥', kind: 'drawback' },
      ];
    case 'fireflask':
      return [
        { label: 'AOE ⚔18', kind: 'dmg' },
        { label: '⚠-4♥', kind: 'drawback' },
      ];
    case 'element_overdrive':
      return [
        { label: isZh ? '🌈全4屬 ×1.55' : '🌈4-El ×1.55', kind: 'elem' },
        { label: '⚠-6♥', kind: 'drawback' },
      ];
    case 'blood_pact':
      return [
        { label: '⚔×2.0', kind: 'dmg' },
        { label: '⚠-12♥', kind: 'drawback' },
      ];
    default:
      return [];
  }
}

export function renderEffectChipsHtml(chips: EffectChip[], compact = false): string {
  if (chips.length === 0) return '';
  return `<div class="effect-chips-row ${compact ? 'compact' : ''}">${chips
    .map((ch) => `<span class="fx-chip fx-${ch.kind}">${ch.label}</span>`)
    .join('')}</div>`;
}
