import {S,L,F,I,$,ea,stat,btn,cardTitle,flag,save,avg,toast} from './core.js';
import {fields,units} from './extract.js';

const kinds=()=>({rr_ms:L('周期','Period'),flow_ml_s:L('平均流量','Mean flow'),venc_cm_s:'VENC',diameter_mm:L('等效直径','Equivalent diameter')});
const source=()=>L('记录','Note');
const numeric=['rr_ms','flow_ml_s','venc_cm_s','diameter_mm'];
const current=()=>({mri:L('截面测流','Flow MRI'),catalog:L('病例库入口','Catalogued inlet'),mesh:L('待求解入口','Planned solve'),ideal:L('理想分叉','PG-01')});
export function supported(a){
 if(!a||a.blocked)return {};
 const keep=k=>a.status[k]==='source'&&a.evidence[k]&&(!a.proposal||a.match[k]==='matched')&&(numeric.includes(k)?Number.isFinite(a.fields[k])&&a.fields[k]>0:typeof a.fields[k]==='string'&&/^[A-Z0-9]{1,8}$/.test(a.fields[k]));
 return Object.fromEntries(fields.filter(keep).map(k=>[k,a.fields[k]]))
}
export function unpin(){
 delete S.comparisonNote;delete S.currentComparison
}
export function useNote(note){
 const obj=supported(note.result);
 if(!Object.keys(obj).length)return false;
 S.comparisonNote={values:obj,example:note.id>=0,review:note.result.proposal?'qwen_and_source':'source'};
 delete S.currentComparison;return true
}
export function linking(note){
 const a=S.comparisonNote,n=Object.keys(supported(note.result)).length;
 return `<div class="gap-sm"><b>${L('与当前研究参数核对','Cross-check study inputs')}</b>
 <p class="fine">${L('仅在本标签页保留有原文支持的标准化字段。使用 Qwen 复核时只保留双方一致的字段。源文本、证据片段和模型建议均不会传入求解器。','Keep sourced fields in this tab only. After Qwen review, only agreed fields qualify. Note text, source excerpts and model suggestions are never passed to the solver.')}</p>
 <div class="row gap-sm">${a?flag(L('已选中 ','Linked ')+Object.keys(a.values).length+L(' 项',' fields'),'info')+btn('note-unpin',L('取消关联','Unlink'),'unlink','tiny'):btn('note-link',L('已核对，关联 ','Confirm and link ')+n+L(' 项',' fields'),'clipboard-check','tiny',n?'':'disabled')}</div>
 ${a?`<div class="row gap-sm"><a href="#image?mri" class="btn tiny">${L('查看测流','Flow MRI')}</a><a href="#fold" class="btn tiny">${L('核对波形','Review waveform')}</a><a href="#mesh" class="btn tiny">${L('复核求解设置','Review solve inputs')}</a></div>`:''}</div>`
}
export function differences(note,v){
 const positive=x=>Number.isFinite(x)&&x>0;
 const q=v.q&&v.q.length&&v.q.every(Number.isFinite)?avg(v.q):null;
 const curr={rr_ms:positive(v.rr)?v.rr:null,flow_ml_s:q,venc_cm_s:positive(v.venc)?v.venc*100:null,diameter_mm:positive(v.area)?2*Math.sqrt(v.area/Math.PI):null};
 const rows=numeric.filter(k=>k in note.values).map(k=>{
  const from=note.values[k],now=curr[k],delta=now==null?null:now-from;
  return {key:k,unit:units[k],note:from,current:now,difference:delta,relative_pct:delta==null?null:100*delta/from}
 });
 return {workspace:v.kind,review:note.review,example:note.example,note_target:Object.fromEntries(['vessel','side','segment'].filter(k=>k in note.values).map(k=>[k,note.values[k]])),paired_patient:false,automatic_execution:false,rows}
}
export function notePeriod(){
 const a=S.comparisonNote,v=a?.values.rr_ms;
 return a&&!a.example&&Number.isFinite(v)&&v>=250&&v<=3000?v:null
}
const print=x=>x==null?'—':F(x,3);
export function comparisonBody(v){
 const n=S.comparisonNote;if(!n)return '';
 if(!v){delete S.currentComparison;return '<p class="fine">'+L('输入已变更，核对并更新当前参数后再比较。','The inputs changed. Recheck the current parameters before comparing.')+'</p>'}
 const c=S.currentComparison=differences(n,v),labels=kinds();
 const ids=['vessel','side','segment'].filter(k=>k in c.note_target).map(k=>k==='side'?c.note_target[k]==='R'?L('右','Right'):L('左','Left'):ea(c.note_target[k]));
 const can=v.kind==='mesh'&&notePeriod()!=null&&Math.abs(v.rr-notePeriod())>1.e-7;
 return `${cardTitle('clipboard-check',L('研究记录核对','Study note comparison'),flag(n.example?L('示例','Example'):L('已关联','Linked'),'info'))}
 <div class="fine">${source()} · ${ids.length?ids.join(' / '):L('需复核血管位置','Check vessel location')} · ${L('请人工确认是否属于同一部位。','Check the location manually.')}</div>
 ${c.rows.length?`<div class="scroll gap-sm"><table><thead><tr><th>${L('字段','Field')}</th><th>${source()}</th><th>${current()[v.kind]}</th><th>Δ</th></tr></thead><tbody>${c.rows.map(x=>`<tr><td>${labels[x.key]}<br><small>${x.unit}</small></td><td>${print(x.note)}</td><td>${print(x.current)}</td><td>${x.difference==null?'—':(x.difference>0?'+':'')+print(x.difference)}</td></tr>`).join('')}</tbody></table></div>`:''}
 <p class="fine gap-sm">${L('Δ 为当前值减记录值。缺失项不填补。直径按截面面积折算，测流区与几何入口可能不同。数值相近不能确认患者配对。','Δ is the current value minus the note value. Missing inputs stay blank. Equivalent diameter uses area. ROI and inlet cuts may differ. Similar values do not identify a patient.')}</p>
 <div class="row gap-sm">${can?btn('mx-use-note',L('复核并采用记录周期','Review and use noted period'),'clock','tiny'):''}${btn('note-compare',L('下载差值','Save comparison'),'download','tiny')}<a class="btn tiny" href="#config">${L('核对原文','View note')}</a>${btn('note-unpin',L('取消关联','Unlink'),'unlink','tiny')}</div>`
}
export const compareCard=v=>S.comparisonNote?`<section id="study-note" class="card pad">${comparisonBody(v)}</section>`:'';
export function refreshCompare(v){
 const card=$('#study-note');if(card){const html=comparisonBody(v);if(card._key!==html){card.innerHTML=html;card._key=html}}
}
export async function noteAction(k,api){
 if(k==='note-unpin'){unpin();return api.render()}
 if(k==='note-compare'&&S.currentComparison&&S.comparisonNote)save('PG-input-review.json',JSON.stringify(S.currentComparison,null,2))
}

