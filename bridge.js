import {$,$$,L,F,D,S,ea,btn,cardTitle,flag,toast,save} from './core.js';
import {studyFile} from './resource.js';
import {kitDownload} from './localtools.js';
import {records,jobProgress} from './run_history.js';
import {openPacket,jobFor,sameInput} from './packet.js';
let session=null,tracking=null,task=null,last=null,notified='',watcher=null;
const local=()=>location.hostname==='127.0.0.1'&&location.protocol==='http:';
const idle=()=>task?.status!=='running';
function possible(s){return s&&!s.stale&&s.m&&s.id===s.m.id&&!['general','measured'].includes(s.source)}
function job(s){return jobFor(s.m,s.q)}
async function get(route,opts={}){
 const r=await fetch('/_pg/'+route,{cache:'no-store',...opts,headers:{'X-PulseGuard':session?.token||'','Content-Type':'application/json'}});
 if(!r.ok)throw Error(String(r.status));
 return route.startsWith('result/')?r.arrayBuffer():r.json()
}
function stamp(z){
 const v=z?.meta;if(!v)return '';
 const a=v.qc;
 const risk=a.peak_port_pct>=1||a.cycle_endpoint_pct>=1||a.peak_profile_pct>=1;
 return `<p class="fine">${flag(z.catalog?L('研究档案','Study archive'):z.onHost?L('本机求解','Local solve'):L('外部文件','External file'),risk?'review':'info')} · SHA-256 ${v.hash.slice(0,12)}…</p>
 <dl class="pgchecks"><dt>${L('最大端口不平衡','Peak port mismatch')}</dt><dd>${F(a.peak_port_pct,3)}%</dd>
 <dt>${L('周期端点差异','Period endpoints')}</dt><dd>${F(a.cycle_endpoint_pct,4)}%</dd>
 <dt>${L('入口轮廓偏差','Profile mismatch')}</dt><dd>${F(a.peak_profile_pct,3)}%</dd>
 <dt>${L('最大贴壁残差','Peak attached residual')}</dt><dd>${F(a.peak_attached_pct,2)}%</dd></dl>
 <p class="fine">${risk?L('数值偏差较大，需进一步复核。','Numerical discrepancy needs review. '):''}${L('已重新积分 20 相射流和端口流量。','Jets and port fluxes recomputed at all 20 phases. ')}${!v.seal?L('文件一致性已校验，外部来源未认证。','File consistency checked. External origin unverified.') :''}</p>`
}
export function bridgeCard(st){
 const packet=st.real?.meta?st.real:null;
 return `<section class="card pad content" id="pg-bridge">${cardTitle('cpu',L('核对仿真','Check a simulation'),'<span class="fine">COMSOL 6.2</span>')}
 <p class="fine">${L('输入采用当前血管网格和 896 ms 周期。二周期 P1/P1 解只用于比较，不能验证真实病人。','Uses the current mesh over two 896 ms periods with P1/P1 elements. This simulation comparison cannot validate patient flow.')}</p>
 <div id="pg-bridge-extra">${stamp(packet)}
 ${!possible(st)?'<p class="fine">'+L('两条预设波形已带仿真。可先编辑流量并运行预测，再提交新求解。','Both presets include simulations. Edit the inflow and run a prediction to request another solve.')+'</p>':''}
 <div class="row gap-sm" id="pg-exports">${possible(st)?btn('pg-job',L('导出任务','Export job'),'download','tiny'):''}${packet?btn('pg-ref',L('下载参考场','Save reference'),'download','tiny'):''}${btn('pg-open',L('载入结果','Import result'),'upload','tiny')}${local()?btn('pg-records',L('任务记录','Job history'),'history','tiny'):''}</div>
 <input id="pg-in" hidden type="file" accept=".pgflow"></div>
 ${kitDownload()}
 <div id="pg-live" class="gap-sm" aria-live="polite"></div>
 <details class="gap-sm"><summary>${L('如何复算','How to recompute')}</summary>
 <p class="fine">${L('使用本地版可直接调用已授权的 COMSOL。公网版可导出 .pgjob，拖至本地版的 Solve.cmd，完成后将 .pgflow 载入同一血管。程序会核对网格和流量并校验字段，原始文件保留在本机。','In the local edition, run a licensed COMSOL installation directly. From a hosted session, export a .pgjob, drop it on Solve.cmd in the local kit, then import the resulting .pgflow here on the same anatomy. Mesh, waveform and fields are checked locally.')}</p></details></section>`
}
export async function referenceFor(m,a,q){
 if(last&&last.job.id===m.id&&sameInput(last.job.q_ml_s,q))return last;
 const r=D.donors.rows.find(r=>r.eligible&&sameInput(r.q12,q));
 if(!r)return null;
 const k=m.id+'-'+r.source,sha=D.donors.references[k];if(!sha)return null;
 const res=await studyFile('wave/'+k+'.pgflow');
 if(!res.ok)throw Error('HTTP '+res.status);
 last=await openPacket(await res.arrayBuffer(),m,a,r.q12,sha);
 last.catalog=r.source;last.label='COMSOL '+r.source;
 return last
}
function msg(e){
 const k=e.message;
 if(k==='mesh')return L('血管网格不一致，请先选择文件对应的病例。','Mesh mismatch. Select the correct anatomy first.');
 if(k==='wave')return L('波形与任务不符或超出模型范围。','Waveform mismatch or out of range.');
 if(k==='507')return L('本机空间不足。请留出 1.2 GiB 以上。','Free at least 1.2 GiB of local disk space.');
 if(k==='409')return L('本机已有任务。','A local job is already running.');
 return L('未通过检查，请核实文件、版本和求解日志。','Check the file, version and solver log. ')+(/^[A-Za-z0-9-]{1,16}$/.test(k)?' · '+k:'')
}
function display(){
 const el=$('#pg-live'),s=tracking?.s;
 if(!el||!s||S.page!=='fold')return;
 if(!session?.solver){el.innerHTML='<p class="fine">'+(local()?L('未检测到可用求解器，仍可交换文件。','No local solver detected. File exchange is available.'):L('在线版通过文件与本机求解器交换结果。','Online access uses file exchange with the local solver.'))+'</p>';return}
 let h='';
 if(session?.busy&&idle())h+='<p class="fine">'+L('本机另一项构网或求解任务正在运行。','Another local mesh or solve is active.')+'</p>';
 if(!idle()){
   h=`<p class="fine">${L('本机正在计算，请保持服务窗口开启。','Solving locally. Keep the local service open.')} · ${jobProgress(task)}</p>`
 }else{
   if(task?.status==='failed')h+=`<p class="fine warn">${L('求解未完成，检查日志 ','Solve failed. Inspect ')}runs/${ea(task.id)}/solve.log</p>`;
   if(task?.status==='done'&&!s.stale)h+=btn('pg-last',L('载入最近求解','Load latest solve'),'history','tiny');
   if(possible(s)&&!s.real)h+=btn('pg-run',L('调用本机 COMSOL','Run COMSOL locally'),'play','primary full gap-sm',session.ready&&!session.busy?'':'disabled');
   if(!session.ready)h+='<p class="warn fine">'+msg(Error('507'))+'</p>'
 }
 el.innerHTML=h
}
async function loadFile(b,origin,seal,auto=false){
 const current=tracking;if(!current||S.page!=='fold')return;
 const {s,apply}=current;
 const ref=await openPacket(b,s.m,s.a,null,seal);ref.onHost=origin;ref.label=origin?'COMSOL local':'COMSOL import';
 if(current!==tracking||S.page!=='fold'||s.stale)return;
 if(!sameInput(ref.job.q_ml_s,s.q)){
  if(auto)return;
  if(!confirm(L('文件中的入口波形不同。载入文件并重新预测？','Inlet differs. Load the waveform in the file and predict again?')))return
 }
 last=ref;
 await apply(ref.job.q_ml_s);
 toast(L('已核对参考场。','Reference checked.'))
}
async function check(){
 clearTimeout(watcher);watcher=null;
 if(!local())return display();
 try{
   if(!session||idle()){
     const z=await get('session');
     if(z.api!==1)throw Error('session');
     session=z;task=z.run
   }else if(!idle()){
     task=await get('status/'+task.id);if(idle())session.busy=false;
     if(task.status==='done'&&task.id!==notified){
       notified=task.id;
       if(tracking&&S.page==='fold'&&!tracking.s.stale){
          const b=await get('result/'+task.id);
          if(JSON.parse(new TextDecoder().decode(b)).job.id===tracking.s.id)await loadFile(b,true,task.sha256,true)
       }
     }
   }
 }catch(e){if(task?.status==='running'){session=null}else if(session)toast(msg(e))}
 display();if(!idle()||session?.busy&&S.page==='fold')watcher=setTimeout(check,4200)
}
export function bindBridge(s,apply){
 tracking={s,apply};
 const file=$('#pg-in');
 file.onchange=async()=>{
   const f=file.files?.[0];file.value='';
   if(!f||s.stale)return;
   try{if(f.size>10*1024*1024)throw Error('size');await loadFile(await f.arrayBuffer(),false,null)}
   catch(e){toast(msg(e))}
 };
 check()
}
export function disableBridge(){
 if($('#pg-bridge-extra'))$('#pg-bridge-extra').hidden=true;
 display()
}
export async function actBridge(k,s){
 if(s.stale)return;
 try{
   if(k==='pg-open')return $('#pg-in').click();
   if(k==='pg-records'&&local()){
     session=await get('session');task=session.run;
     return await records(get,'wave',async d=>loadFile(await get('result/'+d.id),true,d.sha256),s.id)
   }
   if(k==='pg-job'&&possible(s))return save('PulseGuard-SUB-'+s.id+'.pgjob',JSON.stringify(job(s)));
   if(k==='pg-ref'&&s.real?.meta)return save('PulseGuard-'+s.id+'-'+s.real.meta.hash.slice(0,8)+'.pgflow',s.real.buffer,'application/octet-stream');
   if(k==='pg-last'&&task?.status==='done')return await loadFile(await get('result/'+task.id),true,task.sha256);
   if(k==='pg-run'&&possible(s)&&!s.real&&session?.solver&&idle()){
     if(!confirm('SUB-'+s.id+' · '+s.q.length+L(' 相',' samples')+' · 896 ms'+'\n'+L('开始本地 COMSOL 计算？需数分钟。任务及结果保存在本地 runs 目录。','Run COMSOL on this computer? Allow several minutes. Files remain in the local runs folder.')))return;
     task=await get('solve',{method:'POST',body:JSON.stringify(job(s))});await check()
   }
 }catch(e){toast(msg(e))}
}

