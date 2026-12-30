import {D,F} from './core.js';
export const shapePattern=/\bstable[_ -]?(\d+)(?!\d)/i;
export const componentQuestion=/误差分解|分解误差|方向(?:误差|项|占比|分量)|方向.{0,12}速率|速率(?:误差|项|分量)|速率.{0,12}方向|误差.{0,8}(?:分项|占比)|\bdirection(?:al)?(?:\s+(?:term|error|share|component))?\b|\bspeed\s+(?:term|error|share|component)|error (?:budget|split|decomposition)|decompose/i;
export const isAneuGQuery=ask=>shapePattern.test(ask)||/合成点云|(?:aneug|跨几何).{0,22}(?:合成|点云|泛化|留出|误差|种子|校验|预测|推理|transfer|check|holdout|error|score|generaliz|test)|(?:合成|点云).{0,10}跨几何|(?:synthetic|aneug).{0,15}(?:cfd|point cloud|unseen shape)/i.test(ask)||(/aneug|跨几何|合成几何|合成流场|synthetic (?:benchmark|shapes?|data)/i.test(ask)&&componentQuestion.test(ask));
const dataRows=entry=>entry&&[entry.speed_rms_m_s,entry.direction_rms_m_s,entry.rmse_m_s,entry.direction_pct].every(Number.isFinite)&&entry.rmse_m_s>0&&Math.min(entry.speed_rms_m_s,entry.direction_rms_m_s)>=0&&Math.abs(Math.hypot(entry.speed_rms_m_s,entry.direction_rms_m_s)-entry.rmse_m_s)<1e-10&&Math.abs((entry.direction_rms_m_s/entry.rmse_m_s)**2*100-entry.direction_pct)<1e-7;
export const usableComponents=doc=>['stable_11','stable_10002','stable_10005'].every(k=>['nearest',129,230,331,'ensemble'].every(id=>dataRows(doc?.components?.[k]?.[id])));
const refs=['PG56','PG57'];
function detail(id,s,a,r,jump){
 const components=D.agComponents?.components?.[id],x=components?.[s],b=components?.nearest;
 const row={type:'aneug',refs:['PG61','PG56','PG57'],jump};
 if(!dataRows(x)||!dataRows(b)||Math.abs(x.rmse_m_s-a.rmse)>1e-10||Math.abs(b.rmse_m_s-r.nearest.rmse)>1e-10)return {...row,zh:id+' 的误差分解未载入或未通过一致性检查。请刷新后重试。',en:'The error components for '+id+' are unavailable or failed the consistency check. Refresh and try again.'};
 const triple=v=>[v.speed_rms_m_s,v.direction_rms_m_s,v.rmse_m_s].map(q=>F(1000*q,1)).join(' / ')+' mm/s';
 const share=F(x.direction_pct,2)+'%';
 const mixed=x.rmse_m_s<b.rmse_m_s&&x.direction_rms_m_s>b.direction_rms_m_s;
 return {...row,
 zh:id+'，'+(s==='ensemble'?'向量平均':'训练种子 '+s)+'。全周期速率项、方向项、总矢量 RMSE 依次为 '+triple(x)+'，最近点对照为 '+triple(b)+'。方向项占模型总平方误差的 '+share+'。'+(mixed?'总误差下降，方向项却上升。':'')+'两项的平方相加等于总误差的平方。方向项受速度大小影响，不能直接换算成角度。仅用于合成几何。',
 en:id+', '+(s==='ensemble'?'vector ensemble':'seed '+s)+'. Full-cycle speed term, direction term and total vector RMSE are '+triple(x)+', versus '+triple(b)+' for the nearest-point control. Direction accounts for '+share+' of the model’s squared error. '+(mixed?'Total error falls while the direction term rises. ':'')+'The squared terms add to squared RMSE. The direction term depends on speed and cannot be read as an angle. Synthetic geometry only.'};
}
export function aneugReply(ask){
 const named=ask.match(shapePattern)?.[1],id='stable_'+(named||'11'),specific=ask.match(/(?:seed|种子)\s*[:=]?\s*([+-]?\d+(?:\.\d+)?)/i)?.[1];
 const seed=ask.match(/\b(?:129|230|331)\b/)?.[0],ensemble=/平均|集成|ensemble/i.test(ask);
 const s=specific||seed||(ensemble?'ensemble':'129');
 const unknown={type:'aneug',refs,jump:'aneug'};
 if(!['stable_11','stable_10002','stable_10005'].includes(id)||!['129','230','331','ensemble'].includes(s))return {...unknown,zh:'可选几何为 stable_11、stable_10002 和 stable_10005，训练种子有 129、230、331，也可以选择向量平均。',en:'Choose stable_11, stable_10002 or stable_10005, and seed 129, 230, 331 or the vector ensemble.'};
 if(new Set([...ask.matchAll(new RegExp(shapePattern.source,'ig'))].map(m=>m[1])).size>1||new Set(ask.match(/\b(?:129|230|331)\b/g)).size>1||ensemble&&seed)return {...unknown,zh:'请每次指定一个合成几何和一种训练设置。可在跨几何泛化页查看全部组合。',en:'Choose one synthetic geometry and one fit per request. Open the study for the full comparison.'};
 const r=D.aneug?.cases?.[id],a=r&&(s==='ensemble'?r.ensemble:r.models?.find(v=>v.seed===+s)?.scores);
 const jump='aneug?id='+id+'&seed='+s;
 if(![a?.relative,a?.rmse,r?.nearest?.relative,r?.nearest?.rmse].every(Number.isFinite))return {...unknown,jump,zh:id+' 的校验分数未载入。请打开该几何或重新加载。',en:'Verified scores for '+id+' are unavailable. Open that shape or reload.'};
 if(componentQuestion.test(ask))return detail(id,s,a,r,jump);
 const source=/校验|检查字段|原始字段|tensor|integrity|checksum|verify|verified/.test(ask);
 let zh=id+'，'+(s==='ensemble'?'向量平均':'训练种子 '+s)+'。整周期相对 L₂ 误差 '+F(a.relative*100,2)+'%，矢量 RMSE '+F(a.rmse*1000,1)+' mm/s。最近点对照为 '+F(r.nearest.relative*100,2)+'%。';
 let en=id+', '+(s==='ensemble'?'field ensemble':'seed '+s)+'. Cycle relative L₂ error is '+F(a.relative*100,2)+'% and vector RMSE is '+F(a.rmse*1000,1)+' mm/s. The nearest-point control gives '+F(r.nearest.relative*100,2)+'%. ';
 if(source){zh='固定版本中的张量名称和 CRC 均通过核对，三例共 23,592,960 个参考速度分量与原始抽样完全一致。';en='Tensor names and CRCs were checked against the pinned source. All 23,592,960 sampled velocity components matched. '}
 return {type:'aneug',refs,jump,zh:zh+'三例都是合成几何。可在本机重算每例 80 相、32,768 点的误差，不能由此推断患者准确率。',en:en+'Run all 80 phases and 32,768 points locally. These three synthetic shapes cannot establish patient accuracy.'}
}

