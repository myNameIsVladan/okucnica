import { z } from 'zod'
import { BOJE, MJESTA, PAKETI } from '../podaci/boje'
import { kartica } from '../podaci/kartice'
import { KUCE } from '../podaci/kuce'
import type { Dio } from '../podaci/tipovi'
import { type Polje, PRAVILA } from './polja'

const polje = (ime: Polje) =>
  z.string().superRefine((v, c) => {
    const greska = PRAVILA[ime](v)
    if (greska) c.addIssue({ code: 'custom', message: greska })
  })
const boja = (dio: Dio) => z.string().refine((b) => Object.hasOwn(BOJE[dio], b), 'nepoznato')

const izbori = z.strictObject({
  mjesto: z.enum(MJESTA),
  fasada: boja('fasada'),
  obloga: boja('obloga'),
  krov: boja('krov'),
  stolarija: boja('stolarija'),
  paket: z.enum(PAKETI),
  stil: z.enum(['hrast', 'orah', 'gradski']),
})

/** Ugovor je u specs/001-sajt/ugovori/upit.md. Iznos se namjerno ne prima: računa ga server. */
export const upit = z
  .object({
    kuca: z.string().refine((o) => kartica(o) !== undefined, 'nepoznato'),
    izbori: izbori.nullish(),
    ime: polje('ime'),
    kontakt: polje('kontakt'),
    mjestoGradnje: polje('mjestoGradnje'),
    poruka: polje('poruka').default(''),
    jezik: z.enum(['me', 'en']).default('me'),
  })
  .superRefine((u, c) => {
    const puna = KUCE[u.kuca]
    if (Boolean(puna) !== Boolean(u.izbori) || (puna && u.izbori && !puna.stilovi.includes(u.izbori.stil)))
      c.addIssue({ code: 'custom', path: ['izbori'], message: 'nepoznato' })
  })
export type Upit = z.infer<typeof upit>

/** Prva greška za svako polje. */
export function greske(e: z.ZodError): Record<string, string> {
  const g: Record<string, string> = {}
  for (const i of e.issues) {
    const polje = String(i.path[0] ?? 'upit')
    g[polje] ??= i.code === 'custom' ? i.message : 'fali'
  }
  return g
}
