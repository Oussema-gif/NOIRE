import { scents, wrap } from './scents'
import { ease } from './director'

export const duration = [1010, 1060, 1140]

// The signed distance to a whole stop determines which face and label own a frame.
export function phase(position: number) {
  const stop = Math.round(position)
  const raw = 2 * (position - stop)
  return { index: wrap(stop), turn: raw, present: 1 - ease((Math.abs(raw) - 0.035) / 0.35) }
}

export function collection(initial: number, update: () => void) {
  let position = initial,
    destination = initial,
    from = position,
    since = 0,
    length = 0
  const cache = new Map<string, HTMLImageElement[]>()
  const prepare = (index: number) => {
    const { id } = scents[index]
    const key = id + (matchMedia('(max-aspect-ratio:1/1)').matches ? '-small' : '')
    if (!cache.has(key)) {
      const images = [id + '-glass', key, ...[0, 1, 2, 3].map((i) => id + '-' + i)].map((file) => {
        const img = new Image()
        img.src = '/media/' + file + '.webp'
        return img
      })
      cache.clear()
      cache.set(key, images)
      return Promise.allSettled(images.map((img) => img.decode()))
    }
    return Promise.resolve()
  }
  let waiting = false,
    token = 0
  function select(index: number, instant = false) {
    index = wrap(index)
    const current = wrap(Math.round(position))
    destination = Math.round(position) + (index === current ? 0 : wrap(index - current) === 1 ? 1 : -1)
    const id = ++token
    from = position
    length = 0
    if (instant) {
      waiting = false
      position = destination
      update()
      return
    }
    waiting = true
    const begin = () => {
      if (id !== token) return
      waiting = false
      since = performance.now()
      length = duration[index] * Math.min(1, Math.abs(from - destination))
      update()
    }
    if (index === current) begin()
    else
      void Promise.race([prepare(index), new Promise((resolve) => setTimeout(resolve, 1000))]).then(
        begin,
      )
  }
  return {
    select,
    target: () => wrap(destination),
    step(delta: number, instant: boolean) {
      select(destination + delta, instant)
    },
    advance(time: number) {
      if (length && time - since >= length) {
        position = destination
        length = 0
      }
      if (length) position = from + (destination - from) * ease((time - since) / length)
      return { ...phase(position), active: length > 0, waiting }
    },
  }
}
