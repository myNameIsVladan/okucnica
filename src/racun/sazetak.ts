import { DIJELOVI } from '../podaci/boje'
import type { Izbori, Kartica, PunaKuca } from '../podaci/tipovi'
import { adresa, type Tekst } from '../tekst'
import { cijena, eur } from './cijena'
import { upisi } from './link'

export interface Red {
  /** Izbor na koji se red odnosi; po njemu stranica upita nalazi sličicu. */
  kljuc?: keyof Izbori
  naziv: string
  vrijednost: string
}
export interface Sazetak {
  naslov: string
  redovi: Red[]
  novac: Red[]
  /** Isti sadržaj kao običan tekst, za mejl, WhatsApp i Viber. */
  tekst: string
}

/** Jedan sažetak za stranicu, mejl i poruke. Kartica bez pune stranice nema izbore. */
export function sazetak(
  k: Kartica,
  kuca: PunaKuca | undefined,
  izbori: Izbori | null,
  t: Tekst,
  sajt: string,
): Sazetak {
  const redovi: Red[] = []
  const novac: Red[] = []
  let link = sajt + adresa(t.jezik, '/kuce')
  if (kuca && izbori) {
    const c = cijena(kuca, izbori)
    redovi.push({ kljuc: 'mjesto', naziv: t.mjesto.naziv, vrijednost: t.mjesto.stavke[izbori.mjesto] })
    for (const dio of DIJELOVI)
      redovi.push({ kljuc: dio, naziv: t.dio[dio].naziv, vrijednost: t.dio[dio].stavke[izbori[dio]] })
    redovi.push({ kljuc: 'stil', naziv: t.upit.enterijer, vrijednost: t.stil[izbori.stil] })
    novac.push({ naziv: t.paket[c.paket].ime, vrijednost: eur(c.osnova, t.jezik) })
    for (const d of c.doplate)
      novac.push({
        naziv: `${t.dio[d.dio].naziv}: ${t.dio[d.dio].stavke[d.boja].toLowerCase()}`,
        vrijednost: `+${eur(d.iznos, t.jezik)}`,
      })
    novac.push({ naziv: t.upit.okvirno, vrijednost: eur(c.ukupno, t.jezik) })
    link += `/${k.oznaka}${upisi(izbori, kuca)}`
  } else {
    redovi.push(
      { naziv: t.upit.povrsina, vrijednost: `${k.m2} m²` },
      { naziv: t.upit.tip, vrijednost: t.tip[k.tip] },
      { naziv: t.upit.sobe, vrijednost: String(k.sobe) },
    )
    novac.push({ naziv: t.upit.cijenaOd, vrijednost: eur(k.cijenaOd, t.jezik) })
  }
  const naslov = t.upit.kuca.replace('{kuca}', k.ime)
  const tekst = [naslov, ...[...redovi, ...novac].map((r) => `${r.naziv}: ${r.vrijednost}`), link].join('\n')
  return { naslov, redovi, novac, tekst }
}
