import {$,$$,D,S,L,F,I,ea,avg,btn,icons,group,cardTitle,title,flag,stat,checkRow,save,toast,num,data} from './core.js';
import {ras} from './volume.js';
import {selectedVolume,measured,editPackedMask,refocus} from './image.js';
import {compareCard,refreshCompare,notePeriod} from './study_note.js';
import {kitDownload} from './localtools.js';
import {records,jobProgress} from './run_history.js';
import {fromVolume,maskData,readExchange,equalMask,preflight,samples,validateConfig,parseQ,profile,nearestVertex} from './mesh_io.js';
import {locator,portName,centreAt,updateLocator,hookLocator} from './mesh_locator.js';
import {elementCard,drawElement,bindElement,actElement} from './element_view.js';
import {resolveVertex,reading} from './mesh_agent.js';
import {probeFields,originNote,scenePanel,portsPanel,analysisPanel,probePanel,bindViewer,viewerAction,drawViewer,saveDocument,savePhase,saveVTK,saveVertex,nameOfCase} from './mesh_result.js';
import {resetCam} from './viewer.js';
import {chart} from './plots.js';
import {studyFile} from './resource.js';
import {ready as here,transport} from './station.js';
let session=null,api,s,timer=0,watching=null,pending=false,serial=0,problem='',link='',lastLoaded='',liveURL='',fallback=null;
const privateMasks=new WeakMap();
const solved=()=>!!s?.box?.base?.config;
const activeMesh=()=>!!s?.box?.base&&equalMask(s.mask,s.box.mask);
const canSolve=()=>activeMesh()&&s.box.base.ready;
const busy=()=>pending||!!session?.busy||session?.caseRun?.status==='running';
export const camera=()=>'mesh',caption=()=>nameOfCase(s);
const copy=v=>structuredClone(v);
const exact=k=>Number.isFinite(k)?k:'';
const preset=()=>s?.id&&D.case_presets[s.id];
const defaultWave=()=>({order:1,steps:80,cycles:2,period_ms:896,values:(preset()?.q_ml_s||[]).join(', '),source:preset()?'preset':'custom'});
const getConfig=()=>validateConfig({order:s.w.order,steps:s.w.steps,cycles:s.w.cycles,period_ms:s.w.period_ms,q_ml_s:samples(s.w.values)});
export function samePlan(c,b){
 return !!c&&!!b&&['period_ms','order','cycles','steps'].every(k=>c[k]===b[k])&&Array.isArray(c.q_ml_s)&&Array.isArray(b.q_ml_s)&&c.q_ml_s.length===b.q_ml_s.length&&c.q_ml_s.every((q,i)=>Number.isFinite(q)&&q===b.q_ml_s[i])
}
function matchesPlan(c){try{return samePlan(getConfig(),c)}catch{return false}}
function comparePlan(){
 if(!solved()||!activeMesh()||matchesPlan(s.box.config))return '';
 const x=s.box.config,lines=c=>'P'+c.order+'/P1 · '+c.period_ms+' ms · '+c.cycles+' × '+c.steps+' · '+F(avg(c.q_ml_s),4)+' mL/s';
 let now='',delta='';
 try{
  const v=getConfig();now=lines(v);
  delta=v.q_ml_s.length===x.q_ml_s.length?L('波形最大逐点差 ','Largest sample difference ')+F(Math.max(...v.q_ml_s.map((a,i)=>Math.abs(a-x.q_ml_s[i]))),5)+' mL/s':L('采样数 ','Samples ')+x.q_ml_s.length+' → '+v.q_ml_s.length
 }catch{now=L('待更正','Review required')}
 return `<div class="callout warn gap-sm"><b>${L('计划参数与已完成任务不同','Current plan differs from the saved solve')}</b>
 <p>${L('三维场、报告和结果导出仍使用已完成任务。新参数需另行求解。','The viewer, reports and field exports use the saved solve. The edited plan needs a new solve.')}</p>
 <p>${L('已完成','Solved')} · ${lines(x)}<br>${L('当前计划','Current plan')} · ${now}<br>${delta}</p>
 <div class="row gap-sm">${btn('mx-reset-plan',L('恢复已求解参数','Restore solved inputs'),'rotate-ccw','tiny')}${s.tab==='solve'?'':btn('mx-step',L('查看计划参数','View plan'),'arrow-right','tiny','data-v="solve"')}</div></div>`
}
const inset=()=>s.mask.planes[s.selected];
const label=()=>s.id?'SUB-'+s.id+(s.edited?L(' · 已编辑',' · edited'):''):s.vol&&!s.vol.maskOnly?L('本机影像','Local image'):L('独立导入','File import');
function newState(mask,raw,ix){
 s={mask,raw,ix,tab:'cut',axis:2,zoom:1.1,selected:0,showAll:false,box:null,mode:'shell',seg:'distance',focus:2,ports:true,probe:0,probeActive:false,max:null,rev:0,approved:false};
 resetCam('mesh');problem='';return s
}
function attachWave(q,source){
 const {q_ml_s,period_ms,order=1,steps=80,cycles=2}=q;
 s.w={values:q_ml_s.join(', '),period_ms,order,steps,cycles,source};s.approved=false
}
function restoreVol(v,ix,q,reset){
 const prior=privateMasks.get(v),p=D.case_presets[v.id];
 const plans=prior?.planes||p?.planes||Array.from({length:3},()=>({center:ras(v.affine,ix),normal:[0,0,0]}));
 const mask=fromVolume(v,plans,prior?.split_last??p?.split_last??false);
 const raw=v.manual?v.labels.map((x,i)=>x+4*v.manual[i]):v.labels;
 if(s?.vol===v&&equalMask(s.mask,mask)){
  if(reset){s.ix=ix.slice();s.tab='cut'}
  return
 }
 const old=s?.vol===v?s:null;
 newState(mask,raw,ix.slice());
 Object.assign(s,{vol:v,id:v.id,image:v.maskOnly?null:v.image,edited:q.edited>0||!!v.manual?.some(Boolean)});
 s.w=old?.w||defaultWave();if(old){s.selected=old.selected;s.zoom=old.zoom;s.axis=old.axis}
 privateMasks.set(v,s.mask);
 if(!reset&&p)centreAt(s,plans[s.selected].center);
 if(old?.box)problem=L('标签已改变，旧网格已解除关联。请重新构网。','Labels changed. Build a new mesh before solving.')
}
function activate(doc,origin,id=null){
 const sameInput=s&&equalMask(s.mask,doc.mask);
 if(!sameInput||id){
  newState(copy(doc.mask),doc.raw,doc.mask.shape.map(x=>Math.floor(x/2)));
  centreAt(s,inset().center);s.w=defaultWave()
 }
 if(id){
  s.id=id;s.example=id;s.edited=false;
  const lab=D[id==='023'?'tof':'tof_'+id];
  if(lab?.labels===doc.mask.labels){const b=atob(lab.image);s.image=Uint8Array.from(b,c=>c.charCodeAt(0))}
 }
 if(doc.base){
  if(!id)s.example=null;
  s.box=doc;s.seg='distance';s.mode=doc.config?'section':'shell';
  s.ports=!doc.config;s.tab=doc.config?'result':'mesh';s.probe=nearestVertex(doc.view,doc.base.display.sections.distance.center);
  s.probeActive=false;s.origin=origin;s.focus=2;s.max=null;s.approved=false;
  if(doc.config)attachWave(doc.config,id?'preset':'loaded');
  resetCam('mesh')
 }else{
  if(doc.config)attachWave(doc.config,'loaded');
  s.tab=doc.target&&canSolve()&&s.box.base.mesh_sha256===doc.target?'solve':'cut';
  s.approved=false
 }
 problem=doc.target&&s.tab!=='solve'?L('输入已恢复。请重新构网后复核端口。','Inputs restored. Rebuild the mesh and review the ports.'):''
}
async function request(route,payload){
 if(!here())throw Error('Local only');
 const headers={'Content-Type':'application/json'};
 if(session?.token)headers['X-PulseGuard']=session.token;
 const r=await transport(route,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',headers,...(payload?{method:'POST',body:JSON.stringify(payload)}:{})});
 if(!r.ok)throw Error(({400:L('请复核输入的标签和参数。','Check labels and parameters.'),409:L('本机正在计算另一项任务。','Another job is running.'),503:L('请检查本机构网依赖和求解器。','Check local dependencies and solver.'),507:L('磁盘空间不足。','Not enough disk space.')})[r.status]||'HTTP '+r.status);
 return (route.startsWith('result/')||route.startsWith('quadratic/'))?r.arrayBuffer():r.json()
}
async function refresh(){
 if(!here()){session=null;return}
 try{
  const x=await request('session');
  if(x.api!==1||typeof x.token!=='string'||typeof x.geometry!=='boolean')throw Error('api');
  session=x
 }catch{session=null}
}
async function loadWorked(k){
 const rec=D.worked[k];if(!rec||!Object.hasOwn(D.worked,k)||!/^\d{3}$/.test(k))throw Error('Case');
 const epoch=++serial;
 const [d]=await Promise.all([studyFile('worked_'+k+'.json'),data(k==='023'?'tof':'tof_'+k)]);
 if(!d.ok)throw Error('HTTP '+d.status);
 const doc=await readExchange(await d.arrayBuffer(),rec.field);
 if(epoch!==serial||S.page!=='mesh')return;
 if(s&&!s.example)fallback=s;
 activate(doc,'example',k)
}
export async function setup(){
 await Promise.all([data('case_presets'),data('worked'),refresh()]);
 if(S.backFromStation&&s&&!S.buildMask&&!S.meshWave)return;
 const args=new URLSearchParams(location.hash.split('?')[1]||''),target=args.get('example');
 S.t=Number.isInteger(S.t)?num(S.t,0,19):3;
 if(location.hash!==liveURL){link='';liveURL=location.hash}
 if(target&&target!==link&&!S.buildMask&&Object.hasOwn(D.worked,target)){
  await loadWorked(target);
  if(S.page!=='mesh'||s?.example!==target)return;
  link=target;
  if(/^(?:[1-9]|1\d|20)$/.test(args.get('frame')||''))S.t=+args.get('frame')-1;
  if(['distance','binary','extended','hull'].includes(args.get('cut')))s.seg=args.get('cut');
  if(/^\d{1,8}$/.test(args.get('node')||'')&&+args.get('node')<s.box.base.anatomy.nodes){s.probe=+args.get('node');s.probeActive=true}
 }
 else if(!s||S.buildMask||s.vol&&!s.example&&!target){
   const {vol,ix,qc}=await selectedVolume();
   if(fallback?.vol===vol&&S.buildMask){s=fallback;fallback=null}
   restoreVol(vol,ix,qc,!!S.buildMask)
 }
 if(S.meshWave){attachWave({...s.w,q_ml_s:S.meshWave.q,period_ms:S.meshWave.rr},'mri');s.waveInfo=S.meshWave;delete S.meshWave;s.tab=canSolve()?'solve':'cut'}
 delete S.buildMask;
 if(!activeMesh())s.tab='cut';
 if(s.tab==='result'&&!solved())s.tab=canSolve()?'solve':'cut'
}
const choiceTab=()=>['cut','mesh','solve','result'].map((key,k)=>{
 const disabled=k===1&&!activeMesh()||k===2&&!canSolve()||k===3&&(!solved()||!activeMesh());
 return `<button type="button" data-act="mx-step" data-v="${key}" aria-pressed="${s.tab===key}" ${disabled?'disabled':''}><span>${k+1}</span>${[L('设置切面','Place cuts'),L('复核网格','Check mesh'),L('入口与求解','Inflow & solve'),L('对照结果','Compare')][k]}</button>`
}).join('');
const actionRows=()=>`<div class="card mxnav"><div class="mxsteps">${choiceTab()}</div>
 <div class="row mxextras">${btn('mx-file',L('导入文件','Open file'),'folder-open','tiny')}<input hidden type="file" accept=".pgmask,.pgmesh,.pgsolve,.pgfield" id="mx-in">
 ${session?.records?btn('mx-records',L('任务记录','Job history'),'history','tiny'):''}
 ${s.example&&fallback?btn('mx-back',L('返回我的分析','My analysis'),'arrow-left','tiny'):''}
 <label class="mx-saved">${I('box',15)} <select id="mx-example" aria-label="${L('打开已计算实例','Open a solved example')}"><option value="">${L('已求解实例','Solved cases')} · ${Object.keys(D.worked).length}</option>${Object.entries(D.worked).map(([id,x])=>`<option value="${id}" ${s.example===id&&activeMesh()&&solved()&&s.tab==='result'?'selected':''}>SUB-${id} · P${x.order}/P1 · ${x.tets.toLocaleString('en-US')} ${L('单元','cells')}</option>`).join('')}</select></label>
 ${session?.geometry?'':btn('ws-connect',L('连接本机','Connect locally'),'laptop-minimal','tiny')}</div></div>`;
function stepInputs(){
 const p=inset(),split=s.mask.split_last;
 const vec=(key,text)=>`<div class="mxvec"><span class="fine">${text}</span><div>${['R','A','S'].map((name,i)=>`<label>${name}<input type="number" step="any" data-vec="${key}" data-index="${i}" value="${exact(p[key][i])}"></label>`).join('')}</div></div>`;
 return `<section class="card pad">${cardTitle('crosshair',L('端面定位','Port placement'),flag(s.image?L('影像与标注','Image + labels'):L('仅标签','Mask only'),'info'))}
 <div class="mxpills">${group('mx-tab',[0,1,2].map(k=>[k,portName(k,split)]),s.selected,L('端面编号','Port ID'),'small')}</div>
 ${vec('center',L('中心 · mm','Centre · mm'))}
 <div class="row gap-sm">${btn('mx-center',L('使用十字线位置','Use crosshair'),'crosshair','tiny')}${btn('mx-fit',L('跳至中心','Go to centre'),'focus','tiny')}</div>
 ${vec('normal',L('朝外的法向量','Outward normal'))}
 <div class="row gap-sm">${btn('mx-vector',L('指向十字线','Aim at crosshair'),'arrow-up-right','tiny')}${btn('mx-flip',L('反向','Flip'),'rotate-ccw','tiny')}</div>
 <p class="fine gap-sm">${L('先选血管内的中心，再将十字线移到要切除的一侧，用两点确定法向。坐标来自 NIfTI 空间变换。','Pick a centre within the lumen. Move the crosshair to the segment to remove, then aim the normal at it. Positions use the image transform.')}</p>
 <label class="tickbox gap-sm"><input id="mx-split" type="checkbox" ${split?'checked':''}>${L('末切面穿过两支，共三个出口','Last cut crosses two branches, giving three outlets')}</label>
 ${preset()?btn('mx-default',L('恢复该例切面','Restore example cuts'),'rotate-ccw','text gap-sm'):''}
 </section>`
}
function cutCheck(){
 let info,checks,why='';
 try{info=maskData(s.mask);checks=preflight(s.mask,info.raw)}catch(e){why=e.message}
 const safe=checks?.every(x=>x.safe),fit=checks?.[0]?.neck;
 const sample=s.id&&Object.hasOwn(D.worked,s.id)?s.id:'';
 const cm=checks?.map((u,k)=>checkRow(u.safe?'ok':'review',portName(k,s.mask.split_last),F(u.gap,2)+' mm',L('切除侧前景体素 ','Foreground voxels beyond cut ')+u.out)).join('')||'';
 return `${cardTitle('shield-check',L('切面预检','Check cut positions'),flag(safe?L('可构网','Ready to mesh'):L('需复核','Review'),safe?'ok':'review'))}
 <p class="fine">${L('下列数值为瘤囊体素中心至各裁切面的最小保留距离。每项必须大于 0.02 mm。','Minimum clearance from sac voxel centres on the retained side of each cut. Every value must exceed 0.02 mm.')}</p>
 ${fit?checkRow('ok',fit.manual?L('手工瘤颈','Manual neck'):L('接触带瘤颈','Contact band'),fit.active+' vox',L('连通性通过，覆盖接触带 ','Connected. Band coverage ')+fit.overlap+' / '+fit.contact+' vox · '+L('瘤囊中心到平面 ','Sac centroid to plane ')+F(fit.clearance,2)+' mm'):''}
 ${cm}${why?'<p class="fine warn gap-sm">'+ea(why)+'</p>':''}
 ${info?`<p class="fine gap-sm">${L('载瘤动脉','Artery')} ${info.p} · ${L('瘤囊','Sac')} ${info.s} · ${L('手工瘤颈','Manual neck')} ${info.neck} vox</p>`:''}
 <div class="row gap-sm">${btn('mx-download-mask',L('导出 .pgmask','Save .pgmask'),'download',session?.geometry?'tiny':'primary',safe?'':'disabled')}
 ${session?.geometry?btn('mx-build',busy()?L('本机忙','Local job active'):L('在本机构网','Build mesh locally'),'cpu','primary',safe&&!busy()?'':'disabled'):''}
 ${!activeMesh()&&sample?btn('mx-worked',L('对照公开实例 ','Open worked case ')+sample,'box','tiny','data-v="'+sample+'"'):''}
  ${activeMesh()?btn('mx-step',L('查看网格','Inspect mesh'),'arrow-right','tiny','data-v="mesh"'):''}</div>
 ${!activeMesh()&&sample?`<p class="fine gap-sm">${L('公开实例保留原始标签和指定裁面。修改后须重新构网，可用“返回我的分析”恢复当前操作。','Worked cases keep their original labels and cuts. Edited inputs require a new mesh. Use My analysis to return to your edits.')}</p>`:''}
 ${kitDownload()}
 <p class="fine gap-sm">${session?.geometry?L('仅向本机服务传递掩膜和裁切参数，不发送灰度影像。','Only labels and cut parameters are passed to this computer. Grayscale images stay in this tab.'):L('将 .pgmask 拖到本机版 Geometry.cmd，然后在此导入 review.pgmesh。','Drop the .pgmask on Geometry.cmd in the local kit, then open review.pgmesh here.')}</p>`
}
function solvePanel(){
 const op=(key,txt,opts)=>`<label>${txt}<select data-opt="${key}">${opts.map(([u,t])=>`<option value="${u}" ${s.w[key]===u?'selected':''}>${t}</option>`).join('')}</select></label>`;
 const m=measured(),i=s.waveInfo;
 return `<section class="card pad mxform">${cardTitle('waves',L('入口波形','Inlet waveform'))}
 <div class="spread mxwrap"><label class="fine" for="mx-q">${L('等间距 12 或 20 点，不重复终点','12 or 20 evenly spaced samples, no repeated endpoint')} · mL/s</label>
 <div class="row">${btn('mx-qcsv',L('载入 CSV','Load CSV'),'upload','tiny')}<input type="file" accept=".csv,.txt" id="mx-csv" hidden>${m?btn('mx-trace',L('使用当前测流','Use current MRI'),'waves','tiny'):''}
 ${preset()?btn('mx-wave-default',L('恢复示例','Reset samples'),'history','tiny'):''}</div></div>
 <textarea id="mx-q" rows="3" maxlength="2500" spellcheck="false">${ea(s.w.values)}</textarea>
 <div class="mxplot"><canvas id="mx-preview"></canvas></div><div class="fine" id="mx-overview"></div>
 <p class="fine gap-sm" id="mx-source">${s.w.source==='mri'&&i?ea(i.trace)+' · '+L('截面 ','plane ')+ea(i.plane)+(i.review.length?' · '+L('相邻切面或阈值敏感，请复核。','Review neighbouring planes or thresholds.'):''):s.w.source==='preset'?L('公开测流与几何未配对。','Public example with unpaired inflow.'):L('外部或手工波形，请核实采样次序和周期。','Manually entered or imported samples. Check the order and cycle duration.')}</p>
 <div class="mxconfig gap">${op('order',L('速度 / 压力','Velocity / pressure'),[[1,'P1 / P1'],[2,'P2 / P1']])}${op('cycles',L('心动周期数','Cycles'),Array.from({length:9},(_,i)=>[i+2,i+2]))}
 ${op('steps',L('每周期步数','Steps per cycle'),[[80,80],[160,160]])}
 <label>${L('周期','Period')} · ms<input id="mx-rr" type="number" min="250" max="3000" step="any" value="${exact(s.w.period_ms)}"></label></div>
 <p class="fine gap-sm">${L('两组使用同一网格和周期。通用入口均值 2.5 mL/s，输入组使用上方数值的傅里叶插值。正向流量上限 20 mL/s，周期 250–3000 ms。导出末周期 20 个相位。','Both arms use the same mesh and cycle length. Generic mean flow is 2.5 mL/s. Supplied samples are Fourier-interpolated. Use positive samples up to 20 mL/s and a 250–3000 ms period. The last cycle yields 20 phases.')}</p>
 </section>`
}
function confirmation(){
 const direct=session?.geometry&&session?.solver;
 return `<section class="card pad">${cardTitle('cpu',L('确认求解','Confirm solve'))}
 <p class="fine mxhash">SHA-256 · ${s.box.base.mesh_sha256}</p>
 <label class="mxconsent gap"><input type="checkbox" id="mx-accept" ${s.approved?'checked':''}><span>${L('我已检查入口、出口、瘤颈、单位与流量。使用去标识数据，仅用于研究。','I reviewed the inlet, outlets, neck, units and flow values. Data are de-identified and for research only.')}</span></label>
 <div id="mx-guard" role="status"></div>
 <div class="row gap">${btn('mx-download-solve',L('导出 .pgsolve','Save .pgsolve'),'download',direct?'':'primary','disabled')}
 ${direct?btn('mx-solve',L('运行本机 COMSOL','Run local COMSOL'),'play','primary','disabled'):''}</div>
 <p class="fine gap-sm">${direct?L('求解会复建网格并核对校验值。请保持本机服务运行，完成后在此接收结果。','The solver rebuilds the mesh and checks its digest. Keep the local service running to receive the result here.'):L('将 .pgsolve 拖入本机版 Geometry.cmd，完成后在此打开 result.pgfield。','Drop the .pgsolve onto Geometry.cmd in the local kit. Open the completed result.pgfield here.')}</p>${kitDownload()}
 </section>`
}
function operations(){
 return `<section class="card pad">${cardTitle('download',L('分析文件','Analysis files'))}
 <div class="row">${s.tab==='mesh'&&canSolve()?btn('mx-step',L('设置入口和求解','Set inflow and solve'),'arrow-right','primary','data-v="solve"'):''}
 ${solved()?btn('mx-doc',L('导出报告','Save report'),'file-text',s.tab==='result'?'primary':'')+btn('mx-data',L('四截面 CSV','Four-section CSV'),'download','tiny'):''}
 ${s.tab==='result'&&s.example&&solved()?btn('mx-share',L('复制相位与节点链接','Copy phase and vertex link'),'link','tiny'):''}
  ${btn('mx-output',solved()?'.pgfield':'.pgmesh','download','tiny')}${s.tab==='mesh'?btn('mx-vtk','VTK','download','tiny'):''}${btn('mx-download-mask','.pgmask','download','tiny')}</div>
 <p class="fine gap-sm">${L('文件含空间坐标和标签。线性 VTK 只保存顶点值。二次速度需在单元面板载入高阶场，另存十节点 VTK。','Files include coordinates and labels. Linear VTK stores vertices only. To export ten-node cells, open the quadratic field in the in-cell panel.')}</p>
 </section>`
}
const how=()=>`<details class="card pad mxhow"><summary>${L('本机求解与文件交换','Local solves and file exchange')}</summary>
 <div class="content gap-sm"><ol><li>${L('从“影像复核”编辑或导入 NIfTI 标签。裁切支持一进两出，或末平面切过两支的一进三出。','Edit or import NIfTI labels under Images. Place one inlet and two outlets, or three outlets when the final cut intersects two branches.')}</li>
 <li>${L('通过「全部工具」连接本机，或用 Preview_CN.cmd 打开本机版，可直接构网。也可以导出 .pgmask，拖到本机 Geometry.cmd，在此载入 review.pgmesh。','Connect from All tools or use Preview_EN.cmd to mesh directly. Alternatively, export .pgmask, drop it on Geometry.cmd locally and open review.pgmesh here.')}</li>
 <li>${L('检查端口、贴壁面和入口波形。文件模式导出 .pgsolve，使用同一脚本运行。Python 构网需 numpy、scipy、nibabel、scikit-image 和 tetgen，求解需本机授权的 COMSOL 6.2。','Confirm ports, wall-attached neck and waveform. For file exchange, pass .pgsolve to the same local script. Meshing needs NumPy, SciPy, nibabel, scikit-image and TetGen. Solving needs a licensed local COMSOL 6.2 installation.')}</li>
 <li>${L('打开 result.pgfield 查看两组速度、压力和四种瘤颈通量。校验值用于检测文件变化，不能证实外部文件的来源。','Open result.pgfield for both velocity and pressure fields and four neck definitions. Checksums detect file changes. They cannot authenticate the source of an external file.')}</li></ol>
 <p>${L('文件和标签不上传公网。本机计算保存在 runs 目录。离开前请导出结果，刷新会清除浏览器内的编辑。','Labels and files stay off the public server. Local calculations are kept under runs. Export before refreshing to preserve in-memory changes.')}</p></div></details>`;
function statusBox(){
 const r=session?.caseRun,done=r&&r.status==='done'&&lastLoaded!==r.id;
 let message=problem?'<p class="warn">'+ea(problem)+'</p>':'';
 if(session?.busy||pending)message+=`<p>${r?.status==='running'?(r.kind==='mask'?L('正在构建并检查网格','Meshing and checking topology'):'COMSOL · '+jobProgress(r)):L('正在处理本机任务','Processing a local job')} · ${L('可切换页面后返回','You can return later')}</p>`;
 else if(r?.status==='failed'&&lastLoaded!==r.id&&watching===r.id)message+=`<p class="warn">${ea(r.error)} · runs/${ea(r.id)}/solve.log</p>`;
 else if(done&&!pending)message+=`<div class="row">${L('本机有已完成的任务','A local job is ready')} · ${ea(r.id.slice(0,10))} ${btn('mx-receive',r.kind==='mask'?L('载入网格','Load mesh'):L('载入结果','Load result'),'download','tiny')}</div>`;
 return message
}
export function shell(){
 const env=session?.geometry?session.solver?L('本机服务与求解器可用','Local mesher and solver available'):L('本机构网可用','Local mesher available'):here()?L('请检查本机服务或使用文件交换','Check the local service or use files'):L('在线版 · 可连接本机或交换文件','Online · connector or files');
 const guide=L('按当前标签生成独立分析。解剖和测流是否来自同一个体，需由研究者核实。','Start a separate analysis from the current labels. Inflow and anatomy pairing must be checked independently.');
 const summary=s.tab==='result'?nameOfCase(s)+' · '+s.box.config.period_ms+' ms · '+s.box.config.cycles+L(' 个周期 · 末周期 20 相',' cycles · 20 final-cycle phases'):guide;
 const tag=s.example?L(' · 公开重建实例',' · worked reconstruction'):s.origin==='file'?L(' · 导入记录',' · imported record'):'';
 const returnTab=group('mx-route',[['tof',L('解剖复核','Anatomy'),'scan-line'],['mri',L('截面测流','Flow MRI'),'waves'],['mesh',L('构网与求解','Mesh & solve'),'cpu']],'mesh',L('影像类型','MRI series'));
 const intro=title('MRI / '+label()+tag,L('构网与血流求解','Mesh and solve'),summary,returnTab);
 const body=s.tab==='cut'?`<div class="stack">${locator(s)}<section class="card pad" id="mx-checks">${cutCheck()}</section></div><div class="stack">${stepInputs()}${how()}</div>`:s.tab==='solve'?`<div class="stack">${solvePanel()}${compareCard(null)}${confirmation()}</div><div class="stack">${portsPanel(s)}${how()}</div>`:s.tab==='mesh'?`<div class="stack">${scenePanel(s)}${operations()}</div><div class="stack">${portsPanel(s)}${how()}</div>`:`<div class="stack">${scenePanel(s)}${probePanel(s)}${elementCard(s)}${operations()}</div><div class="stack">${analysisPanel(s)}${portsPanel(s)}</div>`;
 return intro+actionRows()+`<div class="spread mxcontext"><span class="fine">${env}</span><span class="fine">${L('数值研究 · 非诊疗用途','Numerical research · no clinical use')}</span></div>
 <div id="mx-plan" aria-live="polite">${comparePlan()}</div><div id="mx-status" role="status" aria-live="polite">${statusBox()}</div><div class="grid mxgrid">${body}</div>`
}
function profileCheck(){
 if(!$('#mx-q'))return;
 let why='',ok=false,canvas=$('#mx-preview');
 try{
  const c=getConfig(),q=c.q_ml_s,v=profile(q,181),lo=Math.min(...v),hi=Math.max(...v);
  refreshCompare({kind:'mesh',q,rr:c.period_ms,venc:s.w.source==='mri'?s.waveInfo?.venc:null,area:s.box?.base.anatomy.ports[0]?.area_mm2});
  chart(canvas,[v],-1,{fill:true});
  $('#mx-overview').textContent=L('重建波形均值 ','Reconstructed mean ')+F(avg(q),3)+' mL/s · '+L('范围 ','range ')+F(lo,3)+'–'+F(hi,3)+' mL/s';
  ok=true
 }catch(e){refreshCompare(null);why=e.message;canvas.width=canvas.width;$('#mx-overview').textContent=''}
 if(!why&&busy())why=L('本机已有计算进行中。','A local job is in progress.');
 const low=session&&session.mb<=(s.w.order===2?3200:1300);if(low)why=L('本机磁盘余量不足，请检查。','Check available local disk space.');
 $('#mx-guard').textContent=why;
 if($('[data-act="mx-solve"]'))$('[data-act="mx-solve"]').disabled=!ok||!s.approved||busy()||low;
 $('[data-act="mx-download-solve"]').disabled=!ok||!s.approved
}
function updateStatus(){
 if(S.page!=='mesh')return;
 const el=$('#mx-status');if(el)el.innerHTML=statusBox();
 if($('#mx-checks'))$('#mx-checks').innerHTML=cutCheck();
 profileCheck()
}
function unconfirm(){
 s.approved=false;if($('#mx-accept'))$('#mx-accept').checked=false
}
function problemOf(e){
 problem=e instanceof SyntaxError?L('文件格式不正确。','Invalid document.'):String(e.message||e).slice(0,270);
 updateStatus();toast(problem)
}
async function receive(t,user){
 if(pending||t.status!=='done')return;
 pending=true;updateStatus();
 const anchor=s,rev=s.rev;
 try{
  const x=await readExchange(await request('result/'+t.id),t.sha256);
  if(s!==anchor||s.rev!==rev||S.page!=='mesh')return;
  if(!user&&(x.config&&!matchesPlan(x.config)||!equalMask(x.mask,s.mask)||s.tab!==(t.kind==='mask'?'cut':'solve')))return;
  if(user&&(!equalMask(x.mask,s.mask)||x.config&&!matchesPlan(x.config))&&!confirm(L('载入另一份本机任务？未保存的求解设置会被替换。','Load another local job and replace unsaved solver settings?')))return;
  x.jobId=t.id;activate(x,'local');wipeLink();lastLoaded=t.id;watching=null;pending=false;await api.render();window.scrollTo(0,0)
 }catch(e){problemOf(e)}finally{pending=false;updateStatus()}
}
async function follow(){
 clearTimeout(timer);if(S.page!=='mesh'||!here())return;
 await refresh();
 if(S.page!=='mesh')return;
 const t=session?.caseRun;
 if(!session&&watching)problem=L('本机服务连接中断。请检查服务，或从 runs 目录导入结果。','The local session disconnected. Check the service or import from runs.');
 if(t?.id&&t.id===watching&&t.status==='done'){await receive(t,false);return}
 updateStatus();
 if(session?.busy)timer=setTimeout(follow,2400)
}
async function submit(kind){
 if(pending||busy())return;
 const solve=kind==='case';if(solve&&(!canSolve()||!s.approved))return;
 if(solve&&!confirm(L('确认在本机启动两组 COMSOL 计算并保存结果？','Start both COMSOL solves and save results on this computer?')))return;
 const payload=solve?job():copy(s.mask);
 if(!solve&&!preflight(payload,maskData(payload).raw).every(q=>q.safe))throw Error(L('切面需复核。','Review the cut planes.'));
 pending=true;problem='';updateStatus();
 try{
  const task=await request(kind,payload);
  watching=task.id;session.caseRun=task;session.busy=true
 }finally{pending=false;updateStatus();timer=setTimeout(follow,950)}
}
function job(){
 if(!s.approved||!canSolve())throw Error(L('需复核网格并确认','Review the mesh and confirm'));
 return {schema:'pg.solve/1',mask:copy(s.mask),confirmed:true,mesh_sha256:s.box.base.mesh_sha256,...getConfig()}
}
function changed(){
 unconfirm();s.rev++;problem='';
 if(s.vol)privateMasks.set(s.vol,s.mask);
 if(s.example&&!activeMesh()){s.edited=true}
 const steps=$('.mxsteps');if(steps)steps.innerHTML=choiceTab();
 if(s.mask.planes.every(p=>p.center.every(Number.isFinite)&&p.normal.every(Number.isFinite)))updateLocator(s);
 updateStatus()
}
function waveChange(){
 unconfirm();s.rev++;profileCheck();if($('#mx-plan'))$('#mx-plan').innerHTML=comparePlan()
}
function setFlowFile(q){
 s.w.values=q.join(', ');s.w.source='custom';waveChange()
}
export function draw(){
 if(!s||S.page!=='mesh')return;
 if(s.tab==='cut')updateLocator(s);
 else if(s.tab==='solve')profileCheck();
 else{drawViewer(s);if(s.tab==='result')drawElement(s)}
}
export function bind(t){
 $('#mx-example').onchange=e=>{
  const id=e.target.value;if(!Object.hasOwn(D.worked,id))return;
  e.target.disabled=true;
  action('mx-worked',id,e.target,t).finally(()=>{if($('#mx-example')===e.target)e.target.disabled=false})
 };
 api=t;const embed=s;
 clearTimeout(timer);
 if(session?.busy||session?.caseRun?.status==='done'&&watching===session.caseRun.id&&lastLoaded!==watching)timer=setTimeout(follow,1100);
 $('#mx-in').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return;
  const token=++serial;
  try{
   if(file.size>150*1024**2||!/\.(pgfield|pgmask|pgmesh|pgsolve)$/i.test(file.name))throw Error(L('请检查文件扩展名与大小','Check file type and size'));
   const x=await readExchange(await file.arrayBuffer());
   if(S.page!=='mesh'||embed!==s||token!==serial)return;
   if(!equalMask(x.mask,s.mask)&&!confirm(L('此文件含另一份标签或切面。打开后会切换当前分析。','This file contains other labels or cuts. Open it as a separate analysis?')))return;
   if(s.vol&&!equalMask(x.mask,s.mask))fallback=s;
   activate(x,'file');wipeLink();await api.render();window.scrollTo(0,0)
  }catch(err){problemOf(err)}
 };
 if(s.tab==='cut'){
  hookLocator(s);
  $$('[data-vec]').forEach(el=>{
    el.oninput=()=>{inset()[el.dataset.vec][+el.dataset.index]=el.valueAsNumber;changed()}
  });
  $('#mx-split').onchange=e=>{s.mask.split_last=e.target.checked;changed();api.render()}
 }else if(s.tab==='solve'){
   $('#mx-q').oninput=e=>{
    s.w.values=e.target.value;s.w.source='custom';$('#mx-source').textContent=L('手工输入，请复核单位和周期。','Manual input. Verify units and period.');waveChange()
   };
   $('#mx-rr').oninput=e=>{s.w.period_ms=e.target.valueAsNumber;waveChange()};
   for(let el of $$('[data-opt]'))el.onchange=()=>{s.w[el.dataset.opt]=+el.value;waveChange()};
   $('#mx-accept').onchange=e=>{s.approved=e.target.checked;profileCheck()};
   $('#mx-csv').onchange=async e=>{
    const file=e.target.files[0];e.target.value='';if(!file)return;
    try{
     if(file.size>131072)throw Error('CSV · 128 KiB');
     const q=parseQ(await file.text());profile(q);
     if(S.page!=='mesh'||s!==embed||s.tab!=='solve')return;
     setFlowFile(q);await api.render()
    }catch(err){problemOf(err)}
   }
 }else{bindViewer(s,api);if(s.tab==='result')bindElement(s,api,request)}
}
function wipeLink(){
 const u=new URL(location.href);u.hash='mesh';window.history.replaceState(null,'',u);liveURL=location.hash;link=''
}
async function route(v){
 if(v==='mesh')return;
 if(v==='tof'){
  if(s.vol)refocus(s.ix);
  else{
   if(!confirm(L('将本文件的标签带入影像编辑器？文件不含灰度影像。','Open the labels in Images? The file has no grayscale scan.')))return;
   await selectedVolume();
   const v=editPackedMask(s.mask,s.raw);
   if(!v)return;
   privateMasks.set(v,s.mask);s.vol=v;s.image=null;s.example=null;refocus(s.ix)
  }
 }
 S.im.tab=v;api.go(v==='mri'?'image?mri':'image')
}
export async function action(k,v,el,a){
 api=a;if(!s||!k.startsWith('mx-')&&k!=='mode')return;
 try{
  if(k.startsWith('mx-fe-'))return await actElement(s,k,api,request);
  if(k==='mx-reset-plan'&&solved()&&activeMesh()){
    if(confirm(L('丢弃计划中的入口参数，更换为已完成任务的设置？','Discard the edited plan and restore the solved settings?'))){
      attachWave(s.box.config,'loaded');waveChange();return api.render()
    }
    return
  }
  if(k==='mx-use-note'){
    const rr=notePeriod();if(!rr||s.tab!=='solve'||!canSolve())return;
    if(!confirm(L('复核记录周期为 ','Use the reviewed period of ')+rr+L(' ms？仅修改计划周期，不改入口采样。原测流时间不变，需再次确认求解。',' ms? Only the planned period will change. Inlet samples and measured timing stay intact. Review the solve again.')))return;
    s.w.period_ms=rr;$('#mx-rr').value=rr;waveChange();return api.render()
  }
  if(k==='mx-file')return $('#mx-in').click();
  if(k==='mx-records'&&here()){await refresh();return await records(request,'custom',t=>receive(t,true))}
  if(k==='mx-receive')return await receive(session.caseRun,true);
  if(k==='mx-route')return await route(v);
  if(k==='mx-build')return await submit('geometry');
  if(k==='mx-solve')return await submit('case');
  if(k==='mx-output')return save('PulseGuard-'+s.box.base.mesh_sha256.slice(0,10)+(solved()?'.pgfield':'.pgmesh'),s.box.text);
  if(k==='mx-doc'){api.stop();return await saveDocument(s)}
  if(k==='mx-share'&&s.example&&activeMesh()&&solved()&&s.tab==='result'){
   const u=new URL(location.href);
   u.search='?lang='+L('zh','en');u.hash='mesh?example='+s.example+'&frame='+(S.t+1)+'&cut='+s.seg+'&node='+s.probe;
   history.replaceState(null,'',u);link=s.example;liveURL=location.hash;
   try{await navigator.clipboard.writeText(u.href);toast(L('已复制当前相位与节点链接。','Phase and vertex link copied.'))}
   catch{toast(L('链接已更新，可从地址栏复制。','Link updated. Copy it from the address bar.'))}
   return
  }
  if(k==='mx-data')return savePhase(s);
  if(k==='mx-vertex')return saveVertex(s);
  if(k==='mx-vtk')return saveVTK(s);
  if(k==='mx-qcsv')return $('#mx-csv').click();
  if(k==='mx-download-mask'){
    if(!preflight(s.mask,maskData(s.mask).raw).every(q=>q.safe))throw Error(L('需复核裁切面','Check the cut planes'));
    return save('PulseGuard.pgmask',JSON.stringify(s.mask))
  }
  if(k==='mx-download-solve')return save('PulseGuard.pgsolve',JSON.stringify(job()));
  if(k==='mx-back'&&fallback){s=fallback;fallback=null;wipeLink();return await api.render()}
  if(k==='mx-worked'){
    const u=new URL(location.href);u.hash='mesh?example='+v;window.history.replaceState(null,'',u);link='';liveURL='';
    return await api.render()
  }
  if(k==='mx-step'){
    if(v!=='cut'&&!activeMesh()||v==='solve'&&!canSolve()||v==='result'&&!solved())return;
    s.tab=v;unconfirm();if(v==='mesh')s.ports=true;
    if(v==='result'&&s.mode==='shell')s.mode='section';
    await api.render();window.scrollTo(0,0);return
  }
  if(k==='mx-trace'){
    const m=measured();if(!m)return;attachWave({...s.w,q_ml_s:m.q,period_ms:m.rr},'mri');s.waveInfo=m;waveChange()
  }else if(k==='mx-wave-default'){
    const p=preset();attachWave({...s.w,q_ml_s:p.q_ml_s,period_ms:p.period_ms},'preset');waveChange()
  }else if(k==='mx-default'){
    s.mask.planes=copy(preset().planes);s.mask.split_last=preset().split_last;
    centreAt(s,inset().center);changed()
  }else if(k==='mx-axis')s.axis=+v;
  else if(k==='mx-minus'||k==='mx-plus'){s.zoom=num(s.zoom*(k==='mx-plus'?1.25:.8),.75,7);return draw()}
  else if(k==='mx-prev'||k==='mx-next'){s.ix[s.axis]=num(s.ix[s.axis]+(k==='mx-next'?1:-1),0,s.mask.shape[s.axis]-1);return draw()}
  else if(k==='mx-port'||k==='mx-tab'||k==='mx-fit'){
    if(k!=='mx-fit')s.selected=Math.min(+v,2);
    if(k==='mx-port')s.tab='cut';
    if(inset().center.every(Number.isFinite))centreAt(s,k==='mx-port'?s.box.base.anatomy.ports[+v].center:inset().center)
  }else if(k==='mx-flip'||k==='mx-center'||k==='mx-vector'){
    const p=inset(),pos=ras(s.mask.affine,s.ix);
    if(k==='mx-center')p.center=pos;
    else if(k==='mx-vector'){
      const a=pos.map((x,i)=>x-p.center[i]),h=Math.hypot(...a);
      if(!(h>1.e-6))throw Error(L('将十字线移至要切除的一侧。','Move the crosshair to the side you want to remove.'));
      p.normal=a.map(x=>x/h)
    }else p.normal=p.normal.map(x=>-x);
    changed()
  }else if(!viewerAction(s,k,v))return;
  await api.render()
 }catch(e){problemOf(e)}
}

export function resolveProbe(point,t){return resolveVertex(s,point,t)}
export function chooseProbe(i,api){
 s.probe=i;s.probeActive=true;probeFields(s);api.draw()
}
export function agentReading(){
 if(s.tab==='result'&&solved()&&activeMesh())return reading(s,S.t,label(),originNote(s));
 const yes=v=>v?L('是','Yes'):L('否','No');
 const metrics=[[L('端面数','Port planes'),s.mask?.planes?.length??'—'],[L('网格匹配','Matching mesh'),yes(activeMesh())],[L('几何可求解','Geometry ready'),yes(canSolve())],[L('人工确认','User review'),yes(s.approved)]];
 const note=(!activeMesh()?L('网格缺失或与当前掩膜不匹配，请重新构网。','Build a matching mesh for this mask first. '):!canSolve()?L('检查端面、连通性与网格质量。','Review the ports, connectivity and mesh quality. '):L('启动前还需检查波形、单位、入口出口与求解设置。','Check the waveform, units, ports and solver settings before launching. '))+L('COMSOL 由本机求解服务执行。网页可导出任务并回读结果。','COMSOL runs through the local solver service. This site exports jobs and reads their results.');
 return {title:label(),metrics,note,refs:['PG49','PG50','PG51','PG53'],prompt:L('二次速度场怎么插值','How does quadratic field interpolation work?')}

}
