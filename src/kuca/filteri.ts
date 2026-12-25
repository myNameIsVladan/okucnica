import { izaberiKuce } from '../podaci/kartice'
import { tekstStranice, uzBroj } from '../tekst'

const GRUPE = ['velicina', 'tip'] as const

/** Izbor kuća po veličini i tipu. Izbor stoji u adresi, pa ga čuva i povratak na stranicu. */
export function pokreniFiltere() {
  const t = tekstStranice()
  const nadji = <T extends HTMLElement>(s: string) => document.querySelector(s) as T
  const obrazac = nadji<HTMLFormElement>('#filteri')
  const grupa = (ime: string) => obrazac.elements.namedItem(ime) as RadioNodeList
  const kartice = document.querySelectorAll<HTMLElement>('#lista [data-kartica]')

  function prikazi() {
    const [velicina, tip] = GRUPE.map((g) => grupa(g).value)
    const ostaju = new Set(izaberiKuce(velicina, tip).map((k) => k.oznaka))
    for (const k of kartice) k.hidden = !ostaju.has(k.dataset.kartica ?? '')
    nadji('#prazno').hidden = ostaju.size > 0
    nadji('#broj').textContent = ostaju.size ? uzBroj(t.kuceStrana.broj, ostaju.size, t.jezik) : ''
  }
  function upisiAdresu() {
    const p = new URLSearchParams(GRUPE.map((g) => [g, grupa(g).value]).filter(([, v]) => v))
    history.replaceState(history.state, '', location.pathname + (p.size ? `?${p}` : ''))
  }

  const izAdrese = new URLSearchParams(location.search)
  for (const g of GRUPE)
    for (const polje of grupa(g)) {
      const radio = polje as HTMLInputElement
      if (radio.value && radio.value === izAdrese.get(g)) radio.checked = true
    }
  obrazac.addEventListener('change', () => {
    prikazi()
    upisiAdresu()
  })
  obrazac.addEventListener('submit', (e) => e.preventDefault())
  nadji('#ponisti').addEventListener('click', () => {
    obrazac.reset()
    prikazi()
    upisiAdresu()
    ;(grupa(GRUPE[0])[0] as HTMLInputElement).focus()
  })
  prikazi()
}
