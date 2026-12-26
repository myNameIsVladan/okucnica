# Noćni rad 26.12.2026.

Vladan je odobrio Lipu i tražio da se uradi ostalo bez čekanja; pregleda ujutro.

- Bez Klinga i bez ikakvog troška. Scene za Dunju, Orah i Brezu prave se od slika iz Codexa, u kvalitetu Lipe.
- Demo link se smije osvježavati. Nov server, DNS i domen čekaju posebno „da“.
- Kad se limit potroši, rad se nastavlja sam poslije obnove.

## Stanje
- [ ] Dunja
- [ ] Orah
- [ ] Breza
- [ ] Engleski, pristupačnost, brzina, slika za dijeljenje (faza 9)
- [ ] Docker i README, bez objave na server (faza 10)
- [ ] Demo link osvježen i provjeren

## Kako se radi
- Stil: Dunja hrast, Orah orah, Breza gradski. Po jedan stil i jedan obilazak.
- Zidovi: `izrada/zidovi.py` pravi `src/podaci/makete/<kuca>.json` (sajt i Blender čitaju isto). Modeli: `prototip/blender/{opsta,dunja,orah,breza}.py`, promjenljiva `KUCA=<ime>` za `proba_modela`, `render_lipa`, `maske`, `izvezi`.
- Slike: `prototip/slike/<kuca>/`, uputstva `izrada/uputstva_*.py`, pokretanje `prototip/slike/kuce.sh`.
- Faze gradnje su samo na početnoj (Lipa). Okolina i teksture 3D-a dijele se sa Lipom.

## Sljedeći korak
Memorija je tijesna (druga sesija radi): najviše 2 Codex posla uporedo, Blender i Chrome jedan po jedan.
Postupak po kući je u `izrada/README.md`. Gotovo: naselja, modeli `model.glb`, kod, tekstovi, engleski, fajlovi za objavu, README.
**Film Dunje je gotov, pregledan i sačuvan (hod skraćen za sve kuće da se ivice ne razvlače).**
**04:50:** maske za sve tri kuće su gotove i pregledane (tačne). U pozadini, redom i sam: film Dunje, pa Orah, pa Breza (skripta `niz.sh` u scratchpadu: `sobe_kuce`, `slike`, `poravnaj`, `film`), pa slike krova. Codex pravi još 7 slika (uspravni toalet Oraha; kupatilo, toalet i garaža Breze); ako potroši limit, čeka i nastavlja sam. Na kraju piše „SVE GOTOVO“. Ne pokretati ponovo dok radi.
1. Pogledati probne kadrove filma (scratchpad `film/`); po potrebi popraviti `hod` u `izrada/obilazak/kadrovi.json` i pustiti `node izrada/film.mjs <k>` ponovo.
2. Build, `testovi/jezik.spec.ts`, `pristupacnost.spec.ts` i postojeći testovi; pregled na telefonu i računaru.
3. Lighthouse, Docker proba (Docker Desktop nije upaljen; paliti tek kad ima memorije), objava demo linka, memorija, izvještaj.
