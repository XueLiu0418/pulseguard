import {L,F} from './core.js';
export const name=s=>s==='111'?L('基底动脉尖','Basilar tip'):s==='007'?L('颈内动脉','Internal carotid'):L('本机数据','Local data');
export const pairTitle=id=>id==='111'?'BT · 111':id==='007'?'ICA · 007':L('本机','Local');
export const label=k=>({
 generic:L('通用','Generic'),scaled:L('等均值','Matched mean'),measured:L('实测波形','Measured'),proximal:L('近端','Proximal'),distal:L('远端','Distal'),
 center:L('共同体素中心','Common centers'),box:L('八点平均','Eight-point mean'),core:L('内缩一层','Eroded mask'),
 full_box:L('完整覆盖 · 八点','Full cells · mean'),full_center:L('完整覆盖 · 中心','Full cells · centers'),
 nonzero:L('全程非零','All phases nonzero'),inset:L('截面向内移一层','Plane shifted inward'),previous:L('前一周期','Previous beat'),
 standard:L('基准求解','Standard'),refined:L('细化网格','Finer mesh'),double:L('时间步减半','Half step'),
 short:L('缩短周期','Shorter period'),quadratic:L('二次速度 · 4 拍','Quadratic · 4 beats'),extended:L('追加 P2 · 8 拍','Post hoc P2 · 8 beats'),meter:L('测流面位置','Meter position'),rim:L('入口边缘衰减','Inlet rim taper'),local:L('本机导入','Local import'),
 vectors:L('矢量','Vectors'),section:L('截面','Section'),dots:L('点云','Points'),error:L('误差','Error'),
 velocity:L('瘤腔速度','Sac velocity'),angle:L('射流夹角','Jet angle'),flux:L('流入量','Inward flux'),
 diagnostic:L('数值质控','Numerical QC'),agreement:L('误差对照','Agreement'),margin:L('参考敏感性','Sensitivity'),sample:L('体素读数','Voxel values'),lineage:L('数据出处','Provenance')
})[k]||'—';
export const signed=(n,k=2)=>n==null?'—':(n>0?'+':'')+F(n,k);
export const desc=k=>({
 center:L('取两套网格都覆盖的 MRI 体素中心，保留测得的零矢量。','Use native MRI centers inside both meshes, keeping zero vectors.'),
 box:L('每个体素在各轴 ±¼ 间距处取八点，网格外按零处理。','Average eight samples at ±¼ voxel in each direction. Outside-mesh samples contribute zero.'),
 core:L('对原始血管掩膜做六邻域腐蚀，再按中心取样。','Erode the vessel mask by its six axial neighbors and sample surviving centers.'),
 full_box:L('仅保留八个采样点均在两套网格内的体素，比较八点均值。','Average eight samples only in voxels where all eight lie inside both meshes.'),
 full_center:L('仅保留八个采样点均在两套网格内的体素，比较中心值。','Score centers only in voxels where all eight samples lie inside both meshes.'),
 inset:L('把截面向瘤腔内移动一个原生层距，只在新截面远侧评分。','Shift the section one native slice toward the dome and score the volume beyond it.'),
 nonzero:L('排除任一时相 MRI 三个速度分量均为零的体素。','Exclude voxels with an all-zero MRI vector in any phase.'),
 previous:L('用倒数第二个仿真周期，对照同一套 MRI 观测。','Compare the penultimate simulated beat with the same MRI observations.')
})[k];
export const limits=()=>L('上游测流与验证区来自同一次扫描，体素索引互不重叠。截面按几何选取，未经临床专家标注。这两例均不在大脑中动脉，结果只用于研究。','Flow and validation regions have disjoint voxel indices in a single scan. Sections were defined geometrically without clinical adjudication. Both cases are outside the MCA territory. Research use only.');
export const localNote=()=>L('数据在浏览器内计算。文件来源、配准和独立性尚需人工复核，不计入公开研究。','Computed in this browser. Verify provenance, alignment and independence manually. Excluded from the public study.');
export const warn=()=>L('仅供研究，不能用于诊断或治疗决策。','For research only. No diagnostic or treatment use.');

