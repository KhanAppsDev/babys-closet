import{TYPES,TYPE_ORDER,GROUPS,COLORS,COLOR_ORDER,SHADES,shade,EXTRAS,SHOES,HATS,PATTERNS,PAT_GROUPS,SIZES,SIZE_ORDER,SHOE_ORDER,WEAR,STATES,STATE,WX,MON,weather,season,nowYM,ymLong,ymShort,range,ageText,fitWindow,suits,status,itemName,fitSentence,gaps,sizeForAge}from'./data.js';
import{garment}from'./garments.js';
import{makeCode,readCode,merge}from'./share.js';
import{describe,describeMany}from'./describe.js';
import{play,scan,collector,canShow}from'./qr.js';

const KEY='babys-closet:v1',VERSION=document.querySelector('meta[name=version]').content;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const app=$('#app'),sheet=$('#sheet');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const cap=s=>s[0].toUpperCase()+s.slice(1);
const plural=(n,w)=>n+' '+w+(n===1?'':'s');
const calm=matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- saved on this phone ---------- */
function load(){try{const d=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(d?.babies)){for(const b of d.babies){b.g??=0;for(const i of b.items)if(!i.del)for(const k in EXTRAS)i[k]??=EXTRAS[k]}return d}}catch{}return{babies:[]}}
let db=load();
function save(){try{localStorage.setItem(KEY,JSON.stringify(db));return true}catch{toast('This phone is out of space, so that wasn’t saved.');return false}}
addEventListener('storage',e=>{if(e.key===KEY){db=load();if(!sheet.open)render()}});
const newId=()=>{const A='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';return[...crypto.getRandomValues(new Uint8Array(8))].map(x=>A[x%62]).join('')};
const stamp=(prev=0)=>Math.max(Math.floor(Date.now()/1000),prev+1);

/* ---------- what is on screen ---------- */
let ui={view:'home',baby:null,ym:nowYM(),show:'now',group:'all',allGaps:false,allSend:false};
try{const u=JSON.parse(sessionStorage.getItem(KEY));if(u&&u.day===new Date().toDateString())Object.assign(ui,u)}catch{}
const keepUi=()=>{try{sessionStorage.setItem(KEY,JSON.stringify({...ui,day:new Date().toDateString()}))}catch{}};
// Choices worth remembering on this phone. They are not part of share codes.
const prefs=()=>db.prefs??={};
// Initials are optional: who() reads well mid-sentence, Who() at the start of one
const who=b=>b.name||'your baby',Who=b=>b.name||'Your baby';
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

/* ---------- colors: green and yellow unless girl or boy is set ---------- */
const LOOK=[{id:'',wall:'#f7ecc0',first:2},{id:'girl',wall:'#f6dde2',first:5},{id:'boy',wall:'#d3e3ee',first:9}];
const homeBaby=()=>baby()||db.babies[0];
function theme(g=ui.view==='setup'?0:(ui.view==='home'?homeBaby():baby())?.g||0){document.documentElement.dataset.theme=LOOK[g].id;$('meta[name=theme-color]').content=LOOK[g].wall}
sheet.addEventListener('close',()=>theme());
const motif=n=>PATTERNS.findIndex(p=>p.name===n);
// What peeks out of the wardrobe: kind, color, second color, pattern
const PEEK=[[[0,14,0,3],[10,13,2,7],[15,2,0,motif('ducks')],[3,14,1,0],[8,0,2,8]],[[0,8,0,3],[10,5,6,7],[15,5,6,motif('bunnies')],[3,7,1,0],[8,0,6,6]],[[0,10,0,1],[13,11,9,0],[15,14,2,motif('dinosaurs')],[3,3,17,0],[8,9,11,9]]];

/* ---------- home ---------- */
const ua=navigator.userAgent,isIos=/iPhone|iPad|iPod/.test(ua)||(/Mac/.test(ua)&&navigator.maxTouchPoints>1),isAndroid=/Android/.test(ua);
const installed=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
let installPrompt=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;if(ui.view==='home'&&!sheet.open)render()});
addEventListener('appinstalled',()=>{installPrompt=null;if(ui.view==='home')render()});

function homeView(){
  const s=PEEK[homeBaby()?.g||0].map(([type,c1,c2,pat])=>garment({type,c1,c2,pat},{hang:1})).join('');
  const steps=(l)=>`<ol>${l.map(x=>`<li>${x}</li>`).join('')}</ol>`;
  return`<main class="home">
  <h1>Baby’s Closet</h1>
  <p class="sub">See what fits, and when.</p>
  <div class="wardrobe big" id="doors"><div class="crown"></div><div class="inside"><div class="rod"></div><div class="peek">${s}</div></div><i class="door l"></i><i class="door r"></i></div>
  <div class="go">${db.babies.map(b=>`<button type="button" class="btn main" data-do="open" data-id="${b.id}"><b>Open ${esc(who(b))}’s closet</b><small>${cap(ageText(b.born,nowYM()))}</small></button>`).join('')}
    <button type="button" class="btn ${db.babies.length?'':'main'}" data-do="setup"><b>${db.babies.length?'Add another baby':'Start a closet'}</b></button>
    ${db.babies.length?'':`<button type="button" class="link" data-do="receive">Get a closet from my partner</button>`}</div>
  <section class="card promise"><h2>Nothing leaves your phone</h2>
    <p>No account, no tracking, and no database. Your baby’s initials, birth month, and clothes are saved on this phone only, and we never see them.</p>
    <p><b>It works in airplane mode.</b> Once it’s on your phone, the app goes online only when you tap “Check for updates”. A closet is shared only when you show or send its code. The camera is used only to scan one.</p></section>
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
  <label class="field"><span>Baby’s initials <i>optional</i></span><input name="name" maxlength="30" autocomplete="off" autocapitalize="words" spellcheck="false" value="${esc(b?.name||'')}"><small>You can type a name instead, or leave it blank.</small></label>
  <div class="field"><span>Birth month</span><div class="wheels"><i class="band"></i>${wheel('m','Birth month',MON.map((n,i)=>[i,n]),born%12)}${wheel('y','Birth year',years,by)}</div><small>Still expecting? Pick the due month.</small></div>
  <label class="field"><span>State</span><select name="state" required><option value="">Choose a state</option>${STATES.map(s=>`<option value="${s.code}" ${b?.state===s.code?'selected':''}>${s.name}</option>`).join('')}</select><small>Tells the app how warm or cold each month will be.</small></label>
  <div class="field"><span>Girl or boy? <i>optional</i></span>${radios('g',[[1,'Girl'],[2,'Boy'],[0,'Not set']],b?.g||0,'seg')}<small>Only changes the app’s colors.</small></div>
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
    <button type="button" class="who" data-do="babies"><h1>${esc(Who(b))}’s closet</h1>${icon('down')}</button>
    <button type="button" class="icon-btn" data-do="edit-baby" aria-label="Edit ${esc(who(b))}’s details">${icon('more')}</button></header>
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
    <ul class="rail" tabindex="0" aria-label="${label}">${items.map(it=>`<li data-id="${it.id}"><div class="hang">${it.list?setHanger(it.list):garment(it,{hang:cls!=='mix',label:esc(itemName(it))})}</div></li>`).join('')}</ul>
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
  const sets=setsOf(vis).map(x=>({...x,id:'set:'+x.id}));
  if(ui.group==='sets'?!sets.length:ui.group!=='all'&&!groups.some(([g])=>g===ui.group))ui.group='all';
  const order=GROUPS.map(g=>g[0]),list=vis.filter(i=>ui.group==='all'||TYPES[i.type].group===ui.group)
    .sort((x,y)=>order.indexOf(TYPES[x.type].group)-order.indexOf(TYPES[y.type].group)||TYPE_ORDER.indexOf(x.type)-TYPE_ORDER.indexOf(y.type)||SIZES[x.size].lo-SIZES[y.size].lo||(x.id<y.id?-1:1));
  const label=SHOW.find(s=>s[0]===ui.show)[1].toLowerCase();
  return`<div class="chips scroll" role="group" aria-label="Which clothes to show">${SHOW.map(([v,l])=>`<button type="button" data-do="show" data-v="${v}" aria-pressed="${ui.show===v}">${l}<b>${n[v]}</b></button>`).join('')}</div>
  <div class="wardrobe"><div class="crown"></div><div class="inside">
    ${groups.length>1||sets.length?`<div class="labels scroll" role="group" aria-label="Kind of clothes"><button type="button" data-do="group" data-v="all" aria-pressed="${ui.group==='all'}">All</button>${sets.length?`<button type="button" data-do="group" data-v="sets" aria-pressed="${ui.group==='sets'}">Sets</button>`:''}${groups.map(([g,l])=>`<button type="button" data-do="group" data-v="${g}" aria-pressed="${ui.group===g}">${l}</button>`).join('')}</div>`:'<div class="labels"></div>'}
    <div class="rod"></div>
    ${ui.group==='sets'?rail(sets):list.length?rail(list):`<div class="empty">${items.length?`<p>Nothing under “${label}” for ${ymLong(ui.ym)}.</p>${ui.show==='all'?'':'<button type="button" class="link" data-do="show" data-v="all">Show everything</button>'}`:'<p>The closet is empty.</p><button type="button" class="link" data-do="add">Add the first piece</button>'}</div>`}
  </div></div><div id="picked" aria-live="polite"></div>`;
}
function pickedCard(b,id){
  if(id.startsWith('set:')){const x=setsOf(hung(b)).find(x=>'set:'+x.id===id);if(!x)return'';
    return`<button type="button" class="card picked" data-do="open-set" data-id="${x.id}"><span><b>${esc(setTitle(x))}</b><span>${plural(many(x.list),'piece')}, ${setSizes(x.list)}</span><span><b>${setNote(b,x.list)}</b></span></span>${icon('edit')}</button><button type="button" class="link" data-do="show-set" data-id="${x.id}">See everything in it</button>`}
  const it=b.items.find(i=>i.id===id);if(!it)return'';
  const tag=tagFor(b,it),[a,z]=fitWindow(b,it);
  return`<button type="button" class="card picked" data-do="edit-item" data-id="${it.id}"><span><b>${esc(itemName(it))}</b>
    <span>${SIZES[it.size].name}${it.qty>1?', '+it.qty+' of them':''}${it.brand?', '+esc(it.brand):''}</span>
    <span>Fits ${range(a,z)}${tag?` <em>${tag}</em>`:''}</span>${it.notes?`<span class="notes">${esc(it.notes)}</span>`:''}</span>${icon('edit')}</button>${it.set?`<button type="button" class="link" data-do="show-set" data-id="${it.set}">Part of ${esc(it.setn||'a set')}. See the outfit</button>`:''}`;
}
function bindCloset(b){bindRails($('#closet-body'),id=>{lastPick=id;$('#picked').innerHTML=pickedCard(b,id)},{Clothes:lastPick})}

/* ---------- outfits ---------- */
let mixPick={};
// The main piece is always there. Everything else is added only if wanted.
const ADDONS=[['hat','Hat',i=>HATS.includes(TYPES[i.type].id)],['layer','Outerwear',i=>TYPES[i.type].group==='layer'],['bottom','Bottoms',i=>TYPES[i.type].group==='bottom'],['feet','Socks and shoes',i=>TYPES[i.type].group==='feet']];
const worn=()=>prefs().outfit??=[];
function mixBody(b){
  const ok=hung(b).filter(i=>status(b,i,ui.ym)==='now'),row=([id,l,f])=>worn().includes(id)?[[l,ok.filter(f)]]:[];
  const order=GROUPS.map(g=>g[0]),main=ok.filter(i=>['one','top','dress'].includes(TYPES[i.type].group)).sort((x,y)=>order.indexOf(TYPES[x.type].group)-order.indexOf(TYPES[y.type].group)||TYPE_ORDER.indexOf(x.type)-TYPE_ORDER.indexOf(y.type));
  const rows=[...row(ADDONS[0]),...row(ADDONS[1]),['Clothes',main],...row(ADDONS[2]),...row(ADDONS[3])];
  return`<div class="mixer">${rows.map(([l,x])=>x.length?rail(x,'mix',l):`<p class="none">${l==='Clothes'?`Nothing fits ${esc(who(b))} and suits the weather`:`No ${l.toLowerCase()} to wear`} in ${ymLong(ui.ym)}.</p>`).join('')}</div>`;
}
const bindMix=()=>bindRails($('#closet-body'),(id,r)=>mixPick[r.getAttribute('aria-label')]=id,mixPick);
const mixTop=()=>`<div class="mix-top"><div class="chips" role="group" aria-label="Add to the outfit">${ADDONS.map(([id,l])=>{const on=worn().includes(id);return`<button type="button" data-do="wear" data-v="${id}" aria-pressed="${on}">${on?'':'+ '}${l}</button>`}).join('')}</div><button type="button" class="btn small" data-do="shuffle">${icon('shuffle')}<b>Mix it up</b></button></div>`;

/* ---------- ahead ---------- */
function aheadView(b){
  const items=hung(b).filter(i=>fitWindow(b,i)[1]>=nowYM()).sort((x,y)=>fitWindow(b,x)[0]-fitWindow(b,y)[0]||fitWindow(b,x)[1]-fitWindow(b,y)[1]||x.type-y.type);
  if(!items.length)return`<h2 class="page">What’s ahead</h2><div class="card empty-card"><p>Once the closet has clothes that fit now or later, each one shows here as a bar across the months.</p><button type="button" class="link" data-do="add">Add clothes</button></div>`;
  const from=monthMin(b),to=Math.min(from+47,Math.max(from+11,...items.map(i=>fitWindow(b,i)[1]))),ms=[];for(let m=from;m<=to;m++)ms.push(m);
  const key=[...new Set(ms.map(m=>weather(b.state,m)))].sort((a,c)=>'HWCK'.indexOf(a)-'HWCK'.indexOf(c));
  const line=it=>{const[a,z]=fitWindow(b,it),s=Math.max(a,from),e=Math.min(z,to);if(s>to)return'';const good=[];for(let m=s;m<=e;m++)good.push(suits(it,weather(b.state,m)));
    return`<button type="button" class="row" data-do="edit-item" data-id="${it.id}" aria-label="${esc(itemName(it))}, ${SIZES[it.size].name}, fits ${range(a,z)}"><span class="lab">${garment(it)}<small>${SIZES[it.size].name}</small></span><span class="bar" style="grid-column:${s-from+2}/${e-from+3};--c:${shade(it.c1,it.l1)}">${good.map(g=>`<i class="${g?'':'bad'}"></i>`).join('')}</span></button>`};
  const grouped=!!prefs().grouped,folded=prefs().folded??=[],kinds=GROUPS.filter(([g])=>items.some(i=>TYPES[i.type].group===g)),allShut=kinds.every(([g])=>folded.includes(g));
  const section=([g,l])=>{const mine=items.filter(i=>TYPES[i.type].group===g),shut=folded.includes(g);
    return`<button type="button" class="row kind" data-do="fold" data-v="${g}" aria-expanded="${!shut}" aria-label="${l}, ${plural(mine.length,'item')}"><span class="lab">${icon(shut?'right':'down')}<small>${l}</small></span>${ms.map(m=>{const n=mine.reduce((t,i)=>t+(status(b,i,m)==='now'?i.qty:0),0);return`<span class="n ${n?'':'zero'}">${n}</span>`}).join('')}</button>${shut?'':mine.map(line).join('')}`};
  return`<div class="page-row"><h2 class="page">What’s ahead</h2>${grouped?`<button type="button" class="link" data-do="fold-all" data-v="${allShut?0:1}">${allShut?'Open all':'Close all'}</button>`:''}<button type="button" class="link" data-do="group-ahead">${grouped?'Ungroup':'Group by kind'}</button></div>${grouped?'<p class="note">The numbers are how many pieces can be worn that month.</p>':''}<p class="key">${key.map(k=>`<span><i style="background:var(--wx-${k})"></i>${cap(WX[k])}</span>`).join('')}<span><i class="bad"></i>Fits, wrong weather</span></p>
  <div class="chart" tabindex="0" role="region" aria-label="When each piece fits" style="--n:${ms.length}"><div class="bands">${ms.map(m=>`<i style="background:var(--wx-${weather(b.state,m)})"></i>`).join('')}</div>
  <div class="row head"><span class="lab"></span>${ms.map((m,i)=>`<span class="mo">${m%12===0||i===0?`<b>${Math.floor(m/12)}</b>`:''}${MON[m%12].slice(0,3)}<small>${m-b.born}m</small></span>`).join('')}</div>
  ${grouped?kinds.map(section).join(''):items.map(line).join('')}</div>`;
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
  <section class="card"><h3>Send</h3><p>${ui.allSend&&db.babies.length>1?'Every closet':esc(Who(b))+'’s closet'} has ${plural(n,'item')}. Your partner scans or pastes the code in their app, and both closets are combined.</p>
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
    if(r.isNew)return`<li>${esc(Who(r))}: new closet with ${plural(r.added,'item')}</li>`;
    const p=[r.added&&`${r.added} new`,r.changed&&`${r.changed} changed`,r.removed&&`${r.removed} removed`,r.info&&'updated baby details'].filter(Boolean);
    return`<li>${esc(Who(r))}: ${p.length?p.join(', '):'nothing new, you’re up to date'}</li>`}).join('')}</ul>
    ${found.skipped?`<p>${plural(found.skipped,'item')} came from a newer version of the app. Close and reopen the app to update, then paste the code again.</p>`:''}
    <button type="button" class="btn main" data-do="import"><b>${report.every(r=>r.isNew)?'Add to this phone':'Combine closets'}</b></button></div>`;
}

/* ---------- add or edit clothes ---------- */
let sayTimer,draft=null,draftNew=true,pane='kind',colorOf='1',spot={};
function editItem(id){
  if(id.startsWith('set:'))return openSet(id.slice(4));
  nest=null;setDraft=null;const it=baby().items.find(i=>i.id===id);if(it){draft={...it};draftNew=false;itemSheet()}}
function addItem(type,size){
  const b=baby();type??=0;nest=null;setDraft=null;
  draft=blank(b,{type});if(size!==undefined)draft.size=size;fixSize();draftNew=true;itemSheet();
}
const blank=(b,more)=>({...EXTRAS,type:0,c1:LOOK[b.g||0].first,c2:0,pat:0,size:sizeForAge(ui.ym-b.born,b.nudge),qty:1,wear:0,packed:false,brand:'',notes:'',...more});
// Applies what describe() understood to a piece
function applyWords(it,d){
  Object.assign(it,d);
  if(it.pat&&it.c2===it.c1&&it.l2===it.l1){it.c2=it.c1===0?10:0;it.l2=0}
  if(d.type!==undefined||d.size!==undefined)fixSize(it);
  if(d.text&&d.c3===undefined&&it.c1===it.c3)it.c3=it.c1===19?0:19;
  return it;
}
const isFoot=(it=draft)=>SHOES.includes(TYPES[it.type].id);
function fixSize(it=draft){ // shoe sizes only make sense on shoes, so switch to the matching size
  const s=SIZES[it.size];
  if(isFoot(it)&&!s.shoe)it.size=SHOE_ORDER.find(i=>SIZES[i].hi>s.lo)??SHOE_ORDER.at(-1);
  else if(!isFoot(it)&&s.shoe)it.size=[2,3,4,5,6,7,8,9].find(i=>SIZES[i].hi>s.lo);
}
const sizeOpts=()=>(isFoot()?[...SHOE_ORDER,...SIZE_ORDER]:SIZE_ORDER).map(i=>[i,SIZES[i].name]);
const PANES=[['kind','Kind'],['size','Size'],['color','Color'],['pattern','Pattern'],['text','Text'],['more','More']];
const followDraft=()=>{spot={}}; // look for the chosen one again instead of where the list was left
function itemSheet(){
  pane='kind';colorOf='1';followDraft();
  openSheet(`<form id="item-form">${sheetHead(nest!==null?'Piece of the set':draftNew?'Add clothes':'Edit',nest!==null?'Back':'Cancel')}
  <div class="preview"><div id="prev"></div><p id="prev-text"></p></div>
  <input id="say" autocomplete="off" enterkeyhint="done" aria-label="Describe it" placeholder="Describe it: blue romper with red trucks">
  <div id="stage"><div id="pane" class="sheet-page"></div></div>
  <div class="panes" role="group" aria-label="Steps">${PANES.map(([v,l])=>`<button type="button" data-do="pane" data-v="${v}">${l}</button>`).join('')}</div>
  <footer class="sheet-foot">${draftNew&&nest===null?'<button type="submit" value="more" class="btn"><b>Save, add more</b></button>':''}<button type="submit" value="done" class="btn main"><b>${nest!==null?'Done':'Save'}</b></button></footer></form>`,'full');
  syncDraft();
}
// Every group in one list that scrolls up and down, with the group names in a column on the left to jump by
const stack=(what,groups,mine,tiles)=>`<div class="with-rail"><div class="jump" role="group" aria-label="Jump to">${groups.map(([g,l])=>`<button type="button" data-do="jump" data-v="${g}" ${g===mine?'class="mine"':''}>${l}</button>`).join('')}</div>
  <div class="leaf" role="radiogroup" aria-label="${what}">${groups.map(([g,l])=>`<section data-g="${g}"><h3>${l}</h3><div class="tiles">${tiles(g)}</div></section>`).join('')}</div></div>`;
const tile=(name,v,on,html)=>`<label><input type="radio" name="${name}" value="${v}" ${on?'checked':''}><span>${html}</span></label>`;
const page=html=>`<div class="leaf">${html}</div>`;
const paint=k=>radios('c'+k,COLOR_ORDER.map(i=>[i,`<i>${COLORS[i].name}</i>`,`style="--c:${shade(i,draft['l'+k])}"`]),draft['c'+k],'swatches')+radios('l'+k,SHADES.map(([v,n])=>[v,`<i>${n}</i>`,`style="--c:${shade(draft['c'+k],v)}"`]),draft['l'+k],'swatches shades');
const PANE={
  kind:()=>stack('Kind',GROUPS.map(([g,l])=>[g,{feet:'Socks, shoes',extra:'Hats, extras'}[g]||l]),TYPES[draft.type].group,g=>TYPE_ORDER.filter(t=>TYPES[t].group===g).map(t=>tile('type',t,t===draft.type,garment({...draft,type:t})+TYPES[t].name)).join('')),
  size:()=>page(radios('size',sizeOpts(),draft.size)+`<fieldset class="qty"><legend>How many?</legend><button type="button" class="icon-btn" data-do="qty" data-d="-1" aria-label="One fewer">−</button><output id="qty">${draft.qty}</output><button type="button" class="icon-btn" data-do="qty" data-d="1" aria-label="One more">+</button></fieldset>`),
  color:()=>radios('colorOf',[['1','Clothes'],['2','Pattern and trim']],colorOf,'seg')+page(paint(colorOf)),
  text:()=>page(`<input name="text" maxlength="40" autocomplete="off" enterkeyhint="done" aria-label="Words on the clothes" placeholder="Words on it: Mom’s best friend" value="${esc(draft.text)}">`+paint(3)),
  pattern:()=>stack('Pattern',PAT_GROUPS,PATTERNS[draft.pat].group,g=>PATTERNS.map((p,i)=>p.group===g?tile('pat',i,i===draft.pat,garment({...draft,type:1,text:'',pat:i})+cap(p.name)):'').join('')),
  more(){
    const b=baby(),others=db.babies.filter(x=>x!==b);
    return page(`<fieldset><legend>Best for</legend>${radios('wear',WEAR.map((w,i)=>[i,w[0]]),draft.wear)}<small>Usual goes by the kind of clothes. Change it for, say, a fleece romper.</small></fieldset>
    <label class="field"><span>Brand</span><input name="brand" maxlength="40" autocomplete="off" value="${esc(draft.brand)}"></label>
    <label class="field"><span>Notes</span><textarea name="notes" maxlength="200" rows="2">${esc(draft.notes)}</textarea></label>
    ${draftNew||nest!==null?'':`<div class="item-more">${others.map(o=>`<button type="button" class="btn small" data-do="give" data-id="${draft.id}" data-to="${o.id}"><b>Hand down to ${esc(who(o))}</b></button>`).join('')}
      <button type="button" class="btn small" data-do="${draft.packed?'unpack':'pack'}" data-id="${draft.id}"><b>${draft.packed?'Put back in closet':'Pack away'}</b></button><button type="button" class="link danger" data-do="remove" data-id="${draft.id}">Delete</button></div>`}`);
  },
};
function syncPreview(){
  const b=baby(),f=fitSentence(b,draft);
  $('#prev').innerHTML=garment(draft,{hang:1});
  $('#prev-text').innerHTML=`<b>${esc(itemName(draft))}, <i>${SIZES[draft.size].name}${draft.qty>1?` (${draft.qty})`:''}</i></b><span class="${f.ok?'':'warn'}">${esc(f.text)}</span>`;
}
// Puts a step's list where it was left, or else at the group holding the chosen one, and keeps the left column in step
function place(box,p){
  const leaf=$('.leaf',box),jump=$('.jump',box);if(!leaf)return;
  const secs=$$('section[data-g]',leaf),mine=$('input:checked',leaf)?.closest('section');
  if(jump)secs.at(-1).style.minHeight=leaf.clientHeight+'px'; // so the last group can reach the top too
  leaf.scrollTop=spot[p]??(jump&&mine&&mine!==secs[0]?mine.offsetTop:0);
  if(box.classList.contains('ghost'))return mark(jump,secs,leaf);
  spot[p]=leaf.scrollTop;mark(jump,secs,leaf);
  leaf.onscroll=()=>{spot[p]=leaf.scrollTop;mark(jump,secs,leaf)};
}
function mark(jump,secs,leaf){
  if(!jump)return;
  const at=secs.findLast(x=>x.offsetTop<=leaf.scrollTop+24)||secs[0],b=$(`[data-v=${at.dataset.g}]`,jump);
  if(b.getAttribute('aria-pressed')==='true')return;
  $$('button',jump).forEach(x=>x.setAttribute('aria-pressed',x===b));
  jump.scrollTop=b.offsetTop-jump.clientHeight/2+b.offsetHeight/2;
}
// Redraws the preview and the open tab from the draft, keeping keyboard focus where it was
function syncDraft(){
  const el=document.activeElement,keep=$('#pane').contains(el)&&el.type==='radio'?el.name:null;
  syncPreview();
  const old=$('#pane .leaf');if(old&&$('#pane').dataset.at===pane&&pane in spot)spot[pane]=old.scrollTop;
  $('#pane').innerHTML=PANE[pane]();$('#pane').dataset.at=pane;place($('#pane'),pane);
  $$('.panes button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.v===pane));
  if(keep)$(`#pane [name=${keep}]:checked`)?.focus({preventScroll:true});
}

/* ---------- sets: pieces that came together and show as one outfit ---------- */
const many=items=>items.reduce((n,i)=>n+i.qty,0);
function setsOf(items){
  const m=new Map();for(const i of items)if(i.set)m.set(i.set,[...(m.get(i.set)||[]),i]);
  return[...m].map(([id,list])=>({id,list,name:list.reduce((a,c)=>c.u>a.u?c:a).setn}));
}
const setTitle=x=>x.name||'Set of '+many(x.list);
const grp=i=>TYPES[i.type].group,isHat=i=>HATS.includes(TYPES[i.type].id);
// Lays a set out the way it is worn: hats and extras, clothes, bottoms, socks and shoes
function outfitPic(list,tap,dim=()=>false){
  const rows=[[i=>isHat(i)||grp(i)==='extra','top'],[i=>['one','top','dress','layer','sleep'].includes(grp(i)),'mid'],[i=>grp(i)==='bottom','leg'],[i=>grp(i)==='feet','foot']];
  return`<div class="flat">${rows.map(([f,c])=>{const x=list.filter(f).sort((p,q)=>isHat(q)-isHat(p));return x.length?`<div class="${c}">${x.map(i=>{const pic=garment(i,tap?{}:{label:esc(itemName(i))})+(i.qty>1?`<b class="x">×${i.qty}</b>`:''),k=dim(i)?'dim':'';return tap?`<button type="button" class="${k}" data-do="edit-item" data-id="${i.id}" aria-label="${esc(itemName(i))}">${pic}</button>`:`<span class="${k}">${pic}</span>`}).join('')}</div>`:''}).join('')}</div>`;
}
// A set on one hanger, for the closet rail
function setHanger(list){
  const first=(...g)=>g.map(k=>list.find(i=>grp(i)===k)).find(Boolean),main=first('one','dress','top','sleep','layer'),leg=first('bottom'),lead=main||leg||list[0];
  const rest=list.filter(i=>i!==main&&i!==leg&&i!==lead).sort((p,q)=>isHat(q)-isHat(p)).slice(0,3);
  return`<div class="combo"><div class="c-main">${garment(lead,{hang:1})}</div>${main&&leg?`<div class="c-leg">${garment(leg)}</div>`:''}<div class="c-side">${rest.map(i=>garment(i)).join('')}</div></div>`;
}
function setNote(b,list){
  const st=list.map(i=>status(b,i,ui.ym)),n=st.filter(x=>x==='now').length;
  if(n===list.length)return'Ready to wear';if(n)return`${n} of ${list.length} kinds ready to wear`;
  if(st.every(x=>x==='outgrown'))return'Outgrown';
  if(st.some(x=>x==='weather'))return`Not for ${WX[weather(b.state,ui.ym)]} days`;
  return'Fits from '+ymShort(Math.min(...list.map(i=>fitWindow(b,i)[0]).filter(a=>a>ui.ym)));
}
const setSizes=list=>[...new Set(list.map(i=>i.size))].filter(i=>!SIZES[i].shoe).map(i=>SIZES[i].name).join(', ')||SIZES[list[0].size].name;
function setsBody(b){
  const all=setsOf(hung(b)).map(x=>({...x,n:x.list.filter(i=>status(b,i,ui.ym)==='now').length})),card=x=>`<section class="card set" data-set="${x.id}"><div class="set-head"><span><h3>${esc(setTitle(x))}</h3><small>${plural(many(x.list),'piece')}, ${setSizes(x.list)}. ${setNote(b,x.list)}</small></span><button type="button" class="btn small" data-do="open-set" data-id="${x.id}"><b>Edit set</b></button></div>${outfitPic(x.list,true,i=>x.n>0&&status(b,i,ui.ym)!=='now')}</section>`;
  const add='<button type="button" class="btn" data-do="add-set"><b>+ Add a set</b></button>';
  if(!all.length)return`<div class="card empty-card"><p>Clothes that came as a set show here together, as one outfit.</p>${add}</div>`;
  const now=all.filter(x=>x.n),later=all.filter(x=>!x.n);
  return`${now.map(card).join('')||`<p class="none">No sets to wear in ${ymLong(ui.ym)}.</p>`}${later.length?`<h3 class="later">Not for ${ymLong(ui.ym)}</h3>${later.map(card).join('')}`:''}${add}`;
}
const outfitView=b=>prefs().oview??(setsOf(hung(b)).length?'sets':'mix');

let setDraft=null,nest=null; // nest: which piece of the set is open in the editor, -1 for a new one
function openSet(id){
  const b=baby(),list=live(b).filter(i=>i.set===id);if(!list.length)return;
  const x=setsOf(list)[0],size=list.find(i=>!SIZES[i.size].shoe)?.size??list[0].size;
  setDraft={id,isNew:false,name:x.name,size,brand:list.every(i=>i.brand===list[0].brand)?list[0].brand:'',list:list.map(i=>({...i})),was:JSON.stringify(list)};setDraft.brand0=setDraft.brand;setSheet();
}
function newSet(){const b=baby();setDraft={id:newId(),isNew:true,name:'',size:blank(b).size,brand:'',list:[],was:'[]'};setSheet()}
function setSheet(note=''){
  const d=setDraft,b=baby(),y=$('#set-form')?sheet.scrollTop:0,typed=$('#piece')?.value||'',inSet=new Set(d.list.map(i=>i.id)),loose=hung(b).filter(i=>!i.set&&!inSet.has(i.id)),others=db.babies.filter(o=>o!==b);
  nest=null;
  openSheet(`<form id="set-form">${sheetHead(d.isNew?'Add a set':'Edit set')}
  ${d.list.length?`<div class="set-pic">${outfitPic(d.list)}</div>`:''}
  <div class="field"><label for="piece"><b>${d.list.length?'Add more pieces':'What’s in the set?'}</b></label><div class="adder"><textarea id="piece" rows="2" autocomplete="off" placeholder="White onesie with gray bears, gray pants, 2 bibs, socks">${esc(typed)}</textarea><button type="button" class="btn small" data-do="add-pieces"><b>Add</b></button></div>
    <p class="err" id="piece-err" role="alert">${esc(note)}</p><small>Put commas between pieces. If you leave out a color, it copies the piece before it.</small></div>
  <div class="item-more"><button type="button" class="btn small" data-do="pick-piece"><b>Pick from pictures</b></button>${loose.length?'<button type="button" class="btn small" data-do="loose"><b>Use clothes already in the closet</b></button>':''}</div>
  ${d.list.length?`<div class="field"><b>${plural(many(d.list),'piece')}</b><ul class="things">${d.list.map((i,k)=>`<li><button type="button" class="thing" data-do="edit-piece" data-k="${k}">${garment(i)}<span><b>${i.qty>1?i.qty+' × ':''}${esc(itemName(i))}</b><span>${SIZES[i.size].name}. Tap to change.</span></span></button><button type="button" class="icon-btn" data-do="drop-piece" data-k="${k}" aria-label="Take ${esc(itemName(i))} out of the set">×</button></li>`).join('')}</ul></div>`:''}
  <div class="two"><label class="field"><span>Size of the set</span><select id="set-size">${SIZE_ORDER.map(i=>`<option value="${i}" ${i===d.size?'selected':''}>${SIZES[i].name}</option>`).join('')}</select></label>
  <label class="field"><span>Brand <i>optional</i></span><input id="set-brand" maxlength="40" autocomplete="off" value="${esc(d.brand)}"></label></div>
  <label class="field"><span>Name <i>optional</i></span><input id="set-name" maxlength="30" autocomplete="off" placeholder="Bear set" value="${esc(d.name)}"></label>
  ${d.isNew?'':`<div class="item-more">${others.map(o=>`<button type="button" class="btn small" data-do="set-give" data-to="${o.id}"><b>Hand down to ${esc(who(o))}</b></button>`).join('')}<button type="button" class="btn small" data-do="set-pack"><b>Pack away the set</b></button><button type="button" class="btn small" data-do="set-split"><b>Split up, keep the clothes</b></button><button type="button" class="link danger" data-do="set-delete">Delete the set</button></div>`}
  <footer class="sheet-foot"><button type="submit" class="btn main"><b>Save set</b></button></footer></form>`,'setsheet');
  sheet.scrollTop=y;
}
function addPieces(){ // returns false if something typed could not be understood
  const box=$('#piece'),d=setDraft,{good,bad,size}=describeMany(box.value);
  if(size!==undefined)resizeSet(size);
  for(const w of good){const last=d.list.at(-1),like=last?{c1:last.c1,l1:last.l1,c2:last.c2,l2:last.l2}:{};const it=blank(baby(),{...like,size:d.size});fixSize(it);d.list.push(applyWords(it,w));if(w.type!==undefined&&w.size===undefined){it.size=d.size;fixSize(it)}}
  box.value=bad.join(', ');
  setSheet(bad.length?`Not sure what “${bad[0]}” is. Try a word like onesie, pants or hat, or pick it from pictures.`:'');
  return!bad.length;
}
function resizeSet(size){setDraft.size=size;for(const i of setDraft.list){i.size=size;fixSize(i)}}
// Changes every piece of the open set in the closet, with one Undo for all of them
function changeSet(fn,msg){
  const b=baby(),old=live(b).filter(i=>i.set===setDraft.id).map(i=>({...i})),undo=fn(b,old);setDraft=null;save();closeSheet();render();
  toast(msg,'Undo',()=>{undo?.();old.forEach(i=>put(b,i));save();render()});
}
function leaveSet(){
  const d=setDraft,changed=JSON.stringify(d.list)!==d.was;setDraft=null;closeSheet();
  if(changed)toast('Set not saved.','Go back',()=>{setDraft=d;setSheet()});
}
sheet.addEventListener('cancel',e=>{if($('#set-form')||(nest!==null&&$('#item-form'))){e.preventDefault();DO.close()}});

/* ---------- changes to the closet ---------- */
function put(b,it){const k=b.items.findIndex(i=>i.id===it.id),n={...it,u:stamp(b.items[k]?.u)};if(k<0)b.items.push(n);else b.items[k]=n;return n}
const bury=(b,id)=>{const k=b.items.findIndex(i=>i.id===id),old=b.items[k];b.items[k]={id,u:stamp(old.u),del:1};return old};
function handDown(id,to){
  const b=baby(),t=db.babies.find(x=>x.id===to),old=bury(b,id),n=put(t,{...old,id:newId(),packed:false});
  save();closeSheet();render();toast(`Handed down to ${who(t)}.`,'Undo',()=>{bury(t,n.id);put(b,old);save();render()});
}

/* ---------- drawing the page ---------- */
function render(){
  const b=baby();if(!b&&!['home','setup'].includes(ui.view))ui.view='home';
  keepUi();theme();
  if(ui.view==='home')app.innerHTML=homeView();
  else if(ui.view==='setup'){app.innerHTML=setupView();bindWheels(app)}
  else{
    const body={closet:()=>monthBar(b)+`<div id="closet-body">${closetBody(b)}</div><div class="fab"><button type="button" data-do="add">${icon('plus')}<b>Add clothes</b></button><button type="button" data-do="add-set"><b>Add a set</b></button></div>`,
      outfit:()=>monthBar(b)+`<div class="o-view">${radios('oview',[['sets','Sets'],['mix','Mix and match']],outfitView(b),'seg')}</div>`+(outfitView(b)==='sets'?`<div id="closet-body">${setsBody(b)}</div>`:mixTop()+`<div id="closet-body">${mixBody(b)}</div>`),ahead:()=>aheadView(b),tips:()=>tipsView(b),share:()=>shareView(b)}[ui.view]();
    app.innerHTML=frame(b,body);
    if(ui.view==='closet')bindCloset(b);if(ui.view==='outfit'&&outfitView(b)==='mix')bindMix();if(ui.view==='share')fillCode(b);
  }
}
function go(view){ui.view=view;found=null;render();scrollTo(0,0);if(!calm.matches)app.firstElementChild.classList.add('enter')}
function partial(){const b=baby(),el=$('#closet-body');const sc=$('.chips.scroll')?.scrollLeft;keepUi();if(ui.view==='closet'){el.innerHTML=closetBody(b);$('.chips.scroll').scrollLeft=sc||0;bindCloset(b)}else if(outfitView(b)==='sets')el.innerHTML=setsBody(b);
  else{el.innerHTML=mixBody(b);bindMix()}}

// Redraws without losing the place on the page or in the chart
function redraw(focus){const c=$('.chart'),x=c?.scrollLeft,y=c?.scrollTop,p=scrollY;render();scrollTo(0,p);const n=$('.chart');if(n){n.scrollLeft=x||0;n.scrollTop=y||0}if(focus)$(focus)?.focus({preventScroll:true})}
/* Moving around the add screen: up and down stays inside a step, sideways always changes the step,
   wherever the swipe starts. The next step is laid beside the open one and follows the finger. */
const stepAt=p=>PANES.findIndex(x=>x[0]===p);
let turn=null;
function beginTurn(to,dir){
  const here=pane;pane=to;const html=PANE[to]();pane=here;
  const ghost=document.createElement('div');ghost.className='sheet-page ghost';ghost.inert=true;
  ghost.innerHTML=html.replace(/ name="/g,' data-name="').replace(/ id="/g,' data-id="'); // must not join the real form
  $('#stage').append(ghost);place(ghost,to);
  $$('.panes button').forEach(x=>x.classList.toggle('coming',x.dataset.v===to));
  turn={to,dir,ghost,from:$('#pane'),next:ghost,w:$('#stage').clientWidth};dragTurn(0);
}
function dragTurn(dx){const t=turn;t.dx=dx;t.from.style.transform=`translateX(${dx}px)`;t.next.style.transform=`translateX(${dx+t.dir*t.w}px)`}
function dropTurn(){if(!turn)return;turn.ghost.remove();turn.from.style.transform='';turn=null;$$('.coming').forEach(x=>x.classList.remove('coming'))}
let settle=null; // finishes a slide early if another one starts
function endTurn(go){
  const t=turn;if(!t)return;
  const done=()=>{if(settle!==done)return;settle=null;t.slides?.forEach(a=>a.cancel());dropTurn();if(go){pane=t.to;syncDraft()}};
  settle=done;
  if(calm.matches)return done();
  const end=go?-t.dir*t.w:0,opt={duration:go?Math.max(110,230*(1-Math.abs(t.dx)/t.w)):160,easing:'cubic-bezier(.2,.7,.3,1)',fill:'forwards'};
  t.slides=[[t.from,t.dx,end],[t.next,t.dx+t.dir*t.w,end+t.dir*t.w]].map(([el,a,b])=>el.animate([{transform:`translateX(${a}px)`},{transform:`translateX(${b}px)`}],opt));
  t.slides[0].onfinish=done;
}
function travel(to){
  settle?.();const dir=Math.sign(stepAt(to)-stepAt(pane));if(!dir)return;
  if(document.activeElement?.matches?.('#pane input,#pane textarea'))document.activeElement.blur();
  beginTurn(to,dir);endTurn(true);
}
let swipe=null;
sheet.addEventListener('touchstart',e=>{
  swipe=null;if(e.touches.length!==1||!$('#stage'))return;
  if(!e.target.closest('#stage,.panes,.preview'))return;settle?.();
  swipe={x:e.touches[0].clientX,y:e.touches[0].clientY,t:e.timeStamp,side:null};
},{passive:true});
sheet.addEventListener('touchmove',e=>{
  if(!swipe)return;const dx=e.touches[0].clientX-swipe.x,dy=e.touches[0].clientY-swipe.y;
  if(swipe.side===null&&Math.hypot(dx,dy)>9)swipe.side=Math.abs(dx)>Math.abs(dy)*1.2;
  if(!swipe.side)return;
  const dir=dx<0?1:-1;
  if(dir!==swipe.dir){dropTurn();$('#pane').style.transform='';swipe.dir=dir;const to=PANES[stepAt(pane)+dir];if(to)beginTurn(to[0],dir)}
  if(turn)dragTurn(dx);else $('#pane').style.transform=`translateX(${dx*.15}px)`; // nothing further this way
  swipe.dx=dx;
},{passive:true});
const endSwipe=(e,ok)=>{
  if(!swipe)return;const{side,dx=0,t}=swipe;swipe=null;if(!side)return;
  if(!turn){$('#pane').style.transform='';return}
  const fast=Math.abs(dx)/Math.max(1,e.timeStamp-t)>.35&&Math.abs(dx)>24;
  const go=ok&&(fast||Math.abs(dx)>turn.w*.25);if(go&&document.activeElement?.matches?.('input,textarea'))document.activeElement.blur();
  endTurn(go);
};
sheet.addEventListener('touchend',e=>endSwipe(e,true));sheet.addEventListener('touchcancel',e=>endSwipe(e,false));
sheet.addEventListener('close',()=>{settle=null;swipe=null;turn=null});
const DO={
  close(){if($('#set-form'))leaveSet();else if(setDraft&&nest!==null)setSheet();else if(setDraft&&$('#loose'))setSheet();else closeSheet()},
  'add-set':()=>newSet(),'show-set'(d){prefs().oview='sets';save();go('outfit');$(`[data-set="${d.id}"]`)?.scrollIntoView({block:'center'})},'open-set':d=>openSet(d.id),'add-pieces'(){if($('#piece').value.trim())addPieces();$('#piece').focus()},
  'pick-piece'(){const last=setDraft.list.at(-1),b=baby();draft=blank(b,{...(last?{c1:last.c1,l1:last.l1,c2:last.c2,l2:last.l2}:{}),size:setDraft.size});draftNew=true;nest=-1;itemSheet()},
  'edit-piece'(d){nest=+d.k;draft={...setDraft.list[nest]};draftNew=false;itemSheet()},
  'drop-piece'(d){setDraft.list.splice(+d.k,1);setSheet()},
  loose(){const b=baby(),has=new Set(setDraft.list.map(i=>i.id)),list=hung(b).filter(i=>!i.set&&!has.has(i.id));openSheet(sheetHead('Which ones?','Back')+`<div id="loose" class="tiles">${list.map(i=>`<label><input type="checkbox" value="${i.id}"><span>${garment(i)}${esc(itemName(i))}, ${SIZES[i.size].name}</span></label>`).join('')}</div><button type="button" class="btn main" data-do="take-loose"><b>Put in the set</b></button>`,'setsheet')},
  'take-loose'(){const b=baby();for(const c of $$('#loose input:checked'))setDraft.list.push({...b.items.find(i=>i.id===c.value)});if(!setDraft.list.some(i=>i.size===setDraft.size)&&setDraft.list.length)setDraft.size=setDraft.list.find(i=>!SIZES[i.size].shoe)?.size??setDraft.size;setSheet()},
  'set-pack'(){changeSet((b,old)=>{old.forEach(i=>put(b,{...i,packed:true}))},'Set packed away. Find it under Tips.')},
  'set-split'(){changeSet((b,old)=>{old.forEach(i=>put(b,{...i,set:'',setn:''}))},'The pieces are on their own now.')},
  'set-delete'(){changeSet((b,old)=>{old.forEach(i=>bury(b,i.id))},'Set deleted.')},
  'set-give'(d){const t=db.babies.find(x=>x.id===d.to);changeSet((b,old)=>{const sid=newId(),made=old.map(i=>{bury(b,i.id);return put(t,{...i,id:newId(),set:sid,packed:false})});return()=>made.forEach(n=>bury(t,n.id))},`Handed down to ${who(t)}.`)},home:()=>go('home'),setup:()=>go('setup'),
  open(d,el){ui.baby=d.id;ui.ym=nowYM();ui.show='now';ui.group='all';const doors=$('#doors');
    if(calm.matches||!doors)return go('closet');doors.classList.add('open');$$('.go button').forEach(x=>x.disabled=true);doors.scrollIntoView({block:'center',behavior:'smooth'});setTimeout(()=>go('closet'),750)},
  async install(){const p=installPrompt;installPrompt=null;await p?.prompt();render()},
  tab:d=>go(d.v),
  babies(){const b=baby();openSheet(sheetHead('Closets','Close')+`<div class="list">${db.babies.map(x=>`<button type="button" class="btn ${x===b?'main':''}" data-do="switch" data-id="${x.id}"><b>${esc(Who(x))}</b><small>${cap(ageText(x.born,nowYM()))}, ${plural(hung(x).length,'item')}</small></button>`).join('')}<button type="button" class="btn" data-do="new-baby">${icon('plus')}<b>Add another baby</b></button></div>`)},
  switch(d){closeSheet();ui.baby=d.id;ui.ym=nowYM();lastPick=null;mixPick={};go(ui.view)},
  'new-baby'(){closeSheet();go('setup')},
  'edit-baby'(){openSheet(sheetHead('Baby’s details')+babyForm(baby()));bindWheels(sheet)},
  'ask-delete-baby'(){const b=baby();openSheet(sheetHead(`Delete ${esc(who(b))}’s closet?`)+`<p>This removes ${esc(who(b))} and ${plural(live(b).length,'item')} from this phone. It can’t be undone here, but a partner who has the closet can send it back.</p><button type="button" class="btn danger" data-do="delete-baby"><b>Delete closet</b></button>`)},
  'delete-baby'(){db.babies=db.babies.filter(x=>x!==baby());save();closeSheet();ui.baby=null;go('home');toast('Closet deleted.')},
  receive(){openSheet(sheetHead('Receive a closet')+receiveForm())},
  show(d){ui.show=d.v;partial()},group(d){ui.group=d.v;partial()},
  flip(d,el){flip($('.rail',el.parentNode),+d.d)},
  wear(d){const w=worn(),k=w.indexOf(d.v);k<0?w.push(d.v):w.splice(k,1);save();$('.mix-top').outerHTML=mixTop();$(`[data-do=wear][data-v=${d.v}]`).focus({preventScroll:true});partial()},
  'group-ahead'(){prefs().grouped=!prefs().grouped;save();redraw()},
  fold(d){const f=prefs().folded??=[],k=f.indexOf(d.v);k<0?f.push(d.v):f.splice(k,1);save();redraw(`[data-do=fold][data-v=${d.v}]`)},
  'fold-all'(d){prefs().folded=d.v==='1'?GROUPS.map(g=>g[0]):[];save();redraw()},
  shuffle(){$$('.mixer .rail').forEach(r=>{const k=r.children,c=[...k].filter(x=>x!==centered(r));centerOn(r,c[Math.floor(Math.random()*c.length)],true)})},
  add(d){addItem(d.type&&+d.type,d.size&&+d.size)},
  'edit-item':d=>editItem(d.id),
  qty(d){draft.qty=Math.min(99,Math.max(1,draft.qty+ +d.d));syncDraft();$(`[data-do=qty][data-d="${d.d}"]`).focus()},
  pane:d=>travel(d.v),jump(d){const l=$('#pane .leaf');l.scrollTo({top:$(`section[data-g=${d.v}]`,l).offsetTop,behavior:calm.matches?'instant':'smooth'})},
  pack(d){const b=baby(),it=b.items.find(i=>i.id===d.id);put(b,{...it,packed:true});save();closeSheet();render();toast('Packed away. Find it under Tips.','Undo',()=>DO.unpack(d))},
  'pack-all'(){const b=baby(),ids=hung(b).filter(i=>fitWindow(b,i)[1]<nowYM()).map(i=>i.id);ids.forEach(id=>put(b,{...b.items.find(i=>i.id===id),packed:true}));save();render();toast(`${ids.length} packed away.`,'Undo',()=>{ids.forEach(id=>put(b,{...b.items.find(i=>i.id===id),packed:false}));save();render()})},
  unpack(d){const b=baby(),it=b.items.find(i=>i.id===d.id);put(b,{...it,packed:false});save();closeSheet();render()},
  hand(d){const b=baby();openSheet(sheetHead('Where should it go?')+`<div class="list">${db.babies.filter(x=>x!==b).map(x=>`<button type="button" class="btn" data-do="give" data-id="${d.id}" data-to="${x.id}"><b>Hand down to ${esc(who(x))}</b></button>`).join('')}<button type="button" class="btn" data-do="pack" data-id="${d.id}"><b>Pack away</b></button></div>`)},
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
    const whose=sending(baby()).map(b=>who(b)+'’s').join(' and '),text=`Here’s ${whose} closet. Copy this whole message, open Baby’s Closet, tap Share (or “Get a closet from my partner” if it’s new), and paste it there.\n\n${code}`;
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
  else if(t.name==='g')theme(+t.value); // show the colors right away
  else if(t.id==='set-name')setDraft.name=t.value;
  else if(t.id==='set-brand')setDraft.brand=t.value;
  else if(t.id==='set-size'){resizeSet(+t.value);setSheet()}
  else if(t.name==='oview'){prefs().oview=t.value;save();render()}
  else if(t.id==='all-send'){ui.allSend=t.checked;render()}
  else if(t.id==='paste'){$('#paste-err').textContent='';$('#found').innerHTML='';$('#read-code').hidden=false;found=null}
  else if(t.id==='say'){
    const d=describe(t.value);if(!Object.keys(d).length)return;
    applyWords(draft,d);
    followDraft();syncPreview();clearTimeout(sayTimer);sayTimer=setTimeout(()=>{if($('#pane'))syncDraft()},160);
  }
  else if(t.form?.id==='item-form'){
    if(['brand','notes','text'].includes(t.name)){draft[t.name]=t.value;if(t.name==='text')syncPreview();return}
    if(t.name==='colorOf')colorOf=t.value;else draft[t.name]=+t.value;
    if(t.name==='type')fixSize();
    if((t.name==='type'||t.name==='pat')&&!(t.name==='pat'&&draft.pat&&draft.c2===draft.c1&&draft.l2===draft.l1)){
      syncPreview();const g=t.closest('section').dataset.g;$$('#pane .jump button').forEach(x=>x.classList.toggle('mine',x.dataset.v===g));return;
    }
    // a pattern in the same color as the clothes would be invisible
    if(t.name==='pat'&&draft.pat&&draft.c2===draft.c1&&draft.l2===draft.l1){draft.c2=draft.c1===0?10:0;draft.l2=0}
    syncDraft();
  }
});
document.addEventListener('submit',e=>{
  e.preventDefault();const f=e.target;
  if(f.id==='baby-form'){
    const val=n=>+$(`[data-wheel=${n}]`,f).dataset.val,born=val('y')*12+val('m'),name=f.elements.name.value.trim(),err=$('.err',f);
    if(born>nowYM()+10){err.textContent='That due month is too far away. Pick one within 10 months.';return}
    let b=db.babies.find(x=>x.id===f.dataset.id);
    const isNew=!b;
    if(isNew){b={id:newId(),nudge:1,g:0,items:[]};db.babies.push(b)}
    Object.assign(b,{name,born,state:f.elements.state.value,g:+f.elements.g.value,u:stamp(b.u)});
    if(!isNew)b.nudge=+f.elements.nudge.value;
    save();navigator.storage?.persist?.().catch(()=>{});ui.baby=b.id;if(isNew){ui.ym=nowYM();ui.show='now';ui.group='all'}
    closeSheet();isNew?go('closet'):render();
  }
  if(f.id==='set-form'){
    const d=setDraft,b=baby();if($('#piece').value.trim()&&!addPieces())return;
    if(!d.list.length)return void($('#piece-err').textContent='Add at least one piece.');
    const name=d.name.trim(),brand=d.brand.trim(),keep=new Set(d.list.map(i=>i.id)),same=(x,y)=>JSON.stringify({...x,u:0})===JSON.stringify({...y,u:0});
    for(const i of live(b).filter(i=>i.set===d.id&&!keep.has(i.id)))put(b,{...i,set:'',setn:''}); // taken out: stays in the closet by itself
    for(const i of d.list){const n={...i,id:i.id||newId(),set:d.id,setn:name,brand:!i.brand||i.brand===d.brand0?brand:i.brand},old=b.items.find(x=>x.id===n.id);if(!old||!same(old,n))put(b,n)}
    if(!save())return;setDraft=null;closeSheet();prefs().oview='sets';save();
    go('outfit');$(`[data-set="${d.id}"]`)?.scrollIntoView({block:'center',behavior:calm.matches?'instant':'smooth'});
    return toast(`${name||'Set'} saved with ${plural(many(d.list),'piece')}.`);
  }
  if(f.id==='item-form'&&nest!==null&&setDraft){
    const it={...draft,text:draft.text.trim(),brand:draft.brand.trim(),notes:draft.notes.trim()};
    if(nest<0)setDraft.list.push(it);else setDraft.list[nest]=it;
    return setSheet();
  }
  if(f.id==='item-form'){
    const b=baby(),more=e.submitter?.value==='more',it=put(b,{...draft,id:draft.id||newId(),text:draft.text.trim(),brand:draft.brand.trim(),notes:draft.notes.trim()});
    if(!save())return;lastPick=it.id;
    if(ui.view==='closet'){const s=status(b,it,ui.ym);if(ui.show!=='all'&&ui.show!==s)ui.show=s;if(ui.group!=='all')ui.group=TYPES[it.type].group}
    if(more){draft={...draft,notes:'',text:'',qty:1};delete draft.id;$('#say').value='';pane='kind';syncDraft();render();toast('Saved. Ready for the next one.')}
    else{closeSheet();render();const[a]=fitWindow(b,it);toast(ui.ym<a?`Saved. It fits from ${ymLong(a)}.`:'Saved.')}
  }
});
sheet.addEventListener('keydown',e=>{if((e.target.id==='say'||e.target.name==='text')&&e.key==='Enter'){e.preventDefault();e.target.blur()}});
sheet.addEventListener('keydown',e=>{
  if(e.key!=='Enter'||e.shiftKey)return;
  if(e.target.id==='piece'){e.preventDefault();DO['add-pieces']()}else if(['set-name','set-brand'].includes(e.target.id)){e.preventDefault();e.target.blur()}
});
sheet.addEventListener('click',e=>{if(e.target===sheet&&!sheet.matches('.full,.setsheet'))closeSheet()});

render();

/* ---------- offline copy, and updates only when asked ---------- */
const sw=navigator.serviceWorker;
if(sw){
  sw.getRegistration().then(reg=>{
    if(!reg)return sw.register('sw.js'); // first visit: save a copy of the app on the phone
    reg.active?.postMessage('tidy');
  }).catch(()=>{});
}
const newerThan=(a,b)=>{const x=a.split('.').map(Number),y=b.split('.').map(Number);for(let i=0;i<3;i++)if(x[i]!==y[i])return x[i]>y[i];return false};
DO['check-update']=async()=>{
  if(!navigator.onLine)return toast('You’re offline. Try again when you have a connection.');
  openSheet(sheetHead('Updates','Close')+'<p role="status">Checking for a new version…</p>','upd');
  const mine=$('#sheet-title');let info=null;
  try{const res=await fetch('version.json?t='+Date.now(),{cache:'no-store',signal:AbortSignal.timeout?.(15000)});if(res.ok)info=await res.json()}catch{}
  if(!sheet.open||$('#sheet-title')!==mine)return; // closed while waiting
  if(!info)return openSheet(sheetHead('Updates','Close')+'<p>Couldn’t check right now. Try again in a few minutes.</p>','upd');
  if(!newerThan(info.version,VERSION))return openSheet(sheetHead('Updates','Close')+`<p>You have the latest version, ${VERSION}.</p>`,'upd');
  const news=(info.changes||[]).filter(c=>newerThan(c.version,VERSION));
  openSheet(sheetHead('Update the app?','Close')+`<p>Version ${esc(info.version)} is ready. You have ${VERSION}.</p>
    ${news.length?`<div class="news">${news.map(c=>`<h3>New in ${esc(c.version)}</h3><ul>${c.notes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul>`).join('')}</div>`:''}
    <p class="note">Your closets stay as they are.</p><p class="err" id="upd-err" role="alert"></p>
    <div class="yesno"><button type="button" class="btn" data-do="close"><b>Not now</b></button><button type="button" class="btn main" data-do="do-update"><b>Yes, update</b></button></div>`,'upd');
};
DO['do-update']=async(d,el)=>{
  el.disabled=true;el.innerHTML='<b>Updating…</b>';$('#upd-err').textContent='';let ok=false;
  try{
    const reg=await sw.getRegistration();
    await reg.update().catch(()=>{});
    const next=reg.installing||reg.waiting;
    if(next)await Promise.race([new Promise(done=>{const t=()=>['activated','redundant'].includes(next.state)&&done();next.addEventListener('statechange',t);t()}),new Promise(done=>setTimeout(done,8000))]);
    const{port1,port2}=new MessageChannel();
    const answer=await Promise.race([new Promise(done=>{port1.onmessage=e=>done(e.data);reg.active.postMessage('update',[port2])}),new Promise(done=>setTimeout(()=>done({}),60000))]);
    ok=!!answer.version&&answer.version!==VERSION;
  }catch{}
  if(ok)return location.reload();
  if($('#upd-err')){$('#upd-err').textContent='The update didn’t finish. Your app still works as before. Try again in a few minutes.';el.disabled=false;el.innerHTML='<b>Try again</b>'}
};
