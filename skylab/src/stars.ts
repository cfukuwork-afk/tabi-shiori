// 今夜見える星座の目印（大三角・北斗七星など）と明るい惑星。いつ・どの方角・どの高さに見えるかを計算する
import * as A from 'astronomy-engine';

// 赤経（時）・赤緯（度）。J2000
const STAR: Record<string, [number, number]> = {
  betelgeuse: [5.919, 7.41], sirius: [6.752, -16.72], procyon: [7.655, 5.22], rigel: [5.242, -8.2], alnilam: [5.603, -1.2],
  vega: [18.616, 38.78], deneb: [20.69, 45.28], altair: [19.846, 8.87],
  arcturus: [14.261, 19.18], spica: [13.42, -11.16], denebola: [11.818, 14.57],
  markab: [23.079, 15.21], alpheratz: [0.14, 29.09], scheat: [23.063, 28.08], algenib: [0.221, 15.18],
  dubhe: [11.062, 61.75], alkaid: [13.792, 49.31], mizar: [13.399, 54.93],
  schedar: [0.675, 56.54], caph: [0.153, 59.15], ruchbah: [1.43, 60.24],
  acrux: [12.443, -63.1], gacrux: [12.519, -57.11], mimosa: [12.795, -59.69],
  pleiades: [3.79, 24.12], antares: [16.49, -26.43], shaula: [17.56, -37.1],
};
export const GROUPS: Record<string, string[]> = {
  winterTriangle: ['betelgeuse', 'sirius', 'procyon'], orion: ['betelgeuse', 'rigel', 'alnilam'], pleiades: ['pleiades'],
  summerTriangle: ['vega', 'deneb', 'altair'], springTriangle: ['arcturus', 'spica', 'denebola'], pegasus: ['markab', 'alpheratz', 'scheat', 'algenib'],
  bigDipper: ['dubhe', 'alkaid', 'mizar'], cassiopeia: ['schedar', 'caph', 'ruchbah'], southernCross: ['acrux', 'gacrux', 'mimosa'], scorpius: ['antares', 'shaula'],
};
/** 星座の目印の星（赤経は時・赤緯は度） */
export const groupStars = (k: string) => (GROUPS[k] || []).map((n) => STAR[n]);
const PLANETS: [string, A.Body][] = [['venus', A.Body.Venus], ['jupiter', A.Body.Jupiter], ['mars', A.Body.Mars], ['saturn', A.Body.Saturn]];

export type SkyObj = { key: string; planet: boolean; best: Date; az: number; alt: number };

function centroid(obs: A.Observer, d: Date, names: string[]) {
  let sx = 0, sy = 0, alt = 0;
  for (const n of names) {
    const [ra, dec] = STAR[n];
    const h = A.Horizon(d, obs, ra, dec, 'normal');
    sx += Math.sin((h.azimuth * Math.PI) / 180); sy += Math.cos((h.azimuth * Math.PI) / 180); alt += h.altitude;
  }
  const az = ((Math.atan2(sx, sy) * 180) / Math.PI + 360) % 360;
  return { az, alt: alt / names.length };
}

/** これから18時間（次の朝まで）のうち、空が暗い（太陽が−12°より下）時間で、いちばん高く見える時刻・方角・高さ */
export function tonight(lat: number, lon: number, from = new Date()): SkyObj[] {
  const obs = new A.Observer(lat, lon, 0);
  const times: Date[] = [];
  for (let m = 0; m <= 18 * 60; m += 20) {
    const d = new Date(from.getTime() + m * 60e3);
    const sun = A.Equator(A.Body.Sun, d, obs, true, true);
    if (A.Horizon(d, obs, sun.ra, sun.dec, 'normal').altitude < -12) times.push(d);
  }
  if (!times.length) return [];
  const out: SkyObj[] = [];
  const consider = (key: string, planet: boolean, at: (d: Date) => { az: number; alt: number }) => {
    let best: SkyObj | null = null;
    for (const d of times) {
      const p = at(d);
      if (!best || p.alt > best.alt) best = { key, planet, best: d, az: p.az, alt: p.alt };
    }
    if (best && best.alt >= (planet ? 8 : 18)) out.push({ ...best, az: Math.round(best.az), alt: Math.round(best.alt) });
  };
  for (const [k, names] of Object.entries(GROUPS)) consider(k, false, (d) => centroid(obs, d, names));
  for (const [k, b] of PLANETS) consider(k, true, (d) => { const e = A.Equator(b, d, obs, true, true); const h = A.Horizon(d, obs, e.ra, e.dec, 'normal'); return { az: h.azimuth, alt: h.altitude }; });
  // 惑星を先に（明るくて見つけやすい）、そのあと高い順
  return out.sort((a, b) => Number(b.planet) - Number(a.planet) || b.alt - a.alt);
}
