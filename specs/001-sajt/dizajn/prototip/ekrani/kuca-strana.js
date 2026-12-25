import './okvir.js'
import { st, cijena } from './prvi.js'
import { I, PAKET, postavi, fotografija } from '../zajednicko/kuca.js'
import { eur, br, uzorak, SOBE, DIO, BRUTO } from './podaci.js'
import { osnova, naSlici } from './osnova3d.js'
const $ = (s) => document.querySelector(s), S = { hrast: 'Hrast i lan', orah: 'Orah i kamen', gradski: 'Gradski' }, MIRNO = matchMedia('(prefers-reduced-motion: reduce)').matches
let stil = new URLSearchParams(location.search).get('stil'); if (!S[stil]) stil = 'hrast'
// mjesta u kući; dok nema videa: isječak iste sobe ili sivi raspored iz modela
const PUT = [['Ulaz', null, 'ulaz'], ['Kuhinja', null, 'kuhinja'], ['Trpeza', [2.1, 0, 62], ''], ['Dnevna soba', [1, 50, 50], ''], ['Terasa', [1.9, 62, 42], '']]
$('#platno').innerHTML = PUT.map(([n, k, t], i) => t ? `<img class="kadar-p" data-i="${i}" data-s="hrast" src="../zajednicko/slike/soba-${t}.webp" alt="${n}, stil Hrast i lan" loading="lazy" style="transform-origin:50% 50%;--z:1">` + ['orah', 'gradski'].map((s) => `<div class="kadar-p ceka" data-i="${i}" data-s="${s}" style="--z:1"><img src="../zajednicko/slike/soba-${t}.webp" alt=""><p>${n} u stilu ${S[s]}: slika se još pravi</p></div>`).join('') : Object.keys(S).map((s) => `<img class="kadar-p" data-i="${i}" data-s="${s}" src="../proba/slike/stil-${s}.webp" alt="${n}, stil ${S[s]}" loading="lazy" style="transform-origin:${k[1]}% ${k[2]}%;--z:${k[0]}">`).join('')).join('')
$('#put').innerHTML = PUT.map(([n], i) => `<li><button type="button" data-i="${i}"><i></i>${n}</button></li>`).join('')
$('#stilovi').innerHTML = Object.entries(S).map(([k, n]) => `<button type="button" data-s="${k}"><span class="cipovi">${[1, 2, 3].map((x) => `<img src="${uzorak('stil', k + x)}" alt="">`).join('')}</span>${n}</button>`).join('')
const P = $('#prolazak'), kad = [...document.querySelectorAll('.kadar-p')], dug = [...document.querySelectorAll('#put button')]; P.style.height = `${PUT.length * 80 + 20}svh`
let zadnji = 0
function mjeri() {
  const r = P.getBoundingClientRect(), t = Math.max(0, Math.min(.9999, -r.top / (r.height - innerHeight))) * PUT.length, n = Math.floor(t); zadnji = n
  kad.forEach((e) => { const i = +e.dataset.i, vidi = i === n && (!e.dataset.s || e.dataset.s === stil); e.classList.toggle('vidi', vidi); if (e.dataset.s && Math.abs(t - i) < 1.2) e.style.transform = `scale(${(+e.style.getPropertyValue('--z') * (1 + (MIRNO ? 0 : .1 * Math.max(0, Math.min(1, t - i))))).toFixed(4)})` })
  dug.forEach((b, i) => { b.setAttribute('aria-current', i === n ? 'step' : 'false'); b.style.setProperty('--p', Math.max(0, Math.min(1, t - i))) })
}
dug.forEach((b, i) => { b.onclick = () => scrollTo({ top: P.getBoundingClientRect().top + scrollY + (P.offsetHeight - innerHeight) * (i + .15) / PUT.length, behavior: MIRNO ? 'auto' : 'smooth' }) })
const biraj = (s) => { stil = s; const p = new URLSearchParams(location.search); p.set('stil', s); history.replaceState(null, '', '?' + p + location.hash); document.querySelectorAll('#stilovi button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.s === s)); mjeri(); ostale(); prikazi(soba); document.dispatchEvent(new CustomEvent('kuca')) }
document.querySelectorAll('#stilovi button').forEach((b) => { b.onclick = () => biraj(b.dataset.s) })
addEventListener('scroll', mjeri, { passive: true }); addEventListener('resize', mjeri)
// ostale sobe: probne slike postoje u stilu Hrast i lan
const ostale = () => { $('#ostale').innerHTML = SOBE.filter((o) => /Spavaća|Kupatilo/.test(o.ime)).map((o) => `<figure>${stil === 'hrast' ? `<img src="../zajednicko/slike/${o.slika}.webp" alt="" loading="lazy">` : `<div>Fotografija u stilu ${S[stil]}</div>`}<figcaption>${o.ime}</figcaption></figure>`).join('') }

// ---------- osnova: izabrana soba ----------
let soba = SOBE[2]
const isjecak = (o) => { const [a, b, c, d] = naSlici(o), w = Math.min(1, Math.max(c - a, (d - b) * 1.5) * 1.08), h = w / 1.5, x = Math.max(0, Math.min(1 - w, (a + c - w) / 2)), y = Math.max(0, Math.min(1 - h, (b + d - h) / 2)); return `<div class="slika" role="img" aria-label="${o.ime} na osnovi" style="background-image:url(../zajednicko/slike/maketa.webp);background-size:${100 / w}% auto;background-position:${100 * x / (1 - w || 1)}% ${100 * y / (1 - h || 1)}%"></div>` }
const PROLAZ = { Ulaz: 0, Kuhinja: 1, 'Dnevna soba i trpeza': 3, Terasa: 4 }
function prikazi(o) {
  soba = o; const sl = o.slika === 'dnevna' ? `../proba/slike/stil-${stil}.webp` : o.slika && `../zajednicko/slike/${o.slika}.webp`, n = PROLAZ[o.ime]
  $('#soba').innerHTML = `${sl ? `<img class="slika" src="${sl}" alt="${o.ime}">` : isjecak(o)}<p class="ime"><b>${o.ime}</b><span>${br(o.m2)} m²</span></p><p>${o.opis}${n === undefined ? '' : ` <button type="button" class="veza">Prođi kroz kuću</button>`}</p>`
  const b = $('#soba button'); if (b) b.onclick = () => dug[n].click()
  document.querySelectorAll('#povrsine button').forEach((x) => x.setAttribute('aria-pressed', x.dataset.ime === o.ime))
}
const zbir = (l) => l.reduce((a, o) => a + o.m2, 0), izaberi = await osnova($('#tlocrt'), prikazi)
$('#povrsine').innerHTML = Object.entries(DIO).map(([k, [ime]]) => { const l = SOBE.filter((o) => o.dio === k); return `<div><p><b>${ime}</b><b>${br(zbir(l))} m²</b></p>${l.map((o) => `<button type="button" data-ime="${o.ime}"><span>${o.ime}</span><span>${br(o.m2)}</span></button>`).join('')}</div>` }).join('') + `<p class="ukupno"><span>Zidovi</span><span>${br(BRUTO - zbir(SOBE))} m²</span></p><p class="ukupno"><b>Ukupno</b><b>${br(BRUTO)} m²</b></p>`
document.querySelectorAll('#povrsine button').forEach((b) => { b.onclick = () => izaberi(SOBE.find((o) => o.ime === b.dataset.ime), true) })
izaberi(soba)

// ---------- šta ulazi u cijenu: ista kuća u dva paketa ----------
const KVACICA = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>', razlika = PAKET.kljuc[1] - PAKET.siva[1]
$('#ponude').innerHTML = [['siva', '../zajednicko/slike/faza-6-krov.webp', 'Zatvorena kuća. Unutra radiš svojim tempom.', '', ['Projekat kuće', 'Zidovi, krov, crijep i oluci', 'Prozori i ulazna vrata', 'Montaža na tvom placu']], ['kljuc', '../proba/slike/ravnica.webp', 'Useljiva kuća, u bojama koje izabereš.', `Sve iz sive faze, i za ${eur(razlika)} više:`, ['Fasada i drvena obloga', 'Struja, voda i grijanje', 'Podovi, kupatilo i sobna vrata']]]
  .map(([k, sl, opis, jos, l]) => `<article data-p="${k}"><img src="${sl}" alt="${k === 'siva' ? 'Lipa pod krovom, sa prozorima, bez fasade' : 'Završena Lipa sa fasadom i dvorištem'}" loading="lazy"><div class="gl"><h3>${PAKET[k][0]}</h3><b>${eur(PAKET[k][1])}</b></div><p>${opis}</p>${jos ? `<p class="jos">${jos}</p>` : ''}<ul>${l.map((x) => `<li>${KVACICA}${x}</li>`).join('')}</ul><p class="doplata" hidden></p><button type="button" class="dugme"></button></article>`).join('')
document.querySelectorAll('#ponude article').forEach((a) => { a.querySelector('button').onclick = () => postavi('paket', a.dataset.p) })
// završena kuća na slici nosi izabrane boje; crta se tek kad se dio vidi
let uBoji = 'bijela,hrast,antracit,antracit', vidiSe = false
const oboji = async () => { const n = ['fasada', 'obloga', 'krov', 'stolarija'].map((k) => st[k]).join(); if (!vidiSe || n === uBoji) return; uBoji = n; for (const [p, mj] of [['kljuc', 'ravnica'], ['siva', 'siva']]) { const u = await fotografija(mj).catch(() => ''); if (u) $(`#ponude [data-p=${p}] img`).src = u } }
new IntersectionObserver((e) => { vidiSe = e[0].isIntersecting; oboji() }).observe($('#ponude'))
document.addEventListener('kuca', () => {
  document.querySelectorAll('#ponude article').forEach((t) => { const da = t.dataset.p === st.paket, b = t.querySelector('button'); t.classList.toggle('moj', da); b.textContent = da ? 'Izabrano' : `Izaberi: ${PAKET[t.dataset.p][0].toLowerCase()}`; b.setAttribute('aria-pressed', da)
    const c = cijena(t.dataset.p), d = t.querySelector('.doplata'); d.hidden = !c.stavke.length; d.innerHTML = c.stavke.map(([n, x]) => `<span><span>${n}</span><span>+${eur(x)}</span></span>`).join('') + `<span><b>Sa tvojim izborom</b><b>${eur(c.ukupno)}</b></span>` })
  oboji()
  $('#zbir').innerHTML = ['fasada', 'obloga', 'krov', 'stolarija'].map((k) => `<figure><img src="${uzorak(k, st[k])}" alt=""><figcaption><span>${I[k].naziv}</span>${I[k].stavke[st[k]][0]}</figcaption></figure>`).join('') + `<figure><img src="../proba/slike/stil-${stil}.webp" alt=""><figcaption><span>Enterijer</span>${S[stil]}</figcaption></figure>`
  $('#ukupno').innerHTML = `<b>${eur(cijena().ukupno)}</b> ${PAKET[st.paket][0].toLowerCase()}, primjer cijene`
})
biraj(stil)
