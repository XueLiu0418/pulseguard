// Three frozen M-mesh spatial encoders and their independent temporal decoders.
function features(q,mean,t){
 let a=2*Math.PI*t/16;
 return [q[t]/mean,(q[(t+1)%16]-q[(t+15)%16])/mean,Math.sin(a),Math.cos(a),Math.sin(2*a),Math.cos(2*a)]
}
function decode(net,u){
 let y=u;
 for(let j=0;j<net.length;j++){
   let {weight:w,bias:b}=net[j],out=b.slice();
   for(let i=0;i<b.length;i++){
    let hx=b[i];for(let k=0;k<y.length;k++)hx+=y[k]*w[i][k];
    out[i]=j===net.length-1?hx:hx/(1+Math.exp(-hx))
   }
   y=out
 }
 return y
}
export function transfer(d,bases,mix){
 if(!Number.isFinite(mix)||mix<0||mix>1)throw Error('0 ≤ λ ≤ 1');
 let n=d.node_count,N=3*n;
 if(d.nets.length!==3||bases.length!==3||bases.some(x=>x.length!==N*24))throw Error('Model dimensions');
 const q=d.generic.map((v,i)=>(1-mix)*v+mix*d.target[i]);
 const t0=performance.now(),uv=new Float32Array(16*N);
 for(let t=0;t<16;t++){
  const f=features(q,d.mean,t);
  for(let i=0;i<3;i++){
    let w=decode(d.nets[i].layers,f),B=bases[i];
    for(let j=0;j<N;j++){
     let x=0;for(let k=0;k<24;k++)x+=w[k]*B[j*24+k];
     uv[t*N+j]+=x/3
    }
  }
 }
 const ms=performance.now()-t0;
 let delta=null;
 if(mix===1){
  delta=0;
  d.check.forEach((pts,j)=>pts.forEach((p,i)=>p.forEach((x,k)=>delta=Math.max(delta,Math.abs(x-uv[j*N+3*d.probe[i]+k])))));
  if(!(delta<1e-5))throw Error('Model parity · '+delta)
 }
 if(!uv.every(Number.isFinite))throw Error('Invalid velocity');
 return {uv,q,ms,delta,mix,count:n}
}

