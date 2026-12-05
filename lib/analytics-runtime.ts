export type ConsentChoice = 'granted' | 'denied';
export type AnalyticsConfig = {
  containerId: string; measurementId: string; origin: string; allowedHosts: string[];
  consentKey: string; consentDays: number;
};
export type RouteTitles = Record<string, string>;
export type AnalyticsRuntime = ReturnType<typeof createAnalyticsRuntime>;
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    __portfolioAnalytics?: AnalyticsRuntime;
  }
}
export function normalizePath(value: string, origin: string): string {
  try {
    const path = new URL(value, origin).pathname;
    return path.endsWith('/') || /\.[a-z0-9]+$/i.test(path) ? path : `${path}/`;
  } catch { return '/'; }
}
// Only a referrer's origin is retained. Search terms, query parameters and fragments are never sent.
export function safeReferrer(value: string): string {
  try { const url = new URL(value); return /^https?:$/.test(url.protocol) ? `${url.origin}/` : ''; } catch { return ''; }
}
// Campaign labels only: reject arbitrary query values, emails, URLs and oversized labels.
export function campaignQuery(search: string): string {
  const input = new URLSearchParams(search);
  const output = new URLSearchParams();
  for (const name of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_id', 'utm_term', 'utm_content']) {
    const value = input.get(name)?.trim();
    if (value && value.length <= 100 && /^[a-zA-Z0-9][a-zA-Z0-9 _.-]*$/.test(value)) output.set(name, value);
  }
  const query = output.toString();
  return query ? `?${query}` : '';
}
export function readConsent(storage: Pick<Storage, 'getItem'>, key: string, now = Date.now()): ConsentChoice | null {
  try {
    const record = JSON.parse(storage.getItem(key) ?? 'null');
    return record?.version === 1 && (record.choice === 'granted' || record.choice === 'denied') && Number.isFinite(record.expires) && record.expires > now ? record.choice : null;
  } catch { return null; }
}
export function createAnalyticsRuntime(win: Window, config: AnalyticsConfig, titles: RouteTitles, localDebug = false) {
  const eligible = config.allowedHosts.includes(win.location.hostname);
  // Debug mode on localhost captures only first-party dataLayer events; it never loads Google scripts.
  const debug = localDebug && ['localhost', '127.0.0.1'].includes(win.location.hostname);
  let choice: ConsentChoice | null = null;
  let booted = false;
  let scriptLoaded = false;
  let lastPath = '';
  let scrolledPath = '';
  // Memory only: survives client navigation before consent, never stored or sent before acceptance.
  let landingCampaign = campaignQuery(win.location.search ?? '');
  const key = `ga-disable-${config.measurementId}`;
  const flags = win as unknown as Record<string, unknown>;
  const adsDenied = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };
  const layer = () => (win.dataLayer ??= []);
  function command(...args: unknown[]) {
    // Google consumes the standard gtag arguments object from dataLayer.
    (function (...values: unknown[]) { layer().push(arguments); })(...args);
  }
  function initialize() {
    if (booted) return;
    booted = true;
    win.gtag = command;
    flags[key] = true;
    command('consent', 'default', { ...adsDenied, analytics_storage: 'denied' });
    try { choice = readConsent(win.localStorage, config.consentKey); } catch { choice = null; }
    if (choice === 'granted') enable();
  }
  function currentPage() {
    const path = normalizePath(win.location.pathname, config.origin);
    return titles[path] ? { path, title: titles[path] } : { path: '/404/', title: 'Page not found' };
  }
  function enable() {
    flags[key] = false;
    command('consent', 'update', { ...adsDenied, analytics_storage: 'granted' });
    if (!(eligible || debug) || scriptLoaded) return;
    scriptLoaded = true;
    const page = currentPage();
    // Set sanitized context before GTM initializes its Google tag.
    layer().push({ page_location: `${config.origin}${page.path}${landingCampaign}`, page_title: page.title ?? 'Ashish Makwana', page_referrer: safeReferrer(win.document.referrer) });
    layer().push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    if (!debug) {
      const script = win.document.createElement('script');
      script.id = 'portfolio-gtm'; script.async = true;
      script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(config.containerId)}`;
      win.document.head.appendChild(script);
    }
  }
  function allowed() { return choice === 'granted' && (eligible || debug); }
  function page(pathname: string) {
    if (!allowed()) return;
    const path = normalizePath(pathname, config.origin);
    if (!titles[path] || path === lastPath) return;
    const referrer = lastPath ? `${config.origin}${lastPath}` : safeReferrer(win.document.referrer);
    const location = `${config.origin}${path}${lastPath ? '' : landingCampaign}`;
    lastPath = path; scrolledPath = '';
    landingCampaign = '';
    layer().push({ event: 'portfolio_page_view', page_path: path, page_location: location, page_title: titles[path], page_referrer: referrer });
  }
  function event(name: string, fields: Record<string, string | number>) {
    if (!allowed()) return;
    const current = currentPage();
    if (!current.title) return;
    layer().push({ event: name, page_path: current.path, page_location: `${config.origin}${current.path}`, page_title: current.title, page_referrer: '', ...fields });
  }
  function link(href: string) {
    if (!allowed()) return;
    let url: URL;
    try { url = new URL(href, win.location.origin); } catch { return; }
    if (url.protocol === 'mailto:' || url.protocol === 'tel:') {
      event('portfolio_contact_click', { contact_method: url.protocol === 'mailto:' ? 'email' : 'phone' }); return;
    }
    if (!/^https?:$/.test(url.protocol)) return;
    if (url.hostname === 'www.linkedin.com' || url.hostname === 'linkedin.com') {
      event('portfolio_contact_click', { contact_method: 'linkedin' }); return;
    }
    const internal = url.origin === win.location.origin || config.allowedHosts.includes(url.hostname);
    if (internal && /^\/downloads\/[a-z0-9-]+\.(txt|pdf)$/i.test(url.pathname)) {
      event('portfolio_file_download', { file_name: url.pathname.split('/').at(-1)!, file_extension: url.pathname.split('.').at(-1)!, link_url: `${config.origin}${url.pathname}` }); return;
    }
    if (!internal) event('portfolio_outbound_click', { link_domain: url.hostname });
  }
  function scroll(percent: number) {
    const current = currentPage();
    if (!allowed() || !current.title || percent < 90 || scrolledPath === current.path) return;
    scrolledPath = current.path;
    event('portfolio_scroll', { percent_scrolled: 90 });
  }
  function clearCookies() {
    const domains = new Set(['', win.location.hostname, ...config.allowedHosts]);
    for (const cookie of win.document.cookie.split(';')) {
      const name = cookie.trim().split('=')[0];
      if (!/^_ga(?:_|$)/.test(name)) continue;
      for (const domain of domains) win.document.cookie = `${name}=; Max-Age=0; path=/;${domain ? ` domain=${domain};` : ''} SameSite=Lax`;
    }
  }
  function setConsent(next: ConsentChoice, persist = true) {
    initialize();
    const wasGranted = choice === 'granted';
    choice = next;
    if (persist) {
      try { win.localStorage.setItem(config.consentKey, JSON.stringify({ version: 1, choice: next, expires: Date.now() + config.consentDays * 86400000 })); } catch { /* Session-only preference when browser storage is unavailable. */ }
    }
    if (next === 'granted') { enable(); page(win.location.pathname); }
    else {
      flags[key] = true;
      command('consent', 'update', { ...adsDenied, analytics_storage: 'denied' });
      lastPath = ''; scrolledPath = ''; landingCampaign = ''; clearCookies();
      // Reload unloads already-running GTM/GA code after withdrawal; future loads remain blocked.
      if (wasGranted && scriptLoaded && !debug) win.location.reload();
    }
  }
  function refreshConsent() {
    let next: ConsentChoice | null = null;
    try { next = readConsent(win.localStorage, config.consentKey); } catch { /* Fail closed. */ }
    if (next !== choice) setConsent(next ?? 'denied', false);
    return next;
  }
  return { initialize, page, link, scroll, setConsent, refreshConsent, getConsent: () => choice, isDebug: debug };
}
