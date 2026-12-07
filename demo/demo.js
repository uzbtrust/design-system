/*! Bozor — uzbtrust dizayn tizimi ko‘rgazmasi (mock sayt). Dizayn: uzbtrust — https://github.com/uzbtrust/design-system */
/*
 * Ikkala tizimda (Straight va Glass) bir xil ishlaydigan sahifa xulqi. Glass’da segment, menyu, bo‘lim belgisi va oyna
 * tugmalarini uzbtrust-glass.js o‘zi boshqaradi; Straight’da shu fayl. Taqqoslash sahifasi (index.html) ikki yarmini
 * `window.bozor` orqali sinxronlaydi: bo‘lim, oyna ochish va yopish, mavzu.
 */
(function () {
  "use strict";
  const doc = document.documentElement;
  const glass = () => !!window.uzbtrustGlass;
  let silent = false;
  const emit = (type, detail) => !silent && document.dispatchEvent(new CustomEvent(type, { detail }));
  const quietly = (fn) => {
    silent = true;
    try {
      fn();
    } finally {
      silent = false;
    }
  };

  /* ---- Mavzu: tugma; sahifadan sahifaga o‘tganda eslab qolinadi (sessiya davomida) ---- */
  document.addEventListener("click", (e) => {
    if (!e.target.closest("[data-theme-toggle]")) return;
    doc.dataset.theme = doc.dataset.theme === "dark" ? "light" : "dark";
  });
  new MutationObserver(() => {
    try {
      sessionStorage.setItem("bozor-theme", doc.dataset.theme);
    } catch (e) {}
  }).observe(doc, { attributes: true, attributeFilter: ["data-theme"] });

  /* ---- Forma ichidagi segment: tanlov yonidagi yashirin maydonga yoziladi ---- */
  document.addEventListener("change", (e) => {
    const seg = e.target instanceof Element && e.target.closest(".segmented");
    const hidden = seg && seg.parentElement.querySelector(":scope > input[type=hidden]");
    if (hidden && e.detail && e.detail.value) hidden.value = e.detail.value;
  });

  /* ---- Straight: segment belgisi va menyular (Glass’da glass.js) ---- */
  function segmented(root) {
    let ind = root.querySelector(":scope > .segmented-ind");
    if (!ind) {
      ind = document.createElement("span");
      ind.className = "segmented-ind";
      ind.setAttribute("aria-hidden", "true");
      root.prepend(ind);
    }
    const measure = () => {
      const active = root.querySelector(":scope > [aria-pressed='true']");
      if (!active || !active.offsetWidth) return root.classList.remove("is-measured");
      ind.style.transform = `translateX(${active.offsetLeft}px)`;
      ind.style.width = `${active.offsetWidth}px`;
      root.classList.add("is-measured");
    };
    root.addEventListener("click", (e) => {
      const b = e.target.closest(":scope > button");
      if (!b || root.hasAttribute("data-manual")) return;
      root.querySelectorAll(":scope > button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      root.dispatchEvent(new CustomEvent("change", { bubbles: true, detail: { value: b.dataset.value || b.textContent.trim() } }));
    });
    new MutationObserver(measure).observe(root, { subtree: true, attributes: true, attributeFilter: ["aria-pressed"] });
    new ResizeObserver(measure).observe(root);
    measure();
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add("is-animated")));
  }
  function straightMenus() {
    document.addEventListener("click", (e) => {
      const opener = e.target.closest(".menu-wrap[data-menu] > [aria-haspopup]");
      document.querySelectorAll(".menu-wrap[data-menu]").forEach((wrap) => {
        const menu = wrap.querySelector(":scope > .menu");
        const btn = wrap.querySelector(":scope > [aria-haspopup]");
        const open = opener && wrap.contains(opener) ? menu.hidden : wrap.contains(e.target) && !menu.hidden;
        menu.hidden = !open;
        btn.setAttribute("aria-expanded", String(open));
      });
    });
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      document.querySelectorAll(".menu-wrap[data-menu] > .menu").forEach((m) => (m.hidden = true));
    });
  }

  /* ---- Sayt: navigatsiya va galereya (Straight namunasidagi xulq) ---- */
  function siteNav() {
    const gn = document.querySelector(".globalnav");
    const gb = gn && gn.querySelector(".globalnav-menu");
    if (gb)
      gb.addEventListener("click", () => {
        const open = !gn.classList.contains("is-open");
        gn.classList.toggle("is-open", open);
        gb.setAttribute("aria-expanded", String(open));
      });
    const ln = document.querySelector(".localnav");
    const lt = ln && ln.querySelector(".localnav-toggle");
    if (lt)
      lt.addEventListener("click", () => {
        const open = ln.classList.toggle("is-open");
        lt.setAttribute("aria-expanded", String(open));
      });
    document.querySelectorAll(".gallery").forEach((g) => {
      const track = g.querySelector(".gallery-track");
      const items = track.children;
      const dots = g.querySelectorAll(".dotnav-dot");
      const prev = g.querySelector("[data-dir='-1']");
      const next = g.querySelector("[data-dir='1']");
      const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
      const step = () => (items[1] ? items[1].offsetLeft - items[0].offsetLeft : track.clientWidth);
      const update = () => {
        const i = Math.round(track.scrollLeft / step());
        dots.forEach((d, n) => d.setAttribute("aria-current", String(n === i)));
        prev.disabled = track.scrollLeft <= 2;
        next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
      };
      [prev, next].forEach((b) => b.addEventListener("click", () => track.scrollBy({ left: step() * Number(b.dataset.dir), behavior })));
      dots.forEach((d, n) => d.addEventListener("click", () => track.scrollTo({ left: n * step(), behavior })));
      track.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
      update();
    });
  }

  /* ---- Oynalar: modal va varaq ---- */
  function open(id) {
    const d = document.getElementById(id);
    if (!d) return;
    if (d.hasAttribute("data-minimized") && glass()) window.uzbtrustGlass.restore(d);
    else if (!d.open) d.showModal();
    emit("bozor:open", { id });
  }
  function close(id) {
    const d = document.getElementById(id);
    if (!d || !d.open) return;
    // Straight yopilishi: qisqa animatsiya (`is-closing`), keyin yopiladi.
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return d.close();
    d.classList.add("is-closing");
    setTimeout(() => {
      d.close();
      d.classList.remove("is-closing");
    }, 180);
  }
  document.addEventListener("click", (e) => {
    const opener = e.target.closest("[data-open]");
    if (opener) return open(opener.dataset.open);
    const closer = e.target.closest("dialog [data-close], .modal-close");
    if (closer) close(closer.closest("dialog").id);
  });
  document.addEventListener(
    "close",
    (e) => {
      const d = e.target;
      if (d instanceof HTMLDialogElement && !d.hasAttribute("data-minimized")) emit("bozor:close", { id: d.id });
    },
    true,
  );
  document.addEventListener("cancel", (e) => {
    if (!(e.target instanceof HTMLDialogElement)) return;
    e.preventDefault();
    close(e.target.id);
  }, true);
  document.addEventListener("click", (e) => {
    // Parda ustiga bosish yopadi.
    const d = e.target;
    if (!(d instanceof HTMLDialogElement) || !d.open) return;
    const r = d.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close(d.id);
  });

  /* ---- Xabar ---- */
  const CHECK =
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>';
  function toast(text) {
    const region = document.querySelector(".toast-region");
    if (!region) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.setAttribute("role", "status");
    el.innerHTML = `${CHECK}<span class="toast-text"></span>`;
    el.querySelector(".toast-text").textContent = text;
    region.replaceChildren(el);
    setTimeout(() => el.remove(), 3200);
  }

  /* ---- Kabinet: bo‘limlar, filtrlar, yangi buyurtma ---- */
  const TITLES = { orders: "Buyurtmalar", products: "Mahsulotlar", reports: "Hisobot" };
  function selectView(view) {
    if (!TITLES[view]) return;
    document.querySelectorAll("[data-section]").forEach((s) => (s.hidden = s.dataset.section !== view));
    document.querySelectorAll("[data-view-title]").forEach((t) => (t.textContent = TITLES[view]));
    document.querySelectorAll(".segmented > button[data-view]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === view)));
    document.querySelectorAll(":is(.rail-item, .tabbar-item, .dock-tile)[data-view]").forEach((b) => {
      if (b.dataset.view === view) b.setAttribute("aria-current", "page");
      else b.removeAttribute("aria-current");
    });
    emit("bozor:view", { view });
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".segmented > button[data-view]");
    if (b) selectView(b.dataset.view);
  });
  document.addEventListener("uzbtrust:view", (e) => selectView(e.detail.view));

  function filters() {
    const list = document.querySelector("[data-orders]");
    if (!list) return;
    let status = "all";
    let query = "";
    const apply = () => {
      list.querySelectorAll(".list-row").forEach((row) => {
        const okStatus = status === "all" || row.dataset.status === status;
        const okText = !query || row.textContent.toLowerCase().includes(query);
        row.hidden = !(okStatus && okText);
      });
    };
    document.querySelectorAll(".facts .fact").forEach((f) =>
      f.addEventListener("click", () => {
        document.querySelectorAll(".facts .fact").forEach((x) => {
          x.classList.toggle("is-active", x === f);
          x.setAttribute("aria-pressed", String(x === f));
        });
        status = f.dataset.status;
        apply();
      }),
    );
    const search = document.querySelector("[data-search]");
    if (search)
      search.addEventListener("input", () => {
        query = search.value.trim().toLowerCase();
        apply();
      });
  }

  function forms() {
    const order = document.getElementById("order-form");
    if (order)
      order.addEventListener("submit", (e) => {
        e.preventDefault();
        const data = new FormData(order);
        const list = document.querySelector("[data-orders]");
        const tpl = document.getElementById("order-row");
        if (list && tpl) {
          const row = tpl.content.firstElementChild.cloneNode(true);
          row.querySelector(".row-title").textContent = String(data.get("product") || "Yangi buyurtma");
          row.querySelector(".row-desc").textContent = `${data.get("customer") || "Mijoz"} · ${data.get("pay") || "Karta"}`;
          row.querySelector("[data-sum]").textContent = `${Number(data.get("sum") || 0).toLocaleString("ru-RU")} so‘m`;
          list.prepend(row);
        }
        order.reset();
        close("new-order");
        toast("Buyurtma qo‘shildi");
      });
    const contact = document.getElementById("contact-form");
    if (contact)
      contact.addEventListener("submit", (e) => {
        e.preventDefault();
        contact.reset();
        toast("Xabaringiz yuborildi — bugun javob beramiz");
      });
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (!glass()) {
      document.querySelectorAll(".segmented").forEach(segmented);
      straightMenus();
    }
    siteNav();
    filters();
    forms();
  });

  // Taqqoslash sahifasi uchun: ikkinchi yarmidagi amalni shu yerda (hodisa qaytarmasdan) takrorlash.
  window.bozor = {
    selectView: (view) => quietly(() => selectView(view)),
    open: (id) => quietly(() => open(id)),
    close: (id) => quietly(() => close(id)),
    toast,
  };
})();
