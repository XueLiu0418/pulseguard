// Independent on-device implementation of the common-support vector comparison.
// SI velocity, mm^2 pixels, zero-based phase and voxel identifiers.
export const arms3=['generic','scaled','measured'],arms2=['proximal','distal'];
export const views=['center','box','core','full_box','full_center','inset','nonzero','previous'];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], norm=a=>Math.hypot(...a);
const mean=a=>a.length?a.reduce((p,c)=>p+c,0)/a.length:null;
const rms=a=>Math.sqrt(mean(a.map(x=>x*x)));
const median=a=>{if(!a.length)return null;const x=a.slice().sort((a,b)=>a-b),h=x.length>>1;return x.length%2?x[h]:(x[h-1]+x[h])/2};
const ratio=a=>median(a.filter(p=>p.qin_ml_s>1e-9).map(p=>100*Math.abs(p.qin_ml_s-p.qout_ml_s)/p.qin_ml_s));
const argmax=a=>a.indexOf(Math.max(...a));
const angle=(u,v)=>u&&v?Math.atan2(Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]),dot(u,v))*180/Math.PI:null;
const modeKey=k=>k==='previous'?'_previous':k==='box'||k==='full_box'?'_box':'';
function jet(v,section,start,n,area){
 let q=0,r=0,peak=0,X=0,Y=0,Z=0,empty=0;
 for(const i of section){
  const o=start+3*i,x=v[o],y=v[o+1],z=v[o+2],f=n[0]*x+n[1]*y+n[2]*z;
  if(x===0&&y===0&&z===0)empty++;
  if(f>0){q+=f;peak=Math.max(peak,f);X+=f*x;Y+=f*y;Z+=f*z}else r-=f;
 }
 const a=Math.hypot(X,Y,Z),axis=(q>0&&peak>1e-9&&a>1e-9*q)?[X/a,Y/a,Z/a]:null;
 return {axis,empty,qin_ml_s:area*q,qout_ml_s:area*r}
}
function field(v,w,ids,offset){
 let square=0,mad=0,speed=0,bias=0,zero=0;
 for(const id of ids){
  const i=offset+3*id,x=v[i],y=v[i+1],z=v[i+2],a=w[i],b=w[i+1],c=w[i+2];
  const d=(x-a)**2+(y-b)**2+(z-c)**2,ds=Math.hypot(x,y,z)-Math.hypot(a,b,c);
  square+=d;mad+=Math.sqrt(d);speed+=ds*ds;bias+=ds;if(a===0&&b===0&&c===0)zero++
 }
 const n=ids.length;
 return {rmse_mm_s:1000*Math.sqrt(square/n),mae_mm_s:1000*mad/n,speed_rmse_mm_s:1000*Math.sqrt(speed/n),speed_bias_mm_s:1000*bias/n,zero}
}
export function regions(g,view){
 const {n,t,level,eroded,interior,ref}=g,cut=+(view==='inset'),sac=[],neck=[];
 for(let i=0;i<n;i++){
  if(view==='core'&&!eroded[i]||view.startsWith('full_')&&!interior[i])continue;
  if(view==='nonzero'){
   let ok=true;for(let f=0;f<t;f++){let j=3*(i+n*f);if(ref[j]===0&&ref[j+1]===0&&ref[j+2]===0){ok=false;break}}
   if(!ok)continue
  }
  if(level[i]===cut)neck.push(i);else if(level[i]>cut)sac.push(i)
 }
 return {sac,neck,cut}
}
export function canScore(g,m,view){
 if(!views.includes(view)||!m.arms.every(a=>m.fields[a+modeKey(view)]))return false;
 const r=regions(g,view);return r.sac.length>0&&r.neck.length>=3
}
export function compare(g,m,view='center'){
 const {n,t,normal,area,ref,inlet_peak}=g,{arms}=m;
 if(!canScore(g,m,view))throw Error('Insufficient held-out support');
 const {sac,neck,cut}=regions(g,view);
 const streams=Object.fromEntries(arms.map(k=>[k,m.fields[k+modeKey(view)]]));
 const frames=[],models={},contrasts={},nulls=new Float64Array(3*n*t);
 let zeros=0,empty=0;
 for(let f=0;f<t;f++){
  const offset=f*n*3,rr=jet(ref,neck,offset,normal,area),rf=field(nulls,ref,sac,offset);
  const p={frame:f,phase:f/t,reference_qin_ml_s:rr.qin_ml_s,reference_qout_ml_s:rr.qout_ml_s,reference_rms_mm_s:rf.rmse_mm_s,reference_axis:rr.axis,common_angle:!!rr.axis};
  empty+=rr.empty;zeros+=rf.zero;
  for(let k of arms){
   const u=streams[k],z=jet(u,neck,offset,normal,area);
   p[k]={...field(u,ref,sac,offset),...z,angle_deg:angle(z.axis,rr.axis)};
   if(!z.axis)p.common_angle=false
  }
  frames.push(p)
 }
 const common=frames.filter(x=>x.common_angle),ref_rms_mm_s=rms(frames.map(p=>p.reference_rms_mm_s));
 if(!(ref_rms_mm_s>1e-5))throw Error('No measurable reference speed');
 const neck_peak=argmax(frames.map(p=>p.reference_qin_ml_s));
 for(const k of arms){
  const series=key=>frames.map(p=>p[k][key]),vals=series('rmse_mm_s'),err=rms(vals);
  const angleAt=i=>frames[i]?.common_angle?frames[i][k].angle_deg:null;
  models[k]={rmse_mm_s:err,nrmse_pct:100*err/ref_rms_mm_s,mean_phase_rmse_mm_s:mean(vals),
   speed_bias_mm_s:mean(series('speed_bias_mm_s')),speed_rmse_mm_s:rms(series('speed_rmse_mm_s')),
   mae_mm_s:mean(series('mae_mm_s')),phase_worst_mm_s:Math.max(...vals),
   mean_angle_deg:mean(common.map(p=>p[k].angle_deg)),angle_at_neck_peak_deg:angleAt(neck_peak),angle_at_inlet_peak_deg:angleAt(inlet_peak),
   angle_frames:common.length,valid_angles:frames.filter(p=>p[k].angle_deg!=null).length,
   mean_qin_ml_s:mean(series('qin_ml_s')),inward_flux_rmse_ml_s:rms(frames.map(p=>p[k].qin_ml_s-p.reference_qin_ml_s)),
   median_abs_net_pct:ratio(frames.map(p=>p[k]))}
 }
 for(let i=0;i<arms.length;i++)for(let j=i+1;j<arms.length;j++){
  const a=arms[j],b=arms[i],one=models[a],two=models[b],d={};
  for(let x of ['rmse_mm_s','nrmse_pct','mean_angle_deg','angle_at_neck_peak_deg','angle_at_inlet_peak_deg','inward_flux_rmse_ml_s'])d[x]=(one[x]==null||two[x]==null)?null:one[x]-two[x];
  d.phase_wins=frames.filter(p=>p[a].rmse_mm_s<p[b].rmse_mm_s).length;
  d.rms_field_distance_mm_s=rms(frames.map((p,f)=>field(streams[a],streams[b],sac,3*f*n).rmse_mm_s));
  contrasts[a+'_minus_'+b]=d
 }
 const timeline=Object.fromEntries(arms.map(k=>[k,frames.map(f=>[f[k].rmse_mm_s,f.common_angle?f[k].angle_deg:null,f[k].qin_ml_s])]));
 timeline.reference=frames.map(f=>f.reference_qin_ml_s);
 return {timeline,n_sac:sac.length,n_neck:neck.length,n_frames:t,common_angles:common.length,neck_peak,inlet_peak,
  ref_rms_mm_s,reference_mean_qin_ml_s:mean(frames.map(p=>p.reference_qin_ml_s)),
  reference_median_abs_net_pct:ratio(frames.map(p=>({qin_ml_s:p.reference_qin_ml_s,qout_ml_s:p.reference_qout_ml_s}))),
  reference_net_ml_s:mean(frames.map(p=>p.reference_qin_ml_s-p.reference_qout_ml_s)),
  zero_sac_samples:zeros,zero_neck_samples:empty,models,contrasts,frames,sac,neck,cut,streams}
}
export function verifyTimeline(ref,calculated){
 const match=(x,y)=>x===null?y===null:Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x-y)<=1e-7+Math.abs(x)*1e-10;
 const bad=tag=>{throw Error('PGPAIR · timeline '+tag)};
 if(!ref||!calculated||Object.keys(ref).length!==Object.keys(calculated).length)bad('channels');
 for(const [arm,frames] of Object.entries(calculated)){
  const check=ref[arm];
  if(!Array.isArray(check)||check.length!==frames.length)bad(arm);
  frames.forEach((row,i)=>{
   const data=check[i];
   if(arm==='reference'){if(!match(row,data))bad('reference')}
   else if(!Array.isArray(data)||data.length!==3||row.some((value,k)=>!match(value,data[k])))bad(arm);
  })
 }
 return true
}
export function tabulate(g,m){
 return Object.fromEntries(views.filter(v=>canScore(g,m,v)).map(v=>[v,compare(g,m,v)]))
}
export function summaryOf({frames,sac,neck,streams,cut,...summary}){return summary}

