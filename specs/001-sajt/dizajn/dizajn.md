# Dizajn: Okućnica, sajt za montažne kuće

> Cjelina: 001-sajt | Kreirano: 2026-12-24 | Status: Odobren
> Izvor: `spec.md`
> Odobreno (Vladan): 2026-12-24 | Odobreno (klijent): ne treba | Krug izmjena: 2 / 2

## 1. Ulaz
- Korisnik: porodica koja bira kuću. Treba da je zamisli u svom kraju, napravi svoju verziju i pošalje upit.
- Brend: Okućnica, izmišljen, bez zatečenog logotipa, boja i pisama.
- Primjer: Stara Varoš (slika preko cijelog ekrana koja prelazi u 3D, izbor na samoj zgradi).
- Ograničenja: telefon prvi, crnogorski i engleski, kontrast najmanje 4,5.

## 2. Pravci
Oba koriste istu živu kuću: četiri naselja, izmjene boja, 3D, paket, cijenu i link sa izborima.

### Pravac A: Nebo
Fotografija je cijela stranica. Nebo sa slike nastavlja se u pozadinu na kojoj stoji ime kuće, a donja traka ima boju krova.
- Boje: nebo prema naselju, antracit `#20262f`, bijela, hrast `#dfae76` za glavno dugme.
- Pisma: Ysabeau (naslovi, cijene), Hanken Grotesk (tekst).
- Enterijer: jedna slika preko cijele širine, stil se bira iznad nje.
- Prototip: `prototip/pravac-a.html`

### Pravac B: Ton karta
Stranica se boji materijalima koje kupac izabere: podloga je fasada, traka i enterijer su krov, dugme je drvo.
- Boje: iz izbora; slovo je tamno ili bijelo, prema većem kontrastu.
- Pismo: Schibsted Grotesk, vrlo podebljano u naslovima.
- Enterijer: tri panela jedan do drugog, izabrani se širi.
- Prototip: `prototip/pravac-b.html`

**Izabran:** A, Nebo (Vladan, 2026-12-24, question box). Pravac B se ne razvija dalje; prototip ostaje kao zapis.

## 3. Dizajn sistem
Jedini izvor je `prototip/tokeni.css`.
- **Boje:** nebo je podloga i mijenja se sa naseljem (ravnica `#c1cde0`, more `#adbed8`, planina `#90b0da`, uveče `#2c5ca0` sa bijelim slovom). Krov `#20262f` je podloga traka i enterijera. Hrast `#dfae76` stoji samo na glavnom dugmetu i na oznaci izabranog. Greška `#a02a1e`.
- **Kontrast:** glavni tekst najmanje 6,7, sporedni najmanje 4,8, tekst na hrastu 8,8, greška 6,3.
- **Pisma:** Ysabeau za naslove i cijene, sa ravnim ciframa; Hanken Grotesk za sve ostalo. Skala 14, 16, 18, pa naslovi 24–34, 40–76 i 88–148 px.
- **Razmaci:** 4, 8, 12, 16, 24, 40, 64 i 64–120 px. Zaobljenje je 6 px, sjenki nema. Tamni režim nije potreban: „uveče“ je izbor kupca, a ne podešavanje uređaja.

## 4. Komponente i stanja
| Komponenta | Stanja |
|---|---|
| Dugme (hrast, krov, prazno) | mirno, prelaz mišem, pritisak, fokus, u toku („Šaljem…“) |
| Vrsta materijala | uzorak i naziv izabranog; otvorena vrsta ima svjetliju podlogu |
| Uzorak | fotografija materijala, naziv i doplata; izabrano (bijeli okvir), fokus |
| Paket | naziv, cijena i šta obuhvata; izabrano, fokus |
| Izbor naselja i stila | mirno, izabrano, fokus; uz stil stoje tri materijala iz te sobe |
| Filter | izabrano, fokus, strelice na tastaturi, prazan rezultat sa dugmetom „Prikaži sve kuće“ |
| Kartica kuće | puna kuća („Oboji i okreni“) i kartica za upit („Pošalji upit“) |
| Polje obrasca | mirno, fokus, greška sa objašnjenjem šta upisati |
| Upit | prazno, greške, šalje se, poslato, nije poslato (podaci ostaju na stranici) |
| Osnova | cijela u boji; izabrana soba u boji, ostalo posvijetljeno; drugi dodir na istu sobu vraća cijelu osnovu; nagnuta; bez 3D-a ostaje slika sa istim oznakama |
| Kartica sobe | slika sobe ili isječak osnove, naziv, m², jedna rečenica; veza u obilazak, pravo u tu prostoriju |
| Ponuda (siva faza, ključ u ruke) | izabrana (okvir, „Izabrano“), neizabrana („Izaberi“), fokus; slike nose izabrane boje; ako boja ima doplatu, ispod spiska stoje doplata i ukupna cijena |
| Prvi ekran kuće | fotografija, 3D, 3D nedostupan, izgubljena grafika (ostaje fotografija) |

## 5. Ekrani
| Ekran | Fajl | Pokriva |
|---|---|---|
| Početna | `ekrani/pocetna.html` | US1, US5; FR-001–006, FR-010, FR-018, FR-023 |
| Kuće | `ekrani/ponuda.html` | US6; FR-019, FR-021 |
| Lipa | `ekrani/kuca.html` | US1, US2, US3, US4; FR-002–006, FR-011–017 |
| Upit | `ekrani/upit.html` (neuspjelo slanje: `?stanje=nije`) | US2; FR-007–010, FR-024 |
| Privatnost | `ekrani/privatnost.html` | NFR-004 |

Dunja, Orah i Breza koriste stranicu Lipe, sa jednim stilom i jednim prolaskom (FR-020). Engleski (US7) ima iste ekrane; u prototipu je samo mjesto za izbor jezika.

**Šta je u prototipu privremeno:** crteži na 11 kartica dok nema fotografija; prolazak je proba: slike se smjenjuju dok ne stigne video sa neprekidnim kretanjem; ulaz, kuhinja, spavaće sobe i kupatilo imaju slike samo u stilu Hrast i lan; namještaj na osnovi je probni i isti u sva tri stila; upit se ne šalje; WhatsApp i Viber samo kopiraju sažetak.

**Površina Lipe:** 130 m² je bruto, sa terasom i trijemom. Korisno je 96,7 m² u kući i garaži i 17,1 m² napolju, i to piše uz osnovu. *(ispravka 2026-12-25: u prototipu je pisalo 98,1 jer se spavaća soba 2 preklapala sa dnevnom; na maketi tu fali zid, dodat u T030; i 97,0 je ispravljeno na 96,7: dnevna je računala 12 cm zida prema ulazu, a garaži je falila traka od 8 cm)* Pun spisak soba, zidova i ukupne površine otvara se na „Sve površine“.

**Osnova Lipe:** 3D maketa (`ekrani/maketa.js`) sa zidovima, podovima i namještajem na stvarnim mjerama. Preko nje je realistična slika iste makete, snimljena iz istog ugla i poravnata skriptom `prototip/slike/poravnaj.py`. Zato mirna osnova izgleda kao fotografija, a može da se nagne. Vodiči za slike soba prave se iz iste makete (`proba/vodic.html`), pa se raspored na slici i na osnovi poklapa.

**Uzorci materijala:** četiri fotografije (malter, drvo, crijep, vrata garaže) preračunate u svaku boju iz ponude; pravi ih `prototip/slike/uzorci.py`.

## 6. Kretanje
- Promjena boje 0,42 s, promjena naselja 0,7 s, dugmad 0,18 s. Prelaz pokazuje šta se promijenilo.
- Faze vodi skrol, a obilazak točkić i prst na posebnoj stranici, u oba smjera; nema čekanja da se animacija završi.
- Uz smanjeno kretanje faze su osam slika u nizu, a u prolasku nema približavanja.

## 7. Prototip
`prototip/index.html` ima spisak ekrana. Pokretanje: `node posluzi.mjs` u folderu `prototip`, pa http://localhost:4640. Pregledne slike: `prototip/renderi/ekrani-racunar.jpg`, `ekrani-telefon.jpg`, `krug-2-racunar.jpg` i `krug-2-telefon.jpg`.

## 8. Povratne informacije

### Krug 1 (Vladan, 2026-12-24)
- „Dodaj sliku iskopavanja i šalovanja ploče“: dodate su dvije faze, pa ih je osam. Faze su grupisane u tri dijela sa ukupnim trajanjem.
- „Pregledi informacija i boja bi mogli biti bolji“: krugovi boja su zamijenjeni uzorcima materijala sa nazivom i doplatom, paketi pokazuju cijenu i šta obuhvataju, osnova je podijeljena na dijelove kuće u boji, tabela paketa ima izbor, a kraj stranice i upit pokazuju sve izabrano kao uzorke.
- „Ostalo je dobro“: ostalo se ne mijenja.

### Krug 2 (Vladan, 2026-12-24)
- „Ekran od čega je 130 m² mi se ne sviđa“: nov ekran. Osnova je velika i glavna, uz nju su tri podatka i kartica izabrane sobe sa slikom. Pun spisak je na dugme.
- „Plava pozadina bi mogla malo ljepša da bude“: nebo se blago gubi u bijelo ka sljedećem dijelu, a ispod osnove je mekana sjenka.
- „Šta ulazi u cijenu isto može bolje“: umjesto tabele stoje dvije slike iste kuće, siva faza i ključ u ruke, sa cijenom, kratkim spiskom i razlikom u cijeni. Odvojeno piše šta nije u cijeni.
- „Biće i namještaj na renderu, probni neki?“ i „ubaci i probni namještaj na osnovu“: osnova ima probni namještaj, prave podove i auto u garaži.
- „Kako izgleda kad uđe je isto samo probno?“: da. Konačno je neprekidno kretanje kamere u sva tri stila, kad stigne probni video.
