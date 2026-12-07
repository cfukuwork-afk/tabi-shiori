# Earwhere 問題づくり①：radio aporee の録音のうち商用OK・位置つきのものを集め、国を判定して、国が偏らないように選ぶ
# 出力：shards/shard_XX.json（並列で音を調べるための分割）
import json, os, random, re, sys, urllib.parse, urllib.request
import reverse_geocoder as rg

UA = {'User-Agent': 'EarwhereCatalog/1.0 (https://tripfold.net)'}
OK = {'by', 'by-sa', 'pd-zero', 'pd-mark'}
PER_COUNTRY = int(os.environ.get('PER_COUNTRY', '120'))
SHARDS = int(os.environ.get('SHARDS', '12'))

def short(u):
    if not u: return 'none'
    m = re.search(r'licenses/([a-z-]+)|publicdomain/(zero|mark)', str(u))
    return (m.group(1) or 'pd-' + m.group(2)) if m else 'other'

items, cursor = [], None
while True:
    q = 'https://archive.org/services/search/v1/scrape?fields=identifier,licenseurl,title,coverage,creator&q=collection%3Aradio-aporee-maps&count=10000'
    if cursor: q += '&cursor=' + urllib.parse.quote(cursor)
    j = json.load(urllib.request.urlopen(urllib.request.Request(q, headers=UA), timeout=120))
    items += j.get('items', [])
    cursor = j.get('cursor')
    print('scraped', len(items), flush=True)
    if not cursor: break

rows = []
for d in items:
    lic = short(d.get('licenseurl'))
    if lic not in OK: continue
    cov = d.get('coverage'); cov = cov[0] if isinstance(cov, list) else (cov or '')
    m1 = re.search(r'latitude=(-?[\d.]+)', cov); m2 = re.search(r'longitude=(-?[\d.]+)', cov)
    if not (m1 and m2): continue
    t = d.get('title'); t = t[0] if isinstance(t, list) else (t or '')
    c = d.get('creator'); c = c[0] if isinstance(c, list) else (c or '')
    # ライブ演奏・ラジオ番組・作品っぽいものは除く
    if re.search(r'live|session|concert|performance|radio aporee|mix|composition|remix', t, re.I): continue
    rows.append({'id': d['identifier'], 'lic': lic, 'title': t, 'creator': c, 'lat': float(m1.group(1)), 'lon': float(m2.group(1))})
print('ok with coords', len(rows), flush=True)

geo = rg.search([(r['lat'], r['lon']) for r in rows], mode=1)
for r, g in zip(rows, geo):
    r['cc'] = g['cc']; r['admin1'] = g.get('admin1', '')

random.seed(7)
by = {}
for r in rows: by.setdefault(r['cc'], []).append(r)
picked = []
for cc, lst in by.items():
    random.shuffle(lst)
    # 同じ人の録音ばかりにならないよう、1人あたり国ごとに最大15件
    per, n = {}, 0
    for r in lst:
        if n >= PER_COUNTRY: break
        if per.get(r['creator'], 0) >= 15: continue
        per[r['creator']] = per.get(r['creator'], 0) + 1
        picked.append(r); n += 1
print('countries', len(by), 'picked', len(picked), flush=True)
random.shuffle(picked)
os.makedirs('shards', exist_ok=True)
for i in range(SHARDS):
    json.dump(picked[i::SHARDS], open(f'shards/shard_{i:02d}.json', 'w'), ensure_ascii=False)
json.dump({cc: len(v) for cc, v in sorted(by.items(), key=lambda x: -len(x[1]))}, open('shards/countries_all.json', 'w'))
