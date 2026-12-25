/** Mjesta na putu kroz kuću, redom kojim skrol vodi, i tačka ka kojoj se kadar približava (u % slike). */
export const PUT = [
  { mjesto: 'ulaz', ka: [30, 58] },
  { mjesto: 'kuhinja', ka: [52, 50] },
  { mjesto: 'trpeza', ka: [50, 50] },
  { mjesto: 'dnevna', ka: [68, 50] },
  { mjesto: 'terasa', ka: [50, 45] },
] as const

/** Sobe koje nijesu na putu, pa se vide kao slike poslije prolaska. */
export const OSTALE = ['soba1', 'soba2', 'soba3', 'kupatilo'] as const
