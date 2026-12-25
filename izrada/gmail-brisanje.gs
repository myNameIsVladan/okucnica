/**
 * Briše upite sa sajta Okućnica iz Gmaila (NFR-004: najviše 90 dana od slanja).
 *
 * Uključivanje (jednom, vlasnik sandučeta):
 *  1. script.google.com → Novi projekat → nalijepi ovaj fajl.
 *  2. Upiši adresu sa koje sajt šalje (UPIT_SALJE) u SALJE.
 *  3. Pokreni "provjeri": samo ispisuje šta bi obrisao. Google traži dozvolu za Gmail.
 *  4. Pokreni "ukljuci" jednom. Od tada se brisanje pokreće svaki dan.
 *
 * Razgovor ide u Otpad 60 dana poslije upita, a Gmail prazni Otpad za još 30.
 * Ako je kupac postao pravi posao, njegove podatke sačuvaj van tog razgovora.
 */
const SALJE = ''
const DANA = 60

function nadji_() {
  if (!SALJE) throw new Error('Prvo upiši adresu u SALJE')
  return GmailApp.search(`from:${SALJE} subject:"Okućnica upit" older_than:${DANA}d -in:trash`, 0, 100)
}
function provjeri() {
  const nadjeni = nadji_()
  console.log(`Za brisanje: ${nadjeni.length}`)
}
function obrisi() {
  for (const razgovor of nadji_()) razgovor.moveToTrash()
}
function ukljuci() {
  for (const o of ScriptApp.getProjectTriggers()) if (o.getHandlerFunction() === 'obrisi') ScriptApp.deleteTrigger(o)
  ScriptApp.newTrigger('obrisi').timeBased().everyDays(1).atHour(4).create()
}
