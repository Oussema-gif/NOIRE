import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { createServer } from 'vite'

const path = '.work/frames'
await mkdir(path, { recursive: true })
await mkdir('assets/generated', { recursive: true })
const server = await createServer({
  server: { host: '127.0.0.1', port: 5160, strictPort: true, hmr: false },
})
await server.listen()
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
try {
  await page.route('**/studio.html', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: `<!DOCTYPE html>
  <link rel="stylesheet" href="/src/style.css">
  <style>.flacon{left:50%;top:51%;width:86vh}.set:after{background:none}</style>
  <div class="stage"><div class="set"><div class="air"></div><div class="props"></div>
  <div class="flacon"><canvas></canvas></div><div class="flash"></div></div></div>`,
    }),
  )
  await page.goto('http://127.0.0.1:5160/studio.html')
  await page.evaluate(async () => {
    const { director, ease } = await import('/src/director.ts')
    const { scents } = await import('/src/scents.ts')
    const stage = document.querySelector('.stage')
    const d = director(stage, () => {})
    let last = -1
    window.expose = async (time, idx, customYaw) => {
      const index = idx ?? Math.min(2, Math.floor(time / 4))
      const progress = (time - index * 4) / 4
      if (index !== last) {
        d.set(scents[index])
        await Promise.all([...stage.querySelectorAll('img')].map((img) => img.decode()))
        last = index
      }
      const angle = customYaw ?? Math.sin(time * 1.6 - 0.9) * 0.98
      const turn =
        idx !== undefined
          ? 0
          : (index !== 0 ? ease(1 - progress * 6) * -1 : 0) +
            (index !== 2 ? ease((progress - 5 / 6) * 6) : 0)
      const macro = idx !== undefined ? 0 : ease((progress - 0.12) * 3.6) * ease((0.8 - progress) * 3.6)
      d.render(
        0,
        turn,
        idx === undefined ? 1 - ease(time / 1.4) : 0,
        angle,
        0.6 * Math.cos(time * 1.7),
        true,
        scents[(index + (turn > 0 ? 1 : 2)) % 3].id,
      )
      await Promise.all([...stage.querySelectorAll('.air img')].map((img) => img.decode()))
      stage.style.opacity = idx === undefined ? String(ease(time / 0.72) * ease((12 - time) / 0.65)) : 1
      const bottle = stage.querySelector('.flacon')
      bottle.style.scale = 1 + macro * 1.95
      bottle.style.top = 51 + macro * (index === 1 ? -40 : 32) + '%'
      stage.querySelector('.air').style.scale = 1 + macro * 0.26
      if (!bottle.classList.contains('lit')) throw Error('Film requires the WebGL renderer')
    }
  })
  const ref = []
  for (const [i, yaw] of [
    [0, -2.2],
    [0, 0.43],
    [0, 2.7],
    [1, -0.75],
    [2, 0.7],
  ]) {
    const file = '.work/angle' + ref.length + '.jpg'
    ref.push(file)
    await page.evaluate((args) => window.expose(...args), [0, i, yaw])
    await page.screenshot({ path: file, quality: 94 })
  }
  execFileSync('magick', [
    'montage',
    ...ref,
    'assets/source/house.png',
    '-tile',
    '3x2',
    '-geometry',
    '560x315+2+2',
    '-background',
    '#180f09',
    'assets/generated/reference.jpg',
  ])
  for (let n = 0; n < 288; n++) {
    await page.evaluate((t) => window.expose(t), n / 24)
    await page.screenshot({ path: path + '/' + String(n).padStart(3, '0') + '.jpg', quality: 95 })
    if (n % 48 === 0) console.log('Exposed', n)
  }
} finally {
  await browser.close()
  await server.close()
}
const encode = (...args) =>
  execFileSync(
    'ffmpeg',
    [
      '-loglevel',
      'error',
      '-y',
      '-threads',
      '2',
      '-framerate',
      '24',
      '-i',
      path + '/%03d.jpg',
      '-frames:v',
      '288',
      '-an',
      '-filter_threads',
      '2',
      '-pix_fmt',
      'yuv420p',
      '-threads',
      '3',
      ...args,
    ],
    { stdio: 'inherit' },
  )
encode(
  '-c:v',
  'libvpx-vp9',
  '-crf',
  '27',
  '-b:v',
  '0',
  '-g',
  '24',
  '-cpu-used',
  '4',
  '-row-mt',
  '1',
  'public/media/film.webm',
)
encode(
  '-c:v',
  'libopenh264',
  '-b:v',
  '4M',
  '-g',
  '24',
  '-movflags',
  '+faststart',
  'public/media/film.mp4',
)

execFileSync('ffmpeg', [
  '-loglevel',
  'error',
  '-y',
  '-ss',
  '0.92',
  '-threads',
  '2',
  '-i',
  'public/media/film.mp4',
  '-frames:v',
  '1',
  '-q:v',
  '3',
  'public/media/poster.jpg',
])
