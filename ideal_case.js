import {$,$$,ea,F,L,S,D,btn,flag,avg,maxi,stat,checkRow,cardTitle,num,save,csv,toast,data,modal} from './core.js';
import {renderScene} from './viewer.js';
import {chart} from './plots.js';
import {idealJob,readIdeal} from './ideal_packet.js';
import {kitDownload} from './localtools.js';
import {records,jobProgress} from './run_history.js';
let s,api,apply,session,wait=null,seen='',active=false,error='',monitor='',generation=0;
import {studyFile} from './resource.js';
import {ready as local,transport} from './station.js';
const match=(q,v)=>q.length===v.length&&q.every((a,i)=>Math.abs(a-v[i])<1e-9);
const badge=d=>d.name==='original'?L('原始仿真','Original run'):d.name==='roi20'?L('20% 阈值复算','20% threshold run'):d.name==='local'?L('本机求解','Local solve'):L('导入结果','Imported field');
const role=i=>i?L('输入','Supplied'):L('通用','Generic');
const msg=e=>({'409':L('本机正在处理另一项任务。','A different local job is running.'),'503':L('未检测到本机求解器。','The local solver is unavailable.'),'507':L('本机空间不足。','Insufficient disk space.'),'400':L('请复核波形与周期。','Check the inlet samples and period.')}[e.message]||L('请复核 PG-01 文件、网格和校验值。','Check the PG-01 file, mesh and checksum.'));
async function request(key,payload){
 if(!local())throw Error('host');
 const h={'Content-Type':'application/json'};if(session?.token)h['X-PulseGuard']=session.token;
 const res=await transport(key,{cache:'no-store',credentials:'omit',headers:h,...(payload?{method:'POST',body:JSON.stringify(payload)}:{})});
 if(!res.ok)throw Error(String(res.status));
 return key.startsWith('result/')?res.arrayBuffer():res.json()
}
const risk=(r,d)=>Math.max(...r.mass,...r.profile,r.periodic)>=1||Math.max(...d.rows.map(q=>q[6]))>=5;
const describe=(r,f)=>checkRow(risk(r,f)?'review':'ok',L('端口、入口、周期峰值偏差','Port, inlet and cycle deviations'),[Math.max(...r.mass),Math.max(...r.profile),r.periodic].map(v=>F(v,3)+'%').join(' / '),L('最大颈面净流比 ','Peak neck imbalance ')+F(Math.max(...f.rows.map(q=>q[6])),2)+'%');
export function idealPanel(m){
 const d=m.stale?null:m.cfd;
 return `<section class="card pad content" id="ic-panel">
 ${cardTitle('cpu',L('理想分叉双入口求解','Paired idealized solves'),flag('COMSOL 6.2','info'))}
 <div class="row gap-sm">${btn('ic-example',L('原始仿真','Original run'),'play','tiny','data-v="original"')}${btn('ic-example',L('测流阈值 20%','MRI cut at 20%'),'waves','tiny','data-v="roi20"')}</div>
 <p class="fine gap-sm">${L('调用同一理想分叉模型，对通用波形和输入波形分别求解两拍。末周期保留 20 个时相，每相重新计算射流方向、压力和流量。','Solve two beats on the same idealized model for each inflow. Review 20 final-cycle phases with jet direction, pressure and flow.')}</p>
 <div class="row">${btn('ic-save',L('导出任务','Export job'),'download','tiny',m.stale?'disabled':'')}${btn('ic-open',L('导入任务或结果','Import job or result'),'upload','tiny')}<input id="ic-in" type="file" hidden accept=".pgideal,.pgidealflow"></div>
 ${kitDownload()}<div id="ic-local" aria-live="polite" class="gap-sm"></div>
 <details class="gap-sm"><summary>${L('运行方法与质控','Protocol and quality checks')}</summary><p>${L('通过「全部工具」连接本机后可直接运行，也可将 .pgideal 拖到工具包的 Ideal.cmd，完成后导入 result.pgidealflow。P2/P1，每拍 80 步，端口、入口或周期偏差达到 1%，或局部净流比达到 5% 将提示复核。这些是工程预警。','Connect from All tools or drop .pgideal on Ideal.cmd in the local kit. Import result.pgidealflow. P2/P1 uses 80 steps per beat. The port, inlet and cycle checks flag 1%, and the local check flags 5%. These are engineering alerts.')}</p></details>
 ${d?`<div id="ic-details" class="gap"><b>${badge(d)}</b><p class="fine">${d.a.nodes.toLocaleString()} ${L('顶点','vertices')} · ${d.a.tets.toLocaleString()} ${L('四面体','tetrahedra')} · ${L('颈面','neck')} x = 1.72 mm</p>
 ${d.a.fields.map((q,i)=>`<b>${role(i)}</b>${describe(q,d.fields[i])}`).join('')}
 <p class="fine">${L('固定网络瘤囊内 ','Matched ')}${d.a.match.length} / ${d.a.frozen_sac} ${L('个顶点与仿真坐标一致，容差 0.00001 mm。速度误差仅计这些点。方向比较使用相同的 800 个颈面采样点。','network sac vertices within 0.00001 mm. Velocity errors use the matched points. Angles use the same 800 neck samples.')}</p>
 <div class="row gap-sm">${btn('ic-table',L('逐相指标','Phase data'),'file-spreadsheet','tiny')}${btn('ic-vtk','VTK','download','tiny')}${btn('ic-packet',L('完整场','Field file'),'download','tiny')}${btn('ic-html',L('图文报告','HTML report'),'file-text','tiny')}</div>
 <details class="gap-sm"><summary>SHA-256</summary><div class="fine mxhash">${d.hash}<br>COMSOL · ${d.a.model_sha256}</div></details></div>`:''}</section>`
}
export function idealStats(m){
 const d=m.cfd;
 return !d||m.stale?'':`<section class="card pad" id="ic-stats">${cardTitle('chart-line',L('两组仿真的射流夹角','Angle between simulated jets'),flag(badge(d),'info'))}
 <div class="stats" id="ic-nums"></div><div class="plot"><canvas id="ic-angle"></canvas></div>
 <div id="ic-p" class="fine"></div>
 <p class="fine gap-sm">${L('箭头是三维射流在当前视角下的投影。红色箭头和角差由颈面正向速度加权得到，不比较压力大小。','Arrows show projections of the 3D jets. The direction is weighted by inward neck velocity. Angles use full 3D vectors.')}</p>
 ${btn('ic-vectors',L('导出两组速度与压力','Export velocity and pressure'),'download','text gap-sm')}</section>`
}
function arrow(j){
 return (g,P)=>{
  const [x,y]=P.p(1.72,0,0),a=P.R.reduce((s,u,i)=>s+u*j[i],0),b=-P.U.reduce((s,u,i)=>s+u*j[i],0);
  const f=num(2.75*P.z,28,100)/Math.hypot(...j),w=Math.hypot(a,b)*f;
  g.save();g.translate(x,y);g.rotate(Math.atan2(b,a));
  g.beginPath();g.moveTo(0,0);g.lineTo(w,0);g.strokeStyle='#ffffffe0';g.lineWidth=5;g.stroke();g.lineWidth=2.5;g.strokeStyle='#dc3a33';g.stroke();
  g.fillStyle='#dc3a33';g.beginPath();g.arc(0,0,3,0,2*Math.PI);g.fill();
  if(w>6){g.beginPath();g.moveTo(w+5,0);g.lineTo(w-5,-5);g.lineTo(w-5,5);g.closePath();g.fill()}
  g.restore()
 }
}
export function showScenes(m,t,el,net,i,mode=m.mode){
 const w=net?i?m.trial:m.base:m.cfd.fields[i];
 const points=net?{uv:w.uv,count:4163}:w;
 renderScene(el,{obj:'point',mode,raw:net?D.point:m.cfd.a.shape,points,it:t,limit:1.1,annotate:arrow(w.rows[t].slice(7))})
}
export function idealDraw(m,it){
 const d=m.cfd;if(!d||m.stale||!$('#ic-stats'))return;
 const k=maxi(d.angle),f=d.fields;
 $('#ic-nums').innerHTML=[L('当前相位','This phase'),L('全周期均值','Mean'),L('最大角差','Peak')+' · '+5*k+'%'].map((x,j)=>stat(x,F([d.angle[it],avg(d.angle),d.angle[k]][j],2),'°')).join('');
 chart($('#ic-angle'),[d.angle],it,{digits:2,fill:true});
 $('#ic-p').textContent=L('当前相位瘤内平均表压（顶点均值）','Sac gauge pressure at this phase (vertex mean)')+' · '+f.map((x,k)=>role(k)+' '+F(x.pressure[it],1)+' Pa').join('  /  ')
}
function controls(){
 const el=$('#ic-local');if(!el||S.page!=='predict')return;
 let html='',r=session?.idealRun;
 if(error)html+=' <p class="fine warn">'+ea(error)+'</p>';
 if(session){
  if(r?.status==='running')html+=`<p class="fine">${L('本机正在求解，请保持服务开启。','Local solve in progress. Keep the service open.')} ${jobProgress(r)}</p>`;
  else if(r?.status==='failed')html+=`<p class="fine warn">${L('请查看本机日志','Inspect the local log')} · runs/${ea(r.id)}/solve.log</p>`;
  else if(session.busy)html+='<p class="fine">'+L('本机正在计算另一任务。','Another local job is active.')+'</p>';
  else if(session.solver&&session.ready)html+=btn('ic-start',L('在本机运行 COMSOL','Run COMSOL here'),'play','primary full',s.stale||active?'disabled':'');
  else html+='<p class="fine warn">'+L('请检查可用空间及 COMSOL 安装。','Check available disk and COMSOL installation.')+'</p>';
  html+='<div class="row gap-sm">'+(r?.status==='done'&&r.id!==seen?btn('ic-latest',L('上次结果','Last solve'),'download','tiny'):'')+btn('ic-history',L('任务记录','Job history'),'history','tiny')+'</div>'
 }
 el.innerHTML=html
}
async function attach(buffer,where,sha='',automatic=false){
 const tick=generation,input=s.edit;
 const d=await readIdeal(buffer,D.point,sha);
 if(S.page!=='predict'||generation!==tick||s.edit!==input)return;
 if(automatic&&(s.stale||!match(s.q,d.job.q_ml_s)))return;
 if(!automatic&&s.stale&&!confirm(L('载入文件将替换未运行的波形，继续吗？','Replace the unsolved input with this waveform?')))return;
 d.name=where;api.stop();error='';await apply(d.job.q_ml_s,'custom',d);
 await api.render();window.scrollTo(0,0);return true
}
async function loadRun(row,auto=false){
 if(await attach(await request('result/'+row.id),'local',row.sha256,auto))seen=row.id
}
async function refresh(){
 clearTimeout(wait);
 if(!local())session=null;
 if(!local()||S.page!=='predict'){controls();return}
 try{
  const x=await request('session');session=x.records&&'idealRun' in x?x:null;
  if(session?.idealRun?.status==='done'&&monitor===session.idealRun.id){
   monitor='';await loadRun(session.idealRun,true)
  }
 }catch{session=null}
 controls();
 if(session?.busy&&S.page==='predict')wait=setTimeout(refresh,4200)
}
export function idealBind(m,a,run){
 s=m;api=a;apply=run;generation++;
 $('#ic-in').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{
   if(f.size>22*1024**2)throw Error('size');
   if(f.name.toLowerCase().endsWith('.pgideal')){
    if(f.size>8192)throw Error('job');
    const job=JSON.parse(await f.text());
    const check=idealJob(job.q_ml_s);
    if(check.case!==job.case||check.period_ms!==job.period_ms||check.schema!==job.schema||Object.keys(job).length!==4)throw Error('job');
    if(!confirm(L('载入该任务的波形并运行点云预测？','Use this job waveform for a point prediction?')))return;
    api.stop();await apply(check.q_ml_s,'custom');return api.render()
   }
   await attach(await f.arrayBuffer(),'external')
  }catch(e){toast(msg(e))}
 };
 refresh()
}
export function idealDirty(){
 for(let id of ['#ic-stats','#ic-details'])if($(id))$(id).hidden=true;
 const btn=$('[data-act="ic-save"]');if(btn)btn.disabled=true;
 controls()
}
export async function idealAction(k,v){
 try{
  if(k==='ic-open')return $('#ic-in').click();
  if(k==='ic-history'&&local())return await records(request,'ideal',q=>loadRun(q));
  if(k==='ic-latest'&&session?.idealRun?.status==='done')return await loadRun(session.idealRun);
  if(k==='ic-example'&&['original','roi20'].includes(v)){
   const catalog=await data('idealcase'),r=await studyFile('idealcase_'+v+'.json');if(!r.ok)throw Error('HTTP');
   return await attach(await r.arrayBuffer(),v,catalog[v].sha256)
  }
  if(s.stale)return toast(L('请先运行当前输入。','Run the current prediction first.'));
  if(k==='ic-save')return save('PulseGuard-PG01.pgideal',JSON.stringify(idealJob(s.q)));
  if(k==='ic-start'&&session?.solver&&!active&&!session.busy){
   if(!confirm(L('使用当前输入和通用波形运行两组 PG-01 COMSOL 求解？本机须保持运行至完成。','Run the PG-01 pair for the supplied and generic inflows? Keep the computer on until completion.')))return;
   active=true;error='';controls();
   const r=await request('ideal',idealJob(s.q));monitor=r.id;await refresh();return
  }
  if(s.cfd){
   if(k==='ic-packet')return save('PG01-'+s.cfd.hash.slice(0,10)+'.pgidealflow',s.cfd.text);
   const a=await import('./ideal_files.js');return await a.output(k,s,api)
  }
 }catch(e){error=msg(e);toast(error)}finally{active=false;controls()}
}
