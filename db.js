'use strict';
/* Almacenamiento: localStorage (estado) e IndexedDB (archivos) */
const PREFIX='ataque_v1_';
const KEY=PREFIX+'state';
const DBNAME='AtaqueDisciplinaDB';
function loadState(def){
 try{return Object.assign(structuredClone(def),JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){return structuredClone(def)}
}
function persist(state){
 try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){toast('No se pudo guardar: almacenamiento lleno o bloqueado.')}
}
/* IndexedDB: audios, fotos y videos */
let dbp;
function db(){return dbp??=new Promise((ok,no)=>{const r=indexedDB.open(DBNAME,2);r.onupgradeneeded=()=>{for(const n of['audio','media','ref','evid','win'])if(!r.result.objectStoreNames.contains(n))r.result.createObjectStore(n,{keyPath:'id'})};r.onsuccess=()=>{r.result.onversionchange=()=>{r.result.close();dbp=null};ok(r.result)};r.onerror=()=>no(r.error)})}
async function idb(store,op,arg){const d=await db();return new Promise((ok,no)=>{const t=d.transaction(store,op.startsWith('get')?'readonly':'readwrite');const r=t.objectStore(store)[op](arg);t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error)})}

/* Copia única de los datos de la versión anterior (mismo origen). No borra los originales. */
async function migrate(){
 if(localStorage.getItem(PREFIX+'migrated'))return;
 const old=localStorage.getItem('ataque.v1');
 if(old&&!localStorage.getItem(KEY))localStorage.setItem(KEY,old);
 if(indexedDB.databases&&(await indexedDB.databases()).some(d=>d.name==='ataque')){
  const src=await new Promise((ok,no)=>{const r=indexedDB.open('ataque');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
  for(const s of['audio','media','ref']){if(!src.objectStoreNames.contains(s))continue;
   const all=await new Promise((ok,no)=>{const r=src.transaction(s).objectStore(s).getAll();r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
   for(const item of all)await idb(s,'put',item)}
  src.close()}
 localStorage.setItem(PREFIX+'migrated','1');
}
