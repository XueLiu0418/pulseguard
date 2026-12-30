import {$,$$,D,S,L,I,F,ea,btn,icons,group,stat,cardTitle,title,flag,checkRow,save,modal,link,toast} from './core.js';
import {unpin,useNote,linking} from './study_note.js';
import {extract,units,fields} from './extract.js';
import {propose,isReady,cancel,release,digest,expected} from './language.js';
let note=S.note;note.state='idle';note.engine='fast';note.result=null;note.error='';
export const names=()=>({vessel:L('动脉','Vessel'),side:L('侧别','Side'),segment:L('节段','Segment'),diameter_mm:L('入口直径','Inlet diameter'),rr_ms:L('心动周期','RR interval'),flow_ml_s:L('平均流量','Mean flow'),venc_cm_s:L('速度编码','VENC')});
const why=()=>({instruction:L('包含指令文字','Instruction-like content'),multiple:L('可能存在多个目标','Possibly multiple targets'),negation:L('解剖名称涉及否定语句','Negated anatomy'),anatomy:L('动脉和节段冲突','Inconsistent artery and segment'),invalid:L('未确认','Unverified'),conflict:L('数据冲突','Conflict'),missing:L('缺失','Missing'),source:L('有原文','Source'),blocked:L('已拦截','Blocked'),matched:L('支持','Endorsed'),mismatch:L('不一致','Disagrees'),unsupported:L('无依据','Unsupported'),omitted:L('未支持','Withheld'),absent:L('未提交模型','Not proposed')});
const sample=(id,en=S.en)=>[
 ['右侧大脑中动脉 M1 段。RR 间期为 896 ms，速度编码上限 VENC 为 100 cm/s。周期平均流量为 2.1691 mL/s。入口直径未测量。','Right MCA M1. RR interval 896 ms. VENC 100 cm/s. Mean flow 2.1691 mL/s. Inlet diameter was not measured.'],
 ['右侧大脑中动脉 M1 段。入口直径 0.28 厘米。心动周期 0.896 秒，平均流量 120 毫升/分钟，速度编码 1 米/秒。','Right middle cerebral artery M1. Inlet diameter 0.28 cm. Cardiac period 0.896 s. Mean flow 120 mL/min. VENC 1 m/s.'],
 ['右侧 MCA，左侧 MCA。RR 870 ms，RR 810 ms。瘤囊直径 6.1 mm。','Right MCA and left MCA. RR 870 ms or RR 810 ms. Aneurysm diameter 6.1 mm.']
][id][en?1:0];
const busy=()=>!['idle','done','fail'].includes(note.state);
const fmt=v=>v===null||v===undefined?'—':ea(v);
export async function setup(){
 if(!note.started||(!busy()&&note.id>=0&&note.language!==S.en)){note.language=S.en;note.started=true;note.id=note.id??0;note.raw=sample(note.id);note.result=extract(note.raw);note.state='done'}
}
export function shell(){
 const b=busy();
 return title('PULSEGUARD AGENT / NLP',L('病例配置复核','Case setup and review'),
 L('从一份去标识研究记录中查找入口参数。点击带下划线的原文片段，检查每个数值的出处。','Read inlet parameters from a de-identified note. Select an underlined excerpt to locate the evidence for a value.'),btn('goto-flow',L('返回血流分析','Back to flow'),'arrow-left'))+
 `<div class="grid notegrid"><div class="stack">
 <section class="card pad">${cardTitle('file-text',L('研究记录','Research note'),flag(L('仅本机处理','On this device'),'ok'))}
 <div class="row templates">${[L('公开示例','Public sample'),L('单位换算测试','Unit test'),L('冲突测试','Conflict test')].map((n,i)=>btn('example',n,'','tiny','data-v="'+i+'" '+(b?'disabled':'')+' aria-pressed="'+(note.id===i)+'"')).join('')}</div>
 <label class="field gap-sm"><textarea id="note" maxlength="2000" rows="8" placeholder="${L('请输入单个入口的已去标识记录。','Provide a de-identified note for one inlet.')}" aria-label="${L('记录内容','Research note')}" spellcheck="false" autocomplete="off" ${b?'readonly':''}>${ea(note.raw)}</textarea></label>
 <div class="spread fine"><span>${L('请删除姓名、编号及日期等标识。','Remove identifiers such as names, IDs and dates.')}</span><span id="nlen"></span></div>
 <div class="row gap nact">${btn('quick',L('核对原文','Check evidence'),'scan-text','primary',b?'disabled':'')}${btn('llm',isReady()?L('让 Qwen 复核','Run Qwen review'):L('加载并运行 Qwen','Load and run Qwen'),'brain-circuit','',b?'disabled':'')}${icons('clear-note','trash-2',L('清空','Clear'),b?'disabled':'')}</div>
 <div id="llprogress" role="status" aria-live="polite"></div>
 <div class="fine gap-sm">${L('双语规则生成候选字段。Qwen 可逐项确认或不采纳，无法自行填入其他值。首次运行 Qwen 需从本站下载 429 MB 权重，之后在浏览器内推理。建议在电脑上运行。','Bilingual rules extract candidates. Qwen can endorse or withhold each candidate. It cannot supply other values. First use of Qwen downloads 429 MB of weights from this site for in-browser inference. A desktop is recommended.')}</div>
 </section>
 <section class="card pad content">${cardTitle('shield-check',L('数据处理','Data handling'))}
 <p>${L('病例文本不会上传。关闭或刷新页面会清除工作记录。导出的 JSON 含证据原句，请妥善保管。','Notes stay on this device. Closing or reloading clears the session. The JSON export contains source excerpts. Store it securely.')}</p>
 <p>${L('原文与模型复核结果分列显示。多目标、冲突或无法确认单位时保留空值。全部输入均需研究者复核。','Source-derived fields and model review appear separately. Ambiguous targets, conflicting values and missing units stay blank. Researcher review is required.')}</p>
 <div class="row gap-sm">${link('https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF','Qwen2.5-0.5B · Apache 2.0')}${isReady()?btn('unload',L('释放模型','Unload model'),'cpu','tiny',b?'disabled':''):''}</div>
 </section></div>
 <div class="stack"><section class="card pad" id="note-res"></section>
 <section class="card pad content">${cardTitle('workflow',L('生成研究配置之后','Next research step'))}
 <p>${L('平均流量不能还原完整的脉动波形。请先在截面测流中确认多时相流量，再将通过数值检查的波形送入点云模型。','A single mean cannot reconstruct a pulsatile waveform. Inspect time-resolved data in Flow MRI before transferring an eligible trace to the point model.')}</p>
 <div class="row gap-sm"><a class="btn" href="#image?mri">${I('waves',16)}${L('截面测流','Flow MRI')}</a>${btn('goto-rules',L('查阅证据','Inspect evidence'),'book-open','text')}</div>
 </section></div></div>`
}
function panel(){
 const a=note.result,el=$('#note-res');if(!el)return;const w=why();
 el.innerHTML=cardTitle('clipboard-check',L('证据核对','Evidence review'),flag(a?L('需人工复核','Review required'):L('等待计算','Pending'),a?'review':'info'));
 if(!a){el.innerHTML+=`<p class="fine">${L('记录已变更。重新核对后可导出新的配置。','The note has changed. Check it before exporting a new configuration.')}</p>`;return}
 if(a.blocked){
  el.innerHTML+=`<div class="callout warn"><b>${w[a.blocked]}</b><p>${L('已清空所有字段。每次只输入一个解剖部位和一组入口参数。','All fields are blank. Use only one anatomical site and one set of inlet parameters.')}</p></div>`;return
 }
 const ok=fields.filter(k=>a.fields[k]!=null).length;
 el.innerHTML+=`<div class="row">${flag(ok+' / 7 '+L('字段有原文','fields sourced'),'info')}${a.proposal?flag('Qwen · '+F(note.seconds,1)+' s','info'):''}</div>
 <div class="scroll gap-sm"><table class="note-table"><thead><tr><th>${L('字段','Field')}</th><th>${L('保留值与原文','Value and source')}</th>${a.proposal?'<th>Qwen</th>':''}</tr></thead>
 <tbody>${fields.map(k=>{
 const r=a.evidence[k],p=a.proposal,m=a.match[k];return `<tr><td>${names()[k]}<small>${units[k]||''}</small></td>
 <td>${r?`<strong>${fmt(a.fields[k])}</strong><button class="excerpt" data-act="quote" data-v="${k}">${ea(r.text)}</button>${r.factor!=null&&r.factor!==1?`<small>× ${+r.factor.toPrecision(6)} → ${units[k]}</small>`:''}`:flag(w[a.status[k]])}</td>
 ${p?`<td>${fmt(p[k])}<small class="${m==='matched'?'ok':'review'}">${w[m]}</small></td>`:''}</tr>`
 }).join('')}</tbody></table></div>
 <div class="fine gap-sm">${L('保留值只来自明确原文。模型的不一致建议按原样列出，不写入保留值。','Only explicit source values are retained. Conflicting suggestions remain visible and cannot overwrite them.')}</div>
 ${busy()?'':linking(note)}
 <div class="row gap">${btn('save-note',L('导出复核 JSON','Export review JSON'),'download','primary')}${btn('open-note',L('结构化详情','Raw record'),'file-json','text')}</div>`
}
function progress(){
 const el=$('#llprogress');if(!el)return;
 const state=({idle:'',load:L('正在下载并校验分片','Verifying model parts')+' '+F(100*note.done,0)+'%',engine:L('初始化推理引擎','Initializing inference engine'),generation:L('本地推理中','Running locally')+' · '+(note.done||0)+' tokens',done:'',fail:note.error})[note.state]||'';
 el.innerHTML=state?`<div class="callout gap-sm ${note.error?'warn':''}"><div class="spread"><span>${ea(state)}</span>${busy()?btn('abort',L('停止','Cancel'),'x','tiny'):''}</div>${note.state==='load'?`<progress max="1" value="${note.done||0}"></progress>`:''}</div>`:''
}
function count(){$('#nlen').textContent=note.raw.length+' / 2000'}
export function bind(){
 $('#note').oninput=e=>{
  unpin();note.raw=e.target.value;note.result=null;note.error='';note.state='idle';note.id=-1;count();panel();progress();
  $$('.templates button').forEach(b=>b.setAttribute('aria-pressed','false'))
 };count();progress();panel()
}
async function run(withModel,api){
 if(!note.raw.trim())return $('#note').focus();
 unpin();note.result=extract(note.raw);note.error='';note.seconds=null;note.state='done';
 if(!note.result.blocked&&withModel&&!Object.values(note.result.evidence).some(Boolean))toast(L('没有可复核的原文候选值。','No supported source values to review.'));
 if(!note.result.blocked&&withModel&&Object.values(note.result.evidence).some(Boolean)){
  const t=performance.now();note.state='load';note.done=0;await api.render();
  try{
   const result=await propose(note.raw,S.en,(stage,n)=>{note.state=stage;note.done=n;progress()});
   note.seconds=(performance.now()-t)/1000;note.result=extract(note.raw,result);note.result.mode='qwen_candidate_review';note.state='done'
  }catch(e){
   note.state='fail';
   const msg=e?.name?.includes('Abort')?L('已停止。','Cancelled. '):e.message==='Context'?L('超出模型上下文，请分段输入。','Shorten this note to fit the model context. '):L('Qwen 未完成推理。','Qwen did not complete. ')+String(e.message||'').slice(0,100)+' ';
   note.error=msg+L('保留原文核对结果。','The evidence check is available.')
  }
 }
 if(S.page==='config')await api.render()
}
export async function action(k,v,el,api){
 if(k==='abort'){cancel();return}if(busy())return;
 if(k==='note-link'&&useNote(note)){toast(L('已关联本次核对。','Linked for this review.'));return api.render()}
 if(k==='example'){unpin();note.language=S.en;note.id=+v;note.raw=sample(+v);note.error='';note.state='done';note.result=extract(note.raw);return api.render()}
 if(k==='clear-note'){unpin();Object.assign(note,{raw:'',id:-1,result:null,state:'idle',error:''});return api.render()}
 if(k==='quote'&&note.result?.evidence[v]){
  const p=note.result.evidence[v],a=$('#note');a.focus();a.setSelectionRange(p.start,p.end);return
 }
 if(k==='quick'||k==='llm')return run(k==='llm',api);
 if(k==='unload'){await release();return api.render()}
 if((k==='save-note'||k==='open-note')&&note.result){
  const record=JSON.stringify({...note.result,source_sha256:await digest(new TextEncoder().encode(note.raw)),offset_unit:'UTF-16',model:note.result.proposal?{id:'Qwen2.5-0.5B-Instruct-GGUF',sha256:expected,seconds_including_load:note.seconds}:null},null,2);
  if(k==='save-note')save('PulseGuard-config.json',record);else modal(L('核对详情','Review details'),`<pre class="code">${ea(record)}</pre>`,true)
 }
}


export function agentReading(){
 const a=note.result,title=L('入口参数审核','Inlet parameter review'),refs=['PG04','PG35'];
 if(!a||a.blocked||busy())return {title,metrics:[],refs,note:busy()?L('正在核对，完成后请刷新。','Review is in progress. Refresh when it finishes.'):a?.blocked?why()[a.blocked]:L('输入有变动，需先重新提取。','The input changed. Extract the fields again.')};
 const ok=fields.filter(k=>a.fields[k]!=null).length;
 return {title,refs,metrics:[[L('有证据的字段','Supported fields'),ok+' / '+fields.length],[L('未确定','Missing'),fields.length-ok],[L('已关联字段','Linked fields'),Object.keys(S.comparisonNote?.values||{}).length]],note:L('只统计有原文证据的字段。逐项检查单位、侧别、血管名称和冲突。此处不显示原文，也不会自动启动仿真。','Only supported fields are counted. Review units, side, vessel and conflicts. This view excludes the source note. Simulation requires a separate action.')}

}
