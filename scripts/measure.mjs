import { writeFile } from 'node:fs/promises'
import { env } from 'node:process'
import { URL } from 'node:url'
import { chromium } from 'playwright'

const baseURL = env.BASE_URL || 'http://127.0.0.1:4173/'

// Runs in the page before any application scripts. Sample one document per run.
function observe() {
  const metrics = { lcpMs: null, cls: 0, inpEstimateMs: null, observedInteractions: 0 }
  const interactions = new Map()
  let first = 0,
    last = 0,
    score = 0
  function watch(type, consume) {
    new PerformanceObserver((list) => list.getEntries().forEach(consume)).observe({
      type,
      buffered: true,
      durationThreshold: 16,
    })
  }
  watch('largest-contentful-paint', (entry) => {
    metrics.lcpMs = Math.round(entry.startTime)
    metrics.lcpElement = entry.element?.tagName
    metrics.lcpAsset = entry.url ? entry.url.split('/').pop().split('?')[0] : null
  })
  watch('layout-shift', ({ startTime, hadRecentInput, value }) => {
    if (hadRecentInput) return
    if (!score || startTime - last >= 1000 || startTime - first >= 5000) {
      first = startTime
      score = 0
    }
    last = startTime
    score += value
    metrics.cls = Math.max(metrics.cls, score)
  })
  watch('event', ({ duration, interactionId }) => {
    if (!interactionId) return
    interactions.set(interactionId, Math.max(duration, interactions.get(interactionId) ?? 0))
    metrics.inpEstimateMs = Math.max(...interactions.values())
    metrics.observedInteractions = interactions.size
  })

  let timestamps = []
  let sampling = true
  function frame(t) {
    if (!sampling) return
    timestamps.push(t)
    requestAnimationFrame(frame)
  }
  window.measurement = {
    metrics,
    startFrames: () => requestAnimationFrame(frame),
    frames(stop = false) {
      if (stop) sampling = false
      const gaps = timestamps
        .slice(1)
        .map((t, i) => t - timestamps[i])
        .sort((a, b) => a - b)
      const elapsedMs = timestamps.at(-1) - timestamps[0]
      timestamps = []
      if (!gaps.length) return null
      return {
        intervalCount: gaps.length,
        elapsedMs: Math.round(elapsedMs),
        meanRafHz: Math.round((gaps.length * 1000) / elapsedMs),
        p95GapMs: Math.round(gaps[Math.ceil(gaps.length * 0.95) - 1]),
        maxGapMs: Math.round(gaps.at(-1)),
      }
    },
    resources() {
      const entries = ['navigation', 'resource'].flatMap((type) => performance.getEntriesByType(type))
      return {
        completed: entries.length,
        encodedBodyBytes: entries.reduce((sum, entry) => sum + entry.encodedBodySize, 0),
        transferBytes: entries.reduce((sum, entry) => sum + entry.transferSize, 0),
      }
    },
  }
}

// Detached player, after the page measurements, to avoid charging the film to first load.
async function probeFilm() {
  const video = document.createElement('video')
  const seeks = []
  if (!video.canPlayType('video/webm')) return { error: 'WebM unavailable' }
  const wait = (event) =>
    new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error(event + ' timeout')), 8000)
      video.onerror = () => {
        clearTimeout(timeout)
        reject(new Error(video.error?.message || 'Film unavailable'))
      }
      video.addEventListener(
        event,
        () => {
          clearTimeout(timeout)
          resolve()
        },
        { once: true },
      )
    })
  try {
    const ready = wait('loadeddata')
    video.preload = 'auto'
    video.src = '/media/film.webm'
    await ready
    for (const fraction of [0.25, 0.8, 0.1]) {
      const target = video.duration * fraction
      const seeked = wait('seeked')
      const start = performance.now()
      video.currentTime = target
      await seeked
      seeks.push({ target, actual: video.currentTime, latencyMs: Math.round(performance.now() - start) })
    }
    return { duration: video.duration, width: video.videoWidth, height: video.videoHeight, seeks }
  } catch (error) {
    return { error: error.message, seeks }
  } finally {
    video.removeAttribute('src')
    video.load()
  }
}

async function measure(page, viewport) {
  await page.addInitScript(observe)
  const response = await page.goto(baseURL)
  if (!response?.ok()) throw new Error('Page load failed, HTTP ' + response?.status())
  await page.waitForTimeout(1800)
  const initial = await page.evaluate(() => window.measurement.resources())
  const next = page.locator('[aria-label="Next fragrance"]:visible')
  await next.waitFor()
  await page.evaluate(() => window.measurement.startFrames())
  for (let i = 0; i < 3; i++) {
    await next.click()
    await page.waitForTimeout(1500)
  }
  await page.keyboard.press('ArrowRight')
  await page.waitForTimeout(1500)
  const switching = await page.evaluate(() => window.measurement.frames())
  const scrollY = []
  for (const direction of [1, -1]) {
    for (let i = 0; i < 8; i++) {
      await page.mouse.wheel(0, direction * Math.round(viewport.height / 5))
      await page.waitForTimeout(100)
    }
    await page.waitForTimeout(500)
    scrollY.push(await page.evaluate(() => window.scrollY))
  }
  const results = await page.evaluate(() => ({
    ...window.measurement.metrics,
    scrolling: window.measurement.frames(true),
    afterInteraction: window.measurement.resources(),
  }))
  const film = await page.evaluate(probeFilm)
  return { ...viewport, initial, switching, scrollY, ...results, film }
}

const browser = await chromium.launch({ headless: true })
const report = {
  origin: new URL(baseURL).origin,
  chromium: browser.version(),
  conditions:
    'Fresh contexts, DPR 1, no throttling. INP estimate uses the longest observed interaction (16ms threshold).',
  runs: [],
}
try {
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
  ]) {
    const context = await browser.newContext({
      viewport,
      deviceScaleFactor: 1,
      reducedMotion: 'no-preference',
    })
    try {
      report.runs.push(await measure(await context.newPage(), viewport))
    } finally {
      await context.close()
    }
  }
  await writeFile('docs/performance.json', JSON.stringify(report, null, 2) + '\n')
} finally {
  await browser.close()
}
