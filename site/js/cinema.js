/* Cenas com scroll. Se GSAP ou Lenis faltarem, o site continua estático e completo. */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !window.gsap || !window.ScrollTrigger) { root.classList.remove("intro"); return; }

  const { setBloom, bake } = window.Afetto;
  gsap.registerPlugin(ScrollTrigger);
  root.classList.add("cine");
  if (!location.hash) { history.scrollRestoration = "manual"; scrollTo(0, 0); }

  /* Scroll suave */
  let lenis;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, anchors: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    lenis.stop();
  }

  /* Hero: abre até a metade na entrada; o scroll termina de abrir */
  const hero = document.querySelector("#hero-art svg");
  const bloom = { load: 0, scroll: 0 };
  const paint = () => setBloom(hero, bloom.load * (0.62 + 0.38 * bloom.scroll));
  bake(hero);
  paint();

  const mm = gsap.matchMedia();
  mm.add({ wide: "(min-width: 861px)", small: "(max-width: 860px)" }, (ctx) => {
    const { wide } = ctx.conditions;

    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: wide
        ? { trigger: ".hero", start: "top top", end: "+=110%", pin: true, scrub: 0.6 }
        : { trigger: ".hero", start: "top top", end: "+=45%", scrub: 0.6 },
    });
    tl.to(bloom, { scroll: 1, duration: 1, onUpdate: paint }, 0);
    if (wide) tl.to(".hero .wrap > div:first-child", { autoAlpha: 0, y: -60, duration: 0.35 }, 0.75);

    /* Creme -> vinho */
    gsap.fromTo(".backdrop", { opacity: 0 }, {
      opacity: 1, ease: "none",
      scrollTrigger: { trigger: "#monte", start: "top 85%", end: "top 45%", scrub: true },
    });

    /* Feito à mão */
    const disposeCraft = window.AfettoBox && window.AfettoBox.setupSection
      ? window.AfettoBox.setupSection(document.querySelector(".craft"), { wide }) : null;

    /* Vinho -> creme */
    gsap.fromTo(".backdrop", { opacity: 1 }, {
      opacity: 0, ease: "none", immediateRender: false,
      scrollTrigger: { trigger: ".craft", start: "top 8%", end: "top top", scrub: true },
    });
    return () => { if (disposeCraft) disposeCraft(); };
  });

  const later = []; // trabalho pesado que espera a abertura
  /* Cards desabrocham ao entrar */
  document.querySelectorAll(".card").forEach((card) => {
    const svg = card.querySelector("svg"), s = { p: 0 };
    later.push(() => bake(svg));
    setBloom(svg, 0);
    gsap.to(s, { p: 1, duration: 1.8, ease: "power1.out", onUpdate: () => setBloom(svg, s.p),
      scrollTrigger: { trigger: card, start: "top 80%", once: true } });
  });

  /* Pausa o balanço do que está fora da tela */
  const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("offscreen", !e.isIntersecting)));
  document.querySelectorAll(".stage, .card, .preview, .bouquet-bg").forEach((el) => io.observe(el));

  /* Preloader: o laço se desenha, vira o logo e voa para o menu */
  const mark = document.querySelector("#loader .mark");
  const finish = () => {
    root.classList.remove("intro");
    gsap.set(".nav .logo img", { clearProps: "opacity" });
    if (lenis) { lenis.start(); gsap.ticker.lagSmoothing(0); }
    later.forEach((f, i) => setTimeout(f, 60 * i));
    ScrollTrigger.refresh();
  };
  const grow = () => gsap.to(bloom, { load: 1, duration: 2.4, ease: "power2.out", onUpdate: paint });
  if (!root.classList.contains("intro")) { finish(); grow(); }
  else {
    const navLogo = document.querySelector(".nav .logo img"), logo = document.querySelector("#loader img");
    gsap.set(navLogo, { opacity: 0 });
    const fly = () => {
      if (!root.classList.contains("intro")) { finish(); grow(); return; } // o limite de segurança já agiu
      const a = mark.getBoundingClientRect(), b = navLogo.getBoundingClientRect();
      gsap.timeline({ onComplete: finish })
        .to(mark, { x: b.left + b.width / 2 - a.left - a.width / 2, y: b.top + b.height / 2 - a.top - a.height / 2,
          scale: b.width / a.width, duration: 0.7, ease: "power3.inOut" })
        .to("#loader", { backgroundColor: "rgba(255,245,237,0)", duration: 0.5 }, 0.15)
        .add(grow, 0.2);
    };
    const anim = logo.getAnimations()[0];
    (anim ? anim.finished.catch(() => {}) : Promise.resolve()).then(() => setTimeout(fly, 450));
  }
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  addEventListener("load", () => ScrollTrigger.refresh());
})();
