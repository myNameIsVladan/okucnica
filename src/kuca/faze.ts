import { MIRNO } from './kretanje'

/** Udio svake faze u kojem se već pojavljuje sljedeća. */
const PRETAPANJE = 0.35
const izmedju = (x: number) => Math.max(0, Math.min(1, x))

/** Skrol gradi kuću u istom kadru, a nazad je razgrađuje. Uz smanjeno kretanje ostaje niz slika sa opisima. */
export function pokreniFaze() {
  const dio = document.querySelector<HTMLElement>('#faze')
  if (!dio || MIRNO) return
  const nadji = (s: string) => dio.querySelector(s) as HTMLElement
  const faze = [...dio.querySelectorAll('article')].map((clanak, i) => {
    const slika = clanak.querySelector('img') as HTMLImageElement
    const naziv = clanak.querySelector('.naziv') as HTMLElement
    const podaci = clanak.querySelector('dl') as HTMLElement
    nadji('.slojevi').append(slika)
    nadji('.tekst').append(naziv)
    nadji('.podaci').append(podaci)
    clanak.remove()
    return { slika, naziv, podaci, dugme: dio.querySelectorAll<HTMLButtonElement>('ol button')[i] }
  })
  const dijelovi = dio.querySelectorAll<HTMLElement>('.dijelovi > div')
  dio.classList.add('skrol')
  // osam slika na istom mjestu: učitavaju se tek kad je posjetilac na ekran od njih
  new IntersectionObserver(
    (e, posmatrac) => {
      if (!e.some((x) => x.isIntersecting)) return
      dio.classList.add('blizu')
      posmatrac.disconnect()
    },
    { rootMargin: '100% 0px' },
  ).observe(dio)

  let sada = -1
  function mjeri() {
    if (!dio) return
    const { top, height } = dio.getBoundingClientRect()
    const t = Math.min(0.9999, izmedju(-top / (height - innerHeight))) * faze.length
    for (const [i, f] of faze.entries()) {
      f.slika.style.opacity = String(i ? izmedju((t - i + PRETAPANJE) / PRETAPANJE) : 1)
      f.dugme.style.setProperty('--p', String(izmedju(t - i)))
    }
    const n = Math.floor(t)
    if (n === sada) return
    sada = n
    for (const [i, f] of faze.entries()) {
      f.naziv.classList.toggle('sada', i === n)
      f.podaci.classList.toggle('sada', i === n)
      f.dugme.setAttribute('aria-current', i === n ? 'step' : 'false')
    }
    for (const d of dijelovi) d.classList.toggle('sada', d.contains(faze[n].dugme))
  }
  let zakazano = false
  const zakazi = () => {
    if (zakazano) return
    zakazano = true
    requestAnimationFrame(() => {
      zakazano = false
      mjeri()
    })
  }
  addEventListener('scroll', zakazi, { passive: true })
  addEventListener('resize', zakazi)
  mjeri()
  for (const [i, f] of faze.entries())
    f.dugme.addEventListener('click', () => {
      // staje tamo gdje je faza potpuno vidljiva, a sljedeća još nije počela
      const vrh = dio.getBoundingClientRect().top + scrollY
      scrollTo({ top: vrh + ((dio.offsetHeight - innerHeight) * (i + 0.3)) / faze.length, behavior: 'smooth' })
    })
}
