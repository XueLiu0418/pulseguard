import {L} from './core.js';
import {spacing,ras} from './volume.js';
const need=(v,zh,en)=>{if(!v)throw Error(L(zh,en))};
function shape(M){
 // Jacobi rotations for the least-squares plane in physical coordinates.
 const V=[[1,0,0],[0,1,0],[0,0,1]];
 for(let n=0;n<30;n++){
  const [p,q]=[[0,1],[1,2],[0,2]].sort(([i,j],[a,b])=>Math.abs(M[a][b])-Math.abs(M[i][j]))[0];
  if(Math.abs(M[p][q])<1e-13)break;
  const theta=.5*Math.atan2(2*M[p][q],M[q][q]-M[p][p]),c=Math.cos(theta),s=Math.sin(theta);
  for(const A of [M,V])for(let r of A)[r[p],r[q]]=[c*r[p]-s*r[q],s*r[p]+c*r[q]];
  for(let j=0;j<3;j++)[M[p][j],M[q][j]]=[c*M[p][j]-s*M[q][j],s*M[p][j]+c*M[q][j]]
 }
 const seq=[0,1,2].sort((a,b)=>M[a][a]-M[b][b]);
 return [M[seq[0]][seq[0]],M[seq[1]][seq[1]],V.map(r=>r[seq[0]])]
}
export function checkNeck(o,raw,index){
 const A=o.affine,[a,b,c]=o.shape,d=b*c,h=spacing(A);
 for(let i=0;i<3;i++)for(let j=0;j<i;j++)need(Math.abs(A.slice(0,3).reduce((s,r)=>s+r[i]*r[j],0)/(h[i]*h[j]))<=.02,'构网前请重采样到正交体素。','Resample sheared voxels to an orthogonal grid before meshing.');
 const lo=o.shape.slice(),hi=[0,0,0],sac=[],manual=[],band=new Set(),sum=[0,0,0];
 const pos=k=>[Math.floor(k/d),Math.floor(k/c)%b,k%c];
 const face=k=>{
  const y=Math.floor(k/c)%b,z=k%c;
  return [k-d,k+d,y?k-c:-1,y+1<b?k+c:-1,z?k-1:-1,z+1<c?k+1:-1]
 };
 function connected(all,wide=false){
  const left=new Set(all),stack=[all[0]];
  left.delete(stack[0]);
  while(stack.length&&left.size){
   const t=stack.pop();
   if(!wide){for(const j of face(t))if(left.delete(j))stack.push(j);continue}
   const [x,y,z]=pos(t);
   for(let i=Math.max(x-1,0);i<=Math.min(x+1,a-1);i++)
    for(let j=Math.max(y-1,0);j<=Math.min(y+1,b-1);j++)
     for(let k=Math.max(z-1,0);k<=Math.min(z+1,c-1);k++){
      const ix=i*d+j*c+k;if(left.delete(ix))stack.push(ix)
     }
  }
  return left.size===0
 }
 for(let k of index){
  const p=pos(k);
  for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],p[i]);hi[i]=Math.max(hi[i],p[i])}
  if(raw[k]&4)manual.push(k);
  if((raw[k]&3)!==2)continue;
  sac.push(k);p.forEach((v,i)=>sum[i]+=v);
  for(let q of face(k))if((raw[q]&3)===1){band.add(k);band.add(q)}
 }
 need(hi.reduce((v,x,i)=>v*(Math.min(x+7,o.shape[i])-Math.max(lo[i]-6,0)),1)<=5e6,'请裁剪或移除远处的散点标签。','Crop the field or remove distant isolated labels.');
 need(connected(sac),'瘤囊须为一个六邻域连通区域。','Sac labels must form one face-connected region.');
 need(connected(index),'血管和瘤囊合并后须为一个六邻域连通区域。','The artery and sac together must be face-connected.');
 const active=manual.length?manual:Array.from(band),overlap=active.filter(k=>band.has(k)).length;
 need(active.length>=5&&active.length<=9000,'瘤颈需标记 5 至 9,000 个体素，可清除手工标记以恢复接触带。','Mark 5–9,000 neck voxels. Clear the manual label to restore the contact band.');
 need(overlap,'手工瘤颈未覆盖血管与瘤囊的接触带。','The manual neck must overlap the artery–sac contact band.');
 need(connected(active,true),'瘤颈标记须为一个 26 邻域连通区域。','Neck labels must form one 26-connected region.');
 const points=active.map(k=>ras(A,pos(k))),center=sum.map((_,i)=>points.reduce((s,p)=>s+p[i],0)/points.length);
 const matrix=center.map((x,i)=>center.map((y,j)=>points.reduce((s,p)=>s+(p[i]-x)*(p[j]-y),0)));
 const [e0,e1,normal]=shape(matrix),target=ras(A,sum.map(v=>v/sac.length));
 const side=normal.reduce((s,v,i)=>s+v*(target[i]-center[i]),0);
 need(e1>1e-8&&e0<.75*e1&&Math.abs(side)>.05,'瘤颈平面或方向不明确，请复核标记。','The neck plane or its orientation is ambiguous. Review the labels.');
 return {manual:!!manual.length,active:active.length,contact:band.size,overlap,center,normal:normal.map(v=>Math.sign(side)*v),clearance:Math.abs(side)}
}
