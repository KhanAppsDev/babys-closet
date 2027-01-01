// Shows a closet code as QR, and reads it with the camera. Long codes are split over several QR codes
// that take turns on screen; the other phone collects them in any order.
import qrcode from'./qrcode.js';
const A='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',PART=400;
export const canShow=code=>code.length<=PART*61;
export function frames(code){
  const n=Math.ceil(code.length/PART),len=Math.ceil(code.length/n),id=code.slice(8,14); // the code's checksum names the set
  return Array.from({length:n},(_,i)=>'BCQ'+A[i]+A[n]+id+code.slice(i*len,(i+1)*len));
}
export function drawQr(text,version=0){
  const q=qrcode(version,'L');q.addData(text,'Byte');q.make();
  const n=q.getModuleCount();let d='';
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x)){let w=1;while(x+w<n&&q.isDark(y,x+w))w++;d+=`M${x} ${y}h${w}v1h-${w}z`;x+=w-1}
  return{version:(n-17)/4,svg:`<svg viewBox="-4 -4 ${n+8} ${n+8}" shape-rendering="crispEdges" role="img" aria-label="Closet QR code"><path fill="#fff" d="M-4-4h${n+8}v${n+8}h-${n+8}z"/><path d="${d}"/></svg>`};
}
// Returns a stop function
export function play(el,code,onFrame){
  const f=frames(code),v=drawQr(f[0]).version,pics=f.map(t=>drawQr(t,v).svg);let i=0,lock;
  const show=()=>{el.innerHTML=pics[i];onFrame?.(i,f.length)};show();
  const t=f.length>1&&setInterval(()=>{i=(i+1)%f.length;show()},350);
  navigator.wakeLock?.request('screen').then(l=>lock=l,()=>{});
  return()=>{clearInterval(t);lock?.release()};
}
// Feed it scanned texts; returns the whole code once every part is in
export function collector(){
  let id='',parts=[];
  return text=>{
    if(/^BC1[ZR][0-9A-Za-z]{10}/.test(text))return{code:text,got:1,of:1};
    const m=/^BCQ([0-9A-Za-z])([0-9A-Za-z])([0-9A-Za-z]{6})([0-9A-Za-z]+)$/.exec(text);if(!m)return null;
    const i=A.indexOf(m[1]),n=A.indexOf(m[2]);if(i>=n)return null;
    if(m[3]+n!==id){id=m[3]+n;parts=Array(n).fill('')}
    parts[i]=m[4];const got=parts.filter(Boolean).length;
    return{got,of:n,code:got===n?parts.join(''):null};
  };
}
const loadReader=()=>window.jsQR?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='jsqr.js';s.onload=ok;s.onerror=()=>no(new Error('The scanner didn’t load. Close the app, reopen it, and try again.'));document.head.append(s)});
export async function scan(video,onRead){
  if(!navigator.mediaDevices?.getUserMedia)throw new Error('This browser can’t use the camera. Paste the code instead.');
  let on=true,stream;const stop=()=>{on=false;stream?.getTracks().forEach(t=>t.stop());video.srcObject=null};
  await loadReader();
  try{stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:960}}})}
  catch(e){throw new Error(e.name==='NotAllowedError'?'The camera is blocked. Allow it for this app in your phone’s settings, or paste the code instead.':'No camera is available. Paste the code instead.')}
  if(!video.isConnected){stop();return stop}
  video.srcObject=stream;video.setAttribute('playsinline','');video.muted=true;await video.play().catch(()=>{});
  const c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});c.width=c.height=640;
  const tick=()=>{
    if(!on)return;
    if(video.videoWidth){
      const s=Math.min(video.videoWidth,video.videoHeight);x.drawImage(video,(video.videoWidth-s)/2,(video.videoHeight-s)/2,s,s,0,0,640,640);
      const r=window.jsQR(x.getImageData(0,0,640,640).data,640,640,{inversionAttempts:'dontInvert'});if(r?.data)onRead(r.data);
    }
    setTimeout(tick,30);
  };tick();return stop;
}
