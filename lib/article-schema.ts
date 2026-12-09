import { sharedEntities, personId } from './entities.ts';
import { site } from './content.ts';
import { articleWordCount, readingMinutes, type Post } from './posts.ts';

// Render and review exports use this exact graph, including the visible FAQ wording.
export function articleSchema(post: Post) {
  const url = `${site.url}/blog/${post.slug}/`;
  return { '@context': 'https://schema.org', '@graph': [
    ...sharedEntities(),
    { '@type': 'BlogPosting', '@id': `${url}#article`, url,
      mainEntityOfPage: { '@type': 'WebPage', '@id': url }, headline: post.title,
      description: post.description, abstract: post.takeaway,
      ...(!post.draft ? { datePublished: `${post.published}T00:00:00+05:30` } : {}),
      dateModified: `${post.updated}T00:00:00+05:30`, timeRequired: `PT${readingMinutes(post)}M`, wordCount: articleWordCount(post),
      inLanguage: 'en', articleSection: post.category,
      image: { '@type': 'ImageObject', url: `${site.url}/blog/${post.draft ? 'og-index' : post.slug}.png`, width: 1200, height: 630 },
      author: { '@id': personId, name: site.name, url: `${site.url}/` },
      publisher: { '@id': personId, name: site.name, url: `${site.url}/` },
      isPartOf: { '@type': 'Blog', '@id': `${site.url}/blog/#blog` }, citation: post.sources.map(source=>source.url),
    },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${site.url}/` },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${site.url}/blog/` },
      { '@type': 'ListItem', position: 3, name: post.title, item: url },
    ] },
    ...(post.faqSchema && post.faqs.length ? [{ '@type': 'FAQPage', '@id': `${url}#faq`, mainEntity: post.faqs.map(faq=>({
      '@type': 'Question', name: faq.question, acceptedAnswer: { '@type': 'Answer', text: faq.answer },
    })) }] : []),
  ] };
}
