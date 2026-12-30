import {$,S,D,L,I,ea,btn,icons,nameOf,save,toast,rec,error} from './core.js';
import {sourceButtons} from './assist.js';
import {evidence} from './evidence.js';
import {parseSelection,applySelection} from './guide_points.js';
import {guideAnswer,kindTitle,guideExport} from './guide_answer.js';
let ctx=null;
const title=()=>L('研究智能体','Research agent');
export const guideControl=()=>`<button data-act="guide-open" type="button" class="pgGuideOpen" title="${title()}" aria-label="${title()}" ${S.page==='flow'?'aria-controls="agent"':'aria-haspopup="dialog"'}>${I('message-circle',16)}<span>${L('智能体','Agent')}</span></button>`;
export function guideLeave(){
 const node=$('#labGuide');
 ctx=null;if(node?.open)node.close();node?.remove()
}
const clean=v=>({...v,title:String(v.title),metrics:v.metrics.map(([a,b])=>[a,String(b)]),refs:[...new Set(v.refs)]});
function showSnapshot(c){
 const v=c.view;
 const metrics=v.metrics.map(([a,b])=>`<div><dt>${ea(a)}</dt><dd>${ea(b)}</dd></div>`).join('');
 $('#pgActive').innerHTML=`<div class="g-path"><span>${I('activity',15)} ${ea(nameOf(S.page))}</span> ${icons('guide-refresh','rotate-ccw',L('重新读取当前选择','Read current selection again'))}</div>
 <h3>${ea(v.title)}</h3>${metrics?'<dl>'+metrics+'</dl>':''}
 <p>${ea(v.note)}</p><div class="g-refs">${sourceButtons(v.refs)}</div>`;
 const prompts=[L('解释当前选择','Explain these values'),...(v.frames&&v.phase+1<v.frames?[L('下一帧','Next frame')]:v.frames&&v.phase>0?[L('上一帧','Previous frame')]:[]),...(v.selectable&&v.ready?[L('最大误差点','Worst point')]:[]),...(S.page==='ptv'?[L('两种参照的排序一致吗？','Do the two references agree?'),L('PTV 时间错位会怎样？','What if PTV timing shifts?')]:[]),...(S.page==='aneug'?[L('全周期误差分解','Cycle error split')]:[]),...(S.page==='paired'&&S.paired?.id!=='LOCAL'?[L('比较阶次与相邻周期差','Compare degrees and beat changes'),L('排除零矢量有什么影响？','What if zero vectors are excluded?'),...(D.paired?.exploratory?[L('八周期的排序变了吗？','Did eight beats change the ranking?')]:[])]:[]),...(v.prompt?[v.prompt]:[]),L('本页证据','Sources for this view')];
 c.prompts=prompts;$('#pgPrompts').innerHTML=prompts.map((p,i)=>`<button type="button" data-act="guide-prompt" data-v="${i}">${ea(p)}</button>`).join('');
}
function showThread(c){
 const wrap=$('#pgThread');
 wrap.innerHTML=c.messages.map((m,i)=>`<article><div class="g-q">${ea(m.query)}</div><div class="g-answer"><small>${I('message-circle',13)} ${kindTitle(m.kind)} <span>${ea(m.context)}</span></small><p>${ea(m.text)}</p>
 <div class="g-refs">${sourceButtons(m.refs)}${m.jump?btn('guide-jump',L('打开研究','Open study'),'arrow-up-right','tiny','data-v="'+i+'"'):''}
 ${m.kind==='none'?btn('guide-send',L('转到血流智能体','Send to flow agent'),'arrow-up-right','tiny','data-v="'+i+'"'):''}</div></div></article>`).join('');
 $('[data-act="guide-clear"]').disabled=!c.messages.length;
 requestAnimationFrame(()=>{if(c!==ctx)return;const h=$('#pgScroll'),a=wrap.lastElementChild;if(a)h.scrollTop=Math.min(h.scrollHeight-h.clientHeight,a.getBoundingClientRect().top-h.getBoundingClientRect().top+h.scrollTop-9);else h.scrollTop=0})
}
function move(c){
 const old=c.view;c.view=clean(c.mod.agentReading());showSnapshot(c);
 return c.view.title!==old.title||JSON.stringify(c.view.metrics)!==JSON.stringify(old.metrics)
}
async function submit(c,raw){
 const query=String(raw||'').trim();
 if(c!==ctx||c.busy||!query){$('#pgAsk')?.focus();return}
 if(query.length>500)return toast(L('问题请控制在 500 个字符内。','Limit the question to 500 characters.'));
 c.busy=true;$('#pgSubmit').disabled=true;$('#pgAsk').readOnly=true;$('#pgStatus').textContent=L('正在核对研究记录…','Checking study records…');
 try{
  await c.ready;
  if(c!==ctx)return;
  move(c);
  const step=applySelection(parseSelection(query,c.view),c.view,c.mod,c.api);
  if(step&&!step.error)move(c);
  const result=step?.error?{kind:'phase',text:step.error,refs:[]}:guideAnswer(step?'read selection':query,c.view);
  const v=c.view,context=v.title+(v.frames?' · '+L('时相 ','Phase ')+(v.phase+1):'');
  c.messages.push({...result,refs:result.refs.slice(),query,at:new Date().toISOString(),context});
  if(c.messages.length>40)c.messages.shift();
  rec('reading',{page:S.page,category:result.kind,refs:result.refs,phase:v.phase});
  $('#pgAsk').value='';showThread(c)
 }finally{
  if(c===ctx){c.busy=false;$('#pgAsk').readOnly=false;$('#pgSubmit').disabled=false;$('#pgStatus').textContent=L('本机处理 · 关闭即清空对话','Processed locally · Chat clears on close')}
 }
}
function open(mod,api){
 if(S.page==='flow'){
  const agent=$('#agent');if(!agent)return;
  api.stop();api.draw();agent.scrollIntoView({block:'center'});$('#question')?.focus({preventScroll:true});return
 }
 if(!mod?.agentReading||!$('#main').children.length)return toast(L('等待本页数据加载。','Wait for the page data to load.'));
 guideLeave();api.stop();api.draw();
 const view=clean(mod.agentReading()),c=ctx={mod,api,view,busy:false,messages:[],prompts:[]};
 c.ready=evidence(['rules','results','donors','paired','meter','aneug','agComponents','cmha','ptv']);
 const el=document.createElement('dialog');el.id='labGuide';el.setAttribute('aria-labelledby','pgGuideTitle');
 el.innerHTML=`<div class="pg-guide">
 <header><div class="g-ident"><span>${I('message-circle',19)}</span><div><h2 id="pgGuideTitle">${title()}</h2><small>PulseGuard · ${L('仅供研究','Research only')}</small></div></div>
 <div class="row">${icons('guide-export','download',L('下载当前读数和对话','Download readings and chat'))}${icons('guide-clear','trash-2',L('清空对话','Clear chat'))}${icons('guide-close','x',L('关闭','Close'),'autofocus')}</div></header>
 <div id="pgScroll"><section id="pgActive"></section><section id="pgThread" aria-live="polite" aria-relevant="additions"></section></div>
 <div class="g-foot"><div id="pgPrompts"></div><form id="pgForm">
 <input type="text" id="pgAsk" maxlength="500" autocomplete="off" autocorrect="off" aria-label="${L('提问','Ask a question')}" placeholder="${view.selectable?(S.page==='paired'?L('输入体素编号或“最大误差点”','Try a voxel ID or “worst point”'):L('例如“第 4 帧第 120 点”','Try “frame 4 point 120”')):view.frames?L('问当前结果，或输入“第 4 帧”','Ask about these results, or try “frame 4”'):L('问当前测量或检索研究证据','Ask about this view or find evidence')}">
 <button id="pgSubmit" type="submit" aria-label="${L('发送问题','Send question')}">${I('arrow-up',18)}</button></form>
 <div class="g-under"><small id="pgStatus" role="status">${L('本机处理 · 关闭即清空对话','Processed locally · Chat clears on close')}</small><button type="button" data-act="guide-flow">${L('血流智能体','Flow agent')} ${I('arrow-up-right',13)}</button></div></div></div>`;
 document.body.append(el);
 el.onclose=()=>{if(ctx===c)ctx=null;el.remove()};
 el.addEventListener('click',e=>{if(e.target===el){const r=el.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)el.close()}});
 $('#pgForm').onsubmit=e=>{e.preventDefault();submit(c,$('#pgAsk').value).catch(error)};
 showSnapshot(c);showThread(c);el.showModal()
}
export async function guideAction(k,v,mod,api,send){
 if(k==='guide-open')return open(mod,api);
 const c=ctx;if(!c)return;
 if(k==='guide-close')return guideLeave();
 if(k==='guide-clear'){c.messages.length=0;$('#pgAsk').value='';showThread(c);return}
 if(k==='guide-refresh'){move(c);c.ready=evidence(['rules','results','donors','paired','meter','aneug','agComponents','cmha','ptv']);$('#pgScroll').scrollTop=0;return}
 if(k==='guide-prompt')return submit(c,c.prompts[Number(v)]);
 if(k==='guide-flow'){guideLeave();api.go('flow');return}
 if(k==='guide-send'){const text=c.messages[v]?.query;if(text){guideLeave();send(text)}return}
 if(k==='guide-jump'){const target=c.messages[v]?.jump;if(target){guideLeave();api.go(target)}return}
 if(k==='guide-export'){
  await c.ready;if(c!==ctx)return;
  const f=guideExport(c.messages,c.view,nameOf(S.page));
  save('PulseGuard-'+S.page+'-reading-'+L('CN','EN')+'.html',f,'text/html;charset=utf-8')
 }
}

