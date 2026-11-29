#!/bin/bash
# リリース前の点検（ビルドの前に毎回）：
#  1) この Mac で一番新しい正式版の Xcode を使う（iOS SDK が古いと Apple から警告・受付停止になる）
#  2) パッケージが Expo SDK に合っているか、必須の相方パッケージがあるか。合っていなければビルドを止める
set -uo pipefail
X=$(ls -d /Applications/Xcode_*.app 2>/dev/null | grep -vi beta | sort -V | tail -1)
[ -n "$X" ] && sudo xcode-select -s "$X"
xcodebuild -version
SDK=$(xcrun --sdk iphoneos --show-sdk-version 2>/dev/null || echo 0)
MAJ=${SDK%%.*}
echo "iOS SDK: $SDK"
if [ "${MAJ:-0}" -lt 27 ]; then
  if [ "$(date -u +%Y%m%d)" -ge 20270401 ]; then
    echo "::error::iOS $SDK SDK では、2027年4月以降 App Store Connect に送れません。iOS 27 SDK（Xcode 27）が入った Mac（runs-on）に変えてください"
    exit 1
  fi
  echo "::warning::iOS $SDK SDK でビルドします。2027年4月からは iOS 27 SDK（Xcode 27）が必要です。GitHub の Mac に Xcode 27 が入りしだい、自動でそちらを使います"
fi
FAIL=0
if grep -q '"@expo/vector-icons"' package.json && ! grep -q '"expo-font"' package.json; then
  echo "::error::expo-font が入っていません（@expo/vector-icons に必要。無いとアプリが落ちることがある）。app-health を流して直してください"
  FAIL=1
fi
if grep -q 'expo-splash-screen' app.json && ! grep -q '"expo-splash-screen"' package.json; then
  echo "::error::expo-splash-screen が入っていません。app-health を流して直してください"
  FAIL=1
fi
if ! npx expo install --check; then
  echo "::error::Expo SDK に合わないパッケージがあります。app-health を流して直してからビルドしてください"
  FAIL=1
fi
exit $FAIL
