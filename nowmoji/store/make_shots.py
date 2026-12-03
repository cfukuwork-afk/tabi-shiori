# Moodpeek の App Store 用スクリーンショット（1320×2868）。Web版の実際の画面＋見本データ（サーバーは使わず、ルートで差し替え）
# 使い方：npx expo export --platform web --output-dir /tmp/nmweb → /tmp/nmweb を 8766 で配信 → python3 make_shots.py ja|en
import asyncio, json, base64, sys, time, datetime
from playwright.async_api import async_playwright
LANG=sys.argv[1]; JA=LANG=='ja'
ICON=base64.b64encode(open('/home/claude/tabi-shiori/nowmoji/assets/icon.png','rb').read()).decode()
now=int(time.time()*1000)
N=(['ともや','さき','けん','みお','りく','ゆい','そら','はな','れん','あお'] if JA else ['You','Saki','Ken','Mio','Riku','Yui','Sora','Hana','Ren','Ao'])
NAMES=N[1:]
G='2年B組なかよし' if JA else 'Class B crew'
me={"id":"me","name":N[0],"color":"#F27A5E"}
COLS=["#6C9BD2","#5AA39B","#C98BB5","#D9A441","#8C9A5B","#7C6BC4","#D9727F","#4FA0B8","#B08455"]
fr=[{"id":k,"name":n,"color":c} for k,n,c in zip("abcdefhij",NAMES,COLS)]
def P(id,f,mood,kao,word,ago,fu=None):
    d={"id":id,"g":"g1","from":f,"kind":"kao","mood":mood,"kao":kao,"word":word,"img":None,"at":now-ago*60000}
    if fu: d["fu"]=now+fu*60000
    return d
W=(lambda j,e: j if JA else e)
latest={"a":P("p1","a","work","(ง`ω´)ง",W("作業中 〜16:10","Focusing till 4:10"),20,38),"b":P("p2","b","work","(ง`ω´)ง",W("作業中 〜15:55","Focusing till 3:55"),5,23),
 "c":P("p3","c","eat","(*´ч`*)",W("駅前のパン屋さん","cute bakery!"),50),"d":P("p6","d","happy","(*´▽`*)",W("テスト終わった！","exam done!"),3),
 "me":P("p4","me","tired","(´-ω-`)",W("テスト前で死んでる","exam tomorrow…"),40),"e":P("p7","e","happy","(๑˃ᴗ˂)","",8),"f":P("p8","f","sleepy","(-_-)zzz","",60),
 "h":P("p9","h","eat","(*´ч`*)","",70),"i":P("p10","i","free","(´ー`)","",120),"j":P("p11","j","sad","(´；ω；`)","",200)}
latest["d"]["re"]=[{"u":"me","r":0}]
latest["me"]["rp"]=[{"u":"a","t":W("一緒にがんばろ！","let's do this!"),"at":now-30*60000},{"u":"c","t":W("ノート貸すよ〜","you can borrow my notes"),"at":now-12*60000},{"u":"e","t":W("終わったらカラオケね","karaoke after?"),"at":now-3*60000}]
SY={"me":{**me,"lang":LANG,"plus":False},"groups":[{"id":"g1","name":G,"code":"ABCD1234","owner":"me","members":[me]+fr,"latest":latest,"createdAt":now},{"id":"g2","name":W("家族","Family"),"code":"EFGH","owner":"me","members":[me],"latest":{},"createdAt":now}],"blocked":[],"serverTime":now}
hist=[]
for dd in range(0,12):
    for k,(u,kao,mood) in enumerate([("a","(´-ω-`)zz","sleepy"),("b","(*´▽`*)","happy"),("c","(*´ч`*)","eat"),("me","(ง`ω´)ง","work"),("d","(๑˃ᴗ˂)","happy")]):
        hist.append({"id":f"h{dd}{k}","g":"g1","from":u,"kind":"kao","mood":mood,"kao":kao,"word":"","img":None,"at":now-dd*86400000-k*3600000})
days=sorted({datetime.datetime.fromtimestamp(h["at"]/1000).strftime("%Y-%m-%d") for h in hist})
H={"posts":hist,"days":days,"users":{u["id"]:u for u in [me]+fr}}
CAPS={'ja':[('友だちのいまの気分を','ロック画面でのぞける'),('親しい人だけの','気分シールの部屋'),('作業中も見せ合える','一緒ならがんばれる'),('ひとことだけ返せる','チャットより気楽'),('顔文字や落書きで','いまの気分を送る'),('その日の流れは','カレンダーで見返せる')],
      'en':[("Peek at your friends' moods",'right on your lock screen'),('A tiny room of mood stickers','just for close friends'),('Show when you are focusing','and get it done together'),('Reply in a few words','no chat pressure'),('Kaomoji or doodles,','send how you feel'),("Look back on the day's flow",'in the calendar')]}[LANG]
BG=[('#FFE14D','#FFB23D'),('#FF7AC8','#FF4F7B'),('#2FD39A','#1FA58A'),('#4DA8FF','#6C6BFF'),('#FF9F2E','#FF6B4A'),('#8B6CFF','#5A4BD6')]
FONT="Inter,'Noto Sans CJK JP',sans-serif"
KF="'Noto Sans CJK JP',sans-serif"

def status(dark, show_time=True):
    fg='#fff' if dark else '#000'
    return f"""<div style="position:absolute;left:0;top:0;width:390px;height:54px;z-index:5;font-family:{FONT};color:{fg}">
<div style="position:absolute;left:0;width:150px;top:17px;text-align:center;font-weight:600;font-size:17px;letter-spacing:-.2px">{'9:41' if show_time else ''}</div>
<div style="position:absolute;right:0;width:150px;top:19px;display:flex;justify-content:center;align-items:center;gap:6px">
<svg width="19" height="12" viewBox="0 0 19 12"><rect x="0" y="8" width="3.2" height="4" rx="1" fill="{fg}"/><rect x="5.2" y="5.5" width="3.2" height="6.5" rx="1" fill="{fg}"/><rect x="10.4" y="3" width="3.2" height="9" rx="1" fill="{fg}"/><rect x="15.6" y="0" width="3.2" height="12" rx="1" fill="{fg}"/></svg>
<svg width="17" height="12" viewBox="0 0 17 12"><path d="M8.5 11.6l2.5-2.6a3.6 3.6 0 0 0-5 0z" fill="{fg}"/><path d="M3.9 6.7a6.6 6.6 0 0 1 9.2 0l1.5-1.6a8.8 8.8 0 0 0-12.2 0z" fill="{fg}"/><path d="M.9 3.6a10.9 10.9 0 0 1 15.2 0L17 2.6A12.2 12.2 0 0 0 0 2.6z" fill="{fg}"/></svg>
<svg width="27" height="13" viewBox="0 0 27 13"><rect x=".5" y=".5" width="23" height="12" rx="3.8" fill="none" stroke="{fg}" stroke-opacity=".4"/><rect x="2" y="2" width="20" height="9" rx="2.5" fill="{fg}"/><path d="M25 4.5v4c.8-.3 1.4-1.1 1.4-2s-.6-1.7-1.4-2z" fill="{fg}" fill-opacity=".45"/></svg></div></div>
<div style="position:absolute;left:132px;top:11px;width:126px;height:37px;border-radius:20px;background:#000;z-index:6"></div>"""

def indicator(dark): return f'<div style="position:absolute;left:125px;bottom:8px;width:140px;height:5px;border-radius:3px;background:{"#fff" if dark else "#000"};z-index:6"></div>'

WALL="""<div style="position:absolute;inset:0;background:linear-gradient(165deg,#3B2D63 0%,#7A4E8F 38%,#E58E7A 74%,#F6C68E 100%)"></div>
<div style="position:absolute;width:420px;height:420px;left:-120px;top:120px;border-radius:50%;background:radial-gradient(circle,#FF9DB6 0,transparent 65%);opacity:.55;filter:blur(10px)"></div>
<div style="position:absolute;width:380px;height:380px;right:-140px;top:420px;border-radius:50%;background:radial-gradient(circle,#8EC5FF 0,transparent 65%);opacity:.45;filter:blur(10px)"></div>"""

PEOPLE=[(n,c) for n,c in zip(NAMES,['#E58B6B','#5AA39B','#C98BB5','#6C9BD2','#D9A441'])]
def tint(h,a=.17):
    n=int(h[1:],16);m=lambda c:round(c*a+255*(1-a));return '#%02x%02x%02x'%(m(n>>16),m((n>>8)&255),m(n&255))
KAO={'sleepy':'(´-ω-`)zz','miss':'(っ´ω`c)♡','work':'(ง`ω´)ง','eat':'(*´ч`*)','happy':'(*´▽`*)'}
def kaobox(k,size):
    w=sum(1 if ord(ch)>0x2000 else .62 for ch in k); fs=min(size*.3,(size-10)*.94/w)
    return f'<span style="font:800 {fs:.1f}px {KF};color:#2B2633;white-space:nowrap">{k}</span>'

def lockscreen():
    you='あなた' if JA else 'You'
    date='12月10日 木曜日' if JA else 'Thursday, December 10'
    fit=lambda k,w,mx:min(mx,w*.94/sum(1 if ord(ch)>0x2000 else .62 for ch in k))
    cells=[(you,KAO['miss']),(NAMES[2],KAO['eat']),(NAMES[1],KAO['work'])]
    rect=''.join(f'<div style="flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:2px"><div style="height:20px;display:flex;align-items:center;font:800 {fit(k,44,14):.1f}px {KF};white-space:nowrap">{k}</div><div style="font:600 10px {FONT}">{n}</div></div>' for n,k in cells)
    circ=lambda n,k:f'<div style="width:72px;height:72px;border-radius:50%;background:rgba(255,255,255,.18);backdrop-filter:blur(20px);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px"><div style="font:800 {fit(k,58,15):.1f}px {KF};white-space:nowrap">{k}</div><div style="font:600 9px {FONT}">{n}</div></div>'
    btn=lambda svg:f'<div style="width:50px;height:50px;border-radius:50%;background:rgba(255,255,255,.18);backdrop-filter:blur(20px);display:flex;align-items:center;justify-content:center">{svg}</div>'
    torch='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"><path d="M8 2h8v4l-2 4v12h-4V10L8 6z"/><path d="M12 13v3"/></svg>'
    cam='<svg width="24" height="22" viewBox="0 0 24 22" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"><path d="M3 6h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="12" r="4"/></svg>'
    return f"""{WALL}{status(True,False)}
<div style="position:absolute;left:0;right:0;top:72px;text-align:center;color:#fff;font:600 21px {FONT}">{date}</div>
<div style="position:absolute;left:0;right:0;top:92px;text-align:center;color:#fff;font:700 104px/1 {FONT};letter-spacing:-3px;opacity:.96">9:41</div>
<div style="position:absolute;left:26px;right:26px;top:212px;display:flex;gap:10px;color:#fff">
<div style="width:158px;height:72px;border-radius:18px;background:rgba(255,255,255,.18);backdrop-filter:blur(20px);padding:7px 8px;box-sizing:border-box;display:flex;flex-direction:column;gap:3px"><div style="font:800 11px {FONT}">{G} <span style="opacity:.7">+2</span></div><div style="display:flex">{rect}</div></div>
{circ(you,KAO['miss'])}{circ(NAMES[1],KAO['work'])}</div>
<div style="position:absolute;left:46px;right:46px;bottom:46px;display:flex;justify-content:space-between">{btn(torch)}{btn(cam)}</div>{indicator(True)}"""


def frame(inner, bg='#0B0A0F'):
    return f"""<div style="position:absolute;left:50%;top:198px;transform:translateX(-50%) scale(.8667);transform-origin:top center;width:390px;height:844px;border-radius:58px;padding:11px;background:#1C1A20;box-shadow:0 24px 60px rgba(0,0,0,.35),inset 0 0 0 2px #3a3640">
<div style="position:relative;width:390px;height:844px;border-radius:48px;overflow:hidden;background:{bg}">{inner}</div></div>"""
async def run():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        ctx=await b.new_context(viewport={'width':390,'height':797},device_scale_factor=3,locale='ja-JP' if JA else 'en-US')
        async def route(r):
            u=r.request.url
            if '/v1/wait' in u: await r.fulfill(status=200, body=json.dumps({"v":1,"changed":False}), content_type='application/json')
            elif '/history' in u: await r.fulfill(status=200, body=json.dumps(H), content_type='application/json')
            elif '/v1/' in u: await r.fulfill(status=200, body=json.dumps(SY), content_type='application/json')
            else: await r.continue_()
        await ctx.route('**/*', route)
        pg=await ctx.new_page()
        await pg.goto('http://localhost:8766/')
        await pg.evaluate("([s,l])=>{localStorage.setItem('nm.auth.v1','u.t');localStorage.setItem('nm.sync.v1',JSON.stringify(s));localStorage.setItem('nm.wguide.v1','done');localStorage.setItem('nm_lang',l)}",[SY,LANG])
        async def fresh():
            await pg.reload(); await pg.wait_for_timeout(2500)
        await fresh(); await pg.screenshot(path='/tmp/m2.png')
        await pg.get_by_label(W('作業する','Focus'),exact=True).first.click(); await pg.wait_for_timeout(1200); await pg.screenshot(path='/tmp/m3.png')
        await fresh(); await pg.mouse.click(288,320); await pg.wait_for_timeout(1000)
        await pg.get_by_placeholder(W('ひとこと返す（相手にだけ届く）','Reply in a few words (only they see it)')).fill(W('無理しないでね','take it easy!')); await pg.wait_for_timeout(500); await pg.screenshot(path='/tmp/m4.png')
        await fresh(); await pg.get_by_label(W('送る','Send'),exact=True).first.click(); await pg.wait_for_timeout(1200); await pg.screenshot(path='/tmp/m5.png')
        await fresh(); await pg.get_by_label(W('その日の流れ',"The day’s flow"),exact=True).first.click(); await pg.wait_for_timeout(1500); await pg.screenshot(path='/tmp/m6.png')
        pg2=await b.new_page(viewport={'width':440,'height':956},device_scale_factor=3)
        for i,(t1,t2) in enumerate(CAPS):
            c1,c2=BG[i]
            if i==0: screen=frame(lockscreen(),'#000')
            else:
                img=base64.b64encode(open(f'/tmp/m{i+1}.png','rb').read()).decode()
                screen=frame(f'{status(True)}<img src="data:image/png;base64,{img}" style="position:absolute;left:0;top:47px;width:390px;height:797px">{indicator(True)}')
            ink='#141217' if i in (0,4) else '#fff'
            html=f"""<html><body style="margin:0;width:440px;height:956px;overflow:hidden;position:relative;background:linear-gradient(170deg,{c1},{c2});font-family:'Noto Sans CJK JP',sans-serif;">
<div style="text-align:center;padding-top:46px;color:{ink};font-weight:900;letter-spacing:-.5px"><div style="font-size:26px;line-height:1.35">{t1}</div><div style="font-size:{'30' if len(t2)>18 else '35'}px;line-height:1.3;padding:0 14px">{t2}</div></div>{screen}</body></html>"""
            await pg2.set_content(html); await pg2.wait_for_timeout(400)
            await pg2.screenshot(path=f'/home/claude/tabi-shiori/nowmoji/store/{LANG}_{i+1}.png')
        await b.close()
asyncio.run(run())
