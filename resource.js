import table from './packed_files.js';
const digest=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
export function transferPath(path){
 const entry=table[path];
 return entry?path+'.'+entry[3].slice(0,12)+'.bin':path
}
async function bytesOf(stream,limit){
 const out=new Uint8Array(limit), reader=stream.getReader();let pos=0;
 try{
  for(;;){
   const {done,value}=await reader.read();
   if(done)break;
   if(value.byteLength>limit-pos){await reader.cancel();throw Error('Payload larger than expected')}
   out.set(value,pos);pos+=value.byteLength
  }
 }finally{reader.releaseLock()}
 if(pos!==limit)throw Error('Incomplete payload · '+pos+'/'+limit);
 return out
}
async function load(name,entry,refresh){
 const [length,sha,size,wire]=entry;
 if(typeof DecompressionStream==='undefined'||!globalThis.crypto?.subtle)throw Error('请使用支持 HTTPS 解压的新版浏览器 · A modern HTTPS browser is required');
 const options={credentials:'omit',referrerPolicy:'no-referrer',cache:refresh?'reload':'default'};
 const resp=await fetch('./data/'+transferPath(name),options);
 if(!resp.ok)throw Error('HTTP '+resp.status+' · '+name);
 const block=await bytesOf(resp.body,size);
 if(await digest(block)!==wire)throw Error('SHA-256 · '+name);
 const content=await bytesOf(new Blob([block]).stream().pipeThrough(new DecompressionStream('gzip')),length);
 if(await digest(content)!==sha)throw Error('SHA-256 · '+name);
 return new Response(content,{headers:{'Content-Type':name.endsWith('.json')?'application/json':'application/octet-stream'}})
}
export async function studyFile(path){
 if(!Object.hasOwn(table,path))return fetch('./data/'+path);
 try{return await load(path,table[path],false)}
 catch(e){
  if(e.message?.includes('HTTPS')||e.name==='AbortError')throw e;
  return await load(path,table[path],true)
 }
}
