import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import {
  getDensityGPerMl,
  INGREDIENT_CATEGORIES,
  INGREDIENTS,
  type IngredientCategory,
} from '../data/ingredients';
import { POPULAR_MATRIX_GRAMS, POPULAR_MATRIX_INGREDIENTS } from '../data/seoContent';
import {
  computeConversionFromGrams,
  formatCleanDecimal,
  getCupStandard,
  gramsPerCupForStandard,
  type CupStandardId,
} from '../utils/conversion';

interface ConversionChartProps {
  standardId: CupStandardId;
  onSelectPreset: (ingredientId: string, grams: number) => void;
}

export const ConversionChart: React.FC<ConversionChartProps> = ({
  standardId,
  onSelectPreset,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | IngredientCategory>('All');
  const [searchTerm, setSearchTerm] = useState('');

  const std = getCupStandard(standardId);

  const filteredIngredients = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return INGREDIENTS.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.aliases ?? []).some((a) => a.toLowerCase().includes(q))
      );
    });
  }, [selectedCategory, searchTerm]);

  const matrixIngredients = useMemo(() => {
    return POPULAR_MATRIX_INGREDIENTS.map((id) =>
      INGREDIENTS.find((item) => item.id === id)
    ).filter((item): item is NonNullable<typeof item> => Boolean(item));
  }, []);

  return (
    <section id="charts" className="scroll-mt-20 border-t border-border-hairline py-14 md:py-20">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* Popular Searches Quick Matrix */}
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Quick Grams to Cups Matrix
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-ink-secondary sm:text-base">
            Most-searched gram weights converted instantly to <strong className="font-semibold text-ink">{std.label}</strong> ({Math.round(std.volumeMl)} mL). Click any cell to load that exact measurement into the calculator.
          </p>

          <div className="mt-6 overflow-x-auto rounded-xl border border-border-hairline bg-white">
            <table className="w-full min-w-[780px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border-hairline bg-surface text-xs font-semibold text-ink-secondary">
                  <th className="sticky left-0 z-10 bg-surface px-4 py-3">Ingredient</th>
                  {POPULAR_MATRIX_GRAMS.map((grams) => (
                    <th key={grams} className="px-3 py-3 text-right font-mono-tabular">
                      {grams} g
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border-hairline">
                {matrixIngredients.map((item) => (
                  <tr key={item.id} className="hover:bg-surface/60 transition-colors">
                    <td className="sticky left-0 z-10 bg-white px-4 py-2.5 font-medium text-ink">
                      {item.name}
                    </td>
                    {POPULAR_MATRIX_GRAMS.map((grams) => {
                      const res = computeConversionFromGrams(grams, item.gramsPerUsCup, standardId);
                      return (
                        <td key={grams} className="p-0 text-right">
                          <button
                            type="button"
                            onClick={() => onSelectPreset(item.id, grams)}
                            className="w-full px-3 py-2.5 text-right font-mono-tabular text-xs text-ink-secondary transition-colors hover:bg-accent-soft hover:font-semibold hover:text-accent cursor-pointer"
                            title={`Load ${grams}g ${item.name} into converter`}
                          >
                            {formatCleanDecimal(res.cups, 2)} c
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Full Searchable Ingredient Density Chart */}
        <div className="mt-16">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h2 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                Complete Baking Conversion Chart
              </h2>
              <p className="mt-1.5 text-sm text-ink-secondary sm:text-base">
                Showing {filteredIngredients.length} of {INGREDIENTS.length} calibrated ingredients in{' '}
                <strong className="font-semibold text-ink">{std.label}</strong> ({Math.round(std.volumeMl)} mL).
              </p>
            </div>

            <div className="no-print relative w-full lg:max-w-xs">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filter chart (e.g. flour, oats, honey)"
                aria-label="Filter baking conversion chart"
                className="min-h-[42px] w-full rounded-lg border border-border-strong bg-white pl-9 pr-9 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus-visible:outline-2 focus-visible:outline-accent"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  aria-label="Clear filter"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-ink-muted hover:text-ink cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Interactive category filter bar */}
          <div
            role="tablist"
            aria-label="Ingredient category filters"
            className="no-print mt-5 flex flex-wrap gap-1.5"
          >
            {(['All', ...INGREDIENT_CATEGORIES] as const).map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-ink text-white'
                      : 'bg-surface text-ink-secondary hover:bg-surface-subtle hover:text-ink'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="mt-5 overflow-x-auto rounded-xl border border-border-hairline bg-white">
            <table className="w-full min-w-[720px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border-hairline bg-surface text-xs font-semibold text-ink-secondary">
                  <th className="px-4 py-3">Ingredient</th>
                  <th className="px-4 py-3 text-right">1 Cup (g)</th>
                  <th className="px-4 py-3 text-right">½ Cup (g)</th>
                  <th className="px-4 py-3 text-right">⅓ Cup (g)</th>
                  <th className="px-4 py-3 text-right">¼ Cup (g)</th>
                  <th className="px-4 py-3 text-right">1 Tbsp (g)</th>
                  <th className="px-4 py-3 text-right">Density</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-hairline">
                {filteredIngredients.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-sm text-ink-secondary">
                      No ingredients match &ldquo;{searchTerm}&rdquo;. Try clearing your filter.
                    </td>
                  </tr>
                ) : (
                  filteredIngredients.map((item) => {
                    const oneCup = gramsPerCupForStandard(item.gramsPerUsCup, standardId);
                    const density = getDensityGPerMl(item.gramsPerUsCup);
                    return (
                      <tr
                        key={item.id}
                        onClick={() => onSelectPreset(item.id, Math.round(oneCup))}
                        className="group cursor-pointer hover:bg-accent-soft/50 transition-colors"
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5 font-medium text-ink group-hover:text-accent">
                            <span>{item.name}</span>
                            <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
                          </div>
                          <div className="text-xs text-ink-muted">
                            {item.category}
                            {item.note ? ` · ${item.note}` : ''}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right font-mono-tabular font-semibold text-ink">
                          {formatCleanDecimal(oneCup, 1)} g
                        </td>
                        <td className="px-4 py-3 text-right font-mono-tabular text-ink-secondary">
                          {formatCleanDecimal(oneCup / 2, 1)} g
                        </td>
                        <td className="px-4 py-3 text-right font-mono-tabular text-ink-secondary">
                          {formatCleanDecimal(oneCup / 3, 1)} g
                        </td>
                        <td className="px-4 py-3 text-right font-mono-tabular text-ink-secondary">
                          {formatCleanDecimal(oneCup / 4, 1)} g
                        </td>
                        <td className="px-4 py-3 text-right font-mono-tabular text-ink-secondary">
                          {formatCleanDecimal(oneCup / 16, 1)} g
                        </td>
                        <td className="px-4 py-3 text-right font-mono-tabular text-xs text-ink-muted">
                          {formatCleanDecimal(density, 2)} g/mL
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};
