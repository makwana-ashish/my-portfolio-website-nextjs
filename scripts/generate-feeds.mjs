import {createElement as h} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import sharp from 'sharp';
import {writeFile,readFile,access} from 'node:fs/promises';
import {posts,postText} from '../lib/posts.ts';
import {site} from '../lib/content.ts';
const root=new URL('../public/',import.meta.url);
const absolute=value=>new URL(value,site.url+'/').href;
const xml=value=>String(value).replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c]));
const date=value=>`${value}T00:00:00+05:30`;
const fallbacks=new Set();
export async function generateFeeds(){
 const items=[];
 for(const p of posts){
  if(p.hero&&!p.hero.alt.trim())throw Error(`Missing hero alt: ${p.slug}`);
  const image=absolute(`/blog/${p.slug}.png`);await access(new URL(`blog/${p.slug}.png`,root));
  const source=postText(p).replace(/^# .*\n/,'');
  if(/\[AUTHOR INPUT\]/.test(source))throw Error(`Author placeholder: ${p.slug}`);
  if(/TODO|<!--/.test(source))console.warn(`Editorial marker: ${p.slug}`);
  if(p.description.length<120||p.description.length>165)console.warn(`Description length ${p.description.length}: ${p.slug}`);
  for(const match of source.matchAll(/!\[([^\]]*)\]\(([^\s)]+)(?:\s+"[^"]*")?\)/g)){
   if(!match[1].trim())throw Error(`Missing image alt: ${p.slug}`);
   if(/\.svg$/i.test(match[2])){
    const input=new URL(match[2].replace(/^\//,''),root);const output=new URL(input.href.replace(/\.svg$/i,'.png'));
    await sharp(await readFile(input)).resize({width:1600}).png().toFile(output.pathname);fallbacks.add(output.pathname);
   }
  }
  const html=renderToStaticMarkup(h(Markdown,{remarkPlugins:[remarkGfm],components:{
   a:({href,children})=>h('a',{href:absolute(href.replace(/\.svg(?=[?#]|$)/i,'.png'))},children),
   img:({src,alt})=>{if(!alt?.trim())throw Error(`Missing alt: ${p.slug}`);return h('img',{src:absolute(String(src).replace(/\.svg(?=[?#]|$)/i,'.png')),alt});}
  }},source));
  const url=absolute(`/blog/${p.slug}/`);
  const content=html+`<p><em>Originally published at <a href="${url}">${url}</a> by Ashish Makwana. Read more at <a href="${site.url}/blog/">ashishmakwana.com/blog</a>.</em></p>`;
  items.push({id:url,url,title:p.title,content_html:content,summary:p.description,image,date_published:date(p.published),date_modified:date(p.updated),authors:[{name:'Ashish Makwana',url:site.url+'/'}],tags:p.tags??[p.category]});
 }
 const title='Ashish Makwana — Engineering notebook';
 const newest=posts.map(p=>p.updated).sort().at(-1);
 const feed=`<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/"><channel><title>${title}</title><link>${site.url}/blog/</link><description>Notes on software, systems and technical leadership.</description><language>en</language><lastBuildDate>${new Date(date(newest)).toUTCString()}</lastBuildDate><image><url>${site.url}/icon-192.png</url><title>${title}</title><link>${site.url}/blog/</link></image><copyright>Copyright ${newest.slice(0,4)} Ashish Makwana</copyright><generator>Ashish Makwana static publishing</generator><atom:link href="${site.url}/feed.xml" rel="self" type="application/rss+xml"/>${items.map(i=>`\n<item><title>${xml(i.title)}</title><link>${i.url}</link><guid isPermaLink="true">${i.id}</guid><description>${xml(i.summary)}</description>${i.tags.map(t=>`<category>${xml(t)}</category>`).join('')}<pubDate>${new Date(i.date_published).toUTCString()}</pubDate><dc:creator>Ashish Makwana</dc:creator><content:encoded><![CDATA[${i.content_html.replaceAll(']]>',']]]]><![CDATA[>')}]]></content:encoded><media:content url="${i.image}" medium="image" type="image/png" width="1200" height="630"/></item>`).join('')}\n</channel></rss>`;
 await writeFile(new URL('feed.xml',root),feed);
 await writeFile(new URL('feed.json',root),JSON.stringify({version:'https://jsonfeed.org/version/1.1',title,home_page_url:site.url+'/blog/',feed_url:site.url+'/feed.json',language:'en',icon:site.url+'/icon-512.png',favicon:site.url+'/favicon-96.png',authors:[{name:'Ashish Makwana',url:site.url+'/'}],items},null,2));
 console.log(`Generated full RSS/JSON feeds: ${items.length} posts. PNG fallbacks: ${[...fallbacks].join(', ')||'none'}`);
}
