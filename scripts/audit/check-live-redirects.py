"""Check live canonical routes and common variants without submitting URLs."""
import concurrent.futures
import json
from pathlib import Path
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET

ORIGIN = 'https://ashishmakwana.com'

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, request, file, code, message, headers, new_url):
        return None

def inspect(pair):
    url, expected = pair
    opener = urllib.request.build_opener(NoRedirect)
    hops = []
    current = url
    try:
        for _ in range(6):
            try:
                response = opener.open(current, timeout=20)
            except urllib.error.HTTPError as error:
                response = error
            status = response.code
            location = response.headers.get('Location')
            hops.append({'url': current, 'status': status, 'location': location})
            response.close()
            if status in (301, 302, 303, 307, 308) and location:
                current = urllib.parse.urljoin(current, location)
                continue
            return {'url': url, 'expected': expected, 'passed': status == 200 and current == expected, 'hops': hops}
        return {'url': url, 'passed': False, 'hops': hops, 'error': 'Too many redirects'}
    except Exception as error:
        return {'url': url, 'passed': False, 'hops': hops, 'error': str(error)}

with urllib.request.urlopen(ORIGIN + '/sitemap.xml', timeout=20) as response:
    document = ET.fromstring(response.read())
urls = [element.text for element in document.iter() if element.tag.endswith('loc')]
cases = []
for url in urls:
    cases.append((url, url))
    if url != ORIGIN + '/':
        cases.append((url.rstrip('/'), url))
    cases.append((url.replace('https://', 'http://', 1), url))
    cases.append((url.replace(ORIGIN, 'https://www.ashishmakwana.com'), url))
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as executor:
    results = list(executor.map(inspect, cases))
folder = Path(__file__).resolve().parents[2] / 'audit-results'
folder.mkdir(exist_ok=True)
(folder / 'live-redirects.json').write_text(json.dumps(results, indent=2))
failures = [result for result in results if not result['passed']]
print(json.dumps({'checked': len(results), 'passed': len(results)-len(failures), 'failures': failures}, indent=2))
