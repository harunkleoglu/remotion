#!/usr/bin/env python3
"""Türkçe kısa bilgi videolarını tarar: hangi video, kendi kanalının ortancasını kaç kat aşmış?

İzlenme tek başına kanal büyüklüğünü ölçer; "kat" konunun ve kancanın gücünü ölçer.
Kullanım: python3 scripts/kit/yt_rakip.py "arama 1" "arama 2" …   →  out/analytics/rakip-<gün>.json
Kota: her arama 100 birim; varsayılan liste ~8 arama.
"""
import collections
import concurrent.futures as cf
import datetime as dt
import json
import re
import statistics
import sys

import requests

B = 'https://www.googleapis.com/youtube/v3/'
Q = sys.argv[1:] or ['neden biliyor musun ilginç bilgiler shorts', 'bunu biliyor muydunuz shorts', 'mutfak bilgisi neden shorts', 'beynin seni kandırıyor',
                     'günlük hayatta ilginç bilgiler', 'vücudumuz neden shorts', 'ekmek neden bayatlar', 'psikoloji ilginç bilgi shorts']
SONRA = (dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=150)).strftime('%Y-%m-%dT%H:%M:%SZ')


def get(yol, **p):
	r = requests.get(B + yol, params=p, timeout=25)
	if r.status_code != 200:
		raise RuntimeError(f'{r.status_code} {yol}: {r.text[:300]}')
	return r.json()


def sure(s):
	m = re.match(r'P(?:\d+D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?', s)
	return sum(int(x or 0) * k for x, k in zip(m.groups(), (3600, 60, 1)))


def ara(q):
	return [(i['snippet']['channelId'], q) for i in get('search', part='snippet', q=q, type='video', videoDuration='short', relevanceLanguage='tr', regionCode='TR', order='viewCount', publishedAfter=SONRA, maxResults=50)['items']]


def kanal(kid):
	try:
		j = get('playlistItems', part='contentDetails', playlistId='UU' + kid[2:], maxResults=50)
		ids = [i['contentDetails']['videoId'] for i in j['items']]
		return [dict(id=x['id'], baslik=x['snippet']['title'], yayin=x['snippet']['publishedAt'], sure=sure(x['contentDetails']['duration']), izl=int(x['statistics'].get('viewCount', 0)),
		             beg=int(x['statistics'].get('likeCount', 0)), yor=int(x['statistics'].get('commentCount', 0)), dil=x['snippet'].get('defaultAudioLanguage', '')) for x in get('videos', part='snippet,statistics,contentDetails', id=','.join(ids))['items']]
	except (RuntimeError, KeyError):
		return []


with cf.ThreadPoolExecutor(6) as ex:
	say = collections.Counter(k for l in ex.map(ara, Q) for k in l and {k for k, _ in l})
	bul = [k for l in [say.most_common(50)] for k, _ in l]
	meta = {c['id']: c for c in get('channels', part='snippet,statistics', id=','.join(bul))['items']}
	veri = dict(zip(bul, ex.map(kanal, bul)))
out = []
for k in bul:
	v = [x for x in veri[k] if 0 < x['sure'] <= 180]
	if len(v) < 8 or k not in meta:
		continue
	o = statistics.median(x['izl'] for x in v)
	gun = max(1, (dt.datetime.fromisoformat(v[0]['yayin']) - dt.datetime.fromisoformat(v[-1]['yayin'])).days)
	s = meta[k]
	out.append(dict(kanal=s['snippet']['title'], id=k, abone=int(s['statistics'].get('subscriberCount', 0)), acilis=s['snippet']['publishedAt'][:10], video=int(s['statistics']['videoCount']), ortanca=o,
	                haftada=round(len(v) / gun * 7, 1), sure=statistics.median(x['sure'] for x in v), begeni=round(100 * sum(x['beg'] for x in v) / max(1, sum(x['izl'] for x in v)), 2),
	                videolar=[{**x, 'kat': round(x['izl'] / max(1, o), 1)} for x in v]))
json.dump(out, open(f'out/analytics/rakip-{dt.date.today()}.json', 'w'), ensure_ascii=False, indent=1)
for c in sorted(out, key=lambda c: c['ortanca'], reverse=True):
	print(f"{c['kanal'][:32]:32} abone {c['abone']:>8} açılış {c['acilis']} vid {c['video']:>5} ort.izl {c['ortanca']:>9.0f} haftada {c['haftada']:>5} süre {c['sure']:>4} beğ%{c['begeni']}")
	for x in sorted(c['videolar'], key=lambda x: -x['kat'])[:3]:
		print(f"      {x['kat']:>6}x {x['izl']:>9} {x['sure']:>3}sn {x['baslik'][:90]}")
