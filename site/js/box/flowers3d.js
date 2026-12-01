/* Flores de chenille: laços de arame cobertos por fibras instanciadas. Dois desenhos por flor. */
(window.AfettoBox ||= { parts: {} }).parts.flowers = (T, ctx) => {
  const C = ctx.colors, V = (x, y, z) => new T.Vector3(x, y, z);
  const CORAL = 0xe2486b, BROWN = 0x6b3a1d;
  const PER = ctx.mobile ? 960 : 2850, THICK = ctx.mobile ? 1.8 : 1;
  const group = new T.Group(), trash = [];
  const rnd = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const clamp = (v) => Math.max(0, Math.min(1, v));

  // Pétala em gota, inclinada por "elev" e curvada na ponta.
  const petal = (az, elev, L, W, curl, y, k = 1) => {
    const pts = [];
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2, s = (1 - Math.cos(a)) / 2 * k + (1 - k) * 0.35;
      const r = 0.03 + L * s, w = W * k * Math.sin(a) * (0.45 + 0.55 * s), e = elev - curl * s * s;
      pts.push(V(r * Math.cos(e), y + r * Math.sin(e), w).applyAxisAngle(V(0, 1, 0), az));
    }
    return new T.CatmullRomCurve3(pts, true);
  };
  const ring = (n, elev, L, W, curl, y, color, off = 0, fill = true) => {
    const out = [];
    for (let i = 0; i < n; i++) {
      const az = off + (i / n) * Math.PI * 2;
      out.push({ c: petal(az, elev, L, W, curl, y), color });
      if (fill) out.push({ c: petal(az, elev, L, W, curl, y, 0.5), color });
    }
    return out;
  };
  const leaves = (off) => ring(3, -0.12, 0.56, 0.13, 0.2, -0.04, C.leaf, off);
  const KINDS = {
    rosa: (c) => ({ curves: [...ring(6, 0.22, 0.42, 0.21, 0.25, 0, c), ...ring(5, 0.75, 0.3, 0.17, 0.3, 0.04, c, 0.5), ...ring(3, 1.15, 0.22, 0.12, 0.2, 0.06, c, 0.2, false), ...leaves(0.4)], pom: [0.06, 0.16, c] }),
    margarida: (c) => ({ curves: [...ring(11, 0.2, 0.43, 0.1, 0.3, 0, c, 0, false), ...ring(11, 0.2, 0.4, 0.04, 0.3, 0, c, 0, false), ...leaves(0.2)], pom: [0.12, 0.1, C.yellow] }),
    girassol: (c) => ({ curves: [...ring(14, 0.14, 0.47, 0.085, 0.2, 0, c, 0, false), ...ring(14, 0.3, 0.38, 0.08, 0.2, 0.03, c, 0.22, false), ...leaves(0.9)], pom: [0.18, 0.08, BROWN] }),
    tulipa: (c) => ({ curves: [...ring(3, 1.05, 0.44, 0.21, 0.35, -0.06, c), ...ring(3, 0.8, 0.46, 0.21, 0.1, -0.08, c, 1.05), ...leaves(0.7)], pom: [0.05, 0.1, C.yellow] }),
  };

  const cone = new T.ConeGeometry(0.0085 * THICK, 1, 3, 1, true).translate(0, 0.5, 0);
  const hair = new T.MeshStandardMaterial({ roughness: 0.95 });
  const wire = new T.MeshStandardMaterial({ roughness: 1, vertexColors: true });
  trash.push(cone, hair, wire);

  function build(kind, color, seed) {
    const { curves, pom } = KINDS[kind](color), R = rnd(seed), G = new T.Group();
    const pos = [], nor = [], col = [], idx = [];
    const add = (g, c) => {
      const b = pos.length / 3;
      pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array);
      for (let i = 0; i < g.attributes.position.count; i++) col.push(c.r, c.g, c.b);
      for (const i of g.index.array) idx.push(i + b);
      g.dispose();
    };
    const shade = (hex, k) => new T.Color(hex).multiplyScalar(k);
    for (const { c, color: hex } of curves) add(new T.TubeGeometry(c, 26, 0.03, 5, true), shade(hex, 0.78));
    add(new T.SphereGeometry(pom[0], 12, 8).translate(0, pom[1], 0), shade(pom[2], 0.7));
    add(new T.CylinderGeometry(0.022, 0.022, 0.4, 6).translate(0, -0.22, 0), shade(C.leaf, 0.8));
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
    geo.setAttribute("color", new T.Float32BufferAttribute(col, 3));
    geo.setIndex(idx);
    const core = new T.Mesh(geo, wire);
    core.castShadow = core.receiveShadow = !ctx.mobile;
    const im = new T.InstancedMesh(cone, hair, PER);
    im.frustumCulled = false; im.receiveShadow = !ctx.mobile;
    trash.push(geo, im);

    const nPom = Math.round(PER * Math.min(0.3, 0.05 + pom[0])), nCurve = PER - nPom;
    const lens = curves.map((x) => x.c.getLength()), total = lens.reduce((a, b) => a + b, 0);
    const o = new T.Object3D(), up = V(0, 1, 0), tint = new T.Color();
    let k = 0, acc = 0;
    const put = (p, d, len, hex) => {
      o.position.copy(p); o.quaternion.setFromUnitVectors(up, d); o.scale.set(1, len * (0.75 + 0.5 * R()), 1);
      o.updateMatrix(); im.setMatrixAt(k, o.matrix);
      im.setColorAt(k++, tint.set(hex).multiplyScalar(0.82 + 0.3 * R()));
    };
    curves.forEach(({ c, color: hex }, j) => {
      const from = Math.round((acc / total) * nCurve); acc += lens[j];
      const n = Math.round((acc / total) * nCurve) - from;
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n, tan = c.getTangentAt(t);
        const u = V(0, 1, 0).cross(tan).normalize(), w = tan.clone().cross(u), a = i * 2.399963 + R() * 0.5;
        const d = u.multiplyScalar(Math.cos(a)).addScaledVector(w, Math.sin(a)).addScaledVector(tan, (R() - 0.5) * 0.5).normalize();
        put(c.getPointAt(t), d, 0.062, hex);
      }
    });
    for (let i = 0; i < nPom; i++) {
      const y = 1 - 1.7 * ((i + 0.5) / nPom), r = Math.sqrt(1 - y * y), a = i * 2.399963;
      const d = V(Math.cos(a) * r, y, Math.sin(a) * r);
      put(d.clone().multiplyScalar(pom[0] * 0.9).add(V(0, pom[1], 0)), d, 0.05, pom[2]);
    }
    G.add(core, im);
    return G;
  }

  // Ordem de queda: do fundo para a frente, alternando cores.
  const list = [
    ["rosa", CORAL, -0.9, -0.42, 0.58], ["margarida", C.cream, -0.02, -0.44, 0.68], ["tulipa", C.orange, 0.9, -0.4, 0.56],
    ["girassol", C.yellow, -0.88, 0.42, 0.72], ["rosa", C.pink, 0.9, 0.4, 0.58], ["tulipa", CORAL, 0.02, 0.44, 0.56],
    ["margarida", C.cream, 0.5, -0.02, 0.76], ["rosa", C.pink, -0.5, -0.02, 0.68], ["girassol", C.yellow, 0.0, 0.0, 0.78],
  ];
  const items = list.map(([kind, color, x, z, y], i) => {
    const g = build(kind, color, 101 + i * 37);
    g.scale.setScalar(1.04);
    group.add(g);
    return { g, x, y, z, i };
  });

  function update(p) {
    for (const { g, x, y, z, i } of items) {
      const start = 0.36 + i * 0.0275, t = clamp((p - start) / 0.075);
      g.visible = p > start;
      const fall = t < 0.6 ? 1 - (t / 0.6) ** 2 : 0;
      const b = clamp((t - 0.6) / 0.4), hop = 4 * b * (1 - b) * 0.14;
      const s = t * t * (3 - 2 * t), land = t < 0.6 ? 0 : Math.sin(b * Math.PI) * 0.06;
      g.position.set(x, y - 0.05 + fall * 3.2 + hop, z * 0.82);
      g.rotation.set(z * 0.1 + (1 - s) * 0.5 * (i % 2 ? 1 : -1), i * 1.3 + (1 - s) * 1.8, -x * 0.09 + (1 - s) * 0.4);
      g.scale.set(1.04 * (1 + land), 1.04 * (1 - land), 1.04 * (1 + land));
    }
  }
  update(0);
  return { group, update, dispose() { trash.forEach((x) => x.dispose()); } };
};
