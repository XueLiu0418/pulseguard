import {assess} from './operator.js';
import {pgWave} from './network.js';
import {digest} from './language.js';
const ok=(cond,code)=>{if(!cond)throw Error(code)};
const isHash=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const num=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
const same=(a,b,t)=>Array.isArray(a)&&a.length===b.length&&b.every((v,j)=>Number.isFinite(a[j])&&Math.abs(a[j]-v)<t);
export const sameInput=(a,b)=>same(a,b,1e-9);
export function jobFor(m,q){
 const dense=pgWave(q,1024);ok(Math.min(...dense)>0&&Math.max(...dense)<=5,'wave');
 return {schema:'pulseguard.inlet/1',id:m.id,mesh_sha256:m.mesh_sha256,period_ms:896,q_ml_s:q.slice()}
}
export async function openPacket(buffer,m,a,expected=null,seal=null){
 ok(buffer instanceof ArrayBuffer&&buffer.byteLength<10*1024*1024,'size');
 const hash=await digest(buffer);
 if(seal)ok(hash===seal,'SHA-256');
 const z=JSON.parse(new TextDecoder().decode(buffer)),j=z.job;
 ok(z.schema==='pulseguard.comsol/1'&&j?.schema==='pulseguard.inlet/1'&&z.clinical_use===false&&z.version==='COMSOL 6.2 / P1-P1 / 2 x 80','version');
 ok(j.mesh_sha256===m.mesh_sha256&&j.id===m.id&&z.points===m.n,'mesh');
 ok(z.period_ms===896&&j.period_ms===896&&z.phase_count===20&&z.units?.[0]==='m/s'&&z.units[1]==='Pa','units');
 const job=jobFor(m,j.q_ml_s);
 if(expected)ok(sameInput(j.q_ml_s,expected),'wave');
 ok(same(z.requested_ml_s,pgWave(j.q_ml_s),1e-7),'wave');
 ok(z.qc?.verified_mesh===true&&[z.solver_sha256,z.source_sha256,z.field_sha256].every(isHash),'audit');
 for(const k of ['peak_port_pct','peak_attached_pct','cycle_endpoint_pct','peak_profile_pct','independent_probe_max_m_s','port_recheck_ml_s'])ok(num(z.qc[k],0,1e7),'audit');
 ok(z.qc.independent_probe_max_m_s<1e-5&&z.qc.port_recheck_ml_s<2e-5,'audit');
 ok(typeof z.field_base64==='string'&&z.field_base64.length===4*Math.ceil(m.n*320/3),'size');
 const bytes=Uint8Array.from(atob(z.field_base64),x=>x.charCodeAt(0));
 ok(bytes.length===m.n*320&&await digest(bytes)===z.field_sha256,'SHA-256');
 const values=new Float32Array(bytes.buffer),uv=values.subarray(0,60*m.n),p=values.subarray(60*m.n);
 ok(uv.every(v=>num(v,-50,50))&&p.every(v=>num(v,-1e7,1e7)),'range');
 const ref=assess(m,a,{uv});
 for(const [t,row] of ref.rows.entries()){
   ok(same(z.jet?.[t],row.jet,1e-5)&&num(z.net_ml_s?.[t],row.net-2e-5,row.net+2e-5)&&num(z.residual_pct?.[t],row.residual-.005,row.residual+.005),'surface');
   ok(same(z.integrated_ml_s?.[t],[row.inlet,...row.ports.slice(1)],3e-5),'ports')
 }
 const high=Math.max(...ref.rows.map(r=>r.residual));ok(Math.abs(high-z.qc.peak_attached_pct)<.005,'surface');
 return {p,uv,job,buffer,meta:{hash,solver:z.solver_sha256,field:z.field_sha256,source:z.source_sha256,qc:z.qc,seal:seal||null}}
}

