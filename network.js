// Adapted from the local PulseGuard model exporter. Both language editions share these operations.
const unpack=(s,T)=>new T(Uint8Array.from(atob(s),a=>a.charCodeAt(0)).buffer);
export function runFlow(q,w){
 const n=w.n,base=unpack(w.basis,Float32Array);
 const net=w.net.map(l=>[unpack(l.weight,Float32Array),unpack(l.bias,Float32Array)]);
 if(q.length!==20||q.some(x=>!Number.isFinite(x)||x<=0))throw Error('Enter 20 positive flow rates. Omit the repeated endpoint.');
 const rows=[],speed=new Float32Array(20*n),uv=new Float32Array(20*base.length/24);
 const t0=performance.now();
 for(let i=0;i<20;i++){
  const x=i*Math.PI/10;
  let f=[q[i]/2.5,(q[(i+1)%20]-q[(i+19)%20])/2.5,Math.sin(x),Math.cos(x),Math.sin(2*x),Math.cos(2*x)];
  net.forEach(([W,B],k)=>{
   let r=new Float32Array(B.length);
   for(let j=0;j<B.length;j++){
    let a=B[j];for(let m=0;m<f.length;m++)a+=W[j*f.length+m]*f[m];r[j]=k<net.length-1?a/(1+Math.exp(-a)):a
   }
   f=r
  });
  let pos=0,neg=0,sum=[0,0,0],ofs=i*base.length/24;
  for(let j=0;j<base.length;j+=24){
   let s=0;for(let k=0;k<24;k++)s+=base[j+k]*f[k];uv[ofs+j/24]=s
  }
  for(let j=0;j<base.length/72;j++){
   let u=ofs+j*3,v=uv[u];
   if(j<n)speed[i*n+j]=Math.hypot(v,uv[u+1],uv[u+2]);
   else if(v>0){pos+=v;for(let k=0;k<3;k++)sum[k]+=v*uv[u+k]}else neg-=v
  }
  let vals=w.sac.map(k=>speed[n*i+k]).sort((a,b)=>a-b),t=(vals.length-1)*.95,lo=Math.floor(t);
  let jet=sum.map(x=>x/pos),tilt=Math.acos(jet[0]/Math.hypot(...jet))*180/Math.PI;
  if(!(pos>1e-8&&Number.isFinite(tilt)))throw Error('No valid inflow jet detected. Check the input.');
  rows.push([i*5,i*44.8,q[i],vals[lo]+(t-lo)*(vals[lo+1]-vals[lo]),vals.at(-1),tilt,100*Math.abs(pos-neg)/pos,...jet])
 }
 return {rows,speed,uv,ms:performance.now()-t0}
}

export function pgWave(q,n=20){
 if(!Array.isArray(q)||![12,20].includes(q.length)||!q.every(x=>Number.isFinite(x)&&x>=1&&x<=4.5))throw Error('12 / 20 samples · 1–4.5 mL/s');
 return Array.from({length:n},(_,i)=>q.reduce((s,v,j)=>{
  let a=2*Math.PI*(i/n-j/q.length),y=1;
  for(let k=1;k<=q.length/2;k++)y+=(k===q.length/2?1:2)*Math.cos(k*a);
  return s+v*y/q.length
 },0))
}
