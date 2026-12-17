import { gesture } from './scents'

export function bindDrag(
  node: HTMLElement,
  change: (offset: number) => void,
  lean: (n: number) => void,
  point: (x: number, y: number) => void,
  signal: AbortSignal,
) {
  let drag: { x: number; y: number; id: number } | undefined
  node.addEventListener(
    'pointerdown',
    (event) => {
      if (!event.isPrimary || event.button !== 0 || (event.target as Element).closest('button,a')) return
      drag = { x: event.clientX, y: event.clientY, id: event.pointerId }
      node.setPointerCapture(event.pointerId)
    },
    { signal },
  )
  node.addEventListener(
    'pointermove',
    (event) => {
      if (drag?.id === event.pointerId) {
        const delta = event.clientX - drag.x
        if (Math.abs(delta) > Math.abs(event.clientY - drag.y))
          lean(Math.max(-0.33, Math.min(0.33, -delta / node.clientWidth)))
      } else if (event.pointerType === 'mouse') {
        point((2 * event.clientX) / node.clientWidth - 1, (2 * event.clientY) / node.clientHeight - 1)
      }
    },
    { signal },
  )
  node.addEventListener(
    'pointerup',
    (event) => {
      if (drag?.id !== event.pointerId) return
      const delta = gesture(event.clientX - drag.x, event.clientY - drag.y, node.clientWidth)
      drag = undefined
      if (delta) change(delta)
      lean(0)
    },
    { signal },
  )
  node.addEventListener(
    'lostpointercapture',
    () => {
      drag = undefined
      lean(0)
    },
    { signal },
  )
  node.addEventListener('pointerleave', () => point(0, 0), { signal })
}
