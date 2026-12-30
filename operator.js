/* Shared-point spatial modes are fixed per site. Dynamic layer is recomputed for each trace.
   Coordinates are RAS mm. m/s times mm² is mL/s. */
export function unpack(buf,manifest){
 if(buf.byteLength!==manifest.bytes)throw Error('Length mismatch');
 const views={};for(const [k,[off,count]] of Object.entries(manifest.layout))views[k]=new Float32Array(buf,4*off,count);
 return views
}
const max0=a=>a>0?a:0;
export function degrees(a,b){
 let c=0,x=0,y=0;for(let j=0;j<3;j++){c+=a[j]*b[j];x+=a[j]**2;y+=b[j]**2}
 if(!(x*y>1e-37))return null;
 return 180/Math.PI*Math.acos(Math.max(-1,Math.min(1,c/Math.sqrt(x*y))))
}
function response(w,j,z){
 const l='layer'+j+'_',A=w[l+0],b=w[l+1],C=w[l+2],d=w[l+3];
 const t=new Float64Array(32),y=new Float64Array(12);
 for(let i=0;i<32;i++){
   let v=b[i];for(let k=0;k<6;k++)v+=A[6*i+k]*z[k];t[i]=v/(1+Math.exp(-v))
 }
 for(let i=0;i<12;i++){
   let v=d[i];for(let k=0;k<32;k++)v+=C[32*i+k]*t[k];y[i]=v
 }
 return y
}
export function inferField(m,a,mode,w,q){
 if(q.length!==20||!q.every(t=>Number.isFinite(t)&&t>0&&t<8))throw Error('Input wave');
 if(m.convective)return convection(m,a,mode,w,q);
 const n=m.n,uv=new Float32Array(60*n),p=new Float32Array(20*n),mean=q.reduce((x,t)=>x+t/50,0);
 const z=q.map(x=>x/2.5),r=new Float64Array(4*n);
 const start=performance.now();
 for(let t=0;t<20;t++){
  const f=[z[t]-1,z[t]*z[t]-1,z[(t+19)%20]-1,z[(t+18)%20]-1,z[(t+1)%20]-z[(t+19)%20],mean-1];
  r.fill(0);
  if(mode!=='stokes'){
   for(let j=0;j<3;j++){
    const y=response(w,j,f),h=w['spatial'+j];
    for(let i=0,b=0;i<4*n;i++){
      let sum=0;for(let k=0;k<12;k++)sum+=h[b++]*y[k];
      r[i]+=sum*z[t]/3
    }
   }
  }
  for(let i=0;i<n;i++){
   for(let j=0;j<3;j++)uv[3*(n*t+i)+j]=r[i*4+j]+a.prior_u[i*3+j]*q[t];
   p[t*n+i]=r[4*i+3]*100+a.prior_p[i]*q[t]
  }
 }
 if(!uv.every(Number.isFinite)||!p.every(Number.isFinite))throw Error('Non-finite field');
 return {p,uv,elapsed:performance.now()-start}
}
// Four relaxed Oseen steps at each of three offline flow levels. Interpolate
// per-unit fields, then bound each learned correction BEFORE seed averaging.
function convection(m,a,mode,w,q){
 const start=performance.now(),n=m.n,uv=new Float32Array(n*60),p=new Float32Array(n*20),r=new Float64Array(n*4);
 const z=q.map(v=>v/2.5),mean=z.reduce((x,y)=>x+y/20,0),u=a.raw_u,pr=a.raw_p,h=a.raw_rates;
 if(h.length!==3||!['oseen','data','weak'].includes(mode))throw Error('Anchor information');
 const buf=new Float64Array(4);
 for(let t=0;t<20;t++){
  const qt=q[t],l=qt<=h[1]?0:1,k=Math.min(1,Math.max(0,(qt-h[l])/(h[l+1]-h[l]))),b0=l*n;
  const f=[z[t]-1,z[t]*z[t]-1,z[(t+19)%20]-1,z[(t+18)%20]-1,z[(t+1)%20]-z[(t+19)%20],mean-1];
  const seeds=mode==='oseen'?[]:[0,1,2].map(j=>[response(w,j,f),w['spatial'+j]]);
  let imbalance=0;
  for(let i=0;i<n;i++){
    const offset=4*i,m0=b0+i;
    let sq=0;
    for(let j=0;j<3;j++){
     const v=qt*((1-k)*u[3*m0+j]+k*u[3*(m0+n)+j]);r[offset+j]=v;sq+=v*v
    }
    let pressure=qt*((1-k)*pr[m0]+k*pr[m0+n]);
    const lim=.45*Math.sqrt(sq)+.012*z[t];
    for(const [y,s] of seeds){
     let b=12*offset;
     for(let j=0;j<4;j++){let v=0;for(let c=0;c<12;c++)v+=s[b++]*y[c];buf[j]=v*z[t]}
     const factor=1/(3*Math.sqrt(1+(buf[0]**2+buf[1]**2+buf[2]**2)/(lim*lim)));
     for(let j=0;j<3;j++)r[offset+j]+=buf[j]*factor;
     pressure+=100*buf[3]/3
    }
    p[t*n+i]=pressure;
    for(let j=0;j<3;j++)imbalance+=a.c[3*i+j]*r[offset+j]
  }
  // The same linear global outlet correction applies to every seed.
  if(!seeds.length)imbalance=0;
  for(let i=0;i<n;i++)for(let j=0;j<3;j++)uv[(n*t+i)*3+j]=r[4*i+j]-imbalance*a.d[3*i+j]
 }
 if(!uv.every(Number.isFinite)||!p.every(Number.isFinite))throw Error('Non-finite field');
 return {p,uv,elapsed:performance.now()-start}
}
export function verifyField(m,mode,pair){
 if(mode==='stokes'||mode==='oseen')return 0;
 let err=0;const info=m.models[mode];
 const idx=info.vertices;
 for(let k=0;k<2;k++)for(let [tt,t] of [0,5,19].entries())for(let [p,i] of idx.entries())for(let j=0;j<4;j++){
  const v=j===3?pair[k].p[m.n*t+i]/100:pair[k].uv[3*(m.n*t+i)+j];
  err=Math.max(err,Math.abs(v-info.checks[k][tt][p][j]))
 }
 if(!(err<3e-5))throw Error('Network verification failed');return err
}
export function project(m,a,raw,where){
 if(where==='none')return raw;
 const p=where==='attached'?0:where==='hull'?1:-1;
 if(p<0)throw Error('Projection');
 const {n}=m,z=new Float32Array(raw.uv.length);
 for(let t=0;t<20;t++){
   let v=0,off=3*n*t;
   for(let k=0;k<3*n;k++)v+=raw.uv[off+k]*a.fun[3*p*n+k];
   for(let k=0;k<3*n;k++)z[off+k]=raw.uv[off+k]-v*a.direction[3*p*n+k]
 }
 return {...raw,uv:z}
}
export function integrate(m,a,v,t){
 const {n,triangles}=m;
 const offset=3*t*n;
 let net=0,hull=0,vol=0;
 const vv=new Float64Array(9),normal=new Float64Array(3),qq=new Float64Array(3),M=new Float64Array(3),port=new Float64Array(m.ports);
 for(let k=0;k<3*n;k++){
   let val=v[offset+k];hull+=val*a.fun[3*n+k];net+=val*a.fun[k];
   for(let r=0;r<m.ports;r++)port[r]+=val*a.port_function[3*n*r+k]
 }
 for(let i=0;i<triangles;i++){
   const area=Math.hypot(a.A[3*i],a.A[3*i+1],a.A[3*i+2]);
   if(!area)continue;
   for(let j=0;j<3;j++)normal[j]=a.A[3*i+j]/area;
   let pos=0,sum=0;
   for(let l=0;l<3;l++){
    let d=0;
    for(let j=0;j<3;j++){
     let c=0;for(let k=0;k<4;k++)c+=a.B[12*i+4*l+k]*v[offset+3*a.t[4*i+k]+j];
     vv[3*l+j]=c;d+=c*normal[j]
    }
    qq[l]=d;sum+=d;if(d>0)pos++
   }
   if(pos===0)continue;
   if(pos>=2){
     vol+=area*sum/3;
     for(let j=0;j<3;j++)M[j]+=area/12*((vv[j]+vv[j+3]+vv[j+6])*sum+vv[j]*qq[0]+vv[j+3]*qq[1]+vv[j+6]*qq[2])
   }
   if(pos===1||pos===2){
     const i0=qq.findIndex(x=>pos===1?x>0:x<=0),i1=(i0+1)%3,i2=(i0+2)%3,s=qq[i0];
     const w1=s/(s-qq[i1]),w2=s/(s-qq[i2]),sub=(pos===2?-1:1)*area*w1*w2*s;
     vol+=sub/3;
     for(let j=0;j<3;j++){
      const x=vv[i0*3+j];M[j]+=sub/12*(4*x+w1*(vv[i1*3+j]-x)+w2*(vv[i2*3+j]-x))
     }
   }
 }
 const residual=vol>1e-12?100*Math.abs(net)/vol:null;
 const jet=Array.from(M,z=>vol>1e-12?z/vol:NaN);
 return {net,hull,positive:vol,out:vol-net,residual,jet,speed:Math.hypot(...jet),inlet:-port[0],ports:Array.from(port),imbalance:Math.abs(port[0])>1e-12?100*Math.abs(port.reduce((x,y)=>x+y,0)/port[0]):null}
}
export function assess(m,a,calc,truth=null){
 const rows=[];let total=0,ref=0,w=0,begin=performance.now();
 for(let t=0;t<20;t++){
   const row=integrate(m,a,calc.uv,t);
   if(truth){
    let ws=0,e=0,ss=0;
    for(let i=0;i<m.n;i++){
     const u=a.sac_weight[i];ws+=u;
     for(let k=0;k<3;k++){
      let b=3*(m.n*t+i)+k;e+=u*(calc.uv[b]-truth.uv[b])**2;ss+=u*truth.uv[b]**2
     }
    }
    total+=e;w+=ws;ref+=ss;
    row.rmse=1000*Math.sqrt(e/ws);row.angle=degrees(row.jet,truth.rows[t].jet);row.refJet=truth.rows[t].jet
   }
   rows.push(row);
 }
 return {rows,ms:performance.now()-begin,rmse:!truth?null:1000*Math.sqrt(total/w),rel:!truth?null:100*Math.sqrt(total/ref),angle:truth&&rows.every(r=>r.angle!=null)?rows.reduce((s,r)=>s+r.angle/20,0):null}
}

