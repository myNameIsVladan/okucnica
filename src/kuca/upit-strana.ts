import { KARTICE, kartica } from '../podaci/kartice'
import { KUCE } from '../podaci/kuce'
import type { Dio, Kartica } from '../podaci/tipovi'
import { podrazumijevano, procitaj, upisi } from '../racun/link'
import { POLJA, type Polje, PRAVILA } from '../racun/polja'
import { type Red, sazetak } from '../racun/sazetak'
import { adresa, jezikIz, popuni, tekstStranice } from '../tekst'
import { napraviSnimatelja } from './fotografija'

const nadji = <T extends HTMLElement>(id: string) => document.getElementById(id) as T

export function pokreniUpit() {
  const otvoreno = performance.now()
  const sve = tekstStranice()
  const t = sve.upit
  const k = kartica(new URLSearchParams(location.search).get('kuca') ?? '') ?? (KARTICE[0] as Kartica)
  const kuca = KUCE[k.oznaka]
  const izbori = kuca ? procitaj(location.search, kuca) : null
  const s = sazetak(k, kuca, izbori, sve, location.origin)

  // ---------- sažetak ----------
  const slicica = ({ kljuc }: Red) => {
    if (!kljuc || !izbori) return ''
    if (kljuc === 'mjesto') return `/media/${k.oznaka}/naselja/${izbori.mjesto}-400.webp`
    if (kljuc === 'stil') return `/media/${k.oznaka}/stilovi/${izbori.stil}-400.webp`
    return `/uzorci/${kljuc}-${izbori[kljuc as Dio]}.webp`
  }
  const crtaj = (redovi: Red[]) =>
    redovi.map((r) => {
      const d = document.createElement('div')
      const src = slicica(r)
      if (src) d.style.setProperty('--slika', `url(${src})`)
      d.append(
        Object.assign(document.createElement('dt'), { textContent: r.naziv }),
        Object.assign(document.createElement('dd'), { textContent: r.vrijednost }),
      )
      return d
    })
  nadji('ime-kuce').textContent = k.ime
  nadji('stavke').replaceChildren(...crtaj(s.redovi))
  nadji('novac').replaceChildren(...crtaj(s.novac))
  const promijeni = nadji<HTMLAnchorElement>('promijeni')
  const slika = nadji<HTMLImageElement>('slika-kuce')
  if (kuca && izbori) {
    document.body.dataset.mjesto = izbori.mjesto
    promijeni.href = adresa(sve.jezik, `/kuce/${k.oznaka}${upisi(izbori, kuca)}`)
    slika.src = `/media/${k.oznaka}/naselja/${izbori.mjesto}-1100.webp`
    const osnovno = podrazumijevano(kuca)
    if ((['fasada', 'obloga', 'krov', 'stolarija'] as const).some((d) => izbori[d] !== osnovno[d]))
      napraviSnimatelja(
        kuca,
        izbori,
      )(izbori)
        .then((u) => {
          if (u) slika.src = u
        })
        .catch(console.error)
  } else {
    slika.remove()
    promijeni.textContent = t.drugaKuca
  }

  // ---------- obrazac ----------
  const obrazac = nadji<HTMLFormElement>('obrazac')
  const opsta = nadji('opsta')
  const dugme = nadji<HTMLButtonElement>('posalji')
  const polje = (p: Polje) => nadji<HTMLInputElement | HTMLTextAreaElement>(p)
  const pokaziGresku = (p: Polje, kod: 'fali' | 'dugo' | null) => {
    nadji(`${p}-greska`).textContent = kod ? t.polja[p][kod] : ''
    polje(p).setAttribute('aria-invalid', kod ? 'true' : 'false')
    return kod === null
  }
  const provjeri = (p: Polje) => pokaziGresku(p, PRAVILA[p](polje(p).value))
  // dok je dugme pritisnuto poruke se ne mijenjaju: pomjerile bi ga i klik bi promašio
  let pritisnuto = false
  dugme.addEventListener('pointerdown', () => {
    pritisnuto = true
  })
  for (const kraj of ['pointerup', 'pointercancel'])
    addEventListener(kraj, () => {
      pritisnuto = false
    })
  for (const p of POLJA) {
    polje(p).addEventListener('blur', () => polje(p).value && !pritisnuto && provjeri(p))
    polje(p).addEventListener('input', () => polje(p).getAttribute('aria-invalid') === 'true' && provjeri(p))
  }

  async function posalji(): Promise<{ status: number; demo?: boolean; greske?: Record<string, string> }> {
    try {
      const r = await fetch('/api/upit', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        signal: AbortSignal.timeout(20_000),
        body: JSON.stringify({
          kuca: k.oznaka,
          izbori: izbori ?? undefined,
          ...Object.fromEntries(POLJA.map((p) => [p, polje(p).value])),
          jezik: jezikIz(sve.jezik),
          web: nadji<HTMLInputElement>('web').value,
          otvoreno: Math.round(performance.now() - otvoreno),
        }),
      })
      return { ...(await r.json().catch(() => ({}))), status: r.status }
    } catch {
      return { status: 0 }
    }
  }

  obrazac.addEventListener('submit', async (e) => {
    e.preventDefault()
    if (dugme.disabled) return
    opsta.textContent = ''
    const lose = POLJA.filter((p) => !provjeri(p))
    if (lose.length) return polje(lose[0]).focus()
    dugme.disabled = true
    dugme.textContent = t.saljem
    const { status, demo, greske = {} } = await posalji()
    dugme.disabled = false
    dugme.textContent = t.posalji
    if (status === 200) {
      const poslato = nadji('poslato')
      nadji('hvala').textContent = popuni(t.hvala, {
        ime: polje('ime').value.trim().split(/\s+/)[0],
        kontakt: polje('kontakt').value.trim(),
      })
      if (demo) {
        nadji('poslat-naslov').textContent = t.demoNaslov
        nadji('hvala').textContent = t.demo
        nadji('stigli').hidden = true
      }
      obrazac.hidden = true
      poslato.hidden = false
      poslato.focus()
      return
    }
    const saGreskom = POLJA.filter((p) => greske[p])
    for (const p of saGreskom) pokaziGresku(p, greske[p] === 'dugo' ? 'dugo' : 'fali')
    if (saGreskom.length) return polje(saGreskom[0]).focus()
    opsta.textContent = status === 429 ? t.previse : status === 400 ? t.neispravan : t.nijePoslat
  })

  // ---------- isti sažetak porukom ----------
  const { whatsapp, viber } = obrazac.dataset
  const poruka = encodeURIComponent(s.tekst)
  nadji<HTMLAnchorElement>('whatsapp').href = `https://wa.me/${whatsapp}?text=${poruka}`
  nadji<HTMLAnchorElement>('viber').href = viber
    ? `viber://chat?number=%2B${viber}&draft=${poruka}`
    : `viber://forward?text=${poruka}`
  const kopiraj = async (d: HTMLElement, uspjeh: string) => {
    const prije = d.dataset.tekst ?? d.textContent ?? ''
    d.dataset.tekst = prije
    let ishod = uspjeh
    try {
      await navigator.clipboard.writeText(s.tekst)
    } catch {
      ishod = t.nijeKopirano
    }
    nadji('javi').textContent = ishod
    d.textContent = ishod
    setTimeout(() => {
      d.textContent = prije
      nadji('javi').textContent = ''
    }, 2500)
  }
  nadji('kopiraj').addEventListener('click', (e) => kopiraj(e.currentTarget as HTMLElement, t.kopirano))
  // Viber ne otvara gotovu poruku na svakom uređaju, pa se sažetak uvijek i kopira
  nadji('viber').addEventListener('click', (e) => kopiraj(e.currentTarget as HTMLElement, t.kopiranZaViber))
}
