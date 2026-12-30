import {S,L,F,ea,avg} from './core.js';
import {ras,toNii} from './volume.js';
import {checkNeck} from './mesh_neck.js';
import {sha256} from './mesh_io.js';
import {masthead} from './report_brand.js';
const list=(v,n=2)=>v.map(x=>F(x,n)).join(' / '),bool=v=>v?L('是','Yes'):L('否','No');
const common={clinical:false,manual_review:'unrecorded',applied_to_solver:false,schema:'pg-image-qc/1'};
function neckQuality(vol,count){
 const {labels,dim,affine}=vol;
 try{
   const raw=labels.slice(),index=[];
   for(let i=0;i<raw.length;i++){
     if(vol.manual?.[i])raw[i]|=4;
     if(raw[i]){
       if(index.length>=500000)throw Error(L('标签范围大，请裁剪后再执行瘤颈几何检查。','Crop the large mask before checking neck geometry.'));
       index.push(i)
     }
   }
   if(!index.length)throw Error(L('未载入标签。','No labels present.'));
   const fit=checkNeck({shape:dim,affine},raw,index);
   return {status:'computed',...fit}
 }catch(e){return {status:'review',manual:count>0,message:e.message}}
}
export async function labelRecord(vol,q,u,frozen,source){
 const count=vol.manual?.reduce((x,y)=>x+y,0)||0;
 const a={...common,kind:'anatomy',source,frozen,dim:vol.dim,affine_mm:vol.affine,labels:{vessel:1,sac:2},qc:q,solved:false,
  view_ijk:u.ix.slice(),ras_mm:ras(vol.affine,u.ix),zoom:u.zoom,primary_axis:u.axis,window:u.window,brightness:u.brightness,mask_only:!!vol.maskOnly,units_assumed:!!vol.assumed,
  manual_neck_voxels:count,neck:neckQuality(vol,count),ds:vol.local?null:'ds005096 v1.0.3',
  original_contact_overlay:!!vol.band&&!q.edited&&!count,
  structural_pass:q.components===1&&q.contact_voxels>0&&!q.truncated,refs:['PG06','PG24','PG49']};
 const [mask,manual]=await Promise.all([sha256(toNii(vol,vol.labels)),count?sha256(toNii(vol,vol.manual,true)):null]);
 return {...a,exported_mask_nii_sha256:mask,exported_neck_nii_sha256:manual}
}
export async function sectionRecord(d,r,o,anatomy,run){
 // Fingerprint the numeric input as used. This is separate from an uploaded file's binary hash.
 const snapshot=['plane_id','seed_rc','normal_xyz','spacing_mm','rr_ms','venc_m_s','origin_frame','magnitude','velocity_m_s','background_m_s'];
 const numeric=JSON.stringify(Object.fromEntries(snapshot.map(k=>[k,d[k]])));
 const a={...common,kind:'velocity_section',unpaired:true,background_anatomy:anatomy,run_unchanged:run,source:d.trace,source_sha256:d.digest,ds:d.local?null:'ds006212 v1.0.3',source_plane_index:o.plane,
   roi_rc:r.roi.map(k=>[Math.floor(k/r.w),k%r.w]),units:{q:'mL/s',area:'mm2',avg:'m/s'},frame_0:o.frame,
   reference_frame_0:r.order[o.frame],bg_m_s:d.background_m_s[o.plane].slice(),refs:['PG04','PG07','PG31','PG32'],...r};
 return {...a,numeric_key_order:snapshot,numeric_json_sha256:await sha256(numeric)}
}
const css=`*{box-sizing:border-box}body{max-width:1020px;margin:32px auto 72px;padding:0 5%;color:#122842;font:15px/1.58 "Segoe UI","Microsoft YaHei",sans-serif;font-variant-numeric:tabular-nums}header,.meta{display:flex;gap:12px;justify-content:space-between;flex-wrap:wrap;align-items:center}header{border-bottom:2px solid #155699;padding-bottom:15px;color:#375775}.meta{color:#45617a;font-size:14px}h1{font-size:clamp(24px,4vw,32px);line-height:1.35;letter-spacing:-.7px;margin:25px 0 8px}h2{font-size:18px;letter-spacing:-.15px;margin:27px 0 11px}p{margin:10px 0;color:#344d69}a{color:#155796}figure{margin:0;display:grid;gap:8px}figure.three{grid-template-columns:repeat(3,minmax(0,1fr))}figure.two{grid-template-columns:repeat(2,minmax(0,1fr))}figure div{min-width:0;background:#101828;overflow:hidden;break-inside:avoid;border-radius:9px}figure img{width:100%;height:auto;display:block}figcaption{font-size:13px;color:#e4eefa;padding:8px 9px 10px}small,.fine{font-size:13px;color:#536783}table{border-collapse:collapse;font-size:13px;width:100%}th,td{padding:8px 10px;border-bottom:1px solid #e3e9f0;text-align:right}th{font-weight:600;color:#344f72;background:#f1f5fa}td:first-child,th:first-child{text-align:left}tbody tr.current{background:#e5f1fd;color:#0d447d;font-weight:650}.scroll{overflow:auto}strong{font-weight:650}.status{padding:13px 16px;margin:16px 0;border-left:3px solid #255ea4;background:#eef5fd;color:#123865}.review{border-color:#a34364;background:#f9eff3;color:#803955}dl{display:grid;grid-template-columns:minmax(118px,.7fr) 1.45fr;margin:9px 0;font-size:14px}dt,dd{margin:0;padding:7px 10px;border-bottom:1px solid #e6ecf4;overflow-wrap:anywhere}dt{color:#485f78}.finger{font:12px/1.6 Consolas,monospace;word-break:break-all}.checks{padding:14px;border:1px solid #dce4ee;border-radius:8px}.checks p{margin:5px 0}.dot{height:10px;width:10px;border-radius:50%;display:inline-block;margin:0 5px 0 10px;border:1px solid #182c4344}.dot:first-child{margin-left:0}footer{margin-top:26px;padding:14px 0;border-top:1px solid #b7cce0;color:#5b6f88;font-size:13px;overflow-wrap:anywhere}.checks,dl,.status{break-inside:avoid}@media(max-width:600px){body{font-size:14px;margin-top:15px}figure.three,figure.two{grid-template-columns:1fr 1fr}figure.three>div:nth-child(1){grid-column:1/-1}figure.three.paired>div:nth-child(1){grid-column:auto}figcaption{font-size:12px;padding:6px}td,th{white-space:nowrap}}@page{size:A4;margin:16mm 14mm}@media print{body{padding:0;margin:0;font-size:10pt;-webkit-print-color-adjust:exact;print-color-adjust:exact}h1{font-size:21pt}h2{font-size:13pt;break-after:avoid}dl,table{font-size:9pt}.scroll{overflow:visible}th,td,dt,dd{padding:4px}figure{break-inside:avoid}figure img{max-height:50mm;object-fit:contain}.finger,footer{font-size:8pt}figcaption{font-size:9pt}tr{break-inside:avoid}}`;
const dl=rows=>'<dl>'+rows.map(([k,v])=>'<dt>'+ea(k)+'</dt><dd>'+ea(v)+'</dd>').join('')+'</dl>';
const table=(header,rows,selected=-1)=>'<div class="scroll"><table><thead><tr>'+header.map(h=>'<th>'+ea(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map((r,i)=>'<tr'+(i===selected?' class="current"':'')+'>'+r.map(x=>'<td>'+ea(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const status=(good,x)=>`<div class="status ${good?'':'review'}">${ea(x)}</div>`;
const hash=(k,v)=>v?`<p class="fine">${ea(k)} · SHA-256<br><span class="finger">${ea(v)}</span></p>`:'';
const pics=(urls,caps,three=false)=>`<figure class="${three?'three':'two'}">${urls.map((s,i)=>{
 if(!/^data:image\/png;base64,[a-zA-Z0-9+/=]+$/.test(s))throw Error('Image export');
 return `<div><img src="${s}" alt="${ea(caps[i])}"><figcaption>${ea(caps[i])}</figcaption></div>`
}).join('')}</figure>`;
const original=(name,doi)=>`<a href="https://doi.org/${doi}" rel="noreferrer">OpenNeuro · ${ea(name)}</a>`;
function wrap(title,a,sub,content,checks){
 const source=a.ds?original(a.ds,a.kind==='anatomy'?'10.18112/openneuro.ds005096.v1.0.3':'10.18112/openneuro.ds006212.v1.0.3'):L('本地导入','Local input');
 return `<!doctype html><html lang="${L('zh-CN','en')}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'"><title>PulseGuard · ${ea(title)}</title><style>${css}</style></head><body>
 <header>${masthead}<span>${L('影像质控记录','Imaging QC record')}　 /　 v1.0</span></header>
 <h1>${ea(title)}</h1><div class="meta"><strong>${ea(sub)}</strong><span>${source}</span></div>
 ${content}
 <h2>${L('人工复核栏','Manual review')}</h2>
 <section class="checks"><small>${L('尚未人工签核，以下各项留空供复核时填写。','No manual sign-off is recorded. Complete these items when reviewing the data.')}</small>${checks.map(c=>'<p>□　'+ea(c)+'</p>').join('')}<p>${L('复核人代号','Reviewer code')} __________　 ${L('日期','Date')} ______________</p></section>
 <footer>PulseGuard　/　${a.refs.join(' · ')}<br>${L('仅供科研复核。本记录不代表临床判读，不会改写网格、入口或求解结果。','Research use only. No clinical interpretation. This record does not change the mesh, inflows or solver results.')}</footer>
 </body></html>`
}

export function anatomyHTML(a,raw,over,axes){
 const m=a.qc,n=a.neck,good=n.status==='computed';
 const caps=axes.map(k=>[L('矢状','Sagittal'),L('冠状','Coronal'),L('轴位','Axial')][k]+'　'+(a.view_ijk[k]+1)+' / '+a.dim[k]);
 const marks=[['#0bc6d3',L('载瘤血管','Vessel')],['#ff6367',L('瘤囊','Sac')],...(a.original_contact_overlay?[['#fac641',L('原始接触区','Original contact')]]:[]),...(a.manual_neck_voxels?[['#eb81ff',L('手工瘤颈','Manual neck')]]:[])];
 const legend='<p class="fine">'+marks.map(([h,t])=>`<i class="dot" style="background:${h}"></i>${t}`).join('')+'</p>';
 const sub=a.source.toUpperCase()+'　/　'+a.dim.join(' × ')+' vox';
 const note=L('三视图沿原始体素轴，解剖方位名称为近似值。切片编号从 1 起，IJK 从 0 起。','Native voxel axes have approximate anatomical names. Slice numbers start at 1, IJK at 0.');
 const content=status(a.structural_pass&&good,a.structural_pass&&good?L('通过掩膜结构与瘤颈几何检查。仍须人工确认瘤颈、载瘤血管及端口。','Mask structure and neck geometry checks passed. Review the neck, vessel and ports manually.'):L('掩膜或瘤颈几何需复核。','Review mask or neck geometry. ')+(good?'':n.message))+
 (a.units_assumed?status(false,L('空间单位由导入者指定为毫米。','The operator assigned millimetre units.')):'')+
 `<p>${note}</p><p class="fine">IJK　${a.view_ijk.join(' / ')}　 ·　 RAS　${list(a.ras_mm)} mm</p>
 ${a.mask_only?status(false,L('仅载入标签。背景不含原始灰度影像。','Labels only. No underlying grayscale scan.')):pics(raw,caps,true)}
 ${legend}${pics(over,caps,true)}
 <p class="fine">${L('按当前层面导出同位置的标签叠加图。接触区是原始标签导出的候选位置，不能替代专家勾画。','The overlay shows the same slices. Any original contact band is a candidate location from the input labels and requires expert review.')}</p>
 <h2>${L('结构与瘤颈','Segmentation and neck')}</h2>`+
 dl([[L('瘤囊','Sac'),m.sac_voxels+' vox　 /　'+F(m.sac_mm3,2)+' mm³'],
 [L('血管','Vessel'),m.vessel_voxels+' vox'],
 [L('体素间距','Voxel spacing'),list(m.spacing_mm,4)+' mm'],
 [L('瘤囊分量 · 6 邻域','Sac components · 6-neighbour'),m.components],
 [L('接触血管的瘤囊体素','Vessel-adjacent sac voxels'),m.contact_voxels],
 [L('接触裁剪边界','Touches crop boundary'),m.sac_voxels?bool(m.truncated):'—'],
 [L('修改体素 / 手工瘤颈','Edits / manual neck'),m.edited+' / '+a.manual_neck_voxels],
 [L('瘤颈来源','Neck method'),n.manual?L('手工标记或导入的二值掩膜','Manual marks or an imported binary mask'):L('由当前血管和瘤囊标签计算接触带','Contact band computed from current labels')],
 ...(good?[[L('瘤颈体素 / 与接触带重叠','Neck voxels / overlapping band'),n.active+' / '+n.overlap],
 [L('瘤颈质心','Neck centroid'),'RAS　'+list(n.center,3)+' mm'],[L('指向瘤囊的单位法向','Unit normal toward sac'),list(n.normal,4)]]:[]),
 [L('主视图缩放 / 窗宽 / 亮度','Zoom / window / brightness'),[F(a.zoom,2),F(a.window,2),a.brightness].join(' / ')]])+
 (a.frozen?`<h2>${L('原仿真的截面中心','Original simulation ports')}</h2>
 <p class="fine">${ea(a.frozen.run)}　·　${L('这些坐标对应原网格，标签修改后仍保留原值。','Coordinates refer to the original mesh and stay fixed after label edits.')}</p>`+
 table([L('截面','Port'),'IJK','RAS · mm','mm²'],a.frozen.cap_landmarks.map(t=>[t.cap_index===1?L('入口','Inlet'):L('出口 ','Outlet ')+(t.cap_index-1),list(t.ijk,1),list(t.ras_mm),F(t.area_mm2,3)])):'')+
 hash(L('当前标签 NIfTI','Current label NIfTI'),a.exported_mask_nii_sha256)+hash(L('手工瘤颈 NIfTI','Manual neck NIfTI'),a.exported_neck_nii_sha256);
 return wrap(L('瘤颈与载瘤血管','Neck and parent artery'),a,sub,content,[
 L('核对三个切面的瘤囊边界、血管连续性及分支。','Review the sac boundary, vessel continuity and branches in all three planes.'),
 L('核实瘤颈位置、法向及与截断端口的距离。','Verify the neck location, normal and distance from the cut planes.')])
}
export function sectionHTML(a,pair,issues){
 const i=a.frame_0,values=a.n>0,Q=x=>values?F(x,4):'—',review=a.fail.length||a.warn.length;
 const use=a.fail.length?L('不满足点云模型试算条件。','Ineligible for point-model inference.'):a.warn.length?L('可试算，请先复核敏感性。','Numerical trial permitted. Review sensitivity.'):L('通过点云模型输入检查。仍需核实流向和采集时标。','Point-model input checks passed. Verify direction and timing.');
 const sub=a.source+'　 /　 '+L('截面 ','Plane ')+a.plane+'　 ·　 '+L('时相 ','Phase ')+(i+1)+' / '+a.q.length;
 const strong=vals=>vals.map(k=>'<p>'+ea(issues[k])+'</p>').join('');
 const change=r=>r.mean!=null&&a.mean>0?100*(r.mean-a.mean)/a.mean:null;
 const content=status(!review,use)+strong([...a.fail,...a.warn])+
 `<p>${L('截面与当前解剖未核实同人配对。','Pairing with the selected anatomy is unverified.')} ${a.ds?L('此处为独立供者的右侧 M1，速度通道方向由影像推定。896 ms 是建模时标，未独立核实该次心拍。','The right M1 trace is from a separate donor. Velocity encoding directions were inferred. The 896 ms model interval is not an independently verified heartbeat.'):''}</p>
 ${pics(pair,[L('平均幅值','Mean magnitude'),L('背景校正后速度','Background-corrected velocity')])}
 <p class="fine">${L('青色轮廓为测量区，虚线框为种子。蓝色表示负值，红色表示正值。范围','Cyan outlines the region. The dashed box identifies the seed. Blue indicates negative values, red positive. Range')} ±${F(a.venc_m_s,3)} m/s.</p>`+
 dl([[L('当前 / 平均流量','Current / mean flow'),Q(a.q[i])+' / '+Q(a.mean)+' mL/s'],
 [L('校正前平均流量','Uncorrected mean'),Q(avg(a.uncorrected))+' mL/s'],
 [L('区域像素 / 面积','Pixels / area'),a.n+' / '+F(a.area,4)+' mm²'],
 [L('幅值阈值 / 种子行列','Threshold / seed row, col'),F(100*a.cut,1)+'% / '+a.seed.join(', ')],
 [L('像素间距','Pixel spacing'),list(a.spacing_mm,4)+' mm'],
 [L('原始峰值 / VENC','Raw peak / VENC'),values?F(a.ratio*100,2)+'%':'—'],
 [L('法向 XYZ','Normal XYZ'),list(a.normal_xyz,4)],
 [L('周期 / 当前时刻','Cycle / current time'),F(a.rr_ms,2)+' / '+F(a.rr_ms*i/a.order.length,2)+' ms']])+
 `<h2>${L('截面与阈值敏感性','Plane and threshold sensitivity')}</h2>
 <p class="fine">${L('相对于当前区域，均值变化超过 10% 或无法复测时标为复核。相邻截面采用各自原始种子。','Changes over 10% and unavailable measurements prompt review. Adjacent planes use their original seeds.')}</p>`+
 table([L('设置','Setting'),L('均值','Mean')+' · mL/s',L('变化','Change'),L('复核','Review')],[...a.neighbors,...a.sweep].map(r=>[r.plane!=null?L('截面 ','Plane ')+r.plane:L('阈值 ','Threshold ')+F(r.threshold*100,1)+'%',F(r.mean,4),change(r)==null?'—':F(change(r),2)+'%',bool(change(r)==null||Math.abs(change(r))>10)]))+
 `<h2>${L('逐相流量','Flow by phase')}</h2>
 <p class="fine">${L('原帧索引从 0 起。按截面法向积分，扣除该原帧的背景速度。','Source frame indices start at 0. Integration uses the signed normal and removes the source-frame background velocity.')}</p>`+
 table([L('时相','Phase'),'ms',L('原帧','Source'),L('背景','Background')+' · m/s',L('校正前','Before')+' · mL/s',L('校正后','After')+' · mL/s'],a.order.map((v,j)=>[j+1,F(a.rr_ms*j/a.order.length,2),v,F(a.bg_m_s[v],5),Q(a.uncorrected[j]),Q(a.q[j])]),i)+
 hash(L('数值输入 JSON','Numeric input JSON'),a.numeric_json_sha256)+hash(L('本机导入文件','Local input file'),a.source_sha256);
 return wrap(L('MRI 截面测流','Flow MRI section'),a,sub,content,[L('复核截面与动脉长轴、通道方向及时间基准。','Verify section orientation, encoding direction and time base.'),L('检查测量区、背景校正、速度混叠和阈值变化。','Inspect the ROI, background correction, velocity aliasing and threshold sensitivity.')])
}
