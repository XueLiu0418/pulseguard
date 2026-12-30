/* Exploratory spatial diagnostics. Original P1/P1 cases and locked models are read-only. */
import {data,parseArray} from './core.js';
import {studyFile} from './resource.js';
import {unpack,inferField,project,assess,verifyField} from './operator.js';
import {sha256} from './mesh_io.js';
import {runs} from './release.js';
export const arms=['general','measured'],methods=['oc_weak','oc_data','oseen','weak','data','stokes'],projections=['none','attached','hull'];
export const regions=['sac','near','core','fluid','domain'],widths=[0.25,0.5,1],floors=[0,5,10,25];
export const strata={strict:['044','049'],fold:['015','016','023','038','051'],branch:['025'],relaxed:['024']};
export const ids=Object.values(strata).flat();
export const split=id=>Object.keys(strata).find(k=>strata[k].includes(id));
const ensure=(ok,key)=>{if(!ok)throw Error('Integrity · '+key)};
const mean=v=>v.reduce((s,x)=>s+x,0)/v.length;
const finite=x=>Number.isFinite(x)?x:null;
const bankFor=method=>method.startsWith('oc_')||method==='oseen'?'oseen':'holdout';
const cache=new Map();
async function bin(file,meta){
 const key=meta.sha256;
 if(cache.has(key)){const value=cache.get(key);cache.delete(key);cache.set(key,value);return value}
 const response=await studyFile(file);
 if(!response.ok)throw Error('HTTP '+response.status+' · '+file);
 const buf=await response.arrayBuffer();
 ensure(buf.byteLength===meta.bytes&&await sha256(buf)===key,file);
 cache.set(key,buf);
 while(cache.size>10)cache.delete(cache.keys().next().value);
 return buf
}
const matrix=async (key,d)=>unpack(await bin(key+'.bin',d),d);
export function checkSplit(id,b,m,source,transfer,entry){
 const locked=['strict','relaxed'].includes(split(id));
 const train=strata.fold.filter(c=>c!==id);
 ensure(ids.includes(id)&&m.id===id&&m.n===entry.n&&m.seal===source.seal&&m.mesh_sha256===entry.mesh&&!!m.convective===(b==='oseen'),'mesh / model');
 ensure(m.train.length===train.length&&train.every(c=>m.train.includes(c))&&!m.train.includes(id),'split');
 ensure(locked?m.lock===transfer.lock&&m.lock&&transfer.training.join()===train.join():!m.lock,'lock');
 ensure(m.inputs.length===2&&m.inputs.every(v=>v.length===20&&v.every(t=>t>0&&t<8)),'wave');
 ensure(m.seeds.join()==='129,230,331','seeds')
}
export async function evaluate(id,method='oc_weak',projection='none'){
 ensure(ids.includes(id)&&methods.includes(method)&&projections.includes(projection),'inputs');
 const bank=bankFor(method),mode=method.replace(/^oc_/,''),stem=bank+'_'+id,run=runs.find(r=>r.id===id&&r.order===1);
 const [m,source,transfer,wall]=await Promise.all([data(stem),data(bank),data('transfer_set'),data('wall_index')]);
 const entry=wall[id];checkSplit(id,bank,m,source,transfer,entry);
 const learned=mode==='data'||mode==='weak';
 const [wb,spatial,op,weights,...truth]=await Promise.all([
  bin('wall_'+id+'.bin',entry),
  bin(run.shape+'.json',{sha256:entry.shape,bytes:entry.shape_bytes}),
  matrix(stem,m.operator),
  learned?matrix(stem+'_'+mode,m.models[mode]):null,...arms.map(k=>matrix('holdout_'+id+'_'+k,m.refs[k]))
 ]);
 const raw=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(spatial));
 const n=m.n,xyz=parseArray(raw.x),tags=new Uint8Array(wb,n*8,n),distance=new Float64Array(wb,0,n);
 ensure(xyz.length===3*n&&distance.every(x=>x>=0&&Number.isFinite(x))&&tags.every((t,i)=>t<=2&&((t===1)===(distance[i]===0)))&&entry.interior===tags.filter(x=>x===0).length,'wall');
 const weightsByRegion={sac:op.sac_weight,domain:op.domain_weight};
 ensure(op.sac_weight.length===n&&op.sac_weight.every((u,i)=>u>=-1e-10&&u<=op.domain_weight[i]+1e-6&&op.domain_weight[i]>0),'volume');
 const pred=m.inputs.map(q=>inferField(m,op,mode,weights,q)),checkpoint=verifyField(m,mode,pred);
 const results=pred.map((p,k)=>{
   const y=project(m,op,p,projection),target=truth[k];
   const ref={...target,...assess(m,op,target)},score=assess(m,op,y,ref);
   ensure([score.rmse,score.angle,score.rel].every(Number.isFinite),'score');
   return {prediction:y,reference:target,jet:score.rows.map(x=>x.angle),residual:score.rows.map(x=>x.residual),sac:score.rmse}
 });
 const table=run.transfer?transfer[bank==='holdout'?'stokes':'oseen'][id]:source.per_case[id];
 const field=table[(learned?mode+'_ensemble':mode)+'_'+projection];
 const original=field?.sac_rmse_mm_s,estimate=mean(results.map(x=>x.sac));
 const jet=mean(results.map(x=>mean(x.jet)));
 ensure(Math.abs(estimate-original)<0.003&&Math.abs(jet-field.jet_error_deg)<0.01,'source agreement · '+JSON.stringify([estimate,original,jet,field?.jet_error_deg,results.map(z=>z.sac)]));
 return {id,method,projection,run,raw,xyz,n,weightsByRegion,results,distance,tags,stamp:{
  id,role:split(id),method,projection,training:m.train,donor:run.trace,
  seeds:learned?m.seeds:[],checkpoint_max_abs:learned?checkpoint:null,
  mesh_sha256:m.mesh_sha256,geometry_sha256:entry.shape,distance_sha256:entry.sha256,operator_sha256:m.operator.sha256,
  network_sha256:learned?m.models[mode].sha256:null,reference_sha256:arms.map(k=>m.refs[k].sha256),transfer_lock:m.lock||null,seal:m.seal,
  two_wave_sac_mm_s:estimate,frozen_target_mm_s:original,two_wave_jet_deg:jet,target_jet_deg:field.jet_error_deg
 }}
}
export function regionWeights(state,region,width){
 ensure(regions.includes(region)&&widths.includes(width),'region');
 const {weightsByRegion:w,tags,distance,n}=state;
 if(region==='domain')return w.domain;
 if(region==='sac')return w.sac;
 return Float64Array.from({length:n},(_,i)=>tags[i]||region==='near'&&distance[i]>width||region==='core'&&distance[i]<=width?0:w.sac[i])
}
const create=()=>({w:0,e:0,speed:0,bias:0,dir:0,ref:0,abs:0,p:0,angularWeight:0,theta:0,count:0,angularN:0});
function summarize(r){
 if(!r.w)return null;
 const root=k=>Math.sqrt(Math.max(0,r[k]/r.w));
 ensure(Math.abs(r.e-r.speed-r.dir)<1e-8*Math.max(1,r.e),'error decomposition');
 return {observations:r.count,weight:r.w,rmse:root('e'),relative:r.ref>0?100*Math.sqrt(r.e/r.ref):null,speed:root('speed'),bias:r.bias/r.w,
  direction:root('dir'),directionPct:r.e>0?100*r.dir/r.e:null,ref:root('ref'),mean:r.abs/r.w,pressure:root('p'),
  angle:r.angularWeight>0?r.theta/r.angularWeight:null,angleCoverage:100*r.angularWeight/r.w,validAngles:r.angularN}
}
export function point(state,arm,t,i){
 const {n,xyz,distance,results}=state,{prediction:p,reference:r}=results[arm];
 ensure(Number.isInteger(i)&&i>=0&&i<n&&Number.isInteger(t)&&t>=0&&t<20,'point');
 const j=t*n+i;
 const get=arr=>Array.from(arr.subarray(3*j,3*j+3),v=>v*1000),a=get(p.uv),b=get(r.uv),diff=a.map((x,k)=>x-b[k]);
 const speed=Math.hypot(...a)-Math.hypot(...b),error=Math.hypot(...diff);
 return {vertex:i,xyz:Array.from(xyz.subarray(3*i,3*i+3)),wall:distance[i],predicted:a,reference:b,error,speed,direction:Math.sqrt(Math.max(0,error**2-speed**2)),pressure:p.p[j]-r.p[j]}
}


export function summarizeCase(state,arm,region='sac',width=.5,floor=5,keepMap=true){
 ensure([0,1].includes(arm)&&floors.includes(floor),'settings');
 const {n,results}=state,{prediction:p,reference:r,jet,residual}=results[arm];
 const w=regionWeights(state,region,width),all=create(),rows=[],errors=keepMap?new Float32Array(n*20):null;
 let nodes=0;
 for(let i=0;i<n;i++)if(w[i]>0)nodes++;
 for(let t=0;t<20;t++){
  const row=create();let worst=-1,peak=-1;
  for(let i=0;i<n;i++){
   const weight=w[i];if(!(weight>0))continue;
   const j=t*n+i,k=j*3;
   const x=p.uv[k]*1000,y=p.uv[k+1]*1000,z=p.uv[k+2]*1000;
   const a=r.uv[k]*1000,b=r.uv[k+1]*1000,c=r.uv[k+2]*1000;
   const ps=Math.sqrt(x*x+y*y+z*z),rs=Math.sqrt(a*a+b*b+c*c),err2=(x-a)**2+(y-b)**2+(z-c)**2;
   const err=Math.sqrt(err2),sp=ps-rs,dr=Math.max(0,err2-sp*sp);
   row.w+=weight;row.count++;row.ref+=weight*rs*rs;
   row.e+=weight*err2;row.speed+=weight*sp*sp;row.dir+=weight*dr;row.bias+=weight*sp;
   row.abs+=weight*err;row.p+=weight*(p.p[j]-r.p[j])**2;
   if(rs>0&&ps>0&&rs>=floor&&ps>=floor){
    row.theta+=weight*Math.acos(Math.min(1,Math.max(-1,(x*a+y*b+z*c)/(ps*rs))))*180/Math.PI;
    row.angularWeight+=weight;row.angularN++
   }
   if(err>peak){worst=i;peak=err}
   if(keepMap)errors[j]=err
  }
  for(const k of Object.keys(row))all[k]+=row[k];
  rows.push({frame:t+1,phase:5*t,jet:jet[t],residual:residual[t],worst,peak:finite(peak>=0?peak:NaN),scores:summarize(row)})
 }
 const total=summarize(all);
 if(region==='sac')ensure(Math.abs(results[arm].sac-total.rmse)<0.0005,'sac reproduction');
 return {id:state.id,arm,method:state.method,projection:state.projection,region,width,floor,nodes,rows,total,errors,weights:w,
   meanJet:mean(jet),meanResidual:residual.every(Number.isFinite)?mean(residual):null,stamp:state.stamp}
}
export const columns=['rmse','relative','speed','direction','directionPct','bias','mean','ref','angle','angleCoverage','pressure','observations','validAngles','weight'];
const headings=['id','split','method','projection','arm','region','wall_cut_mm','angle_floor_mm_s','vertices','frame_1based','phase_pct','jet_deg','neck_imbalance_pct','peak_vertex_0based','peak_mm_s','rmse_mm_s','relative_l2_pct','speed_rmse_mm_s','direction_term_mm_s','direction_squared_share_pct','speed_bias_mm_s','mean_vector_error_mm_s','reference_rms_mm_s','mean_local_angle_deg','local_angle_weight_pct','pressure_rmse_pa','node_frames','valid_local_angles','volume_weight_mm3_frames','mesh_sha256','operator_sha256','network_sha256','reference_sha256'];
export function exportRows(cases){
 return [headings,...cases.flatMap(z=>[...z.rows,{frame:'cycle',jet:z.meanJet,residual:z.meanResidual,scores:z.total}].map(row=>[
   z.id,split(z.id),z.method,z.projection,arms[z.arm],z.region,z.width,z.floor,z.nodes,row.frame,row.phase??'',row.jet,row.residual??'',row.worst>=0?row.worst:'',row.peak??'',
   ...columns.map(k=>row.scores?.[k]??''),z.stamp.mesh_sha256,z.stamp.operator_sha256,z.stamp.network_sha256||'',z.stamp.reference_sha256[z.arm]
 ]))]
}

