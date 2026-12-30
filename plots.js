import {$,$$,S,D,F,L,I,num,canvas,group,btn,icons,cases,avg,segTitle,inletTitle} from './core.js';
import {gradient} from './viewer.js';
const neutral=(k,v)=>getComputedStyle(document.documentElement).getPropertyValue('--'+k).trim()||v;
export function chart(el,series,it=-1,config={}){
 if(!el)return;const r=canvas(el);if(!r)return;
 const {g,w,h}=r,W=w-50,H=h-30,x0=35,y0=9,n=series[0].length;
 const values=series.flat().filter(Number.isFinite);if(!values.length)return;
 const low=config.min??0,high=config.max??Math.max(.01,Math.max(...values)*1.05);
 const x=i=>x0+W*i/(n-1),y=v=>y0+H*(high-v)/(high-low);
 const A=neutral('graphA','#185baf'),B=neutral('graphB','#9a486a'),grid=neutral('line'),text=neutral('muted');
 g.font='11px "Segoe UI",Arial,sans-serif';g.textBaseline='middle';g.lineWidth=1;g.fillStyle=text;
 for(let i=0;i<=2;i++){
  const v=low+(high-low)*i/2,yy=y(v);g.strokeStyle=grid;g.beginPath();g.moveTo(x0,yy);g.lineTo(w-14,yy);g.stroke();
  g.textAlign='right';g.fillText(F(v,config.digits??(high>10?0:1)),x0-7,yy)
 }
 g.textAlign='center';
 for(let i=0;i<=(w<420?4:5);i++){
  let j=Math.round(i*(n-1)/(w<420?4:5));
  g.fillText(config.labels?.[j]??Math.round(j/n*100)+'%',x(j),h-6)
 }
 if(config.line!=null&&config.line<high){
   g.save();g.setLineDash([4,4]);g.strokeStyle=neutral('warm');g.beginPath();g.moveTo(x0,y(config.line));g.lineTo(w-15,y(config.line));g.stroke();g.restore()
 }
 const colors=config.colors||[A,B,neutral('warm')];
 for(const [k,a] of series.entries()){
   g.beginPath();let trace=false;
   for(let i=0;i<a.length;i++){if(!Number.isFinite(a[i])){trace=false;continue}
    if(!trace)g.moveTo(x(i),y(a[i]));else g.lineTo(x(i),y(a[i]));trace=true}
   g.lineJoin='round';g.lineCap='round';g.strokeStyle=colors[k];g.lineWidth=k===config.active?2.45:1.9;g.setLineDash(config.pattern?.[k]||[]);g.stroke();g.setLineDash([]);
   if(config.fill&&k===0){
    const z=g.createLinearGradient(0,0,0,h);z.addColorStop(0,colors[k]+'23');z.addColorStop(1,colors[k]+'00');
    g.lineTo(x(n-1),y(low));g.lineTo(x(0),y(low));g.closePath();g.fillStyle=z;g.fill()
   }
 }
 if(it>=0&&it<n){
   g.lineWidth=1.2;g.strokeStyle=text;g.setLineDash([3,3]);g.beginPath();g.moveTo(x(it),1);g.lineTo(x(it),h-19);g.stroke();g.setLineDash([]);
   for(const [k,a] of series.entries()){
     if(!Number.isFinite(a[it]))continue;
     g.beginPath();g.arc(x(it),y(a[it]),k===config.active?4.9:4,0,2*Math.PI);
     g.fillStyle=colors[k];g.fill();g.lineWidth=1.9;g.strokeStyle=neutral('card');g.stroke()
   }
 }
}
export function player(n=20){
 return `<div class="timeline"><div class="spread"><div class="row"><button type="button" class="play" data-act="play" aria-label="${L('播放心动周期','Play cycle')}">${I('play',17)}</button><div class="player"><b>${L('入口流量','Inlet flow')} <small>mL/s</small></b></div></div><div class="row" id="plotkeys"></div></div><div class="plot"><canvas id="wave" aria-hidden="true"></canvas><input id="phase" aria-label="${L('心动时相','Cardiac phase')}" type="range" min="0" max="${n-1}" step="1" value="${num(S.t,0,n-1)}"></div></div>`
}
export function tick(series,names,rr,it,active=1,colors=null){
 const q=$('#phase');if(!q)return;
 const n=series[0].length;q.value=it;q.setAttribute('aria-valuetext',F(100*it/n,n===20?0:n===16?2:1)+'%');
 const b=$('.play');b.innerHTML=I(S.play?'pause':'play',17);b.setAttribute('aria-label',S.play?L('暂停','Pause'):L('播放心动周期','Play cycle'));
 $('#plotkeys').innerHTML=series.map((a,k)=>`<span class="key"><span class="keydot ${k?'b':''}"></span>${names[k]}<b>${F(a[it])}</b></span>`).join('');
 $$('.timelabel').forEach(el=>el.innerHTML=`<strong>${F(100*it/n,n===20?0:n===16?2:1)}%</strong>${F(it*rr/n,0)} ms`);
 chart($('#wave'),series,it,{active,colors,fill:true,max:Math.ceil(2*Math.max(...series.flat()))/2})
}
export function toolbar(mode,opts){
 return `<div class="viewbar">${group('mode',opts,mode,L('显示方式','Display mode'),'small')}<div class="tools">${icons('zoomout','zoom-out',L('缩小','Zoom out'))}${icons('zoomin','zoom-in',L('放大','Zoom in'))}${icons('resetcam','rotate-ccw',L('复位视角','Reset view'))}${icons('snap','camera',L('保存当前视图','Save view'))}${icons('expand',S.expanded?'minimize':'maximize',L('切换全屏','Toggle expanded view'))}</div></div>`
}
export function legend(max){
 return `<div class="legend"><div><b>${L('速度','Speed')}</b><b>m/s</b></div><i class="track" style="background:${gradient}"></i><div>${[0,.25,.5,.75,1].map(x=>'<span>'+F(max*x,max>=1?2:3)+'</span>').join('')}</div></div>`
}
export const plotframe=(scene,hint,n=20,max=1.1)=>`<div class="viewport ${scene.length>1?'dual':''}">${scene.map(([k,name])=>`<div class="scene"><div class="modeltag"><span class="keydot ${k?'b':''}"></span><b>${name}</b></div><canvas class="vessel" data-inlet="${k}" tabindex="0" aria-label="${name} · ${L('拖动或按方向键旋转，滚轮缩放','Drag or use the arrow keys to rotate. Scroll to zoom.')}"></canvas></div>`).join('')}<div class="timelabel"></div>${hint||legend(max)}</div>${player(n)}`;
export function timelineLegend(a,b){
 return `<div class="legend-mini"><span><i style="background:var(--graphA)"></i>${a}</span><span><i style="background:var(--graphB)"></i>${b}</span></div>`
}
