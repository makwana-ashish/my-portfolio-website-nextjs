import test from 'node:test';
import assert from 'node:assert/strict';
import {createAnalyticsRuntime,readConsent,normalizePath,safeReferrer,campaignQuery} from '../lib/analytics-runtime.ts';
import {analyticsConfig as config} from '../lib/analytics-config.ts';
const titles={'/':'Home','/about/':'About','/contact/':'Contact'};
function browser(host='ashishmakwana.com',stored=null){
 const data=new Map(stored?[[config.consentKey,JSON.stringify(stored)]]:[]);const scripts=[];let reloads=0;const cookieWrites=[];
 const document={referrer:'https://search.example/results?email=secret#private',head:{appendChild:script=>scripts.push(script)},createElement:()=>({})};
 Object.defineProperty(document,'cookie',{get:()=> '_ga=abc; _ga_X=def; essential=keep',set:value=>cookieWrites.push(value)});
 const win={location:{hostname:host,origin:`https://${host}`,pathname:'/',reload:()=>reloads++},localStorage:{getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)},document};
 const runtime=createAnalyticsRuntime(win,config,titles);return {win,runtime,scripts,data,cookieWrites,reloads:()=>reloads};
}
const events=win=>(win.dataLayer??[]).filter(item=>item && typeof item==='object' && typeof item.event==='string' && item.event!=='gtm.js');
test('no Google script or measurement before acceptance or after initial decline',()=>{
 const b=browser();b.runtime.initialize();b.runtime.page('/');b.runtime.link('mailto:private@example.com');assert.equal(b.scripts.length,0);assert.equal(events(b.win).length,0);
 b.runtime.setConsent('denied');b.runtime.page('/about/');assert.equal(b.scripts.length,0);assert.equal(events(b.win).length,0);
});
test('grant boots exactly one GTM container; page views deduplicate and strip query/hash',()=>{
 const b=browser();b.runtime.initialize();b.runtime.setConsent('granted');b.runtime.page('/?email=secret#x');b.runtime.initialize();b.runtime.setConsent('granted');
 assert.equal(b.scripts.length,1);assert.equal(b.scripts[0].src,'https://www.googletagmanager.com/gtm.js?id=GTM-MXRRGLKB');
 assert.equal(events(b.win).length,1);assert.equal(events(b.win)[0].page_location,'https://ashishmakwana.com/');assert.equal(events(b.win)[0].page_referrer,'https://search.example/');
 b.runtime.page('/about/?token=secret');assert.equal(events(b.win).length,2);assert.equal(events(b.win)[1].page_referrer,'https://ashishmakwana.com/');
 b.runtime.page('/not-a-public-route/');assert.equal(events(b.win).length,2);
});
test('click payloads omit email, phone numbers, external paths and all queries',()=>{
 const b=browser();b.runtime.initialize();b.runtime.setConsent('granted');
 b.runtime.link('mailto:someone@example.com?body=PRIVATE');b.runtime.link('tel:+123456789');b.runtime.link('https://www.linkedin.com/in/private-profile/?token=PRIVATE');
 b.runtime.link('https://example.org/private-person?email=PRIVATE');b.runtime.link('/downloads/architecture-decision-template.txt?email=PRIVATE');b.runtime.link('javascript:alert(1)');
 const payload=JSON.stringify(events(b.win));assert.ok(!payload.includes('PRIVATE'));assert.ok(!payload.includes('someone@example'));assert.ok(!payload.includes('123456789'));assert.ok(!payload.includes('private-person'));assert.ok(!payload.includes('private-profile'));
 assert.equal(events(b.win).filter(e=>e.event==='portfolio_contact_click').length,3);assert.equal(events(b.win).filter(e=>e.event==='portfolio_file_download').length,1);
});
test('90 percent scroll fires only once per viewed page',()=>{
 const b=browser();b.runtime.initialize();b.runtime.setConsent('granted');b.runtime.scroll(89);b.runtime.scroll(90);b.runtime.scroll(99);
 assert.equal(events(b.win).filter(e=>e.event==='portfolio_scroll').length,1);
 b.win.location.pathname='/about/';b.runtime.page('/about/');b.runtime.scroll(95);assert.equal(events(b.win).filter(e=>e.event==='portfolio_scroll').length,2);
});
test('withdrawal disables analytics, expires cookies, reloads loaded code and stops events',()=>{
 const b=browser();b.runtime.initialize();b.runtime.setConsent('granted');const count=events(b.win).length;b.runtime.setConsent('denied');b.runtime.link('https://example.com');b.runtime.page('/about/');b.runtime.scroll(95);
 assert.equal(events(b.win).length,count);assert.equal(b.win['ga-disable-G-2VTPJ15491'],true);assert.equal(b.reloads(),1);assert.ok(b.cookieWrites.length>0);assert.ok(b.cookieWrites.every(value=>!value.startsWith('essential=')));
});
test('saved consent expires, malformed storage fails closed, and preview hosts do not track',()=>{
 assert.equal(readConsent({getItem:()=>'{bad'},config.consentKey),null);
 assert.equal(readConsent({getItem:()=>JSON.stringify({version:1,choice:'granted',expires:1})},config.consentKey),null);
 const b=browser('127.0.0.1');b.runtime.initialize();b.runtime.setConsent('granted');b.runtime.page('/');assert.equal(b.scripts.length,0);assert.equal(events(b.win).length,0);
 const saved=browser('ashishmakwana.com',{version:1,choice:'granted',expires:Date.now()+60000});saved.runtime.initialize();saved.runtime.page('/');assert.equal(saved.scripts.length,1);assert.equal(events(saved.win).length,1);
});
test('advertising remains denied on consent commands and referrers are sanitized',()=>{
 const b=browser();b.runtime.initialize();b.runtime.setConsent('granted');
 for(const entry of b.win.dataLayer.filter(e=>e?.[0]==='consent')) for(const field of ['ad_storage','ad_user_data','ad_personalization']) assert.equal(entry[2][field],'denied');
 assert.equal(normalizePath('/contact?email=secret','https://ashishmakwana.com'),'/contact/');assert.equal(safeReferrer('javascript:alert(1)'),'');
});
test('blocked browser storage still permits a session-only explicit choice',()=>{
 const b=browser();b.win.localStorage.getItem=()=>{throw Error('blocked')};b.win.localStorage.setItem=()=>{throw Error('blocked')};b.runtime.initialize();assert.equal(b.runtime.getConsent(),null);b.runtime.setConsent('granted');assert.equal(b.scripts.length,1);
});

test('tagged blog arrival survives client navigation before consent and is sent once',()=>{
 const b=browser();b.win.location.pathname='/blog/';b.win.location.search='?utm_source=linkedin&utm_medium=social&utm_campaign=ergo_launch&email=PRIVATE#x';
 const runtime=createAnalyticsRuntime(b.win,config,{...titles,'/blog/':'Blog','/blog/ergo/':'Ergo'});
 runtime.initialize();runtime.page('/blog/');assert.equal(events(b.win).length,0);assert.equal(b.scripts.length,0);
 b.win.location.pathname='/blog/ergo/';b.win.location.search='';runtime.page('/blog/ergo/');runtime.setConsent('granted');
 const first=events(b.win)[0];assert.equal(first.page_path,'/blog/ergo/');assert.equal(first.page_location,'https://ashishmakwana.com/blog/ergo/?utm_source=linkedin&utm_medium=social&utm_campaign=ergo_launch');
 const context=b.win.dataLayer.find(x=>x.page_location&&!x.event);assert.equal(context.page_location,first.page_location);
 runtime.page('/about/');assert.equal(events(b.win)[1].page_location,'https://ashishmakwana.com/about/');
 assert.ok(!JSON.stringify(b.win.dataLayer).includes('PRIVATE'));assert.ok(!JSON.stringify([...b.data]).includes('ergo_launch'));
});
test('campaign allowlist accepts six labels and rejects sensitive or malformed values',()=>{
 const q=campaignQuery('?utm_source=newsletter&utm_medium=email&utm_campaign=weekly&utm_id=42&utm_term=ai+agents&utm_content=footer&token=PRIVATE&gclid=SECRET');
 assert.equal(new URLSearchParams(q).size,6);assert.ok(!q.includes('PRIVATE'));assert.ok(!q.includes('SECRET'));
 assert.equal(campaignQuery('?utm_source=person%40example.com&utm_campaign=https%3A%2F%2Fprivate.test&utm_term='+ 'x'.repeat(101)),'');
});
test('saved consent preserves tagged entry and decline clears pending campaign',()=>{
 const b=browser('ashishmakwana.com',{version:1,choice:'granted',expires:Date.now()+60000});b.win.location.search='?utm_source=linkedin&utm_medium=social';
 const runtime=createAnalyticsRuntime(b.win,config,titles);runtime.initialize();runtime.page('/');assert.ok(events(b.win)[0].page_location.includes('utm_source=linkedin'));runtime.page('/');assert.equal(events(b.win).length,1);
 const denied=browser();denied.win.location.search='?utm_source=discard_me';const r=createAnalyticsRuntime(denied.win,config,titles);r.initialize();r.setConsent('denied');r.setConsent('granted');assert.ok(!events(denied.win)[0].page_location.includes('utm_'));
});
