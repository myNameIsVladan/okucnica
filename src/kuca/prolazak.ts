import type { PunaKuca, Stil } from '../podaci/tipovi'
import { popuni, tekstStranice } from '../tekst'
import type { StanjeIzbora } from './izbori'
import { MIRNO } from './kretanje'
import { izmedju, vodiSkrol } from './skrol'
import { slikaPuta, slikaSobe } from './slike'

/** Udio svakog mjesta u kojem se već pojavljuje sljedeće. */
const PRETAPANJE = 0.16
/** Koliko se kadar približi dok traje jedno mjesto. */
const KORAK_NAPRIJED = 0.14

/** Skrol vodi kroz kuću u izabranom stilu. Promjena stila mijenja slike, a mjesto ostaje isto. */
export function pokreniProlazak(kuca: PunaKuca, izbori: StanjeIzbora) {
  const dio = document.querySelector<HTMLElement>('#prolazak')
  if (!dio) return
  const t = tekstStranice()
  const mjesta = [...dio.querySelectorAll<HTMLElement>('[data-mjesto]')].map((okvir) => ({
    okvir,
    oznaka: okvir.dataset.mjesto ?? '',
    slika: okvir.querySelector('img') as HTMLImageElement,
  }))
  const sobe = document.querySelectorAll<HTMLElement>('#unutra .ostale [data-soba]')
  const stilovi = dio.querySelectorAll<HTMLButtonElement>('[data-stil]')
  let sada = 0

  /** Stari stil ostaje preko novog dok nova slika ne stigne, pa izblijedi; nema praznog kadra. */
  async function zamijeni(img: HTMLImageElement, nova: { src: string; srcset?: string }, alt: string, vidi: boolean) {
    if (img.getAttribute('src') === nova.src) return
    const stara = vidi && !MIRNO && img.complete ? (img.cloneNode() as HTMLImageElement) : null
    if (stara) {
      stara.alt = ''
      stara.classList.add('prethodna')
      img.after(stara)
    }
    if (nova.srcset) img.srcset = nova.srcset
    img.src = nova.src
    img.alt = alt
    if (!stara) return
    await img.decode().catch(() => {})
    await stara.animate({ opacity: [1, 0] }, { duration: 280, easing: 'ease-out' }).finished.catch(() => {})
    stara.remove()
  }

  izbori.prati(({ stil }, promijenjeno) => {
    if (promijenjeno && promijenjeno !== 'stil') return
    for (const d of stilovi) d.setAttribute('aria-pressed', String(d.dataset.stil === stil))
    const opis = (soba: string, s: Stil) => popuni(t.osnova.slikaSobe, { soba, stil: t.stil[s] })
    for (const [i, { oznaka, slika }] of mjesta.entries())
      zamijeni(
        slika,
        slikaPuta(kuca, oznaka, stil),
        opis(t.prolazak.mjesta[oznaka], stil),
        promijenjeno === 'stil' && i === sada,
      )
    for (const o of sobe) {
      const oznaka = o.dataset.soba ?? ''
      const s = slikaSobe(kuca, oznaka, stil)
      if (s) zamijeni(o.querySelector('img') as HTMLImageElement, s, opis(t.soba[oznaka].ime, s.stil), false)
    }
  })
  for (const d of stilovi) d.addEventListener('click', () => izbori.postavi('stil', d.dataset.stil as Stil))
  if (MIRNO) return

  const { idiNa } = vodiSkrol(dio, dio.querySelectorAll<HTMLButtonElement>('#put button'), (x, n) => {
    sada = n
    for (const [i, { okvir }] of mjesta.entries()) {
      // učitava se samo trenutno i sljedeće mjesto
      if (i <= n + 1) okvir.classList.add('moze')
      const ulazi = i ? izmedju((x - i + PRETAPANJE) / PRETAPANJE) : 1
      // pokrivene slike se ne crtaju, pa skrol ostaje lagan
      okvir.style.visibility = ulazi > 0 && x < i + 1 ? 'visible' : 'hidden'
      okvir.style.opacity = String(ulazi)
      okvir.style.setProperty('--z', String(1 + KORAK_NAPRIJED * izmedju((x - i + PRETAPANJE) / (1 + PRETAPANJE))))
      okvir.toggleAttribute('data-sada', i === n)
    }
  })
  // veze iz opisa soba na osnovi vode pravo na to mjesto
  document.addEventListener('click', (e) => {
    const veza = (e.target as Element).closest<HTMLElement>('a[data-prolaz]')
    const i = mjesta.findIndex((m) => m.oznaka === veza?.dataset.prolaz)
    if (i < 0) return
    e.preventDefault()
    idiNa(i)
  })
}
