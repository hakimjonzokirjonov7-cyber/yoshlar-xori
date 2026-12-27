// Beshta asosiy sahifa
import { h, ikon, tugma, X, saqla, tozalash, bugun, ketma, XORSONI, ulash, nusxala, xabar, ilovami, kopirik, tebran } from './asos.js';
import { MASHQLAR } from './mashqlar.js';
import { xorSahnasi } from './xorim.js';
import { sozlamaQoʻlla } from './asosiy.js';
import * as M from '../../umumiy/malumot.js';
import { NISHON } from '../../umumiy/nishon.js';
import { a4, nota } from '../../umumiy/tovush.js';

const KUNDALIK = MASHQLAR.filter(m => m.guruh === 'kundalik');
const salom = () => { const s = new Date().getHours(); return s < 5 ? 'Xayrli tun' : s < 11 ? 'Xayrli tong' : s < 17 ? 'Xayrli kun' : s < 22 ? 'Xayrli kech' : 'Xayrli tun'; };
const qatorHavola = (href, b, nom, izoh, oxiri) => h('a', { class: 'qat', href }, ikon(b, 26), h('span', { class: 'qm' }, h('b', {}, nom), izoh && h('small', {}, izoh)), oxiri || ikon('ong', 20));
const qoldi = k => { const n = M.kunSoni(k); return n <= 0 ? 'Bugun' : n === 1 ? 'Ertaga' : n + ' kun qoldi'; };
export const OVOZ_NOMI = { soprano: 'Soprano', alt: 'Alt', tenor: 'Tenor', bas: 'Bas' };

export function uy(el, m) {
  const b = bugun(), qilindi = KUNDALIK.filter(x => b.includes(x.id)).length, k = m.kelasi[0], kn = ketma(), son = X.xor.son;
  const keyingi = KUNDALIK.find(x => !b.includes(x.id));
  el.append(
    h('header', { class: 'sahna' },
      h('div', { class: 'gajim', 'aria-hidden': 'true' }),
      h('div', { class: 'st' }, h('p', {}, salom()), h('h1', {}, son === 0 ? 'Xoringizni yigʻing' : son === XORSONI ? 'Xoringiz toʻliq' : `Xoringizda ${son} xorchi`),
        h('p', { class: 'si' }, son === 0 ? 'Har tugatilgan mashq sahnaga bitta xorchi olib chiqadi.' : son === XORSONI ? 'Keyingi mashq yangi xorni boshlaydi.' : `Toʻliq xorga ${XORSONI - son} ta mashq qoldi.`)),
      xorSahnasi(son)),
    h('div', { class: 'tana' },
      m.yangi && h('a', { class: 'yangi', href: m.yangi, target: '_blank', rel: 'noopener' }, ikon('yuklash', 26), h('span', { class: 'qm' }, h('b', {}, 'Ilovaning yangi versiyasi chiqdi'), h('small', {}, 'Yuklab, ustiga oʻrnating. Natijalaringiz joyida qoladi'))),
      k && h('a', { class: 'yaqin', href: '#/konsert/0' }, h('small', {}, 'Yaqin konsert'), h('b', {}, k.nomi), h('span', {}, [M.sanaMatni(k), M.soatMatni(k)].filter(Boolean).join(', ')), h('em', {}, qoldi(k))),
      h('section', {}, h('div', { class: 'bs' }, h('h2', {}, 'Bugungi mashq'), h('span', {}, kn > 1 ? `${kn} kun ketma-ket` : `${qilindi} / ${KUNDALIK.length}`)),
        h('ul', { class: 'reja' }, KUNDALIK.map(x => h('li', { class: b.includes(x.id) ? 'boʻldi' : '' }, h('a', { href: '#/mashq/' + x.id }, h('i', {}, b.includes(x.id) ? ikon('ha', 18) : ikon(x.belgi, 22)), h('span', { class: 'qm' }, h('b', {}, x.nom), h('small', {}, b.includes(x.id) ? 'Bugun bajarildi' : x.izoh)))))),
        keyingi ? h('a', { class: 'tugma keng', href: '#/mashq/' + keyingi.id }, ikon('oyna', 20), h('span', {}, qilindi ? `Davom etish: ${keyingi.nom}` : 'Mashqni boshlash')) : h('p', { class: 'tamom' }, 'Bugungi mashqlar tugadi. Ovozingizga dam bering.')),
      h('section', {}, h('div', { class: 'bs' }, h('h2', {}, 'Tez kerak boʻladigan')), h('div', { class: 'tezkor' }, ['pianino', 'metronom', 'sozlagich', 'xor'].map(id => { const x = MASHQLAR.find(q => q.id === id); return h('a', { href: '#/mashq/' + id }, ikon(x.belgi, 28), h('span', {}, id === 'pianino' ? 'Kamerton' : id === 'xor' ? 'Dirijyorlik' : x.nom)); }))),
      h('section', { class: 'roʻy' }, qatorHavola('#/mashq/qatlam', 'xor', 'Bir oʻzim xor', 'Toʻrt ovozni oʻzingiz yozib birlashtiring'), qatorHavola('#/mashq/ovoz', 'quloq', X.ovoz ? `Ovozingiz: ${OVOZ_NOMI[X.ovoz.tur]}` : 'Ovozim qaysi?', X.ovoz ? `${nota(X.ovoz.past)} dan ${nota(X.ovoz.baland)} gacha` : 'Bir daqiqada bilib oling'), m.qoshilish?.ochiq && qatorHavola('#/jamoa/qoshilish', 'jamoa', 'Xorga qoʻshilish', 'Ariza yuborish'), qatorHavola('#/jamoa/taklif', 'konsert', 'Xorni tadbirga taklif qilish', 'Taklif yozish'))));
}

// ── Konsertlar ──
const konsertQator = (k, i, ot) => { const d = new Date(+M.vaqt(k) + 5 * 36e5); return h('a', { class: 'kons' + (ot ? ' ot' : ''), href: `#/konsert/${ot ? 'o' : ''}${i}` }, h('time', { datetime: k.sana }, h('b', {}, d.getUTCDate()), h('span', {}, M.OYLAR[d.getUTCMonth()].slice(0, 3))), h('span', { class: 'qm' }, h('b', {}, k.nomi), h('small', {}, [ot ? M.yil(k) : M.soatMatni(k), k.joy].filter(Boolean).join(', '))), !ot && h('em', {}, qoldi(k))); };
export function konsert(el, m, qaysi) {
  if (qaysi) {
    const ot = qaysi[0] === 'o', k = (ot ? m.otgan : m.kelasi)[+qaysi.replace('o', '')];
    if (k) return konsertBir(el, k, ot, m);
  }
  const kanal = M.havolalar(m.aloqa).find(x => x.tur === 'telegram') || M.havolalar(m.aloqa)[0];
  el.append(h('header', { class: 'bosh' }, h('h1', {}, 'Konsertlar')), h('div', { class: 'tana' },
    m.kelasi.length ? h('section', { class: 'roʻy' }, m.kelasi.map((k, i) => konsertQator(k, i))) :
      h('div', { class: 'boʻsh' }, h('div', { class: 'bosh-xor' }, xorSahnasi(0)), h('h2', {}, 'Hozircha eʼlon qilingan konsert yoʻq'), h('p', {}, 'Yangi konsert chiqsa, sana, joy va dasturi shu yerda koʻrinadi.'), kanal && h('a', { class: 'tugma', href: kanal.url, target: '_blank', rel: 'noopener' }, ikon(kanal.tur, 22), h('span', {}, `${kanal.nom} orqali kuzatish`))),
    m.otgan.length > 0 && h('section', {}, h('div', { class: 'bs' }, h('h2', {}, 'Oʻtgan chiqishlar')), h('div', { class: 'roʻy' }, m.otgan.map((k, i) => konsertQator(k, i, true))))));
}
function konsertBir(el, k, ot, m) {
  const kalendar = () => { if (kopirik) return kopirik.kalendar(k.nomi, String(+M.vaqt(k)), String(+M.vaqt(k) + M.TUGASH), M.joyMatni(k), k.izoh || ''); const a = h('a', { href: URL.createObjectURL(new Blob([M.icsFayl(k)], { type: 'text/calendar' })), download: 'konsert.ics' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
  el.append(h('header', { class: 'bosh qizil' }, h('a', { class: 'orqaga', href: '#/konsert', 'aria-label': 'Konsertlarga qaytish' }, ikon('orqaga', 26)), h('div', {}, h('h1', {}, k.nomi), h('p', {}, ot ? 'Boʻlib oʻtgan' : qoldi(k)))),
    h('div', { class: 'tana' }, k.rasm && h('img', { class: 'afisha', src: M.faylYoʻli(m, 'rasm', k.rasm), alt: `${k.nomi} afishasi`, loading: 'lazy' }),
      h('dl', { class: 'tafsil' }, h('div', {}, ikon('soat'), h('dt', {}, 'Vaqti'), h('dd', {}, [M.sanaMatni(k), M.yil(k), M.soatMatni(k)].filter(Boolean).join(', '))), M.joyMatni(k) && h('div', {}, ikon('joy'), h('dt', {}, 'Joyi'), h('dd', {}, M.joyMatni(k))), k.kirish && h('div', {}, ikon('konsert'), h('dt', {}, 'Kirish'), h('dd', {}, k.kirish))),
      k.izoh && h('p', { class: 'izoh' }, k.izoh),
      k.dastur?.length > 0 && h('section', {}, h('h2', {}, 'Dastur'), h('ol', { class: 'dastur' }, k.dastur.map(d => h('li', {}, d)))),
      !ot && h('div', { class: 'qator' }, k.chipta && /^https:/.test(k.chipta) && h('a', { class: 'tugma', href: k.chipta, target: '_blank', rel: 'noopener' }, 'Chipta olish'), k.vaqt && tugma('Kalendarga qoʻshish', kalendar, { belgi: 'konsert', tur: k.chipta ? 'oq' : '' }), M.joyMatni(k) && h('a', { class: 'tugma oq', href: M.xarita(k), target: '_blank', rel: 'noopener' }, ikon('joy', 22), h('span', {}, 'Xaritada ochish')), tugma('Doʻstlarga yuborish', () => ulash([k.nomi, [M.sanaMatni(k), M.soatMatni(k)].filter(Boolean).join(', '), M.joyMatni(k)].filter(Boolean).join('\n')), { belgi: 'ulash', tur: 'oq' }))));
}

// ── Mashqlar ──
export function mashq(el) {
  const b = bugun(), G = [['kundalik', 'Har kungi'], ['vosita', 'Vositalar'], ['bilim', 'Bilim']];
  el.append(h('header', { class: 'bosh' }, h('h1', {}, 'Mashqlar')), h('div', { class: 'tana' }, G.map(([g, nom]) => h('section', {}, h('div', { class: 'bs' }, h('h2', {}, nom)), h('div', { class: 'roʻy' }, MASHQLAR.filter(m => m.guruh === g).map(m => qatorHavola('#/mashq/' + m.id, m.belgi, m.nom, m.izoh, b.includes(m.id) ? h('span', { class: 'ok', title: 'Bugun bajarildi' }, ikon('ha', 18)) : null)))))));
}

// ── Jamoa ──
export function jamoa(el, m, b) {
  if (b === 'qoshilish' || b === 'taklif') return xatYoz(el, m, b);
  const j = m.jamoa, hv = M.havolalar(m.aloqa); let audio;
  const OV = [['soprano', 'Eng baland ayollar ovozi. Koʻpincha asosiy kuyni aytadi.'], ['alt', 'Past va iliq ayollar ovozi. Akkordga rang beradi.'], ['tenor', 'Baland erkaklar ovozi. Oʻrta qatlamni toʻldiradi.'], ['bas', 'Eng past erkaklar ovozi. Butun xor shunga tayanadi.']];
  el.append(h('header', { class: 'sahna past' }, h('div', { class: 'gajim', 'aria-hidden': 'true' }), h('div', { class: 'st' }, h('span', { class: 'nishon', html: NISHON }), h('h1', {}, j.nomi || 'Yoshlar Milliy Xori'), h('p', { class: 'si' }, [j.tuzilgan_yil && `${j.tuzilgan_yil}-yildan beri`, j.rahbar && `Rahbar: ${j.rahbar}`].filter(Boolean).join('. '))), xorSahnasi(17)),
    h('div', { class: 'tana' },
      j.haqida?.length > 0 && h('section', { class: 'matn' }, j.haqida.map(p => h('p', {}, p))),
      h('section', { class: 'roʻy' }, m.qoshilish?.ochiq && qatorHavola('#/jamoa/qoshilish', 'jamoa', 'Xorga qoʻshilish', 'Ariza yuborish'), qatorHavola('#/jamoa/taklif', 'konsert', 'Tadbirga taklif qilish', 'Taklif yozish')),
      m.yozuvlar.length > 0 && h('section', {}, h('div', { class: 'bs' }, h('h2', {}, 'Bizning ijrolarimiz')), h('div', { class: 'ijrolar' }, m.yozuvlar.map(y => y.fayl ? (() => { const a = h('audio', { controls: true, preload: 'none', src: M.faylYoʻli(m, 'yozuv', y.fayl) }); a.addEventListener('play', () => { if (audio && audio !== a) audio.pause(); audio = a; }); return h('div', { class: 'qat tik' }, h('span', { class: 'qm' }, h('b', {}, y.nomi), y.izoh && h('small', {}, y.izoh)), a); })() : h('a', { class: 'ijro', href: y.havola, target: '_blank', rel: 'noopener' }, h('span', { class: 'muq' }, y.muqova && h('img', { src: M.faylYoʻli(m, 'rasm', y.muqova), alt: '', loading: 'lazy', onerror: e => e.target.remove() }), h('i', {}, ikon('oyna', 22))), h('b', {}, y.nomi), h('small', {}, [y.izoh, M.manba(y.havola)[1]].filter(Boolean).join(', ')))))),
      h('section', {}, h('div', { class: 'bs' }, h('h2', {}, 'Xordagi toʻrt ovoz')), h('dl', { class: 'ovozlar' }, OV.map(([o, t]) => h('div', {}, h('dt', {}, OVOZ_NOMI[o]), h('dd', {}, t)))), h('a', { class: 'tugma oq keng', href: '#/mashq/xor' }, ikon('karnay', 22), h('span', {}, 'Toʻrt ovozni birga eshitish'))),
      m.rasmlar.length > 0 && h('section', {}, h('div', { class: 'bs' }, h('h2', {}, 'Suratlar')), h('div', { class: 'suratlar' }, m.rasmlar.map(r => h('img', { src: M.faylYoʻli(m, 'rasm', r.fayl), alt: r.izoh || 'Xor chiqishidan surat', loading: 'lazy' })))),
      hv.length > 0 && h('section', {}, h('div', { class: 'bs' }, h('h2', {}, 'Bizni kuzating')), h('div', { class: 'roʻy' }, hv.map(x => h('a', { class: 'qat', href: x.url, target: '_blank', rel: 'noopener' }, ikon(x.tur, 26), h('span', { class: 'qm' }, h('b', {}, x.nom), h('small', {}, x.yozuv)), ikon('ong', 20)))))));
  return () => audio?.pause();
}

/** Ariza va taklif: matn tayyorlanadi, uni foydalanuvchining oʻzi yuboradi. Serverda hech narsa saqlanmaydi. */
function xatYoz(el, m, tur) {
  const q = tur === 'qoshilish', a = m.aloqa, kim = a.telegram_yozish;
  const M1 = q ? [['ism', 'Ismingiz', 'text', 'given-name', true], ['yosh', 'Yoshingiz', 'number', 'off', true], ['shahar', 'Shahar yoki viloyat', 'text', 'address-level2'], ['ovoz', 'Ovozingiz', 'tanlov'], ['tajriba', 'Musiqa tajribangiz', 'matn'], ['aloqa', 'Telegram yoki telefon', 'text', 'off', true]]
    : [['tashkilot', 'Tashkilot yoki ismingiz', 'text', 'organization', true], ['tadbir', 'Qanday tadbir', 'text', 'off', true], ['sana', 'Sanasi', 'date', 'off'], ['joy', 'Joyi', 'text', 'off'], ['aloqa', 'Telegram yoki telefon', 'text', 'off', true], ['izoh', 'Qoʻshimcha', 'matn']];
  const qiymat = {}; const ovz = X.ovoz ? X.ovoz.tur : '';
  const forma = h('form', { class: 'forma', novalidate: true }, M1.map(([id, nom, t, ac, shart]) => {
    const i = t === 'matn' ? h('textarea', { id: 'f-' + id, rows: 3, maxlength: 400 }) : t === 'tanlov' ? h('select', { id: 'f-' + id }, h('option', { value: '' }, 'Bilmayman'), Object.values(OVOZ_NOMI).map(v => h('option', { value: v, selected: v === OVOZ_NOMI[ovz] }, v))) : h('input', { id: 'f-' + id, type: t, autocomplete: ac, maxlength: 80, ...(t === 'number' ? { min: 5, max: 99, inputmode: 'numeric' } : {}) });
    qiymat[id] = i; if (shart) i.required = true;
    return h('p', {}, h('label', { for: 'f-' + id }, nom, !shart && h('small', {}, ' (ixtiyoriy)')), i, h('small', { class: 'xato', id: 'x-' + id, role: 'alert' }));
  }), h('button', { class: 'tugma keng', type: 'submit' }, q ? 'Ariza matnini tayyorlash' : 'Taklif matnini tayyorlash'),
    h('p', { class: 'mayda' }, 'Yozganlaringiz telefoningizdan chiqmaydi. Tayyor matnni oʻzingiz yuborasiz.'));
  forma.addEventListener('submit', e => {
    e.preventDefault(); let bir;
    for (const [id, nom, t, , shart] of M1) {
      const i = qiymat[id], v = i.value.trim(); let x = '';
      if (shart && !v) x = 'Shu joyni toʻldiring'; else if (t === 'number' && v && !(+v >= 5 && +v <= 99)) x = 'Yoshni raqam bilan yozing, masalan 19';
      forma.querySelector('#x-' + id).textContent = x; i.setAttribute('aria-invalid', x ? 'true' : 'false'); if (x) bir = bir || i;
    }
    if (bir) return bir.focus();
    const v = id => qiymat[id].value.trim();
    const s = !q && v('sana') ? (([y, o, k]) => `${+k}-${M.OYLAR[o - 1]} ${y}`)(v('sana').split('-')) : '';
    const matn = (q ? ['Assalomu alaykum! Xorga qoʻshilmoqchiman.', `Ism: ${v('ism')}`, `Yosh: ${v('yosh')}`, v('shahar') && `Shahar: ${v('shahar')}`, v('ovoz') && `Ovoz: ${v('ovoz')}${X.ovoz && v('ovoz') === OVOZ_NOMI[X.ovoz.tur] ? ` (${nota(X.ovoz.past)}–${nota(X.ovoz.baland)})` : ''}`, v('tajriba') && `Tajriba: ${v('tajriba')}`, `Aloqa: ${v('aloqa')}`]
      : ['Assalomu alaykum! Xorni tadbirimizga taklif qilmoqchimiz.', `Kimdan: ${v('tashkilot')}`, `Tadbir: ${v('tadbir')}`, s && `Sana: ${s}`, v('joy') && `Joy: ${v('joy')}`, `Aloqa: ${v('aloqa')}`, v('izoh') && `Qoʻshimcha: ${v('izoh')}`]).filter(Boolean).join('\n');
    const hv = M.havolalar(a), ig = hv.find(x => x.tur === 'instagram') || hv[0];
    joyi.replaceChildren(h('div', { class: 'tayyor kir' }, h('h2', { tabindex: -1 }, 'Matn tayyor'), h('pre', {}, matn),
      h('div', { class: 'qator' }, kim ? h('a', { class: 'tugma', href: `https://t.me/${kim}?text=${encodeURIComponent(matn)}`, target: '_blank', rel: 'noopener' }, ikon('telegram', 22), h('span', {}, 'Telegramda yuborish')) : h('button', { type: 'button', class: 'tugma', onclick: async () => { const ok = await nusxala(matn); xabar(ok ? 'Matn nusxalandi' : 'Nusxalab boʻlmadi, matnni qoʻlda belgilang'); if (ok && ig) (h('a', { href: ig.url, target: '_blank', rel: 'noopener' })).click(); } }, ikon('nusxa', 22), h('span', {}, ig ? `Nusxalab, ${ig.nom}ni ochish` : 'Nusxalash')), tugma('Boshqa ilovada yuborish', () => ulash(matn), { belgi: 'ulash', tur: 'oq' }), tugma('Tahrirlash', () => { joyi.replaceChildren(forma); }, { tur: 'shaffof' })),
      !kim && ig && h('p', { class: 'mayda' }, `Matnni ${ig.nom} (${ig.yozuv}) xabariga qoʻyib yuboring.`)));
    joyi.querySelector('h2').focus();
  });
  const joyi = h('div', {}, forma);
  el.append(h('header', { class: 'bosh qizil' }, h('a', { class: 'orqaga', href: '#/jamoa', 'aria-label': 'Jamoaga qaytish' }, ikon('orqaga', 26)), h('div', {}, h('h1', {}, q ? 'Xorga qoʻshilish' : 'Xorni taklif qilish'))),
    h('div', { class: 'tana' }, q && m.qoshilish?.talablar?.length > 0 && h('ul', { class: 'talab' }, m.qoshilish.talablar.map(t => h('li', {}, t))), q && !X.ovoz && h('p', { class: 'izoh' }, 'Ovozingizni bilmasangiz, avval ', h('a', { href: '#/mashq/ovoz' }, '«Ovozim qaysi?»'), ' sinovidan oʻting: natija arizaga oʻzi qoʻshiladi.'), joyi));
}

// ── Sozlamalar ──
export function sozlama(el, m) {
  const s = X.soz, saqlab = (k, v) => { s[k] = v; saqla(); sozlamaQoʻlla(); tebran(); };
  const tanlov = (nom, k, q, izoh) => h('fieldset', { class: 'tanlov' }, h('legend', {}, nom), h('div', { class: 'seg' }, q.map(([v, t]) => { const id = `s-${k}-${v}`; return [h('input', { type: 'radio', name: k, id, checked: String(s[k]) === String(v), onchange: () => saqlab(k, v) }), h('label', { for: id }, t)]; })), izoh && h('small', {}, izoh));
  const oʻrnat = h('button', { type: 'button', class: 'qat', hidden: !window.yxOʻrnat, onclick: async () => { const e = window.yxOʻrnat; if (!e) return; e.prompt(); await e.userChoice; window.yxOʻrnat = null; oʻrnat.hidden = true; } }, ikon('yuklash', 26), h('span', { class: 'qm' }, h('b', {}, 'Telefonga oʻrnatish'), h('small', {}, 'Bosh ekranga qoʻshiladi, internetsiz ham ochiladi')));
  const koʻr = () => { oʻrnat.hidden = false; }; addEventListener('yx-ornat', koʻr);
  const ios = /iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone && !ilovami;
  const oxirgi = h('div', {}); let aniq = 0;
  const oʻchir = h('button', { type: 'button', class: 'qat xavf', onclick: () => { if (!aniq) { aniq = 1; oʻchir.querySelector('b').textContent = 'Rostdan oʻchirilsinmi? Yana bir bosing'; setTimeout(() => { aniq = 0; oʻchir.querySelector('b').textContent = 'Natijalarimni oʻchirish'; }, 4000); return; } tozalash(); try { kopirik?.eslatma(''); } catch {} try { indexedDB.deleteDatabase('yx-yozuv'); indexedDB.deleteDatabase('yx-qatlam'); } catch {} sozlamaQoʻlla(); xabar('Hammasi oʻchirildi'); location.hash = '#/uy'; } }, ikon('axlat', 26), h('span', { class: 'qm' }, h('b', {}, 'Natijalarimni oʻchirish'), h('small', {}, 'Xorim, ovoz natijasi va yozuvlar oʻchadi')));
  const esl = h('input', { type: 'time', id: 's-esl', value: s.eslatma || '', onchange: e => { eslHolat(); saqlab('eslatma', e.target.value); try { kopirik.eslatma(e.target.value); xabar(e.target.value ? `Har kuni ${e.target.value} da eslatiladi` : 'Eslatma oʻchirildi'); } catch { xabar('Eslatma yoqilmadi'); } } });
  // iPhone boʻsh vaqt katagini oppoq koʻrsatadi: ustiga yozuv qoʻyiladi
  const eslOʻram = h('span', { class: 'vt' }, esl), eslOʻchir = h('button', { type: 'button', class: 'matnli', onclick: () => { esl.value = ''; esl.dispatchEvent(new Event('change')); } }, 'Oʻchirish');
  const eslHolat = () => { eslOʻchir.hidden = !esl.value; eslOʻram.classList.toggle('tola', !esl.value); eslOʻram.classList.toggle('vaqtsiz', !esl.value && kopirik?.tur?.() === 'ios'); };
  eslHolat();
  el.append(h('header', { class: 'bosh' }, h('h1', {}, 'Sozlamalar')), h('div', { class: 'tana' },
    h('section', { class: 'sozlar' }, tanlov('Koʻrinish', 'mavzu', [['tizim', 'Telefondagidek'], ['kun', 'Yorugʻ'], ['tun', 'Tungi']]), tanlov('Nota nomlari', 'nota', [['dore', 'Do Re Mi'], ['lotin', 'C D E']]), tanlov('Lya notasi (A4)', 'a4', [[440, '440 Hz'], [441, '441'], [442, '442'], [443, '443']], 'Sozlagich, pianino va mashqlar shu balandlikda ishlaydi.'), tanlov('Tebranish', 'tebranish', [[true, 'Yoqilgan'], [false, 'Oʻchiq']]),
      ilovami && h('p', { class: 'eslat' }, h('label', { for: 's-esl' }, 'Kundalik mashq eslatmasi'), eslOʻram, eslOʻchir)),
    h('section', { class: 'roʻy' }, oʻrnat, ios && h('div', { class: 'qat' }, ikon('ulash', 26), h('span', { class: 'qm' }, h('b', {}, 'iPhoneʼga oʻrnatish'), h('small', {}, 'Safariʼda «Ulashish» tugmasi, keyin «Bosh ekranga qoʻshish» (Add to Home Screen)'))), h('button', { type: 'button', class: 'qat', onclick: () => ulash('Yoshlar Xori ilovasi: ovoz va quloq mashqlari, konsertlar', m.sayt || (ilovami ? '' : location.href.split('#')[0])) }, ikon('ulash', 26), h('span', { class: 'qm' }, h('b', {}, 'Ilovani ulashish'))), h('a', { class: 'qat', href: '../maxfiylik.html' }, ikon('qalqon', 26), h('span', { class: 'qm' }, h('b', {}, 'Maxfiylik'), h('small', {}, 'Ovozingiz va javoblaringiz telefoningizdan chiqmaydi')), ikon('ong', 20)), oʻchir),
    h('p', { class: 'mayda markaz' }, `Yoshlar Xori ${kopirik?.versiya?.() || m.apk?.versiya || ''}. Bepul, reklamasiz. Suratdagi xonandalar badiiy obraz, jamoa aʼzolari emas.`)));
  return () => removeEventListener('yx-ornat', koʻr);
}
