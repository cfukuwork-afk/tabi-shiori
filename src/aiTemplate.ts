// 「AIで作った旅程を取り込む」でコピーできる頼み方の文
// ChatGPT などにこの形で書いてもらうと、日付と時刻を取り違えずに読める（日付は年まで、時刻は24時間表記）
// 日付は旅の初日から実際の日付と曜日を入れる
import type { Lang } from './i18n';

const pad = (n: number) => String(n).padStart(2, '0');
const LINE = '━━━━━━━━━━━━━━━━━━';

type L = { ask: string; head: (n: number, iso: string, wd: string, y: number, m: number, d: number) => string; wd: string[]; day1: string[]; day2: string[] };
const iso = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`;

const T: Record<Lang, L> = {
  ja: {
    ask: '次の旅行の旅程を作って、下の形で書いてください。\n・日付は年・月・日と曜日まで書く\n・時刻は24時間表記（09:00）で、1行に1つの予定\n・時間に幅があるときは 15:00〜17:00 のように書く\n\n行き先：（ここに行き先）\n日数：（ここに日数）\n',
    head: (n, _i, wd, y, m, d) => `${n}日目｜${y}年${m}月${d}日（${wd}）`,
    wd: ['日', '月', '火', '水', '木', '金', '土'],
    day1: ['09:00 ホテルを出発', '10:00 観光の場所の名前', '12:00 昼食（店の名前）', '15:00〜17:00 観光の場所の名前', '19:00 夕食（店の名前）'],
    day2: ['08:30 ホテルをチェックアウト', '10:00 観光の場所の名前', '13:00 空港へ移動'],
  },
  en: {
    ask: 'Plan the trip below and write it in exactly this format.\n- Put the full date with the year and weekday on each day heading\n- Use 24-hour times (09:00), one plan per line\n- For a time range, write 15:00-17:00\n\nDestination: (your destination)\nNumber of days: (number of days)\n',
    head: (n, _i, wd, y, m, d) => `Day ${n} | ${wd}, ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1]} ${d}, ${y}`,
    wd: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    day1: ['09:00 Leave the hotel', '10:00 Name of the sight', '12:00 Lunch (restaurant name)', '15:00-17:00 Name of the sight', '19:00 Dinner (restaurant name)'],
    day2: ['08:30 Check out of the hotel', '10:00 Name of the sight', '13:00 Go to the airport'],
  },
  ko: {
    ask: '아래 여행의 일정을 만들어 이 형식 그대로 써 주세요.\n- 각 날짜 제목에 연도·월·일과 요일까지 쓰기\n- 시간은 24시간 표기(09:00), 한 줄에 일정 하나\n- 시간 범위는 15:00-17:00처럼 쓰기\n\n여행지: (여행지)\n일수: (일수)\n',
    head: (n, i, wd) => `${n}일차 | ${i} (${wd})`,
    wd: ['일', '월', '화', '수', '목', '금', '토'],
    day1: ['09:00 호텔 출발', '10:00 관광지 이름', '12:00 점심 (가게 이름)', '15:00-17:00 관광지 이름', '19:00 저녁 (가게 이름)'],
    day2: ['08:30 호텔 체크아웃', '10:00 관광지 이름', '13:00 공항으로 이동'],
  },
  'zh-Hans': {
    ask: '请为下面的旅行制定行程，并严格按照这个格式书写。\n- 每天的标题写上年、月、日和星期\n- 时间用24小时制（09:00），每行一个安排\n- 时间段写成 15:00-17:00\n\n目的地：（目的地）\n天数：（天数）\n',
    head: (n, i, wd) => `第${n}天｜${i}（${wd}）`,
    wd: ['周日', '周一', '周二', '周三', '周四', '周五', '周六'],
    day1: ['09:00 从酒店出发', '10:00 景点名称', '12:00 午餐（餐厅名称）', '15:00-17:00 景点名称', '19:00 晚餐（餐厅名称）'],
    day2: ['08:30 酒店退房', '10:00 景点名称', '13:00 前往机场'],
  },
  'zh-Hant': {
    ask: '請為下面的旅行規劃行程，並嚴格按照這個格式書寫。\n- 每天的標題寫上年、月、日和星期\n- 時間用24小時制（09:00），每行一個安排\n- 時間區段寫成 15:00-17:00\n\n目的地：（目的地）\n天數：（天數）\n',
    head: (n, i, wd) => `第${n}天｜${i}（${wd}）`,
    wd: ['週日', '週一', '週二', '週三', '週四', '週五', '週六'],
    day1: ['09:00 從飯店出發', '10:00 景點名稱', '12:00 午餐（餐廳名稱）', '15:00-17:00 景點名稱', '19:00 晚餐（餐廳名稱）'],
    day2: ['08:30 飯店退房', '10:00 景點名稱', '13:00 前往機場'],
  },
  es: {
    ask: 'Planifica el viaje de abajo y escríbelo exactamente en este formato.\n- En cada día pon la fecha completa con el año y el día de la semana\n- Usa horas de 24 h (09:00), un plan por línea\n- Para un intervalo, escribe 15:00-17:00\n\nDestino: (tu destino)\nNúmero de días: (número de días)\n',
    head: (n, i, wd) => `Día ${n} | ${i} (${wd})`,
    wd: ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'],
    day1: ['09:00 Salida del hotel', '10:00 Nombre del lugar', '12:00 Almuerzo (nombre del restaurante)', '15:00-17:00 Nombre del lugar', '19:00 Cena (nombre del restaurante)'],
    day2: ['08:30 Salida del hotel (check-out)', '10:00 Nombre del lugar', '13:00 Ir al aeropuerto'],
  },
  fr: {
    ask: 'Prépare le voyage ci-dessous et écris-le exactement dans ce format.\n- Mets la date complète avec l’année et le jour de la semaine pour chaque jour\n- Heures sur 24 h (09:00), un programme par ligne\n- Pour une plage horaire, écris 15:00-17:00\n\nDestination : (ta destination)\nNombre de jours : (nombre de jours)\n',
    head: (n, i, wd) => `Jour ${n} | ${i} (${wd})`,
    wd: ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'],
    day1: ['09:00 Départ de l’hôtel', '10:00 Nom du lieu', '12:00 Déjeuner (nom du restaurant)', '15:00-17:00 Nom du lieu', '19:00 Dîner (nom du restaurant)'],
    day2: ['08:30 Départ de l’hôtel (check-out)', '10:00 Nom du lieu', '13:00 Aller à l’aéroport'],
  },
  de: {
    ask: 'Plane die Reise unten und schreibe sie genau in diesem Format.\n- Schreibe bei jedem Tag das volle Datum mit Jahr und Wochentag\n- 24-Stunden-Zeiten (09:00), ein Programmpunkt pro Zeile\n- Für einen Zeitraum schreibe 15:00-17:00\n\nReiseziel: (dein Reiseziel)\nAnzahl der Tage: (Anzahl)\n',
    head: (n, i, wd) => `Tag ${n} | ${i} (${wd})`,
    wd: ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'],
    day1: ['09:00 Abfahrt vom Hotel', '10:00 Name der Sehenswürdigkeit', '12:00 Mittagessen (Name des Restaurants)', '15:00-17:00 Name der Sehenswürdigkeit', '19:00 Abendessen (Name des Restaurants)'],
    day2: ['08:30 Check-out im Hotel', '10:00 Name der Sehenswürdigkeit', '13:00 Fahrt zum Flughafen'],
  },
  it: {
    ask: 'Pianifica il viaggio qui sotto e scrivilo esattamente in questo formato.\n- Per ogni giorno metti la data completa con l’anno e il giorno della settimana\n- Orari nel formato 24 ore (09:00), un programma per riga\n- Per un intervallo, scrivi 15:00-17:00\n\nDestinazione: (la tua destinazione)\nNumero di giorni: (numero di giorni)\n',
    head: (n, i, wd) => `Giorno ${n} | ${i} (${wd})`,
    wd: ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'],
    day1: ['09:00 Partenza dall’hotel', '10:00 Nome del luogo', '12:00 Pranzo (nome del ristorante)', '15:00-17:00 Nome del luogo', '19:00 Cena (nome del ristorante)'],
    day2: ['08:30 Check-out dall’hotel', '10:00 Nome del luogo', '13:00 Trasferimento in aeroporto'],
  },
  pt: {
    ask: 'Planeje a viagem abaixo e escreva exatamente neste formato.\n- Em cada dia coloque a data completa com o ano e o dia da semana\n- Horários em 24 h (09:00), um plano por linha\n- Para um intervalo, escreva 15:00-17:00\n\nDestino: (seu destino)\nNúmero de dias: (número de dias)\n',
    head: (n, i, wd) => `Dia ${n} | ${i} (${wd})`,
    wd: ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'],
    day1: ['09:00 Saída do hotel', '10:00 Nome do lugar', '12:00 Almoço (nome do restaurante)', '15:00-17:00 Nome do lugar', '19:00 Jantar (nome do restaurante)'],
    day2: ['08:30 Check-out do hotel', '10:00 Nome do lugar', '13:00 Ir para o aeroporto'],
  },
};

/** 頼み方の文（例つき）。start は旅の初日 YYYY-MM-DD */
export function aiTemplate(lang: Lang, start: string): string {
  const L = T[lang] ?? T.en;
  const day = (n: number) => {
    const t = new Date(Date.UTC(+start.slice(0, 4), +start.slice(5, 7) - 1, +start.slice(8, 10) + n - 1));
    const y = t.getUTCFullYear(), m = t.getUTCMonth() + 1, d = t.getUTCDate();
    return `${LINE}\n${L.head(n, iso(y, m, d), L.wd[t.getUTCDay()], y, m, d)}\n${LINE}`;
  };
  return `${L.ask}\n${day(1)}\n${L.day1.join('\n')}\n\n${day(2)}\n${L.day2.join('\n')}\n`;
}
