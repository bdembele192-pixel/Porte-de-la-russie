/* 6 Шесть · Футбол : test de niveau.
   4 parties de 6 questions, de plus en plus difficiles. Le test s'arrête quand une partie est ratée (moins de 2 réponses justes sur 3).
   Niveau = nombre de parties réussies (0 à 4). Une dernière partie facultative fait dire 3 phrases à voix haute.
   Question : st = partie (0 à 3), k = compétence, t = type (read, listen, mean, build, gap), o = options, a = index de la bonne option,
   rv = où revoir dans l'appli (id de thème, "cs" cas, "gd" prononciation), rr/rp/rm = correction affichée à la fin. */
var TQ=[
/* Partie 1 : premiers mots */
{id:"A2",st:0,k:"ecouter",t:"listen",ru:"Спасибо!",pr:"spa-SI-ba",o:[["Merci !","Thank you!"],["Salut !","Hi!"],["Pardon !","Sorry!"],["S’il te plaît.","Please."]],a:0,rv:"base"},
{id:"A4",st:0,k:"comprendre",t:"mean",ru:"Пока!",pr:"pa-KA",o:[["Au revoir !","Bye!"],["Merci !","Thank you!"],["Bonjour !","Hello!"],["Pardon !","Sorry!"]],a:0,rv:"base"},
{id:"A1",st:0,k:"lire",t:"read",ru:"мама",o:["mama","nana","pana","mapa"],a:0,rv:"gd"},
{id:"A3",st:0,k:"ecouter",t:"listen",ru:"Как дела?",pr:"kak dye-LA",o:[["Comment ça va ?","How are you?"],["Combien ça coûte ?","How much is it?"],["Quelle heure est-il ?","What time is it?"],["Où est le vestiaire ?","Where is the locker room?"]],a:0,rv:"ona"},
{id:"A5",st:0,k:"comprendre",t:"mean",ru:"Я устал.",pr:"ya us-TAL",o:[["Je suis fatigué.","I’m tired."],["Je suis prêt.","I’m ready."],["J’ai faim.","I’m hungry."],["Je suis en retard.","I’m late."]],a:0,rv:"coach"},
{id:"A6",st:0,k:"construire",t:"build",sit:["La maman de ta copine arrive. Tu la salues poliment.","Your girlfriend’s mother arrives. You greet her politely."],o:[["Здравствуйте!","ZDRAST-vuy-tye"],["Привет!","pri-VYET"],["Пока!","pa-KA"],["Спасибо!","spa-SI-ba"]],a:0,rv:"base",rr:"Здравствуйте!",rp:"ZDRAST-vuy-tye",rm:["Bonjour ! (poli, pour les adultes)","Hello! (polite, for adults)"]},
/* Partie 2 : vie quotidienne */
{id:"B2",st:1,k:"ecouter",t:"listen",ru:"Где туалет?",pr:"gdye tu-a-LYET",o:[["Où sont les toilettes ?","Where is the toilet?"],["Où est le vestiaire ?","Where is the locker room?"],["Où est la pharmacie ?","Where is the pharmacy?"],["Où est le stade ?","Where is the stadium?"]],a:0,rv:"gorod"},
{id:"B4",st:1,k:"comprendre",t:"mean",ru:"Можно картой?",pr:"MOZH-na KAR-tay",o:[["Je peux payer par carte ?","Can I pay by card?"],["Je peux essayer ?","Can I try it on?"],["Je peux avoir de l’eau ?","Can I have some water?"],["Je peux jouer ?","Can I play?"]],a:0,rv:"gorod"},
{id:"B1",st:1,k:"lire",t:"read",ru:"банк",o:["bank","vank","bahk","bapk"],a:0,rv:"gd"},
{id:"B3",st:1,k:"ecouter",t:"listen",ru:"Во сколько тренировка?",pr:"va SKOL’-ka tre-ni-ROF-ka",o:[["À quelle heure est l’entraînement ?","What time is training?"],["Où est l’entraînement ?","Where is training?"],["Qui est l’entraîneur ?","Who is the coach?"],["Combien coûte l’entraînement ?","How much is training?"]],a:0,rv:"coach"},
{id:"B5",st:1,k:"construire",t:"build",sit:["Au restaurant, tu veux demander l’addition.","At the restaurant, you want to ask for the bill."],o:[["Счёт, пожалуйста.","shchot, pa-ZHAL-sta"],["Чек не нужен.","chek nye NU-zhen"],["Можно воды?","MOZH-na va-DY"],["Я готов.","ya ga-TOF"]],a:0,rv:"gorod",rr:"Счёт, пожалуйста.",rp:"shchot, pa-ZHAL-sta",rm:["L’addition, s’il vous plaît.","The bill, please."]},
{id:"B6",st:1,k:"construire",t:"gap",ru:"___ холодно.",pr:"… KHO-lad-na",tr:["J’ai froid.","I’m cold."],o:[["Мне","mnye"],["Я","ya"],["Меня","mi-NYA"],["Мной","mnoy"]],a:0,rv:"cs",rr:"Мне холодно.",rp:"mnye KHO-lad-na",rm:["J’ai froid.","I’m cold."]},
/* Partie 3 : conversation */
{id:"C2",st:2,k:"ecouter",t:"listen",ru:"Я не понял, покажите.",pr:"ya nye PO-nyal, pa-ka-ZHI-tye",o:[["Je n’ai pas compris, montrez-moi.","I didn’t understand, show me."],["J’ai compris, merci.","I understood, thank you."],["Je ne sais pas où c’est.","I don’t know where it is."],["Je suis en retard, excusez-moi.","I’m late, excuse me."]],a:0,rv:"coach"},
{id:"C4",st:2,k:"comprendre",t:"mean",ru:"Я не пью алкоголь.",pr:"ya nye pyu al-ka-GOL’",o:[["Je ne bois pas d’alcool.","I don’t drink alcohol."],["Je ne mange pas de viande.","I don’t eat meat."],["Je ne veux pas de thé.","I don’t want tea."],["Je ne comprends pas la question.","I don’t understand the question."]],a:0,rv:"stol"},
{id:"C1",st:2,k:"lire",t:"read",ru:"ресторан",o:["restoran","pestoran","restogan","vestoran"],a:0,rv:"gd"},
{id:"C3",st:2,k:"ecouter",t:"listen",ru:"У меня болит нога.",pr:"u mi-NYA ba-LIT na-GA",o:[["J’ai mal à la jambe.","My leg hurts."],["J’ai mal au dos.","My back hurts."],["J’ai besoin de glace.","I need ice."],["Je peux jouer ?","Can I play?"]],a:0,rv:"vrach"},
{id:"C5",st:2,k:"construire",t:"build",sit:["Chez ses parents, tu as très bien mangé et tu n’as plus faim. Tu dis :","At her parents’ place, you have eaten well and you are full. You say:"],o:[["Спасибо, я наелся.","spa-SI-ba, ya na-YEL-sya"],["Можно ещё немного?","MOZH-na ye-SHCHO nye-MNO-ga"],["Я голоден.","ya GO-la-den"],["Я не понял, покажите.","ya nye PO-nyal, pa-ka-ZHI-tye"]],a:0,rv:"stol",rr:"Спасибо, я наелся.",rp:"spa-SI-ba, ya na-YEL-sya",rm:["Merci, j’ai bien mangé.","Thank you, I’m full."]},
{id:"C6",st:2,k:"construire",t:"gap",ru:"Я звоню ___.",pr:"ya zva-NYU …",tr:["J’appelle maman.","I’m calling mum."],o:[["маме","MA-mye"],["мама","MA-ma"],["маму","MA-mu"],["мамой","MA-moy"]],a:0,rv:"cs",rr:"Я звоню маме.",rp:"ya zva-NYU MA-mye",rm:["J’appelle maman.","I’m calling mum."]},
/* Partie 4 : à l'aise */
{id:"D2",st:3,k:"ecouter",t:"listen",ru:"Мы проиграли, но команда играла хорошо.",pr:"my pra-ig-RA-li, no ka-MAN-da ig-RA-la kha-ra-SHO",o:[["On a perdu, mais l’équipe a bien joué.","We lost, but the team played well."],["On a gagné, et l’équipe a bien joué.","We won, and the team played well."],["On a perdu, et l’équipe a mal joué.","We lost, and the team played badly."],["On a gagné, mais l’équipe n’a pas joué.","We won, but the team did not play."]],a:0,rv:"match"},
{id:"D4",st:3,k:"comprendre",t:"mean",ru:"Я забил гол, и мы выиграли.",pr:"ya za-BIL gol, i my VY-ig-ra-li",o:[["J’ai marqué un but et on a gagné.","I scored a goal and we won."],["J’ai marqué un but et on a perdu.","I scored a goal and we lost."],["J’ai fait une passe décisive et on a gagné.","I made an assist and we won."],["J’ai marqué un but, mais c’est un match nul.","I scored a goal, but it is a draw."]],a:0,rv:"match"},
{id:"D1",st:3,k:"lire",t:"read",ru:"чемпионат",o:["chempionat","shempionat","tsempionat","chempionad"],a:0,rv:"gd"},
{id:"D3",st:3,k:"ecouter",t:"listen",ru:"Спасибо за приглашение, у вас красивый дом.",pr:"spa-SI-ba za pri-gla-SHE-ni-ye, u vas kra-SI-vyy dom",o:[["Merci pour l’invitation, vous avez une belle maison.","Thank you for the invitation, you have a beautiful house."],["Merci pour le cadeau, vous avez une belle maison.","Thank you for the gift, you have a beautiful house."],["Merci pour l’invitation, votre fille est belle.","Thank you for the invitation, your daughter is beautiful."],["Merci pour le repas, vous avez une belle voiture.","Thank you for the meal, you have a beautiful car."]],a:0,rv:"semya"},
{id:"D5",st:3,k:"construire",t:"gap",ru:"Я играю с ___.",pr:"ya ig-RA-yu s …",tr:["Je joue avec mes amis.","I play with my friends."],o:[["друзьями","dru-ZYA-mi"],["друзья","dru-ZYA"],["друзей","dru-ZYEY"],["друзьям","dru-ZYAM"]],a:0,rv:"cs",rr:"Я играю с друзьями.",rp:"ya ig-RA-yu s dru-ZYA-mi",rm:["Je joue avec mes amis.","I play with my friends."]},
{id:"D6",st:3,k:"construire",t:"gap",ru:"У меня нет ___.",pr:"u mi-NYA nyet …",tr:["Je n’ai pas de ballon.","I don’t have a ball."],o:[["мяча","mya-CHA"],["мяч","myach"],["мячу","mya-CHU"],["мячом","mya-CHOM"]],a:0,rv:"cs",rr:"У меня нет мяча.",rp:"u mi-NYA nyet mya-CHA",rm:["Je n’ai pas de ballon.","I don’t have a ball."]}
];
/* Correction affichée : par défaut la phrase du test et sa bonne traduction */
TQ.forEach(function(x){if(x.rr)return;x.rr=x.ru;if(x.t=="read"){x.rp=x.o[x.a];x.rm=null}else{x.rp=x.pr;x.rm=x.o[x.a]}});
/* Partie facultative : phrases à dire à voix haute */
var TS=[["Я не понимаю.","ya nye pa-ni-MA-yu","Je ne comprends pas.","I don’t understand."],["Можно ещё немного?","MOZH-na ye-SHCHO nye-MNO-ga","Je peux en reprendre un peu ?","Can I have a little more?"],["Спасибо за приглашение.","spa-SI-ba za pri-gla-SHE-ni-ye","Merci pour l’invitation.","Thank you for the invitation."]];
var TU={
fr:{title:"Test de niveau",card:"Au plus 24 questions, environ 8 minutes. Le test s’arrête quand les questions deviennent trop difficiles pour toi.",
intro:"Réponds avec ce que tu sais déjà. Si tu ne sais pas, appuie sur « Je ne sais pas » : une réponse au hasard fausse le résultat. À la fin, tu vois ton niveau, ce que tu sais faire et ce qu’il faut revoir.",
nolisten:"L’écoute n’est pas disponible sur ce téléphone : les questions d’écoute sont retirées du test.",nospeak:"Le micro n’est pas disponible sur ce navigateur : la partie « parler » sera retirée.",
go:"Commencer le test",part:"Partie",of:"sur",qn:"Question",
q_read:"Comment ça se lit ?",q_listen:"Écoute, puis choisis ce que tu as entendu.",q_mean:"Que veut dire cette phrase ?",q_build:"Que dis-tu ?",q_gap:"Choisis la bonne forme.",
dk:"Je ne sais pas",quit:"Arrêter le test",quitq:"Arrêter le test ? Tes réponses ne seront pas gardées.",
passed:"Bien joué. La partie suivante est un peu plus difficile.",stop:"Ici, les questions deviennent trop difficiles pour le moment. C’est suffisant pour mesurer ton niveau.",nextpart:"Partie suivante",cont:"Continuer",
sp_h:"Dernière partie : parler",sp_p:"Tu vas dire trois phrases à voix haute. Fais cette partie seulement si tu peux parler fort là où tu es.",sp_do:"Faire cette partie",sp_skip:"Passer cette partie",
sp_n:"Phrase",sp_say:"Dis cette phrase :",sp_next:"Suivant",sp_pass:"Passer cette phrase",
result:"Ton résultat",level:"Niveau",
lvn:["Tout début","Survie","Vie quotidienne","Conversation","À l’aise"],
lvd:["Tu commences. Les premiers mots (salut, merci, je ne comprends pas) sont ta première étape.",
"Tu sais saluer, remercier et dire que tu ne comprends pas. Étape suivante : les situations de tous les jours, comme le magasin, le taxi et l’entraînement.",
"Tu te débrouilles en ville, au magasin et au club avec des phrases toutes faites. Étape suivante : construire tes propres phrases.",
"Tu comprends et tu utilises des phrases pour la table, la famille et les jours de match. Étape suivante : maîtriser les terminaisons des mots, les cas.",
"Tu as réussi la dernière partie : écoute, phrases et terminaisons des mots. Étape suivante : parler plus vite et raconter ce qui t’est arrivé."],
skills:"Résultat par compétence",sk_lire:"Lire l’alphabet",sk_ecouter:"Comprendre à l’écoute",sk_comprendre:"Comprendre une phrase écrite",sk_construire:"Choisir la bonne phrase ou la bonne forme",sk_parler:"Se faire comprendre à voix haute",
nottested:"non testé",weak:"À travailler en priorité :",noweak:"Aucune faiblesse dans les questions posées.",review:"À revoir dans l’appli",errors:"Tes erreurs, avec la bonne réponse",prev:"Test précédent",redo:"Refaire le test",
hp:"Un test court pour mesurer où tu en es : lecture, écoute, phrases et prononciation.",hgo:"Faire le test de niveau",seeres:"Voir le résultat"},
en:{title:"Level test",card:"At most 24 questions, about 8 minutes. The test stops when the questions become too hard for you.",
intro:"Answer with what you already know. If you don’t know, tap “I don’t know”: a random guess spoils the result. At the end you see your level, what you can do and what to review.",
nolisten:"Listening is not available on this phone: the listening questions are removed from the test.",nospeak:"The microphone is not available in this browser: the speaking part will be removed.",
go:"Start the test",part:"Part",of:"of",qn:"Question",
q_read:"How is it read?",q_listen:"Listen, then choose what you heard.",q_mean:"What does this sentence mean?",q_build:"What do you say?",q_gap:"Choose the right form.",
dk:"I don’t know",quit:"Stop the test",quitq:"Stop the test? Your answers will not be kept.",
passed:"Well done. The next part is a little harder.",stop:"Here the questions become too hard for now. That is enough to measure your level.",nextpart:"Next part",cont:"Continue",
sp_h:"Last part: speaking",sp_p:"You will say three phrases out loud. Do this part only if you can speak loudly where you are.",sp_do:"Do this part",sp_skip:"Skip this part",
sp_n:"Phrase",sp_say:"Say this phrase:",sp_next:"Next",sp_pass:"Skip this phrase",
result:"Your result",level:"Level",
lvn:["Just starting","Survival","Everyday life","Conversation","Comfortable"],
lvd:["You are at the start. The first words (hi, thank you, I don’t understand) are your first step.",
"You can greet, thank and say you don’t understand. Next step: everyday situations such as the shop, the taxi and training.",
"You manage in town, in shops and at the club with ready-made phrases. Next step: building your own sentences.",
"You understand and use phrases for the dinner table, family and match day. Next step: mastering word endings, the cases.",
"You passed the last part: listening, phrases and word endings. Next step: speaking faster and telling what happened to you."],
skills:"Result by skill",sk_lire:"Reading the alphabet",sk_ecouter:"Understanding by ear",sk_comprendre:"Understanding a written phrase",sk_construire:"Choosing the right phrase or form",sk_parler:"Being understood out loud",
nottested:"not tested",weak:"Work on this first:",noweak:"No weak point in the questions asked.",review:"Review in the app",errors:"Your mistakes, with the right answer",prev:"Previous test",redo:"Take the test again",
hp:"A short test to measure where you stand: reading, listening, phrases and pronunciation.",hgo:"Take the level test",seeres:"See the result"}};
function tt(k){return TU[S.lg||"fr"][k]}
function ti(a){return a[S.lg=="en"?1:0]}
function fmtD(s){var a=String(s).split("-"),p=function(n){return n.length<2?"0"+n:n};return p(a[2])+"."+p(a[1])+"."+a[0]}
function tqById(id){for(var i=0;i<TQ.length;i++)if(TQ[i].id==id)return TQ[i];return null}

/* État du test en cours : T (null = écran d'accueil du test) */
var T=null;
function testOpen(){T=null;go("test")}
function test(){if(!T)return testIntro();if(T.ph=="q")return testQ();if(T.ph=="btw")return testBtw();if(T.ph=="spi")return testSpi();if(T.ph=="sp")return testSp();return testRes()}
function testItems(stg){return TQ.filter(function(x){return x.st==stg&&(x.k!="ecouter"||window.speechSynthesis)})}
function testShuf(){var it=T.its[T.pos],p=[],i,j,x;for(i=0;i<it.o.length;i++)p.push(i);
for(i=p.length-1;i>0;i--){j=Math.floor(Math.random()*(i+1));x=p[i];p[i]=p[j];p[j]=x}T.perm=p}
function testStart(){T={ph:"q",stg:0,pos:0,its:testItems(0),res:[],sc:[],sp:[],si:0,perm:null,pass:false,lv:0};testShuf();R();window.scrollTo(0,0)}
function testIntro(){var h='<div class="card"><img class="mas" src="img/salut.webp" alt=""><h1>'+tt("title")+'</h1><p>'+tt("card")+'</p><p>'+tt("intro")+'</p>';
if(!window.speechSynthesis)h+='<div class="res mid" role="status">'+tt("nolisten")+'</div>';
if(!SR)h+='<div class="res mid" role="status">'+tt("nospeak")+'</div>';
return h+'<div style="clear:both"></div><button class="btn red wide" onclick="testStart()">'+tt("go")+'</button></div>'}
function testOpt(it,j){var o=it.o[j];
if(it.t=="read")return'<b>'+esc(o)+'</b>';
if(it.t=="listen"||it.t=="mean")return esc(ti(o));
return'<b lang="ru">'+esc(o[0])+'</b><small>'+esc(o[1])+'</small>'}
function testQ(){var it=T.its[T.pos],h='<div class="card"><p class="mu">'+tt("part")+' '+(T.stg+1)+' '+tt("of")+' 4<br>'+tt("qn")+' '+(T.pos+1)+' '+tt("of")+' '+T.its.length+'</p><div class="bar"><i style="width:'+Math.round(100*T.pos/T.its.length)+'%"></i></div>';
if(it.t=="read")h+='<p style="margin-top:14px">'+tt("q_read")+'</p><p class="kw" lang="ru">'+esc(it.ru)+'</p>';
if(it.t=="listen")h+='<p style="margin-top:14px">'+tt("q_listen")+'</p><div class="row"><button class="btn red" onclick="testSay(0)">'+ic("play")+t("listen")+'</button><button class="btn alt" onclick="testSay(1)">'+ic("slow")+t("slow")+'</button></div>';
if(it.t=="mean")h+='<p style="margin-top:14px">'+tt("q_mean")+'</p><p class="ru" lang="ru">'+esc(it.ru)+'</p><p class="tr">'+esc(it.pr)+'</p>';
if(it.t=="build")h+='<p style="margin-top:14px">'+esc(ti(it.sit))+'</p><p><b>'+tt("q_build")+'</b></p>';
if(it.t=="gap")h+='<p style="margin-top:14px">'+tt("q_gap")+'</p><p class="kw" lang="ru">'+esc(it.ru)+'</p><p class="tr">'+esc(it.pr)+'</p><p class="tl">'+esc(ti(it.tr))+'</p>';
h+='<div style="margin-top:14px">'+T.perm.map(function(j,n){return'<button class="opt" onclick="testAns('+n+')">'+testOpt(it,j)+'</button>'}).join("")+'<button class="opt dk" onclick="testAns(-1)">'+tt("dk")+'</button></div>'
+'<button class="btn alt sm" style="margin-top:6px" onclick="if(confirm(tt(\'quitq\')))go(\'home\')">'+tt("quit")+'</button></div>';
return h}
function testSay(slow){say(T.its[T.pos].ru,slow?1:undefined)}
function testAns(n){var it=T.its[T.pos];if(window.speechSynthesis)speechSynthesis.cancel();
T.res.push({id:it.id,k:it.k,st:it.st,ok:n>=0&&T.perm[n]==it.a});T.pos++;
if(T.pos<T.its.length){testShuf();R();window.scrollTo(0,0);return}
var sc=0,i;for(i=0;i<T.res.length;i++)if(T.res[i].st==T.stg&&T.res[i].ok)sc++;
T.sc.push([sc,T.its.length]);T.pass=sc>=Math.ceil(T.its.length*2/3);T.lv=T.pass?T.stg+1:T.stg;
if(T.pass&&T.stg==3){testAfter();return}
T.ph="btw";R();window.scrollTo(0,0)}
function testBtw(){var s=T.sc[T.stg],h='<div class="card"><h1>'+tt("part")+' '+(T.stg+1)+' : '+s[0]+' '+tt("of")+' '+s[1]+'</h1>';
if(T.pass)h+='<p>'+tt("passed")+'</p><button class="btn red wide" onclick="testNext()">'+tt("nextpart")+'</button>';
else h+='<p>'+tt("stop")+'</p><button class="btn red wide" onclick="testAfter()">'+tt("cont")+'</button>';
return h+'</div>'}
function testNext(){T.stg++;T.pos=0;T.its=testItems(T.stg);T.ph="q";testShuf();R();window.scrollTo(0,0)}
function testAfter(){if(SR){T.ph="spi";R();window.scrollTo(0,0)}else testFinish()}
function testSpi(){return'<div class="card"><h1>'+tt("sp_h")+'</h1><p>'+tt("sp_p")+'</p><div class="row"><button class="btn red" onclick="T.ph=\'sp\';T.si=0;heard=\'\';score=-1;R()">'+tt("sp_do")+'</button><button class="btn alt" onclick="testFinish()">'+tt("sp_skip")+'</button></div></div>'}
function testSp(){var p=TS[T.si],has=typeof T.sp[T.si]=="number";
return'<div class="card"><p class="mu">'+tt("sp_n")+' '+(T.si+1)+' '+tt("of")+' '+TS.length+'</p><p>'+tt("sp_say")+'</p><p class="ru" lang="ru">'+esc(p[0])+'</p><p class="tr">'+esc(p[1])+'</p><p class="tl">'+esc(S.lg=="en"?p[3]:p[2])+'</p>'
+'<div class="row"><button class="btn alt sm" onclick="say(TS[T.si][0])">'+ic("play")+t("listen")+'</button><button class="btn alt sm" onclick="say(TS[T.si][0],1)">'+ic("slow")+t("slow")+'</button><button class="btn red" onclick="listen(TS[T.si][0],function(s){T.sp[T.si]=Math.max(T.sp[T.si]||0,s)})">'+ic("mic")+t("say")+'</button></div>'
+(lis?'<div class="res">'+t("listening")+'</div>':verdict())
+'<div class="row" style="margin-top:12px"><button class="btn'+(has?'':' alt')+'" onclick="testSpNext()">'+(has?tt("sp_next"):tt("sp_pass"))+'</button></div></div>'}
function testSpNext(){heard="";score=-1;if(T.si<TS.length-1){T.si++;R();window.scrollTo(0,0)}else testFinish()}
/* Calcul du résultat, enregistré sur le téléphone pour suivre les progrès */
function testFinish(){var sk={lire:[0,0],ecouter:[0,0],comprendre:[0,0],construire:[0,0],parler:[0,0]};
T.res.forEach(function(r){sk[r.k][1]++;if(r.ok)sk[r.k][0]++});
T.sp.forEach(function(s){if(typeof s=="number"){sk.parler[1]++;if(s>=0.75)sk.parler[0]++}});
var mi=T.res.filter(function(r){return!r.ok}).map(function(r){return r.id});
S.test={d:today(),lv:T.lv,sk:sk,mi:mi};S.tl=(S.tl||[]);S.tl.push({d:today(),lv:T.lv});S.tl=S.tl.slice(-10);sv();
T.ph="res";R();window.scrollTo(0,0)}
function rvBtn(x){if(x=="cs")return'<button onclick="cat=\'cs\';go(\'cat\')"><span><b>'+t("cases")+'</b></span></button>';
if(x=="gd")return'<button onclick="cat=\'gd\';go(\'cat\')"><span><b>'+t("guide")+'</b></span></button>';
var z=TH.filter(function(y){return y.id==x})[0];return z?'<button onclick="th=\''+z.id+'\';go(\'theme\')"><span><b>'+L(z)+'</b><small lang="ru">'+z.ru+'</small></span></button>':""}
function testRes(){var r=S.test;if(!r)return testIntro();
var keys=["lire","ecouter","comprendre","construire","parler"],h='<div class="card"><img class="mas" src="img/'+(r.lv>=3?"celebre":"content")+'.webp" alt=""><p class="mu">'+tt("result")+', '+fmtD(r.d)+'</p><h1>'+tt("level")+' '+r.lv+' '+tt("of")+' 4 : '+tt("lvn")[r.lv]+'</h1><p>'+tt("lvd")[r.lv]+'</p>';
var tl=S.tl||[];if(tl.length>1){var pv=tl[tl.length-2];h+='<p class="mu">'+tt("prev")+', '+fmtD(pv.d)+' : '+tt("level")+' '+pv.lv+' '+tt("of")+' 4.</p>'}
h+='<div style="clear:both"></div></div><div class="card"><h2>'+tt("skills")+'</h2>';
keys.forEach(function(k){var a=r.sk[k]||[0,0];
h+='<div style="margin:0 0 12px"><div style="display:flex;justify-content:space-between;gap:8px"><span>'+tt("sk_"+k)+'</span><b style="white-space:nowrap">'+(a[1]?a[0]+' / '+a[1]:tt("nottested"))+'</b></div><div class="bar"><i style="width:'+(a[1]?Math.round(100*a[0]/a[1]):0)+'%"></i></div></div>'});
var weak=null,wr=2,asked=false;keys.forEach(function(k){var a=r.sk[k];if(a&&a[1]>=2){asked=true;var q2=a[0]/a[1];if(q2<1&&q2<wr){wr=q2;weak=k}}});
if(weak)h+='<p><b>'+tt("weak")+'</b> '+tt("sk_"+weak)+'</p>';else if(asked)h+='<p>'+tt("noweak")+'</p>';
h+='</div>';
var rv=[],seen={};r.mi.forEach(function(id){var it=tqById(id);if(it&&!seen[it.rv]){seen[it.rv]=1;rv.push(it.rv)}});
if(rv.length)h+='<h2>'+tt("review")+'</h2><div class="list">'+rv.map(rvBtn).join("")+'</div>';
if(r.mi.length)h+='<details class="card"><summary><b>'+tt("errors")+' ('+r.mi.length+')</b></summary>'+r.mi.map(function(id){var it=tqById(id);if(!it)return"";
return'<div class="ph"><p class="ru" lang="ru">'+esc(it.rr)+'</p><p class="tr">'+esc(it.rp)+'</p>'+(it.rm?'<p class="tl">'+esc(ti(it.rm))+'</p>':"")+'<div class="row" style="margin-top:6px"><button class="btn alt sm" onclick="say(\''+q(it.rr)+'\')">'+ic("play")+t("listen")+'</button></div></div>'}).join("")+'</details>';
return h+'<div class="row" style="margin-top:8px"><button class="btn red" onclick="testStart()">'+tt("redo")+'</button><button class="btn alt" onclick="go(\'home\')">'+t("back")+'</button></div>'}
/* Carte de l'accueil */
function testCard(){var r=S.test,h='<div class="card"><h2>'+tt("title")+'</h2>';
if(r)h+='<p>'+tt("level")+' <b>'+r.lv+' '+tt("of")+' 4</b> : '+tt("lvn")[r.lv]+', '+fmtD(r.d)+'</p><div class="row"><button class="btn sm" onclick="T={ph:\'res\'};go(\'test\')">'+tt("seeres")+'</button><button class="btn alt sm" onclick="testOpen()">'+tt("redo")+'</button></div>';
else h+='<p>'+tt("hp")+'</p><button class="btn alt wide" onclick="testOpen()">'+tt("hgo")+'</button>';
return h+'</div>'}
