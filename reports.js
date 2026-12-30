import {caseName,note,pretty} from './study.js';
import {$,$$,S,D,L,F,ea,maxi,avg,cases,link,flag,btn,active,runLabel,segTitle,inletTitle,modal,save,rec,data} from './core.js';
import {part,phases,dataset} from './flow.js';
import {renderScene,gradient} from './viewer.js';
import {digest} from './language.js';
let last;
import {masthead} from './report_brand.js';
const h=(s,n=2)=>`<h${n}>${s}</h${n}>`;
const tab=(names,rows,at=-1)=>`<div class="rscroll"><table><thead><tr>${names.map(n=>'<th>'+n+'</th>').join('')}</tr></thead><tbody>${rows.map((r,i)=>`<tr ${i===at?'class="rh"':''}>${r.map(n=>'<td>'+n+'</td>').join('')}</tr>`).join('')}</tbody></table></div>`;
const chem=`.summarypg{color:#14213d;font:14px/1.55 'Segoe UI','Microsoft YaHei',sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact;background:white;overflow-wrap:anywhere;padding:20px;border-radius:8px}
.summarypg *{box-sizing:border-box}.summarypg h1,.summarypg h2,.summarypg h3,.summarypg p{font-weight:400;letter-spacing:normal;margin:0;color:#182742}
.summarypg h1{font-size:26px;font-weight:600;margin:11px 0 4px}.summarypg h2{font-size:17px;font-weight:650;margin:18px 0 7px}.summarypg h3{font-size:14px;font-weight:600;margin:9px 0 5px}.summarypg p{font-size:13px;line-height:1.65;margin-bottom:8px}
.summarypg .labelpg{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;color:#154f98;font-weight:650;border-bottom:2px solid #154f98;padding-bottom:9px;font-size:12px}
.summarypg .alertpg{padding:11px 15px;background:#faeff3;color:#893653;border-left:3px solid #bd5170;margin:12px 0}
.summarypg table{border-collapse:collapse;width:100%;font-size:12px;line-height:1.25;margin:5px 0 8px;color:#17243c}
.summarypg th,.summarypg td{padding:6px 6px;text-align:right;white-space:nowrap;border:0;border-bottom:1px solid #e0e6ef;font-size:inherit;line-height:1.3;background:white;color:#17243c}
.summarypg th{background:#edf2f9;font-weight:600;white-space:normal}.summarypg th:first-child,.summarypg td:first-child{text-align:left}
.summarypg tr.rh td{background:#edf3fc;color:#174f8a}.summarypg .rscroll{overflow:auto}
.summarypg .rpair{display:grid;grid-template-columns:1fr 1fr;gap:8px;break-inside:avoid}
.summarypg .relem{display:grid;text-align:center;font-size:12px;font-weight:600;padding:8px 0 5px;background:#eff5fc;border-radius:6px;min-width:0}
.summarypg img{width:100%}.summarypg .rscale{width:66%;margin:6px auto;display:flex;justify-content:space-between;align-items:center;gap:8px;color:#3c4c68;font-size:11px}.summarypg .rscale i{flex:1;display:block;height:6px;border-radius:3px}
.summarypg .footpg{margin-top:12px;padding-top:9px;border-top:1px solid #ccd3df;color:#465b76;font-size:11px}.summarypg .footpg a{color:#2750a7}.summarypg .footpg code{overflow-wrap:anywhere;word-break:break-all;font-size:10px}
.summarypg .remark{white-space:pre-wrap}
@page{size:A4 portrait;margin:15mm}
@media print{.summarypg{padding:0;font-size:10pt}.summarypg h1{font-size:17pt}.summarypg h2{font-size:12pt;margin:4mm 0 2mm;break-after:avoid}.summarypg p{font-size:9.5pt;line-height:1.5}.summarypg table{font-size:8pt;break-inside:avoid}.summarypg td,.summarypg th{padding:4px 3px}.summarypg td{white-space:normal}.summarypg .rscroll{overflow:visible}.summarypg .rpair{max-width:160mm;margin:auto}.summarypg .pagepg{break-before:page}.summarypg .footpg{break-inside:avoid}}
`;
async function prepare(){
 const run=active(),df=dataset(),it=S.t,s=S.seg,order=run.order,en=S.en;
 const files=cases.map(k=>run.code+'_'+k);const p=await Promise.all(files.map(k=>data(k)));
 if(S.page!=='flow'||active().code!==run.code||en!==S.en)return;
 const hash=await digest(new TextEncoder().encode(JSON.stringify(df)));
 const images=[],node=document.createElement('canvas');node.style.cssText='isolation:isolate;position:fixed;left:-3000px;top:0;width:540px;height:308px;visibility:hidden;max-width:none';
 document.body.append(node);
 const dark=S.dark,dual=S.dual;
 try{
  S.dark=false;S.dual=false;
  for(let j=0;j<2;j++){
    renderScene(node,{obj:'mca',mode:'section',raw:D[run.shape],trace:p[j],limit:1.2,it,jet:df[cases[j]][s].jet[it],seg:s,labels:true,inlet:j});
    images.push(node.toDataURL('image/png'))
  }
 }finally{node.remove();S.dark=dark;S.dual=dual}
 return {cam:structuredClone(S.cam.mca),run,hash,images,en,at:new Date().toISOString(),id:'sub-'+run.id,phase:it,seg:s,order,df}
}
function printable(z){
 const {run,df,seg:s,phase:it,images,at,hash}=z,ang=df.angles[s],peak=maxi(ang),x=df.topology[s];
 const area=F(x.area_mm2,2),avgA=F(avg(ang),3),tilt=F(ang[peak],3);
 const top=note(s,run);
 const names=[inletTitle(0),inletTitle(1)],per=[0,1].map(i=>df[cases[i]]);
 const table1=tab([L('工况','Condition'),L('入口','Inlet')+' mL/s',L('流入','In')+' mL/s',L('流出','Out')+' mL/s',L('净流比','Residual'),L('射流矢量','Jet vector')+' m/s'],per.map((r,i)=>[names[i],F(r.q[it][0],3),F(r[s].qin[it],3),F(r[s].qout[it],3),F(r[s].fraction[it])+'%','['+r[s].jet[it].map(x=>F(x,3)).join(', ')+']']));
 const table2=tab([L('工况','Condition'),L('进出口最大差','Peak port mismatch'),L('周期首尾差','Endpoint mismatch'),L('平均净流比','Mean residual'),L('最大净流比','Peak residual')],per.map((r,i)=>[names[i],F(Math.max(...r.mass_pct),3)+'%',F(r.periodic_pct,3)+'%',F(r[s].mean_fraction,3)+'%',F(r[s].max_fraction,3)+'%']));
 const fn=L('通用','Generic'),sn=L('外部 MRI','Donor MRI');
 const table3=tab([L('相位','Phase'),L('时间','Time')+' ms',fn+' Q₊',sn+' Q₊',fn+' R %',sn+' R %',L('夹角','Angle')+' °'],
  ang.map((v,i)=>[i*5+'%',F(i*44.8,1),...per.map(r=>F(r[s].qin[i],4)),...per.map(r=>F(r[s].fraction[i],3)),F(v,3)]),it);
 const flags=[];
 for(let [i,r] of per.entries()){
  const a=[];
  if(Math.max(...r.mass_pct)>1)a.push(L('进出口','Port mismatch'));
  if(r.periodic_pct>1)a.push(L('周期首尾','Cycle endpoints'));
  if(r[s].max_fraction>5)a.push(L('截面净流比','Section residual'));
  if(a.length)flags.push(names[i]+'　'+a.join(' / '))
 }
 const disclaimer=L('几何来自 ds005096，入口波形来自 ds006212 的另一名受试者。该比较反映工况差异，不能证明患者预测准确性。','Anatomy and the transferred trace come from different participants in ds005096 and ds006212. The comparison measures scenario differences. It cannot establish patient prediction accuracy.');
 return `<article class="summarypg">
 <div class="labelpg"><span>${masthead}　/　${L('血流研究','FLOW RESEARCH')}</span><span>${caseName(run)}　·　${L('仅供科研复核','RESEARCH ONLY')}</span></div>
 ${h(L('大脑中动脉血流复核单','Middle cerebral artery flow audit'),1)}
 <p>COMSOL 6.2　·　${runLabel()}　·　${segTitle(s)}　·　${area} mm²</p>
 <p class="alertpg">${disclaimer}</p>
 ${h(L('时相对照','Phase comparison')+'　'+it*5+'%　/　'+F(it*44.8,1)+' ms')}
 <div class="rpair">${images.map((im,i)=>`<div class="relem">${names[i]}<img alt="${names[i]}" src="${im}"></div>`).join('')}</div>
 <div class="rscale">0<i style="background:${gradient}"></i>1.2 m/s</div>
 <p>${L('蓝色轮廓为截面，箭头表示三维射流方向的投影。流线为单一时相的瞬时流线。','Blue outlines mark the section. The arrow projects the 3D jet direction. Streamlines represent one instant.')}</p>
 ${table1}
 <p><b>${L('平均夹角','Mean angle')} ${avgA}°　·　${L('最大夹角','Peak angle')} ${tilt}°　/　${peak*5}%</b></p>
 ${h(L('独立数值检查','Independent numerical checks'))}${table2}<p>${top}</p>
 <p><b>ds006212 · ${run.trace}</b>　${L('896 ms 是统一的建模周期。公开元数据无法核实每位受试者的 RR 间期。','The 896-ms cycle is imposed. The public sidecars do not establish individual RR intervals.')}</p>
 <p>${L('内部复核条件为端口差和周期首尾差大于 1%，或最大净流比大于 5%。这些阈值未经临床验证。','Review triggers are a port or endpoint mismatch above 1% or a peak residual above 5%. These are internal research settings.')} ${flags.length?L('触发项','Triggered checks')+'　'+flags.join(' · '):L('未触发数值阈值。','No numerical trigger.')}</p>
 <div class="pagepg"></div>
 <div class="labelpg"><span>${caseName(run)}　/　${segTitle(s)}</span><span>${L('最后一个计算周期','FINAL COMPUTED CYCLE')}　·　896 ms</span></div>
 ${h(L('逐时相结果','Phase-resolved results'))}
 <p>${L('Q₊ 为正向流入量，单位 mL/s。R 为流入与流出之差的绝对值除以流入量。夹角由两组三维流入加权速度计算。','Q₊ denotes inward flow in mL/s. R equals the absolute difference of inward and outward flow divided by inward flow. Angles compare the 3D inflow-weighted velocity vectors.')}</p>
 ${table3}
 ${h(L('建模与复核范围','Model and scope'))}
 <p>${L(''+pretty(run.tets)+' 个直边四面体，刚性壁，无滑移。流体密度 1,060 kg/m³，动力黏度 3.5 mPa·s。'+run.outlets+' 个出口均为零表压。通用波形取自 AneuG-Flow，外部波形根据右侧 M1 的 12 相测流生成，侧别可能不同。',''+pretty(run.tets)+' straight tetrahedra with rigid no-slip walls. Newtonian density 1,060 kg/m³ and dynamic viscosity 3.5 mPa·s. All '+run.outlets+' outlets have zero gauge pressure. AneuG-Flow supplies the generic trace. Right M1 flow uses 12 phases. The transfer may be contralateral.')}</p>
 <p>${L('须核对分割、切面、出口设置、流向与配对情况。不可用于诊断或治疗。','Check labels, section position, outlet assumptions, flow direction and pairing. No diagnostic or therapeutic use.')}</p>
 <div class="footpg"><span>OpenNeuro <a href="https://doi.org/10.18112/openneuro.ds005096.v1.0.3">ds005096</a> · <a href="https://doi.org/10.18112/openneuro.ds006212.v1.0.3">ds006212</a>　/　<a href="https://huggingface.co/datasets/whding123/AneuG-Flow">Ding et al. · AneuG-Flow</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> ${L('缩放与拟合','scaled and fitted')}</span>
 <br>${L('网格','Mesh')} SHA-256 <code>${df.mesh_sha256}</code><br>UTC ${at}　·　${L('指标 JSON','Metrics JSON')} SHA-256<br><code>${hash}</code></div></article>`
}
function finish(z){
 const doc=`<!DOCTYPE html><html lang="${z.en?'en':'zh-CN'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><title>PulseGuard / ${caseName(z.run)}</title><style>body{margin:0 auto;max-width:940px}${chem}</style></head><body>${z.report}</body></html>`;
 return doc
}
export async function run(k){
 if(k==='report'){
  const z=await prepare();if(!z)return;
  z.report=printable(z);last=z;
  modal(L('科研复核单','Research review'),`<style>${chem}</style><div class="spread pgexports"><span class="fine">${L('HTML 包含双入口 20 帧、逐相数据与离线核对表。','HTML includes both inlets, 20 paired frames and an offline checklist.')}</span>
  <div class="row">${btn('export-metrics','JSON','file-json','tiny')}${btn('export-view','HTML','download','tiny')}${btn('export-print',L('打印 / PDF','Print / PDF'),'printer','primary')}</div></div>${z.report}`,true);
  rec('review',{run:z.run.code,seg:z.seg,phase:z.phase,sha256:z.hash});return
 }
 const z=last;if(!z)return;const name='PulseGuard-'+z.id+'-'+z.run.code+'-'+z.seg+'-'+(z.en?'EN':'ZH');
 if(k==='export-metrics')save(name+'.json',JSON.stringify({id:z.id,run:z.run,clinical:false,unpaired:true,phase_pct:z.phase*5,section:z.seg,sha256_compact_metrics:z.hash,metrics:z.df},null,2));
 if(k==='export-view'){
   const el=$('[data-act="export-view"]');if(!el||el.disabled)return;
   const content=el.innerHTML;el.disabled=true;
   try{
     const {standalone}=await import('./portable.js');
     save(name+'.html',await standalone(z,chem,n=>{el.textContent=n+' / 20'}),'text/html;charset=utf-8');
   }finally{el.innerHTML=content;el.disabled=false}
 }
 if(k==='export-print'){
  $('#dialog').close();const p=$('#print');p.innerHTML='<style>'+chem+'</style>'+z.report;
  await Promise.all($$('img',p).map(el=>el.decode()));window.print()
 }
}
window.addEventListener('afterprint',()=>{$('#print').innerHTML=''})

