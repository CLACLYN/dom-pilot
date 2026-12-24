const words=['','jeden jedynka jedynke pierwszy one','dwa dwojka dwojke drugi two','trzy trojka trojke trzeci three','cztery czworka czworke czwarty four','piec piatka piatke piaty five','szesc szostka szostke szosty six','siedem siodemka siodemke siodmy seven','osiem osemka osemke osmy eight','dziewiec dziewiatka dziewiatke dziewiaty nine','dziesiec dziesiatka dziesiatke dziesiaty ten']
 const phrases={up:['glosniej','podglos','podglosnij','volume up','louder'],down:['ciszej','scisz','przycisz','volume down','quieter'],mute:['mute','wycisz','wylacz dzwiek'],unmute:['unmute','wlacz dzwiek','przywroc dzwiek'],status:['sprawdz tv','tv status','tv jest wlaczony'],time:['ktora godzina','ktora jest godzina','what time is it']}

if(typeof module!=="undefined")module.exports={words,phrases}
else Object.assign(window,{domWords:words,domPhrases:phrases})
