import {$,$$,D,S,F,L,I,num,ea,avg,data,flag,group,btn,cardTitle,stat,checkRow,canvas,parseArray,csv,link,rec} from './core.js';
import {chart,player,tick} from './plots.js';
const ui=S.meter??={k:'80',mask:'50',background:'yes',position:'corrected',trace:'volume'};
const dataNow=()=>D.meter.acquisitions[ui.k];
export const meterTrace=(item,mt,background)=>item.series[background==='yes'?mt:mt==='50'?'raw':'raw'+mt];
export const traceMetrics=(q,base,nominal)=>{
 const v=avg(q),delta=100*(v/nominal-1),peak=q.indexOf(Math.max(...q));
 const normalized=q.map(x=>x/v),target=base.map(x=>x/avg(base));
 let best=Infinity,shift=0;
 for(let h=-10;h<10;h++){
  let d=Math.sqrt(avg(target.map((x,i)=>(x-normalized[(i+h+20)%20])**2)));
  if(d<best){shift=h;best=d}
 }
 return {v,peak,delta,best,shift,transformed:normalized.map((x,i)=>normalized[(i+shift+20)%20])}
};
const series=()=>meterTrace(dataNow(),ui.mask,ui.background);
const source=k=>k==='17'?'E1 · 80':k==='80'?'E2 · 80':'E2 · 120';
const scale=()=>traceMetrics(series(),D.meter.acquisitions['17'].series['50'],D.meter.nominal);
const fmt=(n,k=3)=>F(n,k);
export async function setup(){
 await Promise.all([data('meter','metrology/summary.json'),data('meterX','metrology/projection.json')]);
 const args=new URLSearchParams(location.hash.split('?')[1]||'');
 if(args.has('scan')){
  if(['17','80','120'].includes(args.get('scan')))ui.k=args.get('scan');
  if(['40','50','60'].includes(args.get('mask')))ui.mask=args.get('mask');
  if(['yes','no'].includes(args.get('bg')))ui.background=args.get('bg');
  ui.trace='volume';history.replaceState(null,'','#bench?meter')
 }
 S.t=num(S.t,0,19)
}
function down(k,t){
 return `<a href="./data/metrology/${k}" download class="btn text">${I('download',15)}${t}</a>`
}
function alternate(){
 const q=series(),d=dataNow();
 const other=ui.k==='17'?d.series.raw:d.series.outlets;
 return ui.trace==='shape'?[D.meter.acquisitions['17'].series['50'].map(x=>x/D.meter.acquisitions['17'].means['50']),scale().transformed]:[q,other]
}
function bar(){
 const m=scale(),d=dataNow(),raw=ui.background==='no';
 let other=ui.k==='17'?L('该扫描只核对了入口。','Only the inlet was assessed in this scan.'):L('四个出口沿用固定的分割和背景校正。','All four outlets use the original segmentation and background correction.');
 return `<section class="card pad meterdata">
 ${cardTitle('activity',L('入口流量','Inlet flux'),flag('VENC '+d.venc+' cm/s','info'))}
 <div class="pairnow"><div><span>${L('周期均值','Cycle mean')}</span><strong>${F(m.v,3)}</strong><small>mL/s</small></div>
 <div><span>${L('相对公开设定值','Relative to nominal')}</span><strong>${F(m.delta,2)}%</strong><small>4.5 mL/s</small></div></div>
 <div class="spread meterset"><span>${L('分割阈值','Mask threshold')}</span>${group('mc-mask',['40','50','60'].map(k=>[k,k+'%']),ui.mask,L('分割阈值','Mask threshold'),'small')}</div>
 <div class="spread meterset"><span>${L('静态凝胶背景','Gel background')}</span>${group('mc-background',[['yes',L('校正','Subtract')],['no',L('保留','Keep')]],ui.background,L('背景校正','Background correction'),'small')}</div>
 <div class="meterread">${checkRow('info',L('入口样本','Inlet samples'),L('9 截面 × 20 时相','9 planes × 20 phases'),L('同一管段的截面具有空间相关性。','Adjacent sections within a tube are correlated.'))}
 ${checkRow('info',L('峰值延迟','Peak delay'),m.peak*40+' ms',L('由原始触发时刻计时。','Measured from the recorded trigger.'))}
 ${ui.k==='17'?checkRow('info',L('未校正的均值','Uncorrected mean'),F(avg(meterTrace(d,ui.mask,'no')),3)+' mL/s',other):checkRow('info',L('周期平均通量差','Cycle-average mismatch'),F(100*Math.abs(m.v-d.means.outlets)/m.v,2)+'%',other)}
 </div>
 <div class="meterbase">${btn('mc-reset',L('恢复默认','Restore defaults'),'rotate-ccw','text')}${btn('mc-csv',L('导出当前设置','Export current run'),'download','primary')}</div></section>`
}
export function shell(){
 const z=dataNow(),s=scale(),views=[['volume',L('流量','Flow')],['shape',L('对齐形状','Aligned shape')]];
 const prior=ui.k!=='17';
 return `<div class="meter">
 <div class="spread"><div class="pairhint">${L('独立测流核对 · 未置入器械的颈内动脉实体体模','Separate measurement check · untreated ICA phantom')}</div>
 ${group('mc-k',['17','80','120'].map(k=>[k,source(k)]),ui.k,L('扫描','Scan'))}</div>
 <div class="grid flow-grid gap"><section class="card flowblock"><div class="viewbar"><div class="row">${flag('E'+z.setup+' / '+L('序列 ','Series ')+z.id,'info')}<span class="pairhint">${L('幅值最大强度投影','Magnitude projection')}</span></div>
 ${group('mc-trace',views,ui.trace,L('波形视图','Trace view'),'small')}</div>
 <div class="meterimg"><canvas id="meterpic" role="img" aria-label="${L('测流面在体模中的位置','Meter locations in the phantom')}"></canvas><div class="timelabel"></div></div>
 <div class="metercaption"><span><i></i>${L('入口截面组','Inlet planes')}</span>
 ${prior?`<span><i></i>${L('误选的出口支路','Initially selected outlet')} · ${F(z.means.first_plane,2)} mL/s</span>`:''}</div>
 ${player(20).replace(L('入口流量','Inlet flow'),ui.trace==='shape'?L('归一化流量','Relative flow'):L('实测流量','Measured flux')).replace('<small>mL/s</small>',ui.trace==='shape'?'<small>Q / Q̄</small>':'<small>mL/s</small>')}
 </section>${bar()}</div>
 <div class="pairwarn">${I('info',16)}<span>${ui.trace==='shape'?L('按各自均值归一化，整数帧循环移动，使曲线与 E1 的默认曲线均方根差最小。移动量为 ','Curves are normalized by their own means and shifted cyclically to minimize RMS distance to the default E1 trace. The argument offset is ')+(s.shift*40)+' ms · RMS '+F(s.best,4)+L('。此操作只比较形状，不改变实际测流。',' · shape comparison only.'):L('E1 和 E2 是同一体模设计的不同实验。底图是周期平均幅值的投影，波形显示动态流量。4.5 mL/s 是论文中的设定值，缺少逐次同步的传感器曲线。','E1 and E2 use one phantom design. The image projects time-averaged magnitude, while the trace shows dynamic flux. The article reports a nominal 4.5 mL/s. Synchronized run-specific sensor traces are unavailable.')}</span></div>
 ${prior?branch():''}
 <section class="card pad gap content">
 ${cardTitle('file-text',L('入口定位复核','Verifying the inlet'))}
 <p>${L('实验 2 最初把沿图像 x 轴延伸的中央管段当作入口。检查其余管口后，三个沿 x 轴的管段均呈同号流量。另一正交投影显示出穿过图像底面的粗管。改按 z 轴积分这根管后，入口与四个其余管口的周期均值接近。初选管段与 X2 是同一支路的不同位置，不能重复计入。','In experiment 2 we initially selected the central limb along image x. All three x limbs had the same sign. The orthogonal projection revealed a large tube through the bottom of the stack. Integrating there along z brought mean inflow close to the total of the other four ports. The original location and X2 lie on the same limb and are counted only once.')}</p>
 <p>${L('管口重判属于事后检查，保留初选值。入口用局部暗壁至管腔信号范围的 40%、50% 或 60% 分割。背景校正取距截面中心 7.5–9.0 mm 的静态凝胶速度中位数。','The reassignment was post hoc. Original estimates remain available. Masks use 40%, 50% or 60% of local contrast. Correction subtracts the median stationary gel signal 7.5–9.0 mm from the center.')}</p>
 <div class="row">${link('https://doi.org/10.5281/zenodo.17183575','Pravdivtseva · Zenodo · CC BY 4.0')}${link('https://doi.org/10.1038/s43856-026-01413-z','Communications Medicine')}${link('./data/fig/'+L('zh','en')+'/S5Fig.pdf',L('图 S5','S5 Fig'))}</div>
 <div class="row gap-sm">${down('inlet.csv',L('初始读数','First pass'))}${down('tube_audit.csv',L('分支','Branches'))}${down('port_audit.csv',L('正交复核','Orthogonal check'))}${down('summary.json',L('全部波形','All traces'))}${down('geometry_audit.txt',L('重判记录','Correction record'))}</div>
 </section></div>`
}
function branch(){
 const z=dataNow();
 return `<section class="card pad gap">${cardTitle('git-branch',L('各管口的有符号流量','Signed port flux'),flag(L('事后定位','Post hoc localization'),'review'))}
 <div class="scroll"><table class="pairtable"><thead><tr>${[L('位置','Port'),L('入口','Inlet'),'X1','X2','X3','Z',L('出口合计','Outlet sum'),L('净流量','Net')].map(x=>'<th>'+x+'</th>').join('')}</tr></thead>
 <tbody id="mports"></tbody></table></div><p class="pairhint gap-sm">${L('单位为 mL/s。入口按所选设定复算。X1 流量很小，方向不稳。','Values in mL/s. Inflow follows your settings. Flow at X1 is small and its direction uncertain.')}</p></section>`
}

const bitmaps={};
function projection(){
 const r=canvas($('#meterpic'));if(!r)return;
 const {g,w,h}=r,x=D.meterX[ui.k],a=ui.k;
 if(!bitmaps[a]){
  const c=document.createElement('canvas');c.width=x.w;c.height=x.h;
  const t=c.getContext('2d'),image=t.createImageData(x.w,x.h);
  const px=parseArray(x.b,Uint8Array);
  for(let j=0;j<px.length;j++){
   const f=4*j,v=px[j]/255;
   image.data[f]=10+235*v;image.data[f+1]=23+227*v;image.data[f+2]=36+219*v;image.data[f+3]=255
  }
  t.putImageData(image,0,0);bitmaps[a]=c
 }
 const ratio=Math.min((w-16)/(x.w*x.px),(h-16)/(x.h*x.dy)),sw=x.w*x.px*ratio,sh=x.h*x.dy*ratio,X=(w-sw)/2,Y=(h-sh)/2;
 g.fillStyle='#0a1724';g.fillRect(0,0,w,h);g.drawImage(bitmaps[a],X,Y,sw,sh);
 g.lineWidth=1.7;
 for(let [list,col,horizontal] of [[x.origin,'#78c2ff',true],[x.prior,'#f7abc1',false]]){
  g.strokeStyle=col;
  for(let [a,b] of list){
   const u=X+sw*(a+.5)/x.w,v=Y+sh*(b+.5)/x.h,len=3.75*ratio;
   const dx=horizontal?len:0,dy=horizontal?0:len;
   g.beginPath();g.moveTo(u-dx,v-dy);g.lineTo(u+dx,v+dy);g.stroke()
  }
 }
 g.fillStyle='#fff';g.font='12px Arial,sans-serif';g.textAlign='center';g.fillText('10 mm',w-20-5*ratio,h-29);g.fillRect(w-20-10*ratio,h-21,10*ratio,2)
}
function dataTab(){
 const z=dataNow(),q=series();if(ui.k==='17')return q.map((a,i)=>[a,z.series.raw[i]]);
 return q.map((a,i)=>[a,...['x1','x2','x3','zsmall','outlets'].map(c=>z.series[c][i]),a-z.series.outlets[i]])
}
export function draw(){
 if(!$('#meterpic'))return;
 projection();
 const arr=alternate(),raw=ui.trace==='shape';
 tick(arr,raw?[L('参考 E1','E1 reference'),source(ui.k)]:[L('入口','Inlet'),ui.k==='17'?L('原始 50%','Raw 50%'):L('四个出口','Four outlets')],800,S.t);
 if(raw)$$('.meterimg .timelabel').forEach(el=>el.textContent=L('波形对齐','Shape alignment')+' · '+(40*S.t)+' ms');
 const a=dataTab(),p=$('#mports');if(!p)return;
 const mean=a[0].map((_,j)=>avg(a.map(r=>r[j])));
 p.innerHTML=[[S.t*40+' ms',...a[S.t].map(x=>fmt(x))],[L('全周期均值','Cycle mean'),...mean.map(x=>fmt(x))]].map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')
}
export async function action(k,v,api){
 if(k==='mc-csv'){
  const z=dataNow(),a=dataTab(),m=scale();
  const names=ui.k==='17'?['inlet','uncorrected_50']:['inlet','x1','x2','x3','zsmall','all_outlets','inlet_minus_outlets'];
  csv('PulseGuard-E'+z.setup+'-'+z.venc+'-mask'+ui.mask+'-BG'+ui.background+'.csv',[
   ['series','venc_cm_s','mask_pct','corrected','frame','delay_ms',...names.map(s=>s+'_ml_s'),'phase_shift_frames','normalized_shifted'],
   ...a.map((r,i)=>[z.id,z.venc,Number(ui.mask),ui.background,i,i*40,...r,m.shift,m.transformed[i]])]);return
 }
 if(k==='mc-reset')Object.assign(ui,{mask:'50',background:'yes',trace:'volume'});
 else if(k.startsWith('mc-'))ui[k.slice(3)]=v;
 else return;
 rec('measure',{scan:ui.k,mask:ui.mask,corrected:ui.background});
 await api.render()
}

