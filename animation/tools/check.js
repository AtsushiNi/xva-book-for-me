// node animation/tools/check.js 003
// 全説明の終わりの絵で文字の重なり・はみ出しを調べ、縮小した一覧画像を作り、音つきの再生も試す。問題があれば終了コード1
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const ch=process.argv[2],A=path.resolve(__dirname,'..'),dir=`${A}/build/ch-${ch}`,kx=`${A}/.cache/katex/`,shots=`${dir}/check`;
const type={'.html':'text/html','.js':'text/javascript','.mp3':'audio/mpeg'};let ng=0;const bad=s=>{ng++;console.log('NG '+s)};
fs.rmSync(shots,{recursive:true,force:true});fs.mkdirSync(shots,{recursive:true});
const srv=http.createServer((q,r)=>{const f=path.join(dir,path.normalize(q.url.split('?')[0]));fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':type[path.extname(f)]||'application/octet-stream'});r.end(b)})});
const open=async(b,o)=>{const p=await b.newPage(o);p.on('pageerror',e=>bad('script: '+e.message));
  await p.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({path:kx+new URL(r.request().url()).pathname.split('katex@0.16.11/')[1],headers:{'access-control-allow-origin':'*'}}));
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(800);
  if(!await p.evaluate(()=>!!window.katex))bad('KaTeX を読めない');return p};
const look=k=>{const s=document.getElementById('stage').getBoundingClientRect(),o=[],T=[...document.querySelectorAll('#art text,.eq')].filter(e=>{let v=1;for(let x=e;x&&x.id!=='stage';x=x.parentElement)v*=+getComputedStyle(x).opacity;return v>.15}).map(e=>[e.classList.contains('eq')?'数式':e.textContent,e.getBoundingClientRect()]);
  T.forEach(([t,r],i)=>{if(r.left<s.left-1||r.right>s.right+1||r.top<s.top-3||r.bottom>s.bottom+3)o.push('はみ出し '+t);T.slice(i+1).forEach(([u,q])=>{const w=Math.min(r.right,q.right)-Math.max(r.left,q.left),h=Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top);if(w>3&&h>r.height*.3)o.push('重なり '+t+' | '+u)})});
  if(document.querySelector('.katex-error'))o.push('数式の誤り');if(document.documentElement.scrollWidth>innerWidth)o.push('横にあふれる');return o.map(x=>`場面${__steps[k].i+1}-${__steps[k].j+1} ${x}`)};
async function scan(b,W,theme,part){const p=await open(b,{viewport:{width:W,height:900},colorScheme:theme}),n=await p.evaluate(()=>__steps.length),half=Math.ceil(n/2),im=[];
  if(!part)await p.screenshot({path:`${shots}/first-${W}.png`});
  for(let k=part*half;k<Math.min(n,(part+1)*half);k++){await p.evaluate(k=>__go((__steps[k+1]?.at??__end)-.05,false),k);(await p.evaluate(look,k)).forEach(x=>bad(`${W}px ${x}`));im.push((await p.locator('#stage').screenshot()).toString('base64'))}
  for(let s=0;s<im.length;s+=16){const q=await b.newPage({viewport:{width:1500,height:300}});await q.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(4,1fr);gap:4px;background:#888">${im.slice(s,s+16).map(x=>`<img style="width:100%" src="data:image/png;base64,${x}">`).join('')}`);await q.screenshot({path:`${shots}/sheet-${W}-${part}${s/16}.png`,fullPage:true});await q.close()}}
async function play(b){const p=await open(b,{viewport:{width:760,height:900}}),at=()=>p.evaluate(()=>({T:__T(),a:__au.currentTime,paused:__au.paused,s:S.findIndex(s=>__T()<s.end),d:__T()-S[S.findIndex(s=>__T()<s.end)].t0-__au.currentTime}));
  const ok=(c,m)=>c?console.log('OK '+m):bad(m);await p.click('#big');await p.waitForTimeout(2500);let x=await at();ok(!x.paused&&x.T>1.2&&Math.abs(x.d)<.3,'音つきで再生し、図と音がそろう');
  await p.evaluate(()=>__go(S[1].t0-1,true));await p.waitForTimeout(3500);x=await at();ok(!x.paused&&x.s===1&&Math.abs(x.d)<.3,'次の場面へ続けて進む');
  await p.click('#rate');await p.click('#rate');const t=x.T;await p.waitForTimeout(2500);x=await at();ok(x.T-t>3&&Math.abs(x.d)<.4,'1.5倍速でもそろう');
  await p.evaluate(()=>__go(__end-1,true));await p.waitForTimeout(2500);x=await at();ok(x.paused,'最後で止まる');
  const len=await p.evaluate(()=>Promise.all(S.map((s,i)=>new Promise(r=>{const a=new Audio(`voice/${String(i+1).padStart(2,'0')}.mp3`);a.onloadedmetadata=()=>r(Math.abs(a.duration-(s.end-s.t0)));a.onerror=()=>r(99)}))));ok(len.every(d=>d<.3),'全場面の音の長さが voice.js と合う')}
srv.listen(0,'127.0.0.1',async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
  try{await play(b);await Promise.all([scan(b,760,'light',0),scan(b,760,'light',1),scan(b,390,'dark',0),scan(b,390,'dark',1)])}catch(e){bad(e.message)}
  await b.close();srv.close();console.log(ng?`${ng}件の問題`:'問題なし','→ 一覧画像を目で見る:',shots);process.exit(ng?1:0)});
