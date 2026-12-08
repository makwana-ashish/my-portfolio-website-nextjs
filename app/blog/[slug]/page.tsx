import { KeyTakeaway } from '@/components/key-takeaway';
import { sharedEntities } from '@/lib/entities';
import { ArticleNavigation } from '@/components/article-navigation';
import type { Metadata } from 'next';
import { ArticleMarkdown } from '@/components/article-markdown';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { BlogShell, JsonLd } from '@/components/blog-shell';
import { getPost, posts, readingMinutes, displayDate } from '@/lib/posts';
import { site } from '@/lib/content';
type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return posts.map(p => ({ slug: p.slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getPost((await params).slug); if (!p) notFound();
  const url = `/blog/${p.slug}/`; const image = `/blog/${p.slug}.png`;
  return { title: { absolute: p.title }, description: p.description, alternates: { canonical: url, types: { 'text/plain': `/blog/${p.slug}.txt`, 'application/rss+xml': '/feed.xml' } },
    openGraph: { type: 'article', title: p.title, description: p.description, url, siteName: site.name, publishedTime: `${p.published}T00:00:00+05:30`, modifiedTime: `${p.updated}T00:00:00+05:30`, authors: [site.url], section: p.category, images: [{ url: image, width: 1200, height: 630, alt: p.title }] },
    twitter: { card: 'summary_large_image', title: p.title, description: p.description, images: [image] },
  };
}
export default async function Article({ params }: Props) {
  const p = getPost((await params).slug); if (!p) notFound();
  const url = `${site.url}/blog/${p.slug}/`; const related = posts.filter(other => other.slug !== p.slug).slice(0,2);
  return <BlogShell><JsonLd data={{ '@context': 'https://schema.org', '@graph': [
    ...sharedEntities(),
    { '@type': 'BlogPosting', '@id': `${url}#article`, url, mainEntityOfPage: { '@type': 'WebPage', '@id': url }, headline: p.title, description: p.description, abstract: p.takeaway, datePublished: `${p.published}T00:00:00+05:30`, dateModified: `${p.updated}T00:00:00+05:30`, inLanguage: 'en', articleSection: p.category, image: { '@type': 'ImageObject', url: `${site.url}/blog/${p.slug}.png`, width: 1200, height: 630 }, author: { '@id': `${site.url}/#person`, name: site.name, url: `${site.url}/` }, publisher: { '@id': `${site.url}/#person`, name: site.name, url: `${site.url}/` }, isPartOf: { '@type': 'Blog', '@id': `${site.url}/blog/#blog` }, citation: p.sources.map(s => s.url) },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: `${site.url}/` }, { '@type': 'ListItem', position: 2, name: 'Blog', item: `${site.url}/blog/` }, { '@type': 'ListItem', position: 3, name: p.title, item: url }] },
  ] }} /><article className="wrap article"><nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/blog/">Blog</Link><span aria-hidden="true">/</span><span aria-current="page">{p.title}</span></nav><header className="article-header"><div className="article-heading"><p className="eyebrow">{p.category}</p><h1>{p.title}</h1><p className="article-deck">{p.description}</p></div><div className="article-byline"><Image src="/images/avatar-128.webp" alt="" width={40} height={40} /><div><Link href="/">{site.name}</Link><span>Co-Founder &amp; CTO, Whitestork Software</span></div><div className="article-meta"><time dateTime={p.published}>Published {displayDate(p.published)}</time>{p.updated !== p.published && <time dateTime={p.updated}>Updated {displayDate(p.updated)}</time>}<span>{readingMinutes(p)} min read</span></div></div></header>{p.hero && <figure className="article-cover"><Image src={p.hero.src} alt={p.hero.alt} width={p.hero.width} height={p.hero.height} loading="eager" fetchPriority="high" sizes="(max-width: 760px) calc(100vw - 40px), (max-width: 1000px) calc(100vw - 56px), 1180px" /></figure>}<div className="article-layout"><ArticleNavigation slug={p.slug} items={[{ id: 'takeaway', label: 'The short answer' }, ...p.sections.map(s => ({ id: s.id, label: s.tocLabel ?? s.title })), ...(p.faqs.length ? [{ id: 'questions', label: 'Questions & answers' }] : []), { id: 'references', label: 'References' }]} /><div className="article-body"><KeyTakeaway id="takeaway" label="THE SHORT ANSWER" summary={p.takeaway} />{p.sections.map(s => <section key={s.id} id={s.id}><h2>{s.title}</h2>{s.paragraphs.map(text => <p key={text}>{text}</p>)}{s.markdown && <ArticleMarkdown>{s.markdown}</ArticleMarkdown>}{s.bullets && <ul>{s.bullets.map(b => <li key={b}>{b}</li>)}</ul>}{s.code && <pre><code>{s.code}</code></pre>}</section>)}{p.faqs.length > 0 && <section id="questions"><h2>Questions &amp; answers</h2>{p.faqs.map(f => <div key={f.question}><h3>{f.question}</h3><p>{f.answer}</p></div>)}</section>}<section id="references" className="article-references"><h2>References &amp; further reading</h2><ol>{p.sources.map(s => <li key={s.url}><a href={s.url}>{s.title} ↗</a></li>)}</ol></section>{p.links && <section aria-label="Related resources"><h2>Put the ideas to work</h2><ul>{p.links.map(link=><li key={link.href}><Link href={link.href}>{link.title} ↗</Link></li>)}</ul></section>}<aside className="author-card"><Image src="/images/avatar-128.webp" alt="Ashish Makwana" width={64} height={64} /><div><p className="eyebrow">ABOUT THE AUTHOR</p><h3><Link href="/">Ashish Makwana</Link></h3><p>I’m Co-Founder and CTO at Whitestork Software. I build SaaS platforms, cloud systems and AI products from Ahmedabad, India.</p><a className="text-link" href={site.linkedin}>Connect with me on LinkedIn ↗</a></div></aside></div></div></article>{related.length > 0 && <section className="wrap related"><p className="eyebrow">KEEP EXPLORING</p>{related.map(r => <div key={r.slug}><h2><Link href={`/blog/${r.slug}/`}>{r.title} ↗</Link></h2><p>{r.description}</p></div>)}</section>}</BlogShell>;
}
