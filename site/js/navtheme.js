/* Menu que troca de cor com a seção que está embaixo dele (9). */
(() => {
  const nav = document.querySelector(".nav");
  if (!nav) return;
  const img = nav.querySelector(".logo img"), light = img.getAttribute("src"), dark = "assets/logo-creme.png";
  new Image().src = dark;
  let on = null;
  function check() {
    const y = nav.getBoundingClientRect().bottom + 2;
    // A virada em espiral pinta creme por cima do vinho: ela manda enquanto cobre o topo.
    const sp = document.documentElement.dataset.spiralTop;
    let isDark = false;
    for (const el of document.querySelectorAll(".builder, .contact, footer")) {
      const r = el.getBoundingClientRect();
      if (r.top <= y && r.bottom > y) { isDark = true; break; }
    }
    if (sp !== undefined && +sp < y) isDark = false;
    if (isDark === on) return;
    on = isDark;
    nav.classList.toggle("on-dark", isDark);
    img.src = isDark ? dark : light;
  }
  (window.gsap ? (f) => gsap.ticker.add(f) : (f) => addEventListener("scroll", f, { passive: true }))(check);
  check();
})();
