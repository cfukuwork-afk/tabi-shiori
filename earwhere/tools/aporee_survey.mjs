// radio aporee（archive.org のコレクション radio-aporee-maps）の録音を全件数える
// ライセンスごとの件数と、商用で使えるもの（CC0・パブリックドメイン・CC BY・CC BY-SA）の中身の見本を出す
import fs from 'node:fs';
const UA = { 'User-Agent': 'EarwhereSurvey/1.0 (https://tripfold.net)' };
const short = (u) => {
  if (!u) return 'none';
  const m = String(u).match(/licenses\/([a-z-]+)|publicdomain\/(zero|mark)/);
  return m ? (m[1] || 'pd-' + m[2]) : 'other';
};
const OK = new Set(['by', 'by-sa', 'pd-zero', 'pd-mark']);
const items = [];
let cursor = null;
for (let i = 0; i < 200; i++) {
  const url = 'https://archive.org/services/search/v1/scrape?fields=identifier,licenseurl,title,coverage,subject,date&q=collection%3Aradio-aporee-maps&count=10000' + (cursor ? '&cursor=' + encodeURIComponent(cursor) : '');
  const r = await fetch(url, { headers: UA });
  const j = await r.json();
  for (const d of j.items || []) items.push(d);
  console.log('got', items.length);
  cursor = j.cursor;
  if (!cursor) break;
}
const cnt = {};
for (const d of items) { const k = short(d.licenseurl); cnt[k] = (cnt[k] || 0) + 1; }
const ok = items.filter((d) => OK.has(short(d.licenseurl)));
// 見本：商用OKのものから 40件のメタデータ（位置情報の入り方を見る）
const sample = [];
for (const d of ok.slice(0, 40)) {
  try {
    const m = await (await fetch('https://archive.org/metadata/' + d.identifier + '/metadata', { headers: UA })).json();
    sample.push({ id: d.identifier, title: m.result?.title, coverage: m.result?.coverage, description: String(m.result?.description || '').slice(0, 300), license: short(d.licenseurl), date: m.result?.date, keys: Object.keys(m.result || {}) });
  } catch {}
}
// 商用OKのタイトルに出てくる国・都市名の目安（タイトルは「場所, 説明」の形が多い）
const words = {};
for (const d of ok) {
  const t = String(Array.isArray(d.title) ? d.title[0] : d.title || '');
  const head = t.split(/[,:\-–]/)[0].trim().toLowerCase();
  if (head) words[head] = (words[head] || 0) + 1;
}
const top = Object.entries(words).sort((a, b) => b[1] - a[1]).slice(0, 80);
const out = { total: items.length, byLicense: cnt, commercialOk: ok.length, topTitleHeads: top, sample };
fs.mkdirSync('out', { recursive: true });
fs.writeFileSync('out/aporee_survey.json', JSON.stringify(out, null, 1));
fs.writeFileSync('out/aporee_ok_ids.json', JSON.stringify(ok.map((d) => [d.identifier, short(d.licenseurl), d.title, d.coverage || null])));
console.log(JSON.stringify({ total: out.total, byLicense: cnt, commercialOk: ok.length }));
