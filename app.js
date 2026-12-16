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
groups.forEach(([title],i)=>{
 $('#tiles').insertAdjacentHTML('beforeend','<button data-i="'+i+'"><img alt="" src="p'+i+'.webp"><span>'+title+'</span></button>')
 $('.spot[data-i="'+i+'"]')?.setAttribute('data-title',title)
})
;['dub95_/reel/Dg8I2eZNZUR','dub95_/reel/DgtESkgx8Na','automagazin_1107/reel/Dg3Fdk6tFSk'].forEach((u,i)=>{
 const n=[groups[1][1],groups[1][2],groups[5][1]][i]
 $('#photos').insertAdjacentHTML('beforeend','<article><a href="https://www.instagram.com/'+u+'/" target="_blank" rel="noopener"><img loading="lazy" src="real'+(i+1)+'.webp" alt="">'+n+' ↗</a><button data-part="'+n+'"></button></article>')
})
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
 $('#basket').textContent='К подбору ('+chosen.size+') →'
 $('#basket').hidden=!chosen.size||inView
}
let inView=false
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
 const show=b===$('#menu')&&!$('#nav').classList.contains('open')
 $('#nav').classList.toggle('open',show)
 $('#menu').setAttribute('aria-expanded',show)
})
$('#all').onclick=()=>openList()
$('#close').onclick=$('#next').onclick=()=>modal.close()
form.oninput=e=>e.target.setCustomValidity('')
form.onsubmit=e=>{
 e.preventDefault()
 const {car,detail,year,vin}=form.elements
 if(!car.value.trim())car.setCustomValidity('Укажите автомобиль')
 if(!chosen.size&&!detail.value.trim())detail.setCustomValidity('Опишите деталь или выберите её в каталоге')
 if(!form.reportValidity())return
 const message=['Здравствуйте! Подскажите цену и наличие для '+car.value.trim()+' '+year.value,vin.value.trim()&&'VIN или артикул: '+vin.value.trim(),...chosen,detail.value.trim()].filter(Boolean).join('\n')
 location.href='https://wa.me/79899289295?text='+encodeURIComponent(message)
}
sync()
