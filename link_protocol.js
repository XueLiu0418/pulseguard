// Shared by the hosted application and the loopback companion. No file paths or executable text.
export const VERSION='PulseGuard.port/1';
export const WEB_ORIGIN='https://xueliu0418.github.io';
export const directory='/pulseguard/';
export const firstPort=41791;
export function targetPort(value){
 const s=String(value);
 if(!/^4179[1-9]$/.test(s))throw Error('Port');
 return 'http://127.0.0.1:'+s
}
export const tokenOK=x=>typeof x==='string'&&/^[a-f0-9]{32}$/.test(x);
export function nonce(){
 return Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('')
}
const getResult=/^(result|quadratic|status)\/([0-9a-f]{24}|[0-9a-f]{16}|custom_[0-9a-f]{14}|ideal_[0-9a-f]{14})$/;
const jobs=new Set(['solve','ideal','case','geometry']);
export function classify(key,body){
 if(typeof key!=='string'||/[\s?#\\%]/.test(key))throw Error('Route');
 if(body===undefined||body===null){
   if(key==='records'||key==='session')return {kind:key};
   const m=key.match(getResult);
   if(!m)throw Error('Unsupported request');
   return {kind:m[1],id:m[2],binary:m[1]!=='status'}
 }
 if(typeof body!=='string'||!jobs.has(key))throw Error('Submission');
 const cap=['solve','ideal'].includes(key)?8192:46*1024*1024;
 if(body.length<5||body.length>cap||new TextEncoder().encode(body).length>cap)throw Error('Size');
 if(!body.trim().startsWith('{')||!body.trim().endsWith('}'))throw Error('Job');
 return {kind:key,post:true}
}
export function publicSession(raw,allowed,includeAll){
 if(!raw||raw.api!==1||typeof raw.solver!=='boolean'||typeof raw.geometry!=='boolean'||!Number.isSafeInteger(raw.mb)||raw.mb<0)throw Error('Session');
 const t={api:1,records:!!raw.records,prior:!!includeAll,token:'local-companion',solver:raw.solver,geometry:raw.geometry,busy:!!raw.busy,mb:raw.mb,ready:!!raw.ready};
 for(const k of ['run','caseRun','idealRun'])t[k]=(includeAll||allowed.has(raw[k]?.id))?raw[k]||null:null;
 return t
}
