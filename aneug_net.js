// Full point-field replay. No test CFD is supplied to encodeSurface or predictCloud.
export const points=32768,frames=80;
const ensure=(condition,where)=>{if(!condition)throw Error('AneuG · '+where)};
const exact=(v,n)=>v?.length===n&&v.every(Number.isFinite);
export function readShape(record,buffer){
 const fmt={'<f4':Float32Array,'<u2':Uint16Array,'<u4':Uint32Array},g={};
 ensure(record.node_count===points&&record.frames===frames&&buffer instanceof ArrayBuffer,'mesh layout');
 for(const [key,w] of Object.entries(record.layout)){
  ensure(fmt[w.dtype]&&Number.isInteger(w.count)&&w.count===w.shape.reduce((x,y)=>x*y,1),'array type');
  g[key]=new fmt[w.dtype](buffer,w.offset,w.count)
 }
 ensure(exact(g.x,3*points)&&exact(g.orig,points)&&new Set(g.orig).size===points&&g.orig.every(i=>i<record.source.nodes),'point IDs');
 ensure(g.w.length%3===0&&g.w.every(Number.isFinite)&&g.faces.length%3===0&&g.faces.every(i=>i<g.w.length/3),'surface');
 ensure(g.neighbours.length===16*points&&g.neighbours.every(i=>i<g.w.length/3),'KNN index');
 ensure(exact(record.inflow,frames)&&exact(record.origin,3)&&exact(record.rotation.flat(),9)&&record.step===Math.max(1,Math.floor(g.w.length/6144)),'input');
 return g
}
function rotate(x,c,R){
 let v=new Float64Array(x.length);
 for(let i=0;i<x.length;i+=3){
  const a=x[i]-c[0],b=x[i+1]-c[1],d=x[i+2]-c[2];
  for(let j=0;j<3;j++)v[i+j]=a*R[0][j]+b*R[1][j]+d*R[2][j]
 }
 return v
}
export function encodeSurface(r,g){
 const X=rotate(g.x,r.origin,r.rotation),W=rotate(g.w,r.origin,r.rotation),nw=W.length/3;
 let h=new Float32Array(points*37),w=new Float32Array(3*Math.ceil(nw/r.step)),time=new Float32Array(6*frames);
 let mid=[0,0,0],lo=[1e6,1e6,1e6],hi=[-1e6,-1e6,-1e6];
 for(let i=0;i<W.length;i++){
  const j=i%3,x=W[i];mid[j]+=x;lo[j]=Math.min(lo[j],x);hi[j]=Math.max(hi[j],x)
 }
 const scale=Math.max(1,...hi.map((x,i)=>(x-lo[i])*.5));
 for(let j=0;j<3;j++)mid[j]/=nw;
 for(let i=0,b=0;i<nw;i+=r.step)for(let a=0;a<3;a++)w[b++]=(W[3*i+a]-mid[a])/scale;
 let t=new Float64Array(3),μ=new Float64Array(3);
 for(let i=0;i<points;i++){
  let offset=37*i,a=3*i;
  for(let j=0;j<3;j++)h[offset++]=t[j]=(X[a+j]-mid[j])/scale;
  for(let f=1;f<=8;f*=2){
   for(let j=0;j<3;j++)h[offset++]=Math.sin(t[j]*Math.PI*f);
   for(let j=0;j<3;j++)h[offset++]=Math.cos(t[j]*Math.PI*f)
  }
  μ.fill(0);
  for(let q=0;q<16;q++){
   let z=g.neighbours[16*i+q]*3;
   if(q===0||q===3||q===7||q===15)h[offset++]=Math.hypot(X[a]-W[z],X[a+1]-W[z+1],X[a+2]-W[z+2])*.5;
   for(let j=0;j<3;j++)μ[j]+=W[z+j]
  }
  const p=g.neighbours[16*i]*3;
  for(let j=0;j<3;j++)h[offset++]=(X[a+j]-W[p+j])*.5;
  for(let j=0;j<3;j++)h[offset++]=(X[a+j]-μ[j]/16)*.5;
 }
 const q=r.inflow;
 for(let j=0;j<frames;j++){
  const a=j*2*Math.PI/frames;
  time.set([q[j],q[(j+1)%frames]-q[(j+frames-1)%frames],Math.sin(a),Math.cos(a),Math.sin(2*a),Math.cos(2*a)],6*j)
 }
 ensure(h.every(Number.isFinite)&&w.every(Number.isFinite)&&time.every(Number.isFinite),'feature');
 return {h,w,time}
}
function unpack(f,buffer){
 let ptr=0,ls={};
 const expected={encode:[3,32,32,16],spatial:[53,128,128,128,128,96],time:[6,48,64,24]};
 ensure(buffer.byteLength===4*f.parameters&&f.parameters===75576,'parameters');
 for(let name of Object.keys(expected)){
  const dims=expected[name],layers=ls[name]=[];
  ensure(f.layers[name]?.length+1===dims.length,'layer count');
  for(let i=0;i<dims.length-1;i++){
   const [n,m]=f.layers[name][i];ensure(n===dims[i]&&m===dims[i+1],'layer shape');
   let a=new Float32Array(buffer,ptr*4,n*m);ptr+=n*m;
   let b=new Float32Array(buffer,ptr*4,m);ptr+=m;
   ensure(a.every(Number.isFinite)&&b.every(Number.isFinite),'finite weights');
   layers.push({a,b,n,m})
  }
 }
 ensure(ptr===f.parameters,'end of parameters');return ls
}
// Four independent accumulators reduce dependency chains for long inner products.
function apply(ls,x,y){
 for(let l=0;l<ls.length;l++){
  const {a,b,n,m}=ls[l],last=l===ls.length-1;
  let p=0;
  for(let j=0;j<m;j++){
   let s0=0,s1=0,s2=0,s3=0,i=0;
   for(;i<n-3;i+=4){
    s0+=x[i]*a[p];s1+=x[i+1]*a[p+1];s2+=x[i+2]*a[p+2];s3+=x[i+3]*a[p+3];p+=4
   }
   for(;i<n;i++)s0+=x[i]*a[p++];
   const v=s0+s1+s2+s3+b[j];
   y[j]=last?v:v/(1+Math.exp(-v))
  }
  const swap=x;x=y;y=swap
 }
 return x
}
export function predictCloud(r,input,f,buffer,notify=()=>{},expectedHold=true){
 ensure(!expectedHold||f.held===r.id&&!f.training.includes(r.id),'train/test separation');
 const net=unpack(f,buffer);
 const x=new Float32Array(128),y=new Float32Array(128);
 const code=new Float32Array(16).fill(-Infinity);
 for(let i=0;i<input.w.length;i+=3){
  x[0]=input.w[i];x[1]=input.w[i+1];x[2]=input.w[i+2];
  const v=apply(net.encode,x,y);
  for(let j=0;j<16;j++)if(v[j]>code[j])code[j]=v[j]
 }
 let t=new Float32Array(frames*24);
 for(let i=0;i<frames;i++){
  x.set(input.time.subarray(6*i,6*i+6));t.set(apply(net.time,x,y).subarray(0,24),i*24)
 }
 const out=new Float32Array(points*frames*3);
 const R=r.rotation,abc=new Float64Array(3);
 for(let i=0;i<points;i++){
  if(!(i%512))notify(i/points);
  for(let j=0;j<37;j++)x[j]=input.h[i*37+j];
  x.set(code,37);
  const basis=apply(net.spatial,x,y);
  for(let k=0;k<frames;k++){
   const p=24*k;
   for(let c=0;c<3;c++){
    let b0=0,b1=0,b2=0,b3=0;
    for(let j=0,q=c*24;j<24;j+=4,q+=4){
     b0+=t[p+j]*basis[q];b1+=t[p+j+1]*basis[q+1];b2+=t[p+j+2]*basis[q+2];b3+=t[p+j+3]*basis[q+3]
    }
    abc[c]=b0+b1+b2+b3
   }
   const u=(k*points+i)*3;
   for(let c=0;c<3;c++)out[u+c]=R[c][0]*abc[0]+R[c][1]*abc[1]+R[c][2]*abc[2]
  }
 }
 ensure(out.every(Number.isFinite),'finite outputs');notify(1);return out
}
export function metrics(pred,ref){
 ensure(pred.length===frames*points*3&&pred.length===ref.length,'velocity length');
 const phase=[],phase_zero=[];let sum=0,base=0;
 for(let k=0;k<frames;k++){
  let x=0,y=0;
  for(let q=points*k*3;q<points*(k+1)*3;q++){
   const v=ref[q],u=pred[q]-v;x+=u*u;y+=v*v
  }
  ensure(Number.isFinite(x)&&Number.isFinite(y)&&y>0,'metric');
  phase.push(Math.sqrt(x/points));phase_zero.push(Math.sqrt(y/points));sum+=x;base+=y
 }
 return {rmse:Math.sqrt(sum/points/frames),zero_rmse:Math.sqrt(base/points/frames),relative:Math.sqrt(sum/base),phase,phase_zero}
}
export function delta(a,b){
 let v=0;
 for(let k of ['rmse','zero_rmse','relative','phase','phase_zero']){
  let x=[a[k]].flat(),y=[b[k]].flat();
  ensure(exact(x,x.length)&&exact(y,x.length),'scores');
  for(let i=0;i<x.length;i++)v=Math.max(v,Math.abs(x[i]-y[i]))
 }
 return v
}
export function accumulate(target,src,n){
 if(!target){target=new Float32Array(src.length)}
 for(let i=0;i<src.length;i++)target[i]+=src[i]/n;return target
}
export async function validate(buffer,meta){
 ensure(!meta.bytes||buffer.byteLength===meta.bytes,'size');
 if(!globalThis.crypto?.subtle)throw Error('HTTPS · SHA-256');
 const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',buffer));
 const digest=Array.from(bytes,v=>v.toString(16).padStart(2,'0')).join('');
 ensure(digest===meta.sha256,'SHA-256 · '+meta.file);
 return buffer
}
