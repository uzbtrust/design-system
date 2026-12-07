# Backdrop

Glass sahifasining tirik foni: nuqtalar panjarasi, har nuqtaning kattaligi va yorqinligi sekin oqadigan yorug‘lik
lentalaridan olinadi (WebGL, tashqi kutubxonasiz). Sichqoncha ortidan yorug‘ iz qoladi, matn atrofidan lentalar
aylanib o‘tadi, kartalar ostidan o‘tadi.

## Tuzilma
Hech narsa yozilmaydi — `uzbtrust-glass.js` `<body>` boshiga o‘zi qo‘yadi:
```html
<div class="glass-bg" aria-hidden="true"><canvas></canvas></div>   <!-- JS yaratadi; <html data-glass-bg> -->
```
Fon kerak bo‘lmasa: `<html data-glass-bg="off">` — statik gradient qoladi.

## Xulq
- Palitra mavzuga qarab: kunduzi «Shafaq» (`#f7f6ff`, oq-ko‘k-binafsha-pushti), kechasi «Tun» (`#030507`, ko‘k-qora).
  Mavzu almashsa (`data-theme`, `.dark`, tizim sozlamasi) — o‘zi almashadi. Ranglar OKLCH’da aralashtiriladi.
- Ustida parda: tepasi `bg` ning 62%, pastga 30% — matn doim o‘qiladi.
- Oddiy matn (`main` ichidagi sarlavha, abzas, segment, `facts`; `footer` dagi imzo) zonaga aylanadi: lentalar uning
  ostidan o‘tmaydi, chetidan egilib o‘tadi. Zonalar 0.4 s da bir o‘lchanadi va silliq siljiydi.
- Tejamkor: kadrlar 30 fps (telefonda 24) gacha siyraklashadi, tab yashirin bo‘lsa to‘xtaydi, dialog ochiq bo‘lsa oqim
  to‘xtaydi (shisha ostini har kadr qayta xiralamaslik uchun). Telefonda va zaif qurilmada aylantirish paytida chizilmaydi.
- «Harakatni kamaytirish» — fon qotadi. Zaif qurilma (`data-glass-lite`) — qotadi, piksel zichligi 1. WebGL yo‘q —
  statik gradient.

## Sozlash
Faqat tokenlar orqali (`--halftone-bg`, `--halftone-colors` — vergul bilan hex ro‘yxat, `--halftone-glow`,
`--halftone-min`). Boshqa rang yoki rasm qo‘yilmaydi: fon — tizimning bir qismi.

## Qoidalar
- Fon ustiga to‘g‘ridan-to‘g‘ri uzun matn qo‘ymang — u shisha karta ichida bo‘lsin; sarlavha va qisqa izoh fon ustida
  bo‘lishi mumkin (lentalar ularni chetlab o‘tadi).
- Sahifaning o‘z `body` foni yozilmaydi.
