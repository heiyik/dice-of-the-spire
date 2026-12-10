                                                       
import { escapeHtml } from './i18n.js';

const ITEM_SVG_BODIES                         = {
  // === EQUIPMENT ===
  titan_belt: `
    <circle cx="24" cy="24" r="19" fill="#3a2010" stroke="#c98f3b" stroke-width="2.5"/>
    <path d="M10 24c0-5 28-5 28 0v5c0 4-28 4-28 0z" fill="#7c4722" stroke="#d9a14a" stroke-width="1.8"/>
    <rect x="18" y="18" width="12" height="12" rx="2.5" fill="#f3c552" stroke="#5b340a" stroke-width="1.8"/>
    <circle cx="24" cy="24" r="3" fill="#b42318"/>
  `,
  traveler_satchel: `
    <path d="M12 16c0-5 6-8 12-8s12 3 12 8v18a5 5 0 0 1-5 5H17a5 5 0 0 1-5-5z" fill="#8b552b" stroke="#472811" stroke-width="2"/>
    <path d="M11 19h26l-2 9H13z" fill="#a86a37" stroke="#472811" stroke-width="1.6"/>
    <rect x="21" y="24" width="6" height="6" rx="1.5" fill="#f2c44e" stroke="#472811" stroke-width="1.5"/>
    <path d="M16 14c2-4 14-4 16 0" fill="none" stroke="#d9a760" stroke-width="2.2" stroke-linecap="round"/>
  `,
  twin_signet: `
    <circle cx="18" cy="26" r="9.5" fill="none" stroke="#f2c44e" stroke-width="3.6"/>
    <circle cx="30" cy="22" r="9.5" fill="none" stroke="#e5e7eb" stroke-width="3.6"/>
    <polygon points="18,13 21,17 18,21 15,17" fill="#c72c32"/>
    <polygon points="30,9 33,13 30,17 27,13" fill="#2563eb"/>
  `,
  tidal_grimoire: `
    <rect x="11" y="9" width="26" height="30" rx="3" fill="#184e8e" stroke="#7ec4ff" stroke-width="2"/>
    <rect x="14" y="12" width="4" height="24" fill="#0d2f5a"/>
    <path d="M21 26c3-6 11-6 12 1-3 3-8 4-12-1z" fill="#6ee7ff"/>
    <path d="M21 21c4-4 10-3 12 2" fill="none" stroke="#e0f2fe" stroke-width="1.8" stroke-linecap="round"/>
  `,
  immortal_cuirass: `
    <path d="M13 11l6-3 5 3 5-3 6 3 2 11-5 15-8 3-8-3-5-15z" fill="#64748b" stroke="#e2e8f0" stroke-width="2"/>
    <path d="M24 12v27M15 21h18" stroke="#f2c44e" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="24" cy="21" r="3.5" fill="#f59e0b"/>
  `,
  whetstone_of_flow: `
    <polygon points="8,30 32,12 40,18 16,36" fill="#6b7280" stroke="#cbd5e1" stroke-width="2"/>
    <path d="M18 17l14-6" stroke="#fde047" stroke-width="2" stroke-linecap="round"/>
    <path d="M13 37h22" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round"/>
  `,
  paired_sigil: `
    <circle cx="24" cy="24" r="16" fill="#311f16" stroke="#c7933b" stroke-width="2.2"/>
    <polygon points="18,14 25,24 18,34 11,24" fill="#f59e0b" opacity="0.9"/>
    <polygon points="30,14 37,24 30,34 23,24" fill="#60a5fa" opacity="0.9"/>
  `,
  compass_of_flushes: `
    <circle cx="24" cy="24" r="16" fill="#78350f" stroke="#f2c44e" stroke-width="2.5"/>
    <circle cx="24" cy="24" r="12" fill="#f6ebd4"/>
    <polygon points="24,11 28,24 24,21 20,24" fill="#dc2626"/>
    <polygon points="24,37 28,24 24,27 20,24" fill="#2563eb"/>
    <circle cx="24" cy="24" r="2.2" fill="#26180f"/>
  `,
  lance_of_order: `
    <path d="M10 38L30 18" stroke="#854d0e" stroke-width="4" stroke-linecap="round"/>
    <polygon points="39,9 33,22 26,15" fill="#e2e8f0" stroke="#64748b" stroke-width="1.6"/>
    <path d="M22 19l7 7" stroke="#f2c44e" stroke-width="3" stroke-linecap="round"/>
  `,
  spiked_bulwark: `
    <path d="M12 11h24v13c0 9-12 15-12 15s-12-6-12-15z" fill="#475569" stroke="#cbd5e1" stroke-width="2"/>
    <polygon points="24,15 27,22 34,22 28,26 30,33 24,29 18,33 20,26 14,22 21,22" fill="#f2c44e"/>
  `,
  ring_fire: `
    <circle cx="24" cy="27" r="12" fill="none" stroke="#d97706" stroke-width="4.5"/>
    <path d="M24 6c4 5 7 9 4 14-2 2-6 2-8 0-3-5 0-9 4-14z" fill="#ef4444" stroke="#fde047" stroke-width="1.5"/>
  `,
  ring_water: `
    <circle cx="24" cy="27" r="12" fill="none" stroke="#94a3b8" stroke-width="4.5"/>
    <path d="M24 6c5 7 6 12 0 15s-5-8 0-15z" fill="#3b82f6" stroke="#bae6fd" stroke-width="1.5"/>
  `,
  ring_wood: `
    <circle cx="24" cy="27" r="12" fill="none" stroke="#92400e" stroke-width="4.5"/>
    <path d="M17 16c4-7 13-8 16-2-2 6-10 8-16 2z" fill="#22c55e" stroke="#bbf7d0" stroke-width="1.5"/>
  `,
  ring_light: `
    <circle cx="24" cy="27" r="12" fill="none" stroke="#f59e0b" stroke-width="4.5"/>
    <polygon points="24,5 26.8,12.5 34,15 26.8,17.5 24,25 21.2,17.5 14,15 21.2,12.5" fill="#fde047" stroke="#fff" stroke-width="1"/>
  `,
  tome_fire: `
    <rect x="11" y="9" width="26" height="30" rx="3" fill="#7f1d1d" stroke="#fca5a5" stroke-width="2"/>
    <path d="M25 14c4 5 6 10 2 15-4 3-8 1-8-4 0-3 3-6 6-11z" fill="#fb923c" stroke="#fef08a" stroke-width="1.4"/>
  `,
  tome_water: `
    <rect x="11" y="9" width="26" height="30" rx="3" fill="#1e3a8a" stroke="#93c5fd" stroke-width="2"/>
    <path d="M24 14c5 7 6 12 0 15s-5-8 0-15z" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.4"/>
  `,
  tome_wood: `
    <rect x="11" y="9" width="26" height="30" rx="3" fill="#14532d" stroke="#86efac" stroke-width="2"/>
    <path d="M18 30c1-9 7-14 14-14 0 8-5 13-14 14z" fill="#4ade80" stroke="#dcfce7" stroke-width="1.4"/>
  `,
  tome_light: `
    <rect x="11" y="9" width="26" height="30" rx="3" fill="#78350f" stroke="#fde047" stroke-width="2"/>
    <polygon points="24,13 26.5,20.5 34,23 26.5,25.5 24,33 21.5,25.5 14,23 21.5,20.5" fill="#fef08a"/>
  `,
  tempered_anvil: `
    <path d="M10 17h28v5l-7 3v7h5v5H12v-5h5v-7l-7-3z" fill="#475569" stroke="#e2e8f0" stroke-width="1.8"/>
    <path d="M19 10l4 5M28 9l-2 6" stroke="#fb923c" stroke-width="2.2" stroke-linecap="round"/>
  `,
  chalice_of_renewal: `
    <path d="M14 10h20l-2 10c-1 5-5 8-8 8s-7-3-8-8z" fill="#f59e0b" stroke="#fef08a" stroke-width="1.8"/>
    <path d="M24 28v8M16 37h16" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/>
    <path d="M19 14c1 3 9 3 10 0" fill="#22c55e" stroke="#dcfce7" stroke-width="1.2"/>
  `,
  sovereign_scepter: `
    <path d="M12 37L31 18" stroke="#b45309" stroke-width="4" stroke-linecap="round"/>
    <circle cx="33" cy="15" r="7.5" fill="#9333ea" stroke="#f5d0fe" stroke-width="2"/>
    <polygon points="33,10 35,15 33,20 31,15" fill="#fde047"/>
  `,
  alchemist_bandolier: `
    <path d="M10 35L35 10" stroke="#78350f" stroke-width="7" stroke-linecap="round"/>
    <rect x="14" y="21" width="5" height="9" rx="2" fill="#ef4444" stroke="#fff" stroke-width="1.2"/>
    <rect x="22" y="14" width="5" height="9" rx="2" fill="#38bdf8" stroke="#fff" stroke-width="1.2"/>
    <rect x="29" y="8" width="5" height="9" rx="2" fill="#4ade80" stroke="#fff" stroke-width="1.2"/>
  `,
  elemental_prism: `
    <polygon points="24,7 40,36 8,36" fill="rgba(147,197,253,0.35)" stroke="#f8fafc" stroke-width="2.2"/>
    <line x1="24" y1="7" x2="24" y2="36" stroke="#fde047" stroke-width="1.5"/>
    <line x1="16" y1="22" x2="32" y2="22" stroke="#f87171" stroke-width="1.8"/>
    <circle cx="24" cy="24" r="3.2" fill="#a855f7"/>
  `,
  perpetual_hourglass: `
    <circle cx="24" cy="24" r="17" fill="#2e1065" stroke="#c084fc" stroke-width="2.2"/>
    <path d="M16 12h16l-6 12 6 12H16l6-12z" fill="#fde047" stroke="#f5f3ff" stroke-width="1.6"/>
    <path d="M24 24l0 8" stroke="#b45309" stroke-width="2"/>
    <path d="M12 24a12 12 0 0 1 24 0" fill="none" stroke="#a855f7" stroke-width="1.5" stroke-dasharray="3 2"/>
  `,
  fortress_mirror: `
    <path d="M13 10h22v14c0 9-11 15-11 15s-11-6-11-15z" fill="#94a3b8" stroke="#f8fafc" stroke-width="2"/>
    <path d="M18 17l12 12M30 17l-12 12" stroke="#38bdf8" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="24" cy="23" r="3.2" fill="#f8fafc"/>
  `,
  iron_bastion_seal: `
    <polygon points="24,7 38,15 38,31 24,41 10,31 10,15" fill="#334155" stroke="#e2e8f0" stroke-width="2.2"/>
    <path d="M17 16h14v9c0 6-7 10-7 10s-7-4-7-10z" fill="#64748b" stroke="#f8fafc" stroke-width="1.6"/>
    <circle cx="24" cy="24" r="2.6" fill="#fde047"/>
  `,
  echo_gauntlet: `
    <path d="M15 17l7-7 11 11-7 7z" fill="#92400e" stroke="#f59e0b" stroke-width="2"/>
    <path d="M11 33l10-10M18 37l10-10" stroke="#fde047" stroke-width="3" stroke-linecap="round"/>
    <circle cx="32" cy="14" r="4" fill="#ef4444" stroke="#fecaca" stroke-width="1.4"/>
  `,
  twin_tempo_charm: `
    <circle cx="17" cy="24" r="9" fill="#991b1b" stroke="#fca5a5" stroke-width="2"/>
    <circle cx="31" cy="24" r="9" fill="#1d4ed8" stroke="#93c5fd" stroke-width="2"/>
    <path d="M14 24h20" stroke="#fde047" stroke-width="2.5" stroke-linecap="round"/>
  `,
  elemental_conduit: `
    <circle cx="24" cy="24" r="15" fill="#0f172a" stroke="#38bdf8" stroke-width="2.2"/>
    <path d="M24 10c4 5 7 9 4 14-2 2-6 2-8 0-3-5 0-9 4-14z" fill="#fb923c"/>
    <path d="M14 31c5-4 15-4 20 0" stroke="#4ade80" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="24" cy="26" r="3.5" fill="#fde047"/>
  `,
  prismatic_catalyst_orb: `
    <circle cx="24" cy="24" r="15" fill="#312e81" stroke="#fde047" stroke-width="2.4"/>
    <polygon points="24,11 28,20 37,24 28,28 24,37 20,28 11,24 20,20" fill="#a855f7" stroke="#f8fafc" stroke-width="1.4"/>
    <circle cx="24" cy="24" r="4.2" fill="#38bdf8"/>
  `,
  gambler_pocketwatch: `
    <circle cx="24" cy="26" r="14" fill="#fef3c7" stroke="#d97706" stroke-width="3"/>
    <rect x="21" y="7" width="6" height="5" rx="1" fill="#d97706"/>
    <path d="M24 26v-7M24 26l5 3" stroke="#991b1b" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="24" cy="26" r="2" fill="#1f2937"/>
  `,
  aegis_of_thorns: `
    <path d="M12 10h24v14c0 9-12 15-12 15s-12-6-12-15z" fill="#14532d" stroke="#86efac" stroke-width="2"/>
    <path d="M8 15l5 3M40 15l-5 3M10 27l5-1M38 27l-5-1" stroke="#f43f5e" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="24" cy="22" r="4" fill="#fbbf24"/>
  `,
  core_of_four_elements: `
    <circle cx="24" cy="24" r="15" fill="#1e1b4b" stroke="#f59e0b" stroke-width="2.4"/>
    <circle cx="24" cy="14" r="4.5" fill="#ef4444"/>
    <circle cx="34" cy="24" r="4.5" fill="#3b82f6"/>
    <circle cx="24" cy="34" r="4.5" fill="#22c55e"/>
    <circle cx="14" cy="24" r="4.5" fill="#facc15"/>
    <circle cx="24" cy="24" r="4" fill="#f8fafc"/>
  `,

  // === CONSUMABLES (15) ===
  hourglass: `
    <path d="M14 9h20M14 39h20" stroke="#d97706" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M16 10h16l-6 14 6 14H16l6-14z" fill="#e0f2fe" stroke="#b45309" stroke-width="1.8"/>
    <polygon points="18,37 30,37 24,29" fill="#f59e0b"/>
  `,
  ruby_potion: `
    <rect x="20" y="7" width="8" height="6" rx="1.5" fill="#92400e"/>
    <path d="M20 13h8v4c5 3 8 8 8 13a12 12 0 0 1-24 0c0-5 3-10 8-13z" fill="#dc2626" stroke="#fecaca" stroke-width="2"/>
    <path d="M19 28h10M24 23v10" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
  `,
  bastion_scroll: `
    <rect x="12" y="10" width="24" height="28" rx="3" fill="#dbeafe" stroke="#1e40af" stroke-width="2"/>
    <path d="M19 18h10v7c0 5-5 8-5 8s-5-3-5-8z" fill="#2563eb" stroke="#93c5fd" stroke-width="1.4"/>
  `,
  shatter_hammer: `
    <path d="M11 37L27 21" stroke="#78350f" stroke-width="4" stroke-linecap="round"/>
    <rect x="21" y="9" width="17" height="11" rx="2" transform="rotate(45 29.5 14.5)" fill="#64748b" stroke="#f8fafc" stroke-width="1.8"/>
    <path d="M35 28l4 4M37 22l5 1" stroke="#facc15" stroke-width="2" stroke-linecap="round"/>
  `,
  element_infusion: `
    <rect x="12" y="9" width="24" height="30" rx="3" fill="#fef3c7" stroke="#b45309" stroke-width="2"/>
    <circle cx="20" cy="20" r="3.5" fill="#ef4444"/>
    <circle cx="28" cy="20" r="3.5" fill="#3b82f6"/>
    <circle cx="20" cy="28" r="3.5" fill="#22c55e"/>
    <circle cx="28" cy="28" r="3.5" fill="#eab308"/>
  `,
  alchemist_chisel: `
    <path d="M11 37l20-20" stroke="#92400e" stroke-width="4.5" stroke-linecap="round"/>
    <polygon points="29,15 39,9 33,19" fill="#cbd5e1" stroke="#475569" stroke-width="1.5"/>
    <rect x="9" y="10" width="12" height="12" rx="2" fill="#f6ebd4" stroke="#7c2d12" stroke-width="1.6"/>
    <circle cx="15" cy="16" r="2.2" fill="#7c2d12"/>
  `,
  prismatic_dye: `
    <path d="M15 20l13-11 9 11-13 11z" fill="#a855f7" stroke="#f5d0fe" stroke-width="1.8"/>
    <path d="M14 29c-3 4-4 8 0 10s6-3 4-7" fill="#f43f5e"/>
    <path d="M22 33c0 4 4 6 6 3s-1-6-4-5" fill="#38bdf8"/>
  `,
  arcane_bolt: `
    <rect x="12" y="10" width="24" height="28" rx="3" fill="#1e1b4b" stroke="#818cf8" stroke-width="2"/>
    <polygon points="27,13 18,25 24,25 21,35 31,22 25,22" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.2"/>
  `,
  shield_bash: `
    <path d="M12 13h16v11c0 7-8 12-8 12s-8-5-8-12z" fill="#1d4ed8" stroke="#bfdbfe" stroke-width="2"/>
    <path d="M27 24h12M34 19l5 5-5 5" stroke="#fbbf24" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  `,
  element_catalyst: `
    <polygon points="24,8 37,37 11,37" fill="#7e22ce" stroke="#e9d5ff" stroke-width="2"/>
    <rect x="20" y="6" width="8" height="4" rx="1" fill="#fbbf24"/>
    <circle cx="24" cy="27" r="5" fill="#38bdf8" opacity="0.85"/>
  `,
  breaker_seal: `
    <polygon points="24,8 38,16 38,32 24,40 10,32 10,16" fill="#7c2d12" stroke="#fdba74" stroke-width="2"/>
    <path d="M18 16l9 8-7 7 8 5" fill="none" stroke="#fef08a" stroke-width="2.5" stroke-linecap="round"/>
  `,
  phantom_die: `
    <polygon points="24,7 39,16 39,32 24,41 9,32 9,16" fill="#581c87" stroke="#d8b4fe" stroke-width="2.2"/>
    <circle cx="24" cy="24" r="3.5" fill="#f3e8ff"/>
    <circle cx="17" cy="18" r="2" fill="#c084fc"/>
    <circle cx="31" cy="30" r="2" fill="#c084fc"/>
  `,
  fireflask: `
    <circle cx="24" cy="27" r="12" fill="#b91c1c" stroke="#fed7aa" stroke-width="2"/>
    <rect x="21" y="9" width="6" height="6" rx="1" fill="#f59e0b"/>
    <path d="M24 5c2 2 5 2 5 5" fill="none" stroke="#fde047" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M24 19c3 4 4 7 1 11-3 2-6 0-5-4 1-2 2-4 4-7z" fill="#fb923c"/>
  `,
  element_overdrive: `
    <rect x="19" y="7" width="10" height="5" rx="1.5" fill="#f59e0b"/>
    <path d="M18 12h12l7 16a10 10 0 0 1-10 11h-6a10 10 0 0 1-10-11z" fill="#be123c" stroke="#fda4af" stroke-width="2"/>
    <polygon points="25,18 20,26 24,26 22,34 29,25 25,25" fill="#fde047"/>
  `,
  blood_pact: `
    <rect x="12" y="9" width="24" height="30" rx="3" fill="#450a0a" stroke="#f87171" stroke-width="2"/>
    <path d="M24 14c5 7 7 12 0 16s-5-9 0-16z" fill="#ef4444" stroke="#fecaca" stroke-width="1.3"/>
    <path d="M17 33h14" stroke="#fca5a5" stroke-width="1.8" stroke-linecap="round"/>
  `,
};

const FALLBACK_BODY = `
  <circle cx="24" cy="24" r="15" fill="#3a2316" stroke="#f2cb6f" stroke-width="2"/>
  <polygon points="24,12 29,24 24,36 19,24" fill="#f2cb6f"/>
`;

export function renderItemIconSvg(itemId        , className = 'item-icon-svg')         {
  const body = ITEM_SVG_BODIES[itemId] ?? FALLBACK_BODY;
  return `<svg class="${escapeHtml(className)}" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
}

export function renderIntentIconSvg(type                             )         {
  let body = '';
  switch (type) {
    case 'attack':
      body = `
        <path d="M6 18l9-9 3 3-9 9z" fill="#fecaca"/>
        <path d="M15 9l4-3-3 4z" fill="#fff"/>
        <path d="M4 20l5-5" stroke="#fde047" stroke-width="2.4" stroke-linecap="round"/>
      `;
      break;
    case 'multi_attack':
      body = `
        <path d="M5 19L19 5M19 19L5 5" stroke="#fca5a5" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M4 17l3 3M20 17l-3 3" stroke="#fde047" stroke-width="2.4" stroke-linecap="round"/>
      `;
      break;
    case 'shield':
      body = `
        <path d="M6 5h12v7c0 5-6 8-6 8s-6-3-6-8z" fill="#93c5fd" stroke="#1e3a8a" stroke-width="1.8"/>
        <path d="M12 6v12" stroke="#f8fafc" stroke-width="1.4"/>
      `;
      break;
    case 'damage_reduction':
      body = `
        <polygon points="12,3 20,8 20,16 12,21 4,16 4,8" fill="#a78bfa" stroke="#ede9fe" stroke-width="1.8"/>
        <circle cx="12" cy="12" r="3.5" fill="#4c1d95"/>
      `;
      break;
    case 'buff_attack':
      body = `
        <path d="M12 4l7 7h-4v9H9v-9H5z" fill="#fb923c" stroke="#fef08a" stroke-width="1.5"/>
      `;
      break;
    case 'summon_totem':
      body = `
        <polygon points="12,3 20,12 12,21 4,12" fill="#c084fc" stroke="#fef08a" stroke-width="1.5"/>
        <circle cx="12" cy="12" r="3" fill="#fef08a"/>
      `;
      break;
    case 'stunned':
      body = `
        <polygon points="12,3 14,9 20,10 15,14 16,20 12,17 8,20 9,14 4,10 10,9" fill="#fde047"/>
      `;
      break;
  }
  return `<svg class="intent-icon-svg" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
}

export function renderShopSceneSvg()         {
  return `
    <svg class="scene-banner-svg" viewBox="0 0 180 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="8" y="22" width="164" height="36" rx="4" fill="#3a2112" stroke="#b98332" stroke-width="2"/>
      <path d="M4 22L16 6h148l12 16z" fill="#991b1b" stroke="#f2c44e" stroke-width="2"/>
      <path d="M26 6l-6 16M52 6l-3 16M78 6l-1 16M104 6l1 16M130 6l3 16M156 6l6 16" stroke="#fef3c7" stroke-width="3.5" opacity="0.72"/>
      <circle cx="34" cy="34" r="6" fill="#fde047" opacity="0.85"/>
      <circle cx="146" cy="34" r="6" fill="#fde047" opacity="0.85"/>
      <rect x="52" y="34" width="76" height="20" rx="3" fill="#5b341b" stroke="#c7933b" stroke-width="1.5"/>
      <circle cx="70" cy="44" r="5" fill="#dc2626" stroke="#fecaca" stroke-width="1"/>
      <circle cx="90" cy="44" r="5" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1"/>
      <polygon points="110,38 115,44 110,50 105,44" fill="#facc15"/>
    </svg>
  `;
}

export function renderRestHearthSvg()         {
  return `
    <svg class="scene-banner-svg" viewBox="0 0 180 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M16 58V22c0-10 10-16 24-16h100c14 0 24 6 24 16v36z" fill="#2c1a11" stroke="#c7933b" stroke-width="2"/>
      <path d="M56 58V28c0-10 8-16 18-16h32c10 0 18 6 18 16v30z" fill="#140b06" stroke="#7c5024" stroke-width="2"/>
      <path d="M84 54c-10 0-16-8-12-18 3 4 6 4 7 0 2-7 8-12 12-18 6 8 11 15 9 24-1 8-7 12-16 12z" fill="#ef4444"/>
      <path d="M88 54c-6 0-9-5-6-11 2 2 4 2 5 0 2-4 5-7 7-11 3 5 5 10 4 15-1 5-4 7-10 7z" fill="#fde047"/>
      <rect x="24" y="38" width="22" height="12" rx="3" fill="#475569" stroke="#cbd5e1" stroke-width="1.5"/>
      <path d="M22 36h26l-4 6H26z" fill="#64748b"/>
      <circle cx="144" cy="44" r="10" fill="#1e293b" stroke="#94a3b8" stroke-width="1.8"/>
      <path d="M138 40c4-3 8-3 12 0" stroke="#4ade80" stroke-width="2.5" stroke-linecap="round"/>
    </svg>
  `;
}
