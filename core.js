import {studyFile} from './resource.js';
import {runs} from './release.js';
import {glyphs} from './icons.js';
export const $=(s,from=document)=>from.querySelector(s), $$=(s,from=document)=>[...from.querySelectorAll(s)];
export const ea=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const I=(k,n=18)=>`<svg class="i" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyphs[k]||glyphs.info}</svg>`;
let qp=new URLSearchParams(location.search);
export const get=(k,alt='')=>{try{return localStorage.getItem(k)||alt}catch{return alt}};
export const set=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
export const S={en:(qp.get('lang')||get('pg-lang','zh'))==='en',dark:get('pg-theme','light')==='dark',page:'flow',loading:false,
  t:3,k:1,seg:'distance',order:1,mode:'flow',dual:false,labels:true,play:false,view:null,valid:0,events:[],messages:[],
  filters:{pg:'mri',net:'flux',q:null,coef:1},review:{},im:{axis:2,ix:null,overlay:true,band:true,window:1,tool:'read',pen:1},mr:{cut:30,sign:1,plane:1,seed:null},co:{extended:false,k:'',sigma:'base',scale:100,sort:'desc',query:''},note:{raw:'',rows:[]},brief:'',cam:{},dock:false,expanded:false};
export const L=(zh,en)=>S.en?en:zh, pick=(x,i=S.en?1:0)=>Array.isArray(x)?x[i]:x;
export const F=(n,k=2)=>n==null||!Number.isFinite(+n)?'—':(+n).toFixed(k);
export const avg=a=>a.reduce((s,b)=>s+b,0)/a.length, maxi=a=>a.indexOf(Math.max(...a));
export const norm=v=>Math.hypot(...v);
export const difference=(u,v)=>{const d=norm(u)*norm(v);return d>1e-14?Math.acos(Math.max(-1,Math.min(1,u.reduce((s,b,i)=>s+b*v[i],0)/d)))*180/Math.PI:NaN};
export const num=(v,a,b)=>Math.max(a,Math.min(b,v));
export const parseArray=(s,T=Float32Array)=>{const b=atob(s),u8=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u8[i]=b.charCodeAt(i);return new T(u8.buffer)};
export const D={};const pending={};
export async function data(k,path=k+'.json'){
  if(k in D)return D[k];
  if(!pending[k])pending[k]=studyFile(path).then(async r=>{
    if(!r.ok)throw Error('HTTP '+r.status+' · '+path);
    if(path.endsWith('.bin'))return await r.arrayBuffer();
    const a=await r.json();return a;
  }).then(v=>D[k]=v).finally(()=>delete pending[k]);
  return await pending[k]
}
export function save(name,raw,kind='application/json'){
  const a=document.createElement('a'),url=URL.createObjectURL(raw instanceof Blob?raw:new Blob([raw],{type:kind}));
  a.download=name;a.href=url;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
export function csv(name,rows){
  const line=v=>v.map(x=>{if(typeof x==='number')return Number.isFinite(x)?x:'';let s=String(x??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}).join(',');
  save(name,'\uFEFF'+rows.map(line).join('\r\n'),'text/csv;charset=utf-8');
}
export const rec=(type,value)=>{S.events.push({at:new Date().toISOString(),type,value});if(S.events.length>150)S.events.shift()};
export const icons=(act,g,tip,extra='')=>`<button class="icon" data-act="${act}" title="${ea(tip)}" aria-label="${ea(tip)}" ${extra}>${I(g)}</button>`;
export const btn=(act,title,g='',c='',args='')=>`<button type="button" class="btn ${c}" data-act="${act}" ${args}>${g?I(g,16):''}${title}</button>`;
export const group=(k,opts,active,label='',cls='')=>`<div class="choices ${cls}" role="group" aria-label="${ea(label)}">${opts.map(([v,title,g])=>`<button type="button" data-act="${k}" data-v="${ea(v)}" aria-pressed="${String(v)===String(active)}" title="${ea(title)}">${g?I(g,15):''}${title}</button>`).join('')}</div>`;
export const link=(src,title)=>`<a class="out" href="${ea(src)}" target="_blank" rel="noopener noreferrer">${ea(title)}${I('arrow-up-right',13)}</a>`;
export const flag=(txt,kind='review')=>`<span class="badge ${kind}">${I(kind==='ok'?'check':kind==='review'?'circle-alert':'info',14)}${txt}</span>`;
export const stat=(t,val,unit='',hint='')=>`<div class="stat"><span>${t}</span><strong>${val}<small>${unit}</small></strong>${hint?`<small>${hint}</small>`:''}</div>`;
export const checkRow=(state,title,val,detail='')=>`<div class="checkrow ${state}">${I(state==='ok'?'circle-check':state==='info'?'info':'circle-alert',17)}<div><b>${title}</b>${detail?`<span>${detail}</span>`:''}</div><strong>${val}</strong></div>`;
let tt;export function toast(s){const a=$('#toast');a.hidden=false;a.textContent=s;clearTimeout(tt);tt=setTimeout(()=>a.hidden=true,3500)}
export function modal(title,body,wide=false){
 const a=$('#dialog');a.className=wide?'wide':'';a.setAttribute('aria-label',title);
 a.innerHTML=`<div class="dhead"><h2>${ea(title)}</h2>${icons('close','x',L('关闭','Close'))}</div><div class="dbody">${body}</div>`;
 if(!a.open)a.showModal();a.scrollTop=0
}
export function error(e){console.error(e);toast(L('本次操作未完成。','Operation stopped. ')+String(e?.message||e).slice(0,180))}
export function theme(){
 document.documentElement.dataset.theme=S.dark?'dark':'light';
 $('meta[name=theme-color]').content=S.dark?'#141922':'#f7f9fc';
 document.documentElement.lang=L('zh-CN','en');set('pg-theme',S.dark?'dark':'light')
}
export function canvas(el,ratio=2){
 const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return null;
 const d=Math.min(ratio,Math.max(1.5,window.devicePixelRatio||1));
 if(el.width!==Math.round(w*d)||el.height!==Math.round(h*d)){el.width=Math.round(w*d);el.height=Math.round(h*d)}
 const ctx=el.getContext('2d');ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
 return {g:ctx,w,h,d}
}
export function cardTitle(k,s,tip=''){return `<div class="blocktitle"><div>${k?I(k,19):''}<h2>${s}</h2></div>${tip}</div>`}
export const segTitle=k=>({distance:L('贴壁界面','Wall-attached'),hull:L('投影凸包','Projected hull'),extended:L('完整平面','Full plane'),binary:L('二值标签','Binary labels')})[k];
export const inletTitle=k=>Number(k)===0?L('通用入口','Generic'):L('外部 MRI','Donor MRI');
export const cases=['general','measured'];
export const active=()=>runs.find(r=>r.code===S.run)||runs.at(-1);
export const runLabel=()=>{const a=active();return 'P'+a.order+'/P1 · '+L('第 '+a.cycles+' 周期','Cycle '+a.cycles)+' · Δt '+F(896/a.steps,1)+' ms'};
export const title=(sup,h,sub='',side='')=>`<div class="heading"><div><div class="over">${sup}</div><h1>${h}</h1>${sub?`<p>${sub}</p>`:''}</div>${side?`<div class="headtools">${side}</div>`:''}</div>`;
export const nameOf=k=>L(...({audit:['点云误差','Error map'],workspace:['运行环境','Workspace'],tour:['研究导览','Study walkthrough'],flow:['血流分析','Flow lab'],image:['影像复核','Images'],mesh:['构网与求解','Mesh & solve'],fold:['点云预测','Point model'],aneug:['跨几何泛化','Across geometries'],predict:['理想分叉','Idealized PG-01'],cohort:['队列研究','Cohort'],cmha:['外部几何队列','External geometry'],ptv:['粒子测速','Particle velocimetry'],bench:['台架验证','Bench test'],paired:['在体对照','In vivo'],results:['研究结果','Results'],rules:['知识库','Evidence'],config:['病例配置','Case setup']})[k]);

