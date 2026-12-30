import {L,F,toast,data,save,btn} from './core.js';
import {native,linked} from './station.js';
export const kitDownload=()=>`<div class="gap-sm pgkit">${!native()?btn('ws-connect',linked()?L('已连接本机','Local connection'):L('连接本机','Connect locally'),'monitor','tiny'):''} ${btn('get-tools',L('下载本机计算工具','Get local tools'),'download','text')}<span class="fine"> · Windows · Python · ZIP</span></div>`;
export async function fetchKit(el){
 el.disabled=true;
 try{
  const z=await data('localtools'),r=await fetch('./data/PulseGuard_LocalTools.zip',{credentials:'omit'});
  if(!r.ok)throw Error('HTTP');
  const bytes=await r.arrayBuffer(),v=await crypto.subtle.digest('SHA-256',bytes);
  const sha=[...new Uint8Array(v)].map(a=>a.toString(16).padStart(2,'0')).join('');
  if(sha!==z.sha256||bytes.byteLength!==z.size)throw Error('digest');
  save('PulseGuard_LocalTools.zip',bytes,'application/zip');
  toast(L('已核验 SHA-256。解压后阅读 README.md。','SHA-256 verified. Extract and read README.md.')+' '+F(bytes.byteLength/1024**2,2)+' MiB')
 }catch{toast(L('工具包未下载或校验未通过，请刷新后重试。','Could not verify the local kit. Refresh the page and retry.'))}
 finally{el.disabled=false}
}

