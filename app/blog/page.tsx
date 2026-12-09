import { sharedEntities } from '@/lib/entities';
import type { Metadata } from 'next';
import Link from 'next/link';
import { BlogShell, JsonLd } from '@/components/blog-shell';
import { posts, getBlogPosts, readingMinutes, displayDate } from '@/lib/posts';
import { site } from '@/lib/content';
const title = 'Software Engineering Blog: SaaS, Cloud & AI';
const description = 'Articles by Ashish Makwana on SaaS architecture, cloud systems, applied AI and technical leadership. Practical ideas for people building software.';
export const metadata: Metadata = {
  title, description, alternates: { canonical: '/blog/', types: { 'application/rss+xml': '/feed.xml' } },
  openGraph: { type: 'website', title, description, url: '/blog/', siteName: site.name, images: [{ url: '/blog/og-index.png', width: 1200, height: 630, alt: title }] },
  twitter: { card: 'summary_large_image', title, description, images: ['/blog/og-index.png'] },
};
export default function Blog() {
  const visiblePosts = getBlogPosts();
  return <BlogShell><JsonLd data={{ '@context': 'https://schema.org', '@graph': [
    ...sharedEntities(),
    { '@type': 'Blog', '@id': `${site.url}/blog/#blog`, url: `${site.url}/blog/`, name: title, description, inLanguage: 'en', author: { '@id': `${site.url}/#person`, name: site.name, url: `${site.url}/` }, blogPost: posts.map(p => ({ '@type': 'BlogPosting', headline: p.title, url: `${site.url}/blog/${p.slug}/`, datePublished: p.published })) },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: `${site.url}/` }, { '@type': 'ListItem', position: 2, name: 'Blog', item: `${site.url}/blog/` }] },
  ] }} /><nav className="wrap breadcrumbs blog-breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Blog</span></nav><section className="wrap blog-intro"><p className="eyebrow">THE ENGINEERING NOTEBOOK</p><h1>Notes on building software.<br />{' '}<em>Architecture, AI & engineering.</em></h1><div className="blog-intro-bottom"><p>I write about the decisions behind SaaS products, cloud systems and applied AI—with worked examples, tradeoffs and references for founders and engineers.</p><a className="text-link" href="/feed.xml"><span>Follow via RSS</span><span aria-hidden="true">↗</span></a></div></section><section className="wrap blog-list" aria-label="Articles"><div className="blog-list-label"><span>{visiblePosts.length.toString().padStart(2,'0')} {visiblePosts.length === 1 ? 'ARTICLE' : 'ARTICLES'}</span><span>ENGINEERING / WRITING / LEADERSHIP</span></div>{visiblePosts.map((p,i) => <article className="blog-card" key={p.slug}><div className="blog-card-number">{(i+1).toString().padStart(2,'0')}</div><div><p className="eyebrow">{p.category}</p><h2><Link href={`/blog/${p.slug}/`}>{p.title}</Link></h2><p>{p.description}</p><div className="article-meta"><>{p.draft ? <span>Draft review · local preview</span> : <time dateTime={p.published}>{displayDate(p.published)}</time>}</><span>{readingMinutes(p)} min read</span><span>{site.name}</span></div></div><Link className="blog-card-arrow" href={`/blog/${p.slug}/`} aria-label={`Read ${p.title}`}>↗</Link></article>)}</section><section className="wrap blog-closing"><p className="eyebrow">GOOD QUESTIONS MAKE GOOD ARTICLES.</p><h2>What are you building?</h2><a className="text-link" href={`mailto:${site.email}`}>Suggest a topic or start a conversation ↗</a></section></BlogShell>;
}
