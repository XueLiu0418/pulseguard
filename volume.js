// NIfTI-1 / NIfTI-2. In-memory order is [i,j,k] with k contiguous. Disk order has i contiguous.
const shapeOK=(dim)=>dim.length===3&&dim.every(v=>Number.isInteger(v)&&v>0&&v<=2048)&&dim.reduce((s,n)=>s*n,1)<=32000000;
const must=(t,code='shape')=>{if(!t)throw Error(code)};
export const det=([a,b,c])=>a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0]);
export const spacing=aff=>[0,1,2].map(j=>Math.hypot(aff[0][j],aff[1][j],aff[2][j]));
export function ijk(a,p){
 const r=a.slice(0,3),q=p.map((v,i)=>v-r[i][3]),d=det(a);
 if(!isFinite(d)||Math.abs(d)<1e-10)throw Error('affine');
 return [0,1,2].map(k=>det(r.map((row,i)=>row.map((z,j)=>j===k?q[i]:z)))/d);
}
export const ras=(a,p)=>a.slice(0,3).map(r=>r[3]+r[0]*p[0]+r[1]*p[1]+r[2]*p[2]);
export function toNii({dim,affine},data,neck=false){
 const [X,Y,Z]=dim;must(shapeOK(dim)&&data.length===X*Y*Z);
 const b=new Uint8Array(352+data.length),d=new DataView(b.buffer),short=(i,x)=>d.setInt16(i,x,true),fl=(i,x)=>d.setFloat32(i,x,true);
 d.setInt32(0,348,true);[3,...dim,1,1,1,1].forEach((n,i)=>short(40+2*i,n));
 short(68,1002);short(70,2);short(72,8);[1,...spacing(affine),1,1,1,1].forEach((x,i)=>fl(76+4*i,x));
 fl(108,352);fl(112,1);b[123]=2;short(254,2);
 affine.slice(0,3).flat().forEach((x,i)=>fl(280+4*i,x));
 b.set(new TextEncoder().encode(neck?'PulseGuard | manual neck | 1=neck 0=background':'PulseGuard | research mask | 1=vessel 2=sac'),148);
 b.set([110,43,49,0],344);
 let i=352;for(let z=0;z<Z;z++)for(let y=0;y<Y;y++)for(let x=0;x<X;x++)b[i++]=data[(x*Y+y)*Z+z];
 return b
}
export async function fileBytes(f,max=144*1024*1024){
 must(f.size>0&&f.size<=max,'size');
 const head=new Uint8Array(await f.slice(0,2).arrayBuffer());
 if(head[0]!==31||head[1]!==139)return f.arrayBuffer();
 must(typeof DecompressionStream!=='undefined','gzip');
 const stream=f.stream().pipeThrough(new DecompressionStream('gzip')).getReader();
 let size=0,p=[];
 for(;;){
   const {value,done}=await stream.read();if(done)break;size+=value.byteLength;
   if(size>max){await stream.cancel();throw Error('size')}p.push(value)
 }
 return new Blob(p).arrayBuffer()
}
export function readNii(buf,mask=false,trustMM=false){
 must(buf.byteLength>=352,'format');const v=new DataView(buf),le=[348,540].includes(v.getInt32(0,true));
 const size=v.getInt32(0,le),v2=size===540;
 must(v2?buf.byteLength>=544&&v.getUint32(4,false)===0x6e2b3200&&v.getUint32(8,false)===0x0d0a1a0a:size===348&&v.getUint32(344,false)===0x6e2b3100,'format');
 // Map fields relative to their NIfTI-1 offsets. Use native precision for NIfTI-2 transforms.
 const int64=k=>{let t=Number(v.getBigInt64(k,le));must(Number.isSafeInteger(t),'size');return t};
 const i=k=>!v2?v.getInt16(k,le):k<56?int64(16+(k-40)*4):k===70||k===72?v.getInt16(k-58,le):v.getInt32(344+2*(k-252),le);
 const f=k=>!v2?v.getFloat32(k,le):k===108?int64(168):v.getFloat64(k<256?104+2*(k-76):352+2*(k-256),le);
 const dim=[i(42),i(44),i(46)];
 must(i(40)>=3&&i(40)<=7&&[4,5,6,7].every(j=>j>i(40)||i(40+2*j)===1)&&shapeOK(dim));
 const methods={2:['Uint8',1],4:['Int16',2],8:['Int32',4],16:['Float32',4],64:['Float64',8],256:['Int8',1],512:['Uint16',2],768:['Uint32',4],1024:['BigInt64',8],1280:['BigUint64',8]};
 const [kind,n]=methods[i(70)]||[];must(kind&&i(72)===8*n,'type');
 const [X,Y,Z]=dim,N=X*Y*Z,off=f(108);
 must(Number.isInteger(off)&&off>=size+4&&off+N*n<=buf.byteLength,'size');
 const code=(v2?v.getInt32(500,le):v.getUint8(123))&7;
 const unit=({1:1000,2:1,3:.001})[code]||(code===0&&trustMM===true?1:0);must(unit,code?'affine':'unit');
 let affine;
 if(i(254)>0)affine=[0,1,2].map(r=>[0,1,2,3].map(c=>f(280+r*16+4*c)));
 else{
  must(i(252)>0,'affine');let [b,c,d]=[f(256),f(260),f(264)],s=b*b+c*c+d*d;must(Number.isFinite(s)&&s<1.0001,'affine');
  let a=Math.sqrt(Math.max(0,1-s));
  if(1-s<1e-7){let p=Math.sqrt(s);a=0;b/=p;c/=p;d/=p}
  const h=[f(80),f(84),f(88)*(f(76)<0?-1:1)];
  const rot=[[1-2*(c*c+d*d),2*(b*c-a*d),2*(b*d+a*c)],[2*(b*c+a*d),1-2*(b*b+d*d),2*(c*d-a*b)],[2*(b*d-a*c),2*(c*d+a*b),1-2*(b*b+c*c)]];
  affine=rot.map((r,k)=>[...r.map((x,j)=>x*h[j]),f(268+k*4)])
 }
 affine=affine.map(r=>r.map(v=>v*unit));affine.push([0,0,0,1]);
 must(affine.flat().every(Number.isFinite)&&spacing(affine).every(x=>x>.0001&&x<=100)&&Math.abs(det(affine))>1e-10,'affine');
 const slope=Number.isFinite(f(112))&&f(112)!==0?f(112):1,inter=slope===f(112)&&Number.isFinite(f(116))?f(116):0;
 const dat=mask?new Uint8Array(N):new Float32Array(N),get=v['get'+kind].bind(v);
 let k=off,min=Infinity,max=-Infinity;
 for(let z=0;z<Z;z++)for(let y=0;y<Y;y++)for(let x=0;x<X;x++){
  let val=Number(get(k,le))*slope+inter;k+=n;
  must(Number.isFinite(val)&&Math.abs(val)<1e30,'finite');
  if(mask)must(Number.isInteger(val)&&val>=0&&val<=2,'labels');
  min=Math.min(min,val);max=Math.max(max,val);dat[(x*Y+y)*Z+z]=val
 }
 if(mask)return {dim,affine,labels:dat,assumed:!code,version:v2?2:1};
 must(min<max,'constant');const sample=[];for(let k=0;k<N;k+=Math.ceil(N/1e5))sample.push(dat[k]);sample.sort((a,b)=>a-b);
 const upper=sample[Math.floor(sample.length*.9995)];if(upper>min)max=upper;
 const image=new Uint8Array(N);for(let j=0;j<N;j++)image[j]=Math.min(255,Math.max(0,Math.round(255*(dat[j]-min)/(max-min))));
 return {dim,affine,image,labels:new Uint8Array(N),local:true,assumed:!code,version:v2?2:1}
}
export const match=(a,b)=>a.dim.every((x,i)=>b.dim[i]===x)&&a.affine.flat().every((x,i)=>Math.abs(x-b.affine.flat()[i])<.0001);
export function maskQC(obj){
 const {labels,dim,affine}=obj,[X,Y,Z]=dim,YZ=Y*Z,V=Math.abs(det(affine));
 const bits=labels.slice(),sums=[0,0,0];let n=0,parents=0,edge=false,contacts=0,edited=0,components=0,largest=0;
 for(let i=0;i<bits.length;i++){
  if(obj.original&&bits[i]!==obj.original[i])edited++;
  if(bits[i]===1)parents++;if(bits[i]!==2)continue;
  const x=Math.floor(i/YZ),y=Math.floor(i/Z)%Y,z=i%Z;
  n++;sums[0]+=x;sums[1]+=y;sums[2]+=z;
  if(x===0||y===0||z===0||x===X-1||y===Y-1||z===Z-1)edge=true;
  if((x>0&&bits[i-YZ]===1)||(x+1<X&&bits[i+YZ]===1)||(y>0&&bits[i-Z]===1)||(y+1<Y&&bits[i+Z]===1)||(z>0&&bits[i-1]===1)||(z+1<Z&&bits[i+1]===1))contacts++
 }
 const q=new Uint32Array(n);
 for(let i=0;i<bits.length;i++)if(bits[i]===2){
   components++;q[0]=i;bits[i]=0;let top=1;
   for(let j=0;j<top;j++){
    let p=q[j],y=Math.floor(p/Z)%Y,z=p%Z;
    for(let a of [p-YZ,p+YZ,y>0?p-Z:-1,y+1<Y?p+Z:-1,z?p-1:-1,z+1<Z?p+1:-1]){
      if(bits[a]===2){bits[a]=0;q[top++]=a}
    }
   }
   largest=Math.max(top,largest)
 }
 return {sac_voxels:n,vessel_voxels:parents,sac_mm3:n*V,components,largest,truncated:edge,contact_voxels:contacts,edited,spacing_mm:spacing(affine),center_ijk:n?sums.map(x=>Math.round(x/n)):dim.map(x=>Math.floor(x/2))}
}

