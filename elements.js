import {arms,sha256} from './mesh_io.js';
import {readQuadraticNPZ} from './numeric_archive.js';
const check=(b,k='P2')=>{if(!b)throw Error(k)};
const triples=(x,i)=>Array.from(x.subarray(3*i,3*i+3));
// VTK_QUADRATIC_TETRA (24), reference https://vtk.org/doc/nightly/html/classvtkQuadraticTetra.html
export const maps=[[0,1],[1,2],[2,0],[0,3],[1,3],[2,3]];
const key=(a,b,n)=>a<b?a*n+b:b*n+a;
export async function openQuadratic(box,input,digest){
 check(box.config?.order===2&&input.byteLength<=256*1024**2&&/^[0-9a-f]{64}$/.test(digest)&&await sha256(input)===digest,'P2 SHA-256');
 const raw=await readQuadraticNPZ(input),n=box.base.anatomy.nodes,g=box.view,M=g.cells.length/4;
 const e=raw.edges.dims[0],m=raw.general_neck.dims[1];
 check(e>=6&&e<=6*M&&e<=600000&&m>0&&m<350000);
 const get=(k,...sizes)=>{
  const {dims,values}=raw[k];check(sizes.length===dims.length&&dims.every((a,i)=>a===sizes[i]),k);return values
 };
 const edges=get('edges',e,2),mid=get('mid_mm',e,3);
 const index=new Map(),seen=new Uint8Array(e),cellMid=new Uint32Array(M*6),owner=new Uint32Array(e);
 for(let i=0;i<e;i++){
  const a=edges[2*i],b=edges[2*i+1];check(0<=a&&a<b&&b<n,'index');
  index.set(key(a,b,n),i)
 }
 check(index.size===e,'duplicate edge');
 const x=new Float64Array(3*n);x.fill(NaN);
 for(let i=0;i<M;i++){
  const a=g.cells.subarray(4*i,4*i+4);
  for(let j=0;j<6;j++){
   const [u,v]=maps[j],h=index.get(key(a[u],a[v],n));check(h!=null,'connectivity');
   cellMid[6*i+j]=h;owner[h]=i;seen[h]=1
  }
  // Reconstruct the exact affine coordinates from the three incident midpoints per face.
  const ids=cellMid.subarray(6*i,6*i+6);
  for(let j=0;j<4;j++)if(!Number.isFinite(x[3*a[j]])){
   const [q,r,s]=[[0,2,1],[0,1,2],[1,2,0],[3,4,0]][j];
   for(let k=0;k<3;k++){
    const xx=mid[3*ids[q]+k]+mid[3*ids[r]+k]-mid[3*ids[s]+k];
    x[3*a[j]+k]=xx;
    check(Math.fround(xx)===g.x[3*a[j]+k]||Math.abs(xx-g.x[3*a[j]+k])<2e-6,'RAS')
   }
  }
 }
 check(seen.every(v=>v>0)&&x.every(Number.isFinite),'isolated DOF');
 for(let j=0;j<e;j++){
  const a=edges[2*j],b=edges[2*j+1];
  for(let k=0;k<3;k++)check(Math.abs(.5*(x[3*a+k]+x[3*b+k])-mid[3*j+k])<=1.e-7,'midpoint')
 }
 const fields=arms.map((k,b)=>{
  const u=get(k+'_pts',21,n,4),v=get(k+'_mid',21,e,4),w=get(k+'_neck',21,m,4);
  for(let i=0;i<20*n;i++){
   for(let k=0;k<3;k++)check(Math.fround(u[4*i+k])===g.uv[b][3*i+k],'vertex u');
   check(Math.fround(u[4*i+3])===g.pressure[b][i],'vertex p')
  }
  for(let t=0;t<21;t++)for(let j=0;j<e;j++){
   const a=4*(t*n+edges[2*j])+3,b=4*(t*n+edges[2*j+1])+3,d=4*(t*e+j);
   const expected=(u[a]+u[b])*.5;
   check(Math.abs(v[d+3]-expected)<2.e-6*(1+Math.abs(expected)),'P1 pressure');
   check(Math.abs(v[d])+Math.abs(v[d+1])+Math.abs(v[d+2])<1000,'units')
  }
  return {u,v,w}
 });
 return {digest,input,n,e,x,mid,cellMid,edges,owner,fields,neck:m}
}
function det(a,b,c){
 return a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0])
}
export function locate(box,xyz){
 check(xyz.length===3&&xyz.every(Number.isFinite),'coordinates');
 const g=box.view,x=box.p2?.x||g.x;
 for(let j=0;j<g.cells.length;j+=4){
  const [q,r,s,t]=g.cells.subarray(j,j+4);
  let inside=true;
  for(let k=0;k<3;k++){
   const h=x[3*q+k],i=x[3*r+k],l=x[3*s+k],m=x[3*t+k];
   if(xyz[k]<Math.min(h,i,l,m)-1e-8||xyz[k]>Math.max(h,i,l,m)+1e-8){inside=false;break}
  }
  if(!inside)continue;
  const a=triples(x,q),v=i=>[x[3*i]-a[0],x[3*i+1]-a[1],x[3*i+2]-a[2]];
  const [b,c,d]=[r,s,t].map(v),f=xyz.map((val,k)=>val-a[k]),w=det(b,c,d);
  if(Math.abs(w)<1.e-14)continue;
  const l=[det(f,c,d)/w,det(b,f,d)/w,det(b,c,f)/w];l.unshift(1-l[0]-l[1]-l[2]);
  if(l.every(z=>z>=-1.e-7&&z<=1.0000001))return {cell:j/4,xyz,weights:l,edge:null}
 }
 return null
}
export function fromCell(box,cell,weights=[.25,.25,.25,.25]){
 const g=box.view,x=box.p2?.x||g.x;
 check(Number.isInteger(cell)&&cell>=0&&cell*4<g.cells.length,'cell');
 check(weights.length===4&&weights.every(z=>z>=0&&z<=1)&&Math.abs(weights.reduce((u,v)=>u+v,0)-1)<1.e-12);
 const xyz=[0,1,2].map(j=>weights.reduce((t,u,k)=>t+u*x[g.cells[4*cell+k]*3+j],0));
 return {cell,xyz,weights,edge:null}
}
export function fromEdge(box,h){
 const p=box.p2;check(p&&Number.isInteger(h)&&h>=0&&h<p.e,'edge');
 const cell=p.owner[h],w=[0,0,0,0],j=p.cellMid.subarray(cell*6,cell*6+6).indexOf(h);check(j>=0);
 for(const id of maps[j])w[id]=.5;
 return {...fromCell(box,cell,w),xyz:triples(p.mid,h),edge:h}
}
export function interpolate(box,loc,arm,t){
 check(Number.isInteger(t)&&t>=0&&t<(box.p2?21:20)&&[0,1].includes(arm));
 const {cell,weights:w}=loc,q=box.p2,b=box.view,n=b.x.length/3;
 check(box.config.order===1||q,'load quadratic samples');
 const f=q?.fields[arm],v=[0,0,0,0];
 for(let j=0;j<4;j++){
  const id=b.cells[4*cell+j]+t*n,H=q?w[j]*(2*w[j]-1):w[j];
  for(let k=0;k<3;k++)v[k]+=H*(q?f.u[4*id+k]:b.uv[arm][3*id+k]);
  v[3]+=w[j]*(q?f.u[4*id+3]:b.pressure[arm][id])
 }
 if(q)for(let j=0;j<6;j++){
  const [a,b]=maps[j],H=4*w[a]*w[b],id=q.cellMid[6*cell+j]+t*q.e;
  for(let k=0;k<3;k++)v[k]+=H*f.v[4*id+k]
 }
 return v
}
export function quadraticVTK(box,t){
 const p=box.p2;check(p&&Number.isInteger(t)&&t>=0&&t<=20);
 const {n,e,x,mid,cellMid,fields}=p,cell=box.view.cells,m=cell.length/4;
 const out=['# vtk DataFile Version 3.0','PulseGuard P2/P1 RAS (mm), phase '+t*5+'%, velocity m/s, pressure Pa','ASCII','DATASET UNSTRUCTURED_GRID','POINTS '+(n+e)+' double'];
 for(const xyz of [x,mid])for(let k=0;k<xyz.length;k+=3)out.push(xyz[k]+' '+xyz[k+1]+' '+xyz[k+2]);
 out.push('CELLS '+m+' '+11*m);
 for(let i=0;i<m;i++){
  const c=cell.subarray(4*i,4*i+4).join(' '),mids=cellMid.subarray(6*i,6*i+6);
  out.push('10 '+c+' '+Array.from(mids,a=>a+n).join(' '))
 }
 out.push('CELL_TYPES '+m,'24\n'.repeat(m).trim(),'POINT_DATA '+(n+e));
 for(let i=0;i<2;i++){
  const f=fields[i];
  out.push('VECTORS '+arms[i]+'_m_s double');
  for(const [z,len] of [[f.u,n],[f.v,e]])for(let k=4*t*len;k<4*(t+1)*len;k+=4)out.push(z[k]+' '+z[k+1]+' '+z[k+2]);
  out.push('SCALARS '+arms[i]+'_Pa double 1','LOOKUP_TABLE default');
  for(const [z,len]of [[f.u,n],[f.v,e]])for(let k=4*t*len+3;k<4*(t+1)*len;k+=4)out.push(String(z[k]))
 }
 return out.join('\n')+'\n'
}

