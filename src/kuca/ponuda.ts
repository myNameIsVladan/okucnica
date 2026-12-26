import { DIJELOVI } from '../podaci/boje'
import type { Dio, Izbori, Paket, PunaKuca } from '../podaci/tipovi'
import { cijena, eur } from '../racun/cijena'
import { popuni, tekstStranice } from '../tekst'
import { napraviSnimatelja } from './fotografija'
import type { StanjeIzbora } from './izbori'

/** „Šta ulazi u cijenu“ i „Ovo je tvoja kuća“: prate izbore, a slike paketa nose izabrane boje. */
export function pokreniPonudu(kuca: PunaKuca, izbori: StanjeIzbora) {
  const t = tekstStranice()
  const ponude = document.querySelector('#ponude')
  if (!ponude) return
  const paketi = [...ponude.querySelectorAll<HTMLElement>('article')].map((a) => ({
    a,
    paket: a.dataset.paket as Paket,
    slika: a.querySelector('img') as HTMLImageElement,
    doplata: a.querySelector('.doplata') as HTMLElement,
    dugme: a.querySelector('button') as HTMLButtonElement,
  }))
  const red = (oznaka: 'span' | 'b', naziv: string, iznos: string) => {
    const r = document.createElement('span')
    for (const x of [naziv, iznos]) r.append(Object.assign(document.createElement(oznaka), { textContent: x }))
    return r
  }

  const boje = (i: Izbori) => DIJELOVI.map((d) => i[d]).join()
  const snimi = napraviSnimatelja(kuca, izbori.stanje)
  let vidiSe = false
  let naSlici = paketi.length ? DIJELOVI.map((d) => Object.keys(t.dio[d].stavke)[0]).join() : ''
  async function oboji() {
    const i = izbori.stanje
    if (!vidiSe || boje(i) === naSlici) return
    naSlici = boje(i)
    for (const { paket, slika } of paketi) {
      const u = await snimi(i, paket === 'siva' ? 'siva' : 'ravnica').catch(() => '')
      if (!u || naSlici !== boje(i)) continue
      slika.removeAttribute('srcset')
      slika.src = u
    }
  }
  // crta se tek kad kupac dođe do cijena
  new IntersectionObserver(
    ([e]) => {
      vidiSe = e.isIntersecting
      oboji()
    },
    { rootMargin: '300px' },
  ).observe(ponude)

  izbori.prati((i) => {
    for (const { a, paket, doplata, dugme } of paketi) {
      const moj = paket === i.paket
      const c = cijena(kuca, i, paket)
      a.classList.toggle('moj', moj)
      dugme.textContent = moj
        ? t.ponuda.izabrano
        : popuni(t.ponuda.izaberi, { paket: t.paket[paket].ime.toLowerCase() })
      doplata.hidden = !c.doplate.length
      doplata.replaceChildren(
        ...c.doplate.map((d) =>
          red(
            'span',
            `${t.dio[d.dio].naziv}: ${t.dio[d.dio].stavke[d.boja].toLowerCase()}`,
            `+${eur(d.iznos, t.jezik)}`,
          ),
        ),
        red('b', t.ponuda.saIzborom, eur(c.ukupno, t.jezik)),
      )
    }
    for (const f of document.querySelectorAll<HTMLElement>('#moji figure')) {
      const dio = f.dataset.dio as Dio | 'stil'
      const slika = f.querySelector('img') as HTMLImageElement
      const naziv = f.querySelector('b') as HTMLElement
      slika.src = dio === 'stil' ? `/media/${kuca.oznaka}/stilovi/${i.stil}-400.webp` : `/uzorci/${dio}-${i[dio]}.webp`
      naziv.textContent = dio === 'stil' ? t.stil[i.stil] : t.dio[dio].stavke[i[dio]]
    }
    const [iznos, paket] = document.querySelectorAll('#ukupno > *')
    iznos.textContent = eur(cijena(kuca, i).ukupno, t.jezik)
    paket.textContent = popuni(t.zavrsno.cijena, { paket: t.paket[i.paket].ime })
    oboji()
  })
}
