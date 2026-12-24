const actions={on:'Włącz telewizor',off:'Wyłącz telewizor',up:'Głośniej',down:'Ciszej',mute:'Wycisz',unmute:'Włącz dźwięk',status:'Sprawdź telewizor',print:'Drukuj notatkę',time:'Która godzina?',light:'Oświetlenie'}
function interpret(text){
 const s=text.toLowerCase().replaceAll('ł','l').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim().replace(/^(please |prosze |hey jarvis |jarvis )/,'').replace(/ (please|prosze)$/,'')
 const tv='(?:tv|telewizor|television|telewizje|sony|telewizorek|ti vi|t v)'
 for(const [key,pl] of [['on','wlacz|odpal|uruchom'],['off','wylacz|zgas']]){
 if(new RegExp('^(?:(?:'+pl+') '+tv+'|(?:turn|switch) '+key+' (?:the |my )?'+tv+'|(?:turn |switch )?(?:the |my )?'+tv+' '+key+')$').test(s))return key
 }
 const phrases={up:['glosniej','podglos','volume up','louder'],down:['ciszej','scisz','volume down','quieter'],mute:['mute','wycisz'],unmute:['unmute','wlacz dzwiek'],status:['sprawdz telewizor','tv status','czy telewizor jest wlaczony'],print:['drukuj','drukuj notatke','print','print note'],time:['ktora godzina','ktora jest godzina','what time is it'],light:['wlacz swiatlo','zgas swiatlo','wylacz swiatlo','turn on the light','turn off the light']}
 for(const [k,v] of Object.entries(phrases))if(v.includes(s)||(['mute','unmute','up','down'].includes(k)&&v.includes(s.replace(/ (?:the )?(?:tv|telewizor)$/,''))))return k
 return null
}
if(typeof module!=='undefined')module.exports=interpret
