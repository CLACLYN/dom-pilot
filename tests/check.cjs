const parse=require('../commands'),assert=require('node:assert/strict'),fs=require('node:fs')
const cases={'Włącz telewizor!':'on','Wyłącz TV':'off','Odpal telewizor':'on','Turn on the TV.':'on','Switch my TV off':'off','Ciszej':'down','Volume up':'up','mute tv':'mute','Włącz dźwięk':'unmute','która godzina?':'time','Odpal mi proszę telewizor i kanał piątka':'ch5','Włącz telewizor i ustaw kanał piąty':'ch5','Kanał 5':'ch5','Daj mi proszę piątkę':'ch5','Przełącz na kanał 12':'ch12','Nie włączaj piątki':null,'kanał 1000':null,'kanał 0':null,'kanał 5 i 6':null,'Nie włączaj telewizora':null,'turn on the TV and turn off the TV':null,'do not turn on the tv':null}
for(const [input,cmd] of Object.entries(cases))assert.equal(parse(input),cmd,input)
console.log(Object.keys(cases).length,'phrase tests passed')
const run=new (Object.getPrototypeOf(async()=>{}).constructor)('args','Keychain','Alert','Request','Script','Timer',fs.readFileSync('DomPilot.js','utf8'))
async function test(cmd,method,approval=0,ip='192.168.1.20'){
 let requests=[]
 class Alert{addAction(){}addCancelAction(){}async presentAlert(){return approval}}
 class Request{constructor(url){this.url=url}async loadString(){this.response={statusCode:200};requests.push(this.body.includes('NUM5')?'5':'TV');return 'ok'}async loadJSON(){requests.push(JSON.parse(this.body).method);this.response={statusCode:200};return {result:[{status:'standby'},[{name:'Tv',value:'TVTV'},{name:'Num5',value:'NUM5'}]]}}}
 await run({queryParameters:{cmd}},{contains:()=>true,get:()=>JSON.stringify({ip,psk:'test'})},Alert,Request,{complete(){}},{schedule:(ms,repeat,cb)=>cb()})
 assert.deepEqual(requests,Array.isArray(method)?method:method?[method]:[])
}
;(async()=>{
for(const [cmd,method] of Object.entries({on:'setPowerStatus',off:'setPowerStatus',mute:'setAudioMute',unmute:'setAudioMute',status:'getPowerStatus',up:'setAudioVolume',down:'setAudioVolume',unknown:null}))await test(cmd,method)
await test('on',null,-1);await test('off',null,0,'example.com')
await test('ch5',['getPowerStatus','setPowerStatus','getRemoteControllerInfo','TV','5']);await test('ch5',null,-1);console.log('12 bridge tests passed')
})()
