// Deterministic participant bootstrap. NumPy default_rng(23451) state at the first draw.
// Uses the lower and then the upper 32 bits. The browser tests replay all 13 frozen intervals.
const initial=146814377929317331133607355441823288760n,
 increment=154691189637173308722459387322018002089n,
 multiplier=47026247687942121848144207491837523525n;
let words,cache=new Map();
export function stream(){
 if(words)return words;
 let state=initial;
 const U=new Uint32Array(1000000);
 for(let i=0;i<U.length;i+=2){
   state=BigInt.asUintN(128,state*multiplier+increment);
   let x=BigInt.asUintN(64,state^(state>>64n)),k=state>>122n;
   let r=BigInt.asUintN(64,(x>>k)|(x<<(64n-k)));
   U[i]=Number(r&4294967295n);U[i+1]=Number(r>>32n)
 }
 words=U;
 return words
}
function indexes(n){
 if(cache.has(n))return cache.get(n);
 let a=stream(),N=n*10000,q=new Uint8Array(N),unit=4294967296,s=unit%n,i=0,k=0;
 if(!n||n>96)throw Error('CMHA · invalid sample size');
 while(i<N){
   if(k>=a.length)throw Error('CMHA · insufficient draws');
   let d=a[k++]*n;
   if(d%unit>=s)q[i++]=Math.floor(d/unit)
 }
 cache.set(n,q);return q
}
export function bootstrap(values){
 const n=values.length,q=indexes(n),y=new Float64Array(n),out=new Float64Array(10000);
 if(!values.every(Number.isFinite))throw Error('CMHA · missing estimate');
 for(let i=0,k=0;i<out.length;i++){
    for(let j=0;j<n;j++)y[j]=values[q[k++]];
    y.sort();out[i]=(y[(n-1)>>1]+y[n>>1])*.5
 }
 out.sort();
 return [out[249]*.025+out[250]*.975,out[9749]*.975+out[9750]*.025]
}
if(typeof self!=='undefined'&&typeof self.postMessage==='function'&&typeof document==='undefined'){
 self.onmessage=e=>{
  const {id,values}=e.data;
  try{self.postMessage({id,result:bootstrap(values)})}
  catch{self.postMessage({id,error:true})}
 }
}
