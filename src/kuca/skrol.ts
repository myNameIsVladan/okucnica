import { MIRNO } from './kretanje'

export const izmedju = (x: number) => Math.max(0, Math.min(1, x))

/**
 * Skrol vodi ljepljivi prikaz kroz n koraka: nacrtaj dobija mjesto od 0 do n i redni broj koraka.
 * Slike se učitavaju tek kad je posjetilac na ekran od prikaza (klasa blizu).
 */
export function vodiSkrol(
  dio: HTMLElement,
  dugmad: Iterable<HTMLButtonElement>,
  nacrtaj: (t: number, n: number) => void,
) {
  const koraci = [...dugmad]
  dio.classList.add('skrol')
  new IntersectionObserver(
    (e, posmatrac) => {
      if (!e.some((x) => x.isIntersecting)) return
      dio.classList.add('blizu')
      posmatrac.disconnect()
    },
    { rootMargin: '100% 0px' },
  ).observe(dio)

  const mjeri = () => {
    const { top, height } = dio.getBoundingClientRect()
    const t = Math.min(0.9999, izmedju(-top / (height - innerHeight))) * koraci.length
    const n = Math.floor(t)
    for (const [i, d] of koraci.entries()) {
      d.style.setProperty('--p', String(izmedju(t - i)))
      const sada = i === n ? 'step' : 'false'
      if (d.getAttribute('aria-current') !== sada) d.setAttribute('aria-current', sada)
    }
    nacrtaj(t, n)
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
  /** Staje tamo gdje je korak potpuno vidljiv, a sljedeći još nije počeo. */
  const idiNa = (i: number) => {
    const vrh = dio.getBoundingClientRect().top + scrollY
    scrollTo({
      top: vrh + ((dio.offsetHeight - innerHeight) * (i + 0.3)) / koraci.length,
      behavior: MIRNO ? 'auto' : 'smooth',
    })
  }
  addEventListener('scroll', zakazi, { passive: true })
  addEventListener('resize', zakazi)
  for (const [i, d] of koraci.entries()) d.addEventListener('click', () => idiNa(i))
  mjeri()
  return { idiNa }
}
