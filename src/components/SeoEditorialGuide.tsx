import React, { useState } from 'react';
import { ArrowUpRight, ChevronDown, Scale } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import { FAQ_ITEMS, POPULAR_INGREDIENT_HUBS } from '../data/seoContent';
import { CUP_STANDARDS, formatCleanDecimal } from '../utils/conversion';
import { AdSlot } from './AdSlot';

const GUIDE_IMAGE = '/src/assets/images/guide_baking_ingredients_1798826053592.jpg';

interface SeoEditorialGuideProps {
  onSelectIngredient: (ingredientId: string, grams: number) => void;
}

export const SeoEditorialGuide: React.FC<SeoEditorialGuideProps> = ({
  onSelectIngredient,
}) => {
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section id="guide" className="scroll-mt-20 border-t border-border-hairline bg-surface/55 py-14 md:py-20">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Primary Editorial Content Column */}
          <article className="lg:col-span-8">
            <h2 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl [text-wrap:balance]">
              The Complete Guide to Converting Grams to Cups Accurately
            </h2>
            <p className="mt-2 text-xs text-ink-muted">
              Written &amp; maintained by <strong className="font-medium text-ink-secondary">{SITE_CONFIG.authorName}</strong> · Updated{' '}
              <time dateTime="2027-01-01">{SITE_CONFIG.lastUpdated}</time> · Calibrated against King Arthur Baking &amp; USDA density baselines
            </p>
            <p className="mt-4 max-w-[68ch] text-base leading-relaxed text-ink-secondary">
              Grams measure <strong className="font-semibold text-ink">weight (mass)</strong>, while cups measure <strong className="font-semibold text-ink">volume</strong>. Because every ingredient packs differently—a cup of airy cocoa powder weighs 84 g while a cup of dense honey weighs 340 g—there is no single conversion factor from grams to cups.
            </p>

            {/* Editorial Photography Slot */}
            <figure className="mt-8 overflow-hidden rounded-xl border border-border-hairline bg-surface">
              {!imgFailed ? (
                <img
                  src={GUIDE_IMAGE}
                  alt="Six common baking ingredients laid out evenly: all-purpose flour, granulated sugar, packed brown sugar, rolled oats, cocoa powder, and cubed butter"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="aspect-[16/9] w-full object-cover"
                />
              ) : (
                <div className="flex aspect-[16/9] w-full flex-col items-center justify-center bg-gradient-to-br from-surface via-white to-accent-soft p-6 text-center">
                  <Scale className="h-8 w-8 text-accent" aria-hidden="true" />
                  <p className="mt-2 text-sm font-medium text-ink">Equal Volume, Different Weight</p>
                </div>
              )}
              <figcaption className="border-t border-border-hairline bg-white px-4 py-2.5 text-xs text-ink-muted">
                Six bowls of identical volume hold very different gram weights: from 84 g cocoa powder to 227 g butter per US cup.
              </figcaption>
            </figure>

            {/* Formula Explanation */}
            <div className="mt-10">
              <h3 className="text-xl font-semibold text-ink">
                01. The Grams to Cups Conversion Formula
              </h3>
              <p className="mt-2.5 max-w-[68ch] text-base leading-relaxed text-ink-secondary">
                To convert any recipe weight accurately, divide the gram amount by the cup volume multiplied by the ingredient’s bulk density:
              </p>
              <div className="mt-4 rounded-xl border border-border-hairline bg-white px-5 py-4">
                <p className="font-mono-tabular text-sm font-semibold text-ink sm:text-base">
                  Cups = Grams ÷ (Cup Volume in mL × Ingredient Density in g/mL)
                </p>
                <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                  Example: For 150 g of all-purpose flour (density 0.507 g/mL) in a US Customary cup (236.59 mL): 150 ÷ (236.59 × 0.507) = 150 ÷ 120 = <strong className="font-semibold text-ink">1.25 cups (1¼ cups)</strong>.
                </p>
              </div>
            </div>

            {/* Spoon & Level vs Scoop */}
            <div className="mt-10">
              <h3 className="text-xl font-semibold text-ink">
                02. Why Flour Weights Vary: Spoon &amp; Level vs. Scoop
              </h3>
              <p className="mt-2.5 max-w-[68ch] text-base leading-relaxed text-ink-secondary">
                Flour compresses easily during shipping and storage. When American test kitchens specify <strong className="font-semibold text-ink">120 g per US cup</strong>, they fluff the flour with a spoon, lightly fill the measuring cup, and sweep the top flat with a knife. Dipping a cup directly into the flour bag packs up to <strong className="font-semibold text-ink">142–155 g</strong> into the exact same space—adding nearly 25% extra flour and drying out cakes, muffins, and cookies.
              </p>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-border-hairline bg-white p-4">
                  <div className="text-xs font-semibold text-accent">Spooned &amp; Leveled</div>
                  <div className="mt-1 font-mono-tabular text-2xl font-semibold text-ink">120 g / cup</div>
                  <p className="mt-1.5 text-sm text-ink-secondary">
                    Recommended baker’s baseline used by King Arthur Baking and Grams to Cups default presets.
                  </p>
                </div>
                <div className="rounded-xl border border-border-hairline bg-white p-4">
                  <div className="text-xs font-semibold text-ink-muted">Scooped Straight from Bag</div>
                  <div className="mt-1 font-mono-tabular text-2xl font-semibold text-ink">142 g / cup</div>
                  <p className="mt-1.5 text-sm text-ink-secondary">
                    Select &ldquo;All-Purpose Flour (Scooped)&rdquo; in our calculator if matching older family recipes.
                  </p>
                </div>
              </div>
            </div>

            {/* International Cup Standards Table */}
            <div className="mt-10">
              <h3 className="text-xl font-semibold text-ink">
                03. US vs. Metric vs. UK Cup Standards
              </h3>
              <p className="mt-2.5 max-w-[68ch] text-base leading-relaxed text-ink-secondary">
                Using a cup from the wrong country silently shifts hydration ratios by 5% to 20%. Always match your cookbook’s origin region in the selector above.
              </p>
              <div className="mt-4 overflow-x-auto rounded-xl border border-border-hairline bg-white">
                <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border-hairline bg-surface text-xs font-semibold text-ink-secondary">
                      <th className="px-4 py-3">Cup Standard</th>
                      <th className="px-4 py-3 text-right">Volume (mL)</th>
                      <th className="px-4 py-3 text-right">1 Cup Water</th>
                      <th className="px-4 py-3 text-right">1 Cup Flour</th>
                      <th className="px-4 py-3">Common Regions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-hairline">
                    {CUP_STANDARDS.map((std) => {
                      const flourGrams = (120 / 236.5882365) * std.volumeMl;
                      return (
                        <tr key={std.id}>
                          <td className="px-4 py-3 font-medium text-ink">{std.label}</td>
                          <td className="px-4 py-3 text-right font-mono-tabular text-ink-secondary">
                            {formatCleanDecimal(std.volumeMl, 2)} mL
                          </td>
                          <td className="px-4 py-3 text-right font-mono-tabular text-ink-secondary">
                            {formatCleanDecimal(std.volumeMl, 0)} g
                          </td>
                          <td className="px-4 py-3 text-right font-mono-tabular font-semibold text-ink">
                            {formatCleanDecimal(flourGrams, 0)} g
                          </td>
                          <td className="px-4 py-3 text-xs text-ink-muted">{std.region}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Small Measure Table: Grams to Tablespoons & Teaspoons */}
            <div className="mt-10">
              <h3 className="text-xl font-semibold text-ink">
                04. Grams to Tablespoons &amp; Teaspoons Quick Reference
              </h3>
              <p className="mt-2.5 max-w-[68ch] text-base leading-relaxed text-ink-secondary">
                Small ingredients like salt, yeast, and baking powder are too light for rough volume guesswork. Use these calibrated US spoon weights for accurate seasoning and leavening.
              </p>
              <div className="mt-4 overflow-x-auto rounded-xl border border-border-hairline bg-white">
                <table className="w-full min-w-[460px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border-hairline bg-surface text-xs font-semibold text-ink-secondary">
                      <th className="px-4 py-3">Ingredient</th>
                      <th className="px-4 py-3 text-right">1 Teaspoon (g)</th>
                      <th className="px-4 py-3 text-right">1 Tablespoon (g)</th>
                      <th className="px-4 py-3">Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-hairline">
                    {[
                      ['All-Purpose Flour', '2.5 g', '7.5 g', 'Spooned & leveled'],
                      ['Granulated Sugar', '4.2 g', '12.5 g', 'Standard white sugar'],
                      ['Brown Sugar (Packed)', '4.4 g', '13.3 g', 'Light or dark packed'],
                      ['Unsalted Butter', '4.7 g', '14.2 g', '1 US stick = 8 tbsp'],
                      ['Cocoa Powder', '1.8 g', '5.3 g', 'Unsweetened'],
                      ['Honey', '7.1 g', '21.3 g', 'Dense natural liquid'],
                      ['Baking Powder', '4.0 g', '12.0 g', 'Level teaspoon'],
                      ['Baking Soda', '4.6 g', '13.8 g', 'Level teaspoon'],
                      ['Fine Table Salt', '6.0 g', '18.0 g', 'Standard table salt'],
                      ['Diamond Crystal Kosher', '2.8 g', '8.4 g', 'Half weight of table salt'],
                      ['Instant / Active Dry Yeast', '3.1 g', '9.3 g', '1 packet = 2¼ tsp (7 g)'],
                    ].map(([ing, tsp, tbsp, note]) => (
                      <tr key={ing}>
                        <td className="px-4 py-2.5 font-medium text-ink">{ing}</td>
                        <td className="px-4 py-2.5 text-right font-mono-tabular text-ink-secondary">{tsp}</td>
                        <td className="px-4 py-2.5 text-right font-mono-tabular font-semibold text-ink">{tbsp}</td>
                        <td className="px-4 py-2.5 text-xs text-ink-muted">{note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* FAQ Accordion (Synced word-for-word with FAQPage JSON-LD) */}
            <div id="faq" className="mt-14 scroll-mt-20">
              <h3 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                Frequently Asked Questions
              </h3>
              <div className="mt-5 divide-y divide-border-hairline overflow-hidden rounded-xl border border-border-hairline bg-white">
                {FAQ_ITEMS.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={item.question}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-ink hover:bg-surface/60 transition-colors sm:text-base cursor-pointer"
                      >
                        <span>{item.question}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-ink-muted transition-transform duration-150 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-5 text-sm leading-relaxed text-ink-secondary sm:text-[15px]">
                          {item.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
            {/* Internal Ingredient Converter Hub Links */}
            <div id="ingredients" className="mt-14 scroll-mt-20">
              <h3 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                Popular Ingredient Converters
              </h3>
              <p className="mt-1.5 text-sm text-ink-secondary">
                Jump directly to calibrated gram-to-cup conversion pages for the most searched baking ingredients.
              </p>
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {POPULAR_INGREDIENT_HUBS.map((hub) => (
                  <a
                    key={hub.id}
                    href={`/?g=${hub.defaultGrams}&i=${hub.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectIngredient(hub.id, hub.defaultGrams);
                    }}
                    className="group flex items-start justify-between gap-2 rounded-xl border border-border-hairline bg-white p-3.5 transition-colors hover:border-border-strong hover:bg-accent-soft/40"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-ink group-hover:text-accent">
                        {hub.queryLabel}
                      </div>
                      <div className="mt-0.5 text-xs text-ink-muted">{hub.summary}</div>
                    </div>
                    <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-muted group-hover:text-accent" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          </article>

          {/* Right Rail: Quick Cheat Sheet + AdSense 300x250 Rectangle */}
          <aside className="space-y-8 lg:col-span-4">
            <div className="rounded-xl border border-border-hairline bg-white p-5">
              <h3 className="text-base font-semibold text-ink">
                1 US Cup Quick Reference
              </h3>
              <p className="mt-1 text-xs text-ink-muted">
                Pin-worthy kitchen weights (236.59 mL cup)
              </p>
              <dl className="mt-4 divide-y divide-border-hairline text-sm">
                {[
                  ['All-Purpose Flour', '120 g'],
                  ['Granulated Sugar', '200 g'],
                  ['Brown Sugar (Packed)', '213 g'],
                  ['Powdered Sugar', '120 g'],
                  ['Butter (2 Sticks)', '227 g'],
                  ['Milk (Whole)', '244 g'],
                  ['Water', '237 g'],
                  ['Rolled Oats', '90 g'],
                  ['Cocoa Powder', '84 g'],
                  ['Honey', '340 g'],
                  ['Olive Oil', '216 g'],
                  ['White Rice (Dry)', '185 g'],
                ].map(([label, weight]) => (
                  <div key={label} className="flex items-center justify-between py-2">
                    <dt className="text-ink-secondary">{label}</dt>
                    <dd className="font-mono-tabular font-semibold text-ink">{weight}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="lg:sticky lg:top-20">
              <AdSlot slotKey="sidebarGuide" variant="rectangle" />
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
};
