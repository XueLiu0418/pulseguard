import {S,L,F,num} from './core.js';
import {renderScene,palette} from './viewer.js';
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],tau=Math.PI*2;
const axisMean=pts=>[0,1,2].map(d=>pts.reduce((sum,v)=>sum+v[d],0)/pts.length);
export const vecAt=(a,g,i,t)=>{const j=3*(i+t*g.n);return [a[j],a[j+1],a[j+2]]};
const diff=(x,y)=>x.map((v,i)=>v-y[i]);
const pickup=new WeakMap();
function spot(ctx,x,y,r,color,alpha=1,outline=''){
 ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.globalAlpha=alpha;ctx.fillStyle=color;ctx.fill();
 if(outline){ctx.lineWidth=1.2;ctx.strokeStyle=outline;ctx.stroke()}
}
function arrow(ctx,x,y,u,v,col,lw,halo=false){
 const a=Math.hypot(u,v);
 if(a<2){spot(ctx,x,y,Math.max(1.15,lw),col,ctx.globalAlpha);return}
 const c=u/a,s=v/a,cap=Math.min(a*.46,3.3*lw),start=halo?0:-.38*a;
 ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(s,c));ctx.translate(start,0);
 ctx.beginPath();ctx.moveTo(0,-lw*.5);ctx.lineTo(a-cap,-lw*.5);ctx.lineTo(a-cap,-1.4*lw);ctx.lineTo(a,0);ctx.lineTo(a-cap,1.4*lw);ctx.lineTo(a-cap,lw*.5);ctx.lineTo(0,lw*.5);ctx.closePath();
 ctx.lineJoin='round';ctx.strokeStyle=halo?'rgba(255,255,255,.95)':'rgba(255,255,255,.5)';ctx.lineWidth=halo?1.8:.65;ctx.stroke();ctx.fillStyle=col;ctx.fill();ctx.restore()
}
function outline(ctx,p,g,idx){
 const [a,b]=g.normal.map((v,i)=>!v?i:-1).filter(i=>i>=0);
 const faces=new Map(),at=(o,j,k)=>{let v=g.xyz[o].slice();v[a]+=.5*j*g.spacing[a];v[b]+=.5*k*g.spacing[b];return v};
 const token=x=>x.map(v=>v.toFixed(4)).join('.');
 for(let i of idx){
  let z=[at(i,-1,-1),at(i,-1,1),at(i,1,1),at(i,1,-1)];
  for(let j=0;j<4;j++){
   const u=z[j],v=z[(j+1)%4],key=[token(u),token(v)].sort().join('/');
   if(faces.has(key))faces.delete(key);else faces.set(key,[u,v])
  }
 }
 ctx.beginPath();for(let [x,y] of faces.values()){let [a,b]=p.p(...x),[c,d]=p.p(...y);ctx.moveTo(a,b);ctx.lineTo(c,d)}
 ctx.strokeStyle=S.dark?'#c0e1ff':'#173b69';ctx.globalAlpha=.9;ctx.lineWidth=1.5;ctx.stroke()
}
export function bindPick(el,on){
 let move;
 el.addEventListener('pointerdown',e=>move=e.isPrimary!==false?[e.clientX,e.clientY]:null);
 el.addEventListener('pointercancel',()=>{move=null});
 el.addEventListener('pointerup',e=>{
  const r=el.getBoundingClientRect(),a=move;move=null;
  if(!a||Math.hypot(e.clientX-a[0],e.clientY-a[1])>5)return;
  let ids=pickup.get(el)||[],winner=null,near=16;
  for(let [i,x,y] of ids){let d=Math.hypot(x+r.left-e.clientX,y+r.top-e.clientY);if(d<=near){near=d;winner=i}}
  if(winner!=null)on(winner)
 })
}
export function renderPaired(el,g,m,q,{mode,key,obj,id,limit,focus,slice=-1},right,t){
 const active=mode==='section'?q.neck:slice>=0?[...q.neck,...q.sac].filter(i=>g.level[i]===slice):[...q.neck,...q.sac],r=q.frames[t],section=axisMean(q.neck.map(i=>g.xyz[i]));
 const jet=right?r[key].axis:r.reference_axis,source=right?q.streams[key]:g.ref;
 const show=mode==='error'&&right;
 renderScene(el,{raw:g.meshes[m.mesh],obj,mode:'voxels',labels:false,
  paint(ctx,p,w,h){
   const px=Math.min(...g.spacing)*p.z,points=active.map(i=>[i,...p.p(...g.xyz[i])]).sort((a,b)=>a[3]-b[3]);
   pickup.set(el,points);
   const top=mode==='section'||mode==='dots';
   ctx.save();
   for(const [i,x,y,z] of points){
    if(x<-22||x>w+22||y<-22||y>h+22)continue;
    const v0=vecAt(source,g,i,t),v=show?diff(v0,vecAt(g.ref,g,i,t)):v0,s=Math.hypot(...v),c=palette(s,limit);
    const alpha=i===focus?1:top?.91:.85;
    if(mode==='dots'||show){
     spot(ctx,x,y,num(.26*px,1.85,6.4),c,alpha,'rgba(255,255,255,.38)')
    }else{
     const k=.97*px/limit;
     ctx.globalAlpha=alpha;arrow(ctx,x,y,dot(v,p.R)*k,-dot(v,p.U)*k,c,num(.102*px,1.55,3.5))
    }
   }
   ctx.restore()
  },
  annotate(ctx,p,w,h){
   ctx.save();
   if(mode==='section'||mode==='vectors'&&(slice<0||slice===q.cut)){
    outline(ctx,p,g,q.neck);ctx.globalAlpha=1;
    if(jet){
     const [x,y]=p.p(...section),a=num(3.35*p.z,23,74);
     arrow(ctx,x,y,a*dot(jet,p.R),-a*dot(jet,p.U),'#c21f46',4.3,true)
    }
   }
   const rad=num(p.z*.14,1.95,3.65),col=S.dark?'#9ad5ff':'#0f579e';
   const inputs=g.inlet_xyz.map(v=>p.p(...v));
   for(const [x,y] of inputs)spot(ctx,x,y,rad,col,.94,S.dark?'rgba(13,44,85,.63)':'rgba(255,255,255,.82)');
   if(w>=235&&h>=190&&!S.cam[obj]?.focus&&S.cam[obj]?.z===1&&t!=null&&inputs.length){
    const mid=axisMean(inputs),dir=mid[0]<=w*.55?-1:1;
    const x0=inputs.reduce((a,b)=>a[0]*dir>b[0]*dir?a:b);
    const ex=x0[0]+dir*24,ey=x0[1]+(x0[1]>h*.65?-14:14);
    if(ex>49&&ex<w-49&&ey>48&&ey<h-38){
     ctx.save();ctx.globalAlpha=1;ctx.lineWidth=1;ctx.strokeStyle=col;ctx.beginPath();ctx.moveTo(x0[0],x0[1]);ctx.lineTo(ex-dir*7,ey);ctx.lineTo(ex,ey);ctx.stroke();
     ctx.font='600 11px "Segoe UI","Microsoft YaHei",sans-serif';ctx.textAlign=dir===1?'left':'right';ctx.textBaseline='middle';
     const cap=L('入口','Inlet'),tx=ex+dir*4;
     ctx.lineWidth=3;ctx.strokeStyle=S.dark?'#142436':'#f6fbff';ctx.strokeText(cap,tx,ey);ctx.fillStyle=col;ctx.fillText(cap,tx,ey);ctx.restore()
    }
   }
   if(active.includes(focus)){
    let [x,y]=p.p(...g.xyz[focus]);ctx.beginPath();ctx.arc(x,y,8.5,0,tau);
    ctx.globalAlpha=1;ctx.lineWidth=4;ctx.strokeStyle='#fff';ctx.stroke();ctx.lineWidth=2;ctx.strokeStyle='#be2446';ctx.stroke()
   }
   ctx.restore()
  }
 })
}

