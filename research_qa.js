import {isAneuGQuery,aneugReply} from './aneug_query.js';
import {humanReply,clinicalText} from './human_qa.js';
import {D,L,F,active} from './core.js';
import {cmhaReply} from './cmha_qa.js';
import {ptvReply} from './ptv_qa.js';
export function researchReply(ask){
 if(/瘤内近壁|近壁误差|误差分布图|点云误差图|近壁区|分区误差|wall.band|spatial error|error map|near.wall error/i.test(ask)){
  return {type:'model',jump:'audit',refs:['PG27','PG28','PG35'],zh:'打开点云误差图，按距壁距离区分瘤内近壁点与深部点。两种预设入口各有一个留出的 P1/P1 参照解。局部角度排除零速节点，分母可在覆盖率中核对。',en:'Open the error map to separate near-wall and core vertices. Each preset uses a withheld P1/P1 field. Coverage reports the eligible weight for local angles, excluding zero speeds.'}
 }
 if(/运行环境|离线(版|包|部署|安装|模型|使用|下载)|在线版|网页版.{0,10}(差异|本机|区别)|本机版.{0,10}(区别|差异|下载|安装)|安装.{0,9}工具|连接本机|功能差异|下载整站|offline (?:package|model|app|version|mode|edition|download)|(?:browser|web|online) (?:version|edition|vs|and local)|connect (?:locally|this computer)|desktop (?:version|edition)/i.test(ask))return {type:'mesh',refs:['PG49','PG50','PG54'],jump:'workspace',zh:'网页可直接读取影像、运行点云预测、复核已解流场、对照测量和导出报告。新网格需要本机构网依赖。新有限元任务还需已授权的 COMSOL 6.2。在「全部工具 → 运行环境」下载完整离线版，或运行 Connect_CN.cmd，在本机页确认连接。也能用文件交换。',en:'Load images, run point predictions, inspect fields, compare measurements and export reports directly. New meshes require local packages. New finite element solves need a licensed COMSOL 6.2 installation. Under All tools → Workspace, download the full offline edition or start Connect_EN.cmd and approve the link locally. File exchange also works.'};
 const physical=ptvReply(ask);if(physical)return physical;
 const identifiers=[...ask.matchAll(/(?:\bcase|病例|受试者|病人)\s*[-#：:]?\s*(\d+)(?!\d)/gi)].map(m=>m[1]);
 if(identifiers.some(k=>!['007','111','015','016','023','024','025','038','044','049','051'].includes(k))&&!/aneug|stable|cmha|体模|phantom|metrology/.test(ask)&&/rmse|error|accuracy|measurement|velocity|speed|flow|angle|误差|在体|流速|角度|流量|测量/.test(ask))return {type:'sources',refs:['PG43','PG16'],jump:'rules?view=access&group=study',zh:'请求中含有未收录的病例编号。没有该病例的实测或计算读数。',en:'The request includes a case identifier outside the available comparison. There are no measured or computed values for that case.'};
 if(/(?:zhong|42747484|04163-w|23\s*(?:名|例|人|patients|participants)).{0,40}(?:mca|分叉|流速|动脉瘤|MRI|测流|患者|数据|原始|可用|open)|(?:mca|大脑中动脉|患者|分叉瘤).{0,35}(?:23\s*(?:例|患者|名|人|patients)|公开.{0,10}(?:扫描|配对|数据|测流|流速)|open data|public data|velocity files)|42747484|\bzhong\b/i.test(ask))return {type:'sources',refs:['PG66','PG67','PG43'],jump:'rules?view=access&group=papers',zh:'Zhong 等研究了 23 例单侧大脑中动脉分叉瘤，进行了 4D Flow 和高分辨率 MRI。查到论文，尚未取得可下载的患者三向速度和同人独立复测。这 23 例不计入当前的两例在体试验。',en:'Zhong et al. studied 23 people with unilateral MCA bifurcation aneurysms using 4D flow and high-resolution MRI. We found the paper but obtained no downloadable patient velocity fields with an independent rescan. Those 23 are separate from our two in vivo comparisons.'};
 if(/europe\s*pmc|文献追踪|文献检索|追查原始|全文.{0,5}筛|数据存档|literature (?:follow|search|screen)|additional (?:data )?dois?|full.text screen/i.test(ask))return {type:'sources',refs:['PG67','PG66','PG58'],jump:'rules?view=access&group=papers',zh:'Europe PMC 共 340 次命中，按标识合并为 229 条，程序检索其中 50 份开放全文。后续 DataCite 的 48 条 DOI 有 19 条已在首轮，新增 29 条。未确认符合独立配对要求的可下载病例，检索也可能漏掉未编目的数据。',en:'Europe PMC returned 340 hits and 229 records after merging. We searched 50 open full texts. A separate DataCite check returned 48 DOIs, 19 previously counted and 29 additional. No new downloadable independent pair was confirmed. Unindexed data may be missed.'};
 const external=cmhaReply(ask);if(external)return external;
 if(/\bnki\b|rockland/.test(ask)&&!/hcp|\bixi\b|lemon|cam-?can/.test(ask))return {type:'sources',refs:['PG20','PG59'],jump:'rules?view=access&group=candidate',zh:'NKI-Rockland 的 24,756 条 NIfTI 路径未检出明确的目标测流标记。目录核查可能漏掉未标注的序列。心搏和呼吸记录无法确定 M1 的局部流量。',en:'No explicit target-flow tag was detected in 24,756 NKI-Rockland NIfTI paths. A name check can miss unlabelled sequences. Pulse and respiratory traces cannot determine M1 flow.'};
 if(/(?:六个|这[些几]个?|六大).{0,10}(?:数据库|数据集)|(?:hcp|cam-?can|ixi|lemon|nki).{0,48}(?:hcp|cam-?can|ixi|lemon|nki)|(?:six|these) (?:candidate )?(?:sources|datasets|databases|cohorts)/.test(ask))return {type:'sources',refs:['PG16','PG17','PG18','PG19','PG20','PG21','PG59'],jump:'rules?view=access&group=candidate',zh:'IXI002 用于解剖显示，提取了 18,038 个候选点。另核查了 MPI-LEMON 和 NKI 的文件目录以及 HCP 两个项目和 Cam-CAN 的发布说明。六个来源都未确认有同人瘤腔速度与入口的配对，另从 PURR 获取两例在体数据。',en:'IXI002 supplied 18,038 candidate points for anatomy viewing. We checked the MPI-LEMON and NKI inventories, both HCP releases and the Cam-CAN catalogue. No matched upstream and sac velocity set was confirmed in these six resources. PURR supplied two in vivo cases.'};
 if(/datacite|doi.{0,8}(?:数|筛|检索|命中|screen|search)|公开数据(?:库|集)?(?:怎么|如何|筛选|[有能]哪|[能可]用)|哪些.{0,12}(?:数据库|公开数据)|(?:which|what|where).{0,32}(?:public data|public sources|datasets|data sources)|(?:how|where).{0,20}(?:source|dataset).{0,24}(?:screen|select|access|use)|数据获取条件|数据源筛选|公共数据库/.test(ask))return {type:'sources',refs:['PG58','PG16','PG59'],jump:'rules?view=access',zh:'11 组 DataCite 检索合并为 68 个 DOI，含版本和衍生数据。PURR 两份发布对应同两位患者，基底动脉顶端和颈内动脉各一例。两例均按同次扫描的不同空间区域检验，仍缺独立扫描与匹配的大脑中动脉病例。可查看各资源的实际用途、访问条件、检索式和排除理由。',en:'Eleven DataCite searches yielded 68 distinct DOIs, including versions and related data. Two PURR releases cover the same two people, one basilar-tip and one ICA case. Both are within-scan spatial tests. Separate acquisitions and matched MCA cases are still needed. Open the access review for uses, terms and screening decisions.'};

 if(isAneuGQuery(ask))return aneugReply(ask);
 if(/边中点|高阶场|十节点|二次(?:速度|元|单元|场).{0,8}(?:插值|vtk|导出)|单元(?:内)?插值|edges\.npz|\b(?:edge midpoint|ten-node|quadratic (?:field|vtk|probe|interpol)|in-cell (?:probe|interpol))/.test(ask)){
  return {type:'mesh',refs:['PG55','PG53'],jump:'mesh?example=025',zh:'在 025 的单元面板点“载入高阶场”。程序先核对原始文件、顶点值和 23,515 个边中点。选择单元或边，或输入 RAS 毫米坐标。可导出两种入口的 20 相时序、十节点 VTK 和原始 edges.npz。网格外不外推。',en:'Choose Load quadratic field in case 025. The viewer checks the source, vertices and 23,515 midpoints. Select a cell or edge, or enter RAS coordinates in mm. Export both 20-phase traces, a ten-node VTK file, or edges.npz. Points outside the mesh are rejected.'}
 }
 if(/任务记录|历史任务|重启.{0,8}(求解|结果)|找回.{0,10}(仿真|任务)|\b(job history|previous (?:jobs?|runs?|solves?)|recover (?:a )?(?:local )?(?:solve|job))/.test(ask)){
  const jump=/pg[- ]?0?1\b|理想|ideal/.test(ask)?'predict':/pgjob|pgflow|点云|point/.test(ask)?'fold':'mesh';
  return {type:'mesh',refs:['PG54','PG50'],jump,zh:'从上次保存 runs 的目录启动本机版，打开相应页面的任务记录，按日期、任务号或文件摘要筛选。完整性校验通过后可载入或导出，公网版可以回读结果文件。',en:'Restart the local edition in the folder holding runs. Select Job history in the matching workspace, then filter by date, job ID or digest. Open or download a verified result. The hosted edition can import the result file.'}
 }
 if(/\.?pgideal(?:flow)?\b|ideal\.cmd|理想分叉|(?:pg[- ]?0?1\b|idealized).{0,40}(?:仿真|本机|复算|求解|预测对照|comsol|simulat|solve|cfd|compare|vtk)|(?:comsol|cfd|本机|仿真|复算|模拟|计算|simulate|solve|compare|run).{0,18}pg[- ]?0?1\b/.test(ask)){
  return {type:'model',refs:['PG52','PG25'],jump:'predict',zh:'PG-01 使用固定理想几何和 896 ms 周期。先运行点云预测，再本机求解两组入口，或导出 .pgideal 交给 Ideal.cmd，回读 .pgidealflow。切换到预测对照，查看匹配顶点误差和基于 800 个颈面点的射流角差。只能作数值比较。',en:'PG-01 fixes the geometry and 896 ms period. Run the point model, then solve both inflows locally or send .pgideal to Ideal.cmd and reopen .pgidealflow. Network vs CFD compares matched vertices and jet angles from 800 neck samples. This is a numerical check.'}
 }
 const worked=ask.match(/(?:^|[^0-9])(015|016|023|038|044|049|051)(?![0-9])/);
 if(worked&&/实例|重建|节点|探针|vtk|worked|vertex|remesh|reconstruction/.test(ask)){
  const code=worked[1];
  return {type:'mesh',refs:['PG49','PG50','PG51'],jump:'mesh?example='+code,zh:'打开 SUB-'+code+' 重建实例后，可逐帧比较两种入口的三向速度和压力。可在该页问“第 5 帧最大矢量差点”或“第 3 帧节点 15”。此例采用公开标签重新构网，入口来自其他志愿者。',en:'Open the SUB-'+code+' reconstruction to compare two inflows, three velocity components and pressure. Ask for “largest vector difference in frame 5” or “frame 3, vertex 15”. This mesh was regenerated from public labels with a separate donor inflow.'}
 }
 if(/025/.test(ask)&&/实例|重建|探针|vtk|worked|vertex|remesh|reconstruction/.test(ask))
  return {type:'mesh',refs:['PG53','PG49'],jump:'mesh?example=025',zh:'025 重建结果采用 16,005 个四面体和 P2/P1 求解。点击节点复核 20 相压力和三向速度，可下载 VTK 顶点场与四组截面积分。入口测流来自另一名受试者。',en:'Case 025 uses 16,005 tetrahedra and a P2/P1 solve. Pick a vertex to review 20 phases of pressure and three velocity components. Download VTK vertex fields and four sets of section integrals. Inflow is from a different individual.'};

 if(/(导入|自己|自定义|重新|编辑).{0,15}(标签|掩膜|影像|构网|仿真|几何|求解|nifti)|(本地|本机).{0,8}(几何|构网|影像|新病例)|重建实例|手工瘤颈|网格重建|新病例.{0,8}(仿真|计算|求解|导入)|自定义几何|重新构网|生成网格|端面定位|节点探针|\.pg(mask|mesh|solve|field)|\b(vtk|remesh|rebuild (?:a |the )?mesh|manual neck|vertex probe|worked (example|case|reconstruction))\b|\b(edit(ed)?|my own|custom|local|new|import(ed)?)\b.{0,18}(labels|nifti|anatomy|geometry|mesh)|custom (simulation|solver|solve)/i.test(ask)){
   const demo=/024|实例|节点探针|vtk|worked|vertex probe/.test(ask);
   return demo?{type:'mesh',refs:['PG51','PG49'],jump:'mesh?example=024',zh:'打开 024 重建实例后，两幅血流图共用一个视角。可逐相比较 4 种截面，在图上拾取节点，或导出当前相位 VTK 和全部 160 行的通量表。该例几何与测流未配对。',en:'Open the 024 reconstruction for two linked views, four neck definitions, vertex picking, phase VTK and a 160-row flux table. The example uses unpaired anatomy and inflow.'}:
   {type:'mesh',refs:['PG49','PG50','PG51'],jump:'mesh',zh:'在影像复核中导入 NIfTI-1/2 并编辑标签。再定位进出口、构网、复核端口和瘤颈，确认波形后运行本机 COMSOL。公网版可连接本机，也支持 .pgmask、.pgmesh、.pgsolve 和 .pgfield 文件交换，用户影像不上传网站。',en:'Open NIfTI-1 or NIfTI-2 under Images and edit the labels. Place cuts, build the mesh, check ports and neck, then confirm the waveform for a local COMSOL solve. Online sessions use .pgmask, .pgmesh, .pgsolve and .pgfield files without uploading the scan.'}
 }
 const direct=humanReply(ask);if(direct)return direct;
 const w=D.donors,d=D.results;
 if(!d||!w)return;
 const make=(zh,en,refs,jump='results',type='results')=>({zh,en,refs,jump,type});
 if(d.factorial&&/交叉(检验|试验|实验|对照)|速度阶次|阶次.*(周期|对比|时长|影响|误差|反转)|周期.*(阶次|时长)|体积分(数|误差|和|评分|对比|方法)?|顶点.*(评分|误差|积分)|参考场差|参照(解|场).*(相差|差距|距离|误差)|p[12].*第\s*[25二五].*周期.*(相差|评分|排名)|degree.*(beat|run length|duration|change|detect|time|rank|effect)|duration.*degree|vertex (error|score|scoring|sampling)|integrat(?:ion|ed).*(score|error|ranking|norm)|volume integral|reference (distance|fields?.*(differ|distance|change))|crossed (analysis|design|comparison)|factorial/.test(ask)){
  const z=d.factorial,raw=ask.match(/(?:^|[^\d])(015|016|023|024|025|038|044|049|051)(?!\d)/)?.[1];
  const i=/中位数|前五例|median/.test(ask)?'median5':raw||(/反转|revers/.test(ask)?'049':active().id);
  const k=/角度|方向|射流角|angle|angular/.test(ask)?'jet_deg':/体积分|积分评分|integrat|volume norm/.test(ask)?'integrated_mm_s':'vertex_mm_s';
  const u=k==='jet_deg'?'°':' mm/s',title=i==='median5'?['前五例逐例配对差值的中位数','Median of paired contrasts over the first five cases']:['几何 '+i+' 的两入口平均','Mean over both inputs for '+i];
  const n=k==='jet_deg'?['射流角','angle']:k==='integrated_mm_s'?['体积分','integrated']:['顶点','vertex'];
  const value=x=>Math.abs(x)<.005?'≈0':(x>0?'+':'')+F(x,2);
  if(/评分方法|怎么(算|计算)|如何(算|计算)|怎么求|有什么区别|how (?:do|is|to)|definition|formula|computed/.test(ask)&&/体积分|vertex|integrat|顶点/.test(ask)){
    const flips=z.score_flips.length;
    return make('顶点评分按体积加权。体积分保留 P2 边中点，用重心坐标矩精确积分离散速度差的平方，再对瘤囊体积与 20 个时相取均方根。36 个几何与参照组合中，'+flips+' 个在切换评分方法时改变优劣顺序。','Vertex scoring uses volume weights. Integration retains the P2 edge values and uses barycentric moments to integrate squared errors, taking RMS over the sac and 20 phases. Switching scoring rules reversed the ranking in '+flips+' of 36 geometry–reference combinations.',['PG41','PG40']);
  }
  if(/场差|解.*(相差|差距|距离)|参照场|reference (distance|fields?)/.test(ask)){
   const dist=z.distances[i][k],pos=x=>x<.005?'<0.005':F(x,2);
   const a=['degree_2','degree_5','duration_P1','duration_P2'].map(x=>pos(dist[x])+u);
   return make(title[0]+'，按'+n[0]+'计算。固定第 2、5 拍时，更换阶次后的参照差依次为 '+a[0]+' 和 '+a[1]+'。固定 P1、P2 时，两个周期的差依次为 '+a[2]+' 和 '+a[3]+'。',title[1]+' ('+n[1]+'). The reference distances across degrees are '+a[0]+' and '+a[1]+' at beats 2 and 5. The distances across beats are '+a[2]+' for P1 and '+a[3]+' for P2.',['PG40','PG41']);
  }
  const pair=z.contrasts[i][k];
  const q=['12','22','15','25'].map(c=>value(pair['delta_'+c])+u);
  return make(title[0]+'，按'+n[0]+'评分。弱形式集成减 Oseen 的误差差值从 P1 到 P2 在第 2 拍为 '+q[0]+' → '+q[1]+'，第 5 拍为 '+q[2]+' → '+q[3]+'。负值有利于集成。该项对照为事后分析。',title[1]+' ('+n[1]+'). Weak ensemble minus Oseen error, P1 → P2, was '+q[0]+' → '+q[1]+' on beat 2 and '+q[2]+' → '+q[3]+' on beat 5. Negative values favour learning. This is a post hoc check.',['PG40','PG41']);
 }
 if(/推理.*(时间|用时|多久)|预测.*(耗时|速度多快|毫秒)|计算耗时|耗时多久|inference (time|latency|speed)|how fast|runtime/.test(ask)){
  const g=d.timing.geometry,n=ask.match(/(?:sub[- ]?|病例\s*)?(015|016|023|024|025|038|044|049|051)\b/i)?.[1]||active().id;
  const v=g[n],ms=v.model[1],t=F(ms,2)+' ms',r=F(v.readout[1],2)+' ms';
  return make(n+' 共 '+v.n+' 个点，三种子、20 时相的模型推理耗时中位数为 '+t+'，积分与评分另需 '+r+'。每例热机后单线程运行 42 次。未计入物理基线预计算、训练或 COMSOL。','For '+n+' ('+v.n+' points), the median model time was '+t+' for three seeds and 20 phases, plus '+r+' for integration and scoring. This covers 42 warm single-thread runs per case, excluding baseline construction, training and COMSOL.',['PG36'])
 }
 if(/更换参照|高阶.*(模型|迁移|反转|检验)|参照.*(排名|反转)|反转.*049|049.*(反转|p2|高阶)|p2.*(049|迁移|转移|transfer|reversal)|reference.*rank|revers.*049|higher.order.*transfer/.test(ask)){
  const n=ask.match(/044|049|024/)?.[0]||'049';
  const stat=(set,k)=>['oseen_none','weak_ensemble_none'].map(q=>F(set[n][q][k],2)).join(' → ');
  const lo=stat(d.transferP1,'sac_rmse_mm_s'),hi=stat(d.transfer,'sac_rmse_mm_s'),a=stat(d.transfer,'jet_error_deg');
  return make(n+' 两入口平均，从 Oseen 基线到物理学习校正，P1 第 2 周期下瘤内速度误差为 '+lo+' mm/s，改用 P2 第 5 周期为 '+hi+' mm/s，后者的角度误差为 '+a+'°。预测保持不变，参照同时改变了阶次和周期。','For '+n+', mean sac RMSE over both inputs from Oseen to the learned weak correction was '+lo+' mm/s on beat 2 P1 and '+hi+' mm/s on beat 5 P2. The P2 angular errors were '+a+'°. Predictions were fixed while reference order and duration changed together.',['PG37'])
 }
 if(/小连通|小区域|第二个区域|切面连通|第二.*分量|secondary component|small component|plane connectivity/.test(ask)){
  return make('体模 F 的 32.1 mm 切面含两个连通区域。小区域占 0.868% 面积，两种入口下的正向通量占比峰值均小于 0.002%。1,851 个共同 MRI 样点全在主区域，所以小区域没有参与主角度评分。','Two components divide the 32.1 mm plane of F. The smaller occupied 0.868% of the area and carried under 0.002% of forward flow under both inputs. All 1,851 common MRI samples lay in the main region. The smaller one did not contribute to the primary angle.',['PG38'])
 }
 if(/流量计|步长.*减半|时间步|时步.*减半|256 步|256 steps|time.step|meter mean|flowmeter/.test(ask)){
  const k=/流量计|meter/.test(ask)?'meter':'halfdt',m=/mesh m\b|网格 ?m|体模 ?m/.test(ask)?'M':'F',label=k==='meter'?['流量计均值','the meter mean']:['每周期 256 步','256 steps per beat'];
  const q=d.stress.find(v=>v.model===m&&v.trial===k),p=d.stress.find(v=>v.model===m&&v.trial==='pair');
  if(!q)return make('当前索引没有匹配的试验组合，请按网格与入口条件核对原始 CSV。','No trial in the current index matches this combination. Check the mesh and inlet conditions in the CSV.',['PG39'])
  const du=F(p.dv,4)+' → '+F(q.dv,4)+' mm/s',da=F(p.da,4)+' → '+F(q.da,4)+'°';
  return make('网格 '+m+' 从主设置改用'+label[0]+'，速度误差差值为 '+du+'，32.1 mm 处角度误差差值为 '+da+'。差值按 MRI 减通用计算，负值有利于 MRI。','On mesh '+m+', moving from the main setting to '+label[1]+' changed the vector contrast '+du+' and angle contrast at 32.1 mm '+da+'. Negative values favour MRI over generic.',['PG39'])
 }
 const code=ask.match(/\bsub[- ]?(0[3-9]|1\d|2[0-3])\b/i)?.[1];
 if(code){
  const r=w.rows.find(v=>v.source==='sub-'+code);
  if(!r)return make('这个编号没有符合本项目的测流输入。请查看实际收录的扫描。','No eligible source acquisition was available for this identifier. Check the scan list.',['PG32'],'image?mri','inlet');
  const key=r.source,fail=r.reason.split(',').filter(Boolean),names={venc:['接近速度编码上限','near VENC'],range:['超出波形范围','outside flow range']};
  return make(key+' 的右侧 M1 平均流量为 '+F(r.mean,3)+' mL/s，原始测量区 '+r.n+' 个像素。'+(r.eligible?(r.review?'纳入比较，对相邻截面或阈值敏感。':'通过原始稳定性检查。'):'未纳入仿真，'+fail.map(k=>names[k][0]).join('、')+'。')+'此人未与血管解剖配对。',
   key+' had mean right M1 flow of '+F(r.mean,3)+' mL/s over '+r.n+' original pixels. '+(r.eligible?(r.review?'Included with a sensitivity flag.':'Passed the original stability checks.'):'Excluded from simulations, '+fail.map(k=>names[k][1]).join(', ')+'.')+' This donor is unpaired with the anatomy.',['PG32','PG31'],'scan__'+key,'inlet')
 }
 if(/时间对齐|提前.{0,7}帧|时间偏移|错位|相位偏移|time offset|registration|phase shift|timing sensitivity|quarter.frame/.test(ask)){
  const q=d.phase.filter(x=>x.mesh==='F'),lo=q.find(x=>x.offset_frames===-.25),base=q.find(x=>x.offset_frames===0);
  return make('体模 F 两组的速度误差差值为 '+F(base.vector_mm_s,3)+' mm/s。共同提前四分之一帧取样后为 +'+F(lo.vector_mm_s,3)+' mm/s。负值有利于 MRI 波形。方向改变表明差异对时间对齐敏感。','In phantom F, the difference in vector error was '+F(base.vector_mm_s,3)+' mm/s. Sampling both predictions a quarter frame earlier gave +'+F(lo.vector_mm_s,3)+' mm/s. Negative values favour MRI. The reversal shows timing sensitivity.',['PG33','PG23'])
 }
 if(/所有志愿者|波形筛查|多少.*波形|几条波形|几份测流|哪些.*排除|19 份|稳定组|波形迁移|逐相缩放|screening.*wave|waveform screen|flow scans|how many.*(donor|waveform)|stable subset|scaling|donor test/.test(ask)){
  let z=w.results[/稳定组|stable subset/.test(ask)?'stable':'all']?.both;
  const scores=z?[z.sac_rmse_mm_s.weak_minus_scaled.mean,z.jet_error_deg.weak_minus_scaled.mean]:null;
  return make('新增的 19 份 MRI 中有 16 份符合范围，4 份通过稳定性检查。sub-10、11、14 因速度编码或输入限制未纳入。'+(z?'在 '+z.sac_rmse_mm_s.weak.n+' 人中，点云物理模型相比逐相缩放，平均误差变化为 '+F(scores[0],3)+' mm/s 和 '+F(scores[1],3)+'°。':'')+'用两例固定几何的同波形仿真作参照。','Of 19 additional MRI scans, 16 met the model limits and 4 passed the stability checks. Sub-10, 11 and 14 failed VENC or range criteria. '+(z?'Over '+z.sac_rmse_mm_s.weak.n+' donors, mean errors changed by '+F(scores[0],3)+' mm/s and '+F(scores[1],3)+'° versus phase-wise scaling. ':'')+'References use matched inflows on two fixed geometries.',['PG32','PG30'])
 }
 if(/八周期|八个周期|第八周期|8个?周期.*稳定|周期稳定|周期收敛|首尾.{0,6}差异|8.beat|eighth beat|eight cycles|beat stability|endpoint drift/.test(ask)){
  const a=d.cycles.filter(r=>r.trace==='general'&&[5,7,8].includes(r.cycle)).map(r=>F(r.endpoint_pct,2)+'%');
  return make('023 例通用波形下，第 5、7、8 周期的首尾差依次为 '+a.join('、')+'。仍超过 1% 的复核阈值，不能由端口平衡推断流场稳定。','For case 023 under generic flow the endpoint discrepancies at beats 5, 7 and 8 were '+a.join(', ')+'. They exceeded the 1% review threshold. Port balance cannot establish periodicity.',['PG34'])
 }
 if(/本机.*求解|本地.*仿真|如何.*comsol|调用.*comsol|网页.*comsol|本机.*comsol|comsol.*(本地|本机)|\.pgjob|\.pgflow|local solve|run comsol/.test(ask))return make('在线版从「全部工具」连接本机，或使用本机版，均可调用已授权的 COMSOL 6.2。沿用病例库网格时，在点云预测页编辑波形、运行预测，再求解，或用 Solve.cmd 交换 .pgjob 和 .pgflow。若改了标签，进入构网与求解，复核新网格后用 Geometry.cmd 处理。','Connect via All tools or launch the local edition to run a licensed copy of COMSOL 6.2. For catalogued meshes edit inflow in Point model, predict, then solve or use Solve.cmd to exchange .pgjob and .pgflow. For edited labels use Mesh and solve, review the new geometry and run Geometry.cmd.',['PG35','PG49','PG50'],'fold');
 if(/论文结论|主要发现|研究结果|研究结论|what did.*find|main findings|study results|does upstream mri|加入上游/.test(ask)){
  const x=d.stress.find(q=>q.trial==='pair'&&q.model==='F');
  if(!clinicalText())return make('单个放大体模中，速度误差变化为 '+F(x.dv,3)+' mm/s，角度误差变化为 +'+F(x.da,3)+'°。在体对照尚未载入，无法从体模推断患者获益。','In the enlarged phantom, vector error changed by '+F(x.dv,3)+' mm/s and angle error by +'+F(x.da,3)+'°. In vivo data are unavailable. A phantom alone cannot establish a benefit for patients.',['PG23']);
  return make('单个放大体模中，MRI 波形相对通用波形的速度误差变化为 '+F(x.dv,3)+' mm/s，角度误差变化为 +'+F(x.da,3)+'°。另两例非大脑中动脉在体比较的矢量误差变化为 '+clinicalText()+'。仍不能认定大脑中动脉患者预测更准确。','In the fine phantom model, replacing generic inflow with MRI changed vector error by '+F(x.dv,3)+' mm/s and angular error by +'+F(x.da,3)+'°. Two non-MCA in vivo comparisons yielded vector error changes of '+clinicalText()+'. Improvement for MCA patients remains unproven.',['PG23','PG42','PG45','PG07'])
 }
}

