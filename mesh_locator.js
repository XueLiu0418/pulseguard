import {$,$$,S,L,F,I,ea,num,group,icons,btn,canvas} from './core.js';
import {ras,spacing,ijk} from './volume.js';
import {signed} from './mesh_io.js';
const pairs=[[1,2],[0,2],[0,1]],ink=['#ffc359','#88d1ff','#ff9fbd'];
const axisName=k=>[L('矢状','Sagittal'),L('冠状','Coronal'),L('轴位','Axial')][k];
export const portName=(k,split=false)=>k===0?L('入口','Inlet'):split&&k===2?L('出口 2 + 3','Outlets 2 + 3'):L('出口 ','Outlet ')+k;
const unit=v=>v.map(u=>u/(Math.hypot(...v)||1));
export function centreAt(s,p){s.ix=ijk(s.mask.affine,p).map((x,i)=>num(Math.round(x),0,s.mask.shape[i]-1))}
export function locator(s){
 const cap=L('点击定位，滚动切层','Click to locate, scroll to step');
 return `<section class="card flowblock"><div class="viewbar">${group('mx-axis',[2,0,1].map(a=>[a,axisName(a)]),s.axis,L('主切面','Primary slice'),'small')}
 <div class="tools">${icons('mx-minus','zoom-out',L('缩小','Zoom out'))}${icons('mx-plus','zoom-in',L('放大','Zoom in'))}${icons('mx-fit','focus',L('回到截面中心','Locate cut centre'))}</div></div>
 <div class="sliceGrid">${[s.axis,...[0,1,2].filter(k=>k!==s.axis)].map((a,i)=>`<div class="sliceView ${i===0?'lead':''}"><canvas data-cutaxis="${a}" tabindex="0" aria-label="${axisName(a)} · ${cap}"></canvas><span class="corner" data-cutlabel="${a}"></span></div>`).join('')}</div>
 <div class="sliceBottom"><div class="spread"><b id="mx-voxel"></b><span id="mx-ras"></span></div><div class="sliceSlider">${icons('mx-prev','chevron-left',L('上一层','Previous slice'))}<input id="mx-slice" type="range" min="0" max="${s.mask.shape[s.axis]-1}" value="${s.ix[s.axis]}" aria-label="${L('切片','Slice')}">${icons('mx-next','chevron-right',L('下一层','Next slice'))}</div></div>
 <div class="pad"><div class="row mxkeys">${ink.map((color,k)=>`<button type="button" data-act="mx-tab" data-v="${k}" aria-pressed="${k===s.selected}"><i style="background:${color}"></i>${portName(k,s.mask.split_last)}</button>`).join('')}<label class="tickbox"><input type="checkbox" id="mx-other" ${s.showAll?'checked':''}>${L('全部切面','All planes')}</label></div>
 <p class="fine gap-sm">${cap} · ${L('实线为当前裁切面，箭头指向切除侧。若法向垂直于视图，请切换到另一视图。轴名为近似方向。','The solid line marks the selected plane. The arrow points to the discarded side. If it points out of view, switch planes. Axis names are approximate.')}</p></div></section>`
}
function axes(s,el){
 const a=+el.dataset.cutaxis,[i,j]=pairs[a],sp=spacing(s.mask.affine);
 const dim=s.mask.shape,w=el.clientWidth,h=el.clientHeight;
 const W=dim[i],H=dim[j],scale=Math.min(w/(W*sp[i]),h/(H*sp[j]))*(a===s.axis?s.zoom:1);
 const dx=sp[i]*scale,dy=sp[j]*scale,ix=s.ix;
 const lx=W*dx<=w?(w-W*dx)/2:num(w/2-dx*(ix[i]+.5),w-W*dx,0);
 const ly=H*dy<=h?(h-H*dy)/2:num(h/2-dy*(H-ix[j]-.5),h-H*dy,0);
 const x=t=>lx+dx*(t+.5),y=t=>ly+dy*(H-t-.5);
 return {i,j,a,W,H,dx,dy,lx,ly,x,y,scale}
}
function slice(s,el){
 const c=canvas(el);if(!c)return;const {g,w,h}=c,{i,j,a,W,H,dx,dy,lx,ly,x,y,scale}=axes(s,el);
 const raw=s.raw,d=s.mask.shape,next=s.ix.slice(),tmp=document.createElement('canvas');tmp.width=W;tmp.height=H;
 const ctx=tmp.getContext('2d'),img=ctx.createImageData(W,H),data=img.data;
 for(let yy=0;yy<H;yy++){
  next[j]=H-yy-1;
  for(let xx=0;xx<W;xx++){
   next[i]=xx;let k=(next[0]*d[1]+next[1])*d[2]+next[2],u=(yy*W+xx)*4;
   const v=raw[k],tone=s.image?s.image[k]:13,lab=v>3?[255,156,249]:v===1?[21,213,233]:v===2?[252,112,124]:null;
   for(let h=0;h<3;h++)data[u+h]=lab?.3*tone+.7*lab[h]:tone;
   data[u+3]=255
  }
 }
 ctx.putImageData(img,0,0);g.imageSmoothingEnabled=scale<11;g.drawImage(tmp,lx,ly,W*dx,H*dy);
 const xx=x(s.ix[i]),yy=y(s.ix[j]);
 function line(x1,y1,x2,y2,color,t=1){g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.lineWidth=t;g.strokeStyle=color;g.stroke()}
 for(let v of [[0,yy,xx-6,yy],[xx+6,yy,w,yy],[xx,0,xx,yy-6],[xx,yy+6,xx,h]])line(...v,'#f5ffffac',.95);
 const aff=s.mask.affine,pos=ras(aff,s.ix),m=spacing(aff),R=unit([aff[0][i],aff[1][i],aff[2][i]]),U=unit([aff[0][j],aff[1][j],aff[2][j]]);
 for(let n of [0,1,2].filter(k=>k!==s.selected&&s.showAll).concat(s.selected)){
   const p=s.mask.planes[n],v=unit(p.normal),strong=n===s.selected,co=ink[n],proj=ijk(aff,p.center);
   const dot=t=>v.reduce((z,q,k)=>z+q*t[k],0);
   const A=dot(R)/scale,B=-dot(U)/scale,r=Math.hypot(A,B);
   const ax=x(proj[i]),ay=y(proj[j]);
   g.save();g.beginPath();g.rect(lx,ly,W*dx,H*dy);g.clip();
   if(Math.abs(proj[a]-s.ix[a])<=.75){
    g.beginPath();g.arc(ax,ay,strong?7:4,0,Math.PI*2);g.strokeStyle=co;g.lineWidth=1.6;g.stroke()
   }
   if(!strong){g.globalAlpha=.78;g.setLineDash([4,4])}
   if(r*scale>1.e-6){
    const nx=A/r,ny=B/r,t=signed(p,pos)/r,xx0=xx-nx*t,yy0=yy-ny*t,size=2*Math.hypot(w,h);
    const offset=(ax-xx0)*(-ny)+(ay-yy0)*nx,cx=xx0-ny*offset,cy=yy0+nx*offset;
    line(xx0-size*ny,yy0+size*nx,xx0+size*ny,yy0-size*nx,co,strong?1.8:1.2);
    if(strong){
     const tx=cx+nx*26,ty=cy+ny*26;
     line(cx,cy,tx,ty,co,2);for(let t of [-1,1])line(tx,ty,tx-7*nx-5*ny*t,ty-7*ny+5*nx*t,co,2);
    }
   }else if(Math.abs(signed(p,pos))<.5*m[a]){g.fillStyle=co;g.globalAlpha=.16;g.fillRect(0,0,w,h)}
   g.restore()
 }
 if(scale*5<w*.4){line(14,h-14,14+5*scale,h-14,'#c6d7e8',1.6);g.font='11px Segoe UI';g.fillStyle='#dfecff';g.fillText('5 mm',14,h-21)}
 $('[data-cutlabel="'+a+'"]').textContent=axisName(a)+' · '+(s.ix[a]+1)+' / '+d[a]
}
export function updateLocator(s){
 if(!$('#mx-slice'))return;
 $('#mx-slice').value=s.ix[s.axis];$('#mx-voxel').textContent='IJK  '+s.ix.join(' / ');
 $('#mx-ras').textContent='RAS  '+ras(s.mask.affine,s.ix).map(v=>F(v,2)).join(' / ')+' mm';
 $$('[data-cutaxis]').forEach(el=>slice(s,el))
}
export function hookLocator(s){
 const move=(a,i)=>{s.ix[a]=num(i,0,s.mask.shape[a]-1);updateLocator(s)};
 $('#mx-slice').oninput=e=>move(s.axis,+e.target.value);
 $('#mx-other').onchange=e=>{s.showAll=e.target.checked;updateLocator(s)};
 for(const el of $$('[data-cutaxis]')){
   let drag;
   const mark=e=>{
    const {i,j,dx,dy,W,H,lx,ly}=drag,r=el.getBoundingClientRect();
    s.ix[i]=num(Math.floor((e.clientX-r.left-lx)/dx),0,W-1);
    s.ix[j]=num(H-1-Math.floor((e.clientY-r.top-ly)/dy),0,H-1);
    updateLocator(s)
   };
   el.onpointerdown=e=>{if(e.button!==0||!e.isPrimary)return;el.setPointerCapture(e.pointerId);drag=axes(s,el);mark(e)};
   el.onpointermove=e=>{if(drag&&el.hasPointerCapture(e.pointerId))mark(e)};
   el.onpointerup=el.onpointercancel=el.onlostpointercapture=()=>drag=null;
   const a=+el.dataset.cutaxis;
   el.onwheel=e=>{e.preventDefault();move(a,s.ix[a]+Math.sign(e.deltaY))};
   el.onkeydown=e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();move(a,s.ix[a]+(e.key==='ArrowUp'?1:-1))}}
 }
}
