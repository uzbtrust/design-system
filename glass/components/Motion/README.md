# Motion

Glass harakati: jele tanlov belgisi, tugma rezinasi, jonli ikonkalar va xabar nuri. Straight harakat qoidalari
(`docs/02-harakat.md`) o‘z kuchida — bular uning ustiga.

## Jele tanlov
Segment (`.segmented`), chap panel va pastki panel belgisi bir joydan ikkinchisiga cho‘zilib sakraydi: avval oldingi
cheti manzilga yetadi (belgi cho‘ziladi va yupqalashadi), keyin orqa cheti yetib kelib biroz o‘tib ketadi va joyiga
tushadi — 0.68 s. Belgi ostidagi yozuvlar u bilan birga yupqalashadi.
```html
<div class="segmented" role="group" aria-label="Saralash">     <!-- belgi (segmented-ind) JS yaratadi -->
  <button type="button" aria-pressed="true">Hammasi</button>
  <button type="button" aria-pressed="false">Bugun <span class="seg-count">1</span></button>
</div>
```
- Bosilgan tugma o‘zi tanlanadi, segmentga `change` (`detail.value`). O‘zingiz boshqarsangiz — `data-manual`.
- Belgini barmoq yoki sichqoncha bilan sudrab boshqa bo‘limga olib borish mumkin.
- Zaif qurilmada belgi faqat cho‘zilib o‘tadi (yupqalashmaydi, sakramaydi).

## Tugma rezinasi
`btn`, `btn-text`, `icon-button`, `account-button`, `chip-button` bosib turilganda barmoq yoki sichqonchaga rezinadek
ergashadi (26px gacha), qo‘yib yuborilganda prujinadek qaytadi (0.6 s).

## Jonli ikonkalar
Lucide ikonkasi tugma, havola yoki menyu bandi ustiga kelganda (va bosilganda) o‘z harakatini qiladi: qo‘ng‘iroqcha
chayqaladi, «+» buriladi, kalendar varaqlanadi, grafik ustunlari o‘sadi, savat qopqog‘i ochiladi va hokazo. Nomi
bo‘lmasa — oddiy «pop».
```html
<svg data-icon="bell" viewBox="0 0 24 24" …>…</svg>          <!-- yoki class="lucide lucide-bell" -->
```

## Xabar nuri
`toast` chiqqanda chetlarida rang bir aylanib so‘nadi (1.4 s). To‘lqin, konfetti yoki boshqa effekt yo‘q: xabar sokin.
Qo‘lda: `uzbtrustGlass.glow(element)`.

## Qoidalar
- Yangi harakat o‘ylab topmang: belgi — jele, qolgani — Straight o‘tishlari (`--ease-out`, 0.2–0.5 s).
- «Harakatni kamaytirish» yoqilganda hammasi o‘chadi (belgi joyiga sakraydi, ikonkalar qimirlamaydi).
