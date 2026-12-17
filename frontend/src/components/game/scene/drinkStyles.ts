import type { Locale } from '@/i18n/types';

export type GlassShape = 'pint' | 'highball' | 'wine' | 'shot' | 'water' | 'can';

export interface DrinkVisualSpec {
  code: string;
  shape: GlassShape;
  liquidColor: string;
  mixerColor?: string;
  foamColor?: string;
  ice?: boolean;
  mixable: boolean;
  defaultRatio: number;
  mixerName?: Record<Locale, string>;
  sips: number;
}

export const DRINK_SPECS: Record<string, DrinkVisualSpec> = {
  water: {
    code: 'water',
    shape: 'water',
    liquidColor: '#7be3ff',
    ice: true,
    mixable: false,
    defaultRatio: 0,
    sips: 3,
  },
  beer: {
    code: 'beer',
    shape: 'pint',
    liquidColor: '#f5a623',
    foamColor: '#fff8e7',
    mixable: false,
    defaultRatio: 100,
    sips: 5,
  },
  'white-wine': {
    code: 'white-wine',
    shape: 'wine',
    liquidColor: '#f2e8a7',
    mixerColor: '#dff7ff',
    mixable: true,
    defaultRatio: 50,
    mixerName: { es: 'Soda', en: 'Soda' },
    sips: 4,
  },
  'red-wine': {
    code: 'red-wine',
    shape: 'wine',
    liquidColor: '#6e0d25',
    mixerColor: '#26140c',
    mixable: true,
    defaultRatio: 50,
    mixerName: { es: 'Gaseosa', en: 'Soda' },
    sips: 4,
  },
  fernet: {
    code: 'fernet',
    shape: 'highball',
    liquidColor: '#1b0d07',
    mixerColor: '#3b1d0e',
    foamColor: '#c9a679',
    ice: true,
    mixable: true,
    defaultRatio: 30,
    mixerName: { es: 'Coca-Cola', en: 'Cola' },
    sips: 5,
  },
  vodka: {
    code: 'vodka',
    shape: 'shot',
    liquidColor: '#e8f6ff',
    mixerColor: '#ff9f1c',
    ice: true,
    mixable: true,
    defaultRatio: 35,
    mixerName: { es: 'Jugo / Speed', en: 'Juice / Mixer' },
    sips: 4,
  },
  'energy-drink': {
    code: 'energy-drink',
    shape: 'can',
    liquidColor: '#35e08a',
    mixable: false,
    defaultRatio: 0,
    sips: 4,
  },
};

export function isDrinkCode(code: string): boolean {
  return Boolean(DRINK_SPECS[code]);
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = Number.parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function getBlendedLiquidColor(code: string, mixRatio?: number): string {
  const spec = DRINK_SPECS[code];
  if (!spec) return '#38e8ff';
  if (!spec.mixable || !spec.mixerColor || typeof mixRatio !== 'number') {
    return spec.liquidColor;
  }
  const t = Math.max(0, Math.min(1, mixRatio / 100));
  const [r1, g1, b1] = hexToRgb(spec.mixerColor);
  const [r2, g2, b2] = hexToRgb(spec.liquidColor);
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const b = Math.round(b1 + (b2 - b1) * t);
  return `rgb(${r}, ${g}, ${b})`;
}
