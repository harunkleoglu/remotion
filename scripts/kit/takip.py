#!/usr/bin/env python3
"""docs/video-takip.csv'yi günceller: herkese açık sayılar + YouTube Analytics. Elle yazılan sütunlara dokunmaz.

Kullanım: python3 scripts/kit/takip.py   (yt_acik.py ve yt_analiz.py'yi kendisi çalıştırır)
Her çalıştırma docs/olcum-gecmisi.csv'ye saatli bir satır ekler; 24 saat ve 7 gün karşılaştırması oradan yapılır.
Ayrıntılı veri (elde tutma, abone) YouTube'dan birkaç gün geç gelir; gelmeyen alan boş kalır.
"""
import csv
import datetime as dt
import json
import os
import subprocess
import sys

KOK = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.chdir(KOK)
P, G = 'docs/video-takip.csv', 'docs/olcum-gecmisi.csv'
gun = dt.date.today().isoformat()
for b in ('yt_acik.py', 'yt_analiz.py'):
	r = subprocess.run([sys.executable, f'scripts/kit/{b}'], capture_output=True, text=True, timeout=300)
	if r.returncode:
		raise SystemExit(f'{b} çalışmadı, tablo değişmedi: {(r.stderr or r.stdout)[-300:]}')

acik = json.load(open(f'out/analytics/acik-{gun}.json'))
acik = {v['id']: v for v in acik['videolar']}
ana = {v['video']: v for v in json.load(open(f'out/analytics/{gun}.json'))['videolar']}

with open(P, newline='') as f:
	oku = csv.DictReader(f)
	alan, satir = list(oku.fieldnames), list(oku)
for a in ('kalan_13sn_yuzde', 'abone_1000', 'video_id'):
	if a not in alan:
		alan.append(a)


def sade(b):
	"""Başlığı emoji, etiket ve noktalama olmadan karşılaştır."""
	return ''.join(c for c in b.split('#')[0].lower() if c.isalnum())


def elde(e, s):
	"""13. saniyede kalan ve ilk 30 sn'de 3 saniyelik en büyük düşüşün başladığı saniye."""
	at = lambda t: min(e, key=lambda r: abs(r[0] * s - t))[1]
	dus = max((at(t) - at(t + 3), t) for t in range(1, min(30, s - 6)))
	return round(100 * at(13)), dus[1]


var = {r.get('video_id') for r in satir}
for vid, v in acik.items():
	if vid not in var:  # aynı başlıklı, henüz kimliksiz satır varsa ona bağla
		r = next((r for r in satir if not r.get('video_id') and sade(r['video']) == sade(v['baslik'])), None)
		if r is None:
			r = {a: '' for a in alan} | {'video': v['baslik'].replace('#shorts', '').strip(), 'not': 'satır otomatik eklendi; seri ve kanca elle yazılacak'}
			satir.append(r)
		r['video_id'] = vid
for r in satir:
	v, a = acik.get(r.get('video_id')), ana.get(r.get('video_id'))
	if v:
		r.update(yayin_tarihi=v['yayin'][:10], sure_sn=v['sure'], olcum_zamani=gun, goruntuleme=v['izlenme'], begeni=v['begeni'], yorum=v['yorum'])
	if a and a['views']:
		r.update(aktif_izlenme=a.get('engagedViews', ''), izlemeye_devam_yuzde=round(100 * a.get('engagedViews', 0) / a['views'], 1), ort_goruntuleme_yuzde=round(a['averageViewPercentage'], 1),
		         ort_izlenme_sn=a['averageViewDuration'], paylasim=a['shares'], abone=a['subscribersGained'], abone_1000=round(1000 * a['subscribersGained'] / a['views'], 1))
		if a.get('elde_tutma'):
			r['kalan_13sn_yuzde'], r['elde_tutma_dusus_sn'] = elde(a['elde_tutma'], int(v['sure']) if v else int(r['sure_sn']))
satir.sort(key=lambda r: r['yayin_tarihi'] or '9999')
with open(P, 'w', newline='') as f:
	w = csv.DictWriter(f, alan, lineterminator='\n', restval='')
	w.writeheader()
	w.writerows(satir)
yeni = not os.path.exists(G)
with open(G, 'a', newline='') as f:
	w = csv.writer(f, lineterminator='\n')
	if yeni:
		w.writerow(['zaman_utc', 'video_id', 'goruntuleme', 'begeni', 'yorum'])
	z = dt.datetime.now(dt.timezone.utc).strftime('%Y-%m-%dT%H:%MZ')
	for vid, v in acik.items():
		w.writerow([z, vid, v['izlenme'], v['begeni'], v['yorum']])
print(f'{len(acik)} yayınlanmış video güncellendi → {P}; ayrıntılı verisi olmayan: ' + (', '.join(v['baslik'][:30] for k, v in acik.items() if k not in ana) or 'yok'))
