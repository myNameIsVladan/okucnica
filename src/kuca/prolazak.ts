import type { PunaKuca, Stil } from '../podaci/tipovi'
import { vrijemeFilma } from '../racun/film'
import { popuni, tekstStranice } from '../tekst'
import type { StanjeIzbora } from './izbori'
import { MIRNO } from './kretanje'
import { izmedju, vodiSkrol } from './skrol'
import { vodiVideo } from './skrol-video'
import { filmPuta, slikaPuta, slikaSobe } from './slike'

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
  let film: ReturnType<typeof pokreniFilm> | null = null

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
    film?.stil(stil)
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
  film = pokreniFilm(kuca, dio, izbori.stanje.stil)

  const { idiNa } = vodiSkrol(dio, dio.querySelectorAll<HTMLButtonElement>('#put button'), (x, n) => {
    sada = n
    film?.postavi(x)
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

/**
 * Film prolaska ide preko slika tek kad je spreman. Ako ga za stil nema, ne stigne ili posjetilac štedi
 * podatke, ostaju slike.
 */
function pokreniFilm(kuca: PunaKuca, dio: HTMLElement, prvi: Stil) {
  const veza = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
  const platno = dio.querySelector<HTMLElement>('.platno')
  let stil = prvi
  let mjesto = 0
  let blizu = false
  interface Film {
    video: HTMLVideoElement
    vodic: ReturnType<typeof vodiVideo>
    vremena: readonly number[]
    prekini: AbortController
    adresa: string
  }
  let sada: Film | null = null

  const napredak = ({ video, vremena }: Film) => vrijemeFilma(mjesto, vremena) / video.duration
  const postavi = () => {
    if (sada && dio.classList.contains('film')) sada.vodic.postavi(napredak(sada))
  }
  const skloni = () => {
    if (dio.classList.contains('film')) {
      dio.classList.remove('film')
      // slika ispod filma nije približena, pa se približi postepeno
      const slika = dio.querySelector('[data-sada] img')
      slika?.animate([{ transform: 'none' }, {}], { duration: 400, easing: 'ease-out' })
    }
    sada?.prekini.abort()
    sada?.video.remove()
    if (sada?.adresa) URL.revokeObjectURL(sada.adresa)
    sada = null
  }
  async function ucitaj() {
    const vremena = kuca.film[stil]
    skloni()
    if (!vremena || !blizu || !platno || veza?.saveData) return
    const video = document.createElement('video')
    const ovaj: Film = { video, vodic: vodiVideo(video), vremena, prekini: new AbortController(), adresa: '' }
    sada = ovaj
    video.setAttribute('aria-hidden', 'true')
    video.tabIndex = -1
    video.addEventListener('error', () => sada === ovaj && skloni())
    video.addEventListener(
      'loadeddata',
      async () => {
        await ovaj.vodic.pripremi()
        if (sada !== ovaj) return
        // film se pokaže tek kad stoji na pravom mjestu, jednako približen kao slika ispod
        video.addEventListener(
          'seeked',
          () => {
            if (sada !== ovaj) return
            video.style.setProperty(
              '--z',
              dio.querySelector<HTMLElement>('[data-sada]')?.style.getPropertyValue('--z') || '1',
            )
            video.getBoundingClientRect()
            dio.classList.add('film')
            postavi()
          },
          { once: true },
        )
        ovaj.vodic.skoci(napredak(ovaj))
      },
      { once: true },
    )
    const put = filmPuta(kuca, stil, matchMedia('(max-width: 760px) and (orientation: portrait)').matches)
    video.dataset.film = put
    platno.append(video)
    // cijeli film odjednom: premotavanje poslije ne zavisi od mreže, a dotle su tu slike
    try {
      const r = await fetch(put, { signal: ovaj.prekini.signal })
      if (!r.ok) throw new Error(String(r.status))
      const fajl = await r.blob()
      if (sada !== ovaj) return
      ovaj.adresa = URL.createObjectURL(fajl)
      video.src = ovaj.adresa
    } catch {
      if (sada === ovaj) skloni()
    }
  }
  new IntersectionObserver(
    (e, posmatrac) => {
      if (!e.some((x) => x.isIntersecting)) return
      posmatrac.disconnect()
      blizu = true
      ucitaj()
    },
    { rootMargin: '50% 0px' },
  ).observe(dio)

  return {
    postavi(t: number) {
      mjesto = t
      postavi()
    },
    stil(novi: Stil) {
      if (novi === stil) return
      stil = novi
      ucitaj()
    },
  }
}
