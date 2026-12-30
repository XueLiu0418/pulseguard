import {$,$$,S,D,F,L,I,ea,save,csv,group,btn,title,cardTitle,link,rec,toast,num,error} from './core.js';
import {label,signed,name,pairTitle} from './paired_labels.js';
import {masthead} from './report_brand.js';
import {pinnedPTV,digest,expand,compare,refs,arms,vec,distance,timeSeries,lagValue,direct,cache} from './ptv_calc.js';
import {code,long,condition,story,contrasts,field,lagPlot,history as trace,paint} from './ptv_draw.js';
const study=S.ptv??={id:'111',mask:'strict',job:'standard',base:'scaled',focus:-1,plane:1,display:'refs',metric:'diff',lag:0,native:'ptv'};
const opt=(q,k,d)=>q.includes(k)?k:d;
let g,q,framesBy=null,revision=0,plotStamp='';
const both=['measured','generic','scaled'],all=['mri','ptv',...both],sel=()=>study.display==='refs'?refs:['measured',study.base];
const caseUrl=(k,o=study)=>'#ptv?case='+k+'&trial='+o.job+'&mask='+o.mask+'&vs='+o.base;
const back=()=>`<a class="btn tiny" href="#paired?case=${g.id}&trial=${q.job}">${I('arrow-left',15)}${L('在体对照','In vivo')}</a>`;
const cterm=()=>code('measured')+' − '+code(q.base),cant=()=>L('两例均非大脑中动脉瘤。实体模型依据原扫描设定边界，不能代替同一患者的独立复测。','Neither case is an MCA aneurysm. Model boundaries were informed by the original scans. There was no independent patient rescan.');
const limits=()=>L('先在每个位置对所有帧的速度矢量取平均，再算瘤腔 RMSE。下方截面角度和正向流量均取自平均速度场。','All frames are averaged as vectors at each location before sac RMSE is calculated. The section angle and inward flow also use this mean field.');
const supportText=()=>({
 strict:L('PTV 插值单元的八个顶点都在掩膜内，保留零矢量。','Every vertex of the PTV interpolation cell is inside the mask. Zero vectors are retained.'),
 boundary:L('掩膜内顶点的权重之和须大于 0.5，再把这些权重归一化。','Retain cells with more than half the trilinear weight inside the mask and normalize the retained weights.'),
 nonzero:L('八个顶点均在掩膜内，且每相的 MRI 矢量均非零。','Every vertex lies inside the mask and every MRI frame has nonzero velocity at that location.')
})[q.mask];
const nativeInfo=()=>{
 const k=study.native,h=k==='ptv',m=k==='mri',r=g.row,t=h?r.frames:r.measured_frames;
 // Simulation frame indices use the MRI phase grid. Short-period runs have different physical times.
 return {k,t,isRef:h||m,dt:h?r.interval:m?r.measured_dt:r.interval_model[q.job],key:h||m?k:q.job+'_'+k}
};
const visible=()=>q.all.filter(i=>g.levels[i]===study.plane);
function reset(){
 const actual=visible(),planes=Array.from(new Set(q.all.map(i=>g.levels[i])));
 if(!actual.length)study.plane=planes.includes(1)?1:planes[0];
 const ids=visible();
 if(!ids.includes(study.focus))study.focus=ids[Math.floor(ids.length/2)]
}
export async function setup(){
 const tag=++revision,params=new URLSearchParams(location.hash.split('?')[1]||'');
 const meta=D.ptv=await pinnedPTV('index.json',digest),id=opt(['111','007'],params.get('case'),'111');
 const config={job:opt(meta.jobs,params.get('trial'),'standard'),mask:opt(meta.supports,params.get('mask'),'strict'),base:opt(arms.slice(0,2),params.get('vs'),'scaled')};
 let obj=g?.id===id?g:expand(meta,await pinnedPTV(id+'.json',meta.cases[id].file));
 if(tag!==revision)return;
 if(g!==obj){framesBy=null;study.focus=-1;study.plane=1;study.lag=0;S.t=0;study.native='ptv'}
 else if(config.job!==study.job){S.t=0;study.lag=0}
 Object.assign(study,{id,...config});g=obj;q=compare(g,study.mask,study.job,study.base);reset();plotStamp='';
 S.t=num(S.t,0,nativeInfo().t-1)
}
export function leave(){revision++;framesBy=null;if(g)cache.delete(g.row.file_time)}
const picker=(k,t,opts,v,f)=>`<label class="pt-choose">${t}<select data-pt="${k}" aria-label="${ea(t)}">${opts.map(x=>`<option value="${x}" ${x===v?'selected':''}>${ea(f(x))}</option>`).join('')}</select></label>`;
const what=()=>name(g.id)+' · '+label(q.job)+' · '+condition(q.mask);
function head(){
 const switcher=group('pt-study',['111','007'].map(k=>[k,pairTitle(k)]),g.id,L('几何来源','Geometry'));
 return title('PURR 3872　/　'+L('探索性分析','Exploratory analysis'),L('同一几何，两种测速','Two measurements of the same geometry'),'',switcher+back())+
 `<div class="pt-lead">${I('info',17)}<p>${L('把相同的四周期 COMSOL 预测，分别与在体 MRI、实体模型粒子跟踪测速（PTV）作比较。','Compare fixed four-beat COMSOL predictions with in vivo MRI and particle tracking velocimetry (PTV) in the corresponding physical model.')} ${cant()}</p></div>
 <div class="pt-filters"><div class="row">${picker('job',L('求解','Solver'),g.meta.jobs,q.job,label)}${picker('mask',L('取样','Support'),g.meta.supports,q.mask,condition)}</div>
 <div class="row"><b>${L('比较','Contrast')}</b>${group('pt-base',[['scaled',L('M − S 等均值','M − S Matched mean')],['generic',L('M − G 通用','M − G Generic')]],q.base,L('基准波形','Baseline'))}</div></div>`
}
function table(headers,rows,cls=''){
 return `<div class="pt-scroll"><table class="pt-table ${cls}"><thead><tr>${headers.map(x=>'<th scope="col">'+x+'</th>').join('')}</tr></thead><tbody>${rows.map(row=>'<tr>'+row.map((x,i)=>i?'<td>'+x+'</td>':'<th scope="row">'+x+'</th>').join('')+'</tr>').join('')}</tbody></table></div>`
}
const diffLabel=k=>k==='diff'?L('速度 RMSE','Velocity RMSE'):L('射流角误差','Jet angle error');
function summary(){
 const reverse=(key)=>q.result.mri[key]*q.result.ptv[key]<0;
 const heading=reverse(study.metric)?L('更换参照，排序反转','The ranking reverses'):L('两种参照的排序一致','Both references agree on rank');
 const hint=study.metric==='diff'?story(q):L('角度只用共同截面像素，按正向法速加权。它与逐相夹角的平均值不同。','Use positive normal velocity to weight matched section pixels. This angle can differ from the average of frame angles.');
 const tags=group('pt-measure',['diff','change'].map(k=>[k,diffLabel(k)]),study.metric,L('终点','Endpoint'));
 const use=study.metric==='diff'?'rmse':'deg',unit=use==='rmse'?'mm/s':'°',two=['measured',q.base];
 return `<div class="pt-mhead"><strong>${name(g.id)}</strong>${tags}</div><h2 class="pt-finding">${heading}</h2>
 <p>${hint}</p><div class="pt-sub">${diffLabel(study.metric)} · ${cterm()} · ${unit}</div>
 ${contrasts(q,study.metric)}
 ${table([L('参照','Reference'),...two.map(k=>long(k))],refs.map(h=>[long(h),...two.map(k=>F(q.result[h].scores[k][use],use==='rmse'?3:4)+' '+unit)]))}
 <p class="pt-quiet">${limits()}</p>`
}
const legend=()=>`<div class="pt-key"><div>0<i></i>400 mm/s</div>${L('颜色表示三维速率，等长箭头表示平面方向，≤1 mm/s 用点表示。虚线圈为未纳入点。','Color gives 3D speed. Equal arrows show in-plane direction, dots ≤1 mm/s in-plane. Dashed rings are excluded.')}</div>`;
const position=()=>L('体素 ','Voxel ')+g.ids[study.focus]+'　·　XYZ　'+g.xyz[study.focus].map(v=>F(v,2)).join(' / ')+' mm';
function planeTools(){
 const planes=Array.from(new Set(q.all.map(i=>g.levels[i]))).sort((a,b)=>a-b);
 return `<div class="pt-mhead"><h2>${L('平均速度场','Mean velocity field')}</h2>
 ${group('pt-display',[['refs',L('两种测量','Measurements')],['models',L('两种入口','Predictions')]],study.display,L('场来源','Fields'))}</div>
 <div class="pt-mhead">${picker('plane',L('取样层','Layer'),planes,study.plane,i=>i===0?L('0 · 截面','0 · Section'):i+' · '+L('瘤腔','Sac'))}
 <span id="pt-point"></span></div><div id="pt-fields" class="pt-pair"></div>${legend()}<div id="pt-pick"></div>`
}
const readings=()=>table(['mm/s','X','Y','Z',L('速率','Speed')],sel().map(h=>{const v=vec(q.v[h],study.focus);return[code(h),...[...v,Math.hypot(...v)].map(x=>F(1e3*x,2))]}));
function sampleInfo(){
 return `<div class="pt-support"><div><strong>${q.sac.length}</strong>${L('瘤腔点','Sac locations')}</div><div><strong>${q.section.length}</strong>${L('截面点','Section locations')}</div>
 <p>${supportText()} ${L('变换显示层不会改变评分范围。','Layer selection only changes the map.')}</p></div>`
}
function referenceNote(){
 return L('两种实测平均场之间的距离为 '+F(q.discrepancy,2)+' mm/s，射流方向相差 '+F(q.difference,2)+'°。','The measured mean fields differ by '+F(q.discrepancy,2)+' mm/s in the sac and by '+F(q.difference,2)+'° in jet direction.')
}
function values(){
 
 return `<div class="pt-mhead"><h2>${L('比较三种入口','All three inflows')}</h2>${btn('pt-means',L('导出平均场','Mean fields'),'download','tiny')}</div>
 <p>${referenceNote()} ${L('M 使用该病例的上游波形，G 使用通用波形，S 将 G 调整到 M 的平均流量。','M uses measured upstream flow. G uses a generic waveform. S scales G to the mean of M.')}</p>
 ${table([L('来源','Source'),'MRI · mm/s','PTV · mm/s','MRI · °','PTV · °','Q+ · mL/s'],[...both,...refs].map(k=>[
  long(k),...['rmse','deg'].flatMap(f=>refs.map(h=>arms.includes(k)?F(q.result[h].scores[k][f],f==='rmse'?3:4):k===h?'—':F(f==='rmse'?q.discrepancy:q.difference,f==='rmse'?3:4))),F(q.jets[k].q,4)
 ]))}
 <p class="pt-quiet">${L('列依次为对两种参照的平均场 RMSE 和射流角误差。Q+ 仅为平均速度场在共同截面像素上的正向流量，不能表示完整截面的流入量。','Values give mean-field RMSE and jet angular error against each reference. Q+ is the inward flux of the mean field over shared pixels, only part of the section.')}</p>`
}
const percent=x=>F(100*x,2)+'%';
const windows=()=>{
 const r=g.row;
 return [['MRI',r.measured_frames,r.measured_dt],['PTV',r.frames,r.interval],['COMSOL',r.measured_frames,r.interval_model[q.job]]].map(([k,n,t])=>k+'　'+n+' × '+Number(F(1000*t,4))+' = '+F(1000*t*n,1)+' ms').join('　 /　 ')
};
const timingRule=()=>L('两种记录时长不同，首帧也未确认同步。把各自的记录窗归一到一个单位周期，每帧内保持速度不变。将参照场在 t + δ 处取值，两种入口使用相同的 δ。','Recording windows differ and shared start times are unconfirmed. Each window is stretched to a unit cycle with constant values within each frame. Both inflows use the same reference shift, sampled at t + δ.');
const lagNote=()=>L('该图比较逐时刻的均方误差，单位为 mm²/s²。低于零的区间占比不能当作统计概率。未选择最佳对齐。','The curves compare time-resolved mean square errors in mm²/s². The share below zero measures shift length. No alignment was optimized.');
function lagTable(){
 return table([L('参照','Reference'),L('转折点','Knots'),L('最小','Min'),L('最大','Max'),L('低于零','Below 0')],refs.map(h=>{
  const v=q.result[h];return [code(h),v.lag.length,signed(v.min,2),signed(v.max,2),percent(v.fraction)]
 }))
}
function pointerRow(){
 return refs.map(h=>`<span style="--pt-hue:${paint(h)}"><i></i>${code(h)} <b>${signed(lagValue(q.result[h].lag,study.lag),2)}</b></span>`).join('')
}
function lagControls(){
 return `<div class="pt-mhead"><h2>${L('时间错位会改变排序吗？','Does timing change the ranking?')}</h2>${btn('pt-lags',L('全部转折点','All knots'),'download','tiny')}</div>
 <p>${timingRule()}</p><div class="pt-time-head"><b>ΔMSE · ${cterm()} · mm²/s²</b><div class="pt-linekey" id="pt-legend"></div></div>
 <div id="pt-shift" title="${L('点击曲线区改变时间偏移','Click in the plot to change shift')}"></div>
 <label class="pt-range">δ <input id="pt-lag" type="range" min="0" max="10000" step="1" value="${Math.round(1e4*study.lag)}" aria-label="${L('偏移比例','Shift fraction')}"><output id="pt-pct"></output></label>
 ${lagTable()}<p class="pt-quiet">${lagNote()}</p><div id="pt-check"></div>`
}
const nativeDescription=()=>L('每个数据源使用自己的时间轴。时窗按帧数乘采样间隔计算，最后一个样本在时窗终点之前。','Inspect each series on its own time axis. Window length is frame count times sample interval. The last sample precedes the window endpoint.');
function localControl(){
 if(!framesBy)return `<div class="pt-request"><span>${I('activity',23)}</span><h3>${L('逐帧查看与积分复算','Frame inspection and direct integration')}</h3>
 <p>${L('加载全部 PTV 帧、在体 MRI 和 18 组计算场，核对时间平均值，再逐段积分复查所选偏移。','Load every PTV frame, in vivo MRI and 18 computed fields. Check the time averages, then integrate the selected shift directly.')}</p>
 ${btn('pt-time',L('载入原始时相','Load native frames')+' · '+(g.id==='111'?'2.8':'12.4')+' MB','download','primary')}<div id="pt-iostatus" role="status"></div></div>`;
 const {t,k}=nativeInfo();
 return `<div class="pt-mhead">${picker('native',L('来源','Series'),all,k,long)}${btn('pt-trace',L('导出单点','Point CSV'),'download','tiny')}</div>
 <div class="pt-mhead"><span id="pt-spot"></span><b id="pt-step"></b></div><div class="pt-nativeplane" id="pt-frame"></div>
 <div class="pt-timebar">${btn('play','',S.play?'pause':'play','tiny','id="pt-play" aria-label="'+L('播放或暂停','Play or pause')+'"')}<input type="range" aria-label="${L('帧','Frame')}" id="phase" min="0" max="${t-1}" step="1" value="${S.t}"><output id="pt-index"></output></div>
 <div id="pt-trace"></div><div id="pt-vector"></div>`
}
function nativeView(){
 return `<h2>${L('各自的记录时窗','Native time windows')}</h2><p>${nativeDescription()}</p>
 <div class="pt-times">${windows().split('　 /　 ').map(s=>'<span>'+s+'</span>').join('')}</div>
 <div id="pt-native">${localControl()}</div>`
}
const sources=()=>[link('https://doi.org/10.4231/FB9P-5991','PURR 3872 · CC0'),link('https://doi.org/10.4231/C6DE-N845','PURR 3310'),link('https://doi.org/10.1098/rsif.2019.0465','Brindise et al.'),link('https://doi.org/10.1098/rsif.2021.0751','Zhang et al.')].join(' ');
const identity=()=>`<div class="pt-eq">ΔMSE(P) − ΔMSE(I) = ${signed(q.result.ptv.c.mean_field_mse_difference-q.result.mri.c.mean_field_mse_difference,6)}<br>−2 mean[(M − B) · (P − I)] = ${signed(q.source,6)}</div>`;
function appendix(){
 return `<div class="pt-mhead"><h2>${L('来源与复核','Sources and verification')}</h2>${btn('pt-report',L('下载本次报告','Download report'),'file-text','tiny')}</div>
 <p>${L('已查看原在体对照后再设计本项分析。提取 PTV 速度之前锁定比较规则。仅复用原四周期预测，未根据粒子测速调整参数。','This analysis was designed after the original MRI contrasts were known. Comparison rules were locked before extracting PTV velocities. Only the fixed four-beat predictions were reused, without tuning to PTV.')}</p>
 <div class="pt-mhead"><div class="row">${sources()}</div><div class="row">${Object.keys(g.meta.tables).map(k=>`<a class="btn tiny" href="./data/ptv/${ea(k)}" download>${I('download',15)}${ea(k)}</a>`).join('')}</div></div>
 <details class="pt-details"><summary>${L('复核散列与误差恒等式','Digests and error identity')}</summary>
 <p>${L('B 为当前基准。P、I 分别为 PTV 和 MRI 平均场，以 mm/s 表示。下面两种计算结果的单位为 mm²/s²。','B is the selected baseline. P and I denote mean PTV and MRI fields in mm/s. Both calculations below are in mm²/s².')}</p>
 ${identity()}
 <p>${L('本次页面计算核对 '+q.checks+' 个数值，最大绝对差为 ','The page checked '+q.checks+' values. Maximum absolute difference was ')}${q.max.toExponential(2)}.</p>
 <dl>${[['PTV · SHA-256',g.meta.archive],['COMSOL · SHA-256',g.meta.predictions],['UTC',g.meta.utc],['Protocol · SHA-256',g.meta.design],['Outputs · SHA-256',g.meta.computed],['Fields · SHA-256',g.row.file],['Time · SHA-256',g.row.file_time]].map(([a,b])=>'<dt>'+a+'</dt><dd>'+b+'</dd>').join('')}</dl></details>`
}
export function shell(){
 return `<div class="pt-page">${head()}<div class="pt-duo">
 <section class="card pad" id="pt-main">${summary()}</section><section class="card pad" id="pt-plane">${planeTools()}</section></div>${sampleInfo()}
 <section class="card pad">${values()}</section>
 <div class="pt-duo pt-clock"><section class="card pad">${lagControls()}</section><section class="card pad">${nativeView()}</section></div>
 <section class="card pad">${appendix()}</section></div>`
}
function drawPair(){
 const ids=visible(),c=study.focus,pc=$('[data-pt="point"]');
 if(!pc||Number(pc.dataset.layer)!==study.plane){
  $('#pt-point').innerHTML=picker('point',L('体素','Voxel'),ids,c,i=>g.ids[i]);
  $('[data-pt="point"]').dataset.layer=study.plane
 }else pc.value=String(c);
 $('[data-pt=plane]').value=String(study.plane);
 $('#pt-fields').innerHTML=sel().map(h=>`<figure><figcaption>${long(h)}</figcaption>${field(q,h,c,study.plane)}</figure>`).join('');
 $('#pt-pick').innerHTML='<div class="pt-at">'+position()+'</div>'+readings()
}
function integration(){
 const delta=refs.map(h=>Math.abs(direct(q,framesBy,h,study.lag)-lagValue(q.result[h].lag,study.lag)));
 const high=Math.max(...delta);
 if(!Number.isFinite(high)||high>1.e-7)throw Error('PTV · lag');
 return L('已对两种参照逐段积分。所选 δ 下与曲线读数的最大偏差为 ','Direct integration against both references agrees with the displayed curves at the selected δ. Maximum difference ')+high.toExponential(2)+' mm²/s².'
}
function drawLag(){
 $('#pt-legend').innerHTML=pointerRow();
 $('#pt-shift').innerHTML=lagPlot(q,study.lag);
 $('#pt-pct').textContent=percent(study.lag);
 $('#pt-lag').value=String(Math.round(1e4*study.lag));
 $('#pt-check').textContent=framesBy?integration():''
}
function drawFrame(){
 if(!framesBy||!$('#pt-frame'))return;
 const {t,k,dt,key}=nativeInfo(),f=framesBy[key],idx=study.focus;
 const u=vec(f,g.n*S.t+idx);
 $('#pt-frame').innerHTML=field(q,k,idx,study.plane,f,S.t);
 $('#pt-step').textContent=F(S.t*dt*1e3,2)+' ms';
 $('#pt-spot').textContent=L('体素 ','Voxel ')+g.ids[idx];
 $('#pt-index').textContent=(S.t+1)+' / '+t;
 $('#phase').value=String(S.t);
 $('#pt-play').innerHTML=I(S.play?'pause':'play',16);
 $('#pt-trace').innerHTML=trace(q,f,idx,S.t,t,dt);
 $('#pt-vector').innerHTML=table(['mm/s','X','Y','Z',L('速率','Speed')],[[code(k),...[...u,Math.hypot(...u)].map(v=>F(1000*v,2))]])
}
export function draw(){
 if(!q||!$('#pt-fields'))return;
 const key=[g.id,q.job,q.mask,q.base,study.focus,study.display,study.plane,S.en].join('/');
 if(key!==plotStamp){drawPair();plotStamp=key}
 if(!$('#pt-shift svg'))drawLag();
 drawFrame()
}
function fieldClick(e){
 const el=e.target.closest('[data-pt-dot]');if(!el)return;
 const i=Number(el.dataset.ptDot);if(!visible().includes(i))return;
 study.focus=i;draw()
}
function shift(v){study.lag=Math.round(num(v,0,1)*10000)/10000;drawLag()}
function choose(key,val,api){
 if(key==='native'){
  if(!all.includes(val))return;
  api.stop();study.native=val;S.t=0;
  $('#pt-native').innerHTML=localControl();drawFrame();return
 }
 if(key==='plane'||key==='point'){
  api.stop();
  if(key==='plane'){if(!q.all.some(i=>g.levels[i]===+val))return;study.plane=+val;reset()}
  else{if(!visible().includes(+val))return;study.focus=+val}
  draw();return
 }
 if(!({job:g.meta.jobs,mask:g.meta.supports,base:arms.slice(0,2)})[key]?.includes(val))return;
 api.stop();const url=caseUrl(g.id,{...study,[key]:val});
 history.replaceState(null,'',url);
 rec('ptv',{id:g.id,[key]:val});return api.render()
}
export function bind(api){
 const box=$('.pt-page');
 box.onchange=e=>{const k=e.target.dataset.pt;if(k)choose(k,e.target.value,api)};
 box.addEventListener('click',fieldClick);
 $('#pt-lag').oninput=e=>shift(+e.target.value/1e4);
 const pos=(e,w)=>{const b=e.currentTarget.getBoundingClientRect();return ((e.clientX-b.left)/b.width)*w};
 $('#pt-shift').onclick=e=>shift((pos(e,550)-66)/464);
 $('#pt-native').addEventListener('click',e=>{
  const el=e.target.closest('#pt-trace svg');if(!el)return;
  const b=el.getBoundingClientRect();api.stop();api.setPhase(Math.round(num(((e.clientX-b.left)/b.width*342-45)/276,0,1)*(nativeInfo().t-1)))
 })
}
export const frames=()=>framesBy?nativeInfo().t:1;
export async function action(k,v,el,api){
 if(k==='pt-study'&&['111','007'].includes(v)){if(v!==g.id)location.hash=caseUrl(v);return}
 if(k==='pt-base')return choose('base',v,api);
 if(k==='pt-display'&&['refs','models'].includes(v)){
  study.display=v;$$('[data-act=pt-display]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.v===v));draw();return
 }
 if(k==='pt-measure'&&['diff','change'].includes(v)){
  study.metric=v;$('#pt-main').innerHTML=summary();$('[data-act=pt-measure][data-v="'+v+'"]')?.focus({preventScroll:true});return
 }
 if(k==='pt-time'){
  const t=revision,cur=g;
  el.disabled=true;$('#pt-iostatus').textContent=L('正在校验记录与时间平均值…','Verifying data and time averages…');
  try{
   const raw=await pinnedPTV(cur.id+'_time.json',cur.row.file_time);
   if(revision!==t||S.page!=='ptv')return;
   framesBy=timeSeries(cur,raw);S.t=0;cache.delete(cur.row.file_time);
   $('#pt-native').innerHTML=localControl();drawFrame();drawLag();
   $('#pt-play').focus({preventScroll:true})
  }catch(e){if(t===revision){el.disabled=false;$('#pt-iostatus').textContent=L('读取失败，可重试。','Could not load. Retry.');error(e)}}
  return
 }
 const prefix='PulseGuard-'+[g.id,q.job,q.mask,'M-'+code(q.base)].join('-');
 if(k==='pt-means')return csv(prefix+'-fields.csv',meanCSV());
 if(k==='pt-lags')return csv(prefix+'-shifts.csv',lagCSV());
 if(k==='pt-trace'&&framesBy)return csv(prefix+'-voxel-'+g.ids[study.focus]+'-'+study.native+'.csv',traceCSV());
 if(k==='pt-report')return save(prefix+'-'+L('CN','EN')+'.html',createReport(),'text/html;charset=utf-8')
}
export function meanCSV(){
 const a=all.flatMap(h=>['x','y','z'].map(c=>h+'_'+c+'_m_s'));
 return [['case','trial','support','voxel','level','x_mm','y_mm','z_mm','coverage',...a],...q.all.map(i=>[g.id,q.job,q.mask,g.ids[i],g.levels[i],...g.xyz[i],g.coverage[i],...all.flatMap(h=>vec(q.v[h],i))])]
}
export function lagCSV(){
 return [['case','trial','support','baseline','reference','k','n','shift','mse_diff_mm2_s2'],...refs.flatMap(h=>{
  const y=q.result[h].lag;return Array.from(y,(v,i)=>[g.id,q.job,q.mask,q.base,h,i,y.length,i/y.length,v])
 })]
}
export function traceCSV(){
 const {t,key,dt}=nativeInfo(),i=study.focus;
 return [['case','trial','support','voxel','series','frame_zero_based','time_s','vx_m_s','vy_m_s','vz_m_s','speed_m_s'],...Array.from({length:t},(_,j)=>{
  const v=vec(framesBy[key],g.n*j+i);return[g.id,q.job,q.mask,g.ids[i],key,j,j*dt,...v,Math.hypot(...v)]
 })]
}
const brief=()=>[
 [L('瘤腔 / 截面','Sac / section'),q.sac.length+' / '+q.section.length],
 ...refs.flatMap(h=>[[code(h)+' · ΔRMSE',signed(q.result[h].diff,3)+' mm/s'],[code(h)+L(' · Δ角度',' · Δangle'),signed(q.result[h].change,4)+'°']]),
 [L('两测量场之差','Reference gap'),F(q.discrepancy,2)+' mm/s'],
 [L('时间偏移','Shift'),percent(study.lag)],
 ...refs.map(h=>[code(h)+' · ΔMSE (δ)',signed(lagValue(q.result[h].lag,study.lag),3)+' mm²/s²'])
];
export function agentReading(){
 const i=study.focus,metrics=[...brief(),[L('体素号','Voxel'),g.ids[i]],[L('取样层','Layer'),study.plane],[L('该点 MRI 与 PTV 之差','Local MRI vs PTV'),F(distance(q.v.mri,q.v.ptv,i),3)+' mm/s']];
 let note=L('选点误差指两种实测平均矢量的距离。','Point error is the distance between the two measured mean vectors. ')+cant();
 if(framesBy){
  const {key,k,dt}=nativeInfo(),v=vec(framesBy[key],g.n*S.t+i);
  metrics.push([long(k),S.t+1+' / '+frames()],[L('时间','Time'),F(1e3*S.t*dt,2)+' ms'],[L('单帧速率','Frame speed'),F(1e3*Math.hypot(...v),3)+' mm/s'])
 }else note=L('要切换原始帧，请先载入原始时相。','Load native frames before moving through time. ')+note;
 return {title:pairTitle(g.id)+' · '+what()+' · '+cterm(),metrics,note,selectable:true,ready:true,refs:['PG68','PG69','PG43'],phase:framesBy?S.t:0,frames:framesBy?frames():0,prompt:L('PTV 能算独立临床复测吗？','Is PTV an independent patient rescan?')}
}
export function resolveProbe(p){
 if(p.kind==='worst'){
  const i=q.sac.reduce((x,y)=>distance(q.v.mri,q.v.ptv,x)>=distance(q.v.mri,q.v.ptv,y)?x:y);
  return {i}
 }
 const i=q.all.find(j=>String(g.ids[j])===String(p.index));
 return i===undefined?{error:L('请使用本取样范围内的原始体素编号。','Use a voxel ID inside this support.')}:{i}
}
export function chooseProbe(i,api){
 if(!q.all.includes(i))return;api.stop();study.focus=i;study.plane=g.levels[i];draw()
}
export function createReport(){
 const clean=s=>s.replace(/<button\b[^>]*>.*?<\/button>/gs,'').replace(/<div class="row"><a class="btn tiny" href="\.\/data\/ptv\/.*?<\/div>/gs,'').replace('<details class="pt-details">','<details class="pt-details" open>');
 const head=L('在体 MRI 和实体模型粒子测速','In vivo MRI and model particle velocimetry');
 const current=framesBy?`<h3>${long(study.native)} · ${L('单点速率','Point speed')} · ${S.t+1} / ${frames()}</h3>
 <div class="pt-mini">${trace(q,framesBy[nativeInfo().key],study.focus,S.t,frames(),nativeInfo().dt)}</div><p>${integration()}</p>`:'';
 return `<!doctype html><html lang="${L('zh-Hans','en')}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PulseGuard · ${head}</title>
 <style>
 :root{--graphA:#185baf;--graphB:#9a486a;--warm:#98415d;--brand:#144f99;--muted:#657994;--soft:#485873;--line:#dfe5ef;--hair:#e9edf4;--card:#fff;--ink:#142338}
 *{box-sizing:border-box}body{font:15px/1.65 "Segoe UI","Microsoft YaHei",sans-serif;max-width:900px;color:var(--ink);margin:42px auto;padding:0 5%}header{border-bottom:2px solid var(--brand)}h1{font-size:1.8rem;line-height:1.2}h2{padding-top:1em;font-size:1.23rem}b,a{color:var(--brand)}a{margin-right:16px}svg{display:block;font-size:12px;max-width:100%;width:100%}a svg{display:none}
 table{width:100%;border-collapse:collapse;text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}td,th{padding:6px 10px;border-bottom:1px solid var(--line)}tr th:first-child{text-align:left}thead{background:#edf3fb}.pt-scroll{overflow:auto}.grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}figure{margin:0;background:#f5f9fe;padding:6px}figcaption{text-align:center}.pt-mini{max-width:420px}.pt-linekey span{margin-right:22px;color:var(--pt-hue)}.pt-linekey b{color:inherit}dd{font:12px monospace;overflow-wrap:anywhere}details{margin-top:1.5em}.pt-eq{font:14px/1.8 monospace}.pt-key{font-size:13px}.pt-key i{display:inline-block;width:100px;height:9px;background:linear-gradient(90deg,#e1edfb,#5598d4,#0f346a);margin:0 7px}
 @media print{body{padding:0;margin:0;font-size:10pt}.pt-scroll{overflow:visible}td,th{padding:4px}section,table,.grid,.lag{break-inside:avoid}h2,h3{break-after:avoid}svg{max-height:70mm}*{print-color-adjust:exact}}
 </style><body><header><b>${masthead}　/　${L('探索性分析 · 仅供研究','Exploratory analysis · Research only')}</b><h1>${head}</h1><p>${pairTitle(g.id)} · ${what()} · ${cterm()}</p></header>
 <p>${story(q)} ${limits()} ${cant()}</p><p>${supportText()}</p>${table([L('指标','Measure'),cterm()],brief())}
 <section>${clean(values())}</section>
 <h2>${L('实测平均速度场','Measured mean fields')} · ${L('层 ','Layer ')}${study.plane}</h2>
 <div class="grid">${refs.map(k=>`<figure><figcaption>${long(k)}</figcaption>${field(q,k,study.focus,study.plane,null,0,false)}</figure>`).join('')}</div>${legend()}
 <p>${position()}</p>${table(['mm/s','X','Y','Z',L('速率','Speed')],all.map(k=>{const v=vec(q.v[k],study.focus);return [code(k),...[...v,Math.hypot(...v)].map(x=>F(1e3*x,3))]}))}
 <div class="lag"><h2>${L('时间偏移试验','Timing stress test')}</h2><p>${windows()}</p><p>${timingRule()}</p><div class="pt-linekey">δ = ${percent(study.lag)}　${pointerRow()}</div>${lagPlot(q,study.lag)}${lagTable()}<p>${lagNote()}</p></div>${current}
 ${clean(appendix())}</body></html>`
}
