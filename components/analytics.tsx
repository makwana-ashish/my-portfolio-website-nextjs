'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { analyticsConfig } from '@/lib/analytics-config';
import { createAnalyticsRuntime, type AnalyticsRuntime, type ConsentChoice, type RouteTitles } from '@/lib/analytics-runtime';
const OPEN_SETTINGS = 'portfolio:analytics-settings';
export function AnalyticsPreferencesButton() {
  return <button className="analytics-settings" type="button" onClick={() => window.dispatchEvent(new Event(OPEN_SETTINGS))}>Analytics preferences</button>;
}
export function Analytics({ titles }: { titles: RouteTitles }) {
  const pathname = usePathname();
  const runtime = useRef<AnalyticsRuntime | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState<ConsentChoice | null>(null);
  useEffect(() => {
    const tracker = window.__portfolioAnalytics ??= createAnalyticsRuntime(window, analyticsConfig, titles, process.env.NEXT_PUBLIC_ANALYTICS_LOCAL_DEBUG === 'true');
    runtime.current = tracker;
    tracker.initialize(); tracker.page(window.location.pathname);
    setChoice(tracker.getConsent()); setOpen(tracker.getConsent() === null);
    function settings() { opener.current = document.activeElement as HTMLElement; setOpen(true); requestAnimationFrame(() => heading.current?.focus()); }
    function storage(event: StorageEvent) {
      if (event.key !== analyticsConfig.consentKey && event.key !== null) return;
      const next = tracker.refreshConsent(); setChoice(next); setOpen(next === null);
    }
    function click(event: MouseEvent) {
      if (event.button !== 0 || !(event.target instanceof Element)) return;
      const link = event.target.closest('a[href]'); if (link) tracker.link(link.getAttribute('href')!);
    }
    let frame = 0;
    function scroll() {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const available = document.documentElement.scrollHeight - innerHeight;
        if (available > 100) tracker.scroll((scrollY / available) * 100);
      });
    }
    window.addEventListener(OPEN_SETTINGS, settings); window.addEventListener('storage', storage);
    document.addEventListener('click', click); window.addEventListener('scroll', scroll, { passive: true });
    return () => {
      window.removeEventListener(OPEN_SETTINGS, settings); window.removeEventListener('storage', storage);
      document.removeEventListener('click', click); window.removeEventListener('scroll', scroll); cancelAnimationFrame(frame);
    };
  }, [titles]);
  useEffect(() => { runtime.current?.page(pathname); }, [pathname]);
  function choose(next: ConsentChoice) {
    runtime.current?.setConsent(next); setChoice(next); setOpen(false); opener.current?.focus();
  }
  if (!open) return null;
  return <section className="analytics-consent" aria-labelledby="analytics-heading" aria-describedby="analytics-description">
    <div><h2 id="analytics-heading" tabIndex={-1} ref={heading}>Your analytics preference</h2><p id="analytics-description">Optional analytics helps me understand page visits and useful links. You can accept or decline it. Advertising tracking stays off.</p><Link href="/privacy/">Privacy details</Link>{choice && <p className="analytics-current">Current choice: {choice === 'granted' ? 'analytics allowed' : 'analytics declined'}.</p>}</div>
    <div className="analytics-actions"><button type="button" onClick={() => choose('denied')}>Decline analytics</button><button type="button" onClick={() => choose('granted')}>Accept analytics</button>{choice && <button className="analytics-close" type="button" onClick={() => { setOpen(false); opener.current?.focus(); }}>Keep current choice</button>}</div>
  </section>;
}
