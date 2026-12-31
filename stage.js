import * as T from './three.module.min.js'
const hero=document.querySelector('.hero'),back=hero.querySelector('.back'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
let slide=0,timer
function show(delta){
 slide=(slide+delta+4)%4
 document.querySelector('#count').textContent='0'+(slide+1)
 back.style.opacity=0
 clearTimeout(timer)
 timer=setTimeout(()=>{back.style.backgroundImage='url(shot'+['12','03','22','30'][slide]+'.webp)';back.style.opacity=1},reduce?0:320)
}
hero.querySelector('.prev').onclick=()=>show(-1)
hero.querySelector('.next').onclick=()=>show(1)
const canvas=hero.querySelector('canvas'),context=canvas.getContext('webgl2',{alpha:true,antialias:true})
if(context){
 const renderer=new T.WebGLRenderer({canvas,context,alpha:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(48,1,.1,30)
 camera.position.z=6
 const light=new T.PointLight(0xffde94,45),dust=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshStandardMaterial({color:0xffcc66,metalness:.5,roughness:.32,emissive:0x805018}),160)
 scene.add(light,dust,new T.HemisphereLight(0xffefbf,0x446699,1.6))
 const obj=new T.Object3D()
 for(let i=0;i<160;i++){
 obj.position.set(Math.random()*14-7,Math.random()*7-3.5,Math.random()*4-2)
 obj.scale.setScalar(.004+Math.random()**4*.025)
 obj.rotation.y=i
 obj.updateMatrix();dust.setMatrixAt(i,obj.matrix)
 }
 let x=0,y=0,active=true
 hero.onpointermove=e=>{x=e.clientX/innerWidth-.5;y=e.clientY/innerHeight-.5}
 function draw(ms){
 let t=reduce?0:ms*.00025
 dust.rotation.set(Math.sin(t)*.12+y*.12,t*.32+x*.2,Math.sin(t)*.08)
 light.position.set(x*7+2,y*-5,3)
 renderer.render(scene,camera)
 }
 new ResizeObserver(()=>{camera.aspect=hero.clientWidth/hero.clientHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(hero.clientWidth,hero.clientHeight,false);draw(performance.now())}).observe(hero)
 new IntersectionObserver(([entry])=>{active=entry.isIntersecting;renderer.setAnimationLoop(active&&!reduce?draw:null)}).observe(hero)
}

