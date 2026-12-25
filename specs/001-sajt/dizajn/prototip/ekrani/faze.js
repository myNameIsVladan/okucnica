// faze gradnje: isti kadar, skrol gradi kuću; bez kretanja su iste slike u nizu
import { FAZE, DIJELOVI } from './podaci.js'
const S = document.querySelector('#faze'), MIRNO = matchMedia('(prefers-reduced-motion: reduce)').matches, put = (f) => f.slika ? `../zajednicko/slike/${f.slika}.webp` : '../proba/slike/ravnica.webp'
const podaci = (f) => `<div><dt>Traje</dt><dd>${f.traje}</dd></div><div><dt>Radi</dt><dd>${f.radi}</dd></div><div><dt>Obezbjeđuješ ti</dt><dd>${f.ti}</dd></div>`
if (MIRNO) S.innerHTML = `<h2 class="mirno-naslov">Faze gradnje</h2>` + FAZE.map((f) => `<article class="mirno"><img src="${put(f)}" alt="${f.ime}" loading="lazy"><h3>${f.ime}</h3><p>${f.opis}</p><dl>${podaci(f)}</dl></article>`).join('')
else {
  S.style.height = `${FAZE.length * 75 + 25}svh`
  let n0 = 0; const red = DIJELOVI.map(([ime, traje, n]) => { const o = n0; n0 += n; return `<div style="flex:${n}"><p><b>${ime}</b> <span>${traje}</span></p><ol start="${o + 1}">${FAZE.slice(o, n0).map((f) => `<li><button type="button"><i></i><span>${f.ime}</span></button></li>`).join('')}</ol></div>` }).join('')
  S.innerHTML = `<div class="gradnja"><div class="tekst"><h2 id="fime"></h2><p id="fopis"></p></div><div class="slojevi">${FAZE.map((f) => `<img src="${put(f)}" alt="" loading="lazy">`).join('')}</div>
    <div class="fdok"><dl id="fpod"></dl><div class="dijelovi">${red}</div></div></div>`
  const slike = [...S.querySelectorAll('img')], dug = [...S.querySelectorAll('ol button')]; let sad = -1
  const mjeri = () => {
    const r = S.getBoundingClientRect(), t = Math.max(0, Math.min(.9999, -r.top / (r.height - innerHeight))) * FAZE.length, n = Math.floor(t)
    // zadnjih 35% svake faze pretapa se u sljedeću
    slike.forEach((s, i) => { s.style.opacity = i === 0 ? 1 : Math.max(0, Math.min(1, (t - i + .35) / .35)) })
    dug.forEach((b, i) => b.style.setProperty('--p', Math.max(0, Math.min(1, t - i))))
    if (n !== sad) { sad = n; const f = FAZE[n]; S.querySelector('#fime').textContent = f.ime; S.querySelector('#fopis').textContent = f.opis; S.querySelector('#fpod').innerHTML = podaci(f); dug.forEach((b, i) => b.setAttribute('aria-current', i === n ? 'step' : 'false')); S.querySelectorAll('.dijelovi>div').forEach((d) => d.classList.toggle('sada', d.contains(dug[n]))) }
  }
  addEventListener('scroll', mjeri, { passive: true }); addEventListener('resize', mjeri); mjeri()
  dug.forEach((b, i) => { b.onclick = () => scrollTo({ top: S.offsetTop + (S.offsetHeight - innerHeight) * (i + .3) / FAZE.length, behavior: 'smooth' }) })
}
