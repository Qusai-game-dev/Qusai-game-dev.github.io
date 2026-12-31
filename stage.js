import * as T from './three.module.min.js'
import {motion,orb} from './experience.js'
const canvas=document.querySelector('canvas'),hero=canvas.parentElement
function mount(){
const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
if(!gl)return
const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(39,1,.1,45)
renderer.toneMapping=T.ACESFilmicToneMapping
const crown=new T.Group()
scene.add(crown)
const gold=new T.MeshStandardMaterial({color:0xffbb47,metalness:.86,roughness:.22,side:T.DoubleSide})
const sapphire=new T.MeshPhysicalMaterial({color:0x075bcc,metalness:.45,roughness:.12,flatShading:true,emissive:0x001539})
const env=document.createElement('canvas')
env.width=512;env.height=256
const ctx=env.getContext('2d')
ctx.fillStyle='#192746';ctx.fillRect(0,0,512,256)
for(const [x,y,w,h,c] of [[0,30,512,42,'#fff4c2'],[0,174,512,18,'#ffe0a2'],[70,0,58,256,'white'],[235,24,17,210,'white'],[340,15,95,142,'#ffeece']]){
 ctx.fillStyle=c;ctx.fillRect(x,y,w,h)
}
scene.environment=new T.CanvasTexture(env)
scene.environment.mapping=T.EquirectangularReflectionMapping
scene.environmentIntensity=1.6
function mesh(g,m=gold,parent=crown){
 const o=new T.Mesh(g,m);parent.add(o);return o
}
const pos=[],idx=[]
for(let i=0;i<=320;i++){
 const a=i*Math.PI/160,h=Math.pow(1-Math.abs(i%40-20)/20,.52)
 for(const [r,y] of [[1,-.53],[1.025,-.09],[1.08+.16*h,.08+.81*h],[1.01+.16*h,.08+.81*h],[.95,-.09],[.93,-.53],[1,-.53]])pos.push(r*Math.sin(a),y,r*Math.cos(a))
 if(i<320)for(let j=i*7;j<i*7+6;j++)idx.push(j,j+7,j+1,j+1,j+7,j+8)
}
const body=new T.BufferGeometry()
body.setAttribute('position',new T.Float32BufferAttribute(pos,3));body.setIndex(idx);body.computeVertexNormals();mesh(body)
for(const [r,y,t] of [[1,-.53,.056],[1,-.42,.022],[1.035,-.08,.04],[1.04,0,.014]]){
 const ring=mesh(new T.TorusGeometry(r,t,10,96));ring.rotation.x=Math.PI/2;ring.position.y=y
}
const pearl=new T.SphereGeometry(.082,16,10),cut=new T.OctahedronGeometry(1),frame=new T.TorusGeometry(.18,.029,8,4)
for(let i=0;i<8;i++){
 const arm=new T.Group();crown.add(arm);arm.rotation.y=(i+.5)*Math.PI/4
 mesh(pearl,gold,arm).position.set(0,.91,1.235)
 const gem=mesh(cut,sapphire,arm);gem.position.set(0,.27,1.14);gem.scale.set(.16,.244,.112)
 const rim=mesh(frame,gold,arm);rim.position.copy(gem.position);rim.scale.y=1.45;rim.rotation.x=.18
 const bead=mesh(pearl,gold,arm);bead.position.set(.39,-.255,.95);bead.scale.setScalar(.68)
}
const key=new T.PointLight(0xffedc1,50),rim=new T.PointLight(0x779fff,70)
rim.position.set(-3,2,-2);scene.add(key,rim)
const sprite=document.createElement('canvas');sprite.width=sprite.height=64
const c=sprite.getContext('2d'),grad=c.createRadialGradient(32,32,0,32,32,32)
;['white','#ffdc80','#ffb63236','#ffaa0000'].forEach((v,i)=>grad.addColorStop([0,.09,.32,1][i],v))
c.fillStyle=grad;c.fillRect(0,0,64,64)
const points=new T.BufferGeometry()
points.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:1350},()=>Math.random()*12-6),3))
const dust=new T.Points(points,new T.PointsMaterial({map:new T.CanvasTexture(sprite),size:.106,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
scene.add(dust)
let x=0,y=0,spin=0,drag,turn=0,hits=0,burst=0,visible=true,start=performance.now()
hero.addEventListener('pointermove',e=>{
 x=e.clientX/innerWidth-.5;y=e.clientY/innerHeight-.5
 if(drag!=null){spin+=(e.clientX-drag)*.016;drag=e.clientX}
 if(!motion())draw()
})
orb.onpointerdown=e=>{drag=e.clientX;orb.setPointerCapture(e.pointerId)}
orb.onlostpointercapture=()=>drag=null
orb.onclick=()=>{
 spin+=Math.PI/4
 if(++hits%3===0){spin+=Math.PI*2;burst=performance.now();orb.classList.add('royal');setTimeout(()=>orb.classList.remove('royal'),3000)}
 draw()
}
function draw(){
 const now=performance.now(),moving=motion(),t=moving?(now-start)/1000:0
 const progress=moving?Math.min(1,scrollY/hero.offsetHeight):0
 const flash=burst&&moving?Math.max(0,1-(now-burst)/2200):0
 const intro=moving?Math.exp(-t*1.35):0
 camera.position.set(x*.42,1.24+y*.45+progress*2,5.6+intro*6-progress*.9)
 camera.lookAt(0,0,0)
 turn+=(spin-turn)*(moving?.09:1)
 crown.rotation.set(.08*Math.sin(t)+y*.3,turn+x*.85+t*.19+intro*5,.09*Math.cos(t*.6)-progress*.36)
 crown.position.y=Math.sin(t*1.25)*.065
 key.position.set(Math.sin(t)*3,3,3.8)
 key.intensity=55+flash*140
 dust.rotation.set(t*.023,t*.052+x*.1,t*.035)
 dust.material.size=.106+flash*.35
 dust.scale.setScalar(1+flash*.4)
 renderer.render(scene,camera)
}
function run(){renderer.setAnimationLoop(visible&&motion()?draw:null);draw()}
new ResizeObserver(()=>{
 const w=orb.clientWidth,h=orb.clientHeight
 renderer.setPixelRatio(Math.min(1.6,devicePixelRatio));renderer.setSize(w,h,false)
 camera.aspect=w/h;camera.updateProjectionMatrix();run()
}).observe(orb)
new IntersectionObserver(([e])=>{visible=e.isIntersecting;run()}).observe(hero)
matchMedia('(prefers-reduced-motion: reduce)').onchange=run
canvas.addEventListener('webglcontextrestored',run)
orb.classList.add('ready')
}
mount()
