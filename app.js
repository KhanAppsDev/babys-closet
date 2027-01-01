import{TYPES,TYPE_ORDER,GROUPS,COLORS,COLOR_ORDER,SHADES,shade,PATTERNS,PAT_GROUPS,SIZES,SIZE_ORDER,SHOE_ORDER,WEAR,STATES,STATE,WX,MON,weather,season,nowYM,ymLong,ymShort,range,ageText,fitWindow,suits,status,itemName,fitSentence,gaps,sizeForAge}from'./data.js';
import{garment}from'./garments.js';
import{makeCode,readCode,merge}from'./share.js';
import{describe}from'./describe.js';
import{play,scan,collector,canShow}from'./qr.js';

const KEY='babys-closet:v1',VERSION=document.querySelector('meta[name=version]').content;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const app=$('#app'),sheet=$('#sheet');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const cap=s=>s[0].toUpperCase()+s.slice(1);
const plural=(n,w)=>n+' '+w+(n===1?'':'s');
const calm=matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- saved on this phone ---------- */
function load(){try{const d=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(d?.babies)){for(const b of d.babies)for(const i of b.items)if(!i.del){i.l1??=0;i.l2??=0}return d}}catch{}return{babies:[]}}
let db=load();
function save(){try{localStorage.setItem(KEY,JSON.stringify(db));return true}catch{toast('This phone is out of space, so that wasn’t saved.');return false}}
addEventListener('storage',e=>{if(e.key===KEY){db=load();if(!sheet.open)render()}});
const newId=()=>{const A='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';return[...crypto.getRandomValues(new Uint8Array(8))].map(x=>A[x%62]).join('')};
const stamp=(prev=0)=>Math.max(Math.floor(Date.now()/1000),prev+1);

/* ---------- what is on screen ---------- */
let ui={view:'home',baby:null,ym:nowYM(),show:'now',group:'all',mix:'two',allGaps:false,allSend:false};
try{const u=JSON.parse(sessionStorage.getItem(KEY));if(u&&u.day===new Date().toDateString())Object.assign(ui,u)}catch{}
const keepUi=()=>{try{sessionStorage.setItem(KEY,JSON.stringify({...ui,day:new Date().toDateString()}))}catch{}};
const baby=()=>db.babies.find(b=>b.id===ui.baby);
const live=b=>b.items.filter(i=>!i.del);
const hung=b=>live(b).filter(i=>!i.packed);
const monthMin=b=>Math.max(nowYM(),b.born), monthMax=b=>monthMin(b)+24;
const clampYm=b=>ui.ym=Math.min(monthMax(b),Math.max(monthMin(b),ui.ym));

const ICON={
  closet:'<path d="M12 9V7.500a2 2 0 1 0-2-2M12 9 2.500 16.500q-1 1.500 1 2h17q2-.5 1-2z"/>',
  outfit:'<path d="M9 3 4 5.500 2.500 10l3 1V20h13v-9l3-1L20 5.500 15 3q-3 3.500-6 0z"/>',
  ahead:'<path d="M3 5h8M7 12h10M12 19h9"/>',
  tips:'<path d="M9 18h6M10 21h4M8.500 15Q5 12.500 5 9a7 7 0 0 1 14 0q0 3.500-3.500 6z"/>',
  share:'<path d="M12 15V3M8 7l4-4 4 4M5 12v8h14v-8"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',
  down:'<path d="m6 9 6 6 6-6"/>',home:'<path d="M4 11 12 4l8 7M6 10v10h12V10"/>',
  shuffle:'<path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3"/>',
  more:'<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.500"/>',
  edit:'<path d="M4 20l1-5L16 4l4 4L9 19z"/>',
};
const icon=n=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;

/* ---------- small pieces ---------- */
let stopMedia=()=>{}; // turns off the camera or the changing QR code
sheet.addEventListener('close',()=>{stopMedia();stopMedia=()=>{}});
let toastTimer;
function toast(msg,action,fn){
  const t=$('#toast');t.innerHTML=`<span>${esc(msg)}</span>${action?`<button type="button">${esc(action)}</button>`:''}`;t.className='on';
  // a modal sheet hides everything outside it, so the message moves inside while one is open
  (sheet.open?sheet:document.body).append(t);
  if(action)$('button',t).onclick=()=>{t.className='';fn()};
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.className='',action?7000:4000);
}
function openSheet(html,cls=''){document.body.append($('#toast'));sheet.className=cls;sheet.innerHTML=html;if(!sheet.open)sheet.showModal();sheet.scrollTop=0}
function closeSheet(){if($('#toast').parentNode===sheet)document.body.append($('#toast'));if(sheet.open)sheet.close()}
const sheetHead=(title,close='Cancel')=>`<header class="sheet-head"><h2 id="sheet-title" tabindex="-1" autofocus>${title}</h2><button type="button" class="link" data-do="close">${close}</button></header>`;
const radios=(name,opts,val,cls='chips')=>`<div class="${cls}" role="radiogroup" aria-label="${name}">${opts.map(([v,l,x=''])=>`<label><input type="radio" name="${name}" value="${v}" ${String(v)===String(val)?'checked':''}><span ${x}>${l}</span></label>`).join('')}</div>`;

/* ---------- home ---------- */
const ua=navigator.userAgent,isIos=/iPhone|iPad|iPod/.test(ua)||(/Mac/.test(ua)&&navigator.maxTouchPoints>1),isAndroid=/Android/.test(ua);
const installed=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
let installPrompt=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;if(ui.view==='home'&&!sheet.open)render()});
addEventListener('appinstalled',()=>{installPrompt=null;if(ui.view==='home')render()});

function homeView(){
  const s=[[0,7,6,1,3],[10,9,11,10,0],[15,14,2,19],[3,3,17,0,1],[8,12,2,3,7]].map(([type,c1,c2,pat])=>garment({type,c1,c2,pat},{hang:1})).join('');
  const steps=(l)=>`<ol>${l.map(x=>`<li>${x}</li>`).join('')}</ol>`;
  return`<main class="home">
  <h1>Baby’s Closet</h1>
  <p class="sub">See what fits, and when.</p>
  <div class="wardrobe big" id="doors"><div class="crown"></div><div class="inside"><div class="rod"></div><div class="peek">${s}</div></div><i class="door l"></i><i class="door r"></i></div>
  <div class="go">${db.babies.map(b=>`<button type="button" class="btn main" data-do="open" data-id="${b.id}"><b>Open ${esc(b.name)}’s closet</b><small>${cap(ageText(b.born,nowYM()))}</small></button>`).join('')}
    <button type="button" class="btn ${db.babies.length?'':'main'}" data-do="setup"><b>${db.babies.length?'Add another baby':'Start a closet'}</b></button>
    ${db.babies.length?'':`<button type="button" class="link" data-do="receive">Get a closet from my partner</button>`}</div>
  <section class="card promise"><h2>Nothing leaves your phone</h2>
    <p>No account, no tracking, and no database. Your baby’s initials, birth month, and clothes are saved on this phone only, and we never see them.</p>
    <p>The app goes online for one thing: checking if there’s a newer version of itself. A closet is shared only when you show or send its code. The camera is used only to scan one.</p></section>
  ${installed()?'':`<section class="card"><h2>Put it on your home screen</h2>
    <p>Then it opens like any other app, even with no signal.</p>
    ${installPrompt?'<button type="button" class="btn main" data-do="install"><b>Install Baby’s Closet</b></button>':''}
    <details ${isAndroid?'':'open'}><summary>iPhone and iPad</summary>${steps(['Open this page in <b>Safari</b>.','Tap the <b>Share</b> button, the square with an arrow pointing up. If you don’t see it, tap <b>•••</b> first.','Scroll down and tap <b>Add to Home Screen</b>.','Leave <b>Open as Web App</b> on if you see it, then tap <b>Add</b>.'])}
    <p class="note"><b>Do this before you add clothes.</b> An iPhone keeps the home screen app’s closet separate from Safari’s.</p></details>
    <details ${isAndroid?'open':''}><summary>Android</summary>${steps(['Open this page in <b>Chrome</b>.','Tap the <b>⋮</b> menu in the top corner.','Tap <b>Add to Home screen</b>.','Tap <b>Install</b>.'])}</details></section>`}
  <p class="ver"><span>Version ${VERSION}</span> <button type="button" class="link" data-do="check-update">Check for updates</button></p></main>`;
}

/* ---------- baby form ---------- */
const wheel=(name,label,opts,val)=>`<div class="wheel" tabindex="0" role="spinbutton" aria-label="${label}" data-wheel="${name}" data-val="${val}">${opts.map(([v,l])=>`<div data-v="${v}">${l}</div>`).join('')}</div>`;
function babyForm(b){
  const y=Math.floor(nowYM()/12),born=b?.born??nowYM(),by=Math.floor(born/12),years=[];
  for(let k=Math.min(y-5,by);k<=Math.max(y+1,by);k++)years.push([k,k]);
  return`<form id="baby-form" data-id="${b?.id||''}">
  <label class="field"><span>Baby’s initials</span><input name="name" maxlength="30" autocomplete="off" autocapitalize="words" spellcheck="false" required value="${esc(b?.name||'')}"><small>You can type a name instead if you want.</small></label>
  <div class="field"><span>Birth month</span><div class="wheels"><i class="band"></i>${wheel('m','Birth month',MON.map((n,i)=>[i,n]),born%12)}${wheel('y','Birth year',years,by)}</div><small>Still expecting? Pick the due month.</small></div>
  <label class="field"><span>State</span><select name="state" required><option value="">Choose a state</option>${STATES.map(s=>`<option value="${s.code}" ${b?.state===s.code?'selected':''}>${s.name}</option>`).join('')}</select><small>Tells the app how warm or cold each month will be.</small></label>
  ${b?`<div class="field"><span>Size for age</span>${radios('nudge',[[0,'Small'],[1,'Average'],[2,'Big']],b.nudge,'seg')}<small>Small keeps clothes fitting longer. Big moves up sooner.</small></div>`:''}
  <p class="err" role="alert"></p>
  <button class="btn main"><b>${b?'Save':'Open the closet'}</b></button>
  ${b?'<button type="button" class="link danger" data-do="ask-delete-baby">Delete this closet</button>':''}</form>`;
}
function bindWheels(root){
  $$('.wheel',root).forEach(w=>{
    const H=44,rows=[...w.children];
    const mark=i=>{rows.forEach((r,k)=>r.classList.toggle('on',k===i));w.dataset.val=rows[i].dataset.v;w.setAttribute('aria-valuetext',rows[i].textContent);w.setAttribute('aria-valuenow',rows[i].dataset.v)};
    const go=(i,smooth)=>{i=Math.max(0,Math.min(rows.length-1,i));mark(i);w.scrollTo({top:i*H,behavior:smooth&&!calm.matches?'smooth':'instant'})};
    go(rows.findIndex(r=>r.dataset.v===w.dataset.val));
    w.onscroll=()=>mark(Math.max(0,Math.min(rows.length-1,Math.round(w.scrollTop/H))));
    w.onclick=e=>{const i=rows.indexOf(e.target);if(i>=0)go(i,true)};
    w.onkeydown=e=>{const d={ArrowUp:-1,ArrowDown:1}[e.key];if(d){e.preventDefault();go(rows.findIndex(r=>r.dataset.v===w.dataset.val)+d)}};
  });
}
const setupView=()=>`<main class="setup"><button type="button" class="link back" data-do="home">${icon('left')}Back</button><h1>Whose closet is this?</h1>${babyForm()}</main>`;

/* ---------- closet frame ---------- */
const TABS=[['closet','Closet','closet'],['outfit','Outfits','outfit'],['ahead','Ahead','ahead'],['tips','Tips','tips'],['share','Share','share']];
function frame(b,body){
  return`<div class="room"><header class="top"><button type="button" class="icon-btn" data-do="home" aria-label="Home">${icon('home')}</button>
    <button type="button" class="who" data-do="babies"><h1>${esc(b.name)}’s closet</h1>${icon('down')}</button>
    <button type="button" class="icon-btn" data-do="edit-baby" aria-label="Edit ${esc(b.name)}’s details">${icon('more')}</button></header>
    <main class="${ui.view}">${body}</main>
    <nav>${TABS.map(([v,l,i])=>`<button type="button" data-do="tab" data-v="${v}" ${ui.view===v?'aria-current="page"':''}>${icon(i)}<span>${l}</span></button>`).join('')}</nav></div>`;
}
function monthBar(b){
  const lo=monthMin(b),hi=monthMax(b);clampYm(b);
  const col=[];for(let m=lo;m<=hi;m++)col.push(`var(--wx-${weather(b.state,m)})`);
  const n=col.length,stops=col.map((c,i)=>`${c} ${i/n*100}% ${(i+1)/n*100}%`).join(',');
  return`<div class="month"><p id="month-text">${monthText(b)}</p>
    <input type="range" id="month" min="${lo}" max="${hi}" value="${ui.ym}" aria-label="Month" aria-valuetext="${ymLong(ui.ym)}" style="--track:linear-gradient(90deg,${stops})">
    <div class="ends"><span>${ymShort(lo)}</span><span>${ymShort(hi)}</span></div></div>`;
}
const monthText=b=>`<b>${ymLong(ui.ym)}</b> <span>${ageText(b.born,ui.ym)}, ${WX[weather(b.state,ui.ym)]} ${season(ui.ym)} in ${STATE[b.state].name}</span>`;

/* ---------- rail you flip through ---------- */
const tagFor=(b,it)=>{const[a,z]=fitWindow(b,it),s=status(b,it,ui.ym);
  return it.packed?'Packed away':s==='soon'?`Fits from ${ymShort(a)}`:s==='outgrown'?`Outgrown ${ymShort(z+1)}`:s==='weather'?`Not for ${WX[weather(b.state,ui.ym)]} days`:''};
function rail(items,cls='',label='Clothes'){
  return`<div class="rail-box ${cls}"><button type="button" class="nudge" data-do="flip" data-d="-1" aria-label="Previous">${icon('left')}</button>
    <ul class="rail" tabindex="0" aria-label="${label}">${items.map(it=>`<li data-id="${it.id}"><div class="hang">${garment(it,{hang:cls!=='mix',label:esc(itemName(it))})}</div></li>`).join('')}</ul>
    <button type="button" class="nudge r" data-do="flip" data-d="1" aria-label="Next">${icon('right')}</button></div>`;
}
const centered=r=>{const mid=r.scrollLeft+r.clientWidth/2;let best=null,d=1e9;for(const li of r.children){const x=Math.abs(li.offsetLeft+li.offsetWidth/2-mid);if(x<d){d=x;best=li}}return best};
const centerOn=(r,li,smooth)=>li&&r.scrollTo({left:li.offsetLeft+li.offsetWidth/2-r.clientWidth/2,behavior:smooth&&!calm.matches?'smooth':'instant'});
function bindRails(root,onPick,startId){
  $$('.rail',root).forEach(r=>{
    if(!r.children.length)return;
    let cur=null;const pick=()=>{const li=centered(r);if(li===cur)return;cur?.classList.remove('on');cur=li;li.classList.add('on');
      const i=[...r.children].indexOf(li),[p,n]=$$('.nudge',r.parentNode);p.disabled=i===0;n.disabled=i===r.children.length-1;onPick?.(li.dataset.id,r)};
    centerOn(r,$$('li',r).find(l=>l.dataset.id===(startId?.[r.ariaLabel||r.getAttribute('aria-label')]))||r.children[0]);pick();
    r.onscroll=()=>requestAnimationFrame(pick);
    r.onclick=e=>{const li=e.target.closest('li');if(!li)return;li===cur?editItem(li.dataset.id):centerOn(r,li,true)};
    r.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();flip(r,e.key==='ArrowLeft'?-1:1)}else if(e.key==='Enter'&&cur)editItem(cur.dataset.id)};
  });
}
const flip=(r,d)=>{const li=centered(r);centerOn(r,d<0?li.previousElementSibling:li.nextElementSibling,true)};

const SHOW=[['now','Wear now'],['weather','Wrong weather'],['soon','Too big yet'],['outgrown','Outgrown'],['all','Everything']];
let lastPick=null;
function closetBody(b){
  const items=hung(b),n={all:items.length,now:0,weather:0,soon:0,outgrown:0};
  items.forEach(i=>n[status(b,i,ui.ym)]++);
  const vis=items.filter(i=>ui.show==='all'||status(b,i,ui.ym)===ui.show);
  const groups=GROUPS.filter(([g])=>vis.some(i=>TYPES[i.type].group===g));
  if(ui.group!=='all'&&!groups.some(([g])=>g===ui.group))ui.group='all';
  const order=GROUPS.map(g=>g[0]),list=vis.filter(i=>ui.group==='all'||TYPES[i.type].group===ui.group)
    .sort((x,y)=>order.indexOf(TYPES[x.type].group)-order.indexOf(TYPES[y.type].group)||TYPE_ORDER.indexOf(x.type)-TYPE_ORDER.indexOf(y.type)||SIZES[x.size].lo-SIZES[y.size].lo||(x.id<y.id?-1:1));
  const label=SHOW.find(s=>s[0]===ui.show)[1].toLowerCase();
  return`<div class="chips scroll" role="group" aria-label="Which clothes to show">${SHOW.map(([v,l])=>`<button type="button" data-do="show" data-v="${v}" aria-pressed="${ui.show===v}">${l}<b>${n[v]}</b></button>`).join('')}</div>
  <div class="wardrobe"><div class="crown"></div><div class="inside">
    ${groups.length>1?`<div class="labels scroll" role="group" aria-label="Kind of clothes"><button type="button" data-do="group" data-v="all" aria-pressed="${ui.group==='all'}">All</button>${groups.map(([g,l])=>`<button type="button" data-do="group" data-v="${g}" aria-pressed="${ui.group===g}">${l}</button>`).join('')}</div>`:'<div class="labels"></div>'}
    <div class="rod"></div>
    ${list.length?rail(list):`<div class="empty">${items.length?`<p>Nothing under “${label}” for ${ymLong(ui.ym)}.</p>${ui.show==='all'?'':'<button type="button" class="link" data-do="show" data-v="all">Show everything</button>'}`:'<p>The closet is empty.</p><button type="button" class="link" data-do="add">Add the first piece</button>'}</div>`}
  </div></div><div id="picked" aria-live="polite"></div>`;
}
function pickedCard(b,id){
  const it=b.items.find(i=>i.id===id);if(!it)return'';
  const tag=tagFor(b,it),[a,z]=fitWindow(b,it);
  return`<button type="button" class="card picked" data-do="edit-item" data-id="${it.id}"><span><b>${esc(itemName(it))}</b>
    <span>${SIZES[it.size].name}${it.qty>1?', '+it.qty+' of them':''}${it.brand?', '+esc(it.brand):''}</span>
    <span>Fits ${range(a,z)}${tag?` <em>${tag}</em>`:''}</span>${it.notes?`<span class="notes">${esc(it.notes)}</span>`:''}</span>${icon('edit')}</button>`;
}
function bindCloset(b){bindRails($('#closet-body'),id=>{lastPick=id;$('#picked').innerHTML=pickedCard(b,id)},{Clothes:lastPick})}

/* ---------- outfits ---------- */
let mixPick={};
function mixBody(b){
  const ok=hung(b).filter(i=>status(b,i,ui.ym)==='now'),by=(...g)=>ok.filter(i=>g.includes(TYPES[i.type].group)),hats=ok.filter(i=>['sunhat','beanie'].includes(TYPES[i.type].id));
  const rows=[['Hats',hats],...(ui.mix==='two'?[['Tops',[...by('top'),...ok.filter(i=>TYPES[i.type].id.startsWith('onesie'))]],['Bottoms',by('bottom')]]:[['One-pieces',by('one')]]),['Socks and shoes',by('feet')],['Outerwear',by('layer')]];
  const must=ui.mix==='two'?['Tops','Bottoms']:['One-pieces'],show=rows.filter(([l,x])=>x.length||must.includes(l));
  return show.some(([,x])=>x.length)?`<div class="mixer">${show.map(([l,x])=>x.length?rail(x,'mix',l):`<p class="none">No ${l.toLowerCase()} to wear in ${ymLong(ui.ym)}</p>`).join('')}</div>`
    :`<div class="card empty-card"><p>Nothing in the closet fits ${esc(b.name)} and suits the weather in ${ymLong(ui.ym)}.</p><button type="button" class="link" data-do="add">Add clothes</button></div>`;
}
const bindMix=()=>bindRails($('#closet-body'),(id,r)=>mixPick[r.getAttribute('aria-label')]=id,mixPick);
const mixTop=()=>`<div class="mix-top">${radios('mix',[['two','Top and bottom'],['one','One-piece']],ui.mix,'seg')}<button type="button" class="btn small" data-do="shuffle">${icon('shuffle')}<b>Mix it up</b></button></div>`;

/* ---------- ahead ---------- */
function aheadView(b){
  const items=hung(b).filter(i=>fitWindow(b,i)[1]>=nowYM()).sort((x,y)=>fitWindow(b,x)[0]-fitWindow(b,y)[0]||fitWindow(b,x)[1]-fitWindow(b,y)[1]||x.type-y.type);
  if(!items.length)return`<h2 class="page">What’s ahead</h2><div class="card empty-card"><p>Once the closet has clothes that fit now or later, each one shows here as a bar across the months.</p><button type="button" class="link" data-do="add">Add clothes</button></div>`;
  const from=monthMin(b),to=Math.min(from+47,Math.max(from+11,...items.map(i=>fitWindow(b,i)[1]))),ms=[];for(let m=from;m<=to;m++)ms.push(m);
  const key=[...new Set(ms.map(m=>weather(b.state,m)))].sort((a,c)=>'HWCK'.indexOf(a)-'HWCK'.indexOf(c));
  return`<h2 class="page">What’s ahead</h2><p class="key">${key.map(k=>`<span><i style="background:var(--wx-${k})"></i>${cap(WX[k])}</span>`).join('')}<span><i class="bad"></i>Fits, wrong weather</span></p>
  <div class="chart" tabindex="0" role="region" aria-label="When each piece fits" style="--n:${ms.length}"><div class="bands">${ms.map(m=>`<i style="background:var(--wx-${weather(b.state,m)})"></i>`).join('')}</div>
  <div class="row head"><span class="lab"></span>${ms.map((m,i)=>`<span class="mo">${m%12===0||i===0?`<b>${Math.floor(m/12)}</b>`:''}${MON[m%12].slice(0,3)}<small>${m-b.born}m</small></span>`).join('')}</div>
  ${items.map(it=>{const[a,z]=fitWindow(b,it),s=Math.max(a,from),e=Math.min(z,to);if(s>to)return'';const good=[];for(let m=s;m<=e;m++)good.push(suits(it,weather(b.state,m)));
    return`<button type="button" class="row" data-do="edit-item" data-id="${it.id}" aria-label="${esc(itemName(it))}, ${SIZES[it.size].name}, fits ${range(a,z)}"><span class="lab">${garment(it)}<small>${SIZES[it.size].name}</small></span><span class="bar" style="grid-column:${s-from+2}/${e-from+3};--c:${shade(it.c1,it.l1)}">${good.map(g=>`<i class="${g?'':'bad'}"></i>`).join('')}</span></button>`}).join('')}</div>`;
}

/* ---------- tips ---------- */
function tipsView(b){
  const now=nowYM(),items=hung(b),done=items.filter(i=>fitWindow(b,i)[1]<now),sib=db.babies.length>1;
  const wrong=items.filter(i=>{const[a,z]=fitWindow(b,i);if(z<now)return false;for(let m=Math.max(a,now);m<=z;m++)if(suits(i,weather(b.state,m)))return false;return true});
  const packed=live(b).filter(i=>i.packed),g=items.length?gaps(b,items):[],few=ui.allGaps?g:g.slice(0,6);
  const row=(it,text,btn)=>`<li><button type="button" class="thing" data-do="edit-item" data-id="${it.id}">${garment(it)}<span><b>${esc(itemName(it))}</b><span>${text}</span></span></button>${btn}</li>`;
  const wxIn=it=>{const[a,z]=fitWindow(b,it),s=new Set();for(let m=Math.max(a,now);m<=z;m++)s.add(WX[weather(b.state,m)]);return[...s].join(' or ')};
  if(!live(b).length)return`<h2 class="page">Tips</h2><div class="card empty-card"><p>Add some clothes and this page will point out what’s missing, what won’t match the weather, and what to pack away.</p><button type="button" class="link" data-do="add">Add clothes</button></div>`;
  return`<h2 class="page">Tips</h2>
  ${done.length?`<section class="card"><h3>Outgrown, pack away</h3><ul class="things">${done.map(i=>row(i,`${SIZES[i.size].name}, done since ${ymShort(fitWindow(b,i)[1]+1)}`,`<button type="button" class="btn small" data-do="${sib?'hand':'pack'}" data-id="${i.id}"><b>${sib?'Move':'Pack'}</b></button>`)).join('')}</ul>${done.length>1?`<button type="button" class="link" data-do="pack-all">Pack away all ${done.length}</button>`:''}</section>`:''}
  ${wrong.length?`<section class="card"><h3>Wrong season</h3><p>These only fit when the weather doesn’t match. Worth exchanging if you still can.</p><ul class="things">${wrong.map(i=>row(i,`${SIZES[i.size].name} fits ${range(...fitWindow(b,i))}, when it’s ${wxIn(i)}`,'')).join('')}</ul></section>`:''}
  <section class="card"><h3>Gaps to shop for</h3>${g.length?`<p>Over the next 12 months, going by the sizes and weather ahead.</p><ul class="gaps">${few.map(x=>`<li><span><b>${SIZES[x.size].name} ${x.need.name}</b><span>${range(x.from,x.to)}: ${x.have?`only ${x.have}`:'none yet'}, aim for ${x.need.min}</span></span><button type="button" class="btn small" data-do="add" data-type="${TYPES.find(t=>t.id===x.need.add[x.wx]).i}" data-size="${x.size}"><b>Add</b></button></li>`).join('')}</ul>${g.length>few.length?`<button type="button" class="link" data-do="all-gaps">Show ${g.length-few.length} more</button>`:''}`:items.length?'<p>Covered for the next 12 months.</p>':'<p>Everything is packed away.</p>'}</section>
  ${packed.length?`<section class="card"><h3>Packed away</h3><ul class="things">${packed.map(i=>row(i,SIZES[i.size].name,`<button type="button" class="btn small" data-do="unpack" data-id="${i.id}"><b>Put back</b></button>`)).join('')}</ul></section>`:''}`;
}

/* ---------- share ---------- */
let code='',codeFor='',found=null;
const sending=b=>ui.allSend&&db.babies.length>1?db.babies:[b];
function shareView(b){
  const n=sending(b).reduce((s,x)=>s+live(x).length,0);
  return`<h2 class="page">Share</h2>
  <section class="card"><h3>Send</h3><p>${ui.allSend&&db.babies.length>1?'Every closet':esc(b.name)+'’s closet'} has ${plural(n,'item')}. Your partner scans or pastes the code in their app, and both closets are combined.</p>
    ${db.babies.length>1?`<label class="check"><input type="checkbox" id="all-send" ${ui.allSend?'checked':''}><span>Include all ${db.babies.length} closets</span></label>`:''}
 <button type="button" class="btn main" data-do="show-qr" disabled id="show-qr"><b>Show QR code</b><small>When you’re together</small></button>
    <button type="button" class="btn" data-do="send" disabled id="send"><b>${navigator.share?'Send as a message':'Copy the code'}</b><small>When you’re apart</small></button>
    <details><summary>See the code</summary><output class="code" id="code" aria-label="Closet code">Making the code…</output></details>
    <p class="note">Anyone with the code can read the initials or name, birth month, state, and clothes in it.</p></section>
  <section class="card"><h3>Receive</h3>${receiveForm()}</section>`;
}
const receiveForm=()=>`<button type="button" class="btn main" data-do="scan"><b>Scan their QR code</b></button>
  <label class="field"><span>Or paste the message they sent</span><textarea id="paste" rows="4" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="BC1…"></textarea></label>
  <p class="err" id="paste-err" role="alert"></p><div id="found"></div><button type="button" class="btn" data-do="read-code" id="read-code"><b>Check the code</b></button>`;
async function fillCode(b){
  const mark=codeFor=JSON.stringify(sending(b));const c=await makeCode(sending(b));
  if(mark!==codeFor||!$('#code'))return;code=c;$('#code').textContent=c;$('#send').disabled=false;$('#show-qr').disabled=false;
}
function foundCard(){
  const{report}=found;
  return`<div class="found"><b>${found.skipped?'Most of the closet can be read':'Closet found'}</b><ul>${report.map(r=>{
    if(r.isNew)return`<li>${esc(r.name)}: new closet with ${plural(r.added,'item')}</li>`;
    const p=[r.added&&`${r.added} new`,r.changed&&`${r.changed} changed`,r.removed&&`${r.removed} removed`,r.info&&'updated baby details'].filter(Boolean);
    return`<li>${esc(r.name)}: ${p.length?p.join(', '):'nothing new, you’re up to date'}</li>`}).join('')}</ul>
    ${found.skipped?`<p>${plural(found.skipped,'item')} came from a newer version of the app. Close and reopen the app to update, then paste the code again.</p>`:''}
    <button type="button" class="btn main" data-do="import"><b>${report.every(r=>r.isNew)?'Add to this phone':'Combine closets'}</b></button></div>`;
}

/* ---------- add or edit clothes ---------- */
let draft=null,draftNew=true,pane='kind',kindGroup='one',patGroup='basic',colorOf='1';
function editItem(id){const it=baby().items.find(i=>i.id===id);if(it){draft={...it};draftNew=false;itemSheet()}}
function addItem(type,size){
  const b=baby();type??=0;
  draft={type,c1:9,l1:0,c2:0,l2:0,pat:0,size:size??sizeForAge(ui.ym-b.born,b.nudge),qty:1,wear:0,packed:false,brand:'',notes:''};fixSize();draftNew=true;itemSheet();
}
const isFoot=()=>['shoes','sandals','boots'].includes(TYPES[draft.type].id);
function fixSize(){ // shoe sizes only make sense on shoes, so switch to the matching size
  const s=SIZES[draft.size];
  if(isFoot()&&!s.shoe)draft.size=SHOE_ORDER.find(i=>SIZES[i].hi>s.lo)??SHOE_ORDER.at(-1);
  else if(!isFoot()&&s.shoe)draft.size=[2,3,4,5,6,7,8,9].find(i=>SIZES[i].hi>s.lo);
}
const sizeOpts=()=>(isFoot()?[...SHOE_ORDER,...SIZE_ORDER]:SIZE_ORDER).map(i=>[i,SIZES[i].name]);
const PANES=[['kind','Kind'],['size','Size'],['color','Color'],['pattern','Pattern'],['more','More']];
const followDraft=()=>{kindGroup=TYPES[draft.type].group;patGroup=PATTERNS[draft.pat].group};
function itemSheet(){
  pane='kind';colorOf='1';followDraft();
  openSheet(`<form id="item-form">${sheetHead(draftNew?'Add clothes':'Edit')}
  <div class="preview"><div id="prev"></div><p id="prev-text"></p></div>
  <input id="say" autocomplete="off" enterkeyhint="done" aria-label="Describe it" placeholder="Describe it: light blue romper with red trucks">
  <div class="panes" role="group" aria-label="What to choose">${PANES.map(([v,l])=>`<button type="button" data-do="pane" data-v="${v}">${l}</button>`).join('')}</div>
  <div id="pane"></div>
  <footer class="sheet-foot">${draftNew?'<button type="submit" value="more" class="btn"><b>Save, add more</b></button>':''}<button type="submit" value="done" class="btn main"><b>Save</b></button></footer></form>`,'full');
  syncDraft();
}
const subTabs=(what,groups,on)=>`<div class="subs" role="group">${groups.map(([g,l])=>`<button type="button" data-do="${what}" data-v="${g}" aria-pressed="${g===on}">${l}</button>`).join('')}</div>`;
const PANE={
  kind:()=>subTabs('kind-group',GROUPS.map(([g,l])=>[g,{one:'One-piece',layer:'Outer',feet:'Feet',extra:'Extras'}[g]||l]),kindGroup)+radios('type',TYPE_ORDER.filter(t=>TYPES[t].group===kindGroup).map(t=>[t,garment({...draft,type:t})+TYPES[t].name]),draft.type,'tiles'),
  size:()=>radios('size',sizeOpts(),draft.size)+`<fieldset class="qty"><legend>How many?</legend><button type="button" class="icon-btn" data-do="qty" data-d="-1" aria-label="One fewer">−</button><output id="qty">${draft.qty}</output><button type="button" class="icon-btn" data-do="qty" data-d="1" aria-label="One more">+</button></fieldset>`,
  color(){
    const c='c'+colorOf,l='l'+colorOf;
    return radios('colorOf',[['1','Clothes'],['2','Pattern and trim']],colorOf,'seg')
      +radios(c,COLOR_ORDER.map(i=>[i,`<i>${COLORS[i].name}</i>`,`style="--c:${shade(i,draft[l])}"`]),draft[c],'swatches')
      +radios(l,SHADES.map((n,i)=>[i,n]),draft[l],'seg');
  },
  pattern:()=>subTabs('pat-group',PAT_GROUPS,patGroup)+radios('pat',PATTERNS.flatMap((p,i)=>p.group===patGroup||(!i&&patGroup==='basic')?[[i,garment({...draft,type:1,c2:draft.c2,pat:i})+cap(p.name)]]:[]),draft.pat,'tiles five'),
  more(){
    const b=baby(),others=db.babies.filter(x=>x!==b);
    return`<fieldset><legend>Best for</legend>${radios('wear',WEAR.map((w,i)=>[i,w[0]]),draft.wear)}<small>Usual goes by the kind of clothes. Change it for, say, a fleece romper.</small></fieldset>
    <label class="field"><span>Brand</span><input name="brand" maxlength="40" autocomplete="off" value="${esc(draft.brand)}"></label>
    <label class="field"><span>Notes</span><textarea name="notes" maxlength="200" rows="2">${esc(draft.notes)}</textarea></label>
    ${draftNew?'':`<div class="item-more">${others.map(o=>`<button type="button" class="btn small" data-do="give" data-id="${draft.id}" data-to="${o.id}"><b>Hand down to ${esc(o.name)}</b></button>`).join('')}
      <button type="button" class="btn small" data-do="${draft.packed?'unpack':'pack'}" data-id="${draft.id}"><b>${draft.packed?'Put back in closet':'Pack away'}</b></button><button type="button" class="link danger" data-do="remove" data-id="${draft.id}">Delete</button></div>`}`;
  },
};
// Redraws the preview and the open tab from the draft, keeping keyboard focus where it was
function syncDraft(){
  const b=baby(),f=fitSentence(b,draft),el=document.activeElement,keep=$('#pane').contains(el)&&el.type==='radio'?el.name:null;
  $('#prev').innerHTML=garment(draft,{hang:1});
  $('#prev-text').innerHTML=`<b>${esc(itemName(draft))}, <i>${SIZES[draft.size].name}${draft.qty>1?` (${draft.qty})`:''}</i></b><span class="${f.ok?'':'warn'}">${esc(f.text)}</span>`;
  $('#pane').innerHTML=PANE[pane]();
  $$('.panes button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.v===pane));
  if(keep)$(`#pane [name=${keep}]:checked`)?.focus({preventScroll:true});
}

/* ---------- changes to the closet ---------- */
function put(b,it){const k=b.items.findIndex(i=>i.id===it.id),n={...it,u:stamp(b.items[k]?.u)};if(k<0)b.items.push(n);else b.items[k]=n;return n}
const bury=(b,id)=>{const k=b.items.findIndex(i=>i.id===id),old=b.items[k];b.items[k]={id,u:stamp(old.u),del:1};return old};
function handDown(id,to){
  const b=baby(),t=db.babies.find(x=>x.id===to),old=bury(b,id),n=put(t,{...old,id:newId(),packed:false});
  save();closeSheet();render();toast(`Handed down to ${t.name}.`,'Undo',()=>{bury(t,n.id);put(b,old);save();render()});
}

/* ---------- drawing the page ---------- */
function render(){
  const b=baby();if(!b&&!['home','setup'].includes(ui.view))ui.view='home';
  keepUi();
  if(ui.view==='home')app.innerHTML=homeView();
  else if(ui.view==='setup'){app.innerHTML=setupView();bindWheels(app)}
  else{
    const body={closet:()=>monthBar(b)+`<div id="closet-body">${closetBody(b)}</div><button type="button" class="fab" data-do="add">${icon('plus')}<b>Add clothes</b></button>`,
      outfit:()=>monthBar(b)+mixTop()+`<div id="closet-body">${mixBody(b)}</div>`,ahead:()=>aheadView(b),tips:()=>tipsView(b),share:()=>shareView(b)}[ui.view]();
    app.innerHTML=frame(b,body);
    if(ui.view==='closet')bindCloset(b);if(ui.view==='outfit')bindMix();if(ui.view==='share')fillCode(b);
  }
}
function go(view){ui.view=view;found=null;render();scrollTo(0,0);if(!calm.matches)app.firstElementChild.classList.add('enter')}
function partial(){const b=baby(),el=$('#closet-body');const sc=$('.chips.scroll')?.scrollLeft;keepUi();if(ui.view==='closet'){el.innerHTML=closetBody(b);$('.chips.scroll').scrollLeft=sc||0;bindCloset(b)}else{el.innerHTML=mixBody(b);bindMix()}}

const DO={
  close:closeSheet,home:()=>go('home'),setup:()=>go('setup'),
  open(d,el){ui.baby=d.id;ui.ym=nowYM();ui.show='now';ui.group='all';const doors=$('#doors');
    if(calm.matches||!doors)return go('closet');doors.classList.add('open');$$('.go button').forEach(x=>x.disabled=true);doors.scrollIntoView({block:'center',behavior:'smooth'});setTimeout(()=>go('closet'),750)},
  async install(){const p=installPrompt;installPrompt=null;await p?.prompt();render()},
  tab:d=>go(d.v),
  babies(){const b=baby();openSheet(sheetHead('Closets','Close')+`<div class="list">${db.babies.map(x=>`<button type="button" class="btn ${x===b?'main':''}" data-do="switch" data-id="${x.id}"><b>${esc(x.name)}</b><small>${cap(ageText(x.born,nowYM()))}, ${plural(hung(x).length,'item')}</small></button>`).join('')}<button type="button" class="btn" data-do="new-baby">${icon('plus')}<b>Add another baby</b></button></div>`)},
  switch(d){closeSheet();ui.baby=d.id;ui.ym=nowYM();lastPick=null;mixPick={};go(ui.view)},
  'new-baby'(){closeSheet();go('setup')},
  'edit-baby'(){openSheet(sheetHead('Baby’s details')+babyForm(baby()));bindWheels(sheet)},
  'ask-delete-baby'(){const b=baby();openSheet(sheetHead(`Delete ${esc(b.name)}’s closet?`)+`<p>This removes ${esc(b.name)} and ${plural(live(b).length,'item')} from this phone. It can’t be undone here, but a partner who has the closet can send it back.</p><button type="button" class="btn danger" data-do="delete-baby"><b>Delete closet</b></button>`)},
  'delete-baby'(){db.babies=db.babies.filter(x=>x!==baby());save();closeSheet();ui.baby=null;go('home');toast('Closet deleted.')},
  receive(){openSheet(sheetHead('Receive a closet')+receiveForm())},
  show(d){ui.show=d.v;partial()},group(d){ui.group=d.v;partial()},
  flip(d,el){flip($('.rail',el.parentNode),+d.d)},
  shuffle(){$$('.mixer .rail').forEach(r=>{const k=r.children,c=[...k].filter(x=>x!==centered(r));centerOn(r,c[Math.floor(Math.random()*c.length)],true)})},
  add(d){addItem(d.type&&+d.type,d.size&&+d.size)},
  'edit-item':d=>editItem(d.id),
  qty(d){draft.qty=Math.min(99,Math.max(1,draft.qty+ +d.d));syncDraft();$(`[data-do=qty][data-d="${d.d}"]`).focus()},
  pane(d){pane=d.v;syncDraft();$('#pane').scrollTop=0},'kind-group'(d){kindGroup=d.v;syncDraft();$('#pane .subs [aria-pressed=true]').focus()},'pat-group'(d){patGroup=d.v;syncDraft();$('#pane .subs [aria-pressed=true]').focus()},
  pack(d){const b=baby(),it=b.items.find(i=>i.id===d.id);put(b,{...it,packed:true});save();closeSheet();render();toast('Packed away. Find it under Tips.','Undo',()=>DO.unpack(d))},
  'pack-all'(){const b=baby(),ids=hung(b).filter(i=>fitWindow(b,i)[1]<nowYM()).map(i=>i.id);ids.forEach(id=>put(b,{...b.items.find(i=>i.id===id),packed:true}));save();render();toast(`${ids.length} packed away.`,'Undo',()=>{ids.forEach(id=>put(b,{...b.items.find(i=>i.id===id),packed:false}));save();render()})},
  unpack(d){const b=baby(),it=b.items.find(i=>i.id===d.id);put(b,{...it,packed:false});save();closeSheet();render()},
  hand(d){const b=baby();openSheet(sheetHead('Where should it go?')+`<div class="list">${db.babies.filter(x=>x!==b).map(x=>`<button type="button" class="btn" data-do="give" data-id="${d.id}" data-to="${x.id}"><b>Hand down to ${esc(x.name)}</b></button>`).join('')}<button type="button" class="btn" data-do="pack" data-id="${d.id}"><b>Pack away</b></button></div>`)},
  give:d=>handDown(d.id,d.to),
  remove(d){const b=baby(),old=bury(b,d.id);save();closeSheet();render();toast('Deleted.','Undo',()=>{put(b,old);save();render()})},
  'all-gaps'(){ui.allGaps=true;const y=scrollY;render();scrollTo(0,y)},
  'show-qr'(){
    if(!canShow(code))return toast('This closet is too big for QR. Send it as a message instead.');
    openSheet(sheetHead('Scan this','Done')+`<div class="qr" id="qr"></div><p id="qr-text" class="center"></p><p class="center">On the other phone, open Baby’s Closet and choose ${db.babies.length?'<b>Share</b>, then ':''}<b>Scan their QR code</b>. Turn this screen’s brightness up if it’s slow.</p>`);
    stopMedia=play($('#qr'),code,(i,n)=>{$('#qr-text').innerHTML=n>1?`<b>Part ${i+1} of ${n}.</b> The picture keeps changing. Hold the other phone still until it has them all.`:''});
  },
  async scan(){
    openSheet(sheetHead('Scan a closet')+`<div class="cam"><video playsinline muted></video><i></i></div><p id="scan-text" class="center" role="status">Point the camera at the other phone’s QR code.</p><p class="err center" id="scan-err" role="alert"></p>`);
    const add=collector();let done=false,best=0;
    const read=async text=>{
      if(done)return;const r=add(text);if(!r)return void($('#scan-text').textContent='That’s a different kind of QR code. In the other app, tap Share, then Show QR code.');
      if(!r.code){if(r.got!==best){best=r.got;$('#scan-text').innerHTML=`<b>Got ${r.got} of ${r.of}.</b> Keep holding still.`}return}
      done=true;stopMedia();navigator.vibrate?.(60);
      try{const c=await readCode(r.code);found={skipped:c.skipped,incoming:c.babies,report:merge(db.babies,c.babies).report};if(sheet.open)openSheet(sheetHead('Scan a closet')+foundCard())}
      catch(e){if(sheet.open)openSheet(sheetHead('Scan a closet')+`<p class="err">${esc(e.message)}</p><button type="button" class="btn main" data-do="scan"><b>Scan again</b></button>`)}
    };
    try{const stop=await scan($('.cam video'),read);if(!$('.cam')||done)stop();else stopMedia=stop}
    catch(e){if($('#scan-err')){$('#scan-err').textContent=e.message;$('#scan-text').textContent='';$('.cam').hidden=true}}
  },
  async send(){
    const who=sending(baby()).map(b=>b.name+'’s').join(' and '),text=`Here’s ${who} closet. Copy this whole message, open Baby’s Closet, tap Share (or “Get a closet from my partner” if it’s new), and paste it there.\n\n${code}`;
    if(navigator.share){try{await navigator.share({text});return}catch(e){if(e.name==='AbortError')return}}
    try{await navigator.clipboard.writeText(text);toast('Copied. Paste it into a message to your partner.')}
    catch{const r=document.createRange();r.selectNodeContents($('#code'));const s=getSelection();s.removeAllRanges();s.addRange(r);toast('The code is selected. Copy it from here.')}
  },
  async 'read-code'(){
    const box=$('#paste'),err=$('#paste-err');err.textContent='';$('#found').innerHTML='';found=null;
    try{const r=await readCode(box.value);found={skipped:r.skipped,incoming:r.babies,report:merge(db.babies,r.babies).report};$('#found').innerHTML=foundCard();$('#read-code').hidden=true;$('#found').scrollIntoView({block:'nearest'})}
    catch(e){err.textContent=e.message}
  },
  import(){
    const m=merge(db.babies,found.incoming);const before=db.babies;db.babies=m.babies;if(!save()){db.babies=before;return}
    const f=found.incoming[0],first=m.babies.find(b=>b.id===f.id)||m.babies.find(b=>b.name.toLowerCase()===f.name.toLowerCase()&&b.born===f.born)||m.babies[0];ui.baby=(baby()||first).id;if(m.report[0].isNew)ui.baby=first.id;
    found=null;closeSheet();ui.show='now';go('closet');toast(m.report.every(r=>r.isNew)?'Closet added.':'Closets combined.');
  },
};

document.addEventListener('click',e=>{const el=e.target.closest('[data-do]');if(el&&!el.disabled)DO[el.dataset.do](el.dataset,el)});
document.addEventListener('input',e=>{
  const t=e.target;
  if(t.id==='month'){ui.ym=+t.value;const b=baby();$('#month-text').innerHTML=monthText(b);t.setAttribute('aria-valuetext',ymLong(ui.ym));partial()}
  else if(t.name==='mix'){ui.mix=t.value;partial()}
  else if(t.id==='all-send'){ui.allSend=t.checked;render()}
  else if(t.id==='paste'){$('#paste-err').textContent='';$('#found').innerHTML='';$('#read-code').hidden=false;found=null}
  else if(t.id==='say'){
    const d=describe(t.value);if(!Object.keys(d).length)return;
    Object.assign(draft,d);
    if(draft.pat&&draft.c2===draft.c1&&draft.l2===draft.l1){draft.c2=draft.c1===0?10:0;draft.l2=0}
    if(d.type!==undefined||d.size!==undefined)fixSize();
    followDraft();syncDraft();
  }
  else if(t.form?.id==='item-form'){
    if(t.name==='brand'||t.name==='notes'){draft[t.name]=t.value;return}
    if(t.name==='colorOf')colorOf=t.value;else draft[t.name]=+t.value;
    if(t.name==='type')fixSize();
    // a pattern in the same color as the clothes would be invisible
    if(t.name==='pat'&&draft.pat&&draft.c2===draft.c1&&draft.l2===draft.l1){draft.c2=draft.c1===0?10:0;draft.l2=0}
    syncDraft();
  }
});
document.addEventListener('submit',e=>{
  e.preventDefault();const f=e.target;
  if(f.id==='baby-form'){
    const val=n=>+$(`[data-wheel=${n}]`,f).dataset.val,born=val('y')*12+val('m'),name=f.elements.name.value.trim(),err=$('.err',f);
    if(!name){err.textContent='Add initials to continue.';return}
    if(born>nowYM()+10){err.textContent='That due month is too far away. Pick one within 10 months.';return}
    let b=db.babies.find(x=>x.id===f.dataset.id);
    const isNew=!b;
    if(isNew){b={id:newId(),nudge:1,items:[]};db.babies.push(b)}
    Object.assign(b,{name,born,state:f.elements.state.value,u:stamp(b.u)});
    if(!isNew)b.nudge=+f.elements.nudge.value;
    save();navigator.storage?.persist?.().catch(()=>{});ui.baby=b.id;if(isNew){ui.ym=nowYM();ui.show='now';ui.group='all'}
    closeSheet();isNew?go('closet'):render();
  }
  if(f.id==='item-form'){
    const b=baby(),more=e.submitter?.value==='more',it=put(b,{...draft,id:draft.id||newId(),brand:draft.brand.trim(),notes:draft.notes.trim()});
    if(!save())return;lastPick=it.id;
    if(ui.view==='closet'){const s=status(b,it,ui.ym);if(ui.show!=='all'&&ui.show!==s)ui.show=s;if(ui.group!=='all')ui.group=TYPES[it.type].group}
    if(more){draft={...draft,notes:'',qty:1};delete draft.id;$('#say').value='';pane='kind';syncDraft();render();toast('Saved. Ready for the next one.')}
    else{closeSheet();render();const[a]=fitWindow(b,it);toast(ui.ym<a?`Saved. It fits from ${ymLong(a)}.`:'Saved.')}
  }
});
sheet.addEventListener('keydown',e=>{if(e.target.id==='say'&&e.key==='Enter'){e.preventDefault();e.target.blur()}});
sheet.addEventListener('click',e=>{if(e.target===sheet&&!sheet.classList.contains('full'))closeSheet()});

render();

/* ---------- offline copy and quiet updates ---------- */
if('serviceWorker'in navigator){
  let last=0,asked=false;
  const check=async force=>{
    if(!force&&Date.now()-last<3e4)return;last=Date.now();
    (await navigator.serviceWorker.ready).active?.postMessage('check');
  };
  DO['check-update']=()=>{
    if(!navigator.onLine)return toast('You’re offline. Try again when you have a connection.');
    asked=true;toast('Checking for a new version…');check(true);
  };
  DO.refresh=()=>location.reload();
  navigator.serviceWorker.addEventListener('message',e=>{
    const{ok,fresh,version}=e.data||{},ready=fresh||(version&&version!==VERSION);
    $('#update').hidden=!ready;
    if(asked){asked=false;ready?$('#toast').className='':toast(ok?'You have the latest version.':'Couldn’t check right now. Try again in a few minutes.')}
  });
  navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(()=>check(),()=>{});
  // Phones often resume the app instead of restarting it, so look again each time it comes back on screen
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&navigator.onLine)check()});
  addEventListener('pageshow',e=>{if(e.persisted)check()});
  addEventListener('online',()=>check());
}
