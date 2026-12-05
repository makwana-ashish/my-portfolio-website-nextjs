import Link from 'next/link';
const letters = 'M29 19 V30 A11 11 0 1 0 7 30 A11 11 0 1 0 29 30 V41 M40 41 V27 A8 8 0 0 1 56 27 V41 M56 27 A8 8 0 0 1 72 27 V41';
export function BrandLogo({ animated = false }: { animated?: boolean }) {
  return <Link className={`wordmark brand-logo${animated ? ' brand-logo-animated' : ''}`} href="/" aria-label="Ashish Makwana home">
    <svg viewBox="0 0 104 56" width="86" height="46" aria-hidden="true" focusable="false">
      <path className="brand-letters" d={letters} pathLength="1" fill="none" stroke="var(--ink)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <circle className="brand-dot" cx="82" cy="38" r="4.5" fill="var(--accent)" />
      {animated && <><circle className="brand-signal" r="3.6" fill="var(--accent)" /><circle className="brand-ring" cx="82" cy="38" r="4.5" fill="none" stroke="var(--accent)" strokeWidth="1.5" /></>}
    </svg>
  </Link>;
}
