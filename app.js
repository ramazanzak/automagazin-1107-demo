const $=s=>document.querySelector(s)
const groups=[
 ['Запчасти для иномарок','Воздушный фильтр','Салонный фильтр','Свечи зажигания'],
 ['Автосвет','Противотуманные фары Hyundai Solaris','Фары Renault Duster'],
 ['Ходовая часть','Амортизаторы','Стойки стабилизатора','Шаровые опоры'],
 ['Масла','Моторное масло','Трансмиссионное масло'],
 ['Автоэлектроника','Магнитола','Камера заднего вида','Парктроник'],
 ['Аксессуары и тюнинг','Руль для ВАЗ','Автомобильные коврики','Держатель телефона']
]
const chosen=new Set(), modal=$('#list'), form=$('form'), query=$('#search')
const names=groups.flatMap(g=>g.slice(1))
try{JSON.parse(sessionStorage.parts||'[]').forEach(n=>{if(names.includes(n))chosen.add(n)})}catch{}
let category
const pictures=['p0','new0','new1','real1','real2','p2','new2','new3','p3','new4','p4','new5','new6','real3','new7','new8']
const sources={3:'dub95_/reel/Dg8I2eZNZUR',4:'dub95_/reel/DgtESkgx8Na',13:'automagazin_1107/reel/Dg3Fdk6tFSk'}
const tabs=$('#tabs'), goods=$('#goods'), filter=$('#filter'), zoom=$('#zoom')
let current=-1,limit=8
;['Все','Запчасти','Автосвет','Ходовая','Масла','Электроника','Аксессуары'].forEach((title,i)=>{
 const button=document.createElement('button')
 button.textContent=title
 button.onclick=()=>{current=i-1;limit=8;draw();tabs.scrollTo({left:button.offsetLeft-tabs.clientWidth/2+button.offsetWidth/2,behavior:reduce.matches?'instant':'smooth'})}
 tabs.append(button)
})
function draw(){
 Array.from(tabs.children).forEach((b,i)=>b.setAttribute('aria-pressed',i===current+1))
 const matches=[3,4,13,8,0,5,2,10,1,6,7,9,11,12,14,15].filter(i=>{
 const g=groups.findIndex(a=>a.includes(names[i]))
 return (current<0||g===current)&&filter.value.trim().toLowerCase().split(/\s+/).every(w=>(names[i]+' '+groups[g][0]).toLowerCase().includes(w))
 })
 goods.innerHTML=matches.slice(0,limit).map(i=>{
 const n=names[i],url=sources[i]
 return '<article><button class="preview" data-photo="'+i+'"><img loading="lazy" src="'+pictures[i]+'.webp" alt="'+n+'"><span>Наличие уточняйте</span></button><strong>'+n+'</strong>'+(url?'<a href="https://www.instagram.com/'+url+'/" target="_blank" rel="noopener">Из публикации ↗</a>':'<small>Иллюстрация</small>')+'<button data-part="'+n+'"></button></article>'
 }).join('')||'<p>Нет совпадений. Опишите деталь в заявке.</p>'
 $('#more').hidden=matches.length<=limit
 sync()
}
filter.oninput=()=>{limit=8;draw()}
$('#more').onclick=()=>{limit+=8;draw()}
goods.onclick=e=>{
 const b=e.target.closest('[data-photo]')
 if(!b)return
 $('#zoom img').src=b.querySelector('img').src
 $('#zoom p').textContent=names[b.dataset.photo]
 zoom.showModal()
}
$('#zoom button').onclick=()=>zoom.close()
document.querySelectorAll('.spot').forEach(b=>b.dataset.title=groups[b.dataset.i][0])
function sync(){
 document.querySelectorAll('[data-part]').forEach(b=>{
 const active=chosen.has(b.dataset.part)
 b.setAttribute('aria-pressed',active)
 b.textContent=active?'✓ Добавлено':'+ Добавить'
 })
 $('#selected').replaceChildren()
 for(const n of chosen){
 const b=document.createElement('button')
 b.type='button'; b.textContent=n+' ×'; b.onclick=()=>toggle(n)
 $('#selected').append(b)
 }
 $('#next').textContent=chosen.size?'К подбору ('+chosen.size+')':'Запросить другую деталь'
 const basket=$('#basket')
 basket.classList.toggle('visible',pastShow&&!inView)
 basket.href=chosen.size?'#pick':'https://wa.me/79899289295'
 basket.innerHTML=chosen.size?'К подбору ('+chosen.size+') →':'<svg><use href="#wa"/></svg>Написать в WhatsApp'
}
let inView=false,pastShow=false
new IntersectionObserver(([e])=>{inView=e.isIntersecting;sync()}).observe(form)
function toggle(n){
 if(chosen.has(n))chosen.delete(n);else chosen.add(n)
 try{sessionStorage.parts=JSON.stringify([...chosen])}catch{}
 form.elements.detail.setCustomValidity('')
 sync()
}
function render(){
 const q=query.value.toLowerCase().trim()
 const rows=groups.flatMap(([title,...parts],i)=>category!=null&&category!==i?[]:parts.filter(n=>(title+' '+n).toLowerCase().includes(q)).map(n=>'<div class="row"><span>'+n+'</span><button data-part="'+n+'"></button></div>'))
 $('#items').innerHTML=rows.join('')||'<p>Нет совпадений. Опишите деталь в заявке.</p>'
 sync()
}
query.oninput=render
function openList(i){
 category=i; query.value=''
 $('#heading').textContent=groups[i]?.[0]||'Все товары'
 render();modal.showModal();$('#items').scrollTop=0
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(b?.dataset.i)openList(+b.dataset.i)
 if(b?.dataset.part)toggle(b.dataset.part)
})

$('#close').onclick=$('#next').onclick=()=>modal.close()
form.oninput=e=>e.target.setCustomValidity('')
const upload=$('#file')
const canSend=()=>upload.files.length&&navigator.canShare?.({files:[upload.files[0]]})
const tip=$('#tip'), initial=tip.textContent
upload.onchange=()=>{
 $('#clear').hidden=!upload.files.length
 tip.textContent=!upload.files.length?initial:canSend()?'Выберите WhatsApp и контакт +7 (989) 928-92-95. Проверьте текст и фото перед отправкой.':'Этот браузер не передаёт фото. Прикрепите его вручную в чате.'
}
$('#clear').onclick=()=>{upload.value='';upload.onchange()}
form.onsubmit=async e=>{
 e.preventDefault()
 const {car,detail,year,vin}=form.elements
 if(!car.value.trim())car.setCustomValidity('Укажите автомобиль')
 if(!chosen.size&&!detail.value.trim())detail.setCustomValidity('Опишите деталь или выберите её в каталоге')
 if(!form.reportValidity())return
 const message=['Здравствуйте! Подскажите цену и наличие для '+car.value.trim()+' '+year.value,vin.value.trim()&&'VIN или артикул: '+vin.value.trim(),...chosen,detail.value.trim()].filter(Boolean).join('\n')
 if(canSend()){
  try{await navigator.share({files:[upload.files[0]],text:message});return}
  catch(error){if(error.name==='AbortError')return;tip.textContent='Прикрепите фото вручную в WhatsApp.';upload.value='';$('#clear').hidden=true;return}
 }
 location.href='https://wa.me/79899289295?text='+encodeURIComponent(message)
}
sync()
const blocks=[...document.querySelectorAll('.block')]
blocks.forEach((el,i)=>el.dataset.num=['ЗАКАЗ','КАТАЛОГ','VIN','11–07','ОТЗЫВЫ','ГРОЗНЫЙ'][i])
const links=[...document.querySelectorAll('nav a')]
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
const hero=$('.hero'),show=$('#show'),header=$('header')
draw()
const nav=$('nav')
const drift=document.createElement('div')
drift.className='drift'
drift.setAttribute('aria-hidden','true')
document.body.prepend(drift)
const parts=['new1','p2','p5','new3','new2'].map((pic,i)=>{
 const el=document.createElement('i')
 el.style.left=[-4,82,10,91,40][i]+'%'
 el.innerHTML='<img alt="" loading="lazy" src="'+pic+'.webp">'
 drift.append(el)
 return el
})
const stage=$('.stage')
let frame=0
function schedule(){if(!frame)frame=requestAnimationFrame(paint)}
function paint(){
 frame=0
 const rect=show.getBoundingClientRect()
 const clamp=n=>Math.min(1,Math.max(0,n))
 hero.style.setProperty('--hp',reduce.matches?0:clamp(scrollY/innerHeight))
 show.style.setProperty('--rp',reduce.matches?1:clamp(-rect.top/Math.max(1,(rect.height-stage.offsetHeight)*.8)))
 header.classList.toggle('dark',scrollY>innerHeight*.6)
 if(rect.bottom<innerHeight && !reduce.matches){
  const span=innerHeight+240
  parts.forEach((part,i)=>{
   const y=(span*i/parts.length-scrollY*(.16+i*.059))%span
   part.style.transform='translate3d(0,'+((y+span)%span-120)+'px,0)'
  })
 }
 const active=links.filter(a=>$(a.hash).getBoundingClientRect().top<innerHeight*.48).pop()
 nav.style.setProperty('--on',active?1:0)
 if(active)nav.style.setProperty('--x',links.indexOf(active)*100+'%')
 links.forEach(a=>a.classList.toggle('active',active===a))
 if(pastShow!==(rect.bottom<innerHeight)){pastShow=!pastShow;document.body.classList.toggle('after',pastShow);sync()}
}
addEventListener('scroll',schedule,{passive:true})
addEventListener('resize',schedule)
paint()
