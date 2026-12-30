import {$,$$,S,D,L,F,I,ea,parseArray,data,canvas,title,btn,cardTitle,link,flag,group,avg} from './core.js';
import {evidence,notice,dependencies} from './evidence.js';
import {physicalResults,patientResults,metrologyResults,topFinding} from './paired_results.js';
import {switchAnatomy} from './study.js';
import {bindCross,crossed,setCrossMetric} from './reference.js';
import {runs} from './release.js';
const X={mesh:'F',phase:3,ref:'p2',phi:0,theta:0,mode:'both',group:'all',fold:'scaled',inflow:'mean',roster:'sub-08',figure:1};
let points;
export async function setup(){
 await Promise.all([evidence(dependencies('results')),...['mca','results','donors','p2_dt','p2_long','p1'].map(x=>data(x))]);
 if(!points){
   const x=parseArray(D.mca.x),s=parseArray(D.mca.sac,Uint8Array);
   const center=Array.from({length:3},(_,k)=>avg(Array.from(x).filter((_,j)=>j%3===k)));
   points=Array.from(s,(v,i)=>[x[3*i]-center[0],x[3*i+1]-center[1],x[3*i+2]-center[2],v]);
 }
}
const down=(txt,name)=>'<a class="btn tiny" download href="./data/'+name+'">'+I('download',14)+txt+'</a>';
const jump=(name,key,g='arrow-right')=>btn('goto-'+key,name,g,'tiny');
const sign=(x,k=3)=>(x>0?'+':'')+F(x,k);
const head=(n,t)=>'<h2 class="reshead"><span>'+n+'</span>'+t+'</h2>';
const body=t=>'<p class="resbody">'+t+'</p>';
function hero(){
 return `<section class="rintro"><div class="rtext"><div class="rcap">PULSEGUARD　/　${L('研究结果','STUDY RESULTS')}</div>
 <h1>${L('加入上游 MRI，<br>射流预测会更准吗？','Does upstream MRI improve predictions of the aneurysm jet?')}</h1>
 <p>${topFinding()}</p>
 <div class="row">${jump(L('查看在体对照','Inspect in vivo MRI'),'paired','scan-line')}${jump(L('实体体模','Phantom'),'bench','activity')}${jump(L('探索流场','Explore the flow'),'flow','wind')}</div></div>
 <div class="rvisual"><canvas tabindex="0" id="rcloud" aria-label="${L('拖动或使用方向键旋转 023 血管点云','Drag or use arrows to rotate vascular points for case 023')}"></canvas><span>SUB-023　/　${F(points.length,0)} ${L('个网格顶点','mesh vertices')}</span><small>${I('move',14)} ${L('拖动旋转','Drag to rotate')}</small></div></section>`
}
function timing(){
 const rows=D.results.phase.filter(x=>x.mesh===X.mesh);
 return `<section class="card pad resect">${head('01',L('一个实验里的两种入口','Two inlets in one experiment'))}
 ${body(L('7.92 秒是放大的颈内动脉体模周期。两条入口已对齐流量均值和峰值时相，比较的是波形形状。流量来自近端 21 个切面，评价使用未参与输入的 151,870 个远端位置。','The enlarged ICA phantom used a 7.92 s period. Both waveforms share a mean and peak time estimated from 21 upstream slices. We compared their remaining shape using 151,870 held-out distal locations.'))}
 <div class="rpair"><div class="rtiming"><div class="spread">${cardTitle('clock-3',L('时间对齐敏感性','Sensitivity to timing'))}${group('rmesh',[['M','M'],['F','F']],X.mesh,L('网格','Mesh'),'small')}</div>
 <div id="rvalues" aria-live="polite"></div>
 <div class="rplot"><canvas id="rtime" aria-label="${L('时间偏移下的误差差值','Error differences under time offsets')}"></canvas></div>
 <div class="rslider"><span>−1</span><input aria-label="${L('统一偏移帧数','Common offset in frames')}" type="range" min="0" max="6" step="1" value="${X.phase}" id="rslider"><span>+1</span>${btn('rzero',L('复位','Reset'),'rotate-ccw','tiny')}</div>
 <p class="fine">${L('MRI 减通用，负值有利于 MRI。两组预测同步平移，分数帧作线性插值。零帧为主分析。','MRI minus generic. Negative values favour MRI. Both predictions move together, with linear interpolation between frames. Zero is the primary analysis.')}</p></div>
 <div class="rtable">${cardTitle('table',L('入口与数值设置','Inflow and solver settings'))}
 <div class="scroll"><table><thead><tr><th>${L('设置','Setting')} · ${X.mesh}</th><th>Δ mm/s</th><th>Δ °</th></tr></thead>
 <tbody>${D.results.stress.filter(q=>q.model===X.mesh).map(q=>'<tr><td>'+({pair:L('抛物线 · 7.92 s','Parabolic · 7.92 s'),uniform:L('均匀 · 7.92 s','Uniform · 7.92 s'),period:L('抛物线 · 8.25 s','Parabolic · 8.25 s'),spatial:L('MRI 空间剖面','MRI profile'),meter:L('流量计均值','Meter mean'),halfdt:L('每拍 256 步','256 steps / beat')})[q.trial]+'</td><td>'+sign(q.dv)+'</td><td>'+sign(q.da)+'</td></tr>').join('')}</tbody></table></div>
 ${body(L('网格 F 比 M 更密。以 F 为例，两条入口下远端速度的均方根误差都约为 41 mm/s，差值对帧对齐敏感。角度在 x = 32.1 mm 切面测量。','F has finer sampling than M. Distal vector RMSE on F is about 41 mm/s for either waveform. The small difference is sensitive to registration. Angles use the plane at x = 32.1 mm.'))}
 ${body(L('8.25 秒是流量计记录窗。除注明外，按 7.92 秒、每拍 128 步求解。各行给出实测波形减通用波形的误差差值。','8.25 s is the meter recording window. The default is 128 steps over 7.92 s. Each row gives the MRI-minus-generic change in error.'))}
 <div class="row">${down(L('逐项对照','Contrast table'),'tests/bench_summary.csv')}${down(L('时间偏移','Offsets'),'tests/phase_sensitivity.csv')}${down(L('截面分量','Section support'),'tests/components.csv')}</div></div></div>${D.meter?metrologyResults():''}</section>`
}
function duration(){
 const cycles=D.results.cycles.filter(z=>z.trace==='general'&&z.cycle>1);
 const row=(label,k,unit)=>'<tr><td>'+label+'</td>'+cycles.map(q=>'<td>'+F(q[k],2)+unit+'</td>').join('')+'</tr>';
 return `<section class="card pad resect">${head('02',L('同一血管的截面与周期','Section and run length on the same vessel'))}
 ${body(L('023 例通用入口下，速度二阶解的贴壁残差较小，但周期首尾速度差仍反复变化。各周期使用相同网格、11.2 ms 步长和 20 个求值时相。','In case 023 under generic inflow, the attached residual stays low while the endpoint mismatch fluctuates. The P2 runs use one mesh, 11.2 ms steps and 20 phases per beat.'))}
 <div class="scroll"><table><thead><tr><th>${L('周期','Beat')}</th>${cycles.map(z=>'<th>'+z.cycle+'</th>').join('')}</tr></thead><tbody>
 ${row(L('首尾速度差','Endpoints'),'endpoint_pct','%')}${row(L('平均贴壁残差','Attached residual'),'mean_residual_pct','%')}${row(L('两入口平均夹角','Angle across inlets'),'between_traces_deg','°')}</tbody></table></div>
 <div class="row gap">${btn('ropen',L('打开第 8 周期','Open beat 8'),'wind','tiny','data-v="p2_eight"')}${btn('counter',L('为什么会漏流','Why flow is missed'),'slice','tiny')}${jump(L('40 处病变','40 lesions'),'cohort')}${down(L('完整周期数据','Beat history'),'tests/periods.csv')}${down(L('数值敏感性','Numerical tests'),'tests/contrasts.csv')}</div></section>`
}
const modelNames=()=>({Oseen_Oseen:L('Oseen 基线','Oseen baseline'),Oseen_data:L('Oseen + 数据','Oseen + data'),Oseen_weak:L('Oseen + 物理','Oseen + physics'),Stokes_Stokes:L('Stokes 基线','Stokes baseline'),Stokes_data:L('Stokes + 数据','Stokes + data'),Stokes_weak:L('Stokes + 物理','Stokes + physics'),P1:L('P1 仿真','P1 simulation')});
function method(){
 const names=modelNames();
 const result=D.results.models,max=270;
 return `<section class="card pad resect">${head('03',L('换一个仿真参照，模型怎么变？','What changes with the simulation reference?'))}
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
   return `<tr><td>${j?'':btn('rgeom',id,'wind','tiny','data-v="'+id+'"')}</td><td>${lab}</td><td>${F(a.sac_rmse_mm_s,2)} → ${F(b.sac_rmse_mm_s,2)}</td><td style="color:${out(diff)}">${sign(diff,2)}</td><td>${F(a.jet_error_deg,2)} → ${F(b.jet_error_deg,2)}</td><td style="color:${out(dir)}">${sign(dir,2)}</td></tr>`
 })).join('');
 const elapsed=Object.entries(d.timing.geometry);
 const range=elapsed.map(([,v])=>v.model[1]);
 return `<section class="card pad resect">${head('04',L('同一组预测，两套仿真参照','Two references for the same predictions'))}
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
 const methods={scaled:L('逐相比例缩放','Phase-wise scaling'),generic:L('通用输入','Generic input'),oseen:L('Oseen 基线','Oseen baseline'),data:L('监督学习','Data only'),generic_p1:L('通用输入的 P1 解','Generic P1 solution')};
 const r=D.donors.rows.filter(q=>q.eligible);
 const table=z.all?['sac_rmse_mm_s','jet_error_deg'].map((key,k)=>{
   const q=z[X.group][X.mode][key],v=q.weak_minus_scaled;
   return `<tr><td>${k?L('角度 (°)','Angle (°)'):L('速度 (mm/s)','Velocity (mm/s)')}</td><td>${F(q.weak.mean,3)}</td><td>${F(q.scaled.mean,3)}</td><td>${sign(v.mean)}</td><td>${v.ci?v.ci.map(w=>F(w,3)).join(' … '):'—'}</td><td>${v.lower} / ${v.n}</td></tr>`
 }).join(''):'';
 return `<section class="card pad resect">${head(D.results.factorial?'06':'05',L('换用另一位志愿者的波形','Testing another volunteer’s waveform'))}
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
 if(D.paired&&!D.paired.quality_control_only){figures.splice(6,0,['Fig7','在体测量','In vivo MRI']);figures.push(['S6Fig','在体敏感性','In vivo sensitivity'],['S7Fig','粒子测速','Particle tracking'])}
 return `<section class="card pad resect">${head(D.results.factorial?'07':'06',L('图表与方法来源','Figures and methods'))}<div class="rfigs">${figures.map(([n,zh,en],j)=>`<a href="./data/fig/${S.en?'en':'zh'}/${n}.pdf" target="_blank" rel="noopener"><img loading="lazy" alt="${L(zh,en)}" src="./data/fig/${S.en?'en':'zh'}/${n}.png"><span>${n.startsWith('Fig')?'0'+n.slice(3):n.slice(0,-3)}　${L(zh,en)} ${I('arrow-up-right',14)}</span></a>`).join('')}</div>
 <details class="rrefs"><summary>${L('方法与数据引用','Methods and data sources')} · ${refs.length}</summary>
 <ol>${refs.map(z=>`<li>${link(z.url,z.title)}<div>${ea(z.citeauthors)} · ${ea(z.source)} · ${ea(z.year)}</div></li>`).join('')}</ol></details></section>`
}
export function shell(){
 return notice('results')+'<article class="rstudy">'+hero()+patientResults()+physicalResults()+timing()+duration()+method()+transfer()+crossed()+additional()+reading()+'</article>'
}
function cloud(){
 const el=$('#rcloud'),cv=el&&canvas(el);if(!cv)return;
 const {g,w,h}=cv;
 const t=X.phi,k=X.theta,c=Math.cos(t),s=Math.sin(t),p=Math.cos(k),q=Math.sin(k);
 const v=points.map(([x,y,z,r])=>{
    const i=x*.145+y*.531-z*.835,j=x*-.05+y*.84+z*.54,l=.988*x-.037*y+.15*z;
    const a=c*i+s*l,b=-s*i+c*l;
    return [a,p*j-q*b,p*b+q*j,r]
 }).sort((a,b)=>a[2]-b[2]);
 const coord=k=>{let a=v.map(o=>o[k]);return [Math.min(...a),Math.max(...a)]},[x0,x1]=coord(0),[y0,y1]=coord(1),[z0,z1]=coord(2);
 const at=Math.min(.88*w/(x1-x0),.84*h/(y1-y0));
 g.save();g.globalCompositeOperation='lighter';
 for(const [x,y,z,f] of v){
  const pos=(z-z0)/(z1-z0),r=(.45+.85*pos)*Math.max(.8,Math.min(1.5,w/375));
  g.fillStyle=f?'rgba(185,72,111,'+(.37+.52*pos)+')':'rgba(88,201,243,'+(.18+.58*pos)+')';
  g.beginPath();g.arc(w*.5+(x-(x0+x1)*.5)*at,h*.5-(y-(y0+y1)*.5)*at,r,0,2*Math.PI);g.fill()
 }
 g.restore()
}
function timingPlot(){
 const rows=D.results.phase.filter(q=>q.mesh===X.mesh),selected=rows[X.phase];
 const met=(label,t,u)=>'<div><small>'+label+'</small><strong>'+t+'</strong> '+u+'</div>';
 $('#rvalues').innerHTML=met(L('时间偏移','Offset'),sign(selected.offset_frames,2),L('帧','frames'))+met('Δ RMSE',sign(selected.vector_mm_s),'mm/s')+met(L('Δ 夹角','Δ angle'),sign(selected['angle_32.1']),'°');
 const el=$('#rtime'),cv=canvas(el);if(!cv)return;const {g,w,h}=cv;
 const css=getComputedStyle(el),col=x=>css.getPropertyValue(x).trim(),r=45,span=w-r-14;
 const x=j=>r+span*(rows[j].offset_frames+1)/2;
 g.font='11px Segoe UI, Microsoft YaHei, sans-serif';
 for(let [n,metric,name] of [[0,'vector_mm_s','--brand'],[1,'angle_32.1','--teal']]){
  const top=n*(h-23)/2+12,H=(h-23)/2-24,range=n?[.065,-.015]:[.03,-.08];
  const y=v=>top+H*(range[0]-v)/(range[0]-range[1]);
  g.strokeStyle=col('--line');g.lineWidth=1;
  g.textAlign='right';g.fillStyle=col('--muted');
  for(let val of (n?[.06,0]:[0,-.08])){
    g.beginPath();g.strokeStyle=col(val?'--line':'--muted');g.lineWidth=val?.8:1.2;g.moveTo(r,y(val));g.lineTo(w-12,y(val));g.stroke();
    g.fillText(val?F(val,2):'0',r-8,y(val)+3)
  }
  g.textAlign='center';g.fillStyle=col(name);g.fillText(n?'°':'mm/s',r*.38,top+(n?H*.42:1));
  g.strokeStyle=col('--muted');g.setLineDash([3,4]);g.beginPath();g.moveTo(x(X.phase),top-3);g.lineTo(x(X.phase),top+H+4);g.stroke();g.setLineDash([]);
  g.strokeStyle=g.fillStyle=col(name);g.beginPath();g.lineWidth=2;
  rows.forEach((q,j)=>g[j?'lineTo':'moveTo'](x(j),y(q[metric])));g.stroke();
  rows.forEach((q,j)=>{
     const a=x(j),b=y(q[metric]),d=X.phase===j?5:3.45;
     g.beginPath();if(n===0)g.arc(a,b,d,0,2*Math.PI);else g.rect(a-d,b-d,d*2,d*2);g.fill();
     g.strokeStyle=col('--card');g.lineWidth=1;g.stroke();
     if(n){g.save();g.fillStyle=col('--soft');g.fillText(String(q.offset_frames),x(j),h-4);g.restore()}
  })
 }
}
export function draw(){if(!$('#rcloud'))return;cloud();timingPlot()}
export function bind(){
 bindCross();
 const el=$('#rcloud');let drag=null;
 el.onpointerdown=e=>{drag=[e.clientX,e.clientY];el.setPointerCapture(e.pointerId)};
 el.onlostpointercapture=()=>drag=null;
 el.onpointermove=e=>{if(!drag)return;X.phi+=(e.clientX-drag[0])*.009;X.theta+=(e.clientY-drag[1])*.009;drag=[e.clientX,e.clientY];cloud()};
 el.onkeydown=e=>{let k=e.key;if(/^Arrow/.test(k)){e.preventDefault();X.phi+=(+(k==='ArrowRight')-(k==='ArrowLeft'))*.15;X.theta+=(+(k==='ArrowDown')-(k==='ArrowUp'))*.15;cloud()}};
 $('#rslider').oninput=e=>{X.phase=+e.target.value;timingPlot()};
 $('#rtime').onclick=e=>{const b=e.target.getBoundingClientRect();X.phase=[-1,-.5,-.25,0,.25,.5,1].map(x=>Math.abs(x-((e.clientX-b.left-45)*2/(b.width-59)-1))).reduce((best,q,i,a)=>q<a[best]?i:best,0);$('#rslider').value=X.phase;timingPlot()};
 $('#r-donor').onchange=e=>X.roster=e.target.value
}
export async function action(k,v,el,api){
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


export function agentReading(){
 const p=D.results.phase.filter(x=>x.mesh===X.mesh)[X.phase];
 const metrics=[[L('时间偏移','Time offset'),sign(p.offset_frames,2)+L(' 帧',' frames')],['Δ RMSE',sign(p.vector_mm_s)+' mm/s'],[L('Δ 平均夹角','Δ mean angle'),sign(p['angle_32.1'])+'°']];
 return {title:'DRUM · '+X.mesh+' · 32.1 mm',metrics,refs:['PG23','PG33'],note:L('读取时间偏移图中当前选择的行。差值为实测入口减通用入口，负值表示对应误差较小。角度与速度的增减方向可能不同。此处仅比较实体体模。','These are the current values in the timing plot. Differences are measured minus generic inflow. Negative values indicate smaller errors. Speed and angle can change in different directions. This comparison uses the phantom only.')}

}
