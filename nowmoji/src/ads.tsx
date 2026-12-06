// 画面の下のバナー広告（Plus の人には出さない）
// 広告の部品が入っていないアプリ（Expo Go・Web・古いビルド）では何も出さない
import React, { useEffect, useState } from 'react';
import { StyleProp, TurboModuleRegistry, View, ViewStyle } from 'react-native';

let ads: any = null;
try {
  if (TurboModuleRegistry.get('RNGoogleMobileAdsModule')) {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    ads = require('react-native-google-mobile-ads');
  }
} catch {}

const UNIT_IOS = 'ca-app-pub-7354297559288194/7705410132';

let started: Promise<void> | null = null;
/** 同意の確認（イギリス・EU など）→ 初期化。1回だけ */
export function startAds() {
  if (!ads || started) return;
  started = (async () => {
    try {
      await ads.AdsConsent.gatherConsent().catch(() => {});
      await ads.default().initialize();
    } catch {}
  })();
}

/** hide が true のあいだは出さない（Plus の人・状態がまだわからないとき） */
export function AdBanner({ hide, style }: { hide: boolean; style?: StyleProp<ViewStyle> }) {
  const [ok, setOk] = useState(true);
  useEffect(() => {
    if (!hide) startAds();
  }, [hide]);
  if (hide || !ads || !ok) return null;
  const Banner = ads.BannerAd;
  return (
    <View style={[{ alignItems: 'center', marginTop: 18, borderRadius: 14, overflow: 'hidden' }, style]}>
      <Banner
        unitId={__DEV__ ? ads.TestIds.ADAPTIVE_BANNER : UNIT_IOS}
        size={ads.BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        requestOptions={{ requestNonPersonalizedAdsOnly: true }}
        onAdFailedToLoad={() => setOk(false)}
      />
    </View>
  );
}
