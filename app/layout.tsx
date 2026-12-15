import type { Metadata, Viewport } from 'next';
import { site } from '@/lib/content';
import './globals.css';
import theme from '@/design/tokens.json';
import { Analytics } from '@/components/analytics';
import { pages } from '@/lib/pages';
import { posts } from '@/lib/posts';
import { documentTitle } from '@/lib/seo';
export const metadata: Metadata = {
  metadataBase: new URL(site.url), title: { default: site.title, template: '%s | Ashish Makwana' }, description: site.description,
  applicationName: site.name, authors: [{ name: site.name, url: site.url }], creator: site.name,
  alternates: { canonical: '/' }, category: 'technology',
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
  openGraph: { type: 'profile', firstName: 'Ashish', lastName: 'Makwana', url: '/', siteName: site.name, title: site.title, description: site.description, locale: 'en_US', images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'Ashish Makwana — Co-Founder & CTO. SaaS, Cloud & AI.' }] },
  twitter: { card: 'summary_large_image', title: site.title, description: site.description, images: ['/og-image.png'] },
  icons: { icon: [{ url: '/favicon.ico', type: 'image/x-icon', sizes: '16x16 32x32 48x48 96x96' }, { url: '/favicon-96.png', type: 'image/png', sizes: '96x96' }, { url: '/icon.svg', type: 'image/svg+xml', sizes: 'any' }], apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }] },
  manifest: '/site.webmanifest',
  verification: { google: '6X6QmkZvXNUBajApHISNDCvUgDZvZPKo-HbNr9aS0NI' },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: theme.colors.paper };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const titles: Record<string,string> = { '/': site.title, '/blog/': 'Software Engineering Blog: SaaS, Cloud & AI | Ashish Makwana', ...Object.fromEntries(pages.map(page=>[`/${page.path}/`,documentTitle(page.title)])), ...Object.fromEntries(posts.map(post=>[`/blog/${post.slug}/`,post.seoTitle ?? post.title])) };
  return <html lang="en"><head><link rel="alternate" type="application/rss+xml" href="/feed.xml" title="Ashish Makwana — Blog" /><link rel="alternate" type="application/feed+json" href="/feed.json" title="Ashish Makwana — Blog (JSON)" /><link rel="sitemap" type="application/xml" href="/sitemap.xml" /><link rel="alternate" type="text/plain" href="/llms.txt" title="AI-readable site summary" /><link rel="me" href={site.linkedin} /><link rel="me" href={site.github} /></head><body>{children}<Analytics titles={titles} /></body></html>;
}
