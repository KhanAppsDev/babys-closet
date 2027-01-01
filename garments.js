// Every garment is drawn here as SVG. Half outlines are mirrored down the middle (x = 60).
import{TYPES,PATTERNS,shade}from'./data.js';
function sym(h){
  const t=h.match(/[LQC]|-?[\d.]+/g);let p=[+t[0],+t[1]],segs=[],i=2;
  while(i<t.length){const c=t[i++],n={L:2,Q:4,C:6}[c],a=t.slice(i,i+n).map(Number);i+=n;segs.push({c,a,p});p=a.slice(-2)}
  let d=`M${segs[0].p}`;for(const s of segs)d+=s.c+s.a;
  for(const s of segs.reverse()){const pts=[];for(let k=s.a.length-4;k>=0;k-=2)pts.push(120-s.a[k],s.a[k+1]);d+=s.c+[...pts,120-s.p[0],s.p[1]]}
  return d+'Z';
}
const mir=s=>s+`<g transform="translate(120) scale(-1 1)">${s}</g>`;
const i=d=>`<path class="i" d="${d}"/>`, t=d=>`<path class="t" d="${d}"/>`, dot=(x,y,r=2.2)=>`<circle class="t" cx="${x}" cy="${y}" r="${r}"/>`;
const collar=i('M44 13Q49 29 60 29Q71 29 76 13');
const sleeves='60 24 Q48 24 44 12 L30 17 Q18 30 8 88 L22 92 L34 52 Q34 85 31 114 Q45 118 60 118';
const sock='M34 14L60 14Q58 46 62 60Q72 74 84 80Q96 90 84 102Q66 108 50 92Q32 76 35 54Z';
const mitt='M20 42Q20 26 34 24Q50 24 50 44L50 50Q58 42 62 50Q64 58 50 72L50 82L21 82Z';
// b: body outline, d: drawing on top, back: drawn behind, pair: draw a second one behind, hang: hanger | clip | peg
const G={
  onesie:{b:sym('60 24 Q48 24 44 12 L30 17 L10 36 L21 51 L33 43 Q34 70 29 90 Q43 96 49 116 L60 117'),d:collar+mir(i('M14 32L25 47')+i('M33 91Q45 99 51 112'))+dot(53,111)+dot(60,112)+dot(67,111)},
  onesielong:{b:sym('60 24 Q48 24 44 12 L30 17 Q18 30 8 84 L22 88 L34 50 Q34 72 29 90 Q43 96 49 116 L60 117'),d:collar+mir(i('M10 76L24 80')+i('M34 50Q36 42 35 34')+i('M33 91Q45 99 51 112'))+dot(53,111)+dot(60,112)+dot(67,111)},
  tshirt:{b:sym('60 24 Q48 24 44 12 L30 17 L8 38 L21 54 L33 45 Q34 80 30 112 Q45 116 60 116'),d:collar+mir(i('M12 34L25 50'))+i('M31 106Q60 112 89 106')},
  longsleeve:{b:sym(sleeves),d:collar+mir(i('M10 80L24 84')+i('M34 52Q36 42 35 34'))+i('M32 108Q60 113 88 108')},
  sweater:{b:sym('60 24 Q48 24 44 12 L28 17 Q14 32 5 86 L22 91 L33 56 Q32 85 30 112 Q45 117 60 117'),d:mir(t('M7 76L25 81L22 91L5 86Z'))+t('M31 102Q60 109 89 102L90 112Q60 120 30 112Z')+t('M44 12Q49 24 60 24Q71 24 76 12L80 14Q75 32 60 32Q45 32 40 14Z')+[40,50,60,70,80].map(x=>i(`M${x} 107L${x} 114`)).join('')},
  hoodie:{b:sym(sleeves),back:'<path class="t" d="M36 18Q34 -4 60 -4Q86 -4 84 18Q74 32 60 32Q46 32 36 18Z"/>',d:i('M44 13Q49 31 60 31Q71 31 76 13')+i('M40 88L46 74L74 74L80 88L80 104L40 104Z')+i('M54 30L53 48')+i('M66 30L67 46')+mir(i('M10 80L24 84'))},
  jacket:{b:sym(sleeves),d:i('M60 26L60 118')+mir(t('M60 27Q48 24 44 12L37 15Q40 32 52 37Z')+i('M38 82L51 79')+i('M10 80L24 84'))+dot(64,50)+dot(64,68)+dot(64,86)+dot(64,104)},
  snowsuit:{b:sym('60 22 Q48 22 42 14 L28 20 Q12 34 4 74 Q10 82 22 78 L32 56 Q28 84 24 110 Q22 122 34 122 L53 122 Q58 104 60 94'),back:'<path class="t" d="M36 20Q32 -6 60 -6Q88 -6 84 20Q74 32 60 32Q46 32 36 20Z"/>',d:i('M60 24L60 94')+mir(i('M31 46Q46 52 60 48')+i('M31 64Q46 71 60 66')+i('M29 82Q44 90 60 84')+i('M13 52Q21 58 31 54')+t('M24 108Q38 114 55 109L53 122L34 122Q22 122 24 108Z'))},
  romper:{b:sym('60 24 Q48 24 44 12 L30 17 L10 36 L21 51 L33 43 Q35 66 24 106 L53 112 Q57 98 60 92'),d:collar+mir(i('M14 32L25 47')+i('M26 98L54 104'))+i('M34 66Q60 73 86 66')+dot(60,38)+dot(60,48)+dot(60,58)},
  jumper:{b:sym('60 30 Q49 28 46 10 L35 10 Q37 30 30 38 Q31 78 24 118 L52 122 Q57 94 60 86'),d:i('M31 62Q60 70 89 62')+i('M60 68L56 82')+i('M60 68L65 81')+mir(i('M25 111L53 115')+i('M34 78Q42 82 45 74'))+dot(60,40)+dot(60,51)},
  overalls:{b:sym('60 32 L42 32 Q42 52 28 58 Q31 90 25 119 L53 122 Q57 94 60 88'),back:mir('<path class="t" d="M43 38L34 8L42 6L50 36Z"/>'),d:i('M48 42L72 42L71 54Q60 60 49 54Z')+i('M29 62Q60 70 91 62')+mir(dot(46,37,2.6)+i('M26 111L54 114')+i('M33 76Q42 80 43 68'))},
  dress:{b:sym('60 24 Q48 24 44 12 L32 15 L17 32 L28 43 L37 38 L38 54 Q28 88 12 110 Q36 121 60 120'),d:collar+t('M38 52Q60 59 82 52L83 60Q60 67 37 60Z')+mir(i('M44 66Q40 90 32 108')+i('M53 67Q52 90 48 112'))},
  pants:{b:sym('60 14 L32 14 Q28 60 23 116 L50 119 Q56 74 60 54'),d:t('M32 14L88 14L89 24Q60 28 31 24Z')+i('M60 26L60 54')+mir(i('M24 107L51 110')+i('M31 42Q41 42 42 27'))},
  leggings:{b:sym('60 14 L36 14 Q29 50 36 117 L51 117 Q56 74 60 50'),d:t('M36 14L84 14L85 22Q60 26 35 22Z')+i('M60 24L60 50')+mir(i('M35 110L52 110'))},
  shorts:{b:sym('60 22 L31 22 Q26 56 17 84 L51 92 Q57 76 60 64'),d:t('M31 22L89 22L90 32Q60 36 30 32Z')+i('M60 34L60 64')+mir(i('M20 76L53 84'))+i('M57 36L52 50')+i('M62 36L66 49')},
  skirt:{b:sym('60 20 L35 20 Q34 27 33 33 Q24 72 10 96 Q36 109 60 108'),d:t('M35 20L85 20L87 32Q60 37 33 32Z')+mir(i('M43 37Q38 70 28 98')+i('M53 38Q52 74 48 102'))},
  pajamas:{b:sym('60 22 Q48 22 44 12 L30 17 Q18 30 9 74 L23 78 L34 50 Q32 84 28 104 Q18 112 22 120 Q38 126 53 119 Q57 100 60 92'),d:collar+i('M60 29Q58 62 50 90Q46 104 40 114')+mir(i('M11 67L25 71')+i('M28 104Q42 110 55 106'))+dot(60,36)},
  sleepsack:{b:sym('60 24 Q48 24 44 12 L32 15 Q38 32 30 40 Q22 80 19 104 Q28 124 60 124'),d:collar+i('M60 29L60 110')+dot(60,34)+mir(i('M30 40Q36 44 40 36'))+i('M21 98Q60 108 99 98')},
  swimsuit:{b:sym('60 36 Q49 34 46 12 L37 12 Q39 34 32 44 Q37 66 30 84 Q46 92 53 112 L60 113'),d:t('M35 62Q42 70 48 63Q54 71 60 64Q66 71 72 63Q78 70 85 62L87 74Q80 81 73 75Q66 83 60 76Q54 83 47 75Q40 81 33 74Z')},
  socks:{b:sock,pair:[-16,8],d:t('M34 14L60 14L59 26L35 26Z')+i('M36 64Q48 66 52 82')+i('M80 79Q74 88 77 103')},
  shoes:{b:'M16 42Q26 50 40 40Q50 58 72 62Q94 66 92 84L16 84Q11 62 16 42Z',pair:[10,-26],d:t('M12 82L94 82Q96 94 88 94L18 94Q10 94 12 82Z')+i('M44 48L54 42')+i('M51 54L61 47')+i('M59 59L68 52')+i('M16 62Q28 62 30 82')},
  sandals:{b:'M32 24Q50 12 56 36Q58 52 54 66Q56 92 42 98Q26 98 27 76Q28 62 27 48Q26 32 32 24Z',pair:[38,4],d:t('M24 44L56 30L60 40L26 56Z')+t('M25 78L56 74L57 84L26 89Z')+dot(41,43,3.4)},
  boots:{b:'M24 20L60 20Q57 48 60 58Q86 62 88 84L88 92L22 92Q27 56 24 20Z',pair:[12,-12],d:t('M22 16L62 16L61 30L24 30Z')+t('M20 90L90 90L89 100L21 100Z')+i('M60 58Q50 60 47 68')},
  sunhat:{b:'M28 66Q28 26 60 26Q92 26 92 66Z',back:'<path class="f" d="M60 54Q108 54 114 76Q106 92 60 92Q14 92 6 76Q12 54 60 54Z"/>',d:t('M28 62Q60 74 92 62L93 72Q60 84 27 72Z')+i('M44 32Q38 46 38 62')+i('M76 32Q82 46 82 62')},
  beanie:{b:'M22 80Q20 30 60 30Q100 30 98 80Z',d:t('M18 74Q60 84 102 74L102 94Q60 104 18 94Z')+'<circle class="t" cx="60" cy="24" r="12"/>'+[32,46,60,74,88].map(x=>i(`M${x} 82L${x} 94`)).join('')+i('M44 36Q36 54 36 74')+i('M76 36Q84 54 84 74')},
  mittens:{b:mitt,pair:[54,10],back:i('M36 84Q60 124 90 94'),d:t('M18 74L53 74L53 90L18 90Z')},
  bib:{b:sym('60 46 Q42 44 42 26 Q42 14 50 10 Q44 4 36 12 Q26 22 28 44 Q16 62 24 90 Q36 110 60 110'),d:i('M34 50Q24 64 31 87Q40 102 60 102Q80 102 89 87Q96 64 86 50')+dot(46,11,2.6)},
};
// Where writing goes on each garment: middle x, middle y, width, height
const WORDS={onesie:[60,62,46,34],onesielong:[60,62,46,34],tshirt:[60,68,50,40],longsleeve:[60,72,48,40],sweater:[60,68,48,38],hoodie:[60,55,46,26],jacket:[60,66,48,30],snowsuit:[60,58,48,20],romper:[60,55,46,22],jumper:[60,49,46,20],
  overalls:[60,76,50,13],dress:[60,88,52,28],pants:[60,41,48,18],leggings:[60,37,42,14],shorts:[60,46,50,18],skirt:[60,70,56,28],pajamas:[60,62,44,30],sleepsack:[60,70,56,36],swimsuit:[60,49,44,18],
  socks:[47,45,22,20],shoes:[46,73,50,10],sandals:[41,62,24,14],boots:[41,48,32,22],sunhat:[60,48,42,20],beanie:[60,58,52,24],mittens:[35,60,26,18],bib:[60,76,50,38]};
Object.assign(WORDS,{bubble:[60,70,42,28],collaronesie:[60,72,44,20],shortalls:[60,76,50,12],rashguard:[60,62,34,28],suit:[60,88,40,10],bearsuit:[60,63,32,28],pinafore:[60,92,44,26],tutuonesie:[60,44,36,16],sundress:[60,92,50,26],sweaterdress:[60,66,40,36],polo:[60,78,48,26],turtleneck:[60,68,48,38],ruffletop:[60,58,44,26],cardigan:[60,66,46,20],henley:[60,84,46,24],sweatervest:[60,78,44,28],jersey:[60,76,46,38],bloomers:[60,60,46,24],diapercover:[60,58,46,18],tutu:[60,62,56,24],swimdiaper:[60,74,26,14],swimtrunks:[60,50,40,18],puffervest:[60,70,46,28],poncho:[60,62,50,26],twopiecepj:[60,46,38,22],shortpj:[60,52,40,22],swaddle:[60,84,46,26],robe:[60,48,44,16],blanket:[60,56,68,54],bandana:[60,76,44,18],cap:[56,58,48,26],buckethat:[60,53,46,20],bonnet:[60,46,46,16],scarf:[60,38,48,10],hightops:[62,70,40,10],booties:[46,66,38,14],kneesocks:[48,42,21,24],anklesocks:[62,80,30,12],legwarmers:[39,60,24,24],rainboots:[42,38,32,22],maryjanes:[56,74,50,9],slippers:[62,70,40,12],moccasins:[54,74,50,7],headband:[60,92,60,10],hairbow:[60,42,40,10],bowtie:[60,46,40,8],sunglasses:[60,92,50,8]});
const BY_GROUP={one:[60,62,44,28],dress:[60,90,50,26],top:[60,68,46,34],bottom:[60,41,46,16],layer:[60,66,46,28],sleep:[60,62,44,28],feet:[46,60,30,16],extra:[60,62,46,20]};
const xml=s=>s.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
function writing(text,ty,ink,behind){
  const[x,y,w,h]=WORDS[ty]||BY_GROUP[TYPES.find(k=>k.id===ty).group],words=text.trim().split(/\s+/);let best={size:0};
  for(let n=1;n<=Math.min(5,words.length);n++){ // try 1 to 5 lines and keep whichever allows the biggest letters
    const goal=text.length/n,lines=[''];
    for(const k of words){const l=lines.at(-1);if(l&&lines.length<n&&l.length+k.length/2>goal)lines.push(k);else lines[lines.length-1]=l?l+' '+k:k}
    const size=Math.min(w/(Math.max(...lines.map(l=>l.length))*.56),h/(lines.length*1.05),17);
    if(size>best.size)best={size,lines};
  }
  const{size,lines}=best,top=y-(lines.length-1)*size*.525+size*.34;
  return`<text class="say" text-anchor="middle" font-size="${size.toFixed(1)}" fill="${ink}" stroke="${behind}" stroke-width="${(size*.3).toFixed(1)}">${lines.map((l,i)=>`<tspan x="${x}" y="${(top+i*size*1.05).toFixed(1)}">${xml(l)}</tspan>`).join('')}</text>`;
}

// ---- more kinds, built from shared shapes ----
const TEE='60 24 Q48 24 44 12 L30 17 L8 38 L21 54 L33 45 Q34 80 30 112 Q45 116 60 116',TANK='60 30 Q48 28 46 11 L35 11 Q38 30 30 42 Q33 80 30 114 Q45 118 60 118',
  FULL='60 22 Q48 22 44 12 L30 17 Q18 30 9 74 L23 78 L34 50 Q33 84 28 118 L53 120 Q57 100 60 90',ALINE='60 24 Q48 24 44 12 L30 17 Q16 32 8 84 L23 89 L34 54 Q32 88 24 114 Q42 120 60 120',
  GOWN='60 24 Q48 24 44 12 L31 16 Q19 30 10 74 L23 78 L36 46 L38 56 Q28 90 14 112 Q38 122 60 121',SKIRTED='60 24 Q48 24 44 12 L32 15 L17 32 L28 43 L37 38 L38 54 Q28 88 12 110 Q36 121 60 120';
const lapels=mir(t('M60 27Q48 24 44 12L37 15Q40 32 52 37Z')),shortCuffs=mir(i('M12 34L25 50')),snaps=mir(i('M33 91Q45 99 51 112'))+dot(53,111)+dot(60,112)+dot(67,111),
  wrists=mir(t('M10 78L24 82L22 92L8 88Z')),wristsB=mir(t('M10 68L25 72L23 78L9 74Z')),ankles=mir(t('M29 110L54 112L53 120L28 118Z')),hem=t('M32 104Q60 110 88 104L89 114Q60 121 31 114Z'),
  band=t('M32 14L88 14L89 24Q60 28 31 24Z'),tie=i('M57 28L52 42')+i('M62 28L66 41'),low='M46 11Q49 29 60 29Q71 29 74 11',
  hood=(c='t')=>`<path class="${c}" d="M36 18Q34 -4 60 -4Q86 -4 84 18Q74 32 60 32Q46 32 36 18Z"/>`,folds=mir(i('M44 66Q40 90 32 108')+i('M53 67Q52 90 48 112')),
  buttons=(...y)=>y.map(v=>dot(60,v)).join(''),quilt=(...y)=>y.map(v=>i(`M33 ${v}Q60 ${v+6} 87 ${v}`)).join(''),
  bow=(x,y,s=1)=>t(`M${x} ${y}L${x-10*s} ${y-6*s}Q${x-12*s} ${y} ${x-10*s} ${y+6*s}ZM${x} ${y}L${x+10*s} ${y-6*s}Q${x+12*s} ${y} ${x+10*s} ${y+6*s}Z`)+dot(x,y,2.6*s);
const tulle='M37 58Q60 64 83 58Q106 80 110 94Q102 92 97 101Q88 94 80 103Q70 96 60 105Q50 96 40 103Q32 94 23 101Q18 92 10 94Q14 80 37 58Z';
const sole=t('M12 82L94 82Q96 94 88 94L18 94Q10 94 12 82Z');
Object.assign(G,{
  tankonesie:{b:sym('60 30 Q49 28 46 11 L35 11 Q38 30 31 42 Q34 70 29 90 Q43 96 49 116 L60 117'),d:i(low)+mir(i('M39 12Q42 32 34 44'))+snaps},
  wraponesie:{b:G.onesie.b,d:i('M44 13Q52 42 87 60')+i('M76 13Q73 27 64 36')+dot(83,54)+dot(84,64)+shortCuffs+snaps},
  collaronesie:{b:G.onesie.b,d:lapels+i('M60 27L60 58')+buttons(38,47,56)+shortCuffs+snaps},
  bubble:{b:sym('60 30 Q49 28 46 11 L35 11 Q38 30 32 42 Q10 74 26 102 Q36 110 48 106 Q54 100 60 99'),d:i(low)+i('M32 44Q60 52 88 44')+mir(i('M42 50Q32 72 36 94')+i('M52 52Q48 74 50 94')+t('M23 96Q36 106 50 100L48 107Q36 112 26 103Z'))},
  coverall:{b:sym(FULL),d:collar+buttons(38,50,62,74)+mir(i('M11 67L25 71')+i('M29 110L54 112')+i('M38 58L50 59L49 70Q43 72 38 69Z'))},
  knitromper:{b:sym(FULL),d:wristsB+ankles+t('M44 12Q49 22 60 22Q71 22 76 12L81 15Q75 31 60 31Q45 31 39 15Z')+mir(i('M50 38Q45 44 50 50Q55 56 50 62Q45 68 50 74Q55 80 50 86')+i('M41 40L40 88'))},
  shortalls:{b:sym('60 32 L42 32 Q42 52 28 58 Q28 80 20 102 L53 108 Q57 94 60 86'),back:G.overalls.back,d:i('M48 42L72 42L71 54Q60 60 49 54Z')+i('M29 62Q60 70 91 62')+mir(dot(46,37,2.6)+t('M22 93L54 99L53 108L20 102Z')+i('M33 74Q42 78 43 67'))},
  tutuonesie:{b:sym('60 24 Q48 24 44 12 L30 17 L10 36 L21 51 L33 43 L36 64 Q44 84 50 110 L60 111'),d:collar+shortCuffs+t(tulle)+mir(i('M44 64Q34 80 30 94')+i('M54 66Q51 82 50 96'))+bow(60,61,.9)},
  rashguard:{b:sym('60 20 Q50 18 46 7 L38 10 Q38 14 30 17 Q18 30 8 84 L22 88 L34 50 Q34 78 27 106 L54 111 Q57 100 60 94'),d:i('M46 8Q60 16 74 8')+i('M44 13Q60 24 76 13')+i('M60 20L60 70')+mir(t('M34 50L42 52Q43 80 38 108L27 106Q34 78 34 50Z')+i('M10 76L24 80'))},
  suit:{b:sym(FULL),d:'<path class="o" fill="#fdfcf7" d="M44 12Q52 22 60 22Q68 22 76 12L60 58Z"/>'+mir(t('M44 12L60 58L53 54L36 27L38 14Z')+i('M29 110L54 112')+i('M11 67L25 71'))+bow(60,28,.9)+buttons(66,76)},
  bearsuit:{b:G.snowsuit.b,back:'<circle class="t" cx="39" cy="-1" r="8"/><circle class="t" cx="81" cy="-1" r="8"/><path class="f" d="M36 20Q32 -6 60 -6Q88 -6 84 20Q74 32 60 32Q46 32 36 20Z"/>',d:t('M60 42Q80 42 80 62Q80 84 60 84Q40 84 40 62Q40 42 60 42Z')+i('M60 24L60 94')+mir(t('M24 108Q38 114 55 109L53 122L34 122Q22 122 24 108Z')+t('M4 74Q6 64 9 62Q18 68 27 66L22 78Q10 82 4 74Z'))},
  longdress:{b:sym(GOWN),d:collar+i('M38 56Q60 63 82 56')+folds+wristsB},
  pinafore:{b:sym('60 36 L45 36 L43 11 L32 11 L33 40 L37 58 Q26 90 14 112 Q38 122 60 121'),d:t('M37 56Q60 63 83 56L84 64Q60 71 36 64Z')+mir(dot(38,18)+i('M30 82L47 85L45 100Q35 101 26 96Z'))},
  ruffledress:{b:sym(SKIRTED),d:collar+t('M38 54Q60 61 82 54Q86 66 91 76Q84 74 80 82Q74 76 67 84Q60 77 53 84Q46 76 40 82Q36 74 29 76Q34 66 38 54Z')+mir(i('M26 88Q40 96 60 97')+i('M36 96L32 112')+i('M49 98L47 116')+t('M17 32L28 43L33 40L21 27Z'))},
  sundress:{b:sym('60 36 Q50 28 41 34 L39 8 L33 8 L34 42 L38 54 Q26 88 10 110 Q36 121 60 120'),d:t('M38 52Q60 59 82 52L83 60Q60 67 37 60Z')+folds+bow(60,58,1.2)},
  partydress:{b:sym(SKIRTED),d:collar+t('M38 54Q60 61 82 54Q92 84 110 104Q100 104 94 113Q84 107 76 116Q68 109 60 118Q52 109 44 116Q36 107 26 113Q20 104 10 104Q28 84 38 54Z')+folds+mir(t('M32 15Q14 18 16 34Q24 46 37 38Q40 24 32 15Z'))+bow(60,57,1.3)},
  sweaterdress:{b:sym('60 24 Q48 24 44 12 L31 16 Q19 30 10 74 L23 78 L36 46 Q36 80 28 112 Q44 119 60 119'),d:wristsB+t('M29 104Q60 113 91 104L92 112Q60 122 28 112Z')+t('M43 4Q60 0 77 4L78 18Q60 30 42 18Z')+mir(i('M50 38Q45 46 50 54Q55 62 50 70Q45 78 50 86Q55 94 50 102'))},
  tank:{b:sym(TANK),d:i(low)+mir(i('M39 12Q42 32 34 44'))+i('M31 107Q60 113 89 107')},
  polo:{b:sym(TEE),d:lapels+i('M55 32L55 56L65 56L65 32')+buttons(42,51)+mir(t('M8 38L21 54L26 50L12 34Z'))+i('M31 106Q60 112 89 106')},
  buttonup:{b:sym(TEE),d:lapels+i('M60 27L60 116')+buttons(44,60,76,92)+i('M69 52L83 52L82 64L76 68L70 64Z')+shortCuffs},
  cardigan:{b:sym(sleeves),d:t('M44 12L39 14Q48 38 55 48L55 118L65 118L65 48Q72 38 81 14L76 12Q70 32 60 42Q50 32 44 12Z')+buttons(58,74,90,106)+wrists+mir(i('M36 84L50 86L49 102L35 101Z'))},
  sweatshirt:{b:sym(sleeves),d:wrists+hem+t('M44 12Q49 24 60 24Q71 24 76 12L80 14Q75 30 60 30Q45 30 40 14Z')+i('M54 32L60 41L66 32')},
  turtleneck:{b:sym(sleeves),d:wrists+t('M44 2Q60 -2 76 2L78 17Q60 29 42 17Z')+i('M43 9Q60 17 77 9')+i('M32 108Q60 113 88 108')},
  wraptop:{b:sym(sleeves),d:i('M44 13Q52 48 88 78')+i('M76 13Q73 30 63 42')+bow(85,79,.8)+i('M84 83L80 98')+i('M87 83L90 97')+wrists},
  ruffletop:{b:sym('60 30 Q48 28 46 11 L35 11 Q38 30 31 42 Q33 66 31 88 L60 92'),d:i(low)+mir(t('M35 11Q14 20 17 40Q25 34 30 43Q38 32 38 20Z'))+t('M31 82Q60 92 89 82L101 108Q92 104 86 113Q78 105 69 115Q60 107 51 115Q42 105 34 113Q28 104 19 108Z')},
  raglan:{b:sym(sleeves),d:mir(t('M44 12L30 17Q18 30 8 88L22 92L34 52Q42 32 44 12Z'))+t('M44 12Q49 24 60 24Q71 24 76 12L79 13Q74 29 60 29Q46 29 41 13Z')+i('M32 108Q60 113 88 108')},
  henley:{b:sym(sleeves),d:t('M44 12Q49 24 60 24Q71 24 76 12L79 13Q74 29 60 29Q46 29 41 13Z')+t('M55 28L65 28L65 58L55 58Z')+`<g style="--t:#fdfcf7">${buttons(36,44,52)}</g>`+mir(i('M10 80L24 84'))+i('M32 108Q60 113 88 108')},
  sweatervest:{b:sym('60 44 L46 12 L34 13 Q37 30 30 42 Q33 80 30 112 Q45 117 60 117'),d:mir(t('M60 44L46 12L40 12L60 55Z')+t('M34 13Q37 30 30 42L35 44Q42 30 39 13Z')+i('M60 64L48 76L60 88'))+hem},
  jersey:{b:sym(TEE),d:t('M44 12L60 32L76 12L81 14L60 41L39 14Z')+mir(t('M8 38L21 54L27 49L13 33Z')+i('M35 56L37 112'))},
  jeans:{b:G.pants.b,d:i('M31 24Q60 28 89 24')+dot(60,20,2.400)+i('M60 26L60 54')+i('M66 27Q67 40 60 44')+mir(i('M31 42Q41 42 42 27')+i('M24 106L51 109')+i('M24 110L51 113')+i('M30 74Q36 77 43 75'))},
  joggers:{b:sym('60 14 L31 14 Q22 52 31 104 L33 119 L49 119 L51 104 Q57 74 60 54'),d:band+tie+mir(t('M31 104L51 104L49 119L33 119Z')+i('M29 44Q40 42 42 27'))},
  bloomers:{b:sym('60 26 L35 26 Q8 54 23 82 Q36 92 50 85 Q55 78 60 76'),d:t('M35 26L85 26L87 35Q60 39 33 35Z')+mir(t('M20 76Q36 88 51 80L50 87Q36 94 23 84Z')+i('M44 38Q34 56 34 76')+i('M54 39Q49 56 48 74'))+bow(60,31,.7)},
  diapercover:{b:sym('60 34 L27 34 Q24 50 27 60 Q46 66 52 92 L60 93'),d:t('M27 34L93 34L94 43Q60 48 26 43Z')+mir(i('M28 55Q47 62 56 90')+dot(36,39)+dot(46,40))},
  tights:{b:sym('60 8 L37 8 Q30 46 36 100 Q26 108 29 117 Q40 121 52 116 Q57 70 60 46'),d:t('M37 8L83 8L84 17Q60 21 36 17Z')+mir(t('M29 109Q34 104 36 110Q35 118 33 119Q26 118 29 109Z')+i('M36 100Q44 104 52 101'))},
  swimtrunks:{b:sym('60 20 L31 20 Q26 56 17 90 L51 98 Q57 80 60 66'),d:t('M31 20L89 20L90 30Q60 34 30 30Z')+mir(t('M30 31L37 32Q34 62 27 92L17 90Q26 56 30 31Z'))+i('M57 34L51 50')+i('M62 34L67 49')},
  tutu:{b:'M36 30L84 30Q112 62 112 80Q102 78 97 88Q88 80 80 90Q70 82 60 92Q50 82 40 90Q32 80 23 88Q18 78 8 80Q8 62 36 30Z',back:t('M36 34L84 34Q116 74 114 94Q104 92 98 102Q88 94 80 104Q70 96 60 106Q50 96 40 104Q32 94 22 102Q16 92 6 94Q4 74 36 34Z'),d:t('M36 26L84 26L86 35Q60 40 34 35Z')+mir(i('M42 38Q28 58 24 76')+i('M52 40Q44 60 42 80'))},
  cargo:{b:G.pants.b,d:band+tie+i('M60 42L60 54')+mir(t('M25 64L41 66L39 84L23 82Z')+i('M25 71L40 73')+i('M24 107L51 110')+i('M30 40Q39 40 40 27'))},
  footedpants:{b:sym('60 14 L32 14 Q27 60 29 102 Q18 111 22 120 Q38 126 53 119 Q57 76 60 54'),d:band+mir(t('M29 102Q18 111 22 120Q38 126 53 119L54 107Q42 110 29 102Z'))+i('M60 28L60 54')},
  flares:{b:sym('60 14 L37 14 Q31 48 37 76 Q32 102 19 117 L53 121 Q57 90 60 50'),d:t('M37 14L83 14L84 22Q60 26 36 22Z')+mir(i('M23 110L53 114')+i('M44 82Q42 100 36 112'))},
  swimdiaper:{b:sym('60 32 L27 32 Q24 50 27 60 Q46 66 52 92 L60 93'),d:t('M27 32L93 32L94 40Q60 45 26 40Z')+t('M27 50Q35 57 42 51Q51 58 60 52Q69 58 78 51Q85 57 93 50L93 58Q86 65 78 60Q69 67 60 61Q51 67 42 60Q34 65 27 58Z')+mir(i('M30 62Q47 68 55 90'))},
  puffer:{b:sym(sleeves),d:quilt(52,68,84,100)+mir(i('M17 48Q24 56 32 54')+i('M13 64Q20 71 28 69')+i('M10 78Q17 85 24 83'))+t('M43 10Q60 2 77 10L79 22Q60 33 41 22Z')+i('M60 6L60 118')},
  raincoat:{b:sym(ALINE),back:hood(),d:i('M44 13Q49 31 60 31Q71 31 76 13')+i('M56 32L56 119')+i('M64 32L64 119')+buttons(44,62,80,98)+mir(t('M29 84L46 87L45 102L27 99Z')+i('M10 76L25 81'))},
  denimjacket:{b:sym(sleeves),d:lapels+i('M60 27L60 118')+buttons(44,60,76,92,108)+mir(i('M36 46L58 48')+i('M39 48L54 50L53 62L46 66L39 61Z')+i('M31 104Q46 108 60 108')+i('M42 68L40 104')+i('M10 80L24 84'))},
  coat:{b:sym(ALINE),d:lapels+i('M60 27L60 120')+[50,68,86].map(y=>t(`M49 ${y}L71 ${y}L71 ${y+5}L49 ${y+5}Z`)).join('')+mir(i('M29 94L44 97')+t('M10 74L25 79L23 89L8 84Z'))},
  puffervest:{b:sym('60 24 Q48 22 44 12 L32 15 Q38 32 29 45 Q32 82 29 113 Q45 118 60 118'),d:quilt(50,66,82,98)+t('M43 10Q60 2 77 10L79 22Q60 33 41 22Z')+i('M60 6L60 118')+mir(i('M37 15Q43 34 34 47'))},
  poncho:{b:sym('60 24 Q49 24 46 13 Q28 24 6 86 Q32 104 60 114'),back:hood(),d:i('M46 13Q50 30 60 30Q70 30 74 13')+mir(t('M13 70Q36 86 60 94L60 104Q32 94 9 79Z')+i('M14 92L12 99')+i('M25 98L23 106')+i('M37 104L36 112')+i('M49 110L48 118'))},
  bunting:{b:sym('60 22 Q48 22 42 14 L28 20 Q14 34 6 68 Q13 76 24 72 L32 55 Q20 88 22 108 Q30 125 60 125'),back:hood(),d:i('M60 24Q62 76 44 122')+i('M32 54Q46 60 60 56')+i('M62 56Q76 60 88 54')+i('M26 76Q40 83 57 78')+i('M59 78Q78 83 94 76')+i('M22 98Q36 105 52 100')+i('M54 100Q78 106 98 98')+mir(i('M10 56Q18 64 28 60'))},
  twopiecepj:{b:sym('60 15 Q50 15 47 6 L35 10 Q24 24 16 58 L28 62 L38 38 Q38 54 36 69 Q48 72 60 72')+sym('60 77 L37 77 Q32 100 30 123 L52 125 Q57 110 60 98'),d:i('M47 7Q51 20 60 20Q69 20 73 7')+buttons(30,42,54,65)+t('M37 77L83 77L84 84Q60 87 36 84Z')+mir(t('M18 51L30 55L28 62L16 58Z')+t('M31 116L52 118L52 125L30 123Z'))},
  shortpj:{b:sym('60 18 Q50 18 47 9 L34 14 L15 33 L27 47 L37 39 L36 72 Q48 75 60 75')+sym('60 80 L36 80 Q32 98 25 112 L53 117 Q57 108 60 102'),d:i('M47 10Q51 23 60 23Q69 23 73 10')+buttons(34,46,58,69)+t('M36 80L84 80L85 87Q60 90 35 87Z')+mir(i('M19 30L31 44')+i('M28 106L54 111'))},
  footlesspj:{b:sym(FULL),d:collar+i('M60 29Q58 62 48 92Q44 106 42 118')+wristsB+ankles+dot(60,35)},
  gown:{b:sym('60 24 Q48 24 44 12 L31 16 Q19 30 9 72 L23 76 L35 48 Q36 84 24 108 Q42 114 60 114'),d:collar+buttons(36,46,56)+mir(t('M11 64Q4 74 10 80Q18 84 23 76L25 69Z')+i('M44 84Q42 98 38 108')+i('M53 88L51 110'))+t('M24 104Q60 117 96 104L92 115Q60 126 28 115Z')},
  swaddle:{b:'M60 4Q94 8 96 46Q92 100 60 126Q28 100 24 46Q26 8 60 4Z',d:t('M60 14Q78 16 78 32Q76 46 60 48Q44 46 42 32Q42 16 60 14Z')+i('M30 30Q52 74 92 66')+i('M90 30Q72 76 34 88')+i('M40 98Q62 100 78 92')},
  robe:{b:sym('60 24 Q48 24 44 12 L30 17 Q17 30 8 78 L23 83 L34 52 Q33 88 25 117 Q42 123 60 123'),d:t('M44 12L37 15Q42 44 57 68L60 62Q50 40 50 22Z')+t('M76 12L83 15Q78 46 57 72L52 68Q68 44 70 22Z')+i('M58 72L60 123')+t('M33 64Q60 72 87 64L87 73Q60 81 33 73Z')+t('M56 72L64 72L68 98L61 99Z')+wristsB+i('M70 88L85 86L87 102L72 104Z')},
  blanket:{b:'M18 20Q60 16 102 20Q105 62 102 106Q60 110 18 106Q15 62 18 20Z',d:i('M24 26Q60 22 96 26Q99 62 96 100Q60 104 24 100Q21 62 24 26Z')+t('M102 106Q84 108 72 107Q74 88 102 76Q104 90 102 106Z')},
  booties:{b:'M30 26L60 26Q57 48 62 57Q86 60 88 78Q88 94 70 94L36 94Q18 90 30 26Z',pair:[10,-14],d:t('M26 20L64 20L62 40L28 40Z')+i('M28 82Q58 90 87 82')+bow(45,49,.9)},
  maryjanes:{b:'M16 44Q20 62 36 64Q46 64 56 60Q90 58 93 78L93 86L16 86Q10 64 16 44Z',pair:[10,-26],d:t('M14 84L95 84L94 92L15 92Z')+t('M30 62Q32 42 44 40Q56 44 60 60L52 62Q48 50 43 49Q38 52 38 64Z')+dot(56,58)},
  hightops:{b:'M20 14L54 14Q54 42 62 52Q92 54 93 74L93 84L17 84Q22 48 20 14Z',pair:[9,-14],d:sole+dot(34,40,7)+i('M47 24L56 21')+i('M49 33L58 30')+i('M52 42L61 38')+i('M58 50L66 45')+t('M93 74L93 84L76 84Q76 66 84 60Q92 64 93 74Z')},
  slippers:{b:'M14 60Q16 52 30 56Q46 42 70 50Q96 58 92 82L16 84Q8 70 14 60Z',pair:[10,-28],d:t('M12 60Q10 52 20 52Q24 46 32 50Q40 44 46 50Q54 52 50 60Q48 66 40 64Q34 70 26 65Q16 68 12 60Z')+t('M12 80L95 80L93 89L14 89Z')},
  kneesocks:{b:'M35 0L60 0Q57 44 62 64Q72 78 84 84Q96 94 84 106Q66 112 50 96Q33 80 37 56Z',pair:[-16,8],d:t('M35 0L60 0L59 9L35 9Z')+t('M36 15L59 15L59 21L36 21Z')+t('M84 84Q96 94 84 106Q78 108 73 107Q72 92 82 83Z')},
  anklesocks:{b:'M32 44L60 44Q60 54 64 60Q76 69 86 73Q98 84 86 96Q66 102 48 88Q32 76 32 44Z',pair:[-10,-22],d:t('M28 38Q33 34 38 38Q46 33 52 38Q58 34 64 38L62 50Q56 55 51 50Q45 56 39 50Q34 54 29 50Z')+i('M34 66Q46 66 50 80')},
  legwarmers:{b:'M24 14L54 14Q49 60 55 106L24 106Q30 60 24 14Z',pair:[42,0],d:t('M22 10L56 10L54 24L25 24Z')+t('M25 96L54 96L57 110L22 110Z')+i('M35 28Q37 60 34 92')+i('M44 28Q42 60 45 92')},
  rainboots:{b:'M24 10L60 10Q57 46 60 58Q86 62 88 84L88 92L22 92Q27 54 24 10Z',pair:[12,-12],d:t('M23 10L61 10L60 18L24 18Z')+t('M20 88L90 88L89 98L21 98Z')+i('M52 24Q50 44 52 58')+t('M26 66Q40 70 58 62L60 69Q42 77 25 73Z')},
  moccasins:{b:'M14 58Q22 62 32 50Q50 44 66 52Q94 58 92 84L16 84Q10 70 14 58Z',pair:[10,-27],d:t('M28 50Q44 42 62 50L70 68L62 63L57 71L50 64L44 72L39 64L32 69Z')+i('M16 78L92 78')},
  cap:{b:'M20 74Q20 32 56 32Q92 32 92 74Q56 82 20 74Z',d:i('M56 32Q54 54 56 78')+i('M44 34Q32 52 34 77')+i('M68 34Q80 52 78 77')+t('M50 76Q86 62 118 84Q118 92 108 91Q78 84 52 86Z')+dot(56,31,3.500)},
  buckethat:{b:'M34 36Q60 28 86 36L94 68Q60 78 26 68Z',d:i('M34 38Q60 46 86 38')+t('M26 66Q60 77 94 66L110 88Q104 100 60 100Q16 100 10 88Z')+i('M20 82Q60 94 100 82')},
  bonnet:{b:'M26 80Q12 26 60 24Q108 26 94 80Q78 66 60 66Q42 66 26 80Z',d:t('M26 80Q20 78 20 70Q28 72 30 64Q38 68 42 58Q50 64 60 56Q70 64 78 58Q82 68 90 64Q92 72 100 70Q100 78 94 80Q78 68 60 68Q42 68 26 80Z')+i('M28 80Q36 98 50 104')+i('M92 80Q84 98 70 104')+bow(60,105,1.1)+mir(i('M44 30Q34 44 34 62'))},
  knothat:{b:'M24 82Q22 34 60 34Q98 34 96 82Z',d:t('M56 37Q34 24 30 6Q48 6 60 34Q72 6 90 6Q86 24 64 37Q60 40 56 37Z')+t('M22 76Q60 86 98 76L98 92Q60 102 22 92Z')},
  earflap:{b:'M22 66Q20 28 60 28Q100 28 98 66L102 92Q92 106 82 84Q60 74 38 84Q28 106 18 92Z',d:'<circle class="t" cx="60" cy="22" r="11"/>'+t('M21 62Q60 50 99 62L100 76Q60 64 20 76Z')+i('M24 98L22 120')+i('M96 98L98 120')+dot(22,121,3)+dot(98,121,3)},
  headband:{b:'M12 74Q60 48 108 74L106 88Q60 62 14 88Z',d:t('M60 62Q34 30 22 42Q18 60 24 80Q38 86 60 66Q82 86 96 80Q102 60 98 42Q86 30 60 62Z')+t('M52 54Q60 50 68 54L69 74Q60 78 51 74Z')+i('M34 52Q44 56 51 62')+i('M86 52Q76 56 69 62')},
  hairbow:{b:'M60 58Q28 22 12 38Q8 58 14 80Q30 90 52 68L36 108L50 102L60 72L70 102L84 108L68 68Q90 90 106 80Q112 58 108 38Q92 22 60 58Z',d:t('M51 52Q60 47 69 52L70 72Q60 77 50 72Z')+i('M26 48Q40 54 50 60')+i('M94 48Q80 54 70 60')},
  bandana:{b:'M20 32Q60 54 100 32Q108 42 98 52Q84 88 60 108Q36 88 22 52Q12 42 20 32Z',d:i('M26 46Q60 70 94 46')+i('M34 58Q60 76 86 58')+t('M20 32Q12 42 22 52L30 40ZM100 32Q108 42 98 52L90 40Z')},
  scarf:{b:'M26 22Q60 42 94 22Q102 36 92 46Q84 54 74 54L80 114L56 114L54 56Q38 56 28 46Q18 36 26 22Z',d:t('M55 92L77 92L79 104L56 104Z')+i('M30 34Q60 54 90 34')+i('M54 56Q64 58 74 54')+[59,64,69,74].map(x=>i(`M${x} 115L${x} 122`)).join('')},
  bowtie:{b:'M60 58Q32 34 20 42Q16 62 20 84Q32 92 60 68Q88 92 100 84Q104 62 100 42Q88 34 60 58Z',back:i('M2 58Q60 44 118 58')+i('M2 66Q60 54 118 66'),d:t('M51 54Q60 50 69 54L69 73Q60 77 51 73Z')},
  washcloth:{b:'M28 32Q60 29 92 32Q94 64 92 96Q60 99 28 96Q26 64 28 32Z',d:i('M34 38Q60 36 86 38Q88 64 86 90Q60 92 34 90Q32 64 34 38Z')+t('M78 96Q80 84 92 82L92 96Z')},
  burpcloth:{b:'M36 14Q60 11 84 14Q86 64 84 114Q60 117 36 114Q34 64 36 14Z',d:t('M36 14Q60 11 84 14L84.500 30Q60 27 35.500 30Z')+t('M35.500 98Q60 101 84.500 98L84 114Q60 117 36 114Z')+i('M41 34L41 94')+i('M79 34L79 94')},
  towel:{b:'M60 12L108 58Q112 90 104 112Q60 118 16 112Q8 90 12 58Z',d:t('M60 12L86 37Q60 52 34 37Z')+i('M34 37Q60 52 86 37')+i('M18 104Q60 110 102 104')+'<circle class="t" cx="48" cy="12" r="6"/><circle class="t" cx="72" cy="12" r="6"/>'},
  sunglasses:{b:'M8 50Q32 44 54 52Q56 82 34 84Q10 84 8 50ZM112 50Q88 44 66 52Q64 82 86 84Q110 84 112 50Z',back:t('M2 48L10 48L12 60L4 58ZM118 48L110 48L108 60L116 58Z'),d:i('M54 56Q60 50 66 56')+i('M20 58L30 72')+i('M78 58L88 72')},
});
const HANG={bottoms:['pants','leggings','shorts','skirt','jeans','joggers','bloomers','diapercover','tights','swimtrunks','tutu','cargo','footedpants','flares','swimdiaper']};
// where the clothespins go for things that do not sit on a hanger
const PEG={socks:[[47,8]],shoes:[[49,8]],sandals:[[42,12],[80,16]],boots:[[46,0]],sunhat:[[60,18]],beanie:[[60,6]],mittens:[[35,16],[89,26]],bib:[[46,2]],swaddle:[[60,4]],blanket:[[30,18],[90,18]],booties:[[54,4]],maryjanes:[[28,18]],hightops:[[46,-2]],slippers:[[46,24]],kneesocks:[[44,0]],anklesocks:[[34,18]],legwarmers:[[39,8],[82,8]],rainboots:[[56,-2]],moccasins:[[46,20]],cap:[[56,30]],buckethat:[[60,30]],bonnet:[[60,24]],knothat:[[60,30]],earflap:[[60,10]],headband:[[22,70],[98,70]],hairbow:[[20,34],[100,34]],bandana:[[26,34],[94,34]],scarf:[[34,26],[86,26]],bowtie:[[14,54],[106,54]],sunglasses:[[20,46],[100,46]],washcloth:[[36,30],[84,30]],burpcloth:[[60,14]],towel:[[60,8]]};
let uid=0;
const P={ // tile size, drawing. a = main color is the background, b = second color
  1:[14,b=>`<rect y="4" width="14" height="6" fill="${b}"/>`],
  2:[12,b=>`<rect x="3" width="5" height="12" fill="${b}"/>`],
  3:[16,b=>`<circle cx="4" cy="4" r="2.7" fill="${b}"/><circle cx="12" cy="12" r="2.7" fill="${b}"/>`],
  4:[14,b=>`<rect width="7" height="14" fill="${b}" opacity=".5"/><rect width="14" height="7" fill="${b}" opacity=".5"/>`],
  5:[24,b=>`<path fill="${b}" d="M7 1l1.8 3.8 4.2.5-3.100 2.900.8 4.100L7 10.300 3.300 12.300l.8-4.100L1 5.300l4.200-.5zM19 14l1.300 2.700 3 .4-2.200 2 .6 3L19 20.700l-2.700 1.400.6-3-2.200-2 3-.4z"/>`],
  6:[22,b=>`<path fill="${b}" d="M6 11Q-1 5 2.500 2Q5 .5 6 3.500Q7 .5 9.500 2Q13 5 6 11ZM17 21Q10 15 13.500 12Q16 10.500 17 13.500Q18 10.500 20.500 12Q24 15 17 21Z"/>`],
  7:[26,(b,c)=>[[7,7],[20,20]].map(([x,y])=>[0,72,144,216,288].map(r=>`<ellipse cx="${x}" cy="${y-3.6}" rx="2.3" ry="3.200" fill="${b}" transform="rotate(${r} ${x} ${y})"/>`).join('')+`<circle cx="${x}" cy="${y}" r="1.900" fill="${c}"/>`).join('')],
  8:[24,b=>`<path fill="${b}" d="M2 11Q2 3 11 2Q11 10 2 11ZM22 14Q22 22 13 23Q13 15 22 14Z"/>`],
  9:[32,b=>`<path fill="${b}" d="M3 12Q0 7 5 7Q6 2 10 5Q15 3 14 8Q18 9 15 12ZM19 27Q16 22 21 22Q22 17 26 20Q31 18 30 23Q33 24 31 27Z"/>`],
  10:[34,(b,c)=>['','translate(17 17)'].map(t=>`<g transform="${t}" fill="none" stroke-width="2"><path stroke="${b}" d="M2 12A6.500 6.500 0 0 1 15 12"/><path stroke="${c}" d="M4.500 12A4 4 0 0 1 12.500 12"/></g>`).join('')],
};
const lum=h=>{const n=parseInt(h.slice(1),16);return((n>>16)*.3+((n>>8)&255)*.59+(n&255)*.11)/255};
// opts.hang draws the hanger; opts.label names the picture for screen readers
export function garment(it,opts={}){
  const ty=TYPES[it.type].id,g=G[ty],a=shade(it.c1,it.l1),b=shade(it.c2,it.l2),id='g'+(++uid);
  let fill=a,defs='';
  if(it.pat){
    const m=PATTERNS[it.pat].svg,[s,f]=P[it.pat]||[46,b=>[[1,1],[24,24]].map(([x,y])=>`<g transform="translate(${x} ${y}) scale(.66)" color="${b}" stroke="${b}" stroke-width="1.3">${m}</g>`).join('')],tone=lum(b)>.6?'#4a4163':'#fdfcf7';
    defs=`<defs><pattern id="${id}" width="${s}" height="${s}" patternUnits="userSpaceOnUse"><rect width="${s}" height="${s}" fill="${a}"/>${f(b,tone)}</pattern></defs>`;
    fill=`url(#${id})`;
  }
  const one=`<path d="${g.b}" fill="${fill}" transform="translate(1.800 1.600)"/><path class="i o" d="${g.b}"/>${g.d}`;
  const back=(g.back||'').replace('class="f"',`class="o" fill="${fill}"`);
  const pair=g.pair?`<g transform="translate(${g.pair})">${one}</g>`:'';
  let h='';
  if(opts.hang){
    h=HANG.bottoms.includes(ty)?'<path class="w" d="M60 -4L24 4M60 -4L96 4M22 5L98 5"/><path class="k" d="M60 -4L60 -12Q72 -16 68 -25Q62 -32 54 -25"/>'
      :PEG[ty]?'':'<path class="w" d="M60 2L22 24M60 2L98 24"/><path class="k" d="M60 2L60 -10Q72 -15 68 -24Q62 -31 54 -24"/>';
  }
  const top=opts.hang?(HANG.bottoms.includes(ty)?'<path class="p" d="M36 2h7v17h-7zM77 2h7v17h-7z"/>':PEG[ty]?PEG[ty].map(([x,y])=>`<path class="k" d="M60 -32L${x} ${y-8}"/><path class="p" d="M${x-4} ${y-10}h8v24h-8z"/>`).join(''):''):'';
  return`<svg class="garment" viewBox="${opts.hang?'-4 -34 128 164':'-4 -8 128 138'}" style="--t:${b}" ${opts.label?`role="img" aria-label="${opts.label}"`:'aria-hidden="true"'}>${defs}${h}${back}${pair}${one}${it.text?writing(it.text,ty,shade(it.c3,it.l3),a):''}${top}</svg>`;
}
