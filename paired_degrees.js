import {D,F,L,btn,I,ea} from './core.js';
import {computeStability,followupLabel} from './paired_stability.js';
import {signed,label} from './paired_labels.js';
const line=(v,axis)=>{
 const x=50+45*v/axis,side=v<0?'lt':'gt';
 return `<div class="pgdiff ${side}"><span class="pgtrack" aria-hidden="true"><b style="left:${Math.min(50,x)}%;width:${Math.abs(50-x)}%"></b><em style="left:${x}%"></em></span><span>${signed(v,2)}</span></div>`
};
export function stabilityNote(id,view='center'){
 const summary=computeStability(D.paired,id,view);
 if(!summary)return '';
 const [a,b,c]=summary,r=a.mg*b.mg<0;
 const shift=r?L('速度阶次改变了 M 与 G 的排序。','The M vs G ranking reversed with velocity degree. '):L('改变速度阶次后，M 与 G 的排序保持一致。','The M vs G ranking held across degrees. ');
 const last=c?L('追加的八周期 P2 为 ','Post hoc P2 at eight beats gave ')+signed(c.mg)+' mm/s. '+followupLabel():'';
 return shift+L('四周期 M−G 矢量误差差值 ','M−G vector error at four beats ')+[a,b].map((e,k)=>'P'+(k+1)+' '+signed(e.mg)+' mm/s').join(' → ')+L('。','. ')+last
}
export function qualityMessage(m){
 if(!m?.qc||!m.arms.every(a=>Number.isFinite(m.qc[a]?.cycle_difference_pct)&&Number.isFinite(m.qc[a]?.max_mass_pct)))return '';
 const bad=k=>m.arms.filter(a=>m.qc[a][k]>1).map(a=>label(a)+' '+F(m.qc[a][k],4)+'%').join(' · ');
 const b=bad('cycle_difference_pct'),d=bad('max_mass_pct');
 return [b?L('相邻周期差超过 1%','Beat change over 1%')+'　'+b:'',d?L('端口差超过 1%','Port mismatch over 1%')+'　'+d:''].filter(Boolean).join('　/　')
}
export function degreeStudy(id,job,view){
 const rows=computeStability(D.paired,id,view);
 if(!rows)return '';
 const [a,b,c]=rows,r=a.mg*b.mg<0;
 const scale=Math.max(.01,...rows.flatMap(x=>[Math.abs(x.ms),Math.abs(x.mg)]));
 const meter=x=>line(x,scale);
 const control=(key,txt)=>`<button type="button" class="pdselect ${job===key?'on':''}" data-act="pa-job" data-v="${key}" aria-pressed="${job===key?'true':'false'}">${txt} ${I('arrow-up-right',13)}</button>`;
 const items=rows.map((e,j)=>{
   const n=(j===2?8:4)-(view==='previous'?1:0);
   return `<div class="pdrow ${e.key===job?'current':''}">
   ${control(e.key,`P${e.job.order} / P1 · ${n} ${L('拍','beats')}${j===2?' *':''}`)}
   <div class="pditem"><small>M−G</small>${meter(e.mg)}</div>
   <div class="pditem"><small>M−S</small>${meter(e.ms)}</div>
   <span class="pdcycle ${e.cycle>1?'check':''}"><small>${L('相邻周期差','Beat change')}</small>${F(e.cycle,4)}%</span></div>`
 }).join('');
 const desc=L('同一网格、入口与 MRI 参考场。负值表示实测入口的误差更低。G 为通用波形，S 只匹配平均流量。','Same grid, inflows and MRI reference. Negative favors measured inflow (M). G is generic and S rescales G to the measured mean.');
 return `<div class="pdsection">
 <div class="spread"><h3>${L('阶次与周期','Degree and duration')}</h3>
 <span class="pdtag ${r?'shift':''}">${r?L('M−G 随阶次变号','M−G changed sign'):L('M−G 未随阶次变号','M−G retained its sign')}</span></div>
 <p>${desc}</p>
 <div class="pdlabels"><span>${L('速度 / 压力 · 评分拍','Velocity / pressure · beat')}</span>
 <span>M−G　mm/s</span><span>M−S　mm/s</span><span>${L('最大相邻周期差','Max beat change')}</span></div>
 ${items}
 <p class="pdlegend">${L('以当前取样规则比较瘤腔矢量 RMSE 差值。相邻周期差取全部评价中心、三种入口中的最大值，1% 仅作工程复核提示。点击求解设置可切换上方三维视图。','Sac vector RMSE contrasts use the selected support. Beat change uses all evaluation centers and the maximum across inflows. The 1% flag is an engineering check. Choose a row label to switch the 3D view.')}</p>
 ${c?`<div class="pdfoot"><p>* ${followupLabel()}</p><a href="./data/paired/extended_effects.csv" download>${I('download',14)} ${L('追加计算对照表','Duration contrasts')}</a></div>`:''}</div>`
}

