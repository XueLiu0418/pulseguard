import {$,$$,D,S,L,I,F,ea,num,data,icons,btn,group,cardTitle,title,save,csv,modal,toast} from './core.js';
import {pitch,half,nseg,comparisons,compare,unpack,mapTraces,scene,xyz,validIndex} from './cmha_calc.js';
import {why,method,ls,signed,pct,unit,pp,mm,thresholdText,credit,caution,urlTag} from './cmha_text.js';
import {meshRaw,attachOrbit,orient,artery,panels,tracePlot,distribution} from './cmha_paint.js';
const s={key:'primary',px:.5,id:null,point:null,which:'contacts',showSupport:true,opaque:false,look:'artery',filter:'all',query:''};
let ix,traces,item,q,pending=0,serial=0,worker,timer,loading=false,error=false,CI=null,bootFailed=false;
const active=()=>S.page==='cmha'&&!!$('#cmStudy');
const row=()=>q.per[s.id];
const source=()=>row().raw;
const model=()=>[q.u,q.v];
const locked=p=>p.fixed?L('预设比较','Protocol setting'):L('探索性比较','Exploratory setting');
const interval=x=>x?F(x[0])+' – '+F(x[1]):'—';
const label=()=>L('离壁距离阈值','Clearance threshold');
const link=(text,url)=>`<a href="${url}" rel="noopener noreferrer" target="_blank">${text} ${I('arrow-up-right',13)}</a>`;
const tb=(head,body)=>`<div class="cx-table"><table><thead><tr>${head.map(x=>'<th>'+x+'</th>').join('')}</tr></thead><tbody>${body.join('')}</tbody></table></div>`;
const metric=(k,v,n='')=>`<div><dt>${k}</dt><dd>${v}</dd>${n?'<small>'+n+'</small>':''}</div>`;
const presetButtons=()=>group('cx-preset',[[0,L('全部','Any')],[.5,L('半像素','½ pixel')],[1,L('一像素','1 pixel')]],s.px,label(),'small');
const sel=(id,options,current,tip,cls='')=>`<select id="${id}" class="${cls}" aria-label="${tip}">${options.map(([k,v])=>`<option value="${ea(k)}" ${k===current?'selected':''}>${ea(v)}</option>`).join('')}</select>`;
const pieces=()=>sel('cmIDs',q.rows.map(c=>[c.id,c.id+(c.status==='ok'?'':' · '+L('排除','excluded'))]),s.id,L('病变编号','Lesion code'));
const keySelect=()=>sel('cmKey',Object.keys(comparisons).map(k=>[k,ls()[k]]),s.key,L('选择几何比较','Choose comparison'));
function keepURL(){
 if(!active())return;
 const dest=new URL(location.href);dest.hash=urlTag(s.id,s.key,s.px);
 if(dest.href!==location.href)history.replaceState(null,'',dest)
}
function params(){
 const tr=new URLSearchParams(location.hash.split('?')[1]||''),key=tr.get('method')||'primary',px=tr.get('px')??'0.5',id=tr.get('case')?.toUpperCase()||ix.example;
 const invalid=!Object.hasOwn(comparisons,key)||!/^(?:0(?:\.\d{1,2})?|1(?:\.\d{1,2})?|2(?:\.0{1,2})?)$/.test(px)||!ix.rows.some(r=>r.case===id);
 if(invalid)throw Error(L('病例或参数无效。请从队列页重新选择。','Unknown lesion or parameter. Choose a case in the cohort tab.'));
 if(s.id!==id||s.key!==key){item=null;s.point=null;s.look='artery';s.which=comparisons[key][0]}
 Object.assign(s,{id,key,px:Number(px)})
}
async function loadScene(){
 const stamp=++pending,chosen=s.id,block=ix.groups[source().group];
 if(item?.case===chosen)return;
 item=null;loading=true;error=false;
 try{
   const bytes=await data('cx-'+block.file,block.file);
   if(stamp!==pending)return;
   const bytes0=await unpack(bytes,block),z=scene(JSON.parse(new TextDecoder().decode(bytes0)),chosen,ix);
   if(stamp!==pending||s.id!==chosen)return;
   item={case:chosen,raw:meshRaw(z.mesh),views:z.views,faces:z.mesh.faces,vertices:z.mesh.n};
   orient(item,s.look)
 }catch(e){
   if(stamp!==pending)return;
   error=true;delete D['cx-'+block.file]
 }finally{if(stamp===pending)loading=false}
}
export async function setup(){
 ix=await data('cmha');
 if(!validIndex(ix)){delete D.cmha;throw Error('CMHA · index')}
 params();
 if(!traces){
   try{traces=mapTraces(ix,await unpack(await data('cmTraces',ix.traces.file),ix.traces))}
   catch(e){delete D.cmTraces;throw e}
 }
 q=compare(ix,traces,s.key,s.px*pitch);
 await loadScene()
}
function dot(m){return `<i class="cx-mark ${m===q.u?'cx-teal':'cx-blue'}"></i>${method(m)}`}
function badges(){
 const x=row();
 return `<span class="cx-code">${x.id}</span><span class="cx-qc ${x.status==='ok'?'passed':''}">${why(x.status)}</span>`
}
function slices(){
 const x=row();
 return model().map((m,i)=>{
  const a=i?x.b:x.a,meta=x.raw.variants[m],k=i?'B':'A',range=q.h&&a?F(a.low,1)+'–'+F(a.high,1)+'%':a?mm(meta.free_mm):'';
  return `<div class="cx-slice"><div class="cx-name">${dot(m)}</div>
  <canvas tabindex="0" role="img" class="cx-cut" id="cmSlice${k}" aria-label="${method(m)+' · '+L('截面。方向键选点','Section. Arrow keys select a point')}"></canvas>
  <div class="cx-pvalue"><b>${pct(a?.mid)}</b><span>${range}</span></div>
  </div>`
 }).join('')
}
function summaryCard(){
 let r=row(),a=source();
 return `<div class="cx-contrast"><div><h3>${L('该病变的比例差','Lesion difference')}</h3><strong>${pp(r.mid)}</strong></div>
  <div><h3>${L('人工测量的周长','Manual circumference')}</h3><strong>${mm(a.manual)}</strong></div></div>
  <div class="cx-modes">${model().map(m=>`<span>${dot(m)} <b>${mm(a.variants[m].perimeter_mm)}</b></span>`).join('')}</div>
  <p class="cx-hint">${r.status==='ok'?(q.h?L('百分比下方为弧长离散界。玫红线标出离壁距离超过阈值的腔内边缘。','Ranges bound arc sampling error. Rose marks the inside edge beyond the threshold.'):L('按平面交线直接求长。玫红线以 2,048 个中点标出腔内边缘。','Direct planar length. Rose shows the 2,048-point approximation.')):L('此项不计入汇总。','Omitted from this comparison. ')+why(r.status)}${q.u==='smoothed'?' '+L('三维图始终显示原始壁面。','3D shows the original wall throughout.'):''}</p>`
}
function toolbar(){
 return `<div class="cx-tools">
 <div class="cx-field"><label for="cmKey">${L('比较方法','Comparison')}</label>${keySelect()}</div>
 <div class="cx-field cx-dial"><div><label for="cmRange">${label()}</label><output id="cmRead" for="cmRange"></output></div><input id="cmRange" type="range" min="0" max="2" step=".01" value="${s.px}"></div>
 <div class="cx-toggle" id="cmPresets">${presetButtons()}</div>${icons('cx-reset','rotate-ccw',L('恢复预设比较','Restore protocol setting'))}</div>`
}
function info(){
 const manual=ix.circumference,stats=manual.metrics;
 return `<div class="cx-meta">
 <section class="card cx-paper">${cardTitle('table',L('与人工周长的差距','Agreement with manual circumference'))}
 <p class="cx-note">${L('原论文用三维表面工具手工测量瘤颈周长。84 处病变一一对应，先在每位参与者内汇总。','The source team manually measured circumference on the 3D surface. All 84 matched lesions were averaged within participant first.')}</p>
 ${tb([L('周长来源','Perimeter'),L('偏差','Signed')+' (mm)',L('绝对差','Absolute')+' (mm)','ρ'],['rim','source','contacts'].map(m=>`<tr><td>${m==='rim'?L('空间边界','Spatial rim'):method(m)}</td><td>${signed(stats[m].signed_median_mm)}</td><td title="95% · ${interval(stats[m].absolute_interval)}">${F(stats[m].absolute_median_mm)}</td><td>${F(stats[m].rho,3)}</td></tr>`))}
 <p class="cx-hint">${L('表中差值为参与者中位数。ρ 为 Spearman 相关系数。周长接近不代表截面位置一致。','Differences are participant medians. ρ denotes Spearman correlation. Similar lengths do not establish spatial agreement.')}</p></section>
 <section class="card cx-paper">${cardTitle('database',L('数据与复核','Data and verification'))}
 <p class="cx-note">${L('前 3 位参与者只用于开发。其余 96 人共 102 处病变全部尝试。锁定几何计算后才读取人工周长。','The first three participants were reserved for development. We processed all 102 lesions in the other 96 participants and opened the manual values after locking the geometry.')}</p>
 <p class="cx-hint">${credit()} ${caution()}</p>
 <p class="cx-credits">${ix.credit}</p>
 <div class="cx-links">${link(L('数据论文','Article'),ix.article)}${link('Figshare v1',ix.dataset)}${link('CC BY 4.0',ix.license)}${btn('cx-protocol',L('方法与校验','Audit trail'),'check','tiny')}</div>
 </section></div>`
}
export function shell(){
 return title('CMHA  /  MCA  ·  CTA',L('同一瘤颈，两种边界','Two ways to trace one neck'),
 L('保持血管表面不变，比较从三维边界和体素接触带拟合的截面。','Hold the artery fixed and compare planes fitted to the surface rim and to voxel contacts.'),
 `<a class="btn" href="#cohort">${I('arrow-left',16)} ${L('磁共振队列','MRA cohort')}</a>${btn('cx-export',L('导出分析','Export analysis'),'download','primary')}`)+
 `<div class="cx" id="cmStudy">
 <section class="card cx-stage">
 <div class="cx-bar"><div>${icons('cx-prev','chevron-left',L('上一例','Previous lesion'))}${pieces()}${icons('cx-next','chevron-right',L('下一例','Next lesion'))}<span id="cmBadges">${badges()}</span></div><div>${btn('cx-example',L('中位病例','Median example'),'crosshair','tiny')}${icons('cx-save','camera',L('保存病例图','Save case figure'))}</div></div>
 <div class="cx-layout">
 <div class="cx-volume"><div class="cx-vol-top"><span>${I('box',16)} ${L('原始血管表面','Source artery')}</span>
 <div>${icons('cx-shell','move-3d',L('显示或隐藏透明壁面','Toggle translucency'),'aria-pressed="'+s.opaque+'"')}${icons('cx-home','rotate-ccw',L('重置视角','Reset view'))}</div></div>
 <canvas id="cmVolume" tabindex="0" role="img" aria-label="${L('三维血管。拖动或用方向键旋转，滚轮缩放','3D artery. Drag or use arrow keys to rotate and scroll to zoom')}"></canvas>
 <div id="cmSurfaceStatus" class="cx-busy" hidden></div>
 <div class="cx-vol-actions" id="cmOrbit">${viewModes()}</div></div>
 <div class="cx-side"><div class="cx-pair-top"><h2>${L('边缘落在腔内的比例','Perimeter inside the lumen')}</h2>${icons('cx-points','circle-dot',L('显示或隐藏拟合点','Show or hide fit points'),'aria-pressed="'+s.showSupport+'"')}</div>
 <div class="cx-pair" id="cmCuts">${slices()}</div>
 <div id="cmLesion">${summaryCard()}</div></div>
 </div>${toolbar()}</section>
 <section class="card cx-paper cx-profile">
 <div class="cx-linetitle"><div><h2>${L('沿凸包边缘的离壁距离','Clearance along the perimeter')}</h2>
 <p class="cx-hint">${L('正值在管腔内，负值在外。各自从首个顶点起算，两条曲线不逐点配准。','Positive inside, negative outside. Each curve begins at its own first vertex. Points are not registered across curves.')}</p></div>
 <div id="cmPoint" aria-live="polite"></div></div>
 <canvas id="cmTrace" tabindex="0" role="img" aria-label="${L('距离曲线，单位毫米。点击或用方向键选点','Clearance in mm. Click or use arrow keys to select a point')}"></canvas>
 <div class="cx-profile-foot"><span id="cmTraceKey"></span>${btn('cx-worst',L('定位最深点','Find deepest point'),'crosshair','tiny')}${btn('cx-traces',L('导出逐点值','Trace CSV'),'file-spreadsheet','tiny')}</div>
 </section>
 <section class="card cx-paper cx-study"><div class="cx-linetitle"><div><div class="over">CMHA   /   96 ${L('位参与者','PARTICIPANTS')}</div><h2>${L('参与者之间的差异','Differences across participants')}</h2></div><span id="cmMode"></span></div>
 <dl class="cx-numbers" id="cmStats"></dl>
 <canvas id="cmDist" tabindex="0" role="img" aria-label="${L('按比例差排序的参与者。点击或方向键选择。','Participants ordered by difference. Click or use the arrow keys to select.')}"></canvas>
 <p class="cx-detail" id="cmActive" aria-live="polite"></p>
 <div class="cx-detail" id="cmDistHelp"></div></section>
 <section class="card cx-paper"><div class="cx-linetitle"><h2>${L('逐例质控','Lesion audit')}</h2>
 <div class="cx-filters">${sel('cmFilter',[['all',L('全部','All lesions')],['pass',L('已纳入','Eligible')],['fail',L('排除','Excluded')]],s.filter,L('筛选纳入状态','Filter by eligibility'))}
 <input id="cmFind" type="search" autocomplete="off" aria-label="${L('按编号搜索','Search by code')}" placeholder="${L('搜索编号','Find ID')}" value="${ea(s.query)}"></div></div>
 <div id="cmList"></div></section>${info()}</div>`
}
function viewModes(){return group('cx-look',[['artery',L('全貌','Artery')],['neck',L('瘤颈','Neck')],['plane',L('正视','En face')]],s.look,L('三维视角','Camera'),'small')}


function audit(){
 const list=q.rows.filter(r=>(s.filter==='all'||(r.status==='ok')===(s.filter==='pass'))&&r.id.toLowerCase().includes(s.query.trim().toLowerCase()));
 const head=[L('病变','Lesion'),L('质控','Eligibility'),method(q.u),method(q.v),L('差值','Difference')+' ('+unit()+')',L('弧长离散界','Arc bounds'),L('人工周长','Manual NC')];
 const p=$('#cmList'),y=p.querySelector('.cx-table')?.scrollTop||0;
 p.innerHTML=`<p class="cx-hint">${list.length} / 102 · ${L('点击编号查看对应血管与截面。后缀指同一人的不同病变。','Select an ID to view the artery. Suffixes identify lesions within one participant.')}</p>`+
 tb(head,list.map(r=>`<tr ${r.id===s.id?'aria-current="true"':''}><td><button type="button" data-act="cx-jump" data-v="${r.id}">${r.id}</button></td><td>${why(r.status)}</td><td>${pct(r.a?.mid)}</td><td>${pct(r.b?.mid)}</td><td>${r.mid==null?'—':signed(r.mid)}</td><td>${r.mid==null||!q.h?'—':F(r.low)+' – '+F(r.high)}</td><td>${mm(r.raw.manual)}</td></tr>`));
 p.querySelector('.cx-table').scrollTop=y
}
function stats(){
 $('#cmMode').innerHTML=`<span class="cx-qc ${q.fixed?'passed':''}">${locked(q)}</span>`;
 $('#cmStats').innerHTML=metric(L('纳入人数','Participants'),q.patients.length+' / 96',q.valid+L(' 处病变',' lesions'))+
 metric(L('差值中位数','Median difference'),pp(q.medians[1]),method(q.u)+' − '+method(q.v))+
 metric(L('95% 自助法区间','95% bootstrap interval'),`<span id="cmCI">${CI?interval(CI):'…'}</span>`,L('按人重抽样 10,000 次','10,000 participant resamples'))+
 metric(L('正 / 负 / 待定','Positive / negative / unclear'),[q.positive,q.negative,q.unclear].join(' / '),q.h?L('考虑弧长离散界','With arc sampling bounds'):L('直接计算交线','Direct planar intersections'));
 $('#cmDistHelp').innerHTML=L('每个点代表一人，同一人的多处病变先取平均。横虚线为中位数。','Each dot is a participant. Multiple lesions are averaged within participant. The dashed line is the median. ')+(q.h?L('竖线给出弧长采样的上下界。','Vertical lines bound arc sampling. ')+L('中位数范围为 ','The bounded median spans ')+interval([q.medians[0],q.medians[2]])+' '+unit()+L('。','. '):'')+L('点击任一点选择对应病例。','Select a dot to inspect the corresponding case.');
 if(bootFailed)$('#cmCI').textContent=CI?interval(CI):L('复算失败','Replay failed')
}
function bootstrap(){
 clearTimeout(timer);const id=++serial;
 CI=q.fixed?.interval||null;bootFailed=false;stats();
 const complete=(values)=>{
    if(!active()||id!==serial)return;
    const ok=values?.length===2&&values.every((v,i)=>Number.isFinite(v)&&(!q.fixed||Math.abs(v-q.fixed.interval[i])<1e-8));
    bootFailed=!ok;
    if(ok)CI=values;else CI=null;
    $('#cmCI').textContent=ok?interval(values):L('复算失败','Replay failed');
    $('#cmCI').title=ok?L('浏览器复算通过','Recalculated in browser'):'';
 };
 timer=setTimeout(async()=>{
   const values=q.patients.map(r=>r.mid);
   const fallback=async()=>{
     if(id!==serial)return;
     try{const m=await import('./cmha_boot.js');complete(m.bootstrap(values))}catch{complete(null)}
   };
   try{
    if(!worker)worker=new Worker(new URL('./cmha_boot.js',import.meta.url),{type:'module'});
    worker.onmessage=e=>{if(e.data.id===id)complete(e.data.result)};
    worker.onerror=()=>{worker?.terminate();worker=null;fallback()};
    worker.postMessage({id,values})
   }catch{await fallback()}
 },120)
}
function activeLine(person){
 if(!person)person=q.patients.find(r=>r.cases.includes(s.id));
 $('#cmActive').textContent=person?person.cases.join(' · ')+'   '+pp(person.mid)+(q.h?'   ('+F(person.low)+' – '+F(person.high)+')':''):s.id+' · '+why(row().status)
}
function hoverRead(){
 const valid=model().includes(s.which)&&Number.isInteger(s.point)&&source().variants[s.which]?.status==='ok';
 const root=$('#cmPoint');
 if(!valid){root.textContent=L('点选曲线或任一截面边缘','Select either trace or a section edge');return}
 const d=traces.get(source().variants[s.which].offset).raw[s.point];
 root.innerHTML=`<b>${dot(s.which)} · ${F((s.point+.5)*100/nseg,2)}%</b> <strong>${signed(d,4)} mm</strong>`
}
function updateSurface(){
 const status=$('#cmSurfaceStatus');
 if(!status)return;
 status.hidden=!!item;
 status.innerHTML=error?btn('cx-reload',L('重试三维加载','Reload 3D surface'),'rotate-ccw'):L('读取病例…','Loading case…');
 $('#cmOrbit').innerHTML=viewModes();
 for(let el of $$('#cmOrbit button'))el.disabled=el.dataset.v!=='artery'&&!item?.views.source;
 for(let id of ['cx-save','cx-traces','cx-worst']){const el=$('[data-act="'+id+'"]');if(el)el.disabled=!item||(id!=='cx-save'&&!model().some(m=>!!item.views[m]))}
}
function syncCase(){
 const x=$('#cmIDs');if(x)x.value=s.id;
 $('#cmBadges').innerHTML=badges();
 $('#cmLesion').innerHTML=summaryCard();
 $('#cmCuts').innerHTML=slices();
 $('#cmTraceKey').innerHTML=dot(q.u)+' '+dot(q.v)+' <i class="cx-mark cx-orange"></i>'+thresholdText(q.h);
 $('#cmKey').value=s.key;$('#cmRange').value=String(s.px);
 $('#cmRead').textContent=F(s.px,2)+' px · '+F(q.h,4)+' mm';
 $('#cmPresets').innerHTML=presetButtons();
 keepURL();updateSurface();hoverRead();activeLine();attachSlices()
}
function redrawCase(){
 if(!active())return;
 artery($('#cmVolume'),item,s,q);
 panels(item,s,q,traces);
 tracePlot($('#cmTrace'),s,q,traces);
 hoverRead()
}
export function draw(){
 if(!active())return;redrawCase();distribution($('#cmDist'),q,s)
}
function updateResults(){
 q=compare(ix,traces,s.key,s.px*pitch);
 if(!model().includes(s.which)){s.point=null;s.which=q.u}
 for(const o of $('#cmIDs').options)o.textContent=o.value+(q.per[o.value].status==='ok'?'':' · '+L('排除','excluded'));
 syncCase();bootstrap();audit();draw()
}
async function select(id,top=false){
 if(!q?.per[id])return;
 const changed=s.id!==id;
 if(changed){s.id=id;s.point=null;s.look='artery';s.which=q.u}
 if(top)$('#cmStudy').scrollIntoView({block:'start',behavior:'instant'});
 const promise=loadScene();syncCase();audit();draw();
 await promise;
 if(!active()||id!==s.id)return;
 updateSurface();draw()
}
function pointer(m,i){
 if(!Number.isInteger(i)||!model().includes(m)||!item?.views[m])return;
 s.which=m;s.point=(i+nseg)%nseg;
 redrawCase()
}
function keypoint(e,m){
 if(!['Home','End','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
 e.preventDefault();const n=['ArrowLeft','ArrowDown'].includes(e.key)?-1:1;
 pointer(m,e.key==='End'?nseg-1:e.key==='Home'?0:s.point==null?0:s.point+n*(e.shiftKey?32:1))
}
function xy(el,e){const p=el.getBoundingClientRect();return [e.clientX-p.left,e.clientY-p.top]}
function attachSlices(){
 for(let k of ['A','B']){
    const el=$('#cmSlice'+k),m=k==='A'?q.u:q.v;
    el.onclick=e=>{
      if(!el._hit)return;
      const [x,y]=xy(el,e);let d=Infinity,j=-1;
      el._hit.forEach((v,i)=>{let t=(x-v[0])**2+(y-v[1])**2;if(t<d){j=i;d=t}});
      if(j>=0)pointer(m,j)
    };
    el.onkeydown=e=>keypoint(e,m)
 }
}
export function bind(api){
 attachOrbit($('#cmVolume'),()=>{if(active())artery($('#cmVolume'),item,s,q)});
 $('#cmIDs').onchange=e=>select(e.target.value);
 $('#cmKey').onchange=e=>{s.key=e.target.value;s.point=null;updateResults()};
 let frame=0;
 $('#cmRange').oninput=e=>{
    const value=+e.target.value;
    if(frame)cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>{frame=0;if(active()&&e.target.isConnected){s.px=value;updateResults()}})
 };
 $('#cmFilter').onchange=e=>{s.filter=e.target.value;audit()};
 $('#cmFind').oninput=e=>{s.query=e.target.value;audit()};
 let t=$('#cmTrace');t.onclick=e=>{const p=t._pick?.(...xy(t,e));if(p)pointer(...p)};
 t.onkeydown=e=>keypoint(e,s.which);
 const a=$('#cmDist');
 a.onpointermove=e=>activeLine(a._pick?.(xy(a,e)[0]));
 a.onpointerleave=()=>activeLine();
 a.onclick=e=>{const p=a._pick?.(xy(a,e)[0]);if(p)select(p.cases.includes(s.id)?p.cases[(p.cases.indexOf(s.id)+1)%p.cases.length]:p.cases[0])};
 a.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight','Enter'].includes(e.key))return;
    e.preventDefault();
    if(e.key==='Enter'){select(s.id,true);return}
    const list=q.patients.slice().sort((a,b)=>a.mid-b.mid||a.id.localeCompare(b.id));
    const k=list.findIndex(p=>p.cases.includes(s.id)),dir=e.key==='ArrowLeft'?-1:1;
    select(list[k<0?0:(k+dir+list.length)%list.length].cases[0])
 };
 syncCase();audit();bootstrap()
}
export function leave(){
 ++pending;++serial;worker?.terminate();worker=null;clearTimeout(timer);item=null
}


function protocol(){
 const text=L('实际三维边界拟合的平面与体素接触带拟合的平面分别求凸包。两者均在同一带瘤动脉上计算。平滑对照另用平滑后的壁面。网格由表面生成，并非从原始 CTA 重新分割。','We fit planes to the spatial rim and the voxel contact band and take convex hulls in each plane. Both are measured against the same artery, except for the separate smoothed-wall comparison. Grid labels come from surfaces. They are not new CTA segmentations.');
 const tol=L('每条边界等弧长分成 2,048 段，逐段判断中点是否在管腔内，并求至三角面的最短三维距离。弧长界考虑半段长度与 0.00001 mm 的计算余量。零阈值时直接按截面线求长。','For each of 2,048 equal arc intervals we locate the midpoint in the lumen section and compute its minimum 3D triangle distance. Bounds use half the interval plus 0.00001 mm. At zero clearance we measure the planar intersection directly.');
 const keys=Object.keys(ix.checks);
 modal(L('几何复核记录','Geometry audit'),`<div class="cx cx-audit"><p>${text}</p><p>${tol}</p>
 <p>${L('各网格下的物理阈值相同。预设半像素为 115/512 mm。部分对照的可用病例不同，不能直接将两个中位数相减。','The same physical threshold is used for every grid. Half a pixel is 115/512 mm. Samples differ by comparison. Subtracting two group medians does not give the paired effect.')}</p>
 ${tb([L('方案','Setting'),L('人 / 病变','People / lesions'),L('中位差','Median')+' ('+unit()+')','95%'],Object.entries(ix.comparisons).map(([k,v])=>`<tr><td>${ls()[k]}</td><td>${v.patients} / ${v.lesions}</td><td>${signed(v.median)}</td><td>${interval(v.interval)}</td></tr>`))}
 <h3>${L('可复核记录','Verification trail')}</h3><p>${L('本机时间与文件摘要仅记录处理顺序，未经第三方登记。','Local timestamps and digests document order. They are not an independent registration.')}</p>
 ${keys.map(k=>`<p><b>${k}</b> · ${ix.checks[k].utc}<br><code>${ix.checks[k].sha256}</code></p>`).join('')}
 <p>${L('第二套算法核对的距离数','Wall distances checked by a second algorithm')} · ${ix.distance.points.toLocaleString('en-US')} · max |Δ| ${ix.distance.max_abs_mm.toExponential(3)} mm</p>
 ${btn('cx-records',L('下载质控记录','Download audit'),'download','tiny')}</div>`,true)
}
function exportTrace(){
 const out=[[L('病变','Lesion'),L('方法','Method'),'n / 2048',L('弧长位置 (%)','Arc position (%)'),'x (mm)','y (mm)','z (mm)',L('带符号距离 (mm)','Signed clearance (mm)'),L('阈值 (mm)','Threshold (mm)'),L('中点超过阈值','Midpoint above threshold'),L('数据','Source')]];
 for(let m of model()){
   const z=item?.views[m];if(!z)continue;
   const d=traces.get(source().variants[m].offset).raw;
   for(let i=0;i<nseg;i++)out.push([s.id,m,i+1,100*(i+.5)/nseg,...xyz(z,z.points[i]),d[i],q.h,Number(d[i]>q.h),i===0?ix.credit+' · '+ix.dataset+' · '+credit():''])
 }
 if(out.length>1)csv('CMHA-'+s.id+'-'+s.key+'-'+s.px+'px.csv',out)
}
function exportStudy(){
 const rows=[[L('病变','Lesion'),L('参与者','Participant'),L('纳入规则','Rule'),'A','B',L('阈值 (mm)','Threshold (mm)'),L('状态','Status'),'A (%)','B (%)',L('A − B (百分点)','A − B (pp)'),L('下界','Lower'),L('上界','Upper'),L('人工周长 (mm)','Manual NC (mm)'),L('参与者差值','Participant difference'),L('来源与改动','Credit and changes')]];
 for(let r of q.rows)rows.push([r.id,r.who,q.key,q.u,q.v,q.h,r.status,r.a?.mid,r.b?.mid,r.mid,r.low,r.high,r.raw.manual,q.patients.find(v=>v.cases.includes(r.id))?.mid,r===q.rows[0]?ix.credit+' · '+ix.dataset+' · '+credit():'']);
 csv('CMHA-'+s.key+'-'+s.px+'px-'+L('CN','EN')+'.csv',rows)
}
function exportRecord(){
 save('CMHA-'+s.id+'-audit.json',JSON.stringify({credit:ix.credit,changes:credit(),source:ix.dataset,article:ix.article,license:ix.license,checks:ix.checks,distance:ix.distance,offline:ix.replay,
   current:{case:s.id,protocol:q.preset||null,comparison:q.key,clearance_mm:q.h,patients:q.patients.length,lesions:q.valid,median_pp:q.medians[1],bounds_pp:q.h?[q.medians[0],q.medians[2]]:null,bootstrap_95_pp:CI,excluded:q.reasons,patient_effects:q.patients},preset_results:ix.comparisons,manual:ix.circumference},null,2))
}
function figure(){
 if(!item)return;
 const card=document.createElement('canvas');card.width=2000;card.height=1510;
 const g=card.getContext('2d'),c=S.dark?'#d9e5ff':'#1e3454';
 g.fillStyle=S.dark?'#142030':'#f5f8fc';g.fillRect(0,0,2000,1510);
 g.fillStyle=c;
 const words=(x,y,k,t,w=1860)=>{g.font=k+'px "Segoe UI", "Microsoft YaHei", sans-serif';g.fillText(t,x,y,w)};
 const insert=(el,x,y,w,h)=>{const f=Math.min(w/el.width,h/el.height);g.drawImage(el,x+(w-el.width*f)/2,y+(h-el.height*f)/2,el.width*f,el.height*f)};
 words(70,79,45,'PulseGuard    /    CMHA    ·    '+s.id+'    /    '+ls()[q.key]);
 words(70,137,30,locked(q)+'   ·   '+thresholdText(q.h)+'   ·   '+why(row().status));
 insert($('#cmVolume'),60,185,830,630);words(75,855,28,L('原始血管及截面投影','Sections on original artery'));
 for(let j=0;j<2;j++){
   let x=927+j*513,slot=j?'B':'A';insert($('#cmSlice'+slot),x,217,487,510);
   words(x+20,790,28,method(model()[j])+'   '+pct((j?row().b:row().a)?.mid),470);
   words(x+20,834,24,mm(source().variants[model()[j]].perimeter_mm),450)
 }
 words(70,925,30,L('沿各自边界的离壁距离 (mm)，玫红色为阈值','Clearance along each perimeter (mm), threshold in rose'));
 insert($('#cmTrace'),70,950,1850,312);
 words(70,1310,27,L('病变差值','Lesion difference')+'   '+pp(row().mid)+'     /     '+L('参与者中位差','Participant median')+'   '+pp(q.medians[1])+'    ·    n = '+q.patients.length);
 words(70,1370,23,ix.credit+'   ·   '+ix.dataset);
 words(70,1410,23,credit()+'   '+caution());
 words(70,1450,22,ix.license+'   ·   '+L('仅供研究','Research only'));
 card.toBlob(b=>b&&save('PulseGuard-CMHA-'+s.id+'-'+q.key+'-'+s.px+'px-'+L('CN','EN')+'.png',b))
}
export async function action(k,v,el){
 if(!k.startsWith('cx-'))return;
 if(k==='cx-jump')return select(v,true);
 if(k==='cx-example'){s.key='primary';s.px=.5;updateResults();return select(ix.example)}
 if(k==='cx-protocol')return protocol();
 if(k==='cx-records')return exportRecord();
 if(k==='cx-reset'||k==='cx-preset'){
    if(k==='cx-reset'){s.px=.5;s.key='primary'}else s.px=Number(v);
    updateResults();return
 }
 if(k==='cx-next'||k==='cx-prev'){
    const i=q.rows.findIndex(r=>r.id===s.id);return select(q.rows[(i+(k==='cx-next'?1:-1)+q.rows.length)%q.rows.length].id)
 }
 if(k==='cx-reload')return select(s.id);
 if(k==='cx-points'||k==='cx-shell'){
   const option=k==='cx-shell'?'opaque':'showSupport';s[option]=!s[option];el.setAttribute('aria-pressed',String(s[option]));redrawCase();return
 }
 if(k==='cx-look'||k==='cx-home'){s.look=k==='cx-home'?'artery':v;orient(item,s.look);updateSurface();redrawCase();return}
 if(k==='cx-worst'){
    let p=-1,a=-Infinity,m='';
    for(let name of model())if(item?.views[name]){
       const d=traces.get(source().variants[name].offset).raw;
       d.forEach((x,i)=>{if(x>a){p=i;a=x;m=name}})
    }
    if(p>=0)pointer(m,p);return
 }
 if(k==='cx-save')return figure();
 if(k==='cx-traces')return exportTrace();
 if(k==='cx-export')return exportStudy()
}
export function agentReading(){
 const r=row();
 const metrics=[[thresholdText(q.h),locked(q)],[method(q.u),pct(r.a?.mid)],[method(q.v),pct(r.b?.mid)],[L('质控','Quality check'),why(r.status)],[L('该病变差值','Lesion contrast'),pp(r.mid)],[L('参与者中位差','Participant median'),pp(q.medians[1])]];
 if(CI)metrics.push([L('95% 参与者区间','Participant 95% interval'),interval(CI)+' '+unit()]);
 if(r.raw.manual)metrics.push([L('人工周长','Measured NC'),mm(r.raw.manual)]);
 if(item?.views[s.which]&&Number.isInteger(s.point)){
   const d=traces.get(r.raw.variants[s.which].offset).raw[s.point];
   metrics.push([method(s.which)+' · #'+(s.point+1),signed(d,4)+' mm'])
 }
 return {title:'CMHA · '+s.id+' · '+ls()[q.key],metrics,refs:['PG62','PG63'],prompt:L('CMHA 网格间距减半后怎样？','What changed at half grid spacing in CMHA?'),note:method(q.u)+' − '+method(q.v)+' · n = '+q.patients.length+' · '+caution()}
}

