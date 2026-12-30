// The self-check reads only public assets. Neither session IDs nor histories are exported.
import {L} from './core.js';
import {studyFile} from './resource.js';
import {native,linked,ready,transport} from './station.js';
import {readExchange,sha256,arms,cuts} from './mesh_io.js';
const positive=n=>Number.isSafeInteger(n)&&n>0;
const hex=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
export function environment(x=globalThis){
 const support={secure:!!x.crypto?.subtle?.digest,compression:typeof x.DecompressionStream==='function',workers:typeof x.Worker==='function',wasm:!!x.WebAssembly?.instantiate,channel:typeof x.MessageChannel==='function',canvas:!!x.document?.createElement?.('canvas')?.getContext?.('2d')};
 return {mode:native()?'desktop':linked()?'paired':'browser',support}
}
export async function sessionStatus(get=transport){
 if(!ready())return null;
 const abort=new AbortController(),clock=setTimeout(()=>abort.abort(),8000);
 try{
  const response=await get('session',{signal:abort.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
  if(!response.ok)throw Error('session');
  const o=await response.json();
  if(o.api!==1||['solver','busy','geometry'].some(k=>typeof o[k]!=='boolean')||!Number.isFinite(o.mb)||o.mb<0)throw Error('session');
  return {geometry:o.geometry,solver:o.solver,busy:o.busy,diskMiB:Math.trunc(o.mb),history:o.records===true&&(native()||o.prior===true)}
 }catch{return {error:true}}
 finally{clearTimeout(clock)}
}
export function validateUnits(index){
 const ok=index?.parts?.length===21&&index.bytes===428730208&&index.sha256==='7671c0c304e6ce5a7fc577bcb12aba01e2c155cc2efd29b2213c95b18edaf6ed'&&
  index.parts.every((p,i)=>p.file==='chunk-'+String(i).padStart(2,'0')+'.bin'&&positive(p.bytes)&&p.bytes<=21*1024**2&&hex(p.sha256))&&index.parts.reduce((s,p)=>s+p.bytes,0)===index.bytes;
 if(!ok)throw Error('Model index / 模型索引');
 return index.parts
}
export async function checkUnit(p,fetcher=fetch){
 const r=await fetcher('./lib/qwen/'+p.file,{credentials:'omit',referrerPolicy:'no-referrer'});
 if(!r.ok)throw Error('HTTP '+r.status);
 const content=await r.arrayBuffer();
 if(content.byteLength!==p.bytes||await sha256(content)!==p.sha256)throw Error('SHA-256');
 return {file:p.file,bytes:p.bytes,sha256:p.sha256}
}
export const checkWorked=async (id,rec,preset,get=studyFile)=>{
 if(!/^\d{3}$/.test(id)||!hex(rec?.field)||!hex(rec?.mesh)||!hex(preset?.mask_sha256)||!positive(rec.bytes))throw Error('Index');
 const response=await get('worked_'+id+'.json');
 if(!response.ok)throw Error('HTTP '+response.status);
 const content=await response.arrayBuffer();
 if(content.byteLength!==rec.bytes)throw Error('Bytes');
 const {base:z,fileSHA}=await readExchange(content,rec.field);
 if(!z?.ready||z.schema!=='pg.field/1'||z.mesh_sha256!==rec.mesh||z.mask_sha256!==preset.mask_sha256||z.anatomy.tets!==rec.tets||z.config.order!==rec.order||z.config.period_ms!==preset.period_ms||z.config.q_ml_s.length!==preset.q_ml_s.length||z.config.q_ml_s.some((x,i)=>x!==preset.q_ml_s[i]))throw Error('Mesh / inflow');
 let angles=0;
 for(const cut of cuts){
   for(let t=0;t<20;t++){
    const [a,b]=arms.map(k=>z.report[k][cut].jet[t]);
    const sin=Math.hypot(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]),cos=a.reduce((s,c,k)=>s+c*b[k],0);
    const diff=Math.abs(Math.atan2(sin,cos)*180/Math.PI-z.report.angles[cut][t]);
    if(!Number.isFinite(diff)||diff>1e-5||(!cos&&!sin))throw Error('Angle');
    angles++;
   }
 }
 return {id,sha256:fileSHA,mesh:z.mesh_sha256,bytes:content.byteLength,angles,order:z.config.order,vertices:z.anatomy.nodes,tetrahedra:z.anatomy.tets,frames:20,arms:2,model:z.model_sha256,peakPortPct:arms.map(k=>Math.max(...z.report[k].mass_pct.map(Math.abs))),meanNeckPct:arms.map(k=>z.report[k].distance.mean_fraction)}
};
export function tasks(x=null){
 const w=!!x&&!x.error;
 return [
 ['browser','tour','route',L('3D 血流与双入口比较','3D flow and paired views'),L('同一色标，任意相位，可取点导出。','Inspect phases on a common scale and export samples.')],
 ['browser','image','scan-line',L('标注、测流与影像质控','Annotate, measure and review'),L('NIfTI 文件在浏览器中读取。','Read NIfTI files in the browser.')],
 ['browser','fold','network',L('点云模型与自定义波形','Waveform-conditioned prediction'),L('在已有几何上运行模型，比较预先算好的参考场。','Run on existing geometries and compare available reference fields.')],
 ['browser','audit','crosshair',L('分区误差与节点复核','Regional errors and vertex probes'),L('九例逐项复算，区分速率和方向误差。','Recompute all nine cases and separate speed and direction errors.')],
 ['browser','aneug','move-3d',L('跨几何泛化','Generalization to held-out shapes'),L('合成病例的矢量、速率及方向误差。','Vector, speed and direction errors on synthetic cases.')],
 ['browser','paired','activity',L('导入同人测量与在体复核','In vivo measurements and PGPAIR'),L('查看已配准结果或读取自己的配对文件。','Explore registered results or import a paired file.')],
 ['browser','ptv','axis-3d',L('实体体模与粒子测速','Physical replicas and velocimetry'),L('在共享采样位置比较不同参照。','Compare references at shared positions.')],
 ['browser','mesh?example=025','box',L('已求解实例与高阶场','Solved examples and P2 fields'),L('读取结果、插值、导出逐相表和 VTK。','Read fields, interpolate, export phase data and VTK.')],
 ['browser','rules','database',L('研究智能体与来源检索','Agent and source search'),L('默认工具无需下载语言模型。','Default tools work without model weights.')],
 ['model','config','cpu',L('Qwen 本地语言处理','Local Qwen inference'),L('首次按需读取 429 MB，数值由专用工具计算。','429 MB on first use. Dedicated tools compute the measurements.')],
 ['mesh','mesh','box',L('从新标签生成四面体网格','Remesh edited labels'),L('本机构网依赖，也支持 .pgmask → .pgmesh。','Local meshing packages. Also accepts .pgmask → .pgmesh.'),w&&x.geometry],
 ['solver','fold','cpu',L('为新波形求解','Solve a new waveform'),L('本机 COMSOL 6.2 或 .pgjob → .pgflow。','Local COMSOL 6.2 or .pgjob → .pgflow.'),w&&x.solver],
 ['solver','predict','cpu',L('理想分叉重新求解','Solve the ideal bifurcation'),L('本机 COMSOL 6.2 或 .pgideal → .pgidealflow。','Local COMSOL 6.2 or .pgideal → .pgidealflow.'),w&&x.solver],
 ['solver','mesh','cpu',L('在新网格上求解','Solve on the new mesh'),L('确认端口与网格后，.pgsolve → .pgfield。','Confirm ports and mesh, then .pgsolve → .pgfield.'),w&&x.geometry&&x.solver],
 ['history','mesh','history',L('回读本机任务','Reopen local jobs'),L('连接模式需另行允许访问过去的任务。','Prior jobs need separate consent when connected.'),w&&x.history]
 ]
}

