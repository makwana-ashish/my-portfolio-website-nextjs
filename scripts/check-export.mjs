import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { site, projects, faqs } from '../lib/content.ts';
const out = new URL('../out/', import.meta.url);
const html = await readFile(new URL('index.html',out),'utf8');
for (const file of ['404.html','robots.txt','sitemap.xml','llm.txt','llm-full.txt','llms.txt','llms-full.txt','favicon.ico','icon.svg','apple-touch-icon.png','icon-192.png','icon-512.png','site.webmanifest','og-image.png','portrait.png','CNAME','.nojekyll','google48e060313dd5470e.html']) await access(new URL(file,out));
assert.equal((html.match(/<h1[ >]/g)||[]).length,1);
for (const marker of ['name="description"','rel="canonical"','property="og:title"','property="og:description"','property="og:image"','name="twitter:card"','application/ld+json',`${site.url}/og-image.png`]) assert.ok(html.includes(marker),`Missing ${marker}`);
const canonical = html.match(/rel="canonical" href="([^"]+)"/); assert.equal(canonical?.[1],`${site.url}/`);
const json = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s); const graph = JSON.parse(json[1])['@graph'];
for(const type of ['Person','ProfilePage','WebSite','Organization','FAQPage']) assert.ok(graph.some(n=>n['@type']===type));
for(const f of faqs) assert.ok(html.includes(f.question));
for(const p of projects) assert.ok(html.includes(p.name));
const robots = await readFile(new URL('robots.txt',out),'utf8'); assert.ok(robots.includes(`${site.url}/sitemap.xml`));
const sitemap = await readFile(new URL('sitemap.xml',out),'utf8'); assert.ok(sitemap.includes(`<loc>${site.url}/</loc>`));
for(const [a,b] of [['llm.txt','llms.txt'],['llm-full.txt','llms-full.txt']]) assert.equal(await readFile(new URL(a,out),'utf8'),await readFile(new URL(b,out),'utf8'));
assert.equal((await readFile(new URL('CNAME',out),'utf8')).trim(),new URL(site.url).hostname);
console.log('PASS: static content, metadata, JSON-LD, sitemap, robots, crawler summaries, icons and hosting assets.');

// Check the exported artifact, so routing and metadata regressions fail the release.
const { posts, postText } = await import('../lib/posts.ts');
assert.equal(new Set(posts.map(p => p.slug)).size, posts.length, 'Duplicate article slug');
const blog = await readFile(new URL('blog/index.html',out),'utf8');
assert.ok(blog.includes(`rel="canonical" href="${site.url}/blog/"`));
assert.equal((blog.match(/<h1[ >]/g)||[]).length,1);
const feed = await readFile(new URL('feed.xml',out),'utf8');
const llmFull = await readFile(new URL('llms-full.txt',out),'utf8');
for (const post of posts) {
  assert.match(post.slug,/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  assert.ok(post.updated >= post.published, 'Update date precedes publication');
  assert.equal(new Set(post.sections.map(s=>s.id)).size,post.sections.length,'Duplicate section anchor');
  const article = await readFile(new URL(`blog/${post.slug}/index.html`,out),'utf8');
  const url = `${site.url}/blog/${post.slug}/`;
  assert.equal((article.match(/<h1[ >]/g)||[]).length,1);
  assert.ok(article.includes(`rel="canonical" href="${url}"`));
  assert.ok(article.includes('property="og:type" content="article"'));
  assert.ok(article.includes(`${site.url}/blog/${post.slug}.png`));
  const articleJson = article.match(/<script type="application\/ld\+json">(.*?)<\/script>/s);
  const nodes = JSON.parse(articleJson[1])['@graph'];
  const schema = nodes.find(n=>n['@type']==='BlogPosting');
  assert.equal(schema.headline,post.title); assert.equal(schema.url,url);
  assert.equal(schema.author.url,`${site.url}/`);
  assert.ok(nodes.some(n=>n['@type']==='BreadcrumbList'));
  for(const section of post.sections) assert.ok(article.includes(`id="${section.id}"`));
  assert.ok(blog.includes(`/blog/${post.slug}/`));
  assert.ok(sitemap.includes(`<loc>${url}</loc>`));
  assert.ok(feed.includes(`<link>${url}</link>`));
  assert.ok(llmFull.includes(post.takeaway));
  assert.ok(llmFull.includes(postText(post)), `${post.slug}: full article missing from AI text export`);
  const text=await readFile(new URL(`blog/${post.slug}.txt`,out),'utf8');
  assert.ok(text.includes(postText(post)));
  await access(new URL(`blog/${post.slug}.png`,out));
}
console.log(`PASS: ${posts.length} static article routes, unique canonicals, article schema, anchors, social cards, RSS, sitemap and full text.`);

const { pages } = await import('../lib/pages.ts');
assert.equal(new Set(pages.map(p=>p.path)).size,pages.length,'Duplicate page route');
const allRoutes = new Set(['/', '/blog/', ...posts.map(p=>`/blog/${p.slug}/`), ...pages.map(p=>`/${p.path}/`)]);
const titles=new Set(); const descriptions=new Set();
for(const p of pages) {
  const url = `${site.url}/${p.path}/`;
  const rendered = await readFile(new URL(`${p.path}/index.html`,out),'utf8');
  assert.equal((rendered.match(/<h1[ >]/g)||[]).length,1,`${p.path}: one H1`);
  assert.ok(rendered.includes(`rel="canonical" href="${url}"`),`${p.path}: canonical`);
  assert.ok(rendered.includes(`${site.url}/pages/${p.path.replaceAll('/','--')}.png`),`${p.path}: social card`);
  assert.ok(rendered.includes('name="description"'));
  assert.ok(!titles.has(p.title),'Duplicate page title'); titles.add(p.title);
  assert.ok(!descriptions.has(p.description),'Duplicate description'); descriptions.add(p.description);
  const schema=JSON.parse(rendered.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])['@graph'];
  assert.ok(schema.some(n=>n['@type']===p.type && n.url===url));
  const crumbs=schema.find(n=>n['@type']==='BreadcrumbList').itemListElement;
  assert.equal(crumbs.at(-1).item,url);
  assert.ok(sitemap.includes(`<loc>${url}</loc>`),`${p.path}: sitemap`);
  assert.ok(llmFull.includes(p.answer),`${p.path}: AI full content`);
  for(const link of p.links.filter(l=>l.href.startsWith('/'))) assert.ok(allRoutes.has(link.href),`${p.path}: unknown related route ${link.href}`);
  for(let i=0;i<p.sections.length;i++) assert.ok(rendered.includes(`id="${p.sections[i].id ?? `section-${i+1}`}"`));
  await access(new URL(`pages/${p.path.replaceAll('/','--')}.png`,out));
}
// Verify every root-relative HTML link or local asset, including section anchors.
for(const route of allRoutes) {
  const file=new URL(route==='/'?'index.html':`${route.slice(1)}index.html`,out);
  const rendered=await readFile(file,'utf8');
  const blocks=[...rendered.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)];
  assert.ok(blocks.length, `${route}: missing JSON-LD`);
  function checkSchemaValue(value) {
    if (typeof value === 'string') assert.ok(!['undefined','null'].includes(value.trim()), `${route}: placeholder schema value`);
    else if (Array.isArray(value)) value.forEach(checkSchemaValue);
    else if (value && typeof value === 'object') Object.values(value).forEach(checkSchemaValue);
  }
  for (const block of blocks) checkSchemaValue(JSON.parse(block[1]));
  assert.ok(!rendered.includes('ashishmakwana.in'), `${route}: unrelated identity domain`);

  for(const match of rendered.matchAll(/(?:href|src)="([^"<>]+)"/g)) {
    const href=match[1].replaceAll('&amp;','&');
    if(!href.startsWith('/') && !href.startsWith('#')) continue;
    const target=new URL(href,`${site.url}${route}`);
    if(target.hash && allRoutes.has(target.pathname)) {
      const targetHtml=await readFile(new URL(target.pathname==='/'?'index.html':`${target.pathname.slice(1)}index.html`,out),'utf8');
      const id=decodeURIComponent(target.hash.slice(1));
      assert.ok(targetHtml.includes(`id="${id}"`),`${route}: missing anchor ${href}`);
    }
    if(target.pathname.endsWith('/')) assert.ok(allRoutes.has(target.pathname),`${route}: missing page ${href}`);
    else await access(new URL(target.pathname.slice(1),out));
  }
}
console.log(`PASS: ${pages.length} content pages, unique metadata, breadcrumbs, sitemap, AI text and internal links across ${allRoutes.size} routes.`);

for(const page of pages) {
  if(page.download) {
    const template=await readFile(new URL(page.download.href.slice(1),out),'utf8');
    assert.ok(template.includes(page.answer));
    assert.ok(template.includes(`${site.url}/${page.path}/`));
    const resourceHtml=await readFile(new URL(`${page.path}/index.html`,out),'utf8');
    assert.ok(resourceHtml.includes(`href="${page.download.href}"`));
  }
  if(page.primaryAction?.href.startsWith('/')) assert.ok(allRoutes.has(page.primaryAction.href));
}
assert.ok(html.includes('class="hero-identity"'));
for(const post of posts.slice(0,2)) assert.ok(html.includes(`/blog/${post.slug}/`),'Homepage should surface latest articles');
console.log('PASS: resource downloads, enquiry actions and homepage article discovery.');

for(const employer of ['ScaleTech Solutions','WebOccult']) {
  assert.ok(html.includes(employer),'Missing confirmed career role');
  assert.ok(llmFull.includes(employer),'AI text is missing confirmed career role');
}
console.log('PASS: confirmed career history.');

const healthPost=posts.find(p=>p.slug==='white-label-mental-health-platform');
assert.ok(healthPost,'Missing supplied healthtech article');
const healthHtml=await readFile(new URL('blog/white-label-mental-health-platform/index.html',out),'utf8');
assert.equal((healthHtml.match(/<table>/g)||[]).length,2,'Missing buyer comparison tables');
assert.ok(healthHtml.includes(healthPost.hero.src));
assert.ok(healthHtml.includes('business associate'));
assert.ok(!healthHtml.includes('href="/#services"'),'Outdated services link');
for(const source of healthPost.sources) assert.ok(healthHtml.includes(source.url),'Missing visible citation');
assert.ok(llmFull.includes('Build or buy a white-label platform?'),'AI export lost Markdown sections');
console.log('PASS: supplied buyer guide, rich tables, cover image, citations and Markdown text exports.');

const { default: sharp } = await import('sharp');
const coverMeta=await sharp(new URL(healthPost.hero.src.slice(1),out).pathname).metadata();
assert.equal(coverMeta.width,healthPost.hero.width);
assert.equal(coverMeta.height,healthPost.hero.height);
const socialMeta=await sharp(new URL(`blog/${healthPost.slug}.png`,out).pathname).metadata();
assert.equal(socialMeta.width,1200);assert.equal(socialMeta.height,630);
assert.ok(healthHtml.includes('article-toc-mobile'),'Missing collapsible mobile contents');
assert.ok(healthHtml.includes('article-progress'),'Missing reading progress');
for (const section of healthPost.sections) assert.ok(healthHtml.includes(section.tocLabel ?? section.title),'Missing section navigation label');
assert.ok(healthPost.socialImage && healthPost.socialImage !== healthPost.hero.src,'Keep on-page illustration separate from social cover');
console.log('PASS: article illustration, social cover and responsive navigation exports.');

for(const route of allRoutes) {
  const rendered=await readFile(new URL(route==='/'?'index.html':`${route.slice(1)}index.html`,out),'utf8');
  for(const note of ['Original editorial illustration created with OpenAI','Original cover graphic supplied with the author','Company product details are attributed to Whitestork Software. Hypothetical engineering examples are labeled separately.']) {
    assert.ok(!rendered.includes(note),`${route}: production note leaked into public output`);
  }
}
console.log('PASS: public pages contain no internal image-generation credits or production captions.');

assert.deepEqual(new Set(posts.map(p=>p.slug)),new Set(['mcp-server-authentication-oauth','multi-tenant-rag-saas','mcp-server-for-saas','amazon-ergo-bedrock-saas-evaluation','white-label-mental-health-platform']));
for(const slug of ['tenant-boundaries-before-database-design','nextjs-static-export-github-pages','writing-technical-articles-for-people-and-search']) {
  for(const filename of [`blog/${slug}/index.html`,`blog/${slug}.txt`,`blog/${slug}.png`]) {
    await assert.rejects(access(new URL(filename,out)),{code:'ENOENT'},`Archived asset remains: ${filename}`);
  }
  for(const content of [html,blog,feed,sitemap,llmFull]) assert.ok(!content.includes(`/blog/${slug}`),'Archived article remains discoverable');
}
console.log('PASS: the five reviewed articles are published; archived routes and assets are absent.');

for(const guide of pages.filter(p=>p.guide)) {
  const rendered=await readFile(new URL(`${guide.path}/index.html`,out),'utf8');
  assert.ok(rendered.includes('<article class="wrap content-page"'));
  const nodes=JSON.parse(rendered.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])['@graph'];
  const article=nodes.find(n=>n['@type']==='TechArticle');
  assert.equal(article.headline,guide.title);assert.equal(article.author['@id'],`${site.url}/#person`);
  assert.equal(article.dateModified,`${guide.guide.updated}T00:00:00+05:30`);
  assert.equal(new Set(guide.sections.map(s=>s.id)).size,guide.sections.length);
  for(const ref of guide.references) assert.ok(rendered.includes(`href="${ref.href}"`),'Guide is missing visible reference');
  assert.ok(rendered.includes('<table>'),'Guide decision tables did not render');
  assert.ok(rendered.includes('id="guide-questions"'));assert.ok(rendered.includes('id="guide-references"'));
  assert.ok(llmFull.includes(guide.sections[0].markdown),'Guide body missing from AI-readable export');
  for(const outcome of guide.guide.outcomes) assert.ok(rendered.includes(outcome));
}
console.log('PASS: field-guide content, tables, stable sections, authorship, references and TechArticle metadata.');

const privacyHtml=await readFile(new URL('privacy/index.html',out),'utf8');
assert.ok(privacyHtml.includes('Analytics preferences'));
assert.ok(privacyHtml.includes('180 days'));
for(const route of allRoutes) {
  const rendered=await readFile(new URL(route==='/'?'index.html':`${route.slice(1)}index.html`,out),'utf8');
  assert.ok(rendered.includes('Analytics preferences'),`${route}: missing consent settings`);
  assert.ok(!/<script[^>]+src="https:\/\/(?:www\.)?googletagmanager\.com/.test(rendered),'Google script must not load in initial HTML before consent');
  assert.ok(!rendered.includes('googletagmanager.com/ns.html'),'Consent must not be bypassed by a noscript iframe');
}
console.log('PASS: privacy page, persistent preferences control and no unconsented Google HTML embeds.');

const indexNowConfig = JSON.parse(await readFile(new URL('../indexnow/config.json', import.meta.url), 'utf8'));
assert.equal((await readFile(new URL(`${indexNowConfig.key}.txt`, out), 'utf8')).trim(), indexNowConfig.key);
assert.ok(/^[a-f0-9]{32}$/.test(indexNowConfig.key));
console.log('PASS: IndexNow ownership key is included in the static export.');

for (const path of ['', 'blog/', ...pages.map(p=>`${p.path}/`), ...posts.map(p=>`blog/${p.slug}/`)]) {
  const pageHtml = await readFile(new URL(`${path}index.html`, out), 'utf8');
  const documentTitle = pageHtml.match(/<title>(.*?)<\/title>/s)?.[1] ?? '';
  assert.equal(documentTitle.split(site.name).length - 1, posts.some(p => path === `blog/${p.slug}/`) ? 0 : 1, `Author branding should appear once in title: /${path}`);
}
for (const file of ['404.html', '404/index.html', '_not-found/index.html']) {
  const errorHtml = await readFile(new URL(file, out), 'utf8');
  assert.ok(errorHtml.includes('<title>Page not found | Ashish Makwana</title>'), `404 needs its own title: ${file}`);
  assert.ok(!/<link[^>]+rel="canonical"/.test(errorHtml), `404 must not canonicalize to the homepage: ${file}`);
  assert.ok(!/<meta[^>]+property="og:url"/.test(errorHtml), `404 must not inherit homepage social URL: ${file}`);
  assert.ok(/name="robots" content="[^"]*noindex/.test(errorHtml), `404 must remain noindex: ${file}`);
}
console.log('PASS: approved article titles omit the author suffix; other titles name the author once; 404 metadata has no homepage canonical or social URL.');

const portraitTag = [...html.matchAll(/<img\b[^>]*>/g)].map(m=>m[0]).find(tag=>tag.includes('src="/images/portrait-480.webp"'));
assert.ok(portraitTag && /fetchpriority="high"/i.test(portraitTag) && portraitTag.includes('loading="eager"'), 'Portrait must be eager and high priority');
assert.ok(/srcset=/i.test(portraitTag) && html.includes('type="image/avif"'), 'Portrait needs responsive sources');
for (const width of [320,480,800]) for (const format of ['avif','webp']) assert.ok((await readFile(new URL(`images/portrait-${width}.${format}`,out))).length < 50000, 'Portrait exceeds 50 KB budget');
assert.ok((await readFile(new URL('images/avatar-128.webp',out))).length < 5000, 'Avatar exceeds 5 KB budget');
for (const post of posts) {
  const article=await readFile(new URL(`blog/${post.slug}/index.html`,out),'utf8');
  assert.ok(!article.includes('src="/portrait.png"'), 'Article must use small avatars');
  if (post.hero) {
    const cover=[...article.matchAll(/<img\b[^>]*>/g)].map(m=>m[0]).find(tag=>tag.includes(`src="${post.hero.src}"`));
    assert.ok(cover?.includes('loading="eager"') && /fetchpriority="high"/i.test(cover), 'Article cover must be eager and high priority');
  }
}
for (const slug of ['saas-architecture','ai-integration','cloud-infrastructure','engineering-leadership']) assert.ok(html.includes(`href="/expertise/${slug}/"`), `Missing homepage expertise link: ${slug}`);
const heroHeading=html.match(/<h1\b[^>]*id="hero-title"[^>]*>(.*?)<\/h1>/s)?.[1].replace(/<[^>]*>/g,'').replace(/&amp;/g,'&');
assert.ok(heroHeading?.includes('CTO Good products. Strong systems. People first.'), 'Homepage heading needs readable word boundaries');
for (const page of pages) {
  const pageHtml=await readFile(new URL(`${page.path}/index.html`,out),'utf8');
  const heading=pageHtml.match(/<h1\b[^>]*>(.*?)<\/h1>/s)?.[1].replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/&quot;/g,'\"').replace(/&#x27;/g,"'");
  assert.equal(heading,page.heading.replaceAll('\n',' '),'Multi-line headings need textual whitespace');
}
console.log('PASS: responsive image budgets, hero priority, readable headings and direct expertise discovery.');

// Validate the actual raster images, not just the existence of favicon links.
const faviconPng = await readFile(new URL('favicon-96.png',out));
const pngMetadata = await sharp(faviconPng).metadata();
assert.equal(pngMetadata.width,96);
assert.equal(pngMetadata.height,96);
const faviconIco = await readFile(new URL('favicon.ico',out));
assert.equal(faviconIco.readUInt16LE(0),0);
assert.equal(faviconIco.readUInt16LE(2),1);
assert.equal(faviconIco.readUInt16LE(4),4);
for (const [index,size] of [16,32,48,96].entries()) {
  const offset=6+index*16;
  assert.equal(faviconIco[offset],size);
  assert.equal(faviconIco[offset+1],size);
  const length=faviconIco.readUInt32LE(offset+8),start=faviconIco.readUInt32LE(offset+12);
  assert.ok(start+length<=faviconIco.length);
  const image=await sharp(faviconIco.subarray(start,start+length)).metadata();
  assert.equal(image.width,size);
  assert.equal(image.height,size);
}
for (const path of ['', 'blog/', ...pages.map(p=>`${p.path}/`), ...posts.map(p=>`blog/${p.slug}/`)]) {
  const html=await readFile(new URL(`${path}index.html`,out),'utf8');
  assert.ok(/<link rel="icon" href="\/favicon-96\.png"[^>]*sizes="96x96"/.test(html),`Missing raster favicon: /${path}`);
}
console.log('PASS: 96px PNG and valid 16/32/48/96px ICO images, with raster favicon discovery across all pages.');
