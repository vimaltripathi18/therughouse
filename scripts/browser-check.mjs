import { preview } from 'vite'
import { chromium } from 'playwright-core'
import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'

const candidates = [process.env.CHROME_PATH, 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean)
const executablePath = candidates.find(p => existsSync(p))
if (!executablePath) throw new Error('Set CHROME_PATH to a Chrome or Chromium executable.')
const server = await preview({ preview: { host: '127.0.0.1', port: 4173, strictPort: true } })
let browser
try {
  browser = await chromium.launch({ executablePath, headless: true })
  await mkdir('.cache/browser', { recursive: true })
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const page = await browser.newPage({ viewport })
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
    await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' })
    await page.screenshot({ path: `.cache/browser/viewport-${viewport.width}.png` })
    await page.screenshot({ path: `.cache/browser/home-${viewport.width}.png`, fullPage: true })
    await page.getByRole('link', { name: 'Explore the collection' }).click()
    await page.locator('.product-card').first().click()
    const sizes = page.locator('#size')
    await sizes.selectOption({ index: 1 })
    await page.getByRole('button', { name: 'Increase quantity' }).click()
    await page.getByRole('button', { name: 'Add to cart' }).click()
    await page.getByRole('link', { name: 'View cart' }).click()
    await page.reload({ waitUntil: 'networkidle' })
    assert.equal(await page.locator('.cart-line').count(), 1)
    assert.match(await page.locator('.quantity').innerText(), /2/)
    await page.getByRole('link', { name: 'Continue to checkout' }).click()
    await page.getByLabel('Full name').fill('Asha Rao')
    await page.getByLabel('Phone with country code').fill('+91 9876543210')
    await page.getByLabel('Street address').fill('12 Main Street')
    await page.getByLabel('City', { exact: true }).fill('Delhi')
    await page.getByLabel('State', { exact: true }).fill('Delhi')
    await page.getByLabel('PIN code').fill('110001')
    await page.getByRole('button', { name: 'Prepare WhatsApp message' }).click()
    const message = await page.getByLabel('Prepared order message').inputValue()
    assert.match(message, /Quantity: 2/)
    assert.match(message, /Country: India/)
    assert.match(message, /confirm availability/)
    await page.goto('http://127.0.0.1:4173/shop', { waitUntil: 'networkidle' })
    await page.locator('.product-card').nth(1).click()
    await page.getByRole('button', { name: 'Add to cart' }).click()
    await page.getByRole('link', { name: 'Continue to checkout' }).click()
    assert.equal(await page.locator('.cart-line').count(), 2)
    await page.getByLabel('Full name').fill('Asha Rao')
    await page.getByLabel('Phone with country code').fill('+91 9876543210')
    await page.getByLabel('Street address').fill('12 Main Street')
    await page.getByLabel('City', { exact: true }).fill('Delhi')
    await page.getByLabel('State', { exact: true }).fill('Delhi')
    await page.getByLabel('PIN code').fill('110001')
    await page.getByRole('button', { name: 'Prepare WhatsApp message' }).click()
    assert.match(await page.getByLabel('Prepared order message').inputValue(), /2\. Harbour Geometry/)
    assert.equal(errors.length, 0, errors.join('\n'))
    await page.close()
  }
  console.log('Production browser journeys passed at desktop and mobile widths.')
} finally {
  await browser?.close()
  await new Promise(resolve => server.httpServer.close(resolve))
}
