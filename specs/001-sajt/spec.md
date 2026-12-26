# Spec: Okućnica, sajt za montažne kuće

> Cjelina: 001-sajt | Kreirano: 2026-12-24 | Status: Odobren
> Izvor: `specs/brief.md`, `specs/koncept.md`
> Odobreno: 2026-12-24 (Vladan: „odobravam spec“)

## Korisničke priče i provjera

### US1: Vidim kuću u naselju i pravim svoju verziju (Prioritet: P1)
Kupac otvara sajt i odmah vidi Lipu u stvarnom naselju. Mijenja naselje, fasadu, drvo, krov, prozore i garažu, i okreće kuću sa svih strana.

**Zašto ovaj prioritet:** to je ono što sajt izdvaja i prvo što firma vidi na prezentaciji.
**Samostalna provjera:** stranica Lipe se može pokazati sama, bez ostatka sajta.

**Scenariji prihvatanja:**
1. **Dato** početna stranica, **kad** se otvori, **onda** je fotografija Lipe u ravnici vidljiva odmah, bez uvoda.
2. **Dato** fotografija kuće, **kad** kupac izabere drugo naselje, **onda** se okolina promijeni, a izabrane boje ostanu.
3. **Dato** bilo koje naselje, **kad** promijeni fasadu, drvo, krov ili prozore i garažu, **onda** se mijenja samo taj dio, a sjenke i struktura ostaju.
4. **Dato** fotografija, **kad** je povuče, **onda** se iz istog kadra otvara 3D model sa istim izborima i okreće se.
5. **Dato** okrenut 3D model, **kad** izabere povratak, **onda** se kuća vraća u početni kadar i na fotografiju.

### US2: Znam okvirnu cijenu i šaljem upit (Prioritet: P1)
Kupac vidi okvirnu cijenu koja prati njegove izbore i svoju verziju šalje firmi.

**Zašto ovaj prioritet:** upit je svrha sajta.
**Samostalna provjera:** izmjena mijenja cijenu, a poslat upit stiže sa svim izborima.

**Scenariji prihvatanja:**
1. **Dato** stranica kuće, **kad** kupac promijeni izbor koji ima doplatu, **onda** se cijena odmah promijeni i vidi se da je okvirna i da je primjer.
2. **Dato** napravljena verzija, **kad** otvori upit, **onda** su kuća, izbori i cijena već upisani.
3. **Dato** popunjen upit, **kad** ga pošalje, **onda** dobija jasnu potvrdu, a upit stiže primaocu.
4. **Dato** ista verzija, **kad** izabere WhatsApp ili Viber, **onda** je sažetak spreman za slanje.
5. **Dato** neispravan ili nepotpun upit, **kad** ga pošalje, **onda** vidi šta treba popraviti, a uneseno ostaje.
6. **Dato** napravljena verzija, **kad** kupac pređe na drugu stranicu ili podijeli link, **onda** se otvara ista kuća sa istim izborima.
7. **Dato** stranica kuće, **kad** izabere sivu fazu ili ključ u ruke, **onda** cijena prati paket.

### US3: Obilazim kuću u izabranom stilu (Prioritet: P1)
Na stranici kuće kupac vidi slike svih prostorija i bira Hrast i lan, Orah i kamen ili Gradski. Virtuelni obilazak je posebna stranica preko cijelog ekrana, kao na Staroj Varoši, i prolazi kroz sve prostorije. *(izmjena, Vladan, 2026-12-25)*

**Zašto ovaj prioritet:** kupac tu zamišlja život u kući.
**Samostalna provjera:** prolazak radi u sva tri stila, na računaru i na telefonu.

**Scenariji prihvatanja:**
1. **Dato** stranica kuće, **kad** kupac izabere stil, **onda** se slike svih prostorija mijenjaju u taj stil.
2. **Dato** obilazak, **kad** povuče prst ili okrene točkić, **onda** se kamera glatko kreće naprijed ili nazad kroz svih 12 prostorija, vidi se naziv prostorije, a stranica se ne pomjera.
3. **Dato** sredina obilaska, **kad** promijeni stil, **onda** ostaje u istoj prostoriji.
4. **Dato** obilazak, **kad** izabere prostoriju sa spiska, **onda** odmah stiže u nju.
5. **Dato** slika prostorije na stranici kuće, **kad** je izabere, **onda** se obilazak otvara u toj prostoriji, a zatvaranje vraća na kuću sa istim izborima.

### US4: Razumijem raspored (Prioritet: P2)
Kupac vidi kuću bez krova, sa nazivom i površinom svake sobe.

**Zašto ovaj prioritet:** raspored je česta prepreka za odluku, ali ne treba za prvu demonstraciju.
**Samostalna provjera:** zbir površina na osnovi odgovara prikazanoj kvadraturi.

**Scenariji prihvatanja:**
1. **Dato** stranica kuće, **kad** otvori osnovu, **onda** se vide sve sobe sa nazivom i m².
2. **Dato** osnova, **kad** izabere sobu, **onda** se otvara njena slika ako postoji.

### US5: Vidim kako se kuća gradi (Prioritet: P2)
Kupac skrolom prati isti plac: plac, iskop, šalovanje, ploča, zidovi, krov, fasada, gotova kuća.

**Zašto ovaj prioritet:** gradi povjerenje i objašnjava razliku između sive faze i ključa u ruke.
**Samostalna provjera:** sekcija se može pregledati sama.

**Scenariji prihvatanja:**
1. **Dato** sekcija faza, **kad** kupac skroluje, **onda** se kuća gradi u istom kadru, a nazad se vraća.
2. **Dato** bilo koja faza, **kad** je prikazana, **onda** piše šta se radi, okvirno trajanje, ko radi, šta obezbjeđuje kupac i kojem dijelu gradnje pripada (priprema i temelj, siva faza, ključ u ruke).

### US6: Biram iz ponude (Prioritet: P2)
Kupac pregleda 12 kuća i nalazi onu koja mu odgovara.

**Zašto ovaj prioritet:** pokazuje firmi da sajt nosi cijelu ponudu.
**Samostalna provjera:** svih 12 kuća je na listi, a četiri otvaraju punu stranicu.

**Scenariji prihvatanja:**
1. **Dato** ponuda, **kad** se otvori, **onda** svaka kuća ima sliku, ime, kvadraturu, broj soba i cijenu od.
2. **Dato** ponuda, **kad** izabere veličinu ili tip, **onda** ostaju samo odgovarajuće kuće.
3. **Dato** Dunja, Orah ili Breza, **kad** je otvori, **onda** dobija naselja, izmjene, 3D, osnovu, cijenu, upit i jedan prolazak.
4. **Dato** jedna od osam kartica bez pune stranice, **kad** je izabere, **onda** može da pošalje upit za tu kuću.

### US7: Čitam na svom jeziku (Prioritet: P3)
Posjetilac bira crnogorski ili engleski.

**Zašto ovaj prioritet:** važan je za kupce iz inostranstva, ali ne utiče na demonstraciju.
**Samostalna provjera:** nijedan tekst ne ostaje nepreveden.

**Scenariji prihvatanja:**
1. **Dato** bilo koja stranica, **kad** promijeni jezik, **onda** ostaje na istoj stranici, a izbori ostaju.

### Granični slučajevi
- **3D ne može da se prikaže:** ostaju fotografija, osnova kao slika i tabela soba; piše da 3D nije dostupan.
- **Grafika se prekine tokom rada:** ostaje fotografija; izbori se ne gube.
- **Posjetilac traži smanjeno kretanje:** umjesto prolaska i gradnje dobija niz slika sa istim tekstom.
- **Spora veza:** prvo se vidi slika; video se učitava tek kad mu se kupac približi.
- **Video se ne učita:** prikazuju se slike istih prostorija.
- **Slanje upita ne uspije:** piše da nije poslat, podaci ostaju, nudi se WhatsApp ili Viber.
- **WhatsApp ili Viber nije instaliran:** broj i sažetak mogu da se kopiraju.
- **Upit pošalje robot:** ne stiže primaocu.

### US8: Gledam i skidam nacrt kuće (Prioritet: P2)
Ko razmišlja da gradi vidi 2D nacrt (idejno rješenje) svake pune kuće i skida ga kao PDF, da ga pokaže izvođaču i projektantu. *(dodato 2026-12-26 na Vladanov zahtjev)*

1. **Dato** sam na strani pune kuće, **Kad** izaberem nacrt, **Onda** vidim sve listove sa spiskom i razmjerom.
2. **Dato** sam na nacrtu, **Kad** izaberem PDF, **Onda** dobijam fajl A3 na jeziku stranice, u tačnoj razmjeri.
3. **Dato** gledam list na telefonu, **Kad** ga dodirnem, **Onda** se otvara preko ekrana i mogu da ga uvećam i pomjeram.

## Zahtjevi

### Funkcionalni zahtjevi
**Kuća spolja**
- **FR-001**: Sistem MORA na početnoj odmah prikazati fotografiju Lipe u naselju. (US1)
- **FR-002**: Korisnik MORA moći da izabere jedno od četiri naselja: ravnica, more, planina, uveče. (US1)
- **FR-003**: Korisnik MORA moći da mijenja boju fasade, drvenu oblogu, krov, i zajedno prozore i garažu; svaka kombinacija radi u svakom naselju. (US1)
- **FR-004**: Povlačenje slike MORA otvoriti 3D model iz istog kadra, sa istim izborima i izabranim naseljem u pozadini. (US1)
- **FR-005**: Korisnik MORA moći da se vrati na fotografiju. (US1)

**Cijena i upit**
- **FR-006**: Sistem MORA prikazati okvirnu cijenu koja prati izbore i paket (siva faza ili ključ u ruke), sa oznakom da je primjer. (US2)
- **FR-007**: Upit MORA sadržati kuću, sve izbore, stil enterijera, paket i cijenu, a kupac dodaje ime, telefon ili mejl, mjesto gradnje i poruku. (US2)
- **FR-008**: Upit MORA stići primaocu, uz potvrdu kupcu i zaštitu od robota. Dok podaci za slanje nijesu upisani, sajt je demo: obrazac radi i provjerava unos, ništa se ne šalje, a kupcu piše da je demo *(Vladan, 2026-12-25)*. (US2)
- **FR-009**: Korisnik MORA moći da isti sažetak pošalje preko WhatsAppa ili Vibera. (US2)
- **FR-010**: Izbori MORAJU ostati sačuvani dok kupac prelazi sa stranice na stranicu i mogu se podijeliti linkom. (US1, US2)

**Enterijer**
- **FR-011**: Lipa MORA imati tri stila: Hrast i lan, Orah i kamen, Gradski. (US3)
- **FR-012**: Obilazak MORA biti posebna stranica i voditi kroz sve prostorije (ulaz, kuhinja, trpeza, dnevna, terasa, hodnik, tri spavaće sobe, kupatilo, toalet, garaža), u oba smjera. (US3) *(izmjena 2026-12-25)*
- **FR-013**: Promjena stila tokom obilaska MORA zadržati prostoriju. (US3)
- **FR-014**: Stranica kuće MORA imati slike svih prostorija u izabranom stilu, bez filma. (US3) *(izmjena 2026-12-25)*
- **FR-015**: Obilazak MORA moći da se zatvori u svakom trenutku, bez gubitka izbora. (US3) *(izmjena 2026-12-25)*

**Osnova, faze i ponuda**
- **FR-016**: Svaka puna kuća MORA imati 3D osnovu sa namještajem, nazivima i površinama soba. (US4) *(izmjena 2026-12-24: dodat namještaj)*
- **FR-017**: Izbor sobe na osnovi MORA otvoriti njenu sliku ako postoji. (US4)
- **FR-018**: Faze gradnje MORAJU imati osam koraka u istom kadru, sa opisom, trajanjem, izvođačem, obavezama kupca i dijelom gradnje. (US5) *(izmjena 2026-12-24: dodati iskop i šalovanje)*
- **FR-019**: Ponuda MORA imati 12 kuća i izbor po veličini i tipu. (US6)
- **FR-020**: Dunja, Orah i Breza MORAJU imati sve što i Lipa, osim što imaju jedan stil i jedan prolazak. (US6)
- **FR-021**: Osam kartica MORA voditi na upit sa upisanom kućom. (US6)

**Opšte**
- **FR-025**: Svaka puna kuća MORA imati 2D nacrt: naslovni list, vizuelizacija, tehnički opis, situacija, temelji, osnove sa namještajem i sa mjerama, krov, dva presjeka, sve četiri fasade, šema prozora i vrata, slojevi, instalacije, površine i okvirne količine. (US8) *(dodato 2026-12-26)*
- **FR-026**: Nacrt MORA moći da se skine kao PDF, na oba jezika, u razmjeri upisanoj na listu. (US8) *(dodato 2026-12-26)*
- **FR-027**: Na svakom listu MORA pisati da je idejno rješenje i da nije ovjereno; glavni projekat radi ovlašćeni projektant. (US8) *(dodato 2026-12-26)*
- **FR-022**: Sav sadržaj MORA postojati na crnogorskom i engleskom. (US7)
- **FR-023**: Sajt MORA jasno reći da je brend izmišljen, a cijene, rokovi i površine primjer. (US2)
- **FR-024**: Kad 3D, video ili slanje ne rade, sistem MORA ponuditi zamjenu iz graničnih slučajeva. (US1, US2, US3)

### Ključni entiteti
- **Kuća**: ime, tip, površina, sobe, spratnost, cijena od, puna stranica ili kartica.
- **Izbor**: dio kuće, naziv, izgled, doplata.
- **Stil enterijera**: naziv, slike prostorija, prolazak.
- **Prostorija**: naziv, površina, položaj na osnovi, slika.
- **Faza gradnje**: redosljed, opis, trajanje, obaveze kupca, paket.
- **Upit**: kontakt, mjesto gradnje, poruka, kuća, izbori, cijena, vrijeme, jezik.

### Sadržaj
| Stranica | Cilj | Glavna akcija |
|---|---|---|
| Početna | pokazati Lipu, ponudu i faze gradnje | Otvori Lipu |
| Ponuda | naći kuću po veličini i tipu | Otvori kuću |
| Stranica kuće (4) | napraviti svoju verziju | Pošalji upit |
| Faze gradnje (dio početne, sa svojim linkom) | objasniti tok i pakete | Pošalji upit |
| Upit | poslati verziju | Pošalji |
| Privatnost | reći šta se čuva i zašto | nema |

Tekst i slike priprema Claude, videe pokreće Vladan na svom Kling nalogu. Tuđe slike, tekstovi i osnove se ne koriste.

## Nefunkcionalni zahtjevi
- **NFR-001**: Sajt radi na telefonu, tabletu i računaru; prvo se provjerava telefon.
- **NFR-002**: Sve funkcije rade tastaturom; tekst je čitljiv, slike imaju opis.
- **NFR-003**: Svaka fotografija kuće odgovara modelu: prozori, vrata i krov su na istom mjestu.
- **NFR-004**: Lični podaci iz upita koriste se samo za odgovor i brišu se poslije 90 dana.
- **NFR-005**: Demo se ne pojavljuje na pretraživačima dok Vladan ne odobri objavu.

## Kriterijumi uspjeha
- **SC-001**: Na prosječnom telefonu i mobilnoj mreži kuća se vidi za najviše 2,5 sekunde.
- **SC-002**: Promjena boje je vidljiva za manje od pola sekunde.
- **SC-003**: Kupac od otvaranja do poslatog upita sa svojom verzijom stiže za manje od 3 minuta.
- **SC-004**: Vladan odobri fotografije, 3D i prolazak svake kuće kao dovoljno realistične prije objave.
- **SC-005**: Prolazak i 3D rade bez vidljivog zastajkivanja na telefonu srednje klase.
- **SC-006**: Ocjena brzine, pristupačnosti i vidljivosti na telefonu je najmanje 90 od 100.
- **SC-007**: Svih 10 od 10 probnih upita stigne sa tačnim izborima. *(Važi tek kad se uključi pravo slanje; za demo se ne traži.)*

## Van obima
- AI asistent, slobodan obilazak, kupčev plac sa fotografije, PDF, klizač doba dana, presjek zida, poređenje kuća, online plaćanje.
- Uređivanje sadržaja od strane firme, blog i prijava korisnika.
- Pune stranice za osam kartica.
- Prave cijene i podaci neke firme.

## Pretpostavke
- [P1] Cijene, rokovi i kvadrature su primjer i tako su označeni; raspon prati tržište.
- [P2] Upiti sa demo sajta stižu Vladanu.
- [P3] Maker je uzor samo za tip i oblik kuće.
- [P4] Kvadratura se računa iz našeg modela.
- [P5] Obilazak ide filmom kroz svih 12 prostorija. Od ulaza do terase kamera ide bez reza, a dalje se između prostorija kratko pretopi. Fotografije ostaju kao rezerva dok se film učitava ili kad ne stigne. *(izmjena 2026-12-25)*
- [P6] Ako AI video ne bude dovoljno dobar, prolazak se pravi od slika koje se na skrol približavaju i pretapaju. Priča US3 ostaje ista.
- [P7] Upiti se brišu poslije 90 dana.
- [P8] Kupovina kredita za video ide samo uz Vladanovo odobrenje, sa količinom i cijenom.
- [P9] Domen i dostupnost imena Okućnica provjeravaju se prije objave.

## Razjašnjenja
### Sesija 2026-12-24
- P: Da li je realizam probe dovoljan? → O: Da, sitne greške se popravljaju tokom izrade.
- P: Koja tri stila? → O: Hrast i lan, Orah i kamen, Gradski.
