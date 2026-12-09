import {products,config} from './catalog.js';
export const $=s=>document.querySelector(s);
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const url=(path,params={})=>'#/'+path+(Object.keys(params).length?'?'+new URLSearchParams(params):'');
export const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:config.currency,maximumFractionDigits:0}).format(n);
export const product=id=>products.find(p=>p.id===id);
export const details=p=>url('product/'+p.slug);
export const arrow='<span aria-hidden="true">↗</span>';
export const link=(s,u,cls='textlink')=>'<a class="'+cls+'" href="'+esc(u)+'">'+s+' '+arrow+'</a>';
export const btn=(s,u,cls='primary')=>link(s,u,'button '+cls);
export const img=(p,attr='')=>'<img src="'+p.image+'" alt="'+esc(p.alt||p.name)+'" '+attr+'>';
export const dept=['Home & Living','Bath & Body','Pantry & Flavor','Gifts'];
export const category=d=>url('shop',{collection:d});
export const shopLink=id=>details(product(id));
export const inquiry=(type,item)=>url('contact',item?{type,product:item}:{type});
export const card=p=>'<article class="productcard"><a class="productpic" href="'+details(p)+'">'+img(p,'loading="lazy"')+'</a><div class="cardmeta">'+esc(p.collection)+'</div><div class="cardline"><h3><a href="'+details(p)+'">'+esc(p.name)+'</a></h3><span>'+money(p.price)+'</span></div></article>';
export const cards=ps=>'<div class="prodgrid">'+ps.map(card).join('')+'</div>';
export const eyebrow=t=>'<div class="eyebrow"><i></i>'+t+'</div>';
export const info=(t,b)=>'<article><h3>'+t+'</h3><p>'+b+'</p></article>';
export const crumb=t=>'<p class="crumb"><a href="#/">Home</a> <span>/</span> '+esc(t)+'</p>';
export function lead(k,h,p,id,cta=''){return '<section class="wrap sublead"><div>'+crumb(k)+eyebrow(k)+'<h1>'+h+'</h1><p>'+p+'</p>'+cta+'</div><figure>'+img(product(id))+'</figure></section>'}
export const intro=(h,p='')=>'<div class="sectionhead"><div><h2>'+h+'</h2>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
export const wrap=(s,cl='')=>'<section class="wrap section '+cl+'">'+s+'</section>';
export function notice(s){const el=$('#toast');el.textContent=s;el.classList.add('on');clearTimeout(notice.timer);notice.timer=setTimeout(()=>el.classList.remove('on'),2200)}
export function bagRead(){try{const a=JSON.parse(localStorage.getItem('aia-bag-v1'));return clean(a)}catch{return {}}}
function clean(a){return Object.fromEntries(Object.entries(a||{}).filter(([id,n])=>product(id)&&Number.isInteger(n)&&n>0&&n<=999))}
export let bag=bagRead();
export function badge(){const n=Object.values(bag).reduce((a,b)=>a+b,0);$('#bagcount').textContent=n;$('.bag').setAttribute('aria-label','View bag, '+n+' items')}
export function setQty(id,n){if(!product(id))return;bag=clean({...bag,[id]:Math.min(999,n)});try{localStorage.setItem('aia-bag-v1',JSON.stringify(bag))}catch{}badge()}
export function syncBag(){bag=bagRead();badge()}
export function download(name,text){const u=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1500)}
export async function copyText(s){try{await navigator.clipboard.writeText(s);notice('Copied to clipboard')}catch{notice('Use Download to save a text copy.')}}
