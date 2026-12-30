import {S,L,$,canvas,num,F,parseArray} from './core.js';
import {renderScene,controls,resetCam} from './viewer.js';
import {nseg,xyz} from './cmha_calc.js';
import {why,method,signed,pp} from './cmha_text.js';
const colors=()=>S.dark?{bg:'#142030',t:'#b9cae6',f:'#d4dde9',u:'#9ccaf8',hl:'#fc9ab8',wall:'#97b4d3',fill:'#273c53',grid:'#354861',border:'#63789a',dot:'#f5f8fd'}:{bg:'#f5f8fc',t:'#455a75',f:'#566882',u:'#1e67ae',hl:'#ac3257',wall:'#637e9f',fill:'#dce8f5',grid:'#d8e4ee',border:'#a5b9d1',dot:'#fff'};
const font=n=>'500 '+n+'px "Segoe UI","Microsoft YaHei",sans-serif';
const pigment=(m,q)=>m===q.u?colors().u:colors().f;
const path=(g,p,closed=true)=>{if(!p.length)return;g.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)g.lineTo(p[i][0],p[i][1]);if(closed)g.closePath()};
function pin(g,p){
 const c=colors();g.beginPath();g.arc(...p.slice(0,2),4.6,0,Math.PI*2);
 g.fillStyle=c.t;g.fill();g.strokeStyle=c.dot;g.lineWidth=2;g.stroke()
}
function label(g,w,h,msg){
 g.fillStyle=colors().t;g.textAlign='center';g.font=font(12);g.fillText(msg,w/2,h/2+4,w-18)
}
export function meshRaw(raw){
 const x=parseArray(raw.x),f=parseArray(raw.f,Uint16Array);
 if(x.length!==raw.n*3||f.length!==raw.faces*3||!x.every(Number.isFinite)||!f.every(i=>i<raw.n))throw Error('CMHA · topology');
 return {x,f,sac:new Uint8Array(raw.n),tags:new Uint8Array(raw.faces).fill(4)}
}
export function attachOrbit(el,draw){controls(el,'cmha',draw)}
const normal=a=>{let d=Math.hypot(...a)||1;return a.map(x=>x/d)};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export function orient(item,mode){
 resetCam('cmha');
 const v=item?.views.source;
 if(!v||mode==='artery')return;
 const [a,b,n]=[0,1,2].map(j=>v.basis.map(p=>p[j]));
 let R=a,U=mode==='plane'?b:normal(n.map((x,i)=>x+.56*b[i]));
 let V=normal(cross(R,U));U=normal(cross(V,R));
 const focus=v.origin;
 S.cam.cmha={R,U,V,z:mode==='plane'?2.1:1.75,focus}
}
export function artery(el,item,state,comparison){
 if(!el)return;
 if(!item){const p=canvas(el);if(p)label(p.g,p.w,p.h,L('正在读取表面…','Loading surface…'));return}
 renderScene(el,{raw:item.raw,obj:'cmha',mode:state.opaque?'shell':'section',annotate:(g,P,w,h)=>{
   g.save();g.lineJoin='round';
   for(let k of [comparison.v,comparison.u]){
     const view=item.views[k];if(!view)continue;
     const map=p=>P.p(...xyz(view,p)),col=pigment(k,comparison);
     const border=view.hull.map(map);
     g.beginPath();path(g,border);g.fillStyle=col+'2b';g.fill();
     g.lineWidth=4.5;g.strokeStyle=S.dark?'#142240ad':'#ffffffc2';g.stroke();
     g.lineWidth=2;g.strokeStyle=col;g.setLineDash(k===comparison.u?[]:[5,2.2]);g.stroke();g.setLineDash([]);
     if(k===state.which&&Number.isInteger(state.point))pin(g,map(view.points[state.point]))
   }
   g.restore()
 }})
}
function sharedRadius(a,b){
 let r=0;
 for(let v of [a,b])if(v)for(let p of v.hull)r=Math.max(r,Math.abs(p[0]),Math.abs(p[1]));
 return r*1.15||1
}
function bands(g,pts,s,limit){
 g.strokeStyle=colors().hl;g.lineWidth=4.6;g.lineJoin='round';g.lineCap='round';g.beginPath();
 const n=pts.length;
 for(let i=0;i<n;i++)if(s[i]>limit){
   const p=pts[i],x=pts[(i+n-1)%n],y=pts[(i+1)%n];
   g.moveTo((p[0]+x[0])*.5,(p[1]+x[1])*.5);g.lineTo(...p);g.lineTo((p[0]+y[0])*.5,(p[1]+y[1])*.5);
 }
 g.stroke()
}
function section(el,v,r,key,item,state,q,traces,raw){
 const ctx=canvas(el);if(!ctx)return;
 const {g,w,h}=ctx,c=colors();el._hit=null;
 const m=raw.variants[key],col=pigment(key,q);
 g.fillStyle=c.bg;g.fillRect(0,0,w,h);
 if(!v){label(g,w,h,item?why(m.status):'…');return}
 const scale=(Math.min(w,h)-20)/(2*r);
 if(scale<=0)return;
 const xy=([x,y])=>[w/2+x*scale,h/2-y*scale],map=v.points.map(xy),tag=traces.get(m.offset);
 el._hit=map;
 g.save();g.strokeStyle=c.grid;g.lineWidth=.75;g.beginPath();
 let spacing=scale;while(spacing<20)spacing*=2;
 for(let x=w/2%spacing;x<w;x+=spacing){g.moveTo(x,0);g.lineTo(x,h)}
 for(let y=h/2%spacing;y<h;y+=spacing){g.moveTo(0,y);g.lineTo(w,y)}g.stroke();
 g.lineJoin='round';
 for(let cells of v.regions){
   g.beginPath();for(let curve of cells)path(g,curve.map(xy));
   g.fillStyle=c.fill;g.fill('evenodd');g.lineWidth=1.35;g.strokeStyle=c.wall;g.stroke()
 }
 if(state.showSupport){
    g.fillStyle=c.t;g.globalAlpha=.59;
    for(let p of v.projected){g.beginPath();g.arc(...xy(p),1.2,0,Math.PI*2);g.fill()}g.globalAlpha=1
 }
 g.beginPath();path(g,v.hull.map(xy));g.strokeStyle=col;g.fillStyle=col+'11';g.fill();g.lineWidth=1.9;g.stroke();
 bands(g,map,tag.raw,q.h);
 if(state.which===key&&Number.isInteger(state.point))pin(g,map[state.point]);
 let size=[.1,.2,.5,1,2,5,10].filter(v=>v*scale<=w*.22).at(-1)||.1;
 g.beginPath();const x=w-11,y=h-14;
 g.moveTo(x,y-3);g.lineTo(x,y);g.lineTo(x-size*scale,y);g.lineTo(x-size*scale,y-3);
 g.lineWidth=1.2;g.strokeStyle=c.t;g.stroke();g.font=font(10);g.textAlign='right';g.fillStyle=c.t;g.fillText(size+' mm',x,y-5);g.restore()
}
export function panels(item,state,q,traces){
 const [a,b]=[q.u,q.v].map(m=>item?.views[m]),r=sharedRadius(a,b);
 for(let [slot,m] of [['A',q.u],['B',q.v]]){
   const el=$('#cmSlice'+slot);if(el)section(el,item?.views[m],r,m,item,state,q,traces,q.per[state.id].raw)
 }
}
export function tracePlot(el,state,q,traces){
 const ctx=el&&canvas(el);if(!ctx)return;
 const {g,w,h}=ctx,c=colors(),row=q.per[state.id].raw;
 const all=[q.u,q.v].filter(m=>row.variants[m].status==='ok'),records=all.map(k=>traces.get(row.variants[k].offset).raw);
 el._pick=null;
 if(!records.length||w<150){label(g,w,h,why(q.per[state.id].status));return}
 const ymin=Math.min(-.1,...records.map(d=>Math.min(...d))),ymax=Math.max(q.h+.03,...records.map(d=>Math.max(...d)));
 const l=48,t=16,r=w-17,b=h-25,p=b-t,lo=ymin-(ymax-ymin)*.05,hi=ymax+(ymax-ymin)*.1;
 const X=x=>l+x*(r-l),Y=y=>b-(y-lo)*p/(hi-lo);
 g.save();g.fillStyle=c.hl+'0c';g.fillRect(l,t,r-l,Y(q.h)-t);
 g.lineWidth=1;g.textAlign='center';g.font=font(11);g.fillStyle=c.t;
 for(let m of [0,.25,.5,.75,1]){
   g.beginPath();g.moveTo(X(m),t);g.lineTo(X(m),b);g.strokeStyle=c.grid;g.stroke();
   g.textAlign=m===1?'right':m===0?'left':'center';g.fillText(100*m+'%',X(m),h-6)
 }
 let last=-100;
 for(let v of [ymax,q.h,0,ymin]){
   let z=Y(v),isThreshold=v===q.h;
   g.beginPath();g.moveTo(l,z);g.lineTo(r,z);g.setLineDash(isThreshold?[4,3]:[]);
   g.strokeStyle=isThreshold?c.hl:v===0?c.wall:c.grid;g.lineWidth=isThreshold?1.7:1;g.stroke();
   if(Math.abs(z-last)>=14||isThreshold){g.textAlign='right';g.fillStyle=isThreshold?c.hl:c.t;g.fillText(F(v,2),l-7,z+4);last=z}
 }
 g.setLineDash([]);
 for(let i=records.length-1;i>=0;i--){
   const row=records[i];g.strokeStyle=pigment(all[i],q);g.lineWidth=1.65;
   g.beginPath();for(let j=0;j<nseg;j++)g.lineTo(X((j+.5)/nseg),Y(row[j]));g.stroke()
 }
 el._pick=(x,y)=>{
   const j=num(Math.round((x-l)/(r-l)*nseg-.5),0,nseg-1);
   let m=all.map((k,i)=>[k,Math.abs(y-Y(records[i][j]))]).sort((a,b)=>a[1]-b[1])[0][0];return [m,j]
 };
 if(Number.isInteger(state.point)&&all.includes(state.which)){
   const x=X((state.point+.5)/nseg),y=Y(records[all.indexOf(state.which)][state.point]);
   g.beginPath();g.moveTo(x,t);g.lineTo(x,b);g.lineWidth=1;g.strokeStyle=c.wall;g.stroke();pin(g,[x,y])
 }
 g.restore()
}
export function distribution(el,q,state){
 const ctx=el&&canvas(el);if(!ctx)return;
 const {g,w,h}=ctx,c=colors(),a=q.patients.slice().sort((a,b)=>a.mid-b.mid||a.id.localeCompare(b.id));
 if(w<100||!a.length)return;
 const left=46,right=w-15,top=19,base=h-24;
 const bottom=Math.min(-4,...a.map(x=>x.low)),upper=Math.max(5,...a.map(x=>x.high));
 const range=upper-bottom,lo=bottom-range*.04,hi=upper+range*.05;
 const X=i=>left+(i+.5)*(right-left)/a.length,Y=v=>base-(v-lo)/(hi-lo)*(base-top);
 g.save();g.font=font(11);g.fillStyle=c.t;
 let old=-100;
 for(let v of [upper,0,bottom]){
   let y=Y(v);g.beginPath();g.moveTo(left,y);g.lineTo(right,y);g.lineWidth=1;g.strokeStyle=v===0?c.wall:c.grid;g.stroke();
   if(y-old>13){g.textAlign='right';g.fillText(F(v,0),left-8,y+3);old=y}
 }
 g.strokeStyle=c.u;g.setLineDash([4,4]);g.beginPath();g.moveTo(left,Y(q.medians[1]));g.lineTo(right,Y(q.medians[1]));g.stroke();g.setLineDash([]);
 const k=a.findIndex(r=>r.cases.includes(state.id));
 for(let i=0;i<a.length;i++){
   const r=a[i],x=X(i),y=Y(r.mid);
   g.beginPath();g.moveTo(x,Y(r.low));g.lineTo(x,Y(r.high));g.lineWidth=1.3;g.strokeStyle=c.wall;g.stroke();
   g.beginPath();g.arc(x,y,i===k?5:Math.max(1.35,Math.min(3,(right-left)/a.length*.32)),0,Math.PI*2);
   g.fillStyle=i===k?c.hl:r.low>0?c.u:r.high<0?c.f:c.wall;g.fill();
   if(i===k){g.strokeStyle=c.dot;g.lineWidth=1.4;g.stroke()}
 }
 g.textAlign='left';g.fillText(L('差值最小','Smallest'),left,h-6);g.textAlign='right';g.fillText(L('最大','Largest'),right,h-6);
 g.restore();
 el._pick=x=>a[num(Math.floor((x-left)/(right-left)*a.length),0,a.length-1)]
}

