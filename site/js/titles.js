/* Títulos com máscara: cada linha sobe de dentro do próprio recorte, presa ao scroll.
   Substitui o "aparece e sobe" dos cabeçalhos. Movimento reduzido: tudo parado e legível. */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !window.gsap || !window.ScrollTrigger || !window.SplitText) return;
  gsap.registerPlugin(ScrollTrigger, SplitText);
  document.documentElement.classList.add("titles");
  const heads = document.querySelectorAll(".sec-head h2, .craft h2, .contact h2");
  heads.forEach((h2) => {
    const head = h2.closest(".sec-head");
    let extras = [];
    if (head) {
      head.classList.remove("reveal", "in"); // a entrada passa a ser só esta
      extras = [...head.children].filter((el) => el !== h2);
    }
    SplitText.create(h2, {
      type: "lines", mask: "lines", linesClass: "t-line", autoSplit: true, aria: "auto",
      onSplit(self) {
        const tl = gsap.timeline({ scrollTrigger: { trigger: h2, start: "top 92%", end: "top 58%", scrub: 0.8 } });
        tl.from(self.lines, { yPercent: 105, ease: "power3.out", stagger: 0.18, duration: 1 }, 0);
        if (extras.length) tl.from(extras, { y: 24, autoAlpha: 0, ease: "power2.out", stagger: 0.12, duration: 0.8 }, 0.25);
        return tl; // o SplitText desfaz e refaz quando as fontes trocam a quebra de linha
      },
    });
  });
})();
