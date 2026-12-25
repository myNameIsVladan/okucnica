import { st, I, PAKET, postavi, cijena, eur, grupa, kreniSve } from './zajednicko/kuca.js'
const $ = (s) => document.querySelector(s), CETIRI = ['fasada', 'obloga', 'krov', 'stolarija']
grupa('mjesto', $('#mjesta'), (b, v) => { b.textContent = v })
;[...CETIRI, 'paket'].forEach((k, i) => {
  const paket = k === 'paket', ime = paket ? 'Paket' : I[k].naziv
  const d = document.createElement('div'); d.className = 'grupa'; d.innerHTML = paket ? '<p>Paket</p><div class="paket" role="group" aria-label="Paket"></div>' : `<p>${ime}: <b></b></p><div class="boje" role="group" aria-label="${ime}"></div>`; $('#grupe').append(d)
  if (paket) Object.entries(PAKET).forEach(([p, [n]]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.onclick = () => postavi('paket', p); d.querySelector('.paket').append(b); document.addEventListener('kuca', () => b.setAttribute('aria-pressed', st.paket === p)) })
  else grupa(k, d.querySelector('.boje'), (b, v) => { b.style.setProperty('--b', v[1]); b.title = v[0]; b.setAttribute('aria-label', v[0]) })
  if (!paket) document.addEventListener('kuca', () => { d.querySelector('b').textContent = I[k].stavke[st[k]][0] })
  const t = document.createElement('button'); t.type = 'button'; t.textContent = ime.replace(' i garaža', ''); t.onclick = () => { document.querySelectorAll('.grupa').forEach((x) => x.classList.toggle('otvorena', x === d)); document.querySelectorAll('#kartice button').forEach((x) => x.setAttribute('aria-pressed', x === t)) }; $('#kartice').append(t); if (!i) t.click()
})
document.addEventListener('kuca', () => {
  const c = cijena(); document.body.dataset.mjesto = st.mjesto; $('#iznos').textContent = $('#iznos2').textContent = eur(c.ukupno); $('#opis').textContent = 'primjer cijene'
  $('#lista').textContent = `${I.mjesto.stavke[st.mjesto]}. ${CETIRI.map((k) => `${I[k].naziv}: ${I[k].stavke[st[k]][0].toLowerCase()}`).join('. ')}. Paket: ${PAKET[st.paket][0].toLowerCase()}.`
})
const S = { hrast: ['Hrast i lan', 'Hrastove letvice, lan, vuneni tepih'], orah: ['Orah i kamen', 'Tamni orah, kamen, zeleni somot'], gradski: ['Gradski', 'Siva glina, crni detalji, rđa'] }
Object.entries(S).forEach(([k, [n, o]], i) => {
  const a = new Image(); a.loading = 'lazy'; a.src = `proba/slike/stil-${k}.webp`; a.alt = `Dnevna soba, stil ${n}`; if (!i) a.className = 'vidi'; $('#soba').append(a)
  const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<strong>${n}</strong><span>${o}</span>`; b.setAttribute('aria-pressed', !i)
  b.onclick = () => { document.querySelectorAll('#soba img').forEach((x) => x.classList.toggle('vidi', x === a)); document.querySelectorAll('#stilovi button').forEach((x) => x.setAttribute('aria-pressed', x === b)) }; $('#stilovi').append(b)
})
kreniSve()
