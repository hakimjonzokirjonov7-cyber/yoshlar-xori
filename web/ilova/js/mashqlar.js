// Mashqlar roʻyxati. guruh: kundalik | vosita | bilim
export const MASHQLAR = [
  { id: 'nafas', nom: 'Nafas', izoh: 'Kuylash nafasdan boshlanadi. 2 daqiqa', belgi: 'nafas', guruh: 'kundalik', rang: 'r-yashil', yukla: () => import('./mashq-nafas.js') },
  { id: 'qizdirish', nom: 'Ovoz qizdirish', izoh: 'Pianino bilan 6 ta mashq, ovozingizga mos', belgi: 'olov', guruh: 'kundalik', rang: 'r-qizil', yukla: () => import('./mashq-qizdirish.js') },
  { id: 'quloq', nom: 'Quloq mashqi', izoh: 'Interval, major va minorni eshitib toping', belgi: 'quloq', guruh: 'kundalik', rang: 'r-toq', yukla: () => import('./mashq-quloq.js') },
  { id: 'kuyla', nom: 'Notani kuylang', izoh: 'Ilova chaladi, siz qaytarasiz, aniqligini koʻrasiz', belgi: 'mik', guruh: 'kundalik', rang: 'r-yashil', yukla: () => import('./mashq-kuyla.js') },
  { id: 'ovoz', nom: 'Ovozim qaysi?', izoh: 'Soprano, alt, tenor yoki basligingizni bilib oling', belgi: 'quloq', guruh: 'vosita', rang: 'r-qizil', yukla: () => import('./mashq-ovoz.js') },
  { id: 'xor', nom: 'Xorni boshqaring', izoh: 'Toʻrt ovozni oʻzingiz yoqib, dirijyorlik qiling', belgi: 'jamoa', guruh: 'vosita', rang: 'r-qizil', yukla: () => import('./mashq-xor.js') },
  { id: 'qatlam', nom: 'Bir oʻzim xor', izoh: 'Toʻrt ovozni oʻzingiz yozib, bitta xorga birlashtiring', belgi: 'xor', guruh: 'vosita', rang: 'r-toq', yukla: () => import('./mashq-qatlam.js') },
  { id: 'sozlagich', nom: 'Sozlagich', izoh: 'Kuylayotgan notangizni jonli koʻrsatadi', belgi: 'sozlagich', guruh: 'vosita', rang: 'r-yashil', yukla: () => import('./mashq-sozlagich.js') },
  { id: 'metronom', nom: 'Metronom', izoh: 'Dirijyor qoʻli harakati bilan', belgi: 'metronom', guruh: 'vosita', rang: 'r-toq', yukla: () => import('./mashq-metronom.js') },
  { id: 'pianino', nom: 'Pianino va kamerton', izoh: 'Xorga ohang berish, akkord, 440 Hz', belgi: 'klavish', guruh: 'vosita', rang: 'r-toq', yukla: () => import('./mashq-pianino.js') },
  { id: 'yozuv', nom: 'Ovozni yozib olish', izoh: 'Oʻzingizni eshiting. Yozuv telefoningizda qoladi', belgi: 'yozuv', guruh: 'vosita', rang: 'r-qizil', yukla: () => import('./mashq-yozuv.js') },
  { id: 'nota', nom: 'Nota oʻqish', izoh: 'Skripka va bas kaliti, 10 ta savol', belgi: 'kalit', guruh: 'bilim', rang: 'r-toq', yukla: () => import('./mashq-nota.js') },
  { id: 'talaffuz', nom: 'Talaffuz', izoh: 'Tez aytishlar va boʻgʻin mashqlari', belgi: 'ayt', guruh: 'bilim', rang: 'r-yashil', yukla: () => import('./mashq-talaffuz.js') },
  { id: 'lugat', nom: 'Musiqa lugʻati', izoh: 'Xorda uchraydigan atamalar', belgi: 'kitob', guruh: 'bilim', yukla: () => import('./mashq-lugat.js') },
  { id: 'asrash', nom: 'Ovozni asrash', izoh: 'Kundalik odatlar va qachon shifokorga borish', belgi: 'qalqon', guruh: 'bilim', yukla: () => import('./mashq-asrash.js') },
];
