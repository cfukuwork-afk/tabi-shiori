#!/bin/bash
# Nowmoji をシミュレーターで動かして確かめる（GitHub の Mac で実行）
set -u
cd "$(dirname "$0")"
mkdir -p out
SRV=http://127.0.0.1:3999
BID=com.fukuda.nowmoji
GRP=group.com.fukuda.nowmoji
R=out/report.txt
: > $R
note() { echo "$*" | tee -a $R; }
j() { node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{const o=JSON.parse(s);console.log($1)})"; }
call() { curl -s -X "$1" "$SRV$2" -H 'Content-Type: application/json' ${3:+-H "Authorization: Bearer $3"} ${4:+-d "$4"}; }
M() { echo "### maestro $*" >> out/maestro.log; maestro test --format junit --output out/junit_$(date +%s).xml "$@" 2>&1 | grep -v '^\s*$' | tail -30 >> out/maestro.log; }

# 相手（B）をサーバーに作り、グループを作る
B=$(call POST /v1/register "" '{"name":"Ben","lang":"en"}')
BT=$(echo "$B" | j 'o.uid+"."+o.token'); BU=$(echo "$B" | j 'o.uid')
G=$(call POST /v1/groups "$BT" '{"name":"Test"}')
GID=$(echo "$G" | j 'o.group.id'); CODE=$(echo "$G" | j 'o.group.code')
note "B=$BU group=$GID code=$CODE"

# 1) 起動して名前を入れる
M 01_start.yaml
# 2) 招待リンクで参加
M -e JOIN_URL="nowmoji://join/$CODE" 02_join.yaml
AU=$(call GET /v1/sync "$BT" | j 'o.groups[0].members.map(m=>m.id).find(x=>x!=="'$BU'")||""')
if [ -z "$AU" ]; then
  note "join failed once, retrying"
  xcrun simctl io booted screenshot out/02_join_fail.png
  M -e JOIN_URL="nowmoji://join/$CODE" 02_join.yaml
  AU=$(call GET /v1/sync "$BT" | j 'o.groups[0].members.map(m=>m.id).find(x=>x!=="'$BU'")||""')
fi
note "app user (A) = ${AU:-NOT JOINED}"

# 3) B が顔文字を送る → アプリに出るか
call POST /v1/groups/$GID/posts "$BT" '{"kind":"kao","mood":"happy","word":"hello"}' >/dev/null
sleep 6; M -e NAME=05_got_kao 05_look.yaml; xcrun simctl io booted screenshot out/s05_got_kao.png

# 4) アプリで落書きを描いて送る → サーバーに届いた画像を調べる
M 03_doodle.yaml
xcrun simctl io booted screenshot out/s03_after_send.png
sleep 2
IMG=$(call GET /v1/sync "$BT" | j '(o.groups[0].latest["'$AU'"]||{}).img||""')
KIND=$(call GET /v1/sync "$BT" | j '(o.groups[0].latest["'$AU'"]||{}).kind||""')
note "A's latest after doodle: kind=$KIND img=$IMG"
if [ -n "$IMG" ]; then curl -s "$SRV$IMG" -o out/a_doodle.png; note "doodle png: $(node png.js check out/a_doodle.png)  (want 720x626, alpha 0 at corner)"; fi

# 5) びっしり描いた落書き
M 04_heavy.yaml
sleep 2
IMG2=$(call GET /v1/sync "$BT" | j '(o.groups[0].latest["'$AU'"]||{}).img||""')
note "A's latest after heavy doodle: img=$IMG2 (changed: $([ "$IMG2" != "$IMG" ] && echo yes || echo NO))"
if [ -n "$IMG2" ]; then curl -s "$SRV$IMG2" -o out/a_heavy.png; note "heavy png: $(node png.js check out/a_heavy.png)"; fi

# 6) B が落書きを送る → アプリとウィジェット用のフォルダに画像が入るか
node png.js make out/b1.png
B64=$(base64 < out/b1.png | tr -d '\n')
call POST /v1/groups/$GID/posts "$BT" "{\"kind\":\"doodle\",\"image\":\"$B64\"}" > out/b_post1.json
BIMG1=$(cat out/b_post1.json | j 'o.post.img')
sleep 8; M -e NAME=06_got_doodle 05_look.yaml; xcrun simctl io booted screenshot out/s06_got_doodle.png
GC=$(xcrun simctl get_app_container booted $BID $GRP 2>/dev/null)
note "group container: ${GC:-NONE}"
if [ -n "$GC" ]; then
  find "$GC" -name 'r_*' -exec ls -la {} \; > out/group_files_1.txt
  note "widget images after app refresh: $(grep -c r_ out/group_files_1.txt) files; B doodle $BIMG1 present: $(grep -c "$(basename "$BIMG1")" out/group_files_1.txt)"
  find "$GC" -name '*.plist' -exec plutil -p {} \; > out/group_prefs_1.txt 2>&1
fi

# 7) アプリを閉じた状態で通知（落書き）を受け取る → 通知の拡張機能がウィジェット用の画像を取るか
xcrun simctl terminate booted $BID
node png.js make out/b2.png 720 626
B64=$(base64 < out/b2.png | tr -d '\n')
call POST /v1/groups/$GID/posts "$BT" "{\"kind\":\"doodle\",\"image\":\"$B64\"}" > out/b_post2.json
BIMG2=$(cat out/b_post2.json | j 'o.post.img')
cat > out/push.json <<J
{"Simulator Target Bundle":"$BID","aps":{"alert":{"title":"Ben","body":"sent a doodle"},"sound":"default","mutable-content":1},
 "body":{"t":"post","g":"$GID","from":"$BU","w":{"g":"$GID","u":"$BU","k":"","w":"","at":$(date +%s)000,"img":"/img/$BIMG2"}}}
J
xcrun simctl push booted $BID out/push.json >> $R 2>&1
sleep 15
xcrun simctl io booted screenshot out/07_push_banner.png
if [ -n "$GC" ]; then
  find "$GC" -name 'r_*' -exec ls -la {} \; > out/group_files_2.txt
  note "after push (app closed): B doodle2 $BIMG2 downloaded by notification extension: $(grep -c "$(basename "$BIMG2")" out/group_files_2.txt)"
  find "$GC" -name '*.plist' -exec plutil -p {} \; > out/group_prefs_2.txt 2>&1
  note "widget data mentions doodle2: $(grep -c "$(basename "$BIMG2")" out/group_prefs_2.txt)"
fi
# 8) 壊れた画像（途中で切れた）を置いておき、取り直すか
if [ -n "$GC" ]; then
  F=$(find "$GC" -name "r_$(basename "$BIMG2")" | head -1); [ -z "$F" ] && F=$(find "$GC" -name "r_$(basename "$BIMG1")" | head -1)
  if [ -n "$F" ]; then head -c 50 "$F" > "$F.tmp" && mv "$F.tmp" "$F"; note "broke $F ($(wc -c < "$F") bytes)"; fi
  M -e NAME=08_after_broken 05_look.yaml; sleep 5
  [ -n "$F" ] && note "after reopening, file size: $(wc -c < "$F" 2>/dev/null || echo gone) (should be >100 and valid): $(node png.js check "$F" 2>/dev/null)"
fi
xcrun simctl spawn booted log show --last 10m --predicate 'process CONTAINS "Nowmoji"' --style compact 2>/dev/null | grep -i -E "error|fault|crash" | head -40 > out/device_errors.txt
note "device error lines: $(wc -l < out/device_errors.txt)"
