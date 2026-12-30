import {VERSION,WEB_ORIGIN,directory,firstPort,targetPort,tokenOK,nonce,classify} from './link_protocol.js';
export const native=()=>location.hostname==='127.0.0.1'&&location.protocol==='http:';
export const supported=()=>location.origin===WEB_ORIGIN&&[directory,directory+'index.html'].includes(location.pathname)&&typeof MessageChannel==='function';
let current=null,after=null,attempt=null,alarm=0;
const waiting=new Map();
export const linked=()=>Boolean(current?.paired);
export const ready=()=>native()||linked();
export const pendingLink=()=>!!attempt||!!current&&!linked();
export const capabilities=()=>current?.session;
const tell=(key)=>after?.(key);
function cancelWait(){
 if(attempt){clearTimeout(attempt.timeout);attempt=null}
}
export function disconnect(reason='closed'){
 const prev=current,had=pendingLink()||linked();
 cancelWait();current=null;clearInterval(alarm);
 if(prev){
  clearTimeout(prev.timeout);
  try{prev.port.postMessage({type:'close'});prev.port.close()}catch{}
 }
 for(const [,item]of waiting){clearTimeout(item.timer);item.reject(Error('Disconnected'))}
 waiting.clear();if(had)tell(reason)
}
function handlePort(item,event){
 if(item!==current)return;
 const msg=event.data;
 if(!msg||msg.v!==VERSION)return;
 if(msg.type==='bye')return disconnect();
 if(msg.type==='accepted'&&!item.paired&&msg.session?.api===1){
  clearTimeout(item.timeout);item.session=msg.session;item.paired=true;
  tell('connected');return
 }
 if(msg.type!=='reply'||!item.paired||!tokenOK(msg.id)||!waiting.has(msg.id))return;
 const req=waiting.get(msg.id);clearTimeout(req.timer);waiting.delete(msg.id);
 if(!Number.isInteger(msg.code)||msg.code<200||msg.code>599)return req.reject(Error('Response'));
 if(req.binary&&msg.code===200&&!(msg.data instanceof ArrayBuffer))return req.reject(Error('Packet'));
 if(req.key==='session'&&msg.code===200)current.session=msg.data;
 req.resolve(new Response(msg.data instanceof ArrayBuffer?msg.data:JSON.stringify(msg.data||{}),{status:msg.code}))
}
function start(peer,origin,key){
 if(!peer)throw Error('Popup');
 const wait={origin,peer,key};attempt=wait;
 wait.timeout=setTimeout(()=>{if(attempt===wait)disconnect('timeout')},18000);
 alarm=setInterval(()=>{
   const o=current||attempt;if(!o)return;
   try{if(o.peer.closed)disconnect()}catch{}
 },1800);
 peer.postMessage({type:'request',v:VERSION,key},origin)
}
function receive(e){
 const a=attempt,msg=e.data;
 if(!a||!supported()||e.origin!==a.origin||e.source!==a.peer||msg?.v!==VERSION||msg?.type!=='station'||msg.key!==a.key)return;
 cancelWait();
 const ch=new MessageChannel(),q=current={peer:a.peer,port:ch.port1,paired:false};
 q.port.onmessage=e=>handlePort(q,e);
 q.port.onmessageerror=()=>{if(current===q)disconnect('closed')};
 q.timeout=setTimeout(()=>{if(current===q)disconnect('timeout')},150000);
 a.peer.postMessage({v:VERSION,type:'pair',key:msg.key},a.origin,[ch.port2]);
 tell('consent')
}
export function openStation(en,port=firstPort){
 if(!supported()||linked())return false;
 if(pendingLink())disconnect('reset');
 const key=nonce(),origin=targetPort(port);
 const peer=window.open(origin+'/?lang='+(en?'en':'zh')+'#pair='+key,'_blank','popup,width=590,height=780');
 if(!peer)return false;
 start(peer,origin,key);tell('opened');return true
}
export function installLink(listener){
 after=listener;
 if(!supported())return;
 window.addEventListener('message',receive);
 window.addEventListener('pagehide',()=>disconnect('exit'));
 const u=new URL(location.href),port=u.searchParams.get('station'),key=u.searchParams.get('key');
 if(port||key){
   u.searchParams.delete('station');u.searchParams.delete('key');
   history.replaceState(history.state,'',u.pathname+u.search+u.hash);
   if(window.opener&&tokenOK(key)){
    try{start(window.opener,targetPort(port),key)}catch{disconnect('closed')}
   }
 }
}
export function transport(key,opts={}){
 if(native())return fetch('/_pg/'+key,opts);
 if(!linked())return Promise.reject(Error('Disconnected'));
 const body=opts.body||null,a=classify(key,body);
 if((opts.method||'GET')!==(a.post?'POST':'GET'))throw Error('Method');
 const id=nonce();
 return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>{waiting.delete(id);reject(Error('Timeout'))},a.binary?120000:45000);
  waiting.set(id,{key,resolve,reject,timer,binary:a.binary});
  try{current.port.postMessage({v:VERSION,type:'call',id,key,body})}
  catch(e){clearTimeout(timer);waiting.delete(id);reject(e)}
 })
}
