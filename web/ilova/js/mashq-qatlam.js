// «Bir oʻzim xor»: toʻrt ovozni birma-bir oʻzingiz kuylaysiz, ilova ularni birlashtiradi
import { h, tugma, ikon, X, saqla, tebran, xabar, ekranYoniq, faylUlash, bajardi } from './asos.js';
import { bosqich } from './bosqich.js';
import { audio, audioBormi, chiqishga, xorOvozi, urish, nota, KUY, OVOZLAR } from '../../umumiy/tovush.js';
import { mikrofonXatosi } from '../../umumiy/eshit.js';
import { xorchi } from '../../umumiy/xorchi.js';
import { Yozgich, aralashtir, daraja, wav, hammasi, qoʻy, oʻchir } from './qatlam-audio.js';

const NOM = { soprano: 'Soprano', alt: 'Alt', tenor: 'Tenor', bas: 'Bas' }, TARTIB = ['bas', 'tenor', 'alt', 'soprano'], TUR = { soprano: 1, alt: 3, tenor: 0, bas: 2 };
const QADAM = 1.9, UZ = QADAM * KUY.length, DUM = .7, SANOQ = QADAM / 2, CHEGARA = { erkak: [43, 64], ayol: [55, 76] };

/** Ovoz yoʻlini kuylovchining oʻz balandligiga oktavalab koʻchiradi */
export function yoʻlNotalari(ovoz, [p, b]) {
  const n = KUY.map(a => a[OVOZLAR.indexOf(ovoz)]); let eng = 0, ball = Infinity;
  for (let k = -3; k <= 3; k++) { const s = n.reduce((q, m) => q + Math.max(0, p + 1 - (m + 12 * k), m + 12 * k - (b - 1)), 0) * 10 + Math.abs(k) * 3 + Math.abs(n.reduce((q, m) => q + m, 0) / n.length + 12 * k - (p + b) / 2) * .1; if (s < ball) { ball = s; eng = k; } }
  return n.map(m => m + 12 * eng);
}

export default function (el) {
  const S = X.qatlam; let yoʻl = new Map(), jim = new Set(), chal = null, yz = null, raf = 0, tirik = true, ovozlar = [], soat = [];
  const chegara = () => X.ovoz ? [X.ovoz.past, X.ovoz.baland] : CHEGARA[S.kim || 'erkak'];
  const kech = () => { if (Number.isFinite(S.kech)) return S.kech / 1000; const c = audioBormi(); return Math.min(.3, (c?.outputLatency || .02) + (c?.baseLatency || .01) + .02); };
  const kut = (ms, f) => soat.push(setTimeout(f, ms));
  const toʻxta = () => { cancelAnimationFrame(raf); soat.forEach(clearTimeout); soat = []; chal?.uz(); chal = null; ovozlar.forEach(o => o.toʻxta(.1)); ovozlar = []; yz?.yop(); yz = null; ekranYoniq(false); };

  // ── bosh koʻrinish ──
  const bosh = () => {
    toʻxta(); const qat = {}, bor = [...yoʻl.keys()], keyingi = TARTIB.find(o => !yoʻl.has(o));
    const chiz = () => TARTIB.forEach(o => { const y = yoʻl.has(o), j = jim.has(o); qat[o].classList.toggle('yoniq', y && !j); qat[o].classList.toggle('kuylayapti', !!chal && y && !j); });
    const oyna = tugma('Eshitish', () => {
      if (chal) { chal.uz(); chal = null; cancelAnimationFrame(raf); yugur.style.transform = 'scaleX(0)'; oyna.lastChild.textContent = 'Eshitish'; chiz(); return; }
      const c = audio(), t0 = c.currentTime + .12; chal = aralashtir(c, chiqishga(), [...yoʻl.values()], { t0, kech: kech(), zalmi: S.zal !== false, ochiq: o => !jim.has(o) }); oyna.lastChild.textContent = 'Toʻxtatish'; chiz();
      const kadr = () => { const t = c.currentTime - t0; yugur.style.transform = `scaleX(${Math.max(0, Math.min(1, t / UZ))})`; if (t > UZ + DUM) { if (chal) oyna.click(); return; } raf = requestAnimationFrame(kadr); }; raf = requestAnimationFrame(kadr);
    }, { belgi: 'oyna', tur: 'oltin' });
    const yugur = h('i', {}), kechYozuv = h('output', { for: 'ql-kech' }, `${Math.round(kech() * 1000)} ms`);
    for (const o of ['soprano', 'alt', 'tenor', 'bas']) {
      const y = yoʻl.has(o);
      qat[o] = h('li', { class: 'ql-q' }, h('span', { class: 'ql-x', html: xorchi(TUR[o], TARTIB.indexOf(o)) }), h('span', { class: 'qm' }, h('b', {}, NOM[o]), h('small', {}, y ? 'Yozilgan' : o === keyingi ? (bor.length ? 'Navbat shunda' : 'Shundan boshlang') : 'Hali yozilmagan')),
        y && h('button', { type: 'button', class: 'dumaloq', 'aria-pressed': String(jim.has(o)), 'aria-label': `${NOM[o]}: ovozini oʻchirib turish`, onclick: e => { jim.has(o) ? jim.delete(o) : jim.add(o); e.currentTarget.setAttribute('aria-pressed', String(jim.has(o))); if (chal) chal.kuchlar[o].gain.setTargetAtTime(jim.has(o) ? 0 : 1, audio().currentTime, .03); tebran(); chiz(); } }, ikon('karnay')),
        h('button', { type: 'button', class: 'ql-yoz', 'aria-label': `${NOM[o]}: ${y ? 'qayta yozish' : 'yozish'}`, onclick: () => yoz(o) }, h('i', {})));
    }
    const yubor = tugma('Doʻstlarga yuborish', async () => { yubor.disabled = true; yubor.lastChild.textContent = 'Tayyorlanyapti'; try { const f = await wav([...yoʻl.values()].filter(y => !jim.has(y.id)), UZ + DUM, { kech: kech(), zalmi: S.zal !== false }); await faylUlash(f, 'bir-ozim-xor.wav'); } catch (e) { console.warn(e); xabar('Fayl tayyorlanmadi, qayta urinib koʻring'); } yubor.disabled = false; yubor.lastChild.textContent = 'Doʻstlarga yuborish'; }, { belgi: 'ulash', tur: 'oq' });
    const segm = (nom, k, q, qiymat) => h('fieldset', { class: 'tanlov' }, h('legend', { class: 'koʻrinmas' }, nom), h('div', { class: 'seg' }, q.map(([v, t]) => [h('input', { type: 'radio', name: k, id: `ql-${k}-${v}`, checked: String(qiymat) === String(v), onchange: () => { S[k] = v; saqla(); tebran(); } }), h('label', { for: `ql-${k}-${v}` }, t)])));
    bosqich(el, h('div', { class: 'ql' }, h('div', {}, h('h2', {}, bor.length === 4 ? 'Xoringiz tayyor' : bor.length ? `${bor.length} ta ovoz tayyor` : 'Toʻrt ovoz, bitta odam'), h('p', {}, bor.length ? (keyingi ? `Endi ${NOM[keyingi].toLowerCase()}ni yozing: oldingilari quloqchinda jaranglab turadi.` : 'Eshiting, ovozlarni alohida oʻchirib koʻring yoki doʻstlarga yuboring.') : 'Har ovozni navbat bilan kuylaysiz, ilova ularni bitta xorga birlashtiradi. Quloqchin taqing.')),
      !X.ovoz && !bor.length && segm('Kim kuylaydi', 'kim', [['erkak', 'Erkak ovozi'], ['ayol', 'Ayol ovozi']], S.kim || 'erkak'),
      h('ul', { class: 'ql-r' }, ['soprano', 'alt', 'tenor', 'bas'].map(o => qat[o])), h('div', { class: 'ql-y', 'aria-hidden': 'true' }, yugur),
      bor.length > 0 && h('div', { class: 'qator' }, oyna, yubor),
      bor.length > 0 && h('details', { class: 'ql-s' }, h('summary', {}, 'Ovozlarni moslash'), segm('Xona', 'zal', [[true, 'Konsert zali'], [false, 'Aks-sadosiz']], S.zal !== false),
        h('label', { for: 'ql-kech' }, 'Kechikish ', kechYozuv), h('input', { type: 'range', id: 'ql-kech', min: 0, max: 450, step: 5, value: Math.round(kech() * 1000), oninput: e => { S.kech = +e.target.value; kechYozuv.textContent = `${S.kech} ms`; }, onchange: saqla }), h('p', { class: 'mayda' }, 'Ovozlaringiz bir-biridan kechiksa, suring va qayta eshiting. Simsiz quloqchinda koʻproq surish kerak boʻladi.'),
        h('button', { type: 'button', class: 'matnli', onclick: async () => { for (const o of [...yoʻl.keys()]) await oʻchir(o).catch(() => {}); yoʻl.clear(); jim.clear(); bosh(); xabar('Ovozlar oʻchirildi'); } }, 'Hammasini oʻchirib, boshidan')),
      h('p', { class: 'mayda' }, 'Yozuvlar faqat shu telefonda turadi.')));
    chiz();
  };

  // ── yozish ──
  const yoz = async o => {
    toʻxta(); audio(); const men = yz = new Yozgich();
    try { await men.och(); } catch (e) { men.yop(); if (!tirik || yz !== men) return; yz = null; const [a, b] = mikrofonXatosi(e); bosqich(el, h('div', { class: 'menyu markaz' }, ikon('mik', 56), h('h2', {}, a), h('p', {}, b), tugma('Qayta urinish', () => yoz(o), { tur: 'oltin' }), tugma('Orqaga', bosh, { tur: 'shaffof' }))); return; }
    if (!tirik || yz !== men) return men.yop(); ekranYoniq(true);
    const n = yoʻlNotalari(o, chegara()), past = Math.min(...n), bal = Math.max(...n), c = audio();
    const ust = n.map((m, i) => h('i', { uslub: `left:${i * 12.5}%;bottom:${bal === past ? 45 : 7 + (m - past) / (bal - past) * 66}%` }, h('span', {}, nota(m)))), chiziq = h('b', { class: 'ql-ch' }), sanoq = h('p', { class: 'ql-n', 'aria-live': 'assertive' }, '4'), kuch = h('i', {}), hol = h('p', {}, `Birinchi nota: ${nota(n[0])}. «A» deb kuylang`);
    bosqich(el, h('div', { class: 'ql ql-ekran' }, h('h2', {}, NOM[o]), hol, h('div', { class: 'ql-p' }, ust, chiziq, sanoq), h('div', { class: 'ql-k', 'aria-hidden': 'true' }, kuch), tugma('Bekor qilish', bosh, { tur: 'shaffof' })));
    const T = c.currentTime + .5, t0 = T + 4 * SANOQ;
    for (let i = 0; i < 4; i++) { urish(!i, T + i * SANOQ); kut((T + i * SANOQ - c.currentTime) * 1000, () => { sanoq.textContent = 4 - i; tebran(10); }); }
    kut((t0 - .95 * QADAM - c.currentTime) * 1000, () => { ovozlar[0] = xorOvozi(o, n[0], .3); });
    n.forEach((m, i) => i && kut((t0 + i * QADAM - c.currentTime) * 1000, () => ovozlar[0]?.nota(m)));
    if (yoʻl.size) chal = aralashtir(c, chiqishga(), [...yoʻl.values()].filter(y => y.id !== o), { t0, kech: kech(), zalmi: false, ochiq: () => true });
    kut((t0 - c.currentTime) * 1000, () => { sanoq.textContent = ''; hol.textContent = 'Yozilyapti: notalar bilan birga siljing'; });
    const kadr = () => {
      const t = c.currentTime - t0, i = Math.floor(t / QADAM); chiziq.style.left = `${Math.max(0, Math.min(100, t / UZ * 100))}%`; kuch.style.transform = `scaleX(${Math.min(1, men.kuch * 6)})`;
      ust.forEach((u, k) => { u.classList.toggle('hoz', k === i || (t < 0 && !k)); u.classList.toggle('ot', k < i); });
      if (t < UZ + DUM + .56) { raf = requestAnimationFrame(kadr); return; } tugat();
    };
    const tugat = async () => {
      const { sr, a } = men.ol(t0, UZ + DUM + .5), k = daraja(a); toʻxta();
      if (k < .0025) { bosqich(el, h('div', { class: 'menyu markaz' }, h('h2', {}, 'Ovozingiz eshitilmadi'), h('p', {}, 'Telefonni yaqinroq tuting va balandroq kuylang. Quloqchin mikrofoni band boʻlsa, uni uzib koʻring.'), tugma('Qayta yozish', () => yoz(o), { tur: 'oltin' }), tugma('Orqaga', bosh, { tur: 'shaffof' }))); return; }
      const y = { id: o, sr, a, kuch: k }; yoʻl.set(o, y); jim.delete(o); tebran(30); try { await qoʻy(y); } catch { xabar('Joy yetishmadi: ilova yopilsa, bu ovoz saqlanmaydi'); }
      if (!tirik) return; bosh(); if (yoʻl.size === 4) { const s = bajardi('qatlam'); if (s) xabar(`Xoringizga yangi xorchi qoʻshildi: ${s} / 17`); }
    };
    raf = requestAnimationFrame(kadr);
  };
  const yashir = () => { if (document.hidden && (yz || chal)) bosh(); }; document.addEventListener('visibilitychange', yashir);
  hammasi().then(r => { yoʻl = new Map(r.filter(y => NOM[y.id] && y.a?.length).map(y => [y.id, y])); }).catch(() => {}).finally(() => tirik && bosh());
  return () => { tirik = false; document.removeEventListener('visibilitychange', yashir); toʻxta(); saqla(); };
}
