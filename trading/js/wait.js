/* Pendant un chargement : un terme du glossaire à lire au lieu d'un écran vide.
   Ce petit fichier se charge avant tous les autres : il porte ses propres termes, dans les quatre langues. Dès que l'app est
   prête, les attentes utilisent le glossaire complet. */
window.M = window.M || {};

(function () {
  const T = {
    fr: [["Stop-loss", "Un ordre qui ferme ta position tout seul si le prix va contre toi. Il limite ta perte."], ["Levier", "Il multiplie la taille de ta position. Les gains grandissent, les pertes aussi."], ["Spread", "L'écart entre le prix d'achat et le prix de vente. C'est un coût à chaque trade."], ["Volatilité", "La force des mouvements d'un prix. Plus elle est haute, plus le risque est grand."], ["Liquidité", "La facilité à acheter ou vendre sans faire bouger le prix."], ["Diversification", "Répartir son argent sur plusieurs actifs pour qu'une seule erreur ne coûte pas tout."], ["Take-profit", "Un ordre qui encaisse ton gain dès que ton objectif est atteint."], ["Long et short", "Long : tu gagnes si le prix monte. Short : tu gagnes si le prix baisse."], ["Drawdown", "La baisse de ton capital depuis son plus haut. Une perte de 50 % demande un gain de 100 % pour revenir."], ["Obligation", "Un prêt à un État ou à une entreprise, remboursé à une date fixée avec des intérêts."], ["Action", "Une petite part d'une entreprise. Elle donne droit à une part des bénéfices."], ["Inflation", "La hausse générale des prix. Avec la même somme, on achète moins."], ["ETF", "Un fonds coté en Bourse qui suit un indice. Un seul achat, beaucoup d'actifs."], ["BRVM", "La Bourse régionale de l'UEMOA, commune à huit pays d'Afrique de l'Ouest, installée à Abidjan."], ["Marge", "La somme bloquée en garantie pour ouvrir une position avec levier."], ["Risque par trade", "La part du capital que tu acceptes de perdre. Beaucoup de traders restent à 1 ou 2 %."]],
    en: [["Stop-loss", "An order that closes your position by itself if the price moves against you. It limits your loss."], ["Leverage", "It multiplies the size of your position. Gains grow, and so do losses."], ["Spread", "The gap between the buying price and the selling price. It is a cost on every trade."], ["Volatility", "How strongly a price moves. The higher it is, the greater the risk."], ["Liquidity", "How easily you can buy or sell without moving the price."], ["Diversification", "Spreading money over several assets so that one mistake does not cost everything."], ["Take-profit", "An order that banks your gain as soon as your target is reached."], ["Long and short", "Long: you gain if the price rises. Short: you gain if the price falls."], ["Drawdown", "The fall of your capital from its highest point. A 50% loss needs a 100% gain to recover."], ["Bond", "A loan to a state or a company, repaid on a set date with interest."], ["Share", "A small part of a company. It gives a right to part of the profits."], ["Inflation", "The general rise in prices. The same amount of money buys less."], ["ETF", "A listed fund that follows an index. One purchase, many assets."], ["BRVM", "The regional stock exchange of the WAEMU, shared by eight West African countries and based in Abidjan."], ["Margin", "The amount held as a guarantee to open a leveraged position."], ["Risk per trade", "The part of your capital you accept to lose. Many traders stay at 1 or 2%."]],
    ru: [["Стоп-лосс", "Ордер, который сам закрывает позицию, если цена идёт против тебя. Он ограничивает убыток."], ["Кредитное плечо", "Увеличивает размер позиции. Растёт и прибыль, и убыток."], ["Спред", "Разница между ценой покупки и ценой продажи. Это расход в каждой сделке."], ["Волатильность", "Сила колебаний цены. Чем она выше, тем больше риск."], ["Ликвидность", "Насколько легко купить или продать, не сдвинув цену."], ["Диверсификация", "Распределение денег по разным активам, чтобы одна ошибка не стоила всего."], ["Тейк-профит", "Ордер, который фиксирует прибыль, как только цель достигнута."], ["Лонг и шорт", "Лонг: зарабатываешь на росте цены. Шорт: зарабатываешь на падении."], ["Просадка", "Снижение капитала от максимума. Чтобы отыграть убыток 50 %, нужен рост на 100 %."], ["Облигация", "Заём государству или компании, который возвращают в срок и с процентами."], ["Акция", "Небольшая доля компании. Она даёт право на часть прибыли."], ["Инфляция", "Общий рост цен. На ту же сумму можно купить меньше."], ["ETF", "Биржевой фонд, который следует за индексом. Одна покупка, много активов."], ["BRVM", "Региональная биржа ЗАЭВС, общая для восьми стран Западной Африки, находится в Абиджане."], ["Маржа", "Сумма, заблокированная как залог для позиции с плечом."], ["Риск на сделку", "Доля капитала, которую ты готов потерять. Многие трейдеры держатся 1 или 2 %."]],
    zh: [["止损", "当价格对你不利时自动平仓的订单，用来限制亏损。"], ["杠杆", "放大你的仓位。盈利会变大，亏损也会变大。"], ["点差", "买入价与卖出价之间的差额，是每笔交易的成本。"], ["波动率", "价格波动的强度。越高，风险越大。"], ["流动性", "买卖时不影响价格的难易程度。"], ["分散投资", "把资金分配到多种资产，避免一次失误损失全部。"], ["止盈", "达到目标后立即锁定利润的订单。"], ["做多与做空", "做多：价格上涨时获利。做空：价格下跌时获利。"], ["回撤", "资金从最高点下降的幅度。亏损 50% 需要上涨 100% 才能回本。"], ["债券", "借给国家或企业的钱，到期归还并支付利息。"], ["股票", "公司的一小部分，持有者可分享利润。"], ["通货膨胀", "物价普遍上涨，同样的钱能买到的东西变少。"], ["ETF", "跟踪指数的上市基金。买一次，拥有多种资产。"], ["BRVM", "西非经货联盟八国共用的区域证券交易所，设在阿比让。"], ["保证金", "开立杠杆仓位时作为担保冻结的金额。"], ["单笔风险", "你愿意亏损的资金比例。许多交易者保持在 1% 或 2%。"]]
  };
  const H = { fr: "Le savais-tu ?", en: "Did you know?", ru: "А ты знал?", zh: "你知道吗？" };
  const lang = () => {
    let l = M.state && M.state.settings && M.state.settings.lang;
    if (!l) try { l = (JSON.parse(localStorage.getItem(M.STATE_KEY || "meche:v1") || "{}").settings || {}).lang; } catch (e) { l = null; }
    return T[l] ? l : "fr";
  };
  let last = -1;
  function pick() {
    const G = M.GLOSSARY && M.state && !document.querySelector(".boot") ? Object.values(M.GLOSSARY).filter(g => g.d && g.d.length < 210) : null;
    if (G && G.length) { const g = G[Math.floor(Math.random() * G.length)]; return [g.t, new DOMParser().parseFromString(g.d, "text/html").body.textContent]; }
    const L = T[lang()]; let k; do k = Math.floor(Math.random() * L.length); while (k === last); last = k;
    return L[k];
  }
  function fill(el) { const [t, d] = pick(); el.children[0].textContent = H[lang()]; el.children[1].textContent = t; el.children[2].textContent = d; el.classList.remove("in"); void el.offsetWidth; el.classList.add("in"); }
  // Carte d'attente à poser dans n'importe quel chargement
  M.waiting = function (cls) {
    const [t, d] = pick(), e = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    return `<div class="wait-g in ${cls || ""}" translate="no"><small>${H[lang()]}</small><b>${e(t)}</b><p>${e(d)}</p></div>`;
  };
  const boot = document.querySelector(".boot");
  if (boot) boot.insertAdjacentHTML("beforeend", M.waiting());
  setInterval(() => document.querySelectorAll(".wait-g").forEach(fill), 6500);
})();
