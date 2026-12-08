import type { Metadata } from 'next';
import Link from 'next/link';
export const metadata: Metadata = {
  title: 'Page not found',
  description: 'This page could not be found. Return to Ashish Makwana’s portfolio to explore his work, guides and articles.',
  alternates: { canonical: null },
  robots: { index: false, follow: true, googleBot: { index: false, follow: true } },
  openGraph: { type: 'website', title: 'Page not found', description: 'Return to Ashish Makwana’s portfolio to explore his work, guides and articles.', url: null },
  twitter: { title: 'Page not found', description: 'Return to Ashish Makwana’s portfolio to explore his work, guides and articles.' },
};
export default function NotFound() { return <main className="wrap section"><p className="eyebrow">404 / PAGE NOT FOUND</p><h1>This path ends here.</h1><p>Let’s get you back to the portfolio.</p><div className="content-actions"><Link className="button" href="/">Back to home →</Link><Link className="text-link" href="/case-studies/">Work</Link><Link className="text-link" href="/blog/">Blog</Link><Link className="text-link" href="/expertise/">Expertise</Link></div></main>; }
