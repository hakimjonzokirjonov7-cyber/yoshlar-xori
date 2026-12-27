// Jamoa nishoni (logotipdan): qoʻllarini koʻtargan dirijyor, yonida xonandalar, ostida kaftdek asos. Rangi — currentColor
const yarim = (x, y, p, r, k) => `<circle cx="${x}" cy="${y}" r="${r}"/><path d="M${x - 20 * k} ${y + r + 3}l${11 * k} 2 ${9 * k} 20 ${9 * k}-20 ${11 * k}-2-${9 * k} 36V${p + 7 * k}L${x - 11 * k} ${p - 7 * k}V${y + r + 39}z"/>`;
const guruh = l => { const s = l.map(q => yarim(...q)).join(''); return s + `<g transform="matrix(-1 0 0 1 330 0)">${s}</g>`; };
const DIRIJYOR = '<circle cx="165" cy="150" r="17"/><path d="M105 132c10 22 25 34 45 40l15 28 15-28c20-6 35-18 45-40-4 34-17 54-46 66l-1 98-13 9-13-9-1-98c-29-12-42-32-46-66z"/>';
/** Toʻliq nishon: ikki yonda uchtadan xonanda */
export const NISHON = `<svg viewBox="0 118 330 258" fill="currentColor" aria-hidden="true">${guruh([[37, 141, 238, 12.5, 1], [75, 163, 262, 12.5, 1], [111, 184, 285, 12.5, 1]])}${DIRIJYOR}<path d="M4 226 165 322 326 226 165 372z"/></svg>`;
/** Kichik oʻlcham (sarlavha qatori): yonda bittadan xonanda, chiziqlar yoʻgʻonroq */
export const NISHONCHA = `<svg viewBox="47 122 236 236" fill="currentColor" aria-hidden="true">${guruh([[81, 168, 250, 17, 1.25]])}<circle cx="165" cy="146" r="21"/><path d="M96 126c12 24 27 38 49 44l20 30 20-30c22-6 37-20 49-44-3 38-17 60-48 74v84l-21 14-21-14v-84c-31-14-45-36-48-74z"/><path d="M50 246 165 314 280 246 165 356z"/></svg>`;
