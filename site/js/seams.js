/* Virada de seção em chenille: três arames felpudos comem uma seção na outra.
   WebGL puro, um canvas por emenda, criado perto da tela e destruído longe dela.
   Sem WebGL ou com movimento reduzido, ficam o degradê e as ondas em SVG. */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const root = document.documentElement, builder = document.querySelector("#monte");
  if (!builder || !window.gsap) return;
  const probe = document.createElement("canvas").getContext("webgl");
  if (!probe) return;
  probe.getExtension("WEBGL_lose_context")?.loseContext();

  const FPS = 12, REACH = 150; // px acima e abaixo da emenda
  const VERT = "attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }";
  const FRAG = `
precision highp float;
uniform vec2 uRes;      // px CSS
uniform float uDpr, uT, uP, uPush, uSeed, uR, uK;
uniform vec3 uOld, uNew, uW[3];

float hash(float n) { return fract(sin(n * 91.345 + uSeed * 17.13) * 43758.5453); }
float noise(float x) { float i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(hash(i), hash(i + 1.), f); }

// Altura da borda em x, medida para cima a partir da emenda.
float edge(float x) {
  float c = (x - .5 * uRes.x) / uRes.x;
  // As ondas correm de lado com o scroll, em sentidos opostos: é o que dá o líquido.
  float v = (noise(x / (210. * uK) + 3. + uP * 1.5) - .5) * 92. + (noise(x / (88. * uK) + 40. - uP * 1.9 + uT * .035) - .5) * 34.;
  v += 30. * uPush * exp(-c * c * 7.);
  float y = mix(-62., 14., uP) + v * mix(.35, 1., sin(3.14159 * clamp(uP * .9, 0., 1.)));
  return clamp(y, -100., 62.) * uK;
}

// Fibras: três camadas de pelos finos, inclinados, com comprimento sorteado.
// s = posição ao longo do arame, d = distância assinada ao eixo. Devolve cor e cobertura.
vec4 wire(float s, float d, float r, vec3 col) {
  float ad = abs(d);
  if (ad > r * 1.6) return vec4(0.);
  vec4 o = vec4(0.);
  float core = r * .5, seg = floor(uT);
  for (int k = 0; k < 4; k++) {
    float fk = float(k), w = (2.5 + .5 * fk) * mix(.8, 1., uK);
    float q = (s + d * (k == 1 || k == 3 ? .34 : -.3) + fk * 1.7) / w, id = floor(q);
    float side = d > 0. ? 1. : 0.;
    float len = r * (.72 + .62 * hash(id * 1.31 + fk * 57. + side * 13.) + .1 * hash(id + seg * 7.7 + fk));
    float t = clamp(ad / len, 0., 1.);
    float m = step(ad, len) * step(abs(fract(q) - .5), .5 * (1. - t * t * .75));
    float lum = mix(.62, 1.2, t) * (.82 + .3 * hash(id * 2.7 + fk * 9.)) * (1. + .22 * d / r);
    o = mix(o, vec4(col * lum, 1.), m);
  }
  if (ad < core && o.a < .5) o = vec4(col * .6, 1.);
  return o;
}

// Pompom: as mesmas fibras, em volta de um ponto.
vec4 pom(vec2 p, float r, vec3 col, float id) {
  float l = length(p);
  if (l > r * 1.3) return vec4(0.);
  float a = atan(p.y, p.x) / 6.28318 + .5;
  vec4 o = vec4(0.);
  for (int k = 0; k < 3; k++) {
    float fk = float(k), n = floor(34. + 9. * fk), q = a * n + sin(l * .5 + fk) * .35, f = mod(floor(q), n);
    float len = r * (.86 + .32 * hash(f + id * 31. + fk * 71.) + .05 * hash(f + floor(uT) * 5.));
    float t = l / len;
    float m = step(l, len) * step(abs(fract(q) - .5), .5 * (1. - t * t * .6));
    o = mix(o, vec4(col * mix(.68, 1.18, t) * (.82 + .3 * hash(f * 3.1 + fk)) * (1. + .2 * p.y / r), 1.), m);
  }
  if (l < r * .7 && o.a < .5) o = vec4(col * .7, 1.);
  return o;
}

void main() {
  vec2 px = gl_FragCoord.xy / uDpr;
  float x = px.x, y = px.y - .5 * uRes.y;
  float h = edge(x), sl = (edge(x + 3.) - edge(x - 3.)) / 6., nrm = sqrt(1. + sl * sl);
  // Abaixo da borda é a seção nova; acima, a antiga (só onde invade a vizinha).
  vec4 c;
  if (y < h) c = y > -1. ? vec4(uNew, 1.) : vec4(0.);
  else c = y < 1. ? vec4(uOld, 1.) : vec4(0.);
  float s = x; // sem compensar a inclinação: evita redemoinhos nas curvas
  for (int i = 0; i < 3; i++) {
    float fi = float(i), off = (1. - fi) * uR * 1.5;
    float bend = (noise(x / (70. * uK) + fi * 19.) - .5) * uR * .7;
    float d = (y - h - off - bend) / nrm;
    float sh = smoothstep(uR * 1.9, uR * .5, abs(d + uR * .45)) * step(d, 0.) * .2;
    c.rgb = mix(c.rgb, vec3(.16, 0., .07) * c.a, sh); c.a = max(c.a, sh);
    if (c.a <= sh + .001) c = vec4(vec3(.16, 0., .07) * sh, sh);
    vec4 w = wire(s + fi * 37., d, uR, uW[i]);
    c = mix(c, vec4(w.rgb, 1.), w.a);
  }
  // Pompons que se soltam do topo da borda
  for (int i = 0; i < 9; i++) {
    float fi = float(i), bx = uRes.x * (fi + .2 + .6 * hash(fi + 5.)) / 9.;
    if (abs(x - bx) > 40.) continue;
    float out_ = smoothstep(.25 + .4 * hash(fi + 11.), .75 + .25 * hash(fi + 11.), uP);
    float lift = out_ * (18. + 26. * hash(fi + 23.)) * uK + uPush * 8.;
    float r = uR * (.42 + .38 * hash(fi + 31.)) * smoothstep(0., .5, out_);
    if (r < 1.) continue;
    float by = edge(bx) + uR * 2.2 + lift + sin(uT * .35 + fi * 2.) * 1.6;
    float pick = hash(fi + 41.);
    vec4 w = pom(vec2(x - bx, y - by), r, pick < .34 ? uW[0] : pick < .67 ? uW[1] : uW[2], fi);
    c = mix(c, vec4(w.rgb, 1.), w.a);
  }
  gl_FragColor = c;
}`;

  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const INK = { cream: rgb("#fdf0ea"), wine: rgb("#8a0338"), pink: rgb("#f3a9bd"), orange: rgb("#f2813f"), deep: rgb("#a30d49"), coral: rgb("#e2486b") };

  function seam({ host, at, old, fresh, wires, seed }) {
    const box = document.createElement("div");
    box.className = "seam seam-" + at;
    box.setAttribute("aria-hidden", "true");
    host.append(box);
    let gl = null, cv = null, u = {}, near = false, kill = 0, fails = 0;
    let w = 0, dpr = 1, lastY = scrollY, lastT = 0, push = 0, p = 0, frame = -1, drawn = "";

    function open() {
      cv = document.createElement("canvas");
      gl = cv.getContext("webgl", { premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
      if (!gl) return giveUp();
      const pr = gl.createProgram();
      for (const [t, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
        const sh = gl.createShader(t);
        gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(pr, sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost()) { console.warn("[seams]", gl.getShaderInfoLog(sh)); return giveUp(); }
      }
      gl.linkProgram(pr); gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const a = gl.getAttribLocation(pr, "a");
      gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      u = {};
      for (const n of ["uRes", "uDpr", "uT", "uP", "uPush", "uSeed", "uR", "uK", "uOld", "uNew", "uW"]) u[n] = gl.getUniformLocation(pr, n);
      gl.uniform3fv(u.uOld, old); gl.uniform3fv(u.uNew, fresh); gl.uniform3fv(u.uW, wires.flat()); gl.uniform1f(u.uSeed, seed);
      const mine = cv;
      cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); if (cv === mine) { close(); if (++fails > 2) giveUp(); } });
      box.append(cv);
      w = 0;
    }
    function close() {
      const g = gl, c = cv;
      gl = cv = null; drawn = "";
      c?.remove();
      if (g && !g.isContextLost()) g.getExtension("WEBGL_lose_context")?.loseContext();
    }
    function giveUp() { root.classList.remove("seams"); gsap.ticker.remove(tick); io.disconnect(); close(); }

    function tick() {
      if (!near) return;
      if (!gl) { open(); if (!gl) return; }
      const now = performance.now(), dt = Math.max(1, Math.min(100, now - lastT)), y = scrollY;
      lastT = now;
      const v = Math.max(-1, Math.min(1, ((y - lastY) / dt) * 0.35));
      lastY = y;
      push += (v - push) * (1 - Math.pow(0.9, dt / 16.7));
      if (Math.abs(push) < 0.004) push = 0;
      const r = box.getBoundingClientRect(), mid = r.top + r.height / 2;
      if (r.bottom < 0 || r.top > innerHeight) return;
      p = Math.max(0, Math.min(1, (innerHeight * 1.02 - mid) / (innerHeight * 0.75)));
      const cw = box.clientWidth, d = Math.min(devicePixelRatio || 1, 1.25);
      if (cw !== w || d !== dpr) {
        w = cw; dpr = d;
        cv.width = Math.round(w * d); cv.height = Math.round(REACH * 2 * d);
        gl.viewport(0, 0, cv.width, cv.height);
        drawn = "";
      }
      frame = Math.floor((now / 1000) * FPS);
      const key = frame + "|" + p.toFixed(3) + "|" + push.toFixed(2);
      if (key === drawn) return;
      drawn = key;
      const k = Math.max(0.6, Math.min(1, w / 1100));
      gl.uniform2f(u.uRes, w, REACH * 2); gl.uniform1f(u.uDpr, dpr); gl.uniform1f(u.uK, k); gl.uniform1f(u.uR, 19 * k);
      gl.uniform1f(u.uT, frame % 4096); gl.uniform1f(u.uP, p); gl.uniform1f(u.uPush, push);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    const io = new IntersectionObserver((es) => {
      near = es[es.length - 1].isIntersecting;
      clearTimeout(kill);
      if (!near) kill = setTimeout(close, 1500);
    }, { rootMargin: "60% 0px" });
    io.observe(box);
    gsap.ticker.add(tick);
  }

  root.classList.add("seams");
  seam({ host: builder, at: "top", old: INK.cream, fresh: INK.wine, wires: [INK.pink, INK.orange, INK.deep], seed: 2 });
  if (!root.classList.contains("spiral")) seam({ host: builder, at: "bottom", old: INK.wine, fresh: INK.cream, wires: [INK.deep, INK.orange, INK.pink], seed: 7 });
})();
