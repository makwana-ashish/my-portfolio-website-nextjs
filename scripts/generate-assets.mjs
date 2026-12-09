import { mkdir, writeFile, readdir, unlink } from 'node:fs/promises';
import sharp from 'sharp';
import theme from '../design/tokens.json' with { type: 'json' };
const colors = theme.colors;
await writeFile(new URL('../app/tokens.css',import.meta.url),'/* Generated from design/tokens.json. Run npm run build after token changes. */\n:root{\n'+Object.entries(colors).map(([name,value])=>`  --${name}:${value};\n`).join('')+'}\n');
import { site, projects, expertise, experience, faqs } from '../lib/content.ts';
import { identity, identityDescription } from '../lib/identity.ts';
import { posts, postText, blogIndex } from '../lib/posts.ts';
import { pages, pageText } from '../lib/pages.ts';
for (const post of posts) {
  if (/\[\[ASHISH:|REPLACE_WITH|REPLACE_OR_REMOVE/.test(JSON.stringify(post))) throw new Error(`Unresolved editorial placeholder in published post: ${post.slug}`);
}
const dir = new URL('../public/', import.meta.url);
await mkdir(dir, { recursive: true });
// Keep the original portrait as the identity master; serve size-appropriate derivatives.
await mkdir(new URL('images/',dir), { recursive: true });
for (const size of [320,480,800]) {
  for (const format of ['avif','webp']) {
    await sharp(new URL('portrait.png',dir).pathname).resize(size,size,{withoutEnlargement:true})
      .toFormat(format,{quality:format==='avif'?55:78})
      .toFile(new URL(`images/portrait-${size}.${format}`,dir).pathname);
  }
}
await sharp(new URL('portrait.png',dir).pathname).resize(128,128).webp({quality:80})
  .toFile(new URL('images/avatar-128.webp',dir).pathname);

const icon = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><rect width="512" height="512" rx="105" fill="${colors['accent']}"/><text x="58" y="334" font-family="Arial" font-size="260" font-weight="bold" letter-spacing="-24" fill="${colors['paper']}">am</text><circle cx="430" cy="324" r="20" fill="${colors['accent-soft']}"/></svg>`;
await writeFile(new URL('icon.svg', dir), icon);
for (const [name, size] of [['favicon-96.png',96],['apple-touch-icon.png',180],['icon-192.png',192],['icon-512.png',512]]) await sharp(Buffer.from(icon)).resize(size,size).png().toFile(new URL(name,dir).pathname);
// Include several raster sizes so legacy clients and search crawlers have a suitable image.
const faviconSizes = [16, 32, 48, 96];
const faviconImages = await Promise.all(faviconSizes.map(size => sharp(Buffer.from(icon)).resize(size,size).png().toBuffer()));
const icoHeader = Buffer.alloc(6 + 16 * faviconSizes.length);
icoHeader.writeUInt16LE(1,2);
icoHeader.writeUInt16LE(faviconSizes.length,4);
let imageOffset = icoHeader.length;
for (const [index, size] of faviconSizes.entries()) {
  const entryOffset = 6 + index * 16;
  icoHeader[entryOffset] = size;
  icoHeader[entryOffset + 1] = size;
  icoHeader.writeUInt16LE(1,entryOffset + 4);
  icoHeader.writeUInt16LE(32,entryOffset + 6);
  icoHeader.writeUInt32LE(faviconImages[index].length,entryOffset + 8);
  icoHeader.writeUInt32LE(imageOffset,entryOffset + 12);
  imageOffset += faviconImages[index].length;
}
await writeFile(new URL('favicon.ico',dir),Buffer.concat([icoHeader,...faviconImages]));
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="${colors['paper']}"/><rect width="22" height="630" fill="${colors['accent']}"/><text x="80" y="105" font-family="Arial" font-size="25" fill="${colors['accent']}">ASHISH MAKWANA / CO-FOUNDER &amp; CTO</text><text x="80" y="245" font-family="Arial" font-size="76" fill="${colors['ink']}">Good products.</text><text x="80" y="335" font-family="Arial" font-size="76" fill="${colors['ink']}">Strong systems.</text><text x="80" y="430" font-family="Georgia" font-style="italic" font-size="82" fill="${colors['accent']}">People first.</text><text x="82" y="555" font-family="Arial" font-size="23" fill="${colors['muted']}">SaaS · Cloud · AI</text><text x="850" y="555" font-family="Arial" font-size="21" fill="${colors['muted']}">ashishmakwana.com</text></svg>`;
await sharp(Buffer.from(og)).png().toFile(new URL('og-image.png',dir).pathname);
// Reflect the newest recorded editorial change, never the time this build ran.
const discoveryUpdatedAt = [identity.updatedAt, site.updatedAt, blogIndex.updatedAt, ...pages.map(p=>p.updatedAt), ...posts.map(p=>p.updatedAt)].filter(Boolean).sort().at(-1);
const facts = `# ${identity.name}\n\n> ${identityDescription}\n\nLast updated: ${discoveryUpdatedAt}\n\n### Key facts\n- Name: ${identity.name}\n- Role: ${identity.role}, ${identity.company}\n- Company: [${identity.company}](${identity.companyUrl})\n- Location: ${identity.city}, ${identity.region}, ${identity.country}\n- Experience: ${identity.yearsExperience} years building production software\n- Focus: ${identity.focus.join(', ')}\n- Official website: [${identity.name}](${identity.site}/)\n- Email: ${identity.email}\n- Official profiles:\n${identity.profiles.map(p=>`  - [${p.label}](${p.url})`).join('\n')}\n`;
const pageList = entries => entries.map(p=>`- [${p.title}](${site.url}/${p.path}/): ${p.description}`).join('\n');
const projectPages=pages.filter(p=>p.path.startsWith('case-studies/'));
const supplementaryPages=pages.filter(p=>['privacy','resources/weekly-publishing-checklist'].includes(p.path));
const otherPages=pages.filter(p=>!projectPages.includes(p)&&!supplementaryPages.includes(p));
const summary = `${facts}\n## Case studies\n${pageList(projectPages)}\n\n## Pages and guides\n${pageList(otherPages)}\n\n## Blog\n- [Blog index](${site.url}/blog/)\n${posts.map(p=>`- [${p.title}](${site.url}/blog/${p.slug}/): ${p.description}`).join('\n')}\n\n## Company versions (whitestorksoft.com)\n${projects.map(p=>`- [${p.name}](${site.company}/case-studies/${p.slug}/): ${p.detail}`).join('\n')}\n\n## Feeds and text exports\n- [RSS feed](${site.url}/feed.xml)\n- [Full plain-text website](${site.url}/llms-full.txt)\n\n## Optional\n${pageList(supplementaryPages)}\n`;
const full = `${summary}\n## Expertise\n${expertise.map(e=>`### ${e.title}\n${e.text}\n${e.tools}\n`).join('\n')}\n## Experience\n${experience.map(e=>`### ${e.company} — ${e.role}\n${e.dates}\n${e.text}\n`).join('\n')}\n## Education\nB.Sc. Information Technology, Shree Swami Vivekananda College.\n\n## Questions and answers\n${faqs.map(f=>`### ${f.question}\n${f.answer}\n`).join('\n')}\n## Attribution\nProject descriptions refer to Whitestork Software company case studies, not a claim of sole authorship.\n`;
const blogFull = posts.map(p => `\nCanonical URL: ${site.url}/blog/${p.slug}/\n\n${postText(p)}`).join("\n");
const pageFull = pages.map(p => `\nCanonical URL: ${site.url}/${p.path}/\n\n${pageText(p)}\n## Related pages\n${p.links.map(l => `- [${l.title}](${new URL(l.href,site.url).href}): ${l.description}`).join('\n')}`).join('\n');
for (const name of ['llms.txt','llm.txt']) await writeFile(new URL(name,dir),summary);
for (const name of ['llms-full.txt','llm-full.txt']) await writeFile(new URL(name,dir),full + blogFull + pageFull);
await writeFile(new URL('site.webmanifest',dir),JSON.stringify({name:site.name,short_name:'Ashish',id:'/',start_url:'/',display:'browser',background_color:colors.paper,theme_color:colors.accent,icons:[{src:'/icon-192.png',sizes:'192x192',type:'image/png'},{src:'/icon-512.png',sizes:'512x512',type:'image/png'}]},null,2));
await writeFile(new URL('CNAME',dir),new URL(site.url).hostname+'\n');
await writeFile(new URL('.nojekyll',dir),'');
console.log('Generated social image, icons, manifest, AI summaries and hosting files.');

const escapeXml = value => value.replace(/[<>&"']/g, c => ({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c]));
await mkdir(new URL('blog/',dir),{recursive:true});
// This directory contains generated blog assets only; remove obsolete draft/deleted-post exports.
for (const name of await readdir(new URL('blog/',dir))) {
  if (/\.(png|txt)$/.test(name)) await unlink(new URL(`blog/${name}`,dir));
}
const cards = [{slug:'og-index',title:'Engineering notes & ideas',category:'THE ENGINEERING NOTEBOOK'}, ...posts];
for (const p of cards) {
  if (p.hero) {
    await sharp(new URL((p.socialImage ?? p.hero.src).slice(1),dir).pathname).resize(1200,630,{fit:'contain',background:colors.paper}).png().toFile(new URL(`blog/${p.slug}.png`,dir).pathname);
    continue;
  }
  const words=p.title.split(' '); const lines=[]; let line='';
  for(const word of words) {if((line+' '+word).trim().length>30 && line){lines.push(line);line=word;}else{line=(line+' '+word).trim();}}
  if(line) lines.push(line);
  const image=`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="${colors['paper']}"/><rect width="22" height="630" fill="${colors['accent']}"/><text x="80" y="100" font-family="Arial" font-size="23" fill="${colors['accent']}">${escapeXml(p.category.toUpperCase())}</text>${lines.map((l,i)=>`<text x="80" y="${210+i*76}" font-family="Arial" font-size="60" fill="${colors['ink']}">${escapeXml(l)}</text>`).join('')}<text x="80" y="565" font-family="Arial" font-size="24" fill="${colors['muted']}">Ashish Makwana · Co-Founder &amp; CTO</text><text x="890" y="565" font-family="Arial" font-size="20" fill="${colors['muted']}">${escapeXml(new URL(site.url).hostname)}</text></svg>`;
  await sharp(Buffer.from(image)).png().toFile(new URL(`blog/${p.slug}.png`,dir).pathname);
}
for(const p of posts) await writeFile(new URL(`blog/${p.slug}.txt`,dir),`Canonical URL: ${site.url}/blog/${p.slug}/\n\n${postText(p)}`);
const feed=`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Ashish Makwana — Engineering notebook</title><link>${site.url}/blog/</link><description>Notes on software, systems and technical leadership.</description><language>en</language><atom:link href="${site.url}/feed.xml" rel="self" type="application/rss+xml"/>${posts.map(p=>`<item><title>${escapeXml(p.title)}</title><link>${site.url}/blog/${p.slug}/</link><guid isPermaLink="true">${site.url}/blog/${p.slug}/</guid><description>${escapeXml(p.description)}</description><category>${escapeXml(p.category)}</category><pubDate>${new Date(p.published+'T00:00:00+05:30').toUTCString()}</pubDate></item>`).join('')}</channel></rss>`;
await writeFile(new URL('feed.xml',dir),feed);
console.log(`Generated ${posts.length} article text exports, social cards and RSS feed.`);

await mkdir(new URL('pages/',dir),{recursive:true});
for(const name of await readdir(new URL('pages/',dir))) {
  if(name.endsWith('.png')) await unlink(new URL(`pages/${name}`,dir));
}
for(const page of pages) {
  const title=page.heading.replace('\n',' '); const lines=[]; let line='';
  for(const word of title.split(' ')) { if((line+' '+word).trim().length>29 && line){lines.push(line);line=word;}else{line=(line+' '+word).trim();} }
  if(line) lines.push(line);
  const image=`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="${colors['paper']}"/><rect width="22" height="630" fill="${colors['accent']}"/><text x="80" y="100" font-family="Arial" font-size="21" fill="${colors['accent']}">${escapeXml(page.label)}</text>${lines.map((l,i)=>`<text x="80" y="${240+i*82}" font-family="Arial" font-size="64" fill="${colors['ink']}">${escapeXml(l)}</text>`).join('')}<text x="80" y="565" font-family="Arial" font-size="24" fill="${colors['muted']}">Ashish Makwana · Co-Founder &amp; CTO</text><text x="890" y="565" font-family="Arial" font-size="20" fill="${colors['muted']}">${escapeXml(new URL(site.url).hostname)}</text></svg>`;
  await sharp(Buffer.from(image)).png().toFile(new URL(`pages/${page.path.replaceAll('/','--')}.png`,dir).pathname);
}
console.log(`Generated ${pages.length} page social cards and added full content to AI-readable exports.`);

await mkdir(new URL('downloads/',dir),{recursive:true});
for(const page of pages.filter(p=>p.download)) {
  const file = new URL(page.download.href.slice(1),dir);
  await writeFile(file,`${pageText(page)}\nCanonical page: ${site.url}/${page.path}/\n`);
}
console.log('Generated downloadable resource templates.');
