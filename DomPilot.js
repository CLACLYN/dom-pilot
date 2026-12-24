// Do uruchomienia tylko w Scriptable na iPhonie. Nazwa skryptu: DomPilot
const slot='DomPilot.sony.v1'
const commands={
 status:['Stan telewizora','system','getPowerStatus',[]],
 on:['Włącz telewizor','system','setPowerStatus',[{status:true}]],
 off:['Wyłącz telewizor','system','setPowerStatus',[{status:false}]],
 mute:['Wycisz','audio','setAudioMute',[{status:true}]],
 unmute:['Włącz dźwięk','audio','setAudioMute',[{status:false}]],
 up:['Głośniej','audio','setAudioVolume',[{target:'speaker',volume:'+1'}]],
 down:['Ciszej','audio','setAudioVolume',[{target:'speaker',volume:'-1'}]]
}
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
async function channel(prefs,number){
 const send=async(path,method,params=[],code=null)=>{
  const r=new Request('http://'+prefs.ip+'/sony/'+path)
  r.method='POST';r.timeoutInterval=6;r.onRedirect=()=>null
  r.headers={'X-Auth-PSK':prefs.psk,'Content-Type':code?'text/xml; charset=UTF-8':'application/json'}
  if(code){
   if(!/^[a-zA-Z0-9+/=]{4,80}$/.test(code))throw Error()
   r.headers={...r.headers,SOAPACTION:'"urn:schemas-sony-com:service:IRCC:1#X_SendIRCC"'}
   r.body='<s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/"><s:Body><u:X_SendIRCC xmlns:u="urn:schemas-sony-com:service:IRCC:1"><IRCCCode>'+code+'</IRCCCode></u:X_SendIRCC></s:Body></s:Envelope>'
   const xml=await r.loadString()
   if(r.response.statusCode!==200||/Fault/.test(xml))throw Error()
   return
  }
  r.body=JSON.stringify({method,id:1,version:'1.0',params})
  const d=await r.loadJSON()
  if(r.response.statusCode!==200||!Array.isArray(d.result)||d.error)throw Error()
  return d.result
 }
 const power=await send('system','getPowerStatus')
 if(power[0].status!=='active'){
  await send('system','setPowerStatus',[{status:true}])
  await pause(4500)
 }
 const keys=(await send('system','getRemoteControllerInfo'))[1]
 const find=names=>keys.find(k=>names.includes(k.name.toLowerCase()))
 const digits=Array.from(number,n=>find(['num'+n,'number'+n,n]))
 if(digits.some(k=>!k||!k.value))throw Error()
 const tv=find(['tv'])||find(['digital'])
 if(tv){await send('IRCC',null,[],tv.value);await pause(1300)}
 for(const k of digits){await send('IRCC',null,[],k.value);await pause(300)}
}
async function main(){
 let cmd=args.queryParameters.cmd||'setup'
 let prefs=Keychain.contains(slot)?JSON.parse(Keychain.get(slot)):null
 let fresh=false
 if(cmd==='setup'||!prefs){
 const a=new Alert();a.title='Połącz Sony';a.message='Użyj tylko zaufanego domowego Wi-Fi. TV używa HTTP. Ustaw osobny klucz PSK w telewizorze. Nie wpisuj hasła Wi-Fi.'
 a.addTextField('Adres IP telewizora',prefs?prefs.ip:'');a.addSecureTextField('Klucz PSK telewizora','');a.addAction('Sprawdź i zapisz')
 if(prefs)a.addDestructiveAction('Usuń połączenie')
 a.addCancelAction('Anuluj')
 const choice=await a.presentAlert()
 if(choice===1){Keychain.remove(slot);return}
 if(choice!==0)return
 prefs={ip:a.textFieldValue(0).trim(),psk:a.textFieldValue(1)}
 cmd='status';fresh=true
 }
 if(!local(prefs.ip)||!prefs.psk||/[\r\n]/.test(prefs.psk))return dialog('Sprawdź dane','Podaj prywatny adres IPv4 i klucz PSK.')
 if(/^ch[1-9][0-9]{0,2}$/.test(cmd)){
  const n=cmd.slice(2)
  if(!await dialog('Kanał '+n,'Włączyć telewizor i wybrać ten kanał?','Tak'))return
  try{await channel(prefs,n);await dialog('Wysłano numer '+n,'Sprawdź obraz na telewizorze.')}
  catch{await dialog('Nie udało się wybrać kanału','Telewizor mógł się już włączyć. Sprawdź sygnał TV i połączenie.')}
  return
 }
 if(!Object.prototype.hasOwnProperty.call(commands,cmd))return
 const [title,path,method,params]=commands[cmd]
 if(!fresh&&!await dialog(title,'Sony • '+prefs.ip+'\nCzy jesteś w domowej sieci Wi-Fi?','Wykonaj'))return
 try{
 const r=new Request('http://'+prefs.ip+'/sony/'+path)
 r.method='POST';r.headers={'Content-Type':'application/json','X-Auth-PSK':prefs.psk}
 r.onRedirect=()=>null
 r.timeoutInterval=6;r.body=JSON.stringify({id:1,version:'1.0',method,params})
 const data=await r.loadJSON()
 if(r.response.statusCode!==200||data.error||!Array.isArray(data.result))throw Error()
 if(cmd==='status'){
 const state=data.result[0].status
 if(!['active','standby'].includes(state))throw Error()
 if(fresh)Keychain.set(slot,JSON.stringify(prefs))
 await dialog(fresh?'Połączono z Sony':'Sony',state==='active'?'Telewizor jest włączony.':'Tryb czuwania.')
 }else await dialog(title,'Telewizor przyjął polecenie.')
 }catch(e){await dialog('Brak potwierdzenia','Sprawdź Wi-Fi, dostęp do sieci lokalnej, adres IP, sterowanie IP i PSK. Przy pierwszym połączeniu włącz telewizor pilotem.')}
}
await main()
Script.complete()
