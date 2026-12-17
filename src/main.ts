import { director, clamp, ease } from './director'
import { indexOfScent, scents, wrap } from './scents'
import { collection } from './collection'
import { bindDrag } from './gesture'
import { get, all, navigation, display } from './ui'
import { sound } from './sound'

const stage = get('.stage')
const reduced = matchMedia('(prefers-reduced-motion:reduce)')
const abort = new AbortController()
const { signal } = abort
const start = performance.now()
let frame = 0,
  mx = 0,
  my = 0,
  x = 0,
  y = 0,
  drag = 0,
  lean = 0,
  selected = -1,
  wasEnd: boolean | undefined
const urlIndex = () => indexOfScent(new URLSearchParams(location.search).get('scent'))
function update() {
  if (!frame && !signal.aborted) frame = requestAnimationFrame(draw)
}
const nav = navigation(signal)
const ambience = sound(get('#sound'))
const shot = director(stage, update)
const dial = collection(urlIndex(), update)
const copy = get('.copy'),
  cue = get('.explore'),
  kind = get('.kind')
const still = get('.still'),
  notes = get('#notes')
const header = get('header')
const cinema = get<HTMLDialogElement>('#cinema')
let distance = 0
function resize() {
  distance = get('#collection').offsetHeight - stage.offsetHeight
  shot.resize()
}
function apply(index: number) {
  selected = index
  display(index)
  shot.set(scents[index])
  ambience.select(index)
  if (index !== urlIndex()) {
    const url = new URL(location.href)
    url.searchParams.set('scent', scents[index].id)
    history.replaceState(null, '', url)
  }
}
function draw(t: number) {
  frame = 0
  const p = distance > 0 ? clamp(scrollY / distance) : 0
  const intro = reduced.matches ? 0 : 1 - ease((t - start) / 1250)
  const state = dial.advance(t)
  const changed = selected !== state.index
  if (changed) apply(state.index)
  const end = p > 0.5
  if (changed || end !== wasEnd) {
    wasEnd = end
    stage.classList.toggle('second', end)
    kind.textContent = end ? scents[selected].chapter : 'Eau de parfum'
    cue.textContent = end || reduced.matches ? 'Scent notes' : 'Scroll to explore'
    cue.setAttribute('href', end || reduced.matches ? '#notes' : '#universe')
  }
  nav()
  if (!reduced.matches) {
    const offset = clamp((notes.offsetTop - scrollY) / innerHeight)
    still.style.transform = 'scale(' + (1 + offset * 0.18) + ') translateY(' + offset * -4 + '%)'
  } else still.style.transform = ''
  x += (mx - x) * 0.135
  y += (my - y) * 0.135
  lean += (drag - lean) * 0.22
  if (state.active || reduced.matches) lean = 0
  const tilt = state.turn + lean
  copy.style.setProperty('--present', String(state.present))
  copy.style.setProperty('--shift', -tilt * 38 + 'px')
  const hidden = p > 0.26 && p < 0.75
  copy.inert = hidden
  stage.classList.toggle('macro', hidden)
  stage.toggleAttribute('data-turning', state.active)
  if (scrollY <= distance + stage.offsetHeight || changed || state.active)
    shot.render(
      p,
      tilt,
      intro,
      x,
      y,
      false,
      state.active ? scents[wrap(selected + Math.sign(tilt))].id : undefined,
    )
  if (intro || state.active || Math.abs(mx - x) + Math.abs(my - y) + Math.abs(lean - drag) > 0.002)
    update()
}
const step = (delta: number) => dial.step(delta, reduced.matches)
all('.arrows button').forEach((button, i) => (button.onclick = () => step(i ? 1 : -1)))
all('.rail button').forEach((button, i) => (button.onclick = () => dial.select(i, reduced.matches)))
bindDrag(
  stage,
  step,
  (n) => {
    if (!reduced.matches) {
      drag = n
      update()
    }
  },
  (a, b) => {
    if (!reduced.matches) {
      mx = a
      my = b
      update()
    }
  },
  signal,
)
window.addEventListener(
  'keydown',
  (e) => {
    if (
      cinema.open ||
      header.classList.contains('open') ||
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      scrollY > distance + stage.offsetHeight * 0.55
    )
      return
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      step(e.key === 'ArrowRight' ? 1 : -1)
    }
  },
  { signal },
)
window.addEventListener('resize', resize, { signal })
window.addEventListener('scroll', update, { passive: true, signal })
window.addEventListener('popstate', () => dial.select(urlIndex(), true), { signal })
document.addEventListener('visibilitychange', () => ambience.pause(document.hidden), { signal })
reduced.addEventListener(
  'change',
  () => {
    mx = my = x = y = drag = lean = 0
    dial.select(dial.target(), true)
    wasEnd = undefined
    resize()
  },
  { signal },
)
function dispose() {
  abort.abort()
  cancelAnimationFrame(frame)
  shot.destroy()
  ambience.stop()
}
window.addEventListener(
  'pagehide',
  (e) => {
    if (!e.persisted) dispose()
  },
  { signal },
)
if (import.meta.hot) import.meta.hot.dispose(dispose)
document.addEventListener(
  'error',
  (e) => {
    if (e.target instanceof HTMLImageElement) e.target.hidden = true
  },
  { capture: true, signal },
)
draw(start)
resize()

// Some engines restore an old scroll offset on reload after resolving the fragment.
// Resolve an explicit deep link against the final layout, leaving history traversal alone.
const linkedSection = document.getElementById(location.hash.slice(1))
const navigationEntry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
if (linkedSection?.matches('main section, #universe') && navigationEntry?.type !== 'back_forward') {
  window.addEventListener('pageshow', () => {
    requestAnimationFrame(() => {
      if (!signal.aborted && location.hash === '#' + linkedSection.id) {
        linkedSection.scrollIntoView({ behavior: 'instant' })
      }
    })
  }, { signal, once: true })
}
