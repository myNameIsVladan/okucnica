import { MIRNO } from './kretanje'

export interface Premotavanje {
  /** Milisekunde od zahtjeva do prikazanog kadra. */
  kasnjenje: number
}

/**
 * Vodi video skrolom: napredak 0 do 1 postaje mjesto u klipu.
 * Traži nov kadar tek kad je prethodni stigao, pa se zahtjevi ne gomilaju ni na sporom telefonu.
 */
export function vodiVideo(video: HTMLVideoElement, naKadar?: (p: Premotavanje) => void) {
  let cilj = 0
  let sad = 0
  let poslato = 0
  let ceka = false
  let radi = false

  video.muted = true
  video.playsInline = true
  video.preload = 'auto'
  video.addEventListener('seeked', () => {
    ceka = false
    naKadar?.({ kasnjenje: performance.now() - poslato })
  })

  function korak() {
    if (!radi) return
    // blago kašnjenje izglađuje točkić miša; uz smanjeno kretanje ide pravo na mjesto
    sad = MIRNO ? cilj : sad + (cilj - sad) * 0.22
    if (Math.abs(cilj - sad) < 0.0005) sad = cilj
    const vrijeme = sad * Math.max(0, (video.duration || 0) - 0.05)
    if (!ceka && video.readyState >= 2 && Math.abs(video.currentTime - vrijeme) > 0.02) {
      ceka = true
      poslato = performance.now()
      video.currentTime = vrijeme
    }
    if (sad === cilj && !ceka) radi = false
    else requestAnimationFrame(korak)
  }

  return {
    /** iPhone prikazuje kadrove tek poslije prvog puštanja, pa se video nakratko pokrene. */
    async pripremi() {
      try {
        await video.play()
      } catch {
        // štednja baterije može da zabrani puštanje; premotavanje i tada obično radi
      }
      video.pause()
    },
    /** Pravo na mjesto, bez putovanja od početka klipa. */
    skoci(napredak: number) {
      sad = cilj = Math.max(0, Math.min(1, napredak))
      ceka = true
      poslato = performance.now()
      // na nuli je kadar već tu, pa bez malog pomaka „seeked“ ne bi stigao
      video.currentTime = Math.max(0.001, sad * Math.max(0, (video.duration || 0) - 0.05))
    },
    postavi(napredak: number) {
      cilj = Math.max(0, Math.min(1, napredak))
      if (!radi) {
        radi = true
        requestAnimationFrame(korak)
      }
    },
  }
}
