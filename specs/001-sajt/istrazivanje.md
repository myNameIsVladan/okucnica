# Istraživanje: Okućnica

> Cjelina: 001-sajt | 2026-12-25

## 1. Verzije
Provjereno u npm registru 2026-12-25: astro 7.5.3 (traži Node 22.23.4+; na računaru je 24.13.1), @astrojs/node 11.2.2, @astrojs/check 0.9.12 (prihvata TypeScript 5 i 6, ne i 7), three 0.188.0, zod 4.6.7, vitest 5.1.2, @playwright/test 1.66.1, lighthouse 13.9.1, @biomejs/biome 2.6.12, @gltf-transform/cli 4.5.1.
Astro 7 ima nov kompajler koji nezatvorene oznake prijavljuje kao grešku ([uputstvo](https://docs.astro.build/en/guides/upgrade-to/v7/)). Za nov projekat to nije prepreka.

## 2. Video na skrol
- **Odluka:** `<video>` bez zvuka, vođen vremenom prema skrolu, sa ključnim kadrom na najviše 4 kadra; verzija za telefon i za računar. Učitava se samo klip za trenutni i sljedeći dio puta, u izabranom stilu. Promjena stila uzima isto vrijeme u klipu drugog stila.
- **Razlog:** rijetki ključni kadrovi prave trzanje pri premotavanju ([primjer](https://muffinman.io/blog/scrubbing-videos-using-javascript/)). Crtanje videa na platno u Safariju umije da vrati pogrešan kadar ([prijava 1](https://bugs.webkit.org/show_bug.cgi?id=153588), [prijava 2](https://bugs.webkit.org/show_bug.cgi?id=236755)), pa se video prikazuje direktno.
- **Nije potvrđeno:** nismo našli pouzdano mjerenje za iPhone. Zato etapa 0 pravi probni klip iz 3D modela i mjeri ga na pravom telefonu.
- **Odbačeno:** niz slika (tri stila puta stotine slika), WebCodecs (Safari ima prijavljene greške).

## 3. Mejl
- **Odluka:** Resend, postojeći nalog i potvrđen domen, sa novim ključem koji smije samo da šalje. Adresa za odgovor je kupčev mejl, ako ga je ostavio.
- **Ograničenja:** besplatno 100 dnevno i 3.000 mjesečno; podaci o poslatim mejlovima stoje 30 dana ([cijene](https://resend.com/pricing), [kvote](https://resend.com/docs/knowledge-base/account-quotas-and-limits)).
- **90 dana (NFR-004):** upiti dobijaju oznaku u Gmailu, a kratka skripta jednom dnevno briše starije od 90 dana. Skriptu pregleda i uključuje Vladan. Dok nije uključena, stranica o privatnosti se ne objavljuje.

## 4. Zaštita od robota
- **Odluka:** skriveno polje, najmanje 3 sekunde od otvaranja do slanja, provjera porijekla zahtjeva i najviše 5 upita na sat po adresi, u memoriji kontejnera.
- **Razlog:** jedan kontejner, mali promet, bez zagonetki za kupca.
- **Odbačeno:** Turnstile; dodaje se ako spam ipak prođe.

## 5. Viber i WhatsApp
- **WhatsApp:** link `wa.me/<broj>?text=…` otvara poruku sa sažetkom.
- **Viber:** link za razgovor ne prenosi tekst pouzdano, pa se sažetak kopira, a kupac dobija uputstvo da ga zalijepi. Provjerava se na telefonu.

## 6. 3D model
- **Odluka:** smanjiti `lipa.glb` alatom gltf-transform (spajanje mreža, teksture u WebP, kompresija), pa uporediti kadar prije i poslije.
- **Cilj:** najviše 1,5 MB bez vidljive razlike.

## 7. Hosting
- **Odluka:** postojeći server i Caddy. Kontejner se pravi na računaru, jer server ima samo dva procesora.
- **Odbačeno:** Vercel (vidi plan, O3).
