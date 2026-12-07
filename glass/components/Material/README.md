# Material

Glass’ning shisha yuzalari: fon lentalari ularning orqasidan xiralashib ko‘rinadi. Qaysi narsa shisha, qaysi biri
to‘liq rang — shu yerda.

## Tuzilma
Straight komponentlari o‘zi shisha bo‘ladi. Boshqa blok uchun — `.glass`:
```html
<section class="glass" style="padding: var(--s-5); border-radius: var(--r-lg)">…</section>
```

## Shisha
| Yuza | Qiymat |
|---|---|
| Karta: `card-tile`, `info-card`, `gallery-card`, `link-card`, `inset-list`, `empty`, `stats-table`, `chart`, `drop`, `.glass` | `--glass-card` + `--glass-blur` + `--glass-edge` |
| Sayt bloklari: `tile`, `tile-hero`, `band-alt` · `ribbon`, `sitefoot` (oddiy `band` — shaffof) | `--glass-card` + blur · `--glass-bar` + blur |
| Varaq va dialog: `sheet`, `modal-frame` | `--glass-sheet`, ichki karta — `--glass-sheet-card` (to‘liq rang) |
| Yuqori va pastki panel · chap panel | `--glass-bar` · `--glass-rail`, 1px `--glass-line` |
| Menyu, xabar (`toast`) | Straight’dagi `glass-solid` + blur 30px, `--glass-edge` |
| Segment belgisi | Ochiq ko‘k shisha, ichki yorug‘ chet (`accent` 13%) |

## To‘liq rang
Tugma, maydon (`input`), segment foni, Dock ikonkasi (`--sheet-card`), varaq ichidagi karta, avatar, nishon (son).

## Qoidalar
- Shisha ichida shisha yo‘q: karta ichidagi karta — `--glass-inner` (xiralashsiz). Ikki marta xiralash ortiqcha GPU ishi.
- Hover: karta `--glass-solid-card` ga to‘qlashadi; boshqa yuzalarda hover — Straight’dagidek `fill`.
- Soya: Straight’dagidek — faqat menyu, dialog, Dock. Karta soyasiz, faqat 1px chet.
- `backdrop-filter`, shaffof fon, yaltiroq chet yoki rangli soyani o‘zingiz yozmang — faqat tokenlar.
- Telefonda xiralash radiusi kichikroq (14px), varaq deyarli to‘liq rang. Zaif qurilma va «shaffoflikni kamaytirish» —
  hamma yuza to‘liq rang (tokenlar o‘zi almashadi).
