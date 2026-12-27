"""Execute python3 update.py. Python 3.10+, sem dependências."""
import json, re, html, datetime as dt, urllib.request, calendar, sys
from pathlib import Path
from urllib.parse import urlparse
from concurrent.futures import ThreadPoolExecutor

ROOT = Path(__file__).resolve().parent
CACHE = ROOT / 'cache'
URLS = {
    'IBJJF':'https://ibjjf.com/api/v1/events/upcomings.json',
    'CBJJ':'https://cbjj.com.br/api/v1/events/upcomings.json',
    'AJP':'https://ajptour.com/en/federation/1/events/upcoming',
    'AGF':'https://americangrapplingfederation.com/tournaments/'
}
codes = json.loads((ROOT/'countries.json').read_text())
codes.update({'United States of America':'US','United States':'US','Brasil':'BR','Korea, South':'KR','United Kingdom':'GB','United Arab Emirates':'AE'})
months = {m.lower():i for i,m in enumerate(calendar.month_abbr)}
months.update({m:i+1 for i,m in enumerate('jan fev mar abr mai jun jul ago set out nov dez'.split())})

def mode(title,default='?'):
    title = title.lower().replace('no gi','no-gi')
    if 'gi & no-gi' in title: return 'Ambos'
    if 'no-gi' in title or 'sin kimono' in title: return 'No-Gi'
    return 'Gi' if re.search(r'\bgi\b',title) else default

def parse(src,body):
    if src in ('IBJJF','CBJJ'):
        base=URLS[src].split('/api/')[0]
        for e in json.loads(body)['championships']:
            name=e['name']
            year=int(re.findall('20[0-9]{2}',name)[-1])
            interval=e['eventIntervalDays'].lower()
            dates=re.findall(r'([a-z]{3})\s+(\d+)',interval) if src=='IBJJF' else [(m,d) for d,m in re.findall(r'(\d+) (?:de )?([a-z]{3})',interval)]
            def date(pair):
                return str(dt.date(year,months[pair[0]],int(pair[1])))
            yield dict(uid='ib:'+e['slug'],nome=name,cidade=e['city'],pais=codes[e['country']],data=date(dates[0]),fim=date(dates[-1]),modo=mode(name,'Gi'),provisorio='*' in interval,url=base+'/events/'+(e['slug'] if e['publishedPage'] else 'championships'))
    elif src=='AJP':
        raw=re.split(r'var\s+events\s*=\s*',body,maxsplit=1)[1]
        for e in json.JSONDecoder().raw_decode(raw)[0]:
            if e.get('eventEnded'): continue
            yield dict(uid='ajp:'+str(e['id']),nome=e['title'],cidade=e['location_city'],pais=e['location_country'],data=e['startdate'],fim=e['enddate'],url=e['url'],modo=mode(e['title']))
    elif src=='AGF':
        for part in re.findall(r'<article class="agf-event-item"(.*?)</article>',body,re.S):
            def get(pattern):
                return html.unescape(re.search(pattern,part,re.S)[1].strip())
            name=get(r'class="agf-event-title">([^<]+)')
            link=get(r'<a href="([^"]+)" class="agf-event-title"')
            day=get(r'<strong>(\d+)')
            start=get(r'data-month="([^"]+)"')+'-'+day.zfill(2)
            end=dt.date.fromisoformat(start)+dt.timedelta(days=int('agf-badge-inactive">1 Day' in part))
            yield dict(uid=link,nome=name,cidade=get(r'agf-event-location">([^<]+)'),pais=codes[get(r'data-country="([^"]+)"')],data=start,fim=str(end),url=link,modo=mode(name))

def collect(src):
    headers={'User-Agent':'BJJ-Atlas/1.0'}
    if src in ('IBJJF','CBJJ'): headers['X-Requested-With']='XMLHttpRequest'
    with urllib.request.urlopen(urllib.request.Request(URLS[src],headers=headers),timeout=35) as response:
        return response.read().decode()

def write(path,value):
    tmp=path.with_suffix('.tmp')
    tmp.write_text(value,encoding='utf8')
    tmp.replace(path)

def sync(src):
    path=CACHE/(src+'.json')
    try:
        rows=list(parse(src,collect(src)))
        if not rows: raise ValueError('resultado vazio')
        for row in rows:
            row['origem']=src
            if not re.fullmatch('[A-Z]{2}',row['pais']) or not row['nome'] or not row['cidade']: raise ValueError(row)
            if dt.date.fromisoformat(row['fim'])<dt.date.fromisoformat(row['data']): raise ValueError(row)
            if urlparse(row['url']).scheme!='https': raise ValueError('URL inválida')
        snapshot=dict(date=str(dt.date.today()),rows=rows)
        write(path,json.dumps(snapshot,ensure_ascii=False))
        print(src,len(rows))
        return snapshot
    except Exception as err:
        print(f'::warning::{src} falhou, usando cache. {err}')
        return json.loads(path.read_text()) if path.exists() else None

def main():
    CACHE.mkdir(exist_ok=True)
    with ThreadPoolExecutor(4) as pool:
        snapshots=dict(zip(URLS,pool.map(sync,URLS)))
    merged={}
    dates={}
    for src,snap in snapshots.items():
        if not snap: continue
        dates[src]=snap['date']
        for e in snap['rows']:
            if e['uid'] in merged:
                original=merged[e['uid']]
                original['origem']+=' / '+src
                original['url_'+src]=e['url']
            else: merged[e['uid']]=e
    if not merged: sys.exit('Sem dados válidos')
    for x in json.loads((ROOT/'extras.json').read_text()):
        if not x['url'].startswith('https://'): raise ValueError(x)
        x.setdefault('origem','CentralBJJ')
        x.setdefault('modo',mode(x['nome']))
        merged.setdefault((x['nome'],x['data'],x['cidade']),x)
    events=sorted(merged.values(),key=lambda x:x['data'])
    print('Total',len(events),'Países',len(set(e['pais'] for e in events)))
    write(ROOT/'dist/events.js','const syncDates='+json.dumps(dates)+',events='+json.dumps(events))
    write(ROOT/'dist/events.json',json.dumps(events,ensure_ascii=False,indent=2))

if __name__=='__main__': main()
