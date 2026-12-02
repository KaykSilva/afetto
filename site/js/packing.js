/* Embalagem (seção 6): desenho técnico explodido que se monta com o scroll.
   Cada peça vai da posição "solta e numerada" à posição final do presente. */
(() => {
  const host = document.querySelector("#pack-art");
  if (!host) return;
  const W = "#8a0338", O = "#f28c58", P = "#f3b8c7", C = "#fff5ed", D = "#5a0224";
  const flower = window.Afetto ? window.Afetto.flowerSVG("rosa", "#e2486b").replace("<svg ", '<svg x="-54" y="-54" width="108" height="108" ') : "";
  const wave = (w, h, y) => `<path d="M0 ${y}C${w * .25} ${y - 22} ${w * .55} ${y + 26} ${w} ${y - 8}V${h}H0Z" fill="${O}"/><path d="M0 ${y + 18}C${w * .3} ${y + 2} ${w * .6} ${y + 40} ${w} ${y + 14}V${h}H0Z" fill="${P}"/>`;
  const gift = (s, c) => `<g fill="none" stroke="${c}" stroke-width="${s * .09}" stroke-linejoin="round"><rect x="${-s * .5}" y="${-s * .2}" width="${s}" height="${s * .62}" rx="${s * .06}"/><path d="M${-s * .58} ${-s * .2}h${s * 1.16}M0 ${-s * .2}v${s * .62}M0 ${-s * .2}c-${s * .3}-${s * .45}-${s * .5}-${s * .05}-${s * .02} 0M0 ${-s * .2}c${s * .3}-${s * .45} ${s * .5}-${s * .05} ${s * .02} 0"/></g>`;

  // Peças vistas de cima (flat lay). Posição final (x, y, giro) e posição explodida; centro como âncora.
  const lid = 'x="-230" y="-155" width="460" height="310" rx="14"';
  const parts = [
    { id: "seda", n: 1, at: [600, 430, -5], from: [610, 470, -12],
      svg: `<g><rect x="-400" y="-250" width="800" height="500" rx="12" fill="${C}" stroke="#f0d7d0" stroke-width="2"/>
        <rect x="-400" y="-250" width="800" height="500" rx="12" fill="url(#pk-giftpat)" opacity=".7"/></g>` },
    { id: "sacola", n: 7, at: [250, 360, -11], from: [300, 215, -20],
      svg: `<g><path d="M-80 -150C-80 -230 -20 -236 -20 -160M80 -150C80 -230 20 -236 20 -160" fill="none" stroke="${O}" stroke-width="10" stroke-linecap="round"/>
        <svg x="-130" y="-165" width="260" height="330" viewBox="0 0 260 330"><rect width="260" height="330" rx="6" fill="${W}"/>${wave(260, 330, 262)}</svg>
        <image href="assets/logo-creme.png" x="-96" y="-70" width="192" height="128"/></g>` },
    { id: "caixa", n: 2, at: [660, 425, 4], from: [660, 720, 10],
      svg: `<g><rect x="-232" y="-150" width="464" height="314" rx="16" fill="${D}" opacity=".35"/>
        <rect ${lid} fill="${C}" stroke="#e8d2c6" stroke-width="3"/>
        <clipPath id="pk-lid"><rect ${lid}/></clipPath>
        <g clip-path="url(#pk-lid)"><path d="M90 160C150 70 190 40 240 20V160Z" fill="${O}"/><path d="M130 160C180 92 210 70 240 62V160Z" fill="${W}"/><path d="M172 160C204 118 222 104 240 100V160Z" fill="${P}"/></g>
        <image href="assets/logo.png" x="-70" y="-28" width="200" height="133"/></g>` },
    { id: "fita", n: 4, at: [660, 425, 4], from: [960, 140, 24],
      svg: `<g><g fill="#a30d49"><rect x="-148" y="-155" width="38" height="310"/><rect x="-230" y="-92" width="460" height="38"/></g>
        <g fill="none" stroke="#7d0636" stroke-width="2" opacity=".35"><path d="M-148 -155v310M-110 -155v310M-230 -92h460M-230 -54h460"/></g>
        <g transform="translate(-129 -73)"><path d="M0 0C-40 -70 -120 -62 -100 -14C-88 14 -30 10 0 0Z" fill="#a30d49"/><path d="M0 0C40 -70 120 -62 100 -14C88 14 30 10 0 0Z" fill="#a30d49"/>
          <path d="M-60 -26c10-8 24-10 40-4M60 -26c-10-8-24-10-40-4" stroke="#d3477a" stroke-width="5" fill="none" stroke-linecap="round"/>
          <path d="M-6 8l-34 80 22-6 8 20 20-88M6 8l40 74-22-2-6 22-18-90" fill="#8e0840"/><circle r="17" fill="#8a0338"/></g></g>` },
    { id: "flor", n: 3, at: [505, 330, -18], from: [1060, 380, 40], svg: `<g transform="scale(1.25)">${flower}</g>` },
    { id: "tag", n: 5, at: [432, 520, 22], from: [1080, 620, -18],
      svg: `<g><path d="M-6 -118C10 -150 40 -160 66 -186" fill="none" stroke="${W}" stroke-width="3"/>
        <path d="M-26 -116h40l26 26v138h-92v-138z" fill="${O}"/><circle cx="0" cy="-96" r="8" fill="${C}"/>
        <text x="0" y="-26" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-style="italic" font-size="22" fill="${C}">para</text>
        <text x="0" y="4" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-style="italic" font-size="22" fill="${C}">você</text></g>` },
    { id: "cartao", n: 6, at: [880, 610, 9], from: [940, 790, 24],
      svg: `<g><rect x="-130" y="-82" width="260" height="164" rx="8" fill="${C}" stroke="#ecd8cc" stroke-width="2"/>
        <rect x="-130" y="-82" width="260" height="16" rx="4" fill="${P}"/>
        <text x="0" y="2" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-style="italic" font-size="30" fill="${W}">Com afeto,</text>
        <path d="M-70 34c20-12 34 8 54-2s34 6 56-4 20 4 30 0" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/></g>` },
    { id: "adesivo", n: 7, at: [250, 222, 0], from: [330, 735, -40],
      svg: `<g><circle r="44" fill="${W}" stroke="${C}" stroke-width="5"/><g transform="translate(0 4)">${gift(44, O)}</g></g>` },
  ];

  const ns = "http://www.w3.org/2000/svg";
  host.innerHTML = `<svg viewBox="30 70 1140 760" xmlns="${ns}" preserveAspectRatio="xMidYMid meet">
    <defs>
      <pattern id="pk-giftpat" width="90" height="90" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">
        <g transform="translate(26 30)">${gift(26, W)}</g><g transform="translate(70 72)">${gift(22, O)}</g></pattern>
      <filter id="pk-shadow" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="14" stdDeviation="14" flood-color="#5a0224" flood-opacity=".22"/></filter>
    </defs>
    <g class="pk-lines"></g>
    <g class="pk-parts">${parts.map((p) => `<g class="pk" data-id="${p.id}" filter="url(#pk-shadow)">${p.svg}</g>`).join("")}</g>
    <g class="pk-tags"></g>
  </svg>`;
  const svg = host.firstElementChild, lines = svg.querySelector(".pk-lines"), tags = svg.querySelector(".pk-tags");
  // Etiqueta numerada de cada peça, ligada por linha tracejada (desenho técnico).
  const shown = new Set();
  parts.forEach((p) => {
    p.el = svg.querySelector(`[data-id="${p.id}"]`);
    if (shown.has(p.n)) return;
    shown.add(p.n);
    const [x, y] = p.from, side = x < 600 ? -1 : 1, lx = x + side * 90, ly = y - 92;
    p.line = document.createElementNS(ns, "path");
    p.line.setAttribute("d", `M${x} ${y}L${lx} ${ly}`);
    p.line.setAttribute("class", "pk-line");
    lines.append(p.line);
    p.tag = document.createElementNS(ns, "g");
    p.tag.setAttribute("class", "pk-tag");
    p.tag.innerHTML = `<circle cx="${lx}" cy="${ly}" r="19"/><text x="${lx}" y="${ly + 7}" text-anchor="middle">${p.n}</text>`;
    tags.append(p.tag);
  });

  const place = (p, t) => {
    const e = t * t * (3 - 2 * t), [x0, y0, r0] = p.from, [x1, y1, r1] = p.at;
    p.el.setAttribute("transform", `translate(${(x0 + (x1 - x0) * e).toFixed(1)} ${(y0 + (y1 - y0) * e).toFixed(1)}) rotate(${(r0 + (r1 - r0) * e).toFixed(1)})`);
  };
  const items = [...document.querySelectorAll(".pack-list li")];
  const order = ["seda", "caixa", "flor", "fita", "tag", "cartao", "sacola", "adesivo"];
  function render(p) {
    order.forEach((id, i) => {
      const part = parts.find((q) => q.id === id), a = 0.08 + i * 0.085, t = Math.max(0, Math.min(1, (p - a) / 0.22));
      place(part, t);
      if (part.line) { part.line.style.opacity = String(1 - Math.min(1, t * 2.5)); part.tag.style.opacity = String(1 - Math.min(1, t * 2.5)); }
    });
    // A lista acompanha: o item da peça que está chegando acende.
    const k = Math.min(items.length - 1, Math.floor(Math.max(0, p - 0.08) / 0.12));
    items.forEach((li, i) => li.classList.toggle("on", i <= k && p > 0.06));
  }

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches || !window.gsap || !window.ScrollTrigger;
  if (still) { render(1); items.forEach((li) => li.classList.add("on")); return; }
  document.documentElement.classList.add("pack-live");
  render(0);
  const st = { p: 0 };
  gsap.to(st, { p: 1, ease: "none", onUpdate: () => render(st.p),
    scrollTrigger: { trigger: ".pack-track", start: "top top", end: "bottom bottom", scrub: 0.8 } });
})();
