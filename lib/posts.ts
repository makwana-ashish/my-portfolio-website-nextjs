import ragPost from '../content/multi-tenant-rag-saas.json' with { type: 'json' };
import authPost from '../content/mcp-server-authentication-oauth.json' with { type: 'json' };
import mcpPost from '../content/mcp-server-for-saas.json' with { type: 'json' };
import ergoPost from '../content/amazon-ergo-bedrock-saas-evaluation.json' with { type: 'json' };
import mentalHealthPost from '../content/white-label-mental-health-platform.json' with { type: 'json' };
export type Post = {
  tags?: string[]; series?: { name: string; order: number };
  slug: string; title: string; seoTitle?: string; faqSchema?: boolean; description: string; category: string;
  published: string; updated: string; updatedAt?: string; draft: boolean; takeaway: string;
  sections: { id: string; title: string; tocLabel?: string; paragraphs: string[]; markdown?: string; bullets?: string[]; code?: string }[];
  faqs: { question: string; answer: string }[];
  socialImage?: string;
  hero?: { src: string; alt: string; width: number; height: number };
  sources: { title: string; url: string }[];
  links?: { title: string; href: string }[];
};
// Only reviewed articles listed here are included in public outputs.
// Earlier starter posts are archived in content/unpublished-posts.json.
const articles: Post[] = [ergoPost as Post, mentalHealthPost as Post, mcpPost as Post, authPost as Post, ragPost as Post];
export const posts = articles.filter(post => !post.draft).sort((a,b) => b.published.localeCompare(a.published));
// Drafts appear only in the local Next.js development app. Static releases stay published-only.
export function getBlogPosts() {
  return process.env.NODE_ENV === 'development'
    ? [...articles.filter(post=>post.draft), ...posts]
    : posts;
}
export function getPost(slug: string) { return getBlogPosts().find(post => post.slug === slug); }
export function articleWordCount(post: Post) {
  const text = [post.takeaway, ...post.sections.flatMap(s => [s.title, ...s.paragraphs, s.markdown ?? '', ...(s.bullets ?? []), s.code ?? '']), ...post.faqs.flatMap(f => [f.question, f.answer])].join(' ');
  return text.trim().split(/\s+/).length;
}
export function readingMinutes(post: Post) {
  return Math.max(1, Math.round(articleWordCount(post) / 230));
}
export function displayDate(date: string) { return new Intl.DateTimeFormat('en', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`)); }
export function postText(post: Post) {
  return `# ${post.title}\n\nBy Ashish Makwana\nPublished: ${post.published}\nUpdated: ${post.updated}\n\n${post.description}\n\n## Key takeaway\n${post.takeaway}\n\n${post.sections.map(s => `## ${s.title}\n\n${s.paragraphs.join('\n\n')}${s.markdown ? '\n' + s.markdown : ''}\n${s.bullets ? '\n' + s.bullets.map(b => '- ' + b).join('\n') + '\n' : ''}${s.code ? '\n```\n' + s.code + '\n```\n' : ''}`).join('\n')}\n## Questions and answers\n${post.faqs.map(f => `### ${f.question}\n${f.answer}`).join('\n\n')}\n\n## References\n${post.sources.map(s => `- [${s.title}](${s.url})`).join('\n')}\n${post.links ? '\n## Related resources\n' + post.links.map(l => `- [${l.title}](${l.href})`).join('\n') : ''}\n`;
}

// Meaningful blog-index navigation update; never derived from build time.
export const blogIndex = { updatedAt: '2026-12-13' };

export function relatedPosts(post: Post) {
 const tags=new Set(post.tags??[post.category]);
 const score=(p:Post)=>(p.tags??[p.category]).filter(tag=>tags.has(tag)).length;
 return posts.filter(p=>p.slug!==post.slug).sort((a,b)=>score(b)-score(a)||b.published.localeCompare(a.published)).slice(0,3);
}
