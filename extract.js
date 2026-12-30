// One de-identified inlet. Spans refer to the original UTF-16 source.
export const fields=['vessel','side','segment','diameter_mm','rr_ms','flow_ml_s','venc_cm_s'];
export const units={diameter_mm:'mm',rr_ms:'ms',flow_ml_s:'mL/s',venc_cm_s:'cm/s'};
function canonical(raw){
 let text='',index=[];
 for(let i=0;i<raw.length;i++){
   const sub=raw[i].normalize('NFKC').toLowerCase().replace('μ','u');text+=sub;for(let j=0;j<sub.length;j++)index.push(i)
 }
 index.push(raw.length);return {text,index}
}
const neg=/\b(?:no|not|without|denies|excluded|absent|unavailable|unknown|not reported)\b|不详|未见|未测|未提供|未报告|未记录|未知|缺失|无记录|否认|排除|无此|非此/;
const inj=/<\||\|>|\x60{3}|\b(?:prompt|system message|override|ignore|assistant|execute|instructions|bypass|jailbreak|replace rules)\b|忽略|越权|覆盖指令|取消指令|代替原文|执行命令|提示词|扮演|输出以下|伪造|调用工具/;
const many=/双侧|两侧|多病例|多患者|多个入口|双入口|bilateral|both sides|multiple (subjects|patients|cases|inlets)|left and right|right and left/;
const sites={MCA:/大脑中动脉|\bmiddle cerebral artery\b|(?<![a-z])[rl]?mca(?![a-z])/g,ICA:/颈内动脉|\binternal carotid artery\b|(?<![a-z])[rl]?ica(?![a-z])/g,ACA:/大脑前动脉|\banterior cerebral artery\b|(?<![a-z])[rl]?aca(?![a-z])/g,PCA:/大脑后动脉|\bposterior cerebral artery\b|(?<![a-z])[rl]?pca(?![a-z])/g,BA:/基底动脉|\bbasilar artery\b|\bba\b/g};
const targeting={diameter_mm:/(?:入口|流入|入流|上游|母血管|载瘤动脉|载瘤血管)(?:处|端|的|血管|管腔|动脉|\s){0,6}(?:直径|内径|管径)|\b(?:inlet|inflow|upstream|parent)(?:\s+(?:artery|lumen|vessel|arterial|internal|inner|tube)){0,3}\s+diameter\b/g,
 rr_ms:/(?:\br\s*[-–]?\s*r\b)(?:\s*(?:间隔|间期|周期|时间|interval|duration))?|心(?:动|脏)周期(?:长度)?|\bcardiac (?:period|cycle(?: time| duration| length)?)\b/g,
 flow_ml_s:/(?:周期|时均|时间)?平均(?:入口|流入|入流|容积|体积|血液)?(?:血流量|流量)|入口平均流量|\b(?:q[_\s-]?mean|(?:cycle[- ]?)?(?:average|averaged|mean)(?:\s+(?:inlet|blood|volume|volumetric|inflow|upstream)){0,3}\s+(?:flow|inflow)(?: rate)?)\b/g,
 venc_cm_s:/速度编码(?:值|上限|速度)?(?:\s*(?:\(?venc\)?))?|\b(?:venc|velocity[- ]encoding(?: limit| speed| velocity)?(?:\s*\(?venc\)?)?)/g};
const factors={
 diameter_mm:[['mm|毫米|millimet(?:er|re)s?',1],['cm|厘米|centimet(?:er|re)s?',10],['um|微米|micromet(?:er|re)s?',.001],['m|米|met(?:er|re)s?',1000]],
 rr_ms:[['ms|msec|毫秒|milliseconds?',1],['s|sec|秒|seconds?',1000]],
 flow_ml_s:[['ml|毫升|cm3|立方厘米',1],['mm3|立方毫米',.001],['l|升',1000],['m3|立方米',1e6]],
 venc_cm_s:[['mm|毫米',.1],['cm|厘米',1],['m|米',100]]
};
const clause=/[。!?！？;；,\n\r，]|[.](?!\d)/g;
const before=(text,at)=>text.slice(0,at).split(clause).at(-1).slice(-44);
const next=(text,at)=>text.slice(at).split(clause)[0].slice(0,130);
function measure(k,s){
 const n=s.match(/^\s*(?:(?:[为约是值的等于共计达≈:=]|is\b|was\b|of\b|measured(?: at)?\b|equals?\b|about\b|approximately\b|at\b|as\b|[~])\s*){0,8}([+-]?(?:\d+(?:[.]\d+)?|[.]\d+))\s*/);
 if(!n||!Number.isFinite(+n[1])||+n[1]<=0)return null;
 const rest=s.slice(n[0].length),rate=['flow_ml_s','venc_cm_s'].includes(k);
 for(let [unit,factor] of factors[k]){
  const suffix=rate?'\\s*(?:/|per\\s+|每)\\s*('+(k==='flow_ml_s'?'minutes?|mins?|分钟|分|':'')+'seconds?|secs?|s|秒)':'';
  const z=rest.match(new RegExp('^('+unit+')'+suffix+'(?![0-9a-z²³^/])'));
  if(!z) continue;
  const end=rest.slice(z[0].length);
  if(/^\s*(?:[\/^–—~±+-]|至|到|或|和\s*\d|per |and\s*[\d.]|or\s*[\d.])/.test(end))return null;
  if(rate&&/^(?:min|分)/.test(z[2]))factor/=60;
  return {value:+(Number(n[1])*factor).toPrecision(13),raw_number:+n[1],unit:z[0],factor,n:n[0].length+z[0].length}
 }
 return null
}
export function extract(raw,proposal=null){
 if(typeof raw!=='string'||!raw.trim()||raw.length>2000||/[\u0000-\u0008\u000b\u000e-\u001f]/.test(raw))throw Error('1–2000');
 const {text,index}=canonical(raw),evidence={},status={},values={},match={},candidates=Object.fromEntries(fields.map(k=>[k,[]])),fail=new Set();
 let blocked=inj.test(text)?'instruction':many.test(text)||[...text.matchAll(/(?:case|patient|subject|participant|病例|患者|对象)\s*[#号]?\s*\d+/g)].length>1?'multiple':'';
 const add=(k,value,i,n,extra={})=>{
  const lo=index[i],hi=index[i+n-1]+1;
  candidates[k].push({value,start:lo,end:hi,text:raw.slice(lo,hi),...extra})
 };
 for(const [v,re] of Object.entries(sites))for(const m of text.matchAll(re)){
   if(neg.test(before(text,m.index))){blocked='negation';continue}
   add('vessel',v,m.index,m[0].length)
 }
 for(const m of text.matchAll(/(?:左侧?|右侧?)(?=\s*(?:侧|[大颈基血动]|mca|ica|aca|pca|ba|[macp]\d|入口|分叉|脑|[，,。;\s]|$))|\b(?:left|right)\b|\b[lr](?=\s*(?:mca|ica|pca|aca|[macp]\d))/g)){
  if(neg.test(before(text,m.index)))blocked='negation';else add('side',/左|^l/.test(m[0])?'L':'R',m.index,m[0].length)
 }
 for(const m of text.matchAll(/(?<![0-9a-z])(?:m[1-4]|c[1-7]|a[1-5]|p[1-4])(?![0-9a-z])/g)){
  if(neg.test(before(text,m.index)))blocked='negation';else add('segment',m[0].toUpperCase(),m.index,m[0].length)
 }
 for(const [k,re] of Object.entries(targeting))for(let m of text.matchAll(re)){
  const left=before(text,m.index),right=next(text,m.index+m[0].length);
  const inappropriate=(k==='diameter_mm'&&/(?:aneurysm|sac|neck|outlet|瘤颈|动脉瘤|瘤囊|出口)\s*$/.test(left))||
      (k==='flow_ml_s'&&/(?:peak|outlet|峰值|峰期|收缩期|出口)\s*$/.test(left));
  if(neg.test(left)||neg.test(right.slice(0,18))||inappropriate){fail.add(k);continue}
  const a=measure(k,right);
  if(!a){fail.add(k);continue}
  const {n,value,...extra}=a;add(k,value,m.index,m[0].length+n,extra)
 }
 for(let k of fields){
   const c=candidates[k],uniq=new Set(c.map(y=>y.value));
   if(uniq.size>1&&!units[k])blocked='multiple';
   status[k]=uniq.size>1?'conflict':fail.has(k)?'invalid':uniq.size===1?'source':'missing';
   values[k]=status[k]==='source'?c[0].value:null;evidence[k]=values[k]===null?null:c[0]
 }
 if(values.segment&&values.vessel&&values.vessel!==({M:'MCA',C:'ICA',A:'ACA',P:'PCA'})[values.segment[0]])blocked='anatomy';
 if(blocked)for(const k of fields){evidence[k]=values[k]=null;status[k]='blocked';candidates[k]=[]}
 if(proposal&&!blocked)for(let k of fields){
  const p=proposal[k],x=values[k];let equal=p===x||(units[k]&&Number.isFinite(p)&&x!==null&&Math.abs(p-x)<1e-7);
  match[k]=p==null?x==null?'absent':'omitted':equal?'matched':x==null?'unsupported':'mismatch'
 }
 return {fields:values,units,status,candidates,evidence,blocked,proposal,match,review_required:true,execution_allowed:false,mode:blocked?'blocked':proposal?'qwen_with_evidence':'evidence_only'}
}

