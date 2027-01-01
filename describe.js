// Reads a typed description such as "3 white rompers with blue vertical stripes, 6-9 months"
import{TYPES,COLORS,PATTERNS,SIZES}from'./data.js';
const C={white:0,cream:1,ivory:1,beige:1,'off white':1,yellow:2,mustard:2,gold:2,orange:3,peach:3,coral:3,red:4,pink:5,rose:6,'hot pink':6,'dark pink':6,magenta:6,plum:7,burgundy:7,maroon:7,lavender:8,lilac:8,'sky blue':9,'baby blue':9,blue:10,navy:11,'navy blue':11,'dark blue':11,teal:12,turquoise:12,mint:13,'mint green':13,green:14,'dark green':14,olive:15,'olive green':15,sage:15,tan:16,khaki:16,brown:17,gray:18,grey:18,black:19,purple:20,violet:20};
const T={onesie:0,bodysuit:0,'t-shirt':1,'t shirt':1,tshirt:1,tee:1,shirt:1,top:1,sweater:3,cardigan:3,sweatshirt:3,hoodie:4,jacket:5,coat:5,snowsuit:6,'snow suit':6,romper:7,jumper:8,jumpsuit:8,overall:9,dungaree:9,dress:10,pants:11,pant:11,jeans:11,trouser:11,jogger:11,legging:12,shorts:13,short:13,skirt:14,'footed pajama':15,pajama:15,pyjama:15,pjs:15,sleeper:15,'sleep sack':16,sleepsack:16,swimsuit:17,'swim suit':17,'bathing suit':17,sock:18,shoe:19,sneaker:19,sandal:20,boot:21,'sun hat':22,sunhat:22,hat:22,beanie:23,'winter hat':23,'warm hat':23,mitten:24,glove:24,bib:25};
const P={};PATTERNS.forEach((p,i)=>p.words.forEach(w=>P[w]=i));
const finder=map=>{const keys=Object.keys(map).sort((a,b)=>b.length-a.length).map(k=>k.replace(/[-]/g,'[- ]?'));
  const re=new RegExp('\\b('+keys.join('|')+')(?:e?s)?\\b','g'),norm=Object.fromEntries(Object.entries(map).map(([k,v])=>[k.replace(/[- ]/g,''),v]));
  return t=>[...t.matchAll(re)].map(m=>({at:m.index,end:m.index+m[0].length,v:norm[m[1].replace(/[- ]/g,'')]}))};
// "light", "pale" and so on in front of a color, as many times as you like
const LIGHT=/(?:\b(?:very|really|super|light|pale|faint|pastel)[ -]+)+$/;
const findColors=finder(C),colors=t=>findColors(t).map(c=>{
  const m=t.slice(0,c.at).match(LIGHT);
  return m&&/light|pale|faint|pastel/.test(m[0])?{v:c.v,at:c.at-m[0].length,end:c.end,l:Math.min(3,m[0].trim().split(/[ -]+/).filter(Boolean).length)}:{...c,l:0};
});
const types=finder(T),pats=finder(P);
// Pulls out the writing on the clothes: says "Mom's best friend" in green. Quotes are optional.
function findWords(raw){
  const LET='(?:text|letters?|lettering|writing|words?|font|print)';
  const out={rest:raw};
  const q=raw.match(/^(.*?)(?:\b(?:that |which )?(?:says?|saying|reads?|reading)\s*)?["“”]([^"“”]+)["“”]?(.*)$/i);
  const s=!q&&raw.match(/^(.*?)\b(?:(?:that |which )?(?:says|saying|say|reads|reading)|with (?:the )?(?:text|words?))\s+(.+)$/i);
  if(!q&&!s)return out;
  let before=(q||s)[1],words=(q||s)[2],after=q?q[3]:'';
  if(s){
    const size=words.match(/,\s*((?:size\s|\d|newborn|preemie|nb\b).*)$/i);if(size){after=size[0];words=words.slice(0,size.index)}
    for(let i=words.toLowerCase().lastIndexOf(' in ');i>0;i=words.toLowerCase().lastIndexOf(' in ',i-1)){
      const tail=words.slice(i);if(colors(tail.slice(3).toLowerCase())[0]?.at<=1){after=tail+after;words=words.slice(0,i);break}
    }
  }
  const low=' '+after.toLowerCase(),c=/^\s*in\s/.test(low)&&colors(low)[0];
  if(c){out.ink=c;after=low.slice(c.end).replace(new RegExp('^\\s*'+LET+'\\b'),'')}
  else{ // "with green letters that say ..."
    const b=before.toLowerCase(),last=colors(b).at(-1);
    if(last&&new RegExp('^\\s*'+LET+'\\s*$').test(b.slice(last.end))){out.ink=last;before=before.slice(0,last.at).replace(/\bwith\s*$/i,'')}
  }
  out.words=words.trim().slice(0,40);out.rest=before+' '+after;return out;
}
export function describe(raw){
  const found=findWords(raw),text=found.rest;
  let t=' '+text.toLowerCase().replace(/[’']/g,'').replace(/[–—]/g,'-')+' ';const out={};
  if(found.words){out.text=found.words;if(found.ink){out.c3=found.ink.v;out.l3=found.ink.l}}
  const size=s=>out.size=SIZES.findIndex(x=>x.name===s);
  const cut=(re,f)=>{const m=t.match(re);if(m&&f(m)!==false)t=t.replace(m[0],' ')};
  cut(/\b(\d+)\s*(?:-|to)\s*(\d+)\s*(?:months?|mos?|m)\b/,m=>{const n=`${m[1]}-${m[2]}M`;return SIZES.some(s=>s.name===n)?void size(n):false});
  cut(/\b([2-5])\s?t\b(?!-)/,m=>void size(m[1]+'T'));
  cut(/\b(?:shoe )?size (\d+)\b/,m=>SIZES.some(s=>s.name==='Shoe '+m[1])?void size('Shoe '+m[1]):false);
  cut(/\b(3|6|9|12|18|24)\s*(?:months?|mos?|m)\b/,m=>void size({3:'0-3M',6:'3-6M',9:'6-9M',12:'9-12M',18:'12-18M',24:'18-24M'}[m[1]]));
  cut(/\bnewborn\b|\bnb\b/,()=>void size('Newborn'));cut(/\bpreemie\b/,()=>void size('Preemie'));
  const long=/\blong[- ]?sleeved?s?\b/.test(t);t=t.replace(/\b(?:long|short)[- ]?sleeve[ds]?\b/g,' ');
  const q=t.match(/^\s*(\d{1,2})\s/);if(q&&+q[1]>0)out.qty=+q[1];
  const ty=types(t),pa=pats(t),co=colors(t);
  if(ty.length)out.type=ty[0].v;
  if(long&&(out.type===undefined||out.type===1))out.type=2;
  if(long&&out.type===0)out.type=26;
  if(pa.length){out.pat=pa[0].v}
  if(co.length){
    const before=pa.length?co.filter(c=>c.at<pa[0].at):[],wi=t.indexOf(' with ');
    // the color right before the pattern word belongs to the pattern, if another color is named or it follows "with"
    const own=before.length&&(co.length>1||(wi>=0&&before.at(-1).at>wi))?before.at(-1):null;
    const main=co.find(c=>c!==own);if(main){out.c1=main.v;out.l1=main.l}
    const second=own||co.find(c=>c!==main);if(second){out.c2=second.v;out.l2=second.l}
  }
  return out;
}
