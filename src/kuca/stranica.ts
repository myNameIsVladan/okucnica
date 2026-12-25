import { KUCE } from '../podaci/kuce'
import { napraviIzbore } from './izbori'
import { pokreniPrviEkran } from './prvi-ekran'

/** Pokreće prvi ekran kuće upisane na stranici (data-kuca). */
export function pokreniKucu() {
  const kuca = KUCE[document.body.dataset.kuca ?? '']
  if (!kuca) throw new Error('Stranica nema izabranu kuću')
  const izbori = napraviIzbore(kuca)
  return { kuca, izbori, ...pokreniPrviEkran(kuca, izbori) }
}
