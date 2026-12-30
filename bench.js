import {$,$$,S,D,F,L,I,num,ea,avg,maxi,data,group,btn,icons,stat,title,flag,checkRow,cardTitle,link,canvas,parseArray,csv,save,rec,toast,modal} from './core.js';
import {renderScene,controls} from './viewer.js';
import {chart,plotframe,tick,toolbar,timelineLegend} from './plots.js';
import {transfer} from './transfer.js';
import {digest} from './language.js';

import * as metrology from './metrology.js';
export const frames=()=>X.tab==='meter'?20:16;
const X=S.bench??={mesh:'F',key:'measured',x:'32.1',type:1,view:'flow',tab:'reference',roi:'full',mix:1,index:-1};
const trial=()=>X.tab==='inference', mesh=()=>trial()?'M':X.mesh;
const full=()=>mesh()+'_'+X.key, val=()=>D.bench.results, plane=()=>val().planes[X.x];
const lab=k=>({general:L('通用波形','Generic'),measured:L('MRI 波形','MRI waveform'),ensemble:L('点云集成','Ensemble'),scaled:L('比例缩放','Flow scaling'),fourier:L('谐波传递','Harmonic transfer'),measured_mri:L('台架 MRI','Bench MRI')})[k];
const asmm=v=>v.map(x=>1e3*x);
const common=()=>D.bench.coverage[X.roi==='full'?'distal':'eroded'];
const fine=()=>mesh()==='F'?L('精细网格','Finer mesh'):L('中等网格','Medium mesh');
const ROI=k=>k==='full'?L('共同区域','Shared domain'):L('内缩一层','Eroded mask');
const sceneMode=()=>trial()?'points':X.view;
const field=()=> 'bench_'+full();
const fmt3=x=>F(x*1000,3);
const nfmt=n=>n.toLocaleString('en-US');
const mm=v=>F(v,2)+' mm/s';
const rawLink=(s,k)=>`<a class="btn" href="./data/bench_${k}.csv" download="PulseGuard-bench-${k}.csv">${I('download',15)}${s}</a>`;
const sc=(n,d=3)=>Number(n)>0?'+'+F(n,d):F(n,d);
const tabNames=()=>[[ 'reference',L('与 MRI 比较','Compare to MRI'),'scan-line'],['inference',L('波形实验','Waveform lab'),'network'],['meter',L('测流核对','Meter audit'),'ruler']];
let bases,forecast;
async function loadnet(){
 const d=await data('bench_net');
 if(!bases)bases=await Promise.all(d.nets.map(async r=>{
  let a=await data(r.file,r.file);
  if((await digest(a))!==r.sha256)throw Error('SHA-256 · '+r.file);
  return new Float32Array(a)
 }));
 if(forecast?.mix!==X.mix)predict();
}
function predict(){
 forecast=transfer(D.bench_net,bases,X.mix);
 rec('transfer',{mix:X.mix,n:forecast.count,ms:forecast.ms,parity:forecast.delta})
}
export async function setup(){
 const target=location.hash.split('?')[1]?.split('&')[0];
 if(target==='meter'||target==='inference'||target==='reference')X.tab=target;
 else if(X.tab==='meter')X.tab='reference';
 S.t=num(S.t,0,frames()-1);
 if(X.tab==='meter'){S.expanded=false;$('#main').classList.remove('expanded');await metrology.setup();return}
 const req=[data('bench'),data('shape_'+mesh()),data('consistency')];
 if(trial())req.push(loadnet());
 else {
  req.push(data('map_'+X.x));
  if(sceneMode()==='flow')req.push(data(field()));
  if(sceneMode()==='points')req.push(data(field()+'_uv',field()+'.bin'));
 }
 await Promise.all(req)
}
function inletBar(){
 return group('bmesh',[['F',L('精细 F','Finer F')],['M',L('中等 M','Medium M')]],mesh(),L('网格','Mesh'),'small')+group('bcase',(mesh()==='M'?['general','measured','ensemble']:['general','measured']).map(k=>[k,lab(k)]),X.key,L('速度场','Velocity field'),'small')
}
const angle=key=>plane()[key].vs_mri.mean_angle_deg;
const amp=x=>x===1?lab('measured'):x===0?lab('general'):L('混合','Mix')+' '+F(100*x,0)+'%';
function summary(){
 const r=val(),k=mesh(),q=r.summary[full()][X.roi],a=k+'_general',b=k+'_measured',f=r.paired[k][X.roi];
 const A=angle(a),B=angle(b);
 return `<aside class="card pad benchside">
 ${cardTitle('scan-line',L('与台架实测的差异','Error against bench MRI'),flag(L('单一模型','One phantom'),'info'))}
 <div class="row gap-sm">${group('broi',['full','erosion'].map(t=>[t,ROI(t)]),X.roi,L('体积范围','Volume support'),'small')}</div>
 <div class="stats">${stat(L('矢量 RMSE','Vector RMSE'),fmt3(q.rmse_m_s),'mm/s')}${stat(L('相对误差','Relative error'),F(q.relative_pct),'%')}</div>
 <p class="fine">${L('分母为 MRI 速度矢量的均方根','MRI root mean square speed')} · ${fmt3(q.ref_rms_m_s)} mm/s<br>${nfmt(common().common)} ${L('个采样点','locations')} × 16 ${L('个时相','phases')}</p>
 <div class="bcompare"><h3>${L('两种入口的仿真对照','CFD inlet comparison')}</h3>
 <div class="scroll"><table><thead><tr><th>${L('入口','Input')}</th><th>RMSE <small>mm/s</small></th><th>${L('角误差','Angle error')}</th></tr></thead>
 <tbody>${[a,b].map((m,i)=>`<tr><td><span class="keydot ${i?'b':''}"></span> ${lab(m.slice(2))}</td><td>${fmt3(r.summary[m][X.roi].rmse_m_s)}</td><td>${F(angle(m),3)}°</td></tr>`).join('')}</tbody></table></div>
 <p class="fine">${L('夹角取自当前截面，按 16 个时相平均。内缩只影响体积误差。','Angular error is averaged over 16 phases at the selected section. Erosion affects only the volume error.')}</p></div>
 <div class="benchfinding"><strong>${L('矢量误差变化','Change in vector RMSE')}　${sc(f.relative_pct)}%</strong><p>${L('MRI 波形在 '+f.phases_better+'/16 个时相的误差较低。截面角误差变化 '+sc(B-A)+'°。目前无法确认稳定获益。','The MRI waveform has lower error in '+f.phases_better+'/16 phases. The angular error changes by '+sc(B-A)+'°. No consistent benefit is established.')}</p></div>
 <div class="row gap-sm">${btn('bpeak',L('定位最大误差','Peak error'),'crosshair','text')}${btn('bprotocol',L('查看协议','Protocol'),'file-text','text')}</div>
 </aside>`
}
function labPanel(){
 let z=forecast;
 return `<aside class="card pad benchside">${cardTitle('network',L('点云迁移实验','Point-field transfer'),flag(L('外推','Extrapolation')))}
 <p class="content">${L('使用同一中等网格的 3 个网络。训练时只提供通用波形的 COMSOL 速度场。拖动滑条可在本机重新计算全部时相。','Three networks share the medium mesh. They were trained only on generic-waveform COMSOL velocities. Move the slider to recompute all phases on this device.')}</p>
 <div class="coef"><div class="spread"><b>${L('MRI 波形占比','MRI waveform weight')}</b><strong id="mixnum">${F(100*X.mix,0)}%</strong></div>
 <input type="range" id="mix" aria-label="${L('MRI 波形占比','MRI waveform weight')}" min="0" max="100" value="${Math.round(X.mix*100)}" step="1"><div class="spread"><span>${lab('general')}</span><span>${lab('measured')}</span></div></div>
 <div id="compute" aria-live="polite"></div>
 <p class="fine">${L('λ 为 MRI 占比，Q = (1 − λ) Q通用 + λ QMRI。两者的均值相同。0% 是训练条件。100% 使用台架波形。中间值没有对应实测或独立求解。','Q = (1 − λ) Qgeneric + λ QMRI. Both have equal mean flow. The training condition is 0%. At 100% the input uses the phantom waveform. Intermediate blends have no matched observation or independent solve.')}</p>
 <div class="row gap">${btn('bcsv',L('下载当前相位','Current phase CSV'),'download','primary')}${btn('ball',L('全部时相','All phases'),'file-down') }${btn('bwaves',L('入口波形','Inlet CSV'),'activity','text')}</div></aside>`
}
function diag(){
 const r=val(),src=mesh()+'_',d=D.consistency.field_diagnostics[src+(X.key==='general'?'general':'measured')];
 const loc=plane(),m=mesh(),k=full(),A=loc[k],B=loc.measured_mri,section=r.exact[m][X.x],native=section[X.key],q=D.bench.solvers[m][X.key];
 const cov=D.bench.coverage['x'+Math.floor(+X.x)];
 return `<section class="card pad gap detail">
 <div class="blocktitle"><div>${I('slice',19)}<h2>${L('截面速度与误差','Section velocity and error')}</h2></div>
 <div class="row">${group('bx',['32.1','36.3','39.9'].map(x=>[x,'x '+x+' mm']),X.x,L('截面位置','Section position'),'small')}${group('btype',[[1,L('速率','Speed')],[0,L('法向分量','Normal')]],X.type,L('空间图','Maps'),'small')}</div></div>
 <div class="bmaps">${[lab('measured_mri'),lab(X.key)+' · '+m,L('矢量误差大小','Vector error magnitude')].map((title,i)=>`<div><h3>${title}</h3><canvas class="map" data-map="${i}" tabindex="0" aria-label="${ea(title+' · '+L('点击或用方向键选取采样格','Click or use arrow keys to select a tile'))}"></canvas><div class="bscale ${i===2?'err':X.type===0?'diverging':''}"><i></i><div class="spread"><span>${i!==2&&!X.type?'-120':'0'}</span><span>${i!==2&&!X.type?'0':'60'}</span><span>120 mm/s</span></div></div></div>`).join('')}</div>
 <div id="tileInfo" class="benchread"></div>
 <p class="fine">${L('横轴 +y，纵轴 +z。点击方格或用方向键查看读数。每格 3 × 3 mm，至少含 5 个样点。前两图取格内平均速率或 +x 分量，右图始终取矢量差模长的平均值。色标在 120 mm/s 处饱和。','Axes point right (+y) and up (+z). Click or use the arrow keys to inspect a 3 × 3 mm tile with at least five samples. The first two maps show mean speed or mean +x velocity. The third always shows mean vector error magnitude. Colour saturates at 120 mm/s.')}</p>
 <div class="stats">${stat(L('截面样点','Section samples'),nfmt(cov.common),' / '+nfmt(cov.mask))}${stat(L('截面面积','Sampled area'),F(A.area_mm2),'mm²')}${stat(L('平均角误差','Mean angle error'),F(A.vs_mri.mean_angle_deg,3),'°')}${stat(L('正向流量 MAE','Forward flow MAE'),F(A.vs_mri.mae_qin_ml_s,3),'mL/s')}</div>
 <div id="breading" class="scroll"></div>
 <div class="grid half gap"><div><div class="spread"><h3>${L('各相位矢量 RMSE','Vector RMSE per phase')} <small>mm/s</small></h3>${timelineLegend(lab('general'),lab('measured'))}</div><div class="plot"><canvas id="berr"></canvas></div></div>
 <div><div class="spread"><h3>${L('与实测射流的夹角','Angle to measured jet')} <small>°</small></h3>${timelineLegend(lab('general'),lab('measured'))}</div><div class="plot"><canvas id="bangle"></canvas></div></div></div>
 <p class="fine">${L('曲线只对照两个 COMSOL 工况。实测与计算在共同位置采样，射流以正向法向速度加权。体积误差固定在 x > 32.1 mm，截面的选择只改变局部比较。','Curves compare the two COMSOL runs. Jet vectors use positive normal velocity as weights on shared sample locations. The volume error uses x > 32.1 mm for all section choices.')}</p>
 </section>
 <div class="grid half gap"><section class="card pad">${cardTitle('list-checks',L('从截面到控制体积','From section to volume'),flag(m+' · '+lab(X.key),'info'))}
 ${checkRow(section.geometry.section.components===1?'ok':'review',L('截面连通分量','Section components'),section.geometry.section.components,L('在原生四面体网格上计算。多个分量可能同时切到邻近管腔。','Based on the native mesh. More than one component may capture adjacent lumina.'))}
 ${checkRow('info',L('原生截面净流比均值','Mean native residual'),F(native.mean_residual_pct,3)+'%',L('带正向通量裁剪的逐片积分。','Triangle integration with positive-flux clipping.'))}
 ${checkRow('info',L('同位置采样的净流比均值','Shared-sample residual'),F(A.mean_residual_pct,3)+'%',L('固定网格给出的采样估计与原生截面积分可能不同。','A common sampling grid can differ from native integration.'))}
 ${q?checkRow(q.mass_max_pct<1?'ok':'review',L('进出口最大流量差','Peak port imbalance'),F(q.mass_max_pct,3)+'%',L('相对该时相的入口流量。','Relative to inlet flow at the same phase.'))+checkRow(q.cycle_field_pct<1?'ok':'review',L('末两周期场差异','Last two cycles'),F(q.cycle_field_pct,3)+'%',L('同相位节点速度的相对二范数。','Relative L2 norm using phase-matched nodal velocities.')):checkRow('review',L('学习模型','Learned field'),L('无守恒约束','Unconstrained'),L('训练目标未强制逐单元守恒。','Training does not impose local conservation.'))}
 </section><section class="card pad content">${cardTitle('layers',L('误差来自哪里','Sources of discrepancy'))}
 <p>${L('MRI 入口的两级网格场差为 '+fmt3(r.mesh_difference.measured.rmse_m_s)+' mm/s。当前网格换入口的场差为 '+fmt3(r.summary[src+'general'].vs_mri_driven_cfd.rmse_m_s)+' mm/s。网格及几何离散带来的差异更大。','The MRI-driven fields differ by '+fmt3(r.mesh_difference.measured.rmse_m_s)+' mm/s between meshes. Changing waveform within this mesh shifts the field by '+fmt3(r.summary[src+'general'].vs_mri_driven_cfd.rmse_m_s)+' mm/s. Differences associated with mesh and geometry sampling are larger.')}</p>
 <p>${L('完整区域上，'+lab(X.key==='general'?'general':'measured')+' COMSOL 场与 MRI 的均方差有 '+F(d.mean_share_pct,1)+'% 来自时间平均场的差异。该事后分解不能单独确定原因。','For the '+lab(X.key==='general'?'general':'measured')+' COMSOL field, '+F(d.mean_share_pct,1)+'% of the full-domain mean squared error comes from the time-mean flow. This post hoc decomposition cannot identify a cause.')}</p>
 <p>${L('单个放大颈内动脉模型。两种波形都使用 MRI 的平均流量与峰值时间。参考速度经过处理，不能代表临床真值。','One enlarged ICA phantom. Both waveforms use the MRI mean flow and peak timing. The reference is a processed measurement. Clinical performance remains unknown.')}</p>
 <div class="row">${link('https://doi.org/10.13020/D6WX0S','DRUM · D6WX0S')}${link('https://doi.org/10.1371/journal.pone.0188323','Amili et al. · 2018')}</div>
 </section></div>`
}

function models(){
 const s=val().summary,p=val().planes['32.1'],keys=['general','scaled','fourier','ensemble','measured'];
 return `<section class="card pad gap content">
 ${cardTitle('layers',L('冻结预测的独立复算','Frozen prediction comparison'),flag(L('中等网格 · 固定 100% MRI','Medium mesh · 100% MRI input'),'info'))}
 <p>${L('下表固定使用同一网格和完整共同区域。第二列以 MRI 入口的 COMSOL 速度场为参照，第三列以实测 MRI 为参照。训练结束后锁定预测，再读入瘤内参考区。','This comparison uses the full shared volume on the medium mesh. The two error columns use different references. Predictions were frozen before the distal MRI field was evaluated.')}</p>
 <div class="scroll"><table><thead><tr><th>${L('方法','Method')}</th><th>${L('与 MRI 入口 CFD 的 RMSE','RMSE to MRI-driven CFD')} (mm/s)</th><th>${L('与实测 MRI 的 RMSE','RMSE to measured MRI')} (mm/s)</th><th>${L('32.1 mm 角误差','Angle error at 32.1 mm')}</th></tr></thead><tbody>${keys.map(k=>{
 const K='M_'+k,c=s[K];
 return `<tr class="${k==='ensemble'?'netline':''}"><td>${(['general','measured'].includes(k)?'COMSOL · ':'')+lab(k)}</td><td>${k==='measured'?L('参照','Reference'):fmt3(c.vs_mri_driven_cfd.rmse_m_s)}</td><td>${fmt3(c.full.rmse_m_s)}</td><td>${F(p[K].vs_mri.mean_angle_deg,3)}°</td></tr>`
 }).join('')}</tbody></table></div>
 <p>${L('谐波传递在上述迁移试验中比集成网络更接近 MRI 入口的 COMSOL 结果。训练只覆盖一个几何和一条波形，不能推断跨患者泛化。','Harmonic transfer approximated MRI-driven COMSOL more closely than the ensemble. Training involved one geometry and one waveform. Cross-patient performance is unknown.')}</p>
 <div class="row">${btn('bprotocol',L('训练与验证细节','Protocol'),'file-text')}${btn('bseal',L('下载锁定清单','Frozen file hashes'),'shield-check')}</div></section>`
}
export function shell(){
 if(X.tab==='meter')return title('ZENODO · 4D FLOW MRI',L('体模测流核对','Phantom inlet measurement'),'',group('btab',tabNames(),X.tab,L('试验类型','Experiment')))+metrology.shell();
 const m=mesh(),opts=trial()?[['points',L('预测点云','Predicted points'),'network']]:[['flow',L('流线','Streamlines'),'wind'],['points',L('点云','Points'),'network'],['shell',L('管壁','Wall'),'box']];
 const tg=trial()?amp(X.mix)+' · '+lab('ensemble'):lab(X.key)+' · '+m;
 const hint=sceneMode()==='shell'?`<div class="legend"><div><b>${L('蓝色 · 测量截面','Blue · Measurement plane')}</b></div></div>`:'';
 let hd=title(`<span class="kicker">DRUM</span> ${I('chevron-right',13)} 4D FLOW MRI ${I('chevron-right',13)} ${L('放大颈内动脉模型','Enlarged ICA model')}`,L('台架血流验证','Phantom flow evaluation'),'',group('btab',tabNames(),X.tab,L('试验类型','Experiment')));
 return hd+`<div class="pt-nav"><a class="out" href="#ptv">${L('查看另外两例实体模型的粒子跟踪测速','Particle tracking in two other physical models')}${I('arrow-up-right',14)}</a></div><div class="grid flow-grid bench-grid">
 <section class="card flowblock">${toolbar(sceneMode(),opts)}${plotframe([[trial()||X.key!=='general'?1:0,tg]],hint,16,.2)}</section>
 ${trial()?labPanel():summary()}</div>
 <div class="spread under"><span class="crumb"><b>${trial()?'PulseGuard · ×3':X.key==='ensemble'?lab(X.key):'COMSOL 6.2'}</b> · ${nfmt(D.bench.solvers[m].mesh.elements)} ${L('四面体','tetrahedra')} · 16 ${L('时相','phases')} · 7.92 s</span><div class="row">${trial()?btn('breset',L('使用台架波形','Reset to MRI'),'rotate-ccw','text'):inletBar()}</div></div>
 ${trial()?models():diag()}
 <div class="spread gap"><div class="row">${rawLink(L('汇总','Summary'),'summary')}${rawLink(L('各相位','Phases'),'phases')}${rawLink(L('截面','Sections'),'sections')}</div><span class="fine">${L('汇总数据来自固定方案，不随探索性设置更新。','Downloads contain the frozen study results. Interactive settings are separate.')}</span></div>`
}
const palettes=[
 [[22,77,157],[76,149,206],[243,245,249],[217,136,159],[158,37,76]],
 [[21,43,79],[32,80,136],[48,129,185],[122,192,219],[211,237,248]],
 [[247,241,245],[238,194,211],[213,130,162],[175,63,107],[95,28,68]]
];
function paintColor(v,style){
 const a=palettes[style],p=num(style===0?(v+120)/240:v/120,0,1)*4,k=Math.min(Math.floor(p),3);
 return 'rgb('+a[k].map((c,i)=>Math.round(c+(a[k+1][i]-c)*(p-k))).join(',')+')'
}
const grid_cache=new WeakMap();
function grid(){
 const map=D['map_'+X.x];
 if(!grid_cache.has(map)){
  const axis=[0,1].map(i=>map.yz.map(v=>v[i]));
  const lo=axis.map(v=>Math.min(...v)),hi=axis.map(v=>Math.max(...v)),size=lo.map((v,i)=>hi[i]-v+1),dc={};
  const ary=k=>dc[k]??=parseArray(map[k],Int16Array);
  const center=map.yz.map(([i,j])=>(i-(lo[0]+hi[0])/2)**2+(j-(lo[1]+hi[1])/2)**2);
  grid_cache.set(map,{map,lo,hi,size,ary,mid:center.indexOf(Math.min(...center))})
 }
 return grid_cache.get(map)
}
function maps(){
 const {map,lo,hi,size,ary,mid}=grid(),j=S.t;
 if(X.index<0||X.index>=map.n.length)X.index=mid;
 const read=(k,i)=>ary(k===0?'measured_mri':full())[(((k===2?2:X.type)*16+j)*map.n.length+i)]*.01;
 const i=X.index;
 const xyz=map.yz[i].map((d,h)=>map.origin_yz_mm[h]+map.offset_mm+d*map.pitch_mm);
 for(const a of $$('.map')){
  const box=canvas(a);if(!box)continue;
  const {g,w,h}=box,k=+a.dataset.map;
  const pitch=Math.min((w-24)/size[0],(h-24)/size[1]),dx=(w-size[0]*pitch)*.5,dy=(h-size[1]*pitch)*.5;
  const px=(x,y)=>[dx+(x-lo[0])*pitch,dy+(hi[1]-y)*pitch];
  a._loc=([mx,my])=>map.yz.findIndex(([a,b])=>a===lo[0]+Math.floor((mx-dx)/pitch)&&b===hi[1]-Math.floor((my-dy)/pitch));
  map.yz.forEach(([x,y],id)=>{
    const [u,v]=px(x,y);g.fillStyle=paintColor(read(k,id),k===2?2:X.type);g.fillRect(u,v,pitch+.24,pitch+.24)
  });
  let [u,v]=px(...map.yz[i]);g.strokeStyle='#10223e';g.lineWidth=3;g.strokeRect(u,v,pitch,pitch);g.strokeStyle='#fff';g.lineWidth=1.65;g.strokeRect(u,v,pitch,pitch);
  g.fillStyle=S.dark?'#c9d6ed':'#57647b';g.font='12px Segoe UI';g.textAlign='left';g.fillText('z ↑',9,17);g.fillText('y →',w-35,h-11)
 }
 const tip=$('#tileInfo');
 if(tip)tip.innerHTML=`<span>${L('时相','Phase')} ${F(100*j/16,2)}%</span><span>(y, z) = (${F(xyz[0],1)}, ${F(xyz[1],1)}) mm · n = ${map.n[i]}</span><span>MRI <b>${mm(read(0,i))}</b></span><span>${lab(X.key)} <b>${mm(read(1,i))}</b></span><span>${L('平均矢量差模长','Mean error norm')} <b>${mm(read(2,i))}</b></span>`
}
function mapBind(a){
 a.onpointerdown=e=>{const r=a.getBoundingClientRect(),i=a._loc?.([e.clientX-r.left,e.clientY-r.top]);if(i>=0){X.index=i;maps()}};
 a.onkeydown=e=>{
  const arrows=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'],d=arrows.indexOf(e.key);if(d<0)return;
  e.preventDefault();
  const g=grid(),[a,b]=g.map.yz[X.index],dir=[-1,1,1,-1][d],ids=g.map.yz.map(([i,j],k)=>[k,d<2?(i-a)*dir:(j-b)*dir,d<2?Math.abs(j-b):Math.abs(i-a)]).filter(v=>v[1]>0).sort((x,y)=>x[2]-y[2]||x[1]-y[1]);
  if(ids.length){X.index=ids[0][0];maps()}
 }
}
function scene(){
 const trialView=trial(),k=field(),raw=D[k+'_uv'];
 const uv=trialView?forecast:raw?{uv:new Int16Array(raw),factor:.00002}:null;
 renderScene($('.vessel'),{obj:'bench',inlet:1,raw:D['shape_'+mesh()],mode:sceneMode(),trace:D[k],points:uv,it:S.t,limit:.2,
  jet:trialView?null:plane()[full()].jet_m_s[S.t],seg:trialView?null:X.x,labels:true})
}
function labDraw(){
 $('#mixnum').textContent=F(100*X.mix,0)+'%';$('#mix').value=Math.round(100*X.mix);
 $('.modeltag b').textContent=amp(X.mix)+' · '+lab('ensemble');
 const z=forecast,d=z.delta;
 $('#compute').innerHTML=`<div class="stats">${stat(L('节点','Nodes'),nfmt(z.count))}${stat(L('推理时间','Compute time'),F(z.ms,1),'ms')}</div>${d===null?checkRow('info',L('平均入口流量','Mean flow'),F(avg(z.q),4)+' mL/s'):checkRow('ok',L('探针对照的最大差','Max probe discrepancy'),d.toExponential(1)+' m/s',L('核对离线输出与浏览器预测。','Offline vs in-browser network output.'))}`
}
export function draw(){
 if(X.tab==='meter')return metrology.draw();
 if(!$('#wave')||!D.bench)return;const t=S.t,d=D.bench,r=val(),v=trial();
 scene();tick([d.flow.generic,v?forecast.q:d.flow.mri],[lab('general'),v?L('混合','Blend'):lab('measured')],7920,t,v||X.key!=='general'?1:0);
 if(v)return;
 const names=['general','measured'].map(q=>mesh()+'_'+q),z=plane();
 chart($('#berr'),names.map(s=>asmm(r.summary[s][X.roi].phase_rmse_m_s)),t,{fill:true});
 chart($('#bangle'),names.map(s=>z[s].vs_mri.angle_deg),t,{fill:true});
 const T=z[full()],mri=z.measured_mri;
 $('#breading').innerHTML=`<table><thead><tr><th>${L('时相','Phase')} ${F(t*100/16,2)}%</th><th>${L('正向流量','Forward flow')} (mL/s)</th><th>${L('净流量','Net flow')} (mL/s)</th><th>${L('射流矢量','Jet vector')} (mm/s)</th><th>${L('角误差','Angle error')}</th></tr></thead><tbody>${[mri,T].map((q,i)=>`<tr><td>${i?lab(X.key):lab('measured_mri')}</td><td>${F(q.qin_ml_s[t],3)}</td><td>${F(q.net_ml_s[t],3)}</td><td class="mono">[${asmm(q.jet_m_s[t]).map(x=>F(x,2)).join(', ')}]</td><td>${i?F(q.vs_mri.angle_deg[t],3)+'°':L('参照','Reference')}</td></tr>`).join('')}</tbody></table>`;
 maps()
}
export function bind(api){
 if(X.tab==='meter')return;
 controls($('.vessel'),'bench',scene);
 if(trial()){
  let req;
  $('#mix').oninput=e=>{
   const next=+e.target.value/100;
   $('#mixnum').textContent=F(100*next,0)+'%';api.stop();
   cancelAnimationFrame(req);req=requestAnimationFrame(()=>{
    if(S.loading||S.page!=='bench'||!trial())return;
    X.mix=next;predict();labDraw();draw()
   })
  };labDraw()
 }else $$('.map').forEach(mapBind)
}

function table(all){
 const cols=['MRI_weight','phase_index','time_s','inlet_mL_s','node_0based','x_mm','y_mm','z_mm','vx_m_s','vy_m_s','vz_m_s'];
 const {count,uv,q,mix}=forecast,x=parseArray(D.shape_M.x);
 const parts=['\uFEFF'+cols.join(',')+'\r\n'];
 for(let t=0;t<16;t++){
  if(!all&&t!==S.t)continue;
  const s=[mix,t,F(7.92*t/16,4),F(q[t],8)].join(',')+',';
  let rows=[];
  for(let i=0;i<count;i++){
   const u=3*i,p=t*3*count+u;
   rows.push(s+[i,F(x[u],6),F(x[u+1],6),F(x[u+2],6),uv[p],uv[p+1],uv[p+2]].join(','))
  }
  parts.push(rows.join('\r\n')+'\r\n')
 }
 save('PulseGuard-DRUM-'+Math.round(100*mix)+'pct-'+(all?'all':'p'+S.t)+'.csv',new Blob(parts,{type:'text/csv;charset=utf-8'}))
}
export async function action(k,v,el,api){
 if(k==='btab'){
   if(v==='meter')S.expanded=false;
   X.tab=v;history.replaceState(null,'','#bench?'+v);
   await api.render();return
 }
 if(X.tab==='meter')return metrology.action(k,v,api);
 const b=D.bench;
 if(k==='bprotocol'){
  modal(L('台架协议与数据核验','Bench protocol and data checks'),`<div class="content">
   <h3>${L('空间分离的测量','Separate measurement regions')}</h3>
   <p>${L('同一次扫描提供入口和参考。沿上游直管 y = 150–162 mm，在 z ≥ 48 mm 的 21 个位置积分 −v 分量并平均。两入口均值为 6.5091 mL/s，共用峰时与前七阶谐波表示。远端 x > 32.1 mm 以及三个截面的 16 相位速度用于评估。','The same scan supplies input and reference. We averaged the integral of −v over 21 upstream sections at y = 150–162 mm and z ≥ 48 mm. Both waveforms share mean flow (6.5091 mL/s), peak timing and seven harmonics. Evaluation uses the distal volume x > 32.1 mm and three sections across 16 phases.')}</p>
   <h3>${L('有限元解','Finite elements')}</h3>
   <p>${L('刚性壁面、抛物线入口、零表压出口。密度 1,060 kg/m³，黏度 2.12 mPa·s。COMSOL 6.2 使用线性速度与压力，计算三个周期，每周期 128 个标称时间步。图中流线来自同相位瞬时场，色标上限为 0.2 m/s。','Rigid wall, parabolic inflow and zero outlet gauge pressure. Density 1,060 kg/m³ and viscosity 2.12 mPa·s. COMSOL 6.2 used linear velocity and pressure, three cycles and 128 nominal steps per cycle. Instantaneous streamlines use a 0.2 m/s display limit.')}</p>
   <p>${L('矢量 RMSE 先对三个分量的误差平方求和，再对所有样点与时相平均并开方。相对误差用 MRI 速度均方根归一化。误差使用原始计算精度，浏览器图形使用量化副本。','Vector RMSE is the square root of the space–time mean of the sum of three squared component errors. Relative error uses the RMS MRI speed. Metrics use unquantized fields. The viewer uses compact copies.')}</p>
   <h3>${L('点云试验','Learned point fields')}</h3>
   <p>${L('3 个随机种子分别训练 6,400 步。将坐标相关的空间系数与时间网络的 24 项权重相乘，再对三个模型取平均。网页使用已计算的网格空间系数，逐波形重新执行时间网络。模型只支持此台架几何。','Three seeds ran for 6,400 updates each. Each prediction multiplies stored spatial coefficients by 24 outputs of a temporal network. The browser recomputes the temporal networks for the requested waveform and averages the three models. This experiment is specific to the phantom geometry.')}</p>
   <p>${L('在读取远端场作比较前，本机记录了 '+Object.keys(b.seal.sha256).length+' 份文件的哈希。此记录用于检查文件一致性，未进行外部预注册。','A local manifest recorded '+Object.keys(b.seal.sha256).length+' file hashes before distal evaluation. This is an integrity record without external preregistration.')}</p>
   <div class="row gap">${btn('bseal',L('文件哈希','File hashes'),'download')}${link('https://doi.org/10.13020/D6WX0S','DRUM · D6WX0S')}</div></div>`);return
 }
 if(k==='bseal'){save('PulseGuard-DRUM-seal.json',JSON.stringify(b.seal,null,2));return}
 if(k==='bcsv'||k==='ball'){api.stop();draw();table(k==='ball');return}
 if(k==='bwaves'){
  csv('PulseGuard-wave-'+Math.round(X.mix*100)+'.csv',[['phase','time_s','measured_mL_s','generic_matched_mL_s','MRI_harmonic_mL_s','MRI_weight','blended_mL_s'],...forecast.q.map((q,t)=>[t,7.92*t/16,b.flow.mri_q_ml_s[t],b.flow.generic[t],b.flow.mri[t],X.mix,q])]);return
 }
 if(k==='bpeak'){api.stop();api.setPhase(maxi(val().summary[full()][X.roi].phase_rmse_m_s));$('.flowblock')?.scrollIntoView({block:'center'});return}
 if(k==='btype'){X.type=Number(v)}
 else if(k==='bx'){X.x=v;X.index=-1}
 else if(k==='bcase'){X.key=v}
 else if(k==='bmesh'){X.mesh=v;if(v==='F'&&X.key==='ensemble')X.key='measured'}
 else if(k==='broi')X.roi=v;
 else if(k==='breset')X.mix=1;
 else if(k==='mode'&&!trial())X.view=v;
 else return;
 await api.render()
}


export function agentReading(){
 const phase=S.t,n=frames(),tm=[L('时相','Phase'),(phase+1)+' / '+n];
 if(X.tab==='meter'){
  const u=S.meter,d=D.meter.acquisitions[u.k],v=metrology.meterTrace(d,u.mask,u.background);
  const m=metrology.traceMetrics(v,D.meter.acquisitions['17'].series['50'],D.meter.nominal);
  const title=(u.k==='17'?'E1':'E2')+' · VENC '+d.venc+' cm/s · '+u.mask+'% · '+(u.background==='yes'?L('已扣背景','Background subtracted'):L('未扣背景','Uncorrected'));
  const metrics=[tm,[L('入口流量','Inlet flux'),F(v[phase],3)+' mL/s'],[L('周期均值','Cycle mean'),F(m.v,3)+' mL/s'],[L('相对设定值','Vs nominal'),F(m.delta,2)+'%'],[L('峰值时刻','Peak time'),m.peak*40+' ms'],[L('设定值','Nominal flow'),F(D.meter.nominal,1)+' mL/s']];
  return {title,metrics,phase,frames:n,refs:['PG47','PG48'],note:L('这是同一物理体模的测流复核。改变阈值或凝胶背景校正会改变均值。九个相邻截面相互相关，不能当作九次独立扫描。','This checks flow in one physical phantom. The threshold and gel correction affect the mean. The nine adjacent planes are correlated samples within a scan.')}
 }
 if(trial()){
  const q=forecast.q;
  return {title:'DRUM · '+lab('ensemble'),phase,frames:n,metrics:[tm,[L('MRI 权重','MRI weight'),F(100*X.mix,0)+'%'],[L('入口流量','Inlet flux'),F(q[phase],3)+' mL/s'],[L('周期均值','Cycle mean'),F(avg(q),3)+' mL/s']],refs:['PG23'],note:L('三模型均由通用波形训练。改变混合权重会在本机重算，混合输入没有对应的独立体模扫描。','Three models trained on the generic waveform recompute locally. Intermediate blends lack a matching independent phantom scan.')}
 }
 const a=val().summary[full()][X.roi];
 return {title:'DRUM · '+mesh()+' · '+lab(X.key)+' · '+ROI(X.roi),phase,frames:n,metrics:[tm,[L('当前相 RMSE','Frame RMSE'),F(1000*a.phase_rmse_m_s[phase],3)+' mm/s'],[L('周期 RMSE','Cycle RMSE'),F(1000*a.rmse_m_s,3)+' mm/s'],[L('相对误差','Relative error'),F(a.relative_pct,2)+'%'],[L('截面位置','Section'),X.x+' mm'],[L('平均夹角','Mean angle'),F(angle(full()),3)+'°']],refs:['PG23'],note:L('速度误差按所选三维区域计算，夹角取指定二维截面。实测参照来自放大的颈内动脉实体体模。结论不能直接推广到患者。','Velocity error uses the selected 3D region. Angles refer to the selected 2D plane. The enlarged ICA phantom supplies the MRI reference. These data alone cannot establish patient accuracy.')}

}
