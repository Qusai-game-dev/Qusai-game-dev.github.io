export const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)]
export const orb=$('#orb')
const logo=$('.brand').cloneNode(true)
logo.removeAttribute('href');$('#intro').append(logo)
orb.append(logo.firstChild.cloneNode(true))
const labels={
en:'Play|Pause|Mute|Unmute|Volume|Spin the crown|Retry',
ar:'تشغيل|إيقاف مؤقت|كتم الصوت|إلغاء الكتم|مستوى الصوت|أدر التاج|إعادة المحاولة',
nl:'Afspelen|Pauzeren|Dempen|Geluid aan|Volume|Draai de kroon|Opnieuw',
fr:'Lecture|Pause|Couper le son|Activer le son|Volume|Faire tourner la couronne|Réessayer',
de:'Abspielen|Pause|Stummschalten|Ton an|Lautstärke|Krone drehen|Erneut versuchen',
es:'Reproducir|Pausa|Silenciar|Activar sonido|Volumen|Girar la corona|Reintentar',
ja:'再生|一時停止|消音|消音解除|音量|王冠を回す|再試行',
ko:'재생|일시 정지|음소거|음소거 해제|음량|왕관 회전|다시 시도'}
document.body.insertAdjacentHTML('beforeend','<div id="player" dir="ltr"><button id="play">▶</button><span class="meter" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><button id="mute"></button><input id="volume" type="range" min="0" max="100"></div>')
const play=$('#play'),mute=$('#mute'),volume=$('#volume'),player=$('#player')
let ctx,gain,source,loading,playing=false,muted=false,failed=false,stopTimer
volume.value=38
try{volume.value=localStorage.volume??38;muted=localStorage.muted==='true'}catch{}
function label(el,str){el.title=el.ariaLabel=str}
function ui(){
 const a=labels[document.documentElement.lang].split('|')
 label(play,a[failed?6:playing?1:0]);label(mute,a[muted?3:2]);label(volume,a[4]);label(orb,a[5])
 play.textContent=failed?'↻':playing?source?'Ⅱ':'…':'▶'
 mute.innerHTML='<svg viewBox="0 0 24 24" width="19" height="19" stroke="currentColor" fill="none" stroke-width="1.7"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path d="'+(muted?'M16 9l6 6m0-6-6 6':'M15 8q4 4 0 8m3-11q7 7 0 14')+'"/></svg>'
 player.classList.toggle('on',playing&&!!source&&!muted&&+volume.value>0)
 try{localStorage.muted=muted;localStorage.volume=volume.value}catch{}
}
function fade(duration){
 if(!gain)return
 const now=ctx.currentTime
 gain.gain.cancelScheduledValues(now)
 gain.gain.setTargetAtTime(playing&&!muted?volume.value/100:0,now,duration)
}
async function prepare(){
 const r=await fetch('./piano.mp3')
 if(!r.ok)throw Error(r.status)
 const audio=await ctx.decodeAudioData(await r.arrayBuffer())
 // Mix the trailing piano decay into the opening for a sample-continuous loop.
 const n=Math.floor(audio.sampleRate*2),end=audio.length-n
 for(let k=0;k<audio.numberOfChannels;k++){
  const a=audio.getChannelData(k)
  for(let i=0;i<n;i++)a[i]=a[i]*Math.sin(i/n*Math.PI/2)+a[end+i]*Math.cos(i/n*Math.PI/2)
 }
 source=ctx.createBufferSource();source.buffer=audio;source.loop=true;source.loopEnd=end/audio.sampleRate
 source.connect(gain);source.start()
}
play.onclick=async()=>{
 clearTimeout(stopTimer);failed=false;playing=!playing;ui()
 if(!playing){fade(.075);stopTimer=setTimeout(()=>ctx?.suspend(),520);return}
 try{
  if(!ctx){ctx=new AudioContext();gain=ctx.createGain();gain.gain.value=0;gain.connect(ctx.destination)}
  await ctx.resume()
  await (loading??=prepare())
  fade(.32);ui()
 }catch(e){console.error(e);failed=true;playing=false;loading=null;ui()}
}
mute.onclick=()=>{muted=!muted;fade(.045);ui()}
volume.oninput=()=>{muted=false;fade(.025);ui()}
const back=$('.back')
let slide=0
function animate(el,frames,duration=700){
 if(motion())return el.animate(frames,{duration,easing:'cubic-bezier(.18,.75,.22,1)'})
}
function show(d){
 slide=(slide+d+4)%4
 $('#count').textContent='0'+(slide+1)
 back.style.backgroundImage='url(shot'+['12','03','22','30'][slide]+'.webp)'
 animate(back,[{clipPath:'circle(0% at 65% 50%)',transform:'scale(1.45)'},{clipPath:'circle(110% at 65% 50%)',transform:'none'}],950)
}
$('.next').onclick=()=>show(1);$('.prev').onclick=()=>show(-1)
const dialog=$('#light'),screen=$('#light img')
dialog.insertAdjacentHTML('beforeend','<div class="caption"></div><button class="left">←</button><button class="right">→</button>')
let selection=0,group=[],startX
function openShot(i,d=1){
 selection=(i+group.length)%group.length
 const el=group[selection],tile=el.matches('.tile')
 screen.src=tile?(el.querySelector('img')?.src||'shot28.webp'):el.src
 $('.caption').textContent=tile?el.innerText.replace(/\n+/g,' · '):String(selection+1).padStart(2,'0')+' / '+group.length
 if(!dialog.open){
 const r=el.getBoundingClientRect()
 dialog.showModal()
 if(tile&&motion()){
 const tunnel=el.querySelector('.gate').cloneNode(true)
 tunnel.classList.add('tunnel')
 dialog.append(tunnel)
 animate(tunnel,[{transform:'translate('+(r.left+r.width/2-innerWidth/2)+'px,'+(r.top+r.height/2-innerHeight/2)+'px) scale(.3)',opacity:1},{transform:'scale(2.6)',opacity:0}],850).onfinish=()=>tunnel.remove()
 }
}
 animate(screen,[{transform:'perspective(900px) translateX('+d*24+'%) rotateY('+d*-32+'deg) scale(.65)',filter:'blur(8px)'},{transform:'none',filter:'none'}],550)
}
function step(d){openShot(selection+d,d)}
$('.left').onclick=()=>step(-1);$('.right').onclick=()=>step(1)
$('#light button').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
dialog.onkeydown=e=>{if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)}
dialog.ontouchstart=e=>startX=e.touches[0].clientX
dialog.ontouchend=e=>{const dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>44)step(dx<0?1:-1)}
const about=$('#about')
about.insertAdjacentHTML('afterbegin','<div id="chapters"></div><div id="scenes"></div>')
const chapters=$('#chapters'),scenes=$('#scenes')
for(const [i,keys] of [['about','bio'],['edu','study'],['vision','story']].entries()){
 const block=document.createElement('article')
 keys.forEach(k=>block.append(about.querySelector('[data-i='+k+']')))
 const btn=document.createElement('button');btn.textContent='0'+(i+1)
 btn.onclick=()=>block.scrollIntoView({block:'center'})
 chapters.append(btn);scenes.append(block)
 block.style.setProperty('--shot','url(shot'+['12','26','30'][i]+'.webp)')
}
function bind(){
 ui()
 all('#chapters button').forEach((b,i)=>label(b,scenes.children[i].firstChild.textContent))
 label($('.left'),$('.prev').ariaLabel);label($('.right'),$('.next').ariaLabel)
 for(const q of ['.tile','.gallery img']){
  const list=all(q)
  list.forEach((el,i)=>{
   if(q==='.tile'){
 const gate=document.createElement('span')
 gate.className='gate'
 for(let k=0;k<5;k++){
  const arc=document.createElement('i')
  arc.style.setProperty('--k',k)
  gate.append(arc)
 }
 el.append(gate)
}
const img=el.querySelector('img')
   if(img){img.removeAttribute('role');img.tabIndex=-1;img.onkeydown=null}
   el.tabIndex=0;el.role='button'
   el.onpointermove=e=>{
    if(!motion())return
    const r=el.getBoundingClientRect()
    el.style.setProperty('--tilt',((e.clientX-r.left)/r.width-.5)*24+'deg')
    el.style.setProperty('--pitch',(.5-(e.clientY-r.top)/r.height)*16+'deg')
   }
   el.onpointerleave=()=>{el.style.removeProperty('--tilt');el.style.removeProperty('--pitch')}
   el.onclick=()=>{group=list;openShot(i)}
   el.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();el.click()}}
  })
 }
}
$('#lang').addEventListener('change',()=>{bind();update()})
let pending=false
function update(){
 pending=false
 let best=Infinity,active=0
 all('#scenes article,.tile,.gallery img,.feature,.tags span').forEach((el,i)=>{
  const r=el.getBoundingClientRect(),y=(r.top+r.height/2-innerHeight/2)/innerHeight
  if(i<3&&Math.abs(y)<best){active=i;best=Math.abs(y)}
  if(r.bottom< -100||r.top>innerHeight+100)return
  const p=Math.min(1,Math.max(0,(r.top/innerHeight-.64)*2.8))
  el.style.setProperty('--enter',p)
  el.style.setProperty('--depth',y*65+'px')
 })
 ;[...chapters.children].forEach((b,i)=>b.classList.toggle('active',i===active))
}
bind();update()
for(const event of ['scroll','resize','load'])addEventListener(event,()=>{if(!pending){pending=true;requestAnimationFrame(update)}})

