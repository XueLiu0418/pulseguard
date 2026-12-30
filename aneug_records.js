import {$,$$,S,F,L,ea,save,csv} from './core.js';
import {frameAt,pointSpeed} from './aneug_paint.js';
import {splitRows,splitText} from './aneug_details.js';
import {points,frames} from './aneug_net.js';
const credits=['AneuG-Flow / Ding et al. / NeurIPS 2025','CC BY-SA 4.0','Sampled and transformed. Synthetic CFD.'];
const rev='2253227047eab52ae5aba79b6b68cad71f368462';
const source=['source','licence','modifications','source_revision'];
const tag=[...credits,rev];
const language=()=>L('CN','EN');
export function matrix(study){
 let rows=[['test_id','fit','train_ids','rmse_m_s','relative_l2_percent','zero_rmse_m_s','weight_sha256',...source]];
 for(let r of Object.values(study.cases)){
  let put=(m,y,h)=>rows.push([r.id,m,r.models[0].training.join('|'),y.rmse,y.relative*100,y.zero_rmse,h,...tag]);
  r.models.forEach(m=>put('seed_'+m.seed,m.scores,m.sha256));
  put('ensemble',r.ensemble,r.models.map(m=>m.sha256).join('|'));put('nearest',r.nearest,'');
  put('zero',{...r.ensemble,rmse:r.ensemble.zero_rmse,relative:1},'')
 }
 return rows
}
export function agTable(study){csv('PulseGuard-AneuG-summary.csv',matrix(study))}
export function phaseRows(record,main,z){
 const a=main.verified.stats;
 return [['test_id','fit','phase_zero_based','phase_percent','relative_inlet','vector_rmse_m_s','nearest_rmse_m_s','zero_rmse_m_s','relative_l2_percent',...source],
  ...a.phase.map((v,j)=>[z.id,z.seed,j,j/frames*100,record.inflow[j],v,record.nearest.phase[j],a.phase_zero[j],100*v/a.phase_zero[j],...tag])]
}
export function pointRows(main,z,t){
 const q=[['test_id','fit','phase_zero_based','phase_percent','sample_one_based','source_index_zero_based','x_mm','y_mm','z_mm','cfd_x_m_s','cfd_y_m_s','cfd_z_m_s','model_x_m_s','model_y_m_s','model_z_m_s','error_norm_m_s',...source]];
 const {ref,prediction,shape:g}=main;
 for(let i=0;i<points;i++){
  const a=frameAt(ref,t,i),b=frameAt(prediction,t,i);
  q.push([z.id,z.seed,t,t/frames*100,i+1,g.orig[i],g.x[3*i],g.x[3*i+1],g.x[3*i+2],...a,...b,Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),...tag])
 }
 return q
}
function renderTable(head,rows){
 return `<div class="scroll"><table><thead><tr>${head.map(s=>'<th>'+ea(s)+'</th>').join('')}</tr></thead><tbody>${rows.map(r=>'<tr>'+r.map(s=>'<td>'+ea(s)+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`
}
export function report(main,z,record,study,label,t,snapshots,lang){
 const q=main.verified.stats,plot=phaseRows(record,main,z).slice(1);
 const lab=L('跨几何泛化实验','Generalization across geometries');
 const seedTable=matrix(study).slice(1).filter(a=>a[0]===z.id).map(a=>[a[1].replace('seed_',L('种子 ','Seed ')).replace('nearest',L('最近点','Nearest')).replace('zero',L('零场','Zero field')).replace('ensemble',L('平均','Ensemble')),F(a[3]*1000,3),F(a[4],3)]);
 const fits=record.models.filter(r=>z.seed==='ensemble'||r.seed===+z.seed);
 const j=z.point;
 const sample=Array.from({length:frames},(_,i)=>{
  let u=frameAt(main.ref,i,j),v=frameAt(main.prediction,i,j);
  return [i+1,F(i/frames*100,2),...u.map(x=>F(x,5)),...v.map(x=>F(x,5)),F(Math.hypot(...u.map((x,k)=>x-v[k])),5)]
 });
 return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PulseGuard · ${lab} · ${ea(z.id)}</title>
 <style>*{box-sizing:border-box}body{max-width:970px;margin:3em auto;padding:0 28px 40px;color:#19273e;font:15px/1.7 system-ui,Arial,'Microsoft YaHei',sans-serif;font-variant-numeric:tabular-nums}h1,h2,p{margin:.65em 0}h1{line-height:1.25}h2{font-size:18px;margin-top:1.6em;break-after:avoid}header{border-bottom:1px solid #bcc9df;padding-bottom:12px}b,a{color:#154880}small,p{color:#475774}code{overflow-wrap:anywhere;font-size:12px}.metrics,.figs{display:flex;gap:14px;flex-wrap:wrap}.metrics>div{padding:12px 18px;background:#edf3fd;border-radius:10px;flex:1 1 172px}.metrics strong{display:block;font-size:21px}.scroll{overflow:auto}table{font-size:13px;border-collapse:collapse;width:100%;text-align:right}th,td{padding:5px;border-bottom:1px solid #dfe5ef;white-space:nowrap}th{color:#253c6e}th:first-child,td:first-child{text-align:left}thead{display:table-header-group}tr,figure{break-inside:avoid}figure{flex:1 1 230px;margin:0;background:${S.dark?'#132030':'#f3f7fc'};color:${S.dark?'#fff':'#19273e'};padding:10px;border-radius:10px}img{width:100%;display:block;max-height:490px;object-fit:contain}.scale{height:6px;max-width:320px;background:linear-gradient(90deg,#193669 0%,#23569f 16%,#3389c3 34%,#7cc2e1 51%,#d7d9e6 65%,#de89a5 79%,#c94566 91%,#921a3d 100%)}@media print{body{margin:0;padding:0;font-size:10pt;-webkit-print-color-adjust:exact;print-color-adjust:exact}table{font-size:8pt}.scroll{overflow:visible}th,td{padding:3px}a{color:inherit}}@page{size:A4;margin:15mm}</style></head><body>
 <header><b>PulseGuard / AneuG-Flow</b><h1>${lab}</h1>${ea(z.id)} · ${ea(label)} · 32,768 ${L('点，80 相','points × 80 phases')}<p>${L('训练几何','Training geometries')} 　${record.models[0].training.join(' · ')}</p></header>
 <p>${L('三例合成 CFD 上的探索性试验。参考速度来自既有数值求解，不代表患者测量或临床准确性。','Exploratory test on three synthetic CFD cases. Reference velocities are simulated. This experiment cannot estimate clinical accuracy.')}</p>
 <div class="metrics"><div>${L('全周期相对 L₂','Cycle relative L₂')}<strong>${F(q.relative*100,3)}%</strong></div>
 <div>${L('全周期矢量误差','Cycle vector RMSE')}<strong>${F(1000*q.rmse,3)} mm/s</strong></div>
 <div>${L('所选时相','Selected phase')}<strong>${F(1000*q.phase[t],3)} mm/s</strong></div></div>
 <h2>${L('当前视图','Selected views')} · ${t+1} / 80 · ${F(100*t/frames,2)}%</h2><div class="figs">${snapshots.map(([name,img])=>`<figure><figcaption>${ea(name)}</figcaption><img alt="${ea(name)}" src="${img}"></figure>`).join('')}</div>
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
export function agExport(k,main,z,r,study,label){
 const base='PulseGuard-AneuG-'+z.id+'-'+z.seed,t=S.t;
 if(k==='ag-phase'){csv(base+'-phases.csv',phaseRows(r,main,z));return}
 if(k==='ag-field'){csv(base+'-frame-'+(t+1)+'.csv',pointRows(main,z,t));return}
 const snapshots=$$('#ag .vessel').map(el=>[el.parentElement.querySelector('.modeltag').textContent.trim(),el.toDataURL('image/png')]);
 save(base+'-'+language()+'.html',report(main,z,r,study,label,t,snapshots,L('zh-CN','en')),'text/html;charset=utf-8')
}
