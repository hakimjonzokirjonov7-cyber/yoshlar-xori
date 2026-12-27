// Pianino klaviaturasi: bosish, sirgʻanish va belgilash
const QORA = new Set([1, 3, 6, 8, 10]);
export const oqmi = m => !QORA.has(((m % 12) + 12) % 12);

/** past..baland — oq klavishdan boshlanib, oq klavishda tugasin. bos(m), qoʻy(m) */
export function klaviatura({ past, baland, bos, qoʻy, nom = () => '', yorliq }) {
  const el = document.createElement('div'); el.className = 'klav'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', yorliq || 'Pianino klaviaturasi');
  const oq = []; for (let m = past; m <= baland; m++) if (oqmi(m)) oq.push(m);
  const w = 100 / oq.length, kal = new Map();
  for (let m = past; m <= baland; m++) {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.m = m;
    if (oqmi(m)) { b.className = 'oqk'; b.style.cssText = `left:${oq.indexOf(m) * w}%;width:${w}%`; const n = nom(m); if (n) { const s = document.createElement('span'); s.textContent = n; b.append(s); } }
    else { b.className = 'qok'; b.style.cssText = `left:${(oq.indexOf(m - 1) + 1) * w - w * .31}%;width:${w * .62}%`; }
    const toʻliq = nom(m, true) || String(m), n = oqmi(m) ? nom(m) : ''; b.setAttribute('aria-label', n && n !== toʻliq ? toʻliq.replace(n, n + ' ') : toʻliq); // koʻrinadigan nom alohida soʻz boʻlib turadi: «Si 3»
    el.append(b); kal.set(m, b);
  }
  const bosilgan = new Map();
  const ol = (id, m) => { const e = bosilgan.get(id); if (e === m) return; if (e != null) { bosilgan.delete(id); if (![...bosilgan.values()].includes(e)) kal.get(e)?.classList.remove('bosildi'); qoʻy?.(e); } if (m != null) { bosilgan.set(id, m); kal.get(m)?.classList.add('bosildi'); bos?.(m); } };
  const topil = e => { const t = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-m]'); return t && el.contains(t) ? +t.dataset.m : null; };
  el.addEventListener('pointerdown', e => { const m = topil(e); if (m == null) return; e.preventDefault(); try { e.target.releasePointerCapture?.(e.pointerId); } catch {} ol(e.pointerId, m); });
  el.addEventListener('pointermove', e => { if (bosilgan.has(e.pointerId)) ol(e.pointerId, topil(e)); });
  const yech = e => { if (bosilgan.has(e.pointerId)) ol(e.pointerId, null); };
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, yech);
  el.addEventListener('keydown', e => { const m = +e.target.dataset?.m; if ((e.key === 'Enter' || e.key === ' ') && !e.repeat && m) { e.preventDefault(); ol('k', m); } });
  el.addEventListener('keyup', e => { if (e.key === 'Enter' || e.key === ' ') ol('k', null); });
  el.addEventListener('contextmenu', e => e.preventDefault());
  return {
    el, kal,
    belgila(roʻy, sinf = 'yorug') { kal.forEach((b, m) => b.classList.toggle(sinf, roʻy.includes(m))); },
    yechish() { for (const n of ['pointerup', 'pointercancel']) removeEventListener(n, yech); [...bosilgan.keys()].forEach(k => ol(k, null)); },
  };
}
