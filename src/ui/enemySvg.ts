import type { EnemyElement } from '../engine/types';

const ELEMENT_AURA: Record<EnemyElement, { primary: string; secondary: string; glow: string }> = {
  fire: { primary: '#d94826', secondary: '#fbbf24', glow: 'rgba(217,72,38,0.28)' },
  water: { primary: '#2563eb', secondary: '#7dd3fc', glow: 'rgba(37,99,235,0.28)' },
  wood: { primary: '#15803d', secondary: '#86efac', glow: 'rgba(21,128,61,0.28)' },
  undead: { primary: '#6d4c7d', secondary: '#cbd5e1', glow: 'rgba(109,76,125,0.28)' },
};

export function renderEnemySvg(artworkId: string, element: EnemyElement): string {
  const pal = ELEMENT_AURA[element];
  let creature = '';

  switch (artworkId) {
    case 'goblin':
      creature = `
        <path d="M26 70 Q50 54 74 70 L80 94 L20 94 Z" fill="#4b3621" stroke="#1e140c" stroke-width="2.5" />
        <path d="M20 44 L36 38 L34 52 Z" fill="#5c8a3c" stroke="#1e140c" stroke-width="2" />
        <path d="M80 44 L64 38 L66 52 Z" fill="#5c8a3c" stroke="#1e140c" stroke-width="2" />
        <circle cx="50" cy="46" r="18" fill="#6ca147" stroke="#1e140c" stroke-width="2.5" />
        <circle cx="43" cy="44" r="3" fill="#fde047" />
        <circle cx="57" cy="44" r="3" fill="#fde047" />
        <path d="M42 54 Q50 58 58 54" stroke="#1e140c" stroke-width="2.5" fill="none" />
        <path d="M74 62 L88 40 L84 68 Z" fill="#cbd5e1" stroke="#334155" stroke-width="2" />
      `;
      break;
    case 'skeleton':
      creature = `
        <path d="M32 68 L68 68 L72 95 L28 95 Z" fill="#2f2a33" stroke="#111" stroke-width="2.5" />
        <circle cx="50" cy="40" r="16" fill="#ece4d0" stroke="#2c241b" stroke-width="2.5" />
        <circle cx="44" cy="39" r="3.5" fill="#1f1624" />
        <circle cx="56" cy="39" r="3.5" fill="#1f1624" />
        <circle cx="44" cy="39" r="1.4" fill="#c084fc" />
        <circle cx="56" cy="39" r="1.4" fill="#c084fc" />
        <rect x="43" y="50" width="14" height="6" rx="2" fill="#d6cbb2" stroke="#2c241b" stroke-width="1.8" />
        <path d="M18 32 Q10 55 18 82" stroke="#8b5a2b" stroke-width="4" fill="none" />
        <line x1="18" y1="32" x2="18" y2="82" stroke="#e5e7eb" stroke-width="1.5" />
      `;
      break;
    case 'brute':
      creature = `
        <rect x="22" y="48" width="56" height="46" rx="14" fill="#7c3a25" stroke="#1f0d08" stroke-width="2.5" />
        <circle cx="50" cy="36" r="17" fill="#9a4b2d" stroke="#1f0d08" stroke-width="2.5" />
        <path d="M40 42 L44 35 L48 42 M52 42 L56 35 L60 42" fill="#fef3c7" stroke="#1f0d08" stroke-width="1.5" />
        <circle cx="43" cy="31" r="2.8" fill="#fca5a5" />
        <circle cx="57" cy="31" r="2.8" fill="#fca5a5" />
        <rect x="74" y="34" width="10" height="46" rx="4" fill="#573a25" stroke="#1f0d08" stroke-width="2" />
      `;
      break;
    case 'mimic':
      creature = `
        <rect x="20" y="54" width="60" height="36" rx="6" fill="#78421b" stroke="#221004" stroke-width="2.5" />
        <path d="M18 52 L24 26 L76 26 L82 52 Z" fill="#965622" stroke="#221004" stroke-width="2.5" />
        <rect x="20" y="50" width="60" height="7" fill="#d4a02c" stroke="#221004" stroke-width="2" />
        <path d="M26 52 L32 61 L38 52 L44 61 L50 52 L56 61 L62 52 L68 61 L74 52" fill="#fffbeb" stroke="#1f160c" stroke-width="1.5" />
        <circle cx="40" cy="40" r="4" fill="#38bdf8" />
        <circle cx="60" cy="40" r="4" fill="#38bdf8" />
      `;
      break;
    case 'hound':
      creature = `
        <ellipse cx="52" cy="66" rx="25" ry="15" fill="#6b1d1d" stroke="#1f0909" stroke-width="2.5" />
        <path d="M24 44 L30 28 L40 42 L50 28 L52 46 Z" fill="#882424" stroke="#1f0909" stroke-width="2" />
        <circle cx="37" cy="48" r="13" fill="#7f1d1d" stroke="#1f0909" stroke-width="2.5" />
        <circle cx="33" cy="46" r="2.8" fill="#fde047" />
        <path d="M24 54 L36 58 L30 62 Z" fill="#fecaca" />
      `;
      break;
    case 'croupier':
      creature = `
        <path d="M20 94 L32 54 L68 54 L80 94 Z" fill="#1f1b24" stroke="#d4af37" stroke-width="2.5" />
        <rect x="34" y="18" width="32" height="18" fill="#18141c" stroke="#d4af37" stroke-width="2" />
        <rect x="26" y="34" width="48" height="5" rx="2" fill="#2c2432" stroke="#d4af37" stroke-width="1.8" />
        <circle cx="50" cy="47" r="13" fill="#d8d0c5" stroke="#18141c" stroke-width="2" />
        <circle cx="45" cy="45" r="2.6" fill="#dc2626" />
        <circle cx="55" cy="45" r="2.6" fill="#dc2626" />
        <polygon points="82,42 92,48 82,58 72,48" fill="#18141c" stroke="#facc15" stroke-width="2" />
      `;
      break;
    case 'sentinel':
    case 'automaton':
      creature = `
        <circle cx="50" cy="52" r="26" fill="${artworkId === 'automaton' ? '#58422b' : '#7a3e24'}" stroke="#d4a02c" stroke-width="3" />
        <polygon points="50,24 72,40 64,72 36,72 28,40" fill="#2d2118" stroke="#f2cb6f" stroke-width="2" />
        <circle cx="50" cy="48" r="8" fill="${pal.secondary}" stroke="#1f130c" stroke-width="2" />
        <circle cx="50" cy="48" r="3" fill="#fff" />
      `;
      break;
    case 'alchemist':
    case 'hexer_water':
    case 'hexer_wood':
      creature = `
        <path d="M24 94 L38 48 L62 48 L76 94 Z" fill="${pal.primary}" stroke="#1a120c" stroke-width="2.5" />
        <path d="M32 48 L50 18 L68 48 Z" fill="#2d201a" stroke="#d4a02c" stroke-width="2" />
        <circle cx="44" cy="40" r="2.6" fill="#fef08a" />
        <circle cx="56" cy="40" r="2.6" fill="#fef08a" />
        <circle cx="78" cy="64" r="9" fill="${pal.secondary}" stroke="#1a120c" stroke-width="2" />
      `;
      break;
    case 'gargoyle':
    case 'gargoyle_fire':
      creature = `
        <path d="M12 42 L34 52 L28 72 Z M88 42 L66 52 L72 72 Z" fill="${pal.primary}" stroke="#171717" stroke-width="2" />
        <ellipse cx="50" cy="58" rx="18" ry="24" fill="#475569" stroke="#1e293b" stroke-width="2.5" />
        <circle cx="44" cy="45" r="3" fill="${pal.secondary}" />
        <circle cx="56" cy="45" r="3" fill="${pal.secondary}" />
      `;
      break;
    case 'wisp':
      creature = `
        <path d="M50 18 Q76 44 64 78 Q50 90 36 78 Q24 44 50 18 Z" fill="${pal.primary}" stroke="${pal.secondary}" stroke-width="2.5" />
        <circle cx="44" cy="52" r="3.5" fill="#fffbeb" />
        <circle cx="56" cy="52" r="3.5" fill="#fffbeb" />
      `;
      break;
    case 'juggernaut':
    case 'warden':
      creature = `
        <rect x="20" y="34" width="60" height="58" rx="10" fill="${pal.primary}" stroke="#e2b55a" stroke-width="3" />
        <rect x="34" y="20" width="32" height="24" rx="5" fill="#334155" stroke="#e2b55a" stroke-width="2.5" />
        <rect x="38" y="30" width="24" height="5" fill="${pal.secondary}" />
        <path d="M12 42 L26 42 L26 84 L12 76 Z" fill="#475569" stroke="#f2cb6f" stroke-width="2" />
      `;
      break;
    case 'reaper':
    case 'stalker':
      creature = `
        <path d="M22 94 L35 34 L65 34 L78 94 Z" fill="#1e1b2e" stroke="#a78bfa" stroke-width="2" />
        <circle cx="50" cy="36" r="14" fill="#0f0d18" stroke="#6d4c7d" stroke-width="2" />
        <circle cx="45" cy="36" r="2.8" fill="#f87171" />
        <circle cx="55" cy="36" r="2.8" fill="#f87171" />
        <path d="M74 22 Q94 34 84 64" stroke="#e2e8f0" stroke-width="4" fill="none" />
      `;
      break;
    case 'octavia':
      creature = `
        <circle cx="50" cy="48" r="38" fill="none" stroke="#f2cb6f" stroke-width="2" stroke-dasharray="6 4" />
        <path d="M24 94 L38 44 L62 44 L76 94 Z" fill="#31152b" stroke="#f2cb6f" stroke-width="2.5" />
        <polygon points="50,10 60,26 40,26" fill="#f2cb6f" />
        <circle cx="50" cy="36" r="14" fill="#f3e8d2" stroke="#2e1627" stroke-width="2" />
        <circle cx="45" cy="35" r="2.5" fill="#b91c1c" />
        <circle cx="55" cy="35" r="2.5" fill="#b91c1c" />
        <polygon points="16,42 26,34 26,50" fill="#c72c32" />
        <polygon points="84,42 74,34 74,50" fill="#1e63b8" />
      `;
      break;
    default:
      creature = `
        <polygon points="50,18 76,50 64,88 36,88 24,50" fill="${pal.primary}" stroke="#f2cb6f" stroke-width="2.5" />
        <circle cx="50" cy="52" r="11" fill="${pal.secondary}" />
      `;
  }

  return `
    <svg class="enemy-artwork-svg" viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <radialGradient id="aura_${artworkId}_${element}" cx="50%" cy="55%" r="48%">
          <stop offset="0%" stop-color="${pal.glow}" />
          <stop offset="100%" stop-color="rgba(0,0,0,0)" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="54" r="44" fill="url(#aura_${artworkId}_${element})" />
      <ellipse cx="50" cy="92" rx="30" ry="5" fill="rgba(0,0,0,0.45)" />
      ${creature}
    </svg>
  `;
}
