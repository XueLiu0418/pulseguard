import {$,$$,S,I,L,F,ea,avg,btn,group,stat,cardTitle,checkRow,flag,save,csv,toast,segTitle,num} from './core.js';
import {arms,cuts,portPoint,nearestVertex,flowLabel} from './mesh_io.js';
import {markElement,elementReport,sampleTable} from './element_view.js';
import {portName} from './mesh_locator.js';
import {plotframe,toolbar,legend,tick,chart,timelineLegend} from './plots.js';
import {renderScene,controls} from './viewer.js';
const start=s=>'PG-'+s.box.base.mesh_sha256.slice(0,10);
const tabs=s=>group('mx-cut',cuts.map(k=>[k,segTitle(k)]),s.seg,L('瘤颈定义','Neck definition'),'small');
export const nameOfCase=s=>s.box?.base?.config?'COMSOL · P'+s.box.config.order+'/P1 · '+segTitle(s.seg):L('网格复核','Mesh review')+' · '+segTitle(s.seg);
function settings(s){let z=s.box.base,x=z.config;return 'P'+x.order+'/P1 · '+x.cycles+L(' 周期 · 每周期 ',' cycles · ')+x.steps+L(' 步',' steps/cycle')+' · '+F(x.period_ms,1)+' ms'}
const dotColors=['#1855a9','#af3764','#368eac','#596783'];
function annotate(s,g,P,w,h,probe=true){
 const b=s.box.base;
 if(s.ports){
  const f=s.box.view.tris,port=s.box.view.port;
  for(let [k,t] of b.anatomy.ports.entries()){
   g.save();g.fillStyle=dotColors[k];g.globalAlpha=.63;g.beginPath();
   for(let i=0;i<port.length;i++)if(port[i]===k+1){
    for(let j=0;j<3;j++){
     const a=f[i*3+j]*3,xx=P.coords[a],yy=P.coords[a+1];if(!j)g.moveTo(xx,yy);else g.lineTo(xx,yy)
    }
    g.closePath()
   }
   g.fill();g.globalAlpha=1;
   const [x,y]=P.p(...t.center),e=P.p(...t.center.map((u,i)=>u+1.7*t.normal[i]));
   const dx=e[0]-x,dy=e[1]-y,cx=num(e[0]+(dx>=0?10:-10),16,w-16),cy=num(e[1]+(dy>=0?9:-9),16,h-16);
   g.strokeStyle=dotColors[k];g.lineWidth=1.9;g.beginPath();g.moveTo(x,y);g.lineTo(cx,cy);g.stroke();
   g.beginPath();g.arc(cx,cy,11,0,2*Math.PI);g.fillStyle=S.dark?'#0a1424':'#fff';g.fill();g.stroke();
   g.fillStyle=S.dark?'#f9fcff':'#152538';g.textAlign='center';g.font='bold 10.5px Segoe UI';g.fillText(k?'O'+k:'I',cx,cy+3.25);g.restore()
  }
 }
 if(probe&&s.probeActive){
   const p=portPoint(s.box.view,s.probe),[x,y]=P.p(...p);
   g.save();g.strokeStyle='#101d2b';g.lineWidth=3.8;g.beginPath();g.arc(x,y,5.5,0,Math.PI*2);g.stroke();g.lineWidth=2.3;g.strokeStyle='#ffda61';g.stroke();g.restore()
 }
}
function drawScene(el,s,i,it=S.t,mode=s.mode,report=false){
 const z=s.box.base,arm=arms[i],solved=!!z.config;
 renderScene(el,{raw:z.display,obj:'mesh',it,mode,seg:s.seg,labels:false,limit:s.max||s.box.view.limit||1,
  jet:z.report?.[arm][s.seg].jet[it],trace:z.traces?.[arm],points:solved?{uv:s.box.view.uv[i],count:z.anatomy.nodes}:null,
  annotate:(g,P,w,h)=>{annotate(s,g,P,w,h,!report);if(!report){markElement(s.box,g,P);s.projections??=[];s.projections[i]=P}}})
}
export function scenePanel(s){
 const z=s.box.base,solved=!!z.config;
 const modes=[['shell',L('几何','Surface')],['section',L('瘤颈','Neck')]];
 if(solved)modes.unshift(['flow',L('流线','Flow')],['points',L('点云','Points')]);
 const names=[flowLabel(0),flowLabel(1)];
 const layout=solved?plotframe((s.focus===2?[0,1]:[s.focus]).map(i=>[i,names[i]]),s.mode==='shell'?' ':legend(s.max||s.box.view.limit)):`<div class="viewport"><div class="scene"><div class="modeltag"><b>${L('待复核几何','Geometry review')}</b></div><canvas class="vessel" data-inlet="0" tabindex="0" aria-label="${L('旋转网格','Rotate mesh')}"></canvas></div></div>`;
 return `<section class="card flowblock">${toolbar(s.mode,modes)}${layout}
 <div class="pad"><div class="spread mxwrap">${tabs(s)}<label class="tickbox"><input type="checkbox" id="mx-ports" ${s.ports?'checked':''}>${L('端口','Ports')}</label></div>
 ${solved?`<div class="spread mxwrap gap-sm">${group('mx-focus',[[2,L('对照','Compare')],[0,names[0]],[1,names[1]]],s.focus,L('显示条件','Conditions'),'small')}
 <label class="fine mxscale">${L('色阶上限','Scale max')} <input id="mx-limit" type="number" min=".01" max="500" step=".05" value="${s.max||s.box.view.limit}"> m/s</label></div>`:''}
 <div class="fine gap-sm" id="mx-seg-meta"></div></div></section>`
}
export function portsPanel(s){
 const b=s.box.base,m=b.anatomy,k=b.topology.distance;
 return `<section class="card pad">${cardTitle('shield-check',L('端口与网格','Ports and mesh'),flag(b.ready?L('贴壁面通过','Closed volume'):L('需复核','Review'),b.ready?'ok':'review'))}
 <div class="stats">${stat(L('顶点','Vertices'),m.nodes)}${stat(L('四面体','Tetrahedra'),m.tets)}</div>
 <div class="mxports gap-sm">${m.ports.map((t,j)=>`<button data-act="mx-port" data-v="${j}" type="button"><i style="background:${dotColors[j]}"></i><span><b>${j?'O'+j:'I'}　${portName(j)}</b><small>${t.center.map(u=>F(u,2)).join(' / ')} mm</small></span><strong>${F(t.area_mm2,2)} mm²</strong></button>`).join('')}</div>
 <p class="fine gap-sm">${L('点击端口返回对应裁切面。坐标为面积加权的端面中心。','Choose a port to inspect its cutting plane. Coordinates are area-weighted centres.')}</p>
 ${checkRow(b.ready?'ok':'review',L('贴壁控制体开边','Open control-volume edges'),k.cv.open_edges,L('贴壁面边界环','Rim components')+' '+k.section.rim_components)}
 ${checkRow('info',L('管腔体积','Lumen volume'),F(m.volume_mm3)+' mm³',L('最小 / 中位网格质量','Min / median mean ratio')+' '+F(m.quality.minMeanRatio,3)+' / '+F(m.quality.medianMeanRatio,3))}
 ${checkRow(m.neck.closure_review?'review':'info',L('投影凸包边界','Projected hull rim'),m.neck.edge_in_fluid_mm==null?'—':F(m.neck.edge_in_fluid_mm)+' mm',L('在流体内部的边缘长度。该截面仅供对照。','Edge length inside the fluid. Use the hull for sensitivity checks.'))}
 <details class="gap-sm"><summary>${L('构网记录和端面法向','Mesh record and normals')}</summary>
 <p class="fine gap-sm">${L('瘤颈标记','Neck band')} · ${m.neck.source==='manual'?L('手工','Manual'):L('自动接触区','Contact region')}　${L('移除分量','Discarded components')} ${+m.discardedComponents} · ${b.reoriented?L('已按 RAS 重排','Reindexed to RAS'):L('保持原始轴序','Native axis order')}</p>
 ${m.ports.map((q,i)=>`<p class="fine gap-sm">${portName(i)}　${q.normal.map(t=>F(t,4)).join(' / ')} · ${q.triangles} △</p>`).join('')}
 <p class="fine gap-sm mxhash">Mesh SHA-256　${b.mesh_sha256}</p><p class="fine mxhash">Mask SHA-256　${b.mask_sha256}</p></details></section>`
}
function sample(z,k,j){
 const i=arms.indexOf(k),m=z.base.anatomy,n=m.nodes;const p=z.view.uv[i];
 const values=[];
 for(let t=0;t<20;t++){
   const idx=t*n+j,u=[p[idx*3],p[idx*3+1],p[idx*3+2]];
   values.push([...u,Math.hypot(...u),z.view.pressure[i][idx]])
 }
 return values
}
function table(head,rows){return `<div class="mxtable"><table><thead><tr>${head.map(t=>'<th>'+t+'</th>').join('')}</tr></thead><tbody>${rows.map(row=>'<tr>'+row.map((v,j)=>'<td>'+v+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`}
export const originNote=s=>s.example?L('SUB-'+s.example+' · 使用公开标签重新构网。MRI 波形来自另一位志愿者。此例演示完整求解流程，与研究原网格上的点云验证分开统计。','SUB-'+s.example+' · Remeshed from public labels with a different volunteer’s MRI waveform. This worked solve is separate from point model validation on the original mesh.'):'';
const metrics=s=>{
 const v=s.box.base.report,t=S.t,k=s.seg;
 const q=arms.map(arm=>v[arm][k]);
 return `<div class="stats">${stat(L('射流夹角','Jet angle'),F(v.angles[k][t]),'°')}${stat(L('周期均值','Mean angle'),F(avg(v.angles[k])),'°')}</div>
 ${table([L('本相位','Phase')+' '+5*t+'%',flowLabel(0),flowLabel(1)],[
 ...[['qin',L('流入','In')+' · mL/s'],['qout',L('流出','Out')+' · mL/s'],['net',L('净流量','Net')+' · mL/s'],['fraction',L('相对不平衡','Imbalance')+' · %']].map(([f,label])=>[label,...q.map(z=>F(z[f][t],3))]),
 [L('射流速度','Jet speed')+' · m/s',...q.map(z=>F(Math.hypot(...z.jet[t]),4))],
 [L('平均不平衡','Mean imbalance')+' · %',...q.map(z=>F(z.mean_fraction,2))]])}
 <p class="fine gap-sm">${L('夹角描述入口改变后的方向差异。相对不平衡为净流量绝对值除以流入量。','Angles describe changes with inflow. Relative imbalance is the absolute net flux divided by inward flux.')}</p>`
};
function qc(s){
 const b=s.box.base,r=b.report;
 const row=(label,fn)=>[label,...arms.map(k=>fn(r[k]))];
 return `<section class="card pad">${cardTitle('shield-check',L('数值检查','Numerical checks'))}
 ${table(['%',flowLabel(0),flowLabel(1)],[
 row(L('最大端口不平衡','Maximum port imbalance'),v=>F(Math.max(...v.mass_pct.map(Math.abs)),4)),
 row(L('瘤颈周期平均不平衡','Mean neck imbalance'),v=>F(v[s.seg].mean_fraction,4)),
 row(L('末周期首尾差','Cycle endpoint difference'),v=>F(v.periodic_pct,5)),
 row(L('最大入口偏差','Max inlet mismatch'),v=>F(v.profile_max_pct,4))])}
 ${s.example?`<p class="fine gap-sm">${ea(originNote(s))}</p>`:''}
 <p class="fine gap-sm">${L('端口收支、周期重复性和瘤颈收支是三个独立检查。微小的端口误差不能保证局部守恒。','Global port balance, endpoint agreement and neck balance are separate checks. Small port errors do not establish local conservation.')}</p>
 <details class="gap-sm"><summary>${L('原始字段校验','Source verification')}</summary>
 <p class="fine gap-sm">${L('独立重建端口流量最大差','Largest port reintegration difference')} ${Math.max(...arms.map(k=>r[k].port_err_ml_s)).toExponential(2)} mL/s<br>${L('独立插值最大差','Largest interpolation difference')} ${Math.max(...arms.map(k=>r[k].probe_err_m_s)).toExponential(2)} m/s</p>
 ${['model','java','table','content'].map(k=>`<p class="fine mxhash gap-sm">${k} SHA-256　${b[k+'_sha256']}</p>`).join('')}</details></section>`
}
export function analysisPanel(s){
 return `<div class="stack"><section class="card pad">${cardTitle('activity',L('瘤颈通量','Neck flux'))}<div id="mx-summary"></div><div class="mxplot"><canvas id="mx-angle"></canvas></div><div class="fine">${L('每个相位的射流夹角','Jet angle by phase')} · °</div></section>${qc(s)}</div>`
}
export function probePanel(s){
 return `<section class="card pad">${cardTitle('crosshair',L('节点探针','Vertex probe'),btn('mx-pick',s.probeActive?L('退出选点','Finish picking'):L('在图上选点','Pick on model'),'crosshair','tiny'))}
 <p class="fine">${L('按编号或 RAS 坐标选择最近顶点。图上选点优先选择最前方的邻近顶点。下方的单元面板可查看边中点和二次速度。','Choose by index or nearest RAS position. Picking favours a nearby vertex at the front. For midpoints and quadratic velocities, see the in-cell panel below.')}</p>
 <div class="mxprobe gap-sm"><label>ID <input id="mx-id" type="number" min="0" max="${s.box.base.anatomy.nodes-1}" step="1"></label>${['R','A','S'].map((u,i)=>`<label>${u} · mm<input id="mx-r${i}" type="number" step="any"></label>`).join('')}${btn('mx-nearest',L('定位','Locate'),'focus','tiny')}</div>
 <div id="mx-velocity"></div><div class="mxplot"><canvas id="mx-probe-chart"></canvas></div>${timelineLegend(flowLabel(0)+' · m/s',flowLabel(1)+' · m/s')}
 <div class="row gap-sm">${btn('mx-vertex',L('导出节点时序','Vertex trace'),'download','tiny')}${btn('mx-vtk',L('当前相位线性 VTK','Linear VTK · phase'),'download','tiny')}</div>
 </section>`
}
export function probeFields(s){
 const b=$('[data-act="mx-pick"]');if(b)b.innerHTML=I('crosshair',16)+ (s.probeActive?L('退出选点','Finish picking'):L('在图上选点','Pick on model'));
 if(!$('#mx-id'))return;
 $('#mx-id').value=s.probe;
 portPoint(s.box.view,s.probe).forEach((v,i)=>$('#mx-r'+i).value=F(v,5))
}
export function bindViewer(s,api){
 for(let el of $$('.vessel')){
  controls(el,'mesh',api.draw);
  if(s.probeActive){
   let down;
   el.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]});
   el.addEventListener('pointerup',e=>{
     const pr=s.projections?.[+el.dataset.inlet];if(!pr||!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>4)return;
     const bb=el.getBoundingClientRect(),x=e.clientX-bb.left,y=e.clientY-bb.top,c=pr.coords;
     let best=-Infinity,idx=-1;
     for(let i=0;i<c.length;i+=3){
      const d=Math.hypot(x-c[i],y-c[i+1]);if(d>15)continue;
      const score=c[i+2]*pr.z-d*1.2;
      if(score>best){best=score;idx=i/3}
     }
     if(idx<0)return toast(L('点击更靠近血管的位置','Click closer to the vessel'));
     s.probe=idx;probeFields(s);api.draw()
   })
  }
 }
 $('#mx-ports').onchange=e=>{s.ports=e.target.checked;api.draw()};
 if(!s.box.config)return;
 
 $('#mx-limit').onchange=e=>{let v=+e.target.value;s.max=v>=.01&&v<=500?v:null;api.render()};
 probeFields(s);
 $('#mx-id').onchange=e=>{
   const x=+e.target.value;
   if(!Number.isInteger(x)||x<0||x>=s.box.base.anatomy.nodes){probeFields(s);return}
   s.probe=x;if(!s.probeActive){s.probeActive=true;api.render()}else{probeFields(s);api.draw()}
 }
}
export function viewerAction(s,k,v){
 if(k==='mx-nearest'){
  const a=[0,1,2].map(i=>$('#mx-r'+i).valueAsNumber);
  if(a.every(Number.isFinite)){s.probe=nearestVertex(s.box.view,a);s.probeActive=true}
  else toast(L('请填写三个有效坐标','Enter three valid coordinates'))
 }else if(k==='mx-pick')s.probeActive=!s.probeActive;
 else if(k==='mx-focus')s.focus=+v;
 else if(k==='mx-cut')s.seg=v;
 else if(k==='mode')s.mode=v;
 else return false;
 return true
}
export function drawViewer(s){
 if(!s.box?.base||!$('#mx-seg-meta'))return;
 const b=s.box.base,t=b.topology[s.seg],k=s.seg,r=b.report;
 $$('.vessel').forEach(el=>drawScene(el,s,+el.dataset.inlet));
 const touched=t.boundary_mm2?b.anatomy.ports.map((_,i)=>t.boundary_mm2[i+1]).filter(u=>u>1.e-7).length:null;
 $('#mx-seg-meta').textContent=segTitle(k)+' · '+F(t.area_mm2,3)+' mm² · '+t.section.triangles+' △ · '+(touched===null?L('此定义没有封闭控制体。','No closed control volume for this definition.'):L('接触端口数 ','Ports touched ')+touched);
 if(!b.config)return;
 tick(arms.map(a=>r[a].q.map(u=>u[0])),[flowLabel(0),flowLabel(1)],b.config.period_ms,S.t);
 $('#mx-summary').innerHTML=metrics(s);chart($('#mx-angle'),[r.angles[k]],S.t,{fill:true});
 const v=arms.map(a=>sample(s.box,a,s.probe));
 sampleTable($('#mx-velocity'),L('节点','Node')+' '+s.probe,v.map(u=>u[S.t]),4,2);
 chart($('#mx-probe-chart'),v.map(u=>u.map(z=>z[3])),S.t)
}
export function saveVertex(s){
 const rows=[['node_id','x_mm','y_mm','z_mm','arm','phase_pct','time_ms','vx_m_s','vy_m_s','vz_m_s','speed_m_s','pressure_Pa']];
 for(let a of arms)sample(s.box,a,s.probe).forEach((r,t)=>rows.push([s.probe,...portPoint(s.box.view,s.probe),a,5*t,s.box.config.period_ms*t/20,...r]));
 csv(start(s)+'-vertex-'+s.probe+'.csv',rows)
}
export function savePhase(s){
 const z=s.box.base,ports=z.anatomy.ports,r=z.report;
 const rows=[['mesh_sha256','P','steps','cycles','period_ms','cut','arm','phase_pct','time_ms','angle_deg','qin_ml_s','qout_ml_s','net_ml_s','relative_pct','jet_x_m_s','jet_y_m_s','jet_z_m_s','wall_ml_s','other_ports_ml_s','integrated_div_ml_s','identity_error_ml_s','port_balance_pct','global_wall_ml_s',...ports.map((p,j)=>j?'outlet_'+j+'_ml_s':'inlet_ml_s')]];
 for(let k of cuts)for(let a of arms)for(let t=0;t<20;t++){
  const j=r[a],f=j[k];
  rows.push([z.mesh_sha256,z.config.order,z.config.steps,z.config.cycles,z.config.period_ms,k,a,t*5,t*z.config.period_ms/20,r.angles[k][t],f.qin[t],f.qout[t],f.net[t],f.fraction[t],...f.jet[t],f.wall?.[t],f.ports?.[t],f.div?.[t],f.identity_error?.[t],j.mass_pct[t],j.global_wall[t],...j.q[t]])
 }
 csv(start(s)+'-phases.csv',rows)
}
export function phaseVTK(box,t){
 const b=box.base,n=b.anatomy.nodes,m=b.anatomy.tets,g=box.view;
 const lines=['# vtk DataFile Version 3.0','PulseGuard RAS mm, linear vertex representation, '+(t*5)+'%, mesh '+b.mesh_sha256,'ASCII','DATASET UNSTRUCTURED_GRID','POINTS '+n+' float'];
 for(let i=0;i<n;i++)lines.push(portPoint(g,i).join(' '));
 lines.push('CELLS '+m+' '+(5*m));for(let i=0;i<m;i++)lines.push('4 '+g.cells.subarray(i*4,4*i+4).join(' '));
 lines.push('CELL_TYPES '+m,('10\n').repeat(m).trim(),'POINT_DATA '+n,'SCALARS sac int 1','LOOKUP_TABLE default',g.sac.join('\n'));
 if(b.config)for(const [i,a] of arms.entries()){
  lines.push('VECTORS '+a+'_m_s float');
  for(let j=t*n;j<(t+1)*n;j++)lines.push(g.uv[i].subarray(j*3,j*3+3).join(' '));
  lines.push('SCALARS '+a+'_Pa float 1','LOOKUP_TABLE default',g.pressure[i].subarray(t*n,(t+1)*n).join('\n'))
 }
 return lines.join('\n')+'\n'
}
export function saveVTK(s){save(start(s)+'-'+S.t*5+'pct.vtk',phaseVTK(s.box,S.t),'application/octet-stream')}
export async function saveDocument(s){
 const b=s.box.base,r=b.report,f=b.config,file=start(s),begin=S.t;
 const el=document.createElement('canvas');el.style.cssText='position:fixed;left:-2500px;top:0;width:540px;height:360px;visibility:hidden;max-width:none';document.body.append(el);
 try{
  const img=(i,t,mode)=>{drawScene(el,s,i,t,mode,true);return '<img alt="'+flowLabel(i)+' '+(5*t)+'%" src="'+el.toDataURL('image/png')+'">'};
  const p=b.anatomy;
  const cols=[flowLabel(0),flowLabel(1)];
  const out=`<!doctype html><html lang="${L('zh-CN','en')}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PulseGuard / ${file}</title><style>
 *{box-sizing:border-box}body{margin:auto;padding:4%;font:15px/1.55 Segoe UI,Microsoft YaHei,sans-serif;max-width:1160px;color:#182747}h1{font-size:2em;margin-top:.3em}h2{font-size:1.22em;margin:1.6em 0 .5em}small,footer{color:#56667e;overflow-wrap:anywhere}header{color:#344bc0;font-weight:bold;letter-spacing:.09em}main{display:grid;grid-template-columns:1fr 1fr;gap:.6em}figure{margin:0;overflow:hidden;border:1px solid #d3dee8;border-radius:14px;background:${S.dark?'#162335':'#eff5fa'}}img{width:100%;display:block}figcaption{font-weight:600;padding:.7em 1em;color:${S.dark?'#deefff':'#132951'}}.pg-plates summary{font-weight:600;cursor:pointer;padding:12px 0}.pg-plates main{margin:12px 0}h3{font-size:1em;break-after:avoid}.pg-local{border-top:1px solid #d3dee8;margin-top:2em}.mxtable{overflow:auto}table{border-collapse:collapse;width:100%;font-size:13px;font-variant-numeric:tabular-nums}td,th{white-space:nowrap;text-align:right;border-bottom:1px solid #e1e9f5;padding:.58em}td:first-child,th:first-child{text-align:left}th{background:#eff3f9}.note{background:#faf0f3;color:#833756;padding:1em;border-radius:.5em}footer{margin-top:2em;border-top:1px solid #d3dce5;padding-top:1em}@media print{h2{break-after:avoid}main,tr{break-inside:avoid}body{padding:0}.pg-local{break-before:page}.mxtable{overflow:visible}table{font-size:8.5pt}td,th{padding:4pt;white-space:normal}tr{page-break-inside:avoid}}
 </style></head><body><header>PULSEGUARD / ${file}</header><h1>${L('自定义血管仿真记录','Custom vascular simulation')}</h1>
 <p>COMSOL 6.2 · ${settings(s)} · ${L('最后一个周期，20 个相位','Final cycle, 20 phases')}</p>
 <p class="note">${s.example?ea(originNote(s))+' ':''}${L('只用于数值研究。输入波形和解剖的患者配对关系未经核实。两组解的差异不能表示哪组更接近实测值。','Research use only. Pairing of inflow and anatomy has not been established. A difference between solutions cannot establish which is closer to measurement.')}</p>
 <h2>${segTitle(s.seg)} · ${5*begin}% · ${L('速度色阶','Speed scale')} 0–${F(s.max||s.box.view.limit)} m/s</h2>
 <main>${cols.map((name,i)=>`<figure><figcaption>${name}</figcaption>${img(i,begin,'section')}</figure>`).join('')}</main>
 <h2>${L('网格和边界','Mesh and boundaries')}</h2><p>${p.nodes} ${L('个顶点','vertices')} · ${p.tets} ${L('个四面体','tetrahedra')} · ${F(p.volume_mm3)} mm³</p>
 ${table([L('端口','Port'),'R / A / S (mm)',L('外法向','Outward normal'),'mm²'],p.ports.map((q,i)=>[portName(i),q.center.map(a=>F(a,3)).join(' / '),q.normal.map(a=>F(a,4)).join(' / '),F(q.area_mm2,4)]))}
 <p>${L('通用目标均值','Generic target mean')} 2.50 mL/s · ${L('输入采样','Supplied samples')} (mL/s)　${f.q_ml_s.map(q=>F(q,5)).join(', ')}</p>
 ${table([L('数值检查','Numerical QC'),...cols],[ [L('端口最大不平衡','Maximum port imbalance')+' (%)',...arms.map(a=>F(Math.max(...r[a].mass_pct.map(Math.abs)),5))],[L('末周期首尾差','Cycle endpoint difference')+' (%)',...arms.map(a=>F(r[a].periodic_pct,5))],[L('流量复算差','Reintegrated flow error')+' (mL/s)',...arms.map(a=>r[a].port_err_ml_s.toExponential(3))] ])}
 <h2>${L('四种瘤颈定义的周期均值','Cycle means for four neck definitions')}</h2>
 ${table([L('截面','Section'),'mm²',L('夹角','Angle')+' (°)','A · mL/s','B · mL/s','A · %','B · %'],cuts.map(k=>[segTitle(k),F(b.topology[k].area_mm2,3),F(avg(r.angles[k]),3),...arms.map(a=>F(r[a][k].mean_in,4)),...arms.map(a=>F(r[a][k].mean_fraction,3))]))}
 <p>${L('A 为通用入口，B 为输入波形。mL/s 列为瘤颈流入量，% 列为瘤颈相对不平衡。投影凸包缺少封闭控制体。','A is generic and B is supplied inflow. Columns show inward neck flow (mL/s) and relative neck imbalance (%). The projected hull lacks a closed control volume.')}</p>
 <h2>${segTitle(s.seg)} · ${L('逐相位对照','Phase comparison')}</h2>
 ${table(['%','ms','°','A in','B in','A out','B out','A net','B net'],r.angles[s.seg].map((u,t)=>[5*t,F(f.period_ms*t/20,2),F(u,3),...['qin','qout','net'].flatMap(k=>arms.map(a=>F(r[a][s.seg][k][t],4)))]))}
 ${elementReport(s.box,table)}
 <details class="pg-plates"><summary>${L('展开末周期所有相位的截面对照','View section comparisons across the final cycle')} · 2 × 20</summary>
 <div class="sheet">${Array.from({length:20},(_,t)=>`<main>${cols.map((name,i)=>`<figure><figcaption>${name} · ${5*t}% · ${F(f.period_ms*t/20,2)} ms</figcaption>${img(i,t,'section')}</figure>`).join('')}</main>`).join('')}</div></details>
 <footer>Field SHA-256　${s.box.fileSHA}<br>Mesh SHA-256　${b.mesh_sha256}<br>Model SHA-256　${b.model_sha256}<br>Java SHA-256　${b.java_sha256}<br>Data SHA-256　${b.content_sha256}<br>PulseGuard · ${L('仅供研究，不能用于临床。','Research only. No clinical use.')}</footer></body></html>`;
  save(file+L('-ZH','-EN')+'.html',out,'text/html;charset=utf-8')
 }finally{el.remove()}
}
