const FWD = (from, date, subj) => `---------- Forwarded message ---------\nFrom: ${from}\nDate: ${date}\nSubject: ${subj}\nTo: <me@example.com>\n\n`;
const FWD_JA = (from, date, subj) => `---------- 転送メッセージ ---------\n差出人: ${from}\n日付: ${date}\n件名: ${subj}\n\n`;
module.exports = [
  {
    name: 'British Airways 往復（英語）',
    text: `Fwd: Your booking confirmation ABC123\n` + FWD('British Airways <BA@email.ba.com>', 'Thu, 3 Dec 2026 at 20:01', 'Your booking confirmation ABC123') +
      `Booking reference: QX7P2L\nOutbound\nThursday 14 January 2027\nBA0007\nLondon Heathrow (LHR) Terminal 5\nDepart 11:15\nTokyo Haneda (HND) Terminal 3\nArrive 07:10 (+1 day)\nReturn\nSunday 31 January 2027\nBA0008\nTokyo Haneda (HND) Terminal 3\nDepart 13:30\nLondon Heathrow (LHR) Terminal 5\nArrive 17:55\nTotal price £1,248.66`,
    want: [
      { title: 'BA 0007', start: '2027-01-14', startTime: '11:15', from: 'LHR', to: 'HND', code: 'QX7P2L' },
      { title: 'BA 0008', start: '2027-01-31', startTime: '13:30', from: 'HND', to: 'LHR', code: 'QX7P2L' },
    ],
  },
  {
    name: 'ANA 往復（日本語）',
    text: `Fwd: 【ANA】ご予約内容のお知らせ\n` + FWD_JA('ANA <info@121.ana.co.jp>', '2026年12月2日(水) 22:10', '【ANA】ご予約内容のお知らせ') +
      `予約番号：4821\n■ご搭乗便\n1. 2027年3月20日(土) NH211 羽田(HND) 11:40 → ロンドン(LHR) 16:20\n2. 2027年4月3日(土) NH212 ロンドン(LHR) 19:00 → 羽田(HND) 15:55(+1)\n運賃合計 285,400円`,
    want: [
      { title: 'NH 211', start: '2027-03-20', startTime: '11:40', from: 'HND', to: 'LHR' },
      { title: 'NH 212', start: '2027-04-03', startTime: '19:00', from: 'LHR', to: 'HND' },
    ],
  },
  {
    name: 'JAL 往復（日本語・行き／帰り）',
    text: `Fwd: JAL国際線 ご予約の確認\n` + FWD_JA('JAL <info@jal.com>', '2026年12月1日(火) 9:00', 'JAL国際線 ご予約の確認') +
      `予約番号 7HQ2KP\n【行き】\n便名 JL043\n出発 2027年2月10日(水) 11:25 東京(羽田)(HND)\n到着 2027年2月10日(水) 15:35 ロンドン(LHR)\n【帰り】\n便名 JL044\n出発 2027年2月17日(水) 19:15 ロンドン(LHR)\n到着 2027年2月18日(木) 17:05 東京(羽田)(HND)\n合計 312,000円`,
    want: [
      { title: 'JL 043', start: '2027-02-10', startTime: '11:25', from: 'HND', to: 'LHR', code: '7HQ2KP' },
      { title: 'JL 044', start: '2027-02-17', startTime: '19:15', from: 'LHR', to: 'HND', code: '7HQ2KP' },
    ],
  },
  {
    name: 'easyJet 往復',
    text: `Fwd: Your easyJet booking EJY4M2K\n` + FWD('easyJet <donotreply@easyjet.com>', 'Wed, 2 Dec 2026 at 18:22', 'Your easyJet booking EJY4M2K') +
      `Booking reference: EJY4M2K\nFlight 1\nLondon Gatwick (LGW) to Edinburgh (EDI)\nEZY805\nFri 12 Mar 2027\nDeparts 07:05 Arrives 08:30\nFlight 2\nEdinburgh (EDI) to London Gatwick (LGW)\nEZY808\nMon 15 Mar 2027\nDeparts 19:40 Arrives 21:05\nTotal £86.97`,
    want: [
      { title: 'EZY 805', start: '2027-03-12', startTime: '07:05', from: 'LGW', to: 'EDI' },
      { title: 'EZY 808', start: '2027-03-15', startTime: '19:40', from: 'EDI', to: 'LGW' },
    ],
  },
  {
    name: '乗り継ぎ（Emirates・片道2区間）',
    text: `Fwd: Your Emirates booking confirmation - K9TZ3R\n` + FWD('Emirates <do-not-reply@emirates.email>', 'Fri, 4 Dec 2026 at 12:40', 'Your Emirates booking confirmation - K9TZ3R') +
      `Booking reference K9TZ3R\nEK 4 London Heathrow (LHR) to Dubai (DXB)\n05 Feb 2027 14:00 - 05 Feb 2027 23:55\nEK 318 Dubai (DXB) to Tokyo Narita (NRT)\n06 Feb 2027 02:40 - 06 Feb 2027 17:35\nTotal GBP 742.10`,
    want: [
      { title: 'EK 4', start: '2027-02-05', startTime: '14:00', from: 'LHR', to: 'DXB', code: 'K9TZ3R' },
      { title: 'EK 318', start: '2027-02-06', startTime: '02:40', from: 'DXB', to: 'NRT', code: 'K9TZ3R' },
    ],
  },
  {
    name: '片道（1便だけ）',
    text: `Fwd: Ryanair Travel Itinerary\n` + FWD('Ryanair <itinerary@ryanair.com>', 'Thu, 3 Dec 2026 at 08:00', 'Ryanair Travel Itinerary') +
      `Reservation number: R7KXQ2\nFR 8382 London Stansted (STN) - Rome Ciampino (CIA)\nSat, 20 Feb 2027\nDep 06:30 Arr 10:05\nTotal: £48.99`,
    want: [{ title: 'FR 8382', start: '2027-02-20', startTime: '06:30', from: 'STN', to: 'CIA', code: 'R7KXQ2' }],
  },
];
