// All input vectors in m/s. Split squared vector error before pooling.
// ||u-v||² = (||u||-||v||)² + 2 ||u|| ||v|| (1-cos θ).
// The angular contribution is zero by continuity if a vector vanishes.
// A local angle only exists for two nonzero velocities.
function result(e,s,n){
 const delta=e-s;
 if(n<1||![e,s].every(Number.isFinite)||s<0||e<0||delta< -Math.max(1e-30,e,s)*2e-11)throw Error('Inconsistent velocity split');
 s=Math.min(s,e);
 const d=e-s;
 return {n,total:Math.sqrt(e/n),speed:Math.sqrt(s/n),turn:Math.sqrt(d/n),share:e?100*d/e:null}
}
export function pointDifference(a,b){
 if(a?.length!==3||b?.length!==3||![...a,...b].every(Number.isFinite))throw Error('Expected two finite velocity triples');
 const u=Math.hypot(...a),v=Math.hypot(...b),gap=(v+u)?((b[0]-a[0])*(b[0]+a[0])+(b[1]-a[1])*(b[1]+a[1])+(b[2]-a[2])*(b[2]+a[2]))/(v+u):0;
 const error2=(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2;
 const dot=a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const cross=Math.hypot(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]);
 return {...result(error2,gap*gap,1),u,v,gap,angle:u&&v?Math.atan2(cross,dot)*180/Math.PI:null}
}
export function fieldDifference(ref,prediction,points,frames){
 const len=points*frames*3;
 if(![points,frames].every(n=>Number.isSafeInteger(n)&&n>0)||ref.length!==len||prediction.length!==len)throw Error('Field shape');
 const phase=[];let total=0,speed=0;
 for(let k=0;k<frames;k++){
  let e=0,s=0;
  for(let j=k*points*3,end=j+points*3;j<end;j+=3){
   const x=ref[j],y=ref[j+1],z=ref[j+2],a=prediction[j],b=prediction[j+1],c=prediction[j+2];
   const den=Math.sqrt(a*a+b*b+c*c)+Math.sqrt(x*x+y*y+z*z);
   const q=den?((a-x)*(a+x)+(b-y)*(b+y)+(c-z)*(c+z))/den:0;
   e+=(x-a)**2+(y-b)**2+(z-c)**2;s+=q*q
  }
  phase.push(result(e,s,points));total+=e;speed+=s
 }
 return {phase,cycle:result(total,speed,points*frames)}
}
export function seriesDifference(visit,count){
 let e=0,s=0;const phase=[];
 for(let j=0;j<count;j++){
  const x=pointDifference(...visit(j));
  phase.push(x);e+=x.total**2;s+=x.speed**2
 }
 return {phase,cycle:result(e,s,count)}
}

