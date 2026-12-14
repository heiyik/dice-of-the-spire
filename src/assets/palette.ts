import type { EnemyElement, SuitColor, Tier } from '../engine/types';

export interface PaletteRamp {
  dark: string;
  mid: string;
  light: string;
  highlight: string;
  glow: string;
}

export interface ActBackdropPalette {
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  stoneDark: string;
  stoneMid: string;
  stoneLight: string;
  trimGold: string;
  tableTop: string;
  tableRim: string;
  tableFelt: string;
  particleColor: string;
  particleGlow: string;
}

export const HD2D_THEME = {
  outline: '#120b09',
  shadow: '#090507',
  ivoryParchment: {
    dark: '#cbb389',
    mid: '#f2e4c8',
    light: '#fff9eb',
    highlight: '#ffffff',
    glow: 'rgba(255, 244, 214, 0.36)',
  },
  silverSteel: {
    dark: '#475569',
    mid: '#94a3b8',
    light: '#e2e8f0',
    highlight: '#ffffff',
    glow: 'rgba(226, 232, 240, 0.45)',
  },
  brassGold: {
    dark: '#7c4d12',
    mid: '#c7933b',
    light: '#f3cb65',
    highlight: '#fff3b8',
    glow: 'rgba(243, 203, 101, 0.48)',
  },
  actBackdrops: {
    1: {
      skyTop: '#110906',
      skyMid: '#2a160c',
      skyBottom: '#422212',
      stoneDark: '#23130b',
      stoneMid: '#3a2013',
      stoneLight: '#5a3521',
      trimGold: '#c7933b',
      tableTop: '#331c10',
      tableRim: '#8a5b24',
      tableFelt: '#26140c',
      particleColor: '#fde047',
      particleGlow: '#ea580c',
    } as ActBackdropPalette,
    2: {
      skyTop: '#120706',
      skyMid: '#2c110d',
      skyBottom: '#4b1a11',
      stoneDark: '#1e100d',
      stoneMid: '#381d18',
      stoneLight: '#5c2e22',
      trimGold: '#e09b38',
      tableTop: '#241816',
      tableRim: '#a36429',
      tableFelt: '#1b1110',
      particleColor: '#fb923c',
      particleGlow: '#dc2626',
    } as ActBackdropPalette,
    3: {
      skyTop: '#070412',
      skyMid: '#180d31',
      skyBottom: '#2d1857',
      stoneDark: '#110922',
      stoneMid: '#22143f',
      stoneLight: '#3c2569',
      trimGold: '#eab308',
      tableTop: '#150e28',
      tableRim: '#7e5bef',
      tableFelt: '#110921',
      particleColor: '#f5d0fe',
      particleGlow: '#818cf8',
    } as ActBackdropPalette,
  } as Record<1 | 2 | 3, ActBackdropPalette>,

  suits: {
    ruby: {
      dark: '#6e1118',
      mid: '#c72c32',
      light: '#ef5b56',
      highlight: '#ffd0c7',
      glow: 'rgba(239, 68, 68, 0.45)',
    },
    sapphire: {
      dark: '#0e2c5c',
      mid: '#1e63b8',
      light: '#4f9ef2',
      highlight: '#cde9ff',
      glow: 'rgba(59, 130, 246, 0.45)',
    },
    emerald: {
      dark: '#0c3f26',
      mid: '#1a8b52',
      light: '#3ec77c',
      highlight: '#cbfce0',
      glow: 'rgba(34, 197, 94, 0.45)',
    },
    topaz: {
      dark: '#6a4107',
      mid: '#d49017',
      light: '#f7c43e',
      highlight: '#fff6b3',
      glow: 'rgba(250, 204, 21, 0.5)',
    },
  } as Record<SuitColor, PaletteRamp>,

  tiers: {
    0: {
      baseA: '#f5ebd6',
      baseB: '#ecdec1',
      frameOuter: '#5b432c',
      frameInner: '#b59268',
      corner: '#8b6a44',
      pipTone: '#2c1b10',
    },
    1: {
      baseA: '#efe0be',
      baseB: '#e3cf9f',
      frameOuter: '#6e4219',
      frameInner: '#cd8746',
      corner: '#a86327',
      pipTone: '#382010',
    },
    2: {
      baseA: '#e4eff9',
      baseB: '#cfe1f2',
      frameOuter: '#274566',
      frameInner: '#6fa4d8',
      corner: '#38bdf8',
      pipTone: '#132742',
    },
    3: {
      baseA: '#eadbf7',
      baseB: '#d7bef0',
      frameOuter: '#4c1d6b',
      frameInner: '#e3b342',
      corner: '#a855f7',
      pipTone: '#25103a',
    },
    4: {
      baseA: '#2a1d32',
      baseB: '#1d1324',
      frameOuter: '#f5c447',
      frameInner: '#d9384a',
      corner: '#fef08a',
      pipTone: '#fff6d1',
    },
  } as Record<
    Tier | 0,
    {
      baseA: string;
      baseB: string;
      frameOuter: string;
      frameInner: string;
      corner: string;
      pipTone: string;
    }
  >,

  elements: {
    fire: { primary: '#dc4a24', secondary: '#fbbf24', dark: '#6d170b', glow: 'rgba(239, 68, 68, 0.42)' },
    water: { primary: '#2563eb', secondary: '#7dd3fc', dark: '#112a63', glow: 'rgba(56, 189, 248, 0.42)' },
    wood: { primary: '#15803d', secondary: '#86efac', dark: '#0c3b1e', glow: 'rgba(74, 222, 128, 0.4)' },
    light: { primary: '#eab308', secondary: '#fef08a', dark: '#713f12', glow: 'rgba(253, 224, 71, 0.48)' },
    undead: { primary: '#7e5596', secondary: '#e2e8f0', dark: '#2a1a38', glow: 'rgba(167, 139, 250, 0.42)' },
  } as Record<EnemyElement | 'light', { primary: string; secondary: string; dark: string; glow: string }>,

  statuses: {
    attack_bonus: '#f97316',
    damage_reduction: '#60a5fa',
    vulnerable: '#a855f7',
    weak: '#94a3b8',
    stunned: '#fde047',
    charged: '#facc15',
    combo: '#fb923c',
    elem_combo: '#38bdf8',
    infused: '#f472b6',
    shield: '#e2e8f0',
    heal: '#4ade80',
    gold: '#fbbf24',
    reroll: '#93c5fd',
    stage: '#c4b5fd',
    boss_curse: '#ef4444',
  },
};

export function shadeHex(hex: string, factor: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const r = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * factor)));
  const b = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * factor)));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

export function rgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
