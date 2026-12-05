import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {resolve,basename} from 'node:path';
import {fileURLToPath} from 'node:url';
import sharp from 'sharp';
import {posts} from '../lib/posts.ts';
import {pages} from '../lib/pages.ts';
const root=fileURLToPath(new URL('../',import.meta.url));
const slug=process.argv[2];
assert.match(slug??'',/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const dir=resolve(root,'_drafts',slug),p=JSON.parse(await readFile(resolve(dir,'article.json'),'utf8'));
assert.equal(p.draft,true);assert.equal(p.slug,slug);assert.ok(!posts.some(post=>post.slug===slug));
assert.ok(p.description.length>=100 && p.description.length<=160,'Description should be concise and descriptive');
const ids=p.sections.map(s=>s.id);assert.equal(new Set(ids).size,ids.length);assert.ok(ids.every(id=>/^[a-z0-9-]+$/.test(id)));
assert.ok(p.sections.every(s=>s.title && s.tocLabel && (s.markdown||s.paragraphs.length)));
assert.ok(p.faqs.length>=3 && p.sources.length>=3);
const text=await readFile(resolve(dir,'article.md'),'utf8');
for(const source of p.sources){const url=new URL(source.url);assert.equal(url.protocol,'https:');assert.ok(text.includes(source.url));}
for(const match of text.matchAll(/\]\((\/[\w/-]+)\)/g)) assert.ok(pages.some(page=>`/${page.path}/`===match[1]),`Broken internal link ${match[1]}`);
const hero=await sharp(resolve(dir,'assets',basename(p.hero.src))).metadata();assert.equal(hero.width,p.hero.width);assert.equal(hero.height,p.hero.height);
const social=await sharp(resolve(dir,'assets/social-preview-1200x630.png')).metadata();assert.equal(social.width,1200);assert.equal(social.height,630);
await access(resolve(dir,'assets',basename(p.socialImage)));assert.notEqual(p.socialImage,p.hero.src);
const html=await readFile(resolve(dir,'index.html'),'utf8');assert.ok(html.includes('noindex,nofollow'));assert.equal((html.match(/<h1>/g)||[]).length,1);
for(const id of [...ids,'takeaway','questions','references']) assert.ok(html.includes(`id="${id}"`));
const meta=JSON.parse(await readFile(resolve(dir,'publication-metadata.json'),'utf8'));assert.equal(meta.description,p.description);assert.equal(meta.structuredData.headline,p.title);
for(const file of ['sitemap.xml','feed.xml','llms.txt','llm-full.txt']) assert.ok(!(await readFile(resolve(root,'out',file),'utf8')).includes(slug),`Draft leaked into ${file}`);
for(const path of [`out/blog/${slug}/index.html`,`out/blog/${slug}.png`,`public/images/${basename(p.hero.src)}`,`public/images/${basename(p.socialImage)}`]) {
 let exists=true;try{await access(resolve(root,path));}catch(e){if(e.code==='ENOENT')exists=false;else throw e;}assert.ok(!exists,`Draft asset/route leaked: ${path}`);
}
assert.equal(100*(20000/1e6+2000*3/1e6),2.6);assert.equal(2.6/80,0.0325);
console.log('PASS: draft structure, metadata, links, artwork, arithmetic, private preview and production isolation.');
