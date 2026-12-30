import {S,D,F} from './core.js';
import {signed} from './paired_labels.js';
const trigger=/粒子(?:跟踪|追踪|测速|流速|测量)|颗粒追踪|粒子示踪|实体模型.{0,10}(?:速度|测速|测量|对照)|(?:速度|测速|测量).{0,10}实体模型|\bptv\b|particle.{0,14}(tracking|velocimetry)|model velocimetry|pg6[89]\b/i;
export function ptvReply(q,sel=S.page==='ptv'?S.ptv:null){
 const local=!!sel&&/(偏移|错位|错相|两种参照|实测平均场|更换参照|改变参照|参照.*反转|时间窗|shift|lag|align|two references|switch.*reference|mean field|time windows?|window length)/i.test(q);
 if(!trigger.test(q)&&!local)return;
 const t=q.toLowerCase(),id=/007|颈内|\bica\b|carotid/.test(t)?'007':/111|基底|\bbt\b|basilar/.test(t)?'111':sel?.id||'111';
 const b=/m\s*[−-]\s*g|通用|generic/.test(t)&&!/等均值|matched|scaled|m\s*[−-]\s*s/.test(t)?'generic':/等均值|matched|scaled|m\s*[−-]\s*s/.test(t)?'scaled':sel?.base||'scaled';
 const job=/p2|二次|quadratic/.test(t)?'quadratic':/细化|refined|finer/.test(t)?'refined':/半步|时间步减半|half step/.test(t)?'double':/缩短周期|shorter period/.test(t)?'short':/边缘衰减|rim taper/.test(t)?'rim':/标准|基准解|standard/.test(t)?'standard':sel?.job||'standard';
 const support=/非零|nonzero/.test(t)?'nonzero':/边缘权重|reweight|boundary/.test(t)?'boundary':/严格|strict/.test(t)?'strict':sel?.mask||'strict';
 let jump='ptv?case='+id+'&trial='+job+'&mask='+support+'&vs='+b;
 const out=(zh,en)=>({type:'ptv',refs:['PG68','PG69','PG43'],jump,zh,en});
 const ids=[...t.matchAll(/(?:\bcase|病例|患者|受试者|病人|编号)\s*[-#：:]?\s*(\d+)(?!\d)/gi)].map(m=>m[1]);
 if(ids.some(k=>!['007','111'].includes(k))||/中动脉|middle cerebral|\bmca\b/.test(t)){
  jump='ptv';return out('粒子测速分析只有 111 基底动脉尖和 007 颈内动脉两个实体模型。当前指定的几何未纳入。','The physical study covers only models 111 (basilar tip) and 007 (internal carotid). The requested geometry was not included.')
 }
 if(/重复|复测|重扫|独立|临床|病人|患者|来源|验证|patient|repeat|rescan|clinica|independen|validat|where|source/.test(t)&&!/误差|error|lag|错位|偏移/.test(t))return out(
 '不是独立的患者复测。两套粒子跟踪测速取自相应几何的实体模型，边界条件参考原在体扫描。基底动脉尖 304 帧、颈内动脉 357 帧，均非大脑中动脉。','There was no independent patient rescan. Particle tracking used two physical models with boundaries informed by the original in vivo scans. There are 304 basilar-tip and 357 carotid frames. Neither is MCA.');
 if(/八周期|八拍|8\s*(拍|周期|cycles?|beats?)|eight.beat|meter.*(plane|position)|测流面位置/.test(t))return out('PTV 仅对照原四周期的六种求解设置。测流面位置试验与追加八周期计算不在该方案内。','PTV covers six original four-beat settings. The metering-plane and eight-beat follow-up runs were outside that comparison.');
 const entry=D.ptv?.cases?.[id],rows=entry?.contrasts?.filter(r=>r.job===job&&r.support===support&&r.baseline===b),k=b==='scaled'?'S':'G';
 if(rows?.length!==2)return out('请打开粒子测速页加载所选结果。该项将同一组四周期预测分别与实体模型及在体 MRI 对照。','Open particle velocimetry to load the selected values. The same four-beat fields are compared against physical and in vivo measurements.');
 const ptv=rows.find(x=>x.reference==='ptv'),mri=rows.find(x=>x.reference==='mri');
 const c=entry.area+' '+id+' · '+job+' · '+support+' · M − '+k+'　';
 if(/偏移|错位|错相|时间窗|对齐|lag|shift|ali[g]n|time window|window length|timing|pg69/.test(t)){
  const lag=r=>r.reference.toUpperCase()+' ['+signed(r.lag_min,1)+', '+signed(r.lag_max,1)+'] ('+F(100*r.negative_fraction,2)+'%)';
  const data=c+lag(mri)+' / '+lag(ptv)+' mm²/s². ';
  return out(data+'分别将记录窗归一并平移。区间是均方误差差值范围，括号是差值小于零的偏移占比，不能当作获益概率。',data+'Each window was normalized and shifted. Ranges show MSE differences and parentheses give the share of shifts below zero. These shares do not estimate a probability of benefit.')
 }
 const fmt=r=>r.reference.toUpperCase()+' '+signed(r.rmse_difference_mm_s,3)+' mm/s, '+signed(r.angle_difference_deg,4)+'°';
 const data=c+fmt(mri)+' / '+fmt(ptv)+'. ';
 const flip=ptv.rmse_difference_mm_s*mri.rmse_difference_mm_s<0;
 return out(data+'依次为瘤腔平均场 RMSE 和截面角误差的变化。负值表示实测入口 M 误差更低。'+(flip?'换参照后，速度误差的排序反转。':'两种参照的速度误差排序一致。'),
 data+'Changes are in mean-field sac RMSE and angular error. Negative favors measured inflow M. '+(flip?'Changing reference reverses the velocity ranking.':'The velocity ranking agrees across references.'))
}
