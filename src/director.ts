import { media } from './media'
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
    img.src = media(file + '.webp')
    return img
  }
  const skyFile = (s: Shot) => s.id + (compact.matches ? '-small' : '')
  function load(s: Shot) {
    const key = skyFile(s)
    const images = [image(key), image(s.id + '-glass'), ...s.props.map((_, i) => image(s.id + '-' + i))]
    return { key, images }
  }
  // Only the current set and one prepared set are held. Move the decoded nodes
  // onto the stage, including the base sky, in the same frame as the inscription.
  let staged: (ReturnType<typeof load> & { ready: Promise<unknown> }) | undefined
  function prepare(s: Shot) {
    if (staged?.key !== skyFile(s)) {
      const pending = load(s)
      staged = { ...pending, ready: Promise.allSettled(pending.images.map((i) => i.decode())) }
    }
    return staged.ready
  }
  function set(s: Shot) {
    scene = s
    const incoming = staged?.key === skyFile(s) ? staged : load(s)
    const previous = air.querySelector('img')
    const [sky, bottle, ...matter] = incoming.images
    if (previous && photo)
      staged = {
        key: previous.src.split('/').pop()!.replace('.webp', ''),
        images: [previous, photo, ...parts],
        ready: Promise.resolve(),
      }
    sky.style.clipPath = ''
    air.replaceChildren(sky)
    edge = undefined
    photo?.remove()
    photo = bottle
    flask.append(photo)
    flask.classList.remove('lit')
    parts = matter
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
      const src = media(scene.id + (compact.matches ? '-small' : '') + '.webp')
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
  const near = new Image(),
    far = new Image()
  near.alt = far.alt = ''
  near.className = 'pane near'
  far.className = 'pane far'
  function render(
    p: number,
    turn: number,
    enter: number,
    mx: number,
    my: number,
    film = false,
    adjacent?: string,
  ) {
    // A strip of each environment is magnified and reflected at the cut.
    const sweep = clamp((Math.abs(turn) - 0.12) / 0.88)
    const seam = turn > 0 ? sweep * 68 - 18 : 118 - sweep * 68
    if (sweep && adjacent) {
      const key = adjacent + (compact.matches ? '-small' : '')
      const src = media(key + '.webp')
      if (edge?.getAttribute('src') !== src) {
        edge?.remove()
        edge = staged?.key === key ? staged.images[0] : image(key)
      }
      if (!edge.isConnected) air.append(edge)
      const slant = compact.matches ? 15 : 7
      const a = round(seam + slant),
        b = round(seam - slant)
      edge.style.clipPath =
        turn > 0
          ? `polygon(0 0,${a}% 0,${b}% 100%,0 100%)`
          : `polygon(${a}% 0,100% 0,100% 100%,${b}% 100%)`
      const first = air.firstElementChild as HTMLImageElement
      const left = turn > 0 ? edge : first,
        right = turn > 0 ? first : edge
      const width = round((compact.matches ? 10 : 5) * ease(sweep * 2))
      for (const [pane, source, direction] of [
        [near, left, -1],
        [far, right, 1],
      ] as const) {
        if (pane.src !== source.src) pane.src = source.src
        if (!pane.isConnected) air.append(pane)
        const u = a + direction * width,
          v = b + direction * width * 0.54
        pane.style.clipPath = `polygon(${a}% 0,${u}% 0,${v}% 100%,${b}% 100%)`
        pane.style.transformOrigin = round(seam) + '% 50%'
      }
    } else {
      if (edge && edge !== air.firstElementChild) edge.remove()
      near.remove()
      far.remove()
    }
    const m = compact.matches
    const macro = Math.sin(Math.PI * p) ** 2
    const end = ease(p)
    const spin = turn * turn
    root.style.setProperty('--shade', String(m ? 0 : ease((p - 0.58) / 0.38)))
    const follow = turn * (1 - Math.abs(turn))
    const counter = Math.sign(turn) * Math.sin(Math.PI * clamp(Math.abs(turn) / 0.32))
    const roll =
      (scene.tilt * (1 - end) + macro * 13 + mx * 3) * (1 - spin) +
      follow * 14 -
      counter * 2.5 -
      enter * 6
    const yaw =
      (scene.tilt > 0 ? -6 : 6) * (1 - end) +
      Math.sin(2 * Math.PI * p) * 31 +
      end * 13 +
      mx * 14 +
      enter * 29
    const theta = yaw * (1 - Math.abs(turn)) + turn * 90
    const center = m || film ? 0 : -0.12
    const tx = ((m ? 0 : -0.25 * end) * (1 - spin) + center * spin + 0.013 * mx - 0.12 * follow) * w
    const ty =
      h *
      (0.035 * end + (m ? 0.062 : 0.089) * macro + enter * 0.06 + my * 0.016 + (m ? 0 : 0.038) * spin)
    const scale =
      1 +
      (m ? 1.82 : 1.95) * macro -
      0.12 * end -
      0.08 * enter +
      (m ? 0.19 : 0.126) * spin -
      counter * counter * 0.023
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
      round(-mx + follow * 9 - end * 4 * (1 - spin)) +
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
        (depth * (mx * 0.03 + turn * (flow < 0 ? 0.61 : 0.79) + sign * (macro * 0.44 + enter * 0.14)) -
          end * (m ? 0 : sign > 0 ? -0.068 : 0.21))
      const y =
        h *
        (depth * my * 0.04 -
          sign * turn * (flow < 0 ? 0.26 : 0.4) +
          Math.sin(Math.abs(turn) * Math.PI) * flow * (flow > 0 ? 0.23 : 0.12) +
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
        round(
          turn * (flow < 0 ? 176 * sign : flow > 0 ? 61 : 32) +
            sign * end * 63 +
            my * 5 +
            enter * 40 +
            flow * macro * 76,
        ) +
        'deg) scale(' +
        round(1 + depth * (macro * 1.2 + spin * 1.6)) +
        ')'
    })
    flash.style.opacity = String(clamp(spin * 0.42 + enter * 0.22))
    flash.style.transform = 'translateX(' + (turn ? (seam - 50) * 1.18 : enter * 25) + '%)'
    if (!film)
      root.style.setProperty(
        '--rise',
        String(round(1 - ease((p - 0.015) / 0.26) + ease((p - 0.74) / 0.25))),
      )
  }
  init()
  return {
    set,
    prepare,
    render,
    resize,
    destroy() {
      glass?.destroy()
      canvas.removeEventListener('webglcontextlost', lost)
      canvas.removeEventListener('webglcontextrestored', init)
    },
  }
}
