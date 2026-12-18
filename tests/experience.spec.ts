import { test, expect, type Page } from '@playwright/test'
import axe from 'axe-core'
import { scents } from '../src/scents'

const errors = new Map<Page, string[]>()
test.beforeEach(async ({ page }) => {
  const list: string[] = []
  errors.set(page, list)
  page.on('pageerror', (error) => list.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') list.push(message.text())
  })
})
test.afterEach(({ page }, info) => {
  if (!info.title.includes('missing media')) expect(errors.get(page)).toEqual([])
  errors.delete(page)
})
async function matches(page: Page, n: number) {
  const scent = scents[n]
  await expect(page.locator('h1')).toHaveText(scent.name)
  await expect(page.locator('.rail [aria-pressed=true]')).toHaveAccessibleName(
    '0' + (n + 1) + ' ' + scent.name,
  )
  await expect(page.locator('.flacon img')).toHaveAttribute('src', '/media/' + scent.id + '-glass.webp')
  await expect(page.locator('.still')).toHaveAttribute('data-src', '/media/notes-' + scent.id + '.webp')
  await expect(page.locator('summary')).toHaveText(scent.notes)
  await expect(page.locator('.stage')).not.toHaveAttribute('data-turning', '')
}
async function jump(page: Page, top: number) {
  await page.evaluate((n) => scrollTo({ top: n * innerHeight, behavior: 'instant' }), top)
  await page.waitForTimeout(120)
}
test('entry, keyboard focus and explicit navigation', async ({ page }) => {
  const response = await page.goto('/')
  expect(response?.ok()).toBeTruthy()
  await expect(page).toHaveTitle(/NOIRÉ/)
  await expect(page.locator('vite-error-overlay')).toHaveCount(0)
  await matches(page, 0)
  await page.keyboard.press('Tab')
  await expect(page.locator('.skip')).toBeFocused()
  await expect(page.locator('.skip')).toHaveCSS('outline-style', 'solid')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#notes$/)
  await page.locator('summary').first().click()
  await expect(page.locator('details p').first()).toBeVisible()
  await page.locator('nav [href="#house"]').click()
  await expect(page).toHaveURL(/#house$/)
  await expect(page.locator('#house')).toBeInViewport()
  await page.locator('#invitation .line').click()
  await expect(page.locator('h1')).toBeInViewport()
})
test('selection, rapid reversal and direct reload', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Next fragrance').click()
  await matches(page, 1)
  await page.keyboard.press('ArrowRight')
  await matches(page, 2)
  await page.getByLabel('Previous fragrance').click()
  await page.waitForTimeout(200)
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowRight')
  await matches(page, 0)
  await page.locator('.rail button').nth(2).click()
  await matches(page, 2)
  await expect(page).toHaveURL(/scent=rouge/)
  await page.reload()
  await matches(page, 2)
})
test('pointer drag and orientation change during a turn', async ({ page }) => {
  await page.goto('/')
  await page.mouse.move(930, 450)
  await page.mouse.down()
  await page.mouse.move(580, 477, { steps: 7 })
  await page.mouse.up()
  await page.setViewportSize({ width: 390, height: 844 })
  await matches(page, 1)
  await page.setViewportSize({ width: 844, height: 390 })
  await expect(page.locator('h1')).toBeInViewport({ ratio: 1 })
  await page.setViewportSize({ width: 360, height: 800 })
  await page.getByLabel('Menu').click()
  await expect(page.locator('nav')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByLabel('Menu')).toBeFocused()
  await page.getByLabel('Menu').click()
  await page.locator('nav [href="#notes"]').click()
  await expect(page.locator('nav')).toBeHidden()
  await expect(page.locator('#notes')).toBeInViewport()
})
test('reversible camera, reduced motion at runtime and fragments', async ({ page }) => {
  await page.goto('/?scent=veil')
  await matches(page, 1)
  await page.waitForTimeout(1400)
  const pose = () => page.locator('.flacon').evaluate((el) => el.style.transform)
  const start = await pose()
  await jump(page, 0.8)
  expect(await pose()).not.toBe(start)
  await expect(page.locator('.copy')).toHaveCSS('opacity', '0')
  await jump(page, 1.6)
  await expect(page.locator('.kind')).toHaveText('The Awakening')
  await jump(page, 0)
  await expect.poll(pose).toBe(start)
  await jump(page, 1.6)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await jump(page, 0)
  await expect(page.locator('.kind')).toHaveText('Eau de parfum')
  await page.keyboard.press('ArrowLeft')
  await matches(page, 0)
  await expect(page.locator('#collection')).toHaveCSS('height', '900px')
  await page.goto('/?scent=rouge#house')
  await page.reload()
  await expect(page.locator('#house')).toBeInViewport({ ratio: 0.85 })
  await matches(page, 2)
})
test('sound, film playback, seeking and dismissal', async ({ page }) => {
  await page.goto('/')
  const sound = page.locator('#sound')
  await expect(sound).toHaveAccessibleName('Sound off')
  await sound.click()
  await expect(sound).toHaveAttribute('aria-pressed', 'true')
  await expect(sound).toHaveAccessibleName('Sound on')
  await sound.click()
  const button = page.locator('.controls .film')
  await button.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  const video = page.locator('video')
  await expect
    .poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime), { timeout: 8500 })
    .toBeGreaterThan(0.05)
  await video.evaluate((v: HTMLVideoElement) => {
    v.pause()
    v.currentTime = 7
  })
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.seeking)).toBe(false)
  expect(await video.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeCloseTo(7, 1)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(button).toBeFocused()
  await expect(video).not.toHaveAttribute('src', /.+/)
})
test('static path without WebGL', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (name: string, ...args: unknown[]) {
        return name.startsWith('webgl') ? null : Reflect.apply(original, this, [name, ...args])
      },
    })
  })
  await page.goto('/?scent=rouge')
  await expect(page.locator('.flacon img')).toBeVisible()
  await page.keyboard.press('ArrowRight')
  await matches(page, 0)
  await expect(page.locator('.flacon img')).toBeVisible()
})
test('missing media preserves navigation and copy', async ({ page }) => {
  await page.route('**/media/*', (route) =>
    route.fulfill({ contentType: 'image/webp', body: 'invalid' }),
  )
  await page.goto('/')
  await page.keyboard.press('ArrowLeft')
  await matches(page, 2)
  await page.locator('.controls .film').click()
  await expect(page.getByRole('status')).toBeVisible()
  await page.locator('.close').click()
  await page.locator('.discover').click()
  await expect(page.locator('#notes')).toBeInViewport()
  expect(
    errors.get(page)?.filter((e) => !/media|decod|resource|video|supported|loading|source/i.test(e)),
  ).toEqual([])
})
test('automated accessibility checks on desktop and phone', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.addScriptTag({ content: axe.source })
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height })
    await page.evaluate(() => document.fonts.ready)
    const findings = await page.evaluate(async () => {
      const { violations } = await (window as unknown as Window & { axe: typeof axe }).axe.run({
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
      })
      return violations.map((v) => [v.id, v.nodes.map((n) => n.target)])
    })
    expect(findings).toEqual([])
  }
})

test('secondary media loads near the scene and follows selection', async ({ page }) => {
  await page.goto('/?scent=veil')
  await expect(page.locator('.still')).not.toHaveAttribute('src', /.+/)
  await expect(page.locator('#house img')).not.toHaveAttribute('src', /.+/)
  await page.locator('.discover').click()
  await expect(page.locator('.still')).toHaveAttribute('src', '/media/notes-veil.webp')
  await expect
    .poll(() => page.locator('.still').evaluate((el) => (el as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(1000)
  await page.locator('nav [href="#house"]').click()
  await expect
    .poll(() => page.locator('#house img').evaluate((el) => (el as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(1000)
})

test('held drag, reverse and release preserve registration', async ({ page }) => {
  await page.goto('/')
  await page.mouse.move(960, 392)
  await page.mouse.down()
  await page.mouse.move(661, 392, { steps: 9 })
  await expect(page.locator('.air .pane')).toHaveCount(2)
  await expect(page.locator('.discover')).toBeHidden()
  await expect(page.locator('.copy')).toHaveCSS('opacity', '0')
  await expect(page.locator('h1')).toHaveText('Midnight Oud')
  await page.mouse.move(1160, 392, { steps: 10 })
  // The stage has a relative src, the lens inherits its resolved URL.
  await expect
    .poll(() =>
      page
        .locator('.air img')
        .evaluateAll(
          (images) =>
            images.filter(
              (img) =>
                (img as HTMLImageElement).src === new URL('/media/rouge.webp', location.origin).href,
            ).length,
        ),
    )
    .toBe(2)
  await page.mouse.up()
  await matches(page, 2)
  await expect(page.locator('.air img')).toHaveCount(1)
  await expect(page.locator('.air img')).toHaveAttribute('src', '/media/rouge.webp')
  await expect(page.locator('.air img')).toHaveCSS('clip-path', 'none')
})

test('a delayed asset keeps the visible selection coherent and can be superseded', async ({ page }) => {
  let resume = () => {}
  const ready = new Promise<void>((resolve) => {
    resume = resolve
  })
  await page.route('**/veil-glass.webp', async (route) => {
    await ready
    await route.continue()
  })
  await page.goto('/')
  await page.keyboard.press('ArrowRight')
  try {
    await expect(page.locator('.stage')).toHaveAttribute('data-preparing', '')
    await page.waitForTimeout(1150)
    await expect(page.locator('h1')).toHaveText('Midnight Oud')
    await page.locator('.rail button').nth(2).click()
    await matches(page, 2)
  } finally {
    resume()
  }
  await page.waitForTimeout(320)
  await matches(page, 2)
})

test('material focus, compact layout, full collection and return', async ({ page }) => {
  await page.setViewportSize({ width: 430, height: 932 })
  await page.goto('/?scent=rouge')
  await expect(page.locator('.vessel img[src]')).toHaveCount(0)
  await page.locator('.discover').click()
  await expect(page.locator('#notes')).toBeInViewport({ ratio: 0.85 })
  await expect(page.locator('.inscription')).toHaveText('Rouge Éternel')
  const notes = page.locator('summary')
  const title = page.locator('#notes h2')
  const y = await title.evaluate((el) => el.getBoundingClientRect().top + scrollY)
  for (let i = 0; i < 3; i++) {
    await notes.nth(i).focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('details[open]')).toHaveCount(1)
    await expect(page.locator('details[open] p')).toHaveText(scents[2].details[i])
    await expect(page.locator('.study')).toHaveClass(/examining/)
    expect(await title.evaluate((el) => el.getBoundingClientRect().top + scrollY)).toBeCloseTo(y, 0)
  }
  await page.locator('#invitation').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
  await expect
    .poll(() =>
      page
        .locator('.vessel img')
        .evaluateAll((images) => images.filter((i) => (i as HTMLImageElement).naturalWidth > 0).length),
    )
    .toBe(6)
  for (const size of [
    [360, 800],
    [390, 844],
    [430, 932],
    [768, 1024],
    [1280, 720],
    [1440, 900],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width: size[0], height: size[1] })
    await page.locator('#invitation').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
    await expect(page.locator('.trio')).toBeInViewport({ ratio: 0.95 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
  }
  await page.locator('footer a').last().click()
  await expect(page.locator('h1')).toBeInViewport()
  await matches(page, 2)
})

test('reduced motion waits for the glass and disables moving indicators', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  let resume = () => {}
  const ready = new Promise<void>((resolve) => {
    resume = resolve
  })
  await page.route('**/veil-glass.webp', async (route) => {
    await ready
    await route.continue()
  })
  await page.goto('/')
  await page.keyboard.press('ArrowRight')
  try {
    await expect(page.locator('.stage')).toHaveAttribute('data-preparing', '')
    await page.waitForTimeout(100)
    await expect(page.locator('h1')).toHaveText('Midnight Oud')
    await expect(page.locator('.flacon img')).toHaveAttribute('src', '/media/oud-glass.webp')
  } finally {
    resume()
  }
  await matches(page, 1)
  expect(
    await page
      .locator('.rail button')
      .first()
      .evaluate((el) => getComputedStyle(el, '::after').transitionDuration),
  ).toBe('0s')
  await expect(page.locator('.air .pane')).toHaveCount(0)
})

test('the static campaign keeps the prints and native links without inactive controls', async ({
  browser,
}) => {
  const page = await browser.newPage({ javaScriptEnabled: false })
  try {
    await page.goto('/')
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 844 })
      await expect(page.locator('header button:visible, main button:visible')).toHaveCount(0)
      await expect(page.locator('#collection')).toHaveCSS('height', '844px')
      await expect(page.locator('.flacon img')).toBeVisible()
      await page.locator('.discover').click()
      await expect(page.locator('#notes')).toBeInViewport()
      const notes = page.locator('#notes noscript p')
      await expect(notes).toBeVisible()
      const description = await notes.innerText()
      for (const scent of scents) expect(description).toContain(scent.name)
      await expect(page.locator('#house img:visible')).toHaveCount(1)
      await expect(page.locator('.vessel img:visible')).toHaveCount(6)
      await expect
        .poll(() =>
          page
            .locator('main img:visible')
            .evaluateAll((images) =>
              images.every((image) => (image as HTMLImageElement).naturalWidth > 0),
            ),
        )
        .toBe(true)
      await page.locator('#invitation .line').click()
      await expect(page.locator('h1')).toBeInViewport()
    }
  } finally {
    await page.close()
  }
})
