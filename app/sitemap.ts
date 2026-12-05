import type { MetadataRoute } from 'next';
import { site } from '@/lib/content';
import { posts } from '@/lib/posts';
import { pages } from '@/lib/pages';
export const dynamic = 'force-static';
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${site.url}/`, lastModified: '2026-12-05', changeFrequency: 'monthly', priority: 1 },
    { url: `${site.url}/blog/`, ...(posts.length ? { lastModified: posts.map(p => p.updated).sort().at(-1) } : {}), changeFrequency: 'weekly', priority: 0.8 },
    ...pages.map(p => ({ url: `${site.url}/${p.path}/`, ...(p.guide ? {lastModified:p.guide.updated} : {}), changeFrequency: 'monthly' as const, priority: p.path.includes('/') ? 0.6 : 0.8 })),
    ...posts.map(p => ({ url: `${site.url}/blog/${p.slug}/`, lastModified: p.updated, changeFrequency: 'monthly' as const, priority: 0.7 })),
  ];
}
