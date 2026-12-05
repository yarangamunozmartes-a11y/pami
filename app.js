
'use strict';
/* ========== 1. ESTADO Y ALMACENAMIENTO ========== */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
/* El día cambia a las 00:00 h */
const today=()=>iso(new Date());
const nowMin=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
const toMin=t=>{const[h,m]=t.split(':').map(Number);return h*60+m};

const DEF={
 times:{exS:'05:00',exE:'06:00',amS:'06:00',amE:'08:00',e1S:'08:00',e1E:'12:00',mdS:'12:00',mdE:'14:00',e2S:'14:00',dinner:'20:00',closeS:'21:30',restS:'22:00'},
 tasks:{
  am:[['d2','Ducha con agua fría','06:10'],['d3','Cuidado y masaje facial','06:30'],['d4','Desayunar','07:00'],['d5','Lavarme los dientes','07:30']],
  md:[['d6','Almorzar','12:30'],['d7','Lavarme los dientes','13:15']],
  pm:[['d8','Cenar','20:00'],['d9','Lavarme los dientes','20:45'],['d10','Facial nocturno','21:15']],
  rest:[['d11','Leer','22:00'],['d12','Escribir','22:30'],['d13','Dormir','23:00']]},
 days:{},fails:[],log:[],income:[],audios:[],assign:{},fired:{},
 cfg:{start:today(),goal:1000,cur:'S/',gen:'a',installed:Date.now()}
};
let S=loadState(DEF);
const save=()=>{persist(S);syncNative()};
function day(k=today()){return S.days[k]??={done:{},ex:{},flags:{},close:{}}}

function toast(m){const t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(t._);t._=setTimeout(()=>t.style.display='none',3500)}

/* ========== 2. PNL: LENGUAJE DE ACCIÓN ========== */
const venc=()=>S.cfg.gen==='o'?'vencido':'vencida';
const PHRASE={
 ex:()=>'Me levanto ahora. Ataco mi entrenamiento. Mi cuerpo obedece mi decisión.',
 am:()=>'Ejecuto mis deberes ahora. Cada acción me hace imparable.',
 e1:()=>'Ataco mi empresa ahora. Construyo ingresos que se repiten cada mes. Cumplo mi compromiso con mi madre.',
 md:()=>'Como, me limpio y regreso al ataque.',
 e2:()=>'Vendo, contacto y cierro ahora. Alcanzo mi objetivo hoy.',
 pm:()=>'Cierro mi día con disciplina. Cumplo hasta el último deber.',
 close:()=>'Miro mi día de frente. Digo la verdad y ajusto mi ataque de mañana.',
 rest:()=>`Leo, escribo y duermo. Mañana ataco otra vez. No me doy por ${venc()}.`
};
const NAMES={ex:'Ejercicio (Nivel 1)',am:'Deberes de mañana',e1:'Empresa · Bloque 1',md:'Deberes de mediodía',e2:'Empresa · Bloque 2',pm:'Deberes nocturnos',close:'Cierre del día',rest:'Descanso final'};
const ORDER=Object.keys(NAMES);
const START={ex:'exS',am:'amS',e1:'e1S',md:'mdS',e2:'e2S',pm:'dinner',close:'closeS',rest:'restS'};

/* ========== 3. EJERCICIOS (rotación diaria, 60 min) ========== */
/* [nombre, pose, preparación, ejecución, cierre, evitar] */
const POOL={
 warm:[
  ['Trote progresivo','run','Tronco alto y pies bajo la cadera.','Trota 1 min suave, 2 min añadiendo talones y rodillas, 1 min más rápido.','Camina 20 s y respira.','Arrancar al máximo en frío.'],
  ['Saltos de tijera suaves','jack','Pies juntos y rodillas sueltas.','Empieza con pasos laterales y pasa al salto. Series de 40 s.','Marcha en el sitio.','Aterrizar con piernas rígidas.'],
  ['Marcha con rodillas arriba','run','Abdomen firme.','Alterna rodillas a la altura de la cadera y sube el ritmo.','Sacude las piernas.','Echar la espalda atrás.'],
  ['Caminata de oruga','plank','De pie, rodillas ligeramente flexionadas.','Baja las manos, camina a plancha y regresa lento.','Sube redondeando la espalda poco a poco.','Hundir la cadera.']],
 hip:[
  ['Rotaciones de cadera 90/90','hip','Sentado, ambas rodillas a 90°.','Lleva las rodillas de un lado al otro, 8 por lado.','Quédate 20 s en cada lado.','Forzar la rodilla con las manos.'],
  ['Balanceo de aductores (ingle)','lunge','En cuatro apoyos, una pierna extendida al lado.','Lleva la cadera atrás y adelante, 10 por lado.','Mantén 15 s sin dolor.','Rebotes y rango forzado.'],
  ['Puente de glúteo con pasos','crunch','Boca arriba, pies apoyados.','Sube la cadera y aleja los talones paso a paso; regresa. 3×6 (isquios).','Abraza las rodillas.','Arquear la zona lumbar.'],
  ['Balanceos de pierna progresivos','kick','Apoyo en una pared.','10 adelante-atrás y 10 laterales por pierna, de bajo a alto.','Suelta la pierna.','Lanzar la pierna al máximo desde la primera.'],
  ['Patada progresiva sin balón','kick','Pie de apoyo firme, brazos para equilibrar.','5 golpes al 30%, 5 al 50% y 5 al 70% por pierna.','Camina y compara ambos lados.','Patear al 100% en este bloque o con molestia.'],
  ['Aductor isométrico','hip','Boca arriba, pelota o cojín entre las rodillas.','Aprieta suave-medio 10 s, 6 veces.','Relaja piernas abiertas sin forzar.','Aguantar la respiración.']],
 foot:[
  ['Skipping con cambios de ritmo','run','Cuerpo ligeramente adelante.','20 s rápido, 40 s suave.','Camina 30 s.','Pisar con el talón.'],
  ['Desplazamientos laterales','lunge','Cadera baja, pies al ancho de hombros.','3 pasos, toca el suelo y vuelve. 30 s por serie.','Suelta caderas.','Cruzar pies o meter las rodillas.'],
  ['Escalera imaginaria','run','En puntas, rodillas semiflexionadas.','Adentro, adentro, afuera, afuera. Primero lento, luego rápido.','Mueve tobillos.','Mirar todo el tiempo al suelo.'],
  ['Aceleración y frenada','run','Salida baja en un espacio despejado.','Acelera 5 m, frena en 3 apoyos y regresa trotando.','Descansa 40 s.','Frenar con la rodilla recta.'],
  ['Zigzag con conducción','lunge','Marca 4 puntos; balón si tienes.','Cambia de dirección con toques cortos de ambos pies.','Trote suave.','Girar el cuerpo con el pie clavado.'],
  ['Saltos de patinador','lunge','Apoyo en una pierna.','Salta de lado a lado y estabiliza 1 s.','Respira y sacude piernas.','Rodilla hacia dentro al caer.']],
 dance:[
  ['Ondas corporales','dance','Rodillas sueltas, pon música.','Ondula de cabeza a cadera y al revés.','Respira y baja el ritmo.','Mover el cuello con tirones.'],
  ['Aislamientos de cadera y hombros','dance','Pies al ancho de cadera.','Círculos y golpes de cadera, luego hombros; dobla la velocidad.','Círculos lentos.','Forzar la zona lumbar.'],
  ['Pasos cruzados con giro','dance','Espacio libre y mirada a un punto.','Paso lateral, cruce y giro; alterna lados.','Marcha suave.','Girar sobre una rodilla bloqueada.'],
  ['Relevé con brazos','jack','Columna larga.','Sube en puntas dibujando arcos con los brazos.','Estira pantorrillas.','Volcar los tobillos.']],
 core:[
  ['Plancha frontal','plank','Codos bajo hombros.','3 series de 30–45 s, 15 s de descanso.','Postura del niño 20 s.','Hundir la zona lumbar.'],
  ['Crunch controlado','crunch','Rodillas flexionadas.','Eleva hombros exhalando y baja en 3 s. 3×12.','Estira el abdomen suave.','Jalar el cuello.'],
  ['Dead bug','crunch','Boca arriba, rodillas a 90°, lumbar pegada.','Extiende brazo y pierna contrarios, alterna.','Abraza las rodillas.','Despegar la lumbar.'],
  ['Escaladores controlados','plank','Plancha alta.','Rodilla al pecho alternando; rápido solo si la cadera no salta.','Postura del niño.','Cadera muy arriba.'],
  ['Plancha lateral','plank','Codo bajo hombro, rodillas apoyadas si hace falta.','3×20 s por lado.','Rota el tronco suave.','Dejar caer la cadera.']],
 arms:[
  ['Flexiones (rodillas si hace falta)','push','Manos algo más abiertas que los hombros.','4 series dejando 2 repeticiones en reserva.','Estira el pecho.','Codos abiertos a 90°.'],
  ['Flexiones inclinadas','push','Manos en una mesa firme.','4×10, baja en 2 s.','Estira hombros.','Encoger los hombros.'],
  ['Remo con mochila','lunge','Cadera atrás, espalda recta.','Lleva la mochila a la cintura. 4×12.','Estira la espalda.','Redondear la espalda.'],
  ['Curl y press con botellas','jack','Abdomen firme.','Curl y empuje arriba. 3×12.','Suelta brazos.','Arquear la espalda al subir.']],
 cool:[
  ['Estiramiento de ingle, muslo y respiración','hip','Sentado y cómodo.','Aductores, isquios, cuádriceps, flexor de cadera y hombros: 30 s por lado.','5 respiraciones largas.','Rebotes o estirar hasta el dolor.']]
};
const slug=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const player4=name=>`<div class="vbox" data-ref="${esc(name)}"><div class="fallback">${guide(name)}<p class="mut">Sin video: <code>videos/${slug(name)}.mp4</code></p></div><video autoplay loop muted playsinline src="videos/${slug(name)}.mp4"></video></div>`;
function routine(){
 const n=Math.floor(Date.parse(today())/864e5);
 const pick=(k,c,min,label)=>Array.from({length:c},(_,i)=>({d:POOL[k][(n*c+i)%POOL[k].length],min,label}));
 return[...pick('warm',2,4,'Calentamiento'),...pick('hip',2,5,'Cadera y protección al patear'),...pick('foot',3,5,'Velocidad y cambios de dirección'),...pick('dance',1,8,'Danza'),...pick('core',2,4,'Abdomen'),...pick('arms',1,6,'Brazos'),...pick('cool',1,5,'Cierre y estiramiento')];
}
/* ========== 4. MOTOR DE FASES ========== */
function fail(id,text){const k=today();if(!S.fails.some(f=>f.day===k&&f.id===id)){S.fails.push({day:k,id,text,at:Date.now()});save()}}
/* Solo se sancionan plazos posteriores a la instalación */
function expired(t){const[y,m,d]=today().split('-').map(Number);const due=new Date(y,m-1,d,0,toMin(S.times[t])).getTime();return Date.now()>due&&due>S.cfg.installed}
const allDone=g=>S.tasks[g].every(t=>day().done[t[0]]);
const GRACE=15;
const fmt=m=>pad(Math.floor(m/60))+':'+pad(m%60);
const isAm=id=>S.tasks.am.some(t=>t[0]===id);
/* Los deberes de mañana dependen del ejercicio */
const unlocked=id=>!isAm(id)||!!(day().flags.ex||day().flags.exFail);
/* Hora efectiva: editada hoy, o fin del ejercicio + separación configurada */
function dueMin(t){const D=day();if(D.t?.[t[0]])return toMin(D.t[t[0]]);
 if(!isAm(t[0])||!D.flags.ex)return toMin(t[2]);
 const end=D.exEnd??toMin(S.times.exE);return Math.min(1439,end+Math.max(0,toMin(t[2])-toMin(S.times.exE)))}
/* Atraso solo si está desbloqueada; los de mañana exigen ejercicio COMPLETADO */
const isLate=t=>!day().done[t[0]]&&(!isAm(t[0])||!!day().flags.ex)&&nowMin()>dueMin(t)+GRACE;
function finished(p){
 const D=day(),n=nowMin(),T=S.times;
 switch(p){
  case'ex':return!!(D.flags.ex||D.flags.exFail);
  case'am':return allDone('am')||!!D.flags.am||n>=Math.max(toMin(T.amE),...S.tasks.am.map(t=>dueMin(t)+GRACE+1));
  case'e1':return D.flags.e1||n>=toMin(T.mdS);
  case'md':return allDone('md')||n>=toMin(T.mdE);
  case'e2':return!!D.flags.dinner;
  case'pm':return allDone('pm');
  case'close':return!!D.close.saved;
  case'rest':return allDone('rest');
 }
}
/* Una vez marcada la cena o el facial nocturno, la empresa no vuelve */
function phase(){
 const D=day();
 if(!finished('ex'))return'ex';
 const from=D.done.d10?'close':D.flags.dinner?'pm':'am';
 return ORDER.slice(ORDER.indexOf(from)).find(p=>!finished(p))||'end';
}
function audit(){
 const D=day(),own=t=>{const[y,m,d]=today().split('-').map(Number);return new Date(y,m-1,d,0,t).getTime()>S.cfg.installed};
 /* El ejercicio ya no genera falla por la hora en que se hace */
 if(D.flags.ex)S.tasks.am.forEach(x=>{if(isLate(x)&&own(dueMin(x)))fail(x[0],`Deber fuera de horario: ${x[1]}`)});
 if(expired('mdE'))S.tasks.md.forEach(x=>{if(!D.done[x[0]])fail(x[0],`Deber fuera de horario: ${x[1]}`)});
 if(expired('e1E')&&!S.log.some(l=>l.day===today()&&l.block==='e1'&&l.status==='hecho'))fail('e1','Bloque 1 sin ninguna acción ejecutada.');
 if(expired('dinner')&&!S.log.some(l=>l.day===today()&&l.block==='e2'&&l.status==='hecho'))fail('e2','Bloque 2 sin ninguna acción ejecutada.');
}

/* ========== EVIDENCIAS (IndexedDB, nunca se borran solas) ========== */
let EV=new Set(),evKey='',evAt=0;
const hasEv=key=>EV.has(today()+'|'+key);
async function loadEv(){EV=new Set((await idb('evid','getAllKeys')).map(k=>k.split('|').slice(0,2).join('|')))}
async function putEv(key,blob,note){const d=today(),at=Date.now();
 await idb('evid','put',{id:`${d}|${key}|${at}`,day:d,key,label:evLabel(key),blob,note,at});EV.add(d+'|'+key)}
function evLabel(key){
 if(key==='close')return'Cierre del día';
 const t=taskOf(key);if(t)return t[1];
 if(/^ex\d+$/.test(key))return routine()[+key.slice(2)].d[0];
 if(key.startsWith('log'))return S.log.find(l=>l.id===+key.slice(3))?.text||'Acción de empresa';
 return S.alarms?.find(a=>a.id===key)?.name||key}
function openEv(key){cancelVoice();if(evKey!==key||!$('#evmodal').className)evAt=Date.now();evKey=key;
 $('#evmodal').innerHTML=`<div class="card hero"><h3>Evidencia · ${esc(evLabel(key))}</h3>
 <label>Tomar foto o video corto<input type="file" id="evcam" accept="image/*,video/*" capture="environment"></label>
 <label>O elegir un archivo (foto, video o audio)<input type="file" id="evfile" accept="image/*,video/*,audio/*"></label>
 <label>O escribir un registro (mínimo 20 caracteres)<textarea id="evnote" rows="3"></textarea></label>
 <button class="full sec" data-a="evsave">Guardar evidencia</button>
 <button class="full voicebtn" id="vbtn" data-a="voice" ${hasEv(key)?'':'disabled'}>🎙 Marcar con mi voz</button>
 <p class="mut" id="vmsg" aria-live="polite">${hasEv(key)?'Toca y di: «Lo hice», «Cumplido» o «Lo logré».':'Guarda la evidencia para activar el micrófono.'}</p>
 ${hasEv(key)?'<button class="sm sec hold manual" id="manual">Hay ruido o no hay micrófono: mantén pulsado 2 s</button>':''}
 <button class="full sec" data-a="evclose">Cerrar</button></div>`;
 $('#evmodal').className='on';
 if($('#manual'))bindHold($('#manual'),2000,()=>{cancelVoice();confirmEv('manual')})}
function closeEv(){cancelVoice();$('#evmodal').className='';$('#evmodal').innerHTML='';evKey=''}
async function saveEv(){
 const file=$('#evcam').files[0]||$('#evfile').files[0]||null,note=$('#evnote').value.trim();
 if(!file&&note.length<20)return toast('Adjunta un archivo o escribe al menos 20 caracteres.');
 if(file&&(!file.size||file.size>50e6))return toast('Archivo vacío o de más de 50 MB.');
 try{await putEv(evKey,file,note)}catch(e){return toast('No se pudo guardar: sin espacio.')}
 toast('Evidencia guardada.');openEv(evKey);render()}
function markTask(id){const D=day(),t=taskOf(id);if(!hasEv(id)||!unlocked(id))return;
 if(isLate(t))(D.late??={})[id]=1;D.done[id]=Date.now()}
function confirmEv(mode,extra){const key=evKey;if(!key||!hasEv(key))return;
 if(taskOf(key)){if(!unlocked(key))return toast('Primero completa el ejercicio.');markTask(key)}
 else if(/^ex\d+$/.test(key)){if(timers[key.slice(2)])timers[key.slice(2)].end=0;day().ex[+key.slice(2)]=1;day().exAct=Date.now();for(const k in opened)if(!isNaN(k))delete opened[k]}
 else if(key.startsWith('log')){const l=S.log.find(x=>x.id===+key.slice(3));if(l)l.status='hecho'}
 else day().done[key]=Date.now();
 closeEv();addWord(key,mode,extra);save();render()}
let evUrls=[];
function evHistory(list){if(!list.length)return'';
 return`<details><summary>Evidencias (${list.length})</summary>${list.map(e=>{let m='';if(e.blob){const u=URL.createObjectURL(e.blob);evUrls.push(u);const t=e.blob.type;
  m=t.startsWith('video')?`<video class="m" controls playsinline preload="metadata" src="${u}"></video>`:t.startsWith('audio')?`<audio controls src="${u}"></audio>`:`<img class="m" alt="Evidencia" src="${u}">`}
  return`<p><b>${esc(e.label)}</b> <span class="mut">${new Date(e.at).toTimeString().slice(0,5)}</span><br>${esc(e.note)}</p>${m}`}).join('')}</details>`}

/* ========== 5. VISTA HOY ========== */
let tab='hoy',lastPhase='';
function taskList(g){const D=day();return S.tasks[g].map(t=>{const[id,name]=t,done=D.done[id],open=unlocked(id),late=isLate(t),ev=hasEv(id),time=fmt(dueMin(t));
 const info=!open?'🔒 Se desbloquea al completar el ejercicio':`${time}${late?' · ATRASADO. Ejecútalo ya.':''}${done&&D.late?.[id]?' · hecho con retraso':''}${!done&&!ev?' · falta evidencia':''}`;
 return`<div class="task ${done?'done':''}">${done?`<input type="checkbox" aria-label="Desmarcar: ${esc(name)}" data-task="${id}" checked>`:`<button class="sm mic" aria-label="Marcar con mi voz: ${esc(name)}" data-a="evid" data-i="${id}" ${!ev||!open?'disabled':''}>🎙</button>`}<span class="grow"><span class="t">${id.slice(1)}. ${esc(name)}</span><br><span class="${open&&(late||D.late?.[id])?'red':'mut'}">${info}</span></span>${isAm(id)&&open&&!done?`<input type="time" class="tedit" aria-label="Hora de hoy" data-today="${id}" value="${time}">`:''}${open?`<button class="sm sec" data-a="evid" data-i="${id}">${ev?'📎 ✓':'📎'}</button>`:''}</div>`}).join('')}

const opened={};
const clock=s=>pad(Math.floor(s/60))+':'+pad(s%60);
function vEx(){
 const D=day(),R=routine(),n=R.filter((_,i)=>D.ex[i]).length,first=R.findIndex((_,j)=>!D.ex[j]);
 return`<div class="card hero"><h2>Nivel 1 · 60 minutos</h2><p class="mut">${S.times.exS}–${S.times.exE} · ${n}/${R.length} completados.</p></div>
 <details class="card alert"><summary>Reglas para no lesionarme</summary><p>Dolor punzante, tirón o chasquido en ingle, muslo o tendón: <b>paro</b>. No es excusa, es protección.</p><p>Molestia que cambia mi técnica, fatiga que rompe la postura o ahogo inusual: bajo velocidad, rango y repeticiones. Mareo o dolor de pecho: paro y busco ayuda médica.</p><p>No pateo fuerte sin calentar. Si el dolor persiste, voy a un fisioterapeuta.</p></details>`+
 R.map((x,i)=>{const[name,,prep,run,end,avoid]=x.d,open=opened[i]??i===first,left=timers[i]?timers[i].left:x.min*60;
 return`<details class="card" data-ex="${i}" ${open?'open':''}><summary>${D.ex[i]?'✅ ':''}${i+1}. ${name} · ${x.min} min</summary><div class="mut">${x.label}</div>${player4(name)}
 <div class="row"><label class="btn sm sec">🎬 Cargar mi video<input type="file" hidden accept="video/*" data-refup="${esc(name)}"></label><span data-refx="${esc(name)}"></span></div>
 <ol><li><b class="gold">Preparación:</b> ${prep}</li><li><b class="gold">Ejecución controlada:</b> ${run}</li><li><b class="gold">Cierre:</b> ${end}</li></ol><p class="red">⚠ Evitar: ${avoid}</p>
<div class="timer" id="tm${i}">${clock(left)}</div><div class="row"><button class="grow" data-a="timer" data-i="${i}" data-s="${x.min*60}">Iniciar / pausar</button><button class="sec" data-a="evid" data-i="ex${i}">📎 Evidencia${hasEv('ex'+i)?' ✓':''}</button><button data-a="evid" data-i="ex${i}" ${D.ex[i]||!hasEv('ex'+i)?'disabled':''}>🎙 Cumplido</button></div></details>`}).join('')+
 `<button class="full" data-a="exfinish" ${n<R.length?'disabled':''}>Completar Nivel 1</button>
 <form class="card" data-f="skip" data-k="ex"><h3>No lo cumplí</h3><textarea name="why" id="why-ex" required minlength="15" placeholder="Justificación real (mínimo 15 caracteres)"></textarea><button class="full sec">Registrar falla y continuar</button></form>`;
}
let refUrls=[];
async function loadRefs(){
 refUrls.forEach(URL.revokeObjectURL);refUrls=[];
 for(const el of document.querySelectorAll('[data-ref]')){let r;try{r=await idb('ref','get',el.dataset.ref)}catch(e){}
  if(!r||!el.isConnected)continue;const u=URL.createObjectURL(r.blob);refUrls.push(u);
  el.className='vbox ok-v';el.innerHTML=r.blob.type.startsWith('video')?`<video autoplay loop muted playsinline src="${u}"></video>`:`<img alt="Referencia" src="${u}">`;
  const v=el.querySelector('video');if(v){v.muted=true;v.play().catch(()=>{})}
  const x=el.parentElement.querySelector('[data-refx]');if(x)x.innerHTML=`<button class="sm sec" data-a="refdel" data-i="${esc(el.dataset.ref)}">Quitar mi video</button>`}
}
/* Muestra el video solo cuando existe; si no, queda el respaldo */
document.addEventListener('loadeddata',e=>{const b=e.target.closest?.('.vbox');if(b){b.classList.add('ok-v');e.target.muted=true;e.target.play().catch(()=>{})}},true);
const did=b=>S.log.some(l=>l.day===today()&&l.block===b&&l.status==='hecho');
function vEmpresa(b){
 const list=S.log.filter(l=>l.day===today()&&l.block===b);
 return`<div class="card hero"><h2>${NAMES[b]}</h2><p class="mut">${b==='e1'?S.times.e1S+'–'+S.times.e1E:S.times.e2S+' hasta la cena (~'+S.times.dinner+')'} · Reto de 3 meses con mi madre.</p><p class="gold"><b>Ataco ingresos que se repiten cada mes.</b></p></div>
 <form class="card" data-f="log" data-b="${b}"><h3>Registrar acción</h3><textarea id="log-text" name="text" required placeholder="Qué hice o qué voy a hacer"></textarea>
 <select name="cat"><option>Ventas recurrentes</option><option>Estudio de mercado</option><option>Marketing</option><option>Producto / servicio</option><option>Estrategia</option></select>
 <div class="row"><select name="status"><option value="hecho">Ya lo hice (pide evidencia)</option><option value="plan">Lo haré</option></select><input name="min" type="number" min="1" required placeholder="Cantidad"><select name="unit"><option value="1">min</option><option value="60">horas</option></select></div><button class="full">Guardar</button></form>
 <div class="card"><h3>Hoy en este bloque</h3>${list.map(l=>`<div class="task"><span class="grow">${esc(l.text)}<br><span class="mut">${esc(l.cat)} · ${l.min} min · ${l.status==='hecho'?'ejecutado':'pendiente'}</span></span>${l.status==='plan'?`<button class="sm" data-a="evid" data-i="log${l.id}">📎 Evidencia y 🎙</button>`:''}<button class="sm sec" data-a="logdel" data-i="${l.id}">✕</button></div>`).join('')||'<p class="red">Cero acciones. Ataca una ahora.</p>'}</div>
 ${did(b)?(b==='e1'?'<button class="full sec" data-a="flag" data-k="e1">Cerrar Bloque 1</button>':'<button class="full" data-a="dinner">Marcar cena → deberes nocturnos</button>'):`<form class="card alert" data-f="skip" data-k="${b}"><h3>${b==='e1'?'Cerrar':'Ir a cenar'} sin acciones</h3><textarea name="why" id="why-${b}" required minlength="15" placeholder="Justificación real (mínimo 15 caracteres)"></textarea><button class="full sec">Registrar falla y continuar</button></form>`}`;
}
function vClose(){
 const c=day().close,f=(n,l,ph)=>`<label>${l}<textarea name="${n}" required rows="3" placeholder="${ph}">${esc(c[n])}</textarea></label>`;
 return`<form data-f="close"><div class="card hero"><h2>Cierre del día</h2><p class="mut">Verdad completa. Sin maquillaje.</p></div>
 <div class="card"><h3>Fútbol o danza</h3><select name="sport"><option ${c.sport==='Fútbol'?'selected':''}>Fútbol</option><option ${c.sport==='Danza'?'selected':''}>Danza</option><option ${c.sport==='Ambos'?'selected':''}>Ambos</option></select>
 ${f('how','Cómo me fue y qué hice','Mi rendimiento hoy')}${f('flex','¿Fui más flexible?','Qué noté en mi cuerpo')}${f('improve','¿Mejoré o no?','En qué y por qué')}</div>
 <div class="card"><h3>Mente</h3>${f('thought','Qué pensé exactamente','Mis pensamientos del día')}${f('said','Qué hablé exactamente','Mis palabras del día')}</div>
 <div class="card"><h3>Análisis del día</h3>${f('balance','Balance real','Resumen')}${f('worked','Qué funcionó','')}${f('failed','Qué falló','')}${f('adjust','Qué ajusto mañana','Ataco así: ...')}</div><button class="full">Guardar cierre</button></form>`;
}
function vHoy(){
 const p=phase(),n=nowMin(),idx=p==='end'?ORDER.length:ORDER.indexOf(p),fails=S.fails.filter(f=>f.day===today());
 let h=`<div class="steps">${ORDER.map((_,i)=>`<i class="${i<idx?'d':i===idx?'c':''}"></i>`).join('')}</div><p class="mut">${p==='end'?'Día terminado':NAMES[p]}</p>`;
 if(fails.length)h+=`<details class="card alert"><summary>⚠ ${fails.length} falla(s) hoy. Sin excusas: corrige ahora.</summary>${fails.map(f=>`<p>${esc(f.text)}</p>`).join('')}</details>`;
 /* Deberes vencidos: se pueden recuperar, la falla queda registrada */
 const late=['am','md'].filter(g=>ORDER.indexOf(g)<idx&&!allDone(g)&&(g!=='am'||unlocked(S.tasks.am[0][0])));
 const wait=p!=='end'&&p!=='ex'&&!['am','e2','pm','close'].includes(p)&&n<toMin(S.times[START[p]])&&!day().early?.[p];
 const pend=Object.values(S.tasks).flat().filter(t=>!day().done[t[0]]).length;
 h+=`<p class="mut">${pend} deberes pendientes hoy</p><button class="sm sec" data-a="shift" data-i="-15">Adelantar 15 min</button> <button class="sm sec" data-a="shift" data-i="15">Atrasar 15 min</button><p></p>`;
 if(p==='ex')h+=vEx()+`<div class="card"><h3>Después del ejercicio</h3>${taskList('am')}</div>`;
 else if(p==='end')h+=`<div class="card hero"><h2>Jornada cerrada</h2><p>${fails.length?'Mañana ataco las fallas de hoy.':'Cumplí todo. Mañana repito.'}</p></div>`;
 else if(wait){const prev=p==='md'?'Bloque 1 cerrado.':'Nivel anterior terminado.';h+=`<div class="card hero"><h2>${NAMES[p]} · ${S.times[START[p]]}</h2><p>${prev} Se abre a su hora. Me preparo.</p><button class="sec" data-a="early" data-k="${p}">Empezar antes</button></div>`}
 else h+=body(p);
 if(late.length)h+=`<details class="card alert"><summary>Deberes pendientes de bloques anteriores</summary>${late.map(taskList).join('')}</details>`;
 return h;
}
function body(p){
 if(p==='e1'||p==='e2')return vEmpresa(p);
 if(p==='close')return vClose();
 const note=p==='pm'?'Al marcar el facial nocturno, pasas al cierre.':PHRASE[p]();
 return`<div class="card hero"><h2>${NAMES[p]}</h2><p class="mut">${note}</p>${taskList(p)}</div>`;
}

/* ========== 6. MI PROCESO ========== */
let urls=[];
async function vProceso(){
 let items=[],evs=[],wins=[];try{wins=await idb('win','getAll');items=await idb('media','getAll');evs=await idb('evid','getAll')}catch(e){}
 urls.forEach(URL.revokeObjectURL);urls=[];evUrls.forEach(URL.revokeObjectURL);evUrls=[];winUrls.forEach(URL.revokeObjectURL);winUrls=[];
 const days=[...new Set([...items.map(i=>i.day),...evs.map(i=>i.day),...(S.word||[]).map(w=>w.day),...Object.keys(S.days).filter(k=>S.days[k].close.saved)])].sort().reverse();
 return`<form class="card hero" data-f="media"><h2>Mi Proceso</h2><p class="mut">Privado: se guarda solo en este dispositivo.</p><input type="file" name="file" accept="image/*,video/*"><textarea name="note" placeholder="Nota del recuerdo"></textarea><button class="full">Guardar recuerdo</button></form>`+
 days.map(d=>{const c=S.days[d]?.close||{},num=Math.floor((Date.parse(d)-Date.parse(S.cfg.start))/864e5)+1;
 return`<div class="card"><h3 class="gold">${d} · Día ${num}</h3>${items.filter(i=>i.day===d).map(i=>{let m='';if(i.blob){const u=URL.createObjectURL(i.blob);urls.push(u);m=i.blob.type.startsWith('video')?`<video class="m" controls playsinline src="${u}"></video>`:`<img class="m" alt="Recuerdo" src="${u}">`}return`${m}<p>${esc(i.note)} <button class="sm sec" data-a="mdel" data-i="${i.id}">Borrar</button></p>`}).join('')}
 ${evHistory(evs.filter(e=>e.day===d))}${winHistory(d,wins)}
 ${c.saved?`<details><summary>Cierre del día</summary>${[['sport','Disciplina'],['how','Cómo me fue'],['flex','Flexibilidad'],['improve','Mejora'],['thought','Pensé'],['said','Hablé'],['balance','Balance'],['worked','Funcionó'],['failed','Falló'],['adjust','Ajuste']].map(([k,l])=>`<p><b>${l}:</b> ${esc(c[k])}</p>`).join('')}</details>`:''}
 <div class="mut">${S.fails.filter(f=>f.day===d).length} falla(s)</div></div>`}).join('');
}

/* ========== 7. GRÁFICOS (SVG, sin conexión) ========== */
function chart(labels,vals,type,goal){
 const W=340,H=170,max=Math.max(1,goal||0,...vals),x=i=>34+i*(W-40)/vals.length,w=(W-40)/vals.length,y=v=>140-v/max*120;
 let g=[0,.5,1].map(f=>`<line x1="34" x2="${W-6}" y1="${y(max*f)}" y2="${y(max*f)}" stroke="#2a2a31"/><text x="30" y="${y(max*f)+3}" text-anchor="end">${Math.round(max*f)}</text>`).join('');
 g+=type==='line'?`<polyline fill="none" stroke="#FFD600" stroke-width="3" points="${vals.map((v,i)=>`${x(i)+w/2},${y(v)}`).join(' ')}"/>`+vals.map((v,i)=>`<circle cx="${x(i)+w/2}" cy="${y(v)}" r="4" fill="#FFD600"/><text x="${x(i)+w/2}" y="${y(v)-8}" text-anchor="middle">${v}</text>`).join('')
  :vals.map((v,i)=>`<rect x="${x(i)+2}" y="${y(v)}" width="${Math.max(2,w-4)}" height="${140-y(v)}" rx="2" fill="#FFD600"><title>${labels[i]}: ${v}</title></rect>`).join('');
 if(goal)g+=`<line x1="34" x2="${W-6}" y1="${y(goal)}" y2="${y(goal)}" stroke="#4cd97b" stroke-dasharray="5 4"/>`;
 g+=labels.map((l,i)=>labels.length<9||i%2===0?`<text x="${x(i)+w/2}" y="156" text-anchor="middle">${l}</text>`:'').join('');
 return`<svg viewBox="0 0 ${W} ${H}" style="width:100%;font-size:9px;fill:#9a978d">${g}</svg>`;
}
const addMonths=(d,n)=>{const[y,m,dd]=d.split('-').map(Number);return iso(new Date(y,m-1+n,Math.min(dd,28)))};
/* Ingreso recurrente activo durante el mes i del reto */
function mrr(i){const a=addMonths(S.cfg.start,i),b=addMonths(S.cfg.start,i+1);return S.income.filter(r=>r.from<b&&(!r.to||r.to>=b)&&a<=today()).reduce((s,r)=>s+r.amount,0)}
function vDatos(){
 const done=S.log.filter(l=>l.status==='hecho'),t0=Date.parse(today());
 const ds=Array.from({length:14},(_,i)=>new Date(t0-(13-i)*864e5).toISOString().slice(0,10));
 const wk=Array.from({length:13},(_,i)=>{const L=done.filter(l=>Math.floor((Date.parse(l.day)-Date.parse(S.cfg.start))/6048e5)===i);return{n:L.length,h:+(L.reduce((s,l)=>s+l.min,0)/60).toFixed(1)}});
 const months=[0,1,2].map(mrr),cur=S.income.filter(r=>!r.to).reduce((s,r)=>s+r.amount,0),total=done.reduce((s,l)=>s+l.min,0)/60,W=wk.map((_,i)=>'S'+(i+1));
 const started=[0,1,2].filter(i=>addMonths(S.cfg.start,i)<=today()),empty='<p class="mut">Sin datos registrados todavía.</p>';
 const end=addMonths(S.cfg.start,3),left=Math.max(0,Math.ceil((Date.parse(end)-t0)/864e5)),C=esc(S.cfg.cur);
 return wordCard()+`<div class="card hero"><h2>Reto de 3 meses</h2><div class="timer">${C} ${cur}</div><p class="mut" style="text-align:center">recurrente mensual activo · meta ${C} ${S.cfg.goal} · quedan ${left} días</p><p>${total.toFixed(1)} h invertidas · ${done.length} acciones · ${total?C+' '+(cur/total).toFixed(1)+' recurrentes por hora':'sin horas aún'}</p></div>
 <div class="card"><h3>Minutos en empresa (14 días)</h3>${!done.length?empty:chart(ds.map(d=>d.slice(8)),ds.map(d=>done.filter(l=>l.day===d).reduce((s,l)=>s+l.min,0)),'bar')}</div>
 <div class="card"><h3>Horas por semana del reto</h3>${!done.length?empty:chart(W,wk.map(w=>w.h),'bar')}<h3>Acciones por semana</h3>${!done.length?empty:chart(W,wk.map(w=>w.n),'line')}</div>
 <div class="card"><h3>Ingreso recurrente por mes</h3>${!S.income.length||!started.length?empty:chart(started.map(i=>'Mes '+(i+1)),started.map(i=>months[i]),'line',S.cfg.goal)}<p class="mut">Línea verde: meta. Solo aparecen los meses ya iniciados.</p></div>
 <form class="card" data-f="income"><h3>Nuevo ingreso recurrente</h3><input name="name" required placeholder="Cliente o suscripción"><input name="amount" type="number" min="1" step="any" required placeholder="Monto mensual"><label>Se cobra desde<input name="from" type="date" required value="${today()}"></label><button class="full">Agregar</button>
 ${S.income.map(r=>`<div class="task"><span class="grow">${esc(r.name)} · ${C} ${r.amount}/mes<br><span class="mut">desde ${r.from}${r.to?' · cancelado '+r.to:''}</span></span>${r.to?'':`<button type="button" class="sm sec" data-a="cancel" data-i="${r.id}">Cancelado</button>`}<button type="button" class="sm sec" data-a="idel" data-i="${r.id}">✕</button></div>`).join('')}</form>
 <div class="card"><h3>Historial de empresa</h3>${S.log.slice(-40).reverse().map(l=>`<p>${l.day} · ${l.min} min · ${l.status==='hecho'?'✅':'⏳'} ${esc(l.text)}</p>`).join('')||'<p class="mut">Sin registros.</p>'}</div>`;
}

/* ========== 8. VOZ Y ALARMAS ========== */
let rec,player=new Audio(),playUrl;
async function record(){
 if(rec?.state==='recording'){rec.stop();return}
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return toast('Aquí no se puede grabar. Abre la app por https o sube un audio.');
 try{
  const stream=await navigator.mediaDevices.getUserMedia({audio:true}),parts=[];
  rec=new MediaRecorder(stream);rec.ondataavailable=e=>parts.push(e.data);
  rec.onstop=async()=>{stream.getTracks().forEach(t=>t.stop());await addAudio(new Blob(parts,{type:rec.mimeType}),$('#aname')?.value)};
  rec.start();$('#recbtn').textContent='■ Detener y guardar';
 }catch(e){toast('Micrófono bloqueado. Actívalo en los permisos del navegador.')}
}
async function addAudio(blob,name){const id=Date.now();try{await idb('audio','put',{id,blob});S.audios.push({id,name:name||'Mi voz '+(S.audios.length+1)});save();render()}catch(e){toast('No se pudo guardar el audio.')}}
/* Voz en español con tono firme */
const plugin=n=>window.Capacitor?.Plugins?.[n];
function speak(text,volume=1){
 const tts=plugin('TextToSpeech'); /* el WebView de Android no trae speechSynthesis */
 if(tts)return tts.speak({text,lang:'es-ES',pitch:.85,rate:1,volume}).catch(()=>{});
 return new Promise(ok=>{
 if(!window.speechSynthesis)return ok();
 const u=new SpeechSynthesisUtterance(text),es=speechSynthesis.getVoices().filter(v=>v.lang.toLowerCase().startsWith('es'));
 u.voice=es.find(v=>/es[-_](PE|US|419|MX)/i.test(v.lang))||es[0]||null;u.lang=u.voice?.lang||'es-PE';u.pitch=.85;u.rate=1;u.volume=volume;
 const t=setTimeout(ok,20000);u.onend=u.onerror=()=>{clearTimeout(t);ok()};speechSynthesis.speak(u)})}
/* Mi audio grabado si existe; si no, voz del sistema. Resuelve al terminar. */
let sayRun=0,blocked=false;
async function playVoice(id,text){
 const run=sayRun;
 try{const a=id&&await idb('audio','get',+id);
  if(run!==sayRun)return;
  if(a){if(playUrl)URL.revokeObjectURL(playUrl);player.src=playUrl=URL.createObjectURL(a.blob);
   await new Promise((ok,no)=>{const t=setTimeout(done,60000);function done(){clearTimeout(t);player.onended=player.onpause=player.onerror=null;ok()}
    player.play().then(()=>{player.onended=player.onpause=player.onerror=done},e=>{clearTimeout(t);no(e)})});return}
 }catch(e){blocked=true;toast('El navegador bloqueó el audio. Toca "Activar Notificaciones y Voz PNL".')}
 if(run===sayRun)await speak(text);
}
const hush=()=>{sayRun++;player.pause();window.speechSynthesis?.cancel();plugin('TextToSpeech')?.stop().catch(()=>{})};
async function sayAll(list){hush();const run=sayRun;for(const a of list){if(run!==sayRun)return;await playVoice(a.audio,a.text)}}

/* Permiso de notificaciones y desbloqueo de audio (requiere un toque) */
let activated=false;
let nativePerm='default';
const asPerm=d=>d==='granted'||d==='denied'?d:'default';
const permState=()=>plugin('LocalNotifications')?nativePerm:window.Notification?Notification.permission:'unsupported';
async function activate(){
 unlockAudio();hush();
 const silent='data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==';
 player.src=silent;player.play().catch(()=>{});
 speak('Notificaciones y voz activadas. Ataco ahora.');
 activated=true;blocked=false;
 let p=permState();
 const LN=plugin('LocalNotifications');
 if(LN)try{p=nativePerm=asPerm((await LN.requestPermissions()).display);nativeSig='';syncNative()}catch(e){}
 else if(p==='default')try{p=await Notification.requestPermission()}catch(e){}
 if(p==='granted')notify({id:'ok',name:'ATAQUE activado',text:'Te avisaré mientras la app siga abierta.'});
 else toast(p==='denied'?'Notificaciones bloqueadas: permítelas en el candado de la barra de direcciones. La voz sí quedó activa.':'Voz activa. Este navegador no permite notificaciones aquí.');
 banner();
}
const actButton=()=>`<button class="full" data-a="perm">🔔 Activar Notificaciones y Voz PNL</button>`;
function banner(){
 const p=permState(),ok=activated&&!blocked&&p==='granted';
 $('#activate').innerHTML=ok?'':`<div class="card alert">${actButton()}<p class="mut">${p==='denied'?'Notificaciones bloqueadas en el navegador. Permítelas en el candado de la barra de direcciones.':'Tócalo cada vez que abras la app: el navegador exige un toque para dejar sonar la voz.'}</p></div>`;
}
async function notify(a){
 if(permState()!=='granted')return;
 const LN=plugin('LocalNotifications');
 if(LN){try{await LN.schedule({notifications:[{id:1000+Math.floor(Math.random()*1e6),title:a.name,body:a.text}]})}catch(e){}return}
 const o={body:a.text,tag:'ataque-v1-'+a.id,renotify:true,icon:'icon-192.png',requireInteraction:true};
 try{const reg=await navigator.serviceWorker?.getRegistration();if(reg?.active)return await reg.showNotification(a.name,o)}catch(e){}
 try{new Notification(a.name,o)}catch(e){}
}
let ringing;
const SCRIPTS=['Ataco mi objetivo ahora. Ejecuto sin negociar.','Cumplo mi compromiso con mi madre. Hoy construyo ingresos que se repiten cada mes.','Ofrezco, cobro y retengo. Construyo recurrencia durante mis tres meses.','Caigo, corrijo y vuelvo a atacar. Yo no me rindo.','Cuido mi cuerpo con técnica. Entreno fuerte e inteligente.','Ahora me levanto. Siento mis pies en el suelo. Respiro, decido y ataco mi entrenamiento.'];
function seedAlarms(){
 if(S.alarms)return;
 S.alarms=[...ORDER.map(p=>({id:p,link:p,name:NAMES[p],time:'',audio:S.assign[p]||S.assign.all||'',text:PHRASE[p](),on:true})),
  ...Object.values(S.tasks).flat().map(([id,n])=>({id,link:id,name:n,time:'',audio:'',text:`Ejecuto ahora: ${n}. Cumplo mi palabra.`,on:true}))];
}
const taskOf=id=>Object.values(S.tasks).flat().find(t=>t[0]===id);
const isPhase=a=>ORDER.includes(a.link);
function alarmMin(a){if(a.time)return toMin(a.time);const t=!isPhase(a)&&taskOf(a.link);if(t)return dueMin(t);
 if(a.link==='am'&&day().flags.ex)return day().exEnd??toMin(S.times.amS);
 return isPhase(a)?toMin(S.times[START[a.link]]):null}
const alarmTime=a=>{const m=alarmMin(a);return m==null?'':fmt(m)};
/* Solo cuenta lo cumplido con evidencia; justificar un salto no apaga el aviso */
function resolved(a){const D=day(),l=a.link;
 if(!l)return!!D.done[a.id];
 if(l==='ex')return!!D.flags.ex;
 if(l==='e1'||l==='e2')return did(l);
 if(l==='close')return!!D.close.saved;
 return isPhase(a)?allDone(l):!!D.done[l]}
const lockedAlarm=a=>a.link==='am'?!(day().flags.ex||day().flags.exFail):!!taskOf(a.link)&&!unlocked(a.link);
const NAG=6e5;

/* Despertador: Web Audio con volumen escalonado */
let actx,wake;
function unlockAudio(){try{actx??=new(window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume()}catch(e){}}
document.addEventListener('pointerdown',unlockAudio,true);
const LEVEL=s=>Math.min(1,.15+Math.floor(s/15)*.15); /* sube cada 15 s, máximo a los 90 s */
async function startWake(a){
 stopWake();unlockAudio();
 const w=wake={t0:Date.now(),gain:null,src:null,timer:0,tick:0};
 const id=+a.audio||S.audios.at(-1)?.id;let buf=null;
 if(actx){w.gain=actx.createGain();w.gain.gain.value=LEVEL(0);w.gain.connect(actx.destination);
  try{const rec_=id&&await idb('audio','get',id);if(rec_)buf=await actx.decodeAudioData(await rec_.blob.arrayBuffer())}catch(e){}}
 if(wake!==w)return;
 if(buf){w.src=actx.createBufferSource();w.src.buffer=buf;w.src.loop=true;w.src.connect(w.gain);w.src.start()}
 const pulse=()=>{const lv=LEVEL((Date.now()-w.t0)/1000);
  w.gain?.gain.linearRampToValueAtTime(lv,actx.currentTime+1);
  const el=$('#wlevel');if(el)el.textContent=actx?.state==='running'?`Volumen ${Math.round(lv*100)}%`:'Toca la pantalla para activar el sonido';
  if(!buf){
   if(actx&&w.tick%2===0){const o=actx.createOscillator();o.type='square';o.frequency.value=880;o.connect(w.gain);o.start();o.stop(actx.currentTime+.35)}
   if(w.tick%8===1){hush();speak(a.text,lv)}}
  w.tick++;navigator.vibrate?.(500)};
 pulse();w.timer=setInterval(pulse,1500);
}
function stopWake(){if(!wake)return;clearInterval(wake.timer);try{wake.src?.stop()}catch(e){}wake.gain?.disconnect();wake=null;navigator.vibrate?.(0)}

function ring(a,test,all=[a]){
 hush();stopWake();
 const isWake=a.link==='ex'&&(test||!day().exStarted);
 ringing={a,test,isWake};
 const target=test?'':`<button class="full" data-a="goev">${a.link&&isPhase(a)?'Ir a cumplirlo':'Subir evidencia y cumplir'}</button>`;
 $('#alarm').innerHTML=`<div class="card hero"><h2 class="gold">${esc(a.name)}</h2><p style="font-size:20px">${esc(a.text)}</p>`+(all.length>1?`<p class="mut">También pendiente: ${all.filter(x=>x!==a).map(x=>esc(x.name)).join(' · ')}</p>`:'')+(isWake?
  `<p class="mut" id="wlevel"></p><button class="full hold" id="hold">MANTÉN PULSADO 3 s: INICIO EL EJERCICIO</button>${test?'<button class="full sec" data-a="ack">Cerrar prueba</button>':''}`:
  `${target}<button class="full sec" data-a="replay">Escuchar</button><button class="full sec" data-a="${test?'ack':'snooze'}">${test?'Cerrar prueba':'Silenciar 10 min (queda como falla)'}</button>`)+'</div>';
 $('#alarm').className='on';
 if(isWake){if(!test){S.waking=today();save()}startWake(a);bindHold($('#hold'),3000,()=>{stopAlarm();if(ringing.test)return;
  const D=day();D.exStarted=D.exAct=Date.now();S.waking='';tab='hoy';save();render()})}
 else{sayAll([a,...all.filter(x=>x!==a)]);navigator.vibrate?.([400,200,400])}
 if(!test)all.forEach(notify);
}
function bindHold(b,ms,done){
 let t=0;
 const start=e=>{e.preventDefault();if(t)return;b.classList.add('on');t=setTimeout(done,ms)};
 const end=()=>{clearTimeout(t);t=0;b.classList.remove('on')};
 b.addEventListener('pointerdown',start);for(const n of['pointerup','pointerleave','pointercancel'])b.addEventListener(n,end);
 b.addEventListener('keydown',e=>{if(!e.repeat&&(e.key==='Enter'||e.key===' '))start(e)});b.addEventListener('keyup',end);
 b.addEventListener('contextmenu',e=>e.preventDefault());
}
const stopAlarm=()=>{stopWake();hush();$('#alarm').className=''};
function rollover(){
 const k=today();if(S.lastDay===k)return false;
 stopAlarm();closeEv();
 (S.alarms||[]).forEach(a=>{a.on=true;delete a.off});
 for(const x in timers)delete timers[x];for(const x in opened)delete opened[x];
 S.lastDay=k;S.nag={};S.waking='';save();return true;
}
function checkAlarms(){
 if(rollover())render();
 const now=Date.now(),n=nowMin(),N=S.nag??={};let changed=false;
 for(const a of S.alarms)if(!a.on&&!resolved(a)&&now-(a.off||0)>=NAG){a.on=true;delete a.off;changed=true}
 if(changed){save();if(tab==='ajustes'&&!/TEXTAREA|INPUT|SELECT/.test(document.activeElement?.tagName))render()}
 const open=!!$('#alarm').className;
 if((open&&(ringing.isWake||ringing.test))||rec?.state==='recording'||voice)return;
 const D=day(),training=Object.values(timers).some(t=>t.end)||now-(D.exAct||0)<NAG;
 const due=S.alarms.filter(a=>{const s=alarmMin(a);
  return a.on&&s!=null&&n>=s&&!resolved(a)&&!lockedAlarm(a)&&!(a.link==='ex'&&training)&&now-(N[a.id]||0)>=NAG});
 const wakeAl=S.alarms.find(a=>a.link==='ex');
 if(!open&&S.waking===today()&&wakeAl&&!D.exStarted&&!D.flags.ex){N.ex=now;save();return ring(wakeAl)}
 if(!due.length)return;
 /* si hay tareas concretas, no repito el aviso general de su bloque */
 const list=due.filter(a=>!(S.tasks[a.link]&&due.some(x=>S.tasks[a.link].some(t=>t[0]===x.link))));
 const first=list.find(a=>a.link==='ex')||list[0];
 if($('#evmodal').className&&now-evAt<NAG&&!(first.link==='ex'&&!D.exStarted))return;
 due.forEach(a=>N[a.id]=now);save();ring(first,false,list);
}
const voiceOpts=v=>`<option value="">Voz del sistema</option>`+S.audios.map(a=>`<option value="${a.id}" ${+v===a.id?'selected':''}>${esc(a.name)}</option>`).join('');
function vAlarms(){
 return`<div class="card"><h3>Alarmas</h3><p class="mut">Hora vacía = sigue el horario de la app. Pendientes: se repiten cada 10 min. A las 00:00 todas se reactivan. La de «Ejercicio» es el despertador (sin audio elegido usa mi última grabación).</p>${S.alarms.map(a=>`<details class="task" style="display:block" data-al="${a.id}" ${opened['a'+a.id]?'open':''}><summary>${a.on?'🔔':'🔕'} ${alarmTime(a)||'sin hora'} · ${esc(a.name)}</summary>
 <label class="row"><input type="checkbox" data-al-f="on" data-id="${a.id}" ${a.on?'checked':''}> Activada</label>${resolved(a)?'<p class="ok">Cumplido hoy.</p>':'<p class="mut">Sin cumplir: si la apago, vuelve en 10 min.</p>'}
 ${a.link?'':`<button class="sm" data-a="evid" data-i="${a.id}">📎 Evidencia y cumplido</button>`}
 <label>Nombre<input data-al-f="name" data-id="${a.id}" value="${esc(a.name)}"></label>
 <label>Hora propia<input type="time" data-al-f="time" data-id="${a.id}" value="${a.time}"></label>
 <label>Audio<select data-al-f="audio" data-id="${a.id}">${voiceOpts(a.audio)}</select></label>
 <label>Guion para grabar o para la voz del sistema<textarea data-al-f="text" data-id="${a.id}">${esc(a.text)}</textarea></label>
 <select data-al-f="text" data-id="${a.id}"><option value="">Usar un guion sugerido…</option>${SCRIPTS.map(t=>`<option>${t}</option>`).join('')}</select>
 <button class="sm" data-a="test" data-i="${a.id}">Probar ahora</button> ${a.link?'':`<button class="sm sec" data-a="aldel" data-i="${a.id}">Eliminar</button>`}</details>`).join('')}<button class="full sec" data-a="aladd">+ Nueva alarma</button></div>`;
}

/* ========== APK: notificaciones nativas (solo dentro de Capacitor) ========== */
let nativeSig='',nativeTimer;
function syncNative(){
 const LN=window.Capacitor?.Plugins?.LocalNotifications;if(!LN)return;
 clearTimeout(nativeTimer);
 nativeTimer=setTimeout(async()=>{
  const list=(S.alarms||[]).filter(a=>alarmTime(a)).map((a,i)=>{const[hour,minute]=alarmTime(a).split(':').map(Number);return{id:i+1,title:a.name,body:a.text,schedule:{on:{hour,minute},allowWhileIdle:true}}});
  const sig=JSON.stringify(list);if(sig===nativeSig)return;
  try{
   if((await LN.requestPermissions()).display!=='granted')return;
   const p=await LN.getPending();if(p.notifications.length)await LN.cancel({notifications:p.notifications.map(n=>({id:n.id}))});
   if(list.length)await LN.schedule({notifications:list});
   nativeSig=sig;
  }catch(e){toast('No se pudieron programar las notificaciones.')}
 },800);
}

/* ========== PWA: estado e instalación ========== */
let swError='',installEvent=null;
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
async function pwaStatus(){
 const el=$('#pwa');if(!el)return;
 const apk=!!window.Capacitor;let sw='No disponible: abre la app por https o localhost',ok=false;
 if(apk){sw='No se usa dentro del APK';ok=true}
 else if(swError)sw='Error al registrar: '+swError;
 else if('serviceWorker'in navigator){const r=await navigator.serviceWorker.getRegistration('./');
  if(r?.active){ok=true;sw=navigator.serviceWorker.controller?'Activo':'Activo (recarga una vez para que controle la página)'}else sw=r?'Instalándose…':'Sin registrar'}
 const app=apk?'Sí, como APK':standalone()?'Sí, en modo standalone':'No: abierta en el navegador';
 el.innerHTML=`<h3>Estado de la app</h3><p class="${ok?'ok':'red'}">${ok?'●':'○'} Service Worker: ${esc(sw)}</p><p class="${apk||standalone()?'ok':'mut'}">${apk||standalone()?'●':'○'} Instalada: ${app}</p>`+
 (installEvent?'<button class="full" data-a="install">📲 Instalar app</button>':apk||standalone()?'':'<p class="mut">Para instalar en Android: Chrome → menú ⋮ → «Instalar app» o «Añadir a pantalla de inicio».</p>');
}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;pwaStatus()});
addEventListener('appinstalled',()=>{installEvent=null;toast('App instalada. Ábrela desde su ícono.');pwaStatus()});
matchMedia('(display-mode: standalone)').addEventListener('change',()=>pwaStatus());

/* ========== 9. AJUSTES ========== */
const TL={exS:'Inicio ejercicio',exE:'Fin ejercicio',amS:'Inicio mañana',amE:'Límite mañana',e1S:'Inicio Empresa 1',e1E:'Fin Empresa 1',mdS:'Inicio mediodía',mdE:'Fin mediodía',e2S:'Inicio Empresa 2',dinner:'Cena aproximada',closeS:'Cierre del día',restS:'Descanso final'};
function vAjustes(){
 return`<div class="card" id="pwa"></div><div class="card hero"><h2>Mi voz</h2><input id="aname" data-nodraft placeholder="Nombre del audio"><button id="recbtn" class="full" data-a="rec">● Grabar con micrófono</button><label class="mut">O sube un audio<input type="file" accept="audio/*" id="afile"></label>
 ${S.audios.map(a=>`<div class="task"><span class="grow">${esc(a.name)}</span><button class="sm" data-a="aplay" data-i="${a.id}">▶</button><button class="sm sec" data-a="adel" data-i="${a.id}">✕</button></div>`).join('')}</div>
 <details class="card"><summary>Guiones sugeridos para grabar</summary>${SCRIPTS.map(t=>`<p>“${t}”</p>`).join('')}</details>
 ${vAlarms()}
 <div class="card alert"><h3>Permisos en el celular</h3><p>Las alarmas suenan <b>solo con la app abierta y en pantalla</b>. Toca la pantalla una vez al abrirla, sube el volumen y quita el modo silencio. Para despertarte, pon además una alarma en el reloj del teléfono.</p>${actButton()} <button class="sec" data-a="wake">Mantener pantalla encendida</button></div>
 <form class="card" data-f="times" onsubmit="return false"><h3>Horarios</h3>${Object.entries(TL).map(([k,l])=>`<label>${l}<input type="time" name="${k}" value="${S.times[k]}" required></label>`).join('')}
 <h3>Deberes</h3>${Object.values(S.tasks).flat().map(([id,n,t])=>`<div class="row"><b>${id.slice(1)}</b><input class="grow" name="n_${id}" value="${esc(n)}" required><input style="width:120px" type="time" name="t_${id}" value="${t}" required></div>`).join('')}<p class="mut">Los cambios se guardan solos.</p></form>
 <form class="card" data-f="cfg"><h3>Reto</h3><label>Inicio<input type="date" name="start" value="${S.cfg.start}" required></label><label>Meta mensual recurrente<input type="number" name="goal" value="${S.cfg.goal}" min="1" required></label><label>Moneda<input name="cur" value="${esc(S.cfg.cur)}"></label><label>Frases<select name="gen"><option value="a">En femenino</option><option value="o" ${S.cfg.gen==='o'?'selected':''}>En masculino</option></select></label><button class="full">Guardar</button></form>
 <div class="card"><h3>Respaldo</h3><p class="mut">Incluye registros y horarios. No incluye audios, fotos ni videos.</p><button data-a="export">Descargar respaldo</button><label class="mut">Restaurar<input type="file" accept=".json" id="import"></label></div>`;
}

/* ========== 10. RENDER Y EVENTOS ========== */
async function render(){
 rollover();audit();banner();
 const y=scrollY;
 $('#sub').textContent=new Date().toLocaleDateString('es',{weekday:'long',day:'numeric',month:'long'})+' · '+new Date().toTimeString().slice(0,5);
 $('#nav').innerHTML=[['hoy','⚡ Hoy'],['proceso','📸 Mi Proceso'],['datos','📈 Gráficos'],['ajustes','⚙ Ajustes']].map(([k,l])=>`<button class="${tab===k?'on':''}" data-a="tab" data-k="${k}">${l}</button>`).join('');
 const t=tab,h=t==='hoy'?vHoy():t==='proceso'?await vProceso():t==='datos'?vDatos():vAjustes();
 if(t!==tab)return;
 $('#view').innerHTML=h;restoreDrafts();loadRefs();pwaStatus();lastPhase=t+today()+phase();scrollTo(0,y);
}
/* Borradores: lo escrito sobrevive a redibujos y recargas */
const dkey=el=>{const f=el.closest('form')?.dataset.f;return(f==='close'||f==='log'||f==='skip')&&el.name?today()+f+(el.closest('form').dataset.b||el.closest('form').dataset.k||'')+el.name:null};
function restoreDrafts(){document.querySelectorAll('#view textarea,#view form input').forEach(el=>{const k=dkey(el);if(k&&S.drafts?.[k]!=null)el.value=S.drafts[k]})}
document.addEventListener('input',e=>{const k=dkey(e.target);if(k){(S.drafts??={})[k]=e.target.value;save()}});
const clearDrafts=p=>{for(const k in S.drafts)if(k.startsWith(today()+p))delete S.drafts[k]};
document.addEventListener('toggle',e=>{const d=e.target.dataset;if(d.ex!=null)opened[d.ex]=e.target.open;if(d.al)opened['a'+d.al]=e.target.open},true);
/* Temporizadores basados en reloj real */
const timers={};
setInterval(()=>{for(const i in timers){const t=timers[i];if(!t.end)continue;t.left=Math.max(0,Math.round((t.end-Date.now())/1000));
 const el=$('#tm'+i);if(el)el.textContent=clock(t.left);
 if(!t.left){t.end=0;navigator.vibrate?.(500);speak('Tiempo cumplido. Marco y ataco el siguiente.')}}},500);

let wl;
const A={
 tab:e=>{tab=e.k;scrollTo(0,0)},
 timer:e=>{day().exAct=day().exStarted=Date.now();save();const t=timers[e.i]??={left:+e.s,end:0};if(t.end)t.end=0;else{if(!t.left)t.left=+e.s;t.end=Date.now()+t.left*1000}return false},
 exfinish:()=>{const D=day();D.flags.ex=1;delete D.flags.exFail;D.exEnd=nowMin();toast('Nivel 1 conquistado.')},
 flag:e=>{day().flags[e.k]=1},
 early:e=>{(day().early??={})[e.k]=1},
 dinner:()=>{day().flags.dinner=1},
 shift:e=>{const mv=t=>{const m=Math.min(1439,Math.max(0,toMin(t)+ +e.i));return pad(Math.floor(m/60))+':'+pad(m%60)},now=nowMin();
  for(const k in S.times)if(toMin(S.times[k])>now)S.times[k]=mv(S.times[k]);
  Object.values(S.tasks).flat().forEach(t=>{if(toMin(t[2])>now)t[2]=mv(t[2])});toast('Horarios por venir movidos '+e.i+' min (quedan así hasta que los cambies).')},
 refdel:async e=>{await idb('ref','delete',e.i)},
 aladd:()=>{const id='c'+Date.now();S.alarms.push({id,link:'',name:'Mi alarma',time:'12:00',audio:'',text:SCRIPTS[0],on:true});opened['a'+id]=true},
 aldel:e=>{S.alarms=S.alarms.filter(a=>a.id!==e.i)},
 logdel:e=>{S.log=S.log.filter(l=>l.id!==+e.i)},
 cancel:e=>{S.income.find(r=>r.id===+e.i).to=today()},
 idel:e=>{S.income=S.income.filter(r=>r.id!==+e.i)},
 mdel:async e=>{await idb('media','delete',+e.i)},
 rec:()=>{record();return false},
 aplay:e=>{playVoice(e.i,'');return false},
 adel:async e=>{await idb('audio','delete',+e.i);S.audios=S.audios.filter(a=>a.id!==+e.i);S.alarms.forEach(a=>{if(+a.audio===+e.i)a.audio=''})},
 evid:e=>{openEv(e.i);return false},
 evsave:async()=>{await saveEv();return false},
 voice:()=>{startVoice();return false},
 evclose:()=>{closeEv()},
 goev:()=>{const a=ringing.a;stopAlarm();tab=a.link&&!taskOf(a.link)?'hoy':tab;if(!a.link||taskOf(a.link))openEv(a.link||a.id);else render();return false},
 test:e=>{unlockAudio();ring(S.alarms.find(a=>a.id===e.i),true);return false},
 ack:()=>{stopAlarm();return false},
 replay:()=>{hush();playVoice(ringing.a.audio,ringing.a.text);return false},
 snooze:()=>{stopAlarm();const a=ringing.a;(S.nag??={})[a.id]=Date.now();fail('snz'+a.id,'Silencié sin cumplir: '+a.name)},
 perm:async()=>{await activate();return false},
 install:async()=>{const e=installEvent;if(!e)return false;installEvent=null;e.prompt();await e.userChoice;pwaStatus();return false},
 wake:async()=>{try{wl=await navigator.wakeLock.request('screen');toast('Pantalla activa mientras la app esté visible.')}catch(e){toast('No disponible en este navegador.')}return false},
 export:()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='ataque-respaldo-'+today()+'.json';a.click();return false}
};
document.addEventListener('click',async ev=>{
 const el=ev.target.closest('[data-a]');if(!el)return;
 const r=await A[el.dataset.a]({...el.dataset,el});
 if(r!==false){save();render()}
});
document.addEventListener('change',async ev=>{
 const el=ev.target;
 if(el.dataset.task){const D=day();const id=el.dataset.task;delete D.done[id];delete D.late?.[id];dropWord(id);save();render()}
 else if(el.dataset.today){if(el.value){(day().t??={})[el.dataset.today]=el.value;save();render()}}
 else if(el.dataset.alF){const a=S.alarms.find(x=>x.id===el.dataset.id),k=el.dataset.alF;if(k==='text'&&!el.value)return;a[k]=k==='on'?el.checked:el.value;if(k==='on'){if(el.checked)delete a.off;else{a.off=Date.now();if(!resolved(a))toast('Sin cumplir: vuelve a activarse en 10 min.')}}save();render()}
 else if(el.dataset.refup&&el.files[0]){const file=el.files[0];if(!file.type.startsWith('video'))return toast('Elige un archivo de video.');if(file.size>50e6)return toast('Máximo 50 MB.');try{await idb('ref','put',{id:el.dataset.refup,blob:file});render()}catch(e){toast('No se pudo guardar.')}}
 else if(el.closest('form')?.dataset.f==='times'&&el.value.trim()){const n=el.name;if(n in TL)S.times[n]=el.value;else{const t=taskOf(n.slice(2)),i=n[0]==='n'?1:2,a=S.alarms.find(x=>x.link===t[0]);if(i===1&&a&&a.name===t[1])a.name=el.value;t[i]=el.value}save();toast('Guardado.')}
 else if(el.id==='afile'&&el.files[0])addAudio(el.files[0],$('#aname').value||el.files[0].name);
 else if(el.id==='import'&&el.files[0]){try{const d=JSON.parse(await el.files[0].text());if(!d.times||!d.days)throw 0;localStorage.setItem(KEY,JSON.stringify(d));location.reload()}catch(e){toast('Archivo de respaldo inválido.')}}
});
document.addEventListener('submit',async ev=>{
 ev.preventDefault();const f=ev.target,v=Object.fromEntries(new FormData(f)),k=f.dataset.f;
 if(k==='times')return;
 if(k==='skip'){const w=v.why.trim(),b=f.dataset.k;if(w.length<15)return toast('Justificación demasiado corta.');
  fail(b+'skip',`Salté ${NAMES[b]}. Justificación: ${w}`);day().flags[b==='ex'?'exFail':b==='e2'?'dinner':b]=1;clearDrafts('skip'+b)}
 let ask='';
 if(k==='log'){const id=Date.now();S.log.push({id,day:today(),block:f.dataset.b,text:v.text,cat:v.cat,status:'plan',min:Math.round(v.min*v.unit)});clearDrafts('log');if(v.status==='hecho')ask='log'+id}
 if(k==='close'){try{await putEv('close',null,Object.values(v).join(' | '))}catch(e){return toast('No se pudo guardar el registro.')}day().close={...v,saved:Date.now()};clearDrafts('close')}
 if(k==='income')S.income.push({id:Date.now(),name:v.name,amount:+v.amount,from:v.from});
 if(k==='cfg')Object.assign(S.cfg,v,{goal:+v.goal});
 if(k==='media'){const file=v.file?.size?v.file:null;if(!file&&!v.note)return toast('Agrega una foto, video o nota.');
  if(file&&file.size>50e6)return toast('Máximo 50 MB. Graba un video más corto.');
  try{await idb('media','put',{id:Date.now(),day:today(),note:v.note,blob:file})}catch(e){return toast('No se pudo guardar: sin espacio.')}}
 save();render();if(ask)openEv(ask);
});
/* Refresco: solo redibuja si cambió la fase, para no borrar lo que escribo */
setInterval(()=>{checkAlarms();audit();
 const typing=/TEXTAREA|INPUT|SELECT/.test(document.activeElement?.tagName);
 if(tab==='hoy'&&lastPhase!==tab+today()+phase()&&!typing)render()},10000);
navigator.storage?.persist?.();
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkAlarms()});
if('serviceWorker'in navigator&&!window.Capacitor&&location.protocol.startsWith('http')){
 navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(pwaStatus,e=>{swError=e.message;pwaStatus()});
 navigator.serviceWorker.addEventListener('controllerchange',()=>pwaStatus());
}
(async()=>{
 try{await migrate()}catch(e){}
 S=loadState(DEF);
 try{await loadEv()}catch(e){toast('No se pudo abrir el almacenamiento de evidencias.')}
 seedAlarms();try{const LN=plugin('LocalNotifications');if(LN)nativePerm=asPerm((await LN.checkPermissions()).display)}catch(e){}
 save();await render();setTimeout(checkAlarms,800);
})();
