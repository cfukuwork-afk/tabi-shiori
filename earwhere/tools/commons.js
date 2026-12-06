// Wikimedia Commons から「位置情報つき・商用利用できる」街や自然の音を集める（GitHub Actions で動かす）
const fs = require('fs');
const API = 'https://commons.wikimedia.org/w/api.php';
const UA = 'EarwhereSoundCollector/0.1 (https://github.com/cfukuwork-afk/tabi-shiori)';
const OK = /^(CC0|Public domain|PD|CC BY(-SA)? [1-4]\.0|CC BY(-SA)? 2\.5|CC BY(-SA)? 3\.0)/i;
const queries = [
  'filetype:audio soundscape', 'filetype:audio ambience', 'filetype:audio ambient sound', 'filetype:audio street sounds',
  'filetype:audio field recording', 'filetype:audio market', 'filetype:audio train station', 'filetype:audio announcement',
  'filetype:audio city', 'filetype:audio traffic', 'filetype:audio birds dawn', 'filetype:audio church bells',
  'filetype:audio call to prayer', 'filetype:audio festival', 'filetype:audio beach waves', 'filetype:audio rain city',
  'filetype:audio subway', 'filetype:audio tram', 'filetype:audio bazaar', 'filetype:audio crowd', 'filetype:audio harbour',
  'filetype:audio 環境音', 'filetype:audio Geräusch', 'filetype:audio ambiance', 'filetype:audio sonido ambiente',
];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(params) {
  const u = API + '?' + new URLSearchParams({ format: 'json', formatversion: '2', ...params });
  for (let i = 0; i < 4; i++) {
    const r = await fetch(u, { headers: { 'User-Agent': UA } });
    if (r.ok) return r.json();
    await sleep(2000 * (i + 1));
  }
  throw new Error('fetch failed ' + u);
}
(async () => {
  const seen = new Map();
  for (const q of queries) {
    let cont = {};
    for (let page = 0; page < 6; page++) {
      const j = await get({
        action: 'query', generator: 'search', gsrsearch: q, gsrnamespace: '6', gsrlimit: '50',
        prop: 'coordinates|videoinfo', coprop: 'type', viprop: 'url|size|mime|extmetadata|derivatives', ...cont,
      });
      for (const p of j.query?.pages ?? []) {
        if (seen.has(p.title)) continue;
        const c = p.coordinates?.[0];
        const vi = p.videoinfo?.[0];
        if (!vi) continue;
        const md = vi.extmetadata ?? {};
        const lic = md.LicenseShortName?.value ?? '';
        const lat = c?.lat ?? (md.GPSLatitude ? +md.GPSLatitude.value : undefined);
        const lon = c?.lon ?? (md.GPSLongitude ? +md.GPSLongitude.value : undefined);
        seen.set(p.title, {
          title: p.title, url: vi.url, mime: vi.mime, size: vi.size, duration: vi.duration,
          license: lic, ok: OK.test(lic), lat, lon,
          artist: (md.Artist?.value ?? '').replace(/<[^>]+>/g, '').trim().slice(0, 120),
          desc: (md.ImageDescription?.value ?? '').replace(/<[^>]+>/g, '').trim().slice(0, 300),
          cats: (md.Categories?.value ?? '').split('|').slice(0, 15),
          mp3: (vi.derivatives ?? []).find((d) => /mp3|mpeg/.test(d.type ?? ''))?.src,
          query: q,
        });
      }
      if (!j.continue) break;
      cont = j.continue;
      await sleep(300);
    }
  }
  const all = [...seen.values()];
  const good = all.filter((x) => x.ok && x.lat != null && x.lon != null && (x.duration ?? 0) >= 10);
  fs.mkdirSync('earwhere/data', { recursive: true });
  fs.writeFileSync('earwhere/data/commons_all.json', JSON.stringify(all, null, 0));
  fs.writeFileSync('earwhere/data/commons_geo.json', JSON.stringify(good, null, 1));
  console.log('total', all.length, 'licensed+geotagged+>=10s', good.length);
})();
