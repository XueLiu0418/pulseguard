import {$,S,D,L,F,btn,stat,cardTitle,flag,save,csv,toast,ea} from './core.js';
import {arms,flowLabel,sha256} from './mesh_io.js';
import {chart,timelineLegend} from './plots.js';
import {openQuadratic,locate,fromEdge,fromCell,interpolate,quadraticVTK,maps} from './elements.js';
const file=b=>'PG-'+b.base.mesh_sha256.slice(0,10);
const catalog=b=>D.worked?.['025']?.field===b.fileSHA?D.worked['025'].quadratic:null;
const known=b=>b.base.quadratic_sha256||catalog(b)?.sha256;
const vec=(xyz,i)=>xyz.subarray(3*i,3*i+3);
const available=b=>b?.config?.order===1||!!b?.p2;
const label=k=>k==='edge'?L('边中点编号','Edge ID'):L('单元编号','Cell ID');
const ready=(b,step)=>b&&b.base?.config&&step==='result';

function initial(b,vertex){
 const i=b.view.cells.indexOf(vertex);
 return fromCell(b,i<0?0:Math.floor(i/4))
}
const number=(name,id,max,v)=>`<label class="fine" for="fe-${id}">${name}<input id="fe-${id}" min="0" max="${max}" type="number" value="${v}" step="1"></label>`;
export function elementCard(s){
 const b=s.box;if(!ready(b,s.tab))return '';
 const q=b.p2,sec=b.config.order===2;
 const hdr=cardTitle('scan-line',L('单元内速度与压力','Velocity and pressure inside a cell'),flag('P'+b.config.order+'/P1','info'));
 if(sec&&!q){
  const ref=catalog(b),manual=known(b),auto=ref||b.jobId&&manual;
  return `<section id="fe-panel" class="card pad">${hdr}
   <p class="fine">${L('载入原始二次元数据后，可在四面体内插值、读取每个边中点、导出十节点 VTK。仅用四个顶点不能恢复二次速度。','Load the original quadratic data for in-cell interpolation, midpoint probes and ten-node VTK. Four vertices alone cannot recover a quadratic velocity field.')}</p>
   <div class="row gap-sm">${auto?btn('mx-fe-load',L('载入高阶场','Load quadratic field')+(ref?' · '+F(ref.parts.reduce((a,v)=>a+v.bytes,0)/2**20,1)+' MiB':''),'download','primary tiny'):''}
   ${manual?btn('mx-fe-open',L('载入 edges.npz','Open edges.npz'),'upload','tiny'):''}<input hidden id="fe-npz" type="file" accept=".npz"></div>
   <p class="fine gap-sm" id="fe-status" aria-live="polite">${manual?L('本机复算文件在 fields/edges.npz。载入时核对文件摘要、顶点场和每条边的坐标。','A local solve saves fields/edges.npz. Loading checks the checksum, vertex fields and every midpoint.'):L('此旧版结果未绑定高阶文件，请使用本机原始结果或新版求解工具重新导出。','This older packet has no linked quadratic file. Use the native solver output or re-export with the current tool kit.')}</p></section>`
 }
 const loc=b.location??=initial(b,s.probe);
 return `<section id="fe-panel" class="card pad">${hdr}
 <div class="fine">${q?L('速度按二次基函数插值，压力按一次基函数插值。已校验 ','Quadratic velocity and linear pressure. Verified ')+q.e.toLocaleString()+L(' 个边中点。',' edge midpoints.'):L('速度和压力均采用四节点线性插值。','Velocity and pressure use four-node linear interpolation.')} ${L('编号从 0 开始。坐标超出网格时不外推。','Indices start at zero. No extrapolation outside the mesh.')}</div>
 <div class="fe-ids gap-sm">
 <div>${number(label('cell'),'cell',b.base.anatomy.tets-1,loc.cell)}${btn('mx-fe-cell',L('单元中心','Centre'),'focus','tiny')}</div>
 ${q?`<div>${number(label('edge'),'edge',q.e-1,loc.edge??q.cellMid[6*loc.cell])}${btn('mx-fe-edge',L('取中点','Midpoint'),'crosshair','tiny')}</div>`:''}
 </div>
 <div class="mxprobe gap-sm">${['R','A','S'].map((a,j)=>`<label>${a} · mm<input type="number" step="any" id="fe-coord${j}" value="${loc.xyz[j]}"></label>`).join('')}${btn('mx-fe-find',L('插值','Interpolate'),'scan-line','tiny')}</div>
 <p id="fe-status" class="fine gap-sm" aria-live="polite"></p><div id="fe-results">
 <p class="fine" id="fe-loc"></p>
 <div id="fe-table"></div><div class="mxplot"><canvas id="fe-plot"></canvas></div>${timelineLegend(flowLabel(0)+' · m/s',flowLabel(1)+' · m/s')}
 <div class="row gap-sm">${btn('mx-fe-mark',L('高亮单元','Highlight cell'),'box','tiny','aria-pressed="'+!!b.markCell+'"') + btn('mx-fe-export',L('插值点时序','Probe trace'),'download','tiny')}${q?btn('mx-fe-vtk',L('二次元 VTK','Quadratic VTK'),'download','tiny')+btn('mx-fe-save','edges.npz','download','tiny'):''}</div>
 ${q?`<details class="gap-sm"><summary>SHA-256 · P2</summary><div class="fine mxhash">${q.digest}</div></details>`:''}</div></section>`
}
function plotData(b){
 return arms.map((arm,i)=>Array.from({length:20},(_,t)=>{
  const [u,v,w,p]=interpolate(b,b.location,i,t);return [u,v,w,Math.hypot(u,v,w),p]
 }))
}
export function drawElement(s){
 const b=s.box;if(!$('#fe-loc')||!b.location||!available(b)||b.editLocation)return;
 const q=b.location,y=plotData(b),t=S.t;
 $('#fe-loc').textContent=label('cell')+' '+q.cell+(q.edge===null?'':' · '+label('edge')+' '+q.edge)+' · '+L('重心坐标 ','Barycentric coordinates ')+q.weights.map(x=>F(x,5)).join(' / ');
 sampleTable($('#fe-table'),t*5+'%',y.map(line=>line[t]),5,3);
 chart($('#fe-plot'),y.map(v=>v.map(r=>r[3])),t,{fill:true})
}
export function markElement(b,g,P){
 if(!b.markCell||!b.location||b.editLocation)return;
 const {cell,xyz}=b.location,points=b.p2?.x||b.view.x;
 const pts=Array.from(b.view.cells.subarray(4*cell,4*cell+4),i=>P.p(...vec(points,i)));
 g.save();g.strokeStyle=S.dark?'#ffd779':'#185996';g.lineWidth=1.7;
 g.beginPath();for(const [a,b]of maps){g.moveTo(pts[a][0],pts[a][1]);g.lineTo(pts[b][0],pts[b][1])}g.stroke();
 const [x,y]=P.p(...xyz);
 g.fillStyle='#fdbe3e';g.strokeStyle='#27113a';g.beginPath();g.arc(x,y,4.2,0,Math.PI*2);g.fill();g.stroke();g.restore()
}
function setPoint(s,loc,api){
 const b=s.box;
 if(!loc){
  b.editLocation=true;$('#fe-results').hidden=true;
  $('#fe-status').textContent=L('点不在网格内，未生成插值结果。','Point outside the mesh. No interpolation was performed.');api.draw();return
 }
 b.location=loc;b.editLocation=false;b.markCell=true;$('#fe-results').hidden=false;$('#fe-status').textContent='';
 $('#fe-cell').value=loc.cell;
 if(b.p2)$('#fe-edge').value=loc.edge??b.p2.cellMid[loc.cell*6];
 loc.xyz.forEach((v,i)=>$('#fe-coord'+i).value=v);
 $('[data-act="mx-fe-mark"]').setAttribute('aria-pressed','true');api.draw()
}
async function getEdges(s,api,request,f=null){
 const b=s.box,ref=catalog(b);
 const msg=(text)=>{if(S.page==='mesh'&&s.box===b&&$('#fe-status'))$('#fe-status').textContent=text};
 if(b.opening)return;
 b.opening=true;msg(L('读取并核对高阶速度场…','Opening and verifying quadratic data…'));
 try{
  let bytes;
  if(f){
   if(!/\.npz$/i.test(f.name)||f.size>256*1024**2)throw Error('NPZ');
   bytes=await f.arrayBuffer()
  }else if(ref){
   const list=[];
   for(let [j,part] of ref.parts.entries()){
    const response=await fetch('./data/mids_025_'+j+'.bin');
    if(!response.ok)throw Error('HTTP');
    const chunk=await response.arrayBuffer();
    if(chunk.byteLength!==part.bytes||await sha256(chunk)!==part.sha256)throw Error('file');
    list.push(chunk)
   }
   bytes=await new Blob(list).arrayBuffer()
  }else if(b.jobId&&known(b))bytes=await request('quadratic/'+b.jobId);
  else throw Error('Source');
  const q=await openQuadratic(b,bytes,known(b));if(S.page!=='mesh'||s.box!==b)return;
  b.p2=q;b.location=null;if(s.tab==='result')await api.render()
 }catch(e){msg(L('未能验证高阶场，请核对该次求解的 edges.npz、版本和网络。','Could not verify the field. Check the matching edges.npz, packet version and connection.'))}finally{b.opening=false}
}
export function bindElement(s,api,request){
 if(!$('#fe-panel'))return;
 if($('#fe-npz'))$('#fe-npz').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';
  if(f)await getEdges(s,api,request,f)
 };
 const b=s.box;b.editLocation=false;
 for(let id of ['cell','edge','coord0','coord1','coord2']){
  const el=$('#fe-'+id);
  if(el)el.oninput=()=>{
    b.editLocation=true;$('#fe-results').hidden=true;
    $('#fe-status').textContent=L('位置已修改，请选择单元中心、边中点或按坐标插值。','Position changed. Confirm the cell centre, midpoint or coordinates.');api.draw()
  }
 }
}
export async function actElement(s,k,api,request){
 const b=s.box;if(!ready(b,s.tab))return;
 if(k==='mx-fe-open')return $('#fe-npz')?.click();
 if(k==='mx-fe-load')return getEdges(s,api,request);
 if(!available(b))return;
 if(k==='mx-fe-find'||k==='mx-fe-cell'||k==='mx-fe-edge'){
  try{
   const v=id=>$('#fe-'+id).valueAsNumber;
   return setPoint(s,k==='mx-fe-cell'?fromCell(b,v('cell')):k==='mx-fe-edge'?fromEdge(b,v('edge')):locate(b,[0,1,2].map(i=>v('coord'+i))),api)
  }catch{toast(L('请检查编号或坐标范围。','Check the ID or coordinates.'));return}
 }
 if(b.editLocation)return;
 if(k==='mx-fe-mark'){
  b.markCell=!b.markCell;$('[data-act="mx-fe-mark"]').setAttribute('aria-pressed',String(b.markCell));api.draw();return
 }
 if(k==='mx-fe-export'){
  const q=b.location,h=['arm','phase_pct','ms','order','cell','edge','R_mm','A_mm','S_mm','w0','w1','w2','w3','u_m_s','v_m_s','w_m_s','speed_m_s','pressure_Pa','field_sha256'];
  csv(file(b)+'-interpolation.csv',[h,...plotData(b).flatMap((a,i)=>a.map((v,t)=>[arms[i],5*t,b.config.period_ms*t/20,b.config.order,q.cell,q.edge,...q.xyz,...q.weights,...v,b.fileSHA]))])
 }
 if(k==='mx-fe-save'&&b.p2)return save(file(b)+'-edges.npz',b.p2.input,'application/octet-stream');
 if(k==='mx-fe-vtk'&&b.p2)return save(file(b)+'-P2-'+S.t*5+'pct.vtk',quadraticVTK(b,S.t),'application/octet-stream')
}


// Rows are transposed when the two conditions are easier to compare in columns.
export function sampleTable(node,head,v,digits,pressure){
 const labs=['R','A','S','|v|','p'];
 const value=(i,k)=>F(v[i][k],k===4?pressure:digits);
 const stacked=node.clientWidth>0&&node.clientWidth<560;
 const caption=L('速度分量与模长使用 m/s，压力使用 Pa。','Velocity components and speed in m/s. Pressure in Pa.');
 let headers,lines;
 if(stacked){
  headers=[head,flowLabel(0),flowLabel(1)];
  lines=labs.map((s,k)=>[s+(k===4?' · Pa':' · m/s'),value(0,k),value(1,k)])
 }else{
  headers=[head,'R','A','S','|v| · m/s','p · Pa'];
  lines=v.map((r,i)=>[flowLabel(i),...r.map((_,k)=>value(i,k))])
 }
 node.innerHTML=`<div class="mxtable ${stacked?'fe-narrow':''}"><table aria-label="${caption}"><thead><tr>${headers.map(x=>'<th scope="col">'+x+'</th>').join('')}</tr></thead><tbody>${lines.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`
}
export function elementReport(b,table){
 if(!available(b)||!b.location||b.editLocation)return '';
 const p=b.location,y=plotData(b);
 const term=p.edge===null?'':' · '+label('edge')+' '+p.edge;
 return `<section class="pg-local"><h2>${L('单元内插值','In-cell interpolation')} · P${b.config.order}/P1</h2>
 <p>${label('cell')} ${p.cell}${term} · RAS (mm) ${p.xyz.map(x=>F(x,8)).join(' / ')}<br>
 ${L('重心坐标','Barycentric coordinates')} ${p.weights.map(x=>F(x,8)).join(' / ')}<br>
 ${L('编号从零开始。前三列速度对应 R、A、S 三轴，单位 m/s。压力单位 Pa。','Indices are zero-based. Velocity components follow the R, A and S axes in m/s. Pressure in Pa.')}</p>
 ${b.p2?`<small>${L('已核验的边中点','Verified midpoints')}　${b.p2.e}<br>SHA-256 · edges.npz　${b.p2.digest}</small>`:''}
 ${y.map((rows,i)=>`<h3>${flowLabel(i)}</h3>${table(['%','ms','R','A','S','|v| · m/s','p · Pa'],rows.map((v,t)=>[5*t,F(t*b.config.period_ms/20,2),...v.map((z,k)=>F(z,k===4?4:6))]))}`).join('')}</section>`
}
