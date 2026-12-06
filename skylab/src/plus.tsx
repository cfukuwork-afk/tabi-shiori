// SkyLabo Plus（サブスク）。7日間無料のあと、月額か年額
// Expo Go などストアの部品が無いところでは「全部使える」で動く
import { useEffect, useRef, useState } from 'react';
import { AppState, Linking, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { requireOptionalNativeModule } from 'expo';
import { lang, Lang } from './i18n';

// App Store Connect で同じIDのサブスクを作る（グループ：SkyLabo Plus。どちらも7日間の無料お試し付き）
export const SKU_MONTHLY = 'com.fukuda.skylab.plus.monthly';
export const SKU_YEARLY = 'com.fukuda.skylab.plus.yearly';
const SKUS = [SKU_MONTHLY, SKU_YEARLY];
const TERMS_URL = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';
const PRIVACY_URL = 'https://tripfold.net/skylab/privacy';

const IAP_AVAILABLE = Platform.OS !== 'web' && !!requireOptionalNativeModule('ExpoIap');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const iap: any = IAP_AVAILABLE ? require('expo-iap') : null;
const K_PLUS = 'plus.v1';
const K_SEEN = 'plus.seen.v1';

type W = {
  title: string; sub: string; ben: string[]; trial: string; yearly: string; monthly: string; best: string;
  perYear: (p: string) => string; perMonth: (p: string) => string; restore: string; manage: string; active: string;
  notReady: string; legal: string; terms: string; privacy: string; later: string; error: string; locked: string; badge: string;
};
const JA: W = {
  title: 'SkyLabo Plus', sub: '流星群もオーロラも、見える夜を逃さない',
  ben: ['流星群の夜、1時間ごとに見える数の予報（雲・月込み）', 'すべての時間ごとの予報グラフ', '流星群・オーロラが見えそうな夜に通知'],
  trial: '最初の7日間は無料。期間中にやめれば料金はかかりません', yearly: '年額', monthly: '月額', best: 'おすすめ',
  perYear: (p) => `${p}／年`, perMonth: (p) => `${p}／月`, restore: '購入を復元', manage: 'サブスクを管理', active: 'Plus を使っています',
  notReady: 'ストアの準備ができていません。少したってからもう一度開いてください', terms: '利用規約', privacy: 'プライバシー', later: 'あとで',
  legal: '無料期間が終わると、選んだプランの料金が Apple ID に請求され、期間が終わる24時間前までに解約しない限り自動で更新されます。解約は設定アプリの Apple ID → サブスクリプションからいつでもできます。',
  error: '購入できませんでした。もう一度お試しください', locked: 'Plus で見られます', badge: 'Plus',
};
const EN: W = {
  title: 'SkyLabo Plus', sub: 'Never miss a meteor shower or aurora night',
  ben: ['Hour-by-hour meteor counts on shower nights (cloud and moon included)', 'All hourly forecast charts', 'Alerts when meteors or aurora are likely tonight'],
  trial: 'Free for the first 7 days. Cancel during the trial and you pay nothing', yearly: 'Yearly', monthly: 'Monthly', best: 'Best value',
  perYear: (p) => `${p} / year`, perMonth: (p) => `${p} / month`, restore: 'Restore purchases', manage: 'Manage subscription', active: 'You have Plus',
  notReady: 'The store isn’t ready yet. Please try again in a moment', terms: 'Terms', privacy: 'Privacy', later: 'Not now',
  legal: 'After the free trial, the plan you choose is charged to your Apple ID and renews automatically unless cancelled at least 24 hours before the period ends. Cancel any time in Settings → Apple ID → Subscriptions.',
  error: 'The purchase didn’t go through. Please try again', locked: 'Available with Plus', badge: 'Plus',
};
const KO: W = { ...EN, sub: '유성우도 오로라도, 보이는 밤을 놓치지 마세요', ben: ['유성우 밤, 1시간마다 보이는 수 예보 (구름·달 포함)', '모든 시간별 예보 그래프', '유성우·오로라가 보일 것 같은 밤에 알림'], trial: '처음 7일은 무료. 기간 중 해지하면 요금이 들지 않아요', yearly: '연간', monthly: '월간', best: '추천', perYear: (p) => `${p} / 년`, perMonth: (p) => `${p} / 월`, restore: '구매 복원', manage: '구독 관리', active: 'Plus 사용 중', notReady: '스토어가 아직 준비되지 않았어요. 잠시 후 다시 열어 주세요', terms: '이용약관', privacy: '개인정보', later: '나중에', legal: '무료 기간이 끝나면 선택한 플랜 요금이 Apple ID로 청구되며, 기간 종료 24시간 전까지 해지하지 않으면 자동 갱신됩니다. 설정 → Apple ID → 구독에서 언제든 해지할 수 있어요.', error: '구매하지 못했어요. 다시 시도해 주세요', locked: 'Plus에서 볼 수 있어요' };
const ZH: W = { ...EN, sub: '流星雨和极光，不错过能看到的夜晚', ben: ['流星雨之夜每小时可见数量预报（含云和月光）', '全部逐小时预报图表', '可能看到流星或极光的夜晚提醒'], trial: '前7天免费。试用期内取消不收费', yearly: '按年', monthly: '按月', best: '推荐', perYear: (p) => `${p}／年`, perMonth: (p) => `${p}／月`, restore: '恢复购买', manage: '管理订阅', active: '正在使用 Plus', notReady: '商店尚未就绪，请稍后再试', terms: '使用条款', privacy: '隐私', later: '以后再说', legal: '免费期结束后，所选方案的费用将从 Apple ID 扣款，除非在期满前24小时取消，否则自动续订。可随时在“设置 → Apple ID → 订阅”中取消。', error: '购买未完成，请重试', locked: 'Plus 可查看' };
const ZHT: W = { ...ZH, sub: '流星雨和極光，不錯過能看到的夜晚', ben: ['流星雨之夜每小時可見數量預報（含雲與月光）', '全部逐小時預報圖表', '可能看到流星或極光的夜晚提醒'], trial: '前7天免費。試用期內取消不收費', yearly: '按年', monthly: '按月', best: '推薦', restore: '恢復購買', manage: '管理訂閱', active: '正在使用 Plus', notReady: '商店尚未就緒，請稍後再試', terms: '使用條款', privacy: '隱私', later: '以後再說', legal: '免費期結束後，所選方案的費用將從 Apple ID 扣款，除非在期滿前24小時取消，否則自動續訂。可隨時在「設定 → Apple ID → 訂閱」中取消。', error: '購買未完成，請重試', locked: 'Plus 可查看' };
const ES: W = { ...EN, sub: 'No te pierdas ninguna noche de meteoros o auroras', ben: ['Meteoros por hora en noches de lluvia de estrellas (con nubes y Luna)', 'Todos los gráficos por horas', 'Avisos cuando es probable ver meteoros o auroras'], trial: 'Gratis los primeros 7 días. Si cancelas durante la prueba, no pagas nada', yearly: 'Anual', monthly: 'Mensual', best: 'Mejor precio', perYear: (p) => `${p} / año`, perMonth: (p) => `${p} / mes`, restore: 'Restaurar compras', manage: 'Gestionar suscripción', active: 'Tienes Plus', notReady: 'La tienda aún no está lista. Inténtalo de nuevo en un momento', terms: 'Términos', privacy: 'Privacidad', later: 'Ahora no', legal: 'Tras la prueba gratuita, el plan elegido se cobra a tu Apple ID y se renueva automáticamente salvo que lo canceles al menos 24 horas antes del fin del periodo. Cancela cuando quieras en Ajustes → Apple ID → Suscripciones.', error: 'No se pudo completar la compra. Inténtalo de nuevo', locked: 'Disponible con Plus' };
const FR: W = { ...EN, sub: 'Ne manquez plus aucune nuit d’étoiles filantes ou d’aurores', ben: ['Météores par heure les nuits d’essaim (nuages et Lune compris)', 'Tous les graphiques heure par heure', 'Alertes quand météores ou aurores sont probables'], trial: 'Gratuit les 7 premiers jours. Annulez pendant l’essai et vous ne payez rien', yearly: 'Annuel', monthly: 'Mensuel', best: 'Meilleur prix', perYear: (p) => `${p} / an`, perMonth: (p) => `${p} / mois`, restore: 'Restaurer les achats', manage: 'Gérer l’abonnement', active: 'Vous avez Plus', notReady: 'La boutique n’est pas encore prête. Réessayez dans un instant', terms: 'Conditions', privacy: 'Confidentialité', later: 'Plus tard', legal: 'Après l’essai gratuit, l’offre choisie est facturée sur votre identifiant Apple et se renouvelle automatiquement sauf annulation au moins 24 heures avant la fin de la période. Annulez à tout moment dans Réglages → identifiant Apple → Abonnements.', error: 'L’achat n’a pas abouti. Veuillez réessayer', locked: 'Disponible avec Plus' };
const DE: W = { ...EN, sub: 'Keine Sternschnuppen- oder Polarlichtnacht mehr verpassen', ben: ['Meteore pro Stunde in Meteorstrom-Nächten (mit Wolken und Mond)', 'Alle stündlichen Vorhersagegrafiken', 'Hinweise, wenn Meteore oder Polarlichter wahrscheinlich sind'], trial: 'Die ersten 7 Tage gratis. Kündigst du in der Testphase, zahlst du nichts', yearly: 'Jährlich', monthly: 'Monatlich', best: 'Bester Preis', perYear: (p) => `${p} / Jahr`, perMonth: (p) => `${p} / Monat`, restore: 'Käufe wiederherstellen', manage: 'Abo verwalten', active: 'Du hast Plus', notReady: 'Der Store ist noch nicht bereit. Bitte gleich erneut versuchen', terms: 'Bedingungen', privacy: 'Datenschutz', later: 'Später', legal: 'Nach der Testphase wird der gewählte Tarif über deine Apple-ID abgerechnet und verlängert sich automatisch, sofern du nicht mindestens 24 Stunden vor Ablauf kündigst. Kündigen jederzeit unter Einstellungen → Apple-ID → Abonnements.', error: 'Der Kauf hat nicht geklappt. Bitte erneut versuchen', locked: 'Mit Plus verfügbar' };
const IT: W = { ...EN, sub: 'Non perdere nessuna notte di stelle cadenti o aurore', ben: ['Meteore all’ora nelle notti degli sciami (nuvole e Luna incluse)', 'Tutti i grafici ora per ora', 'Avvisi quando meteore o aurore sono probabili'], trial: 'Gratis i primi 7 giorni. Se annulli durante la prova non paghi nulla', yearly: 'Annuale', monthly: 'Mensile', best: 'Più conveniente', perYear: (p) => `${p} / anno`, perMonth: (p) => `${p} / mese`, restore: 'Ripristina acquisti', manage: 'Gestisci abbonamento', active: 'Hai Plus', notReady: 'Lo store non è ancora pronto. Riprova tra poco', terms: 'Termini', privacy: 'Privacy', later: 'Non ora', legal: 'Dopo la prova gratuita, il piano scelto viene addebitato sul tuo ID Apple e si rinnova automaticamente salvo disdetta almeno 24 ore prima della fine del periodo. Annulla quando vuoi in Impostazioni → ID Apple → Abbonamenti.', error: 'L’acquisto non è andato a buon fine. Riprova', locked: 'Disponibile con Plus' };
const PT: W = { ...EN, sub: 'Não perca nenhuma noite de meteoros ou auroras', ben: ['Meteoros por hora nas noites de chuva de meteoros (com nuvens e Lua)', 'Todos os gráficos hora a hora', 'Alertas quando meteoros ou auroras forem prováveis'], trial: 'Grátis nos primeiros 7 dias. Cancele durante o teste e não paga nada', yearly: 'Anual', monthly: 'Mensal', best: 'Melhor preço', perYear: (p) => `${p} / ano`, perMonth: (p) => `${p} / mês`, restore: 'Restaurar compras', manage: 'Gerir assinatura', active: 'Você tem o Plus', notReady: 'A loja ainda não está pronta. Tente novamente daqui a pouco', terms: 'Termos', privacy: 'Privacidade', later: 'Agora não', legal: 'Após o teste gratuito, o plano escolhido é cobrado no seu ID Apple e renova automaticamente, a menos que seja cancelado até 24 horas antes do fim do período. Cancele quando quiser em Ajustes → ID Apple → Assinaturas.', error: 'A compra não foi concluída. Tente novamente', locked: 'Disponível com o Plus' };
const WORDS: Record<Lang, W> = { ja: JA, en: EN, ko: KO, 'zh-Hans': ZH, 'zh-Hant': ZHT, es: ES, fr: FR, de: DE, it: IT, pt: PT };
export const pw = () => WORDS[lang] || EN;

export type Plan = { id: string; price: string };

/** Plus かどうか・商品・購入・復元 */
export function usePlus() {
  const [plus, setPlus] = useState<boolean>(!IAP_AVAILABLE);
  // 前回の状態を読み終えたか（広告を Plus の人に一瞬でも出さないため）
  const [known, setKnown] = useState(!IAP_AVAILABLE);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const ready = useRef(false);
  const check = async () => {
    if (!iap) return;
    try {
      const on = await iap.hasActiveSubscriptions(SKUS);
      setPlus(!!on);
      AsyncStorage.setItem(K_PLUS, on ? '1' : '0').catch(() => {});
    } catch {}
  };
  useEffect(() => {
    if (!iap) return;
    let subs: { remove: () => void }[] = [];
    (async () => {
      if ((await AsyncStorage.getItem(K_PLUS).catch(() => null)) === '1') setPlus(true);
      setKnown(true);
      try {
        await iap.initConnection();
        ready.current = true;
        subs = [
          iap.purchaseUpdatedListener(async (p: any) => {
            try { await iap.finishTransaction({ purchase: p, isConsumable: false }); } catch {}
            setBusy(false);
            await check();
          }),
          iap.purchaseErrorListener((e: any) => {
            setBusy(false);
            if (!iap.isUserCancelledError?.(e)) setError(pw().error);
          }),
        ];
        const products = await iap.fetchProducts({ skus: SKUS, type: 'subs' });
        setPlans((products ?? []).map((p: any) => ({ id: p.id, price: p.displayPrice })));
        await check();
      } catch {}
    })();
    const app = AppState.addEventListener('change', (st) => { if (st === 'active') check(); });
    return () => { subs.forEach((s) => s.remove()); app.remove(); iap.endConnection?.().catch?.(() => {}); };
  }, []);
  const buy = async (sku: string) => {
    if (!iap) return;
    setError(''); setBusy(true);
    try { await iap.requestPurchase({ request: { apple: { sku }, google: { skus: [sku] } }, type: 'subs' }); } catch { setBusy(false); setError(pw().error); }
  };
  const restore = async () => {
    if (!iap) return;
    setError(''); setBusy(true);
    try { await iap.restorePurchases?.(); } catch {}
    await check(); setBusy(false);
  };
  const manage = () => {
    if (iap?.deepLinkToSubscriptions) iap.deepLinkToSubscriptions({}).catch(() => Linking.openURL('https://apps.apple.com/account/subscriptions'));
    else Linking.openURL('https://apps.apple.com/account/subscriptions');
  };
  return { plus, known, plans, busy, error, buy, restore, manage, storeAvailable: IAP_AVAILABLE };
}

/** 初めて予報が出たときに一度だけ案内する（すでに Plus の人には出さない） */
export async function firstTimeShown(): Promise<boolean> {
  const seen = await AsyncStorage.getItem(K_SEEN).catch(() => '1');
  if (seen) return true;
  AsyncStorage.setItem(K_SEEN, '1').catch(() => {});
  return false;
}

const C = { bg: '#0C1230', card: 'rgba(255,255,255,0.07)', text: '#F2F3FF', sub: '#A9B0D6', accent: '#8FB7FF', gold: '#F6C76B', ink: '#0C1230' };

export function Paywall({ visible, onClose, prem }: { visible: boolean; onClose: () => void; prem: ReturnType<typeof usePlus> }) {
  const w = pw();
  const price = (id: string) => prem.plans.find((x) => x.id === id)?.price;
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: C.bg }}>
        <ScrollView contentContainerStyle={{ padding: 22, paddingBottom: 40 }}>
          <Text style={s.stars}>✦  ☄︎  ✦</Text>
          <Text style={s.title}>{w.title}</Text>
          <Text style={s.sub}>{w.sub}</Text>
          <View style={s.card}>
            {w.ben.map((b) => <Text key={b} style={s.ben}>✓  {b}</Text>)}
          </View>
          {prem.plus ? (
            <>
              <Text style={[s.title, { fontSize: 18, color: C.gold }]}>{w.active}</Text>
              {prem.storeAvailable && <Pressable style={[s.plan, { backgroundColor: C.card }]} onPress={prem.manage}><Text style={s.planName}>{w.manage}</Text></Pressable>}
            </>
          ) : prem.plans.length === 0 ? (
            <>
              <Text style={s.note}>{w.notReady}</Text>
              <Pressable onPress={prem.restore} disabled={prem.busy}><Text style={s.link}>{prem.busy ? '…' : w.restore}</Text></Pressable>
            </>
          ) : (
            <>
              <Text style={[s.note, { color: C.gold, fontWeight: '700' }]}>{w.trial}</Text>
              <Pressable style={[s.plan, { backgroundColor: C.gold, marginTop: 22 }]} disabled={prem.busy} onPress={() => prem.buy(SKU_YEARLY)}>
                <Text style={s.badge}>{w.best}</Text>
                <Text style={[s.planName, { color: C.ink }]}>{w.yearly}</Text>
                <Text style={[s.planPrice, { color: C.ink }]}>{price(SKU_YEARLY) ? w.perYear(price(SKU_YEARLY)!) : '…'}</Text>
              </Pressable>
              <Pressable style={[s.plan, { backgroundColor: C.card }]} disabled={prem.busy} onPress={() => prem.buy(SKU_MONTHLY)}>
                <Text style={s.planName}>{w.monthly}</Text>
                <Text style={s.planPrice}>{price(SKU_MONTHLY) ? w.perMonth(price(SKU_MONTHLY)!) : '…'}</Text>
              </Pressable>
              {!!prem.error && <Text style={[s.note, { color: '#FF8A8A' }]}>{prem.error}</Text>}
              <Pressable onPress={prem.restore} disabled={prem.busy}><Text style={s.link}>{prem.busy ? '…' : w.restore}</Text></Pressable>
            </>
          )}
          <Text style={s.legal}>{w.legal}</Text>
          <View style={s.links}>
            <Pressable onPress={() => Linking.openURL(TERMS_URL)}><Text style={s.link}>{w.terms}</Text></Pressable>
            <Pressable onPress={() => Linking.openURL(PRIVACY_URL)}><Text style={s.link}>{w.privacy}</Text></Pressable>
          </View>
          <Pressable onPress={onClose}><Text style={[s.link, { color: C.sub, marginTop: 14 }]}>{w.later}</Text></Pressable>
        </ScrollView>
      </View>
    </Modal>
  );
}

/** Plus の機能の入口：Plus でなければ鍵と案内 */
export function LockedCard({ onOpen, title }: { onOpen: () => void; title: string }) {
  const w = pw();
  return (
    <Pressable onPress={onOpen} style={s.locked}>
      <Text style={[s.ben, { textAlign: 'center' }]}>🔒  {title}</Text>
      <Text style={[s.note, { marginTop: 6 }]}>{w.locked}</Text>
      <View style={[s.plan, { backgroundColor: C.gold, alignSelf: 'stretch', marginTop: 10 }]}><Text style={[s.planName, { color: C.ink }]}>{w.title}</Text></View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  stars: { color: C.gold, fontSize: 22, textAlign: 'center', marginTop: 18, letterSpacing: 6 },
  title: { color: C.text, fontSize: 28, fontWeight: '800', textAlign: 'center', marginTop: 8 },
  sub: { color: C.sub, fontSize: 15, textAlign: 'center', marginTop: 8, lineHeight: 21 },
  card: { backgroundColor: C.card, borderRadius: 18, padding: 16, marginTop: 18, gap: 10 },
  ben: { color: C.text, fontSize: 15, fontWeight: '600', lineHeight: 21 },
  plan: { borderRadius: 18, paddingVertical: 14, paddingHorizontal: 18, marginTop: 12, alignItems: 'center' },
  badge: { position: 'absolute', top: -10, right: 14, backgroundColor: C.text, color: C.ink, fontWeight: '800', fontSize: 11, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, overflow: 'hidden' },
  planName: { color: C.text, fontSize: 17, fontWeight: '800' },
  planPrice: { color: C.text, fontSize: 14, marginTop: 2 },
  note: { color: C.sub, fontSize: 13, textAlign: 'center', marginTop: 14, lineHeight: 19 },
  legal: { color: C.sub, fontSize: 11, lineHeight: 16, marginTop: 18 },
  links: { flexDirection: 'row', justifyContent: 'center', gap: 24, marginTop: 6 },
  link: { color: C.accent, fontWeight: '700', textAlign: 'center', marginTop: 12, fontSize: 14 },
  locked: { backgroundColor: C.card, borderRadius: 18, padding: 16, marginTop: 12 },
});
