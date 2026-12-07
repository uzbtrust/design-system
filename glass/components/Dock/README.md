# Dock

Pastda markazdagi panel, macOS Dock’iga o‘xshab: ikonkalar bir xil tekis kvadrat, sichqoncha ustida kattalashadi,
yonidagilar suriladi, ustida nomi chiqadi. AppShell ichida — faqat brauzer butun ekranni egallaganda, yuqori va chap
panel o‘rnida; oddiy oynada tizim dock’i (yoki Windows vazifalar paneli) ko‘rinib turadi va ikkita dock g‘alati.

## Tuzilma
```html
<div class="dock-mark">…wordmark… <a class="signature" …>…</a></div>      <!-- chap pastda belgi va imzo -->
<nav class="dock" aria-label="Dock">
  <ul class="dock-row">
    <li class="dock-item" data-dock-item>
      <button class="dock-tile" data-view="today" aria-label="Bugun: 1" aria-current="page"><svg …/><span class="dock-badge is-bad" aria-hidden="true">1</span></button>
      <span class="dock-tip" aria-hidden="true">Bugun</span>
    </li>
    <li class="dock-sep" aria-hidden="true"></li>
    <li class="dock-role"><div class="segmented" …>…</div></li>          <!-- ixtiyoriy: lavozim yoki rejim -->
    <li class="dock-item" data-dock-item>
      <div class="menu-wrap" data-menu>
        <button class="dock-tile is-avatar" aria-haspopup="menu" aria-expanded="false" aria-label="Hisob menyusi"><span class="avatar">FA</span></button>
        <div class="menu dock-menu" role="menu" hidden>…</div>
      </div>
      <span class="dock-tip" aria-hidden="true">Foydalanuvchi</span>
    </li>
    <li class="dock-sep is-shelf" aria-hidden="true"></li>
    <li class="dock-shelf" role="region" aria-label="Yig‘ilgan oynalar"></li>
  </ul>
</nav>
```

## Xulq
- Kattalashish: ikonka 1.62 baravargacha, ta’sir 3.1 ikonka doirasida (kosinus egri); joy kengayadi, panel balandlashmaydi.
  Faqat sichqoncha bilan; «harakatni kamaytirish» — yo‘q. Ochiq menyu ustida ikonkalar qimirlamaydi.
- Nomi (`dock-tip`) — menyular bilan bir xil shisha, kattalashgan ikonka ustida.
- Rejim (`html[data-dock]`): macOS «Full Screen», Windows F11 yoki dock’i yashirinadigan Mac’da ekranni to‘ldirgan
  oyna. Oddiy, kattalashtirilgan (tizim paneli ko‘rinadigan) oyna, telefon va planshet — chap panel. To‘liq ekrandan
  chiqqanda ham ishonchli: o‘lcham o‘zgargach yana tekshiriladi, dock rejimida har 2 soniyada sug‘urta.
- AppShell’dan tashqaridagi `.dock` doim ko‘rinadi (sahifa pastiga joy qoldiriladi).
- Majburan: `<html data-dock-mode="on">` — AppShell’da Dock doim (ko‘rgazma, kiosk), `"off"` — hech qachon. Atribut
  o‘zgarsa darhol qo‘llanadi.
- Yig‘ilgan oynalar ([Window](../Window)) o‘ng chetda, ajratuvchidan keyin; rejim almashsa yorliq ko‘rinadigan
  tokchaga ko‘chadi.

## Qoidalar
- Ikonkalar bir xil: `--sheet-card` fon (to‘liq rang), kulrang belgi; tanlangan — ko‘k tus. Rangli plitka, gradient,
  rangli belgi yo‘q. Hisob — profil rasmi yoki bosh harflar, boshqalar kabi radiusli kvadrat.
- Tartib: asosiy amal → bo‘limlar → (segment) → qo‘ng‘iroqcha, mavzu, hisob → yig‘ilgan oynalar.
- Nishon: `dock-badge` (kulrang), `is-accent` (ko‘k), `is-bad` (qizil). `aria-label` da son ham yoziladi.
- `.dock-mark` (belgi va imzo) AppShell Dock rejimida majburiy — imzo shu yerda.
