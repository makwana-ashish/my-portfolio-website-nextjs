"""Read-only status check for canonical sitemap URLs. No submissions or mutations."""
from pathlib import Path
import json,urllib.request,concurrent.futures
root=Path(__file__).resolve().parents[2];items=json.loads((root/'audit-results/sitemap.json').read_text())
def check(item):
 try:
  with urllib.request.urlopen(urllib.request.Request(item['url'],headers={'User-Agent':'PortfolioReadinessAudit/1.0'}),timeout=20) as r:return {'url':item['url'],'status':r.status,'final_url':r.url,'content_type':r.headers.get('Content-Type')}
 except Exception as e:return {'url':item['url'],'error':str(e)}
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:results=list(pool.map(check,items))
(root/'audit-results/live-status.json').write_text(json.dumps(results,indent=2));print('Live status:',len(results),'URLs;',sum(r.get('status')==200 and r.get('url')==r.get('final_url') for r in results),'direct200')
