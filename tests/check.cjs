const {interpret:parse}=require('../commands'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const cases={'Włącz telewizor!':'on','Wyłącz TV':'off','Odpal telewizor':'on','Turn on the TV.':'on','Switch my TV off':'off','Ciszej':'down','Volume up':'up','mute tv':'mute','Włącz dźwięk':'unmute','która godzina?':'time','Odpal mi proszę telewizor i kanał piątka':'ch5','Włącz telewizor i ustaw kanał piąty':'ch5','Kanał 5':'ch5','Daj mi proszę piątkę':'ch5','Przełącz na kanał 12':'ch12','Nie włączaj piątki':null,'kanał 1000':null,'kanał 0':null,'kanał 5 i 6':null,'Nie włączaj telewizora':null,'turn on the TV and turn off the TV':null,'do not turn on the tv':null}
for(const [input,cmd] of Object.entries(cases))assert.equal(parse(input),cmd,input)
console.log(Object.keys(cases).length,'phrase tests passed')
require('./plan.cjs');require('./skrot.cjs')
// Symulowany telewizor. Nie używa sieci.
const code=fs.readFileSync(path.join(__dirname,'../DomPilot.js'),'utf8')
const run=new (Object.getPrototypeOf(async()=>{}).constructor)('args','Keychain','Alert','Request','Script','Timer','Safari','Dictation','WebView','module','require','atob',code)
const KEY='a'.repeat(32)
async function sim(query,o={}){
 const log=[],alerts=[],opened=[],memo=o.memo||{},isQ=k=>k.endsWith('.pytanie');let output=null;let probes=0, on=!!o.on,typed='',store=o.empty?null:JSON.stringify({ip:o.ip||'192.168.1.20',psk:'test',...(o.noLink?{}:{link:KEY})})
 class Alert{addAction(x){this.first||=x}addCancelAction(){}addDestructiveAction(){}addTextField(){}addSecureTextField(){}textFieldValue(i){return i?'psk':'192.168.1.20'}async presentAlert(){alerts.push(this.title);if(alerts.length>20){console.error('Pętla okien',query,alerts.slice(0,6));process.exit(1)};if(o.talk)return ['Odpowiedz','Mów dalej'].includes(this.first)&&o.say.length||this.first==='Odpowiedz'?0:-1;return this.title==='Połącz Sony'&&o.menu!==undefined?o.menu:o.answer||0}}
 class Request{
  constructor(url){this.url=url}
  hit(){
   if(this.body.includes('getInterfaceInformation')){assert.ok(!this.headers['X-Auth-PSK']);probes++;const t=(o.tvs||['192.168.1.20']).includes(new URL(this.url).hostname);if(!t||o.offline)throw Error('brak');this.response={statusCode:200};return}
   if(o.offline)throw Error('offline');this.response={statusCode:200};assert.ok(this.url.startsWith('http://192.168.1.20/sony/'));assert.ok(this.headers['X-Auth-PSK'])}
  async loadString(){this.hit();const k=this.body.match(/<IRCCCode>(\w+)</)[1];log.push(k);if(k.startsWith('NUM'))typed+=k[3];return 'ok'}
  async loadJSON(){
   this.hit();const {method:m,params}=JSON.parse(this.body);const p=params[0]||{}
   if(m==='getInterfaceInformation')return {result:[{productCategory:'tv',modelName:'TEST'}]}
   if(m==='getSystemInformation')return o.badKey?{error:[403,'Forbidden']}:{result:[{}]}
   if(m==='getPowerStatus')return {result:[{status:on?'active':'standby'}]}
   log.push(m+(p.volume?p.volume:''))
   if(m==='setPowerStatus'){if(!o.stuck)on=p.status;return {result:[]}}
   if(m==='getRemoteControllerInfo')return {result:[{},[{name:'Tv',value:'TVTV'},{name:'YouTube',value:'YTYT'},{name:'Hdmi2',value:'HDHD'},{name:'ChannelUp',value:'CHUP'},...Array.from({length:10},(_,i)=>({name:'Num'+i,value:'NUM'+i}))]]}
   if(m==='getPlayingContentInfo')return o.hdmi?{error:[7,'Illegal State']}:{result:[{source:'tv:dvbt',dispNum:typed.padStart(3,'0')}]}
   return {result:[]}
  }
 }
 const sent=[],page=o.page||(o.empty?[]:null),msgs=[...(page||[])]
 // Udawana strona: oddaje przygotowane wiadomości i zapisuje odpowiedzi skryptu.
 class FakeView{
  async loadURL(u){assert.equal(u,'https://claclyn.github.io/dom-pilot/');if(!page)throw Error('offline');assert.equal(this.shouldAllowRequest({url:'https://zla.example/'}),false)}
  async evaluateJavaScript(js,cb){
   await new Promise(setImmediate);assert.ok(!js.includes('192.168')&&!js.includes('psk'))
   if(js.includes('domBridge.start'))return true
   if(cb){const m=msgs.shift();this.idle=m?0:(this.idle||0)+1;if(this.idle>30)this.close();return m?JSON.stringify(m):''}
   const [,name,value]=js.match(/^domBridge\.(\w+)\((.*)\);true$/s);sent.push([name,JSON.parse(value)])
  }
  present(full){assert.equal(full,true);return new Promise(r=>{this.close=r})}
 }
 await run({queryParameters:query,shortcutParameter:o.spoken},{contains:k=>isQ(k)?k in memo:!!store,get:k=>isQ(k)?memo[k]:store,set:(k,v)=>{if(isQ(k))memo[k]=v;else store=v},remove:k=>{if(isQ(k))delete memo[k];else store=null}},Alert,Request,{complete(){},setShortcutOutput(v){output=v}},{schedule:(ms,r,cb)=>cb()},{open:u=>opened.push(u),openInApp:async u=>{opened.push(u)}},{start:async l=>{assert.equal(l,'pl');const t=(o.say||[]).shift();if(t===undefined)throw Error('anulowano');return t}},FakeView,{exports:{}},undefined,undefined)
 return {output,memo,log,alerts,on,probes,opened,sent,result:opened.length?new URL(opened[0]).searchParams.get('r'):null,store:store&&JSON.parse(store)}
}
;(async()=>{
let n=0
const t=async(query,o,want)=>{const r=await sim(query,o);for(const [k,v] of Object.entries(want))assert.deepEqual(r[k],v,JSON.stringify([query,o,k]));n++}
const k=KEY
await t({cmd:'on',k},{},{on:true,result:'on',alerts:[]})
await t({cmd:'on',k},{on:true},{log:[],result:'on'})
await t({cmd:'on',k},{stuck:true},{log:['setPowerStatus'],result:'sent'})
await t({cmd:'off',k},{on:true},{on:false,result:'off'})
await t({cmd:'status',k},{},{log:[],result:'off'})
await t({cmd:'up',n:'3',k},{on:true},{log:['setAudioVolume+3'],result:'sound'})
await t({cmd:'down',n:'99',k},{on:true},{log:['setAudioVolume-1']})
await t({cmd:'vol20',k},{on:true},{log:['setAudioVolume20']})
await t({cmd:'vol90',k},{on:true},{log:[],alerts:[]})
await t({cmd:'mute',k},{on:true},{log:['setAudioMute'],result:'mute'})
await t({cmd:'up',k},{},{log:[],result:'asleep'})
await t({cmd:'ch5',k},{},{log:['setPowerStatus','getRemoteControllerInfo','TVTV','NUM5','getPlayingContentInfo'],result:'ch5'})
await t({cmd:'ch12',k},{on:true,hdmi:true},{log:['getRemoteControllerInfo','TVTV','NUM1','NUM2','getPlayingContentInfo'],result:'sent'})
await t({cmd:'on',k},{offline:true},{result:'fail'})
await t({cmd:'format',k},{on:true},{log:[],alerts:[],result:null})
// Bez właściwego klucza potrzebna jest zgoda
await t({cmd:'off'},{on:true,answer:-1},{on:true,log:[],alerts:['Wyłącz telewizor']})
await t({cmd:'off',k:'b'.repeat(32)},{on:true,answer:-1},{on:true,log:[]})
await t({cmd:'off',k},{on:true,noLink:true,answer:-1},{on:true,log:[]})
await t({cmd:'off'},{on:true},{on:false,result:null})
await t({cmd:'on',k},{ip:'example.com'},{log:[],alerts:['Sprawdź dane']})
// Konfiguracja
await t({cmd:'setup',k},{empty:true,on:true},{store:{ip:'192.168.1.20',psk:'psk',link:KEY}})
await t({cmd:'on',k},{empty:true,on:true},{store:{ip:'192.168.1.20',psk:'psk'}})
await t({cmd:'setup',k},{empty:true,offline:true},{store:null})
await t({cmd:'setup',k},{empty:true,answer:-1},{store:null,log:[]})
await t({cmd:'setup',k},{empty:true,on:true,menu:0},{alerts:['Połącz Sony','Znaleziono TEST','Połączono z Sony'],log:[]})
await t({cmd:'setup',k},{empty:true,on:true,menu:1},{probes:0,alerts:['Połącz Sony','Adres i klucz','Połączono z Sony']})
await t({cmd:'setup',k},{empty:true,on:true,tvs:['192.168.1.20','192.168.1.30']},{alerts:['Połącz Sony','Który telewizor?','Znaleziono TEST','Połączono z Sony']})
await t({cmd:'setup',k},{empty:true,on:true,tvs:[]},{store:null,alerts:['Połącz Sony','Nie znaleziono telewizora']})
await t({cmd:'setup',k},{empty:true,on:true,badKey:true},{store:null})
await t({cmd:'setup',k},{on:true,menu:2},{store:null,probes:0})
// Natywne słuchanie w Scriptable: bez atob, require i zgody, bo mówi osoba przy telefonie
const talk=(say,o)=>({talk:true,say,...o})
await t({cmd:'listen'},talk(['Żeby telewizor się włączył']),{on:true,alerts:['Telewizor jest włączony.']})
await t({},talk(['Chciałbym obejrzeć piąty kanał'],{on:true}),{alerts:['Jest kanał 5.']})
await t({cmd:'listen'},talk(['Włącz to','telewizor']),{on:true,alerts:['Co włączyć?','Telewizor jest włączony.']})
await t({cmd:'listen'},talk(['Trochę za głośno','Wyłącz telewizor'],{on:true}),{on:false,log:['setAudioVolume-1','setPowerStatus']})
await t({cmd:'listen'},talk(['Nie wyłączaj telewizora'],{on:true}),{on:true,log:[]})
await t({cmd:'listen'},talk([]),{log:[],alerts:['Napisz polecenie']})
await t({cmd:'listen'},talk(['Włącz telewizor'],{offline:true}),{log:[]})
await t({cmd:'listen'},talk(['Wydrukuj listę zakupów','mleko i chleb']),{log:[],opened:['https://claclyn.github.io/dom-pilot/#druk='+encodeURIComponent(JSON.stringify({title:'Lista zakupów',body:['mleko','chleb']}))]})
await t({cmd:'youtube',k},{},{log:['setPowerStatus','getRemoteControllerInfo','YTYT'],result:'sent'})
await t({cmd:'hdmi2',k},{on:true},{log:['getRemoteControllerInfo','HDHD']})
await t({cmd:'next',k},{},{log:[],result:'asleep'})
await t({cmd:'netflix',k},{on:true},{result:'fail'})
// Jeden ekran: strona wysyła prośby, skrypt odpowiada
await t({},{on:false,page:[{type:'cmd',cmd:'on'}]},{on:true,sent:[['result','on']],opened:[],alerts:[]})
await t({cmd:'app'},{on:true,page:[{type:'cmd',cmd:'up',n:3}]},{log:['setAudioVolume+3'],sent:[['result','sound']]})
await t({cmd:'app'},{on:true,page:[{type:'listen'}],say:['Włącz YouTube']},{sent:[['heard','Włącz YouTube']]})
await t({cmd:'app'},{on:true,page:[{type:'listen'}]},{sent:[['heard','']]})
await t({cmd:'listen'},{on:true,page:[]},{sent:[['tap',null]]})
await t({cmd:'app'},{on:true,page:[{type:'cmd',cmd:'format'},{type:'cmd',cmd:'vol99'}]},{log:[],sent:[['result','fail'],['result','fail']]})
await t({cmd:'app'},{offline:true,page:[{type:'cmd',cmd:'on'}]},{sent:[['result','fail']]})
await t({cmd:'app'},{on:true,page:[{type:'print',title:'',body:['wyłącz telewizor']}]},{log:[],sent:[['result','paper']],opened:['https://claclyn.github.io/dom-pilot/#druk='+encodeURIComponent('{"title":"","body":["wyłącz telewizor"]}')]})
await t({cmd:'setup',k},{empty:true,on:true,page:[{type:'cmd',cmd:'mute'}]},{log:['setAudioMute'],sent:[['result','mute']]})
// Ikona ze Skrótów: żadnych okien i żadnego otwierania aplikacji
const icon=async(spoken,o,want)=>t({},{spoken,...o},{alerts:[],opened:[],sent:[],...want})
await icon('YT',{},{on:true,output:'Wysłano. Spójrz na telewizor.',log:['setPowerStatus','getRemoteControllerInfo','YTYT']})
await icon('Włącz telewizor',{},{on:true,output:'Telewizor jest włączony.'})
await icon('kanał piąty',{on:true},{output:'Jest kanał 5.'})
await icon('nie słyszę',{on:true},{log:['setAudioVolume+1'],output:'Telewizor zmienił głośność.'})
await icon('',{on:true},{log:[],output:'Nic nie usłyszałem. Dotknij ikony i powiedz jeszcze raz.'})
await icon('Kocham cię',{on:true},{log:[]})
await icon('Włącz telewizor',{offline:true},{output:'Telewizor nie odpowiada. Sprawdź Wi-Fi.'})
await icon('Włącz telewizor',{empty:true},{log:[],store:null,output:'Telewizor nie jest jeszcze połączony.'})
await icon('Wydrukuj listę zakupów, mleko',{on:true},{log:[],output:'Do drukowania otwórz stronę DomPilota.'})
const memo={}
await icon('Dobranoc',{on:true,memo},{on:true,log:[],output:'Wyłączyć telewizor? Dotknij ikony i powiedz: tak.'})
await icon('tak',{on:true,memo},{on:false,output:'Telewizor jest wyłączony.',memo:{}})
await icon('tak',{on:true,memo},{on:true,log:[]})
await icon('Dobranoc',{on:true,memo},{});for(const x in memo)memo[x]=memo[x].replace(/"at":\d+/,'"at":1')
await icon('tak',{on:true,memo},{on:true,log:[],memo:{}})
console.log(n,'bridge tests passed')
})().catch(e=>{console.error(e);process.exit(1)})
