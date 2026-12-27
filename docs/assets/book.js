// 全章共通の動作：明暗の切替え、節の目次、読書位置、数式の表示
{
const root=document.documentElement,names={auto:'自動',light:'明るい',dark:'暗い'},btn=document.querySelector('.theme');
let theme='auto';try{theme=localStorage.getItem('theme')||'auto'}catch(e){}
if(!names[theme])theme='auto';
const show=()=>{theme==='auto'?delete root.dataset.theme:root.dataset.theme=theme;btn.textContent='表示：'+names[theme]};
btn.onclick=()=>{const k=Object.keys(names);theme=k[(k.indexOf(theme)+1)%3];try{localStorage.setItem('theme',theme)}catch(e){}show()};
show();

const toc=document.querySelector('.toc'),heads=[...document.querySelectorAll('article h2')];
if(toc)heads.forEach((h,i)=>{h.id||='s'+(i+1);const a=document.createElement('a');a.href='#'+h.id;a.textContent=h.textContent;toc.append(a)});
const bar=document.querySelector('.bar'),links=toc?[...toc.querySelectorAll('a')]:[];
const pos=()=>{const max=root.scrollHeight-innerHeight;if(bar)bar.style.transform=`scaleX(${max>0?scrollY/max:0})`;
  let k=-1;heads.forEach((h,i)=>{if(h.getBoundingClientRect().top<130)k=i});links.forEach((a,i)=>a.classList.toggle('on',i===k))};
addEventListener('scroll',pos,{passive:true});pos();

const article=document.querySelector('article');
if(article&&window.renderMathInElement)renderMathInElement(article,{throwOnError:false,delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}]});
}
