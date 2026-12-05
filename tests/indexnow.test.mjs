import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { canonicalUrl, fingerprint, run } from '../scripts/indexnow.mjs';
const origin='https://ashishmakwana.com',key='a'.repeat(32);
const html='<title>Article</title><meta name="description" content="Useful guide"><main><h1>Useful guide</h1></main><script src="/_next/build-one.js"></script>';
async function fixture(fn) {
 const dir=await mkdtemp(join(tmpdir(),'portfolio-indexnow-'));
 await mkdir(join(dir,'indexnow'));await mkdir(join(dir,'out'));
 await writeFile(join(dir,'indexnow/config.json'),JSON.stringify({origin,key,endpoint:'https://api.indexnow.org/indexnow'}));
 await writeFile(join(dir,'out',`${key}.txt`),key);
 await writeFile(join(dir,'out/index.html'),html);
 await writeFile(join(dir,'out/sitemap.xml'),`<urlset><url><loc>${origin}/</loc></url></urlset>`);
 try { await fn(dir); } finally { await rm(dir,{recursive:true,force:true}); }
}
test('canonical submissions reject foreign URLs, queries and unpublished pages',async()=>{
 for (const value of ['https://evil.example/','/?email=private','/#fragment','/article','/%2fsecret/']) assert.throws(()=>canonicalUrl(value,origin));
 await fixture(async dir=>assert.rejects(run({projectRoot:dir,args:['--dry-run','/unpublished/'],log:()=>{}}),/neither published/));
});
test('content fingerprint ignores bundle churn but detects content and SEO changes',()=>{
 assert.equal(fingerprint(html),fingerprint(html.replace('build-one','build-two')));
 assert.notEqual(fingerprint(html),fingerprint(html.replace('<title>Article','<title>Updated')));
 assert.notEqual(fingerprint(html),fingerprint(html.replace('<h1>Useful','<h1>New')));
});
test('dry run makes no requests and writes no submission state',async()=>fixture(async dir=>{
 const result=await run({projectRoot:dir,args:['--dry-run'],request:()=>{throw Error('Unexpected network');},log:()=>{}});
 assert.deepEqual(result.planned,[`${origin}/`]);
 await assert.rejects(readFile(join(dir,'.cache/indexnow/submitted.json')),/ENOENT/);
}));
test('stale deployment or missing live key cannot send a notification',async()=>fixture(async dir=>{
 let posts=0;
 for (const mode of ['key','content']) {
  await assert.rejects(run({projectRoot:dir,log:()=>{},request:async(url,options)=>{
   if(options.method==='POST') {posts++;return new Response('',{status:200});}
   if(url.endsWith(`${key}.txt`))return new Response(mode==='key'?'wrong':key);
   return new Response(html.replace('<h1>Useful','<h1>Old'));
  }}));
 }
 assert.equal(posts,0);
}));
test('accepted submission is persisted and unchanged pages are not resubmitted',async()=>fixture(async dir=>{
 const posts=[];
 const request=async(url,options)=>{
  if(options.method==='POST'){posts.push(JSON.parse(options.body));return new Response('',{status:202});}
  return new Response(url.endsWith(`${key}.txt`)?key:html);
 };
 assert.equal((await run({projectRoot:dir,request,log:()=>{}})).submitted,1);
 assert.deepEqual(posts[0].urlList,[`${origin}/`]);
 assert.equal(posts[0].keyLocation,`${origin}/${key}.txt`);
 assert.equal((await run({projectRoot:dir,request,log:()=>{}})).submitted,0);
 assert.equal(posts.length,1);
}));
test('failed submission preserves state and removed pages require a real 404',async()=>fixture(async dir=>{
 let status=429;
 const request=async(url,options)=>options.method==='POST'?new Response('',{status}):new Response(url.endsWith(`${key}.txt`)?key:html);
 await assert.rejects(run({projectRoot:dir,request,log:()=>{}}),/HTTP 429/);
 await assert.rejects(readFile(join(dir,'.cache/indexnow/submitted.json')),/ENOENT/);
 status=200;await run({projectRoot:dir,request,log:()=>{}});
 await mkdir(join(dir,'out/new'));
 await writeFile(join(dir,'out/new/index.html'),html);
 await writeFile(join(dir,'out/sitemap.xml'),`<urlset><url><loc>${origin}/new/</loc></url></urlset>`);
 await assert.rejects(run({projectRoot:dir,request,log:()=>{}}),/must return 404/);
 const deletedRequest=async(url,options)=> url===`${origin}/`?new Response('',{status:404}):request(url,options);
 assert.equal((await run({projectRoot:dir,request:deletedRequest,log:()=>{}})).submitted,2);
 const saved=JSON.parse(await readFile(join(dir,'.cache/indexnow/submitted.json'),'utf8'));
 assert.deepEqual(Object.keys(saved.pages),[`${origin}/new/`]);
}));
