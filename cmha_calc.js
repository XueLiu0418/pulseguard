// Replay the external surface experiment at the original 2,048 samples per ring.
export const pitch=230/512, half=pitch/2, nseg=2048;
export const comparisons={
 primary:['contacts','source'],fine:['fine','source'],resolution:['fine','contacts'],
 shift:['shift','source'],offset:['shift','contacts'],smoothed:['smoothed','source'],surface:['smoothed','contacts'],
 strict:['contacts','source'],source_close:['contacts','source'],no_ports:['contacts','source'],one_lesion:['contacts','source']
};
const allowed=['source','contacts','fine','shift','smoothed'];
export const validIndex=v=>v?.format===1&&v.threshold===half&&v.rows?.length===102&&new Set(v.rows.map(x=>x.case)).size===102&&v.rows.every(r=>/^C0[0-9]{2}(?:-[12])?$/.test(r.case)&&r.cluster===r.case.slice(0,4)&&allowed.every(m=>typeof r.variants?.[m]?.status==='string'))&&v.comparisons?.primary?.patients===79&&v.manualLink?.linked===102&&v.replay?.samples===862208&&v.traces?.plain===v.replay.samples*8;
function need(ok){if(!ok)throw Error('CMHA · invalid record')}
export async function unpack(buf,meta){
 need(buf.byteLength===meta.bytes&&meta.plain>0&&meta.plain<=40000000);
 if(globalThis.crypto?.subtle){
   const b=await crypto.subtle.digest('SHA-256',buf);
   need(Array.from(new Uint8Array(b),i=>i.toString(16).padStart(2,'0')).join('')===meta.sha256)
 }
 const raw=new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'));
 const p=await new Response(raw).arrayBuffer();need(p.byteLength===meta.plain);return p
}
export function mapTraces(index,bytes){
 need(validIndex(index));
 const d=new Float64Array(bytes);
 need(d.length===index.replay.samples&&d.every(Number.isFinite));
 const t=new Map();
 for(let r of index.rows)for(let [m,z]of Object.entries(r.variants)){
   if(z.status!=='ok')continue;
   let a=z.offset;need(Number.isInteger(a)&&a>=0&&a%nseg===0&&a+nseg<=d.length&&!t.has(a));
   const raw=d.subarray(a,a+nseg),s=raw.slice().sort();t.set(a,{raw,s});
   for(let [name,h]of [['half',half],['one',pitch]]){
     const q=readRing(z,{s},h);
     need(['low','mid','high'].every(k=>Math.abs(q[k]-z[name+'_'+k]*100)<1e-9))
   }
 }
 need(t.size*nseg===d.length);return t
}
function firstGreater(a,x,include=false){
 let lo=0,hi=a.length;
 while(lo<hi){const k=(lo+hi)>>1;if(include?a[k]<x:a[k]<=x)lo=k+1;else hi=k}
 return lo
}
export function readRing(z,t,h){
 need(Number.isFinite(h)&&h>=0&&h<=4);
 if(z?.status!=='ok')return null;
 if(!h)return {low:100*z.free_fraction,mid:100*z.free_fraction,high:100*z.free_fraction};
 const r=z.interval_mm/2+.00001,{s}=t;
 const mid=nseg-firstGreater(s,h),lo=nseg-firstGreater(s,h+r);
 let hi=0;
 if(h>2*r)hi=nseg-firstGreater(s,h-r);
 else for(let d of s)if((d>=0||d>=-r)&&Math.abs(d)+r>h)hi++;
 need(hi>=mid&&mid>=lo);
 return {low:lo*100/nseg,mid:mid*100/nseg,high:hi*100/nseg}
}
export const med=(xs)=>{let v=Array.from(xs).sort((a,b)=>a-b);return v.length?(v[(v.length-1)>>1]+v[v.length>>1])/2:null};
const mean=xs=>xs.reduce((s,x)=>s+x,0)/xs.length;
export function eligible(z,key,groups){
 const [u,v]=comparisons[key];
 for(let k of [u,v])if(z.variants[k].status!=='ok')return z.variants[k].status;
 if(key==='one_lesion'&&groups[z.cluster]>1)return 'multiple';
 if(key==='strict'&&!z.variants.contacts.strict)return 'relaxed';
 if(key==='source_close'&&z.rim_gap_upper_mm>half)return 'rim_far';
 if(key==='no_ports'&&(z.variants.contacts.cap_cut||z.variants.source.cap_cut))return 'cuts_port';
 return 'ok'
}
export function compare(index,t,key,h){
 need(Object.hasOwn(comparisons,key));
 const [u,v]=comparisons[key],g={},groups={},rows=[],per={},reasons={};
 for(let r of index.rows)groups[r.cluster]=(groups[r.cluster]||0)+1;
 for(let r of index.rows){
   const status=eligible(r,key,groups),z=r.variants;
   const lens=m=>readRing(z[m],t.get(z[m].offset),h);
   const a=lens(u),b=lens(v),c={id:r.case,who:r.cluster,status,a,b,raw:r};
   if(status==='ok'){
      Object.assign(c,{mid:a.mid-b.mid,low:a.low-b.high,high:a.high-b.low});
      (g[c.who]??=[]).push(c)
   }else reasons[status]=(reasons[status]||0)+1;
   rows.push(c);per[c.id]=c
 }
 const patients=Object.keys(g).sort().map(k=>{
   const x=g[k],p={id:k,cases:x.map(r=>r.id)};
   for(let v of ['mid','low','high'])p[v]=mean(x.map(q=>q[v]));
   return p
 });
 const medians=['low','mid','high'].map(k=>med(patients.map(p=>p[k])));
 const positive=patients.filter(p=>p.low>0).length,negative=patients.filter(p=>p.high<0).length;
 const valid=patients.reduce((a,b)=>a+b.cases.length,0);
 const preset=h===half?key:key==='primary'&&h===0?'any_gap':key==='primary'&&h===pitch?'one_pixel':null;
 const fixed=index.comparisons[preset]||null;
 if(fixed){
   need(fixed.patients===patients.length&&fixed.lesions===valid&&Math.abs(fixed.median-medians[1])<1e-8);
   if(h)need(fixed.strictly_higher===positive&&fixed.strictly_lower===negative&&Math.abs(fixed.median_bounds[0]-medians[0])<1e-8&&Math.abs(fixed.median_bounds[1]-medians[2])<1e-8)
 }
 return {key,u,v,h,per,rows,patients,medians,positive,negative,unclear:patients.length-positive-negative,valid,fixed,preset,reasons}
}
export function arcs(points,n=nseg){
 const length=[0];
 for(let i=0;i<points.length;i++){
   const a=points[i],b=points[(i+1)%points.length];
   length.push(length[i]+Math.hypot(a[0]-b[0],a[1]-b[1]))
 }
 let j=0;
 return Array.from({length:n},(_,i)=>{
   const x=(i+.5)*length.at(-1)/n;
   while(x>=length[j+1]&&j<points.length-1)j++;
   const a=points[j],b=points[(j+1)%points.length],t=(x-length[j])/(length[j+1]-length[j]);
   return [a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]
 })
}
export function xyz(v,[x,y]){return v.origin.map((q,j)=>q+v.basis[j][0]*x+v.basis[j][1]*y)}
export function scene(view,code,index){
 const item=view[code],r=index.rows.find(a=>a.case===code);
 need(r&&item?.mesh?.n>0&&item.mesh.n<65536&&item.mesh.faces>0);
 for(let m of allowed){
   const v=item.views[m];if(r.variants[m].status!=='ok'){need(!v);continue}
   need(v.hull?.length>=3&&v.regions.length===r.variants[m].sections&&v.origin.length===3&&v.basis.length===3&&v.projected.length===r.variants[m].samples);
   v.points=arcs(v.hull)
 }
 return item
}
