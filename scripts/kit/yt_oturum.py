#!/usr/bin/env python3
"""YouTube kalıcı oturumu: 1 saatlik erişim anahtarını her çalıştırmada kendisi yeniler. Hiçbir anahtarı yazdırmaz ya da dosyaya kaydetmez.

- Uygulama kimliği ve gizli bilgisi: ortamın Network secrets bölümünde, oauth2.googleapis.com için Basic (ağ katmanı ekler)
- Yenileme anahtarı: ortam değişkeni YT_REFRESH_TOKEN
- youtube.googleapis.com ve youtubeanalytics.googleapis.com için eski Network secrets kayıtları silinmiş olmalı; yoksa yeni anahtarın yerine geçerler

Sınama: python3 scripts/kit/yt_oturum.py
"""
import os
import sys

import requests

NEDEN = {
    'invalid_request': 'Uygulama kimliği isteğe eklenmedi (Network secrets, oauth2.googleapis.com, Basic kaydı yok).',
    'invalid_client': 'Uygulama kimliği ya da gizli bilgisi yanlış veya eksik (Network secrets, oauth2.googleapis.com, Basic).',
    'invalid_grant': 'Yenileme anahtarı geçersiz: yanlış kopyalandı, iptal edildi ya da uygulama Testing modunda kaldı (7 günde kopar).',
    'unauthorized_client': 'Yenileme anahtarı başka bir uygulamaya ait; Playground\'da kendi kimliğinle yeniden al.',
}


def oturum():
    """Anahtarı taşıyan requests.Session; YT_REFRESH_TOKEN yoksa ağ katmanının eklediği eski anahtar kullanılır."""
    s = requests.Session()
    rt = os.environ.get('YT_REFRESH_TOKEN', '').strip()
    if not rt:
        return s
    r = requests.post('https://oauth2.googleapis.com/token', data={'grant_type': 'refresh_token', 'refresh_token': rt}, timeout=30)
    j = r.json() if 'json' in r.headers.get('content-type', '') else {}
    if 'access_token' not in j:
        kod = j.get('error', str(r.status_code))
        raise SystemExit(f'YouTube oturumu açılamadı ({kod}). {NEDEN.get(kod, j.get("error_description", ""))}')
    s.headers['Authorization'] = 'Bearer ' + j['access_token']
    s.izinler = j.get('scope', '')
    return s


if __name__ == '__main__':
    if not os.environ.get('YT_REFRESH_TOKEN'):
        sys.exit('YT_REFRESH_TOKEN bu oturumda yok (ortam değişkeni eklendiyse yeni oturum gerekir).')
    s = oturum()
    print('Yenileme çalışıyor. İzinler:', ', '.join(i.rsplit('/', 1)[-1] for i in s.izinler.split()))
    for ad, url, p in (
        ('YouTube Data', 'https://youtube.googleapis.com/youtube/v3/channels', {'part': 'snippet', 'mine': 'true'}),
        ('YouTube Analytics', 'https://youtubeanalytics.googleapis.com/v2/reports', {'ids': 'channel==MINE', 'startDate': '2026-12-01', 'endDate': '2026-12-31', 'metrics': 'views,averageViewPercentage,subscribersGained'}),
    ):
        r = s.get(url, params=p, timeout=30)
        if r.status_code != 200:
            print(f'❌ {ad}: {r.status_code}', r.json().get('error', {}).get('message', '')[:200])
            continue
        j = r.json()
        print(f'✅ {ad}:', j['items'][0]['snippet']['title'] if j.get('items') else j.get('rows', 'kanal bulunamadı'))
