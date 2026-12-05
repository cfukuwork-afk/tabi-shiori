import asyncio
from playwright.async_api import async_playwright
CSS="<style>body{font-family:'Noto Sans CJK JP',Arial,sans-serif;font-size:12px;margin:30px}td{padding:4px 10px;vertical-align:top}h1{font-size:20px}table{border-collapse:collapse}.b td{border:1px solid #999}</style>"
DOCS={
'booking_hotel':"""<h1>Booking.com</h1><p>Booking confirmation</p><table><tr><td><b>The Hoxton, Holborn</b><br>199-206 High Holborn, London, WC1V 7BD, United Kingdom</td><td>Booking number: 4823910456<br>PIN code: 7721</td></tr></table>
<table class=b><tr><td>Check-in</td><td>Check-out</td><td>Rooms / nights</td></tr><tr><td>Thursday 7 January 2027<br>from 15:00</td><td>Sunday 10 January 2027<br>until 12:00</td><td>1 / 3</td></tr></table><p>Total price £ 612.00</p><p>Booked on 3 December 2026</p>""",
'ba_eticket':"""<h1>British Airways e-ticket receipt</h1><p>Booking reference: QX7P2L &nbsp; Ticket number 125-2412345678 &nbsp; Issued: 03 Dec 2026</p>
<table class=b><tr><td>Flight</td><td>Date</td><td>From</td><td>To</td><td>Depart</td><td>Arrive</td></tr>
<tr><td>BA0007</td><td>14 Jan 2027</td><td>London Heathrow (LHR) T5</td><td>Tokyo Haneda (HND) T3</td><td>11:15</td><td>07:10+1</td></tr>
<tr><td>BA0008</td><td>31 Jan 2027</td><td>Tokyo Haneda (HND) T3</td><td>London Heathrow (LHR) T5</td><td>13:30</td><td>17:55</td></tr></table><p>Total GBP 1,248.66</p>""",
'jp_hotel':"""<h1>宿泊予約確認書</h1><table class=b><tr><td>予約番号</td><td>RY0123456789</td></tr><tr><td>宿泊施設名</td><td>ドーミーイン札幌ANNEX</td></tr><tr><td>住所</td><td>北海道札幌市中央区南3条西6丁目</td></tr>
<tr><td>チェックイン</td><td>2027年01月30日（土） 15:00</td></tr><tr><td>チェックアウト</td><td>2027年02月01日（月） 11:00</td></tr><tr><td>宿泊数</td><td>2泊</td></tr><tr><td>合計金額</td><td>25,600円</td></tr><tr><td>予約日</td><td>2026年12月03日</td></tr></table>""",
'jal_eticket':"""<h1>JAL e-チケットお客様控え</h1><p>予約番号 7HQ2KP　発行日 2026年12月01日</p><table class=b><tr><td>便名</td><td>出発日</td><td>出発</td><td>到着</td></tr>
<tr><td>JL043</td><td>2027年2月10日(水)</td><td>東京(羽田) HND 11:25</td><td>ロンドン(ヒースロー) LHR 15:35</td></tr>
<tr><td>JL044</td><td>2027年2月17日(水)</td><td>ロンドン(ヒースロー) LHR 19:15</td><td>東京(羽田) HND 17:05</td></tr></table>""",
'premier_inn':"""<h1>Premier Inn</h1><p>Booking confirmation</p><table><tr><td>Booking reference</td><td>PIQ7782345</td></tr><tr><td>Hotel</td><td>Cambridge City Centre (Leisure Park)</td></tr><tr><td>Address</td><td>Clifton Way, Cambridge, CB1 7DY</td></tr><tr><td>Arrival date</td><td>Friday 18 December 2026</td></tr><tr><td>Departure date</td><td>Sunday 20 December 2026</td></tr><tr><td>Nights</td><td>2</td></tr><tr><td>Total cost</td><td>£154.00</td></tr></table>""",
'trainline':"""<h1>Trainline e-ticket</h1><p>Transaction ID: TL8812345</p><table class=b><tr><td>Outward</td><td>Sat 9 Jan 2027</td><td>Cambridge</td><td>→</td><td>London Kings Cross</td><td>Dep 14:15</td><td>Arr 15:05</td></tr></table><p>Advance Single, Standard Class. Total £12.40</p>""",
}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page()
        for k,h in DOCS.items():
            await pg.set_content("<html><head><meta charset=utf-8>"+CSS+"</head><body>"+h+"</body></html>")
            await pg.pdf(path=f'/tmp/pdfs/{k}.pdf',format='A4')
        await b.close()
asyncio.run(main())
