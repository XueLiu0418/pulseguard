// These answers compare checked velocity fields for the same case and scoring support.
import {D,S,L,F} from './core.js';
import {signed,label,pairTitle} from './paired_labels.js';
const ICA=/(?:^|[^\d])007(?!\d)|\bica\b|颈内动脉|internal carotid/;
const BT=/(?:^|[^\d])111(?!\d)|\bbt\b|基底动脉|basilar/;
const other=/体模|台架|模体|phantom|aneug|synth|合成|(?:^|[^\d])0(?:15|16|23|24|25|38|44|49|51)(?!\d)|\bpg[- ]?0?1\b/;
const later=/八(?:个)?(?:周期|心动|拍)|(?:^|[^\d])8\s*个?(?:周期|心动|拍)|延长(?:计算|时长)|追加(?:的)?计算|\b(?:eight|8)[\s-]*(?:beats?|cycles?)\b|(?:beat|cycle)\s*(?:8|eight)\b|extended (?:run|solve)|longer (?:solve|run)|post.?hoc/;
export const requestedTrial=ask=>later.test(ask)?'extended':/边缘|锥化|\brim\b|taper/.test(ask)?'rim':/二次|二阶速度|\bp2\b|quadratic/.test(ask)?'quadratic':/细化|精细|加密|finer|refin/.test(ask)?'refined':/减半|加倍|half[\s-]*(?:step|dt)|doubl/.test(ask)?'double':/短周期|缩短|周期缩短|short/.test(ask)?'short':/测流面|测流位置|近远端|近端|远端|meter position|proximal|distal/.test(ask)?'meter':/一次速度|标准求解|基准|\bp1\b|linear|standard/.test(ask)?'standard':null;
export const requestedView=ask=>/前一(拍|周)|上一(周期|拍)|倒数第二(?:个)?(?:拍|周期)|previous(?! (?:frame|phase))|penultimate/.test(ask)?'previous':/全程非零|去零|非零|non[\s-]*zero/.test(ask)?'nonzero':/平移|移动截面|内移|inset|shift.*(?:plane|section)/.test(ask)?'inset':/内缩|腐蚀|erod|erosion|\bcore\b/.test(ask)?'core':/八点|8点|8[\s-]?point|\beight[\s-]?(?:point|sample|corner)|(?<!beat )(?<!cycle )\beight\b(?![\s-]*(?:beats?|cycles?))|box|average.*voxel/.test(ask)?/完整|全覆盖|full/.test(ask)?'full_box':'box':/完整覆盖|全覆盖|full (?:center|cell|voxel)/.test(ask)?'full_center':/共同体素|中心|center/.test(ask)?'center':null;
export const durationRequested=q=>later.test(q);
export function unsupportedSelection(q){
 if(other.test(q)||/中动脉|middle cerebral|\bmca\b/.test(q))return false;
 const ids=[...q.matchAll(/(?:\bcase|\bany|病例|患者|受试者|病人|编号)\s*[-#：:]?\s*(\d+)(?!\d)/gi)].map(m=>m[1]);
 const span=[...q.replace(/(?:\bcase|\bany|病例|患者|受试者|病人|编号)\s*[-#：:]?\s*\d+|(?:^|[^\d])(?:111|007)(?!\d)/gi,' ').matchAll(/(?:^|[^\d.])(\d+)\s*(?:个心动周期|个周期|拍|周期|beats?\b|cycles?\b)/g)].map(m=>Number(m[1]));
 return ids.some(k=>!['007','111'].includes(k))||span.some(k=>k>8)||/十二(?:拍|周期)|十六(?:拍|周期)|twelve (?:beats|cycles)|sixteen (?:beats|cycles)/.test(q)
}
const order=/阶次|速度阶|高阶|单元阶|二次速度|一次.*二次|p1.{0,12}p2|p2.{0,12}p1|\bp2\b|quadratic|element order|degree|higher.order/;
const cycle=/周期(?:差|间|变化|收敛|重复|性)|首尾差|相邻.{0,4}(?:拍|周期)|末两|最后.{0,5}周期|收敛|第[三四七八3478]周期|beat (?:change|difference|drift)|periodic|converg|last (?:two|2) (?:beats?|cycles?)|cycle (?:to cycle|change|drift|difference)|beat.to.beat/;
const reverse=/反转|变号|排序|翻转|反而|更差|改进了吗|更好|[差优]了|取决于|为什么|为啥|升阶|哪.*更|reverse|reversal|sign (?:flip|change)|flip|rank|worse|bett(er|est)|why|compare|versus|change sign|sensitive to/;
const zeros=/(?:零(?:流速|速度|矢量|向量)|全零|有多少.*为零|排除.{0,6}零|剔除.{0,8}零|去除零|zero (?:vec|voxel|spee|velocit)|remove.*zero|exclud.*zero)/;
const pct=x=>F(x,4)+'%';
const ms=x=>signed(x,2)+' mm/s';
const name=(k,en)=>k==='111'?'BT 111':'ICA 007';
const legend={generic:'G',scaled:'S',measured:'M',proximal:'P',distal:'D'};
const armList=(e,key)=>e.arms.map(k=>legend[k]+' '+pct(e.audit[k][key])).join(' · ');
export const availableRuns=(dataset,id)=>{
 const base=dataset?.cases?.[id]?.experiments,plus=dataset?.exploratory?.entries?.[id];
 return plus&&base?{...base,extended:plus}:base||{};
};
export const followupLabel=()=>L('八周期为查看 MRI 后追加的数值检查，与原四周期分列。','Eight beats were tested after viewing the MRI scores and are separate from the four-beat analysis.');
export function computeStability(set,id,view='center'){
 const pool=availableRuns(set,id);
 const names=['standard','quadratic',...(pool.extended?['extended']:[])];
 const calc=names.map(key=>{
  const job=pool[key],v=job?.scores?.[view],m=v?.contrasts?.measured_minus_generic,n=v?.contrasts?.measured_minus_scaled;
  if(!m||!n||!job.audit||job.arms.length!==3||!job.arms.every(a=>Number.isFinite(job.audit[a]?.cycle_difference_pct)&&Number.isFinite(job.audit[a]?.max_mass_pct)))return null;
  const z={key,job,v,mg:m.rmse_mm_s,ms:n.rmse_mm_s,angle:m.mean_angle_deg,as:n.mean_angle_deg,
   cycle:Math.max(...job.arms.map(a=>job.audit[a].cycle_difference_pct)),port:Math.max(...job.arms.map(a=>job.audit[a].max_mass_pct))};
  if(![z.mg,z.ms,z.port,z.cycle].every(Number.isFinite))return null;
  if(!['measured','scaled','generic'].every(k=>Number.isFinite(v.models?.[k]?.rmse_mm_s)))return null;
  if(Math.abs(z.mg-v.models.measured.rmse_mm_s+v.models.generic.rmse_mm_s)>1e-7||Math.abs(z.ms-v.models.measured.rmse_mm_s+v.models.scaled.rmse_mm_s)>1e-7)return null;
  return z
 });
 if(calc.some(x=>!x)||calc.some(x=>x.v.n_sac!==calc[0].v.n_sac||x.v.n_neck!==calc[0].v.n_neck||x.v.n_frames!==calc[0].v.n_frames||x.job.cells!==calc[0].job.cells))return null;
 return calc
}
const scope=(s,cn)=>cn?{'center':'共同体素中心','core':'内缩','box':'八点均值','full_box':'全覆盖八点','full_center':'全覆盖中心','inset':'内移平面','previous':'倒数第二周期','nonzero':'全程非零'}[s]:{'center':'common centers','core':'eroded','box':'eight-point means','full_box':'full voxels, means','full_center':'full voxels, centers','inset':'inset section','previous':'penultimate beat','nonzero':'nonzero'}[s];
const link=(id,job,mode,tab='agreement',arm='measured')=>'paired?case='+id+'&trial='+job+'&mode='+mode+'&arm='+arm+'&panel='+tab;
const reply=(zh,en,jump,refs=['PG64','PG45'])=>({type:'paired',zh,en,jump,refs});
export function stabilityReply(str,context=null){
 const q=str.normalize('NFKC').toLowerCase(),ica=ICA.test(q),bt=BT.test(q),loc=context?.id;
 if(other.test(q)||unsupportedSelection(q)||/敏感性阈值|参考场敏感性|打平|reference sensitivity|tie (?:the )?errors|margin|来源|论文|数据授权|source|reference field|(?:frame|phase)\s*#?\s*\d+|第\s*\d+\s*(?:个)?(?:时相|相位|帧)/.test(q))return;
 const extend=later.test(q),change=cycle.test(q),zero=zeros.test(q)&&!/全程非零|non[\s-]?zero (?:voxel|vector)/.test(q),test=order.test(q)&&(reverse.test(q)||/检验|比较|敏感|对比|vs\b/.test(q));
 const readout=/基准.*二次|比较阶次|比较两种阶次|比较周期|compare (?:the )?(?:two )?(?:orders|degrees|cycles)|求解设置|solve(r)? settings|p1\s+(?:and|vs.?|to)\s+p2/.test(q);
 if(!zero&&!test&&!extend&&!change&&!readout&&!(/变号|反转|排序|翻转|反而|rank reversal|sign flip/.test(q)&&/实测|入口|误差|measured|contrast|inlet|rmse|ranking/.test(q)))return;
 if(!ica&&!bt&&!loc&&!/在体|两例|两名|in vivo|paired|purr/.test(q))return;
 if(!ica&&!bt&&loc==='LOCAL')return reply('本机导入的数据未与公开病例建立关联。请先核验文件的周期、网格和来源。','The local import is not linked to a public case. Check the imported duration, grid and provenance.','',['PG43']);
 if(!D.paired?.cases||D.paired.quality_control_only)return;
 const both=ica&&bt||/两例|两个病例|both (?:patients|cases)|two patients/.test(q);
 const ids=both||(!ica&&!bt&&!loc)?['111','007']:[ica?'007':bt?'111':loc];
 if(ids.some(i=>!Object.hasOwn(D.paired.cases,i)))return;
 const view=requestedView(q)||context?.view||'center';
 const first=ids[0],base=availableRuns(D.paired,first),filter=ids.length===1?context:null;
 if(extend&&!test&&!change&&!zero&&!readout&&!reverse.test(q)&&/rmse|角度|(?:^| )angle|流量|通量|inward flux|误差|error|balance|守恒|端口|失衡|峰值|peak|waveform|流入量|inlet flow|mass|periodicity|numerical qc|数值质控|\d+\s*%/.test(q))return;
 if(extend&&ids.some(id=>!availableRuns(D.paired,id).extended))return reply('两个病例的八周期追加计算尚无完整核验结果。原四周期结果可在数值质控中复核。','The extended eight-beat comparison has no fully checked result yet. Review the original four-beat fields under Numerical QC.',link(first,'quadratic','center','diagnostic'));
 const job=extend?'extended':order.test(q)||test||readout?'quadratic':requestedTrial(q)||filter?.job||'standard';
 if(!Object.hasOwn(base,job))return;
 if(zero){
  const lines=ids.map(id=>{
   const e=availableRuns(D.paired,id)[job],raw=e?.scores.center,clean=e?.scores.nonzero;
   if(!raw||!clean||!raw.contrasts.measured_minus_generic||!clean.contrasts.measured_minus_generic)return;
   const n=raw.n_sac-clean.n_sac,nt=raw.zero_sac_samples,ph=raw.n_frames;
   const vals=r=>ms(r.contrasts.measured_minus_generic.rmse_mm_s)+' / '+ms(r.contrasts.measured_minus_scaled.rmse_mm_s);
   const prefix=name(id)+' · ';
   return [prefix+raw.n_sac+' 个瘤腔体素中有 '+n+' 个在至少一个时相为零，共 '+nt+'/'+raw.n_sac*ph+' 个体素时相对。'+(n===0?'取样不变。':(n*ph===nt?'这 '+n+' 个体素在全部 '+ph+' 帧均为零。':'')+'M−G / M−S 从 '+vals(raw)+' 变为 '+vals(clean)+'。'),
    prefix+n+' of '+raw.n_sac+' sac voxels have at least one zero vector ('+nt+'/'+raw.n_sac*ph+' voxel–frames). '+(n===0?'Sampling is unchanged.':(n*ph===nt?'All '+n+' are zero in all '+ph+' frames. ':'')+'M−G / M−S changed from '+vals(raw)+' to '+vals(clean)+'.')]
  });
  if(lines.some(a=>!a))return;
  return reply(lines.map(v=>v[0]).join('')+'仅敏感性分析排除零矢量，不能由零值推断血流停止。',lines.map(v=>v[1]).join(' ')+'Zero vectors were removed for a sensitivity check only. They cannot establish absence of flow.',link(first,job,'nonzero'),job==='extended'?['PG65','PG45','PG64']:['PG45','PG64'])
 }
 if(change&&!order.test(q)&&!extend&&!/阶次|升阶|比较两种阶次|element order|degree|比较阶次|求解设置|solver settings|翻转|反转|变号|reversal|flip|rank/.test(q)){
  const lines=ids.map(id=>{
   const e=availableRuns(D.paired,id)[job];
   if(!e||!e.arms.every(k=>Number.isFinite(e.audit?.[k]?.cycle_difference_pct)))return;
   return name(id)+' · '+(job==='extended'?'7→8':'3→4')+' · '+armList(e,'cycle_difference_pct')
  });if(lines.some(x=>!x))return;
  const v=lines.join(' / '),ref=job==='extended'?['PG65','PG64']:['PG64','PG46'];
  return reply(v+'。相邻周期速度差用末周期速度范数归一化。1% 是工程复核线，无法据此证明收敛。'+(job==='extended'?followupLabel():''),v+'. The change in center velocity is normalized by the final beat. The 1% review flag cannot establish convergence.'+(job==='extended'?' The longer calculation followed the initial MRI comparison.':''),link(first,job,view,'diagnostic',base[job].arms.at(-1)),ref)
 }
 const values=ids.map(id=>computeStability(D.paired,id,view));
 if(values.some(x=>!x||extend&&x.length<3))return reply('本次选择缺少可比较的完整结果，无法判断阶次效应。','Some results for this selection are unavailable. An order comparison is not possible.',link(first,'standard','center'));
 const draw=(i,zh)=>{
  const [a,b,d]=values[i],key=ids[i],step=view==='previous'?[3,7]:[4,8],r=extend?b:a,t=extend?d:b;
  const title=name(key)+' · '+scope(view,zh)+' · '+(extend?('P2 '+step.join('→')):('P1→P2 · '+step[0]+(zh?' 拍':' beats')));
  const reversed=r.mg*t.mg<0,trend=reversed?(zh?'排序反转':'ranking reversed'):(r.mg*t.mg===0?(zh?'出现并列':'a tie'):(zh?'排序未反转':'no reversal'));
  const angle=r.angle==null||t.angle==null?'':(zh?'方向误差差值 ':'Δ angle ')+signed(r.angle,3)+'° → '+signed(t.angle,3)+'°';
  const msg='M−G '+ms(r.mg)+' → '+ms(t.mg)+' ('+trend+') · M−S '+ms(r.ms)+' → '+ms(t.ms)+' · '+angle;
  const cyc=armList(t.job,'cycle_difference_pct'),h=t.key==='extended'?'7→8':'3→4';
  return title+'\n'+msg+'\n'+(zh?'P2 相邻周期速度差 ':'P2 beat change ')+h+' · '+cyc
 };
 const zh=ids.map((id,i)=>draw(i,true)).join('\n\n'),en=ids.map((id,i)=>draw(i,false)).join('\n\n');
 const qzh=extend?'八周期计算是在看到原始误差后追加的。与原四周期共享 MRI、网格和入口，不能增加患者数或证明周期收敛。':'相同网格与 MRI 上，改变速度插值阶次也可能改变数值稳定化的作用。相邻周期差与参照误差是不同量，不能把排序变化归因于某一个因素。';
 const qen=extend?'The longer runs followed inspection of the MRI scores. They reused the scans, mesh and inflows. They add no patients and cannot establish periodic convergence.':'A different velocity basis may also alter numerical stabilization on the same grid. Successive-beat drift and MRI disagreement are distinct. These runs cannot isolate a single cause of the ranking.';
 return reply(zh+'\nG 通用，S 等均值，M 实测。负差表示实测误差较低。'+qzh,en+'\nG generic, S mean-matched, M measured. Negative differences favor M. '+qen,link(first,extend?'extended':'quadratic',view,'diagnostic'),extend?['PG65','PG64','PG44']:['PG64','PG44','PG46'])
}

