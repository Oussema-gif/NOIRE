import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
const url = process.env.BASE_URL ?? 'http://127.0.0.1:4173/'
const browser = await chromium.launch()
const path = 'docs/screenshots'
await mkdir(path, { recursive: true })
try {
  for (const [width, height] of [
    [1586, 992],
    [1920, 1080],
    [1440, 900],
    [1280, 720],
    [430, 932],
    [768, 1024],
    [390, 844],
    [360, 800],
    [844, 390],
  ]) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 })
    const save = async (name) => {
      await page.evaluate(async () => {
        await document.fonts.ready
      })
      await page.screenshot({ path: path + '/' + width + '-' + name + '.jpg', quality: 95 })
    }
    const jump = async (id) => {
      await page.evaluate(
        (id) => document.getElementById(id).scrollIntoView({ behavior: 'instant' }),
        id,
      )
      await page.waitForTimeout(350)
    }
    await page.goto(url)
    await page.waitForTimeout(1450)
    await save('oud')
    if (width !== 1586) {
      for (const scent of ['veil', 'rouge', 'oud']) {
        await page.keyboard.press('ArrowRight')
        await page.waitForSelector('[data-turning]', { state: 'attached' })
        if (scent === 'veil' && width !== 844) {
          for (let n = 0; n < 7; n++) {
            await page.waitForTimeout(68)
            await save('turn-' + n)
          }
        }
        await page.waitForSelector('[data-turning]', { state: 'detached' })
        if ((await page.locator('html').getAttribute('data-scent')) !== scent) throw Error('Wrong scent')
        if (scent !== 'oud') await save(scent)
        if (scent === 'veil' && [1440, 390].includes(width)) {
          await page.locator('#sound').focus()
          await page.keyboard.press('Enter')
          await save('listening')
          await page.keyboard.press('Space')
          await page.locator('#sound').blur()
        }
        if (scent !== 'oud' && [1440, 390].includes(width)) {
          await jump('notes')
          await page.locator('summary').first().click()
          await page.waitForTimeout(450)
          await save('notes-' + scent)
          await jump('collection')
        }
      }
      if (width <= 768) {
        await page.locator('#menu').click()
        await save('menu')
        await page.keyboard.press('Escape')
        await page.mouse.click(5, 70)
      }
      for (const offset of [0.28, 0.5, 0.72]) {
        await page.evaluate(
          (offset) => window.scrollTo({ top: offset * 1.6 * window.innerHeight, behavior: 'instant' }),
          offset,
        )
        await page.waitForTimeout(170)
        await save('macro-' + offset)
      }
      for (const id of ['universe', 'notes', 'house', 'invitation']) {
        await jump(id)
        await save(id)
      }
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await jump('collection')
      await page.keyboard.press('Tab')
      await save('reduced')
    }
    console.log('Captured', width, height)
    await page.close()
  }
} finally {
  await browser.close()
}
