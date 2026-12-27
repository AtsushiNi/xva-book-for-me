{
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
// 時間の基準は読み上げの長さ（voice.js の VOICE）
let T0=0;const steps=[];
S.forEach((s,i)=>{s.t0=T0;s.at=s.cap.map((c,j)=>{const at=T0;steps.push({i,j,at});T0+=VOICE[i][j];return at});s.end=T0;s.pace=s.cap.map((c,j)=>Math.min(1.7,Math.max(1,VOICE[i][j]/(c.length/7.5+1.8))))}); // pace：図の動く間合いを話す長さに合わせる
const total=T0;let T=0,on=false,rate=1,snd=true,cur=-1,last=0,poster=true,eq=[];
const mmss=x=>Math.floor(x/60)+':'+String(Math.floor(x%60)).padStart(2,'0');
const stepAt=x=>{let k=0;while(k+1<steps.length&&steps[k+1].at<=x+1e-6)k++;return k};

// 音声。場面ごとの mp3 を先に全部受け取り、一つの再生器で順に鳴らす
const au=new Audio();au.preload='auto';au.preservesPitch=true;const urls={};let loaded=-1,bad=false,wait=0;
const file=i=>urls[i]??=fetch('voice/'+String(i+1).padStart(2,'0')+'.mp3').then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>URL.createObjectURL(new Blob([b],{type:'audio/mpeg'})));
const lost=()=>{bad=true;$('snd').textContent='音声なし（読込み失敗）'};
const ready={};
const want=i=>{if(i<S.length&&!bad)file(i).then(u=>ready[i]=u).catch(lost)};
function play(){au.muted=!snd;au.defaultPlaybackRate=au.playbackRate=rate;au.play().catch(e=>{if(e.name==='NotAllowedError')set(false)})}
function sync(){ // 場面 cur の音を、いまの時刻から鳴らす。用意ができていれば true
  if(!ready[cur]){want(cur);return false}
  if(loaded!==cur){loaded=cur;au.src=ready[cur];au.currentTime=T-S[cur].t0}
  if(on&&au.paused&&!au.ended)play();
  return true}
const seek=()=>{if(loaded===cur&&loaded>=0)try{au.currentTime=T-S[cur].t0}catch(e){}};

function draw(){
  const k=stepAt(T),{i,j}=steps[k],s=S[i],see=poster?s.end:T;
  const a=(n,d=0,l=.8)=>{if(n>=s.at.length||see<s.at[n])return 0;if(calm)return 1;const x=Math.min(1,Math.max(0,(see-s.at[n]-d*s.pace[n])/l));return x*x*(3-2*x)};
  if(i!==cur){cur=i;$('sec').textContent=s.sec;$('name').textContent=s.name;
    $('eqs').innerHTML='';eq=(s.eq||[]).map(e=>{const el=document.createElement('div');el.className='eq';el.style.left=e.x/6+'%';el.style.top=e.y/4.2+'%';if(e.s)el.style.fontSize=e.s+'cqw';
      if(window.katex)katex.render(e.tex,el,{throwOnError:false});else el.textContent=e.tex;$('eqs').append(el);return[el,e]});
    document.querySelectorAll('#list button').forEach((b,n)=>{b.classList.toggle('on',n===i);n===i?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current')})}
  $('art').innerHTML=s.d(a);eq.forEach(([el,e])=>el.style.opacity=a(e.n,.3)*(e.out?1-a(e.out,0,.5):1));
  if($('cap').textContent!==s.cap[j])$('cap').textContent=s.cap[j];
  $('seek').value=T;$('time').textContent=mmss(T)+' / '+mmss(total);
}
let raf=0;
function set(v){on=v;$('play').textContent=on?'停止':'再生';$('big').hidden=!poster;
  if(on){last=performance.now();raf++;const id=raf;if(!bad)sync();requestAnimationFrame(n=>tick(n,id))}else au.pause()}
function tick(now,id){if(!on||id!==raf)return;const dt=Math.min(.1,Math.max(0,(now-last)/1000))*rate;last=now;
  let go=true;
  if(!bad){
    if(!sync())go=false;                                   // 受信を待つ
    else if(au.paused||au.readyState<3||au.seeking){if(!au.ended)go=(wait+=dt/rate)>4}  // 再生の準備を待つ（最長4秒）
    else{wait=0;const m=S[cur].t0+au.currentTime;if(Math.abs(m-T)>.12&&m<S[cur].end)T=m}
  }
  if(go){const was=cur;T+=dt;if(T>=total){T=total-.01;draw();set(false);return}draw();if(cur!==was){want(cur+1);if(!bad)sync()}}
  requestAnimationFrame(n=>tick(n,id))}
function toggle(){if(!on){if(T>=total-.1)go(0,false);poster=false;draw();want(cur+1)}set(!on)}
function go(x,p=on){poster=false;T=Math.min(total-.01,Math.max(0,x));draw();seek();want(cur+1);wait=0;set(p)}
const jump=d=>{const k=stepAt(T);go(steps[Math.min(steps.length-1,Math.max(0,d<0&&T-steps[k].at>1.5?k:k+d))].at)};
$('seek').max=total;
$('list').innerHTML=S.map(s=>`<button type="button"><b>${s.sec}　${s.name}</b><span>${s.cap.join('')}</span></button>`).join('');
[...$('list').children].forEach((b,i)=>b.onclick=()=>{go(S[i].at[0],true);$('player').scrollIntoView({block:'start',behavior:calm?'auto':'smooth'})});
$('play').onclick=toggle;$('stage').onclick=toggle;$('prev').onclick=()=>jump(-1);$('next').onclick=()=>jump(1);
$('seek').oninput=e=>go(+e.target.value);
const label=()=>{$('rate').textContent=rate+'倍';if(!bad)$('snd').textContent=snd?'音声あり':'音声なし';au.muted=!snd;au.defaultPlaybackRate=au.playbackRate=rate};
$('rate').onclick=()=>{const r=[1,1.25,1.5,2,.75];rate=r[(r.indexOf(rate)+1)%r.length];label()};
$('snd').onclick=()=>{snd=!snd;label()};
addEventListener('keydown',e=>{if(e.target.closest('button,input')||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key===' '){e.preventDefault();toggle()}if(e.key==='ArrowRight')jump(1);if(e.key==='ArrowLeft')jump(-1)});
// 字幕欄の高さを、いちばん長い字幕に合わせておく
const fit=()=>{const c=$('cap'),was=c.textContent;c.style.minHeight=0;let h=0;S.forEach(s=>s.cap.forEach(x=>{c.textContent=x;h=Math.max(h,c.offsetHeight)}));c.textContent=was;c.style.minHeight=h+'px'};
let wide=0;const ro=new ResizeObserver(()=>{const w=$('player').clientWidth;if(w!==wide){wide=w;fit()}});ro.observe($('player'));document.fonts?.ready.then(fit);
const hot=window.claude?.hot;hot?.snapshot(()=>({T,rate,snd,poster}));
const start=d=>{if(d&&d.poster===false){poster=false;T=Math.min(total-.01,d.T||0);rate=d.rate||1;snd=d.snd!==false}label();draw();set(false);want(cur)};
hot?.ready?hot.ready(start):start(hot?.data??{});
window.__go=go;window.__steps=steps;window.__end=total;window.__au=au;window.__T=()=>T;
}
