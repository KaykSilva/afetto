(() => {
/* Gerador de flores de fio de cachimbo (chenille) em SVG.
   Textura felpuda = traço base + traços tracejados mais claros/escuros por cima + ruído (filtro #fuzz). */

const PALETTE = {
  vinho: "#8a0338", laranja: "#f28c58", rosa: "#f3b8c7",
  creme: "#fff5ed", amarelo: "#f7c948", roxo: "#8e5ba8", vermelho: "#d1213f",
};
const LEAF = "#5f7c4b";

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c) => Math.round(amt > 0 ? c + (255 - c) * amt : c * (1 + amt));
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
  return `#${[r, g, b].map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, "0")).join("")}`;
}

// Traço felpudo: base + camada de "pelinhos" clara + camada escura.
function fuzzy(d, color, w = 7, fill = "none", extra = "") {
  const common = `d="${d}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${extra}`;
  const f = fill === "none" ? "" : `<path d="${d}" fill="${fill}" fill-opacity=".55" stroke="none" ${extra}/>`;
  return (
    f +
    `<path ${common} stroke="${color}" stroke-width="${w}"/>` +
    `<path ${common} stroke="${shade(color, 0.22)}" stroke-width="${w + 5}" stroke-dasharray="1.5 4.2" style="stroke-linecap:butt" opacity=".55"/>` +
    `<path ${common} stroke="${shade(color, -0.2)}" stroke-width="${w + 3}" stroke-dasharray="1.2 6.4" stroke-dashoffset="3" style="stroke-linecap:butt" opacity=".6"/>`
  );
}

function pom(cx, cy, r, color) {
  const ring = (rr, w, dash, c, off = 0) =>
    `<circle cx="${cx}" cy="${cy}" r="${rr}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash}" stroke-dashoffset="${off}" stroke-linecap="round"/>`;
  return (
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}"/>` +
    ring(r * 0.88, 6, "0.1 3.3", shade(color, 0.4)) +
    ring(r * 0.55, 6, "0.1 3.9", shade(color, -0.3), 1.5) +
    ring(r * 0.22, 6, "0.1 3.4", shade(color, 0.35))
  );
}

const loop = (R, w, deg) =>
  `M0 0C${-w} ${-R * 0.35} ${-w * 0.9} ${-R} 0 ${-R}C${w * 0.9} ${-R} ${w} ${-R * 0.35} 0 0` + (deg ? "" : "");

// Pétala com ângulo guardado, para abrir e fechar por script.
const petal = (a, inner) => {
  const n = ((a + 180) % 360 + 360) % 360 - 180;
  return `<g class="petal" data-a="${n.toFixed(1)}" transform="rotate(${n.toFixed(1)})">${inner}</g>`;
};

// p: 0 = semente, 1 = buquê aberto. Cada haste cresce, depois o botão abre em leque.
function setBloom(svg, p) {
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const out = (t) => 1 - Math.pow(1 - t, 3);
  const stems = svg._stems || (svg._stems = [...svg.querySelectorAll(".bloom")].map((el) => ({
    el, by: +el.dataset.by, petals: [...el.querySelectorAll(".petal")].map((q) => ({ q, a: +q.dataset.a })),
  })));
  const n = stems.length;
  stems.forEach(({ el, by, petals }, i) => {
    const l = clamp((p - (n > 1 ? i / (n - 1) : 0) * 0.35) / 0.65);
    const L = Math.round(l * 120);
    if (svg._last && svg._last[i] === L) return;
    (svg._last || (svg._last = []))[i] = L;
    const g = 0.15 + 0.85 * out(clamp(l / 0.55));
    el.setAttribute("transform", `translate(200 ${by}) scale(${g.toFixed(3)}) translate(-200 ${-by})`);
    el.style.opacity = clamp(l * 8);
    petals.forEach(({ q, a }, j) => {
      const t = out(clamp((l - 0.25 - 0.2 * (j / petals.length)) / 0.55));
      q.setAttribute("transform", `rotate(${(a * (0.1 + 0.9 * t)).toFixed(1)}) scale(${(0.3 + 0.7 * t).toFixed(3)})`);
    });
  });
}

// Assa pétalas, hastes e embrulho em imagens, já com a textura: animar bitmap é bem mais barato.
const cache = new Map();
function raster(markup, [x, y, w, h], k) {
  const key = markup + k;
  if (!cache.has(key)) cache.set(key, new Promise((ok, err) => {
    const filter = document.getElementById("fuzz").outerHTML;
    const src = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${Math.ceil(w * k)}" height="${Math.ceil(h * k)}"><defs>${filter}</defs><g filter="url(#fuzz)">${markup}</g></svg>`;
    const im = new Image();
    im.onload = () => {
      try {
        const c = document.createElement("canvas");
        c.width = im.width; c.height = im.height;
        c.getContext("2d").drawImage(im, 0, 0);
        ok(c.toDataURL());
      } catch (e) { err(e); }
    };
    im.onerror = err;
    im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(src);
  }));
  return cache.get(key);
}
async function bake(svg) {
  try {
    const jobs = [...svg.querySelectorAll(".petal, .stalk, .wrapart")].map(async (el) => {
      const b = el.getBBox(), m = 10;
      if (!b.width || !b.height) throw new Error("elemento sem tamanho"); // escondido: mantém o vetor
      const box = [b.x - m, b.y - m, b.width + 2 * m, b.height + 2 * m].map(Math.round);
      return [el, box, await raster(el.innerHTML, box, el.matches(".petal") ? 3 : 2.5)];
    });
    (await Promise.all(jobs)).forEach(([el, [x, y, w, h], url]) => {
      el.innerHTML = `<image href="${url}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`;
    });
    svg.querySelector("g[filter]").removeAttribute("filter");
  } catch (e) { /* mantém o vetor */ }
}

function loops(count, R, w, color, start = 0, sw = 7) {
  let out = "";
  for (let i = 0; i < count; i++) {
    const a = start + (360 / count) * i;
    out += petal(a, fuzzy(loop(R, w), color, sw, color));
  }
  return out;
}

const HEADS = {
  margarida: (c) => loops(10, 40, 12, c, 0, 6) + pom(0, 0, 11, c === PALETTE.amarelo ? "#c9791b" : PALETTE.amarelo),
  rosa: (c) =>
    loops(6, 38, 17, c, 0, 7) +
    loops(5, 27, 13, shade(c, -0.12), 20, 7) +
    loops(4, 16, 9, shade(c, -0.25), 45, 6) +
    pom(0, 0, 5, shade(c, -0.35)),
  tulipa: (c) =>
    `<g transform="translate(0 6)">` +
    petal(-24, fuzzy(loop(52, 17), shade(c, -0.15), 7, c)) +
    petal(24, fuzzy(loop(52, 17), shade(c, -0.15), 7, c)) +
    petal(0, fuzzy(loop(58, 19), c, 8, c)) +
    `</g>`,
  girassol: (c) =>
    loops(16, 48, 9, c === PALETTE.amarelo ? c : PALETTE.amarelo, 0, 6) +
    loops(14, 40, 8, shade(PALETTE.amarelo, -0.12), 12, 6) +
    pom(0, 0, 19, "#6b3a1d"),
};

/**
 * Monta um buquê em SVG.
 * items: [{type, color}], opts: {ribbon, wrap(bool), seed}
 */
function bouquetSVG(items, opts = {}) {
  const { ribbon = PALETTE.laranja, wrap = true } = opts;
  const n = items.length;
  const baseY = wrap ? 330 : 450;
  const order = items
    .map((it, i) => {
      const t = n === 1 ? 0.5 : i / (n - 1);
      const theta = (t - 0.5) * (wrap ? 104 : 0) * (1 + (n < 4 ? -0.3 : 0));
      const radius = wrap ? 200 - Math.abs(t - 0.5) * 60 + (i % 2 ? -20 : 8) : 280;
      return { it, i, t, theta, radius };
    })
    .sort((a, b) => Math.abs(b.t - 0.5) - Math.abs(a.t - 0.5));

  const parts = order.map(({ it, i, theta, radius, t }) => {
    const rad = (theta * Math.PI) / 180;
    const hx = 200 + Math.sin(rad) * radius;
    const hy = baseY - Math.cos(rad) * radius;
    const mx = 200 + Math.sin(rad) * radius * 0.35 + (wrap ? 0 : 14);
    const my = baseY - Math.cos(rad) * radius * 0.55;
    const stem = `M200 ${baseY}Q${mx.toFixed(1)} ${my.toFixed(1)} ${hx.toFixed(1)} ${hy.toFixed(1)}`;
    const lx = (200 + hx) / 2, ly = (baseY + hy) / 2 + 20, dir = theta >= 0 ? 1 : -1;
    const leaf = `<g transform="translate(${lx.toFixed(1)} ${ly.toFixed(1)}) rotate(${dir * 55}) scale(${dir} 1)">${fuzzy(loop(34, 11), LEAF, 6, LEAF)}</g>`;
    const k = (theta / 40 + (i % 3) * 0.15 + 0.6).toFixed(2);
    const color = it.color;
    return (
      `<g class="bloom" data-by="${baseY}"><g class="stem-g" style="--d:${(-i * 0.7).toFixed(1)}s;--k:${k};--by:${baseY}px">` +
      `<g class="stalk">${fuzzy(stem, LEAF, 6)}${leaf}</g>` +
      `<g transform="translate(${hx.toFixed(1)} ${hy.toFixed(1)}) rotate(${(theta * 0.4).toFixed(1)}) scale(${wrap ? 1.3 : 1.5})"><g class="head">${HEADS[it.type](color)}</g></g>` +
      `</g></g>`
    );
  });

  const wrapSvg = wrap
    ? `<path d="M108 258Q200 292 292 258L226 452Q200 462 174 452Z" fill="${PALETTE.rosa}" stroke="${PALETTE.vinho}" stroke-width="3.5" stroke-linejoin="round"/>
       <path d="M108 258Q200 292 292 258L272 318Q200 346 128 318Z" fill="${PALETTE.creme}" stroke="${PALETTE.vinho}" stroke-width="3.5" stroke-linejoin="round"/>
       <path d="M150 380Q200 400 250 380" fill="none" stroke="${PALETTE.vinho}" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round" opacity=".5"/>
       <g>${fuzzy("M200 340C138 292 112 352 194 346", ribbon, 7, ribbon)}${fuzzy("M200 340C262 292 288 352 206 346", ribbon, 7, ribbon)}
       ${fuzzy("M198 348C176 384 164 400 152 420", ribbon, 7)}${fuzzy("M202 348C224 384 236 400 248 420", ribbon, 7)}${pom(200, 342, 11, ribbon)}</g>`
    : "";

  return `<svg viewBox="0 0 400 470" role="img" aria-label="Buquê de flores de fio de cachimbo" xmlns="http://www.w3.org/2000/svg">
    <g filter="url(#fuzz)">${parts.join("")}<g class="wrapart">${wrapSvg}</g></g></svg>`;
}

// Uma flor solta, vista de frente, com duas folhas.
function flowerSVG(type, color) {
  const leaf = (r) => `<g transform="rotate(${r}) translate(0 -18)">${fuzzy(loop(46, 13), LEAF, 6, LEAF)}</g>`;
  const dy = type === "tulipa" ? 26 : 0;
  return `<svg viewBox="-72 -72 144 144" xmlns="http://www.w3.org/2000/svg"><g filter="url(#fuzz)"><g transform="translate(0 ${dy})"><g class="stalk">${leaf(128)}${leaf(-128)}</g>${HEADS[type](color)}</g></g></svg>`;
}

// Filtro de ruído compartilhado (injetado uma única vez).
function injectFilters() {
  if (document.getElementById("fuzz")) return;
  document.body.insertAdjacentHTML(
    "afterbegin",
    `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
      <filter id="fuzz" x="-60%" y="-30%" width="220%" height="160%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="n"/>
        <feDisplacementMap in="SourceGraphic" in2="n" scale="2.6"/>
      </filter></defs></svg>`
  );
}

window.Afetto = { bouquetSVG, flowerSVG, injectFilters, setBloom, bake, PALETTE };

})();
