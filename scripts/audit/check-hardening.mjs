import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pages} from '../../lib/pages.ts';
import {posts,blogIndex} from '../../lib/posts.ts';
import {site} from '../../lib/content.ts';
const out=new URL('../../out/',import.meta.url);
const routes=['/','/blog/',...pages.map(p=>`/${p.path}/`),...posts.map(p=>`/blog/${p.slug}/`)];
for(const route of routes){
 const html=await readFile(new URL(route==='/'?'index.html':route.slice(1)+'index.html',out),'utf8');
 const graphs=[...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].flatMap(m=>JSON.parse(m[1])['@graph']??[]);
 const person=graphs.find(n=>n['@type']==='Person'&&n['@id']===site.url+'/#person');
 assert.ok(person,route+' shared Person ID');
 assert.equal(person.mainEntityOfPage,site.url+'/about/');
 assert.equal(person.hasOccupation?.name,'Chief Technology Officer');
 assert.ok(person.sameAs.every(url=>new URL(url).protocol==='https:'));
 assert.equal(new Set(person.sameAs).size,person.sameAs.length);
 if(route==='/about/')assert.ok(graphs.some(node=>node['@type']==='AboutPage'&&node.mainEntity?.['@id']===person['@id']));
 assert.equal(person?.worksFor?.['@id'],`${site.company}/#organization`,route);
 assert.ok(graphs.some(n=>n['@type']==='Organization'&&n['@id']===person.worksFor['@id']),route);
 if(route==='/blog/'){assert.ok(html.includes('aria-label="Breadcrumb"'));assert.ok(graphs.some(n=>n['@type']==='BreadcrumbList'));}
 if(route==='/'){assert.ok(!html.includes('aria-label="Explore '));assert.ok(html.includes('class="project-mark" aria-hidden="true"'));}
 assert.ok(!html.includes('TODO(content)'),'Internal editorial note leaked');
}
const sitemap=await readFile(new URL('sitemap.xml',out),'utf8');
const dates=new Map([['/',site.updatedAt],['/blog/',blogIndex.updatedAt],...pages.map(p=>[`/${p.path}/`,p.updatedAt]),...posts.map(p=>[`/blog/${p.slug}/`,p.updatedAt])]);
for(const block of sitemap.matchAll(/<url>(.*?)<\/url>/gs)){
 const url=block[1].match(/<loc>(.*?)<\/loc>/)[1];const date=block[1].match(/<lastmod>(.*?)<\/lastmod>/)?.[1];const expected=dates.get(new URL(url).pathname);
 assert.equal(date?.slice(0,10),expected,url);
 if(expected)assert.match(expected,/^\d{4}-\d{2}-\d{2}$/);
}
const missing=await readFile(new URL('404.html',out),'utf8');
for(const href of ['/case-studies/','/blog/','/expertise/'])assert.ok(missing.includes(`href="${href}"`));
assert.ok(missing.includes('noindex'));
console.log('PASS: shared entities on24pages, accessible link markup, blog breadcrumb, explicit dates,404recovery and private TODOs.');

// The approved title table is the review contract for browser and social metadata.
const titleTable=await readFile(new URL('../../TITLE_PROPOSALS.md',import.meta.url),'utf8');
const decode=value=>value.replaceAll('&#x27;', "'").replaceAll('&#39;', "'").replaceAll('&amp;','&').replaceAll('&quot;','"').replaceAll('&#124;','|');
for(const row of titleTable.split('\n').filter(line=>line.startsWith('| /'))){
 const [route,,approved]=row.slice(2,-2).split(' | ');
 const expected=decode(approved);
 const html=await readFile(new URL(route.slice(1)+'index.html',out),'utf8');
 assert.equal(decode(html.match(/<title>(.*?)<\/title>/s)?.[1]??''),expected,route+' document title');
 for(const [attribute,key] of [['property','og:title'],['name','twitter:title']]){
  const value=html.match(new RegExp(`<meta ${attribute}="${key}" content="([^"]*)"`))?.[1];
  assert.equal(decode(value??''),expected.replace(/ \| Ashish Makwana$/,''),route+' '+key);
 }
}
console.log('PASS: all 15 approved document titles and matching unbranded social titles.');
