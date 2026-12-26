/** Spisak listova prati skrol, a dodir na list ga otvara preko cijelog ekrana sa uvećanjem. */
export function pokreniNacrt() {
  const listovi = [...document.querySelectorAll<HTMLElement>('.list')]
  const veze = new Map(
    [...document.querySelectorAll<HTMLAnchorElement>('.spisak-listova a')].map((a) => [a.hash.slice(1), a]),
  )
  const oznaci = new IntersectionObserver(
    (u) => {
      for (const x of u) {
        if (!x.isIntersecting) continue
        for (const [id, a] of veze)
          if (id === x.target.id) a.setAttribute('aria-current', 'true')
          else a.removeAttribute('aria-current')
      }
    },
    { rootMargin: '-35% 0px -60% 0px' },
  )
  for (const l of listovi) oznaci.observe(l)

  const prozor = document.querySelector('#pregled') as HTMLDialogElement
  const platno = prozor.querySelector('.platno') as HTMLElement
  const papir = platno.firstElementChild as HTMLElement
  const ime = prozor.querySelector('#pregled-ime') as HTMLElement
  const dugme = (r: string) => prozor.querySelector(`[data-radnja=${r}]`) as HTMLButtonElement
  let redni = 0
  let osnovna = 0
  let puta = 1

  /** Mijenja uvećanje tako da tačka (x, y) na platnu ostane na mjestu. */
  const uvecaj = (novo: number, x = platno.clientWidth / 2, y = platno.clientHeight / 2) => {
    const n = Math.min(10, Math.max(1, novo))
    const r = papir.getBoundingClientRect()
    const p = platno.getBoundingClientRect()
    const [u, v] = [(p.left + x - r.left) / r.width, (p.top + y - r.top) / r.height]
    puta = n
    papir.style.width = `${osnovna * n}px`
    const q = papir.getBoundingClientRect()
    platno.scrollLeft += q.left + u * q.width - (p.left + x)
    platno.scrollTop += q.top + v * q.height - (p.top + y)
    dugme('manje').disabled = n <= 1
    dugme('vise').disabled = n >= 10
  }
  const uklopi = () => {
    const vb = (papir.querySelector('svg') as SVGSVGElement).viewBox.baseVal
    osnovna = Math.min(platno.clientWidth - 16, ((platno.clientHeight - 16) * vb.width) / vb.height)
    puta = 1
    papir.style.width = `${osnovna}px`
    uvecaj(1)
  }
  const pokazi = (i: number) => {
    redni = i
    const l = listovi[i]
    papir.replaceChildren((l.querySelector('svg') as SVGSVGElement).cloneNode(true))
    ime.textContent = `${i + 1}/${listovi.length}  ${l.querySelector('figcaption')?.firstChild?.textContent?.trim() ?? ''}`
    dugme('prije').disabled = i === 0
    dugme('poslije').disabled = i === listovi.length - 1
    uklopi()
  }
  for (const [i, l] of listovi.entries())
    l.querySelector('.papir')?.addEventListener('click', () => {
      prozor.showModal()
      document.documentElement.style.overflow = 'hidden'
      pokazi(i)
    })
  prozor.addEventListener('close', () => {
    document.documentElement.style.overflow = ''
    papir.replaceChildren()
    listovi[redni].scrollIntoView({ block: 'center' })
    listovi[redni].querySelector<HTMLElement>('.papir')?.focus({ preventScroll: true })
  })
  const radnje: Record<string, () => void> = {
    prije: () => redni > 0 && pokazi(redni - 1),
    poslije: () => redni < listovi.length - 1 && pokazi(redni + 1),
    manje: () => uvecaj(puta / 1.6),
    vise: () => uvecaj(puta * 1.6),
    zatvori: () => prozor.close(),
  }
  prozor.addEventListener('click', (d) => {
    const r = (d.target as Element).closest<HTMLElement>('[data-radnja]')?.dataset.radnja
    if (r) radnje[r]()
  })
  prozor.addEventListener('keydown', (d) => {
    if (d.key === '+' || d.key === '=') radnje.vise()
    if (d.key === '-') radnje.manje()
    if (puta === 1 && d.key === 'ArrowRight') radnje.poslije()
    if (puta === 1 && d.key === 'ArrowLeft') radnje.prije()
  })
  addEventListener('resize', () => prozor.open && uklopi())

  const mjesto = (x: number, y: number) => {
    const p = platno.getBoundingClientRect()
    return [x - p.left, y - p.top] as const
  }
  platno.addEventListener(
    'wheel',
    (d) => {
      d.preventDefault()
      uvecaj(puta * Math.exp(-d.deltaY * 0.0016), ...mjesto(d.clientX, d.clientY))
    },
    { passive: false },
  )
  platno.addEventListener('dblclick', (d) => uvecaj(puta > 1.5 ? 1 : 3, ...mjesto(d.clientX, d.clientY)))

  // miš vuče list; na telefonu jedan prst pomjera sam pregledač, a dva prsta uvećavaju
  platno.addEventListener('pointerdown', (d) => {
    if (d.pointerType !== 'mouse' || d.button) return
    platno.setPointerCapture(d.pointerId)
    platno.classList.add('vuce')
  })
  platno.addEventListener('pointermove', (d) => {
    if (!platno.classList.contains('vuce')) return
    platno.scrollLeft -= d.movementX
    platno.scrollTop -= d.movementY
  })
  for (const v of ['pointerup', 'pointercancel']) platno.addEventListener(v, () => platno.classList.remove('vuce'))
  let razmak = 0
  const dva = (d: TouchEvent) => {
    const [a, b] = [d.touches[0], d.touches[1]]
    return {
      r: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY),
      m: mjesto((a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2),
    }
  }
  platno.addEventListener(
    'touchstart',
    (d) => {
      if (d.touches.length === 2) razmak = dva(d).r
    },
    { passive: true },
  )
  platno.addEventListener(
    'touchmove',
    (d) => {
      if (d.touches.length !== 2) return
      d.preventDefault()
      const { r, m } = dva(d)
      uvecaj((puta * r) / razmak, ...m)
      razmak = r
    },
    { passive: false },
  )
}
