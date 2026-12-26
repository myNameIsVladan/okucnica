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
1. Maske: rade se za sve tri (`prototip/renderi/maske-<k>.log`), pa pogledati `provjera_<k>-*.png`.
2. Slike soba i osnova: Codex red (`slike/kuce.sh`); poslije njega `P=2 bash slike/kuce.sh dunja/krov:ravnica.png orah/krov:ravnica.png breza/krov:ravnica.png`.
3. Po kući: `sobe_kuce.py`, `slike.py`, `poravnaj.py`, `film.mjs` (jedan po jedan), pa `dijeljenje.py`.
4. Build, `testovi/jezik.spec.ts`, `pristupacnost.spec.ts` i postojeći testovi; pregled na telefonu i računaru.
5. Lighthouse, Docker proba (Docker Desktop nije upaljen; paliti tek kad ima memorije), objava demo linka, memorija, izvještaj.
