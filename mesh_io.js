import {checkNeck} from './mesh_neck.js';
import {L,parseArray} from './core.js';
import {spacing,ras,det} from './volume.js';
export const arms=['general','measured'],cuts=['distance','binary','extended','hull'];
export const flowLabel=i=>i?L('输入波形','Supplied inflow'):L('通用入口','Generic inflow');
const ok=(b,what='')=>{if(!b)throw Error(L('文件内容或数值校验未通过','File or value check failed')+(what?' · '+what:''))};
const nums=(v,n=3,limit=1e5)=>Array.isArray(v)&&v.length===n&&v.every(u=>Number.isFinite(u)&&Math.abs(u)<limit);
const nInt=(v,limit)=>Number.isInteger(v)&&v>0&&v<=limit;
const vecs=(v,n,k)=>Array.isArray(v)&&v.length===n&&v.every(r=>nums(r,k));
const sha=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const fields=(z,names)=>z&&typeof z==='object'&&Object.keys(z).sort().join(' ')===[...names.split(' ')].sort().join(' ');
const length=a=>a.reduce((p,q)=>p*q,1);
export const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function equalMask(a,b){return a&&b&&a.labels===b.labels&&a.split_last===b.split_last&&same(a.shape,b.shape)&&same(a.affine,b.affine)&&a.planes.every((p,i)=>same(p.center,b.planes[i]?.center)&&same(p.normal,b.planes[i]?.normal))}
export async function sha256(u){
 const h=await crypto.subtle.digest('SHA-256',typeof u==='string'?new TextEncoder().encode(u):u);
 return [...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,'0')).join('')
}
function readBin(s,T,n,cap=24e6){
 ok(typeof s==='string'&&s.length<=cap&&(n===null||s.length===Math.ceil(n*T.BYTES_PER_ELEMENT/3)*4),'bytes');
 const u=parseArray(s,T);ok(n===null||u.length===n,'length');return u
}
export function fromVolume(v,planes,split_last=false){
 let z=v.labels;
 if(v.manual?.some(Boolean))z=z.map((u,i)=>u|(v.manual[i]?4:0));
 let s='';for(let i=0;i<z.length;i+=24576)s+=btoa(String.fromCharCode(...z.subarray(i,i+24576)));
 return {schema:'pg.mask/1',shape:v.dim.slice(),affine:structuredClone(v.affine),labels:s,planes:structuredClone(planes),split_last}
}
export function maskData(o){
 ok(fields(o,'schema shape affine labels planes split_last')&&o.schema==='pg.mask/1'&&typeof o.split_last==='boolean','pg.mask/1');
 ok(nums(o.shape)&&o.shape.every(q=>nInt(q,2048)&&q>1)&&length(o.shape)<=32e6,'shape');
 ok(vecs(o.affine,4,4)&&same(o.affine[3],[0,0,0,1])&&Math.abs(det(o.affine))>1e-9,'RAS');
 ok(Array.isArray(o.planes)&&o.planes.length===3&&o.planes.every(p=>fields(p,'center normal')&&nums(p.center)&&nums(p.normal)&&Math.hypot(...p.normal)>1e-7&&Math.hypot(...p.normal)<1000),'planes');
 const raw=readBin(o.labels,Uint8Array,length(o.shape),44e6);let p=0,s=0,neck=0;
 for(let a of raw){
   if(!a)continue;
   if(a===1||a===5)p++;else if(a===2||a===6)s++;else ok(false,'labels');
   neck+=a>>2
 }
 ok(p>=20&&s>=3&&p+s<=100000,L('请标注血管和瘤囊，前景上限 10 万体素','Label both artery and sac within 100,000 foreground voxels'));
 return {raw,p,s,neck}
}
export const signed=(p,x)=>p.normal.reduce((s,v,i)=>s+v*(x[i]-p.center[i]),0)/Math.hypot(...p.normal);
export function preflight(o,raw){
 const [a,b,c]=o.shape,sp=spacing(o.affine);
 ok(sp.every(x=>x>=.06&&x<=2),L('构网要求每轴间距 0.06–2 mm','Mesh spacing limits are 0.06–2 mm per voxel axis'));
 const index=[],gap=[Infinity,Infinity,Infinity],reach=gap.slice(),nn=[0,0,0];
 for(let k=0;k<raw.length;k++){
  if(!raw[k])continue;
  index.push(k);
  const i=Math.floor(k/b/c),j=Math.floor(k/c)%b,h=k%c,sac=(raw[k]&3)===2;
  if(sac&&(i===0||i===a-1||j===0||j===b-1||h===0||h===c-1))ok(false,L('瘤囊触及裁剪边界','Sac reaches crop boundary'));
  const x=ras(o.affine,[i,j,h]);
  for(const [z,t] of o.planes.entries()){
   const r=signed(t,x);
   reach[z]=Math.min(reach[z],Math.abs(r));
   if(r>0)nn[z]++;
   if(sac)gap[z]=Math.min(gap[z],-r)
  }
 }
 const neck=checkNeck(o,raw,index);
 return gap.map((v,k)=>({gap:v,out:nn[k],near:reach[k],safe:v>.02&&reach[k]<Math.hypot(...sp),neck}))
}
export function samples(str){
 const text=str.trim();if(!text||text.length>2500)throw Error(L('请检查流量采样值','Check the flow samples'));
 const vals=text.split(/[,，;\s]+/);ok(vals.every(s=>/^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(s)),'mL/s');
 return vals.map(Number)
}
export function profile(q,n=1024){
 ok(Array.isArray(q)&&[12,20].includes(q.length)&&q.every(u=>Number.isFinite(u)&&u>0&&u<=20),L('需要 12 或 20 个正值，每个不超过 20 mL/s','12 or 20 positive samples up to 20 mL/s'));
 return Array.from({length:n},(_,i)=>q.reduce((sum,v,j)=>{
   const a=2*Math.PI*(i/n-j/q.length);let w=1;
   for(let k=1;k<=q.length/2;k++)w+=(k===q.length/2?1:2)*Math.cos(k*a);
   return sum+v*w/q.length
 },0))
}
export function validateConfig(c){
 ok(fields(c,'order steps cycles period_ms q_ml_s')&&[1,2].includes(c.order)&&[80,160].includes(c.steps)&&nInt(c.cycles,10)&&c.cycles>=2&&Number.isFinite(c.period_ms)&&c.period_ms>=250&&c.period_ms<=3000,'P1/P2 · 80/160 · 2–10 · 250–3000 ms');
 const line=profile(c.q_ml_s);ok(Math.min(...line)>0&&Math.max(...line)<=22,L('傅里叶重建产生反流或超出 22 mL/s','Fourier reconstruction reverses or exceeds 22 mL/s'));
 return c
}
export function parseQ(text){
 const lines=text.trim().split(/\r?\n/);
 if(lines.length===1)return samples(lines[0]);
 const names=lines[0].trim().toLowerCase().split(/[,\t;]/);
 const i=names.findIndex(k=>['corrected_ml_s','q_ml_s','ml/s','flow_ml_s'].includes(k));
 if(i<0)return samples(text);
 const rows=lines.slice(1).map(v=>v.split(/[,\t;]/));
 if(names.includes('phase_index'))ok(rows.every((r,k)=>Number(r[names.indexOf('phase_index')])===k),'phase_index');
 return samples(rows.map(r=>r[i]).join(' '))
}
const diff=(a,b,tol=2e-6)=>Math.abs(a-b)<=tol*Math.max(1,Math.abs(a),Math.abs(b));
const dot=(a,b)=>a.reduce((x,y,i)=>x+y*b[i],0);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export function angleOf(a,b){return 180*Math.atan2(Math.hypot(...cross(a,b)),dot(a,b))/Math.PI}
export function verifyGeometry(z){
 const a=z.anatomy,v=z.display,n=a.nodes,ports=a.ports;
 ok(nInt(n,30000)&&nInt(a.faces,80000)&&nInt(a.tets,100000)&&nInt(a.sacNodes,n)&&Array.isArray(ports)&&ports.length===(z.mask.split_last?4:3)&&a.volume_mm3>0,'mesh');
 ok(nums(a.neck.center)&&nums(a.neck.normal)&&a.neck.area_mm2>0&&['manual','candidate'].includes(a.neck.source)&&same(z.mask.planes,a.planes),'neck');
 ok(ports.every(t=>t.area_mm2>0&&nInt(t.triangles,a.faces)&&nums(t.center)&&nums(t.normal)&&diff(Math.hypot(...t.normal),1)),'ports');
 const x=readBin(v.x,Float32Array,n*3),tris=readBin(v.f,Uint16Array,a.faces*3),cells=readBin(v.cells,Uint16Array,a.tets*4);
 const port=readBin(v.port_ids,Uint8Array,a.faces),tags=readBin(v.tags,Uint8Array,a.faces),sac=readBin(v.sac,Uint8Array,n);
 ok(x.every(Number.isFinite)&&tris.every(j=>j<n)&&cells.every(j=>j<n)&&sac.every(k=>k<=1)&&vecs(v.centers,4,3),'coordinates');
 const count=ports.map(()=>0),areas=ports.map(()=>0);
 for(let i=0;i<a.faces;i++){
   const k=port[i]-1;ok(k>=0&&k<=ports.length&&tags[i]===(k===ports.length?4:Math.min(3,k+1)),'port index');
   if(k===ports.length)continue;
   const verts=[0,1,2].map(j=>3*tris[3*i+j]);
   const sub=j=>[0,1,2].map(h=>x[verts[j]+h]-x[verts[0]+h]);
   const area=cross(sub(1),sub(2));
   ok(dot(area,ports[k].normal)>-1e-6,'surface normal');
   count[k]++;areas[k]+=Math.hypot(...area)/2
 }
 ok(ports.every((p,i)=>p.triangles===count[i]&&diff(p.area_mm2,areas[i],.001)),'port area');
 for(let k of cuts){
  const t=z.topology[k],s=v.sections[k];
  ok(nInt(t.section.triangles,400000)&&diff(t.area_mm2,s.area)&&s.area>0&&nums(s.center),'section');
  ok(readBin(s.pts,Float32Array,t.section.triangles*9).every(Number.isFinite)&&readBin(s.rim,Float32Array,null).every(Number.isFinite),'section points')
 }
 const t=z.topology.distance,w=t.cv,h=t.section;
 const can=ports.every((_,i)=>t.boundary_mm2[i+1]<1e-7)&&h.components===1&&h.rim_components===1&&w.components===1&&[w.open_edges,w.nonmanifold_edges,h.bad_rim_nodes,h.nonmanifold_edges].every(v=>v===0);
 ok(can===z.ready,'closure');
 return {x,tris,cells,port,sac}
}
export function verifyField(z,geo){
 const c=validateConfig(z.config),n=z.anatomy.nodes,m=z.anatomy.ports.length;
 const v=z.report,a=v.angles;
 ok(v.order===c.order&&[z.model_sha256,z.java_sha256,z.table_sha256].every(sha)&&z.ready,'solver');
 if('quadratic_sha256' in z)ok(c.order===2&&sha(z.quadratic_sha256),'P2');
 const uv=[],pressure=[],peaks=[];
 for(let arm of arms){
  const f=v[arm],t=z.traces[arm];
  ok(sha(f.solution_sha256)&&vecs(f.q,20,m)&&vecs(f.port_flow_ml_s,20,m)&&nums(f.mass_pct,20)&&nums(f.global_wall,20)&&f.port_err_ml_s<2e-5&&f.probe_err_m_s<1e-5,'COMSOL');
  ok(f.q.every((p,j)=>p[0]>0&&p.every((q,k)=>Math.abs(q-f.port_flow_ml_s[j][k])<2e-5)&&diff(100*Math.abs(p.slice(1).reduce((a,b)=>a-b,p[0]))/p[0],f.mass_pct[j])),'mass');
  for(let k of cuts){
   const s=f[k];
   ok(vecs(s.jet,20,3)&&['qin','qout','net','fraction'].every(r=>nums(s[r],20,1e8))&&nums(a[k],20),'jet');
   ok(s.qin.every((u,j)=>u>0&&diff(u-s.qout[j],s.net[j])&&diff(100*Math.abs(s.net[j])/u,s.fraction[j])&&diff(a[k][j],angleOf(v.general[k].jet[j],v.measured[k].jet[j]))),'integral');
   ok(diff(s.mean_fraction,s.fraction.reduce((p,q)=>p+q,0)/20)&&diff(s.mean_in,s.qin.reduce((p,q)=>p+q,0)/20),'20 phases')
  }
  const u=readBin(z.velocity[arm],Float32Array,n*60),p=readBin(z.pressure[arm],Float32Array,n*20);
  ok(u.every(Number.isFinite)&&p.every(Number.isFinite),'velocity / pressure');uv.push(u);pressure.push(p);
  ok(t.scale>0&&nums(t.center)&&nums(t.counts,20)&&nums(t.speed_scale,20)&&t.lines.length===20&&nums(t.max,20),'streamlines');
  let peak=0;for(let i=0;i<u.length;i+=3)peak=Math.max(peak,Math.hypot(u[i],u[i+1],u[i+2]));
  peaks.push(peak,...t.max);
  for(let j=0;j<20;j++){
    const bin=readBin(t.lines[j],Int16Array,null,650000);
    ok(bin.length%4===0&&bin.at(-1)===-1&&t.speed_scale[j]>0,'streamline frame');
    let count=0;for(let k=3;k<bin.length;k+=4)if(bin[k]===-1)count++;
    ok(count===Math.max(1,t.counts[j]),'streamline count')
  }
 }
 return {...geo,uv,pressure,limit:Math.max(.05,Math.ceil(10*Math.max(...peaks))/10)}
}
export async function readExchange(input,expected=''){
 const text=typeof input==='string'?input:new TextDecoder('utf-8',{fatal:true}).decode(input);
 ok(text.length<=150*1024**2,'150 MiB');
 if(expected)ok(sha(expected)&&expected===await sha256(text),'SHA-256');
 const z=JSON.parse(text);
 if(z?.schema==='pg.mask/1')return {mask:z,...maskData(z)};
 if(z?.schema==='pg.solve/1'){
  const {schema,mask,mesh_sha256,confirmed,...config}=z;
  ok(confirmed===true&&sha(mesh_sha256),'Mesh digest');
  return {mask,...maskData(mask),config:validateConfig(config),target:mesh_sha256}
 }
 ok(['pg.mesh/1','pg.field/1'].includes(z?.schema)&&sha(z.mesh_sha256)&&sha(z.mask_sha256)&&sha(z.content_sha256),'PulseGuard');
 const j=text.lastIndexOf(',"content_sha256":"');
 ok(j>0&&text.endsWith(',"content_sha256":"'+z.content_sha256+'"}')&&await sha256(text.slice(0,j)+'}')===z.content_sha256,'SHA-256');
 const mask=z.mask,meta=maskData(mask);
 ok(await sha256(meta.raw)===z.mask_sha256,'Mask digest');
 const geo=verifyGeometry(z);
 const view=z.schema==='pg.field/1'?verifyField(z,geo):geo;
 return {base:z,mask,...meta,config:z.config,view,text,fileSHA:expected||await sha256(text)}
}
export function portPoint(g,index){
 const a=g.x;return [a[3*index],a[3*index+1],a[3*index+2]]
}
export function nearestVertex(g,xyz){
 let id=0,r=Infinity;
 for(let j=0;j<g.x.length;j+=3){
  const d=(g.x[j]-xyz[0])**2+(g.x[j+1]-xyz[1])**2+(g.x[j+2]-xyz[2])**2;
  if(d<r){r=d;id=j/3}
 }
 return id
}
