import { BOJE, type Rgba } from '../podaci/boje'
import type { Izbori, Mjesto, PunaKuca } from '../podaci/tipovi'
import { isjecak } from './kadar'
import { animator } from './kretanje'

// Fotografija se boji u pregledaču: maska kaže gdje je fasada (crveni kanal), drvo (zeleni) i krov (plavi),
// a donja polovina maske gdje je stolarija i kako je osjenčena (izrada/maske.py). Mijenja se samo boja,
// pa sjenke i struktura materijala ostaju.
const VERTEX = `attribute vec2 p;varying vec2 u;uniform vec4 k;
void main(){u=k.xy+(p*vec2(.5,-.5)+.5)*k.zw;gl_Position=vec4(p,0,1);}`

const FRAGMENT = `precision highp float;
varying vec2 u;
uniform sampler2D A,B,mA,mB;
uniform float t;
uniform vec4 fasada,obloga,krov,stolarija;
uniform vec2 par;
vec3 lin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
vec3 srgb(vec3 c){c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
vec3 oboji(sampler2D F,sampler2D M,float y){
  vec3 I=lin(texture2D(F,u).rgb);
  vec3 m=texture2D(M,vec2(u.x,u.y*.5)).rgb;
  vec2 s=texture2D(M,vec2(u.x,u.y*.5+.5)).rg;
  float Y=dot(I,vec3(.2126,.7152,.0722));
  vec3 o=I+m.r*(mix(vec3(Y),I,fasada.a)*fasada.rgb-I)+m.g*(mix(vec3(Y),I,obloga.a)*obloga.rgb-I)+m.b*(mix(vec3(Y),I,krov.a)*krov.rgb-I);
  return o+s.r*stolarija.a*(s.g*2.6*stolarija.rgb*y-I);
}
void main(){
  vec3 a=oboji(A,mA,par.x);
  if(t>0.)a=mix(a,oboji(B,mB,par.y),t);
  gl_FragColor=vec4(srgb(a),1);
}`

const UNIFORME = ['k', 'A', 'B', 'mA', 'mB', 't', 'fasada', 'obloga', 'krov', 'stolarija', 'par'] as const
const DIO = ['fasada', 'obloga', 'krov', 'stolarija'] as const
type Boje = Record<(typeof DIO)[number], Rgba>
/** Naselja, i "siva": ista kuća pod krovom, na kojoj se boji samo krov. */
type Scena = Mjesto | 'siva'

const boje = (izbori: Izbori): Boje => ({
  fasada: [...BOJE.fasada[izbori.fasada].foto],
  obloga: [...BOJE.obloga[izbori.obloga].foto],
  krov: [...BOJE.krov[izbori.krov].foto],
  stolarija: [...BOJE.stolarija[izbori.stolarija].foto],
})

const ucitaj = (adresa: string) =>
  new Promise<HTMLImageElement>((gotovo, greska) => {
    const slika = new Image()
    slika.onload = () => gotovo(slika)
    slika.onerror = () => greska(new Error(`Slika se nije učitala: ${adresa}`))
    slika.src = adresa
  })

interface Dijelovi {
  pozornica: HTMLElement
  platno: HTMLCanvasElement
  /** Obična fotografija ispod platna: prva slika, i zamjena kad grafika ne radi. */
  rezerva: HTMLImageElement
  /** Manje slike, za snimak od 1200 px. */
  mala?: boolean
}

export function napraviFotografiju(
  { pozornica, platno, rezerva, mala: trazeno }: Dijelovi,
  kuca: PunaKuca,
  pocetni: Izbori,
) {
  const put = `/media/${kuca.oznaka}`
  // telefon dobija manju sliku, istu onu koju je pregledač već učitao za prvi prikaz
  const mala = trazeno || rezerva.currentSrc.includes('-1100') ? '-1100' : ''
  const slikaNaselja = (s: Scena) =>
    s === 'siva' ? `${put}/faze/faza-6-krov${mala}.webp` : `${put}/naselja/${s}${mala}.webp`
  const slikaMaske = (s: Scena) => `${put}/naselja/maska-${s === 'siva' ? 'ravnica' : s}.webp`

  const gl = platno.getContext('webgl', { alpha: false, antialias: false })
  let izbori = pocetni
  let sad = boje(pocetni)
  let iz: Scena = pocetni.mjesto
  let ka: Scena | null = null
  let prelaz = 0
  let isj = [0, 0, 1, 1]
  let teksture: Partial<Record<Scena, Promise<WebGLTexture[]>>> = {}
  let u = {} as Record<(typeof UNIFORME)[number], WebGLUniformLocation | null>
  const { kreni, prekini } = animator()

  const radi = () => gl !== null && !gl.isContextLost()

  function pokreni() {
    if (!gl) return
    const program = gl.createProgram()
    for (const [vrsta, kod] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, FRAGMENT],
    ] as const) {
      const s = gl.createShader(vrsta)
      if (!s) return
      gl.shaderSource(s, kod)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost())
        throw new Error(gl.getShaderInfoLog(s) ?? 'Program za bojenje se nije preveo')
      gl.attachShader(program, s)
    }
    gl.linkProgram(program)
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const p = gl.getAttribLocation(program, 'p')
    gl.enableVertexAttribArray(p)
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0)
    u = Object.fromEntries(UNIFORME.map((n) => [n, gl.getUniformLocation(program, n)])) as typeof u
    ;(['A', 'mA', 'B', 'mB'] as const).forEach((n, i) => {
      gl.uniform1i(u[n], i)
    })
    teksture = {}
  }

  function scena(s: Scena): Promise<WebGLTexture[]> {
    if (!gl || !radi()) return Promise.resolve([])
    teksture[s] ??= Promise.all([ucitaj(slikaNaselja(s)), ucitaj(slikaMaske(s))])
      .then((slike) =>
        slike.map((slika) => {
          const t = gl.createTexture()
          gl.activeTexture(gl.TEXTURE7)
          gl.bindTexture(gl.TEXTURE_2D, t)
          gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE)
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, slika)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
          return t
        }),
      )
      .catch((g) => {
        delete teksture[s]
        throw g
      })
    return teksture[s]
  }

  /** Bez grafike ostaje obična fotografija izabranog naselja. */
  function zamjena() {
    pozornica.classList.add('bezboja')
    rezerva.removeAttribute('srcset')
    rezerva.src = slikaNaselja(izbori.mjesto)
  }

  async function crtaj() {
    if (!gl || !radi()) return zamjena()
    const [a, b] = await Promise.all([scena(iz), scena(ka ?? iz)])
    if (a.length < 2 || b.length < 2) return
    ;[a[0], a[1], b[0], b[1]].forEach((t, i) => {
      gl.activeTexture(gl.TEXTURE0 + i)
      gl.bindTexture(gl.TEXTURE_2D, t)
    })
    gl.viewport(0, 0, platno.width, platno.height)
    gl.uniform4f(u.k, isj[0], isj[1], isj[2], isj[3])
    gl.uniform1f(u.t, prelaz)
    for (const d of DIO) gl.uniform4f(u[d], ...sad[d])
    const [p, q] = [iz, ka ?? iz].map((s) => kuca.svjetlo[s === 'siva' ? 'ravnica' : s])
    gl.uniform2f(u.par, p.s, q.s)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  function velicina() {
    const w = pozornica.clientWidth
    const h = pozornica.clientHeight
    if (!w || !h) return
    const gustina = Math.min(devicePixelRatio, 2)
    const i = isjecak(w, h)
    platno.width = Math.round(w * gustina)
    platno.height = Math.round(h * gustina)
    isj = [i.x / i.punaSirina, i.y / i.punaVisina, w / i.punaSirina, h / i.punaVisina]
    return crtaj()
  }

  const zavrsiPrelaz = () => {
    if (ka && prelaz > 0.5) iz = ka
    ka = null
    prelaz = 0
  }

  async function promijeni(novi: Izbori, kljuc: keyof Izbori) {
    izbori = novi
    if (!radi()) return zamjena()
    if (kljuc === 'mjesto') {
      await scena(novi.mjesto)
      if (izbori.mjesto !== novi.mjesto) return
      zavrsiPrelaz()
      sad = boje(izbori)
      if (novi.mjesto === iz) return crtaj()
      ka = novi.mjesto
      const gotovo = await kreni(700, (x) => {
        prelaz = x
        crtaj()
      })
      if (!gotovo) return
      iz = novi.mjesto
      ka = null
      prelaz = 0
      return crtaj()
    }
    zavrsiPrelaz()
    iz = novi.mjesto
    const od = structuredClone(sad)
    const cilj = boje(novi)
    // stolarija se vraća na prvobitnu tako što joj nestaje udio, a ne tako što prolazi kroz crno
    if (!cilj.stolarija[3]) cilj.stolarija = [od.stolarija[0], od.stolarija[1], od.stolarija[2], 0]
    else if (!od.stolarija[3]) od.stolarija = [cilj.stolarija[0], cilj.stolarija[1], cilj.stolarija[2], 0]
    await kreni(420, (x) => {
      for (const d of DIO) sad[d] = od[d].map((v, i) => v + (cilj[d][i] - v) * x) as Rgba
      crtaj()
    })
  }

  platno.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    prekini()
    zamjena()
  })
  platno.addEventListener('webglcontextrestored', async () => {
    pokreni()
    iz = izbori.mjesto
    ka = null
    prelaz = 0
    sad = boje(izbori)
    await crtaj()
    pozornica.classList.remove('bezboja')
  })

  pokreni()
  new ResizeObserver(velicina).observe(pozornica)

  return {
    promijeni,
    /** Prvo crtanje; dok ne završi, vidi se obična fotografija ispod. */
    async pokazi() {
      if (!radi()) return zamjena()
      await velicina()
      pozornica.classList.add('spremna')
    },
    /** Unaprijed učitava ostala naselja, da prelaz bude odmah. */
    pripremi: (mjesta: readonly Mjesto[]) => Promise.allSettled(mjesta.map(scena)),
    /** Slika cijele kuće u izabranim bojama; prazno ako grafika ne radi. */
    async snimi(novi: Izbori, s: Scena = novi.mjesto): Promise<string> {
      if (!gl || !radi()) return ''
      await scena(s)
      izbori = novi
      iz = s
      ka = null
      prelaz = 0
      sad = boje(izbori)
      if (s === 'siva') Object.assign(sad, { fasada: [1, 1, 1, 1], obloga: [1, 1, 1, 1], stolarija: [0, 0, 0, 0] })
      platno.width = 1200
      platno.height = 675
      isj = [0, 0, 1, 1]
      await crtaj()
      return platno.toDataURL('image/jpeg', 0.86)
    },
  }
}

export type Fotografija = ReturnType<typeof napraviFotografiju>

/** Slika kuće u boji za upit i ponudu, na platnu koje se ne vidi. Snima jednu po jednu. */
export function napraviSnimatelja(kuca: PunaKuca, pocetni: Izbori) {
  let foto: Fotografija | null = null
  let red: Promise<string> = Promise.resolve('')
  return (izbori: Izbori, scena?: Scena) => {
    foto ??= napraviFotografiju(
      {
        pozornica: document.createElement('div'),
        platno: document.createElement('canvas'),
        rezerva: new Image(),
        mala: true,
      },
      kuca,
      pocetni,
    )
    const f = foto
    red = red.catch(() => '').then(() => f.snimi(izbori, scena))
    return red
  }
}
