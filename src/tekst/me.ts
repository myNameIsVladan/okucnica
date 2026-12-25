// Svi tekstovi sajta na crnogorskom. en.ts mora imati isti oblik (tip Tekst).
export const me = {
  jezik: 'sr-Latn-ME',
  opste: {
    preskoci: 'Preskoči na sadržaj',
    glavniMeni: 'Glavni meni',
    dno: 'Dno',
    kuce: 'Kuće',
    faze: 'Faze gradnje',
    fazeKratko: 'Gradnja',
    upit: 'Upit',
    privatnost: 'Privatnost',
    izmisljeno: 'Okućnica je izmišljen brend za prikaz. Cijene, rokovi i kvadrature su primjer.',
    opis: 'Montažne kuće koje postaviš u svoj kraj, obojiš i okreneš prije nego što pitaš za ponudu.',
    nema: 'Ove stranice nema',
    nemaOpis: 'Adresa je pogrešna ili je stranica premještena.',
    naPocetnu: 'Idi na početnu',
  },
  mjesto: {
    naziv: 'Naselje',
    stavke: { ravnica: 'U ravnici', more: 'Uz more', planina: 'Na planini', vece: 'Uveče' },
  },
  dio: {
    fasada: {
      naziv: 'Fasada',
      kratko: 'Fasada',
      stavke: {
        bijela: 'Bijela',
        pijesak: 'Pijesak',
        siva: 'Siva',
        terakota: 'Terakota',
        maslina: 'Maslina',
        grafit: 'Grafit',
      } as Record<string, string>,
    },
    obloga: {
      naziv: 'Drvo',
      kratko: 'Drvo',
      stavke: { hrast: 'Hrast', orah: 'Orah', siva: 'Sivo drvo', crna: 'Crno drvo' } as Record<string, string>,
    },
    krov: {
      naziv: 'Krov',
      kratko: 'Krov',
      stavke: { antracit: 'Antracit', crvena: 'Crvena', smedja: 'Smeđa', siva: 'Siva' } as Record<string, string>,
    },
    stolarija: {
      naziv: 'Prozori i garaža',
      kratko: 'Prozori',
      stavke: { antracit: 'Antracit', bijela: 'Bijela', orah: 'Orah' } as Record<string, string>,
    },
  },
  paket: {
    naziv: 'Paket',
    kljuc: { ime: 'Ključ u ruke', opis: 'Useljiva kuća, bez temelja i kuhinje.' },
    siva: { ime: 'Siva faza', opis: 'Zatvorena kuća. Fasadu i unutrašnjost radiš poslije.' },
  },
  stil: { hrast: 'Hrast i lan', orah: 'Orah i kamen', gradski: 'Gradski' },
  prvi: {
    kuca: 'Kuća {kuca}',
    staMijenjas: 'Šta mijenjaš',
    prevuci: 'Prevuci kuću da je okreneš',
    ucitava: 'Učitavam 3D kuću…',
    nazad: 'Vrati na fotografiju',
    nema3d: '3D prikaz nije dostupan, boje i naselja rade.',
    primjer: 'primjer cijene',
    saDoplatom: 'primjer, sa doplatom {iznos}',
    slikaOpis: 'Kuća {kuca} u naselju',
    modelOpis: '3D model kuće {kuca}. Prevuci ili koristi strelice lijevo i desno da je okreneš.',
    posalji: 'Pošalji upit',
  },
  kuce: {
    lipa: {
      uvod: 'Prizemna montažna kuća sa garažom, 130\u00a0m². Postavi je u svoj kraj i izaberi boje.',
      opis: 'Lipa, prizemna montažna kuća od 130 m² sa garažom, terasom i trijemom.',
    },
  } as Record<string, { uvod: string; opis: string }>,
  pocetna: { naslov: 'Okućnica, montažne kuće', otvori: 'Otvori Lipu' },
}

export type Tekst = typeof me
