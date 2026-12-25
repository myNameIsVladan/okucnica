import * as THREE from 'three'
import { BOJE } from '../podaci/boje'
import type { Izbori } from '../podaci/tipovi'

type Trojka = [number, number, number]

// Svjetlo je izmjereno prema osunčanoj i sjenovitoj fasadi na fotografiji, pa 3D i slika imaju isti ton.
const DAN = {
  sunce: 1.78,
  bojaSunca: [1, 0.86, 0.68] as Trojka,
  nebo: [1.58, 1.13, 1.02] as Trojka,
  odsjaj: 0.45,
  sijalica: [0.5, 0.48, 0.44] as Trojka,
  zavjesa: [0, 0, 0] as Trojka,
  zid: [0, 0, 0] as Trojka,
  staklo: [0, 0, 0] as Trojka,
  providnost: 0.42,
}
const VECE: typeof DAN = {
  sunce: 0.12,
  bojaSunca: [0.6, 0.7, 1],
  nebo: [0.34, 0.315, 0.37],
  odsjaj: 0.2,
  sijalica: [3, 2.1, 1.2],
  zavjesa: [0.62, 0.36, 0.15],
  zid: [0.4, 0.22, 0.09],
  staklo: [0.16, 0.085, 0.03],
  providnost: 0.22,
}
export const svjetlo = (mjesto: Izbori['mjesto']) => (mjesto === 'vece' ? VECE : DAN)

const boja = (c: Trojka) => new THREE.Color(...c)

const SUM_TRAVE = `varying vec2 vP;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float sm(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}`

const TRAVA = `diffuseColor.a=smoothstep(22.,12.,length(vP-vec2(6.,-5.5)));
float g1=sm(vP*.55)*.6+sm(vP*1.7+7.)*.4,g2=sm(vP*.28+19.);
diffuseColor.rgb*=mix(vec3(.74,.80,.78),vec3(1.24,1.18,1.2),g1);
diffuseColor.rgb*=mix(vec3(1.),vec3(1.25,1.04,1.1),smoothstep(.66,.95,g2)*.5);`

const ZASICENOST = `#include <map_fragment>
vec3 q=diffuseColor.rgb/max(diffuse,vec3(.001));
diffuseColor.rgb=mix(vec3(dot(q,vec3(.2126,.7152,.0722))),q,zas)*diffuse;`

export interface Teksture {
  drvo: THREE.Texture
  beton: THREE.Texture
  trava: THREE.Texture
}

/** Materijali po imenima iz modela. Meko svjetlo neba je upisano u boju tačaka (rgb), a ton komada u četvrti kanal. */
export function napraviMaterijale({ drvo, beton, trava }: Teksture) {
  const nebo = { value: new THREE.Vector3(1, 1, 1) }
  const zasicenost = { value: 1 }
  const obican = (o: THREE.MeshStandardMaterialParameters) =>
    new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0, vertexColors: true, ...o })

  const m = {
    fasada: obican({ roughness: 0.95 }),
    krov: obican({ roughness: 0.62 }),
    obloga: obican({ map: drvo, roughness: 0.72 }),
    alu: obican({ roughness: 0.42 }),
    garaza: obican({ roughness: 0.5 }),
    kamen: obican({ color: boja([0.17, 0.17, 0.175]) }),
    beton: obican({ map: beton, color: boja([1.5, 1.45, 1.38]) }),
    prilaz: obican({ map: beton, color: boja([1.77, 1.53, 1.5]) }),
    tlo: obican({ map: trava, transparent: true, roughness: 1, color: boja([0.5, 0.53, 0.078]) }),
    lim: obican({ color: boja([0.028, 0.03, 0.034]), roughness: 0.45 }),
    crna: obican({ color: boja([0.012, 0.012, 0.013]), roughness: 0.5 }),
    sljunak: obican({ color: boja([0.24, 0.24, 0.24]) }),
    zid: obican({ color: boja([0.5, 0.47, 0.42]) }),
    zavjesa: obican({ color: boja([0.8, 0.77, 0.7]), side: THREE.DoubleSide }),
  }
  const sijalica = new THREE.MeshBasicMaterial()
  const staklo = new THREE.MeshPhysicalMaterial({
    color: boja([0.03, 0.04, 0.045]),
    roughness: 0.03,
    transparent: true,
    envMapIntensity: 1.1,
    ior: 1.7,
  })

  for (const [ime, materijal] of Object.entries(m)) {
    const [drveno, travnato] = [ime === 'obloga', ime === 'tlo']
    materijal.customProgramCacheKey = () => (drveno || travnato ? ime : 'osnovni')
    materijal.onBeforeCompile = (s) => {
      s.uniforms.nebo = nebo
      if (drveno) s.uniforms.zas = zasicenost
      const uvod = `uniform vec3 nebo;${drveno ? 'uniform float zas;' : ''}${travnato ? SUM_TRAVE : ''}\n`
      s.fragmentShader =
        uvod +
        s.fragmentShader
          .replace('#include <map_fragment>', drveno ? ZASICENOST : '#include <map_fragment>')
          .replace('#include <color_fragment>', `diffuseColor.rgb*=vColor.a;${travnato ? TRAVA : ''}`)
          .replace(
            '#include <lights_fragment_end>',
            `#include <lights_fragment_end>
            vec3 am=vColor.rgb*2.6*nebo;
            reflectedLight.indirectDiffuse=am*material.diffuseColor;
            reflectedLight.indirectSpecular*=clamp(dot(am,vec3(.33))*2.2,0.,1.);`,
          )
      if (travnato)
        s.vertexShader = `varying vec2 vP;\n${s.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nvP=(modelMatrix*vec4(position,1.)).xz;',
        )}`
    }
  }

  const poImenu: Record<string, THREE.Material> = { ...m, sijalica, staklo, streha: m.fasada, plafon: m.fasada }

  return {
    prilaz: m.prilaz,
    /** Materijal za dio modela; ono što nema svoj materijal je unutrašnji zid. */
    za: (ime: string) => poImenu[ime] ?? m.zid,
    oboji(izbori: Izbori) {
      const postavi = (x: THREE.MeshStandardMaterial, [r, g, b]: readonly number[], puta = 1) =>
        x.color.setRGB(r * puta, g * puta, b * puta)
      const obloga = BOJE.obloga[izbori.obloga].model
      const stolarija = BOJE.stolarija[izbori.stolarija].model
      postavi(m.fasada, BOJE.fasada[izbori.fasada].model)
      postavi(m.krov, BOJE.krov[izbori.krov].model)
      postavi(m.obloga, obloga)
      postavi(m.alu, stolarija)
      postavi(m.garaza, stolarija, 1.2)
      zasicenost.value = obloga[3]
      const s = svjetlo(izbori.mjesto)
      nebo.value.set(...s.nebo)
      sijalica.color.setRGB(...s.sijalica)
      m.zavjesa.emissive.setRGB(...s.zavjesa)
      m.zid.emissive.setRGB(...s.zid)
      staklo.emissive.setRGB(...s.staklo)
      staklo.opacity = s.providnost
    },
  }
}
