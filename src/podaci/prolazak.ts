/** Prostorije redom kojim ide obilazak i film; kuca.film ima vrijeme za svaku. */
export const PUT = [
  'ulaz',
  'kuhinja',
  'trpeza',
  'dnevna',
  'terasa',
  'hodnik',
  'soba1',
  'soba2',
  'soba3',
  'kupatilo',
  'toalet',
  'garaza',
] as const

/** Do ovog mjesta kamera ide bez reza, pa obilazak može da stane bilo gdje; dalje staje samo u prostorijama. */
export const BEZ_REZA = PUT.indexOf('terasa')
