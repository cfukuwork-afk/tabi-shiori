# Earwhere 問題づくり②：1つの分割分の録音を archive.org から取ってきて、AI（YAMNet）で音の種類を判定し、
# 当てられそうな20秒の区間を選ぶ。鳥だけ・無音・風だけ・音楽だけのものは外す
import json, os, subprocess, sys, tempfile, urllib.parse, urllib.request
import numpy as np, tensorflow as tf, tensorflow_hub as hub, csv, io

UA = {'User-Agent': 'EarwhereCatalog/1.0 (https://tripfold.net)'}
shard = sys.argv[1]
rows = json.load(open(f'shards/shard_{shard}.json'))
model = hub.load('https://tfhub.dev/google/yamnet/1')
from faster_whisper import WhisperModel
whisper = WhisperModel('base', device='cpu', compute_type='int8')
names = [r['display_name'] for r in csv.DictReader(io.StringIO(tf.io.read_file(model.class_map_path()).numpy().decode()))]

# YAMNet の分類 → ゲームでの「音の種類」（ヒント1に使う）
GROUPS = [
    ('rail', ['Train', 'Rail transport', 'Subway, metro, underground', 'Railroad car, train wagon', 'Train horn', 'Train whistle', 'Tram']),
    ('bell', ['Bell', 'Church bell', 'Jingle bell', 'Bicycle bell', 'Chime', 'Tubular bells', 'Gong', 'Wind chime', 'Change ringing (campanology)']),
    ('traffic', ['Vehicle', 'Car', 'Traffic noise, roadway noise', 'Motor vehicle (road)', 'Bus', 'Truck', 'Motorcycle', 'Vehicle horn, car horn, honking', 'Car passing by', 'Scooter', 'Siren']),
    ('voices', ['Speech', 'Conversation', 'Narration, monologue', 'Child speech, kid speaking', 'Chatter', 'Crowd', 'Hubbub, speech noise, speech babble', 'Children shouting', 'Children playing', 'Yell', 'Shout']),
    ('water', ['Ocean', 'Waves, surf', 'Water', 'Stream', 'Boat, Water vehicle', 'Ship', 'Motorboat, speedboat', 'Rowboat, canoe, kayak']),
    ('music', ['Music', 'Musical instrument', 'Singing', 'Drum', 'Guitar', 'Accordion', 'Brass instrument', 'Choir']),
    ('rain', ['Rain', 'Raindrop', 'Rain on surface', 'Thunderstorm', 'Thunder']),
    ('birds', ['Bird', 'Bird vocalization, bird call, bird song', 'Chirp, tweet', 'Crow', 'Pigeon, dove', 'Gull, seagull', 'Rooster']),
    ('animals', ['Animal', 'Domestic animals, pets', 'Dog', 'Livestock, farm animals, working animals', 'Insect', 'Cricket', 'Frog', 'Cattle, bovinae', 'Goat', 'Sheep', 'Horse', 'Clip-clop']),
    ('quiet', ['Silence', 'Wind', 'Wind noise (microphone)', 'Rustling leaves', 'White noise', 'Static', 'Hum']),
]
idx = {n: i for i, n in enumerate(names)}
GI = [(g, [idx[n] for n in lst if n in idx]) for g, lst in GROUPS]

def files_of(ident):
    m = json.load(urllib.request.urlopen(urllib.request.Request(f'https://archive.org/metadata/{ident}', headers=UA), timeout=60))
    best = None
    for f in m.get('files', []):
        n = f.get('name', ''); fmt = f.get('format', '')
        if n.lower().endswith('.mp3') and ('MP3' in fmt):
            size = int(f.get('size', 0) or 0)
            if best is None or size < best[1]: best = (n, size, float(f.get('length', 0) or 0))
    return best

out = []
for k, r in enumerate(rows):
    try:
        b = files_of(r['id'])
        if not b or b[1] > 40_000_000: continue
        name, size, length = b
        url = 'https://archive.org/download/' + r['id'] + '/' + urllib.parse.quote(name)
        with tempfile.TemporaryDirectory() as td:
            src = os.path.join(td, 'a.mp3'); wav = os.path.join(td, 'a.wav')
            subprocess.run(['curl', '-sSL', '--max-time', '120', '-A', UA['User-Agent'], '-o', src, url], check=True)
            dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src], capture_output=True, text=True).stdout.strip() or 0)
            if dur < 22: continue
            subprocess.run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-i', src, '-t', str(min(dur, 600)), '-ac', '1', '-ar', '16000', wav], check=True)
            a = np.frombuffer(open(wav, 'rb').read()[44:], dtype=np.int16).astype(np.float32) / 32768.0
        # 20秒ずつの窓を最大6つ調べ、「当てやすさ」がいちばん高い窓を選ぶ
        best = None
        L = 20 * 16000
        starts = np.linspace(0, max(0, len(a) - L), num=min(6, max(1, len(a) // L)), dtype=int)
        for s0 in starts:
            seg = a[s0:s0 + L]
            rms = float(np.sqrt(np.mean(seg ** 2)) + 1e-9)
            if rms < 0.004: continue
            sc = model(seg)[0].numpy().mean(axis=0)
            gs = {g: float(sc[ids].max()) if ids else 0.0 for g, ids in GI}
            # 当てやすさ：人の声・鐘・鉄道・交通・水辺・雨は高く、鳥・静けさ・音楽は低く
            score = gs['voices'] * 1.2 + gs['bell'] * 1.3 + gs['rail'] * 1.2 + gs['traffic'] + gs['water'] * .8 + gs['rain'] * .6 + gs['animals'] * .5 - gs['birds'] * .6 - gs['quiet'] * .8 - gs['music'] * .7
            if best is None or score > best[0]: best = (score, int(s0 / 16000), gs, rms, seg)
        if not best: continue
        score, start, gs, rms, seg = best
        # 聞こえる言葉（その国の言葉なら「特色あり」の強い手がかり）
        lang, lprob = None, 0.0
        if gs['voices'] > 0.12:
            try:
                lang, lprob, _ = whisper.detect_language(audio=seg, vad_filter=True)
            except Exception:
                lang, lprob = None, 0.0
        top = max(gs, key=gs.get)
        if top in ('quiet', 'birds', 'music') and gs[top] > 0.25: continue
        if score < 0.08: continue
        out.append({**r, 'file': name, 'start': start, 'dur': round(dur), 'kind': top, 'score': round(score, 3), 'lang': lang, 'lprob': round(float(lprob or 0), 3), 'g': {g: round(v, 3) for g, v in gs.items()}})
    except Exception as e:
        print('skip', r['id'], e, flush=True)
    if k % 20 == 0: print(shard, k, len(rows), 'kept', len(out), flush=True)
os.makedirs('out', exist_ok=True)
json.dump(out, open(f'out/an_{shard}.json', 'w'), ensure_ascii=False)
print('done', shard, len(out))
