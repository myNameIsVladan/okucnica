import './okvir.js'
import { KUCE, eur, uzorak } from './podaci.js'
// nazivi i doplate su isti kao u kuca.js, bez učitavanja 3D-a na ovoj stranici
const N = { fasada: ['Fasada', { bijela: 'Bijela', pijesak: 'Pijesak', siva: 'Siva', terakota: 'Terakota', maslina: 'Maslina', grafit: 'Grafit' }, { grafit: 400 }], obloga: ['Drvo', { hrast: 'Hrast', orah: 'Orah', siva: 'Sivo drvo', crna: 'Crno drvo' }, { orah: 900, siva: 600, crna: 700 }], krov: ['Krov', { antracit: 'Antracit', crvena: 'Crvena', smedja: 'Smeđa', siva: 'Siva' }, {}], stolarija: ['Prozori i garaža', { antracit: 'Antracit', bijela: 'Bijela', orah: 'Orah' }, { orah: 1400 }] }
const M = { ravnica: 'U ravnici', more: 'Uz more', planina: 'Na planini', vece: 'U ravnici, uveče' }, ST = { hrast: 'Hrast i lan', orah: 'Orah i kamen', gradski: 'Gradski' }
const $ = (s) => document.querySelector(s), q = new URLSearchParams(location.search), u = (o, k, d) => o[q.get(k)] ? q.get(k) : d
const kuca = KUCE.find((k) => k.ime === q.get('kuca')) || KUCE[0], mj = u(M, 'mjesto', 'ravnica'); let red, novac = []
if (kuca.vrsta) {
  const siva = q.get('paket') === 'siva'; const osn = siva ? 54000 : 78000, dop = []; let c = osn
  red = [['Naselje', M[mj], `../proba/slike/${mj}.webp`]]; for (const [k, [n, o, d]] of Object.entries(N)) { const v = u(o, k, Object.keys(o)[0]); const x = !siva || k === 'stolarija' ? d[v] || 0 : 0; if (x) { c += x; dop.push([`${n}: ${o[v].toLowerCase()}`, '+' + eur(x)]) } red.push([n, o[v], uzorak(k, v)]) }
  const s = u(ST, 'stil', 'hrast'); red.push(['Enterijer', ST[s], `../proba/slike/stil-${s}.webp`]); novac = [[siva ? 'Siva faza' : 'Ključ u ruke', eur(osn)], ...dop, ['Okvirno, primjer', eur(c)]]; $('#sslika').src = `../proba/slike/${mj}.webp`
  try { const [k, s] = JSON.parse(sessionStorage.getItem('slika')); if (s && k === [mj, ...Object.entries(N).map(([n, [, o]]) => u(o, n, Object.keys(o)[0]))].join()) $('#sslika').src = s } catch {}
  document.body.dataset.mjesto = mj
} else { red = [['Površina', `${kuca.m2} m²`], ['Tip', kuca.tip === 'potkrovlje' ? 'sa potkrovljem' : kuca.tip]]; novac = [['Cijena od, primjer', eur(kuca.cijena)]]; $('#sslika').remove(); $('[data-prenesi]').textContent = 'Izaberi drugu kuću'; $('[data-prenesi]').href = 'ponuda.html' }
$('#ns').textContent = kuca.ime; const crtaj = (l) => l.map(([a, b, slika]) => { const d = document.createElement('div'), t = document.createElement('dt'), v = document.createElement('dd'); t.textContent = a; v.textContent = b; if (slika) { const i = new Image(); i.src = slika; i.alt = ''; d.append(i) } d.append(t, v); return d })
$('#stavke').replaceChildren(...crtaj(red)); $('#novac').replaceChildren(...crtaj(novac))
if (kuca.vrsta) $('[data-prenesi]').href = 'kuca.html' + location.search
const tekst = () => `Kuća ${kuca.ime}\n` + [...red, ...novac].map((r) => r.slice(0, 2).join(': ')).join('\n')
const F = $('#obrazac'), PR = { ime: (v) => v.trim().length > 1 ? '' : 'Upiši ime, da znamo kome odgovaramo.', kontakt: (v) => /^\S+@\S+\.\S+$/.test(v.trim()) || v.replace(/\D/g, '').length >= 8 ? '' : 'Upiši telefon sa pozivnim brojem ili ispravan mejl.', mjesto: (v) => v.trim() ? '' : 'Upiši grad ili selo u kojem gradiš.' }
const provjeri = (n) => { const e = F.elements[n], g = PR[n](e.value); $(`#${n}-g`).textContent = g; e.setAttribute('aria-invalid', !!g); return !g }
for (const n in PR) { F.elements[n].addEventListener('blur', (e) => { if (e.target.value) provjeri(n) }); F.elements[n].addEventListener('input', (e) => { if (e.target.getAttribute('aria-invalid') === 'true') provjeri(n) }) }
// prototip ne šalje ništa; ?stanje=nije pokazuje kako izgleda neuspjelo slanje
F.addEventListener('submit', async (e) => {
  e.preventDefault(); $('#opsta').textContent = ''; const lose = Object.keys(PR).filter((n) => !provjeri(n)); if (lose.length) return F.elements[lose[0]].focus()
  const d = $('#posalji'); d.disabled = true; d.textContent = 'Šaljem…'; await new Promise((r) => setTimeout(r, 1100)); d.disabled = false; d.textContent = 'Pošalji upit'
  if (q.get('stanje') === 'nije') { $('#opsta').textContent = 'Upit nije poslat jer veza ne radi. Podaci su sačuvani na stranici: pokušaj ponovo ili pošalji sažetak porukom.'; return }
  $('#hvala').textContent = `Hvala, ${F.elements.ime.value.trim().split(' ')[0]}. Javljamo se na ${F.elements.kontakt.value.trim()}.`; F.hidden = true; $('#poslato').hidden = false; $('#poslato').focus()
})
const kop = async (b, ok) => { const t = b.textContent; try { await navigator.clipboard.writeText(tekst()); b.textContent = ok } catch { b.textContent = 'Nije uspjelo' } setTimeout(() => { b.textContent = t }, 2000) }
$('#kopiraj2').onclick = (e) => kop(e.currentTarget, 'Kopirano'); $('#wa').onclick = (e) => kop(e.currentTarget, 'Sažetak je kopiran'); $('#vb').onclick = (e) => kop(e.currentTarget, 'Sažetak je kopiran')
