import './okvir.js'
import { KUCE } from './podaci.js'
import { kartica } from './kartica.js'
const F = document.querySelector('#filteri'), $ = (s) => document.querySelector(s)
const p0 = new URLSearchParams(location.search); for (const n of ['v', 't']) { const e = [...F.elements[n]].find((x) => x.value === p0.get(n)); if (e) e.checked = true }
function prikazi() {
  const v = F.elements.v.value, t = F.elements.t.value, [a, b] = v ? v.split('-').map(Number) : [0, 1e4], l = KUCE.filter((k) => k.m2 >= a && k.m2 <= b && (!t || k.tip === t)), n = l.length
  $('#lista').innerHTML = l.map((k) => kartica(k)).join(''); $('#prazno').hidden = n > 0; $('#broj').textContent = n ? `${n} ${n === 1 ? 'kuća' : n < 5 ? 'kuće' : 'kuća'}` : ''
  const p = new URLSearchParams(); if (v) p.set('v', v); if (t) p.set('t', t); history.replaceState(null, '', location.pathname + (p.size ? '?' + p : ''))
}
F.addEventListener('change', prikazi); F.addEventListener('submit', (e) => e.preventDefault()); $('#ponisti').onclick = () => { F.reset(); prikazi(); F.elements.v[0].focus() }; prikazi()
