// 試験用の予約メール（各社の確認メールの形をまねた架空の内容）。件名は1行目（アプリと同じ）
const FWD_GMAIL = (from, date, subj) => `---------- Forwarded message ---------\nFrom: ${from}\nDate: ${date}\nSubject: ${subj}\nTo: <me@example.com>\n\n`;
const FWD_IOS = (from, date, subj) => `Begin forwarded message:\n\nFrom: ${from}\nDate: ${date}\nSubject: ${subj}\nTo: me@example.com\n\n`;
const FWD_JA = (from, date, subj) => `---------- 転送メッセージ ---------\n差出人: ${from}\n日付: ${date}\n件名: ${subj}\n宛先: <me@example.com>\n\n`;

module.exports = [
  {
    name: 'Booking.com（英語・Gmail転送・表が縦に並ぶ）',
    text: `Fwd: Your booking is confirmed at The Hoxton, Holborn\n` + FWD_GMAIL('Booking.com <noreply@booking.com>', 'Thu, 3 Dec 2026 at 21:14', 'Your booking is confirmed at The Hoxton, Holborn') +
      `Booking.com\nThanks, Alex! Your booking in London is confirmed.\nThe Hoxton, Holborn\n199-206 High Holborn, London, WC1V 7BD, United Kingdom\nCheck-in\nThursday, 7 January 2027\nfrom 15:00\nCheck-out\nSunday, 10 January 2027\nuntil 12:00\nYour reservation\n3 nights, 1 room\nBooking number: 4823910456\nPIN code: 7721\nTotal price\n£ 612.00\nYou can cancel for free until 23:59 on 5 January 2027.\nBooked on 3 December 2026`,
    want: { type: 'hotel', title: 'The Hoxton, Holborn', start: '2027-01-07', end: '2027-01-10', startTime: '15:00', code: '4823910456' },
  },
  {
    name: 'Booking.com（日本語・iPhone転送）',
    text: `Fwd: 予約確認：ホテルグレイスリー新宿\n` + FWD_IOS('Booking.com <noreply@booking.com>', '2026年12月4日 9:02:11 JST', '予約確認：ホテルグレイスリー新宿') +
      `Alexさん、ご予約が確定しました。\nホテルグレイスリー新宿\n東京都新宿区歌舞伎町1-19-1\nチェックイン\n2026年12月28日（月）\n15:00から\nチェックアウト\n2026年12月30日（水）\n11:00まで\n2泊、1室\n予約番号：3109822741\n料金\n¥ 38,400\n無料キャンセル期限：2026年12月26日 23:59`,
    want: { type: 'hotel', title: 'ホテルグレイスリー新宿', start: '2026-12-28', end: '2026-12-30', startTime: '15:00', code: '3109822741' },
  },
  {
    name: 'Agoda（英語）',
    text: `Fwd: Booking Confirmation - Booking ID 1188234567\n` + FWD_GMAIL('Agoda <no-reply@agoda.com>', 'Fri, Dec 4, 2026 at 10:05 AM', 'Booking Confirmation - Booking ID 1188234567') +
      `Your booking is confirmed!\nBooking ID\n1188234567\nProperty\nShinjuku Washington Hotel Main\n3-2-9 Nishi-Shinjuku, Shinjuku-ku, Tokyo, Japan\nCheck-in\nFeb 12, 2027 (After 14:00)\nCheck-out\nFeb 15, 2027 (Before 11:00)\nRoom type\nStandard Double Room\nNo. of rooms 1 / No. of nights 3\nTotal charged\nJPY 45,210`,
    want: { type: 'hotel', title: 'Shinjuku Washington Hotel Main', start: '2027-02-12', end: '2027-02-15', code: '1188234567' },
  },
  {
    name: 'Expedia（英語・米国式の日付）',
    text: `Fwd: Expedia travel confirmation - Jan 21 - (Itinerary # 72281930011234)\n` + FWD_GMAIL('Expedia <travel@expediamail.com>', 'Wed, Dec 2, 2026, 6:41 PM', 'Expedia travel confirmation - Jan 21') +
      `Your reservation is booked. No need to call to reconfirm.\nItinerary # 72281930011234\nHilton Garden Inn New York/Midtown Park Ave\n45 E 33rd St, New York, NY, 10016\nCheck-in\nThu, Jan 21\nCheck-in time starts at 3:00 PM\nCheck-out\nSun, Jan 24\nCheck-out time is 12:00 PM\n3 nights, 1 room\nTotal $789.45`,
    want: { type: 'hotel', title: 'Hilton Garden Inn New York/Midtown Park Ave', start: '2027-01-21', end: '2027-01-24', code: '72281930011234' },
  },
  {
    name: 'Hotels.com',
    text: `Fwd: Your Hotels.com booking confirmation - Confirmation number 9182736455102\n` + FWD_GMAIL('Hotels.com <travel@mail.hotels.com>', 'Thu, Dec 3, 2026 at 8:00 AM', 'Your Hotels.com booking confirmation') +
      `Thanks, your booking is confirmed\nConfirmation number 9182736455102\nCitizenM Paris Gare de Lyon\n8 Rue Van Gogh, 75012 Paris, France\nCheck-in: Mon, 15 Feb 2027 (3:00 PM)\nCheck-out: Wed, 17 Feb 2027 (11:00 AM)\n2 nights\nTotal €356.20`,
    want: { type: 'hotel', title: 'CitizenM Paris Gare de Lyon', start: '2027-02-15', end: '2027-02-17', code: '9182736455102' },
  },
  {
    name: 'Airbnb（英語）',
    text: `Fwd: Reservation confirmed for Edinburgh\n` + FWD_IOS('Airbnb <automated@airbnb.com>', '4 December 2026 at 19:20:03 GMT', 'Reservation confirmed for Edinburgh') +
      `You're going to Edinburgh!\nCosy Old Town flat with castle view\nEntire rental unit hosted by Fiona\nCheck-in\nSat, 13 Mar 2027\n4:00 PM\nCheckout\nTue, 16 Mar 2027\n10:00 AM\nConfirmation code\nHMX4K2PZ8Q\nTotal cost: £498.30`,
    want: { type: 'hotel', title: 'Cosy Old Town flat with castle view', start: '2027-03-13', end: '2027-03-16', code: 'HMX4K2PZ8Q' },
  },
  {
    name: 'Premier Inn（英国）',
    text: `Fwd: Your Premier Inn booking confirmation\n` + FWD_GMAIL('Premier Inn <noreply@premierinn.com>', 'Tue, 1 Dec 2026 at 14:52', 'Your Premier Inn booking confirmation') +
      `Thanks for booking with Premier Inn\nBooking reference: PIQ7782345\nHotel\nCambridge City Centre (Leisure Park)\nClifton Way, Cambridge, CB1 7DY\nArrival date\nFriday 18 December 2026\nDeparture date\nSunday 20 December 2026\nNights: 2\nRoom: Double room\nTotal cost £154.00`,
    want: { type: 'hotel', title: 'Premier Inn Cambridge City Centre (Leisure Park)', start: '2026-12-18', end: '2026-12-20', code: 'PIQ7782345' },
  },
  {
    name: 'Travelodge（英国）',
    text: `Fwd: Booking Confirmation - Travelodge London Central City Road\n` + FWD_GMAIL('Travelodge <bookings@travelodge.co.uk>', 'Wed, 2 Dec 2026 at 09:10', 'Booking Confirmation - Travelodge London Central City Road') +
      `Your booking is confirmed\nConfirmation number: 25503981\nTravelodge London Central City Road\n1-23 City Road, London, EC1Y 1AE\nCheck in: 03/01/2027 from 3pm\nCheck out: 05/01/2027 by 12pm\n2 nights\nTotal: £118.00`,
    want: { type: 'hotel', title: 'Travelodge London Central City Road', start: '2027-01-03', end: '2027-01-05', code: '25503981' },
  },
  {
    name: 'Marriott（英語）',
    text: `Fwd: Reservation Confirmation #81234567 for The Westin Tokyo\n` + FWD_GMAIL('Marriott Bonvoy <marriottbonvoy@email-marriott.com>', 'Thu, Dec 3, 2026 at 11:30 PM', 'Reservation Confirmation #81234567 for The Westin Tokyo') +
      `Thank you for choosing The Westin Tokyo\nConfirmation Number: 81234567\nCheck-In: Friday, April 2, 2027\nCheck-Out: Monday, April 5, 2027\nNumber of Rooms: 1\nGuests per Room: 2\nRoom Type: Deluxe Room, 1 King\nSummary of Charges: 198,000 JPY`,
    want: { type: 'hotel', title: 'The Westin Tokyo', start: '2027-04-02', end: '2027-04-05', code: '81234567' },
  },
  {
    name: '楽天トラベル（日本語）',
    text: `Fwd: 【楽天トラベル】予約受付のお知らせ（ドーミーイン札幌ANNEX）\n` + FWD_JA('楽天トラベル <travel@mail.travel.rakuten.co.jp>', '2026年12月3日(木) 22:18', '【楽天トラベル】予約受付のお知らせ（ドーミーイン札幌ANNEX）') +
      `この度は楽天トラベルをご利用いただき、誠にありがとうございます。\n以下の内容でご予約を承りました。\n予約番号：RY0123456789\n予約受付日時：2026年12月03日 22:18\n宿泊施設名：ドーミーイン札幌ANNEX\n住所：北海道札幌市中央区南3条西6丁目\nチェックイン日時：2027年01月30日 15:00\nチェックアウト日時：2027年02月01日 11:00\n宿泊数：2泊\n部屋タイプ：ダブルルーム\n合計金額：25,600円`,
    want: { type: 'hotel', title: 'ドーミーイン札幌ANNEX', start: '2027-01-30', end: '2027-02-01', startTime: '15:00', code: 'RY0123456789' },
  },
  {
    name: 'じゃらん（日本語・宿泊日＋泊数）',
    text: `Fwd: 【じゃらんnet】予約確定のお知らせ\n` + FWD_JA('じゃらんnet <info@jalan.net>', '2026年12月2日(水) 8:41', '【じゃらんnet】予約確定のお知らせ') +
      `山田 様\nこの度はじゃらんnetをご利用いただき、ありがとうございます。\n■予約番号：0YRT8812\n■宿名：箱根湯本温泉 ホテル河鹿荘\n■宿泊日：2027年1月9日（土）から 1泊\n■チェックイン：15:00\n■部屋タイプ：和室10畳\n■料金合計：48,400円（税込）\n■申込日：2026年12月2日`,
    want: { type: 'hotel', title: '箱根湯本温泉 ホテル河鹿荘', start: '2027-01-09', end: '2027-01-10', startTime: '15:00', code: '0YRT8812' },
  },
  {
    name: '一休.com（日本語・範囲表記）',
    text: `Fwd: 【一休.com】ご予約確認 パーク ハイアット 東京\n` + FWD_JA('一休.com <info@ikyu.com>', '2026年12月4日(金) 12:00', '【一休.com】ご予約確認 パーク ハイアット 東京') +
      `ご予約ありがとうございます。\n予約番号 IK2299381\nパーク ハイアット 東京\n宿泊日 2027年2月20日(土)～2027年2月21日(日) 1泊\nお部屋 パークルーム キング\nお支払い金額 112,000円`,
    want: { type: 'hotel', title: 'パーク ハイアット 東京', start: '2027-02-20', end: '2027-02-21', code: 'IK2299381' },
  },
  {
    name: 'Trip.com（英語）',
    text: `Fwd: Hotel booking confirmed - Booking No. 1128844771\n` + FWD_GMAIL('Trip.com <en_hotel@trip.com>', 'Sat, Dec 5, 2026 at 1:12 AM', 'Hotel booking confirmed - Booking No. 1128844771') +
      `Your hotel booking is confirmed\nBooking No. 1128844771\nHotel Nikko Kanazawa\n2-15-1 Honmachi, Kanazawa, Ishikawa, Japan\nCheck-in Mar 5, 2027 (Fri) After 15:00\nCheck-out Mar 7, 2027 (Sun) Before 11:00\n1 Room, 2 Nights\nTotal: US$ 286.40`,
    want: { type: 'hotel', title: 'Hotel Nikko Kanazawa', start: '2027-03-05', end: '2027-03-07', code: '1128844771' },
  },
  {
    name: 'IHG（英語）',
    text: `Fwd: Your Reservation Confirmation\n` + FWD_GMAIL('IHG One Rewards <reservations@ihg.com>', 'Mon, Nov 30, 2026 at 7:30 PM', 'Your Reservation Confirmation') +
      `Holiday Inn Express Edinburgh City Centre\n16-22 Picardy Place, Edinburgh, EH1 3JT, United Kingdom\nConfirmation Number: 48820193\nCheck-in: Sat, Mar 13, 2027\nCheck-out: Mon, Mar 15, 2027\nRoom: Standard Room\nTotal: 210.00 GBP`,
    want: { type: 'hotel', title: 'Holiday Inn Express Edinburgh City Centre', start: '2027-03-13', end: '2027-03-15', code: '48820193' },
  },
  {
    name: 'ホテル直接（日本語・東横INN）',
    text: `Fwd: 【東横INN】ご予約完了のお知らせ\n` + FWD_JA('東横INN <yoyaku@toyoko-inn.com>', '2026年12月1日(火) 19:22', '【東横INN】ご予約完了のお知らせ') +
      `山田様\nこの度は東横INNをご予約いただき誠にありがとうございます。\nご予約ホテル：東横INN京都四条烏丸\nご宿泊日：2026年12月24日 2泊\n予約番号：98123011\nチェックイン：16:00～\n料金：15,800円`,
    want: { type: 'hotel', title: '東横INN京都四条烏丸', start: '2026-12-24', end: '2026-12-26', code: '98123011' },
  },
  {
    name: 'Accor（ibis・フランス語）',
    text: `Fwd: Confirmation de votre réservation\n` + FWD_GMAIL('ALL - Accor Live Limitless <noreply@accor-mail.com>', 'jeu. 3 déc. 2026 à 18:40', 'Confirmation de votre réservation') +
      `Merci pour votre réservation\nibis Paris Gare de Lyon Diderot\n31 bis Boulevard Diderot, 75012 Paris\nNuméro de réservation : 2P7XQ91\nArrivée : vendredi 19 février 2027\nDépart : dimanche 21 février 2027\n2 nuits\nMontant total : 214,00 €`,
    want: { type: 'hotel', title: 'ibis Paris Gare de Lyon Diderot', start: '2027-02-19', end: '2027-02-21', code: '2P7XQ91' },
  },
];
