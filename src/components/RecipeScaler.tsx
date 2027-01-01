import React, { useMemo, useState } from 'react';
import { Check, Copy, Printer, Trash2 } from 'lucide-react';
import {
  computeConversionFromGrams,
  formatCleanDecimal,
  getCupStandard,
  type CupStandardId,
} from '../utils/conversion';

export interface SavedRecipeItem {
  uid: string;
  ingredientId: string;
  name: string;
  gramsPerUsCup: number;
  baseGrams: number;
  standardId: CupStandardId;
}

interface RecipeScalerProps {
  items: SavedRecipeItem[];
  multiplier: number;
  onMultiplierChange: (val: number) => void;
  onRemoveItem: (uid: string) => void;
  onClearAll: () => void;
  onLoadPresetExample: () => void;
}

const SCALE_OPTIONS = [0.5, 1, 1.5, 2, 3];

export const RecipeScaler: React.FC<RecipeScalerProps> = ({
  items,
  multiplier,
  onMultiplierChange,
  onRemoveItem,
  onClearAll,
  onLoadPresetExample,
}) => {
  const [copied, setCopied] = useState(false);

  const computedRows = useMemo(() => {
    return items.map((item) => {
      const scaledGrams = item.baseGrams * multiplier;
      const result = computeConversionFromGrams(scaledGrams, item.gramsPerUsCup, item.standardId);
      const std = getCupStandard(item.standardId);
      return { item, scaledGrams, result, std };
    });
  }, [items, multiplier]);

  const totalGrams = useMemo(
    () => computedRows.reduce((sum, row) => sum + row.scaledGrams, 0),
    [computedRows]
  );

  const handleCopyRecipe = async () => {
    if (computedRows.length === 0) return;
    const lines = [
      `Grams to Cups Recipe Conversion (${formatCleanDecimal(multiplier, 2)}x scale)`,
      '----------------------------------------',
      ...computedRows.map(
        ({ item, scaledGrams, result, std }) =>
          `${item.name}: ${formatCleanDecimal(scaledGrams, 1)} g = ${result.practicalFraction} (${formatCleanDecimal(result.cups, 2)} ${std.shortLabel})`
      ),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  return (
    <section id="recipe-list" className="scroll-mt-20 border-t border-border-hairline py-14 md:py-16">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              Recipe Converter &amp; Scaler
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-ink-secondary sm:text-base">
              Save multiple converted ingredients here, scale your batch up or down, and print or copy a clean kitchen sheet. Saved automatically in your browser.
            </p>
          </div>

          {items.length > 0 && (
            <div className="no-print flex flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label="Recipe scale factor"
                className="inline-flex items-center gap-1 rounded-lg bg-surface p-1"
              >
                {SCALE_OPTIONS.map((factor) => (
                  <button
                    key={factor}
                    type="button"
                    onClick={() => onMultiplierChange(factor)}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-semibold tabular-nums transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      Math.abs(multiplier - factor) < 0.001
                        ? 'bg-white text-ink shadow-sm'
                        : 'text-ink-secondary hover:text-ink'
                    }`}
                  >
                    {factor}×
                  </button>
                ))}
                {!SCALE_OPTIONS.some((f) => Math.abs(multiplier - f) < 0.001) && (
                  <span className="rounded-md bg-white px-2.5 py-1.5 text-xs font-semibold text-accent shadow-sm tabular-nums whitespace-nowrap shrink-0">
                    {formatCleanDecimal(multiplier, 2)}×
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={handleCopyRecipe}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-border-strong bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:bg-surface transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-accent" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy List'}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-border-strong bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:bg-surface transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" />
                Print
              </button>
              <button
                type="button"
                onClick={onClearAll}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:text-red-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Clear
              </button>
            </div>
          )}
        </div>

        <div className="mt-8">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-between gap-4 rounded-xl border border-dashed border-border-strong bg-surface px-6 py-10 text-center sm:flex-row sm:text-left">
              <div>
                <p className="text-base font-medium text-ink">Your recipe list is empty</p>
                <p className="mt-1 text-sm text-ink-secondary">
                  Convert an ingredient above and click &ldquo;Add to Recipe List&rdquo;, or load a classic cookie batch to test scaling.
                </p>
              </div>
              <button
                type="button"
                onClick={onLoadPresetExample}
                className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-accent px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-hover whitespace-nowrap shrink-0 cursor-pointer"
              >
                Load Sample Recipe
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-border-hairline bg-white">
              <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border-hairline bg-surface text-xs font-semibold text-ink-secondary">
                    <th className="px-4 py-3">Ingredient</th>
                    <th className="px-4 py-3 text-right">Weight (g)</th>
                    <th className="px-4 py-3 text-right">Cups (Decimal)</th>
                    <th className="px-4 py-3">Kitchen Measure</th>
                    <th className="px-4 py-3 text-right">Oz / mL</th>
                    <th className="no-print w-12 px-4 py-3 text-right">
                      <span className="sr-only">Remove</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-hairline">
                  {computedRows.map(({ item, scaledGrams, result, std }) => (
                    <tr key={item.uid} className="hover:bg-surface/60 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-medium text-ink">{item.name}</div>
                        <div className="text-xs text-ink-muted">{std.shortLabel}</div>
                      </td>
                      <td className="px-4 py-3 text-right font-mono-tabular font-medium text-ink">
                        {formatCleanDecimal(scaledGrams, 1)} g
                      </td>
                      <td className="px-4 py-3 text-right font-mono-tabular text-ink-secondary">
                        {formatCleanDecimal(result.cups, 2)}
                      </td>
                      <td className="px-4 py-3 font-medium text-accent">
                        {result.practicalFraction}
                      </td>
                      <td className="px-4 py-3 text-right font-mono-tabular text-xs text-ink-muted">
                        {formatCleanDecimal(result.ounces, 1)} oz · {formatCleanDecimal(result.milliliters, 0)} mL
                      </td>
                      <td className="no-print px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.uid)}
                          aria-label={`Remove ${item.name}`}
                          className="rounded-md p-1.5 text-ink-muted hover:bg-surface-subtle hover:text-red-700 transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t border-border-strong bg-surface font-semibold">
                    <td className="px-4 py-3 text-ink">
                      Total Batch Weight ({formatCleanDecimal(multiplier, 2)}×)
                    </td>
                    <td className="px-4 py-3 text-right font-mono-tabular text-ink">
                      {formatCleanDecimal(totalGrams, 1)} g
                    </td>
                    <td colSpan={4} className="px-4 py-3 text-xs font-normal text-ink-muted">
                      {items.length} {items.length === 1 ? 'ingredient' : 'ingredients'} · {formatCleanDecimal(totalGrams / 28.3495, 1)} oz total
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
