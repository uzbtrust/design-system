# Glass

uzbtrust’ning ikkinchi tizimi — **Straight** ustidagi qatlam (Fazo Task dizayni). Orqada tirik halftone fon:
nuqtalardan yasalgan yorug‘lik lentalari sekin oqadi, sichqoncha ortidan iz qoladi, matn atrofidan aylanib o‘tadi.
Ustida shisha yuzalar — kartalar, varaqlar, panellar fonni xiralashtirib ko‘rsatadi. Tanlov belgisi jeledek
siljiydi. Kompyuterda oynalar macOS tilida (qizil, sariq, yashil tugma), to‘liq ekranda — pastda Dock.

Rang, shrift, oraliq, komponentlar, ovoz va muallif belgisi — hammasi Straight’niki (`docs/brand.md`). Glass faqat
material, fon, harakat va ilova qobig‘ini qo‘shadi. Shuning uchun avval Straight qoidalari, keyin shu fayl.

Namuna: [examples/app-glass.html](../examples/app-glass.html) — to‘liq ilova (chap panel, oyna, Dock, telefonda
pastki panel).

## Qachon Glass

- Foydalanuvchi aniq «glass» desa: «github.com/uzbtrust/design-system glass’ni ishlat», «Glass uslubida», «Fazo
  dizaynida». Aks holda — Straight (standart).
- Glass — **veb**: ilova, ish maydoni, dashboard, interaktiv sayt. **PDF, hujjat, slayd, rasm, chop etish — doim
  Straight**, Glass so‘ralgan bo‘lsa ham: shisha va tirik fon qog‘ozda ma’nosiz. Foydalanuvchiga bir gapda ayting.
- Bitta ishda ikkala tizimni aralashtirmang: Glass sahifa butunlay Glass.

## Ulash

```html
<!doctype html>
<html lang="uz">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f7f6ff" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#030507" media="(prefers-color-scheme: dark)">
  <link rel="icon" href="https://cdn.jsdelivr.net/gh/uzbtrust/design-system@v1/assets/Logos/uzbtrust-logo.png" type="image/png">
  <link rel="icon" href="https://cdn.jsdelivr.net/gh/uzbtrust/design-system@v1/assets/Logos/uzbtrust-logo.svg" type="image/svg+xml">
  <script>document.documentElement.dataset.theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";</script>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/uzbtrust/design-system@v1/dist/uzbtrust-glass.css">
  <!-- defer siz, <head> da: Dock rejimi birinchi chizishdan oldin qo‘yiladi -->
  <script src="https://cdn.jsdelivr.net/gh/uzbtrust/design-system@v1/dist/uzbtrust-glass.js"></script>
</head>
```

- `uzbtrust-glass.css` = Straight (`uzbtrust.css`) + Glass qatlami. Ikkalasini birga ulamang — bittasi yetadi.
- `uzbtrust-glass.js` — fon, jele, oynalar, Dock. Tashqi kutubxonasiz, ~50 KB. JS bo‘lmasa ham sahifa ishlaydi:
  shisha yuzalar va statik fon qoladi.
- Bitta faylli muhitda (artifact, sandbox): ikkala fayl matnini `<style>` va `<script>` ichiga qo‘ying, shrift yo‘lini
  CDN ga almashtiring (Straight qoidasi).
- React, Vue va boshqalar: CSS’ni global ulang, JS’ni bir marta (`<head>` da yoki ilova kirishida) yuklang. U DOM ni
  o‘zi kuzatadi: keyin qo‘shilgan segment, panel va dialoglar ham ishlaydi. Klass nomlari o‘zgarmaydi.

## Tamoyillar

1. **Fon tirik, kontent tinch.** Lentalar faqat bo‘sh joyda oqadi: matn atrofidan aylanadi, kartalar ostidan o‘tadi.
   Ustida yengil parda — matn doim o‘qiladi. Fonga rasm, gradient yoki boshqa effekt qo‘shilmaydi.
2. **Shisha — yuza, bezak emas.** Shisha: kartalar, ro‘yxatlar, jadval, varaq va dialog, yuqori, chap va pastki panel,
   menyu, xabar. To‘liq rang: tugma, maydon, Dock ikonkasi, varaq ichidagi karta (`--sheet-card`). Shisha ichida shisha
   yo‘q — ichki karta `--glass-inner`.
3. **Bitta urg‘u rangi** (Straight’dagidek). Ikonkalar bir xil kulrang, rangli plitka va gradient yo‘q; tanlangan bo‘lim —
   `accent-soft` / ko‘k tus.
4. **Harakat — jele.** Tanlov belgisi (segment, chap va pastki panel) avval cho‘zilib manzilga yetadi, keyin orqa cheti
   yetib kelib biroz sakraydi (0.68 s). Ikonkalar tugma ustida o‘z harakatini qiladi. Xabar sokin: to‘lqin yo‘q, faqat
   chetida bir marta nur.
5. **Kompyuter — macOS tili.** Varaq — oyna: qizil yopadi, sariq yig‘adi (yorliq tokchada yoki Dock’da), yashil
   kattalashtiradi. Dock faqat brauzer butun ekranni egallaganda — oddiy oynada tizim dock’i bilan ikkita bo‘lmasin.
6. **Hurmat.** «Harakatni kamaytirish» — jele, fon oqimi, ikonka harakati o‘chadi. «Shaffoflikni kamaytirish» —
   yuzalar to‘liq rang. Zaif qurilma (`html[data-glass-lite]`, JS o‘zi aniqlaydi) — xiralash o‘chadi, fon qotadi.

## Tokenlar

Straight tokenlari o‘zgarmaydi. Glass qo‘shadiganlari (`glass/glass.css`, yorug‘ / qorong‘i):

| Token | Nima |
|---|---|
| `--glass-card` | Shisha karta (shaffofroq, xiralashgan) |
| `--glass-solid-card` | Karta hover |
| `--glass-sheet` | Varaq va dialog |
| `--glass-inner` | Shisha ichidagi karta (xiralashsiz) |
| `--glass-bar` · `--glass-rail` | Yuqori va pastki panel · chap panel |
| `--glass-blur` · `--glass-blur-strong` | `backdrop-filter` qiymati (zaif qurilmada `none`) |
| `--glass-edge` · `--glass-line` | 1px chet chizig‘i |
| `--glass-sheet-card` | Varaq ichidagi karta (to‘liq rang) |
| `--glass-backdrop` | Dialog orqa pardasi (Straight’nikidan yengil) |
| `--halftone-bg` · `--halftone-colors` · `--halftone-glow` · `--halftone-min` | Fon: kunduzi «Shafaq» (oq-binafsha), kechasi «Tun» (ko‘k-qora). Faqat hex |

Yangi karta uchun alohida fon yozmang: `.glass` sinfi yoki `background: var(--glass-card)` +
`backdrop-filter: var(--glass-blur)` + `box-shadow: var(--glass-edge)`.

## Komponentlar

Straight’ning barcha komponentlari Glass’da ham ishlaydi; shisha bo‘ladiganlari o‘zi o‘zgaradi (`Card`, `InfoCard`,
`Gallery`, `LinkCard`, `InsetList`, `Empty`, `StatsTable`, `BarChart`, `DropZone`, `Sheet`, `Modal`, `Topbar`, menyu,
`Toast`, `Segmented`). Glass qo‘shadiganlari:

| Komponent | Nima |
|---|---|
| [Backdrop](components/Backdrop) | Tirik halftone fon (o‘zi qo‘yiladi) |
| [Material](components/Material) | Shisha yuzalar: qaysi narsa shisha, qaysi to‘liq rang |
| [AppShell](components/AppShell) | Ilova qobig‘i: yuqori panel, chap panel (Rail), telefonda pastki panel (TabBar) |
| [Window](components/Window) | Varaq — macOS oynasi: yopish, yig‘ish, kattalashtirish |
| [Dock](components/Dock) | Pastdagi panel: kattalashish, nomlar, yig‘ilgan oynalar; ilovada — faqat to‘liq ekranda |
| [Motion](components/Motion) | Jele tanlov, tugma rezinasi, jonli ikonkalar, xabar nuri |

## Qoidalar

- Qaysi qobiq: ilova (bo‘limlar, ish maydoni) — `AppShell` (+ `Dock` ichida); sayt — Straight sayt qolipi
  (`docs/04-sayt.md`), Glass faqat material va fon beradi.
- Chap panelda 4–8 bo‘lim, guruh sarlavhasi bilan; telefonda pastki panelda 5 tagacha. Asosiy amal («Yangi …») —
  chap panel tepasida, telefonda yuqori panelda (`shell-action`), Dock’da birinchi ikonka.
- Dock’da: asosiy amal, bo‘limlar, (lavozim yoki rejim segmenti), qo‘ng‘iroqcha, mavzu, hisob, yig‘ilgan oynalar.
  Ikonkalar bir xil; son — qizil (shoshilinch), ko‘k (javob kutmoqda) yoki kulrang nishon.
- Muallif belgisi Straight’dagidek: favicon, navigatsiyada yulduz va loyiha nomi, pastda «Dizayn: uzbtrust».
  Dock rejimida chap pastdagi `.dock-mark` (belgi va imzo) — imzo o‘sha yerda turadi.
- O‘z CSS’ingizda `backdrop-filter`, shaffof fon yoki soya yozmang — tokenlar orqali. Fonni (`.glass-bg`) qayta
  bezamang. Fon kerak bo‘lmagan sahifada: `<html data-glass-bg="off">` (statik gradient qoladi).

## JS: holat va hodisalar

| Nima | Qanday |
|---|---|
| Segment tanlovi | Tugma bosilsa o‘zi tanlanadi va segmentga `change` (`detail.value`) yuboriladi. Tanlovni o‘zingiz boshqarsangiz — `data-manual`, `aria-pressed` ni o‘zingiz qo‘yasiz, belgi baribir jele bilan siljiydi |
| Bo‘lim | `data-view` li `rail-item`, `tabbar-item`, `dock-tile` (tugma bo‘lsa) birga tanlanadi; `document` ga `uzbtrust:view` (`detail.view`). Havola (`<a>`) bo‘lsa — oddiy o‘tish, joriysiga `aria-current="page"` |
| Menyu | `.menu-wrap[data-menu]` ichida `[aria-haspopup]` tugma va `.menu[hidden]` — ochadi, tashqariga bosish va Esc yopadi |
| Oyna | `.win-dots` tugmalari o‘zi ishlaydi. Yig‘ishda dialog `close` beradi, lekin `data-minimized` bo‘ladi — uni haqiqiy yopilishdan ajrating. Yorliqdagi × — `uzbtrust:close` |
| API | `uzbtrustGlass.restore(dialog)`, `.minimize(dialog)`, `.selectView(name)`, `.glow(el)`, `.refresh()`, `.dockMode()` |

## Tekshiruv (Straight ro‘yxatiga qo‘shimcha)

- [ ] `uzbtrust-glass.css` va `uzbtrust-glass.js` ulangan, Straight fayli alohida ulanmagan; JS `<head>` da, `defer` siz.
- [ ] Shisha faqat yuzalarda; tugma, maydon va Dock ikonkalari to‘liq rang; shisha ichida shisha yo‘q.
- [ ] Rangli plitka, gradient, qo‘shimcha nur yoki to‘lqin qo‘shilmagan; urg‘u rangi bitta.
- [ ] Yorug‘ va qorong‘i mavzuda matn fon ustida o‘qiladi (4.5:1).
- [ ] «Harakatni kamaytirish» va «shaffoflikni kamaytirish» yoqilganda sahifa tinch va to‘liq rangli.
- [ ] Telefonda (≤899px) chap panel o‘rnida pastki panel, asosiy amal yuqori panelda; Dock ko‘rinmaydi.
- [ ] Kompyuterda oddiy oynada chap panel, to‘liq ekranda Dock; muallif imzosi ikkalasida ham ko‘rinadi.
