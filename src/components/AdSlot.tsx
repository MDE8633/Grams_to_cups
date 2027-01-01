import React, { useEffect, useRef } from 'react';
import { SITE_CONFIG } from '../config/siteConfig';

export type AdSlotVariant = 'leaderboard' | 'in-content' | 'rectangle';

interface AdSlotProps {
  slotKey: keyof typeof SITE_CONFIG.adsense.slots;
  variant: AdSlotVariant;
  className?: string;
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

const VARIANT_CONFIG: Record<
  AdSlotVariant,
  { minHeight: string; sizeHint: string; format: string; maxWidth: string }
> = {
  leaderboard: {
    minHeight: 'min-h-[90px]',
    sizeHint: '728 × 90 responsive leaderboard',
    format: 'horizontal',
    maxWidth: 'max-w-[970px]',
  },
  'in-content': {
    minHeight: 'min-h-[120px] md:min-h-[250px]',
    sizeHint: 'Responsive display unit',
    format: 'auto',
    maxWidth: 'max-w-[970px]',
  },
  rectangle: {
    minHeight: 'min-h-[250px]',
    sizeHint: '300 × 250 medium rectangle',
    format: 'rectangle',
    maxWidth: 'max-w-[336px]',
  },
};

export const AdSlot: React.FC<AdSlotProps> = ({ slotKey, variant, className = '' }) => {
  const adRef = useRef<HTMLModElement | null>(null);
  const { enabled, clientId, showPreviewPlaceholders, slots } = SITE_CONFIG.adsense;
  const slotId = slots[slotKey];
  const cfg = VARIANT_CONFIG[variant];

  const isLive = Boolean(enabled && clientId && clientId.startsWith('ca-pub-') && slotId);

  useEffect(() => {
    if (!isLive || !adRef.current) return;

    // Load AdSense script once if not already injected in index.html
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]`
    );
    if (!existing) {
      const script = document.createElement('script');
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId)}`;
      document.head.appendChild(script);
    }

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ignore duplicate push or ad-blocker errors safely
    }
  }, [isLive, clientId]);

  if (!isLive && !showPreviewPlaceholders) {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement"
      className={`no-print mx-auto w-full ${cfg.maxWidth} ${className}`}
    >
      <div className="mb-1 text-center text-[11px] tracking-wide text-ink-muted">
        Advertisement
      </div>
      {isLive ? (
        <div className={`w-full overflow-hidden rounded-md ${cfg.minHeight}`}>
          <ins
            ref={adRef}
            className="adsbygoogle block"
            style={{ display: 'block' }}
            data-ad-client={clientId}
            data-ad-slot={slotId}
            data-ad-format={cfg.format}
            data-full-width-responsive="true"
          />
        </div>
      ) : (
        <div
          className={`flex w-full items-center justify-center rounded-md border border-dashed border-border-strong bg-surface px-4 py-4 text-center ${cfg.minHeight}`}
        >
          <div className="text-xs text-ink-muted">
            <p className="font-medium text-ink-secondary">Reserved Google AdSense Slot</p>
            <p className="mt-0.5">{cfg.sizeHint} · Zero layout shift container</p>
          </div>
        </div>
      )}
    </aside>
  );
};
