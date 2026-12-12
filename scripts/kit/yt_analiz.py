#!/usr/bin/env python3
"""YouTube Analytics çekici: video başına metrikler, elde tutma eğrisi, trafik kaynağı, kitle.

Kimlik: OAuth erişim belirteci (yt-analytics.readonly + youtube.readonly) ağ katmanında
youtubeanalytics.googleapis.com ve youtube.googleapis.com isteklerine eklenir; betik belirteç tutmaz.

Kullanım:
  python3 scripts/kit/yt_analiz.py [baslangic=2026-12-01] [bitis=bugün]
Çıktı: out/analytics/<bitis>.json (+ ekrana özet)
"""
import datetime as dt
import json
import os
import sys

import requests

A = 'https://youtubeanalytics.googleapis.com/v2/reports'
D = 'https://youtube.googleapis.com/youtube/v3'
start = sys.argv[1] if len(sys.argv) > 1 else '2026-12-01'
end = sys.argv[2] if len(sys.argv) > 2 else dt.date.today().isoformat()
S = requests.Session()


def get(url, **params):
    r = S.get(url, params=params, timeout=60)
    if r.status_code != 200:
        raise RuntimeError(f'{r.status_code} {url}: {r.text[:400]}')
    return r.json()


def report(metrics, dimensions=None, filters=None, sort=None, maxResults=None):
    p = dict(ids='channel==MINE', startDate=start, endDate=end, metrics=metrics)
    if dimensions: p['dimensions'] = dimensions
    if filters: p['filters'] = filters
    if sort: p['sort'] = sort
    if maxResults: p['maxResults'] = maxResults
    j = get(A, **p)
    cols = [h['name'] for h in j.get('columnHeaders', [])]
    return [dict(zip(cols, row)) for row in j.get('rows', [])]


def try_report(variants, **kw):
    for m in variants:
        try:
            return report(m, **kw)
        except RuntimeError as e:
            last = e
    raise last


out = {'aralik': [start, end]}
try:  # Data API isteğe bağlı: Playground'un ortak kotası dolabiliyor
    ch = get(D + '/channels', part='snippet,statistics', mine='true')['items'][0]
    out['kanal'] = {'ad': ch['snippet']['title'], **ch['statistics']}
except RuntimeError as e:
    out['kanal'] = {'ad': '?', 'hata': str(e)[:120]}

VM = ['views,engagedViews,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,likes,comments,shares,subscribersGained',
      'views,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,likes,comments,shares,subscribersGained']
vids = try_report(VM, dimensions='video', sort='-views', maxResults=50)
ids = [v['video'] for v in vids]
meta = {}
try:
    for i in range(0, len(ids), 50):
        for it in get(D + '/videos', part='snippet,contentDetails', id=','.join(ids[i:i + 50]))['items']:
            meta[it['id']] = {'baslik': it['snippet']['title'], 'yayin': it['snippet']['publishedAt'], 'sure': it['contentDetails']['duration']}
except RuntimeError as e:
    out['baslik_hata'] = str(e)[:120]

for v in vids:
    vid = v['video']
    v.update(meta.get(vid, {}))
    try:
        v['elde_tutma'] = [[r['elapsedVideoTimeRatio'], r['audienceWatchRatio'], r.get('relativeRetentionPerformance')]
                           for r in report('audienceWatchRatio,relativeRetentionPerformance', dimensions='elapsedVideoTimeRatio', filters=f'video=={vid}')]
    except RuntimeError as e:
        v['elde_tutma_hata'] = str(e)[:200]
    try:
        v['trafik'] = {r['insightTrafficSourceType']: r['views'] for r in report('views', dimensions='insightTrafficSourceType', filters=f'video=={vid}')}
    except RuntimeError as e:
        v['trafik_hata'] = str(e)[:200]
out['videolar'] = vids
out['gunluk'] = try_report(['views,engagedViews,estimatedMinutesWatched,subscribersGained', 'views,estimatedMinutesWatched,subscribersGained'], dimensions='day', sort='day')
for key, dim in [('yas_cinsiyet', 'ageGroup,gender'), ('ulke', 'country')]:
    try:
        out[key] = report('viewerPercentage' if key == 'yas_cinsiyet' else 'views', dimensions=dim, **({} if key == 'yas_cinsiyet' else {'sort': '-views', 'maxResults': 10}))
    except RuntimeError as e:
        out[key + '_hata'] = str(e)[:200]
for key, dim in [('cihaz', 'deviceType'), ('abone_durumu', 'subscribedStatus')]:
    try:
        out[key] = report('views', dimensions=dim)
    except RuntimeError as e:
        out[key + '_hata'] = str(e)[:200]

os.makedirs('out/analytics', exist_ok=True)
path = f'out/analytics/{end}.json'
json.dump(out, open(path, 'w'), ensure_ascii=False, indent=1)

print(f"{out['kanal']['ad']} · abone {out['kanal'].get('subscriberCount')} · {start}→{end}\n")
for v in vids:
    et = v.get('elde_tutma') or []
    at = lambda x: next((round(r[1] * 100) for r in et if r[0] >= x), None)
    print(f"{v['views']:>6} gör · ort %{v.get('averageViewPercentage', 0):.0f} · {v.get('averageViewDuration')} sn · "
          f"👍{v.get('likes')} 💬{v.get('comments')} ↗{v.get('shares')} +{v.get('subscribersGained')} · "
          f"kalan@%10:{at(.1)} @%50:{at(.5)} @%90:{at(.9)} · {v.get('baslik', v['video'])[:60]}")
print('\n→', path)
