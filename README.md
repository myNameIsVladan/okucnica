# Okućnica

Demo sajt za montažne kuće (izmišljen brend). Kuća stoji u pravom naselju, posjetilac joj mijenja boje, okreće je u 3D-u,
gleda osnovu i prolazi kroz prostorije. Četiri pune kuće (Lipa, Dunja, Orah, Breza) i osam kartica, na crnogorskom i engleskom.

Odluke i zahtjevi su u `specs/001-sajt/`, a pravljenje slika, modela i filmova u `izrada/README.md`.

## Pokretanje
Treba Node 22.23 ili noviji i pnpm.

| Šta | Komanda |
|---|---|
| Rad na sajtu | `pnpm dev`, pa http://localhost:4660 |
| Izgrađen sajt | `pnpm build && pnpm preview`, pa http://localhost:4661 |
| Sve brze provjere | `pnpm provjeri` (stil, tipovi, jedinični testovi) |
| Testovi u pregledaču | `pnpm e2e` (traži izgrađen sajt; uz malo memorije `--workers=1`) |

## Gdje je šta
- `src/podaci/kuce/`: jedna kuća, jedan fajl (prostorije, cijene, red obilaska). Nova kuća se dodaje u `index.ts`.
- `src/tekst/me.ts` i `en.ts`: svi tekstovi. Tip pazi da engleskom ništa ne fali.
- `src/pages/[...jezik]/`: iste stranice za oba jezika; engleske su pod `/en`.
- `src/server/`: prijem upita. Upit se nigdje ne čuva, samo se šalje mejlom.
- `public/media/<kuca>/`: slike, film obilaska i 3D model.
- `src/podaci/nacrti.ts` i `src/nacrt/`: 2D nacrt kuće (mjere, krov, presjeci, listovi).
- `public/nacrti/` i `public/en/nacrti/`: PDF nacrti. Poslije svake izmjene nacrta: `pnpm build && node izrada/nacrti.mjs && pnpm build`.

## Tajne
Prepiši `.env.example` u `.env`. Dok su `RESEND_API_KEY`, `UPIT_PRIMA` i `UPIT_SALJE` prazni, sajt je demo: upit se ne šalje i to
piše kupcu. `.env` ne ide u git.

## Demo link
`node izrada/objava-demo.mjs`, pa `cd build/okucnica-demo && npx vercel deploy --prod --yes`. Link je skriven od pretraživača.

## Objava na server
Adresa: https://okucnica.vladandjurovic.com (od 2026-12-26, skriveno od pretraživača). Za novu verziju je dovoljan korak 2.

Samo uz posebno „da“ vlasnika. Redom:
1. DNS zapis za adresu i `/opt/okucnica/.env` na serveru.
2. `SERVER=korisnik@adresa SAJT_ADRESA=https://okucnica.vladandjurovic.com bash objava/objavi.sh`
3. Blok iz `objava/caddy-blok.txt`: kopija starog fajla, `caddy validate`, reload, pa odmah provjera ostalih sajtova.

**Povratak:** na serveru `cd /opt/okucnica && VERZIJA=$(cat .prethodna) docker compose up -d`.

Sajt se izgradi na računaru, a na serveru se samo spakuje, pa Docker na računaru nije potreban. Ključ za server prije toga otključava vlasnik.
