const icons={
 camera:'M3 7h4l2-3h6l2 3h4a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 sheet:'M5 3h14v18H5ZM8 8h8M8 12h8M8 16h5',
 terrace:'M2 17h20L18 8H6ZM8 4h8',
 corner:'M2 11l11-6 9 6-12 7zM2 15l8 7 12-7',
 aerial:'M4 8V4h4m8 0h4v4M4 16v4h4m8 0h4v-4M8 9h8v6H8Z',
 len:'M3 6v12M21 6v12M3 12h18M7 9l-3 3 3 3m10-6 3 3-3 3',
 wid:'M4 16l4 4M16 4l4 4M6 18 18 6M6 13v5h5m2-12h5v5',
 depth:'M2 5q2-2 5 0t5 0 5 0 5 0M12 10v10m-4-4 4 4 4-4',
 sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5 M17 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0',
 moon:'M20.9 13a9 9 0 0 1-10-10 9.1 9.1 0 1 0 10 10Z',
 ruler:'M2 16 16 2l6 6L8 22ZM6 12l3 3m0-6 2 2m1-5 3 3',
 expand:'M3 9V4a1 1 0 0 1 1-1h5m6 0h5a1 1 0 0 1 1 1v5m0 6v5a1 1 0 0 1-1 1h-5m-6 0H4a1 1 0 0 1-1-1v-5',
 shrink:'M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6',
 mouse:'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0ZM12 7v4',
 reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',
 info:'M22 12a10 10 0 1 0-20 0 10 10 0 0 0 20 0ZM12 11v5m0-9v.5',
 bookmark:'M6 3h12a1 1 0 0 1 1 1v17l-7-5-7 5V4a1 1 0 0 1 1-1Z',
 menu:'M3 8h18M3 16h18',close:'M5 5l14 14M5 19 19 5',
 play:'M6 3v18l14-9Z',pause:'M8 4v16m8-16v16',
 leaf:'M3 21 14 10M5 19C-2 3 16 6 21 2 20 10 22 22 5 19Z',
 steps:'M2 21h20v-6h-6V9h-6V3H2Z',
 bulb:'M9 18c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9ZM10 22h4',
 jet:'M2 7h12a2.5 2.5 0 1 0-2.5-2.5M2 12h17a2.5 2.5 0 1 0-2.5-2.5M2 17h12a2.5 2.5 0 1 1-2.5 2.5',
 cover:'M2 5h20v14H2ZM2 9h20M2 13h20M2 17h20'
}
function icon(k){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'}
$$('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon))
const defaults={len:8,wid:4,depth:1.4,shape:0,tile:0,rim:0,stairs:true,lamps:true,jets:false,cover:false}
const data={...defaults}
const ranges=[['len','Length',5,12,.5],['wid','Width',2.5,6,.5],['depth','Depth',1,2,.1]]
const names=['Rectangle','Rounded','Oval','L-shape'],finishes=['Lagoon','Cobalt','Jade','Slate'],rims=['Travertine','Limestone','Basalt']
const items=[['stairs','Entry steps',1600,'steps'],['lamps','Underwater lights',1200,'bulb'],['jets','Massage jets',2400,'jet'],['cover','Automatic cover',5200,'cover']]
const money=v=>'£'+Math.round(v).toLocaleString('en-GB')
const metres=v=>Number(v.toFixed(1))+' m'
let target={phase:4,dusk:0,full:0},current={},total=0,tab=0,mode=0,step=0,timer=0,saved=null
const key='cove-design-v1'
function valid(d){return d && ranges.every(([k,n,min,max,s])=>typeof d[k]==='number'&&d[k]>=min&&d[k]<=max&&Math.abs(d[k]/s-Math.round(d[k]/s))<.001)&&[names,finishes,rims].every((v,i)=>v[d[['shape','tile','rim'][i]]]&&Number.isInteger(d[['shape','tile','rim'][i]]))&&items.every(([k])=>typeof d[k]==='boolean')}
function load(d){if(valid(d))for(const k in defaults)data[k]=d[k]}
try{const d=JSON.parse(localStorage.getItem(key));if(valid(d)){saved=d;load(d)}}catch{}
try{const code=location.hash.slice(1);if(code.startsWith('pool='))load(JSON.parse(atob(code.slice(5))))}catch{}
function select(button,active){button.classList.toggle('on',active);button.setAttribute('aria-pressed',active)}
const designSteps = ['Shape','Finish','Extras']
const stops = [...$$('.snap'), $('#build'), $('#care')]
const tabs = $$('.tabs button')
const panes = $$('.pane')
let page = 0
function choose(n){
 const direction = n < tab ? -1 : 1
 const moving = n !== tab
 const restoreFocus = moving && panes[tab].contains(document.activeElement)
 tab=n
 $('#design').style.setProperty('--enter', direction * 20 + 'px')
 tabs.forEach((button,i)=>{
  if(i===n) button.setAttribute('aria-current','step')
  else button.removeAttribute('aria-current')
  button.classList.toggle('done',i<n)
 })
 panes.forEach((pane,i)=>{pane.hidden=i!==n})
 $('#review').textContent=['Continue to finish','Continue to extras','View my design'][n]
 if(restoreFocus) tabs[n].focus({preventScroll:true})
 if(moving){
  $('#announcement').textContent='Step '+(n+1)+' of 3, '+designSteps[n]
  $('#design .panel').scrollTop=0
  ripple(n===1?-.8:1, -.18, 1.1)
 }
}
tabs.forEach((button,i)=>button.onclick=()=>scrollToStep(i))
$$('.shapes button').forEach((b,i)=>b.onclick=()=>{data.shape=i;update();ripple(-1.5,-.35,1.8)})
for(const [id,name,min,max,stepSize] of ranges){
 let label=document.createElement('label')
 label.innerHTML='<div class="row between"><span class="range-name">'+icon(id)+name+'</span>'+'<output></output></div><input aria-label="'+name+' in metres" type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+stepSize+'">'
 $('#ranges').append(label)
 const input=$('#'+id)
 input.oninput=()=>{data[id]=Number(input.value);update()}
 input.onchange=()=>ripple(1,0,.98)
}
for(const [k,names,colors] of [['tile',finishes,tiles],['rim',rims,stones]]){
 const group=$('#'+k+'s')
 names.forEach((s,i)=>{
  const b=document.createElement('button'),color='rgb('+colors[i].map(x=>Math.round(x*255)).join(',')+')'
  b.innerHTML='<span></span>'+s
  b.firstChild.style.setProperty('--tone',color)
  group.append(b)
  b.onclick=()=>{data[k]=i;update();ripple(0,0,1)}
 })
}
items.forEach(([k,n,v,ic])=>{
 let b=document.createElement('button')
 b.innerHTML=icon(ic)+'<span>'+n+'<small>+ '+money(v)+'</small></span><em></em>'
 b.onclick=()=>{data[k]=!data[k];if(k==='lamps'&&data[k])theme(true);update()}
 $('#extras').append(b)
})
function progress(input){input.style.setProperty('--p',(input.value-input.min)/(input.max-input.min)*100+'%')}
function update(){
 const {shape,len,wid,depth,tile,rim}=data
 for(const [k] of ranges){
  const input=$('#'+k)
  input.value=data[k];progress(input)
  input.previousSibling.querySelector('output').innerHTML=data[k].toFixed(1)+' <span>m</span>'
  target[k]=data[k]
 }
 $('#long').textContent=metres(len);$('#wide').textContent=metres(wid)
 for(const [sel,idx,k] of [['.shapes',shape,'s'],['#tiles',tile,'t'],['#rims',rim,'r']]){
  $$(sel+' button').forEach((b,i)=>{select(b,idx===i);target[k+i]=Number(i===idx)})
 }
 $('#tileName').textContent=finishes[tile];$('#rimName').textContent=rims[rim]
 $$('#extras button').forEach((b,i)=>{const k=items[i][0];select(b,data[k]);target[k]=+data[k]})
 const area=len*wid*[1,.94,.785,.68][shape]
 const price=16900+area*(1090+(depth-1.4)*380+[0,42,80,110][tile])+[0,3000,4100,10500][shape]+(len+wid)*[0,95,165][rim]+items.reduce((a,[k,n,v])=>a+(data[k]?v:0),0)
 total=Math.round(price/500)*500
 $('.price').textContent=money(total)+' – '+money(Math.round(total*1.21/500)*500)
 $('#heating').textContent=money(area*(data.cover?44:78))
 if(mode===2)season()
}
function theme(dark){
 target.dusk=+dark;select($('#sun'),!dark);select($('#moon'),dark)
}
$('#sun').onclick=()=>theme(false);$('#moon').onclick=()=>theme(true)
let measure=true
function dimensions(){
 $('#ruler').setAttribute('aria-pressed',measure)
 $('#dims').style.opacity=measure?1:0
}
$('#ruler').onclick=()=>{measure=!measure;dimensions()}
let tourState, cameraRequest=0, cameraFade
const cameras=$$('[data-camera]')
// Capture the entire outgoing view, so the water and villa fade as one.
function captureView(){
 const pool=gl?canvas:ctx.canvas
 const still=document.createElement('canvas')
 still.width=pool.width
 still.height=pool.height
 const g=still.getContext('2d')
 if(!g)return
 const pair=photos[activeScene]
 const rect=backgroundRect(pair[0],activeScene,still.width,still.height)
 g.drawImage(pair[0],...rect)
 if(current.dusk>0){
  g.globalAlpha=current.dusk
  g.drawImage(pair[1],...rect)
  g.globalAlpha=1
 }
 g.drawImage(pool,0,0)
 still.setAttribute('aria-hidden','true')
 return still
}
async function setCamera(n,fade=true){
 const request=++cameraRequest
 if(n!==activeScene){
  try{
   if(n)await Promise.all(photos[n].map(img=>img.decode()))
  }catch{
   if(request===cameraRequest)notice('View unavailable. Try again.')
   return
  }
  if(request!==cameraRequest)return
  cameraFade?.remove()
  const still=fade && cam && !reduce.matches && view.animate && captureView()
  useScene(n)
  if(cam && fade)renderScene()
  if(still){
   view.append(still)
   cameraFade=still
   const animation=still.animate([{opacity:1},{opacity:0}],{duration:180,easing:'ease-in-out',fill:'forwards'})
   animation.onfinish=animation.oncancel=()=>{
    still.remove()
    if(cameraFade===still)cameraFade=null
   }
  }
 }
 cameras.forEach((b,i)=>select(b,i===n))
}
function openTour(startAngle=0){
 if(target.full)return
 tourState={focus:document.activeElement,measure,cover:target.cover,phase:target.phase,playing:!!timer}
 if(timer)stopPlayback()
 target.full=1
 target.phase=4
 target.cover=0
 measure=false
 dimensions()
 document.body.classList.add('full')
 $('#tour').hidden=false
 $('#expand').hidden=true
 setCamera(startAngle,false)
 $('#leave').focus({preventScroll:true})
}
function closeTour(){
 if(!target.full)return
 cameraFade?.remove()
 setCamera(0,false)
 target.full=0
 target.cover=tourState.cover
 target.phase=tourState.phase
 measure=tourState.measure
 dimensions()
 document.body.classList.remove('full')
 $('#tour').hidden=true
 $('#expand').hidden=false
 tourState.focus?.focus({preventScroll:true})
 if(tourState.playing)run()
}
cameras.forEach((b,i)=>b.onclick=()=>setCamera(i))
$('#inspect').onclick=()=>openTour(1)
$('#finished').onclick=()=>openTour(1)
$('#expand').onclick=()=>openTour(0)
$('#leave').onclick=closeTour
$('#brief').onclick=summary
document.addEventListener('keydown',e=>{
 if(!target.full||dialog.open)return
 if(e.key==='Escape')closeTour()
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault()
  setCamera((activeScene+(e.key==='ArrowLeft'?2:1))%3)
 }
})
let swipe
window.addEventListener('pointerdown',e=>{
 swipe=target.full&&!dialog.open&&!e.target.closest('button,dialog')?[e.clientX,e.clientY]:null
})
window.addEventListener('pointerup',e=>{
 if(!swipe||!target.full||dialog.open)return
 const dx=e.clientX-swipe[0],dy=e.clientY-swipe[1]
 if(Math.abs(dx)>Math.max(50,Math.abs(dy)*1.35))setCamera((activeScene+(dx<0?1:2))%3)
 swipe=null
})
let toastTimer
function notice(msg){
 clearTimeout(toastTimer)
 $('#toast').textContent=msg;$('#toast').classList.add('show')
 toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2600)
}
$('#reset').onclick=()=>{
 Object.assign(data,defaults);measure=true;dimensions();theme(false);scrollToStep(0);update();notice('Design reset')
}
const steps=[
 ['Layout','Mark the pool outline and check the clearances around the terrace.'],
 ['Excavation','Dig to the planned depth and prepare a level base for the shell.'],
 ['Pool shell','Form the reinforced walls, floor and steps, then run the pipework.'],
 ['Waterproofing & finish','Seal the shell and fit your chosen interior finish and stone coping.'],
 ['Fill & handover','Fill the pool, test the equipment and balance the water.']
]
const play=$('#play')
function setStep(n){
 step=n;target.phase=n
 $('#finished').hidden=n!==4
 $$('#steps button').forEach((b,i)=>select(b,i===n))
}
function stopPlayback(){
 clearInterval(timer);timer=0
 play.innerHTML=icon('play')+(step===4?'Replay construction':'Play construction')
}
function run(){
 if(timer)return stopPlayback()
 if(step===4)setStep(0)
 play.innerHTML=icon('pause')+'Pause construction'
 timer=setInterval(()=>{setStep(step+1);if(step===4)stopPlayback()},1700)
}
steps.forEach(([s,t],i)=>{
 const b=document.createElement('button')
 b.innerHTML='<span class="row">'+s+'</span><p>'+t+'</p>'
 b.onclick=()=>{setStep(i);stopPlayback()}
 $('#steps').append(b)
})
play.onclick=run
const tips=[
 ['Winter','Keep the cover secured and check the water level after rain. Follow your equipment’s winter care guide.'],
 ['Spring','Remove debris from the cover, inspect the filter and check the water balance before opening.'],
 ['Summer','Skim the surface, brush the walls and check the filter more often during busy swimming weeks.'],
 ['Autumn','Clear fallen leaves from the skimmer and close the cover between swims to retain heat.']
]
function season(){
 let m=Number($('#month').value),s=Math.floor(m%12/3)
 progress($('#month'));$('#monthName').textContent=new Date(2026,m-1,1).toLocaleString('en-GB',{month:'long'})
 $('#season').textContent=tips[s][0];$('#tip').textContent=tips[s][1]
 target.cover=[1,1,.95,.65,.23,0,0,0,0,.32,.67,1][m-1]
}
$('#month').oninput=season
let menu=$('nav')
function toggleMenu(show){menu.classList.toggle('open',show);$('#menu').setAttribute('aria-expanded',show)}
$('#menu').onclick=()=>toggleMenu(!menu.classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('header'))toggleMenu(false)})
// Snap positions also drive the buttons and keyboard navigation.
function scrollToStep(index){
 toggleMenu(false)
 stops[index].scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'})
}
$$('[data-go]').forEach(b=>b.onclick=()=>scrollToStep([0,3,4][Number(b.dataset.go)]))
$('#scroll').onclick=()=>scrollToStep(Math.min(4,page+1))
function onScroll(){
 const unit=stops[0].getBoundingClientRect().height
 if(!unit||target.full)return
 const nextPage=Math.max(0,Math.min(4,Math.round(scrollY/unit)))
 document.body.classList.toggle('end',$('footer').getBoundingClientRect().top<innerHeight-38)
 if(page===nextPage)return
 page=nextPage
 const next=Math.max(0,page-2)
 if(tab!==Math.min(page,2))choose(Math.min(page,2))
 $('#scroll span').textContent=['Scroll to finish','Scroll to extras','Explore construction','Explore pool care','Pool care'][page]
 document.body.classList.toggle('last',next===2)
 if(mode===next)return
 mode=next;stopPlayback();measure=mode===0;dimensions()
 $$('nav [data-go]').forEach((b,i)=>b.classList.toggle('active',i===mode))
 target.cover=mode===0?+data.cover:0
 if(mode===1){
  setStep(0)
  if(!reduce.matches)run()
 }else{
  target.phase=4
  if(mode===2)season()
 }
}
window.addEventListener('scroll',onScroll,{passive:true})
window.addEventListener('resize',onScroll)
window.addEventListener('pageshow',onScroll)
const dialog=$('dialog')
function modal(title,content){
 toggleMenu(false);$('#title').textContent=title;$('#body').innerHTML=content
 dialog.setAttribute('aria-label',title);dialog.showModal()
}
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog){let r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}}
$('#info').onclick=()=>modal('About the estimate','<p>This concept uses sample UK pricing. Your estimate combines a base build cost with the surface area, depth, shape, finishes and extras you choose.</p><p>The range allows for installation differences. A site survey would be needed for a quote.</p>')
$('#faq').onclick=$('#faq2').onclick=()=>modal('FAQs',[
 ['How do I try a design?','Scroll through Shape, Finish and Extras or select a numbered step. Your choices stay in place when you go back. Touch the water to create ripples. Use the moon to preview lighting at dusk.'],
 ['How do I see other angles?','Select Views or View my design. Choose Terrace, Corner or Overhead, swipe sideways or use the left and right keys. The cover opens for inspection. Select Design summary to download that view.'],
 ['Is the price a quote?','The build and heating figures use illustrative rates in pounds. Actual costs depend on the site, energy tariff and installation details.'],
 ['How accurate is the preview?','The terrace view fits the pool to your screen. Use the dimension labels for measurements. The seasonal view shows an example cover even if it is not in your estimate.'],
 ['Where is my design saved?','Save design keeps your latest selection in this browser. Download a design summary to keep a separate copy.']
].map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join(''))
function summary(){
 const d=data
 const rows=[['Shape',names[d.shape]],['Length × width',metres(d.len)+' × '+metres(d.wid)],['Depth',metres(d.depth)],['Interior',finishes[d.tile]],['Coping',rims[d.rim]],['Extras',items.filter(([k])=>d[k]).map(i=>i[1]).join(', ')||'None']]
 const price=$('.price').textContent
 modal('Your pool',rows.map(([a,b])=>'<div class="row between"><span>'+a+'</span><b>'+b+'</b></div>').join('')+'<strong>'+price+'</strong><p>Illustrative installation estimate</p><button class="primary" id="download">Download design</button><button class="secondary" id="store">Save in this browser</button>')
 $('#store').onclick=save
 $('#download').onclick=()=>{
  const a=document.createElement('a')
  const c=document.createElement('canvas');c.width=1600
  const g=c.getContext('2d')
  const scene=photos[activeScene][target.dusk?1:0]
  const h=Math.round(1600*height/width)
  const photoHeight=h
  c.height=photoHeight+640
  g.fillStyle='#faf9f5';g.fillRect(0,0,c.width,c.height)
  const offset=0
  g.save();g.beginPath();g.rect(0,0,1600,photoHeight);g.clip()
  const [x,y,w,ih]=backgroundRect(scene,activeScene,1600,h)
  g.drawImage(scene,x,y+offset,w,ih)
  g.drawImage(gl?canvas:ctx.canvas,0,offset,1600,h);g.restore()
  g.translate(0,photoHeight-800)
  g.fillStyle='#102d37';g.font='bold 56px Helvetica';g.fillText('Cove   /   Your pool',72,900)
  g.font='36px Helvetica';g.textAlign='right';g.fillText(price,1528,900);g.textAlign='left'
  rows.forEach(([k,v],i)=>{g.fillStyle='#597177';g.fillText(k,72,985+i*62);g.fillStyle='#102d37';g.fillText(v,458,985+i*62,1060)})
  g.font='27px Helvetica';g.fillText('Concept preview  ·  Illustrative installation estimate',72,1392)
  a.href=c.toDataURL('image/jpeg',.94);a.download='Cove-design.jpg';a.click()
 }
}
function save(){
 if(dialog.open)dialog.close()
 try{localStorage.setItem(key,JSON.stringify(data));saved={...data};notice('Design saved in this browser')}
 catch{summary();$('#store').textContent='Browser storage unavailable';$('#store').disabled=true}
}
$('#save').onclick=save;$('#review').onclick=()=>tab<2?scrollToStep(tab+1):openTour(1)
choose(0);theme(false);season();update();setStep(4);stopPlayback();onScroll();dimensions()
current={...target}
start().catch(e=>{console.error(e);notice('Preview unavailable. Reload to try again.')})
