# Zadaci: Okućnica, sajt za montažne kuće

> Cjelina: 001-sajt | Kreirano: 2026-12-25
> Ulaz: `plan.md`, `spec.md`, `dizajn/dizajn.md`, `model-podataka.md`, `ugovori/`, `istrazivanje.md`

`[P]` = može uporedo sa drugim zadacima. `[USn]` = priča iz speca. P = `specs/001-sajt/dizajn/prototip/`.
Poslije svakog zadatka prolaze `pnpm provjeri` (Biome, tipovi, Vitest) i `pnpm build`.

## Faza 1: Postavljanje (etapa 0)
- [X] T001 Projekat: `package.json`, `astro.config.mjs`, `tsconfig.json`, struktura foldera iz plana → provjera: `pnpm build` prolazi
- [X] T002 [P] `biome.json`, `vitest.config.ts`, `playwright.config.ts`, `.env.example`, `.gitignore`, skripta `pnpm provjeri`
- [X] T003 [P] Stilovi: `src/stil/tokeni.css` bez izmjene, `osnova.css` i `ekrani.css` iz prototipa, pisma u `public/pisma/` → provjera: tokeni isti kao u P
- [X] T004 [P] Slike Lipe iz P u `public/media/lipa/`, uzorci u `public/uzorci/`; popis u `izrada/README.md`

## Faza 2: Temelji (etapa 0, blokira sve priče)
- [X] T005 [P] Testovi: `src/racun/cijena.test.ts`, `link.test.ts`, `povrsine.test.ts` (moraju prvo da padnu)
- [X] T006 Podaci: `src/podaci/tipovi.ts`, `boje.ts`, `kuce/lipa.ts`, `kartice.ts`, `faze.ts` po `model-podataka.md`
- [X] T007 Logika: `src/racun/cijena.ts`, `link.ts`, `povrsine.ts` → provjera: T005 prolazi
- [X] T008 `src/tekst/me.ts` i `src/tekst/index.ts`: svi tekstovi na jednom mjestu, sa tipom koji će važiti i za engleski
- [X] T009 `src/raspored/Stranica.astro`: zaglavlje, podnožje, preskoči na sadržaj, `noindex` prema `INDEKSIRANJE` (FR-023, NFR-005); `404.astro`
- [X] T010 `src/kuca/izbori.ts`: stanje izbora iz adrese i nazad u adresu; veze nose izbore na druge stranice (FR-010)
- [X] T011 [P] Probni klip iz 3D modela: `izrada/proba-skrola/` (Blender → ffmpeg, ključni kadar na 4, telefon i računar)
- [X] T012 `src/kuca/skrol-video.ts` i skrivena stranica `/proba-skrola` sa mjeračem kašnjenja → provjera: mjerenje na računaru (urađeno: najsporijih 10 % je 5 ms, i sa 4 puta sporijim procesorom), **ostaje proba na Vladanovom telefonu** *(2026-12-26: mjerenje završeno, probna stranica i klipovi uklonjeni)*

**Kontrolna tačka:** stranica sa stilom radi, testovi prolaze, proba skrola je spremna za telefon.

## Faza 3: US1: Vidim kuću u naselju i pravim svoju verziju (P1) 🎯 MVP (etapa 1)
**Cilj:** Lipa u četiri naselja, sve boje, 3D iz istog kadra.
**Samostalna provjera:** `/kuce/lipa` se može pokazati bez ostatka sajta.

### Testovi
- [X] T013 [P] [US1] `testovi/lipa-spolja.spec.ts`: slika odmah, naselje čuva boje, svaka vrsta boje, 3D i povratak, adresa, bez WebGL-a, 375 i 1440 px

### Implementacija
- [X] T014 [US1] `src/kuca/fotografija.ts`: bojenje fotografije (WebGL), prelaz naselja, izgubljena grafika
- [X] T015 [US1] `src/kuca/model3d.ts`: 3D u istom kadru, okolina, povratak; učitava se tek na povlačenje ili dodir (plan, performanse)
- [X] T016 [US1] `izrada/model.mjs`: `lipa.glb` na najviše 1,5 MB (gltf-transform) → provjera: kadar prije i poslije, prosječna razlika ispod 1 %
- [X] T017 [US1] `src/dijelovi/PrviEkran.astro`, `Izbori.astro` i `src/kuca/prvi-ekran.ts` po `P/ekrani/prvi.js`
- [X] T018 [US1] `src/pages/kuce/[kuca].astro` i `src/pages/index.astro` sa prvim ekranom (FR-001 do FR-005)
- [X] T019 [US1] Dotjerati mrlje na zidovima i ivice prozora iz probe: maske i slike u `public/media/lipa/` → provjera: uvećani isječci sve tri boje stolarije u sva četiri naselja
- [X] T020 [US1] Slike u više veličina (`izrada/slike.py`), manja pisma (`izrada/pisma.py`), prva slika unaprijed → provjera: SC-001 u Lighthouseu na telefonu (urađeno 2026-12-25: 97, kuća vidljiva za 2,5 s, pristupačnost 100)

**Kontrolna tačka:** US1 radi samostalno → Vladan pregledao i odobrio 2026-12-25.

## Faza 4: US2: Znam okvirnu cijenu i šaljem upit (P1) (etapa 2)
**Cilj:** cijena prati izbore, a upit stiže sa svim izborima.
**Samostalna provjera:** poslat upit stiže na mejl sa tačnom cijenom.

### Testovi
- [X] T021 [P] [US2] `src/racun/upit.test.ts`, `sazetak.test.ts`: pravila iz `ugovori/upit.md` i `link.md`
- [X] T022 [P] [US2] `testovi/upit.spec.ts`: upisani izbori, greške, uspjeh, neuspjeh, kartica bez pune stranice

### Implementacija
- [X] T023 [US2] `src/racun/upit.ts` (zod) i `sazetak.ts`
- [X] T024 [US2] `src/pages/api/upit.ts`: cijena na serveru, robot, porijeklo, 5 na sat, Resend, zapis bez ličnih podataka (FR-007, FR-008)
- [X] T025 [US2] `src/pages/upit.astro` i `src/kuca/upit-strana.ts` po `P/ekrani/upit.html` (FR-024)
- [X] T026 [US2] WhatsApp, Viber i kopiranje sažetka (FR-009)
- [X] T027 [US2] `src/dijelovi/Ponuda.astro` (šta ulazi u cijenu) i `Zavrsno.astro` na stranici kuće (FR-006)
- [X] T028 [P] [US2] `src/pages/privatnost.astro`; `izrada/gmail-brisanje.gs` sa uputstvom, uključuje je Vladan (NFR-004)
- [X] T029 [US2] Demo način: bez podešavanja upit prođe provjeru, ne šalje se, i to piše kupcu; WhatsApp i Viber otvaraju poruku bez broja. Pravih 10 probnih upita (SC-007) tek kad Vladan odluči da se slanje uključi *(odluka 2026-12-25)*

**Kontrolna tačka:** upit stiže → pokazati Vladanu.

**Napomena 2026-12-25:** poslije dodavanja cijena kuća se na sporoj mreži vidi za 2,9 s (bilo 2,5; bez slike sive faze 2,7). Ta slika se učitava rano jer je zasad odmah ispod prvog ekrana. Ponovo izmjeriti kad između dođu prolazak i osnova, i na serveru gdje je uključeno sažimanje; SC-001 mora biti ispunjen prije objave.

## Faza 5: US4, US5, US6: osnova, faze, ponuda (P2) (etapa 3)
- [X] T030 [P] [US4] `src/kuca/maketa.ts` i `osnova3d.ts`; raspored makete ide u podatke kuće da važi za sve četiri. **Ispravka iz prototipa:** između dnevne i spavaće sobe 2 fali zid (x 5,35 do 6,47, y 10,95 do 11,07), a ormar stoji u otvoru; dodati zid, ormar pomjeriti uz hodnik, slika makete se pravi ponovo
- [X] T031 [US4] `src/dijelovi/Osnova.astro` i `src/kuca/osnova-strana.ts`: oznake, izbor sobe, površine, slika bez 3D-a (FR-016, FR-017)
- [X] T032 [P] [US5] `src/dijelovi/Faze.astro` i `src/kuca/faze.ts`: osam faza, oba smjera, niz slika uz smanjeno kretanje (FR-018)
- [X] T033 [P] [US6] Fotografije za osam kartica: uputstva, izrada, izbor u `public/kartice/` → Vladan bira izgled (sve odobrene 2026-12-25; Dunja, Orah i Breza su samo prvi predlog do svojih modela)
- [X] T034 [US6] `src/dijelovi/Kartica.astro`, `src/pages/kuce/index.astro`, filteri u adresi (FR-019, FR-021)
- [X] T035 [US6] Početna do kraja: četiri kuće, faze, završni dio
- [X] T036 [P] `testovi/ponuda.spec.ts`, `osnova.spec.ts`, `faze.spec.ts`

**Kontrolna tačka:** početna i ponuda su gotove → Vladan bira izgled osam kuća.

**Napomena 2026-12-25:** sa sažimanjem kao na serveru najveći kadar na sporoj mreži stiže za 3,1 s na početnoj, 2,9 s na Lipi i 2,7 s u ponudi; ocjene su 93 do 96, pristupačnost 100. Cilj od 2,5 s (SC-001) još nije ispunjen i mora biti prije objave. Prvo probati: manja prva fotografija za telefon i kasnije učitavanje slika ispod prvog ekrana.

## Faza 6: US3: Prolazim kroz kuću (P1, poslije osnove jer koristi maketu) (etapa 4)
- [X] T037 [P] [US3] `testovi/prolazak.spec.ts`: smjer, naziv prostorije, stil zadržava mjesto, preskakanje, bez videa
- [X] T038 [US3] Slike svih soba u sva tri stila iz istih vodiča, izmjereno poklapanje (FR-011, FR-014, NFR-003). Pet mjesta i pet soba u tri stila, 2026-12-25; soba 2 ponovljena prema novoj osnovi
- [X] T039 [US3] `src/dijelovi/Prolazak.astro` i `src/kuca/prolazak.ts` sa slikama koje se pretapaju (FR-012, FR-013, FR-015)
- [X] T040 [US3] Pregled probnog Kling klipa; obračun kredita (15 po sekundi). Vladan dao budžet od 20 €; za Lipu je bilo dovoljno postojećih kredita, bez kupovine
- [X] T041 [US3] Ključni kadrovi i tekst; umjesto 12 klipova od 5 s po jedan klip od 16 s za stil (Hrast i lan iz tri dijela)
- [X] T042 [US3] `izrada/video.mjs` (ključni kadrovi, telefon do 2 MB) i zamjena slika videom (FR-024). Sva tri stila su gotova; Gradski je za sada iz kopije od 720p, original od 1080p preuzeti prije objave

**Kontrolna tačka:** prolazak radi u sva tri stila, sa videom ili bez njega.

**Napomena 2026-12-25:** prolazak radi sa slikama koje se približavaju i pretapaju. Kadrovi su birani na jednoj putanji, pa su isti kadrovi početak i kraj Kling klipova: tekstovi za svih 12 su u `izrada/kling.md`, a proba (ulaz do kuhinje, najveći okret) u `kling-proba/`. Probano je i kretanje kroz fotografije projektovane na maketu (`dizajn/prototip/proba/projekcija.html`): prostor je tačan, ali na sredini puta ostaju rupe i duple ivice kod stolica, zavjesa i lampi, pa nije za sajt.

## Faza 7: Pregled Lipe (etapa 5)
- [X] T042a [US3] Obilazak kao posebna stranica `/obilazak/lipa` po uzoru na Staru Varoš; na stranici kuće samo slike svih prostorija (FR-012 do FR-015, odluka Vladana 2026-12-25)
- [X] T042b [US3] Fotografije hodnika, toaleta i garaže i ravni kadrovi spavaćih soba i kupatila, u sva tri stila (FR-012, FR-014, NFR-003)
- [X] T042c [US3] Film i za hodnik, spavaće sobe, kupatilo, toalet i garažu, bez Klinga: `izrada/hod.mjs` projektuje fotografiju na 3D model prostorije i kroz nju vodi kameru. Film radi i kad telefon štedi bateriju; mutna slika stoji umjesto praznog okvira na sporoj mreži
- [X] T042d [US3] Širi kadrovi, jer se toalet i garaža nijesu vidjeli cijeli (primjedba Vladana 2026-12-25): nove slike toaleta i garaže, a na uspravnom telefonu posebne slike i film za toalet, kupatilo i garažu (FR-012, FR-014)
- [X] T043 Svi scenariji US1 do US5 na telefonu i računaru, tabela prolazi/ne prolazi *(scenarije pokrivaju testovi u `testovi/`, svi prolaze na telefonu i računaru; Vladan odobrio sve kuće 2026-12-26)*
- [X] T044 **Vladan odobrava kvalitet Lipe (SC-004).** Odobrio 2026-12-26.

## Faza 8: US6: Dunja, Orah, Breza (etapa 6)
Isti postupak i kvalitet kao Lipa, ali bez Klinga i bez troška: scene i film obilaska iz slika napravljenih kroz Codex (odluka Vladana 2026-12-26). Vladan je dozvolio da se sve tri urade zaredom; pregleda ih ujutro.
- [X] T045 [US6] Dunja: model i kadar · T046 naselja, maske, faze · T047 osnova i sobe · T048 podaci, prolazak, provjera
- [X] T049 [US6] Orah: model i kadar · T050 naselja, maske, faze · T051 osnova i sobe · T052 podaci, prolazak, provjera
- [X] T053 [US6] Breza: model i kadar (sprat) · T054 naselja, maske, faze · T055 osnove oba nivoa i sobe · T056 podaci, prolazak, provjera

## Faza 9: US7: engleski, i kvalitet (P3) (etapa 7)
- [X] T057 [US7] `src/tekst/en.ts` i `src/pages/[...jezik]/` (engleske stranice su pod `/en`); izbor jezika čuva stranicu i izbore (FR-022) → Vladan pregleda prevod
- [X] T058 [P] [US7] `testovi/jezik.spec.ts`: nijedna engleska stranica nema crnogorski tekst
- [X] T059 [P] axe na svim stranicama, tastatura, kontrast, 360 do 1920 px (NFR-001, NFR-002)
- [X] T060 [P] Lighthouse na telefonu najmanje 90 (SC-006), promjena boje ispod 0,5 s (SC-002), 3D bez zastajkivanja (SC-005) *(2026-12-26, objavljen demo na telefonu: početna 96, Dunja 98, Lipa 81, 97 i 98 u tri mjerenja, kuća se vidi za 2,0 do 2,2 s; obilazak lokalno 48 jer se preuzima cijeli film)* *(promjena boje 40 do 66 ms, 3D 13 ms po kadru, oba na 4 puta usporenom procesoru)*
- [X] T061 [P] Naslovi, opisi i slika za dijeljenje

## Faza 10: Objava (etapa 8)
- [X] T062 `objava/Dockerfile`, `docker-compose.yml`, `caddy-blok.txt`, `objavi.sh`; proba lokalno u Dockeru *(fajlovi napisani 2026-12-26, isti postupak prošao u čistom folderu bez Dockera, prava proba u Dockeru još nije urađena)* *(2026-12-26: slika se pakuje na serveru, provjerena iznutra prije uključivanja adrese)*
- [X] T063 [P] `README.md`: pokretanje, tajne, objava, povratak
- [X] T064 Provjera imena Okućnica i domena [P9] *(2026-12-26: pretraga nije našla firmu sa imenom Okućnica; okucnica.me djeluje slobodno, okucnica.com je zauzet; registar firmi i žigova nije provjeren)*
- [X] T065 **Posebno „da“ od Vladana:** DNS, Caddy, objava sa `noindex`; poslije toga provjera portfolija i pravog telefona *(Vladan 2026-12-26: „dodaj na okucnica.vladandjurovic.com“; objavljeno, ostali sajtovi na serveru rade kao prije)*
- [ ] T066 Svi scenariji i SC-001 do SC-007 na objavljenoj adresi

## Faza 11: Nacrt kuće i PDF (US8, dodato 2026-12-26)
- [X] T067 [US8] `src/podaci/nacrti.ts` i `src/nacrt/`: mjere iz iste makete kao 3D, svi listovi za četiri kuće (FR-025, FR-027)
- [X] T068 [US8] `src/pages/[...jezik]/nacrt/[kuca].astro`: spisak listova, pregled preko ekrana sa uvećanjem (FR-025)
- [X] T069 [US8] `izrada/nacrti.mjs`: osam PDF fajlova, po jedan za kuću i jezik (FR-026)
- [X] T070 [US8] `src/nacrt/nacrt.test.ts` i `testovi/nacrt.spec.ts`

---
## Zavisnosti
- Faza 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 10. T040 do T042 ne zaustavljaju ništa: prolazak radi i sa slikama.
- US3 je P1, ali ide poslije osnove jer vodiči za sobe nastaju iz makete.
- Ne čeka Vladana: T001 do T028, T030 do T032, T034 do T039.

## Pokrivenost
| Zahtjev | Zadaci |
|---|---|
| FR-001, FR-002, FR-003 | T013, T014, T017, T018, T019 |
| FR-004, FR-005 | T013, T015, T016 |
| FR-006 | T005, T007, T017, T027 |
| FR-007, FR-008 | T021 do T025, T029 |
| FR-009 | T026 |
| FR-010 | T005, T007, T010, T022 |
| FR-011, FR-012, FR-013, FR-014, FR-015 | T037 do T042d |
| FR-016, FR-017 | T030, T031, T036 |
| FR-018 | T032, T036 |
| FR-019, FR-021 | T033, T034, T036 |
| FR-020 | T045 do T056 |
| FR-025, FR-026, FR-027 | T067 do T070 |
| FR-022 | T008, T057, T058 |
| FR-023 | T008, T009, T017 |
| FR-024 | T013, T014, T015, T025, T031, T042 |
| NFR-001, NFR-002 | T059 |
| NFR-003 | T019, T038, T046, T050, T054 |
| NFR-004 | T024, T028 |
| NFR-005 | T009, T065 |
