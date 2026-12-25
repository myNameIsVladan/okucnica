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
| `otvoreno` | vrijeme otvaranja obrasca |

Cijenu računa server iz izbora; iznos iz pregledača se ne prihvata.

| Odgovor | Kad | Šta kupac vidi |
|---|---|---|
| 200 `{ok:true}` | Resend je prihvatio mejl; isto dobija i robot, ali se njegov upit ne šalje | potvrda |
| 400 `{greske:{polje:kod}}` | neispravno polje | poruka uz polje, uneseno ostaje |
| 429 | više od 5 upita na sat | pokušaj kasnije ili pošalji porukom |
| 502 | mejl nije poslat | upit nije poslat, podaci ostaju, WhatsApp ili Viber |

Zapisi servera sadrže vrijeme i ishod, bez ličnih podataka.
