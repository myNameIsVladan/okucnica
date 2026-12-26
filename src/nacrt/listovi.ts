import { kartica } from '../podaci/kartice'
import { NACRTI, TEREN } from '../podaci/nacrti'
import type { Pravougaonik, PunaKuca } from '../podaci/tipovi'
import { type Jezik, tekst } from '../tekst'
import { Crtez, linijaMm, pravMm, prelom, sirina, tekstMm } from './crtac'
import { kolicine, type Model, napravi, okvirSvega, povrsinaP, unutra } from './geometrija'
import { fasada, krovOdozgo, POGLED, presjek, RUB, type Strana } from './izgledi'
import { instalacije, osnovaMjere, osnovaNamjestena, prodoriPrizemlja, temelji } from './osnova'
import { koeficijentU, SKLOPOVI, type Sklop } from './slojevi'

export interface List {
  oznaka: string
  naslov: string
  razmjera: string
  uspravan: boolean
  svg: string
}
type Red = [string, string] | [string, string, string] | [string, string, string, string]
interface Okvir {
  x: number
  y: number
  w: number
  h: number
}

/** Kad se nacrt promijeni, mijenja se i datum u pečatu. */
export const DATUM = '26.12.2026.'
const RAZMJERE = [50, 100, 200]

export function napraviListove(kuca: PunaKuca, jezik: Jezik): List[] {
  const m = napravi(kuca, NACRTI[kuca.oznaka])
  const L = (me: string, en: string) => (jezik === 'en' ? en : me)
  const t = tekst(jezik)
  const k = kartica(kuca.oznaka)
  const imeKuce = k?.ime ?? ''
  const ime = (o: string) => t.soba[o].ime
  const kratko = (o: string) => (o === 'dnevna' ? L('Dnevna i trpeza', 'Living and dining') : t.soba[o].ime)
  const zarez = jezik !== 'en'
  const br = (n: number, d = 1) => (zarez ? n.toFixed(d).replace('.', ',') : n.toFixed(d))
  const q = kolicine(m)
  const spratova = m.etaze.length
  const garaza = kuca.prostorije.some((p) => p.oznaka === 'garaza')
  const kos = m.n.kutije.some((x) => x.vrsta === 'ravan')
  const etazaIme = (i: number) => (i ? L('sprat', 'upper floor') : L('prizemlje', 'ground floor'))
  const PODOVI: Record<string, string> = {
    parket: L('Hrastov parket', 'Oak parquet'),
    plocice: L('Keramičke pločice', 'Ceramic tiles'),
    kamen: L('Kamen, protivklizan', 'Stone, non-slip'),
    beton: L('Brušeni beton', 'Polished concrete'),
  }
  const ravni = [...new Set(m.n.krov.map((r) => Math.round(r.nagib)))]
    .sort((a, b) => a - b)
    .map((n) => `${n}°`)
    .join(L(' i ', ' and '))
  const OZNAKE = { orman: L('RO', 'DB'), razdjelnik: L('PG', 'MF'), pumpa: L('TP', 'HP') }
  const listovi: List[] = []
  let zadnji = 0

  // ---------- pečat i okvir ----------
  const pecat = ({ x, y, w, h }: Okvir, naslov: string, razmjera: string, broj: number) => {
    const r: string[] = [pravMm(x, y, w, h, 'l1')]
    const polje = (px: number, py: number, pw: number, ph: number, oz: string, v: string, vel = 2.5, kl = '') => {
      r.push(pravMm(px, py, pw, ph, 'l3'), tekstMm(px + 1.3, py + 2.5, oz, { v: 1.6, k: 'tiho' }))
      for (const [i, s] of prelom(v, pw - 2.6, vel)
        .slice(0, 2)
        .entries())
        r.push(tekstMm(px + 1.3, py + 5.7 + i * vel * 1.2, s, { v: vel, k: kl }))
    }
    const v = h / 8
    r.push(
      tekstMm(x + 1.6, y + v * 0.68, 'Okućnica', { v: 5, k: 'naslovno' }),
      tekstMm(x + w - 1.6, y + v * 0.62, L('primjer', 'sample'), { v: 2.4, k: 'tiho', sidro: 'end' }),
    )
    polje(
      x,
      y + v,
      w,
      v,
      L('Objekat', 'Building'),
      `${L('Porodična montažna kuća', 'Prefabricated family house')} ${imeKuce}`,
      2.6,
      'jako',
    )
    polje(x, y + 2 * v, w / 2, v, L('Investitor', 'Client'), '')
    polje(x + w / 2, y + 2 * v, w / 2, v, L('Lokacija', 'Location'), '')
    polje(x, y + 3 * v, w / 2, v, L('Vodeći projektant', 'Lead designer'), '')
    polje(x + w / 2, y + 3 * v, w / 2, v, L('Odgovorni projektant', 'Responsible engineer'), '')
    polje(
      x,
      y + 4 * v,
      w,
      v,
      L('Vrsta dokumentacije', 'Document type'),
      L('Idejno rješenje, nije ovjereno', 'Concept design, not certified'),
    )
    polje(x, y + 5 * v, w, v * 1.35, L('Prilog', 'Sheet'), naslov, 2.8, 'jako')
    polje(x, y + 6.35 * v, w * 0.36, v * 1.65, L('Razmjera', 'Scale'), razmjera || '–', 3, 'jako')
    polje(x + w * 0.36, y + 6.35 * v, w * 0.27, v * 1.65, L('Br. lista', 'Sheet no.'), String(broj), 3, 'jako')
    polje(x + w * 0.63, y + 6.35 * v, w * 0.37, v * 1.65, L('Datum', 'Date'), DATUM, 2.3)
    return r.join('')
  }
  type Prostor = { crtez: Okvir; bok: Okvir }
  const list = (
    oznaka: string,
    naslov: string,
    crtaj: (p: Prostor) => { svg: string; razmjera?: string },
    { uspravan = false, bezPecata = false } = {},
  ) => {
    const broj = ++zadnji
    const [W, H] = uspravan ? [297, 420] : [420, 297]
    const p: Prostor = uspravan
      ? { crtez: { x: 10, y: 10, w: 277, h: 338 }, bok: { x: 14, y: 352, w: 190, h: 54 } }
      : { crtez: { x: 10, y: 10, w: 332, h: 277 }, bok: { x: 346, y: 14, w: 60, h: 188 } }
    const { svg, razmjera = '' } = crtaj(p)
    const pec = uspravan ? { x: 212, y: 350, w: 75, h: 60 } : { x: 344, y: 215, w: 66, h: 72 }
    const okvir = bezPecata ? '' : `${pravMm(10, 10, W - 20, H - 20, 'l1')}${pecat(pec, naslov, razmjera, broj)}`
    listovi.push({
      oznaka,
      naslov,
      razmjera,
      uspravan,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${naslov}, ${imeKuce}">${svg}${okvir}</svg>`,
    })
  }

  // ---------- tabele i tekst ----------
  /** Spisak naslov, vrijednost; vraća visinu gdje je stao. */
  const spisak = (x: number, y: number, w: number, naslov: string, redovi: Red[], v = 2.5) => {
    const r: string[] = []
    if (naslov) {
      r.push(tekstMm(x, y + 3.2, naslov, { v: 3.5, k: 'naslovno' }))
      y += 6
    }
    for (const [a, b] of redovi) {
      const sb = sirina(b, v)
      const lom = prelom(a, w - sb - 2, v)
      for (const [i, s] of lom.entries()) r.push(tekstMm(x, y + v + 0.5 + i * v * 1.25, s, { v }))
      r.push(tekstMm(x + w, y + v + 0.5, b, { v, k: 'broj', sidro: 'end' }))
      y += lom.length * v * 1.25 + 1.35
      r.push(linijaMm(x, y, x + w, y, 'red'))
    }
    return { s: r.join(''), y: y + 4 }
  }
  const pasusi = (x: number, y: number, w: number, dijelovi: [string, string][], v = 2.9) => {
    const r: string[] = []
    for (const [naslov, sadrzaj] of dijelovi) {
      r.push(tekstMm(x, y + 4, naslov, { v: 1.45 * v, k: 'naslovno' }))
      y += 2.2 * v
      for (const s of prelom(sadrzaj, w, v)) {
        r.push(tekstMm(x, y + v, s, { v }))
        y += v * 1.42
      }
      y += 4.6
    }
    return { s: r.join(''), y }
  }
  const tabela = (
    x: number,
    y: number,
    kolone: number[],
    glava: string[],
    redovi: string[][],
    v = 2.5,
    desno: number[] = [],
  ) => {
    const r: string[] = []
    const w = kolone.reduce((a, b) => a + b, 0)
    const red = (celije: string[], kl: string) => {
      const lom = celije.map((s, i) => prelom(s, kolone[i] - 2, v))
      const visina = Math.max(...lom.map((l) => l.length)) * v * 1.25 + 1.6
      let px = x
      for (const [i, l] of lom.entries()) {
        const d = desno.includes(i)
        for (const [j, s] of l.entries())
          r.push(
            tekstMm(d ? px + kolone[i] - 1 : px + 1, y + v + 0.6 + j * v * 1.25, s, {
              v,
              k: `${kl}${d ? ' broj' : ''}`,
              sidro: d ? 'end' : 'start',
            }),
          )
        px += kolone[i]
      }
      y += visina
      r.push(linijaMm(x, y, x + w, y, kl ? 'l2' : 'red'))
    }
    red(glava, 'jako')
    for (const c of redovi) red(c, '')
    return { s: r.join(''), y: y + 4 }
  }
  /** Najveća standardna razmjera u kojoj crtež sa mjerama staje u prostor. */
  const razmjeri = (o: Okvir, w: number, h: number, rub: [number, number]) => {
    const r = RAZMJERE.find((s) => (w * 1000) / s + rub[0] <= o.w && (h * 1000) / s + rub[1] <= o.h) ?? 200
    return { r, k: 1000 / r }
  }
  const smjesti = (o: Okvir, [x0, x1, y0, y1]: Pravougaonik, kk: number, pomak: [number, number] = [0, 0]) =>
    new Crtez(
      o.x + o.w / 2 - ((x0 + x1) / 2) * kk + pomak[0],
      o.y + o.h / 2 + ((y0 + y1) / 2) * kk + pomak[1],
      kk,
      zarez,
    )

  // ---------- 1. naslovni list ----------
  const osnovni: Red[] = [
    [L('Tip', 'Type'), `${L('montažna, drvena konstrukcija', 'prefabricated, timber frame')}`],
    [L('Spratnost', 'Storeys'), spratova > 1 ? L('P+1', 'ground + 1') : L('P, prizemna', 'single storey')],
    [L('Bruto površina, sa natkrivenim djelovima', 'Gross area incl. covered outdoor space'), `${br(kuca.bruto)} m²`],
    [
      L('Korisna površina unutra', 'Net internal area'),
      `${br(povrsinaP(kuca.prostorije.filter(unutra).flatMap((p) => p.dijelovi)))} m²`,
    ],
    [
      L('Terasa i trijem', 'Terrace and porch'),
      `${br(povrsinaP(kuca.prostorije.filter((p) => !unutra(p)).flatMap((p) => p.dijelovi)))} m²`,
    ],
    [L('Spavaće sobe', 'Bedrooms'), String(k?.sobe)],
    [
      L('Gabarit kuće', 'Overall size'),
      `${br(m.obuhvat[1] - m.obuhvat[0], 2)} × ${br(m.obuhvat[3] - m.obuhvat[2], 2)} m`,
    ],
    [L('Visina do sljemena, od terena', 'Ridge height above ground'), `${br(q.sljeme - TEREN, 2)} m`],
    [L('Nagib krova', 'Roof pitch'), ravni],
  ]
  // spisak listova se zna tek na kraju, pa se naslovni list umeće tada
  const naslovni = (spisakListova: List[]) => {
    const sadrzaj = spisak(
      214,
      184,
      88,
      L('Spisak listova', 'List of sheets'),
      spisakListova.map((l, i): Red => [`${i + 2}  ${l.naslov}`, l.razmjera]),
      2.45,
    )
    const podaci = spisak(120, 184, 80, L('Osnovni podaci', 'Key facts'), osnovni, 2.45)
    const napomena = pasusi(
      316,
      184,
      88,
      [
        [
          L('Čemu služi ovaj nacrt', 'What these drawings are for'),
          L(
            'Sa njim možeš da provjeriš da li kuća staje na tvoj plac, da tražiš ponude izvođača i da razgovaraš sa projektantom. Mjere su iz istog modela kao fotografije i 3D prikaz na sajtu.',
            'Use them to check that the house fits your plot, to ask builders for quotes and to talk to your designer. All dimensions come from the same model as the photos and the 3D view on the website.',
          ),
        ],
        [
          L('Šta nije', 'What they are not'),
          L(
            'Nije ovjeren projekat i po njemu se ne gradi. Glavni projekat, statiku, geomehaniku i instalacije radi i potpisuje ovlašćeni inženjer, prema placu i uslovima opštine.',
            'They are not a certified design and must not be built from directly. The detailed design, structural and ground calculations and services are prepared and signed by a licensed engineer for your plot and local planning terms.',
          ),
        ],
      ],
      2.6,
    )
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 297" role="img" aria-label="${L('Naslovni list', 'Cover sheet')}, ${imeKuce}"><rect width="420" height="297" class="isp bijelo"/><image href="/media/${kuca.oznaka}/naselja/ravnica.webp" x="0" y="0" width="420" height="168" preserveAspectRatio="xMidYMid slice"/>${tekstMm(14, 208, imeKuce, { v: 30, k: 'naslovno' })}${tekstMm(15, 223, `${k?.m2} m², ${t.tip[k?.tip ?? 'prizemna']}`, { v: 5.4, k: 'naslovno' })}${prelom(
      L('Idejno rješenje porodične montažne kuće', 'Concept design of a prefabricated family house'),
      90,
      4.4,
    )
      .map((s, i) => tekstMm(15, 234 + i * 6, s, { v: 4.4 }))
      .join(
        '',
      )}${tekstMm(15, 277, 'Okućnica', { v: 7, k: 'naslovno' })}${tekstMm(15, 283, `${L('Izmišljen brend, primjer za prikaz', 'Fictional brand, sample for display')}, ${DATUM}`, { v: 2.5, k: 'tiho' })}${podaci.s}${sadrzaj.s}${napomena.s}</svg>`
  }
  zadnji = 1

  // ---------- 2. vizuelizacija ----------
  list('vizuelizacija', L('3D vizuelizacija u okruženju', '3D visualisation in context'), ({ crtez: o }) => {
    const [w, h] = [(o.w - 12) / 2, (o.h - 22) / 2]
    return {
      svg: (['ravnica', 'more', 'planina', 'vece'] as const)
        .map((mj, i) => {
          const [x, y] = [o.x + 4 + (i % 2) * (w + 4), o.y + 4 + Math.floor(i / 2) * (h + 8)]
          return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><image href="/media/${kuca.oznaka}/naselja/${mj}.webp" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/></svg>${tekstMm(x, y + h + 4.2, t.mjesto.stavke[mj], { v: 3, k: 'jako' })}`
        })
        .join(''),
    }
  })

  // ---------- 3. tehnički opis ----------
  list('opis', L('Tehnički opis', 'Technical description'), ({ crtez: o, bok }) => {
    const lijevo: [string, string][] = [
      [
        L('Namjena i raspored', 'Use and layout'),
        `${t.kuce[kuca.oznaka].opis} ${L('Ulaz je sa ulične strane, a dnevni dio izlazi na natkriven prostor. Podaci po prostorijama su na osnovi i u tabeli površina.', 'The entrance faces the street and the living area opens to covered outdoor space. Data for each room are on the floor plan and in the area schedule.')}`,
      ],
      [
        L('Temelji', 'Foundations'),
        L(
          'Trakasti temelji 40 × 80 cm ispod spoljnih i nosivih zidova i armiranobetonska ploča 15 cm na zbijenom šljunku. Beton C25/30, armatura B500B. Dubina i armatura se potvrđuju poslije geomehaničkog ispitivanja tla.',
          'Strip footings 40 × 80 cm under external and load-bearing walls and a 15 cm reinforced concrete slab on compacted gravel. Concrete C25/30, reinforcement B500B. Depth and reinforcement are confirmed after a ground investigation.',
        ),
      ],
      [
        L('Konstrukcija', 'Structure'),
        L(
          `Zidni paneli od drvenog rama, proizvedeni u hali i sklopljeni dizalicom. Krov nose rešetkasti drveni nosači koji se oslanjaju na spoljne zidove${spratova > 1 ? ', a međuspratnu konstrukciju drvene grede 8/18' : ''}. Vjetar, snijeg i zemljotres se računaju u glavnom projektu, za tačnu lokaciju.`,
          `Timber-frame wall panels made in a factory and assembled by crane. The roof rests on timber trusses spanning between external walls${spratova > 1 ? ', the upper floor on 8/18 timber joists' : ''}. Wind, snow and earthquake loads are calculated in the detailed design for the exact location.`,
        ),
      ],
      [
        L('Krov', 'Roof'),
        L(
          `Kosi krov nagiba ${ravni}, ravan crijep u boji antracita, provjetren tavan i 30 cm mineralne vune iznad plafona.${kos ? ' Niži dio ima ravan krov sa membranom i šljunkom.' : ''} Oluci i vertikale su od plastificiranog lima.`,
          `Pitched roof at ${ravni}, flat anthracite tiles, ventilated loft and 30 cm of mineral wool above the ceiling.${kos ? ' The lower part has a flat roof with membrane and gravel.' : ''} Gutters and downpipes are coated steel.`,
        ),
      ],
      [
        L('Fasada i drvena obloga', 'Facade and timber cladding'),
        L(
          'Tankoslojni silikatni malter, zrno 1,5 mm, bijeli. Drvena obloga su uspravne hrastove letve 12 do 14 cm na podkonstrukciji, uljene. Sokla je od lomljenog kamena, visine 30 cm. Druge boje i drvo biraju se na sajtu.',
          'Thin silicate render, 1.5 mm grain, white. Cladding is vertical oak boards 12 to 14 cm wide on battens, oiled. The plinth is split stone, 30 cm high. Other colours and timber can be chosen on the website.',
        ),
      ],
    ]
    const desno: [string, string][] = [
      [
        L('Prozori i vrata', 'Windows and doors'),
        L(
          'Aluminijumski ili PVC profili u boji antracita, trostruko staklo, Uw najviše 1,0 W/(m²K), ugradnja sa zaptivnim trakama. Klizna stakla imaju prag bez stepenika. Sobna vrata su 2,10 m visoka.',
          'Aluminium or PVC frames in anthracite, triple glazing, Uw at most 1.0 W/(m²K), installed with sealing tapes. Sliding doors have a level threshold. Internal doors are 2.10 m high.',
        ),
      ],
      [
        L('Unutrašnja obrada', 'Interior finishes'),
        L(
          'Hrastov parket u sobama i dnevnom dijelu, protivklizne pločice u kupatilu, toaletu i na ulazu, zidne pločice u mokrim prostorijama do 2,10 m. Zidovi i plafoni su gips-karton, gletovani i bojeni.',
          'Oak parquet in bedrooms and living area, non-slip tiles in bathroom, WC and entrance, wall tiles in wet rooms up to 2.10 m. Walls and ceilings are plasterboard, skimmed and painted.',
        ),
      ],
      [
        L('Grijanje i ventilacija', 'Heating and ventilation'),
        L(
          'Toplotna pumpa vazduh-voda sa spoljnom jedinicom uz bočni ili zadnji zid i podno grijanje u svim prostorijama osim garaže. Kupatilo i toalet imaju odsisni ventilator. Snaga se određuje proračunom za lokaciju.',
          'Air-to-water heat pump with an outdoor unit by the side or rear wall and floor heating in all rooms except the garage. Bathroom and WC have extract fans. Output is sized by calculation for the location.',
        ),
      ],
      [
        L('Voda, odvod i struja', 'Water, drainage and power'),
        L(
          'Priključak vode PE 32 mm, odvod PVC Ø110 u padu 2 % do javne mreže ili jame, trofazni priključak struje. Potreban kapacitet je okvirno 11 kW struje i 0,5\u00a0l/s vode. Uslove daju distributer i vodovod.',
          'Water connection PE 32 mm, drainage PVC Ø110 at 2% fall to the public sewer or a tank, three-phase power supply. Indicative demand is 11 kW of power and 0.5\u00a0l/s of water. Terms are set by the utility companies.',
        ),
      ],
      [
        L('Uređenje placa', 'Site works'),
        L(
          'Prilaz i staza od betonskih ploča na šljunku, trotoar uz kuću 60 cm u padu od zidova, travnjak i nisko zelenilo. Kišnica sa krova ide u upojni bunar ili rezervoar. Teren je najmanje 30 cm ispod poda kuće.',
          'Driveway and path of concrete pavers on gravel, a 60 cm apron around the house sloping away from walls, lawn and low planting. Roof water goes to a soakaway or a tank. Ground level is at least 30 cm below the floor.',
        ),
      ],
      [
        L('Faze gradnje', 'Construction stages'),
        `1. ${t.faze.dijelovi.temelj.ime}: ${t.faze.dijelovi.temelj.traje}. 2. ${t.faze.dijelovi.siva.ime}: ${t.faze.dijelovi.siva.traje}. 3. ${t.faze.dijelovi.kljuc.ime}: ${t.faze.dijelovi.kljuc.traje}. ${L('Rokovi su primjer.', 'Durations are examples.')}`,
      ],
    ]
    const w = (o.w - 24) / 2
    const put = spisak(
      bok.x,
      bok.y,
      bok.w,
      L('Put do gradnje', 'Steps before building'),
      [
        [L('1. Urbanističko-tehnički uslovi za plac', '1. Planning terms for the plot'), ''],
        [L('2. Geodetska podloga i geomehanika', '2. Site survey and ground investigation'), ''],
        [
          L(
            '3. Idejno rješenje prilagođeno placu, saglasnost arhitekte opštine',
            '3. Concept design adapted to the plot, municipal architect approval',
          ),
          '',
        ],
        [L('4. Glavni projekat sa statikom i instalacijama', '4. Detailed design with structure and services'), ''],
        [L('5. Revizija projekta i građevinska dozvola', '5. Design review and building permit'), ''],
        [L('6. Prijava radova i nadzor', '6. Start notice and site supervision'), ''],
      ],
      2.6,
    )
    const nap = prelom(
      L(
        'Okvirni redosljed. Tačan postupak i papire potvrdi u opštini.',
        'Typical order. Confirm the exact procedure and papers with your municipality.',
      ),
      bok.w,
      2.4,
    )
      .map((s, i) => tekstMm(bok.x, put.y + 2 + i * 3.4, s, { v: 2.4, k: 'tiho' }))
      .join('')
    return {
      svg: pasusi(o.x + 6, o.y + 6, w, lijevo, 3.7).s + pasusi(o.x + 18 + w, o.y + 6, w, desno, 3.7).s + put.s + nap,
    }
  })

  // ---------- 4. situacija ----------
  list('situacija', L('Situacija i uređenje placa', 'Site plan and landscaping'), ({ crtez: o, bok }) => {
    const [x0, x1, y0, y1] = m.obuhvat
    const [bocno, iza, ispred] = [4, 7, 7]
    const plac: Pravougaonik = [x0 - bocno, x1 + bocno, -ispred, y1 + iza]
    const sve: Pravougaonik = [plac[0], plac[1], plac[2] - 6, plac[3]]
    // na A3 plac staje u 1:100 samo kod manjih kuća, pa je razmjera ista na svim kućama
    const kk = 1000 / 200
    const c = smjesti(o, sve, kk, [0, -2])
    c.prav(plac[0] - 9, plac[1] + 9, plac[2] - 1.6, plac[2], 'trotoar')
    c.prav(plac[0] - 9, plac[1] + 9, plac[2] - 7.5, plac[2] - 1.6, 'ulica')
    c.linija(plac[0] - 9, plac[2] - 4.6, plac[1] + 9, plac[2] - 4.6, 'osa')
    c.tekst((plac[0] + plac[1]) / 2, plac[2] - 3.6, L('ULICA', 'STREET'), { v: 3.2, k: 'jako' })
    c.prav(...plac, 'trava')
    c.prav(...plac, 'granica')
    for (const s of kuca.staze) c.prav(s[0], s[1], Math.max(s[2], -ispred), s[3], 'staza')
    for (const p of m.n.gabarit) c.prav(p[0] - 0.6, p[1] + 0.6, p[2] - 0.6, p[3] + 0.6, 'staza0')
    for (const { m: b, vrsta } of m.n.kutije) if (vrsta === 'beton') c.prav(b[0], b[1], b[2], b[3], 'staza')
    for (const p of [...m.n.gabarit, ...m.n.natkriveno]) c.prav(...p, 'obris')
    for (const p of m.n.natkriveno) c.prav(...p, 'isp natk')
    for (const p of m.n.gabarit) c.prav(...p, 'isp kucica')
    for (const r of m.n.krov)
      c.poligon(
        r.tacke.map(([a, b]): [number, number] => [a, b]),
        'l3 crt',
      )
    for (const { m: b, vrsta } of m.n.kutije) if (vrsta === 'ravan') c.prav(b[0], b[1], b[2], b[3], 'l3 crt')
    const drvo = (x: number, y: number, r: number) => {
      c.krug(x, y, r * kk, 'drvo')
      c.krug(x, y, 0.4, 'zid puna')
    }
    for (const [x, y, r] of [
      [plac[0] + 1.6, plac[3] - 2, 1.4],
      [plac[1] - 1.8, plac[3] - 1.9, 1.5],
      [(x0 + x1) / 2 + 1, plac[3] - 2.4, 1.7],
      [plac[0] + 2.4, -4.6, 1.3],
    ])
      drvo(x, y, r)
    // priključci
    const ulazV = m.n.odvod[m.n.odvod.length - 1]
    // cijev počinje tamo gdje je na tom mjestu ivica kuće
    const ivica = (x: number) =>
      Math.min(...[...m.n.gabarit, ...m.n.natkriveno].filter((p) => x > p[0] && x < p[1]).map((p) => p[2]))
    c.poligon(
      [
        [ulazV[0], ivica(ulazV[0])],
        [ulazV[0], plac[2] - 2.6],
      ],
      'cijev-o',
      false,
    )
    c.poligon(
      [
        [ulazV[0] - 0.8, ivica(ulazV[0] - 0.8)],
        [ulazV[0] - 0.8, plac[2] - 2.6],
      ],
      'cijev-v',
      false,
    )
    c.poligon(
      [
        [plac[0] + 0.5, plac[2] - 0.8],
        [plac[0] + 0.5, m.n.orman[1]],
        [Math.max(x0, m.n.gabarit[0][0]), m.n.orman[1]],
      ],
      'cijev-s',
      false,
    )
    c.krug(ulazV[0], -4.2, 1.4, 'mark')
    c.tekst(ulazV[0], -4.2, L('RŠ', 'IC'), { v: 1.7, k: 'jako', dy: 0.6 })
    c.prav(m.n.pumpa[0] - 0.3, m.n.pumpa[0] + 0.3, m.n.pumpa[1] - 0.5, m.n.pumpa[1] + 0.5, 'zid puna')
    c.tekst(...m.n.pumpa, OZNAKE.pumpa, { v: 2.2, k: 'jako halo', dx: 4.4, dy: 0.8 })
    // mjere: kuća, udaljenosti i plac
    c.lanac('x', [plac[0], x0, x1, plac[1]], plac[3] + 1.3)
    c.lanac('x', [plac[0], plac[1]], plac[3] + 2.7)
    c.lanac('y', [plac[2], y0, y1, plac[3]], plac[0] - 1.5)
    c.lanac('y', [plac[2], plac[3]], plac[0] - 2.9)
    const uKuci = m.n.gabarit[0]
    const [ux, uy] = [(uKuci[0] + uKuci[1]) / 2, (uKuci[2] + uKuci[3]) / 2]
    c.tekst(ux, uy, imeKuce, { v: 5, k: 'naslovno halo', dy: -1.5 })
    c.tekst(ux, uy, spratova > 1 ? 'P+1' : 'P', { v: 3.2, k: 'jako halo', dy: 3.4 })
    c.tekst(ux, uy, '±0,00 = ........ m n.m.'.replace(',', zarez ? ',' : '.').replace('m n.m.', L('mnv', 'm a.s.l.')), {
      v: 2.3,
      k: 'halo',
      dy: 7.6,
    })
    // sjever se upisuje prema stvarnom placu
    const [sx, sy] = [o.x + o.w - 24, o.y + 24]
    const sjever = `<circle class="l2" cx="${sx}" cy="${sy}" r="9"/><path class="l2" stroke-dasharray="1 1" d="M${sx} ${sy - 9}V${sy + 9}M${sx - 9} ${sy}H${sx + 9}"/>${tekstMm(sx, sy - 11, L('S', 'N'), { v: 4, k: 'jako', sidro: 'middle' })}${prelom(
      L('Sjever se upisuje prema placu', 'North is marked for the actual plot'),
      30,
      2.1,
    )
      .map((s, i) => tekstMm(sx, sy + 12.5 + i * 2.8, s, { v: 2.1, k: 'tiho', sidro: 'middle' }))
      .join('')}`
    const pov = (plac[1] - plac[0]) * (plac[3] - plac[2])
    const zauzeto = q.osnova + q.natkriveno
    const bruto = kuca.bruto
    const a = spisak(bok.x, bok.y, bok.w, L('Primjer placa', 'Sample plot'), [
      [L('Širina × dubina', 'Width × depth'), `${br(plac[1] - plac[0])} × ${br(plac[3] - plac[2])} m`],
      [L('Površina placa', 'Plot area'), `${br(pov, 0)} m²`],
      [L('Površina pod objektom', 'Building footprint'), `${br(zauzeto)} m²`],
      [L('Indeks zauzetosti', 'Site coverage'), br(zauzeto / pov, 2)],
      [L('Bruto površina', 'Gross floor area'), `${br(bruto)} m²`],
      [L('Indeks izgrađenosti', 'Floor area ratio'), br(bruto / pov, 2)],
      [L('Parking na placu', 'Parking on plot'), garaza ? L('garaža + 1', 'garage + 1') : L('1 mjesto', '1 space')],
      [L('Kota poda', 'Floor level'), '±0,00'.replace(',', zarez ? ',' : '.')],
      [L('Kota terena uz kuću', 'Ground level by the house'), br(TEREN, 2).replace('-', '−')],
    ])
    const b = spisak(bok.x, a.y, bok.w, L('Priključci', 'Connections'), [
      [L('Odvod do ulice, sa revizionim šahtom RŠ', 'Drainage to street, with inspection chamber IC'), 'Ø110'],
      [L('Voda iz ulice', 'Water from street'), 'PE 32'],
      [L('Struja, podzemni kabl', 'Power, underground cable'), '3 × 25 A'],
      [L('Spoljna jedinica toplotne pumpe', 'Heat pump outdoor unit'), OZNAKE.pumpa],
    ])
    const boje = [
      ['cijev-o', L('odvod', 'drainage')],
      ['cijev-v', L('voda', 'water')],
      ['cijev-s', L('struja', 'power')],
      ['granica', L('granica placa', 'plot boundary')],
    ]
      .map(
        ([kl, s], i) =>
          linijaMm(bok.x, b.y + i * 4.6, bok.x + 12, b.y + i * 4.6, kl) +
          tekstMm(bok.x + 15, b.y + 0.9 + i * 4.6, s, { v: 2.5 }),
      )
      .join('')
    const nap = prelom(
      L(
        'Udaljenosti od susjeda, visinu i indekse propisuju uslovi opštine. Ovdje je primjer: 4 m sa strane, 7 m od ulice.',
        'Distances to neighbours, height and coverage are set by local planning terms. This is an example: 4 m at the sides, 7 m from the street.',
      ),
      bok.w,
      2.4,
    )
      .map((s, i) => tekstMm(bok.x, b.y + 22 + i * 3.4, s, { v: 2.4, k: 'tiho' }))
      .join('')
    return { svg: c.d.join('') + sjever + a.s + b.s + boje + nap, razmjera: '1:200' }
  })

  // ---------- osnove ----------
  const okvirEtaze = (e: number): Pravougaonik =>
    e
      ? okvirSvega(m.etaze[e].zidovi.filter((z) => z.spoljni).map((z) => z.okvir))
      : [m.obuhvat[0], m.obuhvat[1], Math.min(m.obuhvat[2], -0.42), m.obuhvat[3]]
  const list50 = (
    oznaka: string,
    naslov: string,
    e: number,
    crtaj: (c: Crtez) => void,
    bok: (o: Okvir, uspravan: boolean) => string,
  ) => {
    const g = okvirEtaze(e)
    const [w, h] = [g[1] - g[0], g[3] - g[2]]
    // duboka kuća staje u 1:50 na uspravan list
    const uspravan = h * 20 + 44 > 277
    list(
      oznaka,
      naslov,
      ({ crtez: o, bok: b }) => {
        const { r, k: kk } = razmjeri(o, w, h, [40, 40])
        // lijevo i dolje ima jedan niz mjera više
        const c = smjesti(o, g, kk, [2.6, -2])
        crtaj(c)
        return { svg: c.d.join('') + bok(b, uspravan), razmjera: `1:${r}` }
      },
      { uspravan },
    )
  }
  const tabelaSoba = (e: number) => (o: Okvir, uspravan: boolean) => {
    const sobe = m.etaze[e].prostorije
    const red = (p: (typeof sobe)[number]): Red => [
      `${p.broj}  ${kratko(p.oznaka)}`,
      `${br(povrsinaP(p.dijelovi), 2)} m²`,
    ]
    const pod = (p: (typeof sobe)[number]) =>
      PODOVI[unutra(p) ? (m.etaze[e].raspored.podovi[p.oznaka] ?? 'parket') : 'kamen']
    const zbir: Red[] = [
      [L('Unutra', 'Inside'), `${br(povrsinaP(sobe.filter(unutra).flatMap((p) => p.dijelovi)), 2)} m²`],
      ...(sobe.some((p) => !unutra(p))
        ? [
            [
              L('Natkriveno napolju', 'Covered outside'),
              `${br(povrsinaP(sobe.filter((p) => !unutra(p)).flatMap((p) => p.dijelovi)), 2)} m²`,
            ] as Red,
          ]
        : []),
    ]
    const podovi: Red[] = [...new Set(sobe.map(pod))].map(
      (v): Red => [
        v,
        sobe
          .filter((p) => pod(p) === v)
          .map((p) => p.broj)
          .join(', '),
      ],
    )
    if (uspravan) {
      const pola = Math.ceil(sobe.length / 2)
      const w = (o.w - 12) / 3
      return (
        spisak(o.x, o.y, w, L('Prostorije', 'Rooms'), sobe.slice(0, pola).map(red)).s +
        spisak(o.x + w + 6, o.y + 6, w, '', sobe.slice(pola).map(red)).s +
        spisak(o.x + 2 * (w + 6), o.y, w, L('Zbir i podovi', 'Totals and floors'), [...zbir, ...podovi]).s
      )
    }
    const a = spisak(o.x, o.y, o.w, L('Prostorije', 'Rooms'), sobe.map(red))
    const b = spisak(o.x, a.y, o.w, L('Zbir', 'Totals'), zbir)
    return a.s + b.s + spisak(o.x, b.y, o.w, L('Podovi', 'Floors'), podovi).s
  }
  const gore = L('gore', 'up')
  const dolje = L('dolje', 'down')

  // ---------- temelji ----------
  list50(
    'temelji',
    L('Osnova temelja', 'Foundation plan'),
    0,
    (c) => temelji(c, m),
    (o, uspravan) => {
      const pr = prodoriPrizemlja(m)
      const IMENA: Record<string, string> = {
        wc: L('WC šolja', 'WC'),
        umivaonik: L('Umivaonik', 'Basin'),
        kada: L('Kada', 'Bath'),
        tus: L('Tuš', 'Shower'),
        sudopera: L('Sudopera', 'Sink'),
        ves: L('Veš mašina', 'Washing machine'),
      }
      const redovi = pr.map((p) => [p.oznaka, IMENA[p.vrsta], br(p.x, 2), br(p.y, 2)])
      const opis: Red[] = [
        [L('Temeljne trake', 'Strip footings'), '40 × 80 cm'],
        [L('Dno temelja', 'Footing base'), br(TEREN - 0.8, 2).replace('-', '−')],
        [L('AB ploča', 'RC slab'), '15 cm'],
        [L('Šljunak ispod ploče', 'Gravel under slab'), '20 cm'],
        ...(m.n.stubovi.length ? [[L('Temelji stubova', 'Post footings'), '50 × 50 × 80 cm'] as Red] : []),
        [L('Beton, armatura', 'Concrete, steel'), 'C25/30, B500B'],
      ]
      const nap = L(
        'Prodori K su od nultog ugla: x udesno od lijeve ivice kuće, y od ulične ivice ka dvorištu, u metrima. WC Ø110, ostalo Ø50. Mjere temelja i armatura su okvirne.',
        'Penetrations K are measured from the zero corner: x to the right of the left edge, y from the street edge to the garden, in metres. WC Ø110, others Ø50. Footing sizes and steel are indicative.',
      )
      const kol = [9, 25, 13, 13]
      const glava = ['', L('Prodor', 'Outlet'), 'x', 'y']
      const tekstNap = (x: number, y: number, w: number) =>
        prelom(nap, w, 2.3)
          .map((s, i) => tekstMm(x, y + i * 3.2, s, { v: 2.3, k: 'tiho' }))
          .join('')
      if (uspravan)
        return (
          spisak(o.x, o.y, 58, L('Temelji', 'Foundations'), opis).s +
          tabela(o.x + 66, o.y, kol, glava, redovi, 2.4, [2, 3]).s +
          tekstNap(o.x + 134, o.y + 4, 56)
        )
      const a = spisak(o.x, o.y, o.w, L('Temelji', 'Foundations'), opis)
      const b = tabela(o.x, a.y, kol, glava, redovi, 2.4, [2, 3])
      return a.s + b.s + tekstNap(o.x, b.y + 2, o.w)
    },
  )

  for (const i of m.etaze.keys()) {
    const dod = spratova > 1 ? `, ${etazaIme(i)}` : ''
    list50(
      `osnova${i}`,
      `${L('Osnova sa namještajem', 'Furnished plan')}${dod}`,
      i,
      (c) => osnovaNamjestena(c, m, i, kratko, i ? dolje : gore),
      tabelaSoba(i),
    )
    list50(
      `mjere${i}`,
      `${L('Osnova sa mjerama', 'Dimensioned plan')}${dod}`,
      i,
      (c) => osnovaMjere(c, m, i, kratko, i ? dolje : gore),
      (o, uspravan) => {
        const opis: Red[] = [
          [L('Mjere su u centimetrima, visine u metrima', 'Dimensions in centimetres, levels in metres'), ''],
          [L('Spoljni zid', 'External wall'), '25 cm'],
          [L('Unutrašnji zid', 'Internal wall'), '12 cm'],
          [
            L('Visina prostorija', 'Room height'),
            i ? `${br(2.6, 2)} m` : spratova > 1 ? `${br(2.73, 2)} m` : `${br(2.65, 2)} m`,
          ],
          [L('Oznake otvora: vidi šemu stolarije', 'Opening marks: see door and window schedule'), 'P, S, U, G, V'],
          [L('Kota poda', 'Floor level'), `${i ? '+' : '±'}${br(m.etaze[i].kota, 2)}`],
        ]
        const na = m.stolarija.filter((s) => s.svi.some((x) => x.etaza === i))
        const otv = na.map(
          (s): Red => [
            `${s.oznaka}  ${s.svi.filter((x) => x.etaza === i).length} ${L('kom', 'pcs')}`,
            `${Math.round(s.w * 100)} × ${Math.round(s.h * 100)}`,
          ],
        )
        if (uspravan) {
          const pola = Math.ceil(otv.length / 2)
          return (
            spisak(o.x, o.y, 76, L('Čitanje crteža', 'Reading the drawing'), opis).s +
            spisak(o.x + 84, o.y, 48, L('Otvori, cm', 'Openings, cm'), otv.slice(0, pola)).s +
            spisak(o.x + 138, o.y + 6, 48, '', otv.slice(pola)).s
          )
        }
        const a = spisak(o.x, o.y, o.w, L('Čitanje crteža', 'Reading the drawing'), opis)
        return a.s + spisak(o.x, a.y, o.w, L('Otvori, cm', 'Openings, cm'), otv).s
      },
    )
  }

  // ---------- krov ----------
  list('krov', L('Osnova krova', 'Roof plan'), ({ crtez: o, bok }) => {
    const sve = [...m.n.krov.flatMap((r) => r.tacke.map((p): Pravougaonik => [p[0], p[0], p[1], p[1]])), m.obuhvat]
    const g = okvirSvega(sve)
    const { r, k: kk } = razmjeri(o, g[1] - g[0], g[3] - g[2], [36, 32])
    const c = smjesti(o, g, kk, [5, -4])
    krovOdozgo(c, m, 'O')
    const a = spisak(bok.x, bok.y, bok.w, L('Krov', 'Roof'), [
      [L('Kosi krov, stvarna površina', 'Pitched roof, true area'), `${br(q.kosi)} m²`],
      ...(q.ravni ? [[L('Ravni krov', 'Flat roof'), `${br(q.ravni)} m²`] as Red] : []),
      [L('Nagib', 'Pitch'), ravni],
      [L('Kota sljemena', 'Ridge level'), `+${br(q.sljeme, 2)}`],
      [L('Horizontalni oluci', 'Gutters'), `${br(q.oluci)} m`],
      [L('Vertikale, O', 'Downpipes, O'), `${m.n.oluci.length} ${L('kom', 'pcs')}, 80 × 80 mm`],
      [L('Pokrivač', 'Covering'), L('ravan crijep', 'flat tiles')],
    ])
    const nap = prelom(
      L(
        'Strelica pokazuje kuda teče voda. Isprekidana linija su zidovi ispod krova.',
        'Arrows show the direction of flow. Dashed lines are the walls below.',
      ),
      bok.w,
      2.4,
    )
      .map((s, i) => tekstMm(bok.x, a.y + 2 + i * 3.4, s, { v: 2.4, k: 'tiho' }))
      .join('')
    return { svg: c.d.join('') + a.s + nap, razmjera: `1:${r}` }
  })

  // ---------- presjeci ----------
  const oznake = ['S1', 'S2', 'S3', 'S4', kos ? 'S5' : '', 'S6']
  for (const koji of ['a', 'b'] as const) {
    const A = koji.toUpperCase()
    list(`presjek-${koji}`, `${L('Presjek', 'Section')} ${A}–${A}`, ({ crtez: o, bok }) => {
      const [x0, x1, y0, y1] = m.obuhvat
      const [a, b] = koji === 'a' ? [y0, y1] : [x0, x1]
      const { r, k: kk } = razmjeri(o, b - a + 2 * RUB, q.sljeme + 1.4, [27, 20])
      const c = smjesti(o, [a - RUB, b + RUB, -1.4, q.sljeme], kk, [-12, 4])
      presjek(c, m, koji, kratko, oznake)
      const s = spisak(bok.x, bok.y, bok.w, L('Visine', 'Levels'), [
        [L('Gotov pod', 'Finished floor'), '±0,00'.replace(',', zarez ? ',' : '.')],
        [L('Teren uz kuću', 'Ground by the house'), br(TEREN, 2).replace('-', '−')],
        [L('Plafon', 'Ceiling'), spratova > 1 ? `+${br(2.73, 2)}` : `+${br(2.65, 2)}`],
        ...(spratova > 1
          ? ([
              [L('Pod sprata', 'Upper floor level'), `+${br(3.05, 2)}`],
              [L('Plafon sprata', 'Upper ceiling'), `+${br(5.65, 2)}`],
            ] as Red[])
          : []),
        [L('Najviša tačka krova', 'Highest roof point'), `+${br(q.sljeme, 2)}`],
        [L('Dno temelja', 'Footing base'), br(TEREN - 0.8, 2).replace('-', '−')],
      ])
      const st = m.n.stepenice
      const e = spisak(
        bok.x,
        s.y,
        bok.w,
        L('Slojevi, vidi list sa slojevima', 'Build-ups, see build-up sheet'),
        Object.values(SKLOPOVI)
          .filter((x) => oznake.includes(x.oznaka) && (x.oznaka !== 'S6' || spratova > 1))
          .map((x): Red => [`${x.oznaka}  ${L(x.me, x.en)}`, '']),
      )
      const step = st
        ? spisak(bok.x, e.y, bok.w, L('Stepenice', 'Stairs'), [
            [
              L('Visina × gazište', 'Rise × going'),
              `${br((st.visina / (st.gazista + 1)) * 100)} × ${br(st.gaz * 100, 0)} cm`,
            ],
            [L('Broj visina', 'Risers'), String(st.gazista + 1)],
            [L('Širina kraka', 'Flight width'), `${br((st.x[1] - st.x[0]) * 100, 0)} cm`],
          ]).s
        : ''
      return { svg: c.d.join('') + s.s + e.s + step, razmjera: `1:${r}` }
    })
  }

  // ---------- fasade ----------
  list('fasade', L('Izgledi, sve četiri strane', 'Elevations, all four sides'), ({ crtez: o, bok }) => {
    const NASLOV: Record<Strana, string> = {
      ulica: L('Sa ulice', 'Street side'),
      dvoriste: L('Iz dvorišta', 'Garden side'),
      lijevo: L('Lijeva strana', 'Left side'),
      desno: L('Desna strana', 'Right side'),
    }
    const dijelovi: string[] = []
    const polja: [Strana, number, number][] = [
      ['ulica', 0, 0],
      ['desno', 1, 0],
      ['dvoriste', 0, 1],
      ['lijevo', 1, 1],
    ]
    const h = o.h / 2
    const mjere = [m.obuhvat[1] - m.obuhvat[0], m.obuhvat[3] - m.obuhvat[2]]
    // u 1:100 metar je 10 mm; uz svaku fasadu ide i stubac sa visinama
    const visak = (o.w - (mjere[0] + mjere[1]) * 10 - 76) / 2
    for (const [strana, i, j] of polja) {
      const P = POGLED[strana]
      const [x0, x1, y0, y1] = m.obuhvat
      const u = [P.u(x0, y0), P.u(x1, y1)].sort((a, b) => a - b)
      const lijevo = o.x + (i ? mjere[0] * 10 + 38 + visak : 0)
      const c = new Crtez(lijevo + 13 + visak / 2 - u[0] * 10, o.y + h * j + h - 22, 10, zarez)
      fasada(c, m, strana)
      c.visina(u[1] + 1.2, TEREN)
      c.visina(u[1] + 1.2, 0)
      c.visina(u[1] + 1.2, q.sljeme)
      if (spratova > 1) c.visina(u[1] + 1.2, 3.05)
      c.lanac('x', [u[0], u[1]], TEREN - 0.7)
      dijelovi.push(...c.d, tekstMm(lijevo + 8, o.y + h * j + 9, NASLOV[strana], { v: 4.6, k: 'naslovno' }))
    }
    const uz = (kl: string, s: string, y: number) =>
      pravMm(bok.x, y, 9, 5, kl) + tekstMm(bok.x + 12, y + 3.4, s, { v: 2.5 })
    const materijali: [string, string][] = [
      ['uzorak-f', L('Malter, bijeli', 'Render, white')],
      ['drvo-isp', L('Hrastova obloga, uspravna', 'Oak cladding, vertical')],
      ['krov', L('Ravan crijep, antracit', 'Flat tiles, anthracite')],
      ['staklo', L('Trostruko staklo, okvir antracit', 'Triple glazing, anthracite frame')],
      ['sokla', L('Sokla, lomljeni kamen', 'Plinth, split stone')],
      ['beton-l', L('Podest i stepenik, beton', 'Landing and step, concrete')],
    ]
    return {
      svg:
        dijelovi.join('') +
        tekstMm(bok.x, bok.y + 3.2, L('Materijali', 'Materials'), { v: 3.5, k: 'naslovno' }) +
        materijali.map(([kl, s], i) => uz(kl, s, bok.y + 7 + i * 7.5)).join('') +
        spisak(bok.x, bok.y + 58, bok.w, L('Površine omotača', 'Envelope areas'), [
          [L('Spoljni zidovi, bez otvora', 'External walls, net'), `${br(q.spoljni, 0)} m²`],
          [L('Prozori i staklo', 'Windows and glazing'), `${br(q.zastakljeno)} m²`],
          [L('Kosi krov', 'Pitched roof'), `${br(q.kosi, 0)} m²`],
        ]).s,
      razmjera: '1:100',
    }
  })

  // ---------- šema stolarije ----------
  const VRSTE: Record<string, string> = {
    prozor: L('Prozor, otvara se po vertikali i horizontali', 'Window, tilt and turn'),
    staklo: L('Klizno ili fiksno staklo od poda', 'Sliding or fixed floor-height glazing'),
    ulaz: L('Ulazna vrata sa bočnim staklom', 'Entrance door with side glazing'),
    garaza: L('Sekciona garažna vrata', 'Sectional garage door'),
    vrata: L('Sobna vrata', 'Internal door'),
  }
  list('stolarija', L('Šema prozora i vrata', 'Window and door schedule'), ({ crtez: o, bok }) => {
    const r: string[] = []
    // u 1:50 staje sve do pet redova; polja su iste veličine da se lako čita
    const n = m.stolarija.length
    const kol = Math.max(4, Math.ceil(n / 3))
    const redova = Math.ceil(n / kol)
    const [w, h] = [o.w / kol, o.h / redova]
    const najsire = Math.max(...m.stolarija.map((s) => s.w))
    const kk = najsire * 20 + 12 < w ? 20 : najsire * 10 + 12 < w * 2 ? 10 : 10
    for (const [i, s] of m.stolarija.entries()) {
      const [px, py] = [o.x + (i % kol) * w, o.y + Math.floor(i / kol) * h]
      if (i % kol) r.push(linijaMm(px, py, px, py + h, 'red'))
      if (i >= kol) r.push(linijaMm(px, py, px + w, py, 'red'))
      const c = new Crtez(px + w / 2 + 3 - (s.w * kk) / 2, py + h * 0.5 + (kk === 20 ? 20 : 12), kk, zarez)
      const [z0, z1] = [s.dno, s.dno + s.h]
      const pod = Math.min(0, s.dno)
      c.linija(-0.3, pod, s.w + 0.3, pod, 'l2')
      const p = 0.06
      if (s.vrsta === 'garaza') {
        c.prav(0, s.w, z0, z1, 'stolarija')
        for (let j = 1; j < 5; j++) c.linija(0, z0 + (s.h * j) / 5, s.w, z0 + (s.h * j) / 5, 'l3')
      } else if (s.vrsta === 'vrata') {
        c.prav(0, s.w, z0, z1, 'isp bijelo')
        c.prav(0, s.w, z0, z1, 'l2')
        c.prav(p, s.w - p, z0, z1 - p, 'l3')
        c.krug(s.w - 0.14, z0 + 1.05, 0.5, 'l2')
      } else {
        c.prav(0, s.w, z0, z1, 'stolarija')
        if (s.vrsta === 'ulaz') {
          c.prav(p, 1.02, z0, z1 - p, 'drvo-isp')
          c.prav(1.08, s.w - p, z0 + p, z1 - p, 'staklo')
          c.linija(0.9, z0 + 0.55, 0.9, z0 + 1.75, 'l1')
        } else {
          const polja = s.w > 2.6 ? 3 : s.w > 1.25 ? 2 : 1
          for (let j = 0; j < polja; j++) {
            const [a, b] = [(j * s.w) / polja + p, ((j + 1) * s.w) / polja - p]
            c.prav(a, b, z0 + p, z1 - p, 'staklo')
            if (s.vrsta === 'prozor') {
              const lijevo = j % 2 === 0
              c.poligon(
                lijevo
                  ? [
                      [a, z1 - p],
                      [b, (z0 + z1) / 2],
                      [a, z0 + p],
                    ]
                  : [
                      [b, z1 - p],
                      [a, (z0 + z1) / 2],
                      [b, z0 + p],
                    ],
                'l3 crt',
                false,
              )
              c.poligon(
                [
                  [a, z0 + p],
                  [(a + b) / 2, z1 - p],
                  [b, z0 + p],
                ],
                'l3 crt',
                false,
              )
            } else if (polja > 1 && j < polja - 1) {
              const y = (z0 + z1) / 2
              c.linija(a + 0.2, y, b - 0.2, y, 'l2')
              c.poligon(
                [
                  [b - 0.34, y + 0.07],
                  [b - 0.2, y],
                  [b - 0.34, y - 0.07],
                ],
                'l2',
                false,
              )
            }
          }
        }
      }
      c.lanac('x', [0, s.w], pod - 5 / kk)
      c.lanac('y', s.dno > 0 ? [0, s.dno, z1] : [z0, z1], -6 / kk)
      const mjesta = [
        ...new Set(
          s.svi.flatMap((x) => {
            const [osa, , , l0, l1] = x.zid
            const u = (x.od + x.doMjere) / 2
            return [l0 - 0.2, l1 + 0.2]
              .map((v) => {
                const p2 = osa === 'x' ? m.prostorijaNa(x.etaza, u, v) : m.prostorijaNa(x.etaza, v, u)
                return p2 && (unutra(p2) || !x.spoljni) ? kratko(p2.oznaka) : ''
              })
              .filter(Boolean)
          }),
        ),
      ].join(', ')
      r.push(
        ...c.d,
        `<circle class="mark" cx="${px + 9}" cy="${py + 9}" r="4.4"/>`,
        tekstMm(px + 9, py + 10.2, s.oznaka, { v: 3.3, k: 'jako', sidro: 'middle' }),
        tekstMm(px + 15.5, py + 8.4, `${Math.round(s.w * 100)} × ${Math.round(s.h * 100)} cm`, { v: 3, k: 'jako' }),
        tekstMm(px + 15.5, py + 12.4, `${s.kom} ${L('kom', 'pcs')}`, { v: 2.6 }),
        ...prelom(mjesta, w - 8, 2.2)
          .slice(0, 2)
          .map((x, j) => tekstMm(px + 5, py + h - 5.6 + j * 2.9, x, { v: 2.2, k: 'tiho' })),
      )
    }
    const kom = (v: string) => m.stolarija.filter((s) => s.vrsta === v).reduce((a, s) => a + s.kom, 0)
    const a = spisak(bok.x, bok.y, bok.w, L('Ukupno', 'Totals'), [
      ...(['prozor', 'staklo', 'ulaz', 'garaza', 'vrata'] as const)
        .filter(kom)
        .map((v): Red => [VRSTE[v], `${kom(v)}`]),
      [L('Zastakljena površina', 'Glazed area'), `${br(q.zastakljeno)} m²`],
    ])
    const b = spisak(bok.x, a.y, bok.w, L('Napomene', 'Notes'), [
      [
        L(
          'Mjere su građevinski otvori, gledano spolja. Okvir je manji za 2 cm po strani.',
          'Sizes are structural openings seen from outside. Frames are 2 cm smaller on each side.',
        ),
        '',
      ],
      [L('Visina uz pod je parapet, od gotovog poda.', 'The lower height is the sill, from finished floor.'), ''],
      [
        L('Prije narudžbe se svaki otvor mjeri na licu mjesta.', 'Every opening is measured on site before ordering.'),
        '',
      ],
      [L('Smjer otvaranja bira kupac.', 'Opening direction is chosen by the buyer.'), ''],
    ])
    return { svg: r.join('') + a.s + b.s, razmjera: `1:${1000 / kk}` }
  })

  // ---------- slojevi ----------
  list('slojevi', L('Slojevi zidova, podova i krova', 'Wall, floor and roof build-ups'), ({ crtez: o, bok }) => {
    const svi = Object.entries(SKLOPOVI)
      .filter(([v]) => (v !== 'medju' || spratova > 1) && (v !== 'ravan' || kos))
      .map(([, s]) => s)
    const [w, h] = [o.w / 2, o.h / 3]
    const r: string[] = []
    const crtaj = (s: Sklop, px: number, py: number) => {
      r.push(tekstMm(px + 6, py + 8.6, `${s.oznaka}  ${L(s.me, s.en)}`, { v: 4.2, k: 'naslovno' }))
      const zid = s.oznaka === 'S2' || s.oznaka === 'S3'
      const ukupno = s.slojevi.reduce((a, [, , cm]) => a + cm, 0)
      // 1:10, a viši sklopovi se skrate da stanu
      const kk = Math.min(1, 62 / ukupno) * (zid ? 1.8 : 1)
      let p = zid ? px + 6 : py + 14
      const debljina = (cm: number) => Math.max(cm * kk, 0.7)
      for (const [i, [me, en, cm, l, uz]] of s.slojevi.entries()) {
        const d = debljina(cm)
        const kl = uz === 'izo' ? 'izolacija' : uz === 'beton' ? 'beton' : uz === 'tlo' ? 'sljunak' : 'estrih'
        if (cm) r.push(zid ? pravMm(p, py + 14, d, 62, kl) : pravMm(px + 6, p, 46, d, kl))
        p += d
        const y = py + 17 + i * 8.6
        const red = prelom(`${i + 1}. ${L(me, en)}`, w - 100, 2.6)
        for (const [j, x] of red.entries()) r.push(tekstMm(px + 60, y + j * 3.3, x, { v: 2.6 }))
        r.push(
          tekstMm(px + w - 24, y, cm ? `${br(cm, 2).replace(/[.,]?0+$/, '')} cm` : '–', {
            v: 2.6,
            k: 'broj',
            sidro: 'end',
          }),
          tekstMm(px + w - 7, y, l ? br(l, 3) : '–', { v: 2.6, k: 'broj tiho', sidro: 'end' }),
        )
      }
      r.push(tekstMm(px + w - 7, py + 12.6, 'λ', { v: 2.4, k: 'tiho', sidro: 'end' }))
      const u = koeficijentU(s)
      if (u) r.push(tekstMm(px + 60, py + h - 7, `U = ${br(u, 2)} W/(m²K)`, { v: 3.2, k: 'jako' }))
    }
    for (const [i, s] of svi.entries()) crtaj(s, o.x + (i % 2) * w, o.y + Math.floor(i / 2) * h)
    const a = spisak(bok.x, bok.y, bok.w, L('Toplotna zaštita', 'Thermal performance'), [
      ...svi.flatMap((s): Red[] => {
        const u = koeficijentU(s)
        return u ? [[`${s.oznaka}  ${L(s.me, s.en)}`, `U ${br(u, 2)}`]] : []
      }),
      [L('Prozori, najviše', 'Windows, at most'), `Uw ${br(1, 1)}`],
    ])
    const nap = prelom(
      L(
        'U je izračunat iz slojeva sa lista. U panelu je uračunat i udio drveta. Slojevi idu od gore ka dolje, a kod zidova od unutra ka spolja. Konačne vrijednosti daje elaborat energetske efikasnosti.',
        'U-values are calculated from the listed layers. Panels include the timber share. Layers run top to bottom, and for walls from inside to outside. Final values come from the energy performance report.',
      ),
      bok.w,
      2.4,
    )
      .map((s, i) => tekstMm(bok.x, a.y + 2 + i * 3.4, s, { v: 2.4, k: 'tiho' }))
      .join('')
    return { svg: r.join('') + a.s + nap }
  })

  // ---------- instalacije ----------
  for (const i of m.etaze.keys()) {
    let zbir = { uticnica: 0, sijalica: 0, prekidac: 0, voda: 0 }
    list50(
      `instalacije${i}`,
      `${L('Raspored instalacija', 'Services layout')}${spratova > 1 ? `, ${etazaIme(i)}` : ''}`,
      i,
      (c) => {
        zbir = instalacije(c, m, i, kratko, OZNAKE)
      },
      (o, uspravan) => {
        const redovi: [string, string, string][] = [
          ['uti', L('Utičnica, 30 cm od poda', 'Socket, 30 cm above floor'), String(zbir.uticnica)],
          ['svj', L('Rasvjeta na plafonu ili zidu', 'Ceiling or wall light'), String(zbir.sijalica)],
          ['pre', L('Prekidač, 105 cm od poda', 'Switch, 105 cm above floor'), String(zbir.prekidac)],
          ['vod', L('Izvod vode i odvoda', 'Water and drain point'), String(zbir.voda)],
          ...(i
            ? []
            : ([
                ['odv', L('Glavni odvod ispod ploče, pad 2 %', 'Main drain under slab, 2% fall'), 'Ø110'],
                [OZNAKE.orman, L('Razvodni orman', 'Distribution board'), '1'],
                [OZNAKE.razdjelnik, L('Razdjelnik podnog grijanja', 'Floor heating manifold'), '1'],
                [OZNAKE.pumpa, L('Toplotna pumpa, spolja', 'Heat pump, outside'), '1'],
              ] as [string, string, string][])),
        ]
        const [bx, by, bw] = [o.x, o.y, uspravan ? 92 : o.w]
        const s: string[] = [tekstMm(bx, by + 3.2, L('Oznake', 'Symbols'), { v: 3.5, k: 'naslovno' })]
        for (const [j, [v, opis, n]] of redovi.entries()) {
          const y = by + 10 + j * (uspravan ? 5.6 : 7.4)
          const x = bx + 4
          s.push(
            v === 'uti'
              ? `<g class="el" transform="translate(${x} ${y + 1.5})"><path d="M-1.2 -2.2A1.2 1.2 0 0 0 1.2 -2.2M0 0V-1M-1.2 -1H1.2"/></g>`
              : v === 'svj'
                ? `<g class="el" transform="translate(${x} ${y})"><circle r="1.7"/><path d="M-1.2 -1.2L1.2 1.2M-1.2 1.2L1.2 -1.2"/></g>`
                : v === 'pre'
                  ? `<circle class="el puna" cx="${x - 0.6}" cy="${y + 0.7}" r=".65"/><path class="el" d="M${x - 0.6} ${y + 0.7}l1.6 -1.9l.9 .7"/>`
                  : v === 'vod'
                    ? `<circle class="voda" cx="${x}" cy="${y}" r="1.5"/><circle class="voda puna" cx="${x}" cy="${y}" r=".5"/>`
                    : v === 'odv'
                      ? linijaMm(x - 3.5, y, x + 3.5, y, 'cijev-o')
                      : `<rect class="orman" x="${x - 3.2}" y="${y - 1.9}" width="6.4" height="3.8"/>${tekstMm(x, y + 0.8, v, { v: 2.2, k: 'jako', sidro: 'middle' })}`,
          )
          for (const [q2, red] of prelom(opis, bw - 22, 2.4).entries())
            s.push(tekstMm(bx + 10, y + 0.8 + q2 * 2.9, red, { v: 2.4 }))
          s.push(tekstMm(bx + bw, y + 0.8, n, { v: 2.5, k: 'broj', sidro: 'end' }))
        }
        const nap = L(
          'Raspored je prijedlog za razgovor sa električarem i vodoinstalaterom. U kupatilu i toaletu utičnice su IP44, najmanje 60 cm od kade ili tuša. Presjeke, zaštitu i uzemljenje određuje glavni projekat.',
          'The layout is a starting point for your electrician and plumber. Sockets in bathroom and WC are IP44, at least 60 cm from the bath or shower. Cable sizes, protection and earthing are set in the detailed design.',
        )
        const [nx, ny, nw] = uspravan ? [o.x + 104, o.y + 4, 80] : [o.x, by + 14 + redovi.length * 7.4, o.w]
        return (
          s.join('') +
          prelom(nap, nw, 2.4)
            .map((x, j) => tekstMm(nx, ny + j * 3.4, x, { v: 2.4, k: 'tiho' }))
            .join('')
        )
      },
    )
  }

  // ---------- površine i količine ----------
  list('kolicine', L('Površine i okvirne količine', 'Areas and indicative quantities'), ({ crtez: o, bok }) => {
    const sobe = m.etaze.flatMap((e) => e.prostorije.map((p) => ({ p, e })))
    const obim = (d: Pravougaonik[]) => {
      const [a, b, c2, d2] = [...d].sort((x, y) => povrsinaP([y]) - povrsinaP([x]))[0]
      return `${br(b - a, 2)} × ${br(d2 - c2, 2)}`
    }
    const s = tabela(
      o.x + 6,
      o.y + 14,
      [9, 46, 24, 38, 24],
      ['', L('Prostorija', 'Room'), L('Mjere, m', 'Size, m'), L('Pod', 'Floor'), 'm²'],
      sobe.map(({ p, e }) => [
        String(p.broj),
        `${ime(p.oznaka)}${spratova > 1 ? `, ${etazaIme(p.etaza)}` : ''}`,
        obim(p.dijelovi),
        PODOVI[unutra(p) ? (e.raspored.podovi[p.oznaka] ?? 'parket') : 'kamen'],
        br(povrsinaP(p.dijelovi), 2),
      ]),
      3.1,
      [4],
    )
    const un = povrsinaP(kuca.prostorije.filter(unutra).flatMap((p) => p.dijelovi))
    const na = povrsinaP(kuca.prostorije.filter((p) => !unutra(p)).flatMap((p) => p.dijelovi))
    const z = spisak(
      o.x + 6,
      s.y,
      141,
      L('Zbir', 'Totals'),
      [
        [L('Korisna površina unutra', 'Net internal area'), `${br(un, 2)} m²`],
        [L('Natkriveno napolju', 'Covered outside'), `${br(na, 2)} m²`],
        [L('Zidovi', 'Walls'), `${br(kuca.bruto - un - na, 2)} m²`],
        [L('Bruto površina', 'Gross area'), `${br(kuca.bruto, 2)} m²`],
        [L('Bruto zapremina bez tavana', 'Gross volume without loft'), `${br(q.zapremina, 0)} m³`],
        [L('Broj stambenih jedinica', 'Dwelling units'), '1'],
      ],
      3.1,
    )
    const beton = q.betonTrake + q.betonPloca
    const kom = (v: string) => m.stolarija.filter((x) => x.vrsta === v).reduce((a, x) => a + x.kom, 0)
    const redovi: [string, string, string, string][] = [
      [
        L('Zemljani radovi', 'Groundworks'),
        L('Skidanje humusa 20 cm i iskop temeljnih traka', 'Topsoil strip 20 cm and footing trenches'),
        'm³',
        br(q.iskop, 0),
      ],
      ['', L('Tampon od šljunka 20 cm, zbijen', 'Compacted gravel bed 20 cm'), 'm³', br(q.sljunak, 0)],
      [
        L('Beton', 'Concrete'),
        L('Temeljne trake i stope, C25/30', 'Strip and pad footings, C25/30'),
        'm³',
        br(q.betonTrake),
      ],
      [
        '',
        L('Ploča 15 cm sa terasom i trijemom, C25/30', 'Slab 15 cm incl. terrace and porch, C25/30'),
        'm³',
        br(q.betonPloca),
      ],
      [
        '',
        L('Armatura B500B, oko 90 kg po m³', 'Reinforcement B500B, about 90 kg per m³'),
        'kg',
        br(Math.round((beton * 90) / 50) * 50, 0),
      ],
      [
        L('Zidovi', 'Walls'),
        L('Spoljni paneli 25 cm, bez otvora', 'External panels 25 cm, net of openings'),
        'm²',
        br(q.spoljni, 0),
      ],
      [
        '',
        L('Unutrašnji zidovi 12 cm, bez otvora', 'Internal walls 12 cm, net of openings'),
        'm²',
        br(q.unutrasnji, 0),
      ],
      [
        L('Krov', 'Roof'),
        L('Kosi krov sa crijepom, po kosini', 'Pitched roof with tiles, on slope'),
        'm²',
        br(q.kosi, 0),
      ],
      ...(q.ravni
        ? [
            ['', L('Ravni krov sa membranom', 'Flat roof with membrane'), 'm²', br(q.ravni, 0)] as [
              string,
              string,
              string,
              string,
            ],
          ]
        : []),
      ['', L('Horizontalni oluci', 'Gutters'), 'm', br(q.oluci, 0)],
      [
        L('Otvori', 'Openings'),
        L('Prozori, stakla i ulazna vrata', 'Windows, glazing and entrance door'),
        'm²',
        br(q.zastakljeno),
      ],
      ['', L('Sobna vrata', 'Internal doors'), L('kom', 'pcs'), String(kom('vrata'))],
      ...(kom('garaza')
        ? [['', L('Garažna vrata', 'Garage door'), L('kom', 'pcs'), '1'] as [string, string, string, string]]
        : []),
      [L('Podovi', 'Floors'), PODOVI.parket, 'm²', br(q.pod.parket ?? 0)],
      ['', L('Podne pločice', 'Floor tiles'), 'm²', br(q.pod.plocice ?? 0)],
      ...(q.pod.beton
        ? [['', L('Beton u garaži', 'Garage concrete'), 'm²', br(q.pod.beton)] as [string, string, string, string]]
        : []),
      ['', L('Zidne pločice u kupatilu i toaletu', 'Wall tiles in bathroom and WC'), 'm²', br(q.plocice, 0)],
    ]
    const x2 = o.x + 160
    const kv = tabela(
      x2,
      o.y + 14,
      [28, 100, 14, 24],
      ['', L('Stavka', 'Item'), L('Jed.', 'Unit'), L('Količina', 'Quantity')],
      redovi,
      3.1,
      [3],
    )
    const nap = prelom(
      L(
        'Količine su izračunate iz mjera na ovim listovima, bez rastura. Služe za poređenje ponuda, a ne za narudžbu materijala. Predmjer i predračun su dio glavnog projekta.',
        'Quantities are calculated from the dimensions on these sheets, without waste. Use them to compare quotes, not to order materials. The bill of quantities is part of the detailed design.',
      ),
      bok.w,
      2.5,
    )
      .map((v, i) => tekstMm(bok.x, bok.y + 10 + i * 3.6, v, { v: 2.5, k: 'tiho' }))
      .join('')
    return {
      svg:
        tekstMm(o.x + 6, o.y + 10, L('Površine po prostorijama', 'Areas by room'), { v: 4.6, k: 'naslovno' }) +
        tekstMm(x2, o.y + 10, L('Okvirne količine za ponude', 'Indicative quantities for quotes'), {
          v: 4.6,
          k: 'naslovno',
        }) +
        tekstMm(bok.x, bok.y + 3.2, L('Napomena', 'Note'), { v: 3.5, k: 'naslovno' }) +
        s.s +
        z.s +
        kv.s +
        nap,
    }
  })

  return [
    {
      oznaka: 'naslovni',
      naslov: L('Naslovni list', 'Cover sheet'),
      razmjera: '',
      uspravan: false,
      svg: naslovni(listovi),
    },
    ...listovi,
  ]
}
export type { Model }
