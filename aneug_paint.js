import {S,F,L,num} from './core.js';
import {palette,controls,renderScene} from './viewer.js';
import {points,frames} from './aneug_net.js';
const synced=new WeakMap();
export function frameAt(v,t,i){
 const q=(t*points+i)*3;
 return [v[q],v[q+1],v[q+2]]
}
export function pointSpeed(v,t,i){
 const q=(t*points+i)*3;
 return Math.hypot(v[q],v[q+1],v[q+2])
}
export function worst(measure,j){
 const {prediction:p,ref:r}=measure;
 let start=(j*points)*3,hi=-1,idx=0;
 for(let i=0;i<points;i++,start+=3){
  let v=(p[start]-r[start])**2+(p[start+1]-r[start+1])**2+(p[start+2]-r[start+2])**2;
  if(v>hi){hi=v;idx=i}
 }
 return idx
}
const selected=new WeakMap();
function locate(g,P){
 const state=[P.z,P.X,P.Y,...P.R,...P.U].join('~');
 const cache=synced.get(g);if(cache?.state===state)return cache;
 let xyz=new Float32Array(points*3),order=new Uint32Array(points);
 const x=g.x;let near=-Infinity,far=Infinity;
 for(let i=0;i<points;i++){
  let j=3*i,q=P.p(x[j],x[j+1],x[j+2]);
  xyz[j]=q[0];xyz[j+1]=q[1];xyz[j+2]=q[2];near=Math.max(near,q[2]);far=Math.min(far,q[2]);order[i]=i
 }
 order.sort((a,b)=>xyz[a*3+2]-xyz[b*3+2]);
 let r={xyz,order,state,near,far};synced.set(g,r);return r
}
function paint(g,P,w,h,el,mode,data,depth,phase,cap){
 let {ref,prediction,shape}=data;
 const coords=locate(shape,P),{xyz,order,far,near}=coords;
 let cutoff=near-depth*(near-far);
 selected.set(el,{xyz,order,cutoff});
 const value=mode==='ref'?ref:prediction;
 if(!value||mode==='error'&&!ref)return;
 // All displayed dots keep the exact source coordinate. Only the camera clipping plane changes.
 const radius=num(.107*P.z,.9,3.7),side=radius*1.8;
 const start=phase*points*3;
 const shade=Array.from({length:256},(_,n)=>palette(n,255));
 g.save();
 let a=-1;
 for(let k=0;k<points;k++){
  const j=3*order[k],x=xyz[j],y=xyz[j+1],d=xyz[j+2];
  if(d>cutoff||x<-5||y<-5||x>w+5||y>h+5)continue;
  const q=j+start;
  const u=value[q]-(mode==='error'?ref[q]:0),v=value[q+1]-(mode==='error'?ref[q+1]:0),s=value[q+2]-(mode==='error'?ref[q+2]:0);
  const id=Math.min(255,Math.round(255*Math.sqrt(u*u+v*v+s*s)/cap));
  const layer=Math.floor(12*(d-far)/(cutoff-far));
  if(layer!==a){a=layer;g.globalAlpha=.72+.022*layer}
  g.fillStyle=shade[id];g.fillRect(x-radius*.9,y-radius*.9,side,side)
 }
 g.restore()
}
function annotate(g,P,w,h,el,mode,data,z){
 const {xyz,cutoff}=selected.get(el)||{};if(!xyz||z.point<0)return;
 const j=z.point*3;let x=xyz[j],y=xyz[j+1];
 g.save();
 let clipped=xyz[j+2]>cutoff;
 if(clipped)g.setLineDash([2.5,2.5]);
 g.strokeStyle='#fff';g.lineWidth=3.5;
 g.beginPath();g.arc(x,y,7,0,2*Math.PI);g.stroke();
 g.lineWidth=1.55;g.strokeStyle=S.dark?'#031e40':'#243755';g.stroke();
 g.setLineDash([]);
 if(!clipped){
  let v=(mode==='ref'?data.ref:data.prediction);
  if(v){
   let u=frameAt(v,S.t,z.point);
   if(mode==='error')u=u.map((q,m)=>q-frameAt(data.ref,S.t,z.point)[m]);
   let a=u.reduce((q,t,i)=>q+P.R[i]*t,0),b=-u.reduce((q,t,i)=>q+P.U[i]*t,0);
   let length=Math.hypot(a,b);
   if(length>.03){
    const scale=num(P.z*2.8,26,80);
    g.translate(x,y);g.rotate(Math.atan2(b,a));
    const d=length*scale;
    g.beginPath();g.moveTo(0,0);g.lineTo(d,0);
    if(d>7){g.lineTo(d-5,-3);g.moveTo(d,0);g.lineTo(d-5,3)}
    g.lineWidth=4;g.strokeStyle='#fff';g.stroke();
    g.lineWidth=2;g.strokeStyle='#21375c';g.stroke()
   }
  }
 }
 g.restore();
 if(clipped&&w>195){
  g.font='11px Segoe UI, Microsoft YaHei';g.fillStyle=S.dark?'#d9e7fc':'#314866';g.textAlign='left';
  g.fillText(L('选点在裁切层外','Selection clipped'),14,h-39)
 }
}
export function display(el,mode,data,z){
 const cap=mode==='error'?.8:1.3;
 const cfg={obj:'aneug',raw:data.wall,mode:'cloud',limit:cap,labels:false,
   paint:(g,P,w,h,e)=>paint(g,P,w,h,e,mode,data,z.depth/100,S.t,cap),
   annotate:(g,P,w,h,e)=>annotate(g,P,w,h,e,mode,data,z)};
 renderScene(el,cfg)
}
export function interact(el,draw,choose){
 controls(el,'aneug',draw);
 let down=null;
 el.addEventListener('pointerdown',e=>{down=e.isPrimary&&e.button===0?[e.clientX,e.clientY]:null});
 el.addEventListener('pointercancel',()=>{down=null});
 el.addEventListener('pointerup',e=>{
  if(!down||!e.isPrimary||Math.hypot(e.clientX-down[0],e.clientY-down[1])>4){down=null;return}
  down=null;
  let info=selected.get(el);if(!info)return;
  const {xyz,order,cutoff}=info,rect=el.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
  let pt=-1,vmin=e.pointerType==='touch'?380:126;
  for(let k=points-1;k>=0;k--){
   const i=order[k],j=i*3;if(xyz[j+2]>cutoff)continue;
   let d=(xyz[j]-x)**2+(xyz[j+1]-y)**2;
   if(d<=vmin){vmin=d;pt=i;if(d<1.6)break}
  }
  if(pt>=0)choose(pt)
 })
}
