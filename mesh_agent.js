import {L,F,segTitle,avg} from './core.js';
import {portPoint} from './mesh_io.js';
export const labelPair=(a,b,k)=>F(a,k)+' / '+F(b,k);
export const dist=(p,q,i)=>Math.hypot(q[i]-p[i],q[i+1]-p[i+1],q[i+2]-p[i+2]);
const change=/最大(?:的)?(?:速度|流速|速度矢量|矢量|向量)?(?:差|变化|差异)(?:点|节点|位置|处)?|(?:两入口|双入口|变化|差异|速度差)(?:差异)?最大(?:的)?(?:点|节点|位置|处)|\b(?:largest|maximum|max|biggest)\s+(?:velocity |speed |vector )?(?:vector )?(?:change|difference|delta)\b/i;
const node=/(?:\b(?:node|vertex)(?: id)?|节点(?:编号|号|id)?|顶点(?:编号|号|id)?)\s*[#:=]?\s*(-?\d+(?:\.\d+)?)/gi;
export function parseVertex(q,phaseRequest,v){
 const found=[...q.matchAll(node)],diff=change.test(q);
 if(/最大(?:矢量|速度|的)?误差|误差最大|worst (?:point|error)|(?:maximum|largest|max) (?:vector |velocity )?error/.test(q))return {error:L('此处只有两种入口的数值解，没有独立实测参照。可问“最大矢量差点”。','These are two inflow solutions with no independent measurement. Ask for the largest vector difference.')};
 if(diff&&/速率|\bspeed\b/.test(q))return {error:L('最大矢量差与最大速率差含义不同。可问“最大矢量差点”定位前者。','Speed and vector differences differ. Ask for the largest vector difference to locate the latter.')};
 if(found.length+Number(diff)>1)return {error:L('一次选择一个节点。','Choose one vertex at a time.')};
 if(!diff&&!found.length){
   if(/(?:node|vertex)(?: id)?\s*[#:=]|(?:节点|顶点)(?:编号|号|id)?\s*[#:=]|(?:节点|顶点|node|vertex)\s*\d/i.test(q))return {error:L('请输入有效的节点编号。','Enter a valid vertex ID.')};
   return null
 }
 const t=phaseRequest(found.length?q.replace(found[0][0],' '):q,v);
 if(t?.error)return t;
 return {phase:t?.phase,point:diff?{kind:'delta'}:{kind:'node',index:Number(found[0][1])}}
}
export function resolveVertex(s,point,t){
 if(!s?.box?.config||s.tab!=='result'||!Number.isInteger(t)||t<0||t>=20)return {error:L('请先打开已求解结果。','Open a solved field first.')};
 const n=s.box.base.anatomy.nodes;
 if(point.kind==='node'&&Number.isSafeInteger(point.index)&&point.index>=0&&point.index<n)return {i:point.index};
 if(point.kind!=='delta')return {error:L('节点 ID 从 0 到 '+(n-1)+'，请输入整数。','Enter a vertex ID from 0 to '+(n-1)+'.')};
 const [a,b]=s.box.view.uv;
 let max=-1,i=0;
 for(let j=0;j<n;j++){
   const d=dist(a,b,3*(n*t+j));if(d>max){max=d;i=j}
 }
 return {i,delta:max}
}
export function reading(s,t,label,extra=''){
 const {view:v,base:b,config:c}=s.box,j=s.probe,n=b.anatomy.nodes,k=s.seg;
 const index=t*n+j,i=3*index;
 const [a,m]=v.uv,r=b.report;
 const vel=p=>[p[i],p[i+1],p[i+2]].map(x=>F(x,5)).join(', ');
 const both=(fn,k)=>labelPair(fn(r.general),fn(r.measured),k);
 const metrics=[
  [L('截面','Section'),segTitle(k)],
  [L('相位','Phase'),(t+1)+'/20 · '+(5*t)+'% · '+F(c.period_ms*t/20,2)+' ms'],
  [L('射流夹角','Jet angle'),F(r.angles[k][t],4)+'°'],
  [L('周期平均角度','Mean angle'),F(avg(r.angles[k]),4)+'°'],
  [L('瘤颈流入量 A / B','Neck inflow A / B'),both(u=>u[k].qin[t],4)+' mL/s'],
  [L('当前瘤颈不平衡','Neck imbalance now'),both(u=>u[k].fraction[t],3)+'%'],
  [L('周期最大端口不平衡','Peak port imbalance'),both(u=>Math.max(...u.mass_pct.map(Math.abs)),4)+'%'],
  [L('节点编号','Vertex ID'),String(j)+' (0–'+(n-1)+')'],
  ['RAS · mm',portPoint(v,j).map(x=>F(x,4)).join(', ')],
  [L('速度 A','Velocity A'),vel(a)+' m/s'],
  [L('速度 B','Velocity B'),vel(m)+' m/s'],
  [L('速度矢量差的模','Vector difference'),F(dist(a,m,i),6)+' m/s'],
  [L('压力 A / B','Pressure A / B'),labelPair(v.pressure[0][index],v.pressure[1][index],3)+' Pa']
 ];
 const note=L('A 是通用入口，B 是输入波形。节点按网格原始 ID 从 0 编号。最大矢量差在当前帧的全网格顶点中搜索，不含二次单元边中点。两个数值解之间的差异不能判断哪一个更接近实测。','A is generic and B is the supplied wave. Vertex IDs start at 0. The largest difference is evaluated at all mesh vertices in this phase and excludes quadratic edge midpoints. Comparing the two solutions cannot establish accuracy against measurements.')+(extra?' '+extra:'');
 return {title:label+' · P'+c.order+'/P1',phase:t,frames:20,vertex:true,ready:true,metrics,note,refs:['PG49','PG50','PG51',...(c.order===2?['PG53']:[])],prompt:L('第 5 帧最大矢量差点','Largest vector difference in frame 5')}
}

