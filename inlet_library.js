// Source-linked traces. Do not send a patient trace to a network trained on PG-01.
import {D,S,L,F,ea,avg,maxi,btn,csv,save,link,$,data} from './core.js';
import {pinned} from './paired_io.js';
const idealHash='4c980848d59703775da125300a6ab91619bdd3ea69a6103c9ab323e6a8411d64';
const names={
 general:['通用','Generic'],generic:['通用 G','Generic G'],measured:['上游实测 M','Upstream M'],
 donor:['外部 MRI','Donor MRI'],scaled:['等均值通用 S','Scaled generic S'],matched:['等均值 MRI','Scaled MRI']
};
const checks={
 segmentation:{applies:'TOF label check only',rule:'components == 1 && contact_voxels > 0 && !truncated',source:'image.js · qcView / volume.js · maskQC',refs:['PG06','PG24']},
 mri:{applies:'PG-01 transfer only',rule:'ROI >= 3 pixels, no crop contact, |velocity| / VENC < 0.98, positive flows, RR = 896 ms, 12 or 20 phases, samples in [1, 4.5] mL/s and 1024-point interpolation in (0, 5] mL/s',review:'missing neighbour or >10% change with adjacent plane or a ±5 percentage point magnitude threshold change',source:'mri.js · evaluate',refs:['PG04','PG25','PG31','PG32']},
 matched:{applies:'PURR matched inflow',rule:'separate voxel masks, G/S/M aligned at the upstream peak, 4-beat standard run, sac and neck used for evaluation',source:'paired_io.js · pinned / paired_metrics.js',refs:['PG42','PG43','PG44','PG45']}
};
const copy={
 ideal:['只用于理想分叉 PG-01 的 896 ms 点云模型。下列数值是网络预设的 20 个离散采样。等均值组将外部 MRI 波形缩放到通用流量水平。','For the 896 ms PG-01 idealized model. These 20 samples are the network presets. The scaled MRI curve matches the donor waveform to the generic flow level.'],
 paired:['仅用于该例在体测量的对照。G 取通用均值 2.50 mL/s。S 把通用波形缩放到本例实测均值。M 保留本例上游波形。三组均按上游峰值对齐。','Within this anatomy only. G has a mean of 2.50 mL/s. S rescales the generic curve to the measured mean. M retains the measured upstream waveform. All three use the upstream peak phase.']
};
const sites={
 'PG-01':['理想分叉','Idealized bifurcation'],'111':['基底动脉尖','Basilar tip'],'007':['颈内动脉','Internal carotid artery']
};
const valid=(arr,n)=>Array.isArray(arr)&&arr.length===n&&arr.every(x=>Number.isFinite(x)&&x>0);
function series(role,key,v,n){
 if(!valid(v,n))throw Error('Inlet · '+role);
 return {role,key,labels:names[role],mean_ml_s:avg(v),peak_ml_s:Math.max(...v),peak_index_0:maxi(v),q_ml_s:v}
}
async function ideal(){
 const f='ideal.json',r=await fetch('./data/'+f);if(!r.ok)throw Error('HTTP '+r.status);
 const raw=await r.arrayBuffer(),hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',raw))].map(i=>i.toString(16).padStart(2,'0')).join('');
 if(hash!==idealHash)throw Error('SHA-256 · '+f);
 const d=JSON.parse(new TextDecoder().decode(raw));
 return {id:'PG-01',domain:sites['PG-01'],case_matched:false,eligible_for_pg01:true,use:copy.ideal,period_ms:896,phases:20,
   stage:'fixed-geometry network preset',refs:['PG07','PG08','PG15','PG25'],source_keys:['ding','vaso'],file:f,file_sha256:hash,route:'#predict',
   series:[series('general','general',d.general.q,20),series('matched','scaled',d.scaled.q,20),series('donor','measured',d.measured.q,20)]}
}
async function patient(id){
 const source=await data('paired'),base=source.cases[id],hash=base.experiments.standard.file,file='paired/'+id+'_standard.json';
 const a=await pinned(file,hash),n=base.t;
 if(a.case!==id||a.key!=='standard'||a.beats!==4||a.t!==n||!(a.period>0))throw Error('Inlet · '+id);
 const runs=['generic','scaled','measured'].map(role=>series(role,role,a.waves[role],n));
 if(runs.some((r,j)=>Math.abs(r.mean_ml_s-(j?base.mean_q:2.5))>1e-8||r.peak_index_0!==base.peak))throw Error('Phase · '+id);
 return {id,domain:sites[id],case_matched:true,eligible_for_pg01:false,use:copy.paired,period_ms:+(a.period*1000).toFixed(6),phases:n,
   stage:'standard 4-beat simulation input',refs:['PG42','PG43','PG44','PG45'],source_keys:['ding','measuredMRI','registeredMRI'],file,file_sha256:hash,
   route:'#paired?case='+id+'&trial=standard',series:runs}
}
let templates=null,loading=null;
export async function library(){
 if(templates)return templates;
 if(!loading)loading=Promise.all([ideal(),patient('111'),patient('007'),data('results')]).then(([pg,bt,ica,r])=>{
   const sources=Object.fromEntries(['vaso','ding','measuredMRI','registeredMRI'].map(k=>[k,r.literature[k]]));
   return templates={schema:'pg-inlets/1',clinical:false,units:{flow:'mL/s',time:'ms'},phase_index:'zero-based, equally spaced, no repeated endpoint',
    base_url:'https://xueliu0418.github.io/pulseguard/data/',version:'1.0',sources,checks,groups:[pg,bt,ica]}
 }).finally(()=>{loading=null});
 return loading
}
export function sampleRows(b,id){
 return [['example_id','stage','role','input_key','period_ms','phase_index_0','time_ms','flow_ml_s','use_for_pg01','file','sha256','version','refs'],
  ...b.groups.filter(g=>!id||g.id===id).flatMap(g=>g.series.flatMap(h=>h.q_ml_s.map((x,i)=>[g.id,g.stage,h.role,h.key,g.period_ms,i,g.period_ms*i/g.phases,x,g.eligible_for_pg01,g.file,g.file_sha256,b.version,g.refs.join(' ')])))]
}

let chosen=null,frame=0;
const caption=r=>r[S.en?1:0];
export async function setupInlets(){
 const id=new URLSearchParams(location.hash.split('?')[1]||'').get('example'),b=await library();
 const g=b.groups.find(g=>g.id===id)||b.groups[0];
 if(g!==chosen){chosen=g;frame=g.series.at(-1).peak_index_0}
 S.t=frame;
}
const displayId=g=>g.id==='PG-01'?g.id:(g.id==='111'?'BT ':'ICA ')+g.id;
function traces(g){
 const x=i=>34+436*i/g.phases,y=q=>169-q*30;
 const paths=g.series.map((s,j)=>`<g class="curve-${j}">
   <polyline points="${[...s.q_ml_s,s.q_ml_s[0]].map((q,i)=>x(i)+','+y(q)).join(' ')}" fill="none" stroke="currentColor" stroke-width="2.5" vector-effect="non-scaling-stroke"/>
   <circle cx="${x(frame)}" cy="${y(s.q_ml_s[frame])}" r="4.4" fill="currentColor" stroke="var(--card)" stroke-width="1.3"/></g>`).join('');
 return `<svg class="flowOverlay" role="img" aria-label="${L('一个周期，三组入口流量','Three inflows across a single cycle')}" viewBox="0 0 496 200">
 ${[0,1,2,3,4,5].map(n=>`<line x1="34" x2="470" y1="${y(n)}" y2="${y(n)}" stroke="var(--line)"/><text x="17" y="${y(n)+4}" text-anchor="middle">${n}</text>`).join('')}
 ${[0,25,50,75,100].map(n=>`<text x="${34+4.36*n}" y="190" text-anchor="middle">${n}%</text>`).join('')}
 <path d="M${x(frame)} 13v156" stroke="var(--muted)" stroke-dasharray="3 3"/>${paths}</svg>`
}
function live(g){
 return `<div class="spread"><b>${L('时相 ','Phase ')}${frame+1} / ${g.phases}</b><span class="fine">${F(g.period_ms*frame/g.phases,1)} ms　·　mL/s</span></div>${traces(g)}
 <table class="inletMeans"><thead><tr><th>${L('入口','Inflow')}</th><th>${L('当前','Now')}</th><th>${L('均值','Mean')}</th><th>${L('峰值','Peak')}</th></tr></thead>
 <tbody>${g.series.map((s,j)=>`<tr><th><i class="curve-${j}"></i>${caption(s.labels)}</th><td><b>${F(s.q_ml_s[frame],3)}</b></td><td>${F(s.mean_ml_s,3)}</td><td>${F(s.peak_ml_s,3)}</td></tr>`).join('')}</tbody></table>`
}
export function inlets(){
 const b=templates,g=chosen,pg=g.eligible_for_pg01;
 return `<div class="grid inletDesk"><div class="stack">
 <section class="card pad">
 <div class="row">${b.groups.map(t=>`<a class="btn ${g===t?'primary':''}" href="#rules?view=inlets&example=${t.id}" ${t===g?'aria-current="page"':''}>${displayId(t)}</a>`).join('')}</div>
 <div class="gap spread"><h2>${caption(g.domain)}</h2><span class="fine">${g.period_ms} ms</span></div>
 <p class="fine gap-sm">${caption(g.use)}</p>
 <div class="gap" id="inlet-plot">${live(g)}</div>
 <input type="range" min="1" max="${g.phases}" id="inlet-step" value="${frame+1}" aria-label="${L('查看入口时相','Inspect phase')}">
 <div class="spread fine"><span>${L('首帧','First')}</span><span id="inlet-live" aria-live="polite">${F(100*frame/g.phases,1)}%</span><span>${L('末帧','Last')}</span></div>
 <p class="fine gap-sm">${L('均值取各时相的算术平均。图中在 100% 处连回首帧，导出不重复计入该点。','Means use the listed samples. Curves return to the first value at 100%. The endpoint is excluded from exports.')}</p>
 <div class="row gap">${btn('lib-one',L('下载本组 CSV','Save group CSV'),'download','tiny')}<a class="btn tiny" href="${g.route}">${pg?L('打开点云模型','Open point model'):L('对照瘤腔 MRI','Compare with sac MRI')} ↗</a></div>
 </section></div><div class="stack">
 <section class="card pad content"><h3>${L('适用条件','When to use these inputs')}</h3>
 <p>${pg?L('仅导入 896 ms 周期内的 12 或 20 个等间隔样本，取值 1–4.5 mL/s。测流区须至少含 3 个像素，不触边且原始速度绝对值低于 VENC 的 98%。','Supply 12 or 20 evenly spaced samples over 896 ms, each in 1–4.5 mL/s. The flow ROI needs at least 3 pixels, no crop contact and raw speed below 98% of VENC.'):L('这组三条曲线对应同一血管的四周期基准求解。上游和评分区域分开取样，均来自同一次采集。不能当作独立复扫，也不能直接代入 PG-01。','These traces belong to one four-beat reference calculation. Inflow and evaluation voxels are separate regions of the same acquisition. This is neither a repeat scan nor an input to PG-01.')}</p>
 <p>${pg?L('相邻截面或幅值阈值变化 5 个百分点时，平均流量变化超过 10% 会触发复核。通用曲线的离散均值可略偏离设计值。','Review changes over 10% in mean flow on adjacent planes or with a five percentage point threshold shift. Sampled means may differ slightly from the design mean.'):L('先比较 M 与 G，再比较 M 与 S，区分波形和平均流量的影响。','Compare M against G, then against S to distinguish shape from mean flow.')}</p>
 <div class="row gap-sm">${g.refs.map(id=>btn('source',id,'book-open','tiny','data-v="'+id+'"')).join('')}</div>
 <details class="gap"><summary>${L('核对来源','Verify sources')}</summary><div class="stack gap-sm">
 ${g.source_keys.map(key=>link(b.sources[key].url,b.sources[key].source+' · '+b.sources[key].year)).join('')}
 <div class="fine">${ea(g.file)}　SHA-256<br>${g.file_sha256}</div></div></details></section>
 <section class="card pad content"><h3>${L('完整模板','Full library')} · v${b.version}</h3>
 <p>${L('三组入口、九条波形。JSON 附来源、适用条件、质控规则和文件校验值。','Three examples and nine curves. JSON includes sources, intended use, checks and file hashes.')}</p>
 <div class="row gap-sm">${btn('lib-csv',L('全部 CSV','All CSV'),'download','tiny')}${btn('lib-json',L('完整 JSON','Full JSON'),'file-json','tiny')}<a href="#rules" class="btn text tiny">${L('返回知识库','Back to evidence')}</a></div></section>
 </div></div>`
}
export function bindInlets(){
 const step=$('#inlet-step');if(!step)return;
 step.oninput=()=>{S.t=+step.value-1;drawInlets()}
}
export const traceLength=()=>chosen?.phases||0;
export function drawInlets(){
 if(!chosen||frame===S.t||!Number.isInteger(S.t)||S.t<0||S.t>=chosen.phases)return;
 frame=S.t;
 const step=$('#inlet-step');if(!step)return;
 step.value=frame+1;$('#inlet-plot').innerHTML=live(chosen);$('#inlet-live').textContent=F(100*frame/chosen.phases,1)+'%'
}
export function traceSummary(){
 const g=chosen;
 const curves=g.series.map(s=>({name:caption(s.labels),flow:s.q_ml_s[frame],mean:s.mean_ml_s,peak:s.peak_ml_s,peak_phase:s.peak_index_0+1}));
 return {title:displayId(g)+' · '+caption(g.domain),metrics:[
  [L('时相','Phase'),(frame+1)+' / '+g.phases],[L('时间','Time'),F(g.period_ms*frame/g.phases,1)+' ms'],
  ...curves.map(h=>[h.name,F(h.flow,3)+' mL/s'])],phase:frame,frames:g.phases,refs:g.refs,note:caption(g.use),
  inlet:{id:g.id,curves,period:g.period_ms,pg:g.eligible_for_pg01},prompt:L('比较各入口的均值和峰值','Compare inlet means and peaks')}
}
export function exportInlets(k){
 if(k==='lib-one')csv('PulseGuard-'+chosen.id+'-inlets.csv',sampleRows(templates,chosen.id));
 if(k==='lib-csv')csv('PulseGuard-inlets.csv',sampleRows(templates));
 if(k==='lib-json')save('PulseGuard-inlets.json',JSON.stringify(templates,null,2))
}
