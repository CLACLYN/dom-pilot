// Klucz pilota. Skrypt w Scriptable pomija pytanie tylko dla linków z tym kluczem. Zostaje w tej przeglądarce.
window.domLink=(cmd,n)=>{
 let k=''
 try{
  k=localStorage.getItem('dompilot-key')||''
  if(!/^[0-9a-f]{32}$/.test(k)){k=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');localStorage.setItem('dompilot-key',k)}
 }catch{k=''}
 return 'scriptable:///run/DomPilot?cmd='+cmd+(n?'&n='+n:'')+(k?'&k='+k:'')
}
