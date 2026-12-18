/* QUANTORA · compléments de traduction automatique (en) : modules Vega, missions et termes ajoutés après
   la traduction relue de en.js. Générés hors ligne (modèles opus-mt), à relire. Une entrée de en.js
   garde toujours la priorité. */
window.M = window.M || {};
M.CONTENT_I18N = M.CONTENT_I18N || {};
(function () {
  const P = {
 "c": {
  "vg-bases": {
   "title": "Vega 1 · FX options from scratch",
   "sub": "EUR/USD, pips, notional, forward rate, calls and puts: everything you need before opening the desk.",
   "level": "Intermediate",
   "lessons": [
    [
     "What you're trading: the EUR/USD",
     "<p>The <b>EUR/USD</b> gives the price of one euro in dollars. At 1.0850, one euro is worth 1.0850 dollars. The euro is the <b> currency of base</b>, the dollar the <b> currency of quotation</b>: all the prices and all the gains of the desk are in dollars.</p>\n<p>The smallest movement followed is called [[pip]]: 0.0001. If EUR/USD goes from 1.0850 to 1.0862, it took  pips.</p>\n<p>[[nominal]] is the amount in euros on which a trade carries. It is he who turns pips into money:</p>\n<pre>gain in $ = nominal in € × movement\n1,000,000 € × 0.0001 = $100 per pip</pre>\n<p>Take this marker:  million euros = 100 dollars per pip. With 7 million euros of exhibition, each pip is worth 700 dollars, and a 50 pips movement is worth 35,000 dollars.</p>"
    ],
    [
     "The forward rate and the two interest rates",
     "<p>A foreign exchange option delivers <b> later</b>. Its price therefore depends on [[forward|futures]], and not on today's price. This forward rate comes from the difference in rates between the two currencies:</p>\n<pre>F = S × e^((rd − rf) × T)\nS = spot, rd = dollar rate, rf = euro rate, T = duration in years</pre>\n<p><b>Example Vega:</b> spot 1.0850, rate USD 5.25%, rate EUR 3.75%, maturity 30 days (T = 30/365 = 0.0822).</p>\n<pre>F = 1,0850 × e^(0,015 × 0,0822) = 1,08634</pre>\n<p>The forward rate is higher than .4 pips: these are the [[points-terme|term points]]. Why? Because the dollar pays more than the euro: for there to be no free money, the euro must be worth a little more in the long run. You see this number at the top of the desk (\"Term 1M\") and in the Calculator.</p>"
    ],
    [
     "Call, put, strike and bonus",
     "<p>A <b>[[call]] EUR</b> gives the right to buy euros at a fixed price, the [[strike|exercise price]]. A <b>[[put]] EUR</b> gives the right to sell them. The buyer pays a [[prime]]; the seller cashes it and takes the risk.</p>\n<ul>\n<li><b>In the </b> currency: the option would have a value if it ended today (call with strike under the price).</li>\n<li><b>[[atm|Currency (Zq1)]]</b>: Strike equals the course (or the forward rate). This is the reference option.</li>\n<li><b>Outside the currency</b>: remote strike, cheaper option, less likely gain.</li>\n</ul>\n<p>On the desk, the bonus is displayed in three ways. For a ATM 1 month call on 5 million euros (parameters above):</p>\n<pre>premium = $0.009711 per € (i.e. 97.1 pips)\n= 0.895% of nominal\n      = 5 000 000 × 0,009711 = 48 556 $</pre>"
    ],
    [
     "Options designated by their delta",
     "<p>In the foreign exchange market, an option is often referred to by its [[delta]] rather than its strike. A <b>call 25 delta</b> is a call whose delta is worth 0.25: it has roughly one in four chances to end up in the currency.</p>\n<p>Why? Because the strike changes every time the course moves, while \"25 delta\" keeps the same meaning for everyone. With the parameters of the desk, the 25 delta to 1 months call has a strike around ,1031, about 180 pips above the spot.</p>\n<p>Benchmarks used in Vega:</p>\n<ul>\n<li><b>ATM</b>: delta of about 0.50, the most liquid option.</li>\n<li> delta: \"wing\" options, for [[risk-reversal|risk reverse]] and [[butterfly]].</li>\n<li> delta: options very remote, inexpensive, especially useful in case of crisis.</li>\n</ul>"
    ],
    [
     "A rule of mental calculation",
     "<p>No calculator required to estimate an ATM option.</p>\n<pre>premium ATM 的 0.4 × ¤ × ÓT × S</pre>\n<p>With Φ = 7.85%, T = 1 months (÷0.0822 = 0.287) and S = 1.0850:</p>\n<pre>0.4 × 0.0785 × 0.287 × 1.0850 = 0.00977, i.e., 97.7 pips</pre>\n<p>The real price calculated by the model is 97.1 pips: the error is less than 1%. This rule allows you to check at a glance that a customer or bank price is consistent.</p>\n<p>Two important consequences:</p>\n<ul>\n<li>the premium is <b>proportional to volatility</b>: theft doubled, the ATM premium doubled;</li>\n<li>it grows like the <b>root of time</b>: an option 4 months costs about 2 times an option 1 months, not 4 times.</li>\n</ul>"
    ]
   ],
   "key": [
    "1 million euros = $100 per pip",
    "forward rate = spot × e^(rd - rf) T): the euro is more expensive over time as the dollar returns more",
    "An option is often referred to by its delta: ATM, 25 delta, 10 delta",
    "Prime ATM 的 0.4 × ¤ × ÓT × S"
   ],
   "quiz": [
    [
     "You're exposed to 3 million euros. EUR/USD goes up from 20 pips.",
     [
      "$6000",
      "$600",
      "$60,000"
     ],
     "3 million × $100 per pip and per million = $300 per pip; × 20 pips = $6000."
    ],
    [
     "The rate of the dollar is higher than that of the euro. The forward rate EUR/USD is...",
     [
      "Higher than the spot",
      "Lower than the spot",
      "Spot equals"
     ],
     "F = S × e^(rd - rf) T) with rd > rf: the euro is worth more in the long run, otherwise you could earn money without risk."
    ],
    [
     "An option ATM 1 months is 100 pips. The same option at 4 months is worth about...",
     [
      "200 pips",
      "400 pips",
      "100 pips"
     ],
     "The prime grows as the root of time: Č4 = 2."
    ],
    [
     "A \"25 delta call\" is...",
     [
      "A call away from the price, which has about one in four chances of ending up in the currency",
      "A call that's worth 25 pips",
      "A call to 25 days"
     ],
     "The option is referred to by its delta, not by its strike or price."
    ]
   ]
  },
  "vg-marche": {
   "title": "Vega 2 · The Market tab: read the backdrop before acting",
   "sub": "Chart, indicators, regimes and macro announcements: what you look at before every decision.",
   "level": "Intermediate",
   "lessons": [
    [
     "The top bar, your dashboard",
     "<p>Before you even open a tab, the bar at the top of Vega tells you the essential:</p>\n<ul>\n<li><b>EUR/USD</b> and its variation: the direction of the moment.</li>\n<li>The <b>[[regime|Scheme]]</b>: CALME, AVERSION AU RISQUE... It changes the way volatility reacts.</li>\n<li><b>Term 1M</b>: forward rate to 1 months.</li>\n<li><b>Vol realized</b>: how much the market has <i>really</i> moved recently.</li>\n<li><b>ATM 1M</b>: [[vol-implicite|implicit volatility]], which the <i> market foresees</i>.</li>\n<li>D RR 1M: the [[risk-reversal|risk reverse]], which says whether the market is more afraid of rising or falling.</li>\n<li><b>P&L total</b> and <b>Delta net</b>: your result and your exposure to management.</li>\n</ul>\n<p>Take the habit of comparing <b>vol achieved</b> and <b>vol implied</b>: if the market moves more than the options provide, option buyers are advantaged, and vice versa.</p>"
    ],
    [
     "The graph and its indicators",
     "<p>The graph displays the EUR/USD in candles. You can change the <b>time unit</b> and add <b>indicators</b>:</p>\n<ul>\n<li><b>SMA / EMA</b>: moving averages, to see the background trend.</li>\n<li><b>RSI</b>: measures the shortness of breath of a movement (over 70, upward tense movement; under 30, downwards).</li>\n</ul>\n<p>On a desk of options, the graph is not used to bet on the direction. It serves <b> to anticipate volatility</b>: a market that approaches a key level or accelerates will probably move your delta and your gamma.</p>"
    ],
    [
     "The three market regimes",
     "<table><tr><th>Scheme</th><th>What's happening</th><th>What it changes for you</th></tr>\n<tr><td><b>Calm</b></td><td>Little movement, stable or slow flight</td><td>The options sellers cash the theta. Close gaps: good time to process big.</td></tr>\n<tr><td><b>Aversion to Risk</b></td><td>Panic, dollar sought, flight up, skew side puts</td><td>Theft vendors suffer. Expand your prices, cut your orders, cover more often.</td></tr>\n<tr><td><b>Appetite for risk</b></td><td>Optimism, rising shares, theft offered</td><td>Flight drops: a book buyer of vega loses slowly.</td></tr></table>\n<p>The regime can switch at once after an announcement. That's why a good option trader always keeps an eye on the <b>macro</b> calendar.</p>"
    ],
    [
     "The ads that make the desk move",
     "<p>Vega simulates large macro events. Here is their typical effect on EUR/USD and volatility:</p>\n<table><tr><th>Event</th><th>Spot</th><th>Volatility</th></tr>\n<tr><td>Surprise increase of the BCE</td><td>Euro up</td><td>Short flight up sharply, call demand</td></tr>\n<tr><td>Jobs US (NFP) better than expected</td><td>Dollar up, EUR/USD down</td><td>Rising flight, especially short puts</td></tr>\n<tr><td>US inflation (CPI) stronger than expected</td><td>High demand dollar</td><td>Flight 1 week that explodes, skew to the puts</td></tr>\n<tr><td>Fall in shares</td><td>United States dollar (US$)</td><td>Flights on the rise everywhere</td></tr>\n<tr><td>Flash crash</td><td>Sudden fall and then partial rebound</td><td>Disorganized surface, deviations × 5</td></tr>\n<tr><td>Quiet drive</td><td>Slow increase</td><td>Flight down: sellers win</td></tr></table>\n<p>A <b> expected</b> ad by everyone moves prices little: it is already \"[[priced-in|in the price]]\". It is the <b>surprise</b> that makes the movement.</p>"
    ]
   ],
   "key": [
    "Always compare actual flight and implicit flight",
    "The graph is used to anticipate volatility, not to bet on the direction",
    "Calm regime = sellers win; aversion to risk = sellers suffer",
    "It's the surprise of an ad that moves, not the ad itself."
   ],
   "quiz": [
    [
     "The actual flight is 11%, the ATM implicit flight from 8%. Who is advantaged?",
     [
      "The buyer of options",
      "The seller of options",
      "Person"
     ],
     "The market moves more than the options have foreseen: the buyer, covered in delta, cashes more gamma than he pays for theta."
    ],
    [
     "The regime is turning into aversion to risk.",
     [
      "Expand my prices and cover more often",
      "Selling a lot of volatility",
      "Don't change anything"
     ],
     "Wider spreads, broken liquidity: you protect your book and get better risk payments."
    ],
    [
     "The BCE lowers its rates exactly as expected. The euro...",
     [
      "Don't move.",
      "Collapses",
      "Fly away"
     ],
     "The information was already in the price; only a surprise makes a sharp move."
    ]
   ]
  },
  "vg-surface": {
   "title": "Vega 3 · The volatility surface",
   "sub": "Smile, skew, risk reversal, butterfly and term structure, with the desk's formulas.",
   "level": "Advanced",
   "lessons": [
    [
     "Why there's not a single volatility",
     "<p>The price model assumes a single volatility. The market uses a different one for each maturity and each strike: it is the [[surface-vol|Volatility surface]].</p>\n<p>Why? Because real markets make big jumps more often than the model predicts, and fear is not symmetrical. Remote options, which protect against these jumps, are therefore more expensive.</p>\n<p>In the <b>Surface tab of flight</b>, you read this surface in two ways:</p>\n<ul>\n<li><b>[[smile]]</b>: for a deadline, the flight according to the strike (or delta);</li>\n<li><b>[[structure-echeance|Maturity structure]]</b>: ATM flight according to the deadline.</li>\n</ul>"
    ],
    [
     "Risk reverse and butterfly: describe the smile in two digits",
     "<p>Traders sum up the smile with three digits:</p>\n<pre>ATM = theft from option to currency\nRR = call flight 25Δ - put flight 25Δ\nBF = mean (call 25Δ, put 25Δ) - ATM</pre>\n<p>And in the other direction, to find the flight of each wing:</p>\n<pre>flight call 25Δ = ATM + BF + RR/2\nflight put 25Δ = ATM + BF - RR/2</pre>\n<p><b>Example:</b> ATM 7.85%, RR -0.60, BF +0.25.</p>\n<pre>call 25Δ = 7.85 + 0.25 - 0.30 = 7.80%\nput 25Δ = 7.85 + 0.25 + 0.30 = 8.40%</pre>\n<p>Reading: the negative [[risk-reversal|Zq1]] says that EUR puts cost more than calls, so the market is more afraid of a fall in the euro. The positive [[butterfly|Zq3]] says the two wings are more expensive than the center: the market pays to protect itself from large movements.</p>"
    ],
    [
     "The skew tells the fear of the market",
     "<p>The [[skew]] moves with the news:</p>\n<ul>\n<li><b>RR which becomes more negative</b>: rush on the EUR puts (political crisis in Europe, energy shock, strong US data).</li>\n<li><b>RR which goes up to zero or becomes positive</b>: demand for EUR calls (BCE stronger than expected, dollar lower).</li>\n</ul>\n<p>Practical consequence: when the skew is very marked on the puts side, buying a put to cover itself is expensive compared to its fair value. Vega's coach reports it to you (\"The skew of the puts is strong... think of a reverse risk instead\"). When the skew is low, ATM options are often the best value for money.</p>"
    ],
    [
     "Maturity structure",
     "<p>In calm weather, the ATM flight climbs slightly with the deadline: the curve is <b>pentue</b>. In crisis, the opposite is the case: the 1 week flight explodes much more than the 1 year flight, the <b> curve is inverse</b>.</p>\n<p>Typical example of a US inflation shock in Vega: 1 week +3 points flight, 1 year flight barely +0.5. A short option book seller suffers much more than a book seller of long options.</p>\n<p>This is why we look at its risks <b> by maturity</b> ([[bucket|Buckets]]) and not only in total: a vega of +$5000 on 1 and -$5000 on 1 week is zero in total, but can lose a lot if the curve reverses.</p>"
    ],
    [
     "Implicit flight vs. flight performed",
     "<p>Fly over the flight indicator at the top of the desk: Vega displays the short and long flight, the implicit flight ATM and their <b>ratio</b>.</p>\n<table><tr><th>Achieved / Implicit ratio</th><th>Reading</th><th>Advantage</th></tr>\n<tr><td>Less than 80%</td><td>Market moves less than expected</td><td>Option Sellers</td></tr>\n<tr><td>80 to 120%</td><td>Options at their fair price</td><td>Person in particular</td></tr>\n<tr><td>More than 120%</td><td>The market is moving more than expected</td><td>Purchasers of covered options in delta</td></tr></table>\n<p>This is the basis of the business: a volatility trader buys the theft when he thinks the market will move more than the options say, and sells it otherwise.</p>"
    ]
   ],
   "key": [
    "RR = flight call 25Δ - flight put 25Δ; BF = average wings - ATM",
    "Negative RR: fear of a fall in the euro",
    "In crisis, short flight climbs much more than long flight",
    "Flight ratio achieved / implied > 120%: advantage to option buyers"
   ],
   "quiz": [
    [
     "ATM 8.0%, RR -1.0, BF +0.3. The flight of the put 25 delta is worth...",
     [
      "8.8%",
      "7.8%",
      "9.3%"
     ],
     "Put 25Δ = ATM + BF - RR/2 = 8.0 + 0.3 + 0.5 = 8.8%."
    ],
    [
     "The RR 25 delta goes from -0.4 to -1.2. The market...",
     [
      "More fear of a fall in the euro",
      "Fearing an increase in the euro",
      "Calm down."
     ],
     "EUR puts become more expensive than calls: demand for protection against decline increases."
    ],
    [
     "Your vega is +$5000 on 1 year and -$5000 on 1 week. A shock blows up the short flight.",
     [
      "Losing Money",
      "Don't move, the total is zero",
      "Earnings of money"
     ],
     "Short flight climbs much more than long: loss on 1 week exceeds gain on 1 year."
    ],
    [
     "The actual / implicit flight ratio has been at 65% for weeks. Who earns on average?",
     [
      "Option sellers",
      "Option buyers",
      "Both"
     ],
     "The market moves much less than the options charge: the cashed theta exceeds the losses of gamma."
    ]
   ]
  },
  "vg-pricer": {
   "title": "Vega 4 · The Pricer: pricing an option step by step",
   "sub": "The Garman-Kohlhagen model, a full worked example and the desk's eight strategies.",
   "level": "Advanced",
   "lessons": [
    [
     "Model input data",
     "<p>The <b>Calculator</b> uses the [[garman-kohlhagen|Garman-Kohlhagen]] model, the \"currency\" version of Black-Scholes. It needs six digits:</p>\n<table><tr><th>Data</th><th>Example</th><th>Where to find her</th></tr>\n<tr><td>Spot S</td><td>1,0850</td><td>Top bar</td></tr>\n<tr><td>strike K</td><td>1.08634 (ATM term)</td><td>You choose him.</td></tr>\n<tr><td>Maturity T</td><td>30 days = 0.0822 years</td><td>You choose her.</td></tr>\n<tr><td>Rate USD rd</td><td>5,25 %</td><td>Market rate</td></tr>\n<tr><td>Rate EUR rf</td><td>3,75 %</td><td>Market rate</td></tr>\n<tr><td>Volatility</td><td>7,85 %</td><td>Flight surface (or flight imposed)</td></tr></table>\n<p>The <b>Vol field imposed</b> allows you to replace surface flight with yours, for example to see what the option would be if the flight were to rise to 1 point.</p>"
    ],
    [
     "The formula, without fear",
     "<pre>d1 = [ ln(F/K) + σ² T / 2 ] / (σ √T)\nd2 = d1 − σ √T\nCall = e^(−rd T) × [ F × N(d1) - K × N(d2) ]\nPut = e^(−rd T) × [ K × N(−d2) - F × N(−d1) ]</pre>\n<p>N(x) is the probability that a normal variable is less than x. You don't have to calculate it: the Calculator does. What you need to understand:</p>\n<ul>\n<li><b>F × N(d1)</b>: what the option will give you on average if it ends up in the currency;</li>\n<li><b>K × N(d2)</b>: what you will pay; <b>N(d2)</b> is the \"neutral risk\" probability of ending up in the currency, displayed in the Calculator;</li>\n<li><b>e^(-rd T)</b>: we're going back to today.</li>\n</ul>\n<p>The Calculator also displays <b>N(d1) = hedging ratio</b>: this is (almost) the delta, the amount of euros to buy to cover a call sold.</p>"
    ],
    [
     "Full example: call ATM 1 months on 5 million euros",
     "<p>With the 1 lesson data (strike = forward rate 1.08634):</p>\n<pre>d1 = 0,0113    d2 = −0,0113\npremium = $0.009711/€ = 97.1 pips = 0.895% of nominal\nTotal premium = 5,000,000 × 0.009711 = $48,556\ndelta = 0.503 → 2,514,683 €\nvega = $6185 per flight point\ntheta = -$921 per day\ngamma = delta varies by 883,548 € if the spot moves from 1%</pre>\n<p>What you need to read without thinking:</p>\n<ul>\n<li>To cover this call, it is necessary to sell about .5 million euros in spot.</li>\n<li>If the flight goes from 7.85% to 8.85%, the option takes about  185 .</li>\n<li>Every day that passes, it loses about  $ of time value.</li>\n<li>The term put ATM is worth the same price (97.1 pips): it is the call-put parity.</li>\n</ul>"
    ],
    [
     "The strategies of the desk",
     "<table><tr><th>Strategy</th><th>Composition</th><th>For whom</th></tr>\n<tr><td>[[straddle|Straddle]]</td><td>Call + put to the same strike</td><td>Pure bet on the flight: wins if the market moves a lot</td></tr>\n<tr><td>[[strangle|Strangle]]</td><td>Call and put far (25Δ)</td><td>Bet on cheaper flight, but you need a bigger move</td></tr>\n<tr><td>Call spread</td><td>Purchase call K1, sale call K2 higher</td><td>Moderate increase, reduced premium</td></tr>\n<tr><td>Put spread</td><td>Buying put K2, selling put K1 lower</td><td>Reduced protection, cheaper</td></tr>\n<tr><td>[[risk-reversal|Reverse risk]]</td><td>Purchase call 25Δ, sale put 25Δ</td><td>Directional betting and on the skew, often at almost zero cost</td></tr>\n<tr><td>[[butterfly|Butterfly]]</td><td>Wings purchased, center sold</td><td>Wins if price stays close to center</td></tr>\n<tr><td>[[condor|Condor]]</td><td>Four Strikes</td><td>Wins if price stays in a wider corridor</td></tr>\n<tr><td>[[seagull|Seagull]]</td><td>Three options: a protection purchased (often a gap of options), financed by the sale of a third option</td><td>Business cover at reduced cost</td></tr></table>\n<p>The Calculator displays for each strategy the net premium, the <b>gain max</b>, the <b>loss max</b> and the gain profile at maturity.</p>"
    ],
    [
     "The dead end of the straddle",
     "<p>A ATM 1 month straddle costs a call + a put:</p>\n<pre>97.1 + 97.1 = 194.2 pips</pre>\n<p>To win at maturity, the EUR/USD must end up at more than  pips of the strike (prime paid today, adjusted interest), in one way or the other. It is the [[break-even|point dead]].</p>\n<p>This figure makes sense: with a flight of 7.85%, the standard deviation on 1 months is about 1.0850 × 7.85% × 0.287 = 244 pips. So the market charges the straddle about what it expects to see moving. Buying a straddle is a bet that the market will move <b>plus</b> than what implied theft says.</p>"
    ]
   ],
   "key": [
    "Six data: spot, strike, maturity, two rates, volatility",
    "N(d2) = probability of ending up in the currency; N(d1) 的 delta",
    "Call ATM 1 months 5 M€ :",
    "Dead point of a straddle = total premium"
   ],
   "quiz": [
    [
     "The Calculator displays a vega of $6000 per point. The flight goes from 8% to 10%. The option gains about...",
     [
      "$12,000",
      "$6000",
      "$2000"
     ],
     "Vega × flight variation = 6000 × 2 points = $12,000."
    ],
    [
     "The delta of a call sold on 5 M€ is from 0.50. To cover you, you can...",
     [
      "Purchases 2.5 M€ in spot",
      "Sales 2.5 M€ in spot",
      "Purchases 5 M€ in spot"
     ],
     "Selling a call makes you sell euros (delta -2.5 M€) : you buy 2.5 M€ to return to zero."
    ],
    [
     "A straddle costs 194 pips. It wins at maturity if the EUR/USD ends...",
     [
      "More than ~195 pips of the strike, in one direction or another",
      "Exactly at the strike.",
      "Above the strike only"
     ],
     "The straddle wins with movement, whatever the direction, beyond its cost."
    ],
    [
     "You want protection against the lower cost than a single put.",
     [
      "A put spread",
      "A straddle",
      "A call spread"
     ],
     "The put spread sells a lower put to finance part of the premium: the protection is capped, but cheaper."
    ]
   ]
  },
  "vg-rfq": {
   "title": "Vega 5 · Quoting a client (Client requests)",
   "sub": "Read a request, build your price, avoid adverse selection: the heart of the job.",
   "level": "Advanced",
   "lessons": [
    [
     "Read the map of an application",
     "<p>Click on <b>To come a client</b>. A card appears:</p>\n<ul>\n<li><b>The phrase of the top</b>: what the customer wants (\"The customer wants ACHETER EUR/USD 1 months call ATM). Beware: if he buy <b></b>, you are <b>vends</b>.</li>\n<li><b>Client, nominal, profile, informed</b>: which is opposite. A corporate cash cover a real need; a well-informed hedge fund may know something you don't know.</li>\n<li><b>Just value</b>: the price of the model, in pips. <b>Achat / indicative sale</b>: a price suggestion with a deviation.</li>\n<li><b>My exhibition if the trade is done</b>: the Greeks you're going to take.</li>\n<li><b>Book after trade</b>: ton delta, gamma and vega total after this trade.</li>\n<li><b>Coverage of Δ required</b>: what you will need to buy or sell in spot to remain neutral.</li>\n</ul>\n<p>You have a limited time to respond. An expired request leaves with a competitor.</p>"
    ],
    [
     "Build your price in three layers",
     "<pre>price = fair value ± base deviation ± inventory bias</pre>\n<ol>\n<li><b>Just value</b>: the starting point, never the final price.</li>\n<li><b>Basic range</b>: what you pay for service and risk. It expands if:\n<ul><li>the nominal is large;</li><li>the maturity is very short (high gamma);</li><li>the product is complex (seagull, condor);</li><li>the diet is restless;</li><li>the customer is very informed.</li></ul></li>\n<li><b>[[biais-inventaire|Inventory Bias]]</b>: If the trade reduces a risk that you have in excess, be more generous to win it. If it worsens it, be more expensive.</li>\n</ol>\n<p>The simulator suggests a deviation of about ±2.5 base points around the mid (\"Mid ± 2.5 pb\"): it is a base, to be adjusted with the above criteria.</p>"
    ],
    [
     "Encrypted example: a customer buys a call",
     "<p>A business cash, little informed, wants  to buy a call EUR ATM 1 months on  M€. Quiet regime. Fair value: .1 pips.</p>\n<p>You add 2 pips of spread: you sell to .1 pips.</p>\n<pre>premium received = 5,000,000 × 0.00991 = $49,550\nFair value = $48,556\nimmediate margin 的 $994</pre>\n<p>But you just took a chance:</p>\n<ul>\n<li>delta <b>−2.51 M€</b> → buy 2.51 M€ in spot to be neutral;</li>\n<li>vega <b>−6185 $</b> per flight point → If the flight rises from 1 point, you lose more than your margin;</li>\n<li>theta <b>+921 $</b> per day → time works for you;</li>\n<li>gamma negative → big moves cost you.</li>\n</ul>\n<p>$994's margin is a real gain only if you manage that risk to the end.</p>"
    ],
    [
     "The opposing selection",
     "<p>Some customers are ahead: they know that an ad is coming or that a big stream is going to pass. When you deal with them, you often win... just before the market goes against you. It's [[selection-adverse|opposing selection]].</p>\n<p>Vega reports this to you (\"RISQUE DE SELECT ADVERSE: this customer is very well informed\").</p>\n<ul>\n<li>widen your gap;</li>\n<li>reduce the nominal you accept, or pass;</li>\n<li>Cover yourself <b> immediately</b> after the trade.</li>\n</ul>\n<p>Useful check: if you win almost all the demands, your prices are too low. A healthy market content wins a part of the demands, not all of them.</p>"
    ],
    [
     "Passing is also a decision",
     "<p>The <b>Passer</b> button is not a failure. Pass when:</p>\n<ul>\n<li>the trade would exceed one of your risk limits;</li>\n<li>the customer is very informed and the market nervous;</li>\n<li>You don't understand the product you're asking for.</li>\n</ul>\n<p>The Coach on the Training tab looks at the <b>quality</b> of your decisions, not their number. Ten well-managed requests are better than thirty processed at the rush.</p>"
    ]
   ],
   "key": [
    "If the customer buys, you sell: always read the meaning",
    "Price = fair value ± difference ± inventory bias",
    "The margin of a trade is real only if you manage the risk taken",
    "Win all requests = price too low"
   ],
   "quiz": [
    [
     "The client wants VENDRE a put EUR. After the trade, you're...",
     [
      "Buyer of the put",
      "Seller of the put",
      "No position"
     ],
     "The client sells, so you buy."
    ],
    [
     "Your book is already very selling vega. A customer wants to buy you a straddle. Your price must be...",
     [
      "More expensive than usual",
      "More generous than usual",
      "Exactly the fair value"
     ],
     "The trade would aggravate your risk (even more salesman of vega): inventory bias, you get paid more."
    ],
    [
     "You sell 5 M€ from a call to 99.1 pips, fair value 97.1.",
     [
      "≈ $1000",
      "≈ $10,000",
      "≈ $100"
     ],
     "2 pips × 5 M€ × $100 per pip and per million = $1000."
    ],
    [
     "You won 29 demands on 30 today.",
     [
      "Your prices are too low",
      "You're the best on the market.",
      "Clients are misinformed"
     ],
     "Too high a success rate means you leave room on the table."
    ]
   ]
  },
  "vg-taker": {
   "title": "Vega 6 · Client side: My requests",
   "sub": "Ask several banks, measure what execution cost you and pick the right moment.",
   "level": "Advanced",
   "lessons": [
    [
     "Reverse roles",
     "<p>In <b>My requests</b>, you are the customer ([[taker|Price taker]]).You choose a product, you click on <b>Ask for prices from banks</b>, and three banks answer you with a purchase price and a sale price.</p>\n<p>Why is it useful for a market content? Because your book sometimes needs a cover that no customer will bring you. Example: your vega is too negative, you buy a straddle from the banks to reduce it.</p>\n<p>The coach reminds him: use your purchases as a taker <b>voluntarily</b>, to cover the Greeks with your book, not by reflex.</p>"
    ],
    [
     "Compare banks",
     "<p>Example: you want <b> to buy </b> a ATM 1 month call on 5 M€. Fair value 97.1 pips.</p>\n<table><tr><th>Bank</th><th>Procurement</th><th>Sale</th></tr>\n<tr><td>A</td><td>96,0</td><td>99,5</td></tr>\n<tr><td>B</td><td>96,5</td><td>.5</td></tr>\n<tr><td>C</td><td>95,5</td><td>100,0</td></tr></table>\n<p>You buy, so you take the best <b> sale price</b>: Bank B in 98.5.</p>\n<pre>cost vs mid = 98.5 - 97.1 = 1.4 pip\ncost in $ = 5,000,000 × 0.00014 = $700</pre>\n<p>This [[cost-mid|cost vs mid]] is what the execution cost you. The Training tab trades by trade: less 1 pip of the mid = excellent execution.</p>"
    ],
    [
     "Profiles of banks",
     "<p>Vega banks have habits, as in reality:</p>\n<ul>\n<li><b>Bank A</b>: often the cheapest on some products;</li>\n<li><b>Bank B</b>: balanced, a good reference of a fair spread;</li>\n<li><b>Bank C</b>: very competitive on other products.</li>\n</ul>\n<p>The card \"What banks see\" gives you these clues. With experience, you will know who to question according to the product.</p>"
    ],
    [
     "When and How to Run",
     "<ul>\n<li><b>Selent system</b>: Deals directly with the best bank. There is no rush and the gaps are tight.</li>\n<li><b>Aversion to Risk</b>: The gaps are widening and liquidity is bursting. Cut your order into several pieces and interrogate several banks.</li>\n<li><b>Before an ad</b>: prices already include fear. Buying flight just before costs expensive.</li>\n</ul>\n<p>The <b>Analysis of Purchases in takers</b> shows you, for each trade, the price paid, the fair value, the cost vs mid and the effect on your Greeks.</p>"
    ]
   ],
   "key": [
    "On the customer side, we take the best selling price to buy, the best buying price to sell",
    "Cost vs mid = what the execution cost you",
    "Buy from banks to cover a specific risk, not by reflex",
    "In troubled times, cut your orders"
   ],
   "quiz": [
    [
     "You want VENDRE an option. Three banks offer a purchase price of 96.0 / 96.5 / 95.5. You choose...",
     [
      "96.5",
      "95.5",
      "96.0"
     ],
     "You sell: you take the highest purchase price."
    ],
    [
     "You buy from 98.5 an option whose mid is 97.1, on 5 M€. Your execution cost?",
     [
      "$700",
      "$7000",
      "$70"
     ],
     "1.4 pip × 5 M€ × $100 per pip and per million = $700."
    ],
    [
     "The deviations are 5 times wider than usual after a flash crash . You have to cover a big vega.",
     [
      "Cut the order and interrogate several banks",
      "Run all of a sudden at the first bank",
      "Wait until next week without covering"
     ],
     "In broken liquidity, cutting limits the impact; not covering at all would leave the risk open."
    ]
   ]
  },
  "vg-grecques": {
   "title": "Vega 7 · Positions and Greeks: where your risk is",
   "sub": "Delta, gamma, vega, theta, vanna, volga: what each number means in dollars.",
   "level": "Advanced",
   "lessons": [
    [
     "The Positions tab: your book",
     "<p><b>Positions</b> lists each option of [[book]] tone: product, meaning, nominal, strike, maturity, premium, current and Greek value. The top summary gives the number of positions, the <b>delta net</b> and the <b>vega net</b>.</p>\n<p>The <b> button Explain the book</b> writes an analysis of your risk in French: what is your biggest danger, what level of spot you need to cover, how much time you earn or cost. Use it as soon as you're in doubt.</p>\n<p>At the start, Vega gives you a book of 7 positions already open: you never arrive on an empty desk. Your first job is to understand what this book fears.</p>"
    ],
    [
     "delta: management, in dollars",
     "<p>The [[delta]] of the book is displayed in euros. This is the amount of euros your book \"owns\" in equivalent.</p>\n<pre>P&L delta 的 delta (€) × spot movement</pre>\n<p><b>Example:</b> delta net +7,100,000 €. EUR/USD declines by 30 pips.</p>\n<pre>7 100 000 × (−0,0030) = −21 300 $</pre>\n<p>It's a lot for a simple bet on the direction you didn't choose. A market content brings its delta back close to zero by a in spot cover (8 module). The desk warns you when the delta approaches its limit (\"delta near the limit\").</p>"
    ],
    [
     "gamma: the speed of the delta",
     "<p>The [[gamma]] says how much your delta changes when the spot moves. Vega displays it in <b>$ for 1 %</b>: what convexity makes you win (gamma positive) or lose (gamma negative) if the spot moves from 1%.</p>\n<p>This gain increases with the <b>square</b> movement:</p>\n<pre>1% movement → 1 × gamma $/1%\n2% movement → 4 × gamma $/1%\n3% movement → 9 × gamma $/1%</pre>\n<p><b>Example:</b> for a ATM 1 months 5 M€ purchased, the gamma is worth about <b>+$4800 for 1 %</b>. If you've got <b>sold</b> that call, it's -$4800 for 1%, and -$19,200 for 2%. That's why options vendors fear flash crashess.</p>\n<p>The gamma is the strongest on <b> short and ATM</b> options: an option that expires tomorrow and whose strike is during is a gamma bomb.</p>"
    ],
    [
     "Vega and theta: fear and time",
     "<p>The [[vega]] is what you win if the implicit flight goes up by 1 point:</p>\n<pre>P&L vega 的 vega × flight variation (points)</pre>\n<p>[[theta]] is what time brings you (seller) or costs you (buyer) every day. gamma and theta are the two sides of the same room:</p>\n<pre>theta -1⁄2 × gamma × Φ2 × S2</pre>\n<p>Translation: <b>on cannot have butter and butter money</b>. If you're a buyer of gamma (you win on the movements), you pay theta every day. If you're selling gamma, time pays you, but a big move costs you. The <b>Theta vs gamma</b> panel shows you how much the spot has to move every day for one to compensate the other.</p>"
    ],
    [
     "Vanna and Volga: Cross-Risk",
     "<p>Two second order Greeks make the difference between a beginner and a pro:</p>\n<ul>\n<li><b>[[vanna|Vanna]]</b>: How much your delta changes when the flight moves. In aversion to risk, the <b> and </b> spot the flight move together: your delta can slide much more than expected. Desk Rule: <b>covers your delta after each flight peak</b>.</li>\n<li><b>[[volga|Volga]]</b>: how much your vega changes when the flight moves. Volga negative = you lose when the flight is very mobile. This is the hidden risk of butterflies and condors sold.</li>\n</ul>\n<p>The Vanna and Volga panels on the Greek tab each give an explanation sentence in addition to the number.</p>"
    ],
    [
     "The Greek tab: the heat map and the limits",
     "<p>The <b>Grecques</b> tab puts your risks by maturity ([[bucket|Buckets]]) in a heat card: the more colorful a box is, the more the risk is concentrated. The bright red boxes are your priorities.</p>\n<p><b>Risk Limits</b> are set as on a real desk. Example of reading:</p>\n<table><tr><th>Greek</th><th>Value</th><th>Limit</th><th>Reading</th></tr>\n<tr><td>delta</td><td>7.1 M€</td><td>8 M€</td><td>Close: Covers now</td></tr>\n<tr><td>Vega</td><td>8 900 $</td><td>20 000 $</td><td>Comfortable</td></tr>\n<tr><td>gamma</td><td>−3 000 $/1 %</td><td>−8 000</td><td>In the nails, watch the ads</td></tr></table>\n<p>The <b>deformation table according to the </b> spot and the <b>delta / gamma / vega graphs according to the </b> spot show what would become of your book if the spot moved now, at constant flight and time. Look at them before every big trade.</p>"
    ]
   ],
   "key": [
    "P&L delta 的 delta (€) × movement; 1 M€ = $100 per pip",
    "gamma gain or loss increases with the square of movement",
    "Buyer of gamma = payer of theta, and vice versa",
    "Cover your delta after each flight peak (vanna)"
   ],
   "quiz": [
    [
     "Your net delta is -4 M€. EUR/USD rises from 25 pips. Your P&L delta?",
     [
      "-$10,000",
      "+$10,000",
      "-$1000"
     ],
     "-4,000,000 × 0.0025 = -$10,000: you're selling euros and the euro goes up."
    ],
    [
     "Your gamma is -$5000 for 1%. The spot moves from 2%. Your gamma loss is about...",
     [
      "$20,000",
      "$10,000",
      "$5000"
     ],
     "The gamma effect increases with the square of movement: 22 × 5000 = $20,000."
    ],
    [
     "You're a buyer of gamma. The market doesn't move for a week.",
     [
      "Lose money from theta",
      "Wins thanks to gamma",
      "Remains at zero"
     ],
     "Without movement, the gamma returns nothing but the theta costs every day."
    ],
    [
     "Why cover his delta after a flight peak?",
     [
      "The vanna slided the delta",
      "The theta has changed its sign",
      "Nominal has changed"
     ],
     "Vanna = delta sensitivity to flight: when the flight jumps, the delta moves even if the spot has not moved."
    ]
   ]
  },
  "vg-couverture": {
   "title": "Vega 8 · Hedging and scenarios",
   "sub": "Hedge your delta, vega and expiries, gamma scalp and stress-test crises.",
   "level": "Advanced",
   "lessons": [
    [
     "Cover his delta in spot",
     "<p>[[delta-hedge|delta cover]] is the basic gesture. In the <b>Cover</b> tab:</p>\n<ul>\n<li><b>Cover the entire delta</b>: bring your delta back to zero at once. delta +7.1 M€ → you sell 7.1 M€ in spot.</li>\n<li><b>Cover 50 %</b>: sells 3.55 M€, keep half the risk. Useful if you have an opinion on the management, or to spread the execution.</li>\n</ul>\n<p>Advantages: simple, liquid, fast. Limit: it does not reduce <b>ni gamma, nor vega, nor theta</b>. As soon as the spot moves, your delta returns: you must cover regularly.</p>\n<p>The <b>Cash Cover History</b> keeps each transaction: direction, amount, price, delta before and after.</p>"
    ],
    [
     "The three automatic proposals",
     "<table><tr><th>Coverage</th><th>When</th><th>For</th><th>Against</th></tr>\n<tr><td> — Cash delta</td><td>delta above limit or large movement expected</td><td>Neutralize the delta right now</td><td>Don't touch gamma or vega</td></tr>\n<tr><td> — Option ATM 3 months</td><td>Vega too focused on a maturity</td><td>Reduces vega and gamma where they are concentrated</td><td>Adding theta, costs a bonus</td></tr>\n<tr><td> — Calendar 3 months / 1 weeks</td><td>Book too focused on a time frame, pentue curve</td><td>Moves the exposure along the curve</td><td>Add a [[risque-base|basic risk]] between maturities</td></tr></table>\n<p>There is no perfect cover: each takes away one risk and adds another. The job is to choose the one you prefer to keep.</p>"
    ],
    [
     "The gamma scalping, step by step",
     "<p>You bought <b> </b> the ATM 1 month call from 5 M€ and covered its delta (sold 2.51 M€). You are a buyer of gamma.</p>\n<ol>\n<li>EUR/USD goes up from 1%: your delta goes up to about +0.88 M€. You <b>vends</b> 0.88 M€ at this higher course.</li>\n<li>The market returns to the starting point: your delta goes back to -0.88 M€ compared to your cover. You <b> buy </b> 0.88 M€, cheaper.</li>\n<li>You sold high and bought low: it's the [[gamma-scalping|gamma scalping]].</li>\n</ol>\n<pre>gain on each covered 1% movement 的 1⁄2 × gamma × (ΔS)2 的 $4800\nfull round trip (1% and then back)\ncost of time, $921 per day</pre>\n<p>Conclusion: It takes a 1% movement about every 5 day to get your call back. If the market moves more than that, you win; otherwise, the theta wins. The <b>module of gamma scalping</b> on the Cover tab gives you the threshold from which to cover.</p>"
    ],
    [
     "The scenarios \"and if?\"",
     "<p>Before a big trade or ad, test your book. <b>ET SI button?</b> and <b> quick scripts</b> let you choose:</p>\n<ul>\n<li>a <b>movement of the spot</b> (-2% to +2%);</li>\n<li>a <b>decalage of flight</b> (-1 to +3 points);</li>\n<li>a <b>decalage of the skew</b>;</li>\n<li>or a ready scenario: flight peak, central bank surprise, flash crash...</li>\n</ul>\n<p><b>Desk rule:</b> always looks at the box \"-1% spot and +1 point flight\" (the classic panic scenario). If the loss displayed scares you, reduces the size or covers right away.</p>"
    ],
    [
     "Book photos and limited-course orders",
     "<p>The <b>PHOTO</b> button records the status of your book. In <b>Compare photos of book</b>, you see how your Greeks have changed between two moments: very useful to understand what a trade or market movement has done at your risk.</p>\n<p>The <b>Limited Price Order</b> allows you to prepare a cover: \"sell 2 M€ if EUR/USD touches 1.0900\". Convenient for a buyer of gamma who wants to automatically cover key levels.</p>"
    ]
   ],
   "key": [
    "in spot coverage neutralizes delta, not gamma and vega",
    "Each cover removes one risk and adds another.",
    "gamma scalping: sell high, buy low thanks to convexity; the market has to move more than theta costs",
    "Always test \"-1% spot and +1 flight\" before a big trade"
   ],
   "quiz": [
    [
     "Your delta is +6 M€. You click on \"Cover 50%\". You...",
     [
      "Sales 3 M€ in spot",
      "Purchases 3 M€ in spot",
      "Sales 6 M€ in spot"
     ],
     "You're a buyer of euros. To cut it by half, you sell half."
    ],
    [
     "After a full delta cover, your vega...",
     [
      "Hasn't changed",
      "Has returned to zero",
      "Doubled"
     ],
     "Cash has neither gamma nor vega: only one option can reduce these risks."
    ],
    [
     "Your purchased call costs $900/day from theta and returns $4800 per covered 1% movement. It takes about...",
     [
      "A 1% movement every 5 days",
      "One 1% movement per month",
      "No movement"
     ],
     "4800 900 5 days of theta."
    ],
    [
     "Your vega is focused on the 3 month deadline. The adapted proposal is...",
     [
      "One coverage per option ATM 3 months",
      "A in spot cover",
      "Don't do anything."
     ],
     "Only an option over the same maturity reduces the vega where it is concentrated."
    ]
   ]
  },
  "vg-pnl": {
   "title": "Vega 9 · P&L attribution: skill or luck?",
   "sub": "Break your result down Greek by Greek to see where your money really comes from.",
   "level": "Advanced",
   "lessons": [
    [
     "The allocation formula",
     "<p>[[pnl-attribution|P&L analysis]] cuts your result according to its source:</p>\n<pre>P&L - delta × ΔS\n+ 1⁄2 × gamma × ΔS2\n+ vega × Δκ\n+ theta × Δt\n+ vanna × ΔS × Δκ\n+ 1⁄2 × volga × Δκ2\n+ residue</pre>\n<p>The <b>residu</b> is what the Greeks do not explain (great movements, higher order effects). If it is large, your book is more complex than you think.</p>\n<p>The <b>Analysis tab of the P&L</b> displays each line, as well as the P&L of your covers, the P&L by strategy type and operation.</p>"
    ],
    [
     "Example: a decorticated day",
     "<p>Your book at the beginning of the day: delta +2 M€, gamma -$3000 for 1%, vega -$6000, theta +$900/day. During the day, the EUR/USD takes 40 pips (+0.37%) and the flight rises from 0.5 point.</p>\n<table><tr><th>Source</th><th>Calculation</th><th>P&L</th></tr>\n<tr><td>delta</td><td>2,000,000 × 0.0040</td><td>+8 000 $</td></tr>\n<tr><td>gamma</td><td>-3000 × 0,372</td><td>−411 $</td></tr>\n<tr><td>Vega</td><td>-6000 × 0.5</td><td>−3 000 $</td></tr>\n<tr><td>theta</td><td>1 day</td><td>+900 $</td></tr>\n<tr><td><b>Total</b></td><td></td><td><b>+5489 $</b></td></tr></table>\n<p>Your day is positive, but everything comes from <b>delta</b>: a bet on the direction you didn't cover. Your management of volatility, she, has lost money. A desk leader won't congratulate you.</p>"
    ],
    [
     "What is a good P&L of market content",
     "<ul>\n<li><b>The margin of customer requests</b> (the gap won): this is your real job.</li>\n<li><b>A theta and a balanced gamma</b>: you were paid correctly for the risk of movement.</li>\n<li><b>A delta close to zero</b> on average: you didn't play the casino on the direction.</li>\n<li><b>Covers with controlled costs</b>.</li>\n</ul>\n<p>The coach tells you this in his own way: \"The delta made the essentials of P&L: it was the movements of the spot that dominated.\" Translation: On that day, you were lucky, not talented. Do the same ten times and you'll end up losing.</p>"
    ]
   ],
   "key": [
    "P&L - delta - ΔS + 1⁄2gamma·ΔS2 + vega - ΔΔ + theta - Δt + cross-terms + residue",
    "A win from delta is a bet, not a skill",
    "The real P&L of a desk comes from the gap gained and from a controlled risk",
    "A big residue = a more complex book than you think"
   ],
   "quiz": [
    [
     "Your P&L of the day: delta +$12,000, vega -$1000, theta +$800, +$300 customer margin. Your chief will say...",
     [
      "You were especially lucky in the direction.",
      "Excellent risk management",
      "You have to sell more theft."
     ],
     "The bulk comes from an uncovered delta, not from the trade of market content."
    ],
    [
     "Vega -$4000, flight drops by 1.5 point. Your P&L vega?",
     [
      "+$6000",
      "-$6000",
      "+$4000"
     ],
     "-4000 × (-1.5) = +$6000: Theft seller, you win when it drops."
    ],
    [
     "The residue of your assignment is huge.",
     [
      "Greeks don't explain your book well",
      "You've won a lot of theta",
      "Your delta sucks."
     ],
     "The residue is what remains unexplained: sign of risks that you don't measure well."
    ]
   ]
  },
  "vg-coach": {
   "title": "Vega 10 · Training: your grade, the coach and the desk routine",
   "sub": "Understand your grade, keep a journal and follow an options trader's daily routine.",
   "level": "Advanced",
   "lessons": [
    [
     "Your note of session",
     "<p>The <b>Training tab</b> notes you as a desk leader. The <b>session note</b> and your <b>level</b> (beginner to expert) take into account:</p>\n<ul>\n<li>the quality of your prizes to customers (margin won, demands won or lost);</li>\n<li>your risk management (limits met, delta held close to zero);</li>\n<li>your coverage discipline;</li>\n<li>your quality of execution on the customer side (cost vs mid).</li>\n</ul>\n<p>Coach</b>'s <b> returns are filtered by market hold or by trades as a taker. <b>notions to be reviewed</b> return directly to the modules of this route.</p>"
    ],
    [
     "The newspaper: the best habit",
     "<p>At each trade, Vega offers you to write <b>why</b> you do it: \"Your advantage, your reason, your risk.\"Take 10 seconds to complete the three:</p>\n<ul>\n<li><b>Advantage</b>: \"The customer is not well informed, I win 2 pips of spread.\"</li>\n<li><b>Raison</b>: \"This trade reduces my vega too negative.\"</li>\n<li><b>Risque</b> : \"I become a seller of gamma before the figures of employment US. \"</li>\n</ul>\n<p>By rereading your newspaper at the end of the day, you'll see your mistakes coming back. That's exactly what professionals do.</p>"
    ],
    [
     "The routine of a day's desk",
     "<p><b>Before opening</b></p>\n<ul><li>Look at the diet, the implicit counter-realized theft and the planned announcements.</li><li>Click on \"Explain the book\" and read the critical levels of coverage.</li><li>Take a PHOTO from your book.</li></ul>\n<p><b>During the sitting</b></p>\n<ul><li>Ratings customers using the 5 module method.</li><li>After each trade: check \"Book after trade\" and cover if necessary.</li><li>After each ad or flight pick: cover your delta.</li><li>Keep every Greek under its limits.</li></ul>\n<p><b>At the end of the day</b></p>\n<ul><li>Open the RAPPORT DU JOUR and the P&L Analysis: where does your result come from?</li><li>Read your diary and the coach's returns.</li><li>Save your session (SAUVER) to resume tomorrow.</li></ul>"
    ],
    [
     "The Seven Classic Errors",
     "<ol>\n<li><b>Cut the fair value without spread</b>: you take the risk for free.</li>\n<li><b>Win all requests</b>: your prices are too low.</li>\n<li><b>Open the meaning</b>: the customer buys, so you sell.</li>\n<li><b>Leave the delta</b> running: you become a gambler without having decided.</li>\n<li><b>Fend flight just before an ad</b>: gamma punishes you.</li>\n<li><b>Look at risks only in total</b>: maturities appear to be offsetting.</li>\n<li><b> Accelerate simulation too early</b>: Starts in real time, switches to ×5 or ×10 when the routine is automatic.</li>\n</ol>"
    ]
   ],
   "key": [
    "The score rewards the quality of decisions, not their number",
    "Diary to each trade: advantage, reason, risk",
    "Routine: prepare, rate, cover, analyse",
    "Starts in real time, accelerates when routine is acquired"
   ],
   "quiz": [
    [
     "Just before the numbers of the US job, the most prudent move for a gamma sales book is...",
     [
      "Reduce the gamma sold or covered",
      "Sell even more options",
      "Accelerate simulation"
     ],
     "An ad can cause a big movement: a seller of gamma loses it with the square of the movement."
    ],
    [
     "What should be noted in the newspaper for each trade?",
     [
      "Advantage, reason, risk",
      "Only the price",
      "Nothing, the coach's in charge."
     ],
     "This is the method proposed by Vega: it forces you to think about risk before acting."
    ],
    [
     "At the end of the day, the first thing to look at is...",
     [
      "Where your P&L came from (P&L analysis)",
      "Number of applications received",
      "The color theme"
     ],
     "Knowing whether your result comes from the trade or from luck is the basis for progress."
    ]
   ]
  },
  "vg-cas": {
   "title": "Vega 11 · Case studies: six days on the desk",
   "sub": "Six real situations from the simulator: what to spot and what to do.",
   "level": "Advanced",
   "lessons": [
    [
     "1 case · gamma seller, BCE surprises",
     "<p><b>Location:</b> you sold 1 options week all morning. gamma -$6000 for 1%, vega -$8000. The BCE raises its rates by surprise: the euro leap of 80 pips (0.74%) and the short flight takes 2.5 points.</p>\n<pre>gamma 的 -6000 × 0,742 的 -$3300\nvega 的 -8000 × 2.5 = -$20,000</pre>\n<p><b>What to do:</b> reduce gamma and vega short <b>before</b> advert, buying some of the options (My requests) or greatly expanding your prices. <b>After:</b> covers your delta (the vanna slided it) and does not try to \"redo\" you by selling still theft.</p>"
    ],
    [
     "2 case · Flash crash",
     "<p><b>Location:</b> EUR/USD loses 120 pips in 90 seconds and then goes up in part. Bank spreads are multiplied by 5.</p>\n<p><b>Traps:</b> cover all your delta at the worst moment, at the worst price; sell in panic.</p>\n<p><b>The correct method:</b> cover by pieces (50%, then the rest), look at the P&L Analysis to understand what happened, and wait until the gaps narrow before treating large amounts. If you were a buyer of gamma, it's your day: cover the extreme levels to cash in convexity.</p>"
    ],
    [
     "Case 3 · Quiet drift",
     "<p><b>Location:</b> Nothing happens for days. The flight performed falls to 5%, the implied flight remains to 8%. Ratio realized / implied: about 65%.</p>\n<p><b>Reading:</b> options are too expensive compared to what the market is moving. Sellers cash the theta every day.</p>\n<p><b>What you need to do:</b> a book slightly flight salesman is logical, with strict limits and limited price orders ready. <b>What you shouldn't do:</b> sell without limits because \"it's been working for weeks.\" The calm often precedes the greatest movements.</p>"
    ],
    [
     "Case 4 · The customer too well informed",
     "<p><b>Location:</b> a hedge fund \"very informed\" asks you to buy EUR 1 puts week on 20 M€, a few minutes before a political speech in France.</p>\n<p><b>Reading:</b> classic opposing selection. He may know that the euro will fall.</p>\n<p><b>What to do:</b> greatly expand your price, offer a smaller nominal, or pass. If you process, immediately buy protection from the banks (My requests) and cover your delta: you become a puts seller, therefore buyer of euros in delta, just before a possible drop.</p>"
    ],
    [
     "5 case · Long vega in a week without history",
     "<p><b>Location:</b> you bought 3-month straddles thinking the flight was going to climb. Vega +$12,000, theta -$700/day. The week is calm, the flight drops by 0.8 point.</p>\n<pre>vega - 12,000 × (-0.8) = -$9600\ntheta 的 -700 × 5 days = -$3500</pre>\n<p><b>Leçon:</b> being a flight buyer is expensive when nothing happens. It takes a precise reason (advertisement, implied theft abnormally low compared to the actual) and a deadline to cut the position if the reason does not materialize.</p>"
    ],
    [
     "Case 6 · All risk over a maturity",
     "<p><b>Location:</b> the heat card of the Greek tab is bright red on the 1 month deadline: 80% of your vega and your gamma are concentrated there. Your total vega seems reasonable.</p>\n<p><b>Reading:</b> a shock that mainly affects this deadline (an announcement in 3 weeks, for example) would hurt you much more than the total would suggest.</p>\n<p><b>What to do:</b> use the calendar cover (sold an option on the concentrated deadline, buy one on another) or a ATM option on the same deadline, then check that the heat map has balanced.</p>"
    ]
   ],
   "key": [
    "Before an announcement, reduce gamma and vega short",
    "In crash, covers in pieces and waits for the gaps to narrow",
    "The calm is for the sellers, but it precedes the great movements",
    "A risk focused on a deadline is more dangerous than the total shows"
   ],
   "quiz": [
    [
     "gamma -$6000/1%, the spot moves from 1.5%. Loss of gamma 的...",
     [
      "$13,500",
      "$9000",
      "$6000"
     ],
     "1.52 × 6000 = 2.25 × 6000 = $13,500."
    ],
    [
     "During a flash crash, the deviations are × 5. You have to cover 6 M€ of delta. The best?",
     [
      "Cover in pieces",
      "Tout couvrir d'un coup immédiatement",
      "Never cover"
     ],
     "Cutting limits the cost of execution while reducing the risk."
    ],
    [
     "Vega +$10,000, theta -$600/day. The flight drops by 1 point in 5 days. Total loss",
     [
      "$13,000",
      "$3000",
      "$10,000"
     ],
     "Vega: -$10,000; theta: -$3000; total -$13,000."
    ]
   ]
  },
  "vg-memo": {
   "title": "Vega 12 · Desk cheat sheet",
   "sub": "All the formulas, key numbers and English/French vocabulary on one page.",
   "level": "Advanced",
   "lessons": [
    [
     "The formulae to be known",
     "<pre>Gain in $ = nominal (€) × movement → 1 M€ = $100 / pip\nforward rate F = S × e^(rd - rf) T)\nPrime ATM (的) 0.4 × ¤ × ÇT × S\nFlight call 25Δ ATM + BF + RR/2\nFlight put 25Δ ATM + BF - RR/2\nP&L delta delta × ΔS\nP&L gamma gamma $/1% × (movement in %)2\nP&L vega vega × Δκ (points)\ntheta and gamma theta -1⁄2 × gamma × Φ2 × S2\nPrice customer fair value ± deviation ± inventory bias\nCost of execution: price paid - mid-nominal ×</pre>"
    ],
    [
     "Encrypted benchmarks (desk parameters)",
     "<p>EUR/USD 1.0850 · USD 5.25% · EUR 3.75% · 7.85% · call ATM 1 months on 5 M€ :</p>\n<table><tr><th>Measure</th><th>Value</th></tr>\n<tr><td>forward rate 1 months</td><td>1.08634 (+13.4 pips)</td></tr>\n<tr><td>Premium</td><td>97.1 pips = $48,556</td></tr>\n<tr><td>delta</td><td>0.503 → 2.51 M€</td></tr>\n<tr><td>Vega</td><td>$6185 per flight point</td></tr>\n<tr><td>theta</td><td>-$921 per day</td></tr>\n<tr><td>gamma</td><td>的 $4800 for a 1% movement</td></tr>\n<tr><td>Straddle ATM 1 months</td><td>194 pips, point dead, ±195 pips</td></tr>\n<tr><td>Call Strike 25Δ 1 months</td><td>≈ 1,1031</td></tr></table>"
    ],
    [
     "Vocabulary: French and English",
     "<p>The <b>FR → EN</b> button in the top bar of Vega displays the interface in English, the language of the real market rooms.</p>\n<table><tr><th>French (Vega)</th><th>English (market room)</th></tr>\n<tr><td>Market</td><td>Market</td></tr>\n<tr><td>Flight surface</td><td>Surface Flight</td></tr>\n<tr><td>Client requests</td><td>Client RFQ (Request For Quota)</td></tr>\n<tr><td>Calculator</td><td>Price</td></tr>\n<tr><td>My requests</td><td>My RFQ</td></tr>\n<tr><td>Positions</td><td>Book</td></tr>\n<tr><td>Greeks</td><td>Greeks</td></tr>\n<tr><td>Coverage</td><td>Hedging</td></tr>\n<tr><td>Analysis of P&L</td><td>PnL Attribution</td></tr>\n<tr><td>Training</td><td>Training</td></tr>\n<tr><td>Fair value</td><td>Fair value</td></tr>\n<tr><td>Purchase/sales price</td><td>Bid / Ask (or offer)</td></tr>\n<tr><td>Prerogator/market content</td><td>Taker / Market maker</td></tr>\n<tr><td>Buyer / seller (from vega...)</td><td>Long / Short</td></tr>\n<tr><td>in spot coverage</td><td>Spot hedge</td></tr>\n<tr><td>Nominal</td><td>Conceptual</td></tr>\n<tr><td>Maturity</td><td>Tenor / Expiry</td></tr>\n<tr><td>strike</td><td>Strike</td></tr>\n<tr><td>Opposite selection</td><td>Adverse selection</td></tr>\n<tr><td>Risk aversion</td><td>Risk-off</td></tr>\n<tr><td>Pass</td><td>Pass</td></tr>\n<tr><td>Today's report</td><td>EOD report (End Of Day)</td></tr></table>"
    ],
    [
     "The checklist before each trade",
     "<ol>\n<li>What is the <b>sens</b>? (Customer buys = I sell.)</li>\n<li>What is the <b>just value</b>, and is my 0.4 × ì × ÇT × S consistent?</li>\n<li>What <b> deviation</b> for this nominal, this maturity, this customer, this regime?</li>\n<li>Does this  trade reduce or worsen my book?</li>\n<li>What happens to my book in the <b>spot -1% scenario, flight +1</b>?</li>\n<li>Does a <b>advertise</b> arrive soon?</li>\n<li>After the trade: <b>cover delta</b>, record trade in <b>journal</b>.</li>\n</ol>"
    ]
   ],
   "key": [
    "1 M€ = $100 per pip",
    "Prime ATM 的 0.4 × ¤ × ÓT × S",
    "gamma squared, vega straight line, theta daily",
    "Sense, fair value, spread, inventory, scenario, advertisements, coverage"
   ],
   "quiz": [
    [
     "\"Short vega\" is said in French...",
     [
      "vega seller",
      "Buyer of vega",
      "Vega zero"
     ],
     "Short = seller, long = buyer."
    ],
    [
     "ATM 1 month discount at 10% flight, 1.10 spot (-T = 0.29)...",
     [
      "128 pips",
      "64 pips",
      "290 pips"
     ],
     "0.4 × 0.10 × 0.29 × 1.10 = 0.01276, or about 128 pips."
    ],
    [
     "In the checklist, right after checking the meaning and the fair value, you...",
     [
      "Select the difference by nominal, maturity, customer and regime",
      "Execute immediately",
      "Accelerate simulation"
     ],
     "The price is constructed in layers: fair value, then deviation, then inventory bias."
    ]
   ]
  }
 },
 "m": {
  "china17": {
   "title": "China bans ICO",
   "year": "September 2017",
   "diff": "Extreme",
   "teaser": "Bitcoin has just surpassed $4900. In Beijing, the central bank is preparing a release on crypto fund-raising.",
   "story": "4 September 2017, the People's Bank of China declares the ICO illegal. A few days later, rumours and then announcements of closure of Chinese platforms caused the market to panic. On the mission, BTC moved from $4509 to $4035 (-10.5%), with a higher at $4789 and a lower at $2817.",
   "lesson": "A country that weighs heavily in volumes can turn the market into an ad. Regulatory risk is managed with the size of position."
  },
  "cboe17": {
   "title": "Wall Street launches future Bitcoin",
   "year": "December 2017",
   "diff": "Extreme",
   "teaser": "The Cboe then the CME launch the first futures contracts on the Bitcoin. The price rises every day. Your cousin just bought his first BTC.",
   "story": "The 10 December 2017, the Cboe launches the first future Bitcoin, followed by CME the 17. The BTC approaches the $20,000s that day... then starts a long downside market: professionals can now bet on the downside. On the mission, BTC went from $16,599 to $15,460 (-6.9%), with a higher at $19,799 and a lower at $10,961.",
   "lesson": "The top of a bubble often comes when the general public comes in bulk. No stand without a stop in a parabolic market."
  },
  "korea18": {
   "title": "Korean panic",
   "year": "January 2018",
   "diff": "Extreme",
   "teaser": "South Korea, one of the largest crypto markets, is talking about severely framing platforms. BTC has already lost a third since its record.",
   "story": "Mid-January 2018, statements by the South Korean government on a possible ban on platforms, and then measures against anonymous accounts, accelerate the decline. On the mission, BTC went from $13,239 to $11,089 (-16.2%), with a higher at $14,580 and a lower at $9035.",
   "lesson": "A \"bounce\" in a market that breaks its supports is not a trend. Wait for a higher structure before buying."
  },
  "feb18": {
   "title": "February floor",
   "year": "February 2018",
   "diff": "Extreme",
   "teaser": "BTC has lost more 60% since December. Media announce the death of Bitcoin. Sellers seem tireless.",
   "story": "In early February 2018, the market capitulates with a peak in volume, then suddenly starts up again in the following days. On the mission, BTC goes from $9225 to $10,800 (+17.1%), with a lower at $6000 and then a higher at $11,274.",
   "lesson": "The capitulations are recognized at the extreme volume and long low wicks. Buying panic is small, with a stop below the lowest."
  },
  "bch18": {
   "title": "The Bitcoin Cash War",
   "year": "November 2018",
   "diff": "Extreme",
   "teaser": "The BTC has been wise for months around $6300. A \"hard fork\" of Bitcoin Cash divides its miners and creates tensions.",
   "story": "Mid-November 2018, the support of the $6000 that held for months during the battle between two camps of Bitcoin Cash. The breakout triggered a wave of sales to the lowest of the downside market in December. On the mission, BTC went from $6450 to $4200 (-34.9%), with a higher at $6498 and a lower at $3653.",
   "lesson": "The longer a support has held, the more violent its break is: all stops are in the same place."
  },
  "bottom18": {
   "title": "The bottom of the low-cost market",
   "year": "December 2018",
   "diff": "Difficult",
   "teaser": "The BTC has lost more than 80% since its record. No one talks about it anymore. The miners sell to pay for electricity.",
   "story": "Mid-December 2018, Bitcoin hits the bottom of its cash market, around $3200. No one knows yet: it will take several months to be sure. On the mission, BTC went from $3545 to $3818 (+7.7%), with a lower to $3156 and a higher to $4198.",
   "lesson": "The funds are formed in indifference. The DCA allows you to buy without having to guess the exact low point."
  },
  "april19": {
   "title": "The \"April fish\" in +20%",
   "year": "April 2019",
   "diff": "Difficult",
   "teaser": "The BTC has been sleeping around $4100 for weeks. The market is calm, almost boring.",
   "story": "The 2 April 2019, Bitcoin leaps by about 20% in an hour, carried by a large order of purchase spread over several platforms. Short sellers are liquidated in cascade. On the mission, BTC moved from $4129 to $4986 (+20.8%), with a lower to $4127 and a higher to $5275.",
   "lesson": "A very quiet market accumulates energy. Never leave a short without a stop, even in a \"dead\" market."
  },
  "binhack19": {
   "title": "Binance gets hacked",
   "year": "May 2019",
   "diff": "Medium",
   "teaser": "The BTC has been going back weeks. Suddenly, the world's largest platform announces a security incident.",
   "story": "The 7 May 2019, Binance announces the theft of about 7000 BTC in its hot wallet and suspends withdrawals. The platform covers losses with its insurance fund, and the market digests the news much faster than expected. On the mission, BTC moved from $5748 to $6373 (+10.9%), with a lower to $5748 and a higher to $6469.",
   "lesson": "Bad news doesn't always lower the price: look how the market reacts rather than what you think it should do."
  },
  "libra19": {
   "title": "Facebook announces its cryptocurrency",
   "year": "June 2019",
   "diff": "Extreme",
   "teaser": "Facebook is about to unveil a global digital currency project. BTC has already doubled since April.",
   "story": "18 June 2019, Facebook presents Libra. The announcement validates the idea of cryptos in the eyes of the general public and the BTC flies to near $14,000 at the end of June... before a brutal fall on the very day of the summit. On the mission, BTC moved from $8219 to $12,401 (+50.9%), with a lower to $8144 and a higher to $13,970.",
   "lesson": "A trend that accelerates vertically often ends up with a violent peak. Go up your stop instead of buying higher."
  },
  "bakkt19": {
   "title": "The flop of Bakkt launch",
   "year": "September 2019",
   "diff": "Difficult",
   "teaser": "Bakkt, a platform of future \"physical\" of the parent company of the New York Stock Exchange, finally opens. Everyone expects an influx of institutions.",
   "story": "The 23 September 2019, Bakkt starts with tiny volumes. The disappointment triggered a violent fall on September 4th, which broke a range of several months. On the mission, BTC moved from $10,029 to $8064 (-19.6%), with a higher at $10,050 and a lower at $7750.",
   "lesson": "When a much-anticipated event disappoints, the exit is through the narrowest door: everyone sells at the same time."
  },
  "xi19": {
   "title": "Xi Jinping speaks blockchain",
   "year": "October 2019",
   "diff": "Extreme",
   "teaser": "BTC has just fallen under $7500. Morale is at the lowest. In Beijing, the Chinese president delivers a speech on technology.",
   "story": "The 25 October 2019, Xi Jinping calls for accelerated blockchain development. Shorts are taken short: the BTC has one of its largest daily increases. On the mission, BTC moved from $7422 to $9408 (+26.8%), with a lower to $7361 and a higher to $10,370.",
   "lesson": "Being short in a very slow market means exposing yourself to the \"squeeze shorts.\" Take your gains on the road and protect yourself."
  },
  "halving20": {
   "title": "The third halving",
   "year": "May 2020",
   "diff": "Medium",
   "teaser": "In a few days, the reward for the miners will be divided by two. Social networks announce an immediate explosion of the prize.",
   "story": "The 11 May 2020, the third halving of Bitcoin takes place. The price does not fly away immediately: the market hesitates several weeks before the big bull market at the end of the year. On the mission, BTC went from $9986 to $9204 (-7.8%), with a higher at $10,036 and a lower at $8117.",
   "lesson": "An event planned for years is already known to all. The effects of a halving are played over months, not on days."
  },
  "defi20": {
   "title": "The summer of the DeFi",
   "year": "Summer 2020",
   "diff": "Extreme",
   "teaser": "Decentralized loan and exchange protocols distribute their own tokens. The displayed yields are delusional. Everything is running on Ethereum.",
   "story": "Starting in June 2020, the \"yield farming\" attracts billions in DeFi. The ETH, fuel of these applications, increases from less than $250 to more $400 during the summer. On the mission, ETH moved from $243.8 to $353.6 (+45.0%), with a lower to $216 and a higher to $488.8.",
   "lesson": "When a new use creates real demand, the trend can last. Follow it with a follower stop rather than looking for the top."
  },
  "paypal20": {
   "title": "PayPal opens the crypto",
   "year": "October 2020",
   "diff": "Extreme",
   "teaser": "After Square and MicroStrategy, listed companies start buying bitcoin. A rumor is about a payment giant.",
   "story": "The 21 October 2020, PayPal announces that its users will be able to buy, keep and sell cryptos. The BTC breaks the $12,000s and doesn't look back. On the mission, BTC moved from $11,503 to $14,818 (+28.8%), with a lower to $11,408 and a higher to $15,960.",
   "lesson": "A break in resistance with a new background is the best scenario to follow a trend."
  },
  "ath20": {
   "title": "The BTC erases its record of 2017",
   "year": "December 2020",
   "diff": "Extreme",
   "teaser": "The BTC approaches the $20,000, its top of 2017. Three years of patience to return to the same price.",
   "story": "The 16 December 2020, the Bitcoin exceeds its 2017 record for the first time. There are no more \"stuck\" sellers above: the price accelerates to $30,000 in two weeks. On the mission, BTC moved from $19,175 to $32,178 (+67.8%), with a lower to $19,000 and a higher to $33,300.",
   "lesson": "Above a higher historical level, there is no longer any resistance. Short sellers who \"play the top\" are the first to pay."
  },
  "xrpsec20": {
   "title": "The SEC attacks Ripple",
   "year": "December 2020",
   "diff": "Extreme",
   "teaser": "The XRP is one of the biggest crypts. There is a rumor that the American stock market police officer is preparing a complaint against Ripple.",
   "story": "22 December 2020, SEC continues Ripple, considering that XRP was sold as an unregistered financial security. Several American platforms suspended the XRP and the course collapsed. On the mission, XRP moved from $0.5767 to $0.2271 (-60.6%), with a higher at $0.5866 and a lower at $0.1735.",
   "lesson": "A legal risk can remove an asset from the market overnight. Diversify and never put everything on a single token."
  },
  "wsb21": {
   "title": "WallStreetBets discovers the Dogecoin",
   "year": "January 2021",
   "diff": "Extreme",
   "teaser": "The little Reddit carriers just blew up GameStop. On the forums, a new slogan is circulating: \"Dogecoin to the moon\".",
   "story": "The 28 janvier 2021, in the wake of the GameStop affair, the Dogecoin is carried by a wave of coordinated purchases on social networks and multiplys its price in a few hours, before falling to a large extent. On the mission, DOGE went from $0.00741 to $0.037 (+399.2%), with a lower to $0.00729 and a higher to $0.0875.",
   "lesson": "A movement carried only by collective euphoria leaves as soon as it has come. Those who enter late serve as exit liquidity."
  },
  "tesla21": {
   "title": "Tesla buys 1.5 billion bitcoin",
   "year": "February 2021",
   "diff": "Difficult",
   "teaser": "The BTC hesitates under $40,000. An official document of a large American company is to be published Monday morning.",
   "story": "The 8 February 2021, Tesla reveals having bought for 1.5 billion dollars of Bitcoin. The BTC takes more than 15% in the day and opens the way to the $50,000. On the mission, BTC moved from $39,047 to $46,516 (+19.1%), with a lower to $37,351 and a higher to $48,142.",
   "lesson": "A new surprise of this size creates a price gap. It is better to follow the movement with a stop than to fight it."
  },
  "bnb21": {
   "title": "The madness of the BNB",
   "year": "February 2021",
   "diff": "Extreme",
   "teaser": "The cost of Ethereum is exploding. A cheaper competing blockchain attracts DeFi users. Its token, the BNB, is worth about fifty dollars.",
   "story": "Early 2021, the rise of the Binance Smart Chain blew up BNB's demand. The token is multiplied several times in a few weeks. On the mission, BNB moved from $44.33 to $620 (+1298.6%), with a lower to $43.43 and a higher to $645.6.",
   "lesson": "When an asset is multiplied by 5, 30% corrections are part of the journey. Your size must allow you to support them."
  },
  "coinbase21": {
   "title": "Coinbase enters the stock exchange",
   "year": "April 2021",
   "diff": "Difficult",
   "teaser": "The largest U.S. crypto platform is about to be listed at Nasdaq. The BTC is at its historic record.",
   "story": "The 14 April 2021, Coinbase makes its entry into the stock exchange. The same day, Bitcoin hit a top close to $65,000... then fell abruptly in the following days, aided by rumours of investigations and an electricity breakdown at Xinjiang that cut down miners. On the mission, BTC moved from $59,860 to $56,500 (-5.6%), with a higher at $64,854 and a lower at $50,931.",
   "lesson": "\"Buy the rumor, sell the news\": the symbolic event expected by everyone often marks a local summit."
  },
  "xrp21": {
   "title": "The XRP Resurrects",
   "year": "April 2021",
   "diff": "Extreme",
   "teaser": "Despite the trial with the SEC, the XRP wakes up. Ripple's lawyers make points in court.",
   "story": "At the beginning of April 2021, the XRP flew away, driven by optimism about the trial and the general euphoria of the market. It's more than doubling in a few days. On the mission, XRP went from $0.5475 to $1.548 (+182.7%), with a lower to $0.5262 and a higher to $1.967.",
   "lesson": "The most hated assets can experience the most violent rebounds. On such a movement, secures some of the gains."
  },
  "teslastop21": {
   "title": "Tesla no longer accepts Bitcoin",
   "year": "May 2021",
   "diff": "Medium",
   "teaser": "The BTC is around $56,000. Elon Musk is about to tweet about the environmental impact of mining.",
   "story": "The 12 May 2021, Tesla suspends payments in Bitcoin invoking energy consumption of mining. The BTC loses more 10% in a few hours. On the mission, BTC moved from $56,421 to $49,015 (-13.1%), with a higher at $56,900 and a lower at $46,000.",
   "lesson": "An asset that depends on the moods of a single person is fragile. News out of market hours creates gaps."
  },
  "china21": {
   "title": "The Great crash of May 2021",
   "year": "May 2021",
   "diff": "Difficult",
   "teaser": "The BTC has already lost 25% since its record. China reiterates its warnings. Leveraging positions remain numerous.",
   "story": "The 19 May 2021, the crypto market is experiencing one of its worst days: the BTC falls to $30,000 in session, billions of long positions are liquidated and several platforms are saturating. On the mission, BTC moved from $43,538 to $37,252 (-14.4%), with a higher at $45,799 and a lower at $30,000.",
   "lesson": "The days of crash, the platforms themselves may no longer respond. Your stops must be laid before, not during."
  },
  "salvador21": {
   "title": "El Salvador Adopts Bitcoin",
   "year": "September 2021",
   "diff": "Medium",
   "teaser": "In a few hours, El Salvador will be the first country in the world to make Bitcoin a legal currency. BTC fans celebrate the event.",
   "story": "The 7 September 2021, day when Bitcoin becomes legal currency in El Salvador, the BTC drops by more than 10% in a few minutes, taking a wave of leveraged positions. On the mission, BTC moved from $51,401 to $46,332 (-9.9%), with a higher at $52,920 and a lower at $42,843.",
   "lesson": "The \"historic day\" expected by everyone is rarely a good day to buy."
  },
  "chinaban21": {
   "title": "Beijing declares crypto illegal",
   "year": "September 2021",
   "diff": "Medium",
   "teaser": "The market is recovering from El Salvador's crash. The Chinese central bank is convening a meeting on cryptos.",
   "story": "24 September 2021, the People's Bank of China declares all cryptocurrency transactions illegal. The market fell, but rebounded in part in the following days: the majority of Chinese actors had already left. On the mission, BTC went from $44,865 to $42,147 (-6.1%), with a higher at $45,200 and a lower at $40,675.",
   "lesson": "A news that is already partly known has less impact than it looks. Look at the reaction, not the title."
  },
  "bito21": {
   "title": "The first American Bitcoin ETF",
   "year": "October 2021",
   "diff": "Medium",
   "teaser": "The United States is about to authorize a first Bitcoin ETF, based on futures contracts. The BTC is back to its record.",
   "story": "The 19 October 2021, the ETF ProShares (BITO) made its debut on Wall Street. Bitcoin signs a new record on October 6 Zq, then consolidates. On the mission, BTC moved from $57,367 to $60,576 (+5.6%), with a lower to $56,818 and a higher to $67,000.",
   "lesson": "A new record after an expected event can be a summit or a stage. Keep a follower stop and let the market decide."
  },
  "ath21": {
   "title": "The summit of $69,000",
   "year": "November 2021",
   "diff": "Difficult",
   "teaser": "The BTC is in $67,000. American inflation has just climbed. Social networks are talking about $100,000 before Christmas.",
   "story": "The 10 November 2021, Bitcoin reaches its record around $69,000 after a high U.S. inflation figure. This is the top of the cycle: a long cash market begins. On the mission, BTC moved from $63,274 to $54,721 (-13.5%), with a higher at $69,000 and a lower at $53,500.",
   "lesson": "No one rings the bell at the top. The exit rules (stop, goal) protect better than the forecasts."
  },
  "dec21": {
   "title": "The Black Saturday of December",
   "year": "December 2021",
   "diff": "Difficult",
   "teaser": "The BTC is in $57,000 on a Friday night. The market is full of leveraged positions. Liquidity decreases at weekends.",
   "story": "On the night of the 3 to the 4 December 2021, the BTC fell by about 20% in a few minutes, until towards $42,000, in a cascade of liquidations, then rebounded in part. On the mission, BTC goes from $56,960 to $51,456 (-9.7%), with a higher at $57,600 and a lower at $42,000.",
   "lesson": "At the weekend, fewer players = less liquidity = more violent movements. Reduce the leverage before the weekend."
  },
  "sol21": {
   "title": "Solana Rocket",
   "year": "Summer 2021",
   "diff": "Extreme",
   "teaser": "A fast and cheap blockchain attracts NFT and DeFi projects. Its token, the SOL, is worth about thirty dollars.",
   "story": "As of August 2021, the SOL flew away and exceeded the $200 in September, driven by the enthusiasm for the NFT and the \"Ethereum killers\". A failure of 17 hours of the network in mid-September causes a brutal correction. On the mission, SOL moved from $28.62 to $203.9 (+612.5%), with a lower to $26.5 and a higher to $218.9.",
   "lesson": "A parabolic trend can be stopped net by a technical problem. On these assets, size counts more than input."
  },
  "london21": {
   "title": "Ethereum burns its costs",
   "year": "August 2021",
   "diff": "Difficult",
   "teaser": "The \"London\" update of Ethereum is approaching: part of the costs of each transaction will be destroyed. The ETH revolves around $2500.",
   "story": "The 5 August 2021, the London update (EIP-1559) is activated. The destroyed charges reduce ETH's net supply and the market continues to rise in August. On the mission, ETH moved from $2531 to $3285 (+29.8%), with a lower to $2442 and a higher to $3335.",
   "lesson": "A technical improvement that changes the economy of a token can support a trend. Buy the folds, not the peaks."
  },
  "fed22": {
   "title": "Fed becomes aggressive",
   "year": "January 2022",
   "diff": "Difficult",
   "teaser": "U.S. inflation has been at the highest in 40 years. The Fed suggests that it will raise its rates faster than expected.",
   "story": "At the end of January 2022, the prospect of rapid rate increases causes technological actions and Bitcoin, which passes under $35,000. On the mission, BTC went from $42,202 to $38,695 (-8.3%), with a higher at $43,505 and a lower at $32,917.",
   "lesson": "When money becomes more expensive, the most risky assets fall first. The crypto now follows the macro."
  },
  "ukraine22": {
   "title": "The invasion of Ukraine",
   "year": "February 2022",
   "diff": "Difficult",
   "teaser": "Russian troops are massed on the Ukrainian border. Markets hold their breath.",
   "story": "24 February 2022, Russia invades Ukraine. BTC fell in the morning with world markets, then rebounded sharply in the following days. On the mission, BTC moved from $38,783 to $44,103 (+13.7%), with a lower to $34,322 and a higher to $44,949.",
   "lesson": "In geopolitical shocks, the first reaction is rarely the right one. Do not sell panic without a plan, do not buy without a stop."
  },
  "hike22": {
   "title": "The first rate increase",
   "year": "March 2022",
   "diff": "Difficult",
   "teaser": "The Fed is about to raise its rates for the first time since 2018. Everyone knows that.",
   "story": "The 16 March 2022, the Fed raises its rates by a quarter of a point. The expected announcement, on the contrary, causes a relief rally on risky assets for two weeks. On the mission, BTC went from $37,777 to $45,811 (+21.3%), with a lower to $37,555 and a higher to $48,190.",
   "lesson": "When the decision is exactly what is expected, the market reacts to relief, not the news."
  },
  "celsius22": {
   "title": "Celsius blocks withdrawals",
   "year": "June 2022",
   "diff": "Difficult",
   "teaser": "A large crypto \"lender\" who promised high returns faced massive withdrawals. American inflation just surprised up.",
   "story": "The 12 June 2022, Celsius freezes the withdrawals of its customers. The next day, the market collapsed: the BTC broke the $25,000, then went under $20,000 a few days later. On the mission, BTC moved from $28,425 to $20,401 (-28.2%), with a higher at $28,545 and a lower at $20,112.",
   "lesson": "High performance on a platform = high risk. If you don't hold your keys, your money depends on its strength."
  },
  "june22": {
   "title": "The BTC goes under its record of 2017",
   "year": "June 2022",
   "diff": "Medium",
   "teaser": "The BTC has just broken $20,000, the top of 2017. Crypto (3AC) funds are in trouble.",
   "story": "The 18 June 2022, the Bitcoin falls to $17,600, under its record 2017, at the heart of the summer bankruptcies. The following rebound is fast but fragile. On the mission, BTC moved from $20,401 to $20,574 (+0.8%), with a higher at $21,365 and a lower at $17,622.",
   "lesson": "A broken symbolic level triggers forced sales. Let the cascade pass before thinking about buying."
  },
  "ethjul22": {
   "title": "The rally before the Merge",
   "year": "July 2022",
   "diff": "Extreme",
   "teaser": "The developers of Ethereum announce a provisional date for the transition to proof of stake. ETH fell under $1100.",
   "story": "Mid-July 2022, the announcement of a calendar for the Merge triggers a rally: the ETH wins more than 50% in a few weeks, in the middle of the downhill market. On the mission, ETH moved from $1096 to $1678 (+53.1%), with a lower to $1006 and a higher to $1785.",
   "lesson": "A dated catalyst can create a rally even in a downside market. Plan your release before the event itself."
  },
  "bnbhack22": {
   "title": "The bridge of the BNB Chain hacked",
   "year": "October 2022",
   "diff": "Easy",
   "teaser": "A pirate exploits a flaw in the BNB Chain bridge and creates chips from nothing. The blockchain is paused.",
   "story": "The 6 October 2022, about 570 million BNB dollars are fraudulently struck via a bridge. The network is shut down for a few hours and the BNB shrinks, but the majority of the funds are blocked in time. On the mission, BNB moved from $295.1 to $275.2 (-6.7%), with a higher at $295.7 and a lower at $271.6.",
   "lesson": "Bridges between blockchains are one of the weak points of the crypto. The price response depends on the speed and credibility of the response."
  },
  "solftx22": {
   "title": "Solana in the torment FTX",
   "year": "November 2022",
   "diff": "Extreme",
   "teaser": "The founder of FTX is one of Solana's biggest supporters. There are rumours about the solidity of its platform.",
   "story": "After the bankruptcy of FTX in early November 2022, the SOL, of which FTX and Alameda held much, collapses by more than 60% in a few days. On the mission, SOL moved from $36.9 to $12.06 (-67.3%), with a higher at $37.06 and a lower at $10.94.",
   "lesson": "When a central actor collapses, his entire ecosystem is affected. The risk of contagion is measured before, not after."
  },
  "jan23": {
   "title": "January rally 2023",
   "year": "January 2023",
   "diff": "Extreme",
   "teaser": "After FTX, no one wants crypto anymore. BTC vegetates under $17,000. American inflation begins to slow down.",
   "story": "In January 2023, Bitcoin gains close to 40% in a month, driven by the slowdown of inflation and by short-sellers caught in the trap. On the mission, BTC went from $16,832 to $23,061 (+37.0%), with a lower to $16,679 and a higher to $23,817.",
   "lesson": "The best increases start when no one believes in them. A conservative size allows you to stay in the movement."
  },
  "svb23": {
   "title": "Silicon Valley Bank's Bankruptcy",
   "year": "March 2023",
   "diff": "Difficult",
   "teaser": "A Californian bank that is highly related to tech announces losses. Its customers withdraw their money in mass. The stablecoin USDC has a part of its reserves.",
   "story": "10 March 2023, SVB goes bankrupt. The USDC loses its anchor to the dollar briefly and the BTC falls under $20,000. The 12 March at night, the authorities guarantee the deposits: the BTC goes up again and exceeds $26,000 in a few days. On the mission, BTC moved from $21,669 to $24,743 (+14.2%), with a lower to $19,549 and a higher to $24,820.",
   "lesson": "A banking crisis can first bring down the crypto... and then propel it when the central banks react."
  },
  "shapella23": {
   "title": "Shapella: ETH unlocked",
   "year": "April 2023",
   "diff": "Medium",
   "teaser": "The ETHs blocked in staking from 2020 will be able to be removed. Many fear a wave of sales.",
   "story": "The 12 April 2023, the Shapella update allows staking withdrawals. Against all expectations, the ETH climbs and exceeds $2000: dreaded sales do not happen. On the mission, ETH moved from $1910 to $2100 (+9.9%), with a lower to $1853 and a higher to $2129.",
   "lesson": "When everyone fears the same scenario, it is often already in the price."
  },
  "sec23": {
   "title": "SEC attacks Binance and Coinbase",
   "year": "June 2023",
   "diff": "Easy",
   "teaser": "The U.S. stockbroker is multiplying the actions against the crypto. A complaint against the largest platform in the world is preparing.",
   "story": "5 and 6 June 2023, SEC continues Binance and Coinbase. The market is shrinking, especially the tokens referred to as \"financial securities\". On the mission, BTC moved from $27,199 to $26,432 (-2.8%), with a higher at $27,455 and a lower at $25,351.",
   "lesson": "Regulatory risk first affects smaller assets. Bitcoin, better established legally, resists better."
  },
  "blackrock23": {
   "title": "BlackRock deposits a Bitcoin ETF",
   "year": "June 2023",
   "diff": "Difficult",
   "teaser": "The market is depressed by complaints from the SEC. The world's largest asset manager is preparing an announcement.",
   "story": "The 15 June 2023, BlackRock files a ETF Bitcoin in spot application. Other giants are following. The BTC returns above $30,000 in a week. On the mission, BTC went from $25,905 to $30,479 (+17.7%), with a lower at $24,800 and a higher at $31,432.",
   "lesson": "A change of actors (institutional ones) can return a depressed market. Checks when the price structure changes."
  },
  "xrpwin23": {
   "title": "Ripple wins against SEC",
   "year": "July 2023",
   "diff": "Extreme",
   "teaser": "Ripple's trial has been going on for more than two years. The judge must make a decision on the nature of the XRP.",
   "story": "13 July 2023, a federal judge considers that XRP's sales to individuals on platforms are not sales of financial securities. The XRP leapt more than 70% in the day. On the mission, XRP moved from $0.4734 to $0.7358 (+55.4%), with a lower to $0.4718 and a higher to $0.938.",
   "lesson": "A binary decision (yes/no) creates a huge gap in one direction or the other. Betting before is playing stack or face with lever."
  },
  "aug23": {
   "title": "The flash crash of August 2023",
   "year": "August 2023",
   "diff": "Medium",
   "teaser": "BTC has been stuck to $29,000 for weeks. Volatility has been at the lowest in years.",
   "story": "The 17 August 2023, the BTC falls by more than 10% in a few minutes, until towards $25,000, in a cascade of liquidations on a liquid market. On the mission, BTC moved from $29,165 to $26,177 (-10.2%), with a higher at $29,235 and a lower at $25,166.",
   "lesson": "Very low volatility never lasts. The calm pushes to increase the lever... just before the movement."
  },
  "grayscale23": {
   "title": "Grayscale wins justice",
   "year": "August 2023",
   "diff": "Medium",
   "teaser": "Grayscale contests before the courts the SEC's refusal to transform its Bitcoin fonds into ETF. The decision falls today.",
   "story": "29 Aug. 2023, the Court of Appeal gave Grayscale a correct answer. The BTC jumps by about 6% in an hour, then returns part of its winnings in the following days. On the mission, BTC moved from $26,120 to $25,805 (-1.2%), with a higher at $28,143 and a lower at $25,334.",
   "lesson": "A jump on new is not a trend until the next highs confirm."
  },
  "fakeetf23": {
   "title": "False approval of ETF",
   "year": "October 2023",
   "diff": "Medium",
   "teaser": "A highly-tracked crypto media release as a matter of urgency: \"The SEC approves BlackRock's Bitcoin ETF.\" No one checked.",
   "story": "The 16 October 2023, the false news makes the BTC from $27,900 jump to near $30,000 in a few minutes, before the denial brings it back. A week later, the market is leaving for good. On the mission, BTC moved from $27,154 to $28,714 (+5.7%), with a lower to $27,113 and a higher to $30,000.",
   "lesson": "Check the source before trading a new one. People who bought the tweet bought the peak of the peak."
  },
  "binance23": {
   "title": "Binance pleads guilty",
   "year": "November 2023",
   "diff": "Medium",
   "teaser": "The US authorities are about to announce an agreement with Binance. The founder of the platform would be concerned.",
   "story": "The 21 November 2023, Binance agrees to pay more than 4 billion dollars and its founder leaves management. The BNB is declining, but the market welcomes the end of the uncertainty. On the mission, BNB moved from $247.5 to $235.2 (-5.0%), with a higher at $271.9 and a lower at $224.",
   "lesson": "The end of uncertainty can be good news, even if the agreement is expensive."
  },
  "sol23": {
   "title": "The Rebirth of Solana",
   "year": "End 2023",
   "diff": "Extreme",
   "teaser": "After the fall of FTX, Solana was given for dead. SOL is worth about twenty dollars.",
   "story": "In the fourth quarter of 2023, the SOL is multiplied by five, driven by the recovery of its ecosystem and the arrival of new popular chips. On the mission, SOL went from $22 to $92.12 (+318.7%), with a lower to $21.66 and a higher to $126.4.",
   "lesson": "An asset that everyone has abandoned can be reborn. The market does not forget, but it forgives quickly when users return."
  },
  "ath24": {
   "title": "New record before the halving",
   "year": "March 2024",
   "diff": "Difficult",
   "teaser": "The Bitcoin ETF buys every day. The BTC is approaching its 2021 record, while the halving is still coming.",
   "story": "The 14 Mar 2024, Bitcoin exceeds $73,000, a first before a halving, carried by purchases of ETF. A correction of several weeks follows. On the mission, BTC moved from $61,131 to $67,841 (+11.0%), with a lower to $59,005 and a higher to $73,777.",
   "lesson": "When a new source of demand arrives, history does not always repeat itself. \"cycles\" are not laws."
  },
  "iran24": {
   "title": "Iranian weekend attack",
   "year": "April 2024",
   "diff": "Medium",
   "teaser": "Tensions between Iran and Israel are on the rise. On Saturday night, traditional markets are closed... except for crypto.",
   "story": "The 13 April 2024, at the announcement of an attack by Iranian drones against Israel, the BTC fell by more than 8% in a few hours, the only open market to react, and then resumed. On the mission, BTC moved from $70,904 to $63,095 (-11.0%), with a higher at $70,976 and a lower at $60,661.",
   "lesson": "On the weekend, crypto absorbs only global shocks. Less liquidity = more brutal movements."
  },
  "halving24": {
   "title": "The fourth halving",
   "year": "April 2024",
   "diff": "Medium",
   "teaser": "The halving is approaching. This time, the prize has already broken its record before the event.",
   "story": "20 April 2024, the fourth halving reduces the reward of miners to 3.125 BTC. The price then changes in rows for months. On the mission, BTC moved from $63,793 to $63,165 (-1.0%), with a higher at $67,232 and a lower at $56,553.",
   "lesson": "After a very publicized event, a market can enter the range. Trend strategies suffer, the range trading shines."
  },
  "ethetf24": {
   "title": "The shift on the ETF Ethereum",
   "year": "May 2024",
   "diff": "Difficult",
   "teaser": "Everyone thinks the SEC will refuse the ETF Ethereum in spot. The ETH is around $3100.",
   "story": "20 May 2024, information indicates that SEC is asking candidates to update their ETF Ethereum records. ETH leapt from near 20% in one day. On the mission, ETH went from $3071 to $3784 (+23.2%), with a lower at $3048 and a higher at $3949.",
   "lesson": "When consensus is unanimous, the risk is in surprise. The \"obvious\" shorts are the most dangerous."
  },
  "gox24": {
   "title": "Mt. Gox repays, Germany sells",
   "year": "July 2024",
   "diff": "Medium",
   "teaser": "The creditors of Mt. Gox, a platform in bankruptcy since 2014, will recover their bitcoins. A European state also sells seized BTC.",
   "story": "Early July 2024, Mt. Gox begins and the German government flows close to 50,000 BTC seized. The BTC falls to $54,000, and then goes back to the end of sales. On the mission, BTC moved from $61,706 to $60,084 (-2.6%), with a higher at $63,862 and a lower at $53,486.",
   "lesson": "A known and time-limited sales pressure ends up exhausting. The rebound often starts when the last seller has finished."
  },
  "ethlaunch24": {
   "title": "ETF Ethereum starts",
   "year": "July 2024",
   "diff": "Extreme",
   "teaser": "ETF Ethereum in spot start trading on July 3rd. Fans hope for the same effect as Bitcoin.",
   "story": "After their launch on the 23 July 2024, the ETF Ethereum recorded cash outflows on a former Grayscale fund. The ETH retreated and was taken away by the crash of the 5 August. On the mission, ETH went from $3504 to $2451 (-30.0%), with a higher at $3563 and a lower at $2111.",
   "lesson": "Copying a past scenario (\"like the Bitcoin ETF\") rarely works identically."
  },
  "fedcut24": {
   "title": "The Fed drops its 0.5 point rates",
   "year": "September 2024",
   "diff": "Medium",
   "teaser": "For the first time since 2020, the Fed is going to lower its rates.",
   "story": "The 18 September 2024, the Fed lowers its rates by half a point, more than part of the market expected. The BTC dates back over $60,000 in the following days. On the mission, BTC moved from $59,993 to $62,629 (+4.4%), with a lower to $57,493 and a higher to $66,498.",
   "lesson": "A higher-than-expected rate drop supports risky assets. The size of the surprise counts more than the decision itself."
  },
  "100k24": {
   "title": "The BTC crosses $100,000",
   "year": "December 2024",
   "diff": "Medium",
   "teaser": "The BTC has been around $96,000 for two weeks. $100,000's round figure attracts all eyes.",
   "story": "In the night of 4 to 5 December 2024, Bitcoin is over $100,000 for the first time. A few hours later, a wave of liquidations caused him to fall abruptly, before he returned to the top. On the mission, BTC moved from $95,850 to $101,110 (+5.5%), with a higher at $104,088 and a lower at $90,500.",
   "lesson": "Round numbers attract orders... and traps... don't put your stop just below a level everyone's looking at."
  },
  "hawk24": {
   "title": "The fall in falcon rates",
   "year": "December 2024",
   "diff": "Medium",
   "teaser": "The BTC is at its peak, above $106,000. The Fed is still lowering its rates tonight, but could announce a break.",
   "story": "The 18 December 2024, the Fed lowers its rates but announces fewer decreases for 2025. The shares fall and the BTC loses about 10% in two days. On the mission, BTC moved from $106,808 to $97,101 (-9.1%), with a higher at $108,353 and a lower at $92,233.",
   "lesson": "What matters is the announced future (the next decisions), not just the decision of the day."
  },
  "dogenov24": {
   "title": "The DOGE and the \"Department\" D.O.G.E.",
   "year": "November 2024",
   "diff": "Extreme",
   "teaser": "Candidate Trump promises a \"Department of Government Efficiency\", short D.O.G.E. The Dogecoin is worth about $0.16.",
   "story": "After the election of the 5 November 2024, the Dogecoin is multiplied by almost three in a few days, carried by the wink of the future \"D.O.G.E.\". On the mission, DOGE went from $0.1514 to $0.3927 (+159.4%), with a lower to $0.1482 and a higher to $0.4386.",
   "lesson": "A memcoin lives with attention. When attention moves, the fall is as fast as the rise."
  },
  "xrpnov24": {
   "title": "The Great Awakening of the XRP",
   "year": "End 2024",
   "diff": "Extreme",
   "teaser": "The XRP has been stagnating for years around $0.50. The American election gives hope for a change in the attitude of the SEC.",
   "story": "After the November election 2024 and the announcement of the departure of the president of the SEC, the XRP is multiplied by more than four in a few weeks. On the mission, XRP moved from $0.5035 to $2.523 (+401.1%), with a lower to $0.5019 and a higher to $2.909.",
   "lesson": "A change of regime (regulatory, political) can unlock an asset that has been frozen for years."
  },
  "inaug25": {
   "title": "The President's address",
   "year": "January 2025",
   "diff": "Easy",
   "teaser": "The new U.S. president is sworn in on Monday. Friday night, he launches his own mecoin.",
   "story": "The 20 January 2025, the day of the investiture, the Bitcoin reaches a record close to $109,000... then falls: the inaugural speech does not mention crypto. On the mission, BTC moved from $102,238 to $105,100 (+2.8%), with a lower to $99,550 and a higher to $109,588.",
   "lesson": "When the expectations are at maximum, the slightest disappointment causes the price to fall. Cash a part before D-Day."
  },
  "deepseek25": {
   "title": "DeepSeek Shock",
   "year": "January 2025",
   "diff": "Easy",
   "teaser": "A Chinese start-up publishes a IA model as good as the best, trained for a fraction of the cost. Tech investors panic.",
   "story": "The 27 January 2025, the release of DeepSeek causes Nvidia to fall from near 17% into one session. Bitcoin also retreats, before it recovers. On the mission, BTC moved from $104,819 to $105,301 (+0.5%), with a lower to $97,778 and a higher to $105,596.",
   "lesson": "The crypto is now correlated with technological actions: a shock on the IA can cause your BTC to fall."
  },
  "feb25": {
   "title": "The Sunday of the rates",
   "year": "February 2025",
   "diff": "Difficult",
   "teaser": "The United States announces tariffs against Canada, Mexico and China on a Saturday night. Crypto is the only open market.",
   "story": "The 2 and 3 February 2025, the crypt saw one of the biggest days of liquidation in its history: the ETH lost more 25% at a time, before rebounding to the announcement of a break for Mexico and Canada. On the mission, ETH moved from $3118 to $2788 (-10.6%), with a higher at $3163 and a lower at $2125.",
   "lesson": "Weekend shocks are played on the crypt alone. A large stop and a small size are better than no stop."
  },
  "bybit25": {
   "title": "The biggest hack in history",
   "year": "February 2025",
   "diff": "Medium",
   "teaser": "A large trading platform announces an incident on one of its \"cold\" wallets. Withdrawals are accelerating.",
   "story": "The 21 February 2025, Bybit is being stolen about 1.5 billion dollars from ETH, the largest theft in crypt history, attributed to North Korean pirates. The platform honours all withdrawals and ETH holds better than expected. On the mission, ETH moved from $2738 to $2514 (-8.2%), with a higher at $2857 and a lower at $2470.",
   "lesson": "A solid platform that pays back reassures. The real risk is the platform that can't pay."
  },
  "reserve25": {
   "title": "The crypto strategic reserve",
   "year": "March 2025",
   "diff": "Medium",
   "teaser": "One Sunday, the U.S. president announced a \"strategic crypto reserve.\"",
   "story": "The 2 March 2025, the announcement of an American reserve including several cryptos makes the market bogged down... which makes most of its winnings the next day, for lack of details. A few days later, it was learned that the reserve would consist of cryptos already seized, without any planned purchase. On the mission, BTC went from $86,065 to $89,932 (+4.5%), with a higher at $95,000 and a lower at $81,500.",
   "lesson": "A leap on a political announcement without details often deflates. Wait for the facts."
  },
  "may25": {
   "title": "Back to the record",
   "year": "May 2025",
   "diff": "Medium",
   "teaser": "A month after the price shock, Bitcoin erased all of its decline. It is approaching its January record.",
   "story": "The 22 may 2025, Bitcoin signs a new record around $111,000, carried by purchases of ETF and companies that accumulate BTC. On the mission, BTC moved from $97,031 to $108,930 (+12.3%), with a lower to $96,876 and a higher to $111,980.",
   "lesson": "After a crash, the market can come back faster than you think. Selling under panic is expensive."
  },
  "iran25": {
   "title": "U.S. Hits on Iran",
   "year": "June 2025",
   "diff": "Easy",
   "teaser": "The war between Israel and Iran has been going on for a week. Weekends are approaching and crypto is the only open market.",
   "story": "The 22 June 2025, after the American strikes on Iranian nuclear sites, Bitcoin briefly passes under $100,000, and then strongly dates back to the announcement of a ceasefire. On the mission, BTC moved from $103,298 to $106,083 (+2.7%), with a lower to $98,200 and a higher to $106,290.",
   "lesson": "Wars are frightening, but markets anticipate de-escalation. Selling to the height of fear is often a mistake."
  },
  "july25": {
   "title": "The Crypto Week of Washington",
   "year": "July 2025",
   "diff": "Medium",
   "teaser": "The U.S. Congress spends a week on crypto laws. The BTC exceeds its record.",
   "story": "Mid-July 2025, Bitcoin exceeds $120,000 during Crypto Week, and a law governing stablecoins is adopted. On mission, BTC goes from $108,263 to $119,093 (+10.0%), with a lower to $107,430 then a higher to $123,218.",
   "lesson": "A bottom trend follows with a follower stop: no need to guess the top."
  },
  "eth25": {
   "title": "ETH catch up",
   "year": "Summer 2025",
   "diff": "Extreme",
   "teaser": "Listed companies are starting to accumulate ETH in their cash flow. ETH is still far from its 2021 record.",
   "story": "During the summer of 2025, the ETH more than doubled and finally beats its record of 2021 at the end of August, carried by the companies \"Cash ETH\" and the ETF. On the mission, ETH moved from $2448 to $4199 (+71.5%), with a lower to $2373 and a higher to $4957.",
   "lesson": "An asset that is lagging behind the rest of the market can catch up at once. Patience pays off if your scenario remains valid."
  },
  "oct25": {
   "title": "The biggest liquidation in history",
   "year": "October 2025",
   "diff": "Medium",
   "teaser": "The BTC has just beat a record at more than $125,000. The lever is everywhere. On Friday, the White House threatens China with new rates.",
   "story": "The 10 October 2025, after 100%'s threat of customs duties on China, the crypto market is undergoing the biggest wave of liquidations in its history (more than 19 billion dollars). Some cryptos lose more than half their value in a few minutes. On the mission, BTC moved from $122,738 to $114,180 (-7.0%), with a higher at $123,763 and a lower at $102,000.",
   "lesson": "The lever turns an ordinary drop into a disaster. On that day, only those without levers or with a stop survived."
  },
  "goldoct25": {
   "title": "Gold stumbles after its record",
   "year": "October 2025",
   "diff": "Extreme",
   "teaser": "The gold has just passed $4300 the ounce. The queues lie in front of the jewellers. Everyone wants to buy some.",
   "story": "The 21 October 2025, gold has experienced its largest daily decline in years, after an almost vertical rise. Late buyers lose big. On the mission, gold (PAXG) went from $4142 to $3968 (-4.2%), with a higher at $4790 and a lower at $3900.",
   "lesson": "Even the safest safe haven value can fall abruptly after a package. Do not confuse safe active and safe price."
  },
  "gold25apr": {
   "title": "Gold above $3500",
   "year": "April 2025",
   "diff": "Extreme",
   "teaser": "The price shock is making the stock and the dollar waver. Investors are looking for a safe haven.",
   "story": "In April 2025, gold jumped and exceeded $3500 the ounce on April 4th, before a quick correction when trade tensions eased a little. On the mission, gold (PAXG) went from $3005 to $3343 (+11.2%), with a lower to $2990 and a higher to $3523.",
   "lesson": "In times of crisis, gold attracts the money that flees, but even corrects it after too fast a rise."
  },
  "eurusd25": {
   "title": "The dollar's falling",
   "year": "April 2025",
   "diff": "Extreme",
   "teaser": "US tariffs are worrying foreign investors. The euro is worth 1.08 dollars.",
   "story": "In April 2025, the dollar declined sharply: the EUR/USD rose from about 1.08 to over 1.14 in a few weeks. Investors doubt US policy. On the mission, the EUR/USD moves from 1.0823 to 1.1445 (+5.7%), with a lower to 1.0777 and a higher to 1.1472.",
   "lesson": "On the forex, a 5% movement in a month is huge. Without excessive leverage, it is a tendency to follow; with ×50, it is liquidation."
  },
  "parity22": {
   "title": "The euro goes under the dollar",
   "year": "Summer 2022",
   "diff": "Extreme",
   "teaser": "The war in Ukraine and the energy crisis hit Europe. The Fed rises its rates much faster than the BCE.",
   "story": "In July 2022, the EUR/USD fell to parity (1 euro = 1 dollar) for the first time since 2002, and then continued to decline until autumn. On the mission, the EUR/USD goes from 1.0436 to 0.9847 (-5.6%), with a higher at 1.0614 and a lower at 0.9806.",
   "lesson": "Interest rate differentials drive currencies. When a central bank rises faster than the other, its currency increases."
  },
  "dollar20": {
   "title": "The rush to the dollar",
   "year": "March 2020",
   "diff": "Extreme",
   "teaser": "The pandemic is spreading, and companies around the world are looking for dollars to pay their debts.",
   "story": "In March 2020, panic created a shortage of dollars: EUR/USD went from about 1.14 to 1.07 in two weeks, before the Fed opened dollar lines to other central banks. On the mission, the EUR/USD moves from 1.1008 to 1.0578 (-3.9%), with a higher at 1.1704 and a lower at 1.0480.",
   "lesson": "In crisis, everyone wants cash in dollars. Even major currencies can move from 5% very quickly."
  },
  "nov25": {
   "title": "The BTC returns its gains of the year",
   "year": "November 2025",
   "diff": "Difficult",
   "teaser": "One month after its record, the BTC is struggling to bounce back. ETFs record exits. Companies that accumulate BTC slow down their purchases.",
   "story": "In November 2025, Bitcoin returns to $90,000, erasing its gains of the year, in a market without marginal buyer. On the mission, BTC goes from $109,608 to $86,637 (-21.0%), with a higher to $111,250 then a lower to $86,100.",
   "lesson": "A downward trend is recognized at its highest and lowest. Don't buy every drop: wait for a change of structure."
  },
  "ethjan18": {
   "title": "The top of the ETH in 2018",
   "year": "January 2018",
   "diff": "Extreme",
   "teaser": "ETH has been multiplied by more than 100 in one year. Hundreds of projects raise funds in ETH via ICO.",
   "story": "The 13 January 2018, the ETH reached its record of the time, above $1400. ICO-funded projects sell their ETH and the price collapses in the following weeks. On the mission, ETH went from $1123 to $1119 (-0.4%), with a higher at $1440 and a lower at $755.",
   "lesson": "When those who have raised funds in an asset have to sell it to pay their expenses, the pressure on the seller lasts a long time."
  },
  "ethcovid20": {
   "title": "The ETH divided by two",
   "year": "March 2020",
   "diff": "Extreme",
   "teaser": "The ETH is worth about $190. The pandemic causes global stock exchanges to plunge. On Ethereum, DeFi loans guaranteed by ETH are approaching their liquidation threshold.",
   "story": "The 12 and 13 March 2020, the ETH loses almost half of its value. The saturated network, the costs explode, and automatic liquidations on the DeFi take place at aberrant prices. On the mission, ETH moved from $196.5 to $126.1 (-35.8%), with a higher at $198.5 and a lower at $86.",
   "lesson": "In a fall, forced liquidations accelerate the decline. Never borrow to the maximum of its capacity."
  },
  "btcjan21": {
   "title": "The BTC to $40,000... and the fall",
   "year": "January 2021",
   "diff": "Difficult",
   "teaser": "The BTC has doubled in one month and surpasses $40,000. The mainstream media talk about it every night.",
   "story": "The 8 January 2021, Bitcoin approaches $42,000. The 11 January, it falls by more than 20% compared to this summit, before stabilising. On the mission, BTC moved from $33,950 to $35,468 (+4.5%), with a higher at $41,950 and a lower at $30,420.",
   "lesson": "After a vertical rise, a correction of 20% is normal. It is the lever positions that transform it into a carnage."
  },
  "elonbio21": {
   "title": "#bitcoin in Elon Musk's bio",
   "year": "January 2021",
   "diff": "Difficult",
   "teaser": "The BTC fell back around $32,000. Tesla's boss, followed by tens of millions of people, changes his Twitter profile.",
   "story": "29 January 2021, Elon Musk adds #bitcoin to his Twitter biography. The BTC jumps by about 20% in an hour, then returns part of that gain. On the mission, BTC moved from $31,437 to $34,183 (+8.7%), with a lower to $31,162 and a higher to $38,532.",
   "lesson": "A leap caused by a tweet has no lasting foundation. If you enter it, it's with a tight stop and a short goal."
  },
  "doge420": {
   "title": "The \"Doge Day\" of the 20 April",
   "year": "April 2021",
   "diff": "Extreme",
   "teaser": "Dogecoin fans are preparing a \"Doge Day\" for the 20 April. The DOGE has already been multiplied four times in a week.",
   "story": "Mid-April 2021, the Dogecoin flew into the euphoria, then the \"Doge Day\" of the 20 April disappointed: the course fell sharply. On the mission, DOGE went from $0.07433 to $0.2716 (+265.4%), with a lower to $0.0685 then a higher to $0.45.",
   "lesson": "An appointment set in advance by a community often becomes the time when the first ones sell."
  },
  "ethmay21": {
   "title": "ETH loses half in a week",
   "year": "May 2021",
   "diff": "Extreme",
   "teaser": "The ETH has just surpassed $4000 for the first time. The entire crypto market is in euphoria.",
   "story": "The 12 May 2021, the ETH hit a record close to $4400. A week later, with the crash of the 19 May, he fell under $2000 at his lowest. On the mission, ETH moved from $3924 to $2648 (-32.5%), with a higher at $4373 and a lower at $1729.",
   "lesson": "A record is never a guarantee. On a very volatile asset, the stop must be placed at the entrance."
  },
  "salvadorlaw21": {
   "title": "El Salvador Votes Bitcoin Law",
   "year": "June 2021",
   "diff": "Difficult",
   "teaser": "After the crash of May, the BTC oscillates around $35,000. The President of El Salvador announces a new bill.",
   "story": "The 9 June 2021, El Salvador's parliament adopts the law making Bitcoin a legal currency. The BTC bounced sharply on that day, but did not leave its range of summer. On the mission, BTC moved from $35,796 to $31,609 (-11.7%), with a lower to $31,000 and a higher to $41,330.",
   "lesson": "A bounce in a range is not a range output. Wait for the breakup confirmed before betting on a trend."
  },
  "amazon21": {
   "title": "The Amazon rumor",
   "year": "July 2021",
   "diff": "Difficult",
   "teaser": "The BTC comes out of a difficult month around $30,000. A British newspaper says Amazon is preparing the acceptance of Bitcoin.",
   "story": "The 26 July 2021, Amazon's rumors cause a hunt for open sellers: the BTC exceeds $39,000 before the giant denies. However, the increase continues in the following weeks. On the mission, BTC moved from $34,258 to $40,020 (+16.8%), with a lower to $33,851 and a higher to $40,900.",
   "lesson": "A false rumor can still launch a trend if the market was too pessimistic."
  },
  "solout21": {
   "title": "Solana breaks down",
   "year": "September 2021",
   "diff": "Difficult",
   "teaser": "The SOL is at its record level, above $200. A highly anticipated sale of chips attracts an avalanche of robots on the network.",
   "story": "The 14 September 2021, the Solana network stops for about 17 hours, saturated with transactions. The SOL shrinks, even if the failure does not prevent exchanges on the platforms. On the mission, SOL moved from $160.2 to $138.9 (-13.3%), with a higher at $175 and a lower at $134.",
   "lesson": "When a blockchain breaks down, doubt about its reliability weighs on its token. Technical risk is part of the risk."
  },
  "goldwar22": {
   "title": "Gold in the War",
   "year": "March 2022",
   "diff": "Difficult",
   "teaser": "Russia invades Ukraine. Sanctions strike its central bank. Investors run for gold.",
   "story": "Early March 2022, the gold approaches its record around $2070 the ounce, and then retreats sharply in the following weeks when the panic falls. On the mission, gold (PAXG) went from $1939 to $2003 (+3.3%), with a higher at $2076 and a lower at $1878.",
   "lesson": "The fear premium quickly swells and deflates quickly. Buying a refuge at the height of the crisis means paying for fear at a high price."
  },
  "btccpi22": {
   "title": "Inflation slows in the midst of the crisis FTX",
   "year": "November 2022",
   "diff": "Medium",
   "teaser": "FTX is collapsing and BTC is under $17,000. This morning, the United States is publishing its inflation figure.",
   "story": "10 November 2022, U.S. inflation comes out lower than expected. Despite FTX's bankruptcy, the BTC rebounded sharply during the day with all risky assets. On the mission, BTC moved from $15,923 to $16,812 (+5.6%), with a lower to $15,754 and a higher to $18,199.",
   "lesson": "The macro can dominate even a cryptic crisis. Only one news doesn't make a market: look at the whole thing."
  },
  "eurcpi22": {
   "title": "The euro climbs the slope",
   "year": "November 2022",
   "diff": "Extreme",
   "teaser": "The euro has fallen below parity for months. Markets are looking for the slightest sign that US inflation is slowing down.",
   "story": "The 10 November 2022, a lower than expected U.S. inflation, drops the dollar: EUR/USD takes about 2% in one day, its largest increase in years, and returns permanently above parity. On the mission, the EUR/USD moves from 0.9906 to 1.0258 (+3.6%), with a lower to 0.9600 and a higher to 1.0470.",
   "lesson": "When a massive consensus (\"the dollar can only rise\") is too installed, the reversal is violent."
  },
  "goldsvb23": {
   "title": "Gold benefits from the banking crisis",
   "year": "March 2023",
   "diff": "Difficult",
   "teaser": "American banks are bankrupt, Credit Suisse is vacillating. Gold is around $1820 the ounce.",
   "story": "In March 2023, the banking crisis and the bets on the end of the rate hikes pushed gold above $2000 the ounce in two weeks. On the mission, gold (PAXG) went from $1805 to $1974 (+9.4%), with a lower to $1797 and a higher to $2017.",
   "lesson": "Gold rises when confidence in the financial system declines and when real rates are expected to fall."
  },
  "goldoct23": {
   "title": "Gold and the attack on the 7 October",
   "year": "October 2023",
   "diff": "Difficult",
   "teaser": "Gold has just reached a seven-month low. U.S. rates are at the highest since 2007.",
   "story": "After Hamas attacked Israel on October 2, 2023, gold jumped by about 10% in three weeks, despite high interest rates. On the mission, gold (PAXG) went from $1830 to $1965 (+7.4%), with a lower to $1823 and a higher to $1979.",
   "lesson": "A geopolitical shock can turn a downward trend. \"obvious\" shorts on safe haven values are dangerous in times of tension."
  },
  "ethbr23": {
   "title": "BlackRock targets the ethereum",
   "year": "November 2023",
   "diff": "Medium",
   "teaser": "The market is waiting for the Bitcoin ETF. ETH is lagging behind, around $1900.",
   "story": "The 9 November 2023, BlackRock records an iShares Ethereum Trust in Delaware State, the first step towards a ETF Ethereum. ETH exceeds $2000 during the day. On the mission, ETH moved from $1892 to $2021 (+6.9%), with a lower to $1850 and a higher to $2137.",
   "lesson": "The institutions that arrive on an asset create a new narrative. Check out the first steps, not just the final approval."
  },
  "goldmar24": {
   "title": "Gold escapes from its range",
   "year": "March 2024",
   "diff": "Difficult",
   "teaser": "Gold has been rotating around $2000 the ounce for months without achieving a lasting takeoff.",
   "story": "At the beginning of March 2024, gold broke its resistance and followed the records, carried by purchases from central banks, especially Chinese. On the mission, gold (PAXG) went from $2008 to $2118 (+5.5%), with a lower at $1989 and a higher at $2174.",
   "lesson": "A break after a long range is a powerful signal. The previous range gives an idea of the objective."
  },
  "sol24": {
   "title": "The madness of the mecoins on Solana",
   "year": "March 2024",
   "diff": "Extreme",
   "teaser": "Thousands of mecoins launch every day on Solana. Some do ×100 in a few hours. It takes SOL to participate.",
   "story": "In March 2024, the memecoins' frenzy pushed SOL towards $200. Speculation calmed down at the end of the month and SOL corrected. On the mission, SOL went from $125.7 to $191.8 (+52.6%), with a lower to $105 then a higher to $210.2.",
   "lesson": "When the demand for a token comes from a fashion, it stops with fashion."
  },
  "ethyen24": {
   "title": "ETH in the Yen crash",
   "year": "August 2024",
   "diff": "Difficult",
   "teaser": "The ETF Ethereums have just been launched but the ETH is falling back. On the weekend, rumors of massive sales are circulating. On Monday, Asian markets will open.",
   "story": "The 5 August 2024, during the unwinding of the carrier trade on the yen, the ETH loses more 20% in a few hours, more than Bitcoin. On the mission, ETH moved from $2904 to $2343 (-19.3%), with a higher at $2935 and a lower at $2111.",
   "lesson": "In a liquidity crisis, the most volatile assets fall the most. A smaller position on a more volatile asset is the rule."
  },
  "goldnov24": {
   "title": "Gold retreats after election",
   "year": "November 2024",
   "diff": "Difficult",
   "teaser": "Gold is at its record, near $2800 the ounce. The American election is approaching.",
   "story": "After the election of the 5 November 2024, the dollar and the assets \"Trump\" rise; gold drops by about 8% in ten days before leaving. On the mission, gold (PAXG) went from $2754 to $2570 (-6.7%), with a higher at $2768 and a lower at $2542.",
   "lesson": "When money moves to other bets, even a solid trend is subject to net corrections."
  },
  "soltrump25": {
   "title": "The memecoin TRUMP ignites Solana",
   "year": "January 2025",
   "diff": "Extreme",
   "teaser": "On Friday night, the future US president launches his mecoin on the Solana blockchain. Millions of people want to buy them.",
   "story": "The 18 and 19 January 2025, the rush on the TRUMP token blew up SOL's demand, which beats its record near $295... and then retreats the day after the inauguration. On the mission, SOL went from $211.1 to $242.2 (+14.7%), with a lower at $209.8 and a higher at $295.8.",
   "lesson": "The fuel of a blockchain rises with the activity it hosts, then goes down when the euphoria passes."
  },
  "eurfiscal25": {
   "title": "Germany Opens Valves",
   "year": "March 2025",
   "diff": "Extreme",
   "teaser": "The euro is worth 1.04 dollars. In Germany, the future Chancellor negotiates a huge investment plan.",
   "story": "At the beginning of March 2025, Germany announced a relaxation of its debt restraint to finance defence and infrastructure. EUR/USD has been one of its best weeks in years. On the mission, the EUR/USD goes from 1.0375 to 1.0868 (+4.8%), with a lower to 1.0307 and a higher to 1.0947.",
   "lesson": "A historic budgetary decision can change the attractiveness of a currency overnight."
  },
  "xrpjul25": {
   "title": "XRP beats 2018 record",
   "year": "July 2025",
   "diff": "Extreme",
   "teaser": "The XRP has never exceeded its record of January 2018. The US Congress is preparing several laws in favor of crypto.",
   "story": "Mid-July 2025, the XRP finally surpasses its record of 2018, above $3.50, during the Washington Crypto Week, and then corrects. On the mission, XRP moved from $2.221 to $3.604 (+62.3%), with a lower to $2.201 and a higher to $3.661.",
   "lesson": "Beating an old record frees an asset of its sellers \"trapped\". But the euphoria around the record also attracts profit taking."
  },
  "bnboct25": {
   "title": "The BNB above $1000",
   "year": "October 2025",
   "diff": "Extreme",
   "teaser": "The BNB was over $1000 for the first time. The BNB Chain's memcoins attract a host of buyers.",
   "story": "At the beginning of October 2025, the BNB chained the records, carried by the activity of its blockchain, then crossed the crash of the 10 October and the volatility that followed. On the mission, BNB moved from $968.5 to $1214 (+25.3%), with a lower to $860.1 and a higher to $1375.",
   "lesson": "Records and crashess can be followed a few days apart. The follower stop protects the accumulated earnings."
  },
  "mstr20": {
   "title": "A company puts its cash in Bitcoin",
   "year": "August 2020",
   "diff": "Medium",
   "teaser": "The BTC is around $11,500. A software company listed in Nasdaq is looking for something to do with its cash flow.",
   "story": "The 11 August 2020, MicroStrategy announces that it bought for 250 million Bitcoin dollars. Other companies will follow. In the short term, the market hesitates and corrects. On the mission, BTC moved from $11,594 to $11,764 (+1.5%), with a lower to $11,125 and a higher to $12,468.",
   "lesson": "Important background news is not always seen immediately in the price. The short and long term tell different stories."
  },
  "ethtop21": {
   "title": "ETH record at $4800",
   "year": "November 2021",
   "diff": "Difficult",
   "teaser": "The ETH has reached a new record. The NFT and the metavers are making the headlines. Facebook just renamed Meta.",
   "story": "The 10 November 2021, the ETH reaches its record of this cycle, near $4870. In the following weeks, it fell back with the rest of the market. On the mission, ETH moved from $4474 to $4525 (+1.1%), with a higher at $4868 and a lower at $3956.",
   "lesson": "A fashionable story (metavers, NFT) at the top of the cycle is often the sign that the last buyers have arrived."
  },
  "dogeelon22": {
   "title": "Elon buys Twitter",
   "year": "October 2022",
   "diff": "Extreme",
   "teaser": "Elon Musk is about to finalize the purchase of Twitter. His fans hope that the Dogecoin will become a means of payment there.",
   "story": "At the end of October 2022, after the finalisation of the Twitter buyout by Elon Musk, the Dogecoin has more than doubled in a few days. On the mission, DOGE went from $0.07265 to $0.1177 (+62.1%), with a lower at $0.07172 and a higher at $0.1515.",
   "lesson": "An asset linked to a person reacts to his actions. This type of increase depends on a hope, not figures."
  }
 },
 "g": {
  "atm": [
   "ATM (currency)",
   "An option whose strike is equal to the current price (or forward rate) is the most traded and volatile option."
  ],
  "nominal": [
   "Nominal",
   "The amount covered by the option, for example 5 million euros. The premium and the Greeks are multiplied by this amount."
  ],
  "points-terme": [
   "forward points",
   "The difference between forward rate and in spot in pips is due to the difference in interest rates between the two currencies."
  ],
  "garman-kohlhagen": [
   "Garman-Kohlhagen",
   "The version of Black-Scholes for currencies: it takes into account the two interest rates (the euro and the dollar)."
  ],
  "skew": [
   "Skew",
   "The difference in volatility between calls and distant puts. A \"put-side\" skew means that the market pays more for protection against decline."
  ],
  "surface-vol": [
   "Volatility area",
   "The table of implicit volatility for each maturity and each level of strike. It is the \"price map\" of a desk of options."
  ],
  "structure-echeance": [
   "Structure by maturity",
   "How ATM volatility varies according to maturity (1 week, 1 month, 1 year...). It usually rises over time and reverses in times of crisis."
  ],
  "butterfly": [
   "Butterfly",
   "Strategy that wins if the price stays close to a level. In volatility, the 25 delta butterfly measures how much the wings of the smile are more expensive than the center."
  ],
  "straddle": [
   "Straddle",
   "Purchase (or sale) of a call and a put to the same strike. The buyer wins if the price moves much, in one direction or the other."
  ],
  "strangle": [
   "Strangle",
   "Like the straddle, but with a call and a put away away from the course. Cheaper, but it takes a bigger movement to win."
  ],
  "condor": [
   "Condor",
   "Four-option strategy that wins if the prize stays in a corridor. Wider and more cautious than the butterfly."
  ],
  "seagull": [
   "Seagull (gull)",
   "Three-option corporate coverage strategy: You buy protection and finance it by selling a remote option."
  ],
  "vanna": [
   "Vanna",
   "How much your delta changes when volatility moves, it creates surprises when the spot and theft move at the same time."
  ],
  "volga": [
   "Volga",
   "How much your vega changes when volatility moves: \"convexity in flight\". Positive, it makes you win on the big flight movements."
  ],
  "gamma-scalping": [
   "gamma scalping",
   "Option buyer technique: cover his delta with each movement to cash, gradually, the gain of convexity."
  ],
  "book": [
   "Book",
   "All the positions of a trader or a desk. We talk about \"managing your book\"."
  ],
  "biais-inventaire": [
   "Inventory Bias",
   "Adjust its price according to its positions: more generous if the trade reduces your risk, more expensive if it worsens it."
  ],
  "juste-valeur": [
   "Fair value",
   "The theoretical price of an option given by the model, in the middle between the purchase price and the sale price."
  ],
  "regime": [
   "Market regime",
   "Market mood: calm, aversion to risk (panic, rising flight) or appetite for risk (optimism, declining flight)."
  ],
  "risque-base": [
   "Basic risk",
   "The risk that a cover will not move exactly like the covered position, for example two different deadlines."
  ],
  "bucket": [
   "Bucket (maturity box)",
   "A maturity band (1 week, 1 months, 3 months...) in which the risks are grouped to see where they are concentrated."
  ],
  "break-even": [
   "Dead point",
   "The level that the price must reach for a strategy to cover exactly what it has cost."
  ]
 }
};
  const T = M.CONTENT_I18N["en"] = M.CONTENT_I18N["en"] || { c: {}, q: {}, g: {}, m: {} };
  ["c", "m", "g"].forEach(k => { T[k] = T[k] || {}; Object.keys(P[k]).forEach(id => { if (!T[k][id]) T[k][id] = P[k][id]; }); });
})();

/* Salle des marchés (dk-) */
(function () {
  const P = {"c": {"dk-bond": {"title": "Trading floor 1 · Bonds and the yield curve", "sub": "Price, yield, duration, convexity and rate curve: what to read from a bond trader's screen.", "level": "Intermediate", "lessons": [["An obligation is a loan broken down into securities.", "<p>A state or corporation borrows by issuing bonds, each bond pays a fixed coupon each year (or each semester) and repays the nominal amount on maturity.</p>\n<p>Example of the Bond Desk: a 10-year US Treasury loan, 4.25 percent coupon, half-yearly coupons, nominal $1,000,000.You get $21,250 every six months for 10 years, then $1,000,000 at the end.</p>\n<p>The price is calculated by updating each flow to market performance:</p>\n<pre>prix = somme des flux / (1 + rendement / 2) ^ (nombre de semestres)</pre>\n<p>With a return of 4.40%, higher than the coupon, the bond is worth 98.80% of its face value: on the buy a little cheaper to compensate for its weaker coupon than the market.</p>\n<p>Keep the golden rule: when interest rates rise, the price of bonds falls, and vice versa.</p>"], ["Duration, DV01 and convexity", "<p>For our 10 years, it is worth 8.06 : if the yield rises by 1 point, the price drops by about 8.06%.</p>\n<p>Traders are talking rather in DV01: the loss in currency for a 0.01% increase (1 basis point).</p>\n<pre>DV01 ≈ prix × duration modifiée × 0,0001\n     ≈ 987 970 × 8,06 × 0,0001 ≈ 796 $</pre>\n<p>The duration is a straight line; the real price follows a curve.The gap is called the convexity: it gains a little more when rates fall than it loses when they rise.In the desk, compare the black curve and the golden line.</p>\n<p>The longer the deadline and the lower the coupon, the longer the duration, a 10-year zero coupon with a duration of about 10 years.</p>"], ["The rate curve and its distortions", "<p>The rate curve gives the yield for each maturity.In normal times, it rises: borrowing 10 years is riskier than borrowing 3 months.When it reverses (short rates above long ones), markets anticipate interest rate declines, often before a recession, such as in the United States in 2022-2024.</p>\n<p>It moves in three ways, which you can test in the rate curve tab:</p>\n<ul>\n<li>Parallel: all the rising or falling rates together.</li>\n<li>Pentification: The gap between long and short rates widened (pentification) or decreased (flattening, as in 2022 when the Fed raised its rates).</li>\n<li>Curve: the middle of the curve moves alone (papillon).</li>\n</ul>\n<p>In the Portfolio tab, a parallel increase of 100 pb causes a loss of about $1.5 million on 22 million bonds: that's the duration of the portfolio (about 6.9) in stock.  Key rate DV01  shows that the risk is focused on the 10 years.</p>"]], "key": ["When interest rates rise, the price of bonds falls.", "Modified duration = loss in % for +1 point of return", "DV01 = loss for +0.01%, the risk figure of the rate traders", "An inverted curve often announces a recession."], "quiz": [["The price of a fixed-rate bond already issued...", ["Falls", "Rises", "Doesn't move"], "Its fixed coupons become less attractive than the new issues: its price drops so that its yield returns to the market."], ["An obligation with a modified duration of 6.The yield increases by 0.5 points.", ["Falls about 3%", "Falls about 6%", "Rises 3%"], "6 × 0.5 = 3 % of baisse approx."], ["The DV01 of a position is $5,000.The interest rates are 10 pb.The loss is approximately...", ["50 000 $", "5 000 $", "500 $"], "10 base points × $5,000 per point = $50,000."], ["An inverse rate curve means that...", ["Short rates are higher than long rates.", "Rates are negative", "Long rates rise faster than short rates."], "The market anticipates future rate cuts, often linked to a slowdown."]]}, "dk-swap": {"title": "Trading floor 2 · Interest rate swaps and FX forwards", "sub": "How banks and businesses protect themselves against exchange rates and currencies.", "level": "Intermediate", "lessons": [["The exchange rate swap: exchange rate of fixed against variable", "<p>A SME borrowed $10 million at a variable rate (SOFR + margin).If the rates rise, its interest rates explode.It signs a rate swap: it pays a fixed rate to the bank and receives the variable rate, which offsets its loan.The cost becomes fixed.</p>\n<p>The nominal rate is never changed: only the interest balance is paid at each date.The swap costs nothing to sign, because the fixed rate is chosen so that both legs have the same value.</p>\n<pre>taux au pair = (1 − facteur d'actualisation final) / somme des (durée × facteur d'actualisation)</pre>\n<p>In the Swap Desk, with the dollar curve, the 5-year au pair swap is worth about 4.00%. a contract signed at 3.80% is therefore worth about +91 000$ for the fixed payer: he pays less than the market price.</p>"], ["The change in term: block a course", "<p>An importer from Bamako has to pay $1 million in 3 months.If the dollar rises, his CFA franc bill rises.With the futures exchange, he sets the price of his future purchase today.</p>\n<p>This forward rate does not predict the future: it results from the rate gap between the two currencies (covered interest rate parity).</p>\n<pre>cours à terme = comptant × (1 + taux devise de cotation × jours/360) / (1 + taux devise de base × jours/360)</pre>\n<p>For the EUR/USD at 1,1600, the euro rate at 2,00% and the dollar rate at 3,75% at 90 days, the term is worth about 1,1650: the euro costs more in the long run because it yields less interest than the dollar.</p>\n<p>Since the CFA franc is pegged to the euro (1 € = 655,957 F), the USD/XOF exchange rate follows that of the euro against the dollar.</p>"], ["The exchange rate: the daily cash flow.", "<p>A bank in Dakar has CFA francs but needs dollars for 3 months, instead of borrowing dollars, it makes a change swap: it exchanges its francs against dollars today, and pledges to do the reverse exchange in 3 months in the future.</p>\n<p>The difference between today's price and the futures price represents the cost of the transaction, and by the parity of rates, acquiring dollars through swaps is equivalent to paying them at the dollar rate, which is often cheaper than a direct loan (6% in the example above).</p>\n<p>Currency swaps are the world's leading currency market, and central banks sign them to each other in times of crisis to supply their banks with dollars.</p>"]], "key": ["An exchange rate swap of fixed interest rates against variables, without exchanging the nominal exchange rate.", "At signature, a swap is worth zero: the fixed rate is the au pair rate.", "Futures come from the rate gap, not a forecast.", "The exchange rate allows you to obtain a currency for a period without borrowing it."], "quiz": [["A company with variable rate debt fears a rate hike.In a swap, it must...", ["Pay fixed and receive floating", "Receive fixed and pay floating", "Buy bonds"], "The variable received compensation is that of its loan: it still has a fixed cost."], ["Upon signing, an au pair rate swap is worth...", ["Zero for both parties", "The notional", "The fixed rate times the tenor"], "The fixed rate is chosen so that both legs have the same current value."], ["The dollar pays more interest than the euro, and the EUR/USD exchange rate is...", ["Higher than spot", "Lower than spot", "Equal to spot"], "The euro, which returns less, is more expensive in the long run to avoid risk-free arbitrage."], ["The USD/XOF exchange rate follows mainly...", ["The euro against the dollar", "The price of cocoa", "Only the Fed's rates"], "The CFA franc is pegged to the euro: its exchange rate against the dollar follows the EUR/USD."]]}, "dk-risk": {"title": "Trading floor 3 · Measuring risk: VaR and stress tests", "sub": "The report that the management of a bank reads every morning, I explained step by step.", "level": "Advanced", "lessons": [["La Value at Risk", "<p>La Value at Risk answers a simple question: which loss should be exceeded only one day out of 100?On the Risk Desk, the starting portfolio (21.5 million dollars of exposures) has a 99 percent to 1 day VaR of about $300,000.</p>\n<p>Three methods exist:</p>\n<ul>\n<li>Historical: the last 500 market days are played on the current portfolio and the fifth worst day is taken.</li>\n<li>Parametric: on the assumption of normal returns. VaR = 2.33 × deviation-type of the portfolio. Rapid, but underestimate crises.</li>\n<li>Monte-Carlo: simulating thousands of scenarios, the most flexible.</li>\n</ul>\n<p>La VaR does not say anything about the extent of the losses beyond that.It is the role of the Expected Shortfall: the average loss in the days when the VaR is exceeded.Basel III adopted it to calculate the equity.</p>"], ["Diversification and the risk contribution", "<p>The VaR of a portfolio is smaller than the sum of the VaRs of its lines: it is diversification. It depends on the correlation between assets.</p>\n<p>The risk manager then looks at who consumes the risk: the contribution of each position takes into account its correlations.The short position on the euro has a negative contribution: it reduces the risk, it is a hedge.</p>\n<p>Finally, he checks the model by backtesting: over 250 days, a 99% VaR should be exceeded about 2 to 3 times.Basel classifies the model into tricolor lights: green (0 to 4 overtakings), orange (5 to 9) and red (10 or more).</p>"], ["Stress tests and limits", "<p>A stress test applies to today's portfolio the movements of a crisis: the bankruptcy of Lehman in 2008 (-30% shares), the Covid in 2020, the rate hike of 2022 (bonds and shares in decline together), the bankruptcy of FTX.</p>\n<p>2022 is instructive: bonds, which are supposed to protect portfolios, have fallen along with stocks, correlations change in times of crisis, and the historical VaR calculated over a quiet period does not see it.</p>\n<p>The fixed direction of the limits: maximum VaR, maximum stress loss, concentration.Over 80% of use, the risk manager alerts; over 100%, the trader must reduce his positions on the same day.</p>"]], "key": ["VaR 99 %: the loss exceeded one day out of 100", "L'Expected Shortfall measures the severity of losses beyond the VaR", "Diversification depends on correlations, which rise in crisis", "Stress tests and limits always complete the VaR"], "quiz": [["A 99 percent to 1 day VaR of 1 million means...", ["A loss of more than 1 million occurs only about one day in 100.", "You can never lose more than 1 million.", "You make 1 million 99 days out of 100"], "La VaR sets a probability threshold, not a maximum loss."], ["Why does the Expected Shortfall not complete the VaR?", ["It measures the average loss beyond the VaR", "It is easier to compute", "It ignores crises"], "La VaR says where the distribution queue starts, ES says how deep it is."], ["A position with a negative contribution to the VaR...", ["Reduces the portfolio's risk", "Is the riskiest", "Must be closed"], "It evolves in contrast to the rest of the portfolio: it is a cover."], ["Over 250 days, a 99 percent VaR is exceeded 12 times.According to Basel, the model is...", ["In the red zone", "In the green zone", "Perfect"], "10 or more overtakes: the model underestimates the risk and is rejected."]]}, "dk-portfolio": {"title": "Trading floor 4 · Building a portfolio", "sub": "Diversification, efficient boundary, savings projection and performance attribution.", "level": "Intermediate", "lessons": [["Performance, risk and diversification", "<p>U.S. stocks report more in the long run (about 7.5% per year in desk assumptions) but vary greatly (17% in volatility). Government bonds report less but are more stable.</p>\n<p>The secret of Harry Markowitz: mixing non-moving assets together reduces risk without reducing yield as much.That's why a balanced portfolio has a much lower volatility (about 9%) than the average of its lines.</p>\n<p>Sharpe's ratio measures the return achieved beyond the risk-free rate, per unit of risk; it is the indicator that all managers compare.</p>"], ["The efficient border", "<p>In the Portfolio Desk, each gray dot is a possible portfolio.The upper left edge of the cloud is the efficient boundary: for a given risk, we can't do better.</p>\n<ul>\n<li>One portfolio under the border is ineffective: another offers more returns for the same risk.</li>\n<li>The minimum point of variance is the least risky portfolio possible.</li>\n<li>The point at the best Sharpe is the point at which the line drawn from the risk-free rate hits: in theory, the best mixed risk.</li>\n</ul>\n<p>Attention: these calculations are based on uncertain performance assumptions, which managers use as a compass, not as a truth.</p>"], ["Project and explain the performance.", "<p>The Projection tab simulates 2,000 trajectories per month.With 10,000 at the start and 200 per month for 15 years in a balanced portfolio, the median value is about 78,000 for 46,000 verses.But the fork ranges from about 56,000 to 110,000: a counselor always presents a fork, never a single figure.</p>\n<p>Each year, a manager explains his discrepancy with a benchmark index (e.g. 60 percent shares, 40 percent bonds).The allocation effect measures what his or her bets have reported to him: in 2022, holding fewer long-term bonds than the index, or a little bit of gold, has protected the portfolios.</p>"]], "key": ["Diversification reduces risk without reducing yields as much.", "The efficient border brings together the best portfolios for each risk", "A projection is presented in fourchette", "The attribution explains the discrepancy with the reference index."], "quiz": [["Why is a diversified portfolio less volatile than the average of its assets ?", ["Because the assets do not all move together.", "Because it holds fewer stocks", "Because it earns less"], "When the correlations are less than 1, the movements partially compensate each other."], ["A portfolio located below the efficient boundary...", ["It can be improved without taking any further risks.", "Is the best possible", "Does not exist"], "Another portfolio offers more returns for the same risk."], ["The Sharpe ratio is measured...", ["The yield beyond the risk-free rate, per unit of risk", "Total return", "The number of assets"], "(return − risk-free rate) / volatility."], ["In 2022, liabilities and shares have declined together.", ["The diversification of actions-bonds is poorly protected.", "The obligations were protected as usual.", "The Sharpe ratio rose"], "The rise in interest rates has brought down both asset classes: their correlation has become positive."]]}, "dk-credit": {"title": "Trading floor 5 · Granting a loan like a bank", "sub": "Scoring, loss attendant, capital Basel, minimum rate and provisions of IFRS 9.", "level": "Intermediate", "lessons": [["Studying a credit record", "<p>The business manager first checks the repayment capacity.The first criterion is the borrowing rate: all monthly payments divided by income (or EBE for a business).Over about 35 to 40 percent, the loan becomes risky.</p>\n<p>Example of Credit Desk: a SMB in Bamako requests 25 million FCFA over 36 months at 11%. Monthly: 818 468 F. With 300 000 F of other debts and an EBE of 4.5 million per month, the borrowing rate is 24.9%: acceptable.</p>\n<p>The bank then transforms the file into a note with a statistical grid: seniority of activity, payment history, warranty, duration.The note gives a probability of default to one year.Here, 740 points, or a PD of about 0.3 percent: agreement.</p>"], ["Losses of equity and regulatory capital", "<p>The expected loss is calculated using three digits:</p>\n<pre>perte attendue = PD × LGD × EAD\nPD  = probabilité de défaut\nLGD = part perdue en cas de défaut, une fois la garantie vendue\nEAD = montant exposé</pre>\n<p>A guarantee reduces the LGD, but the bank applies a deduction: a stock is sold back at about 50% of its value, a mortgage at 70%.</p>\n<p>For unexpected losses, the Basel rules impose capital.The so-called IRB formula calculates losses from a very bad year (1 in 1,000) and gives the weighted assets (RWA).The bank must block about 11.5% of these RWAs in equity in the example.</p>"], ["The good rate and provisions", "<p>The minimum loan rate must cover four things:</p>\n<ul>\n<li>the cost of the resource (which costs the bank money);</li>\n<li>the management fees;</li>\n<li>the loss attended;</li>\n<li>The remuneration of the capital funds blocked, at the level demanded by the shareholders (15 percent, for example).</li>\n</ul>\n<p>The RAROC (Risk Adjusted Rentability) compares the net income of the loan to the capital mobilized.  A loan to a risky client at a too low rate destroys value, even if it is repaid.</p>\n<p>Finally, IFRS 9 requires provisioning before loss: 12 months of expected loss for a sound loan (stage 1), the entire duration of the loan if the risk increases (stage 2), the estimated loss in the event of default (stage 3).</p>"]], "key": ["Debt rates: the first criterion of a file", "Perte attendue = PD × LGD × EAD", "Basel imposes capital requirements for unexpected losses.", "The rate must cover the cost of money, expenses, expected losses and capital."], "quiz": [["A client earns 1 million francs a month and already pays out 200 million francs of loans.", ["45 %", "25 %", "20 %"], "(200 000 + 250 000) / 1 000 000 = 45%: too high."], ["2%, LGD 50%, amounting to 10 million.The expected loss is of...", ["100 000", "1 000 000", "200 000"], "0.02 × 0.5 × 10 000 000 = 100 000."], ["Why does a bank apply a guarantee deduction ?", ["Because in case of a defect, she sells it back for less than its value.", "To cut taxes", "To raise the client's score"], "Selling a stock or asset in an emergency yields less than its estimated value."], ["According to IFRS 9, a loan with significantly increased risk (stage 2) is provisioned for...", ["The expected loss over its whole life", "The 12-month loss", "Nothing"], "Stage 2 involves the expected loss over the life of the loan."]]}, "dk-execution": {"title": "Trading floor 6 · Executing a large order", "sub": "The order book, market impact, TWAP, VWAP and cost of execution.", "level": "Intermediate", "lessons": [["The order book and market impact", "<p>The booklet shows the pending orders: buyers (bid) on one side, sellers (ask) on the other.A market order eats the levels one by one: the bigger it is, the more distant prices it will look for.</p>\n<p>On a highly liquid stock like Apple, the fork is about 1.5 basis points; on a low liquid value of the BRVM, it can exceed 50 basis points and the ledger is thin.</p>\n<p>In the Execution Desk, buying 10% of Apple's daily volume at a glance costs about 150 basis points, compared to about 25 for an order cut in 2 hours.</p>"], ["The execution algorithms", "<p>The action desks entrust the large orders to algorithms that cut them into small pieces:</p>\n<ul>\n<li>TWAP: the same amount every minute. Simple, but ignore the crude hours.</li>\n<li>VWAP: follows the usual volume curve (very much at opening and closing, around noon).</li>\n<li>Participation: takes a fixed percentage of the actual volume (15%, for example).</li>\n</ul>\n<p>The trader's dilemma is: to quickly cost the impact, to slowly expose the risk that the price will go up.</p>"], ["Measure the quality of execution", "<p>The manager who gives the order wants to know if it has been executed correctly.</p>\n<ul>\n<li>Implementation shortfall: the difference between the average price obtained and the price at the time the order arrived (arrival price), in base points.</li>\n<li>The gap in market VWAP: did you buy cheaper than the average of the exchanges over the period?</li>\n</ul>\n<p>In Europe, the MiFID II directive requires intermediaries to prove that they are seeking the best execution for their clients.</p>"]], "key": ["A large order moves the price against itself: it's the market impact.", "TWAP cuts through time, VWAP suits the volume", "Although the impact is rapidly increasing, it is slowly exposing itself to price risk.", "Implementation shortfall = average price versus arrival price"], "quiz": [["Why don't we cut a large order into small pieces ?", ["To limit price impact", "To pay less tax", "To hide the order from the regulator"], "Small orders melt into volume and cause less price movement."], ["The VWAP algorithm is...", ["Follow the usual volume curve of the day", "Buys everything at the open", "Buys the same quantity every minute"], "It executes more when the market exchanges the most."], ["You buy with an average price of 101 while the arrival price was 100.", ["100 basis points", "1 basis point", "10 basis points"], "1 / 100 = 1 % = 100 base points."], ["On a less liquid stock, it is better...", ["Spread the order over a longer time", "Send a single market order", "Increase the size"], "Le carnet est mince: a quick order would pay very distant prices."]]}, "dk-valuation": {"title": "Trading floor 7 · What is a company worth?", "sub": "DCF, cost of capital, terminal value, sensitivity and multiples of comparables.", "level": "Advanced", "lessons": [["From future cash flows to enterprise value", "<p>A company is worth the cash it produces, down to today.It is the DCF method.On first predicts the available cash flow each year:</p>\n<pre>flux disponible = EBITDA − impôts sur le résultat d'exploitation\n                − investissements − hausse du besoin en fonds de roulement</pre>\n<p>After 5 years, a terminal value is calculated:</p>\n<pre>valeur terminale = flux de l'année 5 × (1 + g) / (CMPC − g)</pre>\n<p>In the example of the West African telecom operator, the terminal value represents about 66% of the enterprise value: this is often the case.</p>"], ["The cost of capital", "<p>The CMPC (WACC) combines the cost of the two financiers:</p>\n<pre>coût des fonds propres = taux sans risque + bêta × prime de marché + prime pays\nCMPC = coût des fonds propres × part des fonds propres\n     + coût de la dette après impôt × part de la dette</pre>\n<p>The beta measures the sensitivity of the stock market, and the prime country adds the risk of investing in a given country: it is higher in West Africa than in the United States, which reduces the value of local equity firms.</p>\n<p>For the telecom operator in the example: 6 % + 0.8 × 5.5 % + 3.5 % = 13.9 % for equity, and a CMPC of about 12.1%.</p>"], ["From business to action, and comparison with the market", "<p>Divided by the number of shares, it gives the value per share, compared at the exchange rate to formulate a recommendation: buy, hold or sell.</p>\n<p>The outcome depends heavily on the assumptions: a half-point of CMPC or growth changes the value by 10 to 20 percent.This is why the Sensitivity tab shows a grid, and why analysts always compare with multiples of similar enterprises (enterprise value/EBITDA, PER).</p>\n<p>Business banks summarize everything in a graphic  football field  : a bar per method, and the current price in dotted lines.</p>"]], "key": ["A company is worth its updated future flows at the cost of capital.", "The terminal value often weighs more than half the value", "CMPC = cost of equity and debt, weighted", "We always present a fourchette and compare it to the multiples."], "quiz": [["The CMPC increases.The value of the company's DCF...", ["Falls", "Rises", "Doesn't change"], "Future flows are updated at a higher rate: they are less valuable today."], ["The enterprise value of 500, net debt of 100, 10 shares.The value per share is of...", ["40", "50", "60"], "(500 − 100) / 10 = 40."], ["Why should endless growth remain modest?", ["No business can grow faster than the economy forever", "To pay less tax", "Because the WACC is low"], "In the very long term, the growth of a company cannot exceed that of the economy."], ["A higher country risk premium...", ["Reduces the value of the equally-flowing enterprise", "Raises the company's value", "Has no effect"], "It increases the cost of capital, hence the rate of inflation."]]}}, "g": {"rendement-actuariel": ["Yield to maturity", "The rate that equals the price of a bond and the current value of all its flows is what the bond will pay if it is held until maturity."], "duration": ["Duration", "The price sensitivity of a bond to interest rates: A modified duration of 8: the price drops by about 8 percent if the yield rises by 1 point."], "convexite": ["Convexity", "The curve of the price-to-earnings relationship is that a bond gains a little more when rates fall than it loses when they rise."], "dv01": ["DV01", "Dollar value of a base point: the change in the value of a position if the interest rates rise by 0.01%."], "point-base": ["Basis point (bp)", "One hundredth of a percent: 0.01 percent.An increase of 25 pb is +0.25 percent."], "courbe-taux": ["Yield curve", "The required return for each maturity, from 3 months to 30 years, is normally upward; reversed, it often announces a recession."], "irs": ["Interest rate swap (IRS)", "A contract where two parties exchange fixed interest for variable interest on the same nominal, without exchanging the nominal."], "change-terme": ["FX forward", "A purchase or sale of currencies at a price set today for a future date protects importers and exporters."], "swap-change": ["FX swap", "A currency-to-cash exchange combined with the reverse futures exchange."], "var": ["Value at Risk (VaR)", "The loss that should only be exceeded once in 100 (VaR 99%) over a given horizon."], "expected-shortfall": ["Expected Shortfall", "The average loss in the days when the VaR is exceeded.It measures the severity of the distribution queues."], "stress-test": ["Stress test", "Apply to a portfolio the movements of a crisis (past or imagined) to measure the possible loss."], "correlation": ["Correlation", "The tendency of two assets to move together, from −1 (opposite sense) to +1 (same sense).The weaker it is, the more diversification works."], "frontiere-efficiente": ["Efficient frontier", "The set of portfolios that offer the best expected return for each level of risk (Markowitz)."], "pd": ["Probability of default (PD)", "The probability that a borrower will not repay within a year comes from the credit score."], "lgd": ["Loss given default (LGD)", "Part of the loan is lost if the borrower defaults, once the guarantee is sold."], "perte-attendue": ["Expected loss", "LGD × LGD × exposure amount: the average cost of risk of a loan, which the rate must cover."], "bale": ["Basel III", "The international rules that set minimum own funds of banks according to the risk of their assets are applied by the ECBAO in the EMEA."], "ifrs9": ["IFRS 9", "The accounting standard that requires banks to reserve the expected losses on their loans before they arrive."], "impact-marche": ["Market impact", "The price movement caused by its own order grows with order size and speed of execution."], "implementation-shortfall": ["Implementation shortfall", "The difference between the average price obtained and the price at the time the order arrived."], "dcf": ["DCF", "Discounted cash flows: the value of a company is the sum of its future cash flows, adjusted for the cost of capital."], "cmpc": ["WACC", "The weighted average cost of capital: the return demanded by shareholders and creditors, weighted by their share of the financing."], "valeur-terminale": ["Terminal value", "The value of all flows of a company beyond the forecast period, often weighing more than half a DCF."], "ebitda": ["EBITDA", "Profit before interest, taxes, depreciation and amortization: a measure of the cash produced by the activity."]}};
  const T = M.CONTENT_I18N["en"] = M.CONTENT_I18N["en"] || { c: {}, q: {}, g: {}, m: {} };
  ["c", "g"].forEach(k => { T[k] = T[k] || {}; Object.keys(P[k]).forEach(id => { if (!T[k][id]) T[k][id] = P[k][id]; }); });
})();
(function () {
  const T = M.CONTENT_I18N["en"] = M.CONTENT_I18N["en"] || { c: {}, q: {}, g: {}, m: {} };
  T.g = T.g || {};
  T.g["dette-nette"] = ["Net debt", "A company's financial debt minus its cash. It is subtracted from enterprise value to get the value of the shares."];
})();
