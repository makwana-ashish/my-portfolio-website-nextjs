import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {posts,readingMinutes,articleWordCount} from '../lib/posts.ts';
const out=new URL('../out/',import.meta.url);
for(const slug of ['multi-tenant-rag-saas','mcp-server-authentication-oauth']){
 const post=posts.find(p=>p.slug===slug);
 const html=await readFile(new URL(`blog/${slug}/index.html`,out),'utf8');
 assert.ok(!/AUTHOR INPUT|EDITOR NOTES|noindex|UNPUBLISHED DRAFT|2027-01-03|2026-12-20/.test(html));
 const blocks=[...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)];assert.equal(blocks.length,1);
 const graph=JSON.parse(blocks[0][1])['@graph'];
 const article=graph.find(n=>n['@type']==='BlogPosting');
 assert.equal(article.wordCount,articleWordCount(post));assert.equal(article.timeRequired,`PT${readingMinutes(post)}M`);
 assert.equal(article.datePublished,`${post.published}T00:00:00+05:30`);
 assert.equal(article.dateModified,`${post.updated}T00:00:00+05:30`);
 const faq=graph.find(n=>n['@type']==='FAQPage');assert.equal(faq.mainEntity.length,6);
 assert.deepEqual(faq.mainEntity.map(q=>({question:q.name,answer:q.acceptedAnswer.text})),post.faqs);
 for(const file of ['blog/index.html','feed.xml','sitemap.xml','llms.txt','llms-full.txt'])assert.ok((await readFile(new URL(file,out),'utf8')).includes(`/blog/${slug}/`));
 await access(new URL(`blog/${slug}.txt`,out));await access(new URL(`blog/${slug}.png`,out));
}
console.log('PASS: both new articles, real dates, six matching FAQs each, calculated metadata and complete discovery outputs.');
