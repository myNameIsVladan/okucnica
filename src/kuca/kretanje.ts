export const MIRNO = matchMedia('(prefers-reduced-motion: reduce)').matches

export const blago = (x: number) => x * x * (3 - 2 * x)

/** Pušta jednu animaciju u isto vrijeme; nova prekida staru. Vraća false ako je prekinuta. */
export function animator() {
  let redni = 0
  return {
    prekini: () => {
      redni++
    },
    kreni: (trajanje: number, korak: (x: number) => void) =>
      new Promise<boolean>((gotovo) => {
        const moj = ++redni
        const pocetak = performance.now()
        const kadar = (sad: number) => {
          if (moj !== redni) return gotovo(false)
          const x = MIRNO ? 1 : Math.min(1, Math.max(0, (sad - pocetak) / trajanje))
          korak(blago(x))
          if (x < 1) requestAnimationFrame(kadar)
          else gotovo(true)
        }
        kadar(pocetak)
      }),
  }
}
