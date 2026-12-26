/* Édition Russie (adresse « ru/ » ou « ?ed=ru »). Sans ce paramètre, ce fichier ne fait rien.
   · Données : Bourse de Moscou et Banque de Russie (data/ru.json, écrit par scripts/fetch-ru.mjs ; lecture directe si le navigateur l'accepte).
   · Contenu : module et unité de quiz « Российский рынок », textes d'Afrique de l'Ouest remplacés, missions sensibles retirées.
   · Tarifs en roubles, particuliers et organisations. Ni compte, ni paiement, ni trading réel dans cette édition.
   Faits vérifiés le 26 décembre 2026 : cbr.ru (taux, loi sur les cryptomonnaies), Bourse de Moscou (séances), règles ИИС-3. */
window.M = window.M || {};
(function () {
  if (!M.RU) return;
  const TEL = ["+7 980 850 81 00", "+79808508100"];

  // ---------- 1. Contenu ----------
  const course = {
    id: "russie", emoji: "🏛️", title: "Российский рынок: Мосбиржа, ИИС и рубль", sub: "Акции, ОФЗ, ключевая ставка, налоги, криптовалюта по новому закону и защита от мошенников.", level: "Обязательно", mins: 12,
    lessons: [
      { h: "Московская биржа", body: `<p><b>Московская биржа</b>: главная площадка страны для акций, облигаций, валюты и срочных контрактов. Частный инвестор торгует на ней не напрямую, а через брокера с лицензией Банка России.</p>
<p>Два главных индекса построены на одной корзине акций: <b>индекс МосБиржи (IMOEX)</b> считается в рублях, <b>индекс РТС (RTSI)</b> в долларах. Поэтому, если рубль слабеет, РТС отстаёт от IMOEX.</p>
<p>С 14 сентября 2026 года в будни торги акциями идут по московскому времени так: утренняя сессия 6:50–9:00, основная 9:00–19:00, вечерняя 19:00–23:50. Больше всего сделок в основную сессию: там уже [[spread|спред]] и выше [[liquidite|ликвидность]].</p>` },
      { h: "Как купить акцию: брокер и ИИС-3", body: `<ol><li>Проверь лицензию брокера в справочнике финансовых организаций на сайте <b>cbr.ru</b>.</li><li>Открой брокерский счёт или <b>ИИС-3</b>.</li><li>Для сложных инструментов пройди тестирование: оно обязательно для неквалифицированных инвесторов.</li><li>Выставляй [[ordre-limite|лимитную заявку]], особенно в менее ликвидных бумагах.</li></ol>
<p><b>ИИС-3</b> даёт две льготы: вычет на взносы (с суммы до 400 000 ₽ в год, то есть до 52 000 ₽ при ставке НДФЛ 13 %) и освобождение дохода от налога в пределах 30 млн ₽. Условие: счёт, открытый в 2024–2026 годах, нельзя закрывать 5 лет. Дивиденды облагаются налогом и на ИИС.</p>` },
      { h: "Ключевая ставка и ОФЗ", body: `<p>18 декабря 2026 года Банк России сохранил <b>ключевую ставку на уровне 14 %</b>. Следующее заседание назначено на 12 февраля 2027 года. Ставка влияет на вклады, кредиты и цены облигаций.</p>
<p><b>ОФЗ</b>: облигации федерального займа, то есть долг государства. Правило простое: ставка растёт, цена уже выпущенных [[obligation|облигаций]] с постоянным купоном падает, и наоборот. Чем дольше срок, тем сильнее колебания.</p>
<p>Пример: купон 100 ₽ в год при цене 1 000 ₽ даёт 10 %. Если рынок теперь требует 12,5 %, бессрочная бумага с таким купоном стоила бы 800 ₽.</p>` },
      { h: "Рубль и валютный риск", body: `<p>Криптовалюта и американские акции в приложении котируются в долларах. Для инвестора с рублёвыми доходами это два риска сразу: цена самого актива и курс доллара к рублю.</p>
<p>Пример: актив вырос на 10 % в долларах, а доллар подешевел к рублю на 8 %. Итог в рублях: 1,10 × 0,92 = 1,012, то есть всего +1,2 %.</p>
<p>У экспортёров (нефть, металлы, удобрения) выручка часто в валюте: слабый рубль им обычно помогает, импортёрам мешает.</p>` },
      { h: "Криптовалюта: правила с 1 сентября 2026 года", body: `<p>Обращение криптовалют в России теперь регулирует закон. Основное для частного лица:</p><ul><li>неквалифицированный инвестор после тестирования может покупать только самые ликвидные криптовалюты, <b>не более 300 000 ₽ в год через одного посредника</b>;</li><li>квалифицированный тоже проходит тест, но лимита по сумме у него нет;</li><li>расплачиваться криптовалютой внутри страны по-прежнему <b>запрещено</b>;</li><li>до 1 июля 2027 года действует переходный период: участники рынка получают лицензии.</li></ul>
<p>В QUANTORA криптовалюта нужна только для тренировки на виртуальные деньги.</p>` },
      { h: "Как не попасть к мошенникам", body: `<ul><li><b>«Гарантированная» доходность</b>, например 30 % в месяц, – признак [[ponzi|финансовой пирамиды]].</li><li><b>Звонок «из службы безопасности» или «от брокера»</b> с просьбой перевести деньги на «безопасный счёт».</li><li><b>Бонус за друзей</b> важнее самого продукта: платят из взносов новичков.</li><li><b>Перевод на карту частного лица</b>, чтобы «пополнить брокерский счёт».</li></ul>
<p>Две проверки за минуту на <b>cbr.ru</b>: есть ли у компании лицензия и нет ли её в списке компаний с признаками нелегальной деятельности. Если деньги уже ушли, сразу сообщи банку и в полицию.</p>` }
    ],
    key: ["IMOEX в рублях, РТС в долларах, корзина одна", "Доступ только через брокера с лицензией Банка России", "ИИС-3: вычет до 400 000 ₽ взносов в год, срок от 5 лет", "Ставка растёт, цены облигаций падают"],
    quiz: [
      { q: "Чем индекс РТС отличается от индекса МосБиржи?", o: ["Другим набором акций", "Расчётом в долларах", "В нём только банки"], a: 1, why: "Корзина та же, но РТС считается в долларах, поэтому на него влияет курс рубля." },
      { q: "Банк России повышает ключевую ставку. Что обычно происходит с ценой ОФЗ с постоянным купоном?", o: ["Растёт", "Падает", "Не меняется"], a: 1, why: "Новые выпуски дают больше, поэтому старые должны подешеветь." },
      { q: "Сколько криптовалюты в год может купить неквалифицированный инвестор через одного посредника?", o: ["Без ограничений", "До 300 000 ₽", "До 3 000 000 ₽"], a: 1, why: "И только после тестирования, только самые ликвидные криптовалюты." }
    ],
    try: "quiz"
  };
  const unit = { id: "u10r", e: "🏛️", t: "Российский рынок", sub: "Мосбиржа, ИИС-3, ОФЗ, рубль", gen: ["fcfa"], q: [
    { t: "mcq", q: "Индекс МосБиржи рассчитывается в…", o: ["Рублях", "Долларах", "Юанях"], a: 0, e: "В рублях. В долларах считается индекс РТС." },
    { t: "mcq", q: "Кто выдаёт лицензию брокеру в России?", o: ["Московская биржа", "Банк России", "Минфин"], a: 1, e: "Лицензию можно проверить на cbr.ru." },
    { t: "num", q: "Максимальный вычет на взносы по ИИС-3 за год при НДФЛ 13 %: 400 000 ₽ × 13 % = ?", a: 52000, tol: 1, u: "₽", e: "400 000 × 0,13 = 52 000 ₽." },
    { t: "tf", q: "На ИИС-3 дивиденды не облагаются налогом.", a: false, e: "Налог на дивиденды удерживается и на ИИС." },
    { t: "mcq", q: "Ключевая ставка снижается. Цена длинных ОФЗ с постоянным купоном обычно…", o: ["Растёт", "Падает", "Обнуляется"], a: 0, e: "Старый, более высокий купон становится привлекательнее." },
    { t: "mcq", q: "Тебе обещают удвоить 50 000 ₽ за неделю и просят перевод на карту частного лица. Это…", o: ["Мошенничество", "ОФЗ", "ИИС-3"], a: 0, e: "Нереальная доходность и платёж частному лицу: мошенничество." },
    { t: "fill", q: "Облигации, которые выпускает Минфин России, сокращённо называются ___.", o: ["ОФЗ", "ИИС", "ПИФ"], a: 0, e: "Облигации федерального займа." },
    { t: "tf", q: "Покупая биткоин с рублёвого дохода, ты зависишь и от курса доллара.", a: true, e: "BTC котируется в долларах, поэтому курс рубля добавляет риск." }
  ] };
  const swap = (list, id, x) => { const i = (list || []).findIndex(y => y.id === id); if (i > -1) list.splice(i, 1, x); };
  swap(M.COURSES, "afrique", course); swap(M.QUIZ_UNITS, "u10", unit);
  if (M.IC && M.IC.course) M.IC.course.russie = "bank";
  // Missions retirées de cette édition (sujets militaires, sociétés soumises à mention légale en Russie)
  const OUT = ["ukraine22", "goldwar22", "libra19", "iran24", "iran25", "goldoct23"];
  M.MISSIONS = M.MISSIONS.filter(m => !OUT.includes(m.id));
  M.MISSIONS.forEach(m => { if (m.id === "parity22") m.teaser = "Une crise énergétique frappe l'Europe. La Fed monte ses taux bien plus vite que la BCE."; });
  ["brvm", "uemoa", "bceao", "fcfa", "sgi", "amf-umoa"].forEach(k => { if (M.GLOSSARY) delete M.GLOSSARY[k]; });
  Object.assign(M.GLOSSARY || {}, {
    moex: { t: "Мосбиржа", d: "Московская биржа – главная площадка России для акций, облигаций, валюты и срочных контрактов." },
    "iis-3": { t: "ИИС-3", d: "Индивидуальный инвестиционный счёт с налоговыми льготами на взносы и на доход. Срок от 5 лет для счетов 2024–2026 годов." },
    ofz: { t: "ОФЗ", d: "Облигации федерального займа: государственный долг, который выпускает Минфин России." },
    "cle-ru": { t: "Ключевая ставка", d: "Главная ставка Банка России. От неё зависят ставки по вкладам, кредитам и цены облигаций." }
  });
  if (M.KB) for (let i = M.KB.length - 1; i >= 0; i--) if (/mobile money|OHADA|Afrique|BCEAO|\(Banque africaine|UEMOA|SGI|BRVM/i.test(M.KB[i].t)) M.KB.splice(i, 1);

  // Textes russes existants : remplacements sûrs, appliqués après chargement des dictionnaires
  const REP = [
    [/«1J»/g, "«1Д»"],
    [/Импортёр из Бамако/g, "Импортёр из Челябинска"], [/счёт в франках КФА/g, "счёт в рублях"], [/У банка в Дакаре есть франки КФА/g, "У банка есть рубли"], [/меняет франки на доллары/g, "меняет рубли на доллары"],
    [/<p>Франк КФА привязан к евро \(1 € = 655,957 F\)[^<]*<\/p>/g, "<p>Для рубля разница ставок гораздо больше: при ключевой ставке 14 % доллар на срок стоит заметно дороже, чем сегодня.</p>"],
    [/компания из Бамако/g, "компания из Челябинска"], [/(818 468|300 000) F/g, "$1 ₽"], [/бумаги на BRVM/g, "акции второго эшелона"],
    [/западноафриканского телеком/g, "телеком"], [/в Западной Африке она выше/g, "на развивающихся рынках она выше"], [/малийского импортёра/g, "российского импортёра"],
    [/риск EUR\/USD \(а значит, и франк КФА\/USD\)/g, "риск курса доллара к рублю"], [/В UEMOA их применяет BCEAO/g, "В России их применяет Банк России"],
    [/ Facebook только что переименовался в Meta\./g, ""], [/TikTok, Instagram или Telegram/g, "социальных сетях"],
    [/Лондон<\/b>: самая активная сессия \(по Гринвичу, то есть по времени Мали\)/g, "Лондон</b>: самая активная сессия (по Москве примерно с 11:00)"],
    [/франков КФА|франка КФА|франк КФА/g, "₽"], [/WhatsApp\/Instagram/g, "мессенджере"], [/в Instagram/g, "в мессенджере"],
    [/BRVM (и|&) (UEMOA|ЗАЭВС)/g, "российский рынок"], [/акция BRVM/g, "акция малой компании"],
    [/BRVM: brvm\.org, цены? (за )?сесси[ияю]/g, "Мосбиржа: moex.com, с задержкой 15 мин"], [/BRVM/g, "Мосбиржа"],
    [/\(включая FCFA\)/g, "(включая рубль)"], [/UEMOA|ЗАЭВС/g, "Россия"], [/Orange Money/g, "СБП"], [/FCFA/g, "₽"]
  ];
  REP.unshift([/По Sonatel \(малоликвидная бумага\)/g, "По малоликвидной акции"], [/Sonatel/g, "Акция второго эшелона"]);
  REP.unshift(
    // Exemples en euros et textes propres à la France : remplacés par la Russie
    [/Твой стоп стоит на 100 €\. Рынок открывается сразу на 92 €/g, "Твой стоп стоит на 100 ₽. Рынок открывается сразу на 92 ₽"], [/По 100 €, это гарантировано/g, "По 100 ₽, это гарантировано"], [/Около 92 €/g, "Около 92 ₽"],
    [/У тебя меньше 1 000 €/g, "У тебя меньше 100 000 ₽"], [/капитал 500 €/g, "капитал 50 000 ₽"], [/за 99 €/g, "за 9 900 ₽"], [/Пробуешь с 1 000 €/g, "Пробуешь со 100 000 ₽"], [/Пробуешь со 100 €/g, "Пробуешь с 10 000 ₽"],
    [/с каждого проданного евро остаётся 20 центов/g, "с каждых 100 ₽ выручки остаётся 20 ₽"], [/Пример: акция стоит 100 €\. Ты покупаешь колл со страйком 105 и экспирацией через месяц за 2 €\. Если акция закончит на 115 €, твой колл стоит 10 €/g, "Пример: акция стоит 1 000 ₽. Ты покупаешь колл со страйком 1 050 и экспирацией через месяц за 20 ₽. Если акция закончит на 1 150 ₽, твой колл стоит 100 ₽"],
    [/\(115 − 105\): \+400 %\. Если ниже 105 € – он стоит 0: ты теряешь свои 2 €/g, "(1 150 − 1 050): +400 %. Если ниже 1 050 ₽ – он стоит 0: ты теряешь свои 20 ₽"], [/«этот колл стоит 2 €»/g, "«этот колл стоит 20 ₽»"],
    [/примерно на 0,5 €, когда акция дорожает на 1 €/g, "примерно на 0,5 ₽, когда акция дорожает на 1 ₽"], [/CAC 40, S&P 500, Nasdaq 100\./g, "индекс МосБиржи, S&P 500, Nasdaq 100."], [/от нескольких евро в месяц/g, "от нескольких сотен рублей в месяц"],
    [/твой лонг по BTC в Париже/g, "твой лонг по BTC в Москве"], [/стал взрывно популярен у молодых европейских инвесторов/g, "стал очень популярен у молодых инвесторов"],
    [/<p>Во Франции коммерческое продвижение финансовых продуктов блогерами регулирует закон 2023 года:[^.]*\./g, "<p>В России реклама финансовых услуг подчиняется закону «О рекламе»: обещать гарантированную доходность нельзя, а реклама в интернете должна быть помечена."],
    [/1 000 000 F/g, "100 000 ₽"], [/200 000 F/g, "20 000 ₽"], [/250 000 F/g, "25 000 ₽"], [/\(200 000 \+ 250 000\) \/ 1 000 000/g, "(20 000 + 25 000) / 100 000"],
    [/проверь реестры \[\[amf\|AMF\]\]/g, "проверь справочник Банка России"], [/В TikTok, Instagram или Telegram многие/g, "В социальных сетях многие"]
  );
  const REEL = {   // module « reel » : passage au réel, version Russie
    0: ["Чек-лист перед первым пополнением счёта", `<ol>
<li>Есть ли у компании лицензия? Проверь её в справочнике финансовых организаций на cbr.ru, а также в списке компаний с признаками нелегальной деятельности.</li>
<li>Криптовалюта: только через посредника, который работает по российскому закону, и только после тестирования.</li>
<li>Требует ли площадка [[kyc|KYC]]? Если нет → беги.</li>
<li>Легко ли вывести деньги? Проверь на небольшой сумме.</li>
<li>Комиссии: брокера, биржи, депозитария, [[spread|спред]], обмен валюты, вывод.</li>
</ol>`],
    2: ["Налоги в России: основы", `<p>Доход от продажи ценных бумаг, купоны и дивиденды облагаются НДФЛ. Для налоговых резидентов в 2026 году ставка 13 % с суммы до 2,4 млн ₽ в год и 15 % с превышения. Обычно брокер сам считает и удерживает налог.</p>
<p>Что снижает налог: [[pea|ИИС-3]], перенос убытков прошлых лет, льгота за владение бумагами больше трёх лет. Для дохода от криптовалюты правила свои: декларацию, как правило, подаёт сам инвестор.</p>
<p>⚠️ Правила меняются почти каждый год: перед подачей декларации сверься с nalog.gov.ru или со специалистом.</p>`]
  };
  const fix = s => REP.reduce((a, [r, v]) => a.replace(r, v), s);
  const deep = o => { for (const k in o) { if (typeof o[k] === "string") o[k] = fix(o[k]); else if (o[k] && typeof o[k] === "object") deep(o[k]); } };
  const FX = {   // module « change » : l'importateur est russe
    lessons: { 0: ["Рубль и доллар", "<p>Многие покупки оплачиваются в валюте: оборудование, электроника, комплектующие. Когда доллар дорожает, для российского импортёра растёт счёт в рублях.</p>\n<p>Пример: импортёр должен заплатить 100 000 $ через 3 месяца. При курсе 80 ₽ это 8 млн ₽. Если курс станет 88 ₽, тот же счёт обойдётся в 8,8 млн ₽: на 800 000 ₽ больше, хотя никто не ошибся.</p>"] },
    key0: "Импортёр платит в валюте: его риск – рост доллара к рублю",
    q0: ["Российский импортёр платит в долларах через 3 месяца. Какое движение ему вредит?", ["Рубль слабеет к доллару", "Рубль укрепляется", "Курс не меняется"], "Если рубль слабеет, на те же доллары нужно больше рублей."]
  };
  M.ruText = function (full) {
    const T = M.CONTENT_I18N && M.CONTENT_I18N.ru;
    if (full && T && !T.__ru) {
      Object.values(T.c || {}).forEach(c => {
        if (!c.lessons || !JSON.stringify(c).includes("Малийский импортёр")) return;
        c.sub = c.sub.replace("малийского", "российского"); const i = c.lessons.findIndex(l => l && /Франк КФА, евро/.test(l[0])); if (i > -1) c.lessons[i] = FX.lessons[0];
        c.lessons.forEach(l => { if (l) l[1] = l[1].replace(/<p>В Мали и в UEMOA эти продукты предлагают коммерческие банки под надзором \[\[bceao\|BCEAO\]\]\./, "<p>В России такие продукты предлагают банки под надзором Банка России."); });
        c.key[0] = FX.key0; c.quiz[0] = FX.q0;
      });
      Object.values(T.q || {}).forEach(u => (u.q || []).forEach((x, i) => { if (x && /Малийский импортёр/.test(x[0])) u.q[i] = ["Российский импортёр платит в долларах. Главный риск…", ["Ослабление рубля к доллару", "Цена золота", "Индекс РТС"], "Если рубль слабеет, счёт в рублях растёт."]; }));
      const re = T.c && T.c.reel; if (re && re.lessons) { Object.keys(REEL).forEach(i => { re.lessons[i] = REEL[i]; }); re.key[0] = "Проверь лицензию на cbr.ru до любого пополнения"; }
      if (T.g) { T.g.amf = ["Банк России", "Центральный банк и финансовый регулятор. Выдаёт лицензии брокерам и ведёт список компаний с признаками нелегальной деятельности: проверяй его на cbr.ru перед любым пополнением."];
        T.g.pea = ["ИИС-3 и брокерский счёт", "ИИС-3 даёт налоговые льготы, если держать счёт не меньше 5 лет (для открытых в 2024–2026 годах). Обычный брокерский счёт открывают и закрывают в любой момент, но без этих льгот."]; }
      const sw = T.c && T.c["dk-swap"]; if (sw && sw.quiz && sw.quiz[3]) sw.quiz[3] = ["Рублёвая ставка выше долларовой. Почему доллар на срок стоит дороже, чем сегодня?", ["Из-за разницы ставок двух валют", "Банк предсказывает рост курса", "Из-за цены нефти"], "Форвардный курс следует из паритета ставок, а не из прогноза."];
      if (T.m && T.m.parity22) T.m.parity22.teaser = "Энергетический кризис бьёт по Европе. ФРС поднимает ставки намного быстрее ЕЦБ.";
      OUT.forEach(k => { if (T.m) delete T.m[k]; });
      deep(T); Object.defineProperty(T, "__ru", { value: true });
    }
    const TP = M.I18N_TPL && M.I18N_TPL.ru; if (TP && !TP.__ru) { TP.unshift(...M.RU_TPL); Object.defineProperty(TP, "__ru", { value: true }); }
    const A = M.I18N_AUTO && M.I18N_AUTO.ru; if (A && !A.__ru) { deep(A); Object.assign(A, DESK); Object.defineProperty(A, "__ru", { value: true }); }
    const K = M.I18N_DESK && M.I18N_DESK.ru; if (K && !K.__ru) { deep(K); Object.assign(K, DESK); Object.defineProperty(K, "__ru", { value: true }); }
  };
  const DESK = {
    "Pars d'un modèle (Trésor US, OAT, emprunt UEMOA...) puis modifie le coupon, l'échéance ou le rendement. Tout se recalcule aussitôt.": "Начни с шаблона (казначейская облигация США, французская OAT, ОФЗ...), затем измени купон, срок или доходность. Всё сразу пересчитывается.",
    "Emprunt d'État UEMOA # ans": "ОФЗ, # лет (пример)", "Emprunts d'État UEMOA": "ОФЗ", "État UEMOA # ans": "ОФЗ, # лет", "État UEMOA # ans : −#": "ОФЗ, # лет: −#", "UEMOA (emprunts d'État)": "Россия (ОФЗ, пример)", "États UEMOA": "ОФЗ",
    "États UEMOA : # pt": "ОФЗ: # п.п.", "États UEMOA : +# pt": "ОФЗ: +# п.п.", "États UEMOA : −# pt": "ОФЗ: −# п.п.", "Nominal Emprunt d'État UEMOA # ans": "Номинал: ОФЗ, # лет",
    "Actions BRVM": "Российские акции", "BRVM": "Акции РФ", "BRVM : # pt": "Акции РФ: # п.п.", "BRVM : +# pt": "Акции РФ: +# п.п.", "BRVM : −# pt": "Акции РФ: −# п.п.", "BRVM Composite": "Индекс МосБиржи", "Montant BRVM Composite": "Сумма: индекс МосБиржи",
    "Investisseur UEMOA": "Российский инвестор", "Le profil « Investisseur UEMOA » donne une place aux actions de la BRVM et aux emprunts d'État de la zone, en francs CFA.": "Профиль «Российский инвестор» отводит место российским акциям и ОФЗ.",
    "Sonatel": "Акция второго эшелона", "Sonatel (BRVM, peu liquide)": "Акция второго эшелона (пример)", "Sonatel sans casse": "Неликвид без потерь", "Sur Sonatel (peu liquide), exécute tout l'ordre pour un coût inférieur à # pb.": "На малоликвидной акции исполни весь ордер с издержками ниже # б. п.",
    "Sur une valeur peu liquide comme celles de la BRVM, l'écart entre acheteurs et vendeurs est plus large et le carnet plus mince : chaque morceau coûte plus cher.": "У малоликвидной акции спред шире, а стакан тоньше: каждая часть обходится дороже.",
    "PME de distribution (Bamako)": "Торговая компания (Челябинск)", "Montant demandé (FCFA)": "Запрошенная сумма (₽)", "FCFA": "₽",
    "Les dossiers types sont fictifs mais réalistes pour l'Afrique de l'Ouest. Tous les montants sont en francs CFA. Pour une entreprise, le revenu mensuel est l'excédent brut d'exploitation (EBE) : ce que l'activité dégage avant de payer les banques.": "Заявки вымышленные, суммы в рублях. Для компании ежемесячный доход: это EBITDA, то есть то, что бизнес зарабатывает до платежей банкам.",
    "USD/XOF": "USD/RUB", "USD/XOF comptant": "USD/RUB спот", "Montant en XOF": "Сумма в рублях", "Taux XOF (%)": "Ставка по рублю (%)", "XOF · taux BCEAO": "RUB · ключевая ставка", "# XOF": "# RUB", "+# XOF": "+# RUB", "−# XOF": "−# RUB",
    "Une banque de Dakar a # milliard de francs CFA de liquidités mais doit payer un fournisseur en dollars pendant # mois. Plutôt que d'emprunter des dollars, elle échange ses francs contre des dollars aujourd'hui et s'engage à faire l'échange inverse dans # mois.": "У банка есть # млрд рублей, но на # месяца ему нужны доллары. Вместо кредита он сегодня меняет рубли на доллары и обязуется провести обратный обмен через # месяца.",
    "Un cas réel de trésorerie : une banque de Dakar se procure des dollars pour # mois sans les emprunter.": "Пример из казначейства: банк получает доллары на # месяца, не занимая их.",
    "Un importateur de Bamako qui doit payer # million de dollars dans # mois peut bloquer aujourd'hui son cours de change : c'est le change à terme.": "Импортёр из Челябинска, которому через # месяца нужно заплатить # млн долларов, может зафиксировать курс уже сегодня: это валютный форвард.",
    "Choisis une paire, dont USD/XOF : le cours à terme découle de l'écart entre les taux des deux devises.": "Выбери пару, например USD/RUB: форвардный курс следует из разницы ставок двух валют.",
    "la banque récupère plus de francs qu'elle n'en a donné": "банк получает больше рублей, чем отдал", "la banque récupère moins de francs": "банк получает меньше рублей",
    "Les modèles proposés reprennent des titres typiques : un emprunt du Trésor américain, une OAT française, un emprunt d'État de l'UEMOA (marché régional de l'Afrique de l'Ouest) et une obligation d'entreprise notée BBB.": "Шаблоны повторяют типичные бумаги: казначейская облигация США, французская OAT, условная ОФЗ и корпоративная облигация с рейтингом BBB. Параметры учебные.",
    "Rendements et volatilités annuels attendus, en dollars, inspirés des prévisions à long terme publiées par les grands gestionnaires. Pour les actifs de l'UEMOA, la volatilité inclut le risque de change franc CFA contre dollar. Ce ne sont pas des promesses : les vrais rendements varient énormément d'une année à l'autre.": "Учебные допущения о годовой доходности и волатильности в долларах. Для российских активов волатильность включает валютный риск. Это не прогноз: реальная доходность сильно меняется от года к году."
  };
  deep(M.I18N.ru);
  (M.I18N_TPL && M.I18N_TPL.ru || []).forEach(x => { x[1] = fix(x[1]); });
  const RUTXT = {
    "journal": "дневник",
    "Source officielle": "Официальный источник",
    "Source officielle ↗": "Официальный источник ↗",
    "Modifier": "Изменить",
    "Swiper": "Мастер свайпа",
    "Appliquer": "Применить",
    "Solde actuel :": "Текущий баланс:",
    "Bougie suivante": "Следующая свеча",
    "Auto": "Авто",
    "Briefing": "Вводная",
    "bougies #d": "дневные свечи",
    "questions + pratique": "вопросов + практика",
    "Chaque ligne est une vraie transaction qui vient d'avoir lieu sur Binance : prix, quantité, et qui a été agressif (acheteur en vert, vendeur en rouge). 🐋 = grosse transaction.": "Каждая строка – реальная сделка, которая только что прошла на Binance: цена, количество и кто был активнее (покупатель – зелёный, продавец – красный). 🐋 = крупная сделка.",
    "Stop absent ou trop serré · risque > # % · levier excessif · liquidation avant le stop · ratio gain/risque faible · trade contre la tendance · RSI extrême · volatilité anormale · revenge trading · série de pertes · tes actifs perdants · probabilité estimée par le modèle.": "Нет стопа или он слишком близко · риск > # % · чрезмерное плечо · ликвидация раньше стопа · слабое соотношение прибыли и риска · сделка против тренда · крайние значения RSI · аномальная волатильность · торговля из мести · серия убытков · убыточные для тебя активы · вероятность по оценке модели.",
    "Amélioration par rapport à une prédiction « moyenne » (score de Brier). Proche de # = le marché est très difficile à prévoir : l'IA s'appuie alors surtout sur les règles de risque.": "Улучшение по сравнению со «средним» прогнозом (оценка Брайера). Около # = рынок очень трудно предсказать, и ИИ опирается прежде всего на правила риска.",
    "Rechercher : Fed, inflation, taux, Afrique…": "Поиск: ФРС, инфляция, ставки, нефть…",
    "Vente à découvert impossible sur ce marché (BRVM : on ne vend que ce qu'on possède).": "Шорт на этом рынке в симуляторе недоступен: продать можно только то, что у тебя есть.",
    "Calcul : modèle de Black-Scholes (options européennes, sans dividende). Sur les vrais marchés, il faut ajouter les frais et l'écart achat-vente. Les options ne sont pas proposées par les SGI de la BRVM : ce labo sert à comprendre les marchés internationaux.": "Расчёт: модель Блэка – Шоулза (европейские опционы, без дивидендов). На реальных рынках нужно добавить комиссии и спред. В России опционы торгуются на Московской бирже через брокера с лицензией, а неквалифицированный инвестор сначала проходит тестирование.",
    "Ton copilote financier": "Твой финансовый помощник", "qui apprend tous les jours": "учится каждый день", "# bougies": "# свечей", "# j": "# д",
    "Cryptos : prix réels de l'API publique Binance, rafraîchis toutes les # s. Bourses, matières premières et devises : CNBC, lu directement toutes les # s (indices US, actions US et devises en temps réel, autres places différées de # min). BRVM : brvm.org, cours de la séance.": "Криптовалюты: реальные цены публичного API Binance, обновление каждые # с. Мировые биржи, сырьё и валюты: CNBC, каждые # с (индексы и акции США и валюты в реальном времени, остальные с задержкой # мин). Мосбиржа: moex.com, с задержкой от 15 минут.",
    "Lancé en Afrique de l'Ouest, d'abord au Mali.": "Версия для России: Мосбиржа, рубли, Банк России.",
    "Lancée en Afrique de l'Ouest, d'abord au Mali.": "Версия для России: Мосбиржа, рубли, Банк России.",
    "Abonnement": "Тарифы", "Bourse de Moscou": "Мосбиржа", "séance en cours": "идут торги", "clôture": "закрытие", "différé 15 min": "задержка 15 мин", "Clôture": "Закрытие", "1J": "1Д", "1S": "1Н", "1M": "1М", "3M": "3М", "1A": "1Г", "TOUT": "ВСЁ", "▲ +# % (séance)": "▲ +# % (за сессию)", "▼ −# % (séance)": "▼ −# % (за сессию)", "▼ -# % (séance)": "▼ -# % (за сессию)",
    "Ta courbe apparaîtra après ton premier trade": "График появится после первой сделки", "il y a # h": "# ч назад", "il y a # min": "# мин назад", "+# % (séance)": "+# % (за сессию)", "−# % (séance)": "−# % (за сессию)", "-# % (séance)": "-# % (за сессию)",
    "Communiqués officiels des banques centrales, du FMI, de la Banque mondiale, de l'OMC, de l'ONU, des régulateurs et des instituts de statistiques. Collectés automatiquement à la source, sans intermédiaire : toutes les 4 minutes avec le relais, sinon plusieurs fois par jour par le robot GitHub.": "Официальные сообщения Банка России, зарубежных центральных банков и статистических ведомств. Собираются автоматически у первоисточника несколько раз в день.",
    "Ne nous envoie jamais ton mot de passe, ta clé d'IA ou ton code secret Orange Money : nous ne les demandons pas.": "Никогда не присылай нам пароли и ключ ИИ: мы их не запрашиваем.",
    "Sans compte, ta progression reste sur ton appareil. Avec un compte, tu peux tout supprimer quand tu veux.": "Регистрации нет: прогресс хранится только на твоём устройстве, удалить его можно в любой момент.",
    "La lecture n'a pas pu démarrer. Vérifie ta connexion.": "Не удалось начать чтение. Проверь соединение.",
    "Le Pro est facultatif et payé d'avance, sans prélèvement automatique.": "Это демонстрационная версия: оплата отключена, цены предварительные.",
    "Actions de la Bourse de Moscou : cours différés de 15 min, sans levier ni vente à découvert.": "Акции Московской биржи: цены с задержкой 15 минут, без плеча и шорта.",
    "Bourse de Moscou : achat au comptant seulement dans ce simulateur, sans levier (mets le levier à ×1).": "Мосбиржа: в симуляторе только покупка за свои деньги, без плеча (поставь плечо ×1).",
    "Pas de vente à découvert sur les actions russes dans ce simulateur. Passe un ordre long.": "В симуляторе нет шорта по российским акциям. Отправь ордер в лонг.",
    "Bourse de Moscou (actions)": "Московская биржа", "action au comptant via un courtier agréé": "акция за свои деньги через брокера с лицензией"
  };
  Object.assign(M.I18N.ru, RUTXT);
  // Phrases à trous, ajoutées quand le dictionnaire automatique est chargé
  M.RU_TPL = [["Pas de flux gratuit des transactions pour § : seules les cryptos publient chaque transaction en direct. Sur les bourses classiques, ce flux est vendu par les places de cotation.", "Бесплатной ленты сделок для «§» нет: каждую сделку в реальном времени публикуют только криптобиржи. На обычных биржах эти данные платные."], ["Source : § (§). Cours gratuit, actualisé toutes les 30 s quand la source le permet. Échangeable en argent virtuel dans le terminal Live pendant les heures de séance.", "Источник: § (§). Бесплатная котировка, обновляется каждые 30 с, если источник позволяет. В часы торгов бумагу можно купить на виртуальные деньги в разделе «Торговля онлайн»."], ["Dernier : § séries, § cas d'entraînement, § cas de validation. Taux de réussite moyen d'un trade discipliné (stop 1,5 ATR, objectif 2R) : § %, et § % sur les cas que le modèle juge favorables.", "Последнее: серий §, учебных случаев §, проверочных §. Средняя доля успешных дисциплинированных сделок (стоп 1,5 ATR, цель 2R): § %, а в случаях, которые модель считает благоприятными, § %."], ["§ XP · prochain : §", "§ XP · дальше: §"], ["§ missions", "миссий: §"], ["§ articles récupérés", "получено материалов: §"], ["Indisponible : §", "Недоступно: §"], ["§ · § questions + pratique", "§ · вопросов: § + практика"], ["§ · bougies 1d", "§ · дневные свечи"], ["Clé refusée par §. Vérifie que tu l'as copiée en entier.", "§: ключ не принят. Проверь, что он скопирован полностью."], ["Limite de questions atteinte chez §. Réessaie dans quelques minutes.", "§: достигнут лимит вопросов. Попробуй через несколько минут."], ["Le crédit de ton compte § est épuisé.", "§: на счёте закончились средства."], ["§ est surchargé. Réessaie dans un instant.", "§ перегружен. Попробуй чуть позже."], ["§ n'est pas disponible dans le pays où tu te trouves. Choisis une autre IA.", "§ недоступен в твоей стране. Выбери другой ИИ."], ["§ a refusé la demande (§).", "§ отклонил запрос (§)."]];

  // ---------- 2. Marchés ----------
  const W = M.MD.WORLD, drop = ["USDNGN", "USDZAR", "COCOA", "COTTON", "META"];
  for (let i = W.length - 1; i >= 0; i--) if (drop.includes(W[i][0])) W.splice(i, 1);
  let box = null, boxAt = 0;
  // data/ru.json : la copie la plus récente entre GitHub et le site
  M.ruData = async function () {
    if (box && Date.now() - boxAt < 300e3) return box;
    let best = box;
    for (const u of ["https://raw.githubusercontent.com/bdembele192-pixel/Porte-de-la-russie/main/trading/data/ru.json", "data/ru.json"]) try {
      const r = await fetch(u + "?t=" + Math.floor(Date.now() / 300e3), { cache: "no-store" }); if (!r.ok) continue;
      const d = await r.json(); if (d && d.items && (!best || Date.parse(d.generatedAt) > Date.parse(best.generatedAt))) best = d;
    } catch (e) { /* source suivante */ }
    if (best) { best.items = mend(best.items, best.hist); box = best; boxAt = Date.now(); }
    return box;
  };
  // Lecture directe : certains navigateurs refusent le certificat russe de la Bourse ; après 2 échecs on garde la copie
  let fails = 0, direct = false;
  const iss = async u => { const c = new AbortController(), t = setTimeout(() => c.abort(), 8000); try { const r = await fetch(u, { signal: c.signal }); if (!r.ok) throw new Error(r.status); return await r.json(); } finally { clearTimeout(t); } };
  // Week-end et jours fériés : la Bourse remet la variation à zéro ; on montre celle de la dernière séance
  const mend = (items, hist) => items.map(i => {
    const h = hist && hist[i.id], l = h && h[h.length - 1], p = h && h[h.length - 2];
    return i.chg || !p || Math.abs(l[4] - i.price) > i.price * 1e-4 ? i : { ...i, prev: p[4], chg: (i.price / p[4] - 1) * 100, open: i.open || l[1], high: i.high || l[2], low: i.low || l[3] };
  });
  M.ruLive = async function () {
    if (fails >= 2) return null;
    try { const it = M.MD.parseMoex(await Promise.all(M.MD.moexUrls().map(iss)), Date.now()); if (it.length < 5) throw new Error("vide"); fails = 0; direct = true; return mend(it, box && box.hist); }
    catch (e) { fails++; return null; }
  };
  M.ruBars = async function (short, range) {
    if (!direct || fails >= 2 || !(range === "1J" || range === "1S")) return null;
    try {
      const d = range === "1J" ? 5 : 9, b = M.MD.parseCandles(await iss(M.MD.moexCandles(short, range === "1J" ? 10 : 60, new Date(Date.now() - d * 864e5).toISOString().slice(0, 10))));
      if (b.length < 3) return null;
      const end = b[b.length - 1][0]; return range === "1J" ? b.filter(x => end - x[0] < 18 * 3600e3) : b;
    } catch (e) { fails++; return null; }
  };
  // Actualités : Banque de Russie, banques centrales, statistiques, énergie. Sujets économiques seulement.
  const NO = /ukrain|украин|russia|росси[ия] вторг|sanction|\bwar\b|guerre|conflict|military|terror/i, NOISE = /справочник|XBRL|реестр|MIACR|RUONIA|ставка валютного свопа|^Ставки|отчетност/i;
  const plain = s => { const e = document.createElement("textarea"); e.innerHTML = String(s || ""); return e.value.replace(/<[^>]*>/g, " ").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim(); };
  M.ruNews = async function (items) {
    const d = await M.ruData().catch(() => null), own = ((d && d.news) || []).map(i => Object.assign({}, i, { title: plain(i.title), summary: plain(i.summary) })).filter(i => !NOISE.test(i.title)).slice(0, 25);
    return own.concat(items.filter(i => ["Banques centrales", "Statistiques", "Énergie"].includes(i.cat) && !NO.test(i.title + " " + (i.summary || "")))).sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
  };

  // ---------- 3. Tarifs ----------
  const rub = n => n.toLocaleString("ru-RU") + " ₽";
  const SOLO = [["1 день", 99, "попробовать всё"], ["1 неделя", 299, "43 ₽ в день"], ["1 месяц", 690, "23 ₽ в день"]];
  const ORG = {
    uni: { t: "Университет", per: 149, min: 30, unit: "студентов", one: "за студента в месяц", months: 5, span: "за семестр (5 месяцев)", ic: "academy", what: "Для дисциплин по финансам, рынкам и бизнес-аналитике." },
    biz: { t: "Компания", per: 290, min: 10, unit: "сотрудников", one: "за сотрудника в месяц", months: 12, span: "за год", ic: "building", what: "Для банков, брокеров и обучения персонала." }
  };
  M.ruPlans = function (el) {
    let kind = "uni";
    const li = (a, no) => a.map(x => `<li class="${no ? "no" : ""}">${M.icon(no ? "clock" : "check")} <span>${x}</span></li>`).join("");
    el.innerHTML = `<div translate="no" lang="ru"><div class="page-head"><div><p class="eyebrow">${M.icon("crown")} <span>Тарифы</span></p><h1>Для себя или <span class="grad">для группы</span></h1>
        <p class="lede">Сейчас это демонстрационная версия: всё открыто бесплатно, оплата отключена. Цены предварительные.</p></div></div>
      <div class="sec-head"><h2>Частным лицам</h2></div>
      <div class="plans two">
        <div class="glass pad plan"><h3>Бесплатно</h3><p class="muted small">Познакомиться без ограничения по времени.</p><div class="plan-price"><b>0 ₽</b><span>навсегда</span></div>
          <ul class="plan-f">${li(["5 модулей и управление риском", "6 исторических миссий, 6 разделов квиза", "Симулятор на рыночных ценах", "QUANTORA ИИ: 5 вопросов в день"])}</ul></div>
        <div class="glass pad plan hot"><span class="plan-tag">Полный доступ</span><h3>Pro</h3><p class="muted small">Платишь только за выбранный срок, без автосписаний.</p>
          <div class="ru-pass">${SOLO.map(([t, p, s]) => `<div><b>${t}</b><span class="mono">${rub(p)}</span><small>${s}</small></div>`).join("")}</div>
          <ul class="plan-f">${li([`Все курсы (${M.COURSES.length}) и все миссии (${M.MISSIONS.length})`, "Дилинговый зал: 7 десков и опционы Vega", "Бэктест стратегий на реальной истории", "QUANTORA ИИ без лимита со стороны приложения"])}</ul></div>
      </div>
      <div class="sec-head"><h2>Университетам и компаниям</h2></div>
      <div class="glass pad ru-org">
        <div class="seg" role="group" aria-label="Тип организации">${Object.entries(ORG).map(([k, o]) => `<button type="button" data-k="${k}">${o.t}</button>`).join("")}</div>
        <p class="muted" id="ro-w"></p>
        <label class="ru-n"><span id="ro-l"></span><input id="ro-n" type="number" inputmode="numeric" min="10" max="5000" value="30"></label>
        <div class="plan-price"><b id="ro-p"></b><span id="ro-s"></span></div><p class="small muted" id="ro-c"></p>
        <div class="ru-two"><div><h4>Уже есть</h4><ul class="plan-f">${li(["Полный доступ Pro для каждого участника", "Задания в десках и миссии для занятий", "Работает в браузере, без установки", "Участник может выгрузить свой прогресс в файл"])}</ul></div>
          <div><h4>В планах</h4><ul class="plan-f">${li(["Кабинет преподавателя с результатами группы", "Свои задания и сроки сдачи", "Хранение данных в России по 152-ФЗ", "Договор, счёт и закрывающие документы"], true)}</ul></div></div>
        <div class="cta"><a class="btn primary" href="tel:${TEL[1]}">${M.icon("phone")} Обсудить: ${TEL[0]}</a></div>
      </div>
      <p class="small muted">Предварительный расчёт, не публичная оферта. <a href="legal-ru.html#paiements" target="_blank" rel="noopener">Условия</a></p></div>`;
    const q = s => el.querySelector(s);
    function draw(reset) {
      const o = ORG[kind]; if (reset) q("#ro-n").value = o.min;
      el.querySelectorAll("[data-k]").forEach(b => { b.classList.toggle("on", b.dataset.k === kind); b.setAttribute("aria-pressed", b.dataset.k === kind); });
      const raw = Math.floor(+q("#ro-n").value) || 0, n = Math.min(5000, Math.max(o.min, raw));
      q("#ro-w").textContent = o.what; q("#ro-l").textContent = `Сколько ${o.unit}?`;
      q("#ro-p").textContent = rub(n * o.per * o.months); q("#ro-s").textContent = o.span;
      q("#ro-c").textContent = `${n} × ${o.per} ₽ ${o.one} × ${o.months} мес.` + (raw < o.min ? ` Минимум ${o.min}.` : "");
    }
    el.querySelectorAll("[data-k]").forEach(b => b.onclick = () => { kind = b.dataset.k; draw(true); });
    q("#ro-n").oninput = () => draw(); draw(true);
  };

  // ---------- 4. Aide et menu ----------
  M.ruFaq = [
    ["Начало", "rocket", [
      ["С чего начать?", "Нажми «Начать» на главной: откроются курсы, первый уже выделен. После курса идёт квиз, затем симулятор."],
      ["Здесь настоящие деньги?", "Нет. Цены рыночные, а счёт виртуальный: потерять ничего нельзя."],
      ["Откуда цены российских акций?", "С Московской биржи, с задержкой не менее 15 минут. Если твой браузер не открывает её данные напрямую, показывается последняя сохранённая копия со временем обновления."],
      ["Нужна регистрация?", "Нет. Прогресс хранится только в твоём браузере."]]],
    ["Тарифы", "crown", [
      ["Сколько стоит Pro?", "99 ₽ за день, 299 ₽ за неделю, 690 ₽ за месяц. Это предварительные цены: сейчас всё открыто бесплатно, оплата отключена."],
      ["Есть условия для вуза или компании?", "Да: 149 ₽ за студента в месяц (от 30 человек) и 290 ₽ за сотрудника в месяц (от 10 человек). Расчёт на странице «Тарифы»."]]],
    ["QUANTORA ИИ", "ai", [
      ["Это инвестиционные рекомендации?", "Нет. ИИ объясняет и помогает разобраться. Решения с реальными деньгами принимаешь только ты."],
      ["Где хранится мой ключ ИИ?", "На твоём устройстве. Он отправляется только выбранному поставщику ИИ. Для GigaChat запрос проходит через наш шлюз: он передаёт ключ и вопрос Сберу и ничего не сохраняет."],
      ["Какие ИИ можно подключить?", "Встроенный помощник работает сразу и без ключа. По своему ключу подключаются GigaChat (Сбер), DeepSeek, Gemini, Qwen и Claude. GigaChat проще всего получить в России; некоторые зарубежные сервисы могут быть недоступны без иностранного номера."]]],
    ["Неполадки", "lifebuoy", [
      ["Цены не меняются", "Проверь соединение и часы торгов: по будням Мосбиржа работает с 6:50 до 23:50 по Москве."],
      ["Страница пустая", "Обнови её. Если не помогло, позвони нам и опиши, что ты делал."]]]
  ];
  M.ruTel = TEL;
  const hide = () => {
    document.documentElement.dataset.ed = "ru";
    document.querySelectorAll('nav.nav a[data-nav="reel"], nav.nav a[data-nav="classement"], nav.nav a[href="installer.html"], .tb-install').forEach(x => x.remove());
    const legal = document.querySelector(".foot-legal"); if (legal) legal.href = "legal-ru.html#conditions";
    document.title = "QUANTORA · Версия для России";
    // Pages absentes de cette édition
    ["reel", "account", "classement", "admin"].forEach(v => { M.views[v] = () => M.go ? M.go("#/home") : (location.hash = "#/home"); });
    M.views.abonnement = M.ruPlans;
  };
  document.addEventListener("DOMContentLoaded", hide);
})();
