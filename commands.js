function interpret(text){
 let s=text.toLowerCase().replaceAll('ł','l').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\b(mi|prosze|prosilbym|poprosze|teraz|nam|no|hej|czy|mozesz|dla mnie|bardzo|by|moglbys|please|the|my)\b/g,' ').replace(/\s+/g,' ').trim()
 if(!s||/\b(nie|bez|stop|anuluj|not|don|cancel)\b/.test(s))return null
 const {words,phrases}=typeof module!=='undefined'?require('./content'):{words:window.domWords,phrases:window.domPhrases}
 words.forEach((v,i)=>{if(i)s=s.replace(new RegExp('\\b('+v.split(' ').join('|')+')\\b','g'),String(i))})
 s=s.replace(/\b(telewizor|telewizje|telewizorek|tv|television|sony|ti vi|t v)\b/g,'tv')
 const on='(?:(?:wlacz|odpal|uruchom|zapal)(?: tv)?|(?:turn|switch) on tv|turn tv on)'
 const ch=s.match(new RegExp('^(?:'+on+' )?(?:(?:i|and|na) )?(?:(?:ustaw|daj|przelacz|zmien|wybierz|wlacz|odpal|pokaz) )?(?:na )?(?:(?:kanal|program|channel)(?: numer)? )?([1-9][0-9]{0,2})(?: kanal| program)?$'))
 if(ch)return 'ch'+ch[1]
 if(/^(?:wlacz|odpal|uruchom|zapal) tv$|^(?:turn|switch) (?:on tv|tv on)$|^tv on$/.test(s))return 'on'
 if(/^(?:wylacz|zgas) tv$|^(?:turn|switch) (?:off tv|tv off)$|^tv off$/.test(s))return 'off'
 for(const [k,v] of Object.entries(phrases))if(v.includes(s)||v.includes(s.replace(/ tv$/,'')))return k
 return null
}
if(typeof module!=='undefined')module.exports=interpret
