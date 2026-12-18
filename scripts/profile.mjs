import { chromium } from 'playwright'
import { writeFile } from 'node:fs/promises'
const b = await chromium.launch()
const results = []
for (const [width, height] of [
  [1440, 900],
  [390, 844],
]) {
  const page = await b.newPage({ viewport: { width, height } })
  const c = await page.context().newCDPSession(page)
  await page.addInitScript(() => {
    window.observed = {}
    for (const type of ['longtask', 'long-animation-frame']) {
      const events = (window.observed[type] = [])
      if (PerformanceObserver.supportedEntryTypes.includes(type))
        new PerformanceObserver((l) =>
          l.getEntries().forEach((e) => events.push(Math.round(e.duration))),
        ).observe({ type, buffered: true })
    }
  })
  await page.goto('http://127.0.0.1:4173/')
  const stats = async () => {
    await c.send('HeapProfiler.collectGarbage')
    return {
      ...(await page.evaluate(() => {
        const canvas = document.querySelector('canvas')
        const sources = new Map(
          [...document.images].map((im) => [im.currentSrc, im.naturalWidth * im.naturalHeight]),
        )
        return {
          canvas: canvas.width,
          domImageRgbaMiB: +(([...sources.values()].reduce((a, b) => a + b) * 4) / 1048576).toFixed(2),
          requested: performance.getEntriesByType('resource').length,
        }
      })),
      heap: (await c.send('Runtime.getHeapUsage')).usedSize,
      ...(await c.send('Memory.getDOMCounters')),
    }
  }
  const pause = (n) => page.waitForTimeout(n)
  await pause(1600)
  const samples = [await stats()]
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 3; j++) {
      await page.keyboard.press('ArrowRight')
      await pause(1370)
    }
    for (const id of ['universe', 'notes', 'house', 'invitation', 'collection']) {
      await page.evaluate(
        (id) => document.getElementById(id).scrollIntoView({ behavior: 'instant' }),
        id,
      )
      await pause(330)
    }
    samples.push(await stats())
  }
  results.push({ width, height, samples, events: await page.evaluate(() => window.observed) })
  await page.close()
}
await b.close()
await writeFile(process.argv[2], JSON.stringify(results, null, 2) + '\n')
