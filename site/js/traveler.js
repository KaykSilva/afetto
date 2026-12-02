/* Flor viajante: posição é função pura do scroll. Anda pelas margens e só cruza a tela
   presa ao vão entre duas seções; entra na caixa 3D e renasce do laço. */
(() => {
  const A = window.Afetto, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !A || !window.gsap || !window.ScrollTrigger) return;
  const P = A.PALETTE, $ = (s) => document.querySelector(s);
  const clamp = (v) => Math.max(0, Math.min(1, v)), ss = (t) => (t = clamp(t)) * t * (3 - 2 * t);
  const mix = (a, b, t) => a + (b - a) * t;

  const el = document.createElement("div");
  el.className = "traveler";
  el.setAttribute("aria-hidden", "true");
  document.body.append(el);

  /* Uma flor por trecho */
  const LOOK = { sol: ["girassol", P.amarelo], colecao: ["rosa", "#e2486b"], monte: ["margarida", P.rosa], ocasioes: ["tulipa", P.laranja], marca: ["margarida", P.laranja] };
  const layers = {};
  function make(name, type, color) {
    const d = document.createElement("div");
    d.innerHTML = A.flowerSVG(type, color);
    if (layers[name]) layers[name].d.replaceWith(d); else el.append(d);
    const svg = d.firstElementChild;
    layers[name] = { d, petals: [...svg.querySelectorAll(".petal")].map((q) => ({ q, a: +q.dataset.a })), last: -1 };
    (function wait() { document.documentElement.classList.contains("intro") ? setTimeout(wait, 200) : setTimeout(() => A.bake(svg), 400); })();
  }
  for (const k in LOOK) make(k, ...LOOK[k]);

  /* No construtor, a flor veste a escolha da pessoa */
  let pick = P.rosa;
  $("#monte").addEventListener("click", (e) => {
    const sw = e.target.closest("#ctl-colors .sw"), chip = e.target.closest("[data-type]");
    if (!sw && !chip) return;
    if (sw) pick = sw.dataset.v;
    const t = $("#ctl-type [aria-pressed=true]")?.dataset.type;
    make("monte", !t || t === "misto" ? "margarida" : t, pick);
    key = "";
  });

  let W, H, size, M = null;
  const top = (s) => $(s).getBoundingClientRect().top + scrollY;
  const inCraft = (t) => t.trigger && t.trigger.matches && t.trigger.matches(".craft");
  function measure() {
    W = document.documentElement.clientWidth; H = innerHeight;
    const gutter = (W - Math.min(1180, W * 0.92)) / 2, narrow = W <= 860;
    size = narrow ? 64 : Math.max(34, Math.min(104, gutter * 0.86));
    const L = narrow ? -size : gutter / 2, R = W - L;
    const all = ScrollTrigger.getAll();
    const h = all.find((t) => t.trigger?.matches?.(".hero")), c = all.find(inCraft);
    const ocas = top("#ocasioes");
    M = { L, R, narrow, gutter,
      hero: h ? [h.start, h.end] : [0, H * 0.45],
      g1: top("#colecao") + 64, g2: top("#monte"),
      craft: c ? [c.start, c.end] : [ocas, ocas],
      g3: narrow ? (c ? c.start : ocas) + 4 : (c ? c.start : ocas) - 20,
      ocas, brand: top(".brand"), contato: top("#contato") };
    M.max = document.documentElement.scrollHeight - H;
    key = "";
  }

  const IN = 0.9, OUT = 0.16; // faixa da tela em que o vão é atravessado
  const gapAt = (g, s) => (g - IN * H <= s && s <= g - OUT * H ? (s - (g - IN * H)) / ((IN - OUT) * H) : -1);
  // Na margem, desce de OUT até IN enquanto a pessoa rola.
  const rail = (x, s, s0, s1) => {
    const t = clamp((s - s0) / Math.max(1, s1 - s0));
    return { x: x + Math.sin(s / 170) * Math.max(0, (M.gutter - size) / 2) * 0.8, y: mix(OUT, IN, t) * H, rot: Math.sin(s / 220) * 16 };
  };
  const cross = (a, b, g, t, s) => ({ z: 4, x: mix(a, b, ss(t)), y: g - s, rot: (b > a ? 1 : -1) * 360 * ss(t), bloom: 1 - 0.4 * Math.sin(Math.PI * t) });

  function where(s) {
    const { L, R } = M, [h0, h1] = M.hero, [c0, c1] = M.craft;
    let t;
    /* Hero: brota do girassol do buquê e decola */
    if (s < h1) {
      const heads = document.querySelectorAll("#hero-art .head");
      const b = heads[heads.length - 1].getBoundingClientRect(), p = clamp((s - h0) / (h1 - h0));
      const fly = ss((p - 0.55) / 0.45), grow = ss((p - 0.35) / 0.2);
      return { look: "sol", x: mix(b.left + b.width / 2, R, fly), y: mix(b.top + b.height / 2, M.narrow ? b.top + b.height / 2 : OUT * H, fly) - Math.sin(Math.PI * fly) * (M.narrow ? 0 : 40), rot: fly * 180, scale: grow, alpha: grow, bloom: 0.2 + 0.8 * grow, z: 1 };
    }
    /* Coleção */
    if (s < M.g1 - IN * H) return { look: "sol", ...rail(R, s, h1, M.g1 - IN * H) };
    if ((t = gapAt(M.g1, s)) >= 0) return { look: t < 0.5 ? "sol" : "colecao", ...cross(R, L, M.g1, t, s) };
    if (s < M.g2 - IN * H) return { look: "colecao", ...rail(L, s, M.g1 - OUT * H, M.g2 - IN * H) };
    if ((t = gapAt(M.g2, s)) >= 0) return { look: t < 0.5 ? "colecao" : "monte", ...cross(L, R, M.g2, t, s) };
    /* Construtor */
    if (s < M.g3 - IN * H) return { look: "monte", ...rail(R, s, M.g2 - OUT * H, M.g3 - IN * H) };
    if ((t = gapAt(M.g3, s)) >= 0) return { look: t < 0.5 ? "monte" : "sol", ...cross(R, L, M.g3, t, s), z: 4 };
    /* Caixa */
    const panel = $(".craft-scene").getBoundingClientRect();
    const corner = { x: panel.left + Math.max(size * 0.75, M.narrow ? 0 : M.gutter * 0.6), y: panel.top + 84 + size * 0.7 };
    const scene = window.AfettoBox && window.AfettoBox.scene, stage = scene && scene.stage();
    const at = (x, y, z) => { const q = stage.project(x, y, z); return { x: panel.left + q.x * panel.width, y: Math.max(panel.top + size * 0.5, panel.top + q.y * panel.height) }; };
    if (s < c0) {
      const k = ss((s - (M.g3 - OUT * H)) / Math.max(1, c0 - (M.g3 - OUT * H)));
      return { look: "sol", x: mix(L, corner.x, k), y: mix(OUT * H, corner.y, k), rot: 0, z: 4 };
    }
    if (s <= c1) {
      if (!stage) return { look: "sol", ...corner, rot: 0, z: 4 };
      const p = scene.progress();
      if (p < 0.585) { // espera no canto, vai até a boca da caixa
        const k = ss((p - 0.5) / 0.085), a = at(0, 3.6, 0);
        return { look: "sol", x: mix(corner.x, a.x, k), y: mix(corner.y, a.y, k) - Math.sin(Math.PI * k) * 10, rot: k * 360, z: 4 };
      }
      if (p < 0.9) { // passa o bastão para o girassol 3D, que cai no mesmo lugar
        const k = clamp((p - 0.585) / 0.02), a = at(0, mix(3.6, 2.6, k), 0);
        return { look: "sol", ...a, rot: 0, scale: 1 - 0.3 * k, alpha: 1 - k, z: 4 };
      }
      const k = ss((p - 0.96) / 0.04), a = at(-1, 1.5, -0.7); // renasce do laço
      return { look: "ocasioes", x: mix(a.x, corner.x, k), y: mix(a.y, corner.y, k), rot: -360 * (1 - k), scale: k, alpha: clamp(k * 4), bloom: k, z: 4 };
    }
    /* Ocasiões, embalagem, contato */
    const g5 = M.brand, s5 = g5 - IN * H;
    if (s < s5) {
      const off = c1 + 0.45 * H, k = ss((s - c1) / Math.max(1, Math.min(off, s5) - c1));
      const r = rail(L, s, c1, s5);
      return { look: "ocasioes", x: mix(corner.x, r.x, k), y: mix(corner.y, r.y, k), rot: r.rot * k, z: 4 };
    }
    if ((t = gapAt(g5, s)) >= 0) return { look: t < 0.5 ? "ocasioes" : "marca", ...cross(L, R, g5, t, s) };
    /* Pouso: presa ao respiro acima de "Encomendas" */
    const g6 = M.contato + 60, s6 = g6 - IN * H;
    if (s < s6) return { look: "marca", ...rail(R, s, g5 - OUT * H, s6) };
    const end = Math.min(M.max, g6 - 0.3 * H), k = clamp((s - s6) / Math.max(1, end - s6));
    const c = cross(R, W / 2, g6, k, s);
    return { look: k < 0.5 ? "marca" : "sol", ...c, rot: -360 * ss(k) };
  }

  let key = "", cur = null, a = 0;
  function tick() {
    if (!M) return;
    const scene = window.AfettoBox && window.AfettoBox.scene, s = scrollY;
    const intro = document.documentElement.classList.contains("intro");
    const k = [s.toFixed(1), scene ? scene.progress().toFixed(4) : 0, intro, $("#hero-art").style.cssText.length].join();
    const still = k === key;
    if (still && Math.abs((cur ? cur.want : 0) - a) < 0.005) return;
    key = k;
    const f = where(s), sc = (f.scale ?? 1), want = intro ? 0 : (f.alpha ?? 1);
    // Só a opacidade tem memória: evita piscar em saltos de página.
    a = Math.abs(want - a) < 0.01 ? want : a + (want - a) * 0.35;
    cur = { ...f, want };
    const base = size, hidden = a < 0.01;
    el.style.visibility = hidden ? "hidden" : "visible";
    el.style.opacity = a;
    el.style.width = el.style.height = base + "px";
    el.style.zIndex = f.z || 1;
    el.style.transform = `translate3d(${(f.x - base / 2).toFixed(1)}px,${(f.y - base / 2).toFixed(1)}px,0) rotate(${(f.rot || 0).toFixed(1)}deg) scale(${Math.max(0.01, sc).toFixed(3)})`;
    for (const n in layers) layers[n].d.style.visibility = n === f.look ? "" : "hidden";
    const L = layers[f.look], b = Math.round((f.bloom ?? 1) * 60) / 60;
    if (L.last !== b) {
      L.last = b;
      L.petals.forEach(({ q, a }) => q.setAttribute("transform", `rotate(${(a * (0.12 + 0.88 * b)).toFixed(1)}) scale(${(0.45 + 0.55 * b).toFixed(3)})`));
    }
  }
  ScrollTrigger.addEventListener("refresh", measure);
  addEventListener("load", measure);
  let timer, lastH = 0;
  new ResizeObserver(() => {
    const h = document.documentElement.scrollHeight;
    if (Math.abs(h - lastH) < 4) return;
    lastH = h; clearTimeout(timer); timer = setTimeout(() => { measure(); }, 120);
  }).observe($("main"));
  measure();
  gsap.ticker.add(tick);
  window.AfettoTraveler = { where, get size() { return size; } };
})();
