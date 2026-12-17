import { makeGlass } from './glass'

export const clamp = (x: number) => Math.max(0, Math.min(1, x))
export function ease(x: number) {
  const t = clamp(x)
  return t * t * (3 - 2 * t)
}
export type Shot = { id: string; tilt: number; props: number[][] }
const deg = Math.PI / 180
const round = (x: number) => Math.round(x * 1000) / 1000
export function director(root: HTMLElement, invalidate: () => void) {
  const find = (s: string) => root.querySelector<HTMLElement>(s)!
  const air = find('.air'),
    props = find('.props'),
    flask = find('.flacon'),
    flash = find('.flash')
  const canvas = flask.querySelector('canvas')!
  let glass: ReturnType<typeof makeGlass>
  const compact = matchMedia('(max-aspect-ratio:1/1)')
  const lost = (e: Event) => {
    e.preventDefault()
    flask.classList.remove('lit')
    glass = undefined
  }
  const init = () => {
    try {
      glass = makeGlass(canvas)
    } catch {
      glass = undefined
    }
    invalidate()
  }
  canvas.addEventListener('webglcontextlost', lost)
  canvas.addEventListener('webglcontextrestored', init)
  let photo: HTMLImageElement,
    scene: Shot,
    parts: HTMLImageElement[] = []
  const image = (file: string) => {
    const img = new Image()
    img.alt = ''
    img.draggable = false
    img.onload = invalidate
    img.onerror = () => {
      img.hidden = true
      invalidate()
    }
    if (file.endsWith('-glass') || file.startsWith(scene.id + '-small') || file === scene.id)
      img.fetchPriority = 'high'
    img.src = '/media/' + file + '.webp'
    return img
  }
  function set(s: Shot) {
    scene = s
    const sky = image(s.id + (compact.matches ? '-small' : ''))
    air.replaceChildren(sky)
    photo?.remove()
    photo = image(s.id + '-glass')
    flask.append(photo)
    flask.classList.remove('lit')
    parts = scene.props.map((_, i) => image(s.id + '-' + i))
    props.replaceChildren(...parts)
    resize()
  }
  let w = 0,
    h = 0,
    size = 0,
    edge: HTMLImageElement | undefined
  function resize() {
    w = root.offsetWidth
    h = root.offsetHeight
    size = Math.min(Math.round(flask.offsetWidth * Math.min(devicePixelRatio, 1.75)), 1152)
    if (scene) {
      const src = '/media/' + scene.id + (compact.matches ? '-small' : '') + '.webp'
      const sky = air.querySelector('img')
      if (sky && sky.getAttribute('src') !== src) {
        sky.hidden = false
        sky.src = src
      }
    }
    parts.forEach((part, i) => {
      part.className = 'prop'
      const [x, y, width, px, py, pw] = scene.props[i]
      const mobile = compact.matches
      part.style.left = (mobile ? px : x) + '%'
      part.style.top = (mobile ? py : y) + '%'
      part.style.width = (mobile ? pw : width) + '%'
    })
    invalidate()
  }
  function render(
    p: number,
    turn: number,
    enter: number,
    mx: number,
    my: number,
    film = false,
    adjacent?: string,
  ) {
    // Two complementary masks meet at the exact edge-on frame. Only the sky is shared.
    const sweep = ease((Math.abs(turn) - 0.19) / 0.81)
    if (sweep > 0 && adjacent) {
      const src = '/media/' + adjacent + (compact.matches ? '-small' : '') + '.webp'
      if (edge?.getAttribute('src') !== src) {
        edge?.remove()
        edge = new Image()
        edge.alt = ''
        edge.src = src
        edge.onerror = () => {
          if (edge?.getAttribute('src') === src) edge.hidden = true
        }
      }
      if (!edge.isConnected) air.append(edge)
      const b = sweep * 64 - 14
      edge.style.clipPath =
        turn > 0
          ? 'polygon(0 0,' + (b + 12) + '% 0,' + (b - 12) + '% 100%,0 100%)'
          : 'polygon(' + (112 - b) + '% 0,100% 0,100% 100%,' + (88 - b) + '% 100%)'
    } else edge?.remove()
    const m = compact.matches
    const macro = Math.sin(Math.PI * p) ** 2
    const end = ease(p)
    const spin = turn * turn
    root.style.setProperty('--shade', String(m ? 0 : ease((p - 0.58) / 0.38)))
    const follow = turn * (1 - Math.abs(turn))
    const roll = (scene.tilt * (1 - end) + macro * 13 + mx * 3) * (1 - spin) + follow * 21 - enter * 6
    const yaw =
      (scene.tilt > 0 ? -6 : 6) * (1 - end) +
      Math.sin(2 * Math.PI * p) * 31 +
      end * 13 +
      mx * 14 +
      enter * 29
    const theta = yaw * (1 - Math.abs(turn)) + turn * 89
    const tx = (m ? 0 : -0.25 * end) * w + (0.013 * mx - 0.095 * follow) * w
    const ty = h * (0.035 * end + (m ? 0.062 : 0.089) * macro + enter * 0.06 + my * 0.016 - 0.025 * spin)
    const scale = 1 + (m ? 1.82 : 1.95) * macro - 0.12 * end - 0.08 * enter + 0.19 * spin
    const shine = 0.98 + mx * 0.27 - 1.24 * enter - 0.92 * p + 0.64 * follow
    const ok = glass?.draw(
      photo,
      theta * deg,
      shine,
      film ? 1180 : macro > 0.22 ? Math.min(1400, size * 2) : size,
    )
    flask.classList.toggle('lit', !!ok)
    flask.style.transform =
      'translate3d(' +
      round(tx) +
      'px,' +
      round(ty) +
      'px,0) rotate(' +
      round(roll) +
      'deg) scale(' +
      round(scale) +
      ')' +
      (ok ? '' : ' perspective(1150px) rotateY(' + round(theta * 0.88) + 'deg)')
    const flow = scene.id === 'veil' ? 1 : scene.id === 'rouge' ? -1 : 0
    air.style.transform =
      'translate(' +
      round(mx * -1 + follow * 18 + end * -4) +
      '%,' +
      round(my * -1 + macro * 6) +
      '%) scale(' +
      round(1.04 + end * 0.2 + spin * 0.36 + macro * 0.32) +
      ')'
    parts.forEach((part, i) => {
      const sign = i % 2 ? 1 : -1
      const depth = [1.15, 0.7, 1.44, 1][i]
      const x =
        w *
        (depth * (mx * 0.03 + turn * 0.79 + sign * (macro * 0.44 + enter * 0.14)) -
          end * (m ? 0 : sign > 0 ? -0.068 : 0.21))
      const y =
        h *
        (depth * my * 0.04 -
          sign * turn * 0.42 +
          Math.sin(Math.abs(turn) * Math.PI) * flow * 0.19 +
          enter * sign * 0.2 +
          macro * (sign * 0.38 - flow * 0.24) +
          end * (m ? 0 : sign * 0.08))
      part.style.opacity = String(1 - ease((Math.abs(turn) - 0.33) / 0.62))
      part.style.transform =
        'translate3d(' +
        round(x) +
        'px,' +
        round(y) +
        'px,0) rotate(' +
        round(turn * 105 + sign * end * 63 + my * 5 + enter * 40 + flow * macro * 76) +
        'deg) scale(' +
        round(1 + depth * (macro * 1.2 + spin * 1.6)) +
        ')'
    })
    flash.style.opacity = String(clamp(spin * 0.85 + enter * 0.22))
    flash.style.transform = 'translateX(' + (follow * 84 + enter * 25) + '%)'
    if (!film)
      root.style.setProperty(
        '--rise',
        String(round(1 - ease((p - 0.015) / 0.26) + ease((p - 0.74) / 0.25))),
      )
  }
  init()
  return {
    set,
    render,
    resize,
    destroy() {
      glass?.destroy()
      canvas.removeEventListener('webglcontextlost', lost)
      canvas.removeEventListener('webglcontextrestored', init)
    },
  }
}
