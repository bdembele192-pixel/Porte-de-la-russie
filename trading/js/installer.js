/* Page « Installer QUANTORA » (installer.html) : bouton d'installation quand le navigateur le permet,
   sinon les étapes adaptées au téléphone (iPhone, Android) ou à l'ordinateur. Quatre langues. */
(function () {
  const T = {
    en: { h1: "Install QUANTORA", lede: "Free, no app store, in 10 seconds. The app opens like a real application and works even on a weak connection.", go: "Install the app", done: "QUANTORA is installed. You will find it on your home screen.",
      "ios-h": "On iPhone or iPad", "ios-safari": "Open this page in Safari (not in Instagram, WhatsApp or Chrome), then:", "ios-1": "Tap the Share button", "ios-2": "Choose", "ios-k": "Add to Home Screen", "ios-3": "Tap \"Add\" at the top right.",
      "and-h": "On Android", "and-p": "If the button does not appear, open this page in Chrome, then:", "and-1": "Tap the menu", "and-2": "Choose", "and-k": "Install app", "and-or": "not \"Create shortcut\"", "and-3": "Confirm with \"Install\". QUANTORA then appears in your app menu like any other app.", "and-w": "To install from the browser, use Chrome: here it would only create a shortcut and the app would not reach your app menu.", "and-chrome": "Open in Chrome", apk: "Download the app (APK)", "apk-n": "Works on every Android phone from version 7, with or without Chrome. The app updates itself.", "apk-1": "Open the downloaded file. If the browser warns that this type of file can be harmful, tap \"Keep\".", "apk-2": "If Android asks, allow installing from this source. If Play Protect shows a warning, choose \"Install anyway\".", "apk-3": "Tap \"Install\". QUANTORA then appears in your app menu.", "and-alt": "Or install from Chrome",
      "pc-h": "On a computer", "pc-p": "In Chrome or Edge, click the install icon at the right of the address bar, or menu ⋮ → \"Install QUANTORA\".", qr: "To install it on your phone, scan this QR code with the camera.",
      open: "Open without installing", p1b: "Real prices", p1: "virtual money", p2b: "8 desks", p2: "from banking", p3b: "4 languages", free: "Educational simulator: the money is virtual, nothing is investment advice.", legal: "Terms of use and privacy" },
    ru: { h1: "Установи QUANTORA", lede: "Бесплатно, без магазина приложений, за 10 секунд. Открывается как настоящее приложение и работает даже при слабом интернете.", go: "Установить приложение", done: "QUANTORA установлена. Она на главном экране.",
      "ios-h": "На iPhone или iPad", "ios-safari": "Открой эту страницу в Safari (не в Instagram, WhatsApp или Chrome), затем:", "ios-1": "Нажми кнопку «Поделиться»", "ios-2": "Выбери", "ios-k": "На экран «Домой»", "ios-3": "Нажми «Добавить» вверху справа.",
      "and-h": "На Android", "and-p": "Если кнопки нет, открой эту страницу в Chrome, затем:", "and-1": "Нажми меню", "and-2": "Выбери", "and-k": "Установить приложение", "and-or": "а не «Создать ярлык»", "and-3": "Подтверди «Установить». QUANTORA появится в меню приложений, как и другие.", "and-w": "Чтобы установить через браузер, используй Chrome: здесь будет только ярлык, и приложения в меню не появится.", "and-chrome": "Открыть в Chrome", apk: "Скачать приложение (APK)", "apk-n": "Работает на любом телефоне Android 7 и новее, с Chrome или без него. Приложение обновляется само.", "apk-1": "Открой скачанный файл. Если браузер предупредит, что такой файл может быть опасен, нажми «Сохранить».", "apk-2": "Если Android попросит, разреши установку из этого источника. Если Play Protect покажет предупреждение, выбери «Всё равно установить».", "apk-3": "Нажми «Установить». QUANTORA появится в меню приложений.", "and-alt": "Или установить через Chrome",
      "pc-h": "На компьютере", "pc-p": "В Chrome или Edge нажми значок установки справа в адресной строке или меню ⋮ → «Установить QUANTORA».", qr: "Чтобы установить на телефон, отсканируй этот QR-код камерой.",
      open: "Открыть без установки", p1b: "Реальные цены", p1: "виртуальные деньги", p2b: "8 десков", p2: "как в банке", p3b: "4 языка", free: "Учебный симулятор: деньги виртуальные, это не инвестиционный совет.", legal: "Условия использования и конфиденциальность" },
    zh: { h1: "安装 QUANTORA", lede: "免费，无需应用商店，10 秒完成。像真正的应用一样打开，网络不好也能用。", go: "安装应用", done: "QUANTORA 已安装，可以在主屏幕上找到它。",
      "ios-h": "在 iPhone 或 iPad 上", "ios-safari": "用 Safari 打开本页（不要在 Instagram、WhatsApp 或 Chrome 里打开），然后：", "ios-1": "点击“分享”按钮", "ios-2": "选择", "ios-k": "添加到主屏幕", "ios-3": "点击右上角的“添加”。",
      "and-h": "在安卓手机上", "and-p": "如果没有出现按钮，请用 Chrome 打开本页，然后：", "and-1": "点击菜单", "and-2": "选择", "and-k": "安装应用", "and-or": "而不是“创建快捷方式”", "and-3": "点击“安装”确认。QUANTORA 会像其他应用一样出现在应用列表中。", "and-w": "要通过浏览器安装，请使用 Chrome：在这里只会创建快捷方式，不会出现在应用列表里。", "and-chrome": "在 Chrome 中打开", apk: "下载应用（APK）", "apk-n": "适用于所有 Android 7 及以上的手机，有没有 Chrome 都可以。应用会自动更新。", "apk-1": "打开下载好的文件。如果浏览器提示此类文件可能有风险，请点击“保留”。", "apk-2": "如果安卓提示，请允许从此来源安装。如果 Play Protect 弹出警告，请选择“仍然安装”。", "apk-3": "点击“安装”。QUANTORA 会出现在应用列表中。", "and-alt": "或者通过 Chrome 安装",
      "pc-h": "在电脑上", "pc-p": "在 Chrome 或 Edge 中，点击地址栏右侧的安装图标，或菜单 ⋮ →“安装 QUANTORA”。", qr: "用手机相机扫描此二维码，即可在手机上安装。",
      open: "不安装，直接打开", p1b: "真实价格", p1: "虚拟资金", p2b: "8 个交易台", p2: "银行实战", p3b: "4 种语言", free: "教育模拟器：资金是虚拟的，不构成任何投资建议。", legal: "使用条款与隐私政策" }
  };
  const FR = {};
  document.querySelectorAll("[data-t]").forEach(e => { FR[e.dataset.t] = e.textContent; });
  function lang(l) {
    const d = T[l] || {};
    document.querySelectorAll("[data-t]").forEach(e => { e.textContent = d[e.dataset.t] || FR[e.dataset.t]; });
    document.documentElement.lang = l;
    document.querySelectorAll(".langs button").forEach(b => b.classList.toggle("on", b.dataset.l === l));
    try { localStorage.setItem("installer-lang", l); } catch (e) { /* stockage bloqué */ }
  }
  let saved = null; try { saved = localStorage.getItem("installer-lang"); } catch (e) { saved = null; }
  const nav = (navigator.language || "fr").slice(0, 2);
  lang(saved || (["en", "ru", "zh"].includes(nav) ? nav : "fr"));
  document.querySelectorAll(".langs button").forEach(b => b.onclick = () => lang(b.dataset.l));

  // Quel appareil ?
  const ua = navigator.userAgent || "";
  const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const android = /Android/.test(ua);
  const os = ios ? "ios" : android ? "android" : "desktop";
  document.querySelectorAll(`[data-os="${os}"]`).forEach(e => e.classList.add("show"));
  const safari = ios && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|Instagram|FBAN|FBAV|WhatsApp/.test(ua);
  if (ios && safari) { const p = document.getElementById("ios-safari"); if (p) p.style.display = "none"; }

  // Sur Android, seul Chrome installe une vraie application (menu d'applications). Les autres navigateurs
  // (Yandex, Samsung, Xiaomi, Opera, Firefox) et les navigateurs intégrés (Instagram, WhatsApp) créent un simple raccourci.
  if (android) {
    const chrome = /Chrome\/\d/.test(ua) && !/; wv\)|SamsungBrowser|YaBrowser|Yowser|MiuiBrowser|UCBrowser|OPR\/|OPT\/|EdgA|Firefox|DuckDuckGo|Instagram|FBAN|FBAV|WhatsApp|GSA\//.test(ua);
    if (!chrome) {
      const w = document.getElementById("and-browser"), a = document.getElementById("and-chrome");
      if (w && a) {
        w.hidden = false;
        a.href = "intent://" + location.host + location.pathname + location.search + "#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=" + encodeURIComponent(location.href) + ";end";
      }
    }
  }

  const standalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true || /QUANTORA-Android/.test(ua);
  const go = document.getElementById("go"), done = document.getElementById("done");
  if (standalone) { done.hidden = false; location.replace("index.html#/home"); return; }

  // Le service worker rend l'app installable et utilisable hors connexion
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => { /* navigateur sans service worker */ });
  let deferred = null;
  window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferred = e; go.hidden = false; });
  go.onclick = async () => {
    if (!deferred) return;
    deferred.prompt();
    const r = await deferred.userChoice.catch(() => null);
    deferred = null; go.hidden = true;
    if (r && r.outcome === "accepted") done.hidden = false;
  };
  window.addEventListener("appinstalled", () => { go.hidden = true; done.hidden = false; });
})();
