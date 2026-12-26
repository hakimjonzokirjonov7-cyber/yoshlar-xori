// Xorchi chizmasi. Oʻylab topilgan qahramonlar, haqiqiy odamlar emas.
const TERI = '#f0b79a', TERI2 = '#e3a384';
const SOCH = [
  c => `<path d="M17.6 17C13.5-5 46.5-5 42.4 17C41 11.500 37 9.800 30 9.800S19 11.500 17.600 17Z" fill="${c}"/>`,
  c => `<path d="M18 26C14 6 20-1 30-1S46 6 42 26C40 27 38 26 38.500 23C40 14 38 9 30 8C22 9 20 14 21.500 23C22 26 20 27 18 26Z" fill="${c}"/>`,
  c => `<path d="M17.5 16C13-4 43-7 42.5 16C41 12 36 11.500 28 8.500C24 9 19 11 17.500 16Z" fill="${c}"/>`,
  c => `<circle cx="30" cy="-3" r="6.500" fill="${c}"/><path d="M17.500 18C14-3 46-3 42.500 18C41 11 36 9 30 9S19 11 17.500 18Z" fill="${c}"/>`];
const ORQA = [() => '', c => `<path d="M17 14C15-2 45-2 43 14L44 30H16Z" fill="${c}"/>`, () => '', () => ''];
const RANG = ['#2b0f0c', '#1d0d10', '#3a1a12', '#24100f'];
const TOʻN = 'M30 27C42 27 48 34 51 50L57 100H3L9 50C12 34 18 27 30 27Z';
let son = 0;

/** tur: 0 va 2 — erkak, 1 va 3 — ayol sochi */
export function xorchi(tur, i = 0) {
  const c = RANG[i % 4], id = 'xt' + (++son);
  return `<svg class="xorchi" viewBox="-1 -11 62 112" aria-hidden="true" focusable="false">
  <defs><clipPath id="${id}"><path d="${TOʻN}"/></clipPath></defs>
  <g class="soya">${ORQA[tur]('#26040f')}<rect x="25.500" y="20" width="9" height="11" fill="#5b2230"/><circle cx="30" cy="14" r="11.500" fill="#6a2c38"/><path d="${TOʻN}" fill="#5a1328"/><path d="M22 27L30 42L38 27L42 29L31 52H29L18 29Z" fill="#3d0817"/>${SOCH[tur]('#26040f')}<path d="M24 14.500h3M33 14.500h3M28 20.500h4" stroke="#2f0a14" stroke-width="1.300"/><rect x="17" y="55" width="26" height="17" rx="1.800" fill="#7d4631"/><path d="M30 55V72" stroke="#4d2418" stroke-width="1.400"/></g>
  <g class="yor">${ORQA[tur](c)}<rect x="25.500" y="20" width="9" height="11" rx="3" fill="${TERI2}"/><circle cx="30" cy="14" r="11.500" fill="${TERI}"/>
  <path d="${TOʻN}" fill="#fff"/><g clip-path="url(#${id})"><path d="M44 24H62V104H49Z" fill="#7c0f2d" opacity=".13"/><path d="M22 27L30 42L38 27L42 29L31 52H29L18 29Z" fill="#a3133a"/></g>${SOCH[tur](c)}
  <circle cx="25.600" cy="14.500" r="1.350" fill="#2b0f0c"/><circle cx="34.400" cy="14.500" r="1.350" fill="#2b0f0c"/><ellipse class="ogʻiz" cx="30" cy="20" rx="2.500" ry="2.800" fill="#7a1526"/>
  <path d="M11 56C16 64 20 66 24 66M49 56C44 64 40 66 36 66" stroke="#d9c4ca" stroke-width="2" fill="none"/><rect x="17" y="55" width="26" height="17" rx="1.800" fill="#ffc46b"/><path d="M30 55V72" stroke="#a86f1c" stroke-width="1.400"/><circle cx="17.500" cy="66" r="3" fill="${TERI}"/><circle cx="42.500" cy="66" r="3" fill="${TERI}"/></g></svg>`;
}

/** 17 kishilik xor: 5 soprano, 4 alt, 4 tenor, 4 bas */
export const XOR = [
  ...[1, 3, 1, 3, 1].map(t => ({ ovoz: 'soprano', tur: t })),
  ...[3, 1, 1, 3].map(t => ({ ovoz: 'alt', tur: t })),
  ...[0, 2, 0, 2].map(t => ({ ovoz: 'tenor', tur: t })),
  ...[2, 0, 2, 0].map(t => ({ ovoz: 'bas', tur: t })),
];
