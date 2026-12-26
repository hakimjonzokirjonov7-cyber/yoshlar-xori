// Ovoz turini taxmin qilish: eng past va eng baland qulay nota boʻyicha
export const TURLAR = { soprano: { nom: 'Soprano', d: [60, 81] }, alt: { nom: 'Alt', d: [53, 74] }, tenor: { nom: 'Tenor', d: [48, 69] }, bas: { nom: 'Bas', d: [40, 64] } };
/** Yaqinlik boʻyicha tartiblangan turlar. Past nota koʻproq vaznga ega: yuqorisida falset aralashishi mumkin. */
export function ovozTuri(past, baland) {
  return Object.entries(TURLAR).map(([id, t]) => { const b = baland - t.d[1]; return { id, nom: t.nom, d: t.d, farq: 1.6 * Math.abs(past - t.d[0]) + (b > 0 ? .5 * b : -.9 * b) }; }).sort((a, b) => a.farq - b.farq);
}
