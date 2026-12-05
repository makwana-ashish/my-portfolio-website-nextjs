'use client';
import { useEffect, useRef, useState } from 'react';

export function ContactSignal({ email }: { email: string }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!heading.current || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); observer.disconnect(); }
    }, { threshold: 0.35 });
    observer.observe(heading.current);
    return () => observer.disconnect();
  }, []);
  return <h2 ref={heading} className={`contact-signal${visible ? ' is-visible' : ''}`}>
    <a href={`mailto:${email}`} aria-label="Let’s build what’s next. Email Ashish Makwana">
      <span className="contact-signal-copy">Let’s build<br />{' '}<em>what’s next.</em></span>
      <svg className="contact-signal-art" viewBox="0 0 180 180" width="180" height="180" aria-hidden="true" focusable="false">
        <path className="signal-track" d="M30 148 L142 36 M66 36 H142 V112" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <path className="signal-draw" pathLength="1" d="M30 148 L142 36 M66 36 H142 V112" fill="none" stroke="var(--on-deep-accent)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <circle className="signal-node" cx="30" cy="148" r="4" fill="var(--on-deep-accent)" />
        <circle className="signal-halo" cx="142" cy="36" r="12" fill="none" stroke="var(--on-deep-accent)" strokeWidth="1.5" />
      </svg>
    </a>
  </h2>;
}
