import { r as runs, d as data, p as parseArray, s as studyFile, a as sha256, $, S, t as toast, L, m as modal, e as ea, c as csv, F, b as controls$1, f as $$, g as title, I, h as btn, i as save, j as player, k as group, l as icons, n as num$2, o as stat, q as active$3, u as renderScene, v as tick, w as ras, x as toNii, y as avg$1, z as checkNeck, A as cardTitle, B as flag, C as units, D as fields, E as rec, G as maskQC, H as D, J as caseName, K as fileBytes, M as readNii, N as match$1, O as ijk, P as checkRow, Q as chart, R as choice, T as timelineLegend, U as canvas, V as validateConfig, W as spacing, X as native, Y as linked, Z as digest$1, _ as ready$2, a0 as transport, a1 as cases$1, a2 as ids$2, a3 as cohortRuns, a4 as switchAnatomy, a5 as inletTitle, a6 as plotframe, a7 as pretty, a8 as link$4, a9 as maxi, aa as toolbar$1, ab as computeStability, ac as signed, ad as followupLabel, ae as label$6, af as palette$1, ag as pairTitle, ah as limits$2, ai as localNote, aj as resetCam, ak as availableRuns, al as name$1, am as legend$1, an as desc, ao as clinicalText, ap as evidence$1, aq as dependencies, ar as notice$1, as as pick$3, at as evidenceBundle, au as useName, av as records$1, aw as findEvidence, ax as scope, ay as uses, az as cancel, aA as extract$1, aB as release, aC as expected, aD as isReady, aE as propose, aF as difference, aG as signed$1, aH as arms$1, aI as flowLabel, aJ as segTitle, aK as portPoint, aL as cuts, aM as nearestVertex, aN as readExchange, aO as equalMask, aP as parseQ, aQ as profile, aR as resolveVertex, aS as fromVolume, aT as maskData, aU as preflight, aV as samples, aW as reading$1, aX as gradient, aY as xyz, aZ as nseg, a_ as validIndex, a$ as mapTraces, b0 as unpack$2, b1 as compare$2, b2 as pitch, b3 as comparisons, b4 as scene$2, b5 as vec$2, b6 as refs, b7 as lagValue, b8 as pinnedPTV, b9 as timeSeries, ba as cache$3, bb as error$2, bc as distance, bd as arms$2, be as expand, bf as compare$3, bg as direct, bh as digest$2, bi as dataset, bj as note$1, bk as runLabel, bl as warn } from './pg-entry-871f8cbb6b5b.js';
import { w as why$1, t as thresholdText, m as method$2, p as pct$1, a as pp, b as mm$1, c as caution$1, l as ls, s as signed$2, u as unit$1, d as credit, e as urlTag } from './pg-cmha_text-df5397df806a.js';

// Static vector mark for self-contained offline reports, in the same ink as the site.
const emblem=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="30" height="30" aria-hidden="true" style="vertical-align:middle;margin:0 8px 2px 0">
<path fill="#102c4b" d="M1 20C9 20 14 3 26 3H29C39 3 46 10 46 19s-7 16-17 16H16l6-8h7c5 0 8.7-3.1 8.7-8S34 11 29 11h-3C18 11 12 23 1 20Z"/>
<path fill="#1663ba" d="M1 45c13-1 12-23 27-23h.8c2.9 0 5-1.6 5-4s-2.1-4-5-4C11 14 12 29 1 31z"/></svg>`;
const masthead=`<span style="display:inline-flex;align-items:center;vertical-align:middle;font:700 19px/1 'Segoe UI','Microsoft YaHei',sans-serif;letter-spacing:-.65px;color:#142338">${emblem}PulseGuard</span>`;

/* Shared-point spatial modes are fixed per site. Dynamic layer is recomputed for each trace.
   Coordinates are RAS mm. m/s times mm² is mL/s. */
function unpack$1(buf,manifest){
 if(buf.byteLength!==manifest.bytes)throw Error('Length mismatch');
 const views={};for(const [k,[off,count]] of Object.entries(manifest.layout))views[k]=new Float32Array(buf,4*off,count);
 return views
}
function degrees$1(a,b){
 let c=0,x=0,y=0;for(let j=0;j<3;j++){c+=a[j]*b[j];x+=a[j]**2;y+=b[j]**2;}
 if(!(x*y>1e-37))return null;
 return 180/Math.PI*Math.acos(Math.max(-1,Math.min(1,c/Math.sqrt(x*y))))
}
function response(w,j,z){
 const l='layer'+j+'_',A=w[l+0],b=w[l+1],C=w[l+2],d=w[l+3];
 const t=new Float64Array(32),y=new Float64Array(12);
 for(let i=0;i<32;i++){
   let v=b[i];for(let k=0;k<6;k++)v+=A[6*i+k]*z[k];t[i]=v/(1+Math.exp(-v));
 }
 for(let i=0;i<12;i++){
   let v=d[i];for(let k=0;k<32;k++)v+=C[32*i+k]*t[k];y[i]=v;
 }
 return y
}
function inferField(m,a,mode,w,q){
 if(q.length!==20||!q.every(t=>Number.isFinite(t)&&t>0&&t<8))throw Error('Input wave');
 if(m.convective)return convection(m,a,mode,w,q);
 const n=m.n,uv=new Float32Array(60*n),p=new Float32Array(20*n),mean=q.reduce((x,t)=>x+t/50,0);
 const z=q.map(x=>x/2.5),r=new Float64Array(4*n);
 const start=performance.now();
 for(let t=0;t<20;t++){
  const f=[z[t]-1,z[t]*z[t]-1,z[(t+19)%20]-1,z[(t+18)%20]-1,z[(t+1)%20]-z[(t+19)%20],mean-1];
  r.fill(0);
  if(mode!=='stokes'){
   for(let j=0;j<3;j++){
    const y=response(w,j,f),h=w['spatial'+j];
    for(let i=0,b=0;i<4*n;i++){
      let sum=0;for(let k=0;k<12;k++)sum+=h[b++]*y[k];
      r[i]+=sum*z[t]/3;
    }
   }
  }
  for(let i=0;i<n;i++){
   for(let j=0;j<3;j++)uv[3*(n*t+i)+j]=r[i*4+j]+a.prior_u[i*3+j]*q[t];
   p[t*n+i]=r[4*i+3]*100+a.prior_p[i]*q[t];
  }
 }
 if(!uv.every(Number.isFinite)||!p.every(Number.isFinite))throw Error('Non-finite field');
 return {p,uv,elapsed:performance.now()-start}
}
// Four relaxed Oseen steps at each of three offline flow levels. Interpolate
// per-unit fields, then bound each learned correction BEFORE seed averaging.
function convection(m,a,mode,w,q){
 const start=performance.now(),n=m.n,uv=new Float32Array(n*60),p=new Float32Array(n*20),r=new Float64Array(n*4);
 const z=q.map(v=>v/2.5),mean=z.reduce((x,y)=>x+y/20,0),u=a.raw_u,pr=a.raw_p,h=a.raw_rates;
 if(h.length!==3||!['oseen','data','weak'].includes(mode))throw Error('Anchor information');
 const buf=new Float64Array(4);
 for(let t=0;t<20;t++){
  const qt=q[t],l=qt<=h[1]?0:1,k=Math.min(1,Math.max(0,(qt-h[l])/(h[l+1]-h[l]))),b0=l*n;
  const f=[z[t]-1,z[t]*z[t]-1,z[(t+19)%20]-1,z[(t+18)%20]-1,z[(t+1)%20]-z[(t+19)%20],mean-1];
  const seeds=mode==='oseen'?[]:[0,1,2].map(j=>[response(w,j,f),w['spatial'+j]]);
  let imbalance=0;
  for(let i=0;i<n;i++){
    const offset=4*i,m0=b0+i;
    let sq=0;
    for(let j=0;j<3;j++){
     const v=qt*((1-k)*u[3*m0+j]+k*u[3*(m0+n)+j]);r[offset+j]=v;sq+=v*v;
    }
    let pressure=qt*((1-k)*pr[m0]+k*pr[m0+n]);
    const lim=.45*Math.sqrt(sq)+.012*z[t];
    for(const [y,s] of seeds){
     let b=12*offset;
     for(let j=0;j<4;j++){let v=0;for(let c=0;c<12;c++)v+=s[b++]*y[c];buf[j]=v*z[t];}
     const factor=1/(3*Math.sqrt(1+(buf[0]**2+buf[1]**2+buf[2]**2)/(lim*lim)));
     for(let j=0;j<3;j++)r[offset+j]+=buf[j]*factor;
     pressure+=100*buf[3]/3;
    }
    p[t*n+i]=pressure;
    for(let j=0;j<3;j++)imbalance+=a.c[3*i+j]*r[offset+j];
  }
  // The same linear global outlet correction applies to every seed.
  if(!seeds.length)imbalance=0;
  for(let i=0;i<n;i++)for(let j=0;j<3;j++)uv[(n*t+i)*3+j]=r[4*i+j]-imbalance*a.d[3*i+j];
 }
 if(!uv.every(Number.isFinite)||!p.every(Number.isFinite))throw Error('Non-finite field');
 return {p,uv,elapsed:performance.now()-start}
}
function verifyField(m,mode,pair){
 if(mode==='stokes'||mode==='oseen')return 0;
 let err=0;const info=m.models[mode];
 const idx=info.vertices;
 for(let k=0;k<2;k++)for(let [tt,t] of [0,5,19].entries())for(let [p,i] of idx.entries())for(let j=0;j<4;j++){
  const v=j===3?pair[k].p[m.n*t+i]/100:pair[k].uv[3*(m.n*t+i)+j];
  err=Math.max(err,Math.abs(v-info.checks[k][tt][p][j]));
 }
 if(!(err<3e-5))throw Error('Network verification failed');return err
}
function project$1(m,a,raw,where){
 if(where==='none')return raw;
 const p=where==='attached'?0:where==='hull'?1:-1;
 if(p<0)throw Error('Projection');
 const {n}=m,z=new Float32Array(raw.uv.length);
 for(let t=0;t<20;t++){
   let v=0,off=3*n*t;
   for(let k=0;k<3*n;k++)v+=raw.uv[off+k]*a.fun[3*p*n+k];
   for(let k=0;k<3*n;k++)z[off+k]=raw.uv[off+k]-v*a.direction[3*p*n+k];
 }
 return {...raw,uv:z}
}
function integrate(m,a,v,t){
 const {n,triangles}=m;
 const offset=3*t*n;
 let net=0,hull=0,vol=0;
 const vv=new Float64Array(9),normal=new Float64Array(3),qq=new Float64Array(3),M=new Float64Array(3),port=new Float64Array(m.ports);
 for(let k=0;k<3*n;k++){
   let val=v[offset+k];hull+=val*a.fun[3*n+k];net+=val*a.fun[k];
   for(let r=0;r<m.ports;r++)port[r]+=val*a.port_function[3*n*r+k];
 }
 for(let i=0;i<triangles;i++){
   const area=Math.hypot(a.A[3*i],a.A[3*i+1],a.A[3*i+2]);
   if(!area)continue;
   for(let j=0;j<3;j++)normal[j]=a.A[3*i+j]/area;
   let pos=0,sum=0;
   for(let l=0;l<3;l++){
    let d=0;
    for(let j=0;j<3;j++){
     let c=0;for(let k=0;k<4;k++)c+=a.B[12*i+4*l+k]*v[offset+3*a.t[4*i+k]+j];
     vv[3*l+j]=c;d+=c*normal[j];
    }
    qq[l]=d;sum+=d;if(d>0)pos++;
   }
   if(pos===0)continue;
   if(pos>=2){
     vol+=area*sum/3;
     for(let j=0;j<3;j++)M[j]+=area/12*((vv[j]+vv[j+3]+vv[j+6])*sum+vv[j]*qq[0]+vv[j+3]*qq[1]+vv[j+6]*qq[2]);
   }
   if(pos===1||pos===2){
     const i0=qq.findIndex(x=>pos===1?x>0:x<=0),i1=(i0+1)%3,i2=(i0+2)%3,s=qq[i0];
     const w1=s/(s-qq[i1]),w2=s/(s-qq[i2]),sub=(pos===2?-1:1)*area*w1*w2*s;
     vol+=sub/3;
     for(let j=0;j<3;j++){
      const x=vv[i0*3+j];M[j]+=sub/12*(4*x+w1*(vv[i1*3+j]-x)+w2*(vv[i2*3+j]-x));
     }
   }
 }
 const residual=vol>1e-12?100*Math.abs(net)/vol:null;
 const jet=Array.from(M,z=>vol>1e-12?z/vol:NaN);
 return {net,hull,positive:vol,out:vol-net,residual,jet,speed:Math.hypot(...jet),inlet:-port[0],ports:Array.from(port),imbalance:Math.abs(port[0])>1e-12?100*Math.abs(port.reduce((x,y)=>x+y,0)/port[0]):null}
}
function assess(m,a,calc,truth=null){
 const rows=[];let total=0,ref=0,w=0,begin=performance.now();
 for(let t=0;t<20;t++){
   const row=integrate(m,a,calc.uv,t);
   if(truth){
    let ws=0,e=0,ss=0;
    for(let i=0;i<m.n;i++){
     const u=a.sac_weight[i];ws+=u;
     for(let k=0;k<3;k++){
      let b=3*(m.n*t+i)+k;e+=u*(calc.uv[b]-truth.uv[b])**2;ss+=u*truth.uv[b]**2;
     }
    }
    total+=e;w+=ws;ref+=ss;
    row.rmse=1000*Math.sqrt(e/ws);row.angle=degrees$1(row.jet,truth.rows[t].jet);row.refJet=truth.rows[t].jet;
   }
   rows.push(row);
 }
 return {rows,ms:performance.now()-begin,rmse:!truth?null:1000*Math.sqrt(total/w),rel:!truth?null:100*Math.sqrt(total/ref),angle:truth&&rows.every(r=>r.angle!=null)?rows.reduce((s,r)=>s+r.angle/20,0):null}
}

/* Exploratory spatial diagnostics. Original P1/P1 cases and locked models are read-only. */
const arms=['general','measured'],methods=['oc_weak','oc_data','oseen','weak','data','stokes'],projections=['none','attached','hull'];
const regions$1=['sac','near','core','fluid','domain'],widths=[0.25,0.5,1],floors=[0,5,10,25];
const strata={strict:['044','049'],fold:['015','016','023','038','051'],branch:['025'],relaxed:['024']};
const ids$1=Object.values(strata).flat();
const split=id=>Object.keys(strata).find(k=>strata[k].includes(id));
const ensure$1=(ok,key)=>{if(!ok)throw Error('Integrity · '+key)};
const mean$2=v=>v.reduce((s,x)=>s+x,0)/v.length;
const finite$1=x=>Number.isFinite(x)?x:null;
const bankFor=method=>method.startsWith('oc_')||method==='oseen'?'oseen':'holdout';
const cache$2=new Map();
async function bin$1(file,meta){
 const key=meta.sha256;
 if(cache$2.has(key)){const value=cache$2.get(key);cache$2.delete(key);cache$2.set(key,value);return value}
 const response=await studyFile(file);
 if(!response.ok)throw Error('HTTP '+response.status+' · '+file);
 const buf=await response.arrayBuffer();
 ensure$1(buf.byteLength===meta.bytes&&await sha256(buf)===key,file);
 cache$2.set(key,buf);
 while(cache$2.size>10)cache$2.delete(cache$2.keys().next().value);
 return buf
}
const matrix$1=async (key,d)=>unpack$1(await bin$1(key+'.bin',d),d);
function checkSplit(id,b,m,source,transfer,entry){
 const locked=['strict','relaxed'].includes(split(id));
 const train=strata.fold.filter(c=>c!==id);
 ensure$1(ids$1.includes(id)&&m.id===id&&m.n===entry.n&&m.seal===source.seal&&m.mesh_sha256===entry.mesh&&!!m.convective===(b==='oseen'),'mesh / model');
 ensure$1(m.train.length===train.length&&train.every(c=>m.train.includes(c))&&!m.train.includes(id),'split');
 ensure$1(locked?m.lock===transfer.lock&&m.lock&&transfer.training.join()===train.join():!m.lock,'lock');
 ensure$1(m.inputs.length===2&&m.inputs.every(v=>v.length===20&&v.every(t=>t>0&&t<8)),'wave');
 ensure$1(m.seeds.join()==='129,230,331','seeds');
}
async function evaluate$1(id,method='oc_weak',projection='none'){
 ensure$1(ids$1.includes(id)&&methods.includes(method)&&projections.includes(projection),'inputs');
 const bank=bankFor(method),mode=method.replace(/^oc_/,''),stem=bank+'_'+id,run=runs.find(r=>r.id===id&&r.order===1);
 const [m,source,transfer,wall]=await Promise.all([data(stem),data(bank),data('transfer_set'),data('wall_index')]);
 const entry=wall[id];checkSplit(id,bank,m,source,transfer,entry);
 const learned=mode==='data'||mode==='weak';
 const [wb,spatial,op,weights,...truth]=await Promise.all([
  bin$1('wall_'+id+'.bin',entry),
  bin$1(run.shape+'.json',{sha256:entry.shape,bytes:entry.shape_bytes}),
  matrix$1(stem,m.operator),
  learned?matrix$1(stem+'_'+mode,m.models[mode]):null,...arms.map(k=>matrix$1('holdout_'+id+'_'+k,m.refs[k]))
 ]);
 const raw=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(spatial));
 const n=m.n,xyz=parseArray(raw.x),tags=new Uint8Array(wb,n*8,n),distance=new Float64Array(wb,0,n);
 ensure$1(xyz.length===3*n&&distance.every(x=>x>=0&&Number.isFinite(x))&&tags.every((t,i)=>t<=2&&((t===1)===(distance[i]===0)))&&entry.interior===tags.filter(x=>x===0).length,'wall');
 const weightsByRegion={sac:op.sac_weight,domain:op.domain_weight};
 ensure$1(op.sac_weight.length===n&&op.sac_weight.every((u,i)=>u>=-1e-10&&u<=op.domain_weight[i]+1e-6&&op.domain_weight[i]>0),'volume');
 const pred=m.inputs.map(q=>inferField(m,op,mode,weights,q)),checkpoint=verifyField(m,mode,pred);
 const results=pred.map((p,k)=>{
   const y=project$1(m,op,p,projection),target=truth[k];
   const ref={...target,...assess(m,op,target)},score=assess(m,op,y,ref);
   ensure$1([score.rmse,score.angle,score.rel].every(Number.isFinite),'score');
   return {prediction:y,reference:target,jet:score.rows.map(x=>x.angle),residual:score.rows.map(x=>x.residual),sac:score.rmse}
 });
 const table=run.transfer?transfer[bank==='holdout'?'stokes':'oseen'][id]:source.per_case[id];
 const field=table[(learned?mode+'_ensemble':mode)+'_'+projection];
 const original=field?.sac_rmse_mm_s,estimate=mean$2(results.map(x=>x.sac));
 const jet=mean$2(results.map(x=>mean$2(x.jet)));
 ensure$1(Math.abs(estimate-original)<0.003&&Math.abs(jet-field.jet_error_deg)<0.01,'source agreement · '+JSON.stringify([estimate,original,jet,field?.jet_error_deg,results.map(z=>z.sac)]));
 return {id,method,projection,run,raw,xyz,n,weightsByRegion,results,distance,tags,stamp:{
  id,role:split(id),method,projection,training:m.train,donor:run.trace,
  seeds:learned?m.seeds:[],checkpoint_max_abs:learned?checkpoint:null,
  mesh_sha256:m.mesh_sha256,geometry_sha256:entry.shape,distance_sha256:entry.sha256,operator_sha256:m.operator.sha256,
  network_sha256:learned?m.models[mode].sha256:null,reference_sha256:arms.map(k=>m.refs[k].sha256),transfer_lock:m.lock||null,seal:m.seal,
  two_wave_sac_mm_s:estimate,frozen_target_mm_s:original,two_wave_jet_deg:jet,target_jet_deg:field.jet_error_deg
 }}
}
function regionWeights(state,region,width){
 ensure$1(regions$1.includes(region)&&widths.includes(width),'region');
 const {weightsByRegion:w,tags,distance,n}=state;
 if(region==='domain')return w.domain;
 if(region==='sac')return w.sac;
 return Float64Array.from({length:n},(_,i)=>tags[i]||region==='near'&&distance[i]>width||region==='core'&&distance[i]<=width?0:w.sac[i])
}
const create=()=>({w:0,e:0,speed:0,bias:0,dir:0,ref:0,abs:0,p:0,angularWeight:0,theta:0,count:0,angularN:0});
function summarize(r){
 if(!r.w)return null;
 const root=k=>Math.sqrt(Math.max(0,r[k]/r.w));
 ensure$1(Math.abs(r.e-r.speed-r.dir)<1e-8*Math.max(1,r.e),'error decomposition');
 return {observations:r.count,weight:r.w,rmse:root('e'),relative:r.ref>0?100*Math.sqrt(r.e/r.ref):null,speed:root('speed'),bias:r.bias/r.w,
  direction:root('dir'),directionPct:r.e>0?100*r.dir/r.e:null,ref:root('ref'),mean:r.abs/r.w,pressure:root('p'),
  angle:r.angularWeight>0?r.theta/r.angularWeight:null,angleCoverage:100*r.angularWeight/r.w,validAngles:r.angularN}
}
function point$1(state,arm,t,i){
 const {n,xyz,distance,results}=state,{prediction:p,reference:r}=results[arm];
 ensure$1(Number.isInteger(i)&&i>=0&&i<n&&Number.isInteger(t)&&t>=0&&t<20,'point');
 const j=t*n+i;
 const get=arr=>Array.from(arr.subarray(3*j,3*j+3),v=>v*1000),a=get(p.uv),b=get(r.uv),diff=a.map((x,k)=>x-b[k]);
 const speed=Math.hypot(...a)-Math.hypot(...b),error=Math.hypot(...diff);
 return {vertex:i,xyz:Array.from(xyz.subarray(3*i,3*i+3)),wall:distance[i],predicted:a,reference:b,error,speed,direction:Math.sqrt(Math.max(0,error**2-speed**2)),pressure:p.p[j]-r.p[j]}
}


function summarizeCase(state,arm,region='sac',width=.5,floor=5,keepMap=true){
 ensure$1([0,1].includes(arm)&&floors.includes(floor),'settings');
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
    row.angularWeight+=weight;row.angularN++;
   }
   if(err>peak){worst=i;peak=err;}
   if(keepMap)errors[j]=err;
  }
  for(const k of Object.keys(row))all[k]+=row[k];
  rows.push({frame:t+1,phase:5*t,jet:jet[t],residual:residual[t],worst,peak:finite$1(peak>=0?peak:NaN),scores:summarize(row)});
 }
 const total=summarize(all);
 if(region==='sac')ensure$1(Math.abs(results[arm].sac-total.rmse)<0.0005,'sac reproduction');
 return {id:state.id,arm,method:state.method,projection:state.projection,region,width,floor,nodes,rows,total,errors,weights:w,
   meanJet:mean$2(jet),meanResidual:residual.every(Number.isFinite)?mean$2(residual):null,stamp:state.stamp}
}
const columns=['rmse','relative','speed','direction','directionPct','bias','mean','ref','angle','angleCoverage','pressure','observations','validAngles','weight'];
const headings$1=['id','split','method','projection','arm','region','wall_cut_mm','angle_floor_mm_s','vertices','frame_1based','phase_pct','jet_deg','neck_imbalance_pct','peak_vertex_0based','peak_mm_s','rmse_mm_s','relative_l2_pct','speed_rmse_mm_s','direction_term_mm_s','direction_squared_share_pct','speed_bias_mm_s','mean_vector_error_mm_s','reference_rms_mm_s','mean_local_angle_deg','local_angle_weight_pct','pressure_rmse_pa','node_frames','valid_local_angles','volume_weight_mm3_frames','mesh_sha256','operator_sha256','network_sha256','reference_sha256'];
function exportRows(cases){
 return [headings$1,...cases.flatMap(z=>[...z.rows,{frame:'cycle',jet:z.meanJet,residual:z.meanResidual,scores:z.total}].map(row=>[
   z.id,split(z.id),z.method,z.projection,arms[z.arm],z.region,z.width,z.floor,z.nodes,row.frame,row.phase??'',row.jet,row.residual??'',row.worst>=0?row.worst:'',row.peak??'',
   ...columns.map(k=>row.scores?.[k]??''),z.stamp.mesh_sha256,z.stamp.operator_sha256,z.stamp.network_sha256||'',z.stamp.reference_sha256[z.arm]
 ]))]
}

let state$2=null,cfg=null,summaries=[],marker=null,screen=null,ceiling=1;
let epoch$2=0,pool=null;
const presets=()=>({case:active$3().id,method:'oc_weak',projection:'none',arm:1,region:'sac',width:.5,floor:5});
const domains={case:ids$1,method:methods,projection:projections,arm:[0,1],region:regions$1,width:widths,floor:floors};
const method$1=k=>({oc_weak:L('Oseen + 物理约束','Oseen + physics'),oc_data:L('Oseen + 监督学习','Oseen + supervised'),oseen:L('Oseen 基线','Oseen baseline'),weak:L('Stokes + 物理约束','Stokes + physics'),data:L('Stokes + 监督学习','Stokes + supervised'),stokes:L('Stokes 基线','Stokes baseline')})[k];
const zone=k=>({sac:L('瘤囊体积','Full sac'),near:L('瘤内近壁','Near wall'),core:L('瘤内深部','Sac core'),fluid:L('瘤内非边界点','Interior sac'),domain:L('全流域','Full domain')})[k];
const correction=k=>({none:L('无校正','None'),attached:L('贴壁界面','Wall-attached'),hull:L('投影凸包','Projected hull')})[k];
const stratum=id=>({strict:L('冻结后迁移','Locked transfer'),fold:L('逐例留出','Leave-one-out'),branch:L('额外支路','Extra outlet'),relaxed:L('放宽纳入','Relaxed criteria')})[split(id)];
const arm$2=k=>[L('通用','Generic'),L('外部 MRI','Donor MRI')][k];
const magnitude$1=x=>Number.isFinite(x)?F(x,2)+' mm/s':'—';
const degrees=x=>Number.isFinite(x)?F(x,2)+'°':'—';
const percent$1=x=>Number.isFinite(x)?F(x,1)+'%':'—';
const pick$2=()=>summaries[cfg.arm];
const current$2=()=>pick$2().rows[S.t];
const picked$1=()=>marker??current$2().worst;
const fmt$2=(a,d=2)=>a.map(n=>F(n,d)).join(', ');
const isBand=()=>['near','core'].includes(cfg.region);
const locked$1=(z)=>[z.method,z.projection,z.region,z.width,z.floor].join('/');
const meta=()=>[method$1(cfg.method),correction(cfg.projection),zone(cfg.region)+(isBand()?' '+(cfg.region==='near'?'≤ ':'> ')+cfg.width+' mm':''),L('角度门槛 ','Angle floor ')+cfg.floor+' mm/s'].join(' · ');
const explanatory=()=>L('以同一几何和波形下留出的 P1/P1 数值解为参照。外部 MRI 来自另一名志愿者。结果只衡量模型复现仿真的能力。','A withheld P1/P1 simulation with the same geometry and waveform is the reference. Donor MRI comes from another volunteer. Errors quantify simulation agreement only.');
const empty=()=>L('当前区域没有正权重节点。可调整距离或选择其他区域。','No positive-weight vertices here. Change the distance or region.');
const caution=()=>({strict:L('044、049 的原始标签指向大脑中动脉，分叉位置未经独立裁定。','The source labels for 044 and 049 specify MCA. The bifurcation site is unconfirmed.'),relaxed:L('024 有 2 个瘤囊体素超出联合掩膜，放宽规则后单列。','Two sac voxels of 024 fell outside the combined mask. This is a separate, relaxed inclusion.'),branch:L('025 有三个出口，单独检查支路变化。','025 has three outlets and is reported separately.'),fold:L('五例逐例留出共享一条外部 MRI 波形，不能视作五名配对测流受试者。','Five leave-one-out cases share a donor waveform. They do not represent five paired flow studies.')})[split(cfg.case)];
function parse(){
 const p=new URLSearchParams(location.hash.split('?')[1]||''),q=presets();
 for(const k of Object.keys(q)){
  if(!p.has(k))continue;
  const val=domains[k].find(a=>String(a)===p.get(k));
  if(val===undefined||p.getAll(k).length!==1)throw Error(L('设置不可用','Unsupported setting')+' · '+k);
  q[k]=val;
 }
 const integer=(key,def,lo,hi)=>{
  if(!p.has(key))return def;
  const x=p.get(key);
  if(!/^\d{1,6}$/.test(x)||+x<lo||+x>hi||p.getAll(key).length!==1)throw Error(L('编号越界','Index out of range')+' · '+key);
  return +x
 };
 return {q,t:integer('frame',S.t+1,1,20)-1,i:integer('node',null,0,999999)}
}
function hash$2(a=cfg,frame=S.t,node=marker){
 const p=new URLSearchParams({...a,frame:frame+1});if(node!=null)p.set('node',String(node));
 return '#audit?'+p
}
function update$1(){
 if(!cfg||S.page!=='audit'||S.loading)return;
 const h=hash$2();if(h!==location.hash&&history?.replaceState)history.replaceState(null,'',h);
}
async function setup$g(){
 const token=++epoch$2,{q,t,i}=parse();
 const s=state$2&&state$2.id===q.case&&state$2.method===q.method&&state$2.projection===q.projection?state$2:await evaluate$1(q.case,q.method,q.projection);
 if(token!==epoch$2||S.page!=='audit')return;
 const reports=[0,1].map(a=>summarizeCase(s,a,q.region,q.width,q.floor));
 if(i!=null&&!(reports[0].weights[i]>0))throw Error(L('节点不属于当前区域','Vertex outside selection'));
 state$2=s;cfg=q;S.t=t;summaries=reports;marker=i;screen=null;
 const peak=Math.max(1,...reports.flatMap(z=>z.rows.map(r=>r.peak||0)));
 const factor=10**Math.floor(Math.log10(peak)-1);ceiling=Math.ceil(peak/factor)*factor;
 if(pool&&pool.key!==locked$1(q))pool=null;
}
const camera$3=()=>'audit',frames$7=()=>20,caption$4=()=>'SUB-'+cfg.case+' · '+arm$2(cfg.arm)+' · '+zone(cfg.region)+' · Δv 0–'+ceiling+' mm/s';
function leave$4(){epoch$2++;if(pool?.busy){pool.stop=true;pool.busy=false;}state$2=null;summaries=[];screen=null;}
function control(key,label,lab){
 return `<label><span>${label}</span><select id="aud-${key}" data-audit="${key}">${domains[key].map(k=>`<option value="${k}" ${k===cfg[key]?'selected':''}>${lab(k)}</option>`).join('')}</select></label>`
}
function settings$1(){
 return `<div class="card au-config">
 ${control('case',L('几何','Anatomy'),k=>'SUB-'+k+' / '+stratum(k))}
 ${control('method',L('预测方法','Method'),method$1)}
 ${control('projection',L('零净流约束','Zero-flux projection'),correction)}
 ${control('region',L('统计区域','Region'),zone)}
 ${control('width',L('近壁距离','Wall band'),k=>k+' mm')}
 ${control('floor',L('角度速率门槛','Angle floor'),k=>k+' mm/s')}</div>`
}
function mapPanel(){
 const band=`<div class="au-scale"><b>0</b><i></i><b>${ceiling} mm/s</b></div>`;
 const timeline=player(20).replace(L('入口流量','Inlet flow'),L('矢量 RMSE','Vector RMSE')).replace('mL/s','mm/s');
 return `<section class="card flowblock au-map">
 <div class="viewbar">${group('aud-arm',[[0,arm$2(0)],[1,arm$2(1)]],cfg.arm,L('入口','Inlet'),'small')}
 <div class="tools">${icons('zoomout','zoom-out',L('缩小','Zoom out'))}${icons('zoomin','zoom-in',L('放大','Zoom in'))}${icons('resetcam','rotate-ccw',L('复位','Reset view'))}${icons('snap','camera',L('保存当前视图','Save view'))}${icons('expand',S.expanded?'minimize':'maximize',L('切换全屏','Toggle expanded view'))}</div></div>
 <div class="viewport"><div class="scene"><div class="modeltag"><b id="au-tag"></b></div><canvas class="vessel" id="au-canvas" tabindex="0" aria-label="${L('点按节点读取预测值，拖动旋转','Select a vertex or drag to rotate')}"></canvas>
 <div class="au-key"><div>${L('速度矢量误差','Vector error')}</div>${band}</div><div class="timelabel"></div></div></div>
 ${pick$2().total?timeline:'<p class="pad">'+empty()+'</p>'}</section>`
}
function probes(){
 return `<aside class="card pad au-read"><div class="spread"><h2>${L('节点复核','Probe a vertex')}</h2>${btn('aud-worst',L('本帧最大误差','Frame maximum'),'crosshair','tiny')}</div>
 <p class="fine">${L('点按图中节点，或输入从 0 开始的网格编号。','Pick a vertex on the map or enter its zero-based ID.')}</p>
 <div class="au-find"><input type="number" min="0" max="${state$2.n-1}" step="1" inputmode="numeric" id="au-index" aria-label="${L('节点号','Vertex ID')}" placeholder="0 – ${state$2.n-1}">${btn('aud-pick',L('固定节点','Pin vertex'),'locate','tiny')}${btn('aud-peak',L('全周期峰值','Cycle peak'),'activity','tiny')}</div>
 <div id="au-probe"></div><div class="row">${btn('guide-open',L('询问智能体','Ask the agent'),'message-circle','text')}${btn('aud-copy',L('分享当前视图','Share view'),'link','text')}</div></aside>`
}
function numbers(p){
 if(!p)return '<p class="fine">'+empty()+'</p>';
 return `<div class="stats">
 ${stat(L('矢量 RMSE','Vector RMSE'),F(p.rmse,2),'mm/s')}
 ${stat(L('速率误差项','Speed term'),F(p.speed,2),'mm/s')}
 ${stat(L('方向误差项','Direction term'),F(p.direction,2),'mm/s')}
 ${stat(L('方向项平方占比','Directional share'),percent$1(p.directionPct))}
 </div>`
}
function compare$1(rows){
 return `<div class="scroll"><table><thead><tr>${[L('几何','Case'),L('入口','Inlet'),L('节点','Nodes'),'RMSE (mm/s)',L('相对 L2','Relative L2'),L('方向占比','Directional share'),L('局部角','Local angle'),L('角度覆盖','Angle coverage'),L('压力 RMSE','Pressure RMSE')+' (Pa)',L('贴壁射流角误差','Jet angle error')].map(h=>'<th>'+h+'</th>').join('')}</tr></thead>
 <tbody>${rows.map(r=>{const m=r.total;return `<tr><td><a href="${ea(hash$2({...cfg,case:r.id,arm:r.arm},S.t,null))}">${r.id}</a></td><td>${arm$2(r.arm)}</td><td>${r.nodes}</td><td>${F(m?.rmse,3)}</td><td>${percent$1(m?.relative)}</td><td>${percent$1(m?.directionPct)}</td><td>${degrees(m?.angle)}</td><td>${percent$1(m?.angleCoverage)}</td><td>${F(m?.pressure,3)}</td><td>${degrees(r.meanJet)}</td></tr>`}).join('')}</tbody></table></div>`
}
function protocol$1(){
 const s=state$2.stamp;
 return `<details class="card pad gap au-protocol"><summary>${L('计算口径与数据校验','Definitions and provenance')}</summary>
 <p>${L('对每个正体积权重的节点，矢量误差平方可分成速率差平方和速度加权的方向项。三个量各自加权平均后开平方。方向占比以总平方误差为分母。','At each positive-weight node, squared vector error splits into squared speed error and a speed-weighted directional penalty. Each term is averaged by volume and then square-rooted. The share uses squared errors.')}</p>
 <p class="au-eq">‖u − v‖² = (‖u‖ − ‖v‖)² + 2 (‖u‖ ‖v‖ − u · v)</p>
 <p>${L('瘤囊及全流域保留边界权重。近壁和深部将瘤内非边界点按至最近无滑移壁面三角形的距离划分，排除管口和壁面。近壁包含等于门槛的点。图中边界节点用小点表示。距离按网格坐标计算，不能解释为壁厚。','The full sac and domain include boundary weights. Near and core split interior sac vertices by minimum distance to a no-slip triangle, excluding ports and walls. Equality belongs to the near band. Small dots mark boundary vertices. Mesh distance does not measure wall thickness.')}</p>
 <p>${L('两向量均非零且速率都达到门槛时才计算局部夹角。覆盖率为这些节点时相的权重占比。射流角来自贴壁界面通量加权方向，独立于上述区域和门槛。压力沿用模型的零表压基准，投影仅校正速度。','Local angles require both vectors to be nonzero and both speeds to meet the floor. Coverage is the eligible node-phase weight fraction. Jet angles use flux-weighted directions at the wall-attached interface independently of the region and floor. Pressure retains the original gauge. Projection changes velocity only.')}</p>
 <p>${L('复算校验采用两种入口各自的瘤囊 RMSE 再取平均。','Reproduction uses the mean of two full-sac RMSE values.')} ${F(s.two_wave_sac_mm_s,5)} / ${F(s.frozen_target_mm_s,5)} mm/s　${L('当前复算 / 封存值','Recomputed / archived')}</p>
 <p>${s.seeds.length?L('训练几何','Training geometries')+' '+s.training.join(', ')+'　'+L('种子','Seeds')+' '+s.seeds.join(', '):L('此基线未拟合点云网络。','No point network was fitted for this baseline.')}　MRI ${s.donor}</p>
 <pre>${ea(JSON.stringify(s,null,2))}</pre></details>`
}
function shell$g(){
 return title('SUB-'+cfg.case+'　/　'+stratum(cfg.case)+'　/　P1/P1',L('点云误差分布','Point-cloud error map'),explanatory(),
 `<a class="btn" href="#fold">${I('network',16)}${L('点云预测','Point prediction')}</a>`+btn('aud-csv',L('逐帧数据','Frame CSV'),'download')+btn('aud-html',L('导出报告','Save report'),'file-text','primary'))+
 `<div class="au">${settings$1()}<div class="grid flow-grid gap">${mapPanel()}${probes()}</div>
 <section class="card pad gap"><div class="spread"><h2>${L('全周期误差分解','Cycle error decomposition')}</h2><span class="fine" id="au-zone"></span></div>
 <div id="au-total"></div><p class="fine">${L('速度误差与方向误差按平方相加。局部夹角覆盖率随速率门槛改变。颜色上限由两种入口在全部 20 帧的最大误差共同确定。','The speed and direction terms add in quadrature. The speed floor affects local angular coverage. Both arms share one scale set by the peak over all 20 frames.')}</p>
 ${compare$1(summaries)}<p class="fine">${caution()}</p></section>
 <section class="card pad gap"><div class="spread"><h2>${L('九例分层复算','Stratified replay')}</h2>${btn('aud-batch',L('复算九例','Recompute nine cases'),'layers','text')}</div>
 <p class="fine">${L('逐例读取两种入口和所选模型。各验证层单列。不会上传数据。','Loads both arms of the chosen model for each anatomy. Validation sets remain separate. No data are uploaded.')}</p><div id="au-batch" role="status"></div></section>
 ${protocol$1()}</div>`
}


const stops=[[194,222,252],[29,108,185],[63,49,149],[151,46,131],[198,23,67]];
const palette=Array.from({length:257},(_,k)=>{
 const v=k/64,i=Math.min(3,Math.floor(v)),c=stops[i].map((a,j)=>Math.round(a+(stops[i+1][j]-a)*(v-i)));
 return 'rgb('+c.join(',')+')'
});
function paint$3(g,P,w,h){
 const z=pick$2();screen=P.coords;
 if(!z.total)return;
 const list=[];for(let i=0;i<state$2.n;i++)if(z.weights[i]>0)list.push(i);
 list.sort((a,b)=>Number(state$2.tags[b]!==0)-Number(state$2.tags[a]!==0)||screen[a*3+2]-screen[b*3+2]);
 const size=num$2(Math.sqrt(w*h/list.length)*.18,1.8,4.7),p=S.t*state$2.n;
 g.save();g.globalAlpha=.95;
 for(const i of list){
  const x=screen[i*3],y=screen[i*3+1],v=z.errors[p+i];
  if(x<0||x>w||y<0||y>h)continue;
  g.fillStyle=palette[num$2(Math.round(256*v/ceiling),0,256)];
  const boundary=state$2.tags[i]!==0;
  g.globalAlpha=boundary?.72:.98;
  g.beginPath();g.arc(x,y,boundary?size*.48:size*.86,0,Math.PI*2);g.fill();
 }
 g.restore();
}
function markerLayer(g,P,w,h){
 if(!pick$2().total)return;
 const node=picked$1(),x=P.coords[node*3],y=P.coords[node*3+1];g.save();
 g.beginPath();g.arc(x,y,7,0,Math.PI*2);g.lineWidth=4;g.strokeStyle='#fff';g.stroke();g.lineWidth=1.8;g.strokeStyle='#0c305c';g.stroke();
 g.font='600 12px "Segoe UI", sans-serif';const tag='#'+node,W=g.measureText(tag).width+18,left=num$2(x+15+W>w-8?x-14-W:x+14,8,w-W-8),top=num$2(y-30,40,h-80);
 g.beginPath();g.moveTo(x+Math.sign(left-x)*7,y);g.lineTo(left+W/2,top+12);g.stroke();g.fillStyle='#0e315b';g.fillRect(left,top,W,23);g.fillStyle='#fff';g.textAlign='center';g.fillText(tag,left+W/2,top+16);
 g.restore();
}
function probeBody(){
 const z=pick$2();if(!z.total)return '<p>'+empty()+'</p>';
 const p=point$1(state$2,cfg.arm,S.t,picked$1()),row=current$2();
 const norm=q=>Math.hypot(...q);let a=norm(p.predicted),b=norm(p.reference);
 const angle=a>0&&b>0&&Math.min(a,b)>=cfg.floor?Math.acos(num$2(p.predicted.reduce((s,x,j)=>s+x*p.reference[j],0)/(a*b),-1,1))*180/Math.PI:null;
 const labels=[
  [L('至壁面距离','Wall distance'),F(p.wall,3)+' mm'],[L('局部夹角','Local angle'),degrees(angle)],
  [L('速率差','Speed bias'),magnitude$1(p.speed)],[L('压力差','Pressure bias'),F(p.pressure,3)+' Pa'],
  [L('本帧 RMSE','Frame RMSE'),magnitude$1(row.scores.rmse)],[L('射流角误差','Jet angle error'),degrees(row.jet)]
 ];
 return `<div class="au-focus"><div><b>#${p.vertex}</b><small>${marker==null?L('跟随每帧最大值','Tracking each frame maximum'):L('固定网格节点','Pinned vertex')}</small></div><strong>${F(p.error,2)} <small>mm/s</small></strong></div>
 <dl class="au-vector">${[[L('预测值','Prediction'),p.predicted],[L('参照解','Reference'),p.reference],[L('坐标 mm','XYZ mm'),p.xyz]].map(([a,v])=>'<div><dt>'+a+'</dt><dd>['+fmt$2(v)+']</dd></div>').join('')}</dl>
 <p class="fine">${L('速度分量依次为 X、Y、Z，单位 mm/s。','Velocity components in X, Y, Z order, mm/s.')}</p>
 <dl class="au-values">${labels.map(([a,b])=>'<div><dt>'+a+'</dt><dd>'+b+'</dd></div>').join('')}</dl>`
}
function vectorId(){
 return `SUB-${cfg.case} / ${arm$2(cfg.arm)}　${zone(cfg.region)}`
}
function draw$e(){
 const el=$('#au-canvas');if(!el||!state$2||!cfg)return;
 renderScene(el,{obj:'audit',mode:'heat',raw:state$2.raw,it:S.t,paint: paint$3,annotate:markerLayer});
 if(pick$2().total)tick(summaries.map(z=>z.rows.map(r=>r.scores.rmse)),[arm$2(0),arm$2(1)],896,S.t,cfg.arm);
 else $('.au .timelabel').textContent=5*S.t+'%';
 $('#au-tag').textContent=vectorId();
 $('#au-probe').innerHTML=probeBody();$('#au-total').innerHTML=numbers(pick$2().total);
 $('#au-zone').textContent=arm$2(cfg.arm)+' / '+zone(cfg.region)+' / '+pick$2().nodes+L(' 个节点',' vertices');
 if(document.activeElement!==$('#au-index'))$('#au-index').value=picked$1()>=0?picked$1():'';
 if(!S.play)update$1();
}
function resolveProbe$4(req,t){
 if(!state$2||!pick$2().total)return {error:empty()};
 if(req.kind==='voxel')return {error:L('本页通过网格节点号取值。','Use a mesh vertex number in this view.')};
 if(!Number.isInteger(t)||t<0||t>=20)return {error:L('请选择第 1 至 20 帧。','Choose frame 1 to 20.')};
 const i=req.kind==='worst'?pick$2().rows[t].worst:req.index;
 if(!Number.isInteger(i)||!(pick$2().weights[i]>0))return {error:L('节点不在当前区域内。请检查编号或切换到全流域。','The vertex lies outside this region. Check the ID or choose Full domain.')};
 return {i}
}
function chooseProbe$4(i,api){api.stop();marker=i;api.draw();update$1();}
function atPixel(x,y,api){
 if(!screen)return;
 const zone=pick$2();let j=-1,d=18**2,depth=-Infinity;
 for(let i=0;i<state$2.n;i++){
  if(!(zone.weights[i]>0))continue;
  const delta=(screen[3*i]-x)**2+(screen[3*i+1]-y)**2,z=screen[3*i+2]+(state$2.tags[i]?0:10000);
  if(delta<d-.15||Math.abs(delta-d)<=.15&&z>depth){j=i;d=delta;depth=z;}
 }
 if(j<0){toast(L('点按有颜色的节点。','Select a coloured vertex.'));return}
 chooseProbe$4(j,api);
}
function bind$e(api){
 const cv=$('#au-canvas');controls$1(cv,'audit',draw$e);let down=null;
 cv.addEventListener('pointerdown',e=>{down=e.isPrimary===false?null:[e.clientX,e.clientY];});
 cv.addEventListener('pointercancel',()=>{down=null;});
 cv.addEventListener('pointerup',e=>{
  if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<5){const b=cv.getBoundingClientRect();atPixel((e.clientX-b.left)*cv.clientWidth/b.width,(e.clientY-b.top)*cv.clientHeight/b.height,api);}
  down=null;
 });
 for(const sel of $$('select[data-audit]'))sel.onchange=()=>{
  api.stop();const key=sel.dataset.audit;
  const target={...cfg,[key]:domains[key].find(a=>String(a)===sel.value)};
  const keep=!['case','region','width'].includes(key);
  const next=hash$2(target,S.t,keep?marker:null);
  if(location.hash!==next){history.replaceState(null,'',next);api.render();}
 };
 $('#au-index').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('[data-act=aud-pick]').click();}};
 if(!pick$2().total)for(const el of $$('#au-index,[data-act=aud-worst],[data-act=aud-pick],[data-act=aud-peak]'))el.disabled=true;
 batchView();draw$e();
}
function batchView(){
 const node=$('#au-batch');if(!node||!pool||pool.key!==locked$1(cfg))return;
 const subtotal=pool.items.length/2;
 const actions=pool.busy?btn('aud-stop',L('停止','Stop'),'square','tiny'):(subtotal?btn('aud-batchcsv',L('导出已完成的结果','Export available rows'),'download','tiny'):'');
 const failures=pool.errors.map(([id,e])=>'<p>'+id+' · '+ea(e)+'</p>').join('');
 const groups=['strict','fold','branch','relaxed'].map(k=>{
  const data=pool.items.filter(a=>split(a.id)===k);
  return data.length?'<h3>'+stratum(data[0].id)+'</h3>'+compare$1(data):''
 }).join('');
 node.innerHTML=`<div class="row"><b>${subtotal} / 9</b><progress max="9" value="${subtotal}"></progress>${actions}<small>${pool.busy?L('当前读取 ','Reading ')+pool.next:subtotal===9?L('已完成','Complete'):L('未完成，可继续复算','Incomplete. Run again to resume.')}</small></div>${failures}${groups}`;
 const run=$('[data-act=aud-batch]');if(run)run.disabled=pool.busy;
}
async function batch(){
 if(pool?.busy)return;
 const key=locked$1(cfg),option={...cfg};
 const task=pool={items:pool?.key===key?pool.items.slice():[],busy:true,stop:false,key,next:'',errors:[]};
 const alive=()=>!task.stop&&task===pool&&S.page==='audit'&&key===locked$1(cfg);
 try{
  for(const id of ids$1){
   if(!alive())break;
   if(task.items.some(q=>q.id===id))continue;
   task.next=id;batchView();
   await new Promise(ok=>setTimeout(ok,0));
   if(!alive())break;
   try{
    const data=state$2?.id===id?state$2:await evaluate$1(id,option.method,option.projection);
    if(!alive())break;
    const rows=[0,1].map(k=>{const {weights,errors,...r}=summarizeCase(data,k,option.region,option.width,option.floor,false);return r});
    task.items.push(...rows);
   }catch(e){task.errors.push([id,e.message]);}
  }
 }finally{task.busy=false;if(task===pool&&S.page==='audit')batchView();}
}
const tokenName=()=>'PulseGuard-Error-'+cfg.case+'-'+cfg.method+'-'+cfg.projection+'-'+cfg.region;
function report$3(){
 const logo=masthead,img=$('#au-canvas').toDataURL('image/png'),lang=L('zh-CN','en'),label=L('点云误差复核','Point-cloud error review');
 const table=`<table><thead><tr><th>${L('入口','Inflow')}</th><th>${L('帧','Frame')}</th><th>RMSE</th><th>${L('速率','Speed')}</th><th>${L('方向','Direction')}</th><th>${L('局部夹角','Local angle')}</th><th>${L('覆盖','Coverage')}</th><th>${L('射流角误差','Jet error')}</th><th>${L('最大误差节点','Peak vertex')}</th></tr></thead><tbody>${summaries.flatMap(q=>q.rows.map(r=>'<tr>'+[arm$2(q.arm),r.frame,F(r.scores?.rmse,3),F(r.scores?.speed,3),F(r.scores?.direction,3),degrees(r.scores?.angle),percent$1(r.scores?.angleCoverage),degrees(r.jet),r.worst<0?'—':r.worst].map(x=>'<td>'+x+'</td>').join('')+'</tr>')).join('')}</tbody></table>`;
 const body=`<!doctype html><html lang="${lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:;style-src 'unsafe-inline'"><title>${label} / SUB-${cfg.case}</title><style>
 body{font:15px/1.6 Segoe UI,Microsoft YaHei,Arial,sans-serif;color:#18304d;max-width:960px;margin:auto;padding:22px}img{display:block;max-width:100%;max-height:380px;margin:auto;background:${S.dark?'#192231':'#f4f8fc'}}.scroll{overflow:auto}table{width:100%;border-collapse:collapse;font-size:13px}th,td{padding:5px;border-bottom:1px solid #d7e2ee;text-align:left}tr{break-inside:avoid}
 .au-focus,.au-vector>div,.au-values>div,.stat{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}.au-focus small{margin-left:8px}.au-focus strong{font-size:21px}dl,dd{margin:0}pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:11px}p{font-size:14px}.au-protocol summary,h2{font-size:18px;font-weight:bold}a{color:inherit;text-decoration:none}.au-scale{display:flex;align-items:center;justify-content:center;gap:9px;font-size:12px}.au-scale i{width:140px;height:8px;background:linear-gradient(90deg,#c2defc,#1d6cb9,#3f3195,#972e83,#c61743)}
 @media print{body{padding:0;font-size:10pt}table{font-size:8pt}thead{display:table-header-group}h2{break-after:avoid}h2.page{break-before:page}img{max-height:260px}.au-scale i{print-color-adjust:exact}}@page{size:A4;margin:16mm}</style>
 ${logo}<h1>${label}</h1><p>${vectorId()}　/　${stratum(cfg.case)}　/　P1/P1　/　${S.t+1} / 20</p><p>${meta()}</p>
 <img src="${img}" alt="${label}"><div class="au-scale">0<i></i>${ceiling} mm/s</div>${probeBody()}
 <p>${explanatory()} ${caution()}</p><h2>${L('全周期','Cycle')}</h2>${numbers(pick$2().total)}
 <h2 class="page">${L('逐帧对照','Phase comparison')}</h2><p>${L('速度相关列均为 mm/s。网格节点号从 0 开始。','Velocity columns use mm/s. Vertex IDs start at zero.')}</p>
 <div class="scroll">${table}</div>${protocol$1().replace('<details ','<details open ')} </html>`;
 save(tokenName()+'.html',body,'text/html;charset=utf-8');
}
async function action$g(k,v,el,api){
 api.stop();
 if(k==='aud-arm'){if(v==='0'||v==='1')cfg.arm=+v;update$1();await api.render();return}
 if(k==='aud-pick'){
  const field=$('#au-index'),r=resolveProbe$4({kind:'sample',index:field.valueAsNumber},S.t);
  if(r.error)return toast(r.error);
  chooseProbe$4(r.i,api);return
 }
 if(k==='aud-worst'){marker=null;draw$e();return}
 if(k==='aud-peak'&&pick$2().total){
  const peak=pick$2().rows.reduce((a,b)=>b.peak>a.peak?b:a);
  marker=peak.worst;api.setPhase(peak.frame-1);update$1();return
 }
 if(k==='aud-copy'){
  update$1();
  try{await navigator.clipboard.writeText(location.href);toast(L('已复制当前配置的链接。','View link copied.'));}
  catch{modal(L('分享当前视图','Share this view'),'<p style="overflow-wrap:anywhere">'+ea(location.href)+'</p>');}
  return
 }
 if(k==='aud-csv'){csv(tokenName()+'.csv',exportRows(summaries));return}
 if(k==='aud-html'){report$3();return}
 if(k==='aud-batch')return batch();
 if(k==='aud-stop'&&pool){pool.stop=true;pool.busy=false;batchView();return}
 if(k==='aud-batchcsv'&&pool?.items.length){csv('PulseGuard-Error-'+pool.items.length/2+'-cases.csv',exportRows(pool.items));return}
}
function agentReading$f(){
 const q=pick$2(),node=picked$1(),p=q.total?point$1(state$2,cfg.arm,S.t,node):null;
 const metrics=[[L('帧','Frame'),(S.t+1)+' / 20'],[L('节点数','Vertex count'),q.nodes]];
 if(p)metrics.push([L('节点','Vertex'),'#'+node],[L('矢量误差','Vector error'),magnitude$1(p.error)],[L('预测速度','Predicted velocity'),'['+fmt$2(p.predicted)+'] mm/s'],[L('参照速度','Reference velocity'),'['+fmt$2(p.reference)+'] mm/s'],[L('至壁面距离','Wall distance'),F(p.wall,3)+' mm'],[L('全周期 RMSE','Cycle RMSE'),magnitude$1(q.total.rmse)],[L('方向平方占比','Directional share'),percent$1(q.total.directionPct)],[L('角度覆盖率','Angle coverage'),percent$1(q.total.angleCoverage)]);
 return {title:vectorId()+' / '+method$1(cfg.method),metrics,note:(p?'':empty()+' ')+explanatory(),refs:['PG27','PG28','PG29','PG30','PG35'],phase:S.t,frames:20,selectable:true,ready:!!p,prompt:L('方向项占比怎么得到？','How is the directional share calculated?'),spatial:{rmse:q.total?.rmse,dir:q.total?.direction,speed:q.total?.speed,pct:q.total?.directionPct,coverage:q.total?.angleCoverage,floor:cfg.floor,width:cfg.width}}
}

var audit$1 = /*#__PURE__*/Object.freeze({
  __proto__: null,
  action: action$g,
  agentReading: agentReading$f,
  bind: bind$e,
  camera: camera$3,
  caption: caption$4,
  chooseProbe: chooseProbe$4,
  draw: draw$e,
  frames: frames$7,
  leave: leave$4,
  resolveProbe: resolveProbe$4,
  setup: setup$g,
  shell: shell$g
});

const list$1=(v,n=2)=>v.map(x=>F(x,n)).join(' / '),bool=v=>v?L('是','Yes'):L('否','No');
const common$1={clinical:false,manual_review:'unrecorded',applied_to_solver:false,schema:'pg-image-qc/1'};
function neckQuality(vol,count){
 const {labels,dim,affine}=vol;
 try{
   const raw=labels.slice(),index=[];
   for(let i=0;i<raw.length;i++){
     if(vol.manual?.[i])raw[i]|=4;
     if(raw[i]){
       if(index.length>=500000)throw Error(L('标签范围大，请裁剪后再执行瘤颈几何检查。','Crop the large mask before checking neck geometry.'));
       index.push(i);
     }
   }
   if(!index.length)throw Error(L('未载入标签。','No labels present.'));
   const fit=checkNeck({shape:dim,affine},raw,index);
   return {status:'computed',...fit}
 }catch(e){return {status:'review',manual:count>0,message:e.message}}
}
async function labelRecord(vol,q,u,frozen,source){
 const count=vol.manual?.reduce((x,y)=>x+y,0)||0;
 const a={...common$1,kind:'anatomy',source,frozen,dim:vol.dim,affine_mm:vol.affine,labels:{vessel:1,sac:2},qc:q,solved:false,
  view_ijk:u.ix.slice(),ras_mm:ras(vol.affine,u.ix),zoom:u.zoom,primary_axis:u.axis,window:u.window,brightness:u.brightness,mask_only:!!vol.maskOnly,units_assumed:!!vol.assumed,
  manual_neck_voxels:count,neck:neckQuality(vol,count),ds:vol.local?null:'ds005096 v1.0.3',
  original_contact_overlay:!!vol.band&&!q.edited&&!count,
  structural_pass:q.components===1&&q.contact_voxels>0&&!q.truncated,refs:['PG06','PG24','PG49']};
 const [mask,manual]=await Promise.all([sha256(toNii(vol,vol.labels)),count?sha256(toNii(vol,vol.manual,true)):null]);
 return {...a,exported_mask_nii_sha256:mask,exported_neck_nii_sha256:manual}
}
async function sectionRecord(d,r,o,anatomy,run){
 // Fingerprint the numeric input as used. This is separate from an uploaded file's binary hash.
 const snapshot=['plane_id','seed_rc','normal_xyz','spacing_mm','rr_ms','venc_m_s','origin_frame','magnitude','velocity_m_s','background_m_s'];
 const numeric=JSON.stringify(Object.fromEntries(snapshot.map(k=>[k,d[k]])));
 const a={...common$1,kind:'velocity_section',unpaired:true,background_anatomy:anatomy,run_unchanged:run,source:d.trace,source_sha256:d.digest,ds:d.local?null:'ds006212 v1.0.3',source_plane_index:o.plane,
   roi_rc:r.roi.map(k=>[Math.floor(k/r.w),k%r.w]),units:{q:'mL/s',area:'mm2',avg:'m/s'},frame_0:o.frame,
   reference_frame_0:r.order[o.frame],bg_m_s:d.background_m_s[o.plane].slice(),refs:['PG04','PG07','PG31','PG32'],...r};
 return {...a,numeric_key_order:snapshot,numeric_json_sha256:await sha256(numeric)}
}
const css$1=`*{box-sizing:border-box}body{max-width:1020px;margin:32px auto 72px;padding:0 5%;color:#122842;font:15px/1.58 "Segoe UI","Microsoft YaHei",sans-serif;font-variant-numeric:tabular-nums}header,.meta{display:flex;gap:12px;justify-content:space-between;flex-wrap:wrap;align-items:center}header{border-bottom:2px solid #155699;padding-bottom:15px;color:#375775}.meta{color:#45617a;font-size:14px}h1{font-size:clamp(24px,4vw,32px);line-height:1.35;letter-spacing:-.7px;margin:25px 0 8px}h2{font-size:18px;letter-spacing:-.15px;margin:27px 0 11px}p{margin:10px 0;color:#344d69}a{color:#155796}figure{margin:0;display:grid;gap:8px}figure.three{grid-template-columns:repeat(3,minmax(0,1fr))}figure.two{grid-template-columns:repeat(2,minmax(0,1fr))}figure div{min-width:0;background:#101828;overflow:hidden;break-inside:avoid;border-radius:9px}figure img{width:100%;height:auto;display:block}figcaption{font-size:13px;color:#e4eefa;padding:8px 9px 10px}small,.fine{font-size:13px;color:#536783}table{border-collapse:collapse;font-size:13px;width:100%}th,td{padding:8px 10px;border-bottom:1px solid #e3e9f0;text-align:right}th{font-weight:600;color:#344f72;background:#f1f5fa}td:first-child,th:first-child{text-align:left}tbody tr.current{background:#e5f1fd;color:#0d447d;font-weight:650}.scroll{overflow:auto}strong{font-weight:650}.status{padding:13px 16px;margin:16px 0;border-left:3px solid #255ea4;background:#eef5fd;color:#123865}.review{border-color:#a34364;background:#f9eff3;color:#803955}dl{display:grid;grid-template-columns:minmax(118px,.7fr) 1.45fr;margin:9px 0;font-size:14px}dt,dd{margin:0;padding:7px 10px;border-bottom:1px solid #e6ecf4;overflow-wrap:anywhere}dt{color:#485f78}.finger{font:12px/1.6 Consolas,monospace;word-break:break-all}.checks{padding:14px;border:1px solid #dce4ee;border-radius:8px}.checks p{margin:5px 0}.dot{height:10px;width:10px;border-radius:50%;display:inline-block;margin:0 5px 0 10px;border:1px solid #182c4344}.dot:first-child{margin-left:0}footer{margin-top:26px;padding:14px 0;border-top:1px solid #b7cce0;color:#5b6f88;font-size:13px;overflow-wrap:anywhere}.checks,dl,.status{break-inside:avoid}@media(max-width:600px){body{font-size:14px;margin-top:15px}figure.three,figure.two{grid-template-columns:1fr 1fr}figure.three>div:nth-child(1){grid-column:1/-1}figure.three.paired>div:nth-child(1){grid-column:auto}figcaption{font-size:12px;padding:6px}td,th{white-space:nowrap}}@page{size:A4;margin:16mm 14mm}@media print{body{padding:0;margin:0;font-size:10pt;-webkit-print-color-adjust:exact;print-color-adjust:exact}h1{font-size:21pt}h2{font-size:13pt;break-after:avoid}dl,table{font-size:9pt}.scroll{overflow:visible}th,td,dt,dd{padding:4px}figure{break-inside:avoid}figure img{max-height:50mm;object-fit:contain}.finger,footer{font-size:8pt}figcaption{font-size:9pt}tr{break-inside:avoid}}`;
const dl=rows=>'<dl>'+rows.map(([k,v])=>'<dt>'+ea(k)+'</dt><dd>'+ea(v)+'</dd>').join('')+'</dl>';
const table$7=(header,rows,selected=-1)=>'<div class="scroll"><table><thead><tr>'+header.map(h=>'<th>'+ea(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map((r,i)=>'<tr'+(i===selected?' class="current"':'')+'>'+r.map(x=>'<td>'+ea(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const status$2=(good,x)=>`<div class="status ${good?'':'review'}">${ea(x)}</div>`;
const hash$1=(k,v)=>v?`<p class="fine">${ea(k)} · SHA-256<br><span class="finger">${ea(v)}</span></p>`:'';
const pics=(urls,caps,three=false)=>`<figure class="${three?'three':'two'}">${urls.map((s,i)=>{
 if(!/^data:image\/png;base64,[a-zA-Z0-9+/=]+$/.test(s))throw Error('Image export');
 return `<div><img src="${s}" alt="${ea(caps[i])}"><figcaption>${ea(caps[i])}</figcaption></div>`
}).join('')}</figure>`;
const original=(name,doi)=>`<a href="https://doi.org/${doi}" rel="noreferrer">OpenNeuro · ${ea(name)}</a>`;
function wrap(title,a,sub,content,checks){
 const source=a.ds?original(a.ds,a.kind==='anatomy'?'10.18112/openneuro.ds005096.v1.0.3':'10.18112/openneuro.ds006212.v1.0.3'):L('本地导入','Local input');
 return `<!doctype html><html lang="${L('zh-CN','en')}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'"><title>PulseGuard · ${ea(title)}</title><style>${css$1}</style></head><body>
 <header>${masthead}<span>${L('影像质控记录','Imaging QC record')}　 /　 v1.0</span></header>
 <h1>${ea(title)}</h1><div class="meta"><strong>${ea(sub)}</strong><span>${source}</span></div>
 ${content}
 <h2>${L('人工复核栏','Manual review')}</h2>
 <section class="checks"><small>${L('尚未人工签核，以下各项留空供复核时填写。','No manual sign-off is recorded. Complete these items when reviewing the data.')}</small>${checks.map(c=>'<p>□　'+ea(c)+'</p>').join('')}<p>${L('复核人代号','Reviewer code')} __________　 ${L('日期','Date')} ______________</p></section>
 <footer>PulseGuard　/　${a.refs.join(' · ')}<br>${L('仅供科研复核。本记录不代表临床判读，不会改写网格、入口或求解结果。','Research use only. No clinical interpretation. This record does not change the mesh, inflows or solver results.')}</footer>
 </body></html>`
}

function anatomyHTML(a,raw,over,axes){
 const m=a.qc,n=a.neck,good=n.status==='computed';
 const caps=axes.map(k=>[L('矢状','Sagittal'),L('冠状','Coronal'),L('轴位','Axial')][k]+'　'+(a.view_ijk[k]+1)+' / '+a.dim[k]);
 const marks=[['#0bc6d3',L('载瘤血管','Vessel')],['#ff6367',L('瘤囊','Sac')],...(a.original_contact_overlay?[['#fac641',L('原始接触区','Original contact')]]:[]),...(a.manual_neck_voxels?[['#eb81ff',L('手工瘤颈','Manual neck')]]:[])];
 const legend='<p class="fine">'+marks.map(([h,t])=>`<i class="dot" style="background:${h}"></i>${t}`).join('')+'</p>';
 const sub=a.source.toUpperCase()+'　/　'+a.dim.join(' × ')+' vox';
 const note=L('三视图沿原始体素轴，解剖方位名称为近似值。切片编号从 1 起，IJK 从 0 起。','Native voxel axes have approximate anatomical names. Slice numbers start at 1, IJK at 0.');
 const content=status$2(a.structural_pass&&good,a.structural_pass&&good?L('通过掩膜结构与瘤颈几何检查。仍须人工确认瘤颈、载瘤血管及端口。','Mask structure and neck geometry checks passed. Review the neck, vessel and ports manually.'):L('掩膜或瘤颈几何需复核。','Review mask or neck geometry. ')+(good?'':n.message))+
 (a.units_assumed?status$2(false,L('空间单位由导入者指定为毫米。','The operator assigned millimetre units.')):'')+
 `<p>${note}</p><p class="fine">IJK　${a.view_ijk.join(' / ')}　 ·　 RAS　${list$1(a.ras_mm)} mm</p>
 ${a.mask_only?status$2(false,L('仅载入标签。背景不含原始灰度影像。','Labels only. No underlying grayscale scan.')):pics(raw,caps,true)}
 ${legend}${pics(over,caps,true)}
 <p class="fine">${L('按当前层面导出同位置的标签叠加图。接触区是原始标签导出的候选位置，不能替代专家勾画。','The overlay shows the same slices. Any original contact band is a candidate location from the input labels and requires expert review.')}</p>
 <h2>${L('结构与瘤颈','Segmentation and neck')}</h2>`+
 dl([[L('瘤囊','Sac'),m.sac_voxels+' vox　 /　'+F(m.sac_mm3,2)+' mm³'],
 [L('血管','Vessel'),m.vessel_voxels+' vox'],
 [L('体素间距','Voxel spacing'),list$1(m.spacing_mm,4)+' mm'],
 [L('瘤囊分量 · 6 邻域','Sac components · 6-neighbour'),m.components],
 [L('接触血管的瘤囊体素','Vessel-adjacent sac voxels'),m.contact_voxels],
 [L('接触裁剪边界','Touches crop boundary'),m.sac_voxels?bool(m.truncated):'—'],
 [L('修改体素 / 手工瘤颈','Edits / manual neck'),m.edited+' / '+a.manual_neck_voxels],
 [L('瘤颈来源','Neck method'),n.manual?L('手工标记或导入的二值掩膜','Manual marks or an imported binary mask'):L('由当前血管和瘤囊标签计算接触带','Contact band computed from current labels')],
 ...(good?[[L('瘤颈体素 / 与接触带重叠','Neck voxels / overlapping band'),n.active+' / '+n.overlap],
 [L('瘤颈质心','Neck centroid'),'RAS　'+list$1(n.center,3)+' mm'],[L('指向瘤囊的单位法向','Unit normal toward sac'),list$1(n.normal,4)]]:[]),
 [L('主视图缩放 / 窗宽 / 亮度','Zoom / window / brightness'),[F(a.zoom,2),F(a.window,2),a.brightness].join(' / ')]])+
 (a.frozen?`<h2>${L('原仿真的截面中心','Original simulation ports')}</h2>
 <p class="fine">${ea(a.frozen.run)}　·　${L('这些坐标对应原网格，标签修改后仍保留原值。','Coordinates refer to the original mesh and stay fixed after label edits.')}</p>`+
 table$7([L('截面','Port'),'IJK','RAS · mm','mm²'],a.frozen.cap_landmarks.map(t=>[t.cap_index===1?L('入口','Inlet'):L('出口 ','Outlet ')+(t.cap_index-1),list$1(t.ijk,1),list$1(t.ras_mm),F(t.area_mm2,3)])):'')+
 hash$1(L('当前标签 NIfTI','Current label NIfTI'),a.exported_mask_nii_sha256)+hash$1(L('手工瘤颈 NIfTI','Manual neck NIfTI'),a.exported_neck_nii_sha256);
 return wrap(L('瘤颈与载瘤血管','Neck and parent artery'),a,sub,content,[
 L('核对三个切面的瘤囊边界、血管连续性及分支。','Review the sac boundary, vessel continuity and branches in all three planes.'),
 L('核实瘤颈位置、法向及与截断端口的距离。','Verify the neck location, normal and distance from the cut planes.')])
}
function sectionHTML(a,pair,issues){
 const i=a.frame_0,values=a.n>0,Q=x=>values?F(x,4):'—',review=a.fail.length||a.warn.length;
 const use=a.fail.length?L('不满足点云模型试算条件。','Ineligible for point-model inference.'):a.warn.length?L('可试算，请先复核敏感性。','Numerical trial permitted. Review sensitivity.'):L('通过点云模型输入检查。仍需核实流向和采集时标。','Point-model input checks passed. Verify direction and timing.');
 const sub=a.source+'　 /　 '+L('截面 ','Plane ')+a.plane+'　 ·　 '+L('时相 ','Phase ')+(i+1)+' / '+a.q.length;
 const strong=vals=>vals.map(k=>'<p>'+ea(issues[k])+'</p>').join('');
 const change=r=>r.mean!=null&&a.mean>0?100*(r.mean-a.mean)/a.mean:null;
 const content=status$2(!review,use)+strong([...a.fail,...a.warn])+
 `<p>${L('截面与当前解剖未核实同人配对。','Pairing with the selected anatomy is unverified.')} ${a.ds?L('此处为独立供者的右侧 M1，速度通道方向由影像推定。896 ms 是建模时标，未独立核实该次心拍。','The right M1 trace is from a separate donor. Velocity encoding directions were inferred. The 896 ms model interval is not an independently verified heartbeat.'):''}</p>
 ${pics(pair,[L('平均幅值','Mean magnitude'),L('背景校正后速度','Background-corrected velocity')])}
 <p class="fine">${L('青色轮廓为测量区，虚线框为种子。蓝色表示负值，红色表示正值。范围','Cyan outlines the region. The dashed box identifies the seed. Blue indicates negative values, red positive. Range')} ±${F(a.venc_m_s,3)} m/s.</p>`+
 dl([[L('当前 / 平均流量','Current / mean flow'),Q(a.q[i])+' / '+Q(a.mean)+' mL/s'],
 [L('校正前平均流量','Uncorrected mean'),Q(avg$1(a.uncorrected))+' mL/s'],
 [L('区域像素 / 面积','Pixels / area'),a.n+' / '+F(a.area,4)+' mm²'],
 [L('幅值阈值 / 种子行列','Threshold / seed row, col'),F(100*a.cut,1)+'% / '+a.seed.join(', ')],
 [L('像素间距','Pixel spacing'),list$1(a.spacing_mm,4)+' mm'],
 [L('原始峰值 / VENC','Raw peak / VENC'),values?F(a.ratio*100,2)+'%':'—'],
 [L('法向 XYZ','Normal XYZ'),list$1(a.normal_xyz,4)],
 [L('周期 / 当前时刻','Cycle / current time'),F(a.rr_ms,2)+' / '+F(a.rr_ms*i/a.order.length,2)+' ms']])+
 `<h2>${L('截面与阈值敏感性','Plane and threshold sensitivity')}</h2>
 <p class="fine">${L('相对于当前区域，均值变化超过 10% 或无法复测时标为复核。相邻截面采用各自原始种子。','Changes over 10% and unavailable measurements prompt review. Adjacent planes use their original seeds.')}</p>`+
 table$7([L('设置','Setting'),L('均值','Mean')+' · mL/s',L('变化','Change'),L('复核','Review')],[...a.neighbors,...a.sweep].map(r=>[r.plane!=null?L('截面 ','Plane ')+r.plane:L('阈值 ','Threshold ')+F(r.threshold*100,1)+'%',F(r.mean,4),change(r)==null?'—':F(change(r),2)+'%',bool(change(r)==null||Math.abs(change(r))>10)]))+
 `<h2>${L('逐相流量','Flow by phase')}</h2>
 <p class="fine">${L('原帧索引从 0 起。按截面法向积分，扣除该原帧的背景速度。','Source frame indices start at 0. Integration uses the signed normal and removes the source-frame background velocity.')}</p>`+
 table$7([L('时相','Phase'),'ms',L('原帧','Source'),L('背景','Background')+' · m/s',L('校正前','Before')+' · mL/s',L('校正后','After')+' · mL/s'],a.order.map((v,j)=>[j+1,F(a.rr_ms*j/a.order.length,2),v,F(a.bg_m_s[v],5),Q(a.uncorrected[j]),Q(a.q[j])]),i)+
 hash$1(L('数值输入 JSON','Numeric input JSON'),a.numeric_json_sha256)+hash$1(L('本机导入文件','Local input file'),a.source_sha256);
 return wrap(L('MRI 截面测流','Flow MRI section'),a,sub,content,[L('复核截面与动脉长轴、通道方向及时间基准。','Verify section orientation, encoding direction and time base.'),L('检查测量区、背景校正、速度混叠和阈值变化。','Inspect the ROI, background correction, velocity aliasing and threshold sensitivity.')])
}

// Bounded numeric NumPy reader. No evaluation of Python literals or file extraction.
const enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true});
const must=(x)=>{if(!x)throw Error('NPZ')};
const lim=1024*1024;
const table$6=Uint32Array.from({length:256},(_,v)=>{for(let i=0;i<8;i++)v=(v&1)?(v>>>1)^0xedb88320:v>>>1;return v});
function crc(buf){
 let x=0xffffffff;
 for(let v of buf)x=(x>>>8)^table$6[(x^v)&255];
 return (x^0xffffffff)>>>0
}
async function inflate(data,len){
 const s=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
 let used=0,out=new Uint8Array(len);
 for(;;){
  const q=await s.read();if(q.done)break;
  if(used+q.value.byteLength>len){await s.cancel();throw Error('NPZ')}
  out.set(q.value,used);used+=q.value.byteLength;
 }
 must(used===len);return out
}
async function zip(input,keys,max,cap){
 must(input.byteLength>=22&&input.byteLength<=max);
 const b=new Uint8Array(input),v=new DataView(b.buffer,b.byteOffset,b.byteLength);
 const w=i=>v.getUint16(i,true),u=i=>v.getUint32(i,true),name=(p,n)=>dec.decode(b.subarray(p,p+n));
 const f=b.byteLength-22;
 must(u(f)===0x06054b50&&w(f+20)===0&&u(f+4)===0&&w(f+8)===keys.length&&w(f+10)===keys.length);
 const start=u(f+16);
 must(start+u(f+12)===f);
 let p=start,total=0;
 const entries=[],todo=new Set(keys);
 for(let j=0;j<keys.length;j++){
  must(p+46<=f&&u(p)===0x02014b50&&w(p+34)===0);
  const flags=w(p+8),method=w(p+10),checksum=u(p+16),compressed=u(p+20),size=u(p+24),n=w(p+28),a=u(p+42);
  must(!(flags&-2055)&&[0,8].includes(method)&&compressed>0&&size>0&&size<=cap&&n>4&&n<128);
  total+=size;must(total<=cap);
  const key=name(p+46,n);
  must(key.endsWith('.npy')&&todo.delete(key.slice(0,-4)));
  p+=46+n+w(p+30)+w(p+32);
  must(a+30<=start&&u(a)===0x04034b50&&w(a+6)===flags&&w(a+8)===method&&w(a+26)===n&&name(a+30,n)===key&&u(a+14)===checksum);
  const extra=w(a+28),offset=a+30+n+extra;
  must(offset+compressed<=start);
  if(u(a+18)===0xffffffff||u(a+22)===0xffffffff){
   const e=a+30+n;
   must(extra===20&&w(e)===1&&w(e+2)===16&&v.getBigUint64(e+4,true)===BigInt(size)&&v.getBigUint64(e+12,true)===BigInt(compressed));
  }else must(u(a+18)===compressed&&u(a+22)===size);
  entries.push({key:key.slice(0,-4),a,offset,compressed,size,checksum,method});
 }
 must(!todo.size&&p===f);
 const result=Object.create(null);let end=0;
 for(const q of entries.sort((x,y)=>x.a-y.a)){
  must(q.a===end);end=q.offset+q.compressed;
  const part=b.subarray(q.offset,end);
  const raw=q.method?await inflate(part,q.size):part;
  must(raw.length===q.size&&crc(raw)===q.checksum);
  result[q.key]=raw;
 }
 must(end===start);return result
}
function float16(b){
 const exponent=b>>10&31,fraction=b&1023;
 return (b&32768?-1:1)*(exponent===31?NaN:exponent===0?fraction*2**-24:(1+fraction/1024)*2**(exponent-15))
}
function npy(data,integer,packed=false){
 const dv=new DataView(data.buffer,data.byteOffset,data.byteLength);
 must(data[0]===147&&dec.decode(data.subarray(1,6))==='NUMPY'&&[1,2].includes(data[6])&&!data[7]);
 const start=data[6]===1?10:12,n=start===10?dv.getUint16(8,true):dv.getUint32(8,true),offset=start+n;
 must(n>0&&n<=2048&&offset<data.length);
 const s=dec.decode(data.subarray(start,offset)).trim();
 must(s[0]==='{'&&s.at(-1)==='}');
 const out=Object.create(null);
 let t=s.slice(1,-1).trim();
 for(let i=0;i<3;i++){
  const m=t.match(/^['"](descr|fortran_order|shape)['"]\s*:\s*('[^']{1,12}'|"[^"]{1,12}"|True|False|\([\d,\s]*\))\s*(?:,|$)/);
  must(m&&!Object.hasOwn(out,m[1]));out[m[1]]=m[2];t=t.slice(m[0].length).trim();
 }
 must(!t&&['False','True'].includes(out.fortran_order)&&/^\(\s*(?:\d+\s*(?:,\s*\d+\s*)*,?)?\)$/.test(out.shape));
 const dims=(out.shape.match(/\d+/g)||[]).map(Number);
 must(dims.length<=4&&dims.every(k=>k>=1&&k<=(packed?600000:128)));
 const spec=out.descr.match(/^['"]([<>|=])([uif])([1248])['"]$/);must(spec);
 const [,order,kind,bytes]=spec,size=+bytes,le=order!=='>',total=dims.reduce((a,b)=>a*b,1);
 must((order!=='|'||size===1)&&total*size+offset===data.byteLength&&!(integer&&kind==='f'));
 const id=kind+bytes,op=({i1:'getInt8',u1:'getUint8',i2:'getInt16',u2:'getUint16',i4:'getInt32',u4:'getUint32',i8:'getBigInt64',u8:'getBigUint64',f2:'getUint16',f4:'getFloat32',f8:'getFloat64'})[id];
 must(op);
 if(packed){
  must(out.fortran_order==='False'&&le&&(integer?id==='i4':id==='f8'));
  const T=integer?Int32Array:Float64Array,begin=data.byteOffset+offset;
  const values=begin%size===0?new T(data.buffer,begin,total):new T(data.slice(offset).buffer);
  must(values.every(Number.isFinite));return {dims,values}
 }
 const strides=dims.map((_,i)=>(out.fortran_order==='True'?dims.slice(0,i):dims.slice(i+1)).reduce((a,b)=>a*b,1));
 function take(i,k){
  if(k<dims.length)return Array.from({length:dims[k]},(_,j)=>take(i+j*strides[k],k+1));
  const raw=dv[op](offset+size*i,le),x=id==='f2'?float16(raw):Number(raw);
  must(Number.isFinite(x)&&(!integer||Number.isSafeInteger(x)));return x
 }
 return take(0,0)
}
async function readQuadraticNPZ(input){
 const keys=['edges','mid_mm','general_pts','measured_pts','general_mid','measured_mid','general_neck','measured_neck'];
 const raw=await zip(input,keys,256*lim,285*lim);
 return Object.fromEntries(keys.map(k=>[k,npy(raw[k],k==='edges',true)]))
}
const names$4=['magnitude','velocity_m_s','background_m_s','spacing_mm','plane_id','seed_rc','normal_xyz','rr_ms','venc_m_s','origin_frame'];
const isInt=k=>['origin_frame','plane_id','seed_rc'].includes(k);
async function readNPZ(b){
 try{
  const raw=await zip(b,names$4,8*lim,16*lim);
  return Object.fromEntries(names$4.map(k=>[k,npy(raw[k],isInt(k))]))
 }catch{throw Error('NPZ')}
}
function arrayFile(x,integer){
 const dim=[];let b=x;
 while(Array.isArray(b)){dim.push(b.length);b=b[0];}
 const data=dim.length?x.flat(Infinity):[x],size=integer?4:8;
 const text="{'descr': '"+(integer?'<i4':'<f8')+"', 'fortran_order': False, 'shape': ("+dim.join(', ')+(dim.length===1?',':'')+"), }";
 const header=Math.ceil((text.length+11)/64)*64,bytes=new Uint8Array(header+size*data.length),v=new DataView(bytes.buffer);
 bytes.set([147,78,85,77,80,89,1,0]);v.setUint16(8,header-10,true);
 bytes.set(enc.encode(text.padEnd(header-11)+'\n'),10);
 for(let i=0;i<data.length;i++)v[integer?'setInt32':'setFloat64'](header+i*size,data[i],true);
 return bytes
}
async function saveNPZ(d){
 const list=[],cd=[];let offset=0,total=0;
 for(let k of names$4){
  const raw=arrayFile(d[k],isInt(k));total+=raw.length;
  if(total>16*lim)throw Error('NPZ large');
  const filename=enc.encode(k+'.npy');
  const stream=new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw'));
  const payload=new Uint8Array(await new Response(stream).arrayBuffer());
  const fixed=new Uint8Array(30),head=new DataView(fixed.buffer);
  head.setUint32(0,0x04034b50,true);head.setUint16(4,20,true);head.setUint16(8,8,true);head.setUint16(12,33,true);
  head.setUint32(14,crc(raw),true);head.setUint32(18,payload.length,true);head.setUint32(22,raw.length,true);head.setUint16(26,filename.length,true);
  const record=new Uint8Array(46),r=new DataView(record.buffer);
  r.setUint32(0,0x02014b50,true);r.setUint16(4,20,true);record.set(fixed.subarray(4),6);r.setUint32(42,offset,true);
  list.push(fixed,filename,payload);cd.push(record,filename);offset+=30+filename.length+payload.length;
 }
 const last=new Uint8Array(22),e=new DataView(last.buffer);
 e.setUint32(0,0x06054b50,true);e.setUint16(8,names$4.length,true);e.setUint16(10,names$4.length,true);e.setUint32(12,cd.reduce((s,p)=>s+p.length,0),true);e.setUint32(16,offset,true);
 const out=new Blob([...list,...cd,last],{type:'application/octet-stream'});
 if(out.size>8*lim)throw Error('NPZ large');
 return out
}

// Adapted from the local PulseGuard model exporter. Both language editions share these operations.
const unpack=(s,T)=>new T(Uint8Array.from(atob(s),a=>a.charCodeAt(0)).buffer);
function runFlow(q,w){
 const n=w.n,base=unpack(w.basis,Float32Array);
 const net=w.net.map(l=>[unpack(l.weight,Float32Array),unpack(l.bias,Float32Array)]);
 if(q.length!==20||q.some(x=>!Number.isFinite(x)||x<=0))throw Error('Enter 20 positive flow rates. Omit the repeated endpoint.');
 const rows=[],speed=new Float32Array(20*n),uv=new Float32Array(20*base.length/24);
 const t0=performance.now();
 for(let i=0;i<20;i++){
  const x=i*Math.PI/10;
  let f=[q[i]/2.5,(q[(i+1)%20]-q[(i+19)%20])/2.5,Math.sin(x),Math.cos(x),Math.sin(2*x),Math.cos(2*x)];
  net.forEach(([W,B],k)=>{
   let r=new Float32Array(B.length);
   for(let j=0;j<B.length;j++){
    let a=B[j];for(let m=0;m<f.length;m++)a+=W[j*f.length+m]*f[m];r[j]=k<net.length-1?a/(1+Math.exp(-a)):a;
   }
   f=r;
  });
  let pos=0,neg=0,sum=[0,0,0],ofs=i*base.length/24;
  for(let j=0;j<base.length;j+=24){
   let s=0;for(let k=0;k<24;k++)s+=base[j+k]*f[k];uv[ofs+j/24]=s;
  }
  for(let j=0;j<base.length/72;j++){
   let u=ofs+j*3,v=uv[u];
   if(j<n)speed[i*n+j]=Math.hypot(v,uv[u+1],uv[u+2]);
   else if(v>0){pos+=v;for(let k=0;k<3;k++)sum[k]+=v*uv[u+k];}else neg-=v;
  }
  let vals=w.sac.map(k=>speed[n*i+k]).sort((a,b)=>a-b),t=(vals.length-1)*.95,lo=Math.floor(t);
  let jet=sum.map(x=>x/pos),tilt=Math.acos(jet[0]/Math.hypot(...jet))*180/Math.PI;
  if(!(pos>1e-8&&Number.isFinite(tilt)))throw Error('No valid inflow jet detected. Check the input.');
  rows.push([i*5,i*44.8,q[i],vals[lo]+(t-lo)*(vals[lo+1]-vals[lo]),vals.at(-1),tilt,100*Math.abs(pos-neg)/pos,...jet]);
 }
 return {rows,speed,uv,ms:performance.now()-t0}
}

function pgWave(q,n=20){
 if(!Array.isArray(q)||![12,20].includes(q.length)||!q.every(x=>Number.isFinite(x)&&x>=1&&x<=4.5))throw Error('12 / 20 samples · 1–4.5 mL/s');
 return Array.from({length:n},(_,i)=>q.reduce((s,v,j)=>{
  let a=2*Math.PI*(i/n-j/q.length),y=1;
  for(let k=1;k<=q.length/2;k++)y+=(k===q.length/2?1:2)*Math.cos(k*a);
  return s+v*y/q.length
 },0))
}

const sum=a=>a.reduce((x,y)=>x+y,0),mean$1=a=>sum(a)/a.length,finite=(x,min=-100,max=100)=>Number.isFinite(x)&&x>=min&&x<=max;
const check$4=(x)=>{if(!x)throw Error('MRI JSON')};
function shape(x,d,fn=finite){if(!d.length)return fn(x);return Array.isArray(x)&&x.length===d[0]&&x.every(v=>shape(v,d.slice(1),fn))}
function loadSection(d){
 const P=d?.plane_id?.length,H=d?.magnitude?.[0]?.length,W=d?.magnitude?.[0]?.[0]?.length,T=d?.velocity_m_s?.[0]?.length;
 check$4(P>=1&&P<=15&&H>=5&&H<=64&&W>=5&&W<=64&&T>=3&&T<=80);
 check$4(shape(d.magnitude,[P,H,W],x=>finite(x,0,1e12)&&x<1e12)&&d.magnitude.every(x=>Math.max(...x.flat())>0));
 check$4(shape(d.velocity_m_s,[P,T,H,W])&&shape(d.background_m_s,[P,T])&&shape(d.spacing_mm,[2],v=>finite(v)&&v>0));
 check$4(shape(d.plane_id,[P],x=>Number.isInteger(x)&&finite(x,0,1e7))&&d.plane_id.every((v,i,a)=>!i||v>a[i-1]));
 check$4(shape(d.seed_rc,[P,2],x=>Number.isInteger(x)&&x>=0)&&d.seed_rc.every(([r,c])=>r<H&&c<W));
 check$4(shape(d.normal_xyz,[P,3])&&d.normal_xyz.every(r=>Math.abs(Math.hypot(...r)-1)<1e-5));
 check$4(finite(d.rr_ms,0,1e5)&&d.rr_ms>0&&finite(d.venc_m_s,0)&&d.venc_m_s>0&&Number.isInteger(d.origin_frame)&&finite(d.origin_frame,0,T-1));
 return Object.fromEntries(['magnitude','velocity_m_s','background_m_s','spacing_mm','plane_id','seed_rc','normal_xyz','rr_ms','venc_m_s','origin_frame'].map(k=>[k,d[k]]))
}
function extract(d,i,t,sign=1,point=null){
 const mag=d.magnitude[i],raw=d.velocity_m_s[i],bg=d.background_m_s[i],h=mag.length,w=mag[0].length,T=raw.length;
 const seed=point||d.seed_rc[i],s=seed[0]*w+seed[1],M=mag.flat(),max=Math.max(...M),U=raw.map(a=>a.flat());
 const V=U.map((a,j)=>a.map(x=>x-bg[j])),avg=M.map((_,k)=>mean$1(V.map(a=>a[k])));
 const orient=avg[s]>=0?1:-1,ok=M.map((x,j)=>x>max*t&&orient*avg[j]>.08),roi=new Set();
 const queue=ok[s]?[s]:[];let edge=false;
 for(let j=0;j<queue.length;j++){
   let k=queue[j];if(roi.has(k))continue;roi.add(k);
   const r=Math.floor(k/w),c=k%w;
   if(!r||!c||r===h-1||c===w-1)edge=true;
   for(let a=Math.max(0,r-1);a<=Math.min(h-1,r+1);a++)for(let b=Math.max(0,c-1);b<=Math.min(w-1,c+1);b++)if(ok[a*w+b]&&!roi.has(a*w+b))queue.push(a*w+b);
 }
 const pix=[...roi],n=pix.length,area=d.spacing_mm[0]*d.spacing_mm[1],order=U.map((_,t)=>(t+d.origin_frame)%T);
 const flow=v=>n?order.map(j=>sign*area*sum(pix.map(k=>v[j][k]))):[];
 const q=flow(V),uncorrected=flow(U),ratio=n?Math.max(...U.map(row=>Math.max(...pix.map(k=>Math.abs(row[k])))))/d.venc_m_s:null;
 return {seed,edge,roi:pix,n,area:n*area,ratio,q,uncorrected,mean:n?mean$1(q):null,avg:avg.map(v=>sign*v),order,h,w}
}
function evaluate(d,o){
 const {plane:i,cut,sign,seed}=o,a=extract(d,i,cut/100,sign,seed);
 const neighbors=[i-1,i+1].filter(j=>j>=0&&j<d.plane_id.length).map(j=>({plane:d.plane_id[j],mean:extract(d,j,cut/100,sign).mean}));
 const sweep=[cut-5,cut+5].map(m=>({threshold:m/100,mean:extract(d,i,m/100,sign,seed).mean}));
 const fail=[],warn=[];
 if(!a.n)fail.push('empty');else {
  if(a.edge)fail.push('clipped');if(a.n<3)fail.push('too_few');if(a.ratio>=.98)fail.push('venc');
  if(a.mean<=0)fail.push('sign');else if(Math.min(...a.q)<=0)fail.push('reverse');
  if([12,20].includes(a.q.length)){
   try{const dense=pgWave(a.q,1024);if(Math.min(...a.q)<1||Math.max(...a.q)>4.5||Math.min(...dense)<=0||Math.max(...dense)>5)fail.push('range');}catch{fail.push('range');}
  }
  for(const [r,name] of [[neighbors,'plane'],[sweep,'sweep']])if(!r.length||r.some(b=>b.mean==null||Math.abs(b.mean-a.mean)>.1*Math.abs(a.mean)))warn.push(name);
 }
 if(Math.abs(d.rr_ms-896)>1e-6)fail.push('period');
 if(![12,20].includes(a.order.length))fail.push('length');
 return {...a,neighbors,sweep,fail,warn,plane:d.plane_id[i],cut:cut/100,sign,normal_xyz:d.normal_xyz[i].map(a=>sign*a),rr_ms:d.rr_ms,venc_m_s:d.venc_m_s,spacing_mm:d.spacing_mm}
}

const kinds=()=>({rr_ms:L('周期','Period'),flow_ml_s:L('平均流量','Mean flow'),venc_cm_s:'VENC',diameter_mm:L('等效直径','Equivalent diameter')});
const source$3=()=>L('记录','Note');
const numeric=['rr_ms','flow_ml_s','venc_cm_s','diameter_mm'];
const current$1=()=>({mri:L('截面测流','Flow MRI'),catalog:L('病例库入口','Catalogued inlet'),mesh:L('待求解入口','Planned solve'),ideal:L('理想分叉','PG-01')});
function supported(a){
 if(!a||a.blocked)return {};
 const keep=k=>a.status[k]==='source'&&a.evidence[k]&&(!a.proposal||a.match[k]==='matched')&&(numeric.includes(k)?Number.isFinite(a.fields[k])&&a.fields[k]>0:typeof a.fields[k]==='string'&&/^[A-Z0-9]{1,8}$/.test(a.fields[k]));
 return Object.fromEntries(fields.filter(keep).map(k=>[k,a.fields[k]]))
}
function unpin(){
 delete S.comparisonNote;delete S.currentComparison;
}
function useNote(note){
 const obj=supported(note.result);
 if(!Object.keys(obj).length)return false;
 S.comparisonNote={values:obj,example:note.id>=0,review:note.result.proposal?'qwen_and_source':'source'};
 delete S.currentComparison;return true
}
function linking(note){
 const a=S.comparisonNote,n=Object.keys(supported(note.result)).length;
 return `<div class="gap-sm"><b>${L('与当前研究参数核对','Cross-check study inputs')}</b>
 <p class="fine">${L('仅在本标签页保留有原文支持的标准化字段。使用 Qwen 复核时只保留双方一致的字段。源文本、证据片段和模型建议均不会传入求解器。','Keep sourced fields in this tab only. After Qwen review, only agreed fields qualify. Note text, source excerpts and model suggestions are never passed to the solver.')}</p>
 <div class="row gap-sm">${a?flag(L('已选中 ','Linked ')+Object.keys(a.values).length+L(' 项',' fields'),'info')+btn('note-unpin',L('取消关联','Unlink'),'unlink','tiny'):btn('note-link',L('已核对，关联 ','Confirm and link ')+n+L(' 项',' fields'),'clipboard-check','tiny',n?'':'disabled')}</div>
 ${a?`<div class="row gap-sm"><a href="#image?mri" class="btn tiny">${L('查看测流','Flow MRI')}</a><a href="#fold" class="btn tiny">${L('核对波形','Review waveform')}</a><a href="#mesh" class="btn tiny">${L('复核求解设置','Review solve inputs')}</a></div>`:''}</div>`
}
function differences(note,v){
 const positive=x=>Number.isFinite(x)&&x>0;
 const q=v.q&&v.q.length&&v.q.every(Number.isFinite)?avg$1(v.q):null;
 const curr={rr_ms:positive(v.rr)?v.rr:null,flow_ml_s:q,venc_cm_s:positive(v.venc)?v.venc*100:null,diameter_mm:positive(v.area)?2*Math.sqrt(v.area/Math.PI):null};
 const rows=numeric.filter(k=>k in note.values).map(k=>{
  const from=note.values[k],now=curr[k],delta=now==null?null:now-from;
  return {key:k,unit:units[k],note:from,current:now,difference:delta,relative_pct:delta==null?null:100*delta/from}
 });
 return {workspace:v.kind,review:note.review,example:note.example,note_target:Object.fromEntries(['vessel','side','segment'].filter(k=>k in note.values).map(k=>[k,note.values[k]])),paired_patient:false,automatic_execution:false,rows}
}
function notePeriod(){
 const a=S.comparisonNote,v=a?.values.rr_ms;
 return a&&!a.example&&Number.isFinite(v)&&v>=250&&v<=3000?v:null
}
const print=x=>x==null?'—':F(x,3);
function comparisonBody(v){
 const n=S.comparisonNote;if(!n)return '';
 if(!v){delete S.currentComparison;return '<p class="fine">'+L('输入已变更，核对并更新当前参数后再比较。','The inputs changed. Recheck the current parameters before comparing.')+'</p>'}
 const c=S.currentComparison=differences(n,v),labels=kinds();
 const ids=['vessel','side','segment'].filter(k=>k in c.note_target).map(k=>k==='side'?c.note_target[k]==='R'?L('右','Right'):L('左','Left'):ea(c.note_target[k]));
 const can=v.kind==='mesh'&&notePeriod()!=null&&Math.abs(v.rr-notePeriod())>1.e-7;
 return `${cardTitle('clipboard-check',L('研究记录核对','Study note comparison'),flag(n.example?L('示例','Example'):L('已关联','Linked'),'info'))}
 <div class="fine">${source$3()} · ${ids.length?ids.join(' / '):L('需复核血管位置','Check vessel location')} · ${L('请人工确认是否属于同一部位。','Check the location manually.')}</div>
 ${c.rows.length?`<div class="scroll gap-sm"><table><thead><tr><th>${L('字段','Field')}</th><th>${source$3()}</th><th>${current$1()[v.kind]}</th><th>Δ</th></tr></thead><tbody>${c.rows.map(x=>`<tr><td>${labels[x.key]}<br><small>${x.unit}</small></td><td>${print(x.note)}</td><td>${print(x.current)}</td><td>${x.difference==null?'—':(x.difference>0?'+':'')+print(x.difference)}</td></tr>`).join('')}</tbody></table></div>`:''}
 <p class="fine gap-sm">${L('Δ 为当前值减记录值。缺失项不填补。直径按截面面积折算，测流区与几何入口可能不同。数值相近不能确认患者配对。','Δ is the current value minus the note value. Missing inputs stay blank. Equivalent diameter uses area. ROI and inlet cuts may differ. Similar values do not identify a patient.')}</p>
 <div class="row gap-sm">${can?btn('mx-use-note',L('复核并采用记录周期','Review and use noted period'),'clock','tiny'):''}${btn('note-compare',L('下载差值','Save comparison'),'download','tiny')}<a class="btn tiny" href="#config">${L('核对原文','View note')}</a>${btn('note-unpin',L('取消关联','Unlink'),'unlink','tiny')}</div>`
}
const compareCard=v=>S.comparisonNote?`<section id="study-note" class="card pad">${comparisonBody(v)}</section>`:'';
function refreshCompare(v){
 const card=$('#study-note');if(card){const html=comparisonBody(v);if(card._key!==html){card.innerHTML=html;card._key=html;}}
}
async function noteAction(k,api){
 if(k==='note-unpin'){unpin();return api.render()}
 if(k==='note-compare'&&S.currentComparison&&S.comparisonNote)save('PG-input-review.json',JSON.stringify(S.currentComparison,null,2));
}

var study_note = /*#__PURE__*/Object.freeze({
  __proto__: null,
  compareCard: compareCard,
  comparisonBody: comparisonBody,
  differences: differences,
  linking: linking,
  noteAction: noteAction,
  notePeriod: notePeriod,
  refreshCompare: refreshCompare,
  supported: supported,
  unpin: unpin,
  useNote: useNote
});

const u=S.im,o=S.mr;
let vol,d,history$2=[],result$1,lastQC,stroke$1=null,epoch$1=0;
u.tab='tof';u.zoom=1;u.brightness=0;u.cross=true;o.frame=3;
const label$5=k=>[L('矢状','Sagittal'),L('冠状','Coronal'),L('轴位','Axial')][k],suffix=()=>vol.local?'local':'sub-'+vol.id;
const directions=[[1,2,0],[0,2,1],[0,1,2]],at=([x,y,z])=>(x*vol.dim[1]+y)*vol.dim[2]+z;
const studies=new Map();
const volumes=()=>{const r=active$3(),src=D[r.image];return {id:r.id,dim:src.dim,affine:src.affine,labels:parseArray(src.labels,Uint8Array),image:parseArray(src.image,Uint8Array),band:parseArray(src.band,Uint8Array)}};
function remember(){
 if(!vol)return;
 studies.set(u.study,{vol,history: history$2,lastQC,ix:[...u.ix],axis:u.axis,zoom:u.zoom,window:u.window,brightness:u.brightness});
}
function start$1(a){vol=a;vol.original=a.labels.slice();history$2=[];lastQC=maskQC(a);u.ix=[...lastQC.center_ijk];u.window=u.zoom=1;u.brightness=0;u.tool='read';u.overlay=u.cross=true;u.axis=2;u.band=!!vol.band;}
let originalSection;
function startMR(a,u=null,hash=null){const ready=loadSection(a);result$1=null;d=ready;originalSection={...ready};d.digest=hash;d.local=!u&&a!==D.mri&&a!==D.mriB;d.trace=u||(d.local?'local':a===D.mriB?'sub-02':'sub-01');Object.assign(o,{plane:Math.floor(d.plane_id.length/2),seed:null,sign:1,cut:30,frame:Math.min(3,d.velocity_m_s[0].length-1)});}
async function setup$f(){
 const r=active$3();
 await Promise.all([data(r.image),data(r.code),data('mri'),data('mriB'),data('donors')]);
 if(!vol||u.study!==r.id){
   remember();u.study=r.id;
   const saved=studies.get(u.study);
   if(saved){
    const {vol:v,history:h,lastQC:q,...other}=saved;vol=v;history$2=h;lastQC=q;Object.assign(u,other,{tool:'read',band:!!v.band,overlay:true,cross:true});
   }else start$1(volumes());
 }
 if(!d||!d.local&&o.lastId!==r.id)startMR(r.transfer?D.mriB:D.mri);o.lastId=r.id;
 if(location.hash.includes('?mri'))u.tab='mri';
 if(S.donorRequest&&D.donors.rows.some(q=>q.source===S.donorRequest)){let key=S.donorRequest;delete S.donorRequest;
    const a=await data(key,'wave/'+key+'.json');startMR(a,key);u.tab='mri';
 }
 if(u.currentRequest){u.tab='tof';u.currentRequest=false;if(vol.local)toast(L('目前为本地影像。选择“恢复公开数据”可查看仿真原始标签。','A local image is active. Select Public example for the original labels.'));}
}
const slide=(k,a,b,n,cap)=>`<input type="range" min="${a}" max="${b}" step="1" id="${k}" value="${n}" aria-label="${cap}">`;
const check$3=(key,on,txt)=>`<label class="tickbox"><input type="checkbox" id="${key}" ${on?'checked':''}>${txt}</label>`;
function head$2(){
 const tof=u.tab==='tof',who=tof?vol.maskOnly?L('仅标签','Labels only'):vol.local?L('本地影像','Local image'):caseName():d.local?L('本地测流','Local section'):'M1 · 4D FLOW / '+d.trace;
 return title('MRI / '+(tof&&!vol.local?choice():who),tof?L('血管与瘤囊标注','Vessel and sac labels'):L('从截面提取入口波形','Measure the inlet waveform'),
 tof&&vol.maskOnly?L('当前仅显示导入的标签，背景不包含灰度影像。','This view contains labels only. There is no grayscale scan.'):tof?L('在三个联动切面检查血管、瘤囊和接触区，编辑标签后导出带空间坐标的 NIfTI。','Inspect three linked views and export edited labels with their NIfTI spatial transform.'):L('选择截面、种子与流向，按像素校正背景速度，重新积分流量。','Choose a plane, seed and normal. Background correction precedes integration over the selected pixels.'),
 group('itab',[['tof',L('解剖复核','Anatomy'),'scan-line'],['mri',L('截面测流','Flow MRI'),'waves'],['mesh',L('构网与求解','Mesh & solve'),'cpu']],u.tab,L('影像类型','MRI series')))
}
function filepick(key,txt,format){return `<button class="btn tiny" data-act="pickfile" data-v="${key}">${I('upload',15)}${txt}</button><input type="file" id="${key}" accept="${format}" hidden>`}
const cv=(ax,i)=>`<div class="sliceView ${i===0?'lead':''}"><canvas tabindex="0" data-slice="${ax}" aria-label="${label$5(ax)}"></canvas><span class="corner">${label$5(ax)} · <span data-slice-count="${ax}"></span></span></div>`;
const ports=()=>{
 if(vol.local)return [];
 const df=D[active$3().code];return df.port_centers_mm.map((p,i)=>{
  const ix=ijk(vol.affine,p);
  return {i,p,ix,area:df.cap_area_mm2[i],title:i?L('出口 ','Outlet ')+i:L('入口','Inlet'),inFrame:ix.every((x,k)=>x>=-0.5&&x<vol.dim[k]-.5)}
 })
};
const fixed$1=()=>vol.local?null:{anatomy:caseName(),lesion:active$3().lesion,mesh_sha256:D[active$3().code].mesh_sha256,original_labels_sha256:D[active$3().code].input_labels_sha256,cap_landmarks:ports().map(({i,p,ix,area})=>({cap_index:i+1,ras_mm:p,ijk:ix,area_mm2:area})),run:active$3().code,changed_mesh:false,changed_solution:false};
const portCard=()=>vol.local?'':`<section class="card pad portrow">
 ${cardTitle('crosshair',L('仿真端口定位','Simulation ports'),btn('goto-flow',L('查看流场','View field'),'arrow-right','text'))}
 <div class="row">${ports().map(t=>`<button type="button" class="portlink" data-act="port" data-v="${t.i}" ${t.inFrame?'':'disabled'}><b>${t.title}</b>${F(t.area)} mm²</button>`).join('')}</div>
 <p id="port-pos" class="fine gap-sm"></p><p class="fine gap-sm">${L('选择端口后，三视图跳到原始仿真网格的端面面积质心。黄色圈标记该点所在的最近一层，坐标使用毫米。修改标签不会改变端口或重算流场。','Select a port to centre all views on its area-weighted centroid in the frozen mesh. A gold ring marks the nearest slice. Label edits neither move ports nor recompute flow.')}</p>
 </section>`;
function anatomy(){
 const main=[u.axis,...[2,0,1].filter(x=>x!==u.axis)];
 return `<div class="grid"><div class="stack">
 <section class="card flowblock"><div class="viewbar">
 ${group('axis',[2,0,1].map(a=>[a,label$5(a)]),u.axis,L('主切面','Primary view'),'small')}
 <div class="tools">${icons('imsmaller','zoom-out',L('缩小','Zoom out'))}${icons('imbigger','zoom-in',L('放大','Zoom in'))}${icons('center','focus',L('定位到瘤囊中心','Centre on sac'))}${icons('imsave','camera',L('保存三视图','Save views'))}</div></div>
 <div class="sliceGrid">${main.map(cv).join('')}</div><div class="sliceBottom"><div class="spread"><b id="pos-vox"></b><span id="pos-mm"></span></div>
 <div class="sliceSlider">${icons('imprev','chevron-left',L('上一层','Previous slice'))}${slide('slices',1,vol.dim[u.axis],u.ix[u.axis]+1,L('切片','Slice'))}${icons('imnext','chevron-right',L('下一层','Next slice'))}</div></div>
 <div class="pad"><div class="row labelbar">${check$3('sover',u.overlay,L('叠加','Labels'))}<span><i class="chipdot parent"></i>${L('载瘤血管','Vessel')}</span><span><i class="chipdot sac"></i>${L('瘤囊','Sac')}</span>${vol.band?check$3('sband',u.band,L('原始接触区','Original contact')):''}${check$3('scross',u.cross,L('十字线','Crosshair'))}</div>
 <div class="imdec gap-sm"><div>${L('窗宽','Window')}${slide('swindow',20,190,Math.round(100*u.window),L('窗宽','Window'))}</div><div>${L('亮度','Brightness')}${slide('slight',-100,100,u.brightness,L('亮度','Brightness'))}</div></div>
 <p class="fine gap-sm">${L('单击定位，滚轮切层。切面沿原始体素轴显示，轴名为近似方向。切片编号从 1 开始，IJK 索引从 0 开始。','Click to locate a voxel. Scroll for adjacent slices. Native grid axes have approximate anatomical names. Slices start at 1 and IJK indices at 0.')}</p></div></section>
 ${portCard()}<section class="card pad">${cardTitle('folder-open',L('本地文件','Local files'),flag(L('仅浏览器内处理','In browser only'),'info'))}
 <p class="fine">${L('只导入已去标识的单幅三维 NIfTI-1 或 NIfTI-2。需有效的空间变换和单位，最多 3200 万体素、解压后 144 MiB。先加载影像，再载入同网格的 0/1/2 整数掩膜。','Use a de-identified single 3D NIfTI-1 or NIfTI-2 with spatial units and a valid transform. Maximum 32 M voxels or 144 MiB expanded. Load an image before a matching integer 0/1/2 mask.')}</p>
 <div class="row gap-sm">${filepick('inimage',L('打开影像','Open image'),'.nii,.nii.gz,.gz')}${filepick('inmask',L('载入掩膜','Load mask'),'.nii,.nii.gz,.gz')}${btn('imdefault',L('恢复公开数据','Public example'),'rotate-ccw','tiny')}</div></section></div>
 <div class="stack"><section class="card pad">${cardTitle('pencil',L('编辑标签','Edit labels'),icons('imundo','rotate-ccw',L('撤销','Undo')))}
 <div class="painttools">${[['read','crosshair',L('定位','Navigate')],['1','pencil',L('血管','Vessel')],['2','pencil',L('瘤囊','Sac')],['0','eraser',L('擦除','Erase')]].map(([k,g,l])=>btn('pen',l,g,'','data-v="'+k+'" aria-pressed="'+(u.tool===k)+'"')).join('')}</div>
 <label class="row gap-sm fine">${L('笔刷半径','Radius')} ${slide('pensize',0,5,u.pen,L('笔刷半径','Brush radius'))}<span id="ps"></span> px</label><p class="fine gap-sm">${L('在主切面上绘制，保留最近 30 笔。编辑不会改写已求解的网格或流场。','Draw in the main view. Undo up to 30 strokes. Edits leave existing meshes and simulations unchanged.')}</p>
 <details class="gap-sm" ${vol.manual||['neck','unneck'].includes(u.tool)?'open':''}><summary>${L('手工瘤颈','Manual neck')} · <span id="neck-n"></span> vox</summary>
 <p class="fine gap-sm">${L('先画好血管和瘤囊。在两者交界处标记单一连通区域，或载入同网格的二值 NIfTI。未标记时自动提取接触区。','Mark one connected patch where vessel and sac meet, or load a binary NIfTI on this grid. With no marks, the contact region is used.')}</p>
 <div class="row gap-sm">${btn('pen',L('标记瘤颈','Mark neck'),'pencil','tiny','data-v="neck" aria-pressed="'+(u.tool==='neck')+'"')}${btn('pen',L('擦除标记','Unmark'),'eraser','tiny','data-v="unneck" aria-pressed="'+(u.tool==='unneck')+'"')}${filepick('inneck',L('导入','Load'),'.nii,.nii.gz,.gz')}${btn('necksave',L('保存','Save'),'download','tiny')}${btn('neckclear',L('清空','Clear'),'','tiny')}</div></details>
 <div class="row gap-sm">${btn('savemask',L('导出掩膜','Save NIfTI'),'download','primary')}${btn('imreset',L('重置标签','Reset labels'),'history','text')}</div>
 </section><section class="card pad" id="maskqc"></section>
 <section class="card pad">${cardTitle('cpu',L('用当前标签构网','Mesh these labels'))}<p class="fine">${L('在三个切面定位进出口，核验网格后调用本机求解器。每次构网都保存为新的分析。','Place inlet and outlet planes, inspect the mesh and run a separate local analysis.')}</p>${btn('itab',L('设置截面与求解','Set cuts and solve'),'arrow-right','primary full gap-sm','data-v="mesh"')}</section>
 <section class="card pad"><h3>${L('下一步','Next step')}</h3><p class="fine gap-sm">${L('另一个公开数据源提供了 4D Flow 入口。它与本例解剖没有配对关系。','The 4D Flow input comes from another public source. It is unpaired with this anatomy.')}</p>${btn('itab',L('检查测流截面','Inspect flow sections'),'arrow-right','text gap-sm','data-v="mri"')}</section></div></div>`
}
function qcView(){
 let m=lastQC,b=$('#maskqc');if(!b)return;
 const check=m.components===1&&m.contact_voxels&&!m.truncated;
 b.innerHTML=cardTitle('shield-check',L('掩膜检查','Mask checks'),flag(check?L('结构检查通过','Checks passed'):L('请复核','Review'),check?'ok':'review'))+
 `<div class="stats">${stat(L('瘤囊体积','Sac volume'),F(m.sac_mm3,1),'mm³')}${stat(L('瘤囊体素','Sac voxels'),m.sac_voxels)}</div>`+
 checkRow(m.components===1?'ok':'review',L('瘤囊连通分量','Sac components'),m.components,L('按 6 邻域计算','6-neighbour connectivity'))+
 checkRow(m.contact_voxels?'ok':'review',L('接触血管的瘤囊体素','Vessel-adjacent sac voxels'),m.contact_voxels)+
 checkRow(m.truncated||!m.sac_voxels?'review':'ok',L('瘤囊触及裁剪边缘','Sac touches image edge'),!m.sac_voxels?'—':m.truncated?L('是','Yes'):L('否','No'))+
 checkRow('info',L('已修改体素','Changed voxels'),m.edited)+`<p class="fine">${m.spacing_mm.map(v=>F(v,3)).join(' × ')} mm · ${vol.dim.join(' × ')}</p>
 <p class="fine gap-sm">${L('通过结构检查仍需专家确认解剖分界。','An expert must still verify the anatomical boundary.')}</p><div class="row gap-sm">${btn('saveqc',L('保存审核记录','Save QC record'),'file-json','text')}${btn('toa-proof',L('图文复核单','Illustrated QC'),'file-text','tiny')}</div>`;
 $('[data-act=imundo]').disabled=!history$2.length;
 const n=vol.manual?.reduce((a,b)=>a+b,0)||0;$('#neck-n').textContent=n;
 for(let k of ['neckclear','necksave'])$('[data-act='+k+']').disabled=!n;
 if(vol.assumed)b.insertAdjacentHTML('beforeend','<p class="fine warn">'+L('单位由操作者指定为毫米。','Operator assigned millimetres.')+'</p>');
}
function imageGeo(ax,w,h){
 const [a,b]=directions[ax],sp=spacing(vol.affine),cols=vol.dim[a],rows=vol.dim[b],z=Math.min(w/(sp[a]*cols),h/(sp[b]*rows))*(ax===u.axis?u.zoom:1);
 let dx=sp[a]*z,dy=sp[b]*z;
 const left=cols*dx>w?num$2(w/2-(u.ix[a]+.5)*dx,w-cols*dx,0):(w-cols*dx)/2;
 const top=rows*dy>h?num$2(h/2-(rows-u.ix[b]-.5)*dy,h-rows*dy,0):(h-rows*dy)/2;
 return {a,b,cols,rows,dx,dy,left,top,z}
}
const cache$1=[0,1,2].map(()=>document.createElement('canvas'));
function slicePaint(el,view=u){
 const r=canvas(el);if(!r)return;const {g,w,h}=r,ax=+el.dataset.slice,{a,b,cols,rows,dx,dy,left,top,z}=imageGeo(ax,w,h);
 const off=cache$1[ax];off.width=cols;off.height=rows;let temp=off.getContext('2d'),pixels=temp.createImageData(cols,rows),p=pixels.data,ix=[...u.ix];
 for(let y=0;y<rows;y++){ix[b]=rows-y-1;for(let x=0;x<cols;x++){
  ix[a]=x;let k=at(ix),j=(y*cols+x)*4,v=num$2((vol.image[k]-127.5)/u.window+127.5+u.brightness,0,255);
  const t=view.overlay?vol.labels[k]:0,band=view.band&&vol.band?.[k];
  const mix=view.overlay&&vol.manual?.[k]?[235,129,255]:band?[250,198,65]:t===1?[11,198,211]:t===2?[255,99,103]:null,alpha=vol.manual?.[k]?.91:band?.82:.58;
  for(let j0=0;j0<3;j0++)p[j+j0]=mix?v*(1-alpha)+mix[j0]*alpha:v;p[j+3]=255;
 }}
 temp.putImageData(pixels,0,0);g.imageSmoothingEnabled=u.tool==='read'&&z<11;g.drawImage(off,left,top,cols*dx,rows*dy);
 const xx=left+(u.ix[a]+.5)*dx,yy=top+(rows-u.ix[b]-.5)*dy;
 if(view.cross){g.beginPath();for(let [x,y,ex,ey] of [[0,yy,xx-7,yy],[xx+7,yy,w,yy],[xx,0,xx,yy-7],[xx,yy+7,xx,h]]){g.moveTo(x,y);g.lineTo(ex,ey);}g.strokeStyle='#8de5ffc9';g.lineWidth=.85;g.stroke();}
 for(let p of view.hidePorts?[]:ports()){
   if(!p.inFrame||Math.round(p.ix[ax])!==u.ix[ax])continue;
   let cx=left+(p.ix[a]+.5)*dx,cy=top+(rows-p.ix[b]-.5)*dy;
   g.beginPath();g.arc(cx,cy,7,0,Math.PI*2);g.strokeStyle='#141924';g.lineWidth=3.5;g.stroke();g.strokeStyle='#fcd362';g.lineWidth=1.8;g.stroke();
   g.font='bold 12px Segoe UI';g.fillStyle='#ffde80';g.fillText(p.i?'O'+p.i:'I',cx+9,cy-4);
 }
 const bar=z*5;if(bar<w*.5){g.strokeStyle='#ffffffbb';g.lineWidth=2;g.beginPath();g.moveTo(13,h-13);g.lineTo(13+bar,h-13);g.stroke();g.fillStyle='#ffffffbf';g.font='11px Segoe UI';g.fillText('5 mm',13,h-19);}
 $('[data-slice-count="'+ax+'"]').textContent=(u.ix[ax]+1)+' / '+vol.dim[ax];
}
function drawIm(){
 if(!vol.local){
  const ps=ports(),k=ps.find(t=>t.ix.every((v,i)=>Math.round(v)===u.ix[i]));
  for(let el of $$('[data-act="port"]'))el.setAttribute('aria-pressed',String(+el.dataset.v===k?.i));
  $('#port-pos').textContent=k?k.title+' · RAS  '+k.p.map(x=>F(x,2)).join(' / ')+' mm':'';
 }
 $('#ps').textContent=u.pen;$('#slices').value=u.ix[u.axis]+1;
 $('#pos-vox').textContent='IJK  '+u.ix.join(' · ');
 $('#pos-mm').textContent='RAS  '+ras(vol.affine,u.ix).map(v=>F(v,1)).join('  /  ')+' mm';
 $$('[data-slice]').forEach(el=>slicePaint(el));
}
function paint$2(el,e){
 const r=el.getBoundingClientRect(),ax=+el.dataset.slice,{a,b,cols,rows,dx,dy,left,top}=imageGeo(ax,r.width,r.height);
 const x=Math.floor((e.clientX-r.left-left)/dx),y=rows-1-Math.floor((e.clientY-r.top-top)/dy);
 if(x<0||y<0||x>=cols||y>=rows)return;
 if(u.tool==='read'||ax!==u.axis){u.ix[a]=x;u.ix[b]=y;drawIm();return}
 if(!stroke$1)return;
 let steps=1,start=stroke$1.last||[x,y];steps=Math.max(1,Math.abs(x-start[0]),Math.abs(y-start[1]));
 const p=[...u.ix];
 for(let j=1;j<=steps;j++){
  let xx=Math.round(start[0]+(x-start[0])*j/steps),yy=Math.round(start[1]+(y-start[1])*j/steps);
  for(let ix=-u.pen;ix<=u.pen;ix++)for(let iy=-u.pen;iy<=u.pen;iy++){
    p[a]=xx+ix;p[b]=yy+iy;
    if(ix*ix+iy*iy>u.pen**2||p[a]<0||p[b]<0||p[a]>=cols||p[b]>=rows)continue;
    const k=at(p),before=vol.labels[k]+4*(vol.manual?.[k]||0);
    let next=u.tool==='neck'?vol.labels[k]?vol.labels[k]+4:0:u.tool==='unneck'?vol.labels[k]:+u.tool?+u.tool+(before&4):0;
    if(next===before)continue;
    if(!stroke$1.delta.has(k))stroke$1.delta.set(k,before);
    vol.labels[k]=next&3;
    if(next&4)vol.manual??=new Uint8Array(vol.labels.length);
    if(vol.manual)vol.manual[k]=next>>2;
  }
 }
 stroke$1.last=[x,y];drawIm();
}
function finish(){
 if(stroke$1?.delta.size){history$2.push(stroke$1.delta);if(history$2.length>30)history$2.shift();lastQC=maskQC(vol);qcView();}
 stroke$1=null;
}
const sliceMove=(k,ax=u.axis)=>{u.ix[ax]=num$2(u.ix[ax]+k,0,vol.dim[ax]-1);drawIm();};
function bindIm(api){
 for(let el of $$('[data-slice]')){
  el.onpointerdown=e=>{if(!e.isPrimary)return;el.setPointerCapture(e.pointerId);stroke$1={delta:new Map(),last:null};paint$2(el,e);};
  el.onpointermove=e=>{if(e.isPrimary&&el.hasPointerCapture(e.pointerId)&&stroke$1)paint$2(el,e);};
  el.onlostpointercapture=el.onpointercancel=el.onpointerup=finish;
  el.onwheel=e=>{if(stroke$1)return;e.preventDefault();sliceMove(Math.sign(e.deltaY),+el.dataset.slice);};
  el.onkeydown=e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();sliceMove(e.key==='ArrowUp'?1:-1,+el.dataset.slice);}};
 }
 for(let [id,f] of Object.entries({swindow:v=>u.window=+v/100,slight:v=>u.brightness=+v,pensize:v=>u.pen=+v,slices:v=>u.ix[u.axis]=+v-1}))$('#'+id).oninput=e=>{f(e.target.value);drawIm();};
 for(let [id,key] of [['scross','cross'],['sover','overlay'],['sband','band']]){const a=$('#'+id);if(a)a.onchange=e=>{u[key]=a.checked;drawIm();};}
 qcView();
}


const issues=()=>({
 empty:L('种子未落在有效流动区域','No supported pixels at the seed'),
 clipped:L('区域接触图像边缘','Region touches the image edge'),
 too_few:L('少于 3 个像素','Fewer than three pixels'),
 venc:L('原始峰值达到编码上限的 98%','Peak reaches 98% of VENC'),
 sign:L('平均流量非正，请复核法向','Mean flow is nonpositive. Check the normal.'),
 reverse:L('存在非正流量时相','Nonpositive flow at one or more phases'),
 range:L('超出点云模型的波形范围','Waveform outside the point model domain'),
 period:L('周期与 896 ms 不匹配','Period differs from 896 ms'),
 length:L('需要 12 或 20 个时相','Requires 12 or 20 phases'),
 plane:L('缺少相邻截面或平均流量变化超过 10%','Adjacent plane missing or mean differs by over 10%'),
 sweep:L('阈值微调后无结果或平均流量变化超过 10%','A threshold change loses the region or changes mean flow by over 10%')
});
const getLabel=(q)=>!q.eligible?L('排除','Excluded'):q.review?L('敏感','Sensitive'):L('稳定','Stable');
function donorMenu(){
 let items=[['sub-01',L('开发','Development')],['sub-02',L('迁移','Transfer')],...D.donors.rows.map(q=>[q.source,getLabel(q)])];
 if(d.local)items.unshift(['local',L('当前文件','Current file')]);
 return '<label class="row">'+L('测流来源','Inflow source')+'<select id="wavewho">'+items.map(([id,name])=>'<option value="'+id+'" '+(d.trace===id?'selected':'')+'>'+(id==='local'?name:id+' · '+name)+'</option>').join('')+'</select></label>';
}
function donorOverview(){
 const row=D.donors.rows.find(q=>q.source===d.trace);
 return '<section class="card pad content">'+cardTitle('waves',L('21 份公开测流','21 public scans'),row?flag(getLabel(row),row.eligible&&!row.review?'ok':'review'):'')+
 '<p>'+L('前两份分别用于开发和迁移测试。其余 19 份按原始截面和 30% 阈值筛查。16 份进入仿真比较，其中 4 份在改变截面与阈值后仍较稳定。','The first two scans were used for development and transfer. At the original plane and 30% threshold, 16 of 19 additional scans met the simulation criteria. Four remained stable to adjacent-plane and threshold tests.')+'</p>'+
 (row?'<p><b>'+row.source+'</b> · '+L('原始平均流量 ','Original mean ')+F(row.mean,3)+' mL/s. '+(!row.eligible?L('原始排除原因','Exclusion')+' · '+row.reason.split(',').map(k=>issues()[k]).join(' / '):row.review?L('原始参数敏感项','Sensitivity')+' · '+row.review.split(',').map(k=>k==='plane'?L('截面','plane'):L('阈值','threshold')).join(' / '):L('原始参数下通过稳定性筛查。','Passed stability checks at the original settings.'))+'</p>':'')+
 '<p class="fine">'+L('上方标记来自固定筛查。手动修改仅改变当前试算。','The menu shows the original screening. Manual edits affect only this run.')+'</p><a class="btn tiny" href="./data/wave/measurements.csv" download>'+L('下载 19 份测流结果','Download all 19 measurements')+'</a></section>';
}
function mriPanel(){
 return `<div class="grid"><div class="stack"><section class="card flowblock">
 <div class="viewbar">${donorMenu()}<label class="row">${L('截面','Plane')}<select id="plane">${d.plane_id.map((n,i)=>`<option value="${i}" ${o.plane===i?'selected':''}>${n}</option>`).join('')}</select></label>
 ${group('direction',[[1,L('原法向','Original normal')],[-1,L('反向','Reverse')]],o.sign,L('流向','Direction'),'small')}
 ${icons('mrdefault','rotate-ccw',L('重置参数','Reset parameters'))}</div>
 <div class="mrpair">${[L('平均幅值','Mean magnitude'),L('背景校正后速度','Corrected velocity')].map((label,k)=>`<div><b>${label}</b><canvas data-mr="${k}" tabindex="0" aria-label="${label} · ${L('单击或按方向键选种子','Click or use arrow keys to select a seed')}"></canvas></div>`).join('')}</div>
 <div class="pad"><div class="spread fine"><span><i class="chipdot parent"></i>${L('测量区','ROI')} <span id="seedvalue"></span></span><span class="row">−${F(d.venc_m_s,1)}<i class="vscale"></i>+${F(d.venc_m_s,1)} m/s</span></div>
 <p class="fine gap-sm">${L('在任一图像点选种子。虚线框标出种子像素，青色轮廓表示纳入测量的区域。','Click either image to select a seed. A dashed square identifies the seed. The cyan contour encloses the selected region.')}</p>
 <label class="row gap-sm"><b>${L('幅值阈值','Magnitude threshold')}</b>${slide('cut',10,85,o.cut,L('阈值','Threshold'))}<b id="cutnum"></b></label>
 <div class="row gap-sm">${L('时相','Phase')} ${slide('mphase',0,d.velocity_m_s[0].length-1,o.frame,L('时相','Phase'))}<span id="mrphase"></span></div>
 </div></section>
 <section class="card pad">${cardTitle('waves',L('截面流量','Section flow')+' · mL/s',btn('qcsv',L('导出','Export'),'download','tiny'))}
 ${timelineLegend(L('校正前','Before correction'),L('校正后','Corrected'))}
 <div class="plot"><canvas id="mcurve"></canvas></div><div id="mstats"></div>
 <p class="fine">${L('速度经背景校正后，保留幅值超过阈值、平均同向速度大于 0.08 m/s 且与种子八连通的像素，按面积积分。','After background subtraction, pixels above the magnitude threshold with mean velocity over 0.08 m/s in the seed direction are retained by 8-connectivity. Flow is their area integral.')}</p></section></div>
 <div class="stack"><section class="card pad" id="mqc"></section>${compareCard(null)}
 <section class="card pad"><div id="sweep"></div></section>
 ${portCard()}<section class="card pad">${cardTitle('folder-open',L('加载截面','Load sections'))}
 <p class="fine">${L('21 份公开测流共用相同的时间元数据，无法从中核实个人 RR 间期。896 ms 是统一的模型周期。','Identical timing metadata across all 21 acquisitions prevent verification of individual RR intervals. We use 896 ms as a shared model period.')}</p>
 <p class="fine">${L('可在浏览器内载入已去标识的截面 JSON 或数值型 NPZ。请核实单位、法向和原始相位。NPZ 上限为 8 MiB，解压后 16 MiB。','Open de-identified section JSON or numeric NPZ in your browser. Verify units, normal direction and phase origin. NPZ limits are 8 MiB compressed and 16 MiB expanded.')}</p>
 <div class="row gap-sm">${filepick('inflow',L('打开 JSON / NPZ','Open JSON / NPZ'),'.json,.npz')}${btn('template','JSON','file-json','tiny')}${btn('mnpz','NPZ','download','tiny')}${btn('publicmri',L('恢复预设','Restore preset'),'history','tiny')}</div>
 <p class="fine gap-sm">${L('速度与背景单位 m/s，间距单位 mm，数组顺序为截面、时相、行、列。种子与起始帧从 0 开始。','Velocity and background use m/s, spacing uses mm. Array order is plane, phase, row, column. Seed and origin are zero-based.')}</p>
 </section>${donorOverview()}</div></div>`
}
function drawMRI(el,r){
 let a=canvas(el);if(!a)return;const {g,w,h}=a,mag=d.magnitude[o.plane].flat(),peak=Math.max(...mag);
 const sp=d.spacing_mm,scale=Math.min((w-3)/(r.w*sp[1]),(h-3)/(r.h*sp[0])),sx=scale*sp[1],sy=scale*sp[0],left=(w-r.w*sx)/2,top=(h-r.h*sy)/2;
 el.pos={sx,sy,left,top};let frame=r.order[o.frame],raw=d.velocity_m_s[o.plane][frame].flat(),bg=d.background_m_s[o.plane][frame];
 const flow=el.dataset.mr==='1',roi=new Set(r.roi);
 g.save();g.translate(left,top);
 for(let i=0;i<mag.length;i++){
  let v=num$2(o.sign*(raw[i]-bg)/d.venc_m_s,-1,1),lum=255*Math.sqrt(mag[i]/peak),k=Math.abs(v);
  let c=flow?(v<0?[55,109,248]:[183,57,96]).map(x=>224*(1-k)+x*k):[lum,lum,lum];
  g.fillStyle='rgb('+c.map(n=>Math.round(n)).join(',')+')';g.fillRect(i%r.w*sx,Math.floor(i/r.w)*sy,sx+.4,sy+.4);
 }
 g.beginPath();
 for(let k of roi){
  let j=Math.floor(k/r.w),i=k%r.w,x=i*sx,y=j*sy;
  function line(x1,y1,x2,y2){g.moveTo(x1,y1);g.lineTo(x2,y2);}
  if(!i||!roi.has(k-1))line(x,y,x,y+sy);
  if(i===r.w-1||!roi.has(k+1))line(x+sx,y,x+sx,y+sy);
  if(!roi.has(k-r.w))line(x,y,x+sx,y);
  if(!roi.has(k+r.w))line(x,y+sy,x+sx,y+sy);
 }
 g.strokeStyle='#113b58';g.lineWidth=4;g.stroke();g.strokeStyle='#68d8fc';g.lineWidth=2;g.stroke();
 const [j,i]=r.seed;g.setLineDash([3,2]);g.lineWidth=1.7;
 g.strokeStyle='#30221b';g.strokeRect(i*sx+1,j*sy+1,sx-2,sy-2);g.strokeStyle='#fff17d';g.strokeRect(i*sx+2,j*sy+2,sx-4,sy-4);g.restore();
}
function eligibleMesh(a){
 if(a.fail.some(k=>!['period','range'].includes(k)))return false;
 try{validateConfig({order:1,cycles:2,steps:80,period_ms:a.rr_ms,q_ml_s:a.q});return true}catch{return false}
}
function drawResults(){
 let a=result$1=evaluate(d,o),w=issues(),custom=eligibleMesh(a);
 refreshCompare({kind:'mri',q:a.q,rr:a.rr_ms,area:a.area,venc:a.venc_m_s});
 $('#seedvalue').textContent=' · '+L('种子','Seed')+' ['+a.seed.join(', ')+']';
 $('#mrphase').textContent=F(o.frame*100/a.order.length,1)+'% · '+F(a.q[o.frame],3)+' mL/s';$('#cutnum').textContent=o.cut+'%';
 $$('[data-mr]').forEach(el=>drawMRI(el,a));
 chart($('#mcurve'),[a.uncorrected,a.q],o.frame,{min:Math.min(0,...a.q,...a.uncorrected)*1.1,active:1});
 $('#mstats').innerHTML=`<div class="stats">${stat(L('平均流量','Mean'),F(a.mean,3),'mL/s')}${stat(L('面积','Area'),F(a.area,2),'mm²')}${stat(L('像素数','Pixels'),a.n)}</div>`;
 $('[data-act=qcsv]').disabled=!a.n;
 $('#mqc').innerHTML=cardTitle('shield-check',L('入口复核','Inlet review'),flag(a.fail.length?(custom?L('仅自定义求解','Custom solve only'):L('已阻止传入','Blocked')):L('可试算','Trial enabled'),a.fail.length?'review':'ok'))+
 checkRow(a.n>=3&&!a.edge?'ok':'review',L('像素区域','Pixel support'),a.n+' px',a.edge?L('接触边缘','Touches edge'):a.n?L('未触及边缘','Clear of crop'):L('未找到连通域','No component'))+
 checkRow(a.ratio!=null&&a.ratio<.98?'ok':'review',L('峰值 / VENC','Peak / VENC'),a.ratio==null?'—':F(100*a.ratio,1)+'%',F(a.venc_m_s,2)+' m/s')+
 checkRow(a.rr_ms===896&&[12,20].includes(a.order.length)?'ok':'review',L('周期与时相','Period and phases'),F(a.rr_ms,1)+' ms',a.order.length+' '+L('时相','phases'))+
 checkRow('info',L('截面法向','Section normal'),'['+a.normal_xyz.map(x=>F(x,1)).join(', ')+']')+
 [...a.fail,...a.warn].map(k=>`<p class="callout warn gap-sm">${w[k]}</p>`).join('')+
 `<p class="fine gap-sm">${L('入口与几何未核实同人配对。点云预测要求周期 896 ms，自定义求解保留原周期。请先确认方向和流量，再选下方任务。','Inflow and anatomy have no verified pairing. Point models use 896 ms. Custom solves preserve the original period. Check direction and flow before selecting a task.')}</p>${btn('fold-transfer',L('预测 ','Predict ')+caseName(),'network','primary full gap-sm',a.fail.length||Math.abs(a.rr_ms-896)>.01?'disabled':'')}${btn('transfer',L('理想分叉 PG-01','Idealized PG-01'),'network','text gap-sm',a.fail.length||Math.abs(a.rr_ms-896)>.01?'disabled':'')}${btn('mesh-inlet',L('送入自定义求解','Use for custom solve'),'cpu','text gap-sm',custom?'':'disabled')}<div class="row gap-sm">${btn('msave',L('保存截面质控','Save section QC'),'file-json','text')}${btn('mri-proof',L('图文复核单','Illustrated QC'),'file-text','tiny')}</div>`;
 $('#sweep').innerHTML=cardTitle('git-compare-arrows',L('敏感性检查','Sensitivity'))+
 `<p class="fine">${L('平均流量变化超过 10% 或不能重测时标记复核。相邻截面采用各自原始种子。','A change over 10% or a missing value prompts review. Each adjacent plane uses its original seed.')}</p>`+
 [...a.neighbors,...a.sweep].map(b=>checkRow(!a.n||b.mean==null||Math.abs(b.mean-a.mean)>.1*Math.abs(a.mean)?'review':'ok',b.plane!=null?L('截面','Plane')+' '+b.plane:L('阈值','Threshold')+' '+F(100*b.threshold,0)+'%',F(b.mean,3)+' mL/s')).join('');
}
function bindMr(api){
 $('#wavewho').onchange=async e=>{const id=e.target.value;if(id==='local')return;
  const ticket=++epoch$1;
  try{
    if(!['sub-01','sub-02'].includes(id)&&!D.donors.rows.some(q=>q.source===id))throw Error('MRI');
    const a=id==='sub-01'?D.mri:id==='sub-02'?D.mriB:await data(id,'wave/'+id+'.json');
    if(ticket!==epoch$1||S.page!=='image'||u.tab!=='mri')return;
    startMR(a,id);await api.render();
  }catch(err){e.target.value=d.trace;toast(err.message);}
 };
 $('#cut').oninput=e=>{o.cut=+e.target.value;drawResults();};
 $('#plane').onchange=e=>{o.plane=+e.target.value;o.seed=null;drawResults();};
 $('#mphase').oninput=e=>{o.frame=+e.target.value;drawResults();};
 for(let el of $$('[data-mr]')){
  el.onclick=e=>{
   const {left,top,sx,sy}=el.pos,r=el.getBoundingClientRect(),x=Math.floor((e.clientX-r.left-left)/sx),y=Math.floor((e.clientY-r.top-top)/sy);
   if(x<0||x>=result$1.w||y<0||y>=result$1.h)return;o.seed=[y,x];drawResults();
  };
  el.onkeydown=e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault();
   let [y,x]=result$1.seed;o.seed=[num$2(y+(e.key==='ArrowDown')-(e.key==='ArrowUp'),0,result$1.h-1),num$2(x+(e.key==='ArrowRight')-(e.key==='ArrowLeft'),0,result$1.w-1)];drawResults();};
 }
}
const shell$f=()=>head$2()+(u.tab==='tof'?anatomy():mriPanel());
function draw$d(){if(u.tab==='tof')drawIm();else drawResults();}
const messages=()=>({
 size:L('文件大小超限或数据不完整','File too large or truncated'),shape:L('应为三维影像且体素数不超过 3200 万','Requires a 3D volume of at most 32 M voxels'),
 affine:L('空间变换无效或缺少空间单位','Missing spatial units or invalid transform'),labels:L('只允许掩膜标签 0、1、2','Mask labels must be 0, 1 or 2'),
 grid:L('影像和掩膜的网格或坐标系不符','Mask dimensions or coordinates differ from image'),
 constant:L('影像灰度无变化','Constant-intensity image'),type:L('不支持该数据类型','Unsupported scalar type'),finite:L('发现无效数值','Invalid intensity'),
 format:L('需要单文件 NIfTI-1 或 NIfTI-2','Expected single-file NIfTI-1 or NIfTI-2'),gzip:L('浏览器不支持 GZIP，请先解压','GZIP not available. Decompress first.'),
 'NPZ':L('截面 NPZ 的字段、类型、尺寸或校验码不合法','Check the section NPZ keys, data types, size and checksum'),
 'MRI JSON':L('截面 JSON 字段、维度或单位不合法','Invalid section JSON fields, dimensions or units')
});
function protect(){return !lastQC.edited&&!vol.manual?.some(Boolean)||confirm(L('尚有标签改动。确定舍弃并继续？','Discard changes to the mask and continue?'))}
function bind$d(api){
 u.tab==='tof'?bindIm():bindMr(api);
 for(const el of $$('input[type=file]'))el.onchange=async e=>{
  const f=el.files?.[0];el.value='';if(!f)return;
  let id=++epoch$1;
  try{
   if(el.id==='inflow'){
    const binary=f.name.toLowerCase().endsWith('.npz'),limit=(binary?8:16)*1024**2;
    if(f.size>limit)throw Error(binary?'NPZ':'size');
    const bytes=await fileBytes(f,limit),hash=await sha256(await f.arrayBuffer());
    const a=binary?await readNPZ(bytes):JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
    if(epoch$1!==id||S.page!=='image'||u.tab!=='mri')return;
    startMR(a,null,hash);
   }
   else {
    const buf=await fileBytes(f);if(epoch$1!==id||S.page!=='image'||u.tab!=='tof')return;
    let a;try{a=readNii(buf,el.id!=='inimage');}catch(error){
     if(error.message!=='unit')throw error;
     if(!confirm(L('文件缺少空间单位。仅在已知体素尺寸以毫米记录时确认。','Spatial units are missing. Confirm only if you know the voxel sizes are in millimetres.')))return;
     a=readNii(buf,el.id!=='inimage',true);
    }
    if(el.id!=='inimage'&&!match$1(a,vol))throw Error('grid');
    if(el.id==='inneck'){
     if(a.labels.some((v,k)=>v>1||v&&!vol.labels[k])||!a.labels.some(Boolean))return toast(L('瘤颈需为血管或瘤囊内的非空二值掩膜。','Use a nonempty binary neck mask inside the vessel or sac.'));
     replaceManual(a.labels);vol.assumed||=a.assumed;
    }else {
     if(!protect())return;
     if(el.id==='inmask')start$1({...vol,labels:a.labels,local:true,band:null,manual:null,assumed:vol.assumed||a.assumed});else start$1(a);
    }
   }
   await api.render();
  }catch(e){toast(messages()[e.message]||L('无法读取此文件，请核对格式。','Unable to read this file. Check its format.'));}
 };
}
function snapshot(key,i,paint){
 const node=document.createElement('canvas');node.dataset[key]=String(i);
 node.style.cssText='position:fixed;top:0;left:-2400px;width:420px;height:420px;max-width:none;visibility:hidden';
 document.body.append(node);
 try{paint(node);return node.toDataURL('image/png')}
 finally{node.remove();}
}
async function action$f(k,v,el,api){
 let repaint=false;
 if(k==='itab'){
  if(v==='mesh'){finish();S.buildMask=true;return api.go('mesh')}
  u.tab=v;historyUrl();await api.render();window.scrollTo(0,0);return
 }
 if(k==='pickfile')return $('#'+v).click();
 if(k==='axis'){u.axis=+v;repaint=true;}
 if(k==='imprev'||k==='imnext')return sliceMove(k==='imprev'?-1:1);
 if(k==='imsmaller'||k==='imbigger'){u.zoom=num$2(u.zoom*(k==='imsmaller'?.8:1.25),.75,8);return drawIm()}
 if(k==='port'&&!vol.local){
   const t=ports()[+v];if(!t?.inFrame)return;
   u.ix=t.ix.map(Math.round);u.tool='read';u.zoom=Math.max(1.15,u.zoom);u.cross=true;
   rec('cap-review',{id:active$3().id,index:t.i+1});await api.render();$('.sliceGrid')?.scrollIntoView({block:'center'});return
 }
 if(k==='center'){u.ix=[...lastQC.center_ijk];u.zoom=1;return drawIm()}
 if(k==='pen'){u.tool=v;if(v!=='read'){u.overlay=true;u.band=false;}repaint=true;}
 if(k==='imundo'){
   const a=history$2.pop();if(!a)return;for(const [i,b] of a){vol.labels[i]=b&3;if(vol.manual)vol.manual[i]=b>>2;}lastQC=maskQC(vol);qcView();return drawIm()
 }
 if(k==='imreset'&&protect()){start$1({...vol,labels:vol.original.slice(),manual:null});repaint=true;}
 if(k==='imdefault'&&protect()){start$1(volumes());repaint=true;}
 if(k==='imsave'){
   const pic=document.createElement('canvas');pic.width=2100;pic.height=800;
   const c=pic.getContext('2d');c.fillStyle='#0d1623';c.fillRect(0,0,2100,800);
   for(let [i,a] of $$('[data-slice]').entries()){
    let ax=+a.dataset.slice;c.fillStyle='white';c.font='24px Segoe UI, Microsoft YaHei';c.fillText(label$5(ax)+'  '+(1+u.ix[ax])+' / '+vol.dim[ax],i*700+18,38);
    const sc=Math.min(686/a.width,680/a.height);c.drawImage(a,i*700+350-a.width*sc/2,405-a.height*sc/2,a.width*sc,a.height*sc);
   }
   c.fillStyle='#c5cfda';c.font='21px Segoe UI';c.fillText('PulseGuard   /   '+suffix()+'    IJK  '+u.ix.join(' · ')+'   /   '+L('仅供研究','Research only'),20,775);pic.toBlob(b=>save(suffix()+'-views.png',b));return
 }
 if(k==='necksave'&&vol.manual)return save(suffix()+'-neck.nii',toNii(vol,vol.manual,true),'application/octet-stream');
 if(k==='neckclear'&&vol.manual){replaceManual(new Uint8Array(vol.labels.length));return api.render()}
 if(k==='savemask')return save(suffix()+'-labels.nii',toNii(vol,vol.labels),'application/octet-stream');
 if(k==='saveqc'||k==='toa-proof'){
   finish();
   const subject=suffix(),lang=L('CN','EN'),s=S.en;
   const pending=labelRecord(vol,lastQC,u,fixed$1(),subject);
   if(k==='saveqc')return save(subject+'-qc.json',JSON.stringify(await pending,null,2));
   const axes=[u.axis,...[2,0,1].filter(i=>i!==u.axis)];
   const row=overlay=>axes.map(i=>snapshot('slice',i,el=>slicePaint(el,{overlay,cross:false,hidePorts:!overlay,band:overlay&&!lastQC.edited&&!vol.manual?.some(Boolean)})));
   const raw=vol.maskOnly?[]:row(false),over=row(true),record=await pending;
   if(s===S.en)return save('PulseGuard-'+subject+'-anatomy-'+lang+'.html',anatomyHTML(record,raw,over,axes),'text/html;charset=utf-8');
 }
 if(k==='direction'){o.sign=+v;repaint=true;}
 if(k==='mrdefault'){Object.assign(o,{plane:Math.floor(d.plane_id.length/2),seed:null,cut:30,sign:1,frame:Math.min(3,d.velocity_m_s[0].length-1)});repaint=true;}
 if(k==='publicmri'){startMR(active$3().transfer?D.mriB:D.mri);repaint=true;}
 if(k==='wavewho'){startMR(v==='sub-02'?D.mriB:D.mri);repaint=true;}
 if(k==='qcsv'&&result$1.n){csv('inlet.csv',[['phase_index','ms','raw_frame','before_mL_s','corrected_mL_s'],...result$1.order.map((j,i)=>[i,d.rr_ms*i/result$1.order.length,j,result$1.uncorrected[i],result$1.q[i]])]);return}
 if(k==='mesh-inlet'){
  const q=measured();if(!q)return toast(L('请先检查测流质量','Check the flow measurement first'));
  S.meshWave=q;return api.go('mesh')
 }
 if(k==='msave'||k==='mri-proof'){
   const r=evaluate(d,o),lang=L('CN','EN'),s=S.en;
   const pending=sectionRecord(d,r,o,caseName(),active$3().code);
   if(k==='msave')return save('section-qc.json',JSON.stringify(await pending,null,2));
   const pair=[0,1].map(i=>snapshot('mr',i,el=>drawMRI(el,r))),record=await pending;
   if(s===S.en)return save('PulseGuard-'+record.source+'-flow-qc-'+lang+'.html',sectionHTML(record,pair,issues()),'text/html;charset=utf-8')
 }
 if(k==='mnpz'){
   const trace=d.trace;
   try{return save('section-'+trace+'.npz',await saveNPZ(originalSection))}
   catch{return toast(L('无法导出 8 MiB 以内的 NPZ，请保存为 JSON。','Could not create an NPZ under 8 MiB. Save JSON instead.'))}
 }
 if(k==='template')return save('section-'+d.trace+'.json',JSON.stringify(originalSection));
 if((k==='fold-transfer'||k==='transfer')&&Math.abs(result$1.rr_ms-896)>.01)return toast(L('此波形周期与训练周期不匹配。','Period differs from the training period.'));
 if(k==='fold-transfer'&&!result$1.fail.length){
   S.foldTransfer={sha256:d.digest,local:d.local,trace:d.trace,plane:result$1.plane,cut:result$1.cut,seed:result$1.seed,sign:o.sign,q:result$1.q.slice(),warnings:result$1.warn,rr:result$1.rr_ms};
   return api.go('fold')
 }
 if(k==='transfer'&&!result$1.fail.length){
   S.filters.transfer=result$1.q.slice();S.filters.sectionSource={sha256:d.digest,venc:result$1.venc_m_s,area:result$1.area,local:d.local,trace:d.trace,plane:result$1.plane,threshold:result$1.cut,seed:result$1.seed,sign:o.sign,warnings:result$1.warn};
   if(!d.local)rec('mri',S.filters.sectionSource);return api.go('predict')
 }
 if(repaint)await api.render();
}
function historyUrl(){const a=new URL(location.href);a.hash=u.tab==='mri'?'image?mri':'image';window.history.replaceState(null,'',a);}

function replaceManual(a){
 const edits=new Map();
 for(let k=0;k<a.length;k++)if(a[k]!== (vol.manual?.[k]||0))edits.set(k,vol.labels[k]+4*(vol.manual?.[k]||0));
 if(edits.size){history$2.push(edits);if(history$2.length>30)history$2.shift();}
 vol.manual=a;
}
async function selectedVolume(){
 await setup$f();
 return {vol,ix:u.ix.slice(),qc:lastQC}
}
function measured(){
 if(!d)return null;
 const a=evaluate(d,o);
 if(!eligibleMesh(a))return null;
 return {q:a.q.slice(),rr:a.rr_ms,venc:a.venc_m_s,area:a.area,sha256:d.digest,cut:a.cut,seed:a.seed,sign:a.sign,trace:d.local?'local':d.trace,plane:a.plane,review:a.warn.slice()}
}
function refocus(ix){
 if(!vol)return;
 u.ix=ix.map((x,i)=>num$2(Math.round(x),0,vol.dim[i]-1));
 u.tab='tof';u.tool='read';u.cross=true;
}
function editPackedMask(a,raw){
 if(!protect())return false;
 const labels=raw.map(v=>v&3),manual=raw.map(v=>v>>2),image=labels.map(v=>v?120:12);
 start$1({dim:a.shape.slice(),affine:structuredClone(a.affine),local:true,image,labels,manual,maskOnly:true});
 u.tab='tof';return vol;
}

function agentReading$e(){
 if(u.tab==='tof'){
  const m=lastQC,pass=m.components===1&&m.contact_voxels&&!m.truncated;
  const title=(vol.local?L('本机导入','Local import'):caseName())+' · '+vol.dim.join(' × ');
  const metrics=[[L('体素位置（从 1 起）','Voxel (1-based)'),Array.from(u.ix,x=>x+1).join(' / ')],[L('瘤囊体积','Sac volume'),F(m.sac_mm3,1)+' mm³'],[L('瘤囊连通分量','Sac components'),m.components],[L('已改动体素','Changed voxels'),m.edited],[L('接触体素','Contact voxels'),m.contact_voxels],[L('结构检查','Structure'),pass?L('通过','Passed'):L('复核','Review')]];
  return {title,metrics,refs:['PG06','PG24'],note:(pass?L('掩膜连通、接触血管且未触及裁剪边缘。','The mask is connected, touches the vessel and avoids the image edge. '):L('请先检查瘤囊连通性、与血管的接触和裁剪边缘。','Check sac connectivity, vessel contact and the crop boundary. '))+L('几何检查后还需复核瘤颈解剖位置。编辑标签不会改变已发布的求解场。','Anatomical neck placement still requires review. Editing labels leaves the published solution unchanged.')}
 }
 const r=result$1,i=o.frame;
 const title=(d.local?L('本机测流','Local flow'):L('公开测流','Public flow'))+' · '+L('阈值 ','Threshold ')+o.cut+'%';
 const metrics=[[L('时相','Phase'),(i+1)+' / '+r.order.length],[L('流量','Flow'),r.n?F(r.q[i],3)+' mL/s':'—'],[L('周期均值','Cycle mean'),r.n?F(avg$1(r.q),3)+' mL/s':'—'],[L('心动周期','RR interval'),F(d.rr_ms,1)+' ms'],[L('入选像素','Included pixels'),String(r.n)],[L('未通过项目','Failed checks'),r.fail.length]];
 return {title,metrics,refs:['PG04','PG31'],note:(r.fail.length||!r.n?L('先复核测流失败项，不应用作新入口。','Review failed flow checks before using this inlet. '):L('已通过当前测流门槛。','The current flow checks passed. '))+L('测流传给其他解剖时，只在测试边界条件。须另行确认同人配对。','Transferring the waveform to another anatomy tests inlet conditions. Patient matching requires separate evidence.')}

}

var image = /*#__PURE__*/Object.freeze({
  __proto__: null,
  action: action$f,
  agentReading: agentReading$e,
  bind: bind$d,
  draw: draw$d,
  editPackedMask: editPackedMask,
  measured: measured,
  refocus: refocus,
  selectedVolume: selectedVolume,
  setup: setup$f,
  shell: shell$f
});

const kitDownload=()=>`<div class="gap-sm pgkit">${!native()?btn('ws-connect',linked()?L('已连接本机','Local connection'):L('连接本机','Connect locally'),'monitor','tiny'):''} ${btn('get-tools',L('下载本机计算工具','Get local tools'),'download','text')}<span class="fine"> · Windows · Python · ZIP</span></div>`;
async function fetchKit(el){
 el.disabled=true;
 try{
  const z=await data('localtools'),r=await fetch('./data/PulseGuard_LocalTools.zip',{credentials:'omit'});
  if(!r.ok)throw Error('HTTP');
  const bytes=await r.arrayBuffer(),v=await crypto.subtle.digest('SHA-256',bytes);
  const sha=[...new Uint8Array(v)].map(a=>a.toString(16).padStart(2,'0')).join('');
  if(sha!==z.sha256||bytes.byteLength!==z.size)throw Error('digest');
  save('PulseGuard_LocalTools.zip',bytes,'application/zip');
  toast(L('已核验 SHA-256。解压后阅读 README.md。','SHA-256 verified. Extract and read README.md.')+' '+F(bytes.byteLength/1024**2,2)+' MiB');
 }catch{toast(L('工具包未下载或校验未通过，请刷新后重试。','Could not verify the local kit. Refresh the page and retry.'));}
 finally{el.disabled=false;}
}

var localtools = /*#__PURE__*/Object.freeze({
  __proto__: null,
  fetchKit: fetchKit,
  kitDownload: kitDownload
});

const stamp$1=d=>new Date(d.utc).toLocaleString(S.en?'en-GB':'zh-CN',{hour12:false});
const names$3=()=>({mask:L('新建网格','New mesh'),ideal:L('理想分叉','Idealized geometry'),solve:L('双入口求解','Two inflows'),wave:L('波形复算','Inlet rerun')});
const statuses=()=>({done:L('完成','Complete'),running:L('计算中','Running'),failed:L('未通过','Failed'),unverified:L('未核验','Unverified')});
const types={mask:'pgmesh',solve:'pgfield',wave:'pgflow',ideal:'pgidealflow'};
const textError=()=>L('记录或校验值不符，请检查本机 runs 目录。','Record or checksum mismatch. Inspect the local runs folder.');
const filename=d=>'PulseGuard-'+(d.case?(d.kind==='ideal'?'':'SUB-')+d.case+'-':'')+d.id+'.'+types[d.kind];
const ident=k=>typeof k==='string'&&/^(?:[a-f0-9]{24}|[a-f0-9]{16}|custom_[0-9a-f]{14}|ideal_[0-9a-f]{14})$/.test(k);
const hash=k=>typeof k==='string'&&/^[a-f0-9]{64}$/.test(k);
async function digest(buf){
 const v=await crypto.subtle.digest('SHA-256',buf);
 return [...new Uint8Array(v)].map(i=>i.toString(16).padStart(2,'0')).join('')
}
function jobProgress(r){
 const s={preparing:L('准备网格与求解器','Preparing solver inputs'),calibration:L('校准入口','Calibrating inlet'),generic:L('通用波形 1/2','Generic inflow 1/2'),supplied:L('输入波形 2/2','Supplied inflow 2/2'),verification:L('导出与校验','Exporting and verifying')};
 const title=Object.hasOwn(s,r.stage)?s[r.stage]:L('求解中','Solving');
 return title+(Number.isSafeInteger(r.step)&&r.stage!=='verification'?' · '+L('步 ','Step ')+r.step+(Number.isSafeInteger(r.total)?' / '+r.total:''):'')
}
async function records(request,kind,apply,caseID=null){
 const owner=S.page,source=await request('records');
 if(S.page!==owner)return;
 const items=source.items.filter(r=>ident(r.id)&&Object.hasOwn(types,r.kind)&&Object.hasOwn(statuses(),r.status)&&
   (kind==='custom'?['mask','solve'].includes(r.kind):r.kind===kind)&&
   (r.status!=='done'||(hash(r.sha256)&&hash(r.input_sha256)&&Number.isFinite(Date.parse(r.utc))&&
   Number.isFinite(r.elapsed_s)&&Number.isInteger(r.bytes)&&(r.kind==='wave'?/^[0-9]{3}$/.test(r.case):r.kind==='ideal'?r.case==='PG-01':hash(r.mesh)))));
 const label=kind==='ideal'?L('PG-01 求解记录','PG-01 runs'):kind==='custom'?L('构网与求解记录','Meshes and solutions'):L('入口复算记录','Inlet solve history');
 modal(label,`<div class="content"><p>${L('本机记录保存在 runs 目录。载入前核对文件摘要。关闭服务后重启同一文件夹仍可找回已完成的任务。','Local jobs stay in the runs folder. Checksums are verified before loading. Restart from the same folder to recover completed jobs.')}</p>
 <label class="finder gap-sm"><input type="search" maxlength="72" id="run-search" placeholder="${L('按任务号、网格摘要或日期筛选','Filter by job ID, mesh digest or date')}" aria-label="${L('筛选记录','Filter records')}"></label>
 <div class="runrows" id="run-rows"></div><div class="spread gap-sm"><span id="run-total" class="fine" aria-live="polite"></span><div class="row"><button id="run-prev" class="btn tiny" type="button">${L('上一页','Previous')}</button><button id="run-next" class="btn tiny" type="button">${L('下一页','Next')}</button></div></div></div>`,true);
 const dialog=$('#dialog'),list=$('#run-rows'),search=$('#run-search');
 let page=0,working=false;
 const paint=()=>{
  const q=search.value.trim().toLowerCase();
  const found=items.filter(d=>[d.id,d.mesh,d.case,d.utc,d.sha256,d.input_sha256,d.utc&&stamp$1(d),names$3()[d.kind],statuses()[d.status]].some(v=>v&&String(v).toLowerCase().includes(q)));
  const n=found.length,limit=6;page=Math.max(0,Math.min(Math.ceil(n/limit)-1,page));const from=page*limit;
  list.innerHTML=found.slice(from,from+limit).map(d=>{
   const done=d.status==='done',compatible=!caseID||caseID===d.case;
   const note=d.status==='running'?L('保持服务开启，完成后重新查看。','Keep the server running. Reopen when complete.'):L('结果未提供，查看本机任务目录与日志。','No result is served. See the local job folder and log.');
   return `<div class="runentry"><div><div class="row"><b>${names$3()[d.kind]} ${d.case?(d.kind==='ideal'?' · ':' · SUB-')+ea(d.case):''}</b> ${flag(statuses()[d.status],done?'ok':d.status==='running'?'info':'review')}</div>
   <div class="fine">${done?ea(stamp$1(d))+' · '+F(d.elapsed_s,1)+' s · '+F(d.bytes/1048576,2)+' MiB':note}</div>
   <details><summary class="fine">${ea(d.id)}</summary>${done?`<div class="fine">${L('输入','Input')} · ${d.input_sha256}<br>${L('结果','Result')} · ${d.sha256}${d.mesh?'<br>'+L('网格','Mesh')+' · '+d.mesh:''}</div>`:''}</details>
   ${done&&!compatible?'<p class="fine">'+L('切换到对应几何后可载入。','Select the matching anatomy to load this result.')+'</p>':''}</div>
   ${done?`<div class="row"><button type="button" class="btn tiny" data-record="file" data-job="${d.id}">.${types[d.kind]}</button>${compatible?`<button type="button" class="btn primary tiny" data-record="open" data-job="${d.id}">${L('载入','Open')}</button>`:''}</div>`:''}</div>`
  }).join('')||`<p class="fine gap">${L('没有匹配的本机记录。','No matching local records.')}</p>`;
  $('#run-total').textContent=n?((from+1)+'–'+Math.min(from+limit,n)+' / '+n):'0';
  $('#run-prev').disabled=!page;$('#run-next').disabled=from+limit>=n;
 };
 search.oninput=()=>{page=0;paint();};$('#run-prev').onclick=()=>{page--;paint();};$('#run-next').onclick=()=>{page++;paint();};paint();
 list.onclick=async e=>{
  const btn=e.target.closest('[data-record]');if(!btn||working)return;
  const d=items.find(x=>x.id===btn.dataset.job);if(!d||d.status!=='done')return;
  try{
   working=true;btn.disabled=true;
   if(btn.dataset.record==='open'){
    dialog.close();await apply(d);return
   }
   const b=await request('result/'+d.id);
   if(b.byteLength!==d.bytes||await digest(b)!==d.sha256)throw Error('digest');
   save(filename(d),b,'application/octet-stream');
  }catch{toast(textError());}finally{working=false;btn.disabled=false;}
 };
}

const ok$1=(cond,code)=>{if(!cond)throw Error(code)};
const isHash=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const num$1=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
const same$1=(a,b,t)=>Array.isArray(a)&&a.length===b.length&&b.every((v,j)=>Number.isFinite(a[j])&&Math.abs(a[j]-v)<t);
const sameInput=(a,b)=>same$1(a,b,1e-9);
function jobFor(m,q){
 const dense=pgWave(q,1024);ok$1(Math.min(...dense)>0&&Math.max(...dense)<=5,'wave');
 return {schema:'pulseguard.inlet/1',id:m.id,mesh_sha256:m.mesh_sha256,period_ms:896,q_ml_s:q.slice()}
}
async function openPacket(buffer,m,a,expected=null,seal=null){
 ok$1(buffer instanceof ArrayBuffer&&buffer.byteLength<10*1024*1024,'size');
 const hash=await digest$1(buffer);
 if(seal)ok$1(hash===seal,'SHA-256');
 const z=JSON.parse(new TextDecoder().decode(buffer)),j=z.job;
 ok$1(z.schema==='pulseguard.comsol/1'&&j?.schema==='pulseguard.inlet/1'&&z.clinical_use===false&&z.version==='COMSOL 6.2 / P1-P1 / 2 x 80','version');
 ok$1(j.mesh_sha256===m.mesh_sha256&&j.id===m.id&&z.points===m.n,'mesh');
 ok$1(z.period_ms===896&&j.period_ms===896&&z.phase_count===20&&z.units?.[0]==='m/s'&&z.units[1]==='Pa','units');
 const job=jobFor(m,j.q_ml_s);
 if(expected)ok$1(sameInput(j.q_ml_s,expected),'wave');
 ok$1(same$1(z.requested_ml_s,pgWave(j.q_ml_s),1e-7),'wave');
 ok$1(z.qc?.verified_mesh===true&&[z.solver_sha256,z.source_sha256,z.field_sha256].every(isHash),'audit');
 for(const k of ['peak_port_pct','peak_attached_pct','cycle_endpoint_pct','peak_profile_pct','independent_probe_max_m_s','port_recheck_ml_s'])ok$1(num$1(z.qc[k],0,1e7),'audit');
 ok$1(z.qc.independent_probe_max_m_s<1e-5&&z.qc.port_recheck_ml_s<2e-5,'audit');
 ok$1(typeof z.field_base64==='string'&&z.field_base64.length===4*Math.ceil(m.n*320/3),'size');
 const bytes=Uint8Array.from(atob(z.field_base64),x=>x.charCodeAt(0));
 ok$1(bytes.length===m.n*320&&await digest$1(bytes)===z.field_sha256,'SHA-256');
 const values=new Float32Array(bytes.buffer),uv=values.subarray(0,60*m.n),p=values.subarray(60*m.n);
 ok$1(uv.every(v=>num$1(v,-50,50))&&p.every(v=>num$1(v,-1e7,1e7)),'range');
 const ref=assess(m,a,{uv});
 for(const [t,row] of ref.rows.entries()){
   ok$1(same$1(z.jet?.[t],row.jet,1e-5)&&num$1(z.net_ml_s?.[t],row.net-2e-5,row.net+2e-5)&&num$1(z.residual_pct?.[t],row.residual-.005,row.residual+.005),'surface');
   ok$1(same$1(z.integrated_ml_s?.[t],[row.inlet,...row.ports.slice(1)],3e-5),'ports');
 }
 const high=Math.max(...ref.rows.map(r=>r.residual));ok$1(Math.abs(high-z.qc.peak_attached_pct)<.005,'surface');
 return {p,uv,job,buffer,meta:{hash,solver:z.solver_sha256,field:z.field_sha256,source:z.source_sha256,qc:z.qc,seal:seal||null}}
}

let session$3=null,tracking=null,task=null,last$1=null,notified='',watcher=null;
const idle=()=>task?.status!=='running';
function possible(s){return s&&!s.stale&&s.m&&s.id===s.m.id&&!['general','measured'].includes(s.source)}
function job$1(s){return jobFor(s.m,s.q)}
async function get(route,opts={}){
 const r=await transport(route,{cache:'no-store',...opts,headers:{'X-PulseGuard':session$3?.token||'','Content-Type':'application/json'}});
 if(!r.ok)throw Error(String(r.status));
 return route.startsWith('result/')?r.arrayBuffer():r.json()
}
function stamp(z){
 const v=z?.meta;if(!v)return '';
 const a=v.qc;
 const risk=a.peak_port_pct>=1||a.cycle_endpoint_pct>=1||a.peak_profile_pct>=1;
 return `<p class="fine">${flag(z.catalog?L('研究档案','Study archive'):z.onHost?L('本机求解','Local solve'):L('外部文件','External file'),risk?'review':'info')} · SHA-256 ${v.hash.slice(0,12)}…</p>
 <dl class="pgchecks"><dt>${L('最大端口不平衡','Peak port mismatch')}</dt><dd>${F(a.peak_port_pct,3)}%</dd>
 <dt>${L('周期端点差异','Period endpoints')}</dt><dd>${F(a.cycle_endpoint_pct,4)}%</dd>
 <dt>${L('入口轮廓偏差','Profile mismatch')}</dt><dd>${F(a.peak_profile_pct,3)}%</dd>
 <dt>${L('最大贴壁残差','Peak attached residual')}</dt><dd>${F(a.peak_attached_pct,2)}%</dd></dl>
 <p class="fine">${risk?L('数值偏差较大，需进一步复核。','Numerical discrepancy needs review. '):''}${L('已重新积分 20 相射流和端口流量。','Jets and port fluxes recomputed at all 20 phases. ')}${!v.seal?L('文件一致性已校验，外部来源未认证。','File consistency checked. External origin unverified.') :''}</p>`
}
function bridgeCard(st){
 const packet=st.real?.meta?st.real:null;
 return `<section class="card pad content" id="pg-bridge">${cardTitle('cpu',L('核对仿真','Check a simulation'),'<span class="fine">COMSOL 6.2</span>')}
 <p class="fine">${L('输入采用当前血管网格和 896 ms 周期。二周期 P1/P1 解只用于比较，不能验证真实病人。','Uses the current mesh over two 896 ms periods with P1/P1 elements. This simulation comparison cannot validate patient flow.')}</p>
 <div id="pg-bridge-extra">${stamp(packet)}
 ${!possible(st)?'<p class="fine">'+L('两条预设波形已带仿真。可先编辑流量并运行预测，再提交新求解。','Both presets include simulations. Edit the inflow and run a prediction to request another solve.')+'</p>':''}
 <div class="row gap-sm" id="pg-exports">${possible(st)?btn('pg-job',L('导出任务','Export job'),'download','tiny'):''}${packet?btn('pg-ref',L('下载参考场','Save reference'),'download','tiny'):''}${btn('pg-open',L('载入结果','Import result'),'upload','tiny')}${ready$2()?btn('pg-records',L('任务记录','Job history'),'history','tiny'):''}</div>
 <input id="pg-in" hidden type="file" accept=".pgflow"></div>
 ${kitDownload()}
 <div id="pg-live" class="gap-sm" aria-live="polite"></div>
 <details class="gap-sm"><summary>${L('如何复算','How to recompute')}</summary>
 <p class="fine">${L('从「全部工具」连接本机后可直接使用已授权的 COMSOL。也可以导出 .pgjob，拖至本地版的 Solve.cmd，完成后将 .pgflow 载入同一血管。程序会核对网格和流量并校验字段，原始文件保留在本机。','Connect to a licensed COMSOL installation from All tools. Alternatively, export a .pgjob, drop it on Solve.cmd in the local kit, then import the resulting .pgflow here on the same anatomy. Mesh, waveform and fields are checked locally.')}</p></details></section>`
}
async function referenceFor(m,a,q){
 if(last$1&&last$1.job.id===m.id&&sameInput(last$1.job.q_ml_s,q))return last$1;
 const r=D.donors.rows.find(r=>r.eligible&&sameInput(r.q12,q));
 if(!r)return null;
 const k=m.id+'-'+r.source,sha=D.donors.references[k];if(!sha)return null;
 const res=await studyFile('wave/'+k+'.pgflow');
 if(!res.ok)throw Error('HTTP '+res.status);
 last$1=await openPacket(await res.arrayBuffer(),m,a,r.q12,sha);
 last$1.catalog=r.source;last$1.label='COMSOL '+r.source;
 return last$1
}
function msg$1(e){
 const k=e.message;
 if(k==='mesh')return L('血管网格不一致，请先选择文件对应的病例。','Mesh mismatch. Select the correct anatomy first.');
 if(k==='wave')return L('波形与任务不符或超出模型范围。','Waveform mismatch or out of range.');
 if(k==='507')return L('本机空间不足。请留出 1.2 GiB 以上。','Free at least 1.2 GiB of local disk space.');
 if(k==='409')return L('本机已有任务。','A local job is already running.');
 return L('未通过检查，请核实文件、版本和求解日志。','Check the file, version and solver log. ')+(/^[A-Za-z0-9-]{1,16}$/.test(k)?' · '+k:'')
}
function display$1(){
 const el=$('#pg-live'),s=tracking?.s;
 if(!el||!s||S.page!=='fold')return;
 if(!session$3?.solver){el.innerHTML='<p class="fine">'+(ready$2()?L('未检测到可用求解器，仍可交换文件。','No local solver detected. File exchange is available.'):L('可连接本机求解器，或用文件交换结果。','Connect to a local solver or use the file workflow.'))+'</p>';return}
 let h='';
 if(session$3?.busy&&idle())h+='<p class="fine">'+L('本机另一项构网或求解任务正在运行。','Another local mesh or solve is active.')+'</p>';
 if(!idle()){
   h=`<p class="fine">${L('本机正在计算，请保持服务窗口开启。','Solving locally. Keep the local service open.')} · ${jobProgress(task)}</p>`;
 }else {
   if(task?.status==='failed')h+=`<p class="fine warn">${L('求解未完成，检查日志 ','Solve failed. Inspect ')}runs/${ea(task.id)}/solve.log</p>`;
   if(task?.status==='done'&&!s.stale)h+=btn('pg-last',L('载入最近求解','Load latest solve'),'history','tiny');
   if(possible(s)&&!s.real)h+=btn('pg-run',L('调用本机 COMSOL','Run COMSOL locally'),'play','primary full gap-sm',session$3.ready&&!session$3.busy?'':'disabled');
   if(!session$3.ready)h+='<p class="warn fine">'+msg$1(Error('507'))+'</p>';
 }
 el.innerHTML=h;
}
async function loadFile(b,origin,seal,auto=false){
 const current=tracking;if(!current||S.page!=='fold')return;
 const {s,apply}=current;
 const ref=await openPacket(b,s.m,s.a,null,seal);ref.onHost=origin;ref.label=origin?'COMSOL local':'COMSOL import';
 if(current!==tracking||S.page!=='fold'||s.stale)return;
 if(!sameInput(ref.job.q_ml_s,s.q)){
  if(auto)return;
  if(!confirm(L('文件中的入口波形不同。载入文件并重新预测？','Inlet differs. Load the waveform in the file and predict again?')))return
 }
 last$1=ref;
 await apply(ref.job.q_ml_s);
 toast(L('已核对参考场。','Reference checked.'));
}
async function check$2(){
 clearTimeout(watcher);watcher=null;
 if(!ready$2()){session$3=null;task=null;return display$1()}
 try{
   if(!session$3||idle()){
     const z=await get('session');
     if(z.api!==1)throw Error('session');
     session$3=z;task=z.run;
   }else if(!idle()){
     task=await get('status/'+task.id);if(idle())session$3.busy=false;
     if(task.status==='done'&&task.id!==notified){
       notified=task.id;
       if(tracking&&S.page==='fold'&&!tracking.s.stale){
          const b=await get('result/'+task.id);
          if(JSON.parse(new TextDecoder().decode(b)).job.id===tracking.s.id)await loadFile(b,true,task.sha256,true);
       }
     }
   }
 }catch(e){if(task?.status==='running'){session$3=null;}else if(session$3)toast(msg$1(e));}
 display$1();if(!idle()||session$3?.busy&&S.page==='fold')watcher=setTimeout(check$2,4200);
}
function bindBridge(s,apply){
 tracking={s,apply};
 const file=$('#pg-in');
 file.onchange=async()=>{
   const f=file.files?.[0];file.value='';
   if(!f||s.stale)return;
   try{if(f.size>10*1024*1024)throw Error('size');await loadFile(await f.arrayBuffer(),false,null);}
   catch(e){toast(msg$1(e));}
 };
 check$2();
}
function disableBridge(){
 if($('#pg-bridge-extra'))$('#pg-bridge-extra').hidden=true;
 display$1();
}
async function actBridge(k,s){
 if(s.stale)return;
 try{
   if(k==='pg-open')return $('#pg-in').click();
   if(k==='pg-records'&&ready$2()){
     session$3=await get('session');task=session$3.run;
     return await records(get,'wave',async d=>loadFile(await get('result/'+d.id),true,d.sha256),s.id)
   }
   if(k==='pg-job'&&possible(s))return save('PulseGuard-SUB-'+s.id+'.pgjob',JSON.stringify(job$1(s)));
   if(k==='pg-ref'&&s.real?.meta)return save('PulseGuard-'+s.id+'-'+s.real.meta.hash.slice(0,8)+'.pgflow',s.real.buffer,'application/octet-stream');
   if(k==='pg-last'&&task?.status==='done')return await loadFile(await get('result/'+task.id),true,task.sha256);
   if(k==='pg-run'&&possible(s)&&!s.real&&session$3?.solver&&idle()){
     if(!confirm('SUB-'+s.id+' · '+s.q.length+L(' 相',' samples')+' · 896 ms'+'\n'+L('开始本地 COMSOL 计算？需数分钟。任务及结果保存在本地 runs 目录。','Run COMSOL on this computer? Allow several minutes. Files remain in the local runs folder.')))return;
     task=await get('solve',{method:'POST',body:JSON.stringify(job$1(s))});await check$2();
   }
 }catch(e){toast(msg$1(e));}
}

const state$1={id:'',model:'oc_weak',cut:'none',mode:'dual',overlay:true,source:'measured',draft:'',seed:0};
const st$2=state$1;
const operators=new Map();
const netnames=()=>({oc_weak:L('Oseen · 点云与物理约束','Oseen · Point + physics'),oc_data:L('Oseen · 监督学习','Oseen · Point only'),oseen:L('Oseen · 无学习基线','Oseen · Baseline'),weak:L('Stokes · 点云与物理约束','Stokes · Point + physics'),data:L('Stokes · 监督学习','Stokes · Point only'),stokes:L('Stokes · 无学习基线','Stokes · Baseline')});
const arm$1=v=>v.replace(/^oc_/,''),baseline=v=>['stokes','oseen'].includes(v),conv=v=>v==='oseen'||v.startsWith('oc_');
const constraints=()=>({none:L('不校正','None'),attached:L('贴壁界面','Attached'),hull:L('投影凸包','Hull')});
const srcname=k=>({general:inletTitle(0),measured:inletTitle(1),custom:L('自定义波形','Custom waveform'),section:L('测流截面','Flow section')})[k];
const opt$1=(p,k)=>Object.entries(p).map(([v,x])=>`<option value="${ea(v)}" ${v===k?'selected':''}>${ea(x)}</option>`).join('');
const textQ=q=>q.map(x=>F(x,5)).join(', ');
function checkWave(q){
 if(!Array.isArray(q)||![12,20].includes(q.length)||!q.every(x=>Number.isFinite(x)&&x>=1&&x<=4.5))throw Error(L('请输入 12 或 20 个等间隔流量，每项 1 到 4.5 mL/s。','Supply 12 or 20 uniformly spaced values from 1 to 4.5 mL/s.'));
 const fine=pgWave(q,1024);
 if(Math.min(...fine)<=0||Math.max(...fine)>5)throw Error(L('重采样时超出试算范围。请复核相邻流量。','The interpolated curve exceeds the research range. Review the samples.'));
 return q.length===20?q.slice():pgWave(q)
}
async function payload(key,desc){
 if(operators.has(key))return operators.get(key);
 const bin=await data(key+'.raw',key+'.bin');
 if(await digest$1(bin)!==desc.sha256)throw Error('SHA-256 · '+key);
 const x=unpack$1(bin,desc);operators.set(key,x);return x
}
function rollUp(y,a,calc,standard){
 const res=assess(y,a,calc,standard);
 return {...calc,...res}
}
async function solve({model=st$2.model,source=st$2.source,cut=st$2.cut,q=null,section=st$2.section}={}){
 const ticket=++st$2.seed,id=active$3().id,bank=conv(model)?'oseen':'holdout',key=bank+'_'+id, modeId=arm$1(model),p1=cohortRuns(id)[0];
 const [m,b,ref]=await Promise.all([data(key),data(active$3().shape),data(p1.code),data('holdout'),data('oseen'),data('transfer_set'),data('donors')]);
 if(m.mesh_sha256!==ref.mesh_sha256||id!==m.id||m.train.includes(id)||m.seal!==D[bank].seal||!!m.convective!==conv(model)||active$3().transfer&&m.lock!==D.transfer_set.lock)throw Error('Invalid anatomy or split');
 const idx=cases$1.indexOf(source);
 if(idx<0&&!q)q=st$2.q;
 const input=idx===-1?q:m.inputs[idx],wave=idx<0?checkWave(input):input;
 const matches=idx<0&&input.length===12&&wave.every((v,j)=>Math.abs(v-m.inputs[1][j])<1e-6);
 let matched=matches?'measured':idx<0?null:source;
 let [a,w,truth]=await Promise.all([payload(key,m.operator),baseline(model)?null:payload(key+'_'+modeId,m.models[modeId]),matched?payload('holdout_'+id+'_'+matched,m.refs[matched]):null]);
 if(!truth){
    truth=await referenceFor(m,a,input);if(truth)matched=truth.label;
 }
 if(ticket!==st$2.seed||active$3().id!==id||S.page!=='fold')return;
 const preds=m.inputs.map(v=>inferField(m,a,modeId,w,v));
 const parity=verifyField(m,modeId,preds);
 const raw=idx<0?inferField(m,a,modeId,w,wave):preds[idx];
 const real=truth?rollUp(m,a,truth):null;
 const result=rollUp(m,a,project$1(m,a,raw,cut),real);
 const initial=raw===result||cut==='none'?result:rollUp(m,a,raw,real);
 const prior=source==='general'?null:rollUp(m,a,project$1(m,a,preds[0],cut));
 const delta=real?Float32Array.from(result.uv,(x,i)=>x-real.uv[i]):null;
 const record=real?{rmse:result.rmse,angle:result.angle,relative_l2_pct:result.rel}:null;
 result.rows.map(x=>x.jet);
 const mode=truth?st$2.mode==='dual'||st$2.mode==='trial'||st$2.mode==='reference'||st$2.mode==='diff'?st$2.mode:'dual':'trial';
 Object.assign(st$2,{id,m,a,model,cut,source,matched,matches,raw,result,initial,real,delta,prior,parity,q:input.slice(),wave,draft:textQ(input),stale:false,mode,section:source==='section'?section:null});
 rec('holdout',{id,model,cut,source,phase:S.t,disjoint:!m.train.includes(id),scores:record});
}
async function setup$e(){
 if(S.foldRequest){
  const changes=S.foldRequest;delete S.matchFoldPreset;delete S.foldRequest;
  st$2.mode='dual';await solve(changes);return
 }
 if(S.foldTransfer){
  const z=S.foldTransfer;delete S.foldTransfer;delete S.matchFoldPreset;
  try{
    if(Math.abs(z.rr-896)>.01)throw Error(L('该模型的周期固定为 896 ms。','The model requires a period of 896 ms.'));
    checkWave(z.q);st$2.cut='none';st$2.mode='dual';await solve({source:'section',q:z.q,section:z});return
  }catch(e){toast(e.message);st$2.id='';}
 }
 if(st$2.id!==active$3().id||!st$2.result||S.matchFoldPreset){
   delete S.matchFoldPreset;
   st$2.cut='none';st$2.mode='dual';await solve({source:cases$1[S.k]});
 }
}
const oname=()=>L('试算','Prediction');
function setCases(){
 return `<select id="fold-id" aria-label="${L('测试病例','Test case')}" class="runchoice">${opt$1(Object.fromEntries(ids$2.map(i=>[i,'SUB-'+i+(cohortRuns(i)[0].transfer?(i==='024'?' ‡':' †'):'')])),active$3().id)}</select>`;
}
function scene$1(){
 const names={trial:oname(),reference:'COMSOL · P1/P1',diff:L('矢量误差','Vector error'),dual:L('并排对比','Compare')};
 const v=st$2.mode==='dual'?['trial','reference']:[st$2.mode];
 const items=st$2.real?['trial','reference','diff','dual']:['trial'];
 const parts=v.map((k,j)=>[k==='reference'?0:1,names[k]]);
 const tools=icons('foldcut','slice',L('显示或隐藏截面与射流','Show or hide the section and jet'),'aria-pressed="'+st$2.overlay+'"')+icons('resetcam','rotate-ccw',L('复位视角','Reset camera'))+icons('snap','camera',L('保存图像','Save image'))+icons('expand',S.expanded?'minimize':'maximize',L('切换全屏','Toggle full screen'));
 return `<section class="card flowblock"><div class="viewbar">${group('foldmode',items.map(k=>[k,names[k]]),st$2.mode,L('显示方式','View mode'),'small')}<div class="tools">${tools}</div></div>
 <div id="foldres" ${st$2.stale?'hidden':''}>${plotframe(parts,'',20,st$2.mode==='diff'?.6:1.2)}</div>
 <div id="foldwait" ${st$2.stale?'':'hidden'} class="pad">${L('波形已修改。请重新计算。','Waveform edited. Run inference to update the result.')}</div></section>`
}
function controlsPanel(){
 const train=st$2.m.train.map(j=>'SUB-'+j).join(' · ');
 return `<div class="stack"><section class="card pad">
 ${cardTitle('network',L('模型设置','Model settings'),flag(pretty(st$2.m.n)+L(' 点',' points'),'info'))}
 <label class="formpg">${L('预测方法','Predictor')}<select id="fold-net">${opt$1(netnames(),st$2.model)}</select></label>
 <p class="fine">${conv(st$2.model)?L('探索性改进。对流基线采用三个流量锚点。学习分支限制速度改变量，并保持外端口流量平衡。','Exploratory revision, with three Oseen flow anchors. The learned models bound velocity updates and balance total port flow.'):L('首轮架构采用单位流量 Stokes 解，速度随入口幅值线性缩放。','The original model starts with a unit-flow Stokes solution scaled linearly with flow.')}</p>
 <div class="formpg">${L('净流量校正','Zero-flux projection')}${group('fproj',Object.entries(constraints()),st$2.cut,L('校正截面','Constraint'),'small')}</div>
 <p class="fine">${st$2.cut==='hull'?L('凸包边缘位于流体内。这里故意用它校正，用于检验错误约束的影响。','This hull has free edges. Its use here is a deliberate test of an invalid constraint.'):st$2.cut==='attached'?L('仅调整内部顶点，使贴壁界面净流为零。动量与射流仍需独立核验。','This changes interior velocities to make the attached flux zero. Momentum and jet fidelity still need checking.'):L('可比较两种强制零净流的校正。所有误差都在同一贴壁界面评估。','Test two zero-flux projections. Jet and flux comparisons always use the attached section.')}</p>
 <div class="formpg"><div class="spread"><label for="fold-wave">${L('入口流量','Inlet flow')} <small>mL/s${st$2.source==='measured'?' · '+active$3().trace:st$2.section?.trace?' · '+ea(st$2.section.trace):''}</small></label>${btn('fold-sample',L('测流','Flow MRI'),'scan-line','text tiny')}</div>
 ${group('fsrc',[[0,L('通用','Generic')],[1,L('外部 MRI','Donor MRI')],['custom',L('自定义','Custom')]],st$2.stale?'custom':Math.max(-1,cases$1.indexOf(st$2.source))<0?'custom':cases$1.indexOf(st$2.source),L('波形来源','Waveform'),'small')}
 <textarea id="fold-wave" spellcheck="false" rows="4">${ea(st$2.draft)}</textarea></div>
 <p class="fine">${L('12 或 20 个等间隔值，范围 1–4.5，周期 896 ms。修改后先运行预测，再用同一波形的仿真复核。','Use 12 or 20 values from 1 to 4.5 over 896 ms without a duplicate endpoint. Run the prediction first, then compare with a simulation of the same wave.')}</p>
 <div class="spread gap-sm"><div class="row">${btn('fscale','−5%','','tiny','data-v="0.95"')}${btn('fscale','+5%','','tiny','data-v="1.05"')}</div>${btn('frun',L('运行预测','Run prediction'),'play','primary')}</div>
 <p id="fold-error" class="warn fine gap-sm" role="alert"></p>
 </section>
 ${bridgeCard(st$2)}${compareCard(st$2.stale?null:{kind:'catalog',q:st$2.q,rr:896})}
 <section class="card pad content">${cardTitle('shield-check',L('留出设计','Holdout design'))}
 <p>${L('训练病例','Training geometries')}<br><b>${train}</b></p>
 <p>${st$2.m.lock?(st$2.real?.catalog?L('本次测流来自 '+st$2.real.catalog+'，其波形及本例几何均未进入训练。预测在该波形仿真前冻结。','The active waveform from '+st$2.real.catalog+' and this geometry were withheld from training. Predictions were frozen before this waveform was simulated.'):L('原检验中的两条标准波形在本例首次仿真前锁定预测。通用波形参与过训练，sub-02 测流未参与。','The two original test predictions were frozen before simulation. Training used the generic waveform and excluded the sub-02 trace.')):L('本例全部时相、两个入口均未参与拟合。模型在训练时见过其他几何的同两条波形。','All phases and both traces from this anatomy were withheld. The same waveforms appear in the training geometries.')}</p>
 <p>${st$2.m.lock?(st$2.id==='024'?L('放宽规则后单列。联合分割未纳入 245 个瘤囊体素中的 2 个。','Separate relaxed case. The combined label missed two of 245 sac voxels.'):L('该几何通过严格筛选和六次独立端口平移检查。分叉部位未在原始标签中确认。','This geometry passed strict screening and six single-port shifts. The source label does not confirm a bifurcation site.')):st$2.id==='025'?L('此例含第三个出口，作为单独的挑战病例。','The third outlet makes this a separate challenge case.'):st$2.id==='023'?L('本例参与了方法开发，在本轮神经网络训练时整例留出。','This anatomy informed method development. Its labels were withheld in this fold.'):L('本例属于五个双出口几何之一。','This anatomy belongs to the five two-outlet geometries.')}</p>
 <p>${L('COMSOL 对照采用两个周期的 P1/P1 解。参考场存在离散误差。仅供科研，禁止用于临床。','The COMSOL comparison uses two-cycle P1/P1 fields. Numerical error remains in this reference. Research use only.')}</p>
 ${btn('fold-summary',L('九例误差表','Nine-case errors'),'table','text')}${btn('goto-predict',L('理想化模型 PG-01','Idealized PG-01'),'arrow-right','text')}</section></div>`
}


const avgKey=(arr,k)=>arr.every(x=>Number.isFinite(x[k]))?avg$1(arr.map(x=>x[k])):null;
const warning=()=>L('探索性预测，必须复核。降低残差不代表射流更准。','Exploratory prediction. A smaller residual alone does not establish a more accurate jet.');
function resultPanel(){
 const z=st$2.result,b=st$2.initial;
 const rr=avgKey(z.rows,'residual'),init=avgKey(b.rows,'residual');
 return `<div id="fold-metrics" ${st$2.stale?'hidden':''} class="stack">
 <section class="card pad">${cardTitle('chart-line',L('全周期评估','Whole-cycle evaluation'),flag(srcname(st$2.source),'info'))}
 <div class="stats">${st$2.real?stat(L('瘤内矢量误差','Sac vector RMSE'),F(z.rmse,2),'mm/s')+stat(L('平均角度误差','Mean angular error'),F(z.angle),'°'):stat(L('射流平均速度','Mean jet speed'),F(avgKey(z.rows,'speed'),3),'m/s')+stat(L('平均正流量','Mean positive flux'),F(avgKey(z.rows,'positive'),3),'mL/s')}
 ${stat(L('截面平均净流比','Mean residual'),F(rr),'%')}</div>
 <div class="callout warn">${I('circle-alert',17)} ${st$2.real?warning()+L(' 相对速度误差为 ',' Relative L2 velocity error is ')+F(z.rel)+L('%。','%.'):L('没有对应的仿真参照。下方只给出与通用入口预测的差异。','No matched simulation. Differences below use the generic prediction for comparison.')}
 ${st$2.real?.meta?L(' 已载入同一波形的仿真。',' Simulation uses this same waveform. ')+ea(st$2.matched):''}
 ${st$2.matches?L('这组 12 相流量在全部 20 个求值时刻与外部 MRI 预设相符，容差为 0.000001 mL/s。','These 12 samples match the MRI preset within 0.000001 mL/s at all 20 evaluation times.'):''}
 ${st$2.cut==='none'?'':L('校正前的贴壁净流比为 ',' Initial attached residual ')+F(init)+'%'+(st$2.real?' · RMSE '+F(b.rmse,2)+' mm/s · '+F(b.angle)+'°':'')}</div>
 <div class="grid half gap"><div><h3>${st$2.real?L('逐相角度误差','Angular error'):L('与通用波形的夹角','Angle vs generic')} <small>°</small></h3><div class="plot"><canvas id="fold-angle"></canvas></div></div>
 <div><h3>${L('贴壁界面净流比','Attached residual')} <small>%</small></h3><div class="plot"><canvas id="fold-res"></canvas></div></div></div>
 <div id="foldtable" class="scroll"></div>
 <p class="fine gap-sm">${L('箭头为流入加权三维射流的二维投影。点云配色在 1.2 m/s 饱和，误差图在 0.6 m/s 饱和。','The arrow projects the 3D inflow-weighted jet. Colour saturates at 1.2 m/s for speed and 0.6 m/s for vector error.')}</p>
 <div class="row gap-sm">${btn('fcsv',L('20 相结果','20-phase CSV'),'download','tiny')}${btn('fullcsv',L('速度与压力','Velocity and pressure'),'file-down','tiny')}${btn('fjson',L('复现参数','Run metadata'),'file-json','tiny')}</div>
 </section>
 <section class="card pad content">${cardTitle('cpu',L('如何得到这些结果','Computation details'))}
 <p>${L('每个公开几何先独立计算单位流量 Stokes 基线。神经网络共享处理各顶点，并对空间特征做均值和最大值汇聚。时间分支根据流量及其变化计算 12 个模态的系数，随后合成各点速度和压力。','A geometry-specific unit-flow Stokes prior is precomputed. The point network pools shared features by spatial mean and maximum. A temporal network maps the waveform and its changes to 12 coefficients to reconstruct velocity and pressure.')}</p>
 ${conv(st$2.model)?'<p>'+L('在 1.25、2.50 和 4.25 mL/s 处各做四次松弛对流迭代，对每单位流量场插值。区间外沿用最近的单位流量场。原始六例的误差影响了设计。新增三例在仿真前锁定预测。','Four relaxed advection iterations are run at 1.25, 2.50 and 4.25 mL/s. Unit-flow fields are interpolated inside this range and clamped outside it. Earlier errors informed the design. Predictions for the three new cases were locked before simulation.')+'</p>':''}
 <p>${L('物理约束分支在训练时使用弱形式的连续性和动量残差。网页显示 3 个随机种子的场均值。校正选项仅改变内部速度，保留原压力和端口速度。','The physics branch trains with weak continuity and momentum residuals. The browser averages three fields from distinct seeds. Projection changes interior velocities only and retains original pressure and port velocities.')}</p>
 <p>${L('本次时域计算','Temporal evaluation')} ${F(z.elapsed,1)} ms · ${L('积分与复核','Integration and checks')} ${F(z.ms,1)} ms. ${L('耗时不含离线计算、下载与渲染。','Excludes offline work, transfer and rendering.')}</p>
 ${st$2.section?.warnings?.length?'<p class="warn">'+L('截面或阈值敏感，请复核测流。','Check sensitivity to the plane or threshold.')+'</p>':''}
 ${st$2.section?'<p>'+L('截面输入','Section source')+' · '+ea(st$2.section.trace||'M1')+' · '+L('层号 ','Plane ')+ea(st$2.section.plane)+' · '+L('阈值 ','Threshold ')+F(st$2.section.cut*100,1)+'% · '+L('未配对','Unpaired')+'</p>':''}
 </section></div>`
}
function shell$e(){
 return title(setCases()+I('chevron-right',14)+L('整例留出 · 896 ms','Held-out anatomy · 896 ms'),L('点云血流预测','Point-cloud flow prediction'),
 L('切换病例与入口波形，比较逐点预测、物理约束及独立保留的仿真结果。','Vary anatomy and inflow. Compare point predictions with a withheld simulation.'),
 `<a class="btn" href="#audit?case=${active$3().id}&amp;method=${st$2.model}&amp;projection=${st$2.cut}&amp;arm=${st$2.source==='general'?0:1}&amp;frame=${S.t+1}">${I('crosshair',15)}${L('预设误差图','Preset errors')}</a>`+btn('goto-aneug',L('跨几何泛化','Across geometries'),'layers')+btn('goto-flow',L('对应仿真','Simulation'),'wind')+btn('fold-summary',L('全组对照','All cases'),'table','primary'))+
 `<div class="grid"><div class="stack">${scene$1()}${resultPanel()}</div>${controlsPanel()}</div>`
}
function deviations(){
 return st$2.real?st$2.result.rows.map(x=>x.angle):st$2.result.rows.map((x,i)=>degrees$1(x.jet,st$2.prior.rows[i].jet))
}
function draw$c(){
 if(!$('.vessel')||!st$2.result||st$2.stale||st$2.id!==active$3().id)return;
 const t=S.t,row=st$2.result.rows[t],rt=st$2.real?.rows[t];
 for(const el of $$('.vessel')){
    const ref=el.dataset.inlet==='0',diff=st$2.mode==='diff',uv=diff?st$2.delta:ref?st$2.real.uv:st$2.result.uv;
    renderScene(el,{obj:'mca',raw:D[active$3().shape],mode:'points',points:{uv,count:st$2.m.n},it:t,limit:diff?.6:1.2,labels:true,seg:st$2.overlay&&!diff?'distance':null,jet:ref?rt.jet:row.jet,overlay:st$2.overlay});
 }
 const g=st$2.source!=='general';
 tick(g?[st$2.m.inputs[0],st$2.wave]:[st$2.wave],g?[L('通用','Generic'),L('当前','Active')]:[L('通用','Generic')],896,t,g?1:0);
 const e=deviations();
 chart($('#fold-angle'),[e],t,{fill:true,digits:2});
 chart($('#fold-res'),[st$2.result.rows.map(x=>x.residual)],t,{fill:true,digits:2});
 $('#foldtable').innerHTML=`<table><thead><tr>${[L('时相 ','Phase ')+5*t+'%',L('流入','In')+' mL/s',L('净流比','Residual'),L('端口差','Ports'),L('射流','Jet')+' m/s'].map(t=>'<th>'+t+'</th>').join('')}</tr></thead><tbody>${[row,rt].filter(Boolean).map((r,i)=>`<tr><td>${i?'P1/P1':oname()}</td><td>${F(r.positive,4)}</td><td>${F(r.residual,3)}%</td><td>${F(r.imbalance,3)}%</td><td class="mono">[${r.jet.map(x=>F(x,3)).join(', ')}]</td></tr>`).join('')}</tbody></table>`;
}
function summary$3(){
 const prior=conv(st$2.model)?'oseen':'stokes',bank=prior==='oseen'?'oseen':'holdout',groups=[prior,'data_ensemble','weak_ensemble'],c={...D[bank].per_case,...D.transfer_set[prior]},k=st$2.cut;
 const name=L('矢量 RMSE，单位 mm/s','Vector RMSE in mm/s');
 modal(L('按整例留出的误差','Errors on held-out anatomies'),`<div class="content">
 <p>${L('下表比较两条预置波形的平均误差。每个病例都在训练前整例划出，模型仅在其他病例上拟合。零净流校正与当前设置一致。','Rows average the two preset waveforms. Each anatomy was held out from its training fold. Results use the current projection setting.')}</p>
 <div class="spread"><b>${name}</b>${flag(constraints()[k],'info')}</div>
 <div class="scroll"><table><thead><tr>${['ID',prior==='oseen'?'Oseen':'Stokes',L('监督模型','Supervised'),L('物理约束','Physics'),L('物理约束角误差','Physics angle'),L('物理约束相对误差','Physics relative')].map(t=>'<th>'+t+'</th>').join('')}</tr></thead>
 <tbody>${[...ids$2.filter(x=>x!=='025'&&!cohortRuns(x)[0].transfer),'025','044','049','024'].map(i=>{
   const r=groups.map(g=>c[i][g+'_'+k]);return `<tr class="${i===st$2.id?'netline':''}"><td>${btn('fold-switch','SUB-'+i+(i==='025'?' *':cohortRuns(i)[0].transfer?(i==='024'?' ‡':' †'):''),'','tiny','data-v="'+i+'"')}</td>${r.map(v=>'<td>'+F(v.sac_rmse_mm_s,2)+'</td>').join('')}<td>${F(r[2].jet_error_deg)}°</td><td>${F(r[2].sac_rel_l2_pct,1)}%</td></tr>`
 }).join('')}</tbody></table></div>
 <p>${L('先对三个种子的预测场求均值，再计算瘤内加权误差。单次训练结果收录在逐项 CSV 中。SUB-025 有三个出口，作为额外挑战。','Metrics use the mean field of the three seeds. The CSV also includes individual runs. SUB-025 has three outlets and is a separate challenge.')}</p>
 <p>${L('† 044、049 的几何和外部入口在锁定模型后才加入。‡ 024 单独采用放宽筛选。这三例的两条波形分开列在下表。','† Geometries 044 and 049 and the sub-02 waveform were added after model design. ‡ Case 024 used relaxed eligibility. Their two traces are listed separately below.')}</p>
 <h3>${L('锁定预测后生成的仿真参照','Simulations after prediction lock')}</h3>
 <div class="scroll"><table><thead><tr>${['ID',L('入口','Input'),'Stokes + '+L('物理','physics'),'Oseen + '+L('物理','physics'),L('Oseen 角误差','Oseen angle'),L('Oseen 净流比','Oseen residual')].map(t=>'<th>'+t+'</th>').join('')}</tr></thead><tbody>${['044','049','024'].map(i=>['general','measured'].map((src,l)=>{
 const [y,x]=['stokes','oseen'].map(s=>D.transfer_set[s][i]['weak_ensemble_'+k].by_trace[src]);
 return '<tr><td>'+i+(i==='024'?' ‡':' †')+'</td><td>'+(l?'sub-02':L('通用','Generic'))+'</td><td>'+F(y.sac_rmse_mm_s)+'</td><td>'+F(x.sac_rmse_mm_s)+'</td><td>'+F(x.jet_error_deg)+'°</td><td>'+F(x.mean_attached_residual_pct)+'%</td></tr>'
 }).join('')).join('')}</tbody></table></div>
 <p class="fine">SHA-256 · ${D.transfer_set.lock.slice(0,24)}…　<a href="./data/transfer_lock.json" download>${L('下载锁定记录','Prediction lock')}</a>　<a href="./data/transfer_set.csv" download>${L('下载逐项结果','Transfer CSV')}</a></p>
 <h3>${L('五个双出口病例的中位数','Median across the five two-outlet cases')}</h3>
 <div class="scroll"><table><thead><tr>${[L('方法','Method'),'RMSE (mm/s)',L('角误差','Angle')+' (°)',L('净流比','Residual')+' (%)'].map(t=>'<th>'+t+'</th>').join('')}</tr></thead><tbody>${['holdout','oseen'].map(h=>[h==='holdout'?'stokes':'oseen','data_ensemble','weak_ensemble'].map(g=>{
 const r=D[h].five_cases[g+'_'+k],key=(h==='oseen'&&g!=='oseen'?'oc_':'')+g.replace('_ensemble','');
 return '<tr class="'+(key===st$2.model?'netline':'')+'"><td>'+netnames()[key]+'</td>'+['sac_rmse_mm_s','jet_error_deg','mean_attached_residual_pct'].map(v=>'<td>'+F(r[v].median,2)+'</td>').join('')+'</tr>'
 }).join('')).join('')}</tbody></table></div>
 <p class="callout warn">${L('Oseen 架构使用了首轮误差来改进设计。五例对照属于探索性分析。','The Oseen design was informed by earlier errors. The five-case comparisons are exploratory. ')}${warning()}</p><a class="btn tiny" href="./data/${bank}.csv" download="PulseGuard-${bank}.csv">${I('download',16)}${L('下载逐项 CSV','Per-run CSV')}</a></div>`,true);
}


function stale(api){
 api.stop();st$2.stale=true;disableBridge();refreshCompare(null);st$2.draft=$('#fold-wave').value;
 $('#foldres').hidden=true;$('#fold-metrics').hidden=true;$('#foldwait').hidden=false;
 for(let el of $$('[data-act="fsrc"]'))el.setAttribute('aria-pressed',String(el.dataset.v==='custom'));
 for(let el of $$('.viewbar button'))el.disabled=true;
}
function getCustom(){
 const q=st$2.draft.trim().split(/[\s,，;；、]+/).map(s=>/^[0-9]+(?:\.[0-9]+)?$/.test(s)?+s:NaN);
 checkWave(q);return q
}
function download$1(what){
 const {m,source,id,result:z}=st$2,h=`PulseGuard-SUB-${id}-${st$2.model}-${st$2.cut}-${source}`;
 if(what==='fjson'){
   save(h+'.json',JSON.stringify({test:id,training:m.train,trace:source,profile_mL_s:st$2.q,applied_mL_s:st$2.wave,period_ms:896,section:st$2.section,solver_reference:st$2.real?'P1/P1 cycle 2 / '+st$2.matched:null,
       reference_provenance:st$2.real?.meta||null,source_anatomy:'OpenNeuro ds005096',paired:false,clinical_use:false,mesh_sha256:m.mesh_sha256,seal:m.seal,operator_sha256:m.operator.sha256,
       method:st$2.model,model_hashes:m.models[arm$1(st$2.model)]?.model_sha256,seeds:baseline(st$2.model)?[]:m.seeds,aggregation:baseline(st$2.model)?'deterministic':'average fields first',family:conv(st$2.model)?'Oseen':'Stokes',transfer_lock:m.lock||null,zero_flux:st$2.cut,
       sampled_max_abs_error:st$2.parity,elapsed_ms:z.elapsed,quadrature_ms:z.ms,
       rmse_mm_s:z.rmse,angle_deg:z.angle,rel_l2_pct:z.rel,attached:z.rows},null,2));return
 }
 if(what==='fcsv'){
   csv(h+'-metrics.csv',[['phase_pct','ms','prescribed_mL_s','integrated_inlet_mL_s','ports_pct','Qplus_mL_s','Qout_mL_s','attached_net_mL_s','hull_net_mL_s','residual_pct','u_m_s','v_m_s','w_m_s','speed_m_s','RMSE_mm_s','angle_error_deg','angle_to_generic_deg'],...z.rows.map((r,i)=>[5*i,44.8*i,st$2.wave[i],r.inlet,r.imbalance,r.positive,r.out,r.net,r.hull,r.residual,...r.jet,r.speed,r.rmse,r.angle,st$2.prior?degrees$1(r.jet,st$2.prior.rows[i].jet):null])]);return
 }
 const xyz=parseArray(D[active$3().shape].x);
 let parts=['\uFEFFphase_pct,node_index,x_mm,y_mm,z_mm,u_m_s,v_m_s,w_m_s,p_Pa\r\n'];
 for(let t=0;t<20;t++){
   let rows=[];
   for(let i=0;i<m.n;i++){
     const b=3*(m.n*t+i),n=3*i;
     rows.push([t*5,i,...xyz.subarray(n,n+3),...z.uv.subarray(b,b+3),z.p[t*m.n+i]].map((x,j)=>j<2?x:x.toPrecision(9)).join(','));
   }
   parts.push(rows.join('\r\n')+'\r\n');
 }
 save(h+'-fields.csv',new Blob(parts,{type:'text/csv;charset=utf-8'}));
}
function bind$c(api){
 for(const el of $$('.vessel'))controls$1(el,'mca',draw$c);
 $('#fold-id').onchange=e=>{changeStudy(e.target.value,api).catch(e=>toast(e.message));};
 $('#fold-net').onchange=e=>{act('fmodel',e.target.value,e.target,api).catch(e=>toast(e.message));};
 $('#fold-wave').oninput=()=>stale(api);
 bindBridge(st$2,async q=>{
    api.stop();st$2.mode='dual';await solve({source:'custom',q});
    if(S.page==='fold')await api.render();
 });
 if(st$2.stale)stale(api);
}
async function changeStudy(id,api){
 if(!ids$2.includes(id))return;
 api.stop();switchAnatomy(id);await api.render();window.scrollTo(0,0);
}
async function act(k,v,el,api){
 if(k.startsWith('pg-'))return actBridge(k,st$2);
 if(k==='fold-summary')return summary$3();
 if(k==='fold-switch'){$('#dialog').close();return changeStudy(v,api)}
 if(k==='fold-sample'){S.im.tab='mri';location.hash='image?mri';return}
 if(['fullcsv','fcsv','fjson'].includes(k)){if(!st$2.stale)download$1(k);return}
 if(st$2.stale&&['fproj','fmodel'].includes(k)){
  $('#fold-net').value=st$2.model;$('#fold-error').textContent=L('请先运行已编辑的波形，或恢复预设。','Run the edited wave first or restore a preset.');return
 }
 if(k==='foldmode'){st$2.mode=v;await api.render();return}
 if(k==='foldcut'){st$2.overlay=!st$2.overlay;await api.render();return}
 if(k==='fsrc'&&v==='custom'){$('#fold-wave').focus();$('#fold-wave').select();stale(api);return}
 if(!['frun','fscale','fmodel','fsrc','fproj'].includes(k))return;
 api.stop();const e=$('#fold-error');e.textContent='';const changes={};
 try{
    if(k==='fscale'){
      const q=(st$2.stale?getCustom():st$2.q).map(y=>y*Number(v));checkWave(q);
      $('#fold-wave').value=textQ(q);stale(api);return
    }
    if(k==='frun'&&st$2.stale){changes.q=getCustom();changes.source='custom';}
    if(k==='fsrc')changes.source=cases$1[+v];
    if(k==='fmodel')changes.model=v;
    if(k==='fproj')changes.cut=v;
    el.disabled=true;$('#fold-wave').disabled=true;await solve(changes);
    if(S.page==='fold')await api.render();
 }catch(err){
   el.disabled=false;if($('#fold-wave'))$('#fold-wave').disabled=false;e.textContent=err.message;
   if($('#fold-net'))$('#fold-net').value=st$2.model;
 }
}
const action$e=act;


function agentReading$d(){
 const title=st$2.id+' · '+netnames()[st$2.model]+' · '+srcname(st$2.source),refs=['PG27','PG28','PG29','PG30','PG35'];
 if(st$2.stale||!st$2.result)return {title,metrics:[],refs,note:L('入口已改动，需重算。旧预测不能解释这条波形。','The inlet has changed. Recompute before interpreting this waveform.')};
 const v=st$2.result,p=v.rows[S.t];
 const metrics=[[L('时相','Phase'),(S.t+1)+' / '+v.rows.length],[L('射流速率','Jet speed'),F(p.speed,4)+' m/s'],[L('当前净流比','Frame residual'),F(p.residual,2)+'%']];
 if(st$2.real)metrics.push([L('全周期 RMSE','Cycle RMSE'),F(v.rmse,2)+' mm/s'],[L('平均角度误差','Mean angle error'),F(v.angle,2)+'°']);
 const note=(st$2.real?L('用留出几何的 COMSOL 速度场评估。','The reference is COMSOL on held-out anatomy. '):L('这条波形没有配对的 COMSOL 参照，无法给出误差。','This waveform has no paired COMSOL field for error calculation. '))+warning();
 return {title,metrics,note,refs,phase:S.t,frames:v.rows.length}

}

var fold = /*#__PURE__*/Object.freeze({
  __proto__: null,
  action: action$e,
  agentReading: agentReading$d,
  bind: bind$c,
  draw: draw$c,
  setup: setup$e,
  shell: shell$e
});

// All coordinates here are in the fitted plane, in physical millimetres.
const cross$1=(a,b)=>a[0]*b[1]-a[1]*b[0],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],lerp=(a,d,t)=>[a[0]+d[0]*t,a[1]+d[1]*t];
const rings=poly=>poly.flat();
function pairs$1(r){const p=[];for(let i=1;i<r.length;i++)p.push([r[i-1],r[i]]);return p}
function inside([x,y],edges){
 let b=false;
 for(const [[u,v],[p,q]] of edges){
  if(x>=Math.min(u,p)-1e-10&&x<=Math.max(u,p)+1e-10&&y>=Math.min(v,q)-1e-10&&y<=Math.max(v,q)+1e-10&&Math.abs((x-u)*(q-v)-(y-v)*(p-u))<1e-13)return false;
  if((v>y)!==(q>y)&&x<u+(p-u)*(y-v)/(q-v))b=!b;
 }
 return b
}
function signedArea(p){let a=0;for(let j=0;j<p.length;j++)a+=cross$1(p[j],p[(j+1)%p.length]);return a/2}
function clipped(ring,bounds,orient){
 let vertices=ring.slice(0,-1);
 for(let [a,b] of bounds){
  if(vertices.length<3)return 0;
  let d=sub(b,a),clip=p=>orient*cross$1(d,sub(p,a)),p=vertices.at(-1),before=clip(p),out=[];
  for(let q of vertices){
   let after=clip(q);
   if((before<0)!==(after<0))out.push(lerp(p,sub(q,p),before/(before-after)));
   if(after>=0)out.push(q);
   p=q;before=after;
  }
  vertices=out;
 }
 return Math.abs(signedArea(vertices))
}
// Intersect each free segment with the complement of the rounded strips
// swept out by all lumen edges. Only Euclidean distances within the plane enter.
function filterMargin(p,q,edges,r){
 if(!(r>0))return [[p,q]];
 const D=sub(q,p),len=Math.hypot(...D);if(len<1e-11)return [];
 const E=[D[0]/len,D[1]/len],cover=[];
 const span=(a,b,lo,hi)=>{
  if(Math.abs(b)<1e-14)return a<lo||a>hi?[Infinity,-Infinity]:[-Infinity,Infinity];
  let u=(lo-a)/b,v=(hi-a)/b;return u<=v?[u,v]:[v,u]
 };
 function add(a,b){if(b>a&&b>0&&a<len)cover.push([Math.max(0,a),Math.min(len,b)]);}
 const dot=(u,v)=>u[0]*v[0]+u[1]*v[1];
 for(const [x,y] of edges){
  if(Math.min(x[0],y[0])>Math.max(p[0],q[0])+r||Math.max(x[0],y[0])<Math.min(p[0],q[0])-r||
     Math.min(x[1],y[1])>Math.max(p[1],q[1])+r||Math.max(x[1],y[1])<Math.min(p[1],q[1])-r)continue;
  for(const z of [x,y]){
   const delta=sub(z,p),h=cross$1(E,delta),sq=r*r-h*h;
   if(sq>0){const c=dot(delta,E),d=Math.sqrt(sq);add(c-d,c+d);}
  }
  const U=sub(y,x),m=Math.hypot(...U);
  if(m<1e-12)continue;
  const A=sub(p,x),a=span(dot(U,A),dot(U,E),0,m*m),b=span(cross$1(U,A),cross$1(U,E),-r*m,r*m);
  add(Math.max(a[0],b[0]),Math.min(a[1],b[1]));
 }
 cover.sort((a,b)=>a[0]-b[0]);const free=[];let x=0;
 for(let [l,h] of cover){
  if(l>x+1e-10)free.push([lerp(p,E,x),lerp(p,E,l)]);
  x=Math.max(x,h);if(x>=len)return free
 }
 if(len>x+1e-10)free.push([lerp(p,E,x),q]);return free
}
function outline$2(z,sigma='base',scale=100,clearance=0){
 const xy=z[sigma];if(!xy)return null;
 const ctr=[0,1].map(k=>z.hull.slice(0,-1).reduce((s,p)=>s+p[k],0)/(z.hull.length-1));
 const h=z.hull.map(p=>lerp(ctr,sub(p,ctr),scale/100));
 const edges=rings(xy).flatMap(r=>pairs$1(r)),hs=pairs$1(h),segments=[];let total=0,numerator=0;
 for(const [a,b] of hs){
   let d=sub(b,a),len=Math.hypot(...d);total+=len;if(len<1e-12)continue;
   const t=[0,1];
   for(const [x,y] of edges){
     const e=sub(y,x),gap=sub(x,a),den=cross$1(d,e);
     if(Math.abs(den)<1e-14){
      if(Math.abs(cross$1(d,gap))<1e-12){const j=Math.abs(d[0])>Math.abs(d[1])?0:1;for(const p of [x,y]){let s=(p[j]-a[j])/d[j];if(s>0&&s<1)t.push(s);}}
      continue
     }
     const u=cross$1(gap,e)/den,v=cross$1(gap,d)/den;
     if(u>0&&u<1&&v>=-1e-10&&v<=1+1e-10)t.push(u);
   }
   t.sort((x,y)=>x-y);
   for(let j=1;j<t.length;j++){
    let lo=t[j-1],hi=t[j];if(hi-lo<1e-12||!inside(lerp(a,d,(lo+hi)/2),edges))continue;
    for(const [p,q] of filterMargin(lerp(a,d,lo),lerp(a,d,hi),edges,clearance)){numerator+=Math.hypot(...sub(p,q));segments.push([p,q]);}
   }
 }
 const sign=Math.sign(signedArea(h)),area=xy.reduce((s,poly)=>s+poly.reduce((a,r,k)=>a+(k?-1:1)*clipped(r,hs,sign),0),0);
 return {h,xy,ctr,segments,area,clearance_mm:clearance,free:area>1e-8?numerator/total:null,length:numerator,perim:total}
}

const a$1=S.co;a$1.foot='hull';a$1.margin='0';a$1.zoom=false;a$1.contacts=true;a$1.share=true;
let now,sim,selected$1;
const eligible=r=>r[a$1.extended?'sensitivity':'primary'],getStats=()=>D.cohort.summary[a$1.extended?'sensitivity':'primary'];
const pct=(x,p=1)=>x==null?'—':F(100*x,p)+'%';
const reasons=()=>({fragmented_contact:L('接触区不连通','Disconnected contact'),disconnected_sac:L('瘤囊不连通','Disconnected sac'),outside_lumen:L('瘤囊超出管腔','Sac beyond lumen'),ambiguous_direction:L('方向不明确','Ambiguous orientation'),ok:L('纳入','Included')});
const sigma=()=>[['raw',L('原始','Raw')],['base','0.275 mm'],['smooth','0.40 mm']];
const list=()=>D.cohort.rows.filter(eligible),picked=()=>list().find(r=>r.id===a$1.k)||list()[0];
async function setup$d(){
 await Promise.all([data('cohort'),data('rim')]);
 if(!list().some(r=>r.id===a$1.k))a$1.k=list()[0].id;
}
const ref$1=()=>a$1.sigma==='base'&&a$1.scale===100&&a$1.foot==='hull'&&a$1.margin==='0';
const hulls=()=>[['hull',L('体素中心','Centres')],['faces',L('接触面','Faces')],['corners',L('体素角点','Corners')]];
function measure(id){const z=D.cohort.curves[id],r=D.rim[id];return outline$2(a$1.foot==='hull'?z:{...z,hull:r[a$1.foot]},a$1.sigma,a$1.scale,+a$1.margin*r.d)}
const path$1=(name,label)=>`<a class="btn tiny" href="./data/${name}.csv" download>${I('file-spreadsheet',15)}${label}</a>`;
const cell=(x,y)=>`<tr><td>${x}</td><td>${y}</td></tr>`;
function shell$d(){
 const s=getStats(),r=s.free_fraction,b=list(),f=b.filter(x=>x.simple).length;
 return title('OPENNEURO / DS005096',L('瘤颈截面队列','Aneurysm section cohort'),
 L('检查投影凸包的边缘有多少落在管腔内部。选择病例或更改平滑与缩放参数，直接重算截面几何。','Explore how much of a projected hull lies inside the lumen. Recalculate the geometry by changing the case, smoothing or scale.'),
 `<a class="btn" href="#cmha">${I('scan',16)} ${L('外部 CTA 队列','External CTA cohort')} ${I('arrow-right',15)}</a>`+group('co-rule',[['primary',L('主分析','Primary')],['extended',L('敏感性分析','Sensitivity')]],a$1.extended?'extended':'primary',L('纳入标准','Inclusion rule')))+
 `<div class="grid"><div class="stack">
 <section class="card flowblock">
 <div class="viewbar"><div class="row">${icons('prev-id','chevron-left',L('上一例','Previous case'))}
 <select id="caseID" aria-label="${L('病例编号','Case ID')}">${b.map(x=>`<option value="${x.id}" ${a$1.k===x.id?'selected':''}>${x.id}</option>`).join('')}</select>${icons('next-id','chevron-right',L('下一例','Next case'))}</div>
 <div class="tools">${icons('co-contacts','circle-dot',L('切换接触点','Toggle contact points'),'aria-pressed="'+a$1.contacts+'"')}${icons('co-zoom',a$1.zoom?'zoom-in':'zoom-out',L('切换整幅视野','Toggle full field'),'aria-pressed="'+a$1.zoom+'"')}${icons('co-cam','camera',L('保存当前截面','Save section'))}</div></div>
 <div class="contour"><canvas id="coplot" aria-label="${L('截面与自由边','Section and free edges')}"></canvas></div>
 <div class="pad copad"><div class="row legend-plane">
 <span><i class="water"></i>${L('血管截面','Lumen')}</span><span><i class="boundary"></i>${L('投影凸包','Projected hull')}</span><span><i class="internal"></i>${L('腔内自由边','Free edge')}</span><span id="pointskey">● ${L('接触点','Contact points')}</span></div>
 <div id="co-stats"></div>
 <div class="spread gap-sm"><span class="fine">${L('凸包取点','Hull from')}</span>${group('co-hulls',hulls(),a$1.foot,L('凸包取点','Hull support'),'small')}</div>
 <div class="spread gap-sm"><span class="fine">${L('距轮廓至少','Clearance')} <span id="co-mm"></span></span>${group('co-margin',[['0','0'],['0.5','0.5 d'],['1','1 d']],a$1.margin,L('平面内边距','Planar clearance'),'small')}</div>
 <p class="fine">${L('接触面模式使用两类标签共用面的角点。红线只包括距平面内管腔轮廓超过所选边距的部分。d 是最长轴的体素间距。','Faces uses shared face corners. Red segments must exceed the selected in-plane clearance from the lumen contour. d is the largest voxel spacing.')}</p>
 <div class="spread gap-sm"><span class="fine">${L('重建平滑尺度','Smoothing scale')}</span>${group('co-sigma',sigma(),a$1.sigma,L('平滑尺度','Smoothing'),'small')}</div>
 <div class="row gap-sm coslide"><label class="fine" for="scale">${L('凸包缩放','Hull scale')}</label><input id="scale" type="range" min="85" max="145" step="1" value="${a$1.scale}"><b id="scale-val"></b>${icons('co-reset','rotate-ccw',L('重置参数','Reset parameters'))}</div>
 <p class="fine gap-sm">${L('自由边比例是位于流体内部的凸包边长除以原凸包周长。未标红的部分可能在管腔外。缩放中心为凸包各顶点的算术平均。','The numerator is the hull perimeter inside fluid. The denominator is the full hull perimeter. Unmarked segments can lie outside the lumen. Scaling centres on the vertex mean.')}</p>
 <div class="row gap-sm">${btn('co-run',L('应用到纳入队列','Apply to cohort'),'calculator','primary')}${btn('co-json',L('导出当前截面','Export this section'),'file-json','text')}</div>
 <div id="co-repeat"></div></div></section>
 <section class="card pad">${cardTitle('table-2',L('逐个病灶查看','Lesion explorer'),flag(L('基准参数','Baseline'),'info'))}
 <div class="spread"><label class="row searchcase">${I('search',17)}<input placeholder="sub-001" aria-label="${L('按编号查找','Find ID')}" value="${ea(a$1.query)}" id="q-id" maxlength="30"></label>
 <select id="co-sort" aria-label="${L('排序','Sort')}">${[['desc',L('自由边比例从高到低','Free edge, high first')],['asc',L('自由边比例从低到高','Free edge, low first')],['case',L('按编号','Case ID')],['excluded',L('仅查看排除病例','Excluded only')]].map(([v,t])=>`<option value="${v}" ${a$1.sort===v?'selected':''}>${t}</option>`).join('')}</select></div>
 <div id="co-table" class="scroll gap-sm"></div>
 </section></div>
 <div class="stack"><section class="card pad">${cardTitle('chart-no-axes-combined',L('队列汇总','Cohort summary'),flag(L('固定基准','Fixed baseline'),'info'))}
 <div class="stats">${stat(L('参与者','Participants'),s.evaluable_subjects,' / '+s.eligible_subjects)}${stat(L('病灶','Lesions'),s.status.ok,' / '+s.eligible)}</div>
 <div class="coef"><div>${L('参与者自由边比例中位数','Median participant free-edge fraction')}</div><strong>${pct(r.median,2)}</strong><span>95% CI　${pct(r.ci[0],2)} – ${pct(r.ci[1],2)}</span></div>
 <div class="co-dist"><canvas id="co-dist" aria-label="${L('每名参与者的平均自由边比例','Participant averages')}"></canvas></div>
 <p class="fine">${L('每个点代表一名参与者，先平均同一人的多个病灶，再取全组中位数。区间由 10,000 次参与者重采样得到。','Each point represents one participant. Average lesions within each person, then take the group median. Intervals use 10,000 participant bootstrap samples.')}</p>
 ${checkRow('info',L('出现自由边的病灶','Lesions with free edges'),s.free_edge_lesions+' / '+s.status.ok)}
 ${checkRow('info',L('平面截到多个管腔','Multiple plane contours'),s.multi_lumen+' / '+s.status.ok)}
 ${checkRow('info',L('三维界面为单圆盘拓扑','Single-disk topology'),f+' / '+b.length)}
 <div class="callout">${L('这是指定算法和筛选条件下的几何现象。不能外推为患者风险或所有瘤颈定义的失效率。','Results describe this algorithm and selection. They cannot establish individual risk or the failure rate of all neck definitions.')}</div></section>
 <section class="card pad" id="casenote"></section>
 <section class="card pad">${cardTitle('list-filter',L('筛选记录','Selection log'))}<p class="fine">${L('61 次检查、60 人、77 个标注，排除 1 个开发病灶和同一人第二次检查的 2 个病灶后剩余 74 个。','The 61 visits of 60 people contained 77 labels. Leaving out the development lesion and two labels at a repeat visit left 74 candidates.')}</p>
 <p class="fine gap-sm">${a$1.extended?L('将瘤囊与管腔相交，保留唯一最大连通分量且保留率至少 95%，再检查接触区域。','Intersect sac with lumen. Retain a unique largest connected component if at least 95% of the original sac remains, then check contact.'):L('不编辑标签，要求瘤囊完全在管腔内、瘤囊连通且接触区连通。','Unedited labels require a contained, connected sac and a connected contact region.')}</p>
 <table class="gap-sm"><tbody>${Object.entries(s.status).filter(([k])=>k!=='ok').map(([k,v])=>cell(reasons()[k]||k,v)).join('')}</tbody></table>
 <div class="row gap">${path$1('cohort'+(a$1.extended?'_extended':''),L('病灶','Lesions'))}${path$1('participant'+(a$1.extended?'_extended':''),L('参与者','Participants'))}${path$1('lattice',L('三维界面','3D interface'))}</div>
 <div class="row gap-sm">${link$4('https://openneuro.org/datasets/ds005096','OpenNeuro')}${link$4('https://doi.org/10.1038/s41597-024-03397-8','Scientific Data')}</div>
 </section></div></div>`
}
function table$5(){
 const rows=D.cohort.rows.filter(r=>r.id.includes(a$1.query.toLowerCase().trim())&&(a$1.sort!=='excluded'||!eligible(r)));
 if(['desc','asc'].includes(a$1.sort))rows.sort((x,y)=>eligible(x)===eligible(y)?eligible(x)?(a$1.sort==='desc'?y.free-x.free:x.free-y.free):0:eligible(x)?-1:1);
 $('#co-table').innerHTML=rows.length?`<table><thead><tr><th>${L('编号','ID')}</th><th>${L('自由边','Free edge')}</th><th>${L('长度','Length')} · mm</th><th>${L('面积','Area')} · mm²</th></tr></thead><tbody>${rows.map(r=>`<tr class="${a$1.k===r.id?'tr-sel':''}"><td>${eligible(r)?`<button data-act="co-case" data-v="${r.id}">${r.id}</button>`:r.id}</td>${eligible(r)?`<td><div class="barcell"><span><i style="width:${100*r.free}%"></i></span>${pct(r.free)}</div></td><td>${F(r.length)}</td><td>${F(r.area)}</td>`:`<td colspan="3">${reasons()[a$1.extended?r.status2:r.status]}</td>`}</tr>`).join('')}</tbody></table>`:`<p class="fine gap">${L('未找到对应病例。','No cases found.')}</p>`;
}
const color=k=>getComputedStyle(document.documentElement).getPropertyValue('--'+k).trim();
function subjectmeans(rows){const g={};for(let r of rows)if(r.free!=null)(g[r.sub]??=[]).push(r.free);return Object.entries(g).map(([id,v])=>({id,value:avg$1(v)})).sort((a,b)=>a.value-b.value)}
function distribution$1(){
 let result=canvas($('#co-dist'));if(!result)return;
 const {g,w,h}=result,pts=subjectmeans(list()),W=w-34;
 let x=v=>15+W*(v-.4)/.6;
 g.strokeStyle=color('hair');g.fillStyle=color('muted');g.lineWidth=1;g.font='11px Segoe UI';g.textAlign='center';
 for(let f of [.4,.6,.8,1]){
  g.beginPath();g.moveTo(x(f),6);g.lineTo(x(f),h-24);g.stroke();g.fillText(pct(f,0),x(f),h-8);
 }
 g.strokeStyle=color('teal');let m=getStats().free_fraction.median;g.setLineDash([3,3]);g.beginPath();g.moveTo(x(m),5);g.lineTo(x(m),h-22);g.stroke();g.setLineDash([]);
 pts.forEach((p,i)=>{
  const on=selected$1.sub===p.id;g.beginPath();g.arc(x(p.value),h-25-(h-34)*i/(pts.length-1),on?5:2.9,0,2*Math.PI);g.fillStyle=color(on?'warm':'graphA');g.fill();
 });
}


function renderSection(){
 const el=$('#coplot'),c=canvas(el);if(!c)return;
 const {g,w,h}=c;
 if(!now){g.fillStyle=color('muted');g.textAlign='center';g.fillText(L('该参数下截面不可用','Section unavailable'),w/2,h/2);return}
 const {h:hull,xy,segments}=now,full=a$1.zoom?[...xy.flat(2),...hull]:hull;
 let X=full.map(p=>p[0]),Y=full.map(p=>p[1]),mx=(Math.max(...X)+Math.min(...X))/2,my=(Math.max(...Y)+Math.min(...Y))/2;
 const factor=a$1.zoom?.79:.6,z=factor*Math.min(w/(Math.max(...X)-Math.min(...X)),h/(Math.max(...Y)-Math.min(...Y)));
 const screen=([x,y])=>[w/2+(x-mx)*z,h/2-(y-my)*z],ring=pts=>{g.moveTo(...screen(pts[0]));for(let p of pts.slice(1))g.lineTo(...screen(p));};
 const step=[.1,.25,.5,1,2,5,10,20,40,80].find(d=>d*z>=33)||100;
 g.lineWidth=1;g.strokeStyle=color('grid');g.beginPath();const origin=screen([0,0]);
 for(let x=(origin[0]%(step*z)+step*z)%(step*z);x<w;x+=step*z){g.moveTo(x,0);g.lineTo(x,h);}
 for(let y=(origin[1]%(step*z)+step*z)%(step*z);y<h;y+=step*z){g.moveTo(0,y);g.lineTo(w,y);}
 g.stroke();
 g.beginPath();xy.flat().forEach(ring);g.fillStyle=color('graphB')+'20';g.fill('evenodd');g.strokeStyle=color('graphB');g.lineWidth=2;g.stroke();
 g.save();g.clip('evenodd');g.beginPath();ring(hull);g.fillStyle=color('graphA')+'22';g.fill();g.restore();
 g.beginPath();ring(hull);g.strokeStyle=color('brand');g.lineWidth=1.8;g.setLineDash([5,5]);g.stroke();g.setLineDash([]);
 if(a$1.contacts){
   g.fillStyle=color('soft')+'8c';for(let p of D.cohort.curves[a$1.k].band){g.beginPath();g.arc(...screen(p),1.55,0,2*Math.PI);g.fill();}
 }
 g.beginPath();segments.forEach(ring);g.strokeStyle=color('red');g.lineJoin=g.lineCap='round';g.lineWidth=3.6;g.stroke();
 g.font='12px Segoe UI, Microsoft YaHei';g.fillStyle=color('card');g.fillRect(10,h-53,step*z+20,43);g.fillStyle=color('ink');g.strokeStyle=color('ink');g.lineWidth=2;g.beginPath();g.moveTo(20,h-23);g.lineTo(20+step*z,h-23);g.stroke();g.fillText(step+' mm',20,h-33);
 let label=a$1.k+'   /   '+a$1.scale+'%  ·  '+hulls().find(r=>r[0]===a$1.foot)[1]+'  ·  '+a$1.margin+' d';g.fillStyle=color('card');g.fillRect(10,10,Math.min(w-15,g.measureText(label).width+21),30);g.fillStyle=color('ink');g.fillText(label,20,30,w-30);
}
function updateSection(){
 selected$1=picked();now=measure(a$1.k);
 $('#co-mm').textContent=' · '+F(D.rim[a$1.k].d*(+a$1.margin),3)+' mm';
 $('#pointskey').hidden=!a$1.contacts;
 $('#scale-val').textContent=a$1.scale+'%';
 $('#co-stats').innerHTML=now?`<div class="stats">${stat(L('自由边比例','Free edge'),pct(now.free))}${stat(L('自由边长','Free length'),F(now.length),'mm')}${stat(L('交叠面积','Overlap'),F(now.area),'mm²')}</div>`:flag(L('不可用','Unavailable'));
 $('#casenote').innerHTML=cardTitle('microscope',a$1.k,flag(ref$1()?L('基准参数','Baseline'):L('当前试算','Trial'),ref$1()?'info':'review'))+
 checkRow('info',L('瘤囊体积','Sac volume'),F(selected$1.sac,1)+' mm³')+
 checkRow('info',L('凸包周长','Hull perimeter'),F(now?.perim)+' mm')+
 checkRow('info',L('贴壁界面面积','Attached area'),F(selected$1.area3d)+' mm²')+
 checkRow(selected$1.simple?'ok':'review',L('三维界面拓扑','3D topology'),selected$1.simple?L('单圆盘','Single disk'):L('需复核','Review'),L('三维数据来自固定体素网格，独立于上面的二维参数。','The 3D result uses the fixed voxel grid, independently of the 2D controls.'))+
 (selected$1.removed?`<p class="fine">${L('敏感性分析删除的瘤囊体素','Sac voxels removed in sensitivity analysis')} · ${selected$1.removed}</p>`:'');
 if(sim&&sim.key!==[a$1.extended,a$1.sigma,a$1.scale,a$1.foot,a$1.margin].join())sim=null;
 $('#co-repeat').innerHTML=sim?`<div class="callout gap-sm">${L('当前参数下的参与者中位数','Participant median at these settings')} <b>${pct(sim.median,2)}</b><br>${sim.n} ${L('人','people')} · ${sim.rows.filter(r=>r.free!=null).length} / ${sim.rows.length} ${L('个可计算病灶','evaluable lesions')}. ${btn('co-result',L('下载试算','Download trial'),'download','text')}</div>`:'';
 renderSection();distribution$1();
}
function jump$1(id,moveto=false){
 a$1.k=id;$('#caseID').value=id;updateSection();table$5();if(moveto)$('.flowblock').scrollIntoView({block:'start'});
}
function bind$b(api){
 $('#caseID').onchange=e=>jump$1(e.target.value);$('#q-id').oninput=e=>{a$1.query=e.target.value;table$5();};$('#co-sort').onchange=e=>{a$1.sort=e.target.value;table$5();};
 $('#scale').oninput=e=>{a$1.scale=+e.target.value;updateSection();};
 table$5();
}
function draw$b(){updateSection();}
async function action$d(k,v,el,api){
 if(k==='co-rule'){a$1.extended=v==='extended';await api.render();return}
 if(k==='prev-id'||k==='next-id'){
  let rows=list(),i=rows.findIndex(r=>r.id===a$1.k);jump$1(rows[(i+rows.length+(k==='prev-id'?-1:1))%rows.length].id);return
 }
 if(k==='co-case'){jump$1(v,true);return}
 if(k==='co-zoom'){a$1.zoom=!a$1.zoom;return api.render()}
 if(k==='co-contacts'){a$1.contacts=!a$1.contacts;return api.render()}
 if(k==='co-sigma'){a$1.sigma=v;return api.render()}
 if(k==='co-hulls'){a$1.foot=v;return api.render()}
 if(k==='co-margin'){a$1.margin=String(v);return api.render()}
 if(k==='co-reset'){a$1.foot='hull';a$1.margin='0';a$1.scale=100;a$1.sigma='base';return api.render()}
 if(k==='co-cam')$('#coplot').toBlob(b=>save('section-'+a$1.k+'-'+a$1.sigma+'-'+a$1.scale+'.png',b));
 if(k==='co-run'){
  const rows=list().map(r=>{
   const q=measure(r.id);
   return {id:r.id,sub:r.sub,free:q?.free,length:q?.length,area:q?.area,perim:q?.perim}
  }),people=subjectmeans(rows),n=people.length,median=n?avg$1([people[Math.floor((n-1)/2)].value,people[Math.floor(n/2)].value]):null;
  sim={key:[a$1.extended,a$1.sigma,a$1.scale,a$1.foot,a$1.margin].join(),rows,n,median};updateSection();
 }
 if(k==='co-result'&&sim)csv('cohort-trial.csv',[['lesion','rule','smoothing','scale_pct','hull','clearance_voxels','clearance_mm','free_fraction','free_mm','perimeter_mm','overlap_mm2'],...sim.rows.map(r=>[r.id,a$1.extended?'sensitivity':'primary',a$1.sigma,a$1.scale,a$1.foot,a$1.margin,D.rim[r.id].d*a$1.margin,r.free,r.length,r.perim,r.area])]);
 if(k==='co-json'&&now)save('outline-'+a$1.k+'.json',JSON.stringify({source:'OpenNeuro ds005096',id:a$1.k,unit_length:'mm',smoothing:a$1.sigma,scale_pct:a$1.scale,hull_support:a$1.foot,clearance_voxels:+a$1.margin,analysis:a$1.extended?'sensitivity':'primary',...now}));
}


function agentReading$c(){
 const p=picked(),v=now;
 const title=(p?.id||'—')+' · '+hulls().find(r=>r[0]===a$1.foot)[1]+' · '+a$1.scale+'%';
 const metrics=[[L('筛选后病灶','Filtered lesions'),list().length],[L('瘤囊体积','Sac volume'),p?F(p.sac,1)+' mm³':'—'],[L('自由边比例','Free edge'),pct(v?.free)],[L('自由边长','Free length'),v?F(v.length,2)+' mm':'—']];
 return {title,metrics,refs:['PG26','PG38'],note:L('自由边位于流体内部时，截面可能没有封闭瘤腔。切换边界或余量会改变该比例。病灶数与受试者数须分开统计。','A free edge inside the fluid can leave the sac open. Boundary choice and margin change this fraction. Report lesion and participant counts separately.')}

}

var cohort = /*#__PURE__*/Object.freeze({
  __proto__: null,
  action: action$d,
  agentReading: agentReading$c,
  bind: bind$b,
  draw: draw$b,
  setup: setup$d,
  shell: shell$d
});

// Three frozen M-mesh spatial encoders and their independent temporal decoders.
function features(q,mean,t){
 let a=2*Math.PI*t/16;
 return [q[t]/mean,(q[(t+1)%16]-q[(t+15)%16])/mean,Math.sin(a),Math.cos(a),Math.sin(2*a),Math.cos(2*a)]
}
function decode$1(net,u){
 let y=u;
 for(let j=0;j<net.length;j++){
   let {weight:w,bias:b}=net[j],out=b.slice();
   for(let i=0;i<b.length;i++){
    let hx=b[i];for(let k=0;k<y.length;k++)hx+=y[k]*w[i][k];
    out[i]=j===net.length-1?hx:hx/(1+Math.exp(-hx));
   }
   y=out;
 }
 return y
}
function transfer$1(d,bases,mix){
 if(!Number.isFinite(mix)||mix<0||mix>1)throw Error('0 ≤ λ ≤ 1');
 let n=d.node_count,N=3*n;
 if(d.nets.length!==3||bases.length!==3||bases.some(x=>x.length!==N*24))throw Error('Model dimensions');
 const q=d.generic.map((v,i)=>(1-mix)*v+mix*d.target[i]);
 const t0=performance.now(),uv=new Float32Array(16*N);
 for(let t=0;t<16;t++){
  const f=features(q,d.mean,t);
  for(let i=0;i<3;i++){
    let w=decode$1(d.nets[i].layers,f),B=bases[i];
    for(let j=0;j<N;j++){
     let x=0;for(let k=0;k<24;k++)x+=w[k]*B[j*24+k];
     uv[t*N+j]+=x/3;
    }
  }
 }
 const ms=performance.now()-t0;
 let delta=null;
 if(mix===1){
  delta=0;
  d.check.forEach((pts,j)=>pts.forEach((p,i)=>p.forEach((x,k)=>delta=Math.max(delta,Math.abs(x-uv[j*N+3*d.probe[i]+k])))));
  if(!(delta<1e-5))throw Error('Model parity · '+delta)
 }
 if(!uv.every(Number.isFinite))throw Error('Invalid velocity');
 return {uv,q,ms,delta,mix,count:n}
}

const ui=S.meter??={k:'80',mask:'50',background:'yes',position:'corrected',trace:'volume'};
const dataNow=()=>D.meter.acquisitions[ui.k];
const meterTrace=(item,mt,background)=>item.series[background==='yes'?mt:mt==='50'?'raw':'raw'+mt];
const traceMetrics=(q,base,nominal)=>{
 const v=avg$1(q),delta=100*(v/nominal-1),peak=q.indexOf(Math.max(...q));
 const normalized=q.map(x=>x/v),target=base.map(x=>x/avg$1(base));
 let best=Infinity,shift=0;
 for(let h=-10;h<10;h++){
  let d=Math.sqrt(avg$1(target.map((x,i)=>(x-normalized[(i+h+20)%20])**2)));
  if(d<best){shift=h;best=d;}
 }
 return {v,peak,delta,best,shift,transformed:normalized.map((x,i)=>normalized[(i+shift+20)%20])}
};
const series$1=()=>meterTrace(dataNow(),ui.mask,ui.background);
const source$2=k=>k==='17'?'E1 · 80':k==='80'?'E2 · 80':'E2 · 120';
const scale=()=>traceMetrics(series$1(),D.meter.acquisitions['17'].series['50'],D.meter.nominal);
const fmt$1=(n,k=3)=>F(n,k);
async function setup$c(){
 await Promise.all([data('meter','metrology/summary.json'),data('meterX','metrology/projection.json')]);
 const args=new URLSearchParams(location.hash.split('?')[1]||'');
 if(args.has('scan')){
  if(['17','80','120'].includes(args.get('scan')))ui.k=args.get('scan');
  if(['40','50','60'].includes(args.get('mask')))ui.mask=args.get('mask');
  if(['yes','no'].includes(args.get('bg')))ui.background=args.get('bg');
  ui.trace='volume';history.replaceState(null,'','#bench?meter');
 }
 S.t=num$2(S.t,0,19);
}
function down$1(k,t){
 return `<a href="./data/metrology/${k}" download class="btn text">${I('download',15)}${t}</a>`
}
function alternate(){
 const q=series$1(),d=dataNow();
 const other=ui.k==='17'?d.series.raw:d.series.outlets;
 return ui.trace==='shape'?[D.meter.acquisitions['17'].series['50'].map(x=>x/D.meter.acquisitions['17'].means['50']),scale().transformed]:[q,other]
}
function bar(){
 const m=scale(),d=dataNow();ui.background==='no';
 let other=ui.k==='17'?L('该扫描只核对了入口。','Only the inlet was assessed in this scan.'):L('四个出口沿用固定的分割和背景校正。','All four outlets use the original segmentation and background correction.');
 return `<section class="card pad meterdata">
 ${cardTitle('activity',L('入口流量','Inlet flux'),flag('VENC '+d.venc+' cm/s','info'))}
 <div class="pairnow"><div><span>${L('周期均值','Cycle mean')}</span><strong>${F(m.v,3)}</strong><small>mL/s</small></div>
 <div><span>${L('相对公开设定值','Relative to nominal')}</span><strong>${F(m.delta,2)}%</strong><small>4.5 mL/s</small></div></div>
 <div class="spread meterset"><span>${L('分割阈值','Mask threshold')}</span>${group('mc-mask',['40','50','60'].map(k=>[k,k+'%']),ui.mask,L('分割阈值','Mask threshold'),'small')}</div>
 <div class="spread meterset"><span>${L('静态凝胶背景','Gel background')}</span>${group('mc-background',[['yes',L('校正','Subtract')],['no',L('保留','Keep')]],ui.background,L('背景校正','Background correction'),'small')}</div>
 <div class="meterread">${checkRow('info',L('入口样本','Inlet samples'),L('9 截面 × 20 时相','9 planes × 20 phases'),L('同一管段的截面具有空间相关性。','Adjacent sections within a tube are correlated.'))}
 ${checkRow('info',L('峰值延迟','Peak delay'),m.peak*40+' ms',L('由原始触发时刻计时。','Measured from the recorded trigger.'))}
 ${ui.k==='17'?checkRow('info',L('未校正的均值','Uncorrected mean'),F(avg$1(meterTrace(d,ui.mask,'no')),3)+' mL/s',other):checkRow('info',L('周期平均通量差','Cycle-average mismatch'),F(100*Math.abs(m.v-d.means.outlets)/m.v,2)+'%',other)}
 </div>
 <div class="meterbase">${btn('mc-reset',L('恢复默认','Restore defaults'),'rotate-ccw','text')}${btn('mc-csv',L('导出当前设置','Export current run'),'download','primary')}</div></section>`
}
function shell$c(){
 const z=dataNow(),s=scale(),views=[['volume',L('流量','Flow')],['shape',L('对齐形状','Aligned shape')]];
 const prior=ui.k!=='17';
 return `<div class="meter">
 <div class="spread"><div class="pairhint">${L('独立测流核对 · 未置入器械的颈内动脉实体体模','Separate measurement check · untreated ICA phantom')}</div>
 ${group('mc-k',['17','80','120'].map(k=>[k,source$2(k)]),ui.k,L('扫描','Scan'))}</div>
 <div class="grid flow-grid gap"><section class="card flowblock"><div class="viewbar"><div class="row">${flag('E'+z.setup+' / '+L('序列 ','Series ')+z.id,'info')}<span class="pairhint">${L('幅值最大强度投影','Magnitude projection')}</span></div>
 ${group('mc-trace',views,ui.trace,L('波形视图','Trace view'),'small')}</div>
 <div class="meterimg"><canvas id="meterpic" role="img" aria-label="${L('测流面在体模中的位置','Meter locations in the phantom')}"></canvas><div class="timelabel"></div></div>
 <div class="metercaption"><span><i></i>${L('入口截面组','Inlet planes')}</span>
 ${prior?`<span><i></i>${L('误选的出口支路','Initially selected outlet')} · ${F(z.means.first_plane,2)} mL/s</span>`:''}</div>
 ${player(20).replace(L('入口流量','Inlet flow'),ui.trace==='shape'?L('归一化流量','Relative flow'):L('实测流量','Measured flux')).replace('<small>mL/s</small>',ui.trace==='shape'?'<small>Q / Q̄</small>':'<small>mL/s</small>')}
 </section>${bar()}</div>
 <div class="pairwarn">${I('info',16)}<span>${ui.trace==='shape'?L('按各自均值归一化，整数帧循环移动，使曲线与 E1 的默认曲线均方根差最小。移动量为 ','Curves are normalized by their own means and shifted cyclically to minimize RMS distance to the default E1 trace. The argument offset is ')+(s.shift*40)+' ms · RMS '+F(s.best,4)+L('。此操作只比较形状，不改变实际测流。',' · shape comparison only.'):L('E1 和 E2 是同一体模设计的不同实验。底图是周期平均幅值的投影，波形显示动态流量。4.5 mL/s 是论文中的设定值，缺少逐次同步的传感器曲线。','E1 and E2 use one phantom design. The image projects time-averaged magnitude, while the trace shows dynamic flux. The article reports a nominal 4.5 mL/s. Synchronized run-specific sensor traces are unavailable.')}</span></div>
 ${prior?branch():''}
 <section class="card pad gap content">
 ${cardTitle('file-text',L('入口定位复核','Verifying the inlet'))}
 <p>${L('实验 2 最初把沿图像 x 轴延伸的中央管段当作入口。检查其余管口后，三个沿 x 轴的管段均呈同号流量。另一正交投影显示出穿过图像底面的粗管。改按 z 轴积分这根管后，入口与四个其余管口的周期均值接近。初选管段与 X2 是同一支路的不同位置，不能重复计入。','In experiment 2 we initially selected the central limb along image x. All three x limbs had the same sign. The orthogonal projection revealed a large tube through the bottom of the stack. Integrating there along z brought mean inflow close to the total of the other four ports. The original location and X2 lie on the same limb and are counted only once.')}</p>
 <p>${L('管口重判属于事后检查，保留初选值。入口用局部暗壁至管腔信号范围的 40%、50% 或 60% 分割。背景校正取距截面中心 7.5–9.0 mm 的静态凝胶速度中位数。','The reassignment was post hoc. Original estimates remain available. Masks use 40%, 50% or 60% of local contrast. Correction subtracts the median stationary gel signal 7.5–9.0 mm from the center.')}</p>
 <div class="row">${link$4('https://doi.org/10.5281/zenodo.17183575','Pravdivtseva · Zenodo · CC BY 4.0')}${link$4('https://doi.org/10.1038/s43856-026-01413-z','Communications Medicine')}${link$4('./data/fig/'+L('zh','en')+'/S5Fig.pdf',L('图 S5','S5 Fig'))}</div>
 <div class="row gap-sm">${down$1('inlet.csv',L('初始读数','First pass'))}${down$1('tube_audit.csv',L('分支','Branches'))}${down$1('port_audit.csv',L('正交复核','Orthogonal check'))}${down$1('summary.json',L('全部波形','All traces'))}${down$1('geometry_audit.txt',L('重判记录','Correction record'))}</div>
 </section></div>`
}
function branch(){
 dataNow();
 return `<section class="card pad gap">${cardTitle('git-branch',L('各管口的有符号流量','Signed port flux'),flag(L('事后定位','Post hoc localization'),'review'))}
 <div class="scroll"><table class="pairtable"><thead><tr>${[L('位置','Port'),L('入口','Inlet'),'X1','X2','X3','Z',L('出口合计','Outlet sum'),L('净流量','Net')].map(x=>'<th>'+x+'</th>').join('')}</tr></thead>
 <tbody id="mports"></tbody></table></div><p class="pairhint gap-sm">${L('单位为 mL/s。入口按所选设定复算。X1 流量很小，方向不稳。','Values in mL/s. Inflow follows your settings. Flow at X1 is small and its direction uncertain.')}</p></section>`
}

const bitmaps={};
function projection(){
 const r=canvas($('#meterpic'));if(!r)return;
 const {g,w,h}=r,x=D.meterX[ui.k],a=ui.k;
 if(!bitmaps[a]){
  const c=document.createElement('canvas');c.width=x.w;c.height=x.h;
  const t=c.getContext('2d'),image=t.createImageData(x.w,x.h);
  const px=parseArray(x.b,Uint8Array);
  for(let j=0;j<px.length;j++){
   const f=4*j,v=px[j]/255;
   image.data[f]=10+235*v;image.data[f+1]=23+227*v;image.data[f+2]=36+219*v;image.data[f+3]=255;
  }
  t.putImageData(image,0,0);bitmaps[a]=c;
 }
 const ratio=Math.min((w-16)/(x.w*x.px),(h-16)/(x.h*x.dy)),sw=x.w*x.px*ratio,sh=x.h*x.dy*ratio,X=(w-sw)/2,Y=(h-sh)/2;
 g.fillStyle='#0a1724';g.fillRect(0,0,w,h);g.drawImage(bitmaps[a],X,Y,sw,sh);
 g.lineWidth=1.7;
 for(let [list,col,horizontal] of [[x.origin,'#78c2ff',true],[x.prior,'#f7abc1',false]]){
  g.strokeStyle=col;
  for(let [a,b] of list){
   const u=X+sw*(a+.5)/x.w,v=Y+sh*(b+.5)/x.h,len=3.75*ratio;
   const dx=horizontal?len:0,dy=horizontal?0:len;
   g.beginPath();g.moveTo(u-dx,v-dy);g.lineTo(u+dx,v+dy);g.stroke();
  }
 }
 g.fillStyle='#fff';g.font='12px Arial,sans-serif';g.textAlign='center';g.fillText('10 mm',w-20-5*ratio,h-29);g.fillRect(w-20-10*ratio,h-21,10*ratio,2);
}
function dataTab(){
 const z=dataNow(),q=series$1();if(ui.k==='17')return q.map((a,i)=>[a,z.series.raw[i]]);
 return q.map((a,i)=>[a,...['x1','x2','x3','zsmall','outlets'].map(c=>z.series[c][i]),a-z.series.outlets[i]])
}
function draw$a(){
 if(!$('#meterpic'))return;
 projection();
 const arr=alternate(),raw=ui.trace==='shape';
 tick(arr,raw?[L('参考 E1','E1 reference'),source$2(ui.k)]:[L('入口','Inlet'),ui.k==='17'?L('原始 50%','Raw 50%'):L('四个出口','Four outlets')],800,S.t);
 if(raw)$$('.meterimg .timelabel').forEach(el=>el.textContent=L('波形对齐','Shape alignment')+' · '+(40*S.t)+' ms');
 const a=dataTab(),p=$('#mports');if(!p)return;
 const mean=a[0].map((_,j)=>avg$1(a.map(r=>r[j])));
 p.innerHTML=[[S.t*40+' ms',...a[S.t].map(x=>fmt$1(x))],[L('全周期均值','Cycle mean'),...mean.map(x=>fmt$1(x))]].map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('');
}
async function action$c(k,v,api){
 if(k==='mc-csv'){
  const z=dataNow(),a=dataTab(),m=scale();
  const names=ui.k==='17'?['inlet','uncorrected_50']:['inlet','x1','x2','x3','zsmall','all_outlets','inlet_minus_outlets'];
  csv('PulseGuard-E'+z.setup+'-'+z.venc+'-mask'+ui.mask+'-BG'+ui.background+'.csv',[
   ['series','venc_cm_s','mask_pct','corrected','frame','delay_ms',...names.map(s=>s+'_ml_s'),'phase_shift_frames','normalized_shifted'],
   ...a.map((r,i)=>[z.id,z.venc,Number(ui.mask),ui.background,i,i*40,...r,m.shift,m.transformed[i]])]);return
 }
 if(k==='mc-reset')Object.assign(ui,{mask:'50',background:'yes',trace:'volume'});
 else if(k.startsWith('mc-'))ui[k.slice(3)]=v;
 else return;
 rec('measure',{scan:ui.k,mask:ui.mask,corrected:ui.background});
 await api.render();
}

const frames$6=()=>X$1.tab==='meter'?20:16;
const X$1=S.bench??={mesh:'F',key:'measured',x:'32.1',type:1,view:'flow',tab:'reference',roi:'full',mix:1,index:-1};
const trial=()=>X$1.tab==='inference', mesh$1=()=>trial()?'M':X$1.mesh;
const full=()=>mesh$1()+'_'+X$1.key, val$1=()=>D.bench.results, plane=()=>val$1().planes[X$1.x];
const lab=k=>({general:L('通用波形','Generic'),measured:L('MRI 波形','MRI waveform'),ensemble:L('点云集成','Ensemble'),scaled:L('比例缩放','Flow scaling'),fourier:L('谐波传递','Harmonic transfer'),measured_mri:L('台架 MRI','Bench MRI')})[k];
const asmm=v=>v.map(x=>1e3*x);
const common=()=>D.bench.coverage[X$1.roi==='full'?'distal':'eroded'];
const ROI=k=>k==='full'?L('共同区域','Shared domain'):L('内缩一层','Eroded mask');
const sceneMode=()=>trial()?'points':X$1.view;
const field$2=()=> 'bench_'+full();
const fmt3=x=>F(x*1000,3);
const nfmt=n=>n.toLocaleString('en-US');
const mm=v=>F(v,2)+' mm/s';
const rawLink=(s,k)=>`<a class="btn" href="./data/bench_${k}.csv" download="PulseGuard-bench-${k}.csv">${I('download',15)}${s}</a>`;
const sc=(n,d=3)=>Number(n)>0?'+'+F(n,d):F(n,d);
const tabNames=()=>[[ 'reference',L('与 MRI 比较','Compare to MRI'),'scan-line'],['inference',L('波形实验','Waveform lab'),'network'],['meter',L('测流核对','Meter audit'),'ruler']];
let bases,forecast;
async function loadnet(){
 const d=await data('bench_net');
 if(!bases)bases=await Promise.all(d.nets.map(async r=>{
  let a=await data(r.file,r.file);
  if((await digest$1(a))!==r.sha256)throw Error('SHA-256 · '+r.file);
  return new Float32Array(a)
 }));
 if(forecast?.mix!==X$1.mix)predict$1();
}
function predict$1(){
 forecast=transfer$1(D.bench_net,bases,X$1.mix);
 rec('transfer',{mix:X$1.mix,n:forecast.count,ms:forecast.ms,parity:forecast.delta});
}
async function setup$b(){
 const target=location.hash.split('?')[1]?.split('&')[0];
 if(target==='meter'||target==='inference'||target==='reference')X$1.tab=target;
 else if(X$1.tab==='meter')X$1.tab='reference';
 S.t=num$2(S.t,0,frames$6()-1);
 if(X$1.tab==='meter'){S.expanded=false;$('#main').classList.remove('expanded');await setup$c();return}
 const req=[data('bench'),data('shape_'+mesh$1()),data('consistency')];
 if(trial())req.push(loadnet());
 else {
  req.push(data('map_'+X$1.x));
  if(sceneMode()==='flow')req.push(data(field$2()));
  if(sceneMode()==='points')req.push(data(field$2()+'_uv',field$2()+'.bin'));
 }
 await Promise.all(req);
}
function inletBar(){
 return group('bmesh',[['F',L('精细 F','Finer F')],['M',L('中等 M','Medium M')]],mesh$1(),L('网格','Mesh'),'small')+group('bcase',(mesh$1()==='M'?['general','measured','ensemble']:['general','measured']).map(k=>[k,lab(k)]),X$1.key,L('速度场','Velocity field'),'small')
}
const angle$1=key=>plane()[key].vs_mri.mean_angle_deg;
const amp=x=>x===1?lab('measured'):x===0?lab('general'):L('混合','Mix')+' '+F(100*x,0)+'%';
function summary$2(){
 const r=val$1(),k=mesh$1(),q=r.summary[full()][X$1.roi],a=k+'_general',b=k+'_measured',f=r.paired[k][X$1.roi];
 const A=angle$1(a),B=angle$1(b);
 return `<aside class="card pad benchside">
 ${cardTitle('scan-line',L('与台架实测的差异','Error against bench MRI'),flag(L('单一模型','One phantom'),'info'))}
 <div class="row gap-sm">${group('broi',['full','erosion'].map(t=>[t,ROI(t)]),X$1.roi,L('体积范围','Volume support'),'small')}</div>
 <div class="stats">${stat(L('矢量 RMSE','Vector RMSE'),fmt3(q.rmse_m_s),'mm/s')}${stat(L('相对误差','Relative error'),F(q.relative_pct),'%')}</div>
 <p class="fine">${L('分母为 MRI 速度矢量的均方根','MRI root mean square speed')} · ${fmt3(q.ref_rms_m_s)} mm/s<br>${nfmt(common().common)} ${L('个采样点','locations')} × 16 ${L('个时相','phases')}</p>
 <div class="bcompare"><h3>${L('两种入口的仿真对照','CFD inlet comparison')}</h3>
 <div class="scroll"><table><thead><tr><th>${L('入口','Input')}</th><th>RMSE <small>mm/s</small></th><th>${L('角误差','Angle error')}</th></tr></thead>
 <tbody>${[a,b].map((m,i)=>`<tr><td><span class="keydot ${i?'b':''}"></span> ${lab(m.slice(2))}</td><td>${fmt3(r.summary[m][X$1.roi].rmse_m_s)}</td><td>${F(angle$1(m),3)}°</td></tr>`).join('')}</tbody></table></div>
 <p class="fine">${L('夹角取自当前截面，按 16 个时相平均。内缩只影响体积误差。','Angular error is averaged over 16 phases at the selected section. Erosion affects only the volume error.')}</p></div>
 <div class="benchfinding"><strong>${L('矢量误差变化','Change in vector RMSE')}　${sc(f.relative_pct)}%</strong><p>${L('MRI 波形在 '+f.phases_better+'/16 个时相的误差较低。截面角误差变化 '+sc(B-A)+'°。目前无法确认稳定获益。','The MRI waveform has lower error in '+f.phases_better+'/16 phases. The angular error changes by '+sc(B-A)+'°. No consistent benefit is established.')}</p></div>
 <div class="row gap-sm">${btn('bpeak',L('定位最大误差','Peak error'),'crosshair','text')}${btn('bprotocol',L('查看协议','Protocol'),'file-text','text')}</div>
 </aside>`
}
function labPanel(){
 return `<aside class="card pad benchside">${cardTitle('network',L('点云迁移实验','Point-field transfer'),flag(L('外推','Extrapolation')))}
 <p class="content">${L('使用同一中等网格的 3 个网络。训练时只提供通用波形的 COMSOL 速度场。拖动滑条可在本机重新计算全部时相。','Three networks share the medium mesh. They were trained only on generic-waveform COMSOL velocities. Move the slider to recompute all phases on this device.')}</p>
 <div class="coef"><div class="spread"><b>${L('MRI 波形占比','MRI waveform weight')}</b><strong id="mixnum">${F(100*X$1.mix,0)}%</strong></div>
 <input type="range" id="mix" aria-label="${L('MRI 波形占比','MRI waveform weight')}" min="0" max="100" value="${Math.round(X$1.mix*100)}" step="1"><div class="spread"><span>${lab('general')}</span><span>${lab('measured')}</span></div></div>
 <div id="compute" aria-live="polite"></div>
 <p class="fine">${L('λ 为 MRI 占比，Q = (1 − λ) Q通用 + λ QMRI。两者的均值相同。0% 是训练条件。100% 使用台架波形。中间值没有对应实测或独立求解。','Q = (1 − λ) Qgeneric + λ QMRI. Both have equal mean flow. The training condition is 0%. At 100% the input uses the phantom waveform. Intermediate blends have no matched observation or independent solve.')}</p>
 <div class="row gap">${btn('bcsv',L('下载当前相位','Current phase CSV'),'download','primary')}${btn('ball',L('全部时相','All phases'),'file-down') }${btn('bwaves',L('入口波形','Inlet CSV'),'activity','text')}</div></aside>`
}
function diag(){
 const r=val$1(),src=mesh$1()+'_',d=D.consistency.field_diagnostics[src+(X$1.key==='general'?'general':'measured')];
 const loc=plane(),m=mesh$1(),k=full(),A=loc[k];loc.measured_mri;const section=r.exact[m][X$1.x],native=section[X$1.key],q=D.bench.solvers[m][X$1.key];
 const cov=D.bench.coverage['x'+Math.floor(+X$1.x)];
 return `<section class="card pad gap detail">
 <div class="blocktitle"><div>${I('slice',19)}<h2>${L('截面速度与误差','Section velocity and error')}</h2></div>
 <div class="row">${group('bx',['32.1','36.3','39.9'].map(x=>[x,'x '+x+' mm']),X$1.x,L('截面位置','Section position'),'small')}${group('btype',[[1,L('速率','Speed')],[0,L('法向分量','Normal')]],X$1.type,L('空间图','Maps'),'small')}</div></div>
 <div class="bmaps">${[lab('measured_mri'),lab(X$1.key)+' · '+m,L('矢量误差大小','Vector error magnitude')].map((title,i)=>`<div><h3>${title}</h3><canvas class="map" data-map="${i}" tabindex="0" aria-label="${ea(title+' · '+L('点击或用方向键选取采样格','Click or use arrow keys to select a tile'))}"></canvas><div class="bscale ${i===2?'err':X$1.type===0?'diverging':''}"><i></i><div class="spread"><span>${i!==2&&!X$1.type?'-120':'0'}</span><span>${i!==2&&!X$1.type?'0':'60'}</span><span>120 mm/s</span></div></div></div>`).join('')}</div>
 <div id="tileInfo" class="benchread"></div>
 <p class="fine">${L('横轴 +y，纵轴 +z。点击方格或用方向键查看读数。每格 3 × 3 mm，至少含 5 个样点。前两图取格内平均速率或 +x 分量，右图始终取矢量差模长的平均值。色标在 120 mm/s 处饱和。','Axes point right (+y) and up (+z). Click or use the arrow keys to inspect a 3 × 3 mm tile with at least five samples. The first two maps show mean speed or mean +x velocity. The third always shows mean vector error magnitude. Colour saturates at 120 mm/s.')}</p>
 <div class="stats">${stat(L('截面样点','Section samples'),nfmt(cov.common),' / '+nfmt(cov.mask))}${stat(L('截面面积','Sampled area'),F(A.area_mm2),'mm²')}${stat(L('平均角误差','Mean angle error'),F(A.vs_mri.mean_angle_deg,3),'°')}${stat(L('正向流量 MAE','Forward flow MAE'),F(A.vs_mri.mae_qin_ml_s,3),'mL/s')}</div>
 <div id="breading" class="scroll"></div>
 <div class="grid half gap"><div><div class="spread"><h3>${L('各相位矢量 RMSE','Vector RMSE per phase')} <small>mm/s</small></h3>${timelineLegend(lab('general'),lab('measured'))}</div><div class="plot"><canvas id="berr"></canvas></div></div>
 <div><div class="spread"><h3>${L('与实测射流的夹角','Angle to measured jet')} <small>°</small></h3>${timelineLegend(lab('general'),lab('measured'))}</div><div class="plot"><canvas id="bangle"></canvas></div></div></div>
 <p class="fine">${L('曲线只对照两个 COMSOL 工况。实测与计算在共同位置采样，射流以正向法向速度加权。体积误差固定在 x > 32.1 mm，截面的选择只改变局部比较。','Curves compare the two COMSOL runs. Jet vectors use positive normal velocity as weights on shared sample locations. The volume error uses x > 32.1 mm for all section choices.')}</p>
 </section>
 <div class="grid half gap"><section class="card pad">${cardTitle('list-checks',L('从截面到控制体积','From section to volume'),flag(m+' · '+lab(X$1.key),'info'))}
 ${checkRow(section.geometry.section.components===1?'ok':'review',L('截面连通分量','Section components'),section.geometry.section.components,L('在原生四面体网格上计算。多个分量可能同时切到邻近管腔。','Based on the native mesh. More than one component may capture adjacent lumina.'))}
 ${checkRow('info',L('原生截面净流比均值','Mean native residual'),F(native.mean_residual_pct,3)+'%',L('带正向通量裁剪的逐片积分。','Triangle integration with positive-flux clipping.'))}
 ${checkRow('info',L('同位置采样的净流比均值','Shared-sample residual'),F(A.mean_residual_pct,3)+'%',L('固定网格给出的采样估计与原生截面积分可能不同。','A common sampling grid can differ from native integration.'))}
 ${q?checkRow(q.mass_max_pct<1?'ok':'review',L('进出口最大流量差','Peak port imbalance'),F(q.mass_max_pct,3)+'%',L('相对该时相的入口流量。','Relative to inlet flow at the same phase.'))+checkRow(q.cycle_field_pct<1?'ok':'review',L('末两周期场差异','Last two cycles'),F(q.cycle_field_pct,3)+'%',L('同相位节点速度的相对二范数。','Relative L2 norm using phase-matched nodal velocities.')):checkRow('review',L('学习模型','Learned field'),L('无守恒约束','Unconstrained'),L('训练目标未强制逐单元守恒。','Training does not impose local conservation.'))}
 </section><section class="card pad content">${cardTitle('layers',L('误差来自哪里','Sources of discrepancy'))}
 <p>${L('MRI 入口的两级网格场差为 '+fmt3(r.mesh_difference.measured.rmse_m_s)+' mm/s。当前网格换入口的场差为 '+fmt3(r.summary[src+'general'].vs_mri_driven_cfd.rmse_m_s)+' mm/s。网格及几何离散带来的差异更大。','The MRI-driven fields differ by '+fmt3(r.mesh_difference.measured.rmse_m_s)+' mm/s between meshes. Changing waveform within this mesh shifts the field by '+fmt3(r.summary[src+'general'].vs_mri_driven_cfd.rmse_m_s)+' mm/s. Differences associated with mesh and geometry sampling are larger.')}</p>
 <p>${L('完整区域上，'+lab(X$1.key==='general'?'general':'measured')+' COMSOL 场与 MRI 的均方差有 '+F(d.mean_share_pct,1)+'% 来自时间平均场的差异。该事后分解不能单独确定原因。','For the '+lab(X$1.key==='general'?'general':'measured')+' COMSOL field, '+F(d.mean_share_pct,1)+'% of the full-domain mean squared error comes from the time-mean flow. This post hoc decomposition cannot identify a cause.')}</p>
 <p>${L('单个放大颈内动脉模型。两种波形都使用 MRI 的平均流量与峰值时间。参考速度经过处理，不能代表临床真值。','One enlarged ICA phantom. Both waveforms use the MRI mean flow and peak timing. The reference is a processed measurement. Clinical performance remains unknown.')}</p>
 <div class="row">${link$4('https://doi.org/10.13020/D6WX0S','DRUM · D6WX0S')}${link$4('https://doi.org/10.1371/journal.pone.0188323','Amili et al. · 2018')}</div>
 </section></div>`
}

function models(){
 const s=val$1().summary,p=val$1().planes['32.1'],keys=['general','scaled','fourier','ensemble','measured'];
 return `<section class="card pad gap content">
 ${cardTitle('layers',L('冻结预测的独立复算','Frozen prediction comparison'),flag(L('中等网格 · 固定 100% MRI','Medium mesh · 100% MRI input'),'info'))}
 <p>${L('下表固定使用同一网格和完整共同区域。第二列以 MRI 入口的 COMSOL 速度场为参照，第三列以实测 MRI 为参照。训练结束后锁定预测，再读入瘤内参考区。','This comparison uses the full shared volume on the medium mesh. The two error columns use different references. Predictions were frozen before the distal MRI field was evaluated.')}</p>
 <div class="scroll"><table><thead><tr><th>${L('方法','Method')}</th><th>${L('与 MRI 入口 CFD 的 RMSE','RMSE to MRI-driven CFD')} (mm/s)</th><th>${L('与实测 MRI 的 RMSE','RMSE to measured MRI')} (mm/s)</th><th>${L('32.1 mm 角误差','Angle error at 32.1 mm')}</th></tr></thead><tbody>${keys.map(k=>{
 const K='M_'+k,c=s[K];
 return `<tr class="${k==='ensemble'?'netline':''}"><td>${(['general','measured'].includes(k)?'COMSOL · ':'')+lab(k)}</td><td>${k==='measured'?L('参照','Reference'):fmt3(c.vs_mri_driven_cfd.rmse_m_s)}</td><td>${fmt3(c.full.rmse_m_s)}</td><td>${F(p[K].vs_mri.mean_angle_deg,3)}°</td></tr>`
 }).join('')}</tbody></table></div>
 <p>${L('谐波传递在上述迁移试验中比集成网络更接近 MRI 入口的 COMSOL 结果。训练只覆盖一个几何和一条波形，不能推断跨患者泛化。','Harmonic transfer approximated MRI-driven COMSOL more closely than the ensemble. Training involved one geometry and one waveform. Cross-patient performance is unknown.')}</p>
 <div class="row">${btn('bprotocol',L('训练与验证细节','Protocol'),'file-text')}${btn('bseal',L('下载锁定清单','Frozen file hashes'),'shield-check')}</div></section>`
}
function shell$b(){
 if(X$1.tab==='meter')return title('ZENODO · 4D FLOW MRI',L('体模测流核对','Phantom inlet measurement'),'',group('btab',tabNames(),X$1.tab,L('试验类型','Experiment')))+shell$c();
 const m=mesh$1(),opts=trial()?[['points',L('预测点云','Predicted points'),'network']]:[['flow',L('流线','Streamlines'),'wind'],['points',L('点云','Points'),'network'],['shell',L('管壁','Wall'),'box']];
 const tg=trial()?amp(X$1.mix)+' · '+lab('ensemble'):lab(X$1.key)+' · '+m;
 const hint=sceneMode()==='shell'?`<div class="legend"><div><b>${L('蓝色 · 测量截面','Blue · Measurement plane')}</b></div></div>`:'';
 let hd=title(`<span class="kicker">DRUM</span> ${I('chevron-right',13)} 4D FLOW MRI ${I('chevron-right',13)} ${L('放大颈内动脉模型','Enlarged ICA model')}`,L('台架血流验证','Phantom flow evaluation'),'',group('btab',tabNames(),X$1.tab,L('试验类型','Experiment')));
 return hd+`<div class="pt-nav"><a class="out" href="#ptv">${L('查看另外两例实体模型的粒子跟踪测速','Particle tracking in two other physical models')}${I('arrow-up-right',14)}</a></div><div class="grid flow-grid bench-grid">
 <section class="card flowblock">${toolbar$1(sceneMode(),opts)}${plotframe([[trial()||X$1.key!=='general'?1:0,tg]],hint,16,.2)}</section>
 ${trial()?labPanel():summary$2()}</div>
 <div class="spread under"><span class="crumb"><b>${trial()?'PulseGuard · ×3':X$1.key==='ensemble'?lab(X$1.key):'COMSOL 6.2'}</b> · ${nfmt(D.bench.solvers[m].mesh.elements)} ${L('四面体','tetrahedra')} · 16 ${L('时相','phases')} · 7.92 s</span><div class="row">${trial()?btn('breset',L('使用台架波形','Reset to MRI'),'rotate-ccw','text'):inletBar()}</div></div>
 ${trial()?models():diag()}
 <div class="spread gap"><div class="row">${rawLink(L('汇总','Summary'),'summary')}${rawLink(L('各相位','Phases'),'phases')}${rawLink(L('截面','Sections'),'sections')}</div><span class="fine">${L('汇总数据来自固定方案，不随探索性设置更新。','Downloads contain the frozen study results. Interactive settings are separate.')}</span></div>`
}
const palettes=[
 [[22,77,157],[76,149,206],[243,245,249],[217,136,159],[158,37,76]],
 [[21,43,79],[32,80,136],[48,129,185],[122,192,219],[211,237,248]],
 [[247,241,245],[238,194,211],[213,130,162],[175,63,107],[95,28,68]]
];
function paintColor(v,style){
 const a=palettes[style],p=num$2(style===0?(v+120)/240:v/120,0,1)*4,k=Math.min(Math.floor(p),3);
 return 'rgb('+a[k].map((c,i)=>Math.round(c+(a[k+1][i]-c)*(p-k))).join(',')+')'
}
const grid_cache=new WeakMap();
function grid$1(){
 const map=D['map_'+X$1.x];
 if(!grid_cache.has(map)){
  const axis=[0,1].map(i=>map.yz.map(v=>v[i]));
  const lo=axis.map(v=>Math.min(...v)),hi=axis.map(v=>Math.max(...v)),size=lo.map((v,i)=>hi[i]-v+1),dc={};
  const ary=k=>dc[k]??=parseArray(map[k],Int16Array);
  const center=map.yz.map(([i,j])=>(i-(lo[0]+hi[0])/2)**2+(j-(lo[1]+hi[1])/2)**2);
  grid_cache.set(map,{map,lo,hi,size,ary,mid:center.indexOf(Math.min(...center))});
 }
 return grid_cache.get(map)
}
function maps$1(){
 const {map,lo,hi,size,ary,mid}=grid$1(),j=S.t;
 if(X$1.index<0||X$1.index>=map.n.length)X$1.index=mid;
 const read=(k,i)=>ary(k===0?'measured_mri':full())[(((k===2?2:X$1.type)*16+j)*map.n.length+i)]*.01;
 const i=X$1.index;
 const xyz=map.yz[i].map((d,h)=>map.origin_yz_mm[h]+map.offset_mm+d*map.pitch_mm);
 for(const a of $$('.map')){
  const box=canvas(a);if(!box)continue;
  const {g,w,h}=box,k=+a.dataset.map;
  const pitch=Math.min((w-24)/size[0],(h-24)/size[1]),dx=(w-size[0]*pitch)*.5,dy=(h-size[1]*pitch)*.5;
  const px=(x,y)=>[dx+(x-lo[0])*pitch,dy+(hi[1]-y)*pitch];
  a._loc=([mx,my])=>map.yz.findIndex(([a,b])=>a===lo[0]+Math.floor((mx-dx)/pitch)&&b===hi[1]-Math.floor((my-dy)/pitch));
  map.yz.forEach(([x,y],id)=>{
    const [u,v]=px(x,y);g.fillStyle=paintColor(read(k,id),k===2?2:X$1.type);g.fillRect(u,v,pitch+.24,pitch+.24);
  });
  let [u,v]=px(...map.yz[i]);g.strokeStyle='#10223e';g.lineWidth=3;g.strokeRect(u,v,pitch,pitch);g.strokeStyle='#fff';g.lineWidth=1.65;g.strokeRect(u,v,pitch,pitch);
  g.fillStyle=S.dark?'#c9d6ed':'#57647b';g.font='12px Segoe UI';g.textAlign='left';g.fillText('z ↑',9,17);g.fillText('y →',w-35,h-11);
 }
 const tip=$('#tileInfo');
 if(tip)tip.innerHTML=`<span>${L('时相','Phase')} ${F(100*j/16,2)}%</span><span>(y, z) = (${F(xyz[0],1)}, ${F(xyz[1],1)}) mm · n = ${map.n[i]}</span><span>MRI <b>${mm(read(0,i))}</b></span><span>${lab(X$1.key)} <b>${mm(read(1,i))}</b></span><span>${L('平均矢量差模长','Mean error norm')} <b>${mm(read(2,i))}</b></span>`;
}
function mapBind(a){
 a.onpointerdown=e=>{const r=a.getBoundingClientRect(),i=a._loc?.([e.clientX-r.left,e.clientY-r.top]);if(i>=0){X$1.index=i;maps$1();}};
 a.onkeydown=e=>{
  const arrows=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'],d=arrows.indexOf(e.key);if(d<0)return;
  e.preventDefault();
  const g=grid$1(),[a,b]=g.map.yz[X$1.index],dir=[-1,1,1,-1][d],ids=g.map.yz.map(([i,j],k)=>[k,d<2?(i-a)*dir:(j-b)*dir,d<2?Math.abs(j-b):Math.abs(i-a)]).filter(v=>v[1]>0).sort((x,y)=>x[2]-y[2]||x[1]-y[1]);
  if(ids.length){X$1.index=ids[0][0];maps$1();}
 };
}
function scene(){
 const trialView=trial(),k=field$2(),raw=D[k+'_uv'];
 const uv=trialView?forecast:raw?{uv:new Int16Array(raw),factor:.00002}:null;
 renderScene($('.vessel'),{obj:'bench',inlet:1,raw:D['shape_'+mesh$1()],mode:sceneMode(),trace:D[k],points:uv,it:S.t,limit:.2,
  jet:trialView?null:plane()[full()].jet_m_s[S.t],seg:trialView?null:X$1.x,labels:true});
}
function labDraw(){
 $('#mixnum').textContent=F(100*X$1.mix,0)+'%';$('#mix').value=Math.round(100*X$1.mix);
 $('.modeltag b').textContent=amp(X$1.mix)+' · '+lab('ensemble');
 const z=forecast,d=z.delta;
 $('#compute').innerHTML=`<div class="stats">${stat(L('节点','Nodes'),nfmt(z.count))}${stat(L('推理时间','Compute time'),F(z.ms,1),'ms')}</div>${d===null?checkRow('info',L('平均入口流量','Mean flow'),F(avg$1(z.q),4)+' mL/s'):checkRow('ok',L('探针对照的最大差','Max probe discrepancy'),d.toExponential(1)+' m/s',L('核对离线输出与浏览器预测。','Offline vs in-browser network output.'))}`;
}
function draw$9(){
 if(X$1.tab==='meter')return draw$a();
 if(!$('#wave')||!D.bench)return;const t=S.t,d=D.bench,r=val$1(),v=trial();
 scene();tick([d.flow.generic,v?forecast.q:d.flow.mri],[lab('general'),v?L('混合','Blend'):lab('measured')],7920,t,v||X$1.key!=='general'?1:0);
 if(v)return;
 const names=['general','measured'].map(q=>mesh$1()+'_'+q),z=plane();
 chart($('#berr'),names.map(s=>asmm(r.summary[s][X$1.roi].phase_rmse_m_s)),t,{fill:true});
 chart($('#bangle'),names.map(s=>z[s].vs_mri.angle_deg),t,{fill:true});
 const T=z[full()],mri=z.measured_mri;
 $('#breading').innerHTML=`<table><thead><tr><th>${L('时相','Phase')} ${F(t*100/16,2)}%</th><th>${L('正向流量','Forward flow')} (mL/s)</th><th>${L('净流量','Net flow')} (mL/s)</th><th>${L('射流矢量','Jet vector')} (mm/s)</th><th>${L('角误差','Angle error')}</th></tr></thead><tbody>${[mri,T].map((q,i)=>`<tr><td>${i?lab(X$1.key):lab('measured_mri')}</td><td>${F(q.qin_ml_s[t],3)}</td><td>${F(q.net_ml_s[t],3)}</td><td class="mono">[${asmm(q.jet_m_s[t]).map(x=>F(x,2)).join(', ')}]</td><td>${i?F(q.vs_mri.angle_deg[t],3)+'°':L('参照','Reference')}</td></tr>`).join('')}</tbody></table>`;
 maps$1();
}
function bind$a(api){
 if(X$1.tab==='meter')return;
 controls$1($('.vessel'),'bench',scene);
 if(trial()){
  let req;
  $('#mix').oninput=e=>{
   const next=+e.target.value/100;
   $('#mixnum').textContent=F(100*next,0)+'%';api.stop();
   cancelAnimationFrame(req);req=requestAnimationFrame(()=>{
    if(S.loading||S.page!=='bench'||!trial())return;
    X$1.mix=next;predict$1();labDraw();draw$9();
   });
  };labDraw();
 }else $$('.map').forEach(mapBind);
}

function table$4(all){
 const cols=['MRI_weight','phase_index','time_s','inlet_mL_s','node_0based','x_mm','y_mm','z_mm','vx_m_s','vy_m_s','vz_m_s'];
 const {count,uv,q,mix}=forecast,x=parseArray(D.shape_M.x);
 const parts=['\uFEFF'+cols.join(',')+'\r\n'];
 for(let t=0;t<16;t++){
  if(!all&&t!==S.t)continue;
  const s=[mix,t,F(7.92*t/16,4),F(q[t],8)].join(',')+',';
  let rows=[];
  for(let i=0;i<count;i++){
   const u=3*i,p=t*3*count+u;
   rows.push(s+[i,F(x[u],6),F(x[u+1],6),F(x[u+2],6),uv[p],uv[p+1],uv[p+2]].join(','));
  }
  parts.push(rows.join('\r\n')+'\r\n');
 }
 save('PulseGuard-DRUM-'+Math.round(100*mix)+'pct-'+(all?'all':'p'+S.t)+'.csv',new Blob(parts,{type:'text/csv;charset=utf-8'}));
}
async function action$b(k,v,el,api){
 if(k==='btab'){
   if(v==='meter')S.expanded=false;
   X$1.tab=v;history.replaceState(null,'','#bench?'+v);
   await api.render();return
 }
 if(X$1.tab==='meter')return action$c(k,v,api);
 const b=D.bench;
 if(k==='bprotocol'){
  modal(L('台架协议与数据核验','Bench protocol and data checks'),`<div class="content">
   <h3>${L('空间分离的测量','Separate measurement regions')}</h3>
   <p>${L('同一次扫描提供入口和参考。沿上游直管 y = 150–162 mm，在 z ≥ 48 mm 的 21 个位置积分 −v 分量并平均。两入口均值为 6.5091 mL/s，共用峰时与前七阶谐波表示。远端 x > 32.1 mm 以及三个截面的 16 相位速度用于评估。','The same scan supplies input and reference. We averaged the integral of −v over 21 upstream sections at y = 150–162 mm and z ≥ 48 mm. Both waveforms share mean flow (6.5091 mL/s), peak timing and seven harmonics. Evaluation uses the distal volume x > 32.1 mm and three sections across 16 phases.')}</p>
   <h3>${L('有限元解','Finite elements')}</h3>
   <p>${L('刚性壁面、抛物线入口、零表压出口。密度 1,060 kg/m³，黏度 2.12 mPa·s。COMSOL 6.2 使用线性速度与压力，计算三个周期，每周期 128 个标称时间步。图中流线来自同相位瞬时场，色标上限为 0.2 m/s。','Rigid wall, parabolic inflow and zero outlet gauge pressure. Density 1,060 kg/m³ and viscosity 2.12 mPa·s. COMSOL 6.2 used linear velocity and pressure, three cycles and 128 nominal steps per cycle. Instantaneous streamlines use a 0.2 m/s display limit.')}</p>
   <p>${L('矢量 RMSE 先对三个分量的误差平方求和，再对所有样点与时相平均并开方。相对误差用 MRI 速度均方根归一化。误差使用原始计算精度，浏览器图形使用量化副本。','Vector RMSE is the square root of the space–time mean of the sum of three squared component errors. Relative error uses the RMS MRI speed. Metrics use unquantized fields. The viewer uses compact copies.')}</p>
   <h3>${L('点云试验','Learned point fields')}</h3>
   <p>${L('3 个随机种子分别训练 6,400 步。将坐标相关的空间系数与时间网络的 24 项权重相乘，再对三个模型取平均。网页使用已计算的网格空间系数，逐波形重新执行时间网络。模型只支持此台架几何。','Three seeds ran for 6,400 updates each. Each prediction multiplies stored spatial coefficients by 24 outputs of a temporal network. The browser recomputes the temporal networks for the requested waveform and averages the three models. This experiment is specific to the phantom geometry.')}</p>
   <p>${L('在读取远端场作比较前，本机记录了 '+Object.keys(b.seal.sha256).length+' 份文件的哈希。此记录用于检查文件一致性，未进行外部预注册。','A local manifest recorded '+Object.keys(b.seal.sha256).length+' file hashes before distal evaluation. This is an integrity record without external preregistration.')}</p>
   <div class="row gap">${btn('bseal',L('文件哈希','File hashes'),'download')}${link$4('https://doi.org/10.13020/D6WX0S','DRUM · D6WX0S')}</div></div>`);return
 }
 if(k==='bseal'){save('PulseGuard-DRUM-seal.json',JSON.stringify(b.seal,null,2));return}
 if(k==='bcsv'||k==='ball'){api.stop();draw$9();table$4(k==='ball');return}
 if(k==='bwaves'){
  csv('PulseGuard-wave-'+Math.round(X$1.mix*100)+'.csv',[['phase','time_s','measured_mL_s','generic_matched_mL_s','MRI_harmonic_mL_s','MRI_weight','blended_mL_s'],...forecast.q.map((q,t)=>[t,7.92*t/16,b.flow.mri_q_ml_s[t],b.flow.generic[t],b.flow.mri[t],X$1.mix,q])]);return
 }
 if(k==='bpeak'){api.stop();api.setPhase(maxi(val$1().summary[full()][X$1.roi].phase_rmse_m_s));$('.flowblock')?.scrollIntoView({block:'center'});return}
 if(k==='btype'){X$1.type=Number(v);}
 else if(k==='bx'){X$1.x=v;X$1.index=-1;}
 else if(k==='bcase'){X$1.key=v;}
 else if(k==='bmesh'){X$1.mesh=v;if(v==='F'&&X$1.key==='ensemble')X$1.key='measured';}
 else if(k==='broi')X$1.roi=v;
 else if(k==='breset')X$1.mix=1;
 else if(k==='mode'&&!trial())X$1.view=v;
 else return;
 await api.render();
}


function agentReading$b(){
 const phase=S.t,n=frames$6(),tm=[L('时相','Phase'),(phase+1)+' / '+n];
 if(X$1.tab==='meter'){
  const u=S.meter,d=D.meter.acquisitions[u.k],v=meterTrace(d,u.mask,u.background);
  const m=traceMetrics(v,D.meter.acquisitions['17'].series['50'],D.meter.nominal);
  const title=(u.k==='17'?'E1':'E2')+' · VENC '+d.venc+' cm/s · '+u.mask+'% · '+(u.background==='yes'?L('已扣背景','Background subtracted'):L('未扣背景','Uncorrected'));
  const metrics=[tm,[L('入口流量','Inlet flux'),F(v[phase],3)+' mL/s'],[L('周期均值','Cycle mean'),F(m.v,3)+' mL/s'],[L('相对设定值','Vs nominal'),F(m.delta,2)+'%'],[L('峰值时刻','Peak time'),m.peak*40+' ms'],[L('设定值','Nominal flow'),F(D.meter.nominal,1)+' mL/s']];
  return {title,metrics,phase,frames:n,refs:['PG47','PG48'],note:L('这是同一物理体模的测流复核。改变阈值或凝胶背景校正会改变均值。九个相邻截面相互相关，不能当作九次独立扫描。','This checks flow in one physical phantom. The threshold and gel correction affect the mean. The nine adjacent planes are correlated samples within a scan.')}
 }
 if(trial()){
  const q=forecast.q;
  return {title:'DRUM · '+lab('ensemble'),phase,frames:n,metrics:[tm,[L('MRI 权重','MRI weight'),F(100*X$1.mix,0)+'%'],[L('入口流量','Inlet flux'),F(q[phase],3)+' mL/s'],[L('周期均值','Cycle mean'),F(avg$1(q),3)+' mL/s']],refs:['PG23'],note:L('三模型均由通用波形训练。改变混合权重会在本机重算，混合输入没有对应的独立体模扫描。','Three models trained on the generic waveform recompute locally. Intermediate blends lack a matching independent phantom scan.')}
 }
 const a=val$1().summary[full()][X$1.roi];
 return {title:'DRUM · '+mesh$1()+' · '+lab(X$1.key)+' · '+ROI(X$1.roi),phase,frames:n,metrics:[tm,[L('当前相 RMSE','Frame RMSE'),F(1000*a.phase_rmse_m_s[phase],3)+' mm/s'],[L('周期 RMSE','Cycle RMSE'),F(1000*a.rmse_m_s,3)+' mm/s'],[L('相对误差','Relative error'),F(a.relative_pct,2)+'%'],[L('截面位置','Section'),X$1.x+' mm'],[L('平均夹角','Mean angle'),F(angle$1(full()),3)+'°']],refs:['PG23'],note:L('速度误差按所选三维区域计算，夹角取指定二维截面。实测参照来自放大的颈内动脉实体体模。结论不能直接推广到患者。','Velocity error uses the selected 3D region. Angles refer to the selected 2D plane. The enlarged ICA phantom supplies the MRI reference. These data alone cannot establish patient accuracy.')}

}

var bench = /*#__PURE__*/Object.freeze({
  __proto__: null,
  action: action$b,
  agentReading: agentReading$b,
  bind: bind$a,
  draw: draw$9,
  frames: frames$6,
  setup: setup$b,
  shell: shell$b
});

const line=(v,axis)=>{
 const x=50+45*v/axis,side=v<0?'lt':'gt';
 return `<div class="pgdiff ${side}"><span class="pgtrack" aria-hidden="true"><b style="left:${Math.min(50,x)}%;width:${Math.abs(50-x)}%"></b><em style="left:${x}%"></em></span><span>${signed(v,2)}</span></div>`
};
function stabilityNote(id,view='center'){
 const summary=computeStability(D.paired,id,view);
 if(!summary)return '';
 const [a,b,c]=summary,r=a.mg*b.mg<0;
 const shift=r?L('速度阶次改变了 M 与 G 的排序。','The M vs G ranking reversed with velocity degree. '):L('改变速度阶次后，M 与 G 的排序保持一致。','The M vs G ranking held across degrees. ');
 const last=c?L('追加的八周期 P2 为 ','Post hoc P2 at eight beats gave ')+signed(c.mg)+' mm/s. '+followupLabel():'';
 return shift+L('四周期 M−G 矢量误差差值 ','M−G vector error at four beats ')+[a,b].map((e,k)=>'P'+(k+1)+' '+signed(e.mg)+' mm/s').join(' → ')+L('。','. ')+last
}
function qualityMessage(m){
 if(!m?.qc||!m.arms.every(a=>Number.isFinite(m.qc[a]?.cycle_difference_pct)&&Number.isFinite(m.qc[a]?.max_mass_pct)))return '';
 const bad=k=>m.arms.filter(a=>m.qc[a][k]>1).map(a=>label$6(a)+' '+F(m.qc[a][k],4)+'%').join(' · ');
 const b=bad('cycle_difference_pct'),d=bad('max_mass_pct');
 return [b?L('相邻周期差超过 1%','Beat change over 1%')+'　'+b:'',d?L('端口差超过 1%','Port mismatch over 1%')+'　'+d:''].filter(Boolean).join('　/　')
}
function degreeStudy(id,job,view){
 const rows=computeStability(D.paired,id,view);
 if(!rows)return '';
 const [a,b,c]=rows,r=a.mg*b.mg<0;
 const scale=Math.max(.01,...rows.flatMap(x=>[Math.abs(x.ms),Math.abs(x.mg)]));
 const meter=x=>line(x,scale);
 const control=(key,txt)=>`<button type="button" class="pdselect ${job===key?'on':''}" data-act="pa-job" data-v="${key}" aria-pressed="${job===key?'true':'false'}">${txt} ${I('arrow-up-right',13)}</button>`;
 const items=rows.map((e,j)=>{
   const n=(j===2?8:4)-(view==='previous'?1:0);
   return `<div class="pdrow ${e.key===job?'current':''}">
   ${control(e.key,`P${e.job.order} / P1 · ${n} ${L('拍','beats')}${j===2?' *':''}`)}
   <div class="pditem"><small>M−G</small>${meter(e.mg)}</div>
   <div class="pditem"><small>M−S</small>${meter(e.ms)}</div>
   <span class="pdcycle ${e.cycle>1?'check':''}"><small>${L('相邻周期差','Beat change')}</small>${F(e.cycle,4)}%</span></div>`
 }).join('');
 const desc=L('同一网格、入口与 MRI 参考场。负值表示实测入口的误差更低。G 为通用波形，S 只匹配平均流量。','Same grid, inflows and MRI reference. Negative favors measured inflow (M). G is generic and S rescales G to the measured mean.');
 return `<div class="pdsection">
 <div class="spread"><h3>${L('阶次与周期','Degree and duration')}</h3>
 <span class="pdtag ${r?'shift':''}">${r?L('M−G 随阶次变号','M−G changed sign'):L('M−G 未随阶次变号','M−G retained its sign')}</span></div>
 <p>${desc}</p>
 <div class="pdlabels"><span>${L('速度 / 压力 · 评分拍','Velocity / pressure · beat')}</span>
 <span>M−G　mm/s</span><span>M−S　mm/s</span><span>${L('最大相邻周期差','Max beat change')}</span></div>
 ${items}
 <p class="pdlegend">${L('以当前取样规则比较瘤腔矢量 RMSE 差值。相邻周期差取全部评价中心、三种入口中的最大值，1% 仅作工程复核提示。点击求解设置可切换上方三维视图。','Sac vector RMSE contrasts use the selected support. Beat change uses all evaluation centers and the maximum across inflows. The 1% flag is an engineering check. Choose a row label to switch the 3D view.')}</p>
 ${c?`<div class="pdfoot"><p>* ${followupLabel()}</p><a href="./data/paired/extended_effects.csv" download>${I('download',14)} ${L('追加计算对照表','Duration contrasts')}</a></div>`:''}</div>`
}

// All input vectors in m/s. Split squared vector error before pooling.
// ||u-v||² = (||u||-||v||)² + 2 ||u|| ||v|| (1-cos θ).
// The angular contribution is zero by continuity if a vector vanishes.
// A local angle only exists for two nonzero velocities.
function result(e,s,n){
 const delta=e-s;
 if(n<1||![e,s].every(Number.isFinite)||s<0||e<0||delta< -Math.max(1e-30,e,s)*2e-11)throw Error('Inconsistent velocity split');
 s=Math.min(s,e);
 const d=e-s;
 return {n,total:Math.sqrt(e/n),speed:Math.sqrt(s/n),turn:Math.sqrt(d/n),share:e?100*d/e:null}
}
function pointDifference(a,b){
 if(a?.length!==3||b?.length!==3||![...a,...b].every(Number.isFinite))throw Error('Expected two finite velocity triples');
 const u=Math.hypot(...a),v=Math.hypot(...b),gap=(v+u)?((b[0]-a[0])*(b[0]+a[0])+(b[1]-a[1])*(b[1]+a[1])+(b[2]-a[2])*(b[2]+a[2]))/(v+u):0;
 const error2=(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2;
 const dot=a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const cross=Math.hypot(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]);
 return {...result(error2,gap*gap,1),u,v,gap,angle:u&&v?Math.atan2(cross,dot)*180/Math.PI:null}
}
function fieldDifference(ref,prediction,points,frames){
 const len=points*frames*3;
 if(![points,frames].every(n=>Number.isSafeInteger(n)&&n>0)||ref.length!==len||prediction.length!==len)throw Error('Field shape');
 const phase=[];let total=0,speed=0;
 for(let k=0;k<frames;k++){
  let e=0,s=0;
  for(let j=k*points*3,end=j+points*3;j<end;j+=3){
   const x=ref[j],y=ref[j+1],z=ref[j+2],a=prediction[j],b=prediction[j+1],c=prediction[j+2];
   const den=Math.sqrt(a*a+b*b+c*c)+Math.sqrt(x*x+y*y+z*z);
   const q=den?((a-x)*(a+x)+(b-y)*(b+y)+(c-z)*(c+z))/den:0;
   e+=(x-a)**2+(y-b)**2+(z-c)**2;s+=q*q;
  }
  phase.push(result(e,s,points));total+=e;speed+=s;
 }
 return {phase,cycle:result(total,speed,points*frames)}
}
function seriesDifference(visit,count){
 let e=0,s=0;const phase=[];
 for(let j=0;j<count;j++){
  const x=pointDifference(...visit(j));
  phase.push(x);e+=x.total**2;s+=x.speed**2;
 }
 return {phase,cycle:result(e,s,count)}
}

// Independent on-device implementation of the common-support vector comparison.
// SI velocity, mm^2 pixels, zero-based phase and voxel identifiers.
const arms3=['generic','scaled','measured'],arms2=['proximal','distal'];
const views$1=['center','box','core','full_box','full_center','inset','nonzero','previous'];
const dot$2=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const mean=a=>a.length?a.reduce((p,c)=>p+c,0)/a.length:null;
const rms=a=>Math.sqrt(mean(a.map(x=>x*x)));
const median=a=>{if(!a.length)return null;const x=a.slice().sort((a,b)=>a-b),h=x.length>>1;return x.length%2?x[h]:(x[h-1]+x[h])/2};
const ratio=a=>median(a.filter(p=>p.qin_ml_s>1e-9).map(p=>100*Math.abs(p.qin_ml_s-p.qout_ml_s)/p.qin_ml_s));
const argmax=a=>a.indexOf(Math.max(...a));
const angle=(u,v)=>u&&v?Math.atan2(Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]),dot$2(u,v))*180/Math.PI:null;
const modeKey=k=>k==='previous'?'_previous':k==='box'||k==='full_box'?'_box':'';
function jet(v,section,start,n,area){
 let q=0,r=0,peak=0,X=0,Y=0,Z=0,empty=0;
 for(const i of section){
  const o=start+3*i,x=v[o],y=v[o+1],z=v[o+2],f=n[0]*x+n[1]*y+n[2]*z;
  if(x===0&&y===0&&z===0)empty++;
  if(f>0){q+=f;peak=Math.max(peak,f);X+=f*x;Y+=f*y;Z+=f*z;}else r-=f;
 }
 const a=Math.hypot(X,Y,Z),axis=(q>0&&peak>1e-9&&a>1e-9*q)?[X/a,Y/a,Z/a]:null;
 return {axis,empty,qin_ml_s:area*q,qout_ml_s:area*r}
}
function field$1(v,w,ids,offset){
 let square=0,mad=0,speed=0,bias=0,zero=0;
 for(const id of ids){
  const i=offset+3*id,x=v[i],y=v[i+1],z=v[i+2],a=w[i],b=w[i+1],c=w[i+2];
  const d=(x-a)**2+(y-b)**2+(z-c)**2,ds=Math.hypot(x,y,z)-Math.hypot(a,b,c);
  square+=d;mad+=Math.sqrt(d);speed+=ds*ds;bias+=ds;if(a===0&&b===0&&c===0)zero++;
 }
 const n=ids.length;
 return {rmse_mm_s:1000*Math.sqrt(square/n),mae_mm_s:1000*mad/n,speed_rmse_mm_s:1000*Math.sqrt(speed/n),speed_bias_mm_s:1000*bias/n,zero}
}
function regions(g,view){
 const {n,t,level,eroded,interior,ref}=g,cut=+(view==='inset'),sac=[],neck=[];
 for(let i=0;i<n;i++){
  if(view==='core'&&!eroded[i]||view.startsWith('full_')&&!interior[i])continue;
  if(view==='nonzero'){
   let ok=true;for(let f=0;f<t;f++){let j=3*(i+n*f);if(ref[j]===0&&ref[j+1]===0&&ref[j+2]===0){ok=false;break}}
   if(!ok)continue
  }
  if(level[i]===cut)neck.push(i);else if(level[i]>cut)sac.push(i);
 }
 return {sac,neck,cut}
}
function canScore(g,m,view){
 if(!views$1.includes(view)||!m.arms.every(a=>m.fields[a+modeKey(view)]))return false;
 const r=regions(g,view);return r.sac.length>0&&r.neck.length>=3
}
function compare(g,m,view='center'){
 const {n,t,normal,area,ref,inlet_peak}=g,{arms}=m;
 if(!canScore(g,m,view))throw Error('Insufficient held-out support');
 const {sac,neck,cut}=regions(g,view);
 const streams=Object.fromEntries(arms.map(k=>[k,m.fields[k+modeKey(view)]]));
 const frames=[],models={},contrasts={},nulls=new Float64Array(3*n*t);
 let zeros=0,empty=0;
 for(let f=0;f<t;f++){
  const offset=f*n*3,rr=jet(ref,neck,offset,normal,area),rf=field$1(nulls,ref,sac,offset);
  const p={frame:f,phase:f/t,reference_qin_ml_s:rr.qin_ml_s,reference_qout_ml_s:rr.qout_ml_s,reference_rms_mm_s:rf.rmse_mm_s,reference_axis:rr.axis,common_angle:!!rr.axis};
  empty+=rr.empty;zeros+=rf.zero;
  for(let k of arms){
   const u=streams[k],z=jet(u,neck,offset,normal,area);
   p[k]={...field$1(u,ref,sac,offset),...z,angle_deg:angle(z.axis,rr.axis)};
   if(!z.axis)p.common_angle=false;
  }
  frames.push(p);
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
   median_abs_net_pct:ratio(frames.map(p=>p[k]))};
 }
 for(let i=0;i<arms.length;i++)for(let j=i+1;j<arms.length;j++){
  const a=arms[j],b=arms[i],one=models[a],two=models[b],d={};
  for(let x of ['rmse_mm_s','nrmse_pct','mean_angle_deg','angle_at_neck_peak_deg','angle_at_inlet_peak_deg','inward_flux_rmse_ml_s'])d[x]=(one[x]==null||two[x]==null)?null:one[x]-two[x];
  d.phase_wins=frames.filter(p=>p[a].rmse_mm_s<p[b].rmse_mm_s).length;
  d.rms_field_distance_mm_s=rms(frames.map((p,f)=>field$1(streams[a],streams[b],sac,3*f*n).rmse_mm_s));
  contrasts[a+'_minus_'+b]=d;
 }
 const timeline=Object.fromEntries(arms.map(k=>[k,frames.map(f=>[f[k].rmse_mm_s,f.common_angle?f[k].angle_deg:null,f[k].qin_ml_s])]));
 timeline.reference=frames.map(f=>f.reference_qin_ml_s);
 return {timeline,n_sac:sac.length,n_neck:neck.length,n_frames:t,common_angles:common.length,neck_peak,inlet_peak,
  ref_rms_mm_s,reference_mean_qin_ml_s:mean(frames.map(p=>p.reference_qin_ml_s)),
  reference_median_abs_net_pct:ratio(frames.map(p=>({qin_ml_s:p.reference_qin_ml_s,qout_ml_s:p.reference_qout_ml_s}))),
  reference_net_ml_s:mean(frames.map(p=>p.reference_qin_ml_s-p.reference_qout_ml_s)),
  zero_sac_samples:zeros,zero_neck_samples:empty,models,contrasts,frames,sac,neck,cut,streams}
}
function verifyTimeline(ref,calculated){
 const match=(x,y)=>x===null?y===null:Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x-y)<=1e-7+Math.abs(x)*1e-10;
 const bad=tag=>{throw Error('PGPAIR · timeline '+tag)};
 if(!ref||!calculated||Object.keys(ref).length!==Object.keys(calculated).length)bad('channels');
 for(const [arm,frames] of Object.entries(calculated)){
  const check=ref[arm];
  if(!Array.isArray(check)||check.length!==frames.length)bad(arm);
  frames.forEach((row,i)=>{
   const data=check[i];
   if(arm==='reference'){if(!match(row,data))bad('reference');}
   else if(!Array.isArray(data)||data.length!==3||row.some((value,k)=>!match(value,data[k])))bad(arm);
  });
 }
 return true
}
function tabulate(g,m){
 return Object.fromEntries(views$1.filter(v=>canScore(g,m,v)).map(v=>[v,compare(g,m,v)]))
}

const ok=(x,f)=>{if(!x)throw Error('PGPAIR · '+f)};
const num=x=>Number.isFinite(x),positive$1=x=>num(x)&&x>0,int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
const vec$1=(x,n,v=num)=>Array.isArray(x)&&x.length===n&&x.every(v),point=x=>vec$1(x,3,v=>num(v)&&Math.abs(v)<10000);
const norm=(a,b=[0,0,0])=>Math.hypot(...a.map((x,i)=>x-b[i]));
const code$3=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const avg=a=>a.reduce((s,x)=>s+x,0)/a.length;
function load64(s,T,n,check,k){
 ok(typeof s==='string'&&s.length<72*1024*1024&&s.length%4===0,k);
 const b=atob(s);ok(b.length%T.BYTES_PER_ELEMENT===0&&(n===null||b.length===T.BYTES_PER_ELEMENT*n),k+' · shape');
 const out=new Uint8Array(b.length);
 for(let i=0;i<b.length;i++)out[i]=b.charCodeAt(i);
 const v=new T(out.buffer);ok(v.every(check),k+' · values');return v
}
function validMesh(m){
 ok(m&&m.x&&m.f&&m.tags&&m.sac,'surface');
 const x=load64(m.x,Float32Array,null,v=>num(v)&&Math.abs(v)<1e4,'surface.xyz'),n=x.length/3;
 ok(int(n,4,65535),'surface.vertices');
 const f=load64(m.f,Uint16Array,null,i=>i<n,'surface.faces'),nf=f.length/3;
 ok(int(nf,4,180000),'surface.triangles');
 const tags=load64(m.tags,Uint8Array,nf,i=>[1,2,4].includes(i),'surface.tags');
 ok(tags.includes(4),'surface.wall');
 load64(m.sac,Uint8Array,n,i=>i<2,'surface.sac');
 ok(Array.isArray(m.centers)&&point(m.centers[0])&&point(m.centers[3]),'surface.centers');
 return {x:m.x,f:m.f,tags:m.tags,sac:m.sac,centers:[m.centers[0],null,null,m.centers[3]]}
}
const val=v=>num(v)&&Math.abs(v)<30;
const bin=v=>v===1||v===0;
function reference(x){
 ok(x?.schema==='pg-mri/1'&&x.unit==='m/s'&&x.length==='mm','MRI · units');
 const {n,t,spacing,normal,area,inlet_ids,ids,xyz,inlet_xyz,raw,counts,plane_flows}=x;
 ok(int(n,4,80000)&&int(t,3,120)&&n*t<=620000&&code$3(x.grid),'MRI · dimensions');
 ok(vec$1(normal,3)&&normal.some(v=>Math.abs(v)===1)&&norm(normal)===1,'MRI · Cartesian normal');
 const ax=normal.findIndex(v=>v!==0);
 ok(vec$1(spacing,3,positive$1)&&positive$1(area)&&Math.abs(area-spacing[(ax+1)%3]*spacing[(ax+2)%3])<1e-5,'MRI · pixel area');
 ok(vec$1(x.level,n,i=>int(i,0,2000))&&vec$1(x.eroded,n,bin)&&vec$1(x.interior,n,bin),'MRI · masks');
 ok(vec$1(ids,n,v=>int(v,0,2**48))&&vec$1(xyz,n,point)&&num(x.plane_mm),'MRI · positions');
 ok(vec$1(counts,counts?.length,v=>int(v,1,4096))&&int(counts.length,1,20),'MRI · planes');
 let ic=counts.reduce((a,b)=>a+b,0);
 ok(ic<=4096&&ic*n<12000000&&vec$1(inlet_ids,ic,v=>int(v,0,2**48))&&vec$1(inlet_xyz,ic,point),'MRI · inlet indices');
 ok(new Set([...ids,...inlet_ids]).size===n+ic,'MRI · overlapping indices');
 ok(new Set([...xyz,...inlet_xyz].map(p=>p.map(v=>v.toFixed(5)).join(','))).size===n+ic,'MRI · overlapping coordinates');
 let gap=Infinity;
 for(let i=0;i<n;i++){
  const l=(xyz[i][ax]-x.plane_mm)*normal[ax]/spacing[ax];
  ok(Math.abs(l-x.level[i])<1e-4,'MRI · section');
  for(let p of inlet_xyz){const a=xyz[i];gap=Math.min(gap,Math.hypot(p[0]-a[0],p[1]-a[1],p[2]-a[2]));}
 }
 ok(gap>1e-5&&positive$1(x.gap)&&Math.abs(gap-x.gap)<1e-4,'MRI · separation');
 ok(vec$1(raw,t)&&avg(raw)>0&&positive$1(x.period)&&Math.abs(x.dt*t-x.period)<1e-6&&num(x.dt)&&x.inlet_peak===raw.indexOf(Math.max(...raw)),'MRI · timing');
 ok(vec$1(plane_flows,counts.length,r=>vec$1(r,t))&&raw.every((v,i)=>Math.abs(v-avg(plane_flows.map(z=>z[i])))<1.e-6),'MRI · plane mean');
 ok(int(x.neck_candidates,x.level.filter(v=>v===0).length,1e7)&&int(x.sac_candidates,x.level.filter(v=>v>0).length,1e7),'MRI · counts');
 const ref=load64(x.ref,Float64Array,t*n*3,val,'MRI');
 const meshes={base:validMesh(x.meshes?.base)};
 if(x.meshes.fine)meshes.fine=validMesh(x.meshes.fine);
 return {...x,ref,meshes}
}
function experiment(g,y,strict=true){
 ok(y?.schema==='pg-cfd/1'&&y.unit==='m/s'&&y.case===g.case&&y.grid===g.grid&&y.t===g.t,'CFD · MRI grid');
 ok(Array.isArray(y.arms)&&[arms3,arms2].some(names=>names.length===y.arms.length&&names.every((k,i)=>y.arms[i]===k)),'CFD · arms');
 ok(['base','fine'].includes(y.mesh)&&g.meshes[y.mesh]&&positive$1(y.period)&&int(y.order,1,4)&&int(y.beats,1,1000)&&int(y.steps,1,1e7)&&int(y.elements,1,1e9),'CFD · configuration');
 ok(['standard','refined','double','short','quadratic','meter','rim','extended','local'].includes(y.key),'CFD · key');
 if(y.key==='extended')ok(y.beats===8&&y.order===2&&y.mesh==='base'&&y.arms.length===3&&y.followup==='after_scoring','CFD · post-outcome run');
 const fields={},waves={},qc={};
 for(const k of y.arms){
  ok(vec$1(y.waves[k],g.t),'CFD · inlet');waves[k]=y.waves[k];
  for(const suffix of ['','_box','_previous']){
   let z=k+suffix;
   if(suffix&&y.fields[z]===undefined)continue;
   fields[z]=load64(y.fields[z],Float64Array,3*g.t*g.n,val,z);
  }
  if(strict){
   const q=y.qc[k];
   ok(['max_mass_pct','max_inlet_pct','cycle_difference_pct','endpoint_pct','mean_inlet_ml_s'].every(v=>num(q[v])),'CFD · QC');
   ok(vec$1(q.phase_flows_ml_s,g.t,a=>a.length>=2&&vec$1(a,a.length)),'CFD · port integrals');
   const max=Math.max(...q.phase_flows_ml_s.map(v=>100*Math.abs(v[0]-v.slice(1).reduce((a,b)=>a+b,0))/v[0]));
   ok(Math.abs(max-q.max_mass_pct)<1e-6,'CFD · mass');
   qc[k]=q;
  }
 }
 const m={...y,fields,waves,qc};
 ok(canScore(g,m,'center'),'MRI · support');
 return m
}
function importPair(x){
 ok(x?.format==='PGPAIR/1','schema');
 const g=reference(x.mri),m=experiment(g,x.solver,false);
 return {g,m,pack:x}
}
async function pinned(path,expected){
 ok(code$3(expected)&&/^paired\/(111|007)(_[a-z]+)?\.json$/.test(path),'content index');
 const response=await fetch('./data/'+path);if(!response.ok)throw Error('HTTP '+response.status);
 const buffer=await response.arrayBuffer(),hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buffer)),x=>x.toString(16).padStart(2,'0')).join('');
 ok(hash===expected,'SHA-256 · '+path);return JSON.parse(new TextDecoder().decode(buffer))
}


async function checkPositions(g){
 const bytes=new ArrayBuffer(g.n*32),v=new DataView(bytes);
 for(let i=0;i<g.n;i++){
  v.setBigInt64(8*i,BigInt(g.ids[i]),true);
  for(let j=0;j<3;j++)v.setFloat64(8*(g.n+i*3+j),g.xyz[i][j],true);
 }
 const sum=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
 ok(sum===g.grid,'voxel digest');
}

// RMS convention: mean over time and points, sum over coordinates. All distances in mm/s.
const marginModes=['unrestricted','phase_uniform','constant'];
const epsilon=Number.EPSILON*64;
function sums(size){
  const value=new Float64Array(size),remainder=new Float64Array(size);
  return {value,add(k,a){const diff=a-remainder[k],next=value[k]+diff;remainder[k]=(next-value[k])-diff;value[k]=next;}}
}
function margins(g,q){
 const n=q.sac.length,t=g.t,N=n*t;
 if(n<=0||t!==q.n_frames)throw Error('Invalid support');
 return Object.keys(q.contrasts).map(key=>{
   const [a,b]=key.split('_minus_'),u=q.streams[a],v=q.streams[b],r=g.ref;
   const sum=sums(10),frame=sums(3),cycle=sums(6);
   for(let f=0;f<t;f++){
     const m=sums(6);
     for(const p of q.sac){
       const offset=3*(g.n*f+p);
       for(let k=0;k<3;k++){
         const j=offset+k,x=(u[j]-r[j])*1000,y=(v[j]-r[j])*1000,d=(u[j]-v[j])*1000;
         sum.add(0,d*d);sum.add(1,d*x);sum.add(2,d*(x+y));sum.add(3,x*x);sum.add(4,y*y);
         m.add(k,d/n);m.add(k+3,x/n);
       }
     }
     for(let k=0;k<3;k++){
       const d=m.value[k],x=m.value[k+3];
       frame.add(0,d*d/t);frame.add(1,d*x/t);
       cycle.add(k,d/t);cycle.add(k+3,x/t);
     }
   }
   const total=cycle.value;
   let len=0,along=0;for(let k=0;k<3;k++){len+=total[k]**2;along+=total[k]*total[k+3];}
   const z=sum.value,vectors=[z[0]/N,frame.value[0],len],inner=[z[1]/N,frame.value[1],along];
   const delta=z[2]/N,uu=z[3]/N,vv=z[4]/N,tie=Math.abs(delta)<=epsilon*Math.max(1,uu,vv);
   if(!Number.isFinite(delta)||Math.abs(delta-(uu-vv))>8*epsilon*Math.max(1,uu,vv))throw Error('Squared contrast check');
   const angle=q.contrasts[key].mean_angle_deg,row={contrast:key,n_frames:t,n_sac:n,squared_difference_mm2_s2:delta,
    field_distance_mm_s:Math.sqrt(vectors[0]),ref_rms_mm_s:q.ref_rms_mm_s,numerical_tie:tie,mean_axis_rotation_lower_deg:angle==null?null:Math.abs(angle)/2};
   const curve={};
   for(const [i,k]of marginModes.entries()){
     const distance=Math.sqrt(vectors[i]),d=distance>epsilon*Math.max(1,row.field_distance_mm_s);
     const rho=tie?0:d?Math.abs(delta)/(2*distance):null;
     row[k+'_distance_mm_s']=distance;row[k+'_tie_mm_s']=rho;
     const scale=tie||!d?0:delta/(2*vectors[i]),x=inner[i]*scale,y=x-scale*vectors[i];
     curve[k]=fraction=>{
       if(rho===null||!Number.isFinite(fraction)||fraction<0)throw Error('Undefined perturbation');
       const w=rho*fraction;
       const first=Math.sqrt(Math.max(0,uu-2*fraction*x+w*w));
       const second=Math.sqrt(Math.max(0,vv-2*fraction*y+w*w));
       const gap=first+second>0?(tie?0:(1-fraction)*delta/(first+second)):0;
       return {first,second,change:w,gap}
     };
   }
   row.unrestricted_tie_pct=row.unrestricted_tie_mm_s==null?null:100*row.unrestricted_tie_mm_s/q.ref_rms_mm_s;
   return {a,b,row,curve}
 })
}

const state={pair:null,mode:marginModes[0],pct:100};
function selectMargin(key,mode){
 state.pair=key;state.mode=marginModes.includes(mode)?mode:marginModes[0];state.pct=100;
}
const code$2=k=>({unrestricted:L('逐点变化','Any vector field'),phase_uniform:L('每相统一偏移','One offset per phase'),constant:L('全程固定偏移','One fixed offset')})[k];
const fixed=(v,k=3)=>v==null?'—':Math.abs(v)>0&&(Math.abs(v)<10**-k||Math.abs(v)>99999)?v.toExponential(2):F(v,k);
const ttl=(a,b)=>label$6(a)+' − '+label$6(b);
const threshold=(r,m)=>r[m+'_tie_mm_s'];
const explain$1=()=>L('固定预测和评价区域，沿最能改变排名的方向调整 MRI 参考值。这里的扰动是假设值，未估计扫描误差，也不会写回数据。','Keep the predictions and evaluation region fixed. Perturb the MRI reference along the direction that changes the ordering most efficiently. This is a hypothetical change. It does not estimate scanner error or edit the data.');
function graph(p,mode,frac){
 const c=p.curve[mode],v=c(frac),x=f=>59+200*f;
 const pts=Array.from({length:101},(_,j)=>[j/50,c(j/50).gap]),max=Math.max(...pts.map(k=>Math.abs(k[1])),1e-10);
 const y=value=>89-65*value/max;
 const tip=ttl(p.a,p.b)+' · '+L('矢量 RMSE 差','Vector RMSE difference')+' (mm/s)';
 return `<div class="spread"><b>${tip}</b><strong>${fixed(v.gap,4)}</strong></div>
 <svg class="pg-m-curve" viewBox="0 0 488 198" role="img" aria-label="${ea(tip+' · '+fixed(v.gap))}">
 <rect fill="var(--dim)" x="59" y="12" width="400" height="154" rx="4"/>
 ${[max,0,-max].map(h=>`<path d="M59 ${y(h)}H459" stroke="${h===0?'var(--muted)':'var(--line)'}" stroke-dasharray="${h===0?'0':'3 4'}"/>
 <text x="54" y="${y(h)+4}" text-anchor="end">${fixed(h,2)}</text>`).join('')}
 ${[0,.5,1,1.5,2].map(h=>`<text x="${x(h)}" y="187" text-anchor="middle">${Math.round(h*100)}%</text>`).join('')}
 <path d="M259 12V166" stroke="var(--muted)" stroke-dasharray="3 4"/>
 <path fill="none" stroke="var(--brand)" stroke-width="2.6" d="M${pts.map(([a,b])=>x(a)+','+y(b)).join(' L')}"/>
 <path d="M${x(frac)} 12V166" stroke="var(--teal)" stroke-width="1.5"/>
 <circle cx="${x(frac)}" cy="${y(v.gap)}" r="5" fill="var(--teal)" stroke="var(--card)" stroke-width="2"/>
 </svg>
 <div class="pg-m-values">${[[label$6(p.a),v.first],[label$6(p.b),v.second],[L('施加的变化','Change applied'),v.change]].map(([a,b])=>`<div><span>${a}</span><b>${fixed(b,3)}</b> mm/s</div>`).join('')}</div>
 <div class="fine">${frac===1?L('两组矢量误差打平。','The two vector errors are equal.'):L(label$6(v.gap<0?p.a:p.b)+'的误差更小。',label$6(v.gap<0?p.a:p.b)+' has the smaller error.')}</div>`
}
function choose$2(ctx){
 const pairs=margins(ctx.g,ctx.q);
 return [pairs,pairs.find(a=>a.row.contrast===state.pair)||pairs.find(a=>a.row.contrast==='measured_minus_generic')||pairs[0]]
}
function marginPage(ctx){
 const [pairs,p]=choose$2(ctx),m=state.mode,r=p.row,rho=threshold(r,m);
 const no=rho==null||r.numerical_tie;
 return `<div class="margin-block">
 <div class="spread gap">${cardTitle('activity',L('参考值变化多少会改变排名？','How much would change the ranking?'))}
 <div class="row"><select id="mg-pair" aria-label="${L('误差比较','Compare errors')}">${pairs.map(v=>`<option value="${v.row.contrast}" ${v===p?'selected':''}>${ttl(v.a,v.b)}</option>`).join('')}</select>
 ${btn('pa-margin-csv',L('全部对比','All contrasts')+' · CSV','download','tiny')}</div></div>
 <p class="fine">${explain$1()}</p>
 <div class="pg-m-layout"><div>
 <div class="spread gap-sm"><b>${L('打平所需的最小变化','Smallest change for a tie')}</b><span class="fine">RMS · mm/s</span></div>
 <div class="pg-m-modes" role="group" aria-label="${L('变化类型','Perturbation type')}">${marginModes.map(k=>`<button type="button" data-act="pa-margin-class" aria-pressed="${k===m}" data-v="${k}"><span>${code$2(k)}</span><b>${threshold(r,k)==null?L('无法打平','No finite tie'):fixed(threshold(r,k))}</b></button>`).join('')}</div>
 <div class="fine gap-sm">${r.unrestricted_tie_pct==null?L('逐点扰动也无法打平。','No finite change produces a tie.'):L('允许逐点变化时，阈值为实测矢量均方根的 ','The unrestricted threshold is ')+fixed(r.unrestricted_tie_pct)+'%'+L('。',' of the measured vector RMS.')}</div>
 <p class="callout gap-sm">${r.mean_axis_rotation_lower_deg==null?L('没有共同有效的射流方向。','No common valid jet frames.'):L('若保留相同的有效时相，射流角误差要打平，MRI 方向平均至少需转动 ','For equal angular error on the same valid frames, the MRI axis must turn by at least ')+fixed(r.mean_axis_rotation_lower_deg)+'°'+L('。这只是下界。',' on average. This lower bound need not be attainable.')}</p>
 </div>
 <div class="pg-m-chart">${no?`<div class="callout">${r.numerical_tie?L('两组当前误差已在浮点精度内打平。','The errors already coincide within numerical precision.'):L('此类变化无法令两组误差打平。可切换到更宽松的变化类型。','No perturbation of this type gives equal errors. Select a less restricted change.')}</div>`:`<div id="mg-chart">${graph(p,m,state.pct/100)}</div>
 <label class="spread fine gap-sm" for="mg-change">${L('变化幅度占打平阈值的比例','Change as a percentage of the tie threshold')}<b id="mg-pct">${state.pct}%</b></label>
 <input id="mg-change" type="range" min="0" max="200" step="1" value="${state.pct}">
 <div class="spread">${[[0,L('零扰动','No shift')],[100,L('打平','Tie')],[200,L('两倍阈值','Twice threshold')]].map(([v,t])=>btn('pa-margin-level',t,'','tiny',`data-v="${v}"`)).join('')}</div>`}
 </div></div>
 <details class="fact"><summary><b>${L('计算式和解释范围','Derivation and scope')}</b>${I('chevron-down',16)}</summary><div>
 <p>${L('对所有时相和瘤腔体素的向量点积取均值。令 d 为两个预测之差，D 为两组均方误差之差。参考值增加 e 后，差值变成 D − 2〈d, e〉。','Average vector dot products over phases and sac voxels. Let d be the difference of predictions and D the difference of squared RMS errors. Adding e to the reference changes the difference to D − 2〈d, e〉.')}</p>
 <p>${L('允许的变化为逐点、每相统一或全程统一。对应的 Pd 分别是 d、每相的空间均值和全程均值。最小均方根变化为 |D| / (2‖Pd‖)。图中沿 Pd 方向改变幅度。此变化未强制满足生理约束。','Pd is the full difference, its spatial mean per phase or its overall mean, depending on the selected mode. The smallest RMS change is |D| / (2‖Pd‖). The plot varies this change along the signed projected direction. Physiological constraints are not enforced.')}</p></div></details></div>`
}
function bindMargin(ctx,render){
 if(!$('#mg-pair'))return;
 const [,p]=choose$2(ctx),m=state.mode;
 $('#mg-pair').onchange=e=>{state.pair=e.target.value;state.pct=100;render();};
 if($('#mg-change'))$('#mg-change').oninput=e=>{
   state.pct=+e.target.value;$('#mg-pct').textContent=state.pct+'%';$('#mg-chart').innerHTML=graph(p,m,state.pct/100);
 };
}
function marginAction(key,v,ctx,api){
 if(key==='pa-margin-class'&&marginModes.includes(v)){state.mode=v;state.pct=100;return api.render()}
 if(key==='pa-margin-level'&&$('#mg-change')){$('#mg-change').value=v;$('#mg-change').dispatchEvent(new Event('input'));}
 if(key==='pa-margin-csv'){
   const [pairs]=choose$2(ctx),keys=Object.keys(pairs[0].row);
   csv('PulseGuard-'+ctx.c.id+'-'+ctx.c.job+'-'+ctx.c.view+'-sensitivity.csv',[['subject','run','support',...keys],...pairs.map(p=>[ctx.c.id,ctx.c.job,ctx.c.view,...keys.map(k=>p.row[k])])]);
 }
}
function marginReport(ctx){
 const [pairs]=choose$2(ctx);
 return `<h2>${L('参考测量敏感性','Sensitivity to the reference measurement')}</h2><p>${explain$1()}</p><table><thead><tr>${[L('误差对比','Error contrast'),...marginModes.map(k=>code$2(k)+' (mm/s)'),L('角度下界','Angular bound')+' (°)'].map(s=>'<th>'+s+'</th>').join('')}</tr></thead><tbody>${pairs.map(p=>`<tr><td>${ttl(p.a,p.b)}</td>${[...marginModes.map(k=>threshold(p.row,k)),p.row.mean_axis_rotation_lower_deg].map(v=>'<td>'+fixed(v)+'</td>').join('')}</tr>`).join('')}</tbody></table><p>${L('前三列数值是两组瘤腔矢量 RMSE 打平所需的最小均方根变化。最后一列是固定有效时相的平均方向转角下界。破折号表示无有限解或缺少共同方向。','The velocity columns give the smallest RMS change for equal sac RMSE. The final column gives a lower bound on average axis rotation on fixed valid frames. A dash denotes no finite tie or missing directions.')}</p>`
}

const dot$1=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],tau=Math.PI*2;
const axisMean=pts=>[0,1,2].map(d=>pts.reduce((sum,v)=>sum+v[d],0)/pts.length);
const vecAt=(a,g,i,t)=>{const j=3*(i+t*g.n);return [a[j],a[j+1],a[j+2]]};
const diff=(x,y)=>x.map((v,i)=>v-y[i]);
const pickup=new WeakMap();
function spot(ctx,x,y,r,color,alpha=1,outline=''){
 ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.globalAlpha=alpha;ctx.fillStyle=color;ctx.fill();
 if(outline){ctx.lineWidth=1.2;ctx.strokeStyle=outline;ctx.stroke();}
}
function arrow$1(ctx,x,y,u,v,col,lw,halo=false){
 const a=Math.hypot(u,v);
 if(a<2){spot(ctx,x,y,Math.max(1.15,lw),col,ctx.globalAlpha);return}
 const c=u/a,s=v/a,cap=Math.min(a*.46,3.3*lw),start=halo?0:-0.38*a;
 ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(s,c));ctx.translate(start,0);
 ctx.beginPath();ctx.moveTo(0,-lw*.5);ctx.lineTo(a-cap,-lw*.5);ctx.lineTo(a-cap,-1.4*lw);ctx.lineTo(a,0);ctx.lineTo(a-cap,1.4*lw);ctx.lineTo(a-cap,lw*.5);ctx.lineTo(0,lw*.5);ctx.closePath();
 ctx.lineJoin='round';ctx.strokeStyle=halo?'rgba(255,255,255,.95)':'rgba(255,255,255,.5)';ctx.lineWidth=halo?1.8:.65;ctx.stroke();ctx.fillStyle=col;ctx.fill();ctx.restore();
}
function outline$1(ctx,p,g,idx){
 const [a,b]=g.normal.map((v,i)=>!v?i:-1).filter(i=>i>=0);
 const faces=new Map(),at=(o,j,k)=>{let v=g.xyz[o].slice();v[a]+=.5*j*g.spacing[a];v[b]+=.5*k*g.spacing[b];return v};
 const token=x=>x.map(v=>v.toFixed(4)).join('.');
 for(let i of idx){
  let z=[at(i,-1,-1),at(i,-1,1),at(i,1,1),at(i,1,-1)];
  for(let j=0;j<4;j++){
   const u=z[j],v=z[(j+1)%4],key=[token(u),token(v)].sort().join('/');
   if(faces.has(key))faces.delete(key);else faces.set(key,[u,v]);
  }
 }
 ctx.beginPath();for(let [x,y] of faces.values()){let [a,b]=p.p(...x),[c,d]=p.p(...y);ctx.moveTo(a,b);ctx.lineTo(c,d);}
 ctx.strokeStyle=S.dark?'#c0e1ff':'#173b69';ctx.globalAlpha=.9;ctx.lineWidth=1.5;ctx.stroke();
}
function bindPick(el,on){
 let move;
 el.addEventListener('pointerdown',e=>move=e.isPrimary!==false?[e.clientX,e.clientY]:null);
 el.addEventListener('pointercancel',()=>{move=null;});
 el.addEventListener('pointerup',e=>{
  const r=el.getBoundingClientRect(),a=move;move=null;
  if(!a||Math.hypot(e.clientX-a[0],e.clientY-a[1])>5)return;
  let ids=pickup.get(el)||[],winner=null,near=16;
  for(let [i,x,y] of ids){let d=Math.hypot(x+r.left-e.clientX,y+r.top-e.clientY);if(d<=near){near=d;winner=i;}}
  if(winner!=null)on(winner);
 });
}
function renderPaired(el,g,m,q,{mode,key,obj,id,limit,focus,slice=-1},right,t){
 const active=mode==='section'?q.neck:slice>=0?[...q.neck,...q.sac].filter(i=>g.level[i]===slice):[...q.neck,...q.sac],r=q.frames[t],section=axisMean(q.neck.map(i=>g.xyz[i]));
 const jet=right?r[key].axis:r.reference_axis,source=right?q.streams[key]:g.ref;
 const show=mode==='error'&&right;
 renderScene(el,{raw:g.meshes[m.mesh],obj,mode:'voxels',labels:false,
  paint(ctx,p,w,h){
   const px=Math.min(...g.spacing)*p.z,points=active.map(i=>[i,...p.p(...g.xyz[i])]).sort((a,b)=>a[3]-b[3]);
   pickup.set(el,points);
   const top=mode==='section'||mode==='dots';
   ctx.save();
   for(const [i,x,y,z] of points){
    if(x<-22||x>w+22||y<-22||y>h+22)continue;
    const v0=vecAt(source,g,i,t),v=show?diff(v0,vecAt(g.ref,g,i,t)):v0,s=Math.hypot(...v),c=palette$1(s,limit);
    const alpha=i===focus?1:top?.91:.85;
    if(mode==='dots'||show){
     spot(ctx,x,y,num$2(.26*px,1.85,6.4),c,alpha,'rgba(255,255,255,.38)');
    }else {
     const k=.97*px/limit;
     ctx.globalAlpha=alpha;arrow$1(ctx,x,y,dot$1(v,p.R)*k,-dot$1(v,p.U)*k,c,num$2(.102*px,1.55,3.5));
    }
   }
   ctx.restore();
  },
  annotate(ctx,p,w,h){
   ctx.save();
   if(mode==='section'||mode==='vectors'&&(slice<0||slice===q.cut)){
    outline$1(ctx,p,g,q.neck);ctx.globalAlpha=1;
    if(jet){
     const [x,y]=p.p(...section),a=num$2(3.35*p.z,23,74);
     arrow$1(ctx,x,y,a*dot$1(jet,p.R),-a*dot$1(jet,p.U),'#c21f46',4.3,true);
    }
   }
   const rad=num$2(p.z*.14,1.95,3.65),col=S.dark?'#9ad5ff':'#0f579e';
   const inputs=g.inlet_xyz.map(v=>p.p(...v));
   for(const [x,y] of inputs)spot(ctx,x,y,rad,col,.94,S.dark?'rgba(13,44,85,.63)':'rgba(255,255,255,.82)');
   if(w>=235&&h>=190&&!S.cam[obj]?.focus&&S.cam[obj]?.z===1&&t!=null&&inputs.length){
    const mid=axisMean(inputs),dir=mid[0]<=w*.55?-1:1;
    const x0=inputs.reduce((a,b)=>a[0]*dir>b[0]*dir?a:b);
    const ex=x0[0]+dir*24,ey=x0[1]+(x0[1]>h*.65?-14:14);
    if(ex>49&&ex<w-49&&ey>48&&ey<h-38){
     ctx.save();ctx.globalAlpha=1;ctx.lineWidth=1;ctx.strokeStyle=col;ctx.beginPath();ctx.moveTo(x0[0],x0[1]);ctx.lineTo(ex-dir*7,ey);ctx.lineTo(ex,ey);ctx.stroke();
     ctx.font='600 11px "Segoe UI","Microsoft YaHei",sans-serif';ctx.textAlign=dir===1?'left':'right';ctx.textBaseline='middle';
     const cap=L('入口','Inlet'),tx=ex+dir*4;
     ctx.lineWidth=3;ctx.strokeStyle=S.dark?'#142436':'#f6fbff';ctx.strokeText(cap,tx,ey);ctx.fillStyle=col;ctx.fillText(cap,tx,ey);ctx.restore();
    }
   }
   if(active.includes(focus)){
    let [x,y]=p.p(...g.xyz[focus]);ctx.beginPath();ctx.arc(x,y,8.5,0,tau);
    ctx.globalAlpha=1;ctx.lineWidth=4;ctx.strokeStyle='#fff';ctx.stroke();ctx.lineWidth=2;ctx.strokeStyle='#be2446';ctx.stroke();
   }
   ctx.restore();
  }
 });
}

const z$1=S.paired??={id:'111',job:'standard',arm:'measured',mode:'vectors',view:'center',tab:'agreement',metric:'velocity',focus:-1,scale:.4,slice:-1};
let active$2,local$1=null,sequence=0;
const remote=()=>z$1.id!=='LOCAL';
const rows=()=>active$2.scores[z$1.view],ctx=()=>({...active$2,q:rows(),c:{...z$1},online:remote()});
const metricNames=()=>[L('矢量误差','Vector error'),L('射流夹角','Jet angle'),L('向内流量','Inward flux')];
const fileKey=()=>['PulseGuard',z$1.id,z$1.job,z$1.view,z$1.arm,L('CN','EN')].join('-');
const frames$5=()=>active$2?.g?.t||20;
const camera$2=()=>remote()?'pair'+z$1.id:'pairLocal';
const caption$3=()=>[pairTitle(z$1.id),label$6(z$1.job),label$6(z$1.view),label$6(z$1.arm)].join(' · ');
const options$1=a=>a.map(k=>[k,label$6(k)]);
const deg$1=n=>n==null?'—':F(n,2)+'°';
const groupRuns=id=>availableRuns(D.paired,id);
const pageLink=(id,job)=>'#paired?case='+id+'&trial='+job;
const choices=(k,ary,v,title,extra='')=>group('pa-'+k,ary,v,title,extra);
const metricKeys=['velocity','angle','flux'];
const values$1=(q,k,m)=>m==='angle'?q.frames.map(p=>p.common_angle?p[k].angle_deg:null):m==='flux'?q.frames.map(p=>p[k].qin_ml_s):q.frames.map(p=>p[k].rmse_mm_s);
const unpub=()=>!!D.paired?.quality_control_only;
const notice=()=>z$1.job==='extended'?followupLabel()+' '+limits$2():unpub()?L('仅用于软件验算的数学输入','Mathematical test input for software checks only'):remote()?limits$2():localNote();
async function published(id,job){
 const row=D.paired.cases[id],r=groupRuns(id)[job];
 const base=active$2?.id===id?active$2.pack.mri:await pinned('paired/'+id+'.json',row.file);
 const g=active$2?.id===id?active$2.g:reference(base);
 await checkPositions(g);
 const solver=await pinned('paired/'+id+'_'+job+'.json',r.file),m=experiment(g,solver);
 if(job==='extended'&&(m.beats!==8||m.code_sha!==r.java||m.fields_sha!==r.predictions||D.paired.exploratory.original!==D.paired.predictions))throw Error('PGPAIR · post-outcome audit');
 if(id!==g.case||m.key!==job)throw Error('PGPAIR · dataset');
 const scores=tabulate(g,m);
 if(Object.keys(r.scores).length!==Object.keys(scores).length)throw Error('PGPAIR · support');
 for(let [k,a] of Object.entries(scores)){
  let d=r.scores[k];if(!d||d.n_sac!==a.n_sac||d.n_neck!==a.n_neck)throw Error('PGPAIR · support '+k);
  if(D.paired.tables?.['margin.csv']){
    const items=r.margins?.[k],calc=margins(g,a);
    if(!items||Object.keys(items).length!==calc.length)throw Error('PGPAIR · sensitivities');
    for(const {row} of calc){
     const m=items[row.contrast];
     if(!m||Object.keys(m).length!==5)throw Error('PGPAIR · reference margin');
     for(const key of ['unrestricted_tie_mm_s','phase_uniform_tie_mm_s','constant_tie_mm_s','unrestricted_tie_pct','mean_axis_rotation_lower_deg']){
      const x=row[key],y=m[key];
      if(x==null?y!==null:!Number.isFinite(y)||Math.abs(x-y)>1e-7+Math.abs(x)*1e-9)throw Error('PGPAIR · threshold '+key)
     }
    }
  }
  verifyTimeline(d.timeline,a.timeline);
  for(let name of m.arms)for(let [key,x] of Object.entries(d.models[name])){
   let y=a.models[name][key];
   if(x==null?y!=null:!Number.isFinite(y)||Math.abs(x-y)>1e-6)throw Error('PGPAIR · '+job+' · '+name+' · '+key)
  }
 }
 return {id,job,g,m,scores,pack:{format:'PGPAIR/1',mri:base,solver}}
}
function setDefault(next){
 const same=next.id===active$2?.id;
 active$2=next;z$1.id=next.id;z$1.job=next.job;
 if(!same||!active$2.m.arms.includes(z$1.arm))z$1.arm=active$2.m.arms.at(-1);
 if(!active$2.scores[z$1.view])z$1.view='center';
 if(!same){z$1.slice=-1;S.t=active$2.g.inlet_peak;z$1.focus=-1;z$1.view='center';z$1.tab='agreement';resetCam(camera$2());}
 S.t=num$2(S.t,0,active$2.g.t-1);
 const q=rows();if(!q.sac.includes(z$1.focus)&&!q.neck.includes(z$1.focus))z$1.focus=-1;
 if(!validLayers().includes(z$1.slice))z$1.slice=-1;
 if(z$1.focus>=0&&!shown().includes(z$1.focus))z$1.focus=-1;
 if(z$1.tab==='sample'&&z$1.focus===-1)z$1.focus=shown()[0];
}
async function setup$a(){
 const token=++sequence;
 await data('paired');
 const args=new URLSearchParams(location.hash.split('?')[1]||'');
 const id=args.get('case'),request=args.get('trial');
 const who=Object.hasOwn(D.paired.cases,id)?id:id==='LOCAL'&&local$1?'LOCAL':'111';
 const job=who==='LOCAL'?'local':Object.hasOwn(groupRuns(who),request)?request:'standard';
 const cached=active$2?.id===who&&active$2.job===job&&(who!=='LOCAL'||active$2===local$1);
 const next=cached?active$2:who==='LOCAL'?local$1:await published(who,job);
 if(token!==sequence)return;
 setDefault(next);
 if(who!=='LOCAL'&&args.has('arm')){
   if(active$2.m.arms.includes(args.get('arm')))z$1.arm=args.get('arm');
   if(Object.hasOwn(active$2.scores,args.get('mode')))z$1.view=args.get('mode');
   if(metricKeys.includes(args.get('metric')))z$1.metric=args.get('metric');
   z$1.tab=['diagnostic','margin'].includes(args.get('panel'))?args.get('panel'):'agreement';
   if(z$1.tab==='margin')selectMargin(args.get('contrast'),args.get('offset'));
   z$1.focus=z$1.slice=-1;
   const f=Number(args.get('frame'));
   S.t=Number.isInteger(f)&&f>0&&f<=active$2.g.t?f-1:active$2.g.inlet_peak;
   history.replaceState(null,'',pageLink(who,job));
 }
}
function pick$1(t,key,ary,v){
 return `<label class="picker pairpick"><span>${t}</span><select data-pair="${key}">${ary.map(k=>`<option value="${k}" ${k===v?'selected':''}>${label$6(k)}</option>`).join('')}</select></label>`
}
function intro$1(){
 const head=`<span class="kicker">4D FLOW MRI</span> ${I('chevron-right',13)} ${remote()?L('同次扫描 · 空间留出','Single scan · spatial holdout'):L('仅在本机','Local only')}`;
 const ids=['111','007',...(local$1?['LOCAL']:[])];
 const buttons=choices('id',ids.map(k=>[k,pairTitle(k)]),z$1.id,L('选择数据','Choose study'))+icons('pa-open','folder-open',L('导入本机配对数据','Open local paired data'));
 const pt=remote()?'#ptv?case='+z$1.id+'&trial='+(['standard','refined','double','short','rim','quadratic'].includes(z$1.job)?z$1.job:'standard'):'';
 return title(head,L('在体 MRI 对照','In vivo MRI comparison'),'',buttons+(pt?`<a class="btn tiny" href="${pt}">${I('activity',15)}${L('粒子测速','Particle tracking')}</a>`:''))+
 `<input type="file" id="pairfile" accept=".pgpair,application/json" hidden>
 ${unpub()?'<p class="pairwarning">'+notice()+'</p>':''}
 <div class="pairfilters"><div class="row"><strong>${name$1(z$1.id)}</strong>${remote()?pick$1(L('实验','Run'),'job',Object.keys(groupRuns(z$1.id)),z$1.job):flag(label$6('local'),'info')}${pick$1(L('取样','Sampling'),'view',Object.keys(active$2.scores),z$1.view)}</div>
 ${choices('arm',options$1(active$2.m.arms),z$1.arm,L('入口条件','Inflow'))}</div>`
}
function panel$1(){
 const {g,m}=active$2,q=rows();q.models[z$1.arm];const f=g.n;
 const qc=remote()?qualityMessage(m):'',unique=remote()?(qc?L('复算 · 需复核','Review QC'):L('已复算','Recomputed')):L('待复核','Unverified');
 return `<aside class="card pad pairside">${cardTitle('activity',L('当前时相','Selected phase'),flag(unique,remote()&&!qc?'ok':'review'))}
 <div class="pairnow"><div><span>${metricNames()[0]}</span><strong id="pv-rmse"></strong><small>mm/s</small></div><div><span>${metricNames()[1]}</span><strong id="pv-angle"></strong><small>${L('三维','3D')}</small></div></div>
 <div class="pairphase"><span>${L('截面向内流量','Inward flux')}</span><b id="pv-flow"></b><small>mL/s</small></div>
 <div class="pairplots">${choices('metric',options$1(metricKeys),z$1.metric,L('图表指标','Plot metric'),'small')}
 <div class="paircurve"><canvas id="pair-curve" aria-label="${label$6(z$1.metric)}" role="img"></canvas></div>
 <div class="pairkeys">${(z$1.metric==='flux'?['ref']:[]).concat(m.arms).map(k=>`<span class="${k===z$1.arm?'em':''}"><i data-ink="${ea(k)}" style="background:${ink$1(k)}"></i>${k==='ref'?'MRI':label$6(k)}</span>`).join('')}</div></div>
 <div class="spread pairjump">${btn('pa-inlet',L('入口峰值','Inlet peak'),'locate','text')}${btn('pa-neck',L('截面峰值','Section peak'),'scan-line','text')}</div>
 ${qc?`<button type="button" class="pdcaution" data-act="pa-check">${I('circle-alert',15)}<span>${ea(qc)}</span>${I('chevron-right',15)}</button>`:''}
 <div class="pairfooter">${L('瘤腔','Sac')} <b>${q.n_sac}</b>　${L('截面','Section')} <b>${q.n_neck}</b>　${L('时相','Phases')} <b>${f?g.t:0}</b></div></aside>`
}
function ink$1(k){
 return (S.dark?{generic:'#a7b5cb',scaled:'#f1a4be',measured:'#6cb8ff',proximal:'#f1a4be',distal:'#6cb8ff',ref:'#f1f6ff'}:{generic:'#7889a3',scaled:'#ab536e',measured:'#105cba',proximal:'#ab536e',distal:'#105cba',ref:'#152942'})[k]
}
const limit=()=>z$1.scale;
const validLayers=()=>[...new Set([...rows().neck,...rows().sac].map(i=>active$2.g.level[i]))].sort((a,b)=>a-b);
function shown(){
 const q=rows(),g=active$2.g;
 return z$1.mode==='section'?q.neck:[...q.neck,...q.sac].filter(i=>z$1.slice<0||g.level[i]===z$1.slice)
}
function orbit(){
 const slices=validLayers();
 const q=rows();
 return `<div class="paired-orbit"><div class="row">
 ${btn('pa-dome',L('聚焦瘤腔','Focus sac'),'focus','text')}${btn('pa-face',L('正视截面','Face section'),'scan-line','text')}
 </div><div class="row">
 <label class="picker">${L('显示层','Slice')}<select data-pair="slice" ${z$1.mode==='section'?'disabled':''}>${[-1,...slices].map(l=>`<option value="${l}" ${(z$1.mode==='section'?q.cut:z$1.slice)===l?'selected':''}>${l===-1?L('全部','All'):l===q.cut?L('截面','Section'):'+'+(l-q.cut)}</option>`).join('')}</select></label>
 <label class="picker">${L('色标','Scale')}<select data-pair="scale">${[.1,.15,.25,.4,.6,1].map(v=>`<option value="${v}" ${z$1.scale===v?'selected':''}>${F(v,2)} m/s</option>`).join('')}</select></label>
 </div></div><div id="pairpoint" hidden></div>`
}
function zoomTo(section){
 const q=rows(),g=active$2.g,cur=S.cam[camera$2()],ids=section?q.neck:q.sac;
 if(section){
  const axis=g.normal.findIndex(v=>v!==0),a=(axis+1)%3,b=(axis+2)%3;
  const R=[0,0,0],U=[0,0,0];R[a]=1;U[b]=g.normal[axis];
  Object.assign(cur,{R,U,V:g.normal.slice()});
 }
 cur.focus=[0,1,2].map(i=>avg$1(ids.map(j=>g.xyz[j][i])));
 cur.z=z$1.id==='111'?1.75:1.38;
 draw$8();
}
function pointHeader(){
 const e=$('#pairpoint'),i=z$1.focus;e.hidden=i<0;
 if(i<0)return;
 const q=rows(),g=active$2.g;
 const rr=a=>vecAt(a,g,i,S.t).map(v=>F(v*1000,1)).join(' / ');
 e.innerHTML=`<span><b>#${g.ids[i]}</b> · XYZ　mm/s</span><span>MRI　<b>${rr(g.ref)}</b></span><span>CFD　<b>${rr(q.streams[z$1.arm])}</b></span>${icons('pa-unfocus','x',L('取消选中','Deselect'))}`;
}
function headerStats(){
 const {g,m}=active$2;rows();
 const overlay=z$1.mode==='error'?legend$1(limit()).replace(L('速度','Speed'),L('速度 / 误差','Speed / error')):'';
 const cols=[[0,'4D Flow MRI'],[1,z$1.mode==='error'?L('残差幅值','Residual norm'):(remote()?'COMSOL':'CFD')+' · '+label$6(z$1.arm)]];
 const controls=toolbar$1(z$1.mode,options$1(['vectors','dots','section','error']));
 return `<div class="grid flow-grid pairgrid"><section class="card flowblock">${controls}${plotframe(cols,overlay,g.t,limit()).replace('<div class="timeline">',orbit()+'<div class="timeline">')}</section>${panel$1()}</div>
 <div class="spread under"><span class="pairhint">${I('mouse-pointer-2',14)} ${L('拖动旋转，点击体素查看三向速度。蓝点标出上游测流位置。','Drag to rotate. Pick a voxel for its velocity components. Blue dots mark the inlet samples.')}</span>
 <div class="row">${btn('pa-how',L('读图说明','How to read'),'info','text')}${btn('pa-report',L('生成报告','Report'),'file-text','primary')}</div></div>
 <div class="pairwarn ${remote()?'':'local'}">${I('info',16)}<span>${notice()}</span></div>`
}

function table$3(labels,rows){
 return `<div class="scroll"><table class="pairtable"><thead><tr>${labels.map(a=>'<th>'+a+'</th>').join('')}</tr></thead><tbody>${rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`
}
const choose$1=k=>btn('pa-arm',label$6(k),'',k===z$1.arm?'pairedon':'text','data-v="'+k+'"');
const keys=['rmse_mm_s','nrmse_pct','speed_bias_mm_s','mean_angle_deg','angle_at_neck_peak_deg','angle_at_inlet_peak_deg','inward_flux_rmse_ml_s'];
const headings=()=>[L('入口条件','Inflow'),L('矢量 RMSE','Vector RMSE')+'<small>mm/s</small>',L('归一化','Normalized')+'<small>%</small>',L('速率偏差','Speed bias')+'<small>mm/s</small>',L('平均角度','Mean angle')+'<small>°</small>',L('截面峰值','Section peak')+'<small>°</small>',L('入口峰值','Inlet peak')+'<small>°</small>',L('流量 RMSE','Flux RMSE')+'<small>mL/s</small>'];
function agreement(){
 const {m,g}=active$2,q=rows(),diff=q.contrasts[m.arms.at(-1)+'_minus_'+m.arms[0]];
 const titles=m.arms.map(k=>[choose$1(k),...keys.map(a=>F(q.models[k][a],a.startsWith('inward')?3:2))]);
 const compare=label$6(m.arms.at(-1))+' − '+label$6(m.arms[0]);
 const details=[stat(compare,signed(diff.rmse_mm_s),' mm/s',L('矢量 RMSE 之差','Change in vector RMSE')),stat(L('平均射流夹角之差','Change in mean angle'),signed(diff.mean_angle_deg),'°',L('共同可用时相','Valid across arms')+' '+q.common_angles+'/'+g.t),stat(L('MRI 速度均方根','MRI RMS speed'),F(q.ref_rms_mm_s),' mm/s',L('归一化分母','Normalization denominator')),stat(L('MRI 截面不平衡','MRI section imbalance'),F(q.reference_median_abs_net_pct,1),'%',L('绝对净流量 / 流入量的中位数','Median |net| / inflow'))];
 return `<div class="pairdetails">${details.join('')}</div>
 ${table$3(headings(),titles)}
 <div class="pairinfo"><p>${desc(z$1.view)} ${L('矢量 RMSE 对全部时相和瘤腔体素取均方根。峰值列表示在 MRI 对应峰值时相计算的夹角。','Vector RMSE pools all phases and sac voxels. Peak columns refer to angles at the respective MRI peaks.')}</p>
 <p>${L('截面一侧流入，另一侧可流出。二维截面不平衡受选面、体素大小和测量噪声影响，不能当作仿真的全局守恒误差。','An open section can carry simultaneous inward and outward flow. Section mismatch reflects placement, resolution and noise. Check solver conservation at all ports separately.')}</p></div>
 ${remote()?degreeStudy(z$1.id,z$1.job,z$1.view)+experiments():''}`
}
function experiments(){
 const data=Object.entries(groupRuns(z$1.id));
 const d=data.map(([id,entry])=>{
   const x=entry.scores[z$1.view],c=x?.contrasts?.measured_minus_generic,s=x?.contrasts?.measured_minus_scaled;
   const j=btn('pa-job',label$6(id),'',z$1.job===id?'pairedon':'text','data-v="'+id+'"');
   return [j,'P'+entry.order+'/P1',entry.cells.toLocaleString('en-US'),x?.n_sac??'—',signed(c?.rmse_mm_s),signed(s?.rmse_mm_s),signed(c?.mean_angle_deg),signed(s?.mean_angle_deg)]
 });
 return `<details class="pairfold"><summary>${L('比较不同求解设置','Compare solver settings')}</summary>
 <p>${L('M 为实测波形，G 为通用波形，S 为按实测均值缩放的通用波形。差值为负表示 M 的误差较小。测流面试验只比较两个亲本血管截面。','M uses measured inflow, G uses generic inflow, and S matches the measured mean. Negative differences favor M. The meter trial compares two upstream locations only.')}</p>
 ${table$3([L('实验','Run'),L('阶次','Elements'),L('单元数','Tetrahedra'),L('瘤腔体素','Sac voxels'),'M − G <small>mm/s</small>','M − S <small>mm/s</small>','M − G <small>°</small>','M − S <small>°</small>'],d)}
 </details>`
}
function diagnostic(){
 const {g,m}=active$2,q=rows(),d=m.qc[z$1.arm],s=d?.wall;
 const blank=`<p class="pairinfo">${localNote()}</p>`;
 const info=[stat(L('四面体','Tetrahedra'),m.elements.toLocaleString('en-US'),'',L('速度阶次','Velocity order')+' P'+m.order),stat(L('仿真时步','Solver step'),F(1000*m.period/m.steps,3),' ms',m.steps+L(' 步 / 周期',' steps / beat')),stat(L('周期','Period'),F(m.period*1e3,1),' ms',m.beats+L(' 个周期',' beats')),stat(L('零速度矢量','Zero MRI vectors'),q.zero_sac_samples,' / '+(q.n_sac*g.t),L('瘤腔观测','Sac samples'))];
 const diag=d?table$3([L('入口','Inflow'),L('平均流量','Mean')+'<small>mL/s</small>',L('最大入口偏差','Max inlet error')+'<small>%</small>',L('最大端口差','Max port mismatch')+'<small>%</small>',L('相邻周期差','Beat change')+'<small>%</small>',L('插值核对','Interpolation check')+'<small>m/s</small>'],m.arms.map(k=>{
   const a=m.qc[k];return [choose$1(k),F(a.mean_inlet_ml_s,4),F(a.max_inlet_pct,4),F(a.max_mass_pct,5),F(a.cycle_difference_pct,5),a.probe_m_s==null?'—':a.probe_m_s.toExponential(2)]
 })):blank;
 const msg=s?L('对一次速度场逐面重算通量。入口与管壁共用的边缘节点可能产生壁面法向通量。','The linear velocity field is reintegrated face by face. Shared inlet and wall nodes can contribute normal flux on wall triangles.'):L('二次速度场未导出全部边中点。端口积分已保留，未进行一次单元的壁面积分核对。','The quadratic run retains port integrals. Complete wall-edge midpoints were unavailable for an independent wall audit.');
 return `<div class="pairdetails">${info.join('')}</div>${diag}
 ${remote()?`<div class="pairinfo"><p>${ea(qualityMessage(m))}</p><p>${L('周期差为末两拍速度差范数除以末拍范数，包含截面与瘤腔的共同体素。1% 为工程复核线，未据此排除任何求解。','Beat change divides the norm of the last two beats’ difference by the last-beat norm, including common sac and section centers. The 1% threshold flags review. No run was excluded.')}</p></div>`:''}
 ${d?`<div class="pairinfo"><p>${msg}</p></div>${s?table$3([L('当前入口','Selected inflow'),L('边缘峰速','Peak rim speed')+' <small>m/s</small>',L('壁面净通量','Signed wall flux')+' <small>%</small>',L('含壁面最大余差','Total residual')+' <small>%</small>'],[[label$6(z$1.arm),F(s.max_rim_m_s,5),signed(s.wall_net_pct,5),s.max_whole_abs_pct.toExponential(2)]]):''}
 <details class="pairfold"><summary>${L('逐相端口通量','Port flux by phase')} · mL/s</summary>
 ${table$3([L('时相','Phase'),L('入口','Inlet'),...d.phase_flows_ml_s[0].slice(1).map((_,i)=>L('出口 ','Outlet ')+(i+1)),L('入口 − 出口合计','Inlet − outlets')],d.phase_flows_ml_s.map((r,i)=>[F(100*i/g.t,1)+'%',...r.map(v=>F(v,4)),signed(r[0]-r.slice(1).reduce((a,b)=>a+b,0),5)]))}</details>`:''}
 ${checkRow('info',L('独立体素索引','Disjoint voxel indices'),g.inlet_ids.length+' / '+g.n,L('上游 / 共同验证点','Upstream / common test points'))}
 ${checkRow('info',L('最近体素中心间距','Minimum center distance'),F(g.gap,2)+' mm',L('无法排除扫描重建中的空间相关。','Acquisition and reconstruction may induce spatial dependence.'))}
 ${checkRow('info',L('共同比较域','Common coverage'),(g.n-rowsCenterNeck())+'/'+g.sac_candidates+' · '+rowsCenterNeck()+'/'+g.neck_candidates,L('瘤腔与截面的共同点数 / 候选点数','Common / candidate counts at the sac and section'))}`
}
const rowsCenterNeck=()=>active$2.scores.center.n_neck;
function voxel(){
 const {g,m}=active$2,q=rows(),pick=shown();
 const i=pick.includes(z$1.focus)?z$1.focus:pick[0];
 const values=pick.map(v=>`<option value="${v}" ${v===i?'selected':''}>${q.neck.includes(v)?L('截面','Section'):L('瘤腔','Sac')} #${g.ids[v]}</option>`).join('');
 return `<div class="spread"><label class="picker">${L('体素索引','Voxel index')}<select data-pair="focus">${values}</select></label><span class="pairhint">XYZ　${g.xyz[i].map(x=>F(x,3)).join(' / ')} mm</span></div>
 <div class="pairinfo"><p>${L('坐标和速度沿数据发布者提供的 XYZ 轴。点击任一视图的采样点，在相同位置对照三向速度。','Positions and velocity components use the released XYZ axes. Pick a sample in either view for a matched comparison.')}</p></div>
 <div id="pair-voxel"></div><div class="paircurve long"><canvas id="pair-history"></canvas></div>
 <div class="pairkeys"><span><i data-ink="ref" style="background:${ink$1('ref')}"></i>MRI</span><span><i data-ink="${ea(z$1.arm)}" style="background:${ink$1(z$1.arm)}"></i>${label$6(z$1.arm)}</span> · ${L('速率','Speed')} mm/s</div>`
}
function lineage(){
 const {g,m}=active$2;
 const data=table$3([L('上游截面','Inlet plane'),L('体素数','Voxels'),L('均值','Mean')+' <small>mL/s</small>',L('最小','Min')+' <small>mL/s</small>',L('最大','Max')+' <small>mL/s</small>'],g.plane_flows.map((v,i)=>[i+1,g.counts[i],F(avg$1(v),4),F(Math.min(...v),4),F(Math.max(...v),4)]));
 const pairs=remote()?`<div class="pairinfo"><p>${L('两项 PURR 发布对应相同的两例。对照采用配套数据中的原始分辨率 MRI 帧，几何由其血管掩膜重建。数据提供方的增强速度、CFD 和粒子测速均未作为验证目标。','The two PURR releases describe the same two cases. We use native-resolution MRI frames and geometry from the registered masks. Enhanced velocities, source CFD and particle tracking were excluded from the target.')}</p></div>
 <div class="row">${link$4('https://doi.org/10.4231/FB9P-5991',L('配准数据','Registered data'))}${link$4('https://doi.org/10.4231/C6DE-N845',L('原始发布','Original release'))}${link$4('https://doi.org/10.1098/rsif.2019.0465','Brindise et al.')}${link$4('https://pubmed.ncbi.nlm.nih.gov/35042385/','Zhang et al.')}</div>
 <dl class="pairhash">${[[L('方案冻结','Design'),D.paired.design],[L('附加实验','Supplement'),D.paired.extension],[L('四周期预测锁定','Original predictions'),D.paired.predictions],...(D.paired.exploratory?[[L('追加方案','Post-outcome protocol'),D.paired.exploratory.plan]]:[]),[L('计算网格','Mesh'),m.cells_sha],[L('速度文件','Field archive'),m.fields_sha]].map(([k,v])=>'<dt>'+k+'</dt><dd>'+ea(v)+'</dd>').join('')}</dl>
 <div class="row pairlinks">${Object.keys({...D.paired.tables,...D.paired.exploratory?.tables}).map(f=>`<a class="out" download href="./data/paired/${ea(f)}">${I('download',14)} ${ea(f)}</a>`).join('')}</div>`:
 `<p class="pairinfo">${localNote()}</p>`;
 return `<div class="pairinfo"><p>${L('MRI 体素间距','MRI spacing')}　${g.spacing.map(v=>F(v,3)).join(' × ')} mm　 · 　${L('时间间隔','Interval')}　${F(g.dt*1e3,1)} ms　 · 　${L('截面像素面积','Pixel area')}　${F(g.area,3)} mm²</p></div>${data}${pairs}`
}
function detail(){
 return `<section class="card pad pairdetail gap"><div class="spread">${choices('tab',options$1(['agreement','margin','sample','diagnostic','lineage']),z$1.tab,L('评估细节','Comparison details'))}
 <div class="row">${btn('pa-group',L('全部入口报告','All inflows report'),'file-text','tiny')}${btn('pa-csv',L('导出时相','Phase CSV'),'download','text')}${btn('pa-data',L('配对数据','PGPAIR'),'file-json','text')}${btn('pa-values',L('速度明细','Vector CSV'),'file-spreadsheet','text')}</div></div>
 <div id="pair-body">${{agreement,margin:()=>marginPage(ctx()),diagnostic,sample:voxel,lineage}[z$1.tab]()}</div></section>`
}
function shell$a(){
 return `<div class="pairpage">${intro$1()}${z$1.job==='extended'?`<p class="pdnotice">${followupLabel()}</p>`:''}${headerStats()}${detail()}</div>`
}

function readVoxel(){
 if(!$('#pair-voxel'))return;
 const {g,m}=active$2,q=rows(),i=+$('[data-pair=focus]').value,t=S.t;
 const u=vecAt(g.ref,g,i,t),at=[['MRI',g.ref],...m.arms.map(k=>[label$6(k),q.streams[k]])].map(([key,v])=>{
  const a=vecAt(v,g,i,t);
  return [key,...a.map(x=>signed(x*1000,2)),F(1000*Math.hypot(...a)),F(1e3*Math.hypot(...a.map((v,j)=>v-u[j])))]
 });
 $('#pair-voxel').innerHTML=table$3([L('数据','Source')+' · mm/s','X','Y','Z',L('速率','Speed'),L('矢量差模长','Vector difference')],at);
 const series=[g.ref,q.streams[z$1.arm]].map(v=>q.frames.map(p=>1000*Math.hypot(...vecAt(v,g,i,p.frame))));
 chart($('#pair-history'),series,t,{colors:[ink$1('ref'),ink$1(z$1.arm)],active:1});
}
function draw$8(){
 if(!active$2||!$('.pairpage'))return;
 const {g,m}=active$2,q=rows(),p=q.frames[S.t],me=p[z$1.arm];
 $$('.pairpage .vessel').forEach((el,i)=>renderPaired(el,g,m,q,{mode:z$1.mode,key:z$1.arm,obj:camera$2(),id:z$1.id,limit:limit(),focus:z$1.focus,slice:z$1.slice},i===1,S.t));
 const style=$('.pairpage').style;
 style.setProperty('--graphA',ink$1('ref'));style.setProperty('--graphB',ink$1(z$1.arm));
 $$('.pairpage .pairkeys i[data-ink]').forEach(el=>{el.style.background=ink$1(el.dataset.ink);});
 tick([g.raw,m.waves[z$1.arm]],['MRI',label$6(z$1.arm)],g.period*1000,S.t,1,[ink$1('ref'),ink$1(z$1.arm)]);
 $('#pv-rmse').textContent=F(me.rmse_mm_s);
 $('#pv-angle').textContent=deg$1(p.common_angle?me.angle_deg:null);
 $('#pv-flow').textContent=F(p.reference_qin_ml_s,3)+' / '+F(me.qin_ml_s,3);
 $('#pv-flow').title='MRI / '+label$6(z$1.arm);
 const keys=z$1.metric==='flux'?['ref',...m.arms]:m.arms;
 const series=keys.map(k=>k==='ref'?q.frames.map(a=>a.reference_qin_ml_s):values$1(q,k,z$1.metric));
 chart($('#pair-curve'),series,S.t,{colors:keys.map(ink$1),pattern:keys.map(k=>k==='generic'?[5,4]:k==='scaled'?[1,3]:[]),active:keys.indexOf(z$1.arm),digits:z$1.metric==='flux'?2:0});
 pointHeader();readVoxel();
}
function showSample(i){
 z$1.tab='sample';z$1.focus=i;
 const el=$('.pairdetail');el.outerHTML=detail();
 observeSelect();
 draw$8();
 if(!S.expanded&&window.innerWidth<760)$('#pair-body').scrollIntoView({block:'nearest'});
}
function observeSelect(){
 const p=$('[data-pair=focus]');if(p)p.onchange=()=>{z$1.focus=+p.value;draw$8();};
}
function travel(id,job,api){
 api.stop();
 const hash=pageLink(id,id==='LOCAL'?'local':job);
 history.replaceState(null,'',hash);return api.render()
}
function phaseRows$1(){
 const {g,m}=active$2,q=rows();
 let rowsOut=[['case','experiment','sampling','arm','frame','phase','MRI_s','solver_s','inlet_MRI_ml_s','inlet_CFD_ml_s','n_sac','n_section','vector_RMSE_mm_s','speed_bias_mm_s','angle_common_deg','angle_pair_deg','MRI_inward_ml_s','model_inward_ml_s','MRI_outward_ml_s','model_outward_ml_s']];
 for(let p of q.frames)for(let k of m.arms){
  let v=p[k];rowsOut.push([pairTitle(z$1.id),z$1.job,z$1.view,k,p.frame,p.phase,g.period*p.phase,m.period*p.phase,g.raw[p.frame],m.waves[k][p.frame],q.n_sac,q.n_neck,v.rmse_mm_s,v.speed_bias_mm_s,p.common_angle?v.angle_deg:null,v.angle_deg,p.reference_qin_ml_s,v.qin_ml_s,p.reference_qout_ml_s,v.qout_ml_s]);
 }
 return rowsOut
}
function exportVectors(){
 const {g,m}=active$2,q=rows(),v=[g.ref,...m.arms.map(k=>q.streams[k])];
 const columns=['case','experiment','sampling','voxel','region','x_mm','y_mm','z_mm','frame','phase',...['MRI',...m.arms].flatMap(k=>['u','v','w'].map(j=>k+'_'+j+'_m_s'))];
 let parts=['\ufeff'+columns.join(',')+'\r\n'];
 for(let p of q.frames){
  let block=[];
  for(let region of ['sac','neck'])for(let i of q[region]){
   block.push([remote()?'PG-'+z$1.id:'LOCAL',z$1.job,z$1.view,g.ids[i],region,...g.xyz[i],p.frame,p.phase,...v.flatMap(a=>vecAt(a,g,i,p.frame))].join(',')+'\r\n');
  }
  parts.push(block.join(''));
 }
 save(fileKey()+'-vectors.csv',new Blob(parts,{type:'text/csv;charset=UTF-8'}));
}
async function openLocal(f,api){
 if(!f)return;
 if(f.size>80*1024*1024)throw Error(L('配对文件上限为 80 MiB。','PGPAIR files must be 80 MiB or smaller.'));
 const x=JSON.parse(await f.text()),parsed=importPair(x);
 await checkPositions(parsed.g);
 const scores=tabulate(parsed.g,parsed.m);
 if(!scores.center)throw Error('PGPAIR · center');
 local$1={...parsed,scores,id:'LOCAL',job:'local'};
 if(S.page!=='paired')return;
 $('#dialog').close();z$1.view='center';resetCam('pairLocal');await travel('LOCAL','local',api);
}
function importDialog(){
 return modal(L('本机配对计算','Local paired evaluation'),`<div class="content"><p>${L('选择已获授权且去标识的 PGPAIR 文件。只在本浏览器内核对时相、三维坐标、体素重叠、单位和入口波形，再重算全部可用指标。','Open an authorized, de-identified PGPAIR file. This browser checks phase counts, coordinates, disjoint indices, units and inlet traces before recalculating the available scores.')}</p>
 <p>${L('使用“配对数据”可保存当前几何、原始采样值和当前求解设置下的各组速度。独立数据可按格式说明转换。加载本机文件后，公开研究仍可切换查看。','Download PGPAIR to save the geometry, measured vectors and all arms of the current solver setting. Use the format guide for independent data. Public results stay available when a local file is loaded.')}</p>
 <div class="row">${btn('pa-browse',L('选择文件','Choose file'),'folder-open','primary')}<a class="btn" download href="./data/PGPAIR_${L('CN','EN')}.txt">${I('file-text',16)} ${L('格式说明','Format guide')}</a><a class="btn" href="./data/pgpair.py.txt" download="pgpair.py">${I('download',15)} ${L('格式转换脚本','Converter')}</a>${local$1?btn('pa-remove',L('清除本机数据','Clear local data'),'trash-2','text'):''}</div></div>`)
}
function guide(){
 modal(L('读图与判读范围','Reading the comparison'),`<div class="content">
 <p>${L('左图为实测速度，右图为相同位置的计算速度。箭头是实际矢量的屏幕投影，颜色取三维模长，超过当前色标上限时饱和。误差视图在右侧显示速度矢量差的模长。','Left shows measured velocity and right shows the corresponding calculation. Arrows project 3D vectors onto the screen. Color encodes 3D magnitude and saturates at the selected scale maximum. In Error mode, right-hand colors denote the norm of the vector difference.')}</p>
 <p>${L('蓝色边界标出截面采样像素。红箭头是按正法向速度加权的流入方向投影。夹角按三维方向计算，仅统计所有组都能定义方向的时相。未定义值显示为横线。','Blue outlines mark the section pixels. Red arrows project the direction weighted by positive normal velocity. Angles use 3D directions and common valid phases. A dash indicates an undefined value.')}</p>
 <p>${L('矢量长度按速度线性缩放。色标上限对应约一个最小体素间距。显示层只影响图像，评分仍按所选取样区域计算。周期末点不重复。时间按原 MRI 周期显示，缩短周期实验按相位匹配。','Vector lengths scale with speed. The scale maximum spans about one minimum voxel pitch. Slice selection affects the picture only. Scores use the specified sampling domain. The last frame precedes the repeated endpoint. Times use the native MRI period. The shorter-period trial matches fractional phase.')}</p><p>${notice()}</p></div>`);
}
function bind$9(api){
 if(z$1.tab==='margin')bindMargin(ctx(),()=>api.render());
 $$('.pairpage .vessel').forEach(el=>{controls$1(el,camera$2(),draw$8);bindPick(el,i=>{api.stop();showSample(i);});});
 for(let el of $$('[data-pair=job],[data-pair=view],[data-pair=slice],[data-pair=scale]')){
   el.onchange=()=>action$a('pa-'+el.dataset.pair,el.value,el,api).catch(()=>toast(L('没有完成切换。','Could not change the selection.')));
 }
 observeSelect();
 $('#pairfile').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';
  try{await openLocal(f,api);}catch(err){toast(L('文件核验失败。请检查格式、单位与区域分离。','Check the file format, units and separation of regions.')+(String(err.message).startsWith('PGPAIR')?' '+err.message.slice(0,80):''));}
 };
 $('#pair-curve').onclick=e=>{const r=e.target.getBoundingClientRect();api.stop();api.setPhase(Math.round((e.clientX-r.left-35)/(r.width-50)*(frames$5()-1)));};
}
async function action$a(k,v,el,api){
 if(k.startsWith('pa-margin-'))return marginAction(k,v,ctx(),api);
 const q=rows();
 if(k==='pa-id')return travel(v,v==='LOCAL'?'local':z$1.job==='local'?'standard':z$1.job,api);
 if(k==='pa-job')return travel(z$1.id,v,api);
 if(k==='pa-check'){api.stop();z$1.tab='diagnostic';await api.render();$('.pairpage .pairdetail')?.scrollIntoView({block:'start'});return}
 if(k==='pa-report'||k==='pa-group'){
  api.stop();draw$8();const {report}=await Promise.resolve().then(function () { return paired_report; });
  if(S.page==='paired')await report(ctx(),fileKey(),notice(),k==='pa-group');return
 }
 if(k==='pa-unfocus'){z$1.focus=-1;z$1.tab='agreement';return api.render()}
 if(k==='pa-scale'){z$1.scale=+v;return api.render()}
 if(k==='pa-slice'){z$1.slice=+v;return api.render()}
 if(k==='pa-dome'){zoomTo(false);return}
 if(k==='pa-face'){if(z$1.mode!=='section'){z$1.mode='section';await api.render();}zoomTo(true);return}
 if(k==='mode'){z$1.mode=v;return api.render()}
 if(k==='pa-open'){api.stop();draw$8();return importDialog()}
 if(k==='pa-browse')return $('#pairfile').click();
 if(k==='pa-remove'){local$1=null;$('#dialog').close();if(!remote())return travel('111','standard',api);return api.render()}
 if(k==='pa-data')return save(fileKey()+'.pgpair',JSON.stringify(active$2.pack));
 if(k==='pa-values')return exportVectors();
 if(k==='pa-csv')return csv(fileKey()+'-phases.csv',phaseRows$1());
 if(k==='pa-how')return guide();
 if(k==='pa-neck'||k==='pa-inlet'){api.stop();api.setPhase(k==='pa-neck'?q.neck_peak:q.inlet_peak);return}
 if(k==='pa-tab'&&v==='sample'&&z$1.focus<0)z$1.focus=shown().find(i=>q.sac.includes(i))??shown()[0];
 const key=k.slice(3);
 if(['arm','view','tab','metric'].includes(key)){
  z$1[key]=v;rec('paired',{id:z$1.id,job:z$1.job,view:z$1.view,arm:z$1.arm});return api.render()
 }
}


function agentReading$a(){
 const q=rows(),a=q.models[z$1.arm],p=q.frames[S.t],v=p[z$1.arm];
 const fmt=(x,u,k=2)=>Number.isFinite(x)?F(x,k)+u:'—';
 const metrics=[[L('时相','Phase'),(S.t+1)+' / '+q.frames.length],[L('当前相 RMSE','Frame RMSE'),fmt(v.rmse_mm_s,' mm/s')],[L('当前相射流夹角','Frame angle'),p.common_angle?fmt(v.angle_deg,'°'):'—'],[L('全周期 RMSE','Cycle RMSE'),fmt(a.rmse_mm_s,' mm/s')],[L('平均夹角','Mean angle'),fmt(a.mean_angle_deg,'°')],[L('入瘤流量 RMSE','Inward flux RMSE'),fmt(a.inward_flux_rmse_ml_s,' mL/s',3)]];
 const roi=L('瘤腔 '+q.n_sac+' 点，截面 '+q.n_neck+' 点。夹角仅使用共同可定义的时相。','The sac contains '+q.n_sac+' samples and the section '+q.n_neck+'. Angles use common valid phases only. ');
 let pointNote='';
 if(z$1.focus>=0&&shown().includes(z$1.focus)){
  const g=active$2.g,i=z$1.focus,u=vecAt(g.ref,g,i,S.t),d=vecAt(q.streams[z$1.arm],g,i,S.t),r=pointDifference(u,d);
  metrics.push([L('选中体素','Voxel ID'),String(g.ids[i])],[L('该点矢量误差','Local vector error'),fmt(1000*r.total,' mm/s')],[L('局部夹角','Local angle'),fmt(r.angle,'°')],[L('局部速率偏差','Local speed bias'),fmt(1000*r.gap,' mm/s')]);
  pointNote=L('局部夹角取两条速度向量的夹角，与截面射流夹角不同。','The local angle compares two vectors at one voxel. The jet angle uses the section. ');
 }
 const note=pointNote+roi+(z$1.job==='extended'?followupLabel()+' ':'')+(remote()?L('同一受试者的上游流量和瘤腔流速来自同次扫描的不同区域。独立重扫和大脑中动脉验证仍缺。','Upstream and sac measurements come from different regions of the same scan. Repeat acquisitions and matched MCA validation are still needed.'):L('本机文件只用于计算当前对照，无法据此确认同人来源。','The local file alone does not establish participant matching.'));
 return {title:remote()?caption$3():L('本地对照','Local comparison')+' · '+label$6(z$1.arm),metrics,note,selectable:true,ready:!!shown().length,refs:['PG42','PG43','PG44','PG45','PG60','PG64',...(z$1.job==='extended'?['PG65']:[])],phase:S.t,frames:q.frames.length,prompt:remote()?L('病例 '+z$1.id+' 参考场敏感性','Case '+z$1.id+' reference sensitivity'):''}

}
function resolveProbe$3(p,t){
 const ids=shown(),{g}=active$2,q=rows();
 if(p.kind==='worst'){
  let i=-1,max=-1;
  for(let j of ids){
   const d=pointDifference(vecAt(g.ref,g,j,t),vecAt(q.streams[z$1.arm],g,j,t)).total;
   if(d>max){max=d;i=j;}
  }
  return i>=0?{i}:{error:L('没有可见体素。','No visible voxel.')}
 }
 const i=ids.find(j=>String(g.ids[j])===String(p.index));
 return i==null?{error:L('请使用当前显示范围内的体素编号。','Use a voxel ID in the displayed subset.')}:{i}
}
function chooseProbe$3(i,api){
 api.stop();z$1.focus=i;
 const el=$('[data-pair=focus]');if(el)el.value=String(i);draw$8();
}

var paired = /*#__PURE__*/Object.freeze({
  __proto__: null,
  action: action$a,
  agentReading: agentReading$a,
  bind: bind$9,
  camera: camera$2,
  caption: caption$3,
  chooseProbe: chooseProbe$3,
  draw: draw$8,
  frames: frames$5,
  resolveProbe: resolveProbe$3,
  setup: setup$a,
  shell: shell$a
});

const link$3=(txt,url)=>btn('goto-'+url,txt,'arrow-up-right','tiny');
const ready$1=()=>D.paired&&!D.paired.quality_control_only;
const deg=(x,showSign=false)=>x==null?'—':(showSign?signed(x):F(x,2))+'°';
function topFinding(){
 if(!ready$1())return L('体模中，替换入口波形后速度误差略降，方向误差略升。原始大脑中动脉队列的入口来自其他受试者。','In the phantom, changing the waveform lowered velocity error slightly and raised angular error. The MCA cohort used transferred waveforms.');
 const z=clinicalText();
 return L('目前不能对大脑中动脉患者下结论。两例其他部位的在体实验中，实测入口相对通用入口的瘤腔矢量误差变化为 '+z+'。负值代表误差降低。',
 'For two non-MCA aneurysms, measured minus generic inflow changed sac vector RMSE by '+z+'. Negative values favor measured inflow. The data cannot establish a benefit in the MCA.')
}
function patientCard(id){
 const r=D.paired.cases[id],a=r.experiments.standard.scores.center,m=a.models;
 const delta=(x,y,k)=>m[x][k]==null||m[y][k]==null?null:m[x][k]-m[y][k];
 const rows=['generic','scaled','measured'].map(k=>`<tr><td>${label$6(k)}</td><td>${F(m[k].rmse_mm_s,2)}</td><td>${deg(m[k].mean_angle_deg)}</td><td>${deg(m[k].angle_at_neck_peak_deg)}</td></tr>`).join('');
 return `<div class="invivo">
 <div class="spread">${cardTitle('scan-line',name$1(id)+' · '+id)}${link$3(L('查看在体对照','Inspect MRI'),'paired?case='+id+'&trial=standard')}</div>
 <div class="inmeta">${F(r.mean_q,3)} mL/s　/　${a.n_sac} ${L('个瘤腔体素','sac voxels')}　/　${r.t} ${L('个时相','phases')}</div>
 <div class="scroll"><table><thead><tr><th>${L('入口','Inflow')}</th><th>RMSE · mm/s</th><th>${L('平均夹角','Mean angle')}</th><th>${L('峰值时夹角','At peak flux')}</th></tr></thead>
 <tbody>${rows}</tbody></table></div>
 <div class="inmetrics">${['generic','scaled'].map(k=>`<div><small>${L('实测 − ','Measured − ')+label$6(k)}</small><b>${signed(delta('measured',k,'rmse_mm_s'))}<i> mm/s</i></b><span>${deg(delta('measured',k,'mean_angle_deg'),true)} ${L('平均夹角','mean angle')}</span></div>`).join('')}</div>
 <p class="fine">${stabilityNote(id)}</p>
 <p class="fine">${L('平均夹角取共同有效的 '+a.common_angles+'/'+a.n_frames+' 帧。实测截面向内通量于第 '+(a.neck_peak+1)+' 帧达峰。','Mean angle uses '+a.common_angles+'/'+a.n_frames+' common frames. Measured section inflow peaked at frame '+(a.neck_peak+1)+'.')}</p>
 </div>`
}
function patientResults(){
 if(!ready$1())return '';
 return `<section class="card pad resect">
 <h2 class="reshead"><span>MRI</span>${L('同一次扫描，分开测量入口与瘤腔','Inlet and sac measurements in the same scan')}</h2>
 <p class="resbody">${L('以各自的上游流量为输入。冻结预测后，在留出的下游位置与 MRI 矢量比较。以下取共同体素中心的基准解。三组入口峰值已对齐，等均值组只调整通用波形的幅度。','Each scan supplies its own upstream flow. Predictions were frozen before comparison with MRI at the held-out locations. These are standard solves at common voxel centers. Peak timing is aligned. The matched-mean arm rescales the generic waveform.')}</p>
 <div class="ivocards">${['111','007'].map(patientCard).join('')}</div>
 <p class="resbody">${limits$2()}</p><div class="row">${link$3(L('比较七种求解设置','Compare seven settings'),'paired?case=111&trial=standard')}
  ${D.paired.exploratory?link$3(L('八周期追加计算','Eight-beat follow-up'),'paired?case=007&trial=extended'):''}
 <a class="btn tiny" href="./data/paired/paired_scores.csv" download>${I('download',15)}${L('逐项误差','All scores')}</a>
 <a class="btn tiny" href="./data/paired/contrasts.csv" download>${I('download',15)}${L('配对差值','Contrasts')}</a>
 <a class="btn tiny" href="./data/paired/margin.csv" download>${I('download',15)}${L('参考敏感性','Reference sensitivity')}</a>
 </div></section>`
}
function physicalResults(){
 if(!D.ptv?.cases?.['111']||!D.ptv.cases['007'])return '';
 return `<section class="card pad resect">
 <h2 class="reshead"><span>PTV</span>${L('同一几何，换一种测量','A second measurement of the same geometry')}</h2>
 <p class="resbody">${L('这里只比较各点的时间平均速度矢量。用严格取样下的基准解，分别在在体 MRI 和实体模型粒子测速中检验换用实测波形后的误差变化。两组入口的平均流量相同。','Compare the time-averaged vectors at matched locations. With mean flow held constant, does measured inflow reduce sac error against both in vivo MRI and particle tracking in the corresponding physical model? The standard four-beat run and strict support are shown.')}</p>
 <div class="ivocards">${['111','007'].map(id=>{
  const g=D.ptv.cases[id],values=['mri','ptv'].map(h=>g.contrasts.find(r=>r.job==='standard'&&r.support==='strict'&&r.baseline==='scaled'&&r.reference===h));
  return `<div class="invivo"><div class="spread">${cardTitle('activity',name$1(id)+' · '+id)}${link$3(L('查看两种测量','Inspect both fields'),'ptv?case='+id+'&vs=scaled')}</div>
  <div class="inmeta">${g.indices.strict[0]} ${L('个共同瘤腔点','shared sac positions')}　/　PTV ${g.frames} ${L('帧','frames')}　/　M − S</div>
  <div class="inmetrics">${values.map(r=>`<div><small>${r.reference.toUpperCase()}　·　ΔRMSE</small><b>${signed(r.rmse_difference_mm_s,3)}<i> mm/s</i></b><span>${signed(r.angle_difference_deg,3)}° ${L('射流角误差变化','change in jet angle error')}</span></div>`).join('')}</div>
  <p class="fine">${values[0].rmse_difference_mm_s*values[1].rmse_difference_mm_s<0?L('换参照后，瘤腔平均场的误差排序反转。','The sac error ranking reverses with the reference.'):L('两种参照下瘤腔误差均较低，角误差变化方向不同。','Sac error decreases against both references. The angle changes have opposite signs.')}</p></div>`}).join('')}</div>
 <p class="resbody">${L('这是查看在体结果后追加的探索性分析。实体模型使用原扫描的边界信息，不增加病例数，也不能替代患者复测。','This exploratory analysis followed the in vivo results. The experiments used scan-informed boundaries and contribute neither additional patients nor repeat patient scans.')}</p>
 </section>`
}
function metrologyResults(){
 const z=D.meter.acquisitions;
 return `<div class="incheck"><div>
 ${cardTitle('activity',L('独立体模的入口测流','Inflow in a second phantom'))}
 <p class="resbody">${L('同一颈内动脉体模设计的三次技术采集。对照设定值 4.5 mL/s。第二套实验根据连通性和流向更正入口位置。','Three technical acquisitions used one ICA phantom design with a nominal 4.5 mL/s. Geometry and flow signs led to a post hoc inlet correction in the second setup.')}</p>
 ${link$3(L('检查管段、波形和阈值','Review tubes, waves and masks'),'bench?meter')}</div>
 <div>${['17','80','120'].map(k=>{const a=z[k],v=a.means['50'];return `<div class="mline"><span>E${a.setup} / ${a.venc} cm/s</span><div><span style="width:${100*v/D.meter.nominal}%"></span></div><b>${F(v,3)} mL/s</b></div>`}).join('')}
 <p class="fine">${L('50% 阈值，扣除静态背景。右端标记为公开设定值。','50% mask with gel subtraction. The right tick marks the nominal setting.')}</p></div></div>`
}

const ids=['015','016','023','038','051','025','044','049','024'];
const cells=['12','15','22','25'];
const st$1={case:'049',metric:'vertex_mm_s'};
const sign$2=x=>Math.abs(x)<.005?'≈0':(x>0?'+':'−')+F(Math.abs(x),2);
const magnitude=x=>x<.005?'&lt;0.005':F(x,2);
const cases=()=>[['median5',L('前五例中位数','Median of first five')],...ids.map(k=>[k,k])];
const endpoints=()=>[['vertex_mm_s',L('速度 · 顶点','Velocity · vertices')],['integrated_mm_s',L('速度 · 体积分','Velocity · integral')],['jet_deg',L('射流角','Jet angle')]];
const download=(txt,name)=>'<a class="btn tiny" download href="./data/tests/cross_'+name+'.csv">'+I('download',14)+txt+'</a>';
const selection=(name,options)=>'<select aria-label="'+L('选择几何','Select geometry')+'" id="cxpick">'+options.map(([k,v])=>'<option value="'+k+'" '+(name===k?'selected':'')+'>'+v+'</option>').join('')+'</select>';
function annotation(id){
 if(id==='median5')return L('先计算各例配对差，再取五例中位数。表中各方法的中位数相减不一定等于图中差值。','Each column is a median across the five geometries. The median paired difference can differ from the difference of medians.');
 if(ids.slice(0,5).includes(id))return L('两出口 · 训练时整例留出。用于评价的几何没有参与该轮拟合。','Two outlets. This geometry was withheld from fitting in its fold.');
 if(id==='025')return L('三出口 · 单独评价。模型仅用前五例两出口几何训练。','Three outlets. Scored separately with a model fitted to the first five geometries.');
 return id==='024'?L('放宽纳入 · 血管连通性条件有调整。与严格筛查几何分开解读。','Relaxed inclusion. Connectivity criteria differed from the strict screen.'):L('严格纳入 · 两个入口的预测均在仿真前固定。','Strict transfer. Both predictions were fixed before the simulations.');
}
function summary$1(z,model,metric){
 const d=z.contrasts[model][metric];
 const val=cells.map(c=>d['delta_'+c]);
 const a=val[0]*val[2]<0,b=val[1]*val[3]<0;
 const beats=val[0]*val[1]<0||val[2]*val[3]<0;
 return {val,a,b,beats,p:d.interaction,unit:metric==='jet_deg'?'°':'mm/s'};
}
function explanation(s){
 const v=s.a&&s.b?L('换阶次后，两周期排名均反转','Changing degree reverses the ranking at both beats'):
 s.a?L('换阶次后，第二周期排名反转','Changing degree reverses the ranking at beat 2'):
 s.b?L('换阶次后，第五周期排名反转','Changing degree reverses the ranking at beat 5'):
 L('换阶次后，排名未反转','Changing degree preserves the ranking');
 return '<h3>'+v+'</h3><p>'+ (s.beats?L('固定阶次后，改变周期数也可见排名反转。','Changing duration also reverses the ranking at a fixed degree.'):L('固定阶次后，改变周期数没有反转排名。','Changing duration alone does not reverse the ranking.'))+'</p>';
}
function crossed(){
 const z=D.results.factorial;
 if(!z)return '';
 const i=st$1.case,k=st$1.metric,s=summary$1(z,i,k),v=s.val;
 const range=Math.max(...v.map(Math.abs),.01)*1.06;
 const row=(a,n)=>{const w=50*Math.abs(a)/range;
   return `<div class="cxbar"><span>P${cells[n][0]} · ${L('第 '+cells[n][1]+' 拍','beat '+cells[n][1])}</span><i><em style="width:${w}%;left:${a<0?50-w:50}%;background:var(--${a<0?'teal':'warm'})"></em></i><b>${sign$2(a)}</b></div>`};
 const distance=z.distances[i][k];
 const desc=i==='median5'?L('各例的配对差值取中位数','Median of paired differences'):L('每例平均两个入口','Averages over both inlets');
 return `<section class="card pad resect" id="crossorder">
 <h2 class="reshead"><span>05</span>${L('阶次和周期，哪个改变了结论？','Does the ranking depend on degree or duration?')}</h2>
 <p class="resbody">${L('每次评分都用同一组预测。只改变参照解的速度单元阶次（P1 或 P2）和仿真结束周期（第 2 或第 5 拍）。观察到 049 的反转后追加此检验。','The predictions stay fixed. The simulation reference varies by velocity degree (P1 or P2) and final beat (2 or 5). This analysis followed the initial reversal in 049.')}</p>
 <div class="spread gap"><label class="row">${L('几何','Geometry')} ${selection(i,cases())}</label>${group('cxmetric',endpoints(),k,L('评分方法','Scoring rule'),'small')}</div>
 <div class="rpair cxpair" aria-live="polite"><div>${cardTitle('network',L('物理学习 − Oseen 基线','Physics model − Oseen baseline')+' · '+s.unit)}
 <div class="cxbars">${v.map(row).join('')}</div>
 <div class="cxlegend"><span>${L('← 学习后误差更小','← Lower with learning')}</span><span>${L('基线误差更小 →','Lower at baseline →')}</span></div>
 <p class="fine gap-sm">${desc}　·　${annotation(i)}</p></div>
 <div class="cxnote">${explanation(s)}
 <div class="scroll"><table><thead><tr><th>${s.unit}</th><th>Oseen</th><th>${L('纯监督','Supervised')}</th><th>${L('弱形式','Weak loss')}</th></tr></thead>
 <tbody>${cells.map(c=>'<tr><td>P'+c[0]+' · '+c[1]+'</td>'+['oseen','data','weak'].map(m=>'<td>'+F(z.by_case[i][k][c][m],2)+'</td>').join('')+'</tr>').join('')}</tbody></table></div></div></div>
 <details class="rrefs"><summary>${L('两种参照解本身相差多少？','How different are the reference fields?')} · ${s.unit}</summary>
 <div class="scroll"><table><thead><tr><th>${L('固定条件','Held fixed')}</th><th>${L('比较对象','Comparison')}</th><th>${L('参照场差距','Distance')} · ${s.unit}</th></tr></thead><tbody>
 ${[['degree_2',L('第 2 拍','Beat 2'),'P1 ↔ P2'],['degree_5',L('第 5 拍','Beat 5'),'P1 ↔ P2'],['duration_P1','P1',L('第 2 ↔ 5 拍','Beat 2 ↔ 5')],['duration_P2','P2',L('第 2 ↔ 5 拍','Beat 2 ↔ 5')]].map(([a,b,c])=>'<tr><td>'+b+'</td><td>'+c+'</td><td>'+magnitude(distance[a])+'</td></tr>').join('')}
 </tbody></table></div>
 <p class="fine">${L('速度按壁面闭合的瘤囊计算。顶点评分使用体积权重，体积分还纳入 P2 边中点。角度为同相位射流的夹角。单元阶次也会改变数值稳定化，模拟时长不保证周期稳定。','Velocity is evaluated in the wall-bounded sac. Vertex scores use volume weights. Volume integration includes P2 edge values. Angles compare phase-matched jets. Degree may also affect stabilization. Duration does not establish periodicity.')}</p>
 </details>
 <div class="row gap">${download(L('逐入口评分','Scores by inflow'),'scores')}${download(L('配对差值','Paired differences'),'contrasts')}${download(L('参照场距离','Reference distances'),'reference_distances')}</div>
 </section>`;
}
function bindCross(){
 const el=document.querySelector('#cxpick');
 if(el)el.onchange=()=>{st$1.case=el.value;refresh$2('cxpick');};
}
function refresh$2(control){
 const el=document.querySelector('#crossorder');
 if(!el)return;
 const expanded=el.querySelector('details').open;
 el.outerHTML=crossed();
 bindCross();
 const n=document.querySelector('#crossorder');
 n.querySelector('details').open=expanded;
 n.querySelector(control==='cxpick'?'#cxpick':'button[aria-pressed="true"]').focus({preventScroll:true});
}
function setCrossMetric(name){
 if(endpoints().some(m=>m[0]===name)){st$1.metric=name;refresh$2('metric');}
}

const X={mesh:'F',phase:3,ref:'p2',phi:0,theta:0,mode:'both',group:'all',fold:'scaled',inflow:'mean',roster:'sub-08',figure:1};
let points$1;
async function setup$9(){
 await Promise.all([evidence$1(dependencies('results')),...['mca','results','donors','p2_dt','p2_long','p1'].map(x=>data(x))]);
 if(!points$1){
   const x=parseArray(D.mca.x),s=parseArray(D.mca.sac,Uint8Array);
   const center=Array.from({length:3},(_,k)=>avg$1(Array.from(x).filter((_,j)=>j%3===k)));
   points$1=Array.from(s,(v,i)=>[x[3*i]-center[0],x[3*i+1]-center[1],x[3*i+2]-center[2],v]);
 }
}
const down=(txt,name)=>'<a class="btn tiny" download href="./data/'+name+'">'+I('download',14)+txt+'</a>';
const jump=(name,key,g='arrow-right')=>btn('goto-'+key,name,g,'tiny');
const sign$1=(x,k=3)=>(x>0?'+':'')+F(x,k);
const head$1=(n,t)=>'<h2 class="reshead"><span>'+n+'</span>'+t+'</h2>';
const body=t=>'<p class="resbody">'+t+'</p>';
function hero(){
 return `<section class="rintro"><div class="rtext"><div class="rcap">PULSEGUARD　/　${L('研究结果','STUDY RESULTS')}</div>
 <h1>${L('加入上游 MRI，<br>射流预测会更准吗？','Does upstream MRI improve predictions of the aneurysm jet?')}</h1>
 <p>${topFinding()}</p>
 <div class="row">${jump(L('查看在体对照','Inspect in vivo MRI'),'paired','scan-line')}${jump(L('实体体模','Phantom'),'bench','activity')}${jump(L('探索流场','Explore the flow'),'flow','wind')}</div></div>
 <div class="rvisual"><canvas tabindex="0" id="rcloud" aria-label="${L('拖动或使用方向键旋转 023 血管点云','Drag or use arrows to rotate vascular points for case 023')}"></canvas><span>SUB-023　/　${F(points$1.length,0)} ${L('个网格顶点','mesh vertices')}</span><small>${I('move',14)} ${L('拖动旋转','Drag to rotate')}</small></div></section>`
}
function timing(){
 D.results.phase.filter(x=>x.mesh===X.mesh);
 return `<section class="card pad resect">${head$1('01',L('一个实验里的两种入口','Two inlets in one experiment'))}
 ${body(L('7.92 秒是放大的颈内动脉体模周期。两条入口已对齐流量均值和峰值时相，比较的是波形形状。流量来自近端 21 个切面，评价使用未参与输入的 151,870 个远端位置。','The enlarged ICA phantom used a 7.92 s period. Both waveforms share a mean and peak time estimated from 21 upstream slices. We compared their remaining shape using 151,870 held-out distal locations.'))}
 <div class="rpair"><div class="rtiming"><div class="spread">${cardTitle('clock-3',L('时间对齐敏感性','Sensitivity to timing'))}${group('rmesh',[['M','M'],['F','F']],X.mesh,L('网格','Mesh'),'small')}</div>
 <div id="rvalues" aria-live="polite"></div>
 <div class="rplot"><canvas id="rtime" aria-label="${L('时间偏移下的误差差值','Error differences under time offsets')}"></canvas></div>
 <div class="rslider"><span>−1</span><input aria-label="${L('统一偏移帧数','Common offset in frames')}" type="range" min="0" max="6" step="1" value="${X.phase}" id="rslider"><span>+1</span>${btn('rzero',L('复位','Reset'),'rotate-ccw','tiny')}</div>
 <p class="fine">${L('MRI 减通用，负值有利于 MRI。两组预测同步平移，分数帧作线性插值。零帧为主分析。','MRI minus generic. Negative values favour MRI. Both predictions move together, with linear interpolation between frames. Zero is the primary analysis.')}</p></div>
 <div class="rtable">${cardTitle('table',L('入口与数值设置','Inflow and solver settings'))}
 <div class="scroll"><table><thead><tr><th>${L('设置','Setting')} · ${X.mesh}</th><th>Δ mm/s</th><th>Δ °</th></tr></thead>
 <tbody>${D.results.stress.filter(q=>q.model===X.mesh).map(q=>'<tr><td>'+({pair:L('抛物线 · 7.92 s','Parabolic · 7.92 s'),uniform:L('均匀 · 7.92 s','Uniform · 7.92 s'),period:L('抛物线 · 8.25 s','Parabolic · 8.25 s'),spatial:L('MRI 空间剖面','MRI profile'),meter:L('流量计均值','Meter mean'),halfdt:L('每拍 256 步','256 steps / beat')})[q.trial]+'</td><td>'+sign$1(q.dv)+'</td><td>'+sign$1(q.da)+'</td></tr>').join('')}</tbody></table></div>
 ${body(L('网格 F 比 M 更密。以 F 为例，两条入口下远端速度的均方根误差都约为 41 mm/s，差值对帧对齐敏感。角度在 x = 32.1 mm 切面测量。','F has finer sampling than M. Distal vector RMSE on F is about 41 mm/s for either waveform. The small difference is sensitive to registration. Angles use the plane at x = 32.1 mm.'))}
 ${body(L('8.25 秒是流量计记录窗。除注明外，按 7.92 秒、每拍 128 步求解。各行给出实测波形减通用波形的误差差值。','8.25 s is the meter recording window. The default is 128 steps over 7.92 s. Each row gives the MRI-minus-generic change in error.'))}
 <div class="row">${down(L('逐项对照','Contrast table'),'tests/bench_summary.csv')}${down(L('时间偏移','Offsets'),'tests/phase_sensitivity.csv')}${down(L('截面分量','Section support'),'tests/components.csv')}</div></div></div>${D.meter?metrologyResults():''}</section>`
}
function duration(){
 const cycles=D.results.cycles.filter(z=>z.trace==='general'&&z.cycle>1);
 const row=(label,k,unit)=>'<tr><td>'+label+'</td>'+cycles.map(q=>'<td>'+F(q[k],2)+unit+'</td>').join('')+'</tr>';
 return `<section class="card pad resect">${head$1('02',L('同一血管的截面与周期','Section and run length on the same vessel'))}
 ${body(L('023 例通用入口下，速度二阶解的贴壁残差较小，但周期首尾速度差仍反复变化。各周期使用相同网格、11.2 ms 步长和 20 个求值时相。','In case 023 under generic inflow, the attached residual stays low while the endpoint mismatch fluctuates. The P2 runs use one mesh, 11.2 ms steps and 20 phases per beat.'))}
 <div class="scroll"><table><thead><tr><th>${L('周期','Beat')}</th>${cycles.map(z=>'<th>'+z.cycle+'</th>').join('')}</tr></thead><tbody>
 ${row(L('首尾速度差','Endpoints'),'endpoint_pct','%')}${row(L('平均贴壁残差','Attached residual'),'mean_residual_pct','%')}${row(L('两入口平均夹角','Angle across inlets'),'between_traces_deg','°')}</tbody></table></div>
 <div class="row gap">${btn('ropen',L('打开第 8 周期','Open beat 8'),'wind','tiny','data-v="p2_eight"')}${btn('counter',L('为什么会漏流','Why flow is missed'),'slice','tiny')}${jump(L('40 处病变','40 lesions'),'cohort')}${down(L('完整周期数据','Beat history'),'tests/periods.csv')}${down(L('数值敏感性','Numerical tests'),'tests/contrasts.csv')}</div></section>`
}
const modelNames=()=>({Oseen_Oseen:L('Oseen 基线','Oseen baseline'),Oseen_data:L('Oseen + 数据','Oseen + data'),Oseen_weak:L('Oseen + 物理','Oseen + physics'),Stokes_Stokes:L('Stokes 基线','Stokes baseline'),Stokes_data:L('Stokes + 数据','Stokes + data'),Stokes_weak:L('Stokes + 物理','Stokes + physics'),P1:L('P1 仿真','P1 simulation')});
function method(){
 const names=modelNames();
 const result=D.results.models,max=270;
 return `<section class="card pad resect">${head$1('03',L('换一个仿真参照，模型怎么变？','What changes with the simulation reference?'))}
 <div class="rpair"><div><div class="spread">${cardTitle('network',L('整例留出','Held-out geometries'))}${group('rref',[['p1','P1 · 2'],['p2','P2 · 5']],X.ref,L('速度阶次与周期','Degree and beat'),'small')}</div>
 <div id="rmodelgrid"><div class="rbar"><span>${L('方法','Method')}</span><span></span><b>mm/s</b><b>°</b></div>
 ${Object.entries(names).map(([k,v])=>{let [u,a]=result[k][X.ref];return `<div class="rbar"><span>${v}</span><i><em style="width:${F(100*u/max,4)}%;background:var(--${k==='P1'?'muted':k.startsWith('Oseen')?'teal':'brand'})"></em></i><b>${F(u,1)}</b><b>${F(a,2)}</b></div>`}).join('')}</div></div>
 <div>${body(L('每行给出五个双出口几何的中位数。每例先平均两条波形的误差，学习模型先对三个随机种子的预测取平均。条形表示瘤内矢量均方根误差，末列为平均射流方向误差。','Rows show median performance over five two-outlet geometries. We averaged the fields from three seeds before scoring, then averaged errors over two inlets per case. Bars show sac vector RMSE. The last column gives jet angular error.'))}
 ${body(L('P1 参考来自第 2 周期，用于训练。P2 参考来自第 5 周期。两次比较同时改变了速度阶次和计算时长。Oseen 是查看首轮误差后的探索性改进。','P1 uses beat 2 and provides the training labels. P2 uses beat 5. Both degree and run length change. The exploratory Oseen revision used earlier error results.'))}
 <div class="row">${jump(L('运行预测','Run a prediction'),'fold','network')}${down(L('高阶对照','P2 comparisons'),'tests/degree_check.csv')}</div></div></div></section>`
}


function transfer(){
 const d=D.results,full=d.transferP1&&d.transfer;
 if(!full)return '';
 const ed=[['P1 · 2',d.transferP1],['P2 · 5',d.transfer]];
 const get=v=>X.inflow==='mean'?v:v.by_trace[X.inflow];
 const rows=['044','049','024'].flatMap(id=>ed.map(([lab,z],j)=>{
   const g=z[id],a=get(g.oseen_none),b=get(g.weak_ensemble_none);
   const diff=b.sac_rmse_mm_s-a.sac_rmse_mm_s,dir=b.jet_error_deg-a.jet_error_deg;
   const out=x=>x<0?'var(--teal)':'var(--ink)';
   return `<tr><td>${j?'':btn('rgeom',id,'wind','tiny','data-v="'+id+'"')}</td><td>${lab}</td><td>${F(a.sac_rmse_mm_s,2)} → ${F(b.sac_rmse_mm_s,2)}</td><td style="color:${out(diff)}">${sign$1(diff,2)}</td><td>${F(a.jet_error_deg,2)} → ${F(b.jet_error_deg,2)}</td><td style="color:${out(dir)}">${sign$1(dir,2)}</td></tr>`
 })).join('');
 const elapsed=Object.entries(d.timing.geometry);
 const range=elapsed.map(([,v])=>v.model[1]);
 return `<section class="card pad resect">${head$1('04',L('同一组预测，两套仿真参照','Two references for the same predictions'))}
 <div class="spread gap">${cardTitle('network',L('冻结模型后的三例检验','Three tests after freezing the model'))}${group('rinflow',[['mean',L('两入口平均','Mean')],['general',L('通用波形','Generic')],['measured','MRI · sub-02']],X.inflow,L('入口','Inflow'),'small')}</div>
 ${body(L('每行从 Oseen 基线指向加入弱形式物理损失的学习模型。负差值表示误差降低。044 和 049 通过严格筛查，024 仅满足放宽条件。点击编号可检查对应的高阶解。','Each row runs from the Oseen baseline to the learned model with a weak physics loss. A negative difference indicates lower error. Cases 044 and 049 met the strict screen. Case 024 met the relaxed criterion only. Open a case to inspect its P2 solution.'))}
 <div class="scroll"><table><thead><tr><th>${L('几何','Case')}</th><th>${L('参照 · 周期','Ref · beat')}</th><th>${L('瘤内误差','Sac RMSE')} (mm/s)</th><th>Δ mm/s</th><th>${L('射流角误差','Jet error')} (°)</th><th>Δ °</th></tr></thead><tbody>${rows}</tbody></table></div>
 ${body(L('取两入口平均后，049 在 P1 参照下的速度优势到了 P2 参照下发生反转。三例在 P2 下的瘤内速度误差均升高，049 和 024 的方向误差仍有所降低。','Averaged across both inlets, the velocity benefit in 049 reverses with the P2 reference. All three sac errors increase on P2, while angular errors still fall in 049 and 024.'))}
 <div class="row">${down('P1 · CSV','tests/primary.csv')}${down('P2 · CSV','tests/high.csv')}${jump(L('比较预测','Compare predictions'),'fold','network')}</div>
 <details class="rrefs"><summary>${L('模型推理时间','Inference time')} · ${F(Math.min(...range),1)}–${F(Math.max(...range),1)} ms</summary>
 ${body(L('各几何执行 42 次，在单线程 JavaScript 中完成 3 个种子、20 个时相的推理。表中为中位数与四分位区间。同期有 COMSOL 任务。计时不含读取、几何准备、生成物理基线、训练及仿真。','For each geometry 42 single-threaded JavaScript runs covered three seeds and 20 phases. Values give the median and quartiles. COMSOL ran concurrently. Timings exclude file access, geometry processing, baseline construction, training and simulation.'))}
 <div class="scroll"><table><thead><tr><th>${L('几何','Case')}</th><th>${L('点数','Points')}</th><th>${L('推理','Inference')} (ms)</th><th>${L('积分与评分','Integration and scoring')} (ms)</th></tr></thead><tbody>${elapsed.map(([id,v])=>'<tr><td>'+id+'</td><td>'+v.n+'</td>'+[v.model,v.readout].map(q=>'<td>'+F(q[1],2)+' ('+F(q[0],2)+' – '+F(q[2],2)+')</td>').join('')+'</tr>').join('')}</tbody></table></div>
 <div class="row gap">${down(L('全部计时','All timings'),'tests/runtime.csv')}<span class="fine">${ea(d.timing.cpu)} · Node.js ${ea(d.timing.node)}</span></div></details></section>`
}
function additional(){
 const z=D.donors.results;
 ({scaled:L('逐相比例缩放','Phase-wise scaling'),generic:L('通用输入','Generic input'),oseen:L('Oseen 基线','Oseen baseline'),data:L('监督学习','Data only'),generic_p1:L('通用输入的 P1 解','Generic P1 solution')});
 const r=D.donors.rows.filter(q=>q.eligible);
 const table=z.all?['sac_rmse_mm_s','jet_error_deg'].map((key,k)=>{
   const q=z[X.group][X.mode][key],v=q.weak_minus_scaled;
   return `<tr><td>${k?L('角度 (°)','Angle (°)'):L('速度 (mm/s)','Velocity (mm/s)')}</td><td>${F(q.weak.mean,3)}</td><td>${F(q.scaled.mean,3)}</td><td>${sign$1(v.mean)}</td><td>${v.ci?v.ci.map(w=>F(w,3)).join(' … '):'—'}</td><td>${v.lower} / ${v.n}</td></tr>`
 }).join(''):'';
 return `<section class="card pad resect">${head$1(D.results.factorial?'06':'05',L('换用另一位志愿者的波形','Testing another volunteer’s waveform'))}
 ${body(L('固定两例从未用于拟合的血管和模型权重，将 16 条新波形分别移植到 044、049。逐相缩放是把通用预测乘以各时相流量比。比较对象是同波形下的 COMSOL，并无对应患者实测。','With weights and two unseen geometries fixed, 16 new waveforms were transferred to cases 044 and 049. Scaling multiplies the generic prediction by the flow ratio at each phase. The comparison target is a matched COMSOL simulation. No corresponding patient flow was measured.'))}
 ${z.all?`<div class="spread gap">${group('rgroup',[['all',L('全部 16 人','All 16')],['stable',L('未标记 4 人','Unflagged 4')]],X.group,L('测流范围','Donor subset'),'small')}${group('rwhich',[['both',L('两例平均','Mean')],['044','044'],['049','049']],X.mode,L('几何','Geometry'),'small')}</div>
 <div class="scroll"><table><thead><tr><th>${L('平均误差','Mean error')}</th><th>${L('点云 + 物理','Point + physics')}</th><th>${L('逐相缩放','Scaled')}</th><th>Δ</th><th>${L('差值 95% 区间','95% interval for Δ')}</th><th>${L('误差降低','Improved')}</th></tr></thead><tbody>${table}</tbody></table></div>
 <p class="fine gap-sm">${L('Δ 为点云模型减去逐相缩放。合并两例时，先在每位志愿者内平均。按供者重采样 10,000 次。未标记者仅 4 人，不计算区间。','Δ is model minus scaling. The combined estimate averages both cases per donor. Intervals use 10,000 donor resamples. No interval is shown for four donors.')}</p>`:''}
 <div class="row gap"><label class="row">${L('选择输入','Choose inflow')}<select id="r-donor">${r.map(q=>`<option value="${q.source}" ${q.source===X.roster?'selected':''}>${q.source} · ${F(q.mean,2)} mL/s${q.review?' *':''}</option>`).join('')}</select></label>
 ${['044','049'].map(id=>btn('rdonor','SUB-'+id,'play','tiny','data-v="'+id+'"')).join('')}${jump(L('测流复核','Review flow MRI'),'image?mri','scan-line')}${z.all?down(L('全部评分','All scores'),'wave/scores.csv'):''}</div>
 <p class="fine gap-sm">${L('* 对截面位置或阈值敏感。选择编号可在当前浏览器重算并查看逐点流场。','* Sensitive to plane or threshold. Select a case to recompute the pointwise field in this browser.')}</p></section>`
}
function reading(){
 const refs=Object.values(D.results.literature);
 const figures=[['Fig1','界面定义','Sections'],['Fig2','几何队列','Cohort'],['Fig3','外部 CTA','External CTA'],['Fig4','数值检查','Numerics'],['Fig5','点云比较','Predictions'],['Fig6','体模实测','Phantom'],['S1Fig','九例影像','Angiograms'],['S2Fig','敏感性','Sensitivity'],['S3Fig','迁移检验','Transfer']];
 if(D.results.factorial)figures.push(['S4Fig','阶次与周期','Degree and duration']);
 figures.push(['S5Fig','测流复核','Inlet metrology']);
 if(D.paired&&!D.paired.quality_control_only){figures.splice(6,0,['Fig7','在体测量','In vivo MRI']);figures.push(['S6Fig','在体敏感性','In vivo sensitivity'],['S7Fig','粒子测速','Particle tracking']);}
 return `<section class="card pad resect">${head$1(D.results.factorial?'07':'06',L('图表与方法来源','Figures and methods'))}<div class="rfigs">${figures.map(([n,zh,en],j)=>`<a href="./data/fig/${S.en?'en':'zh'}/${n}.pdf" target="_blank" rel="noopener"><img loading="lazy" alt="${L(zh,en)}" src="./data/fig/${S.en?'en':'zh'}/${n}.png"><span>${n.startsWith('Fig')?'0'+n.slice(3):n.slice(0,-3)}　${L(zh,en)} ${I('arrow-up-right',14)}</span></a>`).join('')}</div>
 <details class="rrefs"><summary>${L('方法与数据引用','Methods and data sources')} · ${refs.length}</summary>
 <ol>${refs.map(z=>`<li>${link$4(z.url,z.title)}<div>${ea(z.citeauthors)} · ${ea(z.source)} · ${ea(z.year)}</div></li>`).join('')}</ol></details></section>`
}
function shell$9(){
 return notice$1('results')+'<article class="rstudy">'+hero()+patientResults()+physicalResults()+timing()+duration()+method()+transfer()+crossed()+additional()+reading()+'</article>'
}
function cloud(){
 const el=$('#rcloud'),cv=el&&canvas(el);if(!cv)return;
 const {g,w,h}=cv;
 const t=X.phi,k=X.theta,c=Math.cos(t),s=Math.sin(t),p=Math.cos(k),q=Math.sin(k);
 const v=points$1.map(([x,y,z,r])=>{
    const i=x*.145+y*.531-z*.835,j=x*-0.05+y*.84+z*.54,l=.988*x-.037*y+.15*z;
    const a=c*i+s*l,b=-s*i+c*l;
    return [a,p*j-q*b,p*b+q*j,r]
 }).sort((a,b)=>a[2]-b[2]);
 const coord=k=>{let a=v.map(o=>o[k]);return [Math.min(...a),Math.max(...a)]},[x0,x1]=coord(0),[y0,y1]=coord(1),[z0,z1]=coord(2);
 const at=Math.min(.88*w/(x1-x0),.84*h/(y1-y0));
 g.save();g.globalCompositeOperation='lighter';
 for(const [x,y,z,f] of v){
  const pos=(z-z0)/(z1-z0),r=(.45+.85*pos)*Math.max(.8,Math.min(1.5,w/375));
  g.fillStyle=f?'rgba(185,72,111,'+(.37+.52*pos)+')':'rgba(88,201,243,'+(.18+.58*pos)+')';
  g.beginPath();g.arc(w*.5+(x-(x0+x1)*.5)*at,h*.5-(y-(y0+y1)*.5)*at,r,0,2*Math.PI);g.fill();
 }
 g.restore();
}
function timingPlot(){
 const rows=D.results.phase.filter(q=>q.mesh===X.mesh),selected=rows[X.phase];
 const met=(label,t,u)=>'<div><small>'+label+'</small><strong>'+t+'</strong> '+u+'</div>';
 $('#rvalues').innerHTML=met(L('时间偏移','Offset'),sign$1(selected.offset_frames,2),L('帧','frames'))+met('Δ RMSE',sign$1(selected.vector_mm_s),'mm/s')+met(L('Δ 夹角','Δ angle'),sign$1(selected['angle_32.1']),'°');
 const el=$('#rtime'),cv=canvas(el);if(!cv)return;const {g,w,h}=cv;
 const css=getComputedStyle(el),col=x=>css.getPropertyValue(x).trim(),r=45,span=w-r-14;
 const x=j=>r+span*(rows[j].offset_frames+1)/2;
 g.font='11px Segoe UI, Microsoft YaHei, sans-serif';
 for(let [n,metric,name] of [[0,'vector_mm_s','--brand'],[1,'angle_32.1','--teal']]){
  const top=n*(h-23)/2+12,H=(h-23)/2-24,range=n?[.065,-0.015]:[.03,-0.08];
  const y=v=>top+H*(range[0]-v)/(range[0]-range[1]);
  g.strokeStyle=col('--line');g.lineWidth=1;
  g.textAlign='right';g.fillStyle=col('--muted');
  for(let val of (n?[.06,0]:[0,-0.08])){
    g.beginPath();g.strokeStyle=col(val?'--line':'--muted');g.lineWidth=val?.8:1.2;g.moveTo(r,y(val));g.lineTo(w-12,y(val));g.stroke();
    g.fillText(val?F(val,2):'0',r-8,y(val)+3);
  }
  g.textAlign='center';g.fillStyle=col(name);g.fillText(n?'°':'mm/s',r*.38,top+(n?H*.42:1));
  g.strokeStyle=col('--muted');g.setLineDash([3,4]);g.beginPath();g.moveTo(x(X.phase),top-3);g.lineTo(x(X.phase),top+H+4);g.stroke();g.setLineDash([]);
  g.strokeStyle=g.fillStyle=col(name);g.beginPath();g.lineWidth=2;
  rows.forEach((q,j)=>g[j?'lineTo':'moveTo'](x(j),y(q[metric])));g.stroke();
  rows.forEach((q,j)=>{
     const a=x(j),b=y(q[metric]),d=X.phase===j?5:3.45;
     g.beginPath();if(n===0)g.arc(a,b,d,0,2*Math.PI);else g.rect(a-d,b-d,d*2,d*2);g.fill();
     g.strokeStyle=col('--card');g.lineWidth=1;g.stroke();
     if(n){g.save();g.fillStyle=col('--soft');g.fillText(String(q.offset_frames),x(j),h-4);g.restore();}
  });
 }
}
function draw$7(){if(!$('#rcloud'))return;cloud();timingPlot();}
function bind$8(){
 bindCross();
 const el=$('#rcloud');let drag=null;
 el.onpointerdown=e=>{drag=[e.clientX,e.clientY];el.setPointerCapture(e.pointerId);};
 el.onlostpointercapture=()=>drag=null;
 el.onpointermove=e=>{if(!drag)return;X.phi+=(e.clientX-drag[0])*.009;X.theta+=(e.clientY-drag[1])*.009;drag=[e.clientX,e.clientY];cloud();};
 el.onkeydown=e=>{let k=e.key;if(/^Arrow/.test(k)){e.preventDefault();X.phi+=(+(k==='ArrowRight')-(k==='ArrowLeft'))*.15;X.theta+=(+(k==='ArrowDown')-(k==='ArrowUp'))*.15;cloud();}};
 $('#rslider').oninput=e=>{X.phase=+e.target.value;timingPlot();};
 $('#rtime').onclick=e=>{const b=e.target.getBoundingClientRect();X.phase=[-1,-0.5,-0.25,0,.25,.5,1].map(x=>Math.abs(x-((e.clientX-b.left-45)*2/(b.width-59)-1))).reduce((best,q,i,a)=>q<a[best]?i:best,0);$('#rslider').value=X.phase;timingPlot();};
 $('#r-donor').onchange=e=>X.roster=e.target.value;
}
async function action$9(k,v,el,api){
 if(k==='cxmetric')return setCrossMetric(v);
 if(k==='rzero'){X.phase=3;$('#rslider').value=3;timingPlot();return}
 if(k==='rgeom'){switchAnatomy(v,v+'_p2');S.k=X.inflow==='general'?0:1;S.dual=X.inflow==='mean';return api.go('flow')}
 const map={rinflow:'inflow',rmesh:'mesh',rref:'ref',rgroup:'group',rwhich:'mode'};
 if(map[k]){X[map[k]]=v;return api.render()}
 if(k==='ropen'){switchAnatomy('023',v);return api.go('flow')}
 if(k==='rdonor'){
   const z=D.donors.rows.find(q=>q.source===X.roster&&q.eligible);
   if(!z)return;
   switchAnatomy(v);S.foldRequest={model:'oc_weak',cut:'none',source:'section',q:z.q12,section:{trace:z.source,plane:z.center_i,cut:.3,warnings:z.review?z.review.split(','):[],rr:896,seed:z.seeds[1]}};
   return api.go('fold')
 }
}


function agentReading$9(){
 const p=D.results.phase.filter(x=>x.mesh===X.mesh)[X.phase];
 const metrics=[[L('时间偏移','Time offset'),sign$1(p.offset_frames,2)+L(' 帧',' frames')],['Δ RMSE',sign$1(p.vector_mm_s)+' mm/s'],[L('Δ 平均夹角','Δ mean angle'),sign$1(p['angle_32.1'])+'°']];
 return {title:'DRUM · '+X.mesh+' · 32.1 mm',metrics,refs:['PG23','PG33'],note:L('读取时间偏移图中当前选择的行。差值为实测入口减通用入口，负值表示对应误差较小。角度与速度的增减方向可能不同。此处仅比较实体体模。','These are the current values in the timing plot. Differences are measured minus generic inflow. Negative values indicate smaller errors. Speed and angle can change in different directions. This comparison uses the phantom only.')}

}

var results$1 = /*#__PURE__*/Object.freeze({
  __proto__: null,
  action: action$9,
  agentReading: agentReading$9,
  bind: bind$8,
  draw: draw$7,
  setup: setup$9,
  shell: shell$9
});

// Source-linked traces. Do not send a patient trace to a network trained on PG-01.
const idealHash='4c980848d59703775da125300a6ab91619bdd3ea69a6103c9ab323e6a8411d64';
const names$2={
 general:['通用','Generic'],generic:['通用 G','Generic G'],measured:['上游实测 M','Upstream M'],
 donor:['外部 MRI','Donor MRI'],scaled:['等均值通用 S','Scaled generic S'],matched:['等均值 MRI','Scaled MRI']
};
const checks$1={
 segmentation:{applies:'TOF label check only',rule:'components == 1 && contact_voxels > 0 && !truncated',source:'image.js · qcView / volume.js · maskQC',refs:['PG06','PG24']},
 mri:{applies:'PG-01 transfer only',rule:'ROI >= 3 pixels, no crop contact, |velocity| / VENC < 0.98, positive flows, RR = 896 ms, 12 or 20 phases, samples in [1, 4.5] mL/s and 1024-point interpolation in (0, 5] mL/s',review:'missing neighbour or >10% change with adjacent plane or a ±5 percentage point magnitude threshold change',source:'mri.js · evaluate',refs:['PG04','PG25','PG31','PG32']},
 matched:{applies:'PURR matched inflow',rule:'separate voxel masks, G/S/M aligned at the upstream peak, 4-beat standard run, sac and neck used for evaluation',source:'paired_io.js · pinned / paired_metrics.js',refs:['PG42','PG43','PG44','PG45']}
};
const copy$1={
 ideal:['只用于理想分叉 PG-01 的 896 ms 点云模型。下列数值是网络预设的 20 个离散采样。等均值组将外部 MRI 波形缩放到通用流量水平。','For the 896 ms PG-01 idealized model. These 20 samples are the network presets. The scaled MRI curve matches the donor waveform to the generic flow level.'],
 paired:['仅用于该例在体测量的对照。G 取通用均值 2.50 mL/s。S 把通用波形缩放到本例实测均值。M 保留本例上游波形。三组均按上游峰值对齐。','Within this anatomy only. G has a mean of 2.50 mL/s. S rescales the generic curve to the measured mean. M retains the measured upstream waveform. All three use the upstream peak phase.']
};
const sites={
 'PG-01':['理想分叉','Idealized bifurcation'],'111':['基底动脉尖','Basilar tip'],'007':['颈内动脉','Internal carotid artery']
};
const valid=(arr,n)=>Array.isArray(arr)&&arr.length===n&&arr.every(x=>Number.isFinite(x)&&x>0);
function series(role,key,v,n){
 if(!valid(v,n))throw Error('Inlet · '+role);
 return {role,key,labels:names$2[role],mean_ml_s:avg$1(v),peak_ml_s:Math.max(...v),peak_index_0:maxi(v),q_ml_s:v}
}
async function ideal(){
 const f='ideal.json',r=await fetch('./data/'+f);if(!r.ok)throw Error('HTTP '+r.status);
 const raw=await r.arrayBuffer(),hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',raw))].map(i=>i.toString(16).padStart(2,'0')).join('');
 if(hash!==idealHash)throw Error('SHA-256 · '+f);
 const d=JSON.parse(new TextDecoder().decode(raw));
 return {id:'PG-01',domain:sites['PG-01'],case_matched:false,eligible_for_pg01:true,use:copy$1.ideal,period_ms:896,phases:20,
   stage:'fixed-geometry network preset',refs:['PG07','PG08','PG15','PG25'],source_keys:['ding','vaso'],file:f,file_sha256:hash,route:'#predict',
   series:[series('general','general',d.general.q,20),series('matched','scaled',d.scaled.q,20),series('donor','measured',d.measured.q,20)]}
}
async function patient(id){
 const source=await data('paired'),base=source.cases[id],hash=base.experiments.standard.file,file='paired/'+id+'_standard.json';
 const a=await pinned(file,hash),n=base.t;
 if(a.case!==id||a.key!=='standard'||a.beats!==4||a.t!==n||!(a.period>0))throw Error('Inlet · '+id);
 const runs=['generic','scaled','measured'].map(role=>series(role,role,a.waves[role],n));
 if(runs.some((r,j)=>Math.abs(r.mean_ml_s-(j?base.mean_q:2.5))>1e-8||r.peak_index_0!==base.peak))throw Error('Phase · '+id);
 return {id,domain:sites[id],case_matched:true,eligible_for_pg01:false,use:copy$1.paired,period_ms:+(a.period*1000).toFixed(6),phases:n,
   stage:'standard 4-beat simulation input',refs:['PG42','PG43','PG44','PG45'],source_keys:['ding','measuredMRI','registeredMRI'],file,file_sha256:hash,
   route:'#paired?case='+id+'&trial=standard',series:runs}
}
let templates=null,loading=null;
async function library(){
 if(templates)return templates;
 if(!loading)loading=Promise.all([ideal(),patient('111'),patient('007'),data('results')]).then(([pg,bt,ica,r])=>{
   const sources=Object.fromEntries(['vaso','ding','measuredMRI','registeredMRI'].map(k=>[k,r.literature[k]]));
   return templates={schema:'pg-inlets/1',clinical:false,units:{flow:'mL/s',time:'ms'},phase_index:'zero-based, equally spaced, no repeated endpoint',
    base_url:'https://xueliu0418.github.io/pulseguard/data/',version:'1.0',sources,checks: checks$1,groups:[pg,bt,ica]}
 }).finally(()=>{loading=null;});
 return loading
}
function sampleRows(b,id){
 return [['example_id','stage','role','input_key','period_ms','phase_index_0','time_ms','flow_ml_s','use_for_pg01','file','sha256','version','refs'],
  ...b.groups.filter(g=>!id||g.id===id).flatMap(g=>g.series.flatMap(h=>h.q_ml_s.map((x,i)=>[g.id,g.stage,h.role,h.key,g.period_ms,i,g.period_ms*i/g.phases,x,g.eligible_for_pg01,g.file,g.file_sha256,b.version,g.refs.join(' ')])))]
}

let chosen$1=null,frame=0;
const caption$2=r=>r[S.en?1:0];
async function setupInlets(){
 const id=new URLSearchParams(location.hash.split('?')[1]||'').get('example'),b=await library();
 const g=b.groups.find(g=>g.id===id)||b.groups[0];
 if(g!==chosen$1){chosen$1=g;frame=g.series.at(-1).peak_index_0;}
 S.t=frame;
}
const displayId=g=>g.id==='PG-01'?g.id:(g.id==='111'?'BT ':'ICA ')+g.id;
function traces$1(g){
 const x=i=>34+436*i/g.phases,y=q=>169-q*30;
 const paths=g.series.map((s,j)=>`<g class="curve-${j}">
   <polyline points="${[...s.q_ml_s,s.q_ml_s[0]].map((q,i)=>x(i)+','+y(q)).join(' ')}" fill="none" stroke="currentColor" stroke-width="2.5" vector-effect="non-scaling-stroke"/>
   <circle cx="${x(frame)}" cy="${y(s.q_ml_s[frame])}" r="4.4" fill="currentColor" stroke="var(--card)" stroke-width="1.3"/></g>`).join('');
 return `<svg class="flowOverlay" role="img" aria-label="${L('一个周期，三组入口流量','Three inflows across a single cycle')}" viewBox="0 0 496 200">
 ${[0,1,2,3,4,5].map(n=>`<line x1="34" x2="470" y1="${y(n)}" y2="${y(n)}" stroke="var(--line)"/><text x="17" y="${y(n)+4}" text-anchor="middle">${n}</text>`).join('')}
 ${[0,25,50,75,100].map(n=>`<text x="${34+4.36*n}" y="190" text-anchor="middle">${n}%</text>`).join('')}
 <path d="M${x(frame)} 13v156" stroke="var(--muted)" stroke-dasharray="3 3"/>${paths}</svg>`
}
function live(g){
 return `<div class="spread"><b>${L('时相 ','Phase ')}${frame+1} / ${g.phases}</b><span class="fine">${F(g.period_ms*frame/g.phases,1)} ms　·　mL/s</span></div>${traces$1(g)}
 <table class="inletMeans"><thead><tr><th>${L('入口','Inflow')}</th><th>${L('当前','Now')}</th><th>${L('均值','Mean')}</th><th>${L('峰值','Peak')}</th></tr></thead>
 <tbody>${g.series.map((s,j)=>`<tr><th><i class="curve-${j}"></i>${caption$2(s.labels)}</th><td><b>${F(s.q_ml_s[frame],3)}</b></td><td>${F(s.mean_ml_s,3)}</td><td>${F(s.peak_ml_s,3)}</td></tr>`).join('')}</tbody></table>`
}
function inlets(){
 const b=templates,g=chosen$1,pg=g.eligible_for_pg01;
 return `<div class="grid inletDesk"><div class="stack">
 <section class="card pad">
 <div class="row">${b.groups.map(t=>`<a class="btn ${g===t?'primary':''}" href="#rules?view=inlets&example=${t.id}" ${t===g?'aria-current="page"':''}>${displayId(t)}</a>`).join('')}</div>
 <div class="gap spread"><h2>${caption$2(g.domain)}</h2><span class="fine">${g.period_ms} ms</span></div>
 <p class="fine gap-sm">${caption$2(g.use)}</p>
 <div class="gap" id="inlet-plot">${live(g)}</div>
 <input type="range" min="1" max="${g.phases}" id="inlet-step" value="${frame+1}" aria-label="${L('查看入口时相','Inspect phase')}">
 <div class="spread fine"><span>${L('首帧','First')}</span><span id="inlet-live" aria-live="polite">${F(100*frame/g.phases,1)}%</span><span>${L('末帧','Last')}</span></div>
 <p class="fine gap-sm">${L('均值取各时相的算术平均。图中在 100% 处连回首帧，导出不重复计入该点。','Means use the listed samples. Curves return to the first value at 100%. The endpoint is excluded from exports.')}</p>
 <div class="row gap">${btn('lib-one',L('下载本组 CSV','Save group CSV'),'download','tiny')}<a class="btn tiny" href="${g.route}">${pg?L('打开点云模型','Open point model'):L('对照瘤腔 MRI','Compare with sac MRI')} ↗</a></div>
 </section></div><div class="stack">
 <section class="card pad content"><h3>${L('适用条件','When to use these inputs')}</h3>
 <p>${pg?L('仅导入 896 ms 周期内的 12 或 20 个等间隔样本，取值 1–4.5 mL/s。测流区须至少含 3 个像素，不触边且原始速度绝对值低于 VENC 的 98%。','Supply 12 or 20 evenly spaced samples over 896 ms, each in 1–4.5 mL/s. The flow ROI needs at least 3 pixels, no crop contact and raw speed below 98% of VENC.'):L('这组三条曲线对应同一血管的四周期基准求解。上游和评分区域分开取样，均来自同一次采集。不能当作独立复扫，也不能直接代入 PG-01。','These traces belong to one four-beat reference calculation. Inflow and evaluation voxels are separate regions of the same acquisition. This is neither a repeat scan nor an input to PG-01.')}</p>
 <p>${pg?L('相邻截面或幅值阈值变化 5 个百分点时，平均流量变化超过 10% 会触发复核。通用曲线的离散均值可略偏离设计值。','Review changes over 10% in mean flow on adjacent planes or with a five percentage point threshold shift. Sampled means may differ slightly from the design mean.'):L('先比较 M 与 G，再比较 M 与 S，区分波形和平均流量的影响。','Compare M against G, then against S to distinguish shape from mean flow.')}</p>
 <div class="row gap-sm">${g.refs.map(id=>btn('source',id,'book-open','tiny','data-v="'+id+'"')).join('')}</div>
 <details class="gap"><summary>${L('核对来源','Verify sources')}</summary><div class="stack gap-sm">
 ${g.source_keys.map(key=>link$4(b.sources[key].url,b.sources[key].source+' · '+b.sources[key].year)).join('')}
 <div class="fine">${ea(g.file)}　SHA-256<br>${g.file_sha256}</div></div></details></section>
 <section class="card pad content"><h3>${L('完整模板','Full library')} · v${b.version}</h3>
 <p>${L('三组入口、九条波形。JSON 附来源、适用条件、质控规则和文件校验值。','Three examples and nine curves. JSON includes sources, intended use, checks and file hashes.')}</p>
 <div class="row gap-sm">${btn('lib-csv',L('全部 CSV','All CSV'),'download','tiny')}${btn('lib-json',L('完整 JSON','Full JSON'),'file-json','tiny')}<a href="#rules" class="btn text tiny">${L('返回知识库','Back to evidence')}</a></div></section>
 </div></div>`
}
function bindInlets(){
 const step=$('#inlet-step');if(!step)return;
 step.oninput=()=>{S.t=+step.value-1;drawInlets();};
}
const traceLength=()=>chosen$1?.phases||0;
function drawInlets(){
 if(!chosen$1||frame===S.t||!Number.isInteger(S.t)||S.t<0||S.t>=chosen$1.phases)return;
 frame=S.t;
 const step=$('#inlet-step');if(!step)return;
 step.value=frame+1;$('#inlet-plot').innerHTML=live(chosen$1);$('#inlet-live').textContent=F(100*frame/chosen$1.phases,1)+'%';
}
function traceSummary(){
 const g=chosen$1;
 const curves=g.series.map(s=>({name:caption$2(s.labels),flow:s.q_ml_s[frame],mean:s.mean_ml_s,peak:s.peak_ml_s,peak_phase:s.peak_index_0+1}));
 return {title:displayId(g)+' · '+caption$2(g.domain),metrics:[
  [L('时相','Phase'),(frame+1)+' / '+g.phases],[L('时间','Time'),F(g.period_ms*frame/g.phases,1)+' ms'],
  ...curves.map(h=>[h.name,F(h.flow,3)+' mL/s'])],phase:frame,frames:g.phases,refs:g.refs,note:caption$2(g.use),
  inlet:{id:g.id,curves,period:g.period_ms,pg:g.eligible_for_pg01},prompt:L('比较各入口的均值和峰值','Compare inlet means and peaks')}
}
function exportInlets(k){
 if(k==='lib-one')csv('PulseGuard-'+chosen$1.id+'-inlets.csv',sampleRows(templates,chosen$1.id));
 if(k==='lib-csv')csv('PulseGuard-inlets.csv',sampleRows(templates));
 if(k==='lib-json')save('PulseGuard-inlets.json',JSON.stringify(templates,null,2));
}

const st={scope:'study',cat:'all',q:''};
function matchRecords(a,q,cat='all'){
 const words=String(q).normalize('NFKC').trim().toLowerCase().split(/\s+/).filter(Boolean);
 return a.records.filter(r=>{
   if(cat!=='all'&&r.cat!==cat)return false;
   const keys=[r.doi,r.label,r.year,...r.queries,...r.reason,...a.categories[r.cat]].join(' ').normalize('NFKC').toLowerCase();
   return words.every(w=>keys.includes(w))
 })
}
function followup(a){
 const u=a.followup;if(!u||st.scope!=='papers')return '';
 const n=u.records.length,xml=u.records.filter(q=>q.xml).length,added=u.links.filter(q=>q.category!=='prior').length;
 const archive=(k,t)=>btn('ac-save',t+' · CSV','download','tiny','data-v="'+k+'"');
 return `<section class="ac-follow">
 <div class="spread"><b>${L('从论文追查原始测量','Tracing original measurements')}</b><small>${ea(u.date)} UTC</small></div>
 <div class="ac-totals">${[[n,L('文献记录','Records')],[xml,L('开放全文','Open texts')],[added,L('新增数据 DOI','New data DOIs')]].map(([v,t])=>`<div><b>${v}</b>${t}</div>`).join('')}</div>
 <p>${ea(pick$3(u.methods))}</p><p>${ea(pick$3(u.limits))}</p>
 <div class="row">${archive('epmc','Europe PMC')}${archive('follow','DataCite')}${archive('requery',L('追踪记录','Search log'))}</div>
 <details class="fact"><summary><span class="eid">E + L</span><b>${L('复查文献和数据检索式','Literature and dataset queries')}</b>${I('chevron-down',16)}</summary>
 <div class="ac-requery">${u.queries.map(q=>`<div><b>${ea(q.id)} · ${q.hits}</b><p class="ac-query">${ea(q.query)}</p>${link$4(q.url,L('重新检索','Run again'))}</div>`).join('')}</div></details>
 </section>`
}
function catalog$1(a){
 return followup(a)+a.cohorts.filter(r=>r.group===st.scope).map(r=>`<section class="ac-source"><div>
 <b>${link$4(r.url,r.name)}</b>
 <div class="fine ac-status">${ea(pick$3(r.access))}</div></div>
 <div><p>${ea(pick$3(r.role))}</p>
 <div class="row">${r.route?`<a href="#${ea(r.route)}">${L('进入工作区','Open workspace')} ${I('arrow-right',14)}</a>`:''}${r.source?link$4(r.source,L('补充来源','Supporting source')):''}</div></div></section>`).join('')
}
function catButtons(a){
 const short={study:L('已采用','Used'),candidate:L('候选库','Six sources'),papers:L('文献追踪','Papers'),other:L('其他','Other')};
 return Object.keys(a.groups).map(k=>{
  const name=ea(pick$3(a.groups[k])),extra=' · '+a.cohorts.filter(r=>r.group===k).length;
  const text='<span class="ac-wide">'+name+extra+'</span><span class="ac-mini">'+short[k]+extra+'</span>';
  return btn('ac-group',text,'','tiny','data-v="'+k+'" aria-label="'+name+extra+'" aria-pressed="'+(st.scope===k)+'"')
 }).join('')
}
let seenHash='';
function accessView(){
 const hash=location.hash;
 if(hash!==seenHash){
   const key=new URLSearchParams(hash.split('?')[1]||'').get('group');
   st.scope=Object.hasOwn(D.source_access.groups,key)?key:'study';
   seenHash=hash;
 }
 const a=D.source_access,q=a.queries,total=q.reduce((n,r)=>n+r.total,0);
 return `<div class="stack ac-shell">
 <section class="card pad">
 <div class="spread">${cardTitle('database',L('各数据集的实际用途','How the datasets were used'))}
 <div class="row ac-group">${catButtons(a)}</div></div>
 <p class="fine gap-sm">${pick$3(a.notes[0])}</p><div id="ac-sources">${catalog$1(a)}</div>
 <div class="spread gap"><div class="fine">${L('核查日期','Access checked')}　${a.date}${a.followup?' / '+ea(a.followup.date):''} UTC</div>${btn('ac-save',L('来源清单','Source list')+' · CSV','download','tiny','data-v="cohorts"')}</div>
 </section>
 <div class="grid">
 <section class="card pad">
 ${cardTitle('search',L('检索记录','Search records'))}
 <div class="finder gap-sm">${I('search',18)}<input maxlength="120" type="search" id="ac-text" aria-label="${L('检索 DOI 记录','Search DOI records')}" placeholder="${L('输入 DOI、关键词或检索式编号','Enter DOI, keyword or query ID')}" value="${ea(st.q)}"></div>
 <div class="row spread gap-sm"><select id="ac-kind" aria-label="${L('按用途筛选','Filter by use')}">${Object.entries({all:['全部类别','All categories'],...a.categories}).map(([v,n])=>`<option value="${v}" ${st.cat===v?'selected':''}>${ea(pick$3(n))} · ${a.records.filter(r=>v==='all'||r.cat===v).length}</option>`).join('')}</select>
 <div class="row">${btn('ac-clear',L('重置','Reset'),'','tiny')}${btn('ac-save',L('导出所选','Export selection'),'download','tiny','id="ac-save" data-v="rows"')}</div></div>
 <div class="fine gap" role="status" id="ac-count"></div>
 <div id="ac-hits" tabindex="0" aria-label="${L('记录详情','Record details')}"></div>
 </section>
 <div class="stack"><section class="card pad content">
 ${cardTitle('list-checks',L('检索与去重','Search and deduplication'))}
 <div class="ac-totals">${[[q.length,L('检索式','Queries')],[total,L('命中次数','Hits')],[a.records.length,L('不同 DOI','Distinct DOIs')]].map(([v,t])=>`<div><b>${v}</b>${t}</div>`).join('')}</div>
 <p>${pick$3(a.notes[1])}</p>
 <p class="callout">${pick$3(a.notes[2])}</p>
 <p class="fine">${L('第一次读取 Q01 返回不完整。改用每页 10 条和 100 条两种大小复查，两次均得到相同的 32 条。下列链接可重新检索 DataCite。','Q01 initially returned an incomplete page. Requests for 10 and 100 records per page recovered the same 32 entries. Links rerun each search on DataCite.')}</p>
 <div class="row gap-sm">${btn('ac-save',L('检索式','Queries')+' · CSV','download','tiny','data-v="query"')}${btn('ac-save',L('完整记录','All records')+' · JSON','download','tiny','data-v="all"')}</div>
 </section>
 <section class="card pad">${cardTitle('list',L('复查检索式','Repeat the searches'))}
 ${q.map(r=>`<details class="fact"><summary><span class="eid">${r.qid}</span><b>${r.total} ${L('次命中','hits')}</b>${I('chevron-down',16)}</summary><div><p class="ac-query">${ea(r.query)}</p><div class="spread"><span class="fine">${ea(r.utc.slice(0,19).replace('T',' '))} UTC</span>${link$4(r.url,'DataCite API')}</div></div></details>`).join('')}
 </section></div></div></div>`
}
function results(){
 const a=D.source_access,rows=matchRecords(a,st.q,st.cat);
 $('#ac-count').textContent=rows.length+' / '+a.records.length+' '+L('条 DOI 记录','DOI records');
 $('#ac-save').disabled=rows.length===0;
 const list=$('#ac-hits');
 list.innerHTML=rows.length?rows.map(r=>`<div class="ac-result"><div class="spread"><b>${ea(r.label)}　<small>${r.year}</small></b><span>${ea(pick$3(a.categories[r.cat]))}</span></div>
 <p class="fine">${ea(pick$3(r.reason))}</p><div class="spread">${link$4('https://doi.org/'+r.doi,r.doi)}<small>${r.queries.join(' · ')}</small></div></div>`).join(''):`<p class="callout">${L('没有匹配项。请更换关键词或重置筛选。','No records match. Try another keyword or reset the filters.')}</p>`;
 list.scrollTop=0;
}
function bindAccess(){
 $('#ac-text').oninput=e=>{st.q=e.target.value;results();};
 $('#ac-kind').onchange=e=>{st.cat=e.target.value;results();};
 results();
}
function actAccess(k,v){
 const a=D.source_access;
 if(k==='ac-clear'){st.q='';st.cat='all';$('#ac-text').value='';$('#ac-kind').value='all';results();$('#ac-text').focus();}
 if(k==='ac-group'&&Object.hasOwn(a.groups,v)){
   st.scope=v;seenHash='#rules?view=access&group='+v;history.replaceState(history.state,'',seenHash);$('#ac-sources').innerHTML=catalog$1(a);
   for(const e of document.querySelectorAll('.ac-group button'))e.setAttribute('aria-pressed',String(e.dataset.v===v));
 }
 if(k!=='ac-save')return;
 const u=a.followup;
 if(v==='epmc'&&u)return csv('PulseGuard-Europe-PMC.csv',[['key','year','doi','PMID','PMCID','queries','open_text_screen','text_flags','link_flags','supplement_flags','xml_sha256','selected','url'],...u.records.map(r=>[r.id,r.year,r.doi,r.pmid,r.pmcid,r.q.join(' '),r.xml?'yes':'no',r.availability_flags??'',r.link_flags??'',r.supplement_flags??'',r.sha,r.selected,r.url])]);
 if(v==='follow'&&u)return csv('PulseGuard-related-data.csv',[['doi','query','group','class_zh','class_en','url'],...u.links.map(r=>[r.doi,r.q,r.category,...u.labels[r.category],'https://doi.org/'+r.doi])]);
 if(v==='requery'&&u)return csv('PulseGuard-literature-search.csv',[['id','utc','hits','query','url','sha256'],...[...u.queries,...u.probes,...u.controls].map(q=>[q.id||q.name||'control',q.utc,q.hits??'',q.query??q.doi??'',q.url,q.sha])]);
 if(v==='all')return save('PulseGuard-source-access.json',JSON.stringify(a,null,2));
 if(v==='rows'){
   const selected=matchRecords(a,st.q,st.cat);
   if(!selected.length)return;
   return csv('PulseGuard-DOI-'+selected.length+'.csv',[['doi','year','label','category','queries','reason_zh','reason_en','source_url'],...selected.map(r=>[r.doi,r.year,r.label,r.cat,r.queries.join(' '),...r.reason,'https://doi.org/'+r.doi])])
 }
 if(v==='query')return csv('PulseGuard-search-queries.csv',[['qid','utc','hits','query','repeat_url'],...a.queries.map(q=>[q.qid,q.utc,q.total,q.query,q.url])]);
 if(v==='cohorts')return csv('PulseGuard-data-access.csv',[['group','source','access_zh','access_en','role_zh','role_en','source_url','other_url'],...a.cohorts.map(r=>[r.group,r.name,...r.access,...r.role,r.url,r.source])])
}

const a={view:'search',q:'',filter:'all',use:'all',ixi:'cloud',cut:100};
let pts=null;
async function setup$8(){
 const key=new URLSearchParams(location.hash.split('?')[1]||'').get('view');
 a.view=['datasets','license','access','inlets'].includes(key)?key:'search';
 await Promise.all([data('rules'),data('results'),...(a.view==='access'?[data('source_access')]:[])]);
 if(a.view==='inlets')await setupInlets();
 const id=new URLSearchParams(location.hash.split('?')[1]||'').get('pg');
 if(a.view==='search'&&id&&/^pg\d{1,2}$/i.test(id)){a.q=id.toUpperCase();a.filter=a.use='all';}
 if(a.view==='datasets'&&!pts){
  pts=new Float32Array(await data('ixi','IXI002.bin'));if(pts.length!==4*18038)throw Error('IXI');
  if(!S.cam.ixi)resetCam('ixi');
 }
}
const venue=()=>[['all',L('所有主题','All topics')],['methods',L('血流与测量','Flow and measurements')],['model',L('预测方法','Prediction methods')],['data',L('数据集','Datasets')],['audit',L('研究质控','Study checks')]];
const tags=id=>{let k=Number(id.slice(2));return k>=16&&k<=21||[6,7,8,23,57,58,59,66,67].includes(k)?'data':(k>=9&&k<=14)||[25,27,56].includes(k)?'model':[5,22,24,26,28].includes(k)?'audit':'methods'};
function evidence(){
 return `<div class="grid"><div class="stack">
 <section class="card pad">
 <div class="finder">${I('search',19)}<input type="search" aria-label="${L('检索知识库','Search evidence')}" id="kquery" maxlength="140" value="${ea(a.q)}" autocomplete="off" placeholder="${L('搜索波形、点云、MRI 或文献编号','Search waveforms, point networks, MRI or source IDs')}">${icons('clearfind','x',L('清空','Clear'))}</div>
 <div class="spread gap-sm"><div class="row chipsearch">${['FPC','4D Flow','IXI',L('瘤颈','Ostium')].map(t=>btn('searchtag',t,'','tiny','data-v="'+t+'"')).join('')}</div>
 <select id="evidfilter" aria-label="${L('按主题筛选','Filter by topic')}">${venue().map(([k,t])=>`<option value="${k}" ${k===a.filter?'selected':''}>${t}</option>`).join('')}</select></div>
 <div class="spread bulkTools gap-sm"><select id="ev-use" aria-label="${L('按用途筛选','Filter by use')}">${[['all',L('所有用途','All uses')],...uses()].map(([k,t])=>`<option value="${k}" ${a.use===k?'selected':''}>${t}</option>`).join('')}</select><div class="row">
 ${btn('ev-csv',L('当前结果 CSV','Results CSV'),'download','tiny')}${btn('ev-json',L('双语索引','Bilingual index'),'file-json','tiny')}</div></div>
 <div class="fine gap" id="hits" aria-live="polite"></div><div id="reading"></div>
 </section></div>
 <div class="stack">
 <section class="card pad content inletlink">${cardTitle('waves',L('入口模板','Inflow library'))}<p>${L('对比通用、等均值与 MRI 波形，核对周期、适用范围和测流质控规则。','Compare generic, mean-matched and MRI traces with timing, eligibility and measurement checks.')}</p><a class="btn gap-sm" href="#rules?view=inlets">${L('查看九条波形','Explore nine inflows')} ${I('arrow-right',16)}</a></section>
  <section class="card pad content">${cardTitle('route',L('研究路线','Study design'))}
 <div class="pathsteps">${[
 ['tour','route',L('研究导览','Study walkthrough'),L('从三视图标注到实体模型对照，按顺序查看完整研究。','Follow the full study from image labels to physical replicas.')],
  ['image','scan-eye',L('定位解剖并测流','Inspect anatomy and flow'),L('ds005096 提供解剖，ds006212 提供另一受试者的波形。测量通道的方向仍须复核。','Anatomy and velocity come from separate OpenNeuro participants. Review the inferred channel directions.')],
 ['flow','waves',L('固定网格，改变入口','Vary the inlet on one mesh'),L('用 COMSOL 比较两种入口，逐帧检查截面闭合、局部通量和周期差。','Compare COMSOL solutions and audit section geometry, local flux and cycle agreement.')],
 ['fold','network',L('点云模型预测','Predict from point clouds'),L('六例按整例留出，另三例在求解前锁定预测。PG-01 为理想化对照。','Six held-out cases and three additional cases predicted before solving. PG-01 is an idealized control.')],
 ['cohort','chart-line',L('按参与者汇总','Aggregate by participant'),L('公开分割用于检验测量几何，独立台架用于比较速度误差。','Public masks test section geometry. A separate bench experiment tests velocity errors.')]
 ].map(([href,glyph,n,t])=>`<a href="#${href}"><span>${I(glyph,18)}</span><div><b>${n}</b><p>${t}</p></div>${I('chevron-right',15)}</a>`).join('')}</div></section>
 <section class="card pad content">${cardTitle('bot',L('回答如何生成','How answers work'))}
 <p>${L('智能体按关键词与中英文 BM25 索引检索资料。数值问题由独立工具读取当前求解阶次、入口和时相。每个回答保留来源编号。','The agent uses keywords and a bilingual BM25 index. Numerical tools read the active solution order, inlet and phase. Replies identify their sources.')}</p>
 <p>${L('病例配置可选用本机 Qwen 模型。输入不传到云端，模型提议与可验证字段分栏显示。','Case setup optionally uses on-device Qwen. Notes stay local. The model proposals and source-backed values are shown side by side.')}</p>
 ${btn('goto-config',L('复核一份记录','Review a note'),'file-text','text gap-sm')}
 </section></div></div>`
}
function row$1(r,open=false){
 return `<details class="fact" ${open?'open':''}><summary><span class="eid">${r.id}</span><b>${ea(r.title)}</b>${I('chevron-down',16)}</summary>
 <div><p>${ea(r.text)}</p><div class="spread gap-sm"><span class="fine">${ea(r.topic)} · v${ea(r.version)} · ${ea(useName(r.id,S.en))}</span>${link$4(r.url,r.source)}</div></div></details>`
}
function matches(){
 const q=a.q.trim();let hits=q?findEvidence(q):records$1();
 if(q&&/^pg\d{1,2}$/i.test(q))hits=records$1().filter(x=>Number(x.id.slice(2))===Number(q.slice(2)));
 return hits.filter(r=>(a.filter==='all'||tags(r.id)===a.filter)&&(a.use==='all'||scope(r.id)===a.use))
}
function search(){
 const hits=matches();
 const btn=$('[data-act="ev-csv"]');if(btn)btn.disabled=!hits.length;
 $('#hits').textContent=L('找到 '+hits.length+' 条资料','Found '+hits.length+' entries');
 $('#reading').innerHTML=hits.length?hits.map((r,i)=>row$1(r,i===0)).join(''):`<div class="callout gap-sm">${L('没有对应资料，尝试其他关键词或切换主题。','No match. Try another term or topic.')}</div>`;
}
function datasets(){
 const dem=records$1();
 const t=[['ds005096 · TOF-MRA','https://openneuro.org/datasets/ds005096/versions/1.0.3',L('公开分割与动脉瘤解剖','Anatomy and aneurysm masks')],
 ['ds006212 · 7 T','https://openneuro.org/datasets/ds006212/versions/1.0.3',L('21 份 M1 测流，含 19 份扩展筛查','21 M1 measurements, including 19 screened traces')],
 ['AneuG-Flow','https://huggingface.co/datasets/whding123/AneuG-Flow',L('通用波形来源与跨几何方法测试','Generic trace and cross-geometry method tests')],
 ['DRUM · D6WX0S','https://doi.org/10.13020/D6WX0S',L('放大颈内动脉瘤体模，比较入口与瘤腔 MRI。','Enlarged ICA phantom with upstream and distal MRI.')],
 ['Zenodo · 17183575','https://doi.org/10.5281/zenodo.17183575',L('另一实体体模的 3 次采集，核对管口与测流。','Three acquisitions in another flow phantom for inlet checks.')],
 ['PURR · C6DE-N845','https://doi.org/10.4231/C6DE-N845',L('在体测量原始发布，核查来源与入口约定。','Original in vivo deposit for provenance and inlet conventions.')],
 ['PURR · FB9P-5991','https://doi.org/10.4231/FB9P-5991',L('同两人的配准发布。只用实测帧评分，病例数仍为 2。','Registered release of the same two people. Only measured frames enter scoring.')]];
 const labels=['HCP Young Adult','HCP Aging / AABC','Cam-CAN','IXI','NKI-Rockland','MPI-LEMON'];
 const ids=[17,18,19,16,20,21];
 return `<div class="grid"><div class="stack">
 <section class="card flowblock"><div class="viewbar"><div><b>IXI002</b> · Guy’s Hospital　1.5 T</div>
 ${group('ixi-mode',[['cloud',L('候选点云','Points')],['mip',L('最大强度投影','MIP')]],a.ixi,L('显示方式','View'),'small')}</div>
 ${a.ixi==='cloud'?`<div class="ixiplot"><canvas id="ixi" tabindex="0" aria-label="${L('拖动旋转候选点云','Drag to rotate the candidate points')}"></canvas></div>`:`<div class="mip"><img src="./data/IXI002.png" alt="IXI002 · MRA"></div>`}
 <div class="pad">
 ${a.ixi==='cloud'?`<div class="spread"><label class="row fine">${L('最低显示强度','Display threshold')}<input id="ixi-cut" type="range" min="100" max="300" value="${a.cut}" aria-label="${L('强度阈值','Intensity threshold')}"><b id="thres"></b></label>
 <div class="row"><b id="point-count"></b>${icons('ixi-reset','rotate-ccw',L('复位','Reset'))}${icons('ixi-out','download',L('导出当前坐标','Export displayed points'))}</div></div>`:''}
 <p class="fine gap-sm">${L('在 IXI002 中央 40 层的裁剪区内，初始强度阈值为 100，以 26 连通保留至少 100 个体素的成分，得到 18,038 个候选点。滑杆只对已提取的点按强度再筛选。','The central 40-slice crop of IXI002 yielded 18,038 candidate points after thresholding at 100 and retaining 26-connected components of at least 100 voxels. The slider filters this preselected point set by intensity.')}</p>
 <p class="callout gap-sm">${L('这些点表示高信号体素，不能给出速度、射流或病理诊断。','High-signal voxels do not establish velocity, jet direction or a diagnosis.')}</p>
 <div class="row gap-sm">${link$4('https://brain-development.org/ixi-dataset/','IXI · EPSRC GR/S21533/02')}${link$4('https://creativecommons.org/licenses/by-sa/3.0/','CC BY-SA 3.0')}</div>
 </div></section>
 <section class="card pad content">${cardTitle('database',L('六个候选数据库','Six candidate datasets'))}<a class="out" href="#rules?view=access">${L('获取条件与 68 条 DOI 核查记录','Access conditions and 68 DOI records')} ${I('arrow-right',14)}</a>
 <p class="fine">${L('其中 IXI 做了实际影像处理，其余数据源用于目录或文件清单核查。这六个资源里未找到直接配对的动脉瘤几何、入口和瘤内流速。在体对照另取自 PURR。','IXI supplied images for processing. Other sources were reviewed through catalogs or inventories. The review did not identify a directly matched set of aneurysm anatomy, inlet and sac velocities in these six resources. The in vivo studies come from PURR.')}</p>
 ${ids.map((k,i)=>{let x=dem.find(d=>d.id==='PG'+k);return row$1({...x,title:labels[i]+' · '+x.topic},i===3)}).join('')}
 </section></div><div class="stack"><section class="card pad">${cardTitle('folder-open',L('实验采用的资源','Study resources'))}
 ${t.map(([name,url,n])=>`<div class="res"><b>${link$4(url,name)}</b><p class="fine">${n}</p></div>`).join('')}
 </section><section class="card pad content">${cardTitle('scan-heart',L('这些数据能回答什么','What the data can establish'))}
 <p>${L('解剖队列回答测量边界是否闭合。九例 MCA 计算比较入口和离散阶次的影响。体模实验在同一次采集中，分别以近端数据估计波形、以远端数据评价速度。另两例 PURR 在体数据使用各自扫描中的上游和瘤腔区域。','The anatomy cohort tests section boundaries. Nine MCA models compare inputs and numerical settings. In the phantom, upstream data determine the waveform and distal data from the same acquisition measure agreement. Two PURR in vivo cases use disjoint inlet and sac regions in each scan.')}</p>
 <p>${L('理想化模型 PG-01 单独用于点云训练和时相留出测试。以上实验均不能替代临床验证。','Idealized PG-01 separately tests point-model training and phase holdouts. Clinical validation remains outstanding.')}</p>
 </section></div></div>`
}
function licenses(){
 const x=[
 [L('解剖与波形','Anatomy and waveforms'),L('de Nys 等与 Guo 等通过 OpenNeuro 公开了 ds005096 与 ds006212。本项目裁剪 TOF 影像，提取标注、接触区和上游测流。','de Nys et al. and Guo et al. released ds005096 and ds006212 on OpenNeuro. We cropped TOF images and derived labels, contact bands and upstream flow traces.'),[['https://doi.org/10.1038/s41597-024-03397-8','Scientific Data'],['https://doi.org/10.1038/s44161-025-00722-1','Nature Cardiovascular Research'],['https://creativecommons.org/publicdomain/zero/1.0/','CC0']]],
 ['AneuG-Flow · Ding et al.',L('通用入口经过缩放、重采样和谐波拟合。合成 CFD 比较采用空间抽样、坐标变换和邻域索引。相关数据及其改编沿用 CC BY-SA 4.0。','The generic waveform was scaled, resampled and harmonically fitted. Synthetic CFD was sampled, transformed and indexed by neighbourhood. Data and adaptations retain CC BY-SA 4.0.'),[['https://huggingface.co/datasets/whding123/AneuG-Flow','AneuG-Flow'],['https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0']]],
 ['IXI · EPSRC GR/S21533/02',L('IXI002-Guys-0828-MRA 的最大强度投影、重排与裁剪图像、筛选后的坐标及强度均保留原许可。','Maximum-intensity projections, reorientation, crops and thresholded point coordinates from IXI002-Guys-0828-MRA retain the original licence.'),[['https://brain-development.org/ixi-dataset/','IXI'],['https://creativecommons.org/licenses/by-sa/3.0/','CC BY-SA 3.0']]],
 ['PURR · Brindise et al. / Zhang et al.',L('在体 MRI 采用配准版本，提取几何、上游波形及留出速度。未引入实物流场或增强 MRI 作为在体参照。','The registered MRI release supplies geometry, upstream measurements and withheld velocities. Neither experimental flow fields nor enhanced MRI are used as in vivo references.'),[['https://doi.org/10.4231/C6DE-N845','PURR 2019'],['https://doi.org/10.4231/FB9P-5991','PURR 2021'],['https://creativecommons.org/publicdomain/zero/1.0/','CC0']]],
 ['Zenodo · Pravdivtseva et al.',L('依据公开 PAR/REC 计算管口通量、投影图和阈值敏感性。界面标出了事后更改的入口及初选出口。','Port flow, projections and mask sensitivities were derived from public PAR/REC data. The display identifies the reassigned inlet and the original branch.'),[['https://doi.org/10.5281/zenodo.17183575','Zenodo'],['https://doi.org/10.1038/s43856-026-01413-z','Communications Medicine'],['https://creativecommons.org/licenses/by/4.0/','CC BY 4.0']]],
 ['DRUM · Amili et al.',L('公开放大模型提供处理后的测量。这里使用截面数据和计算汇总，原始档案由明尼苏达大学资料库提供。','The scaled phantom provides processed measurements. This site uses section results and numerical summaries. The source archive is hosted at the University of Minnesota.'),[['https://doi.org/10.13020/D6WX0S','DRUM'],['https://doi.org/10.1371/journal.pone.0188323','PLOS ONE']]],
 [L('方法与界面参考','Methods and interface references'),L('点云模型借鉴 FPC 的预测与物理校正思路，结构与训练数据独立实现。影像工作区参考 MedVisora 的阅片流程。','The point model adapts the prediction and physical correction concept of FPC with independently implemented code and training data. The image workflow draws inspiration from MedVisora.'),[['https://doi.org/10.1109/JBHI.2026.3741575','FlowPredictor–Corrector'],['https://ssph-ai4rad.net/publications.html','AI4Rad'],['https://medvisora.com/','MedVisora']]],
 [L('浏览器运行时','Browser runtime'),L('Qwen2.5-0.5B-Instruct GGUF Q4_0 拆分存储后在内存中合并。校验每个分片。wllama 在单线程 WebAssembly 中推理。界面图标来自 Lucide。','Qwen2.5-0.5B-Instruct GGUF Q4_0 is stored in verified parts that are joined in memory. wllama runs single-threaded WebAssembly inference. Icons are from Lucide.'),[['./lib/qwen/index.json','GGUF manifest'],['./lib/qwen/LICENSE.txt','Qwen · Apache 2.0'],['./lib/wllama-license.txt','wllama · MIT'],['./lib/lucide-license.txt','Lucide']]]
 ];
 return `<div class="grid half">${x.map(([n,t,urls])=>`<section class="card pad"><h2>${n}</h2><p class="fine gap-sm">${t}</p><div class="row gap">${urls.map(([u,v])=>link$4(u,v)).join('')}</div></section>`).join('')}</div>`
}
function shell$8(){
 return title('PULSEGUARD / '+L('研究资源','Research resources'),a.view==='inlets'?L('入口模板','Inflow library'):L('证据与数据','Evidence and data'),a.view==='inlets'?L('查看逐相流量，复核波形的缩放方法和适用范围。','Inspect flow by phase and check the scaling and intended use of each curve.'):L('追溯智能体的资料来源，核对数据用途和使用边界。','Trace agent answers to their sources and review what the datasets support.'),group('rv',[['search',L('知识库','Evidence')],['inlets',L('入口模板','Inflows')],['datasets',L('数据库','Datasets')],['access',L('获取与筛选','Access')],['license',L('署名与许可','Credits')]],a.view,L('资料类型','Resources'),'resourceTabs'))+
 (a.view==='inlets'?inlets():a.view==='search'?evidence():a.view==='datasets'?datasets():a.view==='access'?accessView():licenses())
}


function project(){
 const el=$('#ixi');if(!el)return;
 const c=canvas(el);if(!c)return;
 const {g,w,h}=c,{R,U,V,z}=S.cam.ixi,W=Math.min(w/168,h/124)*z;
 const Q=[];for(let i=0;i<pts.length;i+=4){
  if(pts[i+3]<a.cut)continue;
  const x=pts[i],y=pts[i+1]-9,z=pts[i+2]-26;
  let dot=v=>x*v[0]+y*v[1]+z*v[2];Q.push([w/2+W*dot(R),h/2-W*dot(U),dot(V),pts[i+3]]);
 }
 Q.sort((p,q)=>p[2]-q[2]);
 let size=num$2(.55*W,1.15,4.8);
 for(let [x,y,z,s] of Q){
  let t=num$2((s-100)/220,0,1),warm=num$2((z+29)/65,0,1);
  g.fillStyle='rgba('+[Math.round(65+156*t),Math.round(130+95*warm),Math.round(232-55*warm),.43+.5*t].join(',')+')';
  g.fillRect(x-size/2,y-size/2,size,size);
 }
 g.fillStyle='#c9d8eb';g.font='12px Segoe UI';g.fillText('10 mm',22,h-28);g.fillRect(22,h-20,10*W,1.8);
 $('#thres').textContent=a.cut;$('#point-count').textContent=Q.length.toLocaleString('en-US')+' '+L('点','pts');
}
const frames$4=()=>a.view==='inlets'?traceLength():0;
function draw$6(){if(a.view==='datasets')project();else if(a.view==='inlets')drawInlets();}
function bind$7(){
 if(a.view==='access')bindAccess();
 if(a.view==='inlets')bindInlets();
 if(a.view==='search'){
  $('#ev-use').onchange=e=>{a.use=e.target.value;search();};
  $('#kquery').oninput=e=>{a.q=e.target.value;search();};$('#evidfilter').onchange=e=>{a.filter=e.target.value;search();};search();
 }
 if($('#ixi')){
  controls$1($('#ixi'),'ixi',project);
  $('#ixi-cut').oninput=e=>{a.cut=+e.target.value;project();};
 }
}
async function action$8(k,v,el,api){
 if(k.startsWith('lib-')&&a.view==='inlets')return exportInlets(k);
 if(k==='ev-json')return save('PulseGuard-evidence-zh-en.json',JSON.stringify(evidenceBundle()));
 if(k==='ev-csv')return csv('PulseGuard-evidence-'+L('ZH','EN')+'.csv',[['id','version','use','topic','question','answer','source','url','tags'],...matches().map(r=>[r.id,r.version,useName(r.id,S.en),r.topic,r.title,r.text,r.source,new URL(r.url,'https://xueliu0418.github.io/pulseguard/').href,r.tags])]);
 if(k==='rv'){const route=v==='search'?'#rules':'#rules?view='+v;if(location.hash!==route)location.hash=route;return}
 if(a.view==='access'&&k.startsWith('ac-')){actAccess(k,v);return}
 if(k==='searchtag'||k==='clearfind'){a.q=v||'';a.filter=a.use='all';$('#ev-use').value='all';$('#kquery').value=a.q;$('#evidfilter').value='all';search();}
 if(k==='ixi-mode'){a.ixi=v;await api.render();}
 if(k==='ixi-reset'){a.cut=100;$('#ixi-cut').value=100;resetCam('ixi');project();}
 if(k==='ixi-out'){
   let rows=[['x_RAS_mm','y_RAS_mm','z_RAS_mm','intensity','source','license']];
   for(let i=0;i<pts.length;i+=4)if(pts[i+3]>=a.cut)rows.push([...pts.subarray(i,i+4),'IXI002-Guys-0828-MRA (EPSRC GR/S21533/02)','CC BY-SA 3.0']);
   csv('IXI002-candidates-CC-BY-SA-3.0.csv',rows);
 }
}


function agentReading$8(){
 if(a.view==='inlets')return traceSummary();
 const v=D.source_access;
 const metrics=[[L('证据条目','Evidence entries'),records$1().length]];
 if(v?.records&&v?.cohorts)metrics.push([L('首轮 DOI','Initial DOIs'),v.records.length],[L('资源记录','Resources'),v.cohorts.length]);
 return {title:L('数据与方法','Data & methods'),metrics,refs:['PG58','PG59','PG66','PG67'],prompt:L('六个数据库有哪些可以用','Which of these six datasets can be used?'),note:L('不同 DOI 可能对应同一队列的版本、派生或关联数据。筛选时要逐项确认受试者匹配、入口测量、瘤腔参照和使用条件。','Several DOIs may describe versions or derivatives of the same cohort. Check participant matching, upstream flow, sac references and access terms separately.')}

}

var rules = /*#__PURE__*/Object.freeze({
  __proto__: null,
  action: action$8,
  agentReading: agentReading$8,
  bind: bind$7,
  draw: draw$6,
  frames: frames$4,
  setup: setup$8,
  shell: shell$8
});

let note=S.note;note.state='idle';note.engine='fast';note.result=null;note.error='';
const names$1=()=>({vessel:L('动脉','Vessel'),side:L('侧别','Side'),segment:L('节段','Segment'),diameter_mm:L('入口直径','Inlet diameter'),rr_ms:L('心动周期','RR interval'),flow_ml_s:L('平均流量','Mean flow'),venc_cm_s:L('速度编码','VENC')});
const why=()=>({instruction:L('包含指令文字','Instruction-like content'),multiple:L('可能存在多个目标','Possibly multiple targets'),negation:L('解剖名称涉及否定语句','Negated anatomy'),anatomy:L('动脉和节段冲突','Inconsistent artery and segment'),invalid:L('未确认','Unverified'),conflict:L('数据冲突','Conflict'),missing:L('缺失','Missing'),source:L('有原文','Source'),blocked:L('已拦截','Blocked'),matched:L('支持','Endorsed'),mismatch:L('不一致','Disagrees'),unsupported:L('无依据','Unsupported'),omitted:L('未支持','Withheld'),absent:L('未提交模型','Not proposed')});
const sample$1=(id,en=S.en)=>[
 ['右侧大脑中动脉 M1 段。RR 间期为 896 ms，速度编码上限 VENC 为 100 cm/s。周期平均流量为 2.1691 mL/s。入口直径未测量。','Right MCA M1. RR interval 896 ms. VENC 100 cm/s. Mean flow 2.1691 mL/s. Inlet diameter was not measured.'],
 ['右侧大脑中动脉 M1 段。入口直径 0.28 厘米。心动周期 0.896 秒，平均流量 120 毫升/分钟，速度编码 1 米/秒。','Right middle cerebral artery M1. Inlet diameter 0.28 cm. Cardiac period 0.896 s. Mean flow 120 mL/min. VENC 1 m/s.'],
 ['右侧 MCA，左侧 MCA。RR 870 ms，RR 810 ms。瘤囊直径 6.1 mm。','Right MCA and left MCA. RR 870 ms or RR 810 ms. Aneurysm diameter 6.1 mm.']
][id][en?1:0];
const busy$1=()=>!['idle','done','fail'].includes(note.state);
const fmt=v=>v===null||v===undefined?'—':ea(v);
async function setup$7(){
 if(!note.started||(!busy$1()&&note.id>=0&&note.language!==S.en)){note.language=S.en;note.started=true;note.id=note.id??0;note.raw=sample$1(note.id);note.result=extract$1(note.raw);note.state='done';}
}
function shell$7(){
 const b=busy$1();
 return title('PULSEGUARD AGENT / NLP',L('病例配置复核','Case setup and review'),
 L('从一份去标识研究记录中查找入口参数。点击带下划线的原文片段，检查每个数值的出处。','Read inlet parameters from a de-identified note. Select an underlined excerpt to locate the evidence for a value.'),btn('goto-flow',L('返回血流分析','Back to flow'),'arrow-left'))+
 `<div class="grid notegrid"><div class="stack">
 <section class="card pad">${cardTitle('file-text',L('研究记录','Research note'),flag(L('仅本机处理','On this device'),'ok'))}
 <div class="row templates">${[L('公开示例','Public sample'),L('单位换算测试','Unit test'),L('冲突测试','Conflict test')].map((n,i)=>btn('example',n,'','tiny','data-v="'+i+'" '+(b?'disabled':'')+' aria-pressed="'+(note.id===i)+'"')).join('')}</div>
 <label class="field gap-sm"><textarea id="note" maxlength="2000" rows="8" placeholder="${L('请输入单个入口的已去标识记录。','Provide a de-identified note for one inlet.')}" aria-label="${L('记录内容','Research note')}" spellcheck="false" autocomplete="off" ${b?'readonly':''}>${ea(note.raw)}</textarea></label>
 <div class="spread fine"><span>${L('请删除姓名、编号及日期等标识。','Remove identifiers such as names, IDs and dates.')}</span><span id="nlen"></span></div>
 <div class="row gap nact">${btn('quick',L('核对原文','Check evidence'),'scan-text','primary',b?'disabled':'')}${btn('llm',isReady()?L('让 Qwen 复核','Run Qwen review'):L('加载并运行 Qwen','Load and run Qwen'),'brain-circuit','',b?'disabled':'')}${icons('clear-note','trash-2',L('清空','Clear'),b?'disabled':'')}</div>
 <div id="llprogress" role="status" aria-live="polite"></div>
 <div class="fine gap-sm">${L('双语规则生成候选字段。Qwen 可逐项确认或不采纳，无法自行填入其他值。首次运行 Qwen 需从本站下载 429 MB 权重，之后在浏览器内推理。建议在电脑上运行。','Bilingual rules extract candidates. Qwen can endorse or withhold each candidate. It cannot supply other values. First use of Qwen downloads 429 MB of weights from this site for in-browser inference. A desktop is recommended.')}</div>
 </section>
 <section class="card pad content">${cardTitle('shield-check',L('数据处理','Data handling'))}
 <p>${L('病例文本不会上传。关闭或刷新页面会清除工作记录。导出的 JSON 含证据原句，请妥善保管。','Notes stay on this device. Closing or reloading clears the session. The JSON export contains source excerpts. Store it securely.')}</p>
 <p>${L('原文与模型复核结果分列显示。多目标、冲突或无法确认单位时保留空值。全部输入均需研究者复核。','Source-derived fields and model review appear separately. Ambiguous targets, conflicting values and missing units stay blank. Researcher review is required.')}</p>
 <div class="row gap-sm">${link$4('https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF','Qwen2.5-0.5B · Apache 2.0')}${isReady()?btn('unload',L('释放模型','Unload model'),'cpu','tiny',b?'disabled':''):''}</div>
 </section></div>
 <div class="stack"><section class="card pad" id="note-res"></section>
 <section class="card pad content">${cardTitle('workflow',L('生成研究配置之后','Next research step'))}
 <p>${L('平均流量不能还原完整的脉动波形。请先在截面测流中确认多时相流量，再将通过数值检查的波形送入点云模型。','A single mean cannot reconstruct a pulsatile waveform. Inspect time-resolved data in Flow MRI before transferring an eligible trace to the point model.')}</p>
 <div class="row gap-sm"><a class="btn" href="#image?mri">${I('waves',16)}${L('截面测流','Flow MRI')}</a>${btn('goto-rules',L('查阅证据','Inspect evidence'),'book-open','text')}</div>
 </section></div></div>`
}
function panel(){
 const a=note.result,el=$('#note-res');if(!el)return;const w=why();
 el.innerHTML=cardTitle('clipboard-check',L('证据核对','Evidence review'),flag(a?L('需人工复核','Review required'):L('等待计算','Pending'),a?'review':'info'));
 if(!a){el.innerHTML+=`<p class="fine">${L('记录已变更。重新核对后可导出新的配置。','The note has changed. Check it before exporting a new configuration.')}</p>`;return}
 if(a.blocked){
  el.innerHTML+=`<div class="callout warn"><b>${w[a.blocked]}</b><p>${L('已清空所有字段。每次只输入一个解剖部位和一组入口参数。','All fields are blank. Use only one anatomical site and one set of inlet parameters.')}</p></div>`;return
 }
 const ok=fields.filter(k=>a.fields[k]!=null).length;
 el.innerHTML+=`<div class="row">${flag(ok+' / 7 '+L('字段有原文','fields sourced'),'info')}${a.proposal?flag('Qwen · '+F(note.seconds,1)+' s','info'):''}</div>
 <div class="scroll gap-sm"><table class="note-table"><thead><tr><th>${L('字段','Field')}</th><th>${L('保留值与原文','Value and source')}</th>${a.proposal?'<th>Qwen</th>':''}</tr></thead>
 <tbody>${fields.map(k=>{
 const r=a.evidence[k],p=a.proposal,m=a.match[k];return `<tr><td>${names$1()[k]}<small>${units[k]||''}</small></td>
 <td>${r?`<strong>${fmt(a.fields[k])}</strong><button class="excerpt" data-act="quote" data-v="${k}">${ea(r.text)}</button>${r.factor!=null&&r.factor!==1?`<small>× ${+r.factor.toPrecision(6)} → ${units[k]}</small>`:''}`:flag(w[a.status[k]])}</td>
 ${p?`<td>${fmt(p[k])}<small class="${m==='matched'?'ok':'review'}">${w[m]}</small></td>`:''}</tr>`
 }).join('')}</tbody></table></div>
 <div class="fine gap-sm">${L('保留值只来自明确原文。模型的不一致建议按原样列出，不写入保留值。','Only explicit source values are retained. Conflicting suggestions remain visible and cannot overwrite them.')}</div>
 ${busy$1()?'':linking(note)}
 <div class="row gap">${btn('save-note',L('导出复核 JSON','Export review JSON'),'download','primary')}${btn('open-note',L('结构化详情','Raw record'),'file-json','text')}</div>`;
}
function progress(){
 const el=$('#llprogress');if(!el)return;
 const state=({idle:'',load:L('正在下载并校验分片','Verifying model parts')+' '+F(100*note.done,0)+'%',engine:L('初始化推理引擎','Initializing inference engine'),generation:L('本地推理中','Running locally')+' · '+(note.done||0)+' tokens',done:'',fail:note.error})[note.state]||'';
 el.innerHTML=state?`<div class="callout gap-sm ${note.error?'warn':''}"><div class="spread"><span>${ea(state)}</span>${busy$1()?btn('abort',L('停止','Cancel'),'x','tiny'):''}</div>${note.state==='load'?`<progress max="1" value="${note.done||0}"></progress>`:''}</div>`:'';
}
function count$1(){$('#nlen').textContent=note.raw.length+' / 2000';}
function bind$6(){
 $('#note').oninput=e=>{
  unpin();note.raw=e.target.value;note.result=null;note.error='';note.state='idle';note.id=-1;count$1();panel();progress();
  $$('.templates button').forEach(b=>b.setAttribute('aria-pressed','false'));
 };count$1();progress();panel();
}
async function run$2(withModel,api){
 if(!note.raw.trim())return $('#note').focus();
 unpin();note.result=extract$1(note.raw);note.error='';note.seconds=null;note.state='done';
 if(!note.result.blocked&&withModel&&!Object.values(note.result.evidence).some(Boolean))toast(L('没有可复核的原文候选值。','No supported source values to review.'));
 if(!note.result.blocked&&withModel&&Object.values(note.result.evidence).some(Boolean)){
  const t=performance.now();note.state='load';note.done=0;await api.render();
  try{
   const result=await propose(note.raw,S.en,(stage,n)=>{note.state=stage;note.done=n;progress();});
   note.seconds=(performance.now()-t)/1000;note.result=extract$1(note.raw,result);note.result.mode='qwen_candidate_review';note.state='done';
  }catch(e){
   note.state='fail';
   const msg=e?.name?.includes('Abort')?L('已停止。','Cancelled. '):e.message==='Context'?L('超出模型上下文，请分段输入。','Shorten this note to fit the model context. '):L('Qwen 未完成推理。','Qwen did not complete. ')+String(e.message||'').slice(0,100)+' ';
   note.error=msg+L('保留原文核对结果。','The evidence check is available.');
  }
 }
 if(S.page==='config')await api.render();
}
async function action$7(k,v,el,api){
 if(k==='abort'){cancel();return}if(busy$1())return;
 if(k==='note-link'&&useNote(note)){toast(L('已关联本次核对。','Linked for this review.'));return api.render()}
 if(k==='example'){unpin();note.language=S.en;note.id=+v;note.raw=sample$1(+v);note.error='';note.state='done';note.result=extract$1(note.raw);return api.render()}
 if(k==='clear-note'){unpin();Object.assign(note,{raw:'',id:-1,result:null,state:'idle',error:''});return api.render()}
 if(k==='quote'&&note.result?.evidence[v]){
  const p=note.result.evidence[v],a=$('#note');a.focus();a.setSelectionRange(p.start,p.end);return
 }
 if(k==='quick'||k==='llm')return run$2(k==='llm',api);
 if(k==='unload'){await release();return api.render()}
 if((k==='save-note'||k==='open-note')&&note.result){
  const record=JSON.stringify({...note.result,source_sha256:await digest$1(new TextEncoder().encode(note.raw)),offset_unit:'UTF-16',model:note.result.proposal?{id:'Qwen2.5-0.5B-Instruct-GGUF',sha256:expected,seconds_including_load:note.seconds}:null},null,2);
  if(k==='save-note')save('PulseGuard-config.json',record);else modal(L('核对详情','Review details'),`<pre class="code">${ea(record)}</pre>`,true);
 }
}


function agentReading$7(){
 const a=note.result,title=L('入口参数审核','Inlet parameter review'),refs=['PG04','PG35'];
 if(!a||a.blocked||busy$1())return {title,metrics:[],refs,note:busy$1()?L('正在核对，完成后请刷新。','Review is in progress. Refresh when it finishes.'):a?.blocked?why()[a.blocked]:L('输入有变动，需先重新提取。','The input changed. Extract the fields again.')};
 const ok=fields.filter(k=>a.fields[k]!=null).length;
 return {title,refs,metrics:[[L('有证据的字段','Supported fields'),ok+' / '+fields.length],[L('未确定','Missing'),fields.length-ok],[L('已关联字段','Linked fields'),Object.keys(S.comparisonNote?.values||{}).length]],note:L('只统计有原文证据的字段。逐项检查单位、侧别、血管名称和冲突。此处不显示原文，也不会自动启动仿真。','Only supported fields are counted. Review units, side, vessel and conflicts. This view excludes the source note. Simulation requires a separate action.')}

}

var config = /*#__PURE__*/Object.freeze({
  __proto__: null,
  action: action$7,
  agentReading: agentReading$7,
  bind: bind$6,
  names: names$1,
  setup: setup$7,
  shell: shell$7
});

const requireOK=(a,n='PG-01')=>{if(!a)throw Error(n)};
const array=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(Number.isFinite);
const same=(a,b,tol=1.e-5)=>requireOK(Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=tol*(1+Math.max(Math.abs(a),Math.abs(b))),'component');
const check$1=s=>typeof s==='string'&&/^[0-9a-f]{64}$/.test(s);
const read=(s,T,n)=>{
 requireOK(typeof s==='string'&&s.length===4*Math.ceil(n*T.BYTES_PER_ELEMENT/3),'bytes');
 const a=parseArray(s,T);requireOK(a.length===n&&a.every(Number.isFinite),'length');return a
};
function idealJob(q){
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
  requireOK(vol>1e-12,'volume');
 }
 requireOK(Array.isArray(a.match)&&a.match.length>=1&&a.match.length<=a.frozen_sac&&a.match_mm===1e-5,'support');
 const left=new Set(),right=new Set();
 for(let pair of a.match){
  const [i,j]=pair;
  requireOK(array(pair,2)&&Number.isInteger(i)&&Number.isInteger(j)&&sac[i]===1&&mask[j]===1&&!left.has(i)&&!right.has(j),'point');
  left.add(i);right.add(j);
  const dist=Math.hypot(...[0,1,2].map(k=>net[3*i+k]-x[3*j+k]));
  requireOK(dist<=a.match_mm,'position');
 }
 // A match cannot be omitted to change the score. Confirm completeness on the stored physical coordinates.
 const all=[];
 for(let i=0;i<n;i++)if(mask[i])all.push(i);
 for(let i=0;i<3363;i++)if(sac[i]&&!left.has(i)){
  const p=i*3;
  for(let j of all)if(Math.abs(net[p]-x[3*j])<=a.match_mm){
   requireOK(Math.hypot(net[p]-x[3*j],net[p+1]-x[3*j+1],net[p+2]-x[3*j+2])>a.match_mm,'omitted');
  }
 }
 return {x,mask,neck,cells,f,tags}
}
function decode(g,a,arm){
 const m=a.fields[arm],n=a.nodes,stride=n+800;
 const uv=read(m.uv,Float32Array,stride*20*3),p=read(m.pressure,Float32Array,stride*20),end=read(m.end_uv,Float32Array,3*n);
 requireOK(m.rows.length===20&&array(m.mass,20)&&array(m.profile,20)&&m.outflows.length===20&&array(a.requested[arm],20));
 let energy=0,delta=0;
 for(let i=0;i<end.length;i++){energy+=uv[i]**2;delta+=(end[i]-uv[i])**2;}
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
    if(g.mask[j]){v.push(Math.hypot(uv[o],uv[o+1],uv[o+2]));meanP+=p[t+j];}
   }else {
    const h=Math.max(uv[o],0);pos+=h;flux+=uv[o];
    for(let k=0;k<3;k++)u[k]+=h*uv[o+k];
   }
  }
  for(let k=0;k<3;k++)same(r[7+k],u[k]/pos,1.e-7);
  same(r[5],Math.atan2(Math.hypot(u[1],u[2]),u[0])*180/Math.PI);
  same(r[6],100*Math.abs(flux)/pos);
  v.sort((a,b)=>a-b);
  const q=.95*(v.length-1),l=Math.floor(q);
  same(r[3],v[l]+(q-l)*(v[Math.ceil(q)]-v[l]));same(r[4],v.at(-1));
  pressure.push(meanP/v.length);
 }
 return {uv,p,rows:m.rows,count:stride,pressure}
}
async function readIdeal(input,ref,expected=''){
 const text=typeof input==='string'?input:new TextDecoder('utf-8',{fatal:true}).decode(input);
 requireOK(text.length<=22*1024**2);
 const hash=await sha256(text);if(expected)requireOK(expected===hash,'digest');
 const a=JSON.parse(text),z=text.lastIndexOf(',"content_sha256":"');
 requireOK(z>0&&check$1(a.content_sha256)&&text.endsWith(',"content_sha256":"'+a.content_sha256+'"}')&&await sha256(text.slice(0,z)+'}')===a.content_sha256,'checksum');
 requireOK(a.schema==='pg.ideal.field/1'&&a.case==='PG-01'&&a.beating===2&&a.fixed_geometry===true&&a.approval===false);
 requireOK(JSON.stringify(a.units)===JSON.stringify(['mm','m/s','Pa','mL/s'])&&check$1(a.layout_sha256)&&check$1(a.model_sha256)&&(a.java_sha256===null||check$1(a.java_sha256)));
 const job=idealJob(a.job.q_ml_s);
 requireOK(a.job.schema===job.schema&&a.job.case===job.case&&a.job.period_ms===job.period_ms&&Object.keys(a.job).length===4&&JSON.stringify(a.input)===JSON.stringify(job.q_ml_s));
 requireOK(a.fields.length===2&&a.requested.length===2&&array(a.times_ms,20));
 requireOK(await sha256(JSON.stringify(a.requested[0]))==='3d1fefd61352162caa51b1eb12f285bb222416adb221fa389c8348a01ca257ea','baseline');
 const geo=geometry(a,ref),fields=[0,1].map(i=>decode(geo,a,i));
 const angle=fields[0].rows.map((r,i)=>difference(r.slice(7),fields[1].rows[i].slice(7)));
 requireOK(array(angle,20));
 return {a,job,geo,fields,angle,hash,text}
}
function recompare(doc,base,trial){
 const x=doc.a.match;
 return [base,trial].map((model,arm)=>doc.fields[arm].rows.map((r,t)=>{
  let d=0;
  for(let [i,j]of x)for(let k=0;k<3;k++)d+=(model.uv[3*(4163*t+i)+k]-doc.fields[arm].uv[3*(doc.fields[arm].count*t+j)+k])**2;
  return {rmse:Math.sqrt(d/x.length),jet:difference(r.slice(7),model.rows[t].slice(7))}
 }))
}

let s$2,api$1,apply,session$2,wait=null,seen='',active$1=false,error$1='',monitor='',generation$1=0;
const match=(q,v)=>q.length===v.length&&q.every((a,i)=>Math.abs(a-v[i])<1e-9);
const badge=d=>d.name==='original'?L('原始仿真','Original run'):d.name==='roi20'?L('20% 阈值复算','20% threshold run'):d.name==='local'?L('本机求解','Local solve'):L('导入结果','Imported field');
const role$1=i=>i?L('输入','Supplied'):L('通用','Generic');
const msg=e=>({'409':L('本机正在处理另一项任务。','A different local job is running.'),'503':L('未检测到本机求解器。','The local solver is unavailable.'),'507':L('本机空间不足。','Insufficient disk space.'),'400':L('请复核波形与周期。','Check the inlet samples and period.')}[e.message]||L('请复核 PG-01 文件、网格和校验值。','Check the PG-01 file, mesh and checksum.'));
async function request$2(key,payload){
 if(!ready$2())throw Error('host');
 const h={'Content-Type':'application/json'};if(session$2?.token)h['X-PulseGuard']=session$2.token;
 const res=await transport(key,{cache:'no-store',credentials:'omit',headers:h,...(payload?{method:'POST',body:JSON.stringify(payload)}:{})});
 if(!res.ok)throw Error(String(res.status));
 return key.startsWith('result/')?res.arrayBuffer():res.json()
}
const risk=(r,d)=>Math.max(...r.mass,...r.profile,r.periodic)>=1||Math.max(...d.rows.map(q=>q[6]))>=5;
const describe=(r,f)=>checkRow(risk(r,f)?'review':'ok',L('端口、入口、周期峰值偏差','Port, inlet and cycle deviations'),[Math.max(...r.mass),Math.max(...r.profile),r.periodic].map(v=>F(v,3)+'%').join(' / '),L('最大颈面净流比 ','Peak neck imbalance ')+F(Math.max(...f.rows.map(q=>q[6])),2)+'%');
function idealPanel(m){
 const d=m.stale?null:m.cfd;
 return `<section class="card pad content" id="ic-panel">
 ${cardTitle('cpu',L('理想分叉双入口求解','Paired idealized solves'),flag('COMSOL 6.2','info'))}
 <div class="row gap-sm">${btn('ic-example',L('原始仿真','Original run'),'play','tiny','data-v="original"')}${btn('ic-example',L('测流阈值 20%','MRI cut at 20%'),'waves','tiny','data-v="roi20"')}</div>
 <p class="fine gap-sm">${L('调用同一理想分叉模型，对通用波形和输入波形分别求解两拍。末周期保留 20 个时相，每相重新计算射流方向、压力和流量。','Solve two beats on the same idealized model for each inflow. Review 20 final-cycle phases with jet direction, pressure and flow.')}</p>
 <div class="row">${btn('ic-save',L('导出任务','Export job'),'download','tiny',m.stale?'disabled':'')}${btn('ic-open',L('导入任务或结果','Import job or result'),'upload','tiny')}<input id="ic-in" type="file" hidden accept=".pgideal,.pgidealflow"></div>
 ${kitDownload()}<div id="ic-local" aria-live="polite" class="gap-sm"></div>
 <details class="gap-sm"><summary>${L('运行方法与质控','Protocol and quality checks')}</summary><p>${L('通过「全部工具」连接本机后可直接运行，也可将 .pgideal 拖到工具包的 Ideal.cmd，完成后导入 result.pgidealflow。P2/P1，每拍 80 步，端口、入口或周期偏差达到 1%，或局部净流比达到 5% 将提示复核。这些是工程预警。','Connect from All tools or drop .pgideal on Ideal.cmd in the local kit. Import result.pgidealflow. P2/P1 uses 80 steps per beat. The port, inlet and cycle checks flag 1%, and the local check flags 5%. These are engineering alerts.')}</p></details>
 ${d?`<div id="ic-details" class="gap"><b>${badge(d)}</b><p class="fine">${d.a.nodes.toLocaleString()} ${L('顶点','vertices')} · ${d.a.tets.toLocaleString()} ${L('四面体','tetrahedra')} · ${L('颈面','neck')} x = 1.72 mm</p>
 ${d.a.fields.map((q,i)=>`<b>${role$1(i)}</b>${describe(q,d.fields[i])}`).join('')}
 <p class="fine">${L('固定网络瘤囊内 ','Matched ')}${d.a.match.length} / ${d.a.frozen_sac} ${L('个顶点与仿真坐标一致，容差 0.00001 mm。速度误差仅计这些点。方向比较使用相同的 800 个颈面采样点。','network sac vertices within 0.00001 mm. Velocity errors use the matched points. Angles use the same 800 neck samples.')}</p>
 <div class="row gap-sm">${btn('ic-table',L('逐相指标','Phase data'),'file-spreadsheet','tiny')}${btn('ic-vtk','VTK','download','tiny')}${btn('ic-packet',L('完整场','Field file'),'download','tiny')}${btn('ic-html',L('图文报告','HTML report'),'file-text','tiny')}</div>
 <details class="gap-sm"><summary>SHA-256</summary><div class="fine mxhash">${d.hash}<br>COMSOL · ${d.a.model_sha256}</div></details></div>`:''}</section>`
}
function idealStats(m){
 const d=m.cfd;
 return !d||m.stale?'':`<section class="card pad" id="ic-stats">${cardTitle('chart-line',L('两组仿真的射流夹角','Angle between simulated jets'),flag(badge(d),'info'))}
 <div class="stats" id="ic-nums"></div><div class="plot"><canvas id="ic-angle"></canvas></div>
 <div id="ic-p" class="fine"></div>
 <p class="fine gap-sm">${L('箭头是三维射流在当前视角下的投影。红色箭头和角差由颈面正向速度加权得到，不比较压力大小。','Arrows show projections of the 3D jets. The direction is weighted by inward neck velocity. Angles use full 3D vectors.')}</p>
 ${btn('ic-vectors',L('导出两组速度与压力','Export velocity and pressure'),'download','text gap-sm')}</section>`
}
function arrow(j){
 return (g,P)=>{
  const [x,y]=P.p(1.72,0,0),a=P.R.reduce((s,u,i)=>s+u*j[i],0),b=-P.U.reduce((s,u,i)=>s+u*j[i],0);
  const f=num$2(2.75*P.z,28,100)/Math.hypot(...j),w=Math.hypot(a,b)*f;
  g.save();g.translate(x,y);g.rotate(Math.atan2(b,a));
  g.beginPath();g.moveTo(0,0);g.lineTo(w,0);g.strokeStyle='#ffffffe0';g.lineWidth=5;g.stroke();g.lineWidth=2.5;g.strokeStyle='#dc3a33';g.stroke();
  g.fillStyle='#dc3a33';g.beginPath();g.arc(0,0,3,0,2*Math.PI);g.fill();
  if(w>6){g.beginPath();g.moveTo(w+5,0);g.lineTo(w-5,-5);g.lineTo(w-5,5);g.closePath();g.fill();}
  g.restore();
 }
}
function showScenes(m,t,el,net,i,mode=m.mode){
 const w=net?i?m.trial:m.base:m.cfd.fields[i];
 const points=net?{uv:w.uv,count:4163}:w;
 renderScene(el,{obj:'point',mode,raw:net?D.point:m.cfd.a.shape,points,it:t,limit:1.1,annotate:arrow(w.rows[t].slice(7))});
}
function idealDraw(m,it){
 const d=m.cfd;if(!d||m.stale||!$('#ic-stats'))return;
 const k=maxi(d.angle),f=d.fields;
 $('#ic-nums').innerHTML=[L('当前相位','This phase'),L('全周期均值','Mean'),L('最大角差','Peak')+' · '+5*k+'%'].map((x,j)=>stat(x,F([d.angle[it],avg$1(d.angle),d.angle[k]][j],2),'°')).join('');
 chart($('#ic-angle'),[d.angle],it,{digits:2,fill:true});
 $('#ic-p').textContent=L('当前相位瘤内平均表压（顶点均值）','Sac gauge pressure at this phase (vertex mean)')+' · '+f.map((x,k)=>role$1(k)+' '+F(x.pressure[it],1)+' Pa').join('  /  ');
}
function controls(){
 const el=$('#ic-local');if(!el||S.page!=='predict')return;
 let html='',r=session$2?.idealRun;
 if(error$1)html+=' <p class="fine warn">'+ea(error$1)+'</p>';
 if(session$2){
  if(r?.status==='running')html+=`<p class="fine">${L('本机正在求解，请保持服务开启。','Local solve in progress. Keep the service open.')} ${jobProgress(r)}</p>`;
  else if(r?.status==='failed')html+=`<p class="fine warn">${L('请查看本机日志','Inspect the local log')} · runs/${ea(r.id)}/solve.log</p>`;
  else if(session$2.busy)html+='<p class="fine">'+L('本机正在计算另一任务。','Another local job is active.')+'</p>';
  else if(session$2.solver&&session$2.ready)html+=btn('ic-start',L('在本机运行 COMSOL','Run COMSOL here'),'play','primary full',s$2.stale||active$1?'disabled':'');
  else html+='<p class="fine warn">'+L('请检查可用空间及 COMSOL 安装。','Check available disk and COMSOL installation.')+'</p>';
  html+='<div class="row gap-sm">'+(r?.status==='done'&&r.id!==seen?btn('ic-latest',L('上次结果','Last solve'),'download','tiny'):'')+btn('ic-history',L('任务记录','Job history'),'history','tiny')+'</div>';
 }
 el.innerHTML=html;
}
async function attach(buffer,where,sha='',automatic=false){
 const tick=generation$1,input=s$2.edit;
 const d=await readIdeal(buffer,D.point,sha);
 if(S.page!=='predict'||generation$1!==tick||s$2.edit!==input)return;
 if(automatic&&(s$2.stale||!match(s$2.q,d.job.q_ml_s)))return;
 if(!automatic&&s$2.stale&&!confirm(L('载入文件将替换未运行的波形，继续吗？','Replace the unsolved input with this waveform?')))return;
 d.name=where;api$1.stop();error$1='';await apply(d.job.q_ml_s,'custom',d);
 await api$1.render();window.scrollTo(0,0);return true
}
async function loadRun(row,auto=false){
 if(await attach(await request$2('result/'+row.id),'local',row.sha256,auto))seen=row.id;
}
async function refresh$1(){
 clearTimeout(wait);
 if(!ready$2())session$2=null;
 if(!ready$2()||S.page!=='predict'){controls();return}
 try{
  const x=await request$2('session');session$2=x.records&&'idealRun' in x?x:null;
  if(session$2?.idealRun?.status==='done'&&monitor===session$2.idealRun.id){
   monitor='';await loadRun(session$2.idealRun,true);
  }
 }catch{session$2=null;}
 controls();
 if(session$2?.busy&&S.page==='predict')wait=setTimeout(refresh$1,4200);
}
function idealBind(m,a,run){
 s$2=m;api$1=a;apply=run;generation$1++;
 $('#ic-in').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{
   if(f.size>22*1024**2)throw Error('size');
   if(f.name.toLowerCase().endsWith('.pgideal')){
    if(f.size>8192)throw Error('job');
    const job=JSON.parse(await f.text());
    const check=idealJob(job.q_ml_s);
    if(check.case!==job.case||check.period_ms!==job.period_ms||check.schema!==job.schema||Object.keys(job).length!==4)throw Error('job');
    if(!confirm(L('载入该任务的波形并运行点云预测？','Use this job waveform for a point prediction?')))return;
    api$1.stop();await apply(check.q_ml_s,'custom');return api$1.render()
   }
   await attach(await f.arrayBuffer(),'external');
  }catch(e){toast(msg(e));}
 };
 refresh$1();
}
function idealDirty(){
 for(let id of ['#ic-stats','#ic-details'])if($(id))$(id).hidden=true;
 const btn=$('[data-act="ic-save"]');if(btn)btn.disabled=true;
 controls();
}
async function idealAction(k,v){
 try{
  if(k==='ic-open')return $('#ic-in').click();
  if(k==='ic-history'&&ready$2())return await records(request$2,'ideal',q=>loadRun(q));
  if(k==='ic-latest'&&session$2?.idealRun?.status==='done')return await loadRun(session$2.idealRun);
  if(k==='ic-example'&&['original','roi20'].includes(v)){
   const catalog=await data('idealcase'),r=await studyFile('idealcase_'+v+'.json');if(!r.ok)throw Error('HTTP');
   return await attach(await r.arrayBuffer(),v,catalog[v].sha256)
  }
  if(s$2.stale)return toast(L('请先运行当前输入。','Run the current prediction first.'));
  if(k==='ic-save')return save('PulseGuard-PG01.pgideal',JSON.stringify(idealJob(s$2.q)));
  if(k==='ic-start'&&session$2?.solver&&!active$1&&!session$2.busy){
   if(!confirm(L('使用当前输入和通用波形运行两组 PG-01 COMSOL 求解？本机须保持运行至完成。','Run the PG-01 pair for the supplied and generic inflows? Keep the computer on until completion.')))return;
   active$1=true;error$1='';controls();
   const r=await request$2('ideal',idealJob(s$2.q));monitor=r.id;await refresh$1();return
  }
  if(s$2.cfd){
   if(k==='ic-packet')return save('PG01-'+s$2.cfd.hash.slice(0,10)+'.pgidealflow',s$2.cfd.text);
   const a=await Promise.resolve().then(function () { return ideal_files; });return await a.output(k,s$2,api$1)
  }
 }catch(e){error$1=msg(e);toast(error$1);}finally{active$1=false;controls();}
}

const m=S.filters;
m.form='measured';m.last='measured';m.net='flux';m.pick='trial';m.mode='points';m.edit='';
const labels=()=>({general:L('通用波形','Generic'),measured:L('MRI 波形','MRI trace'),scaled:L('等均值 MRI','Matched mean'),custom:L('自定义','Custom'),section:L('测流截面','MRI section')});
function validated(q){
 if(![12,20].includes(q.length)||!q.every(x=>Number.isFinite(x)&&x>=1&&x<=4.5))throw Error(L('输入 12 或 20 个等间隔值，每个值为 1–4.5 mL/s。','Enter 12 or 20 equally spaced values between 1 and 4.5 mL/s.'));
 const a=pgWave(q,400);
 if(Math.min(...a)<=0||Math.max(...a)>5)throw Error(L('波形在采样点之间超限，请检查相邻读数。','The waveform overshoots between samples. Check neighbouring values.'));
 return q.length===20?q:pgWave(q)
}
const fmtQ=x=>x.map(a=>F(a,5)).join(', ');
async function infer(q,key,doc=null){
 const wave=validated(q);
 const [w,ref]=await Promise.all([data(m.net),D.ideal[key]?data('ideal_'+key,'ideal_'+key+'.bin'):null]);
 let b=runFlow(D.ideal.general.q,w);
 let parity=0;
 for(let i=0;i<20;i++){
  const n=b.uv.length/20;
  for(let k=0;k<3;k++)parity=Math.max(parity,Math.abs(b.uv[i*n+k]-w.first[i][k]),Math.abs(b.uv[(i+1)*n-3+k]-w.last[i][k]));
 }
 if(parity>1e-5)throw Error('Model check failed · '+parity);
 if(doc)b=runFlow(doc.a.requested[0],w);
 const a=runFlow(wave,w);
 if(doc)doc.errors=recompare(doc,b,a);
 if(!a.rows.flat().every(Number.isFinite))throw Error('Nonfinite prediction');
 const R=ref?new Float32Array(ref):null;
 const angle=a.rows.map((r,i)=>difference(r.slice(7),b.rows[i].slice(7)));
 const errors=doc?doc.errors[1]:R?a.rows.map((r,it)=>{
   let d=0;
   for(let id of w.sac)for(let k=0;k<3;k++)d+=(R[3*(it*w.n+id)+k]-a.uv[it*(w.n+800)*3+id*3+k])**2;
   return {rmse:Math.sqrt(d/w.sac.length),jet:difference(r.slice(7),D.ideal[key].jet[it])}
 }):null;
 Object.assign(m,{trial:a,base:b,angle,ref:R,errors,parity,wave,last:key,used:m.net,stale:false,q:q.slice(),form:key,edit:fmtQ(q),cfd:doc,pick:doc?'pair':'trial'});
 rec('point',{net:m.net,source:key,peak:Math.max(...wave),max_fraction:Math.max(...a.rows.map(r=>r[6]))});
}
async function setup$6(){
 await Promise.all([data('point'),data('ideal')]);
 if(m.transfer){const p=m.transfer;m.transfer=null;await infer(p,'section');}
 else if(!m.trial)await infer(D.ideal.measured.q,'measured');
}
function shell$6(){
 const name=labels()[m.last]+(m.last==='section'&&m.sectionSource?' · '+m.sectionSource.plane:'');
 [['points',L('速度点云','Velocity'),'network'],['shell',L('几何','Geometry'),'box']];
 const opts=[['trial',L('当前预测','Prediction')],['base',L('通用入口','Generic')],...(m.cfd?[['pair',L('两组仿真','CFD pair')],['match',L('预测对照','Network vs CFD')]]:m.errors?[['ref','COMSOL']]:[])];
 const frames=m.cfd&&['pair','match'].includes(m.pick)?[[0,m.pick==='pair'?L('通用 · COMSOL','Generic · COMSOL'):L('输入 · 预测','Supplied · Network')],[1,L('输入 · COMSOL','Supplied · COMSOL')]]:null;
 return title(`<span class="kicker">PG-01</span> / ${L('固定几何','Fixed geometry')} · 896 ms`,L('点云血流预测','Point-cloud prediction'),L('修改入口波形，用已训练的网络现场计算三维速度。该模型仅适用于理想化分叉瘤 PG-01。','Change the waveform and infer 3D velocities in your browser. The trained model is restricted to idealized bifurcation PG-01.'),btn('goto-fold',L('公开病例','MCA cases'),'arrow-right')+btn('netcsv',L('导出预测','Export predictions'),'download','primary',m.stale?'disabled':''))+
 `<div class="grid"><div class="stack">
 <section class="card flowblock"><div class="viewbar">${group('pick',opts,m.pick,L('显示流场','Field'),'small')}<div class="tools">${icons('geometry','box',L('切换管壁与点云','Toggle wall and points'),'aria-pressed="'+(m.mode==='shell')+'"')}${icons('resetcam','rotate-ccw',L('复位','Reset camera'))}${icons('snap','camera',L('保存图像','Save image'))}${icons('expand','maximize',L('全屏','Expand'))}</div></div>
 <div id="predict-out" class="outpanel" ${m.stale?'hidden':''}>${plotframe(frames||[[m.pick==='base'?0:1,m.pick==='ref'?'COMSOL · '+name:m.pick==='base'?L('通用入口预测','Generic prediction'):name+' · '+L('预测','Prediction')]],m.mode==='shell'?'<div></div>':'',20,1.1)}</div>
 <div id="outdated" ${m.stale?'':'hidden'} class="pad">${L('输入已更改，请重新计算以显示结果。','The inputs changed. Run inference to display a new result.')}</div></section>
 <section id="net-result" class="card pad" ${m.stale?'hidden':''}>${cardTitle('chart-line',L('预测与对照','Results and comparison'),flag((m.used==='flux'?L('通量约束','Flux penalty'):L('原始网络','Original'))+' · '+F(m.trial.ms,1)+' ms','info'))}<div id="trial-stats"></div><div class="plot"><canvas id="predangle"></canvas></div>
 <div class="fine">${L('曲线表示当前波形与通用波形的预测射流夹角。计时仅含本次浏览器推理核心，不含下载、几何预处理和绘图。','The curve compares predicted jets for the trial and generic inputs. Timing covers the inference kernel only, excluding downloads, preprocessing and drawing.')}</div>
 <div class="gap-sm" id="net-ref"></div><div class="row gap-sm">${btn('velcsv',L('下载全部速度矢量','Download full vectors'),'file-spreadsheet','text')}${btn('net-json',L('保存参数与质控','Save inputs and QC'),'file-json','text')}</div></section>${idealStats(m)}</div>
 <div class="stack"><section class="card pad">${cardTitle('sliders-horizontal',L('入口设置','Inlet settings'))}
 <label class="field">${L('网络版本','Network')}<select id="net">${[['flux',L('物理约束与瘤颈通量约束','Physics and neck flux')],['original',L('原始点云网络','Original network')]].map(([k,v])=>`<option value="${k}" ${m.net===k?'selected':''}>${v}</option>`).join('')}</select></label>
 <label class="field">${L('波形来源','Input waveform')}<select id="waveSource">${Object.entries(labels()).filter(([k])=>k!=='section'||m.form==='section').map(([k,v])=>`<option value="${k}" ${m.form===k?'selected':''}>${v}</option>`).join('')}</select></label>
 <label class="field">${L('等间隔流量','Flow samples')} · mL/s<textarea id="inputWave" class="nums" spellcheck="false" rows="5" maxlength="600">${ea(m.edit)}</textarea></label>
 <p class="fine">${L('12 或 20 个数，范围 1–4.5 mL/s。不含重复终点。12 个样本将按周期插值至 20 相。','Provide 12 or 20 values in 1–4.5 mL/s, with no duplicate endpoint. A periodic interpolation maps 12 samples to 20 phases.')}</p>
 <div class="row gap-sm">${btn('scale-down','−5%','','tiny')}${btn('scale-up','+5%','','tiny')}${btn('wave-reset',L('重置','Restore'),'rotate-ccw','tiny')}</div>
 <p id="net-err" class="review gap-sm" role="alert" hidden></p>${btn('infer',L('运行点云预测','Run prediction'),'play','primary full gap')}
 </section>
 ${compareCard(m.stale?null:{kind:'ideal',q:m.q,rr:896,venc:m.last==='section'?m.sectionSource?.venc:null})}
 ${idealPanel(m)}
 <section class="card pad content">${cardTitle('shield-check',L('适用范围','Model limits'))}
 <p>${L('空间编码来自固定网格与管壁点云，网络按流量、流量变化和时相预测 3,363 个顶点及 800 个颈面采样点。','The wall and mesh are encoded on one geometry. Flow, waveform change and phase condition predictions at 3,363 vertices and 800 section samples.')}</p>
 <p>${L('预设波形可直接对照仿真。自定义输入可通过导出任务或本机求解获得数值对照。新解剖请转至网格工作区。','Presets include a simulation reference. Use a job file or the local solver to compare custom inputs. Use the mesh workspace for other anatomies.')}</p>
 ${btn('ablation',L('查看五次配对训练','Review five paired runs'),'chart-no-axes-combined','text gap-sm')}
 </section></div></div>`
}
function draw$5(){
 if(m.stale||!m.trial||!$('.vessel'))return;
 const it=S.t,a=m.trial,k=m.pick;
 const points=k==='ref'?{uv:m.ref,count:3363}:{uv:(k==='base'?m.base:a).uv,count:4163};
 if(m.cfd){
  const els=$$('.vessel');
  if(k==='match'||k==='pair'){
   showScenes(m,it,els[0],k==='match',k==='match'?1:0);showScenes(m,it,els[1],false,1);
  }else showScenes(m,it,els[0],true,k==='base'?0:1);
  idealDraw(m,it);
 }else renderScene($('.vessel'),{obj:'point',mode:m.mode,raw:D.point,points,it,limit:1.1});
 tick([m.base.rows.map(r=>r[2]),m.wave],[L('通用','Generic'),L('试算','Trial')],896,it,k==='base'?0:1);
 const r=a.rows[it];$('#trial-stats').innerHTML=`<div class="stats">${stat(L('试算速度 P95','Trial sac P95'),F(r[3],3),'m/s')}${stat(L('两预测夹角','Jet angle'),F(m.angle[it]),'°')}${stat(L('试算净流比','Trial residual'),F(r[6]),'%')}</div>`;
 chart($('#predangle'),[m.angle],it,{fill:true,digits:2});
 $('#net-ref').innerHTML=m.errors?`<div class="callout">${L('输入波形下预测与 COMSOL 对照','Supplied waveform, network vs COMSOL')} · RMSE ${F(m.errors[it].rmse,4)} m/s · ${L('角差','Angle')} ${F(m.errors[it].jet)}°. ${m.cfd?L('这是数值对照，可能与训练样本重合，不可用作临床验证。','Numerical comparison only. Samples may overlap with training. No clinical inference.') : L('预设包含训练数据。请用留出时相评估泛化表现。','Presets include training samples. Use held-out phases to evaluate generalization.')}</div>`:`<div class="callout warn">${L('没有该波形的独立参照，不能评价预测准确性。','No independent reference for this waveform. Accuracy is unknown.')}</div>`;
}
let stop=()=>{};
function dirty(){
 stop();m.stale=true;$('#predict-out').hidden=$('#net-result').hidden=true;$('#outdated').hidden=false;
 $('[data-act=netcsv]').disabled=true;idealDirty();refreshCompare(null);
}
function updateQ(q,key){m.form=key;m.edit=fmtQ(q);$('#inputWave').value=m.edit;$('#waveSource').value=key;dirty();}
function input(){const s=$('#inputWave').value.trim().split(/[\s,，;；、]+/);const a=s.map(v=>/^\d+(?:\.\d+)?$/.test(v)?+v:NaN);validated(a);return a}
function bind$5(api){
 stop=api.stop;for(let el of $$('.vessel'))controls$1(el,'point',draw$5);idealBind(m,api,infer);
 $('#net').onchange=e=>{m.net=e.target.value;dirty();};
 $('#waveSource').onchange=e=>{
  m.form=e.target.value;
  if(D.ideal[m.form])updateQ(D.ideal[m.form].q,m.form);
  else if(m.form==='section'&&m.q)updateQ(m.q,'section');else dirty();
 };
 $('#inputWave').oninput=e=>{m.edit=e.target.value;$('#waveSource').value=m.form='custom';dirty();};
}
async function action$6(k,v,el,api){
 if(k.startsWith('ic-'))return idealAction(k,v);
 if(k==='pick'){m.pick=v;await api.render();}
 if(k==='geometry'){m.mode=m.mode==='points'?'shell':'points';await api.render();}
 if(k==='wave-reset')updateQ(D.ideal.measured.q,'measured');
 if(k==='scale-down'||k==='scale-up'||k==='infer'){
  try{
    let q=input();$('#net-err').hidden=true;
    if(k!=='infer'){let a=q.map(y=>y*(k==='scale-up'?1.05:.95));validated(a);updateQ(a,'custom');return}
    if(D.ideal[m.form])q=D.ideal[m.form].q;else if(m.form==='section')q=m.q;
    const reuse=m.cfd&&m.form==='custom'&&fmtQ(m.cfd.job.q_ml_s)===m.edit&&m.q.length===q.length;
    el.disabled=true;await infer(reuse?m.cfd.job.q_ml_s:q,m.form,reuse?m.cfd:null);await api.render();
  }catch(e){el.disabled=false;$('#net-err').hidden=false;$('#net-err').textContent=e.message;}
 }
 if(m.stale&&['netcsv','velcsv','net-json'].includes(k))return;
 if(k==='netcsv')csv('PG01-forecast.csv',[['phase_pct','ms','inlet_mL_s','sac_p95_m_s','sac_max_m_s','tilt_deg','residual_pct','jet_x','jet_y','jet_z','vs_generic_deg','reference_rmse_m_s','reference_deg'],...m.trial.rows.map((r,i)=>[...r,m.angle[i],m.errors?.[i]?.rmse,m.errors?.[i]?.jet])]);
 if(k==='velcsv'){
   const w=D[m.used],xyz=parseArray(D.point.x),neck=parseArray(D.point.neck),a=m.trial.uv;
   let rows=[['phase_pct','region','id','x_mm','y_mm','z_mm','u_m_s','v_m_s','w_m_s']];
   for(let t=0;t<20;t++)for(let i=0;i<w.n+800;i++){
    let b=(t*(w.n+800)+i)*3,off=(i<w.n?i:i-w.n)*3;
    rows.push([t*5,i<w.n?'mesh':'section',i,...(i<w.n?xyz:neck).subarray(off,off+3),...a.subarray(b,b+3)]);
   }
   csv('PG01-vectors.csv',rows);
 }
 if(k==='net-json')save('PG01-run.json',JSON.stringify({domain:'PG-01',clinical:false,network:m.used,rr_ms:896,source:m.last,raw_q:m.q,section:m.last==='section'?m.sectionSource:null,conditioned_q:m.wave,time_ms:m.trial.ms,parity:m.parity,rows:m.trial.rows,generic_angle_deg:m.angle,within_dataset_errors:m.errors,solver:m.cfd?{units:m.cfd.a.units,source:m.cfd.name,sha256:m.cfd.hash,model_sha256:m.cfd.a.model_sha256,common_vertices:m.cfd.a.match.length,matched_of:m.cfd.a.frozen_sac,requested:m.cfd.a.requested,vs_generic_deg:m.cfd.angle,network_comparison_by_arm:m.cfd.errors}:null},null,2));
 if(k==='ablation')modal(L('五次配对训练','Five paired training runs'),`<p>${L('同一理想化几何，留出 8 个时相样本。误差相对于 COMSOL。','Eight time samples withheld on one idealized geometry. Errors use COMSOL as reference.')}</p><div class="scroll gap"><table><thead><tr><th>${L('方法','Method')}</th><th>RMSE (m/s)</th><th>MAE (°)</th><th>${L('净流比','Residual')}</th></tr></thead><tbody>${[[L('线性插值','Linear'),'0.04875','1.371','2.237%'],[L('周期样条','Spline'),'0.05310','1.708','2.241%'],[L('监督学习','Supervision'),'0.04690','1.770','2.360%'],[L('加入物理残差','Add physics'),'0.04615','1.753','2.420%'],[L('再加通量约束','Add flux'),'0.04268','1.534','0.581%']].map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')}</tbody></table></div><p class="gap">${L('通量约束在 5 次配对中均改善局部流量平衡，在其中 3 次降低矢量误差。线性插值的平均角误差最低。','The flux penalty improved balance in all five pairs and vector error in three. Linear interpolation gave the lowest mean angle error.')}</p>`,true);
}


function agentReading$6(){
 const title='PG-01 · 896 ms',refs=['PG25','PG52'];
 if(m.stale||!m.trial)return {title,metrics:[],refs,note:L('输入已改动，请先重新计算。','Run inference again after editing the inputs.')};
 const p=m.trial.rows[S.t];
 const metrics=[[L('时相','Phase'),(S.t+1)+' / '+m.trial.rows.length],[L('瘤腔速度 P95','Sac speed P95'),F(p[3],3)+' m/s'],[L('两预测夹角','Between predictions'),F(m.angle[S.t],2)+'°'],[L('净流比','Residual'),F(p[6],2)+'%']];
 if(m.errors)metrics.push(['COMSOL RMSE',F(1000*m.errors[S.t].rmse,2)+' mm/s'],[L('相对 COMSOL 角差','Angle vs COMSOL'),F(m.errors[S.t].jet,2)+'°']);
 const note=L('两预测夹角比较当前波形与通用波形。仅当波形有匹配仿真时，才另列相对 COMSOL 的误差。只适用于固定理想分叉。','The angle between predictions compares the trial and generic waveforms. Only matched simulations provide COMSOL errors. This model applies to the fixed idealized bifurcation.');
 return {title,metrics,note,refs,phase:S.t,frames:m.trial.rows.length}

}

var predict = /*#__PURE__*/Object.freeze({
  __proto__: null,
  action: action$6,
  agentReading: agentReading$6,
  bind: bind$5,
  draw: draw$5,
  setup: setup$6,
  shell: shell$6
});

const pairs=[[1,2],[0,2],[0,1]],ink=['#ffc359','#88d1ff','#ff9fbd'];
const axisName=k=>[L('矢状','Sagittal'),L('冠状','Coronal'),L('轴位','Axial')][k];
const portName=(k,split=false)=>k===0?L('入口','Inlet'):split&&k===2?L('出口 2 + 3','Outlets 2 + 3'):L('出口 ','Outlet ')+k;
const unit=v=>v.map(u=>u/(Math.hypot(...v)||1));
function centreAt(s,p){s.ix=ijk(s.mask.affine,p).map((x,i)=>num$2(Math.round(x),0,s.mask.shape[i]-1));}
function locator(s){
 const cap=L('点击定位，滚动切层','Click to locate, scroll to step');
 return `<section class="card flowblock"><div class="viewbar">${group('mx-axis',[2,0,1].map(a=>[a,axisName(a)]),s.axis,L('主切面','Primary slice'),'small')}
 <div class="tools">${icons('mx-minus','zoom-out',L('缩小','Zoom out'))}${icons('mx-plus','zoom-in',L('放大','Zoom in'))}${icons('mx-fit','focus',L('回到截面中心','Locate cut centre'))}</div></div>
 <div class="sliceGrid">${[s.axis,...[0,1,2].filter(k=>k!==s.axis)].map((a,i)=>`<div class="sliceView ${i===0?'lead':''}"><canvas data-cutaxis="${a}" tabindex="0" aria-label="${axisName(a)} · ${cap}"></canvas><span class="corner" data-cutlabel="${a}"></span></div>`).join('')}</div>
 <div class="sliceBottom"><div class="spread"><b id="mx-voxel"></b><span id="mx-ras"></span></div><div class="sliceSlider">${icons('mx-prev','chevron-left',L('上一层','Previous slice'))}<input id="mx-slice" type="range" min="0" max="${s.mask.shape[s.axis]-1}" value="${s.ix[s.axis]}" aria-label="${L('切片','Slice')}">${icons('mx-next','chevron-right',L('下一层','Next slice'))}</div></div>
 <div class="pad"><div class="row mxkeys">${ink.map((color,k)=>`<button type="button" data-act="mx-tab" data-v="${k}" aria-pressed="${k===s.selected}"><i style="background:${color}"></i>${portName(k,s.mask.split_last)}</button>`).join('')}<label class="tickbox"><input type="checkbox" id="mx-other" ${s.showAll?'checked':''}>${L('全部切面','All planes')}</label></div>
 <p class="fine gap-sm">${cap} · ${L('实线为当前裁切面，箭头指向切除侧。若法向垂直于视图，请切换到另一视图。轴名为近似方向。','The solid line marks the selected plane. The arrow points to the discarded side. If it points out of view, switch planes. Axis names are approximate.')}</p></div></section>`
}
function axes(s,el){
 const a=+el.dataset.cutaxis,[i,j]=pairs[a],sp=spacing(s.mask.affine);
 const dim=s.mask.shape,w=el.clientWidth,h=el.clientHeight;
 const W=dim[i],H=dim[j],scale=Math.min(w/(W*sp[i]),h/(H*sp[j]))*(a===s.axis?s.zoom:1);
 const dx=sp[i]*scale,dy=sp[j]*scale,ix=s.ix;
 const lx=W*dx<=w?(w-W*dx)/2:num$2(w/2-dx*(ix[i]+.5),w-W*dx,0);
 const ly=H*dy<=h?(h-H*dy)/2:num$2(h/2-dy*(H-ix[j]-.5),h-H*dy,0);
 const x=t=>lx+dx*(t+.5),y=t=>ly+dy*(H-t-.5);
 return {i,j,a,W,H,dx,dy,lx,ly,x,y,scale}
}
function slice(s,el){
 const c=canvas(el);if(!c)return;const {g,w,h}=c,{i,j,a,W,H,dx,dy,lx,ly,x,y,scale}=axes(s,el);
 const raw=s.raw,d=s.mask.shape,next=s.ix.slice(),tmp=document.createElement('canvas');tmp.width=W;tmp.height=H;
 const ctx=tmp.getContext('2d'),img=ctx.createImageData(W,H),data=img.data;
 for(let yy=0;yy<H;yy++){
  next[j]=H-yy-1;
  for(let xx=0;xx<W;xx++){
   next[i]=xx;let k=(next[0]*d[1]+next[1])*d[2]+next[2],u=(yy*W+xx)*4;
   const v=raw[k],tone=s.image?s.image[k]:13,lab=v>3?[255,156,249]:v===1?[21,213,233]:v===2?[252,112,124]:null;
   for(let h=0;h<3;h++)data[u+h]=lab?.3*tone+.7*lab[h]:tone;
   data[u+3]=255;
  }
 }
 ctx.putImageData(img,0,0);g.imageSmoothingEnabled=scale<11;g.drawImage(tmp,lx,ly,W*dx,H*dy);
 const xx=x(s.ix[i]),yy=y(s.ix[j]);
 function line(x1,y1,x2,y2,color,t=1){g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.lineWidth=t;g.strokeStyle=color;g.stroke();}
 for(let v of [[0,yy,xx-6,yy],[xx+6,yy,w,yy],[xx,0,xx,yy-6],[xx,yy+6,xx,h]])line(...v,'#f5ffffac',.95);
 const aff=s.mask.affine,pos=ras(aff,s.ix),m=spacing(aff),R=unit([aff[0][i],aff[1][i],aff[2][i]]),U=unit([aff[0][j],aff[1][j],aff[2][j]]);
 for(let n of [0,1,2].filter(k=>k!==s.selected&&s.showAll).concat(s.selected)){
   const p=s.mask.planes[n],v=unit(p.normal),strong=n===s.selected,co=ink[n],proj=ijk(aff,p.center);
   const dot=t=>v.reduce((z,q,k)=>z+q*t[k],0);
   const A=dot(R)/scale,B=-dot(U)/scale,r=Math.hypot(A,B);
   const ax=x(proj[i]),ay=y(proj[j]);
   g.save();g.beginPath();g.rect(lx,ly,W*dx,H*dy);g.clip();
   if(Math.abs(proj[a]-s.ix[a])<=.75){
    g.beginPath();g.arc(ax,ay,strong?7:4,0,Math.PI*2);g.strokeStyle=co;g.lineWidth=1.6;g.stroke();
   }
   if(!strong){g.globalAlpha=.78;g.setLineDash([4,4]);}
   if(r*scale>1.e-6){
    const nx=A/r,ny=B/r,t=signed$1(p,pos)/r,xx0=xx-nx*t,yy0=yy-ny*t,size=2*Math.hypot(w,h);
    const offset=(ax-xx0)*(-ny)+(ay-yy0)*nx,cx=xx0-ny*offset,cy=yy0+nx*offset;
    line(xx0-size*ny,yy0+size*nx,xx0+size*ny,yy0-size*nx,co,strong?1.8:1.2);
    if(strong){
     const tx=cx+nx*26,ty=cy+ny*26;
     line(cx,cy,tx,ty,co,2);for(let t of [-1,1])line(tx,ty,tx-7*nx-5*ny*t,ty-7*ny+5*nx*t,co,2);
    }
   }else if(Math.abs(signed$1(p,pos))<.5*m[a]){g.fillStyle=co;g.globalAlpha=.16;g.fillRect(0,0,w,h);}
   g.restore();
 }
 if(scale*5<w*.4){line(14,h-14,14+5*scale,h-14,'#c6d7e8',1.6);g.font='11px Segoe UI';g.fillStyle='#dfecff';g.fillText('5 mm',14,h-21);}
 $('[data-cutlabel="'+a+'"]').textContent=axisName(a)+' · '+(s.ix[a]+1)+' / '+d[a];
}
function updateLocator(s){
 if(!$('#mx-slice'))return;
 $('#mx-slice').value=s.ix[s.axis];$('#mx-voxel').textContent='IJK  '+s.ix.join(' / ');
 $('#mx-ras').textContent='RAS  '+ras(s.mask.affine,s.ix).map(v=>F(v,2)).join(' / ')+' mm';
 $$('[data-cutaxis]').forEach(el=>slice(s,el));
}
function hookLocator(s){
 const move=(a,i)=>{s.ix[a]=num$2(i,0,s.mask.shape[a]-1);updateLocator(s);};
 $('#mx-slice').oninput=e=>move(s.axis,+e.target.value);
 $('#mx-other').onchange=e=>{s.showAll=e.target.checked;updateLocator(s);};
 for(const el of $$('[data-cutaxis]')){
   let drag;
   const mark=e=>{
    const {i,j,dx,dy,W,H,lx,ly}=drag,r=el.getBoundingClientRect();
    s.ix[i]=num$2(Math.floor((e.clientX-r.left-lx)/dx),0,W-1);
    s.ix[j]=num$2(H-1-Math.floor((e.clientY-r.top-ly)/dy),0,H-1);
    updateLocator(s);
   };
   el.onpointerdown=e=>{if(e.button!==0||!e.isPrimary)return;el.setPointerCapture(e.pointerId);drag=axes(s,el);mark(e);};
   el.onpointermove=e=>{if(drag&&el.hasPointerCapture(e.pointerId))mark(e);};
   el.onpointerup=el.onpointercancel=el.onlostpointercapture=()=>drag=null;
   const a=+el.dataset.cutaxis;
   el.onwheel=e=>{e.preventDefault();move(a,s.ix[a]+Math.sign(e.deltaY));};
   el.onkeydown=e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();move(a,s.ix[a]+(e.key==='ArrowUp'?1:-1));}};
 }
}

const check=(b,k='P2')=>{if(!b)throw Error(k)};
const triples=(x,i)=>Array.from(x.subarray(3*i,3*i+3));
// VTK_QUADRATIC_TETRA (24), reference https://vtk.org/doc/nightly/html/classvtkQuadraticTetra.html
const maps=[[0,1],[1,2],[2,0],[0,3],[1,3],[2,3]];
const key=(a,b,n)=>a<b?a*n+b:b*n+a;
async function openQuadratic(box,input,digest){
 check(box.config?.order===2&&input.byteLength<=256*1024**2&&/^[0-9a-f]{64}$/.test(digest)&&await sha256(input)===digest,'P2 SHA-256');
 const raw=await readQuadraticNPZ(input),n=box.base.anatomy.nodes,g=box.view,M=g.cells.length/4;
 const e=raw.edges.dims[0],m=raw.general_neck.dims[1];
 check(e>=6&&e<=6*M&&e<=600000&&m>0&&m<350000);
 const get=(k,...sizes)=>{
  const {dims,values}=raw[k];check(sizes.length===dims.length&&dims.every((a,i)=>a===sizes[i]),k);return values
 };
 const edges=get('edges',e,2),mid=get('mid_mm',e,3);
 const index=new Map(),seen=new Uint8Array(e),cellMid=new Uint32Array(M*6),owner=new Uint32Array(e);
 for(let i=0;i<e;i++){
  const a=edges[2*i],b=edges[2*i+1];check(0<=a&&a<b&&b<n,'index');
  index.set(key(a,b,n),i);
 }
 check(index.size===e,'duplicate edge');
 const x=new Float64Array(3*n);x.fill(NaN);
 for(let i=0;i<M;i++){
  const a=g.cells.subarray(4*i,4*i+4);
  for(let j=0;j<6;j++){
   const [u,v]=maps[j],h=index.get(key(a[u],a[v],n));check(h!=null,'connectivity');
   cellMid[6*i+j]=h;owner[h]=i;seen[h]=1;
  }
  // Reconstruct the exact affine coordinates from the three incident midpoints per face.
  const ids=cellMid.subarray(6*i,6*i+6);
  for(let j=0;j<4;j++)if(!Number.isFinite(x[3*a[j]])){
   const [q,r,s]=[[0,2,1],[0,1,2],[1,2,0],[3,4,0]][j];
   for(let k=0;k<3;k++){
    const xx=mid[3*ids[q]+k]+mid[3*ids[r]+k]-mid[3*ids[s]+k];
    x[3*a[j]+k]=xx;
    check(Math.fround(xx)===g.x[3*a[j]+k]||Math.abs(xx-g.x[3*a[j]+k])<2e-6,'RAS');
   }
  }
 }
 check(seen.every(v=>v>0)&&x.every(Number.isFinite),'isolated DOF');
 for(let j=0;j<e;j++){
  const a=edges[2*j],b=edges[2*j+1];
  for(let k=0;k<3;k++)check(Math.abs(.5*(x[3*a+k]+x[3*b+k])-mid[3*j+k])<=1.e-7,'midpoint');
 }
 const fields=arms$1.map((k,b)=>{
  const u=get(k+'_pts',21,n,4),v=get(k+'_mid',21,e,4),w=get(k+'_neck',21,m,4);
  for(let i=0;i<20*n;i++){
   for(let k=0;k<3;k++)check(Math.fround(u[4*i+k])===g.uv[b][3*i+k],'vertex u');
   check(Math.fround(u[4*i+3])===g.pressure[b][i],'vertex p');
  }
  for(let t=0;t<21;t++)for(let j=0;j<e;j++){
   const a=4*(t*n+edges[2*j])+3,b=4*(t*n+edges[2*j+1])+3,d=4*(t*e+j);
   const expected=(u[a]+u[b])*.5;
   check(Math.abs(v[d+3]-expected)<2.e-6*(1+Math.abs(expected)),'P1 pressure');
   check(Math.abs(v[d])+Math.abs(v[d+1])+Math.abs(v[d+2])<1000,'units');
  }
  return {u,v,w}
 });
 return {digest,input,n,e,x,mid,cellMid,edges,owner,fields,neck:m}
}
function det(a,b,c){
 return a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0])
}
function locate$1(box,xyz){
 check(xyz.length===3&&xyz.every(Number.isFinite),'coordinates');
 const g=box.view,x=box.p2?.x||g.x;
 for(let j=0;j<g.cells.length;j+=4){
  const [q,r,s,t]=g.cells.subarray(j,j+4);
  let inside=true;
  for(let k=0;k<3;k++){
   const h=x[3*q+k],i=x[3*r+k],l=x[3*s+k],m=x[3*t+k];
   if(xyz[k]<Math.min(h,i,l,m)-1e-8||xyz[k]>Math.max(h,i,l,m)+1e-8){inside=false;break}
  }
  if(!inside)continue;
  const a=triples(x,q),v=i=>[x[3*i]-a[0],x[3*i+1]-a[1],x[3*i+2]-a[2]];
  const [b,c,d]=[r,s,t].map(v),f=xyz.map((val,k)=>val-a[k]),w=det(b,c,d);
  if(Math.abs(w)<1.e-14)continue;
  const l=[det(f,c,d)/w,det(b,f,d)/w,det(b,c,f)/w];l.unshift(1-l[0]-l[1]-l[2]);
  if(l.every(z=>z>=-1e-7&&z<=1.0000001))return {cell:j/4,xyz,weights:l,edge:null}
 }
 return null
}
function fromCell(box,cell,weights=[.25,.25,.25,.25]){
 const g=box.view,x=box.p2?.x||g.x;
 check(Number.isInteger(cell)&&cell>=0&&cell*4<g.cells.length,'cell');
 check(weights.length===4&&weights.every(z=>z>=0&&z<=1)&&Math.abs(weights.reduce((u,v)=>u+v,0)-1)<1.e-12);
 const xyz=[0,1,2].map(j=>weights.reduce((t,u,k)=>t+u*x[g.cells[4*cell+k]*3+j],0));
 return {cell,xyz,weights,edge:null}
}
function fromEdge(box,h){
 const p=box.p2;check(p&&Number.isInteger(h)&&h>=0&&h<p.e,'edge');
 const cell=p.owner[h],w=[0,0,0,0],j=p.cellMid.subarray(cell*6,cell*6+6).indexOf(h);check(j>=0);
 for(const id of maps[j])w[id]=.5;
 return {...fromCell(box,cell,w),xyz:triples(p.mid,h),edge:h}
}
function interpolate(box,loc,arm,t){
 check(Number.isInteger(t)&&t>=0&&t<(box.p2?21:20)&&[0,1].includes(arm));
 const {cell,weights:w}=loc,q=box.p2,b=box.view,n=b.x.length/3;
 check(box.config.order===1||q,'load quadratic samples');
 const f=q?.fields[arm],v=[0,0,0,0];
 for(let j=0;j<4;j++){
  const id=b.cells[4*cell+j]+t*n,H=q?w[j]*(2*w[j]-1):w[j];
  for(let k=0;k<3;k++)v[k]+=H*(q?f.u[4*id+k]:b.uv[arm][3*id+k]);
  v[3]+=w[j]*(q?f.u[4*id+3]:b.pressure[arm][id]);
 }
 if(q)for(let j=0;j<6;j++){
  const [a,b]=maps[j],H=4*w[a]*w[b],id=q.cellMid[6*cell+j]+t*q.e;
  for(let k=0;k<3;k++)v[k]+=H*f.v[4*id+k];
 }
 return v
}
function quadraticVTK(box,t){
 const p=box.p2;check(p&&Number.isInteger(t)&&t>=0&&t<=20);
 const {n,e,x,mid,cellMid,fields}=p,cell=box.view.cells,m=cell.length/4;
 const out=['# vtk DataFile Version 3.0','PulseGuard P2/P1 RAS (mm), phase '+t*5+'%, velocity m/s, pressure Pa','ASCII','DATASET UNSTRUCTURED_GRID','POINTS '+(n+e)+' double'];
 for(const xyz of [x,mid])for(let k=0;k<xyz.length;k+=3)out.push(xyz[k]+' '+xyz[k+1]+' '+xyz[k+2]);
 out.push('CELLS '+m+' '+11*m);
 for(let i=0;i<m;i++){
  const c=cell.subarray(4*i,4*i+4).join(' '),mids=cellMid.subarray(6*i,6*i+6);
  out.push('10 '+c+' '+Array.from(mids,a=>a+n).join(' '));
 }
 out.push('CELL_TYPES '+m,'24\n'.repeat(m).trim(),'POINT_DATA '+(n+e));
 for(let i=0;i<2;i++){
  const f=fields[i];
  out.push('VECTORS '+arms$1[i]+'_m_s double');
  for(const [z,len] of [[f.u,n],[f.v,e]])for(let k=4*t*len;k<4*(t+1)*len;k+=4)out.push(z[k]+' '+z[k+1]+' '+z[k+2]);
  out.push('SCALARS '+arms$1[i]+'_Pa double 1','LOOKUP_TABLE default');
  for(const [z,len]of [[f.u,n],[f.v,e]])for(let k=4*t*len+3;k<4*(t+1)*len;k+=4)out.push(String(z[k]));
 }
 return out.join('\n')+'\n'
}

const file=b=>'PG-'+b.base.mesh_sha256.slice(0,10);
const catalog=b=>D.worked?.['025']?.field===b.fileSHA?D.worked['025'].quadratic:null;
const known=b=>b.base.quadratic_sha256||catalog(b)?.sha256;
const vec=(xyz,i)=>xyz.subarray(3*i,3*i+3);
const available=b=>b?.config?.order===1||!!b?.p2;
const label$4=k=>k==='edge'?L('边中点编号','Edge ID'):L('单元编号','Cell ID');
const ready=(b,step)=>b&&b.base?.config&&step==='result';

function initial$1(b,vertex){
 const i=b.view.cells.indexOf(vertex);
 return fromCell(b,i<0?0:Math.floor(i/4))
}
const number=(name,id,max,v)=>`<label class="fine" for="fe-${id}">${name}<input id="fe-${id}" min="0" max="${max}" type="number" value="${v}" step="1"></label>`;
function elementCard(s){
 const b=s.box;if(!ready(b,s.tab))return '';
 const q=b.p2,sec=b.config.order===2;
 const hdr=cardTitle('scan-line',L('单元内速度与压力','Velocity and pressure inside a cell'),flag('P'+b.config.order+'/P1','info'));
 if(sec&&!q){
  const ref=catalog(b),manual=known(b),auto=ref||b.jobId&&manual;
  return `<section id="fe-panel" class="card pad">${hdr}
   <p class="fine">${L('载入原始二次元数据后，可在四面体内插值、读取每个边中点、导出十节点 VTK。仅用四个顶点不能恢复二次速度。','Load the original quadratic data for in-cell interpolation, midpoint probes and ten-node VTK. Four vertices alone cannot recover a quadratic velocity field.')}</p>
   <div class="row gap-sm">${auto?btn('mx-fe-load',L('载入高阶场','Load quadratic field')+(ref?' · '+F(ref.parts.reduce((a,v)=>a+v.bytes,0)/2**20,1)+' MiB':''),'download','primary tiny'):''}
   ${manual?btn('mx-fe-open',L('载入 edges.npz','Open edges.npz'),'upload','tiny'):''}<input hidden id="fe-npz" type="file" accept=".npz"></div>
   <p class="fine gap-sm" id="fe-status" aria-live="polite">${manual?L('本机复算文件在 fields/edges.npz。载入时核对文件摘要、顶点场和每条边的坐标。','A local solve saves fields/edges.npz. Loading checks the checksum, vertex fields and every midpoint.'):L('此旧版结果未绑定高阶文件，请使用本机原始结果或新版求解工具重新导出。','This older packet has no linked quadratic file. Use the native solver output or re-export with the current tool kit.')}</p></section>`
 }
 const loc=b.location??=initial$1(b,s.probe);
 return `<section id="fe-panel" class="card pad">${hdr}
 <div class="fine">${q?L('速度按二次基函数插值，压力按一次基函数插值。已校验 ','Quadratic velocity and linear pressure. Verified ')+q.e.toLocaleString()+L(' 个边中点。',' edge midpoints.'):L('速度和压力均采用四节点线性插值。','Velocity and pressure use four-node linear interpolation.')} ${L('编号从 0 开始。坐标超出网格时不外推。','Indices start at zero. No extrapolation outside the mesh.')}</div>
 <div class="fe-ids gap-sm">
 <div>${number(label$4('cell'),'cell',b.base.anatomy.tets-1,loc.cell)}${btn('mx-fe-cell',L('单元中心','Centre'),'focus','tiny')}</div>
 ${q?`<div>${number(label$4('edge'),'edge',q.e-1,loc.edge??q.cellMid[6*loc.cell])}${btn('mx-fe-edge',L('取中点','Midpoint'),'crosshair','tiny')}</div>`:''}
 </div>
 <div class="mxprobe gap-sm">${['R','A','S'].map((a,j)=>`<label>${a} · mm<input type="number" step="any" id="fe-coord${j}" value="${loc.xyz[j]}"></label>`).join('')}${btn('mx-fe-find',L('插值','Interpolate'),'scan-line','tiny')}</div>
 <p id="fe-status" class="fine gap-sm" aria-live="polite"></p><div id="fe-results">
 <p class="fine" id="fe-loc"></p>
 <div id="fe-table"></div><div class="mxplot"><canvas id="fe-plot"></canvas></div>${timelineLegend(flowLabel(0)+' · m/s',flowLabel(1)+' · m/s')}
 <div class="row gap-sm">${btn('mx-fe-mark',L('高亮单元','Highlight cell'),'box','tiny','aria-pressed="'+!!b.markCell+'"') + btn('mx-fe-export',L('插值点时序','Probe trace'),'download','tiny')}${q?btn('mx-fe-vtk',L('二次元 VTK','Quadratic VTK'),'download','tiny')+btn('mx-fe-save','edges.npz','download','tiny'):''}</div>
 ${q?`<details class="gap-sm"><summary>SHA-256 · P2</summary><div class="fine mxhash">${q.digest}</div></details>`:''}</div></section>`
}
function plotData(b){
 return arms$1.map((arm,i)=>Array.from({length:20},(_,t)=>{
  const [u,v,w,p]=interpolate(b,b.location,i,t);return [u,v,w,Math.hypot(u,v,w),p]
 }))
}
function drawElement(s){
 const b=s.box;if(!$('#fe-loc')||!b.location||!available(b)||b.editLocation)return;
 const q=b.location,y=plotData(b),t=S.t;
 $('#fe-loc').textContent=label$4('cell')+' '+q.cell+(q.edge===null?'':' · '+label$4('edge')+' '+q.edge)+' · '+L('重心坐标 ','Barycentric coordinates ')+q.weights.map(x=>F(x,5)).join(' / ');
 sampleTable($('#fe-table'),t*5+'%',y.map(line=>line[t]),5,3);
 chart($('#fe-plot'),y.map(v=>v.map(r=>r[3])),t,{fill:true});
}
function markElement(b,g,P){
 if(!b.markCell||!b.location||b.editLocation)return;
 const {cell,xyz}=b.location,points=b.p2?.x||b.view.x;
 const pts=Array.from(b.view.cells.subarray(4*cell,4*cell+4),i=>P.p(...vec(points,i)));
 g.save();g.strokeStyle=S.dark?'#ffd779':'#185996';g.lineWidth=1.7;
 g.beginPath();for(const [a,b]of maps){g.moveTo(pts[a][0],pts[a][1]);g.lineTo(pts[b][0],pts[b][1]);}g.stroke();
 const [x,y]=P.p(...xyz);
 g.fillStyle='#fdbe3e';g.strokeStyle='#27113a';g.beginPath();g.arc(x,y,4.2,0,Math.PI*2);g.fill();g.stroke();g.restore();
}
function setPoint(s,loc,api){
 const b=s.box;
 if(!loc){
  b.editLocation=true;$('#fe-results').hidden=true;
  $('#fe-status').textContent=L('点不在网格内，未生成插值结果。','Point outside the mesh. No interpolation was performed.');api.draw();return
 }
 b.location=loc;b.editLocation=false;b.markCell=true;$('#fe-results').hidden=false;$('#fe-status').textContent='';
 $('#fe-cell').value=loc.cell;
 if(b.p2)$('#fe-edge').value=loc.edge??b.p2.cellMid[loc.cell*6];
 loc.xyz.forEach((v,i)=>$('#fe-coord'+i).value=v);
 $('[data-act="mx-fe-mark"]').setAttribute('aria-pressed','true');api.draw();
}
async function getEdges(s,api,request,f=null){
 const b=s.box,ref=catalog(b);
 const msg=(text)=>{if(S.page==='mesh'&&s.box===b&&$('#fe-status'))$('#fe-status').textContent=text;};
 if(b.opening)return;
 b.opening=true;msg(L('读取并核对高阶速度场…','Opening and verifying quadratic data…'));
 try{
  let bytes;
  if(f){
   if(!/\.npz$/i.test(f.name)||f.size>256*1024**2)throw Error('NPZ');
   bytes=await f.arrayBuffer();
  }else if(ref){
   const list=[];
   for(let [j,part] of ref.parts.entries()){
    const response=await fetch('./data/mids_025_'+j+'.bin');
    if(!response.ok)throw Error('HTTP');
    const chunk=await response.arrayBuffer();
    if(chunk.byteLength!==part.bytes||await sha256(chunk)!==part.sha256)throw Error('file');
    list.push(chunk);
   }
   bytes=await new Blob(list).arrayBuffer();
  }else if(b.jobId&&known(b))bytes=await request('quadratic/'+b.jobId);
  else throw Error('Source');
  const q=await openQuadratic(b,bytes,known(b));if(S.page!=='mesh'||s.box!==b)return;
  b.p2=q;b.location=null;if(s.tab==='result')await api.render();
 }catch(e){msg(L('未能验证高阶场，请核对该次求解的 edges.npz、版本和网络。','Could not verify the field. Check the matching edges.npz, packet version and connection.'));}finally{b.opening=false;}
}
function bindElement(s,api,request){
 if(!$('#fe-panel'))return;
 if($('#fe-npz'))$('#fe-npz').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';
  if(f)await getEdges(s,api,request,f);
 };
 const b=s.box;b.editLocation=false;
 for(let id of ['cell','edge','coord0','coord1','coord2']){
  const el=$('#fe-'+id);
  if(el)el.oninput=()=>{
    b.editLocation=true;$('#fe-results').hidden=true;
    $('#fe-status').textContent=L('位置已修改，请选择单元中心、边中点或按坐标插值。','Position changed. Confirm the cell centre, midpoint or coordinates.');api.draw();
  };
 }
}
async function actElement(s,k,api,request){
 const b=s.box;if(!ready(b,s.tab))return;
 if(k==='mx-fe-open')return $('#fe-npz')?.click();
 if(k==='mx-fe-load')return getEdges(s,api,request);
 if(!available(b))return;
 if(k==='mx-fe-find'||k==='mx-fe-cell'||k==='mx-fe-edge'){
  try{
   const v=id=>$('#fe-'+id).valueAsNumber;
   return setPoint(s,k==='mx-fe-cell'?fromCell(b,v('cell')):k==='mx-fe-edge'?fromEdge(b,v('edge')):locate$1(b,[0,1,2].map(i=>v('coord'+i))),api)
  }catch{toast(L('请检查编号或坐标范围。','Check the ID or coordinates.'));return}
 }
 if(b.editLocation)return;
 if(k==='mx-fe-mark'){
  b.markCell=!b.markCell;$('[data-act="mx-fe-mark"]').setAttribute('aria-pressed',String(b.markCell));api.draw();return
 }
 if(k==='mx-fe-export'){
  const q=b.location,h=['arm','phase_pct','ms','order','cell','edge','R_mm','A_mm','S_mm','w0','w1','w2','w3','u_m_s','v_m_s','w_m_s','speed_m_s','pressure_Pa','field_sha256'];
  csv(file(b)+'-interpolation.csv',[h,...plotData(b).flatMap((a,i)=>a.map((v,t)=>[arms$1[i],5*t,b.config.period_ms*t/20,b.config.order,q.cell,q.edge,...q.xyz,...q.weights,...v,b.fileSHA]))]);
 }
 if(k==='mx-fe-save'&&b.p2)return save(file(b)+'-edges.npz',b.p2.input,'application/octet-stream');
 if(k==='mx-fe-vtk'&&b.p2)return save(file(b)+'-P2-'+S.t*5+'pct.vtk',quadraticVTK(b,S.t),'application/octet-stream')
}


// Rows are transposed when the two conditions are easier to compare in columns.
function sampleTable(node,head,v,digits,pressure){
 const labs=['R','A','S','|v|','p'];
 const value=(i,k)=>F(v[i][k],k===4?pressure:digits);
 const stacked=node.clientWidth>0&&node.clientWidth<560;
 const caption=L('速度分量与模长使用 m/s，压力使用 Pa。','Velocity components and speed in m/s. Pressure in Pa.');
 let headers,lines;
 if(stacked){
  headers=[head,flowLabel(0),flowLabel(1)];
  lines=labs.map((s,k)=>[s+(k===4?' · Pa':' · m/s'),value(0,k),value(1,k)]);
 }else {
  headers=[head,'R','A','S','|v| · m/s','p · Pa'];
  lines=v.map((r,i)=>[flowLabel(i),...r.map((_,k)=>value(i,k))]);
 }
 node.innerHTML=`<div class="mxtable ${stacked?'fe-narrow':''}"><table aria-label="${caption}"><thead><tr>${headers.map(x=>'<th scope="col">'+x+'</th>').join('')}</tr></thead><tbody>${lines.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`;
}
function elementReport(b,table){
 if(!available(b)||!b.location||b.editLocation)return '';
 const p=b.location,y=plotData(b);
 const term=p.edge===null?'':' · '+label$4('edge')+' '+p.edge;
 return `<section class="pg-local"><h2>${L('单元内插值','In-cell interpolation')} · P${b.config.order}/P1</h2>
 <p>${label$4('cell')} ${p.cell}${term} · RAS (mm) ${p.xyz.map(x=>F(x,8)).join(' / ')}<br>
 ${L('重心坐标','Barycentric coordinates')} ${p.weights.map(x=>F(x,8)).join(' / ')}<br>
 ${L('编号从零开始。前三列速度对应 R、A、S 三轴，单位 m/s。压力单位 Pa。','Indices are zero-based. Velocity components follow the R, A and S axes in m/s. Pressure in Pa.')}</p>
 ${b.p2?`<small>${L('已核验的边中点','Verified midpoints')}　${b.p2.e}<br>SHA-256 · edges.npz　${b.p2.digest}</small>`:''}
 ${y.map((rows,i)=>`<h3>${flowLabel(i)}</h3>${table(['%','ms','R','A','S','|v| · m/s','p · Pa'],rows.map((v,t)=>[5*t,F(t*b.config.period_ms/20,2),...v.map((z,k)=>F(z,k===4?4:6))]))}`).join('')}</section>`
}

const start=s=>'PG-'+s.box.base.mesh_sha256.slice(0,10);
const tabs=s=>group('mx-cut',cuts.map(k=>[k,segTitle(k)]),s.seg,L('瘤颈定义','Neck definition'),'small');
const nameOfCase=s=>s.box?.base?.config?'COMSOL · P'+s.box.config.order+'/P1 · '+segTitle(s.seg):L('网格复核','Mesh review')+' · '+segTitle(s.seg);
function settings(s){let z=s.box.base,x=z.config;return 'P'+x.order+'/P1 · '+x.cycles+L(' 周期 · 每周期 ',' cycles · ')+x.steps+L(' 步',' steps/cycle')+' · '+F(x.period_ms,1)+' ms'}
const dotColors=['#1855a9','#af3764','#368eac','#596783'];
function annotate$1(s,g,P,w,h,probe=true){
 const b=s.box.base;
 if(s.ports){
  const f=s.box.view.tris,port=s.box.view.port;
  for(let [k,t] of b.anatomy.ports.entries()){
   g.save();g.fillStyle=dotColors[k];g.globalAlpha=.63;g.beginPath();
   for(let i=0;i<port.length;i++)if(port[i]===k+1){
    for(let j=0;j<3;j++){
     const a=f[i*3+j]*3,xx=P.coords[a],yy=P.coords[a+1];if(!j)g.moveTo(xx,yy);else g.lineTo(xx,yy);
    }
    g.closePath();
   }
   g.fill();g.globalAlpha=1;
   const [x,y]=P.p(...t.center),e=P.p(...t.center.map((u,i)=>u+1.7*t.normal[i]));
   const dx=e[0]-x,dy=e[1]-y,cx=num$2(e[0]+(dx>=0?10:-10),16,w-16),cy=num$2(e[1]+(dy>=0?9:-9),16,h-16);
   g.strokeStyle=dotColors[k];g.lineWidth=1.9;g.beginPath();g.moveTo(x,y);g.lineTo(cx,cy);g.stroke();
   g.beginPath();g.arc(cx,cy,11,0,2*Math.PI);g.fillStyle=S.dark?'#0a1424':'#fff';g.fill();g.stroke();
   g.fillStyle=S.dark?'#f9fcff':'#152538';g.textAlign='center';g.font='bold 10.5px Segoe UI';g.fillText(k?'O'+k:'I',cx,cy+3.25);g.restore();
  }
 }
 if(probe&&s.probeActive){
   const p=portPoint(s.box.view,s.probe),[x,y]=P.p(...p);
   g.save();g.strokeStyle='#101d2b';g.lineWidth=3.8;g.beginPath();g.arc(x,y,5.5,0,Math.PI*2);g.stroke();g.lineWidth=2.3;g.strokeStyle='#ffda61';g.stroke();g.restore();
 }
}
function drawScene(el,s,i,it=S.t,mode=s.mode,report=false){
 const z=s.box.base,arm=arms$1[i],solved=!!z.config;
 renderScene(el,{raw:z.display,obj:'mesh',it,mode,seg:s.seg,labels:false,limit:s.max||s.box.view.limit||1,
  jet:z.report?.[arm][s.seg].jet[it],trace:z.traces?.[arm],points:solved?{uv:s.box.view.uv[i],count:z.anatomy.nodes}:null,
  annotate:(g,P,w,h)=>{annotate$1(s,g,P,w,h,!report);if(!report){markElement(s.box,g,P);s.projections??=[];s.projections[i]=P;}}});
}
function scenePanel(s){
 const z=s.box.base,solved=!!z.config;
 const modes=[['shell',L('几何','Surface')],['section',L('瘤颈','Neck')]];
 if(solved)modes.unshift(['flow',L('流线','Flow')],['points',L('点云','Points')]);
 const names=[flowLabel(0),flowLabel(1)];
 const layout=solved?plotframe((s.focus===2?[0,1]:[s.focus]).map(i=>[i,names[i]]),s.mode==='shell'?' ':legend$1(s.max||s.box.view.limit)):`<div class="viewport"><div class="scene"><div class="modeltag"><b>${L('待复核几何','Geometry review')}</b></div><canvas class="vessel" data-inlet="0" tabindex="0" aria-label="${L('旋转网格','Rotate mesh')}"></canvas></div></div>`;
 return `<section class="card flowblock">${toolbar$1(s.mode,modes)}${layout}
 <div class="pad"><div class="spread mxwrap">${tabs(s)}<label class="tickbox"><input type="checkbox" id="mx-ports" ${s.ports?'checked':''}>${L('端口','Ports')}</label></div>
 ${solved?`<div class="spread mxwrap gap-sm">${group('mx-focus',[[2,L('对照','Compare')],[0,names[0]],[1,names[1]]],s.focus,L('显示条件','Conditions'),'small')}
 <label class="fine mxscale">${L('色阶上限','Scale max')} <input id="mx-limit" type="number" min=".01" max="500" step=".05" value="${s.max||s.box.view.limit}"> m/s</label></div>`:''}
 <div class="fine gap-sm" id="mx-seg-meta"></div></div></section>`
}
function portsPanel(s){
 const b=s.box.base,m=b.anatomy,k=b.topology.distance;
 return `<section class="card pad">${cardTitle('shield-check',L('端口与网格','Ports and mesh'),flag(b.ready?L('贴壁面通过','Closed volume'):L('需复核','Review'),b.ready?'ok':'review'))}
 <div class="stats">${stat(L('顶点','Vertices'),m.nodes)}${stat(L('四面体','Tetrahedra'),m.tets)}</div>
 <div class="mxports gap-sm">${m.ports.map((t,j)=>`<button data-act="mx-port" data-v="${j}" type="button"><i style="background:${dotColors[j]}"></i><span><b>${j?'O'+j:'I'}　${portName(j)}</b><small>${t.center.map(u=>F(u,2)).join(' / ')} mm</small></span><strong>${F(t.area_mm2,2)} mm²</strong></button>`).join('')}</div>
 <p class="fine gap-sm">${L('点击端口返回对应裁切面。坐标为面积加权的端面中心。','Choose a port to inspect its cutting plane. Coordinates are area-weighted centres.')}</p>
 ${checkRow(b.ready?'ok':'review',L('贴壁控制体开边','Open control-volume edges'),k.cv.open_edges,L('贴壁面边界环','Rim components')+' '+k.section.rim_components)}
 ${checkRow('info',L('管腔体积','Lumen volume'),F(m.volume_mm3)+' mm³',L('最小 / 中位网格质量','Min / median mean ratio')+' '+F(m.quality.minMeanRatio,3)+' / '+F(m.quality.medianMeanRatio,3))}
 ${checkRow(m.neck.closure_review?'review':'info',L('投影凸包边界','Projected hull rim'),m.neck.edge_in_fluid_mm==null?'—':F(m.neck.edge_in_fluid_mm)+' mm',L('在流体内部的边缘长度。该截面仅供对照。','Edge length inside the fluid. Use the hull for sensitivity checks.'))}
 <details class="gap-sm"><summary>${L('构网记录和端面法向','Mesh record and normals')}</summary>
 <p class="fine gap-sm">${L('瘤颈标记','Neck band')} · ${m.neck.source==='manual'?L('手工','Manual'):L('自动接触区','Contact region')}　${L('移除分量','Discarded components')} ${+m.discardedComponents} · ${b.reoriented?L('已按 RAS 重排','Reindexed to RAS'):L('保持原始轴序','Native axis order')}</p>
 ${m.ports.map((q,i)=>`<p class="fine gap-sm">${portName(i)}　${q.normal.map(t=>F(t,4)).join(' / ')} · ${q.triangles} △</p>`).join('')}
 <p class="fine gap-sm mxhash">Mesh SHA-256　${b.mesh_sha256}</p><p class="fine mxhash">Mask SHA-256　${b.mask_sha256}</p></details></section>`
}
function sample(z,k,j){
 const i=arms$1.indexOf(k),m=z.base.anatomy,n=m.nodes;const p=z.view.uv[i];
 const values=[];
 for(let t=0;t<20;t++){
   const idx=t*n+j,u=[p[idx*3],p[idx*3+1],p[idx*3+2]];
   values.push([...u,Math.hypot(...u),z.view.pressure[i][idx]]);
 }
 return values
}
function table$2(head,rows){return `<div class="mxtable"><table><thead><tr>${head.map(t=>'<th>'+t+'</th>').join('')}</tr></thead><tbody>${rows.map(row=>'<tr>'+row.map((v,j)=>'<td>'+v+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`}
const originNote=s=>s.example?L('SUB-'+s.example+' · 使用公开标签重新构网。MRI 波形来自另一位志愿者。此例演示完整求解流程，与研究原网格上的点云验证分开统计。','SUB-'+s.example+' · Remeshed from public labels with a different volunteer’s MRI waveform. This worked solve is separate from point model validation on the original mesh.'):'';
const metrics$1=s=>{
 const v=s.box.base.report,t=S.t,k=s.seg;
 const q=arms$1.map(arm=>v[arm][k]);
 return `<div class="stats">${stat(L('射流夹角','Jet angle'),F(v.angles[k][t]),'°')}${stat(L('周期均值','Mean angle'),F(avg$1(v.angles[k])),'°')}</div>
 ${table$2([L('本相位','Phase')+' '+5*t+'%',flowLabel(0),flowLabel(1)],[
 ...[['qin',L('流入','In')+' · mL/s'],['qout',L('流出','Out')+' · mL/s'],['net',L('净流量','Net')+' · mL/s'],['fraction',L('相对不平衡','Imbalance')+' · %']].map(([f,label])=>[label,...q.map(z=>F(z[f][t],3))]),
 [L('射流速度','Jet speed')+' · m/s',...q.map(z=>F(Math.hypot(...z.jet[t]),4))],
 [L('平均不平衡','Mean imbalance')+' · %',...q.map(z=>F(z.mean_fraction,2))]])}
 <p class="fine gap-sm">${L('夹角描述入口改变后的方向差异。相对不平衡为净流量绝对值除以流入量。','Angles describe changes with inflow. Relative imbalance is the absolute net flux divided by inward flux.')}</p>`
};
function qc(s){
 const b=s.box.base,r=b.report;
 const row=(label,fn)=>[label,...arms$1.map(k=>fn(r[k]))];
 return `<section class="card pad">${cardTitle('shield-check',L('数值检查','Numerical checks'))}
 ${table$2(['%',flowLabel(0),flowLabel(1)],[
 row(L('最大端口不平衡','Maximum port imbalance'),v=>F(Math.max(...v.mass_pct.map(Math.abs)),4)),
 row(L('瘤颈周期平均不平衡','Mean neck imbalance'),v=>F(v[s.seg].mean_fraction,4)),
 row(L('末周期首尾差','Cycle endpoint difference'),v=>F(v.periodic_pct,5)),
 row(L('最大入口偏差','Max inlet mismatch'),v=>F(v.profile_max_pct,4))])}
 ${s.example?`<p class="fine gap-sm">${ea(originNote(s))}</p>`:''}
 <p class="fine gap-sm">${L('端口收支、周期重复性和瘤颈收支是三个独立检查。微小的端口误差不能保证局部守恒。','Global port balance, endpoint agreement and neck balance are separate checks. Small port errors do not establish local conservation.')}</p>
 <details class="gap-sm"><summary>${L('原始字段校验','Source verification')}</summary>
 <p class="fine gap-sm">${L('独立重建端口流量最大差','Largest port reintegration difference')} ${Math.max(...arms$1.map(k=>r[k].port_err_ml_s)).toExponential(2)} mL/s<br>${L('独立插值最大差','Largest interpolation difference')} ${Math.max(...arms$1.map(k=>r[k].probe_err_m_s)).toExponential(2)} m/s</p>
 ${['model','java','table','content'].map(k=>`<p class="fine mxhash gap-sm">${k} SHA-256　${b[k+'_sha256']}</p>`).join('')}</details></section>`
}
function analysisPanel(s){
 return `<div class="stack"><section class="card pad">${cardTitle('activity',L('瘤颈通量','Neck flux'))}<div id="mx-summary"></div><div class="mxplot"><canvas id="mx-angle"></canvas></div><div class="fine">${L('每个相位的射流夹角','Jet angle by phase')} · °</div></section>${qc(s)}</div>`
}
function probePanel(s){
 return `<section class="card pad">${cardTitle('crosshair',L('节点探针','Vertex probe'),btn('mx-pick',s.probeActive?L('退出选点','Finish picking'):L('在图上选点','Pick on model'),'crosshair','tiny'))}
 <p class="fine">${L('按编号或 RAS 坐标选择最近顶点。图上选点优先选择最前方的邻近顶点。下方的单元面板可查看边中点和二次速度。','Choose by index or nearest RAS position. Picking favours a nearby vertex at the front. For midpoints and quadratic velocities, see the in-cell panel below.')}</p>
 <div class="mxprobe gap-sm"><label>ID <input id="mx-id" type="number" min="0" max="${s.box.base.anatomy.nodes-1}" step="1"></label>${['R','A','S'].map((u,i)=>`<label>${u} · mm<input id="mx-r${i}" type="number" step="any"></label>`).join('')}${btn('mx-nearest',L('定位','Locate'),'focus','tiny')}</div>
 <div id="mx-velocity"></div><div class="mxplot"><canvas id="mx-probe-chart"></canvas></div>${timelineLegend(flowLabel(0)+' · m/s',flowLabel(1)+' · m/s')}
 <div class="row gap-sm">${btn('mx-vertex',L('导出节点时序','Vertex trace'),'download','tiny')}${btn('mx-vtk',L('当前相位线性 VTK','Linear VTK · phase'),'download','tiny')}</div>
 </section>`
}
function probeFields(s){
 const b=$('[data-act="mx-pick"]');if(b)b.innerHTML=I('crosshair',16)+ (s.probeActive?L('退出选点','Finish picking'):L('在图上选点','Pick on model'));
 if(!$('#mx-id'))return;
 $('#mx-id').value=s.probe;
 portPoint(s.box.view,s.probe).forEach((v,i)=>$('#mx-r'+i).value=F(v,5));
}
function bindViewer(s,api){
 for(let el of $$('.vessel')){
  controls$1(el,'mesh',api.draw);
  if(s.probeActive){
   let down;
   el.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];});
   el.addEventListener('pointerup',e=>{
     const pr=s.projections?.[+el.dataset.inlet];if(!pr||!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>4)return;
     const bb=el.getBoundingClientRect(),x=e.clientX-bb.left,y=e.clientY-bb.top,c=pr.coords;
     let best=-Infinity,idx=-1;
     for(let i=0;i<c.length;i+=3){
      const d=Math.hypot(x-c[i],y-c[i+1]);if(d>15)continue;
      const score=c[i+2]*pr.z-d*1.2;
      if(score>best){best=score;idx=i/3;}
     }
     if(idx<0)return toast(L('点击更靠近血管的位置','Click closer to the vessel'));
     s.probe=idx;probeFields(s);api.draw();
   });
  }
 }
 $('#mx-ports').onchange=e=>{s.ports=e.target.checked;api.draw();};
 if(!s.box.config)return;
 
 $('#mx-limit').onchange=e=>{let v=+e.target.value;s.max=v>=.01&&v<=500?v:null;api.render();};
 probeFields(s);
 $('#mx-id').onchange=e=>{
   const x=+e.target.value;
   if(!Number.isInteger(x)||x<0||x>=s.box.base.anatomy.nodes){probeFields(s);return}
   s.probe=x;if(!s.probeActive){s.probeActive=true;api.render();}else {probeFields(s);api.draw();}
 };
}
function viewerAction(s,k,v){
 if(k==='mx-nearest'){
  const a=[0,1,2].map(i=>$('#mx-r'+i).valueAsNumber);
  if(a.every(Number.isFinite)){s.probe=nearestVertex(s.box.view,a);s.probeActive=true;}
  else toast(L('请填写三个有效坐标','Enter three valid coordinates'));
 }else if(k==='mx-pick')s.probeActive=!s.probeActive;
 else if(k==='mx-focus')s.focus=+v;
 else if(k==='mx-cut')s.seg=v;
 else if(k==='mode')s.mode=v;
 else return false;
 return true
}
function drawViewer(s){
 if(!s.box?.base||!$('#mx-seg-meta'))return;
 const b=s.box.base,t=b.topology[s.seg],k=s.seg,r=b.report;
 $$('.vessel').forEach(el=>drawScene(el,s,+el.dataset.inlet));
 const touched=t.boundary_mm2?b.anatomy.ports.map((_,i)=>t.boundary_mm2[i+1]).filter(u=>u>1.e-7).length:null;
 $('#mx-seg-meta').textContent=segTitle(k)+' · '+F(t.area_mm2,3)+' mm² · '+t.section.triangles+' △ · '+(touched===null?L('此定义没有封闭控制体。','No closed control volume for this definition.'):L('接触端口数 ','Ports touched ')+touched);
 if(!b.config)return;
 tick(arms$1.map(a=>r[a].q.map(u=>u[0])),[flowLabel(0),flowLabel(1)],b.config.period_ms,S.t);
 $('#mx-summary').innerHTML=metrics$1(s);chart($('#mx-angle'),[r.angles[k]],S.t,{fill:true});
 const v=arms$1.map(a=>sample(s.box,a,s.probe));
 sampleTable($('#mx-velocity'),L('节点','Node')+' '+s.probe,v.map(u=>u[S.t]),4,2);
 chart($('#mx-probe-chart'),v.map(u=>u.map(z=>z[3])),S.t);
}
function saveVertex(s){
 const rows=[['node_id','x_mm','y_mm','z_mm','arm','phase_pct','time_ms','vx_m_s','vy_m_s','vz_m_s','speed_m_s','pressure_Pa']];
 for(let a of arms$1)sample(s.box,a,s.probe).forEach((r,t)=>rows.push([s.probe,...portPoint(s.box.view,s.probe),a,5*t,s.box.config.period_ms*t/20,...r]));
 csv(start(s)+'-vertex-'+s.probe+'.csv',rows);
}
function savePhase(s){
 const z=s.box.base,ports=z.anatomy.ports,r=z.report;
 const rows=[['mesh_sha256','P','steps','cycles','period_ms','cut','arm','phase_pct','time_ms','angle_deg','qin_ml_s','qout_ml_s','net_ml_s','relative_pct','jet_x_m_s','jet_y_m_s','jet_z_m_s','wall_ml_s','other_ports_ml_s','integrated_div_ml_s','identity_error_ml_s','port_balance_pct','global_wall_ml_s',...ports.map((p,j)=>j?'outlet_'+j+'_ml_s':'inlet_ml_s')]];
 for(let k of cuts)for(let a of arms$1)for(let t=0;t<20;t++){
  const j=r[a],f=j[k];
  rows.push([z.mesh_sha256,z.config.order,z.config.steps,z.config.cycles,z.config.period_ms,k,a,t*5,t*z.config.period_ms/20,r.angles[k][t],f.qin[t],f.qout[t],f.net[t],f.fraction[t],...f.jet[t],f.wall?.[t],f.ports?.[t],f.div?.[t],f.identity_error?.[t],j.mass_pct[t],j.global_wall[t],...j.q[t]]);
 }
 csv(start(s)+'-phases.csv',rows);
}
function phaseVTK(box,t){
 const b=box.base,n=b.anatomy.nodes,m=b.anatomy.tets,g=box.view;
 const lines=['# vtk DataFile Version 3.0','PulseGuard RAS mm, linear vertex representation, '+(t*5)+'%, mesh '+b.mesh_sha256,'ASCII','DATASET UNSTRUCTURED_GRID','POINTS '+n+' float'];
 for(let i=0;i<n;i++)lines.push(portPoint(g,i).join(' '));
 lines.push('CELLS '+m+' '+(5*m));for(let i=0;i<m;i++)lines.push('4 '+g.cells.subarray(i*4,4*i+4).join(' '));
 lines.push('CELL_TYPES '+m,('10\n').repeat(m).trim(),'POINT_DATA '+n,'SCALARS sac int 1','LOOKUP_TABLE default',g.sac.join('\n'));
 if(b.config)for(const [i,a] of arms$1.entries()){
  lines.push('VECTORS '+a+'_m_s float');
  for(let j=t*n;j<(t+1)*n;j++)lines.push(g.uv[i].subarray(j*3,j*3+3).join(' '));
  lines.push('SCALARS '+a+'_Pa float 1','LOOKUP_TABLE default',g.pressure[i].subarray(t*n,(t+1)*n).join('\n'));
 }
 return lines.join('\n')+'\n'
}
function saveVTK(s){save(start(s)+'-'+S.t*5+'pct.vtk',phaseVTK(s.box,S.t),'application/octet-stream');}
async function saveDocument(s){
 const b=s.box.base,r=b.report,f=b.config,file=start(s),begin=S.t;
 const el=document.createElement('canvas');el.style.cssText='position:fixed;left:-2500px;top:0;width:540px;height:360px;visibility:hidden;max-width:none';document.body.append(el);
 try{
  const img=(i,t,mode)=>{drawScene(el,s,i,t,mode,true);return '<img alt="'+flowLabel(i)+' '+(5*t)+'%" src="'+el.toDataURL('image/png')+'">'};
  const p=b.anatomy;
  const cols=[flowLabel(0),flowLabel(1)];
  const out=`<!doctype html><html lang="${L('zh-CN','en')}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PulseGuard / ${file}</title><style>
 *{box-sizing:border-box}body{margin:auto;padding:4%;font:15px/1.55 Segoe UI,Microsoft YaHei,sans-serif;max-width:1160px;color:#182747}h1{font-size:2em;margin-top:.3em}h2{font-size:1.22em;margin:1.6em 0 .5em}small,footer{color:#56667e;overflow-wrap:anywhere}header{color:#344bc0;font-weight:bold;letter-spacing:.09em}main{display:grid;grid-template-columns:1fr 1fr;gap:.6em}figure{margin:0;overflow:hidden;border:1px solid #d3dee8;border-radius:14px;background:${S.dark?'#162335':'#eff5fa'}}img{width:100%;display:block}figcaption{font-weight:600;padding:.7em 1em;color:${S.dark?'#deefff':'#132951'}}.pg-plates summary{font-weight:600;cursor:pointer;padding:12px 0}.pg-plates main{margin:12px 0}h3{font-size:1em;break-after:avoid}.pg-local{border-top:1px solid #d3dee8;margin-top:2em}.mxtable{overflow:auto}table{border-collapse:collapse;width:100%;font-size:13px;font-variant-numeric:tabular-nums}td,th{white-space:nowrap;text-align:right;border-bottom:1px solid #e1e9f5;padding:.58em}td:first-child,th:first-child{text-align:left}th{background:#eff3f9}.note{background:#faf0f3;color:#833756;padding:1em;border-radius:.5em}footer{margin-top:2em;border-top:1px solid #d3dce5;padding-top:1em}@media print{h2{break-after:avoid}main,tr{break-inside:avoid}body{padding:0}.pg-local{break-before:page}.mxtable{overflow:visible}table{font-size:8.5pt}td,th{padding:4pt;white-space:normal}tr{page-break-inside:avoid}}
 </style></head><body><header>PULSEGUARD / ${file}</header><h1>${L('自定义血管仿真记录','Custom vascular simulation')}</h1>
 <p>COMSOL 6.2 · ${settings(s)} · ${L('最后一个周期，20 个相位','Final cycle, 20 phases')}</p>
 <p class="note">${s.example?ea(originNote(s))+' ':''}${L('只用于数值研究。输入波形和解剖的患者配对关系未经核实。两组解的差异不能表示哪组更接近实测值。','Research use only. Pairing of inflow and anatomy has not been established. A difference between solutions cannot establish which is closer to measurement.')}</p>
 <h2>${segTitle(s.seg)} · ${5*begin}% · ${L('速度色阶','Speed scale')} 0–${F(s.max||s.box.view.limit)} m/s</h2>
 <main>${cols.map((name,i)=>`<figure><figcaption>${name}</figcaption>${img(i,begin,'section')}</figure>`).join('')}</main>
 <h2>${L('网格和边界','Mesh and boundaries')}</h2><p>${p.nodes} ${L('个顶点','vertices')} · ${p.tets} ${L('个四面体','tetrahedra')} · ${F(p.volume_mm3)} mm³</p>
 ${table$2([L('端口','Port'),'R / A / S (mm)',L('外法向','Outward normal'),'mm²'],p.ports.map((q,i)=>[portName(i),q.center.map(a=>F(a,3)).join(' / '),q.normal.map(a=>F(a,4)).join(' / '),F(q.area_mm2,4)]))}
 <p>${L('通用目标均值','Generic target mean')} 2.50 mL/s · ${L('输入采样','Supplied samples')} (mL/s)　${f.q_ml_s.map(q=>F(q,5)).join(', ')}</p>
 ${table$2([L('数值检查','Numerical QC'),...cols],[ [L('端口最大不平衡','Maximum port imbalance')+' (%)',...arms$1.map(a=>F(Math.max(...r[a].mass_pct.map(Math.abs)),5))],[L('末周期首尾差','Cycle endpoint difference')+' (%)',...arms$1.map(a=>F(r[a].periodic_pct,5))],[L('流量复算差','Reintegrated flow error')+' (mL/s)',...arms$1.map(a=>r[a].port_err_ml_s.toExponential(3))] ])}
 <h2>${L('四种瘤颈定义的周期均值','Cycle means for four neck definitions')}</h2>
 ${table$2([L('截面','Section'),'mm²',L('夹角','Angle')+' (°)','A · mL/s','B · mL/s','A · %','B · %'],cuts.map(k=>[segTitle(k),F(b.topology[k].area_mm2,3),F(avg$1(r.angles[k]),3),...arms$1.map(a=>F(r[a][k].mean_in,4)),...arms$1.map(a=>F(r[a][k].mean_fraction,3))]))}
 <p>${L('A 为通用入口，B 为输入波形。mL/s 列为瘤颈流入量，% 列为瘤颈相对不平衡。投影凸包缺少封闭控制体。','A is generic and B is supplied inflow. Columns show inward neck flow (mL/s) and relative neck imbalance (%). The projected hull lacks a closed control volume.')}</p>
 <h2>${segTitle(s.seg)} · ${L('逐相位对照','Phase comparison')}</h2>
 ${table$2(['%','ms','°','A in','B in','A out','B out','A net','B net'],r.angles[s.seg].map((u,t)=>[5*t,F(f.period_ms*t/20,2),F(u,3),...['qin','qout','net'].flatMap(k=>arms$1.map(a=>F(r[a][s.seg][k][t],4)))]))}
 ${elementReport(s.box,table$2)}
 <details class="pg-plates"><summary>${L('展开末周期所有相位的截面对照','View section comparisons across the final cycle')} · 2 × 20</summary>
 <div class="sheet">${Array.from({length:20},(_,t)=>`<main>${cols.map((name,i)=>`<figure><figcaption>${name} · ${5*t}% · ${F(f.period_ms*t/20,2)} ms</figcaption>${img(i,t,'section')}</figure>`).join('')}</main>`).join('')}</div></details>
 <footer>Field SHA-256　${s.box.fileSHA}<br>Mesh SHA-256　${b.mesh_sha256}<br>Model SHA-256　${b.model_sha256}<br>Java SHA-256　${b.java_sha256}<br>Data SHA-256　${b.content_sha256}<br>PulseGuard · ${L('仅供研究，不能用于临床。','Research only. No clinical use.')}</footer></body></html>`;
  save(file+L('-ZH','-EN')+'.html',out,'text/html;charset=utf-8');
 }finally{el.remove();}
}

let session$1=null,api,s$1,timer$1=0,watching=null,pending$1=false,serial$1=0,problem='',link$2='',lastLoaded='',liveURL='',fallback=null;
const privateMasks=new WeakMap();
const solved=()=>!!s$1?.box?.base?.config;
const activeMesh=()=>!!s$1?.box?.base&&equalMask(s$1.mask,s$1.box.mask);
const canSolve=()=>activeMesh()&&s$1.box.base.ready;
const busy=()=>pending$1||!!session$1?.busy||session$1?.caseRun?.status==='running';
const camera$1=()=>'mesh',caption$1=()=>nameOfCase(s$1);
const copy=v=>structuredClone(v);
const exact$1=k=>Number.isFinite(k)?k:'';
const preset=()=>s$1?.id&&D.case_presets[s$1.id];
const defaultWave=()=>({order:1,steps:80,cycles:2,period_ms:896,values:(preset()?.q_ml_s||[]).join(', '),source:preset()?'preset':'custom'});
const getConfig=()=>validateConfig({order:s$1.w.order,steps:s$1.w.steps,cycles:s$1.w.cycles,period_ms:s$1.w.period_ms,q_ml_s:samples(s$1.w.values)});
function samePlan(c,b){
 return !!c&&!!b&&['period_ms','order','cycles','steps'].every(k=>c[k]===b[k])&&Array.isArray(c.q_ml_s)&&Array.isArray(b.q_ml_s)&&c.q_ml_s.length===b.q_ml_s.length&&c.q_ml_s.every((q,i)=>Number.isFinite(q)&&q===b.q_ml_s[i])
}
function matchesPlan(c){try{return samePlan(getConfig(),c)}catch{return false}}
function comparePlan(){
 if(!solved()||!activeMesh()||matchesPlan(s$1.box.config))return '';
 const x=s$1.box.config,lines=c=>'P'+c.order+'/P1 · '+c.period_ms+' ms · '+c.cycles+' × '+c.steps+' · '+F(avg$1(c.q_ml_s),4)+' mL/s';
 let now='',delta='';
 try{
  const v=getConfig();now=lines(v);
  delta=v.q_ml_s.length===x.q_ml_s.length?L('波形最大逐点差 ','Largest sample difference ')+F(Math.max(...v.q_ml_s.map((a,i)=>Math.abs(a-x.q_ml_s[i]))),5)+' mL/s':L('采样数 ','Samples ')+x.q_ml_s.length+' → '+v.q_ml_s.length;
 }catch{now=L('待更正','Review required');}
 return `<div class="callout warn gap-sm"><b>${L('计划参数与已完成任务不同','Current plan differs from the saved solve')}</b>
 <p>${L('三维场、报告和结果导出仍使用已完成任务。新参数需另行求解。','The viewer, reports and field exports use the saved solve. The edited plan needs a new solve.')}</p>
 <p>${L('已完成','Solved')} · ${lines(x)}<br>${L('当前计划','Current plan')} · ${now}<br>${delta}</p>
 <div class="row gap-sm">${btn('mx-reset-plan',L('恢复已求解参数','Restore solved inputs'),'rotate-ccw','tiny')}${s$1.tab==='solve'?'':btn('mx-step',L('查看计划参数','View plan'),'arrow-right','tiny','data-v="solve"')}</div></div>`
}
const inset=()=>s$1.mask.planes[s$1.selected];
const label$3=()=>s$1.id?'SUB-'+s$1.id+(s$1.edited?L(' · 已编辑',' · edited'):''):s$1.vol&&!s$1.vol.maskOnly?L('本机影像','Local image'):L('独立导入','File import');
function newState(mask,raw,ix){
 s$1={mask,raw,ix,tab:'cut',axis:2,zoom:1.1,selected:0,showAll:false,box:null,mode:'shell',seg:'distance',focus:2,ports:true,probe:0,probeActive:false,max:null,rev:0,approved:false};
 resetCam('mesh');problem='';return s$1
}
function attachWave(q,source){
 const {q_ml_s,period_ms,order=1,steps=80,cycles=2}=q;
 s$1.w={values:q_ml_s.join(', '),period_ms,order,steps,cycles,source};s$1.approved=false;
}
function restoreVol(v,ix,q,reset){
 const prior=privateMasks.get(v),p=D.case_presets[v.id];
 const plans=prior?.planes||p?.planes||Array.from({length:3},()=>({center:ras(v.affine,ix),normal:[0,0,0]}));
 const mask=fromVolume(v,plans,prior?.split_last??p?.split_last??false);
 const raw=v.manual?v.labels.map((x,i)=>x+4*v.manual[i]):v.labels;
 if(s$1?.vol===v&&equalMask(s$1.mask,mask)){
  if(reset){s$1.ix=ix.slice();s$1.tab='cut';}
  return
 }
 const old=s$1?.vol===v?s$1:null;
 newState(mask,raw,ix.slice());
 Object.assign(s$1,{vol:v,id:v.id,image:v.maskOnly?null:v.image,edited:q.edited>0||!!v.manual?.some(Boolean)});
 s$1.w=old?.w||defaultWave();if(old){s$1.selected=old.selected;s$1.zoom=old.zoom;s$1.axis=old.axis;}
 privateMasks.set(v,s$1.mask);
 if(!reset&&p)centreAt(s$1,plans[s$1.selected].center);
 if(old?.box)problem=L('标签已改变，旧网格已解除关联。请重新构网。','Labels changed. Build a new mesh before solving.');
}
function activate(doc,origin,id=null){
 const sameInput=s$1&&equalMask(s$1.mask,doc.mask);
 if(!sameInput||id){
  newState(copy(doc.mask),doc.raw,doc.mask.shape.map(x=>Math.floor(x/2)));
  centreAt(s$1,inset().center);s$1.w=defaultWave();
 }
 if(id){
  s$1.id=id;s$1.example=id;s$1.edited=false;
  const lab=D[id==='023'?'tof':'tof_'+id];
  if(lab?.labels===doc.mask.labels){const b=atob(lab.image);s$1.image=Uint8Array.from(b,c=>c.charCodeAt(0));}
 }
 if(doc.base){
  if(!id)s$1.example=null;
  s$1.box=doc;s$1.seg='distance';s$1.mode=doc.config?'section':'shell';
  s$1.ports=!doc.config;s$1.tab=doc.config?'result':'mesh';s$1.probe=nearestVertex(doc.view,doc.base.display.sections.distance.center);
  s$1.probeActive=false;s$1.origin=origin;s$1.focus=2;s$1.max=null;s$1.approved=false;
  if(doc.config)attachWave(doc.config,id?'preset':'loaded');
  resetCam('mesh');
 }else {
  if(doc.config)attachWave(doc.config,'loaded');
  s$1.tab=doc.target&&canSolve()&&s$1.box.base.mesh_sha256===doc.target?'solve':'cut';
  s$1.approved=false;
 }
 problem=doc.target&&s$1.tab!=='solve'?L('输入已恢复。请重新构网后复核端口。','Inputs restored. Rebuild the mesh and review the ports.'):'';
}
async function request$1(route,payload){
 if(!ready$2())throw Error('Local only');
 const headers={'Content-Type':'application/json'};
 if(session$1?.token)headers['X-PulseGuard']=session$1.token;
 const r=await transport(route,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',headers,...(payload?{method:'POST',body:JSON.stringify(payload)}:{})});
 if(!r.ok)throw Error(({400:L('请复核输入的标签和参数。','Check labels and parameters.'),409:L('本机正在计算另一项任务。','Another job is running.'),503:L('请检查本机构网依赖和求解器。','Check local dependencies and solver.'),507:L('磁盘空间不足。','Not enough disk space.')})[r.status]||'HTTP '+r.status);
 return (route.startsWith('result/')||route.startsWith('quadratic/'))?r.arrayBuffer():r.json()
}
async function refresh(){
 if(!ready$2()){session$1=null;return}
 try{
  const x=await request$1('session');
  if(x.api!==1||typeof x.token!=='string'||typeof x.geometry!=='boolean')throw Error('api');
  session$1=x;
 }catch{session$1=null;}
}
async function loadWorked(k){
 const rec=D.worked[k];if(!rec||!Object.hasOwn(D.worked,k)||!/^\d{3}$/.test(k))throw Error('Case');
 const epoch=++serial$1;
 const [d]=await Promise.all([studyFile('worked_'+k+'.json'),data(k==='023'?'tof':'tof_'+k)]);
 if(!d.ok)throw Error('HTTP '+d.status);
 const doc=await readExchange(await d.arrayBuffer(),rec.field);
 if(epoch!==serial$1||S.page!=='mesh')return;
 if(s$1&&!s$1.example)fallback=s$1;
 activate(doc,'example',k);
}
async function setup$5(){
 await Promise.all([data('case_presets'),data('worked'),refresh()]);
 if(S.backFromStation&&s$1&&!S.buildMask&&!S.meshWave)return;
 const args=new URLSearchParams(location.hash.split('?')[1]||''),target=args.get('example');
 S.t=Number.isInteger(S.t)?num$2(S.t,0,19):3;
 if(location.hash!==liveURL){link$2='';liveURL=location.hash;}
 if(target&&target!==link$2&&!S.buildMask&&Object.hasOwn(D.worked,target)){
  await loadWorked(target);
  if(S.page!=='mesh'||s$1?.example!==target)return;
  link$2=target;
  if(/^(?:[1-9]|1\d|20)$/.test(args.get('frame')||''))S.t=+args.get('frame')-1;
  if(['distance','binary','extended','hull'].includes(args.get('cut')))s$1.seg=args.get('cut');
  if(/^\d{1,8}$/.test(args.get('node')||'')&&+args.get('node')<s$1.box.base.anatomy.nodes){s$1.probe=+args.get('node');s$1.probeActive=true;}
 }
 else if(!s$1||S.buildMask||s$1.vol&&!s$1.example&&!target){
   const {vol,ix,qc}=await selectedVolume();
   if(fallback?.vol===vol&&S.buildMask){s$1=fallback;fallback=null;}
   restoreVol(vol,ix,qc,!!S.buildMask);
 }
 if(S.meshWave){attachWave({...s$1.w,q_ml_s:S.meshWave.q,period_ms:S.meshWave.rr},'mri');s$1.waveInfo=S.meshWave;delete S.meshWave;s$1.tab=canSolve()?'solve':'cut';}
 delete S.buildMask;
 if(!activeMesh())s$1.tab='cut';
 if(s$1.tab==='result'&&!solved())s$1.tab=canSolve()?'solve':'cut';
}
const choiceTab=()=>['cut','mesh','solve','result'].map((key,k)=>{
 const disabled=k===1&&!activeMesh()||k===2&&!canSolve()||k===3&&(!solved()||!activeMesh());
 return `<button type="button" data-act="mx-step" data-v="${key}" aria-pressed="${s$1.tab===key}" ${disabled?'disabled':''}><span>${k+1}</span>${[L('设置切面','Place cuts'),L('复核网格','Check mesh'),L('入口与求解','Inflow & solve'),L('对照结果','Compare')][k]}</button>`
}).join('');
const actionRows=()=>`<div class="card mxnav"><div class="mxsteps">${choiceTab()}</div>
 <div class="row mxextras">${btn('mx-file',L('导入文件','Open file'),'folder-open','tiny')}<input hidden type="file" accept=".pgmask,.pgmesh,.pgsolve,.pgfield" id="mx-in">
 ${session$1?.records?btn('mx-records',L('任务记录','Job history'),'history','tiny'):''}
 ${s$1.example&&fallback?btn('mx-back',L('返回我的分析','My analysis'),'arrow-left','tiny'):''}
 <label class="mx-saved">${I('box',15)} <select id="mx-example" aria-label="${L('打开已计算实例','Open a solved example')}"><option value="">${L('已求解实例','Solved cases')} · ${Object.keys(D.worked).length}</option>${Object.entries(D.worked).map(([id,x])=>`<option value="${id}" ${s$1.example===id&&activeMesh()&&solved()&&s$1.tab==='result'?'selected':''}>SUB-${id} · P${x.order}/P1 · ${x.tets.toLocaleString('en-US')} ${L('单元','cells')}</option>`).join('')}</select></label>
 ${session$1?.geometry?'':btn('ws-connect',L('连接本机','Connect locally'),'laptop-minimal','tiny')}</div></div>`;
function stepInputs(){
 const p=inset(),split=s$1.mask.split_last;
 const vec=(key,text)=>`<div class="mxvec"><span class="fine">${text}</span><div>${['R','A','S'].map((name,i)=>`<label>${name}<input type="number" step="any" data-vec="${key}" data-index="${i}" value="${exact$1(p[key][i])}"></label>`).join('')}</div></div>`;
 return `<section class="card pad">${cardTitle('crosshair',L('端面定位','Port placement'),flag(s$1.image?L('影像与标注','Image + labels'):L('仅标签','Mask only'),'info'))}
 <div class="mxpills">${group('mx-tab',[0,1,2].map(k=>[k,portName(k,split)]),s$1.selected,L('端面编号','Port ID'),'small')}</div>
 ${vec('center',L('中心 · mm','Centre · mm'))}
 <div class="row gap-sm">${btn('mx-center',L('使用十字线位置','Use crosshair'),'crosshair','tiny')}${btn('mx-fit',L('跳至中心','Go to centre'),'focus','tiny')}</div>
 ${vec('normal',L('朝外的法向量','Outward normal'))}
 <div class="row gap-sm">${btn('mx-vector',L('指向十字线','Aim at crosshair'),'arrow-up-right','tiny')}${btn('mx-flip',L('反向','Flip'),'rotate-ccw','tiny')}</div>
 <p class="fine gap-sm">${L('先选血管内的中心，再将十字线移到要切除的一侧，用两点确定法向。坐标来自 NIfTI 空间变换。','Pick a centre within the lumen. Move the crosshair to the segment to remove, then aim the normal at it. Positions use the image transform.')}</p>
 <label class="tickbox gap-sm"><input id="mx-split" type="checkbox" ${split?'checked':''}>${L('末切面穿过两支，共三个出口','Last cut crosses two branches, giving three outlets')}</label>
 ${preset()?btn('mx-default',L('恢复该例切面','Restore example cuts'),'rotate-ccw','text gap-sm'):''}
 </section>`
}
function cutCheck(){
 let info,checks,why='';
 try{info=maskData(s$1.mask);checks=preflight(s$1.mask,info.raw);}catch(e){why=e.message;}
 const safe=checks?.every(x=>x.safe),fit=checks?.[0]?.neck;
 const sample=s$1.id&&Object.hasOwn(D.worked,s$1.id)?s$1.id:'';
 const cm=checks?.map((u,k)=>checkRow(u.safe?'ok':'review',portName(k,s$1.mask.split_last),F(u.gap,2)+' mm',L('切除侧前景体素 ','Foreground voxels beyond cut ')+u.out)).join('')||'';
 return `${cardTitle('shield-check',L('切面预检','Check cut positions'),flag(safe?L('可构网','Ready to mesh'):L('需复核','Review'),safe?'ok':'review'))}
 <p class="fine">${L('下列数值为瘤囊体素中心至各裁切面的最小保留距离。每项必须大于 0.02 mm。','Minimum clearance from sac voxel centres on the retained side of each cut. Every value must exceed 0.02 mm.')}</p>
 ${fit?checkRow('ok',fit.manual?L('手工瘤颈','Manual neck'):L('接触带瘤颈','Contact band'),fit.active+' vox',L('连通性通过，覆盖接触带 ','Connected. Band coverage ')+fit.overlap+' / '+fit.contact+' vox · '+L('瘤囊中心到平面 ','Sac centroid to plane ')+F(fit.clearance,2)+' mm'):''}
 ${cm}${why?'<p class="fine warn gap-sm">'+ea(why)+'</p>':''}
 ${info?`<p class="fine gap-sm">${L('载瘤动脉','Artery')} ${info.p} · ${L('瘤囊','Sac')} ${info.s} · ${L('手工瘤颈','Manual neck')} ${info.neck} vox</p>`:''}
 <div class="row gap-sm">${btn('mx-download-mask',L('导出 .pgmask','Save .pgmask'),'download',session$1?.geometry?'tiny':'primary',safe?'':'disabled')}
 ${session$1?.geometry?btn('mx-build',busy()?L('本机忙','Local job active'):L('在本机构网','Build mesh locally'),'cpu','primary',safe&&!busy()?'':'disabled'):''}
 ${!activeMesh()&&sample?btn('mx-worked',L('对照公开实例 ','Open worked case ')+sample,'box','tiny','data-v="'+sample+'"'):''}
  ${activeMesh()?btn('mx-step',L('查看网格','Inspect mesh'),'arrow-right','tiny','data-v="mesh"'):''}</div>
 ${!activeMesh()&&sample?`<p class="fine gap-sm">${L('公开实例保留原始标签和指定裁面。修改后须重新构网，可用“返回我的分析”恢复当前操作。','Worked cases keep their original labels and cuts. Edited inputs require a new mesh. Use My analysis to return to your edits.')}</p>`:''}
 ${kitDownload()}
 <p class="fine gap-sm">${session$1?.geometry?L('仅向本机服务传递掩膜和裁切参数，不发送灰度影像。','Only labels and cut parameters are passed to this computer. Grayscale images stay in this tab.'):L('将 .pgmask 拖到本机版 Geometry.cmd，然后在此导入 review.pgmesh。','Drop the .pgmask on Geometry.cmd in the local kit, then open review.pgmesh here.')}</p>`
}
function solvePanel(){
 const op=(key,txt,opts)=>`<label>${txt}<select data-opt="${key}">${opts.map(([u,t])=>`<option value="${u}" ${s$1.w[key]===u?'selected':''}>${t}</option>`).join('')}</select></label>`;
 const m=measured(),i=s$1.waveInfo;
 return `<section class="card pad mxform">${cardTitle('waves',L('入口波形','Inlet waveform'))}
 <div class="spread mxwrap"><label class="fine" for="mx-q">${L('等间距 12 或 20 点，不重复终点','12 or 20 evenly spaced samples, no repeated endpoint')} · mL/s</label>
 <div class="row">${btn('mx-qcsv',L('载入 CSV','Load CSV'),'upload','tiny')}<input type="file" accept=".csv,.txt" id="mx-csv" hidden>${m?btn('mx-trace',L('使用当前测流','Use current MRI'),'waves','tiny'):''}
 ${preset()?btn('mx-wave-default',L('恢复示例','Reset samples'),'history','tiny'):''}</div></div>
 <textarea id="mx-q" rows="3" maxlength="2500" spellcheck="false">${ea(s$1.w.values)}</textarea>
 <div class="mxplot"><canvas id="mx-preview"></canvas></div><div class="fine" id="mx-overview"></div>
 <p class="fine gap-sm" id="mx-source">${s$1.w.source==='mri'&&i?ea(i.trace)+' · '+L('截面 ','plane ')+ea(i.plane)+(i.review.length?' · '+L('相邻切面或阈值敏感，请复核。','Review neighbouring planes or thresholds.'):''):s$1.w.source==='preset'?L('公开测流与几何未配对。','Public example with unpaired inflow.'):L('外部或手工波形，请核实采样次序和周期。','Manually entered or imported samples. Check the order and cycle duration.')}</p>
 <div class="mxconfig gap">${op('order',L('速度 / 压力','Velocity / pressure'),[[1,'P1 / P1'],[2,'P2 / P1']])}${op('cycles',L('心动周期数','Cycles'),Array.from({length:9},(_,i)=>[i+2,i+2]))}
 ${op('steps',L('每周期步数','Steps per cycle'),[[80,80],[160,160]])}
 <label>${L('周期','Period')} · ms<input id="mx-rr" type="number" min="250" max="3000" step="any" value="${exact$1(s$1.w.period_ms)}"></label></div>
 <p class="fine gap-sm">${L('两组使用同一网格和周期。通用入口均值 2.5 mL/s，输入组使用上方数值的傅里叶插值。正向流量上限 20 mL/s，周期 250–3000 ms。导出末周期 20 个相位。','Both arms use the same mesh and cycle length. Generic mean flow is 2.5 mL/s. Supplied samples are Fourier-interpolated. Use positive samples up to 20 mL/s and a 250–3000 ms period. The last cycle yields 20 phases.')}</p>
 </section>`
}
function confirmation(){
 const direct=session$1?.geometry&&session$1?.solver;
 return `<section class="card pad">${cardTitle('cpu',L('确认求解','Confirm solve'))}
 <p class="fine mxhash">SHA-256 · ${s$1.box.base.mesh_sha256}</p>
 <label class="mxconsent gap"><input type="checkbox" id="mx-accept" ${s$1.approved?'checked':''}><span>${L('我已检查入口、出口、瘤颈、单位与流量。使用去标识数据，仅用于研究。','I reviewed the inlet, outlets, neck, units and flow values. Data are de-identified and for research only.')}</span></label>
 <div id="mx-guard" role="status"></div>
 <div class="row gap">${btn('mx-download-solve',L('导出 .pgsolve','Save .pgsolve'),'download',direct?'':'primary','disabled')}
 ${direct?btn('mx-solve',L('运行本机 COMSOL','Run local COMSOL'),'play','primary','disabled'):''}</div>
 <p class="fine gap-sm">${direct?L('求解会复建网格并核对校验值。请保持本机服务运行，完成后在此接收结果。','The solver rebuilds the mesh and checks its digest. Keep the local service running to receive the result here.'):L('将 .pgsolve 拖入本机版 Geometry.cmd，完成后在此打开 result.pgfield。','Drop the .pgsolve onto Geometry.cmd in the local kit. Open the completed result.pgfield here.')}</p>${kitDownload()}
 </section>`
}
function operations(){
 return `<section class="card pad">${cardTitle('download',L('分析文件','Analysis files'))}
 <div class="row">${s$1.tab==='mesh'&&canSolve()?btn('mx-step',L('设置入口和求解','Set inflow and solve'),'arrow-right','primary','data-v="solve"'):''}
 ${solved()?btn('mx-doc',L('导出报告','Save report'),'file-text',s$1.tab==='result'?'primary':'')+btn('mx-data',L('四截面 CSV','Four-section CSV'),'download','tiny'):''}
 ${s$1.tab==='result'&&s$1.example&&solved()?btn('mx-share',L('复制相位与节点链接','Copy phase and vertex link'),'link','tiny'):''}
  ${btn('mx-output',solved()?'.pgfield':'.pgmesh','download','tiny')}${s$1.tab==='mesh'?btn('mx-vtk','VTK','download','tiny'):''}${btn('mx-download-mask','.pgmask','download','tiny')}</div>
 <p class="fine gap-sm">${L('文件含空间坐标和标签。线性 VTK 只保存顶点值。二次速度需在单元面板载入高阶场，另存十节点 VTK。','Files include coordinates and labels. Linear VTK stores vertices only. To export ten-node cells, open the quadratic field in the in-cell panel.')}</p>
 </section>`
}
const how=()=>`<details class="card pad mxhow"><summary>${L('本机求解与文件交换','Local solves and file exchange')}</summary>
 <div class="content gap-sm"><ol><li>${L('从“影像复核”编辑或导入 NIfTI 标签。裁切支持一进两出，或末平面切过两支的一进三出。','Edit or import NIfTI labels under Images. Place one inlet and two outlets, or three outlets when the final cut intersects two branches.')}</li>
 <li>${L('通过「全部工具」连接本机，或用 Preview_CN.cmd 打开本机版，可直接构网。也可以导出 .pgmask，拖到本机 Geometry.cmd，在此载入 review.pgmesh。','Connect from All tools or use Preview_EN.cmd to mesh directly. Alternatively, export .pgmask, drop it on Geometry.cmd locally and open review.pgmesh here.')}</li>
 <li>${L('检查端口、贴壁面和入口波形。文件模式导出 .pgsolve，使用同一脚本运行。Python 构网需 numpy、scipy、nibabel、scikit-image 和 tetgen，求解需本机授权的 COMSOL 6.2。','Confirm ports, wall-attached neck and waveform. For file exchange, pass .pgsolve to the same local script. Meshing needs NumPy, SciPy, nibabel, scikit-image and TetGen. Solving needs a licensed local COMSOL 6.2 installation.')}</li>
 <li>${L('打开 result.pgfield 查看两组速度、压力和四种瘤颈通量。校验值用于检测文件变化，不能证实外部文件的来源。','Open result.pgfield for both velocity and pressure fields and four neck definitions. Checksums detect file changes. They cannot authenticate the source of an external file.')}</li></ol>
 <p>${L('文件和标签不上传公网。本机计算保存在 runs 目录。离开前请导出结果，刷新会清除浏览器内的编辑。','Labels and files stay off the public server. Local calculations are kept under runs. Export before refreshing to preserve in-memory changes.')}</p></div></details>`;
function statusBox(){
 const r=session$1?.caseRun,done=r&&r.status==='done'&&lastLoaded!==r.id;
 let message=problem?'<p class="warn">'+ea(problem)+'</p>':'';
 if(session$1?.busy||pending$1)message+=`<p>${r?.status==='running'?(r.kind==='mask'?L('正在构建并检查网格','Meshing and checking topology'):'COMSOL · '+jobProgress(r)):L('正在处理本机任务','Processing a local job')} · ${L('可切换页面后返回','You can return later')}</p>`;
 else if(r?.status==='failed'&&lastLoaded!==r.id&&watching===r.id)message+=`<p class="warn">${ea(r.error)} · runs/${ea(r.id)}/solve.log</p>`;
 else if(done&&!pending$1)message+=`<div class="row">${L('本机有已完成的任务','A local job is ready')} · ${ea(r.id.slice(0,10))} ${btn('mx-receive',r.kind==='mask'?L('载入网格','Load mesh'):L('载入结果','Load result'),'download','tiny')}</div>`;
 return message
}
function shell$5(){
 const env=session$1?.geometry?session$1.solver?L('本机服务与求解器可用','Local mesher and solver available'):L('本机构网可用','Local mesher available'):ready$2()?L('请检查本机服务或使用文件交换','Check the local service or use files'):L('在线版 · 可连接本机或交换文件','Online · connector or files');
 const guide=L('按当前标签生成独立分析。解剖和测流是否来自同一个体，需由研究者核实。','Start a separate analysis from the current labels. Inflow and anatomy pairing must be checked independently.');
 const summary=s$1.tab==='result'?nameOfCase(s$1)+' · '+s$1.box.config.period_ms+' ms · '+s$1.box.config.cycles+L(' 个周期 · 末周期 20 相',' cycles · 20 final-cycle phases'):guide;
 const tag=s$1.example?L(' · 公开重建实例',' · worked reconstruction'):s$1.origin==='file'?L(' · 导入记录',' · imported record'):'';
 const returnTab=group('mx-route',[['tof',L('解剖复核','Anatomy'),'scan-line'],['mri',L('截面测流','Flow MRI'),'waves'],['mesh',L('构网与求解','Mesh & solve'),'cpu']],'mesh',L('影像类型','MRI series'));
 const intro=title('MRI / '+label$3()+tag,L('构网与血流求解','Mesh and solve'),summary,returnTab);
 const body=s$1.tab==='cut'?`<div class="stack">${locator(s$1)}<section class="card pad" id="mx-checks">${cutCheck()}</section></div><div class="stack">${stepInputs()}${how()}</div>`:s$1.tab==='solve'?`<div class="stack">${solvePanel()}${compareCard(null)}${confirmation()}</div><div class="stack">${portsPanel(s$1)}${how()}</div>`:s$1.tab==='mesh'?`<div class="stack">${scenePanel(s$1)}${operations()}</div><div class="stack">${portsPanel(s$1)}${how()}</div>`:`<div class="stack">${scenePanel(s$1)}${probePanel(s$1)}${elementCard(s$1)}${operations()}</div><div class="stack">${analysisPanel(s$1)}${portsPanel(s$1)}</div>`;
 return intro+actionRows()+`<div class="spread mxcontext"><span class="fine">${env}</span><span class="fine">${L('数值研究 · 非诊疗用途','Numerical research · no clinical use')}</span></div>
 <div id="mx-plan" aria-live="polite">${comparePlan()}</div><div id="mx-status" role="status" aria-live="polite">${statusBox()}</div><div class="grid mxgrid">${body}</div>`
}
function profileCheck(){
 if(!$('#mx-q'))return;
 let why='',ok=false,canvas=$('#mx-preview');
 try{
  const c=getConfig(),q=c.q_ml_s,v=profile(q,181),lo=Math.min(...v),hi=Math.max(...v);
  refreshCompare({kind:'mesh',q,rr:c.period_ms,venc:s$1.w.source==='mri'?s$1.waveInfo?.venc:null,area:s$1.box?.base.anatomy.ports[0]?.area_mm2});
  chart(canvas,[v],-1,{fill:true});
  $('#mx-overview').textContent=L('重建波形均值 ','Reconstructed mean ')+F(avg$1(q),3)+' mL/s · '+L('范围 ','range ')+F(lo,3)+'–'+F(hi,3)+' mL/s';
  ok=true;
 }catch(e){refreshCompare(null);why=e.message;canvas.width=canvas.width;$('#mx-overview').textContent='';}
 if(!why&&busy())why=L('本机已有计算进行中。','A local job is in progress.');
 const low=session$1&&session$1.mb<=(s$1.w.order===2?3200:1300);if(low)why=L('本机磁盘余量不足，请检查。','Check available local disk space.');
 $('#mx-guard').textContent=why;
 if($('[data-act="mx-solve"]'))$('[data-act="mx-solve"]').disabled=!ok||!s$1.approved||busy()||low;
 $('[data-act="mx-download-solve"]').disabled=!ok||!s$1.approved;
}
function updateStatus(){
 if(S.page!=='mesh')return;
 const el=$('#mx-status');if(el)el.innerHTML=statusBox();
 if($('#mx-checks'))$('#mx-checks').innerHTML=cutCheck();
 profileCheck();
}
function unconfirm(){
 s$1.approved=false;if($('#mx-accept'))$('#mx-accept').checked=false;
}
function problemOf(e){
 problem=e instanceof SyntaxError?L('文件格式不正确。','Invalid document.'):String(e.message||e).slice(0,270);
 updateStatus();toast(problem);
}
async function receive(t,user){
 if(pending$1||t.status!=='done')return;
 pending$1=true;updateStatus();
 const anchor=s$1,rev=s$1.rev;
 try{
  const x=await readExchange(await request$1('result/'+t.id),t.sha256);
  if(s$1!==anchor||s$1.rev!==rev||S.page!=='mesh')return;
  if(!user&&(x.config&&!matchesPlan(x.config)||!equalMask(x.mask,s$1.mask)||s$1.tab!==(t.kind==='mask'?'cut':'solve')))return;
  if(user&&(!equalMask(x.mask,s$1.mask)||x.config&&!matchesPlan(x.config))&&!confirm(L('载入另一份本机任务？未保存的求解设置会被替换。','Load another local job and replace unsaved solver settings?')))return;
  x.jobId=t.id;activate(x,'local');wipeLink();lastLoaded=t.id;watching=null;pending$1=false;await api.render();window.scrollTo(0,0);
 }catch(e){problemOf(e);}finally{pending$1=false;updateStatus();}
}
async function follow(){
 clearTimeout(timer$1);if(S.page!=='mesh'||!ready$2())return;
 await refresh();
 if(S.page!=='mesh')return;
 const t=session$1?.caseRun;
 if(!session$1&&watching)problem=L('本机服务连接中断。请检查服务，或从 runs 目录导入结果。','The local session disconnected. Check the service or import from runs.');
 if(t?.id&&t.id===watching&&t.status==='done'){await receive(t,false);return}
 updateStatus();
 if(session$1?.busy)timer$1=setTimeout(follow,2400);
}
async function submit(kind){
 if(pending$1||busy())return;
 const solve=kind==='case';if(solve&&(!canSolve()||!s$1.approved))return;
 if(solve&&!confirm(L('确认在本机启动两组 COMSOL 计算并保存结果？','Start both COMSOL solves and save results on this computer?')))return;
 const payload=solve?job():copy(s$1.mask);
 if(!solve&&!preflight(payload,maskData(payload).raw).every(q=>q.safe))throw Error(L('切面需复核。','Review the cut planes.'));
 pending$1=true;problem='';updateStatus();
 try{
  const task=await request$1(kind,payload);
  watching=task.id;session$1.caseRun=task;session$1.busy=true;
 }finally{pending$1=false;updateStatus();timer$1=setTimeout(follow,950);}
}
function job(){
 if(!s$1.approved||!canSolve())throw Error(L('需复核网格并确认','Review the mesh and confirm'));
 return {schema:'pg.solve/1',mask:copy(s$1.mask),confirmed:true,mesh_sha256:s$1.box.base.mesh_sha256,...getConfig()}
}
function changed(){
 unconfirm();s$1.rev++;problem='';
 if(s$1.vol)privateMasks.set(s$1.vol,s$1.mask);
 if(s$1.example&&!activeMesh()){s$1.edited=true;}
 const steps=$('.mxsteps');if(steps)steps.innerHTML=choiceTab();
 if(s$1.mask.planes.every(p=>p.center.every(Number.isFinite)&&p.normal.every(Number.isFinite)))updateLocator(s$1);
 updateStatus();
}
function waveChange(){
 unconfirm();s$1.rev++;profileCheck();if($('#mx-plan'))$('#mx-plan').innerHTML=comparePlan();
}
function setFlowFile(q){
 s$1.w.values=q.join(', ');s$1.w.source='custom';waveChange();
}
function draw$4(){
 if(!s$1||S.page!=='mesh')return;
 if(s$1.tab==='cut')updateLocator(s$1);
 else if(s$1.tab==='solve')profileCheck();
 else {drawViewer(s$1);if(s$1.tab==='result')drawElement(s$1);}
}
function bind$4(t){
 $('#mx-example').onchange=e=>{
  const id=e.target.value;if(!Object.hasOwn(D.worked,id))return;
  e.target.disabled=true;
  action$5('mx-worked',id,e.target,t).finally(()=>{if($('#mx-example')===e.target)e.target.disabled=false;});
 };
 api=t;const embed=s$1;
 clearTimeout(timer$1);
 if(session$1?.busy||session$1?.caseRun?.status==='done'&&watching===session$1.caseRun.id&&lastLoaded!==watching)timer$1=setTimeout(follow,1100);
 $('#mx-in').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return;
  const token=++serial$1;
  try{
   if(file.size>150*1024**2||!/\.(pgfield|pgmask|pgmesh|pgsolve)$/i.test(file.name))throw Error(L('请检查文件扩展名与大小','Check file type and size'));
   const x=await readExchange(await file.arrayBuffer());
   if(S.page!=='mesh'||embed!==s$1||token!==serial$1)return;
   if(!equalMask(x.mask,s$1.mask)&&!confirm(L('此文件含另一份标签或切面。打开后会切换当前分析。','This file contains other labels or cuts. Open it as a separate analysis?')))return;
   if(s$1.vol&&!equalMask(x.mask,s$1.mask))fallback=s$1;
   activate(x,'file');wipeLink();await api.render();window.scrollTo(0,0);
  }catch(err){problemOf(err);}
 };
 if(s$1.tab==='cut'){
  hookLocator(s$1);
  $$('[data-vec]').forEach(el=>{
    el.oninput=()=>{inset()[el.dataset.vec][+el.dataset.index]=el.valueAsNumber;changed();};
  });
  $('#mx-split').onchange=e=>{s$1.mask.split_last=e.target.checked;changed();api.render();};
 }else if(s$1.tab==='solve'){
   $('#mx-q').oninput=e=>{
    s$1.w.values=e.target.value;s$1.w.source='custom';$('#mx-source').textContent=L('手工输入，请复核单位和周期。','Manual input. Verify units and period.');waveChange();
   };
   $('#mx-rr').oninput=e=>{s$1.w.period_ms=e.target.valueAsNumber;waveChange();};
   for(let el of $$('[data-opt]'))el.onchange=()=>{s$1.w[el.dataset.opt]=+el.value;waveChange();};
   $('#mx-accept').onchange=e=>{s$1.approved=e.target.checked;profileCheck();};
   $('#mx-csv').onchange=async e=>{
    const file=e.target.files[0];e.target.value='';if(!file)return;
    try{
     if(file.size>131072)throw Error('CSV · 128 KiB');
     const q=parseQ(await file.text());profile(q);
     if(S.page!=='mesh'||s$1!==embed||s$1.tab!=='solve')return;
     setFlowFile(q);await api.render();
    }catch(err){problemOf(err);}
   };
 }else {bindViewer(s$1,api);if(s$1.tab==='result')bindElement(s$1,api,request$1);}
}
function wipeLink(){
 const u=new URL(location.href);u.hash='mesh';window.history.replaceState(null,'',u);liveURL=location.hash;link$2='';
}
async function route(v){
 if(v==='mesh')return;
 if(v==='tof'){
  if(s$1.vol)refocus(s$1.ix);
  else {
   if(!confirm(L('将本文件的标签带入影像编辑器？文件不含灰度影像。','Open the labels in Images? The file has no grayscale scan.')))return;
   await selectedVolume();
   const v=editPackedMask(s$1.mask,s$1.raw);
   if(!v)return;
   privateMasks.set(v,s$1.mask);s$1.vol=v;s$1.image=null;s$1.example=null;refocus(s$1.ix);
  }
 }
 S.im.tab=v;api.go(v==='mri'?'image?mri':'image');
}
async function action$5(k,v,el,a){
 api=a;if(!s$1||!k.startsWith('mx-')&&k!=='mode')return;
 try{
  if(k.startsWith('mx-fe-'))return await actElement(s$1,k,api,request$1);
  if(k==='mx-reset-plan'&&solved()&&activeMesh()){
    if(confirm(L('丢弃计划中的入口参数，更换为已完成任务的设置？','Discard the edited plan and restore the solved settings?'))){
      attachWave(s$1.box.config,'loaded');waveChange();return api.render()
    }
    return
  }
  if(k==='mx-use-note'){
    const rr=notePeriod();if(!rr||s$1.tab!=='solve'||!canSolve())return;
    if(!confirm(L('复核记录周期为 ','Use the reviewed period of ')+rr+L(' ms？仅修改计划周期，不改入口采样。原测流时间不变，需再次确认求解。',' ms? Only the planned period will change. Inlet samples and measured timing stay intact. Review the solve again.')))return;
    s$1.w.period_ms=rr;$('#mx-rr').value=rr;waveChange();return api.render()
  }
  if(k==='mx-file')return $('#mx-in').click();
  if(k==='mx-records'&&ready$2()){await refresh();return await records(request$1,'custom',t=>receive(t,true))}
  if(k==='mx-receive')return await receive(session$1.caseRun,true);
  if(k==='mx-route')return await route(v);
  if(k==='mx-build')return await submit('geometry');
  if(k==='mx-solve')return await submit('case');
  if(k==='mx-output')return save('PulseGuard-'+s$1.box.base.mesh_sha256.slice(0,10)+(solved()?'.pgfield':'.pgmesh'),s$1.box.text);
  if(k==='mx-doc'){api.stop();return await saveDocument(s$1)}
  if(k==='mx-share'&&s$1.example&&activeMesh()&&solved()&&s$1.tab==='result'){
   const u=new URL(location.href);
   u.search='?lang='+L('zh','en');u.hash='mesh?example='+s$1.example+'&frame='+(S.t+1)+'&cut='+s$1.seg+'&node='+s$1.probe;
   history.replaceState(null,'',u);link$2=s$1.example;liveURL=location.hash;
   try{await navigator.clipboard.writeText(u.href);toast(L('已复制当前相位与节点链接。','Phase and vertex link copied.'));}
   catch{toast(L('链接已更新，可从地址栏复制。','Link updated. Copy it from the address bar.'));}
   return
  }
  if(k==='mx-data')return savePhase(s$1);
  if(k==='mx-vertex')return saveVertex(s$1);
  if(k==='mx-vtk')return saveVTK(s$1);
  if(k==='mx-qcsv')return $('#mx-csv').click();
  if(k==='mx-download-mask'){
    if(!preflight(s$1.mask,maskData(s$1.mask).raw).every(q=>q.safe))throw Error(L('需复核裁切面','Check the cut planes'));
    return save('PulseGuard.pgmask',JSON.stringify(s$1.mask))
  }
  if(k==='mx-download-solve')return save('PulseGuard.pgsolve',JSON.stringify(job()));
  if(k==='mx-back'&&fallback){s$1=fallback;fallback=null;wipeLink();return await api.render()}
  if(k==='mx-worked'){
    const u=new URL(location.href);u.hash='mesh?example='+v;window.history.replaceState(null,'',u);link$2='';liveURL='';
    return await api.render()
  }
  if(k==='mx-step'){
    if(v!=='cut'&&!activeMesh()||v==='solve'&&!canSolve()||v==='result'&&!solved())return;
    s$1.tab=v;unconfirm();if(v==='mesh')s$1.ports=true;
    if(v==='result'&&s$1.mode==='shell')s$1.mode='section';
    await api.render();window.scrollTo(0,0);return
  }
  if(k==='mx-trace'){
    const m=measured();if(!m)return;attachWave({...s$1.w,q_ml_s:m.q,period_ms:m.rr},'mri');s$1.waveInfo=m;waveChange();
  }else if(k==='mx-wave-default'){
    const p=preset();attachWave({...s$1.w,q_ml_s:p.q_ml_s,period_ms:p.period_ms},'preset');waveChange();
  }else if(k==='mx-default'){
    s$1.mask.planes=copy(preset().planes);s$1.mask.split_last=preset().split_last;
    centreAt(s$1,inset().center);changed();
  }else if(k==='mx-axis')s$1.axis=+v;
  else if(k==='mx-minus'||k==='mx-plus'){s$1.zoom=num$2(s$1.zoom*(k==='mx-plus'?1.25:.8),.75,7);return draw$4()}
  else if(k==='mx-prev'||k==='mx-next'){s$1.ix[s$1.axis]=num$2(s$1.ix[s$1.axis]+(k==='mx-next'?1:-1),0,s$1.mask.shape[s$1.axis]-1);return draw$4()}
  else if(k==='mx-port'||k==='mx-tab'||k==='mx-fit'){
    if(k!=='mx-fit')s$1.selected=Math.min(+v,2);
    if(k==='mx-port')s$1.tab='cut';
    if(inset().center.every(Number.isFinite))centreAt(s$1,k==='mx-port'?s$1.box.base.anatomy.ports[+v].center:inset().center);
  }else if(k==='mx-flip'||k==='mx-center'||k==='mx-vector'){
    const p=inset(),pos=ras(s$1.mask.affine,s$1.ix);
    if(k==='mx-center')p.center=pos;
    else if(k==='mx-vector'){
      const a=pos.map((x,i)=>x-p.center[i]),h=Math.hypot(...a);
      if(!(h>1.e-6))throw Error(L('将十字线移至要切除的一侧。','Move the crosshair to the side you want to remove.'));
      p.normal=a.map(x=>x/h);
    }else p.normal=p.normal.map(x=>-x);
    changed();
  }else if(!viewerAction(s$1,k,v))return;
  await api.render();
 }catch(e){problemOf(e);}
}

function resolveProbe$2(point,t){return resolveVertex(s$1,point,t)}
function chooseProbe$2(i,api){
 s$1.probe=i;s$1.probeActive=true;probeFields(s$1);api.draw();
}
function agentReading$5(){
 if(s$1.tab==='result'&&solved()&&activeMesh())return reading$1(s$1,S.t,label$3(),originNote(s$1));
 const yes=v=>v?L('是','Yes'):L('否','No');
 const metrics=[[L('端面数','Port planes'),s$1.mask?.planes?.length??'—'],[L('网格匹配','Matching mesh'),yes(activeMesh())],[L('几何可求解','Geometry ready'),yes(canSolve())],[L('人工确认','User review'),yes(s$1.approved)]];
 const note=(!activeMesh()?L('网格缺失或与当前掩膜不匹配，请重新构网。','Build a matching mesh for this mask first. '):!canSolve()?L('检查端面、连通性与网格质量。','Review the ports, connectivity and mesh quality. '):L('启动前还需检查波形、单位、入口出口与求解设置。','Check the waveform, units, ports and solver settings before launching. '))+L('COMSOL 由本机求解服务执行。网页可导出任务并回读结果。','COMSOL runs through the local solver service. This site exports jobs and reads their results.');
 return {title:label$3(),metrics,note,refs:['PG49','PG50','PG51','PG53'],prompt:L('二次速度场怎么插值','How does quadratic field interpolation work?')}

}

var mesh = /*#__PURE__*/Object.freeze({
  __proto__: null,
  action: action$5,
  agentReading: agentReading$5,
  bind: bind$4,
  camera: camera$1,
  caption: caption$1,
  chooseProbe: chooseProbe$2,
  draw: draw$4,
  resolveProbe: resolveProbe$2,
  samePlan: samePlan,
  setup: setup$5,
  shell: shell$5
});

// Full point-field replay. No test CFD is supplied to encodeSurface or predictCloud.
const points=32768,frames$3=80;
const ensure=(condition,where)=>{if(!condition)throw Error('AneuG · '+where)};
const exact=(v,n)=>v?.length===n&&v.every(Number.isFinite);
function readShape(record,buffer){
 const fmt={'<f4':Float32Array,'<u2':Uint16Array,'<u4':Uint32Array},g={};
 ensure(record.node_count===points&&record.frames===frames$3&&buffer instanceof ArrayBuffer,'mesh layout');
 for(const [key,w] of Object.entries(record.layout)){
  ensure(fmt[w.dtype]&&Number.isInteger(w.count)&&w.count===w.shape.reduce((x,y)=>x*y,1),'array type');
  g[key]=new fmt[w.dtype](buffer,w.offset,w.count);
 }
 ensure(exact(g.x,3*points)&&exact(g.orig,points)&&new Set(g.orig).size===points&&g.orig.every(i=>i<record.source.nodes),'point IDs');
 ensure(g.w.length%3===0&&g.w.every(Number.isFinite)&&g.faces.length%3===0&&g.faces.every(i=>i<g.w.length/3),'surface');
 ensure(g.neighbours.length===16*points&&g.neighbours.every(i=>i<g.w.length/3),'KNN index');
 ensure(exact(record.inflow,frames$3)&&exact(record.origin,3)&&exact(record.rotation.flat(),9)&&record.step===Math.max(1,Math.floor(g.w.length/6144)),'input');
 return g
}
function metrics(pred,ref){
 ensure(pred.length===frames$3*points*3&&pred.length===ref.length,'velocity length');
 const phase=[],phase_zero=[];let sum=0,base=0;
 for(let k=0;k<frames$3;k++){
  let x=0,y=0;
  for(let q=points*k*3;q<points*(k+1)*3;q++){
   const v=ref[q],u=pred[q]-v;x+=u*u;y+=v*v;
  }
  ensure(Number.isFinite(x)&&Number.isFinite(y)&&y>0,'metric');
  phase.push(Math.sqrt(x/points));phase_zero.push(Math.sqrt(y/points));sum+=x;base+=y;
 }
 return {rmse:Math.sqrt(sum/points/frames$3),zero_rmse:Math.sqrt(base/points/frames$3),relative:Math.sqrt(sum/base),phase,phase_zero}
}
function delta(a,b){
 let v=0;
 for(let k of ['rmse','zero_rmse','relative','phase','phase_zero']){
  let x=[a[k]].flat(),y=[b[k]].flat();
  ensure(exact(x,x.length)&&exact(y,x.length),'scores');
  for(let i=0;i<x.length;i++)v=Math.max(v,Math.abs(x[i]-y[i]));
 }
 return v
}
async function validate(buffer,meta){
 ensure(!meta.bytes||buffer.byteLength===meta.bytes,'size');
 if(!globalThis.crypto?.subtle)throw Error('HTTPS · SHA-256');
 const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',buffer));
 const digest=Array.from(bytes,v=>v.toString(16).padStart(2,'0')).join('');
 ensure(digest===meta.sha256,'SHA-256 · '+meta.file);
 return buffer
}

const synced=new WeakMap();
function frameAt(v,t,i){
 const q=(t*points+i)*3;
 return [v[q],v[q+1],v[q+2]]
}
function pointSpeed(v,t,i){
 const q=(t*points+i)*3;
 return Math.hypot(v[q],v[q+1],v[q+2])
}
function worst(measure,j){
 const {prediction:p,ref:r}=measure;
 let start=(j*points)*3,hi=-1,idx=0;
 for(let i=0;i<points;i++,start+=3){
  let v=(p[start]-r[start])**2+(p[start+1]-r[start+1])**2+(p[start+2]-r[start+2])**2;
  if(v>hi){hi=v;idx=i;}
 }
 return idx
}
const selected=new WeakMap();
function locate(g,P){
 const state=[P.z,P.X,P.Y,...P.R,...P.U].join('~');
 const cache=synced.get(g);if(cache?.state===state)return cache;
 let xyz=new Float32Array(points*3),order=new Uint32Array(points);
 const x=g.x;let near=-Infinity,far=Infinity;
 for(let i=0;i<points;i++){
  let j=3*i,q=P.p(x[j],x[j+1],x[j+2]);
  xyz[j]=q[0];xyz[j+1]=q[1];xyz[j+2]=q[2];near=Math.max(near,q[2]);far=Math.min(far,q[2]);order[i]=i;
 }
 order.sort((a,b)=>xyz[a*3+2]-xyz[b*3+2]);
 let r={xyz,order,state,near,far};synced.set(g,r);return r
}
function paint$1(g,P,w,h,el,mode,data,depth,phase,cap){
 let {ref,prediction,shape}=data;
 const coords=locate(shape,P),{xyz,order,far,near}=coords;
 let cutoff=near-depth*(near-far);
 selected.set(el,{xyz,order,cutoff});
 const value=mode==='ref'?ref:prediction;
 if(!value||mode==='error'&&!ref)return;
 // All displayed dots keep the exact source coordinate. Only the camera clipping plane changes.
 const radius=num$2(.107*P.z,.9,3.7),side=radius*1.8;
 const start=phase*points*3;
 const shade=Array.from({length:256},(_,n)=>palette$1(n,255));
 g.save();
 let a=-1;
 for(let k=0;k<points;k++){
  const j=3*order[k],x=xyz[j],y=xyz[j+1],d=xyz[j+2];
  if(d>cutoff||x<-5||y<-5||x>w+5||y>h+5)continue;
  const q=j+start;
  const u=value[q]-(mode==='error'?ref[q]:0),v=value[q+1]-(mode==='error'?ref[q+1]:0),s=value[q+2]-(mode==='error'?ref[q+2]:0);
  const id=Math.min(255,Math.round(255*Math.sqrt(u*u+v*v+s*s)/cap));
  const layer=Math.floor(12*(d-far)/(cutoff-far));
  if(layer!==a){a=layer;g.globalAlpha=.72+.022*layer;}
  g.fillStyle=shade[id];g.fillRect(x-radius*.9,y-radius*.9,side,side);
 }
 g.restore();
}
function annotate(g,P,w,h,el,mode,data,z){
 const {xyz,cutoff}=selected.get(el)||{};if(!xyz||z.point<0)return;
 const j=z.point*3;let x=xyz[j],y=xyz[j+1];
 g.save();
 let clipped=xyz[j+2]>cutoff;
 if(clipped)g.setLineDash([2.5,2.5]);
 g.strokeStyle='#fff';g.lineWidth=3.5;
 g.beginPath();g.arc(x,y,7,0,2*Math.PI);g.stroke();
 g.lineWidth=1.55;g.strokeStyle=S.dark?'#031e40':'#243755';g.stroke();
 g.setLineDash([]);
 if(!clipped){
  let v=(mode==='ref'?data.ref:data.prediction);
  if(v){
   let u=frameAt(v,S.t,z.point);
   if(mode==='error')u=u.map((q,m)=>q-frameAt(data.ref,S.t,z.point)[m]);
   let a=u.reduce((q,t,i)=>q+P.R[i]*t,0),b=-u.reduce((q,t,i)=>q+P.U[i]*t,0);
   let length=Math.hypot(a,b);
   if(length>.03){
    const scale=num$2(P.z*2.8,26,80);
    g.translate(x,y);g.rotate(Math.atan2(b,a));
    const d=length*scale;
    g.beginPath();g.moveTo(0,0);g.lineTo(d,0);
    if(d>7){g.lineTo(d-5,-3);g.moveTo(d,0);g.lineTo(d-5,3);}
    g.lineWidth=4;g.strokeStyle='#fff';g.stroke();
    g.lineWidth=2;g.strokeStyle='#21375c';g.stroke();
   }
  }
 }
 g.restore();
 if(clipped&&w>195){
  g.font='11px Segoe UI, Microsoft YaHei';g.fillStyle=S.dark?'#d9e7fc':'#314866';g.textAlign='left';
  g.fillText(L('选点在裁切层外','Selection clipped'),14,h-39);
 }
}
function display(el,mode,data,z){
 const cap=mode==='error'?.8:1.3;
 const cfg={obj:'aneug',raw:data.wall,mode:'cloud',limit:cap,labels:false,
   paint:(g,P,w,h,e)=>paint$1(g,P,w,h,e,mode,data,z.depth/100,S.t,cap),
   annotate:(g,P,w,h,e)=>annotate(g,P,w,h,e,mode,data,z)};
 renderScene(el,cfg);
}
function interact(el,draw,choose){
 controls$1(el,'aneug',draw);
 let down=null;
 el.addEventListener('pointerdown',e=>{down=e.isPrimary&&e.button===0?[e.clientX,e.clientY]:null;});
 el.addEventListener('pointercancel',()=>{down=null;});
 el.addEventListener('pointerup',e=>{
  if(!down||!e.isPrimary||Math.hypot(e.clientX-down[0],e.clientY-down[1])>4){down=null;return}
  down=null;
  let info=selected.get(el);if(!info)return;
  const {xyz,order,cutoff}=info,rect=el.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
  let pt=-1,vmin=e.pointerType==='touch'?380:126;
  for(let k=points-1;k>=0;k--){
   const i=order[k],j=i*3;if(xyz[j+2]>cutoff)continue;
   let d=(xyz[j]-x)**2+(xyz[j+1]-y)**2;
   if(d<=vmin){vmin=d;pt=i;if(d<1.6)break}
  }
  if(pt>=0)choose(pt);
 });
}

const ms=x=>F(x*1e3,2),fraction$1=x=>x==null?'—':F(x,2)+'%',ang=x=>x==null?'—':F(x,2)+'°';
const probeCycle=(obj,j)=>seriesDifference(k=>[frameAt(obj.ref,k,j),frameAt(obj.prediction,k,j)],frames$3);
const splitText=()=>L('平方矢量误差等于速率差平方加方向项。各项先按点与时相取均值，再开方。方向占比按平方和计算。单点夹角只在两个速度均非零时定义。','Squared vector error equals squared speed difference plus a directional term. We take the square root after averaging each term. Direction shares use sums of squares. A point angle requires two nonzero vectors.');
function explain(){
 const text=L('u 为 CFD 参照，v 为预测。两者方向相同，误差只来自速率偏差。速率相同但方向相反，矢量差等于两倍速率。','u is CFD and v is the prediction. Aligned vectors differ only in speed. Equal speeds in opposite directions give a vector difference of twice that speed.');
 modal(L('误差怎样分开','Components of error'),`<div class="ag-proof"><p>${text}</p><p class="ag-eq">‖v − u‖² = (‖v‖ − ‖u‖)² + 2(‖v‖ ‖u‖ − v · u)</p><p>${splitText()}</p><p>${L('方向项以速度加权。零向量时方向项为零。总误差为零时不计算占比。两列开方值通过平方和开方还原总误差，不能直接相加。','The direction term is speed-weighted and is zero for a zero vector. Its share is undefined when the total error is zero. Combine the two RMS values in quadrature.')}</p>
 <p>${L('这些量描述合成数值场在采样点的误差。单点夹角与瘤颈通量加权的射流夹角定义不同。','These errors apply to sampled synthetic flow fields. A local vector angle differs from a flux-weighted neck jet angle.')}</p></div>`);
}
function splitCard(){
 return `<section class="card pad ag-explain">${cardTitle('chart-line',L('速度矢量误差分解','Vector error components'),btn('ag-how',L('计算方法','Method'),'circle-help','tiny'))}
 <div id="agBreak"><p class="ag-small">${L('待推理通过校验后显示。','Waiting for verified inference.')}</p></div>
 <div class="spread"><span class="ag-small">${L('分量列单位均为 mm/s','All RMS values in mm/s')}</span>${btn('ag-parts',L('逐相明细','Phase details'),'download','tiny','data-needs')}</div></section>`
}
function splitRows(main,j,t){
 const d=main.verified.parts,series=probeCycle(main,j);
 return [[L('当前点','Point')+' #'+(j+1),series.phase[t]],[L('该点全周期','Point, all phases'),series.cycle],[L('当前相全场','Field at phase')+' '+(t+1),d.phase[t]],[L('全场全周期','Full cycle'),d.cycle]]
}
function splitReadout(main,j,t){
 const a=splitRows(main,j,t),m=a[0][1];
 const headings=[L('位置','Scope'),L('速率项','Speed'),L('方向项','Direction'),L('总误差','Total'),L('方向占比','Direction share')];
 const text=L('速率偏差（预测减参照）','Speed bias (model − CFD)');
 return `<div class="ag-dot-info"><span>${text} <b>${m.gap>0?'+':''}${ms(m.gap)} mm/s</b></span><span>${L('单点夹角','Point angle')} <b>${ang(m.angle)}</b></span></div>
 <div class="ag-scroll"><table><thead><tr>${headings.map(x=>'<th>'+x+'</th>').join('')}</tr></thead><tbody>
 ${a.map(([name,v])=>`<tr><th>${name}</th><td>${ms(v.speed)}</td><td>${ms(v.turn)}</td><td>${ms(v.total)}</td><td><span class="ag-mix">${v.share==null?'':`<i style="--pct:${v.share}%"></i>`}${fraction$1(v.share)}</span></td></tr>`).join('')}</tbody></table></div>
 <p class="ag-small">${L('蓝色条表示方向项占平方误差的比例。速率项和方向项的平方相加后开方，得到总误差。','Blue marks the direction share of squared error. Combine speed and direction in quadrature to obtain the total.')}</p>`
}
function diagnosticData(main,z){
 const series=probeCycle(main,z.point),f=main.verified.parts;
 const rows=[['held_id','fit','phase_one_based','sample_one_based','source_index_zero_based','point_speed_bias_m_s','point_angle_deg','point_vector_error_m_s','point_speed_error_m_s','point_direction_error_m_s','point_direction_share_pct','field_vector_rmse_m_s','field_speed_rms_m_s','field_direction_rms_m_s','field_direction_share_pct','dataset','licence','modifications','source_revision']];
 for(let k=0;k<frames$3;k++){
   const a=series.phase[k],b=f.phase[k];
   rows.push([z.id,z.seed,k+1,z.point+1,main.shape.orig[z.point],a.gap,a.angle??'',a.total,a.speed,a.turn,a.share??'',b.total,b.speed,b.turn,b.share??'','Ding et al. AneuG-Flow (NeurIPS 2025)','CC BY-SA 4.0','Sampling, alignment, inference and vector error decomposition','2253227047eab52ae5aba79b6b68cad71f368462']);
 }
 return rows
}
function saveDiagnostics(main,z){
 csv('PulseGuard-'+z.id+'-'+z.seed+'-point-'+(z.point+1)+'-error.csv',diagnosticData(main,z));
}


function vsNearest(report,z,label,ref){
 const r=report?.components?.[z.id],a=r?.[z.seed],b=r?.nearest;
 if(!a||!b||Math.abs(a.rmse_m_s-ref.rmse)>1e-10||![a,b].every(x=>Number.isFinite(x.rmse_m_s)&&Number.isFinite(x.direction_rms_m_s)&&Number.isFinite(x.speed_rms_m_s)&&Math.abs(Math.hypot(x.speed_rms_m_s,x.direction_rms_m_s)-x.rmse_m_s)<1e-10))return '';
 const m=Math.max(a.rmse_m_s,b.rmse_m_s)*1.05;
 const bar=(x,c)=>`<span><i style="width:${x/m*100}%;background:var(--${c})"></i></span><b>${F(1000*x,1)}</b>`;
 const lower=a.rmse_m_s<b.rmse_m_s,dir=a.direction_rms_m_s<b.direction_rms_m_s;
 const text=lower&&!dir?L('总误差降低，但方向项增大。速率项的改善足以掩盖方向偏差。','Total error falls while the direction term rises. A gain in speed accuracy can hide this change.'):lower?L('总误差与方向项均较低。方向项也受速度大小影响。','Total error and the direction term both fall. The direction term depends on speed.'):L('总误差未降低。','The total error does not decrease.');
 return `<section class="card pad ag-eval">${cardTitle('chart-line',L('与最近点对照','Against nearest points'),'<small>mm/s</small>')}
 <div class="ag-vs-key"><span><i></i>${label}</span><span><i></i>${L('最近点','Nearest point')}</span></div>
 ${[['speed_rms_m_s',L('速率项','Speed')],['direction_rms_m_s',L('方向项','Direction')],['rmse_m_s',L('总误差','Total')]].map(([k,what])=>`<div class="ag-line"><strong>${what}</strong>${bar(a[k],'brand')}${bar(b[k],'teal')}</div>`).join('')}
 <p class="ag-small">${text} ${L('全周期，按全部抽样点计算。','Full cycle, all sampled points.')}</p>
 <a class="out" href="./data/PulseGuard_AneuG_Replay.zip" download>${L('下载 Python 复算工具','Download Python replay kit')}</a>
 </section>`
}

const credits=['AneuG-Flow / Ding et al. / NeurIPS 2025','CC BY-SA 4.0','Sampled and transformed. Synthetic CFD.'];
const rev='2253227047eab52ae5aba79b6b68cad71f368462';
const source$1=['source','licence','modifications','source_revision'];
const tag=[...credits,rev];
const language=()=>L('CN','EN');
function matrix(study){
 let rows=[['test_id','fit','train_ids','rmse_m_s','relative_l2_percent','zero_rmse_m_s','weight_sha256',...source$1]];
 for(let r of Object.values(study.cases)){
  let put=(m,y,h)=>rows.push([r.id,m,r.models[0].training.join('|'),y.rmse,y.relative*100,y.zero_rmse,h,...tag]);
  r.models.forEach(m=>put('seed_'+m.seed,m.scores,m.sha256));
  put('ensemble',r.ensemble,r.models.map(m=>m.sha256).join('|'));put('nearest',r.nearest,'');
  put('zero',{...r.ensemble,rmse:r.ensemble.zero_rmse,relative:1},'');
 }
 return rows
}
function agTable(study){csv('PulseGuard-AneuG-summary.csv',matrix(study));}
function phaseRows(record,main,z){
 const a=main.verified.stats;
 return [['test_id','fit','phase_zero_based','phase_percent','relative_inlet','vector_rmse_m_s','nearest_rmse_m_s','zero_rmse_m_s','relative_l2_percent',...source$1],
  ...a.phase.map((v,j)=>[z.id,z.seed,j,j/frames$3*100,record.inflow[j],v,record.nearest.phase[j],a.phase_zero[j],100*v/a.phase_zero[j],...tag])]
}
function pointRows(main,z,t){
 const q=[['test_id','fit','phase_zero_based','phase_percent','sample_one_based','source_index_zero_based','x_mm','y_mm','z_mm','cfd_x_m_s','cfd_y_m_s','cfd_z_m_s','model_x_m_s','model_y_m_s','model_z_m_s','error_norm_m_s',...source$1]];
 const {ref,prediction,shape:g}=main;
 for(let i=0;i<points;i++){
  const a=frameAt(ref,t,i),b=frameAt(prediction,t,i);
  q.push([z.id,z.seed,t,t/frames$3*100,i+1,g.orig[i],g.x[3*i],g.x[3*i+1],g.x[3*i+2],...a,...b,Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),...tag]);
 }
 return q
}
function renderTable(head,rows){
 return `<div class="scroll"><table><thead><tr>${head.map(s=>'<th>'+ea(s)+'</th>').join('')}</tr></thead><tbody>${rows.map(r=>'<tr>'+r.map(s=>'<td>'+ea(s)+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`
}
function report$2(main,z,record,study,label,t,snapshots,lang){
 const q=main.verified.stats,plot=phaseRows(record,main,z).slice(1);
 const lab=L('跨几何泛化实验','Generalization across geometries');
 const seedTable=matrix(study).slice(1).filter(a=>a[0]===z.id).map(a=>[a[1].replace('seed_',L('种子 ','Seed ')).replace('nearest',L('最近点','Nearest')).replace('zero',L('零场','Zero field')).replace('ensemble',L('平均','Ensemble')),F(a[3]*1000,3),F(a[4],3)]);
 const fits=record.models.filter(r=>z.seed==='ensemble'||r.seed===+z.seed);
 const j=z.point;
 const sample=Array.from({length:frames$3},(_,i)=>{
  let u=frameAt(main.ref,i,j),v=frameAt(main.prediction,i,j);
  return [i+1,F(i/frames$3*100,2),...u.map(x=>F(x,5)),...v.map(x=>F(x,5)),F(Math.hypot(...u.map((x,k)=>x-v[k])),5)]
 });
 return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PulseGuard · ${lab} · ${ea(z.id)}</title>
 <style>*{box-sizing:border-box}body{max-width:970px;margin:3em auto;padding:0 28px 40px;color:#19273e;font:15px/1.7 system-ui,Arial,'Microsoft YaHei',sans-serif;font-variant-numeric:tabular-nums}h1,h2,p{margin:.65em 0}h1{line-height:1.25}h2{font-size:18px;margin-top:1.6em;break-after:avoid}header{border-bottom:1px solid #bcc9df;padding-bottom:12px}b,a{color:#154880}small,p{color:#475774}code{overflow-wrap:anywhere;font-size:12px}.metrics,.figs{display:flex;gap:14px;flex-wrap:wrap}.metrics>div{padding:12px 18px;background:#edf3fd;border-radius:10px;flex:1 1 172px}.metrics strong{display:block;font-size:21px}.scroll{overflow:auto}table{font-size:13px;border-collapse:collapse;width:100%;text-align:right}th,td{padding:5px;border-bottom:1px solid #dfe5ef;white-space:nowrap}th{color:#253c6e}th:first-child,td:first-child{text-align:left}thead{display:table-header-group}tr,figure{break-inside:avoid}figure{flex:1 1 230px;margin:0;background:${S.dark?'#132030':'#f3f7fc'};color:${S.dark?'#fff':'#19273e'};padding:10px;border-radius:10px}img{width:100%;display:block;max-height:490px;object-fit:contain}.scale{height:6px;max-width:320px;background:linear-gradient(90deg,#193669 0%,#23569f 16%,#3389c3 34%,#7cc2e1 51%,#d7d9e6 65%,#de89a5 79%,#c94566 91%,#921a3d 100%)}@media print{body{margin:0;padding:0;font-size:10pt;-webkit-print-color-adjust:exact;print-color-adjust:exact}table{font-size:8pt}.scroll{overflow:visible}th,td{padding:3px}a{color:inherit}}@page{size:A4;margin:15mm}</style></head><body>
 <header><b>PulseGuard / AneuG-Flow</b><h1>${lab}</h1>${ea(z.id)} · ${ea(label)} · 32,768 ${L('点，80 相','points × 80 phases')}<p>${L('训练几何','Training geometries')} 　${record.models[0].training.join(' · ')}</p></header>
 <p>${L('三例合成 CFD 上的探索性试验。参考速度来自既有数值求解，不代表患者测量或临床准确性。','Exploratory test on three synthetic CFD cases. Reference velocities are simulated. This experiment cannot estimate clinical accuracy.')}</p>
 <div class="metrics"><div>${L('全周期相对 L₂','Cycle relative L₂')}<strong>${F(q.relative*100,3)}%</strong></div>
 <div>${L('全周期矢量误差','Cycle vector RMSE')}<strong>${F(1000*q.rmse,3)} mm/s</strong></div>
 <div>${L('所选时相','Selected phase')}<strong>${F(1000*q.phase[t],3)} mm/s</strong></div></div>
 <h2>${L('当前视图','Selected views')} · ${t+1} / 80 · ${F(100*t/frames$3,2)}%</h2><div class="figs">${snapshots.map(([name,img])=>`<figure><figcaption>${ea(name)}</figcaption><img alt="${ea(name)}" src="${img}"></figure>`).join('')}</div>
 <p>${z.mode==='error'?L('矢量误差模长','Vector error norm'):L('速度模长','Speed')} · 0–${z.mode==='error'?'0.8':'1.3'}+ m/s</p><div class="scale"></div>
 <p>${L('前方裁切','Front clipping')} ${z.depth}%. ${L('视图的裁切或缩放不改变评分。所有点和相位等权，矢量 RMSE 按三分量误差平方和对点和相位取均值后开方。平均模型先对三组预测向量求均值。','Clipping and zoom do not affect scores. Vector RMSE takes the square root of the equally weighted mean squared vector distance over points and phases. The ensemble averages vectors before scoring.')}</p>
 ${main.verified.parts?`<h2>${L('速度矢量误差分解','Vector error components')} · mm/s</h2>
 ${renderTable([L('位置','Scope'),L('速率项','Speed'),L('方向项','Direction'),L('总误差','Total'),L('方向占比','Direction share')],splitRows(main,j,t).map(([k,x])=>[k,F(x.speed*1000,3),F(x.turn*1000,3),F(x.total*1000,3),x.share==null?'—':F(x.share,3)+'%']))}
 <p>${ea(splitText())}</p>`:''}
 <h2>${L('全周期对照','Cycle comparison')}</h2>${renderTable([L('模型','Fit'),'RMSE (mm/s)',L('相对 L₂ (%)','Relative L₂ (%)')],seedTable)}
 <p>${L('最近点对照先将分叉模型的入口中心与方向对齐，再对两例训练几何的最近点速度求均值。','The nearest-point baseline aligns the inlet centres and axes before averaging two training trajectories.')}</p>
 <h2>${L('逐相误差','Errors by phase')}</h2>${renderTable([L('序号','No.'),'% ',L('相对入口','Inlet'),L('模型','Model')+' (m/s)',L('最近点','Nearest')+' (m/s)',L('零场','Zero')+' (m/s)','L₂ (%)'],plot.map((r,i)=>[i+1,F(r[3],2),F(r[4],4),F(r[5],5),F(r[6],5),F(r[7],5),F(r[8],2)]))}
 <h2>${L('选点三分量','Selected point components')} · m/s</h2><p>#${j+1} · ${L('原始索引','Source ID')} ${main.shape.orig[j]} · ${[0,1,2].map(a=>F(main.shape.x[j*3+a],5)).join(' / ')} mm</p>
 ${renderTable([L('序号','No.'),'%',...['X','Y','Z'].map(c=>'CFD '+c),...['X','Y','Z'].map(c=>L('预测 ','Fit ')+c),L('误差','Error')],sample)}
 <h2>${L('数据和复算','Data and replay')}</h2>
 <p>${L('本机与 Python 全周期、逐相和相对评分的最大绝对差','Largest absolute difference from the Python aggregate and phase scores')} · ${main.verified.diff.toExponential(4)}</p>
 <p>${L('几何与邻域','Geometry and neighbours')} · SHA-256<br><code>${record.sha256}</code></p>
 ${fits.map(f=>`<p>${L('参数','Weights')} ${f.seed} · SHA-256<br><code>${f.sha256}</code></p>`).join('')}
 <p>${ea(study.credit)} <a href="${ea(study.url)}">AneuG-Flow</a> · <a href="${ea(study.license)}">CC BY-SA 4.0</a></p>
 <p>${L('坐标换算、空间抽样、邻域索引、格式转换及与模型预测的比较。改编数据和可视化按 CC BY-SA 4.0 提供。',ea(study.modifications))}</p>
 </body></html>`
}
function agExport(k,main,z,r,study,label){
 const base='PulseGuard-AneuG-'+z.id+'-'+z.seed,t=S.t;
 if(k==='ag-phase'){csv(base+'-phases.csv',phaseRows(r,main,z));return}
 if(k==='ag-field'){csv(base+'-frame-'+(t+1)+'.csv',pointRows(main,z,t));return}
 const snapshots=$$('#ag .vessel').map(el=>[el.parentElement.querySelector('.modeltag').textContent.trim(),el.toDataURL('image/png')]);
 save(base+'-'+language()+'.html',report$2(main,z,r,study,label,t,snapshots,L('zh-CN','en')),'text/html;charset=utf-8');
}

const z=S.ag??={id:'stable_11',seed:'129',point:-1,depth:0,mode:'both',plot:'field'};
let main=null,worker$1=null,request=0,generation=0;
const study$1=()=>D.aneug;
const current=()=>study$1().cases[z.id];
const chosen=()=>z.seed==='ensemble'?current().ensemble:current().models.find(x=>String(x.seed)===z.seed).scores;
const label$2=()=>z.seed==='ensemble'?L('三模型平均','Ensemble'):L('种子 ','Seed ')+z.seed;
const visible$1=()=>S.page==='aneug'&&$('#ag');
const frames$2=()=>frames$3;
const camera=()=>'aneug';
const caption=()=>z.id+' · '+label$2()+' · AneuG-Flow · Ding et al. · CC BY-SA 4.0';
const sceneNames=()=>({ref:L('CFD 参照','CFD reference'),net:L('点云预测','Point prediction'),error:L('矢量误差','Vector error')});
const views=()=>z.mode==='both'?['ref','net']:[z.mode];
function leave$3(){request++;generation++;worker$1?.terminate();worker$1=null;main=null;}
async function setup$4(){
 const k=++request;
 await Promise.all([data('aneug','aneug/study.json'),data('agComponents','aneug_components.json').catch(()=>null)]);
 if(k!==request||S.page!=='aneug')return;
 const args=new URLSearchParams(location.hash.split('?')[1]||'');
 let id=args.get('id'),seed=args.get('seed');
 if(id&&Object.keys(study$1().cases).includes(id))z.id=id;
 if(seed&&['129','230','331','ensemble'].includes(seed))z.seed=seed;
 if(main?.id===z.id){
  if(main.seed!==z.seed){worker$1?.terminate();worker$1=null;generation++;Object.assign(main,{seed:z.seed,prediction:null,verified:null,error:'',progress:null});}
  return
 }
 worker$1?.terminate();worker$1=null;generation++;main=null;
 const record=current();
 const res=await fetch('./data/aneug/'+record.file);
 if(!res.ok)throw Error('HTTP '+res.status);
 const mesh=await validate(await res.arrayBuffer(),record);
 if(k!==request||S.page!=='aneug')return;
 const shape=readShape(record,mesh);
 const wall={x:shape.w,f:shape.faces,tags:new Uint8Array(shape.faces.length/3).fill(4),sac:new Uint8Array(shape.w.length/3)};
 main={id:z.id,seed:z.seed,shape,wall,mesh,ref:null,prediction:null,verified:null,error:'',progress:null};
 if(!z.persistPhase)S.t=record.inflow.indexOf(Math.max(...record.inflow));
 z.point=-1;z.depth=0;z.persistPhase=false;resetCam(camera());
}
function intro(){
 const back=btn('goto-fold',L('点云预测','Point model'),'arrow-left');
 return title('AneuG-Flow '+I('chevron-right',14)+L('合成 CFD 基准','Synthetic CFD benchmark'),
 L('跨几何泛化','Generalization across geometries'),
 L('用两个分叉模型训练，在第三个模型上检验全部 80 个时相。训练与测试按几何分开。','Train on two bifurcations and test on every phase of a third. No test geometry contributes training targets.'),back+btn('ag-guide',L('实验说明','Methods'),'book-open'))
}
function options(){
 return `<div class="ag-select"><div><span>${L('留出几何','Held-out geometry')}</span>
 <select id="agCase" aria-label="${L('留出几何','Held-out geometry')}">${Object.keys(study$1().cases).map(k=>`<option ${k===z.id?'selected':''} value="${k}">${k}</option>`).join('')}</select></div>
 <div><span>${L('模型','Model')}</span>${group('ag-seed',[['129','129'],['230','230'],['331','331'],['ensemble',L('平均','Ensemble')]],z.seed,L('训练种子','Training seed'),'small')}</div>
 <div class="ag-train">${I('layers',15)}<span>${L('训练','Train')}</span> <b>${current().models[0].training.join(' · ')}</b></div></div>`
}
function plot(){
 const names=sceneNames(),limit=z.mode==='error'?.8:1.3;
 const legend=`<div class="legend"><div><b>${z.mode==='error'?L('误差模长','Error norm'):L('速度','Speed')}</b><b>m/s</b></div><i class="track" style="background:${gradient}"></i><div>${[0,.25,.5,.75,1].map((x,i)=>'<span>'+F(x*limit,2)+(i===4?'+':'')+'</span>').join('')}</div></div>`;
 return `<div class="card flowblock ag-viz">
 ${toolbar$1(z.mode,[['both',L('对照','Compare')],['ref',L('参照','CFD')],['net',L('预测','Model')],['error',L('误差','Error')]])}
 <div id="agLive" class="ag-progress" role="status" aria-live="polite"></div>
 ${plotframe(views().map((k,i)=>[i,names[k]]),legend,frames$3).replace('<b>'+L('入口流量','Inlet flow')+' <small>mL/s</small></b>','<b id="agChartName"></b>')}
 <div class="ag-plotbar">${group('ag-plot',[['field',L('全场误差','Field error')],['sample',L('选点速度','Point speed')],['terms',L('误差分解','Components')],['inlet',L('入口波形','Inlet')]],z.plot,L('时序图','Time series'),'small')}
 <span class="muted">${L('拖动曲线浏览 80 相','Drag across all 80 phases')}</span></div>
 <div class="ag-cut">
 <label for="agDepth">${I('slice',15)}${L('从近端裁切','Clip front')}</label>
 <input type="range" id="agDepth" min="0" max="90" value="${z.depth}"><output for="agDepth" id="agCutPct">${z.depth}%</output>
 <span>${L('只改变视图，统计仍用全部点','View only. Scores include every point.')}</span></div>
 </div>`
}
function limits$1(){
 const values=Object.values(study$1().cases).map(o=>100*o.ensemble.relative);
 const span=F(Math.min(...values),2)+'%–'+F(Math.max(...values),2)+'%';
 return L('三组留出的集成相对误差为 '+span+'。仅评估合成流场，不能用于患者预测。','Ensemble errors span '+span+' across the three synthetic test cases. These results cannot establish accuracy in patients.')
}
function performanceCard(){
 const r=current(),v=chosen();
 return `<div class="card pad ag-metric">
 ${cardTitle('activity',L('留出误差','Held-out error'),`<span class="ag-n">32,768 × 80</span>`)}
 <div class="ag-primary"><div><span>${L('相对 L₂ 误差','Relative L₂ error')}</span><strong>${F(v.relative*100,2)}<small>%</small></strong></div>
 <div><span>${L('全周期 RMSE','Cycle RMSE')}</span><strong>${F(v.rmse*1000,1)}<small>mm/s</small></strong></div></div>
 <div class="ag-bars">${[[label$2(),v.relative,'brand'],[L('最近点对照','Nearest point'),r.nearest.relative,'teal'],[L('零速度','Zero field'),1,'muted']].map(([n,v,c])=>`<div><span>${n}</span><i><i style="width:${100*v/Math.max(1.04,chosen().relative,r.nearest.relative)}%;background:var(--${c})"></i></i><b>${F(100*v,1)}%</b></div>`).join('')}</div>
 <p class="ag-small">${v.relative<r.nearest.relative?L('当前模型的误差低于两例训练几何的最近点对照。','This fit has lower error than the average of the two nearest training trajectories.'):L('最近点对照在本次留出中与当前模型相当或更好。','The nearest-point baseline matches or outperforms this fit.')} ${limits$1()}</p>
 </div>`
}
function inspect(){
 return `<div class="card pad ag-probe">
 ${cardTitle('crosshair',L('逐点复核','Probe a point'),btn('ag-max',L('本相最大误差','Worst error'),'locate','small','data-needs'))}
 <div class="ag-target"><label for="agPoint">${L('样本序号','Sample no.')}</label><input id="agPoint" type="number" step="1" min="1" max="32768" value="${z.point<0?'':z.point+1}"><button type="button" class="btn" data-act="ag-choose">${L('定位','Find')}</button></div>
 <div id="agReadout"></div>
 <p class="ag-small">${L('轻点任一视图选点，拖动同步旋转。箭头指示向量在屏幕平面上的投影。','Pick a point in either view. Drag to rotate both. Arrows project the local vector onto the screen.')}</p>
 </div>`
}
function overview(){
 return `<section class="card pad gap ag-overview">
 <div class="spread"><div>${cardTitle('table',L('三次几何留出','Three held-out geometries'))}
 <p class="ag-small">${L('每格为全周期相对 L₂ 误差。点击表内数值，加载该模型。平均列先对三组速度向量求均值，再计算误差。','Each value is a cycle-wide relative L₂ error. Select a fit to run it. Ensemble error is computed after averaging the three vector fields.')}</p></div>
 ${btn('ag-matrix',L('导出对照表','Save table'),'download')}</div>
 <div class="ag-scroll"><table><thead><tr><th>${L('留出几何','Held out')}</th><th>${L('种子','Seed')} 129</th><th>230</th><th>331</th><th>${L('平均','Ensemble')}</th><th>${L('最近点','Nearest')}</th><th>${L('零场','Zero')}</th></tr></thead>
 <tbody>${Object.values(study$1().cases).map(r=>`<tr><th>${r.id}</th>${[...r.models.map(m=>[m.seed,m.scores]),['ensemble',r.ensemble]].map(([seed,v])=>`<td><button type="button" class="ag-cell" data-act="ag-switch" data-v="${r.id}/${seed}" aria-label="${r.id} · ${seed} · ${F(100*v.relative,2)}%" aria-pressed="${r.id===z.id&&String(seed)===z.seed}">${F(100*v.relative,2)}%</button></td>`).join('')}<td>${F(r.nearest.relative*100,2)}%</td><td>100%</td></tr>`).join('')}</tbody></table></div>
 <div class="ag-note"><b>${L('原始单次试验','Original single fit')}</b><span>${L('种子 129 在 stable_10002、stable_10005 上训练，训练误差为 ','Seed 129 was trained on stable_10002 and stable_10005, with training errors of ')}${F(100*study$1().cases.stable_10002.initial.torch_recorded.relL2,2)}% ${L('和','and')} ${F(100*study$1().cases.stable_10005.initial.torch_recorded.relL2,2)}%${L('，留出的 stable_11 误差为 ','. The held-out error on stable_11 was ')}${F(100*study$1().cases.stable_11.initial.torch_recorded.relL2,2)}%${L('。同一权重在原 GPU 设置下逐分量复现。表中 129 的留出结果采用单精度复算，另外两行分别重训。','. The original GPU settings reproduce every archived component. The stable_11 entry for seed 129 uses a float32 replay. The two other test splits were retrained.')}</span></div>
 </section>`
}
function attrib(){
 const c=study$1();
 return `<div class="ag-credits"><p><b>${L('仅三例合成几何。','Three synthetic geometries only. ')}</b>${L('参考场来自公开 CFD 数据，未提供同一患者的 MRI，不能据此推断临床准确性。','The reference fields come from a public CFD dataset. These simulations provide no estimate of clinical accuracy.')}</p>
 <p>${ea(c.credit)} ${link$4(c.url,L('源数据','Source'))} · ${link$4(c.license,'CC BY-SA 4.0')} · ${link$4('./data/aneug/protocol.txt',L('实验记录','Protocol'))}</p>
 <p>${L('对原数据进行坐标换算、空间抽样、邻域索引和格式转换。衍生数据及可视化沿用 CC BY-SA 4.0。',ea(c.modifications))}</p></div>`
}
function shell$4(){
 return `<div id="ag">${intro()}${options()}
 <div class="grid ag-layout"><section class="stack">${plot()}
 <div class="ag-actions">${btn('ag-phase',L('80 相误差','80-phase scores'),'download','', 'data-needs')}${btn('ag-field',L('本相全部点','All points in frame'),'download','', 'data-needs')}${btn('ag-report',L('实验报告','Save report'),'file-text','primary','data-needs')}</div>${splitCard()}</section>
 <aside class="stack">${performanceCard()}${inspect()}${vsNearest(D.agComponents,z,label$2(),chosen())}</aside></div>${overview()}${attrib()}</div>`
}
function status$1(){
 if(!visible$1()||!main)return;
 const {progress:p,error:e,verified:v}=main;
 let target=$('#agLive'),n=0,msg,tag;
 if(v){n=1;msg=L('本机推理与全部参考点核对完成','Local inference checked on all reference points');tag='ok';}
 else if(e){tag='fail';msg=ea(e);}
 else if(p?.type==='predict'){n=p.done;tag='pending';msg=L('计算点云速度 · 种子 ','Computing velocity · seed ')+p.seed;}
 else {n=(p?.done||0)/8;tag='pending';msg=L('加载并校验参考场','Loading and checking CFD')+' · '+(p?.done||0)+'/8';}
 if(target){
  target.className='ag-progress '+tag;
  target.innerHTML=`<div>${I(v?'check-circle':e?'alert-circle':'cpu',15)} <span>${msg}</span></div>${v?`<button data-act="ag-audit">SHA-256 ${I('chevron-right',14)}</button>`:e?btn('ag-retry',L('重试','Retry'),'refresh-cw','small'):`<progress max="1" value="${n}" aria-label="${L('计算进度','Progress')}"></progress><span>${Math.floor(n*100)}%</span>`}`;
 }
 $$('[data-needs]').forEach(b=>b.disabled=!v);
}
function begin(){
 if(!main||main.verified||worker$1)return;
 const token=++generation,obj=main;
 let wm;
 const stop=()=>{wm?.terminate();if(worker$1===wm)worker$1=null;};
 const fail=msg=>{
  if(token!==generation)return;
  stop();obj.error=L('数据校验或推理未完成 · ','Inference or integrity check failed · ')+msg;
  obj.progress=null;status$1();
 };
 try{
  wm=worker$1=new Worker(new URL('./aneug_worker.js',import.meta.url),{type:'module'});
  wm.onerror=e=>fail(e.message||'Web Worker');
  wm.onmessage=e=>{
   if(token!==generation||obj!==main||S.page!=='aneug')return;
   const m=e.data;
   try{
    if(m.type==='error')return fail(m.error);
    if(m.type==='reference'){obj.ref=m.ref;draw$3();return}
    if(m.type==='prediction'){
     const q=metrics(m.prediction,obj.ref),max=delta(q,chosen());
     if(!Number.isFinite(max)||max>1e-5)throw Error('Δ '+max);
     const parts=fieldDifference(obj.ref,m.prediction,points,frames$3);
     if(Math.abs(parts.cycle.total-q.rmse)>1e-9||parts.phase.some((a,i)=>Math.abs(a.total-q.phase[i])>1e-9))throw Error('Velocity component audit');
     obj.prediction=m.prediction;obj.verified={stats:q,diff:max,parts};
     if(z.point<0)z.point=worst(obj,S.t);
     stop();rec('aneug',{case:z.id,model:z.seed,delta:max,rmse:q.rmse});
     status$1();draw$3();return
    }
    obj.progress=m;status$1();
   }catch(err){fail(err.message);}
  };
  wm.postMessage({record:current(),mesh:obj.mesh,seeds:z.seed==='ensemble'?[129,230,331]:[+z.seed],needRef:!obj.ref});
 }catch(err){fail(err.message);}
}

function pick(j,api){
 if(!Number.isInteger(j)||j<0||j>=points){const input=$('#agPoint');if(input)input.value=z.point<0?'':String(z.point+1);toast(L('输入 1 至 32768 的整数。','Enter a whole number from 1 to 32,768.'));return}
 api.stop();z.point=j;$('#agPoint').value=j+1;draw$3();
}
function showProbe(){
 let dst=$('#agReadout'),box=$('#agPoint');
 if(z.point<0){dst.innerHTML=`<p class="ag-small">${L('可输入样本序号，或在速度场加载后点选。','Enter a sample number or pick a location in the field.')}</p>`;return}
 const j=z.point,t=S.t;
 if(box!==document.activeElement)box.value=j+1;
 const v=main.prediction?frameAt(main.prediction,t,j):null,u=main.ref?frameAt(main.ref,t,j):null;
 if(main.verified&&$('#agBreak'))$('#agBreak').innerHTML=splitReadout(main,j,t);
 const row=(label,a)=>`<tr><th>${label}</th>${[0,1,2].map(i=>'<td>'+F(a?.[i],3)+'</td>').join('')}</tr>`;
 dst.innerHTML=`<div class="ag-loc"><span>${L('原始索引','Source ID')} ${main.shape.orig[j]}</span><span>${Array.from(main.shape.x.slice(j*3,j*3+3),x=>F(x,1)).join(' / ')} mm</span></div>
 <table><thead><tr><th>m/s</th><th>X</th><th>Y</th><th>Z</th></tr></thead><tbody>
 ${row('CFD',u)}${row(L('预测','Fit'),v)}</tbody></table>
 <div class="ag-diff"><span>${L('该点矢量误差','Point error')}</span><strong>${v&&u?F(1000*Math.hypot(...v.map((x,k)=>x-u[k])),1):'—'} <small>mm/s</small></strong></div>`;
}
function showTime(){
 const q=$('#phase');if(!q)return;
 const t=S.t;
 q.value=t;
 q.setAttribute('aria-valuetext',F(100*t/frames$3,2)+'%');
 $('.play').innerHTML=I(S.play?'pause':'play',17);
 $('.play').setAttribute('aria-label',S.play?L('暂停','Pause'):L('播放心动周期','Play cycle'));
 $('.timelabel').innerHTML=`<strong>${F(t/frames$3*100,2)}%</strong>${t+1} / 80`;
 let a=[],names=[],lab='';
 const curve=main.verified?.stats||chosen();
 if(z.plot==='inlet'){a=[current().inflow];names=[L('相对速度','Scaled speed')];lab=L('通用入口','Generic inlet');}
 else if(z.plot==='sample'&&main.prediction&&z.point>=0){
  a=[main.ref,main.prediction].map(v=>Array.from({length:frames$3},(_,k)=>pointSpeed(v,k,z.point)));
  names=['CFD',L('预测','Fit')];lab=`#${z.point+1} <small>m/s</small>`;
 }else if(z.plot==='terms'&&main.verified&&z.point>=0){
  const series=probeCycle(main,z.point).phase;
  a=[series.map(x=>x.speed),series.map(x=>x.turn)];names=[L('速率项','Speed'),L('方向项','Direction')];lab='#'+(z.point+1)+' <small>m/s</small>';
 }else if(z.plot==='sample'||z.plot==='terms'){
  lab=L('等待选点与推理','Waiting for selection and inference');
 }else {
  a=[curve.phase,current().nearest.phase];names=[L('模型','Model'),L('最近点','Nearest')];lab='RMSE <small>m/s</small>';
 }
 $('#agChartName').innerHTML=lab;
 $('#plotkeys').innerHTML=a.map((v,i)=>`<span class="key"><span class="keydot ${i?'b':''}"></span>${names[i]}<b>${F(v[t],3)}</b></span>`).join('');
 const e=$('#wave');
 if(a.length)chart(e,a,t,{digits:2,fill:true,active:0});else e.getContext('2d').clearRect(0,0,e.width,e.height);
}
function draw$3(){
 if(!visible$1()||!main||S.loading)return;
 const list=views();$$('#ag .vessel').forEach((el,i)=>display(el,list[i],main,z));
 showProbe();showTime();
}
function bind$3(api){
 $$('#ag .vessel').forEach(el=>interact(el,draw$3,j=>pick(j,api)));
 $('#agCase').onchange=e=>change$1(api,e.target.value,z.seed);
 $('#agDepth').oninput=e=>{z.depth=num$2(+e.target.value,0,90);$('#agCutPct').textContent=z.depth+'%';draw$3();};
 $('#agPoint').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();pick(+e.target.value-1,api);}};
 status$1();if(!main?.error)begin();
}
function change$1(api,id,seed){
 if(!study$1().cases[id]||!['ensemble','129','230','331'].includes(seed))return;
 api.stop();z.id=id;z.seed=seed;z.persistPhase=true;
 let u=new URL(location.href);u.hash='aneug?id='+id+'&seed='+seed;history.replaceState(null,'',u);
 return api.render()
}
async function action$4(k,v,el,api){
 switch(k){
 case 'ag-guide':case 'ag-audit':{
  const r=current();
  let fits=z.seed==='ensemble'?r.models:r.models.filter(o=>String(o.seed)===z.seed);
  const s=main?.verified;
  modal(L('数据与计算核查','Data and computation'),`<div class="content ag-info">
  <h3>${L('哪些点进入计算','Sampling')}</h3><p>${L('每个几何按固定随机种子从公开的合成 CFD 节点无放回抽取 32,768 点，沿用原始 80 相。误差对采样点等权。近端裁切只改变屏幕绘制。','Each synthetic CFD case contributes a fixed draw of 32,768 nodes without replacement and all 80 phases. Metrics weight sampled points equally. Depth clipping affects display alone.')}</p>
  <h3>${L('什么被留出','Held-out target')}</h3><p>${ea(z.id)} · ${L('仅用测试几何、入口方向和通用波形预测。已知的空间位置与表面邻域进入模型，参考速度只用于评价。每次训练交替使用另两例，共 3,200 次更新。','Inference uses test geometry, wall neighbourhoods, inlet direction and the generic waveform. Reference velocities are used only for scoring. Each fit alternates two other geometries for 3,200 updates.')}</p>
  <h3>${L('网络与比较方法','Network and baselines')}</h3>
  <p>${L('37 个局部特征与 16 维壁面编码共同决定空间基，时间网络输出 24 个系数。浏览器按原始坐标系重建三个速度分量。最近点对照先对齐训练与测试的入口中心和方向，再取两例训练几何中各自最近点的速度均值。','The spatial network combines 37 point features and a 16-dimensional wall code. A time network supplies 24 coefficients. The browser restores velocity components to source axes. The nearest-point control aligns inlet origins and directions, finds one closest point per training shape and averages their velocities.')}</p>
  <p>${L('相对 L₂ 为误差场与参照场的范数之比。全周期 RMSE 为每点每相三分量误差平方和的均值开方。颜色超过色标上限时饱和，数值计算保留原值。','Relative L₂ is the norm of error divided by the reference norm. Vector RMSE takes the square root of the average squared vector distance. Colours saturate at the scale limit. Values retain full precision.')}</p>
  <h3>${L('逐项核查','Checks')}</h3><p>${L('已逐分量核对原始数据','Source component checks')} · ${r.source.velocity_values.toLocaleString('en-US')}<br>${L('入口峰值最大差','Largest inlet peak difference')} · ${r.source.max_peak_difference} m/s<br>${s?L('浏览器与独立 Python 评分的最大绝对差','Largest absolute difference from Python scores')+' · '+s.diff.toExponential(3):L('等待本机评分','Waiting for local scoring')}</p>
  <p>${L('几何与邻域','Geometry and KNN')} · SHA-256</p><code>${r.sha256}</code>
  ${fits.map(m=>`<p>${L('模型参数','Weights')} · ${m.seed} · SHA-256</p><code>${m.sha256}</code>`).join('')}
  <p>${link$4('./data/aneug/study.json',L('全部校验值与分相结果','All digests and phase scores'))}</p>${attrib()}</div>`,true);return
 }
 case 'ag-seed':await change$1(api,z.id,v);return;
 case 'ag-switch':await change$1(api,...v.split('/'));$('#ag')?.scrollIntoView({block:'start'});return;
 case 'mode':z.mode=v;await api.render();return;
 case 'ag-plot':z.plot=v;await api.render();return;
 case 'ag-max':if(main.verified){z.depth=0;$('#agDepth').value='0';$('#agCutPct').textContent='0%';pick(worst(main,S.t),api);}return;
 case 'ag-choose':pick(+$('#agPoint').value-1,api);return;
 case 'ag-retry':main.error='';main.progress=null;status$1();begin();return;
 case 'ag-how':return explain();
 case 'ag-parts':if(main.verified&&z.point>=0){api.stop();draw$3();return saveDiagnostics(main,z)}return;
 case 'ag-matrix':agTable(study$1());return;
 case 'ag-phase':case 'ag-field':case 'ag-report':
   if(!main.verified){toast(L('请等待本机推理完成。','Wait for local inference.'));return}
   api.stop();draw$3();agExport(k,main,z,current(),study$1(),label$2());return
 }
}

function agentReading$4(){
 const j=z.point,t=S.t,n=80,verified=!!main?.verified;
 const keys=[[L('时相','Phase'),(t+1)+' / '+n],[L('周期相对 L₂ 误差','Cycle relative L₂ error'),F(100*(main?.verified?.stats||chosen()).relative,2)+'%']];
 let note=limits$1(),title=z.id+' · '+label$2();
 const metrics=keys.slice();
 if(verified&&Number.isInteger(j)&&j>=0&&j<main.shape.orig.length){
   const r=frameAt(main.ref,t,j),p=frameAt(main.prediction,t,j),d=Math.hypot(...Array.from(r,(x,i)=>x-p[i]));
   title+=' · '+L('点 ','Point ')+(j+1);
   metrics.push([L('CFD 速率','CFD speed'),F(1000*Math.hypot(...r),2)+' mm/s'],[L('预测速率','Predicted speed'),F(1000*Math.hypot(...p),2)+' mm/s'],[L('矢量误差','Vector error'),F(d*1000,2)+' mm/s'],[L('原始索引','Source index'),String(main.shape.orig[j])]);
   const a=pointDifference(r,p);
   metrics.push([L('单点夹角','Point angle'),a.angle==null?'—':F(a.angle,2)+'°'],[L('方向占平方误差','Direction share'),a.share==null?'—':F(a.share,2)+'%']);
   const bias=(a.gap>0?'+':'')+F(1000*a.gap,2);
   note=L('预测减参照的速率差为 '+bias+' mm/s。方向占比按该点的平方误差计算。单点夹角不等同于瘤颈射流夹角。','The speed bias (fit minus CFD) is '+bias+' mm/s. The direction share uses squared point error. This angle compares local vectors, distinct from a neck jet angle. ')+note;
 }else note=L('当前显示已存的周期分数。请等本机推理通过校验，再选点并重新读取。','This is the stored cycle score. Once local inference is verified, select a point and refresh. ')+note;
 return {title,metrics,note,selectable:true,ready:verified,refs:['PG56','PG57','PG61'],prompt:z.id+' '+(z.seed==='ensemble'?'ensemble':z.seed)+L(' 留出误差',' holdout error'),phase:t,frames:n}

}
function resolveProbe$1(p,t){
 if(!main?.verified||t<0||t>=frames$3)return {error:L('参考场或预测尚未就绪。','The fields are still loading.')};
 if(p.kind==='worst')return {i:worst(main,t)};
 if(p.kind==='source'){
   const j=main.shape.orig.indexOf(p.index);return j>=0?{i:j}:{error:L('原始索引不在这 32,768 个抽样点内。','That source index is outside the 32,768-point sample.')}
 }
 if(p.kind!=='sample'||!Number.isInteger(p.index)||p.index<1||p.index>points)return {error:L('请输入 1 至 32,768 的样本序号，或明确写出原始索引。','Use a sample number from 1 to 32,768 or specify a source ID.')};
 return {i:p.index-1}
}
function chooseProbe$1(i,api){
 z.depth=0;$('#agDepth').value='0';$('#agCutPct').textContent='0%';pick(i,api);
}

var aneug = /*#__PURE__*/Object.freeze({
  __proto__: null,
  action: action$4,
  agentReading: agentReading$4,
  bind: bind$3,
  camera: camera,
  caption: caption,
  chooseProbe: chooseProbe$1,
  draw: draw$3,
  frames: frames$2,
  leave: leave$3,
  resolveProbe: resolveProbe$1,
  setup: setup$4,
  shell: shell$4
});

const colors=()=>S.dark?{bg:'#142030',t:'#b9cae6',f:'#d4dde9',u:'#9ccaf8',hl:'#fc9ab8',wall:'#97b4d3',fill:'#273c53',grid:'#354861',border:'#63789a',dot:'#f5f8fd'}:{bg:'#f5f8fc',t:'#455a75',f:'#566882',u:'#1e67ae',hl:'#ac3257',wall:'#637e9f',fill:'#dce8f5',grid:'#d8e4ee',border:'#a5b9d1',dot:'#fff'};
const font=n=>'500 '+n+'px "Segoe UI","Microsoft YaHei",sans-serif';
const pigment=(m,q)=>m===q.u?colors().u:colors().f;
const path=(g,p,closed=true)=>{if(!p.length)return;g.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)g.lineTo(p[i][0],p[i][1]);if(closed)g.closePath();};
function pin(g,p){
 const c=colors();g.beginPath();g.arc(...p.slice(0,2),4.6,0,Math.PI*2);
 g.fillStyle=c.t;g.fill();g.strokeStyle=c.dot;g.lineWidth=2;g.stroke();
}
function label$1(g,w,h,msg){
 g.fillStyle=colors().t;g.textAlign='center';g.font=font(12);g.fillText(msg,w/2,h/2+4,w-18);
}
function meshRaw(raw){
 const x=parseArray(raw.x),f=parseArray(raw.f,Uint16Array);
 if(x.length!==raw.n*3||f.length!==raw.faces*3||!x.every(Number.isFinite)||!f.every(i=>i<raw.n))throw Error('CMHA · topology');
 return {x,f,sac:new Uint8Array(raw.n),tags:new Uint8Array(raw.faces).fill(4)}
}
function attachOrbit(el,draw){controls$1(el,'cmha',draw);}
const normal=a=>{let d=Math.hypot(...a)||1;return a.map(x=>x/d)};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function orient(item,mode){
 resetCam('cmha');
 const v=item?.views.source;
 if(!v||mode==='artery')return;
 const [a,b,n]=[0,1,2].map(j=>v.basis.map(p=>p[j]));
 let R=a,U=mode==='plane'?b:normal(n.map((x,i)=>x+.56*b[i]));
 let V=normal(cross(R,U));U=normal(cross(V,R));
 const focus=v.origin;
 S.cam.cmha={R,U,V,z:mode==='plane'?2.1:1.75,focus};
}
function artery(el,item,state,comparison){
 if(!el)return;
 if(!item){const p=canvas(el);if(p)label$1(p.g,p.w,p.h,L('正在读取表面…','Loading surface…'));return}
 renderScene(el,{raw:item.raw,obj:'cmha',mode:state.opaque?'shell':'section',annotate:(g,P,w,h)=>{
   g.save();g.lineJoin='round';
   for(let k of [comparison.v,comparison.u]){
     const view=item.views[k];if(!view)continue;
     const map=p=>P.p(...xyz(view,p)),col=pigment(k,comparison);
     const border=view.hull.map(map);
     g.beginPath();path(g,border);g.fillStyle=col+'2b';g.fill();
     g.lineWidth=4.5;g.strokeStyle=S.dark?'#142240ad':'#ffffffc2';g.stroke();
     g.lineWidth=2;g.strokeStyle=col;g.setLineDash(k===comparison.u?[]:[5,2.2]);g.stroke();g.setLineDash([]);
     if(k===state.which&&Number.isInteger(state.point))pin(g,map(view.points[state.point]));
   }
   g.restore();
 }});
}
function sharedRadius(a,b){
 let r=0;
 for(let v of [a,b])if(v)for(let p of v.hull)r=Math.max(r,Math.abs(p[0]),Math.abs(p[1]));
 return r*1.15||1
}
function bands(g,pts,s,limit){
 g.strokeStyle=colors().hl;g.lineWidth=4.6;g.lineJoin='round';g.lineCap='round';g.beginPath();
 const n=pts.length;
 for(let i=0;i<n;i++)if(s[i]>limit){
   const p=pts[i],x=pts[(i+n-1)%n],y=pts[(i+1)%n];
   g.moveTo((p[0]+x[0])*.5,(p[1]+x[1])*.5);g.lineTo(...p);g.lineTo((p[0]+y[0])*.5,(p[1]+y[1])*.5);
 }
 g.stroke();
}
function section(el,v,r,key,item,state,q,traces,raw){
 const ctx=canvas(el);if(!ctx)return;
 const {g,w,h}=ctx,c=colors();el._hit=null;
 const m=raw.variants[key],col=pigment(key,q);
 g.fillStyle=c.bg;g.fillRect(0,0,w,h);
 if(!v){label$1(g,w,h,item?why$1(m.status):'…');return}
 const scale=(Math.min(w,h)-20)/(2*r);
 if(scale<=0)return;
 const xy=([x,y])=>[w/2+x*scale,h/2-y*scale],map=v.points.map(xy),tag=traces.get(m.offset);
 el._hit=map;
 g.save();g.strokeStyle=c.grid;g.lineWidth=.75;g.beginPath();
 let spacing=scale;while(spacing<20)spacing*=2;
 for(let x=w/2%spacing;x<w;x+=spacing){g.moveTo(x,0);g.lineTo(x,h);}
 for(let y=h/2%spacing;y<h;y+=spacing){g.moveTo(0,y);g.lineTo(w,y);}g.stroke();
 g.lineJoin='round';
 for(let cells of v.regions){
   g.beginPath();for(let curve of cells)path(g,curve.map(xy));
   g.fillStyle=c.fill;g.fill('evenodd');g.lineWidth=1.35;g.strokeStyle=c.wall;g.stroke();
 }
 if(state.showSupport){
    g.fillStyle=c.t;g.globalAlpha=.59;
    for(let p of v.projected){g.beginPath();g.arc(...xy(p),1.2,0,Math.PI*2);g.fill();}g.globalAlpha=1;
 }
 g.beginPath();path(g,v.hull.map(xy));g.strokeStyle=col;g.fillStyle=col+'11';g.fill();g.lineWidth=1.9;g.stroke();
 bands(g,map,tag.raw,q.h);
 if(state.which===key&&Number.isInteger(state.point))pin(g,map[state.point]);
 let size=[.1,.2,.5,1,2,5,10].filter(v=>v*scale<=w*.22).at(-1)||.1;
 g.beginPath();const x=w-11,y=h-14;
 g.moveTo(x,y-3);g.lineTo(x,y);g.lineTo(x-size*scale,y);g.lineTo(x-size*scale,y-3);
 g.lineWidth=1.2;g.strokeStyle=c.t;g.stroke();g.font=font(10);g.textAlign='right';g.fillStyle=c.t;g.fillText(size+' mm',x,y-5);g.restore();
}
function panels(item,state,q,traces){
 const [a,b]=[q.u,q.v].map(m=>item?.views[m]),r=sharedRadius(a,b);
 for(let [slot,m] of [['A',q.u],['B',q.v]]){
   const el=$('#cmSlice'+slot);if(el)section(el,item?.views[m],r,m,item,state,q,traces,q.per[state.id].raw);
 }
}
function tracePlot(el,state,q,traces){
 const ctx=el&&canvas(el);if(!ctx)return;
 const {g,w,h}=ctx,c=colors(),row=q.per[state.id].raw;
 const all=[q.u,q.v].filter(m=>row.variants[m].status==='ok'),records=all.map(k=>traces.get(row.variants[k].offset).raw);
 el._pick=null;
 if(!records.length||w<150){label$1(g,w,h,why$1(q.per[state.id].status));return}
 const ymin=Math.min(-0.1,...records.map(d=>Math.min(...d))),ymax=Math.max(q.h+.03,...records.map(d=>Math.max(...d)));
 const l=48,t=16,r=w-17,b=h-25,p=b-t,lo=ymin-(ymax-ymin)*.05,hi=ymax+(ymax-ymin)*.1;
 const X=x=>l+x*(r-l),Y=y=>b-(y-lo)*p/(hi-lo);
 g.save();g.fillStyle=c.hl+'0c';g.fillRect(l,t,r-l,Y(q.h)-t);
 g.lineWidth=1;g.textAlign='center';g.font=font(11);g.fillStyle=c.t;
 for(let m of [0,.25,.5,.75,1]){
   g.beginPath();g.moveTo(X(m),t);g.lineTo(X(m),b);g.strokeStyle=c.grid;g.stroke();
   g.textAlign=m===1?'right':m===0?'left':'center';g.fillText(100*m+'%',X(m),h-6);
 }
 let last=-100;
 for(let v of [ymax,q.h,0,ymin]){
   let z=Y(v),isThreshold=v===q.h;
   g.beginPath();g.moveTo(l,z);g.lineTo(r,z);g.setLineDash(isThreshold?[4,3]:[]);
   g.strokeStyle=isThreshold?c.hl:v===0?c.wall:c.grid;g.lineWidth=isThreshold?1.7:1;g.stroke();
   if(Math.abs(z-last)>=14||isThreshold){g.textAlign='right';g.fillStyle=isThreshold?c.hl:c.t;g.fillText(F(v,2),l-7,z+4);last=z;}
 }
 g.setLineDash([]);
 for(let i=records.length-1;i>=0;i--){
   const row=records[i];g.strokeStyle=pigment(all[i],q);g.lineWidth=1.65;
   g.beginPath();for(let j=0;j<nseg;j++)g.lineTo(X((j+.5)/nseg),Y(row[j]));g.stroke();
 }
 el._pick=(x,y)=>{
   const j=num$2(Math.round((x-l)/(r-l)*nseg-.5),0,nseg-1);
   let m=all.map((k,i)=>[k,Math.abs(y-Y(records[i][j]))]).sort((a,b)=>a[1]-b[1])[0][0];return [m,j]
 };
 if(Number.isInteger(state.point)&&all.includes(state.which)){
   const x=X((state.point+.5)/nseg),y=Y(records[all.indexOf(state.which)][state.point]);
   g.beginPath();g.moveTo(x,t);g.lineTo(x,b);g.lineWidth=1;g.strokeStyle=c.wall;g.stroke();pin(g,[x,y]);
 }
 g.restore();
}
function distribution(el,q,state){
 const ctx=el&&canvas(el);if(!ctx)return;
 const {g,w,h}=ctx,c=colors(),a=q.patients.slice().sort((a,b)=>a.mid-b.mid||a.id.localeCompare(b.id));
 if(w<100||!a.length)return;
 const left=46,right=w-15,top=19,base=h-24;
 const bottom=Math.min(-4,...a.map(x=>x.low)),upper=Math.max(5,...a.map(x=>x.high));
 const range=upper-bottom,lo=bottom-range*.04,hi=upper+range*.05;
 const X=i=>left+(i+.5)*(right-left)/a.length,Y=v=>base-(v-lo)/(hi-lo)*(base-top);
 g.save();g.font=font(11);g.fillStyle=c.t;
 let old=-100;
 for(let v of [upper,0,bottom]){
   let y=Y(v);g.beginPath();g.moveTo(left,y);g.lineTo(right,y);g.lineWidth=1;g.strokeStyle=v===0?c.wall:c.grid;g.stroke();
   if(y-old>13){g.textAlign='right';g.fillText(F(v,0),left-8,y+3);old=y;}
 }
 g.strokeStyle=c.u;g.setLineDash([4,4]);g.beginPath();g.moveTo(left,Y(q.medians[1]));g.lineTo(right,Y(q.medians[1]));g.stroke();g.setLineDash([]);
 const k=a.findIndex(r=>r.cases.includes(state.id));
 for(let i=0;i<a.length;i++){
   const r=a[i],x=X(i),y=Y(r.mid);
   g.beginPath();g.moveTo(x,Y(r.low));g.lineTo(x,Y(r.high));g.lineWidth=1.3;g.strokeStyle=c.wall;g.stroke();
   g.beginPath();g.arc(x,y,i===k?5:Math.max(1.35,Math.min(3,(right-left)/a.length*.32)),0,Math.PI*2);
   g.fillStyle=i===k?c.hl:r.low>0?c.u:r.high<0?c.f:c.wall;g.fill();
   if(i===k){g.strokeStyle=c.dot;g.lineWidth=1.4;g.stroke();}
 }
 g.textAlign='left';g.fillText(L('差值最小','Smallest'),left,h-6);g.textAlign='right';g.fillText(L('最大','Largest'),right,h-6);
 g.restore();
 el._pick=x=>a[num$2(Math.floor((x-left)/(right-left)*a.length),0,a.length-1)];
}

const s={key:'primary',px:.5,id:null,point:null,which:'contacts',showSupport:true,opaque:false,look:'artery',filter:'all',query:''};
let ix,traces,item,q$1,pending=0,serial=0,worker,timer,error=false,CI=null,bootFailed=false;
const active=()=>S.page==='cmha'&&!!$('#cmStudy');
const row=()=>q$1.per[s.id];
const source=()=>row().raw;
const model=()=>[q$1.u,q$1.v];
const locked=p=>p.fixed?L('预设比较','Protocol setting'):L('探索性比较','Exploratory setting');
const interval=x=>x?F(x[0])+' – '+F(x[1]):'—';
const label=()=>L('离壁距离阈值','Clearance threshold');
const link$1=(text,url)=>`<a href="${url}" rel="noopener noreferrer" target="_blank">${text} ${I('arrow-up-right',13)}</a>`;
const tb=(head,body)=>`<div class="cx-table"><table><thead><tr>${head.map(x=>'<th>'+x+'</th>').join('')}</tr></thead><tbody>${body.join('')}</tbody></table></div>`;
const metric=(k,v,n='')=>`<div><dt>${k}</dt><dd>${v}</dd>${n?'<small>'+n+'</small>':''}</div>`;
const presetButtons=()=>group('cx-preset',[[0,L('全部','Any')],[.5,L('半像素','½ pixel')],[1,L('一像素','1 pixel')]],s.px,label(),'small');
const sel$1=(id,options,current,tip,cls='')=>`<select id="${id}" class="${cls}" aria-label="${tip}">${options.map(([k,v])=>`<option value="${ea(k)}" ${k===current?'selected':''}>${ea(v)}</option>`).join('')}</select>`;
const pieces=()=>sel$1('cmIDs',q$1.rows.map(c=>[c.id,c.id+(c.status==='ok'?'':' · '+L('排除','excluded'))]),s.id,L('病变编号','Lesion code'));
const keySelect=()=>sel$1('cmKey',Object.keys(comparisons).map(k=>[k,ls()[k]]),s.key,L('选择几何比较','Choose comparison'));
function keepURL(){
 if(!active())return;
 const dest=new URL(location.href);dest.hash=urlTag(s.id,s.key,s.px);
 if(dest.href!==location.href)history.replaceState(null,'',dest);
}
function params(){
 const tr=new URLSearchParams(location.hash.split('?')[1]||''),key=tr.get('method')||'primary',px=tr.get('px')??'0.5',id=tr.get('case')?.toUpperCase()||ix.example;
 const invalid=!Object.hasOwn(comparisons,key)||!/^(?:0(?:\.\d{1,2})?|1(?:\.\d{1,2})?|2(?:\.0{1,2})?)$/.test(px)||!ix.rows.some(r=>r.case===id);
 if(invalid)throw Error(L('病例或参数无效。请从队列页重新选择。','Unknown lesion or parameter. Choose a case in the cohort tab.'));
 if(s.id!==id||s.key!==key){item=null;s.point=null;s.look='artery';s.which=comparisons[key][0];}
 Object.assign(s,{id,key,px:Number(px)});
}
async function loadScene(){
 const stamp=++pending,chosen=s.id,block=ix.groups[source().group];
 if(item?.case===chosen)return;
 item=null;error=false;
 try{
   const bytes=await data('cx-'+block.file,block.file);
   if(stamp!==pending)return;
   const bytes0=await unpack$2(bytes,block),z=scene$2(JSON.parse(new TextDecoder().decode(bytes0)),chosen,ix);
   if(stamp!==pending||s.id!==chosen)return;
   item={case:chosen,raw:meshRaw(z.mesh),views:z.views,faces:z.mesh.faces,vertices:z.mesh.n};
   orient(item,s.look);
 }catch(e){
   if(stamp!==pending)return;
   error=true;delete D['cx-'+block.file];
 }finally{}
}
async function setup$3(){
 ix=await data('cmha');
 if(!validIndex(ix)){delete D.cmha;throw Error('CMHA · index')}
 params();
 if(!traces){
   try{traces=mapTraces(ix,await unpack$2(await data('cmTraces',ix.traces.file),ix.traces));}
   catch(e){delete D.cmTraces;throw e}
 }
 q$1=compare$2(ix,traces,s.key,s.px*pitch);
 await loadScene();
}
function dot(m){return `<i class="cx-mark ${m===q$1.u?'cx-teal':'cx-blue'}"></i>${method$2(m)}`}
function badges(){
 const x=row();
 return `<span class="cx-code">${x.id}</span><span class="cx-qc ${x.status==='ok'?'passed':''}">${why$1(x.status)}</span>`
}
function slices(){
 const x=row();
 return model().map((m,i)=>{
  const a=i?x.b:x.a,meta=x.raw.variants[m],k=i?'B':'A',range=q$1.h&&a?F(a.low,1)+'–'+F(a.high,1)+'%':a?mm$1(meta.free_mm):'';
  return `<div class="cx-slice"><div class="cx-name">${dot(m)}</div>
  <canvas tabindex="0" role="img" class="cx-cut" id="cmSlice${k}" aria-label="${method$2(m)+' · '+L('截面。方向键选点','Section. Arrow keys select a point')}"></canvas>
  <div class="cx-pvalue"><b>${pct$1(a?.mid)}</b><span>${range}</span></div>
  </div>`
 }).join('')
}
function summaryCard(){
 let r=row(),a=source();
 return `<div class="cx-contrast"><div><h3>${L('该病变的比例差','Lesion difference')}</h3><strong>${pp(r.mid)}</strong></div>
  <div><h3>${L('人工测量的周长','Manual circumference')}</h3><strong>${mm$1(a.manual)}</strong></div></div>
  <div class="cx-modes">${model().map(m=>`<span>${dot(m)} <b>${mm$1(a.variants[m].perimeter_mm)}</b></span>`).join('')}</div>
  <p class="cx-hint">${r.status==='ok'?(q$1.h?L('百分比下方为弧长离散界。玫红线标出离壁距离超过阈值的腔内边缘。','Ranges bound arc sampling error. Rose marks the inside edge beyond the threshold.'):L('按平面交线直接求长。玫红线以 2,048 个中点标出腔内边缘。','Direct planar length. Rose shows the 2,048-point approximation.')):L('此项不计入汇总。','Omitted from this comparison. ')+why$1(r.status)}${q$1.u==='smoothed'?' '+L('三维图始终显示原始壁面。','3D shows the original wall throughout.'):''}</p>`
}
function toolbar(){
 return `<div class="cx-tools">
 <div class="cx-field"><label for="cmKey">${L('比较方法','Comparison')}</label>${keySelect()}</div>
 <div class="cx-field cx-dial"><div><label for="cmRange">${label()}</label><output id="cmRead" for="cmRange"></output></div><input id="cmRange" type="range" min="0" max="2" step=".01" value="${s.px}"></div>
 <div class="cx-toggle" id="cmPresets">${presetButtons()}</div>${icons('cx-reset','rotate-ccw',L('恢复预设比较','Restore protocol setting'))}</div>`
}
function info(){
 const manual=ix.circumference,stats=manual.metrics;
 return `<div class="cx-meta">
 <section class="card cx-paper">${cardTitle('table',L('与人工周长的差距','Agreement with manual circumference'))}
 <p class="cx-note">${L('原论文用三维表面工具手工测量瘤颈周长。84 处病变一一对应，先在每位参与者内汇总。','The source team manually measured circumference on the 3D surface. All 84 matched lesions were averaged within participant first.')}</p>
 ${tb([L('周长来源','Perimeter'),L('偏差','Signed')+' (mm)',L('绝对差','Absolute')+' (mm)','ρ'],['rim','source','contacts'].map(m=>`<tr><td>${m==='rim'?L('空间边界','Spatial rim'):method$2(m)}</td><td>${signed$2(stats[m].signed_median_mm)}</td><td title="95% · ${interval(stats[m].absolute_interval)}">${F(stats[m].absolute_median_mm)}</td><td>${F(stats[m].rho,3)}</td></tr>`))}
 <p class="cx-hint">${L('表中差值为参与者中位数。ρ 为 Spearman 相关系数。周长接近不代表截面位置一致。','Differences are participant medians. ρ denotes Spearman correlation. Similar lengths do not establish spatial agreement.')}</p></section>
 <section class="card cx-paper">${cardTitle('database',L('数据与复核','Data and verification'))}
 <p class="cx-note">${L('前 3 位参与者只用于开发。其余 96 人共 102 处病变全部尝试。锁定几何计算后才读取人工周长。','The first three participants were reserved for development. We processed all 102 lesions in the other 96 participants and opened the manual values after locking the geometry.')}</p>
 <p class="cx-hint">${credit()} ${caution$1()}</p>
 <p class="cx-credits">${ix.credit}</p>
 <div class="cx-links">${link$1(L('数据论文','Article'),ix.article)}${link$1('Figshare v1',ix.dataset)}${link$1('CC BY 4.0',ix.license)}${btn('cx-protocol',L('方法与校验','Audit trail'),'check','tiny')}</div>
 </section></div>`
}
function shell$3(){
 return title('CMHA  /  MCA  ·  CTA',L('同一瘤颈，两种边界','Two ways to trace one neck'),
 L('保持血管表面不变，比较从三维边界和体素接触带拟合的截面。','Hold the artery fixed and compare planes fitted to the surface rim and to voxel contacts.'),
 `<a class="btn" href="#cohort">${I('arrow-left',16)} ${L('磁共振队列','MRA cohort')}</a>${btn('cx-export',L('导出分析','Export analysis'),'download','primary')}`)+
 `<div class="cx" id="cmStudy">
 <section class="card cx-stage">
 <div class="cx-bar"><div>${icons('cx-prev','chevron-left',L('上一例','Previous lesion'))}${pieces()}${icons('cx-next','chevron-right',L('下一例','Next lesion'))}<span id="cmBadges">${badges()}</span></div><div>${btn('cx-example',L('中位病例','Median example'),'crosshair','tiny')}${icons('cx-save','camera',L('保存病例图','Save case figure'))}</div></div>
 <div class="cx-layout">
 <div class="cx-volume"><div class="cx-vol-top"><span>${I('box',16)} ${L('原始血管表面','Source artery')}</span>
 <div>${icons('cx-shell','move-3d',L('显示或隐藏透明壁面','Toggle translucency'),'aria-pressed="'+s.opaque+'"')}${icons('cx-home','rotate-ccw',L('重置视角','Reset view'))}</div></div>
 <canvas id="cmVolume" tabindex="0" role="img" aria-label="${L('三维血管。拖动或用方向键旋转，滚轮缩放','3D artery. Drag or use arrow keys to rotate and scroll to zoom')}"></canvas>
 <div id="cmSurfaceStatus" class="cx-busy" hidden></div>
 <div class="cx-vol-actions" id="cmOrbit">${viewModes()}</div></div>
 <div class="cx-side"><div class="cx-pair-top"><h2>${L('边缘落在腔内的比例','Perimeter inside the lumen')}</h2>${icons('cx-points','circle-dot',L('显示或隐藏拟合点','Show or hide fit points'),'aria-pressed="'+s.showSupport+'"')}</div>
 <div class="cx-pair" id="cmCuts">${slices()}</div>
 <div id="cmLesion">${summaryCard()}</div></div>
 </div>${toolbar()}</section>
 <section class="card cx-paper cx-profile">
 <div class="cx-linetitle"><div><h2>${L('沿凸包边缘的离壁距离','Clearance along the perimeter')}</h2>
 <p class="cx-hint">${L('正值在管腔内，负值在外。各自从首个顶点起算，两条曲线不逐点配准。','Positive inside, negative outside. Each curve begins at its own first vertex. Points are not registered across curves.')}</p></div>
 <div id="cmPoint" aria-live="polite"></div></div>
 <canvas id="cmTrace" tabindex="0" role="img" aria-label="${L('距离曲线，单位毫米。点击或用方向键选点','Clearance in mm. Click or use arrow keys to select a point')}"></canvas>
 <div class="cx-profile-foot"><span id="cmTraceKey"></span>${btn('cx-worst',L('定位最深点','Find deepest point'),'crosshair','tiny')}${btn('cx-traces',L('导出逐点值','Trace CSV'),'file-spreadsheet','tiny')}</div>
 </section>
 <section class="card cx-paper cx-study"><div class="cx-linetitle"><div><div class="over">CMHA   /   96 ${L('位参与者','PARTICIPANTS')}</div><h2>${L('参与者之间的差异','Differences across participants')}</h2></div><span id="cmMode"></span></div>
 <dl class="cx-numbers" id="cmStats"></dl>
 <canvas id="cmDist" tabindex="0" role="img" aria-label="${L('按比例差排序的参与者。点击或方向键选择。','Participants ordered by difference. Click or use the arrow keys to select.')}"></canvas>
 <p class="cx-detail" id="cmActive" aria-live="polite"></p>
 <div class="cx-detail" id="cmDistHelp"></div></section>
 <section class="card cx-paper"><div class="cx-linetitle"><h2>${L('逐例质控','Lesion audit')}</h2>
 <div class="cx-filters">${sel$1('cmFilter',[['all',L('全部','All lesions')],['pass',L('已纳入','Eligible')],['fail',L('排除','Excluded')]],s.filter,L('筛选纳入状态','Filter by eligibility'))}
 <input id="cmFind" type="search" autocomplete="off" aria-label="${L('按编号搜索','Search by code')}" placeholder="${L('搜索编号','Find ID')}" value="${ea(s.query)}"></div></div>
 <div id="cmList"></div></section>${info()}</div>`
}
function viewModes(){return group('cx-look',[['artery',L('全貌','Artery')],['neck',L('瘤颈','Neck')],['plane',L('正视','En face')]],s.look,L('三维视角','Camera'),'small')}


function audit(){
 const list=q$1.rows.filter(r=>(s.filter==='all'||(r.status==='ok')===(s.filter==='pass'))&&r.id.toLowerCase().includes(s.query.trim().toLowerCase()));
 const head=[L('病变','Lesion'),L('质控','Eligibility'),method$2(q$1.u),method$2(q$1.v),L('差值','Difference')+' ('+unit$1()+')',L('弧长离散界','Arc bounds'),L('人工周长','Manual NC')];
 const p=$('#cmList'),y=p.querySelector('.cx-table')?.scrollTop||0;
 p.innerHTML=`<p class="cx-hint">${list.length} / 102 · ${L('点击编号查看对应血管与截面。后缀指同一人的不同病变。','Select an ID to view the artery. Suffixes identify lesions within one participant.')}</p>`+
 tb(head,list.map(r=>`<tr ${r.id===s.id?'aria-current="true"':''}><td><button type="button" data-act="cx-jump" data-v="${r.id}">${r.id}</button></td><td>${why$1(r.status)}</td><td>${pct$1(r.a?.mid)}</td><td>${pct$1(r.b?.mid)}</td><td>${r.mid==null?'—':signed$2(r.mid)}</td><td>${r.mid==null||!q$1.h?'—':F(r.low)+' – '+F(r.high)}</td><td>${mm$1(r.raw.manual)}</td></tr>`));
 p.querySelector('.cx-table').scrollTop=y;
}
function stats(){
 $('#cmMode').innerHTML=`<span class="cx-qc ${q$1.fixed?'passed':''}">${locked(q$1)}</span>`;
 $('#cmStats').innerHTML=metric(L('纳入人数','Participants'),q$1.patients.length+' / 96',q$1.valid+L(' 处病变',' lesions'))+
 metric(L('差值中位数','Median difference'),pp(q$1.medians[1]),method$2(q$1.u)+' − '+method$2(q$1.v))+
 metric(L('95% 自助法区间','95% bootstrap interval'),`<span id="cmCI">${CI?interval(CI):'…'}</span>`,L('按人重抽样 10,000 次','10,000 participant resamples'))+
 metric(L('正 / 负 / 待定','Positive / negative / unclear'),[q$1.positive,q$1.negative,q$1.unclear].join(' / '),q$1.h?L('考虑弧长离散界','With arc sampling bounds'):L('直接计算交线','Direct planar intersections'));
 $('#cmDistHelp').innerHTML=L('每个点代表一人，同一人的多处病变先取平均。横虚线为中位数。','Each dot is a participant. Multiple lesions are averaged within participant. The dashed line is the median. ')+(q$1.h?L('竖线给出弧长采样的上下界。','Vertical lines bound arc sampling. ')+L('中位数范围为 ','The bounded median spans ')+interval([q$1.medians[0],q$1.medians[2]])+' '+unit$1()+L('。','. '):'')+L('点击任一点选择对应病例。','Select a dot to inspect the corresponding case.');
 if(bootFailed)$('#cmCI').textContent=CI?interval(CI):L('复算失败','Replay failed');
}
function bootstrap$1(){
 clearTimeout(timer);const id=++serial;
 CI=q$1.fixed?.interval||null;bootFailed=false;stats();
 const complete=(values)=>{
    if(!active()||id!==serial)return;
    const ok=values?.length===2&&values.every((v,i)=>Number.isFinite(v)&&(!q$1.fixed||Math.abs(v-q$1.fixed.interval[i])<1e-8));
    bootFailed=!ok;
    if(ok)CI=values;else CI=null;
    $('#cmCI').textContent=ok?interval(values):L('复算失败','Replay failed');
    $('#cmCI').title=ok?L('浏览器复算通过','Recalculated in browser'):'';
 };
 timer=setTimeout(async()=>{
   const values=q$1.patients.map(r=>r.mid);
   const fallback=async()=>{
     if(id!==serial)return;
     try{const m=await Promise.resolve().then(function () { return cmha_boot; });complete(m.bootstrap(values));}catch{complete(null);}
   };
   try{
    if(!worker)worker=new Worker(new URL('./cmha_boot.js',import.meta.url),{type:'module'});
    worker.onmessage=e=>{if(e.data.id===id)complete(e.data.result);};
    worker.onerror=()=>{worker?.terminate();worker=null;fallback();};
    worker.postMessage({id,values});
   }catch{await fallback();}
 },120);
}
function activeLine(person){
 if(!person)person=q$1.patients.find(r=>r.cases.includes(s.id));
 $('#cmActive').textContent=person?person.cases.join(' · ')+'   '+pp(person.mid)+(q$1.h?'   ('+F(person.low)+' – '+F(person.high)+')':''):s.id+' · '+why$1(row().status);
}
function hoverRead(){
 const valid=model().includes(s.which)&&Number.isInteger(s.point)&&source().variants[s.which]?.status==='ok';
 const root=$('#cmPoint');
 if(!valid){root.textContent=L('点选曲线或任一截面边缘','Select either trace or a section edge');return}
 const d=traces.get(source().variants[s.which].offset).raw[s.point];
 root.innerHTML=`<b>${dot(s.which)} · ${F((s.point+.5)*100/nseg,2)}%</b> <strong>${signed$2(d,4)} mm</strong>`;
}
function updateSurface(){
 const status=$('#cmSurfaceStatus');
 if(!status)return;
 status.hidden=!!item;
 status.innerHTML=error?btn('cx-reload',L('重试三维加载','Reload 3D surface'),'rotate-ccw'):L('读取病例…','Loading case…');
 $('#cmOrbit').innerHTML=viewModes();
 for(let el of $$('#cmOrbit button'))el.disabled=el.dataset.v!=='artery'&&!item?.views.source;
 for(let id of ['cx-save','cx-traces','cx-worst']){const el=$('[data-act="'+id+'"]');if(el)el.disabled=!item||(id!=='cx-save'&&!model().some(m=>!!item.views[m]));}
}
function syncCase(){
 const x=$('#cmIDs');if(x)x.value=s.id;
 $('#cmBadges').innerHTML=badges();
 $('#cmLesion').innerHTML=summaryCard();
 $('#cmCuts').innerHTML=slices();
 $('#cmTraceKey').innerHTML=dot(q$1.u)+' '+dot(q$1.v)+' <i class="cx-mark cx-orange"></i>'+thresholdText(q$1.h);
 $('#cmKey').value=s.key;$('#cmRange').value=String(s.px);
 $('#cmRead').textContent=F(s.px,2)+' px · '+F(q$1.h,4)+' mm';
 $('#cmPresets').innerHTML=presetButtons();
 keepURL();updateSurface();hoverRead();activeLine();attachSlices();
}
function redrawCase(){
 if(!active())return;
 artery($('#cmVolume'),item,s,q$1);
 panels(item,s,q$1,traces);
 tracePlot($('#cmTrace'),s,q$1,traces);
 hoverRead();
}
function draw$2(){
 if(!active())return;redrawCase();distribution($('#cmDist'),q$1,s);
}
function updateResults(){
 q$1=compare$2(ix,traces,s.key,s.px*pitch);
 if(!model().includes(s.which)){s.point=null;s.which=q$1.u;}
 for(const o of $('#cmIDs').options)o.textContent=o.value+(q$1.per[o.value].status==='ok'?'':' · '+L('排除','excluded'));
 syncCase();bootstrap$1();audit();draw$2();
}
async function select(id,top=false){
 if(!q$1?.per[id])return;
 const changed=s.id!==id;
 if(changed){s.id=id;s.point=null;s.look='artery';s.which=q$1.u;}
 if(top)$('#cmStudy').scrollIntoView({block:'start',behavior:'instant'});
 const promise=loadScene();syncCase();audit();draw$2();
 await promise;
 if(!active()||id!==s.id)return;
 updateSurface();draw$2();
}
function pointer(m,i){
 if(!Number.isInteger(i)||!model().includes(m)||!item?.views[m])return;
 s.which=m;s.point=(i+nseg)%nseg;
 redrawCase();
}
function keypoint(e,m){
 if(!['Home','End','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
 e.preventDefault();const n=['ArrowLeft','ArrowDown'].includes(e.key)?-1:1;
 pointer(m,e.key==='End'?nseg-1:e.key==='Home'?0:s.point==null?0:s.point+n*(e.shiftKey?32:1));
}
function xy$1(el,e){const p=el.getBoundingClientRect();return [e.clientX-p.left,e.clientY-p.top]}
function attachSlices(){
 for(let k of ['A','B']){
    const el=$('#cmSlice'+k),m=k==='A'?q$1.u:q$1.v;
    el.onclick=e=>{
      if(!el._hit)return;
      const [x,y]=xy$1(el,e);let d=Infinity,j=-1;
      el._hit.forEach((v,i)=>{let t=(x-v[0])**2+(y-v[1])**2;if(t<d){j=i;d=t;}});
      if(j>=0)pointer(m,j);
    };
    el.onkeydown=e=>keypoint(e,m);
 }
}
function bind$2(api){
 attachOrbit($('#cmVolume'),()=>{if(active())artery($('#cmVolume'),item,s,q$1);});
 $('#cmIDs').onchange=e=>select(e.target.value);
 $('#cmKey').onchange=e=>{s.key=e.target.value;s.point=null;updateResults();};
 let frame=0;
 $('#cmRange').oninput=e=>{
    const value=+e.target.value;
    if(frame)cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>{frame=0;if(active()&&e.target.isConnected){s.px=value;updateResults();}});
 };
 $('#cmFilter').onchange=e=>{s.filter=e.target.value;audit();};
 $('#cmFind').oninput=e=>{s.query=e.target.value;audit();};
 let t=$('#cmTrace');t.onclick=e=>{const p=t._pick?.(...xy$1(t,e));if(p)pointer(...p);};
 t.onkeydown=e=>keypoint(e,s.which);
 const a=$('#cmDist');
 a.onpointermove=e=>activeLine(a._pick?.(xy$1(a,e)[0]));
 a.onpointerleave=()=>activeLine();
 a.onclick=e=>{const p=a._pick?.(xy$1(a,e)[0]);if(p)select(p.cases.includes(s.id)?p.cases[(p.cases.indexOf(s.id)+1)%p.cases.length]:p.cases[0]);};
 a.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight','Enter'].includes(e.key))return;
    e.preventDefault();
    if(e.key==='Enter'){select(s.id,true);return}
    const list=q$1.patients.slice().sort((a,b)=>a.mid-b.mid||a.id.localeCompare(b.id));
    const k=list.findIndex(p=>p.cases.includes(s.id)),dir=e.key==='ArrowLeft'?-1:1;
    select(list[k<0?0:(k+dir+list.length)%list.length].cases[0]);
 };
 syncCase();audit();bootstrap$1();
}
function leave$2(){
 ++pending;++serial;worker?.terminate();worker=null;clearTimeout(timer);item=null;
}


function protocol(){
 const text=L('实际三维边界拟合的平面与体素接触带拟合的平面分别求凸包。两者均在同一带瘤动脉上计算。平滑对照另用平滑后的壁面。网格由表面生成，并非从原始 CTA 重新分割。','We fit planes to the spatial rim and the voxel contact band and take convex hulls in each plane. Both are measured against the same artery, except for the separate smoothed-wall comparison. Grid labels come from surfaces. They are not new CTA segmentations.');
 const tol=L('每条边界等弧长分成 2,048 段，逐段判断中点是否在管腔内，并求至三角面的最短三维距离。弧长界考虑半段长度与 0.00001 mm 的计算余量。零阈值时直接按截面线求长。','For each of 2,048 equal arc intervals we locate the midpoint in the lumen section and compute its minimum 3D triangle distance. Bounds use half the interval plus 0.00001 mm. At zero clearance we measure the planar intersection directly.');
 const keys=Object.keys(ix.checks);
 modal(L('几何复核记录','Geometry audit'),`<div class="cx cx-audit"><p>${text}</p><p>${tol}</p>
 <p>${L('各网格下的物理阈值相同。预设半像素为 115/512 mm。部分对照的可用病例不同，不能直接将两个中位数相减。','The same physical threshold is used for every grid. Half a pixel is 115/512 mm. Samples differ by comparison. Subtracting two group medians does not give the paired effect.')}</p>
 ${tb([L('方案','Setting'),L('人 / 病变','People / lesions'),L('中位差','Median')+' ('+unit$1()+')','95%'],Object.entries(ix.comparisons).map(([k,v])=>`<tr><td>${ls()[k]}</td><td>${v.patients} / ${v.lesions}</td><td>${signed$2(v.median)}</td><td>${interval(v.interval)}</td></tr>`))}
 <h3>${L('可复核记录','Verification trail')}</h3><p>${L('本机时间与文件摘要仅记录处理顺序，未经第三方登记。','Local timestamps and digests document order. They are not an independent registration.')}</p>
 ${keys.map(k=>`<p><b>${k}</b> · ${ix.checks[k].utc}<br><code>${ix.checks[k].sha256}</code></p>`).join('')}
 <p>${L('第二套算法核对的距离数','Wall distances checked by a second algorithm')} · ${ix.distance.points.toLocaleString('en-US')} · max |Δ| ${ix.distance.max_abs_mm.toExponential(3)} mm</p>
 ${btn('cx-records',L('下载质控记录','Download audit'),'download','tiny')}</div>`,true);
}
function exportTrace(){
 const out=[[L('病变','Lesion'),L('方法','Method'),'n / 2048',L('弧长位置 (%)','Arc position (%)'),'x (mm)','y (mm)','z (mm)',L('带符号距离 (mm)','Signed clearance (mm)'),L('阈值 (mm)','Threshold (mm)'),L('中点超过阈值','Midpoint above threshold'),L('数据','Source')]];
 for(let m of model()){
   const z=item?.views[m];if(!z)continue;
   const d=traces.get(source().variants[m].offset).raw;
   for(let i=0;i<nseg;i++)out.push([s.id,m,i+1,100*(i+.5)/nseg,...xyz(z,z.points[i]),d[i],q$1.h,Number(d[i]>q$1.h),i===0?ix.credit+' · '+ix.dataset+' · '+credit():'']);
 }
 if(out.length>1)csv('CMHA-'+s.id+'-'+s.key+'-'+s.px+'px.csv',out);
}
function exportStudy(){
 const rows=[[L('病变','Lesion'),L('参与者','Participant'),L('纳入规则','Rule'),'A','B',L('阈值 (mm)','Threshold (mm)'),L('状态','Status'),'A (%)','B (%)',L('A − B (百分点)','A − B (pp)'),L('下界','Lower'),L('上界','Upper'),L('人工周长 (mm)','Manual NC (mm)'),L('参与者差值','Participant difference'),L('来源与改动','Credit and changes')]];
 for(let r of q$1.rows)rows.push([r.id,r.who,q$1.key,q$1.u,q$1.v,q$1.h,r.status,r.a?.mid,r.b?.mid,r.mid,r.low,r.high,r.raw.manual,q$1.patients.find(v=>v.cases.includes(r.id))?.mid,r===q$1.rows[0]?ix.credit+' · '+ix.dataset+' · '+credit():'']);
 csv('CMHA-'+s.key+'-'+s.px+'px-'+L('CN','EN')+'.csv',rows);
}
function exportRecord(){
 save('CMHA-'+s.id+'-audit.json',JSON.stringify({credit:ix.credit,changes:credit(),source:ix.dataset,article:ix.article,license:ix.license,checks:ix.checks,distance:ix.distance,offline:ix.replay,
   current:{case:s.id,protocol:q$1.preset||null,comparison:q$1.key,clearance_mm:q$1.h,patients:q$1.patients.length,lesions:q$1.valid,median_pp:q$1.medians[1],bounds_pp:q$1.h?[q$1.medians[0],q$1.medians[2]]:null,bootstrap_95_pp:CI,excluded:q$1.reasons,patient_effects:q$1.patients},preset_results:ix.comparisons,manual:ix.circumference},null,2));
}
function figure(){
 if(!item)return;
 const card=document.createElement('canvas');card.width=2000;card.height=1510;
 const g=card.getContext('2d'),c=S.dark?'#d9e5ff':'#1e3454';
 g.fillStyle=S.dark?'#142030':'#f5f8fc';g.fillRect(0,0,2000,1510);
 g.fillStyle=c;
 const words=(x,y,k,t,w=1860)=>{g.font=k+'px "Segoe UI", "Microsoft YaHei", sans-serif';g.fillText(t,x,y,w);};
 const insert=(el,x,y,w,h)=>{const f=Math.min(w/el.width,h/el.height);g.drawImage(el,x+(w-el.width*f)/2,y+(h-el.height*f)/2,el.width*f,el.height*f);};
 words(70,79,45,'PulseGuard    /    CMHA    ·    '+s.id+'    /    '+ls()[q$1.key]);
 words(70,137,30,locked(q$1)+'   ·   '+thresholdText(q$1.h)+'   ·   '+why$1(row().status));
 insert($('#cmVolume'),60,185,830,630);words(75,855,28,L('原始血管及截面投影','Sections on original artery'));
 for(let j=0;j<2;j++){
   let x=927+j*513,slot=j?'B':'A';insert($('#cmSlice'+slot),x,217,487,510);
   words(x+20,790,28,method$2(model()[j])+'   '+pct$1((j?row().b:row().a)?.mid),470);
   words(x+20,834,24,mm$1(source().variants[model()[j]].perimeter_mm),450);
 }
 words(70,925,30,L('沿各自边界的离壁距离 (mm)，玫红色为阈值','Clearance along each perimeter (mm), threshold in rose'));
 insert($('#cmTrace'),70,950,1850,312);
 words(70,1310,27,L('病变差值','Lesion difference')+'   '+pp(row().mid)+'     /     '+L('参与者中位差','Participant median')+'   '+pp(q$1.medians[1])+'    ·    n = '+q$1.patients.length);
 words(70,1370,23,ix.credit+'   ·   '+ix.dataset);
 words(70,1410,23,credit()+'   '+caution$1());
 words(70,1450,22,ix.license+'   ·   '+L('仅供研究','Research only'));
 card.toBlob(b=>b&&save('PulseGuard-CMHA-'+s.id+'-'+q$1.key+'-'+s.px+'px-'+L('CN','EN')+'.png',b));
}
async function action$3(k,v,el){
 if(!k.startsWith('cx-'))return;
 if(k==='cx-jump')return select(v,true);
 if(k==='cx-example'){s.key='primary';s.px=.5;updateResults();return select(ix.example)}
 if(k==='cx-protocol')return protocol();
 if(k==='cx-records')return exportRecord();
 if(k==='cx-reset'||k==='cx-preset'){
    if(k==='cx-reset'){s.px=.5;s.key='primary';}else s.px=Number(v);
    updateResults();return
 }
 if(k==='cx-next'||k==='cx-prev'){
    const i=q$1.rows.findIndex(r=>r.id===s.id);return select(q$1.rows[(i+(k==='cx-next'?1:-1)+q$1.rows.length)%q$1.rows.length].id)
 }
 if(k==='cx-reload')return select(s.id);
 if(k==='cx-points'||k==='cx-shell'){
   const option=k==='cx-shell'?'opaque':'showSupport';s[option]=!s[option];el.setAttribute('aria-pressed',String(s[option]));redrawCase();return
 }
 if(k==='cx-look'||k==='cx-home'){s.look=k==='cx-home'?'artery':v;orient(item,s.look);updateSurface();redrawCase();return}
 if(k==='cx-worst'){
    let p=-1,a=-Infinity,m='';
    for(let name of model())if(item?.views[name]){
       const d=traces.get(source().variants[name].offset).raw;
       d.forEach((x,i)=>{if(x>a){p=i;a=x;m=name;}});
    }
    if(p>=0)pointer(m,p);return
 }
 if(k==='cx-save')return figure();
 if(k==='cx-traces')return exportTrace();
 if(k==='cx-export')return exportStudy()
}
function agentReading$3(){
 const r=row();
 const metrics=[[thresholdText(q$1.h),locked(q$1)],[method$2(q$1.u),pct$1(r.a?.mid)],[method$2(q$1.v),pct$1(r.b?.mid)],[L('质控','Quality check'),why$1(r.status)],[L('该病变差值','Lesion contrast'),pp(r.mid)],[L('参与者中位差','Participant median'),pp(q$1.medians[1])]];
 if(CI)metrics.push([L('95% 参与者区间','Participant 95% interval'),interval(CI)+' '+unit$1()]);
 if(r.raw.manual)metrics.push([L('人工周长','Measured NC'),mm$1(r.raw.manual)]);
 if(item?.views[s.which]&&Number.isInteger(s.point)){
   const d=traces.get(r.raw.variants[s.which].offset).raw[s.point];
   metrics.push([method$2(s.which)+' · #'+(s.point+1),signed$2(d,4)+' mm']);
 }
 return {title:'CMHA · '+s.id+' · '+ls()[q$1.key],metrics,refs:['PG62','PG63'],prompt:L('CMHA 网格间距减半后怎样？','What changed at half grid spacing in CMHA?'),note:method$2(q$1.u)+' − '+method$2(q$1.v)+' · n = '+q$1.patients.length+' · '+caution$1()}
}

var cmha = /*#__PURE__*/Object.freeze({
  __proto__: null,
  action: action$3,
  agentReading: agentReading$3,
  bind: bind$2,
  draw: draw$2,
  leave: leave$2,
  setup: setup$3,
  shell: shell$3
});

const code$1=k=>({ptv:'PTV',mri:'MRI',generic:'G',scaled:'S',measured:'M'})[k];
const long=k=>k==='mri'?L('在体 MRI','In vivo MRI'):k==='ptv'?L('实体模型 PTV','Model PTV'):code$1(k)+' · '+label$6(k);
const paint=h=>h==='mri'?'var(--graphA)':'var(--graphB)';
const condition=k=>({strict:L('八角点均在界内','All 8 vertices inside'),boundary:L('边缘权重归一','Boundary reweighting'),nonzero:L('严格边界且全程非零','Strict, nonzero MRI')})[k];
function story(q){
 const d=q.result.mri.diff,e=q.result.ptv.diff,base=code$1(q.base);
 const dir=x=>x<0?L('降低','decreased'):x>0?L('升高','increased'):L('持平','was unchanged');
 const zh=(h,v)=>'以'+(h==='mri'?'在体 MRI':'实体模型 PTV')+' 为参照，误差'+dir(v)+' '+F(Math.abs(v),3)+' mm/s';
 const en=(h,v)=>'error '+dir(v)+' by '+F(Math.abs(v),3)+' mm/s against '+(h==='mri'?'in vivo MRI':'model PTV');
 return L('入口从 '+base+' 换成 M 后，'+zh('mri',d)+'。'+zh('ptv',e)+'。','Switching from '+base+' to M, '+en('mri',d)+' and '+en('ptv',e)+'.')
}
function contrasts(q,metric){
 const isV=metric==='diff',get=h=>q.result[h][metric],span=Math.max(...refs.map(h=>Math.abs(get(h)??0)),1.e-5);
 const unit=isV?' mm/s':'°';
 return `<div class="pt-delta"><div class="pt-axis"><span>← ${L('M 误差低','Lower with M')}</span><span>0</span><span>${L('M 误差高','Higher with M')} →</span></div>
 ${refs.map(h=>{
   const v=get(h),w=Math.abs(v||0)*43/span,x=v<0?50-w:50;
   return `<div class="pt-band" style="--pt-hue:${paint(h)}"><b>${code$1(h)}</b><span class="pt-track"><i style="width:${w}%;left:${x}%"><em style="${v<0?'left':'right'}:-4px"></em></i></span><output>${signed(v,isV?3:4)}<small>${unit}</small></output></div>`
 }).join('')}</div>`
}
const text$1=(x,y,t,pos='start',color='var(--soft)')=>`<text x="${x}" y="${y}" text-anchor="${pos}" fill="${color}">${ea(t)}</text>`;
const stroke=(d,c='var(--line)',w=1,extra='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${extra}/>`;
const attr=(W,H,msg)=>`<svg viewBox="0 0 ${W} ${H}" role="img" xmlns="http://www.w3.org/2000/svg" aria-label="${ea(msg)}" class="pt-svg">`;
const len=(a,k)=>Math.max(...a.map(r=>r[k]))-Math.min(...a.map(r=>r[k]));
const xy=(x,y)=>F(x,3)+' '+F(y,3);
const ring=(x,y,r,k,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${k}" ${extra}/>`;
const rgb=(u,v,w)=>'rgb('+[0,1,2].map(i=>Math.round(u[i]+(v[i]-u[i])*w)).join(',')+')';
function blue(speed){
 const p=Math.min(1,Math.max(0,speed/.40)),light=[225,237,251],mid=[85,152,212],deep=[15,52,106];
 return p<.45?rgb(light,mid,p/.45):rgb(mid,deep,(p-.45)/.55)
}
const vlabel=v=>v.map(x=>F(1000*x,2)).join(', ');
// Physical coordinate scales on the two axes are identical. The normal component enters color only.
function field(q,h,index,level,series=null,frame=0,hit=true){
 const {g,all}=q,{xyz,levels,ids,normal}=g,Z=normal.indexOf(1),Y=Z===1?2:1;
 const dots=all.filter(i=>levels[i]===level),plane=xyz.filter((_,i)=>levels[i]===level);
 const center=k=>Math.min(...plane.map(r=>r[k]))+len(plane,k)/2;
 const p=Math.sqrt(g.area),sf=Math.min(220/(len(plane,0)+1.7*p),180/(len(plane,Y)+1.7*p));
 const col=series??q.v[h],r=Math.min(17,sf*p*.455),arrow=r*1.50/.4,base=frame*g.n;
 const x0=center(0),y0=center(Y),get=i=>[128+(xyz[i][0]-x0)*sf,97-(xyz[i][Y]-y0)*sf];
 const key=long(h)+' · '+L('层 ','Layer ')+level+' · '+dots.length+L(' 个样本',' samples');
 let svg=attr(256,208,key);
 svg+=stroke('M16 190H37m-4 -3 4 3 -4 3M16 190V169m-3 4 3 -4 3 4','var(--soft)',1.1)+text$1(42,194,'X')+text$1(16,163,'XYZ'[Y],'middle');
 svg+=stroke('M'+xy(239-sf,191)+'h'+sf+'m0 -3v6m-'+sf+' -6v6','var(--soft)',1.3)+text$1(239,183,'1 mm','end');
 svg+=text$1(12,18,'n · +'+'XYZ'[Z]);
 for(let i=0;i<levels.length;i++){
  if(levels[i]!==level||dots.includes(i))continue;
  const [x,y]=get(i);svg+=ring(x,y,r*.88,'none','stroke="var(--muted)" stroke-dasharray="2 3" opacity=".5"');
 }
 for(const i of dots){
  const [x,y]=get(i),v=vec$2(col,base+i),u=Math.hypot(...v),colr=u>.177?'#fff':'#103960';
  const dx=arrow*v[0],dy=-arrow*v[Y],n=Math.hypot(dx,dy);
  const msg='#'+ids[i]+' · XYZ ('+vlabel(v)+') mm/s';
  svg+=`<g ${hit?'data-pt-dot="'+i+'"':''}><title>${msg}</title>`+ring(x,y,r,blue(u));
  if(Math.hypot(v[0],v[Y])>.001){
   const scale=1.34*r/n,lx=dx*scale/2,ly=dy*scale/2,H=Math.min(4.6,1.34*r*.36),theta=Math.atan2(dy,dx);
   const head=s=>xy(x+lx-H*Math.cos(theta+s*.54),y+ly-H*Math.sin(theta+s*.54));
   svg+=stroke('M'+xy(x-lx,y-ly)+'L'+xy(x+lx,y+ly)+'M'+head(1)+'L'+xy(x+lx,y+ly)+' '+head(-1),colr,1.55,'stroke-linecap="round" stroke-linejoin="round"');
  }else svg+=ring(x,y,1.15,colr);
  if(i===index)svg+=ring(x,y,r+1.6,'none','stroke="var(--warm)" stroke-width="2.6"');
  svg+='</g>';
 }
 return svg+'</svg>'
}
function lagPlot(q,x){
 const W=550,H=217,px=u=>66+464*u;
 const val=refs.map(h=>q.result[h]),limit=Math.max(1,...val.map(z=>Math.max(Math.abs(z.min),Math.abs(z.max))));
 const tick=Math.max(1,Math.ceil(limit/100)*100),py=v=>99-79*v/tick;
 let svg=attr(W,H,L('时间偏移下的均方误差差值','Mean square error difference by temporal shift'));
 for(const y of [-tick,-tick/2,0,tick/2,tick]){
  const v=py(y);svg+=stroke('M66 '+v+'H530',y?'var(--line)':'var(--muted)',y?1:1.25)+text$1(56,v+4,(y>0?'+':'')+y,'end');
 }
 for(const p of [0,.25,.5,.75,1]){
  const v=px(p);svg+=stroke('M'+v+' 20V178','var(--hair)',1)+text$1(v,201,100*p+'%','middle');
 }
 for(const h of refs){
  const {lag}=q.result[h],painted=paint(h),a=Array.from(lag,(y,j)=>xy(px(j/lag.length),py(y)));
  a.push(xy(px(1),py(lag[0])));
  svg+=stroke('M'+a.join('L'),painted,2.3,h==='mri'?'stroke-dasharray="6 4"':'');
 }
 svg+=stroke('M'+px(x)+' 17V180','var(--ink)',1.4);
 for(const h of refs)svg+=ring(px(x),py(lagValue(q.result[h].lag,x)),4.2,paint(h),'stroke="var(--card)" stroke-width="1.5"');
 return svg+'</svg>'
}
function history$1(q,series,index,frame,count,dt){
 const {g}=q,speeds=Array.from({length:count},(_,t)=>Math.hypot(...vec$2(series,g.n*t+index))*1e3);
 const scale=Math.max(50,Math.ceil(Math.max(...speeds)/50)*50);
 const W=342,H=158,x=t=>45+276*t/(count-1),y=u=>118-82*u/scale;
 let svg=attr(W,H,L('单点速率，原始时窗','Local speed over native frames'));
 for(const n of [0,scale/2,scale])svg+=stroke('M45 '+y(n)+'H321')+text$1(36,y(n)+4,n,'end');
 svg+=text$1(11,16,'mm/s')+text$1(45,141,'0')+text$1(321,141,F(1000*dt*(count-1),1)+' ms','end');
 svg+=stroke('M'+speeds.map((v,j)=>xy(x(j),y(v))).join('L'),'var(--graphA)',2.1);
 svg+=stroke('M'+x(frame)+' 22V118','var(--muted)',1.1)+ring(x(frame),y(speeds[frame]),4.4,'var(--warm)','stroke="var(--card)" stroke-width="2"');
 return svg+'</svg>'
}

const study=S.ptv??={id:'111',mask:'strict',job:'standard',base:'scaled',focus:-1,plane:1,display:'refs',metric:'diff',lag:0,native:'ptv'};
const opt=(q,k,d)=>q.includes(k)?k:d;
let g,q,framesBy=null,revision=0,plotStamp='';
const both=['measured','generic','scaled'],all=['mri','ptv',...both],sel=()=>study.display==='refs'?refs:['measured',study.base];
const caseUrl=(k,o=study)=>'#ptv?case='+k+'&trial='+o.job+'&mask='+o.mask+'&vs='+o.base;
const back=()=>`<a class="btn tiny" href="#paired?case=${g.id}&trial=${q.job}">${I('arrow-left',15)}${L('在体对照','In vivo')}</a>`;
const cterm=()=>code$1('measured')+' − '+code$1(q.base),cant=()=>L('两例均非大脑中动脉瘤。实体模型依据原扫描设定边界，不能代替同一患者的独立复测。','Neither case is an MCA aneurysm. Model boundaries were informed by the original scans. There was no independent patient rescan.');
const limits=()=>L('先在每个位置对所有帧的速度矢量取平均，再算瘤腔 RMSE。下方截面角度和正向流量均取自平均速度场。','All frames are averaged as vectors at each location before sac RMSE is calculated. The section angle and inward flow also use this mean field.');
const supportText=()=>({
 strict:L('PTV 插值单元的八个顶点都在掩膜内，保留零矢量。','Every vertex of the PTV interpolation cell is inside the mask. Zero vectors are retained.'),
 boundary:L('掩膜内顶点的权重之和须大于 0.5，再把这些权重归一化。','Retain cells with more than half the trilinear weight inside the mask and normalize the retained weights.'),
 nonzero:L('八个顶点均在掩膜内，且每相的 MRI 矢量均非零。','Every vertex lies inside the mask and every MRI frame has nonzero velocity at that location.')
})[q.mask];
const nativeInfo=()=>{
 const k=study.native,h=k==='ptv',m=k==='mri',r=g.row,t=h?r.frames:r.measured_frames;
 // Simulation frame indices use the MRI phase grid. Short-period runs have different physical times.
 return {k,t,isRef:h||m,dt:h?r.interval:m?r.measured_dt:r.interval_model[q.job],key:h||m?k:q.job+'_'+k}
};
const visible=()=>q.all.filter(i=>g.levels[i]===study.plane);
function reset(){
 const actual=visible(),planes=Array.from(new Set(q.all.map(i=>g.levels[i])));
 if(!actual.length)study.plane=planes.includes(1)?1:planes[0];
 const ids=visible();
 if(!ids.includes(study.focus))study.focus=ids[Math.floor(ids.length/2)];
}
async function setup$2(){
 const tag=++revision,params=new URLSearchParams(location.hash.split('?')[1]||'');
 const meta=D.ptv=await pinnedPTV('index.json',digest$2),id=opt(['111','007'],params.get('case'),'111');
 const config={job:opt(meta.jobs,params.get('trial'),'standard'),mask:opt(meta.supports,params.get('mask'),'strict'),base:opt(arms$2.slice(0,2),params.get('vs'),'scaled')};
 let obj=g?.id===id?g:expand(meta,await pinnedPTV(id+'.json',meta.cases[id].file));
 if(tag!==revision)return;
 if(g!==obj){framesBy=null;study.focus=-1;study.plane=1;study.lag=0;S.t=0;study.native='ptv';}
 else if(config.job!==study.job){S.t=0;study.lag=0;}
 Object.assign(study,{id,...config});g=obj;q=compare$3(g,study.mask,study.job,study.base);reset();plotStamp='';
 S.t=num$2(S.t,0,nativeInfo().t-1);
}
function leave$1(){revision++;framesBy=null;if(g)cache$3.delete(g.row.file_time);}
const picker=(k,t,opts,v,f)=>`<label class="pt-choose">${t}<select data-pt="${k}" aria-label="${ea(t)}">${opts.map(x=>`<option value="${x}" ${x===v?'selected':''}>${ea(f(x))}</option>`).join('')}</select></label>`;
const what=()=>name$1(g.id)+' · '+label$6(q.job)+' · '+condition(q.mask);
function head(){
 const switcher=group('pt-study',['111','007'].map(k=>[k,pairTitle(k)]),g.id,L('几何来源','Geometry'));
 return title('PURR 3872　/　'+L('探索性分析','Exploratory analysis'),L('同一几何，两种测速','Two measurements of the same geometry'),'',switcher+back())+
 `<div class="pt-lead">${I('info',17)}<p>${L('把相同的四周期 COMSOL 预测，分别与在体 MRI、实体模型粒子跟踪测速（PTV）作比较。','Compare fixed four-beat COMSOL predictions with in vivo MRI and particle tracking velocimetry (PTV) in the corresponding physical model.')} ${cant()}</p></div>
 <div class="pt-filters"><div class="row">${picker('job',L('求解','Solver'),g.meta.jobs,q.job,label$6)}${picker('mask',L('取样','Support'),g.meta.supports,q.mask,condition)}</div>
 <div class="row"><b>${L('比较','Contrast')}</b>${group('pt-base',[['scaled',L('M − S 等均值','M − S Matched mean')],['generic',L('M − G 通用','M − G Generic')]],q.base,L('基准波形','Baseline'))}</div></div>`
}
function table$1(headers,rows,cls=''){
 return `<div class="pt-scroll"><table class="pt-table ${cls}"><thead><tr>${headers.map(x=>'<th scope="col">'+x+'</th>').join('')}</tr></thead><tbody>${rows.map(row=>'<tr>'+row.map((x,i)=>i?'<td>'+x+'</td>':'<th scope="row">'+x+'</th>').join('')+'</tr>').join('')}</tbody></table></div>`
}
const diffLabel=k=>k==='diff'?L('速度 RMSE','Velocity RMSE'):L('射流角误差','Jet angle error');
function summary(){
 const reverse=(key)=>q.result.mri[key]*q.result.ptv[key]<0;
 const heading=reverse(study.metric)?L('更换参照，排序反转','The ranking reverses'):L('两种参照的排序一致','Both references agree on rank');
 const hint=study.metric==='diff'?story(q):L('角度只用共同截面像素，按正向法速加权。它与逐相夹角的平均值不同。','Use positive normal velocity to weight matched section pixels. This angle can differ from the average of frame angles.');
 const tags=group('pt-measure',['diff','change'].map(k=>[k,diffLabel(k)]),study.metric,L('终点','Endpoint'));
 const use=study.metric==='diff'?'rmse':'deg',unit=use==='rmse'?'mm/s':'°',two=['measured',q.base];
 return `<div class="pt-mhead"><strong>${name$1(g.id)}</strong>${tags}</div><h2 class="pt-finding">${heading}</h2>
 <p>${hint}</p><div class="pt-sub">${diffLabel(study.metric)} · ${cterm()} · ${unit}</div>
 ${contrasts(q,study.metric)}
 ${table$1([L('参照','Reference'),...two.map(k=>long(k))],refs.map(h=>[long(h),...two.map(k=>F(q.result[h].scores[k][use],use==='rmse'?3:4)+' '+unit)]))}
 <p class="pt-quiet">${limits()}</p>`
}
const legend=()=>`<div class="pt-key"><div>0<i></i>400 mm/s</div>${L('颜色表示三维速率，等长箭头表示平面方向，≤1 mm/s 用点表示。虚线圈为未纳入点。','Color gives 3D speed. Equal arrows show in-plane direction, dots ≤1 mm/s in-plane. Dashed rings are excluded.')}</div>`;
const position=()=>L('体素 ','Voxel ')+g.ids[study.focus]+'　·　XYZ　'+g.xyz[study.focus].map(v=>F(v,2)).join(' / ')+' mm';
function planeTools(){
 const planes=Array.from(new Set(q.all.map(i=>g.levels[i]))).sort((a,b)=>a-b);
 return `<div class="pt-mhead"><h2>${L('平均速度场','Mean velocity field')}</h2>
 ${group('pt-display',[['refs',L('两种测量','Measurements')],['models',L('两种入口','Predictions')]],study.display,L('场来源','Fields'))}</div>
 <div class="pt-mhead">${picker('plane',L('取样层','Layer'),planes,study.plane,i=>i===0?L('0 · 截面','0 · Section'):i+' · '+L('瘤腔','Sac'))}
 <span id="pt-point"></span></div><div id="pt-fields" class="pt-pair"></div>${legend()}<div id="pt-pick"></div>`
}
const readings=()=>table$1(['mm/s','X','Y','Z',L('速率','Speed')],sel().map(h=>{const v=vec$2(q.v[h],study.focus);return [code$1(h),...[...v,Math.hypot(...v)].map(x=>F(1e3*x,2))]}));
function sampleInfo(){
 return `<div class="pt-support"><div><strong>${q.sac.length}</strong>${L('瘤腔点','Sac locations')}</div><div><strong>${q.section.length}</strong>${L('截面点','Section locations')}</div>
 <p>${supportText()} ${L('变换显示层不会改变评分范围。','Layer selection only changes the map.')}</p></div>`
}
function referenceNote(){
 return L('两种实测平均场之间的距离为 '+F(q.discrepancy,2)+' mm/s，射流方向相差 '+F(q.difference,2)+'°。','The measured mean fields differ by '+F(q.discrepancy,2)+' mm/s in the sac and by '+F(q.difference,2)+'° in jet direction.')
}
function values(){
 
 return `<div class="pt-mhead"><h2>${L('比较三种入口','All three inflows')}</h2>${btn('pt-means',L('导出平均场','Mean fields'),'download','tiny')}</div>
 <p>${referenceNote()} ${L('M 使用该病例的上游波形，G 使用通用波形，S 将 G 调整到 M 的平均流量。','M uses measured upstream flow. G uses a generic waveform. S scales G to the mean of M.')}</p>
 ${table$1([L('来源','Source'),'MRI · mm/s','PTV · mm/s','MRI · °','PTV · °','Q+ · mL/s'],[...both,...refs].map(k=>[
  long(k),...['rmse','deg'].flatMap(f=>refs.map(h=>arms$2.includes(k)?F(q.result[h].scores[k][f],f==='rmse'?3:4):k===h?'—':F(f==='rmse'?q.discrepancy:q.difference,f==='rmse'?3:4))),F(q.jets[k].q,4)
 ]))}
 <p class="pt-quiet">${L('列依次为对两种参照的平均场 RMSE 和射流角误差。Q+ 仅为平均速度场在共同截面像素上的正向流量，不能表示完整截面的流入量。','Values give mean-field RMSE and jet angular error against each reference. Q+ is the inward flux of the mean field over shared pixels, only part of the section.')}</p>`
}
const percent=x=>F(100*x,2)+'%';
const windows=()=>{
 const r=g.row;
 return [['MRI',r.measured_frames,r.measured_dt],['PTV',r.frames,r.interval],['COMSOL',r.measured_frames,r.interval_model[q.job]]].map(([k,n,t])=>k+'　'+n+' × '+Number(F(1000*t,4))+' = '+F(1000*t*n,1)+' ms').join('　 /　 ')
};
const timingRule=()=>L('两种记录时长不同，首帧也未确认同步。把各自的记录窗归一到一个单位周期，每帧内保持速度不变。将参照场在 t + δ 处取值，两种入口使用相同的 δ。','Recording windows differ and shared start times are unconfirmed. Each window is stretched to a unit cycle with constant values within each frame. Both inflows use the same reference shift, sampled at t + δ.');
const lagNote=()=>L('该图比较逐时刻的均方误差，单位为 mm²/s²。低于零的区间占比不能当作统计概率。未选择最佳对齐。','The curves compare time-resolved mean square errors in mm²/s². The share below zero measures shift length. No alignment was optimized.');
function lagTable(){
 return table$1([L('参照','Reference'),L('转折点','Knots'),L('最小','Min'),L('最大','Max'),L('低于零','Below 0')],refs.map(h=>{
  const v=q.result[h];return [code$1(h),v.lag.length,signed(v.min,2),signed(v.max,2),percent(v.fraction)]
 }))
}
function pointerRow(){
 return refs.map(h=>`<span style="--pt-hue:${paint(h)}"><i></i>${code$1(h)} <b>${signed(lagValue(q.result[h].lag,study.lag),2)}</b></span>`).join('')
}
function lagControls(){
 return `<div class="pt-mhead"><h2>${L('时间错位会改变排序吗？','Does timing change the ranking?')}</h2>${btn('pt-lags',L('全部转折点','All knots'),'download','tiny')}</div>
 <p>${timingRule()}</p><div class="pt-time-head"><b>ΔMSE · ${cterm()} · mm²/s²</b><div class="pt-linekey" id="pt-legend"></div></div>
 <div id="pt-shift" title="${L('点击曲线区改变时间偏移','Click in the plot to change shift')}"></div>
 <label class="pt-range">δ <input id="pt-lag" type="range" min="0" max="10000" step="1" value="${Math.round(1e4*study.lag)}" aria-label="${L('偏移比例','Shift fraction')}"><output id="pt-pct"></output></label>
 ${lagTable()}<p class="pt-quiet">${lagNote()}</p><div id="pt-check"></div>`
}
const nativeDescription=()=>L('每个数据源使用自己的时间轴。时窗按帧数乘采样间隔计算，最后一个样本在时窗终点之前。','Inspect each series on its own time axis. Window length is frame count times sample interval. The last sample precedes the window endpoint.');
function localControl(){
 if(!framesBy)return `<div class="pt-request"><span>${I('activity',23)}</span><h3>${L('逐帧查看与积分复算','Frame inspection and direct integration')}</h3>
 <p>${L('加载全部 PTV 帧、在体 MRI 和 18 组计算场，核对时间平均值，再逐段积分复查所选偏移。','Load every PTV frame, in vivo MRI and 18 computed fields. Check the time averages, then integrate the selected shift directly.')}</p>
 ${btn('pt-time',L('载入原始时相','Load native frames')+' · '+(g.id==='111'?'2.8':'12.4')+' MB','download','primary')}<div id="pt-iostatus" role="status"></div></div>`;
 const {t,k}=nativeInfo();
 return `<div class="pt-mhead">${picker('native',L('来源','Series'),all,k,long)}${btn('pt-trace',L('导出单点','Point CSV'),'download','tiny')}</div>
 <div class="pt-mhead"><span id="pt-spot"></span><b id="pt-step"></b></div><div class="pt-nativeplane" id="pt-frame"></div>
 <div class="pt-timebar">${btn('play','',S.play?'pause':'play','tiny','id="pt-play" aria-label="'+L('播放或暂停','Play or pause')+'"')}<input type="range" aria-label="${L('帧','Frame')}" id="phase" min="0" max="${t-1}" step="1" value="${S.t}"><output id="pt-index"></output></div>
 <div id="pt-trace"></div><div id="pt-vector"></div>`
}
function nativeView(){
 return `<h2>${L('各自的记录时窗','Native time windows')}</h2><p>${nativeDescription()}</p>
 <div class="pt-times">${windows().split('　 /　 ').map(s=>'<span>'+s+'</span>').join('')}</div>
 <div id="pt-native">${localControl()}</div>`
}
const sources=()=>[link$4('https://doi.org/10.4231/FB9P-5991','PURR 3872 · CC0'),link$4('https://doi.org/10.4231/C6DE-N845','PURR 3310'),link$4('https://doi.org/10.1098/rsif.2019.0465','Brindise et al.'),link$4('https://doi.org/10.1098/rsif.2021.0751','Zhang et al.')].join(' ');
const identity=()=>`<div class="pt-eq">ΔMSE(P) − ΔMSE(I) = ${signed(q.result.ptv.c.mean_field_mse_difference-q.result.mri.c.mean_field_mse_difference,6)}<br>−2 mean[(M − B) · (P − I)] = ${signed(q.source,6)}</div>`;
function appendix(){
 return `<div class="pt-mhead"><h2>${L('来源与复核','Sources and verification')}</h2>${btn('pt-report',L('下载本次报告','Download report'),'file-text','tiny')}</div>
 <p>${L('已查看原在体对照后再设计本项分析。提取 PTV 速度之前锁定比较规则。仅复用原四周期预测，未根据粒子测速调整参数。','This analysis was designed after the original MRI contrasts were known. Comparison rules were locked before extracting PTV velocities. Only the fixed four-beat predictions were reused, without tuning to PTV.')}</p>
 <div class="pt-mhead"><div class="row">${sources()}</div><div class="row">${Object.keys(g.meta.tables).map(k=>`<a class="btn tiny" href="./data/ptv/${ea(k)}" download>${I('download',15)}${ea(k)}</a>`).join('')}</div></div>
 <details class="pt-details"><summary>${L('复核散列与误差恒等式','Digests and error identity')}</summary>
 <p>${L('B 为当前基准。P、I 分别为 PTV 和 MRI 平均场，以 mm/s 表示。下面两种计算结果的单位为 mm²/s²。','B is the selected baseline. P and I denote mean PTV and MRI fields in mm/s. Both calculations below are in mm²/s².')}</p>
 ${identity()}
 <p>${L('本次页面计算核对 '+q.checks+' 个数值，最大绝对差为 ','The page checked '+q.checks+' values. Maximum absolute difference was ')}${q.max.toExponential(2)}.</p>
 <dl>${[['PTV · SHA-256',g.meta.archive],['COMSOL · SHA-256',g.meta.predictions],['UTC',g.meta.utc],['Protocol · SHA-256',g.meta.design],['Outputs · SHA-256',g.meta.computed],['Fields · SHA-256',g.row.file],['Time · SHA-256',g.row.file_time]].map(([a,b])=>'<dt>'+a+'</dt><dd>'+b+'</dd>').join('')}</dl></details>`
}
function shell$2(){
 return `<div class="pt-page">${head()}<div class="pt-duo">
 <section class="card pad" id="pt-main">${summary()}</section><section class="card pad" id="pt-plane">${planeTools()}</section></div>${sampleInfo()}
 <section class="card pad">${values()}</section>
 <div class="pt-duo pt-clock"><section class="card pad">${lagControls()}</section><section class="card pad">${nativeView()}</section></div>
 <section class="card pad">${appendix()}</section></div>`
}
function drawPair(){
 const ids=visible(),c=study.focus,pc=$('[data-pt="point"]');
 if(!pc||Number(pc.dataset.layer)!==study.plane){
  $('#pt-point').innerHTML=picker('point',L('体素','Voxel'),ids,c,i=>g.ids[i]);
  $('[data-pt="point"]').dataset.layer=study.plane;
 }else pc.value=String(c);
 $('[data-pt=plane]').value=String(study.plane);
 $('#pt-fields').innerHTML=sel().map(h=>`<figure><figcaption>${long(h)}</figcaption>${field(q,h,c,study.plane)}</figure>`).join('');
 $('#pt-pick').innerHTML='<div class="pt-at">'+position()+'</div>'+readings();
}
function integration(){
 const delta=refs.map(h=>Math.abs(direct(q,framesBy,h,study.lag)-lagValue(q.result[h].lag,study.lag)));
 const high=Math.max(...delta);
 if(!Number.isFinite(high)||high>1.e-7)throw Error('PTV · lag');
 return L('已对两种参照逐段积分。所选 δ 下与曲线读数的最大偏差为 ','Direct integration against both references agrees with the displayed curves at the selected δ. Maximum difference ')+high.toExponential(2)+' mm²/s².'
}
function drawLag(){
 $('#pt-legend').innerHTML=pointerRow();
 $('#pt-shift').innerHTML=lagPlot(q,study.lag);
 $('#pt-pct').textContent=percent(study.lag);
 $('#pt-lag').value=String(Math.round(1e4*study.lag));
 $('#pt-check').textContent=framesBy?integration():'';
}
function drawFrame(){
 if(!framesBy||!$('#pt-frame'))return;
 const {t,k,dt,key}=nativeInfo(),f=framesBy[key],idx=study.focus;
 const u=vec$2(f,g.n*S.t+idx);
 $('#pt-frame').innerHTML=field(q,k,idx,study.plane,f,S.t);
 $('#pt-step').textContent=F(S.t*dt*1e3,2)+' ms';
 $('#pt-spot').textContent=L('体素 ','Voxel ')+g.ids[idx];
 $('#pt-index').textContent=(S.t+1)+' / '+t;
 $('#phase').value=String(S.t);
 $('#pt-play').innerHTML=I(S.play?'pause':'play',16);
 $('#pt-trace').innerHTML=history$1(q,f,idx,S.t,t,dt);
 $('#pt-vector').innerHTML=table$1(['mm/s','X','Y','Z',L('速率','Speed')],[[code$1(k),...[...u,Math.hypot(...u)].map(v=>F(1000*v,2))]]);
}
function draw$1(){
 if(!q||!$('#pt-fields'))return;
 const key=[g.id,q.job,q.mask,q.base,study.focus,study.display,study.plane,S.en].join('/');
 if(key!==plotStamp){drawPair();plotStamp=key;}
 if(!$('#pt-shift svg'))drawLag();
 drawFrame();
}
function fieldClick(e){
 const el=e.target.closest('[data-pt-dot]');if(!el)return;
 const i=Number(el.dataset.ptDot);if(!visible().includes(i))return;
 study.focus=i;draw$1();
}
function shift(v){study.lag=Math.round(num$2(v,0,1)*10000)/10000;drawLag();}
function choose(key,val,api){
 if(key==='native'){
  if(!all.includes(val))return;
  api.stop();study.native=val;S.t=0;
  $('#pt-native').innerHTML=localControl();drawFrame();return
 }
 if(key==='plane'||key==='point'){
  api.stop();
  if(key==='plane'){if(!q.all.some(i=>g.levels[i]===+val))return;study.plane=+val;reset();}
  else {if(!visible().includes(+val))return;study.focus=+val;}
  draw$1();return
 }
 if(!({job:g.meta.jobs,mask:g.meta.supports,base:arms$2.slice(0,2)})[key]?.includes(val))return;
 api.stop();const url=caseUrl(g.id,{...study,[key]:val});
 history.replaceState(null,'',url);
 rec('ptv',{id:g.id,[key]:val});return api.render()
}
function bind$1(api){
 const box=$('.pt-page');
 box.onchange=e=>{const k=e.target.dataset.pt;if(k)choose(k,e.target.value,api);};
 box.addEventListener('click',fieldClick);
 $('#pt-lag').oninput=e=>shift(+e.target.value/1e4);
 const pos=(e,w)=>{const b=e.currentTarget.getBoundingClientRect();return ((e.clientX-b.left)/b.width)*w};
 $('#pt-shift').onclick=e=>shift((pos(e,550)-66)/464);
 $('#pt-native').addEventListener('click',e=>{
  const el=e.target.closest('#pt-trace svg');if(!el)return;
  const b=el.getBoundingClientRect();api.stop();api.setPhase(Math.round(num$2(((e.clientX-b.left)/b.width*342-45)/276,0,1)*(nativeInfo().t-1)));
 });
}
const frames$1=()=>framesBy?nativeInfo().t:1;
async function action$2(k,v,el,api){
 if(k==='pt-study'&&['111','007'].includes(v)){if(v!==g.id)location.hash=caseUrl(v);return}
 if(k==='pt-base')return choose('base',v,api);
 if(k==='pt-display'&&['refs','models'].includes(v)){
  study.display=v;$$('[data-act=pt-display]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.v===v));draw$1();return
 }
 if(k==='pt-measure'&&['diff','change'].includes(v)){
  study.metric=v;$('#pt-main').innerHTML=summary();$('[data-act=pt-measure][data-v="'+v+'"]')?.focus({preventScroll:true});return
 }
 if(k==='pt-time'){
  const t=revision,cur=g;
  el.disabled=true;$('#pt-iostatus').textContent=L('正在校验记录与时间平均值…','Verifying data and time averages…');
  try{
   const raw=await pinnedPTV(cur.id+'_time.json',cur.row.file_time);
   if(revision!==t||S.page!=='ptv')return;
   framesBy=timeSeries(cur,raw);S.t=0;cache$3.delete(cur.row.file_time);
   $('#pt-native').innerHTML=localControl();drawFrame();drawLag();
   $('#pt-play').focus({preventScroll:true});
  }catch(e){if(t===revision){el.disabled=false;$('#pt-iostatus').textContent=L('读取失败，可重试。','Could not load. Retry.');error$2(e);}}
  return
 }
 const prefix='PulseGuard-'+[g.id,q.job,q.mask,'M-'+code$1(q.base)].join('-');
 if(k==='pt-means')return csv(prefix+'-fields.csv',meanCSV());
 if(k==='pt-lags')return csv(prefix+'-shifts.csv',lagCSV());
 if(k==='pt-trace'&&framesBy)return csv(prefix+'-voxel-'+g.ids[study.focus]+'-'+study.native+'.csv',traceCSV());
 if(k==='pt-report')return save(prefix+'-'+L('CN','EN')+'.html',createReport(),'text/html;charset=utf-8')
}
function meanCSV(){
 const a=all.flatMap(h=>['x','y','z'].map(c=>h+'_'+c+'_m_s'));
 return [['case','trial','support','voxel','level','x_mm','y_mm','z_mm','coverage',...a],...q.all.map(i=>[g.id,q.job,q.mask,g.ids[i],g.levels[i],...g.xyz[i],g.coverage[i],...all.flatMap(h=>vec$2(q.v[h],i))])]
}
function lagCSV(){
 return [['case','trial','support','baseline','reference','k','n','shift','mse_diff_mm2_s2'],...refs.flatMap(h=>{
  const y=q.result[h].lag;return Array.from(y,(v,i)=>[g.id,q.job,q.mask,q.base,h,i,y.length,i/y.length,v])
 })]
}
function traceCSV(){
 const {t,key,dt}=nativeInfo(),i=study.focus;
 return [['case','trial','support','voxel','series','frame_zero_based','time_s','vx_m_s','vy_m_s','vz_m_s','speed_m_s'],...Array.from({length:t},(_,j)=>{
  const v=vec$2(framesBy[key],g.n*j+i);return [g.id,q.job,q.mask,g.ids[i],key,j,j*dt,...v,Math.hypot(...v)]
 })]
}
const brief=()=>[
 [L('瘤腔 / 截面','Sac / section'),q.sac.length+' / '+q.section.length],
 ...refs.flatMap(h=>[[code$1(h)+' · ΔRMSE',signed(q.result[h].diff,3)+' mm/s'],[code$1(h)+L(' · Δ角度',' · Δangle'),signed(q.result[h].change,4)+'°']]),
 [L('两测量场之差','Reference gap'),F(q.discrepancy,2)+' mm/s'],
 [L('时间偏移','Shift'),percent(study.lag)],
 ...refs.map(h=>[code$1(h)+' · ΔMSE (δ)',signed(lagValue(q.result[h].lag,study.lag),3)+' mm²/s²'])
];
function agentReading$2(){
 const i=study.focus,metrics=[...brief(),[L('体素号','Voxel'),g.ids[i]],[L('取样层','Layer'),study.plane],[L('该点 MRI 与 PTV 之差','Local MRI vs PTV'),F(distance(q.v.mri,q.v.ptv,i),3)+' mm/s']];
 let note=L('选点误差指两种实测平均矢量的距离。','Point error is the distance between the two measured mean vectors. ')+cant();
 if(framesBy){
  const {key,k,dt}=nativeInfo(),v=vec$2(framesBy[key],g.n*S.t+i);
  metrics.push([long(k),S.t+1+' / '+frames$1()],[L('时间','Time'),F(1e3*S.t*dt,2)+' ms'],[L('单帧速率','Frame speed'),F(1e3*Math.hypot(...v),3)+' mm/s']);
 }else note=L('要切换原始帧，请先载入原始时相。','Load native frames before moving through time. ')+note;
 return {title:pairTitle(g.id)+' · '+what()+' · '+cterm(),metrics,note,selectable:true,ready:true,refs:['PG68','PG69','PG43'],phase:framesBy?S.t:0,frames:framesBy?frames$1():0,prompt:L('PTV 能算独立临床复测吗？','Is PTV an independent patient rescan?')}
}
function resolveProbe(p){
 if(p.kind==='worst'){
  const i=q.sac.reduce((x,y)=>distance(q.v.mri,q.v.ptv,x)>=distance(q.v.mri,q.v.ptv,y)?x:y);
  return {i}
 }
 const i=q.all.find(j=>String(g.ids[j])===String(p.index));
 return i===undefined?{error:L('请使用本取样范围内的原始体素编号。','Use a voxel ID inside this support.')}:{i}
}
function chooseProbe(i,api){
 if(!q.all.includes(i))return;api.stop();study.focus=i;study.plane=g.levels[i];draw$1();
}
function createReport(){
 const clean=s=>s.replace(/<button\b[^>]*>.*?<\/button>/gs,'').replace(/<div class="row"><a class="btn tiny" href="\.\/data\/ptv\/.*?<\/div>/gs,'').replace('<details class="pt-details">','<details class="pt-details" open>');
 const head=L('在体 MRI 和实体模型粒子测速','In vivo MRI and model particle velocimetry');
 const current=framesBy?`<h3>${long(study.native)} · ${L('单点速率','Point speed')} · ${S.t+1} / ${frames$1()}</h3>
 <div class="pt-mini">${history$1(q,framesBy[nativeInfo().key],study.focus,S.t,frames$1(),nativeInfo().dt)}</div><p>${integration()}</p>`:'';
 return `<!doctype html><html lang="${L('zh-Hans','en')}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PulseGuard · ${head}</title>
 <style>
 :root{--graphA:#185baf;--graphB:#9a486a;--warm:#98415d;--brand:#144f99;--muted:#657994;--soft:#485873;--line:#dfe5ef;--hair:#e9edf4;--card:#fff;--ink:#142338}
 *{box-sizing:border-box}body{font:15px/1.65 "Segoe UI","Microsoft YaHei",sans-serif;max-width:900px;color:var(--ink);margin:42px auto;padding:0 5%}header{border-bottom:2px solid var(--brand)}h1{font-size:1.8rem;line-height:1.2}h2{padding-top:1em;font-size:1.23rem}b,a{color:var(--brand)}a{margin-right:16px}svg{display:block;font-size:12px;max-width:100%;width:100%}a svg{display:none}
 table{width:100%;border-collapse:collapse;text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}td,th{padding:6px 10px;border-bottom:1px solid var(--line)}tr th:first-child{text-align:left}thead{background:#edf3fb}.pt-scroll{overflow:auto}.grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}figure{margin:0;background:#f5f9fe;padding:6px}figcaption{text-align:center}.pt-mini{max-width:420px}.pt-linekey span{margin-right:22px;color:var(--pt-hue)}.pt-linekey b{color:inherit}dd{font:12px monospace;overflow-wrap:anywhere}details{margin-top:1.5em}.pt-eq{font:14px/1.8 monospace}.pt-key{font-size:13px}.pt-key i{display:inline-block;width:100px;height:9px;background:linear-gradient(90deg,#e1edfb,#5598d4,#0f346a);margin:0 7px}
 @media print{body{padding:0;margin:0;font-size:10pt}.pt-scroll{overflow:visible}td,th{padding:4px}section,table,.grid,.lag{break-inside:avoid}h2,h3{break-after:avoid}svg{max-height:70mm}*{print-color-adjust:exact}}
 </style><body><header><b>${masthead}　/　${L('探索性分析 · 仅供研究','Exploratory analysis · Research only')}</b><h1>${head}</h1><p>${pairTitle(g.id)} · ${what()} · ${cterm()}</p></header>
 <p>${story(q)} ${limits()} ${cant()}</p><p>${supportText()}</p>${table$1([L('指标','Measure'),cterm()],brief())}
 <section>${clean(values())}</section>
 <h2>${L('实测平均速度场','Measured mean fields')} · ${L('层 ','Layer ')}${study.plane}</h2>
 <div class="grid">${refs.map(k=>`<figure><figcaption>${long(k)}</figcaption>${field(q,k,study.focus,study.plane,null,0,false)}</figure>`).join('')}</div>${legend()}
 <p>${position()}</p>${table$1(['mm/s','X','Y','Z',L('速率','Speed')],all.map(k=>{const v=vec$2(q.v[k],study.focus);return [code$1(k),...[...v,Math.hypot(...v)].map(x=>F(1e3*x,3))]}))}
 <div class="lag"><h2>${L('时间偏移试验','Timing stress test')}</h2><p>${windows()}</p><p>${timingRule()}</p><div class="pt-linekey">δ = ${percent(study.lag)}　${pointerRow()}</div>${lagPlot(q,study.lag)}${lagTable()}<p>${lagNote()}</p></div>${current}
 ${clean(appendix())}</body></html>`
}

var ptv = /*#__PURE__*/Object.freeze({
  __proto__: null,
  action: action$2,
  agentReading: agentReading$2,
  bind: bind$1,
  chooseProbe: chooseProbe,
  createReport: createReport,
  draw: draw$1,
  frames: frames$1,
  lagCSV: lagCSV,
  leave: leave$1,
  meanCSV: meanCSV,
  resolveProbe: resolveProbe,
  setup: setup$2,
  shell: shell$2,
  traceCSV: traceCSV
});

const code='p2_dt',cam='mcaTour';
const table=()=>D[code],angles=()=>table().angles.distance;
let arm=1,ref,offline$2=false;
const frames=()=>angles().length;
const origin='https://xueliu0418.github.io/pulseguard/';
const here=()=>L('zh','en');
const link=(tag,label,main=false)=>`<a class="${main?'btn primary':'gtool'}" href="${offline$2?origin+'?lang='+here():''}#${ea(tag)}" ${offline$2?'target="_blank" rel="noopener noreferrer"':''}>${label}${I('arrow-up-right',15)}</a>`;
const local=(target,title)=>offline$2?`<a class="gfile" href="${ea(target.replace('~',L('CN','EN')))}">${I('file-text',15)}${title}</a>`:'';
const sign=(n,d)=>n>0?'+'+F(n,d):F(n,d).replace('-','−');
async function setup$1(){
 const p=await Promise.all([pinnedPTV('index.json',digest$2).catch(()=>null),data('paired').catch(()=>null),data(code),data('mca'),...cases$1.map(k=>data(code+'_'+k))]);
 ref=p[0];
 if(!S.cam[cam]){resetCam('mcaTour');S.t=maxi(angles());}
 if(!Number.isInteger(S.t)||S.t>=frames()||S.t<0)S.t=maxi(angles());
}
function launch(){
 return 'flow?compare=023&frame='+(S.t+1)
}
function cover(still){
 const k=maxi(angles());
 return `<section class="gcover">
 <div class="gintro">
 <div class="gover">${L('研究导览','STUDY WALKTHROUGH')}　/　MCA · 4D FLOW MRI</div>
 <h1>${L('测到入口血流，<br>就能算准瘤内射流吗？','Can MRI inflow improve aneurysm jet predictions?')}</h1>
 <p>${L('先在同一条大脑中动脉上更换入口波形，再用另两例在体测量和实体模型检查预测误差。','Change the inflow in one middle cerebral artery model. Then check prediction errors in two other anatomies using in vivo measurements and physical replicas.')}</p>
 <div class="row">${link(launch(),L('并排查看两组流场','Compare both fields'),true)}${link('results',L('研究结果','Findings'))}</div>
 </div>
 <div class="gdisplay">
 <div class="gcontrols"><b>SUB-023</b>${still?'':group('tourarm',[[0,L('通用','Generic')],[1,L('外部 MRI','Donor MRI')]],arm,L('入口','Inflow'),'small')+icons('tourhome','rotate-ccw',L('恢复视角','Reset view'))}</div>
 ${still?still:`<canvas id="gscene" tabindex="0" aria-label="${L('三维流场，拖动旋转或用方向键操作','3D flow field. Drag to rotate or use the arrow keys.')}"></canvas>`}
 <div class="glegend"><span>0</span><i style="background:${gradient}"></i><span>1.2 m/s</span></div>
 <div class="gscrub"><span id="gtime">${F(100*S.t/frames(),0)}%</span>
 ${still?'':`<input type="range" min="1" max="${frames()}" value="${S.t+1}" id="gphase" aria-label="${L('时相','Phase')}">`}
 <span>${L('射流夹角','Jet difference')}　<b id="gangle">${F(angles()[S.t],2)}°</b></span></div>
 </div></section>
 <div class="gcaption">${L('开发例','Development example')}　/　${L('贴壁截面，两个入口的最大方向差为 ','At the wall-attached section the largest difference between inflows was ')}<b>${F(angles()[k],2)}°</b>${L('，出现在周期的 ',' at ')}${F(100*k/frames(),0)}%${L('。入口来自另一位志愿者，这一角度描述敏感性，无法判定哪一组更准确。',' of the cycle. The MRI waveform comes from another volunteer. The angle measures sensitivity and cannot establish accuracy.')}</div>`
}
function change(id){
 const s=D.paired?.cases?.[id]?.experiments?.standard?.scores?.center;
 if(!s)return null;
 const {generic:g,measured:m}=s.models;
 return {speed:m.rmse_mm_s-g.rmse_mm_s,angle:m.mean_angle_deg-g.mean_angle_deg,phases:s.n_frames,sac:s.n_sac}
}
function effects(){
 const p=change('111'),q=change('007');
 if(!p||!q)return `<p>${L('在体对照记录暂未加载。','In vivo records unavailable.')}</p>`;
 return `<div class="geffects"><div><strong>${L('部位','Site')}</strong><span>Δ RMSE</span><span>${L('Δ 角误差','Δ angle error')}</span></div>
 ${[[p,L('基底动脉尖','Basilar tip')],[q,L('颈内动脉','Internal carotid')]].map(([v,n])=>`<div><strong>${n}</strong><span>${sign(v.speed,3)} mm/s</span><span>${sign(v.angle,3)}°</span></div>`).join('')}</div>
 <p class="fine">${L('四周期基准解，共同体素中心。差值为实测入口减通用入口，负值表示误差较小。','Standard four-beat solutions at shared voxel centers. Measured minus generic inflow. Negative values indicate smaller errors.')}</p>`
}
function swap(){
 const rows=ref?.cases?.['111']?.contrasts?.filter(t=>t.job==='standard'&&t.support==='strict'&&t.baseline==='scaled');
 if(!rows||rows.length!==2)return L('请在粒子测速工具中读取严格取样的对照结果。','Open particle tracking to inspect the strict-support results.');
 const get=k=>sign(rows.find(r=>r.reference===k).rmse_difference_mm_s,3);
 return L('基底动脉尖的基准解采用严格取样。比较时间平均速度场，实测入口减等均值入口的 RMSE 差，在 MRI 下为 ','For the basilar-tip standard solution on strict support, compare time-averaged fields. The change in RMSE from matched mean to measured inflow was ')+get('mri')+L(' mm/s，在粒子测速下为 ',' mm/s with MRI and ')+get('ptv')+L(' mm/s。两个参照的排序相反。',' mm/s with particle tracking. The ranking reverses.')
}
function steps(){
 const html=[
  [L('先看瘤颈画在哪里','Locate the neck'),L('在三个正交视图比较原始灰度和标签。检查瘤囊是否连通，复核瘤颈与分支的关系，再决定是否需要修改掩膜和重新构网。','Compare intensities and labels in three views. Check sac connectivity and the neck relative to nearby branches before editing the mask or remeshing.'),
   [link('image',L('三视图标注','Review slices')),link('mesh',L('构网与求解','Mesh and solve')),link('cmha',L('外部几何队列','External anatomy'))],
   [local('Anatomy/SUB-023_Neck_~.html',L('瘤颈复核单','Neck QC')),local('Anatomy/SUB-023_Sac_~.html',L('瘤囊复核单','Sac QC'))]],
  [L('从 MRI 截面积分流量','Integrate a flow MRI section'),L('检查测量区、法向、背景校正和相邻截面。在入口模板中观察等均值处理改变了哪条曲线，比较时保留各实验的周期。','Check the ROI, normal, background correction and neighboring planes. In the inflow library, identify which curve was rescaled to match the mean. Keep each experiment’s cardiac period.'),
   [link('image?mri',L('截面测流','Flow MRI')),link('rules?view=inlets',L('九条入口波形','Nine inflows')),link('config',L('提取记录参数','Extract parameters'))],
   [local('Flow_MRI/sub-01_~.html',L('供者 01','Donor 01')),local('Flow_MRI/sub-02_~.html',L('供者 02','Donor 02')),local('Knowledge/Inlet_Samples.csv',L('入口数据','Waveforms'))]],
  [L('比较点云预测与有限元结果','Compare predictions with simulation'),L('用同一网格比较通用入口与外部 MRI 入口。拖动时间轴观察三维射流方向，核对瘤颈流量和数值残差。九例大脑中动脉几何的数值试验与合成几何的泛化试验分开报告。','Compare generic and donor inflow on one mesh. Scrub through time to inspect jet direction, neck flux and numerical residuals. The nine MCA simulations and synthetic cross-geometry tests answer different questions.'),
   [link('flow?compare=023&frame=5',L('看最大角差','Peak difference')),link('fold',L('点云预测','Point model')),link('aneug?id=stable_11&seed=129',L('合成几何留出','Synthetic holdout')),link('predict',L('理想分叉','Idealized model'))],
   [local('MCA/SUB-023_~.html',L('20 相对照报告','20-phase comparison')),local('Models/AneuG_~.html',L('点云留出报告','Holdout report'))]],
  [L('用同一患者的瘤腔测量评分','Score against each participant’s MRI'),L('两例分别来自基底动脉尖和颈内动脉。上游测流与瘤腔评分区在空间上分开，来自同一次采集。它们能检验这些位置上的一致性，大脑中动脉仍缺独立复扫验证。','The basilar-tip and internal carotid cases separate upstream and sac voxels within one acquisition. They test agreement at these positions. Independent repeat-scan validation for MCA aneurysms remains open.'),
   [link('paired?case=111&trial=standard',L('基底动脉尖','Basilar tip')),link('paired?case=007&trial=standard',L('颈内动脉','Internal carotid')),...(D.paired?.exploratory?[link('paired?case=007&trial=extended',L('追加八周期','Post hoc eight beats'))]:[])],
   [local('In_Vivo/111_~.html',L('111 全部入口','111 all inflows')),local('In_Vivo/007_~.html',L('007 全部入口','007 all inflows')),...(D.paired?.exploratory?[local('Post_Hoc/007_~.html',L('追加复算','Additional run'))]:[])],effects()],
  [L('换一个参照，结论会变吗？','Does the reference change the result?'),swap()+' '+L('实体验证与患者独立复测是两种证据。','A physical replica cannot establish patient repeatability.'),
   [link('ptv?case=111&trial=standard&mask=strict&vs=scaled',L('实体模型粒子测速','Particle tracking')),link('bench',L('MRI 体模','MRI phantom')),link('bench?meter',L('测量误差','Meter checks'))],
   [local('Particle_Tracking/111_~.html','BT · 111'),local('Particle_Tracking/007_~.html','ICA · 007')]],
  [L('让智能体说明证据边界','Ask the agent to trace the evidence'),L('在当前研究页面打开智能体，试问“这些数值怎么解释？”或“本页证据”。在知识库中按用途检索并导出，逐项核对编号、版本与原始来源。','Open the agent in a study and ask “Explain these values” or “Sources for this view”. Filter evidence by use, export the records and check their IDs, versions and sources.'),
   [link('rules',L('证据索引','Evidence')),link('rules?view=access',L('数据筛选','Data screening')),link('results',L('完整结果','Full results'))],
   [local('Knowledge/Evidence_~.csv',L('条目表','Entries')),local('Knowledge/Evidence_Index.json',L('双语索引','Bilingual index')),local('Knowledge/Inlet_Templates.json',L('波形与规则','Inlets and checks'))]]
 ];
 return html.map(([t,n,open,files,more],i)=>`<section class="gstep"><span>0${i+1}</span><h3>${t}</h3><div><p>${n}</p>${more||''}<div class="gtools">${open.join('')}</div>${offline$2?`<div class="gtools gfiles">${files.join('')}</div>`:''}</div></section>`).join('')
}
function outline(still=''){
 offline$2=!!still;
 return `<article class="guided">${cover(still)}
 <div class="gtitle"><h2>${L('从原始影像到误差对照','From imaging to error analysis')}</h2>
 <p>${offline$2?L('带文件图标的样例可离线阅读。箭头链接在新标签页打开完整在线工具。','File icons open local reports. Arrows open full online tools in a new tab.'):L('每个工具在新标签页打开。保留本页便于按顺序复核。','Each tool opens in a new tab so you can follow the steps here.')}</p></div>
 ${steps()}</article>`
}
const shell$1=()=>outline();
function draw(){
 const el=$('#gscene');if(!el)return;
 const k=cases$1[arm],t=S.t;
 renderScene(el,{obj:cam,inlet:arm,mode:'section',raw:D.mca,trace:D[code+'_'+k],it:t,limit:1.2,jet:table()[k].distance.jet[t],seg:'distance',labels:false});
 $('#gtime').textContent=F(t*100/frames(),0)+'%';
 $('#gangle').textContent=F(angles()[t],2)+'°';$('#gphase').value=t+1;
 $('.gintro .primary').href=(offline$2?origin+'?lang='+here():'')+'#'+launch();
}
function bind(api){
 const el=$('#gscene');controls$1(el,cam,draw);$('#gphase').oninput=e=>api.setPhase(+e.target.value-1);
}
function action$1(k,v,el,api){
 if(k==='tourarm'){
  arm=+v;
  for(const e of el.parentElement.querySelectorAll('button'))e.setAttribute('aria-pressed',String(+e.dataset.v===arm));
  draw();
 }
 if(k==='tourhome'){resetCam(cam);draw();}
}
function agentReading$1(){
 const it=S.t,a=angles();
 return {title:'SUB-023 · '+inletTitle(arm),metrics:[[L('时相','Phase'),(it+1)+' / '+frames()],[L('两入口夹角','Angle between inflows'),F(a[it],3)+'°'],[L('平均夹角','Mean angle'),F(avg$1(a),3)+'°'],[L('当前入口','Inlet'),F(table()[cases$1[arm]].q[it][0],3)+' mL/s']],phase:it,frames:frames(),refs:['PG01','PG02','PG07','PG22'],prompt:L('为什么不能证明更准确？','Why is accuracy unknown?'),note:L('SUB-023 的两种波形没有同例的瘤腔参照。可以研究入口敏感性，无法根据两次计算的差异判断哪一次更准确。','The two inflows on SUB-023 lack a matching sac reference. Their difference demonstrates sensitivity but cannot rank their accuracy.')}
}

var tour = /*#__PURE__*/Object.freeze({
  __proto__: null,
  action: action$1,
  agentReading: agentReading$1,
  bind: bind,
  draw: draw,
  frames: frames,
  outline: outline,
  setup: setup$1,
  shell: shell$1
});

// The self-check reads only public assets. Neither session IDs nor histories are exported.
const positive=n=>Number.isSafeInteger(n)&&n>0;
const hex=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
function environment(x=globalThis){
 const support={secure:!!x.crypto?.subtle?.digest,compression:typeof x.DecompressionStream==='function',workers:typeof x.Worker==='function',wasm:!!x.WebAssembly?.instantiate,channel:typeof x.MessageChannel==='function',canvas:!!x.document?.createElement?.('canvas')?.getContext?.('2d')};
 return {mode:native()?'desktop':linked()?'paired':'browser',support}
}
async function sessionStatus(get=transport){
 if(!ready$2())return null;
 const abort=new AbortController(),clock=setTimeout(()=>abort.abort(),8000);
 try{
  const response=await get('session',{signal:abort.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
  if(!response.ok)throw Error('session');
  const o=await response.json();
  if(o.api!==1||['solver','busy','geometry'].some(k=>typeof o[k]!=='boolean')||!Number.isFinite(o.mb)||o.mb<0)throw Error('session');
  return {geometry:o.geometry,solver:o.solver,busy:o.busy,diskMiB:Math.trunc(o.mb),history:o.records===true&&(native()||o.prior===true)}
 }catch{return {error:true}}
 finally{clearTimeout(clock);}
}
function validateUnits(index){
 const ok=index?.parts?.length===21&&index.bytes===428730208&&index.sha256==='7671c0c304e6ce5a7fc577bcb12aba01e2c155cc2efd29b2213c95b18edaf6ed'&&
  index.parts.every((p,i)=>p.file==='chunk-'+String(i).padStart(2,'0')+'.bin'&&positive(p.bytes)&&p.bytes<=21*1024**2&&hex(p.sha256))&&index.parts.reduce((s,p)=>s+p.bytes,0)===index.bytes;
 if(!ok)throw Error('Model index / 模型索引');
 return index.parts
}
async function checkUnit(p,fetcher=fetch){
 const r=await fetcher('./lib/qwen/'+p.file,{credentials:'omit',referrerPolicy:'no-referrer'});
 if(!r.ok)throw Error('HTTP '+r.status);
 const content=await r.arrayBuffer();
 if(content.byteLength!==p.bytes||await sha256(content)!==p.sha256)throw Error('SHA-256');
 return {file:p.file,bytes:p.bytes,sha256:p.sha256}
}
const checkWorked=async (id,rec,preset,get=studyFile)=>{
 if(!/^\d{3}$/.test(id)||!hex(rec?.field)||!hex(rec?.mesh)||!hex(preset?.mask_sha256)||!positive(rec.bytes))throw Error('Index');
 const response=await get('worked_'+id+'.json');
 if(!response.ok)throw Error('HTTP '+response.status);
 const content=await response.arrayBuffer();
 if(content.byteLength!==rec.bytes)throw Error('Bytes');
 const {base:z,fileSHA}=await readExchange(content,rec.field);
 if(!z?.ready||z.schema!=='pg.field/1'||z.mesh_sha256!==rec.mesh||z.mask_sha256!==preset.mask_sha256||z.anatomy.tets!==rec.tets||z.config.order!==rec.order||z.config.period_ms!==preset.period_ms||z.config.q_ml_s.length!==preset.q_ml_s.length||z.config.q_ml_s.some((x,i)=>x!==preset.q_ml_s[i]))throw Error('Mesh / inflow');
 let angles=0;
 for(const cut of cuts){
   for(let t=0;t<20;t++){
    const [a,b]=arms$1.map(k=>z.report[k][cut].jet[t]);
    const sin=Math.hypot(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]),cos=a.reduce((s,c,k)=>s+c*b[k],0);
    const diff=Math.abs(Math.atan2(sin,cos)*180/Math.PI-z.report.angles[cut][t]);
    if(!Number.isFinite(diff)||diff>1e-5||(!cos&&!sin))throw Error('Angle');
    angles++;
   }
 }
 return {id,sha256:fileSHA,mesh:z.mesh_sha256,bytes:content.byteLength,angles,order:z.config.order,vertices:z.anatomy.nodes,tetrahedra:z.anatomy.tets,frames:20,arms:2,model:z.model_sha256,peakPortPct:arms$1.map(k=>Math.max(...z.report[k].mass_pct.map(Math.abs))),meanNeckPct:arms$1.map(k=>z.report[k].distance.mean_fraction)}
};
function tasks(x=null){
 const w=!!x&&!x.error;
 return [
 ['browser','tour','route',L('3D 血流与双入口比较','3D flow and paired views'),L('同一色标，任意相位，可取点导出。','Inspect phases on a common scale and export samples.')],
 ['browser','image','scan-line',L('标注、测流与影像质控','Annotate, measure and review'),L('NIfTI 文件在浏览器中读取。','Read NIfTI files in the browser.')],
 ['browser','fold','network',L('点云模型与自定义波形','Waveform-conditioned prediction'),L('在已有几何上运行模型，比较预先算好的参考场。','Run on existing geometries and compare available reference fields.')],
 ['browser','audit','crosshair',L('分区误差与节点复核','Regional errors and vertex probes'),L('九例逐项复算，区分速率和方向误差。','Recompute all nine cases and separate speed and direction errors.')],
 ['browser','aneug','move-3d',L('跨几何泛化','Generalization to held-out shapes'),L('合成病例的矢量、速率及方向误差。','Vector, speed and direction errors on synthetic cases.')],
 ['browser','paired','activity',L('导入同人测量与在体复核','In vivo measurements and PGPAIR'),L('查看已配准结果或读取自己的配对文件。','Explore registered results or import a paired file.')],
 ['browser','ptv','axis-3d',L('实体体模与粒子测速','Physical replicas and velocimetry'),L('在共享采样位置比较不同参照。','Compare references at shared positions.')],
 ['browser','mesh?example=025','box',L('已求解实例与高阶场','Solved examples and P2 fields'),L('读取结果、插值、导出逐相表和 VTK。','Read fields, interpolate, export phase data and VTK.')],
 ['browser','rules','database',L('研究智能体与来源检索','Agent and source search'),L('默认工具无需下载语言模型。','Default tools work without model weights.')],
 ['model','config','cpu',L('Qwen 本地语言处理','Local Qwen inference'),L('首次按需读取 429 MB，数值由专用工具计算。','429 MB on first use. Dedicated tools compute the measurements.')],
 ['mesh','mesh','box',L('从新标签生成四面体网格','Remesh edited labels'),L('本机构网依赖，也支持 .pgmask → .pgmesh。','Local meshing packages. Also accepts .pgmask → .pgmesh.'),w&&x.geometry],
 ['solver','fold','cpu',L('为新波形求解','Solve a new waveform'),L('本机 COMSOL 6.2 或 .pgjob → .pgflow。','Local COMSOL 6.2 or .pgjob → .pgflow.'),w&&x.solver],
 ['solver','predict','cpu',L('理想分叉重新求解','Solve the ideal bifurcation'),L('本机 COMSOL 6.2 或 .pgideal → .pgidealflow。','Local COMSOL 6.2 or .pgideal → .pgidealflow.'),w&&x.solver],
 ['solver','mesh','cpu',L('在新网格上求解','Solve on the new mesh'),L('确认端口与网格后，.pgsolve → .pgfield。','Confirm ports and mesh, then .pgsolve → .pgfield.'),w&&x.geometry&&x.solver],
 ['history','mesh','history',L('回读本机任务','Reopen local jobs'),L('连接模式需另行允许访问过去的任务。','Prior jobs need separate consent when connected.'),w&&x.history]
 ]
}

const releases='https://github.com/XueLiu0418/pulseguard/releases/latest/download/';
const offline$1=releases+'PulseGuard_Offline.zip';
const names={browser:['网页直接使用','Browser'],model:['按需加载','On demand'],mesh:['本机构网','Local meshing'],solver:['本机求解','Local solver'],history:['本机记录','Local history']};
const modes={browser:['浏览器','Browser'],paired:['在线版已连接本机','Computer connected'],desktop:['本机版','Local edition']};
let env=null,session=null,epoch=0,filter='all',run$1=null,record={};
async function setup(){
 const i=++epoch;
 for(const x of Object.values(record))if(x.state==='active')x.state='stopped';
 const [,,state]=await Promise.all([data('worked'),data('case_presets'),sessionStatus()]);
 if(i!==epoch)return;
 env=environment();session=state;run$1=null;
 const q=new URLSearchParams(location.hash.split('?')[1]||'').get('show');
 filter=['browser','local'].includes(q)?q:'all';
}
function leave(){++epoch;run$1=null;for(const x of Object.values(record))if(x.state==='active')x.state='stopped';}
const text=x=>L(...x);
const open=(k,s)=>`<a class="suite-a" href="#${k}">${s} ${I('arrow-up-right',15)}</a>`;
const yes=x=>x?L('已检测到','Detected'):L('未检测到','Unavailable');
function headline(){
 const x=session&&!session.error?session:null;
 const cap=Object.values(env.support).filter(Boolean).length;
 tasks(x);const desk=ready$2();
 return `<section class="card suite-head"><div class="suite-split"><div><div class="over">PULSEGUARD / ${L('运行环境','WORKSPACE')}</div>
 <h1>${L('这台设备能做什么？','What can I run here?')}</h1>
 <p>${L('查找功能、打开实例，或连接本机处理新的仿真。检测只读取浏览器能力和已授权的服务状态。','Open a worked case or connect this computer for a new simulation. Checks read browser capabilities and authorized service status only.')}</p>
 <div class="row gap">${btn('ws-connect',desk?L('查看本机','Compute status'):L('连接本机','Connect locally'),'laptop-minimal','primary')}${btn('suite-refresh',L('重新检测','Check again'),'rotate-ccw','tiny')}</div></div>
 <div class="suite-modes"><h2>${I(desk?'cpu':'monitor',20)} ${text(modes[env.mode])}</h2>
 <dl>${[
 [L('浏览器支持','Browser APIs'),cap+' / '+Object.keys(env.support).length],
 [L('构网依赖','Meshing'),x?yes(x.geometry):'—'],
 ['COMSOL 6.2',x?yes(x.solver):'—'],
 [L('任务队列','Queue'),x?x.busy?L('运行中','Busy'):L('空闲','Idle'):'—'],
 [L('空间余量','Disk available'),x?F(x.diskMiB/1024,1)+' GiB':'—']
 ].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
 </div></div>
 <details><summary>${L('查看检测项目和限制','Capabilities and limitations')}</summary>
 <div class="suite-pills">${Object.entries(env.support).map(([k,v])=>flag(({secure:'SHA-256',compression:'DecompressionStream',workers:'Web Workers',wasm:'WebAssembly',channel:'MessageChannel',canvas:'Canvas 2D'})[k],v?'ok':'review')).join('')}</div>
 <p class="fine">${L('检查只覆盖所列接口。求解器检测可用路径及依赖，实际许可状态需在运行时确认。若自行托管静态文件，可改用任务文件或完整离线包。','These checks cover the listed APIs. Solver detection checks paths and dependencies. License availability is determined at runtime. For a static mirror use file exchange or the complete offline package.')}</p></details>
 ${session?.error?`<p class="callout warn">${L('未读到本机状态，请从本机启动脚本打开，或使用文件交换。','The service did not respond. Use the local launcher or exchange task files.')}</p>`:''}</section>`
}
function tools(){
 const list=tasks(session).filter(([type])=>filter==='all'||(filter==='browser')===['browser','model'].includes(type));
 return `<section class="card suite-list"><div class="spread">${cardTitle('layers-3',L('按任务选择工具','Find a task'))}
 <div class="choices small">${[['all',L('全部','All')],['browser',L('网页直接使用','In browser')],['local',L('需要本机','Local tools')]].map(([k,s])=>`<button type="button" data-act="suite-filter" data-v="${k}" aria-pressed="${filter===k}">${s}</button>`).join('')}</div></div>
 <div class="suite-rows">${list.map(([k,route,icon,name,note,on])=>`<a class="suite-row" href="#${route}">${I(icon,19)}<span><b>${name}</b><small>${note}</small></span><em class="${on?'ok':''}">${on?L('已连接','Connected'):text(names[k])}</em>${I('chevron-right',15)}</a>`).join('')}</div>
 </section>`
}
const shell=()=>`<div id="suite" class="stack">${headline()}<div class="suite-columns"><div id="suite-list">${tools()}</div><aside class="stack">
 <section class="card pad">${cardTitle('download',L('保存到本机','Work on this computer'))}
 <h3>${L('连到当前网页','Connect this tab')}</h3><p class="fine">${L('下载并解压工具。首次可运行 Setup.cmd，再运行 Connect_CN.cmd，回到此页选择「连接本机」。请在本机页确认本次连接。','Extract the tools. Run Setup.cmd once if needed, then Connect_EN.cmd. Select Connect locally here and confirm on the local page.')}</p>
 <div class="row gap-sm">${btn('get-tools',L('下载本机工具','Get local tools'),'download','tiny')}${open('mesh?example=023',L('试用 023','Try 023'))}</div>
 <h3>${L('完整离线版','Full offline edition')}</h3>
 <p class="fine">${L('含同一套界面、研究数据和语言模型。下载约 1 GB，解压后用 Preview_CN.cmd 启动。需 Python 3.12。','Same interface, data and language model. About 1 GB. Extract, then open Preview_EN.cmd with Python 3.12 installed.')}</p>
 <div class="row gap-sm"><a class="btn tiny" rel="noreferrer" href="${offline$1}">${I('download',16)} ${L('完整 ZIP','Full ZIP')}</a>${link$4(releases+'SHA256SUMS.txt','SHA-256')}</div>
 <p class="fine gap">${L('Windows 64 位。构网依赖可单独安装。新仿真需自备已授权的 COMSOL 6.2 及相应流体接口。安装包不含商业软件。','Windows 64-bit. Meshing dependencies install separately. New solves require a licensed COMSOL 6.2 installation with the flow interface. The package excludes commercial software.')}</p></section>
 <section class="card pad">${cardTitle('shield-check',L('复核数据完整性','Verify the data'))}<p class="fine">${L('按需读取公开数据，检查文件指纹、网格、压力与速度场，复算每例四个截面的 80 个射流夹角。也可逐片检查语言模型。','On demand, check public files, mesh consistency, pressure and velocity fields. Recalculate 80 jet angles over four sections per case. Model chunks can be checked separately.')}</p><div id="suite-checks">${checks()}</div></section>
 <section class="card pad">${cardTitle('folder-open',L('用文件交换','Work with files'))}
 <p class="fine">${L('新波形拖入 Solve.cmd，理想分叉拖入 Ideal.cmd。Geometry.cmd 先读取 .pgmask 构网。端口复核完成后，再用同一程序读取 .pgsolve。将结果导回对应工具。','Drop a waveform job on Solve.cmd or a PG-01 job on Ideal.cmd. Use Geometry.cmd for .pgmask, review the ports, then use it again for .pgsolve. Import each result in the matching tool.')}</p>
 <div class="row gap-sm">${open('fold',L('点云预测','Point model'))}${open('mesh',L('构网与求解','Mesh & solve'))}${open('predict','PG-01')}</div>
 <p class="fine gap">${L('只使用有授权、已去标识的材料。为自己的任务保留输入和结果。刷新网页前请保存修改。','Use authorized, de-identified inputs. Keep the inputs and results of your own jobs. Save edits before reloading.')}</p></section>
 </aside></div></div>`;


const count=x=>x?.items.filter(o=>o.ok).length||0;
const status=x=>x.state==='done'?L('已完成','Finished'):x.state==='error'?L('读取失败','Failed'):x.state==='stopped'?L('已停止','Stopped'):L('核对中','Checking');
function checks(){
 const size=Object.values(D.worked).reduce((s,r)=>s+r.bytes,0);
 return `<div class="row gap-sm">${run$1?btn('suite-stop',L('停止核对','Stop check'),'x','tiny'):btn('suite-cases',L('实例 ','Cases ')+F(size/1e6,0)+' MB*','activity','tiny')+btn('suite-model',L('模型 ','Model ')+'429 MB','cpu','tiny')}</div>
 <p class="fine gap-sm">${L('* 按解压后的原始大小计。在线版按需下载无损压缩文件。','* Case sizes refer to decoded bytes. The website loads losslessly packed files on demand.')}</p>
 ${Object.entries(record).map(([k,x])=>`<div class="suite-check"><div class="spread"><b>${k==='cases'?L('求解实例','Solved cases'):'Qwen'}</b><span role="status">${status(x)} · ${count(x)} / ${x.total}</span></div>
 <progress max="${x.total}" value="${x.items.length}"></progress>
 ${x.error?`<p class="suite-error">${ea(x.error)}</p>`:''}
 ${x.items.map(o=>`<div class="suite-result ${o.ok?'':'suite-error'}">${o.ok?I('check',14):I('circle-alert',14)} ${k==='cases'?`<a href="#mesh?example=${ea(o.key)}">SUB-${ea(o.key)}</a>`:ea(o.key)} <small>${o.ok?k==='cases'?o.result.angles+L(' 个夹角',' angles')+' · P'+o.result.order:o.result.sha256.slice(0,12):ea(o.error)}</small></div>`).join('')}</div>`).join('')}
 ${!run$1&&Object.keys(record).length?btn('suite-export',L('保存核对记录','Save checks'),'download','tiny'):''}`
}
const issue=e=>String(e?.message||'Check failed').slice(0,120);
const update=()=>{const box=$('#suite-checks');if(box&&S.page==='workspace')box.innerHTML=checks();};
async function runChecks(type){
 if(run$1||!['cases','model'].includes(type))return;
 const op=run$1={id:epoch},active=()=>op===run$1&&op.id===epoch&&S.page==='workspace';
 const x=record[type]={state:'active',items:[],total:type==='model'?21:Object.keys(D.worked).length,started:new Date().toISOString()};update();
 try{
  const list=type==='model'?validateUnits(await (await fetch('./lib/qwen/index.json',{credentials:'omit',referrerPolicy:'no-referrer'})).json()):Object.keys(D.worked);
  for(const item of list){
   if(!active())break;
   const key=item.file||item;
   try{
    const result=type==='model'?await checkUnit(item):await checkWorked(item,D.worked[item],D.case_presets[item]);
    if(!active())break;
    x.items.push({key,ok:true,result});
   }catch(e){if(!active())break;x.items.push({key,ok:false,error:issue(e)});}
   if(active())update();
   await new Promise(r=>setTimeout(r,10));
  }
  x.state=!active()?'stopped':count(x)===x.total?'done':'error';
 }catch(e){x.state='error';x.error=issue(e);}
 finally{x.finished=new Date().toISOString();if(op===run$1){run$1=null;update();}}
}
const exportData=()=>({schema:'pg.workspace/1',environment:env,checks:record});
async function action(k,v,el,api){
 if(k==='suite-filter'&&['all','browser','local'].includes(v)){
  filter=v;$('#suite-list').innerHTML=tools();
  const u=new URL(location.href);u.hash='workspace'+(v==='all'?'':'?show='+v);history.replaceState(null,'',u);
  return
 }
 if(k==='suite-refresh'){return await api.render()}
 if(k==='suite-cases'||k==='suite-model')return runChecks(k.slice(6));
 if(k==='suite-stop'&&run$1){run$1=null;for(const x of Object.values(record))if(x.state==='active')x.state='stopped';update();}
 if(k==='suite-export')save('PulseGuard-workspace.json',JSON.stringify(exportData(),null,2));
}
function agentReading(){
 const x=session&&!session.error?session:null;
 const status=Object.entries(record).map(([k,s])=>[k==='model'?'Qwen':L('实例核验','Case checks'),count(s)+' / '+s.total]);
 return {title:text(modes[env.mode]),metrics:[[L('求解实例','Solved cases'),Object.keys(D.worked).length],[L('构网依赖','Meshing'),x?yes(x.geometry):'—'],['COMSOL 6.2',x?yes(x.solver):'—'],...status],note:L('无需本机连接即可读取公开仿真、预测、复核、取点和导出报告。新网格使用本机构网依赖。新有限元仿真需本机 COMSOL 和有效许可，或由有条件的电脑运行导出任务。','Use public solves, prediction, review, sampling and reports directly. New meshes use local dependencies. For new finite element simulations, use a licensed COMSOL installation locally or exchange job files with an equipped computer.'),prompt:L('在线版和本机版有什么差别？','How do the browser and local editions differ?'),refs:['PG49','PG50','PG54']}
}

var workspace = /*#__PURE__*/Object.freeze({
  __proto__: null,
  action: action,
  agentReading: agentReading,
  exportData: exportData,
  leave: leave,
  runChecks: runChecks,
  setup: setup,
  shell: shell
});

function fraction(h){
 if(!Number.isFinite(h)||h<0||h>1)throw Error('0 ≤ h ≤ 1');
 return Math.pow(1-h*h,3.5);
}
function disk(el,h){
 let box=canvas(el);if(!box)return;
 const {g,w,height}=box,H=box.h,x=w/2,y=H/2,r=Math.min(w,H)*.415;
 const a=document.createElement('canvas'),n=340;
 a.width=n;a.height=n;const ctx=a.getContext('2d'),img=ctx.createImageData(n,n);
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){
   const xx=2*(i+.5)/n-1,yy=1-2*(j+.5)/n,b=1-xx*xx-yy*yy;if(b<=0)continue;
   const t=yy*b*b*(25*Math.sqrt(5))/16,amp=Math.abs(t),u=4*(j*n+i);
   const base=S.dark?[42,55,72]:[241,245,248],col=t<0?(S.dark?[91,158,251]:[33,83,176]):(S.dark?[242,150,183]:[177,46,87]);
   for(let k=0;k<3;k++)img.data[u+k]=base[k]+amp*(col[k]-base[k]);
   img.data[u+3]=yy>=-h?255:90;
 }
 ctx.putImageData(img,0,0);g.drawImage(a,x-r,y-r,2*r,2*r);
 const ink=S.dark?'#d2dfed':'#344d6c',muted=S.dark?'#8496aa':'#8496aa';
 g.lineWidth=1.3;g.strokeStyle=muted;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.stroke();
 g.save();g.clip();g.beginPath();g.rect(x-r,y+h*r,2*r,(1-h)*r+1);g.clip();
 g.strokeStyle=muted+'74';g.lineWidth=.8;g.beginPath();for(let d=-2*r;d<=2*r;d+=10){g.moveTo(x+d,y);g.lineTo(x+d+r,y+r);}g.stroke();g.restore();
 g.setLineDash([5,3]);g.strokeStyle=ink;g.lineWidth=1;g.beginPath();g.moveTo(x-r-10,y);g.lineTo(x+r+10,y);g.stroke();g.setLineDash([]);
 g.strokeStyle=ink;g.lineWidth=2;g.beginPath();g.moveTo(x-r-8,y+h*r);g.lineTo(x+r+8,y+h*r);g.stroke();
 g.font='600 12px Segoe UI, Microsoft YaHei';g.textAlign='center';g.fillStyle=ink;
 g.fillText(L('流入','Inflow')+'  (+)',x,y-r-7);
 g.fillText(L('流出','Outflow')+'  (−)',x,y+r+16);
}
async function show(){
 const r=(await data('method_checks')).counterexample;
 let h=0,q0=r.formula_ml_s*1000;
 modal(L('截面漏掉一部分，会发生什么？','What does an incomplete section miss?'),`<div class="content">
 <div class="row">${flag(L('解析反例','Analytic counterexample'),'info')}<span class="fine">SUB-023 · ${L('四面体索引','Element index')} ${r.cell_0based} · R = ${F(r.support_radius_mm,5)} mm</span></div>
 <p>${L('这个速度场完全位于管腔内，散度处处为零。圆形区域放大了投影凸包一条自由边附近的速度。移动测量边界，观察同一个流场给出的净流比。','This constructed field lies entirely inside the lumen and has zero divergence. The disk magnifies the neighbourhood of a free hull edge. Move the measurement boundary while keeping the flow fixed.')}</p>
 <div class="countergrid"><div><canvas id="cdisk" aria-label="${L('法向速度场，玫红色为流入，蓝色为流出','Normal velocity, rose entering and blue leaving')}"></canvas>
 <p class="fine">${L('玫红色为正向，蓝色为反向。斜线表示未计入的区域。虚线是原始凸包边，实线是当前测量边界。','Rose is positive, blue is negative. Hatching marks omitted flow. The dashed line is the original edge and the solid line is the current boundary.')}</p></div>
 <div><div class="coef"><label for="cedge" class="spread">${L('向外扩展','Outward extension')} <b id="ch"></b></label>
 <input id="cedge" type="range" min="0" max="100" step="1" value="0">
 <div class="spread"><span>${L('原始边界','Original edge')}</span><span>${L('覆盖整个圆','Entire disk')}</span></div></div>
 <div class="stats" id="cflows"></div>
 <div class="spread bcompare"><h3>${L('截面净流比','Section residual')}</h3><strong id="cfrac"></strong></div>
 <div class="cbar"><span></span></div>
 <p class="fine">${L('数值随边界位置改变，散度始终为零。该构造只证明这个指标可能失真，不估计真实生理误差。','The residual changes while divergence stays zero. This example shows a possible measurement artifact. It does not estimate a physiological error.')}</p>
 <div class="row gap-sm"><button class="btn" id="cstart">${L('原位','Reset')}</button><button class="btn" id="cend">${L('完整覆盖','Full coverage')}</button></div></div></div>
 <details class="gap"><summary>${L('解析推导与坐标','Derivation and coordinates')}</summary>
 <p>${L('取 x 轴沿凸包边，y 轴指向凸包内，z 轴为朝瘤囊的法向。球内矢势为 B(1 − r²/R²)³ eₓ，球外为零。速度为其旋度。在 z = 0 平面上，法向速度为 6By(1 − r²/R²)² / R²。','The x-axis follows the edge, y points inside the hull and z points into the sac. The vector potential is B(1 − r²/R²)³ eₓ in the ball and zero outside. Its curl gives normal velocity 6By(1 − r²/R²)² / R² at z = 0.')}</p>
 <p>${L('测量 y ≥ −hR 的区域，0 ≤ h ≤ 1。对称性和斯托克斯定理给出下式。','Over y ≥ −hR with 0 ≤ h ≤ 1, symmetry and Stokes’ theorem give')}</p>
 <p class="mono">Q+ = 32BR / 35 = ${F(q0,8)} µL/s<br>Qnet / Q+ = (1 − h²)^(7/2)<br>B = ${F(r.B_mm_m_s,9)} mm m/s<br>RAS = [${r.center_mm.map(v=>F(v,6)).join(', ')}] mm</p>
 <button class="btn" id="ctable">${I('download')}${L('101 个位置的解析值','Analytic values at 101 positions')}</button></details></div>`,true);
 const update=v=>{
  h=v;$('#cedge').value=Math.round(v*100);$('#ch').textContent=F(v,2)+' R';
  const f=fraction(h);disk($('#cdisk'),h);
  $('#cflows').innerHTML=stat(L('流入','Inflow'),F(q0,4),'µL/s')+stat(L('流出','Outflow'),F(q0*(1-f),4),'µL/s');
  $('#cfrac').textContent=F(100*f,2)+'%';$('.cbar span').style.width=F(100*f,5)+'%';
 };
 $('#cedge').oninput=e=>update(+e.target.value/100);$('#cstart').onclick=()=>update(0);$('#cend').onclick=()=>update(1);
 $('#ctable').onclick=()=>csv('PulseGuard-analytic.csv',[['h_over_R','in_uL_s','out_uL_s','net_uL_s','residual_pct','divergence_s_inv'],...Array.from({length:101},(_,j)=>{let u=j/100,f=fraction(u);return [u,q0,q0*(1-f),q0*f,100*f,0]})]);
 const obs=new ResizeObserver(()=>{if($('#cdisk'))disk($('#cdisk'),h);else obs.disconnect();});obs.observe($('#cdisk'));$('#dialog').addEventListener('close',()=>obs.disconnect(),{once:true});update(h);
}

var counter = /*#__PURE__*/Object.freeze({
  __proto__: null,
  fraction: fraction,
  show: show
});

let last;
const h=(s,n=2)=>`<h${n}>${s}</h${n}>`;
const tab=(names,rows,at=-1)=>`<div class="rscroll"><table><thead><tr>${names.map(n=>'<th>'+n+'</th>').join('')}</tr></thead><tbody>${rows.map((r,i)=>`<tr ${i===at?'class="rh"':''}>${r.map(n=>'<td>'+n+'</td>').join('')}</tr>`).join('')}</tbody></table></div>`;
const chem=`.summarypg{color:#14213d;font:14px/1.55 'Segoe UI','Microsoft YaHei',sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact;background:white;overflow-wrap:anywhere;padding:20px;border-radius:8px}
.summarypg *{box-sizing:border-box}.summarypg h1,.summarypg h2,.summarypg h3,.summarypg p{font-weight:400;letter-spacing:normal;margin:0;color:#182742}
.summarypg h1{font-size:26px;font-weight:600;margin:11px 0 4px}.summarypg h2{font-size:17px;font-weight:650;margin:18px 0 7px}.summarypg h3{font-size:14px;font-weight:600;margin:9px 0 5px}.summarypg p{font-size:13px;line-height:1.65;margin-bottom:8px}
.summarypg .labelpg{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;color:#154f98;font-weight:650;border-bottom:2px solid #154f98;padding-bottom:9px;font-size:12px}
.summarypg .alertpg{padding:11px 15px;background:#faeff3;color:#893653;border-left:3px solid #bd5170;margin:12px 0}
.summarypg table{border-collapse:collapse;width:100%;font-size:12px;line-height:1.25;margin:5px 0 8px;color:#17243c}
.summarypg th,.summarypg td{padding:6px 6px;text-align:right;white-space:nowrap;border:0;border-bottom:1px solid #e0e6ef;font-size:inherit;line-height:1.3;background:white;color:#17243c}
.summarypg th{background:#edf2f9;font-weight:600;white-space:normal}.summarypg th:first-child,.summarypg td:first-child{text-align:left}
.summarypg tr.rh td{background:#edf3fc;color:#174f8a}.summarypg .rscroll{overflow:auto}
.summarypg .rpair{display:grid;grid-template-columns:1fr 1fr;gap:8px;break-inside:avoid}
.summarypg .relem{display:grid;text-align:center;font-size:12px;font-weight:600;padding:8px 0 5px;background:#eff5fc;border-radius:6px;min-width:0}
.summarypg img{width:100%}.summarypg .rscale{width:66%;margin:6px auto;display:flex;justify-content:space-between;align-items:center;gap:8px;color:#3c4c68;font-size:11px}.summarypg .rscale i{flex:1;display:block;height:6px;border-radius:3px}
.summarypg .footpg{margin-top:12px;padding-top:9px;border-top:1px solid #ccd3df;color:#465b76;font-size:11px}.summarypg .footpg a{color:#2750a7}.summarypg .footpg code{overflow-wrap:anywhere;word-break:break-all;font-size:10px}
.summarypg .remark{white-space:pre-wrap}
@page{size:A4 portrait;margin:15mm}
@media print{.summarypg{padding:0;font-size:10pt}.summarypg h1{font-size:17pt}.summarypg h2{font-size:12pt;margin:4mm 0 2mm;break-after:avoid}.summarypg p{font-size:9.5pt;line-height:1.5}.summarypg table{font-size:8pt;break-inside:avoid}.summarypg td,.summarypg th{padding:4px 3px}.summarypg td{white-space:normal}.summarypg .rscroll{overflow:visible}.summarypg .rpair{max-width:160mm;margin:auto}.summarypg .pagepg{break-before:page}.summarypg .footpg{break-inside:avoid}}
`;
async function prepare(){
 const run=active$3(),df=dataset(),it=S.t,s=S.seg,order=run.order,en=S.en;
 const files=cases$1.map(k=>run.code+'_'+k);const p=await Promise.all(files.map(k=>data(k)));
 if(S.page!=='flow'||active$3().code!==run.code||en!==S.en)return;
 const hash=await digest$1(new TextEncoder().encode(JSON.stringify(df)));
 const images=[],node=document.createElement('canvas');node.style.cssText='isolation:isolate;position:fixed;left:-3000px;top:0;width:540px;height:308px;visibility:hidden;max-width:none';
 document.body.append(node);
 const dark=S.dark,dual=S.dual;
 try{
  S.dark=false;S.dual=false;
  for(let j=0;j<2;j++){
    renderScene(node,{obj:'mca',mode:'section',raw:D[run.shape],trace:p[j],limit:1.2,it,jet:df[cases$1[j]][s].jet[it],seg:s,labels:true,inlet:j});
    images.push(node.toDataURL('image/png'));
  }
 }finally{node.remove();S.dark=dark;S.dual=dual;}
 return {cam:structuredClone(S.cam.mca),run,hash,images,en,at:new Date().toISOString(),id:'sub-'+run.id,phase:it,seg:s,order,df}
}
function printable(z){
 const {run,df,seg:s,phase:it,images,at,hash}=z,ang=df.angles[s],peak=maxi(ang),x=df.topology[s];
 const area=F(x.area_mm2,2),avgA=F(avg$1(ang),3),tilt=F(ang[peak],3);
 const top=note$1(s,run);
 const names=[inletTitle(0),inletTitle(1)],per=[0,1].map(i=>df[cases$1[i]]);
 const table1=tab([L('工况','Condition'),L('入口','Inlet')+' mL/s',L('流入','In')+' mL/s',L('流出','Out')+' mL/s',L('净流比','Residual'),L('射流矢量','Jet vector')+' m/s'],per.map((r,i)=>[names[i],F(r.q[it][0],3),F(r[s].qin[it],3),F(r[s].qout[it],3),F(r[s].fraction[it])+'%','['+r[s].jet[it].map(x=>F(x,3)).join(', ')+']']));
 const table2=tab([L('工况','Condition'),L('进出口最大差','Peak port mismatch'),L('周期首尾差','Endpoint mismatch'),L('平均净流比','Mean residual'),L('最大净流比','Peak residual')],per.map((r,i)=>[names[i],F(Math.max(...r.mass_pct),3)+'%',F(r.periodic_pct,3)+'%',F(r[s].mean_fraction,3)+'%',F(r[s].max_fraction,3)+'%']));
 const fn=L('通用','Generic'),sn=L('外部 MRI','Donor MRI');
 const table3=tab([L('相位','Phase'),L('时间','Time')+' ms',fn+' Q₊',sn+' Q₊',fn+' R %',sn+' R %',L('夹角','Angle')+' °'],
  ang.map((v,i)=>[i*5+'%',F(i*44.8,1),...per.map(r=>F(r[s].qin[i],4)),...per.map(r=>F(r[s].fraction[i],3)),F(v,3)]),it);
 const flags=[];
 for(let [i,r] of per.entries()){
  const a=[];
  if(Math.max(...r.mass_pct)>1)a.push(L('进出口','Port mismatch'));
  if(r.periodic_pct>1)a.push(L('周期首尾','Cycle endpoints'));
  if(r[s].max_fraction>5)a.push(L('截面净流比','Section residual'));
  if(a.length)flags.push(names[i]+'　'+a.join(' / '));
 }
 const disclaimer=L('几何来自 ds005096，入口波形来自 ds006212 的另一名受试者。该比较反映工况差异，不能证明患者预测准确性。','Anatomy and the transferred trace come from different participants in ds005096 and ds006212. The comparison measures scenario differences. It cannot establish patient prediction accuracy.');
 return `<article class="summarypg">
 <div class="labelpg"><span>${masthead}　/　${L('血流研究','FLOW RESEARCH')}</span><span>${caseName(run)}　·　${L('仅供科研复核','RESEARCH ONLY')}</span></div>
 ${h(L('大脑中动脉血流复核单','Middle cerebral artery flow audit'),1)}
 <p>COMSOL 6.2　·　${runLabel()}　·　${segTitle(s)}　·　${area} mm²</p>
 <p class="alertpg">${disclaimer}</p>
 ${h(L('时相对照','Phase comparison')+'　'+it*5+'%　/　'+F(it*44.8,1)+' ms')}
 <div class="rpair">${images.map((im,i)=>`<div class="relem">${names[i]}<img alt="${names[i]}" src="${im}"></div>`).join('')}</div>
 <div class="rscale">0<i style="background:${gradient}"></i>1.2 m/s</div>
 <p>${L('蓝色轮廓为截面，箭头表示三维射流方向的投影。流线为单一时相的瞬时流线。','Blue outlines mark the section. The arrow projects the 3D jet direction. Streamlines represent one instant.')}</p>
 ${table1}
 <p><b>${L('平均夹角','Mean angle')} ${avgA}°　·　${L('最大夹角','Peak angle')} ${tilt}°　/　${peak*5}%</b></p>
 ${h(L('独立数值检查','Independent numerical checks'))}${table2}<p>${top}</p>
 <p><b>ds006212 · ${run.trace}</b>　${L('896 ms 是统一的建模周期。公开元数据无法核实每位受试者的 RR 间期。','The 896-ms cycle is imposed. The public sidecars do not establish individual RR intervals.')}</p>
 <p>${L('内部复核条件为端口差和周期首尾差大于 1%，或最大净流比大于 5%。这些阈值未经临床验证。','Review triggers are a port or endpoint mismatch above 1% or a peak residual above 5%. These are internal research settings.')} ${flags.length?L('触发项','Triggered checks')+'　'+flags.join(' · '):L('未触发数值阈值。','No numerical trigger.')}</p>
 <div class="pagepg"></div>
 <div class="labelpg"><span>${caseName(run)}　/　${segTitle(s)}</span><span>${L('最后一个计算周期','FINAL COMPUTED CYCLE')}　·　896 ms</span></div>
 ${h(L('逐时相结果','Phase-resolved results'))}
 <p>${L('Q₊ 为正向流入量，单位 mL/s。R 为流入与流出之差的绝对值除以流入量。夹角由两组三维流入加权速度计算。','Q₊ denotes inward flow in mL/s. R equals the absolute difference of inward and outward flow divided by inward flow. Angles compare the 3D inflow-weighted velocity vectors.')}</p>
 ${table3}
 ${h(L('建模与复核范围','Model and scope'))}
 <p>${L(''+pretty(run.tets)+' 个直边四面体，刚性壁，无滑移。流体密度 1,060 kg/m³，动力黏度 3.5 mPa·s。'+run.outlets+' 个出口均为零表压。通用波形取自 AneuG-Flow，外部波形根据右侧 M1 的 12 相测流生成，侧别可能不同。',''+pretty(run.tets)+' straight tetrahedra with rigid no-slip walls. Newtonian density 1,060 kg/m³ and dynamic viscosity 3.5 mPa·s. All '+run.outlets+' outlets have zero gauge pressure. AneuG-Flow supplies the generic trace. Right M1 flow uses 12 phases. The transfer may be contralateral.')}</p>
 <p>${L('须核对分割、切面、出口设置、流向与配对情况。不可用于诊断或治疗。','Check labels, section position, outlet assumptions, flow direction and pairing. No diagnostic or therapeutic use.')}</p>
 <div class="footpg"><span>OpenNeuro <a href="https://doi.org/10.18112/openneuro.ds005096.v1.0.3">ds005096</a> · <a href="https://doi.org/10.18112/openneuro.ds006212.v1.0.3">ds006212</a>　/　<a href="https://huggingface.co/datasets/whding123/AneuG-Flow">Ding et al. · AneuG-Flow</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> ${L('缩放与拟合','scaled and fitted')}</span>
 <br>${L('网格','Mesh')} SHA-256 <code>${df.mesh_sha256}</code><br>UTC ${at}　·　${L('指标 JSON','Metrics JSON')} SHA-256<br><code>${hash}</code></div></article>`
}
async function run(k){
 if(k==='report'){
  const z=await prepare();if(!z)return;
  z.report=printable(z);last=z;
  modal(L('科研复核单','Research review'),`<style>${chem}</style><div class="spread pgexports"><span class="fine">${L('HTML 包含双入口 20 帧、逐相数据与离线核对表。','HTML includes both inlets, 20 paired frames and an offline checklist.')}</span>
  <div class="row">${btn('export-metrics','JSON','file-json','tiny')}${btn('export-view','HTML','download','tiny')}${btn('export-print',L('打印 / PDF','Print / PDF'),'printer','primary')}</div></div>${z.report}`,true);
  rec('review',{run:z.run.code,seg:z.seg,phase:z.phase,sha256:z.hash});return
 }
 const z=last;if(!z)return;const name='PulseGuard-'+z.id+'-'+z.run.code+'-'+z.seg+'-'+(z.en?'EN':'ZH');
 if(k==='export-metrics')save(name+'.json',JSON.stringify({id:z.id,run:z.run,clinical:false,unpaired:true,phase_pct:z.phase*5,section:z.seg,sha256_compact_metrics:z.hash,metrics:z.df},null,2));
 if(k==='export-view'){
   const el=$('[data-act="export-view"]');if(!el||el.disabled)return;
   const content=el.innerHTML;el.disabled=true;
   try{
     const {standalone}=await Promise.resolve().then(function () { return portable; });
     save(name+'.html',await standalone(z,chem,n=>{el.textContent=n+' / 20';}),'text/html;charset=utf-8');
   }finally{el.innerHTML=content;el.disabled=false;}
 }
 if(k==='export-print'){
  $('#dialog').close();const p=$('#print');p.innerHTML='<style>'+chem+'</style>'+z.report;
  await Promise.all($$('img',p).map(el=>el.decode()));window.print();
 }
}
window.addEventListener('afterprint',()=>{$('#print').innerHTML='';});

var reports = /*#__PURE__*/Object.freeze({
  __proto__: null,
  run: run
});

const styles=`*{box-sizing:border-box}body{font:15px/1.6 "Segoe UI","Microsoft YaHei",sans-serif;margin:auto;padding:40px 6%;color:#17243d;max-width:1280px}h1{line-height:1.23;font-size:clamp(24px,4vw,36px);margin:12px 0}h2{font-size:19px;margin:32px 0 10px}p,small{color:#455a72}header{border-bottom:2px solid #2e549e;padding-bottom:18px}header>b,a{color:#224db7}header>b{letter-spacing:.1em}table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums;white-space:nowrap;font-size:13px}th,td{text-align:right;padding:8px 10px;border-bottom:1px solid #dbe4f1}th:first-child,td:first-child{text-align:left}th{background:#edf3fc;color:#2f4877}article{overflow:auto}section{position:relative;margin:16px 0}.flip{display:inline-block;border:1px solid #d2dbe7;cursor:pointer;padding:4px 9px;margin:3px;border-radius:6px;font-size:14px}input{position:absolute;opacity:0}input:checked+label{background:#274bb9;color:white}input:focus-visible+label{outline:3px solid #1662ab}.frame{display:none;margin:14px 0;break-inside:avoid;border-radius:12px;border:1px solid #d6e0ee;overflow:hidden}.frame b,.frame p{margin:0;padding:8px 14px}.frame b{display:block;text-align:center}.cols{display:grid;grid-template-columns:1fr 1fr;background:#f4f8fc}.cols div{min-width:0}.velocity{border:1px solid #dfebf7;padding:5px 2px 13px;break-inside:avoid}.velocity span{display:block;text-align:center;font-size:13px;color:#334e6c;font-variant-numeric:tabular-nums}.velocity .direc{font:13px/1.7 Consolas,monospace;letter-spacing:-.25px;color:#102e53}.cols .velocity img{max-height:355px;object-fit:contain}.frame>p{background:#fff;color:#17243d}img{display:block;width:100%;height:auto}.mono{font:12px/1.6 Consolas,monospace;overflow-wrap:anywhere}footer{margin-top:24px;border-top:1px solid #cbd6e3;color:#596a83;padding-top:16px}.bar{display:inline-block;vertical-align:middle;background:linear-gradient(90deg,#193669 0%,#23569f 16%,#3389c3 34%,#7cc2e1 51%,#d7d9e6 65%,#de89a5 79%,#c94566 91%,#921a3d 100%);width:160px;height:6px;margin:0 9px;border-radius:4px}@media(max-width:580px){body{padding:20px 5%}.cols{grid-template-columns:1fr}}@media print{body{padding:0;font-size:11pt}.flip{display:none}.frame{break-inside:avoid}.cols{grid-template-columns:1fr 1fr}.cols .velocity img{max-height:54mm}.velocity span,.velocity .direc{font-size:7.6pt}.velocity{padding:0 0 6px}.frame b{font-size:9pt}article{overflow:visible}table{white-space:normal;font-size:8pt}td,th{padding:3px}h2{break-after:avoid}@page {size:A4;margin:14mm}}`;
const tbl=(heads,vals)=>`<article><table><thead><tr>${heads.map(a=>'<th>'+a+'</th>').join('')}</tr></thead><tbody>${vals.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')}</tbody></table></article>`;
async function report$1({g,m,q,c,online},file,notice,all=false){
 const title=pairTitle(c.id)+' · '+name$1(c.id)+' · '+label$6(c.job),page=S.page,lang=S.en,phase=S.t;
 modal(L('生成离线配对报告','Building offline comparison'),`<p id="pair-progress">0 / ${g.t}</p><p class="pairinfo">${L('正在逐帧生成速度图。关闭窗口可取消。','Rendering velocity maps at each phase. Close this dialog to cancel.')}</p>`);
 const elem=$('#pair-progress'),canvas=document.createElement('canvas');
 canvas.style.cssText='position:fixed;top:0;left:-2500px;width:520px;height:340px;visibility:hidden;max-width:none';document.body.append(canvas);
 const check=()=>S.page===page&&S.en===lang&&elem.isConnected&&$('#dialog')?.open;
 const which=all?m.arms.slice():[c.arm],imgs=[],headers=['4D Flow MRI',...which.map(k=>(online?'COMSOL':'CFD')+' · '+label$6(k))];
 const comparison=all?L('全部入口','All inflows'):label$6(c.arm);
 const mode=c.mode==='error'?'vectors':c.mode;
 try{
  const cam=online?'pair'+c.id:'pairLocal';
  for(let t=0;t<g.t;t++){
   if(!check())return;
   const frames=[],dark=S.dark;
   try{
    S.dark=false;
    for(let j=0;j<headers.length;j++){
     renderPaired(canvas,g,m,q,{mode,key:j?which[j-1]:c.arm,obj:cam,id:c.id,limit:c.scale,focus:c.focus,slice:c.slice},j>0,t);
     frames.push(canvas.toDataURL('image/png'));
    }
   }finally{S.dark=dark;}
   imgs.push(frames);elem.textContent=(t+1)+' / '+g.t;
   await new Promise(r=>setTimeout(r,0));
  }
  if(!check())return;
  const tLab=L('时相','Phase'),aLab=L('角度','Angle'),gLab=L('截面向内流量','Inward flux'),iLab=L('入口','Inflow');
  const rLab=L('矢量 RMSE','Vector RMSE');
  const at=i=>F(i/g.t*100,g.t===20?0:1)+'%';
  const select=imgs.map((_,i)=>`<input type="radio" name="time" id="s${i}" ${i===phase?'checked':''}><label class="flip" for="s${i}">${at(i)}</label>`).join('');
   const direction=v=>v?v.map(x=>F(x,4)).join(' / '):'—';
   const frames=imgs.map((v,i)=>{
    const row=q.frames[i];
    const fields=v.map((s,j)=>{
      const item=j?row[which[j-1]]:null,vec=j?item.axis:row.reference_axis;
      const flow=j?item.qin_ml_s:row.reference_qin_ml_s;
      return `<div class="velocity"><b>${headers[j]}</b><img src="${s}" alt="${ea(headers[j])} ${at(i)}">
        <span class="direc">X / Y / Z　${direction(vec)}</span>
        <span>Q+ ${F(flow,3)} mL/s</span>
        <span>${j?'RMSE '+F(item.rmse_mm_s,2)+' mm/s · '+aLab+' '+(row.common_angle?F(item.angle_deg,2)+'°':'—'):L('实测参照','MRI reference')}</span>
      </div>`
    }).join('');
    return `<div class="frame f${i}"><p><strong>${tLab} ${i+1} / ${g.t}　 ·　${at(i)}</strong>　 MRI ${F(g.period*1000*i/g.t,1)} ms　 CFD ${F(m.period*1000*i/g.t,1)} ms</p><div class="cols">${fields}</div></div>`
   }).join('');
  const summary=tbl([iLab,rLab+' (mm/s)','NRMSE (%)',L('速率偏差','Speed bias')+' (mm/s)',L('平均夹角','Mean angle')+' (°)',L('截面峰值','Section peak')+' (°)',L('入口峰值','Inlet peak')+' (°)'],m.arms.map(k=>{
   const a=q.models[k];return [label$6(k),F(a.rmse_mm_s,4),F(a.nrmse_pct,3),F(a.speed_bias_mm_s,4),F(a.mean_angle_deg,3),F(a.angle_at_neck_peak_deg,3),F(a.angle_at_inlet_peak_deg,3)]
  }));
  const details=tbl([tLab,'MRI (ms)','CFD (ms)',iLab+' MRI',iLab+' CFD','RMSE (mm/s)',aLab+' (°)','Q+ MRI','Q+ CFD'],q.frames.map((p,i)=>[at(i),F(g.period*1000*p.phase,2),F(m.period*1000*p.phase,2),F(g.raw[i],4),F(m.waves[c.arm][i],4),F(p[c.arm].rmse_mm_s,4),F(p.common_angle?p[c.arm].angle_deg:null,3),F(p.reference_qin_ml_s,4),F(p[c.arm].qin_ml_s,4)]));
  const qc=online?tbl([iLab,L('最大端口差','Max port mismatch')+' (%)',L('最大入口差','Max inlet error')+' (%)',L('相邻周期差','Beat change')+' (%)',L('有符号壁面通量','Signed wall flux')+' (%)'],m.arms.map(k=>{
   const a=m.qc[k];return [label$6(k),F(a.max_mass_pct,5),F(a.max_inlet_pct,5),F(a.cycle_difference_pct,6),signed(a.wall?.wall_net_pct,5)]
  })):'';
  const doc=`<!doctype html><html lang="${L('zh-CN','en')}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'"><title>PulseGuard · ${title}</title><style>${styles}${imgs.map((_,i)=>'#s'+i+':checked~.f'+i+'{display:block}').join('')}</style></head>
 <body><header><b>${masthead}　 /　 4D FLOW MRI</b><h1>${title}</h1><div>${label$6(c.view)}　 ·　 ${comparison}　 ·　 ${label$6(mode)}${c.slice<0||mode==='section'?'':L(' · 显示层 +',' · Slice +')+(c.slice-q.cut)}</div></header>
 <p>${notice}</p><h2>${L('全周期对照','Full-cycle comparison')}</h2>${summary}
 <p>${desc(c.view)} ${L('瘤腔体素','Sac voxels')} ${q.n_sac} · ${L('截面像素','Section pixels')} ${q.n_neck} · ${L('有效夹角时相','Valid phases for angle')} ${q.common_angles}/${g.t} · ${L('最小间距','Minimum separation')} ${F(g.gap,2)} mm.</p>
 <h2>${L('选择时相','Choose a phase')}</h2>
 <p>${L('XYZ 为数据网格坐标系下的三维射流单位方向。它由整个测量截面的正向通量加权，无有效方向时显示横线。速度图随视角和选层改变，数值取完整评分区域。','XYZ is the unit jet direction in the data grid, weighted by positive flux across the entire section. A dash marks an undefined direction. Camera and slice affect the image only. Values use the entire evaluation region.')}</p>
  <section>${select}${frames}</section>
 <p>${L('速度','Speed')}　0<i class="bar"></i>${F(c.scale,2)} m/s　 · 　${L('颜色在上限饱和。','Colors saturate at the upper limit.')}</p>
 <h2>${label$6(c.arm)}　 / 　${L('逐相指标','Phase measurements')}</h2>${details}
 <p>${L('入口和 Q+ 的单位为 mL/s。Q+ 表示几何截面内的正向流量。角度只包含三维方向共同有效的时相。','Inflow and Q+ are in mL/s. Q+ denotes positive inward flux through the geometric section. Angles are shown for phases with valid 3D directions across arms.')}</p>
 ${marginReport({g,m,q,c,online})}
 <h2>${L('网格与数值设置','Mesh and numerical settings')}</h2>
 <p>${m.elements.toLocaleString('en-US')} ${L('个四面体','tetrahedra')}　 ·　P${m.order}　 ·　 Δt ${F(m.period*1000/m.steps,4)} ms　 ·　${m.beats} ${L('周期','beats')}</p>${qc}
 ${online?`<p>${ea(qualityMessage(m))}</p><p>${ea(stabilityNote(c.id,c.view))}</p>`:''}
 <p class="mono">Grid SHA-256　${ea(g.grid)}</p>
 ${online?`<p class="mono">${c.job==='extended'?'Post-outcome protocol SHA-256　'+ea(D.paired.exploratory.plan):'Four-beat predictions SHA-256　'+ea(D.paired.predictions)}<br>Run SHA-256　${ea(m.fields_sha)}</p><p>Brindise et al. · <a href="https://doi.org/10.4231/C6DE-N845">10.4231/C6DE-N845</a>　Zhang et al. · <a href="https://doi.org/10.4231/FB9P-5991">10.4231/FB9P-5991</a></p>`:''}
 <footer>PulseGuard　 ·　${warn()}</footer></body></html>`;
  save(file+(all?'-all-MRI.html':'-MRI.html'),doc,'text/html;charset=utf-8');$('#dialog').close();
 }finally{canvas.remove();}
}

var paired_report = /*#__PURE__*/Object.freeze({
  __proto__: null,
  report: report$1
});

const name=i=>i?'supplied':'generic';
const role=i=>i?L('输入波形','Supplied inflow'):L('通用波形','Generic inflow');
function tableRows(d){
 const rows=[['arm','phase_pct','ms','integrated_inlet_ml_s','sac_p95_m_s','sac_max_m_s','inclination_deg','neck_imbalance_pct','jet_u_m_s','jet_v_m_s','jet_w_m_s','target_inlet_ml_s','outlet1_ml_s','outlet2_ml_s','port_mismatch_pct','inlet_deviation_pct','cycle_difference_pct','mean_gauge_pressure_sac_vertices_Pa','between_arms_deg','network_vector_rmse_m_s','network_jet_error_deg','matched_sac_vertices','reference_sac_vertices','neck_samples','field_sha256']];
 d.a.fields.forEach((q,j)=>q.rows.forEach((r,t)=>{
  const scores=d.errors[j][t];
  rows.push([name(j),...r,d.a.requested[j][t],...q.outflows[t],q.mass[t],q.profile[t],q.periodic,d.fields[j].pressure[t],d.angle[t],scores.rmse,scores.jet,d.a.match.length,d.a.frozen_sac,800,d.hash]);
 }));
 return rows
}
function vtk(d,t){
 const {x,cells,mask}=d.geo,{nodes:n,tets:m}=d.a;
 const out=['# vtk DataFile Version 3.0','PulseGuard PG-01, mm, m/s, Pa, phase '+5*t+'%, double inflow','ASCII','DATASET UNSTRUCTURED_GRID','POINTS '+n+' float'];
 for(let i=0;i<n;i++)out.push(x.subarray(i*3,i*3+3).join(' '));
 out.push('CELLS '+m+' '+5*m);for(let i=0;i<m;i++)out.push('4 '+cells.subarray(4*i,4*i+4).join(' '));
 out.push('CELL_TYPES '+m,'10\n'.repeat(m).trim(),'POINT_DATA '+n,'SCALARS sac unsigned_char 1','LOOKUP_TABLE default',mask.join('\n'));
 d.fields.forEach((f,j)=>{
  const a=t*f.count;
  out.push('VECTORS velocity_'+name(j)+'_m_s float');
  for(let k=0;k<n;k++)out.push(f.uv.subarray(3*(a+k),3*(a+k)+3).join(' '));
  out.push('SCALARS pressure_'+name(j)+'_Pa float 1','LOOKUP_TABLE default',f.p.subarray(a,a+n).join('\n'));
 });
 return out.join('\n')+'\n'
}
function vectors(d){
 const {x,neck,mask}=d.geo,n=d.a.nodes;
 const b=['\uFEFFarm,phase_pct,region,index_in_region,x_mm,y_mm,z_mm,u_m_s,v_m_s,w_m_s,pressure_Pa\r\n'];
 d.fields.forEach((f,j)=>{
  for(let t=0;t<20;t++){
   const rows=[];
   for(let i=0;i<f.count;i++){
    const id=i<n?i:i-n,q=i<n?x:neck,k=3*id,a=t*f.count+i;
    rows.push([name(j),t*5,i<n?(mask[i]?'sac':'vessel'):'neck',id,q[k],q[k+1],q[k+2],f.uv[3*a],f.uv[3*a+1],f.uv[3*a+2],f.p[a]].join(','));
   }
   b.push(rows.join('\r\n')+'\r\n');
  }
 });
 return new Blob(b,{type:'text/csv;charset=utf-8'})
}
const css=`*{box-sizing:border-box}body{color:#17304b;font:15px/1.58 "Segoe UI","Microsoft Yahei",sans-serif;background:#eaf2f5;margin:0}main{margin:auto;max-width:1080px;padding:32px}article,header{background:white;margin-bottom:20px;padding:30px;border-radius:17px;break-inside:avoid}h1{font-size:30px;line-height:1.27;letter-spacing:-.6px}h2{font-size:21px;margin:0 0 12px}b,small{color:#15558e}a{color:#14627e}code{overflow-wrap:anywhere}nav{display:flex;gap:12px;flex-wrap:wrap}figure{margin:0;padding:8px}figcaption{margin:4px;text-align:center}img{width:100%;border-radius:10px;background:#f4f8fb}section{display:grid;grid-template-columns:1fr 1fr;gap:5px}.scroll{overflow:auto}table{width:100%;border-collapse:collapse;font-size:13px;font-variant-numeric:tabular-nums}td,th{text-align:right;padding:7px;border-bottom:1px solid #d2e2e6}th{font-weight:550;color:#315369}td:first-child,th:first-child{text-align:left}footer{font-size:12px;color:#526479}@media(max-width:640px){section{grid-template-columns:1fr}header,article,main{padding:14px}h1{font-size:24px}}@media print{body,main{background:white;font-size:11px;margin:0;padding:0}header,article{padding:8px;margin:0}table{font-size:10px}th,td{padding:3px}nav{display:none}section{grid-template-columns:1fr 1fr}.scroll{overflow:visible}}`;
const grid=(h,rows)=>'<div class="scroll"><table><thead><tr>'+h.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
function report(m,png){
 const d=m.cfd,ns=d.a.match.length,k=maxi(d.angle),arms=[0,1],source=({original:L('原始仿真','Original run'),roi20:L('20% 阈值复算','20% threshold run'),local:L('本机求解','Local solve')})[d.name]||L('导入场','Imported field');
 const alarm=arms.map(i=>{
  const q=d.a.fields[i],v=[Math.max(...q.mass),Math.max(...q.profile),q.periodic,Math.max(...q.rows.map(r=>r[6]))];
  return [role(i),...v.map(a=>F(a,3)),v.slice(0,3).some(a=>a>=1)||v[3]>=5?L('复核','Review'):L('阈值内','Within limits')]
 });
 const title=L('理想分叉瘤的射流对照','Jet comparison in an idealized bifurcation');
 return `<!doctype html><html lang="${L('zh-CN','en')}"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>PG-01 · ${title}</title><style>${css}${S.dark?'img{background:#0e182a}':''}</style><body><main><header><b>PulseGuard  /  PG-01  ·  ${source}</b><h1>${title}</h1>
 <p>${L('两种入口的仿真射流平均夹角','Mean angle between the simulated jets')} <b>${F(avg$1(d.angle),3)}°</b> · ${L('最大夹角','Maximum')} <b>${F(d.angle[k],3)}°</b> (${k*5}%)</p>
 <p>${L('固定理想几何，同一网格上计算通用与输入波形。两拍，每拍 896 ms，P2/P1 每拍 80 步，报告末拍 20 个时相。颈面 x = 1.72 mm。用向瘤内流动的法向速度对三维速度加权。','The generic and supplied inflows share one idealized mesh. Two 896 ms beats used P2/P1 with 80 steps per cycle. The final beat has 20 stored phases. Jet directions use inward-normal velocity weights on the plane x = 1.72 mm.')}</p>
 <p>${d.a.nodes} ${L('顶点','vertices')} · ${d.a.tets} ${L('四面体','tetrahedra')} · ${d.a.computed_sac} ${L('瘤内顶点','sac vertices')}</p>
 ${grid([L('入口','Inflow'),L('端口 %','Port %'),L('入口 %','Inlet %'),L('周期间 %','Cycle %'),L('颈面 %','Neck %'),L('质控','QC')],alarm)}
 <p>${L('端口、入口和周期偏差达 1% 或颈面净流比达 5% 提示复核。阈值仅供工程排查。模型未作临床验证。','Port, inlet and cycle differences of 1% or neck imbalance of 5% trigger review. These are engineering alerts. No clinical validation.')}</p>
 <p>${L('点云网络','Point network')} · ${ea(m.used)}. ${L('速度误差仅比较坐标差不超过 0.00001 mm 的瘤内顶点','Vector RMSE uses matched sac vertices within 0.00001 mm')} (${ns}/${d.a.frozen_sac}). ${L('射流夹角用共同的 800 个颈面点计算。输入可能与训练集重合。','Angles use 800 common neck points. Inputs may overlap with training data.')}</p>
 <p>${L('输入采样','Input samples')} · mL/s<br>${d.job.q_ml_s.map(x=>F(x,6)).join(', ')}</p>
 <p>${L('红色箭头表示射流的屏幕投影。速度色阶由蓝至红，0 至 1.1 m/s，超界饱和。压力为瘤内顶点平均表压。','Red arrows show projected 3D jets. The blue-to-red speed scale saturates at 1.1 m/s. Pressure is the sac vertex mean gauge pressure.')}</p>
 <nav>${d.angle.map((x,t)=>`<a href="#p${t}">${5*t}%</a>`).join('')}</nav></header>
 ${d.angle.map((x,t)=>`<article id="p${t}"><h2>${5*t}% · ${F(d.a.times_ms[t],1)} ms &nbsp; <b>${F(x,3)}°</b></h2>
 <section>${arms.map(j=>`<figure><img src="${png[t][j]}" alt="${role(j)} · ${5*t}%"><figcaption>${role(j)}</figcaption></figure>`).join('')}</section>
 ${grid([L('仿真','CFD'),'Q (mL/s)','P95 (m/s)','P (Pa)',L('颈面 %','Neck %'),L('预测误差 (m/s)','Net RMSE (m/s)'),L('预测角差 (°)','Net angle (°)')],arms.map(j=>{
 const f=d.fields[j],r=f.rows[t],err=d.errors[j][t];return [role(j),F(r[2],4),F(r[3],4),F(f.pressure[t],2),F(r[6],2),F(err.rmse,5),F(err.jet,3)]}))}</article>`).join('')}
 <footer>SHA-256 · ${L('场文件','Field file')}<br><code>${d.hash}</code><br>COMSOL · SHA-256<br><code>${d.a.model_sha256}</code><br>PulseGuard · ${L('限科研使用','For research use only')}</footer></main></body></html>`
}
async function output(k,m,api){
 const d=m.cfd,id='PulseGuard-PG01-'+d.hash.slice(0,10),t=S.t;
 if(k==='ic-table')return csv(id+'-'+m.used+'.csv',tableRows(d));
 if(k==='ic-vtk')return save(id+'-p'+5*t+'.vtk',vtk(d,t),'application/octet-stream');
 if(k==='ic-vectors')return save(id+'-vectors.csv',vectors(d));
 if(k!=='ic-html')return;
 api.stop();const c=document.createElement('canvas');c.style.cssText='position:fixed;left:-2000px;top:0;width:482px;height:298px;pointer-events:none;opacity:0';document.body.append(c);
 try{
  toast(L('正在绘制两组 20 相速度场。','Rendering both sets of 20 fields.'));
  await new Promise(ok=>requestAnimationFrame(ok));
  if(S.page!=='predict'||d!==m.cfd||m.stale)return;
  const png=d.angle.map((v,it)=>[0,1].map(j=>{showScenes(m,it,c,false,j,'points');return c.toDataURL('image/webp',.92)}));
  save(id+'-'+m.used+'-'+L('CN','EN')+'.html',report(m,png),'text/html;charset=utf-8');
 }finally{c.remove();}
}

var ideal_files = /*#__PURE__*/Object.freeze({
  __proto__: null,
  output: output,
  report: report,
  tableRows: tableRows,
  vectors: vectors,
  vtk: vtk
});

// Deterministic participant bootstrap. NumPy default_rng(23451) state at the first draw.
// Uses the lower and then the upper 32 bits. The browser tests replay all 13 frozen intervals.
const initial=146814377929317331133607355441823288760n,
 increment=154691189637173308722459387322018002089n,
 multiplier=47026247687942121848144207491837523525n;
let words,cache=new Map();
function stream(){
 if(words)return words;
 let state=initial;
 const U=new Uint32Array(1000000);
 for(let i=0;i<U.length;i+=2){
   state=BigInt.asUintN(128,state*multiplier+increment);
   let x=BigInt.asUintN(64,state^(state>>64n)),k=state>>122n;
   let r=BigInt.asUintN(64,(x>>k)|(x<<(64n-k)));
   U[i]=Number(r&4294967295n);U[i+1]=Number(r>>32n);
 }
 words=U;
 return words
}
function indexes(n){
 if(cache.has(n))return cache.get(n);
 let a=stream(),N=n*10000,q=new Uint8Array(N),unit=4294967296,s=unit%n,i=0,k=0;
 if(!n||n>96)throw Error('CMHA · invalid sample size');
 while(i<N){
   if(k>=a.length)throw Error('CMHA · insufficient draws');
   let d=a[k++]*n;
   if(d%unit>=s)q[i++]=Math.floor(d/unit);
 }
 cache.set(n,q);return q
}
function bootstrap(values){
 const n=values.length,q=indexes(n),y=new Float64Array(n),out=new Float64Array(10000);
 if(!values.every(Number.isFinite))throw Error('CMHA · missing estimate');
 for(let i=0,k=0;i<out.length;i++){
    for(let j=0;j<n;j++)y[j]=values[q[k++]];
    y.sort();out[i]=(y[(n-1)>>1]+y[n>>1])*.5;
 }
 out.sort();
 return [out[249]*.025+out[250]*.975,out[9749]*.975+out[9750]*.025]
}
if(typeof self!=='undefined'&&typeof self.postMessage==='function'&&typeof document==='undefined'){
 self.onmessage=e=>{
  const {id,values}=e.data;
  try{self.postMessage({id,result:bootstrap(values)});}
  catch{self.postMessage({id,error:true});}
 };
}

var cmha_boot = /*#__PURE__*/Object.freeze({
  __proto__: null,
  bootstrap: bootstrap,
  stream: stream
});

/* Generate both views from the saved solver fields. No attached scripts or external requests. */
async function makeFrames(z,onProgress){
 if(z.frames)return z.frames;
 const n=document.createElement('canvas'),out=[];
 n.style.cssText='position:fixed;left:-3300px;top:0;width:474px;height:270px;max-width:none;visibility:hidden';
 document.body.append(n);
 try{
  for(let t=0;t<20;t++){
   let pair=[],dark=S.dark,dual=S.dual,cam=S.cam.mca;
   try{
    S.dark=false;S.dual=false;S.cam.mca=z.cam;
    for(let k=0;k<2;k++){
     renderScene(n,{obj:'mca',mode:'section',raw:D[z.run.shape],trace:D[z.run.code+'_'+cases$1[k]],limit:1.2,it:t,jet:z.df[cases$1[k]][z.seg].jet[t],seg:z.seg,labels:true,inlet:k});
     pair.push(n.toDataURL('image/webp',.925));
    }
   }finally{S.dark=dark;S.dual=dual;S.cam.mca=cam;}
   out.push(pair);onProgress(t+1);
   await new Promise(resolve=>setTimeout(resolve,0));
  }
 }finally{n.remove();}
 return z.frames=out
}
function offline(){
 const q=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
 const {id,run,seg,hash,text,assets,table,phase,checks}=JSON.parse(q('#fieldInfo').textContent);
 const bar=q('#scrub'),views=$$('.rpair img'),rows=$$('.summarypg table')[2].querySelectorAll('tbody tr');
 function frame(i){
   const t=(i+20)%20;
   bar.value=t;
   q('#headphase').textContent=text+'  '+5*t+'%   /   '+(44.8*t).toFixed(1)+' ms';
   q('#rval').textContent=t*5+'%';
   for(const [j,el] of views.entries())el.src=assets[t][j];
   for(const [j,r] of [...rows].entries())r.classList.toggle('rh',t===j);
   for(const [j,row] of [...q('.summarypg table').tBodies[0].rows].entries())
    for(const [c,cell] of [...row.cells].entries())if(c)cell.textContent=table[t][j][c-1];
 }
 bar.oninput=()=>frame(+bar.value);
 q('#pre').onclick=()=>frame(+bar.value-1);q('#nex').onclick=()=>frame(+bar.value+1);
 q('#copyout').onclick=async()=>{await Promise.all(views.map(el=>el.decode()));window.print();};
 for(const [j,row] of [...rows].entries()){row.onclick=()=>frame(j);row.tabIndex=0;row.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();frame(j);}};}
 q('#rcsave').onclick=()=>{
  const data={created:new Date().toISOString(),id,run,seg,metrics_sha256:hash,clinical:false,phase_pct:5*(+bar.value),
    checklist:Object.fromEntries($$('.pgaudit input').map((el,j)=>[checks[j],el.checked]))};
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  a.download='PulseGuard-'+run+'-'+seg+'-review.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000);
 };
 frame(phase);
}
async function standalone(z,style,onProgress){
 const w=(a,b)=>z.en?b:a,fmt=(x,n)=>Number(x).toFixed(n),{id,phase,seg,hash,df}=z;
 const text=w('时相对照','Phase comparison'),checks=['anatomy_reviewed','ports_reviewed','inflow_unpaired_acknowledged','numerics_reviewed'];
 const prompts=[w('已核对原始解剖','Anatomy reviewed'),w('已核对端口','Ports reviewed'),w('已知影像与入口未配对','Unpaired trace acknowledged'),w('已复核数值误差','Numerical checks reviewed')];
 const r=await makeFrames(z,onProgress);
 const table=r.map((p,t)=>cases$1.map(k=>{
   const y=df[k],a=y[seg];return [fmt(y.q[t][0],3),fmt(a.qin[t],3),fmt(a.qout[t],3),fmt(a.fraction[t],2)+'%','['+a.jet[t].map(x=>fmt(x,3)).join(', ')+']']
 }));
 const record=JSON.stringify({run:z.run.code,id,seg,hash,phase,text,assets:r,table,checks}).replaceAll('<','\\u003c');
 const before=`<div class="pgscrub" hidden><button id="pre" aria-label="${w('上一帧','Previous frame')}">‹</button>
 <input type="range" min="0" step="1" max="19" value="${phase}" id="scrub" aria-label="${text}">
 <b id="rval">${phase*5}%</b><button id="nex" aria-label="${w('下一帧','Next frame')}">›</button>
 <button id="copyout">${w('打印本帧','Print phase')}</button></div>`;
 const check=`<section class="pgaudit" hidden><b>${w('离线复核','Offline review')}</b> · ${w('勾选后导出本地记录，关闭网页即清空。','Save your checks before closing the file.')}<div>${prompts.map((t,i)=>'<label><input type="checkbox" id="c'+i+'">'+t+'</label>').join('')}</div><button id="rcsave">${w('导出复核记录','Export review record')}</button></section>`;
 const report=z.report.replace('<h2>'+text,before+'<h2 id="headphase">'+text);
 return `<!DOCTYPE html><html lang="${z.en?'en':'zh-CN'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'"><title>PulseGuard / ${id} / ${z.run.code}</title><style>body{margin:0 auto;max-width:940px}${style}
 .pgscrub,.pgaudit{background:#f0f4ff;color:#253970;padding:10px;margin:10px 0;border-radius:12px;font:14px/1.5 'Segoe UI','Microsoft YaHei',sans-serif}
 .pgscrub:not([hidden]),.pgaudit div{display:flex;align-items:center;gap:9px;flex-wrap:wrap}.pgscrub input{flex:1;min-width:70px;accent-color:#364fc7}.pgscrub b{width:3em}.pgaudit{padding:18px;margin:10px 20px 20px}.pgaudit div{margin:12px 0}
 button{cursor:pointer;background:#fff;border:1px solid #c4cfe7;border-radius:7px;padding:7px 12px;font:inherit;color:#293d8a}
 .summarypg .pagepg~.rscroll tbody tr{cursor:pointer}.summarypg .pagepg~.rscroll tbody tr:hover td{background:#edf3fc}
 @media(max-width:590px){.summarypg{padding:12px}.summarypg .rpair{grid-template-columns:1fr}.summarypg h1{font-size:21px}.pgscrub{gap:3px}.pgscrub button{padding:6px 8px}}
 @media print{.pgscrub,.pgscrub:not([hidden]),.pgaudit{display:none!important}}
 </style></head><body>${report}${check}
 <script type="application/json" id="fieldInfo">${record}</script><script>(${offline.toString()})();for(let e of document.querySelectorAll('[hidden]'))e.hidden=false;</script></body></html>`
}

var portable = /*#__PURE__*/Object.freeze({
  __proto__: null,
  standalone: standalone
});

export { audit$1 as a, bench as b, cohort as c, rules as d, config as e, fold as f, predict as g, aneug as h, image as i, cmha as j, ptv as k, localtools as l, mesh as m, counter as n, reports as o, paired as p, results$1 as r, study_note as s, tour as t, workspace as w };
