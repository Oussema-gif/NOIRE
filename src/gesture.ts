import { gesture } from './scents'

export function bindDrag(
  node: HTMLElement,
  change: (offset: number) => void,
  scrub: (n: number) => void,
  point: (x: number, y: number) => void,
  signal: AbortSignal,
) {
  let drag: { x: number; y: number; id: number } | undefined
  function cancel() {
    if (drag) change(0)
    drag = undefined
  }
  node.addEventListener('pointercancel', cancel, { signal })
  node.addEventListener('lostpointercapture', cancel, { signal })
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
        if (Math.abs(delta) >= Math.abs(event.clientY - drag.y))
          scrub(-delta / Math.min(720, node.clientWidth * 1.18))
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
      change(delta)
    },
    { signal },
  )
  node.addEventListener('pointerleave', () => point(0, 0), { signal })
}
