import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  Copy,
  Link2,
  Menu,
  Plus,
  Printer,
  Scale,
  X,
} from 'lucide-react';
import { AdSlot } from './components/AdSlot';
import { BakingToolsSuite } from './components/BakingToolsSuite';
import { ConversionChart } from './components/ConversionChart';
import { InfoModal, type InfoModalType } from './components/InfoModal';
import { IngredientCombobox } from './components/IngredientCombobox';
import { MeasuringCupSvg } from './components/MeasuringCupSvg';
import { RecipeScaler, type SavedRecipeItem } from './components/RecipeScaler';
import { SeoEditorialGuide } from './components/SeoEditorialGuide';
import { SITE_CONFIG } from './config/siteConfig';
import { getIngredientById, INGREDIENTS, US_CUP_ML } from './data/ingredients';
import { QUICK_PRESETS } from './data/seoContent';
import {
  computeConversionFromCups,
  computeConversionFromGrams,
  CUP_STANDARDS,
  formatCleanDecimal,
  getCupStandard,
  type CupStandardId,
} from './utils/conversion';

type Direction = 'g-to-c' | 'c-to-g';

const STORAGE_KEY_RECIPE = 'gramcup_saved_recipe_v1';
const HERO_IMAGE = '/src/assets/images/hero_kitchen_scale_1798826054594.jpg';

const GRAM_CHIPS = [50, 100, 120, 150, 200, 250, 500];
const CUP_CHIPS = [
  { label: '¼', value: 0.25 },
  { label: '⅓', value: 1 / 3 },
  { label: '½', value: 0.5 },
  { label: '⅔', value: 2 / 3 },
  { label: '¾', value: 0.75 },
  { label: '1', value: 1 },
  { label: '1½', value: 1.5 },
  { label: '2', value: 2 },
];

const VALID_STANDARD_IDS: CupStandardId[] = ['us', 'metric', 'us_legal', 'uk'];

function readInitialUrlState() {
  const params = new URLSearchParams(window.location.search);
  const urlStandard = params.get('u') as CupStandardId | null;
  const standardId: CupStandardId =
    urlStandard && VALID_STANDARD_IDS.includes(urlStandard) ? urlStandard : 'us';

  const searchQuery = params.get('q')?.trim().toLowerCase() ?? '';
  if (searchQuery) {
    const numberMatch = searchQuery.match(/(\d+(?:\.\d+)?)/);
    const matchedIng = INGREDIENTS.find(
      (item) =>
        searchQuery.includes(item.name.toLowerCase()) ||
        (item.aliases ?? []).some((alias) => searchQuery.includes(alias.toLowerCase()))
    );
    const isCupsQuery = /\bcups?\b/.test(searchQuery) && !/\bgrams?\b|\bg\b/.test(searchQuery.split('to')[0] ?? '');
    return {
      direction: (isCupsQuery ? 'c-to-g' : 'g-to-c') as Direction,
      amount: numberMatch ? numberMatch[1] : isCupsQuery ? '1' : '100',
      ingredientId: matchedIng ? matchedIng.id : 'all-purpose-flour',
      standardId,
    };
  }

  const urlIng = params.get('i');
  const validIng = urlIng && getIngredientById(urlIng) ? urlIng : 'all-purpose-flour';

  const urlCups = params.get('c');
  const urlGrams = params.get('g');

  if (urlCups && !Number.isNaN(parseFloat(urlCups)) && parseFloat(urlCups) >= 0) {
    return {
      direction: 'c-to-g' as Direction,
      amount: urlCups,
      ingredientId: validIng,
      standardId,
    };
  }
  if (urlGrams && !Number.isNaN(parseFloat(urlGrams)) && parseFloat(urlGrams) >= 0) {
    return {
      direction: 'g-to-c' as Direction,
      amount: urlGrams,
      ingredientId: validIng,
      standardId,
    };
  }

  return {
    direction: 'g-to-c' as Direction,
    amount: '100',
    ingredientId: validIng,
    standardId,
  };
}

function loadSavedRecipe(): SavedRecipeItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_RECIPE);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const initial = useMemo(() => readInitialUrlState(), []);

  const [direction, setDirection] = useState<Direction>(initial.direction);
  const [amountInput, setAmountInput] = useState<string>(initial.amount);
  const [ingredientId, setIngredientId] = useState<string>(initial.ingredientId);
  const [standardId, setStandardId] = useState<CupStandardId>(initial.standardId);
  const [isCustomDensity, setIsCustomDensity] = useState<boolean>(false);
  const [customDensityInput, setCustomDensityInput] = useState<string>('0.51');

  const [recipeItems, setRecipeItems] = useState<SavedRecipeItem[]>(() => loadSavedRecipe());
  const [recipeMultiplier, setRecipeMultiplier] = useState<number>(1);
  const [copiedResult, setCopiedResult] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [activeModal, setActiveModal] = useState<InfoModalType>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const selectedIngredient = useMemo(
    () => getIngredientById(ingredientId) ?? INGREDIENTS[0],
    [ingredientId]
  );

  const parsedCustomDensity = Math.max(0.05, parseFloat(customDensityInput) || 1);
  const activeGramsPerUsCup = isCustomDensity
    ? parsedCustomDensity * US_CUP_ML
    : selectedIngredient.gramsPerUsCup;

  const activeName = isCustomDensity
    ? `Custom (${formatCleanDecimal(parsedCustomDensity, 2)} g/mL)`
    : selectedIngredient.name;

  const standard = getCupStandard(standardId);
  const numericAmount = Math.max(0, parseFloat(amountInput) || 0);

  const result = useMemo(() => {
    return direction === 'g-to-c'
      ? computeConversionFromGrams(numericAmount, activeGramsPerUsCup, standardId)
      : computeConversionFromCups(numericAmount, activeGramsPerUsCup, standardId);
  }, [direction, numericAmount, activeGramsPerUsCup, standardId]);

  // Persist recipe list to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_RECIPE, JSON.stringify(recipeItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [recipeItems]);

  // Sync dynamic canonical URL to primary domain (grams2cups.com), document title & query params
  useEffect(() => {
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = `${SITE_CONFIG.domain}/`;

    if (!isCustomDensity && numericAmount > 0) {
      const urlParams = new URLSearchParams();
      if (direction === 'g-to-c') {
        urlParams.set('g', formatCleanDecimal(numericAmount, 2));
      } else {
        urlParams.set('c', formatCleanDecimal(numericAmount, 3));
      }
      urlParams.set('i', selectedIngredient.id);
      if (standardId !== 'us') urlParams.set('u', standardId);

      const newQuery = `?${urlParams.toString()}`;
      if (window.location.search !== newQuery) {
        window.history.replaceState(null, '', `${window.location.pathname}${newQuery}${window.location.hash}`);
      }

      let nextTitle = 'Grams to Cups — Kitchen Converter & Recipe Scaler';
      let nextDesc =
        'Convert grams to cups and scale recipes instantly for flour, sugar, butter, and 90+ baking ingredients. Includes US, Metric, and UK cup charts.';

      if (
        !(
          numericAmount === 100 &&
          selectedIngredient.id === 'all-purpose-flour' &&
          direction === 'g-to-c' &&
          standardId === 'us'
        )
      ) {
        if (direction === 'g-to-c') {
          nextTitle = `${formatCleanDecimal(numericAmount, 1)}g ${selectedIngredient.name} to Cups (${formatCleanDecimal(result.cups, 2)}) | ${SITE_CONFIG.brandName}`;
          nextDesc = `${formatCleanDecimal(numericAmount, 1)} grams of ${selectedIngredient.name} equals ${formatCleanDecimal(result.cups, 2)} ${standard.label}s (${result.practicalFraction}), ${formatCleanDecimal(result.tablespoons, 1)} tbsp, or ${formatCleanDecimal(result.ounces, 2)} oz.`;
        } else {
          nextTitle = `${formatCleanDecimal(numericAmount, 2)} Cups ${selectedIngredient.name} to Grams (${formatCleanDecimal(result.grams, 0)}g) | ${SITE_CONFIG.brandName}`;
          nextDesc = `${formatCleanDecimal(numericAmount, 2)} ${standard.label}s of ${selectedIngredient.name} equals ${formatCleanDecimal(result.grams, 1)} grams (${formatCleanDecimal(result.ounces, 2)} oz) or ${formatCleanDecimal(result.milliliters, 0)} mL.`;
        }
      }

      document.title = nextTitle;

      const setMeta = (selector: string, content: string) => {
        const el = document.querySelector<HTMLMetaElement>(selector);
        if (el) el.content = content;
      };
      setMeta('meta[name="description"]', nextDesc);
      setMeta('meta[property="og:title"]', nextTitle);
      setMeta('meta[property="og:description"]', nextDesc);
      setMeta('meta[name="twitter:title"]', nextTitle);
      setMeta('meta[name="twitter:description"]', nextDesc);
    }
  }, [
    direction,
    numericAmount,
    selectedIngredient,
    standardId,
    standard.label,
    isCustomDensity,
    result.cups,
    result.grams,
    result.practicalFraction,
    result.tablespoons,
    result.ounces,
    result.milliliters,
  ]);

  const handleSwapDirection = () => {
    if (direction === 'g-to-c') {
      setDirection('c-to-g');
      setAmountInput(result.cups > 0 ? formatCleanDecimal(result.cups, 2) : '1');
    } else {
      setDirection('g-to-c');
      setAmountInput(result.grams > 0 ? formatCleanDecimal(result.grams, 0) : '100');
    }
  };

  const handleSelectPreset = (presetIngId: string, grams?: number, cups?: number, std?: CupStandardId) => {
    setIsCustomDensity(false);
    setIngredientId(presetIngId);
    if (std) setStandardId(std);
    if (typeof cups === 'number') {
      setDirection('c-to-g');
      setAmountInput(formatCleanDecimal(cups, 2));
    } else if (typeof grams === 'number') {
      setDirection('g-to-c');
      setAmountInput(formatCleanDecimal(grams, 1));
    }
    document.getElementById('converter')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleCopyResult = async () => {
    const text =
      direction === 'g-to-c'
        ? `${formatCleanDecimal(result.grams, 1)} g ${activeName} = ${result.practicalFraction} (${formatCleanDecimal(result.cups, 2)} ${standard.shortLabel})`
        : `${formatCleanDecimal(result.cups, 2)} ${standard.shortLabel} ${activeName} = ${formatCleanDecimal(result.grams, 1)} g (${formatCleanDecimal(result.ounces, 1)} oz)`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedResult(true);
      window.setTimeout(() => setCopiedResult(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleAddToRecipe = () => {
    if (result.grams <= 0) return;
    const item: SavedRecipeItem = {
      uid: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      ingredientId: isCustomDensity ? 'custom' : selectedIngredient.id,
      name: activeName,
      gramsPerUsCup: activeGramsPerUsCup,
      baseGrams: result.grams,
      standardId,
    };
    setRecipeItems((prev) => [...prev, item]);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1500);
  };

  const handleLoadSampleRecipe = () => {
    const sample: SavedRecipeItem[] = [
      {
        uid: 'sample-1',
        ingredientId: 'all-purpose-flour',
        name: 'All-Purpose Flour',
        gramsPerUsCup: 120,
        baseGrams: 280,
        standardId: 'us',
      },
      {
        uid: 'sample-2',
        ingredientId: 'unsalted-butter',
        name: 'Butter (Unsalted or Salted)',
        gramsPerUsCup: 227,
        baseGrams: 227,
        standardId: 'us',
      },
      {
        uid: 'sample-3',
        ingredientId: 'brown-sugar-packed',
        name: 'Brown Sugar (Packed)',
        gramsPerUsCup: 213,
        baseGrams: 165,
        standardId: 'us',
      },
      {
        uid: 'sample-4',
        ingredientId: 'granulated-sugar',
        name: 'Granulated Sugar',
        gramsPerUsCup: 200,
        baseGrams: 100,
        standardId: 'us',
      },
      {
        uid: 'sample-5',
        ingredientId: 'chocolate-chips',
        name: 'Chocolate Chips (Semisweet)',
        gramsPerUsCup: 170,
        baseGrams: 255,
        standardId: 'us',
      },
    ];
    setRecipeItems(sample);
  };

  const navLinks = [
    { href: '#converter', label: 'Converter' },
    { href: '#recipe-list', label: 'Recipe List' },
    { href: '#tools', label: 'Tools' },
    { href: '#charts', label: 'Charts' },
    { href: '#guide', label: 'Guide' },
  ];

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="no-print sticky top-0 z-30 border-b border-border-hairline bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single-element brand wordmark */}
          <a
            href="#converter"
            className="font-display text-2xl font-bold tracking-tight text-ink whitespace-nowrap shrink-0"
          >
            {SITE_CONFIG.brandName}
          </a>

          {/* Zone 2: 4 clean single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-ink-secondary"
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="transition-colors hover:text-ink hover:underline underline-offset-4 decoration-border-strong whitespace-nowrap shrink-0"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              className="hidden sm:inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-accent-hover whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              Print Chart
            </button>
            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border-hairline text-ink md:hidden cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile dropdown navigation */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-border-hairline bg-white px-4 py-3 md:hidden"
          >
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-surface"
                >
                  {link.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  window.print();
                }}
                className="mt-1 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                Print Chart
              </button>
            </div>
          </nav>
        )}
      </header>

      <main>
        {/* Hero & Core Interactive Converter */}
        <section id="converter" className="scroll-mt-16 pt-8 pb-10 sm:pt-12 sm:pb-14">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <h1 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-5xl [text-wrap:balance]">
                Grams to Cups Converter
              </h1>
              <p className="mt-2.5 text-base leading-relaxed text-ink-secondary sm:text-lg">
                Convert baking weights accurately between grams, cups, tablespoons, and ounces across 90+ calibrated ingredients and international cup standards.
              </p>
            </div>

            {/* Two-Column Balanced Workspace */}
            <div className="mt-7 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
              {/* Primary Interactive Calculator (Focal Anchor) */}
              <div className="flex flex-col justify-between rounded-2xl border border-border-hairline bg-white p-5 sm:p-7 lg:col-span-7">
                <div>
                  {/* Mode & Standard Controls */}
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div
                      role="group"
                      aria-label="Conversion direction"
                      className="inline-flex w-full sm:w-auto items-center gap-1 rounded-lg bg-surface p-1"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (direction !== 'g-to-c') handleSwapDirection();
                        }}
                        className={`flex-1 sm:flex-none rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          direction === 'g-to-c'
                            ? 'bg-white text-ink shadow-sm'
                            : 'text-ink-secondary hover:text-ink'
                        }`}
                      >
                        Grams → Cups
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (direction !== 'c-to-g') handleSwapDirection();
                        }}
                        className={`flex-1 sm:flex-none rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          direction === 'c-to-g'
                            ? 'bg-white text-ink shadow-sm'
                            : 'text-ink-secondary hover:text-ink'
                        }`}
                      >
                        Cups → Grams
                      </button>
                    </div>

                    <div
                      role="group"
                      aria-label="Cup volume standard"
                      className="inline-flex w-full sm:w-auto items-center gap-1 overflow-x-auto rounded-lg bg-surface p-1"
                    >
                      {CUP_STANDARDS.map((std) => (
                        <button
                          key={std.id}
                          type="button"
                          onClick={() => setStandardId(std.id)}
                          className={`flex-1 sm:flex-none rounded-md px-2.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            standardId === std.id
                              ? 'bg-ink text-white'
                              : 'text-ink-secondary hover:text-ink'
                          }`}
                        >
                          {std.shortLabel}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Ingredient Selector */}
                  <div className="mt-5">
                    <IngredientCombobox
                      selectedId={ingredientId}
                      isCustom={isCustomDensity}
                      customDensity={parsedCustomDensity}
                      standardId={standardId}
                      onSelectIngredient={(id) => {
                        setIsCustomDensity(false);
                        setIngredientId(id);
                      }}
                      onToggleCustom={() => {
                        if (!isCustomDensity) {
                          setCustomDensityInput(
                            formatCleanDecimal(selectedIngredient.gramsPerUsCup / US_CUP_ML, 2)
                          );
                        }
                        setIsCustomDensity((prev) => !prev);
                      }}
                    />

                    {/* One-tap common baking ingredients */}
                    {!isCustomDensity && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5" role="group" aria-label="Common baking ingredients">
                        {[
                          { id: 'all-purpose-flour', label: 'Flour' },
                          { id: 'granulated-sugar', label: 'Sugar' },
                          { id: 'unsalted-butter', label: 'Butter' },
                          { id: 'brown-sugar-packed', label: 'Brown Sugar' },
                          { id: 'powdered-sugar', label: 'Powdered Sugar' },
                          { id: 'rolled-oats', label: 'Oats' },
                          { id: 'milk-whole', label: 'Milk' },
                        ].map((item) => {
                          const active = ingredientId === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => setIngredientId(item.id)}
                              className={`min-h-[34px] rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                active
                                  ? 'bg-accent-soft text-accent font-semibold'
                                  : 'bg-surface text-ink-secondary hover:bg-surface-subtle hover:text-ink'
                              }`}
                            >
                              {item.label}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {isCustomDensity && (
                      <div className="mt-2.5 flex items-center gap-3 rounded-lg border border-border-strong bg-surface px-4 py-2.5">
                        <label htmlFor="custom-density-input" className="text-sm font-medium text-ink whitespace-nowrap">
                          Density (g/mL)
                        </label>
                        <input
                          id="custom-density-input"
                          type="number"
                          step="0.01"
                          min="0.05"
                          max="5"
                          inputMode="decimal"
                          value={customDensityInput}
                          onChange={(e) => setCustomDensityInput(e.target.value)}
                          className="w-full bg-white rounded-md border border-border-hairline px-3 py-1.5 font-mono-tabular text-sm text-ink focus:border-accent focus:outline-none"
                        />
                        <span className="text-xs text-ink-muted whitespace-nowrap">
                          Water = 1.00
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Primary Weight / Cup Input */}
                  <div className="mt-5">
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <label htmlFor="main-amount-input" className="text-sm font-medium text-ink">
                        {direction === 'g-to-c'
                          ? 'Weight in grams'
                          : `Volume in ${standard.label.toLowerCase()}s`}
                      </label>
                      <button
                        type="button"
                        onClick={handleSwapDirection}
                        className="inline-flex items-center gap-1 text-xs font-medium text-ink-secondary hover:text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
                        Swap units
                      </button>
                    </div>

                    <div className="relative flex items-center">
                      <input
                        id="main-amount-input"
                        type="number"
                        step="any"
                        min="0"
                        inputMode="decimal"
                        value={amountInput}
                        onChange={(e) => setAmountInput(e.target.value)}
                        placeholder={direction === 'g-to-c' ? '100' : '1'}
                        className="min-h-[60px] w-full rounded-xl border border-border-strong bg-white pl-4 pr-20 font-mono-tabular text-3xl font-semibold text-ink transition-colors focus:border-accent focus:outline-none"
                      />
                      <span className="pointer-events-none absolute right-4 text-sm font-medium text-ink-muted">
                        {direction === 'g-to-c' ? 'grams' : 'cups'}
                      </span>
                    </div>

                    {/* Quick Tap Amount Buttons */}
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {direction === 'g-to-c'
                        ? GRAM_CHIPS.map((g) => (
                            <button
                              key={g}
                              type="button"
                              onClick={() => setAmountInput(String(g))}
                              className={`min-h-[34px] rounded-md px-2.5 py-1 font-mono-tabular text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                numericAmount === g
                                  ? 'bg-accent-soft text-accent font-semibold'
                                  : 'bg-surface text-ink-secondary hover:bg-surface-subtle hover:text-ink'
                              }`}
                            >
                              {g}g
                            </button>
                          ))
                        : CUP_CHIPS.map((chip) => (
                            <button
                              key={chip.label}
                              type="button"
                              onClick={() => setAmountInput(formatCleanDecimal(chip.value, 3))}
                              className={`min-h-[34px] rounded-md px-3 py-1 font-mono-tabular text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                Math.abs(numericAmount - chip.value) < 0.01
                                  ? 'bg-accent-soft text-accent font-semibold'
                                  : 'bg-surface text-ink-secondary hover:bg-surface-subtle hover:text-ink'
                              }`}
                            >
                              {chip.label} c
                            </button>
                          ))}
                    </div>
                  </div>
                </div>

                {/* Primary Result Readout */}
                <div className="mt-6 rounded-xl border border-border-hairline bg-surface p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-ink-muted">
                        {direction === 'g-to-c'
                          ? `${formatCleanDecimal(result.grams, 1)} g ${activeName} equals`
                          : `${formatCleanDecimal(result.cups, 2)} ${standard.shortLabel} ${activeName} equals`}
                      </div>
                      <div
                        aria-live="polite"
                        className="mt-1 font-display text-3xl font-semibold tracking-tight text-accent sm:text-4xl"
                      >
                        {direction === 'g-to-c'
                          ? result.practicalFraction
                          : `${formatCleanDecimal(result.grams, 1)} grams`}
                      </div>
                      <div className="mt-1 text-xs text-ink-secondary tabular-nums">
                        {direction === 'g-to-c' ? (
                          <>
                            Exact: <strong className="font-semibold text-ink">{formatCleanDecimal(result.cups, 3)}</strong> {standard.label.toLowerCase()}s ({Math.round(standard.volumeMl)} mL)
                          </>
                        ) : (
                          <>
                            Exact: <strong className="font-semibold text-ink">{formatCleanDecimal(result.ounces, 2)} oz</strong> · {formatCleanDecimal(result.milliliters, 0)} mL ({result.practicalFraction})
                          </>
                        )}
                      </div>
                    </div>

                    <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={handleCopyResult}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-border-strong bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:bg-surface-subtle transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {copiedResult ? (
                          <Check className="h-3.5 w-3.5 text-accent" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        {copiedResult ? 'Copied' : 'Copy'}
                      </button>
                      <button
                        type="button"
                        onClick={handleCopyLink}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-border-strong bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:bg-surface-subtle transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {copiedLink ? (
                          <Check className="h-3.5 w-3.5 text-accent" />
                        ) : (
                          <Link2 className="h-3.5 w-3.5" />
                        )}
                        {copiedLink ? 'Link Copied' : 'Share'}
                      </button>
                      <button
                        type="button"
                        onClick={handleAddToRecipe}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-accent px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-accent-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {addedFeedback ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Plus className="h-3.5 w-3.5" />
                        )}
                        {addedFeedback ? 'Added' : 'Add to Recipe'}
                      </button>
                    </div>
                  </div>

                  {/* Simultaneous Unit Equivalents Row */}
                  <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-border-hairline pt-4 sm:grid-cols-4">
                    <div>
                      <dt className="text-xs text-ink-muted">Tablespoons</dt>
                      <dd className="mt-0.5 font-mono-tabular text-sm font-semibold text-ink">
                        {formatCleanDecimal(result.tablespoons, 1)} tbsp
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-ink-muted">Teaspoons</dt>
                      <dd className="mt-0.5 font-mono-tabular text-sm font-semibold text-ink">
                        {formatCleanDecimal(result.teaspoons, 1)} tsp
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-ink-muted">Ounces (weight)</dt>
                      <dd className="mt-0.5 font-mono-tabular text-sm font-semibold text-ink">
                        {formatCleanDecimal(result.ounces, 2)} oz
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-ink-muted">Milliliters</dt>
                      <dd className="mt-0.5 font-mono-tabular text-sm font-semibold text-ink">
                        {formatCleanDecimal(result.milliliters, 0)} mL
                      </dd>
                    </div>
                  </dl>

                  {result.grams > 0 && (
                    <p className="mt-3.5 border-t border-border-hairline pt-3 text-xs leading-relaxed text-ink-secondary">
                      <strong className="font-semibold text-ink">Quick answer:</strong>{' '}
                      {direction === 'g-to-c'
                        ? `${formatCleanDecimal(result.grams, 1)} grams of ${activeName} equals ${formatCleanDecimal(result.cups, 2)} ${standard.label}s (${result.practicalFraction}), or ${formatCleanDecimal(result.tablespoons, 1)} tablespoons, ${formatCleanDecimal(result.ounces, 2)} ounces, and ${formatCleanDecimal(result.milliliters, 0)} mL.`
                        : `${formatCleanDecimal(result.cups, 2)} ${standard.label}s of ${activeName} equals ${formatCleanDecimal(result.grams, 1)} grams, or ${formatCleanDecimal(result.ounces, 2)} ounces, ${formatCleanDecimal(result.tablespoons, 1)} tablespoons, and ${formatCleanDecimal(result.milliliters, 0)} mL.`}
                    </p>
                  )}
                </div>

                {!isCustomDensity && selectedIngredient.note && (
                  <p className="mt-3 text-xs text-ink-muted">
                    Baseline note: {selectedIngredient.note} · Density {formatCleanDecimal(result.densityGPerMl, 2)} g/mL · 1 {standard.shortLabel} = {formatCleanDecimal(result.gramsPerCup, 1)} g
                  </p>
                )}
              </div>

              {/* Right Column: Live Calibrated Beaker + Editorial Scale Photo */}
              <div className="flex flex-col justify-between gap-5 lg:col-span-5">
                <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-border-hairline bg-surface p-6">
                  <MeasuringCupSvg
                    cups={result.cups}
                    tintHex={isCustomDensity ? '#C8D3CB' : selectedIngredient.tintHex}
                    state={isCustomDensity ? 'dry' : selectedIngredient.state}
                    standardShortLabel={standard.shortLabel}
                    volumeMl={standard.volumeMl}
                  />
                </div>

                <div className="relative overflow-hidden rounded-2xl border border-border-hairline bg-surface aspect-[16/9]">
                  {!heroImgFailed ? (
                    <img
                      src={HERO_IMAGE}
                      alt="Precision digital kitchen scale with sifted flour, stainless steel measuring cups, and butter cubes"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-surface via-white to-accent-soft p-4 text-center">
                      <Scale className="h-7 w-7 text-accent" aria-hidden="true" />
                      <span className="mt-2 text-xs font-medium text-ink">
                        Calibrated Baking Weights
                      </span>
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent px-4 py-3 text-white">
                    <p className="text-xs font-medium">
                      Tip: Weigh dry ingredients like flour in grams for consistent bakes every time.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Popular High-Volume SEO Queries Bar */}
            <div className="mt-6 flex flex-wrap items-center gap-2 text-xs">
              <span className="font-medium text-ink-muted mr-1">Popular searches:</span>
              {QUICK_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() =>
                    handleSelectPreset(preset.ingredientId, preset.grams, preset.cups, preset.standardId)
                  }
                  className="rounded-md border border-border-hairline bg-white px-2.5 py-1.5 font-medium text-ink-secondary transition-colors hover:border-border-strong hover:text-ink whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* AdSense Slot 1: Leaderboard Below Primary Tool */}
        <div className="px-4 py-4 sm:px-6 lg:px-8">
          <AdSlot slotKey="topLeaderboard" variant="leaderboard" />
        </div>

        {/* Multi-Ingredient Recipe Converter & Scaler */}
        <RecipeScaler
          items={recipeItems}
          multiplier={recipeMultiplier}
          onMultiplierChange={setRecipeMultiplier}
          onRemoveItem={(uid) =>
            setRecipeItems((prev) => prev.filter((item) => item.uid !== uid))
          }
          onClearAll={() => {
            setRecipeItems([]);
            setRecipeMultiplier(1);
          }}
          onLoadPresetExample={handleLoadSampleRecipe}
        />

        {/* Essential Baking Calculators Suite (Oven Temp, Pan Size, Baker's %, Yeast, Butter Sticks, Substitutions) */}
        <BakingToolsSuite
          onApplyScaleMultiplier={(factor) => {
            if (recipeItems.length === 0) {
              handleLoadSampleRecipe();
            }
            setRecipeMultiplier(factor);
            document.getElementById('recipe-list')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
        />

        {/* AdSense Slot 2: Responsive In-Content Display */}
        <div className="px-4 py-4 sm:px-6 lg:px-8">
          <AdSlot slotKey="inContentChart" variant="in-content" />
        </div>

        {/* Quick Matrix + Full 90+ Searchable Chart */}
        <ConversionChart
          standardId={standardId}
          onSelectPreset={(id, g) => handleSelectPreset(id, g)}
        />

        {/* High-Authority SEO Editorial Guide + FAQ + Sidebar Rectangle Ad */}
        <SeoEditorialGuide
          onSelectIngredient={(id, defaultGrams) => handleSelectPreset(id, defaultGrams)}
        />

        {/* AdSense Slot 3: Pre-Footer Responsive Banner */}
        <div className="border-t border-border-hairline bg-white px-4 py-8 sm:px-6 lg:px-8">
          <AdSlot slotKey="bottomBanner" variant="leaderboard" />
        </div>
      </main>

      {/* Clean Editorial Footer with Required AdSense Policy Links */}
      <footer className="no-print border-t border-border-hairline bg-surface py-10">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="font-display text-xl font-bold text-ink">
                {SITE_CONFIG.brandName}
              </div>
              <p className="mt-1 text-xs text-ink-muted">
                Accurate grams to cups baking calculator · {INGREDIENTS.length} calibrated kitchen ingredients.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-ink-secondary">
              <button
                type="button"
                onClick={() => setActiveModal('about')}
                className="hover:text-ink transition-colors cursor-pointer"
              >
                About &amp; Methodology
              </button>
              <button
                type="button"
                onClick={() => setActiveModal('privacy')}
                className="hover:text-ink transition-colors cursor-pointer"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => setActiveModal('cookies')}
                className="hover:text-ink transition-colors cursor-pointer"
              >
                Cookie Preferences
              </button>
              <button
                type="button"
                onClick={() => setActiveModal('terms')}
                className="hover:text-ink transition-colors cursor-pointer"
              >
                Terms of Use
              </button>
              <button
                type="button"
                onClick={() => setActiveModal('contact')}
                className="hover:text-ink transition-colors cursor-pointer"
              >
                Contact
              </button>
              <button
                type="button"
                onClick={() => setActiveModal('adsense')}
                className="text-accent hover:text-accent-hover transition-colors cursor-pointer"
              >
                AdSense &amp; SEO Guide
              </button>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-1 border-t border-border-hairline pt-5 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between">
            <span>
              © {new Date().getFullYear()} {SITE_CONFIG.brandName} ({SITE_CONFIG.domain.replace('https://', '')}). Built by{' '}
              <strong className="font-medium text-ink-secondary">{SITE_CONFIG.authorName}</strong>.
            </span>
            <span>
              {SITE_CONFIG.alternateDomain.replace('https://', '')} redirects to{' '}
              {SITE_CONFIG.domain.replace('https://', '')}
            </span>
          </div>
        </div>
      </footer>

      <InfoModal activeModal={activeModal} onClose={() => setActiveModal(null)} />
    </div>
  );
}
