import { readFile, writeFile, mkdir, rename } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve, dirname } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
export function canonicalUrl(value, origin) {
  const url = new URL(value, origin);
  if (url.origin !== origin || url.username || url.password || url.search || url.hash || !url.pathname.endsWith('/') || /%(?:2e|2f|5c)/i.test(url.pathname)) throw new Error(`Not a canonical site page: ${value}`);
  return url.href;
}
export function sitemapUrls(xml, origin) {
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => canonicalUrl(m[1].replaceAll('&amp;', '&'), origin));
  if (!urls.length || urls.length > 10000) throw new Error('Sitemap must contain 1–10000 canonical pages.');
  return [...new Set(urls)];
}
// Compare content, metadata and structured data, excluding changing Next.js bundle IDs/hydration.
export function fingerprint(html) {
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1];
  if (!main) throw new Error('Expected an exported content page with a main element.');
  const metadata = [...html.matchAll(/<(?:title\b[^>]*>[\s\S]*?<\/title|meta\b[^>]*|link\b[^>]*rel="canonical"[^>]*)>/gi)].map(m=>m[0]);
  const schema = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]);
  return createHash('sha256').update(JSON.stringify([main.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,''),metadata,schema])).digest('hex');
}
export async function run({ projectRoot = root, args = [], request = fetch, log = console.log } = {}) {
  const dryRun = args.includes('--dry-run');
  if (args.some(a => a.startsWith('--') && a !== '--dry-run')) throw new Error('Usage: npm run indexnow:submit -- [--dry-run] [/page/ ...]');
  const config = JSON.parse(await readFile(resolve(projectRoot,'indexnow/config.json'),'utf8'));
  const { origin, key, endpoint } = config;
  if (origin !== 'https://ashishmakwana.com' || endpoint !== 'https://api.indexnow.org/indexnow' || !/^[a-f0-9]{32}$/.test(key)) throw new Error('Unexpected IndexNow configuration.');
  const keyPath = `/${key}.txt`;
  if ((await readFile(resolve(projectRoot,`out${keyPath}`),'utf8')).trim() !== key) throw new Error('Build the key file before submitting.');
  const urls = sitemapUrls(await readFile(resolve(projectRoot,'out/sitemap.xml'),'utf8'),origin);
  const current = {};
  for (const url of urls) {
    const path = decodeURIComponent(new URL(url).pathname);
    const html = await readFile(resolve(projectRoot,`out${path}index.html`),'utf8');
    current[url] = fingerprint(html);
  }
  const stateFile = resolve(projectRoot,'.cache/indexnow/submitted.json');
  let previous = {};
  try {
    const saved=JSON.parse(await readFile(stateFile,'utf8'));
    if (saved.version!==1 || saved.origin!==origin || !saved.pages || typeof saved.pages!=='object') throw new Error('Invalid IndexNow submission state.');
    previous=saved.pages;
    for (const url of Object.keys(previous)) canonicalUrl(url,origin);
  } catch(error) { if (error.code!=='ENOENT') throw error; }
  const explicit = args.filter(a=>!a.startsWith('--')).map(a=>canonicalUrl(a,origin));
  for (const url of explicit) if (!(url in current) && !(url in previous)) throw new Error(`URL is neither published nor previously submitted: ${url}`);
  const selected = [...new Set(explicit.length ? explicit : [...Object.keys(current).filter(url=>current[url]!==previous[url]),...Object.keys(previous).filter(url=>!(url in current))])];
  if (!selected.length) { log('No new, updated or removed pages to notify.'); return { submitted:0 }; }
  log(`${dryRun?'DRY RUN':'Checking deployed pages'}: ${selected.length} URL(s)`);
  for (const url of selected) log(`${url in current?'publish/update':'remove'} ${url}`);
  if (dryRun) { log('No network requests made and no submission state changed.'); return { submitted:0, planned:selected }; }
  const get = url=>request(url,{redirect:'manual',signal:AbortSignal.timeout(20000)});
  const keyResponse=await get(`${origin}${keyPath}`);
  if (keyResponse.status!==200 || (await keyResponse.text()).trim()!==key) throw new Error('The IndexNow key is not live yet. Push/deploy the release, then retry.');
  // Fail before notifying if the deployment is stale, redirected, or serving a soft 404.
  for (const url of selected) {
    const response=await get(url);
    if (url in current) {
      if (response.status!==200 || fingerprint(await response.text())!==current[url]) throw new Error(`Live page does not match this export: ${url}. Wait for deployment before retrying.`);
    } else if (![404,410].includes(response.status)) throw new Error(`Removed page must return 404 or 410: ${url}`);
  }
  const response = await request(endpoint,{method:'POST',headers:{'content-type':'application/json; charset=utf-8'},body:JSON.stringify({host:new URL(origin).hostname,key,keyLocation:`${origin}${keyPath}`,urlList:selected}),signal:AbortSignal.timeout(20000)});
  if (![200,202].includes(response.status)) throw new Error(`IndexNow returned HTTP ${response.status}; submission state preserved. Retry later for 429/5xx.`);
  const next={...previous};
  for (const url of selected) { if (url in current) next[url]=current[url]; else delete next[url]; }
  await mkdir(dirname(stateFile),{recursive:true});
  await writeFile(`${stateFile}.tmp`,JSON.stringify({version:1,origin,acceptedAt:new Date().toISOString(),status:response.status,pages:next},null,2)+'\n');
  await rename(`${stateFile}.tmp`,stateFile);
  log(`IndexNow HTTP ${response.status}: ${selected.length} URLs received${response.status===202?' (key validation pending)':''}. This does not confirm indexing.`);
  return { submitted:selected.length,status:response.status };
}
if (process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href) {
  run({args:process.argv.slice(2)}).catch(error=>{console.error(error.message);process.exitCode=1;});
}
