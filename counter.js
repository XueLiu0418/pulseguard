import {$,S,L,I,F,num,data,modal,canvas,group,btn,stat,flag,csv} from './core.js';
export function fraction(h){
 if(!Number.isFinite(h)||h<0||h>1)throw Error('0 ≤ h ≤ 1');
 return Math.pow(1-h*h,3.5);
}
function disk(el,h){
 let box=canvas(el);if(!box)return;
 const {g,w,height}=box,H=box.h,x=w/2,y=H/2,r=Math.min(w,H)*.415;
 const a=document.createElement('canvas'),n=340;
 a.width=n;a.height=n;const ctx=a.getContext('2d'),img=ctx.createImageData(n,n);
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){
   const xx=2*(i+.5)/n-1,yy=1-2*(j+.5)/n,b=1-xx*xx-yy*yy;if(b<=0)continue;
   const t=yy*b*b*(25*Math.sqrt(5))/16,amp=Math.abs(t),u=4*(j*n+i);
   const base=S.dark?[42,55,72]:[241,245,248],col=t<0?(S.dark?[91,158,251]:[33,83,176]):(S.dark?[242,150,183]:[177,46,87]);
   for(let k=0;k<3;k++)img.data[u+k]=base[k]+amp*(col[k]-base[k]);
   img.data[u+3]=yy>=-h?255:90
 }
 ctx.putImageData(img,0,0);g.drawImage(a,x-r,y-r,2*r,2*r);
 const ink=S.dark?'#d2dfed':'#344d6c',muted=S.dark?'#8496aa':'#8496aa';
 g.lineWidth=1.3;g.strokeStyle=muted;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.stroke();
 g.save();g.clip();g.beginPath();g.rect(x-r,y+h*r,2*r,(1-h)*r+1);g.clip();
 g.strokeStyle=muted+'74';g.lineWidth=.8;g.beginPath();for(let d=-2*r;d<=2*r;d+=10){g.moveTo(x+d,y);g.lineTo(x+d+r,y+r)}g.stroke();g.restore();
 g.setLineDash([5,3]);g.strokeStyle=ink;g.lineWidth=1;g.beginPath();g.moveTo(x-r-10,y);g.lineTo(x+r+10,y);g.stroke();g.setLineDash([]);
 g.strokeStyle=ink;g.lineWidth=2;g.beginPath();g.moveTo(x-r-8,y+h*r);g.lineTo(x+r+8,y+h*r);g.stroke();
 g.font='600 12px Segoe UI, Microsoft YaHei';g.textAlign='center';g.fillStyle=ink;
 g.fillText(L('流入','Inflow')+'  (+)',x,y-r-7);
 g.fillText(L('流出','Outflow')+'  (−)',x,y+r+16)
}
export async function show(){
 const r=(await data('method_checks')).counterexample;
 let h=0,q0=r.formula_ml_s*1000;
 modal(L('截面漏掉一部分，会发生什么？','What does an incomplete section miss?'),`<div class="content">
 <div class="row">${flag(L('解析反例','Analytic counterexample'),'info')}<span class="fine">SUB-023 · ${L('四面体索引','Element index')} ${r.cell_0based} · R = ${F(r.support_radius_mm,5)} mm</span></div>
 <p>${L('这个速度场完全位于管腔内，散度处处为零。圆形区域放大了投影凸包一条自由边附近的速度。移动测量边界，观察同一个流场给出的净流比。','This constructed field lies entirely inside the lumen and has zero divergence. The disk magnifies the neighbourhood of a free hull edge. Move the measurement boundary while keeping the flow fixed.')}</p>
 <div class="countergrid"><div><canvas id="cdisk" aria-label="${L('法向速度场，玫红色为流入，蓝色为流出','Normal velocity, rose entering and blue leaving')}"></canvas>
 <p class="fine">${L('玫红色为正向，蓝色为反向。斜线表示未计入的区域。虚线是原始凸包边，实线是当前测量边界。','Rose is positive, blue is negative. Hatching marks omitted flow. The dashed line is the original edge and the solid line is the current boundary.')}</p></div>
 <div><div class="coef"><label for="cedge" class="spread">${L('向外扩展','Outward extension')} <b id="ch"></b></label>
 <input id="cedge" type="range" min="0" max="100" step="1" value="0">
 <div class="spread"><span>${L('原始边界','Original edge')}</span><span>${L('覆盖整个圆','Entire disk')}</span></div></div>
 <div class="stats" id="cflows"></div>
 <div class="spread bcompare"><h3>${L('截面净流比','Section residual')}</h3><strong id="cfrac"></strong></div>
 <div class="cbar"><span></span></div>
 <p class="fine">${L('数值随边界位置改变，散度始终为零。该构造只证明这个指标可能失真，不估计真实生理误差。','The residual changes while divergence stays zero. This example shows a possible measurement artifact. It does not estimate a physiological error.')}</p>
 <div class="row gap-sm"><button class="btn" id="cstart">${L('原位','Reset')}</button><button class="btn" id="cend">${L('完整覆盖','Full coverage')}</button></div></div></div>
 <details class="gap"><summary>${L('解析推导与坐标','Derivation and coordinates')}</summary>
 <p>${L('取 x 轴沿凸包边，y 轴指向凸包内，z 轴为朝瘤囊的法向。球内矢势为 B(1 − r²/R²)³ eₓ，球外为零。速度为其旋度。在 z = 0 平面上，法向速度为 6By(1 − r²/R²)² / R²。','The x-axis follows the edge, y points inside the hull and z points into the sac. The vector potential is B(1 − r²/R²)³ eₓ in the ball and zero outside. Its curl gives normal velocity 6By(1 − r²/R²)² / R² at z = 0.')}</p>
 <p>${L('测量 y ≥ −hR 的区域，0 ≤ h ≤ 1。对称性和斯托克斯定理给出下式。','Over y ≥ −hR with 0 ≤ h ≤ 1, symmetry and Stokes’ theorem give')}</p>
 <p class="mono">Q+ = 32BR / 35 = ${F(q0,8)} µL/s<br>Qnet / Q+ = (1 − h²)^(7/2)<br>B = ${F(r.B_mm_m_s,9)} mm m/s<br>RAS = [${r.center_mm.map(v=>F(v,6)).join(', ')}] mm</p>
 <button class="btn" id="ctable">${I('download')}${L('101 个位置的解析值','Analytic values at 101 positions')}</button></details></div>`,true);
 const update=v=>{
  h=v;$('#cedge').value=Math.round(v*100);$('#ch').textContent=F(v,2)+' R';
  const f=fraction(h);disk($('#cdisk'),h);
  $('#cflows').innerHTML=stat(L('流入','Inflow'),F(q0,4),'µL/s')+stat(L('流出','Outflow'),F(q0*(1-f),4),'µL/s');
  $('#cfrac').textContent=F(100*f,2)+'%';$('.cbar span').style.width=F(100*f,5)+'%'
 };
 $('#cedge').oninput=e=>update(+e.target.value/100);$('#cstart').onclick=()=>update(0);$('#cend').onclick=()=>update(1);
 $('#ctable').onclick=()=>csv('PulseGuard-analytic.csv',[['h_over_R','in_uL_s','out_uL_s','net_uL_s','residual_pct','divergence_s_inv'],...Array.from({length:101},(_,j)=>{let u=j/100,f=fraction(u);return [u,q0,q0*(1-f),q0*f,100*f,0]})]);
 const obs=new ResizeObserver(()=>{if($('#cdisk'))disk($('#cdisk'),h);else obs.disconnect()});obs.observe($('#cdisk'));$('#dialog').addEventListener('close',()=>obs.disconnect(),{once:true});update(h)
}

