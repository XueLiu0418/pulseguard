import {$,$$,L,S,F,ea,modal,toast,flag,save} from './core.js';
const stamp=d=>new Date(d.utc).toLocaleString(S.en?'en-GB':'zh-CN',{hour12:false});
const names=()=>({mask:L('新建网格','New mesh'),ideal:L('理想分叉','Idealized geometry'),solve:L('双入口求解','Two inflows'),wave:L('波形复算','Inlet rerun')});
const statuses=()=>({done:L('完成','Complete'),running:L('计算中','Running'),failed:L('未通过','Failed'),unverified:L('未核验','Unverified')});
const types={mask:'pgmesh',solve:'pgfield',wave:'pgflow',ideal:'pgidealflow'};
const textError=()=>L('记录或校验值不符，请检查本机 runs 目录。','Record or checksum mismatch. Inspect the local runs folder.');
const filename=d=>'PulseGuard-'+(d.case?(d.kind==='ideal'?'':'SUB-')+d.case+'-':'')+d.id+'.'+types[d.kind];
const ident=k=>typeof k==='string'&&/^(?:[a-f0-9]{24}|[a-f0-9]{16}|custom_[0-9a-f]{14}|ideal_[0-9a-f]{14})$/.test(k);
const hash=k=>typeof k==='string'&&/^[a-f0-9]{64}$/.test(k);
async function digest(buf){
 const v=await crypto.subtle.digest('SHA-256',buf);
 return [...new Uint8Array(v)].map(i=>i.toString(16).padStart(2,'0')).join('')
}
export function jobProgress(r){
 const s={preparing:L('准备网格与求解器','Preparing solver inputs'),calibration:L('校准入口','Calibrating inlet'),generic:L('通用波形 1/2','Generic inflow 1/2'),supplied:L('输入波形 2/2','Supplied inflow 2/2'),verification:L('导出与校验','Exporting and verifying')};
 const title=Object.hasOwn(s,r.stage)?s[r.stage]:L('求解中','Solving');
 return title+(Number.isSafeInteger(r.step)&&r.stage!=='verification'?' · '+L('步 ','Step ')+r.step+(Number.isSafeInteger(r.total)?' / '+r.total:''):'')
}
export async function records(request,kind,apply,caseID=null){
 const owner=S.page,source=await request('records');
 if(S.page!==owner)return;
 const items=source.items.filter(r=>ident(r.id)&&Object.hasOwn(types,r.kind)&&Object.hasOwn(statuses(),r.status)&&
   (kind==='custom'?['mask','solve'].includes(r.kind):r.kind===kind)&&
   (r.status!=='done'||(hash(r.sha256)&&hash(r.input_sha256)&&Number.isFinite(Date.parse(r.utc))&&
   Number.isFinite(r.elapsed_s)&&Number.isInteger(r.bytes)&&(r.kind==='wave'?/^[0-9]{3}$/.test(r.case):r.kind==='ideal'?r.case==='PG-01':hash(r.mesh)))));
 const label=kind==='ideal'?L('PG-01 求解记录','PG-01 runs'):kind==='custom'?L('构网与求解记录','Meshes and solutions'):L('入口复算记录','Inlet solve history');
 modal(label,`<div class="content"><p>${L('本机记录保存在 runs 目录。载入前核对文件摘要。关闭服务后重启同一文件夹仍可找回已完成的任务。','Local jobs stay in the runs folder. Checksums are verified before loading. Restart from the same folder to recover completed jobs.')}</p>
 <label class="finder gap-sm"><input type="search" maxlength="72" id="run-search" placeholder="${L('按任务号、网格摘要或日期筛选','Filter by job ID, mesh digest or date')}" aria-label="${L('筛选记录','Filter records')}"></label>
 <div class="runrows" id="run-rows"></div><div class="spread gap-sm"><span id="run-total" class="fine" aria-live="polite"></span><div class="row"><button id="run-prev" class="btn tiny" type="button">${L('上一页','Previous')}</button><button id="run-next" class="btn tiny" type="button">${L('下一页','Next')}</button></div></div></div>`,true);
 const dialog=$('#dialog'),list=$('#run-rows'),search=$('#run-search');
 let page=0,working=false;
 const paint=()=>{
  const q=search.value.trim().toLowerCase();
  const found=items.filter(d=>[d.id,d.mesh,d.case,d.utc,d.sha256,d.input_sha256,d.utc&&stamp(d),names()[d.kind],statuses()[d.status]].some(v=>v&&String(v).toLowerCase().includes(q)));
  const n=found.length,limit=6;page=Math.max(0,Math.min(Math.ceil(n/limit)-1,page));const from=page*limit;
  list.innerHTML=found.slice(from,from+limit).map(d=>{
   const done=d.status==='done',compatible=!caseID||caseID===d.case;
   const note=d.status==='running'?L('保持服务开启，完成后重新查看。','Keep the server running. Reopen when complete.'):L('结果未提供，查看本机任务目录与日志。','No result is served. See the local job folder and log.');
   return `<div class="runentry"><div><div class="row"><b>${names()[d.kind]} ${d.case?(d.kind==='ideal'?' · ':' · SUB-')+ea(d.case):''}</b> ${flag(statuses()[d.status],done?'ok':d.status==='running'?'info':'review')}</div>
   <div class="fine">${done?ea(stamp(d))+' · '+F(d.elapsed_s,1)+' s · '+F(d.bytes/1048576,2)+' MiB':note}</div>
   <details><summary class="fine">${ea(d.id)}</summary>${done?`<div class="fine">${L('输入','Input')} · ${d.input_sha256}<br>${L('结果','Result')} · ${d.sha256}${d.mesh?'<br>'+L('网格','Mesh')+' · '+d.mesh:''}</div>`:''}</details>
   ${done&&!compatible?'<p class="fine">'+L('切换到对应几何后可载入。','Select the matching anatomy to load this result.')+'</p>':''}</div>
   ${done?`<div class="row"><button type="button" class="btn tiny" data-record="file" data-job="${d.id}">.${types[d.kind]}</button>${compatible?`<button type="button" class="btn primary tiny" data-record="open" data-job="${d.id}">${L('载入','Open')}</button>`:''}</div>`:''}</div>`
  }).join('')||`<p class="fine gap">${L('没有匹配的本机记录。','No matching local records.')}</p>`;
  $('#run-total').textContent=n?((from+1)+'–'+Math.min(from+limit,n)+' / '+n):'0';
  $('#run-prev').disabled=!page;$('#run-next').disabled=from+limit>=n
 };
 search.oninput=()=>{page=0;paint()};$('#run-prev').onclick=()=>{page--;paint()};$('#run-next').onclick=()=>{page++;paint()};paint();
 list.onclick=async e=>{
  const btn=e.target.closest('[data-record]');if(!btn||working)return;
  const d=items.find(x=>x.id===btn.dataset.job);if(!d||d.status!=='done')return;
  try{
   working=true;btn.disabled=true;
   if(btn.dataset.record==='open'){
    dialog.close();await apply(d);return
   }
   const b=await request('result/'+d.id);
   if(b.byteLength!==d.bytes||await digest(b)!==d.sha256)throw Error('digest');
   save(filename(d),b,'application/octet-stream')
  }catch{toast(textError())}finally{working=false;btn.disabled=false}
 }
}
