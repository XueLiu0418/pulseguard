import table from './packed_files.js';
import {gunzipSync} from './gzip.js';
const digest=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
export function transferPath(path){
 const entry=table[path];
 return entry?path+'.'+entry[3].slice(0,12)+'.bin':path
}
// Stalls count only while waiting for bytes. Slow transfers with recent progress can continue.
const progress=new Map();
export function networkStatus(){return [...progress.values()].map(item=>({...item}))}
async function watched(name,size,fn){
 const key={},ctl=new AbortController();let timer;
 const entry={name,size,bytes:0};progress.set(key,entry);
 let reject;
 const idle=new Promise((_,no)=>reject=no);
 const touch=(bytes=0)=>{
  entry.bytes=bytes;clearTimeout(timer);
  timer=setTimeout(()=>{
   const error=new Error('网络读取超时，请重试 · Transfer stalled · '+name);
   error.name='TimeoutError';reject(error);ctl.abort()
  },20000)
 };
 try{touch();return await Promise.race([fn(ctl.signal,touch),idle])}
 finally{clearTimeout(timer);progress.delete(key)}
}
async function bytesOf(stream,limit,touch){
 const out=new Uint8Array(limit),reader=stream.getReader();let pos=0;
 try{
  for(;;){
   const {done,value}=await reader.read();
   if(done)break;
   if(value.byteLength>limit-pos){await reader.cancel();throw Error('Payload larger than expected')}
   out.set(value,pos);pos+=value.byteLength;touch?.(pos)
  }
 }finally{reader.releaseLock()}
 if(pos!==limit)throw Error('Incomplete payload · '+pos+'/'+limit);
 return out
}
async function plain(name){
 return watched(name,0,async(signal,touch)=>{
  const r=await fetch('./data/'+name,{signal});
  if(!r.ok||!r.body?.getReader)return r;
  const reader=r.body.getReader(),parts=[];let total=0;
  try{
   for(;;){
    const {done,value}=await reader.read();if(done)break;
    parts.push(value);total+=value.length;touch(total)
   }
  }finally{reader.releaseLock()}
  return new Response(new Blob(parts),{headers:{'Content-Type':r.headers.get('Content-Type')||'application/octet-stream'}})
 })
}
async function load(name,entry,refresh){
 const [length,sha,size,wire]=entry;
 if(!globalThis.crypto?.subtle)throw Error('请通过 HTTPS 打开 · HTTPS is required');
 const block=await watched(name,size,async(signal,touch)=>{
  const options={credentials:'omit',referrerPolicy:'no-referrer',cache:refresh?'reload':'default',signal};
  const resp=await fetch('./data/'+transferPath(name),options);
  if(!resp.ok)throw Error('HTTP '+resp.status+' · '+name);
  if(!resp.body?.getReader){
   const b=new Uint8Array(await resp.arrayBuffer());
   if(b.length!==size)throw Error('Incomplete payload · '+name);return b
  }
  return bytesOf(resp.body,size,touch)
 });
 if(await digest(block)!==wire)throw Error('SHA-256 · '+name);
 let content;
 if(typeof DecompressionStream!=='undefined'&&typeof Blob.prototype.stream==='function'){
  try{content=await bytesOf(new Blob([block]).stream().pipeThrough(new DecompressionStream('gzip')),length)}
  catch{content=null}
 }
 if(!content)content=gunzipSync(block,{out:new Uint8Array(length)});
 if(content.length!==length||await digest(content)!==sha)throw Error('SHA-256 · '+name);
 return new Response(content,{headers:{'Content-Type':name.endsWith('.json')?'application/json':'application/octet-stream'}})
}
export async function studyFile(path){
 if(!Object.prototype.hasOwnProperty.call(table,path))return plain(path);
 try{return await load(path,table[path],false)}
 catch(e){
  if(e.message?.includes('HTTPS')||['AbortError','TimeoutError'].includes(e.name))throw e;
  return await load(path,table[path],true)
 }
}
