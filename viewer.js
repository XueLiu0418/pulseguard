import {$,$$,S,D,F,L,I,num,parseArray,canvas,norm} from './core.js';
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=a=>a.map(x=>x/(norm(a)||1));
const add=(a,b,s=1)=>a.map((x,i)=>x+b[i]*s);
function view(r,u){let R=unit(r),V=unit(cross(R,u)),U=unit(cross(V,R));return {R,U,V,z:1}}
const presets={audit:()=>presets.mca(),mcaTour:()=>presets.mca(),cmha:()=>view([.86,.18,-.46],[-.25,.97,.13]),aneug:()=>view([1,.08,.19],[-.08,1,.21]),mesh:()=>view([.145,.531,-.835],[-.05,.84,.54]),pair111:()=>view([.96,.05,-.29],[-.025,.96,.29]),pair007:()=>view([.84,.53,.1],[-.15,.12,.98]),pairLocal:()=>view([.88,-.42,.15],[.27,.58,.75]),ixi:()=>view([1,.04,.12],[-.03,.96,.26]),mca:()=>view([.145,.531,-.835],[-.05,.84,.54]),point:()=>view([.88,-.42,.15],[.27,.63,.62]),bench:()=>view([-.11,.98,.14],[.65,.01,-.74])};
export function resetCam(k){S.cam[k]=presets[k]()}
function turn(cam,x,y){
 let R=unit(add(cam.R,cam.V,x)),V=unit(cross(R,cam.U));
 let U=unit(add(cam.U,V,y));V=unit(cross(R,U));Object.assign(cam,{R,U,V})
}
const stops=[[0,25,54,105],[0.16,35,86,159],[0.34,51,137,195],[0.51,124,194,225],[0.65,215,217,230],[0.79,222,137,165],[0.91,201,69,102],[1,146,26,61]];
function rgb(t){
 let i=1;while(i<stops.length-1&&stops[i][0]<t)i++;let a=stops[i-1],b=stops[i],k=num((t-a[0])/(b[0]-a[0]),0,1);
 return a.slice(1).map((x,k0)=>Math.round(x+(b[k0+1]-x)*k))
}
const colors=Array.from({length:256},(_,i)=>'rgb('+rgb(i/255).join(',')+')');
export const palette=(s,m=1.1)=>colors[num(Math.round(s/m*255),0,255)];
export const gradient=`linear-gradient(90deg,${stops.map(p=>'rgb('+p.slice(1).join(',')+') '+100*p[0]+'%').join(',')})`;
const objects=new WeakMap();
function shape(raw){
 if(objects.has(raw))return objects.get(raw);
 const x=raw.x instanceof Float32Array?raw.x:parseArray(raw.x),f=raw.f instanceof Uint16Array?raw.f:parseArray(raw.f,Uint16Array),sac=raw.sac instanceof Uint8Array?raw.sac:parseArray(raw.sac,Uint8Array),tags=raw.tags instanceof Uint8Array?raw.tags:parseArray(raw.tags,Uint8Array),n=new Float32Array(x.length);
 const lo=[1e5,1e5,1e5],hi=[-1e5,-1e5,-1e5],pt=i=>[x[i*3],x[i*3+1],x[i*3+2]];
 for(let i=0;i<x.length;i++){let j=i%3;lo[j]=Math.min(lo[j],x[i]);hi[j]=Math.max(hi[j],x[i])}
 const c=lo.map((a,i)=>(hi[i]+a)/2),ports=[];
 for(let k=0;k<f.length;k+=3){
  let i=f[k],j=f[k+1],l=f[k+2],a=pt(i),b=pt(j),d=pt(l);
  if(tags[k/3]!==4){ports.push(k);continue}
  let N=cross(add(b,a,-1),add(d,a,-1));
  for(let q of [i,j,l])for(let h=0;h<3;h++)n[3*q+h]+=N[h]
 }
 for(let i=0;i<n.length;i+=3){let z=Math.hypot(n[i],n[i+1],n[i+2])||1;for(let k=0;k<3;k++)n[i+k]/=z}
 const sections={};for(let [k,v] of Object.entries(raw.sections||{}))sections[k]={...v,pts:parseArray(v.pts),rim:parseArray(v.rim)};
 const res={x,f,n,c,tags,ports,sac,sections,centers:raw.centers};
 objects.set(raw,res);return res
}
function project(q,cam,w,h){
 const {R,U,V}=cam,{x,c}=q;let xmin=1e5,xmax=-1e5,ymin=1e5,ymax=-1e5;
 let coords=new Float32Array(x.length);
 for(let i=0;i<x.length;i+=3){
  const a=x[i]-c[0],b=x[i+1]-c[1],e=x[i+2]-c[2];
  let l=coords[i]=R[0]*a+R[1]*b+R[2]*e,m=coords[i+1]=U[0]*a+U[1]*b+U[2]*e;
  coords[i+2]=V[0]*a+V[1]*b+V[2]*e;
  xmin=Math.min(xmin,l);xmax=Math.max(xmax,l);ymin=Math.min(ymin,m);ymax=Math.max(ymax,m)
 }
 const z=cam.z*Math.min(w*(w<420?.84:.79)/(xmax-xmin), (h*.744)/(ymax-ymin));
 const focus=cam.focus?add(cam.focus,c,-1):null;
 const X=w*.5-z*(focus?dot(R,focus):(xmax+xmin)/2),Y=h*.466+z*(focus?dot(U,focus):(ymax+ymin)/2);
 for(let i=0;i<x.length;i+=3){coords[i]=X+coords[i]*z;coords[i+1]=Y-coords[i+1]*z}
 const at=(a,b,e)=>[X+z*(R[0]*a+R[1]*b+R[2]*e),Y-z*(U[0]*a+U[1]*b+U[2]*e),V[0]*a+V[1]*b+V[2]*e];
 return {R,U,V,z,c,coords,X,Y,at,p:(a,b,e)=>at(a-c[0],b-c[1],e-c[2])}
}
const tmp=(w,h)=>{const e=document.createElement('canvas');e.width=w;e.height=h;return e};
const layers=new WeakMap();
// Orthographic, depth-tested triangle rasterization with smooth normals. Works on devices without WebGL.
function glass(view,Q,P,w,h,opaque,holder,force){
 const dims=[w,h,...P.R,...P.U,P.z,P.X,P.Y,S.dark,opaque,view].join('/');
 let last=layers.get(holder);if(!force&&last?.dims===dims&&last?.q===Q)return last;
 const f=Q.f,c=P.coords,d=Math.min(1.65,window.devicePixelRatio===1?1.45:window.devicePixelRatio),W=Math.round(w*d),H=Math.round(h*d);
 const front=tmp(W,H),back=tmp(W,H),g=front.getContext('2d'),t=back.getContext('2d');
 let im=g.createImageData(W,H),ib=t.createImageData(W,H),px=im.data,pb=ib.data,depth=new Float32Array(W*H).fill(-1e5);
 const nn=new Float32Array(c.length),n=Q.n;
 for(let i=0;i<c.length;i+=3){
  nn[i]=P.R[0]*n[i]+P.R[1]*n[i+1]+P.R[2]*n[i+2];
  nn[i+1]=P.U[0]*n[i]+P.U[1]*n[i+1]+P.U[2]*n[i+2];
  nn[i+2]=P.V[0]*n[i]+P.V[1]*n[i+1]+P.V[2]*n[i+2]
 }
 const dark=S.dark;
 for(let j=0;j<f.length;j+=3){
   if(Q.tags[j/3]!==4)continue;
   const a=f[j]*3,b=f[j+1]*3,r=f[j+2]*3;
   const x=c[a]*d,y=c[a+1]*d,X=c[b]*d,Y=c[b+1]*d,u=c[r]*d,v=c[r+1]*d;
   const A=((Y-v)*(x-u)+(u-X)*(y-v));
   if(A>=-1e-6)continue;
   const l=Math.max(0,Math.floor(Math.min(x,X,u))),right=Math.min(W,Math.ceil(Math.max(x,X,u))),top=Math.max(0,Math.floor(Math.min(y,Y,v))),bottom=Math.min(H,Math.ceil(Math.max(y,Y,v)));
   const a0=(Y-v)/A,b0=(u-X)/A,c0=(v-y)/A,d0=(x-u)/A;
   for(let t=top;t<bottom;t++){
    let p=a0*(l+.5-u)+b0*(t+.5-v),q=c0*(l+.5-u)+d0*(t+.5-v),k=t*W+l;
    for(let i=l;i<right;i++,k++,p+=a0,q+=c0){
     const m=1-p-q;if(p<-.00001||q<-.00001||m<-.00001)continue;
     const z=p*c[a+2]+q*c[b+2]+m*c[r+2];if(depth[k]>=z)continue;depth[k]=z;
     let nx=p*nn[a]+q*nn[b]+m*nn[r],ny=p*nn[a+1]+q*nn[b+1]+m*nn[r+1],nz=p*nn[a+2]+q*nn[b+2]+m*nn[r+2];
     let den=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);nx*=den;ny*=den;nz=Math.max(0,nz*den);
     const edge=1-nz,rim=edge*edge,light=Math.max(0,-.5*nx+.68*ny+.535*nz);
     let gleam=Math.max(0,-.28*nx+.382*ny+.88*nz);for(let a=0;a<5;a++)gleam*=gleam;
     let pigment=Q.sac[a/3]*p+Q.sac[b/3]*q+Q.sac[r/3]*m;
     const s=k*4;
     if(opaque){
      let sh=.5+.46*light-.18*rim;
      px[s]=(67+177*pigment)*sh+43*gleam+4;px[s+1]=(143-31*pigment)*sh+70*gleam+11;px[s+2]=(187-94*pigment)*sh+77*gleam+21;px[s+3]=255;
     }else{
      let shine=gleam*174;
      px[s]=(dark?128:30)+light*75+shine;px[s+1]=(dark?203:110)+light*80+shine;px[s+2]=(dark?245:163)+light*70+shine;
      px[s+3]=(dark?11:14)+100*gleam+130*rim+30*edge;
     }
     pb[s]=(dark?11:166)+38*light;pb[s+1]=(dark?63:211)+21*light;pb[s+2]=(dark?101:232)+16*light;
     pb[s+3]=(dark?85:121)+60*rim
    }
   }
 }
 g.putImageData(im,0,0);t.putImageData(ib,0,0);
 last={q:Q,dims,front,back};layers.set(holder,last);return last
}
const linesCache=new WeakMap();
function lines(g,P,trace,it,limit){
 if(!trace)return;
 let map=linesCache.get(trace);if(!map){map={};linesCache.set(trace,map)}
 const a=map[it]??(map[it]=parseArray(trace.lines[it],Int16Array));
 const {R,U,V,z,X,Y}=P,paths=[];
 let list=[],dep=0;
 for(let i=0;i<a.length;i+=4){
  if(a[i+3]<0){if(list.length)paths.push({list,d:dep/list.length});list=[];dep=0;continue}
  let scale=trace.scale||1000,x=a[i]/scale,y=a[i+1]/scale,h=a[i+2]/scale;
  list.push([X+z*(R[0]*x+R[1]*y+R[2]*h),Y-z*(U[0]*x+U[1]*y+U[2]*h),a[i+3]/(trace.speed_scale?.[it]||10000)]);dep+=V[0]*x+V[1]*y+V[2]*h
 }
 paths.sort((a,b)=>a.d-b.d);
 g.save();g.lineCap='round';g.lineJoin='round';
 const unit=num(z/30,.55,1.7);
 for(let k=0;k<paths.length;k++){
   let a=paths[k].list,p=a[0],alpha=k/paths.length;
   g.globalAlpha=.51+.48*alpha;
   for(let j=1;j<a.length;){
     const speed=a[j][2];g.beginPath();g.moveTo(p[0],p[1]);
     let end=Math.min(a.length,j+5);
     for(;j<end;j++){p=a[j];g.lineTo(p[0],p[1]);if(Math.abs(p[2]-speed)>.058){j++;break}}
     g.strokeStyle=palette((speed+p[2])/2,limit);g.lineWidth=unit*(.86+.87*alpha+.46*num(speed/limit,0,1));g.stroke()
   }
 }
 g.restore()
}
function scatter(g,P,Q,points,it,limit){
 if(!points)return;
 let order=Array.from({length:Q.x.length/3},(_,i)=>i).sort((i,j)=>P.coords[i*3+2]-P.coords[j*3+2]);
 const offset=it*3*(points.count||order.length),v=points.uv,fac=points.factor||1;
 g.save();
 for(let k=0;k<order.length;k++){
   const i=order[k],j=i*3,h=offset+j,x=P.coords[j],y=P.coords[j+1],s=fac*Math.hypot(v[h],v[h+1],v[h+2]);
   if(s<.002)continue;
   g.globalAlpha=.46+.54*k/order.length;g.fillStyle=palette(s,limit);g.beginPath();g.arc(x,y,num(P.z*.053,1.32,4.2),0,2*Math.PI);g.fill()
 }
 g.restore()
}
function section(g,P,part,jet,active){
 if(!part)return;
 let c=part.pts,s=part.rim;
 g.save();g.fillStyle=S.dark?'rgba(138,186,247,.23)':'rgba(59,104,167,.22)';g.lineWidth=1.15;
 g.beginPath();
 for(let j=0;j<c.length;j+=9){let a=P.p(c[j],c[j+1],c[j+2]),b=P.p(c[j+3],c[j+4],c[j+5]),m=P.p(c[j+6],c[j+7],c[j+8]);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(m[0],m[1]);g.closePath()}
 g.fill();g.strokeStyle=S.dark?'#c0e1ff':'#153d72';g.beginPath();
 for(let j=0;j<s.length;j+=6){let a=P.p(s[j],s[j+1],s[j+2]),b=P.p(s[j+3],s[j+4],s[j+5]);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1])}
 g.lineWidth=active?2.25:1.3;g.stroke();
 if(jet&&norm(jet)>0){
  const t=unit(jet),l=num(P.z*2.9,34,108),p=P.p(...part.center),x=p[0],y=p[1],dx=l*dot(P.R,t),dy=-l*dot(P.U,t);
  let a=Math.atan2(dy,dx);
  g.translate(x,y);g.rotate(a);
  const r=Math.hypot(dx,dy);g.strokeStyle='white';g.fillStyle='#cc2548';g.lineWidth=1.6;
  g.beginPath();g.moveTo(-2,-2.7);g.lineTo(r-10,-2.7);g.lineTo(r-11,-6.9);g.lineTo(r+2,0);g.lineTo(r-11,6.9);g.lineTo(r-10,2.7);g.lineTo(-2,2.7);g.closePath();g.fill();g.stroke()
 }
 g.restore()
}
function notes(g,P,Q,w,h,opt){
 const dark=S.dark,ink=dark?'#d4e4fb':'#425770';
 g.save();g.font='500 12px "Segoe UI", "Microsoft YaHei", sans-serif';g.lineWidth=1;
 if(Q.centers&&opt.labels&&w>300){
  const labels=[[0,L('入口','Inlet'),opt.obj==='bench'?1:-1,-1],[3,opt.obj==='bench'?L('远端','Distal'):L('瘤囊','Sac'),1,-1]];
  for(let [i,title,dx,dy] of labels){
    let [x,y]=P.p(...Q.centers[i]);if(x<10||y<8||x>w-10||y>h-8)continue;
    let s=g.measureText(title).width,l=num(x+dx*num(w*.125,50,108),22+s+(dx<0?0:-s),w-22-(dx>0?s:0)),t=num(y+dy*h*.158,45,h-66);
    if(Math.abs(l-x)<26)continue;
    g.beginPath();g.strokeStyle=dark?'#a6bfd3':'#7e94ac';g.moveTo(x,y);g.lineTo(l-dx*17,t);g.lineTo(l,t);g.stroke();
    g.fillStyle=i===0?'#095a99':'#a6395d';g.beginPath();g.arc(x,y,3.35,0,Math.PI*2);g.fill();g.strokeStyle='#fff';g.stroke();
    g.textAlign=dx>0?'left':'right';g.fillStyle=ink;g.fillText(title,l+dx*5,t+4)
  }
 }
 if(!opt.split||opt.right){let bar=opt.obj==='bench'?10:2;
 if(P.z*bar>w*.19)bar*=.5;
 let x=w-21-bar*P.z,y=h-19;
 g.beginPath();g.strokeStyle=ink;g.moveTo(x,y-4);g.lineTo(x,y);g.lineTo(w-21,y);g.lineTo(w-21,y-4);g.stroke();
 g.textAlign='center';g.fillStyle=ink;g.font='11px "Segoe UI",sans-serif';g.fillText(bar+' mm',x+bar*P.z/2,y-6);
 }if(!opt.split||!opt.right){g.translate(39,h-35);g.lineWidth=1.4;g.font='600 10px "Segoe UI",sans-serif';
 for(let i=0;i<3;i++){
   const ax=P.R[i]*19,ay=-P.U[i]*19;
   g.strokeStyle=g.fillStyle=['#cb5f55','#189579','#4465c0'][i];
   g.beginPath();g.moveTo(0,0);g.lineTo(ax,ay);g.stroke();g.fillText('XYZ'[i],ax*1.4,ay*1.4+3)
 }
 }g.restore()
}
export function renderScene(el,opt){
 if(!el||!opt.raw)return;
 const r=canvas(el,1.75);if(!r)return;
 const {g,w,h}=r,{obj='mca',mode='flow',trace,it=0,points,limit=1.1,jet,raw,seg}=opt;
 let cam=S.cam[obj];if(!cam){resetCam(obj);cam=S.cam[obj]}
 const Q=shape(raw),P=project(Q,cam,w,h),opaque=mode==='shell';
 const mesh=glass(obj,Q,P,w,h,opaque,el);
 if(!S.dark){g.save();g.shadowColor='rgba(44,78,120,.16)';g.shadowBlur=24;g.shadowOffsetY=11;g.drawImage(mesh.back,0,0,w,h);g.restore()}
 else g.drawImage(mesh.back,0,0,w,h);
 if(mode==='points')scatter(g,P,Q,points,it,limit);
 if(mode==='flow'||mode==='section')lines(g,P,trace,it,limit);
 opt.paint?.(g,P,w,h,el);
 g.drawImage(mesh.front,0,0,w,h);
 opt.annotate?.(g,P,w,h,el);
 if(seg&&(mode==='section'||mode==='shell'||opt.overlay||obj==='bench'))section(g,P,Q.sections[seg],jet,true);
 const pair=el.closest?.('.viewport.dual'),scene=el.closest?.('.scene');
 const split=!!(scene&&pair&&pair.clientWidth>1.6*scene.clientWidth);
 notes(g,P,Q,w,h,{...opt,split,right:!!scene?.previousElementSibling});
}
export function controls(el,obj,redraw){
 let start=null,draw=()=>{if(el._wait)return;el._wait=requestAnimationFrame(()=>{el._wait=0;redraw()})};
 const pointers=new Map(),dist=()=>{const [a,b]=pointers.values();return Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))};
 let span=0;
 el.onpointerdown=e=>{if(e.button!==0)return;if(!S.cam[obj])resetCam(obj);el.setPointerCapture(e.pointerId);start=[e.clientX,e.clientY];pointers.set(e.pointerId,start);if(pointers.size>=2)span=dist();el.classList.add('grabbing')};
 el.onpointermove=e=>{
  if(!start||!pointers.has(e.pointerId)||!el.hasPointerCapture(e.pointerId))return;
  const p=[e.clientX,e.clientY];pointers.set(e.pointerId,p);
  if(pointers.size>=2){let next=dist();S.cam[obj].z=num(S.cam[obj].z*next/(span||next),.5,3.3);span=next}
  else turn(S.cam[obj],(p[0]-start[0])*.009,(p[1]-start[1])*.009);
  start=p;draw()
 };
 el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
  pointers.delete(e.pointerId);span=pointers.size>=2?dist():0;start=pointers.size?pointers.values().next().value:null;
  if(!start)el.classList.remove('grabbing')
 };
 el.onwheel=e=>{if(!S.cam[obj])return;e.preventDefault();S.cam[obj].z=num(S.cam[obj].z*Math.exp(-e.deltaY*.0012),.5,3.3);draw()};
 el.onkeydown=e=>{let i=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','Home'].indexOf(e.key);if(i<0)return;e.preventDefault();if(i<4)turn(S.cam[obj],[-.16,.16,0,0][i],[0,0,-.16,.16][i]);else if(i===6)resetCam(obj);else S.cam[obj].z=num(S.cam[obj].z*(i===4?1.12:.9),.5,3.3);draw()};
}

