// Zamienia podyktowane zdanie na listę zapytań do telewizora Sony. Wysyła je skrót iOS, bez Scriptable.
// Strona nie zna adresu ani klucza telewizora. Tekst dostaje po znaku #, więc nie trafia on na serwer.
;(()=>{
const node=typeof module!=='undefined'
const plan=node?require('./commands').plan:window.domPlan
const KEYS={tv:'AAAAAQAAAAEAAAAkAw==',next:'AAAAAQAAAAEAAAAQAw==',prev:'AAAAAQAAAAEAAAARAw==',home:'AAAAAQAAAAEAAABgAw==',pause:'AAAAAgAAAJcAAAAZAw==',play:'AAAAAgAAAJcAAAAaAw==',back:'AAAAAgAAAJcAAAAjAw==',hdmi1:'AAAAAgAAABoAAABaAw==',hdmi2:'AAAAAgAAABoAAABbAw==',hdmi3:'AAAAAgAAABoAAABcAw==',hdmi4:'AAAAAgAAABoAAABdAw==',netflix:'AAAAAgAAABoAAAB8Aw==',youtube:'AAAAAgAAAMQAAABHAw=='}
'1234567890'.split('').forEach((d,i)=>{KEYS[d]='AAAAAQAAAAEAAAA'+'ABCDEFGHIJ'[i]+'Aw=='})
const SAY={on:'Włączam telewizor.',off:'Wyłączam telewizor.',mute:'Wyłączam dźwięk.',unmute:'Włączam dźwięk.',up:'Robię głośniej.',down:'Robię ciszej.',next:'Następny kanał.',prev:'Poprzedni kanał.',pause:'Zatrzymuję.',play:'Odtwarzam.',home:'Ekran główny.',back:'Wracam.',youtube:'Włączam YouTube.',netflix:'Włączam Netflix.',hdmi1:'Włączam HDMI 1.',hdmi2:'Włączam HDMI 2.',hdmi3:'Włączam HDMI 3.',hdmi4:'Włączam HDMI 4.'}
const ask=(path,method,params,wait=0)=>({path,type:'application/json',body:JSON.stringify({method,id:1,version:'1.0',params:[params]}),wait})
const press=(name,wait=0)=>({path:'IRCC',type:'text/xml; charset=UTF-8',body:'<s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/"><s:Body><u:X_SendIRCC xmlns:u="urn:schemas-sony-com:service:IRCC:1"><IRCCCode>'+KEYS[name]+'</IRCCCode></u:X_SendIRCC></s:Body></s:Envelope>',wait})

// text: co usłyszał telefon. power: odpowiedź telewizora na getPowerStatus. before: pytanie z poprzedniej tury.
function route(text,power,before){
 let question=null
 try{question=before?JSON.parse(before):null}catch{}
 const say=(text,steps=[],q=null)=>({say:text,steps,...(q?{q:JSON.stringify(q)}:{})})
 const p=plan(text,question)
 if(p.ask)return p.ask.id==='print'?say('Do drukowania otwórz stronę DomPilota.'):say(p.ask.text,[],p.ask)
 if(p.say)return say(p.say)
 if(p.device==='clock')return say('Jest godzina '+new Date().toLocaleTimeString('pl-PL',{hour:'2-digit',minute:'2-digit'})+'.')
 if(p.device==='printer')return say('Do drukowania otwórz stronę DomPilota.')
 const awake=/"active"/.test(power),asleep=/"standby"/.test(power),a=p.action
 if(!awake&&!asleep)return say('Telewizor nie odpowiada. Sprawdź Wi-Fi.')
 const wake=awake?[]:[ask('system','setPowerStatus',{status:true},8)]
 if(a==='status')return say(awake?'Telewizor jest włączony.':'Telewizor jest wyłączony.')
 if(a==='on')return awake?say('Telewizor jest już włączony.'):say(SAY.on,[ask('system','setPowerStatus',{status:true})])
 if(a==='off')return asleep?say('Telewizor jest już wyłączony.'):say(SAY.off,[ask('system','setPowerStatus',{status:false})])
 if(a==='ch')return say('Włączam kanał '+p.value+'.',[...wake,press('tv',2),...String(p.value).split('').map(d=>press(d,.3))])
 if(/^(?:youtube|netflix|hdmi\d)$/.test(a))return say(SAY[a],[...wake,press(a)])
 if(!awake)return say('Telewizor jest wyłączony. Najpierw go włącz.')
 if(a==='mute'||a==='unmute')return say(SAY[a],[ask('audio','setAudioMute',{status:a==='mute'})])
 if(a==='vol'||a==='up'||a==='down')return say(a==='vol'?'Głośność '+p.value+'.':SAY[a],[ask('audio','setAudioVolume',{target:'speaker',volume:(a==='up'?'+':a==='down'?'-':'')+(p.value||1)})])
 return KEYS[a]?say(SAY[a],[press(a)]):say('Tego jeszcze nie umiem.')
}
if(node)module.exports={route,KEYS}
else{
 let out
 try{const q=new URLSearchParams(location.hash.slice(1));out=route(q.get('t')||'',q.get('p')||'',q.get('q')||'')}
 catch{out={say:'Coś poszło nie tak. Spróbuj jeszcze raz.',steps:[]}}
 document.body.textContent=encodeURIComponent(JSON.stringify(out))
}
})()
