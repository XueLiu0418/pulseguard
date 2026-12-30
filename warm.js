import {D,S,active,L,ea,btn,data,cases,$} from './core.js';
import {networkStatus} from './resource.js';
import first from './first.js';
// Keep a single, complete, paired frame apart from the full fields. Partial
// curves must never enter D as whole simulations or be used for data exports.
export function prime(){
 if(!D.mca)D.mca=first.geometry;
 if(!D.p2_dt)D.p2_dt=first.run
}
export function streaming(){
 return S.page==='flow'&&active().code==='p2_dt'&&D.p2_dt===first.run&&D.mca===first.geometry&&['flow','section'].includes(S.mode)
}
export function instantFrame(i){
 return streaming()&&S.t===first.frame?(i?first.trace:first.generic):null
}
const wanted=()=>streaming()?(S.dual?[0,1]:[S.k]).map(k=>'p2_dt_'+cases[k]).filter(key=>!D[key]):[];
export function waitingForPhase(){return S.t!==first.frame&&!!wanted().length}
export function progressLabel(keys){
 const rows=networkStatus().filter(a=>!keys||keys.includes(a.name));
 if(!rows.length)return '';
 const amount=rows.reduce((sum,x)=>sum+x.bytes,0),known=rows.every(x=>x.size),total=rows.reduce((sum,x)=>sum+x.size,0);
 return ' · '+(known?Math.min(99,Math.floor(amount*100/total))+'%':amount>=1024?Math.round(amount/1024)+' kB':rows.length+L(' 项',' file(s)'))
}
let failures=new Map(),timer;
export function paintProgress(){
 const host=$('#pg-cycle-status');if(!host)return;
 const keys=wanted();
 if(!keys.length){host.hidden=true;host.innerHTML='';return}
 const failed=keys.filter(k=>failures.has(k)),b=keys.map(k=>k+'.json');
 host.hidden=false;
 const text=failed.length?L('完整流线读取中断。','The full streamlines did not load.'):L('正在载入全部流线','Loading streamlines')+progressLabel(b);
 const exact=S.t===first.frame;
 const hint=exact?L('第 5 帧可旋转，20 帧读数均可查看。','Rotate frame 5 or inspect all 20 readings.'):L('暂显本帧截面、射流和实算读数。','The section, jet and readings show the selected phase.');
 const next='<'+'span>'+text+' '+hint+'</span>'+(failed.length?btn('cycle-retry',L('重试','Retry'),'rotate-ccw','tiny'):'')+(!exact?btn('cycle-back',L('回到第 5 帧','Frame 5'),'','tiny'):'');
 if(host._last!==next||!host.firstChild){host._last=next;host.innerHTML=next}
}
export function haltProgress(){clearInterval(timer)}
export function loadCycle(draw){
 haltProgress();
 const keys=wanted();if(!keys.length){paintProgress();return}
 const node=$('#pg-cycle-status');
 const current=()=>node&&node===$('#pg-cycle-status')&&!S.loading;
 keys.forEach(k=>failures.delete(k));
 timer=setInterval(()=>{if(current())paintProgress()},500);
 paintProgress();
 Promise.all(keys.map(async key=>{
  try{await data(key);failures.delete(key)}
  catch(e){failures.set(key,ea(e.message))}
  if(current())draw()
 })).finally(()=>{if(current()){haltProgress();paintProgress()}})
}

