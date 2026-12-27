// Xorchilar: oʻylab topilgan 17 qahramon, haqiqiy odamlar emas. Surati umumiy/xorchilar.webp da:
// 17 ustun, yuqori qator — tinch, pastki qator — kuylayotgan holat (sinov/suratlar.mjs va .py yaratadi)
/** n — xorchi raqami (0–16) */
export const xorchi = n => `<span class="xorchi" style="--n:${n}"></span>`;
export const SURAT = new URL('./xorchilar.webp', import.meta.url).href, EN = 186, BOʻY = 336;

/** 17 kishilik xor: 5 soprano, 4 alt, 4 tenor, 4 bas */
export const XOR = [['soprano', 5], ['alt', 4], ['tenor', 4], ['bas', 4]].flatMap(([ovoz, k]) => Array(k).fill(ovoz)).map((ovoz, n) => ({ ovoz, n }));
