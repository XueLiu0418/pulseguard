import {arms2,arms3,canScore} from './paired_metrics.js';
const ok=(x,f)=>{if(!x)throw Error('PGPAIR · '+f)};
const num=x=>Number.isFinite(x),positive=x=>num(x)&&x>0,int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
const vec=(x,n,v=num)=>Array.isArray(x)&&x.length===n&&x.every(v),point=x=>vec(x,3,v=>num(v)&&Math.abs(v)<10000);
const norm=(a,b=[0,0,0])=>Math.hypot(...a.map((x,i)=>x-b[i]));
const code=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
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
export function reference(x){
 ok(x?.schema==='pg-mri/1'&&x.unit==='m/s'&&x.length==='mm','MRI · units');
 const {n,t,spacing,normal,area,inlet_ids,ids,xyz,inlet_xyz,raw,counts,plane_flows}=x;
 ok(int(n,4,80000)&&int(t,3,120)&&n*t<=620000&&code(x.grid),'MRI · dimensions');
 ok(vec(normal,3)&&normal.some(v=>Math.abs(v)===1)&&norm(normal)===1,'MRI · Cartesian normal');
 const ax=normal.findIndex(v=>v!==0);
 ok(vec(spacing,3,positive)&&positive(area)&&Math.abs(area-spacing[(ax+1)%3]*spacing[(ax+2)%3])<1e-5,'MRI · pixel area');
 ok(vec(x.level,n,i=>int(i,0,2000))&&vec(x.eroded,n,bin)&&vec(x.interior,n,bin),'MRI · masks');
 ok(vec(ids,n,v=>int(v,0,2**48))&&vec(xyz,n,point)&&num(x.plane_mm),'MRI · positions');
 ok(vec(counts,counts?.length,v=>int(v,1,4096))&&int(counts.length,1,20),'MRI · planes');
 let ic=counts.reduce((a,b)=>a+b,0);
 ok(ic<=4096&&ic*n<12000000&&vec(inlet_ids,ic,v=>int(v,0,2**48))&&vec(inlet_xyz,ic,point),'MRI · inlet indices');
 ok(new Set([...ids,...inlet_ids]).size===n+ic,'MRI · overlapping indices');
 ok(new Set([...xyz,...inlet_xyz].map(p=>p.map(v=>v.toFixed(5)).join(','))).size===n+ic,'MRI · overlapping coordinates');
 let gap=Infinity;
 for(let i=0;i<n;i++){
  const l=(xyz[i][ax]-x.plane_mm)*normal[ax]/spacing[ax];
  ok(Math.abs(l-x.level[i])<1e-4,'MRI · section');
  for(let p of inlet_xyz){const a=xyz[i];gap=Math.min(gap,Math.hypot(p[0]-a[0],p[1]-a[1],p[2]-a[2]))}
 }
 ok(gap>1e-5&&positive(x.gap)&&Math.abs(gap-x.gap)<1e-4,'MRI · separation');
 ok(vec(raw,t)&&avg(raw)>0&&positive(x.period)&&Math.abs(x.dt*t-x.period)<1e-6&&num(x.dt)&&x.inlet_peak===raw.indexOf(Math.max(...raw)),'MRI · timing');
 ok(vec(plane_flows,counts.length,r=>vec(r,t))&&raw.every((v,i)=>Math.abs(v-avg(plane_flows.map(z=>z[i])))<1.e-6),'MRI · plane mean');
 ok(int(x.neck_candidates,x.level.filter(v=>v===0).length,1e7)&&int(x.sac_candidates,x.level.filter(v=>v>0).length,1e7),'MRI · counts');
 const ref=load64(x.ref,Float64Array,t*n*3,val,'MRI');
 const meshes={base:validMesh(x.meshes?.base)};
 if(x.meshes.fine)meshes.fine=validMesh(x.meshes.fine);
 return {...x,ref,meshes}
}
export function experiment(g,y,strict=true){
 ok(y?.schema==='pg-cfd/1'&&y.unit==='m/s'&&y.case===g.case&&y.grid===g.grid&&y.t===g.t,'CFD · MRI grid');
 ok(Array.isArray(y.arms)&&[arms3,arms2].some(names=>names.length===y.arms.length&&names.every((k,i)=>y.arms[i]===k)),'CFD · arms');
 ok(['base','fine'].includes(y.mesh)&&g.meshes[y.mesh]&&positive(y.period)&&int(y.order,1,4)&&int(y.beats,1,1000)&&int(y.steps,1,1e7)&&int(y.elements,1,1e9),'CFD · configuration');
 ok(['standard','refined','double','short','quadratic','meter','rim','extended','local'].includes(y.key),'CFD · key');
 if(y.key==='extended')ok(y.beats===8&&y.order===2&&y.mesh==='base'&&y.arms.length===3&&y.followup==='after_scoring','CFD · post-outcome run');
 const fields={},waves={},qc={};
 for(const k of y.arms){
  ok(vec(y.waves[k],g.t),'CFD · inlet');waves[k]=y.waves[k];
  for(const suffix of ['','_box','_previous']){
   let z=k+suffix;
   if(suffix&&y.fields[z]===undefined)continue;
   fields[z]=load64(y.fields[z],Float64Array,3*g.t*g.n,val,z)
  }
  if(strict){
   const q=y.qc[k];
   ok(['max_mass_pct','max_inlet_pct','cycle_difference_pct','endpoint_pct','mean_inlet_ml_s'].every(v=>num(q[v])),'CFD · QC');
   ok(vec(q.phase_flows_ml_s,g.t,a=>a.length>=2&&vec(a,a.length)),'CFD · port integrals');
   const max=Math.max(...q.phase_flows_ml_s.map(v=>100*Math.abs(v[0]-v.slice(1).reduce((a,b)=>a+b,0))/v[0]));
   ok(Math.abs(max-q.max_mass_pct)<1e-6,'CFD · mass');
   qc[k]=q
  }
 }
 const m={...y,fields,waves,qc};
 ok(canScore(g,m,'center'),'MRI · support');
 return m
}
export function importPair(x){
 ok(x?.format==='PGPAIR/1','schema');
 const g=reference(x.mri),m=experiment(g,x.solver,false);
 return {g,m,pack:x}
}
export async function pinned(path,expected){
 ok(code(expected)&&/^paired\/(111|007)(_[a-z]+)?\.json$/.test(path),'content index');
 const response=await fetch('./data/'+path);if(!response.ok)throw Error('HTTP '+response.status);
 const buffer=await response.arrayBuffer(),hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buffer)),x=>x.toString(16).padStart(2,'0')).join('');
 ok(hash===expected,'SHA-256 · '+path);return JSON.parse(new TextDecoder().decode(buffer))
}


export async function checkPositions(g){
 const bytes=new ArrayBuffer(g.n*32),v=new DataView(bytes);
 for(let i=0;i<g.n;i++){
  v.setBigInt64(8*i,BigInt(g.ids[i]),true);
  for(let j=0;j<3;j++)v.setFloat64(8*(g.n+i*3+j),g.xyz[i][j],true)
 }
 const sum=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
 ok(sum===g.grid,'voxel digest');
}

