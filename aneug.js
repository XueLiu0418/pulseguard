import {$,$$,D,S,L,I,F,num,data,ea,rec,btn,group,title,cardTitle,icons,link,toast,save,csv,modal} from './core.js';
import {chart,toolbar,plotframe} from './plots.js';
import {gradient,resetCam} from './viewer.js';
import {readShape,frames as T,points as N,validate,metrics,delta} from './aneug_net.js';
import {display,interact,pointSpeed,frameAt,worst} from './aneug_paint.js';
import {fieldDifference,pointDifference} from './vector_reading.js';
import {splitCard,splitReadout,saveDiagnostics,explain,probeCycle,vsNearest} from './aneug_details.js';
import {agExport,agTable} from './aneug_records.js';
const z=S.ag??={id:'stable_11',seed:'129',point:-1,depth:0,mode:'both',plot:'field'};
let main=null,worker=null,request=0,generation=0;
const study=()=>D.aneug;
const current=()=>study().cases[z.id];
const chosen=()=>z.seed==='ensemble'?current().ensemble:current().models.find(x=>String(x.seed)===z.seed).scores;
const label=()=>z.seed==='ensemble'?L('三模型平均','Ensemble'):L('种子 ','Seed ')+z.seed;
const visible=()=>S.page==='aneug'&&$('#ag');
export const frames=()=>T;
export const camera=()=>'aneug';
export const caption=()=>z.id+' · '+label()+' · AneuG-Flow · Ding et al. · CC BY-SA 4.0';
const sceneNames=()=>({ref:L('CFD 参照','CFD reference'),net:L('点云预测','Point prediction'),error:L('矢量误差','Vector error')});
const views=()=>z.mode==='both'?['ref','net']:[z.mode];
export function leave(){request++;generation++;worker?.terminate();worker=null;main=null}
export async function setup(){
 const k=++request;
 await Promise.all([data('aneug','aneug/study.json'),data('agComponents','aneug_components.json').catch(()=>null)]);
 if(k!==request||S.page!=='aneug')return;
 const args=new URLSearchParams(location.hash.split('?')[1]||'');
 let id=args.get('id'),seed=args.get('seed');
 if(id&&Object.keys(study().cases).includes(id))z.id=id;
 if(seed&&['129','230','331','ensemble'].includes(seed))z.seed=seed;
 if(main?.id===z.id){
  if(main.seed!==z.seed){worker?.terminate();worker=null;generation++;Object.assign(main,{seed:z.seed,prediction:null,verified:null,error:'',progress:null})}
  return
 }
 worker?.terminate();worker=null;generation++;main=null;
 const record=current();
 const res=await fetch('./data/aneug/'+record.file);
 if(!res.ok)throw Error('HTTP '+res.status);
 const mesh=await validate(await res.arrayBuffer(),record);
 if(k!==request||S.page!=='aneug')return;
 const shape=readShape(record,mesh);
 const wall={x:shape.w,f:shape.faces,tags:new Uint8Array(shape.faces.length/3).fill(4),sac:new Uint8Array(shape.w.length/3)};
 main={id:z.id,seed:z.seed,shape,wall,mesh,ref:null,prediction:null,verified:null,error:'',progress:null};
 if(!z.persistPhase)S.t=record.inflow.indexOf(Math.max(...record.inflow));
 z.point=-1;z.depth=0;z.persistPhase=false;resetCam(camera())
}
function intro(){
 const back=btn('goto-fold',L('点云预测','Point model'),'arrow-left');
 return title('AneuG-Flow '+I('chevron-right',14)+L('合成 CFD 基准','Synthetic CFD benchmark'),
 L('跨几何泛化','Generalization across geometries'),
 L('用两个分叉模型训练，在第三个模型上检验全部 80 个时相。训练与测试按几何分开。','Train on two bifurcations and test on every phase of a third. No test geometry contributes training targets.'),back+btn('ag-guide',L('实验说明','Methods'),'book-open'))
}
function options(){
 return `<div class="ag-select"><div><span>${L('留出几何','Held-out geometry')}</span>
 <select id="agCase" aria-label="${L('留出几何','Held-out geometry')}">${Object.keys(study().cases).map(k=>`<option ${k===z.id?'selected':''} value="${k}">${k}</option>`).join('')}</select></div>
 <div><span>${L('模型','Model')}</span>${group('ag-seed',[['129','129'],['230','230'],['331','331'],['ensemble',L('平均','Ensemble')]],z.seed,L('训练种子','Training seed'),'small')}</div>
 <div class="ag-train">${I('layers',15)}<span>${L('训练','Train')}</span> <b>${current().models[0].training.join(' · ')}</b></div></div>`
}
function plot(){
 const names=sceneNames(),limit=z.mode==='error'?.8:1.3;
 const legend=`<div class="legend"><div><b>${z.mode==='error'?L('误差模长','Error norm'):L('速度','Speed')}</b><b>m/s</b></div><i class="track" style="background:${gradient}"></i><div>${[0,.25,.5,.75,1].map((x,i)=>'<span>'+F(x*limit,2)+(i===4?'+':'')+'</span>').join('')}</div></div>`;
 return `<div class="card flowblock ag-viz">
 ${toolbar(z.mode,[['both',L('对照','Compare')],['ref',L('参照','CFD')],['net',L('预测','Model')],['error',L('误差','Error')]])}
 <div id="agLive" class="ag-progress" role="status" aria-live="polite"></div>
 ${plotframe(views().map((k,i)=>[i,names[k]]),legend,T).replace('<b>'+L('入口流量','Inlet flow')+' <small>mL/s</small></b>','<b id="agChartName"></b>')}
 <div class="ag-plotbar">${group('ag-plot',[['field',L('全场误差','Field error')],['sample',L('选点速度','Point speed')],['terms',L('误差分解','Components')],['inlet',L('入口波形','Inlet')]],z.plot,L('时序图','Time series'),'small')}
 <span class="muted">${L('拖动曲线浏览 80 相','Drag across all 80 phases')}</span></div>
 <div class="ag-cut">
 <label for="agDepth">${I('slice',15)}${L('从近端裁切','Clip front')}</label>
 <input type="range" id="agDepth" min="0" max="90" value="${z.depth}"><output for="agDepth" id="agCutPct">${z.depth}%</output>
 <span>${L('只改变视图，统计仍用全部点','View only. Scores include every point.')}</span></div>
 </div>`
}
function limits(){
 const values=Object.values(study().cases).map(o=>100*o.ensemble.relative);
 const span=F(Math.min(...values),2)+'%–'+F(Math.max(...values),2)+'%';
 return L('三组留出的集成相对误差为 '+span+'。仅评估合成流场，不能用于患者预测。','Ensemble errors span '+span+' across the three synthetic test cases. These results cannot establish accuracy in patients.')
}
function performanceCard(){
 const r=current(),v=chosen();
 return `<div class="card pad ag-metric">
 ${cardTitle('activity',L('留出误差','Held-out error'),`<span class="ag-n">32,768 × 80</span>`)}
 <div class="ag-primary"><div><span>${L('相对 L₂ 误差','Relative L₂ error')}</span><strong>${F(v.relative*100,2)}<small>%</small></strong></div>
 <div><span>${L('全周期 RMSE','Cycle RMSE')}</span><strong>${F(v.rmse*1000,1)}<small>mm/s</small></strong></div></div>
 <div class="ag-bars">${[[label(),v.relative,'brand'],[L('最近点对照','Nearest point'),r.nearest.relative,'teal'],[L('零速度','Zero field'),1,'muted']].map(([n,v,c])=>`<div><span>${n}</span><i><i style="width:${100*v/Math.max(1.04,chosen().relative,r.nearest.relative)}%;background:var(--${c})"></i></i><b>${F(100*v,1)}%</b></div>`).join('')}</div>
 <p class="ag-small">${v.relative<r.nearest.relative?L('当前模型的误差低于两例训练几何的最近点对照。','This fit has lower error than the average of the two nearest training trajectories.'):L('最近点对照在本次留出中与当前模型相当或更好。','The nearest-point baseline matches or outperforms this fit.')} ${limits()}</p>
 </div>`
}
function inspect(){
 return `<div class="card pad ag-probe">
 ${cardTitle('crosshair',L('逐点复核','Probe a point'),btn('ag-max',L('本相最大误差','Worst error'),'locate','small','data-needs'))}
 <div class="ag-target"><label for="agPoint">${L('样本序号','Sample no.')}</label><input id="agPoint" type="number" step="1" min="1" max="32768" value="${z.point<0?'':z.point+1}"><button type="button" class="btn" data-act="ag-choose">${L('定位','Find')}</button></div>
 <div id="agReadout"></div>
 <p class="ag-small">${L('轻点任一视图选点，拖动同步旋转。箭头指示向量在屏幕平面上的投影。','Pick a point in either view. Drag to rotate both. Arrows project the local vector onto the screen.')}</p>
 </div>`
}
function overview(){
 return `<section class="card pad gap ag-overview">
 <div class="spread"><div>${cardTitle('table',L('三次几何留出','Three held-out geometries'))}
 <p class="ag-small">${L('每格为全周期相对 L₂ 误差。点击表内数值，加载该模型。平均列先对三组速度向量求均值，再计算误差。','Each value is a cycle-wide relative L₂ error. Select a fit to run it. Ensemble error is computed after averaging the three vector fields.')}</p></div>
 ${btn('ag-matrix',L('导出对照表','Save table'),'download')}</div>
 <div class="ag-scroll"><table><thead><tr><th>${L('留出几何','Held out')}</th><th>${L('种子','Seed')} 129</th><th>230</th><th>331</th><th>${L('平均','Ensemble')}</th><th>${L('最近点','Nearest')}</th><th>${L('零场','Zero')}</th></tr></thead>
 <tbody>${Object.values(study().cases).map(r=>`<tr><th>${r.id}</th>${[...r.models.map(m=>[m.seed,m.scores]),['ensemble',r.ensemble]].map(([seed,v])=>`<td><button type="button" class="ag-cell" data-act="ag-switch" data-v="${r.id}/${seed}" aria-label="${r.id} · ${seed} · ${F(100*v.relative,2)}%" aria-pressed="${r.id===z.id&&String(seed)===z.seed}">${F(100*v.relative,2)}%</button></td>`).join('')}<td>${F(r.nearest.relative*100,2)}%</td><td>100%</td></tr>`).join('')}</tbody></table></div>
 <div class="ag-note"><b>${L('原始单次试验','Original single fit')}</b><span>${L('种子 129 在 stable_10002、stable_10005 上训练，训练误差为 ','Seed 129 was trained on stable_10002 and stable_10005, with training errors of ')}${F(100*study().cases.stable_10002.initial.torch_recorded.relL2,2)}% ${L('和','and')} ${F(100*study().cases.stable_10005.initial.torch_recorded.relL2,2)}%${L('，留出的 stable_11 误差为 ','. The held-out error on stable_11 was ')}${F(100*study().cases.stable_11.initial.torch_recorded.relL2,2)}%${L('。同一权重在原 GPU 设置下逐分量复现。表中 129 的留出结果采用单精度复算，另外两行分别重训。','. The original GPU settings reproduce every archived component. The stable_11 entry for seed 129 uses a float32 replay. The two other test splits were retrained.')}</span></div>
 </section>`
}
function attrib(){
 const c=study();
 return `<div class="ag-credits"><p><b>${L('仅三例合成几何。','Three synthetic geometries only. ')}</b>${L('参考场来自公开 CFD 数据，未提供同一患者的 MRI，不能据此推断临床准确性。','The reference fields come from a public CFD dataset. These simulations provide no estimate of clinical accuracy.')}</p>
 <p>${ea(c.credit)} ${link(c.url,L('源数据','Source'))} · ${link(c.license,'CC BY-SA 4.0')} · ${link('./data/aneug/protocol.txt',L('实验记录','Protocol'))}</p>
 <p>${L('对原数据进行坐标换算、空间抽样、邻域索引和格式转换。衍生数据及可视化沿用 CC BY-SA 4.0。',ea(c.modifications))}</p></div>`
}
export function shell(){
 return `<div id="ag">${intro()}${options()}
 <div class="grid ag-layout"><section class="stack">${plot()}
 <div class="ag-actions">${btn('ag-phase',L('80 相误差','80-phase scores'),'download','', 'data-needs')}${btn('ag-field',L('本相全部点','All points in frame'),'download','', 'data-needs')}${btn('ag-report',L('实验报告','Save report'),'file-text','primary','data-needs')}</div>${splitCard()}</section>
 <aside class="stack">${performanceCard()}${inspect()}${vsNearest(D.agComponents,z,label(),chosen())}</aside></div>${overview()}${attrib()}</div>`
}
function status(){
 if(!visible()||!main)return;
 const {progress:p,error:e,verified:v}=main;
 let target=$('#agLive'),n=0,msg,tag;
 if(v){n=1;msg=L('本机推理与全部参考点核对完成','Local inference checked on all reference points');tag='ok'}
 else if(e){tag='fail';msg=ea(e)}
 else if(p?.type==='predict'){n=p.done;tag='pending';msg=L('计算点云速度 · 种子 ','Computing velocity · seed ')+p.seed}
 else{n=(p?.done||0)/8;tag='pending';msg=L('加载并校验参考场','Loading and checking CFD')+' · '+(p?.done||0)+'/8'}
 if(target){
  target.className='ag-progress '+tag;
  target.innerHTML=`<div>${I(v?'check-circle':e?'alert-circle':'cpu',15)} <span>${msg}</span></div>${v?`<button data-act="ag-audit">SHA-256 ${I('chevron-right',14)}</button>`:e?btn('ag-retry',L('重试','Retry'),'refresh-cw','small'):`<progress max="1" value="${n}" aria-label="${L('计算进度','Progress')}"></progress><span>${Math.floor(n*100)}%</span>`}`
 }
 $$('[data-needs]').forEach(b=>b.disabled=!v)
}
function begin(){
 if(!main||main.verified||worker)return;
 const token=++generation,obj=main;
 let wm;
 const stop=()=>{wm?.terminate();if(worker===wm)worker=null};
 const fail=msg=>{
  if(token!==generation)return;
  stop();obj.error=L('数据校验或推理未完成 · ','Inference or integrity check failed · ')+msg;
  obj.progress=null;status()
 };
 try{
  wm=worker=new Worker(new URL('./aneug_worker.js',import.meta.url),{type:'module'});
  wm.onerror=e=>fail(e.message||'Web Worker');
  wm.onmessage=e=>{
   if(token!==generation||obj!==main||S.page!=='aneug')return;
   const m=e.data;
   try{
    if(m.type==='error')return fail(m.error);
    if(m.type==='reference'){obj.ref=m.ref;draw();return}
    if(m.type==='prediction'){
     const q=metrics(m.prediction,obj.ref),max=delta(q,chosen());
     if(!Number.isFinite(max)||max>1e-5)throw Error('Δ '+max);
     const parts=fieldDifference(obj.ref,m.prediction,N,T);
     if(Math.abs(parts.cycle.total-q.rmse)>1e-9||parts.phase.some((a,i)=>Math.abs(a.total-q.phase[i])>1e-9))throw Error('Velocity component audit');
     obj.prediction=m.prediction;obj.verified={stats:q,diff:max,parts};
     if(z.point<0)z.point=worst(obj,S.t);
     stop();rec('aneug',{case:z.id,model:z.seed,delta:max,rmse:q.rmse});
     status();draw();return
    }
    obj.progress=m;status()
   }catch(err){fail(err.message)}
  };
  wm.postMessage({record:current(),mesh:obj.mesh,seeds:z.seed==='ensemble'?[129,230,331]:[+z.seed],needRef:!obj.ref})
 }catch(err){fail(err.message)}
}

function pick(j,api){
 if(!Number.isInteger(j)||j<0||j>=N){const input=$('#agPoint');if(input)input.value=z.point<0?'':String(z.point+1);toast(L('输入 1 至 32768 的整数。','Enter a whole number from 1 to 32,768.'));return}
 api.stop();z.point=j;$('#agPoint').value=j+1;draw()
}
function showProbe(){
 let dst=$('#agReadout'),box=$('#agPoint');
 if(z.point<0){dst.innerHTML=`<p class="ag-small">${L('可输入样本序号，或在速度场加载后点选。','Enter a sample number or pick a location in the field.')}</p>`;return}
 const j=z.point,t=S.t;
 if(box!==document.activeElement)box.value=j+1;
 const v=main.prediction?frameAt(main.prediction,t,j):null,u=main.ref?frameAt(main.ref,t,j):null;
 if(main.verified&&$('#agBreak'))$('#agBreak').innerHTML=splitReadout(main,j,t);
 const row=(label,a)=>`<tr><th>${label}</th>${[0,1,2].map(i=>'<td>'+F(a?.[i],3)+'</td>').join('')}</tr>`;
 dst.innerHTML=`<div class="ag-loc"><span>${L('原始索引','Source ID')} ${main.shape.orig[j]}</span><span>${Array.from(main.shape.x.slice(j*3,j*3+3),x=>F(x,1)).join(' / ')} mm</span></div>
 <table><thead><tr><th>m/s</th><th>X</th><th>Y</th><th>Z</th></tr></thead><tbody>
 ${row('CFD',u)}${row(L('预测','Fit'),v)}</tbody></table>
 <div class="ag-diff"><span>${L('该点矢量误差','Point error')}</span><strong>${v&&u?F(1000*Math.hypot(...v.map((x,k)=>x-u[k])),1):'—'} <small>mm/s</small></strong></div>`
}
function showTime(){
 const q=$('#phase');if(!q)return;
 const t=S.t;
 q.value=t;
 q.setAttribute('aria-valuetext',F(100*t/T,2)+'%');
 $('.play').innerHTML=I(S.play?'pause':'play',17);
 $('.play').setAttribute('aria-label',S.play?L('暂停','Pause'):L('播放心动周期','Play cycle'));
 $('.timelabel').innerHTML=`<strong>${F(t/T*100,2)}%</strong>${t+1} / 80`;
 let a=[],names=[],lab='';
 const curve=main.verified?.stats||chosen();
 if(z.plot==='inlet'){a=[current().inflow];names=[L('相对速度','Scaled speed')];lab=L('通用入口','Generic inlet')}
 else if(z.plot==='sample'&&main.prediction&&z.point>=0){
  a=[main.ref,main.prediction].map(v=>Array.from({length:T},(_,k)=>pointSpeed(v,k,z.point)));
  names=['CFD',L('预测','Fit')];lab=`#${z.point+1} <small>m/s</small>`
 }else if(z.plot==='terms'&&main.verified&&z.point>=0){
  const series=probeCycle(main,z.point).phase;
  a=[series.map(x=>x.speed),series.map(x=>x.turn)];names=[L('速率项','Speed'),L('方向项','Direction')];lab='#'+(z.point+1)+' <small>m/s</small>'
 }else if(z.plot==='sample'||z.plot==='terms'){
  lab=L('等待选点与推理','Waiting for selection and inference')
 }else{
  a=[curve.phase,current().nearest.phase];names=[L('模型','Model'),L('最近点','Nearest')];lab='RMSE <small>m/s</small>'
 }
 $('#agChartName').innerHTML=lab;
 $('#plotkeys').innerHTML=a.map((v,i)=>`<span class="key"><span class="keydot ${i?'b':''}"></span>${names[i]}<b>${F(v[t],3)}</b></span>`).join('');
 const e=$('#wave');
 if(a.length)chart(e,a,t,{digits:2,fill:true,active:0});else e.getContext('2d').clearRect(0,0,e.width,e.height)
}
export function draw(){
 if(!visible()||!main||S.loading)return;
 const list=views();$$('#ag .vessel').forEach((el,i)=>display(el,list[i],main,z));
 showProbe();showTime()
}
export function bind(api){
 $$('#ag .vessel').forEach(el=>interact(el,draw,j=>pick(j,api)));
 $('#agCase').onchange=e=>change(api,e.target.value,z.seed);
 $('#agDepth').oninput=e=>{z.depth=num(+e.target.value,0,90);$('#agCutPct').textContent=z.depth+'%';draw()};
 $('#agPoint').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();pick(+e.target.value-1,api)}};
 status();if(!main?.error)begin()
}
function change(api,id,seed){
 if(!study().cases[id]||!['ensemble','129','230','331'].includes(seed))return;
 api.stop();z.id=id;z.seed=seed;z.persistPhase=true;
 let u=new URL(location.href);u.hash='aneug?id='+id+'&seed='+seed;history.replaceState(null,'',u);
 return api.render()
}
export async function action(k,v,el,api){
 switch(k){
 case 'ag-guide':case 'ag-audit':{
  const r=current();
  let fits=z.seed==='ensemble'?r.models:r.models.filter(o=>String(o.seed)===z.seed);
  const s=main?.verified;
  modal(L('数据与计算核查','Data and computation'),`<div class="content ag-info">
  <h3>${L('哪些点进入计算','Sampling')}</h3><p>${L('每个几何按固定随机种子从公开的合成 CFD 节点无放回抽取 32,768 点，沿用原始 80 相。误差对采样点等权。近端裁切只改变屏幕绘制。','Each synthetic CFD case contributes a fixed draw of 32,768 nodes without replacement and all 80 phases. Metrics weight sampled points equally. Depth clipping affects display alone.')}</p>
  <h3>${L('什么被留出','Held-out target')}</h3><p>${ea(z.id)} · ${L('仅用测试几何、入口方向和通用波形预测。已知的空间位置与表面邻域进入模型，参考速度只用于评价。每次训练交替使用另两例，共 3,200 次更新。','Inference uses test geometry, wall neighbourhoods, inlet direction and the generic waveform. Reference velocities are used only for scoring. Each fit alternates two other geometries for 3,200 updates.')}</p>
  <h3>${L('网络与比较方法','Network and baselines')}</h3>
  <p>${L('37 个局部特征与 16 维壁面编码共同决定空间基，时间网络输出 24 个系数。浏览器按原始坐标系重建三个速度分量。最近点对照先对齐训练与测试的入口中心和方向，再取两例训练几何中各自最近点的速度均值。','The spatial network combines 37 point features and a 16-dimensional wall code. A time network supplies 24 coefficients. The browser restores velocity components to source axes. The nearest-point control aligns inlet origins and directions, finds one closest point per training shape and averages their velocities.')}</p>
  <p>${L('相对 L₂ 为误差场与参照场的范数之比。全周期 RMSE 为每点每相三分量误差平方和的均值开方。颜色超过色标上限时饱和，数值计算保留原值。','Relative L₂ is the norm of error divided by the reference norm. Vector RMSE takes the square root of the average squared vector distance. Colours saturate at the scale limit. Values retain full precision.')}</p>
  <h3>${L('逐项核查','Checks')}</h3><p>${L('已逐分量核对原始数据','Source component checks')} · ${r.source.velocity_values.toLocaleString('en-US')}<br>${L('入口峰值最大差','Largest inlet peak difference')} · ${r.source.max_peak_difference} m/s<br>${s?L('浏览器与独立 Python 评分的最大绝对差','Largest absolute difference from Python scores')+' · '+s.diff.toExponential(3):L('等待本机评分','Waiting for local scoring')}</p>
  <p>${L('几何与邻域','Geometry and KNN')} · SHA-256</p><code>${r.sha256}</code>
  ${fits.map(m=>`<p>${L('模型参数','Weights')} · ${m.seed} · SHA-256</p><code>${m.sha256}</code>`).join('')}
  <p>${link('./data/aneug/study.json',L('全部校验值与分相结果','All digests and phase scores'))}</p>${attrib()}</div>`,true);return
 }
 case 'ag-seed':await change(api,z.id,v);return;
 case 'ag-switch':await change(api,...v.split('/'));$('#ag')?.scrollIntoView({block:'start'});return;
 case 'mode':z.mode=v;await api.render();return;
 case 'ag-plot':z.plot=v;await api.render();return;
 case 'ag-max':if(main.verified){z.depth=0;$('#agDepth').value='0';$('#agCutPct').textContent='0%';pick(worst(main,S.t),api)}return;
 case 'ag-choose':pick(+$('#agPoint').value-1,api);return;
 case 'ag-retry':main.error='';main.progress=null;status();begin();return;
 case 'ag-how':return explain();
 case 'ag-parts':if(main.verified&&z.point>=0){api.stop();draw();return saveDiagnostics(main,z)}return;
 case 'ag-matrix':agTable(study());return;
 case 'ag-phase':case 'ag-field':case 'ag-report':
   if(!main.verified){toast(L('请等待本机推理完成。','Wait for local inference.'));return}
   api.stop();draw();agExport(k,main,z,current(),study(),label());return
 }
}

export function agentReading(){
 const j=z.point,t=S.t,n=80,verified=!!main?.verified;
 const keys=[[L('时相','Phase'),(t+1)+' / '+n],[L('周期相对 L₂ 误差','Cycle relative L₂ error'),F(100*(main?.verified?.stats||chosen()).relative,2)+'%']];
 let note=limits(),title=z.id+' · '+label();
 const metrics=keys.slice();
 if(verified&&Number.isInteger(j)&&j>=0&&j<main.shape.orig.length){
   const r=frameAt(main.ref,t,j),p=frameAt(main.prediction,t,j),d=Math.hypot(...Array.from(r,(x,i)=>x-p[i]));
   title+=' · '+L('点 ','Point ')+(j+1);
   metrics.push([L('CFD 速率','CFD speed'),F(1000*Math.hypot(...r),2)+' mm/s'],[L('预测速率','Predicted speed'),F(1000*Math.hypot(...p),2)+' mm/s'],[L('矢量误差','Vector error'),F(d*1000,2)+' mm/s'],[L('原始索引','Source index'),String(main.shape.orig[j])]);
   const a=pointDifference(r,p);
   metrics.push([L('单点夹角','Point angle'),a.angle==null?'—':F(a.angle,2)+'°'],[L('方向占平方误差','Direction share'),a.share==null?'—':F(a.share,2)+'%']);
   const bias=(a.gap>0?'+':'')+F(1000*a.gap,2);
   note=L('预测减参照的速率差为 '+bias+' mm/s。方向占比按该点的平方误差计算。单点夹角不等同于瘤颈射流夹角。','The speed bias (fit minus CFD) is '+bias+' mm/s. The direction share uses squared point error. This angle compares local vectors, distinct from a neck jet angle. ')+note;
 }else note=L('当前显示已存的周期分数。请等本机推理通过校验，再选点并重新读取。','This is the stored cycle score. Once local inference is verified, select a point and refresh. ')+note;
 return {title,metrics,note,selectable:true,ready:verified,refs:['PG56','PG57','PG61'],prompt:z.id+' '+(z.seed==='ensemble'?'ensemble':z.seed)+L(' 留出误差',' holdout error'),phase:t,frames:n}

}
export function resolveProbe(p,t){
 if(!main?.verified||t<0||t>=T)return {error:L('参考场或预测尚未就绪。','The fields are still loading.')};
 if(p.kind==='worst')return {i:worst(main,t)};
 if(p.kind==='source'){
   const j=main.shape.orig.indexOf(p.index);return j>=0?{i:j}:{error:L('原始索引不在这 32,768 个抽样点内。','That source index is outside the 32,768-point sample.')}
 }
 if(p.kind!=='sample'||!Number.isInteger(p.index)||p.index<1||p.index>N)return {error:L('请输入 1 至 32,768 的样本序号，或明确写出原始索引。','Use a sample number from 1 to 32,768 or specify a source ID.')};
 return {i:p.index-1}
}
export function chooseProbe(i,api){
 z.depth=0;$('#agDepth').value='0';$('#agCutPct').textContent='0%';pick(i,api)
}

