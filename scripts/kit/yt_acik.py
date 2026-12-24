#!/usr/bin/env python3
"""YouTube herkese açık veriler (kalıcı API anahtarı): izlenme, beğeni, yorum, yayın tarihi.

Anahtar ağ katmanında www.googleapis.com isteklerine X-Goog-Api-Key olarak eklenir; betik anahtar tutmaz.
Elde tutma, izlenme süresi ve video başına abone burada yoktur (bkz. yt_analiz.py).

Kullanım: python3 scripts/kit/yt_acik.py   →  out/analytics/acik-<gün>.json ve özet
"""
import datetime as dt
import json
import os
import re

import requests

B = 'https://www.googleapis.com/youtube/v3/'
BILINEN_VIDEO = '9IzZ43AZJHs'  # kanal bu videodan bulunur


def get(yol, **p):
	r = requests.get(B + yol, params=p, timeout=20)
	if r.status_code != 200:
		raise SystemExit(f'{r.status_code}: {r.text[:500]}')
	return r.json()


kid = get('videos', part='snippet', id=BILINEN_VIDEO)['items'][0]['snippet']['channelId']
k = get('channels', part='snippet,statistics,contentDetails', id=kid)['items'][0]
ids, tok = [], None
while True:
	j = get('playlistItems', part='contentDetails', playlistId=k['contentDetails']['relatedPlaylists']['uploads'], maxResults=50, **({'pageToken': tok} if tok else {}))
	ids += [i['contentDetails']['videoId'] for i in j['items']]
	tok = j.get('nextPageToken')
	if not tok:
		break
v = []
for i in range(0, len(ids), 50):
	for x in get('videos', part='snippet,statistics,contentDetails', id=','.join(ids[i:i + 50]))['items']:
		s = x['statistics']
		m = re.match(r'PT(?:(\d+)M)?(?:(\d+)S)?', x['contentDetails']['duration'])
		v.append(dict(id=x['id'], baslik=x['snippet']['title'], yayin=x['snippet']['publishedAt'], sure=int(m[1] or 0) * 60 + int(m[2] or 0),
		              izlenme=int(s.get('viewCount', 0)), begeni=int(s.get('likeCount', 0)), yorum=int(s.get('commentCount', 0))))
now = dt.datetime.now(dt.timezone.utc)
os.makedirs('out/analytics', exist_ok=True)
json.dump(dict(zaman=now.isoformat(), kanal=k['snippet']['title'], **k['statistics'], videolar=v), open(f'out/analytics/acik-{now:%Y-%m-%d}.json', 'w'), ensure_ascii=False, indent=1)
print(k['snippet']['title'], k['statistics'])
for x in sorted(v, key=lambda x: x['yayin'], reverse=True):
	print(f"{x['yayin'][:16]} {x['sure']:>4}sn izl {x['izlenme']:>6} beğ {x['begeni']:>3} (%{100 * x['begeni'] / max(1, x['izlenme']):.1f}) yor {x['yorum']:>2}  {x['baslik'][:75]}")
