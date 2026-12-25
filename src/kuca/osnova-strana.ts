import type { Prostorija, PunaKuca } from '../podaci/tipovi'
import { naSlici, natpis } from '../racun/pogled'
import { popuni, tekstStranice } from '../tekst'
import type { StanjeIzbora } from './izbori'
import { slikaSobe } from './slike'

/** Osnova: izbor sobe na maketi ili u spisku. Bez 3D-a ostaje slika, a sve ostalo radi isto. */
export function pokreniOsnovu(kuca: PunaKuca, izbori: StanjeIzbora) {
  const t = tekstStranice()
  const okvir = document.querySelector<HTMLElement>('#tlocrt')
  if (!okvir) return
  const slika = okvir.querySelector('.mirna') as HTMLImageElement
  const natpisi = kuca.prostorije.map((s) => ({
    mjesto: natpis(kuca.osnova, s),
    dugme: okvir.querySelector(`[data-soba=${s.oznaka}]`) as HTMLElement,
  }))
  const dugmad = document.querySelectorAll<HTMLButtonElement>('#osnova button[data-soba]')
  const opisi = document.querySelectorAll<HTMLElement>('#izabrana > [data-opis]')
  let istaknuta: Prostorija | null = null
  let maketa: { istakni: (s: Prostorija | null) => void } | null = null

  function izaberi(soba: Prostorija) {
    // drugi dodir na istu sobu vraća cijelu osnovu
    istaknuta = istaknuta === soba ? null : soba
    for (const d of dugmad) d.setAttribute('aria-pressed', String(d.dataset.soba === soba.oznaka))
    for (const o of opisi) o.hidden = o.dataset.opis !== soba.oznaka
    maketa?.istakni(istaknuta)
  }
  for (const d of dugmad)
    d.addEventListener('click', () => {
      const soba = kuca.prostorije.find((s) => s.oznaka === d.dataset.soba)
      if (soba) izaberi(soba)
    })

  izbori.prati(({ stil }) => {
    for (const o of opisi) {
      const oznaka = o.dataset.opis ?? ''
      const s = slikaSobe(kuca, oznaka, stil)
      const img = o.querySelector('img')
      if (!s || !img) continue
      if (img.getAttribute('src') !== s.src) img.src = s.src
      img.alt = popuni(t.osnova.slikaSobe, { soba: t.soba[oznaka].ime, stil: t.stil[s.stil] })
      const napomena = o.querySelector('.drugi-stil') as HTMLElement
      napomena.hidden = s.stil === stil
      napomena.textContent = popuni(t.osnova.drugiStil, { stil: t.stil[s.stil] })
    }
  })

  // 3D se pravi tek kad se osnova vidi, da ne usporava otvaranje stranice
  const vidi = new IntersectionObserver(
    async ([e]) => {
      if (!e.isIntersecting) return
      vidi.disconnect()
      try {
        const { napraviOsnovu } = await import('./osnova3d')
        maketa = await napraviOsnovu(
          {
            okvir,
            slika,
            naSobu: izaberi,
            naPomak(okret, nagib) {
              for (const { mjesto, dugme } of natpisi) {
                const [x, y] = naSlici(kuca.osnova, mjesto, okret, nagib)
                dugme.style.left = `${x * 100}%`
                dugme.style.top = `${y * 100}%`
              }
            },
            naGubitak: () => okvir.classList.remove('ima3d'),
          },
          kuca,
        )
        okvir.classList.add('ima3d')
        if (istaknuta) maketa.istakni(istaknuta)
      } catch (g) {
        console.warn('3D osnova nije dostupna, ostaje slika', g)
      }
    },
    { threshold: 0.15 },
  )
  vidi.observe(okvir)
}
