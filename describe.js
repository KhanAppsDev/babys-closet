// Reads a typed description such as "3 white rompers with blue vertical stripes, 6-9 months"
import{TYPES,COLORS,PATTERNS,SIZES}from'./data.js';
const C={white:0,cream:1,ivory:1,beige:1,'off white':1,yellow:2,mustard:2,gold:2,orange:3,peach:3,coral:3,red:4,pink:5,rose:6,'hot pink':6,magenta:6,plum:7,burgundy:7,maroon:7,lavender:8,lilac:8,'sky blue':9,'baby blue':9,blue:10,navy:11,'navy blue':11,teal:12,turquoise:12,mint:13,'mint green':13,green:14,olive:15,'olive green':15,sage:15,tan:16,khaki:16,brown:17,gray:18,grey:18,black:19,purple:20,violet:20};
const T={onesie:0,bodysuit:0,'t-shirt':1,'t shirt':1,tshirt:1,tee:1,shirt:1,top:1,sweater:3,hoodie:4,jacket:5,snowsuit:6,'snow suit':6,romper:7,jumper:8,overall:9,dungaree:9,dress:10,pants:11,pant:11,trouser:11,legging:12,shorts:13,short:13,skirt:14,'footed pajama':15,pajama:15,pyjama:15,pjs:15,sleeper:15,'sleep sack':16,sleepsack:16,swimsuit:17,'swim suit':17,'bathing suit':17,sock:18,shoe:19,sneaker:19,sandal:20,boot:21,'sun hat':22,sunhat:22,hat:22,beanie:23,'winter hat':23,'warm hat':23,mitten:24,glove:24,bib:25};
Object.assign(T,{'tank onesie':27,'sleeveless onesie':27,'sleeveless bodysuit':27,'tank bodysuit':27,'wrap onesie':28,'kimono onesie':28,'side-snap onesie':28,'kimono bodysuit':28,'wrap bodysuit':28,'collared onesie':29,'polo onesie':29,'collared bodysuit':29,'bubble romper':30,'bubble':30,'coverall':31,'jumpsuit':31,'long romper':31,'one-piece':31,'knit romper':32,'sweater romper':32,'knitted romper':32,'shortall':33,'short overall':33,'overall short':33,'tutu onesie':34,'tutu dress':34,'tutu bodysuit':34,'rash-guard':35,'swim shirt':35,'long-sleeve swimsuit':35,'dressy suit':36,'suit':36,'tuxedo':36,'tux':36,'bear suit':37,'teddy suit':37,'teddy bear suit':37,'fleece suit':37,'pram suit':37,'pramsuit':37,'long-sleeve dress':38,'pinafore':39,'jumper dress':39,'apron dress':39,'overall dress':39,'ruffle dress':40,'ruffled dress':40,'tiered dress':40,'sundress':41,'sun dress':41,'summer dress':41,'party dress':42,'fancy dress':42,'princess dress':42,'tulle dress':42,'sweater dress':43,'knit dress':43,'tank top':44,'tank':44,'sleeveless shirt':44,'sleeveless top':44,'polo shirt':45,'polo':45,'button-up shirt':46,'button-down shirt':46,'button-up':46,'button-down':46,'dress shirt':46,'hawaiian shirt':46,'flannel shirt':46,'flannel':46,'cardigan':47,'sweatshirt':48,'crewneck':48,'turtleneck':49,'turtle-neck':49,'wrap top':50,'kimono top':50,'kimono shirt':50,'kimono':50,'ruffle top':51,'ruffled top':51,'peplum top':51,'ruffle shirt':51,'baseball tee':52,'baseball shirt':52,'raglan':52,'henley shirt':53,'henley':53,'sweater vest':54,'knit vest':54,'vest':54,'football jersey':55,'soccer jersey':55,'baseball jersey':55,'basketball jersey':55,'jersey':55,'jeans':56,'jean':56,'denim pant':56,'jogger':57,'sweatpant':57,'sweat pant':57,'track pant':57,'bloomer':58,'diaper cover':59,'nappy cover':59,'tights':60,'tight':60,'stocking':60,'swim trunk':61,'trunk':61,'swim short':61,'board short':61,'tutu skirt':62,'tutu':62,'tulle skirt':62,'cargo pant':63,'cargo':63,'footed pant':64,'footed legging':64,'flared legging':65,'flare legging':65,'flared pant':65,'bell-bottom':65,'flare':65,'swim diaper':66,'swim nappy':66,'puffer jacket':67,'puffer coat':67,'puffer':67,'puffy jacket':67,'puffy coat':67,'down jacket':67,'raincoat':68,'rain coat':68,'rain jacket':68,'slicker':68,'denim jacket':69,'jean jacket':69,'toggle coat':70,'winter coat':70,'pea coat':70,'peacoat':70,'coat':70,'puffer vest':71,'puffy vest':71,'down vest':71,'poncho':72,'cape':72,'bunting bag':73,'bunting':73,'car seat suit':73,'two-piece pajama':74,'2-piece pajama':74,'pajama set':74,'two-piece pj':74,'pj set':74,'short pajama':75,'short pj':75,'summer pajama':75,'summer pj':75,'footless pajama':76,'footless sleeper':76,'footless pj':76,'sleep gown':77,'knotted gown':77,'nightgown':77,'night gown':77,'gown':77,'swaddle blanket':78,'swaddle':78,'bathrobe':79,'bath robe':79,'robe':79,'blanket':80,'blankie':80,'bootie':81,'crib shoe':81,'mary-jane':82,'ballet flat':82,'high-top':83,'high-top sneaker':83,'high-top shoe':83,'slipper':84,'knee-high sock':85,'knee sock':85,'knee-high':85,'ankle sock':86,'ruffle sock':86,'lace sock':86,'leg-warmer':87,'rain boot':88,'wellies':88,'welly':88,'galoshe':88,'moccasin':89,'moc':89,'baseball cap':90,'baseball hat':90,'ball cap':90,'cap':90,'bucket hat':91,'bonnet':92,'knot hat':93,'knotted hat':93,'newborn hat':93,'hospital hat':93,'earflap hat':94,'ear-flap hat':94,'trapper hat':94,'bow headband':95,'headband':95,'head band':95,'head wrap':95,'hair bow':96,'hair clip':96,'bow':96,'bandana bib':97,'bandana':97,'drool bib':97,'scarf':98,'scarve':98,'bow-tie':99,'sunglasses':100,'sunglasse':100,'sun glasses':100,'shades':100});
T.hat=T['baby hat']=T['knot hat'];
Object.assign(T,{washcloth:101,'wash cloth':101,'face cloth':101,'burp cloth':102,'burp rag':102,burpcloth:102,'hooded towel':103,towel:103});
const P={};PATTERNS.forEach((p,i)=>p.words.forEach(w=>P[w]=i));
const finder=map=>{const keys=Object.keys(map).sort((a,b)=>b.length-a.length).map(k=>k.replace(/[-]/g,'[- ]?'));
  const re=new RegExp('\\b('+keys.join('|')+')(?:e?s)?\\b','g'),norm=Object.fromEntries(Object.entries(map).map(([k,v])=>[k.replace(/[- ]/g,''),v]));
  return t=>[...t.matchAll(re)].map(m=>({at:m.index,end:m.index+m[0].length,v:norm[m[1].replace(/[- ]/g,'')]}))};
// "light", "dark" and so on in front of a color, as many times as you like
const LIGHT=/(?:\b(?:very|really|super|light|pale|faint|pastel|dark|deep)[ -]+)+$/;
// light adds a step, dark takes one away, and very repeats whatever follows it
const steps=s=>{let n=0,extra=0;for(const w of s.trim().split(/[ -]+/)){if(/very|really|super/.test(w)){extra++;continue}n+=(/dark|deep/.test(w)?-1:1)*(1+extra);extra=0}return Math.max(-3,Math.min(3,n))};
const findColors=finder(C),colors=t=>findColors(t).map(c=>{
  const m=t.slice(0,c.at).match(LIGHT);
  return m&&/light|pale|faint|pastel|dark|deep/.test(m[0])?{v:c.v,at:c.at-m[0].length,end:c.end,l:steps(m[0])}:{...c,l:0};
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
  const NUM={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10};
  t=t.replace(/^\s*(one|two|three|four|five|six|seven|eight|nine|ten)\s+(?!piece|pc)/,(m,w)=>' '+NUM[w]+' ');
  const q=t.match(/^\s*(\d{1,2})\s+(?!piece|pc)/);if(q&&+q[1]>0)out.qty=+q[1];
  const ty=types(t);if(ty.length)t=t.slice(0,ty[0].at)+' '.repeat(ty[0].end-ty[0].at)+t.slice(ty[0].end); // so a bear suit has no bears on it
  const pa=pats(t),co=colors(t);
  if(ty.length)out.type=ty[0].v;
  if(['jeans','denimjacket'].includes(TYPES[out.type]?.id)&&!colors(t).length)out.c1=10; // denim is blue unless another color is named
  if(long&&(out.type===undefined||out.type===1))out.type=2;
  const LONG={0:26,7:31,10:38,17:35};if(long&&out.type in LONG)out.type=LONG[out.type]; // long-sleeve version of the same thing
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

// Splits "white onesie with bears, gray pants and 2 bibs" into single pieces. Commas inside quotes are left alone.
export function describeMany(text){
  const isPiece=x=>describe(x).type!==undefined,good=[],bad=[];let size;
  const chunks=text.replace(/["“”][^"“”]*["“”]/g,m=>m.replace(/,/g,'\u0001')).split(/[,;\n]+/).map(x=>x.replace(/\u0001/g,',').trim()).filter(Boolean);
  for(const c of chunks){
    let cur='';const parts=[]; // "and" only separates when there is a piece on both sides, so "blue and white shirt" stays whole
    for(const p of c.split(/\s+(?:and|&|plus)\s+/i)){if(cur&&isPiece(cur)&&isPiece(p)){parts.push(cur);cur=p}else cur=cur?cur+' and '+p:p}
    parts.push(cur);
    for(const p of parts.map(x=>x.replace(/^(?:and|&|plus)\s+/i,''))){const r=describe(p);if(r.type!==undefined)good.push(r);else if(r.size!==undefined&&Object.keys(r).length===1)size=r.size;else bad.push(p)}
  }
  return{good,bad,size};
}
