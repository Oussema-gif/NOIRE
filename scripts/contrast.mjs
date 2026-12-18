import { chromium } from 'playwright'
import { execFileSync } from 'node:child_process'
import { writeFile } from 'node:fs/promises'
const browser = await chromium.launch()
const selectors = [
  'header .brand',
  'nav a',
  '#sound',
  '#menu',
  '.rail button',
  '.arrows',
  '.explore',
  '.film',
  '.kind',
  'h1',
  '.accord',
  '.discover',
]
const pixel = (x) => (x <= 10 ? x / 3294.6 : ((x / 255 + 0.055) / 1.055) ** 2.4)
const light = (r, g, b) => 0.2126 * pixel(r) + 0.7152 * pixel(g) + 0.0722 * pixel(b)
const output = {}
try {
  for (const [width, height] of [
    [1920, 1080],
    [1440, 900],
    [1280, 720],
    [430, 932],
    [768, 1024],
    [390, 844],
    [360, 800],
  ]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
    await page.goto(process.env.BASE_URL ?? 'http://127.0.0.1:4173/')
    await page.addStyleTag({
      content:
        selectors.map((s) => 'body ' + s).join(',') +
        '{color:var(--probe,#fff1dc)!important;text-shadow:none!important;filter:none!important}',
    })
    for (const id of ['oud', 'veil', 'rouge']) {
      if (id !== 'oud') await page.keyboard.press('ArrowRight')
      await page.waitForSelector('html[data-scent=' + id + ']')
      await page.waitForTimeout(250)
      const boxes = await page.evaluate(
        (selectors) =>
          selectors.flatMap((s) =>
            [...document.querySelectorAll(s)].map((el) => {
              const { left, top, right, bottom } = el.getBoundingClientRect()
              return { s, left: Math.floor(left), top: Math.floor(top), right, bottom }
            }),
          ),
        selectors,
      )
      async function colors(value) {
        await page.evaluate((value) => document.body.style.setProperty('--probe', value), value)
        const shot = await page.screenshot()
        return execFileSync('magick', ['png:-', '-depth', '8', 'RGB:-'], {
          input: shot,
          maxBuffer: width * height * 4,
        })
      }
      const white = await colors('white'),
        black = await colors('black'),
        bg = await colors('transparent')
      const sample = (output[width + '-' + id] = {})
      for (const { s, left, top, right, bottom } of boxes) {
        const values = []
        for (let y = Math.max(top, 0); y < Math.min(bottom, height); y++)
          for (let x = Math.max(left, 0); x < Math.min(width, right); x++) {
            const k = 3 * (y * width + x)
            if (white[k] - black[k] > 110)
              values.push((light(255, 241, 220) + 0.05) / (light(bg[k], bg[k + 1], bg[k + 2]) + 0.05))
          }
        if (values.length) {
          const min = Math.min(...values)
          sample[s] = Math.min(sample[s] ?? 22, Math.floor(min * 100) / 100)
        }
      }
      console.log(
        width,
        id,
        Object.entries(sample).filter(([s, v]) => v < (s === 'h1' || s === 'header .brand' ? 3 : 4.5)),
      )
    }
    await page.close()
  }
  await writeFile('docs/contrast.json', JSON.stringify(output, null, 2) + '\n')
} finally {
  await browser.close()
}
