import React, { useEffect, useRef } from 'react';

const GOOGLE_ADSENSE_CLIENT = 'ca-pub-8062123304198916';

// Sizing maps to avoid Cumulative Layout Shift (CLS)
const FORMAT_STYLES = {
  responsive: 'w-full min-h-[50px] max-h-[100px]',
  banner: 'w-full max-w-[468px] h-[50px] sm:h-[90px] max-h-[55px] sm:max-h-[90px]',
  leaderboard: 'w-full max-w-[728px] h-[90px]',
  rectangle: 'w-full max-w-[300px] h-[100px] sm:h-[120px]',
  compact: 'w-full max-w-[320px] h-[45px] sm:h-[50px]',
};

export default function AdSlot({
  placement = 'home',
  format = 'responsive',
  className = '',
  adUnitId = null,
  collapseIfEmpty = false,
}) {
  const adRef = useRef(null);
  const isPushed = useRef(false);
  const isDev = import.meta.env.DEV;

  useEffect(() => {
    // On localhost, AdSense is unapproved and cannot render ads
    const isLocalhost =
      typeof window !== 'undefined' &&
      (window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1' ||
        window.location.hostname.endsWith('.local'));

    if (isDev || isLocalhost || !adUnitId) return;
    if (isPushed.current) return;

    try {
      if (typeof window !== 'undefined' && adRef.current) {
        const el = adRef.current;
        const alreadyFilled =
          el.getAttribute('data-adsbygoogle-status') ||
          el.getAttribute('data-ad-status') ||
          el.childNodes.length > 0;

        if (alreadyFilled) return;

        // Ensure there is at least one unfilled <ins class="adsbygoogle"> in the document
        const unfilledIns = Array.from(
          document.querySelectorAll('ins.adsbygoogle')
        ).filter(
          (ins) =>
            !ins.getAttribute('data-adsbygoogle-status') &&
            !ins.getAttribute('data-ad-status') &&
            ins.childNodes.length === 0
        );

        if (unfilledIns.length > 0) {
          isPushed.current = true;
          (window.adsbygoogle = window.adsbygoogle || []).push({});
        }
      }
    } catch (e) {
      // Ignored
    }
  }, [placement, isDev]);

  if (!isDev && (collapseIfEmpty || !adUnitId)) {
    return null;
  }

  const formatClass = FORMAT_STYLES[format] || FORMAT_STYLES.responsive;

  return (
    <div
      data-ad-placement={placement}
      data-ad-slot-id={adUnitId || `ad-slot-${placement}`}
      className={`ad-slot-container relative flex items-center justify-center overflow-hidden transition-all duration-200 ${formatClass} ${className}`}
      style={{
        contain: 'layout paint',
      }}
      aria-label="Advertisement Space"
    >
      {/* Real Google AdSense Unit */}
      <ins
        ref={adRef}
        className="adsbygoogle"
        style={{ display: 'block', width: '100%', height: '100%', minHeight: '45px', maxHeight: format === 'banner' ? '90px' : undefined }}
        data-ad-client={GOOGLE_ADSENSE_CLIENT}
        data-ad-slot={adUnitId || undefined}
        data-ad-format={format === 'responsive' ? 'auto' : 'horizontal'}
        data-full-width-responsive={format === 'responsive' ? 'true' : 'false'}
      />

      {/* Visual background placeholder for dev or when ad is loading */}
      {isDev && (
        <div className="absolute inset-0 border border-dashed border-zinc-400/50 bg-zinc-100/60 dark:bg-zinc-800/40 rounded-lg flex flex-col items-center justify-center p-2 text-center pointer-events-none -z-10">
          <span className="font-mono text-[10px] sm:text-xs font-bold tracking-wider uppercase text-zinc-500 flex items-center gap-1.5">
            <span>📢</span>
            <span>SPONSORED SPACE [{placement}]</span>
          </span>
          <span className="font-mono text-[9px] text-zinc-400 mt-0.5">
            Google AdSense: {GOOGLE_ADSENSE_CLIENT}
          </span>
        </div>
      )}
    </div>
  );
}
