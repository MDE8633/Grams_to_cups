import React, { useEffect, useState } from 'react';
import { Check, Copy, Mail, X } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';

export type InfoModalType = 'about' | 'privacy' | 'terms' | 'contact' | 'cookies' | 'adsense' | null;

const CONSENT_STORAGE_KEY = 'grams2cups_privacy_prefs_v1';

interface PrivacyPrefs {
  essential: true;
  advertising: boolean;
  analytics: boolean;
}

function loadPrivacyPrefs(): PrivacyPrefs {
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return { essential: true, advertising: true, analytics: true };
    const parsed = JSON.parse(raw);
    return {
      essential: true,
      advertising: Boolean(parsed.advertising),
      analytics: Boolean(parsed.analytics),
    };
  } catch {
    return { essential: true, advertising: true, analytics: true };
  }
}

interface InfoModalProps {
  activeModal: InfoModalType;
  onClose: () => void;
}

export const InfoModal: React.FC<InfoModalProps> = ({ activeModal, onClose }) => {
  const [prefs, setPrefs] = useState<PrivacyPrefs>(() => loadPrivacyPrefs());
  const [prefsSaved, setPrefsSaved] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [contactSubject, setContactSubject] = useState('Ingredient density suggestion');
  const [contactMessage, setContactMessage] = useState('');

  useEffect(() => {
    if (!activeModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [activeModal, onClose]);

  if (!activeModal) return null;

  const titles: Record<Exclude<InfoModalType, null>, string> = {
    about: `About ${SITE_CONFIG.brandName} & Methodology`,
    privacy: 'Privacy Policy',
    terms: 'Terms of Use',
    contact: 'Contact Us',
    cookies: 'Cookie & Ad Preferences',
    adsense: 'AdSense & SEO Launch Checklist',
  };

  const handleSavePrefs = () => {
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(prefs));
      // Sync cleanly with Google Consent Mode v2 if gtag is installed
      const w = window as unknown as { gtag?: (...args: unknown[]) => void };
      if (typeof w.gtag === 'function') {
        w.gtag('consent', 'update', {
          ad_storage: prefs.advertising ? 'granted' : 'denied',
          ad_user_data: prefs.advertising ? 'granted' : 'denied',
          ad_personalization: prefs.advertising ? 'granted' : 'denied',
          analytics_storage: prefs.analytics ? 'granted' : 'denied',
        });
      }
    } catch {
      // Ignore storage errors
    }
    setPrefsSaved(true);
    window.setTimeout(() => setPrefsSaved(false), 1800);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.contactEmail);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const mailtoHref = `mailto:${SITE_CONFIG.contactEmail}?subject=${encodeURIComponent(
    `[grams2cups.com] ${contactSubject}`
  )}&body=${encodeURIComponent(contactMessage)}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-border-hairline bg-white p-6 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-border-hairline pb-4">
          <div>
            <h2 id="info-modal-title" className="font-display text-2xl font-semibold text-ink">
              {titles[activeModal]}
            </h2>
            <p className="mt-1 text-xs text-ink-muted">Last updated {SITE_CONFIG.lastUpdated}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-ink-muted hover:bg-surface hover:text-ink transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4 text-sm leading-relaxed text-ink-secondary">
          {activeModal === 'about' && (
            <>
              <p>
                <strong className="font-semibold text-ink">{SITE_CONFIG.brandName}</strong> ({SITE_CONFIG.domain.replace('https://', '')}) is a precision culinary reference created by <strong className="font-semibold text-ink">{SITE_CONFIG.authorName}</strong> for home bakers, pastry cooks, and food bloggers who need fast, trustworthy weight-to-volume conversions without cluttered popups.
              </p>
              <p>
                All default ingredient densities are anchored to the standard US Customary cup (236.588 mL) using widely adopted culinary test-kitchen baselines—including the King Arthur Baking 120 g spooned-and-leveled flour standard, 200 g granulated sugar, and 227 g butter—and cross-checked against USDA FoodData Central density values.
              </p>
              <p>
                Every conversion is calculated locally inside your browser for zero latency and works offline once loaded.
              </p>
              <h3 className="pt-2 font-semibold text-ink">Editorial Policy &amp; Verification</h3>
              <p>
                Ingredient weights, pan surface areas, yeast conversion ratios, and oven Gas Mark tables are reviewed directly by {SITE_CONFIG.authorName} against published test-kitchen benchmarks before inclusion. If a baking brand or flour grind produces a meaningfully different density, we label the preparation method explicitly (for example, spooned &amp; leveled vs. scooped flour, or packed vs. unpacked brown sugar).
              </p>
              <p>
                Found a conversion discrepancy or want a regional ingredient added? Reach out via our Contact tab so we can review and update the reference table.
              </p>
            </>
          )}

          {activeModal === 'privacy' && (
            <>
              <p>
                Your privacy matters. {SITE_CONFIG.brandName} ({SITE_CONFIG.domain.replace('https://', '')}) does not require user accounts, does not collect personal profiles, and stores your saved recipe conversion list and privacy preferences exclusively in your browser’s local storage.
              </p>
              <h3 className="pt-2 font-semibold text-ink">Third-Party Advertising &amp; Google AdSense Cookies</h3>
              <p>
                Third-party vendors, including Google, use cookies to serve ads based on a user’s prior visits to this website or other websites. Google’s use of advertising cookies enables it and its partners to serve ads to users based on their visit to this site and/or other sites on the Internet.
              </p>
              <p>
                You may opt out of personalized advertising by visiting{' '}
                <a
                  href="https://myadcenter.google.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-accent underline underline-offset-2"
                >
                  Google Ad Center
                </a>{' '}
                or{' '}
                <a
                  href="https://www.aboutads.info/choices/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-accent underline underline-offset-2"
                >
                  aboutads.info
                </a>
                . You can also adjust site-level choices anytime using <strong>Cookie Preferences</strong> in the footer.
              </p>
              <h3 className="pt-2 font-semibold text-ink">EEA, UK &amp; Swiss Visitors (GDPR)</h3>
              <p>
                Where required by law, advertising and analytics cookies are only used in accordance with your consent choices managed through a certified Google Consent Management Platform (CMP). You have the right to access, withdraw, or update your consent preferences at any time.
              </p>
              <h3 className="pt-2 font-semibold text-ink">California Privacy Rights (CCPA / CPRA)</h3>
              <p>
                California residents have the right to know what categories of information are collected and to opt out of cross-context behavioral advertising. Because {SITE_CONFIG.brandName} stores calculator inputs strictly on your device and does not maintain user accounts, no personal profile database is sold by us.
              </p>
              <h3 className="pt-2 font-semibold text-ink">Children’s Privacy</h3>
              <p>
                This utility is intended for general audiences and does not knowingly collect personal information from children under 13 years of age.
              </p>
              <h3 className="pt-2 font-semibold text-ink">Hosting Logs &amp; Contact</h3>
              <p>
                Standard hosting logs (IP address, browser type, requested URL) may be recorded briefly by the hosting provider solely for uptime, security, and abuse prevention. Privacy inquiries can be sent to{' '}
                <span className="font-mono-tabular font-medium text-ink">{SITE_CONFIG.contactEmail}</span>.
              </p>
            </>
          )}

          {activeModal === 'cookies' && (
            <>
              <p>
                Control how {SITE_CONFIG.brandName} handles browser storage and optional advertising/analytics preferences. Note that when Google AdSense is live for visitors in the EEA, UK, or Switzerland, Google’s certified consent dialog also manages regional consent.
              </p>
              <div className="divide-y divide-border-hairline rounded-xl border border-border-hairline bg-surface">
                <div className="flex items-start justify-between gap-4 p-4">
                  <div>
                    <div className="text-sm font-semibold text-ink">Essential Storage</div>
                    <p className="mt-0.5 text-xs text-ink-secondary">
                      Saves your recipe scaler list and preference choices locally in your browser. Always active.
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-accent whitespace-nowrap shrink-0">Always on</span>
                </div>

                <label className="flex cursor-pointer items-start justify-between gap-4 p-4">
                  <div>
                    <div className="text-sm font-semibold text-ink">Advertising Cookies</div>
                    <p className="mt-0.5 text-xs text-ink-secondary">
                      Allows Google AdSense to serve relevant ads and limit repeated impressions.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefs.advertising}
                    onChange={(e) => setPrefs((p) => ({ ...p, advertising: e.target.checked }))}
                    className="mt-1 h-4 w-4 accent-[#14532D]"
                  />
                </label>

                <label className="flex cursor-pointer items-start justify-between gap-4 p-4">
                  <div>
                    <div className="text-sm font-semibold text-ink">Analytics Storage</div>
                    <p className="mt-0.5 text-xs text-ink-secondary">
                      Helps measure page speed and popular ingredient conversions in aggregate.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefs.analytics}
                    onChange={(e) => setPrefs((p) => ({ ...p, analytics: e.target.checked }))}
                    className="mt-1 h-4 w-4 accent-[#14532D]"
                  />
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleSavePrefs}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-accent px-5 py-2 text-sm font-semibold text-white hover:bg-accent-hover transition-colors cursor-pointer"
                >
                  {prefsSaved && <Check className="h-4 w-4" />}
                  {prefsSaved ? 'Preferences Saved' : 'Save Preferences'}
                </button>
              </div>
            </>
          )}

          {activeModal === 'terms' && (
            <>
              <p>
                {SITE_CONFIG.brandName} provides culinary measurement conversions for informational and kitchen reference purposes. While our ingredient density table is rigorously researched, actual packed volumes vary with humidity, grind size, brand formulation, and measuring technique.
              </p>
              <p>
                For commercial bakery scaling, dietary restriction tracking, or medical nutrition calculations, always verify weights directly with a calibrated digital scale and manufacturer nutrition label.
              </p>
              <p>
                You are welcome to link to, print, and share specific conversion URLs from this site for personal or editorial recipe use.
              </p>
            </>
          )}

          {activeModal === 'contact' && (
            <>
              <p>
                Have an ingredient to add, spotted a conversion discrepancy, or have a partnership or editorial question? Send a note directly to {SITE_CONFIG.authorName} and the {SITE_CONFIG.brandName} editorial desk.
              </p>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border-hairline bg-surface p-4 text-ink">
                <div>
                  <div className="text-xs font-medium text-ink-muted">Editorial &amp; Corrections</div>
                  <div className="mt-0.5 font-mono-tabular text-sm font-semibold">
                    {SITE_CONFIG.contactEmail}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-border-strong bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:bg-surface-subtle transition-colors cursor-pointer"
                >
                  {copiedEmail ? <Check className="h-3.5 w-3.5 text-accent" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedEmail ? 'Copied' : 'Copy Email'}
                </button>
              </div>

              <div className="space-y-3 pt-1">
                <div>
                  <label htmlFor="contact-subject" className="mb-1 block text-xs font-medium text-ink">
                    Topic
                  </label>
                  <select
                    id="contact-subject"
                    value={contactSubject}
                    onChange={(e) => setContactSubject(e.target.value)}
                    className="min-h-[40px] w-full rounded-lg border border-border-strong bg-white px-3 text-sm text-ink focus:border-accent focus:outline-none"
                  >
                    <option value="Ingredient density suggestion">Ingredient density suggestion</option>
                    <option value="Report a conversion correction">Report a conversion correction</option>
                    <option value="Advertising / partnership inquiry">Advertising / partnership inquiry</option>
                    <option value="General feedback">General feedback</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="contact-message" className="mb-1 block text-xs font-medium text-ink">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={3}
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    placeholder="Share the ingredient, brand, or feedback you'd like us to review..."
                    className="w-full rounded-lg border border-border-strong bg-white px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
                  />
                </div>
                <a
                  href={mailtoHref}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-accent px-5 py-2 text-sm font-semibold text-white hover:bg-accent-hover transition-colors"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  Open in Email App
                </a>
              </div>
            </>
          )}

          {activeModal === 'adsense' && (
            <>
              <p>
                Your site is configured for clean <strong className="font-semibold text-ink">Google AdSense approval</strong>—empty ad placeholders are intentionally hidden until you add your real publisher ID so reviewers never see an unfinished page.
              </p>
              <ol className="list-decimal space-y-2.5 pl-5 text-ink">
                <li>
                  <strong className="font-semibold">Set up the 301 redirect:</strong> Point <code className="font-mono text-xs bg-surface px-1 py-0.5 rounded">grams2cups.online</code> (and <code className="font-mono text-xs bg-surface px-1 py-0.5 rounded">www</code>) with a permanent HTTP <code className="font-mono text-xs bg-surface px-1 py-0.5 rounded">301</code> redirect to <code className="font-mono text-xs bg-surface px-1 py-0.5 rounded">https://grams2cups.com</code>.
                </li>
                <li>
                  <strong className="font-semibold">Verify email delivery:</strong> Make sure <code className="font-mono text-xs bg-surface px-1 py-0.5 rounded">hello@grams2cups.com</code> forwards to your real inbox before submitting for AdSense review.
                </li>
                <li>
                  <strong className="font-semibold">Add site &amp; submit ads.txt:</strong> Add <code className="font-mono text-xs bg-surface px-1 py-0.5 rounded">grams2cups.com</code> in Google AdSense, uncomment your line in <code className="font-mono text-xs bg-surface px-1 py-0.5 rounded">public/ads.txt</code> with your real publisher ID, and wait for approval.
                </li>
                <li>
                  <strong className="font-semibold">Enable live zero-CLS ad slots:</strong> Create 4 responsive Display ad units (<code className="font-mono text-xs bg-surface px-1 py-0.5 rounded">topLeaderboard</code>, <code className="font-mono text-xs bg-surface px-1 py-0.5 rounded">inContentChart</code>, <code className="font-mono text-xs bg-surface px-1 py-0.5 rounded">sidebarGuide</code>, <code className="font-mono text-xs bg-surface px-1 py-0.5 rounded">bottomBanner</code>), paste your <code className="font-mono text-xs bg-surface px-1 py-0.5 rounded">ca-pub-...</code> ID and slot IDs in <code className="font-mono text-xs bg-surface px-1 py-0.5 rounded">src/config/siteConfig.ts</code>, and set <code className="font-mono text-xs bg-surface px-1 py-0.5 rounded">enabled: true</code>. The AdSense script loads automatically.
                </li>
                <li>
                  <strong className="font-semibold">Turn on GDPR / CPRA messaging in AdSense:</strong> Inside AdSense → <em>Privacy &amp; messaging</em>, publish Google’s free certified European regulations message for EEA, UK, and Swiss visitors.
                </li>
                <li>
                  <strong className="font-semibold">Keep ad spacing policy-safe:</strong> All slots already sit clear of interactive calculator buttons with clear &ldquo;Advertisement&rdquo; labels and fixed minimum heights to prevent accidental clicks and layout shift.
                </li>
              </ol>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
