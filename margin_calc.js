// RMS convention: mean over time and points, sum over coordinates. All distances in mm/s.
export const marginModes=['unrestricted','phase_uniform','constant'];
const epsilon=Number.EPSILON*64;
function sums(size){
  const value=new Float64Array(size),remainder=new Float64Array(size);
  return {value,add(k,a){const diff=a-remainder[k],next=value[k]+diff;remainder[k]=(next-value[k])-diff;value[k]=next}}
}
export function margins(g,q){
 const n=q.sac.length,t=g.t,N=n*t;
 if(n<=0||t!==q.n_frames)throw Error('Invalid support');
 return Object.keys(q.contrasts).map(key=>{
   const [a,b]=key.split('_minus_'),u=q.streams[a],v=q.streams[b],r=g.ref;
   const sum=sums(10),frame=sums(3),cycle=sums(6);
   for(let f=0;f<t;f++){
     const m=sums(6);
     for(const p of q.sac){
       const offset=3*(g.n*f+p);
       for(let k=0;k<3;k++){
         const j=offset+k,x=(u[j]-r[j])*1000,y=(v[j]-r[j])*1000,d=(u[j]-v[j])*1000;
         sum.add(0,d*d);sum.add(1,d*x);sum.add(2,d*(x+y));sum.add(3,x*x);sum.add(4,y*y);
         m.add(k,d/n);m.add(k+3,x/n)
       }
     }
     for(let k=0;k<3;k++){
       const d=m.value[k],x=m.value[k+3];
       frame.add(0,d*d/t);frame.add(1,d*x/t);
       cycle.add(k,d/t);cycle.add(k+3,x/t)
     }
   }
   const total=cycle.value;
   let len=0,along=0;for(let k=0;k<3;k++){len+=total[k]**2;along+=total[k]*total[k+3]}
   const z=sum.value,vectors=[z[0]/N,frame.value[0],len],inner=[z[1]/N,frame.value[1],along];
   const delta=z[2]/N,uu=z[3]/N,vv=z[4]/N,tie=Math.abs(delta)<=epsilon*Math.max(1,uu,vv);
   if(!Number.isFinite(delta)||Math.abs(delta-(uu-vv))>8*epsilon*Math.max(1,uu,vv))throw Error('Squared contrast check');
   const angle=q.contrasts[key].mean_angle_deg,row={contrast:key,n_frames:t,n_sac:n,squared_difference_mm2_s2:delta,
    field_distance_mm_s:Math.sqrt(vectors[0]),ref_rms_mm_s:q.ref_rms_mm_s,numerical_tie:tie,mean_axis_rotation_lower_deg:angle==null?null:Math.abs(angle)/2};
   const curve={};
   for(const [i,k]of marginModes.entries()){
     const distance=Math.sqrt(vectors[i]),d=distance>epsilon*Math.max(1,row.field_distance_mm_s);
     const rho=tie?0:d?Math.abs(delta)/(2*distance):null;
     row[k+'_distance_mm_s']=distance;row[k+'_tie_mm_s']=rho;
     const scale=tie||!d?0:delta/(2*vectors[i]),x=inner[i]*scale,y=x-scale*vectors[i];
     curve[k]=fraction=>{
       if(rho===null||!Number.isFinite(fraction)||fraction<0)throw Error('Undefined perturbation');
       const w=rho*fraction;
       const first=Math.sqrt(Math.max(0,uu-2*fraction*x+w*w));
       const second=Math.sqrt(Math.max(0,vv-2*fraction*y+w*w));
       const gap=first+second>0?(tie?0:(1-fraction)*delta/(first+second)):0;
       return {first,second,change:w,gap}
     }
   }
   row.unrestricted_tie_pct=row.unrestricted_tie_mm_s==null?null:100*row.unrestricted_tie_mm_s/q.ref_rms_mm_s;
   return {a,b,row,curve}
 })
}

