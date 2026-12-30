import {S,D,F,L,btn,cardTitle,I} from './core.js';
import {label,signed,name,limits} from './paired_labels.js';
import {stabilityNote} from './paired_degrees.js';
import {clinicalText} from './human_qa.js';
const link=(txt,url)=>btn('goto-'+url,txt,'arrow-up-right','tiny');
const ready=()=>D.paired&&!D.paired.quality_control_only;
const deg=(x,showSign=false)=>x==null?'—':(showSign?signed(x):F(x,2))+'°';
export function topFinding(){
 if(!ready())return L('体模中，替换入口波形后速度误差略降，方向误差略升。原始大脑中动脉队列的入口来自其他受试者。','In the phantom, changing the waveform lowered velocity error slightly and raised angular error. The MCA cohort used transferred waveforms.');
 const z=clinicalText();
 return L('目前不能对大脑中动脉患者下结论。两例其他部位的在体实验中，实测入口相对通用入口的瘤腔矢量误差变化为 '+z+'。负值代表误差降低。',
 'For two non-MCA aneurysms, measured minus generic inflow changed sac vector RMSE by '+z+'. Negative values favor measured inflow. The data cannot establish a benefit in the MCA.')
}
function patientCard(id){
 const r=D.paired.cases[id],a=r.experiments.standard.scores.center,m=a.models;
 const delta=(x,y,k)=>m[x][k]==null||m[y][k]==null?null:m[x][k]-m[y][k];
 const rows=['generic','scaled','measured'].map(k=>`<tr><td>${label(k)}</td><td>${F(m[k].rmse_mm_s,2)}</td><td>${deg(m[k].mean_angle_deg)}</td><td>${deg(m[k].angle_at_neck_peak_deg)}</td></tr>`).join('');
 return `<div class="invivo">
 <div class="spread">${cardTitle('scan-line',name(id)+' · '+id)}${link(L('查看在体对照','Inspect MRI'),'paired?case='+id+'&trial=standard')}</div>
 <div class="inmeta">${F(r.mean_q,3)} mL/s　/　${a.n_sac} ${L('个瘤腔体素','sac voxels')}　/　${r.t} ${L('个时相','phases')}</div>
 <div class="scroll"><table><thead><tr><th>${L('入口','Inflow')}</th><th>RMSE · mm/s</th><th>${L('平均夹角','Mean angle')}</th><th>${L('峰值时夹角','At peak flux')}</th></tr></thead>
 <tbody>${rows}</tbody></table></div>
 <div class="inmetrics">${['generic','scaled'].map(k=>`<div><small>${L('实测 − ','Measured − ')+label(k)}</small><b>${signed(delta('measured',k,'rmse_mm_s'))}<i> mm/s</i></b><span>${deg(delta('measured',k,'mean_angle_deg'),true)} ${L('平均夹角','mean angle')}</span></div>`).join('')}</div>
 <p class="fine">${stabilityNote(id)}</p>
 <p class="fine">${L('平均夹角取共同有效的 '+a.common_angles+'/'+a.n_frames+' 帧。实测截面向内通量于第 '+(a.neck_peak+1)+' 帧达峰。','Mean angle uses '+a.common_angles+'/'+a.n_frames+' common frames. Measured section inflow peaked at frame '+(a.neck_peak+1)+'.')}</p>
 </div>`
}
export function patientResults(){
 if(!ready())return '';
 return `<section class="card pad resect">
 <h2 class="reshead"><span>MRI</span>${L('同一次扫描，分开测量入口与瘤腔','Inlet and sac measurements in the same scan')}</h2>
 <p class="resbody">${L('以各自的上游流量为输入。冻结预测后，在留出的下游位置与 MRI 矢量比较。以下取共同体素中心的基准解。三组入口峰值已对齐，等均值组只调整通用波形的幅度。','Each scan supplies its own upstream flow. Predictions were frozen before comparison with MRI at the held-out locations. These are standard solves at common voxel centers. Peak timing is aligned. The matched-mean arm rescales the generic waveform.')}</p>
 <div class="ivocards">${['111','007'].map(patientCard).join('')}</div>
 <p class="resbody">${limits()}</p><div class="row">${link(L('比较七种求解设置','Compare seven settings'),'paired?case=111&trial=standard')}
  ${D.paired.exploratory?link(L('八周期追加计算','Eight-beat follow-up'),'paired?case=007&trial=extended'):''}
 <a class="btn tiny" href="./data/paired/paired_scores.csv" download>${I('download',15)}${L('逐项误差','All scores')}</a>
 <a class="btn tiny" href="./data/paired/contrasts.csv" download>${I('download',15)}${L('配对差值','Contrasts')}</a>
 <a class="btn tiny" href="./data/paired/margin.csv" download>${I('download',15)}${L('参考敏感性','Reference sensitivity')}</a>
 </div></section>`
}
export function physicalResults(){
 if(!D.ptv?.cases?.['111']||!D.ptv.cases['007'])return '';
 return `<section class="card pad resect">
 <h2 class="reshead"><span>PTV</span>${L('同一几何，换一种测量','A second measurement of the same geometry')}</h2>
 <p class="resbody">${L('这里只比较各点的时间平均速度矢量。用严格取样下的基准解，分别在在体 MRI 和实体模型粒子测速中检验换用实测波形后的误差变化。两组入口的平均流量相同。','Compare the time-averaged vectors at matched locations. With mean flow held constant, does measured inflow reduce sac error against both in vivo MRI and particle tracking in the corresponding physical model? The standard four-beat run and strict support are shown.')}</p>
 <div class="ivocards">${['111','007'].map(id=>{
  const g=D.ptv.cases[id],values=['mri','ptv'].map(h=>g.contrasts.find(r=>r.job==='standard'&&r.support==='strict'&&r.baseline==='scaled'&&r.reference===h));
  return `<div class="invivo"><div class="spread">${cardTitle('activity',name(id)+' · '+id)}${link(L('查看两种测量','Inspect both fields'),'ptv?case='+id+'&vs=scaled')}</div>
  <div class="inmeta">${g.indices.strict[0]} ${L('个共同瘤腔点','shared sac positions')}　/　PTV ${g.frames} ${L('帧','frames')}　/　M − S</div>
  <div class="inmetrics">${values.map(r=>`<div><small>${r.reference.toUpperCase()}　·　ΔRMSE</small><b>${signed(r.rmse_difference_mm_s,3)}<i> mm/s</i></b><span>${signed(r.angle_difference_deg,3)}° ${L('射流角误差变化','change in jet angle error')}</span></div>`).join('')}</div>
  <p class="fine">${values[0].rmse_difference_mm_s*values[1].rmse_difference_mm_s<0?L('换参照后，瘤腔平均场的误差排序反转。','The sac error ranking reverses with the reference.'):L('两种参照下瘤腔误差均较低，角误差变化方向不同。','Sac error decreases against both references. The angle changes have opposite signs.')}</p></div>`}).join('')}</div>
 <p class="resbody">${L('这是查看在体结果后追加的探索性分析。实体模型使用原扫描的边界信息，不增加病例数，也不能替代患者复测。','This exploratory analysis followed the in vivo results. The experiments used scan-informed boundaries and contribute neither additional patients nor repeat patient scans.')}</p>
 </section>`
}
export function metrologyResults(){
 const z=D.meter.acquisitions;
 return `<div class="incheck"><div>
 ${cardTitle('activity',L('独立体模的入口测流','Inflow in a second phantom'))}
 <p class="resbody">${L('同一颈内动脉体模设计的三次技术采集。对照设定值 4.5 mL/s。第二套实验根据连通性和流向更正入口位置。','Three technical acquisitions used one ICA phantom design with a nominal 4.5 mL/s. Geometry and flow signs led to a post hoc inlet correction in the second setup.')}</p>
 ${link(L('检查管段、波形和阈值','Review tubes, waves and masks'),'bench?meter')}</div>
 <div>${['17','80','120'].map(k=>{const a=z[k],v=a.means['50'];return `<div class="mline"><span>E${a.setup} / ${a.venc} cm/s</span><div><span style="width:${100*v/D.meter.nominal}%"></span></div><b>${F(v,3)} mL/s</b></div>`}).join('')}
 <p class="fine">${L('50% 阈值，扣除静态背景。右端标记为公开设定值。','50% mask with gel subtraction. The right tick marks the nominal setting.')}</p></div></div>`
}
