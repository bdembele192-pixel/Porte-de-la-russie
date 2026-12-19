package com.quantora.app;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.util.Base64;
import android.webkit.CookieManager;
import android.webkit.URLUtil;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import org.json.JSONObject;

import java.io.OutputStream;
import java.util.Locale;

/**
 * QUANTORA pour Android : une fenêtre sur le site, sans barre d'adresse.
 *
 * - L'app charge toujours la dernière version du site : pas besoin de refaire l'APK à chaque mise à jour.
 * - Seules les pages du site restent dans l'app. Tout autre lien s'ouvre dans le navigateur ou l'app concernée.
 * - Aucune passerelle JavaScript : la page web ne peut pas appeler le code Android.
 */
public class MainActivity extends Activity {

    /** Adresse de départ de l'app. */
    private static final String START = "https://bdembele192-pixel.github.io/Porte-de-la-russie/trading/index.html#/home";
    /** Sites qui restent dans l'app (hôte + début du chemin). À mettre à jour si le site change d'adresse. */
    private static final String[] HOSTS = { "bdembele192-pixel.github.io" };
    private static final String PATH_PREFIX = "/Porte-de-la-russie/";
    private static final String OFFLINE = "file:///android_asset/offline.html";

    private static final int REQ_FILE = 1;
    private static final int REQ_SAVE = 2;

    private WebView web;
    private ValueCallback<Uri[]> fileCallback;
    private byte[] pendingBytes;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        setContentView(web);
        setup(web);
        if (state != null && web.restoreState(state) != null) return;
        web.loadUrl(START);
    }

    private void setup(WebView w) {
        WebSettings s = w.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setSupportMultipleWindows(false);
        s.setJavaScriptCanOpenWindowsAutomatically(false);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        if (android.os.Build.VERSION.SDK_INT >= 26) s.setSafeBrowsingEnabled(true);
        // Le site reconnaît ainsi l'app (par exemple pour masquer « Installer l'app »)
        String version = "1.0";
        try {
            version = getPackageManager().getPackageInfo(getPackageName(), 0).versionName;
        } catch (Exception e) {
            // on garde la valeur par défaut
        }
        s.setUserAgentString(s.getUserAgentString() + " QUANTORA-Android/" + version);
        CookieManager.getInstance().setAcceptThirdPartyCookies(w, false);

        w.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return route(r.getUrl());
            }

            @Override
            public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                // Pas de connexion et rien en cache : page simple avec un bouton « Réessayer »
                if (r.isForMainFrame() && !OFFLINE.equals(r.getUrl().toString())) v.loadUrl(OFFLINE);
            }

            @Override
            public boolean onRenderProcessGone(WebView v, android.webkit.RenderProcessGoneDetail d) {
                // Le moteur web a été arrêté par Android (manque de mémoire) : on repart proprement
                recreate();
                return true;
            }
        });

        w.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = cb;
                try {
                    startActivityForResult(p.createIntent(), REQ_FILE);
                } catch (ActivityNotFoundException e) {
                    fileCallback = null;
                    return false;
                }
                return true;
            }
        });

        w.setDownloadListener((url, userAgent, contentDisposition, mime, length) -> {
            if (url.startsWith("blob:")) saveBlob(url, URLUtil.guessFileName(url, contentDisposition, mime), mime);
            else external(Uri.parse(url));
        });
    }

    /** true = on bloque ici (et on a éventuellement ouvert ailleurs), false = la page se charge dans l'app. */
    private boolean route(Uri u) {
        String scheme = u.getScheme();
        if (scheme == null) return true;
        scheme = scheme.toLowerCase(Locale.ROOT);
        if (scheme.equals("blob") || scheme.equals("about")) return false;
        if (scheme.equals("file")) return !OFFLINE.equals(u.toString());
        if (isInternal(u)) return false;
        external(u);
        return true;
    }

    private static boolean isInternal(Uri u) {
        if (!"https".equalsIgnoreCase(u.getScheme())) return false;
        String host = u.getHost();
        String path = u.getPath() == null ? "" : u.getPath();
        if (host == null || !path.startsWith(PATH_PREFIX)) return false;
        for (String h : HOSTS) if (h.equalsIgnoreCase(host)) return true;
        return false;
    }

    /** Ouvre un lien hors de l'app : navigateur, WhatsApp, Telegram, téléphone, courriel. */
    private void external(Uri u) {
        String scheme = u.getScheme() == null ? "" : u.getScheme().toLowerCase(Locale.ROOT);
        switch (scheme) {
            case "http": case "https": case "mailto": case "tel": case "sms": case "smsto": case "tg": case "whatsapp": case "geo":
                break;
            default:
                return; // intent:, javascript:, content: et le reste : jamais
        }
        try {
            Intent i = new Intent(Intent.ACTION_VIEW, u);
            i.addCategory(Intent.CATEGORY_BROWSABLE);
            startActivity(i);
        } catch (ActivityNotFoundException | SecurityException e) {
            // aucune app pour ce lien : on ne fait rien
        }
    }

    /** Les exports de l'app (journal CSV, progression JSON) sont des fichiers « blob » : on les lit puis on laisse choisir où les enregistrer. */
    private void saveBlob(String url, String name, String mime) {
        final String type = (mime == null || mime.isEmpty()) ? "application/octet-stream" : mime;
        String js = "(function(){try{var x=new XMLHttpRequest();x.open('GET'," + JSONObject.quote(url)
                + ",false);x.overrideMimeType('text/plain; charset=x-user-defined');x.send();var t=x.responseText,n=t.length,o=new Array(n);"
                + "for(var i=0;i<n;i++)o[i]=String.fromCharCode(t.charCodeAt(i)&255);return btoa(o.join(''));}catch(e){return '';}})()";
        web.evaluateJavascript(js, value -> {
            String b64 = value == null ? "" : value.replace("\"", "");
            if (b64.isEmpty() || b64.equals("null")) {
                Toast.makeText(this, R.string.save_failed, Toast.LENGTH_SHORT).show();
                return;
            }
            pendingBytes = Base64.decode(b64, Base64.DEFAULT);
            Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
            i.addCategory(Intent.CATEGORY_OPENABLE);
            i.setType(type);
            i.putExtra(Intent.EXTRA_TITLE, name);
            try {
                startActivityForResult(i, REQ_SAVE);
            } catch (ActivityNotFoundException e) {
                pendingBytes = null;
                Toast.makeText(this, R.string.save_failed, Toast.LENGTH_SHORT).show();
            }
        });
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req == REQ_FILE) {
            if (fileCallback != null) {
                fileCallback.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(res, data));
                fileCallback = null;
            }
        } else if (req == REQ_SAVE) {
            byte[] bytes = pendingBytes;
            pendingBytes = null;
            if (res != RESULT_OK || data == null || data.getData() == null || bytes == null) return;
            try (OutputStream os = getContentResolver().openOutputStream(data.getData())) {
                if (os == null) throw new java.io.IOException("flux vide");
                os.write(bytes);
                Toast.makeText(this, R.string.saved, Toast.LENGTH_SHORT).show();
            } catch (Exception e) {
                Toast.makeText(this, R.string.save_failed, Toast.LENGTH_SHORT).show();
            }
        }
    }

    @Override
    public void onBackPressed() {
        if (web != null && web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    protected void onPause() {
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onDestroy() {
        if (web != null) {
            web.stopLoading();
            web.destroy();
        }
        super.onDestroy();
    }
}
