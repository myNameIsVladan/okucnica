# Izrada slika, modela i videa

Izvor svega za Lipu je u `specs/001-sajt/dizajn/prototip/` (Blender skripte, uputstva za slike, izvorne slike).

| Šta | Kako |
|---|---|
| Manje slike za telefon | `python izrada/slike.py lipa` |
| Slike obilaska i soba | vodič: prototip `proba/vodic-put.html?n=<mjesto>`, a za prostorije van filma `prototip/slike/obilazak/kadrovi.json` i `vodici.mjs`; uputstva u `prototip/slike/put/` i `prototip/slike/obilazak/`; pa `python izrada/prolazak.py` |
| Klipovi za prolazak | `izrada/kling.md`; originali bez žiga su u `izvor/kling/` (nijesu u gitu) |
| Film za skrol (1600×900 i telefon do 2 MB) | `node izrada/video.mjs lipa <stil> <klip>[@od-do] ...` (komande za Lipu su u `izrada/kling.md`), pa vremena mjesta u `src/podaci/kuce/lipa.ts` |
| Nastavak filma kroz ostale prostorije | film iz prethodnog reda premjestiti u `prototip/klipovi/`, pa `node izrada/hod.mjs lipa <stil> specs/001-sajt/dizajn/prototip/klipovi/<stil>.mp4`; ispisana vremena dodati u `src/podaci/kuce/lipa.ts` |
| Uspravne slike malih prostorija (telefon) | kadar u `prototip/slike/obilazak/kadrovi-uspravno.json`, vodič `node izrada/vodic.mjs`, slika `uspravno-<stil>-<prostorija>.png`, pa `python izrada/prolazak.py` i `hod.mjs`; prostorija se upiše u `uspravne` u `src/podaci/kuce/lipa.ts`. Ako `hod.mjs` javi da kadar stoji duže od minuta, pustiti ga ponovo (malo slobodne memorije) |
| Slike za ponudu | `python izrada/kartice.py` |
| Slika osnove | iz prototipa: vodič `vodic-osnova.png`, izrada slike, pa `python poravnaj.py`; rezultat u `public/media/<kuca>/osnova/` |
| 3D model (4,9 → 1,5 MB) | `pnpm dlx @gltf-transform/cli@4.5.1 weld ulaz.glb w.glb`, pa `meshopt w.glb public/media/lipa/model.glb --level medium` |
| Probni klip za skrol | Blender `prolazak.py -- dnevna dnevna_kraj 5 skrol`, pa ffmpeg sa `-g 4 -bf 0` |
| Mjerenje skrola | `pnpm preview`, pa `node izrada/mjeri-skrol.mjs 390 844 4` |
| Slika ekrana za poređenje | `node izrada/snimi.mjs <adresa> <izlaz.png> 1440 820 [3d]` |
| Maske za boje | `python izrada/maske.py [slika za provjeru.png]` |
| Pisma sa našim slovima | `python izrada/pisma.py` |
| Demo na internetu | `node izrada/objava-demo.mjs`, pa `cd build/okucnica-demo && npx vercel deploy --prod --yes` (samo uz Vladanovo „da“); adresa https://okucnica-demo.vercel.app, skriveno od pretrage |
