// primjer sadržaja: imena, površine, cijene i rokovi su izmišljeni i tako označeni na sajtu
export const KUCE = [
  ['Lipa', 130, 3, 'prizemna', 78000, 'puna', 'garaža, terasa i trijem'], ['Dunja', 68, 2, 'prizemna', 41000, 'puna', 'mala kuća ili vikendica'], ['Orah', 115, 3, 'prizemna', 71000, 'puna', 'dva strma krova'], ['Breza', 150, 4, 'na sprat', 92000, 'puna', 'veliki trijem'],
  ['Trešnja', 48, 1, 'prizemna', 29500, '', 'za par ili izdavanje'], ['Jasen', 56, 2, 'potkrovlje', 34500, '', 'soba pod krovom'], ['Kesten', 84, 3, 'prizemna', 50500, '', 'dvije terase'], ['Javor', 96, 3, 'potkrovlje', 57500, '', 'visoka dnevna soba'],
  ['Bor', 104, 3, 'potkrovlje', 63000, '', 'za planinu i snijeg'], ['Hrast', 122, 4, 'prizemna', 73500, '', 'četiri spavaće sobe'], ['Jela', 138, 4, 'na sprat', 84000, '', 'balkon ka jugu'], ['Brijest', 168, 5, 'na sprat', 103000, '', 'za dvije porodice'],
].map(([ime, m2, sobe, tip, cijena, vrsta, opis]) => ({ ime, m2, sobe, tip, cijena, vrsta, opis }))
// tri dijela gradnje: naziv, ukupno trajanje, koliko faza
export const DIJELOVI = [['Priprema i temelj', '3 do 4 sedmice', 4], ['Siva faza', '2 do 3 sedmice', 2], ['Ključ u ruke', '7 do 10 sedmica', 2]]
export const FAZE = [
  ['Plac', 'Izlazimo na teren, mjerimo i obilježavamo kuću. Provjeravamo prilaz za kamion i dizalicu.', '1 dan', 'naš inženjer', 'dozvolu, struju i vodu na placu', 'faza-1-plac'],
  ['Iskop', 'Skida se zemlja i kopaju temeljne trake, tačno po obilježenoj kući.', '2 do 3 dana', 'tvoj izvođač temelja', 'bager i odvoz zemlje', 'faza-2-iskop'],
  ['Šalovanje', 'Daske drže oblik ploče. U njih ide izolacija, armatura i cijevi za vodu i odvod.', '4 do 6 dana', 'tvoj izvođač, po našem crtežu', 'materijal za ploču', 'faza-3-salovanje'],
  ['Ploča', 'Beton se izliva u jednom danu, pa odležava. Dolazimo da provjerimo mjere prije montaže.', '2 do 3 sedmice', 'tvoj izvođač, mi mjerimo', 'beton i pumpu', 'faza-4-temelj'],
  ['Zidovi', 'Paneli stižu gotovi iz hale i slažu se dizalicom. Raspored kuće vidi se već prvog dana.', '3 do 5 dana', 'naša ekipa', 'slobodan prilaz placu', 'faza-5-zidovi'],
  ['Krov', 'Konstrukcija, crijep i oluci. Uz krov se ugrađuju i prozori, pa je kuća zatvorena.', '1 do 2 sedmice', 'naša ekipa', 'ništa', 'faza-6-krov'],
  ['Fasada', 'Malter, drvena obloga i garažna vrata, u bojama sa sajta.', '3 do 4 sedmice', 'naša ekipa', 'potvrdu boja i materijala', 'faza-7-fasada'],
  ['Gotova kuća', 'Podovi, kupatilo, vrata i rasvjeta su završeni. Obilazimo kuću zajedno i predajemo ključ.', '4 do 6 sedmica', 'naša ekipa', 'kuhinju, namještaj i dvorište', ''],
].map(([ime, opis, traje, radi, ti, slika]) => ({ ime, opis, traje, radi, ti, slika }))
// dijelovi kuće na osnovi, u bojama iz palete fasada
export const DIO = { dnevni: ['Dnevni dio', '#dca566'], spavaci: ['Spavaći dio', '#98a578'], ulaz: ['Ulaz i garaža', '#dccaa8'], napolju: ['Napolju', '#a3a7ac'] }
export const BRUTO = 130.1
// šta vidiš u sobi, i njena slika; bez slike se prikazuje isječak makete
const OPIS = Object.fromEntries([
  ['Ulaz', 'Ormar do plafona odmah do vrata i klupa za obuvanje.', 'soba-ulaz'], ['Kuhinja', 'Radna ploča ide pod prozor ka ulici, a visoki elementi su uz zid.', 'soba-kuhinja'], ['Dnevna soba i trpeza', 'Sto stoji u erkeru, a klizno staklo izlazi na terasu.', 'dnevna'],
  ['Hodnik', 'Odvaja spavaće sobe od dnevnog dijela.'], ['Spavaća soba 1', 'Bračni krevet, dva noćna stočića i ormar od dva metra.', 'soba-soba1'], ['Spavaća soba 2', 'Radni sto je uz staklena vrata ka terasi.', 'soba-soba2'], ['Spavaća soba 3', 'Dječija soba, sa prozorima na dvije strane.', 'soba-soba3'],
  ['Kupatilo', 'Kada, umivaonik i visok prozor, pa niko ne vidi unutra.', 'soba-kupatilo'], ['Toalet', 'Za goste, odmah do ulaza.'], ['Garaža', 'Jedan auto i polica za alat uz zid.'], ['Terasa', 'Natkrivena, sa stolom za četvoro.'], ['Trijem', 'Suv prilaz do ulaza, iza drvenih letvica.'],
].map(([ime, opis, slika = '']) => [ime, { opis, slika }]))
// sobe prema unutrašnjim zidovima modela Lipe (metri); površina se računa iz pravougaonika
export const SOBE = [
  ['Ulaz', [[5.84, 7.75, 3.85, 5.95]], 'ulaz'], ['Kuhinja', [[1.65, 4.28, 3.85, 5.95]], 'dnevni'], ['Dnevna soba i trpeza', [[1.65, 6.35, 5.95, 10.95], [6.35, 7.75, 5.95, 8.42], [.25, 1.65, 6.05, 8.35]], 'dnevni'], ['Hodnik', [[6.47, 9.6, 8.42, 9.95]], 'ulaz'],
  ['Spavaća soba 1', [[7.87, 11.45, 5.17, 8.3]], 'spavaci'], ['Spavaća soba 2', [[5.35, 8.2, 11.07, 13.47], [6.47, 8.2, 10.07, 11.07]], 'spavaci'], ['Spavaća soba 3', [[8.32, 11.45, 11.12, 13.47], [8.32, 9.6, 10.07, 11.12]], 'spavaci'], ['Kupatilo', [[9.72, 11.45, 8.42, 11]], 'spavaci'], ['Toalet', [[4.4, 5.72, 3.85, 5.95]], 'ulaz'],
  ['Garaža', [[7.95, 11.45, .25, 5.05]], 'ulaz'], ['Terasa', [[1.4, 5.1, 11.2, 13.72]], 'napolju'], ['Trijem', [[5.6, 7.75, 0, 3.6]], 'napolju'],
].map(([ime, p, dio]) => ({ ime, p, dio, ...OPIS[ime], m2: p.reduce((a, [x0, x1, y0, y1]) => a + (x1 - x0) * (y1 - y0), 0) }))
export const eur = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '.') + ' €'
export const br = (n) => n.toFixed(1).replace('.', ',')
export const uzorak = (k, v) => `../zajednicko/slike/uzorci/${k}-${v}.webp`
