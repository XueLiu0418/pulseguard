// All coordinates here are in the fitted plane, in physical millimetres.
const cross=(a,b)=>a[0]*b[1]-a[1]*b[0],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],lerp=(a,d,t)=>[a[0]+d[0]*t,a[1]+d[1]*t];
const rings=poly=>poly.flat();
function pairs(r){const p=[];for(let i=1;i<r.length;i++)p.push([r[i-1],r[i]]);return p}
function inside([x,y],edges){
 let b=false;
 for(const [[u,v],[p,q]] of edges){
  if(x>=Math.min(u,p)-1e-10&&x<=Math.max(u,p)+1e-10&&y>=Math.min(v,q)-1e-10&&y<=Math.max(v,q)+1e-10&&Math.abs((x-u)*(q-v)-(y-v)*(p-u))<1e-13)return false;
  if((v>y)!==(q>y)&&x<u+(p-u)*(y-v)/(q-v))b=!b
 }
 return b
}
function signedArea(p){let a=0;for(let j=0;j<p.length;j++)a+=cross(p[j],p[(j+1)%p.length]);return a/2}
function clipped(ring,bounds,orient){
 let vertices=ring.slice(0,-1);
 for(let [a,b] of bounds){
  if(vertices.length<3)return 0;
  let d=sub(b,a),clip=p=>orient*cross(d,sub(p,a)),p=vertices.at(-1),before=clip(p),out=[];
  for(let q of vertices){
   let after=clip(q);
   if((before<0)!==(after<0))out.push(lerp(p,sub(q,p),before/(before-after)));
   if(after>=0)out.push(q);
   p=q;before=after
  }
  vertices=out
 }
 return Math.abs(signedArea(vertices))
}
// Intersect each free segment with the complement of the rounded strips
// swept out by all lumen edges. Only Euclidean distances within the plane enter.
function filterMargin(p,q,edges,r){
 if(!(r>0))return [[p,q]];
 const D=sub(q,p),len=Math.hypot(...D);if(len<1e-11)return [];
 const E=[D[0]/len,D[1]/len],cover=[];
 const span=(a,b,lo,hi)=>{
  if(Math.abs(b)<1e-14)return a<lo||a>hi?[Infinity,-Infinity]:[-Infinity,Infinity];
  let u=(lo-a)/b,v=(hi-a)/b;return u<=v?[u,v]:[v,u]
 };
 function add(a,b){if(b>a&&b>0&&a<len)cover.push([Math.max(0,a),Math.min(len,b)])}
 const dot=(u,v)=>u[0]*v[0]+u[1]*v[1];
 for(const [x,y] of edges){
  if(Math.min(x[0],y[0])>Math.max(p[0],q[0])+r||Math.max(x[0],y[0])<Math.min(p[0],q[0])-r||
     Math.min(x[1],y[1])>Math.max(p[1],q[1])+r||Math.max(x[1],y[1])<Math.min(p[1],q[1])-r)continue;
  for(const z of [x,y]){
   const delta=sub(z,p),h=cross(E,delta),sq=r*r-h*h;
   if(sq>0){const c=dot(delta,E),d=Math.sqrt(sq);add(c-d,c+d)}
  }
  const U=sub(y,x),m=Math.hypot(...U);
  if(m<1e-12)continue;
  const A=sub(p,x),a=span(dot(U,A),dot(U,E),0,m*m),b=span(cross(U,A),cross(U,E),-r*m,r*m);
  add(Math.max(a[0],b[0]),Math.min(a[1],b[1]))
 }
 cover.sort((a,b)=>a[0]-b[0]);const free=[];let x=0;
 for(let [l,h] of cover){
  if(l>x+1e-10)free.push([lerp(p,E,x),lerp(p,E,l)]);
  x=Math.max(x,h);if(x>=len)return free
 }
 if(len>x+1e-10)free.push([lerp(p,E,x),q]);return free
}
export function outline(z,sigma='base',scale=100,clearance=0){
 const xy=z[sigma];if(!xy)return null;
 const ctr=[0,1].map(k=>z.hull.slice(0,-1).reduce((s,p)=>s+p[k],0)/(z.hull.length-1));
 const h=z.hull.map(p=>lerp(ctr,sub(p,ctr),scale/100));
 const edges=rings(xy).flatMap(r=>pairs(r)),hs=pairs(h),segments=[];let total=0,numerator=0;
 for(const [a,b] of hs){
   let d=sub(b,a),len=Math.hypot(...d);total+=len;if(len<1e-12)continue;
   const t=[0,1];
   for(const [x,y] of edges){
     const e=sub(y,x),gap=sub(x,a),den=cross(d,e);
     if(Math.abs(den)<1e-14){
      if(Math.abs(cross(d,gap))<1e-12){const j=Math.abs(d[0])>Math.abs(d[1])?0:1;for(const p of [x,y]){let s=(p[j]-a[j])/d[j];if(s>0&&s<1)t.push(s)}}
      continue
     }
     const u=cross(gap,e)/den,v=cross(gap,d)/den;
     if(u>0&&u<1&&v>=-1e-10&&v<=1+1e-10)t.push(u)
   }
   t.sort((x,y)=>x-y);
   for(let j=1;j<t.length;j++){
    let lo=t[j-1],hi=t[j];if(hi-lo<1e-12||!inside(lerp(a,d,(lo+hi)/2),edges))continue;
    for(const [p,q] of filterMargin(lerp(a,d,lo),lerp(a,d,hi),edges,clearance)){numerator+=Math.hypot(...sub(p,q));segments.push([p,q])}
   }
 }
 const sign=Math.sign(signedArea(h)),area=xy.reduce((s,poly)=>s+poly.reduce((a,r,k)=>a+(k?-1:1)*clipped(r,hs,sign),0),0);
 return {h,xy,ctr,segments,area,clearance_mm:clearance,free:area>1e-8?numerator/total:null,length:numerator,perim:total}
}

