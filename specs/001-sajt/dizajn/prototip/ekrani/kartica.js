import { eur } from './podaci.js'
// dok nema fotografije: crtež pročelja po tipu kuće, u bojama sistema
const crtez = ({ tip, m2 }) => {
  const w = 150 + m2 * .75, x = 200 - w / 2, d = x + w, tlo = 212, sp = tip === 'na sprat', pk = tip === 'potkrovlje', z = sp ? 92 : 50, v = pk ? 78 : 44, vr = tlo - z
  const pr = (a, b, s, h) => `<rect x="${a}" y="${b}" width="${s}" height="${h}" fill="#20262f"/>`
  const krov = pk ? `M${x - 12} ${vr + 4}L200 ${vr - v}L${d + 12} ${vr + 4}Z` : `M${x - 14} ${vr + 4}L${x + w * .28} ${vr - v}L${d - w * .28} ${vr - v}L${d + 14} ${vr + 4}Z`
  return `<svg viewBox="0 0 400 260" aria-hidden="true"><rect y="${tlo}" width="400" height="48" fill="#7d8f63"/><path d="M${x - 40} ${tlo}h${w + 60}l-30 14h-${w + 20}z" fill="#5f7049"/><rect x="${x}" y="${vr}" width="${w}" height="${z}" fill="#f4f1ec"/><rect x="${x + w * .56}" y="${tlo - 50}" width="${w * .3}" height="50" fill="#b98650"/><path d="${krov}" fill="#3a3f47"/>${pr(x + w * .1, tlo - 38, w * .3, 22)}${pr(x + w * .64, tlo - 38, 15, 38)}${sp ? pr(x + w * .12, tlo - 82, w * .2, 20) + pr(x + w * .6, tlo - 82, w * .2, 20) : ''}${pk ? pr(188, vr - 34, 24, 26) : ''}</svg>`
}
const spavace = (n) => n === 1 ? '1 spavaća soba' : n < 5 ? `${n} spavaće sobe` : `${n} spavaćih soba`
export const kartica = (k, vece) => `<a class="kartica-kuce${k.vrsta ? ' puna' : ''}" href="${k.vrsta ? 'kuca.html' : `upit.html?kuca=${encodeURIComponent(k.ime)}`}"><span class="sl">${k.ime === 'Lipa' ? `<img src="../proba/slike/${vece ? 'vece' : 'ravnica'}.webp" alt="Kuća Lipa${vece ? ' uveče' : ' u naselju'}">` : crtez(k)}</span><span class="tk"><strong>${k.ime}</strong><span>${k.m2} m², ${spavace(k.sobe)}, ${k.tip === 'potkrovlje' ? 'sa potkrovljem' : k.tip}</span></span><span class="cj">od ${eur(k.cijena)}<span>${k.vrsta ? 'Oboji i okreni' : 'Pošalji upit'}</span></span></a>`
