import type { GamePhase } from '../engine/types';

function renderAct1Cellar(): string {
  return `
    <defs>
      <radialGradient id="bg-a1-glow" cx="50%" cy="35%" r="65%">
        <stop offset="0%" stop-color="#5a341c" stop-opacity="0.72"/>
        <stop offset="55%" stop-color="#2b170d" stop-opacity="0.92"/>
        <stop offset="100%" stop-color="#130a06" stop-opacity="1"/>
      </radialGradient>
      <radialGradient id="torch-l" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#fbbf24" stop-opacity="0.55"/>
        <stop offset="60%" stop-color="#ea580c" stop-opacity="0.18"/>
        <stop offset="100%" stop-color="#ea580c" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#bg-a1-glow)"/>
    <!-- Stone Vault Arches -->
    <path d="M90 720 V230 Q320 60 550 230 V720" fill="none" stroke="#472b19" stroke-width="28" opacity="0.55"/>
    <path d="M730 720 V230 Q960 60 1190 230 V720" fill="none" stroke="#472b19" stroke-width="28" opacity="0.55"/>
    <path d="M360 720 V190 Q640 -20 920 190 V720" fill="none" stroke="#5d3820" stroke-width="34" opacity="0.45"/>
    <!-- Wooden Ceiling Beams -->
    <rect x="0" y="34" width="1280" height="22" fill="#2c170d" opacity="0.75"/>
    <rect x="180" y="0" width="26" height="720" fill="#24130a" opacity="0.65"/>
    <rect x="1074" y="0" width="26" height="720" fill="#24130a" opacity="0.65"/>
    <!-- Cellar Barrels (Left & Right Silhouettes) -->
    <g opacity="0.52" fill="#3a2011" stroke="#6e4122" stroke-width="2">
      <ellipse cx="95" cy="560" rx="56" ry="74"/>
      <ellipse cx="178" cy="595" rx="48" ry="62"/>
      <ellipse cx="1185" cy="560" rx="56" ry="74"/>
      <ellipse cx="1102" cy="595" rx="48" ry="62"/>
    </g>
    <!-- Torch Sconces & Flame Glow -->
    <circle cx="193" cy="240" r="145" fill="url(#torch-l)"/>
    <circle cx="1087" cy="240" r="145" fill="url(#torch-l)"/>
    <path d="M193 215 Q204 232 193 248 Q182 232 193 215 Z" fill="#fde047"/>
    <path d="M1087 215 Q1098 232 1087 248 Q1076 232 1087 215 Z" fill="#fde047"/>
  `;
}

function renderAct2Forge(): string {
  return `
    <defs>
      <radialGradient id="bg-a2-glow" cx="50%" cy="40%" r="70%">
        <stop offset="0%" stop-color="#6b2718" stop-opacity="0.75"/>
        <stop offset="55%" stop-color="#31130e" stop-opacity="0.94"/>
        <stop offset="100%" stop-color="#140806" stop-opacity="1"/>
      </radialGradient>
      <linearGradient id="lava-flow" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#f97316" stop-opacity="0.65"/>
        <stop offset="100%" stop-color="#dc2626" stop-opacity="0.2"/>
      </linearGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#bg-a2-glow)"/>
    <!-- Industrial Forge Arches & Gears -->
    <circle cx="160" cy="180" r="110" fill="none" stroke="#7c3e26" stroke-width="18" stroke-dasharray="22 14" opacity="0.35"/>
    <circle cx="1120" cy="180" r="110" fill="none" stroke="#7c3e26" stroke-width="18" stroke-dasharray="22 14" opacity="0.35"/>
    <path d="M240 720 L310 140 L970 140 L1040 720" fill="none" stroke="#532519" stroke-width="24" opacity="0.5"/>
    <!-- Molten Magma Channels -->
    <path d="M90 720 C115 520 85 360 120 180" fill="none" stroke="url(#lava-flow)" stroke-width="14" stroke-linecap="round"/>
    <path d="M1190 720 C1165 520 1195 360 1160 180" fill="none" stroke="url(#lava-flow)" stroke-width="14" stroke-linecap="round"/>
    <!-- Hanging Iron Chains -->
    <line x1="275" y1="0" x2="275" y2="210" stroke="#78350f" stroke-width="6" stroke-dasharray="14 6" opacity="0.55"/>
    <line x1="1005" y1="0" x2="1005" y2="210" stroke="#78350f" stroke-width="6" stroke-dasharray="14 6" opacity="0.55"/>
    <!-- Rising Embers -->
    <g fill="#fb923c" opacity="0.65">
      <circle cx="150" cy="340" r="4"/>
      <circle cx="240" cy="480" r="3"/>
      <circle cx="1050" cy="410" r="4"/>
      <circle cx="1130" cy="290" r="3"/>
      <circle cx="640" cy="90" r="3.5"/>
      <circle cx="520" cy="140" r="2.5"/>
      <circle cx="770" cy="125" r="2.5"/>
    </g>
  `;
}

function renderAct3Tower(): string {
  return `
    <defs>
      <radialGradient id="bg-a3-glow" cx="50%" cy="32%" r="72%">
        <stop offset="0%" stop-color="#3b1d6a" stop-opacity="0.82"/>
        <stop offset="55%" stop-color="#1b1035" stop-opacity="0.95"/>
        <stop offset="100%" stop-color="#0b0616" stop-opacity="1"/>
      </radialGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#bg-a3-glow)"/>
    <!-- Giant Astral Astrolabe Rings -->
    <circle cx="640" cy="280" r="255" fill="none" stroke="#c084fc" stroke-width="2" opacity="0.28" stroke-dasharray="12 8"/>
    <circle cx="640" cy="280" r="210" fill="none" stroke="#facc15" stroke-width="2.5" opacity="0.24"/>
    <circle cx="640" cy="280" r="150" fill="none" stroke="#818cf8" stroke-width="2" opacity="0.25" stroke-dasharray="6 10"/>
    <!-- Obsidian Spire Columns -->
    <rect x="75" y="0" width="54" height="720" fill="#120922" opacity="0.72"/>
    <rect x="1151" y="0" width="54" height="720" fill="#120922" opacity="0.72"/>
    <path d="M129 60 L215 160 L215 720" fill="none" stroke="#4c1d95" stroke-width="4" opacity="0.45"/>
    <path d="M1151 60 L1065 160 L1065 720" fill="none" stroke="#4c1d95" stroke-width="4" opacity="0.45"/>
    <!-- Constellation Stars -->
    <g fill="#fef08a" opacity="0.7">
      <circle cx="290" cy="115" r="3"/>
      <circle cx="380" cy="180" r="2"/>
      <circle cx="940" cy="110" r="3"/>
      <circle cx="880" cy="190" r="2"/>
      <circle cx="480" cy="70" r="2.5"/>
      <circle cx="805" cy="78" r="2.5"/>
    </g>
  `;
}

function renderPhaseAccents(phase: GamePhase, isBoss: boolean): string {
  const parts: string[] = [];
  if (phase === 'shop') {
    parts.push(`
      <g opacity="0.45">
        <path d="M0 0 H1280 V58 Q1120 96 960 58 Q800 96 640 58 Q480 96 320 58 Q160 96 0 58 Z" fill="#7c2d12"/>
        <circle cx="145" cy="128" r="30" fill="#f59e0b" opacity="0.5"/>
        <circle cx="1135" cy="128" r="30" fill="#f59e0b" opacity="0.5"/>
      </g>
    `);
  } else if (phase === 'rest') {
    parts.push(`
      <radialGradient id="hearth-warm" cx="50%" cy="55%" r="55%">
        <stop offset="0%" stop-color="#f97316" stop-opacity="0.34"/>
        <stop offset="100%" stop-color="#f97316" stop-opacity="0"/>
      </radialGradient>
      <rect width="1280" height="720" fill="url(#hearth-warm)"/>
    `);
  }

  if (isBoss) {
    parts.push(`
      <g class="boss-bg-sigil">
        <circle cx="640" cy="190" r="165" fill="none" stroke="#ef4444" stroke-width="3" opacity="0.35" stroke-dasharray="16 8"/>
        <circle cx="640" cy="190" r="132" fill="none" stroke="#f59e0b" stroke-width="2" opacity="0.35"/>
      </g>
    `);
  }

  return parts.join('');
}

export function renderStageBackgroundSvg(act: 1 | 2 | 3, phase: GamePhase, isBoss: boolean): string {
  const baseScene = act === 1 ? renderAct1Cellar() : act === 2 ? renderAct2Forge() : renderAct3Tower();
  const accent = renderPhaseAccents(phase, isBoss);
  return `<svg class="stage-bg-svg" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${baseScene}${accent}</svg>`;
}
