import { BEZ_REZA, PUT } from '../podaci/prolazak'
import type { PunaKuca, Stil } from '../podaci/tipovi'
import { mirovanje, vrijemeFilma } from '../racun/film'
import { popuni, tekstStranice } from '../tekst'
import { pratiStil } from './galerija'
import type { StanjeIzbora } from './izbori'
import { blago, MIRNO } from './kretanje'
import { izmedju } from './skrol'
import { filmPuta } from './slike'

/** Koliko točkića (px) i koliko visina kadra prstom vodi do sljedeće prostorije. */
const TOCKIC = 420
const PRST = 0.45
/** Za koliko ms kamera pređe veći dio puta do prsta. */
const GLATKO = 95
/** Koliko dugo film smije da ne napreduje prije nego što ostanu fotografije. */
const STRPLJENJE = 20000
/** Koliko se najduže čeka film na početku; poslije se ide po fotografijama dok ne stigne. */
const CEKANJE = 6000

const ZADNJE = PUT.length - 1

interface Film {
  video: HTMLVideoElement
  vremena: readonly number[]
  prekini: AbortController
  adresa: string
  /** Prvi kadar je tu, pa može preko fotografije. */
  spreman: boolean
  vidi: boolean
}

/**
 * Obilazak preko cijelog ekrana: stranica se ne skroluje, nego točkić, prst ili tastatura vode kameru.
 * Kao na Staroj Varoši: točkić nagore i prst nadolje idu naprijed.
 */
export function pokreniObilazak(kuca: PunaKuca, izbori: StanjeIzbora) {
  const strana = document.querySelector<HTMLElement>('.obilazak')
  const kadar = document.querySelector<HTMLElement>('#kadar')
  const natpis = document.querySelector<HTMLElement>('#soba')
  const ucitava = document.querySelector<HTMLElement>('#ucitava')
  const lista = document.querySelector<HTMLElement>('#prostorije')
  if (!strana || !kadar || !natpis || !ucitava || !lista) return
  const t = tekstStranice()
  const okviri = [...kadar.querySelectorAll<HTMLElement>('figure')]
  const dugmad = [...lista.querySelectorAll<HTMLButtonElement>('button')]
  const pocetak = Math.max(0, (PUT as readonly string[]).indexOf(location.hash.slice(1)))

  let cilj = pocetak
  let sada = pocetak
  let smjer = 1
  let vuce = false
  let raf = 0
  let prije = 0
  let film: Film | null = null
  /** Na početku se čeka film; dotle prst ne pomjera kameru, ali dugmad rade. */
  let zakljucano = false
  let nacrtano = -1

  const filmDo = () => (film?.vidi ? BEZ_REZA : 0)

  function nacrtaj() {
    const i = Math.min(ZADNJE, Math.floor(sada))
    const u = sada - i
    const doKraja = film?.vidi ? film.vremena.length - 1 : -1
    const uFilmu = i < doKraja
    const ulazi = uFilmu ? 0 : izmedju((u - 0.3) / 0.4)
    const zum = MIRNO || uFilmu ? 1 : 1 + 0.12 * blago(u)
    for (const [j, o] of okviri.entries()) {
      const osnovna = j === i && i > doKraja
      const sljedeca = j === i + 1 && ulazi > 0
      o.style.visibility = osnovna || sljedeca ? 'visible' : 'hidden'
      o.style.opacity = sljedeca ? String(ulazi) : '1'
      o.style.transform = osnovna ? `scale(${zum})` : ''
    }
    if (film) {
      film.video.style.visibility = film.vidi && i <= doKraja ? 'visible' : 'hidden'
      film.video.style.transform = i === doKraja ? `scale(${zum})` : ''
    }
    const n = Math.round(sada)
    if (n === nacrtano) return
    nacrtano = n
    kadar?.setAttribute('data-sada', PUT[n])
    if (natpis) natpis.textContent = t.obilazak.mjesta[PUT[n]]
    for (const [j, d] of dugmad.entries()) d.setAttribute('aria-current', j === n ? 'step' : 'false')
    const d = dugmad[n]
    lista?.scrollTo({
      left: d.offsetLeft - (lista.clientWidth - d.offsetWidth) / 2,
      behavior: MIRNO ? 'auto' : 'smooth',
    })
  }

  /** Traži nov kadar tek kad je prethodni stigao, pa ni spor telefon ne zaostaje. */
  function premotaj(f: Film) {
    if (!f.spreman || f.video.seeking) return true
    const vrijeme = Math.min(vrijemeFilma(sada, f.vremena), f.video.duration - 0.04)
    if (Math.abs(f.video.currentTime - vrijeme) < 0.02) return false
    f.video.currentTime = vrijeme
    return true
  }

  function korak(vrijeme: number) {
    raf = 0
    const dt = Math.min(50, vrijeme - prije || 16)
    prije = vrijeme
    sada += (cilj - sada) * (MIRNO ? 1 : 1 - Math.exp(-dt / GLATKO))
    if (Math.abs(cilj - sada) < 0.002) sada = cilj
    // film smijeni fotografiju samo dok kamera stoji u prostoriji, na istom kadru
    if (film && !film.vidi && film.spreman && sada === cilj && !vuce && Number.isInteger(sada) && !premotaj(film)) {
      film.vidi = true
      zakljucano = false
      if (ucitava) ucitava.hidden = true
      kadar?.setAttribute('data-film', '')
    }
    const premotava = film?.vidi ? premotaj(film) : false
    nacrtaj()
    if (sada !== cilj || premotava || (film?.spreman && !film.vidi && !vuce)) kreni()
    else prije = 0
  }
  function kreni() {
    if (!raf) raf = requestAnimationFrame(korak)
  }
  function idi(x: number) {
    const novi = Math.max(0, Math.min(ZADNJE, x))
    if (novi !== cilj) smjer = Math.sign(novi - cilj)
    cilj = novi
    kreni()
  }
  function stani() {
    cilj = mirovanje(cilj, smjer, filmDo(), ZADNJE)
    kreni()
  }

  /** Dugme: susjedna prostorija se dođe hodom, a dalja kratkim zatamnjenjem. */
  let skok = 0
  async function idiNa(i: number) {
    const moj = ++skok
    if (Math.abs(i - sada) <= 1.01 || MIRNO) return idi(i)
    await kadar?.animate({ opacity: [1, 0] }, { duration: 140, fill: 'forwards' }).finished.catch(() => {})
    if (moj !== skok) return
    cilj = sada = i
    kreni()
    const slika = okviri[i].querySelector('img')
    if (slika) slika.fetchPriority = 'high'
    const f = film
    const stiglo =
      f?.vidi && i < f.vremena.length
        ? new Promise<void>((r) => f.video.addEventListener('seeked', () => r(), { once: true }))
        : slika?.decode().catch(() => {})
    await Promise.race([stiglo, new Promise((r) => setTimeout(r, 1200))])
    if (moj !== skok) return
    const pojava = kadar?.animate({ opacity: [0, 1] }, { duration: 200, easing: 'ease-out', fill: 'forwards' })
    await pojava?.finished.catch(() => {})
    if (moj === skok) for (const a of kadar?.getAnimations() ?? []) a.cancel()
  }

  // točkić i prst
  let mir = 0
  strana.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey) return
      e.preventDefault()
      if (zakljucano) return
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1)
      idi(cilj - dy / TOCKIC)
      clearTimeout(mir)
      mir = window.setTimeout(stani, 170)
    },
    { passive: false },
  )
  let prst: { id: number; y: number; vrijeme: number; brzina: number; od: number } | null = null
  /** Kroz fotografije jedan potez vodi najviše do susjedne prostorije, da se nijedna ne preskoči. */
  const naDohvat = (x: number, od: number) =>
    Math.max(od, x) > filmDo() ? Math.max(od - 1, Math.min(Math.max(od, filmDo()) + 1, x)) : x
  kadar.addEventListener('pointerdown', (e) => {
    if (e.button || prst) return
    // iPhone uz štednju baterije dozvoli film tek poslije dodira
    if (film?.spreman && !film.video.played.length) probudi(film.video)
    prst = { id: e.pointerId, y: e.clientY, vrijeme: e.timeStamp, brzina: 0, od: cilj }
    vuce = true
    try {
      kadar.setPointerCapture(e.pointerId)
    } catch {
      // prst je već podignut
    }
  })
  kadar.addEventListener('pointermove', (e) => {
    if (e.pointerId !== prst?.id || zakljucano) return
    const pomak = (e.clientY - prst.y) / (kadar.clientHeight * PRST)
    const dt = Math.max(1, e.timeStamp - prst.vrijeme)
    prst = { ...prst, y: e.clientY, vrijeme: e.timeStamp, brzina: prst.brzina * 0.6 + (pomak / dt) * 0.4 }
    idi(naDohvat(cilj + pomak, prst.od))
  })
  const pusti = (e: PointerEvent) => {
    if (e.pointerId !== prst?.id) return
    const zamah = e.timeStamp - prst.vrijeme < 80 ? prst.brzina * 170 : 0
    if (!zakljucano && !MIRNO) idi(naDohvat(cilj + Math.max(-0.6, Math.min(0.6, zamah)), prst.od))
    prst = null
    vuce = false
    stani()
  }
  kadar.addEventListener('pointerup', pusti)
  kadar.addEventListener('pointercancel', pusti)

  for (const [i, d] of dugmad.entries()) d.addEventListener('click', () => idiNa(i))
  addEventListener('keydown', (e) => {
    const n = Math.round(cilj)
    const ka = { ArrowUp: n + 1, ArrowRight: n + 1, ArrowDown: n - 1, ArrowLeft: n - 1, Home: 0, End: ZADNJE }[e.key]
    if (e.key === 'Escape') strana.querySelector<HTMLAnchorElement>('.zatvori')?.click()
    if (ka === undefined || e.altKey || e.ctrlKey || e.metaKey) return
    e.preventDefault()
    idiNa(Math.max(0, Math.min(ZADNJE, ka)))
  })
  addEventListener('hashchange', () => {
    const i = (PUT as readonly string[]).indexOf(location.hash.slice(1))
    if (i >= 0) idiNa(i)
  })

  // film
  function skloni() {
    if (film) {
      film.prekini.abort()
      film.video.remove()
      if (film.adresa) URL.revokeObjectURL(film.adresa)
    }
    film = null
    zakljucano = false
    kadar?.removeAttribute('data-film')
    if (ucitava) ucitava.hidden = true
    stani()
  }
  function otkljucaj() {
    zakljucano = false
    if (ucitava) ucitava.hidden = true
  }
  async function ucitaj(stil: Stil, prvi: boolean) {
    skloni()
    const vremena = kuca.film[stil]
    // obilazak se otvara namjerno i ide samo dok ga prst vodi, pa film radi i uz štednju baterije ili podataka
    if (!vremena) return
    const video = document.createElement('video')
    const ovaj: Film = { video, vremena, prekini: new AbortController(), adresa: '', spreman: false, vidi: false }
    film = ovaj
    video.muted = true
    video.defaultMuted = true
    video.playsInline = true
    video.preload = 'auto'
    video.disablePictureInPicture = true
    video.tabIndex = -1
    video.setAttribute('aria-hidden', 'true')
    video.style.visibility = 'hidden'
    okviri[okviri.length - 1].after(video)
    zakljucano = prvi && cilj < vremena.length
    const javi = (dio: number) => {
      if (!ucitava || film !== ovaj || !zakljucano) return
      ucitava.hidden = false
      ucitava.textContent = popuni(t.obilazak.ucitava, { n: String(Math.round(dio * 100)) })
    }
    javi(0)
    if (zakljucano) setTimeout(() => film === ovaj && !ovaj.vidi && otkljucaj(), CEKANJE)
    try {
      const put = filmPuta(kuca, stil, matchMedia('(max-width: 760px) and (orientation: portrait)').matches)
      video.dataset.film = put
      const fajl = await preuzmi(put, ovaj.prekini, javi)
      if (film !== ovaj) return
      ovaj.adresa = URL.createObjectURL(fajl)
      // Safari ume da odbije film iz memorije; tada ga otvara sa adrese, a fajl je već preuzet
      await otvoriVideo(video, ovaj.adresa, ovaj.prekini.signal).catch((greska) => {
        if (ovaj.prekini.signal.aborted) throw greska
        return otvoriVideo(video, put, ovaj.prekini.signal)
      })
      if (film !== ovaj) return
      video.pause()
      ovaj.spreman = true
      kreni()
    } catch {
      if (film === ovaj) skloni()
    }
  }

  for (const s of kadar.querySelectorAll('img')) s.draggable = false
  strana.classList.add('radi')
  nacrtaj()
  pratiStil(kuca, izbori, strana)
  izbori.prati(({ stil }, promijenjeno) => {
    if (!promijenjeno || promijenjeno === 'stil') ucitaj(stil, !promijenjeno)
  })
}

/** Gotovo kad je prvi kadar tu; greška ili prekid odustaju. Dotle posjetilac ide po fotografijama. */
function otvoriVideo(video: HTMLVideoElement, adresa: string, prekid: AbortSignal) {
  return new Promise<void>((gotovo, odustani) => {
    const kraj = new AbortController()
    const opcije = { once: true, signal: kraj.signal }
    const zavrsi = (f: () => void) => {
      kraj.abort()
      f()
    }
    video.addEventListener('loadeddata', () => zavrsi(gotovo), opcije)
    video.addEventListener('error', () => zavrsi(() => odustani(video.error)), opcije)
    prekid.addEventListener('abort', () => zavrsi(() => odustani(prekid.reason)), opcije)
    // iPhone koji štedi bateriju pusti film tek na dodir; click i touchend su dodiri koje priznaje
    for (const d of ['touchend', 'click'] as const)
      document.addEventListener(d, () => probudi(video), { signal: kraj.signal, passive: true })
    video.src = adresa
    video.load()
    // iPhone učitava kadrove tek kad se video pusti
    probudi(video)
  })
}

function probudi(video: HTMLVideoElement) {
  video.play().then(
    () => video.pause(),
    () => {},
  )
}

/** Cijeli film odjednom, sa napretkom: poslije toga premotavanje ne zavisi od mreže. */
async function preuzmi(put: string, prekini: AbortController, napredak: (dio: number) => void) {
  let rok = setTimeout(() => prekini.abort(), STRPLJENJE)
  try {
    const r = await fetch(put, { signal: prekini.signal })
    if (!r.ok || !r.body) throw new Error(String(r.status))
    const ukupno = Number(r.headers.get('content-length'))
    const citac = r.body.getReader()
    const dijelovi: BlobPart[] = []
    let stiglo = 0
    for (;;) {
      const { done, value } = await citac.read()
      if (done) break
      dijelovi.push(value as Uint8Array<ArrayBuffer>)
      stiglo += value.length
      clearTimeout(rok)
      rok = setTimeout(() => prekini.abort(), STRPLJENJE)
      if (ukupno) napredak(Math.min(1, stiglo / ukupno))
    }
    return new Blob(dijelovi, { type: 'video/mp4' })
  } finally {
    clearTimeout(rok)
  }
}
