# ストア用スクリーンショットのためのテストデータ（ローカルのテスト用サーバーだけに入れる）
import json, urllib.request, sys, time, os, signal, subprocess, random
LANG = sys.argv[1]; JA = LANG == 'ja'; PORT = 3998; DATA = '/tmp/hushshot'
def call(t, m, p, b=None):
    r = urllib.request.Request(f'http://127.0.0.1:{PORT}' + p, method=m, data=json.dumps(b).encode() if b is not None else None, headers={'Content-Type': 'application/json', **({'Authorization': 'Bearer ' + t} if t else {})})
    return json.loads(urllib.request.urlopen(r).read())
def start():
    return subprocess.Popen(['node', 'server.js'], cwd='/home/claude/app-server/apps/hush', env={**os.environ, 'PORT': str(PORT), 'DATA_DIR': DATA}, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
subprocess.run(['rm', '-rf', DATA]); os.makedirs(DATA)
srv = start(); time.sleep(1.2)
NAMES = ['ゆき', 'れん', 'みお', 'そら'] if JA else ['Yuki', 'Ren', 'Mio', 'Sora']
WHAT = ['勉強', '読書', '仕事', '絵'] if JA else ['Study', 'Reading', 'Work', 'Drawing']
me = call(None, 'POST', '/v1/register', {'name': 'あなた' if JA else 'Me', 'lang': LANG, 'tz': 0})
ta = me['uid'] + '.' + me['token']
room = call(ta, 'POST', '/v1/rooms', {'name': '夜の図書室' if JA else 'Library'})['room']
others = []
for i, n in enumerate(NAMES):
    u = call(None, 'POST', '/v1/register', {'name': n, 'lang': LANG, 'tz': 0}); t = u['uid'] + '.' + u['token']
    call(t, 'POST', '/v1/join', {'code': room['code']}); call(t, 'POST', '/v1/work/start', {'what': WHAT[i]})
    others.append(u['uid'])
call(ta, 'POST', '/v1/work/start', {'what': WHAT[0]})
time.sleep(2.5); srv.send_signal(signal.SIGTERM); srv.wait(); time.sleep(0.5)
# 作業時間をそれらしく（始めた時刻を前にずらす）＋自分の過去2週間の記録
db = json.load(open(f'{DATA}/db.json'))
now = int(time.time() * 1000)
ago = {me['uid']: 52, others[0]: 95, others[1]: 38, others[2]: 140, others[3]: 17}
for uid, m in ago.items():
    db['users'][uid]['live']['start'] = now - m * 60000
db['users'][others[3]]['live']['pausedAt'] = now - 3 * 60000  # 1人は休けい中
random.seed(4)
day = 86400000
for d in range(1, 15):
    for k in range(random.choice([1, 2, 2, 3])):
        st = now - d * day + (9 + k * 4) * 3600000; ms = random.randint(35, 150) * 60000
        db['sessions'].append({'id': f'h{d}{k}', 'uid': me['uid'], 'what': random.choice(WHAT), 'start': st, 'end': st + ms, 'ms': ms, 'msg': '', 'auto': False})
db['sessions'].sort(key=lambda x: x['start'])  # 実際と同じく古い順に
db['rooms'][room['id']]['totalMs'] = 38 * 3600000
json.dump(db, open(f'{DATA}/db.json', 'w'))
open('/tmp/hushshot_auth', 'w').write(json.dumps({'auth': ta, 'room': room['id']}))
print('seeded', room['id'])
