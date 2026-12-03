# SkyLab の App Store 用スクリーンショット（1320×2868）。実際のアプリ画面（Web版）＋予報の見本データ（mock.py）＋ロック画面の通知の見本
# 使い方：python3 mock.py → Web版を 8090 で配信 → python3 make_shots.py ja|en
import asyncio, sys, base64
from playwright.async_api import async_playwright
LANG = sys.argv[1]; JA = LANG == 'ja'
MOCK = open('/tmp/skymock.json').read()
ICON = base64.b64encode(open('/home/claude/tabi-shiori/skylab/assets/icon.png', 'rb').read()).decode()
FONT = "Inter,'Noto Sans CJK JP',sans-serif"
CAPS = {'ja': [('流星が1時間に何個', 'あなたの空で見えるか'), ('見える確率と', 'その理由まで'), ('見えそうなときだけ', 'そっと通知'), ('星空・夕焼け・虹も', '毎日チェック'), ('流星群や満月も', 'カレンダーで先まで')],
        'en': [('How many meteors', 'you will really see'), ('See the odds', 'and the reasons'), ('Alerts only when', 'it is worth looking'), ('Stars, sunsets, rainbows', 'checked every day'), ('Meteor showers and', 'full moons ahead')]}[LANG]
COLS = [('#0E1B3A', '#1F6B5E'), ('#13183A', '#3E3A7A'), ('#1A1436', '#6A3E6E'), ('#2A1A3A', '#B0645A'), ('#0F1E3A', '#2F4F8A')]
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

WALL = """<div style="position:absolute;inset:0;background:linear-gradient(175deg,#04060F 0%,#0B1434 45%,#1B2350 70%,#090B18 100%)"></div>
<div style="position:absolute;width:520px;height:220px;left:-60px;top:250px;border-radius:50%;background:radial-gradient(ellipse,#A9C1FF 0,transparent 65%);opacity:.18;filter:blur(18px);transform:rotate(-14deg)"></div>"""
def lockscreen():
    date = '12月13日 日曜日' if JA else 'Sunday, December 13'
    t1, b1 = ('今夜はふたご座流星群', '雲は8%・22時ごろから。空全体を見渡してください') if JA else ('Geminids tonight', '8% cloud · from 10 pm. Look across the whole sky')
    seen, missed = ('見えた', '見えなかった') if JA else ('Saw it', "Didn't see it")
    return f"""{WALL}{status(True, False)}
<div style="position:absolute;left:0;right:0;top:72px;text-align:center;color:#fff;font:600 21px {FONT}">{date}</div>
<div style="position:absolute;left:0;right:0;top:92px;text-align:center;color:#fff;font:700 104px/1 {FONT};letter-spacing:-3px">21:32</div>
<div style="position:absolute;left:12px;right:12px;top:380px;border-radius:22px;background:rgba(245,245,250,.82);backdrop-filter:blur(30px);padding:12px 14px;font-family:{FONT};color:#111">
<div style="display:flex;gap:10px;align-items:flex-start"><img src="data:image/png;base64,{ICON}" style="width:38px;height:38px;border-radius:9px">
<div style="flex:1"><div style="display:flex"><b style="font-size:14.5px">{t1}</b><span style="flex:1"></span><span style="font-size:12px;color:#666">{'今' if JA else 'now'}</span></div><div style="font-size:13.5px;line-height:1.35;margin-top:2px">{b1}</div></div></div></div>
<div style="position:absolute;left:12px;right:12px;top:478px;border-radius:16px;background:rgba(245,245,250,.82);backdrop-filter:blur(30px);font-family:{FONT};overflow:hidden">
<div style="padding:12px 16px;font-size:15px;color:#0A60D8;border-bottom:1px solid rgba(0,0,0,.08)">{seen}</div><div style="padding:12px 16px;font-size:15px;color:#0A60D8">{missed}</div></div>
{indicator(True)}"""
async def run():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': 390, 'height': 797}, device_scale_factor=3, locale='ja-JP' if JA else 'en-US', timezone_id='Europe/Helsinki')
        async def route(r):
            u = r.request.url
            if '/api/sky' in u: await r.fulfill(status=200, content_type='application/json', body=MOCK, headers={'Access-Control-Allow-Origin': '*'})
            elif '/api/' in u: await r.fulfill(status=200, content_type='application/json', body='{"ok":true}', headers={'Access-Control-Allow-Origin': '*'})
            elif 'open-meteo' in u or 'sslip' in u or 'tripfold' in u: await r.abort()
            else: await r.continue_()
        await ctx.route('**/*', route)
        pg = await ctx.new_page()
        await pg.clock.install(time='2026-12-13T19:30:00Z')
        await pg.goto('http://127.0.0.1:8090/'); await pg.wait_for_timeout(600)
        await pg.evaluate("localStorage.setItem('place', JSON.stringify({lat:66.5039, lon:25.7294, name:'%s', tz:'Europe/Helsinki'})); localStorage.setItem('lang','%s')" % ('ロヴァニエミ' if JA else 'Rovaniemi', LANG))
        await pg.reload(); await pg.wait_for_timeout(4000)
        await pg.screenshot(path='/tmp/sk1.png')
        await pg.mouse.move(195, 450); await pg.mouse.wheel(0, 700); await pg.wait_for_timeout(1000)
        await pg.screenshot(path='/tmp/sk4.png')
        await pg.mouse.wheel(0, -2000); await pg.wait_for_timeout(500)
        await pg.get_by_text('今日のおすすめ' if JA else "Today's pick", exact=True).click(); await pg.wait_for_timeout(1500)
        await pg.screenshot(path='/tmp/sk2.png')
        await pg.goto('http://127.0.0.1:8090/'); await pg.wait_for_timeout(3500)
        await pg.get_by_label('カレンダー' if JA else 'Calendar', exact=True).first.click(); await pg.wait_for_timeout(2000)
        await pg.screenshot(path='/tmp/sk5.png')
        pg2 = await b.new_page(viewport={'width': 440, 'height': 956}, device_scale_factor=3)
        for i, (t1, t2) in enumerate(CAPS):
            c1, c2 = COLS[i]
            if i == 2: screen = frame(lockscreen(), '#000')
            else:
                img = base64.b64encode(open(f'/tmp/sk{i+1}.png', 'rb').read()).decode()
                screen = frame(f'{status(True)}<img src="data:image/png;base64,{img}" style="position:absolute;left:0;top:47px;width:390px;height:797px">{indicator(True)}', '#0B1030')
            html = f"""<html><body style="margin:0;width:440px;height:956px;overflow:hidden;position:relative;background:linear-gradient(180deg,{c1},{c2});font-family:'Noto Sans CJK JP',sans-serif;">
<div style="text-align:center;padding-top:48px;color:#fff;font-weight:900;text-shadow:0 2px 10px rgba(0,0,0,.3)"><div style="font-size:27px;line-height:1.35">{t1}</div><div style="font-size:{'31' if len(t2) > 16 else '35'}px;line-height:1.3;padding:0 14px">{t2}</div></div>{screen}</body></html>"""
            await pg2.set_content(html); await pg2.wait_for_timeout(400)
            await pg2.screenshot(path=f'/home/claude/tabi-shiori/skylab/store/{LANG}_{i+1}.png')
        await b.close()
asyncio.run(run())
