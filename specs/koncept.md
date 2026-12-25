# Koncept: „Kuća u komšiluku“

> Odobreno 2026-12-24. Istog dana, tokom probe realizma, promijenjen je samo način izrade (odjeljak 4): isti rezultat, realističnije i sa manje rendera.

## 1. Ideja
Sajtovi za montažne kuće pokazuju kuću na praznoj travi. Kupac je, međutim, zamišlja u svojoj ulici: pored komšije, sa ogradom, drvetom i autom ispred garaže. Zato je ovdje kuća uvijek u stvarnom naselju, a sve ostalo je izbor kupca.

**Ime: Okućnica.** Znači dvorište i zemlju oko kuće, ono što kuću čini domom. Svaka kuća nosi ime drveta koje raste u njenom dvorištu, i to drvo se vidi na svakoj slici. Druge mogućnosti: **Stamen** (čvrst, postojan) i **Komšiluk**. Brza pretraga nije našla građevinsku firmu sa ovim imenima; domen i registar nisu provjereni.

## 2. Kuće
| Kuća | Uzor | Tip | Za koga | Sadržaj |
|---|---|---|---|---|
| **Lipa** (glavna) | [Mia](https://www.montaznekuce.com/mia/) | prizemna sa garažom, oko 130 m² | porodica | sve, tri enterijera |
| **Dunja** | [Lira](https://www.montaznekuce.com/tip-68-lira/), 68 m² | mala prizemna | par, vikendica | 3D i jedan video |
| **Orah** | [Vojka](https://www.montaznekuce.com/vojka/), 115 m² | dva strma krova, savremena | mlađa porodica | 3D i jedan video |
| **Breza** | [Doris](https://www.montaznekuce.com/doris/), 150 m² | na sprat, veliki trijem | veća porodica | 3D i jedan video |

Od 64 Makerova modela sa slikom nijedan nije A-frame ni kuća sa ravnim krovom, pa su uzeta tri najbliža koja se jasno razlikuju. Zamjena ako neka ne odgovara: [Nora](https://www.montaznekuce.com/tip-103-nora/) (103 m², kosi krov na dva nivoa) ili [Katja](https://www.montaznekuce.com/katja/) (121 m², velika natkrivena terasa).

**Šta na Miji mijenjamo za Lipu:** umjesto grupe bijelih stubova na ulazu ide drveni paravan, erker dobija veći prozor, a izlaz na terasu širi klizni zid. Kuća ostaje prepoznatljivog tipa, ali je naša i savremenija.

## 3. Sajt
1. **Početna:** Lipa u naselju preko cijelog ekrana, vidljiva odmah, bez dugog uvoda. Ispod: ponuda od 12 kuća, faze gradnje, upit.
2. **Stranica kuće**
   - *Spolja:* slika u naselju; na povlačenje prelazi u 3D i okreće se. Izbor pozadine i izmjene su uvijek pri ruci, a okvirna cijena se mijenja uz njih.
   - *Osnova:* krov se skida, sobe dobijaju nazive i m². Dodir na sobu otvara njenu sliku.
   - *Unutra:* tri slike, tri stila. Kupac izabere jedan i skrolom prolazi: ulaz, kuhinja, trpeza, dnevna soba, terasa. Na svakom mjestu može da prebaci stil, a kamera ostaje gdje je bila.
3. **Faze gradnje:** isti kadar naselja, a skrol gradi kuću: plac, temelj i ploča, zidovi, krov, fasada i stolarija, gotova kuća. Uz svaku: šta se radi, okvirno trajanje, šta obezbjeđuje kupac, šta ulazi u sivu fazu, a šta u ključ u ruke.
4. **Upit:** izbori su već upisani; kupac dodaje kontakt i mjesto gradnje, ili šalje isto na WhatsApp/Viber.

## 4. Kako se pravi (i zašto je kraće)
| Dio | Prva sesija | Ovdje |
|---|---|---|
| Spolja | krug od 72 rendera, dan i veče | jedna fotografija po naselju, preko tačnog modela + lagan 3D |
| Pozadine | pravi predio u Blenderu | ista kuća u četiri naselja, iz istog ugla |
| Izmjene | nije riješeno | boja se računa uživo na fotografiji, bez novog rendera |
| Unutra | namještaj modelovan u 3D-u, panorame | grub model prostora + slike i AI video |

- **Jedan model, četiri upotrebe.** Lipa se modeluje jednom, spolja i sa grubim unutrašnjim zidovima. Iz istog modela dolaze slika, 3D za okretanje, osnova i faze gradnje, pa se svuda slažu.
- **Fotografija preko modela.** Iz modela izlazi jednostavan prikaz iz tačno određene kamere. Codex ga pretvara u fotografiju, a model mu ne da da pomjeri prozor ili krov. Izmjereno na probi: ivice kuće se uglavnom poklapaju na 1 do 3 piksela, na slici širokoj 1672. Svaka nova slika prolazi isto mjerenje.
- **Boje uživo.** Isti model daje tačne granice fasade, drveta, krova i stolarije. Pregledač mijenja boju samo unutar njih i čuva stvarne sjenke i strukturu. Zato svaka kombinacija radi bez novog rendera, u sva četiri naselja.
- **3D za okretanje.** Meko svjetlo i sjenke su upisani u model, a 3D kreće iz istog kadra kao fotografija.
- **Enterijer.** Isti raspored iz modela, pa šest stilova preko njega. Zidovi, prozori i namještaj su na istom mjestu u svakom stilu.
- **Video:** početna i krajnja slika po klipu, obje iz istog modela i u istom stilu, pa Kling pravi kretanje između njih. Ako tvoj nalog ima izmjenu postojećeg videa, probamo i jednostavan snimak kretanja iz modela, da sva tri stila imaju isto kretanje.
- **Skrol kroz video:** isto rješenje kao na Staroj Varoši, uz manju verziju za telefon.
- **Osnova i 3D prikaz:** polazimo od tvog pregledača sa Stare Varoši.
- **Bez 3D-a ili uz smanjeno kretanje:** kupac dobija slike i tabelu soba.

Ukupno videa: 3 za Lipu, po 1 za ostale kuće i 1 za faze gradnje, dakle 7.

## 5. Šest stilova za izbor
1. **Hrast i lan:** topli minimalizam, malter, prirodne tkanine
2. **Orah i kamen:** tamno, skrivena rasvjeta
3. **Bijelo i breza:** svijetlo, skandinavsko, blage boje
4. **Primorski:** kreč, terakota, trska, maslinasta
5. **Planinski:** staro drvo, vuna, peć
6. **Gradski:** siva, crni metal, jedna jaka boja

Pravim istu dnevnu sobu u svih šest, iz istog ugla, da porediš stil, a ne prostor.

**Izabrano 2026-12-24:** Hrast i lan, Orah i kamen, Gradski. Proba realizma je prihvaćena; mrlje na zidovima u 3D-u i ivice bijelih prozora popravljaju se tokom izrade.

## 6. Plan
| Korak | Šta dobijaš | Tvoja odluka |
|---|---|---|
| 1. Proba realizma | Lipa u naselju u dvije fasade, 3D koji se okreće, šest stilova i jedan probni video | da li je dovoljno realno; tri stila |
| 2. Dizajn | prvi ekran u dva pravca, pa ključni ekrani za telefon i računar | izbor pravca |
| 3. Spec i plan | spisak funkcija i zadataka | odobrenje plana |
| 4. Lipa i cio sajt | sve sa jednom punom kućom i 8 kartica | odobrenje kvaliteta |
| 5. Dunja, Orah, Breza | isti postupak | odobrenje svake |
| 6. Završno | brzina, telefoni, engleski, privatni link | odobrenje objave |

Rok dajem poslije probe, kad vidimo koliko pokušaja traži jedan dobar video.

## 7. Rizici
- **AI video može da iskrivi prostor**, naročito u okretima. Zato je putanja kratka, bez povratka i bez naglih okreta. Ako ni tada nije dobro, umjesto videa idu slike koje se na skrol približavaju i pretapaju.
- **AI može da promijeni detalj kuće.** Zato se svaka slika mjeri prema modelu i odbija ako se ne poklapa.
- **Prelaz iz slike u 3D** je vidljiv, jer 3D uživo ne može biti kao fotografija. Prelaz počinje iz istog kadra, a 3D stoji na travnjaku i mirnoj pozadini u boji izabranog naselja.
- **Memorija računara:** dok se renderuje prva sesija, ovdašnji Blender čeka slobodnu memoriju i sam se prekida ako je ponestane.
