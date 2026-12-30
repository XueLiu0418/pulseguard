import {toolsButton,workspaceAction,initWorkspaces} from './workspaces.js';
import {guideAction,guideLeave,guideControl} from './guide.js';
import {evidence,notice,dependencies} from './evidence.js';
import {openOperator} from './query.js';
import {library,caseName,switchAnatomy,chooseRun,codeIn,cohortRuns} from './study.js';
import {$,$$,D,S,L,I,F,num,maxi,data,ea,rec,avg,icons,btn,group,nameOf,theme,toast,modal,save,csv,link,set,error,inletTitle,segTitle,cases} from './core.js';
import {setupFlow,flowShell,bindFlow,drawFlow,dataset,part,phases} from './flow.js';
import {answer,agentPanel,source,scope} from './assist.js';
import {resetCam} from './viewer.js';
import {cancel,route,isReady,release} from './language.js';
import {active,runLabel} from './core.js';
import {orders,features,runs} from './release.js';
import {prime,loadCycle,haltProgress,waitingForPhase} from './warm.js';
import {indicate,readyPage,questionRecords,refreshNotice} from './start.js';
const NAV=['flow','image','fold','cohort',...features,'paired','results','rules'];
S.orders=orders;S.run=runs.at(-1).code;S.order=active().order;
const current=()=>{let key=location.hash.replace('#','').split('?')[0];return [...NAV,'config','predict','mesh','aneug','cmha','ptv','tour','workspace','audit'].includes(key)?key:'flow'};
const go=k=>{if(k===current())render();else location.hash=k};
function header(){
 theme();
 document.title=nameOf(S.page)+' · PulseGuard';
 $('#skip').textContent=L('跳至内容','Skip to content');
 $('#bar').innerHTML=`<div class="top wrap"><a href="#flow" class="brand"><img src="mark.svg?v=2" alt="" width="37" height="37">PulseGuard</a>
 <nav aria-label="${L('研究工具','Research tools')}">${NAV.map(k=>`<a href="#${k}" class="tab ${(k===S.page||k==='fold'&&['predict','aneug','audit'].includes(S.page)||k==='results'&&S.page==='tour'||k==='image'&&S.page==='mesh'||k==='cohort'&&S.page==='cmha'||k==='paired'&&S.page==='ptv')?'on':''}" ${(k===S.page||k==='fold'&&['predict','aneug','audit'].includes(S.page)||k==='results'&&S.page==='tour'||k==='image'&&S.page==='mesh'||k==='cohort'&&S.page==='cmha'||k==='paired'&&S.page==='ptv')?'aria-current="page"':''}>${nameOf(k)}</a>`).join('')}</nav>
 <div class="tools">${toolsButton()}${guideControl()}<a href="#config" class="back" aria-label="${L('参数提取','Extract')}" title="${L('参数提取','Extract')}">${I('file-text',15)} <span>${L('参数提取','Extract')}</span></a><span class="divider"></span>
 ${icons('theme',S.dark?'sun':'moon',L('切换外观','Change theme'))}<button class="lang" data-act="lang" aria-label="${L('Switch to English','切换成中文')}">${I('languages',17)}${L('EN','中文')}</button></div></div>`;
 $('#footer').innerHTML=`<span>PulseGuard　 ${L('公开科研数据，仅供研究和教学，不能用于诊疗。','Public research data for research and education only. No clinical use.')}</span><div class="row"><a href="#workspace">${L('运行环境','Workspace')} ${I('arrow-up-right',14)}</a><a href="#tour">${L('研究导览','Study walkthrough')} ${I('arrow-up-right',14)}</a><a href="#rules">${L('数据与方法','Data and methods')} ${I('arrow-up-right',14)}</a></div>`;
}
function followTab(){
 const nav=$('#bar nav'),tab=$('.tab.on');
 if(!nav||!tab)return;
 const edges=()=>{nav.classList.toggle('before',nav.scrollLeft>2);nav.classList.toggle('after',nav.scrollLeft+nav.clientWidth<nav.scrollWidth-2)};
 nav.onscroll=edges;
 if(nav.scrollWidth<=nav.clientWidth){edges();return}
 const left=tab.getBoundingClientRect().left-nav.getBoundingClientRect().left;
 if(left<20||left+tab.offsetWidth>nav.clientWidth-20)nav.scrollLeft=Math.max(0,nav.scrollLeft+left-(nav.clientWidth-tab.offsetWidth)/2);
 edges()
}
let serial=0,mod=null,timer=0,resized=0,forward='';
function stop(){clearInterval(timer);timer=0;S.play=false}
function draw(){if(S.loading)return;S.page==='flow'?drawFlow():mod?.draw?.()}
function setPhase(k){S.t=num(+k,0,(mod?.frames?.()||20)-1);draw()}
function expanded(val){
 S.expanded=val;$('#main').classList.toggle('expanded',val);
 const el=$('[data-act=expand]');if(el)el.innerHTML=I(val?'minimize':'maximize');requestAnimationFrame(draw)
}
async function openTable(stay=false){
 const stamp=serial,items=runs.filter(r=>r.order===1&&r.cycles===2).map(r=>r.code);
 if(items.some(k=>!D[k]))toast(L('正在读取九例对照…','Fetching the nine cases…'));
 await evidence(items);if(stamp!==serial)return;
 refreshNotice();library(stay)
}
async function render(scroll=false){
 const stamp=++serial;guideLeave();haltProgress();S.probing=false;
 stop();S.loading=true;const nextPage=current();if(S.page!==nextPage)mod?.leave?.();S.page=nextPage;
 if(scroll){S.t=S.page==='flow'?4:S.page==='bench'?5:S.page==='fold'&&S.foldRequest?S.t:3;S.expanded=false;S.messages=[];window.scrollTo({top:0,left:0,behavior:'instant'});$('#dialog').close()}
 if(S.page==='flow'&&location.hash.startsWith('#flow?')){
   const args=new URLSearchParams(location.hash.split('?')[1]);
   if(args.get('compare')==='023'){
     switchAnatomy('023','p2_dt');S.dual=true;S.mode='section';
     const n=Number(args.get('frame'));S.t=Number.isInteger(n)&&n>0&&n<=20?n-1:4;
     history.replaceState(null,'','#flow')
   }
 }
 if(!['flow','predict','fold','bench','paired','mesh','aneug','audit'].includes(S.page))S.expanded=false;
 $('#main').classList.toggle('expanded',S.expanded);header();
 const finish=indicate(stamp,()=>serial);
 try{
  let tpl,hook,local;
  if(S.page==='flow'){
    prime();await setupFlow();tpl=()=>'<div id="flow-missing">'+notice('flow')+'</div>'+flowShell();hook=()=>{agentPanel();bindFlow(api);loadCycle(draw)}
  }else{
    local=await readyPage(S.page);
    if(stamp!==serial)return;await local.setup?.();tpl=local.shell;hook=local.bind;
  }
  if(stamp!==serial)return;
  mod=local;$('#main').innerHTML=tpl();S.loading=false;
  hook?.(api);draw();
  followTab();
  if(forward&&S.page==='flow'){
    const question=forward;forward='';
    await assist(question);if(stamp===serial)$('#agent')?.scrollIntoView({block:'center'})
  }else if(S.page!=='flow')forward='';
  if(!scroll&&window.scrollY===0)window.scrollTo(0,0)
 }catch(e){
  if(stamp!==serial)return;S.loading=false;console.error(e);
  $('#main').innerHTML=`<div class="card pad gap"><h2>${L('数据加载中断','The data did not load')}</h2><p class="gap-sm">${ea(e.message)}</p><div class="row gap">${btn('retry',L('重试','Retry'),'rotate-ccw','primary')}${btn('pg-home',L('回到 SUB-023','Return to SUB-023'),'','text')}<a href="?reload=1230#${ea(S.page)}">${L('重新打开','Reopen')}</a></div></div>`
 }finally{finish()}
}
const api={render,draw,stop,go,setPhase};
async function assist(text,useModel=true){
 if(!text?.trim())return $('#question')?.focus();
 if(S.thinking||S.probing||S.loading||S.page!=='flow'||!dataset())return;stop();
 let via='',stamp=serial;
 const id=codeIn(text);
 const progress=$('#question');S.probing=true;
 let tell=setTimeout(()=>{if(progress&&stamp===serial){progress.value=text;progress.disabled=true;toast(L('正在核对问题所需的记录…','Checking records for this question…'))}},250);
 try{await questionRecords(text,answer(text),id)}
 finally{clearTimeout(tell);if(stamp===serial){S.probing=false;if(progress)progress.disabled=false}}
 if(stamp!==serial)return;
 if(/跨几何|合成点云|aneu[gG]|stable[_ -]?(?:11|10002|10005)|合成几何|合成流场|synthetic (?:shapes?|data|benchmark|cfd|point cloud)|cross[ -]?geometr|unseen shape/i.test(text)&&(!D.aneug||!D.agComponents)){
  await evidence(['aneug','agComponents'])
  if(stamp!==serial)return
 }
 let typed=answer(text),body=text;
 if(!['safety','results','paired','ptv','metrology','mesh'].includes(typed.type)&&(id||typed.type!=='fold'&&/(病例(对照|表|列表)|不同病例|case (table|library)|other (studies|cases|anatomies))/i.test(text))){
    const r=id?chooseRun(text,id):null;
    if(!r){
        S.messages.push({type:'cases',q:text,text:id?L('找不到此病例或对应的求解设置。请查看已计算病例。','This anatomy or solver setting is unavailable. Check the case table.'):L('点击打开可比较不同几何的结果，并加载对应影像。','Open the case table to compare geometries or select a study.'),lang:S.en,refs:[],jump:'library',run:S.run,seg:S.seg,k:S.k});agentPanel();drawFlow();return
    }
    if(active().code!==r.code){switchAnatomy(id,r.code);await render();if(S.page!=='flow'||!$('#agent'))return;stamp=serial}
    body=text.replace(/(?:sub[\s-]*(?!0[12]\b)|病例\s*|case\s*)\d{1,3}(?!\d)/ig,'').replace(/\bP[12](?:\/P1)?\b/gi,'').trim();
    typed=answer(body);
    if(!body||typed.type==='rules'&&!typed.refs.length)typed={type:'cases',q:text,text:L('已打开 '+caseName()+'，'+runLabel()+'。可播放速度场，也可复核分割。','Opened '+caseName()+' with '+runLabel()+'. Inspect the velocity field or review its segmentation.'),lang:S.en,refs:['PG22'],jump:'image',run:S.run,seg:S.seg,k:S.k};
    typed.q=text
 }

 if(['phase','peak','quality'].includes(typed.type)){
   const req=scope(text);
   if(req.k!==S.k||req.seg!==S.seg){
    Object.assign(S,req);await render();if(S.page!=='flow')return;stamp=serial;typed=answer(body);typed.q=text
   }
 }
 if(S.ai&&useModel&&typed.type==='rules'&&!typed.refs.length){
  S.thinking=text;agentPanel();
  try{
   via=await route(text,S.en,(k,z)=>{
    const l=$('#agent-progress');if(l)l.textContent=k==='load'?L('校验权重','Verifying')+' '+F(100*z,0)+'%':k==='engine'?L('启动本机模型','Loading model'):'Qwen · '+z+' tokens'
   })
  }catch(e){
   if(e.name?.includes('Abort')){S.thinking='';if(S.page==='flow'&&!S.loading){agentPanel();$('#question').value=text}return}
   toast(L('模型未完成分类，改用本地工具。','Model routing unavailable. Using local tools.'))
  }
  S.thinking='';
  if(stamp!==serial){if(S.page==='flow'&&!S.loading)agentPanel();return}
 }
 const a=via?answer(text,via):typed;S.messages.push({...a,lang:S.en,via});
 if(S.messages.length>40)S.messages.shift();rec('agent',{tool:a.type,refs:a.refs,phase:a.to,order:a.order,seg:a.seg});
 if(a.to!=null)S.t=a.to;
 agentPanel();drawFlow()
}
function screenshot(){
 let v=$$('.vessel');if(!v.length)return;const a=document.createElement('canvas'),w=v[0].width,h=v[0].height;
 a.width=w*v.length;a.height=h+126;const g=a.getContext('2d');g.fillStyle=S.dark?'#172339':'#f5f9fc';g.fillRect(0,0,a.width,a.height);
 g.font='bold 22px Segoe UI, Microsoft YaHei';g.fillStyle=S.dark?'white':'#263953';
 for(let [i,el] of v.entries()){
  g.drawImage(el,w*i,55);const label=el.closest('.scene')?.querySelector('.modeltag')?.textContent||'';
  g.fillText('PulseGuard  /  '+label,w*i+25,37, w-60)
 }
 g.font='18px Segoe UI, Microsoft YaHei';let label=S.page==='flow'?`${caseName()}  ·  COMSOL ${runLabel()}  ·  ${segTitle(S.seg)}`:S.page==='fold'?caseName()+'  ·  '+nameOf(S.page):mod?.caption?.()||nameOf(S.page);
 g.fillText(label+'  ·  '+($('.timelabel')?.textContent||'')+'  ·  '+L('仅供研究','Research only'),25,h+89,a.width-50);
 a.toBlob(b=>save('PulseGuard-'+S.page+'-'+S.t+'.png',b))
}
async function action(el,e){
 const k=el.dataset.act,v=el.dataset.v;
 if(k.startsWith('ws-'))return workspaceAction(k,api);
 if(k==='note-compare'||k==='note-unpin')return (await import('./study_note.js')).noteAction(k,api);
 if(k==='get-tools')return (await import('./localtools.js')).fetchKit(el);
 if(k==='close'){$('#dialog').close();return}
 if(k==='evidence-retry'){
   el.disabled=true;const stamp=serial;
   await evidence(dependencies(S.page));if(stamp===serial)await render();return
 }
 if(k==='pg-home'){S.mode='flow';switchAnatomy('023','p2_dt');S.dual=false;S.k=1;S.t=4;S.seg='distance';go('flow');return}
 if(k==='retry'){await render();return}
 if(k==='cycle-retry'){loadCycle(draw);return}
 if(k==='cycle-back'){stop();setPhase(4);return}
 if(k==='lang'){S.en=!S.en;set('pg-lang',L('zh','en'));let url=new URL(location.href);url.searchParams.set('lang',L('zh','en'));history.replaceState(null,'',url);$('#dialog').close();await render();return}
 if(k==='theme'){S.dark=!S.dark;header();followTab();draw();return}
 if(k.startsWith('goto-')){go(k.slice(5));return}
 if(S.loading)return;
 if(k.startsWith('guide-'))return guideAction(k,v,mod,api,text=>{forward=text;go('flow')});
 if(k==='source'){const stamp=serial;await evidence(['rules','results']);if(stamp===serial)source(v);return}
 if(k==='counter'||(k==='goresult'&&v==='counter')){stop();draw();await (await import('./counter.js')).show();return}
 if(k==='play'){
   if(S.play)stop();else{S.play=true;timer=setInterval(()=>{setPhase((S.t+1)%(mod?.frames?.()||20))},365)}
   draw();return
 }
 if(['snap','expand','zoomin','zoomout','resetcam'].includes(k)){
   const cam=['flow','fold'].includes(S.page)?'mca':S.page==='bench'?'bench':mod?.camera?.()||'point';
   if(k==='snap'){if(waitingForPhase())return toast(L('当前时相的流线尚未就绪，请重试或回到第 5 帧。','Wait for this frame or return to frame 5.'));if(S.page==='predict'&&S.filters.stale)return;screenshot();return}
   if(k==='expand'){expanded(!S.expanded);return}
   if(k==='resetcam')resetCam(cam);else if(S.cam[cam])S.cam[cam].z=num(S.cam[cam].z*(k==='zoomin'?1.17:.85),.5,3.3);
   draw();return
 }
 if(k==='report'||k.startsWith('export-')){
  stop();draw();const m=await import('./reports.js');await m.run(k,v,api);return
 }
 if(S.page==='image'&&k==='case-library'){await openTable(true);return}
 if(S.page==='image'&&k==='anatomy'){$('#dialog').close();switchAnatomy(v);await render();window.scrollTo(0,0);return}
 if(S.page!=='flow'){await mod?.action?.(k,v,el,api,e);return}
 switch(k){
   case 'ask':await assist(v,false);break;
   case 'case-library':stop();draw();await openTable();break;
   case 'anatomy':$('#dialog').close();switchAnatomy(v);await render();window.scrollTo(0,0);break;
   case 'case-image':S.im.tab='tof';S.im.currentRequest=true;go('image');break;
   case 'agent-cancel':cancel();break;
   case 'agent-mode':{
    modal(L('智能体的工具选择','Agent tool selection'),`<div class="content"><p>${L('默认由关键词、双语检索和计算工具回答。启用 Qwen 后，明确的数值请求和证据检索优先。无法匹配时，模型可以推荐工具。所有数字来自实际计算结果。','The default uses keywords, bilingual retrieval and numerical tools. With Qwen enabled, the model suggests a tool when the explicit request and evidence search do not match. Tools supply the reported numbers.')}</p>
    <p>${L('启用后首次调用模型会从本站加载 429 MB 权重，在本机运行。仅限已去标识科研问题。','The first Qwen request loads 429 MB of weights from this site. Inference runs on your device. Use de-identified research questions only.')}</p>
    <div class="row gap">${btn('nomodel',L('本地检索与工具','Local tools'),'search',S.ai?'':'primary')}${btn('modelroute',L('启用 Qwen','Enable Qwen'),'cpu',S.ai?'primary':'')}${isReady()?btn('unload-agent',L('释放模型','Unload'),'x','text'):''}</div></div>`);
    break}
   case 'modelroute':case 'nomodel':case 'unload-agent':S.ai=k==='modelroute';if(k==='unload-agent')await release();$('#dialog').close();agentPanel();$('#question').focus();break;
   case 'send':await assist($('#question').value);break;
   case 'clear':S.messages=S.messages.filter(x=>x.lang!==S.en);agentPanel();draw();break;
   case 'goresult':if(v.startsWith('scan__')){S.donorRequest=v.slice(6);go('image?mri')}else if(v.startsWith('operator__')){if(openOperator(v))go('fold');else toast(L('请在当前病例重新提问。','Ask again with the active case.'))}else if(v==='mesh'){S.buildMask=true;go('mesh')}else if(v==='library'){await openTable()}else if(v==='section'){S.mode='section';await render();$('#details').scrollIntoView({block:'center'})}else go(v);break;
   case 'mode':S.mode=v;await render();break;
   case 'inlet':S.dual=v==='dual';if(!S.dual){S.k=Number(v);S.matchFoldPreset=true}await render();break;
   case 'order':S.run=cohortRuns().filter(r=>r.order===Number(v)).at(-1).code;S.order=active().order;S.messages=[];await render();break;
   case 'seg':S.seg=v;S.mode='section';S.messages=[];await render();if(window.innerWidth<800)$('.flowblock')?.scrollIntoView({block:'start'});break;
   case 'labels':S.labels=!S.labels;await render();break;
   case 'peak':stop();setPhase(maxi(phases()));$('.flowblock').scrollIntoView({block:'center'});break;
   case 'flowcsv':{let a=document.createElement('a');a.href='./data/'+active().code+'_phases.csv';a.download='PulseGuard-'+active().code+'.csv';a.click();break}
   case 'how':modal(L('如何读图','Reading the viewer'),`<div class="content"><p>${L('拖动旋转，滚轮缩放，方向键也能旋转。按 Home 复位。播放时逐帧切换当前求解的最后一个心动周期内的 20 个时相，不含重复终点。','Drag or use arrow keys to rotate. Scroll to zoom and press Home to reset. Playback steps through the 20 distinct phases of the final simulated cycle.')}</p><p>${L('彩色曲线是同一时相速度场的瞬时流线，颜色表示速度大小。它们不代表单个血细胞的跨时相轨迹。点云显示网格顶点速度，色标超过 1.2 m/s 时饱和。','Colour encodes speed along instantaneous streamlines. These are snapshots of the field rather than tracked cells. Point mode shows mesh vertices. The scale saturates at 1.2 m/s.')}</p><p>${L('瘤颈视图的蓝色轮廓是当前截面，红色箭头为射流方向的二维投影。射流夹角始终按三维矢量计算。并排显示时右侧读数沿用最后一个单选入口。','The blue rim marks the section and the red arrow projects the jet direction onto the screen. Angles always use 3D vectors. The inspector retains the last selected inlet in comparison mode.')}</p></div>`);break;
 }
}
$('#skip').addEventListener('click',e=>{e.preventDefault();$('#main').focus()});
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');if(!el)return;
 e.preventDefault();action(el,e).catch(error)
});
document.addEventListener('input',e=>{if(e.target.id==='phase'){stop();setPhase(+e.target.value)}});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&S.expanded&&!$('#dialog').open&&!$('#labGuide')?.open)expanded(false);
 if(e.key==='Enter'&&e.target.id==='question'&&!e.isComposing){e.preventDefault();assist(e.target.value).catch(error)}
});
window.addEventListener('hashchange',()=>render(true));
window.addEventListener('resize',()=>{followTab();cancelAnimationFrame(resized);resized=requestAnimationFrame(draw)});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&S.play){stop();draw()}});
const observer=new ResizeObserver(()=>{cancelAnimationFrame(resized);resized=requestAnimationFrame(draw)});observer.observe($('#main'));
initWorkspaces(api);
render(true);

