const $=id=>document.getElementById(id)
const mic=$('mic'),input=$('text'),msg=$('msg'),heading=$('title')
let rec,held=false,pending='',timer
function display(title,label,detail){
 heading.textContent=title;msg.textContent=detail
 mic.querySelector('span').textContent=label;mic.setAttribute('aria-label',title)
 mic.classList.toggle('live',label==='Puść')
}
function reset(detail='Powiedz „Włącz telewizor” lub „Kanał piątka”.'){
 clearTimeout(timer);pending='';held=false
 display('Przytrzymaj i mów','Mów',detail)
}
function typeInstead(){
 input.hidden=false;input.value=''
 display('Powiedz lub wpisz','Wykonaj','Użyj mikrofonu klawiatury, potem dotknij „Wykonaj”.')
 input.focus()
}
function submit(s){
 const cmd=interpret(s)
 if(!cmd){reset('Nie rozumiem. Spróbuj jeszcze raz.');return}
 if(cmd==='time'){
 const t=new Date().toLocaleTimeString('pl-PL',{hour:'2-digit',minute:'2-digit'})
 reset('Jest godzina '+t)
 if(window.speechSynthesis){const u=new SpeechSynthesisUtterance('Jest godzina '+t);u.lang='pl-PL';speechSynthesis.speak(u)}
 return
 }
 const label=cmd.startsWith('ch')?'Kanał '+cmd.slice(2):({on:'Włącz telewizor',off:'Wyłącz telewizor',up:'Głośniej',down:'Ciszej',mute:'Wycisz',unmute:'Włącz dźwięk',status:'Stan telewizora'})[cmd]
 pending='scriptable:///run/DomPilot?cmd='+cmd
 display(label,'Otwórz','Potwierdź w Scriptable. Jeśli się nie otworzy, dotknij przycisku.')
 timer=setTimeout(()=>reset(),10000)
 location.href=pending
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancel();reset()}})
function cancel(){held=false;if(rec){const r=rec;rec=null;r.abort()}reset()}
function start(){
 if(rec||held)return
 if(pending){location.href=pending;return}
 if(!input.hidden){const s=input.value;input.hidden=true;input.blur();submit(s);return}
 const R=window.SpeechRecognition||window.webkitSpeechRecognition
 if(!R)return typeInstead()
 held=true
 try{
 const r=rec=new R();let transcript='',started=false,finished=false
 r.lang='pl-PL';r.interimResults=true;r.continuous=false
 display('Słucham…','Puść','Puść przycisk, gdy skończysz mówić.')
 r.onstart=()=>{started=true;if(r===rec&&!held)r.stop()}
 r.onresult=e=>{if(rec===r)transcript=Array.from(e.results).filter(x=>x.isFinal).map(x=>x[0].transcript).join(' ')}
 r.onerror=e=>{if(rec!==r)return;rec=null;held=false;clearTimeout(timer);if(e.error==='no-speech')reset('Nie słyszę. Spróbuj jeszcze raz.');else typeInstead()}
 const finish=()=>{if(r!==rec||held||!finished)return;rec=null;clearTimeout(timer);if(transcript)submit(transcript);else reset('Nie słyszę. Spróbuj jeszcze raz.')}
 r.onend=()=>{finished=true;finish()}
 r.release=()=>{if(finished)finish();else if(started)r.stop()}
 r.start();timer=setTimeout(()=>{if(rec===r){cancel();typeInstead()}},20000)
 }catch{rec=null;held=false;typeInstead()}
}
function release(){
 if(!held||!rec)return
 held=false;display('Chwileczkę…','Czekaj','Rozpoznaję polecenie.');rec.release()
}
mic.onpointerdown=e=>{if(e.isPrimary&&e.button===0){mic.setPointerCapture(e.pointerId);start()}}
mic.onpointerup=e=>{if(e.isPrimary)release()}
mic.onpointercancel=cancel
mic.oncontextmenu=e=>e.preventDefault()
mic.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)start()}}
mic.onkeyup=e=>{if([' ','Enter'].includes(e.key))release()}
mic.onclick=e=>{if(!e.detail&&!rec&&!held){start();if(held)setTimeout(release,5000)}}
input.onkeydown=e=>{if(e.key==='Enter')start()}
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js')
