import { director,clamp,ease } from './director'
import { oud } from './scents'
const stage=document.querySelector<HTMLElement>('.stage')!
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
let start=performance.now(),frame=0,mx=0,my=0,x=0,y=0
function update(){ if(!frame) frame=requestAnimationFrame(draw) }
const shot=director(stage,update)
shot.set(oud)
function draw(t:number){
  frame=0
  const p=reduced.matches?0:clamp(scrollY/(stage.offsetHeight*1.6))
  stage.classList.toggle("second",p>.5)
  const intro=reduced.matches?0:1-ease((t-start)/1250)
  x+=(mx-x)*.12
  y+=(my-y)*.12
  shot.render(p,0,intro,x,y)
  if(intro||Math.abs(mx-x)+Math.abs(my-y)>.002) update()
}
window.addEventListener('resize',shot.resize)
window.addEventListener('scroll',update)
stage.addEventListener('pointermove',e=>{
  if(reduced.matches||e.pointerType==='touch') return
  mx=2*e.clientX/innerWidth-1
  my=2*e.clientY/innerHeight-1
  update()
})
