import {D,S,F,avg,L} from './core.js';
import {stabilityReply,availableRuns,requestedView,requestedTrial,unsupportedSelection} from './paired_stability.js';
import {label,pairTitle,signed} from './paired_labels.js';

export const humanSources=[
 ['PG64','阶次与周期','Degree and duration','两种速度阶次给出的排序相同吗？','Do the two velocity degrees rank the inputs alike?','固定共同体素、网格和时相，分别比较一次、二次速度的 M−G 及 M−S 矢量误差差值。相邻周期变化是所有评价中心速度差的范数除以末周期速度范数。1% 仅作数值复核提示。','On the same centers, grid and phases, compare M−G and M−S vector errors for linear and quadratic velocity. Beat change is the norm of the difference over all evaluation centers divided by the final-beat norm. The 1% flag is an internal numerical check.','PulseGuard · COMSOL · PURR','./data/paired/numerical.csv','二次速度 阶次 排序 周期差 反转 体素 RMSE 质控 P1 P2 quadratic velocity rank reversal stabilization drift'],
 ['PG65','追加计算','Additional calculation','为什么另做八周期计算？','Why test eight beats separately?','查看四周期误差后，另行记录延长计算的方案。两例都使用相同网格和三种入口，使用原留出 MRI 和同一评分规则。该检查不增加患者数。','The longer runs were specified after the four-beat comparison. They use the same grids, three inflows, withheld MRI values and scoring rule. They add no patients.','PulseGuard · post-outcome check','./data/paired/extended_protocol.txt','八周期 追加 复算 eight beats timing repeat post hoc'],
 ['PG60','参考场敏感性','Reference sensitivity','多大的测量变化能令误差打平？','What change to the reference would tie the errors?','保持求解结果、时相与瘤腔不变，分别求逐点、逐相统一和全程固定的最小参考速度变化。阈值越小，误差排序对该类变化越敏感。方向转角给出下界。未测量扫描噪声或翻转概率。','With solutions, frames and sac fixed, compute the smallest perturbation for a tie using arbitrary, phase-uniform or constant offsets. A smaller value means greater sensitivity. Rotation uses a lower bound. No scanner noise or reversal probability is estimated.','PulseGuard · reference sensitivity','./data/paired/margin_protocol.txt','打平 并列 参考敏感性 排序 误差反转 threshold tie margin MRI perturbation offset'],

 ['PG52','理想分叉求解','Idealized solves','PG-01 如何对照点云预测与仿真？','How do I compare PG-01 predictions with simulations?','在理想分叉页运行预测，调用本机求解或导出 .pgideal 交给 Ideal.cmd，载入 .pgidealflow。选“两组仿真”或“预测对照”。速度误差只计坐标匹配的瘤内顶点，角差使用 800 个颈面点。未进行临床验证。','Run a PG-01 prediction. Use the local solver or export .pgideal to Ideal.cmd, then open .pgidealflow. Choose CFD pair or Network vs CFD. Only matched sac vertices enter velocity errors. Jet angles use 800 neck samples. No clinical validation.','PulseGuard · PG-01 · P2/P1','#predict','理想分叉 波形 本机 预测对照 PG-01 pgidealflow idealized local COMSOL simulation pair'],
 ['PG53','二次速度实例','Quadratic reconstruction','025 重建实例保留了哪些细节？','What does the 025 reconstruction retain?','025 的 16,005 个四面体采用二次速度与一次压力。可查看顶点，也可载入高阶场查看单元内速度。截面和通量保留高阶计算。点击顶点可查 20 相三向速度与压力。两种入口使用同一网格。测流者和几何来源不同。','Case 025 uses 16,005 tetrahedra with quadratic velocity and linear pressure. View vertices or load the quadratic data for in-cell sampling. Section and flux calculations use the higher-order field. Inspect three velocity components and pressure over 20 phases. Inflow and anatomy are unpaired.','PulseGuard · 025 · P2/P1','#mesh?example=025','重建实例 025 节点 P2 压力 VTK quadratic worked case'],
 ['PG55','单元探针','In-cell probe','二次单元内如何插值与导出？','How do I probe and export a quadratic field?','在 025 重建实例中载入高阶场。核对 23,515 个边中点后，按单元、边或 RAS 坐标读取两种入口下的速度与压力。可导出 20 相时序、当前相位十节点 VTK 或原始 edges.npz。网格外不外推。','Open the quadratic field in reconstruction 025. After all 23,515 edge midpoints pass validation, inspect a cell, edge or RAS coordinate for both inflows. Export a 20-phase trace, ten-node VTK for one phase, or edges.npz. There is no extrapolation beyond the mesh.','PulseGuard · finite elements · P2/P1','#mesh?example=025','边中点 高阶场 单元内插值 025 十节点 quadratic interpolation cell edge midpoint edges.npz VTK'],
 ['PG54','结果管理','Result history','如何找回以前的本机求解？','How do I recover a local job?','从同一本机版文件夹启动服务，进入相应的点云、构网或理想分叉页面，打开任务记录。按日期、任务号或摘要筛选，校验通过后载入结果。在线版连接本机时可另行授权读取以往结果，也可以只导入选中的结果文件。','Start the service in the same local folder. Open Job history in the corresponding point, mesh or idealized workspace. Filter by date, job ID or checksum. In the hosted edition, separately authorize older records in the local window or import an individual result.','PulseGuard · Local job history','#mesh','任务记录 历史 重启 文件 history previous job runs'],

 ['PG49','自定义几何','Custom anatomy','编辑 NIfTI 后如何重新仿真？','How do I simulate edited NIfTI labels?','用掩膜标注血管和瘤囊，可另标连通的瘤颈。指定一个入口和两个裁切出口，末切面同时穿过两支时可选三个出口。构网后重算端口面积并检查控制体。求解前重建并比对网格摘要，编辑不会改写研究队列。','Label vessel and sac, optionally with a connected neck band. Set one inlet and two outlet cuts. The last cut can intersect two branches. Verify the resulting areas and control volume. The solver checks the rebuilt mesh digest. Changes leave cohort results intact.','PulseGuard · geometry workflow','#mesh','新病例 自定义 几何 重建 构网 手工 瘤颈 NIfTI custom anatomy mesh remesh planes segmentation'],
 ['PG50','本机求解','Local solver','网页如何调用 COMSOL？','How does the site use COMSOL?','本机版 Preview_CN.cmd 通过回环服务运行构网与 COMSOL 6.2。在线版可在「全部工具」下载工具并运行 Connect_CN.cmd，在本机窗口确认连接。也可以导出 .pgmask 并在本机运行 Geometry.cmd，载入 .pgmesh 复核后再生成 .pgsolve。相同脚本求解并返回 .pgfield，可逐相复核速度、压力和四个截面。','The local Preview_EN.cmd starts a loopback service for meshing and COMSOL 6.2. For the website, download the tools, run Connect_EN.cmd and confirm the link on this computer. Alternatively pass .pgmask to Geometry.cmd locally, review .pgmesh, then pass .pgsolve to the same script. The .pgfield result carries velocity, pressure and four section analyses.','PulseGuard · COMSOL 6.2','#mesh','自定义 计算 求解 本机 COMSOL pgmask pgmesh pgsolve pgfield local import export solver'],
 ['PG51','重建实例','Worked reconstruction','024 重建实例提供哪些输出？','What can I inspect in the 024 reconstruction?','024 例由公开标签重新构网，采用两周期 P1/P1 设置，对比通用入口与另一名受试者的上游测流。可检索节点、保存 VTK、查看四种截面各 20 个相位的积分。这是独立复算的实际结果，研究队列的原始冻结网格保持不变。','Case 024 was remeshed from public labels. A two-cycle P1/P1 solve compares generic flow with a waveform from a different participant. Inspect vertices, save VTK or examine 20 phases for four sections. This separate solve preserves the original frozen cohort mesh for analysis.','PulseGuard · 024 · P1/P1','#mesh?example=024','实例 024 压力 探针 VTK 节点 自定义 vertex pressure VTK example worked case 024'],
 ['PG42','在体 MRI','In vivo MRI','有哪些同一患者数据？','Which studies have matched patient data?','PURR 发布两例在体测量。BT 111 为基底动脉尖，ICA 007 为颈内动脉。两例均使用后续公开的配准版 MRI。原始库用于来源与上游核查，不拼接两版速度。','PURR provides two in vivo series, BT 111 at the basilar tip and ICA 007 in the internal carotid artery. Both use the registered MRI release. The earlier release was checked for provenance and inflow. Velocity fields were never spliced.','Zhang et al. · PURR','https://doi.org/10.4231/FB9P-5991','在体 配对 病人 患者 基底动脉尖 颈内 111 007 clinical patient human paired in vivo MRI BT ICA'],
 ['PG43','空间留出','Spatial holdout','瘤内 MRI 观测与建模是否独立？','How independent is the held-out MRI?','上游与瘤腔的体素编号互不重叠。下游流速在几何、求解与评分方案冻结后才用于评估。两者仍共享一次采集的噪声、分割和配准误差，不能代替独立扫描或同部位 MCA 验证。','Inflow and sac voxel indices are disjoint. Downstream velocities were evaluated after freezing the geometry, simulations and scoring plan. Shared acquisition, segmentation and registration errors remain. This is neither repeat imaging nor matched MCA validation.','PulseGuard · protocol','./data/paired/extension.txt','空间留出 独立 实测 冻结 盲法 预设 同一患者 隔离 leakage independent holdout protocol scan'],
 ['PG44','三种入口','Three inflows','怎么分开波形和平均流量的影响？','How is waveform shape separated from mean flow?','在体实验以通用入口 G 为基准。S 将通用波形缩放到同例实测均值，M 直接使用该例上游测流。三者在入口峰值处对齐。主要比较 M 与 G，M 与 S 补充检验等均值下的差异。','In vivo, G uses generic flow. S rescales G to the measured mean. M uses the upstream flow from that patient. Peaks are aligned at the inlet. M versus G is primary. M versus S isolates a difference at matched mean.','PulseGuard · per-case contrasts','./data/paired/contrasts.csv','三臂 G S M 等均值 峰值 上游 流量分解 patient mean generic scaled measured waveforms'],
 ['PG45','测量与取样','Measurement and sampling','如何比较模拟和瘤腔观测？','How are simulations compared with measured sac flow?','主指标是所有共同体素中心和原生时相的三维速度矢量差的均方根。方向评分只用各工况与实测均有有效流入方向的相位。逐相评分、八点平均、内缩掩膜和移动截面均可复核。','The primary score is the root mean square of 3D vector differences at common native centers over all phases. Direction scores use common phases with a defined inflow direction. Phase scores, eight-point averages, erosion and section shifts can be inspected.','PulseGuard · native MRI','./data/paired/paired_scores.csv','取样 体素 误差 角度 参照 内缩 非零 掩膜 RMSE voxels angle centers alignment sampling native'],
 ['PG46','守恒核查','Conservation checks','入口边缘为什么影响通量？','Why does the inlet rim affect flux?','入口与管壁共用的节点获得均匀入口速度，线性插值会在紧邻入口的壁面上产生流量。全表面积分与只看端口不同。另加入口边缘衰减试验，结果与基准并列。','Shared inlet and wall nodes inherit the inlet velocity. Linear interpolation gives flux on adjoining wall faces. Whole-boundary and port-only integrals differ. A supplemental rim taper tests this sensitivity alongside the original runs.','PulseGuard · P1 audit','./data/paired/rim_protocol.txt','入口边缘 速度阶次 网格 周期 质量不平衡 端口 守恒 CFD audit mass mesh resolution taper rim'],
 ['PG47','测流复核','Inlet metrology','不同采集给出相同的入口流量吗？','Do different acquisitions yield the same inlet flow?','一款颈内动脉实体体模有三次技术采集。九个相邻截面估算入口，对照公开的 4.5 mL/s 设定值。没有同步流量计序列，无法用该比较校准逐相流量。','Three technical acquisitions used one physical ICA phantom design. Nine neighboring planes estimate inflow against the reported 4.5 mL/s setting. No synchronized flowmeter trace is available for phase-wise calibration.','Pravdivtseva et al. · Zenodo','https://doi.org/10.5281/zenodo.17183575','测流 核对 体模 采集 编码 阈值 E1 E2 VENC ultrasonic flow meter nominal phantom metrology'],
 ['PG48','管段复核','Tube selection','为什么修改第二组入口位置？','Why was the second inlet reassigned?','初选的横向管段属于分支。相邻管段的流向与连通关系提示，头脚方向的大管段才是入口。纠正是事后决定，保留初选值，并用四个出口核对符号和平均通量。','The first transverse selection was a branch. Flow signs in neighboring limbs and connectivity implicated the larger foot–head tube as the inlet. This was a post hoc correction. Initial values remain visible and four outlets provide a flux check.','PulseGuard · port audit','./data/metrology/port_audit.csv','事后 误选 管段 支管 出口 测流仪 correction inlet outlet branch audit reassignment'],
];
const answer=(zh,en,refs,jump,type='paired')=>({zh,en,refs,jump,type});
const f=(x,n=2)=>x==null?L('未定义','unavailable'):F(x,n);
const both=(msg,en,refs,id='111')=>answer(msg,en,refs,'paired?case='+id+'&trial=standard');
const ph=v=>v==null?'—':F(v,2)+'°';
const clinCue=/同一(位|名|个)?(患|人|病|受试)|患者(数据|验证|配对|实测|入口|瘤|对照|参照)|配对(验证|病例|病人|在体|测流|数据|观测|人|mri|扫描)|在体(?!模)|临床验证|人体(实测|对照|配对|验证)|空间留出|瘤(内|腔).{0,5}(mri|实测|测量|留出|观测)|独立.{0,4}(瘤|参照|扫描|验证)|基底动脉|(?:颈内动脉|\bica\b|\bbt\b).{0,30}(?:在体|配对|瘤腔|单元|拍|帧|相位|frame|phase|cycle|阶次|二次|周期|实测|角度|误差|矢量|流入|rmse|error|angle|waveform|paired|beat|velocity|quadratic)|入口(边缘|衰减)|\bin[\s-]*vivo\b|\b(?:paired|matched|same|registered)[\s-]*(?:patient|subject|human|mri|participant)|patient[\s-]*(?:data|validation|scan|pair|specific (?:validation|reference))|human (?:validation|reference|data|measurements)|clinical (?:data|evidence|validation)|independent (?:validation|scan|mri|sac)|sac (?:mri|observations|measurements)|spatial hold[\s-]?out|basilar|internal carotid|inlet rim|purr|(?:^|[^\d])(007|111)(?!\d)/;
const meterCue=/测流(核对|复核|实验|质控|对照)|管段|误选|纠正入口|凝胶|第二(组|套)(采集|装置|入口)|技术采集|设定值|超声流量计|(?:体模|体外).*(阈值|venc|背景|支管|4[.]5|支路|初选)|\be[12]\b|metrology|nominal (?:inflow|input|flow)|inlet reassign|tube selection|wrong tube|gel background|first (?:selection|tube)|ultrasonic|(?:phantom|tube).*(?:threshold|venc|background|balance|4[.]5|inlet estimate)|pravdivtseva/;
export function clinicalText(){
 const z=D.paired;
 if(!z||z.quality_control_only)return '';
 return ['111','007'].map(id=>{
   const e=z.cases[id].experiments.standard.scores.center.models;
   return (id==='111'?'BT 111':'ICA 007')+' '+signed(e.measured.rmse_mm_s-e.generic.rmse_mm_s)+' mm/s'
 }).join(L('，',', '))
}


function metrology(ask) {
 const d=D.meter,all=d.acquisitions;
 const mask=/\b40\s*%|阈值\s*40|threshold\s*40/.test(ask)?'40':/\b60\s*%|阈值\s*60|threshold\s*60/.test(ask)?'60':'50';
 const bg=/未(做)?校正|不(做)?校正|关闭背景|保留(背景|凝胶)|未扣除|无背景校正|raw|uncorrected|without (?:the )?(?:background|gel)|no (?:background|subtraction)/.test(ask)?'no':'yes';
 const choice=/\be1\b|第一组|首次采集|scan\s*17/.test(ask)?'17':/120|(?:序列|scan)\s*63/.test(ask)?'120':'80';
 const item=all[choice],key=bg==='yes'?mask:mask==='50'?'raw':'raw'+mask;
 const position=/初选|误选|改(正|动)|错(误|选)|纠正|管段|分支|出口|支管|first (?:tube|selection)|wrong|outlet|branch|reassign/.test(ask);
 const url='bench?meter&scan='+choice+'&mask='+mask+'&bg='+bg+'&pos='+(position?'initial':'corrected');
 const say=(zh,en)=>answer(zh,en,['PG47','PG48'],url,'metrology');
 const tag=k=>k==='17'?'E1 · 80':'E2 · '+k;
 const trace=k=>all[k].series[key];
 const text=['17','80','120'].map(k=>F(avg(trace(k)),3)).join(L('、',', '));
 if(position&&choice!=='17'){
  const v=F(avg(item.series.first_plane),3),c=F(item.means['50'],3),b=F(item.balance,3),t=tag(choice);
  return say(t+' cm/s 的初选横管属于分支，流量 '+v+' mL/s。根据连通性和流向改用头脚向入口，50% 阈值与背景校正下为 '+c+' mL/s，四出口平均通量失衡 '+b+'%。这项修改是事后决定。',
   t+' cm/s. The original transverse branch gave '+v+' mL/s. Geometry and flow signs led to a post hoc switch to the foot–head inlet. With a 50% mask and gel correction it gave '+c+' mL/s. Mean imbalance across the inlet and four outlets was '+b+'%.')
 }
 const a=avg(trace(choice)),offset=100*(a/d.nominal-1),time=trace(choice).indexOf(Math.max(...trace(choice)))*d.dt_ms;
 const cn=mask+'% 阈值，'+(bg==='yes'?'扣除':'保留')+'凝胶背景',en=mask+'% mask, gel background '+(bg==='yes'?'subtracted':'kept');
 if(/峰值|延迟|校正|阈值|时移|对齐|(?:e[12]|venc|120|背景|peak|threshold|shift|align|background|raw)/.test(ask)){
  const u=tag(choice)+' cm/s';
  return say(u+'，'+cn+'，均值 '+F(a,3)+' mL/s，比公开设定值 '+signed(offset,2)+'%，触发后 '+time+' ms 达峰。没有同步的超声流量计序列。',
    u+', '+en+'. Mean '+F(a,3)+' mL/s, '+signed(offset,2)+'% relative to the nominal setting. Recorded peak '+time+' ms after the trigger. No synchronous ultrasonic trace is available.')
 }
 return say('同一体模三次采集按 E1 80、E2 80 和 E2 120 cm/s 排列，'+cn+'，入口均值依次为 '+text+' mL/s。4.5 mL/s 是设定值。三次采集不能按三个独立样本计。',
  'For E1 80, E2 80 and E2 120 cm/s, mean inflows were '+text+' mL/s ('+en+'). The setting was 4.5 mL/s. All three acquisitions used one phantom design.')
}
const chooseArm=(ask,arms)=>arms.length===2?/近端|proxim/.test(ask)?'proximal':'distal':/等均|同均|均值匹配|scaled|mean[\s-]*match|matched mean|\bs\b/.test(ask)?'scaled':/通用|generic|\bg\b/.test(ask)?'generic':'measured';
function parsePhase(ask,q){
 const requests=[...ask.matchAll(/(?:第\s*(-?\d+(?:[.]\d+)?)\s*(?:个)?(?:时相|相位|帧)|\b(?:phase|frame)\s*[#=:]?\s*(-?\d+(?:[.]\d+)?))(?![\d%])/g)];
 if(requests.length>1||requests.some(m=>!Number.isInteger(Number(m[1]??m[2]))||Number(m[1]??m[2])<1))return -1;

 const percent=ask.match(/(-?\d+(?:\.\d+)?)\s*%/);
 if(percent){
  const p=Number(percent[1]);
  if(!(p>=0&&p<100))return -1;
  return Math.min(q.n_frames-1,Math.round(p*q.n_frames/100))
 }
 if(requests.length)return Number(requests[0][1]??requests[0][2])-1;
 if(/入口峰|上游峰|inlet peak|peak (?:inflow|inlet)/.test(ask))return q.inlet_peak;
 if(/颈(部|面)?峰|截面峰|射流峰|瘤(腔|内)峰|neck peak|peak (?:neck|jet|section)/.test(ask))return q.neck_peak;
 return null
}
export function pairedReading(ask,ctx){
 if(!ctx||!D.paired?.cases||/文献追踪|zhong|42747484|23\s*(?:例|人|名|patients|participants)|公开.{0,10}(?:配对|数据|流速|测流)|public data|open data|体模|台架|模体|phantom|aneug|cmha|synth|合成|stable[_ -]?|(?:^|[^\d])0(?:15|16|23|24|25|38|44|49|51)(?!\d)|\bpg[- ]?\d|来源|论文|数据授权|source|reference field data|[Mm]esh independence|health|临床|clinical/.test(ask))return;
 if(!/配对|在体|实测|通用|等均|误差|周期|相位|质控|帧|时相|瘤腔|二次|入口流量|角度|通量|端口|参考场|敏感性|后验|追加|八拍|\d\s*拍|rmse|measurement error|relative error|mean angle|angle error|quadratic|[48]\s*[ -]?(?:beats?|cycles?)\b|\b(?:seven|eight|four) (?:beats?|cycles?)\b|post.hoc|mass balance|inward flux|reference sensitivity|margin|\bp[12]\b/.test(ask)&&!requestedTrial(ask))return;
 const hasID=/007|111|颈内动脉|基底动脉|\b(?:ica|bt)\b|basilar|internal carotid/.test(ask);
 if(/大脑中动脉|middle cerebral|\bmca\b/.test(ask)&&!hasID)return answer('当前在体对照只有基底动脉尖和颈内动脉两例。大脑中动脉的数值试验和血管表面研究没有独立的同人瘤腔速度参照。','Only the basilar tip and internal carotid cases have in vivo comparisons. The MCA numerical and surface studies have no independent same-patient sac velocity reference.',['PG42','PG43','PG62'],'paired');
 if(!hasID&&ctx.id==='LOCAL')return;
 if(!hasID&&/两例|两名|同一|同次|重叠|来源|空间留出|配准|两人|泄漏|both cases|both patients|two cases|two patients|same scan|registered|independent|overlap|holdout|leakage/.test(ask))return;
 const q=hasID?ask:'case '+ctx.id+' '+ask;
 if(unsupportedSelection(q))return answer('没有这组病例与周期数的在体结果，当前屏幕上的读数不能替代。','That case or beat count has no in vivo result. The visible values cannot be substituted.',['PG42','PG64'],'paired');
 return humanReply(q,ctx)
}
export function humanReply(ask,ctx=null){
 if(unsupportedSelection(ask)&&clinCue.test(ask))return answer('指定的病例或周期数未纳入这组在体计算。请核对编号和已完成的求解。','The requested case or duration is outside this in vivo comparison. Check the case identifier and available runs.',['PG42','PG64'],'paired');
 const orderCheck=stabilityReply(ask,ctx);
 if(orderCheck)return orderCheck;
 if(!/^(?:pg|文献\s*pg|source\s*pg)\d+/i.test(ask)&&meterCue.test(ask)&&!clinCue.test(ask))return D.meter?metrology(ask):answer('测流复核数据尚未载入，请重新加载。','Flow measurements are unavailable. Retry loading the data.',[],'bench','metrology');
 const wantMargin=/参考(值|场|测量)?敏感性|变化.{0,14}打平|误差.{0,7}(打平|并列)|打平.{0,8}(阈值|误差)|reference (?:sensitivity|perturbation)|(?:tie|ranking|reversal) (?:margin|threshold)|tie (?:the )?errors/.test(ask);
 const p=D.paired;if(!clinCue.test(ask)&&!wantMargin)return;
 if(!p)return both('在体对照数据尚未载入。请重新加载，不可用其他受试者或体模结果替代。','In vivo comparisons are unavailable. Please reload. Other participants or phantom scans cannot substitute for the paired measurements.',[]);
 if(p.quality_control_only)return both('当前仅加载数学验算输入，不提供患者结论。','Only mathematical test input is loaded. Patient results are unavailable.',['PG42']);
 const i=/007|颈内动脉|internal carotid|\bica\b/.test(ask)?'007':'111';
 const focus=ctx?.id===i?ctx:null;
 const patient=p.cases[i],job=requestedTrial(ask)||focus?.job||'standard',run=availableRuns(p,i)[job],view=requestedView(ask)||focus?.view||'center';
 const id=pairTitle(i),same=ask.match(/007|111|基底|颈内|basilar|carotid|\b(?:ica|bt)\b/);
 const genericLink='paired?case='+i+'&trial='+job;
 if(!same&&!wantMargin&&/空间|泄漏|配准|独立|同一次|同一扫描|来源|公开数据|重叠|independen|overlap|disjoint|leakage|same scan|registration|cohort|source|provenance|spatial/.test(ask)){
  const dist=['111','007'].map(s=>F(p.cases[s].spatial_gap,2)).join(L('、',', '));
  return both('两例 PURR 在体数据均在同一次扫描内留出瘤腔。入口与评价区体素不重叠，最短距离（BT 111、ICA 007）依次为 '+dist+' mm。预测先冻结，随后才读取留出的速度。两例共享各自的采集误差，不能替代独立扫描或大脑中动脉验证。',
  'PURR supplied two within-scan spatial holdouts. Minimum separations between disjoint input and scoring voxels were '+dist+' mm (BT 111, ICA 007). Predictions were locked before evaluating held-out velocities. Shared acquisition error remains. Independent imaging and MCA validation are still needed.',['PG43','PG42'])
 }
 if(!same&&!wantMargin&&job==='standard'&&view==='center'&&!/角度|方向|angle|direction|相位|时相|第\s*\d+|phase|frame|%|流量|流速|测流|inflow/.test(ask)){
  const x=clinicalText();
  return both('在两例同人空间留出实验中，实测入口减通用入口的瘤腔矢量均方根误差依次为 '+x+'。负值表示误差减小。两例分别为基底动脉尖和颈内动脉，无法据此判定大脑中动脉患者是否获益。',
    'Sac vector RMSE with measured minus generic inflow in two within-scan holdouts was '+x+'. Negative favors measured flow. These basilar tip and internal carotid cases do not establish a benefit for MCA aneurysms.',['PG42','PG43','PG45'])
 }
 if(!run&&job==='extended')return answer(id+' 的八周期追加结果尚未完成核验。请先查看四周期二次速度计算。',id+' has no verified eight-beat result yet. The four-beat quadratic solution is available.',['PG65','PG64'],'paired?case='+i+'&trial=quadratic&panel=diagnostic');
  if(!run||!Object.hasOwn(run.scores,view)){
  return answer(id+' 无此项组合，请查看已完成的求解与取样范围。',id+' has no result for that combination. Inspect available solves and sampling masks.',['PG45','PG46'],genericLink)
 }
 const q=run.scores[view],arms=run.arms,a=focus&&arms.includes(focus.arm)&&!/(?:实测|通用|等均|近端|远端|同均|测量波形|均值匹配|generic|measured|matched|scaled|proximal|distal|\b[sgm]\b)/.test(ask)?focus.arm:chooseArm(ask,arms),m=q.models[a],idx=parsePhase(ask,q),angle=/角|方向|angle|direction/.test(ask),flux=/流入量|通量|inward|flux/.test(ask);
 const key=angle?'angle':flux?'flux':'velocity',base=id+' · '+label(job)+' · '+label(view);
 const ref=arms.length===2?['PG42','PG45']:['PG44','PG45'];
 const to=genericLink+'&mode='+view+'&arm='+a+'&metric='+key;
 const tell=(zh,en,refs=ref,next=to)=>job==='extended'?
  answer(base+'。'+zh+' 这是在看到四周期结果后追加的计算，沿用同一套 MRI。',base+'. '+en+' The eight-beat run followed review of the four-beat results and reused the same MRI.',[...new Set(['PG65',...refs])],next):answer(base+'。'+zh,base+'. '+en,refs,next);
 if(wantMargin){
  const scaled=/等均值|均值匹配|同均|matched|scaled|mean[\s-]*match|\bs\b/.test(ask);
  const generic=/通用|generic|\bg\b/.test(ask),measured=/实测|测量波形|measured|\bm\b/.test(ask);
  const contrast=arms.length===2?'distal_minus_proximal':scaled&&generic&&!measured?'scaled_minus_generic':scaled?'measured_minus_scaled':'measured_minus_generic';
  const r=run.margins?.[view]?.[contrast],pair=contrast.split('_minus_').map(label).join(' − ');
  const mode=/全程|恒定|固定偏移|constant|fixed offset/.test(ask)?'constant':/每相|逐相|per phase|per frame|phase.uniform/.test(ask)?'phase_uniform':'unrestricted';
  const kind=mode==='constant'?L('全程固定偏移','one fixed offset'):mode==='phase_uniform'?L('每相统一偏移','one offset per phase'):L('逐点变化','unrestricted changes');
  const ids=['PG60','PG45'],jump=to+'&panel=margin&contrast='+contrast+'&offset='+mode;
  if(!r)return tell('未载入本项敏感性数据。','This sensitivity result is unavailable.',ids,jump);
  const n=r[mode+'_tie_mm_s'],ang=r.mean_axis_rotation_lower_deg;
  const az=ang==null?'没有可用的共同角度。':'方向平均转角下界为 '+f(ang,3)+'°。',ae=ang==null?'No common directions are available.':'The lower bound on mean axis rotation is '+f(ang,3)+'°.';
  return tell(pair+'。'+kind+'下，'+(n==null?'没有能令误差打平的有限变化。':'矢量误差打平所需的最小均方根变化为 '+f(n,3)+' mm/s。')+az+'该计算不能估计扫描误差。',pair+'. For '+kind+', '+(n==null?'no finite offset can tie the errors.':'the minimum RMS change for a tie is '+f(n,3)+' mm/s.')+' '+ae+' This does not estimate scanner error.',ids,jump)
 }
 if(idx!=null){
  if(!Number.isInteger(idx)||idx<0||idx>=patient.t)return tell('本次测量只有 '+patient.t+' 帧。帧编号从 1 开始，周期百分比须小于 100%。','This acquisition has '+patient.t+' frames. Use one-based frame numbers or a percentage below 100%.',['PG45']);
  const vals=q.timeline[a][idx],time=F(100*idx/patient.t,1)+'%',who=label(a),dur=(idx+1)+'/'+patient.t+' ('+time+')';
  return tell('第 '+dur+' 帧，'+who+'。矢量误差 '+f(vals[0])+' mm/s，方向夹角 '+ph(vals[1])+'，截面向内流量 '+f(vals[2],3)+' mL/s，MRI 为 '+f(q.timeline.reference[idx],3)+' mL/s。'+(vals[1]==null?'该帧缺少各工况共同有效的方向。':''),
   'Frame '+dur+', '+who+'. Vector error '+f(vals[0])+' mm/s, angle '+ph(vals[1])+', inward flux '+f(vals[2],3)+' mL/s vs MRI '+f(q.timeline.reference[idx],3)+' mL/s.'+(vals[1]==null?' At least one arm or MRI has no valid direction.':''),ref,to+'&frame='+(idx+1))
 }
 if(/守恒|失衡|不平衡|数值质控|端口|质量误差|收敛|周期差|周期性|balance|conserv|mass|numerical qc|periodicity|converg/.test(ask)){
  const b=run.audit[a],c=F(b.max_mass_pct,4),r=F(b.cycle_difference_pct,4);
  return tell(label(a)+' 的最大端口流量失衡为 '+c+'%，相邻周期速度差为 '+r+'%。这两项分别检查端口与周期重复性。入口边缘另做衰减检验。',label(a)+'. Maximum port imbalance '+c+'%, consecutive-cycle velocity difference '+r+'%. Port balance and repeatability are distinct. A rim taper was tested separately.',['PG46','PG43'],to+'&panel=diagnostic')
 }
 if(/入口(流量|峰值|波形|测流)|上游(血流|流量|测流|波形)|mean (?:flow|inflow)|inlet (?:flow|waveform)|upstream (?:flow|waveform)/.test(ask)){
  const mean=F(patient.mean_q,3),computed=F(run.audit[a].mean_inlet_ml_s,3);
  return tell('上游实测平均 '+mean+' mL/s，峰值在第 '+(patient.peak+1)+'/'+patient.t+' 帧。'+label(a)+'的求解入口均值为 '+computed+' mL/s。','Upstream MRI mean '+mean+' mL/s, peak at frame '+(patient.peak+1)+'/'+patient.t+'. '+label(a)+' solver inlet mean '+computed+' mL/s.',['PG44','PG42'],to+'&frame='+(patient.peak+1))
 }
 const letter={measured:'M',generic:'G',scaled:'S',proximal:'P',distal:'D'};
 const k=angle?'mean_angle_deg':flux?'inward_flux_rmse_ml_s':/归一化|relative|normaliz|nrmse/.test(ask)?'nrmse_pct':'rmse_mm_s';
 const digits=flux?3:2;
 const unit=angle?'°':flux?' mL/s':k==='nrmse_pct'?'%':' mm/s';
 const legend=arms.map(g=>letter[g]+' '+f(q.models[g][k],digits)+(q.models[g][k]==null?'':unit)).join(' · ');
 const rr=(x,y)=>q.models[x][k]==null||q.models[y][k]==null?'—':signed(q.models[x][k]-q.models[y][k],digits)+unit;
 const contrast=arms.length===3?'M−G '+rr('measured','generic')+' · M−S '+rr('measured','scaled'):'D−P '+rr('distal','proximal');
 const metric=angle?L('方向误差均值','Mean angle'):flux?L('向内通量均方根误差','Inward flux RMSE'):k==='nrmse_pct'?L('归一化矢量误差','Normalized vector error'):L('瘤腔矢量均方根误差','Sac vector RMSE');
 const line=metric+'　'+legend+'。'+contrast;
 const n=angle?q.common_angles+'/'+q.n_frames:q.n_sac+' × '+q.n_frames;
 const scope=angle?L(' 个共同有效时相。',' common phases.') : L(' 个体素与时相组合。',' voxel–phase pairs.');
 const names=arms.length===3?L('G 通用、S 等均值、M 实测。','G generic, S matched mean, M measured.'):L('P 近端、D 远端。','P proximal, D distal.');
 return tell(line+'。'+names+'共 '+n+scope,line.replace('。','. ')+'. '+names+' '+n+scope)
}
