// node animation/tools/build.js 003 [--prev URL] [--next URL]
// ひな形・共用部品・章の場面を animation/build/ch-NNN にまとめ、字幕を caps.json に書き出す
const fs=require('fs'),path=require('path'),A=path.resolve(__dirname,'..'),[,,ch,...rest]=process.argv;
if(!/^\d{3}$/.test(ch||'')){console.error('章番号を3桁で指定する（例 003）');process.exit(1)}
const opt=k=>{const i=rest.indexOf(k);return i<0?'':rest[i+1]},src=`${A}/ch-${ch}`,out=`${A}/build/ch-${ch}`,n=+ch;
fs.mkdirSync(out,{recursive:true});
const m=JSON.parse(fs.readFileSync(`${src}/meta.json`,'utf8')),esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const link=(u,k)=>u?`<a href="${esc(u)}">第${k}章のアニメーション</a>`:'';
const v={TITLE:esc(m.title),SEARCH:esc(m.search),H1:esc(m.h1),N:n,LINKS:[link(opt('--prev'),n-1),link(opt('--next'),n+1)].filter(Boolean).join('　')};
fs.writeFileSync(`${out}/index.html`,fs.readFileSync(`${A}/common/template.html`,'utf8').replace(/\{\{(\w+)\}\}/g,(_,k)=>v[k]));
for(const f of['lib.js','player.js'])fs.copyFileSync(`${A}/common/${f}`,`${out}/${f}`);
fs.copyFileSync(`${src}/scenes.js`,`${out}/scenes.js`);
const S=new Function(fs.readFileSync(`${out}/lib.js`,'utf8')+fs.readFileSync(`${out}/scenes.js`,'utf8')+';return S')();
const caps=S.map(s=>s.cap);fs.writeFileSync(`${out}/caps.json`,JSON.stringify(caps));
console.log(`ch-${ch}: ${S.length}場面 ${caps.flat().length}説明 ${caps.flat().join('').length}字 → ${out}`);
