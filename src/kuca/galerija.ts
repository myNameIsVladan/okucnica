import type { PunaKuca, Stil } from '../podaci/tipovi'
import { popuni, tekstStranice } from '../tekst'
import type { StanjeIzbora } from './izbori'
import { MIRNO } from './kretanje'
import { slikaPuta } from './slike'

/** Stara slika ostaje preko nove dok nova ne stigne, pa izblijedi; nema praznog kadra. */
export async function zamijeni(
  img: HTMLImageElement,
  nova: { src: string; srcset: string; uspravna?: string | null },
  alt: string,
) {
  if (img.getAttribute('src') === nova.src) return
  const stara = !MIRNO && img.complete && img.naturalWidth ? (img.cloneNode() as HTMLImageElement) : null
  const slika = img.closest('picture')
  const mjesto = slika ?? img
  for (const s of mjesto.parentElement?.querySelectorAll('.prethodna') ?? []) s.remove()
  if (stara) {
    stara.alt = ''
    stara.srcset = ''
    stara.src = img.currentSrc
    stara.classList.add('prethodna')
    mjesto.after(stara)
  }
  const izvor = slika?.querySelector('source')
  if (izvor && nova.uspravna) izvor.srcset = nova.uspravna
  img.srcset = nova.srcset
  img.src = nova.src
  img.alt = alt
  if (!stara) return
  await img.decode().catch(() => {})
  await stara.animate({ opacity: [1, 0] }, { duration: 280, easing: 'ease-out' }).finished.catch(() => {})
  stara.remove()
}

/** Dugmad za stil enterijera i slike koje ih prate. */
export function pratiStil(kuca: PunaKuca, izbori: StanjeIzbora, dio: HTMLElement) {
  const t = tekstStranice()
  const dugmad = dio.querySelectorAll<HTMLButtonElement>('[data-stil]')
  const slike = dio.querySelectorAll<HTMLElement>('[data-mjesto-slike]')
  for (const d of dugmad) d.addEventListener('click', () => izbori.postavi('stil', d.dataset.stil as Stil))
  izbori.prati(({ stil }, promijenjeno) => {
    if (promijenjeno && promijenjeno !== 'stil') return
    for (const d of dugmad) d.setAttribute('aria-pressed', String(d.dataset.stil === stil))
    for (const o of slike) {
      const mjesto = o.dataset.mjestoSlike ?? ''
      const opis = popuni(t.osnova.slikaSobe, { soba: t.obilazak.mjesta[mjesto], stil: t.stil[stil] })
      const nova = slikaPuta(kuca, mjesto, stil)
      const okvir = o.querySelector<HTMLElement>('.okvir') ?? o
      okvir.style.backgroundImage = nova.naznaka
      zamijeni(o.querySelector('img') as HTMLImageElement, nova, opis)
    }
  })
}
