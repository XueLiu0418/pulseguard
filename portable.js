import {S,D,L,F,btn,cases} from './core.js';
import {renderScene} from './viewer.js';
/* Generate both views from the saved solver fields. No attached scripts or external requests. */
async function makeFrames(z,onProgress){
 if(z.frames)return z.frames;
 const n=document.createElement('canvas'),out=[];
 n.style.cssText='position:fixed;left:-3300px;top:0;width:474px;height:270px;max-width:none;visibility:hidden';
 document.body.append(n);
 try{
  for(let t=0;t<20;t++){
   let pair=[],dark=S.dark,dual=S.dual,cam=S.cam.mca;
   try{
    S.dark=false;S.dual=false;S.cam.mca=z.cam;
    for(let k=0;k<2;k++){
     renderScene(n,{obj:'mca',mode:'section',raw:D[z.run.shape],trace:D[z.run.code+'_'+cases[k]],limit:1.2,it:t,jet:z.df[cases[k]][z.seg].jet[t],seg:z.seg,labels:true,inlet:k});
     pair.push(n.toDataURL('image/webp',.925));
    }
   }finally{S.dark=dark;S.dual=dual;S.cam.mca=cam}
   out.push(pair);onProgress(t+1);
   await new Promise(resolve=>setTimeout(resolve,0))
  }
 }finally{n.remove()}
 return z.frames=out
}
function offline(){
 const q=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
 const {id,run,seg,hash,text,assets,table,phase,checks}=JSON.parse(q('#fieldInfo').textContent);
 const bar=q('#scrub'),views=$$('.rpair img'),rows=$$('.summarypg table')[2].querySelectorAll('tbody tr');
 function frame(i){
   const t=(i+20)%20;
   bar.value=t;
   q('#headphase').textContent=text+'  '+5*t+'%   /   '+(44.8*t).toFixed(1)+' ms';
   q('#rval').textContent=t*5+'%';
   for(const [j,el] of views.entries())el.src=assets[t][j];
   for(const [j,r] of [...rows].entries())r.classList.toggle('rh',t===j);
   for(const [j,row] of [...q('.summarypg table').tBodies[0].rows].entries())
    for(const [c,cell] of [...row.cells].entries())if(c)cell.textContent=table[t][j][c-1];
 }
 bar.oninput=()=>frame(+bar.value);
 q('#pre').onclick=()=>frame(+bar.value-1);q('#nex').onclick=()=>frame(+bar.value+1);
 q('#copyout').onclick=async()=>{await Promise.all(views.map(el=>el.decode()));window.print()};
 for(const [j,row] of [...rows].entries()){row.onclick=()=>frame(j);row.tabIndex=0;row.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();frame(j)}}}
 q('#rcsave').onclick=()=>{
  const data={created:new Date().toISOString(),id,run,seg,metrics_sha256:hash,clinical:false,phase_pct:5*(+bar.value),
    checklist:Object.fromEntries($$('.pgaudit input').map((el,j)=>[checks[j],el.checked]))};
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  a.download='PulseGuard-'+run+'-'+seg+'-review.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000)
 };
 frame(phase)
}
export async function standalone(z,style,onProgress){
 const w=(a,b)=>z.en?b:a,fmt=(x,n)=>Number(x).toFixed(n),{id,phase,seg,hash,df}=z;
 const text=w('时相对照','Phase comparison'),checks=['anatomy_reviewed','ports_reviewed','inflow_unpaired_acknowledged','numerics_reviewed'];
 const prompts=[w('已核对原始解剖','Anatomy reviewed'),w('已核对端口','Ports reviewed'),w('已知影像与入口未配对','Unpaired trace acknowledged'),w('已复核数值误差','Numerical checks reviewed')];
 const r=await makeFrames(z,onProgress);
 const table=r.map((p,t)=>cases.map(k=>{
   const y=df[k],a=y[seg];return [fmt(y.q[t][0],3),fmt(a.qin[t],3),fmt(a.qout[t],3),fmt(a.fraction[t],2)+'%','['+a.jet[t].map(x=>fmt(x,3)).join(', ')+']']
 }));
 const record=JSON.stringify({run:z.run.code,id,seg,hash,phase,text,assets:r,table,checks}).replaceAll('<','\\u003c');
 const before=`<div class="pgscrub" hidden><button id="pre" aria-label="${w('上一帧','Previous frame')}">‹</button>
 <input type="range" min="0" step="1" max="19" value="${phase}" id="scrub" aria-label="${text}">
 <b id="rval">${phase*5}%</b><button id="nex" aria-label="${w('下一帧','Next frame')}">›</button>
 <button id="copyout">${w('打印本帧','Print phase')}</button></div>`;
 const check=`<section class="pgaudit" hidden><b>${w('离线复核','Offline review')}</b> · ${w('勾选后导出本地记录，关闭网页即清空。','Save your checks before closing the file.')}<div>${prompts.map((t,i)=>'<label><input type="checkbox" id="c'+i+'">'+t+'</label>').join('')}</div><button id="rcsave">${w('导出复核记录','Export review record')}</button></section>`;
 const report=z.report.replace('<h2>'+text,before+'<h2 id="headphase">'+text);
 return `<!DOCTYPE html><html lang="${z.en?'en':'zh-CN'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'"><title>PulseGuard / ${id} / ${z.run.code}</title><style>body{margin:0 auto;max-width:940px}${style}
 .pgscrub,.pgaudit{background:#f0f4ff;color:#253970;padding:10px;margin:10px 0;border-radius:12px;font:14px/1.5 'Segoe UI','Microsoft YaHei',sans-serif}
 .pgscrub:not([hidden]),.pgaudit div{display:flex;align-items:center;gap:9px;flex-wrap:wrap}.pgscrub input{flex:1;min-width:70px;accent-color:#364fc7}.pgscrub b{width:3em}.pgaudit{padding:18px;margin:10px 20px 20px}.pgaudit div{margin:12px 0}
 button{cursor:pointer;background:#fff;border:1px solid #c4cfe7;border-radius:7px;padding:7px 12px;font:inherit;color:#293d8a}
 .summarypg .pagepg~.rscroll tbody tr{cursor:pointer}.summarypg .pagepg~.rscroll tbody tr:hover td{background:#edf3fc}
 @media(max-width:590px){.summarypg{padding:12px}.summarypg .rpair{grid-template-columns:1fr}.summarypg h1{font-size:21px}.pgscrub{gap:3px}.pgscrub button{padding:6px 8px}}
 @media print{.pgscrub,.pgscrub:not([hidden]),.pgaudit{display:none!important}}
 </style></head><body>${report}${check}
 <script type="application/json" id="fieldInfo">${record}</script><script>(${offline.toString()})();for(let e of document.querySelectorAll('[hidden]'))e.hidden=false;</script></body></html>`
}

