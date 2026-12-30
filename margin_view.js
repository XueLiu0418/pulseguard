import {$,L,I,F,ea,btn,cardTitle,csv} from './core.js';
import {label} from './paired_labels.js';
import {margins,marginModes as modes} from './margin_calc.js';
const state={pair:null,mode:modes[0],pct:100};
export function selectMargin(key,mode){
 state.pair=key;state.mode=modes.includes(mode)?mode:modes[0];state.pct=100
}
const code=k=>({unrestricted:L('逐点变化','Any vector field'),phase_uniform:L('每相统一偏移','One offset per phase'),constant:L('全程固定偏移','One fixed offset')})[k];
const fixed=(v,k=3)=>v==null?'—':Math.abs(v)>0&&(Math.abs(v)<10**-k||Math.abs(v)>99999)?v.toExponential(2):F(v,k);
const ttl=(a,b)=>label(a)+' − '+label(b);
const threshold=(r,m)=>r[m+'_tie_mm_s'];
const explain=()=>L('固定预测和评价区域，沿最能改变排名的方向调整 MRI 参考值。这里的扰动是假设值，未估计扫描误差，也不会写回数据。','Keep the predictions and evaluation region fixed. Perturb the MRI reference along the direction that changes the ordering most efficiently. This is a hypothetical change. It does not estimate scanner error or edit the data.');
function graph(p,mode,frac){
 const c=p.curve[mode],v=c(frac),x=f=>59+200*f;
 const pts=Array.from({length:101},(_,j)=>[j/50,c(j/50).gap]),max=Math.max(...pts.map(k=>Math.abs(k[1])),1e-10);
 const y=value=>89-65*value/max;
 const tip=ttl(p.a,p.b)+' · '+L('矢量 RMSE 差','Vector RMSE difference')+' (mm/s)';
 return `<div class="spread"><b>${tip}</b><strong>${fixed(v.gap,4)}</strong></div>
 <svg class="pg-m-curve" viewBox="0 0 488 198" role="img" aria-label="${ea(tip+' · '+fixed(v.gap))}">
 <rect fill="var(--dim)" x="59" y="12" width="400" height="154" rx="4"/>
 ${[max,0,-max].map(h=>`<path d="M59 ${y(h)}H459" stroke="${h===0?'var(--muted)':'var(--line)'}" stroke-dasharray="${h===0?'0':'3 4'}"/>
 <text x="54" y="${y(h)+4}" text-anchor="end">${fixed(h,2)}</text>`).join('')}
 ${[0,.5,1,1.5,2].map(h=>`<text x="${x(h)}" y="187" text-anchor="middle">${Math.round(h*100)}%</text>`).join('')}
 <path d="M259 12V166" stroke="var(--muted)" stroke-dasharray="3 4"/>
 <path fill="none" stroke="var(--brand)" stroke-width="2.6" d="M${pts.map(([a,b])=>x(a)+','+y(b)).join(' L')}"/>
 <path d="M${x(frac)} 12V166" stroke="var(--teal)" stroke-width="1.5"/>
 <circle cx="${x(frac)}" cy="${y(v.gap)}" r="5" fill="var(--teal)" stroke="var(--card)" stroke-width="2"/>
 </svg>
 <div class="pg-m-values">${[[label(p.a),v.first],[label(p.b),v.second],[L('施加的变化','Change applied'),v.change]].map(([a,b])=>`<div><span>${a}</span><b>${fixed(b,3)}</b> mm/s</div>`).join('')}</div>
 <div class="fine">${frac===1?L('两组矢量误差打平。','The two vector errors are equal.'):L(label(v.gap<0?p.a:p.b)+'的误差更小。',label(v.gap<0?p.a:p.b)+' has the smaller error.')}</div>`
}
function choose(ctx){
 const pairs=margins(ctx.g,ctx.q);
 return [pairs,pairs.find(a=>a.row.contrast===state.pair)||pairs.find(a=>a.row.contrast==='measured_minus_generic')||pairs[0]]
}
export function marginPage(ctx){
 const [pairs,p]=choose(ctx),m=state.mode,r=p.row,rho=threshold(r,m);
 const no=rho==null||r.numerical_tie;
 return `<div class="margin-block">
 <div class="spread gap">${cardTitle('activity',L('参考值变化多少会改变排名？','How much would change the ranking?'))}
 <div class="row"><select id="mg-pair" aria-label="${L('误差比较','Compare errors')}">${pairs.map(v=>`<option value="${v.row.contrast}" ${v===p?'selected':''}>${ttl(v.a,v.b)}</option>`).join('')}</select>
 ${btn('pa-margin-csv',L('全部对比','All contrasts')+' · CSV','download','tiny')}</div></div>
 <p class="fine">${explain()}</p>
 <div class="pg-m-layout"><div>
 <div class="spread gap-sm"><b>${L('打平所需的最小变化','Smallest change for a tie')}</b><span class="fine">RMS · mm/s</span></div>
 <div class="pg-m-modes" role="group" aria-label="${L('变化类型','Perturbation type')}">${modes.map(k=>`<button type="button" data-act="pa-margin-class" aria-pressed="${k===m}" data-v="${k}"><span>${code(k)}</span><b>${threshold(r,k)==null?L('无法打平','No finite tie'):fixed(threshold(r,k))}</b></button>`).join('')}</div>
 <div class="fine gap-sm">${r.unrestricted_tie_pct==null?L('逐点扰动也无法打平。','No finite change produces a tie.'):L('允许逐点变化时，阈值为实测矢量均方根的 ','The unrestricted threshold is ')+fixed(r.unrestricted_tie_pct)+'%'+L('。',' of the measured vector RMS.')}</div>
 <p class="callout gap-sm">${r.mean_axis_rotation_lower_deg==null?L('没有共同有效的射流方向。','No common valid jet frames.'):L('若保留相同的有效时相，射流角误差要打平，MRI 方向平均至少需转动 ','For equal angular error on the same valid frames, the MRI axis must turn by at least ')+fixed(r.mean_axis_rotation_lower_deg)+'°'+L('。这只是下界。',' on average. This lower bound need not be attainable.')}</p>
 </div>
 <div class="pg-m-chart">${no?`<div class="callout">${r.numerical_tie?L('两组当前误差已在浮点精度内打平。','The errors already coincide within numerical precision.'):L('此类变化无法令两组误差打平。可切换到更宽松的变化类型。','No perturbation of this type gives equal errors. Select a less restricted change.')}</div>`:`<div id="mg-chart">${graph(p,m,state.pct/100)}</div>
 <label class="spread fine gap-sm" for="mg-change">${L('变化幅度占打平阈值的比例','Change as a percentage of the tie threshold')}<b id="mg-pct">${state.pct}%</b></label>
 <input id="mg-change" type="range" min="0" max="200" step="1" value="${state.pct}">
 <div class="spread">${[[0,L('零扰动','No shift')],[100,L('打平','Tie')],[200,L('两倍阈值','Twice threshold')]].map(([v,t])=>btn('pa-margin-level',t,'','tiny',`data-v="${v}"`)).join('')}</div>`}
 </div></div>
 <details class="fact"><summary><b>${L('计算式和解释范围','Derivation and scope')}</b>${I('chevron-down',16)}</summary><div>
 <p>${L('对所有时相和瘤腔体素的向量点积取均值。令 d 为两个预测之差，D 为两组均方误差之差。参考值增加 e 后，差值变成 D − 2〈d, e〉。','Average vector dot products over phases and sac voxels. Let d be the difference of predictions and D the difference of squared RMS errors. Adding e to the reference changes the difference to D − 2〈d, e〉.')}</p>
 <p>${L('允许的变化为逐点、每相统一或全程统一。对应的 Pd 分别是 d、每相的空间均值和全程均值。最小均方根变化为 |D| / (2‖Pd‖)。图中沿 Pd 方向改变幅度。此变化未强制满足生理约束。','Pd is the full difference, its spatial mean per phase or its overall mean, depending on the selected mode. The smallest RMS change is |D| / (2‖Pd‖). The plot varies this change along the signed projected direction. Physiological constraints are not enforced.')}</p></div></details></div>`
}
export function bindMargin(ctx,render){
 if(!$('#mg-pair'))return;
 const [,p]=choose(ctx),m=state.mode;
 $('#mg-pair').onchange=e=>{state.pair=e.target.value;state.pct=100;render()};
 if($('#mg-change'))$('#mg-change').oninput=e=>{
   state.pct=+e.target.value;$('#mg-pct').textContent=state.pct+'%';$('#mg-chart').innerHTML=graph(p,m,state.pct/100)
 }
}
export function marginAction(key,v,ctx,api){
 if(key==='pa-margin-class'&&modes.includes(v)){state.mode=v;state.pct=100;return api.render()}
 if(key==='pa-margin-level'&&$('#mg-change')){$('#mg-change').value=v;$('#mg-change').dispatchEvent(new Event('input'))}
 if(key==='pa-margin-csv'){
   const [pairs]=choose(ctx),keys=Object.keys(pairs[0].row);
   csv('PulseGuard-'+ctx.c.id+'-'+ctx.c.job+'-'+ctx.c.view+'-sensitivity.csv',[['subject','run','support',...keys],...pairs.map(p=>[ctx.c.id,ctx.c.job,ctx.c.view,...keys.map(k=>p.row[k])])])
 }
}
export function marginReport(ctx){
 const [pairs]=choose(ctx);
 return `<h2>${L('参考测量敏感性','Sensitivity to the reference measurement')}</h2><p>${explain()}</p><table><thead><tr>${[L('误差对比','Error contrast'),...modes.map(k=>code(k)+' (mm/s)'),L('角度下界','Angular bound')+' (°)'].map(s=>'<th>'+s+'</th>').join('')}</tr></thead><tbody>${pairs.map(p=>`<tr><td>${ttl(p.a,p.b)}</td>${[...modes.map(k=>threshold(p.row,k)),p.row.mean_axis_rotation_lower_deg].map(v=>'<td>'+fixed(v)+'</td>').join('')}</tr>`).join('')}</tbody></table><p>${L('前三列数值是两组瘤腔矢量 RMSE 打平所需的最小均方根变化。最后一列是固定有效时相的平均方向转角下界。破折号表示无有限解或缺少共同方向。','The velocity columns give the smallest RMS change for equal sac RMSE. The final column gives a lower bound on average axis rotation on fixed valid frames. A dash denotes no finite tie or missing directions.')}</p>`
}

