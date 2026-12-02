/* Espiral de chenille (10): entre o "Monte o seu" e a caixa, um arame felpudo se enrola
   a partir do centro da cena e come o vinho, revelando a seção da caixa por baixo.
   Mesma técnica da espiral do NO MERCY: o braço tem ponta e cauda, entortado por ruído.
   Sem WebGL, com movimento reduzido ou se o contexto cair: volta a virada em ondas. */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !window.gsap) return;
  const root = document.documentElement, craft = document.querySelector(".craft");
  if (!craft) return;
  const FPS = 24;
  const VERT = "attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }";
  const FRAG = `
precision highp float;
uniform vec2 uRes, uCentre;
uniform float uDpr, uVh, uSeam, uTip, uFlood, uT, uR, uK;
uniform vec3 uOld, uNew, uW[3];
const float TAU = 6.2831853, SP = .3;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float h1(float n) { return fract(sin(n * 91.3) * 43758.5453); }
float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }

vec4 wire(float s, float d, float r, vec3 col) {
  float ad = abs(d);
  if (ad > r * 1.6) return vec4(0.);
  vec4 o = vec4(0.);
  float seg = floor(uT / 2.);
  for (int k = 0; k < 4; k++) {
    float fk = float(k), w = (2.5 + .5 * fk) * mix(.8, 1., uK);
    float q = (s + d * (k == 1 || k == 3 ? .34 : -.3) + fk * 1.7) / w, id = floor(q), side = d > 0. ? 1. : 0.;
    float len = r * (.72 + .62 * h1(id * 1.31 + fk * 57. + side * 13.) + .1 * h1(id + seg * 7.7 + fk));
    float t = clamp(ad / len, 0., 1.);
    float m = step(ad, len) * step(abs(fract(q) - .5), .5 * (1. - t * t * .75));
    o = mix(o, vec4(col * mix(.62, 1.2, t) * (.82 + .3 * h1(id * 2.7 + fk * 9.)) * (1. + .22 * d / r), 1.), m);
  }
  if (ad < r * .5 && o.a < .5) o = vec4(col * .6, 1.);
  return o;
}

void main() {
  vec2 px = gl_FragCoord.xy / uDpr;
  vec2 q = (px - uCentre) / uVh;
  // O braço da espiral, entortado por ruído para não parecer régua.
  vec2 bend = vec2(vnoise(q * 1.6 + 3.1) + .5 * vnoise(q * 3.3 + 1.7), vnoise(q * 1.6 + 9.7) + .5 * vnoise(q * 3.3 + 5.2)) / 1.5 - .5;
  vec2 w = q + .16 * bend;
  float r = length(w), ang = atan(w.y, w.x);
  float a = ang / TAU;
  float turns = r / SP - a, n = floor(turns + .5), along = n + a;
  if (along < 0.) { n += 1.; along += 1.; }
  float d = min(abs(turns - n), r / SP);
  float body = .8 + .4 * vnoise(vec2(along * 2.3, 4.));
  float hw = clamp((uTip - along) * .16 * body + uFlood, 0., .62);
  float edge = (hw - d) * SP * uVh;            // px; positivo = dentro do braço
  bool gone = hw > 0. && edge > 0.;
  bool below = px.y < uSeam;                    // abaixo da emenda = seção da caixa
  vec4 c = gone ? (below ? vec4(0.) : vec4(uNew, 1.)) : (below ? vec4(uOld, 1.) : vec4(0.));
  if (hw > 0. && hw < .6) {
    float s = ang * r * uVh * 1.1 + n * 900.;
    for (int i = 0; i < 3; i++) {
      float fi = float(i), dd = edge + (fi - 1.) * uR * 1.45;
      float sh = smoothstep(uR * 1.9, uR * .4, abs(dd + uR * 1.4)) * .22;
      c = vec4(mix(c.rgb, vec3(.16, 0., .07), sh * c.a), max(c.a, sh));
      vec4 wv = wire(s + fi * 37., dd, uR, uW[i]);
      c = mix(c, vec4(wv.rgb, 1.), wv.a);
    }
  }
  gl_FragColor = vec4(c.rgb * c.a, c.a);
}`;
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const C = { cream: rgb("#fdf0ea"), wine: rgb("#8a0338"), pink: rgb("#f3a9bd"), orange: rgb("#f2813f"), deep: rgb("#a30d49") };

  const test = document.createElement("canvas").getContext("webgl");
  if (!test) return;
  test.getExtension("WEBGL_lose_context")?.loseContext();
  root.classList.add("spiral");

  const box = document.createElement("div");
  box.className = "spiral-layer";
  box.setAttribute("aria-hidden", "true");
  document.body.append(box);
  let gl = null, cv = null, u = {}, fails = 0, drawn = "", W = 0, H = 0, dpr = 1, kill = 0;

  function open() {
    cv = document.createElement("canvas");
    gl = cv.getContext("webgl", { premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
    if (!gl) return giveUp();
    const pr = gl.createProgram();
    for (const [t, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
      const sh = gl.createShader(t);
      gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(pr, sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost()) { console.warn("[spiral]", gl.getShaderInfoLog(sh)); return giveUp(); }
    }
    gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(pr, "a");
    gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    for (const n of ["uRes", "uCentre", "uDpr", "uVh", "uSeam", "uTip", "uFlood", "uT", "uR", "uK", "uOld", "uNew", "uW"]) u[n] = gl.getUniformLocation(pr, n);
    gl.uniform3fv(u.uOld, C.wine); gl.uniform3fv(u.uNew, C.cream); gl.uniform3fv(u.uW, [C.pink, C.orange, C.deep].flat());
    const mine = cv;
    cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); if (cv === mine) { close(); if (++fails > 2) giveUp(); } });
    box.append(cv);
    W = 0;
  }
  function close() {
    const g = gl, c = cv;
    gl = cv = null; drawn = "";
    c?.remove();
    if (g && !g.isContextLost()) g.getExtension("WEBGL_lose_context")?.loseContext();
  }
  function giveUp() { root.classList.remove("spiral"); root.classList.add("spiral-failed"); gsap.ticker.remove(tick); close(); box.remove(); delete root.dataset.spiralTop; }

  function tick() {
    const top = craft.getBoundingClientRect().top, vh = innerHeight;
    const p = Math.max(0, Math.min(1, (vh * 1.05 - top) / (vh * 1.05)));
    const on = p > 0 && p < 1;
    box.style.visibility = on ? "visible" : "hidden";
    if (!on) {
      delete root.dataset.spiralTop;
      if (gl && !kill) kill = setTimeout(() => { close(); kill = 0; }, 1500);
      return;
    }
    clearTimeout(kill); kill = 0;
    if (!gl) { open(); if (!gl) return; }
    const w = innerWidth, d = Math.min(devicePixelRatio || 1, 1);
    if (w !== W || vh !== H || d !== dpr) {
      W = w; H = vh; dpr = d;
      cv.width = Math.round(w * d); cv.height = Math.round(vh * d);
      gl.viewport(0, 0, cv.width, cv.height); drawn = "";
    }
    const narrow = w <= 860;
    const cx = w * (narrow ? 0.5 : 0.35), cy = top + vh * (narrow ? 0.3 : 0.55); // centro da cena 3D
    const reach = Math.max(Math.hypot(cx, cy), Math.hypot(w - cx, cy), Math.hypot(cx, vh - cy), Math.hypot(w - cx, vh - cy)) / vh;
    const e = 1 - Math.pow(1 - p, 1.6);
    const tip = -0.3 + e * (reach / 0.3 + 4.2), flood = Math.max(0, (p - 0.9) / 0.1) * 0.65;
    // Enquanto a espiral cobre o topo da tela, o menu fica claro.
    root.dataset.spiralTop = String(flood > 0.3 ? 0 : 1e5);
    const frame = Math.floor((performance.now() / 1000) * FPS);
    const key = frame + "|" + top.toFixed(1);
    if (key === drawn) return;
    drawn = key;
    const k = Math.max(0.6, Math.min(1, w / 1100));
    gl.uniform2f(u.uRes, w, vh); gl.uniform2f(u.uCentre, cx, vh - cy); gl.uniform1f(u.uDpr, dpr);
    gl.uniform1f(u.uVh, vh); gl.uniform1f(u.uSeam, vh - top); gl.uniform1f(u.uTip, tip); gl.uniform1f(u.uFlood, flood);
    gl.uniform1f(u.uT, frame % 4096); gl.uniform1f(u.uR, 19 * k); gl.uniform1f(u.uK, k);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  gsap.ticker.add(tick);
})();
