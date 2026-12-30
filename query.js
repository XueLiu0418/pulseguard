import {S,D,L,F,cases,active} from './core.js';
const has=(q,re)=>re.test(q);
export const asksOperator=q=>!(/pg[- ]?0?1\b/i.test(q))&&/oseen|stokes|对流模型|斯托克斯|点云|模型推理|预测模型|预测(误差|表现|精度)|神经网络|整例留出|单独留出|物理约束|纯监督|泛化|跨病例|零通量|留一法|锁定预测|盲测|neural|point[- ]?(cloud|model)|surrogate|operator|predict(?!ed risk)|held[ -]out|holdout|generaliz|projection|zero flux|locked test|physics loss/i.test(q);
export const isPeriod=q=>/rr\b|心动周期|时间尺度|真实周期|统一周期|周期.*896|896.*(实测|来源|为什么|周期|间期|period|cycle|measured)|cardiac period|cycle length|time scale/.test(q);
export function parsePhase(q,defaultIndex=S.t){
 const percent=q.match(/([+-]?[0-9]+(?:\.\d+)?)\s*%/),ms=q.match(/([+-]?[0-9]+(?:\.\d+)?)\s*(?:ms|毫秒)/);
 if(!percent&&!ms&&!/当前相位|当前时相|这一帧|本帧|current (frame|phase)|this phase/.test(q))return null;
 const t=percent?+percent[1]/5:ms?+ms[1]/44.8:defaultIndex;
 return t<0||t>20?-1:Math.round(t)%20
}
export function modelQuestion(q){
 const r=active(),caseName='SUB-'+r.id,tests=D.opquery[r.id];
 const family=has(q,/stokes|斯托克斯/)?'stokes':'oseen',label=family==='oseen'?'Oseen':'Stokes';
 const cut=has(q,/不校正|未校正|no (projection|correction)|without (projection|correction)/)?'none':has(q,/投影凸包|凸包校正|凸包投影|hull/)?'hull':has(q,/贴壁(校正|投影)|投影到贴壁|attached (projection|correction)|project.*attached/)?'attached':'none';
 const correction=({none:L('未作截面校正','no section projection'),hull:L('凸包校正','hull projection'),attached:L('贴壁校正','attached projection')})[cut];
 const refs=[...(r.transfer?['PG30']:[]),...(family==='oseen'?['PG29']:[]),'PG27','PG28'];
 const time=parsePhase(q),g=/通用|generic/.test(q),m=/外部|异源|移植|测量入口|实测|measured|transfer|mri|sub-0[12]\b/.test(q);
 let b=g===m?(time==null?null:S.k):g?0:1;
 const trace=q.match(/sub-0([12])\b/)?.[0];
 if(trace&&trace!==r.trace)return {text:L(caseName+' 的仿真只使用 '+r.trace+' 和通用波形。可从测流页导入 '+trace+' 进行预测，目前没有这一组合的仿真误差。',caseName+' was simulated with '+r.trace+' and the generic trace. Import '+trace+' from Flow MRI for a prediction without a matched reference.'),refs:['PG30','PG31'],jump:'image?mri',type:'inlet'};
 if(time===-1)return {text:L('请指定 0–100% 或 0–896 ms 范围内的时相。','Specify a phase in 0–100% or 0–896 ms.'),refs:['PG31'],jump:'fold',type:'fold'};
 const source=b===0?L('通用','generic'):b===1?r.trace:L('两入口平均','mean across inlets');
 const phase=time==null?L('全周期','cycle'):time*5+'%';
 const get=k=>{
    const x=tests[family+'_'+k+'_'+cut];
    if(b==null)return x[0].avg.map((v,j)=>(v+x[1].avg[j])/2);
    return time==null?x[b].avg:x[b].phases[time]
 };
 const main=get('weak'),other=get('data'),base=get('prior');
 const metric=v=>F(v[0])+' mm/s · '+F(v[1])+'° · '+F(v[2])+'%';
 const state=r.transfer?L('预测已在求解前锁定','predictions locked before simulation'):L('探索性留出检验','exploratory holdout');
 const header=[caseName,label,source,phase,correction].join(' · ');
 let text=header+'\n'+L('每行依次为瘤内矢量 RMSE、射流角误差和贴壁净流比。','Each row gives sac vector RMSE, jet angle error and attached residual.')+
 '\n'+L('无学习基线　','Baseline  ')+metric(base)+'\n'+L('纯监督　','Supervised  ')+metric(other)+'\n'+L('物理约束　','Physics  ')+metric(main);
 const arm=has(q,/基线|先验|baseline|prior/)?'prior':has(q,/监督|supervis/)?'data':'weak';
 if(time!=null){
    const v=get(arm);text+='\n'+L('所选模型射流 ','Selected model jet ')+'['+v.slice(3).map(t=>F(t,3)).join(', ')+'] m/s'
 }
 if(main[2]<base[2]&&main[1]>base[1])text+='\n'+L('本例净流比下降，但射流角误差增大。','The residual fell while jet angle error grew.');
 if(cut==='hull')text+='\n'+L('凸包有自由边，此处仅作错误约束的敏感性检查。','A free rim makes this hull constraint a sensitivity check only.');
 text+='\n'+L('参照为第二周期 P1/P1，','Reference is P1/P1 at cycle two, ')+state+L('。非患者准确度。','. No patient validation.');
 const model=arm==='prior'?family:(family==='oseen'?'oc_':'')+arm;
 const jump=['operator',r.id,model,cut,b??S.k,time??S.t].join('_'.repeat(2));
 return {type:'fold',refs,text,jump,run:r.code,k:b??S.k,seg:'distance',to:time,phase:time??S.t,summaryTag:source+' · '+phase}
}
export function openOperator(v){
 const [tag,id,model,cut,k,t]=v.split('__');
 if(tag!=='operator'||id!==active().id||!['oc_weak','oc_data','weak','data','stokes','oseen'].includes(model)||!['none','attached','hull'].includes(cut)||!['0','1'].includes(k)||!Number.isInteger(+t)||+t<0||+t>=20)return false;
 S.t=+t;S.k=+k;S.foldRequest={model,cut,source:cases[S.k]};delete S.foldTransfer;return true
}
