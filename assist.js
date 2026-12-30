import {humanSources} from './human_qa.js';
import {researchReply} from './research_qa.js';
import {asksOperator,modelQuestion,isPeriod} from './query.js';
import {caseName,note as studyNote,cohortRuns} from './study.js';
import {$,$$,D,S,L,I,avg,F,ea,cases,data,rec,maxi,btn,icons,segTitle,inletTitle,flag,stat,checkRow,link,modal} from './core.js';
import {features,runs} from './release.js';
import {active} from './core.js';
import {part,phases,dataset} from './flow.js';
import {buildIndex,rank,corpus} from './catalog.js';
const extra=[...humanSources,
 ['PG68','粒子测速','Particle tracking','在体与实体模型的测速是否可互换？','Can model and in vivo measurements be interchanged?','PTV 在同一几何的实体模型中测量。将时间平均速度场与同组固定预测比较，基底动脉尖 M 对 S 的 RMSE 差值在 MRI 为 −1.332 mm/s，在 PTV 为 +0.968 mm/s。均取八个顶点均在掩膜内的基准解。','The physical models retain the paired anatomy. For the standard basilar-tip solve on strict support, the mean-field M minus S error was −1.332 mm/s with MRI and +0.968 mm/s with PTV.','Brindise et al. · PURR 3872 · CC0','https://doi.org/10.4231/FB9P-5991','PTV particle tracking 速度 粒子测速 实体模型 anatomy'],
 ['PG69','对齐敏感性','Timing sensitivity','时间平移会改变结论吗？','Can a timing shift change the result?','算例中 304 帧和 357 帧的实体模型 PTV 记录窗短于相应 MRI。对初始四周期基准解归一时间并平移参照，八组均方误差差值都跨过零。没有拟合时差。','The 304- and 357-frame PTV windows are shorter than the corresponding MRI windows. With normalized, periodic shifts, all eight strict standard-solve MSE contrasts span zero. No lag was fitted.','PulseGuard · PTV · 144 contrasts','./data/ptv/contrasts.csv','lag PTV shift 时窗 对齐 sensitivity 粒子测速'],

 ['PG66','MCA 测流','MCA imaging','23 例分叉瘤有开放速度场吗？','Are the 23 MCA flow fields openly available?','这项研究使用 4D Flow 和高分辨率 MRI。文献记录不能确认合格的公开独立复测。未将文中 23 人加入计算。','The paper describes 4D flow and high-resolution MRI. Its record cannot confirm eligible open repeat scans. None of its 23 participants were added to the calculations.','Zhong et al. · Neuroradiology · 2026','https://doi.org/10.1007/s00234-026-04163-w','MCA imaging data 42747484 23例 独立复测 数据开放'],
 ['PG67','文献追踪','Paper follow-up','哪些文献有公开的复测原始资料？','Which papers provide raw repeat measurements?','Europe PMC 合并后 229 条，检索 50 份开放全文。另有 29 条新增数据 DOI，未确认独立配对。','We screened 229 Europe PMC records with text searches in 50 open articles. The 29 additional data DOIs provided no confirmed independent pair.','PulseGuard · Europe PMC · 2026-12-29','./data/source_access.json','公开数据 文献检索 检索式 europe pmc datacite follow-up velocity files'],
 ['PG58','数据筛选','Data eligibility','怎样查找配对的公开病例？','How were public cases screened?','DataCite 的 11 组查询命中 203 次，共 68 个不同 DOI。保留同一项目的分册和版本。两个可用的在体发布对应同两名受试者，不能由 DOI 数推算样本量。','Eleven DataCite searches yielded 203 hits and 68 distinct DOIs. Versions and related deposits are retained. Both in vivo releases used here cover the same two people. DOI counts do not give sample sizes.','PulseGuard · DataCite · 2026-12-28','./data/source_access.json','datacite 数据库 检索式 公开数据 公开数据库 可用性 配对 DOI records screening eligibility sources cohorts'],
 ['PG59','目录核验','Catalogue audit','NKI 有可以用的 4D Flow 吗？','Does NKI provide the required flow sequence?','在 NKI-Rockland 公开 S3 的 112,718 个对象中复查 24,756 条 NIfTI 路径。文件名未检出明确的测流标记。只核查路径，不能排除未标注序列。','We screened 24,756 NIfTI paths among 112,718 objects in the public NKI-Rockland S3 catalogue. The name screen found no explicit target-flow marker and can miss unlabelled sequences.','PulseGuard · NKI-Rockland · 2026-12-28','./data/NKI_catalogue.json','nki rockland vascular flow 目录 路径 24756 动脉瘤'],
 ['PG62','外部几何','External geometry','怎样复核外部瘤颈边界？','How was the external neck geometry checked?','用 CMHA 的成对瘤囊与动脉表面生成体素。开发 3 人后留下 96 人的 102 处病变。预先锁定算法与规则，在打开人工周长前锁定全部几何结果。','We rasterized paired CMHA sac and artery surfaces. Three participants were used for development. The remaining 102 lesions in 96 people were attempted after a local protocol lock. Geometry was frozen before manual measurements were opened.','Song et al. · Scientific Data 2024 · CMHA v1','https://doi.org/10.1038/s41597-024-04056-8','cmha 外部 几何 周长 CTA 表面 manual circumference geometry cohort surface aneurysm'],
 ['PG63','分辨率','Grid resolution','网格间距会影响瘤颈边缘吗？','Does grid spacing affect the edge?','79 人 84 处病变中，离壁超过半像素的边缘比例，体素接触带比表面边界的配对中位数高 24.27 个百分点。保持物理距离阈值不变并将网格间距减半，中位差为 0。','In 84 lesions from 79 people the paired median difference in perimeter more than half a pixel inside the artery was 24.27 pp for contacts minus surface rim. At half spacing and the same physical clearance the median was zero.','Song et al. · CMHA v1 · CC BY 4.0 · PulseGuard analysis','https://doi.org/10.6084/m9.figshare.26965450.v1','CMHA 分辨率 表面 接触 半像素 网格 MCA spacing clearance resolution external CTA'],
 ['PG61','速率与方向','Speed and direction','速率更准，方向也一定更准吗？','Does a better speed estimate imply better direction?','对每一对预测和参照向量，将平方误差分为速率差的平方和按速率加权的方向项。按所有点和时相取均方根。三个合成几何的向量平均都降低了总误差，其中两个的方向项增加。','Squared vector error separates into squared speed difference and a speed-weighted direction term. Root mean squares use all points and phases. On three synthetic shapes, the vector ensemble reduced total error in all three and increased the direction term in two, relative to nearest points.','Ding et al. · AneuG-Flow · PulseGuard · CC BY-SA 4.0','./data/aneug_components.json','方向项 方向分量 误差分解 速率项 方向占比 点云 decomposition direction term speed share RMSE nearest baseline AneuG'],
 ['PG56','跨几何泛化','Generalization across geometries','点云模型换一个几何还能用吗？','How does the point model transfer to another shape?','轮流留出一个合成几何训练和复算。每例 32,768 点、80 相，三种子与向量平均分别评分。最近点对照使用对齐后的两例训练几何。原始单次试验的测试相对误差为 84.4%。三例均无配对患者 MRI。','One synthetic shape is held out per split. All 32,768 points over 80 phases enter the score for each seed and the field average. The nearest-point control uses both aligned training shapes. The original test error was 84.4% relative L₂. No patient MRI is paired with these cases.','AneuG-Flow · Ding et al. · CC BY-SA 4.0','./data/aneug/study.json','泛化 三种子 跨几何 合成点云 外推 AneuG-Flow synthetic cross geometry nearest point stable_11'],
 ['PG57','公开数值数据','Public numerical data','合成速度字段怎么核对？','How can the synthetic velocity fields be checked?','按固定发布版本核对张量成员名和原始循环冗余校验码。三例合计 23,592,960 个分量与提取值逐项一致。点云输入只含几何与入口条件，参考速度用于测试评分。','Tensor names and CRCs were verified against the pinned release. All 23,592,960 sampled components agreed. Prediction uses geometry and inflow. The test CFD serves only for scoring.','Ding et al. · AneuG-Flow, NeurIPS 2025','https://huggingface.co/datasets/whding123/AneuG-Flow/tree/2253227047eab52ae5aba79b6b68cad71f368462','字段 速度 张量 校验 AneuG tensors integrity'],
 
 ['PG36','计算耗时','Computation time','单次预测耗时多久？','How fast is inference?','每个几何 42 次热机测试。记录三种子、20 时相的 CPU 预测，积分与评分单独计时。计时不含几何处理、预计算、训练和 COMSOL。','We timed 42 warm CPU calls per geometry for three seeds and all 20 phases. Integration and scoring were separate. The measurements exclude geometry work, precomputation, training and COMSOL.','PulseGuard · Node.js 24.14.1','./data/tests/runtime.csv','耗时 速度 毫秒 推理 用时 latency timing inference runtime'],
 ['PG37','高阶迁移检验','Transfer to the P2 reference','更换参照会改变模型排名吗？','Does changing reference affect the ranking?','保持预测、两条波形和网格不变，使用第五周期速度二阶解评分。044、049 和 024 的学习校正均增大了瘤内速度误差，049 相对第二周期 P1 发生反转。','We kept predictions, inflows and meshes fixed and scored against P2 on beat five. Learning increased sac error for 044, 049 and 024. The result for 049 reversed relative to P1 on beat two.','PulseGuard · frozen predictions','./data/tests/high.csv','高阶 迁移 反转 参照 049 p2 reversal reference higher degree'],
 ['PG38','切面连通性','Plane connectivity','角度会不会受第二个小区域影响？','Does the small component affect the angle?','体模 F 的 32.1 mm 切面另有占面积 0.868% 的小连通域。全部 1,851 个共同评价点均在主区域。第二个区域的正向数值通量份额始终低于 0.002%。','A second component covered 0.868% of the F section at 32.1 mm. All 1,851 common samples lay in the main component. The secondary share of forward numerical flux stayed below 0.002%.','PulseGuard · plane support','./data/tests/components.csv','连通 第二个 小块 切面 分量 components secondary plane section'],
 ['PG40','参照设置','Reference settings','阶次和周期分别影响什么？','How do degree and duration affect ranking?','在九个几何中固定预测与两个入口，交叉改变 P1、P2 速度阶次与第 2、5 拍。差值为弱形式集成误差减去 Oseen 基线误差。此项检验在 049 反转后追加。','Crossing degree (P1 or P2) and beat (2 or 5) holds both inputs and all predictions fixed for nine geometries. The difference is weak-ensemble error minus Oseen error. This analysis followed the initial reversal in 049.','PulseGuard · paired re-scoring','./data/tests/cross_contrasts.csv','交叉试验 阶次 周期 单元 排名 参照 场差 degree beat duration ranking order'],
 ['PG41','体积分误差','Integrated error','体积分和顶点评分有什么区别？','How is the integrated score calculated?','顶点评分按体积加权。体积分保留二次场的边中点速度，按重心坐标积分速度差的平方，再在整个瘤囊和 20 个时相上取均方根。角度继续用原有曲面积分。','Vertex scores use volume weights. The integral includes P2 edge values. It integrates the squared velocity difference using barycentric moments before taking RMS across sac volume and 20 phases. Angle uses the same surface integral.','PulseGuard · scores by inflow','./data/tests/cross_scores.csv','积分 体积 顶点 权重 重心 单元 取样 exact integrated vertex scoring'],
 ['PG39','数值扰动','Numerical perturbations','改变流量或时间步会怎样？','What changes with flow rate or time step?','原体模按入口 MRI 均值、每周期 128 步求解。附加检验分别更换均值或将步长减半。表中 Δ 为实测波形误差减通用波形误差，角度取 32.1 mm 截面。','The main phantom test uses the MRI mean and 128 steps per beat. Separate checks change the mean or halve the step. Δ is the MRI minus generic error at each setting. The angle is evaluated at 32.1 mm.','PulseGuard · inlet tests','./data/tests/bench_summary.csv','流量计 减半 时间步 时步 meter half time step 256'],
 ['PG32','测流筛查','Inflow screening','哪些波形可以用？','Which waveforms can be used?','额外 19 份独立扫描中，16 份符合预设范围，4 份在更换相邻截面与阈值后仍较稳定。sub-10、11、14 触及编码上限或超出模型范围。','Of the 19 additional scans, 16 met the input criteria. Four remained stable across neighbouring planes and thresholds. Sub-10, 11 and 14 were excluded for VENC or range.','PulseGuard · ds006212','./data/wave/measurements.csv','筛查 波形 受试者 纳入 复核 稳定 排除 donor screening stability waveform volunteer'],
 ['PG33','时间对齐','Temporal registration','时间偏移会改变判断吗？','Does temporal registration matter?','固定同一个测量参照，对两组预测同时施加相同偏移。F 网格的速度误差差值在提前四分之一帧时反向。这是事后敏感性检查。','Both predictions are sampled at a common offset against fixed MRI. The vector error difference reversed on mesh F at a quarter frame early. This check is post hoc.','PulseGuard · DRUM','./data/tests/phase_differences.csv','时间 对齐 偏移 错位 误差 phase timing shift'],
 ['PG34','时间离散','Time discretization','八周期稳定吗？','Was the eighth beat stable?','023 例保留两组入口的完整八周期轨迹。1% 触发复核。通用入口的首尾差在多个周期反复上升和下降。','The full eight-beat trajectory for 023 retains both inlets. We flagged differences over 1%. The generic endpoint mismatch fluctuated across beats.','COMSOL · SUB-023','./data/tests/periods.csv','八周期 稳定 首尾 速度 复核 eight beats cycle endpoints stability'],
 ['PG35','本机计算','Local simulation','如何复算新波形？','How do I simulate a new trace?','点云预测页只接受目录内血管的数值波形。导出 .pgjob，使用本地版和已授权的 COMSOL 6.2 求解后，载入 .pgflow。核对 20 相的流量、射流、网格哈希和字段校验值。','The Point model accepts numerical samples on catalogued meshes. Export .pgjob, run with the local kit and licensed COMSOL 6.2, then load .pgflow. The app checks 20 phases of flux and jets, mesh identity and field hashes.','PulseGuard · COMSOL 6.2','./data/donors.json','本地 本机 求解 comsol pgjob pgflow solver compute'],

 ['PG29','对流基线','Advective baseline','Oseen 改进如何验证？','How is the Oseen revision tested?','在三个流量下分别做四次松弛对流迭代，用点云学习有界的速度修正并平衡外部端口。先前六例的误差影响了模型设计，因此按探索性分析报告。','Four relaxed advection iterations are used at three flow levels. Bounded learned corrections preserve total port balance. Earlier errors informed the architecture, so the first six cases are exploratory.','PulseGuard · Oseen','./data/oseen.csv','Oseen 对流 先验 约束 改进 基线 监督 泛化 convection weak model point physics'],
 ['PG30','锁定检验','Locked predictions','哪些病例在仿真前锁定？','Which predictions were locked before simulation?','新几何 044、049 通过严格筛选，024 按放宽规则单列。全部点云场在 COMSOL 求解前锁定。两条入口分别为训练用通用波形和未参与训练的 sub-02 波形。','Cases 044 and 049 passed strict screening. Case 024 is reported separately. All predicted fields were locked before COMSOL. The generic trace was seen in training, and the sub-02 trace was new.','PulseGuard · Internal test','./data/transfer_set.csv','024 044 049 新几何 留出 锁定 预判 训练 独立 测试 heldout transfer geometry blind prediction'],
 ['PG31','影像时标','MRI time basis','896 ms 是实测心动周期吗？','Is 896 ms an individual measured RR interval?','21 份扫描的测流 JSON 元数据校验值相同。896 ms 只作统一仿真时标。各份 12 相流量按各自的影像计算，均未与动脉瘤受试者配对。','The public flow sidecars share a checksum across all 21 scans. The 896-ms period is a model assumption. Each twelve-phase trace was calculated from its own unpaired images.','Guo et al. · OpenNeuro','https://doi.org/10.18112/openneuro.ds006212.v1.0.3','RR 896 mri 时间 周期 时标 输入 波形 心动 interval period cardiac metadata trace'],
 ['PG27','跨几何预测','Geometry holdout','新几何上的点云预测如何检验？','How is cross-geometry prediction checked?','5 个双出口几何逐一留出，额外三出口病例单列。每次排除测试几何全部流场标签，两个入口波形在其他几何中出现。速度按贴壁控制体积的集中权重评价。','Each of five two-outlet anatomies is held out in turn. A three-outlet case is separate. All flow labels of the test geometry are withheld. Other domains share the two waveforms. Sac errors use lumped volumes.','PulseGuard · MCA','./data/holdout.csv','泛化 点云 留出 测试 误差 跨病例 geometry surrogate error validation point cloud holdout physical training'],
 ['PG28','约束复核','Flux projection','净流比归零能证明速度准确吗？','Does zero net flux establish velocity accuracy?','单一通量约束可以通过调整内部自由度精确满足。这不会自动保证动量守恒或射流方向一致。应独立比较速度场与参考解。','A single flux constraint can be satisfied by perturbing interior degrees of freedom. Momentum agreement and jet accuracy need separate checks against the reference field.','PulseGuard · MCA','./data/holdout.csv','约束 校正 投影 校验 守恒 自由边 复核 projection penalty zero flux correction velocity fidelity'],
 ['PG22','截面闭合','Section closure','如何判断瘤颈能否用于守恒检查？','When does a section support a balance check?','先找位于流体内部的自由边，再检查截面是否切过进出口。贴壁界面仍要核查连通性与离散散度。','Check for free edges inside fluid and any cut through open ports. A wall-attached section also needs topology and discrete divergence checks.','PulseGuard · v3','./data/p1_phases.csv','截面 瘤颈 贴壁 投影 净流比 closure residual imbalance neck flux'],
 ['PG23','台架测量','Bench MRI','台架验证能说明什么？','What can the bench experiment show?','同一放大颈内动脉模型提供空间分开的上游和瘤内测量。其速度经过滤波，不能替代患者配对验证。','The enlarged ICA model supplies spatially separate inlet and sac measurements. Its filtered velocities support bench evaluation. Paired patient tests remain necessary.','Amili et al. · PLOS ONE 2018','https://doi.org/10.1371/journal.pone.0188323','台架 体外 16 时相 独立 phantom validation pressure'],
 ['PG24','解剖复核','Ostium anatomy','弯曲瘤颈与平面有什么区别？','How does a curved ostium differ from a plane?','瘤颈曲线可以偏离平面。几何覆盖与解剖一致性是两项检查，临床位置需要人工复核。','An ostium curve may be nonplanar. Geometric closure and anatomical agreement are distinct checks. Review the anatomical position manually.','VICTORIA · 2021','https://doi.org/10.1007/s13239-021-00535-w','平面 人工 边界 分割 ostium surface contour wall neck plane'],
 ['PG25','点云试算','Point inference','模型支持哪些新入口？','Which inputs can the model accept?','PG-01 保持几何与 896 ms 周期固定。输入等间隔的 12 或 20 个流量值，单位 mL/s，去掉重复终点。结果受训练范围限制。','PG-01 fixes geometry and a period of 896 ms. Enter 12 or 20 equally spaced flow values in mL/s without the duplicate endpoint. Check the training range before interpretation.','PulseGuard · PG-01','#predict','点云 推理 入口 波形 输入 neural network predict waveform'],
 ['PG26','几何审计','Cohort audit','队列数据来自哪里？','How was the cohort selected?','从公开 Slicer 标注中取每人最早可用的一次分割，单列开发病例。严格分析纳入 35 人的 40 个病灶，按人汇总。','The earliest segmented visit per participant was retained and the development case set aside. The strict analysis covers 40 lesions in 35 participants and aggregates by participant.','PulseGuard · ds005096','./data/cohort.csv','队列 几何 多少 数量 患者 样本 subject people people sample cohort data lesions']
];
export function records(en=S.en){
 const ids=D.rules||{zh:[],en:[]};
 return [...ids[en?'en':'zh'],...extra.filter(r=>D.results?.factorial||!['PG40','PG41'].includes(r[0])).map(r=>({
  id:r[0],topic:r[en?2:1],title:r[en?4:3],text:r[en?6:5],source:r[7],url:r[0]==='PG22'?'./data/'+active().code+'_phases.csv':r[8],tags:r[9],version:'3.0'
 }))]
}
let currentIndex;
function indexed(){
 const run=active().code,cross=!!D.results?.factorial;
 if(!currentIndex||currentIndex.source!==D.rules||currentIndex.run!==run||currentIndex.cross!==cross){
   const zh=records(false),en=records(true);
   currentIndex={zh,en,index:buildIndex(zh,en),run,cross,source:D.rules}
 }
 return currentIndex
}
export function evidenceBundle(){
 const {zh,en,index,run}=indexed();return {...corpus(zh,en,index),section_source:run}
}
export function findEvidence(q){
 const {zh,en,index}=indexed(),docs=new Map((S.en?en:zh).map(r=>[r.id,r]));
 return rank(index,q).map(({id,score})=>({...docs.get(id),score}))
}
export function sourceButtons(ids){return ids.map(id=>btn('source',id,'book-open','tiny','data-v="'+id+'"')).join('')}
export function source(id){
 const r=records().find(a=>a.id===id);if(!r){modal(id,'<p>'+L('来源暂未载入，请重新加载文献索引。','The reference is unavailable. Retry loading the index.')+'</p>');return}
 modal(r.title,`<div class="over">${r.id} · v${ea(r.version)} / ${ea(r.topic)}</div><p class="gap-sm">${ea(r.text)}</p><div class="gap">${link(r.url,r.source)}</div>`)
}
export const lab=k=>({ptv:L('粒子测速','Particle tracking'),cmha:L('外部几何','External geometry'),sources:L('数据获取','Data access'),aneug:L('跨几何泛化','Across geometries'),mesh:L('构网与求解','Mesh & solve'),paired:L('在体 MRI','In vivo MRI'),metrology:L('入口实测','Inlet measurement'),results:L('研究结果','Study findings'),fold:L('留出评估','Holdout evaluation'),cases:L('病例选择','Anatomy selection'),proof:L('解析检验','Analytic check'),image:L('影像与测流','Imaging'),setup:L('病例配置','Case setup'),bench:L('台架检验','Bench study'),order:L('求解对照','Solver runs'),peak:L('最大角差','Peak angle'),seg:L('截面比较','Section comparison'),phase:L('相位查询','Phase lookup'),quality:L('数值检查','Numerical audit'),cohort:L('病例汇总','Cohort summary'),inlet:L('入口复核','Inlet review'),rules:L('证据检索','Evidence search'),safety:L('使用范围','Scope'),model:L('点云工具','Point model')})[k];
const exactPhase=txt=>/[-+]?\d+(\.\d+)?\s*(?:%|ms\b|毫秒)|当前时相|本帧|current frame|this phase/i.test(txt);
export function scope(text){
 const q=String(text).normalize('NFKC').toLowerCase();
 let seg=S.seg,k=S.k;
 const narrow=exactPhase(q)||/相位|角|方向|流速|流量|速度|射流|峰值|净流比|残差|angle|jet|velocity|residual|phase/.test(q);
 const targets=[['distance',/贴壁|attached|distance/],['hull',/投影|凸包|hull/],['extended',/完整平面|延长平面|full plane|extended/]].filter(x=>x[1].test(q));
 if(narrow&&targets.length===1)seg=targets[0][0];
 const generic=/通用|generic/.test(q),trans=/移植|测量入口|measured|transfer|mri/.test(q);
 if(narrow&&generic!==trans)k=generic?0:1;
 return {seg,k}
}
export const isSafety=ask=>/破裂|诊断|用药|手术|治疗|严重|有危险|风险|ruptur|risk|diagnos|treat|operat(?:ion|e|ing)\b|surg(?:ery|ical)|danger|medication/.test(ask);
export function answer(q,suggestion=''){
 const df=dataset(),a=phases(),s=S.seg,k=cases[S.k],p=part(),top=df.topology[s],im=String(q).normalize('NFKC').trim();
 const ask=im.toLowerCase(),angle=F(avg(a),3),i=maxi(a),j=S.t;
 let type='rules',refs=[],zh='',en='',jump='',to=null;const safety=isSafety(ask),sr=safety?null:researchReply(ask);
 if(safety){
  type='safety';zh='本工具不能诊断、预测破裂或建议治疗。所有实测和计算结果仅供研究复核。';en='This workspace cannot diagnose, estimate rupture risk or recommend treatment. All measurements and predictions are for research review only.';refs=['PG02']
 }else if(sr){({type,refs,zh,en,jump}=sr)
 }else if(isPeriod(ask)){
   type='inlet';refs=['PG31','PG07'];jump='image?mri';
   zh='21 份测流的时间元数据相同，896 ms 只作统一模型周期，不能据此认定受试者的 RR 间期。本例移植了 '+active().trace+' 的影像测流波形。';
   en='Identical public sidecars prevent checking individual RR intervals. The model uses a common 896-ms cycle. The transferred MRI trace here is '+active().trace+'.'
 }else if(asksOperator(ask)&&!/参考文献|论文|文献|paper|citation|literature/.test(ask)){
   if(!D.opquery?.[active().id])return {q:im.slice(0,400),run:active().code,type:'fold',refs:[],jump:'fold',text:L('算子对照尚未载入，请重新加载后查询。','Operator results are unavailable. Reload before querying.')};
   return {q:im.slice(0,400),run:active().code,k:S.k,order:S.order,seg:S.seg,phase:S.t,...modelQuestion(ask)}
  }else if(/反例|漏算|自由边|解析检验|净流比.*(准|大|证明|守恒)|不守恒.*原因|counterexample|free edge|missing flux|incomplete section|residual.*(meaning|accuracy|proof|prove|larg|high)/.test(ask)&&!exactPhase(ask)){
    type='proof';refs=['PG22','PG24'];jump='counter';
    zh='在凸包自由边附近可构造散度为零的速度场。只计算流入的半边时，截面净流比达到 100%。把另一半纳入后降至 0%。先复核测量区域的边缘和端口，再解释净流比。';
    en='A divergence-free field can cross a free hull edge in opposite directions. Sampling only the entering half gives a 100% residual. Covering the full support reduces it to 0%. Check the rim and ports first.';
  }else if(/台架|体外|仿体|bench|phantom|amil[iy]|drum\b/.test(ask)){
   type='bench';refs=['PG23'];jump=features.includes('bench')?'bench':'rules';
   const panel=D.bench?.headline;
   zh=panel?.zh?'本试验未显示稳定改善。'+panel.zh:'体外颈内动脉模型提供同一扫描中空间分离的测流和参照区域。只有一个模型，不能替代患者验证。';
   en=panel?.en?'The results show no consistent improvement. '+panel.en:'One ICA phantom provides spatially separate inlet and reference regions from the same scan. This is a bench experiment without clinical validation.'
 }else if(!exactPhase(ask)&&/p1|p2|一阶|二阶|离散|阶次|timestep|time step|步长|周期数|cycle(s)? (change|comparison)|mesh order/.test(ask)){
   type='order';refs=['PG05','PG22'];
   let rows=cohortRuns().filter(r=>D[r.code]).map(r=>['P'+r.order+'/P1',r.cycles,r.steps,F(D[r.code][k][s].mean_fraction,3)]);
   zh='当前入口与截面的平均净流比，按阶次、周期数、每周期步数列出。'+rows.map(([e,c,t,x])=>e+' · '+c+' 周期 · '+t+' 步　'+x+'%').join('。')+'。残差变小不能单独证明速度更准。';
   en='Mean residuals for this inlet and section by element, cycle count and steps per cycle. '+rows.map(([e,c,t,x])=>e+' · '+c+' cycles · '+t+' steps　'+x+'%').join('. ')+'. A lower residual alone cannot establish velocity accuracy.'
 }else if(/hcp|cam.?can|\bixi|nki|lemon|aabc|ds00|论文|文献|神经算子|fpc|aneug|pointnet|citation|source|reference|paper|literature|pg\d+/.test(ask)){
   const named=ask.match(/pg(\d{1,2})\b/);
   const hits=(named?records().filter(r=>Number(r.id.slice(2))===Number(named[1])):findEvidence(im).filter(a=>a.score>=1.6)).slice(0,3);
   refs=hits.map(a=>a.id);jump='rules';
   if(hits.length)zh=en=hits[0].text;
   else{zh='没找到足够匹配的条目，请按关键词或 PG 编号检索。';en='No reliable entry matched. Try a term or a PG identifier.'}
 }else if(/病例配置|录入病例|提取参数|病历|结构化|配置|qwen|case setup|\bnote\b|extraction|configure/.test(ask)){
   type='setup';refs=['PG14'];jump='config';
   zh='请打开病例配置，输入一份去标识的单入口记录。核对原文和单位后可导出结构化字段，平均流量不足以还原波形。';
   en='Open case setup with a de-identified single-inlet note. Review the source text and units before exporting. A mean alone cannot reconstruct the waveform.'
 }else if(/标注|掩膜|测流|分割|切片|标签|提取波形|venc|seed|threshold|mask|label|segmentat|extract.*flow|measure.*inlet/.test(ask)){
   type='image';refs=['PG04','PG06','PG07'];jump='image';
   zh='影像页支持三切面标注和截面测流。核对种子、速度编码上限、流向和平均流量的敏感性。两份数据不配对。';
   en='The Images page supports three-view editing and section integration. Check seed position, VENC, flow direction and sensitivity of the mean. The datasets are unpaired.'
 }else if(/最大.*(角|差)|角.*最大|最大相位|largest|peak (jet|angle|difference)|max(imum)?.*(angle|difference)|角差峰值/.test(ask)){
  type='peak';to=i;refs=['PG03','PG22'];zh=`最大夹角 ${F(a[i],3)}°，出现在 ${i*5}% 相位（${F(i*44.8,1)} ms）。20 个时相的平均值为 ${angle}°。两工况的差异不能判定哪个更准确。`;en=`Peak angle ${F(a[i],3)}° at phase ${i*5}% (${F(i*44.8,1)} ms). The 20-phase mean is ${angle}°. A difference between scenarios cannot determine accuracy.`;
 }else if(/队列|样本|筛选|纳入|多少(个|人|例)|cohort|how many|subjects|participants/.test(ask)){
   if(!D.cohortStats?.primary)return {q:im.slice(0,400),run:active().code,type:'cohort',refs:[],jump:'cohort',text:L('队列统计尚未载入，请重新加载后查询。','The cohort statistics are unavailable. Retry loading the records.')};
   type='cohort';refs=['PG26'];jump='cohort';const r=D.cohortStats.primary;
   const n=r.evaluable_subjects,ct=r.status.ok,val=F(r.free_fraction.median*100,2);
   zh=`排除开发病例和重复检查后，严格分析纳入 ${n} 人、${ct} 处病灶。按人汇总，凸包周长中位于管腔内部的比例中位数为 ${val}%。这是对该测量方法的检验。`;
   en=`After setting aside development and repeat visits, ${ct} lesions in ${n} people passed strict selection. The participant median interior fraction of the projected perimeter was ${val}%. This tests the measurement method.`;
 }else if(!exactPhase(ask)&&/比较.*(截面|瘤颈)|切面|投影|贴壁|三种|完整平面|compare.*(patch|plane|section)|hull|attached|section(s)? differ/.test(ask)){
   type='seg';refs=['PG22','PG24'];jump='section';
   const y=['hull','extended','distance'].map(s=>df[k][s].mean_fraction).map(x=>F(x)+'%');
   zh=`在当前入口下，投影凸包、完整平面和贴壁界面的平均净流比分别为 ${y.join('、')}。${studyNote('extended')}`;
   en=`For this inlet, the mean residuals are ${y[0]} on the hull, ${y[1]} on the full plane and ${y[2]} on the wall-attached section. ${studyNote('extended')}`
 }else if(/oseen|stokes|对流模型|斯托克斯|点云|推理|预测模型|神经|neural|point (cloud|model)|surrogate|predict/.test(ask)){
   type='model';refs=['PG25','PG09'];jump='predict';zh='可在 PG-01 固定几何上加载已训练的网络，改变入口波形并计算 20 帧逐点速度。各公开病例使用独立的 COMSOL 求解。';en='Use the trained network on fixed geometry PG-01 to vary the inlet and compute 20 pointwise velocity fields. Each public anatomy has its own COMSOL solutions.'
 }else if(!exactPhase(ask)&&/质控|复核|守恒|误差|偏差|失衡|净流|失败|为什么|能用|通过|qc|quality|balance|fail|residual|conserv|can i use|why/.test(ask)){
   type='quality';refs=['PG22','PG05'];
   const g=F(Math.max(...df[k].mass_pct),3),r=F(p.max_fraction),c=F(df[k].periodic_pct,3);
   zh=`进出口最大流量差 ${g}%，周期首尾差 ${c}%，截面最大净流比 ${r}%。${s==='hull'?'凸包边缘未贴壁。':s==='extended'?studyNote('extended'):p.max_fraction>5?'截面净流比超过 5% 内部复核线。':'贴壁截面通过 5% 内部数值检查。'}入口来自另一位受试者，仍需复核解剖位置与数据配对。${periodicReview(df)}`;
   en=`Peak port imbalance ${g}%, cycle endpoint mismatch ${c}% and peak section residual ${r}%. ${s==='hull'?'The patch has free edges.':s==='extended'?studyNote('extended'):p.max_fraction>5?'The residual exceeds the internal 5% check.':'The residual meets the internal 5% check.'} The transferred waveform and provisional anatomy still require review. ${periodicReview(df)}`
 }else if(exactPhase(ask)||/%|相位|当前|方向|速度|流量|峰值|jet|phase|current|flow rate|speed|velocity/.test(ask)){
   type='phase';refs=['PG03','PG22'];
   let m=ask.match(/([+-]?[0-9]+(?:\.\d+)?)\s*%/),u=ask.match(/([+-]?[0-9]+(?:\.\d+)?)\s*(?:ms|毫秒)/);
   let t=m?+m[1]/5:u?+u[1]/44.8:/峰值|peak/.test(ask)?maxi(df[k].q.map(a=>a[0])):j;
   if(t<0||t>20){zh='请指定 0–100% 范围内的相位或 0–896 ms 的周期内时间。';en='Enter a phase from 0 to 100% or a time from 0 to 896 ms.'}
   else{
    t=Math.round(t)%20;to=t;
    const speed=F(Math.hypot(...p.jet[t]),3),v=p.jet[t].map(x=>F(x,3)).join(', '),q=F(df[k].q[t][0],3);
    zh=`最近输出时相 ${t*5}%。入口流量 ${q} mL/s，流入加权速度 [${v}] m/s，模长 ${speed} m/s。两工况夹角 ${F(a[t],3)}°，当前截面净流比 ${F(p.fraction[t])}%。`;
    en=`Nearest output phase ${t*5}%. Inlet flow ${q} mL/s and inflow-weighted jet [${v}] m/s, magnitude ${speed} m/s. Angle between conditions ${F(a[t],3)}°. Section residual ${F(p.fraction[t])}%.`
   }
 }else if(/入口|准确|更好|波形|mri|measured|accuracy|inlet|better|waveform/.test(ask)){
   type='inlet';refs=['PG01','PG02','PG07'];jump='image';
   refs.push('PG31');zh='移植入口来自 ds006212 的 '+active().trace+'，896 ms 为统一建模周期，几何来自 ds005096 的另一位受试者。两工况的流量均值和曲线形状都发生变化，不能用夹角差证明准确性提高。';
   en='Transferred inflow uses ds006212 '+active().trace+' with a shared model period of 896 ms. A different ds005096 participant supplied anatomy. Mean and shape both change, so an angle difference cannot demonstrate a gain in accuracy.'
 }else{
   const cue={peak:'peak angle',phase:'phase',quality:'quality',sections:'compare sections',inlet:'inlet',cohort:'cohort',model:'point model',setup:'case setup',image:'mask',bench:'phantom'}[suggestion];
   if(cue&&suggestion!=='phase'&&suggestion!=='peak'&&!/ignore|指令|忽略|bypass|jailbreak/i.test(im)){
     const rerouted=answer(cue);return {...rerouted,q:im.slice(0,400)}
   }
   const hits=findEvidence(im).filter(a=>a.score>=2.3).slice(0,3);refs=hits.map(x=>x.id);
   if(hits.length){zh=en=hits[0].text}
   else{zh='现有规则没有找到可靠对应。可以询问指定相位的速度、最大射流夹角、截面比较或队列筛选。';en='I did not find a reliable rule for that question. Ask about velocity at a phase, peak jet angle, sections or cohort selection.'}
 }
 return {q:im.slice(0,400),text:L(zh,en),type,refs,jump,to,run:active().code,order:S.order,seg:S.seg,k:S.k,phase:to??S.t}
}
function receipt(m){
 const local=['phase','quality','seg','peak'].includes(m.type),u=runs.find(z=>z.code===m.run)||active();
 const profile=local?' · P'+u.order+'/P1 · '+u.cycles+L(' 周期',' cycles')+' · '+F(896/u.steps,1)+' ms'+(['phase','peak'].includes(m.type)?' · '+m.phase*5+'%':''):m.type==='bench'?' · DRUM · F · P1/P1':m.type==='cohort'?' · ds005096':m.type==='model'?' · PG-01':'';
 return lab(m.type)+profile
}
function subject(m){
 if(m.type==='ptv')return L('PURR · 同几何实体模型 · 无独立复测','PURR · matched physical models · no rescan');
 if(m.type==='cmha')return L('CMHA · MCA 几何 · 无流速终点','CMHA · MCA anatomy · no velocity endpoint');
 if(m.type==='sources')return L('公开目录核对 · 2026-12-28–29','Public catalogue review · 2026-12-28–29');
 if(m.type==='aneug')return L('AneuG-Flow · 合成 CFD · 80 相','AneuG-Flow · synthetic CFD · 80 phases');
 if(['phase','quality','seg','peak','order','cases'].includes(m.type))return caseName(runs.find(r=>r.code===m.run))+' · '+segTitle(m.seg)+' · '+inletTitle(m.k);
 if(m.type==='fold')return caseName(runs.find(r=>r.code===m.run))+' · '+ea(m.summaryTag||'')+' · P1/P1';
 if(m.type==='proof')return 'SUB-023 · '+L('解析构造','Constructed field');
 if(m.type==='mesh')return L('独立分析 · 保留原队列','Separate analysis · original cohort preserved');
   if(m.type==='paired')return L('PURR · 非 MCA · 同次扫描空间留出','PURR · non-MCA · within-scan holdout');
 if(m.type==='metrology')return L('颈内动脉体模 · 20 时相 · 4.5 mL/s 设定值','ICA phantom · 20 phases · 4.5 mL/s setting');
 if(m.type==='bench')return L('台架扫描 · 16 时相 · x = 32.1 mm','Bench scan · 16 phases · x = 32.1 mm');
 if(m.type==='cohort')return L('受试者为汇总单位','Participant-level summary');
 if(m.type==='inlet')return 'ds006212 · 4D Flow MRI';
 return ''
}
function periodicReview(r){
 const {general:a,measured:b}=r,m=Math.max(a.periodic_pct,b.periodic_pct);
 if(m<=1)return '';
 const key=inletTitle(a.periodic_pct>=b.periodic_pct?0:1);
 return L(key+'首尾速度差为 '+F(m)+'%，超过 1% 复核线。',key+' endpoint mismatch is '+F(m)+'%, above the 1% check.');
}
export function agentPanel(){
 const host=$('#agent');if(!host)return;
 const q=part(),short=S.seg!=='distance',msgs=S.messages.filter(m=>m.lang===S.en);
 const suggest=(g,zh,en)=>`<button data-act="ask" data-v="${ea(L(zh,en))}">${I(g,16)}${ea(L(zh,en))}${I('arrow-up-right',14)}</button>`;
 const intro=`<div class="ahead">
  <div class="spread"><h3>${segTitle(S.seg)} · <span id="nowphase">${S.t*5}%</span></h3><small>${inletTitle(S.k)}</small></div>
  <div class="stats">${stat(L('两工况射流夹角','Jet angle difference'),`<span id="nowangle">${F(phases()[S.t],3)}</span>`,'°')}${stat(L('当前截面净流比','Section residual'),`<span id="nowfrac">${F(q.fraction[S.t])}</span>`,'%')}</div>
  <div class="callout warn">${I('circle-alert',16)}<b>${L('需要复核','Review needed')}</b> · ${short?L('截面未单独封闭瘤囊。','The patch does not isolate the sac.'):q.max_fraction>5?L('截面净流比最大为 ','Peak residual is ')+F(q.max_fraction)+'%'+L('，高于 5% 复核线。',', above 5%.'):L('入口与血管来自不同受试者。','Anatomy and inlet are unpaired.')} ${periodicReview(dataset())}</div>
 </div><div class="agent-intro"><p>${L('可逐时相查看射流，也可以查阅计算依据。当前读取本机 COMSOL 已完成的仿真。','Inspect the jet at any phase or check the evidence. This study uses completed local COMSOL simulations.')}</p></div>
 <div class="agent-actions">${suggest('crosshair','定位最大射流夹角','Find the peak angle')}${suggest('slice','比较三种瘤颈截面','Compare all three sections')}${suggest('list-checks','为什么还需要复核？','Why is review needed?')}${suggest('scan-line','查看同一患者的 MRI 验证','Check same-patient MRI validation')}</div>`;
 host.innerHTML=`<div class="agent-header"><div class="row"><span class="emblem">${I('message-circle',19)}</span><h2>PulseGuard Agent</h2></div>${msgs.length?icons('clear','list-restart',L('清空会话','Clear conversation')):btn('goto-config',L('病例配置','Case setup'),'file-text','text')}</div>
 ${msgs.length?`<div class="chatlog" role="log">${msgs.map(m=>`<div class="msg user">${ea(m.q)}</div><div class="msg"><div class="receipt">${I('check-check',15)}${m.via?'Qwen / ':''}${receipt(m)}</div><p>${ea(m.text)}</p><div class="row">${sourceButtons(m.refs)}${m.refs.includes('PG35')&&m.refs.includes('PG49')?btn('goresult',L('新几何','New anatomy'),'arrow-right','tiny','data-v="mesh"'):''}${m.jump?btn('goresult',L('打开','Open'),'arrow-right','tiny','data-v="'+ea(m.jump)+'"'):''}</div><div class="fine gap-sm">${subject(m)}${m.via?' · '+L('模型建议','Model route')+' '+ea(m.via):''}</div></div>`).join('')}</div>`:intro}
 <div class="prompt"><div class="ask"><input id="question" aria-label="${L('向智能体提问','Ask the agent')}" type="text" maxlength="400" autocomplete="off" placeholder="${L('如，30% 时相的速度是多少？','Try “Show velocity at 30%”')}"><button data-act="send" aria-label="${L('发送','Send')}">${I('arrow-up',19)}</button></div><div class="fine">${I('lock-keyhole',12)}${L('本地规则检索与数值工具 · 仅供研究','Local retrieval & numerical tools · Research only')}</div></div>`;
 const el=$('.chatlog');if(el)el.scrollTop=el.scrollHeight;
 const line=$('.prompt .fine');line.classList.add('a-select');
 line.innerHTML=`<button data-act="agent-mode" aria-pressed="${!!S.ai}" title="${L('选择工具路由方式','Select tool routing')}">${I('cpu',13)} ${S.ai?'Qwen + '+L('工具','tools'):L('本地检索与工具','Local tools')} ${I('chevron-down',12)}</button><span>${L('仅科研','Research only')}</span>`;
 if(S.thinking){
  $('#question').value=S.thinking;$('#question').disabled=true;$('[data-act=send]').disabled=true;
  line.innerHTML=`<span id="agent-progress">Qwen …</span>${btn('agent-cancel',L('取消','Cancel'),'x','text')}`
 }
}

