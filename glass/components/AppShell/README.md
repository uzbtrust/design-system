# AppShell

Glass ilovasi qobig‘i: tepada yuqori panel (Straight `Topbar`), chapda bo‘limlar paneli (Rail), o‘rtada ish maydoni;
telefonda (≤899px) chap panel o‘rnida pastki panel (TabBar). Kompyuterda brauzer butun ekranni egallaganda yuqori va
chap panel o‘rnida — [Dock](../Dock).

To‘liq namuna: [examples/app-glass.html](../../../examples/app-glass.html).

## Tuzilma
```html
<div class="app-shell">
  <header class="topbar"><div class="topbar-inner">
    <a class="wordmark" href="/"><span class="uzbtrust-mark" aria-hidden="true"></span><span class="wordmark-text">Loyiha</span></a>
    <div class="top-actions">
      <button class="btn btn-primary shell-action" aria-label="Yangi vazifa">+</button>   <!-- faqat telefonda -->
      <div class="segmented" role="group" aria-label="Lavozim">…</div>                     <!-- ixtiyoriy -->
      …qo‘ng‘iroqcha, mavzu, hisob menyusi…
    </div>
  </div></header>
  <div class="shell-frame">
    <nav class="rail" aria-label="Bo‘limlar">
      <div class="rail-action"><button class="btn btn-primary btn-sm">+ Yangi vazifa</button></div>
      <ul class="rail-nav">
        <li><button class="rail-item" data-view="today" aria-current="page"><svg …/><span class="rail-label">Bugun</span><span class="count is-bad">1</span></button></li>
        <li><p class="rail-group">Topshiriqlar</p><button class="rail-item" data-view="given">…</button></li>
        <li><hr class="rail-sep"><button class="rail-item" data-view="stats">…</button></li>
      </ul>
    </nav>
    <main class="shell-main" id="main">
      <div class="shell-content">…PageHead, segment, guruhlar…</div>
      <footer class="shell-foot signature-row"><a class="signature" …>…</a></footer>
    </main>
  </div>
  <nav class="tabbar" aria-label="Bo‘limlar">
    <button class="tabbar-item" data-view="today" aria-current="page"><span class="tabbar-icon"><svg …/><span class="count is-bad">1</span></span><span class="tabbar-label">Bugun</span></button>
  </nav>
  …Dock (ixtiyoriy)…
</div>
```

## Xulq
- Tanlangan bo‘lim belgisi (`rail-mark`, `tabbar-mark`) — bitta element, JS yaratadi; bo‘lim almashganda jeledek
  siljiydi, ostidagi yozuvlar u bilan birga yupqalashadi.
- `data-view` li tugmalar (chap panel, pastki panel, Dock) birga tanlanadi, `document` ga `uzbtrust:view` yuboriladi.
  Havola (`<a class="rail-item" href>`) bo‘lsa — oddiy o‘tish, joriy sahifaga `aria-current="page"`.
- Chap panel yopishqoq, o‘zi aylanadi; pastki panel ekran pastida, `safe-area` hisobga olinadi.
- Ish maydoni zich: sarlavha 26–34px, guruh sarlavhasi 15px, qator 56px (saytdagi katta sarlavhalar emas).

## Qoidalar
- Chap panelda 4–8 bo‘lim; guruh sarlavhasi (`rail-group`) yoki chiziq (`rail-sep`) bilan ajrating. Pastki panelda
  5 tagacha (qisqa yorliq).
- Son: `count` (kulrang), `count is-accent` (javob kutmoqda), `count is-bad` (kechikkan).
- Asosiy amal: kompyuterda chap panel tepasida, telefonda yuqori panelda (`shell-action`) — bitta.
- Muallif imzosi pastda (`shell-foot signature-row`); Dock rejimida — `dock-mark` da.
