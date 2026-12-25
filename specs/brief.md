# Brief: montazne-kuce-2

> Status: Odobren | Krug pitanja: 4 | Ažurirano: 2026-12-24
> Odobreno: 2026-12-24 (Vladan: „Ostalo odobravam i možeš da radiš“)

## Početni opis (Vladanovim riječima)
Isto kao prva sesija (`../montazne-kuce`), samo da se kraće pravi i da je realističnije. Ne mora sve u 3D i ne mora sve u Blenderu. Ne mora virtuelni obilazak sa svim izmodelovanim: može video na skrol. Kuća treba da bude u nekom naselju. Pozadina može da se mijenja, ali kao slika ili na drugi način, samo da je realistično. Kuća neka bude 3D i da na njoj može da se mijenja fasada i ostalo. Za unutrašnjost tri verzije: kupac izabere jednu, pa na skrol prolazi kroz kuću. Za kuću može model sa sajtova sa naših prostora, samo da je dobra i moderna. Na sajtu treba i prikaz faza gradnje. Stara Varoš je odličan primjer za ovaj sajt.

## Vrsta i moduli
- Za koga: demo za više firmi, izmišljen brend
- Moduli: sajt
- Ima korisnički interfejs: da (faza dizajna: da, dva predloga)

---
## Šta znamo
### Vladanove odluke
| Tema | Odluka |
|---|---|
| Glavna kuća | po uzoru na [Miju](https://www.montaznekuce.com/mia/) (Maker Ivanjica), naša verzija sa drugim imenom i izmjenama |
| Kuća spolja | kao Stara Varoš: realistična slika, a na povlačenje prelazi u 3D model koji se okreće |
| Pozadine | naselje u ravnici (početna), naselje uz more, planinsko naselje, isto naselje uveče |
| Izmjene spolja | boja fasade, obloga, krov, stolarija i garaža |
| Reference za enterijer | [Instagram objava](https://www.instagram.com/p/Dftu3yLipjX/) koju je poslao Vladan: mjerilo za realizam prostora i namještaja |
| Enterijer | tri verzije; Vladan bira tri od šest predloženih stilova |
| Prolazak kroz kuću | AI video na skrol, proba na Vladanovom Kling nalogu |
| Faze gradnje | posebna sekcija: isti kadar, skrol gradi kuću |
| Ponuda | 12 kuća: 4 pune + 8 kartica |
| Ostale tri pune kuće | različiti tipovi, sve po uzoru na Maker Ivanjicu; 3D, izmjene, pozadine, 3D osnova i po jedan video |
| Funkcije | okvirna cijena uživo, upit i WhatsApp/Viber, 3D osnova soba |
| Izgled | dva predloga, pa izbor |
| Ime | **Okućnica**; kuće Lipa, Dunja, Orah, Breza |
| Redosljed | glavna kuća do kraja, pa ostale tri |
| Prva sesija | ostaje kao poseban predlog u svom folderu |

### Naslijeđeno iz prve sesije
Realizam ide ispred funkcija; crnogorski (ijekavica) i engleski; Codex je dozvoljen za slike i razvoj; pregled tržišta je u `../montazne-kuce/specs/reference.md`.

### Šta NE radimo
AI asistent, obilazak sa slobodnim kretanjem, kupčev plac sa fotografije, PDF, klizač doba dana, presjek zida, poređenje kuća, online plaćanje.

## Pretpostavke
- [P1] Cijene, rokovi i kvadrature su primjer i tako su označeni na sajtu. Raspon prati tržište.
- [P2] Upiti sa demo sajta stižu Vladanu.
- [P3] Ne koriste se tuđe slike, tekstovi ni osnove. Maker je uzor samo za tip i oblik kuće.
- [P4] Kvadraturu računamo iz našeg modela. Kod Mije se podaci ne slažu: stranica navodi 153 m², a tabela na nacrtu 129,75 m² bruto i 114 m² neto.
- [P5] Video ide kroz ulaz, kuhinju, trpezu, dnevnu sobu i terasu. Spavaće sobe i kupatilo su slike, da video bude kraći i stabilniji.

## Otvorena pitanja
- Domen i registar za ime Okućnica nisu provjereni.
- Da li Vladanov Kling nalog ima izmjenu postojećeg videa i koliko kredita ima.

---
## Zajedničko razumijevanje
Pravimo demo sajt za prodaju montažnih kuća, pod izmišljenim brendom, koji Vladan pokazuje firmama. Kupac odmah vidi stvarnu, modernu kuću u domaćem naselju, a ne kuću na praznom polju. Može da je okrene u 3D-u, da joj promijeni fasadu, oblogu, krov i stolariju i da je prebaci u drugo naselje, uz more, na planinu ili u veče. Zatim bira jedan od tri enterijera i skrolom prolazi kroz kuću, od ulaza do terase. Vidi osnovu sa sobama, faze gradnje od praznog placa do gotove kuće i okvirnu cijenu koja prati njegove izbore. Svoju verziju šalje kao upit ili na WhatsApp/Viber. Ponuda ima 12 kuća: glavna ima sve, tri imaju 3D i po jedan video, a osam su kartice sa slikom, kvadraturom i cijenom. Od prve sesije se razlikuje po tome što umjesto stotina rendera i panorama koristi mali broj slojeva, slika i kratkih videa. Uspjelo je ako kuća i enterijer izgledaju kao fotografija, sajt radi glatko na telefonu, a isti postupak brzo daje sljedeću kuću.

---
## Dnevnik pitanja
- Krug 1 (2026-12-24, 4 pitanja): kuća Mia, spolja kao Stara Varoš, AI video, odvojen folder.
- Krug 2 (4): četiri pozadine, sve četiri izmjene, stilovi na izbor, faze kao sekcija na skrol.
- Krug 3 (4): izmišljen brend, 4 pune + 8 kartica, cijena, upit i osnova, dva predloga izgleda.
- Krug 4 (4): ostale kuće lakše i sve po uzoru na Maker, proba na Kling nalogu, prvo glavna kuća.
