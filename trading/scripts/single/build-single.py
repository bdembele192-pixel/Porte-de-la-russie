"""Construit un fichier HTML unique de l'appli (CSS, JS, traductions, 3D et image intégrés)."""
import re, base64, sys, pathlib
root = pathlib.Path(__file__).resolve().parents[2]
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "Meche.html")
LIVE = "https://bdembele192-pixel.github.io/Porte-de-la-russie/trading/"
html = (root / "index.html").read_text()
# Liens et ressources du balisage d'origine (manifeste, icônes, pages légales) : adresse du site en ligne.
# Les feuilles de style et scripts sont intégrés plus bas ; les liens « #/… » de l'appli restent dans le fichier.
html = re.sub(r'(\s(?:src|href))="(?!#|https?:|data:|mailto:|tel:|javascript:|css/|js/)([^"]+)"', lambda m: f'{m.group(1)}="{LIVE}{m.group(2)}"', html)
js_safe = lambda t: t.replace("</script", "<\\/script").replace("<!--", "<\\!--")
poster = "data:image/webp;base64," + base64.b64encode((root / "icons/hero-brain.webp").read_bytes()).decode()

def css(m):
    t = (root / m.group(1)).read_text()
    t = re.sub(r'url\((["\']?)(?!data:|https?:|#)\.\./', lambda k: f'url({k.group(1)}{LIVE}', t)
    return "<style>\n" + t + "\n</style>"
html = re.sub(r'<link rel="stylesheet" href="(css/[^"]+)">', css, html)

def js(m):
    src = m.group(1); t = (root / src).read_text()
    if src == "js/shell.js": t = t.replace('src="icons/hero-brain.webp"', f'src="{poster}"')
    extra = ""
    if src == "js/news.js" and (root / "data/news-i18n.json").exists():   # traductions des actus intégrées
        extra = "\n<script>\nwindow.NEWS_I18N_INLINE = " + js_safe((root / "data/news-i18n.json").read_text()) + ";\n</script>"
    if src == "js/i18n2.js":   # traductions chargées d'avance (sinon elles viendraient du site en ligne)
        for f in ["en", "ru", "zh", "en-plus", "ru-plus", "zh-plus", "ui-en", "ui-ru", "ui-zh"]:
            extra += "\n<script>\n" + js_safe((root / f"js/content/{f}.js").read_text()) + "\n</script>"
    if src == "js/hero3d.js":  # moteur 3D intégré : pas de téléchargement séparé
        three = js_safe((root / "js/vendor/three-hero-0.187.min.js").read_text() + "\n" + (root / "js/hero3d-folds.js").read_text())
        return "<script>\n" + three + "\n</script>\n<script>\n" + js_safe(t) + "\n</script>"
    return "<script>\n" + js_safe(t) + "\n</script>" + extra
html = re.sub(r'<script src="(js/[^"]+)"></script>', js, html)

# Adresses relatives (cours, actus, Vega…) : servies par le site en ligne ; CSP adaptée au fichier unique
shim = pathlib.Path(__file__).with_name("shim.js").read_text().replace("__LIVE__", LIVE)
html = html.replace("<head>", "<head>\n<script>\n" + shim + "\n</script>", 1)
def csp(m):
    c = m.group(1)
    o = "https://bdembele192-pixel.github.io"
    c = re.sub(r"(default-src|style-src|font-src|img-src|connect-src|frame-src|worker-src|manifest-src|media-src|base-uri|form-action) 'self'", lambda k: k.group(0) + " " + o, c)
    c = c.replace("script-src 'self'", f"script-src 'self' 'unsafe-inline' {o}")
    return f'content="{c}"'
html = re.sub(r'(?<=http-equiv="Content-Security-Policy" )content="([^"]+)"', csp, html)
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(html)
print(out, round(out.stat().st_size / 1e6, 2), "Mo", "scripts externes restants:", re.findall(r'<script src="js/[^"]+"', html))
