import {parseVertex} from './mesh_agent.js';
import {L} from './core.js';
import {isSafety} from './assist.js';
import {phaseRequest} from './guide_answer.js';
// Commands are parsed and range-checked before any control is changed.
const cases=/\b(?:stable|case|sub)[- _]?\d|病例\s*\d|种子\s*\d|\bseed\s*\d|(?:trial|试验)\s*\d/;
const number=/\b(?:sample(?: no\.?)?|point|voxel|source (?:index|id))\s*[#:=]?\s*(-?\d+(?:\.\d+)?)|(?:样本(?:序号)?|选点|点号|体素(?:号)?|原始索引|定位(?:到)?(?:点)?|第)\s*#?\s*(-?\d+(?:\.\d+)?)\s*(?:号?点|号?体素|号样本|个点|个体素)|(?:样本(?:序号)?|选点|点号|体素(?:号)?|原始索引|定位(?:到)?点|点)\s*#?\s*(-?\d+(?:\.\d+)?)(?![\d.])(?!(?:\s*)[相帧])/gi;
const peak=/最大(?:的)?(?:矢量)?误差(?:值)?(?:点|体素|位置)|误差最大(?:的)?(?:点|体素|位置)|(?:worst|largest|maximum|max)\s+(?:vector\s+)?(?:error(?:\s+(?:point|voxel))?|point|voxel)/i;
export function parseSelection(query,v){
 const q=query.normalize('NFKC').trim().toLowerCase().replace(/(\d)[,，](?=\d{3}(?:[^\d]|$))/g,'$1');
 if(isSafety(q)||cases.test(q))return null;
 if(v.vertex){const t=parseVertex(q,phaseRequest,v);if(t)return t}
 const args=v.selectable?[...q.matchAll(number)]:[],highest=v.selectable&&peak.test(q);
 if(args.length+Number(!!highest)>1)return {error:L('一次只选择一个点。','Select one point at a time.')};
 const time=phaseRequest(args.length?q.replace(args[0][0],' '):q,v);
 if(time?.error)return time;
 if(!v.selectable||(!args.length&&!highest))return time;
 if(!v.ready)return {error:L('推理校验完成后才能定位。','Wait for verified inference before selecting a point.')};
 if(highest)return {phase:time?.phase,point:{kind:'worst'}};
 const m=args[0],index=Number(m[1]??m[2]??m[3]);
 const kind=/source (?:index|id)|原始索引/.test(m[0])?'source':/体素|voxel/.test(m[0])?'voxel':'sample';
 if(!Number.isSafeInteger(index)||index<0)return {error:L('请输入有效的整数编号。','Enter a valid integer identifier.')};
 return {phase:time?.phase,point:{kind,index}}
}
export function applySelection(req,v,mod,api){
 if(!req||req.error)return req;
 const t=req.phase??v.phase;
 const resolution=req.point?mod.resolveProbe(req.point,t):null;
 if(resolution?.error)return resolution;
 if(req.phase!=null)api.setPhase(req.phase);
 if(resolution)mod.chooseProbe(resolution.i,api);
 return req
}

