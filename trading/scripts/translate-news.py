"""Traduit les actualités (titre et résumé) en français, anglais, russe et chinois.

Lit trading/data/news.json, écrit trading/data/news-i18n.json :
  { "generatedAt": ..., "items": { "<id>": { "fr": [titre, résumé], "en": [...], "ru": [...], "zh": [...] } } }
Seules les actus pas encore traduites sont traitées (au plus MAX par passage), et les actus
disparues de news.json sont retirées. Traduction hors ligne avec NLLB-200 (Meta, 600M distillé),
directement de la langue source vers chaque langue. Une traduction dont les nombres ne
correspondent pas à l'original est écartée (l'original reste affiché).
Usage : python trading/scripts/translate-news.py [MAX] [--all]   (--all : tout retraduire)
"""
import json, os, re, sys, time
from datetime import datetime, timezone

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data")
NEWS, OUT = os.path.join(ROOT, "news.json"), os.path.join(ROOT, "news-i18n.json")
ARGS = [a for a in sys.argv[1:] if not a.startswith("--")]
MAX = int(ARGS[0]) if ARGS else 80
REDO = "--all" in sys.argv
LANGS = ["fr", "en", "ru", "zh"]

FR_WORDS = re.compile(r"\b(le|la|les|des|du|une|et|pour|dans|sur|avec|aux|est|sont|banque|taux|marché)\b", re.I)
def lang_of(text):
    """Détection simple : les sources sont en anglais ou en français."""
    t = text or ""
    accents = len(re.findall(r"[éèêàùçôîû]", t))
    return "fr" if accents >= 2 or len(FR_WORDS.findall(t)) >= 2 else "en"

NLLB = {"fr": "fra_Latn", "en": "eng_Latn", "ru": "rus_Cyrl", "zh": "zho_Hans"}
MODEL = os.environ.get("NEWS_MODEL", "facebook/nllb-200-distilled-600M")

def nums(t):
    """Nombres d'un texte, sans séparateurs (104.5 et 104,5 donnent 1045)."""
    return sorted(re.sub(r"[.,\u00a0\u202f ]", "", n) for n in re.findall(r"\d[\d.,\u00a0\u202f]*\d|\d", t or ""))

def sane(src, out):
    """Écarte les traductions ratées : vides, trop longues ou courtes, mots répétés, nombres changés."""
    if not out or not out.strip():
        return False
    r = len(out) / max(1, len(src))
    if r > 3.2 or r < 0.15:
        return False
    words = out.split()
    if len(words) > 6 and max(words.count(w) for w in set(words)) > len(words) * 0.4:
        return False
    a, b = nums(src), nums(out)
    return not a or all(x in b for x in a)

_m = {}
def model():
    if not _m:
        import torch
        from transformers import AutoTokenizer, AutoModelForSeq2SeqLM
        torch.set_num_threads(max(1, os.cpu_count() or 1))
        _m["tok"] = AutoTokenizer.from_pretrained(MODEL)
        _m["m"] = AutoModelForSeq2SeqLM.from_pretrained(MODEL).eval()
    return _m["tok"], _m["m"]

def run(texts, src, dst, beams=1):
    import torch
    tok, m = model()
    tok.src_lang = NLLB[src]
    out = []
    for i in range(0, len(texts), 8):
        chunk = texts[i:i + 8]
        enc = tok(chunk, return_tensors="pt", padding=True, truncation=True, max_length=300)
        with torch.no_grad():
            gen = m.generate(**enc, forced_bos_token_id=tok.convert_tokens_to_ids(NLLB[dst]), num_beams=beams, max_new_tokens=320)
        out += [x.strip() for x in tok.batch_decode(gen, skip_special_tokens=True)]
    return out

def translate(texts, src, dst):
    if src == dst or not texts:
        return texts
    res = run(texts, src, dst)
    bad = [k for k, (t, o) in enumerate(zip(texts, res)) if not sane(t, o)]
    if bad:                                    # deuxième essai, plus soigné, pour les ratés
        again = run([texts[k] for k in bad], src, dst, beams=5)
        for k, o in zip(bad, again):
            res[k] = o
    return [o if sane(t, o) else t for t, o in zip(texts, res)]

def main():
    news = json.load(open(NEWS, encoding="utf-8"))
    items = news.get("items", [])
    done = {}
    if os.path.exists(OUT):
        done = json.load(open(OUT, encoding="utf-8")).get("items", {})
    ids = {it["id"] for it in items}
    done = {k: v for k, v in done.items() if k in ids}           # on oublie les actus disparues
    todo = [it for it in items if REDO or it["id"] not in done][:MAX]
    t0 = time.time()
    def save():
        out = {"generatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"), "items": done}
        with open(OUT, "w", encoding="utf-8") as f:
            json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
    for b in range(0, len(todo), 16):                     # par lots, enregistrés au fur et à mesure
        batch = todo[b:b + 16]
        for src in ("en", "fr"):
            group = [it for it in batch if lang_of(it.get("title", "") + " " + (it.get("summary") or "")) == src]
            if not group:
                continue
            titles = [it.get("title", "") for it in group]
            sums = [(it.get("summary") or "") if (it.get("summary") or "") != it.get("title", "") else "" for it in group]
            idx = [k for k, x in enumerate(sums) if x]
            tr = {}
            for dst in LANGS:
                ts = translate([sums[k] for k in idx], src, dst)
                full = [""] * len(sums)
                for k, x in zip(idx, ts):
                    full[k] = x
                tr[dst] = (translate(titles, src, dst), full)
            for k, it in enumerate(group):
                done[it["id"]] = {"src": src, **{d: [tr[d][0][k], tr[d][1][k]] for d in LANGS}}
        save()
        print(f"{min(b + 16, len(todo))}/{len(todo)} en {time.time() - t0:.0f} s", flush=True)
    save()
    print(f"{len(todo)} actus traduites en {time.time() - t0:.0f} s ; {len(done)} au total")

if __name__ == "__main__":
    main()
