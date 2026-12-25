import { MIRNO } from './kretanje'
import { izmedju, vodiSkrol } from './skrol'

/** Udio svake faze u kojem se već pojavljuje sljedeća. */
const PRETAPANJE = 0.35

/** Skrol gradi kuću u istom kadru, a nazad je razgrađuje. Uz smanjeno kretanje ostaje niz slika sa opisima. */
export function pokreniFaze() {
  const dio = document.querySelector<HTMLElement>('#faze')
  if (!dio || MIRNO) return
  const nadji = (s: string) => dio.querySelector(s) as HTMLElement
  const faze = [...dio.querySelectorAll('article')].map((clanak) => {
    const slika = clanak.querySelector('img') as HTMLImageElement
    const naziv = clanak.querySelector('.naziv') as HTMLElement
    const podaci = clanak.querySelector('dl') as HTMLElement
    nadji('.slojevi').append(slika)
    nadji('.tekst').append(naziv)
    nadji('.podaci').append(podaci)
    clanak.remove()
    return { slika, naziv, podaci }
  })
  const dijelovi = dio.querySelectorAll<HTMLElement>('.dijelovi > div')
  const dugmad = dio.querySelectorAll<HTMLButtonElement>('ol button')

  let sada = -1
  vodiSkrol(dio, dugmad, (t, n) => {
    for (const [i, f] of faze.entries())
      f.slika.style.opacity = String(i ? izmedju((t - i + PRETAPANJE) / PRETAPANJE) : 1)
    if (n === sada) return
    sada = n
    for (const [i, f] of faze.entries()) {
      f.naziv.classList.toggle('sada', i === n)
      f.podaci.classList.toggle('sada', i === n)
    }
    for (const d of dijelovi) d.classList.toggle('sada', d.contains(dugmad[n]))
  })
}
