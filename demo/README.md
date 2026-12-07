# Ko‘rgazma: Straight va Glass yonma-yon

**[uzbtrust-design-system.vercel.app](https://uzbtrust-design-system.vercel.app)** — bitta mock sayt («Bozor» — onlayn
do‘kon platformasi, o‘ylab topilgan), o‘rtada suriladigan chiziq: chapda Straight, o‘ngda Glass (rasm tiniqlashtiruvchi
saytlardagi «oldin / keyin» kabi). Ikki tizim bir joyda ustma-ust turadi, Straight chiziqdan o‘ngda qirqiladi —
chiziqning ikki tomonida ham sayt ishlaydi (bosish, aylantirish, oynalar). Mazmun va xulq bir xil, farq faqat tizimda.
Sinxron: aylantirish (sahifa ham, ichki aylanadigan joylar ham — galereya karuseli, varaq), sahifa (Sayt / Kabinet),
mavzu, kabinet bo‘limi, oyna ochish va yopish. Chiziq sichqoncha,
barmoq yoki klaviatura (← →, Shift bilan katta qadam) bilan suriladi.

- **Sayt** (`site.html`): Ribbon, GlobalNav, LocalNav, Tile, stat-list, ChapterNav, InfoCard, Gallery, Specs,
  Accordion, forma (Field, Segmented, Notice), Modal, Toast, Footer.
- **Kabinet** (`app.html`): Straight — Topbar va bo‘lim segmenti; Glass — AppShell (chap panel, telefonda pastki panel,
  to‘liq ekranda Dock). Ikkalasida: PageHead, Facts (filtr), PillField (qidiruv), InsetList va StatusGlyph, Card, BarChart,
  StatsTable, Sheet (Glass’da — macOS oynasi), Toast.
- Boshqaruv: Ekran — kompyuter (1280px sahifa kichraytirib) yoki telefon (390×844); «Glass Dock: Doim» — to‘liq
  ekransiz ham Dock (`html[data-dock-mode="on"]`).

## Tuzilma

| Fayl | Nima |
|---|---|
| `index.html` | Taqqoslash qobig‘i (Straight’da): ustma-ust ikki sayt, suriladigan chiziq, sinxronlash |
| `site.html` · `app.html` | Shablon: `<!-- straight -->…`, `<!-- glass -->…` bloklari — faqat o‘sha tizimda; `<!-- system -->` — tizim fayllari |
| `demo.js` · `demo.css` | Ikkala tizimdagi umumiy xulq (`window.bozor`) va ko‘rgazmaga xos joylashuv |

## Yig‘ish va deploy

```bash
python3 scripts/build.py && python3 scripts/demo.py
```

`demo-build/` (gitga tushmaydi) — tayyor statik sayt. Vercel loyihasi `uzbtrust-design-system` GitHub’ga ulangan:
`main` ga har push — avtomatik production deploy (shu buyruqni `vercel.json` bo‘yicha o‘zi bajaradi). Boshqa shoxlar —
preview.
