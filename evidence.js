// An unavailable evidence record should affect only the questions or panels using it.
// A requested computation still requires its own reference data.
import {D,L,data,ea,btn,I} from './core.js';
import {runs,features} from './release.js';
import {pinnedPTV,digest} from './ptv_calc.js';
import {validIndex} from './cmha_calc.js';
const records={
  ptv:['粒子测速','Particle tracking','ptv/index.json'],cmha:['外部几何队列','External geometry'],
  paired:['在体对照','In vivo MRI'],meter:['测流复核','Flow metrology','metrology/summary.json'],
  bench:['台架测量','Bench data'],rules:['文献索引','References'],cohortStats:['队列统计','Cohort'],
  donors:['波形迁移','Donor waveforms'],results:['研究汇总','Findings'],opquery:['算子对照','Operator tests'],
  holdout:['留出评估','Holdout data'],oseen:['对流先验','Convection model'],transfer_set:['迁移评估','Transfer'],
  agComponents:['合成点云误差分解','Synthetic error decomposition','aneug_components.json'],
  aneug:['合成点云','Synthetic CFD','aneug/study.json']
};
const pairedOK=v=>!!v&&(v.quality_control_only===true||['007','111'].every(id=>v.cases?.[id]?.experiments?.standard?.scores?.center?.models?.measured));
import {usableComponents} from './aneug_query.js';
const accepted={
 ptv:v=>v?.schema==='pg-ptv/1'&&['007','111'].every(id=>v.cases?.[id]?.contrasts?.length===72),cmha:validIndex, agComponents:usableComponents,
 paired:pairedOK, meter:v=>['17','80','120'].every(id=>v.acquisitions?.[id]?.series), rules:v=>['zh','en'].every(k=>Array.isArray(v[k])),
 opquery:v=>runs.every(r=>!!v[r.id]),cohortStats:v=>!!v.primary, results:v=>Array.isArray(v.stress)&&Array.isArray(v.phase), donors:v=>!!v.rows&&!!v.results,
 aneug:v=>['stable_11','stable_10002','stable_10005'].every(k=>v.cases?.[k]?.models?.length===3)
};
const flowRecords=[...Object.keys(records).filter(k=>k!=='aneug'&&k!=='agComponents'&&(features.includes('bench')||k!=='bench')),...runs.map(r=>r.code)];
const missing=new Set();
export function dependencies(use='flow'){
 return use==='results'?['paired','meter','ptv']:use==='paired'?['paired']:flowRecords
}
export async function evidence(keys=flowRecords){
 return Promise.all([...new Set(keys)].map(async k=>{
  try{
   const v=k==='ptv'?(D.ptv=await pinnedPTV('index.json',digest)):await data(k,records[k]?.[2]);
   if(!v||typeof v!=='object'||(accepted[k]&&!accepted[k](v))){
    if(D[k]===v)delete D[k];throw Error('Unexpected record')
   }
   missing.delete(k);return true
  }catch{
   missing.add(k);return false
  }
 }))
}
export function missingEvidence(keys=flowRecords){return keys.filter(k=>missing.has(k)&&!D[k])}
export function notice(use){
 const pending=missingEvidence(Array.isArray(use)?use:dependencies(use));
 if(!pending.length)return '';
 const label=pending.map(k=>records[k]?L(...records[k]):k).join(L('、',', '));
 return `<div class="pg-unavailable" role="status">${I('circle-alert',16)}<span>${L('未能载入以下资料，相关结论暂不显示。','Results are unavailable for the following records.')} <b>${ea(label)}</b></span>${btn('evidence-retry',L('重新加载','Retry'),'rotate-ccw','tiny')}</div>`
}
