// Ekran ichidagi bosqichlarni almashtirish
export function bosqich(el, yangi) {
  el.replaceChildren(yangi); yangi.classList.add('kir');
  const s = yangi.querySelector('h2'); if (s) { s.tabIndex = -1; s.focus({ preventScroll: true }); }
  el.closest('.ekran')?.scrollTo?.(0, 0);
}
