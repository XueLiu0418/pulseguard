import {$,S,D,L,F,I,ea,stat,cardTitle,title,btn,flag,save,data,toast,link} from './core.js';
import {tasks,environment,sessionStatus,checkWorked,validateUnits,checkUnit} from './readiness.js';
import {native,ready,supported} from './station.js';
const releases='https://github.com/XueLiu0418/pulseguard/releases/latest/download/';
const offline=releases+'PulseGuard_Offline.zip';
const names={browser:['网页直接使用','Browser'],model:['按需加载','On demand'],mesh:['本机构网','Local meshing'],solver:['本机求解','Local solver'],history:['本机记录','Local history']};
const modes={browser:['浏览器','Browser'],paired:['在线版已连接本机','Computer connected'],desktop:['本机版','Local edition']};
let env=null,session=null,epoch=0,filter='all',run=null,record={};
export async function setup(){
 const i=++epoch;
 for(const x of Object.values(record))if(x.state==='active')x.state='stopped';
 const [,,state]=await Promise.all([data('worked'),data('case_presets'),sessionStatus()]);
 if(i!==epoch)return;
 env=environment();session=state;run=null;
 const q=new URLSearchParams(location.hash.split('?')[1]||'').get('show');
 filter=['browser','local'].includes(q)?q:'all'
}
export function leave(){++epoch;run=null;for(const x of Object.values(record))if(x.state==='active')x.state='stopped'}
const text=x=>L(...x);
const open=(k,s)=>`<a class="suite-a" href="#${k}">${s} ${I('arrow-up-right',15)}</a>`;
const yes=x=>x?L('已检测到','Detected'):L('未检测到','Unavailable');
function headline(){
 const x=session&&!session.error?session:null;
 const cap=Object.values(env.support).filter(Boolean).length;
 const t=tasks(x),desk=ready();
 return `<section class="card suite-head"><div class="suite-split"><div><div class="over">PULSEGUARD / ${L('运行环境','WORKSPACE')}</div>
 <h1>${L('这台设备能做什么？','What can I run here?')}</h1>
 <p>${L('查找功能、打开实例，或连接本机处理新的仿真。检测只读取浏览器能力和已授权的服务状态。','Open a worked case or connect this computer for a new simulation. Checks read browser capabilities and authorized service status only.')}</p>
 <div class="row gap">${btn('ws-connect',desk?L('查看本机','Compute status'):L('连接本机','Connect locally'),'laptop-minimal','primary')}${btn('suite-refresh',L('重新检测','Check again'),'rotate-ccw','tiny')}</div></div>
 <div class="suite-modes"><h2>${I(desk?'cpu':'monitor',20)} ${text(modes[env.mode])}</h2>
 <dl>${[
 [L('浏览器支持','Browser APIs'),cap+' / '+Object.keys(env.support).length],
 [L('构网依赖','Meshing'),x?yes(x.geometry):'—'],
 ['COMSOL 6.2',x?yes(x.solver):'—'],
 [L('任务队列','Queue'),x?x.busy?L('运行中','Busy'):L('空闲','Idle'):'—'],
 [L('空间余量','Disk available'),x?F(x.diskMiB/1024,1)+' GiB':'—']
 ].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
 </div></div>
 <details><summary>${L('查看检测项目和限制','Capabilities and limitations')}</summary>
 <div class="suite-pills">${Object.entries(env.support).map(([k,v])=>flag(({secure:'SHA-256',compression:'DecompressionStream',workers:'Web Workers',wasm:'WebAssembly',channel:'MessageChannel',canvas:'Canvas 2D'})[k],v?'ok':'review')).join('')}</div>
 <p class="fine">${L('检查只覆盖所列接口。求解器检测可用路径及依赖，实际许可状态需在运行时确认。若自行托管静态文件，可改用任务文件或完整离线包。','These checks cover the listed APIs. Solver detection checks paths and dependencies. License availability is determined at runtime. For a static mirror use file exchange or the complete offline package.')}</p></details>
 ${session?.error?`<p class="callout warn">${L('未读到本机状态，请从本机启动脚本打开，或使用文件交换。','The service did not respond. Use the local launcher or exchange task files.')}</p>`:''}</section>`
}
function tools(){
 const list=tasks(session).filter(([type])=>filter==='all'||(filter==='browser')===['browser','model'].includes(type));
 return `<section class="card suite-list"><div class="spread">${cardTitle('layers-3',L('按任务选择工具','Find a task'))}
 <div class="choices small">${[['all',L('全部','All')],['browser',L('网页直接使用','In browser')],['local',L('需要本机','Local tools')]].map(([k,s])=>`<button type="button" data-act="suite-filter" data-v="${k}" aria-pressed="${filter===k}">${s}</button>`).join('')}</div></div>
 <div class="suite-rows">${list.map(([k,route,icon,name,note,on])=>`<a class="suite-row" href="#${route}">${I(icon,19)}<span><b>${name}</b><small>${note}</small></span><em class="${on?'ok':''}">${on?L('已连接','Connected'):text(names[k])}</em>${I('chevron-right',15)}</a>`).join('')}</div>
 </section>`
}
export const shell=()=>`<div id="suite" class="stack">${headline()}<div class="suite-columns"><div id="suite-list">${tools()}</div><aside class="stack">
 <section class="card pad">${cardTitle('download',L('保存到本机','Work on this computer'))}
 <h3>${L('连到当前网页','Connect this tab')}</h3><p class="fine">${L('下载并解压工具。首次可运行 Setup.cmd，再运行 Connect_CN.cmd，回到此页选择「连接本机」。请在本机页确认本次连接。','Extract the tools. Run Setup.cmd once if needed, then Connect_EN.cmd. Select Connect locally here and confirm on the local page.')}</p>
 <div class="row gap-sm">${btn('get-tools',L('下载本机工具','Get local tools'),'download','tiny')}${open('mesh?example=023',L('试用 023','Try 023'))}</div>
 <h3>${L('完整离线版','Full offline edition')}</h3>
 <p class="fine">${L('含同一套界面、研究数据和语言模型。下载约 1 GB，解压后用 Preview_CN.cmd 启动。需 Python 3.12。','Same interface, data and language model. About 1 GB. Extract, then open Preview_EN.cmd with Python 3.12 installed.')}</p>
 <div class="row gap-sm"><a class="btn tiny" rel="noreferrer" href="${offline}">${I('download',16)} ${L('完整 ZIP','Full ZIP')}</a>${link(releases+'SHA256SUMS.txt','SHA-256')}</div>
 <p class="fine gap">${L('Windows 64 位。构网依赖可单独安装。新仿真需自备已授权的 COMSOL 6.2 及相应流体接口。安装包不含商业软件。','Windows 64-bit. Meshing dependencies install separately. New solves require a licensed COMSOL 6.2 installation with the flow interface. The package excludes commercial software.')}</p></section>
 <section class="card pad">${cardTitle('shield-check',L('复核数据完整性','Verify the data'))}<p class="fine">${L('按需读取公开数据，检查文件指纹、网格、压力与速度场，复算每例四个截面的 80 个射流夹角。也可逐片检查语言模型。','On demand, check public files, mesh consistency, pressure and velocity fields. Recalculate 80 jet angles over four sections per case. Model chunks can be checked separately.')}</p><div id="suite-checks">${checks()}</div></section>
 <section class="card pad">${cardTitle('folder-open',L('用文件交换','Work with files'))}
 <p class="fine">${L('新波形拖入 Solve.cmd，理想分叉拖入 Ideal.cmd。Geometry.cmd 先读取 .pgmask 构网。端口复核完成后，再用同一程序读取 .pgsolve。将结果导回对应工具。','Drop a waveform job on Solve.cmd or a PG-01 job on Ideal.cmd. Use Geometry.cmd for .pgmask, review the ports, then use it again for .pgsolve. Import each result in the matching tool.')}</p>
 <div class="row gap-sm">${open('fold',L('点云预测','Point model'))}${open('mesh',L('构网与求解','Mesh & solve'))}${open('predict','PG-01')}</div>
 <p class="fine gap">${L('只使用有授权、已去标识的材料。为自己的任务保留输入和结果。刷新网页前请保存修改。','Use authorized, de-identified inputs. Keep the inputs and results of your own jobs. Save edits before reloading.')}</p></section>
 </aside></div></div>`;


const count=x=>x?.items.filter(o=>o.ok).length||0;
const status=x=>x.state==='done'?L('已完成','Finished'):x.state==='error'?L('读取失败','Failed'):x.state==='stopped'?L('已停止','Stopped'):L('核对中','Checking');
function checks(){
 const size=Object.values(D.worked).reduce((s,r)=>s+r.bytes,0);
 return `<div class="row gap-sm">${run?btn('suite-stop',L('停止核对','Stop check'),'x','tiny'):btn('suite-cases',L('实例 ','Cases ')+F(size/1e6,0)+' MB*','activity','tiny')+btn('suite-model',L('模型 ','Model ')+'429 MB','cpu','tiny')}</div>
 <p class="fine gap-sm">${L('* 按解压后的原始大小计。在线版按需下载无损压缩文件。','* Case sizes refer to decoded bytes. The website loads losslessly packed files on demand.')}</p>
 ${Object.entries(record).map(([k,x])=>`<div class="suite-check"><div class="spread"><b>${k==='cases'?L('求解实例','Solved cases'):'Qwen'}</b><span role="status">${status(x)} · ${count(x)} / ${x.total}</span></div>
 <progress max="${x.total}" value="${x.items.length}"></progress>
 ${x.error?`<p class="suite-error">${ea(x.error)}</p>`:''}
 ${x.items.map(o=>`<div class="suite-result ${o.ok?'':'suite-error'}">${o.ok?I('check',14):I('circle-alert',14)} ${k==='cases'?`<a href="#mesh?example=${ea(o.key)}">SUB-${ea(o.key)}</a>`:ea(o.key)} <small>${o.ok?k==='cases'?o.result.angles+L(' 个夹角',' angles')+' · P'+o.result.order:o.result.sha256.slice(0,12):ea(o.error)}</small></div>`).join('')}</div>`).join('')}
 ${!run&&Object.keys(record).length?btn('suite-export',L('保存核对记录','Save checks'),'download','tiny'):''}`
}
const issue=e=>String(e?.message||'Check failed').slice(0,120);
const update=()=>{const box=$('#suite-checks');if(box&&S.page==='workspace')box.innerHTML=checks()};
export async function runChecks(type){
 if(run||!['cases','model'].includes(type))return;
 const op=run={id:epoch},active=()=>op===run&&op.id===epoch&&S.page==='workspace';
 const x=record[type]={state:'active',items:[],total:type==='model'?21:Object.keys(D.worked).length,started:new Date().toISOString()};update();
 try{
  const list=type==='model'?validateUnits(await (await fetch('./lib/qwen/index.json',{credentials:'omit',referrerPolicy:'no-referrer'})).json()):Object.keys(D.worked);
  for(const item of list){
   if(!active())break;
   const key=item.file||item;
   try{
    const result=type==='model'?await checkUnit(item):await checkWorked(item,D.worked[item],D.case_presets[item]);
    if(!active())break;
    x.items.push({key,ok:true,result})
   }catch(e){if(!active())break;x.items.push({key,ok:false,error:issue(e)})}
   if(active())update();
   await new Promise(r=>setTimeout(r,10))
  }
  x.state=!active()?'stopped':count(x)===x.total?'done':'error'
 }catch(e){x.state='error';x.error=issue(e)}
 finally{x.finished=new Date().toISOString();if(op===run){run=null;update()}}
}
export const exportData=()=>({schema:'pg.workspace/1',environment:env,checks:record});
export async function action(k,v,el,api){
 if(k==='suite-filter'&&['all','browser','local'].includes(v)){
  filter=v;$('#suite-list').innerHTML=tools();
  const u=new URL(location.href);u.hash='workspace'+(v==='all'?'':'?show='+v);history.replaceState(null,'',u);
  return
 }
 if(k==='suite-refresh'){return await api.render()}
 if(k==='suite-cases'||k==='suite-model')return runChecks(k.slice(6));
 if(k==='suite-stop'&&run){run=null;for(const x of Object.values(record))if(x.state==='active')x.state='stopped';update()}
 if(k==='suite-export')save('PulseGuard-workspace.json',JSON.stringify(exportData(),null,2))
}
export function agentReading(){
 const x=session&&!session.error?session:null;
 const status=Object.entries(record).map(([k,s])=>[k==='model'?'Qwen':L('实例核验','Case checks'),count(s)+' / '+s.total]);
 return {title:text(modes[env.mode]),metrics:[[L('求解实例','Solved cases'),Object.keys(D.worked).length],[L('构网依赖','Meshing'),x?yes(x.geometry):'—'],['COMSOL 6.2',x?yes(x.solver):'—'],...status],note:L('无需本机连接即可读取公开仿真、预测、复核、取点和导出报告。新网格使用本机构网依赖。新有限元仿真需本机 COMSOL 和有效许可，或由有条件的电脑运行导出任务。','Use public solves, prediction, review, sampling and reports directly. New meshes use local dependencies. For new finite element simulations, use a licensed COMSOL installation locally or exchange job files with an equipped computer.'),prompt:L('在线版和本机版有什么差别？','How do the browser and local editions differ?'),refs:['PG49','PG50','PG54']}
}

