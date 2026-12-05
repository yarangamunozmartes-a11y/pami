'use strict';
/* ========== GUÍAS DE 2 FASES (respaldo cuando no hay video) ==========
   Cada postura, en un lienzo de 120x120 (suelo y=108):
   cabeza, hombros, cadera, rodillaA, pieA, rodillaB, pieB, codoA, manoA, codoB, manoB
   A = lado en dorado (el que trabaja), B = lado en blanco. */
const STAND='60,18 60,32 60,64 62,86 62,106 56,86 54,106 63,48 66,62 55,48 53,62';
const FRONT='60,18 60,32 60,64 66,86 68,106 54,86 52,106 74,46 78,62 46,46 42,62';
const PLANKE='22,66 33,72 66,82 86,90 106,102 84,92 103,104 34,102 50,102 30,102 46,104';
const PLANKH='24,52 34,61 66,75 86,87 106,101 84,89 102,104 35,82 36,104 31,82 31,104';
const SUPINE='20,96 32,100 62,102 78,76 92,102 74,78 86,104 46,104 60,105 42,105 54,106';
/* nombre: [inicio, ejecución, vista, accesorio, rodilla, cadera, espalda, apoyo] */
const G={
'Trote progresivo':[STAND,'66,18 64,32 60,62 78,72 70,92 50,86 36,92 52,44 62,48 76,46 82,34','lat','',
 'Sube a media altura, sin pasar la cadera','Flexión suave, unos 45°','Alta, apenas inclinada adelante','Antepié, justo bajo la cadera'],
'Saltos de tijera suaves':[FRONT,'60,16 60,30 60,62 74,84 86,106 46,84 34,106 78,22 68,6 42,22 52,6','fro','',
 'Suave, nunca bloqueada','Piernas abren algo más que los hombros','Vertical, abdomen firme','Caigo en la punta y luego talón'],
'Marcha con rodillas arriba':[STAND,'60,18 60,32 60,64 84,64 84,86 58,86 58,106 48,44 56,34 72,46 80,34','lat','hipline',
 'A la altura de la cadera','90°','Recta, sin echarme atrás','Pie de apoyo completo y firme'],
'Caminata de oruga':['62,22 60,36 52,64 60,86 58,106 56,86 52,106 70,52 76,66 66,52 70,66',PLANKH,'lat','',
 'Algo flexionada al bajar','Pasa de flexionada a alineada','Plana en plancha, sin hundirse','Manos bajo hombros, puntas de pies'],
'Rotaciones de cadera 90/90':['60,32 60,46 58,88 90,98 78,106 36,96 20,106 46,66 36,86 74,66 84,86','60,32 60,46 62,88 84,96 100,106 30,98 42,106 46,66 36,86 74,66 84,86','fro','',
 'Ambas a 90°','Las rodillas giran de un lado al otro','Erguida, pecho arriba','Manos atrás; talones no se arrastran'],
'Balanceo de aductores (ingle)':['34,54 42,64 66,76 62,102 82,104 88,90 108,106 42,84 42,104 46,84 48,104','48,66 56,76 82,86 62,102 82,104 98,96 110,106 46,90 38,104 52,90 46,104','lat','',
 'Apoyada a 90°; la otra extendida','Va atrás hacia los talones','Neutra, sin redondear','Pie extendido plano al costado'],
'Puente de glúteo con pasos':[SUPINE,'20,98 32,98 62,78 86,76 100,104 82,78 94,106 46,104 60,105 42,105 54,106','lat','',
 'Cerca de 90°; se abre al alejar talones','Sube hasta alinear hombros y rodillas','Lumbar sin arquear','Talones y hombros en el suelo'],
'Balanceos de pierna progresivos':['58,18 58,32 58,64 60,86 62,106 54,86 40,104 74,40 92,38 56,48 54,64','56,18 58,32 60,64 86,60 104,48 58,86 60,106 74,40 92,38 50,48 42,60','lat','wall',
 'Casi extendida, sin bloquear','Va de atrás hacia adelante, progresivo','Vertical, no se arquea','Pie de apoyo plano; mano en pared'],
'Patada progresiva sin balón':['62,18 60,32 54,64 48,86 28,92 66,86 68,106 72,44 86,50 48,44 36,52','52,20 56,33 60,64 82,72 100,84 62,86 64,106 70,44 84,36 44,46 34,56','lat','',
 'Flexionada atrás; se extiende al golpear','Abre atrás y cierra adelante, sin forzar','Leve inclinación, estable','Pie de apoyo firme, rodilla suave'],
'Aductor isométrico':[SUPINE,SUPINE,'lat','cushion',
 'Flexionadas; aprieto el cojín 10 s','Quieta en el suelo; trabaja la ingle','Apoyada, respirando','Pies planos al suelo'],
'Skipping con cambios de ritmo':['64,20 62,34 58,64 76,76 70,94 56,86 54,106 50,46 58,52 74,48 80,36','66,20 62,34 58,64 60,86 62,106 82,66 78,88 76,48 82,36 48,46 40,56','lat','',
 'Alterna, subiendo casi a la cadera','45° a 80° según el ritmo','Ligeramente adelante','Antepié, contacto corto'],
'Desplazamientos laterales':['60,32 60,44 60,70 78,86 80,106 42,86 40,106 78,56 70,66 42,56 50,66','78,40 76,52 70,76 92,86 94,106 46,90 26,106 88,76 96,104 58,64 52,76','fro','',
 'Flexionada y en línea con el pie','Baja, hacia atrás','Recta e inclinada, pecho al frente','Pies paralelos, sin cruzarlos'],
'Escalera imaginaria':['60,22 60,36 60,66 68,86 66,104 52,86 54,104 76,50 78,62 44,50 42,62','60,22 60,36 60,66 80,84 82,104 40,84 38,104 76,48 70,36 44,50 42,62','fro','ladder',
 'Semiflexionada todo el tiempo','Estable, rebote corto','Erguida, mirada al frente','Puntas: dentro, dentro, fuera, fuera'],
'Aceleración y frenada':['86,46 76,54 50,72 72,86 66,106 40,92 22,106 76,76 90,82 62,52 48,46','54,24 56,38 48,68 74,80 80,106 42,90 24,104 72,48 84,42 44,52 34,62','lat','',
 'Flexionada al frenar, nunca recta','Baja y atrás para frenar','Inclinada al salir; erguida al frenar','Freno en 3 apoyos, pie entero'],
'Zigzag con conducción':['58,24 58,38 56,66 68,86 66,106 48,86 42,106 70,52 80,60 46,52 38,62','70,30 66,44 56,68 78,84 84,104 46,88 32,106 80,56 90,62 52,56 44,68','lat','ball',
 'Flexionada al cambiar de dirección','Baja, gira con el cuerpo','Inclinada hacia donde voy','Despego el pie antes de girar'],
'Saltos de patinador':['42,30 44,42 42,68 36,88 34,106 58,84 70,92 58,52 70,56 34,54 28,66','78,30 76,42 78,68 84,88 86,106 62,84 50,92 86,54 92,66 62,52 50,56','fro','',
 'Alineada con el pie al caer','Flexionada, absorbe el salto','Inclinada, pecho firme','Una pierna; estabilizo 1 s'],
'Ondas corporales':['64,20 58,34 64,64 66,86 62,106 58,86 54,106 50,48 54,62 46,48 48,62','54,22 62,34 54,64 66,84 62,106 60,84 54,106 74,46 78,60 70,48 72,62','lat','',
 'Suelta, acompaña la onda','Va adelante y atrás','Ondula de cabeza a cadera','Pies completos, sin despegar'],
'Aislamientos de cadera y hombros':['60,18 60,32 50,64 62,84 70,106 44,86 48,106 80,40 94,34 40,40 26,34','60,18 60,32 72,64 76,86 72,106 56,84 50,106 80,36 94,28 40,44 26,42','fro','',
 'Blanda, no bloqueada','Se desplaza de lado a lado','Hombros quietos al mover cadera','Pies al ancho de la cadera'],
'Pasos cruzados con giro':[FRONT,'60,18 60,32 60,64 48,84 40,106 68,86 76,104 82,34 96,26 38,34 24,26','fro','turn',
 'Algo flexionada al girar','Cruza y gira junto con los hombros','Eje vertical, mirada a un punto','Giro sobre el antepié'],
'Relevé con brazos':[FRONT,'60,12 60,26 60,58 63,80 64,100 57,80 56,100 82,18 70,3 38,18 50,3','fro','toes',
 'Extendida sin bloquear','Neutra','Columna larga','Subo en puntas, tobillos rectos'],
'Plancha frontal':['22,92 33,94 66,98 86,102 106,104 84,102 102,105 34,106 50,106 30,106 46,106',PLANKE,'lat','line',
 'Extendida (o apoyada si hace falta)','En línea: hombro, cadera, tobillo','Plana; aprieto abdomen y glúteos','Antebrazos con codo bajo hombro'],
'Crunch controlado':[SUPINE,'32,80 42,88 62,102 78,76 92,102 74,78 86,104 52,82 36,78 50,86 34,82','lat','',
 'Flexionada, fija','Quieta en el suelo','Solo suben los hombros','Pies planos; cuello sin jalar'],
'Dead bug':['20,96 32,100 62,102 62,76 84,76 66,78 88,80 32,82 32,64 38,82 38,64','20,96 32,100 62,102 62,76 84,76 86,94 108,96 32,82 32,64 18,86 6,90','lat','',
 'Una a 90°; la otra se extiende','Abre al extender la pierna','Lumbar pegada al suelo','Espalda; talón no toca el suelo'],
'Escaladores controlados':[PLANKH,'24,52 34,61 66,73 52,86 62,100 86,87 106,101 35,82 36,104 31,82 31,104','lat','',
 'Una viene hacia el pecho','Estable, sin subir','Plana','Manos bajo hombros'],
'Plancha lateral':['24,86 34,92 64,100 86,102 104,104 84,104 102,106 36,106 52,106 44,92 56,98','24,66 34,76 64,86 86,94 104,103 84,96 102,105 34,106 50,106 36,56 38,40','fro','line',
 'Extendida (apoyada si hace falta)','Sube hasta quedar en línea','Recta, hombros apilados','Codo bajo hombro y borde del pie'],
'Flexiones (rodillas si hace falta)':[PLANKH,'22,84 33,90 66,96 86,100 106,104 84,102 102,106 50,88 40,106 46,90 36,106','lat','line',
 'Extendida (o en el suelo)','En línea, no se hunde','Plana de cabeza a talones','Manos algo más abiertas que hombros'],
'Flexiones inclinadas':['30,34 40,44 66,68 78,86 90,106 74,88 86,106 39,58 38,70 43,58 42,70','40,50 50,58 72,78 82,92 90,106 78,94 86,106 58,68 40,70 60,70 44,70','lat','table',
 'Extendida','En línea con el cuerpo','Recta','Manos en mesa firme, puntas en suelo'],
'Remo con mochila':['82,34 74,44 48,62 62,82 56,106 56,84 46,106 74,62 74,80 70,62 70,80','82,34 74,44 48,62 62,82 56,106 56,84 46,106 56,40 66,58 52,42 62,60','lat','bag',
 'Semiflexionada','Atrás, tronco a unos 45°','Recta, sin redondear','Pies completos; codos pegados'],
'Curl y press con botellas':['60,18 60,32 60,64 66,86 68,106 54,86 52,106 76,48 78,62 44,48 42,62','60,18 60,32 60,64 66,86 68,106 54,86 52,106 80,26 76,6 40,26 44,6','fro','bottles',
 'Suave','Neutra','Sin arquear al subir','Pies al ancho de la cadera'],
'Estiramiento de ingle, muslo y respiración':['60,32 60,46 60,88 92,88 62,104 28,88 58,104 70,72 62,100 50,72 58,100','60,50 60,62 60,88 94,94 62,104 26,94 58,104 80,86 62,100 40,86 58,100','fro','',
 'Cae hacia fuera sin forzar','Me inclino desde la cadera','Larga, sin encorvar','Plantas juntas; sin rebotes']
};
const GOLD='#FFD600',WHITE='#e9e9e9';
const pts=s=>s.split(' ').map(p=>p.split(',').map(Number));
const line=(p,c,w=4.5)=>`<polyline points="${p.join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
function props(kind,j){const[,,hip,,fa,,,,ha,,hb]=j,s='stroke="#6b6b75" stroke-width="2" fill="none"';
 switch(kind){
  case'wall':return`<path d="M96 6V108" stroke="#6b6b75" stroke-width="5"/>`;
  case'table':return`<path d="M16 72H46M20 72V108" ${s}/>`;
  case'ball':return`<circle cx="${Math.min(108,fa[0]+14)}" cy="101" r="7" ${s}/>`;
  case'bag':return`<rect x="${ha[0]-8}" y="${ha[1]}" width="15" height="17" rx="4" ${s}/>`;
  case'bottles':return[ha,hb].map(p=>`<rect x="${p[0]-3}" y="${p[1]-6}" width="6" height="12" rx="2" fill="#8fb7d9"/>`).join('');
  case'cushion':return`<ellipse cx="${j[3][0]}" cy="${j[3][1]}" rx="7" ry="7" stroke="#4cd97b" stroke-width="2" fill="none"/>`;
  case'ladder':return`<path d="M24 114H96M24 108V118M48 108V118M72 108V118M96 108V118" ${s}/>`;
  case'hipline':return`<path d="M30 ${hip[1]}H104" stroke="#4cd97b" stroke-dasharray="3 3" fill="none"/>`;
  default:return''}}
/* Secuencias especiales: la marcha alterna las dos piernas, apoyando entre cada una */
const MARCH_A='60,18 60,32 60,64 84,64 84,86 60,86 60,106 50,46 46,60 72,44 80,32';
const MARCH_B='60,18 60,32 60,64 60,86 60,106 84,64 84,86 72,44 80,32 50,46 46,60';
const SEQ={'Marcha con rodillas arriba':[[STAND,'Apoyo en el suelo'],[MARCH_A,'Rodilla a la cadera'],[STAND,'Apoyo en el suelo'],[MARCH_B,'Cambio de pierna']]};
/* Dibuja los cuadros; con más de uno, interpola en bucle con una pausa en cada fase */
function figureSvg(frames,kind,view,labels,title){
 const J=frames.map(pts),n=J.length,SLOT=2.2,dur=(n*SLOT)+'s';
 const times=[],order=[];for(let i=0;i<n;i++){times.push(i/n,(i+.55)/n);order.push(i,i)}times.push(1);order.push(0);
 const anim=(attr,vals)=>n<2?'':`<animate attributeName="${attr}" values="${order.map(i=>vals[i]).join(';')}" keyTimes="${times.map(t=>+t.toFixed(4)).join(';')}" dur="${dur}" repeatCount="indefinite"/>`;
 const el=(tag,fixed,dyn)=>{const v=J.map(dyn),keys=Object.keys(v[0]);return`<${tag} ${fixed} ${keys.map(k=>`${k}="${v[0][k]}"`).join(' ')}>${keys.map(k=>anim(k,v.map(x=>x[k]))).join('')}</${tag}>`};
 const limb=(ids,c,w=4.5)=>el('polyline',`fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`,j=>({points:ids.map(i=>j[i].join(',')).join(' ')}));
 const foot=(i,c)=>view==='lat'?el('polyline',`fill="none" stroke="${c}" stroke-width="4.5" stroke-linecap="round"`,j=>{const f=j[i];return{points:`${f} ${f[0]+7},${Math.min(108,f[1]+2)}`}}):el('circle',`r="3.2" fill="${c}"`,j=>({cx:j[i][0],cy:j[i][1]}));
 const dot=i=>el('circle',`r="2.8" fill="#14181F" stroke="${GOLD}" stroke-width="1.5"`,j=>({cx:j[i][0],cy:j[i][1]}));
 /* accesorios: los que van en las manos o la rodilla se mueven con el cuerpo */
 const moving={bag:()=>el('rect','width="15" height="17" rx="4" fill="none" stroke="#9a978d" stroke-width="2"',j=>({x:j[8][0]-8,y:j[8][1]})),
  bottles:()=>[8,10].map(i=>el('rect','width="6" height="12" rx="2" fill="#8fb7d9"',j=>({x:j[i][0]-3,y:j[i][1]-6}))).join(''),
  cushion:()=>el('circle','r="7" fill="none" stroke="#4cd97b" stroke-width="2"',j=>({cx:j[3][0],cy:j[3][1]}))};
 const text=n<2?'':labels.map((l,i)=>`<text x="60" y="${view==='sup'?116:122}" text-anchor="middle" font-size="8" font-weight="700" fill="${GOLD}" opacity="${i?0:1}">${l}<animate attributeName="opacity" calcMode="discrete" values="${labels.map((_,k)=>k===i?1:0).join(';')}" keyTimes="${labels.map((_,k)=>+(k/n).toFixed(4)).join(';')}" dur="${dur}" repeatCount="indefinite"/></text>`).join('');
 return`<svg viewBox="0 -4 120 ${n<2?124:132}" role="img" aria-label="${title}">
 ${view==='sup'?'':'<path d="M4 109H116" stroke="#444" stroke-width="1.5"/>'}${moving[kind]?'':props(kind,J[0])}
 <g opacity=".6">${limb([2,5,6],WHITE)}${foot(6,WHITE)}${limb([1,9,10],WHITE,3.5)}</g>
 ${limb([1,2],WHITE,7)}${el('circle',`r="8.5" fill="${WHITE}"`,j=>({cx:j[0][0],cy:j[0][1]}))}
 ${limb([2,3,4],GOLD)}${foot(4,GOLD)}${limb([1,7,8],GOLD,3.5)}${dot(2)}${dot(3)}${moving[kind]?.()||''}${text}</svg>`;
}
/* Etiquetas cortas de cada fase (por defecto: Inicio / Ejecución) */
const SHORT={'Caminata de oruga':['De pie, manos abajo','Plancha'],'Rotaciones de cadera 90/90':['Rodillas a un lado','Rodillas al otro'],'Puente de glúteo con pasos':['Cadera abajo','Cadera arriba'],'Balanceos de pierna progresivos':['Pierna atrás','Pierna adelante'],'Patada progresiva sin balón':['Armo atrás','Golpeo adelante'],'Aductor isométrico':['Suelto','Aprieto 10 s'],'Desplazamientos laterales':['Posición baja','Paso y toco'],'Saltos de patinador':['Caigo a un lado','Caigo al otro'],'Relevé con brazos':['Planta completa','En puntas'],'Plancha frontal':['Apoyado','Sostengo en línea'],'Crunch controlado':['Acostado','Subo hombros'],'Dead bug':['Rodillas a 90°','Extiendo'],'Plancha lateral':['Cadera abajo','Cadera en línea'],'Flexiones (rodillas si hace falta)':['Brazos extendidos','Bajo el pecho'],'Flexiones inclinadas':['Brazos extendidos','Bajo a la mesa'],'Remo con mochila':['Brazos abajo','Mochila a la cintura'],'Curl y press con botellas':['Abajo','Empujo arriba']};
function guide(name){
 const g=G[name];if(!g)return'';
 const[a,b,view,kind,knee,hip,back,support]=g;
 const seq=SEQ[name]||[a,b].map((p,i)=>[p,(SHORT[name]||['Inicio','Ejecución'])[i]]);
 const still=SEQ[name]?[seq[0],seq[1]]:seq;
 return`<div class="guide"><div class="anim">${figureSvg(seq.map(x=>x[0]),kind,view,seq.map(x=>x[1]),'Movimiento: '+name)}</div>
 <div class="phases">${still.map(([p,l],i)=>`<figure><figcaption>${i+1}. ${l}</figcaption>${figureSvg([p],kind,view,[],l)}</figure>`).join('')}</div>
 <p class="mut">Vista ${view==='lat'?'lateral':view==='sup'?'desde arriba':'de frente'} · dorado: lado de referencia</p>
 <dl>${[['Rodilla',knee],['Cadera',hip],['Espalda',back],['Apoyo',support]].map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl></div>`}
