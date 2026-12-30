import {S,L,F,I,ea} from './core.js';
import {vec,refs,lagValue} from './ptv_calc.js';
import {label,signed} from './paired_labels.js';
export const code=k=>({ptv:'PTV',mri:'MRI',generic:'G',scaled:'S',measured:'M'})[k];
export const long=k=>k==='mri'?L('在体 MRI','In vivo MRI'):k==='ptv'?L('实体模型 PTV','Model PTV'):code(k)+' · '+label(k);
export const paint=h=>h==='mri'?'var(--graphA)':'var(--graphB)';
export const condition=k=>({strict:L('八角点均在界内','All 8 vertices inside'),boundary:L('边缘权重归一','Boundary reweighting'),nonzero:L('严格边界且全程非零','Strict, nonzero MRI')})[k];
export function story(q){
 const d=q.result.mri.diff,e=q.result.ptv.diff,base=code(q.base);
 const dir=x=>x<0?L('降低','decreased'):x>0?L('升高','increased'):L('持平','was unchanged');
 const zh=(h,v)=>'以'+(h==='mri'?'在体 MRI':'实体模型 PTV')+' 为参照，误差'+dir(v)+' '+F(Math.abs(v),3)+' mm/s';
 const en=(h,v)=>'error '+dir(v)+' by '+F(Math.abs(v),3)+' mm/s against '+(h==='mri'?'in vivo MRI':'model PTV');
 return L('入口从 '+base+' 换成 M 后，'+zh('mri',d)+'。'+zh('ptv',e)+'。','Switching from '+base+' to M, '+en('mri',d)+' and '+en('ptv',e)+'.')
}
export const rowName=k=>k==='ptv'?L('实体模型','Physical model'):L('在体','In vivo');
export function contrasts(q,metric){
 const isV=metric==='diff',get=h=>q.result[h][metric],span=Math.max(...refs.map(h=>Math.abs(get(h)??0)),1.e-5);
 const unit=isV?' mm/s':'°';
 return `<div class="pt-delta"><div class="pt-axis"><span>← ${L('M 误差低','Lower with M')}</span><span>0</span><span>${L('M 误差高','Higher with M')} →</span></div>
 ${refs.map(h=>{
   const v=get(h),w=Math.abs(v||0)*43/span,x=v<0?50-w:50;
   return `<div class="pt-band" style="--pt-hue:${paint(h)}"><b>${code(h)}</b><span class="pt-track"><i style="width:${w}%;left:${x}%"><em style="${v<0?'left':'right'}:-4px"></em></i></span><output>${signed(v,isV?3:4)}<small>${unit}</small></output></div>`
 }).join('')}</div>`
}
const text=(x,y,t,pos='start',color='var(--soft)')=>`<text x="${x}" y="${y}" text-anchor="${pos}" fill="${color}">${ea(t)}</text>`;
const stroke=(d,c='var(--line)',w=1,extra='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${extra}/>`;
const attr=(W,H,msg)=>`<svg viewBox="0 0 ${W} ${H}" role="img" xmlns="http://www.w3.org/2000/svg" aria-label="${ea(msg)}" class="pt-svg">`;
const len=(a,k)=>Math.max(...a.map(r=>r[k]))-Math.min(...a.map(r=>r[k]));
const xy=(x,y)=>F(x,3)+' '+F(y,3);
const ring=(x,y,r,k,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${k}" ${extra}/>`;
const rgb=(u,v,w)=>'rgb('+[0,1,2].map(i=>Math.round(u[i]+(v[i]-u[i])*w)).join(',')+')';
export function blue(speed){
 const p=Math.min(1,Math.max(0,speed/.40)),light=[225,237,251],mid=[85,152,212],deep=[15,52,106];
 return p<.45?rgb(light,mid,p/.45):rgb(mid,deep,(p-.45)/.55)
}
const vlabel=v=>v.map(x=>F(1000*x,2)).join(', ');
// Physical coordinate scales on the two axes are identical. The normal component enters color only.
export function field(q,h,index,level,series=null,frame=0,hit=true){
 const {g,all}=q,{xyz,levels,ids,normal}=g,Z=normal.indexOf(1),Y=Z===1?2:1;
 const dots=all.filter(i=>levels[i]===level),plane=xyz.filter((_,i)=>levels[i]===level);
 const center=k=>Math.min(...plane.map(r=>r[k]))+len(plane,k)/2;
 const p=Math.sqrt(g.area),sf=Math.min(220/(len(plane,0)+1.7*p),180/(len(plane,Y)+1.7*p));
 const col=series??q.v[h],r=Math.min(17,sf*p*.455),arrow=r*1.50/.4,base=frame*g.n;
 const x0=center(0),y0=center(Y),get=i=>[128+(xyz[i][0]-x0)*sf,97-(xyz[i][Y]-y0)*sf];
 const key=long(h)+' · '+L('层 ','Layer ')+level+' · '+dots.length+L(' 个样本',' samples');
 let svg=attr(256,208,key);
 svg+=stroke('M16 190H37m-4 -3 4 3 -4 3M16 190V169m-3 4 3 -4 3 4','var(--soft)',1.1)+text(42,194,'X')+text(16,163,'XYZ'[Y],'middle');
 svg+=stroke('M'+xy(239-sf,191)+'h'+sf+'m0 -3v6m-'+sf+' -6v6','var(--soft)',1.3)+text(239,183,'1 mm','end');
 svg+=text(12,18,'n · +'+'XYZ'[Z]);
 for(let i=0;i<levels.length;i++){
  if(levels[i]!==level||dots.includes(i))continue;
  const [x,y]=get(i);svg+=ring(x,y,r*.88,'none','stroke="var(--muted)" stroke-dasharray="2 3" opacity=".5"')
 }
 for(const i of dots){
  const [x,y]=get(i),v=vec(col,base+i),u=Math.hypot(...v),colr=u>.177?'#fff':'#103960';
  const dx=arrow*v[0],dy=-arrow*v[Y],n=Math.hypot(dx,dy);
  const msg='#'+ids[i]+' · XYZ ('+vlabel(v)+') mm/s';
  svg+=`<g ${hit?'data-pt-dot="'+i+'"':''}><title>${msg}</title>`+ring(x,y,r,blue(u));
  if(Math.hypot(v[0],v[Y])>.001){
   const scale=1.34*r/n,lx=dx*scale/2,ly=dy*scale/2,H=Math.min(4.6,1.34*r*.36),theta=Math.atan2(dy,dx);
   const head=s=>xy(x+lx-H*Math.cos(theta+s*.54),y+ly-H*Math.sin(theta+s*.54));
   svg+=stroke('M'+xy(x-lx,y-ly)+'L'+xy(x+lx,y+ly)+'M'+head(1)+'L'+xy(x+lx,y+ly)+' '+head(-1),colr,1.55,'stroke-linecap="round" stroke-linejoin="round"')
  }else svg+=ring(x,y,1.15,colr);
  if(i===index)svg+=ring(x,y,r+1.6,'none','stroke="var(--warm)" stroke-width="2.6"');
  svg+='</g>'
 }
 return svg+'</svg>'
}
export function lagPlot(q,x){
 const W=550,H=217,px=u=>66+464*u;
 const val=refs.map(h=>q.result[h]),limit=Math.max(1,...val.map(z=>Math.max(Math.abs(z.min),Math.abs(z.max))));
 const tick=Math.max(1,Math.ceil(limit/100)*100),py=v=>99-79*v/tick;
 let svg=attr(W,H,L('时间偏移下的均方误差差值','Mean square error difference by temporal shift'));
 for(const y of [-tick,-tick/2,0,tick/2,tick]){
  const v=py(y);svg+=stroke('M66 '+v+'H530',y?'var(--line)':'var(--muted)',y?1:1.25)+text(56,v+4,(y>0?'+':'')+y,'end')
 }
 for(const p of [0,.25,.5,.75,1]){
  const v=px(p);svg+=stroke('M'+v+' 20V178','var(--hair)',1)+text(v,201,100*p+'%','middle')
 }
 for(const h of refs){
  const {lag}=q.result[h],painted=paint(h),a=Array.from(lag,(y,j)=>xy(px(j/lag.length),py(y)));
  a.push(xy(px(1),py(lag[0])));
  svg+=stroke('M'+a.join('L'),painted,2.3,h==='mri'?'stroke-dasharray="6 4"':'')
 }
 svg+=stroke('M'+px(x)+' 17V180','var(--ink)',1.4);
 for(const h of refs)svg+=ring(px(x),py(lagValue(q.result[h].lag,x)),4.2,paint(h),'stroke="var(--card)" stroke-width="1.5"');
 return svg+'</svg>'
}
export function history(q,series,index,frame,count,dt){
 const {g}=q,speeds=Array.from({length:count},(_,t)=>Math.hypot(...vec(series,g.n*t+index))*1e3);
 const scale=Math.max(50,Math.ceil(Math.max(...speeds)/50)*50);
 const W=342,H=158,x=t=>45+276*t/(count-1),y=u=>118-82*u/scale;
 let svg=attr(W,H,L('单点速率，原始时窗','Local speed over native frames'));
 for(const n of [0,scale/2,scale])svg+=stroke('M45 '+y(n)+'H321')+text(36,y(n)+4,n,'end');
 svg+=text(11,16,'mm/s')+text(45,141,'0')+text(321,141,F(1000*dt*(count-1),1)+' ms','end');
 svg+=stroke('M'+speeds.map((v,j)=>xy(x(j),y(v))).join('L'),'var(--graphA)',2.1);
 svg+=stroke('M'+x(frame)+' 22V118','var(--muted)',1.1)+ring(x(frame),y(speeds[frame]),4.4,'var(--warm)','stroke="var(--card)" stroke-width="2"');
 return svg+'</svg>'
}
