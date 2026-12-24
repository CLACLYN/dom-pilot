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
