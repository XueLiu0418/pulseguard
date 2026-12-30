// Bounded numeric NumPy reader. No evaluation of Python literals or file extraction.
const enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true});
const must=(x)=>{if(!x)throw Error('NPZ')};
const lim=1024*1024;
const table=Uint32Array.from({length:256},(_,v)=>{for(let i=0;i<8;i++)v=(v&1)?(v>>>1)^0xedb88320:v>>>1;return v});
function crc(buf){
 let x=0xffffffff;
 for(let v of buf)x=(x>>>8)^table[(x^v)&255];
 return (x^0xffffffff)>>>0
}
async function inflate(data,len){
 const s=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
 let used=0,out=new Uint8Array(len);
 for(;;){
  const q=await s.read();if(q.done)break;
  if(used+q.value.byteLength>len){await s.cancel();throw Error('NPZ')}
  out.set(q.value,used);used+=q.value.byteLength
 }
 must(used===len);return out
}
async function zip(input,keys,max,cap){
 must(input.byteLength>=22&&input.byteLength<=max);
 const b=new Uint8Array(input),v=new DataView(b.buffer,b.byteOffset,b.byteLength);
 const w=i=>v.getUint16(i,true),u=i=>v.getUint32(i,true),name=(p,n)=>dec.decode(b.subarray(p,p+n));
 const f=b.byteLength-22;
 must(u(f)===0x06054b50&&w(f+20)===0&&u(f+4)===0&&w(f+8)===keys.length&&w(f+10)===keys.length);
 const start=u(f+16);
 must(start+u(f+12)===f);
 let p=start,total=0;
 const entries=[],todo=new Set(keys);
 for(let j=0;j<keys.length;j++){
  must(p+46<=f&&u(p)===0x02014b50&&w(p+34)===0);
  const flags=w(p+8),method=w(p+10),checksum=u(p+16),compressed=u(p+20),size=u(p+24),n=w(p+28),a=u(p+42);
  must(!(flags&~0x806)&&[0,8].includes(method)&&compressed>0&&size>0&&size<=cap&&n>4&&n<128);
  total+=size;must(total<=cap);
  const key=name(p+46,n);
  must(key.endsWith('.npy')&&todo.delete(key.slice(0,-4)));
  p+=46+n+w(p+30)+w(p+32);
  must(a+30<=start&&u(a)===0x04034b50&&w(a+6)===flags&&w(a+8)===method&&w(a+26)===n&&name(a+30,n)===key&&u(a+14)===checksum);
  const extra=w(a+28),offset=a+30+n+extra;
  must(offset+compressed<=start);
  if(u(a+18)===0xffffffff||u(a+22)===0xffffffff){
   const e=a+30+n;
   must(extra===20&&w(e)===1&&w(e+2)===16&&v.getBigUint64(e+4,true)===BigInt(size)&&v.getBigUint64(e+12,true)===BigInt(compressed))
  }else must(u(a+18)===compressed&&u(a+22)===size);
  entries.push({key:key.slice(0,-4),a,offset,compressed,size,checksum,method})
 }
 must(!todo.size&&p===f);
 const result=Object.create(null);let end=0;
 for(const q of entries.sort((x,y)=>x.a-y.a)){
  must(q.a===end);end=q.offset+q.compressed;
  const part=b.subarray(q.offset,end);
  const raw=q.method?await inflate(part,q.size):part;
  must(raw.length===q.size&&crc(raw)===q.checksum);
  result[q.key]=raw
 }
 must(end===start);return result
}
function float16(b){
 const exponent=b>>10&31,fraction=b&1023;
 return (b&32768?-1:1)*(exponent===31?NaN:exponent===0?fraction*2**-24:(1+fraction/1024)*2**(exponent-15))
}
function npy(data,integer,packed=false){
 const dv=new DataView(data.buffer,data.byteOffset,data.byteLength);
 must(data[0]===147&&dec.decode(data.subarray(1,6))==='NUMPY'&&[1,2].includes(data[6])&&!data[7]);
 const start=data[6]===1?10:12,n=start===10?dv.getUint16(8,true):dv.getUint32(8,true),offset=start+n;
 must(n>0&&n<=2048&&offset<data.length);
 const s=dec.decode(data.subarray(start,offset)).trim();
 must(s[0]==='{'&&s.at(-1)==='}');
 const out=Object.create(null);
 let t=s.slice(1,-1).trim();
 for(let i=0;i<3;i++){
  const m=t.match(/^['"](descr|fortran_order|shape)['"]\s*:\s*('[^']{1,12}'|"[^"]{1,12}"|True|False|\([\d,\s]*\))\s*(?:,|$)/);
  must(m&&!Object.hasOwn(out,m[1]));out[m[1]]=m[2];t=t.slice(m[0].length).trim()
 }
 must(!t&&['False','True'].includes(out.fortran_order)&&/^\(\s*(?:\d+\s*(?:,\s*\d+\s*)*,?)?\)$/.test(out.shape));
 const dims=(out.shape.match(/\d+/g)||[]).map(Number);
 must(dims.length<=4&&dims.every(k=>k>=1&&k<=(packed?600000:128)));
 const spec=out.descr.match(/^['"]([<>|=])([uif])([1248])['"]$/);must(spec);
 const [,order,kind,bytes]=spec,size=+bytes,le=order!=='>',total=dims.reduce((a,b)=>a*b,1);
 must((order!=='|'||size===1)&&total*size+offset===data.byteLength&&!(integer&&kind==='f'));
 const id=kind+bytes,op=({i1:'getInt8',u1:'getUint8',i2:'getInt16',u2:'getUint16',i4:'getInt32',u4:'getUint32',i8:'getBigInt64',u8:'getBigUint64',f2:'getUint16',f4:'getFloat32',f8:'getFloat64'})[id];
 must(op);
 if(packed){
  must(out.fortran_order==='False'&&le&&(integer?id==='i4':id==='f8'));
  const T=integer?Int32Array:Float64Array,begin=data.byteOffset+offset;
  const values=begin%size===0?new T(data.buffer,begin,total):new T(data.slice(offset).buffer);
  must(values.every(Number.isFinite));return {dims,values}
 }
 const strides=dims.map((_,i)=>(out.fortran_order==='True'?dims.slice(0,i):dims.slice(i+1)).reduce((a,b)=>a*b,1));
 function take(i,k){
  if(k<dims.length)return Array.from({length:dims[k]},(_,j)=>take(i+j*strides[k],k+1));
  const raw=dv[op](offset+size*i,le),x=id==='f2'?float16(raw):Number(raw);
  must(Number.isFinite(x)&&(!integer||Number.isSafeInteger(x)));return x
 }
 return take(0,0)
}
export async function readQuadraticNPZ(input){
 const keys=['edges','mid_mm','general_pts','measured_pts','general_mid','measured_mid','general_neck','measured_neck'];
 const raw=await zip(input,keys,256*lim,285*lim);
 return Object.fromEntries(keys.map(k=>[k,npy(raw[k],k==='edges',true)]))
}
const names=['magnitude','velocity_m_s','background_m_s','spacing_mm','plane_id','seed_rc','normal_xyz','rr_ms','venc_m_s','origin_frame'];
const isInt=k=>['origin_frame','plane_id','seed_rc'].includes(k);
export async function readNPZ(b){
 try{
  const raw=await zip(b,names,8*lim,16*lim);
  return Object.fromEntries(names.map(k=>[k,npy(raw[k],isInt(k))]))
 }catch{throw Error('NPZ')}
}
function arrayFile(x,integer){
 const dim=[];let b=x;
 while(Array.isArray(b)){dim.push(b.length);b=b[0]}
 const data=dim.length?x.flat(Infinity):[x],size=integer?4:8;
 const text="{'descr': '"+(integer?'<i4':'<f8')+"', 'fortran_order': False, 'shape': ("+dim.join(', ')+(dim.length===1?',':'')+"), }";
 const header=Math.ceil((text.length+11)/64)*64,bytes=new Uint8Array(header+size*data.length),v=new DataView(bytes.buffer);
 bytes.set([147,78,85,77,80,89,1,0]);v.setUint16(8,header-10,true);
 bytes.set(enc.encode(text.padEnd(header-11)+'\n'),10);
 for(let i=0;i<data.length;i++)v[integer?'setInt32':'setFloat64'](header+i*size,data[i],true);
 return bytes
}
export async function saveNPZ(d){
 const list=[],cd=[];let offset=0,total=0;
 for(let k of names){
  const raw=arrayFile(d[k],isInt(k));total+=raw.length;
  if(total>16*lim)throw Error('NPZ large');
  const filename=enc.encode(k+'.npy');
  const stream=new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw'));
  const payload=new Uint8Array(await new Response(stream).arrayBuffer());
  const fixed=new Uint8Array(30),head=new DataView(fixed.buffer);
  head.setUint32(0,0x04034b50,true);head.setUint16(4,20,true);head.setUint16(8,8,true);head.setUint16(12,33,true);
  head.setUint32(14,crc(raw),true);head.setUint32(18,payload.length,true);head.setUint32(22,raw.length,true);head.setUint16(26,filename.length,true);
  const record=new Uint8Array(46),r=new DataView(record.buffer);
  r.setUint32(0,0x02014b50,true);r.setUint16(4,20,true);record.set(fixed.subarray(4),6);r.setUint32(42,offset,true);
  list.push(fixed,filename,payload);cd.push(record,filename);offset+=30+filename.length+payload.length
 }
 const last=new Uint8Array(22),e=new DataView(last.buffer);
 e.setUint32(0,0x06054b50,true);e.setUint16(8,names.length,true);e.setUint16(10,names.length,true);e.setUint32(12,cd.reduce((s,p)=>s+p.length,0),true);e.setUint32(16,offset,true);
 const out=new Blob([...list,...cd,last],{type:'application/octet-stream'});
 if(out.size>8*lim)throw Error('NPZ large');
 return out
}
