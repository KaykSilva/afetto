/* Moldura de fio tremido em volta do buquê montado: 8 desenhos da mesma borda
   trocados a 8 quadros por segundo, só com o painel na tela. Celular e movimento reduzido: parada. */
(() => {
  const host = document.querySelector(".builder .preview");
  if (!host) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches || matchMedia("(max-width: 860px)").matches;
  const FRAMES = 8, FPS = 8, WIDTH = 7, WOBBLE = 1.7, R = 36;
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  svg.setAttribute("class", "wobble-frame");
  svg.setAttribute("aria-hidden", "true");
  path.setAttribute("fill-rule", "evenodd");
  svg.append(path);
  host.append(svg);

  const rand = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  // Ruído suave ao longo do perímetro (valores sorteados e interpolados).
  const wave = (r, n) => { const v = Array.from({ length: n + 1 }, r); v[n] = v[0]; return (t) => { const x = t * n, i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f); return v[i] + (v[i + 1] - v[i]) * s - 0.5; }; };
  function ring(w, h, inset, amp, r) {
    const pts = [], rr = Math.max(1, R - inset), step = 5;
    const per = 2 * (w + h - 4 * R) + 2 * Math.PI * rr;
    const n1 = wave(r, Math.round(per / 70)), n2 = wave(r, Math.round(per / 22));
    // Percorre o retângulo arredondado pelo comprimento.
    const segs = [];
    const cx = [R, w - R, w - R, R], cy = [R, R, h - R, h - R];
    for (let c = 0; c < 4; c++) {
      const a0 = Math.PI * (1 + c * 0.5);
      for (let a = 0; a < Math.PI / 2; a += step / rr) segs.push([cx[c] + rr * Math.cos(a0 + a), cy[c] + rr * Math.sin(a0 + a), Math.cos(a0 + a), Math.sin(a0 + a)]);
      const [nx, ny] = [cx[(c + 1) % 4], cy[(c + 1) % 4]], ex = cx[c] + rr * Math.cos(a0 + Math.PI / 2), ey = cy[c] + rr * Math.sin(a0 + Math.PI / 2);
      const L = Math.hypot(nx - cx[c], ny - cy[c]), k = Math.max(1, Math.round(L / step));
      for (let i = 0; i < k; i++) segs.push([ex + ((nx - cx[c]) * i) / k, ey + ((ny - cy[c]) * i) / k, Math.cos(a0 + Math.PI / 2), Math.sin(a0 + Math.PI / 2)]);
    }
    segs.forEach(([x, y, nx, ny], i) => {
      const t = i / segs.length, o = amp * (n1(t) * 1.6 + n2(t) * 0.8);
      pts.push(`${(x + nx * (o - inset)).toFixed(1)} ${(y + ny * (o - inset)).toFixed(1)}`);
    });
    return "M" + pts.join("L") + "Z";
  }
  let frames = [], shown = -1, visible = false, timer = 0;
  function build() {
    const w = host.offsetWidth, h = host.offsetHeight;
    if (!w || !h) return;
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    frames = Array.from({ length: still ? 1 : FRAMES }, (_, f) => {
      const r = rand(977 + f * 7919);
      return ring(w, h, -WIDTH * 0.35, WOBBLE, r) + ring(w, h, WIDTH * 0.65, WOBBLE * 0.8, r);
    });
    shown = -1; show(0);
  }
  function show(i) { if (i !== shown && frames[i]) { shown = i; path.setAttribute("d", frames[i]); } }
  function run() { clearInterval(timer); if (visible && !still) timer = setInterval(() => show((shown + 1) % frames.length), 1000 / FPS); }
  new ResizeObserver(build).observe(host);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }).observe(host);
})();
