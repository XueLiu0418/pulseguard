import { L, F } from './pg-entry-871f8cbb6b5b.js';

const methods={
 source:['表面边界','Surface rim'],contacts:['体素接触带','Voxel contacts'],
 fine:['半间距','Half spacing'],shift:['偏移半格','Shifted grid'],smoothed:['平滑表面','Smoothed wall']
};
const reasons={
 ok:['纳入比较','Eligible'],zero_area_face:['存在零面积三角面','Zero-area triangle'],
 nonmanifold_edge:['边上有两个以上的相邻面','Non-manifold edge'],invalid_rim_graph:['边界不能组成单独闭环','Invalid boundary graph'],
 disconnected_surface:['表面不连通','Disconnected surface'],port_count:['开口数量不符合规则','Unexpected number of ports'],
 unclosed_mesh:['封口后的网格未通过闭合检查','Mesh closure check failed'],unsuitable_boundary_cap:['端口投影不适合封口','Port cannot be capped'],
 fragmented_contact:['接触带不连通','Disconnected contact band'],ambiguous_fit:['拟合平面方向不明确','Plane orientation is ambiguous'],
 retained_under_95pct:['保留的瘤囊体素不足 95%','Sac retention below 95%'],
 multiple:['同一参与者有多处病变','Multiple lesions in one participant'],relaxed:['移除了部分体素','Voxels were removed'],
 rim_far:['表面间距上界超过半像素','Surface gap bound exceeds half a pixel'],cuts_port:['拟合平面的延伸与端口相交','Extended plane cuts a port']
};
const ls=()=>({
 primary:L('体素接触带与表面边界','Contacts vs surface rim'),
 fine:L('半间距与表面边界','Half spacing vs surface rim'),
 resolution:L('半间距与原始网格','Half vs original spacing'),
 shift:L('偏移半格与表面边界','Shifted grid vs surface rim'),
 offset:L('偏移半格与原始网格','Shifted vs original grid'),
 smoothed:L('平滑后与表面边界','Smoothed vs surface rim'),
 surface:L('平滑前后的管壁','Smoothed vs original wall'),
 strict:L('只看未去除体素的病变','Cases with no voxel removal'),
 source_close:L('只看两表面间距小的病变','Closely matching surfaces'),
 no_ports:L('排除平面延伸切到端口者','No extended plane cuts a port'),
 one_lesion:L('仅单发病变','One lesion per participant'),
 any_gap:L('全部腔内边长','Any clearance'),
 one_pixel:L('距离超过一个像素','More than one pixel')
});
const why=k=>reasons[k]?L(...reasons[k]):L('未通过质控','Excluded by quality checks');
const method=k=>L(...methods[k]);
const signed=(x,n=2)=>!Number.isFinite(x)?'—':(x>=.5*10**(-n)?'+':'')+F(Math.abs(x)<.5*10**(-n)?0:x,n).replace('-','−');
const pct=x=>Number.isFinite(x)?F(x,2)+'%':'—';
const unit=()=>L('个百分点','pp');
const pp=x=>Number.isFinite(x)?signed(x)+' '+unit():'—';
const mm=x=>Number.isFinite(x)?F(x,2)+' mm':'—';
const thresholdText=x=>x===0?L('截面直接求长','Direct planar length'):L('离壁距离 > ','Wall clearance > ')+F(x,4)+' mm';
const credit=()=>L('基于 Song 等发布的 CMHA v1 数据，重新采样并计算几何指标。','Resampled and analysed from CMHA v1 by Song et al.');
const caution=()=>L('距离阈值仅用于几何比较。这里没有配对流速、破裂预测或临床判断。','The clearance threshold is geometric. This dataset supplies no paired flow measurement, rupture prediction or clinical assessment.');
const urlTag=(code,key,px)=>'#cmha?case='+code+'&method='+key+'&px='+px;

export { pp as a, mm as b, caution as c, credit as d, urlTag as e, ls as l, method as m, pct as p, signed as s, thresholdText as t, unit as u, why as w };
