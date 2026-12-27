// 描画の部品。座標は 600×420。色：i/fi/li=受取り・正、o/fo/lo=支払い・負
const nf=(v,d=0)=>(v<0?'−':'')+Math.abs(v).toLocaleString('ja-JP',{minimumFractionDigits:d,maximumFractionDigits:d});
const mix=(a,b,p)=>a+(b-a)*p;
const t=(x,y,s,c='',o=1,z=22)=>o<=0?'':`<text x="${x}" y="${y}" class="${c}" font-size="${z}" opacity="${o}">${s}</text>`;
const g=(o,s,x=0,y=0)=>o<=0?'':`<g opacity="${o}" transform="translate(${x} ${y})">${s}</g>`;
const ln=(x1,y1,x2,y2,c='ax',o=1)=>o<=0?'':`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${c}" opacity="${o}"/>`;
const rc=(x,y,w,h,c='bx',o=1,r=0)=>o<=0||h<=0||w<=0?'':`<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${c}" opacity="${o}" rx="${r}"/>`;
// p まで伸びる線
const dr=(d,c,p)=>p<=0?'':`<path d="${d}" class="${c}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${1-p}"/>`;
// 縦の矢印。k は i か o
const ar=(x,y0,y1,k,p=1,o=1)=>{if(p<=0||o<=0)return'';const y=mix(y0,y1,p),s=y1<y0?-1:1;return `<g opacity="${o}"><line x1="${x}" x2="${x}" y1="${y0}" y2="${y-s*10}" class="l${k}"/><path d="M${x} ${y}l-9 ${-s*15}h18z" class="f${k}"/></g>`};
const har=(x0,x1,y,p,c='ax',f='fk')=>{if(p<=0)return'';const x=mix(x0,x1,p),s=x1<x0?-1:1;return `<line x1="${x0}" x2="${x-s*8}" y1="${y}" y2="${y}" class="${c}"/><path d="M${x} ${y}l${-s*14} -8v16z" class="${f}"/>`};
const bankA=(x,y)=>`<g transform="translate(${x} ${y})"><path class="fk" d="M-50 -38L0 -66L50 -38v8H-50z"/><path class="fk" d="M-42 -24h14V20h-14zM-20 -24h14V20h-14zM6 -24h14V20H6zM28 -24h14V20H28zM-50 25h100v10H-50z"/>${t(0,62,'銀行A','t m')}</g>`;
const corpB=(x,y)=>`<g transform="translate(${x} ${y})"><rect class="fk" x="-34" y="-66" width="68" height="101"/>${[0,1,2,3].map(r=>[0,1,2].map(c=>`<rect class="fb" x="${-24+c*18}" y="${-56+r*20}" width="12" height="11"/>`).join('')).join('')}${t(0,62,'法人B','t m')}</g>`;
const pill=(x,y,s,k,o=1,w)=>{w=w||s.length*22+24;return o<=0?'':`<g opacity="${o}"><rect x="${x-w/2}" y="${y-20}" width="${w}" height="40" rx="20" class="f${k}"/>${t(x,y+8,s,'w m')}</g>`};
const axis3=(y,l=['今日','1年後','2年後'],xs=[110,310,510])=>ln(30,y,585,y)+xs.map((x,i)=>ln(x,y-6,x,y+6)).join('')+'';
const PATH='M0 0l12 -8 12 5 12 -14 12 6 12 -10 12 12 12 -18 12 4 12 -14 12 9 12 -16 12 -6 12 8 12 -13';// 180 → −55

// 満期の損益図（1.4 と最後の場面で使う）
const px=s=>90+(s-700)*.75, py=v=>205-v*.125;


const tile=(x,y,w,s,k='t',o=1,h=52,z=23)=>g(o,rc(x-w/2,y-h/2,w,h,'bx',1,10)+t(x,y+8,s,k+' m',1,z));
const bankH=(x,y)=>corpB(x,y).replace('法人B','金融機関H');
// 株式と借入れの受払いを棒で示す。a1,a2=二本の高さの進み、n=差引きの濃さ
const flow=(x,ti,pr,st,lo,net,a1,a2,n,o=1,k=1.7,bs=205)=>{const b=(X,v,p,s)=>{const h=Math.abs(v)*k*p,c=v>0?'i':'o';return p<=0?'':rc(X-24,v>0?bs-h:bs,48,h,'f'+c)+t(X,v>0?bs-Math.abs(v)*k-10:bs+Math.abs(v)*k+24,(v>0?'+':'−')+Math.abs(v),c+' m',p)+t(X,v>0?bs+26:bs-12,s,'m',p,20)};
return g(o,t(x,24,ti,'t m',1,22)+t(x,50,pr,'m',1,20)+ln(x-64,bs,x+64,bs)+b(x-32,st,a1,'株式')+b(x+32,lo,a2,'借入れ')+t(x,372,net,(net[0]=='+'?'i':net[0]=='−'?'o':'t')+' m',n,27))};
// 二期間の木。節の中に株価と価値を書く
const N2=[[75,210,100],[300,125,120],[300,295,80],[525,55,140],[525,210,100],[525,365,60]];
const E2=[[0,1],[0,2],[1,3],[1,4],[2,4],[2,5]];
const tree2=(v,vo,ho=()=>1,no=()=>1)=>E2.map(([p,q],i)=>ln(N2[p][0]+62,N2[p][1],N2[q][0]-62,N2[q][1],'ax',Math.min(no(p),no(q))*ho(i))).join('')
+N2.map(([x,y,s],i)=>g(no(i),rc(x-62,y-34,124,68,'bx',1,10)+t(x,vo(i)>0?y-6:y+8,'株価 '+s,'m',1,21)+t(x,y+23,'価値 '+v[i],(v[i]>0?'i':'t')+' m',vo(i),22))).join('');
