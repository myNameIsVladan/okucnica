# Klipovi za prolazak kroz Lipu

Kling 4.0, Keyframes, 1080p, bez zvuka, jedan izlaz. Kadrovi su u `specs/001-sajt/dizajn/prototip/slike/put/` kao `<stil>-<mjesto>.png`, a stil je `hrast`, `orah` ili `gradski`.

**Provjeren način:** jedan klip od 16 s sa šest ključnih kadrova: ulaz, kuhinja, trpeza, dnevna, **vrata**, terasa. „Vrata“ nijesu mjesto na sajtu, nego pomoćni kadar pred otvorenim kliznim vratima. Bez njega je Kling na zidu desno od zavjese izmislio druga vrata.

> Single continuous shot, no cuts. Interior of a small modern house. The camera walks slowly at eye level from the entrance toward the kitchen with the window above the sink, turns smoothly right to the dining table, then on to the living room with the sofa, then straight forward past the sofa toward the only glass sliding door between the two curtains. The right glass panel is slid open. The camera goes through that opening and stops on the covered terrace, looking at the round table and the garden. The wall right of the curtain is a plain solid wall with no other door. Smooth stabilized gimbal movement, constant slow speed, level horizon, straight verticals, wide lens. Walls, furniture, cabinets and curtains stay fixed and keep their exact shape and material. No people, no text, no morphing, no new objects, no second door. Warm late afternoon sunlight, steady exposure. Photorealistic footage. Silent.

Preuzimanje: Download → uključiti **Remove Watermark** (dio paketa) → Video. Ako MP4 ne stigne, probati MOV.

## Napravljeno 2026-12-25 (postojeći krediti, bez kupovine)

| Klip | Trajanje | Kredita | Fajl u `izvor/kling/` |
|---|---|---|---|
| Hrast, ulaz do kuhinje (proba) | 5 s | 75 | `hrast-ulaz-kuhinja-5s.mov` |
| Hrast, kuhinja do terase | 12 s | 180 | `hrast-kuhinja-terasa-12s.mp4` (koristi se samo do dnevne) |
| Hrast, dnevna, vrata, terasa | 5 s | 75 | `hrast-dnevna-vrata-terasa-5s.mp4` |
| Orah i kamen, cijeli put | 16 s | 240 | `orah-ceo-16s.mp4` |
| Gradski, cijeli put | 16 s | 240 | `gradski-ceo-16s-720p.mp4` (poslat preko telefona, smanjen na 1280×720; **original od 1080p preuzeti sa Klinga prije objave**, pa ponoviti komandu) |

Ukupno 810 od 826 kredita, ostalo 16. Cijena je 15 kredita po sekundi, dakle 240 po stilu kuće.

```
node izrada/video.mjs lipa hrast izvor/kling/hrast-ulaz-kuhinja-5s.mov@1-120 izvor/kling/hrast-kuhinja-terasa-12s.mp4@1-140 izvor/kling/hrast-dnevna-vrata-terasa-5s.mp4@1-120
node izrada/video.mjs lipa orah izvor/kling/orah-ceo-16s.mp4@1-381
node izrada/video.mjs lipa gradski izvor/kling/gradski-ceo-16s-720p.mp4
```

## Drugi dio obilaska (čeka Vladanovo „da“ za kredite)

Film sada ide od ulaza do terase. Za hodnik, tri spavaće sobe, kupatilo, toalet i garažu postoje ključni kadrovi u `specs/001-sajt/dizajn/prototip/slike/obilazak/` (`<stil>-<soba>.png`, `garaza.png`), snimljeni sa vrata sobe. Procjena: još jedan klip od 16 s po stilu, 240 kredita, za sva tri stila 720. Prvo samo Hrast i lan, pa ostali tek kad je dobar.

## Budžet

Vladan je 2026-12-25 odredio budžet od 20 € za Kling. **Svaka kupovina kredita i dalje traži njegovo „da“, sa količinom i cijenom.** Dodatni krediti: 1 $ = 66 kredita. Po jedan prolazak za Dunju, Orah i Brezu: 3 × 240 = 720 kredita, oko 11 $, bez ponavljanja.
