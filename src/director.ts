import { makeGlass } from './glass'

export const clamp=(x:number)=>Math.max(0,Math.min(1,x))
export function ease(x:number) {
  const t=clamp(x)
  return t*t*(3-2*t)
}
export type Shot={id:string,tilt:number,props:number[][]}
const deg=Math.PI/180
const round=(x:number)=>Math.round(x*1000)/1000
export function director(root: HTMLElement, invalidate:()=>void){
  const find=(s:string)=>root.querySelector<HTMLElement>(s)!
  const air=find('.air'), props=find('.props'), flask=find('.flacon'), flash=find('.flash')
  const canvas=flask.querySelector('canvas')!
  let glass: ReturnType<typeof makeGlass>
  const compact=matchMedia('(max-aspect-ratio:1/1)')
  const lost=(e:Event)=>{e.preventDefault();flask.classList.remove('lit');glass=undefined}
  const init=()=>{try{ glass=makeGlass(canvas) }catch{glass=undefined}invalidate()}
  canvas.addEventListener('webglcontextlost',lost)
  canvas.addEventListener('webglcontextrestored',init)
  let photo:HTMLImageElement, scene:Shot, parts:HTMLImageElement[]=[]
  const image=(file:string)=>{
    const img=new Image()
    img.alt=''
    img.draggable=false
    img.onload=invalidate
    img.onerror=()=>{ img.hidden=true;invalidate() }
    img.src='/media/'+file+'.webp'
    return img
  }
  function set(s:Shot){
    scene=s
    const sky=image(s.id + (compact.matches?'-small':''))
    air.replaceChildren(sky)
    photo?.remove()
    photo=image(s.id+'-glass')
    flask.append(photo)
    flask.classList.remove('lit')
    parts=scene.props.map((_,i)=>image(s.id+'-'+i))
    props.replaceChildren(...parts)
    resize()
  }
  let w=0, h=0, size=0
  function resize(){
    w=root.offsetWidth
    h=root.offsetHeight
    size=Math.min(Math.round(flask.offsetWidth*Math.min(devicePixelRatio,1.75)),1152)
    parts.forEach((part,i)=>{
      part.className="prop"
      const [x,y,width,px,py,pw]=scene.props[i]
      const mobile=compact.matches
      part.style.left=(mobile?px:x)+'%'
      part.style.top=(mobile?py:y)+'%'
      part.style.width=(mobile?pw:width)+'%'
    })
    invalidate()
  }
  function render(p:number,turn:number,enter:number,mx:number,my:number,film=false){
    const m=compact.matches
    const macro=Math.sin(Math.PI*p)**2
    const end=ease(p)
    const spin=turn*turn
    const roll=scene.tilt*(1-end)+macro*13+turn*17-enter*6+mx*3
    const yaw=(scene.tilt>0?-6:6)*(1-end)+Math.sin(2*Math.PI*p)*31+end*13+mx*14+enter*29
    const theta=yaw*(1-Math.abs(turn))+turn*88
    const tx= (m?0:-.25*end)*w+(.013*mx-.055*turn)*w
    const ty=h*(.035*end+(m?.018:.089)*macro+enter*.06+my*.016-.025*spin)
    const scale=(1+(m?2.05:1.95)*macro-.12*end-.08*enter+.19*spin)
    const shine=.98+mx*.27-1.24*enter-.92*p+.64*turn
    const ok=glass?.draw(photo,theta*deg,shine,macro>.22?Math.min(1400,size*2):size)
    flask.classList.toggle('lit',!!ok)
    flask.style.transform='translate3d('+round(tx)+'px,'+round(ty)+'px,0) rotate('+round(roll)+'deg) scale('+round(scale)+')'+(ok?'':' perspective(1150px) rotateY('+round(theta*.88)+'deg)')
    const flow=scene.id==='veil'?1:scene.id==='rouge'?-1:0
    air.style.transform='translate('+round(mx*-1+turn*8+end*-4)+'%,'+round(my*-1+macro*6)+'%) scale('+round(1.04+end*.2+spin*.36+macro*.32)+')'
    parts.forEach((part,i)=>{
      const sign=i%2?1:-1
      const depth=[1.15,.7,1.44,1][i]
      const x=w*(depth*(mx*.03+turn*.95+sign*(macro*.44+enter*.14))-end*(m?0:(sign>0?-.068:.21)))
      const y=h*(depth*my*.04-sign*turn*.42+enter*sign*.2+macro*(sign*.38-flow*.24)+end*(m?0:sign*.08))
      part.style.transform='translate3d('+round(x)+'px,'+round(y)+'px,0) rotate('+round(turn*105+sign*end*63+my*5+enter*40+flow*macro*76)+'deg) scale('+round(1+depth*(macro*1.2+spin*1.6))+')'
    })
    flash.style.opacity=String(clamp(spin*1.1+enter*.22))
    flash.style.transform='translateX('+(-turn*7+enter*25)+'%)'
    if(!film) root.style.setProperty('--rise',String(round(1-ease((p-.015)/.26)+ease((p-.74)/.25))))
  }
  init()
  return {set,render,resize,destroy(){
    glass?.destroy()
    canvas.removeEventListener('webglcontextlost',lost)
    canvas.removeEventListener('webglcontextrestored',init)
  }}
}
