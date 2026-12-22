import { media } from './media'
import { scents } from './scents'
export const get = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!
export const all = (s: string) => [...document.querySelectorAll<HTMLElement>(s)]

export function display(index: number) {
  const s = scents[index]
  document.documentElement.dataset.scent = s.id
  const [first, last] = s.name.split(' ')
  get('h1 span').textContent = first
  get('h1 em').textContent = last
  get('.accord').replaceChildren(
    ...s.notes.flatMap((note, i) => {
      if (!i) return [note]
      const separator = document.createElement('b')
      separator.textContent = '·'
      return [separator, note]
    }),
  )
  all('.rail button').forEach((button, i) => button.setAttribute('aria-pressed', String(index === i)))
  const list = get('.notes-list')
  const study = get('.study')
  study.classList.remove('examining')
  get('.inscription').textContent = s.name
  list.replaceChildren(
    ...s.notes.map((note, i) => {
      const item = document.createElement('details')
      item.name = 'note'
      const summary = document.createElement('summary')
      summary.append(note, document.createElement('i'))
      item.ontoggle = () => {
        if (!item.isConnected) return
        const active = list.querySelector('details[open]')
        study.classList.toggle('examining', !!active)
        if (!item.open) return
        const [x, y] = s.focus[i]
        study.style.setProperty('--fx', x + '%')
        study.style.setProperty('--fy', y + '%')
      }
      const description = document.createElement('p')
      description.textContent = s.details[i]
      item.append(summary, description)
      return item
    }),
  )
  function plate(selector: string, file: string) {
    const image = get<HTMLImageElement>(selector)
    image.hidden = false
    image.dataset.src = media(file + '.webp')
    if (image.hasAttribute('src')) image.src = image.dataset.src
  }
  plate('.still', 'notes-' + s.id)
  plate('.specimen', s.id + '-' + s.specimen)
}

export function navigation(signal: AbortSignal) {
  // Native lazy-load thresholds can include the whole page on a fast connection.
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const img = entry.target as HTMLImageElement
        if (entry.isIntersecting && img.dataset.src) {
          img.src = img.dataset.src
          if (img.parentElement?.classList.contains('vessel')) {
            get('.tableau').classList.add('ready')
            img.parentElement.style.setProperty('--silhouette', 'url(' + img.dataset.src + ')')
          }
          observer.unobserve(img)
        }
      }
    },
    { rootMargin: '85% 0px' },
  )
  // The center flacon sits on the front edge of a shallow arc.
  for (const s of scents) {
    const vessel = document.createElement('div')
    vessel.className = 'vessel ' + s.id
    const bottle = new Image()
    bottle.alt = ''
    bottle.dataset.src = media(s.id + '-print.webp')
    vessel.append(bottle, bottle.cloneNode())
    get('.trio').append(vessel)
  }
  for (const img of all('.still,.specimen,#house img,.vessel img')) observer.observe(img)
  signal.addEventListener('abort', () => observer.disconnect(), { once: true })
  const menu = get('#menu'),
    header = get('header'),
    dialog = get<HTMLDialogElement>('#cinema')
  const player = get<HTMLVideoElement>('video'),
    status = get('#cinema [role=status]')
  function open(active: boolean) {
    header.classList.toggle('open', active)
    menu.setAttribute('aria-expanded', String(active))
    if (active) get('nav a').focus()
  }
  menu.onclick = () => open(!header.classList.contains('open'))
  document.addEventListener(
    'click',
    (e) => {
      if (!(e.target as Element).closest('#menu')) open(false)
    },
    { signal },
  )
  header.addEventListener(
    'focusout',
    (e) => {
      if (!header.contains(e.relatedTarget as Node)) open(false)
    },
    { signal },
  )
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape' && header.classList.contains('open')) {
        open(false)
        menu.focus()
      }
    },
    { signal },
  )
  for (const button of all('.film'))
    button.onclick = () => {
      dialog.showModal()
      status.hidden = true
      player.hidden = false
      const path = player.canPlayType('video/webm; codecs="vp9"') ? 'webm' : 'mp4'
      player.poster = media('poster.jpg')
      player.src = media('film.' + path)
      void player.play().catch(() => {
        /* Native controls remain available if autoplay is blocked. */
      })
    }
  player.onerror = () => {
    if (dialog.open) {
      status.hidden = false
      player.hidden = true
    }
  }
  dialog.onclose = () => {
    player.pause()
    player.removeAttribute('src')
    player.load()
  }
  get('#cinema .close').onclick = () => dialog.close()
  const links = all('nav a')
  const notes = get('#notes'),
    house = get('#house')
  let section = -1
  return () => {
    const next =
      scrollY + innerHeight * 0.3 >= house.offsetTop
        ? 2
        : scrollY + innerHeight * 0.3 >= notes.offsetTop
          ? 1
          : 0
    if (section !== next) {
      links.forEach((a, i) => {
        if (i === next) a.setAttribute('aria-current', 'location')
        else a.removeAttribute('aria-current')
      })
      section = next
    }
    header.classList.toggle('contrast', scrollY > innerHeight * 0.12)
  }
}
