"""Traduit les actualités (titre et résumé) en français, anglais, russe et chinois.

Lit trading/data/news.json, écrit trading/data/news-i18n.json :
  { "generatedAt": ..., "items": { "<id>": { "fr": [titre, résumé], "en": [...], "ru": [...], "zh": [...] } } }
Seules les actus pas encore traduites sont traitées (au plus MAX par passage), et les actus
disparues de news.json sont retirées. Traduction hors ligne avec les modèles Marian (opus-mt) :
fr->en, en->fr, en->ru, en->zh (le russe et le chinois passent par l'anglais).
Usage : python trading/scripts/translate-news.py [MAX]
"""
import json, os, re, sys, time
from datetime import datetime, timezone

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data")
NEWS, OUT = os.path.join(ROOT, "news.json"), os.path.join(ROOT, "news-i18n.json")
MAX = int(sys.argv[1]) if len(sys.argv) > 1 else 80
LANGS = ["fr", "en", "ru", "zh"]

FR_WORDS = re.compile(r"\b(le|la|les|des|du|une|et|pour|dans|sur|avec|aux|est|sont|banque|taux|marché)\b", re.I)
def lang_of(text):
    """Détection simple : les sources sont en anglais ou en français."""
    t = text or ""
    accents = len(re.findall(r"[éèêàùçôîû]", t))
    return "fr" if accents >= 2 or len(FR_WORDS.findall(t)) >= 2 else "en"

# Protège ce qui ne doit pas être traduit (nombres, sigles, codes) par des jetons numérotés
PROT = re.compile(r"\b(?:[A-Z]{2,}[A-Z0-9-]*|\d[\d.,:/%-]*)\b")
def protect(t):
    keep = []
    def sub(m):
        keep.append(m.group(0)); return f"⟦{len(keep) - 1}⟧"
    return PROT.sub(sub, t), keep
def restore(t, keep):
    for i, k in enumerate(keep):
        t = t.replace(f"⟦{i}⟧", k)
    return re.sub(r"⟦\d+⟧", "", t)

def sane(src, out):
    """Écarte les traductions ratées (trop longues, trop courtes, mots répétés)."""
    if not out or not out.strip():
        return False
    r = len(out) / max(1, len(src))
    if r > 3.2 or r < 0.2:
        return False
    words = out.split()
    return not (len(words) > 6 and max(words.count(w) for w in set(words)) > len(words) * 0.4)

_models = {}
def run(pair, texts):
    import torch
    from transformers import MarianMTModel, MarianTokenizer
    torch.set_num_threads(max(1, os.cpu_count() or 1))
    if pair not in _models:
        name = f"Helsinki-NLP/opus-mt-{pair}"
        _models[pair] = (MarianTokenizer.from_pretrained(name), MarianMTModel.from_pretrained(name).eval())
    tok, m = _models[pair]
    out = []
    for i in range(0, len(texts), 16):
        chunk = texts[i:i + 16]
        enc = tok(chunk, return_tensors="pt", padding=True, truncation=True, max_length=256)
        with torch.no_grad():
            gen = m.generate(**enc, num_beams=3, max_new_tokens=300)
        out += tok.batch_decode(gen, skip_special_tokens=True)
    return out

def translate(texts, src, dst):
    if src == dst or not texts:
        return texts
    prot = [protect(t) for t in texts]
    cur = [p[0] for p in prot]
    if src == "fr":
        cur = run("fr-en", cur)
    if dst != "en":
        cur = run("en-" + dst, cur)
    res = []
    for (p, keep), t, o in zip(prot, texts, cur):
        o = restore(o, keep).strip()
        res.append(o if sane(t, o) else t)
    return res

def main():
    news = json.load(open(NEWS, encoding="utf-8"))
    items = news.get("items", [])
    done = {}
    if os.path.exists(OUT):
        done = json.load(open(OUT, encoding="utf-8")).get("items", {})
    ids = {it["id"] for it in items}
    done = {k: v for k, v in done.items() if k in ids}           # on oublie les actus disparues
    todo = [it for it in items if it["id"] not in done][:MAX]
    t0 = time.time()
    for src in ("en", "fr"):
        group = [it for it in todo if lang_of(it.get("title", "") + " " + (it.get("summary") or "")) == src]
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
    out = {"generatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"), "items": done}
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
    print(f"{len(todo)} actus traduites en {time.time() - t0:.0f} s ; {len(done)} au total")

if __name__ == "__main__":
    main()
