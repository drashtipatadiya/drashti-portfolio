/**
 * GA4 for the public production portfolio. Astro keeps the same document alive
 * between routes, so this module owns exactly one route and click listener.
 *
 * In the GA4 web stream, turn Enhanced measurement OFF. In particular,
 * automatic history, outbound click, download and form events must not run:
 * we intentionally send only the allowlisted events below.
 */
const TAG_ID = 'G-EFX92V2ESZ';
const PRODUCTION_ORIGIN = 'https://drashtipatadiya.vercel.app';

const pages: Record<string, string> = {
  '/': 'Home',
  '/about': 'About',
  '/resume': 'Resume',
  '/doodle': 'Doodle',
  '/works/ev-charging-station-finder': 'EV Finder',
  '/works/veloura': 'Veloura',
  '/works/resume-builder-web-design': 'Craftresume',
  '/works/roast-coffee-branding': 'Roast',
  '/404': 'Page not found',
};

type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  portfolioAnalyticsInitialized?: boolean;
};

// Never send query parameters, fragments (including encoded doodles), or an
// arbitrary URL path. Even an unknown/not-found route uses a fixed label.
function route(path: string) {
  const normalized = path.replace(/\/+$/, '') || '/';
  return Object.prototype.hasOwnProperty.call(pages, normalized) ? normalized : '/404';
}

function initialReferrer() {
  if (!document.referrer) return '';
  try {
    const ref = new URL(document.referrer);
    if (ref.origin === PRODUCTION_ORIGIN) return ref.origin + route(ref.pathname);
    // Keep only the origin for referral attribution, never its path or query.
    if (ref.protocol === 'https:' || ref.protocol === 'http:') return ref.origin + '/';
  } catch { /* invalid referrer */ }
  return '';
}

export function initAnalytics() {
  // Runtime host check also blocks production-mode preview/local builds.
  if (location.origin !== PRODUCTION_ORIGIN) return;
  const w = window as AnalyticsWindow;
  if (w.portfolioAnalyticsInitialized) return;
  // Don't install another Google tag over an existing integration.
  if (w.gtag || document.querySelector('script[src*="googletagmanager.com/gtag/js"], script[src*="googletagmanager.com/gtm.js"]')) return;
  w.portfolioAnalyticsInitialized = true;

  const gtag = function (..._args: unknown[]) {
    // Google tag's documented dataLayer queue format is an arguments object.
    w.dataLayer!.push(arguments);
  };
  w.dataLayer = w.dataLayer || [];
  w.gtag = gtag;

  let previousPath: string | undefined;
  let referrer = initialReferrer();
  const current = () => {
    const path = route(location.pathname);
    return { path, page_location: PRODUCTION_ORIGIN + path, page_title: pages[path], page_referrer: referrer };
  };
  const fields = () => {
    const { path: _path, ...params } = current();
    return params;
  };

  gtag('set', { ...fields(), allow_google_signals: false, allow_ad_personalization_signals: false });
  gtag('js', new Date());
  gtag('config', TAG_ID, {
    ...fields(), send_page_view: false, allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + TAG_ID;
  script.referrerPolicy = 'no-referrer';
  document.head.append(script);

  const send = (name: string, params: Record<string, string> = {}) =>
    gtag('event', name, { ...fields(), ...params, send_to: TAG_ID });

  const pageView = () => {
    const path = current().path;
    if (previousPath === path) return; // ignore duplicate loads/hash-only scrolls
    if (previousPath !== undefined) referrer = PRODUCTION_ORIGIN + previousPath;
    previousPath = path;
    // Set defaults for GA's own session/engagement events as well.
    gtag('set', fields());
    send('page_view');
    if (path.startsWith('/works/')) send('case_study_view', { case_study: path.slice('/works/'.length) });
  };
  // Also covers the initial page if the Astro event has already fired.
  pageView();
  document.addEventListener('astro:page-load', pageView);
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) { previousPath = undefined; pageView(); }
  });

  // A single delegated listener survives Astro body swaps. Only the event
  // name and fixed categories are sent: never link URLs, text, or form data.
  const trackClick = (event: MouseEvent) => {
    if ((event.type === 'click' && event.button !== 0) || (event.type === 'auxclick' && event.button !== 1)) return;
    if (!(event.target instanceof Element)) return;
    const target = event.target.closest('a[href], button');
    if (!target || target.closest('[data-helper]')) return; // exclude all assistant interactions

    if (target instanceof HTMLAnchorElement) {
      const url = new URL(target.href, location.origin);
      if (url.origin === PRODUCTION_ORIGIN && url.pathname === '/drashti-patadiya-resume.pdf') {
        send('resume_download');
      } else if (url.origin === PRODUCTION_ORIGIN && (url.hash === '#contact' || url.pathname === '/contact')) {
        send('contact_click', { action: 'navigate' });
      } else if (url.protocol === 'https:' && ['linkedin.com', 'www.linkedin.com'].includes(url.hostname)) {
        send('linkedin_click');
      } else if (url.protocol === 'mailto:' || target.matches('[data-doodsay] a')) {
        send('email_click', { action: 'open' });
      }
    } else if (event.type === 'click') {
      if (target.matches('#contact button[data-copy]')) send('email_click', { action: 'copy' });
      else if (target.matches('#contact .mail button[type="submit"]')) send('contact_click', { action: 'post_letter' });
      else if (target.matches('#contact button[data-act="start"]')) send('contact_click', { action: 'start_letter' });
    }
  };
  document.addEventListener('click', trackClick, { capture: true, passive: true });
  document.addEventListener('auxclick', trackClick, { capture: true, passive: true });
}
