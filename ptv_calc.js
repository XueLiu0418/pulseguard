// Spatial indices are identical in all five fields. Vectors are in m/s, distances in mm.
import {parseArray} from './core.js';
const ok=(b,k)=>{if(!b)throw Error('PTV · '+k)};
export const digest='afe937dc7b484036abfb6be93d1db6c6a5adc059e39a3e1374fb68a48ba931ee';
export const arms=['generic','scaled','measured'],refs=['mri','ptv'];
export const cache=new Map();
const pending=new Map();
import {studyFile} from './resource.js';
export async function pinnedPTV(file,key){
 const id=file+':'+key;
 if(!pending.has(id))pending.set(id,fetchPTV(file,key).finally(()=>pending.delete(id)));
 return pending.get(id)
}
async function fetchPTV(file,key){
 ok(/^(index|(?:111|007)(?:_time)?)\.json$/.test(file)&&/^[0-9a-f]{64}$/.test(key),'input');
 if(cache.has(key))return cache.get(key);
 const r=await studyFile('ptv/'+file);if(!r.ok)throw Error('HTTP '+r.status);
 const b=await r.arrayBuffer();
 const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),c=>c.toString(16).padStart(2,'0')).join('');
 ok(sha===key,'SHA-256 · '+file);
 const a=JSON.parse(new TextDecoder().decode(b));cache.set(key,a);return a
}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const sub=(a,b)=>a.map((v,j)=>v-b[j]);
const norm=a=>Math.hypot(...a);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const vec=(x,i)=>[x[i*3],x[i*3+1],x[i*3+2]];
export const distance=(a,b,i)=>norm(sub(vec(a,i),vec(b,i)))*1e3;
const angle=(a,b)=>a&&b?Math.atan2(norm(cross(a,b)),dot(a,b))*180/Math.PI:null;
function load(s,len){
 const a=parseArray(s,Float64Array);ok(a.length===len&&a.every(Number.isFinite),'f64');return a
}
export function expand(meta,src){
 const id=src.case,row=meta.cases[id],n=src.ids.length;
 ok(meta.schema==='pg-ptv/1'&&src.schema==='pg-ptv-fields/1'&&row&&src.design===meta.design,'identity');
 ok(n===new Set(src.ids).size&&n===src.levels.length&&n===src.xyz.length&&src.area>0&&Math.abs(norm(src.normal)-1)<1e-10,'positions');
 const fields=Object.fromEntries(Object.entries(src.values).map(([k,s])=>[k,load(s,3*n)]));
 ok(Object.keys(fields).length===meta.jobs.length*3+2,'fields');
 const masks={};
 for(const k of meta.supports){
  const all=src.support[k];ok(all.every((i,j)=>Number.isInteger(i)&&i>=0&&i<n&&(!j||all[j-1]<i)),k);
  const sac=all.filter(i=>src.levels[i]>0),section=all.filter(i=>src.levels[i]===0);
  ok(row.indices[k][0]===sac.length&&row.indices[k][1]===section.length&&all.length===sac.length+section.length,'mask');
  masks[k]={all,sac,section}
 }
 const curves=Object.fromEntries(row.contrasts.map(r=>[r.curve,load(src.curves[r.curve],r.knots)]));
 return {id,n,row,masks,fields,curves,meta,xyz:src.xyz,coverage:src.coverage,ids:src.ids,area:src.area,levels:src.levels,normal:src.normal}
}
export function timeSeries(g,src){
 ok(src.case===g.id&&src.design===g.meta.design&&src.schema==='pg-ptv-time/1','frames');
 const all={};
 for(const [k,a] of Object.entries(g.fields)){
  const count=k==='ptv'?g.row.frames:g.row.measured_frames,y=load(src[k],count*g.n*3);
  for(let i=0;i<a.length;i++){
   let total=0;for(let t=0;t<count;t++)total+=y[t*a.length+i];
   ok(Math.abs(total/count-a[i])<1e-12,'frame mean '+k)
  }
  all[k]=y
 }
 return all
}
function flux(u,pixels,normal,area){
 let q=0,z=0,d=[0,0,0];
 for(const i of pixels){
  const v=vec(u,i),w=Math.max(0,dot(v,normal));q+=w;z=Math.max(z,w);
  for(let j=0;j<3;j++)d[j]+=v[j]*w
 }
 return {q:q*area,d:z<=1e-9||norm(d)<=q*1e-9?null:d.map(v=>v/norm(d))}
}
export function crossingLength(x){
 let p=0;
 for(let i=0;i<x.length;i++){
  const a=x[i],b=x[(i+1)%x.length];
  p+=(a<0)===(b<0)?Number(a<0):-Math.min(a,b)/Math.abs(a-b)
 }
 return p/x.length
}
export function lagValue(y,x){
 const u=((x%1+1)%1)*y.length,j=Math.floor(u),k=u-j;return (1-k)*y[j]+k*y[(j+1)%y.length]
}
export function compare(g,mask,job,base){
 ok(g.meta.jobs.includes(job)&&g.meta.supports.includes(mask)&&arms.slice(0,2).includes(base),'selection');
 const {sac,section,all}=g.masks[mask];
 const v=Object.fromEntries([...refs,...arms].map(k=>[k,g.fields[arms.includes(k)?job+'_'+k:k]]));
 const jets=Object.fromEntries(Object.keys(v).map(k=>[k,flux(v[k],section,g.normal,g.area)]));
 const rms=(k,h)=>Math.sqrt(sac.reduce((s,i)=>s+distance(v[k],v[h],i)**2,0)/sac.length);
 const discrepancy=rms('mri','ptv'),difference=angle(jets.mri.d,jets.ptv.d);
 const source=-2e6*sac.reduce((s,i)=>s+dot(sub(vec(v.measured,i),vec(v[base],i)),sub(vec(v.ptv,i),vec(v.mri,i))),0)/sac.length;
 let checks=0,max=0;const check=(x,y,id)=>{
  checks++;if(x==null||y==null){ok(x===y,id);return}
  const d=Math.abs(x-y);max=Math.max(max,d);ok(d<1e-7,id+' '+d)
 };
 const result={};
 for(const ref of refs){
  const matches=r=>r.job===job&&r.support===mask&&r.reference===ref;
  const rows=g.row.rows.filter(matches),c=g.row.contrasts.find(r=>matches(r)&&r.baseline===base);
  const scores={};
  for(const k of arms){
   const row=rows.find(r=>r.arm===k),rmse=rms(k,ref),deg=angle(jets[k].d,jets[ref].d);
   check(rmse,row.rmse_mm_s,'RMSE');check(deg,row.angle_deg,'angle');check(jets[k].q,row.inflow_ml_s,'Q+');check(jets[ref].q,row.observed_inflow_ml_s,'Q+ref');
   check(discrepancy,row.mean_gap_mm_s,'reference distance');check(difference,row.mean_gap_deg,'reference angle');
   scores[k]={rmse,deg}
  }
  const m=scores.measured,b=scores[base],diff=m.rmse-b.rmse,change=m.deg==null||b.deg==null?null:m.deg-b.deg;
  const lag=g.curves[c.curve],min=Math.min(...lag),maxY=Math.max(...lag),fraction=crossingLength(lag);
  check(diff,c.rmse_difference_mm_s,'Δ RMSE');check(change,c.angle_difference_deg,'Δ angle');
  check(m.rmse**2-b.rmse**2,c.mean_field_mse_difference,'Δ MSE');check(source,c.ptv_minus_mri_mse_change,'identity');
  check(min,c.lag_min,'min');check(maxY,c.lag_max,'max');check(lag[0],c.lag_zero,'0');check(fraction,c.negative_fraction,'length');
  const mean=lag.reduce((x,v)=>x+v,0)/lag.length;
  check(mean,c.lag_mean,'mean');check(mean,c.mean_field_mse_difference+c.variance_difference,'variance');
  result[ref]={scores,diff,change,c,lag,min,max:maxY,fraction,mean}
 }
 return {g,mask,job,base,all,sac,section,v,jets,discrepancy,difference,source,result,checks,max}
}
// Independent direct integration over the union of frame boundary times, without a lag fit.
export function direct(q,series,h,x){
 const {job,g,sac,base}=q;
 ok(refs.includes(h)&&Number.isFinite(x),'shift');
 const a=series[job+'_measured'],b=series[job+'_'+base],r=series[h],n=g.n;
 const t=a.length/(3*n),p=r.length/(3*n),s=(x%1+1)%1;
 const cuts=Array.from({length:t+1},(_,i)=>i/t);
 for(let i=0;i<p;i++)cuts.push((1+i/p-s)%1);
 cuts.sort((a,b)=>a-b);let total=0;
 for(let k=1;k<cuts.length;k++){
  const width=cuts[k]-cuts[k-1];if(width<=1e-15)continue;
  const mid=(cuts[k]+cuts[k-1])/2,ia=Math.floor(mid*t)*n,ir=Math.floor(((mid+s)%1)*p)*n;
  let err=0;
  for(const i of sac){
   const j=(ia+i)*3,l=(ir+i)*3;
   for(let d=0;d<3;d++)err+=(a[j+d]-r[l+d])**2-(b[j+d]-r[l+d])**2
  }
  total+=err*width
 }
 return total*1e6/sac.length
}
