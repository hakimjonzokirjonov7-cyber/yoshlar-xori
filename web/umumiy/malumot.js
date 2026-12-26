// Ommaviy maʼlumot: konsertlar, aloqa, rasm va yozuvlar
export const OYLAR = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
export const KUNLAR = ['yakshanba', 'dushanba', 'seshanba', 'chorshanba', 'payshanba', 'juma', 'shanba'];

/** Konsert vaqti doim Toshkent vaqti (UTC+5) boʻyicha */
export const vaqt = k => new Date(`${k.sana}T${k.vaqt || '19:00'}:00+05:00`);
const toshkent = d => new Date(d.getTime() + 5 * 36e5);
/** Vaqti yozilmagan konsertda soat koʻrsatilmaydi */
export const soatMatni = k => k.vaqt ? `soat ${k.vaqt}` : '';
export const manba = u => /youtu/.test(u) ? ['youtube', 'YouTube'] : /t\.me/.test(u) ? ['telegram', 'Telegram'] : /instagram/.test(u) ? ['instagram', 'Instagram'] : ['oyna', 'Video'];
export const sanaMatni = k => { const d = toshkent(vaqt(k)); return `${d.getUTCDate()}-${OYLAR[d.getUTCMonth()]}, ${KUNLAR[d.getUTCDay()]}`; };
export const yil = k => toshkent(vaqt(k)).getUTCFullYear();
export const kunSoni = k => { const a = toshkent(new Date()), b = toshkent(vaqt(k)); return Math.round((Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), b.getUTCDate()) - Date.UTC(a.getUTCFullYear(), a.getUTCMonth(), a.getUTCDate())) / 864e5); };
export const TUGASH = 2 * 36e5;

export function tartibla(m) {
  const yaroqli = (m.konsertlar || []).filter(k => k && k.nomi && /^\d{4}-\d\d-\d\d$/.test(k.sana || '') && !isNaN(vaqt(k)) && k.korinsin !== false), hozir = Date.now();
  const kel = yaroqli.filter(k => +vaqt(k) + TUGASH > hozir).sort((a, b) => vaqt(a) - vaqt(b));
  const ot = yaroqli.filter(k => +vaqt(k) + TUGASH <= hozir).sort((a, b) => vaqt(b) - vaqt(a));
  return { ...m, kelasi: kel, otgan: ot, rasmlar: (m.rasmlar || []).filter(r => r && r.fayl), yozuvlar: (m.yozuvlar || []).filter(y => y && y.nomi && (y.fayl || y.havola)) };
}

const bos = { jamoa: {}, aloqa: {}, qoshilish: { ochiq: true }, konsertlar: [], yozuvlar: [], rasmlar: [], apk: {} };
/** manzillar roʻyxatidan birinchi ochilgani olinadi */
export async function yukla(...manzil) {
  for (const u of manzil.filter(Boolean)) {
    try { const r = await fetch(u, { cache: 'no-cache' }); if (r.ok) return { ...tartibla({ ...bos, ...await r.json() }), asos: new URL('../', new URL(u, location.href)).href }; } catch {}
  }
  return tartibla(bos);
}

const p2 = n => String(n).padStart(2, '0');
const ics = d => `${d.getUTCFullYear()}${p2(d.getUTCMonth() + 1)}${p2(d.getUTCDate())}T${p2(d.getUTCHours())}${p2(d.getUTCMinutes())}00Z`;
export const joyMatni = k => [k.joy, k.manzil].filter(Boolean).join(', ');
export function googleKalendar(k) {
  const b = vaqt(k), q = new URLSearchParams({ action: 'TEMPLATE', text: k.nomi, dates: `${ics(b)}/${ics(new Date(+b + TUGASH))}`, location: joyMatni(k), details: k.izoh || '' });
  return 'https://calendar.google.com/calendar/render?' + q;
}
const qoch = s => String(s || '').replace(/([\\;,])/g, '\\$1').replace(/\r?\n/g, '\\n');
export function icsFayl(k) {
  const b = vaqt(k);
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Yoshlar Milliy Xori//UZ', 'BEGIN:VEVENT', `UID:${k.sana}-${encodeURIComponent(k.nomi).slice(0, 40)}@yoshlar-xori`, `DTSTAMP:${ics(new Date())}`,
    `DTSTART:${ics(b)}`, `DTEND:${ics(new Date(+b + TUGASH))}`, `SUMMARY:${qoch(k.nomi)}`, `LOCATION:${qoch(joyMatni(k))}`, `DESCRIPTION:${qoch(k.izoh)}`,
    'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', `DESCRIPTION:${qoch(k.nomi)}`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
}
export const xarita = k => k.xarita && /^https:\/\//.test(k.xarita) ? k.xarita : 'https://yandex.uz/maps/?text=' + encodeURIComponent(joyMatni(k) || 'Toshkent');
/** Rasm yoki yozuv manzili: toʻliq havola yoki maʼlumot kelgan sayt ichidagi papka */
export const faylYoʻli = (m, papka, f) => /^https:/.test(f) ? f : `${m.asos || '../'}${papka}/${f}`;
export const havolalar = a => [
  a.telegram_kanal && { tur: 'telegram', nom: 'Telegram', yozuv: '@' + a.telegram_kanal, url: 'https://t.me/' + a.telegram_kanal },
  a.instagram && { tur: 'instagram', nom: 'Instagram', yozuv: '@' + a.instagram, url: 'https://www.instagram.com/' + a.instagram + '/' },
  a.youtube && { tur: 'youtube', nom: 'YouTube', yozuv: 'YouTube', url: /^https:/.test(a.youtube) ? a.youtube : 'https://www.youtube.com/@' + a.youtube },
  a.telefon && { tur: 'telefon', nom: 'Telefon', yozuv: a.telefon, url: 'tel:' + a.telefon.replace(/[^+\d]/g, '') },
  a.pochta && { tur: 'pochta', nom: 'Pochta', yozuv: a.pochta, url: 'mailto:' + a.pochta },
].filter(Boolean);
