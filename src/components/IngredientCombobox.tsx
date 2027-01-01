import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  INGREDIENT_CATEGORIES,
  INGREDIENTS,
  type Ingredient,
} from '../data/ingredients';
import { formatCleanDecimal, gramsPerCupForStandard, type CupStandardId } from '../utils/conversion';

interface IngredientComboboxProps {
  selectedId: string;
  isCustom: boolean;
  customDensity: number;
  standardId: CupStandardId;
  onSelectIngredient: (id: string) => void;
  onToggleCustom: () => void;
}

export const IngredientCombobox: React.FC<IngredientComboboxProps> = ({
  selectedId,
  isCustom,
  customDensity,
  standardId,
  onSelectIngredient,
  onToggleCustom,
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selectedIngredient = useMemo(
    () => INGREDIENTS.find((item) => item.id === selectedId) ?? INGREDIENTS[0],
    [selectedId]
  );

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  useEffect(() => {
    if (open) {
      const id = window.setTimeout(() => searchInputRef.current?.focus(), 30);
      return () => window.clearTimeout(id);
    }
    setQuery('');
  }, [open]);

  const filteredByCategory = useMemo(() => {
    const q = query.trim().toLowerCase();
    const groups: Array<{ category: string; items: Ingredient[] }> = [];

    for (const category of INGREDIENT_CATEGORIES) {
      const items = INGREDIENTS.filter((item) => {
        if (item.category !== category) return false;
        if (!q) return true;
        return (
          item.name.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          (item.aliases ?? []).some((alias) => alias.toLowerCase().includes(q))
        );
      });
      if (items.length > 0) {
        groups.push({ category, items });
      }
    }
    return groups;
  }, [query]);

  const displayLabel = isCustom ? `Custom density (${formatCleanDecimal(customDensity, 2)} g/mL)` : selectedIngredient.name;
  const displayMeta = isCustom
    ? 'Manual density override'
    : `${formatCleanDecimal(gramsPerCupForStandard(selectedIngredient.gramsPerUsCup, standardId), 1)} g per cup`;

  return (
    <div ref={containerRef} className="relative">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label
          htmlFor="ingredient-picker-btn"
          className="text-sm font-medium text-ink"
        >
          Ingredient
        </label>
        <button
          type="button"
          onClick={onToggleCustom}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:text-accent-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          {isCustom ? 'Use ingredient list' : 'Custom density'}
        </button>
      </div>

      {!isCustom && (
        <>
          <button
            id="ingredient-picker-btn"
            type="button"
            aria-expanded={open}
            aria-haspopup="listbox"
            onClick={() => setOpen((prev) => !prev)}
            className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-lg border border-border-strong bg-white px-4 py-2.5 text-left transition-colors hover:border-ink/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer"
          >
            <div className="min-w-0 flex-1">
              <div className="truncate text-base font-medium text-ink">{displayLabel}</div>
              <div className="truncate text-xs text-ink-muted tabular-nums">{displayMeta}</div>
            </div>
            <ChevronDown
              className={`h-4 w-4 shrink-0 text-ink-muted transition-transform duration-150 ${
                open ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          {open && (
            <div
              role="listbox"
              aria-label="Select baking ingredient"
              className="absolute left-0 right-0 top-[calc(100%+6px)] z-40 overflow-hidden rounded-xl border border-border-strong bg-white shadow-xl"
            >
              <div className="flex items-center gap-2 border-b border-border-hairline px-3.5 py-2.5">
                <Search className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search flour, sugar, butter, oats, rice..."
                  className="w-full bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                    className="rounded p-0.5 text-ink-muted hover:text-ink cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="max-h-[320px] overflow-y-auto overscroll-contain p-1.5">
                {filteredByCategory.length === 0 ? (
                  <div className="px-4 py-8 text-center">
                    <p className="text-sm text-ink-secondary">No ingredient matched &ldquo;{query}&rdquo;.</p>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        onToggleCustom();
                      }}
                      className="mt-2 text-xs font-semibold text-accent hover:underline cursor-pointer"
                    >
                      Enter custom density instead
                    </button>
                  </div>
                ) : (
                  filteredByCategory.map((group) => (
                    <div key={group.category} className="mb-2 last:mb-0">
                      <div className="px-3 py-1.5 text-xs font-semibold text-ink-muted">
                        {group.category}
                      </div>
                      {group.items.map((item) => {
                        const isSelected = item.id === selectedId;
                        const cupGrams = gramsPerCupForStandard(item.gramsPerUsCup, standardId);
                        return (
                          <button
                            key={item.id}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => {
                              onSelectIngredient(item.id);
                              setOpen(false);
                            }}
                            className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-accent-soft font-semibold text-accent'
                                : 'text-ink hover:bg-surface'
                            }`}
                          >
                            <span className="truncate">{item.name}</span>
                            <span className="shrink-0 font-mono-tabular text-xs text-ink-muted">
                              {formatCleanDecimal(cupGrams, 0)} g/cup
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
