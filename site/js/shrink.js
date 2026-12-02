/* Hero que encolhe (4): ao sair do hero, o buquê voa e vira o card "Buquê Afeto".
   Posição é função pura do scroll; as duas pontas são medidas ao vivo. */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !window.gsap || !window.ScrollTrigger) return;
  const heroArt = document.querySelector("#hero-art"), card = document.querySelector("#cards .card");
  if (!heroArt || !card) return;
  const cardArt = card.querySelector(".art"), heroSvg = heroArt.querySelector("svg"), blob = document.querySelector(".hero .blob");
  const fly = document.createElement("div");
  fly.className = "hero-fly";
  fly.setAttribute("aria-hidden", "true");
  document.body.append(fly);
  let ready = false, h1 = 0, end = 1;

  // O card recebe o buquê já aberto: desliga o desabrochar próprio dele.
  ScrollTrigger.getAll().filter((t) => t.trigger === card).forEach((t) => t.kill(true));
  window.Afetto.setBloom(card.querySelector("svg"), 1);

  function measure() {
    const h = ScrollTrigger.getAll().find((t) => t.trigger === document.querySelector(".hero"));
    h1 = h ? h.end : 0;
    const r = cardArt.getBoundingClientRect();
    end = Math.max(h1 + 200, r.top + scrollY + r.height / 2 - innerHeight * 0.5);
  }
  ScrollTrigger.addEventListener("refresh", measure);
  measure();

  let last = "";
  gsap.ticker.add(() => {
    if (document.documentElement.classList.contains("intro")) return;
    const s = scrollY, t = Math.max(0, Math.min(1, (s - h1) / (end - h1)));
    const key = t.toFixed(4) + "|" + Math.round(s);
    if (key === last) return;
    last = key;
    const active = t > 0 && t < 1;
    if (active && !ready) { fly.append(heroSvg.cloneNode(true)); ready = true; }
    heroArt.style.visibility = t > 0 ? "hidden" : "";
    cardArt.style.visibility = t < 1 ? "hidden" : "";
    if (blob) blob.style.opacity = String(Math.max(0, 1 - t * 3) * 0.8 || "");
    fly.style.visibility = active ? "visible" : "hidden";
    if (!active) return;
    const a = heroArt.getBoundingClientRect(), b = cardArt.getBoundingClientRect();
    const e = t * t * (3 - 2 * t), arc = Math.sin(Math.PI * t);
    const x = a.left + (b.left - a.left) * e, y = a.top + (b.top - a.top) * e - arc * innerHeight * 0.08;
    const w = a.width + (b.width - a.width) * e;
    fly.style.width = a.width + "px"; fly.style.height = a.height + "px";
    fly.style.transform = `translate3d(${x}px,${y}px,0) scale(${w / a.width}) rotate(${-7 * arc}deg)`;
  });
})();
