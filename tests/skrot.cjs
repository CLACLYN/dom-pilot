// Zapytania, które skrót iOS wysyła do telewizora.
const {route,KEYS}=require('../skrot'),assert=require('node:assert/strict')
const ON='{"result":[{"status":"active"}],"id":1}',OFF='{"result":[{"status":"standby"}],"id":1}'
const short=s=>{if(s.path==='IRCC'){const c=s.body.match(/<IRCCCode>(.+)<\/IRCCCode>/)[1];return Object.keys(KEYS).find(k=>KEYS[k]===c)}const b=JSON.parse(s.body);return s.path+':'+b.method+':'+Object.values(b.params[0]).join(',')}
let n=0
const t=(text,power,steps,say,q)=>{const r=route(text,power,q);assert.deepEqual(r.steps.map(short),steps,text);if(say)assert.equal(r.say,say,text);n++;return r}
t('YT',ON,['youtube'],'Włączam YouTube.');t('ty',OFF,['system:setPowerStatus:true','youtube'])
t('Włącz telewizor',OFF,['system:setPowerStatus:true'],'Włączam telewizor.');t('Włącz telewizor',ON,[],'Telewizor jest już włączony.')
t('Wyłącz telewizor',ON,['system:setPowerStatus:false']);t('Wyłącz telewizor',OFF,[])
t('kanał dwanaście',ON,['tv','1','2']);t('Chciałbym obejrzeć piąty kanał',OFF,['system:setPowerStatus:true','tv','5'])
t('nie słyszę',ON,['audio:setAudioVolume:speaker,+1']);t('ciszej o trzy',ON,['audio:setAudioVolume:speaker,-3']);t('Ustaw głośność na 20',ON,['audio:setAudioVolume:speaker,20'])
t('ciszej',OFF,[],'Telewizor jest wyłączony. Najpierw go włącz.');t('wycisz',ON,['audio:setAudioMute:true']);t('pauza',ON,['pause']);t('HDMI 2',ON,['hdmi2'])
t('YT','',[],'Telewizor nie odpowiada. Sprawdź Wi-Fi.');t('Kocham cię',ON,[]);t('',ON,[]);t('Nie włączaj telewizora',OFF,[]);t('Wydrukuj coś',ON,[])
const d=t('Dobranoc',ON,[],'Wyłączyć telewizor?');t('tak',ON,['system:setPowerStatus:false'],undefined,d.q);t('nie',ON,[],undefined,d.q);t('tak',ON,[]);t('YT',ON,['youtube'],undefined,'{zepsute')
assert.equal(new Set(Object.values(KEYS)).size,23)
// Kody odczytane z telewizora Sony.
for(const [k,v] of Object.entries({tv:'AAAAAQAAAAEAAAAkAw==',next:'AAAAAQAAAAEAAAAQAw==',prev:'AAAAAQAAAAEAAAARAw==',home:'AAAAAQAAAAEAAABgAw==',1:'AAAAAQAAAAEAAAAAAw==',0:'AAAAAQAAAAEAAAAJAw=='}))assert.equal(KEYS[k],v,k)
console.log(n,'shortcut tests passed')
