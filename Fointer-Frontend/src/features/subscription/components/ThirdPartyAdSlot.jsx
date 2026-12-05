import { useEffect, useRef, useState } from 'react';
import { useEntitlement } from '../context/EntitlementContext';

/**
 * Removable third-party display advertisement.
 * Distinct from Sponsored Marketplace Listings and first-party banners.
 *
 * Fixed slot sizes + overflow:clip (not hidden/auto) so AdSense does not
 * treat the wrapper as a scroll container and mutate PanelShell height.
 */
let adsenseScriptPromise = null;

const SLOT_SIZE = {
  rectangle: { width: '100%', height: 250, adFormat: 'rectangle' },
  horizontal: { width: '100%', height: 90, adFormat: 'horizontal' },
  auto: { width: '100%', height: 250, adFormat: 'rectangle' },
};

const loadAdsenseScript = (clientId) => {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.adsbygoogle && document.getElementById('fointer-adsense')) {
    return Promise.resolve();
  }
  if (adsenseScriptPromise) return adsenseScriptPromise;

  adsenseScriptPromise = new Promise((resolve, reject) => {
    const existing = document.getElementById('fointer-adsense');
    if (existing) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.id = 'fointer-adsense';
    script.async = true;
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId)}`;
    script.crossOrigin = 'anonymous';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('AdSense script failed to load'));
    document.head.appendChild(script);
  });
  return adsenseScriptPromise;
};

const CustomCreative = ({ creative, format }) => {
  if (!creative?.mediaUrl) return null;
  const isVideo = creative.mediaType === 'video';
  const clickUrl = String(creative.clickUrl || '').trim();
  const safeClickUrl = /^https?:\/\//i.test(clickUrl) ? clickUrl : '';
  const label = creative.altText || 'Advertisement';

  const media = isVideo ? (
    <video
      src={creative.mediaUrl}
      className="h-full w-full object-cover"
      controls
      playsInline
      muted
      loop
      preload="metadata"
      aria-label={label}
    />
  ) : (
    <img
      src={creative.mediaUrl}
      alt={label}
      className="h-full w-full object-cover"
      loading="lazy"
    />
  );

  const frame = (
    <div
      className={`relative w-full overflow-hidden bg-fo-surface-2 ${
        format === 'horizontal' ? 'aspect-[6/1] min-h-[72px]' : 'aspect-video'
      }`}
    >
      {media}
      {/* Keep click-through off the video surface so native controls / unmute stay usable. */}
      {isVideo && safeClickUrl ? (
        <a
          href={safeClickUrl}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="absolute left-2 bottom-2 z-10 inline-flex items-center gap-1.5 rounded-full bg-black/70 px-3 py-1.5 text-xs font-semibold text-white border border-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fo-accent/40"
        >
          Learn more
        </a>
      ) : null}
    </div>
  );

  if (!safeClickUrl || isVideo) return frame;

  return (
    <a
      href={safeClickUrl}
      target="_blank"
      rel="noopener noreferrer sponsored"
      className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fo-accent/40"
    >
      {frame}
    </a>
  );
};

export default function ThirdPartyAdSlot({
  placement,
  className = '',
  format = 'rectangle',
}) {
  const { ads, shouldShowPlacement } = useEntitlement();
  const slotRef = useRef(null);
  const pushAttempted = useRef(false);
  const [status, setStatus] = useState('idle');

  const show = shouldShowPlacement(placement);
  const clientId = ads?.adsenseClientId || '';
  const slotId = ads?.slots?.[placement] || '';
  const provider = ads?.provider || 'none';
  const creative = ads?.creatives?.[placement] || null;
  const size = SLOT_SIZE[format] || SLOT_SIZE.rectangle;

  useEffect(() => {
    pushAttempted.current = false;
    setStatus('idle');
  }, [placement, clientId, slotId, show, provider, creative?.mediaUrl]);

  useEffect(() => {
    if (!show || provider !== 'google_adsense' || !clientId || !slotId) {
      if (provider === 'custom' && creative?.mediaUrl) {
        setStatus('ready');
      } else {
        setStatus(show ? 'unconfigured' : 'hidden');
      }
      return undefined;
    }

    let cancelled = false;
    (async () => {
      try {
        setStatus('loading');
        await loadAdsenseScript(clientId);
        if (cancelled || pushAttempted.current) return;
        const node = slotRef.current;
        if (!node || node.getAttribute('data-adsbygoogle-status')) {
          if (!cancelled) setStatus('ready');
          return;
        }
        pushAttempted.current = true;
        window.adsbygoogle = window.adsbygoogle || [];
        window.adsbygoogle.push({});
        if (!cancelled) setStatus('ready');
      } catch {
        if (!cancelled) setStatus('error');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [show, provider, clientId, slotId, creative?.mediaUrl]);

  if (!show) return null;

  if (provider === 'custom') {
    if (!creative?.mediaUrl) return null;
    return (
      <aside
        className={`fointer-third-party-ad w-full max-w-full min-w-0 border border-dashed border-fo-border/80 rounded-xl bg-fo-surface/60 ${className}`}
        aria-label="Advertisement"
        data-ad-placement={placement}
        data-ad-category="third_party_display"
        data-ad-provider="custom"
        data-ad-status={status}
      >
        <div className="px-2 py-1 text-[10px] uppercase tracking-wide text-fo-subtle border-b border-fo-border/60">
          Advertisement
        </div>
        <div className="fointer-third-party-ad__frame w-full max-w-full min-w-0 overflow-clip">
          <CustomCreative creative={creative} format={format} />
        </div>
      </aside>
    );
  }

  if (provider === 'none' || !clientId || !slotId) return null;

  return (
    <aside
      className={`fointer-third-party-ad w-full max-w-full min-w-0 border border-dashed border-fo-border/80 rounded-xl bg-fo-surface/60 ${className}`}
      aria-label="Advertisement"
      data-ad-placement={placement}
      data-ad-category="third_party_display"
      data-ad-status={status}
    >
      <div className="px-2 py-1 text-[10px] uppercase tracking-wide text-fo-subtle border-b border-fo-border/60">
        Advertisement
      </div>
      <div className="fointer-third-party-ad__frame w-full max-w-full min-w-0 overflow-clip">
        <ins
          ref={slotRef}
          className="adsbygoogle"
          style={{
            display: 'block',
            width: size.width,
            height: size.height,
            maxWidth: '100%',
          }}
          data-ad-client={clientId}
          data-ad-slot={slotId}
          data-ad-format={size.adFormat}
          data-full-width-responsive="false"
        />
      </div>
    </aside>
  );
}
