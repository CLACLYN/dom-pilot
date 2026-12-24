const $=id=>document.getElementById(id)
let english=false,rec=null,note=''
function show(title,html){
 $('heading').textContent=title;$('inside').innerHTML=html
 if(!$('modal').open)$('modal').showModal()
 $('modal').scrollTop=0
}
$('close').onclick=()=>$('modal').close()
$('help').onclick=()=>show('Pierwsze kroki',`<ol><li>Na iPhonie otwórz tę stronę w Safari. Wybierz Udostępnij → Do ekranu początkowego.</li><li>Wybierz język poleceń PL lub EN. Dotknij mikrofonu i powiedz „Która godzina?” albo „What time is it?”. Jeśli nagrywanie jest niedostępne, użyj mikrofonu klawiatury i strzałki.</li><li>Wybierz Połączenie, aby skonfigurować Sony. Wypróbuj „Włącz telewizor”, „Ciszej”, „Turn off the TV” lub „Mute”.</li><li>„Drukuj notatkę” otwiera edytor. Wybór drukarki i zatwierdzenie należą do Ciebie.</li></ol><p>Komendy dopasowuje telefon. Rozpoznawanie głosu może korzystać z serwerów dostawcy przeglądarki. Aplikacja nie zapisuje nagrań. Nie podawaj głosem haseł.</p>`)
const launch=(cmd,label)=>'<a class="link" href="scriptable:///run/DomPilot?cmd='+cmd+'">'+label+'</a>'
$('setup').onclick=()=>{
 show('Połącz telewizor',`<p>Potrzebujesz zgodnego modelu BRAVIA ze sterowaniem IP i PSK. Mac może być wyłączony.</p><ol><li>Połącz iPhone i włączony TV z domową siecią. W TV sprawdź adres IPv4. W ustawieniach sieci włącz sterowanie IP z kluczem PSK. Do wybudzania potrzebne może być Zdalne uruchamianie.</li><li>Pobierz <a href="https://apps.apple.com/app/id1405459188" target="_blank" rel="noopener">Scriptable</a>. Skopiuj poniższy kod, w Scriptable wybierz +, wklej i nazwij skrypt dokładnie <b>DomPilot</b>.<p><button id="copy" class="small">Kopiuj kod</button></p><details><summary>Pokaż kod</summary><pre id="code"></pre></details></li><li>Uruchom skrypt. Zezwól na dostęp do sieci lokalnej. Adres i osobny PSK wpisz tylko w Scriptable. Dane trafią do pęku kluczy po odpowiedzi TV. Połączenie z TV używa HTTP, korzystaj wyłącznie w zaufanej sieci.</li></ol>`+launch('setup','Konfiguruj w Scriptable')+launch('status','Sprawdź stan TV'))
 const btn=$('copy'),code=$('code');btn.disabled=true
 fetch('DomPilot.js').then(r=>{if(!r.ok)throw Error();return r.text()}).then(t=>{code.textContent=t;btn.disabled=false;btn.onclick=async()=>{try{await navigator.clipboard.writeText(t);btn.textContent='Skopiowano'}catch{btn.textContent='Skopiuj ręcznie z „Pokaż kod”'}}}).catch(()=>btn.textContent='Brak kodu. Odśwież stronę online.')
}
function run(cmd){
 if(!cmd){$('msg').textContent='Nie rozpoznano. Zobacz „Jak zacząć?”.';return}
 if(cmd==='time'){
 const t=new Date().toLocaleTimeString(english?'en-GB':'pl-PL',{hour:'2-digit',minute:'2-digit'})
 $('msg').textContent=t
 if(window.speechSynthesis){const u=new SpeechSynthesisUtterance(t);u.lang=english?'en-US':'pl-PL';speechSynthesis.speak(u)}
 return
 }
 if(cmd==='light')return show('Oświetlenie','<p>Brak skonfigurowanego sterownika. Do ustalenia pozostaje model modułu oświetlenia lub centrali, jeśli jest w domu. Żadne polecenie nie zostało wysłane.</p>')
 if(cmd==='print'){
 show('Notatka do druku','<p>Wybierz drukarkę AirPrint w oknie systemowym.</p><textarea id="note" placeholder="Treść notatki"></textarea><button class="link" id="print">Podgląd wydruku</button>')
 $('note').value=note;$('note').oninput=e=>note=e.target.value
 $('print').onclick=()=>{if(!note.trim())return $('note').focus();$('paper').textContent=note;$('modal').close();window.print()};return
 }
 show(actions[cmd],'<p>Potwierdź polecenie w Scriptable. Tam zobaczysz odpowiedź telewizora.</p>'+launch(cmd,'Otwórz Scriptable')+'<button id="pair" class="small link">Pierwsze połączenie</button>')
 $('pair').onclick=$('setup').onclick
}
document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>run(b.dataset.c))
document.querySelector('form').onsubmit=e=>{e.preventDefault();run(interpret($('text').value))}
for(const id of ['pl','en'])$(id).onclick=()=>{english=id==='en';$('en').setAttribute('aria-pressed',english);$('pl').setAttribute('aria-pressed',!english);$('msg').textContent=english?'“Turn on the TV” · “What time is it?”':'„Włącz telewizor” lub „Która godzina?”'}
function fallback(){$('msg').textContent='Użyj mikrofonu klawiatury i strzałki.';$('text').focus()}
$('mic').onclick=()=>{
 if(rec){rec.stop();return}
 const R=window.SpeechRecognition||window.webkitSpeechRecognition
 if(!R)return fallback()
 const end=()=>{rec=null;$('mic').classList.remove('listen');$('title').textContent='Dotknij i powiedz'}
 try{
 rec=new R();rec.lang=english?'en-US':'pl-PL';rec.maxAlternatives=1
 rec.onstart=()=>{$('title').textContent='Słucham…';$('mic').classList.add('listen')}
 rec.onresult=e=>{const s=e.results[0][0].transcript;$('text').value=s;run(interpret(s))}
 rec.onerror=fallback;rec.onend=end;rec.start()
 }catch{end();fallback()}
}
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js')
