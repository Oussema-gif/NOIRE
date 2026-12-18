import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
const out = process.argv[2]
await mkdir(out, { recursive: true })
const browser = await chromium.launch()
try {
  for (const [width, height] of [
    [1280, 720],
    [390, 844],
  ]) {
    const mobile = width < 600
    const viewport = { width, height }
    const ctx = await browser.newContext({
      viewport,
      hasTouch: mobile,
      isMobile: mobile,
      recordVideo: { dir: '.work', size: viewport },
    })
    const p = await ctx.newPage(),
      wait = (ms) => p.waitForTimeout(ms)
    const shot = (name) => p.screenshot({ path: out + '/' + width + '-' + name + '.jpg', quality: 93 })
    await p.goto(process.env.BASE_URL ?? 'http://127.0.0.1:4173/')
    await wait(1450)
    await shot('hero')
    if (mobile) {
      const session = await ctx.newCDPSession(p)
      const touch = (type, x) =>
        session.send('Input.dispatchTouchEvent', {
          type,
          touchPoints: type === 'touchEnd' ? [] : [{ x, y: 284 }],
        })
      await touch('touchStart', 295)
      for (let i = 0; i < 12; i++) {
        await touch('touchMove', 295 - 12 * i)
        await wait(20)
      }
      await touch('touchEnd', 150)
    } else {
      await p.mouse.move(760, 356, { steps: 12 })
      await p.mouse.down()
      await p.mouse.move(437, 370, { steps: 20 })
      await p.mouse.up()
    }
    await wait(1420)
    await shot('veil')
    await p.locator('.arrows button').last().click()
    await wait(370)
    await shot('turn')
    await wait(1040)
    await shot('rouge')
    await p.keyboard.press('ArrowRight')
    await wait(1400)
    await p.keyboard.press('ArrowLeft')
    await wait(260)
    await p.keyboard.press('ArrowRight')
    await wait(160)
    await p.keyboard.press('ArrowLeft')
    await wait(1580)
    const scroll = async (id, ms) => {
      await p.evaluate(
        async ([id, ms]) => {
          const from = window.scrollY,
            target = document.getElementById(id).getBoundingClientRect().top + from,
            t0 = performance.now()
          await new Promise((done) => {
            function tick(t) {
              const u = Math.max(0, Math.min(1, (t - t0) / ms))
              window.scrollTo({
                top: from + (target - from) * (0.5 - 0.5 * Math.cos(u * Math.PI)),
                behavior: 'instant',
              })
              if (u < 1) requestAnimationFrame(tick)
              else done()
            }
            requestAnimationFrame(tick)
          })
        },
        [id, ms],
      )
    }
    await scroll('universe', 1900)
    await wait(420)
    await shot('universe')
    await scroll('notes', 1150)
    await wait(480)
    await shot('notes')
    await p.locator('summary').nth(1).click()
    await wait(850)
    await shot('opened')
    await scroll('house', 1100)
    await wait(520)
    await shot('house')
    await scroll('invitation', 1350)
    await wait(950)
    await shot('end')
    await scroll('collection', 3700)
    await wait(850)
    console.log(
      width,
      await p.locator('h1').innerText(),
      await p.evaluate(() => [window.scrollY, document.body.scrollWidth]),
    )
    await ctx.close()
    await p.video().saveAs(out + '/' + width + '.webm')
  }
} finally {
  await browser.close()
}
