import type { MetadataRoute } from 'next';
import { site } from '@/lib/content';
import { posts, blogIndex } from '@/lib/posts';
import { pages } from '@/lib/pages';
export const dynamic = 'force-static';
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${site.url}/`, lastModified: site.updatedAt, changeFrequency: 'monthly', priority: 1 },
    { url: `${site.url}/blog/`, ...(blogIndex.updatedAt ? { lastModified: blogIndex.updatedAt } : {}), changeFrequency: 'weekly', priority: 0.8 },
    ...pages.map(p => ({ url: `${site.url}/${p.path}/`, ...(p.updatedAt ? {lastModified:p.updatedAt} : {}), changeFrequency: 'monthly' as const, priority: p.path.includes('/') ? 0.6 : 0.8 })),
    ...posts.map(p => ({ url: `${site.url}/blog/${p.slug}/`, ...(p.updatedAt ? { lastModified: p.updatedAt } : {}), changeFrequency: 'monthly' as const, priority: 0.7 })),
  ];
}
