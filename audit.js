import {$,$$,S,L,F,I,ea,active,num,title,stat,icons,flag,btn,group,toast,csv,save,modal,rec,inletTitle} from './core.js';
import {renderScene,controls} from './viewer.js';
import {tick,player} from './plots.js';
import {masthead} from './report_brand.js';
import {evaluate,summarizeCase,point,exportRows,regions,methods,projections,widths,floors,ids,split} from './audit_metrics.js';
let state=null,cfg=null,summaries=[],marker=null,screen=null,ceiling=1;
let epoch=0,pool=null;
const presets=()=>({case:active().id,method:'oc_weak',projection:'none',arm:1,region:'sac',width:.5,floor:5});
const domains={case:ids,method:methods,projection:projections,arm:[0,1],region:regions,width:widths,floor:floors};
const method=k=>({oc_weak:L('Oseen + 物理约束','Oseen + physics'),oc_data:L('Oseen + 监督学习','Oseen + supervised'),oseen:L('Oseen 基线','Oseen baseline'),weak:L('Stokes + 物理约束','Stokes + physics'),data:L('Stokes + 监督学习','Stokes + supervised'),stokes:L('Stokes 基线','Stokes baseline')})[k];
const zone=k=>({sac:L('瘤囊体积','Full sac'),near:L('瘤内近壁','Near wall'),core:L('瘤内深部','Sac core'),fluid:L('瘤内非边界点','Interior sac'),domain:L('全流域','Full domain')})[k];
const correction=k=>({none:L('无校正','None'),attached:L('贴壁界面','Wall-attached'),hull:L('投影凸包','Projected hull')})[k];
const stratum=id=>({strict:L('冻结后迁移','Locked transfer'),fold:L('逐例留出','Leave-one-out'),branch:L('额外支路','Extra outlet'),relaxed:L('放宽纳入','Relaxed criteria')})[split(id)];
const arm=k=>[L('通用','Generic'),L('外部 MRI','Donor MRI')][k];
const magnitude=x=>Number.isFinite(x)?F(x,2)+' mm/s':'—';
const degrees=x=>Number.isFinite(x)?F(x,2)+'°':'—';
const percent=x=>Number.isFinite(x)?F(x,1)+'%':'—';
const pick=()=>summaries[cfg.arm];
const current=()=>pick().rows[S.t];
const picked=()=>marker??current().worst;
const fmt=(a,d=2)=>a.map(n=>F(n,d)).join(', ');
const isBand=()=>['near','core'].includes(cfg.region);
const locked=(z)=>[z.method,z.projection,z.region,z.width,z.floor].join('/');
const meta=()=>[method(cfg.method),correction(cfg.projection),zone(cfg.region)+(isBand()?' '+(cfg.region==='near'?'≤ ':'> ')+cfg.width+' mm':''),L('角度门槛 ','Angle floor ')+cfg.floor+' mm/s'].join(' · ');
const explanatory=()=>L('以同一几何和波形下留出的 P1/P1 数值解为参照。外部 MRI 来自另一名志愿者。结果只衡量模型复现仿真的能力。','A withheld P1/P1 simulation with the same geometry and waveform is the reference. Donor MRI comes from another volunteer. Errors quantify simulation agreement only.');
const empty=()=>L('当前区域没有正权重节点。可调整距离或选择其他区域。','No positive-weight vertices here. Change the distance or region.');
const caution=()=>({strict:L('044、049 的原始标签指向大脑中动脉，分叉位置未经独立裁定。','The source labels for 044 and 049 specify MCA. The bifurcation site is unconfirmed.'),relaxed:L('024 有 2 个瘤囊体素超出联合掩膜，放宽规则后单列。','Two sac voxels of 024 fell outside the combined mask. This is a separate, relaxed inclusion.'),branch:L('025 有三个出口，单独检查支路变化。','025 has three outlets and is reported separately.'),fold:L('五例逐例留出共享一条外部 MRI 波形，不能视作五名配对测流受试者。','Five leave-one-out cases share a donor waveform. They do not represent five paired flow studies.')})[split(cfg.case)];
function parse(){
 const p=new URLSearchParams(location.hash.split('?')[1]||''),q=presets();
 for(const k of Object.keys(q)){
  if(!p.has(k))continue;
  const val=domains[k].find(a=>String(a)===p.get(k));
  if(val===undefined||p.getAll(k).length!==1)throw Error(L('设置不可用','Unsupported setting')+' · '+k);
  q[k]=val
 }
 const integer=(key,def,lo,hi)=>{
  if(!p.has(key))return def;
  const x=p.get(key);
  if(!/^\d{1,6}$/.test(x)||+x<lo||+x>hi||p.getAll(key).length!==1)throw Error(L('编号越界','Index out of range')+' · '+key);
  return +x
 };
 return {q,t:integer('frame',S.t+1,1,20)-1,i:integer('node',null,0,999999)}
}
function hash(a=cfg,frame=S.t,node=marker){
 const p=new URLSearchParams({...a,frame:frame+1});if(node!=null)p.set('node',String(node));
 return '#audit?'+p
}
function update(){
 if(!cfg||S.page!=='audit'||S.loading)return;
 const h=hash();if(h!==location.hash&&history?.replaceState)history.replaceState(null,'',h)
}
export async function setup(){
 const token=++epoch,{q,t,i}=parse();
 const s=state&&state.id===q.case&&state.method===q.method&&state.projection===q.projection?state:await evaluate(q.case,q.method,q.projection);
 if(token!==epoch||S.page!=='audit')return;
 const reports=[0,1].map(a=>summarizeCase(s,a,q.region,q.width,q.floor));
 if(i!=null&&!(reports[0].weights[i]>0))throw Error(L('节点不属于当前区域','Vertex outside selection'));
 state=s;cfg=q;S.t=t;summaries=reports;marker=i;screen=null;
 const peak=Math.max(1,...reports.flatMap(z=>z.rows.map(r=>r.peak||0)));
 const factor=10**Math.floor(Math.log10(peak)-1);ceiling=Math.ceil(peak/factor)*factor;
 if(pool&&pool.key!==locked(q))pool=null
}
export const camera=()=>'audit',frames=()=>20,caption=()=>'SUB-'+cfg.case+' · '+arm(cfg.arm)+' · '+zone(cfg.region)+' · Δv 0–'+ceiling+' mm/s';
export function leave(){epoch++;if(pool?.busy){pool.stop=true;pool.busy=false}state=null;summaries=[];screen=null}
function control(key,label,lab){
 return `<label><span>${label}</span><select id="aud-${key}" data-audit="${key}">${domains[key].map(k=>`<option value="${k}" ${k===cfg[key]?'selected':''}>${lab(k)}</option>`).join('')}</select></label>`
}
function settings(){
 return `<div class="card au-config">
 ${control('case',L('几何','Anatomy'),k=>'SUB-'+k+' / '+stratum(k))}
 ${control('method',L('预测方法','Method'),method)}
 ${control('projection',L('零净流约束','Zero-flux projection'),correction)}
 ${control('region',L('统计区域','Region'),zone)}
 ${control('width',L('近壁距离','Wall band'),k=>k+' mm')}
 ${control('floor',L('角度速率门槛','Angle floor'),k=>k+' mm/s')}</div>`
}
function mapPanel(){
 const band=`<div class="au-scale"><b>0</b><i></i><b>${ceiling} mm/s</b></div>`;
 const timeline=player(20).replace(L('入口流量','Inlet flow'),L('矢量 RMSE','Vector RMSE')).replace('mL/s','mm/s');
 return `<section class="card flowblock au-map">
 <div class="viewbar">${group('aud-arm',[[0,arm(0)],[1,arm(1)]],cfg.arm,L('入口','Inlet'),'small')}
 <div class="tools">${icons('zoomout','zoom-out',L('缩小','Zoom out'))}${icons('zoomin','zoom-in',L('放大','Zoom in'))}${icons('resetcam','rotate-ccw',L('复位','Reset view'))}${icons('snap','camera',L('保存当前视图','Save view'))}${icons('expand',S.expanded?'minimize':'maximize',L('切换全屏','Toggle expanded view'))}</div></div>
 <div class="viewport"><div class="scene"><div class="modeltag"><b id="au-tag"></b></div><canvas class="vessel" id="au-canvas" tabindex="0" aria-label="${L('点按节点读取预测值，拖动旋转','Select a vertex or drag to rotate')}"></canvas>
 <div class="au-key"><div>${L('速度矢量误差','Vector error')}</div>${band}</div><div class="timelabel"></div></div></div>
 ${pick().total?timeline:'<p class="pad">'+empty()+'</p>'}</section>`
}
function probes(){
 return `<aside class="card pad au-read"><div class="spread"><h2>${L('节点复核','Probe a vertex')}</h2>${btn('aud-worst',L('本帧最大误差','Frame maximum'),'crosshair','tiny')}</div>
 <p class="fine">${L('点按图中节点，或输入从 0 开始的网格编号。','Pick a vertex on the map or enter its zero-based ID.')}</p>
 <div class="au-find"><input type="number" min="0" max="${state.n-1}" step="1" inputmode="numeric" id="au-index" aria-label="${L('节点号','Vertex ID')}" placeholder="0 – ${state.n-1}">${btn('aud-pick',L('固定节点','Pin vertex'),'locate','tiny')}${btn('aud-peak',L('全周期峰值','Cycle peak'),'activity','tiny')}</div>
 <div id="au-probe"></div><div class="row">${btn('guide-open',L('询问智能体','Ask the agent'),'message-circle','text')}${btn('aud-copy',L('分享当前视图','Share view'),'link','text')}</div></aside>`
}
function numbers(p){
 if(!p)return '<p class="fine">'+empty()+'</p>';
 return `<div class="stats">
 ${stat(L('矢量 RMSE','Vector RMSE'),F(p.rmse,2),'mm/s')}
 ${stat(L('速率误差项','Speed term'),F(p.speed,2),'mm/s')}
 ${stat(L('方向误差项','Direction term'),F(p.direction,2),'mm/s')}
 ${stat(L('方向项平方占比','Directional share'),percent(p.directionPct))}
 </div>`
}
function compare(rows){
 return `<div class="scroll"><table><thead><tr>${[L('几何','Case'),L('入口','Inlet'),L('节点','Nodes'),'RMSE (mm/s)',L('相对 L2','Relative L2'),L('方向占比','Directional share'),L('局部角','Local angle'),L('角度覆盖','Angle coverage'),L('压力 RMSE','Pressure RMSE')+' (Pa)',L('贴壁射流角误差','Jet angle error')].map(h=>'<th>'+h+'</th>').join('')}</tr></thead>
 <tbody>${rows.map(r=>{const m=r.total;return `<tr><td><a href="${ea(hash({...cfg,case:r.id,arm:r.arm},S.t,null))}">${r.id}</a></td><td>${arm(r.arm)}</td><td>${r.nodes}</td><td>${F(m?.rmse,3)}</td><td>${percent(m?.relative)}</td><td>${percent(m?.directionPct)}</td><td>${degrees(m?.angle)}</td><td>${percent(m?.angleCoverage)}</td><td>${F(m?.pressure,3)}</td><td>${degrees(r.meanJet)}</td></tr>`}).join('')}</tbody></table></div>`
}
function protocol(){
 const s=state.stamp;
 return `<details class="card pad gap au-protocol"><summary>${L('计算口径与数据校验','Definitions and provenance')}</summary>
 <p>${L('对每个正体积权重的节点，矢量误差平方可分成速率差平方和速度加权的方向项。三个量各自加权平均后开平方。方向占比以总平方误差为分母。','At each positive-weight node, squared vector error splits into squared speed error and a speed-weighted directional penalty. Each term is averaged by volume and then square-rooted. The share uses squared errors.')}</p>
 <p class="au-eq">‖u − v‖² = (‖u‖ − ‖v‖)² + 2 (‖u‖ ‖v‖ − u · v)</p>
 <p>${L('瘤囊及全流域保留边界权重。近壁和深部将瘤内非边界点按至最近无滑移壁面三角形的距离划分，排除管口和壁面。近壁包含等于门槛的点。图中边界节点用小点表示。距离按网格坐标计算，不能解释为壁厚。','The full sac and domain include boundary weights. Near and core split interior sac vertices by minimum distance to a no-slip triangle, excluding ports and walls. Equality belongs to the near band. Small dots mark boundary vertices. Mesh distance does not measure wall thickness.')}</p>
 <p>${L('两向量均非零且速率都达到门槛时才计算局部夹角。覆盖率为这些节点时相的权重占比。射流角来自贴壁界面通量加权方向，独立于上述区域和门槛。压力沿用模型的零表压基准，投影仅校正速度。','Local angles require both vectors to be nonzero and both speeds to meet the floor. Coverage is the eligible node-phase weight fraction. Jet angles use flux-weighted directions at the wall-attached interface independently of the region and floor. Pressure retains the original gauge. Projection changes velocity only.')}</p>
 <p>${L('复算校验采用两种入口各自的瘤囊 RMSE 再取平均。','Reproduction uses the mean of two full-sac RMSE values.')} ${F(s.two_wave_sac_mm_s,5)} / ${F(s.frozen_target_mm_s,5)} mm/s　${L('当前复算 / 封存值','Recomputed / archived')}</p>
 <p>${s.seeds.length?L('训练几何','Training geometries')+' '+s.training.join(', ')+'　'+L('种子','Seeds')+' '+s.seeds.join(', '):L('此基线未拟合点云网络。','No point network was fitted for this baseline.')}　MRI ${s.donor}</p>
 <pre>${ea(JSON.stringify(s,null,2))}</pre></details>`
}
export function shell(){
 return title('SUB-'+cfg.case+'　/　'+stratum(cfg.case)+'　/　P1/P1',L('点云误差分布','Point-cloud error map'),explanatory(),
 `<a class="btn" href="#fold">${I('network',16)}${L('点云预测','Point prediction')}</a>`+btn('aud-csv',L('逐帧数据','Frame CSV'),'download')+btn('aud-html',L('导出报告','Save report'),'file-text','primary'))+
 `<div class="au">${settings()}<div class="grid flow-grid gap">${mapPanel()}${probes()}</div>
 <section class="card pad gap"><div class="spread"><h2>${L('全周期误差分解','Cycle error decomposition')}</h2><span class="fine" id="au-zone"></span></div>
 <div id="au-total"></div><p class="fine">${L('速度误差与方向误差按平方相加。局部夹角覆盖率随速率门槛改变。颜色上限由两种入口在全部 20 帧的最大误差共同确定。','The speed and direction terms add in quadrature. The speed floor affects local angular coverage. Both arms share one scale set by the peak over all 20 frames.')}</p>
 ${compare(summaries)}<p class="fine">${caution()}</p></section>
 <section class="card pad gap"><div class="spread"><h2>${L('九例分层复算','Stratified replay')}</h2>${btn('aud-batch',L('复算九例','Recompute nine cases'),'layers','text')}</div>
 <p class="fine">${L('逐例读取两种入口和所选模型。各验证层单列。不会上传数据。','Loads both arms of the chosen model for each anatomy. Validation sets remain separate. No data are uploaded.')}</p><div id="au-batch" role="status"></div></section>
 ${protocol()}</div>`
}


const stops=[[194,222,252],[29,108,185],[63,49,149],[151,46,131],[198,23,67]];
const palette=Array.from({length:257},(_,k)=>{
 const v=k/64,i=Math.min(3,Math.floor(v)),c=stops[i].map((a,j)=>Math.round(a+(stops[i+1][j]-a)*(v-i)));
 return 'rgb('+c.join(',')+')'
});
function paint(g,P,w,h){
 const z=pick();screen=P.coords;
 if(!z.total)return;
 const list=[];for(let i=0;i<state.n;i++)if(z.weights[i]>0)list.push(i);
 list.sort((a,b)=>Number(state.tags[b]!==0)-Number(state.tags[a]!==0)||screen[a*3+2]-screen[b*3+2]);
 const size=num(Math.sqrt(w*h/list.length)*.18,1.8,4.7),p=S.t*state.n;
 g.save();g.globalAlpha=.95;
 for(const i of list){
  const x=screen[i*3],y=screen[i*3+1],v=z.errors[p+i];
  if(x<0||x>w||y<0||y>h)continue;
  g.fillStyle=palette[num(Math.round(256*v/ceiling),0,256)];
  const boundary=state.tags[i]!==0;
  g.globalAlpha=boundary?.72:.98;
  g.beginPath();g.arc(x,y,boundary?size*.48:size*.86,0,Math.PI*2);g.fill()
 }
 g.restore()
}
function markerLayer(g,P,w,h){
 if(!pick().total)return;
 const node=picked(),x=P.coords[node*3],y=P.coords[node*3+1];g.save();
 g.beginPath();g.arc(x,y,7,0,Math.PI*2);g.lineWidth=4;g.strokeStyle='#fff';g.stroke();g.lineWidth=1.8;g.strokeStyle='#0c305c';g.stroke();
 g.font='600 12px "Segoe UI", sans-serif';const tag='#'+node,W=g.measureText(tag).width+18,left=num(x+15+W>w-8?x-14-W:x+14,8,w-W-8),top=num(y-30,40,h-80);
 g.beginPath();g.moveTo(x+Math.sign(left-x)*7,y);g.lineTo(left+W/2,top+12);g.stroke();g.fillStyle='#0e315b';g.fillRect(left,top,W,23);g.fillStyle='#fff';g.textAlign='center';g.fillText(tag,left+W/2,top+16);
 g.restore()
}
function probeBody(){
 const z=pick();if(!z.total)return '<p>'+empty()+'</p>';
 const p=point(state,cfg.arm,S.t,picked()),row=current();
 const norm=q=>Math.hypot(...q);let a=norm(p.predicted),b=norm(p.reference);
 const angle=a>0&&b>0&&Math.min(a,b)>=cfg.floor?Math.acos(num(p.predicted.reduce((s,x,j)=>s+x*p.reference[j],0)/(a*b),-1,1))*180/Math.PI:null;
 const labels=[
  [L('至壁面距离','Wall distance'),F(p.wall,3)+' mm'],[L('局部夹角','Local angle'),degrees(angle)],
  [L('速率差','Speed bias'),magnitude(p.speed)],[L('压力差','Pressure bias'),F(p.pressure,3)+' Pa'],
  [L('本帧 RMSE','Frame RMSE'),magnitude(row.scores.rmse)],[L('射流角误差','Jet angle error'),degrees(row.jet)]
 ];
 return `<div class="au-focus"><div><b>#${p.vertex}</b><small>${marker==null?L('跟随每帧最大值','Tracking each frame maximum'):L('固定网格节点','Pinned vertex')}</small></div><strong>${F(p.error,2)} <small>mm/s</small></strong></div>
 <dl class="au-vector">${[[L('预测值','Prediction'),p.predicted],[L('参照解','Reference'),p.reference],[L('坐标 mm','XYZ mm'),p.xyz]].map(([a,v])=>'<div><dt>'+a+'</dt><dd>['+fmt(v)+']</dd></div>').join('')}</dl>
 <p class="fine">${L('速度分量依次为 X、Y、Z，单位 mm/s。','Velocity components in X, Y, Z order, mm/s.')}</p>
 <dl class="au-values">${labels.map(([a,b])=>'<div><dt>'+a+'</dt><dd>'+b+'</dd></div>').join('')}</dl>`
}
function vectorId(){
 return `SUB-${cfg.case} / ${arm(cfg.arm)}　${zone(cfg.region)}`
}
export function draw(){
 const el=$('#au-canvas');if(!el||!state||!cfg)return;
 renderScene(el,{obj:'audit',mode:'heat',raw:state.raw,it:S.t,paint,annotate:markerLayer});
 if(pick().total)tick(summaries.map(z=>z.rows.map(r=>r.scores.rmse)),[arm(0),arm(1)],896,S.t,cfg.arm);
 else $('.au .timelabel').textContent=5*S.t+'%';
 $('#au-tag').textContent=vectorId();
 $('#au-probe').innerHTML=probeBody();$('#au-total').innerHTML=numbers(pick().total);
 $('#au-zone').textContent=arm(cfg.arm)+' / '+zone(cfg.region)+' / '+pick().nodes+L(' 个节点',' vertices');
 if(document.activeElement!==$('#au-index'))$('#au-index').value=picked()>=0?picked():'';
 if(!S.play)update()
}
export function resolveProbe(req,t){
 if(!state||!pick().total)return {error:empty()};
 if(req.kind==='voxel')return {error:L('本页通过网格节点号取值。','Use a mesh vertex number in this view.')};
 if(!Number.isInteger(t)||t<0||t>=20)return {error:L('请选择第 1 至 20 帧。','Choose frame 1 to 20.')};
 const i=req.kind==='worst'?pick().rows[t].worst:req.index;
 if(!Number.isInteger(i)||!(pick().weights[i]>0))return {error:L('节点不在当前区域内。请检查编号或切换到全流域。','The vertex lies outside this region. Check the ID or choose Full domain.')};
 return {i}
}
export function chooseProbe(i,api){api.stop();marker=i;api.draw();update()}
function atPixel(x,y,api){
 if(!screen)return;
 const zone=pick();let j=-1,d=18**2,depth=-Infinity;
 for(let i=0;i<state.n;i++){
  if(!(zone.weights[i]>0))continue;
  const delta=(screen[3*i]-x)**2+(screen[3*i+1]-y)**2,z=screen[3*i+2]+(state.tags[i]?0:10000);
  if(delta<d-.15||Math.abs(delta-d)<=.15&&z>depth){j=i;d=delta;depth=z}
 }
 if(j<0){toast(L('点按有颜色的节点。','Select a coloured vertex.'));return}
 chooseProbe(j,api)
}
export function bind(api){
 const cv=$('#au-canvas');controls(cv,'audit',draw);let down=null;
 cv.addEventListener('pointerdown',e=>{down=e.isPrimary===false?null:[e.clientX,e.clientY]});
 cv.addEventListener('pointercancel',()=>{down=null});
 cv.addEventListener('pointerup',e=>{
  if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<5){const b=cv.getBoundingClientRect();atPixel((e.clientX-b.left)*cv.clientWidth/b.width,(e.clientY-b.top)*cv.clientHeight/b.height,api)}
  down=null
 });
 for(const sel of $$('select[data-audit]'))sel.onchange=()=>{
  api.stop();const key=sel.dataset.audit;
  const target={...cfg,[key]:domains[key].find(a=>String(a)===sel.value)};
  const keep=!['case','region','width'].includes(key);
  const next=hash(target,S.t,keep?marker:null);
  if(location.hash!==next){history.replaceState(null,'',next);api.render()}
 };
 $('#au-index').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('[data-act=aud-pick]').click()}};
 if(!pick().total)for(const el of $$('#au-index,[data-act=aud-worst],[data-act=aud-pick],[data-act=aud-peak]'))el.disabled=true;
 batchView();draw()
}
function batchView(){
 const node=$('#au-batch');if(!node||!pool||pool.key!==locked(cfg))return;
 const subtotal=pool.items.length/2;
 const actions=pool.busy?btn('aud-stop',L('停止','Stop'),'square','tiny'):(subtotal?btn('aud-batchcsv',L('导出已完成的结果','Export available rows'),'download','tiny'):'');
 const failures=pool.errors.map(([id,e])=>'<p>'+id+' · '+ea(e)+'</p>').join('');
 const groups=['strict','fold','branch','relaxed'].map(k=>{
  const data=pool.items.filter(a=>split(a.id)===k);
  return data.length?'<h3>'+stratum(data[0].id)+'</h3>'+compare(data):''
 }).join('');
 node.innerHTML=`<div class="row"><b>${subtotal} / 9</b><progress max="9" value="${subtotal}"></progress>${actions}<small>${pool.busy?L('当前读取 ','Reading ')+pool.next:subtotal===9?L('已完成','Complete'):L('未完成，可继续复算','Incomplete. Run again to resume.')}</small></div>${failures}${groups}`;
 const run=$('[data-act=aud-batch]');if(run)run.disabled=pool.busy
}
async function batch(){
 if(pool?.busy)return;
 const key=locked(cfg),option={...cfg};
 const task=pool={items:pool?.key===key?pool.items.slice():[],busy:true,stop:false,key,next:'',errors:[]};
 const alive=()=>!task.stop&&task===pool&&S.page==='audit'&&key===locked(cfg);
 try{
  for(const id of ids){
   if(!alive())break;
   if(task.items.some(q=>q.id===id))continue;
   task.next=id;batchView();
   await new Promise(ok=>setTimeout(ok,0));
   if(!alive())break;
   try{
    const data=state?.id===id?state:await evaluate(id,option.method,option.projection);
    if(!alive())break;
    const rows=[0,1].map(k=>{const {weights,errors,...r}=summarizeCase(data,k,option.region,option.width,option.floor,false);return r});
    task.items.push(...rows)
   }catch(e){task.errors.push([id,e.message])}
  }
 }finally{task.busy=false;if(task===pool&&S.page==='audit')batchView()}
}
const tokenName=()=>'PulseGuard-Error-'+cfg.case+'-'+cfg.method+'-'+cfg.projection+'-'+cfg.region;
function report(){
 const logo=masthead,img=$('#au-canvas').toDataURL('image/png'),lang=L('zh-CN','en'),label=L('点云误差复核','Point-cloud error review');
 const table=`<table><thead><tr><th>${L('入口','Inflow')}</th><th>${L('帧','Frame')}</th><th>RMSE</th><th>${L('速率','Speed')}</th><th>${L('方向','Direction')}</th><th>${L('局部夹角','Local angle')}</th><th>${L('覆盖','Coverage')}</th><th>${L('射流角误差','Jet error')}</th><th>${L('最大误差节点','Peak vertex')}</th></tr></thead><tbody>${summaries.flatMap(q=>q.rows.map(r=>'<tr>'+[arm(q.arm),r.frame,F(r.scores?.rmse,3),F(r.scores?.speed,3),F(r.scores?.direction,3),degrees(r.scores?.angle),percent(r.scores?.angleCoverage),degrees(r.jet),r.worst<0?'—':r.worst].map(x=>'<td>'+x+'</td>').join('')+'</tr>')).join('')}</tbody></table>`;
 const body=`<!doctype html><html lang="${lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:;style-src 'unsafe-inline'"><title>${label} / SUB-${cfg.case}</title><style>
 body{font:15px/1.6 Segoe UI,Microsoft YaHei,Arial,sans-serif;color:#18304d;max-width:960px;margin:auto;padding:22px}img{display:block;max-width:100%;max-height:380px;margin:auto;background:${S.dark?'#192231':'#f4f8fc'}}.scroll{overflow:auto}table{width:100%;border-collapse:collapse;font-size:13px}th,td{padding:5px;border-bottom:1px solid #d7e2ee;text-align:left}tr{break-inside:avoid}
 .au-focus,.au-vector>div,.au-values>div,.stat{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}.au-focus small{margin-left:8px}.au-focus strong{font-size:21px}dl,dd{margin:0}pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:11px}p{font-size:14px}.au-protocol summary,h2{font-size:18px;font-weight:bold}a{color:inherit;text-decoration:none}.au-scale{display:flex;align-items:center;justify-content:center;gap:9px;font-size:12px}.au-scale i{width:140px;height:8px;background:linear-gradient(90deg,#c2defc,#1d6cb9,#3f3195,#972e83,#c61743)}
 @media print{body{padding:0;font-size:10pt}table{font-size:8pt}thead{display:table-header-group}h2{break-after:avoid}h2.page{break-before:page}img{max-height:260px}.au-scale i{print-color-adjust:exact}}@page{size:A4;margin:16mm}</style>
 ${logo}<h1>${label}</h1><p>${vectorId()}　/　${stratum(cfg.case)}　/　P1/P1　/　${S.t+1} / 20</p><p>${meta()}</p>
 <img src="${img}" alt="${label}"><div class="au-scale">0<i></i>${ceiling} mm/s</div>${probeBody()}
 <p>${explanatory()} ${caution()}</p><h2>${L('全周期','Cycle')}</h2>${numbers(pick().total)}
 <h2 class="page">${L('逐帧对照','Phase comparison')}</h2><p>${L('速度相关列均为 mm/s。网格节点号从 0 开始。','Velocity columns use mm/s. Vertex IDs start at zero.')}</p>
 <div class="scroll">${table}</div>${protocol().replace('<details ','<details open ')} </html>`;
 save(tokenName()+'.html',body,'text/html;charset=utf-8')
}
export async function action(k,v,el,api){
 api.stop();
 if(k==='aud-arm'){if(v==='0'||v==='1')cfg.arm=+v;update();await api.render();return}
 if(k==='aud-pick'){
  const field=$('#au-index'),r=resolveProbe({kind:'sample',index:field.valueAsNumber},S.t);
  if(r.error)return toast(r.error);
  chooseProbe(r.i,api);return
 }
 if(k==='aud-worst'){marker=null;draw();return}
 if(k==='aud-peak'&&pick().total){
  const peak=pick().rows.reduce((a,b)=>b.peak>a.peak?b:a);
  marker=peak.worst;api.setPhase(peak.frame-1);update();return
 }
 if(k==='aud-copy'){
  update();
  try{await navigator.clipboard.writeText(location.href);toast(L('已复制当前配置的链接。','View link copied.'))}
  catch{modal(L('分享当前视图','Share this view'),'<p style="overflow-wrap:anywhere">'+ea(location.href)+'</p>')}
  return
 }
 if(k==='aud-csv'){csv(tokenName()+'.csv',exportRows(summaries));return}
 if(k==='aud-html'){report();return}
 if(k==='aud-batch')return batch();
 if(k==='aud-stop'&&pool){pool.stop=true;pool.busy=false;batchView();return}
 if(k==='aud-batchcsv'&&pool?.items.length){csv('PulseGuard-Error-'+pool.items.length/2+'-cases.csv',exportRows(pool.items));return}
}
export function agentReading(){
 const q=pick(),node=picked(),p=q.total?point(state,cfg.arm,S.t,node):null;
 const metrics=[[L('帧','Frame'),(S.t+1)+' / 20'],[L('节点数','Vertex count'),q.nodes]];
 if(p)metrics.push([L('节点','Vertex'),'#'+node],[L('矢量误差','Vector error'),magnitude(p.error)],[L('预测速度','Predicted velocity'),'['+fmt(p.predicted)+'] mm/s'],[L('参照速度','Reference velocity'),'['+fmt(p.reference)+'] mm/s'],[L('至壁面距离','Wall distance'),F(p.wall,3)+' mm'],[L('全周期 RMSE','Cycle RMSE'),magnitude(q.total.rmse)],[L('方向平方占比','Directional share'),percent(q.total.directionPct)],[L('角度覆盖率','Angle coverage'),percent(q.total.angleCoverage)]);
 return {title:vectorId()+' / '+method(cfg.method),metrics,note:(p?'':empty()+' ')+explanatory(),refs:['PG27','PG28','PG29','PG30','PG35'],phase:S.t,frames:20,selectable:true,ready:!!p,prompt:L('方向项占比怎么得到？','How is the directional share calculated?'),spatial:{rmse:q.total?.rmse,dir:q.total?.direction,speed:q.total?.speed,pct:q.total?.directionPct,coverage:q.total?.angleCoverage,floor:cfg.floor,width:cfg.width}}
}

