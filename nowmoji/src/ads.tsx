// 画面の下のバナー広告（Plus の人には出さない）
// 広告の部品が入っていないアプリ（Expo Go・Web・古いビルド）では何も出さない
import React, { useEffect, useState } from 'react';
import { Platform, StyleProp, TurboModuleRegistry, View, ViewStyle } from 'react-native';

let ads: any = null;
try {
  if (TurboModuleRegistry.get('RNGoogleMobileAdsModule')) {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    ads = require('react-native-google-mobile-ads');
  }
} catch {}

// 追跡の許可（ATT）。部品が入っていない古いビルドでは呼ぶと失敗するので、そのときは個人に合わせない広告のまま
let att: any = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  att = require('expo-tracking-transparency');
} catch {}

const UNIT_IOS = 'ca-app-pub-7354297559288194/7705410132';

let started: Promise<void> | null = null;
/** 追跡を許可された人だけ、個人に合わせた広告にする（それ以外は今までどおり個人に合わせない） */
let personalized = false;
const listeners = new Set<() => void>();

async function askTracking() {
  if (Platform.OS !== 'ios' || !att) return;
  try {
    let r = await att.getTrackingPermissionsAsync();
    if (r.status === 'undetermined' && r.canAskAgain) {
      // EU・英国などでは、同意の画面で「端末への保存・アクセス（目的1）」に同意した人にだけ尋ねる
      let ask = true;
      try {
        if (await ads.AdsConsent.getGdprApplies()) ask = (await ads.AdsConsent.getPurposeConsents()).startsWith('1');
      } catch {}
      if (ask) r = await att.requestTrackingPermissionsAsync();
    }
    personalized = r.status === 'granted';
  } catch {
    personalized = false;
  }
}

/** 同意の確認（イギリス・EU など）→ 追跡の許可 → 初期化。1回だけ（Plus の人には呼ばれない） */
export function startAds() {
  if (!ads || started) return;
  started = (async () => {
    try {
      await ads.AdsConsent.gatherConsent().catch(() => {});
      await askTracking();
      await ads.default().initialize();
    } catch {}
    listeners.forEach((f) => f());
  })();
}

/** hide が true のあいだは出さない（Plus の人・状態がまだわからないとき） */
export function AdBanner({ hide, style }: { hide: boolean; style?: StyleProp<ViewStyle> }) {
  const [ok, setOk] = useState(true);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (hide) return;
    startAds();
    const f = () => setReady(true);
    listeners.add(f);
    started?.then(f);
    return () => {
      listeners.delete(f);
    };
  }, [hide]);
  // 同意と追跡の確認が終わってから広告を取りに行く
  if (hide || !ads || !ok || !ready) return null;
  const Banner = ads.BannerAd;
  return (
    <View style={[{ alignItems: 'center', marginTop: 18, borderRadius: 14, overflow: 'hidden' }, style]}>
      <Banner
        unitId={__DEV__ ? ads.TestIds.ADAPTIVE_BANNER : UNIT_IOS}
        size={ads.BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        requestOptions={{ requestNonPersonalizedAdsOnly: !personalized }}
        onAdFailedToLoad={() => setOk(false)}
      />
    </View>
  );
}
