import { expect, test } from '@playwright/test'
import { KUCE } from '../src/podaci/kuce'
import { otvori } from './pomoc'

const snimi = process.env.SNIMCI
const PUNE = [
  { kuca: 'dunja', soba: 7, zadnja: 'Kupatilo' },
  { kuca: 'orah', soba: 11, zadnja: 'Toalet' },
  { kuca: 'breza', soba: 13, zadnja: 'Garaža' },
] as const

for (const { kuca, soba, zadnja } of PUNE) {
  test(`US8: ${kuca} spolja mijenja naselje i boje, i okreće se u 3D-u`, async ({ page }, info) => {
    const greske = await otvori(page, `/kuce/${kuca}?mjesto=planina&krov=crvena`)
    await page.waitForTimeout(700)
    if (snimi) await page.screenshot({ path: `${snimi}/${info.project.name}-${kuca}-spolja.png` })
    const o = await page.locator('#pozornica').boundingBox()
    if (!o) throw new Error('Nema pozornice')
    const [x, y] = [o.x + o.width / 2, o.y + o.height / 2]
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x + 60, y, { steps: 4 })
    await expect(page.locator('#pozornica')).toHaveClass(/u3d/, { timeout: 20_000 })
    await page.mouse.move(x + 160, y, { steps: 6 })
    await page.mouse.up()
    await page.waitForTimeout(700)
    if (snimi) await page.screenshot({ path: `${snimi}/${info.project.name}-${kuca}-3d.png` })
    await page.click('#nazad')
    await expect(page.locator('#pozornica')).not.toHaveClass(/u3d/)
    expect(greske).toEqual([])
  })

  test(`US8: ${kuca} ima slike svih prostorija i osnovu u 3D-u`, async ({ page }, info) => {
    const greske = await otvori(page, `/kuce/${kuca}`, { boji: false })
    const slike = page.locator('.galerija li img')
    await expect(page.locator('.galerija li')).toHaveCount(soba)
    for (const s of await slike.all()) {
      await s.scrollIntoViewIfNeeded()
      await expect.poll(() => s.evaluate((e: HTMLImageElement) => e.complete && e.naturalWidth)).toBeGreaterThan(0)
    }
    await page.locator('#tlocrt').scrollIntoViewIfNeeded()
    await expect(page.locator('#tlocrt')).toHaveClass(/ima3d/, { timeout: 15000 })
    await page.waitForTimeout(500)
    if (snimi) await page.locator('#tlocrt').screenshot({ path: `${snimi}/${info.project.name}-${kuca}-osnova.png` })
    await page.locator('.povrsine summary').click()
    const m2 = await page.locator('.povrsine').evaluate((e) => {
      const broj = (s: string | null) => Number(s?.replace(' m²', '').replace(',', '.'))
      const [zidovi, ukupno] = [...e.querySelectorAll('.ukupno > :last-child')].map((x) => broj(x.textContent))
      const sobe = [...e.querySelectorAll('button > :last-child')].map((x) => broj(x.textContent))
      return sobe.reduce((a, b) => a + b, 0) + (zidovi ?? 0) - (ukupno ?? 0)
    })
    expect(Math.abs(m2)).toBeLessThan(0.7)
    expect(greske).toEqual([])
  })

  test(`US8: obilazak kroz kuću ${kuca} staje u svakoj prostoriji filma`, async ({ page }, info) => {
    const greske = await otvori(page, `/obilazak/${kuca}`, { boji: false })
    await expect(page.locator('#kadar')).toHaveAttribute('data-film', '', { timeout: 20000 })
    const film = page.locator('#kadar video')
    const trajanje = await film.evaluate((v: HTMLVideoElement) => v.duration)
    const dugmad = page.locator('#prostorije button')
    await expect(dugmad).toHaveCount(soba)
    const vremena = Object.values(KUCE[kuca].film)[0] ?? []
    for (const [i, d] of (await dugmad.all()).entries()) {
      await d.click()
      await expect(page.locator('#soba')).toHaveText((await d.textContent())?.trim() ?? '')
      await expect
        .poll(() => film.evaluate((v: HTMLVideoElement) => v.currentTime))
        .toBeCloseTo(Math.min(vremena[i] ?? -1, trajanje), 0)
      if (snimi && i === 1) await page.screenshot({ path: `${snimi}/${info.project.name}-${kuca}-obilazak.png` })
    }
    await expect(page.locator('#soba')).toHaveText(zadnja)
    expect(greske).toEqual([])
  })
}
