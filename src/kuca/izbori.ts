import type { Izbori, PunaKuca } from '../podaci/tipovi'
import { procitaj, upisi } from '../racun/link'

type Slusalac = (izbori: Izbori, promijenjeno: keyof Izbori | null) => void

/** Izbori otvorene kuće. Adresa stranice je jedino mjesto gdje se čuvaju, pa isti link otvara istu kuću. */
export function napraviIzbore(kuca: PunaKuca) {
  let stanje = procitaj(location.search, kuca)
  const slusaoci = new Set<Slusalac>()

  const prenesiVeze = () => {
    for (const veza of document.querySelectorAll<HTMLAnchorElement>('a[data-prenesi]')) {
      const cilj = new URL(veza.dataset.prenesi ?? '/', location.origin)
      for (const [k, v] of new URLSearchParams(upisi(stanje, kuca))) cilj.searchParams.set(k, v)
      veza.href = cilj.pathname + cilj.search + cilj.hash
    }
  }

  return {
    get stanje() {
      return stanje
    },
    postavi<K extends keyof Izbori>(kljuc: K, vrijednost: Izbori[K]) {
      if (stanje[kljuc] === vrijednost) return
      stanje = { ...stanje, [kljuc]: vrijednost }
      history.replaceState(history.state, '', location.pathname + upisi(stanje, kuca) + location.hash)
      prenesiVeze()
      for (const f of slusaoci) f(stanje, kljuc)
    },
    /** Poziva slušaoca odmah, pa poslije svake promjene. */
    prati(f: Slusalac) {
      slusaoci.add(f)
      prenesiVeze()
      f(stanje, null)
    },
  }
}

export type StanjeIzbora = ReturnType<typeof napraviIzbore>
