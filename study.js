import {S,D,$,$$,L,F,I,avg,active,btn,modal,ea,segTitle,inletTitle,flag,rec} from './core.js';
import {runs,ids} from './release.js';
export const cohortRuns=(id=active().id)=>runs.filter(z=>z.id===id);
export const pretty=(n)=>Number(n).toLocaleString('en-US');
export const caseName=(r=active())=>'SUB-'+r.id;
export const side=(r=active())=>r.side==='R'?L('右侧大脑中动脉','Right middle cerebral artery'):r.side==='L'?L('左侧大脑中动脉','Left middle cerebral artery'):L('大脑中动脉分叉','MCA bifurcation');
export function note(k,r=active()){
 const n=r.ports.length,p=r.ports.map(x=>x===1?L('入口','inlet'):L('出口 ','outlet ')+(x-1)).join(L('、',', '));
 if(k==='distance')return L('根据瘤囊和载瘤动脉体素中心的距离构建贴壁界面。界面与管壁围成的控制体积不包含端口，解剖位置仍需人工确认。','The wall-attached section uses distances to sac and parent voxel centres. It encloses a volume with the wall and no ports. Its anatomical position needs review.');
 if(k==='hull')return L('投影凸包周长 '+F(r.perimeter_mm)+' mm，其中 '+F(r.free_mm)+' mm 的边缘位于流体内部。该截面漏掉了部分流动。','Of the '+F(r.perimeter_mm)+' mm hull perimeter, '+F(r.free_mm)+' mm lies inside the fluid. Flow outside this patch is omitted.');
 if(k==='extended')return n?L('完整平面划定的区域包含端口或端口的一部分（'+p+'）。守恒检查必须计入这些端口的流量。','The region on the sac side includes all or part of the following ports ('+p+'). Include their flux in any balance calculation.'):L('平面延伸至管壁，未触及进出口。需确认延伸处是否同时穿过其他管腔。','The full plane reaches the wall without exposed ports. Check for any additional lumina.')
}
export const choice=()=>`<button class="caseid" data-act="case-library" title="${L('切换公开病例','Select an anatomy')}" aria-label="${L('选择病例','Select anatomy')} ${caseName()}">${caseName()} ${I('chevron-down',13)}</button>`;
export function library(stay=false){
 const source=ids.map(u=>cohortRuns(u)[0]);
 const has=source.every(r=>r.order===1&&r.cycles===2);
 const row=r=>{
  const df=D[r.code];
  if(!df)return '<tr><td>'+caseName(r)+'</td><td colspan="7">'+L('尚未载入，请重新加载该记录。','Record unavailable. Please reload.')+'</td></tr>';
  return `<tr class="${active().id===r.id?'netline':''}"><td>${btn('anatomy',caseName(r),'','tiny','data-v="'+r.id+'"')}</td><td>${r.lesion.split('-').at(-1)}${r.transfer?(r.relaxed?' ‡':' †'):''}</td><td>${r.outlets}</td><td>${pretty(r.tets)}</td><td>${F(100*r.free_mm/r.perimeter_mm,1)}%</td><td>${F(df.general.hull.mean_fraction)}%</td><td>${F(df.general.distance.mean_fraction)}%</td><td>${F(avg(df.angles.distance),3)}°</td></tr>`
 };
 modal(L('选择大脑中动脉瘤病例','MCA anatomy library'),`<div class="content">
 <div class="row">${flag(ids.length+L(' 例',' geometries'),'info')}<span>${L('同口径比较','Matched settings')}　P1/P1 · 2 ${L('周期','cycles')} · 11.2 ms</span></div>
 <p>${stay?L('选择编号切换公开影像并同步到流场工作区。各病例保留当前会话内的编辑。','Select an ID to change the active anatomy in both workspaces. Edits are retained by case during this session.'):L('选择编号可打开对应三维速度场、解剖复核和报告。所有几何使用同一通用波形。移植波形来自另一位健康志愿者的右侧 M1，部分病例存在侧别差异。','Select an ID to load its 3D fields, segmentation and review report. All geometries use the same generic trace. The transferred waveform comes from right M1 in a different healthy volunteer and may be contralateral.')}</p>
 <div class="scroll"><table><thead><tr>${[L('编号','ID'),L('病灶','Label'),L('出口','Exits'),L('单元','Tets'),L('内部自由边','Free rim'),L('凸包','Hull'),L('贴壁','Attached'),L('夹角','Angle')].map(t=>'<th>'+t+'</th>').join('')}</tr></thead><tbody>${has?source.map(row).join(''):''}</tbody></table></div>
 <p>${L('自由边按凸包周长占比计算，分母为仿真网格上未裁剪的投影凸包周长。凸包与贴壁列是通用入口的平均净流比。夹角是两个入口在贴壁界面上的 20 相均值。','Free rim is the length of the hull boundary inside the simulation mesh divided by its original perimeter. Hull and Attached report mean residuals for generic inflow. Angle is the 20-phase mean difference between jets at the attached surface.')}</p>
 <p class="fine">${L('† 044 与 049 的标签仅确定大脑中动脉，分叉位置待复核。两套模型均在求解前冻结。‡ 024 有 2 个瘤囊体素在联合分割外，放宽规则后单列。这三例使用 sub-02 的 MRI 波形，其余使用 sub-01。','† Cases 044 and 049 have MCA labels without a verified bifurcation site. Predictions were locked before solving. ‡ Case 024 lost two sac voxels and is reported separately. These three use the MRI trace from sub-02. The others use sub-01.')}</p>
 <p class="fine">${L('SUB-023 用于方法开发。其余公开病例为探索性补充，其中 SUB-025 保留额外支路并单列。端口由几何筛选确定，未作临床裁定。选择病例后默认展示该例最新的高阶结果（如已完成）。','SUB-023 is the development example. Other cases are exploratory. SUB-025 retains an additional outlet and is analysed separately. Port choices await expert adjudication. The most resolved available run opens by default.')}</p></div>`,true)
}
export function switchAnatomy(id,code){
 let list=cohortRuns(id);
 if(!list.length||code&&!list.some(r=>r.code===code))throw Error('Study');
 S.run=code||list.at(-1).code;S.order=active().order;S.messages=[];S.t=3;S.seg='distance';S.mode='flow';S.dual=false;S.k=1;
 delete S.cam.mca;S.im.tab='tof';S.expanded=false;
 rec('anatomy',{id,run:S.run})
}
export const codeIn=text=>String(text).normalize('NFKC').match(/(?:sub[\s-]*(?!(?:0[1-9]|1\d|2[0-3])\b)|病例\s*|case\s*)(\d{1,3})(?!\d)/i)?.[1]?.padStart(3,'0');
export const chooseRun=(txt,id)=>{
 const list=cohortRuns(id),s=String(txt).normalize('NFKC').toLowerCase();
 const deg=/\bp(1|2)\b/.exec(s)?.[1],cycles=s.match(/(\d)\s*(?:个?周期|cycles?|beats?)/)?.[1],dt=s.match(/(5\.6|11\.2)\s*(?:ms|毫秒)/)?.[1];
 if(!deg&&!cycles&&!dt)return list.at(-1);
 return list.filter(v=>(!deg||v.order===+deg)&&(!cycles||v.cycles===+cycles)&&(!dt||896/v.steps===+dt)).at(-1)
}

