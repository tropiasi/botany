import type { HarvestUnit } from '../types';

export const formatTemp = (c: number, units: 'metric' | 'imperial') =>
  units === 'metric' ? `${c} °C` : `${Math.round((c * 9) / 5 + 32)} °F`;

/** Approximate weight in kg; "fruits" uses an average per-fruit weight. */
export const toKg = (qty: number, unit: HarvestUnit, avgFruitKg = 0.15) => {
  switch (unit) {
    case 'kg':
      return qty;
    case 'g':
      return qty / 1000;
    case 'lb':
      return qty * 0.4536;
    default:
      return qty * avgFruitKg;
  }
};

export const formatWeight = (kg: number, units: 'metric' | 'imperial') =>
  units === 'metric'
    ? kg >= 1
      ? `${kg.toFixed(1)} kg`
      : `${Math.round(kg * 1000)} g`
    : `${(kg / 0.4536).toFixed(1)} lb`;

/** Approximate average fresh weight of one fruit (kg), used to convert "fruits" to weight. */
const FRUIT_KG: Record<string, number> = {
  'dragon-fruit': 0.4, rambutan: 0.035, mangosteen: 0.08, lychee: 0.02, jabuticaba: 0.006, longan: 0.012, durian: 2,
  'passion-fruit': 0.05, starfruit: 0.12, cherimoya: 0.5, jackfruit: 10, mango: 0.35, papaya: 0.8, guava: 0.15, feijoa: 0.05,
  kiwano: 0.3, 'miracle-fruit': 0.002, salak: 0.07, soursop: 2, sapodilla: 0.15, 'mamey-sapote': 0.8, acerola: 0.005,
  tamarillo: 0.06, 'finger-lime': 0.015, 'black-sapote': 0.3, cacao: 0.5,
};

export const harvestKg = (h: { quantity: number; unit: HarvestUnit; speciesId: string }) =>
  toKg(h.quantity, h.unit, FRUIT_KG[h.speciesId] ?? 0.15);
