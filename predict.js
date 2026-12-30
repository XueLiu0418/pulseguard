import {$,$$,D,S,L,I,ea,num,avg,F,maxi,difference,parseArray,data,group,btn,icons,cases,stat,title,flag,checkRow,cardTitle,link,save,csv,rec,modal,toast} from './core.js';
import {compareCard,refreshCompare} from './study_note.js';
import {idealPanel,idealStats,idealDraw,idealBind,idealDirty,idealAction,showScenes} from './ideal_case.js';
import {recompare} from './ideal_packet.js';
import {runFlow,pgWave} from './network.js';
import {renderScene,controls} from './viewer.js';
import {chart,plotframe,tick,toolbar} from './plots.js';
const m=S.filters;
m.form='measured';m.last='measured';m.net='flux';m.pick='trial';m.mode='points';m.edit='';
const labels=()=>({general:L('通用波形','Generic'),measured:L('MRI 波形','MRI trace'),scaled:L('等均值 MRI','Matched mean'),custom:L('自定义','Custom'),section:L('测流截面','MRI section')});
function validated(q){
 if(![12,20].includes(q.length)||!q.every(x=>Number.isFinite(x)&&x>=1&&x<=4.5))throw Error(L('输入 12 或 20 个等间隔值，每个值为 1–4.5 mL/s。','Enter 12 or 20 equally spaced values between 1 and 4.5 mL/s.'));
 const a=pgWave(q,400);
 if(Math.min(...a)<=0||Math.max(...a)>5)throw Error(L('波形在采样点之间超限，请检查相邻读数。','The waveform overshoots between samples. Check neighbouring values.'));
 return q.length===20?q:pgWave(q)
}
const fmtQ=x=>x.map(a=>F(a,5)).join(', ');
async function infer(q,key,doc=null){
 const wave=validated(q);
 const [w,ref]=await Promise.all([data(m.net),D.ideal[key]?data('ideal_'+key,'ideal_'+key+'.bin'):null]);
 let b=runFlow(D.ideal.general.q,w);
 let parity=0;
 for(let i=0;i<20;i++){
  const n=b.uv.length/20;
  for(let k=0;k<3;k++)parity=Math.max(parity,Math.abs(b.uv[i*n+k]-w.first[i][k]),Math.abs(b.uv[(i+1)*n-3+k]-w.last[i][k]))
 }
 if(parity>1e-5)throw Error('Model check failed · '+parity);
 if(doc)b=runFlow(doc.a.requested[0],w);
 const a=runFlow(wave,w);
 if(doc)doc.errors=recompare(doc,b,a);
 if(!a.rows.flat().every(Number.isFinite))throw Error('Nonfinite prediction');
 const R=ref?new Float32Array(ref):null;
 const angle=a.rows.map((r,i)=>difference(r.slice(7),b.rows[i].slice(7)));
 const errors=doc?doc.errors[1]:R?a.rows.map((r,it)=>{
   let d=0;
   for(let id of w.sac)for(let k=0;k<3;k++)d+=(R[3*(it*w.n+id)+k]-a.uv[it*(w.n+800)*3+id*3+k])**2;
   return {rmse:Math.sqrt(d/w.sac.length),jet:difference(r.slice(7),D.ideal[key].jet[it])}
 }):null;
 Object.assign(m,{trial:a,base:b,angle,ref:R,errors,parity,wave,last:key,used:m.net,stale:false,q:q.slice(),form:key,edit:fmtQ(q),cfd:doc,pick:doc?'pair':'trial'});
 rec('point',{net:m.net,source:key,peak:Math.max(...wave),max_fraction:Math.max(...a.rows.map(r=>r[6]))})
}
export async function setup(){
 await Promise.all([data('point'),data('ideal')]);
 if(m.transfer){const p=m.transfer;m.transfer=null;await infer(p,'section')}
 else if(!m.trial)await infer(D.ideal.measured.q,'measured')
}
export function shell(){
 const name=labels()[m.last]+(m.last==='section'&&m.sectionSource?' · '+m.sectionSource.plane:'');
 const modeOpts=[['points',L('速度点云','Velocity'),'network'],['shell',L('几何','Geometry'),'box']];
 const opts=[['trial',L('当前预测','Prediction')],['base',L('通用入口','Generic')],...(m.cfd?[['pair',L('两组仿真','CFD pair')],['match',L('预测对照','Network vs CFD')]]:m.errors?[['ref','COMSOL']]:[])];
 const frames=m.cfd&&['pair','match'].includes(m.pick)?[[0,m.pick==='pair'?L('通用 · COMSOL','Generic · COMSOL'):L('输入 · 预测','Supplied · Network')],[1,L('输入 · COMSOL','Supplied · COMSOL')]]:null;
 return title(`<span class="kicker">PG-01</span> / ${L('固定几何','Fixed geometry')} · 896 ms`,L('点云血流预测','Point-cloud prediction'),L('修改入口波形，用已训练的网络现场计算三维速度。该模型仅适用于理想化分叉瘤 PG-01。','Change the waveform and infer 3D velocities in your browser. The trained model is restricted to idealized bifurcation PG-01.'),btn('goto-fold',L('公开病例','MCA cases'),'arrow-right')+btn('netcsv',L('导出预测','Export predictions'),'download','primary',m.stale?'disabled':''))+
 `<div class="grid"><div class="stack">
 <section class="card flowblock"><div class="viewbar">${group('pick',opts,m.pick,L('显示流场','Field'),'small')}<div class="tools">${icons('geometry','box',L('切换管壁与点云','Toggle wall and points'),'aria-pressed="'+(m.mode==='shell')+'"')}${icons('resetcam','rotate-ccw',L('复位','Reset camera'))}${icons('snap','camera',L('保存图像','Save image'))}${icons('expand','maximize',L('全屏','Expand'))}</div></div>
 <div id="predict-out" class="outpanel" ${m.stale?'hidden':''}>${plotframe(frames||[[m.pick==='base'?0:1,m.pick==='ref'?'COMSOL · '+name:m.pick==='base'?L('通用入口预测','Generic prediction'):name+' · '+L('预测','Prediction')]],m.mode==='shell'?'<div></div>':'',20,1.1)}</div>
 <div id="outdated" ${m.stale?'':'hidden'} class="pad">${L('输入已更改，请重新计算以显示结果。','The inputs changed. Run inference to display a new result.')}</div></section>
 <section id="net-result" class="card pad" ${m.stale?'hidden':''}>${cardTitle('chart-line',L('预测与对照','Results and comparison'),flag((m.used==='flux'?L('通量约束','Flux penalty'):L('原始网络','Original'))+' · '+F(m.trial.ms,1)+' ms','info'))}<div id="trial-stats"></div><div class="plot"><canvas id="predangle"></canvas></div>
 <div class="fine">${L('曲线表示当前波形与通用波形的预测射流夹角。计时仅含本次浏览器推理核心，不含下载、几何预处理和绘图。','The curve compares predicted jets for the trial and generic inputs. Timing covers the inference kernel only, excluding downloads, preprocessing and drawing.')}</div>
 <div class="gap-sm" id="net-ref"></div><div class="row gap-sm">${btn('velcsv',L('下载全部速度矢量','Download full vectors'),'file-spreadsheet','text')}${btn('net-json',L('保存参数与质控','Save inputs and QC'),'file-json','text')}</div></section>${idealStats(m)}</div>
 <div class="stack"><section class="card pad">${cardTitle('sliders-horizontal',L('入口设置','Inlet settings'))}
 <label class="field">${L('网络版本','Network')}<select id="net">${[['flux',L('物理约束与瘤颈通量约束','Physics and neck flux')],['original',L('原始点云网络','Original network')]].map(([k,v])=>`<option value="${k}" ${m.net===k?'selected':''}>${v}</option>`).join('')}</select></label>
 <label class="field">${L('波形来源','Input waveform')}<select id="waveSource">${Object.entries(labels()).filter(([k])=>k!=='section'||m.form==='section').map(([k,v])=>`<option value="${k}" ${m.form===k?'selected':''}>${v}</option>`).join('')}</select></label>
 <label class="field">${L('等间隔流量','Flow samples')} · mL/s<textarea id="inputWave" class="nums" spellcheck="false" rows="5" maxlength="600">${ea(m.edit)}</textarea></label>
 <p class="fine">${L('12 或 20 个数，范围 1–4.5 mL/s。不含重复终点。12 个样本将按周期插值至 20 相。','Provide 12 or 20 values in 1–4.5 mL/s, with no duplicate endpoint. A periodic interpolation maps 12 samples to 20 phases.')}</p>
 <div class="row gap-sm">${btn('scale-down','−5%','','tiny')}${btn('scale-up','+5%','','tiny')}${btn('wave-reset',L('重置','Restore'),'rotate-ccw','tiny')}</div>
 <p id="net-err" class="review gap-sm" role="alert" hidden></p>${btn('infer',L('运行点云预测','Run prediction'),'play','primary full gap')}
 </section>
 ${compareCard(m.stale?null:{kind:'ideal',q:m.q,rr:896,venc:m.last==='section'?m.sectionSource?.venc:null})}
 ${idealPanel(m)}
 <section class="card pad content">${cardTitle('shield-check',L('适用范围','Model limits'))}
 <p>${L('空间编码来自固定网格与管壁点云，网络按流量、流量变化和时相预测 3,363 个顶点及 800 个颈面采样点。','The wall and mesh are encoded on one geometry. Flow, waveform change and phase condition predictions at 3,363 vertices and 800 section samples.')}</p>
 <p>${L('预设波形可直接对照仿真。自定义输入可通过导出任务或本机求解获得数值对照。新解剖请转至网格工作区。','Presets include a simulation reference. Use a job file or the local solver to compare custom inputs. Use the mesh workspace for other anatomies.')}</p>
 ${btn('ablation',L('查看五次配对训练','Review five paired runs'),'chart-no-axes-combined','text gap-sm')}
 </section></div></div>`
}
export function draw(){
 if(m.stale||!m.trial||!$('.vessel'))return;
 const it=S.t,a=m.trial,k=m.pick;
 const points=k==='ref'?{uv:m.ref,count:3363}:{uv:(k==='base'?m.base:a).uv,count:4163};
 if(m.cfd){
  const els=$$('.vessel');
  if(k==='match'||k==='pair'){
   showScenes(m,it,els[0],k==='match',k==='match'?1:0);showScenes(m,it,els[1],false,1)
  }else showScenes(m,it,els[0],true,k==='base'?0:1);
  idealDraw(m,it)
 }else renderScene($('.vessel'),{obj:'point',mode:m.mode,raw:D.point,points,it,limit:1.1});
 tick([m.base.rows.map(r=>r[2]),m.wave],[L('通用','Generic'),L('试算','Trial')],896,it,k==='base'?0:1);
 const r=a.rows[it];$('#trial-stats').innerHTML=`<div class="stats">${stat(L('试算速度 P95','Trial sac P95'),F(r[3],3),'m/s')}${stat(L('两预测夹角','Jet angle'),F(m.angle[it]),'°')}${stat(L('试算净流比','Trial residual'),F(r[6]),'%')}</div>`;
 chart($('#predangle'),[m.angle],it,{fill:true,digits:2});
 $('#net-ref').innerHTML=m.errors?`<div class="callout">${L('输入波形下预测与 COMSOL 对照','Supplied waveform, network vs COMSOL')} · RMSE ${F(m.errors[it].rmse,4)} m/s · ${L('角差','Angle')} ${F(m.errors[it].jet)}°. ${m.cfd?L('这是数值对照，可能与训练样本重合，不可用作临床验证。','Numerical comparison only. Samples may overlap with training. No clinical inference.') : L('预设包含训练数据。请用留出时相评估泛化表现。','Presets include training samples. Use held-out phases to evaluate generalization.')}</div>`:`<div class="callout warn">${L('没有该波形的独立参照，不能评价预测准确性。','No independent reference for this waveform. Accuracy is unknown.')}</div>`
}
let stop=()=>{};
function dirty(){
 stop();m.stale=true;$('#predict-out').hidden=$('#net-result').hidden=true;$('#outdated').hidden=false;
 $('[data-act=netcsv]').disabled=true;idealDirty();refreshCompare(null);
}
function updateQ(q,key){m.form=key;m.edit=fmtQ(q);$('#inputWave').value=m.edit;$('#waveSource').value=key;dirty()}
function input(){const s=$('#inputWave').value.trim().split(/[\s,，;；、]+/);const a=s.map(v=>/^\d+(?:\.\d+)?$/.test(v)?+v:NaN);validated(a);return a}
export function bind(api){
 stop=api.stop;for(let el of $$('.vessel'))controls(el,'point',draw);idealBind(m,api,infer);
 $('#net').onchange=e=>{m.net=e.target.value;dirty()};
 $('#waveSource').onchange=e=>{
  m.form=e.target.value;
  if(D.ideal[m.form])updateQ(D.ideal[m.form].q,m.form);
  else if(m.form==='section'&&m.q)updateQ(m.q,'section');else dirty()
 };
 $('#inputWave').oninput=e=>{m.edit=e.target.value;$('#waveSource').value=m.form='custom';dirty()}
}
export async function action(k,v,el,api){
 if(k.startsWith('ic-'))return idealAction(k,v);
 if(k==='pick'){m.pick=v;await api.render()}
 if(k==='geometry'){m.mode=m.mode==='points'?'shell':'points';await api.render()}
 if(k==='wave-reset')updateQ(D.ideal.measured.q,'measured');
 if(k==='scale-down'||k==='scale-up'||k==='infer'){
  try{
    let q=input();$('#net-err').hidden=true;
    if(k!=='infer'){let a=q.map(y=>y*(k==='scale-up'?1.05:.95));validated(a);updateQ(a,'custom');return}
    if(D.ideal[m.form])q=D.ideal[m.form].q;else if(m.form==='section')q=m.q;
    const reuse=m.cfd&&m.form==='custom'&&fmtQ(m.cfd.job.q_ml_s)===m.edit&&m.q.length===q.length;
    el.disabled=true;await infer(reuse?m.cfd.job.q_ml_s:q,m.form,reuse?m.cfd:null);await api.render()
  }catch(e){el.disabled=false;$('#net-err').hidden=false;$('#net-err').textContent=e.message}
 }
 if(m.stale&&['netcsv','velcsv','net-json'].includes(k))return;
 if(k==='netcsv')csv('PG01-forecast.csv',[['phase_pct','ms','inlet_mL_s','sac_p95_m_s','sac_max_m_s','tilt_deg','residual_pct','jet_x','jet_y','jet_z','vs_generic_deg','reference_rmse_m_s','reference_deg'],...m.trial.rows.map((r,i)=>[...r,m.angle[i],m.errors?.[i]?.rmse,m.errors?.[i]?.jet])]);
 if(k==='velcsv'){
   const w=D[m.used],xyz=parseArray(D.point.x),neck=parseArray(D.point.neck),a=m.trial.uv;
   let rows=[['phase_pct','region','id','x_mm','y_mm','z_mm','u_m_s','v_m_s','w_m_s']];
   for(let t=0;t<20;t++)for(let i=0;i<w.n+800;i++){
    let b=(t*(w.n+800)+i)*3,off=(i<w.n?i:i-w.n)*3;
    rows.push([t*5,i<w.n?'mesh':'section',i,...(i<w.n?xyz:neck).subarray(off,off+3),...a.subarray(b,b+3)])
   }
   csv('PG01-vectors.csv',rows)
 }
 if(k==='net-json')save('PG01-run.json',JSON.stringify({domain:'PG-01',clinical:false,network:m.used,rr_ms:896,source:m.last,raw_q:m.q,section:m.last==='section'?m.sectionSource:null,conditioned_q:m.wave,time_ms:m.trial.ms,parity:m.parity,rows:m.trial.rows,generic_angle_deg:m.angle,within_dataset_errors:m.errors,solver:m.cfd?{units:m.cfd.a.units,source:m.cfd.name,sha256:m.cfd.hash,model_sha256:m.cfd.a.model_sha256,common_vertices:m.cfd.a.match.length,matched_of:m.cfd.a.frozen_sac,requested:m.cfd.a.requested,vs_generic_deg:m.cfd.angle,network_comparison_by_arm:m.cfd.errors}:null},null,2));
 if(k==='ablation')modal(L('五次配对训练','Five paired training runs'),`<p>${L('同一理想化几何，留出 8 个时相样本。误差相对于 COMSOL。','Eight time samples withheld on one idealized geometry. Errors use COMSOL as reference.')}</p><div class="scroll gap"><table><thead><tr><th>${L('方法','Method')}</th><th>RMSE (m/s)</th><th>MAE (°)</th><th>${L('净流比','Residual')}</th></tr></thead><tbody>${[[L('线性插值','Linear'),'0.04875','1.371','2.237%'],[L('周期样条','Spline'),'0.05310','1.708','2.241%'],[L('监督学习','Supervision'),'0.04690','1.770','2.360%'],[L('加入物理残差','Add physics'),'0.04615','1.753','2.420%'],[L('再加通量约束','Add flux'),'0.04268','1.534','0.581%']].map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')}</tbody></table></div><p class="gap">${L('通量约束在 5 次配对中均改善局部流量平衡，在其中 3 次降低矢量误差。线性插值的平均角误差最低。','The flux penalty improved balance in all five pairs and vector error in three. Linear interpolation gave the lowest mean angle error.')}</p>`,true)
}


export function agentReading(){
 const title='PG-01 · 896 ms',refs=['PG25','PG52'];
 if(m.stale||!m.trial)return {title,metrics:[],refs,note:L('输入已改动，请先重新计算。','Run inference again after editing the inputs.')};
 const p=m.trial.rows[S.t];
 const metrics=[[L('时相','Phase'),(S.t+1)+' / '+m.trial.rows.length],[L('瘤腔速度 P95','Sac speed P95'),F(p[3],3)+' m/s'],[L('两预测夹角','Between predictions'),F(m.angle[S.t],2)+'°'],[L('净流比','Residual'),F(p[6],2)+'%']];
 if(m.errors)metrics.push(['COMSOL RMSE',F(1000*m.errors[S.t].rmse,2)+' mm/s'],[L('相对 COMSOL 角差','Angle vs COMSOL'),F(m.errors[S.t].jet,2)+'°']);
 const note=L('两预测夹角比较当前波形与通用波形。仅当波形有匹配仿真时，才另列相对 COMSOL 的误差。只适用于固定理想分叉。','The angle between predictions compares the trial and generic waveforms. Only matched simulations provide COMSOL errors. This model applies to the fixed idealized bifurcation.');
 return {title,metrics,note,refs,phase:S.t,frames:m.trial.rows.length}

}
