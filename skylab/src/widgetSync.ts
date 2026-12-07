// ウィジェットへ「今のおすすめ」と「次の天文イベント」を、これから24時間分（1時間ごと）渡す
import { Platform } from 'react-native';
import { requireOptionalNativeModule } from 'expo';
import * as A from 'astronomy-engine';
import type { Item } from './sky';
import * as S from './sky';
import { t, lang, fmtTime, fmtDay, showerName, rng } from './i18n';
const TINT: Record<string, string> = { aurora: '#5CF2A6', meteor: '#A9C1FF', sunset: '#FF8A5B', sunrise: '#FFB36B', rainbow: '#FFD36B', stars: '#C3B5FF', milkyway: '#D7C9FF', goldenhour: '#FFC56B', bluehour: '#6FA8FF', moon: '#E8E4D8' };
const TINT_OF = (k: string) => TINT[k] || '#FFD27A';

export const widgetsAvailable = Platform.OS === 'ios' && !!requireOptionalNativeModule('ExpoWidgets');
const L: Record<string, [string, string]> = {
  ja: ['今夜のおすすめ', '次のイベント'], en: ['Best right now', 'Coming up'], ko: ['지금 추천', '다가오는 이벤트'], 'zh-Hans': ['当前推荐', '即将到来'], 'zh-Hant': ['目前推薦', '即將到來'],
  es: ['Lo mejor ahora', 'Próximamente'], fr: ['Le meilleur maintenant', 'À venir'], de: ['Jetzt am besten', 'Demnächst'], it: ['Il meglio ora', 'In arrivo'], pt: ['Melhor agora', 'Em breve'],
};

// 月の形（iPhone 標準の月のアイコン名）
function moonIcon(d: Date) {
  const ph = A.MoonPhase(d); // 0=新月 90=上弦 180=満月 270=下弦
  const names = ['moonphase.new.moon', 'moonphase.waxing.crescent', 'moonphase.first.quarter', 'moonphase.waxing.gibbous', 'moonphase.full.moon', 'moonphase.waning.gibbous', 'moonphase.last.quarter', 'moonphase.waning.crescent'];
  return names[Math.round(ph / 45) % 8];
}

function events(lat: number, lon: number, now: Date) {
  const out: { d: Date; s: string }[] = [];
  for (const m of S.meteorShowers(lat, lon, now)) if (m.best.getTime() > now.getTime() - 6 * 3600e3) out.push({ d: m.best, s: `${showerName(m)} ${fmtDay(m.best)}` });
  const f = A.SearchMoonPhase(180, now, 40)?.date;
  if (f) out.push({ d: f, s: `${t.evFull} ${fmtDay(f)}` });
  for (const e of S.eclipses(lat, lon, now)) if (e.visible) out.push({ d: e.peak, s: `${e.kind === 'lunar' ? t.lunar[e.type] : t.solar[e.type]} ${fmtDay(e.peak)}` });
  return out.sort((a, b) => a.d.getTime() - b.d.getTime());
}

export function syncWidget(items: Item[], loc: { lat: number; lon: number; name?: string } | null) {
  if (!widgetsAvailable || !loc) return;
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const W = require('./widgets/SkyWidget').default;
    const now = new Date();
    const ev = events(loc.lat, loc.lon, now);
    const [label, nextLabel] = L[lang] || L.en;
    const entries = [];
    for (let h = 0; h < 24; h++) {
      const at = new Date(now.getTime() + h * 3600e3);
      if (h > 0) at.setMinutes(0, 0, 0);
      // その時刻に続いている、またはこれから12時間以内に始まる中で、いちばん見込みの高いもの
      const cands = items.filter((i) => i.p != null && (i.end ? i.end.getTime() > at.getTime() : true) && (i.start ? i.start.getTime() < at.getTime() + 12 * 3600e3 : true));
      const it = cands.sort((a, b) => (b.p ?? 0) - (a.p ?? 0))[0];
      const up = ev.filter((e) => e.d.getTime() > at.getTime() - 6 * 3600e3);
      entries.push({
        date: at,
        props: {
          name: it ? (it.key === 'meteor' && it.extra?.shower ? showerName(it.extra.shower) : t.names[it.key]) : 'SkyLabo',
          pct: it ? t.pct(it.p!) : '—',
          when: it ? (it.start && it.end ? rng(fmtTime(it.start), fmtTime(it.end)) : fmtTime(it.peak || it.start)) : '',
          color: it ? TINT_OF(it.key) : '#FFD27A',
          place: loc.name || '',
          next: up[0]?.s || '', next2: up[1]?.s || '',
          label, nextLabel,
          moon: moonIcon(at),
        },
      });
    }
    W.updateTimeline(entries);
  } catch {}
}
