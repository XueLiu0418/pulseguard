import {$,$$,D,S,L,I,F,ea,data,avg,num,canvas,group,btn,icons,stat,cardTitle,title,flag,checkRow,link,save,csv,modal} from './core.js';
import {outline} from './polygon.js';
const a=S.co;a.foot='hull';a.margin='0';a.zoom=false;a.contacts=true;a.share=true;
let now,sim,selected;
const eligible=r=>r[a.extended?'sensitivity':'primary'],getStats=()=>D.cohort.summary[a.extended?'sensitivity':'primary'];
const pct=(x,p=1)=>x==null?'—':F(100*x,p)+'%';
const reasons=()=>({fragmented_contact:L('接触区不连通','Disconnected contact'),disconnected_sac:L('瘤囊不连通','Disconnected sac'),outside_lumen:L('瘤囊超出管腔','Sac beyond lumen'),ambiguous_direction:L('方向不明确','Ambiguous orientation'),ok:L('纳入','Included')});
const sigma=()=>[['raw',L('原始','Raw')],['base','0.275 mm'],['smooth','0.40 mm']];
const list=()=>D.cohort.rows.filter(eligible),picked=()=>list().find(r=>r.id===a.k)||list()[0];
export async function setup(){
 await Promise.all([data('cohort'),data('rim')]);
 if(!list().some(r=>r.id===a.k))a.k=list()[0].id
}
const ref=()=>a.sigma==='base'&&a.scale===100&&a.foot==='hull'&&a.margin==='0';
const hulls=()=>[['hull',L('体素中心','Centres')],['faces',L('接触面','Faces')],['corners',L('体素角点','Corners')]];
function measure(id){const z=D.cohort.curves[id],r=D.rim[id];return outline(a.foot==='hull'?z:{...z,hull:r[a.foot]},a.sigma,a.scale,+a.margin*r.d)}
const path=(name,label)=>`<a class="btn tiny" href="./data/${name}.csv" download>${I('file-spreadsheet',15)}${label}</a>`;
const cell=(x,y)=>`<tr><td>${x}</td><td>${y}</td></tr>`;
export function shell(){
 const s=getStats(),r=s.free_fraction,b=list(),f=b.filter(x=>x.simple).length;
 return title('OPENNEURO / DS005096',L('瘤颈截面队列','Aneurysm section cohort'),
 L('检查投影凸包的边缘有多少落在管腔内部。选择病例或更改平滑与缩放参数，直接重算截面几何。','Explore how much of a projected hull lies inside the lumen. Recalculate the geometry by changing the case, smoothing or scale.'),
 `<a class="btn" href="#cmha">${I('scan',16)} ${L('外部 CTA 队列','External CTA cohort')} ${I('arrow-right',15)}</a>`+group('co-rule',[['primary',L('主分析','Primary')],['extended',L('敏感性分析','Sensitivity')]],a.extended?'extended':'primary',L('纳入标准','Inclusion rule')))+
 `<div class="grid"><div class="stack">
 <section class="card flowblock">
 <div class="viewbar"><div class="row">${icons('prev-id','chevron-left',L('上一例','Previous case'))}
 <select id="caseID" aria-label="${L('病例编号','Case ID')}">${b.map(x=>`<option value="${x.id}" ${a.k===x.id?'selected':''}>${x.id}</option>`).join('')}</select>${icons('next-id','chevron-right',L('下一例','Next case'))}</div>
 <div class="tools">${icons('co-contacts','circle-dot',L('切换接触点','Toggle contact points'),'aria-pressed="'+a.contacts+'"')}${icons('co-zoom',a.zoom?'zoom-in':'zoom-out',L('切换整幅视野','Toggle full field'),'aria-pressed="'+a.zoom+'"')}${icons('co-cam','camera',L('保存当前截面','Save section'))}</div></div>
 <div class="contour"><canvas id="coplot" aria-label="${L('截面与自由边','Section and free edges')}"></canvas></div>
 <div class="pad copad"><div class="row legend-plane">
 <span><i class="water"></i>${L('血管截面','Lumen')}</span><span><i class="boundary"></i>${L('投影凸包','Projected hull')}</span><span><i class="internal"></i>${L('腔内自由边','Free edge')}</span><span id="pointskey">● ${L('接触点','Contact points')}</span></div>
 <div id="co-stats"></div>
 <div class="spread gap-sm"><span class="fine">${L('凸包取点','Hull from')}</span>${group('co-hulls',hulls(),a.foot,L('凸包取点','Hull support'),'small')}</div>
 <div class="spread gap-sm"><span class="fine">${L('距轮廓至少','Clearance')} <span id="co-mm"></span></span>${group('co-margin',[['0','0'],['0.5','0.5 d'],['1','1 d']],a.margin,L('平面内边距','Planar clearance'),'small')}</div>
 <p class="fine">${L('接触面模式使用两类标签共用面的角点。红线只包括距平面内管腔轮廓超过所选边距的部分。d 是最长轴的体素间距。','Faces uses shared face corners. Red segments must exceed the selected in-plane clearance from the lumen contour. d is the largest voxel spacing.')}</p>
 <div class="spread gap-sm"><span class="fine">${L('重建平滑尺度','Smoothing scale')}</span>${group('co-sigma',sigma(),a.sigma,L('平滑尺度','Smoothing'),'small')}</div>
 <div class="row gap-sm coslide"><label class="fine" for="scale">${L('凸包缩放','Hull scale')}</label><input id="scale" type="range" min="85" max="145" step="1" value="${a.scale}"><b id="scale-val"></b>${icons('co-reset','rotate-ccw',L('重置参数','Reset parameters'))}</div>
 <p class="fine gap-sm">${L('自由边比例是位于流体内部的凸包边长除以原凸包周长。未标红的部分可能在管腔外。缩放中心为凸包各顶点的算术平均。','The numerator is the hull perimeter inside fluid. The denominator is the full hull perimeter. Unmarked segments can lie outside the lumen. Scaling centres on the vertex mean.')}</p>
 <div class="row gap-sm">${btn('co-run',L('应用到纳入队列','Apply to cohort'),'calculator','primary')}${btn('co-json',L('导出当前截面','Export this section'),'file-json','text')}</div>
 <div id="co-repeat"></div></div></section>
 <section class="card pad">${cardTitle('table-2',L('逐个病灶查看','Lesion explorer'),flag(L('基准参数','Baseline'),'info'))}
 <div class="spread"><label class="row searchcase">${I('search',17)}<input placeholder="sub-001" aria-label="${L('按编号查找','Find ID')}" value="${ea(a.query)}" id="q-id" maxlength="30"></label>
 <select id="co-sort" aria-label="${L('排序','Sort')}">${[['desc',L('自由边比例从高到低','Free edge, high first')],['asc',L('自由边比例从低到高','Free edge, low first')],['case',L('按编号','Case ID')],['excluded',L('仅查看排除病例','Excluded only')]].map(([v,t])=>`<option value="${v}" ${a.sort===v?'selected':''}>${t}</option>`).join('')}</select></div>
 <div id="co-table" class="scroll gap-sm"></div>
 </section></div>
 <div class="stack"><section class="card pad">${cardTitle('chart-no-axes-combined',L('队列汇总','Cohort summary'),flag(L('固定基准','Fixed baseline'),'info'))}
 <div class="stats">${stat(L('参与者','Participants'),s.evaluable_subjects,' / '+s.eligible_subjects)}${stat(L('病灶','Lesions'),s.status.ok,' / '+s.eligible)}</div>
 <div class="coef"><div>${L('参与者自由边比例中位数','Median participant free-edge fraction')}</div><strong>${pct(r.median,2)}</strong><span>95% CI　${pct(r.ci[0],2)} – ${pct(r.ci[1],2)}</span></div>
 <div class="co-dist"><canvas id="co-dist" aria-label="${L('每名参与者的平均自由边比例','Participant averages')}"></canvas></div>
 <p class="fine">${L('每个点代表一名参与者，先平均同一人的多个病灶，再取全组中位数。区间由 10,000 次参与者重采样得到。','Each point represents one participant. Average lesions within each person, then take the group median. Intervals use 10,000 participant bootstrap samples.')}</p>
 ${checkRow('info',L('出现自由边的病灶','Lesions with free edges'),s.free_edge_lesions+' / '+s.status.ok)}
 ${checkRow('info',L('平面截到多个管腔','Multiple plane contours'),s.multi_lumen+' / '+s.status.ok)}
 ${checkRow('info',L('三维界面为单圆盘拓扑','Single-disk topology'),f+' / '+b.length)}
 <div class="callout">${L('这是指定算法和筛选条件下的几何现象。不能外推为患者风险或所有瘤颈定义的失效率。','Results describe this algorithm and selection. They cannot establish individual risk or the failure rate of all neck definitions.')}</div></section>
 <section class="card pad" id="casenote"></section>
 <section class="card pad">${cardTitle('list-filter',L('筛选记录','Selection log'))}<p class="fine">${L('61 次检查、60 人、77 个标注，排除 1 个开发病灶和同一人第二次检查的 2 个病灶后剩余 74 个。','The 61 visits of 60 people contained 77 labels. Leaving out the development lesion and two labels at a repeat visit left 74 candidates.')}</p>
 <p class="fine gap-sm">${a.extended?L('将瘤囊与管腔相交，保留唯一最大连通分量且保留率至少 95%，再检查接触区域。','Intersect sac with lumen. Retain a unique largest connected component if at least 95% of the original sac remains, then check contact.'):L('不编辑标签，要求瘤囊完全在管腔内、瘤囊连通且接触区连通。','Unedited labels require a contained, connected sac and a connected contact region.')}</p>
 <table class="gap-sm"><tbody>${Object.entries(s.status).filter(([k])=>k!=='ok').map(([k,v])=>cell(reasons()[k]||k,v)).join('')}</tbody></table>
 <div class="row gap">${path('cohort'+(a.extended?'_extended':''),L('病灶','Lesions'))}${path('participant'+(a.extended?'_extended':''),L('参与者','Participants'))}${path('lattice',L('三维界面','3D interface'))}</div>
 <div class="row gap-sm">${link('https://openneuro.org/datasets/ds005096','OpenNeuro')}${link('https://doi.org/10.1038/s41597-024-03397-8','Scientific Data')}</div>
 </section></div></div>`
}
function table(){
 const rows=D.cohort.rows.filter(r=>r.id.includes(a.query.toLowerCase().trim())&&(a.sort!=='excluded'||!eligible(r)));
 if(['desc','asc'].includes(a.sort))rows.sort((x,y)=>eligible(x)===eligible(y)?eligible(x)?(a.sort==='desc'?y.free-x.free:x.free-y.free):0:eligible(x)?-1:1);
 $('#co-table').innerHTML=rows.length?`<table><thead><tr><th>${L('编号','ID')}</th><th>${L('自由边','Free edge')}</th><th>${L('长度','Length')} · mm</th><th>${L('面积','Area')} · mm²</th></tr></thead><tbody>${rows.map(r=>`<tr class="${a.k===r.id?'tr-sel':''}"><td>${eligible(r)?`<button data-act="co-case" data-v="${r.id}">${r.id}</button>`:r.id}</td>${eligible(r)?`<td><div class="barcell"><span><i style="width:${100*r.free}%"></i></span>${pct(r.free)}</div></td><td>${F(r.length)}</td><td>${F(r.area)}</td>`:`<td colspan="3">${reasons()[a.extended?r.status2:r.status]}</td>`}</tr>`).join('')}</tbody></table>`:`<p class="fine gap">${L('未找到对应病例。','No cases found.')}</p>`
}
const color=k=>getComputedStyle(document.documentElement).getPropertyValue('--'+k).trim();
function subjectmeans(rows){const g={};for(let r of rows)if(r.free!=null)(g[r.sub]??=[]).push(r.free);return Object.entries(g).map(([id,v])=>({id,value:avg(v)})).sort((a,b)=>a.value-b.value)}
function distribution(){
 let result=canvas($('#co-dist'));if(!result)return;
 const {g,w,h}=result,pts=subjectmeans(list()),W=w-34;
 let x=v=>15+W*(v-.4)/.6;
 g.strokeStyle=color('hair');g.fillStyle=color('muted');g.lineWidth=1;g.font='11px Segoe UI';g.textAlign='center';
 for(let f of [.4,.6,.8,1]){
  g.beginPath();g.moveTo(x(f),6);g.lineTo(x(f),h-24);g.stroke();g.fillText(pct(f,0),x(f),h-8)
 }
 g.strokeStyle=color('teal');let m=getStats().free_fraction.median;g.setLineDash([3,3]);g.beginPath();g.moveTo(x(m),5);g.lineTo(x(m),h-22);g.stroke();g.setLineDash([]);
 pts.forEach((p,i)=>{
  const on=selected.sub===p.id;g.beginPath();g.arc(x(p.value),h-25-(h-34)*i/(pts.length-1),on?5:2.9,0,2*Math.PI);g.fillStyle=color(on?'warm':'graphA');g.fill()
 })
}


function renderSection(){
 const el=$('#coplot'),c=canvas(el);if(!c)return;
 const {g,w,h}=c;
 if(!now){g.fillStyle=color('muted');g.textAlign='center';g.fillText(L('该参数下截面不可用','Section unavailable'),w/2,h/2);return}
 const {h:hull,xy,segments}=now,full=a.zoom?[...xy.flat(2),...hull]:hull;
 let X=full.map(p=>p[0]),Y=full.map(p=>p[1]),mx=(Math.max(...X)+Math.min(...X))/2,my=(Math.max(...Y)+Math.min(...Y))/2;
 const factor=a.zoom?.79:.6,z=factor*Math.min(w/(Math.max(...X)-Math.min(...X)),h/(Math.max(...Y)-Math.min(...Y)));
 const screen=([x,y])=>[w/2+(x-mx)*z,h/2-(y-my)*z],ring=pts=>{g.moveTo(...screen(pts[0]));for(let p of pts.slice(1))g.lineTo(...screen(p))};
 const step=[.1,.25,.5,1,2,5,10,20,40,80].find(d=>d*z>=33)||100;
 g.lineWidth=1;g.strokeStyle=color('grid');g.beginPath();const origin=screen([0,0]);
 for(let x=(origin[0]%(step*z)+step*z)%(step*z);x<w;x+=step*z){g.moveTo(x,0);g.lineTo(x,h)}
 for(let y=(origin[1]%(step*z)+step*z)%(step*z);y<h;y+=step*z){g.moveTo(0,y);g.lineTo(w,y)}
 g.stroke();
 g.beginPath();xy.flat().forEach(ring);g.fillStyle=color('graphB')+'20';g.fill('evenodd');g.strokeStyle=color('graphB');g.lineWidth=2;g.stroke();
 g.save();g.clip('evenodd');g.beginPath();ring(hull);g.fillStyle=color('graphA')+'22';g.fill();g.restore();
 g.beginPath();ring(hull);g.strokeStyle=color('brand');g.lineWidth=1.8;g.setLineDash([5,5]);g.stroke();g.setLineDash([]);
 if(a.contacts){
   g.fillStyle=color('soft')+'8c';for(let p of D.cohort.curves[a.k].band){g.beginPath();g.arc(...screen(p),1.55,0,2*Math.PI);g.fill()}
 }
 g.beginPath();segments.forEach(ring);g.strokeStyle=color('red');g.lineJoin=g.lineCap='round';g.lineWidth=3.6;g.stroke();
 g.font='12px Segoe UI, Microsoft YaHei';g.fillStyle=color('card');g.fillRect(10,h-53,step*z+20,43);g.fillStyle=color('ink');g.strokeStyle=color('ink');g.lineWidth=2;g.beginPath();g.moveTo(20,h-23);g.lineTo(20+step*z,h-23);g.stroke();g.fillText(step+' mm',20,h-33);
 let label=a.k+'   /   '+a.scale+'%  ·  '+hulls().find(r=>r[0]===a.foot)[1]+'  ·  '+a.margin+' d';g.fillStyle=color('card');g.fillRect(10,10,Math.min(w-15,g.measureText(label).width+21),30);g.fillStyle=color('ink');g.fillText(label,20,30,w-30)
}
function updateSection(){
 selected=picked();now=measure(a.k);
 $('#co-mm').textContent=' · '+F(D.rim[a.k].d*(+a.margin),3)+' mm';
 $('#pointskey').hidden=!a.contacts;
 $('#scale-val').textContent=a.scale+'%';
 $('#co-stats').innerHTML=now?`<div class="stats">${stat(L('自由边比例','Free edge'),pct(now.free))}${stat(L('自由边长','Free length'),F(now.length),'mm')}${stat(L('交叠面积','Overlap'),F(now.area),'mm²')}</div>`:flag(L('不可用','Unavailable'));
 $('#casenote').innerHTML=cardTitle('microscope',a.k,flag(ref()?L('基准参数','Baseline'):L('当前试算','Trial'),ref()?'info':'review'))+
 checkRow('info',L('瘤囊体积','Sac volume'),F(selected.sac,1)+' mm³')+
 checkRow('info',L('凸包周长','Hull perimeter'),F(now?.perim)+' mm')+
 checkRow('info',L('贴壁界面面积','Attached area'),F(selected.area3d)+' mm²')+
 checkRow(selected.simple?'ok':'review',L('三维界面拓扑','3D topology'),selected.simple?L('单圆盘','Single disk'):L('需复核','Review'),L('三维数据来自固定体素网格，独立于上面的二维参数。','The 3D result uses the fixed voxel grid, independently of the 2D controls.'))+
 (selected.removed?`<p class="fine">${L('敏感性分析删除的瘤囊体素','Sac voxels removed in sensitivity analysis')} · ${selected.removed}</p>`:'');
 if(sim&&sim.key!==[a.extended,a.sigma,a.scale,a.foot,a.margin].join())sim=null;
 $('#co-repeat').innerHTML=sim?`<div class="callout gap-sm">${L('当前参数下的参与者中位数','Participant median at these settings')} <b>${pct(sim.median,2)}</b><br>${sim.n} ${L('人','people')} · ${sim.rows.filter(r=>r.free!=null).length} / ${sim.rows.length} ${L('个可计算病灶','evaluable lesions')}. ${btn('co-result',L('下载试算','Download trial'),'download','text')}</div>`:'';
 renderSection();distribution()
}
function jump(id,moveto=false){
 a.k=id;$('#caseID').value=id;updateSection();table();if(moveto)$('.flowblock').scrollIntoView({block:'start'})
}
export function bind(api){
 $('#caseID').onchange=e=>jump(e.target.value);$('#q-id').oninput=e=>{a.query=e.target.value;table()};$('#co-sort').onchange=e=>{a.sort=e.target.value;table()};
 $('#scale').oninput=e=>{a.scale=+e.target.value;updateSection()};
 table()
}
export function draw(){updateSection()}
export async function action(k,v,el,api){
 if(k==='co-rule'){a.extended=v==='extended';await api.render();return}
 if(k==='prev-id'||k==='next-id'){
  let rows=list(),i=rows.findIndex(r=>r.id===a.k);jump(rows[(i+rows.length+(k==='prev-id'?-1:1))%rows.length].id);return
 }
 if(k==='co-case'){jump(v,true);return}
 if(k==='co-zoom'){a.zoom=!a.zoom;return api.render()}
 if(k==='co-contacts'){a.contacts=!a.contacts;return api.render()}
 if(k==='co-sigma'){a.sigma=v;return api.render()}
 if(k==='co-hulls'){a.foot=v;return api.render()}
 if(k==='co-margin'){a.margin=String(v);return api.render()}
 if(k==='co-reset'){a.foot='hull';a.margin='0';a.scale=100;a.sigma='base';return api.render()}
 if(k==='co-cam')$('#coplot').toBlob(b=>save('section-'+a.k+'-'+a.sigma+'-'+a.scale+'.png',b));
 if(k==='co-run'){
  const rows=list().map(r=>{
   const q=measure(r.id);
   return {id:r.id,sub:r.sub,free:q?.free,length:q?.length,area:q?.area,perim:q?.perim}
  }),people=subjectmeans(rows),n=people.length,median=n?avg([people[Math.floor((n-1)/2)].value,people[Math.floor(n/2)].value]):null;
  sim={key:[a.extended,a.sigma,a.scale,a.foot,a.margin].join(),rows,n,median};updateSection()
 }
 if(k==='co-result'&&sim)csv('cohort-trial.csv',[['lesion','rule','smoothing','scale_pct','hull','clearance_voxels','clearance_mm','free_fraction','free_mm','perimeter_mm','overlap_mm2'],...sim.rows.map(r=>[r.id,a.extended?'sensitivity':'primary',a.sigma,a.scale,a.foot,a.margin,D.rim[r.id].d*a.margin,r.free,r.length,r.perim,r.area])]);
 if(k==='co-json'&&now)save('outline-'+a.k+'.json',JSON.stringify({source:'OpenNeuro ds005096',id:a.k,unit_length:'mm',smoothing:a.sigma,scale_pct:a.scale,hull_support:a.foot,clearance_voxels:+a.margin,analysis:a.extended?'sensitivity':'primary',...now}))
}


export function agentReading(){
 const p=picked(),v=now;
 const title=(p?.id||'—')+' · '+hulls().find(r=>r[0]===a.foot)[1]+' · '+a.scale+'%';
 const metrics=[[L('筛选后病灶','Filtered lesions'),list().length],[L('瘤囊体积','Sac volume'),p?F(p.sac,1)+' mm³':'—'],[L('自由边比例','Free edge'),pct(v?.free)],[L('自由边长','Free length'),v?F(v.length,2)+' mm':'—']];
 return {title,metrics,refs:['PG26','PG38'],note:L('自由边位于流体内部时，截面可能没有封闭瘤腔。切换边界或余量会改变该比例。病灶数与受试者数须分开统计。','A free edge inside the fluid can leave the sac open. Boundary choice and margin change this fraction. Report lesion and participant counts separately.')}

}
