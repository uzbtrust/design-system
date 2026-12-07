/*! uzbtrust Glass · © 2026 Abdurakhmonov · CC BY 4.0 · Dizayn: uzbtrust — https://github.com/uzbtrust/design-system */
/*
 * Glass xulqi: tirik halftone fon, jele harakat (segmented, chap va pastki panel belgisi, tugma rezinasi), jonli
 * ikonkalar, xabar nuri, macOS oynalari (yopish, kattalashtirish, yig‘ish) va Dock (kattalashish, to‘liq ekran
 * rejimi). Tashqi kutubxonasiz, bitta fayl. `<head>` da `defer` siz ulang: Dock rejimi birinchi chizishdan oldin
 * qo‘yiladi, qolgani sahifa tayyor bo‘lgach ishga tushadi.
 *
 * Hammasi «harakatni kamaytirish» va «shaffoflikni kamaytirish» sozlamalarini hurmat qiladi, tab yashirin bo‘lsa
 * to‘xtaydi, zaif qurilmada (`html[data-glass-lite]`) fon qotadi va xiralash o‘chadi.
 * Qoidalar: glass/README.md. Ochiq API: `window.uzbtrustGlass`.
 */
(function () {
  "use strict";
  if (typeof window === "undefined" || window.uzbtrustGlass) return;

  const root = document.documentElement;
  const mq = (q) => window.matchMedia(q);
  const reduce = () => mq("(prefers-reduced-motion: reduce)").matches;
  const coarse = () => mq("(pointer: coarse)").matches;
  const isLite = () => root.hasAttribute("data-glass-lite");
  const ready = (fn) =>
    document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", fn, { once: true }) : fn();
  const WIN_MEDIA = "(min-width: 641px) and (hover: hover) and (pointer: fine)";
  const DOCK_EVENT = "uzbtrust:dock";

  /* ==== 1 · Dock rejimi ======================================================================================
     Brauzer butun ekranni egallaganda (macOS «Full Screen», Windows F11, tizim dock’i yashirinadigan Mac’da ekranni
     to‘ldirgan oyna) `<html data-dock>`: AppShell ichidagi Dock chiqadi, chap panel va yuqori panel yashirinadi.
     Oddiy oynada — chap panel (tizim dock’i yoki vazifalar paneli bilan ikkita dock bo‘lmasin). */
  function dockMode() {
    const w = window;
    const s = w.screen;
    if (!w.matchMedia("(min-width: 900px) and (hover: hover) and (pointer: fine)").matches) return false;
    if (w.matchMedia("(display-mode: fullscreen)").matches) return true;
    if (w.outerWidth < s.width - 4) return false;
    const h = w.outerHeight;
    // Band joy faqat tepada (macOS menyu qatori, dock yashirinadi): ekranni to‘ldirgan oyna ostida boshqa dock yo‘q.
    // Windows vazifalar paneli pastda (availTop 0) — kattalashtirilgan oyna ostida u ko‘rinadi.
    const onlyTop = (s.availTop || 0) >= s.height - s.availHeight - 2;
    return h >= s.height - 4 || h > s.availHeight + 4 || (onlyTop && h >= s.availHeight - 4);
  }
  /** `<html data-dock-mode="on">` — Dock doim, `"off"` — hech qachon (masalan, ko‘rgazma yoki kiosk); aks holda o‘zi. */
  function updateDock() {
    const force = root.getAttribute("data-dock-mode");
    const on = force === "on" ? true : force === "off" ? false : dockMode();
    if (root.hasAttribute("data-dock") === on) return;
    root.toggleAttribute("data-dock", on);
    window.dispatchEvent(new Event(DOCK_EVENT));
  }
  updateDock();
  // Safari to‘liq ekrandan chiqishda `resize` ni oyna o‘lchami hali eski paytda beradi: keyinroq yana tekshiriladi.
  let dockLater = [];
  const settleDock = () => {
    updateDock();
    dockLater.forEach(clearTimeout);
    dockLater = [250, 700, 1500].map((ms) => setTimeout(updateDock, ms));
  };
  window.addEventListener("resize", settleDock);
  window.addEventListener("focus", settleDock);
  document.addEventListener("fullscreenchange", settleDock);
  document.addEventListener("visibilitychange", settleDock);
  [mq("(hover: hover) and (pointer: fine)"), mq("(display-mode: fullscreen)")].forEach((q) =>
    q.addEventListener("change", settleDock),
  );
  // Sug‘urta: hodisa umuman kelmasa ham dock rejimida har 2 soniyada qayta tekshiriladi (faqat brauzer ichida).
  setInterval(() => root.hasAttribute("data-dock") && updateDock(), 2000);
  new MutationObserver(updateDock).observe(root, { attributes: true, attributeFilter: ["data-dock-mode"] });

  /* ==== 2 · Zaif qurilma ===================================================================================
     Xotira 2 GB va kam bo‘lsa yoki aylantirish paytida kadrlar ikki marta ketma-ket sekin bo‘lsa (o‘rtacha > 26 ms) —
     `data-glass-lite`: xiralash o‘chadi, fon qotadi. Sessiya davomida eslab qolinadi. */
  function installLite() {
    let on = false;
    try {
      on = sessionStorage.getItem("uzbtrust-glass") === "lite";
    } catch (e) {}
    const memory = navigator.deviceMemory;
    if (!on && typeof memory === "number" && memory <= 2) on = true;
    const set = () => {
      root.setAttribute("data-glass-lite", "");
      try {
        sessionStorage.setItem("uzbtrust-glass", "lite");
      } catch (e) {}
    };
    if (on) return set();
    let raf = 0;
    let last = 0;
    let until = 0;
    let slow = 0;
    let gaps = [];
    const judge = () => {
      if (gaps.length < 40) return;
      const sorted = gaps.slice().sort((a, b) => a - b);
      gaps = [];
      if (sorted[sorted.length >> 1] > 26) slow++;
      else slow = Math.max(0, slow - 1);
      if (slow >= 2) {
        window.removeEventListener("scroll", onScroll);
        set();
      }
    };
    const tick = (now) => {
      if (last) gaps.push(now - last);
      last = now;
      if (now < until && document.visibilityState === "visible") raf = requestAnimationFrame(tick);
      else {
        raf = 0;
        last = 0;
        judge();
      }
    };
    const onScroll = () => {
      if (document.visibilityState !== "visible") return;
      until = performance.now() + 250;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ==== 3 · Halftone fon (WebGL) ============================================================================
     Nuqtalar panjarasi: har nuqtaning kattaligi va yorqinligi oqib yuruvchi yorug‘lik lentalaridan olinadi.
     Sichqoncha ortidan yorug‘ iz qoladi, oddiy matn atrofidan lentalar aylanib o‘tadi. */
  const MAX_COLORS = 6;
  const VERT = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
  const fragSource = (TRAIL, MAX_AVOID) => `precision highp float;
uniform vec2 uRes;uniform float uTime,uSpacing,uDot,uMin,uAngle,uFreq,uFlow,uBand,uContrast,uGlow,uSoft,uFade,uSeed,uRadius,uTrail,uDpr;
uniform int uFadeFrom,uCount;uniform vec3 uColors[${MAX_COLORS}];uniform vec3 uBg;uniform vec3 uPts[${TRAIL}];
uniform int uAvoidCount;uniform vec4 uAvoid[${MAX_AVOID}];
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float field(vec2 uv){
  float t=uTime*.05;vec2 p=uv*uFreq+uSeed*3.17;
  vec2 w=vec2(n(p*.7+vec2(t,-t*.6)),n(p*.7+vec2(-t*.7,t)+5.2));
  vec2 q=p+uFlow*(w-.5)*2.4;
  float a=sin(q.x*2.4+q.y*3.1+1.8*sin(q.y*1.3-q.x*.7+t*2.));
  float c=sin(q.x*-1.9+q.y*2.2+1.4*sin(q.x*1.1+t*1.6)+1.7);
  float r=max(pow(.5+.5*a,2.8/max(uBand,.05)),.8*pow(.5+.5*c,3.4/max(uBand,.05)));
  float m=.55+.45*n(q*1.3-t);
  return clamp(r*m*uContrast*1.3,0.,1.);
}
vec3 pal(float x){
  float k=x*float(uCount-1);vec3 c=uColors[0];
  for(int i=1;i<${MAX_COLORS};i++){if(i>=uCount)break;c=mix(c,uColors[i],clamp(k-float(i-1),0.,1.));}
  return c;
}
float fadeMask(vec2 uv){
  if(uFade<=0.)return 1.;
  float d=1.;
  if(uFadeFrom==0){vec2 e=min(uv,1.-uv);d=min(e.x,e.y)*2.;}
  else if(uFadeFrom==1)d=uv.y;else if(uFadeFrom==2)d=1.-uv.y;else if(uFadeFrom==3)d=uv.x;else d=1.-uv.x;
  return mix(1.,smoothstep(0.,.9,d),uFade);
}
float sdBox(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float zoneDist(vec2 c){
  float d=1e5;
  for(int i=0;i<${MAX_AVOID};i++){
    if(i>=uAvoidCount)break;
    vec4 A=uAvoid[i];vec2 ah=A.zw*.5+10.*uDpr;
    float di=sdBox(c-(A.xy+A.zw*.5),ah,min(ah.y,42.*uDpr));
    float k=90.*uDpr;float h=clamp(.5+.5*(di-d)/k,0.,1.);
    d=mix(di,d,h)-k*h*(1.-h);
  }
  return d;
}
vec3 dots(vec2 frag){
  vec2 c=frag-uRes*.5;
  float ca=cos(uAngle),sa=sin(uAngle);mat2 R=mat2(ca,-sa,sa,ca);
  float sp=uSpacing*uDpr;vec2 g=R*c;vec2 cell=floor(g/sp)+.5;vec2 center=(cell*sp)*R+uRes*.5;
  vec2 uv=center/uRes.y;vec2 uv01=center/uRes;
  float b;
  if(uAvoidCount>0){
    float d0=zoneDist(center);
    float f=1.-smoothstep(-12.*uDpr,170.*uDpr,d0);
    if(f>.001){
      vec2 e=vec2(2.*uDpr,0.);
      vec2 gr=vec2(zoneDist(center+e.xy)-zoneDist(center-e.xy),zoneDist(center+e.yx)-zoneDist(center-e.yx));
      uv=(center+normalize(gr+1e-5)*f*70.*uDpr)/uRes.y;
    }
    b=field(uv)*(1.-.94*f*f*(3.-2.*f));
  }else b=field(uv);
  float tr=0.;
  for(int i=0;i<${TRAIL};i++){vec3 q=uPts[i];if(q.z<=0.)continue;
    vec2 d=(center-q.xy*uDpr)/(uRadius*uDpr);tr+=q.z*exp(-dot(d,d)*1.6);}
  b=clamp(b+tr*uTrail*.9,0.,1.);
  b*=fadeMask(uv01);
  float r=mix(uMin,1.,b)*uDot*sp*.5;
  float dist=length(frag-center);
  float aa=max(1.,uSoft*sp*.5);
  float dotA=1.-smoothstep(r-aa,r+aa*.5,dist);
  vec3 col=pal(b);
  return mix(uBg,col,dotA)+col*uGlow*b*b*b*.35*exp(-dist/(sp*.9));
}
void main(){gl_FragColor=vec4(dots(gl_FragCoord.xy),1.);}`;

  function hexToRgb(hex) {
    const m = String(hex).trim().replace("#", "");
    const v = m.length === 3 ? m.split("").map((x) => x + x).join("") : m;
    const n = parseInt(v.slice(0, 6), 16) || 0;
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  /* Ranglar OKLCH’da aralashtiriladi: palitra shaderga 6 ta tayanch rang bo‘lib beriladi. */
  const srgbToLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const linearToSrgb = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
  function toOklab(rgb) {
    const [lr, lg, lb] = rgb.map(srgbToLinear);
    const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
    const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
    const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
    return [
      0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
      1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
      0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
    ];
  }
  function fromOklab([L, A, B]) {
    const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
    const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
    const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
    return [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ].map((c) => Math.min(1, Math.max(0, linearToSrgb(c))));
  }
  function oklchRamp(colors, steps) {
    const lch = colors.map((c) => {
      const [L, a, b] = toOklab(hexToRgb(c));
      return [L, Math.hypot(a, b), Math.atan2(b, a)];
    });
    const out = [];
    for (let i = 0; i < steps; i++) {
      const x = (i / (steps - 1)) * (lch.length - 1);
      const k = Math.min(lch.length - 2, Math.floor(x));
      const t = x - k;
      const [L1, C1, H1] = lch[k];
      const [L2, C2, H2] = lch[k + 1];
      let dh = H2 - H1;
      if (dh > Math.PI) dh -= 2 * Math.PI;
      if (dh < -Math.PI) dh += 2 * Math.PI;
      const C = C1 + (C2 - C1) * t;
      const H = H1 + dh * t;
      out.push(fromOklab([L1 + (L2 - L1) * t, C * Math.cos(H), C * Math.sin(H)]));
    }
    return out;
  }

  /** Halftone’ni canvas’ga chizadi. `p` — o‘zgaradigan sozlamalar obyekti; `kick()` — qayta chizishni uyg‘otish. */
  function halftone(el, p) {
    const gl = el.getContext("webgl", { antialias: false, premultipliedAlpha: false, powerPreference: "low-power" });
    if (!gl) return null;
    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const big = gl.getParameter(gl.MAX_FRAGMENT_UNIFORM_VECTORS) >= 200;
    const TRAIL = big ? 24 : 10;
    const MAX_AVOID = big ? 24 : 10;
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fragSource(TRAIL, MAX_AVOID)));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const cache = {};
    const u = (name) => (name in cache ? cache[name] : (cache[name] = gl.getUniformLocation(prog, name)));

    let dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, p.maxDpr);
      const r = el.getBoundingClientRect();
      el.width = Math.max(1, Math.round(r.width * dpr));
      el.height = Math.max(1, Math.round(r.height * dpr));
      gl.viewport(0, 0, el.width, el.height);
    };
    resize();

    const pts = new Float32Array(TRAIL * 3);
    const avoidRects = new Float32Array(MAX_AVOID * 4);
    const stamps = [];
    let target = null;
    let lead = null;
    let raf = 0;
    let start = performance.now();
    let frozen = 0;
    let last = 0;
    let drawn = 0;
    let ramp = null;
    let rampKey = "";

    const frame = (now) => {
      const moving = p.animate && !reduce();
      const trailing = !!target && !!lead && Math.hypot(target.x - lead.x, target.y - lead.y) > 0.5;
      const fresh = stamps.length > 0 && now - stamps[0].t < Math.max(0.05, p.trailLength) * 1000;
      // Iz bo‘lmasa, kadrlar fps chegarasigacha siyraklashadi.
      if (moving && !trailing && !fresh && drawn && now - drawn < 1000 / Math.max(1, p.fps) - 2) {
        raf = document.hidden ? 0 : requestAnimationFrame(frame);
        return;
      }
      drawn = now;
      const time = moving ? ((now - start) / 1000) * p.speed : frozen;
      if (moving) frozen = time;
      else start = now - (frozen / Math.max(p.speed, 0.0001)) * 1000;
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      if (target) {
        lead = lead || { x: target.x, y: target.y };
        const k = 1 - Math.pow(Math.max(0.001, p.follow) * 0.9, dt * 60);
        lead.x += (target.x - lead.x) * k;
        lead.y += (target.y - lead.y) * k;
        const prev = stamps[0];
        if (!prev || Math.hypot(prev.x - lead.x, prev.y - lead.y) > 4) {
          stamps.unshift({ x: lead.x, y: lead.y, t: now });
          if (stamps.length > TRAIL) stamps.pop();
        }
      }
      const life = Math.max(0.05, p.trailLength) * 1000;
      for (let i = 0; i < TRAIL; i++) {
        const s = stamps[i];
        const k = s ? Math.max(0, 1 - (now - s.t) / life) : 0;
        pts[i * 3] = s ? s.x : 0;
        pts[i * 3 + 1] = s ? s.y : 0;
        pts[i * 3 + 2] = k * k * (1 - i / TRAIL);
      }
      const key = p.colors.join(",");
      if (key !== rampKey) {
        rampKey = key;
        ramp = new Float32Array(oklchRamp(p.colors.length >= 2 ? p.colors.slice(0, MAX_COLORS) : ["#000", "#fff"], MAX_COLORS).flat());
      }
      gl.uniform2f(u("uRes"), el.width, el.height);
      gl.uniform1f(u("uTime"), time);
      gl.uniform1f(u("uSpacing"), Math.max(2, p.spacing));
      gl.uniform1f(u("uDot"), p.dotSize);
      gl.uniform1f(u("uMin"), p.minDot);
      gl.uniform1f(u("uAngle"), 0);
      gl.uniform1f(u("uFreq"), p.frequency);
      gl.uniform1f(u("uFlow"), p.flow);
      gl.uniform1f(u("uBand"), 1);
      gl.uniform1f(u("uContrast"), p.contrast);
      gl.uniform1f(u("uGlow"), p.glow);
      gl.uniform1f(u("uSoft"), 0);
      gl.uniform1f(u("uFade"), p.fade);
      gl.uniform1i(u("uFadeFrom"), 1);
      gl.uniform1f(u("uSeed"), 0);
      gl.uniform1f(u("uRadius"), 70);
      gl.uniform1f(u("uTrail"), p.interactive ? p.trailStrength : 0);
      gl.uniform1f(u("uDpr"), dpr);
      gl.uniform1i(u("uCount"), MAX_COLORS);
      gl.uniform3fv(u("uColors"), ramp);
      gl.uniform3fv(u("uBg"), new Float32Array(hexToRgb(p.background)));
      gl.uniform3fv(u("uPts"), pts);
      const zones = p.avoid ? p.avoid() : [];
      let count = 0;
      if (zones.length) {
        const box = el.getBoundingClientRect();
        for (const z of zones) {
          if (count >= MAX_AVOID) break;
          if (z.y + z.h < box.top - 80 || z.y > box.bottom + 80) continue;
          avoidRects[count * 4] = (z.x - box.left) * dpr;
          avoidRects[count * 4 + 1] = (box.bottom - (z.y + z.h)) * dpr;
          avoidRects[count * 4 + 2] = z.w * dpr;
          avoidRects[count * 4 + 3] = z.h * dpr;
          count++;
        }
        gl.uniform4fv(u("uAvoid"), avoidRects);
      }
      gl.uniform1i(u("uAvoidCount"), count);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      const trailAlive = stamps.length > 0 && now - stamps[0].t < life;
      if (moving || trailAlive || trailing) raf = document.hidden ? 0 : requestAnimationFrame(frame);
      else raf = 0;
    };
    const kick = () => {
      if (!raf && !document.hidden) raf = requestAnimationFrame(frame);
    };
    new ResizeObserver(() => {
      resize();
      kick();
    }).observe(el);
    window.addEventListener(
      "pointermove",
      (e) => {
        if (!p.interactive) return;
        const r = el.getBoundingClientRect();
        target = { x: e.clientX - r.left, y: r.height - (e.clientY - r.top) };
        kick();
      },
      { passive: true },
    );
    document.addEventListener("visibilitychange", () => (document.hidden ? (cancelAnimationFrame(raf), (raf = 0)) : kick()));
    window.addEventListener("scroll", () => p.scrollRedraw && kick(), { passive: true });
    mq("(prefers-reduced-motion: reduce)").addEventListener("change", kick);
    kick();
    return { kick };
  }

  /* Fon ustidagi yuzalar (lentalar ularning ostidan o‘tadi) va oddiy matn (lentalar uning atrofidan aylanadi). */
  const SURFACES =
    ".glass, .card-tile, .info-card, .gallery-card, .link-card, .inset-list, .empty, .stats-table, .chart, .drop, .sheet, .modal-frame, .menu, .toast, .rail, .tabbar, .topbar, .dock, .tile, .band-alt, .ribbon, .sitefoot, .globalnav, .localnav";
  const TEXT =
    "main :is(h1, h2, h3, h4, p, .facts > *, .stat, .segmented, .toolbar, .page-actions, .pill-field, .accordion-head, .chapternav-link, small, time), footer :is(p, .signature)";

  function installBackdrop() {
    if (root.dataset.glassBg === "off" || !document.body) return;
    const host = document.createElement("div");
    host.className = "glass-bg";
    host.setAttribute("aria-hidden", "true");
    const canvas = document.createElement("canvas");
    host.append(canvas);
    document.body.prepend(host);

    const palette = () => {
      const cs = getComputedStyle(root);
      const colors = cs.getPropertyValue("--halftone-colors").split(",").map((s) => s.trim()).filter(Boolean);
      return {
        background: cs.getPropertyValue("--halftone-bg").trim() || "#030507",
        colors: colors.length >= 2 ? colors : ["#0c1118", "#8fb0d6"],
        glow: parseFloat(cs.getPropertyValue("--halftone-glow")) || 0.4,
        minDot: parseFloat(cs.getPropertyValue("--halftone-min")) || 0.2,
      };
    };

    // Matn joylari: sahifa koordinatasida 0,4 soniyada bir o‘lchanadi; har kadrda maqsadga sekin yaqinlashadi.
    let zones = [];
    const shown = [];
    const range = document.createRange();
    const measure = () => {
      if (document.hidden) return;
      const list = [];
      document.querySelectorAll(TEXT).forEach((el) => {
        if (el.closest(SURFACES) || el.closest("dialog") || el.querySelector(SURFACES)) return;
        range.selectNodeContents(el);
        const r = el.matches(".segmented, .toolbar, .facts > *") ? el.getBoundingClientRect() : range.getBoundingClientRect();
        if (r.width < 2 || r.height < 2) return;
        list.push({ x: r.left, y: r.top + scrollY, w: r.width, h: r.height });
      });
      zones = list;
    };
    const avoid = () => {
      shown.length = zones.length;
      for (let i = 0; i < zones.length; i++) {
        const t = zones[i];
        const c = shown[i];
        if (!c) shown[i] = Object.assign({}, t);
        else {
          c.x += (t.x - c.x) * 0.08;
          c.y += (t.y - c.y) * 0.08;
          c.w += (t.w - c.w) * 0.08;
          c.h += (t.h - c.h) * 0.08;
        }
      }
      return shown.map((z) => ({ x: z.x, y: z.y - scrollY, w: z.w, h: z.h }));
    };

    const p = Object.assign(
      {
        spacing: 8,
        dotSize: 0.92,
        frequency: 1.2,
        flow: 1.2,
        contrast: 1,
        fade: 0.35,
        speed: 1,
        trailStrength: 0.8,
        trailLength: 0.9,
        follow: 0.55,
        avoid,
      },
      palette(),
    );
    let scrolling = false;
    const dialogOpen = () => !!document.querySelector("dialog[open]");
    const sync = () => {
      Object.assign(p, palette(), {
        // Dialog ochiq bo‘lsa fon to‘xtaydi: shisha dialog ostini har kadr qayta xiralash shart bo‘lmasin.
        animate: !isLite() && !dialogOpen() && !scrolling,
        interactive: !coarse(),
        fps: coarse() ? 24 : 30,
        maxDpr: coarse() || isLite() ? 1 : 1.5,
        scrollRedraw: !coarse() && !isLite(),
      });
    };
    sync();
    const hal = halftone(canvas, p);
    if (!hal) return host.remove();
    root.setAttribute("data-glass-bg", "");
    const refresh = () => {
      sync();
      hal.kick();
    };
    new MutationObserver(refresh).observe(root, { attributes: true, attributeFilter: ["class", "data-theme", "data-glass-lite"] });
    mq("(prefers-color-scheme: dark)").addEventListener("change", refresh);
    let pending = 0;
    new MutationObserver(() => {
      if (!pending) pending = requestAnimationFrame(() => ((pending = 0), refresh()));
    }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["open"] });
    // Telefonda yoki zaif qurilmada aylantirish paytida fon chizilmaydi: GPU ro‘yxat va shishaga qoladi.
    let timer = 0;
    window.addEventListener(
      "scroll",
      () => {
        if (!coarse() && !isLite()) return;
        if (!scrolling) {
          scrolling = true;
          refresh();
        }
        clearTimeout(timer);
        timer = setTimeout(() => {
          scrolling = false;
          refresh();
        }, 180);
      },
      { passive: true },
    );
    measure();
    setInterval(measure, 400);
    window.addEventListener("resize", measure);
  }

  /* ==== 4 · Jele harakat =====================================================================================
     Tanlov belgisi (segmented, chap panel, pastki panel) bir joydan ikkinchisiga jeledek cho‘zilib sakraydi: avval
     oldingi chet manzilga yetadi (belgi cho‘ziladi va yupqalashadi), keyin orqa chet yetib kelib biroz o‘tib ketadi.
     Belgi ostidagi yozuvlar u bilan birga yupqalashadi. Segmented belgisini barmoq bilan sudrash mumkin; tugma bosib
     turilganda rezinadek ergashadi va qo‘yib yuborilganda prujinadek qaytadi. */
  const BUTTONS = ".btn, .btn-text, .icon-button, .account-button, .chip-button";
  const LIQUID = ".segmented-ind, [data-liquid]";
  const rubber = (v, max) => Math.sign(v) * max * (1 - 1 / ((Math.abs(v) / max) * 0.6 + 1));
  const axisOf = (el) => (el.dataset.liquid === "y" ? "y" : "x");
  const geometry = (el) => {
    const y = axisOf(el) === "y";
    const re = y ? /translateY\((-?[\d.]+)px\)/ : /translateX\((-?[\d.]+)px\)/;
    const m = re.exec(el.style.transform);
    return {
      x: parseFloat(m ? m[1] : "0"),
      w: parseFloat(y ? el.style.height : el.style.width) || (y ? el.offsetHeight : el.offsetWidth),
    };
  };
  function bezier(x1, y1, x2, y2) {
    const [ax, bx, cx] = [3 * x1 - 3 * x2 + 1, 3 * x2 - 6 * x1, 3 * x1];
    const [ay, by, cy] = [3 * y1 - 3 * y2 + 1, 3 * y2 - 6 * y1, 3 * y1];
    return (x) => {
      let lo = 0;
      let hi = 1;
      let t = x;
      for (let i = 0; i < 24; i++) {
        const v = ((ax * t + bx) * t + cx) * t;
        if (Math.abs(v - x) < 1e-4) break;
        if (v < x) lo = t;
        else hi = t;
        t = (lo + hi) / 2;
      }
      return ((ay * t + by) * t + cy) * t;
    };
  }
  const JELLY_MS = 680;
  const SPLIT = 0.42;
  const STEPS = 40;
  const OVER_MAX = 0.142;
  const easeIn = bezier(0.5, 0, 0.25, 1);
  const followers = new WeakMap();

  function shapes(from, to, squeeze, bounce) {
    const fwd = to.x !== from.x ? to.x > from.x : to.w > from.w;
    const [fa, fb, ta, tb] = [from.x, from.x + from.w, to.x, to.x + to.w];
    const dist = Math.max(Math.abs(ta - fa), Math.abs(tb - fb), 1);
    const over = bounce ? Math.min(OVER_MAX, (to.w * 0.18) / dist) : 0;
    const easeOut = bezier(0.3, 1 + (over / OVER_MAX) * 0.7, 0.45, 1);
    return Array.from({ length: STEPS + 1 }, (_, i) => {
      const t = i / STEPS;
      if (t <= SPLIT) {
        const k = easeIn(t / SPLIT);
        const [a, b] = fwd ? [fa, fb + (tb - fb) * k] : [fa + (ta - fa) * k, fb];
        return { x: a, w: Math.max(0, b - a), s: 1 + (squeeze - 1) * k };
      }
      const k = easeOut((t - SPLIT) / (1 - SPLIT));
      const [a, b] = fwd ? [fa + (ta - fa) * k, tb] : [ta, fb + (tb - fb) * k];
      const w = Math.max(0, b - a);
      const squash = Math.max(0, 1 - w / to.w);
      return { x: a, w, s: squeeze + (1 - squeeze) * Math.min(1, k) + squash * 0.3 };
    });
  }
  function offsetIn(item, box) {
    let x = 0;
    let y = 0;
    let node = item;
    while (node instanceof HTMLElement && node !== box) {
      x += node.offsetLeft;
      y += node.offsetTop;
      node = node.offsetParent;
    }
    return node === box ? { x, y } : null;
  }
  function follow(el, geo) {
    const box = el.parentElement;
    const selector = el.dataset.liquidItems;
    if (!box || !selector) return;
    const y = axisOf(el) === "y";
    const list = [];
    const frame = (shift, across, along) => ({
      transform: y
        ? `translateY(${shift.toFixed(2)}px) scale(${across.toFixed(4)}, ${along.toFixed(4)})`
        : `translateX(${shift.toFixed(2)}px) scale(${along.toFixed(4)}, ${across.toFixed(4)})`,
    });
    box.querySelectorAll(selector).forEach((item) => {
      const at = offsetIn(item, box);
      const len = y ? item.offsetHeight : item.offsetWidth;
      if (!at || !len) return;
      const pos = y ? at.y : at.x;
      let touched = false;
      const frames = geo.map((g) => {
        const overlap = Math.min(pos + len, g.x + g.w) - Math.max(pos, g.x);
        const cover = Math.max(0, Math.min(1, overlap / Math.max(1, Math.min(len, g.w))));
        if (!cover) return frame(0, 1, 1);
        touched = true;
        const flat = Math.max(0, 1 - g.w / len);
        const shift = flat ? (g.x + g.w / 2 - (pos + len / 2)) * cover : 0;
        const along = 1 + (Math.max(0, 1 - g.s) * 0.5 - flat * 0.5) * cover;
        return frame(shift, 1 + (g.s - 1) * cover, along);
      });
      if (touched) list.push(item.animate(frames, { duration: JELLY_MS }));
    });
    followers.set(el, list);
  }
  function jelly(el, from, to) {
    if (reduce() || (Math.abs(from.x - to.x) < 1 && Math.abs(from.w - to.w) < 1)) return;
    const lite = isLite();
    const y = axisOf(el) === "y";
    const [move, size, thin] = y ? ["translateY", "height", "scaleX"] : ["translateX", "width", "scaleY"];
    const squeeze = lite ? 1 : y || el.dataset.liquidItems ? 0.9 : 0.8;
    const geo = shapes(from, to, squeeze, !lite);
    el.getAnimations().forEach((a) => a.cancel());
    el.animate(
      geo.map((g) => ({ transform: `${move}(${g.x.toFixed(2)}px) ${thin}(${g.s.toFixed(4)})`, [size]: `${g.w.toFixed(2)}px` })),
      { duration: JELLY_MS },
    );
    (followers.get(el) || []).forEach((a) => a.cancel());
    followers.delete(el);
    if (!lite) follow(el, geo);
  }

  const known = new WeakMap();
  const dragging = new WeakSet();
  const watched = new WeakSet();
  const styleObserver = new MutationObserver((records) => {
    for (const r of records) {
      const el = r.target;
      const to = geometry(el);
      const from = known.get(el);
      known.set(el, to);
      if (from && !dragging.has(el)) jelly(el, from, to);
    }
  });
  /** Belgini kuzatish: uslubi (joyi, o‘lchami) o‘zgarsa — eski joydan yangisiga jele bilan. */
  function watch(el) {
    if (watched.has(el)) return;
    watched.add(el);
    known.set(el, geometry(el));
    styleObserver.observe(el, { attributes: true, attributeFilter: ["style"] });
  }
  const setStyle = (el, prop, value) => {
    if (el.style[prop] !== value) el.style[prop] = value;
  };

  /* Segmented: belgi o‘zi yaratiladi va faol tugmaga qo‘yiladi; bosilgan tugma tanlanadi (`data-manual` bo‘lsa —
     tanlovni sahifa o‘zi boshqaradi) va segmented’ga `change` hodisasi yuboriladi. */
  function measureSegmented(seg) {
    let ind = seg.querySelector(":scope > .segmented-ind");
    if (!ind) {
      ind = document.createElement("span");
      ind.className = "segmented-ind";
      ind.setAttribute("aria-hidden", "true");
      seg.prepend(ind);
    }
    const active = seg.querySelector(":scope > button[aria-pressed='true']");
    if (!active || !active.offsetWidth) return seg.classList.remove("is-measured");
    setStyle(ind, "transform", `translateX(${active.offsetLeft}px)`);
    setStyle(ind, "width", `${active.offsetWidth}px`);
    seg.classList.add("is-measured");
    watch(ind);
  }
  /* Chap panel (Rail) va pastki panel (TabBar): bitta belgi tanlangan bo‘lim ostida, bo‘lim almashganda jele. */
  function measureMark(box) {
    const y = box.classList.contains("rail");
    const kind = y ? "rail" : "tabbar";
    let mark = box.querySelector(`:scope > .${kind}-mark`);
    if (!mark) {
      mark = document.createElement("span");
      mark.className = `${kind}-mark`;
      mark.setAttribute("aria-hidden", "true");
      mark.dataset.liquid = y ? "y" : "x";
      mark.dataset.liquidItems = y ? ".rail-item, .rail-group" : ".tabbar-item";
      box.prepend(mark);
    }
    const item = box.querySelector(`.${kind}-item[aria-current="page"]`);
    const at = item && offsetIn(item, box);
    if (!item || !at || !item.offsetWidth) {
      box.classList.remove("has-mark");
      mark.hidden = true;
      return;
    }
    mark.hidden = false;
    if (y) {
      setStyle(mark, "transform", `translateY(${at.y}px)`);
      setStyle(mark, "height", `${item.offsetHeight}px`);
      setStyle(mark, "left", `${at.x}px`);
      setStyle(mark, "width", `${item.offsetWidth}px`);
    } else {
      setStyle(mark, "transform", `translateX(${at.x}px)`);
      setStyle(mark, "width", `${item.offsetWidth}px`);
      setStyle(mark, "top", `${at.y}px`);
      setStyle(mark, "height", `${item.offsetHeight}px`);
    }
    box.classList.add("has-mark");
    watch(mark);
  }
  const resized = new ResizeObserver((entries) =>
    entries.forEach((e) => (e.target.classList.contains("segmented") ? measureSegmented(e.target) : measureMark(e.target))),
  );
  const measured = new WeakSet();
  function scanLiquid() {
    document.querySelectorAll(".segmented").forEach((seg) => {
      measureSegmented(seg);
      if (measured.has(seg)) return;
      measured.add(seg);
      resized.observe(seg);
    });
    document.querySelectorAll(".rail, .tabbar").forEach((box) => {
      measureMark(box);
      if (measured.has(box)) return;
      measured.add(box);
      resized.observe(box);
    });
    document.querySelectorAll(LIQUID).forEach(watch);
  }

  function tabDrag(seg, ind, e) {
    const start = e.clientX;
    const base = geometry(ind);
    const maxX = seg.scrollWidth - base.w - 2;
    let moved = false;
    const move = (ev) => {
      const dx = ev.clientX - start;
      if (!moved && Math.abs(dx) < 6) return;
      moved = true;
      dragging.add(ind);
      seg.style.userSelect = "none";
      const x = Math.max(2, Math.min(maxX, base.x + dx));
      ind.getAnimations().forEach((a) => a.cancel());
      ind.style.transform = `translateX(${x}px) scaleY(0.9)`;
      known.set(ind, { x, w: base.w });
    };
    const up = (ev) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      dragging.delete(ind);
      seg.style.userSelect = "";
      if (!moved) return;
      const target = [...seg.querySelectorAll(":scope > button")].find((b) => {
        const r = b.getBoundingClientRect();
        return ev.clientX >= r.left && ev.clientX <= r.right;
      });
      const pressed = seg.querySelector(":scope > [aria-pressed='true']");
      if (target && target !== pressed) target.click();
      else ind.style.transform = `translateX(${base.x}px)`;
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  }
  function buttonDrag(b, e) {
    if (reduce()) return;
    const sx = e.clientX;
    const sy = e.clientY;
    b.style.transition = "transform 0.15s ease-out";
    b.style.transform = "scale(0.96)";
    const move = (ev) => {
      const dx = rubber(ev.clientX - sx, 26);
      const dy = rubber(ev.clientY - sy, 14);
      const stretch = 1 + Math.min(Math.abs(dx) / 280, 0.07);
      b.style.transition = "transform 0.08s linear";
      b.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${(0.96 * stretch).toFixed(3)}, ${(0.96 / Math.sqrt(stretch)).toFixed(3)})`;
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      b.style.transition = "transform 0.6s cubic-bezier(0.34, 1.8, 0.5, 1)";
      b.style.transform = "";
      setTimeout(() => {
        if (!b.style.transform) b.style.transition = "";
      }, 650);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  }

  /* ==== 5 · Jonli ikonkalar va xabar nuri ================================================================== */
  function glow(target) {
    if (!target || !target.isConnected || reduce()) return;
    const style = getComputedStyle(target);
    const restore = style.position === "static" ? ((target.style.position = "relative"), () => (target.style.position = "")) : () => {};
    const fx = document.createElement("div");
    fx.className = "glass-glow";
    fx.style.borderRadius = style.borderRadius;
    const edges = document.createElement("div");
    edges.className = "glass-glow-edges";
    fx.append(edges);
    target.append(fx);
    const start = performance.now();
    const step = (now) => {
      const t = (now - start) / 1400;
      if (t >= 1 || !target.isConnected) {
        fx.remove();
        restore();
        return;
      }
      edges.style.opacity = String(Math.sin(Math.PI * Math.min(1, t * 1.15)) * 0.95);
      edges.style.setProperty("--glow-a", `${t * 220}deg`);
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ==== 6 · Oyna (Window) ===================================================================================
     `dialog.sheet.sheet-win` ichidagi `.win-dots`: qizil — yopish, sariq — yig‘ish, yashil — kattalashtirish.
     Yig‘ilgan oyna haqiqatan yopiladi (orqa parda va inert holat ketadi), lekin ichidagi yozuvlar joyida qoladi;
     yorlig‘i tokchada (`.win-shelf`, chap pastda) yoki Dock’ning o‘ng chetida (`.dock-shelf`). Yig‘ishda dialog
     `close` hodisasini beradi, lekin unda `data-minimized` bo‘ladi — sahifa uni haqiqiy yopilishdan ajrata oladi. */
  const shrunk = (x, y) => ({ transform: `translate(${x}px, ${y}px) scale(0.12)`, opacity: 0 });
  const centerOf = (r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
  const lastFocus = new WeakMap();
  const parked = new Map();
  const flying = new WeakSet();

  function unfocusDots(dialog) {
    if (!dialog.hasAttribute("tabindex")) dialog.setAttribute("tabindex", "-1");
    const active = document.activeElement;
    if (active && active.closest && active.closest(".win-dots")) dialog.focus({ preventScroll: true });
  }
  function closeWindow(dialog) {
    if (reduce()) return dialog.close();
    dialog.classList.add("is-closing");
    setTimeout(() => {
      dialog.close();
      dialog.classList.remove("is-closing");
    }, 180);
  }
  function zoom(dialog) {
    if (!dialog.open || flying.has(dialog)) return;
    const from = { width: dialog.offsetWidth, height: dialog.offsetHeight };
    const on = dialog.classList.toggle("is-zoomed");
    dialog.querySelectorAll(".win-dot.is-zoom").forEach((b) => {
      b.setAttribute("aria-pressed", String(on));
      b.setAttribute("aria-label", on ? "Asl o‘lchamga qaytarish" : "Kattalashtirish");
      b.title = b.getAttribute("aria-label");
    });
    if (reduce()) return;
    const to = { width: dialog.offsetWidth, height: dialog.offsetHeight };
    const frame = (b) => ({ width: `${b.width}px`, height: `${b.height}px`, maxHeight: "none" });
    dialog.getAnimations().forEach((a) => a.effect && a.effect.getKeyframes().some((k) => k.width) && a.cancel());
    dialog.animate([frame(from), frame(to)], { duration: 420, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
  }
  function shelfNode() {
    if (root.hasAttribute("data-dock")) {
      const inShell = document.querySelector(".app-shell .dock-shelf");
      if (inShell) return inShell;
    }
    const free = [...document.querySelectorAll(".dock-shelf")].find((s) => !s.closest(".app-shell"));
    if (free) return free;
    let shelf = document.querySelector("body > .win-shelf");
    if (!shelf) {
      shelf = document.createElement("div");
      shelf.className = "win-shelf";
      shelf.setAttribute("role", "region");
      shelf.setAttribute("aria-label", "Yig‘ilgan oynalar");
      document.body.append(shelf);
    }
    return shelf;
  }
  const ICON_WINDOW =
    '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 8h.01M10 8h.01M14 8h.01"/></svg>';
  const ICON_X =
    '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
  function titleOf(dialog) {
    const id = dialog.getAttribute("aria-labelledby");
    const el = (id && document.getElementById(id)) || dialog.querySelector("h1, h2, h3");
    return (el && el.textContent.trim()) || "Oyna";
  }
  function makeChip(dialog) {
    const title = titleOf(dialog);
    const chip = document.createElement("div");
    chip.className = "win-chip";
    chip.setAttribute("data-dock-item", "");
    const open = document.createElement("button");
    open.type = "button";
    open.className = "win-chip-open";
    open.setAttribute("aria-label", `«${title}» oynasini ochish`);
    open.title = title;
    open.innerHTML = ICON_WINDOW;
    const label = document.createElement("span");
    label.className = "win-chip-title";
    label.textContent = title;
    open.append(label);
    const close = document.createElement("button");
    close.type = "button";
    close.className = "win-chip-close";
    close.setAttribute("aria-label", `«${title}» oynasini yopish`);
    close.title = "Yopish";
    close.innerHTML = ICON_X;
    open.addEventListener("click", () => restore(dialog));
    close.addEventListener("click", () => {
      chip.remove();
      parked.delete(dialog);
      dialog.removeAttribute("data-minimized");
      dialog.dispatchEvent(new CustomEvent("uzbtrust:close"));
    });
    chip.append(open, close);
    return chip;
  }
  function minimize(dialog, keyboard) {
    if (!dialog.open || flying.has(dialog) || !mq(WIN_MEDIA).matches) return;
    const node = shelfNode();
    const motions = [];
    const done = () => {
      flying.delete(dialog);
      dialog.removeAttribute("data-flying");
      const scrolls = [...dialog.querySelectorAll("*")]
        .filter((el) => el.scrollTop || el.scrollLeft)
        .map((el) => [el, el.scrollTop, el.scrollLeft]);
      dialog.setAttribute("data-minimized", "");
      dialog.close();
      dialog.removeAttribute("data-restored");
      motions.forEach((m) => m.cancel());
      const chip = makeChip(dialog);
      node.append(chip);
      parked.set(dialog, { chip, scrolls, focus: lastFocus.get(dialog) });
      // Sichqonchada fokus yorliqqa o‘tmaydi: Safari dasturiy fokusga ko‘k ramka chizadi.
      if (keyboard) chip.querySelector(".win-chip-open").focus({ preventScroll: true });
      else if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    };
    if (reduce()) return done();
    flying.add(dialog);
    // Uchish paytida shisha xiralashisiz: Safari `transform` paytida xiralash maydonini asl o‘lchamda chizadi.
    dialog.setAttribute("data-flying", "");
    const box = centerOf(dialog.getBoundingClientRect());
    const dock = node.classList.contains("dock-shelf") && node.closest(".dock") ? node.closest(".dock").getBoundingClientRect() : null;
    const end = node.getBoundingClientRect();
    const x = (dock ? dock.right : end.right + (end.width ? 8 : 0) + 80) - box.x;
    const y = (dock ? dock.top + dock.height / 2 : end.bottom - 20) - box.y;
    const timing = { duration: 300, easing: "cubic-bezier(0.5, 0, 0.75, 0)", fill: "forwards" };
    const flight = dialog.animate([{ transform: "none", opacity: 1 }, shrunk(x, y)], timing);
    motions.push(flight);
    try {
      motions.push(dialog.animate([{ opacity: 1 }, { opacity: 0 }], Object.assign({}, timing, { pseudoElement: "::backdrop" })));
    } catch (e) {}
    flight.finished.then(done, () => {
      flying.delete(dialog);
      dialog.removeAttribute("data-flying");
    });
  }
  function restore(dialog) {
    const st = parked.get(dialog);
    if (!st) return;
    const from = st.chip.getBoundingClientRect();
    st.chip.remove();
    parked.delete(dialog);
    dialog.removeAttribute("data-minimized");
    const fly = !reduce();
    // Qaytarilgan oynada (keyingi yopilishgacha) CSS ochilish animatsiyasi o‘chiq: uchish bilan ustma-ust tushmasin.
    if (fly) {
      dialog.setAttribute("data-flying", "");
      dialog.setAttribute("data-restored", "");
    }
    dialog.showModal();
    st.scrolls.forEach(([el, top, left]) => {
      if (!el.isConnected) return;
      el.scrollTop = top;
      el.scrollLeft = left;
    });
    if (st.focus && st.focus.isConnected && dialog.contains(st.focus)) st.focus.focus({ preventScroll: true });
    else unfocusDots(dialog);
    if (!fly) return;
    flying.add(dialog);
    const start = centerOf(from);
    const box = centerOf(dialog.getBoundingClientRect());
    const timing = { duration: 420, easing: "cubic-bezier(0.16, 1, 0.3, 1)" };
    const flight = dialog.animate([shrunk(start.x - box.x, start.y - box.y), { transform: "none", opacity: 1 }], timing);
    try {
      dialog.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: "ease-out", pseudoElement: "::backdrop" });
    } catch (e) {}
    const land = () => {
      flying.delete(dialog);
      dialog.removeAttribute("data-flying");
    };
    flight.finished.then(land, land);
  }
  // Dock rejimi almashsa, yig‘ilgan oynalar yorlig‘i ko‘rinadigan tokchaga ko‘chadi.
  window.addEventListener(DOCK_EVENT, () => parked.forEach((st) => shelfNode().append(st.chip)));

  /* ==== 7 · Dock: kattalashish ===============================================================================
     Sichqoncha ustida ikonka 1,62 baravargacha o‘sadi, yonidagilar masofaga qarab kamroq va suriladi (kosinus egri,
     3,1 ikonka doirasida). Ochiq menyu ustida ikonkalar qimirlamaydi. */
  const MAGNIFY = 1.62;
  const REACH = 3.1;
  const docks = new WeakSet();
  function installDock(dock) {
    if (docks.has(dock)) return;
    docks.add(dock);
    let frame = 0;
    let x = 0;
    const all = () => dock.querySelectorAll("[data-dock-item]");
    const apply = () => {
      frame = 0;
      const tile = parseFloat(getComputedStyle(dock).getPropertyValue("--dock-tile")) || 48;
      const reach = tile * REACH;
      all().forEach((item) => {
        const box = item.getBoundingClientRect();
        const d = Math.abs(x - (box.left + box.width / 2));
        const s = d >= reach ? 1 : 1 + ((MAGNIFY - 1) * (Math.cos((d / reach) * Math.PI) + 1)) / 2;
        item.style.setProperty("--s", s.toFixed(3));
      });
    };
    const rest = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      dock.classList.remove("is-tracking");
      all().forEach((item) => item.style.removeProperty("--s"));
    };
    dock.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" || reduce() || e.target.closest(".menu")) return rest();
      x = e.clientX;
      dock.classList.add("is-tracking");
      if (!frame) frame = requestAnimationFrame(apply);
    });
    dock.addEventListener("pointerleave", rest);
  }

  /* ==== 8 · Umumiy hodisalar ================================================================================= */
  function closeMenus(except) {
    document.querySelectorAll(".menu-wrap[data-menu]").forEach((wrap) => {
      if (wrap === except) return;
      const btn = wrap.querySelector(":scope > [aria-haspopup]");
      const menu = wrap.querySelector(":scope > .menu");
      if (menu && !menu.hidden) {
        menu.hidden = true;
        if (btn) btn.setAttribute("aria-expanded", "false");
      }
    });
  }
  /** Bo‘lim tanlash (`data-view`): chap panel, pastki panel va Dock’dagi bir xil bo‘lim birga tanlanadi. */
  function selectView(view) {
    document.querySelectorAll(".rail-item[data-view], .tabbar-item[data-view], .dock-tile[data-view]").forEach((el) => {
      if (el.dataset.view === view) el.setAttribute("aria-current", "page");
      else el.removeAttribute("aria-current");
    });
    document.dispatchEvent(new CustomEvent("uzbtrust:view", { detail: { view } }));
  }

  function init() {
    installLite();
    installBackdrop();
    scanLiquid();
    document.querySelectorAll(".dock").forEach(installDock);

    let pending = 0;
    new MutationObserver((records) => {
      let toasts = false;
      for (const r of records) {
        if (r.type === "attributes") {
          const el = r.target;
          if (r.attributeName === "open" && el.matches("dialog.sheet-win") && el.open) unfocusDots(el);
          continue;
        }
        r.addedNodes.forEach((n) => {
          if (n instanceof HTMLElement && (n.matches(".toast") || n.querySelector(".toast"))) toasts = true;
        });
        if (toasts) break;
      }
      if (toasts)
        document.querySelectorAll(".toast").forEach((t) => {
          if (t.dataset.glowed) return;
          t.dataset.glowed = "";
          setTimeout(() => glow(t), 200);
        });
      if (!pending)
        pending = requestAnimationFrame(() => {
          pending = 0;
          scanLiquid();
          document.querySelectorAll(".dock").forEach(installDock);
        });
    }).observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      // `class` kuzatilmaydi: o‘zimiz qo‘yadigan sinflar (is-measured, has-mark) cheksiz siklga olib kelardi.
      attributeFilter: ["aria-pressed", "aria-current", "open"],
    });

    document.addEventListener(
      "pointerdown",
      (e) => {
        if (e.button !== 0) return;
        const el = e.target;
        const tab = el.closest && el.closest(".segmented > button");
        const seg = tab && tab.closest(".segmented.is-measured");
        const ind = seg && seg.querySelector(":scope > .segmented-ind");
        if (tab && seg && ind) return tabDrag(seg, ind, e);
        const b = el.closest && el.closest(BUTTONS);
        if (b && !b.disabled) buttonDrag(b, e);
      },
      true,
    );

    document.addEventListener("click", (e) => {
      const el = e.target;
      if (!(el instanceof Element)) return;
      // Jonli ikonka: bosilganda (telefonda ham) harakat qayta boshlanadi.
      const hit = el.closest("button, a, label, [role='button'], [role='menuitem'], [role='tab']");
      if (hit)
        hit.querySelectorAll("svg.lucide, svg[data-icon]").forEach((svg) => {
          svg.classList.remove("icon-play");
          void svg.getBoundingClientRect();
          svg.classList.add("icon-play");
          setTimeout(() => svg.classList.remove("icon-play"), 900);
        });
      // Oyna tugmalari.
      const dot = el.closest(".win-dot");
      const dialog = dot && dot.closest("dialog");
      if (dot && dialog && !dot.disabled) {
        if (dot.classList.contains("is-close")) closeWindow(dialog);
        else if (dot.classList.contains("is-min")) minimize(dialog, e.detail === 0);
        else if (dot.classList.contains("is-zoom")) zoom(dialog);
        return;
      }
      if (e.defaultPrevented) return;
      // Menyu (`.menu-wrap[data-menu]`): tugma ochadi va yopadi, tashqariga bosish yopadi.
      const wrap = el.closest(".menu-wrap[data-menu]");
      const opener = wrap && el.closest(".menu-wrap[data-menu] > [aria-haspopup]");
      if (opener) {
        const menu = wrap.querySelector(":scope > .menu");
        const open = !!menu && menu.hidden;
        closeMenus(wrap);
        if (menu) menu.hidden = !open;
        opener.setAttribute("aria-expanded", String(open));
        return;
      }
      if (!wrap) closeMenus(null);
      // Segmented: bosilgan tugma tanlanadi.
      const segBtn = el.closest(".segmented:not([data-manual]) > button");
      if (segBtn) {
        const seg = segBtn.parentElement;
        seg.querySelectorAll(":scope > button").forEach((b) => b.setAttribute("aria-pressed", String(b === segBtn)));
        // Qiymat: `value` / `data-value`, bo‘lmasa yozuvning o‘zi (son — `seg-count` — kirmaydi).
        const value =
          segBtn.value ||
          segBtn.dataset.value ||
          [...segBtn.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim();
        seg.dispatchEvent(new CustomEvent("change", { bubbles: true, detail: { value, button: segBtn } }));
        return;
      }
      // Bo‘lim: tugma bo‘lsa (havola emas) — tanlanadi.
      const viewBtn = el.closest("button[data-view]:is(.rail-item, .tabbar-item, .dock-tile)");
      if (viewBtn) selectView(viewBtn.dataset.view);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenus(null);
    });
    // Oyna yopilganda yoki qaytarilgandan keyin fokus qayerda edi (qaytarishda shu joyga).
    document.addEventListener("focusin", (e) => {
      const t = e.target;
      const dialog = t instanceof Element && t.closest("dialog.sheet-win");
      if (dialog && !t.closest(".win-dots")) lastFocus.set(dialog, t);
    });
    document.addEventListener(
      "close",
      (e) => {
        const t = e.target;
        if (t instanceof HTMLDialogElement && !t.hasAttribute("data-minimized")) t.removeAttribute("data-restored");
      },
      true,
    );
    // Sarlavha qatorining bo‘sh joyini ikki marta bosish — kattalashtirish (macOS’dagidek).
    document.addEventListener("dblclick", (e) => {
      const t = e.target;
      if (!(t instanceof Element) || !mq(WIN_MEDIA).matches) return;
      const head = t.closest("dialog.sheet-win > .sheet-head");
      if (!head || t.closest("button, a, input, textarea, select, label, [role='menu']")) return;
      zoom(head.parentElement);
    });
    document.querySelectorAll("dialog.sheet-win[open]").forEach(unfocusDots);
  }

  ready(init);

  window.uzbtrustGlass = {
    version: "1.4.0",
    /** Xabar yoki istalgan element chetida bir martalik nur. */
    glow,
    /** Yangi qo‘shilgan segmented, panel va Dock’ni darhol o‘lchash (odatda o‘zi kuzatadi). */
    refresh: () => {
      scanLiquid();
      document.querySelectorAll(".dock").forEach(installDock);
    },
    /** Oynani yig‘ish va qaytarish (dasturdan). */
    minimize: (dialog) => minimize(dialog, false),
    restore,
    /** Bo‘limni tanlash: `data-view` li elementlar birga tanlanadi, `uzbtrust:view` hodisasi. */
    selectView,
    /** Brauzer butun ekrandami (Dock rejimi). */
    dockMode,
  };
})();
