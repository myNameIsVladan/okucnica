# Plan: Okućnica, sajt za montažne kuće

> Cjelina: 001-sajt | Kreirano: 2026-12-25 | Status: Odobren
> Ulaz: `spec.md`, `dizajn/dizajn.md`, `.sd/ustav.md`
> Odobreno: 2026-12-25 (Vladan: „odobravam plan“)

## Sažetak
Sajt je skup gotovih stranica sa jednim serverskim poslom: slanjem upita. Prototip već radi u običnom HTML-u, CSS-u i JavaScriptu, pa se ne prepisuje u veći okvir, nego se sređuje u Astro sa TypeScriptom. Boje na fotografiji, 3D kuća i osnova koriste isti kod za sve četiri kuće; svaka kuća je skup podataka, slika i jedan model. Prolazak radi od prvog dana sa slikama koje se pretapaju, a video ih zamjenjuje kad stigne. Demo živi u kontejneru na Vladanovom postojećem serveru.

## Tehnički kontekst
- **Jezik/verzija:** TypeScript 6 (strict), Node 24. TypeScript 7 postoji, ali ga `@astrojs/check` još ne podržava.
- **Framework / glavne zavisnosti:** Astro 7.5, `@astrojs/node` 11.2, three 0.180, zod 4.6. Bez Reacta i bez Tailwinda.
- **Podaci / baza:** nema baze. Sadržaj je u fajlovima, izbori u adresi, a upit ide mejlom.
- **Autentikacija:** nema.
- **Testiranje:** Vitest 5 (cijena, link, provjera upita, površine, prevod), Playwright 1.66 (tokovi na 375 i 1440 px), axe (pristupačnost), Lighthouse 13. Biome za stil koda, `astro check` za tipove.
- **Hosting i okruženja:** lokalno → produkcija na postojećem Hostinger serveru, iza postojećeg Caddy-ja.
- **Spoljni servisi:** Resend (mejl, postojeći nalog i domen). Codex za slike i Kling za video koriste se samo u izradi, ne na sajtu.
- **Ciljne platforme / uređaji:** telefon prvi (od 360 px), tablet, računar; posljednje dvije verzije Chromea, Safarija, Firefoxa i Edgea.
- **Ciljevi performansi:** prva slika do 2,5 s na prosječnom telefonu; promjena boje ispod 0,5 s; 3D se učitava tek na povlačenje ili kad se kupac približi osnovi; model kuće najviše 1,5 MB (sada 4,9 MB); jedan klip za telefon najviše 2 MB.
- **Ograničenja:** videe pušta Vladan; krediti se kupuju samo uz njegovo odobrenje; `noindex` dok ne odobri javnu objavu.

## Provjera ustava (KAPIJA)
| Pravilo | Prije | Poslije | Napomena |
|---|---|---|---|
| I. Razumijevanje prije koda | da | da | brief, spec i dizajn odobreni 2026-12-24 |
| II. Odobrenja | da | da | server, DNS, objava, krediti i svaka kuća traže posebno „da“ |
| III. Dizajn prije gradnje | da | da | `tokeni.css` se prenosi bez izmjene |
| IV. Mali provjerljivi koraci | da | da | etape ispod; računanje ima automatske testove |
| V. Jednostavno, Docker za servise | da | da | nema baze, jedan mali kontejner |
| VI. Podaci i tajne | da | da | upit se ne upisuje na server; brisanje poslije 90 dana je riješeno (O8) |
| VII. Tekst i jezik | da | da | crnogorski i engleski u odvojenim fajlovima |
| VIII. Kvalitet | da | da | Lighthouse, axe i pravi telefon prije objave |

## Odluke
| # | Odluka | Razlog | Odbačeno |
|---|---|---|---|
| O1 | Astro umjesto Next.js-a | skoro sve su gotove stranice, a prototip je običan JS; manje koda na telefonu | Next.js + React: prepisivanje svega bez koristi za kupca |
| O2 | CSS iz prototipa umjesto Tailwinda | odobreni izgled već postoji i ima svoje tokene | Tailwind: isti izgled napisan drugi put |
| O3 | Vladanov server umjesto Vercela | već radi, bez novog troška, isti način objave kao ostali demo sajtovi | Vercel: još jedan nalog i mjesto za praćenje |
| O4 | Adresa `okucnica.vladandjurovic.com` | brend je izmišljen, pa ime u adresi nikoga ne otkriva; svoj domen se dodaje kasnije | `demo.…/okucnica`: ta putanja već pripada drugoj aplikaciji |
| O5 | Mejl preko Resenda, bez baze | domen je već potvrđen; ne čuvamo više nego što treba | baza upita: nepotrebna za demo |
| O6 | Izbori u adresi stranice | isti link otvara istu kuću; radi i pri prelasku na drugu stranicu | nalog ili čuvanje na serveru |
| O7 | Obilazak: posebna stranica `/obilazak/<kuća>` bez skrola; točkić, prst i tastatura vode video sa gustim ključnim kadrovima, kao na Staroj Varoši; video se preuzme cijeli prije prvog pokreta; slike kao rezerva i za prostorije bez filma *(2026-12-25)* | na telefonu se stranica i traka pregledača ne pomjeraju ispod videa, pa nema trzaja; pretapanje uvijek stane na čistoj slici | ljepljivi prikaz vođen skrolom stranice (prva verzija, Vladan našao greške na telefonu) |
| O8 | Brisanje upita poslije 90 dana: Resend ih čuva 30 dana, a pristigle briše kratka skripta u Gmailu | ispunjava NFR-004 bez baze | ručno brisanje: lako se zaboravi |
| O9 | Realistična slika preko 3D osnove | prihvaćeno u dizajnu; isti postupak za sve četiri kuće | čist 3D: manje realno |
| O10 | three 0.180 umjesto 0.188 *(2026-12-25, tokom gradnje)* | svjetlo 3D kuće je izmjereno prema fotografiji na 0.180; novija verzija drugačije računa nebo i mijenja odobreni izgled | novo podešavanje svih materijala |
| O11 | Slike kuća su u `public/media/<kuca>/` *(2026-12-25)* | folder `/kuce/lipa/` je imao istu adresu kao stranica Lipe | isti folder kao stranice |
| O12 | Bojenje fotografije kreće na prvi dodir ili prelaz mišem *(2026-12-25)* | podrazumijevana fotografija već ima prave boje; ocjena brzine na telefonu 67 → 97 | odmah pri otvaranju |
| O13 | Okviri prozora u maski su pravi četvorouglovi (`izrada/maske.py`) *(2026-12-25)* | maska po pikselima je davala neravne bijele okvire | maska po pikselima |
| O14 | Slika kuće u boji za upit pravi se na samoj stranici upita *(2026-12-25)* | radi i kad se upit otvori iz podijeljenog linka | prenos kroz memoriju pregledača |
| O15 | `build.format: 'preserve'` *(2026-12-25)* | uz `file` je folder `/kuce/` zaklanjao stranicu `/kuce`, pa je server javljao da je nema | posebna adresa za ponudu |
| O16 | 3D osnova je mreža na koju se projektuje slika makete *(2026-12-25)* | u miru izgleda isto kao fotografija, a ipak se naginje; naginjanje je ograničeno na 17° jer se dalje vide strane kojih na slici nema | obični 3D materijali, izgledali su kao crtež |
| O17 | Prolazak ima pet kadrova na jednoj putanji; svi su ključni kadrovi jednog Kling klipa od 16 s, uz šesti pomoćni kadar pred kliznim vratima *(2026-12-25)* | slike i video dijele isti materijal, pa se video samo doda preko; stil se mijenja bez promjene mjesta | posebne slike za rezervu i posebni kadrovi za video |
| O18 | Nacrt se crta iz iste makete kao 3D, kao vektor na stranici, a PDF se štampa iz te stranice prije objave *(2026-12-26)* | mjere na nacrtu, 3D i površinama ne mogu da se raziđu; server ne pravi PDF, pa nema novog servisa ni troška |

Obrazloženja i izvori: `istrazivanje.md`.

## Struktura projekta
```
montazne-kuce-2/
├─ src/
│  ├─ pages/            index · kuce/index · kuce/[kuca] · upit · privatnost · 404 · en/(isto) · api/upit.ts
│  ├─ raspored/         Stranica.astro (zaglavlje, podnožje, jezik, SEO)
│  ├─ dijelovi/         PrviEkran · Izbori · Faze · Kartica · Unutra · Stilovi · Osnova · Ponuda · Zavrsno
│  ├─ kuca/             fotografija.ts (boje) · model3d.ts · osnova3d.ts · maketa.ts · galerija.ts · obilazak.ts · izbori.ts
│  ├─ racun/            cijena.ts · link.ts · povrsine.ts · sazetak.ts · upit.ts   (čista logika, testovi pored)
│  ├─ podaci/           kuce/{lipa,dunja,orah,breza}.ts · makete/ (zidovi i namještaj osnove) · kartice.ts · faze.ts · boje.ts
│  ├─ tekst/            me.ts · en.ts
│  ├─ nacrt/            crtač, osnove, presjeci, fasade, slojevi, listovi
│  └─ stil/             tokeni.css · osnova.css · dijelovi
├─ public/media/<kuca>/ naselja, maske, faze, osnova, sobe, stilovi, video, model.glb
├─ izrada/              Blender i Python skripte, uputstva za slike i video
├─ testovi/             e2e
├─ objava/              Dockerfile · docker-compose.yml · caddy-blok.txt · objavi.sh
└─ specs/               dokumenti i prototip (ostaje kao referenca)
```

## Model podataka
→ `model-podataka.md`

## Ugovori / API
→ `ugovori/upit.md` (slanje upita), `ugovori/link.md` (izbori u adresi, sažetak poruke)

## Etape
| Etapa | Šta Vladan dobija | Njegova odluka |
|---|---|---|
| 0. Temelj | prazan sajt sa stilom i testovima; proba skrola kroz video na telefonu | nema |
| 1. Lipa spolja (US1) | naselja, boje, 3D; dotjerane mrlje na zidovima i ivice prozora iz probe | nema |
| 2. Cijena i upit (US2) | prava poruka stiže na mejl | primalac i broj za WhatsApp/Viber |
| 3. Početna, faze, ponuda, osnova (US4, US5, US6) | 12 kuća; kartice dobijaju slike umjesto crteža | izgled osam kuća |
| 4. Enterijer (US3) | sve sobe u sva tri stila; prolazak sa slikama, pa video | probni klip, pa kupovina kredita |
| 5. Pregled Lipe | cijela Lipa na telefonu | odobrenje kvaliteta |
| 6. Dunja, Orah, Breza (US6) | jedna po jedna, istim postupkom | odobrenje svake |
| 7. Engleski (US7) i kvalitet | prevod, brzina, pristupačnost | pregled prevoda |
| 8. Objava | adresa sa `noindex` | posebno „da“ za DNS, Caddy i objavu |

**Video:** Lipa ima tri prolaska, po jedan za stil, napravljena 2026-12-25 u Klingu od postojećih kredita. Dunja, Orah i Breza (odluka Vladana 2026-12-26) su bez Klinga i bez troška: fotografije prostorija se projektuju na 3D raspored iste prostorije i kamera prođe kroz njih (`izrada/film.mjs`). Faze gradnje ostaju slike i prikazuju se samo za Lipu.

## Okruženja i isporuka
- **Lokalno:** `pnpm dev`. Upit se lokalno ne šalje, nego ispisuje u konzoli.
- **Staging:** nema posebnog; kontejner se na serveru prvo provjeri iznutra, pa tek onda Caddy dobija blok.
- **Produkcija:** kontejner `okucnica` na mreži `web`, do 256 MB memorije, sajt izgrađen na računaru, a na serveru samo spakovan u sliku (odluka 2026-12-26: Docker na računaru nema memorije). Adresa: `okucnica.vladandjurovic.com`. Caddy dobija jedan nov blok, uz kopiju starog fajla, `caddy validate` i provjeru portfolija odmah poslije. Povratak: prethodna slika kontejnera ostaje na serveru.
- **Git:** lokalni commit poslije svake etape. GitHub repo samo ako ga Vladan zatraži; do tada se provjere pokreću lokalno.
- **Tajne (.env ključevi, bez vrijednosti):** `RESEND_API_KEY` (poseban ključ, samo za slanje), `UPIT_PRIMA`, `UPIT_SALJE`, `PUBLIC_WHATSAPP`, `PUBLIC_VIBER`, `SAJT_ADRESA`, `IZA_POSREDNIKA`, `INDEKSIRANJE`
- **Mjesečni trošak:** 0 € novog. Resend besplatno šalje 100 mejlova dnevno.

## Rizici
- **Kling iskrivi prostor ili je skup.** Prolazak sa slikama je gotov prije videa, pa sajt ne čeka.
- **Skrol kroz video zastajkuje na iPhoneu.** Mjeri se u etapi 0, probnim klipom iz 3D modela, prije ijednog kredita. Ako ne prođe, ostaje pretapanje slika.
- **Tri nove kuće su najveći dio posla:** svaka traži model, četiri naselja, maske, faze, osnovu, sobe i mjerenje poklapanja. Zato idu jedna po jedna, poslije odobrene Lipe.
- **Slike soba u tri stila se ne poklope.** Svaka kreće od istog vodiča iz modela i mjeri se prije ugradnje.
- **Lighthouse kažnjava `noindex`,** pa ocjena vidljivosti ne može biti 90 dok je demo skriven. Mjeri se lokalno sa uključenim `INDEKSIRANJE`, a objavljena verzija ostaje skrivena.
- **Izmjena Caddy-ja obori druge sajtove.** Kopija, `caddy validate` i provjera odmah poslije.
- **Memorija računara** pri renderovanju: Blender se pokreće samo kad je ima dovoljno.

## Odstupanja od ustava
| Pravilo | Zašto je potrebno | Zašto jednostavnije ne ide |
|---|---|---|
| V. Podrazumijevani stack (bez Tailwinda) | vidi O2 | već jeste jednostavnije |
