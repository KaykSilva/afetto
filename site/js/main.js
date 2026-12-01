(() => {
const { bouquetSVG, injectFilters, PALETTE: P } = window.Afetto;

injectFilters();
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const WHATSAPP = "5598999990000"; // TROCAR pelo número real da loja

/* ---------- Hero ---------- */
const heroItems = [
  { type: "tulipa", color: P.laranja }, { type: "margarida", color: P.rosa },
  { type: "rosa", color: P.vinho }, { type: "girassol", color: P.amarelo },
  { type: "rosa", color: P.rosa }, { type: "margarida", color: P.creme },
  { type: "tulipa", color: P.vinho },
];
$("#hero-art").innerHTML = bouquetSVG(heroItems);

/* ---------- Coleção ---------- */
const collection = [
  { tag: "Mais amado", title: "Buquê Afeto", desc: "Sete flores em vinho, laranja e rosa — a assinatura da casa.", tint: "#fbe3ea", items: heroItems },
  { tag: "Delicado", title: "Mini Margaridas", desc: "Pequeno, leve e cheio de carinho. Perfeito para um ‘pensei em você’.", tint: "#fde6d4", items: [P.rosa, P.creme, P.laranja, P.creme, P.rosa].map((c) => ({ type: "margarida", color: c })) },
  { tag: "Clássico", title: "Rosas Vinho", desc: "Rosas de camadas felpudas que não murcham nem perdem a cor.", tint: "#f6dfe6", items: [P.vinho, P.vermelho, P.vinho, P.rosa, P.vinho].map((c) => ({ type: "rosa", color: c })) },
  { tag: "Solar", title: "Girassóis", desc: "Para dias que pedem luz. Miolo macio, pétalas vibrantes.", tint: "#fdecc8", items: [P.amarelo, P.amarelo, P.laranja].map((c) => ({ type: "girassol", color: c })) },
  { tag: "Primavera", title: "Tulipas Pastel", desc: "Linhas elegantes e cores suaves para decorar qualquer cantinho.", tint: "#fff0e6", items: [P.rosa, P.laranja, P.creme, P.rosa, P.laranja].map((c) => ({ type: "tulipa", color: c })) },
  { tag: "Uma só", title: "Flor Avulsa", desc: "Uma flor, um recado. Embrulhada à mão, pronta para entregar.", tint: "#f9dce5", items: [{ type: "rosa", color: P.vinho }], wrap: false },
];
$("#cards").innerHTML = collection
  .map(
    (c, i) => `<article class="card reveal" style="--tint:${c.tint};--rd:${(i % 3) * 0.1}s">
      <span class="tag">${c.tag}</span>
      <div class="art">${bouquetSVG(c.items, { wrap: c.wrap !== false })}</div>
      <h3>${c.title}</h3><p>${c.desc}</p>
      <a class="more" href="https://wa.me/${WHATSAPP}?text=${encodeURIComponent("Olá! Quero saber mais sobre: " + c.title)}" target="_blank" rel="noopener">Pedir este</a>
    </article>`
  )
  .join("");

/* ---------- Monte seu buquê ---------- */
const state = { type: "misto", colors: [P.vinho, P.laranja, P.rosa], qty: 6, ribbon: P.laranja, msg: "" };
const typeLabels = { misto: "Misto", rosa: "Rosa", margarida: "Margarida", tulipa: "Tulipa", girassol: "Girassol" };
const swatch = (name, hex, group) => `<button class="sw" data-group="${group}" data-v="${hex}" style="--c:${hex}" aria-label="${name}" aria-pressed="false"></button>`;

$("#ctl-type").innerHTML = Object.entries(typeLabels).map(([k, v]) => `<button class="chip" data-type="${k}" aria-pressed="${k === state.type}">${v}</button>`).join("");
$("#ctl-colors").innerHTML = Object.entries(P).map(([k, v]) => swatch(k, v, "colors")).join("");
$("#ctl-ribbon").innerHTML = [["vinho", P.vinho], ["laranja", P.laranja], ["rosa", P.rosa], ["creme", P.creme]].map(([k, v]) => swatch("Laço " + k, v, "ribbon")).join("");

function renderBuilder() {
  const types = ["rosa", "margarida", "tulipa", "girassol"];
  const items = Array.from({ length: state.qty }, (_, i) => ({
    type: state.type === "misto" ? types[(i * 3 + (i >> 1)) % 4] : state.type,
    color: state.colors[i % state.colors.length],
  }));
  $("#preview").innerHTML = bouquetSVG(items, { ribbon: state.ribbon });
  $("#qty-out").textContent = state.qty;
  $$("#ctl-type .chip").forEach((b) => b.setAttribute("aria-pressed", b.dataset.type === state.type));
  $$("#ctl-colors .sw").forEach((b) => b.setAttribute("aria-pressed", state.colors.includes(b.dataset.v)));
  $$("#ctl-ribbon .sw").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === state.ribbon));
  const desc = `${state.qty} flores (${typeLabels[state.type].toLowerCase()})`;
  $("#summary").textContent = `${desc} · ${state.colors.length} ${state.colors.length > 1 ? "cores" : "cor"}`;
  const text = `Olá, Afetto! Quero montar um buquê: ${desc}, cores ${state.colors.map((v) => Object.keys(P).find((k) => P[k] === v)).join(", ")}, laço ${Object.keys(P).find((k) => P[k] === state.ribbon)}.` + (state.msg ? ` Recado no cartão: “${state.msg}”.` : "");
  $("#order").href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
  bindSway($("#preview"));
}
$("#ctl-type").addEventListener("click", (e) => { const b = e.target.closest("[data-type]"); if (b) { state.type = b.dataset.type; renderBuilder(); } });
$("#ctl-colors").addEventListener("click", (e) => {
  const b = e.target.closest(".sw"); if (!b) return;
  const v = b.dataset.v, i = state.colors.indexOf(v);
  if (i >= 0) { if (state.colors.length > 1) state.colors.splice(i, 1); } else state.colors.push(v);
  renderBuilder();
});
$("#ctl-ribbon").addEventListener("click", (e) => { const b = e.target.closest(".sw"); if (b) { state.ribbon = b.dataset.v; renderBuilder(); } });
$("#qty").addEventListener("input", (e) => { state.qty = +e.target.value; renderBuilder(); });
$("#msg").addEventListener("input", (e) => { state.msg = e.target.value; renderBuilder(); });

renderBuilder();

/* ---------- Fundo decorativo (contato) ---------- */
$$(".bouquet-bg").forEach((el, i) => (el.innerHTML = bouquetSVG(i ? heroItems.slice().reverse() : heroItems)));

/* ---------- Interação: flores seguem o mouse ---------- */
function bindSway(root) {
  if (!root || root._bound) return;
  root._bound = true;
  root.addEventListener("pointermove", (e) => {
    const r = root.getBoundingClientRect();
    root.style.setProperty("--mx", (((e.clientX - r.left) / r.width) * 2 - 1) * 5);
  });
  root.addEventListener("pointerleave", () => root.style.setProperty("--mx", 0));
}
bindSway($(".hero .stage"));
$$(".card").forEach(bindSway);
bindSway($(".builder .preview"));

/* ---------- Nav + revelar ao rolar ---------- */
const nav = $(".nav");
addEventListener("scroll", () => nav.classList.toggle("stuck", scrollY > 30), { passive: true });
const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))), { threshold: 0.15 });
$$(".reveal").forEach((el) => io.observe(el));

})();
