import {$,$$,S,D,L,I,F,ea,num,data,canvas,btn,icons,group,link,flag,title,cardTitle,save,csv,stat} from './core.js';
import {records,findEvidence,evidenceBundle} from './assist.js';
import {uses,scope,useName} from './catalog.js';
import {inlets,setupInlets,bindInlets,exportInlets,traceSummary,traceLength,drawInlets} from './inlet_library.js';
import {accessView,bindAccess,actAccess} from './source_access.js';
import {controls,resetCam} from './viewer.js';
const a={view:'search',q:'',filter:'all',use:'all',ixi:'cloud',cut:100};
let pts=null;
export async function setup(){
 const key=new URLSearchParams(location.hash.split('?')[1]||'').get('view');
 a.view=['datasets','license','access','inlets'].includes(key)?key:'search';
 await Promise.all([data('rules'),data('results'),...(a.view==='access'?[data('source_access')]:[])]);
 if(a.view==='inlets')await setupInlets();
 const id=new URLSearchParams(location.hash.split('?')[1]||'').get('pg');
 if(a.view==='search'&&id&&/^pg\d{1,2}$/i.test(id)){a.q=id.toUpperCase();a.filter=a.use='all'}
 if(a.view==='datasets'&&!pts){
  pts=new Float32Array(await data('ixi','IXI002.bin'));if(pts.length!==4*18038)throw Error('IXI');
  if(!S.cam.ixi)resetCam('ixi')
 }
}
const venue=()=>[['all',L('所有主题','All topics')],['methods',L('血流与测量','Flow and measurements')],['model',L('预测方法','Prediction methods')],['data',L('数据集','Datasets')],['audit',L('研究质控','Study checks')]];
const tags=id=>{let k=Number(id.slice(2));return k>=16&&k<=21||[6,7,8,23,57,58,59,66,67].includes(k)?'data':(k>=9&&k<=14)||[25,27,56].includes(k)?'model':[5,22,24,26,28].includes(k)?'audit':'methods'};
function evidence(){
 return `<div class="grid"><div class="stack">
 <section class="card pad">
 <div class="finder">${I('search',19)}<input type="search" aria-label="${L('检索知识库','Search evidence')}" id="kquery" maxlength="140" value="${ea(a.q)}" autocomplete="off" placeholder="${L('搜索波形、点云、MRI 或文献编号','Search waveforms, point networks, MRI or source IDs')}">${icons('clearfind','x',L('清空','Clear'))}</div>
 <div class="spread gap-sm"><div class="row chipsearch">${['FPC','4D Flow','IXI',L('瘤颈','Ostium')].map(t=>btn('searchtag',t,'','tiny','data-v="'+t+'"')).join('')}</div>
 <select id="evidfilter" aria-label="${L('按主题筛选','Filter by topic')}">${venue().map(([k,t])=>`<option value="${k}" ${k===a.filter?'selected':''}>${t}</option>`).join('')}</select></div>
 <div class="spread bulkTools gap-sm"><select id="ev-use" aria-label="${L('按用途筛选','Filter by use')}">${[['all',L('所有用途','All uses')],...uses()].map(([k,t])=>`<option value="${k}" ${a.use===k?'selected':''}>${t}</option>`).join('')}</select><div class="row">
 ${btn('ev-csv',L('当前结果 CSV','Results CSV'),'download','tiny')}${btn('ev-json',L('双语索引','Bilingual index'),'file-json','tiny')}</div></div>
 <div class="fine gap" id="hits" aria-live="polite"></div><div id="reading"></div>
 </section></div>
 <div class="stack">
 <section class="card pad content inletlink">${cardTitle('waves',L('入口模板','Inflow library'))}<p>${L('对比通用、等均值与 MRI 波形，核对周期、适用范围和测流质控规则。','Compare generic, mean-matched and MRI traces with timing, eligibility and measurement checks.')}</p><a class="btn gap-sm" href="#rules?view=inlets">${L('查看九条波形','Explore nine inflows')} ${I('arrow-right',16)}</a></section>
  <section class="card pad content">${cardTitle('route',L('研究路线','Study design'))}
 <div class="pathsteps">${[
 ['tour','route',L('研究导览','Study walkthrough'),L('从三视图标注到实体模型对照，按顺序查看完整研究。','Follow the full study from image labels to physical replicas.')],
  ['image','scan-eye',L('定位解剖并测流','Inspect anatomy and flow'),L('ds005096 提供解剖，ds006212 提供另一受试者的波形。测量通道的方向仍须复核。','Anatomy and velocity come from separate OpenNeuro participants. Review the inferred channel directions.')],
 ['flow','waves',L('固定网格，改变入口','Vary the inlet on one mesh'),L('用 COMSOL 比较两种入口，逐帧检查截面闭合、局部通量和周期差。','Compare COMSOL solutions and audit section geometry, local flux and cycle agreement.')],
 ['fold','network',L('点云模型预测','Predict from point clouds'),L('六例按整例留出，另三例在求解前锁定预测。PG-01 为理想化对照。','Six held-out cases and three additional cases predicted before solving. PG-01 is an idealized control.')],
 ['cohort','chart-line',L('按参与者汇总','Aggregate by participant'),L('公开分割用于检验测量几何，独立台架用于比较速度误差。','Public masks test section geometry. A separate bench experiment tests velocity errors.')]
 ].map(([href,glyph,n,t])=>`<a href="#${href}"><span>${I(glyph,18)}</span><div><b>${n}</b><p>${t}</p></div>${I('chevron-right',15)}</a>`).join('')}</div></section>
 <section class="card pad content">${cardTitle('bot',L('回答如何生成','How answers work'))}
 <p>${L('智能体按关键词与中英文 BM25 索引检索资料。数值问题由独立工具读取当前求解阶次、入口和时相。每个回答保留来源编号。','The agent uses keywords and a bilingual BM25 index. Numerical tools read the active solution order, inlet and phase. Replies identify their sources.')}</p>
 <p>${L('病例配置可选用本机 Qwen 模型。输入不传到云端，模型提议与可验证字段分栏显示。','Case setup optionally uses on-device Qwen. Notes stay local. The model proposals and source-backed values are shown side by side.')}</p>
 ${btn('goto-config',L('复核一份记录','Review a note'),'file-text','text gap-sm')}
 </section></div></div>`
}
function row(r,open=false){
 return `<details class="fact" ${open?'open':''}><summary><span class="eid">${r.id}</span><b>${ea(r.title)}</b>${I('chevron-down',16)}</summary>
 <div><p>${ea(r.text)}</p><div class="spread gap-sm"><span class="fine">${ea(r.topic)} · v${ea(r.version)} · ${ea(useName(r.id,S.en))}</span>${link(r.url,r.source)}</div></div></details>`
}
function matches(){
 const q=a.q.trim();let hits=q?findEvidence(q):records();
 if(q&&/^pg\d{1,2}$/i.test(q))hits=records().filter(x=>Number(x.id.slice(2))===Number(q.slice(2)));
 return hits.filter(r=>(a.filter==='all'||tags(r.id)===a.filter)&&(a.use==='all'||scope(r.id)===a.use))
}
function search(){
 const hits=matches();
 const btn=$('[data-act="ev-csv"]');if(btn)btn.disabled=!hits.length;
 $('#hits').textContent=L('找到 '+hits.length+' 条资料','Found '+hits.length+' entries');
 $('#reading').innerHTML=hits.length?hits.map((r,i)=>row(r,i===0)).join(''):`<div class="callout gap-sm">${L('没有对应资料，尝试其他关键词或切换主题。','No match. Try another term or topic.')}</div>`
}
function datasets(){
 const dem=records();
 const t=[['ds005096 · TOF-MRA','https://openneuro.org/datasets/ds005096/versions/1.0.3',L('公开分割与动脉瘤解剖','Anatomy and aneurysm masks')],
 ['ds006212 · 7 T','https://openneuro.org/datasets/ds006212/versions/1.0.3',L('21 份 M1 测流，含 19 份扩展筛查','21 M1 measurements, including 19 screened traces')],
 ['AneuG-Flow','https://huggingface.co/datasets/whding123/AneuG-Flow',L('通用波形来源与跨几何方法测试','Generic trace and cross-geometry method tests')],
 ['DRUM · D6WX0S','https://doi.org/10.13020/D6WX0S',L('放大颈内动脉瘤体模，比较入口与瘤腔 MRI。','Enlarged ICA phantom with upstream and distal MRI.')],
 ['Zenodo · 17183575','https://doi.org/10.5281/zenodo.17183575',L('另一实体体模的 3 次采集，核对管口与测流。','Three acquisitions in another flow phantom for inlet checks.')],
 ['PURR · C6DE-N845','https://doi.org/10.4231/C6DE-N845',L('在体测量原始发布，核查来源与入口约定。','Original in vivo deposit for provenance and inlet conventions.')],
 ['PURR · FB9P-5991','https://doi.org/10.4231/FB9P-5991',L('同两人的配准发布。只用实测帧评分，病例数仍为 2。','Registered release of the same two people. Only measured frames enter scoring.')]];
 const labels=['HCP Young Adult','HCP Aging / AABC','Cam-CAN','IXI','NKI-Rockland','MPI-LEMON'];
 const ids=[17,18,19,16,20,21];
 return `<div class="grid"><div class="stack">
 <section class="card flowblock"><div class="viewbar"><div><b>IXI002</b> · Guy’s Hospital　1.5 T</div>
 ${group('ixi-mode',[['cloud',L('候选点云','Points')],['mip',L('最大强度投影','MIP')]],a.ixi,L('显示方式','View'),'small')}</div>
 ${a.ixi==='cloud'?`<div class="ixiplot"><canvas id="ixi" tabindex="0" aria-label="${L('拖动旋转候选点云','Drag to rotate the candidate points')}"></canvas></div>`:`<div class="mip"><img src="./data/IXI002.png" alt="IXI002 · MRA"></div>`}
 <div class="pad">
 ${a.ixi==='cloud'?`<div class="spread"><label class="row fine">${L('最低显示强度','Display threshold')}<input id="ixi-cut" type="range" min="100" max="300" value="${a.cut}" aria-label="${L('强度阈值','Intensity threshold')}"><b id="thres"></b></label>
 <div class="row"><b id="point-count"></b>${icons('ixi-reset','rotate-ccw',L('复位','Reset'))}${icons('ixi-out','download',L('导出当前坐标','Export displayed points'))}</div></div>`:''}
 <p class="fine gap-sm">${L('在 IXI002 中央 40 层的裁剪区内，初始强度阈值为 100，以 26 连通保留至少 100 个体素的成分，得到 18,038 个候选点。滑杆只对已提取的点按强度再筛选。','The central 40-slice crop of IXI002 yielded 18,038 candidate points after thresholding at 100 and retaining 26-connected components of at least 100 voxels. The slider filters this preselected point set by intensity.')}</p>
 <p class="callout gap-sm">${L('这些点表示高信号体素，不能给出速度、射流或病理诊断。','High-signal voxels do not establish velocity, jet direction or a diagnosis.')}</p>
 <div class="row gap-sm">${link('https://brain-development.org/ixi-dataset/','IXI · EPSRC GR/S21533/02')}${link('https://creativecommons.org/licenses/by-sa/3.0/','CC BY-SA 3.0')}</div>
 </div></section>
 <section class="card pad content">${cardTitle('database',L('六个候选数据库','Six candidate datasets'))}<a class="out" href="#rules?view=access">${L('获取条件与 68 条 DOI 核查记录','Access conditions and 68 DOI records')} ${I('arrow-right',14)}</a>
 <p class="fine">${L('其中 IXI 做了实际影像处理，其余数据源用于目录或文件清单核查。这六个资源里未找到直接配对的动脉瘤几何、入口和瘤内流速。在体对照另取自 PURR。','IXI supplied images for processing. Other sources were reviewed through catalogs or inventories. The review did not identify a directly matched set of aneurysm anatomy, inlet and sac velocities in these six resources. The in vivo studies come from PURR.')}</p>
 ${ids.map((k,i)=>{let x=dem.find(d=>d.id==='PG'+k);return row({...x,title:labels[i]+' · '+x.topic},i===3)}).join('')}
 </section></div><div class="stack"><section class="card pad">${cardTitle('folder-open',L('实验采用的资源','Study resources'))}
 ${t.map(([name,url,n])=>`<div class="res"><b>${link(url,name)}</b><p class="fine">${n}</p></div>`).join('')}
 </section><section class="card pad content">${cardTitle('scan-heart',L('这些数据能回答什么','What the data can establish'))}
 <p>${L('解剖队列回答测量边界是否闭合。九例 MCA 计算比较入口和离散阶次的影响。体模实验在同一次采集中，分别以近端数据估计波形、以远端数据评价速度。另两例 PURR 在体数据使用各自扫描中的上游和瘤腔区域。','The anatomy cohort tests section boundaries. Nine MCA models compare inputs and numerical settings. In the phantom, upstream data determine the waveform and distal data from the same acquisition measure agreement. Two PURR in vivo cases use disjoint inlet and sac regions in each scan.')}</p>
 <p>${L('理想化模型 PG-01 单独用于点云训练和时相留出测试。以上实验均不能替代临床验证。','Idealized PG-01 separately tests point-model training and phase holdouts. Clinical validation remains outstanding.')}</p>
 </section></div></div>`
}
function licenses(){
 const x=[
 [L('解剖与波形','Anatomy and waveforms'),L('de Nys 等与 Guo 等通过 OpenNeuro 公开了 ds005096 与 ds006212。本项目裁剪 TOF 影像，提取标注、接触区和上游测流。','de Nys et al. and Guo et al. released ds005096 and ds006212 on OpenNeuro. We cropped TOF images and derived labels, contact bands and upstream flow traces.'),[['https://doi.org/10.1038/s41597-024-03397-8','Scientific Data'],['https://doi.org/10.1038/s44161-025-00722-1','Nature Cardiovascular Research'],['https://creativecommons.org/publicdomain/zero/1.0/','CC0']]],
 ['AneuG-Flow · Ding et al.',L('通用入口经过缩放、重采样和谐波拟合。合成 CFD 比较采用空间抽样、坐标变换和邻域索引。相关数据及其改编沿用 CC BY-SA 4.0。','The generic waveform was scaled, resampled and harmonically fitted. Synthetic CFD was sampled, transformed and indexed by neighbourhood. Data and adaptations retain CC BY-SA 4.0.'),[['https://huggingface.co/datasets/whding123/AneuG-Flow','AneuG-Flow'],['https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0']]],
 ['IXI · EPSRC GR/S21533/02',L('IXI002-Guys-0828-MRA 的最大强度投影、重排与裁剪图像、筛选后的坐标及强度均保留原许可。','Maximum-intensity projections, reorientation, crops and thresholded point coordinates from IXI002-Guys-0828-MRA retain the original licence.'),[['https://brain-development.org/ixi-dataset/','IXI'],['https://creativecommons.org/licenses/by-sa/3.0/','CC BY-SA 3.0']]],
 ['PURR · Brindise et al. / Zhang et al.',L('在体 MRI 采用配准版本，提取几何、上游波形及留出速度。未引入实物流场或增强 MRI 作为在体参照。','The registered MRI release supplies geometry, upstream measurements and withheld velocities. Neither experimental flow fields nor enhanced MRI are used as in vivo references.'),[['https://doi.org/10.4231/C6DE-N845','PURR 2019'],['https://doi.org/10.4231/FB9P-5991','PURR 2021'],['https://creativecommons.org/publicdomain/zero/1.0/','CC0']]],
 ['Zenodo · Pravdivtseva et al.',L('依据公开 PAR/REC 计算管口通量、投影图和阈值敏感性。界面标出了事后更改的入口及初选出口。','Port flow, projections and mask sensitivities were derived from public PAR/REC data. The display identifies the reassigned inlet and the original branch.'),[['https://doi.org/10.5281/zenodo.17183575','Zenodo'],['https://doi.org/10.1038/s43856-026-01413-z','Communications Medicine'],['https://creativecommons.org/licenses/by/4.0/','CC BY 4.0']]],
 ['DRUM · Amili et al.',L('公开放大模型提供处理后的测量。这里使用截面数据和计算汇总，原始档案由明尼苏达大学资料库提供。','The scaled phantom provides processed measurements. This site uses section results and numerical summaries. The source archive is hosted at the University of Minnesota.'),[['https://doi.org/10.13020/D6WX0S','DRUM'],['https://doi.org/10.1371/journal.pone.0188323','PLOS ONE']]],
 [L('方法与界面参考','Methods and interface references'),L('点云模型借鉴 FPC 的预测与物理校正思路，结构与训练数据独立实现。影像工作区参考 MedVisora 的阅片流程。','The point model adapts the prediction and physical correction concept of FPC with independently implemented code and training data. The image workflow draws inspiration from MedVisora.'),[['https://doi.org/10.1109/JBHI.2026.3741575','FlowPredictor–Corrector'],['https://ssph-ai4rad.net/publications.html','AI4Rad'],['https://medvisora.com/','MedVisora']]],
 [L('浏览器运行时','Browser runtime'),L('Qwen2.5-0.5B-Instruct GGUF Q4_0 拆分存储后在内存中合并。校验每个分片。wllama 在单线程 WebAssembly 中推理。界面图标来自 Lucide。','Qwen2.5-0.5B-Instruct GGUF Q4_0 is stored in verified parts that are joined in memory. wllama runs single-threaded WebAssembly inference. Icons are from Lucide.'),[['./lib/qwen/index.json','GGUF manifest'],['./lib/qwen/LICENSE.txt','Qwen · Apache 2.0'],['./lib/wllama-license.txt','wllama · MIT'],['./lib/lucide-license.txt','Lucide']]]
 ];
 return `<div class="grid half">${x.map(([n,t,urls])=>`<section class="card pad"><h2>${n}</h2><p class="fine gap-sm">${t}</p><div class="row gap">${urls.map(([u,v])=>link(u,v)).join('')}</div></section>`).join('')}</div>`
}
export function shell(){
 return title('PULSEGUARD / '+L('研究资源','Research resources'),a.view==='inlets'?L('入口模板','Inflow library'):L('证据与数据','Evidence and data'),a.view==='inlets'?L('查看逐相流量，复核波形的缩放方法和适用范围。','Inspect flow by phase and check the scaling and intended use of each curve.'):L('追溯智能体的资料来源，核对数据用途和使用边界。','Trace agent answers to their sources and review what the datasets support.'),group('rv',[['search',L('知识库','Evidence')],['inlets',L('入口模板','Inflows')],['datasets',L('数据库','Datasets')],['access',L('获取与筛选','Access')],['license',L('署名与许可','Credits')]],a.view,L('资料类型','Resources'),'resourceTabs'))+
 (a.view==='inlets'?inlets():a.view==='search'?evidence():a.view==='datasets'?datasets():a.view==='access'?accessView():licenses())
}


function project(){
 const el=$('#ixi');if(!el)return;
 const c=canvas(el);if(!c)return;
 const {g,w,h}=c,{R,U,V,z}=S.cam.ixi,W=Math.min(w/168,h/124)*z;
 const Q=[];for(let i=0;i<pts.length;i+=4){
  if(pts[i+3]<a.cut)continue;
  const x=pts[i],y=pts[i+1]-9,z=pts[i+2]-26;
  let dot=v=>x*v[0]+y*v[1]+z*v[2];Q.push([w/2+W*dot(R),h/2-W*dot(U),dot(V),pts[i+3]])
 }
 Q.sort((p,q)=>p[2]-q[2]);
 let size=num(.55*W,1.15,4.8);
 for(let [x,y,z,s] of Q){
  let t=num((s-100)/220,0,1),warm=num((z+29)/65,0,1);
  g.fillStyle='rgba('+[Math.round(65+156*t),Math.round(130+95*warm),Math.round(232-55*warm),.43+.5*t].join(',')+')';
  g.fillRect(x-size/2,y-size/2,size,size)
 }
 g.fillStyle='#c9d8eb';g.font='12px Segoe UI';g.fillText('10 mm',22,h-28);g.fillRect(22,h-20,10*W,1.8);
 $('#thres').textContent=a.cut;$('#point-count').textContent=Q.length.toLocaleString('en-US')+' '+L('点','pts')
}
export const frames=()=>a.view==='inlets'?traceLength():0;
export function draw(){if(a.view==='datasets')project();else if(a.view==='inlets')drawInlets()}
export function bind(){
 if(a.view==='access')bindAccess();
 if(a.view==='inlets')bindInlets();
 if(a.view==='search'){
  $('#ev-use').onchange=e=>{a.use=e.target.value;search()};
  $('#kquery').oninput=e=>{a.q=e.target.value;search()};$('#evidfilter').onchange=e=>{a.filter=e.target.value;search()};search()
 }
 if($('#ixi')){
  controls($('#ixi'),'ixi',project);
  $('#ixi-cut').oninput=e=>{a.cut=+e.target.value;project()}
 }
}
export async function action(k,v,el,api){
 if(k.startsWith('lib-')&&a.view==='inlets')return exportInlets(k);
 if(k==='ev-json')return save('PulseGuard-evidence-zh-en.json',JSON.stringify(evidenceBundle()));
 if(k==='ev-csv')return csv('PulseGuard-evidence-'+L('ZH','EN')+'.csv',[['id','version','use','topic','question','answer','source','url','tags'],...matches().map(r=>[r.id,r.version,useName(r.id,S.en),r.topic,r.title,r.text,r.source,new URL(r.url,'https://xueliu0418.github.io/pulseguard/').href,r.tags])]);
 if(k==='rv'){const route=v==='search'?'#rules':'#rules?view='+v;if(location.hash!==route)location.hash=route;return}
 if(a.view==='access'&&k.startsWith('ac-')){actAccess(k,v);return}
 if(k==='searchtag'||k==='clearfind'){a.q=v||'';a.filter=a.use='all';$('#ev-use').value='all';$('#kquery').value=a.q;$('#evidfilter').value='all';search()}
 if(k==='ixi-mode'){a.ixi=v;await api.render()}
 if(k==='ixi-reset'){a.cut=100;$('#ixi-cut').value=100;resetCam('ixi');project()}
 if(k==='ixi-out'){
   let rows=[['x_RAS_mm','y_RAS_mm','z_RAS_mm','intensity','source','license']];
   for(let i=0;i<pts.length;i+=4)if(pts[i+3]>=a.cut)rows.push([...pts.subarray(i,i+4),'IXI002-Guys-0828-MRA (EPSRC GR/S21533/02)','CC BY-SA 3.0']);
   csv('IXI002-candidates-CC-BY-SA-3.0.csv',rows)
 }
}


export function agentReading(){
 if(a.view==='inlets')return traceSummary();
 const v=D.source_access;
 const metrics=[[L('证据条目','Evidence entries'),records().length]];
 if(v?.records&&v?.cohorts)metrics.push([L('首轮 DOI','Initial DOIs'),v.records.length],[L('资源记录','Resources'),v.cohorts.length]);
 return {title:L('数据与方法','Data & methods'),metrics,refs:['PG58','PG59','PG66','PG67'],prompt:L('六个数据库有哪些可以用','Which of these six datasets can be used?'),note:L('不同 DOI 可能对应同一队列的版本、派生或关联数据。筛选时要逐项确认受试者匹配、入口测量、瘤腔参照和使用条件。','Several DOIs may describe versions or derivatives of the same cohort. Check participant matching, upstream flow, sac references and access terms separately.')}

}
