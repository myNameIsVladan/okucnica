import { expect, test } from '@playwright/test'
import { KUCE } from '../src/podaci/kuce'
import { otvori } from './pomoc'

for (const kuca of Object.keys(KUCE))
  test(`US8: ${kuca} ima sve listove nacrta i PDF na oba jezika`, async ({ page, request }) => {
    const greske = await otvori(page, `/kuce/${kuca}`, { boji: false })
    await page.locator('.na-nacrt a').first().click()
    await expect(page).toHaveURL(new RegExp(`/nacrt/${kuca}$`))
    const n = kuca === 'breza' ? 18 : 15
    await expect(page.locator('.list')).toHaveCount(n)
    await expect(page.locator('.spisak-listova li')).toHaveCount(n)
    for (const jezik of ['', '/en']) {
      const o = await request.get(`${jezik}/nacrti/${kuca}.pdf`)
      expect(o.status()).toBe(200)
      expect(o.headers()['content-type']).toContain('application/pdf')
      const pdf = (await o.body()).toString('latin1')
      expect(pdf.startsWith('%PDF')).toBe(true)
      expect(pdf.match(/\/Type\s*\/Page\b(?!s)/g)?.length).toBe(n)
    }
    expect(greske).toEqual([])
  })

test('US8.2: PDF se skida pod imenom kuće', async ({ page }) => {
  await otvori(page, '/nacrt/lipa', { boji: false })
  const [fajl] = await Promise.all([page.waitForEvent('download'), page.locator('.preuzmi .dugme').click()])
  expect(fajl.suggestedFilename()).toMatch(/^Okucnica-Lipa-.+\.pdf$/)
})

test('US8.3: list se otvara preko ekrana, uvećava, mijenja i zatvara', async ({ page }) => {
  await otvori(page, '/nacrt/breza', { boji: false })
  await page.locator('.list .papir').nth(6).click()
  const prozor = page.locator('#pregled')
  await expect(prozor).toBeVisible()
  await expect(page.locator('#pregled-ime')).toContainText('7/18')
  const papir = prozor.locator('.crtez')
  const prije = (await papir.boundingBox())?.width ?? 0
  await prozor.locator('[data-radnja=vise]').click()
  await prozor.locator('[data-radnja=vise]').click()
  expect((await papir.boundingBox())?.width ?? 0).toBeCloseTo(prije * 1.6 * 1.6, -1)
  await prozor.locator('[data-radnja=poslije]').click()
  await expect(page.locator('#pregled-ime')).toContainText('8/18')
  expect((await papir.boundingBox())?.width ?? 0).toBeLessThan(prije * 1.5)
  await page.keyboard.press('Escape')
  await expect(prozor).toBeHidden()
  await expect(page.locator('.list .papir').nth(7)).toBeFocused()
})
