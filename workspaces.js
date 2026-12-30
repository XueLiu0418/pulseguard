import {$,$$,S,L,ea,I,btn,icons,nameOf,toast,modal} from './core.js';
import {firstPort} from './link_protocol.js';
import {linked,native,ready,capabilities,openStation,pendingLink,disconnect,supported,installLink,transport} from './station.js';
let change='',port=firstPort;
const label=()=>L('全部工具','All tools');
export function toolsButton(){
 return `<button class="pg-tool-open" type="button" id="pg-tools" data-act="ws-open" title="${label()} · Ctrl K" aria-label="${label()}" aria-haspopup="dialog"><svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.65" aria-hidden="true"><rect x="2" y="2" width="6" height="6" rx="1.45"/><rect x="12" y="2" width="6" height="6" rx="1.45"/><rect x="2" y="12" width="6" height="6" rx="1.45"/><rect x="12" y="12" width="6" height="6" rx="1.45"/></svg><span>${label()}</span>${linked()?'<b></b>':''}</button>`
}
export const entries=()=>[
 [L('开始研究','Get started'),[
  ['workspace','monitor','在线与本机功能、完整离线版和文件检查','Local features, offline package and file checks'],
  ['tour','route','从一个病例开始，逐步查看研究流程','Step through a complete worked case'],
  ['flow','waves','旋转血管，对比射流方向与速度','Compare jets and velocity in 3D'],
  ['image','scan-line','TOF、NIfTI 标注与 MRI 入口测流','TOF, NIfTI masks and MRI flow'],
  ['config','file-text','从研究记录提取数值与单位','Extract parameters and check units']
 ]],
 [L('预测与计算','Prediction and simulation'),[
  ['fold','network','用九例几何和自定波形运行点云模型','Run a waveform on nine study geometries'],
  ['audit','crosshair','复算点云误差，核查近壁区和射流方向','Recompute errors by region and inspect individual vertices'],
  ['aneug','move-3d','在未参与训练的合成几何上推理','Infer velocities on held-out shapes'],
  ['predict','sliders-horizontal','选择波形，比较模型和有限元解','Compare predictions and reference solves'],
  ['mesh','box','设定裁面、复核网格与高阶场','Set cuts and inspect meshes and P2 fields']
 ]],
 [L('测量与验证','Measurements and validation'),[
  ['paired','activity','上游实测与同次扫描瘤腔留出','Hold out sac voxels from the same scan'],
  ['ptv','axis-3d','在同一空间位置对照 MRI 和实体模型','Compare MRI and physical measurements'],
  ['bench','flask-conical','实体体模流场、管口和截面敏感性','Phantom flow, ports and sections'],
  ['mesh?example=025','crosshair','试用二次单元和十节点 VTK 导出','Inspect quadratic fields and export VTK',L('已求解示例 025','Solved case 025')]
 ]],
 [L('统计与证据','Study evidence'),[
  ['cohort','chart-line','检查纳入条件、排除原因与结果','Check inclusion, exclusions and outcomes'],
  ['cmha','layers-3','复核 CTA 表面模型和瘤颈定义','Compare CTA surfaces and neck definitions'],
  ['results','book-open','查看研究图表并下载数值','Inspect figures and download results'],
  ['rules','database','检索入口模板、适用条件与文献','Find templates, conditions and citations']
 ]]
];
function tools(){
 const r=entries();
 modal(label(),`<div id="ws-menu">
 <div class="ws-search">${I('search',17)}<input type="search" id="ws-filter" maxlength="60" autocomplete="off" aria-label="${L('筛选工具','Filter tools')}" placeholder="${L('查找工具或输入 MRI、点云、COMSOL…','Filter by name, MRI, point cloud, COMSOL…')}"></div>
 <div class="ws-groups">${r.map(([title,tools])=>`<section><h3>${title}</h3>${tools.map(([route,icon,zh,en,other])=>{
   const name=other||nameOf(route),extra=({workspace:'计算环境 部署 安装 自检 COMSOL offline status computer download desktop',mesh:'COMSOL remesh 切面 有限元 仿真',fold:'COMSOL points point cloud 入口',predict:'COMSOL points point cloud PG-01 点云',rules:'RAG 文献 references',config:'Qwen parameters NLP',image:'MRI labels 标注 影像 复核',ptv:'PTV',cmha:'CMHA',paired:'PGPAIR MRI'})[route]||'';
   return `<a href="#${route}" data-query="${ea([name,zh,en,route,extra].join(' ').toLowerCase())}" ${route===S.page?'aria-current="page"':''}>${I(icon,18)}<span><b>${name}</b><small>${L(zh,en)}</small></span>${I('chevron-right',15)}</a>`
  }).join('')}</section>`).join('')}</div>
 <p id="ws-empty" class="fine" hidden>${L('未找到相符的工具。换个词试试。','No tool matches this filter.')}</p>
 <div class="ws-foot"><a href="#workspace" class="suite-a">${L('运行环境与离线版','Workspace & offline')}</a><span>${I(ready()?'cpu':'monitor',17)} ${native()?L('本机服务','Local edition'):linked()?L('本机已连接','Computer connected'):L('浏览器内运行','Runs in this browser')}</span>${btn('ws-connect',ready()?L('计算环境','Compute status'):L('连接本机','Connect locally'),'laptop-minimal','tiny')}</div>
 </div>`,true);
 const input=$('#ws-filter'),box=$('#ws-menu');
 input.oninput=()=>{
  const terms=input.value.trim().toLowerCase().split(/\s+/);
  for(const a of $$('a[data-query]',box))a.hidden=!terms.every(t=>a.dataset.query.includes(t));
  for(const g of $$('section',box))g.hidden=!g.querySelector('a:not([hidden])');
  $('#ws-empty').hidden=!!box.querySelector('a[data-query]:not([hidden])')
 };
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();box.querySelector('a[data-query]:not([hidden])')?.click()}};
 for(const a of $$('a',box))a.onclick=()=>$('#dialog').close();
 if(matchMedia('(min-width:760px)').matches)input.focus()
}
function hints(){
 return `<div class="ws-plan">
  <div>${I('download',18)}<p><b>${L('下载并解压','Download and extract')}</b><small>${L('Windows 64 位，Python 3.12。首次可运行 Setup.cmd 安装独立环境，构网无需 COMSOL。','Windows 64-bit with Python 3.12. Run Setup.cmd once for an isolated environment. Meshing works without COMSOL.')}</small></p></div>
  <div>${I('laptop-minimal',18)}<p><b>${L('运行 Connect_CN.cmd','Run Connect_EN.cmd')}</b><small>${L('若想开新页，在本机窗口选择「允许连接并打开网站」。若想保留当前进度，保留该窗口，执行下一步。','Open a new workspace from the local panel or continue below to keep edits in this one.')}</small></p></div>
  <div>${I('shield-check',18)}<p><b>${L('在本机窗口确认','Confirm on this computer')}</b><small>${L('新建求解需要此电脑具备 COMSOL 6.2 和相应许可。只传递计算所需数据。历史记录须单独授权。','New solves require a licensed copy of COMSOL 6.2. Only job data pass between tabs. Prior results require separate consent.')}</small></p></div>
 </div>`
}
function detail(x){
 const yes=L('已检测到','Detected'),no=L('未检测到','Unavailable');
 return `<div class="ws-spec">${[[L('构网依赖','Meshing'),x.geometry?yes:no],['COMSOL',x.solver?yes:no],[L('可用磁盘','Free disk'),(x.mb/1024).toFixed(1)+' GiB'],[L('本机队列','Local queue'),x.busy?L('运行中','Running'):L('空闲','Idle')]].map(([a,b])=>`<div><span>${a}</span><b>${b}</b></div>`).join('')}</div>`
}
async function environment(){
 const connected=ready(),waiting=pendingLink();
 const options=Array.from({length:9},(_,i)=>`<option ${firstPort+i===port?'selected':''}>${firstPort+i}</option>`).join('');
 const error=change==='timeout'||change==='blocked',text=change==='blocked'?L('请允许网站打开本机窗口。也可以直接从 Connect_CN.cmd 启动。','Allow pop-ups for this site or start from Connect_EN.cmd.'):change==='timeout'?L('未连上本机。请先运行连接工具，核对端口后重试。','Connection timed out. Start the connector and verify its port.'):change==='consent'?L('等待在弹出的本机页面确认。','Approve the request in the local window.'):waiting?L('正在等待连接…','Waiting for the connection…'):'';
 const title=connected?L('本机计算环境','Local computing environment'):L('连接本机','Connect locally');
 modal(title,`<div id="ws-connect">
 <p>${connected?L('可在点云预测、理想分叉和构网与求解中调用本机功能。请保留服务窗口。','Use local functions in Point model, Idealized PG-01 and Mesh & solve. Keep the service window open.'):L('浏览器能直接运行点云模型、读取影像、对照实测数据并生成报告。构建新网格或提交新的有限元求解时才需要本机工具。','The browser runs the point models, reviews images, compares measurements and exports reports. The local tools are needed to generate new meshes or finite-element solutions.')}</p>
 ${connected?`<div id="ws-latest" aria-live="polite">${capabilities()?detail(capabilities()):'…'}</div><div class="ws-direct"><a href="#fold">${nameOf('fold')}</a><a href="#mesh">${nameOf('mesh')}</a><a href="#predict">${nameOf('predict')}</a></div>`:hints()}
 ${!connected&&supported()?`<label class="ws-port"><span>${L('本机端口','Local port')} · 127.0.0.1</span><select aria-label="${L('本机端口','Loopback port')}" id="ws-port" ${waiting?'disabled':''}>${options}</select></label>`:''}
 <p role="status" class="${error?'warn':'fine'} gap-sm">${text}</p>
 <div class="row gap-sm">
 ${linked()||waiting?btn('ws-disconnect',waiting?L('取消','Cancel'):L('断开连接','Disconnect'),'x'):supported()?btn('ws-link',L('连接当前页面','Connect this tab'),'monitor','primary'):''}
 ${connected?btn('ws-connect',L('刷新状态','Refresh'),'rotate-ccw','tiny'):''}
 ${!native()?btn('get-tools',L('下载本机工具','Get local tools'),'download','tiny'):''}</div>
 <details class="gap"><summary>${L('也可用文件交换','File exchange is available')}</summary><p class="fine gap-sm">${L('将 .pgjob 拖到 Solve.cmd，.pgideal 拖到 Ideal.cmd，.pgmask 或 .pgsolve 拖到 Geometry.cmd。处理完成后在原面板中载入结果。','Drop .pgjob on Solve.cmd, .pgideal on Ideal.cmd, and .pgmask or .pgsolve on Geometry.cmd. Import the result into its original panel.')}</p></details>
 <p class="fine gap">${L('中断连接不会取消已经开始的任务。授权前请确认浏览器地址和本机窗口。','Disconnecting leaves submitted jobs running. Check both window addresses before pairing.')}</p></div>`);
 for(const a of $$('.ws-direct a'))a.onclick=()=>$('#dialog').close();
 if(connected){
  const box=$('#ws-latest');try{const z=await transport('session');const x=await z.json();if(!z.ok||x.api!==1)throw Error('Local');box.innerHTML=detail(x)}
  catch{box.textContent=L('未检测到本机服务，请从本机启动脚本重新打开。','Start the local runner and reconnect.')}
 }
}
export function workspaceAction(k,api){
 if(k==='ws-open'){api.stop();api.draw();tools();return}
 if(k==='ws-connect'){api.stop();change='';return environment()}
 if(k==='ws-link'){
  port=Number($('#ws-port')?.value)||firstPort;
  try{if(openStation(S.en,port))return}catch{}
  change='blocked';return environment()
 }
 if(k==='ws-disconnect')return disconnect()
}
export function initWorkspaces(api){
 installLink(async mode=>{
  change=mode;
  if(mode==='exit')return;
  const showing=!!$('#dialog[open] #ws-connect');
  if(['connected','closed','timeout'].includes(mode)){
   const el=$('#pg-tools');if(el)el.outerHTML=toolsButton();
   if(['fold','mesh','predict','workspace'].includes(S.page)&&!S.loading){
    S.backFromStation=true;
    try{await api.render()}finally{delete S.backFromStation}
   }
   if(!showing)toast(mode==='connected'?L('已连接本机。','Computer connected.'):L('本机连接已断开。','Computer disconnected.'))
  }
  if(showing&&$('#dialog').open)await environment()
 });
 document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!e.altKey&&!e.isComposing&&!$('#dialog')?.open&&!$('#labGuide')?.open){
   e.preventDefault();workspaceAction('ws-open',api)
  }
 })
}
