// Turns closets into one long letters-and-numbers code and back, and merges two copies of a closet.
import{TYPES,COLORS,PATTERNS,SIZES,STATES,WEAR,STATE,EXTRAS}from'./data.js';
const A='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const b62=(n,len)=>{let s='';n=BigInt(n);while(len--){s=A[Number(n%62n)]+s;n/=62n}return s};
const un62=s=>{let n=0n;for(const c of s)n=n*62n+BigInt(A.indexOf(c));return n};
// 32 bytes become 43 characters; a shorter last block uses just enough characters
const clen=n=>Math.ceil(n*8/Math.log2(62)), blen=n=>Math.floor(n*Math.log2(62)/8);
function enc(u8){let s='';for(let i=0;i<u8.length;i+=32){const b=u8.subarray(i,i+32);let n=0n;for(const x of b)n=n<<8n|BigInt(x);s+=b62(n,clen(b.length))}return s}
function dec(s){const out=[];for(let i=0;i<s.length;i+=43){const c=s.slice(i,i+43),len=blen(c.length);let n=un62(c);const b=[];for(let k=0;k<len;k++){b.unshift(Number(n&255n));n>>=8n}if(n)throw 0;out.push(...b)}return new Uint8Array(out)}
function crc(u8){let c=~0;for(const x of u8){c^=x;for(let k=8;k--;)c=c>>>1^(c&1?0xEDB88320:0)}return(~c)>>>0}
const pipe=async(u8,s)=>new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(s)).arrayBuffer());
const MAX=3e6;
async function inflate(u8){
  const r=new Blob([u8]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(),parts=[];let n=0;
  for(;;){const{done,value}=await r.read();if(done)break;n+=value.length;if(n>MAX)throw 0;parts.push(value)}
  const out=new Uint8Array(n);let o=0;for(const p of parts){out.set(p,o);o+=p.length}return out;
}

// Code = BC1 + Z(compressed) or R(raw) + body length (4) + checksum (6) + body
export async function makeCode(babies){
  const data=[1,babies.map(b=>[b.id,b.name,b.born,b.state,b.nudge,b.u,b.items.map(i=>i.del?[i.id,i.u]:[i.id,i.u,i.type,i.c1,i.c2,i.pat,i.size,i.qty,i.wear,+!!i.packed,i.brand,i.notes,...(i.l1||i.l2||i.text||i.set?[i.l1||0,i.l2||0]:[]),...(i.text||i.set?[i.text,i.c3,i.l3]:[]),...(i.set?[i.set,i.setn]:[])]),...(b.g?[b.g]:[])])];
  let u8=new TextEncoder().encode(JSON.stringify(data)),k='R';
  try{const z=await pipe(u8,new CompressionStream('deflate-raw'));if(z.length<u8.length){u8=z;k='Z'}}catch{}
  const body=enc(u8);return'BC1'+k+b62(body.length,4)+b62(crc(u8),6)+body;
}
const int=(v,lo,hi)=>Number.isInteger(v)&&v>=lo&&v<=hi;
const str=(v,n)=>typeof v==='string'?v.slice(0,n):'';
const okId=v=>typeof v==='string'&&/^[0-9A-Za-z]{4,16}$/.test(v);
// Accepts the code alone or a whole message with the code in it. Checks every value before using it.
export async function readCode(text){
  const s=String(text).replace(/[^0-9A-Za-z]/g,'');let seen=false,cut=false,old=false;
  for(const m of s.matchAll(/BC1[ZR]/g)){
    seen=true;
    try{
      const at=m.index,len=Number(un62(s.slice(at+4,at+8))),sum=Number(un62(s.slice(at+8,at+14))),body=s.slice(at+14,at+14+len);
      if(body.length<len){cut=true;continue}
      let u8=dec(body);if(crc(u8)!==sum)continue;
      if(s[at+3]==='Z'){if(typeof DecompressionStream==='undefined'){old=true;continue}u8=await inflate(u8)}
      const d=JSON.parse(new TextDecoder().decode(u8));let skipped=0;
      const babies=d[1].filter(b=>okId(b[0])&&typeof b[1]==='string'&&int(b[2],20000,30000)&&STATE[b[3]]&&int(b[4],0,2)&&int(b[5],0,1e10)).map(b=>({
        id:b[0],name:str(b[1],30),born:b[2],state:b[3],nudge:b[4],u:b[5],g:int(b[7],0,2)?b[7]:0,
        items:b[6].flatMap(i=>{
          if(!okId(i[0])||!int(i[1],0,1e10)){skipped++;return[]}
          if(i.length===2)return[{id:i[0],u:i[1],del:1}];
          if(!int(i[2],0,TYPES.length-1)||!int(i[3],0,COLORS.length-1)||!int(i[4],0,COLORS.length-1)||!int(i[5],0,PATTERNS.length-1)||!int(i[6],0,SIZES.length-1)||!int(i[7],1,99)||!int(i[8],0,WEAR.length-1)){skipped++;return[]}
          return[{id:i[0],u:i[1],type:i[2],c1:i[3],c2:i[4],pat:i[5],size:i[6],qty:i[7],wear:i[8],packed:!!i[9],brand:str(i[10],40),notes:str(i[11],200),l1:int(i[12],-3,3)?i[12]:0,l2:int(i[13],-3,3)?i[13]:0,text:str(i[14],40),c3:int(i[15],0,COLORS.length-1)?i[15]:EXTRAS.c3,l3:int(i[16],-3,3)?i[16]:0,set:okId(i[17])?i[17]:'',setn:okId(i[17])?str(i[18],30):''}];
        })}));
      if(babies.length)return{babies,skipped};
    }catch{}
  }
  throw new Error(old?'This phone’s browser is too old to read this code. Update the phone’s software and try again.'
    :cut?'Part of the code is missing. Copy the whole message and paste it again.'
    :seen?'This code got changed along the way. Ask for it to be sent again.'
    :'There’s no closet code in that text. It starts with BC1.');
}

const same=(a,b)=>a.id===b.id||(a.born===b.born&&a.name.trim().toLowerCase()===b.name.trim().toLowerCase());
// Newest edit wins. A tie is settled the same way on both phones so they always end up equal.
const newer=(a,b)=>b.u!==a.u?b.u>a.u:JSON.stringify(Object.entries(b).sort())>JSON.stringify(Object.entries(a).sort());
// Returns the merged list without touching the originals, plus what would change for each baby
export function merge(mine,theirs){
  const out=structuredClone(mine),report=[];
  // Matching by initials and birth month is only for a baby set up separately on both phones, never for twins
  const free=new Set(out.filter(b=>!theirs.some(t=>t.id===b.id)));
  for(const t of theirs){
    let m=out.find(b=>b.id===t.id)||out.find(b=>free.has(b)&&same(b,t));free.delete(m);
    const r={name:t.name,isNew:!m,added:0,changed:0,removed:0,info:false};
    if(!m){m=structuredClone(t);out.push(m);r.added=t.items.filter(i=>!i.del).length;report.push(r);continue}
    const a={name:m.name,born:m.born,state:m.state,nudge:m.nudge,g:m.g||0,u:m.u},b={name:t.name,born:t.born,state:t.state,nudge:t.nudge,g:t.g||0,u:t.u};
    if(newer(a,b)){r.info=['name','born','state','nudge','g'].some(k=>a[k]!==b[k]);Object.assign(m,b)}
    if(t.id<m.id&&!out.some(x=>x.id===t.id))m.id=t.id;
    for(const i of t.items){
      const k=m.items.findIndex(x=>x.id===i.id),old=m.items[k];
      if(k<0){m.items.push({...i});if(!i.del)r.added++}
      else if(newer(old,i)){m.items[k]={...i};if(i.del&&!old.del)r.removed++;else if(!i.del&&old.del)r.added++;else if(!i.del)r.changed++}
    }
    report.push(r);
  }
  return{babies:out,report};
}
