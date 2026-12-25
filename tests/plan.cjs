// Próby odbiorcze planu poleceń. Zapis oczekiwań: cel:akcja[:wartość], ask:pytanie, say (bez żadnej akcji).
const {plan}=require('../commands'),assert=require('node:assert/strict')
const short=p=>p.ask?'ask:'+p.ask.id:p.device?p.device+':'+p.action+(p.value===undefined?'':':'+p.value):'say'
const cases={
 'Która godzina?':'clock:time',
 'Odpal mi proszę telewizor i kanał piątka':'tv:ch:5',
 'Chciałbym obejrzeć piąty kanał':'tv:ch:5',
 'Przełącz na dwudziesty trzeci kanał':'tv:ch:23',
 'Włącz kanał sto dwanaście':'tv:ch:112',
 'Trochę za głośno':'tv:down:1',
 'Zrób dużo głośniej':'tv:up:3',
 'Głośniej o pięć':'tv:up:5',
 'Ustaw głośność na dwadzieścia':'tv:vol:20',
 'Ustaw głośność na 90':'say',
 'Czy telewizor jest włączony?':'tv:status',
 'Nie włączaj telewizora':'say','Anuluj':'say','':'say','Nie drukuj tego':'say',
 'Włącz to':'ask:target','Wyłącz':'ask:target',
 'Włącz światło w kuchni':'say','Wyłącz radio':'say',
 'Włącz TVP 1':'ask:channel','Włącz TVN 24':'ask:channel','Zmień kanał':'ask:channel',
 'Wyłącz telewizor za pięć minut':'say','Włącz telewizor o ósmej':'say',
 'Włącz telewizor i wydrukuj listę zakupów':'say','Wyłącz telewizor i włącz telewizor':'say',
 'kanał 5 i 6':'ask:channel','Lubię placki ziemniaczane':'say','Mam pięć kotów':'say',
 'Wydrukuj coś':'ask:print','Wydrukuj':'ask:print','Czy możesz mi coś wydrukować?':'ask:print',
 'Wydrukuj listę zakupów':'ask:print','Wydrukuj zdjęcie wnuka':'ask:print'
}
for(const [s,want] of Object.entries(cases))assert.equal(short(plan(s)),want,s)
const print=(s,title,body,q)=>{const p=plan(s,q);assert.equal(p.device,'printer',s);assert.deepEqual([p.title,p.body],[title,body],s)}
print('Wydrukuj listę zakupów, mleko i chleb','Lista zakupów',['mleko','chleb'])
print('Wydrukuj listę zakupów mleko, ser żółty oraz 2 bułki.','Lista zakupów',['mleko','ser żółty','2 bułki'])
print('Wydrukuj tekst wyłącz telewizor','',['wyłącz telewizor'])
print('Proszę wydrukuj: Nie zapomnij kluczy, Zosiu!','',['Nie zapomnij kluczy, Zosiu!'])
print('Wydrukuj kartkę z napisem Świeże jajka','',['Świeże jajka'])
// Dialog: odpowiedź na pytanie
const q=s=>plan(s).ask
print('Zadzwonić do Łucji i włączyć telewizor','',['Zadzwonić do Łucji i włączyć telewizor'],q('Wydrukuj coś'))
print('Mleko, chleb i masło','Lista zakupów',['Mleko','chleb','masło'],q('Wydrukuj listę zakupów'))
print('Nie dzwonić po 20','',['Nie dzwonić po 20'],q('Wydrukuj coś'))
assert.equal(short(plan('Anuluj',q('Wydrukuj coś'))),'say')
assert.equal(short(plan('Nie, dziękuję',q('Wydrukuj coś'))),'say')
assert.equal(short(plan('Wydrukuj coś',q('Wydrukuj coś'))),'ask:print')
assert.equal(short(plan('siódemka',q('Włącz TVP 1'))),'tv:ch:7')
assert.equal(short(plan('na siódmym',q('Włącz TVP 1'))),'tv:ch:7')
assert.equal(short(plan('telewizor',q('Włącz to'))),'tv:on')
assert.equal(short(plan('telewizor',q('Wyłącz'))),'tv:off')
assert.equal(short(plan('światło',q('Włącz to'))),'say')
const c={id:'confirm',then:{device:'tv',action:'down',value:1}}
assert.equal(short(plan('tak',c)),'tv:down:1');assert.equal(short(plan('nie',c)),'say')
// Zdania spoza zbioru uczącego
const held=require('./heldout.json'),{classify}=require('../commands')
const good=held.filter(([s,y])=>classify(s).intent===y).length
assert.ok(good/held.length>=.9,'Klasyfikator: '+good+'/'+held.length)
for(const [s,y] of held)if(y==='other')assert.equal(short(plan(s)),'say',s)
assert.equal(short(plan('Wyłączyłem telewizor')),'say');assert.equal(short(plan('Cicho')),'ask:confirm')
// Różne sposoby włączania i wyłączania telewizora
const forms={
 'tv:on':['Żeby telewizor się włączył','Chcę, żeby telewizor się włączył','Telewizor włącz się','Włącz się','Telewizorze, włącz się','Niech się telewizor włączy','Chciałbym, żebyś włączył telewizor','Włączyłbyś telewizor?','Włącz telewizor w salonie','Włącz salon','Dompilot włącz telewizor','Włącz telewizor dziadkowi','Włączenie telewizora','Włącz ekran','Turn on the TV','włącz telwizor','wloncz telewizor','włącz telewizr','Wlacz telewizor'],
 'tv:off':['Żeby telewizor się wyłączył','Wyłącz się','Wyłączyłbyś telewizor?','Chciałbym, żebyś wyłączył telewizor','Wyłącz telewizor w salonie','Niech telewizor się wyłączy','Wyłącz ekran'],
 'tv:status':['Czy telewizor się włączył?'],
 'tv:youtube':['ty','Ty.','YT','yt','Y T','Włącz YT','Włącz mi ty','igrek te','jutjub','jutup','you tube','tuba','Włącz tjub','Włącz YouTube','Odpal jutuba','Włącz telewizor i YouTube'],'tv:netflix':['Włącz Netflix','netfix','net flix'],'tv:home':['Wyłącz YouTube','Ekran główny'],
 'tv:hdmi2':['Włącz HDMI 2'],'tv:hdmi1':['Przełącz na HDMI jeden'],'tv:next':['Następny kanał','Przełącz na następny kanał'],'tv:prev':['Poprzedni kanał'],
 'tv:pause':['Pauza','Zatrzymaj film'],'tv:play':['Wznów'],'tv:back':['Wróć'],
 'tv:up:1':['Nie słyszę','Nic nie słyszę','Nic nie słychać','Babcia nie słyszy telewizora'],'tv:ch:7':['Dawaj siódemkę'],'ask:level':['głos','głośność'],
 'ask:confirm':['filmiki','Puść filmik','telka','Dobranoc','Idę spać','Nudzi mi się','Puść mi coś','Ucisz to','jutufe','netfeliks'],
 say:['Co ty robisz','Ty jesteś głupi','Kocham cię','Dzień dobry','Nie słyszę dzwonka do drzwi','Nie idę spać','Zadzwoń do Zosi','Jutro','Wyłączyłem telewizor','Włączyłam telewizor','Telewizor sam się włączył','Dziadek włączył telewizor','Kto włączył telewizor?','Nie chcę, żeby telewizor się włączył','Wyłącz telewizor i włącz telewizor','Wyłącz telewizor jutro','Nie włączaj YouTube','Włącz YouTube jutro']
}
for(const [want,list] of Object.entries(forms))for(const s of list)assert.equal(short(plan(s)),want,s)
// Zgadywanie prowadzi do właściwej czynności, ale dopiero po „tak”
for(const [s,want] of [['filmiki','tv:youtube'],['Dobranoc','tv:off'],['telka','tv:on'],['netfeliks','tv:netflix']]){assert.equal(short(q(s).then),want,s);assert.equal(short(plan('no pewnie',q(s))),want,s);assert.equal(short(plan('nie',q(s))),'say',s)}
assert.equal(short(plan('ciszej',q('głos'))),'tv:down:1')
for(const s of ['Wyłącz napisy w telewizorze','Wyłącz dźwięk w telewizorze'])assert.notEqual(short(plan(s)),'tv:off',s)
console.log(Object.values(forms).flat().length+2,'power phrase tests passed')
console.log('klasyfikator',good+'/'+held.length)
console.log(Object.keys(cases).length+17,'plan tests passed')
