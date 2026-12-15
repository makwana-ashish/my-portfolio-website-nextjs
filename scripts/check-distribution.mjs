import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {parse} from 'parse5';
import {XMLParser,XMLValidator} from 'fast-xml-parser';
import {posts} from '../lib/posts.ts';
import {site} from '../lib/content.ts';
const out=new URL('../out/',import.meta.url);
const xml=await readFile(new URL('feed.xml',out),'utf8');
assert.equal(XMLValidator.validate(xml),true,'RSS XML must parse');
const channel=new XMLParser({ignoreAttributes:false,parseTagValue:false}).parse(xml).rss.channel;
const items=Array.isArray(channel.item)?channel.item:[channel.item];
const json=JSON.parse(await readFile(new URL('feed.json',out),'utf8'));
assert.equal(json.version,'https://jsonfeed.org/version/1.1');
assert.equal(items.length,posts.length);assert.equal(json.items.length,posts.length);
const snapshot=JSON.parse(await readFile(new URL('../tests/fixtures/feed-guids.json',import.meta.url),'utf8'));
for(const id of snapshot)assert.ok(items.some(i=>i.guid['#text']===id),`Existing GUID changed: ${id}`);
function* nodes(node){yield node;for(const child of node.childNodes??[])yield*nodes(child);}
async function verifyLinks(html,base,{feed=false}={}){
 const tree=parse(html);
 const elements=[...nodes(tree)];
 for(const node of elements){
  const attrs=Object.fromEntries((node.attrs??[]).map(a=>[a.name,a.value]));
  if(node.tagName==='img')assert.ok(attrs.alt?.trim(),`Missing image alt in ${base}`);
  if(feed){assert.ok(!['script','style','nav','form','button','iframe'].includes(node.tagName),`Interactive element in feed ${base}`);assert.ok(!Object.keys(attrs).some(k=>k.startsWith('data-')));}
  for(const name of ['href','src'])if(attrs[name]){
   if(feed)assert.match(attrs[name],/^[a-z][a-z0-9+.-]*:/i,`Relative feed URL ${attrs[name]}`);
   const url=new URL(attrs[name],base);if(url.origin!==site.url)continue;
   const pathname=decodeURIComponent(url.pathname).replace(/^\//,'');
   const file=new URL(pathname.endsWith('/')?pathname+'index.html':pathname,out);
   await access(file).catch(()=>{throw Error(`Broken internal ${name}: ${url.href} from ${base}`);});
   if(url.hash&&file.pathname.endsWith('.html')){
    const target=await readFile(file,'utf8');const id=decodeURIComponent(url.hash.slice(1));
    assert.ok([...nodes(parse(target))].some(n=>(n.attrs??[]).some(a=>a.name==='id'&&a.value===id)),`Missing anchor ${url.href}`);
   }
  }
 }
}
for(const [index,post] of posts.entries()){
 const item=items[index],j=json.items[index];const url=`${site.url}/blog/${post.slug}/`;
 assert.equal(j.date_published,`${post.published}T00:00:00+05:30`);assert.equal(j.date_modified,`${post.updated}T00:00:00+05:30`);assert.deepEqual(j.tags,post.tags??[post.category]);
 assert.equal(item.link,url);assert.equal(item.guid['#text'],url);assert.equal(j.id,url);
 assert.equal(item['dc:creator'],'Ashish Makwana');assert.equal(item['media:content']['@_url'],`${site.url}/blog/${post.slug}.png`);
 assert.equal(item['content:encoded'],j.content_html);assert.ok(j.content_html.includes('Originally published at'));
 assert.ok(!/\[AUTHOR INPUT\]|\.svg(?:["?#])|<!--/.test(j.content_html));
 await verifyLinks(j.content_html,url,{feed:true});
 const html=await readFile(new URL(`blog/${post.slug}/index.html`,out),'utf8');
 assert.ok(!/\[AUTHOR INPUT\]/.test(html));
 const editorialHtml=html.replace(/<!--(?:\s*|\/?\$[!?]?)-->/g,'');
 if(/TODO|<!--/.test(editorialHtml))console.warn(`Rendered editorial marker: ${post.slug}`);
 for(const match of html.matchAll(/<(?:link|meta)\b[^>]*(?:rel="canonical"|property="og:url")[^>]*>/g))assert.ok(!match[0].includes('utm_'));
 assert.ok(!item.link.includes('utm_'));assert.ok(!j.url.includes('utm_'));
 // Empty decorative avatars are valid on the page. Article images require meaningful alternatives.
 await verifyLinks(html.replace(/<img\b[^>]*alt=""[^>]*>/g,''),url);
 for(const file of ['llms.txt','llms-full.txt'])assert.ok((await readFile(new URL(file,out),'utf8')).includes(url));
}
console.log(`PASS: RSS XML and JSON Feed parse; ${posts.length} full items, stable GUIDs, image alternatives, absolute feed URLs, valid internal links/anchors and clean canonical metadata.`);
