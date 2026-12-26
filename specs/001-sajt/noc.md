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
**05:25:** Dunja, Orah i Breza su završene (slike, filmovi, osnove, 3D, siva faza) i pregledane na telefonu i računaru; `testovi/kuce.spec.ts` prolazi. Ništa ne radi u pozadini.
Demo link osvježen i provjeren u 05:30 (stranice, veličine fajlova, brzina). Svi testovi prolaze.
**05:40: noćni rad je završen.** Lipa na živom linku: 81, 97 i 98 (Lighthouse, tri mjerenja). Postupak iz `objava/Dockerfile` prošao je u čistom folderu bez Dockera (instalacija, izrada, pokretanje, stranice i upit; 80 MB memorije).
Čeka Vladana: pregled kuća i engleskog prevoda (T044 za nove kuće, T057), „da“ za ime, domen, DNS i server (T064 do T066). Prije objave na server ostaje jedna prava proba u Dockeru (T062), kad ima bar 5 GB slobodne memorije.

**2026-12-26, prije podne:** Vladan pregledao: „ostalo je sve dobro“. Mutna velika kartica Lipe na početnoj je ispravljena i objavljena. Ostaje T062 (Docker, traži memoriju) i T065, T066 (server, uz „da“).
