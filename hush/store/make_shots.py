# Hush の App Store 用スクリーンショット（1320×2868）。実際のアプリ画面（Web版）＋ロック画面・ウィジェットの見本
# 使い方：seed.py LANG → テスト用サーバー(3998)と Web版(8089)を起動 → make_shots.py LANG
import asyncio, json, sys, base64, urllib.request
from playwright.async_api import async_playwright
LANG = sys.argv[1]; JA = LANG == 'ja'
A = json.load(open('/tmp/hushshot_auth'))
ICON = base64.b64encode(open('/home/claude/tabi-shiori/hush/assets/icon.png', 'rb').read()).decode()
FONT = "Inter,'Noto Sans CJK JP',sans-serif"
CAPS = {'ja': [('友だちと', '静かに並んで作業'), ('ロック画面に', '作業時間と仲間の数'), ('目標の時間を決めて', '集中する'), ('がんばった記録が', '毎日たまっていく'), ('いま何人が作業中か', 'ひと目でわかる')],
        'en': [('Work side by side', 'with close friends'), ('On your Lock Screen:', 'your timer and friends'), ('Set a goal,', 'then focus'), ('Watch your hours', 'add up every day'), ('See who is working', 'at a glance')]}[LANG]
COLS = [('#3A2E4F', '#7B5A6E'), ('#2E3A57', '#5D6E9A'), ('#5A3E2E', '#A2785A'), ('#2F4A44', '#5E8A7E'), ('#4A3358', '#8A6AA0')]
def call(t, m, p, b=None):
    r = urllib.request.Request('http://127.0.0.1:3998' + p, method=m, data=json.dumps(b).encode() if b is not None else None, headers={'Content-Type': 'application/json', **({'Authorization': 'Bearer ' + t} if t else {})})
    return json.loads(urllib.request.urlopen(r).read())

def status(dark, show_time=True):
    fg = '#fff' if dark else '#000'
    return f"""<div style="position:absolute;left:0;top:0;width:390px;height:54px;z-index:5;font-family:{FONT};color:{fg}">
<div style="position:absolute;left:0;width:150px;top:17px;text-align:center;font-weight:600;font-size:17px">{'9:41' if show_time else ''}</div>
<div style="position:absolute;right:0;width:150px;top:19px;display:flex;justify-content:center;align-items:center;gap:6px">
<svg width="19" height="12" viewBox="0 0 19 12"><rect x="0" y="8" width="3.2" height="4" rx="1" fill="{fg}"/><rect x="5.2" y="5.5" width="3.2" height="6.5" rx="1" fill="{fg}"/><rect x="10.4" y="3" width="3.2" height="9" rx="1" fill="{fg}"/><rect x="15.6" y="0" width="3.2" height="12" rx="1" fill="{fg}"/></svg>
<svg width="27" height="13" viewBox="0 0 27 13"><rect x=".5" y=".5" width="23" height="12" rx="3.8" fill="none" stroke="{fg}" stroke-opacity=".4"/><rect x="2" y="2" width="20" height="9" rx="2.5" fill="{fg}"/></svg></div></div>
<div style="position:absolute;left:132px;top:11px;width:126px;height:37px;border-radius:20px;background:#000;z-index:6"></div>"""
def indicator(dark): return f'<div style="position:absolute;left:125px;bottom:8px;width:140px;height:5px;border-radius:3px;background:{"#fff" if dark else "#000"};z-index:6"></div>'
def frame(inner, bg='#F6F0E6'):
    return f"""<div style="position:absolute;left:50%;top:198px;transform:translateX(-50%) scale(.8667);transform-origin:top center;width:390px;height:844px;border-radius:58px;padding:11px;background:#1C1A20;box-shadow:0 24px 60px rgba(0,0,0,.4),inset 0 0 0 2px #3a3640">
<div style="position:relative;width:390px;height:844px;border-radius:48px;overflow:hidden;background:{bg}">{inner}</div></div>"""
WALL = """<div style="position:absolute;inset:0;background:linear-gradient(170deg,#1D2240 0%,#3A3466 45%,#7A5A7E 80%,#C08A78 100%)"></div>
<div style="position:absolute;width:360px;height:360px;left:-100px;top:380px;border-radius:50%;background:radial-gradient(circle,#FFC66B 0,transparent 65%);opacity:.35;filter:blur(10px)"></div>"""
lamp = '<svg width="16" height="16" viewBox="0 0 24 24" fill="#FFC66B"><path d="M5 20h14v2H5zM11 13h2v7h-2zM4.5 9.5 12 3l7.5 6.5-2.6 2.9L12 8.3l-4.9 4.1z"/></svg>'

def lockscreen():
    date = '11月30日 月曜日' if JA else 'Monday, November 30'
    what, room = ('勉強', '夜の図書室') if JA else ('Study', 'Library')
    goal, left, others = ('目標まで', 'あと8分', 'ほか3人が作業中') if JA else ('Goal in', '8 min', '3 others working')
    today, working = ('今日 3時間20分', 'いま4人が作業中') if JA else ('Today 3h 20m', '4 working now')
    return f"""{WALL}{status(True, False)}
<div style="position:absolute;left:0;right:0;top:72px;text-align:center;color:#fff;font:600 21px {FONT}">{date}</div>
<div style="position:absolute;left:0;right:0;top:92px;text-align:center;color:#fff;font:700 104px/1 {FONT};letter-spacing:-3px">9:41</div>
<div style="position:absolute;left:0;right:0;top:214px;display:flex;justify-content:center"><div style="width:200px;border-radius:18px;background:rgba(255,255,255,.16);backdrop-filter:blur(20px);padding:8px 12px;color:#fff;font-family:{FONT}">
<div style="font-weight:700;font-size:12px;opacity:.85">{today}</div><div style="font-weight:900;font-size:15px">{working}</div><div style="font-size:11px;opacity:.75">{room}</div></div></div>
<div style="position:absolute;left:12px;right:12px;bottom:110px;border-radius:24px;background:#1B1A26;padding:16px 18px;color:#fff;font-family:{FONT};box-shadow:0 10px 30px rgba(0,0,0,.35)">
<div style="display:flex;align-items:center;gap:7px">{lamp}<span style="font-weight:900;font-size:14px">{what}</span><span style="flex:1"></span><span style="font-weight:700;font-size:13px;color:#A9A3B8">{room}</span></div>
<div style="display:flex;align-items:flex-end;margin-top:6px"><span style="font:900 40px/1.05 {FONT};letter-spacing:-1px">0:52:11</span><span style="flex:1"></span><div style="text-align:right"><div style="font-weight:700;font-size:12px;color:#A9A3B8">{goal}</div><div style="font-weight:900;font-size:17px;color:#FFC66B">{left}</div></div></div>
<div style="margin-top:6px;font-weight:600;font-size:13px;color:#A9A3B8">{others}</div></div>
{indicator(True)}"""

def homescreen():
    labels = ['カメラ', '写真', 'マップ', '天気', '時計', 'メモ', 'Hush', '設定'] if JA else ['Camera', 'Photos', 'Maps', 'Weather', 'Clock', 'Notes', 'Hush', 'Settings']
    bgs = ['#4a4a52', 'linear-gradient(#ffb36b,#f06d8c)', 'linear-gradient(#6fd1a0,#3c9bd6)', 'linear-gradient(#5aa7f0,#2f6fd6)', '#222', 'linear-gradient(#ffe48a,#f7c948)', '', '#7a8089']
    def icon(i):
        inner = f'<img src="data:image/png;base64,{ICON}" style="width:62px;height:62px;border-radius:14px">' if i == 6 else f'<div style="width:62px;height:62px;border-radius:14px;background:{bgs[i]}"></div>'
        return f'<div style="display:flex;flex-direction:column;align-items:center;width:72px">{inner}<div style="font:500 11.5px {FONT};color:#fff;margin-top:5px">{labels[i]}</div></div>'
    today, val, working = ('今日', '3時間20分', 'いま4人が作業中') if JA else ('Today', '3h 20m', '4 working now')
    widget = f"""<div style="position:absolute;left:20px;top:70px;width:170px;height:170px;border-radius:24px;background:#1B1A26;padding:15px;box-sizing:border-box;color:#fff;font-family:{FONT};box-shadow:0 8px 24px rgba(0,0,0,.3);display:flex;flex-direction:column">
<div style="font-weight:900;font-size:14px;color:#FFC66B">Hush</div><div style="flex:1"></div><div style="font-weight:700;font-size:12px;color:#A9A3B8">{today}</div><div style="font-weight:900;font-size:26px">{val}</div><div style="font-weight:700;font-size:12.5px;color:#FFC66B">{working}</div></div>"""
    grid = ''.join(icon(i) for i in [4, 5, 6, 7])
    row = ''.join(icon(i) for i in [0, 1, 2, 3])
    return f"""{WALL}{status(True)}{widget}
<div style="position:absolute;left:206px;top:74px;display:grid;grid-template-columns:repeat(2,72px);gap:18px 10px">{grid}</div>
<div style="position:absolute;left:23px;right:23px;top:272px;display:flex;justify-content:space-between">{row}</div>
<div style="position:absolute;left:12px;right:12px;bottom:12px;height:96px;border-radius:34px;background:rgba(255,255,255,.2);backdrop-filter:blur(24px)"></div>{indicator(True)}"""

async def run():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': 390, 'height': 797}, device_scale_factor=3, locale='ja-JP' if JA else 'en-US')
        pg = await ctx.new_page()
        await pg.goto('http://127.0.0.1:8089/'); await pg.wait_for_timeout(800)
        await pg.evaluate(f"localStorage.setItem('hs.auth.v1', '{A['auth']}'); localStorage.setItem('hs.room.v1', '{A['room']}'); localStorage.setItem('hs.goal.v1', '50')")
        await pg.reload(); await pg.wait_for_timeout(3000)
        await pg.screenshot(path='/tmp/hs1.png')
        await pg.get_by_text('記録' if JA else 'History', exact=True).click(); await pg.wait_for_timeout(1500)
        await pg.screenshot(path='/tmp/hs4.png')
        call(A['auth'], 'POST', '/v1/work/stop', {'msg': ''})
        await pg.reload(); await pg.wait_for_timeout(2500)
        await pg.screenshot(path='/tmp/hs3.png')
        pg2 = await b.new_page(viewport={'width': 440, 'height': 956}, device_scale_factor=3)
        for i, (t1, t2) in enumerate(CAPS):
            c1, c2 = COLS[i]
            if i in (0, 2, 3):
                img = base64.b64encode(open(f'/tmp/hs{i+1}.png', 'rb').read()).decode()
                screen = frame(f'{status(False)}<img src="data:image/png;base64,{img}" style="position:absolute;left:0;top:47px;width:390px;height:797px">{indicator(False)}')
            elif i == 1: screen = frame(lockscreen(), '#000')
            else: screen = frame(homescreen(), '#000')
            html = f"""<html><body style="margin:0;width:440px;height:956px;overflow:hidden;position:relative;background:linear-gradient(180deg,{c1},{c2});font-family:'Noto Sans CJK JP',sans-serif;">
<div style="text-align:center;padding-top:48px;color:#FFF3DF;font-weight:900;text-shadow:0 2px 10px rgba(0,0,0,.25)"><div style="font-size:27px;line-height:1.35">{t1}</div><div style="font-size:{'31' if len(t2) > 16 else '35'}px;line-height:1.3;padding:0 14px">{t2}</div></div>{screen}</body></html>"""
            await pg2.set_content(html); await pg2.wait_for_timeout(400)
            await pg2.screenshot(path=f'/home/claude/tabi-shiori/hush/store/{LANG}_{i+1}.png')
        await b.close()
asyncio.run(run())
