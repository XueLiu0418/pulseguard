import {labelRecord,sectionRecord,anatomyHTML,sectionHTML} from './image_qc.js';
import {active} from './core.js';
import {caseName,choice} from './study.js';
import {$,$$,S,D,L,F,I,ea,avg,num,parseArray,data,canvas,btn,icons,group,stat,title,cardTitle,link,flag,checkRow,modal,toast,save,csv,rec} from './core.js';
import {ijk,det,ras,spacing,maskQC,toNii,readNii,match,fileBytes} from './volume.js';
import {readNPZ,saveNPZ} from './numeric_archive.js';
import {sha256,validateConfig} from './mesh_io.js';
import {loadSection,extract,evaluate} from './mri.js';
import {chart,timelineLegend} from './plots.js';
const u=S.im,o=S.mr;
let vol,d,history=[],result,lastQC,stroke=null,epoch=0;
u.tab='tof';u.zoom=1;u.brightness=0;u.cross=true;o.frame=3;
const label=k=>[L('矢状','Sagittal'),L('冠状','Coronal'),L('轴位','Axial')][k],suffix=()=>vol.local?'local':'sub-'+vol.id;
const directions=[[1,2,0],[0,2,1],[0,1,2]],at=([x,y,z])=>(x*vol.dim[1]+y)*vol.dim[2]+z;
const studies=new Map();
const volumes=()=>{const r=active(),src=D[r.image];return {id:r.id,dim:src.dim,affine:src.affine,labels:parseArray(src.labels,Uint8Array),image:parseArray(src.image,Uint8Array),band:parseArray(src.band,Uint8Array)}};
function remember(){
 if(!vol)return;
 studies.set(u.study,{vol,history,lastQC,ix:[...u.ix],axis:u.axis,zoom:u.zoom,window:u.window,brightness:u.brightness})
}
function start(a){vol=a;vol.original=a.labels.slice();history=[];lastQC=maskQC(a);u.ix=[...lastQC.center_ijk];u.window=u.zoom=1;u.brightness=0;u.tool='read';u.overlay=u.cross=true;u.axis=2;u.band=!!vol.band}
let originalSection;
function startMR(a,u=null,hash=null){const ready=loadSection(a);result=null;d=ready;originalSection={...ready};d.digest=hash;d.local=!u&&a!==D.mri&&a!==D.mriB;d.trace=u||(d.local?'local':a===D.mriB?'sub-02':'sub-01');Object.assign(o,{plane:Math.floor(d.plane_id.length/2),seed:null,sign:1,cut:30,frame:Math.min(3,d.velocity_m_s[0].length-1)})}
export async function setup(){
 const r=active();
 await Promise.all([data(r.image),data(r.code),data('mri'),data('mriB'),data('donors')]);
 if(!vol||u.study!==r.id){
   remember();u.study=r.id;
   const saved=studies.get(u.study);
   if(saved){
    const {vol:v,history:h,lastQC:q,...other}=saved;vol=v;history=h;lastQC=q;Object.assign(u,other,{tool:'read',band:!!v.band,overlay:true,cross:true})
   }else start(volumes())
 }
 if(!d||!d.local&&o.lastId!==r.id)startMR(r.transfer?D.mriB:D.mri);o.lastId=r.id;
 if(location.hash.includes('?mri'))u.tab='mri';
 if(S.donorRequest&&D.donors.rows.some(q=>q.source===S.donorRequest)){let key=S.donorRequest;delete S.donorRequest;
    const a=await data(key,'wave/'+key+'.json');startMR(a,key);u.tab='mri'
 }
 if(u.currentRequest){u.tab='tof';u.currentRequest=false;if(vol.local)toast(L('目前为本地影像。选择“恢复公开数据”可查看仿真原始标签。','A local image is active. Select Public example for the original labels.'))}
}
const slide=(k,a,b,n,cap)=>`<input type="range" min="${a}" max="${b}" step="1" id="${k}" value="${n}" aria-label="${cap}">`;
const check=(key,on,txt)=>`<label class="tickbox"><input type="checkbox" id="${key}" ${on?'checked':''}>${txt}</label>`;
function head(){
 const tof=u.tab==='tof',who=tof?vol.maskOnly?L('仅标签','Labels only'):vol.local?L('本地影像','Local image'):caseName():d.local?L('本地测流','Local section'):'M1 · 4D FLOW / '+d.trace;
 return title('MRI / '+(tof&&!vol.local?choice():who),tof?L('血管与瘤囊标注','Vessel and sac labels'):L('从截面提取入口波形','Measure the inlet waveform'),
 tof&&vol.maskOnly?L('当前仅显示导入的标签，背景不包含灰度影像。','This view contains labels only. There is no grayscale scan.'):tof?L('在三个联动切面检查血管、瘤囊和接触区，编辑标签后导出带空间坐标的 NIfTI。','Inspect three linked views and export edited labels with their NIfTI spatial transform.'):L('选择截面、种子与流向，按像素校正背景速度，重新积分流量。','Choose a plane, seed and normal. Background correction precedes integration over the selected pixels.'),
 group('itab',[['tof',L('解剖复核','Anatomy'),'scan-line'],['mri',L('截面测流','Flow MRI'),'waves'],['mesh',L('构网与求解','Mesh & solve'),'cpu']],u.tab,L('影像类型','MRI series')))
}
function filepick(key,txt,format){return `<button class="btn tiny" data-act="pickfile" data-v="${key}">${I('upload',15)}${txt}</button><input type="file" id="${key}" accept="${format}" hidden>`}
const cv=(ax,i)=>`<div class="sliceView ${i===0?'lead':''}"><canvas tabindex="0" data-slice="${ax}" aria-label="${label(ax)}"></canvas><span class="corner">${label(ax)} · <span data-slice-count="${ax}"></span></span></div>`;
const ports=()=>{
 if(vol.local)return [];
 const df=D[active().code];return df.port_centers_mm.map((p,i)=>{
  const ix=ijk(vol.affine,p);
  return {i,p,ix,area:df.cap_area_mm2[i],title:i?L('出口 ','Outlet ')+i:L('入口','Inlet'),inFrame:ix.every((x,k)=>x>=-.5&&x<vol.dim[k]-.5)}
 })
};
const fixed=()=>vol.local?null:{anatomy:caseName(),lesion:active().lesion,mesh_sha256:D[active().code].mesh_sha256,original_labels_sha256:D[active().code].input_labels_sha256,cap_landmarks:ports().map(({i,p,ix,area})=>({cap_index:i+1,ras_mm:p,ijk:ix,area_mm2:area})),run:active().code,changed_mesh:false,changed_solution:false};
const portCard=()=>vol.local?'':`<section class="card pad portrow">
 ${cardTitle('crosshair',L('仿真端口定位','Simulation ports'),btn('goto-flow',L('查看流场','View field'),'arrow-right','text'))}
 <div class="row">${ports().map(t=>`<button type="button" class="portlink" data-act="port" data-v="${t.i}" ${t.inFrame?'':'disabled'}><b>${t.title}</b>${F(t.area)} mm²</button>`).join('')}</div>
 <p id="port-pos" class="fine gap-sm"></p><p class="fine gap-sm">${L('选择端口后，三视图跳到原始仿真网格的端面面积质心。黄色圈标记该点所在的最近一层，坐标使用毫米。修改标签不会改变端口或重算流场。','Select a port to centre all views on its area-weighted centroid in the frozen mesh. A gold ring marks the nearest slice. Label edits neither move ports nor recompute flow.')}</p>
 </section>`;
function anatomy(){
 const main=[u.axis,...[2,0,1].filter(x=>x!==u.axis)];
 return `<div class="grid"><div class="stack">
 <section class="card flowblock"><div class="viewbar">
 ${group('axis',[2,0,1].map(a=>[a,label(a)]),u.axis,L('主切面','Primary view'),'small')}
 <div class="tools">${icons('imsmaller','zoom-out',L('缩小','Zoom out'))}${icons('imbigger','zoom-in',L('放大','Zoom in'))}${icons('center','focus',L('定位到瘤囊中心','Centre on sac'))}${icons('imsave','camera',L('保存三视图','Save views'))}</div></div>
 <div class="sliceGrid">${main.map(cv).join('')}</div><div class="sliceBottom"><div class="spread"><b id="pos-vox"></b><span id="pos-mm"></span></div>
 <div class="sliceSlider">${icons('imprev','chevron-left',L('上一层','Previous slice'))}${slide('slices',1,vol.dim[u.axis],u.ix[u.axis]+1,L('切片','Slice'))}${icons('imnext','chevron-right',L('下一层','Next slice'))}</div></div>
 <div class="pad"><div class="row labelbar">${check('sover',u.overlay,L('叠加','Labels'))}<span><i class="chipdot parent"></i>${L('载瘤血管','Vessel')}</span><span><i class="chipdot sac"></i>${L('瘤囊','Sac')}</span>${vol.band?check('sband',u.band,L('原始接触区','Original contact')):''}${check('scross',u.cross,L('十字线','Crosshair'))}</div>
 <div class="imdec gap-sm"><div>${L('窗宽','Window')}${slide('swindow',20,190,Math.round(100*u.window),L('窗宽','Window'))}</div><div>${L('亮度','Brightness')}${slide('slight',-100,100,u.brightness,L('亮度','Brightness'))}</div></div>
 <p class="fine gap-sm">${L('单击定位，滚轮切层。切面沿原始体素轴显示，轴名为近似方向。切片编号从 1 开始，IJK 索引从 0 开始。','Click to locate a voxel. Scroll for adjacent slices. Native grid axes have approximate anatomical names. Slices start at 1 and IJK indices at 0.')}</p></div></section>
 ${portCard()}<section class="card pad">${cardTitle('folder-open',L('本地文件','Local files'),flag(L('仅浏览器内处理','In browser only'),'info'))}
 <p class="fine">${L('只导入已去标识的单幅三维 NIfTI-1 或 NIfTI-2。需有效的空间变换和单位，最多 3200 万体素、解压后 144 MiB。先加载影像，再载入同网格的 0/1/2 整数掩膜。','Use a de-identified single 3D NIfTI-1 or NIfTI-2 with spatial units and a valid transform. Maximum 32 M voxels or 144 MiB expanded. Load an image before a matching integer 0/1/2 mask.')}</p>
 <div class="row gap-sm">${filepick('inimage',L('打开影像','Open image'),'.nii,.nii.gz,.gz')}${filepick('inmask',L('载入掩膜','Load mask'),'.nii,.nii.gz,.gz')}${btn('imdefault',L('恢复公开数据','Public example'),'rotate-ccw','tiny')}</div></section></div>
 <div class="stack"><section class="card pad">${cardTitle('pencil',L('编辑标签','Edit labels'),icons('imundo','rotate-ccw',L('撤销','Undo')))}
 <div class="painttools">${[['read','crosshair',L('定位','Navigate')],['1','pencil',L('血管','Vessel')],['2','pencil',L('瘤囊','Sac')],['0','eraser',L('擦除','Erase')]].map(([k,g,l])=>btn('pen',l,g,'','data-v="'+k+'" aria-pressed="'+(u.tool===k)+'"')).join('')}</div>
 <label class="row gap-sm fine">${L('笔刷半径','Radius')} ${slide('pensize',0,5,u.pen,L('笔刷半径','Brush radius'))}<span id="ps"></span> px</label><p class="fine gap-sm">${L('在主切面上绘制，保留最近 30 笔。编辑不会改写已求解的网格或流场。','Draw in the main view. Undo up to 30 strokes. Edits leave existing meshes and simulations unchanged.')}</p>
 <details class="gap-sm" ${vol.manual||['neck','unneck'].includes(u.tool)?'open':''}><summary>${L('手工瘤颈','Manual neck')} · <span id="neck-n"></span> vox</summary>
 <p class="fine gap-sm">${L('先画好血管和瘤囊。在两者交界处标记单一连通区域，或载入同网格的二值 NIfTI。未标记时自动提取接触区。','Mark one connected patch where vessel and sac meet, or load a binary NIfTI on this grid. With no marks, the contact region is used.')}</p>
 <div class="row gap-sm">${btn('pen',L('标记瘤颈','Mark neck'),'pencil','tiny','data-v="neck" aria-pressed="'+(u.tool==='neck')+'"')}${btn('pen',L('擦除标记','Unmark'),'eraser','tiny','data-v="unneck" aria-pressed="'+(u.tool==='unneck')+'"')}${filepick('inneck',L('导入','Load'),'.nii,.nii.gz,.gz')}${btn('necksave',L('保存','Save'),'download','tiny')}${btn('neckclear',L('清空','Clear'),'','tiny')}</div></details>
 <div class="row gap-sm">${btn('savemask',L('导出掩膜','Save NIfTI'),'download','primary')}${btn('imreset',L('重置标签','Reset labels'),'history','text')}</div>
 </section><section class="card pad" id="maskqc"></section>
 <section class="card pad">${cardTitle('cpu',L('用当前标签构网','Mesh these labels'))}<p class="fine">${L('在三个切面定位进出口，核验网格后调用本机求解器。每次构网都保存为新的分析。','Place inlet and outlet planes, inspect the mesh and run a separate local analysis.')}</p>${btn('itab',L('设置截面与求解','Set cuts and solve'),'arrow-right','primary full gap-sm','data-v="mesh"')}</section>
 <section class="card pad"><h3>${L('下一步','Next step')}</h3><p class="fine gap-sm">${L('另一个公开数据源提供了 4D Flow 入口。它与本例解剖没有配对关系。','The 4D Flow input comes from another public source. It is unpaired with this anatomy.')}</p>${btn('itab',L('检查测流截面','Inspect flow sections'),'arrow-right','text gap-sm','data-v="mri"')}</section></div></div>`
}
function qcView(){
 let m=lastQC,b=$('#maskqc');if(!b)return;
 const check=m.components===1&&m.contact_voxels&&!m.truncated;
 b.innerHTML=cardTitle('shield-check',L('掩膜检查','Mask checks'),flag(check?L('结构检查通过','Checks passed'):L('请复核','Review'),check?'ok':'review'))+
 `<div class="stats">${stat(L('瘤囊体积','Sac volume'),F(m.sac_mm3,1),'mm³')}${stat(L('瘤囊体素','Sac voxels'),m.sac_voxels)}</div>`+
 checkRow(m.components===1?'ok':'review',L('瘤囊连通分量','Sac components'),m.components,L('按 6 邻域计算','6-neighbour connectivity'))+
 checkRow(m.contact_voxels?'ok':'review',L('接触血管的瘤囊体素','Vessel-adjacent sac voxels'),m.contact_voxels)+
 checkRow(m.truncated||!m.sac_voxels?'review':'ok',L('瘤囊触及裁剪边缘','Sac touches image edge'),!m.sac_voxels?'—':m.truncated?L('是','Yes'):L('否','No'))+
 checkRow('info',L('已修改体素','Changed voxels'),m.edited)+`<p class="fine">${m.spacing_mm.map(v=>F(v,3)).join(' × ')} mm · ${vol.dim.join(' × ')}</p>
 <p class="fine gap-sm">${L('通过结构检查仍需专家确认解剖分界。','An expert must still verify the anatomical boundary.')}</p><div class="row gap-sm">${btn('saveqc',L('保存审核记录','Save QC record'),'file-json','text')}${btn('toa-proof',L('图文复核单','Illustrated QC'),'file-text','tiny')}</div>`;
 $('[data-act=imundo]').disabled=!history.length;
 const n=vol.manual?.reduce((a,b)=>a+b,0)||0;$('#neck-n').textContent=n;
 for(let k of ['neckclear','necksave'])$('[data-act='+k+']').disabled=!n;
 if(vol.assumed)b.insertAdjacentHTML('beforeend','<p class="fine warn">'+L('单位由操作者指定为毫米。','Operator assigned millimetres.')+'</p>')
}
function imageGeo(ax,w,h){
 const [a,b]=directions[ax],sp=spacing(vol.affine),cols=vol.dim[a],rows=vol.dim[b],z=Math.min(w/(sp[a]*cols),h/(sp[b]*rows))*(ax===u.axis?u.zoom:1);
 let dx=sp[a]*z,dy=sp[b]*z;
 const left=cols*dx>w?num(w/2-(u.ix[a]+.5)*dx,w-cols*dx,0):(w-cols*dx)/2;
 const top=rows*dy>h?num(h/2-(rows-u.ix[b]-.5)*dy,h-rows*dy,0):(h-rows*dy)/2;
 return {a,b,cols,rows,dx,dy,left,top,z}
}
const cache=[0,1,2].map(()=>document.createElement('canvas'));
function slicePaint(el,view=u){
 const r=canvas(el);if(!r)return;const {g,w,h}=r,ax=+el.dataset.slice,{a,b,cols,rows,dx,dy,left,top,z}=imageGeo(ax,w,h);
 const off=cache[ax];off.width=cols;off.height=rows;let temp=off.getContext('2d'),pixels=temp.createImageData(cols,rows),p=pixels.data,ix=[...u.ix];
 for(let y=0;y<rows;y++){ix[b]=rows-y-1;for(let x=0;x<cols;x++){
  ix[a]=x;let k=at(ix),j=(y*cols+x)*4,v=num((vol.image[k]-127.5)/u.window+127.5+u.brightness,0,255);
  const t=view.overlay?vol.labels[k]:0,band=view.band&&vol.band?.[k];
  const mix=view.overlay&&vol.manual?.[k]?[235,129,255]:band?[250,198,65]:t===1?[11,198,211]:t===2?[255,99,103]:null,alpha=vol.manual?.[k]?.91:band?.82:.58;
  for(let j0=0;j0<3;j0++)p[j+j0]=mix?v*(1-alpha)+mix[j0]*alpha:v;p[j+3]=255
 }}
 temp.putImageData(pixels,0,0);g.imageSmoothingEnabled=u.tool==='read'&&z<11;g.drawImage(off,left,top,cols*dx,rows*dy);
 const xx=left+(u.ix[a]+.5)*dx,yy=top+(rows-u.ix[b]-.5)*dy;
 if(view.cross){g.beginPath();for(let [x,y,ex,ey] of [[0,yy,xx-7,yy],[xx+7,yy,w,yy],[xx,0,xx,yy-7],[xx,yy+7,xx,h]]){g.moveTo(x,y);g.lineTo(ex,ey)}g.strokeStyle='#8de5ffc9';g.lineWidth=.85;g.stroke()}
 for(let p of view.hidePorts?[]:ports()){
   if(!p.inFrame||Math.round(p.ix[ax])!==u.ix[ax])continue;
   let cx=left+(p.ix[a]+.5)*dx,cy=top+(rows-p.ix[b]-.5)*dy;
   g.beginPath();g.arc(cx,cy,7,0,Math.PI*2);g.strokeStyle='#141924';g.lineWidth=3.5;g.stroke();g.strokeStyle='#fcd362';g.lineWidth=1.8;g.stroke();
   g.font='bold 12px Segoe UI';g.fillStyle='#ffde80';g.fillText(p.i?'O'+p.i:'I',cx+9,cy-4)
 }
 const bar=z*5;if(bar<w*.5){g.strokeStyle='#ffffffbb';g.lineWidth=2;g.beginPath();g.moveTo(13,h-13);g.lineTo(13+bar,h-13);g.stroke();g.fillStyle='#ffffffbf';g.font='11px Segoe UI';g.fillText('5 mm',13,h-19)}
 $('[data-slice-count="'+ax+'"]').textContent=(u.ix[ax]+1)+' / '+vol.dim[ax]
}
function drawIm(){
 if(!vol.local){
  const ps=ports(),k=ps.find(t=>t.ix.every((v,i)=>Math.round(v)===u.ix[i]));
  for(let el of $$('[data-act="port"]'))el.setAttribute('aria-pressed',String(+el.dataset.v===k?.i));
  $('#port-pos').textContent=k?k.title+' · RAS  '+k.p.map(x=>F(x,2)).join(' / ')+' mm':''
 }
 $('#ps').textContent=u.pen;$('#slices').value=u.ix[u.axis]+1;
 $('#pos-vox').textContent='IJK  '+u.ix.join(' · ');
 $('#pos-mm').textContent='RAS  '+ras(vol.affine,u.ix).map(v=>F(v,1)).join('  /  ')+' mm';
 $$('[data-slice]').forEach(el=>slicePaint(el))
}
function paint(el,e){
 const r=el.getBoundingClientRect(),ax=+el.dataset.slice,{a,b,cols,rows,dx,dy,left,top}=imageGeo(ax,r.width,r.height);
 const x=Math.floor((e.clientX-r.left-left)/dx),y=rows-1-Math.floor((e.clientY-r.top-top)/dy);
 if(x<0||y<0||x>=cols||y>=rows)return;
 if(u.tool==='read'||ax!==u.axis){u.ix[a]=x;u.ix[b]=y;drawIm();return}
 if(!stroke)return;
 let steps=1,start=stroke.last||[x,y];steps=Math.max(1,Math.abs(x-start[0]),Math.abs(y-start[1]));
 const p=[...u.ix];
 for(let j=1;j<=steps;j++){
  let xx=Math.round(start[0]+(x-start[0])*j/steps),yy=Math.round(start[1]+(y-start[1])*j/steps);
  for(let ix=-u.pen;ix<=u.pen;ix++)for(let iy=-u.pen;iy<=u.pen;iy++){
    p[a]=xx+ix;p[b]=yy+iy;
    if(ix*ix+iy*iy>u.pen**2||p[a]<0||p[b]<0||p[a]>=cols||p[b]>=rows)continue;
    const k=at(p),before=vol.labels[k]+4*(vol.manual?.[k]||0);
    let next=u.tool==='neck'?vol.labels[k]?vol.labels[k]+4:0:u.tool==='unneck'?vol.labels[k]:+u.tool?+u.tool+(before&4):0;
    if(next===before)continue;
    if(!stroke.delta.has(k))stroke.delta.set(k,before);
    vol.labels[k]=next&3;
    if(next&4)vol.manual??=new Uint8Array(vol.labels.length);
    if(vol.manual)vol.manual[k]=next>>2
  }
 }
 stroke.last=[x,y];drawIm()
}
function finish(){
 if(stroke?.delta.size){history.push(stroke.delta);if(history.length>30)history.shift();lastQC=maskQC(vol);qcView()}
 stroke=null
}
const sliceMove=(k,ax=u.axis)=>{u.ix[ax]=num(u.ix[ax]+k,0,vol.dim[ax]-1);drawIm()};
function bindIm(api){
 for(let el of $$('[data-slice]')){
  el.onpointerdown=e=>{if(!e.isPrimary)return;el.setPointerCapture(e.pointerId);stroke={delta:new Map(),last:null};paint(el,e)};
  el.onpointermove=e=>{if(e.isPrimary&&el.hasPointerCapture(e.pointerId)&&stroke)paint(el,e)};
  el.onlostpointercapture=el.onpointercancel=el.onpointerup=finish;
  el.onwheel=e=>{if(stroke)return;e.preventDefault();sliceMove(Math.sign(e.deltaY),+el.dataset.slice)};
  el.onkeydown=e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();sliceMove(e.key==='ArrowUp'?1:-1,+el.dataset.slice)}}
 }
 for(let [id,f] of Object.entries({swindow:v=>u.window=+v/100,slight:v=>u.brightness=+v,pensize:v=>u.pen=+v,slices:v=>u.ix[u.axis]=+v-1}))$('#'+id).oninput=e=>{f(e.target.value);drawIm()};
 for(let [id,key] of [['scross','cross'],['sover','overlay'],['sband','band']]){const a=$('#'+id);if(a)a.onchange=e=>{u[key]=a.checked;drawIm()}}
 qcView()
}


const issues=()=>({
 empty:L('种子未落在有效流动区域','No supported pixels at the seed'),
 clipped:L('区域接触图像边缘','Region touches the image edge'),
 too_few:L('少于 3 个像素','Fewer than three pixels'),
 venc:L('原始峰值达到编码上限的 98%','Peak reaches 98% of VENC'),
 sign:L('平均流量非正，请复核法向','Mean flow is nonpositive. Check the normal.'),
 reverse:L('存在非正流量时相','Nonpositive flow at one or more phases'),
 range:L('超出点云模型的波形范围','Waveform outside the point model domain'),
 period:L('周期与 896 ms 不匹配','Period differs from 896 ms'),
 length:L('需要 12 或 20 个时相','Requires 12 or 20 phases'),
 plane:L('缺少相邻截面或平均流量变化超过 10%','Adjacent plane missing or mean differs by over 10%'),
 sweep:L('阈值微调后无结果或平均流量变化超过 10%','A threshold change loses the region or changes mean flow by over 10%')
});
const getLabel=(q)=>!q.eligible?L('排除','Excluded'):q.review?L('敏感','Sensitive'):L('稳定','Stable');
function donorMenu(){
 let items=[['sub-01',L('开发','Development')],['sub-02',L('迁移','Transfer')],...D.donors.rows.map(q=>[q.source,getLabel(q)])];
 if(d.local)items.unshift(['local',L('当前文件','Current file')]);
 return '<label class="row">'+L('测流来源','Inflow source')+'<select id="wavewho">'+items.map(([id,name])=>'<option value="'+id+'" '+(d.trace===id?'selected':'')+'>'+(id==='local'?name:id+' · '+name)+'</option>').join('')+'</select></label>';
}
function donorOverview(){
 const row=D.donors.rows.find(q=>q.source===d.trace);
 return '<section class="card pad content">'+cardTitle('waves',L('21 份公开测流','21 public scans'),row?flag(getLabel(row),row.eligible&&!row.review?'ok':'review'):'')+
 '<p>'+L('前两份分别用于开发和迁移测试。其余 19 份按原始截面和 30% 阈值筛查。16 份进入仿真比较，其中 4 份在改变截面与阈值后仍较稳定。','The first two scans were used for development and transfer. At the original plane and 30% threshold, 16 of 19 additional scans met the simulation criteria. Four remained stable to adjacent-plane and threshold tests.')+'</p>'+
 (row?'<p><b>'+row.source+'</b> · '+L('原始平均流量 ','Original mean ')+F(row.mean,3)+' mL/s. '+(!row.eligible?L('原始排除原因','Exclusion')+' · '+row.reason.split(',').map(k=>issues()[k]).join(' / '):row.review?L('原始参数敏感项','Sensitivity')+' · '+row.review.split(',').map(k=>k==='plane'?L('截面','plane'):L('阈值','threshold')).join(' / '):L('原始参数下通过稳定性筛查。','Passed stability checks at the original settings.'))+'</p>':'')+
 '<p class="fine">'+L('上方标记来自固定筛查。手动修改仅改变当前试算。','The menu shows the original screening. Manual edits affect only this run.')+'</p><a class="btn tiny" href="./data/wave/measurements.csv" download>'+L('下载 19 份测流结果','Download all 19 measurements')+'</a></section>';
}
function mriPanel(){
 return `<div class="grid"><div class="stack"><section class="card flowblock">
 <div class="viewbar">${donorMenu()}<label class="row">${L('截面','Plane')}<select id="plane">${d.plane_id.map((n,i)=>`<option value="${i}" ${o.plane===i?'selected':''}>${n}</option>`).join('')}</select></label>
 ${group('direction',[[1,L('原法向','Original normal')],[-1,L('反向','Reverse')]],o.sign,L('流向','Direction'),'small')}
 ${icons('mrdefault','rotate-ccw',L('重置参数','Reset parameters'))}</div>
 <div class="mrpair">${[L('平均幅值','Mean magnitude'),L('背景校正后速度','Corrected velocity')].map((label,k)=>`<div><b>${label}</b><canvas data-mr="${k}" tabindex="0" aria-label="${label} · ${L('单击或按方向键选种子','Click or use arrow keys to select a seed')}"></canvas></div>`).join('')}</div>
 <div class="pad"><div class="spread fine"><span><i class="chipdot parent"></i>${L('测量区','ROI')} <span id="seedvalue"></span></span><span class="row">−${F(d.venc_m_s,1)}<i class="vscale"></i>+${F(d.venc_m_s,1)} m/s</span></div>
 <p class="fine gap-sm">${L('在任一图像点选种子。虚线框标出种子像素，青色轮廓表示纳入测量的区域。','Click either image to select a seed. A dashed square identifies the seed. The cyan contour encloses the selected region.')}</p>
 <label class="row gap-sm"><b>${L('幅值阈值','Magnitude threshold')}</b>${slide('cut',10,85,o.cut,L('阈值','Threshold'))}<b id="cutnum"></b></label>
 <div class="row gap-sm">${L('时相','Phase')} ${slide('mphase',0,d.velocity_m_s[0].length-1,o.frame,L('时相','Phase'))}<span id="mrphase"></span></div>
 </div></section>
 <section class="card pad">${cardTitle('waves',L('截面流量','Section flow')+' · mL/s',btn('qcsv',L('导出','Export'),'download','tiny'))}
 ${timelineLegend(L('校正前','Before correction'),L('校正后','Corrected'))}
 <div class="plot"><canvas id="mcurve"></canvas></div><div id="mstats"></div>
 <p class="fine">${L('速度经背景校正后，保留幅值超过阈值、平均同向速度大于 0.08 m/s 且与种子八连通的像素，按面积积分。','After background subtraction, pixels above the magnitude threshold with mean velocity over 0.08 m/s in the seed direction are retained by 8-connectivity. Flow is their area integral.')}</p></section></div>
 <div class="stack"><section class="card pad" id="mqc"></section>${compareCard(null)}
 <section class="card pad"><div id="sweep"></div></section>
 ${portCard()}<section class="card pad">${cardTitle('folder-open',L('加载截面','Load sections'))}
 <p class="fine">${L('21 份公开测流共用相同的时间元数据，无法从中核实个人 RR 间期。896 ms 是统一的模型周期。','Identical timing metadata across all 21 acquisitions prevent verification of individual RR intervals. We use 896 ms as a shared model period.')}</p>
 <p class="fine">${L('可在浏览器内载入已去标识的截面 JSON 或数值型 NPZ。请核实单位、法向和原始相位。NPZ 上限为 8 MiB，解压后 16 MiB。','Open de-identified section JSON or numeric NPZ in your browser. Verify units, normal direction and phase origin. NPZ limits are 8 MiB compressed and 16 MiB expanded.')}</p>
 <div class="row gap-sm">${filepick('inflow',L('打开 JSON / NPZ','Open JSON / NPZ'),'.json,.npz')}${btn('template','JSON','file-json','tiny')}${btn('mnpz','NPZ','download','tiny')}${btn('publicmri',L('恢复预设','Restore preset'),'history','tiny')}</div>
 <p class="fine gap-sm">${L('速度与背景单位 m/s，间距单位 mm，数组顺序为截面、时相、行、列。种子与起始帧从 0 开始。','Velocity and background use m/s, spacing uses mm. Array order is plane, phase, row, column. Seed and origin are zero-based.')}</p>
 </section>${donorOverview()}</div></div>`
}
function drawMRI(el,r){
 let a=canvas(el);if(!a)return;const {g,w,h}=a,mag=d.magnitude[o.plane].flat(),peak=Math.max(...mag);
 const sp=d.spacing_mm,scale=Math.min((w-3)/(r.w*sp[1]),(h-3)/(r.h*sp[0])),sx=scale*sp[1],sy=scale*sp[0],left=(w-r.w*sx)/2,top=(h-r.h*sy)/2;
 el.pos={sx,sy,left,top};let frame=r.order[o.frame],raw=d.velocity_m_s[o.plane][frame].flat(),bg=d.background_m_s[o.plane][frame];
 const flow=el.dataset.mr==='1',roi=new Set(r.roi);
 g.save();g.translate(left,top);
 for(let i=0;i<mag.length;i++){
  let v=num(o.sign*(raw[i]-bg)/d.venc_m_s,-1,1),lum=255*Math.sqrt(mag[i]/peak),k=Math.abs(v);
  let c=flow?(v<0?[55,109,248]:[183,57,96]).map(x=>224*(1-k)+x*k):[lum,lum,lum];
  g.fillStyle='rgb('+c.map(n=>Math.round(n)).join(',')+')';g.fillRect(i%r.w*sx,Math.floor(i/r.w)*sy,sx+.4,sy+.4)
 }
 g.beginPath();
 for(let k of roi){
  let j=Math.floor(k/r.w),i=k%r.w,x=i*sx,y=j*sy;
  function line(x1,y1,x2,y2){g.moveTo(x1,y1);g.lineTo(x2,y2)}
  if(!i||!roi.has(k-1))line(x,y,x,y+sy);
  if(i===r.w-1||!roi.has(k+1))line(x+sx,y,x+sx,y+sy);
  if(!roi.has(k-r.w))line(x,y,x+sx,y);
  if(!roi.has(k+r.w))line(x,y+sy,x+sx,y+sy)
 }
 g.strokeStyle='#113b58';g.lineWidth=4;g.stroke();g.strokeStyle='#68d8fc';g.lineWidth=2;g.stroke();
 const [j,i]=r.seed;g.setLineDash([3,2]);g.lineWidth=1.7;
 g.strokeStyle='#30221b';g.strokeRect(i*sx+1,j*sy+1,sx-2,sy-2);g.strokeStyle='#fff17d';g.strokeRect(i*sx+2,j*sy+2,sx-4,sy-4);g.restore()
}
function eligibleMesh(a){
 if(a.fail.some(k=>!['period','range'].includes(k)))return false;
 try{validateConfig({order:1,cycles:2,steps:80,period_ms:a.rr_ms,q_ml_s:a.q});return true}catch{return false}
}
function drawResults(){
 let a=result=evaluate(d,o),w=issues(),custom=eligibleMesh(a);
 refreshCompare({kind:'mri',q:a.q,rr:a.rr_ms,area:a.area,venc:a.venc_m_s});
 $('#seedvalue').textContent=' · '+L('种子','Seed')+' ['+a.seed.join(', ')+']';
 $('#mrphase').textContent=F(o.frame*100/a.order.length,1)+'% · '+F(a.q[o.frame],3)+' mL/s';$('#cutnum').textContent=o.cut+'%';
 $$('[data-mr]').forEach(el=>drawMRI(el,a));
 chart($('#mcurve'),[a.uncorrected,a.q],o.frame,{min:Math.min(0,...a.q,...a.uncorrected)*1.1,active:1});
 $('#mstats').innerHTML=`<div class="stats">${stat(L('平均流量','Mean'),F(a.mean,3),'mL/s')}${stat(L('面积','Area'),F(a.area,2),'mm²')}${stat(L('像素数','Pixels'),a.n)}</div>`;
 $('[data-act=qcsv]').disabled=!a.n;
 $('#mqc').innerHTML=cardTitle('shield-check',L('入口复核','Inlet review'),flag(a.fail.length?(custom?L('仅自定义求解','Custom solve only'):L('已阻止传入','Blocked')):L('可试算','Trial enabled'),a.fail.length?'review':'ok'))+
 checkRow(a.n>=3&&!a.edge?'ok':'review',L('像素区域','Pixel support'),a.n+' px',a.edge?L('接触边缘','Touches edge'):a.n?L('未触及边缘','Clear of crop'):L('未找到连通域','No component'))+
 checkRow(a.ratio!=null&&a.ratio<.98?'ok':'review',L('峰值 / VENC','Peak / VENC'),a.ratio==null?'—':F(100*a.ratio,1)+'%',F(a.venc_m_s,2)+' m/s')+
 checkRow(a.rr_ms===896&&[12,20].includes(a.order.length)?'ok':'review',L('周期与时相','Period and phases'),F(a.rr_ms,1)+' ms',a.order.length+' '+L('时相','phases'))+
 checkRow('info',L('截面法向','Section normal'),'['+a.normal_xyz.map(x=>F(x,1)).join(', ')+']')+
 [...a.fail,...a.warn].map(k=>`<p class="callout warn gap-sm">${w[k]}</p>`).join('')+
 `<p class="fine gap-sm">${L('入口与几何未核实同人配对。点云预测要求周期 896 ms，自定义求解保留原周期。请先确认方向和流量，再选下方任务。','Inflow and anatomy have no verified pairing. Point models use 896 ms. Custom solves preserve the original period. Check direction and flow before selecting a task.')}</p>${btn('fold-transfer',L('预测 ','Predict ')+caseName(),'network','primary full gap-sm',a.fail.length||Math.abs(a.rr_ms-896)>.01?'disabled':'')}${btn('transfer',L('理想分叉 PG-01','Idealized PG-01'),'network','text gap-sm',a.fail.length||Math.abs(a.rr_ms-896)>.01?'disabled':'')}${btn('mesh-inlet',L('送入自定义求解','Use for custom solve'),'cpu','text gap-sm',custom?'':'disabled')}<div class="row gap-sm">${btn('msave',L('保存截面质控','Save section QC'),'file-json','text')}${btn('mri-proof',L('图文复核单','Illustrated QC'),'file-text','tiny')}</div>`;
 $('#sweep').innerHTML=cardTitle('git-compare-arrows',L('敏感性检查','Sensitivity'))+
 `<p class="fine">${L('平均流量变化超过 10% 或不能重测时标记复核。相邻截面采用各自原始种子。','A change over 10% or a missing value prompts review. Each adjacent plane uses its original seed.')}</p>`+
 [...a.neighbors,...a.sweep].map(b=>checkRow(!a.n||b.mean==null||Math.abs(b.mean-a.mean)>.1*Math.abs(a.mean)?'review':'ok',b.plane!=null?L('截面','Plane')+' '+b.plane:L('阈值','Threshold')+' '+F(100*b.threshold,0)+'%',F(b.mean,3)+' mL/s')).join('')
}
function bindMr(api){
 $('#wavewho').onchange=async e=>{const id=e.target.value;if(id==='local')return;
  const ticket=++epoch;
  try{
    if(!['sub-01','sub-02'].includes(id)&&!D.donors.rows.some(q=>q.source===id))throw Error('MRI');
    const a=id==='sub-01'?D.mri:id==='sub-02'?D.mriB:await data(id,'wave/'+id+'.json');
    if(ticket!==epoch||S.page!=='image'||u.tab!=='mri')return;
    startMR(a,id);await api.render()
  }catch(err){e.target.value=d.trace;toast(err.message)}
 };
 $('#cut').oninput=e=>{o.cut=+e.target.value;drawResults()};
 $('#plane').onchange=e=>{o.plane=+e.target.value;o.seed=null;drawResults()};
 $('#mphase').oninput=e=>{o.frame=+e.target.value;drawResults()};
 for(let el of $$('[data-mr]')){
  el.onclick=e=>{
   const {left,top,sx,sy}=el.pos,r=el.getBoundingClientRect(),x=Math.floor((e.clientX-r.left-left)/sx),y=Math.floor((e.clientY-r.top-top)/sy);
   if(x<0||x>=result.w||y<0||y>=result.h)return;o.seed=[y,x];drawResults()
  };
  el.onkeydown=e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault();
   let [y,x]=result.seed;o.seed=[num(y+(e.key==='ArrowDown')-(e.key==='ArrowUp'),0,result.h-1),num(x+(e.key==='ArrowRight')-(e.key==='ArrowLeft'),0,result.w-1)];drawResults()}
 }
}
export const shell=()=>head()+(u.tab==='tof'?anatomy():mriPanel());
export function draw(){if(u.tab==='tof')drawIm();else drawResults()}
const messages=()=>({
 size:L('文件大小超限或数据不完整','File too large or truncated'),shape:L('应为三维影像且体素数不超过 3200 万','Requires a 3D volume of at most 32 M voxels'),
 affine:L('空间变换无效或缺少空间单位','Missing spatial units or invalid transform'),labels:L('只允许掩膜标签 0、1、2','Mask labels must be 0, 1 or 2'),
 grid:L('影像和掩膜的网格或坐标系不符','Mask dimensions or coordinates differ from image'),
 constant:L('影像灰度无变化','Constant-intensity image'),type:L('不支持该数据类型','Unsupported scalar type'),finite:L('发现无效数值','Invalid intensity'),
 format:L('需要单文件 NIfTI-1 或 NIfTI-2','Expected single-file NIfTI-1 or NIfTI-2'),gzip:L('浏览器不支持 GZIP，请先解压','GZIP not available. Decompress first.'),
 'NPZ':L('截面 NPZ 的字段、类型、尺寸或校验码不合法','Check the section NPZ keys, data types, size and checksum'),
 'MRI JSON':L('截面 JSON 字段、维度或单位不合法','Invalid section JSON fields, dimensions or units')
});
function protect(){return !lastQC.edited&&!vol.manual?.some(Boolean)||confirm(L('尚有标签改动。确定舍弃并继续？','Discard changes to the mask and continue?'))}
export function bind(api){
 u.tab==='tof'?bindIm(api):bindMr(api);
 for(const el of $$('input[type=file]'))el.onchange=async e=>{
  const f=el.files?.[0];el.value='';if(!f)return;
  let id=++epoch;
  try{
   if(el.id==='inflow'){
    const binary=f.name.toLowerCase().endsWith('.npz'),limit=(binary?8:16)*1024**2;
    if(f.size>limit)throw Error(binary?'NPZ':'size');
    const bytes=await fileBytes(f,limit),hash=await sha256(await f.arrayBuffer());
    const a=binary?await readNPZ(bytes):JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
    if(epoch!==id||S.page!=='image'||u.tab!=='mri')return;
    startMR(a,null,hash)
   }
   else{
    const buf=await fileBytes(f);if(epoch!==id||S.page!=='image'||u.tab!=='tof')return;
    let a;try{a=readNii(buf,el.id!=='inimage')}catch(error){
     if(error.message!=='unit')throw error;
     if(!confirm(L('文件缺少空间单位。仅在已知体素尺寸以毫米记录时确认。','Spatial units are missing. Confirm only if you know the voxel sizes are in millimetres.')))return;
     a=readNii(buf,el.id!=='inimage',true)
    }
    if(el.id!=='inimage'&&!match(a,vol))throw Error('grid');
    if(el.id==='inneck'){
     if(a.labels.some((v,k)=>v>1||v&&!vol.labels[k])||!a.labels.some(Boolean))return toast(L('瘤颈需为血管或瘤囊内的非空二值掩膜。','Use a nonempty binary neck mask inside the vessel or sac.'));
     replaceManual(a.labels);vol.assumed||=a.assumed;
    }else{
     if(!protect())return;
     if(el.id==='inmask')start({...vol,labels:a.labels,local:true,band:null,manual:null,assumed:vol.assumed||a.assumed});else start(a)
    }
   }
   await api.render()
  }catch(e){toast(messages()[e.message]||L('无法读取此文件，请核对格式。','Unable to read this file. Check its format.'))}
 }
}
function snapshot(key,i,paint){
 const node=document.createElement('canvas');node.dataset[key]=String(i);
 node.style.cssText='position:fixed;top:0;left:-2400px;width:420px;height:420px;max-width:none;visibility:hidden';
 document.body.append(node);
 try{paint(node);return node.toDataURL('image/png')}
 finally{node.remove()}
}
export async function action(k,v,el,api){
 let repaint=false;
 if(k==='itab'){
  if(v==='mesh'){finish();S.buildMask=true;return api.go('mesh')}
  u.tab=v;historyUrl();await api.render();window.scrollTo(0,0);return
 }
 if(k==='pickfile')return $('#'+v).click();
 if(k==='axis'){u.axis=+v;repaint=true}
 if(k==='imprev'||k==='imnext')return sliceMove(k==='imprev'?-1:1);
 if(k==='imsmaller'||k==='imbigger'){u.zoom=num(u.zoom*(k==='imsmaller'?.8:1.25),.75,8);return drawIm()}
 if(k==='port'&&!vol.local){
   const t=ports()[+v];if(!t?.inFrame)return;
   u.ix=t.ix.map(Math.round);u.tool='read';u.zoom=Math.max(1.15,u.zoom);u.cross=true;
   rec('cap-review',{id:active().id,index:t.i+1});await api.render();$('.sliceGrid')?.scrollIntoView({block:'center'});return
 }
 if(k==='center'){u.ix=[...lastQC.center_ijk];u.zoom=1;return drawIm()}
 if(k==='pen'){u.tool=v;if(v!=='read'){u.overlay=true;u.band=false}repaint=true}
 if(k==='imundo'){
   const a=history.pop();if(!a)return;for(const [i,b] of a){vol.labels[i]=b&3;if(vol.manual)vol.manual[i]=b>>2}lastQC=maskQC(vol);qcView();return drawIm()
 }
 if(k==='imreset'&&protect()){start({...vol,labels:vol.original.slice(),manual:null});repaint=true}
 if(k==='imdefault'&&protect()){start(volumes());repaint=true}
 if(k==='imsave'){
   const pic=document.createElement('canvas');pic.width=2100;pic.height=800;
   const c=pic.getContext('2d');c.fillStyle='#0d1623';c.fillRect(0,0,2100,800);
   for(let [i,a] of $$('[data-slice]').entries()){
    let ax=+a.dataset.slice;c.fillStyle='white';c.font='24px Segoe UI, Microsoft YaHei';c.fillText(label(ax)+'  '+(1+u.ix[ax])+' / '+vol.dim[ax],i*700+18,38);
    const sc=Math.min(686/a.width,680/a.height);c.drawImage(a,i*700+350-a.width*sc/2,405-a.height*sc/2,a.width*sc,a.height*sc)
   }
   c.fillStyle='#c5cfda';c.font='21px Segoe UI';c.fillText('PulseGuard   /   '+suffix()+'    IJK  '+u.ix.join(' · ')+'   /   '+L('仅供研究','Research only'),20,775);pic.toBlob(b=>save(suffix()+'-views.png',b));return
 }
 if(k==='necksave'&&vol.manual)return save(suffix()+'-neck.nii',toNii(vol,vol.manual,true),'application/octet-stream');
 if(k==='neckclear'&&vol.manual){replaceManual(new Uint8Array(vol.labels.length));return api.render()}
 if(k==='savemask')return save(suffix()+'-labels.nii',toNii(vol,vol.labels),'application/octet-stream');
 if(k==='saveqc'||k==='toa-proof'){
   finish();
   const subject=suffix(),lang=L('CN','EN'),s=S.en;
   const pending=labelRecord(vol,lastQC,u,fixed(),subject);
   if(k==='saveqc')return save(subject+'-qc.json',JSON.stringify(await pending,null,2));
   const axes=[u.axis,...[2,0,1].filter(i=>i!==u.axis)];
   const row=overlay=>axes.map(i=>snapshot('slice',i,el=>slicePaint(el,{overlay,cross:false,hidePorts:!overlay,band:overlay&&!lastQC.edited&&!vol.manual?.some(Boolean)})));
   const raw=vol.maskOnly?[]:row(false),over=row(true),record=await pending;
   if(s===S.en)return save('PulseGuard-'+subject+'-anatomy-'+lang+'.html',anatomyHTML(record,raw,over,axes),'text/html;charset=utf-8');
 }
 if(k==='direction'){o.sign=+v;repaint=true}
 if(k==='mrdefault'){Object.assign(o,{plane:Math.floor(d.plane_id.length/2),seed:null,cut:30,sign:1,frame:Math.min(3,d.velocity_m_s[0].length-1)});repaint=true}
 if(k==='publicmri'){startMR(active().transfer?D.mriB:D.mri);repaint=true}
 if(k==='wavewho'){startMR(v==='sub-02'?D.mriB:D.mri);repaint=true}
 if(k==='qcsv'&&result.n){csv('inlet.csv',[['phase_index','ms','raw_frame','before_mL_s','corrected_mL_s'],...result.order.map((j,i)=>[i,d.rr_ms*i/result.order.length,j,result.uncorrected[i],result.q[i]])]);return}
 if(k==='mesh-inlet'){
  const q=measured();if(!q)return toast(L('请先检查测流质量','Check the flow measurement first'));
  S.meshWave=q;return api.go('mesh')
 }
 if(k==='msave'||k==='mri-proof'){
   const r=evaluate(d,o),lang=L('CN','EN'),s=S.en;
   const pending=sectionRecord(d,r,o,caseName(),active().code);
   if(k==='msave')return save('section-qc.json',JSON.stringify(await pending,null,2));
   const pair=[0,1].map(i=>snapshot('mr',i,el=>drawMRI(el,r))),record=await pending;
   if(s===S.en)return save('PulseGuard-'+record.source+'-flow-qc-'+lang+'.html',sectionHTML(record,pair,issues()),'text/html;charset=utf-8')
 }
 if(k==='mnpz'){
   const trace=d.trace;
   try{return save('section-'+trace+'.npz',await saveNPZ(originalSection))}
   catch{return toast(L('无法导出 8 MiB 以内的 NPZ，请保存为 JSON。','Could not create an NPZ under 8 MiB. Save JSON instead.'))}
 }
 if(k==='template')return save('section-'+d.trace+'.json',JSON.stringify(originalSection));
 if((k==='fold-transfer'||k==='transfer')&&Math.abs(result.rr_ms-896)>.01)return toast(L('此波形周期与训练周期不匹配。','Period differs from the training period.'));
 if(k==='fold-transfer'&&!result.fail.length){
   S.foldTransfer={sha256:d.digest,local:d.local,trace:d.trace,plane:result.plane,cut:result.cut,seed:result.seed,sign:o.sign,q:result.q.slice(),warnings:result.warn,rr:result.rr_ms};
   return api.go('fold')
 }
 if(k==='transfer'&&!result.fail.length){
   S.filters.transfer=result.q.slice();S.filters.sectionSource={sha256:d.digest,venc:result.venc_m_s,area:result.area,local:d.local,trace:d.trace,plane:result.plane,threshold:result.cut,seed:result.seed,sign:o.sign,warnings:result.warn};
   if(!d.local)rec('mri',S.filters.sectionSource);return api.go('predict')
 }
 if(repaint)await api.render()
}
function historyUrl(){const a=new URL(location.href);a.hash=u.tab==='mri'?'image?mri':'image';window.history.replaceState(null,'',a)}

function replaceManual(a){
 const edits=new Map();
 for(let k=0;k<a.length;k++)if(a[k]!== (vol.manual?.[k]||0))edits.set(k,vol.labels[k]+4*(vol.manual?.[k]||0));
 if(edits.size){history.push(edits);if(history.length>30)history.shift()}
 vol.manual=a;
}
export async function selectedVolume(){
 await setup();
 return {vol,ix:u.ix.slice(),qc:lastQC}
}
import {compareCard,refreshCompare} from './study_note.js';
export function measured(){
 if(!d)return null;
 const a=evaluate(d,o);
 if(!eligibleMesh(a))return null;
 return {q:a.q.slice(),rr:a.rr_ms,venc:a.venc_m_s,area:a.area,sha256:d.digest,cut:a.cut,seed:a.seed,sign:a.sign,trace:d.local?'local':d.trace,plane:a.plane,review:a.warn.slice()}
}
export function refocus(ix){
 if(!vol)return;
 u.ix=ix.map((x,i)=>num(Math.round(x),0,vol.dim[i]-1));
 u.tab='tof';u.tool='read';u.cross=true;
}
export function editPackedMask(a,raw){
 if(!protect())return false;
 const labels=raw.map(v=>v&3),manual=raw.map(v=>v>>2),image=labels.map(v=>v?120:12);
 start({dim:a.shape.slice(),affine:structuredClone(a.affine),local:true,image,labels,manual,maskOnly:true});
 u.tab='tof';return vol;
}

export function agentReading(){
 if(u.tab==='tof'){
  const m=lastQC,pass=m.components===1&&m.contact_voxels&&!m.truncated;
  const title=(vol.local?L('本机导入','Local import'):caseName())+' · '+vol.dim.join(' × ');
  const metrics=[[L('体素位置（从 1 起）','Voxel (1-based)'),Array.from(u.ix,x=>x+1).join(' / ')],[L('瘤囊体积','Sac volume'),F(m.sac_mm3,1)+' mm³'],[L('瘤囊连通分量','Sac components'),m.components],[L('已改动体素','Changed voxels'),m.edited],[L('接触体素','Contact voxels'),m.contact_voxels],[L('结构检查','Structure'),pass?L('通过','Passed'):L('复核','Review')]];
  return {title,metrics,refs:['PG06','PG24'],note:(pass?L('掩膜连通、接触血管且未触及裁剪边缘。','The mask is connected, touches the vessel and avoids the image edge. '):L('请先检查瘤囊连通性、与血管的接触和裁剪边缘。','Check sac connectivity, vessel contact and the crop boundary. '))+L('几何检查后还需复核瘤颈解剖位置。编辑标签不会改变已发布的求解场。','Anatomical neck placement still requires review. Editing labels leaves the published solution unchanged.')}
 }
 const r=result,i=o.frame;
 const title=(d.local?L('本机测流','Local flow'):L('公开测流','Public flow'))+' · '+L('阈值 ','Threshold ')+o.cut+'%';
 const metrics=[[L('时相','Phase'),(i+1)+' / '+r.order.length],[L('流量','Flow'),r.n?F(r.q[i],3)+' mL/s':'—'],[L('周期均值','Cycle mean'),r.n?F(avg(r.q),3)+' mL/s':'—'],[L('心动周期','RR interval'),F(d.rr_ms,1)+' ms'],[L('入选像素','Included pixels'),String(r.n)],[L('未通过项目','Failed checks'),r.fail.length]];
 return {title,metrics,refs:['PG04','PG31'],note:(r.fail.length||!r.n?L('先复核测流失败项，不应用作新入口。','Review failed flow checks before using this inlet. '):L('已通过当前测流门槛。','The current flow checks passed. '))+L('测流传给其他解剖时，只在测试边界条件。须另行确认同人配对。','Transferring the waveform to another anatomy tests inlet conditions. Patient matching requires separate evidence.')}

}
