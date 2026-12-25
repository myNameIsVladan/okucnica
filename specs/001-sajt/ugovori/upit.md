# Ugovor: slanje upita

`POST /api/upit`, `application/json`, najviše 16 KB, samo sa iste adrese.

| Polje | Pravilo |
|---|---|
| `kuca` | oznaka jedne od 12 kuća |
| `izbori` | `mjesto, fasada, obloga, krov, stolarija, paket, stil`; samo za pune kuće |
| `ime` | 2–80 znakova |
| `kontakt` | ispravan mejl ili telefon sa najmanje 8 cifara |
| `mjestoGradnje` | 1–80 znakova |
| `poruka` | do 1.000 znakova, nije obavezna |
| `jezik` | `me` ili `en` |
| `web` | skriveno polje, mora biti prazno |
| `otvoreno` | koliko je obrazac bio otvoren, u milisekundama; manje od 2.000 je robot (trajanje, a ne sat, jer telefon može imati pogrešno vrijeme) |

Cijenu računa server iz izbora; iznos iz pregledača se ne prihvata.

| Odgovor | Kad | Šta kupac vidi |
|---|---|---|
| 200 `{ok:true}` | Resend je prihvatio mejl; isto dobija i robot, ali se njegov upit ne šalje | potvrda |
| 400 `{greske:{polje:kod}}` | neispravno polje | poruka uz polje, uneseno ostaje |
| 403, 413, 415 | druga adresa, veće od 16 KB, nije JSON | isto kao 502 |
| 429 | više od 5 poslatih upita na sat sa iste adrese | pokušaj kasnije ili pošalji porukom |
| 502 | mejl nije poslat | upit nije poslat, podaci ostaju, WhatsApp ili Viber |

Zapisi servera sadrže vrijeme i ishod, bez ličnih podataka.
