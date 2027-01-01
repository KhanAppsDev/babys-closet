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
const xml=s=>s.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
function writing(text,ty,ink,behind){
  const[x,y,w,h]=WORDS[ty],words=text.trim().split(/\s+/);let best={size:0};
  for(let n=1;n<=Math.min(5,words.length);n++){ // try 1 to 5 lines and keep whichever allows the biggest letters
    const goal=text.length/n,lines=[''];
    for(const k of words){const l=lines.at(-1);if(l&&lines.length<n&&l.length+k.length/2>goal)lines.push(k);else lines[lines.length-1]=l?l+' '+k:k}
    const size=Math.min(w/(Math.max(...lines.map(l=>l.length))*.56),h/(lines.length*1.05),17);
    if(size>best.size)best={size,lines};
  }
  const{size,lines}=best,top=y-(lines.length-1)*size*.525+size*.34;
  return`<text class="say" text-anchor="middle" font-size="${size.toFixed(1)}" fill="${ink}" stroke="${behind}" stroke-width="${(size*.3).toFixed(1)}">${lines.map((l,i)=>`<tspan x="${x}" y="${(top+i*size*1.05).toFixed(1)}">${xml(l)}</tspan>`).join('')}</text>`;
}
const HANG={bottoms:['pants','leggings','shorts','skirt']};
// where the clothespins go for things that do not sit on a hanger
const PEG={socks:[[47,8]],shoes:[[49,8]],sandals:[[42,12],[80,16]],boots:[[46,0]],sunhat:[[60,18]],beanie:[[60,6]],mittens:[[35,16],[89,26]],bib:[[46,2]]};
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
