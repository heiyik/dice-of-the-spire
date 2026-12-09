import type { EventState } from '../types';

export const EVENT_CATALOG: Omit<EventState, 'resolvedTextKey'>[] = [
  {
    templateId: 'ivory_shrine',
    titleKey: 'event.ivory_shrine.title',
    descKey: 'event.ivory_shrine.desc',
    choices: [
      { id: 'pray', labelKey: 'event.ivory_shrine.pray', descKey: 'event.ivory_shrine.pray_desc' },
      { id: 'offer_gold', labelKey: 'event.ivory_shrine.offer', descKey: 'event.ivory_shrine.offer_desc', requiresGold: 30 },
      { id: 'leave', labelKey: 'event.common.leave', descKey: 'event.common.leave_desc' },
    ],
  },
  {
    templateId: 'alchemist_cauldron',
    titleKey: 'event.alchemist_cauldron.title',
    descKey: 'event.alchemist_cauldron.desc',
    choices: [
      { id: 'drink', labelKey: 'event.alchemist_cauldron.drink', descKey: 'event.alchemist_cauldron.drink_desc' },
      { id: 'bottle', labelKey: 'event.alchemist_cauldron.bottle', descKey: 'event.alchemist_cauldron.bottle_desc' },
    ],
  },
  {
    templateId: 'wandering_engraver',
    titleKey: 'event.wandering_engraver.title',
    descKey: 'event.wandering_engraver.desc',
    choices: [
      { id: 'commission', labelKey: 'event.wandering_engraver.commission', descKey: 'event.wandering_engraver.commission_desc', requiresGold: 35 },
      { id: 'blood_carve', labelKey: 'event.wandering_engraver.blood', descKey: 'event.wandering_engraver.blood_desc' },
      { id: 'leave', labelKey: 'event.common.leave', descKey: 'event.common.leave_desc' },
    ],
  },
  {
    templateId: 'cursed_chest',
    titleKey: 'event.cursed_chest.title',
    descKey: 'event.cursed_chest.desc',
    choices: [
      { id: 'open', labelKey: 'event.cursed_chest.open', descKey: 'event.cursed_chest.open_desc' },
      { id: 'leave', labelKey: 'event.common.leave', descKey: 'event.common.leave_desc' },
    ],
  },
  {
    templateId: 'elemental_altar',
    titleKey: 'event.elemental_altar.title',
    descKey: 'event.elemental_altar.desc',
    choices: [
      { id: 'attune', labelKey: 'event.elemental_altar.attune', descKey: 'event.elemental_altar.attune_desc', requiresGold: 25 },
      { id: 'absorb', labelKey: 'event.elemental_altar.absorb', descKey: 'event.elemental_altar.absorb_desc' },
    ],
  },
  {
    templateId: 'gambler_ghost',
    titleKey: 'event.gambler_ghost.title',
    descKey: 'event.gambler_ghost.desc',
    choices: [
      { id: 'wager', labelKey: 'event.gambler_ghost.wager', descKey: 'event.gambler_ghost.wager_desc', requiresGold: 25 },
      { id: 'decline', labelKey: 'event.common.leave', descKey: 'event.common.leave_desc' },
    ],
  },
];

export function generateRandomEvent(rng: () => number = Math.random): EventState {
  const picked = EVENT_CATALOG[Math.floor(rng() * EVENT_CATALOG.length)];
  return {
    ...picked,
    choices: picked.choices.map((c) => ({ ...c })),
  };
}
