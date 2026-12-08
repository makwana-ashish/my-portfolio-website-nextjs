import type { MetadataRoute } from 'next';
import { site } from '@/lib/content';
export const dynamic = 'force-static';
export const AI_AGENTS = ['OAI-SearchBot', 'ChatGPT-User', 'GPTBot', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'bingbot'];
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: '*', allow: '/' }, { userAgent: AI_AGENTS, allow: '/' }], sitemap: `${site.url}/sitemap.xml` };
}
