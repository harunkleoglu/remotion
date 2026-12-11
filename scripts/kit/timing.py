#!/usr/bin/env python3
"""Kanal kiti: senaryo ↔ seslendirme zamanlaması.

Senaryo dosyasında (prompts/<slug>.md) bir ```seslendirme bloğu bulunur:
  - [curious], [pause] ...   → ElevenLabs duygu etiketleri (aynen gönderilir)
  - {sahne-adi}               → sahne işareti: sahne, ardından gelen kelimeyle başlar (sese gitmez)
  - *kelime*                  → altyazıda vurgulanan kelime (yıldızlar sese gitmez)

Kullanım:
  python3 scripts/kit/timing.py text  prompts/<slug>.md
      ElevenLabs'e gönderilecek temiz metni ve tahmini karakter sayısını yazar.
  python3 scripts/kit/timing.py build prompts/<slug>.md public/<slug>/words.json src/<Klasor>/timing.ts
      ElevenLabs kelime hizalamasından (words.json) sahne zamanlarını (T) ve altyazıları (CHUNKS) üretir.

words.json: ElevenLabs akış sonucundaki "words" dizisi: [{"text","start","end"}, ...]
"""
import difflib
import json
import re
import sys

TAG = re.compile(r"\[[^\]]*\]")
MARK = re.compile(r"\{([\w\-]+)\}")


def read_block(md_path):
    md = open(md_path, encoding="utf-8").read()
    m = re.search(r"```seslendirme\n(.*?)```", md, re.S)
    if not m:
        sys.exit(f"{md_path}: ```seslendirme bloğu bulunamadı")
    return m.group(1).strip()


def tts_text(block):
    t = MARK.sub("", block)
    t = t.replace("*", "")
    t = re.sub(r"[ \t]+", " ", t)
    t = re.sub(r" +([.,!?…:])", r"\1", t)
    return "\n".join(line.strip() for line in t.splitlines()).strip()


def script_tokens(block):
    """Senaryodaki konuşulan kelimeler: [(kelime, vurgu, öncesindeki sahne işaretleri)]."""
    out, pending = [], []
    for raw in re.split(r"\s+", TAG.sub(" ", block)):
        if not raw:
            continue
        for name in MARK.findall(raw):
            pending.append(name)
        w = MARK.sub("", raw)
        if not w:
            continue
        hi = "*" in w
        w = w.replace("*", "")
        out.append((w, hi, pending))
        pending = []
    if pending:
        sys.exit(f"Metnin sonunda kelimesiz sahne işareti: {pending}")
    return out


WEAK = {"bir", "ve", "bu", "o", "şu", "da", "de", "ile", "ama", "en", "çok", "daha", "her", "ya"}
norm = lambda w: re.sub(r"[^\wçğıöşüâîû]", "", w.lower().replace("İ", "i").replace("I", "ı"))


def align(script, words):
    """Senaryo kelimelerini ElevenLabs kelimeleriyle eşleştirir (sıra korunur)."""
    spoken = [w for w in words if not TAG.fullmatch(w["text"].strip())]
    a = [norm(w) for w, _, _ in script]
    b = [norm(w["text"]) for w in spoken]
    sm = difflib.SequenceMatcher(a=a, b=b, autojunk=False)
    idx = [None] * len(a)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            idx[blk.a + k] = blk.b + k
    # eşleşmeyenler: komşu eşleşmeler arasından doldur
    for i in range(len(a)):
        if idx[i] is None:
            prev = next((idx[j] for j in range(i - 1, -1, -1) if idx[j] is not None), -1)
            idx[i] = min(prev + 1, len(b) - 1)
    miss = len(a) - sum(blk.size for blk in sm.get_matching_blocks())
    return spoken, idx, miss


def chunk(items):
    """Altyazı grupları: cümle sonu, >0,35 sn boşluk ve virgülde böl; en fazla 4 kelime, dengeli; tek kelimeyi birleştir."""
    segs, cur = [], []
    for k, it in enumerate(items):
        cur.append(it)
        nxt = items[k + 1] if k + 1 < len(items) else None
        end_sent = re.search(r"[.!?…:]$", it["w"])
        gap = nxt and nxt["start"] - it["end"] > 0.35
        comma = it["w"].endswith(",")
        if nxt is None or end_sent or gap or comma:
            segs.append(cur)
            cur = []
    # tek kelimelik parçaları komşusuna ekle (virgül/boşluk kaynaklı)
    merged = []
    for s in segs:
        if merged and len(s) == 1 and not re.search(r"[.!?…:]$", merged[-1][-1]["w"]) and len(merged[-1]) < 4:
            merged[-1] = merged[-1] + s
        elif merged and len(merged[-1]) == 1 and not re.search(r"[.!?…:]$", merged[-1][-1]["w"]) and len(s) < 4:
            merged[-1] = merged[-1] + s
        else:
            merged.append(s)
    out = []
    for s in merged:
        n = len(s)
        parts = max(1, -(-n // 4))
        size = -(-n // parts)
        groups = [s[i : i + size] for i in range(0, n, size)]
        if len(groups) > 1 and len(groups[-1]) == 1:
            groups[-2] = groups[-2] + groups[-1]
            groups.pop()
        # grup "bir, ve, bu, o..." gibi zayıf bir kelimeyle bitmesin: sonraki gruba aktar
        for g in range(len(groups) - 1):
            if norm(groups[g][-1]["w"]) in WEAK and len(groups[g]) > 2 and len(groups[g + 1]) < 4:
                groups[g + 1].insert(0, groups[g].pop())
        out += groups
    return [
        {"start": round(g[0]["start"], 3), "end": round(g[-1]["end"], 3), "words": [{"w": x["w"], "hi": x["hi"]} for x in g]}
        for g in out
    ]


def build(md_path, words_path, out_path):
    block = read_block(md_path)
    script = script_tokens(block)
    words = json.load(open(words_path, encoding="utf-8"))
    if isinstance(words, dict):
        words = words["words"]
    spoken, idx, miss = align(script, words)
    items, T = [], {}
    for (w, hi, marks), j in zip(script, idx):
        sw = spoken[j]
        it = {"w": w, "hi": hi, "start": float(sw["start"]), "end": float(sw["end"])}
        items.append(it)
        for m in marks:
            if m in T:
                sys.exit(f"Sahne adı iki kez kullanılmış: {m}")
            T[m] = round(it["start"], 3)
    chunks = chunk(items)
    vo_end = round(max(float(w["end"]) for w in words), 3)
    rel = words_path.split("public/", 1)[-1]
    ts = [
        f"// OTOMATİK ÜRETİLDİ: scripts/kit/timing.py build {md_path} {words_path}",
        f"// Elle düzenleme; senaryodaki {{sahne}} işaretlerini değiştirip yeniden üret. Ses: {rel}",
        "import type {Chunk} from '../Kit/types';",
        "",
        "/** Sahne başlangıçları (sn): senaryodaki {isim} işaretinden sonraki kelimenin başladığı an. */",
        "export const T = " + json.dumps(T, ensure_ascii=False, indent=1) + " as const;",
        "",
        f"/** Seslendirmenin bittiği an (sn). */\nexport const VO_END = {vo_end};",
        "",
        "export const CHUNKS: Chunk[] = " + json.dumps(chunks, ensure_ascii=False) + ";",
        "",
    ]
    open(out_path, "w", encoding="utf-8").write("\n".join(ts))
    print(f"{out_path}: {len(T)} sahne, {len(chunks)} altyazı grubu, ses {vo_end} sn")
    for k, v in T.items():
        print(f"  {v:7.2f}  {k}")
    if miss:
        print(f"UYARI: {miss} kelime seslendirmeyle birebir eşleşmedi (komşularından tahmin edildi). Metin ile ses farklı olabilir.")
    one = [c for c in chunks if len(c["words"]) == 1]
    if one:
        print("Bilgi: tek kelimelik altyazılar:", ", ".join(c["words"][0]["w"] for c in one))


if __name__ == "__main__":
    if len(sys.argv) >= 3 and sys.argv[1] == "text":
        b = read_block(sys.argv[2])
        t = tts_text(b)
        print(t)
        print(f"\n--- {len(t)} karakter (etiketler dahil). ElevenLabs'e bu metni gönder; önce estimate_only ile maliyeti gör.", file=sys.stderr)
    elif len(sys.argv) == 5 and sys.argv[1] == "build":
        build(*sys.argv[2:5])
    else:
        print(__doc__)
        sys.exit(1)
