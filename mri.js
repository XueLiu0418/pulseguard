import {pgWave} from './network.js';
const sum=a=>a.reduce((x,y)=>x+y,0),mean=a=>sum(a)/a.length,finite=(x,min=-100,max=100)=>Number.isFinite(x)&&x>=min&&x<=max;
const check=(x)=>{if(!x)throw Error('MRI JSON')};
function shape(x,d,fn=finite){if(!d.length)return fn(x);return Array.isArray(x)&&x.length===d[0]&&x.every(v=>shape(v,d.slice(1),fn))}
export function loadSection(d){
 const P=d?.plane_id?.length,H=d?.magnitude?.[0]?.length,W=d?.magnitude?.[0]?.[0]?.length,T=d?.velocity_m_s?.[0]?.length;
 check(P>=1&&P<=15&&H>=5&&H<=64&&W>=5&&W<=64&&T>=3&&T<=80);
 check(shape(d.magnitude,[P,H,W],x=>finite(x,0,1e12)&&x<1e12)&&d.magnitude.every(x=>Math.max(...x.flat())>0));
 check(shape(d.velocity_m_s,[P,T,H,W])&&shape(d.background_m_s,[P,T])&&shape(d.spacing_mm,[2],v=>finite(v)&&v>0));
 check(shape(d.plane_id,[P],x=>Number.isInteger(x)&&finite(x,0,1e7))&&d.plane_id.every((v,i,a)=>!i||v>a[i-1]));
 check(shape(d.seed_rc,[P,2],x=>Number.isInteger(x)&&x>=0)&&d.seed_rc.every(([r,c])=>r<H&&c<W));
 check(shape(d.normal_xyz,[P,3])&&d.normal_xyz.every(r=>Math.abs(Math.hypot(...r)-1)<1e-5));
 check(finite(d.rr_ms,0,1e5)&&d.rr_ms>0&&finite(d.venc_m_s,0)&&d.venc_m_s>0&&Number.isInteger(d.origin_frame)&&finite(d.origin_frame,0,T-1));
 return Object.fromEntries(['magnitude','velocity_m_s','background_m_s','spacing_mm','plane_id','seed_rc','normal_xyz','rr_ms','venc_m_s','origin_frame'].map(k=>[k,d[k]]))
}
export function extract(d,i,t,sign=1,point=null){
 const mag=d.magnitude[i],raw=d.velocity_m_s[i],bg=d.background_m_s[i],h=mag.length,w=mag[0].length,T=raw.length;
 const seed=point||d.seed_rc[i],s=seed[0]*w+seed[1],M=mag.flat(),max=Math.max(...M),U=raw.map(a=>a.flat());
 const V=U.map((a,j)=>a.map(x=>x-bg[j])),avg=M.map((_,k)=>mean(V.map(a=>a[k])));
 const orient=avg[s]>=0?1:-1,ok=M.map((x,j)=>x>max*t&&orient*avg[j]>.08),roi=new Set();
 const queue=ok[s]?[s]:[];let edge=false;
 for(let j=0;j<queue.length;j++){
   let k=queue[j];if(roi.has(k))continue;roi.add(k);
   const r=Math.floor(k/w),c=k%w;
   if(!r||!c||r===h-1||c===w-1)edge=true;
   for(let a=Math.max(0,r-1);a<=Math.min(h-1,r+1);a++)for(let b=Math.max(0,c-1);b<=Math.min(w-1,c+1);b++)if(ok[a*w+b]&&!roi.has(a*w+b))queue.push(a*w+b)
 }
 const pix=[...roi],n=pix.length,area=d.spacing_mm[0]*d.spacing_mm[1],order=U.map((_,t)=>(t+d.origin_frame)%T);
 const flow=v=>n?order.map(j=>sign*area*sum(pix.map(k=>v[j][k]))):[];
 const q=flow(V),uncorrected=flow(U),ratio=n?Math.max(...U.map(row=>Math.max(...pix.map(k=>Math.abs(row[k])))))/d.venc_m_s:null;
 return {seed,edge,roi:pix,n,area:n*area,ratio,q,uncorrected,mean:n?mean(q):null,avg:avg.map(v=>sign*v),order,h,w}
}
export function evaluate(d,o){
 const {plane:i,cut,sign,seed}=o,a=extract(d,i,cut/100,sign,seed);
 const neighbors=[i-1,i+1].filter(j=>j>=0&&j<d.plane_id.length).map(j=>({plane:d.plane_id[j],mean:extract(d,j,cut/100,sign).mean}));
 const sweep=[cut-5,cut+5].map(m=>({threshold:m/100,mean:extract(d,i,m/100,sign,seed).mean}));
 const fail=[],warn=[];
 if(!a.n)fail.push('empty');else{
  if(a.edge)fail.push('clipped');if(a.n<3)fail.push('too_few');if(a.ratio>=.98)fail.push('venc');
  if(a.mean<=0)fail.push('sign');else if(Math.min(...a.q)<=0)fail.push('reverse');
  if([12,20].includes(a.q.length)){
   try{const dense=pgWave(a.q,1024);if(Math.min(...a.q)<1||Math.max(...a.q)>4.5||Math.min(...dense)<=0||Math.max(...dense)>5)fail.push('range')}catch{fail.push('range')}
  }
  for(const [r,name] of [[neighbors,'plane'],[sweep,'sweep']])if(!r.length||r.some(b=>b.mean==null||Math.abs(b.mean-a.mean)>.1*Math.abs(a.mean)))warn.push(name)
 }
 if(Math.abs(d.rr_ms-896)>1e-6)fail.push('period');
 if(![12,20].includes(a.order.length))fail.push('length');
 return {...a,neighbors,sweep,fail,warn,plane:d.plane_id[i],cut:cut/100,sign,normal_xyz:d.normal_xyz[i].map(a=>sign*a),rr_ms:d.rr_ms,venc_m_s:d.venc_m_s,spacing_mm:d.spacing_mm}
}

