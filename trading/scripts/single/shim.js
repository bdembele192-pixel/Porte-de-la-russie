/* Fichier unique : les adresses relatives (données, images, Vega, pages légales) sont servies par le site en ligne,
   mais la navigation dans l'appli (#/accueil, #/cours…) reste dans ce fichier. */
(function () {
  var BASE = "__LIVE__";
  if (location.href.indexOf(BASE) === 0) return;
  var skip = /^(?:[a-z][a-z0-9+.-]*:|#|\/\/)/i;
  var abs = function (u) { return (typeof u === "string" && u && !skip.test(u)) ? BASE + u.replace(/^\.?\//, "") : u; };
  window.MECHE_ABS = abs;
  var f = window.fetch;
  window.fetch = function (i, o) { return f.call(this, typeof i === "string" ? abs(i) : i, o); };
  function patch(C, prop) {
    if (!C) return;
    var d = Object.getOwnPropertyDescriptor(C.prototype, prop);
    if (!d || !d.set) return;
    Object.defineProperty(C.prototype, prop, { get: d.get, set: function (v) { d.set.call(this, abs(String(v))); }, configurable: true, enumerable: d.enumerable });
  }
  patch(window.HTMLScriptElement, "src"); patch(window.HTMLImageElement, "src"); patch(window.HTMLIFrameElement, "src");
  patch(window.HTMLSourceElement, "src"); patch(window.HTMLLinkElement, "href");
  var sa = Element.prototype.setAttribute;
  var isFile = function (v) { return /\.(html?|pdf|png|jpe?g|webp|svg|json|webmanifest)([?#]|$)/i.test(v); };
  Element.prototype.setAttribute = function (n, v) {
    var t = this.tagName;
    if (n === "src" || (n === "href" && (t !== "A" || isFile(String(v))))) v = abs(String(v));
    return sa.call(this, n, v);
  };
  function fix(el) {
    if (!el.getAttribute) return;
    var s = el.getAttribute("src");
    if (s && !skip.test(s)) sa.call(el, "src", abs(s));
    var h = el.getAttribute("href");
    if (h && !skip.test(h) && (el.tagName !== "A" || isFile(h))) sa.call(el, "href", abs(h));
  }
  new MutationObserver(function (ms) {
    ms.forEach(function (m) {
      m.addedNodes.forEach(function (n) {
        if (n.nodeType !== 1) return;
        fix(n);
        if (n.querySelectorAll) n.querySelectorAll("[src],a[href],link[href]").forEach(fix);
      });
    });
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
