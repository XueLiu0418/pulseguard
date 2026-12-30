import {$,L,S,D,ea,nameOf,I,btn} from './core.js';
import {runs} from './release.js';
import {progressLabel} from './warm.js';
import {evidence,notice} from './evidence.js';
export function statusView(){
 const name=ea(nameOf(S.page));
 return `<section class="pg-transfer card pad" aria-live="polite" aria-busy="true">
 <div class="pg-transfer-title">${I('activity',20)}<h2>${name}</h2></div>
 <div class="pg-transfer-line"></div>
 <p id="pg-transfer-phase">${L('正在读取计算资料','Retrieving study records')}</p>
 <p class="fine">${L('可以先切换其他工具。网络中断时，请重新载入当前页面。','Other tools remain available. Retry this view if the connection stops.')}</p>
 <div class="row gap">${btn('retry',L('重试','Retry'),'rotate-ccw','tiny')} <a href="#workspace">${nameOf('workspace')}</a> <a href="#tour">${nameOf('tour')}</a> ${btn('pg-home',L('打开 SUB-023','Open SUB-023'),'','tiny')}</div></section>`
}
export function indicate(stamp,current){
 const at=Date.now(),live=()=>current()===stamp&&S.loading;
 let timer;
 const start=setTimeout(()=>{
  if(!live())return;
  if(!$('#pg-landing')||S.page!=='flow')$('#main').innerHTML=statusView();
  const node=$('#pg-transfer-phase');
  if(!node)return;
  timer=setInterval(()=>{
   if(!live()){clearInterval(timer);return}
   const t=Math.max(1,Math.round((Date.now()-at)/1000));
   node.textContent=L('正在读取计算资料','Retrieving study records')+progressLabel()+' · '+t+' s'
  },400)
 },360);
 return ()=>{clearTimeout(start);clearInterval(timer)}
}
export async function readyPage(name){
 const paths={
  audit:()=>import('./audit.js'),image:()=>import('./image.js'),fold:()=>import('./fold.js'),cohort:()=>import('./cohort.js'),bench:()=>import('./bench.js'),
  paired:()=>import('./paired.js'),results:()=>import('./results.js'),rules:()=>import('./rules.js'),config:()=>import('./config.js'),
  predict:()=>import('./predict.js'),mesh:()=>import('./mesh.js'),aneug:()=>import('./aneug.js'),cmha:()=>import('./cmha.js'),
  ptv:()=>import('./ptv.js'),tour:()=>import('./tour.js'),workspace:()=>import('./workspace.js')
 };
 let t;
 try{return await Promise.race([paths[name](),new Promise((_,no)=>{t=setTimeout(()=>no(Error(L('工具下载超时，请重新打开页面。','Tool download timed out. Reopen the page.'))),30000)})])}
 finally{clearTimeout(t)}
}
export function refreshNotice(){
 const n=$('#flow-missing');if(n)n.innerHTML=notice('flow')
}
export async function questionRecords(text,probe,id){
 // The local frame and safety responses require no additional records.
 if(probe.type==='safety')return;
 const basic=/^.{0,12}(最大夹角|最大射流夹角|射流夹角最大|本帧|当前时相|多少度|[0-9.]+\s*[%％]).{0,18}$/i.test(text)||/^(?:show |find |what is |at |when is )?(?:the )?(?:largest (?:jet )?angle|current (?:frame|phase)|\d+(?:\.\d+)?\s*%).{0,24}$/i.test(text);
 if(basic&&['phase','peak'].includes(probe.type)&&!id)return;
 const keys=['rules','results','donors'];
 const deps={fold:['opquery','transfer_set','oseen','holdout'],paired:['paired','meter'],ptv:['ptv','paired'],metrology:['meter'],cmha:['cmha'],bench:['bench'],cohort:['cohortStats'],aneug:['aneug','agComponents']};
 keys.push(...(deps[probe.type]||[]));
 if(/p[12]|一阶|二阶|离散|阶次|步长|周期数|timestep|time step|cycle|mesh order/i.test(text)||probe.type==='order')
   keys.push(...runs.filter(r=>r.id===(id||runs.find(r=>r.code===S.run)?.id)).map(r=>r.code));
 if(/粒子|ptv|particle/i.test(text))keys.push('ptv');
 if(/测流|计量|metrology|噪声|noise/i.test(text))keys.push('meter');
 if(/CMHA|外部几何|外部队列/i.test(text))keys.push('cmha');
 if(/台架|体模|bench|phantom/i.test(text))keys.push('bench');
 if(/111|007|同人|同一患者|配对|在体|临床|动脉瘤.*实测|Purr|paired|patient|in vivo|clinical/i.test(text))keys.push('paired');
 const need=keys.filter(k=>!D[k]);
 if(!need.length)return;
 await evidence(need);refreshNotice()
}

