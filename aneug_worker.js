// Runs separately from the image and language models. Nothing leaves the browser.
import {validate,readShape,encodeSurface,predictCloud,accumulate,points,frames} from './aneug_net.js'
export async function loadBytes(meta){
 if(!/^stable_(?:11|10002|10005)_(?:mesh|t[0-7]|129|230|331)\.bin$/.test(meta.file))throw Error('Unknown input');
 const res=await fetch(new URL('./data/aneug/'+meta.file,import.meta.url));
 if(!res.ok)throw Error(meta.file+' · HTTP '+res.status);
 return validate(await res.arrayBuffer(),meta)
}
async function run({record,mesh,seeds,needRef}){
 const raw=await validate(mesh,record),g=readShape(record,raw);
 if(needRef){
  let ref=new Float32Array(points*frames*3),completed=0;
  if(record.pieces.length!==8)throw Error('CFD block count');
  async function next(parity){
   for(let i=parity;i<8;i+=2){
    const meta=record.pieces[i],v=new Float32Array(await loadBytes(meta));
    if(meta.start!==i*10||meta.count!==10||v.length!==30*points||!v.every(Number.isFinite))throw Error('CFD block '+i);
    ref.set(v,meta.start*3*points);postMessage({type:'fetch',done:++completed,total:8})
   }
  }
  await Promise.all([next(0),next(1)])
  postMessage({type:'reference',ref},[ref.buffer]);ref=null
 }
 const inputs=encodeSurface(record,g);
 let prediction=null;
 const weights=await Promise.all(seeds.map(async s=>{
  const m=record.models.find(x=>x.seed===s);if(!m)throw Error('Unknown fit');
  return [m,await loadBytes(m)]
 }))
 for(let k=0;k<weights.length;k++){
  const [fit,buf]=weights[k]
  const p=predictCloud(record,inputs,fit,buf,x=>postMessage({type:'predict',seed:seeds[k],done:(k+x)/seeds.length,total:1}))
  prediction=weights.length===1?p:accumulate(prediction,p,weights.length)
 }
 postMessage({type:'prediction',prediction},[prediction.buffer])
}
self.onmessage=e=>run(e.data).catch(e=>postMessage({type:'error',error:String(e.message||e).slice(0,150)}))

