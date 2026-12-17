import { test, expect } from '@playwright/test'

test.beforeEach(({ browserName }) =>
  test.skip(browserName !== 'chromium', 'CDP input and forced context loss require Chromium'),
)
test('touch swipe changes scent, vertical touch remains native', async ({ browser }) => {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  })
  const page = await ctx.newPage()
  await page.goto('/')
  const session = await ctx.newCDPSession(page)
  const swipe = async (dx: number, dy: number) => {
    const touch = async (type: 'touchStart' | 'touchMove' | 'touchEnd', t: number) => {
      await session.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: type === 'touchEnd' ? [] : [{ x: 280 + t * dx, y: 400 + t * dy }],
      })
    }
    await touch('touchStart', 0)
    for (let n = 1; n <= 8; n++) await touch('touchMove', n / 8)
    await touch('touchEnd', 1)
  }
  await swipe(-178, 12)
  await expect(page.locator('h1')).toHaveText('Emerald Veil')
  await expect(page.locator('.stage')).not.toHaveAttribute('data-turning', '')
  await swipe(5, -210)
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(75)
  await expect(page.locator('h1')).toHaveText('Emerald Veil')
  await ctx.close()
})
test('GPU loss falls back to photograph and restores the selected texture', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.flacon')).toHaveClass(/lit/)
  await page.evaluate(() => {
    const ext = document
      .querySelector('canvas')!
      .getContext('webgl2')!
      .getExtension('WEBGL_lose_context')!
    document.addEventListener('recover', () => ext.restoreContext(), { once: true })
    ext.loseContext()
  })
  await expect(page.locator('.flacon img')).toBeVisible()
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('h1')).toHaveText('Emerald Veil')
  await page.evaluate(() => document.dispatchEvent(new Event('recover')))
  await expect(page.locator('.flacon')).toHaveClass(/lit/)
  await expect(page.locator('.flacon img')).toHaveAttribute('src', '/media/veil-glass.webp')
})
