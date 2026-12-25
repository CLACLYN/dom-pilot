const $=id=>document.getElementById(id)
const mic=$('mic'),input=$('text'),msg=$('msg'),heading=$('title'),paper=$('paper'),cancelButton=$('cancel'),main=document.querySelector('main')
const HINT='Na przykład „Włącz kanał piąty” albo „Wydrukuj listę zakupów”.'
// question: czekamy na odpowiedź. action: duży przycisk wykonuje gotową czynność.
// iOS w trybie osobnej aplikacji często nie oddaje rozpoznanej mowy, więc od razu proponujemy klawiaturę.
const standalone=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches
const STORE='https://apps.apple.com/app/id1405459188'
let misses=0,rec,held=false,question=null,action=null,timer,pressed=false
function speak(text){
 if(!window.speechSynthesis)return
 speechSynthesis.cancel()
 const u=new SpeechSynthesisUtterance(text);u.lang='pl-PL';u.rate=.95;speechSynthesis.speak(u)
}
function display(title,label,detail){
 heading.textContent=title;msg.textContent=detail
 mic.querySelector('span').textContent=label;mic.setAttribute('aria-label',label!=='Mów'?label:/^Przytrzymaj/.test(title)?title:title+'. Przytrzymaj i mów')
 mic.classList.toggle('live',label==='Puść')
 cancelButton.hidden=label!=='Mów';cancelButton.textContent='Napisz'
}
function clear(){clearTimeout(timer);question=null;action=null;held=false;input.hidden=true;paper.hidden=true;paper.replaceChildren();cancelButton.hidden=true;main.classList.remove('act')}
function reset(detail=HINT,title='Przytrzymaj i mów'){clear();display(title,'Mów',detail)}
function tell(text,heard=''){reset(heard?'Usłyszałem: „'+heard.slice(0,80)+'”':'Przytrzymaj i mów.',text);speak(text)}
function askFor(q){clear();question=q;display(q.text,'Mów','Przytrzymaj i odpowiedz.');speak(q.text);timer=setTimeout(()=>reset(),120000)}
function ready(label,title,detail,run){action=run;main.classList.add('act');display(title,label,detail);cancelButton.hidden=false;cancelButton.textContent='Anuluj'}
function typeInstead(why='Mikrofon nie działa.'){
 const q=question;clear();question=q;input.hidden=false;input.value=''
 ready('Gotowe',q?q.text:'Powiedz lub wpisz',(why+' Napisz albo użyj mikrofonu na klawiaturze. Potem dotknij „Gotowe”.').trim(),()=>{const s=input.value;input.blur();if(!s.trim())return input.focus();submit(s)})
 input.focus()
}
function showPaper(p){
 clear()
 if(p.title){const h=document.createElement('h2'),ul=document.createElement('ul');h.textContent=p.title;for(const x of p.body){const li=document.createElement('li');li.textContent=x;ul.append(li)}paper.append(h,ul)}
 else paper.textContent=p.body.join('\n')
 paper.hidden=false
 ready('Drukuj','Wydrukować?','Potem potwierdź wydruk.',()=>{
  action=null
  display('Sprawdź drukarkę','Mów','Przytrzymaj i mów, gdy chcesz coś jeszcze.')
  window.print()
 })
 speak('Dotknij: drukuj.')
}
const NAMES={on:'Włączam telewizor',off:'Wyłączam telewizor',mute:'Wyłączam dźwięk',unmute:'Włączam dźwięk',status:'Sprawdzam telewizor',up:'Robię głośniej',down:'Robię ciszej'}
function submit(text){
 misses=0
 const p=window.domPlan(text,question)
 if(p.ask)return askFor(p.ask)
 if(p.say)return tell(p.say,text.trim())
 if(p.device==='printer')return showPaper(p)
 if(p.device==='clock'){const t=new Date().toLocaleTimeString('pl-PL',{hour:'2-digit',minute:'2-digit'});return tell('Jest godzina '+t)}
 const title=p.action==='ch'?'Kanał '+p.value:p.action==='vol'?'Głośność '+p.value:NAMES[p.action]
 const url=p.action==='ch'?domLink('ch'+p.value):p.action==='vol'?domLink('vol'+p.value):domLink(p.action,p.value)
 clear();ready('Otwórz',title,'Jeśli nic się nie dzieje, dotknij „Otwórz”.',()=>{const u=url;reset();location.href=u})
 timer=setTimeout(()=>connected()?reset():missing(),connected()?10000:4000)
 location.href=url
}
// Safari nie mówi stronie, że brakuje Scriptable. Dopóki nic się nie udało, podpowiadamy, co zrobić.
function connected(){try{return localStorage.getItem('dompilot-ok')==='1'}catch{return false}}
function missing(){clear();ready('Pobierz','Brakuje połączenia','Jeśli Safari pokazało błąd, zainstaluj Scriptable i dokończ konfigurację.',()=>{reset();location.href=STORE})}
// Skrypt wraca tutaj z wynikiem sprawdzonym na telewizorze. Dozwolone są tylko znane kody.
const RESULTS={on:'Telewizor jest włączony',off:'Telewizor jest wyłączony',sent:'Polecenie wysłane. Spójrz na telewizor',sound:'Telewizor zmienił głośność',mute:'Dźwięk wyłączony',unmute:'Dźwięk włączony',asleep:'Telewizor jest wyłączony. Najpierw go włącz',fail:'Telewizor nie odpowiada. Sprawdź Wi-Fi'}
function showResult(){
 const r=new URLSearchParams(location.search).get('r')
 if(r===null)return
 history.replaceState(null,'',location.pathname)
 try{localStorage.setItem('dompilot-ok','1')}catch{}
 const ch=r.match(/^ch([1-9]\d{0,2})$/)
 if(ch)reset('Przytrzymaj i mów.','Jest kanał '+ch[1])
 else if(Object.hasOwn(RESULTS,r))reset('Przytrzymaj i mów.',RESULTS[r])
}
function drop(){held=false;if(rec){const r=rec;rec=null;r.abort()}}
document.addEventListener('visibilitychange',()=>{if(document.hidden){const busy=rec||action||question;drop();if(busy&&paper.hidden&&input.hidden)reset()}})
function start(){
 if(rec||held)return
 if(window.speechSynthesis)speechSynthesis.cancel()
 if(standalone)return typeInstead('')
 const R=window.SpeechRecognition||window.webkitSpeechRecognition
 if(!R)return typeInstead('Ta przeglądarka nie słucha mowy.')
 const q=question;clear();question=q;held=true
 try{
  const r=rec=new R();let final='',heard='',started=false,finished=false
  r.lang='pl-PL';r.interimResults=true;r.continuous=true
  display('Słucham…','Puść','Puść przycisk, gdy skończysz mówić.')
  r.onstart=()=>{started=true;if(r===rec&&!held)r.stop()}
  r.onresult=e=>{if(rec!==r)return;const all=Array.from(e.results);final=all.filter(x=>x.isFinal).map(x=>x[0].transcript.trim()).join(' ');heard=all.map(x=>x[0].transcript.trim()).join(' ');if(held)msg.textContent=heard}
  r.onerror=e=>{
   if(rec!==r)return
   if(e.error==='no-speech'){finished=true;return finish()}
   rec=null;held=false
   typeInstead(e.error==='network'?'Brak internetu.':/not-allowed/.test(e.error)?'Mikrofon jest zablokowany.':undefined)
  }
  // Nieostateczny tekst może być urwany, więc nie wykonujemy go.
  const finish=()=>{if(r!==rec||held||!finished)return;rec=null;clearTimeout(timer);if(final)submit(final);else{const why=heard?'Nie dosłyszałem. Powiedz jeszcze raz.':'Nie słyszę. Spróbuj jeszcze raz.';if(++misses>1)return typeInstead('Nie słyszę.');if(question){askFor(question);msg.textContent=why}else tell(why)}}
  r.onend=()=>{finished=true;finish()}
  r.release=()=>{
   clearTimeout(timer)
   if(finished)return finish()
   timer=setTimeout(()=>{if(rec===r){drop();typeInstead()}},6000)
   if(started)r.stop()
  }
  r.start();timer=setTimeout(()=>{if(rec===r)release()},30000)
 }catch{rec=null;held=false;typeInstead()}
}
function release(){
 if(!held||!rec)return
 held=false;display('Chwileczkę…','Czekaj','Rozpoznaję polecenie.');rec.release()
}
// Gotową czynność uruchamia dopiero pełne dotknięcie, bo iOS wymaga go przy wydruku.
mic.onpointerdown=e=>{if(e.isPrimary&&e.button===0){pressed=!!action;if(!action){mic.setPointerCapture(e.pointerId);start()}}}
mic.onpointerup=e=>{if(e.isPrimary)release()}
mic.onpointercancel=()=>{if(held||rec){drop();reset()}}
mic.oncontextmenu=e=>e.preventDefault()
mic.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat){if(action)action();else start()}}}
mic.onkeyup=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();release()}}
mic.onclick=e=>{
 if(e.detail){if(pressed&&action)action();else if(!input.hidden)input.focus();pressed=false;return}
 if(action)return action()
 if(!rec&&!held){start();if(held)setTimeout(release,5000)}
}
cancelButton.onclick=()=>{if(window.speechSynthesis)speechSynthesis.cancel();if(action)reset();else typeInstead('')}
input.onkeydown=e=>{if(e.key==='Enter'&&action)action()}
reset();showResult()
if('serviceWorker' in navigator){
 // Nowa wersja wchodzi od razu, o ile nikt właśnie nie korzysta z pilota.
 if(navigator.serviceWorker.controller)navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!rec&&!action&&!question)location.reload()})
 navigator.serviceWorker.register('./sw.js').catch(()=>{})
}
