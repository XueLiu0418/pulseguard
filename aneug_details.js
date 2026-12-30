import {S,L,btn,F,cardTitle,csv,modal} from './core.js';
import {frameAt} from './aneug_paint.js';
import {points,frames} from './aneug_net.js';
import {seriesDifference} from './vector_reading.js';
const ms=x=>F(x*1e3,2),fraction=x=>x==null?'—':F(x,2)+'%',ang=x=>x==null?'—':F(x,2)+'°';
export const probeCycle=(obj,j)=>seriesDifference(k=>[frameAt(obj.ref,k,j),frameAt(obj.prediction,k,j)],frames);
export const splitText=()=>L('平方矢量误差等于速率差平方加方向项。各项先按点与时相取均值，再开方。方向占比按平方和计算。单点夹角只在两个速度均非零时定义。','Squared vector error equals squared speed difference plus a directional term. We take the square root after averaging each term. Direction shares use sums of squares. A point angle requires two nonzero vectors.');
export function explain(){
 const text=L('u 为 CFD 参照，v 为预测。两者方向相同，误差只来自速率偏差。速率相同但方向相反，矢量差等于两倍速率。','u is CFD and v is the prediction. Aligned vectors differ only in speed. Equal speeds in opposite directions give a vector difference of twice that speed.');
 modal(L('误差怎样分开','Components of error'),`<div class="ag-proof"><p>${text}</p><p class="ag-eq">‖v − u‖² = (‖v‖ − ‖u‖)² + 2(‖v‖ ‖u‖ − v · u)</p><p>${splitText()}</p><p>${L('方向项以速度加权。零向量时方向项为零。总误差为零时不计算占比。两列开方值通过平方和开方还原总误差，不能直接相加。','The direction term is speed-weighted and is zero for a zero vector. Its share is undefined when the total error is zero. Combine the two RMS values in quadrature.')}</p>
 <p>${L('这些量描述合成数值场在采样点的误差。单点夹角与瘤颈通量加权的射流夹角定义不同。','These errors apply to sampled synthetic flow fields. A local vector angle differs from a flux-weighted neck jet angle.')}</p></div>`)
}
export function splitCard(){
 return `<section class="card pad ag-explain">${cardTitle('chart-line',L('速度矢量误差分解','Vector error components'),btn('ag-how',L('计算方法','Method'),'circle-help','tiny'))}
 <div id="agBreak"><p class="ag-small">${L('待推理通过校验后显示。','Waiting for verified inference.')}</p></div>
 <div class="spread"><span class="ag-small">${L('分量列单位均为 mm/s','All RMS values in mm/s')}</span>${btn('ag-parts',L('逐相明细','Phase details'),'download','tiny','data-needs')}</div></section>`
}
export function splitRows(main,j,t){
 const d=main.verified.parts,series=probeCycle(main,j);
 return [[L('当前点','Point')+' #'+(j+1),series.phase[t]],[L('该点全周期','Point, all phases'),series.cycle],[L('当前相全场','Field at phase')+' '+(t+1),d.phase[t]],[L('全场全周期','Full cycle'),d.cycle]]
}
export function splitReadout(main,j,t){
 const a=splitRows(main,j,t),m=a[0][1];
 const headings=[L('位置','Scope'),L('速率项','Speed'),L('方向项','Direction'),L('总误差','Total'),L('方向占比','Direction share')];
 const text=L('速率偏差（预测减参照）','Speed bias (model − CFD)');
 return `<div class="ag-dot-info"><span>${text} <b>${m.gap>0?'+':''}${ms(m.gap)} mm/s</b></span><span>${L('单点夹角','Point angle')} <b>${ang(m.angle)}</b></span></div>
 <div class="ag-scroll"><table><thead><tr>${headings.map(x=>'<th>'+x+'</th>').join('')}</tr></thead><tbody>
 ${a.map(([name,v])=>`<tr><th>${name}</th><td>${ms(v.speed)}</td><td>${ms(v.turn)}</td><td>${ms(v.total)}</td><td><span class="ag-mix">${v.share==null?'':`<i style="--pct:${v.share}%"></i>`}${fraction(v.share)}</span></td></tr>`).join('')}</tbody></table></div>
 <p class="ag-small">${L('蓝色条表示方向项占平方误差的比例。速率项和方向项的平方相加后开方，得到总误差。','Blue marks the direction share of squared error. Combine speed and direction in quadrature to obtain the total.')}</p>`
}
export function diagnosticData(main,z){
 const series=probeCycle(main,z.point),f=main.verified.parts;
 const rows=[['held_id','fit','phase_one_based','sample_one_based','source_index_zero_based','point_speed_bias_m_s','point_angle_deg','point_vector_error_m_s','point_speed_error_m_s','point_direction_error_m_s','point_direction_share_pct','field_vector_rmse_m_s','field_speed_rms_m_s','field_direction_rms_m_s','field_direction_share_pct','dataset','licence','modifications','source_revision']];
 for(let k=0;k<frames;k++){
   const a=series.phase[k],b=f.phase[k];
   rows.push([z.id,z.seed,k+1,z.point+1,main.shape.orig[z.point],a.gap,a.angle??'',a.total,a.speed,a.turn,a.share??'',b.total,b.speed,b.turn,b.share??'','Ding et al. AneuG-Flow (NeurIPS 2025)','CC BY-SA 4.0','Sampling, alignment, inference and vector error decomposition','2253227047eab52ae5aba79b6b68cad71f368462'])
 }
 return rows
}
export function saveDiagnostics(main,z){
 csv('PulseGuard-'+z.id+'-'+z.seed+'-point-'+(z.point+1)+'-error.csv',diagnosticData(main,z))
}


export function vsNearest(report,z,label,ref){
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

