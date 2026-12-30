// One vocabulary for search, the review sheet, and the downloadable record index.
import {D,L} from './core.js';
export const indexRev='1.0';
const fields=[
 ['choice','选择入口与对照','Choose inflows and controls',[1,2,7,8,15,33,40,44]],
 ['flow','测量与复核入口','Review a flow measurement',[4,31,32,47,48,66]],
 ['mask','标注与几何检查','Review anatomy',[3,6,24,26,38,49,62,63]],
 ['solver','建模与数值检查','Build and audit a solve',[5,22,34,35,37,39,46,50,51,52,53,54,55,64,65]],
 ['network','点云预测与助手','Use point models and the agent',[9,10,11,12,13,14,25,27,28,29,30,36,56,57]],
 ['validation','比较参照与误差','Compare references and errors',[23,41,42,43,45,60,61,68,69]],
 ['access','数据获取与纳入','Identify eligible data',[16,17,18,19,20,21,58,59,67]]
];
export const uses=()=>fields.map(([key,zh,en])=>[key,L(zh,en)]);
export const scope=id=>fields.find(x=>x[3].includes(Number(id.slice(2))))?.[0]??'other';
export const useName=(id,en)=>fields.find(x=>x[0]===scope(id))?.[en?2:1]||'';
const stop=new Set('the or to this and a of how is i it are on for that from in what can with do does at about me my to our be tell'.split(' '));
export function tokens(q){
 const words=q.normalize('NFKC').toLowerCase().match(/[\p{Script=Han}]+|[a-z]+[0-9]*|[0-9]+/gu)||[],r=[];
 for(const w of words){
   if(stop.has(w))continue;
   if(/\p{Script=Han}/u.test(w)){
     for(let j=0;j<w.length-1;j++)r.push(w.slice(j,j+2));
     for(const x of w)if(!'的在是什么了对和如何能与到有请不为什么用个'.includes(x))r.push(x)
   }else r.push(w.length>4?w.replace(/(ing|ed|s)$/,''):w)
 }
 return r
}
const k1=1.3,b=.75,threshold=.15;
export function buildIndex(zh,en){
 const docs=Object.create(null),terms=Object.create(null),byEn=new Map(en.map(r=>[r.id,r]));
 let total=0;
 for(const z of zh){
   const id=z.id,e=byEn.get(id);
   if(!e||id in docs||z.version!==e.version)throw Error('Evidence ID · '+id);
   const t=tokens([z.topic,z.title,z.title,z.text,e.topic,e.title,e.title,e.text,...new Set([z.tags,e.tags]),id,...new Set([z.source,e.source])].join(' '));
   for(const w of t){const counts=terms[w]??=Object.create(null);counts[id]=(counts[id]||0)+1}
   docs[id]={version:z.version,scope:scope(id),length:t.length};total+=t.length
 }
 if(en.length!==zh.length)throw Error('Bilingual index');
 return {revision:indexRev,method:'BM25',eligibility:'at least one contextual token when present, stand-alone characters allowed',k1,b,threshold,query:'unique',tokenizer:'catalog.js · tokens',mean_length:total/Math.max(1,zh.length),docs,terms}
}
export function rank(index,q){
 const {docs,terms,k1,b,threshold,mean_length:mean}=index,N=Object.keys(docs).length,score=Object.create(null);
 const key=q.normalize('NFKC').trim().match(/^pg[-_ ]?([0-9]{1,2})$/i);
 if(key){const id='PG'+key[1].padStart(2,'0');return docs[id]?[{id,score:1}]:[]}
 const query=new Set(tokens(q)),multi=w=>w.length>1||/\d/.test(w),need=[...query].some(multi),supported=new Set();
 for(const w of query){
   if(!Object.hasOwn(terms,w))continue;
   if(multi(w))for(const id of Object.keys(terms[w]))supported.add(id);
   const hits=terms[w],f=Object.keys(hits).length,idf=Math.log(1+(N-f+.5)/(f+.5));
   for(const [id,z] of Object.entries(hits))score[id]=(score[id]||0)+idf*z*(1+k1)/(z+k1*(1-b+b*docs[id].length/mean))
 }
 return Object.entries(score).map(([id,score])=>({id,score})).filter(r=>r.score>threshold&&(!need||supported.has(r.id))).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id))
}
export function corpus(zh,en,index){
 const other=new Map(en.map(x=>[x.id,x]));
 const detail=r=>({topic:r.topic,title:r.title,text:r.text,tags:r.tags,source:r.source,url:r.url,apply:useName(r.id,r===other.get(r.id))});
 const records=zh.map(r=>({id:r.id,version:r.version,scope:scope(r.id),zh:detail(r),en:detail(other.get(r.id))})).sort((a,b)=>a.id.localeCompare(b.id));
 return {schema:'pg-evidence/1',clinical:false,relative_to:'https://xueliu0418.github.io/pulseguard/',records,index,literature:D.results?.literature||{}}
}
