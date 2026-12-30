import {side,pretty,note,choice,cohortRuns} from './study.js';
import {$,$$,S,D,F,L,I,num,ea,avg,maxi,norm,data,group,btn,icons,cases,stat,title,flag,checkRow,cardTitle,segTitle,inletTitle,link} from './core.js';
import {renderScene,controls} from './viewer.js';
import {chart,plotframe,tick,toolbar,timelineLegend} from './plots.js';
import {active,runLabel} from './core.js';
import {runs} from './release.js';
import {instantFrame,streaming,paintProgress} from './warm.js';
export const dataset=()=>D[active().code];
export const part=()=>dataset()[cases[S.k]][S.seg];
export const phases=()=>dataset().angles[S.seg];
const prefix=()=> active().code+'_';
export const flowLabels=()=> [inletTitle(0),inletTitle(1)];
export async function setupFlow(){
 const p=active().code;
 const tasks=[data(active().shape),data(p)];
 for(let i of S.dual?[0,1]:[S.k]){
  const name=p+'_'+cases[i];
  if(S.mode==='points')tasks.push(data(name+'_uv',name+'.bin'));
  if((S.mode==='flow'||S.mode==='section')&&!streaming())tasks.push(data(name))
 }
 await Promise.all(tasks)
}
export function flowShell(){
 const df=dataset(),q=part(),key=cases[S.k],detail=df[key],top=df.topology[S.seg];
 const heading=title(`${choice()} ${I('chevron-right',13)} TOF-MRA ${I('chevron-right',13)} ${side()}`,
   ['044','049'].includes(active().id)?L('大脑中动脉瘤血流','MCA aneurysm flow'):L('分叉动脉瘤血流分析','Bifurcation aneurysm flow'),'',
   group('inlet',[[0,inletTitle(0)],[1,inletTitle(1)],['dual',L('并排对比','Compare'),'split-square-horizontal']],S.dual?'dual':S.k,L('入口条件','Inlet scenario'))+btn('report',L('导出复核单','Review report'),'file-down','primary'));
 const opt=[['flow',L('流线','Streamlines'),'wind'],['section',L('瘤颈','Section'),'slice'],['points',L('点云','Points'),'network'],['shell',L('管壁','Wall'),'box']];
 const targets=(S.dual?[0,1]:[S.k]).map(k=>[k,inletTitle(k)]);
 const hint=S.mode==='shell'?`<div class="legend"><div><b>${L('蓝色 · 载瘤动脉','Blue · Parent')}</b><b>${L('珊瑚色 · 瘤囊','Coral · Sac')}</b></div></div>`:'';
 const A=df.general[S.seg],B=df.measured[S.seg];
 const ok=S.seg==='distance';
 const mass=detail.mass_pct,frac=q.fraction;
 const desc=Object.fromEntries(['distance','extended','hull'].map(s=>[s,note(s)]));
 const ncap=active().outlets,ncheck=pretty(active().probes);
 return heading+`<div class="grid flow-grid">
 <section class="card flowblock">${toolbar(S.mode,opt)}${plotframe(targets,hint,20,1.2)}<div id="pg-cycle-status" hidden role="status"></div></section>
 <aside class="card agent" id="agent"></aside></div>
 <div class="spread under"><div class="row"><span class="crumb"><b>COMSOL 6.2</b> · ${pretty(active().tets)} ${L('四面体','tetrahedra')} · 20 ${L('时相','phases')}</span>${runs.length>1?`<select class="runchoice" id="runchoice" aria-label="${L('求解设置','Solver run')}">${cohortRuns().map(r=>'<option value="'+r.code+'" '+(r.code===active().code?'selected':'')+'>P'+r.order+'/P1 · '+r.cycles+L(' 周期',' cycles')+' · '+F(896/r.steps,1)+' ms</option>').join('')}</select>`:group('order',S.orders.map(i=>[i,'P'+i+'/P1']),S.order,L('有限元阶次','Element order'),'small')}</div><div class="row"><a class="btn text" href="#tour">${I('route',16)}${L('研究导览','Walkthrough')}</a>${btn('case-library',L('病例对照','Case table'),'table','text')}${btn('labels',S.labels?L('隐藏标注','Hide labels'):L('显示标注','Show labels'),S.labels?'eye-off':'eye','text')}${btn('how',L('读图说明','Reading guide'),'circle-help','text')}</div></div>
 <section class="card pad gap detail" id="details"><div class="blocktitle"><div>${I('scan-line',20)}<h2>${L('截面与射流','Section and jet')}</h2></div>${group('seg',['distance','hull','extended'].map(k=>[k,segTitle(k)]),S.seg,L('测量截面','Measurement section'))}</div>
 <p class="content">${desc[S.seg]}</p>
 <div class="stats"><div class="stat"><span>${L('面积','Section area')}</span><strong>${F(top.area_mm2)}<small>mm²</small></strong></div>
 ${stat(L('周期平均夹角','Mean angle'),F(avg(phases()),3),'°')}
 ${stat(L('通用入口净流比','Generic residual'),F(A.mean_fraction),'%')}
 ${stat(L('外部 MRI 净流比','Donor MRI residual'),F(B.mean_fraction),'%')}</div>
 <div class="grid half"><div><div class="spread"><h3>${L('两工况射流夹角','Jet angle between inlets')} <small>°</small></h3>${btn('peak',L('定位最大夹角','Go to largest angle'),'crosshair','text')}</div><div class="plot"><canvas id="anglePlot"></canvas></div></div><div><div class="spread"><h3>${L('截面净流比','Section residual')} <small>%</small></h3>${timelineLegend(...flowLabels())}</div><div class="plot"><canvas id="imbPlot"></canvas></div></div></div>
 <div class="scroll" id="readings"></div><p class="fine gap-sm">${L('净流比 = |流入 − 流出| ÷ 流入。射流方向按流入速度加权。夹角描述两个工况的差异，不能用于判断准确性。','Residual = |inflow − outflow| / inflow. Jet direction uses positive normal velocity weights. The angle measures disagreement between scenarios. Accuracy requires a reference.')}</p></section>
 <div class="grid half gap"><section class="card pad">${cardTitle('list-checks',L('数值复核','Numerical checks'),flag(inletTitle(S.k),'info'))}
 ${checkRow(Math.max(...mass)<1?'ok':'review',L('进出口最大流量差','Max port imbalance'),F(Math.max(...mass),3)+'%',L('按入口流量归一化，工程复核线 1%。','Relative to inlet flow. Internal review level of 1%.'))}
 ${checkRow(ok?'ok':'review',L('截面边界','Section boundary'),ok?L('闭合','Closed'):L('需复核','Review'),ok?L('与血管壁围成闭合区域，未切及端口。','The wall and section enclose a volume with no ports.'):desc[S.seg])}
 ${checkRow(ok&&Math.max(...frac)<=5?'ok':'review',L('最大截面净流比','Max section residual'),F(Math.max(...frac))+'%',L('5% 是本项目内部复核线，未经临床验证。','5% is an internal review setting without clinical validation.'))}
 ${checkRow(detail.periodic_pct<=1?'ok':'review',L('周期首尾速度差','Cycle endpoint difference'),F(detail.periodic_pct,3)+'%',L('全部顶点速度的相对二范数。','Relative L2 norm across all mesh vertices.'))}
 ${checkRow('info',L('速度探针重建','Velocity probe check'),Number(detail.probe_err_m_s).toExponential(1)+' m/s',L(ncheck+' 个独立探针的最大分量差。','Largest component error at '+ncheck+' distinct sample locations.'))}
 </section><section class="card pad content">${cardTitle('database',L('来源与建模假设','Sources and assumptions'))}
 <p>${L('几何来自公开 TOF-MRA 分割。流体按牛顿流体建模，密度 1,060 kg/m³，动力黏度 3.5 mPa·s，刚性壁面，共 '+ncap+' 个零表压出口。','The TOF-MRA segmentation defines a rigid-wall domain. The model uses Newtonian flow with density 1,060 kg/m³, viscosity 3.5 mPa·s and zero gauge pressure at all '+ncap+' outlets.')}</p>
 ${['044','049'].includes(active().id)?'<p class="callout">'+L('原始标签只指明大脑中动脉，尚未独立确认分叉位置。','The source label specifies the MCA. The bifurcation site has not been independently confirmed.')+'</p>':''}
 <p><b>ds006212 · ${active().trace}</b>　${L('仿真统一采用 896 ms 周期。','All simulations use a common 896-ms period. ')}${L('外部波形来自另一位健康志愿者的右侧 M1，部分病例侧别不同。通用入口改编自 AneuG-Flow。两者的波形和均值均不同，不能据此比较临床准确性。','The right M1 trace comes from a different healthy volunteer. It may be contralateral. The generic trace adapts AneuG-Flow. Both amplitude and shape vary. These data cannot establish clinical accuracy.')}</p>
 <div class="row gap-sm">${link('https://doi.org/10.18112/openneuro.ds005096.v1.0.3','TOF · ds005096')}${link('https://doi.org/10.18112/openneuro.ds006212.v1.0.3','4D flow · ds006212')}${link('https://huggingface.co/datasets/whding123/AneuG-Flow','AneuG-Flow')}</div>
 <div class="row gap">${btn('counter',L('为什么会漏算','Incomplete sections'),'slice')}${btn('goto-fold',L('比较点云预测','Compare point model'),'network')}${btn('case-image',L('复核原始分割','Review masks'),'scan-eye')}${btn('flowcsv',L('逐相位数据','Phase data'),'download')}</div></section></div>`
}
export function drawFlow(){
 if(!$('#wave')||!dataset())return;
 const df=dataset(),s=S.seg,j=S.t,p=prefix();
 for(const el of $$('.vessel')){
  const k=+el.dataset.inlet,name=cases[k],r=df[name][s],trace=D[p+name]||instantFrame(k);
  const raw=D[p+name+'_uv'];
  renderScene(el,{obj:'mca',inlet:k,mode:streaming()&&!trace?'section':S.mode,raw:D[active().shape],trace,points:raw?{uv:new Int16Array(raw),factor:.0001}:null,it:j,limit:1.2,jet:r.jet[j],seg:s,labels:S.labels});
 }
 paintProgress();
 tick(cases.map(k=>df[k].q.map(a=>a[0])),flowLabels(),896,j,S.k);
 chart($('#anglePlot'),[phases()],j,{fill:true,digits:2});
 chart($('#imbPlot'),cases.map(k=>df[k][s].fraction),j,{line:5});
 const el=$('#readings');
 el.innerHTML=`<table><thead><tr><th>${L('时相','Phase')} ${j*5}%</th><th>${L('流入','In')} (mL/s)</th><th>${L('流出','Out')} (mL/s)</th><th>${L('净流比','Residual')}</th><th>${L('射流矢量','Jet vector')} (m/s)</th></tr></thead><tbody>${cases.map((k,i)=>{let r=df[k][s];return `<tr><td><b>${inletTitle(i)}</b></td><td>${F(r.qin[j],3)}</td><td>${F(r.qout[j],3)}</td><td>${F(r.fraction[j])}%</td><td class="mono">[${r.jet[j].map(x=>F(x,3)).join(', ')}]</td></tr>`}).join('')}</tbody></table>`;
 const update=(id,t)=>{if($(id))$(id).textContent=t};
 update('#nowangle',F(phases()[j],3));update('#nowfrac',F(part().fraction[j]));update('#nowphase',j*5+'%');update('#nowq',F(df[cases[S.k]].q[j][0]));
}
export function bindFlow(api){if($('#runchoice'))$('#runchoice').onchange=async e=>{S.run=e.target.value;S.order=active().order;S.messages=[];await api.render()};for(const el of $$('.vessel'))controls(el,'mca',drawFlow);drawFlow()}

