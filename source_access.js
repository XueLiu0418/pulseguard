import {$,S,D,L,I,ea,btn,link,pick,save,csv,cardTitle} from './core.js';
const st={scope:'study',cat:'all',q:''};
export function matchRecords(a,q,cat='all'){
 const words=String(q).normalize('NFKC').trim().toLowerCase().split(/\s+/).filter(Boolean);
 return a.records.filter(r=>{
   if(cat!=='all'&&r.cat!==cat)return false;
   const keys=[r.doi,r.label,r.year,...r.queries,...r.reason,...a.categories[r.cat]].join(' ').normalize('NFKC').toLowerCase();
   return words.every(w=>keys.includes(w))
 })
}
function followup(a){
 const u=a.followup;if(!u||st.scope!=='papers')return '';
 const n=u.records.length,xml=u.records.filter(q=>q.xml).length,added=u.links.filter(q=>q.category!=='prior').length;
 const archive=(k,t)=>btn('ac-save',t+' · CSV','download','tiny','data-v="'+k+'"');
 return `<section class="ac-follow">
 <div class="spread"><b>${L('从论文追查原始测量','Tracing original measurements')}</b><small>${ea(u.date)} UTC</small></div>
 <div class="ac-totals">${[[n,L('文献记录','Records')],[xml,L('开放全文','Open texts')],[added,L('新增数据 DOI','New data DOIs')]].map(([v,t])=>`<div><b>${v}</b>${t}</div>`).join('')}</div>
 <p>${ea(pick(u.methods))}</p><p>${ea(pick(u.limits))}</p>
 <div class="row">${archive('epmc','Europe PMC')}${archive('follow','DataCite')}${archive('requery',L('追踪记录','Search log'))}</div>
 <details class="fact"><summary><span class="eid">E + L</span><b>${L('复查文献和数据检索式','Literature and dataset queries')}</b>${I('chevron-down',16)}</summary>
 <div class="ac-requery">${u.queries.map(q=>`<div><b>${ea(q.id)} · ${q.hits}</b><p class="ac-query">${ea(q.query)}</p>${link(q.url,L('重新检索','Run again'))}</div>`).join('')}</div></details>
 </section>`
}
function catalog(a){
 return followup(a)+a.cohorts.filter(r=>r.group===st.scope).map(r=>`<section class="ac-source"><div>
 <b>${link(r.url,r.name)}</b>
 <div class="fine ac-status">${ea(pick(r.access))}</div></div>
 <div><p>${ea(pick(r.role))}</p>
 <div class="row">${r.route?`<a href="#${ea(r.route)}">${L('进入工作区','Open workspace')} ${I('arrow-right',14)}</a>`:''}${r.source?link(r.source,L('补充来源','Supporting source')):''}</div></div></section>`).join('')
}
function catButtons(a){
 const short={study:L('已采用','Used'),candidate:L('候选库','Six sources'),papers:L('文献追踪','Papers'),other:L('其他','Other')};
 return Object.keys(a.groups).map(k=>{
  const name=ea(pick(a.groups[k])),extra=' · '+a.cohorts.filter(r=>r.group===k).length;
  const text='<span class="ac-wide">'+name+extra+'</span><span class="ac-mini">'+short[k]+extra+'</span>';
  return btn('ac-group',text,'','tiny','data-v="'+k+'" aria-label="'+name+extra+'" aria-pressed="'+(st.scope===k)+'"')
 }).join('')
}
let seenHash='';
export function accessView(){
 const hash=location.hash;
 if(hash!==seenHash){
   const key=new URLSearchParams(hash.split('?')[1]||'').get('group');
   st.scope=Object.hasOwn(D.source_access.groups,key)?key:'study';
   seenHash=hash
 }
 const a=D.source_access,q=a.queries,total=q.reduce((n,r)=>n+r.total,0);
 return `<div class="stack ac-shell">
 <section class="card pad">
 <div class="spread">${cardTitle('database',L('各数据集的实际用途','How the datasets were used'))}
 <div class="row ac-group">${catButtons(a)}</div></div>
 <p class="fine gap-sm">${pick(a.notes[0])}</p><div id="ac-sources">${catalog(a)}</div>
 <div class="spread gap"><div class="fine">${L('核查日期','Access checked')}　${a.date}${a.followup?' / '+ea(a.followup.date):''} UTC</div>${btn('ac-save',L('来源清单','Source list')+' · CSV','download','tiny','data-v="cohorts"')}</div>
 </section>
 <div class="grid">
 <section class="card pad">
 ${cardTitle('search',L('检索记录','Search records'))}
 <div class="finder gap-sm">${I('search',18)}<input maxlength="120" type="search" id="ac-text" aria-label="${L('检索 DOI 记录','Search DOI records')}" placeholder="${L('输入 DOI、关键词或检索式编号','Enter DOI, keyword or query ID')}" value="${ea(st.q)}"></div>
 <div class="row spread gap-sm"><select id="ac-kind" aria-label="${L('按用途筛选','Filter by use')}">${Object.entries({all:['全部类别','All categories'],...a.categories}).map(([v,n])=>`<option value="${v}" ${st.cat===v?'selected':''}>${ea(pick(n))} · ${a.records.filter(r=>v==='all'||r.cat===v).length}</option>`).join('')}</select>
 <div class="row">${btn('ac-clear',L('重置','Reset'),'','tiny')}${btn('ac-save',L('导出所选','Export selection'),'download','tiny','id="ac-save" data-v="rows"')}</div></div>
 <div class="fine gap" role="status" id="ac-count"></div>
 <div id="ac-hits" tabindex="0" aria-label="${L('记录详情','Record details')}"></div>
 </section>
 <div class="stack"><section class="card pad content">
 ${cardTitle('list-checks',L('检索与去重','Search and deduplication'))}
 <div class="ac-totals">${[[q.length,L('检索式','Queries')],[total,L('命中次数','Hits')],[a.records.length,L('不同 DOI','Distinct DOIs')]].map(([v,t])=>`<div><b>${v}</b>${t}</div>`).join('')}</div>
 <p>${pick(a.notes[1])}</p>
 <p class="callout">${pick(a.notes[2])}</p>
 <p class="fine">${L('第一次读取 Q01 返回不完整。改用每页 10 条和 100 条两种大小复查，两次均得到相同的 32 条。下列链接可重新检索 DataCite。','Q01 initially returned an incomplete page. Requests for 10 and 100 records per page recovered the same 32 entries. Links rerun each search on DataCite.')}</p>
 <div class="row gap-sm">${btn('ac-save',L('检索式','Queries')+' · CSV','download','tiny','data-v="query"')}${btn('ac-save',L('完整记录','All records')+' · JSON','download','tiny','data-v="all"')}</div>
 </section>
 <section class="card pad">${cardTitle('list',L('复查检索式','Repeat the searches'))}
 ${q.map(r=>`<details class="fact"><summary><span class="eid">${r.qid}</span><b>${r.total} ${L('次命中','hits')}</b>${I('chevron-down',16)}</summary><div><p class="ac-query">${ea(r.query)}</p><div class="spread"><span class="fine">${ea(r.utc.slice(0,19).replace('T',' '))} UTC</span>${link(r.url,'DataCite API')}</div></div></details>`).join('')}
 </section></div></div></div>`
}
function results(){
 const a=D.source_access,rows=matchRecords(a,st.q,st.cat);
 $('#ac-count').textContent=rows.length+' / '+a.records.length+' '+L('条 DOI 记录','DOI records');
 $('#ac-save').disabled=rows.length===0;
 const list=$('#ac-hits');
 list.innerHTML=rows.length?rows.map(r=>`<div class="ac-result"><div class="spread"><b>${ea(r.label)}　<small>${r.year}</small></b><span>${ea(pick(a.categories[r.cat]))}</span></div>
 <p class="fine">${ea(pick(r.reason))}</p><div class="spread">${link('https://doi.org/'+r.doi,r.doi)}<small>${r.queries.join(' · ')}</small></div></div>`).join(''):`<p class="callout">${L('没有匹配项。请更换关键词或重置筛选。','No records match. Try another keyword or reset the filters.')}</p>`;
 list.scrollTop=0
}
export function bindAccess(){
 $('#ac-text').oninput=e=>{st.q=e.target.value;results()};
 $('#ac-kind').onchange=e=>{st.cat=e.target.value;results()};
 results()
}
export function actAccess(k,v){
 const a=D.source_access;
 if(k==='ac-clear'){st.q='';st.cat='all';$('#ac-text').value='';$('#ac-kind').value='all';results();$('#ac-text').focus()}
 if(k==='ac-group'&&Object.hasOwn(a.groups,v)){
   st.scope=v;seenHash='#rules?view=access&group='+v;history.replaceState(history.state,'',seenHash);$('#ac-sources').innerHTML=catalog(a);
   for(const e of document.querySelectorAll('.ac-group button'))e.setAttribute('aria-pressed',String(e.dataset.v===v))
 }
 if(k!=='ac-save')return;
 const u=a.followup;
 if(v==='epmc'&&u)return csv('PulseGuard-Europe-PMC.csv',[['key','year','doi','PMID','PMCID','queries','open_text_screen','text_flags','link_flags','supplement_flags','xml_sha256','selected','url'],...u.records.map(r=>[r.id,r.year,r.doi,r.pmid,r.pmcid,r.q.join(' '),r.xml?'yes':'no',r.availability_flags??'',r.link_flags??'',r.supplement_flags??'',r.sha,r.selected,r.url])]);
 if(v==='follow'&&u)return csv('PulseGuard-related-data.csv',[['doi','query','group','class_zh','class_en','url'],...u.links.map(r=>[r.doi,r.q,r.category,...u.labels[r.category],'https://doi.org/'+r.doi])]);
 if(v==='requery'&&u)return csv('PulseGuard-literature-search.csv',[['id','utc','hits','query','url','sha256'],...[...u.queries,...u.probes,...u.controls].map(q=>[q.id||q.name||'control',q.utc,q.hits??'',q.query??q.doi??'',q.url,q.sha])]);
 if(v==='all')return save('PulseGuard-source-access.json',JSON.stringify(a,null,2));
 if(v==='rows'){
   const selected=matchRecords(a,st.q,st.cat);
   if(!selected.length)return;
   return csv('PulseGuard-DOI-'+selected.length+'.csv',[['doi','year','label','category','queries','reason_zh','reason_en','source_url'],...selected.map(r=>[r.doi,r.year,r.label,r.cat,r.queries.join(' '),...r.reason,'https://doi.org/'+r.doi])])
 }
 if(v==='query')return csv('PulseGuard-search-queries.csv',[['qid','utc','hits','query','repeat_url'],...a.queries.map(q=>[q.qid,q.utc,q.total,q.query,q.url])]);
 if(v==='cohorts')return csv('PulseGuard-data-access.csv',[['group','source','access_zh','access_en','role_zh','role_en','source_url','other_url'],...a.cohorts.map(r=>[r.group,r.name,...r.access,...r.role,r.url,r.source])])
}

