import { writeFile, mkdir } from 'node:fs/promises';
import { posts, postText, readingMinutes, articleWordCount } from '../lib/posts.ts';
import { articleSchema } from '../lib/article-schema.ts';
import { site } from '../lib/content.ts';
const slug=process.argv[2];
const post=posts.find(p=>p.slug===slug);
if(!post)throw new Error('Expected a published-registry article slug');
const directory=new URL(`../_drafts/${slug}/`,import.meta.url);
await mkdir(directory,{recursive:true});
const canonical=`${site.url}/blog/${slug}/`,image=`${site.url}/blog/${slug}.png`,title=post.seoTitle??post.title;
const metadata={slug,canonical,lang:'en',title,h1:post.title,metaDescription:post.description,robots:'index, follow',category:post.category,author:site.name,datePublished:post.published,dateModified:post.updated,readingTime:`${readingMinutes(post)} min read`,wordCount:articleWordCount(post),
 openGraph:{'og:type':'article','og:site_name':site.name,'og:url':canonical,'og:title':title,'og:description':post.description,'og:image':image,'og:image:width':'1200','og:image:height':'630','og:image:alt':post.title,'article:published_time':`${post.published}T00:00:00+05:30`,'article:modified_time':`${post.updated}T00:00:00+05:30`},
 twitter:{'twitter:card':'summary_large_image','twitter:title':title,'twitter:description':post.description,'twitter:image':image},
 toc:[{id:'takeaway',label:'The short answer'},...post.sections.map(s=>({id:s.id,label:s.tocLabel??s.title})),{id:'questions',label:'Questions & answers'},{id:'references',label:'References'}],
};
await writeFile(new URL(`${slug}.seo.json`,directory),JSON.stringify(metadata,null,2)+'\n');
await writeFile(new URL(`${slug}.schema.json`,directory),JSON.stringify(articleSchema(post),null,2)+'\n');
await writeFile(new URL(`${slug}.md`,directory),postText(post));
console.log(`Synced Markdown, SEO and JSON-LD for ${slug}: ${readingMinutes(post)} min, ${title.length}-character title.`);

await writeFile(new URL('article.json',directory),JSON.stringify(post,null,2)+'\n');
await writeFile(new URL('article.md',directory),postText(post));

await writeFile(new URL('publication-metadata.json',directory),JSON.stringify({status:'publication-enabled local candidate',...metadata,structuredData:articleSchema(post)},null,2)+'\n');
