"""Read the static export; write reproducible metadata, linking and asset reports."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin,urlparse
import json,re,gzip,xml.etree.ElementTree as ET
ROOT=Path(__file__).resolve().parents[2]; OUT=ROOT/'out'; DEST=ROOT/'audit-results'; ORIGIN='https://ashishmakwana.com'
class Page(HTMLParser):
 def __init__(self):
  super().__init__();self.meta={};self.canonical=[];self.links=[];self.images=[];self.scripts=[];self.jsonld=[];self.text=[];self.h1=[];self.h2=[];self.stack=[];self.buffer='';self.typ='';self.title='';self.current=None;self.main=False;self.maintext=[]
 def handle_starttag(self,tag,attrs):
  a=dict(attrs);self.stack.append(tag)
  if tag=='meta': self.meta[a.get('name',a.get('property',''))]=a.get('content','')
  if tag=='link' and a.get('rel')=='canonical':self.canonical.append(a.get('href',''))
  if tag=='a':self.links.append(a.get('href',''))
  if tag=='img':self.images.append(a)
  if tag=='script':self.typ=a.get('type','');self.buffer='';self.scripts.append(a.get('src',''))
  if tag=='h1':self.h1.append('');self.current=self.h1
  if tag=='h2':self.h2.append('');self.current=self.h2
  if tag=='main':self.main=True
 def handle_endtag(self,tag):
  if tag=='script' and self.typ=='application/ld+json':
   try:self.jsonld.append(json.loads(self.buffer))
   except ValueError:self.jsonld.append({'INVALID_JSON':True})
  if tag in ['h1','h2']:self.current=None
  if tag=='main':self.main=False
  if tag in self.stack:self.stack=self.stack[:len(self.stack)-1-self.stack[::-1].index(tag)]
 def handle_data(self,data):
  if 'script' in self.stack:self.buffer+=data;return
  if 'style' in self.stack:return
  if 'title' in self.stack:self.title+=data;return
  self.text.append(data)
  if self.main:self.maintext.append(data)
  if self.current is not None:self.current[-1]+=data
DEST.mkdir(exist_ok=True);rows=[];parsed={}
for f in sorted(OUT.rglob('*.html')):
 route='/' + str(f.relative_to(OUT)).removesuffix('index.html')
 p=Page();p.feed(f.read_text());parsed[route]=p
 assets=set(x.split('?')[0] for x in p.scripts if x.startswith('/'))
 jsbytes=sum(len(gzip.compress((OUT/a.lstrip('/')).read_bytes())) for a in assets if (OUT/a.lstrip('/')).is_file())
 row={'route':route,'title':p.title,'title_length':len(p.title),'description':p.meta.get('description',''),'description_length':len(p.meta.get('description','')),'canonical':p.canonical,'robots':p.meta.get('robots',''),'h1':p.h1,'h2_count':len(p.h2),'words_with_nav':len(re.findall(r"\b[\w’-]+\b",' '.join(p.text))),'main_words':len(re.findall(r"\b[\w’-]+\b",' '.join(p.maintext))),'og':{k:v for k,v in p.meta.items() if k.startswith('og:')},'twitter':{k:v for k,v in p.meta.items() if k.startswith('twitter:')},'image_issues':[a.get('src','') for a in p.images if 'alt' not in a or not a.get('width') or not a.get('height')],'js_gzip_sum':jsbytes,'jsonld':p.jsonld}
 rows.append(row)
for r in rows:
 url=ORIGIN+r['route'];incoming=set();outgoing=set();bad=[]
 for source,p in parsed.items():
  for href in p.links:
   u=urlparse(urljoin(ORIGIN+source,href))
   if u.netloc=='ashishmakwana.com' and u.path==r['route'] and source!=r['route']:incoming.add(source)
 for href in parsed[r['route']].links:
  u=urlparse(urljoin(url,href))
  if u.netloc=='ashishmakwana.com' and u.path in parsed:outgoing.add(u.path)
  if href.startswith('http://') or 'github.io' in u.netloc:bad.append(href)
 r.update(inbound_pages=len(incoming),outbound_pages=len(outgoing),bad_host_links=bad)
ns={'s':'http://www.sitemaps.org/schemas/sitemap/0.9'};tree=ET.parse(OUT/'sitemap.xml');sitemap=[]
for node in tree.findall('s:url',ns):
 url=node.findtext('s:loc',namespaces=ns);route=urlparse(url).path
 sitemap.append({'url':url,'lastmod':node.findtext('s:lastmod',namespaces=ns),'export_exists':route in parsed,'self_canonical':url in parsed[route].canonical if route in parsed else False})
(DEST/'metadata.json').write_text(json.dumps(rows,indent=2));(DEST/'sitemap.json').write_text(json.dumps(sitemap,indent=2))
lines=['| URL | Title chars | Description chars | H1 | H2 | Main words* | Incoming pages | JS gzip bytes† |','|---|---:|---:|---:|---:|---:|---:|---:|']
for r in rows:lines.append(f"| {r['route']} | {r['title_length']} | {r['description_length']} | {len(r['h1'])} | {r['h2_count']} | {r['main_words']} | {r['inbound_pages']} | {r['js_gzip_sum']} |")
(DEST/'metadata-table.md').write_text('\n'.join(lines)+'\n\n*HTML text counts, not browser-visible counts: includes collapsed details; excludes scripts, styles and outer navigation. †Sum of separately gzip-compressed script src files, not measured network transfer or unused JS.\n')
print(f'{len(rows)} HTML exports; {len(sitemap)} sitemap URLs; '+str(sum(not x['lastmod'] for x in sitemap))+' missing lastmod.')
print('Under400 main words:',[(r['route'],r['main_words']) for r in rows if r['main_words']<400 and '404' not in r['route']])
print('Fewer than2 inbound pages:',[(r['route'],r['inbound_pages']) for r in rows if r['inbound_pages']<2 and '404' not in r['route']])
