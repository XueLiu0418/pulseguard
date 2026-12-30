import {$,$$,S,D,L,I,ea,F,data,avg,active,btn,icons,group,stat,title,cardTitle,flag,modal,toast,save,csv,parseArray,cases,inletTitle,rec} from './core.js';
import {cohortRuns,switchAnatomy,caseName,pretty} from './study.js';
import {ids} from './release.js';
import {renderScene,controls} from './viewer.js';
import {chart,tick,plotframe} from './plots.js';
import {pgWave} from './network.js';
import {unpack,inferField,verifyField,integrate,project,assess,degrees} from './operator.js';
import {digest} from './language.js';
import {compareCard,refreshCompare} from './study_note.js';
import {bridgeCard,referenceFor,bindBridge,disableBridge,actBridge} from './bridge.js';

const state={id:'',model:'oc_weak',cut:'none',mode:'dual',overlay:true,source:'measured',draft:'',seed:0};
const st=state;
const operators=new Map();
const netnames=()=>({oc_weak:L('Oseen · 点云与物理约束','Oseen · Point + physics'),oc_data:L('Oseen · 监督学习','Oseen · Point only'),oseen:L('Oseen · 无学习基线','Oseen · Baseline'),weak:L('Stokes · 点云与物理约束','Stokes · Point + physics'),data:L('Stokes · 监督学习','Stokes · Point only'),stokes:L('Stokes · 无学习基线','Stokes · Baseline')});
const arm=v=>v.replace(/^oc_/,''),baseline=v=>['stokes','oseen'].includes(v),conv=v=>v==='oseen'||v.startsWith('oc_');
const constraints=()=>({none:L('不校正','None'),attached:L('贴壁界面','Attached'),hull:L('投影凸包','Hull')});
const srcname=k=>({general:inletTitle(0),measured:inletTitle(1),custom:L('自定义波形','Custom waveform'),section:L('测流截面','Flow section')})[k];
const opt=(p,k)=>Object.entries(p).map(([v,x])=>`<option value="${ea(v)}" ${v===k?'selected':''}>${ea(x)}</option>`).join('');
const textQ=q=>q.map(x=>F(x,5)).join(', ');
function checkWave(q){
 if(!Array.isArray(q)||![12,20].includes(q.length)||!q.every(x=>Number.isFinite(x)&&x>=1&&x<=4.5))throw Error(L('请输入 12 或 20 个等间隔流量，每项 1 到 4.5 mL/s。','Supply 12 or 20 uniformly spaced values from 1 to 4.5 mL/s.'));
 const fine=pgWave(q,1024);
 if(Math.min(...fine)<=0||Math.max(...fine)>5)throw Error(L('重采样时超出试算范围。请复核相邻流量。','The interpolated curve exceeds the research range. Review the samples.'));
 return q.length===20?q.slice():pgWave(q)
}
async function payload(key,desc){
 if(operators.has(key))return operators.get(key);
 const bin=await data(key+'.raw',key+'.bin');
 if(await digest(bin)!==desc.sha256)throw Error('SHA-256 · '+key);
 const x=unpack(bin,desc);operators.set(key,x);return x
}
function rollUp(y,a,calc,standard){
 const res=assess(y,a,calc,standard);
 return {...calc,...res}
}
async function solve({model=st.model,source=st.source,cut=st.cut,q=null,section=st.section}={}){
 const ticket=++st.seed,id=active().id,bank=conv(model)?'oseen':'holdout',key=bank+'_'+id, modeId=arm(model),p1=cohortRuns(id)[0];
 const [m,b,ref]=await Promise.all([data(key),data(active().shape),data(p1.code),data('holdout'),data('oseen'),data('transfer_set'),data('donors')]);
 if(m.mesh_sha256!==ref.mesh_sha256||id!==m.id||m.train.includes(id)||m.seal!==D[bank].seal||!!m.convective!==conv(model)||active().transfer&&m.lock!==D.transfer_set.lock)throw Error('Invalid anatomy or split');
 const idx=cases.indexOf(source);
 if(idx<0&&!q)q=st.q;
 const input=idx===-1?q:m.inputs[idx],wave=idx<0?checkWave(input):input;
 const matches=idx<0&&input.length===12&&wave.every((v,j)=>Math.abs(v-m.inputs[1][j])<1e-6);
 let matched=matches?'measured':idx<0?null:source;
 let [a,w,truth]=await Promise.all([payload(key,m.operator),baseline(model)?null:payload(key+'_'+modeId,m.models[modeId]),matched?payload('holdout_'+id+'_'+matched,m.refs[matched]):null]);
 if(!truth){
    truth=await referenceFor(m,a,input);if(truth)matched=truth.label
 }
 if(ticket!==st.seed||active().id!==id||S.page!=='fold')return;
 const preds=m.inputs.map(v=>inferField(m,a,modeId,w,v));
 const parity=verifyField(m,modeId,preds);
 const raw=idx<0?inferField(m,a,modeId,w,wave):preds[idx];
 const real=truth?rollUp(m,a,truth):null;
 const result=rollUp(m,a,project(m,a,raw,cut),real);
 const initial=raw===result||cut==='none'?result:rollUp(m,a,raw,real);
 const prior=source==='general'?null:rollUp(m,a,project(m,a,preds[0],cut));
 const delta=real?Float32Array.from(result.uv,(x,i)=>x-real.uv[i]):null;
 const record=real?{rmse:result.rmse,angle:result.angle,relative_l2_pct:result.rel}:null;
 const vv=result.rows.map(x=>x.jet);
 const mode=truth?st.mode==='dual'||st.mode==='trial'||st.mode==='reference'||st.mode==='diff'?st.mode:'dual':'trial';
 Object.assign(st,{id,m,a,model,cut,source,matched,matches,raw,result,initial,real,delta,prior,parity,q:input.slice(),wave,draft:textQ(input),stale:false,mode,section:source==='section'?section:null});
 rec('holdout',{id,model,cut,source,phase:S.t,disjoint:!m.train.includes(id),scores:record})
}
export async function setup(){
 if(S.foldRequest){
  const changes=S.foldRequest;delete S.matchFoldPreset;delete S.foldRequest;
  st.mode='dual';await solve(changes);return
 }
 if(S.foldTransfer){
  const z=S.foldTransfer;delete S.foldTransfer;delete S.matchFoldPreset;
  try{
    if(Math.abs(z.rr-896)>.01)throw Error(L('该模型的周期固定为 896 ms。','The model requires a period of 896 ms.'));
    checkWave(z.q);st.cut='none';st.mode='dual';await solve({source:'section',q:z.q,section:z});return
  }catch(e){toast(e.message);st.id=''}
 }
 if(st.id!==active().id||!st.result||S.matchFoldPreset){
   delete S.matchFoldPreset;
   st.cut='none';st.mode='dual';await solve({source:cases[S.k]});
 }
}
const oname=()=>L('试算','Prediction');
function setCases(){
 return `<select id="fold-id" aria-label="${L('测试病例','Test case')}" class="runchoice">${opt(Object.fromEntries(ids.map(i=>[i,'SUB-'+i+(cohortRuns(i)[0].transfer?(i==='024'?' ‡':' †'):'')])),active().id)}</select>`;
}
function scene(){
 const names={trial:oname(),reference:'COMSOL · P1/P1',diff:L('矢量误差','Vector error'),dual:L('并排对比','Compare')};
 const v=st.mode==='dual'?['trial','reference']:[st.mode];
 const items=st.real?['trial','reference','diff','dual']:['trial'];
 const parts=v.map((k,j)=>[k==='reference'?0:1,names[k]]);
 const tools=icons('foldcut','slice',L('显示或隐藏截面与射流','Show or hide the section and jet'),'aria-pressed="'+st.overlay+'"')+icons('resetcam','rotate-ccw',L('复位视角','Reset camera'))+icons('snap','camera',L('保存图像','Save image'))+icons('expand',S.expanded?'minimize':'maximize',L('切换全屏','Toggle full screen'));
 return `<section class="card flowblock"><div class="viewbar">${group('foldmode',items.map(k=>[k,names[k]]),st.mode,L('显示方式','View mode'),'small')}<div class="tools">${tools}</div></div>
 <div id="foldres" ${st.stale?'hidden':''}>${plotframe(parts,'',20,st.mode==='diff'?.6:1.2)}</div>
 <div id="foldwait" ${st.stale?'':'hidden'} class="pad">${L('波形已修改。请重新计算。','Waveform edited. Run inference to update the result.')}</div></section>`
}
function controlsPanel(){
 const train=st.m.train.map(j=>'SUB-'+j).join(' · ');
 return `<div class="stack"><section class="card pad">
 ${cardTitle('network',L('模型设置','Model settings'),flag(pretty(st.m.n)+L(' 点',' points'),'info'))}
 <label class="formpg">${L('预测方法','Predictor')}<select id="fold-net">${opt(netnames(),st.model)}</select></label>
 <p class="fine">${conv(st.model)?L('探索性改进。对流基线采用三个流量锚点。学习分支限制速度改变量，并保持外端口流量平衡。','Exploratory revision, with three Oseen flow anchors. The learned models bound velocity updates and balance total port flow.'):L('首轮架构采用单位流量 Stokes 解，速度随入口幅值线性缩放。','The original model starts with a unit-flow Stokes solution scaled linearly with flow.')}</p>
 <div class="formpg">${L('净流量校正','Zero-flux projection')}${group('fproj',Object.entries(constraints()),st.cut,L('校正截面','Constraint'),'small')}</div>
 <p class="fine">${st.cut==='hull'?L('凸包边缘位于流体内。这里故意用它校正，用于检验错误约束的影响。','This hull has free edges. Its use here is a deliberate test of an invalid constraint.'):st.cut==='attached'?L('仅调整内部顶点，使贴壁界面净流为零。动量与射流仍需独立核验。','This changes interior velocities to make the attached flux zero. Momentum and jet fidelity still need checking.'):L('可比较两种强制零净流的校正。所有误差都在同一贴壁界面评估。','Test two zero-flux projections. Jet and flux comparisons always use the attached section.')}</p>
 <div class="formpg"><div class="spread"><label for="fold-wave">${L('入口流量','Inlet flow')} <small>mL/s${st.source==='measured'?' · '+active().trace:st.section?.trace?' · '+ea(st.section.trace):''}</small></label>${btn('fold-sample',L('测流','Flow MRI'),'scan-line','text tiny')}</div>
 ${group('fsrc',[[0,L('通用','Generic')],[1,L('外部 MRI','Donor MRI')],['custom',L('自定义','Custom')]],st.stale?'custom':Math.max(-1,cases.indexOf(st.source))<0?'custom':cases.indexOf(st.source),L('波形来源','Waveform'),'small')}
 <textarea id="fold-wave" spellcheck="false" rows="4">${ea(st.draft)}</textarea></div>
 <p class="fine">${L('12 或 20 个等间隔值，范围 1–4.5，周期 896 ms。修改后先运行预测，再用同一波形的仿真复核。','Use 12 or 20 values from 1 to 4.5 over 896 ms without a duplicate endpoint. Run the prediction first, then compare with a simulation of the same wave.')}</p>
 <div class="spread gap-sm"><div class="row">${btn('fscale','−5%','','tiny','data-v="0.95"')}${btn('fscale','+5%','','tiny','data-v="1.05"')}</div>${btn('frun',L('运行预测','Run prediction'),'play','primary')}</div>
 <p id="fold-error" class="warn fine gap-sm" role="alert"></p>
 </section>
 ${bridgeCard(st)}${compareCard(st.stale?null:{kind:'catalog',q:st.q,rr:896})}
 <section class="card pad content">${cardTitle('shield-check',L('留出设计','Holdout design'))}
 <p>${L('训练病例','Training geometries')}<br><b>${train}</b></p>
 <p>${st.m.lock?(st.real?.catalog?L('本次测流来自 '+st.real.catalog+'，其波形及本例几何均未进入训练。预测在该波形仿真前冻结。','The active waveform from '+st.real.catalog+' and this geometry were withheld from training. Predictions were frozen before this waveform was simulated.'):L('原检验中的两条标准波形在本例首次仿真前锁定预测。通用波形参与过训练，sub-02 测流未参与。','The two original test predictions were frozen before simulation. Training used the generic waveform and excluded the sub-02 trace.')):L('本例全部时相、两个入口均未参与拟合。模型在训练时见过其他几何的同两条波形。','All phases and both traces from this anatomy were withheld. The same waveforms appear in the training geometries.')}</p>
 <p>${st.m.lock?(st.id==='024'?L('放宽规则后单列。联合分割未纳入 245 个瘤囊体素中的 2 个。','Separate relaxed case. The combined label missed two of 245 sac voxels.'):L('该几何通过严格筛选和六次独立端口平移检查。分叉部位未在原始标签中确认。','This geometry passed strict screening and six single-port shifts. The source label does not confirm a bifurcation site.')):st.id==='025'?L('此例含第三个出口，作为单独的挑战病例。','The third outlet makes this a separate challenge case.'):st.id==='023'?L('本例参与了方法开发，在本轮神经网络训练时整例留出。','This anatomy informed method development. Its labels were withheld in this fold.'):L('本例属于五个双出口几何之一。','This anatomy belongs to the five two-outlet geometries.')}</p>
 <p>${L('COMSOL 对照采用两个周期的 P1/P1 解。参考场存在离散误差。仅供科研，禁止用于临床。','The COMSOL comparison uses two-cycle P1/P1 fields. Numerical error remains in this reference. Research use only.')}</p>
 ${btn('fold-summary',L('九例误差表','Nine-case errors'),'table','text')}${btn('goto-predict',L('理想化模型 PG-01','Idealized PG-01'),'arrow-right','text')}</section></div>`
}


const avgKey=(arr,k)=>arr.every(x=>Number.isFinite(x[k]))?avg(arr.map(x=>x[k])):null;
const warning=()=>L('探索性预测，必须复核。降低残差不代表射流更准。','Exploratory prediction. A smaller residual alone does not establish a more accurate jet.');
function resultPanel(){
 const z=st.result,b=st.initial;
 const rr=avgKey(z.rows,'residual'),init=avgKey(b.rows,'residual');
 return `<div id="fold-metrics" ${st.stale?'hidden':''} class="stack">
 <section class="card pad">${cardTitle('chart-line',L('全周期评估','Whole-cycle evaluation'),flag(srcname(st.source),'info'))}
 <div class="stats">${st.real?stat(L('瘤内矢量误差','Sac vector RMSE'),F(z.rmse,2),'mm/s')+stat(L('平均角度误差','Mean angular error'),F(z.angle),'°'):stat(L('射流平均速度','Mean jet speed'),F(avgKey(z.rows,'speed'),3),'m/s')+stat(L('平均正流量','Mean positive flux'),F(avgKey(z.rows,'positive'),3),'mL/s')}
 ${stat(L('截面平均净流比','Mean residual'),F(rr),'%')}</div>
 <div class="callout warn">${I('circle-alert',17)} ${st.real?warning()+L(' 相对速度误差为 ',' Relative L2 velocity error is ')+F(z.rel)+L('%。','%.'):L('没有对应的仿真参照。下方只给出与通用入口预测的差异。','No matched simulation. Differences below use the generic prediction for comparison.')}
 ${st.real?.meta?L(' 已载入同一波形的仿真。',' Simulation uses this same waveform. ')+ea(st.matched):''}
 ${st.matches?L('这组 12 相流量在全部 20 个求值时刻与外部 MRI 预设相符，容差为 0.000001 mL/s。','These 12 samples match the MRI preset within 0.000001 mL/s at all 20 evaluation times.'):''}
 ${st.cut==='none'?'':L('校正前的贴壁净流比为 ',' Initial attached residual ')+F(init)+'%'+(st.real?' · RMSE '+F(b.rmse,2)+' mm/s · '+F(b.angle)+'°':'')}</div>
 <div class="grid half gap"><div><h3>${st.real?L('逐相角度误差','Angular error'):L('与通用波形的夹角','Angle vs generic')} <small>°</small></h3><div class="plot"><canvas id="fold-angle"></canvas></div></div>
 <div><h3>${L('贴壁界面净流比','Attached residual')} <small>%</small></h3><div class="plot"><canvas id="fold-res"></canvas></div></div></div>
 <div id="foldtable" class="scroll"></div>
 <p class="fine gap-sm">${L('箭头为流入加权三维射流的二维投影。点云配色在 1.2 m/s 饱和，误差图在 0.6 m/s 饱和。','The arrow projects the 3D inflow-weighted jet. Colour saturates at 1.2 m/s for speed and 0.6 m/s for vector error.')}</p>
 <div class="row gap-sm">${btn('fcsv',L('20 相结果','20-phase CSV'),'download','tiny')}${btn('fullcsv',L('速度与压力','Velocity and pressure'),'file-down','tiny')}${btn('fjson',L('复现参数','Run metadata'),'file-json','tiny')}</div>
 </section>
 <section class="card pad content">${cardTitle('cpu',L('如何得到这些结果','Computation details'))}
 <p>${L('每个公开几何先独立计算单位流量 Stokes 基线。神经网络共享处理各顶点，并对空间特征做均值和最大值汇聚。时间分支根据流量及其变化计算 12 个模态的系数，随后合成各点速度和压力。','A geometry-specific unit-flow Stokes prior is precomputed. The point network pools shared features by spatial mean and maximum. A temporal network maps the waveform and its changes to 12 coefficients to reconstruct velocity and pressure.')}</p>
 ${conv(st.model)?'<p>'+L('在 1.25、2.50 和 4.25 mL/s 处各做四次松弛对流迭代，对每单位流量场插值。区间外沿用最近的单位流量场。原始六例的误差影响了设计。新增三例在仿真前锁定预测。','Four relaxed advection iterations are run at 1.25, 2.50 and 4.25 mL/s. Unit-flow fields are interpolated inside this range and clamped outside it. Earlier errors informed the design. Predictions for the three new cases were locked before simulation.')+'</p>':''}
 <p>${L('物理约束分支在训练时使用弱形式的连续性和动量残差。网页显示 3 个随机种子的场均值。校正选项仅改变内部速度，保留原压力和端口速度。','The physics branch trains with weak continuity and momentum residuals. The browser averages three fields from distinct seeds. Projection changes interior velocities only and retains original pressure and port velocities.')}</p>
 <p>${L('本次时域计算','Temporal evaluation')} ${F(z.elapsed,1)} ms · ${L('积分与复核','Integration and checks')} ${F(z.ms,1)} ms. ${L('耗时不含离线计算、下载与渲染。','Excludes offline work, transfer and rendering.')}</p>
 ${st.section?.warnings?.length?'<p class="warn">'+L('截面或阈值敏感，请复核测流。','Check sensitivity to the plane or threshold.')+'</p>':''}
 ${st.section?'<p>'+L('截面输入','Section source')+' · '+ea(st.section.trace||'M1')+' · '+L('层号 ','Plane ')+ea(st.section.plane)+' · '+L('阈值 ','Threshold ')+F(st.section.cut*100,1)+'% · '+L('未配对','Unpaired')+'</p>':''}
 </section></div>`
}
export function shell(){
 return title(setCases()+I('chevron-right',14)+L('整例留出 · 896 ms','Held-out anatomy · 896 ms'),L('点云血流预测','Point-cloud flow prediction'),
 L('切换病例与入口波形，比较逐点预测、物理约束及独立保留的仿真结果。','Vary anatomy and inflow. Compare point predictions with a withheld simulation.'),
 `<a class="btn" href="#audit?case=${active().id}&amp;method=${st.model}&amp;projection=${st.cut}&amp;arm=${st.source==='general'?0:1}&amp;frame=${S.t+1}">${I('crosshair',15)}${L('预设误差图','Preset errors')}</a>`+btn('goto-aneug',L('跨几何泛化','Across geometries'),'layers')+btn('goto-flow',L('对应仿真','Simulation'),'wind')+btn('fold-summary',L('全组对照','All cases'),'table','primary'))+
 `<div class="grid"><div class="stack">${scene()}${resultPanel()}</div>${controlsPanel()}</div>`
}
function deviations(){
 return st.real?st.result.rows.map(x=>x.angle):st.result.rows.map((x,i)=>degrees(x.jet,st.prior.rows[i].jet))
}
export function draw(){
 if(!$('.vessel')||!st.result||st.stale||st.id!==active().id)return;
 const t=S.t,row=st.result.rows[t],rt=st.real?.rows[t];
 for(const el of $$('.vessel')){
    const ref=el.dataset.inlet==='0',diff=st.mode==='diff',uv=diff?st.delta:ref?st.real.uv:st.result.uv;
    renderScene(el,{obj:'mca',raw:D[active().shape],mode:'points',points:{uv,count:st.m.n},it:t,limit:diff?.6:1.2,labels:true,seg:st.overlay&&!diff?'distance':null,jet:ref?rt.jet:row.jet,overlay:st.overlay})
 }
 const g=st.source!=='general';
 tick(g?[st.m.inputs[0],st.wave]:[st.wave],g?[L('通用','Generic'),L('当前','Active')]:[L('通用','Generic')],896,t,g?1:0);
 const e=deviations();
 chart($('#fold-angle'),[e],t,{fill:true,digits:2});
 chart($('#fold-res'),[st.result.rows.map(x=>x.residual)],t,{fill:true,digits:2});
 $('#foldtable').innerHTML=`<table><thead><tr>${[L('时相 ','Phase ')+5*t+'%',L('流入','In')+' mL/s',L('净流比','Residual'),L('端口差','Ports'),L('射流','Jet')+' m/s'].map(t=>'<th>'+t+'</th>').join('')}</tr></thead><tbody>${[row,rt].filter(Boolean).map((r,i)=>`<tr><td>${i?'P1/P1':oname()}</td><td>${F(r.positive,4)}</td><td>${F(r.residual,3)}%</td><td>${F(r.imbalance,3)}%</td><td class="mono">[${r.jet.map(x=>F(x,3)).join(', ')}]</td></tr>`).join('')}</tbody></table>`
}
function summary(){
 const prior=conv(st.model)?'oseen':'stokes',bank=prior==='oseen'?'oseen':'holdout',groups=[prior,'data_ensemble','weak_ensemble'],c={...D[bank].per_case,...D.transfer_set[prior]},k=st.cut;
 const name=L('矢量 RMSE，单位 mm/s','Vector RMSE in mm/s');
 modal(L('按整例留出的误差','Errors on held-out anatomies'),`<div class="content">
 <p>${L('下表比较两条预置波形的平均误差。每个病例都在训练前整例划出，模型仅在其他病例上拟合。零净流校正与当前设置一致。','Rows average the two preset waveforms. Each anatomy was held out from its training fold. Results use the current projection setting.')}</p>
 <div class="spread"><b>${name}</b>${flag(constraints()[k],'info')}</div>
 <div class="scroll"><table><thead><tr>${['ID',prior==='oseen'?'Oseen':'Stokes',L('监督模型','Supervised'),L('物理约束','Physics'),L('物理约束角误差','Physics angle'),L('物理约束相对误差','Physics relative')].map(t=>'<th>'+t+'</th>').join('')}</tr></thead>
 <tbody>${[...ids.filter(x=>x!=='025'&&!cohortRuns(x)[0].transfer),'025','044','049','024'].map(i=>{
   const r=groups.map(g=>c[i][g+'_'+k]);return `<tr class="${i===st.id?'netline':''}"><td>${btn('fold-switch','SUB-'+i+(i==='025'?' *':cohortRuns(i)[0].transfer?(i==='024'?' ‡':' †'):''),'','tiny','data-v="'+i+'"')}</td>${r.map(v=>'<td>'+F(v.sac_rmse_mm_s,2)+'</td>').join('')}<td>${F(r[2].jet_error_deg)}°</td><td>${F(r[2].sac_rel_l2_pct,1)}%</td></tr>`
 }).join('')}</tbody></table></div>
 <p>${L('先对三个种子的预测场求均值，再计算瘤内加权误差。单次训练结果收录在逐项 CSV 中。SUB-025 有三个出口，作为额外挑战。','Metrics use the mean field of the three seeds. The CSV also includes individual runs. SUB-025 has three outlets and is a separate challenge.')}</p>
 <p>${L('† 044、049 的几何和外部入口在锁定模型后才加入。‡ 024 单独采用放宽筛选。这三例的两条波形分开列在下表。','† Geometries 044 and 049 and the sub-02 waveform were added after model design. ‡ Case 024 used relaxed eligibility. Their two traces are listed separately below.')}</p>
 <h3>${L('锁定预测后生成的仿真参照','Simulations after prediction lock')}</h3>
 <div class="scroll"><table><thead><tr>${['ID',L('入口','Input'),'Stokes + '+L('物理','physics'),'Oseen + '+L('物理','physics'),L('Oseen 角误差','Oseen angle'),L('Oseen 净流比','Oseen residual')].map(t=>'<th>'+t+'</th>').join('')}</tr></thead><tbody>${['044','049','024'].map(i=>['general','measured'].map((src,l)=>{
 const [y,x]=['stokes','oseen'].map(s=>D.transfer_set[s][i]['weak_ensemble_'+k].by_trace[src]);
 return '<tr><td>'+i+(i==='024'?' ‡':' †')+'</td><td>'+(l?'sub-02':L('通用','Generic'))+'</td><td>'+F(y.sac_rmse_mm_s)+'</td><td>'+F(x.sac_rmse_mm_s)+'</td><td>'+F(x.jet_error_deg)+'°</td><td>'+F(x.mean_attached_residual_pct)+'%</td></tr>'
 }).join('')).join('')}</tbody></table></div>
 <p class="fine">SHA-256 · ${D.transfer_set.lock.slice(0,24)}…　<a href="./data/transfer_lock.json" download>${L('下载锁定记录','Prediction lock')}</a>　<a href="./data/transfer_set.csv" download>${L('下载逐项结果','Transfer CSV')}</a></p>
 <h3>${L('五个双出口病例的中位数','Median across the five two-outlet cases')}</h3>
 <div class="scroll"><table><thead><tr>${[L('方法','Method'),'RMSE (mm/s)',L('角误差','Angle')+' (°)',L('净流比','Residual')+' (%)'].map(t=>'<th>'+t+'</th>').join('')}</tr></thead><tbody>${['holdout','oseen'].map(h=>[h==='holdout'?'stokes':'oseen','data_ensemble','weak_ensemble'].map(g=>{
 const r=D[h].five_cases[g+'_'+k],key=(h==='oseen'&&g!=='oseen'?'oc_':'')+g.replace('_ensemble','');
 return '<tr class="'+(key===st.model?'netline':'')+'"><td>'+netnames()[key]+'</td>'+['sac_rmse_mm_s','jet_error_deg','mean_attached_residual_pct'].map(v=>'<td>'+F(r[v].median,2)+'</td>').join('')+'</tr>'
 }).join('')).join('')}</tbody></table></div>
 <p class="callout warn">${L('Oseen 架构使用了首轮误差来改进设计。五例对照属于探索性分析。','The Oseen design was informed by earlier errors. The five-case comparisons are exploratory. ')}${warning()}</p><a class="btn tiny" href="./data/${bank}.csv" download="PulseGuard-${bank}.csv">${I('download',16)}${L('下载逐项 CSV','Per-run CSV')}</a></div>`,true)
}


function stale(api){
 api.stop();st.stale=true;disableBridge();refreshCompare(null);st.draft=$('#fold-wave').value;
 $('#foldres').hidden=true;$('#fold-metrics').hidden=true;$('#foldwait').hidden=false;
 for(let el of $$('[data-act="fsrc"]'))el.setAttribute('aria-pressed',String(el.dataset.v==='custom'));
 for(let el of $$('.viewbar button'))el.disabled=true
}
function getCustom(){
 const q=st.draft.trim().split(/[\s,，;；、]+/).map(s=>/^[0-9]+(?:\.[0-9]+)?$/.test(s)?+s:NaN);
 checkWave(q);return q
}
function download(what){
 const {m,source,id,result:z}=st,h=`PulseGuard-SUB-${id}-${st.model}-${st.cut}-${source}`;
 if(what==='fjson'){
   save(h+'.json',JSON.stringify({test:id,training:m.train,trace:source,profile_mL_s:st.q,applied_mL_s:st.wave,period_ms:896,section:st.section,solver_reference:st.real?'P1/P1 cycle 2 / '+st.matched:null,
       reference_provenance:st.real?.meta||null,source_anatomy:'OpenNeuro ds005096',paired:false,clinical_use:false,mesh_sha256:m.mesh_sha256,seal:m.seal,operator_sha256:m.operator.sha256,
       method:st.model,model_hashes:m.models[arm(st.model)]?.model_sha256,seeds:baseline(st.model)?[]:m.seeds,aggregation:baseline(st.model)?'deterministic':'average fields first',family:conv(st.model)?'Oseen':'Stokes',transfer_lock:m.lock||null,zero_flux:st.cut,
       sampled_max_abs_error:st.parity,elapsed_ms:z.elapsed,quadrature_ms:z.ms,
       rmse_mm_s:z.rmse,angle_deg:z.angle,rel_l2_pct:z.rel,attached:z.rows},null,2));return
 }
 if(what==='fcsv'){
   csv(h+'-metrics.csv',[['phase_pct','ms','prescribed_mL_s','integrated_inlet_mL_s','ports_pct','Qplus_mL_s','Qout_mL_s','attached_net_mL_s','hull_net_mL_s','residual_pct','u_m_s','v_m_s','w_m_s','speed_m_s','RMSE_mm_s','angle_error_deg','angle_to_generic_deg'],...z.rows.map((r,i)=>[5*i,44.8*i,st.wave[i],r.inlet,r.imbalance,r.positive,r.out,r.net,r.hull,r.residual,...r.jet,r.speed,r.rmse,r.angle,st.prior?degrees(r.jet,st.prior.rows[i].jet):null])]);return
 }
 const xyz=parseArray(D[active().shape].x);
 let parts=['\uFEFFphase_pct,node_index,x_mm,y_mm,z_mm,u_m_s,v_m_s,w_m_s,p_Pa\r\n'];
 for(let t=0;t<20;t++){
   let rows=[];
   for(let i=0;i<m.n;i++){
     const b=3*(m.n*t+i),n=3*i;
     rows.push([t*5,i,...xyz.subarray(n,n+3),...z.uv.subarray(b,b+3),z.p[t*m.n+i]].map((x,j)=>j<2?x:x.toPrecision(9)).join(','))
   }
   parts.push(rows.join('\r\n')+'\r\n')
 }
 save(h+'-fields.csv',new Blob(parts,{type:'text/csv;charset=utf-8'}))
}
export function bind(api){
 for(const el of $$('.vessel'))controls(el,'mca',draw);
 $('#fold-id').onchange=e=>{changeStudy(e.target.value,api).catch(e=>toast(e.message))};
 $('#fold-net').onchange=e=>{act('fmodel',e.target.value,e.target,api).catch(e=>toast(e.message))};
 $('#fold-wave').oninput=()=>stale(api);
 bindBridge(st,async q=>{
    api.stop();st.mode='dual';await solve({source:'custom',q});
    if(S.page==='fold')await api.render()
 });
 if(st.stale)stale(api)
}
async function changeStudy(id,api){
 if(!ids.includes(id))return;
 api.stop();switchAnatomy(id);await api.render();window.scrollTo(0,0)
}
async function act(k,v,el,api){
 if(k.startsWith('pg-'))return actBridge(k,st);
 if(k==='fold-summary')return summary();
 if(k==='fold-switch'){$('#dialog').close();return changeStudy(v,api)}
 if(k==='fold-sample'){S.im.tab='mri';location.hash='image?mri';return}
 if(['fullcsv','fcsv','fjson'].includes(k)){if(!st.stale)download(k);return}
 if(st.stale&&['fproj','fmodel'].includes(k)){
  $('#fold-net').value=st.model;$('#fold-error').textContent=L('请先运行已编辑的波形，或恢复预设。','Run the edited wave first or restore a preset.');return
 }
 if(k==='foldmode'){st.mode=v;await api.render();return}
 if(k==='foldcut'){st.overlay=!st.overlay;await api.render();return}
 if(k==='fsrc'&&v==='custom'){$('#fold-wave').focus();$('#fold-wave').select();stale(api);return}
 if(!['frun','fscale','fmodel','fsrc','fproj'].includes(k))return;
 api.stop();const e=$('#fold-error');e.textContent='';const changes={};
 try{
    if(k==='fscale'){
      const q=(st.stale?getCustom():st.q).map(y=>y*Number(v));checkWave(q);
      $('#fold-wave').value=textQ(q);stale(api);return
    }
    if(k==='frun'&&st.stale){changes.q=getCustom();changes.source='custom'}
    if(k==='fsrc')changes.source=cases[+v];
    if(k==='fmodel')changes.model=v;
    if(k==='fproj')changes.cut=v;
    el.disabled=true;$('#fold-wave').disabled=true;await solve(changes);
    if(S.page==='fold')await api.render()
 }catch(err){
   el.disabled=false;if($('#fold-wave'))$('#fold-wave').disabled=false;e.textContent=err.message;
   if($('#fold-net'))$('#fold-net').value=st.model
 }
}
export const action=act;


export function agentReading(){
 const title=st.id+' · '+netnames()[st.model]+' · '+srcname(st.source),refs=['PG27','PG28','PG29','PG30','PG35'];
 if(st.stale||!st.result)return {title,metrics:[],refs,note:L('入口已改动，需重算。旧预测不能解释这条波形。','The inlet has changed. Recompute before interpreting this waveform.')};
 const v=st.result,p=v.rows[S.t];
 const metrics=[[L('时相','Phase'),(S.t+1)+' / '+v.rows.length],[L('射流速率','Jet speed'),F(p.speed,4)+' m/s'],[L('当前净流比','Frame residual'),F(p.residual,2)+'%']];
 if(st.real)metrics.push([L('全周期 RMSE','Cycle RMSE'),F(v.rmse,2)+' mm/s'],[L('平均角度误差','Mean angle error'),F(v.angle,2)+'°']);
 const note=(st.real?L('用留出几何的 COMSOL 速度场评估。','The reference is COMSOL on held-out anatomy. '):L('这条波形没有配对的 COMSOL 参照，无法给出误差。','This waveform has no paired COMSOL field for error calculation. '))+warning();
 return {title,metrics,note,refs,phase:S.t,frames:v.rows.length}

}
