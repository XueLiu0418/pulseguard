import {D,F} from './core.js';
import {validIndex} from './cmha_calc.js';
import {why} from './cmha_text.js';
const target=/(?:\bcmha\b|外部.{0,4}(?:队列|几何|血管)|ct[a血管].{0,8}(?:队列|网格|几何|瘤颈|周长|边界)|\bc0\d\d(?:[-_][12])?\b|半像素|人工周长|external (?:surface|geometry|cohort)|manual circumference|half[- ]pixel)/i;
export function cmhaReply(q){
 if(!target.test(q))return null;
 const index=D.cmha,refs=['PG62','PG63'];
 const result=(zh,en,jump='cmha')=>({type:'cmha',refs,jump,zh,en});
 if(!validIndex(index))return result('CMHA 几何记录尚未载入，暂时无法核对。可打开外部队列页重试。','The CMHA geometry records are unavailable. Open the external cohort to retry.');
 if(/流速|射流|测流|波形|临床验证|4d.?flow|velocity|waveform|jet|inflow|clinical validation/.test(q))
 return result('CMHA 用来复核大脑中动脉瘤的几何。这里没有同一患者的上游和瘤腔流速测量，不能由周长或边缘覆盖率推断射流预测准确。两例配对 MRI 来自 PURR，部位均在大脑中动脉以外。','CMHA tests MCA aneurysm geometry. It provides no paired measurement of upstream and sac velocities for this study. Circumference and coverage cannot establish jet accuracy. The two paired PURR cases are outside the MCA.');
 const ids=[...q.matchAll(/(?:^|[^\da-z])c(\d{3})(?:[-_](\d+))?(?![\da-z])/gi)].map(m=>'C'+m[1]+(m[2]?'-'+m[2]:''));
 if(ids.length>1)return result('请一次指定一个 CMHA 编号，例如 C097。','Specify one CMHA lesion at a time, for example C097.');
 if(ids.length){
    const code=ids[0],r=index.rows.find(r=>r.case===code);
    if(!r){
       const alt=index.rows.filter(r=>r.cluster===code).map(r=>r.case).join(', ');
       return alt?result('此编号有多处病变，请选 '+alt+'。','Choose a lesion suffix for this participant, '+alt+'.'):result('找不到这个分析编号。C001 至 C003 仅用于开发。','This ID is outside the analysis. C001 through C003 were development cases.')
    }
    const a=r.variants.contacts,b=r.variants.source,href='cmha?case='+r.case+'&method=primary&px=0.5';
    if(a.status!=='ok'||b.status!=='ok'){
      const reason=a.status!=='ok'?a.status:b.status;
      return result(code+' 未进入预设的主分析。质控代码为 '+reason+'。该病变没有可替代的配对差值。',code+' was excluded from the primary comparison by the quality check '+reason+'. Its paired difference is missing.',href)
    }
    const text=F(r.contrasts.primary),ca=F(a.half_mid*100),cb=F(b.half_mid*100);
    const ma=r.manual?'人工周长 '+F(r.manual)+' mm，两个凸包的周长依次为 '+F(a.perimeter_mm)+' 与 '+F(b.perimeter_mm)+' mm。':'';
    const mb=r.manual?'Manual circumference was '+F(r.manual)+' mm. The two hulls measured '+F(a.perimeter_mm)+' and '+F(b.perimeter_mm)+' mm.':'';
    return result(code+' 的预设半像素比较中，体素接触带有 '+ca+'% 的边缘离壁超过 0.2246 mm，表面边界为 '+cb+'%，差 '+text+' 个百分点。'+ma,
    'At the preset half-pixel threshold in '+code+', '+ca+'% of the contact perimeter and '+cb+'% of the surface-rim perimeter lay more than 0.2246 mm inside the artery. The difference was '+text+' percentage points. '+mb,href)
 }
 const z=index.comparisons,a=z.primary;
 if(/周长|手工|人工|manual|circumferen|perimeter length/.test(q)){
   const m=index.circumference.metrics,x=[m.rim,m.source,m.contacts].map(v=>F(v.absolute_median_mm)).join(' / ');
   return result('在 '+a.patients+' 人中，空间边界、表面凸包和接触带凸包与人工测量的周长绝对差中位数分别为 '+x+' mm。测量共用表面模型，周长相近也可能处于不同平面。','Across '+a.patients+' participants, median absolute differences from manual circumference were '+x+' mm for the spatial rim, surface hull and contact hull. The measurements share a surface. Similar lengths can come from different planes.')
 }
 if(/间距|网格|细化|分辨率|减半|spacing|refin|resolution|grid/.test(q)){
   const y=z.resolution,m=F(y.median);
   return result('固定 0.2246 mm 的距离阈值。与表面边界相比，接触带的配对中位差由 '+F(a.median)+' 变为 '+F(z.fine.median)+' 个百分点。两网格共同纳入 '+y.patients+' 人，细网格减原网格的中位差为 '+m+' 个百分点。结果对采样间距敏感。','Keeping clearance at 0.2246 mm, the median contrast against the surface rim changed from '+F(a.median)+' to '+F(z.fine.median)+' pp when spacing was halved. On the '+y.patients+' shared participants the paired fine-minus-original difference was '+m+' pp. Sampling scale matters.','cmha?method=resolution&px=0.5')
 }
 if(/排除|质控|纳入|失败|screen|excluded|eligible|reject|quality/.test(q))return result('3 人用于开发。测试集有 96 人、102 处病变。15 处表面检查不通过，2 处接触带不连通，1 处平面拟合不明确。主分析最终为 79 人、84 处病变。','Three participants were reserved for development. Of 102 lesions in 96 test participants, 15 failed surface checks, two contact bands were disconnected and one fit was ambiguous. The main comparison included 84 lesions in 79 participants.');
 return result('CMHA 是独立的大脑中动脉瘤几何队列。'+a.patients+' 人的 '+a.lesions+' 处病变纳入比较。离管壁超过半个像素时，接触带减表面边界的腔内比例中位差为 '+F(a.median)+' 个百分点，95% 自助法区间 '+a.interval.map(x=>F(x)).join('–')+'。网格间距减半后，中位差为 '+F(z.fine.median)+' 个百分点。','CMHA is an external MCA geometry cohort. In '+a.lesions+' lesions from '+a.patients+' participants the median paired difference in perimeter more than half a pixel inside the lumen was '+F(a.median)+' pp, contacts minus surface rim. The 95% bootstrap interval was '+a.interval.map(x=>F(x)).join('–')+' pp. Halving grid spacing reduced the median contrast to '+F(z.fine.median)+' pp.')
}
