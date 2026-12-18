import { wrap } from './scents'
import { ease } from './director'

export const duration = [1180, 1080, 1290]

// Signed distance to the nearest stop controls the whole scene, including under a finger.
export function phase(position: number) {
  const stop = Math.round(position)
  const raw = 2 * (position - stop)
  return { index: wrap(stop), turn: raw, present: 1 - ease((Math.abs(raw) - 0.025) / 0.34) }
}

export function collection(
  initial: number,
  update: () => void,
  prepare: (index: number) => Promise<unknown>,
) {
  let position = initial,
    destination = initial,
    from = position,
    since = 0,
    length = 0,
    token = 0,
    waiting = false
  let grip:
    { anchor: number; start: number; direction: number; offset: number; ready: boolean } | undefined

  function select(index: number, instant = false) {
    grip = undefined
    index = wrap(index)
    const current = wrap(Math.round(position))
    destination = Math.round(position) + (index === current ? 0 : wrap(index - current) === 1 ? 1 : -1)
    const id = ++token
    from = position
    length = 0
    const begin = () => {
      if (id !== token) return
      waiting = false
      if (instant) {
        position = destination
        update()
        return
      }
      since = performance.now()
      length = duration[index] * Math.min(1, Math.abs(from - destination) ** 0.75)
      update()
    }
    waiting = index !== current
    if (waiting) {
      update()
      void prepare(index).then(begin)
    } else begin()
  }

  // A partial drag exposes the adjacent world but only releasing can commit it.
  function scrub(amount: number) {
    if (!grip) {
      token++
      length = 0
      waiting = false
      destination = Math.round(position)
      grip = { anchor: destination, start: position, direction: 0, offset: 0, ready: false }
    }
    const hold = grip
    hold.offset = Math.max(-0.47, Math.min(0.47, hold.start - hold.anchor + amount))
    const direction = Math.sign(hold.offset)
    const show = () => {
      const limit = hold.ready ? 0.47 : Math.max(0.065, Math.abs(hold.start - hold.anchor))
      position = hold.anchor + Math.max(-limit, Math.min(limit, hold.offset))
      update()
    }
    if (direction !== hold.direction) {
      hold.direction = direction
      hold.ready = false
      const id = ++token
      if (direction)
        void prepare(wrap(hold.anchor + direction)).then(() => {
          if (id !== token) return
          hold.ready = true
          show()
        })
    }
    show()
  }
  return {
    select,
    scrub,
    target: () => wrap(destination),
    step(delta: number, instant: boolean) {
      if (delta || grip) select(destination + delta, instant)
    },
    advance(time: number) {
      if (length && time - since >= length) {
        position = destination
        length = 0
      }
      if (length) {
        const t = Math.max(0, (time - since) / length)
        // Linger on the bevel without losing the ease at either end.
        const progress = ease(t) + 0.049 * Math.sin(2 * Math.PI * t) * Math.sin(Math.PI * t)
        position = from + (destination - from) * progress
      }
      return {
        ...phase(position),
        animating: length > 0,
        active: length > 0 || !!grip || waiting,
        waiting,
      }
    },
  }
}
