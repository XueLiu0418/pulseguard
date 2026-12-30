import {extract,fields} from './extract.js';
// Same-origin split GGUF, pinned to a manifest; no note, question, or derived text is sent.
const modelBase=new URL('./lib/qwen/',import.meta.url);
export const expected='7671c0c304e6ce5a7fc577bcb12aba01e2c155cc2efd29b2213c95b18edaf6ed';
const manifest='282af3db971c4dfd85d444728424ffeab7c113ae10d15cca89e498c10327f127';
export const digest=async buffer=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',buffer))].map(n=>n.toString(16).padStart(2,'0')).join('');
let model=null,controller;
export const isReady=()=>!!model;
export const cancel=()=>controller?.abort();
export async function release(){if(controller)return;const x=model;model=null;if(x)await x.exit()}
async function resource(path,signal){
 const r=await fetch(new URL(path,modelBase),{signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'force-cache'});
 if(!r.ok)throw Error('HTTP '+r.status);return r.arrayBuffer()
}
async function init(progress,signal){
 if(model)return model;
 if(!window.isSecureContext||!crypto?.subtle)throw Error('HTTPS');
 if(!window.WebAssembly||!window.Worker)throw Error('WebAssembly');
 const {Wllama}=await import('./lib/wllama.js');
 const index=await resource('index.json',signal);
 if(await digest(index)!==manifest)throw Error('SHA-256 · manifest');
 const info=JSON.parse(new TextDecoder().decode(index));
 if(info.sha256!==expected)throw Error('SHA-256');
 let blobs=[],count=0;
 progress('load',0);
 async function read(i){
  const {file,sha256,bytes}=info.parts[i];
  let block=await resource(file,signal);
  if(block.byteLength!==bytes||await digest(block)!==sha256)throw Error('SHA-256 · '+file);
  blobs[i]=new Blob([block]);count+=bytes;progress('load',count/info.bytes)
 }
 for(let i=0;i<info.parts.length;i+=2){
   await Promise.all([read(i),...(i+1<info.parts.length?[read(i+1)]:[])]);signal.throwIfAborted()
 }
 const weights=new Blob(blobs,{type:'application/octet-stream'});blobs.length=0;
 if(weights.size!==info.bytes)throw Error('GGUF');
 progress('engine',1);
 const quiet=()=>{},logger={debug:quiet,log:quiet,warn:quiet,error:quiet};
 const runner=new Wllama({'single-thread/wllama.wasm':new URL('./lib/wllama.wasm',import.meta.url).href},{suppressNativeLog:true,logger});
 try{
  await runner.loadModel([weights],{n_ctx:1024,n_threads:1,n_batch:128,seed:1});
  signal.throwIfAborted();model=runner;return model
 }catch(e){try{await runner.exit()}catch{}throw e}
}
// Greedy restricted decoding. The model chooses an allowed label or checks a source-derived candidate. Key names and
// separators are supplied by this program. No free model text can execute actions.
async function constrained(system,txt,schema,progress){
 if(controller)throw Error('Busy');
 controller=new AbortController();const signal=controller.signal;
 try{
  const llm=await init(progress,signal);
  const q=`<|im_start|>system\n${system}<|im_end|>\n<|im_start|>user\n${txt.replaceAll('<|','〈|').replaceAll('|>','|〉')}<|im_end|>\n<|im_start|>assistant\n`;
  const input=await llm.tokenize(q,true);
  if(input.length+175>1024)throw Error('Context');
  let step=0;
  progress('generation',0);signal.throwIfAborted();
  await llm.kvClear();
  const decode=async ids=>{signal.throwIfAborted();if(ids.length)await llm.decode(ids,{abortSignal:signal})};
  const choose=async ids=>{
   signal.throwIfAborted();if(ids.size===1)return [...ids][0];
   let logits=await llm.getLogits(96);
   let viable=logits.filter(x=>ids.has(x.token));
   if(!viable.length)viable=(await llm.getLogits(-1)).filter(x=>ids.has(x.token));
   if(!viable.length)throw Error('Vocabulary');
   return viable.reduce((a,b)=>a.p>=b.p?a:b).token
  };
  const opts=async options=>{
   let keys=await Promise.all(options.map(async val=>({val,ids:await llm.tokenize(' '+JSON.stringify(val),false)})));
   for(let j=0;j<15;j++){
     const end=keys.find(x=>x.ids.length===j);if(end)return end.val;
     let id=await choose(new Set(keys.map(k=>k.ids[j])));
     keys=keys.filter(x=>x.ids[j]===id);await decode([id]);progress('generation',++step)
   }
   throw Error('Encoding')
  };
  let answer={};
  for(let [i,[key,values]] of schema.entries()){
    const lead=await llm.tokenize((i?', "':'{"')+key+'":',false);
    await decode(i?lead:[...input,...lead]);
    answer[key]=await opts(values)
  }
  return answer
 }finally{controller=null}
}
export function evidenceReview(note){
 const a=extract(note);
 const allowed=fields.filter(k=>a.status[k]==='source'&&a.evidence[k]&&a.fields[k]!=null);
 const schema=allowed.map(k=>[k,[true,false]]);
 const candidates=Object.fromEntries(allowed.map(k=>[k,a.fields[k]]));
 return {schema,candidates,resolve:decisions=>Object.fromEntries(fields.map(k=>[k,decisions?.[k]===true&&allowed.includes(k)?candidates[k]:null]))}
}
export async function propose(note,en,progress){
 const check=evidenceReview(note);
 if(!check.schema.length)throw Error('No evidence');
 const system=en?'Audit proposed inlet fields using the note. Return a JSON object with true for each supported field and false otherwise. R is right. L is left. The numbers use mm, ms, mL/s and cm/s. Check unit conversions.':'根据原文复核候选入口字段。输出 JSON，原文支持的字段填 true，否则填 false。R 表示右，L 表示左。单位统一为 mm、ms、mL/s、cm/s。检查单位换算。';
 const txt=(en?'Note\n':'原文\n')+note+(en?'\nCandidates\n':'\n候选字段\n')+JSON.stringify(check.candidates);
 const decisions=await constrained(system,txt,check.schema,progress);
 return check.resolve(decisions)
}
export async function route(txt,en,progress){
 const keys=['peak','phase','quality','sections','inlet','cohort','model','setup','image','bench','literature'];
 const system=en?'Classify a research question. Return a JSON tool field. peak finds the largest jet angle. phase reads one frame. quality audits numerical balance. sections compares neck surfaces. inlet compares flow waveforms. cohort counts cases. model covers point networks. setup reviews a case note. image measures MRI or edits labels. bench compares the phantom with MRI. literature is for other sources.':'为研究问题选择 JSON 的 tool 字段。peak 最大射流角差。phase 指定时相。quality 数值守恒检查。sections 瘤颈截面对照。inlet 波形对照。cohort 队列。model 点云预测。setup 病例文本。image 影像标注或测流。bench 台架验证。literature 其余文献来源。';
 return (await constrained(system,txt,[['tool',keys]],progress)).tool
}

