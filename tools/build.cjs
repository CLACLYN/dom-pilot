// Składa DomPilot.js do wklejenia w Scriptable: rozumienie poleceń + tools/skrypt.js. Uruchom po każdej zmianie: node tools/build.cjs
const fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..')
const read=f=>fs.readFileSync(path.join(root,f),'utf8').trim()
const body=['content','model','commands'].map(n=>`'./${n}':(module,require)=>{\n${read(n+'.js')}\n}`).join(',\n')
const out=`// DomPilot do Scriptable na iPhonie. Nazwa skryptu: DomPilot\n// Plik składany przez tools/build.cjs. Nie edytuj ręcznie.\nconst planner=(()=>{\nconst files={\n${body}\n},cache={}\nconst load=n=>{if(!cache[n]){const m=cache[n]={exports:{}};files[n](m,load)}return cache[n].exports}\nreturn load('./commands')\n})()\n${read('tools/skrypt.js')}\n`
if(process.argv[2]==='--check'){if(read('DomPilot.js')!==out.trim()){console.error('DomPilot.js jest nieaktualny. Uruchom node tools/build.cjs');process.exit(1)}console.log('DomPilot.js aktualny')}
else{fs.writeFileSync(path.join(root,'DomPilot.js'),out);console.log('DomPilot.js',Math.round(out.length/1024),'KB')}
