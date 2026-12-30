import {difference,parseArray,avg} from './core.js';
import {pgWave} from './network.js';
import {sha256} from './mesh_io.js';
const requireOK=(a,n='PG-01')=>{if(!a)throw Error(n)};
const array=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(Number.isFinite);
const same=(a,b,tol=1.e-5)=>requireOK(Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=tol*(1+Math.max(Math.abs(a),Math.abs(b))),'component');
const check=s=>typeof s==='string'&&/^[0-9a-f]{64}$/.test(s);
const read=(s,T,n)=>{
 requireOK(typeof s==='string'&&s.length===4*Math.ceil(n*T.BYTES_PER_ELEMENT/3),'bytes');
 const a=parseArray(s,T);requireOK(a.length===n&&a.every(Number.isFinite),'length');return a
};
export function idealJob(q){
 const d=pgWave(q,1024);requireOK(Math.min(...d)>0&&Math.max(...d)<=5,'inlet');
 return {schema:'pg.ideal.input/1',case:'PG-01',period_ms:896,q_ml_s:Array.from(q)}
}
function geometry(a,ref){
 const n=a.nodes,m=a.tets,o=a.shape;
 requireOK(Number.isInteger(n)&&n>100&&n<65536&&Number.isInteger(m)&&m>0&&m<=500000);
 const x=read(o.x,Float32Array,n*3),mask=read(o.sac,Uint8Array,n),neck=read(a.neck,Float32Array,2400);
 const net=read(ref.x,Float32Array,3363*3),samples=read(ref.neck,Float32Array,2400),sac=read(ref.sac,Uint8Array,3363);
 requireOK(mask.every(k=>k===1||k===0)&&a.computed_sac===mask.reduce((j,k)=>j+k,0)&&a.frozen_sac===956,'sac');
 for(let k=0;k<2400;k++)same(neck[k],samples[k],1e-7);
 const cells=read(o.cells,Uint16Array,4*m),f=parseArray(o.f,Uint16Array),tags=read(o.tags,Uint8Array,f.length/3);
 requireOK(f.length>300&&f.length%3===0&&tags.every(z=>z>=1&&z<=4)&&new Set(tags).size===4&&f.every(k=>k<n)&&cells.every(k=>k<n),'mesh');
 for(let i=0;i<cells.length;i+=4){
  const [A,B,C,D]=[0,1,2,3].map(j=>cells[i+j]*3);
  const v=t=>[x[t]-x[A],x[t+1]-x[A+1],x[t+2]-x[A+2]];
  const [b,c,d]=[v(B),v(C),v(D)];
  const vol=b[0]*(c[1]*d[2]-d[1]*c[2])+b[1]*(c[2]*d[0]-d[2]*c[0])+b[2]*(c[0]*d[1]-d[0]*c[1]);
  requireOK(vol>1e-12,'volume')
 }
 requireOK(Array.isArray(a.match)&&a.match.length>=1&&a.match.length<=a.frozen_sac&&a.match_mm===1e-5,'support');
 const left=new Set(),right=new Set();
 for(let pair of a.match){
  const [i,j]=pair;
  requireOK(array(pair,2)&&Number.isInteger(i)&&Number.isInteger(j)&&sac[i]===1&&mask[j]===1&&!left.has(i)&&!right.has(j),'point');
  left.add(i);right.add(j);
  const dist=Math.hypot(...[0,1,2].map(k=>net[3*i+k]-x[3*j+k]));
  requireOK(dist<=a.match_mm,'position')
 }
 // A match cannot be omitted to change the score. Confirm completeness on the stored physical coordinates.
 const all=[];
 for(let i=0;i<n;i++)if(mask[i])all.push(i);
 for(let i=0;i<3363;i++)if(sac[i]&&!left.has(i)){
  const p=i*3;
  for(let j of all)if(Math.abs(net[p]-x[3*j])<=a.match_mm){
   requireOK(Math.hypot(net[p]-x[3*j],net[p+1]-x[3*j+1],net[p+2]-x[3*j+2])>a.match_mm,'omitted')
  }
 }
 return {x,mask,neck,cells,f,tags}
}
function decode(g,a,arm){
 const m=a.fields[arm],n=a.nodes,stride=n+800;
 const uv=read(m.uv,Float32Array,stride*20*3),p=read(m.pressure,Float32Array,stride*20),end=read(m.end_uv,Float32Array,3*n);
 requireOK(m.rows.length===20&&array(m.mass,20)&&array(m.profile,20)&&m.outflows.length===20&&array(a.requested[arm],20));
 let energy=0,delta=0;
 for(let i=0;i<end.length;i++){energy+=uv[i]**2;delta+=(end[i]-uv[i])**2}
 same(100*Math.sqrt(delta/energy),m.periodic,1e-4);
 const pressure=[],q0=arm===1?pgWave(a.job.q_ml_s):null;
 for(let i=0;i<20;i++){
  const r=m.rows[i],t=i*stride;
  requireOK(array(r,10)&&r[2]>0&&array(m.outflows[i],2),'inlet');
  same(r[0],5*i);same(r[1],44.8*i);same(a.times_ms[i],44.8*i);
  const requested=a.requested[arm][i];requireOK(requested>0&&requested<=6);
  if(q0)same(requested,q0[i],1e-8);
  same(m.mass[i],100*Math.abs(r[2]-m.outflows[i][0]-m.outflows[i][1])/r[2]);
  same(m.profile[i],100*Math.abs(r[2]-requested)/requested);
  const v=[],u=[0,0,0];let flux=0,pos=0,meanP=0;
  for(let j=0;j<stride;j++){
   const o=3*(t+j);
   if(j<n){
    if(g.mask[j]){v.push(Math.hypot(uv[o],uv[o+1],uv[o+2]));meanP+=p[t+j]}
   }else{
    const h=Math.max(uv[o],0);pos+=h;flux+=uv[o];
    for(let k=0;k<3;k++)u[k]+=h*uv[o+k]
   }
  }
  for(let k=0;k<3;k++)same(r[7+k],u[k]/pos,1.e-7);
  same(r[5],Math.atan2(Math.hypot(u[1],u[2]),u[0])*180/Math.PI);
  same(r[6],100*Math.abs(flux)/pos);
  v.sort((a,b)=>a-b);
  const q=.95*(v.length-1),l=Math.floor(q);
  same(r[3],v[l]+(q-l)*(v[Math.ceil(q)]-v[l]));same(r[4],v.at(-1));
  pressure.push(meanP/v.length)
 }
 return {uv,p,rows:m.rows,count:stride,pressure}
}
export async function readIdeal(input,ref,expected=''){
 const text=typeof input==='string'?input:new TextDecoder('utf-8',{fatal:true}).decode(input);
 requireOK(text.length<=22*1024**2);
 const hash=await sha256(text);if(expected)requireOK(expected===hash,'digest');
 const a=JSON.parse(text),z=text.lastIndexOf(',"content_sha256":"');
 requireOK(z>0&&check(a.content_sha256)&&text.endsWith(',"content_sha256":"'+a.content_sha256+'"}')&&await sha256(text.slice(0,z)+'}')===a.content_sha256,'checksum');
 requireOK(a.schema==='pg.ideal.field/1'&&a.case==='PG-01'&&a.beating===2&&a.fixed_geometry===true&&a.approval===false);
 requireOK(JSON.stringify(a.units)===JSON.stringify(['mm','m/s','Pa','mL/s'])&&check(a.layout_sha256)&&check(a.model_sha256)&&(a.java_sha256===null||check(a.java_sha256)));
 const job=idealJob(a.job.q_ml_s);
 requireOK(a.job.schema===job.schema&&a.job.case===job.case&&a.job.period_ms===job.period_ms&&Object.keys(a.job).length===4&&JSON.stringify(a.input)===JSON.stringify(job.q_ml_s));
 requireOK(a.fields.length===2&&a.requested.length===2&&array(a.times_ms,20));
 requireOK(await sha256(JSON.stringify(a.requested[0]))==='3d1fefd61352162caa51b1eb12f285bb222416adb221fa389c8348a01ca257ea','baseline');
 const geo=geometry(a,ref),fields=[0,1].map(i=>decode(geo,a,i));
 const angle=fields[0].rows.map((r,i)=>difference(r.slice(7),fields[1].rows[i].slice(7)));
 requireOK(array(angle,20));
 return {a,job,geo,fields,angle,hash,text}
}
export function recompare(doc,base,trial){
 const x=doc.a.match;
 return [base,trial].map((model,arm)=>doc.fields[arm].rows.map((r,t)=>{
  let d=0;
  for(let [i,j]of x)for(let k=0;k<3;k++)d+=(model.uv[3*(4163*t+i)+k]-doc.fields[arm].uv[3*(doc.fields[arm].count*t+j)+k])**2;
  return {rmse:Math.sqrt(d/x.length),jet:difference(r.slice(7),model.rows[t].slice(7))}
 }))
}
