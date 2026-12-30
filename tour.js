import {S,D,L,I,F,$,ea,data,avg,maxi,group,icons,cases,inletTitle} from './core.js';
import {renderScene,controls,resetCam,gradient} from './viewer.js';
import {pinnedPTV,digest} from './ptv_calc.js';
const code='p2_dt',cam='mcaTour';
const table=()=>D[code],angles=()=>table().angles.distance;
let arm=1,ref,offline=false;
export const frames=()=>angles().length;
const origin='https://xueliu0418.github.io/pulseguard/';
const here=()=>L('zh','en');
const link=(tag,label,main=false)=>`<a class="${main?'btn primary':'gtool'}" href="${offline?origin+'?lang='+here():''}#${ea(tag)}" ${offline?'target="_blank" rel="noopener noreferrer"':''}>${label}${I('arrow-up-right',15)}</a>`;
const local=(target,title)=>offline?`<a class="gfile" href="${ea(target.replace('~',L('CN','EN')))}">${I('file-text',15)}${title}</a>`:'';
const sign=(n,d)=>n>0?'+'+F(n,d):F(n,d).replace('-','−');
export async function setup(){
 const p=await Promise.all([pinnedPTV('index.json',digest).catch(()=>null),data('paired').catch(()=>null),data(code),data('mca'),...cases.map(k=>data(code+'_'+k))]);
 ref=p[0];
 if(!S.cam[cam]){resetCam('mcaTour');S.t=maxi(angles())}
 if(!Number.isInteger(S.t)||S.t>=frames()||S.t<0)S.t=maxi(angles())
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
 return html.map(([t,n,open,files,more],i)=>`<section class="gstep"><span>0${i+1}</span><h3>${t}</h3><div><p>${n}</p>${more||''}<div class="gtools">${open.join('')}</div>${offline?`<div class="gtools gfiles">${files.join('')}</div>`:''}</div></section>`).join('')
}
export function outline(still=''){
 offline=!!still;
 return `<article class="guided">${cover(still)}
 <div class="gtitle"><h2>${L('从原始影像到误差对照','From imaging to error analysis')}</h2>
 <p>${offline?L('带文件图标的样例可离线阅读。箭头链接在新标签页打开完整在线工具。','File icons open local reports. Arrows open full online tools in a new tab.'):L('每个工具在新标签页打开。保留本页便于按顺序复核。','Each tool opens in a new tab so you can follow the steps here.')}</p></div>
 ${steps()}</article>`
}
export const shell=()=>outline();
export function draw(){
 const el=$('#gscene');if(!el)return;
 const k=cases[arm],t=S.t;
 renderScene(el,{obj:cam,inlet:arm,mode:'section',raw:D.mca,trace:D[code+'_'+k],it:t,limit:1.2,jet:table()[k].distance.jet[t],seg:'distance',labels:false});
 $('#gtime').textContent=F(t*100/frames(),0)+'%';
 $('#gangle').textContent=F(angles()[t],2)+'°';$('#gphase').value=t+1;
 $('.gintro .primary').href=(offline?origin+'?lang='+here():'')+'#'+launch()
}
export function bind(api){
 const el=$('#gscene');controls(el,cam,draw);$('#gphase').oninput=e=>api.setPhase(+e.target.value-1)
}
export function action(k,v,el,api){
 if(k==='tourarm'){
  arm=+v;
  for(const e of el.parentElement.querySelectorAll('button'))e.setAttribute('aria-pressed',String(+e.dataset.v===arm));
  draw()
 }
 if(k==='tourhome'){resetCam(cam);draw()}
}
export function agentReading(){
 const it=S.t,a=angles();
 return {title:'SUB-023 · '+inletTitle(arm),metrics:[[L('时相','Phase'),(it+1)+' / '+frames()],[L('两入口夹角','Angle between inflows'),F(a[it],3)+'°'],[L('平均夹角','Mean angle'),F(avg(a),3)+'°'],[L('当前入口','Inlet'),F(table()[cases[arm]].q[it][0],3)+' mL/s']],phase:it,frames:frames(),refs:['PG01','PG02','PG07','PG22'],prompt:L('为什么不能证明更准确？','Why is accuracy unknown?'),note:L('SUB-023 的两种波形没有同例的瘤腔参照。可以研究入口敏感性，无法根据两次计算的差异判断哪一次更准确。','The two inflows on SUB-023 lack a matching sac reference. Their difference demonstrates sensitivity but cannot rank their accuracy.')}
}
