# ストア用スクリーンショットの予報データ（見本）：冬のロヴァニエミ、晴れた夜にオーロラ
import json, datetime as dt
NOW = dt.datetime(2026, 12, 15, 19, 30, tzinfo=dt.timezone.utc)  # 現地 21:30
def v(x, spread=6): return {'mean': x, 'min': max(0, x - spread), 'max': min(100, x + spread), 'n': 3}
hours = []
start = NOW.replace(minute=0) - dt.timedelta(hours=3)
for k in range(76):
    t = start + dt.timedelta(hours=k)
    h = (t.hour + 2) % 24  # 現地の時刻
    day = k // 24
    cloud = 8 if (h >= 18 or h < 6) and day == 0 else 12 if (h >= 18 or h < 6) else 55
    if day == 1 and 10 <= h <= 15: cloud = 70
    hours.append({'t': t.strftime('%Y-%m-%dT%H:%M:%SZ'), 'cloud_cover': v(cloud), 'cloud_cover_low': v(cloud * .6), 'cloud_cover_mid': v(cloud * .3), 'cloud_cover_high': v(cloud * .5),
                  'precipitation': v(0, 0), 'showers': v(0, 0), 'visibility': v(30000, 1000), 'temperature_2m': v(-14, 1)})
data = {'lat': 66.5, 'lon': 25.73, 'issued_at': NOW.isoformat(), 'engine': 'sky-1.3.0',
        'weather': {'models': ['ecmwf_ifs025', 'icon_seamless', 'gfs_seamless'], 'hours': hours},
        'aurora': {'overhead': 38, 'visible_max': 56, 'visible_km': 0, 'visible_dir': 5, 'reach_km': 950, 'observed': (NOW - dt.timedelta(minutes=8)).isoformat(), 'valid': (NOW + dt.timedelta(minutes=40)).isoformat()},
        'kp_forecast': [{'t': (NOW + dt.timedelta(hours=3 * i)).strftime('%Y-%m-%dT%H:00:00Z'), 'kp': [5.33, 5.67, 4.67, 4.0, 3.33, 3.0, 2.67, 3.0][i], 'kind': 'predicted', 'scale': 'G1' if i < 2 else None} for i in range(8)],
        'calibration': None,
        'obs': {'id': 'EFRO', 'km': 8, 'at': (NOW - dt.timedelta(minutes=20)).isoformat(), 'wx': '', 'cloud': 0, 'clearLow': False, 'precip': False, 'fog': False, 'vis_m': 10000}}
json.dump(data, open('/tmp/skymock.json', 'w'))
print(NOW.isoformat())
