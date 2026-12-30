import {componentQuestion,shapePattern} from './aneug_query.js';
import {L,S,ea,F} from './core.js';
import {findEvidence,isSafety,records} from './assist.js';
import {stabilityReply,requestedTrial,requestedView,unsupportedSelection} from './paired_stability.js';
import {ptvReply} from './ptv_qa.js';
import {pairedReading} from './human_qa.js';
import {researchReply} from './research_qa.js';

const indexPattern=/(?:\b(?:phase|frame|time ?point)\s*[#=:]?\s*(\-?\d+(?:\.\d+)?)|(?:第\s*)?(\-?\d+(?:\.\d+)?)\s*(?:时?相|帧))(?![\d.])/i;
const explicitRun=/stable[_ -]?\d|(?:case|病例|sub)[- ]?\d|(?:^|[^\d])(?:007|111|015|016|023|024|025|038|044|049|051)(?!\d)|\bp[12]\b|seed\s*\d/;
const currentText=/当前|这里|这(?:个|些|一|组|次|幅|条|项|页|张)|选中|选点|读数|现在|解释|本页|此(?:处|次|刻|项)|怎么看|全周期|(?:^|\b)(?:current|this|these|here|now|selected|reading|explain|interpret|my selection|on screen|right now)\b/;
const sources=/数据来源|引用|证据|参考文献|来源|出自|出处|\b(?:sources?|references?|evidence|citations?|papers?|where from)\b/;
export function phaseRequest(query,view){
 const text=query.normalize('NFKC').trim().toLowerCase();
 if(!view.frames||explicitRun.test(text)||isSafety(text))return null;
 if(!view.inlet&&(view.refs||[]).includes('PG42')&&(/\b(?:bt|ica)\b|基底动脉|颈内动脉|internal carotid|basilar|实测|通用|等均值|\b(?:generic|measured|scaled|matched mean)\b/.test(text)||requestedTrial(text)||requestedView(text)||unsupportedSelection(text)))return null;
 const m=text.match(indexPattern);
 const next=/下一(?:时?相|帧)|\bnext (?:frame|phase)\b/.test(text),prev=/上一(?:时?相|帧)|\bprevious (?:frame|phase)\b/.test(text);
 if(!m&&!next&&!prev)return null;
 if((m&&(next||prev))||(next&&prev)||[...text.matchAll(new RegExp(indexPattern,'gi'))].length>1)return {error:L('一次只能读取一个时相。','Choose one phase at a time.')};
 const n=m?Number(m[1]??m[2]):view.phase+(next?2:0);
 if(!Number.isSafeInteger(n)||n<1||n>view.frames)return {error:L('这组结果可读取的时相是 1 至 '+view.frames+'。','Choose an integer phase from 1 to '+view.frames+'.')};
 return {phase:n-1}
}
export function readingSummary(v){
 return (v.metrics.length?v.title+L('。',' · ')+v.metrics.map(([k,x])=>k+L(' ',' ')+x).join(L('，',', '))+L('。','. '):'')+v.note
}
export function guideAnswer(query,v,where=S.page){
 const raw=String(query).normalize('NFKC').trim(),q=raw.toLowerCase();
 if(isSafety(q))return {kind:'safety',text:L('本工具不能诊断、预测破裂或建议治疗。页面中的测量与计算值仅供研究复核。','This tool cannot diagnose, predict rupture or recommend treatment. Measurements and computation are for research review only.'),refs:['PG02']};
 const explicit=explicitRun.test(q);
 if(where==='audit'&&v.spatial&&!sources.test(q)&&!explicit){
   const x=v.spatial;
   if(/占比|分解|方向项|角度覆盖|directional|decompos|angle coverage/.test(q)){
    if(!v.ready)return {kind:'values',text:readingSummary(v),refs:v.refs};
    const eq='RMSE² = '+F(x.speed,3)+'² + '+F(x.dir,3)+'² ≈ '+F(x.rmse,3)+'² (mm/s)². ';
    const share=Number.isFinite(x.pct)?F(x.pct,1)+'%':'—';
    return {kind:'values',text:eq+L('方向误差项的平方占总平方误差的 '+share+'。该项按速率加权，与平均夹角不同。角度统计限于两速率均非零且达到 '+x.floor+' mm/s 的点，覆盖 '+F(x.coverage,1)+'% 的权重。','The directional share of squared error is '+share+'. This term weights directions by speed. Local angle estimates require nonzero speeds of at least '+x.floor+' mm/s and cover '+F(x.coverage,1)+'% of the weight.'),refs:v.refs}
   }
   if(/近壁|壁面|深部|wall|core/.test(q))return {kind:'values',text:L('剔除壁面和端口节点后，按到最近无滑移三角面的距离分区。近壁区包含距离不超过 '+x.width+' mm 的瘤内节点。','After excluding walls and ports, the near band includes interior sac nodes within '+x.width+' mm of the nearest no-slip triangle.'),refs:v.refs}
 }
 if(where==='workspace'&&/在线|本机|版本|差别|下载|哪些|offline|browser|desktop|local edition|connect/.test(q)&&!sources.test(q))return {kind:'values',text:readingSummary(v)+' '+L('在运行环境页可下载完整离线包，或先启动 Connect_CN.cmd 后连接本机。','Download the offline package here or start Connect_EN.cmd and pair the local tools.'),refs:v.refs};
 if(v.vertex&&!explicit&&!sources.test(q)&&!/插值|高阶|二次|vtk|solver|interpolat|quadratic/.test(q)&&/当前|这一帧|夹角|净流量|不平衡|节点|探针|速度|压力|pressure|vertex|velocity|probe|imbalance|jet angle|node/.test(q))return {kind:'values',text:readingSummary(v),refs:v.refs};
 if(where==='rules'&&v.inlet&&!explicit&&!/文献|参考|来源|引用|source|reference|evidence|pg\d+|p[12]|ptv|误差|误判|rmse|error|阈值|threshold|通量|逆流|截面|测量平面|量程|plane|venc|种子|门槛|体模/.test(q)){
   const g=v.inlet;
   if(/均值|平均|峰值|mean|peak|maximum inflow|周期多长|period|最高流量/.test(q)){
     const detail=g.curves.map(r=>r.name+L('　均值 ',' · mean ')+F(r.mean,3)+L('，峰值 ',', peak ')+F(r.peak,3)+L(' mL/s，位于第 ',' mL/s at phase ')+r.peak_phase+L(' 帧。','.')).join('\n');
     return {kind:'values',text:v.title+' · '+g.period+' ms\n'+detail+'\n'+v.note,refs:v.refs}
   }
   if(/能用|可以用|使用范围|适用|缩放|归一化|等均值|can i use|eligible|normaliz|scal(?:e|ing)|match(?:ed|ing)/.test(q))return {kind:'values',text:v.title+' · '+v.note,refs:v.refs};
   if(/流量|波形|inflow|flow rate|waveform/.test(q))return {kind:'values',text:readingSummary(v),refs:v.refs}
 }
 if(where==='tour'&&!explicit&&!/粒子|ptv|体模|临床样本|同人数据|两例|外部队列|phantom|replica|cohort|two patients|paired data/.test(q)&&/更准|准确性|能否证明|证明|谁准|哪个入口更|哪个更|精度|accurac|accurate|which (?:inflow|one)|prove|more reliable/.test(q)){
   return {kind:'values',text:v.note+' '+L('要比较准确性，需在同一病例取得未用于建模的瘤腔三向流速，并统一空间坐标与心动时相。现有两例在体空间留出位于其他动脉。','To compare accuracy, use three-component sac velocities from the same participant, withheld from modeling and matched in space and cardiac phase. The two in vivo spatial holdouts concern other arteries.'),refs:['PG02','PG07','PG42','PG43'],jump:'paired'}
 }
 const physical=ptvReply(q,where==='ptv'?S.ptv:null);
 if(physical)return {kind:'study',text:L(physical.zh,physical.en),refs:physical.refs,jump:physical.jump};
 if(where==='paired'&&!/^pg\d+/.test(q)){
  const side=stabilityReply(q,S.paired||null)||pairedReading(q,S.paired);
  if(side)return {kind:'study',text:L(side.zh,side.en),refs:side.refs,jump:side.jump}
 }
 if(!explicit&&(/(?:本页|当前|这些|此处).{0,10}(?:证据|来源|引用|参考文献)|(?:sources|evidence|references) (?:for |behind )?(?:this|these|current)|^(?:sources?|evidence|references?|来源|证据|出处|参考文献)[？?。!\s]*$/.test(q))){
  const docs=records().filter(x=>v.refs.includes(x.id));
  return {kind:'cites',text:docs.length?docs.map(a=>a.id+' · '+a.title).join('\n'):L('证据目录未载入。请重新加载。','The evidence index is unavailable. Retry when connected.'),refs:docs.map(a=>a.id)}
 }
 if(!explicit&&(/^(?:读数|解释当前选择|read selection|explain (?:these values|the selection))$/i.test(q)||phaseRequest(q,v)?.phase!=null))return {kind:'values',text:readingSummary(v),refs:v.refs};
 let ask=q;
 if(where==='aneug'&&v.prompt&&!shapePattern.test(q)&&!/(?:case|sub|病例)[- ]?\d/.test(q)&&(!explicit||/(?:seed|种子)\s*\d/i.test(q))&&(/合成点云|集成|留出误差|种子|aneug|synthetic|ensemble|holdout error|seed/.test(q)||componentQuestion.test(q)&&!/此点|该点|这个点|当前点|单点|选点|selected point|this point|pointwise|point angle/i.test(q))){
   const hasOwnSeed=/集成|平均|ensemble|(?:seed|种子)\s*[:=]?\s*\d|\b(?:129|230|331)\b/.test(q);
   ask=(hasOwnSeed?v.prompt.split(' ')[0]:v.prompt).toLowerCase()+' '+q
 }
 if(!explicit&&where==='paired'&&v.prompt&&/参考场|误差翻转|敏感性|reference sensitivity|margin/.test(q))ask=v.prompt.toLowerCase()+' '+q;
 const a=researchReply(ask);
 if(a&&(!currentText.test(q)||explicit||ask!==q||a.type==='sources'))return {kind:'study',text:L(a.zh,a.en),refs:a.refs||[],jump:a.jump||''};
 if(!explicit&&(currentText.test(q)||(!sources.test(q)&&/^(?:流量|相位|误差|读数|速度|选点|角度|体积|结果|测量|[a-z ]*(?:flow|error|value|angle|point|volume|speed|flux|metrics|rmse|result)s?)[?？。 ]*$/.test(q))))return {kind:'values',text:readingSummary(v),refs:v.refs};
 if(a)return {kind:'study',text:L(a.zh,a.en),refs:a.refs||[],jump:a.jump||''};
 const ids=[...new Set((raw.match(/\bPG\d{2}\b/ig)||[]).map(x=>x.toUpperCase()))];
 const pool=ids.length?records().filter(x=>ids.includes(x.id)):findEvidence(q).filter(x=>x.score>=1.25).slice(0,3);
 if(pool.length)return {kind:'search',text:pool.slice(0,3).map(x=>x.id+' · '+x.text).join('\n\n'),refs:pool.slice(0,3).map(x=>x.id)};
 return {kind:'none',text:L('没有找到足以回答这个问题的记录。可尝试病例号、测量名称或证据编号。需要操作血流分析时，可将问题送到主智能体。','No supporting record was found. Try a case ID, measurement name or evidence ID. To control the flow lab, send this question to the main agent.'),refs:[]}
}
export const kindTitle=k=>({values:L('当前读数','Selection'),study:L('研究计算','Study result'),search:L('相关证据','Related evidence'),cites:L('本页来源','Sources'),none:L('没有匹配记录','No match'),safety:L('使用范围','Scope'),phase:L('选择范围','Selection limits')})[k];
export function guideExport(entries,view,name){
 const docs=records(),refSet=new Set([...view.refs,...entries.flatMap(o=>o.refs)]);
 const body=(label,text)=>'<h3>'+ea(label)+'</h3><p>'+ea(text)+'</p>';
 return `<!doctype html><html lang="${L('zh-CN','en')}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'"><title>PulseGuard · ${ea(name)}</title><style>body{max-width:44rem;margin:2.75rem auto;padding:0 1.2rem;color:#19243c;font:16px/1.7 system-ui,sans-serif}header{border-bottom:2px solid #344ec4}p{white-space:pre-wrap;overflow-wrap:anywhere}small,strong,h3{color:#185690}h3{margin-bottom:0}h3+p{margin-top:.3em}section{border-bottom:1px solid #d9e4ef;padding:1em 0;break-inside:avoid}a{color:#304cbe}</style>
 <header><strong>PulseGuard · ${ea(name)}</strong><h1>${L('测量与问答记录','Measurements and questions')}</h1><p>${L('仅供研究，请复核输入与来源。','For research only. Review the inputs and references.')} · ${new Date().toISOString()}</p></header>
 <section>${body(L('导出时的选择','Selection at export'),readingSummary(view))}</section>
 ${entries.map(x=>'<section><small>'+ea(x.at)+' · '+ea(x.context)+' · '+ea(kindTitle(x.kind))+'</small>'+body(x.query,x.text)+'<strong>'+ea(x.refs.join(' · '))+'</strong></section>').join('')}
 ${[...refSet].some(k=>['PG56','PG57','PG61'].includes(k))?'<section><strong>AneuG-Flow · Wenhao Ding, Yiying Sheng, Simão Castro, Hwa Liang Leo and Choon Hwai Yap · NeurIPS 2025</strong><p>'+L('抽样、配准、推理与误差分析。改编的数据与可视化采用','Subsampling, alignment, inference and error analysis. Adapted data and visualizations are licensed under')+' <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> · <a href="https://huggingface.co/datasets/whding123/AneuG-Flow/tree/2253227047eab52ae5aba79b6b68cad71f368462">'+L('源数据','Source dataset')+'</a></p></section>':''}
   ${[...refSet].some(k=>['PG62','PG63'].includes(k))?'<section><strong>Miao Song, Simin Wang, Qian Qian, Yuan Zhou, Yi Luo, Xijun Gong · CMHA v1 · Figshare 2024</strong><p>'+L('重新采样并计算几何指标。','Resampled surfaces and calculated geometric measurements. ')+'<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> · <a href="https://doi.org/10.6084/m9.figshare.26965450.v1">'+L('源数据','Source dataset')+'</a></p></section>':''}
  <h2>${L('证据与参考','Evidence and references')}</h2>${docs.filter(d=>refSet.has(d.id)).map(d=>'<section>'+body(d.id+' · '+d.title,d.text)+'<small>'+ea(d.source)+'</small>'+(/^https?:\/\//i.test(d.url)?'<p><a rel="noreferrer" href="'+ea(d.url)+'">'+ea(d.url)+'</a></p>':'')+'</section>').join('')}</html>`
}
