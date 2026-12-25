import { st, I, PAKET, postavi, cijena, eur, grupa, kreniSve } from './zajednicko/kuca.js'
const $ = (s) => document.querySelector(s), CETIRI = ['fasada', 'obloga', 'krov', 'stolarija'], kor = document.documentElement.style
// slovo koje se čita na boji: tamno ili bijelo, šta ima veći kontrast
const sv = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4).reduce((a, c, i) => a + c * [.2126, .7152, .0722][i], 0)
const slovo = (h) => { const L = sv(h); return (L + .05) / (sv('#16181b') + .05) > 1.05 / (L + .05) ? '#16181b' : '#ffffff' }
grupa('mjesto', $('#mjesta'), (b, v) => { b.textContent = v })
CETIRI.forEach((k) => {
  const d = document.createElement('div'); d.className = 'grupa'; d.innerHTML = `<p>${I[k].naziv} <b></b></p><div class="ton" role="group" aria-label="${I[k].naziv}"></div>`; $('#grupe').append(d)
  grupa(k, d.querySelector('.ton'), (b, v) => { b.style.setProperty('--b', v[1]); b.style.setProperty('--bi', slovo(v[1])); b.title = v[0]; b.setAttribute('aria-label', v[0]) })
  document.addEventListener('kuca', () => { d.querySelector('b').textContent = I[k].stavke[st[k]][0] })
})
Object.entries(PAKET).forEach(([k, [n]]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.onclick = () => postavi('paket', k); $('#paket').append(b); document.addEventListener('kuca', () => b.setAttribute('aria-pressed', st.paket === k)) })
document.addEventListener('kuca', () => {
  for (const [p, k] of [['f', 'fasada'], ['k', 'krov'], ['o', 'obloga']]) { const h = I[k].stavke[st[k]][1]; kor.setProperty(`--${p}`, h); kor.setProperty(`--${p}i`, slovo(h)) }
  const c = cijena(); $('#iznos').textContent = eur(c.ukupno); $('#opis').textContent = 'primjer cijene'
  const r = [['Naselje', I.mjesto.stavke[st.mjesto]], [`Kuća, ${c.osnova[0].toLowerCase()}`, eur(c.osnova[1])], ...CETIRI.map((k) => { const n = `${I[k].naziv}: ${I[k].stavke[st[k]][0].toLowerCase()}`, d = c.stavke.find((x) => x[0] === n); return [n, d ? '+ ' + eur(d[1]) : 'uključeno'] }), ['Okvirno ukupno', eur(c.ukupno)]]
  if (st.paket === 'siva') for (const i of [2, 3]) r[i][1] = 'nije u sivoj fazi'
  $('#lista').replaceChildren(...r.map(([a, b]) => { const d = document.createElement('div'), t = document.createElement('dt'), v = document.createElement('dd'); t.textContent = a; v.textContent = b; d.append(t, v); return d }))
})
const S = { hrast: ['Hrast i lan', 'Hrastove letvice, lan, vuneni tepih', '#d9b98c'], orah: ['Orah i kamen', 'Tamni orah, kamen, zeleni somot', '#23382c'], gradski: ['Gradski', 'Siva glina, crni detalji, rđa', '#c4552b'] }
Object.entries(S).forEach(([k, [n, o, p]], i) => {
  const b = document.createElement('button'); b.type = 'button'; b.style.setProperty('--p', p); b.style.setProperty('--pi', slovo(p)); b.innerHTML = `<img src="proba/slike/stil-${k}.webp" alt="Dnevna soba, stil ${n}" loading="lazy"><span>${n}<small>${o}</small></span>`; b.setAttribute('aria-pressed', !i)
  b.onclick = () => document.querySelectorAll('#stilovi button').forEach((x) => x.setAttribute('aria-pressed', x === b)); $('#stilovi').append(b)
})
kreniSve()
