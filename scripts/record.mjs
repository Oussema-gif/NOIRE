import { chromium } from 'playwright'
import { execFileSync } from 'node:child_process'
import { mkdir } from 'node:fs/promises'

const dir = 'docs/film'
await mkdir(dir, { recursive: true })
const url = process.env.BASE_URL ?? 'http://127.0.0.1:4173/'
const browser = await chromium.launch()
const viewport = { width: 540, height: 960 }
const ctx = await browser.newContext({
  viewport,
  hasTouch: true,
  isMobile: true,
  recordVideo: { dir: '.work', size: viewport },
})
const page = await ctx.newPage()
const pause = (ms) => page.waitForTimeout(ms)
const scroll = async (target, duration) => {
  await page.evaluate(
    async ([target, duration]) => {
      const start = window.scrollY
      const end = document.getElementById(target).getBoundingClientRect().top + start
      const since = performance.now()
      await new Promise((resolve) => {
        function frame(t) {
          const u = Math.min(1, (t - since) / duration)
          window.scrollTo({
            top: start + (end - start) * (0.5 - 0.5 * Math.cos(Math.PI * u)),
            behavior: 'instant',
          })
          if (u < 1) requestAnimationFrame(frame)
          else resolve()
        }
        requestAnimationFrame(frame)
      })
    },
    [target, duration],
  )
}
try {
  await page.goto(url)
  await pause(2200)
  const client = await ctx.newCDPSession(page)
  const move = (type, x) =>
    client.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: type === 'touchEnd' ? [] : [{ x, y: 311 }],
    })
  await move('touchStart', 361)
  for (let x = 357; x >= 141; x -= 9) {
    await move('touchMove', x)
    await pause(18)
  }
  await move('touchEnd', 141)
  await pause(2600)
  await page.locator('[aria-label="Next fragrance"]').tap()
  await pause(2550)
  await scroll('universe', 2500)
  await pause(1150)
  await page.keyboard.press('ArrowRight')
  await pause(1800)
  await scroll('notes', 1050)
  await page.locator('summary').first().tap()
  await pause(1600)
  await page.locator('summary').nth(1).tap()
  await pause(1450)
  await scroll('house', 1250)
  await pause(1600)
  await scroll('invitation', 1300)
  await pause(2450)
  await ctx.close()
  await page.video().saveAs(dir + '/interactions.webm')
} finally {
  await browser.close()
}
execFileSync(
  'ffmpeg',
  [
    '-loglevel',
    'error',
    '-y',
    '-threads',
    '2',
    '-i',
    dir + '/interactions.webm',
    '-an',
    '-filter_threads',
    '2',
    '-vf',
    'scale=1080:1920:flags=lanczos,format=yuv420p',
    '-c:v',
    'libopenh264',
    '-b:v',
    '7M',
    '-threads',
    '3',
    '-movflags',
    '+faststart',
    dir + '/noire-reel.mp4',
  ],
  { stdio: 'inherit' },
)
