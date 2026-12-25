// Część uruchamiana w Scriptable. Zmienna planner pochodzi z commands.js (patrz tools/build.cjs).
const slot='DomPilot.sony.v1',home='https://claclyn.github.io/dom-pilot/'
const names={status:'Stan telewizora',on:'Włącz telewizor',off:'Wyłącz telewizor',mute:'Wycisz',unmute:'Włącz dźwięk',up:'Głośniej',down:'Ciszej',next:'Następny kanał',prev:'Poprzedni kanał',pause:'Pauza',play:'Odtwarzaj',home:'Ekran główny',back:'Wróć',youtube:'YouTube',netflix:'Netflix',hdmi1:'HDMI 1',hdmi2:'HDMI 2',hdmi3:'HDMI 3',hdmi4:'HDMI 4'}
const buttons={next:'channelup',prev:'channeldown',pause:'pause',play:'play',home:'home',back:'return',youtube:'youtube',netflix:'netflix',hdmi1:'hdmi1',hdmi2:'hdmi2',hdmi3:'hdmi3',hdmi4:'hdmi4'}
const texts={on:'Telewizor jest włączony.',off:'Telewizor jest wyłączony.',sent:'Wysłano. Spójrz na telewizor.',sound:'Telewizor zmienił głośność.',mute:'Dźwięk wyłączony.',unmute:'Dźwięk włączony.',asleep:'Telewizor jest wyłączony. Najpierw go włącz.',fail:'Telewizor nie odpowiada. Sprawdź Wi-Fi, dostęp do sieci lokalnej, adres IP, sterowanie IP i PSK. Za pierwszym razem włącz telewizor pilotem.'}
function local(ip){
 const a=ip.split('.').map(Number)
 return a.length===4 && a.every(n=>Number.isInteger(n)&&n>=0&&n<=255)&&a.join('.')===ip&&(a[0]===10||a[0]===192&&a[1]===168||a[0]===172&&a[1]>=16&&a[1]<=31)
}
async function dialog(title,message,ok){
 const a=new Alert();a.title=title;a.message=message;a.addAction(ok||'OK')
 if(ok)a.addCancelAction('Anuluj')
 return await a.presentAlert()===0
}
const pause=ms=>new Promise(resolve=>Timer.schedule(ms,false,resolve))
// Szuka telewizora Sony w typowych sieciach domowych. Nie wysyła klucza ani poleceń, tylko pyta o model.
const nets=['192.168.0','192.168.1','192.168.18','192.168.100','192.168.8','192.168.2','192.168.31','192.168.50','192.168.88','192.168.178','10.0.0']
async function probe(ip){
 try{
  const r=new Request('http://'+ip+'/sony/system')
  r.method='POST';r.timeoutInterval=2;r.onRedirect=()=>null;r.headers={'Content-Type':'application/json'}
  r.body=JSON.stringify({method:'getInterfaceInformation',id:1,version:'1.0',params:[]})
  const d=(await r.loadJSON()).result[0]
  return d.productCategory==='tv'?{ip,model:String(d.modelName).slice(0,40)}:null
 }catch{return null}
}
async function findTv(){
 for(const net of nets){
  const found=[]
  for(let i=1;i<255;i+=64)found.push(...(await Promise.all(Array.from({length:Math.min(64,255-i)},(_,j)=>probe(net+'.'+(i+j))))).filter(Boolean))
  if(found.length)return found
 }
 return []
}
function sony(prefs){
 const request=(path,headers,body)=>{
  const r=new Request('http://'+prefs.ip+'/sony/'+path)
  r.method='POST';r.timeoutInterval=6;r.onRedirect=()=>null
  r.headers={'X-Auth-PSK':prefs.psk,...headers};r.body=body
  return r
 }
 const call=async(path,method,params=[])=>{
  const r=request(path,{'Content-Type':'application/json'},JSON.stringify({method,id:1,version:'1.0',params}))
  const d=await r.loadJSON()
  if(r.response.statusCode!==200||!Array.isArray(d.result)||d.error)throw Error()
  return d.result
 }
 const key=async code=>{
  if(!/^[a-zA-Z0-9+/=]{4,80}$/.test(code))throw Error()
  const r=request('IRCC',{'Content-Type':'text/xml; charset=UTF-8',SOAPACTION:'"urn:schemas-sony-com:service:IRCC:1#X_SendIRCC"'},'<s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/"><s:Body><u:X_SendIRCC xmlns:u="urn:schemas-sony-com:service:IRCC:1"><IRCCCode>'+code+'</IRCCCode></u:X_SendIRCC></s:Body></s:Envelope>')
  const xml=await r.loadString()
  if(r.response.statusCode!==200||/Fault/.test(xml))throw Error()
 }
 const power=async()=>{
  const s=(await call('system','getPowerStatus'))[0].status
  if(!['active','standby'].includes(s))throw Error()
  return s==='active'
 }
 // Zmienia zasilanie i sprawdza, czy telewizor naprawdę to zrobił.
 const setPower=async on=>{
  if(await power()===on)return true
  await call('system','setPowerStatus',[{status:on}])
  for(let i=0;i<8;i++){
   await pause(1000)
   // Podczas włączania i wyłączania telewizor może przez chwilę nie odpowiadać.
   try{if(await power()===on)return true}catch{}
  }
  return false
 }
 return {call,key,power,setPower}
}
async function execute(prefs,cmd,step){
 const tv=sony(prefs)
 if(cmd==='status')return await tv.power()?'on':'off'
 if(cmd==='on'||cmd==='off')return await tv.setPower(cmd==='on')?cmd:'sent'
 if(cmd.startsWith('ch')){
  const wasOn=await tv.power()
  if(!await tv.setPower(true))return 'fail'
  if(!wasOn)await pause(3000)
  const number=cmd.slice(2),keys=(await tv.call('system','getRemoteControllerInfo'))[1]
  const find=list=>keys.find(k=>list.includes(k.name.toLowerCase()))
  const digits=Array.from(number,n=>find(['num'+n,'number'+n,n]))
  if(digits.some(k=>!k||!k.value))throw Error()
  const source=find(['tv'])||find(['digital'])
  if(source){await tv.key(source.value);await pause(1300)}
  for(const k of digits){await tv.key(k.value);await pause(300)}
  await pause(3000)
  // Nie każdy model podaje numer programu. Bez potwierdzenia mówimy tylko, że wysłano.
  try{const now=(await tv.call('avContent','getPlayingContentInfo'))[0];if(/^tv:/.test(now.source||now.uri)&&Number(now.dispNum)===Number(number))return cmd}catch{}
  return 'sent'
 }
 if(Object.prototype.hasOwnProperty.call(buttons,cmd)){
  // Aplikacje i wejścia mają sens także przy wyłączonym telewizorze, więc najpierw go włączamy.
  if(!await tv.power()){
   if(!/^(?:youtube|netflix|hdmi)/.test(cmd))return 'asleep'
   if(!await tv.setPower(true))return 'fail'
   await pause(4000)
  }
  const k=(await tv.call('system','getRemoteControllerInfo'))[1].find(k=>k.name.toLowerCase()===buttons[cmd])
  if(!k||!k.value)throw Error()
  await tv.key(k.value)
  return 'sent'
 }
 if(!await tv.power())return 'asleep'
 if(cmd==='mute'||cmd==='unmute'){await tv.call('audio','setAudioMute',[{status:cmd==='mute'}]);return cmd}
 const volume=cmd==='up'?'+'+step:cmd==='down'?'-'+step:cmd.slice(3)
 await tv.call('audio','setAudioVolume',[{target:'speaker',volume}])
 return 'sound'
}
const resultText=r=>texts[r]||'Jest kanał '+r.slice(2)+'.'
// Dyktowanie iPhone'a. Gdy się nie uda, zostaje pole do pisania.
async function hear(question){
 let text=''
 try{text=String(await Dictation.start('pl')||'').trim()}catch{}
 if(text)return text
 const a=new Alert();a.title=question||'Napisz polecenie';a.message='Nic nie usłyszałem. Możesz to wpisać.'
 a.addTextField('Włącz telewizor','');a.addAction('Gotowe');a.addCancelAction('Anuluj')
 return await a.presentAlert()===0?a.textFieldValue(0).trim():''
}
// Rozmowa w Scriptable. Mówi osoba przy telefonie, więc polecenia nie wymagają dodatkowej zgody.
async function listen(prefs){
 let question=null
 while(true){
  const text=await hear(question&&question.text)
  if(!text)return
  const p=planner.plan(text,question)
  question=null
  let title,message=''
  if(p.ask){
   const a=new Alert();a.title=p.ask.text;a.message='Usłyszałem: „'+text+'”';a.addAction('Odpowiedz');a.addCancelAction('Anuluj')
   if(await a.presentAlert()!==0)return
   question=p.ask;continue
  }
  if(p.say){title=p.say;message='Usłyszałem: „'+text+'”'}
  else if(p.device==='clock')title='Jest godzina '+new Date().toLocaleTimeString('pl-PL',{hour:'2-digit',minute:'2-digit'})
  // Treść po znaku # zostaje w telefonie, przeglądarka nie wysyła jej na serwer.
  else if(p.device==='printer'){Safari.open(home+'#druk='+encodeURIComponent(JSON.stringify({title:p.title,body:p.body})));return}
  else{
   const cmd=p.action==='ch'||p.action==='vol'?p.action+p.value:p.action
   try{title=resultText(await execute(prefs,cmd,String(p.value||1)))}catch{title=texts.fail}
  }
  const a=new Alert();a.title=title;a.message=message;a.addAction('Mów dalej');a.addCancelAction('Koniec')
  if(await a.presentAlert()!==0)return
 }
}
function known(cmd){return /^ch[1-9][0-9]{0,2}$/.test(cmd)||/^vol([0-9]|[1-4][0-9]|50)$/.test(cmd)||Object.prototype.hasOwnProperty.call(names,cmd)}
// Jeden ekran DomPilota na pełnym ekranie. Strona rozumie polecenia i pokazuje wyniki, skrypt tylko wykonuje
// znane polecenia. Strona nigdy nie dostaje adresu telewizora ani klucza.
async function app(prefs,talk){
 const view=new WebView()
 view.shouldAllowRequest=r=>r.url.startsWith(home)
 let ready=false
 try{await view.loadURL(home);ready=await view.evaluateJavaScript("typeof domBridge==='object'&&domBridge.start()")}catch{}
 // Bez internetu strona się nie wczyta. Wtedy zostają proste okna.
 if(ready!==true)return listen(prefs)
 let open=true,listening=false
 const out=talk?[['tap',null]]:[]
 const handle=async m=>{
  if(m.type==='listen'){
   if(listening)return
   listening=true
   let text=''
   try{text=String(await Dictation.start('pl')||'').trim()}catch{}
   listening=false;out.push(['heard',text])
  }else if(m.type==='cmd'){
   let result='fail'
   const step=/^([1-9]|10)$/.test(String(m.n))?String(m.n):'1'
   if(known(String(m.cmd)))try{result=await execute(prefs,String(m.cmd),step)}catch{}
   out.push(['result',result])
  }else if(m.type==='print'){
   try{await Safari.openInApp(home+'#druk='+encodeURIComponent(JSON.stringify({title:String(m.title),body:m.body.map(String)})),true);out.push(['result','paper'])}catch{out.push(['result','noprint'])}
  }
 }
 const loop=async()=>{
  let misses=0
  while(open&&misses<20)try{
   // Zapytania idą po kolei, strona odpowiada najpóźniej po ćwierć sekundy.
   while(out.length){const [name,value]=out.shift();await view.evaluateJavaScript('domBridge.'+name+'('+JSON.stringify(value)+');true')}
   const raw=await view.evaluateJavaScript('domBridge.next(completion)',true)
   misses=0
   if(raw&&open)handle(JSON.parse(raw))
  }catch{misses++;await pause(300)}
 }
 loop()
 await view.present(true)
 open=false
}
// Ikona ze Skrótów: telefon słucha sam, a skrypt działa w tle. Nie otwiera żadnych okien, tylko oddaje zdanie do
// przeczytania. Pytanie pamięta przez dwie minuty, więc odpowiedź to kolejne dotknięcie tej samej ikony.
const asked=slot+'.pytanie'
async function quiet(prefs,text){
 let question=null
 if(Keychain.contains(asked)){
  try{const q=JSON.parse(Keychain.get(asked));if(Date.now()-q.at<120000)question=q.ask}catch{}
  Keychain.remove(asked)
 }
 text=text.trim()
 if(!text)return 'Nic nie usłyszałem. Dotknij ikony i powiedz jeszcze raz.'
 const p=planner.plan(text,question)
 if(p.ask){
  if(p.ask.id==='print')return 'Do drukowania otwórz stronę DomPilota.'
  Keychain.set(asked,JSON.stringify({at:Date.now(),ask:p.ask}))
  return p.ask.text+(p.ask.then?' Dotknij ikony i powiedz: tak.':' Dotknij ikony i odpowiedz.')
 }
 if(p.say)return p.say
 if(p.device==='clock')return 'Jest godzina '+new Date().toLocaleTimeString('pl-PL',{hour:'2-digit',minute:'2-digit'})+'.'
 if(p.device==='printer')return 'Do drukowania otwórz stronę DomPilota.'
 if(!prefs||!local(prefs.ip)||!prefs.psk)return 'Telewizor nie jest jeszcze połączony.'
 try{return resultText(await execute(prefs,p.action==='ch'||p.action==='vol'?p.action+p.value:p.action,String(p.value||1)))}
 catch{return 'Telewizor nie odpowiada. Sprawdź Wi-Fi.'}
}
async function main(){
 if(typeof args.shortcutParameter==='string'){
  const prefs=Keychain.contains(slot)?JSON.parse(Keychain.get(slot)):null
  return Script.setShortcutOutput(await quiet(prefs,args.shortcutParameter))
 }
 const q=args.queryParameters||{}
 let cmd=q.cmd||(Keychain.contains(slot)?'app':'setup')
 const link=/^[0-9a-f]{32}$/.test(q.k||'')?q.k:''
 const step=/^([1-9]|10)$/.test(q.n||'')?q.n:'1'
 let prefs=Keychain.contains(slot)?JSON.parse(Keychain.get(slot)):null
 if(cmd==='setup'||!prefs){
  const menu=new Alert();menu.title='Połącz Sony';menu.message='Włącz telewizor. iPhone musi być w tym samym domowym Wi-Fi. Szukanie może potrwać do dwóch minut.'
  menu.addAction('Znajdź telewizor');menu.addAction('Wpisz adres ręcznie')
  if(prefs)menu.addDestructiveAction('Usuń połączenie')
  menu.addCancelAction('Anuluj')
  const choice=await menu.presentAlert()
  if(choice===2){Keychain.remove(slot);return}
  if(choice!==0&&choice!==1)return
  let ip=prefs?prefs.ip:'',model=''
  if(choice===0){
   const found=await findTv()
   if(!found.length)return dialog('Nie znaleziono telewizora','Włącz telewizor. W Ustawieniach iPhone’a zezwól Scriptable na dostęp do sieci lokalnej i spróbuj ponownie. Możesz też wpisać adres ręcznie.')
   let pick=0
   if(found.length>1){
    const l=new Alert();l.title='Który telewizor?'
    for(const t of found)l.addAction(t.model+' • '+t.ip)
    l.addCancelAction('Anuluj');pick=await l.presentAlert()
    if(pick<0)return
   }
   ip=found[pick].ip;model=found[pick].model
  }
  const a=new Alert();a.title=model?'Znaleziono '+model:'Adres i klucz';a.message='Wpisz klucz PSK ustawiony w telewizorze. Nie wpisuj hasła Wi-Fi. TV używa HTTP, więc korzystaj tylko z zaufanej sieci.'+(cmd==='setup'&&link?' Pilot, z którego tu przyszedłeś, będzie potem działał bez dodatkowych pytań.':'')
  a.addTextField('Adres IP telewizora',ip);a.addSecureTextField('Klucz PSK telewizora','');a.addAction('Sprawdź i zapisz');a.addCancelAction('Anuluj')
  if(await a.presentAlert()!==0)return
  const next={ip:a.textFieldValue(0).trim(),psk:a.textFieldValue(1)}
  if(!local(next.ip)||!next.psk||/[\r\n]/.test(next.psk))return dialog('Sprawdź dane','Podaj prywatny adres IPv4 i klucz PSK.')
  // Zaufanie dostaje tylko pilot z ekranu konfiguracji i dopiero po poprawnym połączeniu z TV.
  if(cmd==='setup'&&link)next.link=link
  let state
  try{state=await execute(next,'status')}catch{return dialog('Brak połączenia',texts.fail)}
  // Stan zasilania Sony podaje bez klucza, więc klucz sprawdza osobne zapytanie.
  try{await sony(next).call('system','getSystemInformation')}catch{return dialog('Klucz nie pasuje','Telewizor odpowiada, ale nie przyjął klucza. Sprawdź w nim Sterowanie IP, uwierzytelnianie z kluczem PSK i sam klucz.')}
  Keychain.set(slot,JSON.stringify(next))
  await dialog('Połączono z Sony',texts[state==='on'?'on':'off']+' Pilot jest gotowy.')
  return app(next)
 }
 if(!local(prefs.ip)||!prefs.psk)return dialog('Sprawdź dane','Uruchom ponownie konfigurację.')
 if(cmd==='app'||cmd==='listen')return app(prefs,cmd==='listen')
 if(!known(cmd))return
 const channel=cmd.startsWith('ch'),level=cmd.startsWith('vol')
 const title=channel?'Kanał '+cmd.slice(2):level?'Głośność '+cmd.slice(3):names[cmd]
 // Link z obcej strony nie zna klucza, więc zawsze wymaga potwierdzenia.
 const trusted=!!link&&link===prefs.link
 if(!trusted&&!await dialog(title,'Wykonać na telewizorze Sony?','Wykonaj'))return
 let result
 try{result=await execute(prefs,cmd,step)}catch{result='fail'}
 if(trusted)Safari.open(home+'?r='+result)
 else await dialog(title,resultText(result))
}
await main()
Script.complete()
