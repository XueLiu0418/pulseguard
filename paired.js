import {availableRuns,followupLabel} from './paired_stability.js';
import {degreeStudy,qualityMessage} from './paired_degrees.js';
import {pointDifference} from './vector_reading.js';
import {$,$$,S,D,F,L,I,ea,num,avg,data,rec,save,csv,group,btn,icons,stat,title,flag,checkRow,cardTitle,link,toast,modal} from './core.js';
import {controls,resetCam} from './viewer.js';
import {chart,plotframe,tick,toolbar,legend} from './plots.js';
import {label,name,pairTitle,desc,limits,localNote,signed,warn} from './paired_labels.js';
import {experiment,reference,pinned,importPair,checkPositions} from './paired_io.js';
import {margins} from './margin_calc.js';
import {marginPage,bindMargin,marginAction,selectMargin} from './margin_view.js';
import {tabulate,summaryOf,verifyTimeline} from './paired_metrics.js';
import {renderPaired,bindPick,vecAt} from './paired_glyph.js';
const z=S.paired??={id:'111',job:'standard',arm:'measured',mode:'vectors',view:'center',tab:'agreement',metric:'velocity',focus:-1,scale:.4,slice:-1};
let active,local=null,prior='',sequence=0;
const remote=()=>z.id!=='LOCAL';
const rows=()=>active.scores[z.view],ctx=()=>({...active,q:rows(),c:{...z},online:remote()});
const metricNames=()=>[L('矢量误差','Vector error'),L('射流夹角','Jet angle'),L('向内流量','Inward flux')];
const fileKey=()=>['PulseGuard',z.id,z.job,z.view,z.arm,L('CN','EN')].join('-');
export const frames=()=>active?.g?.t||20;
export const camera=()=>remote()?'pair'+z.id:'pairLocal';
export const caption=()=>[pairTitle(z.id),label(z.job),label(z.view),label(z.arm)].join(' · ');
const options=a=>a.map(k=>[k,label(k)]);
const deg=n=>n==null?'—':F(n,2)+'°',mm=n=>F(n,2)+' mm/s';
const groupRuns=id=>availableRuns(D.paired,id);
const pageLink=(id,job)=>'#paired?case='+id+'&trial='+job;
const choices=(k,ary,v,title,extra='')=>group('pa-'+k,ary,v,title,extra);
const metricKeys=['velocity','angle','flux'];
const values=(q,k,m)=>m==='angle'?q.frames.map(p=>p.common_angle?p[k].angle_deg:null):m==='flux'?q.frames.map(p=>p[k].qin_ml_s):q.frames.map(p=>p[k].rmse_mm_s);
const unit=()=>z.metric==='velocity'?'mm/s':z.metric==='angle'?'°':'mL/s';
const unpub=()=>!!D.paired?.quality_control_only;
const notice=()=>z.job==='extended'?followupLabel()+' '+limits():unpub()?L('仅用于软件验算的数学输入','Mathematical test input for software checks only'):remote()?limits():localNote();
async function published(id,job){
 const row=D.paired.cases[id],r=groupRuns(id)[job];
 const base=active?.id===id?active.pack.mri:await pinned('paired/'+id+'.json',row.file);
 const g=active?.id===id?active.g:reference(base);
 await checkPositions(g);
 const solver=await pinned('paired/'+id+'_'+job+'.json',r.file),m=experiment(g,solver);
 if(job==='extended'&&(m.beats!==8||m.code_sha!==r.java||m.fields_sha!==r.predictions||D.paired.exploratory.original!==D.paired.predictions))throw Error('PGPAIR · post-outcome audit');
 if(id!==g.case||m.key!==job)throw Error('PGPAIR · dataset');
 const scores=tabulate(g,m);
 if(Object.keys(r.scores).length!==Object.keys(scores).length)throw Error('PGPAIR · support');
 for(let [k,a] of Object.entries(scores)){
  let d=r.scores[k];if(!d||d.n_sac!==a.n_sac||d.n_neck!==a.n_neck)throw Error('PGPAIR · support '+k);
  if(D.paired.tables?.['margin.csv']){
    const items=r.margins?.[k],calc=margins(g,a);
    if(!items||Object.keys(items).length!==calc.length)throw Error('PGPAIR · sensitivities');
    for(const {row} of calc){
     const m=items[row.contrast];
     if(!m||Object.keys(m).length!==5)throw Error('PGPAIR · reference margin');
     for(const key of ['unrestricted_tie_mm_s','phase_uniform_tie_mm_s','constant_tie_mm_s','unrestricted_tie_pct','mean_axis_rotation_lower_deg']){
      const x=row[key],y=m[key];
      if(x==null?y!==null:!Number.isFinite(y)||Math.abs(x-y)>1e-7+Math.abs(x)*1e-9)throw Error('PGPAIR · threshold '+key)
     }
    }
  }
  verifyTimeline(d.timeline,a.timeline);
  for(let name of m.arms)for(let [key,x] of Object.entries(d.models[name])){
   let y=a.models[name][key];
   if(x==null?y!=null:!Number.isFinite(y)||Math.abs(x-y)>1e-6)throw Error('PGPAIR · '+job+' · '+name+' · '+key)
  }
 }
 return {id,job,g,m,scores,pack:{format:'PGPAIR/1',mri:base,solver}}
}
function setDefault(next){
 const same=next.id===active?.id;
 active=next;z.id=next.id;z.job=next.job;
 if(!same||!active.m.arms.includes(z.arm))z.arm=active.m.arms.at(-1);
 if(!active.scores[z.view])z.view='center';
 if(!same){z.slice=-1;S.t=active.g.inlet_peak;z.focus=-1;z.view='center';z.tab='agreement';resetCam(camera())}
 S.t=num(S.t,0,active.g.t-1);
 const q=rows();if(!q.sac.includes(z.focus)&&!q.neck.includes(z.focus))z.focus=-1;
 if(!validLayers().includes(z.slice))z.slice=-1;
 if(z.focus>=0&&!shown().includes(z.focus))z.focus=-1;
 if(z.tab==='sample'&&z.focus===-1)z.focus=shown()[0];
}
export async function setup(){
 const token=++sequence;
 await data('paired');
 const args=new URLSearchParams(location.hash.split('?')[1]||'');
 const id=args.get('case'),request=args.get('trial');
 const who=Object.hasOwn(D.paired.cases,id)?id:id==='LOCAL'&&local?'LOCAL':'111';
 const job=who==='LOCAL'?'local':Object.hasOwn(groupRuns(who),request)?request:'standard';
 const cached=active?.id===who&&active.job===job&&(who!=='LOCAL'||active===local);
 const next=cached?active:who==='LOCAL'?local:await published(who,job);
 if(token!==sequence)return;
 setDefault(next);
 if(who!=='LOCAL'&&args.has('arm')){
   if(active.m.arms.includes(args.get('arm')))z.arm=args.get('arm');
   if(Object.hasOwn(active.scores,args.get('mode')))z.view=args.get('mode');
   if(metricKeys.includes(args.get('metric')))z.metric=args.get('metric');
   z.tab=['diagnostic','margin'].includes(args.get('panel'))?args.get('panel'):'agreement';
   if(z.tab==='margin')selectMargin(args.get('contrast'),args.get('offset'));
   z.focus=z.slice=-1;
   const f=Number(args.get('frame'));
   S.t=Number.isInteger(f)&&f>0&&f<=active.g.t?f-1:active.g.inlet_peak;
   history.replaceState(null,'',pageLink(who,job))
 }
}
function pick(t,key,ary,v){
 return `<label class="picker pairpick"><span>${t}</span><select data-pair="${key}">${ary.map(k=>`<option value="${k}" ${k===v?'selected':''}>${label(k)}</option>`).join('')}</select></label>`
}
function intro(){
 const head=`<span class="kicker">4D FLOW MRI</span> ${I('chevron-right',13)} ${remote()?L('同次扫描 · 空间留出','Single scan · spatial holdout'):L('仅在本机','Local only')}`;
 const ids=['111','007',...(local?['LOCAL']:[])];
 const buttons=choices('id',ids.map(k=>[k,pairTitle(k)]),z.id,L('选择数据','Choose study'))+icons('pa-open','folder-open',L('导入本机配对数据','Open local paired data'));
 const pt=remote()?'#ptv?case='+z.id+'&trial='+(['standard','refined','double','short','rim','quadratic'].includes(z.job)?z.job:'standard'):'';
 return title(head,L('在体 MRI 对照','In vivo MRI comparison'),'',buttons+(pt?`<a class="btn tiny" href="${pt}">${I('activity',15)}${L('粒子测速','Particle tracking')}</a>`:''))+
 `<input type="file" id="pairfile" accept=".pgpair,application/json" hidden>
 ${unpub()?'<p class="pairwarning">'+notice()+'</p>':''}
 <div class="pairfilters"><div class="row"><strong>${name(z.id)}</strong>${remote()?pick(L('实验','Run'),'job',Object.keys(groupRuns(z.id)),z.job):flag(label('local'),'info')}${pick(L('取样','Sampling'),'view',Object.keys(active.scores),z.view)}</div>
 ${choices('arm',options(active.m.arms),z.arm,L('入口条件','Inflow'))}</div>`
}
function panel(){
 const {g,m}=active,q=rows(),d=q.models[z.arm],f=g.n;
 const qc=remote()?qualityMessage(m):'',unique=remote()?(qc?L('复算 · 需复核','Review QC'):L('已复算','Recomputed')):L('待复核','Unverified');
 return `<aside class="card pad pairside">${cardTitle('activity',L('当前时相','Selected phase'),flag(unique,remote()&&!qc?'ok':'review'))}
 <div class="pairnow"><div><span>${metricNames()[0]}</span><strong id="pv-rmse"></strong><small>mm/s</small></div><div><span>${metricNames()[1]}</span><strong id="pv-angle"></strong><small>${L('三维','3D')}</small></div></div>
 <div class="pairphase"><span>${L('截面向内流量','Inward flux')}</span><b id="pv-flow"></b><small>mL/s</small></div>
 <div class="pairplots">${choices('metric',options(metricKeys),z.metric,L('图表指标','Plot metric'),'small')}
 <div class="paircurve"><canvas id="pair-curve" aria-label="${label(z.metric)}" role="img"></canvas></div>
 <div class="pairkeys">${(z.metric==='flux'?['ref']:[]).concat(m.arms).map(k=>`<span class="${k===z.arm?'em':''}"><i data-ink="${ea(k)}" style="background:${ink(k)}"></i>${k==='ref'?'MRI':label(k)}</span>`).join('')}</div></div>
 <div class="spread pairjump">${btn('pa-inlet',L('入口峰值','Inlet peak'),'locate','text')}${btn('pa-neck',L('截面峰值','Section peak'),'scan-line','text')}</div>
 ${qc?`<button type="button" class="pdcaution" data-act="pa-check">${I('circle-alert',15)}<span>${ea(qc)}</span>${I('chevron-right',15)}</button>`:''}
 <div class="pairfooter">${L('瘤腔','Sac')} <b>${q.n_sac}</b>　${L('截面','Section')} <b>${q.n_neck}</b>　${L('时相','Phases')} <b>${f?g.t:0}</b></div></aside>`
}
function ink(k){
 return (S.dark?{generic:'#a7b5cb',scaled:'#f1a4be',measured:'#6cb8ff',proximal:'#f1a4be',distal:'#6cb8ff',ref:'#f1f6ff'}:{generic:'#7889a3',scaled:'#ab536e',measured:'#105cba',proximal:'#ab536e',distal:'#105cba',ref:'#152942'})[k]
}
const limit=()=>z.scale;
const validLayers=()=>[...new Set([...rows().neck,...rows().sac].map(i=>active.g.level[i]))].sort((a,b)=>a-b);
function shown(){
 const q=rows(),g=active.g;
 return z.mode==='section'?q.neck:[...q.neck,...q.sac].filter(i=>z.slice<0||g.level[i]===z.slice)
}
function orbit(){
 const slices=validLayers();
 const q=rows();
 return `<div class="paired-orbit"><div class="row">
 ${btn('pa-dome',L('聚焦瘤腔','Focus sac'),'focus','text')}${btn('pa-face',L('正视截面','Face section'),'scan-line','text')}
 </div><div class="row">
 <label class="picker">${L('显示层','Slice')}<select data-pair="slice" ${z.mode==='section'?'disabled':''}>${[-1,...slices].map(l=>`<option value="${l}" ${(z.mode==='section'?q.cut:z.slice)===l?'selected':''}>${l===-1?L('全部','All'):l===q.cut?L('截面','Section'):'+'+(l-q.cut)}</option>`).join('')}</select></label>
 <label class="picker">${L('色标','Scale')}<select data-pair="scale">${[.1,.15,.25,.4,.6,1].map(v=>`<option value="${v}" ${z.scale===v?'selected':''}>${F(v,2)} m/s</option>`).join('')}</select></label>
 </div></div><div id="pairpoint" hidden></div>`
}
function zoomTo(section){
 const q=rows(),g=active.g,cur=S.cam[camera()],ids=section?q.neck:q.sac;
 if(section){
  const axis=g.normal.findIndex(v=>v!==0),a=(axis+1)%3,b=(axis+2)%3;
  const R=[0,0,0],U=[0,0,0];R[a]=1;U[b]=g.normal[axis];
  Object.assign(cur,{R,U,V:g.normal.slice()})
 }
 cur.focus=[0,1,2].map(i=>avg(ids.map(j=>g.xyz[j][i])));
 cur.z=z.id==='111'?1.75:1.38;
 draw()
}
function pointHeader(){
 const e=$('#pairpoint'),i=z.focus;e.hidden=i<0;
 if(i<0)return;
 const q=rows(),g=active.g;
 const rr=a=>vecAt(a,g,i,S.t).map(v=>F(v*1000,1)).join(' / ');
 e.innerHTML=`<span><b>#${g.ids[i]}</b> · XYZ　mm/s</span><span>MRI　<b>${rr(g.ref)}</b></span><span>CFD　<b>${rr(q.streams[z.arm])}</b></span>${icons('pa-unfocus','x',L('取消选中','Deselect'))}`
}
function headerStats(){
 const {g,m}=active,q=rows();
 const overlay=z.mode==='error'?legend(limit()).replace(L('速度','Speed'),L('速度 / 误差','Speed / error')):'';
 const cols=[[0,'4D Flow MRI'],[1,z.mode==='error'?L('残差幅值','Residual norm'):(remote()?'COMSOL':'CFD')+' · '+label(z.arm)]];
 const controls=toolbar(z.mode,options(['vectors','dots','section','error']));
 return `<div class="grid flow-grid pairgrid"><section class="card flowblock">${controls}${plotframe(cols,overlay,g.t,limit()).replace('<div class="timeline">',orbit()+'<div class="timeline">')}</section>${panel()}</div>
 <div class="spread under"><span class="pairhint">${I('mouse-pointer-2',14)} ${L('拖动旋转，点击体素查看三向速度。蓝点标出上游测流位置。','Drag to rotate. Pick a voxel for its velocity components. Blue dots mark the inlet samples.')}</span>
 <div class="row">${btn('pa-how',L('读图说明','How to read'),'info','text')}${btn('pa-report',L('生成报告','Report'),'file-text','primary')}</div></div>
 <div class="pairwarn ${remote()?'':'local'}">${I('info',16)}<span>${notice()}</span></div>`
}

function table(labels,rows){
 return `<div class="scroll"><table class="pairtable"><thead><tr>${labels.map(a=>'<th>'+a+'</th>').join('')}</tr></thead><tbody>${rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`
}
const choose=k=>btn('pa-arm',label(k),'',k===z.arm?'pairedon':'text','data-v="'+k+'"');
const keys=['rmse_mm_s','nrmse_pct','speed_bias_mm_s','mean_angle_deg','angle_at_neck_peak_deg','angle_at_inlet_peak_deg','inward_flux_rmse_ml_s'];
const headings=()=>[L('入口条件','Inflow'),L('矢量 RMSE','Vector RMSE')+'<small>mm/s</small>',L('归一化','Normalized')+'<small>%</small>',L('速率偏差','Speed bias')+'<small>mm/s</small>',L('平均角度','Mean angle')+'<small>°</small>',L('截面峰值','Section peak')+'<small>°</small>',L('入口峰值','Inlet peak')+'<small>°</small>',L('流量 RMSE','Flux RMSE')+'<small>mL/s</small>'];
function agreement(){
 const {m,g}=active,q=rows(),diff=q.contrasts[m.arms.at(-1)+'_minus_'+m.arms[0]];
 const titles=m.arms.map(k=>[choose(k),...keys.map(a=>F(q.models[k][a],a.startsWith('inward')?3:2))]);
 const compare=label(m.arms.at(-1))+' − '+label(m.arms[0]);
 const details=[stat(compare,signed(diff.rmse_mm_s),' mm/s',L('矢量 RMSE 之差','Change in vector RMSE')),stat(L('平均射流夹角之差','Change in mean angle'),signed(diff.mean_angle_deg),'°',L('共同可用时相','Valid across arms')+' '+q.common_angles+'/'+g.t),stat(L('MRI 速度均方根','MRI RMS speed'),F(q.ref_rms_mm_s),' mm/s',L('归一化分母','Normalization denominator')),stat(L('MRI 截面不平衡','MRI section imbalance'),F(q.reference_median_abs_net_pct,1),'%',L('绝对净流量 / 流入量的中位数','Median |net| / inflow'))];
 return `<div class="pairdetails">${details.join('')}</div>
 ${table(headings(),titles)}
 <div class="pairinfo"><p>${desc(z.view)} ${L('矢量 RMSE 对全部时相和瘤腔体素取均方根。峰值列表示在 MRI 对应峰值时相计算的夹角。','Vector RMSE pools all phases and sac voxels. Peak columns refer to angles at the respective MRI peaks.')}</p>
 <p>${L('截面一侧流入，另一侧可流出。二维截面不平衡受选面、体素大小和测量噪声影响，不能当作仿真的全局守恒误差。','An open section can carry simultaneous inward and outward flow. Section mismatch reflects placement, resolution and noise. Check solver conservation at all ports separately.')}</p></div>
 ${remote()?degreeStudy(z.id,z.job,z.view)+experiments():''}`
}
function experiments(){
 const data=Object.entries(groupRuns(z.id));
 const d=data.map(([id,entry])=>{
   const x=entry.scores[z.view],c=x?.contrasts?.measured_minus_generic,s=x?.contrasts?.measured_minus_scaled;
   const j=btn('pa-job',label(id),'',z.job===id?'pairedon':'text','data-v="'+id+'"');
   return [j,'P'+entry.order+'/P1',entry.cells.toLocaleString('en-US'),x?.n_sac??'—',signed(c?.rmse_mm_s),signed(s?.rmse_mm_s),signed(c?.mean_angle_deg),signed(s?.mean_angle_deg)]
 });
 return `<details class="pairfold"><summary>${L('比较不同求解设置','Compare solver settings')}</summary>
 <p>${L('M 为实测波形，G 为通用波形，S 为按实测均值缩放的通用波形。差值为负表示 M 的误差较小。测流面试验只比较两个亲本血管截面。','M uses measured inflow, G uses generic inflow, and S matches the measured mean. Negative differences favor M. The meter trial compares two upstream locations only.')}</p>
 ${table([L('实验','Run'),L('阶次','Elements'),L('单元数','Tetrahedra'),L('瘤腔体素','Sac voxels'),'M − G <small>mm/s</small>','M − S <small>mm/s</small>','M − G <small>°</small>','M − S <small>°</small>'],d)}
 </details>`
}
function diagnostic(){
 const {g,m}=active,q=rows(),d=m.qc[z.arm],s=d?.wall;
 const blank=`<p class="pairinfo">${localNote()}</p>`;
 const info=[stat(L('四面体','Tetrahedra'),m.elements.toLocaleString('en-US'),'',L('速度阶次','Velocity order')+' P'+m.order),stat(L('仿真时步','Solver step'),F(1000*m.period/m.steps,3),' ms',m.steps+L(' 步 / 周期',' steps / beat')),stat(L('周期','Period'),F(m.period*1e3,1),' ms',m.beats+L(' 个周期',' beats')),stat(L('零速度矢量','Zero MRI vectors'),q.zero_sac_samples,' / '+(q.n_sac*g.t),L('瘤腔观测','Sac samples'))];
 const diag=d?table([L('入口','Inflow'),L('平均流量','Mean')+'<small>mL/s</small>',L('最大入口偏差','Max inlet error')+'<small>%</small>',L('最大端口差','Max port mismatch')+'<small>%</small>',L('相邻周期差','Beat change')+'<small>%</small>',L('插值核对','Interpolation check')+'<small>m/s</small>'],m.arms.map(k=>{
   const a=m.qc[k];return [choose(k),F(a.mean_inlet_ml_s,4),F(a.max_inlet_pct,4),F(a.max_mass_pct,5),F(a.cycle_difference_pct,5),a.probe_m_s==null?'—':a.probe_m_s.toExponential(2)]
 })):blank;
 const msg=s?L('对一次速度场逐面重算通量。入口与管壁共用的边缘节点可能产生壁面法向通量。','The linear velocity field is reintegrated face by face. Shared inlet and wall nodes can contribute normal flux on wall triangles.'):L('二次速度场未导出全部边中点。端口积分已保留，未进行一次单元的壁面积分核对。','The quadratic run retains port integrals. Complete wall-edge midpoints were unavailable for an independent wall audit.');
 return `<div class="pairdetails">${info.join('')}</div>${diag}
 ${remote()?`<div class="pairinfo"><p>${ea(qualityMessage(m))}</p><p>${L('周期差为末两拍速度差范数除以末拍范数，包含截面与瘤腔的共同体素。1% 为工程复核线，未据此排除任何求解。','Beat change divides the norm of the last two beats’ difference by the last-beat norm, including common sac and section centers. The 1% threshold flags review. No run was excluded.')}</p></div>`:''}
 ${d?`<div class="pairinfo"><p>${msg}</p></div>${s?table([L('当前入口','Selected inflow'),L('边缘峰速','Peak rim speed')+' <small>m/s</small>',L('壁面净通量','Signed wall flux')+' <small>%</small>',L('含壁面最大余差','Total residual')+' <small>%</small>'],[[label(z.arm),F(s.max_rim_m_s,5),signed(s.wall_net_pct,5),s.max_whole_abs_pct.toExponential(2)]]):''}
 <details class="pairfold"><summary>${L('逐相端口通量','Port flux by phase')} · mL/s</summary>
 ${table([L('时相','Phase'),L('入口','Inlet'),...d.phase_flows_ml_s[0].slice(1).map((_,i)=>L('出口 ','Outlet ')+(i+1)),L('入口 − 出口合计','Inlet − outlets')],d.phase_flows_ml_s.map((r,i)=>[F(100*i/g.t,1)+'%',...r.map(v=>F(v,4)),signed(r[0]-r.slice(1).reduce((a,b)=>a+b,0),5)]))}</details>`:''}
 ${checkRow('info',L('独立体素索引','Disjoint voxel indices'),g.inlet_ids.length+' / '+g.n,L('上游 / 共同验证点','Upstream / common test points'))}
 ${checkRow('info',L('最近体素中心间距','Minimum center distance'),F(g.gap,2)+' mm',L('无法排除扫描重建中的空间相关。','Acquisition and reconstruction may induce spatial dependence.'))}
 ${checkRow('info',L('共同比较域','Common coverage'),(g.n-rowsCenterNeck())+'/'+g.sac_candidates+' · '+rowsCenterNeck()+'/'+g.neck_candidates,L('瘤腔与截面的共同点数 / 候选点数','Common / candidate counts at the sac and section'))}`
}
const rowsCenterNeck=()=>active.scores.center.n_neck;
function voxel(){
 const {g,m}=active,q=rows(),pick=shown();
 const i=pick.includes(z.focus)?z.focus:pick[0];
 const values=pick.map(v=>`<option value="${v}" ${v===i?'selected':''}>${q.neck.includes(v)?L('截面','Section'):L('瘤腔','Sac')} #${g.ids[v]}</option>`).join('');
 return `<div class="spread"><label class="picker">${L('体素索引','Voxel index')}<select data-pair="focus">${values}</select></label><span class="pairhint">XYZ　${g.xyz[i].map(x=>F(x,3)).join(' / ')} mm</span></div>
 <div class="pairinfo"><p>${L('坐标和速度沿数据发布者提供的 XYZ 轴。点击任一视图的采样点，在相同位置对照三向速度。','Positions and velocity components use the released XYZ axes. Pick a sample in either view for a matched comparison.')}</p></div>
 <div id="pair-voxel"></div><div class="paircurve long"><canvas id="pair-history"></canvas></div>
 <div class="pairkeys"><span><i data-ink="ref" style="background:${ink('ref')}"></i>MRI</span><span><i data-ink="${ea(z.arm)}" style="background:${ink(z.arm)}"></i>${label(z.arm)}</span> · ${L('速率','Speed')} mm/s</div>`
}
function lineage(){
 const {g,m}=active;
 const data=table([L('上游截面','Inlet plane'),L('体素数','Voxels'),L('均值','Mean')+' <small>mL/s</small>',L('最小','Min')+' <small>mL/s</small>',L('最大','Max')+' <small>mL/s</small>'],g.plane_flows.map((v,i)=>[i+1,g.counts[i],F(avg(v),4),F(Math.min(...v),4),F(Math.max(...v),4)]));
 const pairs=remote()?`<div class="pairinfo"><p>${L('两项 PURR 发布对应相同的两例。对照采用配套数据中的原始分辨率 MRI 帧，几何由其血管掩膜重建。数据提供方的增强速度、CFD 和粒子测速均未作为验证目标。','The two PURR releases describe the same two cases. We use native-resolution MRI frames and geometry from the registered masks. Enhanced velocities, source CFD and particle tracking were excluded from the target.')}</p></div>
 <div class="row">${link('https://doi.org/10.4231/FB9P-5991',L('配准数据','Registered data'))}${link('https://doi.org/10.4231/C6DE-N845',L('原始发布','Original release'))}${link('https://doi.org/10.1098/rsif.2019.0465','Brindise et al.')}${link('https://pubmed.ncbi.nlm.nih.gov/35042385/','Zhang et al.')}</div>
 <dl class="pairhash">${[[L('方案冻结','Design'),D.paired.design],[L('附加实验','Supplement'),D.paired.extension],[L('四周期预测锁定','Original predictions'),D.paired.predictions],...(D.paired.exploratory?[[L('追加方案','Post-outcome protocol'),D.paired.exploratory.plan]]:[]),[L('计算网格','Mesh'),m.cells_sha],[L('速度文件','Field archive'),m.fields_sha]].map(([k,v])=>'<dt>'+k+'</dt><dd>'+ea(v)+'</dd>').join('')}</dl>
 <div class="row pairlinks">${Object.keys({...D.paired.tables,...D.paired.exploratory?.tables}).map(f=>`<a class="out" download href="./data/paired/${ea(f)}">${I('download',14)} ${ea(f)}</a>`).join('')}</div>`:
 `<p class="pairinfo">${localNote()}</p>`;
 return `<div class="pairinfo"><p>${L('MRI 体素间距','MRI spacing')}　${g.spacing.map(v=>F(v,3)).join(' × ')} mm　 · 　${L('时间间隔','Interval')}　${F(g.dt*1e3,1)} ms　 · 　${L('截面像素面积','Pixel area')}　${F(g.area,3)} mm²</p></div>${data}${pairs}`
}
function detail(){
 return `<section class="card pad pairdetail gap"><div class="spread">${choices('tab',options(['agreement','margin','sample','diagnostic','lineage']),z.tab,L('评估细节','Comparison details'))}
 <div class="row">${btn('pa-group',L('全部入口报告','All inflows report'),'file-text','tiny')}${btn('pa-csv',L('导出时相','Phase CSV'),'download','text')}${btn('pa-data',L('配对数据','PGPAIR'),'file-json','text')}${btn('pa-values',L('速度明细','Vector CSV'),'file-spreadsheet','text')}</div></div>
 <div id="pair-body">${{agreement,margin:()=>marginPage(ctx()),diagnostic,sample:voxel,lineage}[z.tab]()}</div></section>`
}
export function shell(){
 return `<div class="pairpage">${intro()}${z.job==='extended'?`<p class="pdnotice">${followupLabel()}</p>`:''}${headerStats()}${detail()}</div>`
}

function readVoxel(){
 if(!$('#pair-voxel'))return;
 const {g,m}=active,q=rows(),i=+$('[data-pair=focus]').value,t=S.t;
 const u=vecAt(g.ref,g,i,t),at=[['MRI',g.ref],...m.arms.map(k=>[label(k),q.streams[k]])].map(([key,v])=>{
  const a=vecAt(v,g,i,t);
  return [key,...a.map(x=>signed(x*1000,2)),F(1000*Math.hypot(...a)),F(1e3*Math.hypot(...a.map((v,j)=>v-u[j])))]
 });
 $('#pair-voxel').innerHTML=table([L('数据','Source')+' · mm/s','X','Y','Z',L('速率','Speed'),L('矢量差模长','Vector difference')],at);
 const series=[g.ref,q.streams[z.arm]].map(v=>q.frames.map(p=>1000*Math.hypot(...vecAt(v,g,i,p.frame))));
 chart($('#pair-history'),series,t,{colors:[ink('ref'),ink(z.arm)],active:1})
}
export function draw(){
 if(!active||!$('.pairpage'))return;
 const {g,m}=active,q=rows(),p=q.frames[S.t],me=p[z.arm];
 $$('.pairpage .vessel').forEach((el,i)=>renderPaired(el,g,m,q,{mode:z.mode,key:z.arm,obj:camera(),id:z.id,limit:limit(),focus:z.focus,slice:z.slice},i===1,S.t));
 const style=$('.pairpage').style;
 style.setProperty('--graphA',ink('ref'));style.setProperty('--graphB',ink(z.arm));
 $$('.pairpage .pairkeys i[data-ink]').forEach(el=>{el.style.background=ink(el.dataset.ink)});
 tick([g.raw,m.waves[z.arm]],['MRI',label(z.arm)],g.period*1000,S.t,1,[ink('ref'),ink(z.arm)]);
 $('#pv-rmse').textContent=F(me.rmse_mm_s);
 $('#pv-angle').textContent=deg(p.common_angle?me.angle_deg:null);
 $('#pv-flow').textContent=F(p.reference_qin_ml_s,3)+' / '+F(me.qin_ml_s,3);
 $('#pv-flow').title='MRI / '+label(z.arm);
 const keys=z.metric==='flux'?['ref',...m.arms]:m.arms;
 const series=keys.map(k=>k==='ref'?q.frames.map(a=>a.reference_qin_ml_s):values(q,k,z.metric));
 chart($('#pair-curve'),series,S.t,{colors:keys.map(ink),pattern:keys.map(k=>k==='generic'?[5,4]:k==='scaled'?[1,3]:[]),active:keys.indexOf(z.arm),digits:z.metric==='flux'?2:0});
 pointHeader();readVoxel()
}
function showSample(i){
 z.tab='sample';z.focus=i;
 const el=$('.pairdetail');el.outerHTML=detail();
 observeSelect();
 draw();
 if(!S.expanded&&window.innerWidth<760)$('#pair-body').scrollIntoView({block:'nearest'})
}
function observeSelect(){
 const p=$('[data-pair=focus]');if(p)p.onchange=()=>{z.focus=+p.value;draw()}
}
function travel(id,job,api){
 api.stop();
 const hash=pageLink(id,id==='LOCAL'?'local':job);
 history.replaceState(null,'',hash);return api.render()
}
function phaseRows(){
 const {g,m}=active,q=rows();
 let rowsOut=[['case','experiment','sampling','arm','frame','phase','MRI_s','solver_s','inlet_MRI_ml_s','inlet_CFD_ml_s','n_sac','n_section','vector_RMSE_mm_s','speed_bias_mm_s','angle_common_deg','angle_pair_deg','MRI_inward_ml_s','model_inward_ml_s','MRI_outward_ml_s','model_outward_ml_s']];
 for(let p of q.frames)for(let k of m.arms){
  let v=p[k];rowsOut.push([pairTitle(z.id),z.job,z.view,k,p.frame,p.phase,g.period*p.phase,m.period*p.phase,g.raw[p.frame],m.waves[k][p.frame],q.n_sac,q.n_neck,v.rmse_mm_s,v.speed_bias_mm_s,p.common_angle?v.angle_deg:null,v.angle_deg,p.reference_qin_ml_s,v.qin_ml_s,p.reference_qout_ml_s,v.qout_ml_s])
 }
 return rowsOut
}
function exportVectors(){
 const {g,m}=active,q=rows(),v=[g.ref,...m.arms.map(k=>q.streams[k])];
 const columns=['case','experiment','sampling','voxel','region','x_mm','y_mm','z_mm','frame','phase',...['MRI',...m.arms].flatMap(k=>['u','v','w'].map(j=>k+'_'+j+'_m_s'))];
 let parts=['\ufeff'+columns.join(',')+'\r\n'];
 for(let p of q.frames){
  let block=[];
  for(let region of ['sac','neck'])for(let i of q[region]){
   block.push([remote()?'PG-'+z.id:'LOCAL',z.job,z.view,g.ids[i],region,...g.xyz[i],p.frame,p.phase,...v.flatMap(a=>vecAt(a,g,i,p.frame))].join(',')+'\r\n')
  }
  parts.push(block.join(''))
 }
 save(fileKey()+'-vectors.csv',new Blob(parts,{type:'text/csv;charset=UTF-8'}))
}
async function openLocal(f,api){
 if(!f)return;
 if(f.size>80*1024*1024)throw Error(L('配对文件上限为 80 MiB。','PGPAIR files must be 80 MiB or smaller.'));
 const x=JSON.parse(await f.text()),parsed=importPair(x);
 await checkPositions(parsed.g);
 const scores=tabulate(parsed.g,parsed.m);
 if(!scores.center)throw Error('PGPAIR · center');
 local={...parsed,scores,id:'LOCAL',job:'local'};
 if(S.page!=='paired')return;
 $('#dialog').close();z.view='center';resetCam('pairLocal');await travel('LOCAL','local',api)
}
function importDialog(){
 return modal(L('本机配对计算','Local paired evaluation'),`<div class="content"><p>${L('选择已获授权且去标识的 PGPAIR 文件。只在本浏览器内核对时相、三维坐标、体素重叠、单位和入口波形，再重算全部可用指标。','Open an authorized, de-identified PGPAIR file. This browser checks phase counts, coordinates, disjoint indices, units and inlet traces before recalculating the available scores.')}</p>
 <p>${L('使用“配对数据”可保存当前几何、原始采样值和当前求解设置下的各组速度。独立数据可按格式说明转换。加载本机文件后，公开研究仍可切换查看。','Download PGPAIR to save the geometry, measured vectors and all arms of the current solver setting. Use the format guide for independent data. Public results stay available when a local file is loaded.')}</p>
 <div class="row">${btn('pa-browse',L('选择文件','Choose file'),'folder-open','primary')}<a class="btn" download href="./data/PGPAIR_${L('CN','EN')}.txt">${I('file-text',16)} ${L('格式说明','Format guide')}</a><a class="btn" href="./data/pgpair.py.txt" download="pgpair.py">${I('download',15)} ${L('格式转换脚本','Converter')}</a>${local?btn('pa-remove',L('清除本机数据','Clear local data'),'trash-2','text'):''}</div></div>`)
}
function guide(){
 modal(L('读图与判读范围','Reading the comparison'),`<div class="content">
 <p>${L('左图为实测速度，右图为相同位置的计算速度。箭头是实际矢量的屏幕投影，颜色取三维模长，超过当前色标上限时饱和。误差视图在右侧显示速度矢量差的模长。','Left shows measured velocity and right shows the corresponding calculation. Arrows project 3D vectors onto the screen. Color encodes 3D magnitude and saturates at the selected scale maximum. In Error mode, right-hand colors denote the norm of the vector difference.')}</p>
 <p>${L('蓝色边界标出截面采样像素。红箭头是按正法向速度加权的流入方向投影。夹角按三维方向计算，仅统计所有组都能定义方向的时相。未定义值显示为横线。','Blue outlines mark the section pixels. Red arrows project the direction weighted by positive normal velocity. Angles use 3D directions and common valid phases. A dash indicates an undefined value.')}</p>
 <p>${L('矢量长度按速度线性缩放。色标上限对应约一个最小体素间距。显示层只影响图像，评分仍按所选取样区域计算。周期末点不重复。时间按原 MRI 周期显示，缩短周期实验按相位匹配。','Vector lengths scale with speed. The scale maximum spans about one minimum voxel pitch. Slice selection affects the picture only. Scores use the specified sampling domain. The last frame precedes the repeated endpoint. Times use the native MRI period. The shorter-period trial matches fractional phase.')}</p><p>${notice()}</p></div>`)
}
export function bind(api){
 if(z.tab==='margin')bindMargin(ctx(),()=>api.render());
 $$('.pairpage .vessel').forEach(el=>{controls(el,camera(),draw);bindPick(el,i=>{api.stop();showSample(i)})});
 for(let el of $$('[data-pair=job],[data-pair=view],[data-pair=slice],[data-pair=scale]')){
   el.onchange=()=>action('pa-'+el.dataset.pair,el.value,el,api).catch(()=>toast(L('没有完成切换。','Could not change the selection.')))
 }
 observeSelect();
 $('#pairfile').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';
  try{await openLocal(f,api)}catch(err){toast(L('文件核验失败。请检查格式、单位与区域分离。','Check the file format, units and separation of regions.')+(String(err.message).startsWith('PGPAIR')?' '+err.message.slice(0,80):''))}
 };
 $('#pair-curve').onclick=e=>{const r=e.target.getBoundingClientRect();api.stop();api.setPhase(Math.round((e.clientX-r.left-35)/(r.width-50)*(frames()-1)))}
}
export async function action(k,v,el,api){
 if(k.startsWith('pa-margin-'))return marginAction(k,v,ctx(),api);
 const q=rows();
 if(k==='pa-id')return travel(v,v==='LOCAL'?'local':z.job==='local'?'standard':z.job,api);
 if(k==='pa-job')return travel(z.id,v,api);
 if(k==='pa-check'){api.stop();z.tab='diagnostic';await api.render();$('.pairpage .pairdetail')?.scrollIntoView({block:'start'});return}
 if(k==='pa-report'||k==='pa-group'){
  api.stop();draw();const {report}=await import('./paired_report.js');
  if(S.page==='paired')await report(ctx(),fileKey(),notice(),k==='pa-group');return
 }
 if(k==='pa-unfocus'){z.focus=-1;z.tab='agreement';return api.render()}
 if(k==='pa-scale'){z.scale=+v;return api.render()}
 if(k==='pa-slice'){z.slice=+v;return api.render()}
 if(k==='pa-dome'){zoomTo(false);return}
 if(k==='pa-face'){if(z.mode!=='section'){z.mode='section';await api.render()}zoomTo(true);return}
 if(k==='mode'){z.mode=v;return api.render()}
 if(k==='pa-open'){api.stop();draw();return importDialog()}
 if(k==='pa-browse')return $('#pairfile').click();
 if(k==='pa-remove'){local=null;$('#dialog').close();if(!remote())return travel('111','standard',api);return api.render()}
 if(k==='pa-data')return save(fileKey()+'.pgpair',JSON.stringify(active.pack));
 if(k==='pa-values')return exportVectors();
 if(k==='pa-csv')return csv(fileKey()+'-phases.csv',phaseRows());
 if(k==='pa-how')return guide();
 if(k==='pa-neck'||k==='pa-inlet'){api.stop();api.setPhase(k==='pa-neck'?q.neck_peak:q.inlet_peak);return}
 if(k==='pa-tab'&&v==='sample'&&z.focus<0)z.focus=shown().find(i=>q.sac.includes(i))??shown()[0];
 const key=k.slice(3);
 if(['arm','view','tab','metric'].includes(key)){
  z[key]=v;rec('paired',{id:z.id,job:z.job,view:z.view,arm:z.arm});return api.render()
 }
}


export function agentReading(){
 const q=rows(),a=q.models[z.arm],p=q.frames[S.t],v=p[z.arm];
 const fmt=(x,u,k=2)=>Number.isFinite(x)?F(x,k)+u:'—';
 const metrics=[[L('时相','Phase'),(S.t+1)+' / '+q.frames.length],[L('当前相 RMSE','Frame RMSE'),fmt(v.rmse_mm_s,' mm/s')],[L('当前相射流夹角','Frame angle'),p.common_angle?fmt(v.angle_deg,'°'):'—'],[L('全周期 RMSE','Cycle RMSE'),fmt(a.rmse_mm_s,' mm/s')],[L('平均夹角','Mean angle'),fmt(a.mean_angle_deg,'°')],[L('入瘤流量 RMSE','Inward flux RMSE'),fmt(a.inward_flux_rmse_ml_s,' mL/s',3)]];
 const roi=L('瘤腔 '+q.n_sac+' 点，截面 '+q.n_neck+' 点。夹角仅使用共同可定义的时相。','The sac contains '+q.n_sac+' samples and the section '+q.n_neck+'. Angles use common valid phases only. ');
 let pointNote='';
 if(z.focus>=0&&shown().includes(z.focus)){
  const g=active.g,i=z.focus,u=vecAt(g.ref,g,i,S.t),d=vecAt(q.streams[z.arm],g,i,S.t),r=pointDifference(u,d);
  metrics.push([L('选中体素','Voxel ID'),String(g.ids[i])],[L('该点矢量误差','Local vector error'),fmt(1000*r.total,' mm/s')],[L('局部夹角','Local angle'),fmt(r.angle,'°')],[L('局部速率偏差','Local speed bias'),fmt(1000*r.gap,' mm/s')]);
  pointNote=L('局部夹角取两条速度向量的夹角，与截面射流夹角不同。','The local angle compares two vectors at one voxel. The jet angle uses the section. ')
 }
 const note=pointNote+roi+(z.job==='extended'?followupLabel()+' ':'')+(remote()?L('同一受试者的上游流量和瘤腔流速来自同次扫描的不同区域。独立重扫和大脑中动脉验证仍缺。','Upstream and sac measurements come from different regions of the same scan. Repeat acquisitions and matched MCA validation are still needed.'):L('本机文件只用于计算当前对照，无法据此确认同人来源。','The local file alone does not establish participant matching.'));
 return {title:remote()?caption():L('本地对照','Local comparison')+' · '+label(z.arm),metrics,note,selectable:true,ready:!!shown().length,refs:['PG42','PG43','PG44','PG45','PG60','PG64',...(z.job==='extended'?['PG65']:[])],phase:S.t,frames:q.frames.length,prompt:remote()?L('病例 '+z.id+' 参考场敏感性','Case '+z.id+' reference sensitivity'):''}

}
export function resolveProbe(p,t){
 const ids=shown(),{g}=active,q=rows();
 if(p.kind==='worst'){
  let i=-1,max=-1;
  for(let j of ids){
   const d=pointDifference(vecAt(g.ref,g,j,t),vecAt(q.streams[z.arm],g,j,t)).total;
   if(d>max){max=d;i=j}
  }
  return i>=0?{i}:{error:L('没有可见体素。','No visible voxel.')}
 }
 const i=ids.find(j=>String(g.ids[j])===String(p.index));
 return i==null?{error:L('请使用当前显示范围内的体素编号。','Use a voxel ID in the displayed subset.')}:{i}
}
export function chooseProbe(i,api){
 api.stop();z.focus=i;
 const el=$('[data-pair=focus]');if(el)el.value=String(i);draw()
}

