# Window

Kompyuterda varaq (`Sheet`) — macOS oynasi: chap yuqorida qizil (yopish), sariq (yig‘ish), yashil (kattalashtirish).
Telefon va planshetda (sichqonchasiz yoki 641px dan tor) tugmalar yo‘q, odatdagi ✕ qoladi.

## Tuzilma
```html
<dialog class="sheet sheet-lg sheet-win" aria-labelledby="t">
  <div class="win-dots" role="group" aria-label="Oyna tugmalari">
    <button type="button" class="win-dot is-close" aria-label="Yopish"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3.6 3.6l4.8 4.8M8.4 3.6l-4.8 4.8"/></svg></button>
    <button type="button" class="win-dot is-min" aria-label="Yig‘ish"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.8 6h6.4"/></svg></button>
    <button type="button" class="win-dot is-zoom" aria-label="Kattalashtirish" aria-pressed="false"><svg viewBox="0 0 12 12" aria-hidden="true">
      <path class="is-fill when-normal" d="M3.4 3.4h3.4L3.4 6.8zM8.6 8.6H5.2l3.4-3.4z"/><path class="is-fill when-zoomed" d="M6.9 2.6v2.5h2.5zM5.1 9.4V6.9H2.6z"/></svg></button>
  </div>
  <div class="sheet-head">
    <div class="sheet-head-text"><p class="eyebrow">Vazifa</p><h2 id="t">Sarlavha</h2></div>
    <div class="sheet-head-actions">…qo‘shimcha tugmalar… <button class="icon-button sheet-close" aria-label="Yopish">✕</button></div>
  </div>
  <div class="sheet-body">…</div>
  <div class="sheet-foot">…</div>
</dialog>
```
Kichik oyna (tasdiqlash, qisqa forma — `sheet-sm`) macOS ogohlantirishidek: faqat qizil; sariq va yashil `disabled`.

## Xulq
- Qizil — Straight yopilishi (0.18 s), keyin `close()`. Yashil — oyna sahifani to‘ldiradi (chetda 16px), matn
  o‘qiladigan kenglikda o‘rtada; qayta bosilsa — asl o‘lcham (0.42 s). Sarlavha qatorining bo‘sh joyini ikki marta
  bosish ham shunday.
- Sariq — oyna yorliq tomon uchib kichrayadi va haqiqatan yopiladi (orqa parda ketadi, sahifa ishlaydi), lekin
  ichidagi yozuvlar va aylantirish joyi saqlanadi. Yorliq chap pastdagi tokchada (`.win-shelf`) yoki Dock’ning o‘ng
  chetida; bosilsa oyna o‘sha joydan uchib qaytadi, × butunlay yopadi.
- Uchish paytida oyna xiralashisiz (`data-flying`): Safari `transform` paytida xiralash maydonini asl o‘lchamda
  chizadi. Qaytarilgan oynada (`data-restored`) CSS ochilish animatsiyasi o‘chiq — uchish bilan ustma-ust tushmaydi.
- Ochilganda fokus qizil nuqtaga emas, oynaning o‘ziga (Safari ko‘k halqa chizmasin); belgilar faqat sichqoncha
  ustida yoki klaviatura fokusida chiqadi. Sichqoncha bilan yig‘ilganda yorliq tanlanmaydi, klaviatura bilan — fokus
  yorliqda.

## Sahifa uchun
- Yig‘ishda dialog `close` hodisasini beradi, lekin unda `data-minimized` bor: `if (dialog.hasAttribute("data-minimized")) return;`.
- Oynani yana ochmoqchi bo‘lsangiz va u yig‘ilgan bo‘lsa — `uzbtrustGlass.restore(dialog)`.
- Yorliqdagi × — dialogga `uzbtrust:close`.
