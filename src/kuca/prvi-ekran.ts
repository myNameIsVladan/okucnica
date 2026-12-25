import { DIJELOVI, MJESTA } from '../podaci/boje'
import type { Dio, Izbori, PunaKuca } from '../podaci/tipovi'
import { cijena, eur } from '../racun/cijena'
import { podrazumijevano } from '../racun/link'
import { popuni, tekstStranice } from '../tekst'
import { type Fotografija, napraviFotografiju } from './fotografija'
import type { StanjeIzbora } from './izbori'
import type { Model } from './model3d'

const nadji = <T extends HTMLElement>(izbor: string) => {
  const e = document.querySelector<T>(izbor)
  if (!e) throw new Error(`Na stranici nema ${izbor}`)
  return e
}

/** Oživljava prvi ekran: naselja, boje, paket, cijenu i 3D. */
export function pokreniPrviEkran(kuca: PunaKuca, izbori: StanjeIzbora) {
  const t = tekstStranice()
  const pozornica = nadji('#pozornica')
  const platno3d = nadji<HTMLCanvasElement>('#model')
  const savjet = nadji<HTMLButtonElement>('#savjet')
  const nazad = nadji<HTMLButtonElement>('#nazad')
  // Bojenje se priprema samo jednom, kad zatreba.
  const pocetno = structuredClone(izbori.stanje)
  let foto: Promise<Fotografija> | null = null
  const dajFoto = () => {
    foto ??= (async () => {
      const f = napraviFotografiju(
        { pozornica, platno: nadji('#foto'), rezerva: nadji<HTMLImageElement>('#rezerva') },
        kuca,
        pocetno,
      )
      await f.pokazi()
      return f
    })()
    return foto
  }

  // ---------- izbori ----------
  for (const b of document.querySelectorAll<HTMLButtonElement>('[data-izbor]')) {
    const kljuc = b.dataset.izbor as keyof Izbori
    b.addEventListener('click', () => izbori.postavi(kljuc, (b.value as Izbori[typeof kljuc]) ?? ''))
  }
  const vrste = [...document.querySelectorAll<HTMLButtonElement>('#vrste button')]
  for (const v of vrste)
    v.addEventListener('click', () => {
      for (const x of vrste) {
        const otvorena = x === v
        x.setAttribute('aria-expanded', String(otvorena))
        nadji(`#uzorci-${x.value}`).hidden = !otvorena
      }
    })

  izbori.prati((stanje, promijenjeno) => {
    document.body.dataset.mjesto = stanje.mjesto
    for (const b of document.querySelectorAll<HTMLButtonElement>('[data-izbor]'))
      b.setAttribute('aria-pressed', String(stanje[b.dataset.izbor as keyof Izbori] === b.value))
    for (const v of vrste) {
      const dio = v.value as Dio
      const slika = v.querySelector('img')
      const naziv = v.querySelector('b')
      if (slika) slika.src = `/uzorci/${dio}-${stanje[dio]}.webp`
      if (naziv) naziv.textContent = t.dio[dio].stavke[stanje[dio]]
    }
    const c = cijena(kuca, stanje)
    const doplata = c.ukupno - c.osnova
    nadji('#iznos').textContent = eur(c.ukupno)
    nadji('#uz').textContent = doplata ? popuni(t.prvi.saDoplatom, { iznos: eur(doplata) }) : t.prvi.primjer
    nadji('#popis').textContent = t.paket[stanje.paket].opis
    if (promijenjeno && promijenjeno !== 'paket' && promijenjeno !== 'stil') {
      dajFoto()
        .then((f) => f.promijeni(stanje, promijenjeno))
        .catch(console.error)
      model?.oboji(stanje)
    }
  })

  // ---------- 3D: učitava se tek kad kupac krene da okrene kuću ----------
  let model: Model | null = null
  let ucitavanje: Promise<Model | null> | null = null
  function trazi3d() {
    // fotografija u boji ide prva, jer 3D iz nje prelazi
    ucitavanje ??= dajFoto()
      .catch(console.error)
      .then(() => import('./model3d'))
      .then(({ napraviModel }) =>
        napraviModel(
          {
            pozornica,
            platno: platno3d,
            naPrikaz: (prikazan) => {
              pozornica.classList.toggle('u3d', prikazan)
              nazad.hidden = !prikazan
            },
          },
          kuca,
          izbori.stanje,
        ),
      )
      .then((m) => {
        model = m
        m.oboji(izbori.stanje)
        document.body.classList.add('ima3d')
        return m
      })
      .catch((greska) => {
        console.error(greska)
        document.body.classList.add('nema3d')
        return null
      })
    return ucitavanje
  }
  const cekaj3d = async () => {
    if (model) return model
    savjet.textContent = t.prvi.ucitava
    pozornica.setAttribute('aria-busy', 'true')
    const m = await trazi3d()
    pozornica.removeAttribute('aria-busy')
    savjet.textContent = t.prvi.prevuci
    return m
  }

  // Miš iznad kuće je dovoljan znak da se 3D pripremi; na telefonu se čeka dodir.
  pozornica.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && trazi3d(), { once: true })
  let prst: PointerEvent | null = null
  let pocetakX = 0
  platno3d.addEventListener('pointerdown', (e) => {
    if (model) return
    prst = e
    pocetakX = e.clientX
    cekaj3d().then((m) => {
      if (!m || !prst) return
      const pomak = prst.clientX - pocetakX
      // kupac još vuče: kontrole preuzimaju prst; ako je pustio poslije povlačenja, kuća se okrene za toliko
      if (prst.type !== 'pointerup') platno3d.dispatchEvent(new PointerEvent('pointerdown', dogadjaj(prst)))
      else if (Math.abs(pomak) > 6) m.okreni((-pomak / pozornica.clientHeight) * 2 * Math.PI * 0.55)
      prst = null
    })
  })
  const dogadjaj = (e: PointerEvent): PointerEventInit => ({
    pointerId: e.pointerId,
    pointerType: e.pointerType,
    clientX: e.clientX,
    clientY: e.clientY,
    button: 0,
    buttons: 1,
    isPrimary: e.isPrimary,
    bubbles: true,
  })
  for (const vrsta of ['pointermove', 'pointerup'] as const)
    addEventListener(vrsta, (e) => {
      if (prst && prst.type !== 'pointerup' && e.pointerId === prst.pointerId) prst = e
    })
  addEventListener('pointercancel', () => {
    prst = null
  })

  savjet.addEventListener('click', async () => (await cekaj3d())?.okreni(-0.7))
  platno3d.addEventListener('keydown', async (e) => {
    const smjer = { ArrowLeft: 1, ArrowRight: -1 }[e.key]
    if (!smjer) return
    e.preventDefault()
    ;(await cekaj3d())?.okreni(smjer * 0.35)
  })
  nazad.addEventListener('click', () => {
    model?.vrati()
    platno3d.focus({ preventScroll: true })
  })

  // Uz upit ide i slika kuće u izabranim bojama.
  document.addEventListener('click', async (e) => {
    const veza = (e.target as Element).closest<HTMLAnchorElement>('a[data-prenesi^="/upit"]')
    if (!veza || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return
    e.preventDefault()
    try {
      sessionStorage.setItem('slika', JSON.stringify([veza.search, await (await dajFoto()).snimi()]))
    } catch {
      // bez slike u boji upit pokazuje običnu fotografiju naselja
    }
    location.href = veza.href
  })

  // Obična fotografija već pokazuje podrazumijevane boje, pa se bojenje pokreće tek na prvi dodir ili
  // prelaz mišem. Kad link nosi drugo naselje ili boje, kreće odmah.
  const spolja = nadji('.spolja')
  const kreni = async () => {
    try {
      const f = await dajFoto()
      await f.pripremi(MJESTA)
    } catch (greska) {
      console.error(greska)
    }
  }
  spolja.addEventListener('pointerover', kreni, { once: true })
  spolja.addEventListener('focusin', kreni, { once: true })
  const osnovno = podrazumijevano(kuca)
  if ((['mjesto', ...DIJELOVI] as const).some((k) => pocetno[k] !== osnovno[k])) dajFoto().catch(console.error)
  else {
    // maska se preuzme unaprijed, da prva promjena boje ne čeka mrežu
    const maska = () => {
      new Image().src = `/media/${kuca.oznaka}/naselja/maska-${pocetno.mjesto}.webp`
    }
    if (document.readyState === 'complete') maska()
    else addEventListener('load', maska, { once: true })
  }
}
