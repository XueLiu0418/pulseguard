import {$,D,S,L,F,I,ea,save,modal} from './core.js';
import {masthead} from './report_brand.js';
import {renderPaired} from './paired_glyph.js';
import {label,pairTitle,name,desc,signed,warn} from './paired_labels.js';
import {stabilityNote,qualityMessage} from './paired_degrees.js';
const styles=`*{box-sizing:border-box}body{font:15px/1.6 "Segoe UI","Microsoft YaHei",sans-serif;margin:auto;padding:40px 6%;color:#17243d;max-width:1280px}h1{line-height:1.23;font-size:clamp(24px,4vw,36px);margin:12px 0}h2{font-size:19px;margin:32px 0 10px}p,small{color:#455a72}header{border-bottom:2px solid #2e549e;padding-bottom:18px}header>b,a{color:#224db7}header>b{letter-spacing:.1em}table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums;white-space:nowrap;font-size:13px}th,td{text-align:right;padding:8px 10px;border-bottom:1px solid #dbe4f1}th:first-child,td:first-child{text-align:left}th{background:#edf3fc;color:#2f4877}article{overflow:auto}section{position:relative;margin:16px 0}.flip{display:inline-block;border:1px solid #d2dbe7;cursor:pointer;padding:4px 9px;margin:3px;border-radius:6px;font-size:14px}input{position:absolute;opacity:0}input:checked+label{background:#274bb9;color:white}input:focus-visible+label{outline:3px solid #1662ab}.frame{display:none;margin:14px 0;break-inside:avoid;border-radius:12px;border:1px solid #d6e0ee;overflow:hidden}.frame b,.frame p{margin:0;padding:8px 14px}.frame b{display:block;text-align:center}.cols{display:grid;grid-template-columns:1fr 1fr;background:#f4f8fc}.cols div{min-width:0}.velocity{border:1px solid #dfebf7;padding:5px 2px 13px;break-inside:avoid}.velocity span{display:block;text-align:center;font-size:13px;color:#334e6c;font-variant-numeric:tabular-nums}.velocity .direc{font:13px/1.7 Consolas,monospace;letter-spacing:-.25px;color:#102e53}.cols .velocity img{max-height:355px;object-fit:contain}.frame>p{background:#fff;color:#17243d}img{display:block;width:100%;height:auto}.mono{font:12px/1.6 Consolas,monospace;overflow-wrap:anywhere}footer{margin-top:24px;border-top:1px solid #cbd6e3;color:#596a83;padding-top:16px}.bar{display:inline-block;vertical-align:middle;background:linear-gradient(90deg,#193669 0%,#23569f 16%,#3389c3 34%,#7cc2e1 51%,#d7d9e6 65%,#de89a5 79%,#c94566 91%,#921a3d 100%);width:160px;height:6px;margin:0 9px;border-radius:4px}@media(max-width:580px){body{padding:20px 5%}.cols{grid-template-columns:1fr}}@media print{body{padding:0;font-size:11pt}.flip{display:none}.frame{break-inside:avoid}.cols{grid-template-columns:1fr 1fr}.cols .velocity img{max-height:54mm}.velocity span,.velocity .direc{font-size:7.6pt}.velocity{padding:0 0 6px}.frame b{font-size:9pt}article{overflow:visible}table{white-space:normal;font-size:8pt}td,th{padding:3px}h2{break-after:avoid}@page {size:A4;margin:14mm}}`;
const tbl=(heads,vals)=>`<article><table><thead><tr>${heads.map(a=>'<th>'+a+'</th>').join('')}</tr></thead><tbody>${vals.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')}</tbody></table></article>`;
import {marginReport} from './margin_view.js';
export async function report({g,m,q,c,online},file,notice,all=false){
 const title=pairTitle(c.id)+' · '+name(c.id)+' · '+label(c.job),page=S.page,lang=S.en,phase=S.t;
 modal(L('生成离线配对报告','Building offline comparison'),`<p id="pair-progress">0 / ${g.t}</p><p class="pairinfo">${L('正在逐帧生成速度图。关闭窗口可取消。','Rendering velocity maps at each phase. Close this dialog to cancel.')}</p>`);
 const elem=$('#pair-progress'),canvas=document.createElement('canvas');
 canvas.style.cssText='position:fixed;top:0;left:-2500px;width:520px;height:340px;visibility:hidden;max-width:none';document.body.append(canvas);
 const check=()=>S.page===page&&S.en===lang&&elem.isConnected&&$('#dialog')?.open;
 const which=all?m.arms.slice():[c.arm],imgs=[],headers=['4D Flow MRI',...which.map(k=>(online?'COMSOL':'CFD')+' · '+label(k))];
 const comparison=all?L('全部入口','All inflows'):label(c.arm);
 const mode=c.mode==='error'?'vectors':c.mode;
 try{
  const cam=online?'pair'+c.id:'pairLocal';
  for(let t=0;t<g.t;t++){
   if(!check())return;
   const frames=[],dark=S.dark;
   try{
    S.dark=false;
    for(let j=0;j<headers.length;j++){
     renderPaired(canvas,g,m,q,{mode,key:j?which[j-1]:c.arm,obj:cam,id:c.id,limit:c.scale,focus:c.focus,slice:c.slice},j>0,t);
     frames.push(canvas.toDataURL('image/png'))
    }
   }finally{S.dark=dark}
   imgs.push(frames);elem.textContent=(t+1)+' / '+g.t;
   await new Promise(r=>setTimeout(r,0))
  }
  if(!check())return;
  const tLab=L('时相','Phase'),aLab=L('角度','Angle'),gLab=L('截面向内流量','Inward flux'),iLab=L('入口','Inflow');
  const rLab=L('矢量 RMSE','Vector RMSE');
  const at=i=>F(i/g.t*100,g.t===20?0:1)+'%';
  const select=imgs.map((_,i)=>`<input type="radio" name="time" id="s${i}" ${i===phase?'checked':''}><label class="flip" for="s${i}">${at(i)}</label>`).join('');
   const direction=v=>v?v.map(x=>F(x,4)).join(' / '):'—';
   const frames=imgs.map((v,i)=>{
    const row=q.frames[i];
    const fields=v.map((s,j)=>{
      const item=j?row[which[j-1]]:null,vec=j?item.axis:row.reference_axis;
      const flow=j?item.qin_ml_s:row.reference_qin_ml_s;
      return `<div class="velocity"><b>${headers[j]}</b><img src="${s}" alt="${ea(headers[j])} ${at(i)}">
        <span class="direc">X / Y / Z　${direction(vec)}</span>
        <span>Q+ ${F(flow,3)} mL/s</span>
        <span>${j?'RMSE '+F(item.rmse_mm_s,2)+' mm/s · '+aLab+' '+(row.common_angle?F(item.angle_deg,2)+'°':'—'):L('实测参照','MRI reference')}</span>
      </div>`
    }).join('');
    return `<div class="frame f${i}"><p><strong>${tLab} ${i+1} / ${g.t}　 ·　${at(i)}</strong>　 MRI ${F(g.period*1000*i/g.t,1)} ms　 CFD ${F(m.period*1000*i/g.t,1)} ms</p><div class="cols">${fields}</div></div>`
   }).join('');
  const summary=tbl([iLab,rLab+' (mm/s)','NRMSE (%)',L('速率偏差','Speed bias')+' (mm/s)',L('平均夹角','Mean angle')+' (°)',L('截面峰值','Section peak')+' (°)',L('入口峰值','Inlet peak')+' (°)'],m.arms.map(k=>{
   const a=q.models[k];return [label(k),F(a.rmse_mm_s,4),F(a.nrmse_pct,3),F(a.speed_bias_mm_s,4),F(a.mean_angle_deg,3),F(a.angle_at_neck_peak_deg,3),F(a.angle_at_inlet_peak_deg,3)]
  }));
  const details=tbl([tLab,'MRI (ms)','CFD (ms)',iLab+' MRI',iLab+' CFD','RMSE (mm/s)',aLab+' (°)','Q+ MRI','Q+ CFD'],q.frames.map((p,i)=>[at(i),F(g.period*1000*p.phase,2),F(m.period*1000*p.phase,2),F(g.raw[i],4),F(m.waves[c.arm][i],4),F(p[c.arm].rmse_mm_s,4),F(p.common_angle?p[c.arm].angle_deg:null,3),F(p.reference_qin_ml_s,4),F(p[c.arm].qin_ml_s,4)]));
  const qc=online?tbl([iLab,L('最大端口差','Max port mismatch')+' (%)',L('最大入口差','Max inlet error')+' (%)',L('相邻周期差','Beat change')+' (%)',L('有符号壁面通量','Signed wall flux')+' (%)'],m.arms.map(k=>{
   const a=m.qc[k];return [label(k),F(a.max_mass_pct,5),F(a.max_inlet_pct,5),F(a.cycle_difference_pct,6),signed(a.wall?.wall_net_pct,5)]
  })):'';
  const doc=`<!doctype html><html lang="${L('zh-CN','en')}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'"><title>PulseGuard · ${title}</title><style>${styles}${imgs.map((_,i)=>'#s'+i+':checked~.f'+i+'{display:block}').join('')}</style></head>
 <body><header><b>${masthead}　 /　 4D FLOW MRI</b><h1>${title}</h1><div>${label(c.view)}　 ·　 ${comparison}　 ·　 ${label(mode)}${c.slice<0||mode==='section'?'':L(' · 显示层 +',' · Slice +')+(c.slice-q.cut)}</div></header>
 <p>${notice}</p><h2>${L('全周期对照','Full-cycle comparison')}</h2>${summary}
 <p>${desc(c.view)} ${L('瘤腔体素','Sac voxels')} ${q.n_sac} · ${L('截面像素','Section pixels')} ${q.n_neck} · ${L('有效夹角时相','Valid phases for angle')} ${q.common_angles}/${g.t} · ${L('最小间距','Minimum separation')} ${F(g.gap,2)} mm.</p>
 <h2>${L('选择时相','Choose a phase')}</h2>
 <p>${L('XYZ 为数据网格坐标系下的三维射流单位方向。它由整个测量截面的正向通量加权，无有效方向时显示横线。速度图随视角和选层改变，数值取完整评分区域。','XYZ is the unit jet direction in the data grid, weighted by positive flux across the entire section. A dash marks an undefined direction. Camera and slice affect the image only. Values use the entire evaluation region.')}</p>
  <section>${select}${frames}</section>
 <p>${L('速度','Speed')}　0<i class="bar"></i>${F(c.scale,2)} m/s　 · 　${L('颜色在上限饱和。','Colors saturate at the upper limit.')}</p>
 <h2>${label(c.arm)}　 / 　${L('逐相指标','Phase measurements')}</h2>${details}
 <p>${L('入口和 Q+ 的单位为 mL/s。Q+ 表示几何截面内的正向流量。角度只包含三维方向共同有效的时相。','Inflow and Q+ are in mL/s. Q+ denotes positive inward flux through the geometric section. Angles are shown for phases with valid 3D directions across arms.')}</p>
 ${marginReport({g,m,q,c,online})}
 <h2>${L('网格与数值设置','Mesh and numerical settings')}</h2>
 <p>${m.elements.toLocaleString('en-US')} ${L('个四面体','tetrahedra')}　 ·　P${m.order}　 ·　 Δt ${F(m.period*1000/m.steps,4)} ms　 ·　${m.beats} ${L('周期','beats')}</p>${qc}
 ${online?`<p>${ea(qualityMessage(m))}</p><p>${ea(stabilityNote(c.id,c.view))}</p>`:''}
 <p class="mono">Grid SHA-256　${ea(g.grid)}</p>
 ${online?`<p class="mono">${c.job==='extended'?'Post-outcome protocol SHA-256　'+ea(D.paired.exploratory.plan):'Four-beat predictions SHA-256　'+ea(D.paired.predictions)}<br>Run SHA-256　${ea(m.fields_sha)}</p><p>Brindise et al. · <a href="https://doi.org/10.4231/C6DE-N845">10.4231/C6DE-N845</a>　Zhang et al. · <a href="https://doi.org/10.4231/FB9P-5991">10.4231/FB9P-5991</a></p>`:''}
 <footer>PulseGuard　 ·　${warn()}</footer></body></html>`;
  save(file+(all?'-all-MRI.html':'-MRI.html'),doc,'text/html;charset=utf-8');$('#dialog').close()
 }finally{canvas.remove()}
}

