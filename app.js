const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
const menu=document.querySelector('.menu-button'),nav=document.querySelector('#nav');
function closeMenu(){menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Открыть меню');nav.classList.remove('open')}
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')==='true';if(open)closeMenu();else{menu.setAttribute('aria-expanded','true');menu.setAttribute('aria-label','Закрыть меню');nav.classList.add('open')}});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
document.addEventListener('click',e=>{if(!e.target.closest('.header'))closeMenu()});
const reveals=[...document.querySelectorAll('.reveal')];
if('IntersectionObserver' in window&&!reduceMotion.matches){
  document.documentElement.classList.add('motion-ready');
  ['.catalog-grid','.factory-grid','.steps'].forEach(sel=>document.querySelectorAll(sel+' > .reveal').forEach((el,i)=>el.style.setProperty('--delay',Math.min(i*75,225)+'ms')));
  const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');revealObserver.unobserve(entry.target)}}),{threshold:.12,rootMargin:'0px 0px -15px 0px'});
  reveals.forEach(el=>{const box=el.getBoundingClientRect();if(box.top<innerHeight&&box.bottom>0)el.classList.add('visible');else revealObserver.observe(el)});
  document.addEventListener('focusin',e=>{let target=e.target.closest('.reveal');if(target)target.classList.add('visible')});
}
if('IntersectionObserver' in window){
  const navLinks=[...nav.querySelectorAll('a')],sectionObserver=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){navLinks.forEach(link=>{const active=link.getAttribute('href')==='#'+entry.target.id;link.classList.toggle('current',active);if(active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')})}else{const leaving=navLinks.find(link=>link.getAttribute('href')==='#'+entry.target.id);if(leaving){leaving.classList.remove('current');leaving.removeAttribute('aria-current')}}}},{rootMargin:'-25% 0px -50% 0px',threshold:0});
  navLinks.forEach(link=>{const target=document.querySelector(link.getAttribute('href'));if(target)sectionObserver.observe(target)});
}
const styles={
 modern:{title:'Светлый минимализм',description:'Лёгкие оттенки, природные акценты',prefix:'modern-',alts:{kitchen:'Светлая кухня с фасадами из белого и натурального дерева',wardrobe:'Встроенный шкаф из светлого дерева и шалфейно-зелёных фасадов',living:'Уютная современная гостиная с деревянным стеллажом и ТВ-зоной',hall:'Прихожая с современным серо-голубым шкафом и деревянной скамьёй'}},
 wood:{title:'Натуральное дерево',description:'Глубокие оттенки, выразительные древесные фактуры',prefix:'',alts:{kitchen:'Современная кухня из натурального дерева с каменной столешницей',wardrobe:'Гардеробная с тёмными деревянными фасадами и стеклянными дверями',living:'Гостиная со встроенной деревянной мебелью и светлым диваном',hall:'Тёплая прихожая с реечными панелями, встроенным шкафом и скамьёй'}}
};
let currentStyle='modern',switchVersion=0;
const styleButtons=[...document.querySelectorAll('[data-style]')], cards=[...document.querySelectorAll('[data-product]')];
const styleDescription=document.getElementById('style-description');
function selectStyle(key){if(!styles[key]||key===currentStyle)return;currentStyle=key;const thisVersion=++switchVersion;const style=styles[key];styleButtons.forEach(btn=>{const active=btn.dataset.style===key;btn.classList.toggle('active',active);btn.setAttribute('aria-pressed',String(active))});styleDescription.textContent=style.description;
 cards.forEach(card=>{const product=card.dataset.product,url='assets/'+style.prefix+product+'.webp',current=card.querySelector('img'),frame=card.querySelector('.product-image');const preloader=new Image();preloader.src=url;const update=()=>{if(thisVersion!==switchVersion)return;current.src=url;current.alt=style.alts[product];frame.classList.remove('switching');if(!reduceMotion.matches){void frame.offsetWidth;frame.classList.add('switching')}};if(preloader.complete&&preloader.naturalWidth)update();else preloader.addEventListener('load',update,{once:true})});
}
styleButtons.forEach(btn=>btn.addEventListener('click',()=>selectStyle(btn.dataset.style)));
const category=document.getElementById('category'),projectStyle=document.getElementById('project-style');
document.querySelectorAll('[data-category]').forEach(button=>button.addEventListener('click',()=>{category.value=button.dataset.category;projectStyle.value=styles[currentStyle].title;category.dispatchEvent(new Event('input',{bubbles:true}));document.getElementById('request').scrollIntoView({behavior:reduceMotion.matches?'auto':'smooth'});category.focus({preventScroll:true})}));
const form=document.getElementById('project-form'),result=document.getElementById('result'),resultText=document.getElementById('result-text'),statusEl=document.getElementById('copy-status');
let brief='';
form.addEventListener('submit',e=>{e.preventDefault();const data=new FormData(form);const name=data.get('name').trim();if(!name){form.elements.name.setCustomValidity('Введите ваше имя');form.elements.name.reportValidity();return}brief=['Заявка на расчёт — Як Мебель','Имя: '+name,'Мебель: '+data.get('category'),'Стиль: '+(data.get('style')||'Пока не определились'),'Пожелания: '+(data.get('details').trim()||'Обсудить при консультации')].join('\n');resultText.textContent=brief;result.hidden=false;statusEl.textContent='';result.scrollIntoView({behavior:reduceMotion.matches?'auto':'smooth',block:'nearest'})});
form.addEventListener('input',()=>{form.elements.name.setCustomValidity('');result.hidden=true;brief='';statusEl.textContent=''});
document.getElementById('copy').addEventListener('click',async()=>{if(!brief)return;try{await navigator.clipboard.writeText(brief);statusEl.textContent='Заявка скопирована.'}catch{statusEl.textContent='Автоматическое копирование недоступно. Выделите текст вручную или скачайте файл.'}});
document.getElementById('download').addEventListener('click',()=>{if(!brief)return;const url=URL.createObjectURL(new Blob([brief],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='yak-mebel-zayavka.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)});
