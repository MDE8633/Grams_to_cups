import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Flame,
  Percent,
  Plus,
  RectangleHorizontal,
  Trash2,
  Wheat,
} from 'lucide-react';
import {
  BAKER_PRESETS,
  BAKING_PANS,
  BAKING_SUBSTITUTIONS,
  OVEN_GAS_MARKS,
} from '../data/bakingToolsData';
import { formatCleanDecimal } from '../utils/conversion';

type ToolTab = 'oven' | 'pan' | 'bakers' | 'yeast' | 'butter';

interface BakingToolsSuiteProps {
  onApplyScaleMultiplier: (multiplier: number) => void;
}

const TOOL_TABS: Array<{ id: ToolTab; label: string }> = [
  { id: 'oven', label: 'Oven Temp' },
  { id: 'pan', label: 'Pan Size' },
  { id: 'bakers', label: "Baker's %" },
  { id: 'yeast', label: 'Yeast' },
  { id: 'butter', label: 'Butter Sticks' },
];

export const BakingToolsSuite: React.FC<BakingToolsSuiteProps> = ({
  onApplyScaleMultiplier,
}) => {
  const [activeTab, setActiveTab] = useState<ToolTab>('oven');

  // --- Oven Temp state ---
  const [ovenF, setOvenF] = useState<string>('350');
  const [isConvection, setIsConvection] = useState<boolean>(false);

  const parsedF = Math.max(100, Math.min(600, parseFloat(ovenF) || 0));
  const displayF = isConvection ? Math.max(100, parsedF - 25) : parsedF;
  const displayC = ((displayF - 32) * 5) / 9;
  const closestGasMark = useMemo(() => {
    let best = OVEN_GAS_MARKS[0];
    let diff = Infinity;
    for (const gm of OVEN_GAS_MARKS) {
      const d = Math.abs(gm.fahrenheit - displayF);
      if (d < diff) {
        diff = d;
        best = gm;
      }
    }
    return best;
  }, [displayF]);

  // --- Pan Size state ---
  const [sourcePanId, setSourcePanId] = useState<string>('round-8');
  const [targetPanId, setTargetPanId] = useState<string>('round-9');
  const sourcePan = useMemo(
    () => BAKING_PANS.find((p) => p.id === sourcePanId) ?? BAKING_PANS[1],
    [sourcePanId]
  );
  const targetPan = useMemo(
    () => BAKING_PANS.find((p) => p.id === targetPanId) ?? BAKING_PANS[2],
    [targetPanId]
  );
  const panMultiplier = sourcePan.areaSqIn > 0 ? targetPan.areaSqIn / sourcePan.areaSqIn : 1;
  const panPercentDiff = (panMultiplier - 1) * 100;

  // --- Baker's Percentage state ---
  const [bakerRows, setBakerRows] = useState(BAKER_PRESETS[0].rows);
  const [targetTotalWeight, setTargetTotalWeight] = useState<string>('');
  const totalFlour = useMemo(
    () => bakerRows.filter((r) => r.isFlour).reduce((sum, r) => sum + Math.max(0, r.grams), 0),
    [bakerRows]
  );
  const totalLiquid = useMemo(
    () => bakerRows.filter((r) => r.isLiquid).reduce((sum, r) => sum + Math.max(0, r.grams), 0),
    [bakerRows]
  );
  const totalDoughWeight = useMemo(
    () => bakerRows.reduce((sum, r) => sum + Math.max(0, r.grams), 0),
    [bakerRows]
  );
  const hydrationPct = totalFlour > 0 ? (totalLiquid / totalFlour) * 100 : 0;

  const handleScaleDoughWeight = () => {
    const target = parseFloat(targetTotalWeight);
    if (!Number.isFinite(target) || target <= 0 || totalDoughWeight <= 0) return;
    const factor = target / totalDoughWeight;
    setBakerRows((prev) =>
      prev.map((row) => ({ ...row, grams: Math.round(row.grams * factor * 10) / 10 }))
    );
    setTargetTotalWeight('');
  };

  // --- Yeast Converter state ---
  const [yeastType, setYeastType] = useState<'instant' | 'active' | 'fresh'>('instant');
  const [yeastGramsInput, setYeastGramsInput] = useState<string>('7');
  const yeastGrams = Math.max(0, parseFloat(yeastGramsInput) || 0);
  // Baker's conversion ratio: Instant : Active Dry : Fresh = 1 : 1.25 : 3
  const instantGrams =
    yeastType === 'instant'
      ? yeastGrams
      : yeastType === 'active'
      ? yeastGrams / 1.25
      : yeastGrams / 3;
  const activeDryGrams = instantGrams * 1.25;
  const freshGrams = instantGrams * 3;

  // --- Butter Sticks state ---
  const [butterSticksInput, setButterSticksInput] = useState<string>('1');
  const butterSticks = Math.max(0, parseFloat(butterSticksInput) || 0);
  const butterGrams = butterSticks * 113.5;
  const butterCups = butterSticks * 0.5;
  const butterTbsp = butterSticks * 8;
  const butterOz = butterSticks * 4;
  const euBlocks = butterGrams / 250;

  // SVG proportional pan comparison helper
  const maxPanDim = Math.max(sourcePan.widthIn, sourcePan.lengthIn, targetPan.widthIn, targetPan.lengthIn, 1);
  const renderPanPreview = (pan: typeof sourcePan, label: string, fill: string) => {
    const box = 76;
    const w = (pan.widthIn / maxPanDim) * box;
    const h = (pan.lengthIn / maxPanDim) * box;
    const x = (90 - w) / 2;
    const y = (90 - h) / 2;
    return (
      <div className="flex flex-col items-center">
        <svg viewBox="0 0 90 90" className="h-[88px] w-[88px]" aria-hidden="true">
          {pan.shape === 'round' ? (
            <circle cx="45" cy="45" r={Math.min(w, h) / 2} fill={fill} stroke="#14532D" strokeWidth="1.75" />
          ) : (
            <rect x={x} y={y} width={w} height={h} rx="4" fill={fill} stroke="#14532D" strokeWidth="1.75" />
          )}
        </svg>
        <span className="mt-1 text-xs font-semibold text-ink">{label}</span>
        <span className="text-[11px] text-ink-muted tabular-nums">
          {formatCleanDecimal(pan.areaSqIn, 0)} sq in · ~{pan.capacityCups} c
        </span>
      </div>
    );
  };

  return (
    <section id="tools" className="scroll-mt-20 border-t border-border-hairline bg-surface/55 py-14 md:py-20">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              Essential Baking Calculators
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-ink-secondary sm:text-base">
              Oven temperatures, pan size scaling, baker’s percentages, yeast ratios, and butter stick measurements—built right alongside your grams-to-cups converter.
            </p>
          </div>
        </div>

        {/* Interactive Segmented Tab Bar */}
        <div
          role="tablist"
          aria-label="Baking calculator tools"
          className="mt-6 inline-flex w-full overflow-x-auto rounded-xl border border-border-hairline bg-white p-1.5 sm:w-auto"
        >
          {TOOL_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 sm:flex-none rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-accent text-white'
                    : 'text-ink-secondary hover:bg-surface hover:text-ink'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Active Calculator Panel */}
        <div className="mt-5 rounded-2xl border border-border-hairline bg-white p-5 sm:p-7">
          {/* 1. OVEN TEMP */}
          {activeTab === 'oven' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <Flame className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span>Oven Temperature Converter</span>
                </div>
                <p className="mt-1 text-xs text-ink-secondary">
                  Enter a conventional Fahrenheit temperature to calculate Celsius, Gas Mark, and fan-assisted settings.
                </p>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="oven-f-input" className="mb-1 block text-xs font-medium text-ink">
                      Conventional (°F)
                    </label>
                    <input
                      id="oven-f-input"
                      type="number"
                      min="100"
                      max="600"
                      step="5"
                      value={ovenF}
                      onChange={(e) => setOvenF(e.target.value)}
                      className="min-h-[48px] w-full rounded-lg border border-border-strong px-3.5 font-mono-tabular text-xl font-semibold text-ink focus:border-accent focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="oven-c-input" className="mb-1 block text-xs font-medium text-ink">
                      Conventional (°C)
                    </label>
                    <input
                      id="oven-c-input"
                      type="number"
                      min="40"
                      max="315"
                      step="5"
                      value={Math.round(((parsedF - 32) * 5) / 9)}
                      onChange={(e) => {
                        const c = parseFloat(e.target.value) || 0;
                        setOvenF(String(Math.round((c * 9) / 5 + 32)));
                      }}
                      className="min-h-[48px] w-full rounded-lg border border-border-strong px-3.5 font-mono-tabular text-xl font-semibold text-ink focus:border-accent focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {[300, 325, 350, 375, 400, 425, 450, 475].map((temp) => (
                    <button
                      key={temp}
                      type="button"
                      onClick={() => setOvenF(String(temp))}
                      className={`rounded-md px-2.5 py-1.5 font-mono-tabular text-xs font-medium transition-colors cursor-pointer ${
                        parsedF === temp
                          ? 'bg-accent-soft font-semibold text-accent'
                          : 'bg-surface text-ink-secondary hover:bg-surface-subtle hover:text-ink'
                      }`}
                    >
                      {temp}°F
                    </button>
                  ))}
                </div>

                <label className="mt-4 flex cursor-pointer items-center gap-2.5 rounded-lg border border-border-hairline bg-surface px-4 py-3 text-sm text-ink">
                  <input
                    type="checkbox"
                    checked={isConvection}
                    onChange={(e) => setIsConvection(e.target.checked)}
                    className="h-4 w-4 accent-[#14532D]"
                  />
                  <span>
                    Adjust for <strong>Convection / Fan Oven</strong>{' '}
                    <span className="text-xs text-ink-muted">(−25°F / −15°C)</span>
                  </span>
                </label>
              </div>

              <div className="flex flex-col justify-center rounded-xl border border-border-hairline bg-surface p-5 lg:col-span-6">
                <div className="text-xs font-medium text-ink-muted">
                  {isConvection ? 'Adjusted Convection / Fan Setting' : 'Standard Oven Equivalent'}
                </div>
                <div className="mt-2 grid grid-cols-3 gap-4 border-b border-border-hairline pb-4">
                  <div>
                    <div className="text-xs text-ink-muted">Fahrenheit</div>
                    <div className="mt-0.5 font-mono-tabular text-2xl font-semibold text-accent sm:text-3xl">
                      {Math.round(displayF)}°F
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-ink-muted">Celsius</div>
                    <div className="mt-0.5 font-mono-tabular text-2xl font-semibold text-ink sm:text-3xl">
                      {Math.round(displayC / 5) * 5}°C
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-ink-muted">Gas Mark</div>
                    <div className="mt-0.5 font-mono-tabular text-2xl font-semibold text-ink sm:text-3xl">
                      {closestGasMark.gasMark}
                    </div>
                  </div>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-ink-secondary">
                  Oven descriptor: <strong className="font-semibold text-ink">{closestGasMark.description}</strong>.{' '}
                  {isConvection
                    ? 'Tip: Lowering fan oven temperature by 25°F keeps cookies and cakes from over-browning on the edges.'
                    : 'Rule of thumb for convection ovens: either lower temp by 25°F (15°C) OR cut bake time by 20%, not both.'}
                </p>
              </div>
            </div>
          )}

          {/* 2. PAN SIZE */}
          {activeTab === 'pan' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <RectangleHorizontal className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span>Baking Pan Size Converter</span>
                </div>
                <p className="mt-1 text-xs text-ink-secondary">
                  Compare pan surface areas to scale cake, brownie, and casserole recipes accurately.
                </p>

                <div className="mt-4 space-y-3">
                  <div>
                    <label htmlFor="source-pan" className="mb-1 block text-xs font-medium text-ink">
                      Recipe’s original pan
                    </label>
                    <select
                      id="source-pan"
                      value={sourcePanId}
                      onChange={(e) => setSourcePanId(e.target.value)}
                      className="min-h-[44px] w-full rounded-lg border border-border-strong bg-white px-3 text-sm text-ink focus:border-accent focus:outline-none"
                    >
                      {BAKING_PANS.map((pan) => (
                        <option key={pan.id} value={pan.id}>
                          {pan.label} (~{pan.capacityCups} cups)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="target-pan" className="mb-1 block text-xs font-medium text-ink">
                      Your pan
                    </label>
                    <select
                      id="target-pan"
                      value={targetPanId}
                      onChange={(e) => setTargetPanId(e.target.value)}
                      className="min-h-[44px] w-full rounded-lg border border-border-strong bg-white px-3 text-sm text-ink focus:border-accent focus:outline-none"
                    >
                      {BAKING_PANS.map((pan) => (
                        <option key={pan.id} value={pan.id}>
                          {pan.label} (~{pan.capacityCups} cups)
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-around rounded-xl border border-border-hairline bg-surface py-4">
                  {renderPanPreview(sourcePan, 'Original', '#E5EAE6')}
                  <ArrowRight className="h-5 w-5 text-ink-muted" aria-hidden="true" />
                  {renderPanPreview(targetPan, 'Your Pan', '#D3E5D8')}
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-xl border border-border-hairline bg-surface p-5 lg:col-span-6">
                <div>
                  <div className="text-xs font-medium text-ink-muted">Recommended Recipe Multiplier</div>
                  <div className="mt-1 font-mono-tabular text-4xl font-semibold text-accent">
                    {formatCleanDecimal(panMultiplier, 2)}×
                  </div>
                  <p className="mt-1.5 text-sm text-ink-secondary">
                    {Math.abs(panPercentDiff) < 3
                      ? 'Nearly identical footprint — bake as written with normal visual checks.'
                      : panPercentDiff > 0
                      ? `Your pan is ${Math.round(panPercentDiff)}% larger. If you don’t scale up, batter will be thinner and bake faster.`
                      : `Your pan is ${Math.round(Math.abs(panPercentDiff))}% smaller. Fill no more than ⅔ full to prevent overflowing.`}
                  </p>

                  <dl className="mt-4 divide-y divide-border-hairline border-t border-border-hairline text-xs">
                    <div className="flex justify-between py-2">
                      <dt className="text-ink-muted">Original note</dt>
                      <dd className="text-right font-medium text-ink">{sourcePan.note}</dd>
                    </div>
                    <div className="flex justify-between py-2">
                      <dt className="text-ink-muted">Target note</dt>
                      <dd className="text-right font-medium text-ink">{targetPan.note}</dd>
                    </div>
                  </dl>
                </div>

                <button
                  type="button"
                  onClick={() => onApplyScaleMultiplier(Math.round(panMultiplier * 100) / 100)}
                  className="mt-4 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-hover cursor-pointer"
                >
                  Apply {formatCleanDecimal(panMultiplier, 2)}× to Recipe Scaler
                </button>
              </div>
            </div>
          )}

          {/* 3. BAKER'S PERCENTAGE */}
          {activeTab === 'bakers' && (
            <div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                    <Percent className="h-4 w-4 text-accent" aria-hidden="true" />
                    <span>Baker’s Percentage Calculator</span>
                  </div>
                  <p className="mt-0.5 text-xs text-ink-secondary">
                    Total flour = 100%. Every other ingredient is expressed as a percentage of total flour weight.
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {BAKER_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setBakerRows(preset.rows)}
                      className="rounded-md bg-surface px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:bg-surface-subtle hover:text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 overflow-x-auto rounded-xl border border-border-hairline">
                <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border-hairline bg-surface text-xs font-semibold text-ink-secondary">
                      <th className="px-4 py-2.5">Ingredient</th>
                      <th className="px-4 py-2.5">Role</th>
                      <th className="px-4 py-2.5 text-right">Weight (g)</th>
                      <th className="px-4 py-2.5 text-right">Baker’s %</th>
                      <th className="w-10 px-3 py-2.5"><span className="sr-only">Remove</span></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-hairline bg-white">
                    {bakerRows.map((row) => {
                      const pct = totalFlour > 0 ? (row.grams / totalFlour) * 100 : 0;
                      return (
                        <tr key={row.id}>
                          <td className="px-4 py-2">
                            <input
                              type="text"
                              value={row.name}
                              aria-label="Ingredient name"
                              onChange={(e) =>
                                setBakerRows((prev) =>
                                  prev.map((r) => (r.id === row.id ? { ...r, name: e.target.value } : r))
                                )
                              }
                              className="w-full bg-transparent text-sm font-medium text-ink focus:outline-none"
                            />
                          </td>
                          <td className="px-4 py-2 text-xs text-ink-muted">
                            {row.isFlour ? 'Flour (Base)' : row.isLiquid ? 'Liquid' : 'Inclusion'}
                          </td>
                          <td className="px-4 py-2 text-right">
                            <input
                              type="number"
                              min="0"
                              step="any"
                              value={row.grams}
                              aria-label={`${row.name} weight in grams`}
                              onChange={(e) =>
                                setBakerRows((prev) =>
                                  prev.map((r) =>
                                    r.id === row.id ? { ...r, grams: parseFloat(e.target.value) || 0 } : r
                                  )
                                )
                              }
                              className="w-24 rounded-md border border-border-hairline bg-surface px-2 py-1 text-right font-mono-tabular text-sm text-ink focus:border-accent focus:outline-none"
                            />
                          </td>
                          <td className="px-4 py-2 text-right font-mono-tabular font-semibold text-accent">
                            {formatCleanDecimal(pct, 1)}%
                          </td>
                          <td className="px-3 py-2 text-right">
                            <button
                              type="button"
                              aria-label={`Remove ${row.name}`}
                              onClick={() => setBakerRows((prev) => prev.filter((r) => r.id !== row.id))}
                              className="rounded p-1 text-ink-muted hover:text-red-700 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-border-strong bg-surface text-xs font-semibold text-ink">
                      <td colSpan={2} className="px-4 py-3">
                        Total Dough Weight · Hydration: <span className="font-mono-tabular text-accent">{formatCleanDecimal(hydrationPct, 1)}%</span>
                      </td>
                      <td className="px-4 py-3 text-right font-mono-tabular text-sm">
                        {formatCleanDecimal(totalDoughWeight, 0)} g
                      </td>
                      <td className="px-4 py-3 text-right font-mono-tabular">
                        {totalFlour > 0 ? `${formatCleanDecimal((totalDoughWeight / totalFlour) * 100, 1)}%` : '0%'}
                      </td>
                      <td />
                    </tr>
                  </tfoot>
                </table>
              </div>

              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={() =>
                    setBakerRows((prev) => [
                      ...prev,
                      { id: `custom-${Date.now()}`, name: 'New Ingredient', grams: 20 },
                    ])
                  }
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-border-strong bg-white px-3.5 py-1.5 text-xs font-semibold text-ink hover:bg-surface transition-colors cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Ingredient
                </button>

                <div className="flex items-center gap-2">
                  <label htmlFor="target-dough-weight" className="text-xs font-medium text-ink-secondary whitespace-nowrap">
                    Scale total dough to:
                  </label>
                  <input
                    id="target-dough-weight"
                    type="number"
                    min="50"
                    placeholder="e.g. 1000"
                    value={targetTotalWeight}
                    onChange={(e) => setTargetTotalWeight(e.target.value)}
                    className="min-h-[38px] w-28 rounded-lg border border-border-strong bg-white px-3 font-mono-tabular text-xs text-ink focus:border-accent focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleScaleDoughWeight}
                    className="min-h-[38px] rounded-lg bg-ink px-3.5 text-xs font-semibold text-white hover:bg-ink/90 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Scale (g)
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 4. YEAST */}
          {activeTab === 'yeast' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <Wheat className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span>Yeast Conversion Calculator</span>
                </div>
                <p className="mt-1 text-xs text-ink-secondary">
                  Convert between instant dry, active dry, and fresh compressed yeast by weight (ratio 1 : 1.25 : 3).
                </p>

                <div className="mt-4 inline-flex w-full rounded-lg bg-surface p-1">
                  {([
                    { id: 'instant', label: 'Instant Yeast' },
                    { id: 'active', label: 'Active Dry' },
                    { id: 'fresh', label: 'Fresh Yeast' },
                  ] as const).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setYeastType(opt.id)}
                      className={`flex-1 rounded-md px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        yeastType === opt.id
                          ? 'bg-white text-ink shadow-sm'
                          : 'text-ink-secondary hover:text-ink'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="mt-4">
                  <label htmlFor="yeast-grams-input" className="mb-1 block text-xs font-medium text-ink">
                    Weight in grams
                  </label>
                  <input
                    id="yeast-grams-input"
                    type="number"
                    step="0.1"
                    min="0"
                    value={yeastGramsInput}
                    onChange={(e) => setYeastGramsInput(e.target.value)}
                    className="min-h-[48px] w-full rounded-lg border border-border-strong px-3.5 font-mono-tabular text-xl font-semibold text-ink focus:border-accent focus:outline-none"
                  />
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {[
                    { label: '1 tsp (3.1 g)', type: 'instant' as const, val: '3.1' },
                    { label: '1 packet (7 g)', type: 'active' as const, val: '7' },
                    { label: '1 tbsp (9.3 g)', type: 'instant' as const, val: '9.3' },
                    { label: '15 g fresh', type: 'fresh' as const, val: '15' },
                    { label: '42 g fresh cube', type: 'fresh' as const, val: '42' },
                  ].map((q) => (
                    <button
                      key={q.label}
                      type="button"
                      onClick={() => {
                        setYeastType(q.type);
                        setYeastGramsInput(q.val);
                      }}
                      className="rounded-md bg-surface px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:bg-surface-subtle hover:text-ink cursor-pointer"
                    >
                      {q.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-6 lg:content-center">
                {[
                  { label: 'Instant / Rapid-Rise', g: instantGrams, tsp: instantGrams / 3.1 },
                  { label: 'Active Dry Yeast', g: activeDryGrams, tsp: activeDryGrams / 3.1 },
                  { label: 'Fresh (Compressed)', g: freshGrams, tsp: null },
                ].map((box) => (
                  <div key={box.label} className="rounded-xl border border-border-hairline bg-surface p-4">
                    <div className="text-xs font-medium text-ink-muted">{box.label}</div>
                    <div className="mt-1 font-mono-tabular text-2xl font-semibold text-accent">
                      {formatCleanDecimal(box.g, 1)} g
                    </div>
                    <div className="mt-1 text-xs text-ink-secondary tabular-nums">
                      {box.tsp !== null ? `≈ ${formatCleanDecimal(box.tsp, 2)} tsp` : 'Crumble into liquid'}
                    </div>
                    <div className="mt-0.5 text-[11px] text-ink-muted tabular-nums">
                      {box.tsp !== null
                        ? `${formatCleanDecimal(box.g / 7, 2)} US packets`
                        : `${formatCleanDecimal(box.g / 42, 2)} × 42g cubes`}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. BUTTER STICKS */}
          {activeTab === 'butter' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <div className="text-sm font-semibold text-ink">
                  Butter Stick ↔ Grams ↔ Cups Converter
                </div>
                <p className="mt-1 text-xs text-ink-secondary">
                  1 standard US stick equals ½ cup (8 tbsp, 4 oz, or 113.5 g). One standard European block weighs 250 g.
                </p>

                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between text-xs font-medium">
                    <label htmlFor="butter-sticks-input" className="text-ink">
                      US Butter Sticks
                    </label>
                    <span className="font-mono-tabular text-ink-muted">
                      {formatCleanDecimal(butterSticks, 2)} {butterSticks === 1 ? 'stick' : 'sticks'}
                    </span>
                  </div>
                  <input
                    id="butter-sticks-input"
                    type="number"
                    step="0.25"
                    min="0"
                    max="16"
                    value={butterSticksInput}
                    onChange={(e) => setButterSticksInput(e.target.value)}
                    className="min-h-[48px] w-full rounded-lg border border-border-strong px-3.5 font-mono-tabular text-xl font-semibold text-ink focus:border-accent focus:outline-none"
                  />
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {[
                    { label: '¼ stick (2 tbsp)', val: '0.25' },
                    { label: '½ stick (4 tbsp)', val: '0.5' },
                    { label: '1 stick (113.5 g)', val: '1' },
                    { label: '1½ sticks', val: '1.5' },
                    { label: '2 sticks (1 cup)', val: '2' },
                    { label: '250g EU block', val: String((250 / 113.5).toFixed(2)) },
                  ].map((chip) => (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() => setButterSticksInput(chip.val)}
                      className="rounded-md bg-surface px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:bg-surface-subtle hover:text-ink cursor-pointer"
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>

                {/* Clean visual segmented stick bar */}
                <div className="mt-5">
                  <div className="mb-1 flex justify-between text-[11px] font-mono-tabular text-ink-muted">
                    <span>0</span>
                    <span>2 tbsp</span>
                    <span>4 tbsp (¼ c)</span>
                    <span>6 tbsp</span>
                    <span>8 tbsp (1 stick)</span>
                  </div>
                  <div className="grid h-9 w-full grid-cols-8 overflow-hidden rounded-lg border border-border-strong bg-surface">
                    {Array.from({ length: 8 }).map((_, idx) => {
                      const fillAmount = Math.min(1, Math.max(0, butterTbsp - idx));
                      return (
                        <div
                          key={idx}
                          className="relative border-r border-border-hairline last:border-r-0"
                        >
                          <div
                            className="h-full bg-[#EAD58B] transition-all duration-150"
                            style={{ width: `${fillAmount * 100}%` }}
                          />
                        </div>
                      );
                    })}
                  </div>
                  {butterSticks > 1 && (
                    <p className="mt-1.5 text-[11px] text-ink-muted tabular-nums">
                      Shows first stick markings ({formatCleanDecimal(butterSticks, 2)} sticks total = {formatCleanDecimal(butterTbsp, 1)} tbsp).
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 lg:col-span-6 lg:content-center">
                {[
                  { label: 'Grams', val: `${formatCleanDecimal(butterGrams, 1)} g` },
                  { label: 'US Cups', val: `${formatCleanDecimal(butterCups, 2)} cups` },
                  { label: 'Tablespoons', val: `${formatCleanDecimal(butterTbsp, 1)} tbsp` },
                  { label: 'Ounces', val: `${formatCleanDecimal(butterOz, 2)} oz` },
                  { label: 'EU Blocks (250 g)', val: `${formatCleanDecimal(euBlocks, 2)} blocks` },
                  { label: 'Teaspoons', val: `${formatCleanDecimal(butterTbsp * 3, 0)} tsp` },
                ].map((item) => (
                  <div key={item.label} className="rounded-xl border border-border-hairline bg-surface p-4">
                    <div className="text-xs text-ink-muted">{item.label}</div>
                    <div className="mt-0.5 font-mono-tabular text-xl font-semibold text-ink">
                      {item.val}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Always-Visible Crawlable Reference Tables for Oven Temps & Substitutions */}
        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h3 className="font-display text-xl font-semibold text-ink">
              Oven Gas Mark Reference
            </h3>
            <p className="mt-1 text-xs text-ink-muted">
              Fahrenheit, Celsius, Fan/Convection, and UK Gas Mark equivalents.
            </p>
            <div className="mt-3 overflow-x-auto rounded-xl border border-border-hairline bg-white">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-border-hairline bg-surface font-semibold text-ink-secondary">
                    <th className="px-3 py-2">Gas</th>
                    <th className="px-3 py-2 text-right">°F</th>
                    <th className="px-3 py-2 text-right">°C</th>
                    <th className="px-3 py-2 text-right">Fan °C</th>
                    <th className="px-3 py-2">Heat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-hairline">
                  {OVEN_GAS_MARKS.map((row) => (
                    <tr key={row.gasMark}>
                      <td className="px-3 py-1.5 font-mono-tabular font-semibold text-ink">
                        {row.gasMark}
                      </td>
                      <td className="px-3 py-1.5 text-right font-mono-tabular text-ink-secondary">
                        {row.fahrenheit}°
                      </td>
                      <td className="px-3 py-1.5 text-right font-mono-tabular text-ink-secondary">
                        {row.celsius}°
                      </td>
                      <td className="px-3 py-1.5 text-right font-mono-tabular text-ink-secondary">
                        {row.convectionC}°
                      </td>
                      <td className="px-3 py-1.5 text-ink-muted">{row.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-7">
            <h3 className="font-display text-xl font-semibold text-ink">
              Common Baking Substitutions
            </h3>
            <p className="mt-1 text-xs text-ink-muted">
              Kitchen-tested swaps when you run out of a key baking ingredient mid-recipe.
            </p>
            <div className="mt-3 overflow-x-auto rounded-xl border border-border-hairline bg-white">
              <table className="w-full min-w-[460px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-border-hairline bg-surface font-semibold text-ink-secondary">
                    <th className="px-3 py-2">Missing</th>
                    <th className="px-3 py-2">Substitute</th>
                    <th className="px-3 py-2">Baking Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-hairline">
                  {BAKING_SUBSTITUTIONS.map((sub) => (
                    <tr key={sub.ingredient}>
                      <td className="px-3 py-2 align-top">
                        <div className="font-semibold text-ink">{sub.ingredient}</div>
                        <div className="text-[11px] text-ink-muted tabular-nums">{sub.amount}</div>
                      </td>
                      <td className="px-3 py-2 align-top text-ink-secondary">{sub.substitute}</td>
                      <td className="px-3 py-2 align-top text-ink-muted">{sub.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
