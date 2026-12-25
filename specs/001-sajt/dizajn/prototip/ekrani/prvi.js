// prvi ekran kuće: isti na početnoj i na stranici Lipe
import { eur, uzorak } from './podaci.js'
const $ = (s) => document.querySelector(s), CETIRI = ['fasada', 'obloga', 'krov', 'stolarija']
$('#kuca').innerHTML = `
  <div class="naslov"><h1>Lipa</h1><p>Prizemna montažna kuća sa garažom, 130&nbsp;m². Postavi je u svoj kraj i izaberi boje.</p></div>
  <div class="kadar">
    <div class="pozornica" id="pozornica"><canvas id="model" aria-label="3D model kuće Lipa, prevuci za okretanje"></canvas><img id="rezerva" alt="Kuća Lipa u naselju" src="../proba/slike/ravnica.webp"><canvas id="foto" aria-hidden="true"></canvas></div>
    <div class="mjesta" id="mjesta" role="group" aria-label="Naselje"></div>
    <p class="savjet">Prevuci kuću da je okreneš</p>
    <button class="nazad" id="nazad" type="button" hidden>Vrati na fotografiju</button>
    <p class="greska" role="status">3D prikaz nije dostupan, boje i naselja rade.</p>
  </div>
  <div class="dok">
    <div class="biranje"><div class="vrste" id="vrste" role="group" aria-label="Šta mijenjaš"></div><div id="uzorci"></div></div>
    <div class="paketi" id="paketi" role="group" aria-label="Paket"></div>
    <div class="cijena"><p><b id="iznos"></b><span id="uz"></span></p><a class="dugme" id="dalje" href="#">${$('#kuca').dataset.dugme}</a></div>
  </div>`
const { st, I, PAKET, DOPLATA, postavi, cijena, grupa, fotografija, kreniSve } = await import('../zajednicko/kuca.js')
grupa('mjesto', $('#mjesta'), (b, v) => { b.textContent = v })
// svaka vrsta: šta je izabrano i svi uzorci sa nazivom i doplatom
for (const [i, k] of CETIRI.entries()) {
  const t = document.createElement('button'), g = document.createElement('div'), ime = I[k].naziv; t.type = 'button'; g.className = 'uzorci'; g.setAttribute('role', 'group'); g.setAttribute('aria-label', ime)
  t.innerHTML = `<img alt=""><span>${ime.replace(' i garaža', '<i> i garaža</i>')}</span><b></b>`; $('#vrste').append(t); $('#uzorci').append(g)
  grupa(k, g, (b, v) => { const n = DOPLATA[k]?.[b.dataset.v]; b.innerHTML = `<img src="${uzorak(k, b.dataset.v)}" alt=""><span>${v[0]}</span><small>${n ? '+' + eur(n) : ''}</small>` })
  t.onclick = () => [...$('#vrste').children].forEach((x, n) => { x.setAttribute('aria-pressed', x === t); $('#uzorci').children[n].hidden = x !== t })
  document.addEventListener('kuca', () => { t.querySelector('img').src = uzorak(k, st[k]); t.querySelector('b').textContent = I[k].stavke[st[k]][0] }); t.setAttribute('aria-pressed', !i); g.hidden = i > 0
}
const OPIS = { kljuc: 'Useljiva kuća, bez temelja i kuhinje.', siva: 'Zatvorena kuća. Fasadu i unutrašnjost radiš poslije.' }
$('#paketi').innerHTML = Object.entries(PAKET).map(([p, [n, c]]) => `<button type="button" data-p="${p}"><span>${n}</span><b>${eur(c)}</b></button>`).join('') + '<p id="popis"></p>'
$('#paketi').querySelectorAll('button').forEach((b) => { b.onclick = () => postavi('paket', b.dataset.p) })
document.addEventListener('kuca', () => {
  document.body.dataset.mjesto = st.mjesto; const c = cijena(), d = c.ukupno - c.osnova[1]
  $('#iznos').textContent = eur(c.ukupno); $('#uz').textContent = d ? `primjer, sa doplatom ${eur(d)}` : 'primjer cijene'; $('#popis').textContent = OPIS[st.paket]
  $('#paketi').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.p === st.paket))
  document.querySelectorAll('[data-prenesi]').forEach((a) => { a.href = a.dataset.prenesi + location.search }); $('#dalje').href = $('#kuca').dataset.cilj + location.search
})
// uz upit ide i slika kuće u izabranim bojama
document.addEventListener('click', async (e) => {
  const a = e.target.closest('a[href^="upit.html"]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return
  e.preventDefault(); try { sessionStorage.setItem('slika', JSON.stringify([['mjesto', ...CETIRI].map((k) => st[k]).join(), await fotografija()])) } catch {} location.href = a.href
})
kreniSve()
export { st, cijena }
