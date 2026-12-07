# Earwhere 問題づくり③：分割ごとの結果をまとめ、国名（日本語・英語）・地域のヒント・クレジットを付けて catalog.json にする
import glob, json
from babel import Locale
from babel.languages import get_official_languages
JA, EN = Locale('ja'), Locale('en')
SUB = {  # 国コード → 地域（ヒント2）
 'europe-n': 'GB IE IS NO SE FI DK EE LV LT FO', 'europe-w': 'FR DE NL BE LU AT CH LI MC', 'europe-s': 'ES PT IT GR MT SI HR BA RS ME MK AL AD SM VA CY XK',
 'europe-e': 'PL CZ SK HU RO BG UA BY MD RU', 'asia-e': 'JP KR KP CN TW HK MO MN', 'asia-se': 'TH VN LA KH MM MY SG ID PH BN TL',
 'asia-s': 'IN PK BD LK NP BT MV AF', 'asia-w': 'TR IL PS JO LB SY IQ IR SA AE QA KW BH OM YE GE AM AZ', 'asia-c': 'KZ UZ TM KG TJ',
 'africa-n': 'EG LY TN DZ MA SD EH', 'africa-w': 'NG GH SN ML BF NE CI GN SL LR TG BJ GM GW CV MR', 'africa-e': 'KE TZ UG RW BI ET ER DJ SO MG MU MZ MW ZM ZW SC RE',
 'africa-m': 'CM CF TD CG CD GA GQ AO ST', 'africa-s': 'ZA NA BW LS SZ', 'america-n': 'US CA GL PM', 'america-c': 'MX GT BZ SV HN NI CR PA',
 'caribbean': 'CU JM HT DO PR TT BB BS LC VC GD AG KN DM AW CW', 'america-s': 'BR AR CL PE CO VE EC BO PY UY GY SR GF', 'oceania': 'AU NZ PG FJ NC PF WS TO VU SB',
}
CC2SUB = {c: k for k, v in SUB.items() for c in v.split()}
SUBNAME = {'europe-n': ('北ヨーロッパ', 'Northern Europe'), 'europe-w': ('西ヨーロッパ', 'Western Europe'), 'europe-s': ('南ヨーロッパ', 'Southern Europe'), 'europe-e': ('東ヨーロッパ', 'Eastern Europe'),
 'asia-e': ('東アジア', 'East Asia'), 'asia-se': ('東南アジア', 'Southeast Asia'), 'asia-s': ('南アジア', 'South Asia'), 'asia-w': ('西アジア・中東', 'Western Asia'), 'asia-c': ('中央アジア', 'Central Asia'),
 'africa-n': ('北アフリカ', 'North Africa'), 'africa-w': ('西アフリカ', 'West Africa'), 'africa-e': ('東アフリカ', 'East Africa'), 'africa-m': ('中部アフリカ', 'Central Africa'), 'africa-s': ('南部アフリカ', 'Southern Africa'),
 'america-n': ('北アメリカ', 'North America'), 'america-c': ('中央アメリカ', 'Central America'), 'caribbean': ('カリブ海', 'Caribbean'), 'america-s': ('南アメリカ', 'South America'), 'oceania': ('オセアニア', 'Oceania')}
CONT = lambda k: k.split('-')[0] if k != 'caribbean' else 'america'
KIND = {'rail': ('鉄道の音', 'Trains'), 'bell': ('鐘の音', 'Bells'), 'traffic': ('街の交通', 'Street traffic'), 'voices': ('人の声・にぎわい', 'Voices & crowds'),
 'water': ('水辺・港', 'Water & harbours'), 'rain': ('雨・天気', 'Rain & weather'), 'animals': ('動物の声', 'Animals'), 'music': ('音楽', 'Music'), 'birds': ('鳥の声', 'Birds'), 'quiet': ('静かな場所', 'Quiet places')}
LIC = {'by': 'CC BY', 'by-sa': 'CC BY-SA', 'pd-zero': 'CC0', 'pd-mark': 'Public domain'}
rows = []
for f in sorted(glob.glob('out/an_*.json')): rows += json.load(open(f))
def tier(r):
    # A：その国の言葉がはっきり聞こえる / B：鐘・鉄道・港・雨など種類で手がかりがある / C：特色が弱い
    offi = {l.split('_')[0] for l in get_official_languages(r['cc'], de_facto=True)}
    if r.get('lang') and r.get('lprob', 0) >= 0.6 and r['lang'] in offi: return 'A'
    if r['kind'] in ('bell', 'rail', 'water', 'rain', 'animals') and r['score'] >= 0.15: return 'B'
    return 'C'
cat = []
for r in rows:
    sub = CC2SUB.get(r['cc'])
    if not sub: continue
    cat.append({
        'id': r['id'], 'file': r['file'], 'start': r['start'], 'cc': r['cc'],
        'country': {'ja': JA.territories.get(r['cc'], r['cc']), 'en': EN.territories.get(r['cc'], r['cc'])},
        'cont': CONT(sub), 'sub': {'ja': SUBNAME[sub][0], 'en': SUBNAME[sub][1]},
        'kind': r['kind'], 'kindName': {'ja': KIND[r['kind']][0], 'en': KIND[r['kind']][1]},
        'title': r['title'], 'creator': r['creator'], 'license': LIC.get(r['lic'], r['lic']),
        'lat': round(r['lat'], 3), 'lon': round(r['lon'], 3), 'score': r['score'],
        'tier': tier(r), 'lang': r.get('lang'), 'lprob': r.get('lprob', 0),
    })
cat.sort(key=lambda x: (x['tier'], -x['score']))
json.dump(cat, open('out/catalog.json', 'w'), ensure_ascii=False)
from collections import Counter
print('catalog', len(cat), 'countries', len({c['cc'] for c in cat}))
print(Counter(c['kind'] for c in cat).most_common())
print('tiers', Counter(c['tier'] for c in cat).most_common())
print('A countries', len({c['cc'] for c in cat if c['tier']=='A'}))
print(Counter(c['country']['ja'] for c in cat).most_common(40))
