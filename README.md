# uzbtrust

Har qanday ish uchun yagona vizual til: sayt, veb-ilova, PDF hujjat, taqdimot, rasm. Kayfiyati — **sokin, aniq, ortiqchasiz**. Bitta urg‘u rangi (`#0071e3`), tizim shrifti, katta sarlavhalar va ko‘p bo‘sh joy.

## Ikki tizim

| | Straight (standart) | Glass |
|---|---|---|
| Kayfiyat | Tekis, sokin yuzalar | Tirik halftone fon, ustida shisha yuzalar, jele harakat |
| Qayerda | Hamma joyda: sayt, ilova, PDF, slayd, rasm | Faqat veb: ilova, ish maydoni, dashboard, interaktiv sayt |
| Qo‘shimcha | — | macOS oynalari (yopish, yig‘ish, kattalashtirish), Dock, chap panel va telefonda pastki panel |
| Ulash | `dist/uzbtrust.css` | `dist/uzbtrust-glass.css` + `dist/uzbtrust-glass.js` |
| Qoidalar | [docs/brand.md](docs/brand.md), [components](components) | Straight + [glass/README.md](glass/README.md), [glass/components](glass/components) |

Glass — Straight’ning ustidagi qatlam (Fazo Task dizayni): rang, shrift, komponentlar va muallif belgisi bir xil.
Tizim nomi aytilmasa — Straight.

Farqni ko‘rish: **[uzbtrust-design-system.vercel.app](https://uzbtrust-design-system.vercel.app)** — bitta mock sayt
chapda Straight’da, o‘ngda Glass’da, sinxron ishlaydi ([demo/](demo)).

## Tez boshlash

Namunalarni brauzerda ko‘rish: [uzbtrust.github.io/design-system](https://uzbtrust.github.io/design-system/)

Straight — bitta fayl, tokenlar va 43 ta komponent:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/uzbtrust/design-system@v1/dist/uzbtrust.css">
```

Glass — Straight ichida, ustiga qatlam va xulq (`<head>` da, `defer` siz):

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/uzbtrust/design-system@v1/dist/uzbtrust-glass.css">
<script src="https://cdn.jsdelivr.net/gh/uzbtrust/design-system@v1/dist/uzbtrust-glass.js"></script>
```

```html
<html lang="uz" data-theme="light">
  …
  <h1 class="page-title">Hisobotlar.<span class="dim">3 tasi bugun tugaydi.</span></h1>
  <button class="btn btn-primary" type="button">Saqlash</button>
</html>
```

Mavzular: `light`, `dark`, `print` (`<html data-theme="…">`). Bitta blokni qorong‘u qilish uchun o‘sha blokka `data-theme="dark"` qo‘ying.

## AI bilan ishlatish

Istalgan AI'ga (Claude, ChatGPT, Cursor…) shunday yozing:

> Dizayn uchun github.com/uzbtrust/design-system dan foydalan.

Qaysi tizim — so‘zda ayting: «github.com/uzbtrust/design-system **straight**’ni ishlat» yoki «github.com/uzbtrust/design-system **glass**’ni ishlat». Aytilmasa — Straight.

Agent `AGENTS.md` ni o‘qiydi: qaysi faylni qachon ochish, CSS'ni qanday ulash, logo va ikonlarni qayerdan olish, qaysi qoidalarga amal qilish shu yerda yozilgan.

Har bir ishga muallif belgisi — yulduz va nik — qo‘yiladi va olib tashlanmaydi: veb-sahifada favicon va pastda «Dizayn: uzbtrust» imzosi, faylda (PDF, hujjat, taqdimot, rasm) burchakda yulduz va «Abdurakhmonov».

## Tuzilma

| Yo‘l | Nima |
|---|---|
| `AGENTS.md` | AI agentlar uchun ko‘rsatma |
| `docs/brand.md` | Brend kitobi: tamoyillar, rang, tipografiya, muhitga qarab qoidalar |
| `docs/01-ovoz.md` · `02-harakat.md` · `03-tekshiruv.md` · `04-sayt.md` | Matn va til, harakat, tekshiruv ro‘yxati, sayt qolipi |
| `tokens.json` | Barcha tokenlar: rang (3 mavzu), tipografiya, oraliq, radius, soya, maket |
| `components/bundle.css` | Komponentlar uslublari (manba) |
| `components/<Nom>/` | Har komponent: `README.md` (tuzilma, qoidalar) va `example.html` (namuna) |
| `dist/uzbtrust.css` | Straight: ulanadigan fayl — `tokens.css` + `bundle.css` |
| `dist/uzbtrust-glass.css` · `dist/uzbtrust-glass.js` | Glass: Straight + `glass/glass.css`; fon, jele, oynalar va Dock xulqi |
| `glass/` | Glass manbasi (`glass.css`, `glass.js`), qoidalari (`README.md`) va komponentlari (`components/<Nom>/`) |
| `examples/app-glass.html` | To‘liq Glass ilova namunasi |
| `dist/tokens.css` | Faqat tokenlar (CSS o‘zgaruvchilar va type klasslari) |
| `fonts/` | Inter 4.1 (variable) — SF yo‘q qurilmalar uchun uning o‘rnini bosuvchi, OFL |
| `assets/Logos` · `Icons` · `Marks` | Logo (PNG), 48 ta Lucide ikoni (SVG), mahsulot belgisi namunalari |
| `examples/site.html` | To‘liq sayt namunasi |
| `scripts/build.py` | `dist/` ni qayta yig‘adi (Straight va Glass) |
| `demo/` · `scripts/demo.py` · `vercel.json` | Ko‘rgazma: mock sayt ikki tizimda yonma-yon (Vercel) |
| `LICENSE` · `NOTICE.md` | CC BY 4.0 matni; muallifni ko‘rsatish shakli va istisnolar |

## Komponentlar

- **Sayt:** [GlobalNav](components/GlobalNav) · [LocalNav](components/LocalNav) · [Ribbon](components/Ribbon) · [Tile](components/Tile) · [InfoCard](components/InfoCard) · [Gallery](components/Gallery) · [Accordion](components/Accordion) · [Footer](components/Footer) · [ChapterNav](components/ChapterNav) · [VideoHero](components/VideoHero) · [Specs](components/Specs) · [Modal](components/Modal)
- **Sahifa va qobiq:** [Topbar](components/Topbar) · [PageHead](components/PageHead) · [Hero](components/Hero) · [Facts](components/Facts) · [DocumentPage](components/DocumentPage) · [Logo](components/Logo) · [Signature](components/Signature)
- **Amallar:** [Button](components/Button) · [IconButton](components/IconButton) · [ChipButton](components/ChipButton) · [Segmented](components/Segmented) · [Stepper](components/Stepper)
- **Formalar:** [Field](components/Field) · [PillField](components/PillField) · [StackedFields](components/StackedFields) · [DatePicker](components/DatePicker) · [DropZone](components/DropZone)
- **Ro‘yxat, karta, ma’lumot:** [InsetList](components/InsetList) · [Card](components/Card) · [LinkCard](components/LinkCard) · [StatsTable](components/StatsTable) · [BarChart](components/BarChart) · [Progress](components/Progress)
- **Holat va xabar:** [Notice](components/Notice) · [Toast](components/Toast) · [Sheet](components/Sheet) · [Empty](components/Empty) · [StatusGlyph](components/StatusGlyph) · [Tag](components/Tag) · [Stars](components/Stars) · [Avatar](components/Avatar)
- **Glass:** [Backdrop](glass/components/Backdrop) · [Material](glass/components/Material) · [AppShell](glass/components/AppShell) · [Window](glass/components/Window) · [Dock](glass/components/Dock) · [Motion](glass/components/Motion)

## Shrift

- **SF bor qurilmalarda** — tizimning o‘z shrifti: `--font-sans` → SF Pro, `--font-mono` → SF Mono, `--font-serif` → New York, `--font-rounded` → SF Pro Rounded.
- **Boshqa qurilmalarda** (Windows, Android, Linux) — **Inter 4.1**, SF'ga eng yaqin ochiq shrift. U `fonts/` da turadi va `dist/uzbtrust.css` bilan o‘zi ulanadi; SF bor qurilmada yuklanmaydi ham. Litsenziya: SIL OFL 1.1 (`fonts/LICENSE.txt`).
- SF shrift fayllari repoga qo‘shilmaydi: ularning litsenziyasi tarqatishni taqiqlaydi.

## Litsenziya

[CC BY 4.0](LICENSE) — shaxsiy va tijorat ishlarida bepul, faqat muallifni ko‘rsatish shart, va u doim ishning o‘zida turadi: yulduz va nik — veb-sahifada «Dizayn: uzbtrust» (repoga havola bilan), faylda «Abdurakhmonov». Olib tashlash, yashirish yoki almashtirish mumkin emas. `Signature` imzosi veb uchun buni o‘zi bajaradi. Yulduz logosi va nomlar litsenziyaga kirmaydi, Inter va Lucide o‘z litsenziyasi bilan keladi. Batafsil — [NOTICE.md](NOTICE.md).

## Versiyalar

`@v1` har doim 1.x ning eng oxirgi tegini oladi. Aniq versiya kerak bo‘lsa: `@v1.0.0`. O‘zgarishdan keyin:

```bash
python3 scripts/build.py
```

so‘ng commit va yangi teg (`v1.0.1`, `v1.1.0`…).
