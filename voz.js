'use strict';
/* ========== MARCAR CON MI VOZ ========== */
const PHRASES=/lo hice|cumplid|lo logr|logrado|hecho|listo|termin|complet/i;
const NEGATION=/\bno\b|todav[ií]a|a[uú]n/i;
let voice=null;
const voiceUI=(msg,on)=>{const m=$('#vmsg'),b=$('#vbtn');if(m)m.textContent=msg;if(b)b.textContent=on?'■ Terminar':'🎙 Marcar con mi voz'};

/* Graba el audio de logro; escucha la frase si el navegador sabe reconocer voz */
async function startVoice(){
 if(voice){if(voice.stream)stopVoice();return}
 const key=evKey;if(!hasEv(key))return toast('Primero adjunta la evidencia.');
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return voiceUI('Micrófono no disponible. Usa el respaldo de abajo.');
 const v=voice={key,parts:[],said:'',loud:0,quiet:0,t0:0,cancel:false};
 voiceUI('Abriendo el micrófono…',true);
 try{
  stopAlarm();speechSynthesis?.cancel();
  const stream=await navigator.mediaDevices.getUserMedia({audio:true});
  if(voice!==v)return stream.getTracks().forEach(t=>t.stop());
  v.stream=stream;v.rec=new MediaRecorder(stream);
  v.rec.ondataavailable=e=>v.parts.push(e.data);
  v.rec.onstop=()=>finishVoice(v);
  unlockAudio();
  const an=actx.createAnalyser(),src=actx.createMediaStreamSource(stream),buf=new Float32Array(an.fftSize=1024);
  src.connect(an);v.src=src;
  v.rec.start();v.t0=Date.now();
  voiceUI('Te escucho. Di: «Lo hice», «Cumplido» o «Lo logré».',true);
  v.tick=setInterval(()=>{
   an.getFloatTimeDomainData(buf);const rms=Math.sqrt(buf.reduce((s,x)=>s+x*x,0)/buf.length);
   if(rms>.025){v.loud+=100;v.quiet=0}else v.quiet+=100;
   /* termina solo: tras hablar y callar 1,5 s, o a los 8 s */
   if((v.loud>=300&&v.quiet>=1500)||Date.now()-v.t0>=8000)stopVoice()},100);
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(SR)try{const r=v.sr=new SR();r.lang='es-PE';r.continuous=true;r.interimResults=true;
   r.onresult=e=>{v.said=Array.from(e.results,x=>x[0].transcript).join(' ').trim();
    if(PHRASES.test(v.said)&&!NEGATION.test(v.said))setTimeout(()=>{if(voice===v)stopVoice()},700)};
   r.onerror=()=>{};r.start()}catch(e){}
 }catch(e){cancelVoice();voiceUI('No pude usar el micrófono. Revisa el permiso o usa el respaldo de abajo.')}
}
function release(v){clearInterval(v.tick);try{v.sr?.stop()}catch(e){}v.src?.disconnect();v.stream?.getTracks().forEach(t=>t.stop())}
function stopVoice(){const v=voice;if(!v?.rec||v.rec.state!=='recording')return;clearInterval(v.tick);try{v.sr?.stop()}catch(e){}
 /* margen para que llegue la última transcripción */
 setTimeout(()=>{if(v.rec.state==='recording')v.rec.stop()},400)}
function cancelVoice(){const v=voice;if(!v)return;voice=null;v.cancel=true;if(v.rec?.state==='recording')v.rec.stop();release(v)}
async function finishVoice(v){
 release(v);if(v.cancel||voice!==v)return;
 voice=null;
 const heard=v.loud>=300||(PHRASES.test(v.said));
 if(NEGATION.test(v.said))return voiceUI(`Escuché «${v.said}». No lo marco. Cúmplelo y vuelve a decirlo.`);
 if(!heard)return voiceUI('No capté tu voz. Acércate al micrófono o usa el respaldo de abajo.');
 const blob=new Blob(v.parts,{type:v.rec.mimeType}),at=Date.now();
 try{await idb('win','put',{id:at,day:today(),key:v.key,blob})}catch(e){return voiceUI('No se pudo guardar el audio: sin espacio.')}
 if(evKey!==v.key)return;
 confirmEv('voz',{said:v.said,audio:at});
}

/* Registro de palabra cumplida */
const CHEERS=['Lo dije y lo hice. Mi palabra vale.','Cumplido. Soy una persona que ejecuta.','Lo logré. Ataco el siguiente ahora.'];
function addWord(key,mode,extra={}){
 const w=S.word??=[];w.push({day:today(),key,label:evLabel(key),at:Date.now(),mode,...extra});
 const msg=CHEERS[w.length%CHEERS.length];toast(msg);speak(msg);
}
function dropWord(key){S.word=(S.word||[]).filter(w=>!(w.day===today()&&w.key===key))}
function wordCard(){
 const w=S.word||[],n=f=>w.filter(f).length;
 return`<div class="card hero"><h2>Palabra cumplida</h2><div class="timer">${w.length}</div><p class="mut" style="text-align:center">${n(x=>x.day===today())} hoy · ${n(x=>x.mode==='voz')} con mi voz · ${n(x=>x.mode!=='voz')} con respaldo</p></div>`;
}
let winUrls=[];
function winHistory(day,audios){
 const list=(S.word||[]).filter(w=>w.day===day);if(!list.length)return'';
 return`<details><summary>Palabra cumplida (${list.length})</summary>${list.map(w=>{const a=audios.find(x=>x.id===w.audio);let p='';if(a){const u=URL.createObjectURL(a.blob);winUrls.push(u);p=`<audio controls src="${u}"></audio>`}
  return`<p><b>${esc(w.label)}</b> <span class="mut">${new Date(w.at).toTimeString().slice(0,5)} · ${w.mode==='voz'?'🎙 voz':'✋ respaldo'}${w.said?' · «'+esc(w.said)+'»':''}</span></p>${p}`}).join('')}</details>`;
}
