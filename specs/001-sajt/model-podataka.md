# Model podataka: Okućnica

> Nema baze. Sadržaj je u `src/podaci/`, a greška u podacima prekida izradu sajta.

| Entitet | Polja | Pravila |
|---|---|---|
| **Kuća** | oznaka, ime, tip, m², sobe, cijena od, opis; puna: paketi, stilovi, prostorije, slike, model, kadar kamere | 12 kuća; 4 pune; ime jedinstveno |
| **Paket** | siva faza / ključ u ruke, cijena, šta obuhvata | ključ u ruke je skuplji |
| **Izbor** | dio (fasada, obloga, krov, stolarija), naziv, boja, uzorak, doplata | prvi je podrazumijevan i bez doplate; u sivoj fazi se računa samo doplata za stolariju |
| **Naselje** | ravnica, more, planina, uveče; slika, maska, boja neba | svaka puna kuća ima sva četiri |
| **Stil** | naziv, slike prostorija, klipovi | Lipa 3, ostale po 1 |
| **Prostorija** | naziv, dio kuće, pravougaonici u metrima, opis, slika | m² se računa; zbir soba i zidova jednak je bruto površini |
| **Faza** | naziv, opis, trajanje, ko radi, šta obezbjeđuje kupac, dio gradnje, slika | tačno 8 |
| **Upit** | vidi `ugovori/upit.md` | ne upisuje se na server ni u zapise servera; u mejlu do 90 dana |

Tekstovi su u `src/tekst/me.ts` i `en.ts` sa istim tipom, pa izrada ne prolazi ako prevod nedostaje.
