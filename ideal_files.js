import {F,L,S,avg,maxi,save,csv,toast,ea} from './core.js';
import {showScenes} from './ideal_case.js';
const name=i=>i?'supplied':'generic';
const role=i=>i?L('输入波形','Supplied inflow'):L('通用波形','Generic inflow');
const unit=L;
export function tableRows(d){
 const rows=[['arm','phase_pct','ms','integrated_inlet_ml_s','sac_p95_m_s','sac_max_m_s','inclination_deg','neck_imbalance_pct','jet_u_m_s','jet_v_m_s','jet_w_m_s','target_inlet_ml_s','outlet1_ml_s','outlet2_ml_s','port_mismatch_pct','inlet_deviation_pct','cycle_difference_pct','mean_gauge_pressure_sac_vertices_Pa','between_arms_deg','network_vector_rmse_m_s','network_jet_error_deg','matched_sac_vertices','reference_sac_vertices','neck_samples','field_sha256']];
 d.a.fields.forEach((q,j)=>q.rows.forEach((r,t)=>{
  const scores=d.errors[j][t];
  rows.push([name(j),...r,d.a.requested[j][t],...q.outflows[t],q.mass[t],q.profile[t],q.periodic,d.fields[j].pressure[t],d.angle[t],scores.rmse,scores.jet,d.a.match.length,d.a.frozen_sac,800,d.hash])
 }));
 return rows
}
export function vtk(d,t){
 const {x,cells,mask}=d.geo,{nodes:n,tets:m}=d.a;
 const out=['# vtk DataFile Version 3.0','PulseGuard PG-01, mm, m/s, Pa, phase '+5*t+'%, double inflow','ASCII','DATASET UNSTRUCTURED_GRID','POINTS '+n+' float'];
 for(let i=0;i<n;i++)out.push(x.subarray(i*3,i*3+3).join(' '));
 out.push('CELLS '+m+' '+5*m);for(let i=0;i<m;i++)out.push('4 '+cells.subarray(4*i,4*i+4).join(' '));
 out.push('CELL_TYPES '+m,'10\n'.repeat(m).trim(),'POINT_DATA '+n,'SCALARS sac unsigned_char 1','LOOKUP_TABLE default',mask.join('\n'));
 d.fields.forEach((f,j)=>{
  const a=t*f.count;
  out.push('VECTORS velocity_'+name(j)+'_m_s float');
  for(let k=0;k<n;k++)out.push(f.uv.subarray(3*(a+k),3*(a+k)+3).join(' '));
  out.push('SCALARS pressure_'+name(j)+'_Pa float 1','LOOKUP_TABLE default',f.p.subarray(a,a+n).join('\n'))
 });
 return out.join('\n')+'\n'
}
export function vectors(d){
 const {x,neck,mask}=d.geo,n=d.a.nodes;
 const b=['\uFEFFarm,phase_pct,region,index_in_region,x_mm,y_mm,z_mm,u_m_s,v_m_s,w_m_s,pressure_Pa\r\n'];
 d.fields.forEach((f,j)=>{
  for(let t=0;t<20;t++){
   const rows=[];
   for(let i=0;i<f.count;i++){
    const id=i<n?i:i-n,q=i<n?x:neck,k=3*id,a=t*f.count+i;
    rows.push([name(j),t*5,i<n?(mask[i]?'sac':'vessel'):'neck',id,q[k],q[k+1],q[k+2],f.uv[3*a],f.uv[3*a+1],f.uv[3*a+2],f.p[a]].join(','))
   }
   b.push(rows.join('\r\n')+'\r\n')
  }
 });
 return new Blob(b,{type:'text/csv;charset=utf-8'})
}
const css=`*{box-sizing:border-box}body{color:#17304b;font:15px/1.58 "Segoe UI","Microsoft Yahei",sans-serif;background:#eaf2f5;margin:0}main{margin:auto;max-width:1080px;padding:32px}article,header{background:white;margin-bottom:20px;padding:30px;border-radius:17px;break-inside:avoid}h1{font-size:30px;line-height:1.27;letter-spacing:-.6px}h2{font-size:21px;margin:0 0 12px}b,small{color:#15558e}a{color:#14627e}code{overflow-wrap:anywhere}nav{display:flex;gap:12px;flex-wrap:wrap}figure{margin:0;padding:8px}figcaption{margin:4px;text-align:center}img{width:100%;border-radius:10px;background:#f4f8fb}section{display:grid;grid-template-columns:1fr 1fr;gap:5px}.scroll{overflow:auto}table{width:100%;border-collapse:collapse;font-size:13px;font-variant-numeric:tabular-nums}td,th{text-align:right;padding:7px;border-bottom:1px solid #d2e2e6}th{font-weight:550;color:#315369}td:first-child,th:first-child{text-align:left}footer{font-size:12px;color:#526479}@media(max-width:640px){section{grid-template-columns:1fr}header,article,main{padding:14px}h1{font-size:24px}}@media print{body,main{background:white;font-size:11px;margin:0;padding:0}header,article{padding:8px;margin:0}table{font-size:10px}th,td{padding:3px}nav{display:none}section{grid-template-columns:1fr 1fr}.scroll{overflow:visible}}`;
const grid=(h,rows)=>'<div class="scroll"><table><thead><tr>'+h.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
export function report(m,png){
 const d=m.cfd,ns=d.a.match.length,k=maxi(d.angle),arms=[0,1],source=({original:L('原始仿真','Original run'),roi20:L('20% 阈值复算','20% threshold run'),local:L('本机求解','Local solve')})[d.name]||L('导入场','Imported field');
 const alarm=arms.map(i=>{
  const q=d.a.fields[i],v=[Math.max(...q.mass),Math.max(...q.profile),q.periodic,Math.max(...q.rows.map(r=>r[6]))];
  return [role(i),...v.map(a=>F(a,3)),v.slice(0,3).some(a=>a>=1)||v[3]>=5?L('复核','Review'):L('阈值内','Within limits')]
 });
 const title=L('理想分叉瘤的射流对照','Jet comparison in an idealized bifurcation');
 return `<!doctype html><html lang="${L('zh-CN','en')}"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>PG-01 · ${title}</title><style>${css}${S.dark?'img{background:#0e182a}':''}</style><body><main><header><b>PulseGuard  /  PG-01  ·  ${source}</b><h1>${title}</h1>
 <p>${L('两种入口的仿真射流平均夹角','Mean angle between the simulated jets')} <b>${F(avg(d.angle),3)}°</b> · ${L('最大夹角','Maximum')} <b>${F(d.angle[k],3)}°</b> (${k*5}%)</p>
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
export async function output(k,m,api){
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
  save(id+'-'+m.used+'-'+L('CN','EN')+'.html',report(m,png),'text/html;charset=utf-8')
 }finally{c.remove()}
}

