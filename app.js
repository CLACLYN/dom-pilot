const $=id=>document.getElementById(id)
const mic=$('mic'),input=$('text'),msg=$('msg'),heading=$('title'),paper=$('paper'),cancelButton=$('cancel'),main=document.querySelector('main')
const HINT='Na przykład „Włącz kanał piąty” albo „Wydrukuj listę zakupów”.'
// question: czekamy na odpowiedź. action: duży przycisk wykonuje gotową czynność.
// iOS w trybie osobnej aplikacji często nie oddaje rozpoznanej mowy. Słucha wtedy Scriptable, przez dyktowanie iPhone'a.
const standalone=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches
let IDLE=standalone?'Dotknij i mów':'Przytrzymaj i mów'
// already: co zrobić, gdy opiekun potwierdzi, że telewizor jest już połączony.
let already=null,bridged=false,misses=0,rec,held=false,question=null,action=null,timer,pressed=false
function speak(text){
 if(!window.speechSynthesis)return
 speechSynthesis.cancel()
 const u=new SpeechSynthesisUtterance(text);u.lang='pl-PL';u.rate=.95;speechSynthesis.speak(u)
}
function display(title,label,detail){
 heading.textContent=title;msg.textContent=detail
 mic.querySelector('span').textContent=label;mic.setAttribute('aria-label',label!=='Mów'?label:title===IDLE?title:title+'. '+IDLE)
 mic.classList.toggle('live',label==='Puść')
 cancelButton.hidden=label!=='Mów';cancelButton.textContent='Napisz'
}
const Listener=window.SpeechRecognition||window.webkitSpeechRecognition
// Czy działa „przytrzymaj, powiedz, puść”. Na jednym ekranie w Scriptable sprawdza to pierwsza próba.
let voice=!!Listener
try{if(localStorage.getItem('dompilot-voice')==='0')voice=false}catch{}
function hold(){return bridged?voice:!standalone}
function clear(){clearTimeout(timer);already=null;question=null;action=null;held=false;input.hidden=true;paper.hidden=true;paper.replaceChildren();cancelButton.hidden=true;main.classList.remove('act')}
function reset(detail=HINT,title=IDLE){clear();display(title,'Mów',detail)}
function tell(text,heard=''){reset(heard?'Usłyszałem: „'+heard.slice(0,80)+'”':IDLE+'.',text);speak(text)}
function askFor(q){
 clear();question=q
 // Zgadnięte polecenie wystarczy potwierdzić jednym dużym przyciskiem.
 if(q.then){ready('Tak',q.text,'Dotknij „Tak”, jeśli o to chodzi.',()=>perform(q.then));cancelButton.textContent='Nie'}
 else display(q.text,'Mów',hold()?'Przytrzymaj i odpowiedz.':'Dotknij „Mów” i odpowiedz.')
 speak(q.text);timer=setTimeout(()=>reset(),120000)
}
function ready(label,title,detail,run){action=run;main.classList.add('act');display(title,label,detail);cancelButton.hidden=false;cancelButton.textContent='Anuluj'}
function typeInstead(why='Mikrofon nie działa.'){
 const q=question;clear();question=q;input.hidden=false;input.value=''
 ready('Gotowe',q?q.text:'Powiedz lub wpisz',(why+' Napisz albo użyj mikrofonu na klawiaturze. Potem dotknij „Gotowe”.').trim(),()=>{const s=input.value;input.blur();if(!s.trim())return input.focus();submit(s)})
 input.focus()
}
// Telewizorem steruje Scriptable. Przed pierwszym połączeniem nie otwieramy go, bo Safari pokazałoby błąd adresu.
function connected(){if(bridged)return true;try{return localStorage.getItem('dompilot-ok')==='1'}catch{return false}}
function connectFirst(next,detail='Strona nie widzi, co jest w Scriptable. Jeśli było już „Połączono z Sony”, dotknij niżej.'){
 clear();ready('Połącz','Czy telewizor jest już połączony?',detail,()=>{location.href='setup.html'})
 already=next;cancelButton.textContent='Tak, już połączony'
}
function native(){reset();location.href=domLink('listen')}
// Dyktowanie iPhone'a nad tym samym ekranem. Pytanie zostaje, bo odpowiedź wraca tutaj.
function listenHere(){const q=question;clear();question=q;display(q?q.text:'Słucham…','Słucham','Powiedz, czego chcesz, i dotknij „Done” albo „Gotowe”.');cancelButton.hidden=false;post({type:'listen'})}
// Gdy mikrofon strony zawodzi, a Scriptable jest gotowy, proponujemy dyktowanie iPhone'a.
function noVoice(why,broken=false){
 if(bridged){
  // Dalej słucha dyktowanie iPhone'a, na tym samym ekranie.
  if(broken){voice=false;IDLE='Dotknij i mów';try{localStorage.setItem('dompilot-voice','0')}catch{}}
  return listenHere()
 }
 if(question||!connected())return typeInstead(why)
 clear();ready('Mów','Dotknij i mów',why+' Otworzy się dyktowanie iPhone’a.',native)
}
function tap(){if(bridged)listenHere();else if(question)typeInstead('');else if(connected())native();else connectFirst(native)}
function showPaper(p){
 clear()
 if(bridged){display('Otwieram wydruk','Czekaj','Na następnym ekranie dotknij „Drukuj”.');return post({type:'print',title:p.title,body:p.body})}
 if(p.title){const h=document.createElement('h2'),ul=document.createElement('ul');h.textContent=p.title;for(const x of p.body){const li=document.createElement('li');li.textContent=x;ul.append(li)}paper.append(h,ul)}
 else paper.textContent=p.body.join('\n')
 paper.hidden=false
 ready('Drukuj','Wydrukować?','Potem potwierdź wydruk.',()=>{
  action=null
  display('Sprawdź drukarkę','Mów',IDLE+', gdy chcesz coś jeszcze.')
  window.print()
 })
 speak('Dotknij: drukuj.')
}
const NAMES={on:'Włączam telewizor',off:'Wyłączam telewizor',mute:'Wyłączam dźwięk',unmute:'Włączam dźwięk',status:'Sprawdzam telewizor',next:'Następny kanał',prev:'Poprzedni kanał',pause:'Pauza',play:'Odtwarzam',home:'Ekran główny',back:'Wracam',youtube:'Włączam YouTube',netflix:'Włączam Netflix',hdmi1:'HDMI 1',hdmi2:'HDMI 2',hdmi3:'HDMI 3',hdmi4:'HDMI 4',up:'Robię głośniej',down:'Robię ciszej'}
function submit(text){
 misses=0
 const p=window.domPlan(text,question)
 if(p.ask)return askFor(p.ask)
 if(p.say)return tell(p.say,text.trim())
 perform(p)
}
function perform(p){
 if(p.device==='printer')return showPaper(p)
 if(p.device==='clock'){const t=new Date().toLocaleTimeString('pl-PL',{hour:'2-digit',minute:'2-digit'});return tell('Jest godzina '+t)}
 if(!connected())return connectFirst(()=>perform(p))
 const title=p.action==='ch'?'Kanał '+p.value:p.action==='vol'?'Głośność '+p.value:NAMES[p.action]
 if(bridged){
  clear();display(title,'Czekaj','Chwileczkę…')
  timer=setTimeout(()=>tell(RESULTS.fail),75000)
  return post({type:'cmd',cmd:p.action==='ch'||p.action==='vol'?p.action+p.value:p.action,n:p.value})
 }
 const url=p.action==='ch'?domLink('ch'+p.value):p.action==='vol'?domLink('vol'+p.value):domLink(p.action,p.value)
 clear();ready('Otwórz',title,'Jeśli nic się nie dzieje, dotknij „Otwórz”.',()=>{const u=url;reset();location.href=u})
 timer=setTimeout(()=>reset(),10000)
 location.href=url
}
// Skrypt wraca tutaj z wynikiem sprawdzonym na telewizorze. Dozwolone są tylko znane kody.
const RESULTS={paper:'Sprawdź drukarkę',noprint:'Nie udało się otworzyć wydruku',ready:'Telewizor połączony. Możesz mówić',on:'Telewizor jest włączony',off:'Telewizor jest wyłączony',sent:'Polecenie wysłane. Spójrz na telewizor',sound:'Telewizor zmienił głośność',mute:'Dźwięk wyłączony',unmute:'Dźwięk włączony',asleep:'Telewizor jest wyłączony. Najpierw go włącz',fail:'Telewizor nie odpowiada. Sprawdź Wi-Fi'}
function showResult(){
 const r=new URLSearchParams(location.search).get('r')
 if(r===null)return
 history.replaceState(null,'',location.pathname)
 try{localStorage.setItem('dompilot-ok','1')}catch{}
 const ch=r.match(/^ch([1-9]\d{0,2})$/)
 if(ch)reset(IDLE+'.','Jest kanał '+ch[1])
 else if(Object.hasOwn(RESULTS,r))reset(IDLE+'.',RESULTS[r])
}
function drop(){held=false;if(rec){const r=rec;rec=null;r.abort()}}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!bridged){const busy=rec||action||question;drop();if(busy&&paper.hidden&&input.hidden)reset()}})
function start(){
 if(rec||held)return
 if(!hold())return tap()
 if(window.speechSynthesis)speechSynthesis.cancel()
 const R=Listener,since=Date.now()
 if(!R)return noVoice('Ta przeglądarka nie słucha mowy.')
 const q=question;clear();question=q;held=true
 try{
  const r=rec=new R();let final='',heard='',started=false,finished=false,short=false
  r.lang='pl-PL';r.interimResults=true;r.continuous=true
  display('Słucham…','Puść','Puść przycisk, gdy skończysz mówić.')
  r.onstart=()=>{started=true;if(r===rec&&!held)r.stop()}
  r.onresult=e=>{if(rec!==r)return;const all=Array.from(e.results);final=all.filter(x=>x.isFinal).map(x=>x[0].transcript.trim()).join(' ');heard=all.map(x=>x[0].transcript.trim()).join(' ');if(held)msg.textContent=heard}
  r.onerror=e=>{
   if(rec!==r)return
   if(e.error==='no-speech'){finished=true;return finish()}
   rec=null;held=false
   noVoice(e.error==='network'?'Brak internetu.':/not-allowed/.test(e.error)?'Mikrofon jest zablokowany.':'Mikrofon nie działa.',e.error!=='network')
  }
  // Nieostateczny tekst może być urwany, więc nie wykonujemy go.
  const finish=()=>{if(r!==rec||held||!finished)return;rec=null;clearTimeout(timer);if(final)submit(final);else if(short&&!heard){if(question)askFor(question);else reset();msg.textContent='Trzymaj przycisk cały czas, gdy mówisz.'}else{const why=heard?'Nie dosłyszałem. Powiedz jeszcze raz.':'Nie słyszę. Spróbuj jeszcze raz.';if(++misses>1)return noVoice('Nie słyszę.');if(question){askFor(question);msg.textContent=why}else tell(why)}}
  r.onend=()=>{finished=true;finish()}
  r.release=()=>{
   clearTimeout(timer);short=Date.now()-since<500
   if(finished)return finish()
   timer=setTimeout(()=>{if(rec===r){drop();noVoice('Mikrofon nie odpowiada.',true)}},bridged?3000:6000)
   if(started)r.stop()
  }
  r.start();timer=setTimeout(()=>{if(rec===r)release()},30000)
 }catch{rec=null;held=false;noVoice('Mikrofon nie działa.',true)}
}
function release(){
 if(!held||!rec)return
 held=false;display('Chwileczkę…','Czekaj','Rozpoznaję polecenie.');rec.release()
}
// Gotową czynność uruchamia dopiero pełne dotknięcie, bo iOS wymaga go przy wydruku.
mic.onpointerdown=e=>{if(e.isPrimary&&e.button===0){pressed=!!action||!hold();if(!pressed){mic.setPointerCapture(e.pointerId);start()}}}
mic.onpointerup=e=>{if(e.isPrimary)release()}
mic.onpointercancel=()=>{if(held||rec){drop();reset()}}
mic.oncontextmenu=e=>e.preventDefault()
mic.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat){if(action)action();else start()}}}
mic.onkeyup=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();release()}}
mic.onclick=e=>{
 if(e.detail){if(pressed){if(action)action();else tap()}else if(!input.hidden)input.focus();pressed=false;return}
 if(action)return action()
 if(!rec&&!held){start();if(held)setTimeout(release,5000)}
}
cancelButton.onclick=()=>{if(window.speechSynthesis)speechSynthesis.cancel();if(already){const next=already;try{localStorage.setItem('dompilot-ok','1')}catch{}reset();if(connected())next()}else if(action)reset();else typeInstead('')}
input.onkeydown=e=>{if(e.key==='Enter'&&action)action()}
reset();showResult()
// Treść wydruku podyktowana w Scriptable. Część adresu po # nie trafia na serwer.
function showDocument(){
 if(!location.hash.startsWith('#druk='))return
 let p=null
 try{p=JSON.parse(decodeURIComponent(location.hash.slice(6)))}catch{}
 history.replaceState(null,'',location.pathname)
 if(p&&typeof p.title==='string'&&Array.isArray(p.body)&&p.body.length&&p.body.every(x=>typeof x==='string'))showPaper({title:p.title,body:p.body})
}
// Rozmowa ze skryptem, gdy DomPilot jest otwarty na pełnym ekranie w Scriptable.
let waiting=null,poll
const queue=[]
function post(m){queue.push(JSON.stringify(m));if(waiting)answer()}
function answer(){clearTimeout(poll);const done=waiting;waiting=null;done(queue.shift()||'')}
window.domBridge={
 start(){if(!bridged){bridged=true;IDLE=hold()?'Przytrzymaj i mów':'Dotknij i mów';reset()}return true},
 next(done){this.start();waiting=done;if(queue.length)answer();else poll=setTimeout(answer,250)},
 tap(){tap()},
 heard(text){if(!text)return typeInstead('Nic nie usłyszałem.');submit(text)},
 result(code){const ch=/^ch([1-9]\d{0,2})$/.exec(code);tell(ch?'Jest kanał '+ch[1]:RESULTS[code]||RESULTS.fail)}
}
showDocument();addEventListener('hashchange',showDocument)
if('serviceWorker' in navigator){
 // Nowa wersja wchodzi od razu, o ile nikt właśnie nie korzysta z pilota.
 if(navigator.serviceWorker.controller)navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!rec&&!action&&!question&&!bridged)location.reload()})
 navigator.serviceWorker.register('./sw.js').catch(()=>{})
}
