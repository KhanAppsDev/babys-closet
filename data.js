// Lists that go into share codes by position: ONLY ADD TO THE END, never reorder or remove.

// code, name, group, weather it suits (H hot, W warm, C cool, K cold), essential group, uses second color
import{MOTIFS}from'./motifs.js';
export const TYPES = [
  ['onesie','Onesie','one','HWCK','body'],
  ['tshirt','T-shirt','top','HW','body'],
  ['longsleeve','Long-sleeve shirt','top','WCK','body'],
  ['sweater','Sweater','top','CK','layer'],
  ['hoodie','Hoodie','top','WCK','layer'],
  ['jacket','Jacket','layer','CK','layer'],
  ['snowsuit','Snowsuit','layer','K','snow'],
  ['romper','Romper','one','HW','body'],
  ['jumper','Jumper','one','HWC','body'],
  ['overalls','Overalls','one','WCK','bottom'],
  ['dress','Dress','dress','HW','body'],
  ['pants','Pants','bottom','WCK','bottom'],
  ['leggings','Leggings','bottom','WCK','bottom'],
  ['shorts','Shorts','bottom','HW','bottom'],
  ['skirt','Skirt','bottom','HW','bottom'],
  ['pajamas','Footed pajamas','sleep','HWCK','sleep'],
  ['sleepsack','Sleep sack','sleep','HWCK',''],
  ['swimsuit','Swimsuit','one','H',''],
  ['socks','Socks','feet','HWCK','socks'],
  ['shoes','Shoes','feet','HWCK',''],
  ['sandals','Sandals','feet','HW',''],
  ['boots','Boots','feet','CK',''],
  ['sunhat','Sun hat','extra','HW','sunhat'],
  ['beanie','Beanie','extra','CK','warmhat'],
  ['mittens','Mittens','extra','CK',''],
  ['bib','Bib','extra','HWCK',''],
  ['onesielong','Long-sleeve onesie','one','WCK','body'],
  ['tankonesie','Tank onesie','one','HW','body'],
  ['wraponesie','Wrap onesie','one','HWCK','body'],
  ['collaronesie','Collared onesie','one','HWC','body'],
  ['bubble','Bubble romper','one','HW','body'],
  ['coverall','Coverall','one','WCK','body'],
  ['knitromper','Knit romper','one','CK','body'],
  ['shortalls','Shortalls','one','HW','bottom'],
  ['tutuonesie','Tutu onesie','dress','HWC','body'],
  ['rashguard','Long-sleeve swimsuit','one','H',''],
  ['suit','Dressy suit','one','HWCK',''],
  ['bearsuit','Bear suit','layer','CK','layer'],
  ['longdress','Long-sleeve dress','dress','WCK','body'],
  ['pinafore','Pinafore','dress','HWC','body'],
  ['ruffledress','Ruffle dress','dress','HW','body'],
  ['sundress','Sundress','dress','HW','body'],
  ['partydress','Party dress','dress','HWC','body'],
  ['sweaterdress','Sweater dress','dress','CK','body'],
  ['tank','Tank top','top','HW','body'],
  ['polo','Polo shirt','top','HW','body'],
  ['buttonup','Button-up shirt','top','HWC','body'],
  ['cardigan','Cardigan','top','WCK','layer'],
  ['sweatshirt','Sweatshirt','top','WCK','layer'],
  ['turtleneck','Turtleneck','top','CK','body'],
  ['wraptop','Wrap top','top','WCK','body'],
  ['ruffletop','Ruffle top','top','HW','body'],
  ['raglan','Baseball tee','top','HWC','body'],
  ['henley','Henley','top','WCK','body'],
  ['sweatervest','Sweater vest','top','WCK','layer'],
  ['jersey','Jersey','top','HW','body'],
  ['jeans','Jeans','bottom','WCK','bottom'],
  ['joggers','Joggers','bottom','WCK','bottom'],
  ['bloomers','Bloomers','bottom','HW','bottom'],
  ['diapercover','Diaper cover','bottom','HW','bottom'],
  ['tights','Tights','bottom','CK',''],
  ['swimtrunks','Swim trunks','bottom','H',''],
  ['tutu','Tutu','bottom','HW','bottom'],
  ['cargo','Cargo pants','bottom','WCK','bottom'],
  ['footedpants','Footed pants','bottom','WCK','bottom'],
  ['flares','Flared leggings','bottom','WCK','bottom'],
  ['swimdiaper','Swim diaper','bottom','H',''],
  ['puffer','Puffer jacket','layer','CK','layer'],
  ['raincoat','Raincoat','layer','WC','layer'],
  ['denimjacket','Denim jacket','layer','WC','layer'],
  ['coat','Coat','layer','CK','layer'],
  ['puffervest','Puffer vest','layer','CK','layer'],
  ['poncho','Poncho','layer','WC','layer'],
  ['bunting','Bunting','layer','K','snow'],
  ['twopiecepj','Two-piece pajamas','sleep','HWCK','sleep'],
  ['shortpj','Short pajamas','sleep','HW','sleep'],
  ['footlesspj','Footless pajamas','sleep','HWCK','sleep'],
  ['gown','Sleep gown','sleep','HWCK','sleep'],
  ['swaddle','Swaddle','sleep','HWCK',''],
  ['robe','Bathrobe','sleep','HWCK',''],
  ['blanket','Blanket','sleep','HWCK',''],
  ['booties','Booties','feet','HWCK',''],
  ['maryjanes','Mary Janes','feet','HWC',''],
  ['hightops','High-tops','feet','HWCK',''],
  ['slippers','Slippers','feet','HWCK',''],
  ['kneesocks','Knee socks','feet','WCK','socks'],
  ['anklesocks','Ankle socks','feet','HWCK','socks'],
  ['legwarmers','Leg warmers','feet','CK',''],
  ['rainboots','Rain boots','feet','WC',''],
  ['moccasins','Moccasins','feet','HWC',''],
  ['cap','Baseball cap','extra','HW','sunhat'],
  ['buckethat','Bucket hat','extra','HW','sunhat'],
  ['bonnet','Bonnet','extra','HWC','sunhat'],
  ['knothat','Knot hat','extra','HWCK','warmhat'],
  ['earflap','Earflap hat','extra','CK','warmhat'],
  ['headband','Bow headband','extra','HWCK',''],
  ['hairbow','Hair bow','extra','HWCK',''],
  ['bandana','Bandana bib','extra','HWCK',''],
  ['scarf','Scarf','extra','CK',''],
  ['bowtie','Bow tie','extra','HWCK',''],
  ['sunglasses','Sunglasses','extra','HW',''],
  ['washcloth','Washcloth','extra','HWCK',''],
  ['burpcloth','Burp cloth','extra','HWCK',''],
  ['towel','Hooded towel','extra','HWCK',''],
].map(([id,name,group,wx,need],i)=>({i,id,name,group,wx,need}));
// The order they are shown in, which can change freely
const FIRST=['onesie','onesielong','tankonesie','wraponesie','collaronesie','romper','bubble','coverall','jumper','knitromper','overalls','shortalls','suit','swimsuit','rashguard','tshirt','longsleeve','tank','polo','buttonup','pants','jeans','leggings','joggers','shorts','jacket','puffer','coat','pajamas','footlesspj','twopiecepj','shortpj','gown','socks','anklesocks','kneesocks','shoes','hightops'];
export const TYPE_ORDER=[...FIRST.map(k=>TYPES.findIndex(t=>t.id===k)),...TYPES.filter(t=>!FIRST.includes(t.id)).map(t=>t.i)];
// Kinds that come in shoe sizes, and kinds worn on the head
export const SHOES=['shoes','sandals','boots','maryjanes','hightops','slippers','rainboots','moccasins','booties'];
export const HATS=['sunhat','beanie','cap','buckethat','bonnet','knothat','earflap','headband','hairbow'];
export const TYPE = Object.fromEntries(TYPES.map(t=>[t.id,t]));

export const GROUPS = [['one','One-pieces'],['top','Tops'],['bottom','Bottoms'],['dress','Dresses'],['layer','Outerwear'],['sleep','Sleep'],['feet','Socks & shoes'],['extra','Hats & extras']];

export const COLORS = [
  ['White','#fdfcf7'],['Cream','#f2e3c0'],['Yellow','#f3c94b'],['Orange','#e98a3c'],['Red','#cf4440'],
  ['Pink','#f0aebb'],['Rose','#d4687f'],['Plum','#87507f'],['Lavender','#bcaade'],['Sky blue','#9fcbe6'],
  ['Blue','#4d86c0'],['Navy','#33446e'],['Teal','#3f8f90'],['Mint','#a9d9c0'],['Green','#5f9c5b'],
  ['Olive','#8c8d4d'],['Tan','#cda777'],['Brown','#86593e'],['Gray','#a9abb0'],['Black','#3f3d47'],['Purple','#8a63b8'],
].map(([name,hex],i)=>({i,name,hex}));

const pat=(name,...words)=>({group:'basic',name,words});
export const PATTERNS=[pat('plain','plain','solid'),pat('horizontal stripes','horizontal stripe','striped','stripe'),pat('vertical stripes','vertical stripe','vertically striped','pinstripe'),
  pat('dots','polka dot','dotted','dot'),pat('gingham','gingham','checkered','checked','plaid'),pat('stars','star','starry'),pat('hearts','heart'),pat('flowers','flower','floral','daisy'),
  pat('leaves','leaves','leaf','leafy'),pat('clouds','cloud'),pat('rainbows','rainbow'),...MOTIFS];
for(const p of PATTERNS)if(['dinosaurs','long-neck dinosaurs','teddy bears','foxes','elephants','lions','giraffes','owls','penguins','monkeys','unicorns','frogs'].includes(p.name))p.group='wild';
export const PAT_GROUPS=[['basic','Shapes'],['go','Vehicles'],['wild','Animals'],['animals','More animals'],['more','Other']];
// "light" mixes in white and "dark" mixes in black, more each time it is repeated. Dark is stored as a minus.
export const SHADES=[[-3,'Darkest'],[-2,'Dark dark'],[-1,'Dark'],[0,'Normal'],[1,'Light'],[2,'Light light'],[3,'Lightest']];
export function shade(i,l=0){
  const k=(l<0?[0,.3,.5,.66][-l]:[0,.42,.66,.82][l])||0,to=l<0?12:255,n=parseInt(COLORS[i].hex.slice(1),16);
  return'#'+[n>>16,n>>8&255,n&255].map(v=>Math.round(v+(to-v)*k).toString(16).padStart(2,'0')).join('');
}
export const COLOR_ORDER=[0,1,2,3,4,5,6,7,20,8,9,10,11,12,13,14,15,16,17,18,19];

// name, from month, to month (baby fits while from <= age+0.5 < to), shoe size?
export const SIZES = [
  ['Preemie',0,1],['Newborn',0,2],['0-3M',0,3],['3-6M',3,6],['6-9M',6,9],['9-12M',9,12],['12-18M',12,18],['18-24M',18,24],
  ['2T',24,36],['3T',36,48],['4T',48,60],['5T',60,72],['0-6M',0,6],['6-12M',6,12],
  ['Shoe 1',0,3,1],['Shoe 2',3,6,1],['Shoe 3',6,9,1],['Shoe 4',9,12,1],['Shoe 5',12,18,1],['Shoe 6',18,24,1],
  ['Shoe 7',24,30,1],['Shoe 8',30,36,1],['Shoe 9',36,42,1],['Shoe 10',42,48,1],
].map(([name,lo,hi,shoe],i)=>({i,name,lo,hi,shoe:!!shoe}));
export const SIZE_ORDER = [0,1,2,12,3,4,13,5,6,7,8,9,10,11];
export const SHOE_ORDER = [14,15,16,17,18,19,20,21,22,23];

export const WEAR = [['Usual',''],['Warm days','HW'],['Cold days','CK'],['Any weather','HWCK']];

// Average temperature (F) in winter, spring, summer, fall. NOAA statewide 1971-2000 averages. DC is an estimate.
export const STATES = `Alabama AL 46.5 62.5 78.6 63.7|Alaska AK 2.6 24.7 52.3 26.7|Arizona AZ 43.6 58.2 78.1 61.3|Arkansas AR 41.5 60.3 78.8 61.4|California CA 46.2 57.1 73.4 60.9|Colorado CO 25.8 43.7 65.2 45.9|Connecticut CT 28.5 47.3 69.2 51.2|Delaware DE 36.1 53.3 74.2 57.4|District of Columbia DC 37 55 77 59|Florida FL 59.4 69.9 81 72.7|Georgia GA 47.8 63.1 78.7 64.6|Hawaii HI 67.4 68.6 72.2 71.8|Idaho ID 25.4 43.6 63.7 44.8|Illinois IL 28.3 51.6 73.4 53.8|Indiana IN 29.4 51.1 72.4 53.8|Iowa IA 21.7 48.2 71.6 49.8|Kansas KS 31.9 53.6 76.4 55.4|Kentucky KY 35.9 55.1 74.5 57|Louisiana LA 50.9 66.3 81.1 67.4|Maine ME 16.8 39.1 63.7 44.2|Maryland MD 34.7 52.8 73.3 56.1|Massachusetts MA 27.4 45.7 68 50.3|Michigan MI 21.7 42.6 66.2 47.3|Minnesota MN 12.4 41.9 66.8 43.5|Mississippi MS 46.7 63.2 79.5 64.2|Missouri MO 32.3 54.4 75.4 56|Montana MT 21.2 42.5 64.2 43|Nebraska NE 25.7 48.2 71.8 49.5|Nevada NV 32.2 48 69 50.2|New Hampshire NH 21.1 42.4 65.5 46.3|New Jersey NJ 33 50.6 72.2 54.8|New Mexico NM 36.1 52.4 71.4 53.8|New York NY 23.3 43.6 66.5 48.1|North Carolina NC 42.1 58.2 75.7 60.2|North Dakota ND 12.2 41.1 66.6 42|Ohio OH 29.5 49.7 70.9 52.9|Oklahoma OK 39.1 59.1 79.6 60.6|Oregon OR 34 46.9 63.7 48.9|Pennsylvania PA 28.4 47.4 68.6 50.9|Rhode Island RI 31.4 47 68.8 53.1|South Carolina SC 46.1 62 78.4 63.4|South Dakota SD 19.5 44.8 69.9 46.4|Tennessee TN 39.1 57.3 75.6 58.6|Texas TX 47.9 65.1 81.1 65.5|Utah UT 28.2 47.5 69.6 49.1|Vermont VT 19.4 41.5 65.1 45.7|Virginia VA 36.8 54.1 73.2 56.5|Washington WA 33 47.7 63.8 48.5|West Virginia WV 32.8 50.9 70.2 53.3|Wisconsin WI 17.2 42.9 66.8 45.7|Wyoming WY 21.2 40.8 63.5 42.5`
  .split('|').map(s=>{const m=s.match(/^(.+) ([A-Z]{2}) (.+)$/);return{name:m[1],code:m[2],t:m[3].split(' ').map(Number)}});
export const STATE = Object.fromEntries(STATES.map(s=>[s.code,s]));

// Smooth yearly curve through the four season averages. m = 0..11
export function tempFor(code,m){
  const [w,sp,su,f]=STATE[code].t, k=.9107, a=(w-su)/2/k, b=(sp-f)/2/k, mean=(w+sp+su+f)/4, x=m*Math.PI/6;
  return mean+a*Math.cos(x)+b*Math.sin(x);
}
export const WX = {H:'hot',W:'warm',C:'cool',K:'cold'};
export const weather = (code,ym)=>{const t=tempFor(code,ym%12);return t>=66?'H':t>=57?'W':t>=42?'C':'K'};
export const season = ym=>['winter','spring','summer','fall'][Math.floor(((ym%12)+1)%12/3)];

// Months are counted as year*12+month so they add and compare easily.
export const MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
export const nowYM=()=>{const d=new Date();return d.getFullYear()*12+d.getMonth()};
export const ymLong=v=>MON[v%12]+' '+Math.floor(v/12);
export const ymShort=v=>MON[v%12].slice(0,3)+' '+Math.floor(v/12);
export function range(a,b){
  if(a===b)return ymShort(a);
  return (Math.floor(a/12)===Math.floor(b/12)?MON[a%12].slice(0,3):ymShort(a))+' to '+ymShort(b);
}
export function ageText(born,ym){
  const a=ym-born;
  if(a<0)return a===-1?'due in 1 month':`due in ${-a} months`;
  if(a===0)return 'a newborn';
  if(a<24)return a===1?'1 month old':`${a} months old`;
  const y=Math.floor(a/12),m=a%12;return `${y} years${m?` ${m} mo`:''} old`;
}

// First and last month an item fits. nudge: 0 small for age, 1 average, 2 big for age
export function fitWindow(baby,item){
  const s=SIZES[item.size],k=[1.25,1,.8][baby.nudge];
  const from=baby.born+Math.max(0,Math.ceil(s.lo*k-.5)), to=baby.born+Math.max(0,Math.ceil(s.hi*k-.5)-1);
  return[from,Math.max(from,to)];
}
export const suits=(item,wx)=>(WEAR[item.wear][1]||TYPES[item.type].wx).includes(wx);
// 'now' | 'weather' | 'soon' | 'outgrown'
export function status(baby,item,ym){
  const[a,b]=fitWindow(baby,item);
  return ym<a?'soon':ym>b?'outgrown':suits(item,weather(baby.state,ym))?'now':'weather';
}
// Fills in anything an item saved by an older version doesn't have yet
export const EXTRAS={l1:0,l2:0,text:'',c3:19,l3:0,set:'',setn:''};
export function itemName(it){
  const light=n=>n<0?'dark '.repeat(-n):'light '.repeat(n||0),n=(light(it.l1)+COLORS[it.c1].name+' '+TYPES[it.type].name+(it.pat?' with '+light(it.l2)+COLORS[it.c2].name+' '+PATTERNS[it.pat].name:'')).toLowerCase();
  return n[0].toUpperCase()+n.slice(1)+(it.text?` that says “${it.text}”`:'');
}
export function fitSentence(baby,it){
  const[a,b]=fitWindow(baby,it),now=nowYM();
  if(b<now)return{ok:false,text:`Outgrown since ${ymLong(b+1)}.`};
  const from=Math.max(a,now),good=[];let all=new Set();
  for(let m=from;m<=b;m++){const w=weather(baby.state,m);all.add(w);if(suits(it,w))good.push(m)}
  const n=b-from+1,wx=[...all].map(w=>WX[w]),feel=wx.length>1?wx.slice(0,-1).join(', ')+' and '+wx.at(-1):wx[0];
  const when=`Fits ${range(a,b)}, when it’s ${feel} in ${STATE[baby.state].name}.`;
  if(!good.length)return{ok:false,text:when+' Wrong weather the whole time.'};
  if(good.length===n)return{ok:true,text:when+' Good match.'};
  return{ok:true,text:when+` Right weather for ${good.length} of ${n} months.`};
}

// How many of each the app suggests having at once. wx '' = every month
export const NEEDS=[
  {id:'body',name:'tops and bodysuits',min:5,wx:'HWCK',add:{H:'tshirt',W:'onesie',C:'longsleeve',K:'longsleeve'}},
  {id:'bottom',name:'bottoms',min:4,wx:'HWCK',add:{H:'shorts',W:'pants',C:'pants',K:'pants'}},
  {id:'sleep',name:'footed pajamas',min:4,wx:'HWCK',add:{H:'pajamas',W:'pajamas',C:'pajamas',K:'pajamas'}},
  {id:'socks',name:'pairs of socks',min:4,wx:'HWCK',add:{H:'socks',W:'socks',C:'socks',K:'socks'}},
  {id:'layer',name:'warm layers',min:2,wx:'CK',add:{C:'sweater',K:'jacket'}},
  {id:'snow',name:'snowsuits',min:1,wx:'K',add:{K:'snowsuit'}},
  {id:'warmhat',name:'warm hats',min:1,wx:'CK',add:{C:'beanie',K:'beanie'}},
  {id:'sunhat',name:'sun hats',min:1,wx:'H',add:{H:'sunhat'}},
];
export function sizeForAge(age,nudge=1){
  const a=(Math.max(0,age)+.5)/[1.25,1,.8][nudge];
  return [2,3,4,5,6,7,8,9,10,11].find(i=>a<SIZES[i].hi)??11;
}
export function gaps(baby,items){
  // late in the month, start with next month: no point shopping for the last few days
  const start=Math.max(nowYM()+(new Date().getDate()>20?1:0),baby.born),out=[];
  for(const n of NEEDS){
    let run=null;
    for(let m=start;m<=start+12;m++){
      const wx=weather(baby.state,m),need=m<start+12&&m-baby.born<72&&n.wx.includes(wx);
      let have=0;
      if(need)for(const it of items)if(TYPES[it.type].need===n.id&&status(baby,it,m)==='now')have+=it.qty;
      const size=sizeForAge(m-baby.born,baby.nudge);
      // a new row starts whenever the size to buy changes, so every row is one shopping errand
      if(need&&have<n.min&&run&&run.size===size){run.to=m;run.have=Math.min(run.have,have)}
      else{if(run)out.push(run);run=need&&have<n.min?{need:n,from:m,to:m,have,size,wx}:null}
    }
  }
  return out.sort((a,b)=>a.from-b.from||a.have-b.have);
}
