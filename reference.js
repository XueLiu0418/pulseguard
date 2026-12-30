import {L,F,D,group,cardTitle,I} from './core.js';
const ids=['015','016','023','038','051','025','044','049','024'];
const cells=['12','15','22','25'];
const st={case:'049',metric:'vertex_mm_s'};
const sign=x=>Math.abs(x)<.005?'≈0':(x>0?'+':'−')+F(Math.abs(x),2);
const magnitude=x=>x<.005?'&lt;0.005':F(x,2);
const cases=()=>[['median5',L('前五例中位数','Median of first five')],...ids.map(k=>[k,k])];
const endpoints=()=>[['vertex_mm_s',L('速度 · 顶点','Velocity · vertices')],['integrated_mm_s',L('速度 · 体积分','Velocity · integral')],['jet_deg',L('射流角','Jet angle')]];
const download=(txt,name)=>'<a class="btn tiny" download href="./data/tests/cross_'+name+'.csv">'+I('download',14)+txt+'</a>';
const selection=(name,options)=>'<select aria-label="'+L('选择几何','Select geometry')+'" id="cxpick">'+options.map(([k,v])=>'<option value="'+k+'" '+(name===k?'selected':'')+'>'+v+'</option>').join('')+'</select>';
function annotation(id){
 if(id==='median5')return L('先计算各例配对差，再取五例中位数。表中各方法的中位数相减不一定等于图中差值。','Each column is a median across the five geometries. The median paired difference can differ from the difference of medians.');
 if(ids.slice(0,5).includes(id))return L('两出口 · 训练时整例留出。用于评价的几何没有参与该轮拟合。','Two outlets. This geometry was withheld from fitting in its fold.');
 if(id==='025')return L('三出口 · 单独评价。模型仅用前五例两出口几何训练。','Three outlets. Scored separately with a model fitted to the first five geometries.');
 return id==='024'?L('放宽纳入 · 血管连通性条件有调整。与严格筛查几何分开解读。','Relaxed inclusion. Connectivity criteria differed from the strict screen.'):L('严格纳入 · 两个入口的预测均在仿真前固定。','Strict transfer. Both predictions were fixed before the simulations.');
}
export function summary(z,model,metric){
 const d=z.contrasts[model][metric];
 const val=cells.map(c=>d['delta_'+c]);
 const a=val[0]*val[2]<0,b=val[1]*val[3]<0;
 const beats=val[0]*val[1]<0||val[2]*val[3]<0;
 return {val,a,b,beats,p:d.interaction,unit:metric==='jet_deg'?'°':'mm/s'};
}
function explanation(s){
 const v=s.a&&s.b?L('换阶次后，两周期排名均反转','Changing degree reverses the ranking at both beats'):
 s.a?L('换阶次后，第二周期排名反转','Changing degree reverses the ranking at beat 2'):
 s.b?L('换阶次后，第五周期排名反转','Changing degree reverses the ranking at beat 5'):
 L('换阶次后，排名未反转','Changing degree preserves the ranking');
 return '<h3>'+v+'</h3><p>'+ (s.beats?L('固定阶次后，改变周期数也可见排名反转。','Changing duration also reverses the ranking at a fixed degree.'):L('固定阶次后，改变周期数没有反转排名。','Changing duration alone does not reverse the ranking.'))+'</p>';
}
export function crossed(){
 const z=D.results.factorial;
 if(!z)return '';
 const i=st.case,k=st.metric,s=summary(z,i,k),v=s.val;
 const range=Math.max(...v.map(Math.abs),.01)*1.06;
 const row=(a,n)=>{const w=50*Math.abs(a)/range;
   return `<div class="cxbar"><span>P${cells[n][0]} · ${L('第 '+cells[n][1]+' 拍','beat '+cells[n][1])}</span><i><em style="width:${w}%;left:${a<0?50-w:50}%;background:var(--${a<0?'teal':'warm'})"></em></i><b>${sign(a)}</b></div>`};
 const distance=z.distances[i][k];
 const desc=i==='median5'?L('各例的配对差值取中位数','Median of paired differences'):L('每例平均两个入口','Averages over both inlets');
 return `<section class="card pad resect" id="crossorder">
 <h2 class="reshead"><span>05</span>${L('阶次和周期，哪个改变了结论？','Does the ranking depend on degree or duration?')}</h2>
 <p class="resbody">${L('每次评分都用同一组预测。只改变参照解的速度单元阶次（P1 或 P2）和仿真结束周期（第 2 或第 5 拍）。观察到 049 的反转后追加此检验。','The predictions stay fixed. The simulation reference varies by velocity degree (P1 or P2) and final beat (2 or 5). This analysis followed the initial reversal in 049.')}</p>
 <div class="spread gap"><label class="row">${L('几何','Geometry')} ${selection(i,cases())}</label>${group('cxmetric',endpoints(),k,L('评分方法','Scoring rule'),'small')}</div>
 <div class="rpair cxpair" aria-live="polite"><div>${cardTitle('network',L('物理学习 − Oseen 基线','Physics model − Oseen baseline')+' · '+s.unit)}
 <div class="cxbars">${v.map(row).join('')}</div>
 <div class="cxlegend"><span>${L('← 学习后误差更小','← Lower with learning')}</span><span>${L('基线误差更小 →','Lower at baseline →')}</span></div>
 <p class="fine gap-sm">${desc}　·　${annotation(i)}</p></div>
 <div class="cxnote">${explanation(s)}
 <div class="scroll"><table><thead><tr><th>${s.unit}</th><th>Oseen</th><th>${L('纯监督','Supervised')}</th><th>${L('弱形式','Weak loss')}</th></tr></thead>
 <tbody>${cells.map(c=>'<tr><td>P'+c[0]+' · '+c[1]+'</td>'+['oseen','data','weak'].map(m=>'<td>'+F(z.by_case[i][k][c][m],2)+'</td>').join('')+'</tr>').join('')}</tbody></table></div></div></div>
 <details class="rrefs"><summary>${L('两种参照解本身相差多少？','How different are the reference fields?')} · ${s.unit}</summary>
 <div class="scroll"><table><thead><tr><th>${L('固定条件','Held fixed')}</th><th>${L('比较对象','Comparison')}</th><th>${L('参照场差距','Distance')} · ${s.unit}</th></tr></thead><tbody>
 ${[['degree_2',L('第 2 拍','Beat 2'),'P1 ↔ P2'],['degree_5',L('第 5 拍','Beat 5'),'P1 ↔ P2'],['duration_P1','P1',L('第 2 ↔ 5 拍','Beat 2 ↔ 5')],['duration_P2','P2',L('第 2 ↔ 5 拍','Beat 2 ↔ 5')]].map(([a,b,c])=>'<tr><td>'+b+'</td><td>'+c+'</td><td>'+magnitude(distance[a])+'</td></tr>').join('')}
 </tbody></table></div>
 <p class="fine">${L('速度按壁面闭合的瘤囊计算。顶点评分使用体积权重，体积分还纳入 P2 边中点。角度为同相位射流的夹角。单元阶次也会改变数值稳定化，模拟时长不保证周期稳定。','Velocity is evaluated in the wall-bounded sac. Vertex scores use volume weights. Volume integration includes P2 edge values. Angles compare phase-matched jets. Degree may also affect stabilization. Duration does not establish periodicity.')}</p>
 </details>
 <div class="row gap">${download(L('逐入口评分','Scores by inflow'),'scores')}${download(L('配对差值','Paired differences'),'contrasts')}${download(L('参照场距离','Reference distances'),'reference_distances')}</div>
 </section>`;
}
export function bindCross(){
 const el=document.querySelector('#cxpick');
 if(el)el.onchange=()=>{st.case=el.value;refresh('cxpick')};
}
function refresh(control){
 const el=document.querySelector('#crossorder');
 if(!el)return;
 const expanded=el.querySelector('details').open;
 el.outerHTML=crossed();
 bindCross();
 const n=document.querySelector('#crossorder');
 n.querySelector('details').open=expanded;
 n.querySelector(control==='cxpick'?'#cxpick':'button[aria-pressed="true"]').focus({preventScroll:true});
}
export function setCrossMetric(name){
 if(endpoints().some(m=>m[0]===name)){st.metric=name;refresh('metric')}
}

