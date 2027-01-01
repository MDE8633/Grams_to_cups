import { US_CUP_ML } from '../data/ingredients';

export type CupStandardId = 'us' | 'us_legal' | 'metric' | 'uk';

export interface CupStandard {
  id: CupStandardId;
  label: string;
  shortLabel: string;
  volumeMl: number;
  region: string;
  fluidOzNote: string;
  description: string;
}

export const CUP_STANDARDS: CupStandard[] = [
  {
    id: 'us',
    label: 'US Customary',
    shortLabel: 'US Cup',
    volumeMl: US_CUP_ML,
    region: 'United States',
    fluidOzNote: '8 US fl oz',
    description: 'Standard cup used in American cookbooks, baking blogs, and measuring cup sets.',
  },
  {
    id: 'metric',
    label: 'Metric Cup',
    shortLabel: 'Metric',
    volumeMl: 250,
    region: 'Australia, Canada, NZ, SA',
    fluidOzNote: '250 mL exact',
    description: 'Clean round 250 mL volume standard used widely in Commonwealth baking recipes.',
  },
  {
    id: 'us_legal',
    label: 'US Legal',
    shortLabel: 'US Legal',
    volumeMl: 240,
    region: 'US Nutrition Labels',
    fluidOzNote: '240 mL exact',
    description: 'Official FDA cup volume used for serving sizes on packaged food nutrition labels.',
  },
  {
    id: 'uk',
    label: 'UK Imperial',
    shortLabel: 'UK Cup',
    volumeMl: 284.130625,
    region: 'United Kingdom (traditional)',
    fluidOzNote: '10 imp fl oz',
    description: 'Traditional British imperial breakfast cup (half an imperial pint).',
  },
];

export function getCupStandard(id: CupStandardId): CupStandard {
  return CUP_STANDARDS.find((s) => s.id === id) ?? CUP_STANDARDS[0];
}

export function gramsPerCupForStandard(gramsPerUsCup: number, standardId: CupStandardId): number {
  const std = getCupStandard(standardId);
  return (gramsPerUsCup / US_CUP_ML) * std.volumeMl;
}

export interface ConversionResult {
  grams: number;
  cups: number;
  tablespoons: number;
  teaspoons: number;
  milliliters: number;
  ounces: number;
  pounds: number;
  gramsPerCup: number;
  densityGPerMl: number;
  practicalFraction: string;
  exactFractionLabel: string;
}

/**
 * Formats a cup quantity into the cleanest real-world kitchen measurement
 * using standard nested cup fractions plus leftover tablespoons/teaspoons when helpful.
 */
const COMMON_FRACTIONS: Array<{ value: number; symbol: string }> = [
  { value: 0, symbol: '' },
  { value: 1 / 8, symbol: '⅛' },
  { value: 1 / 4, symbol: '¼' },
  { value: 1 / 3, symbol: '⅓' },
  { value: 1 / 2, symbol: '½' },
  { value: 2 / 3, symbol: '⅔' },
  { value: 3 / 4, symbol: '¾' },
  { value: 1, symbol: '1' },
];

export function formatKitchenCupFraction(cups: number): string {
  if (!Number.isFinite(cups) || cups <= 0) return '0 cups';

  if (cups < 0.0625) {
    // Under 1/16 cup: show tablespoons or teaspoons
    const tbsp = cups * 16;
    if (tbsp >= 0.75) {
      const roundedTbsp = Math.round(tbsp * 4) / 4;
      return `${formatCleanDecimal(roundedTbsp, 2)} tbsp`;
    }
    const tsp = cups * 48;
    const roundedTsp = Math.round(tsp * 4) / 4;
    return `${formatCleanDecimal(roundedTsp, 2)} tsp`;
  }

  const whole = Math.floor(cups);
  const remainder = cups - whole;

  let bestFrac = COMMON_FRACTIONS[0];
  let minDiff = Infinity;
  for (const frac of COMMON_FRACTIONS) {
    const diff = Math.abs(remainder - frac.value);
    if (diff < minDiff) {
      minDiff = diff;
      bestFrac = frac;
    }
  }

  let finalWhole = whole;
  let fracSymbol = bestFrac.symbol;

  if (bestFrac.value === 1) {
    finalWhole += 1;
    fracSymbol = '';
  }

  // If rounding error is greater than ~0.5 tbsp (0.03 cup), append + tbsp or − tbsp note
  const roundedCups = finalWhole + (bestFrac.value === 1 ? 0 : bestFrac.value);
  const diffTbsp = (cups - roundedCups) * 16;
  const roundedDiffTbsp = Math.round(diffTbsp * 2) / 2;

  const baseNumber =
    finalWhole > 0 && fracSymbol
      ? `${finalWhole} ${fracSymbol}`
      : finalWhole > 0
      ? `${finalWhole}`
      : fracSymbol || '0';

  const unit = finalWhole === 0 || (finalWhole === 1 && !fracSymbol) ? 'cup' : 'cups';

  if (Math.abs(roundedDiffTbsp) >= 0.5 && cups >= 0.125 && cups < 10) {
    const sign = roundedDiffTbsp > 0 ? '+' : '−';
    return `${baseNumber} ${unit} ${sign} ${formatCleanDecimal(Math.abs(roundedDiffTbsp), 1)} tbsp`;
  }

  return `${baseNumber} ${unit}`;
}

export function formatSimpleFraction(cups: number): string {
  if (!Number.isFinite(cups) || cups <= 0) return '0';
  const whole = Math.floor(cups);
  const remainder = cups - whole;

  let bestFrac = COMMON_FRACTIONS[0];
  let minDiff = Infinity;
  for (const frac of COMMON_FRACTIONS) {
    const diff = Math.abs(remainder - frac.value);
    if (diff < minDiff) {
      minDiff = diff;
      bestFrac = frac;
    }
  }

  let finalWhole = whole;
  let fracSymbol = bestFrac.symbol;
  if (bestFrac.value === 1) {
    finalWhole += 1;
    fracSymbol = '';
  }

  if (finalWhole > 0 && fracSymbol) return `${finalWhole} ${fracSymbol}`;
  if (finalWhole > 0) return `${finalWhole}`;
  return fracSymbol || formatCleanDecimal(cups, 2);
}

export function formatCleanDecimal(val: number, maxDecimals = 2): string {
  if (!Number.isFinite(val)) return '0';
  if (val === 0) return '0';
  if (Math.abs(val) >= 1000) {
    return val.toLocaleString('en-US', {
      maximumFractionDigits: Math.min(maxDecimals, 1),
    });
  }
  const fixed = val.toFixed(maxDecimals);
  return fixed.replace(/\.?0+$/, '');
}

export function computeConversionFromGrams(
  grams: number,
  gramsPerUsCup: number,
  standardId: CupStandardId
): ConversionResult {
  const safeGrams = Math.max(0, Number.isFinite(grams) ? grams : 0);
  const std = getCupStandard(standardId);
  const densityGPerMl = gramsPerUsCup / US_CUP_ML;
  const gramsPerCup = densityGPerMl * std.volumeMl;
  const cups = gramsPerCup > 0 ? safeGrams / gramsPerCup : 0;
  const milliliters = densityGPerMl > 0 ? safeGrams / densityGPerMl : 0;
  // Standard culinary ratios: 1 cup = 16 tbsp = 48 tsp within the selected cup standard
  const tablespoons = cups * 16;
  const teaspoons = cups * 48;
  const ounces = safeGrams / 28.349523125;
  const pounds = safeGrams / 453.59237;

  return {
    grams: safeGrams,
    cups,
    tablespoons,
    teaspoons,
    milliliters,
    ounces,
    pounds,
    gramsPerCup,
    densityGPerMl,
    practicalFraction: formatKitchenCupFraction(cups),
    exactFractionLabel: formatSimpleFraction(cups),
  };
}

export function computeConversionFromCups(
  cups: number,
  gramsPerUsCup: number,
  standardId: CupStandardId
): ConversionResult {
  const safeCups = Math.max(0, Number.isFinite(cups) ? cups : 0);
  const gramsPerCup = gramsPerCupForStandard(gramsPerUsCup, standardId);
  const grams = safeCups * gramsPerCup;
  return computeConversionFromGrams(grams, gramsPerUsCup, standardId);
}
