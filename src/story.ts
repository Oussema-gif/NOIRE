import { clamp, ease } from './director'
import { get } from './ui'

// One reversible camera track. The paper and final tableau flow with the document.
export function story() {
  const notes = get('#notes'),
    house = get('#house'),
    finale = get('#invitation')
  const specimen = get('.specimen'),
    still = get('.still'),
    print = get('#house img')
  let last = -1,
    direction = ''
  return (reduced: boolean, id: string) => {
    const y = scrollY
    const key = id + (reduced ? 'still' : '')
    if (y === last && key === direction) return
    last = y
    direction = key
    const distance = (scene: HTMLElement) =>
      reduced ? 0 : Math.min(1, Math.max(-1, (scene.offsetTop - y) / innerHeight))
    const n = distance(notes),
      craft = distance(house),
      arrival = ease(clamp(distance(finale)))
    const drift = id === 'rouge' ? -1 : 1
    const arc = id === 'oud' ? 24 : id === 'veil' ? 54 : 88
    still.style.transform = `scale(${1 + 0.17 * Math.abs(n)}) translateY(${n * -4}%)`
    specimen.style.translate = `${drift * n * 127}% ${n * 65}%`
    specimen.style.rotate = `${drift * n * arc}deg`
    print.style.transform = `scale(${1 + 0.075 * Math.abs(craft)}) translateY(${-2.2 * craft}%)`
    house.style.setProperty('--key', String(craft))
    finale.style.setProperty('--approach', String(arrival))
  }
}
