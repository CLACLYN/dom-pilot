// Tekst → plan polecenia. Kolejność: odpowiedź na pytanie, wydruk, zaprzeczenia, stałe reguły, lokalny klasyfikator.
;(()=>{
const node=typeof module!=='undefined'
const {words,phrases}=node?require('./content'):{words:window.domWords,phrases:window.domPhrases}
const DIM=4096
const NEG=/\b(nie|bez|stop|anuluj|zostaw|przestan|czekaj|not|don|cancel)\b/

function clean(text){return text.toLowerCase().replaceAll('ł','l').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim()}

// Stałe reguły dla prostych zdań. Zwracają identyfikator albo null.
function interpret(text){
 let s=clean(text).replace(/\b(mi|prosze|prosilbym|poprosze|teraz|nam|no|hej|czy|mozesz|dla mnie|bardzo|by|moglbys|please|the|my)\b/g,' ').replace(/\s+/g,' ').trim()
 if(!s||NEG.test(s))return null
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

// Polskie liczebniki do 999, także porządkowe i potoczne.
const adj='(?:y|a|e|i|ego|emu|ym|ej|iego|iemu|im|iej|ia|ie)',nick='(?:k[aeio]|ce)'
const rx=s=>new RegExp('^(?:'+s+')$')
const units=['jeden|jedna|jedno|jedyn'+nick+'|pierwsz'+adj,'dwa|dwie|dwoj'+nick+'|drug'+adj,'trzy|troj'+nick+'|trzec'+adj,'cztery|czwor'+nick+'|czwart'+adj,'piec|piat'+nick+'|piat'+adj,'szesc|szost'+nick+'|szost'+adj,'siedem|siodem'+nick+'|siodm'+adj,'osiem|osem'+nick+'|osm'+adj,'dziewiec|dziewiat'+nick+'|dziewiat'+adj].map(rx)
const teens=['dziesiec|dziesiat'+nick+'|dziesiat'+adj,...['jede','dw[au]','trzy','czter','piet','szes','siedem','osiem','dziewiet'].map(p=>p+'nas(?:cie|t'+nick+'|t'+adj+')')].map(rx)
const tens=['dwadziescia|dwudziest'+adj,'trzydziesci|trzydziest'+adj,'czterdziesci|czterdziest'+adj,...['piec','szesc','siedem','osiem','dziewiec'].map(p=>p+'dziesiat'+adj+'?')].map(rx)
const hundreds=['sto|setk[aei]|setn'+adj,'dwiescie|dwusetn'+adj,'trzysta|trzysetn'+adj,'czterysta|czterysetn'+adj,...['piec','szesc','siedem','osiem','dziewiec'].map(p=>p+'set')].map(rx)
function digits(s){
 const out=[];let n=0,level=4
 const flush=()=>{if(level<4)out.push(String(n));n=0;level=4}
 const add=(v,l,next=l)=>{if(l>=level)flush();n+=v;level=next}
 for(const w of s.split(' ')){
  let i
  if((i=hundreds.findIndex(r=>r.test(w)))>=0)add((i+1)*100,3)
  else if((i=tens.findIndex(r=>r.test(w)))>=0)add((i+2)*10,2)
  else if((i=teens.findIndex(r=>r.test(w)))>=0)add(10+i,2,1)
  else if((i=units.findIndex(r=>r.test(w)))>=0)add(i+1,1)
  else{flush();out.push(w)}
 }
 flush();return out.join(' ')
}
// Literówki w najważniejszych słowach. Poprawiamy tylko słowa spoza listy, różniące się jedną literą.
const VOCAB=['telewizor','telewizje','wlacz','wylacz','glosniej','ciszej','kanal','program','wycisz','dzwiek','youtube','netflix','przelacz','godzina','uruchom','podglosnij','przycisz']
function close(a,b){
 if(Math.abs(a.length-b.length)>1)return false
 let i=0,j=0;while(i<a.length&&a[i]===b[i])i++
 let x=a.length,y=b.length;while(x>i&&y>i&&a[x-1]===b[y-1]){x--;y--}
 return x-i<=1&&y-i<=1||x-i===2&&y-i===2&&a[i]===b[i+1]&&a[i+1]===b[i]
}
function fix(w){
 w=w.replace(/^w(y?)l[ao]n?cz/,'w$1lacz').replace(/^zcisz/,'scisz')
 if(w.length<5||VOCAB.some(v=>w.startsWith(v)))return w
 const near=VOCAB.filter(v=>close(w,v))
 return near.length===1?near[0]:w
}
const prepare=text=>digits(clean(text).split(' ').map(fix).join(' ').replace(/\b(?:you ?t[iuj]*[bp]\w*|[jy][ouw]* ?t[ijy]*[uoa][bp]\w*|yt|y t|[iy]grek te)\b/g,'youtube').replace(/\b(?:netfli\w*|net ?fl?i[kx]\w*|net flix\w*)\b/g,'netflix').replace(/\bha ?de ?em ?i\b/g,'hdmi')).replace(/\b(telewiz\w*|telk[aeiu]|tele|telepudl\w*|plazm\w*|tv|television|bravi\w*|sony|odbiornik\w*)\b/g,'tv')

// Cechy klasyfikatora: słowa, pary słów i fragmenty słów.
function features(text){
 const w=prepare(text).replace(/\b\d+\b/g,'0').replace(/\b(mi|prosze|nam|czy mozesz|mozesz|hej|teraz|kochanie|wez)\b/g,' ').split(' ').filter(Boolean),set=new Set()
 const put=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);set.add((h>>>0)%DIM)}
 w.forEach((t,i)=>{put('w'+t);put('b'+(w[i-1]||'^')+' '+t);const p='<'+t+'>';for(let n=3;n<=5;n++)for(let j=0;j+n<=p.length;j++)put(p.slice(j,j+n))})
 return [...set]
}
let weights
// Scriptable nie ma atob.
function decode(text){
 const abc='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/',map={},out=[]
 for(let i=0;i<64;i++)map[abc[i]]=i
 let bits=0,n=0
 for(const c of text){if(c==='=')break;bits=bits<<6|map[c];n+=6;if(n>=8){n-=8;out.push(bits>>n&255)}bits&=(1<<n)-1}
 return out
}
function classify(text){
 const m=node?require('./model'):window.domModel
 weights||=Int8Array.from(decode(m.weights))
 const f=features(text),K=m.labels.length,z=[...m.bias],n=m.scale/Math.sqrt(f.length||1)
 for(const i of f)for(let k=0;k<K;k++)z[k]+=weights[i*K+k]*n
 const top=Math.max(...z),e=z.map(v=>Math.exp(v-top)),sum=e.reduce((a,b)=>a+b),best=e.indexOf(1)
 return {intent:m.labels[best],score:1/sum}
}

const say=text=>({say:text}),tv=(action,value)=>value===undefined?{device:'tv',action}:{device:'tv',action,value}
const ask=(id,text,more)=>({ask:{id,text,...more}})
const askPrint=(text='Co wydrukować?',title='')=>ask('print',text,{title})
const askChannel=(text='Jaki numer kanału?')=>ask('channel',text)

// Treść wydruku to wyłącznie dane. Pisownia zostaje bez zmian.
const end='(?=[\\s,.:;!?]|$)'
const lead=new RegExp('^\\s*(?:(?:hej|proszę|prosze|cię|czy|możesz|mógłbyś|mogłabyś|chcę|chciałbym|chciałabym|teraz|mi|nam|coś|to)[\\s,]+)*(?:wydrukuj|wydrukować|wydrukujesz|drukuj|drukować)'+end,'iu')
const paperOf=(title,text)=>{
 const body=title?text.split(/\s*[,;\n]\s*|\s+(?:i|oraz)\s+/iu).map(s=>s.replace(/^(?:i|oraz)\s+/iu,'').replace(/[.\s]+$/,'').trim()).filter(Boolean):[text.trim()].filter(s=>/[\p{L}\p{N}]/u.test(s))
 return body.length?{device:'printer',action:'print',title,body}:null
}
function parsePrint(text,title=''){
 const m=text.match(lead)
 if(!m)return null
 let r=text.slice(m[0].length).replace(/^[\s,.:;!?]+/,'')
 r=r.replace(new RegExp('^(?:(?:mi|nam|proszę|teraz|dla mnie)'+end+'[\\s,:]*)+','iu'),'')
 const list=r.match(new RegExp('^(?:(?:moją|naszą|krótką|nową)\\s+)?listę'+end+'\\s*([^,:]*)([,:]?)([^]*)','iu'))
 if(list){
  const shop=list[1].match(/^zakup(?:ów|y)\s*([^]*)/iu)
  if(shop){
   const items=(shop[1]+list[2]+list[3]).replace(/^[\s,.:;!?]+/,'').replace(/^(?:na której (?:jest|są)|z|a na niej)\s+/iu,'')
   return paperOf('Lista zakupów',items)||askPrint('Co wpisać na listę zakupów?','Lista zakupów')
  }
  const name=('Lista '+list[1].replace(/[.!?\s]+$/,'')).trim()
  return paperOf(name,list[3])||askPrint('Co wpisać na listę?',name)
 }
 if(!r||new RegExp('^(?:coś|to|tekst|kartkę|napis|notatkę|wiadomość|jakiś tekst)?[\\s.!?]*$','iu').test(r))return askPrint(title?'Co wpisać na listę?':undefined,title)
 if(new RegExp('^(?:(?:to|jakieś|moje|ostatnie|ten|tę)\\s+)?(?:zdjęci[ea]|dokumenty?|pliki?|pdf|stronę|maila?|e-maila?|przepis|obrazek|krzyżówkę|bilety?)'+end,'iu').test(r))return askPrint('Umiem wydrukować tylko podyktowany tekst. Co napisać?')
 r=r.replace(new RegExp('^(?:(?:tekst|napis|słowa|zdanie|wiadomość|notatkę)(?:\\s+o treści)?|(?:kartkę|karteczkę)\\s+(?:z\\s+(?:napisem|tekstem)|o treści))'+end+'[\\s,:]*','iu'),'')
 return paperOf(title,r)||askPrint()
}

const LATER=/\b(jutro|pojutrze|wieczorem|pozniej|rano)\b|\b(?:za|po) (?:\d+ |pol )?(?:minut|godzin|sekund|chwil|kwadrans)/
const FOREIGN=/\b(swiatl|lamp|radi[oa]|pralk|laptop|komputer|muzyk|odkurzacz|piekarnik|ogrzewan|czajnik|zmywark|klimatyz|drzwi|rolet|zelazk|kuchenk|budzik|minutnik)/
const STATION=/\b(tvp|tvn|polsat|trwam|puls|eurosport|ttv|discovery|canal|stopklatk|republik|kultur)\w*/
const SOUND=/glos|cich|cisz|scisz|slysz|slych|halas|dzwiek|foni|hucz|rycz|uszy/
const WATCH=/\b(kanal|program|tv|oglad|pooglad|obejrz|popatrz|zobacz|przelacz|wlacz|odpal|ustaw|daj|pokaz|pusc|wrzuc|wybierz|zmien|leci|dawaj)/
const LABEL={on:'Włączyć telewizor?',off:'Wyłączyć telewizor?',up:'Zrobić głośniej?',down:'Zrobić ciszej?',mute:'Wyłączyć dźwięk?',unmute:'Włączyć dźwięk?',status:'Sprawdzić telewizor?'}
// Włączanie i wyłączanie całego telewizora. Każde słowo musi być znane, żeby „wyłącz napisy” nie wyłączyło ekranu.
const FILLER=/^(?:sie|mi|nam|mu|jej|prosze|w|na|o|salon|salonie|pokoju|duzym|dziadkowi|babci|mamie|tacie|dompilot\w*|pilot|pilocie|hej|halo|no|wez|ten|ta|to|teraz|juz|od|razu|szybko|czy|moze|mozesz|moglbys|moglabys|chce|chcialbym|chcialabym|zeby|zebys|aby|abys|niech|ma|tv|ekran)$/
const WISH=/\b(?:zeby\w*|aby\w*|niech)\b|laczyla?by/
function power(s){
 let action=null,target=false
 for(const w of s.split(' ')){
  const m=w.match(/^(?:(wlacz|zalacz|odpal|uruchom|zapal)|(wylacz|zgas))(?:yc|ic|enie|ony|a|y|yl|yla|ylo|il|ila|ylbys|ylabys|ilbys|ilabys)?$/)
  if(m){const a=m[1]?'on':'off';if(action&&action!==a)return null;action=a;if(/(?:yl|il)(?:a|o)?$/.test(w)&&!WISH.test(s))return null}
  else if(!FILLER.test(w))return null
  if(/^(?:tv|ekran|salon|sie)$/.test(w))target=true
 }
 return target?action:null
}
const UNKNOWN='Nie rozumiem. Powiedz na przykład: włącz telewizor.'

// Domyślanie się. Zgadnięte polecenie wykonujemy dopiero po „Tak”.
const SURE=(text,then)=>ask('confirm',text,{then})
const SMALL=/^(?:mi|nam|prosze|to|ten|ta|na|w|wlacz|odpal|uruchom|otworz|pusc|daj|dawaj|pokaz|przelacz|zrob|chce|teraz|babci|dziadkowi|no|hej)$/
const GUESS=[
 ['youtube','Włączyć YouTube?',['youtube','jutub','jutube','jutjub','tjub','filmiki']],
 ['netflix','Włączyć Netflix?',['netflix','netfliks']],
 ['on','Włączyć telewizor?',['telewizor','telewizja','telewizorek']],
 ['up','Zrobić głośniej?',['glosniej','podglosnij','poglosnij']],
 ['down','Zrobić ciszej?',['ciszej','przycisz','scisz']],
 ['next','Następny kanał?',['nastepny','nastepny kanal']],
 ['prev','Poprzedni kanał?',['poprzedni','poprzedni kanal']],
 ['pause','Zatrzymać film?',['pauza','zatrzymaj']]
]
function distance(a,b){
 let row=[...Array(b.length+1).keys()]
 for(let i=1;i<=a.length;i++){const next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(next[j-1]+1,row[j]+1,row[j-1]+(a[i-1]===b[j-1]?0:1));row=next}
 return row[b.length]
}
function guess(s){
 const w=s.split(' ').filter(x=>!SMALL.test(x)),t=w.join(' ')
 if(w.length>2||t.length<4)return null
 let best=null,top=.69
 for(const [action,text,list] of GUESS)for(const v of list){const like=1-distance(t,v)/Math.max(t.length,v.length);if(like>top){top=like;best=SURE(text,action==='up'||action==='down'?tv(action,1):tv(action))}}
 return best
}
// Potoczne zdania, z których wynika, o co chodzi.
const HEAR='(?:ja|babcia|dziadek|nic|juz|prawie|wcale|w ogole|wogole|dobrze|go|tego|tv|dzwieku|glosu|co mowia|co oni mowia|znowu|dalej|tu)'
const DEAF=new RegExp('^(?:'+HEAR+' )*nie (?:'+HEAR+' )*(?:do)?sl[yu](?:sz|ch)\\w*(?: '+HEAR+')*$')
function hint(s){
 if(DEAF.test(s))return tv('up',1)
 if(NEG.test(s))return null
 if(/\bfilmik/.test(s))return SURE('Włączyć YouTube?',tv('youtube'))
 if(/^(?:tv )?(?:glos|glosnosc|dzwiek)(?: tv)?$/.test(s))return ask('level','Głośniej czy ciszej?')
 if(/^(?:dobranoc|(?:(?:ja|babcia|dziadek|juz|my) )*(?:ide|idzie|idziemy|klade sie)(?: juz)? spac)$/.test(s))return SURE('Wyłączyć telewizor?',tv('off'))
 if(/^(?:nudzi mi sie|nudno(?: mi)?|(?:pusc|pokaz|daj)(?: mi| nam)? cos(?: prosze)?)$/.test(s))return SURE('Włączyć telewizor?',tv('on'))
 if(/\bucisz\w*/.test(s))return SURE('Zrobić ciszej?',tv('down',1))
 if(/\b(?:dekoder|playstation|konsol|ps ?4|ps ?5)/.test(s))return say('Powiedz na przykład: włącz HDMI 1.')
 return null
}

// Aplikacje, źródła i odtwarzanie. Odpowiadają przyciskom zwykłego pilota Sony.
function button(s){
 const off=/\b(?:wylacz|zgas|zamknij|wyjdz)\w*/.test(s)
 if(/\b(?:youtube|netflix)\b/.test(s))return tv(off?'home':/youtube/.test(s)?'youtube':'netflix')
 // Samo „ty” to najczęściej niedosłyszane „YT”. W dłuższym zdaniu nic nie znaczy.
 if(/^(?:(?:wlacz|odpal|uruchom|otworz|pusc|daj|dawaj|pokaz|przelacz|mi|nam|prosze|na|tv|i|to) )*(?:ty|t y|tube|tuba|tjub|tiub)(?: (?:mi|prosze|teraz))*$/.test(s))return tv('youtube')
 if(/\bhdmi\b/.test(s)){
  if(off)return tv('home')
  const n=(s.match(/\bhdmi (?:numer )?(\d+)\b/)||[])[1]
  return n>=1&&n<=4?tv('hdmi'+n):say('Powiedz na przykład: włącz HDMI 1.')
 }
 const rest='(?: (?:mi|prosze|kanal|program|na|film|to|tv|w|teraz))*$'
 const is=list=>new RegExp('^(?:(?:prosze|przelacz|wlacz|zmien|daj|pokaz|na|zrob|kanal|program) )*(?:'+list+')'+rest).test(s)
 if(is('nastepn\\w*|kolejn\\w*|kanal wyzej|wyzej'))return tv('next')
 if(is('poprzedni\\w*|kanal nizej|nizej'))return tv('prev')
 if(is('pauz\\w*|zapauzuj|zatrzymaj|wstrzymaj'))return tv('pause')
 if(is('wznow|odtwarzaj|odtworz|kontynuuj|play|graj dalej|pusc dalej|dalej'))return tv('play')
 if(is('ekran glowny|menu glowne|strona glowna|menu|pulpit'))return tv('home')
 if(is('wroc|cofnij|powrot|wstecz'))return tv('back')
 return null
}
function withNumber(s){
 const all=s.match(/\b\d+\b/g)||[]
 if(all.length!==1)return askChannel(all.length?'Podaj jeden numer kanału.':undefined)
 const n=Number(all[0])
 return n>=1&&n<=999?tv('ch',n):askChannel('Podaj numer od 1 do 999.')
}
function volume(action,s){
 const n=(s.match(/\bo (\d+)\b/)||[])[1]
 if(n)return tv(action,Math.max(1,Math.min(10,Number(n))))
 return tv(action,/\b(duzo|znacznie|mocno|o wiele) (?:glosniej|ciszej)\b/.test(s)?3:1)
}

function plan(text,question=null){
 const s=prepare(text)
 if(!s)return say('Nie słyszę. Spróbuj jeszcze raz.')
 if(question){
  const no=/^(?:anuluj\w*|nic|nie|stop|nie trzeba|niewazne|rezygnuje|nie chce|juz nic|nie dziekuje|dziekuje nie|dziekuje)$/.test(s)
  if(no)return say(question.id==='print'?'Dobrze, nie drukuję.':'Dobrze, nic nie robię.')
  if(question.id==='print')return parsePrint(text,question.title)||paperOf(question.title,text)||askPrint(question.text,question.title)
  if(question.id==='confirm'&&/^(?:tak|ta|no|no tak|tak prosze|prosze|dobrze|oczywiscie|jasne|poprosze|pewnie|mhm|aha|okej|okay|ok|zgadza sie|o to chodzi)\b/.test(s)&&!NEG.test(s))return question.then
  if(question.id==='channel'&&!NEG.test(s)&&!STATION.test(s)&&!LATER.test(s)&&/^(?:(?:na|kanal\w*|program\w*|numer|to|jest|ma|chyba|prosze) )*\d+(?: (?:kanal\w*|program\w*|prosze))*$/.test(s))return withNumber(s)
  if(question.id==='target'&&/^(?:(?:ten|ta|no|prosze) )*tv(?: prosze)?$/.test(s))return tv(question.action)
 }
 const print=parsePrint(text)
 if(print)return print
 const meant=hint(s)
 if(meant)return LATER.test(s)?say('Umiem zrobić to tylko od razu.'):meant
 if(NEG.test(s))return say('Dobrze, nic nie robię.')
 if(/druk/.test(s)&&/\btv\b|\bkanal/.test(s))return say('Powiedz jedną rzecz naraz.')
 const press=button(s)
 if(press)return LATER.test(s)?say('Umiem zrobić to tylko od razu.'):press
 const rule=interpret(text)
 if(rule){
  if(rule==='time')return {device:'clock',action:'time'}
  if(rule.startsWith('ch'))return tv('ch',Number(rule.slice(2)))
  return rule==='up'||rule==='down'?volume(rule,s):tv(rule)
 }
 if(FOREIGN.test(s))return say('Umiem obsłużyć tylko telewizor i wydruk.')
 if(/^czy\b.*\btv\b.*(?:wlaczon|wylaczon|wlaczyl|wylaczyl|dziala|chodzi|gra\b)/.test(s))return tv('status')
 const simple=power(s)
 if(simple)return tv(simple)
 if(/\b(?:wlaczyl|wylaczyl|zgasil)/.test(s)&&!WISH.test(s))return say(UNKNOWN)
 const on=/\b(?:wlacz|odpal|uruchom|zapal|zalacz)\w*/.test(s),off=/\b(?:wylacz|zgas|pogas)\w*/.test(s)
 if(on&&off)return say('Powiedz jedną rzecz naraz.')
 const level=s.match(/\bglosnosc(?: tv)?(?: na)? (\d+)\b/)
 if(level&&!LATER.test(s))return Number(level[1])<=50?tv('vol',Number(level[1])):say('Głośność mogę ustawić najwyżej na 50.')
 if(/^(?:prosze )?(?:wlacz|wylacz|odpal|uruchom|zgas)(?: (?:to|go|cos|tamto|prosze))*$/.test(s))return ask('target',off?'Co wyłączyć?':'Co włączyć?',{action:off?'off':'on'})
 if(s==='cicho')return ask('confirm',LABEL.down,{then:tv('down',1)})
 const {intent,score}=classify(text)
 if(intent==='other'||score<.3)return !LATER.test(s)&&guess(s)||say(UNKNOWN)
 if(intent==='time')return score>.7&&/godzin|czas|zegar|ktora/.test(s)?{device:'clock',action:'time'}:say(UNKNOWN)
 if(intent==='print')return /druk|papier|kart/.test(s)?askPrint():say(UNKNOWN)
 if(LATER.test(s)||/\bo \d+\b/.test(s)&&!SOUND.test(s))return say('Umiem zrobić to tylko od razu.')
 if(intent==='channel'){
  if(!WATCH.test(s))return say(UNKNOWN)
  return STATION.test(s)?askChannel('Jaki numer ma ten kanał?'):withNumber(s)
 }
 // Numer lub nazwa stacji w zdaniu, którego model nie uznał za zmianę kanału.
 if(STATION.test(s))return askChannel('Jaki numer ma ten kanał?')
 if((intent==='on'||intent==='off')&&!/\b(tv|ekran|oglad|pooglad|obejrz|film|wiadomosci|serial|mecz|bajk)/.test(s))return say(UNKNOWN)
 if(/^(up|down|mute|unmute)$/.test(intent)&&!SOUND.test(s))return say(UNKNOWN)
 const result=intent==='up'||intent==='down'?volume(intent,s):tv(intent)
 return score<.6?ask('confirm',LABEL[intent],{then:result}):result
}

const api=Object.assign(interpret,{interpret,plan,classify,features,prepare,DIM})
if(node)module.exports=api
else window.domPlan=plan
})()
