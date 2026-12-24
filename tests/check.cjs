const parse=require('../commands'),assert=require('node:assert/strict'),fs=require('node:fs')
const cases={'Włącz telewizor!':'on','Wyłącz TV':'off','Odpal telewizor':'on','Turn on the TV.':'on','Switch my TV off':'off','Ciszej':'down','Volume up':'up','mute tv':'mute','Włącz dźwięk':'unmute','która godzina?':'time','Drukuj notatkę':'print','Zgaś światło':'light','Nie włączaj telewizora':null,'turn on the TV and turn off the TV':null,'do not turn on the tv':null}
for(const [input,cmd] of Object.entries(cases))assert.equal(parse(input),cmd,input)
console.log(Object.keys(cases).length,'phrase tests passed')
const run=new (Object.getPrototypeOf(async()=>{}).constructor)('args','Keychain','Alert','Request','Script',fs.readFileSync('DomPilot.js','utf8'))
async function test(cmd,method,approval=0,ip='192.168.1.20'){
 let requests=[]
 class Alert{addAction(){}addCancelAction(){}async presentAlert(){return approval}}
 class Request{constructor(url){this.url=url}async loadJSON(){requests.push(JSON.parse(this.body).method);this.response={statusCode:200};return {result:[{status:'active'}]}}}
 await run({queryParameters:{cmd}},{contains:()=>true,get:()=>JSON.stringify({ip,psk:'test'})},Alert,Request,{complete(){}})
 assert.deepEqual(requests,method?[method]:[])
}
;(async()=>{
for(const [cmd,method] of Object.entries({on:'setPowerStatus',off:'setPowerStatus',mute:'setAudioMute',unmute:'setAudioMute',status:'getPowerStatus',up:'setAudioVolume',down:'setAudioVolume',unknown:null}))await test(cmd,method)
await test('on',null,-1);await test('off',null,0,'example.com')
console.log('10 bridge tests passed')
})()
