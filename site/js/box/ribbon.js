(function () {
  'use strict';

  (window.AfettoBox ||= { parts: {} }).parts.ribbon = function (THREE, ctx) {
    const group = new THREE.Group();
    const geometries = [];
    const materials = [];
    const satin = new THREE.MeshPhysicalMaterial({
      color: ctx.colors.satin, roughness: 0.4, metalness: 0.05,
      sheen: 1, sheenColor: new THREE.Color(ctx.colors.satin), sheenRoughness: 0.32,
      side: THREE.DoubleSide
    });
    const cream = new THREE.MeshStandardMaterial({ color: ctx.colors.cream, roughness: 0.8, side: THREE.DoubleSide });
    const cordMaterial = new THREE.MeshStandardMaterial({ color: ctx.colors.cream, roughness: 0.75 });
    materials.push(satin, cream, cordMaterial);
    const bands = [];

    function geometry(positions, indices) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      g.setIndex(indices);
      g.computeVertexNormals();
      geometries.push(g);
      return g;
    }
    // Cada metade parte de baixo e termina no cruzamento.
    function band(axis, sign, upper) {
      const edge = axis === 'z' ? 1.10 : 1.60;
      const lid = axis === 'z' ? 1.16 : 1.66;
      const cross = axis === 'z' ? -0.7 : -1.0;
      const fixed = axis === 'z' ? -1.0 : -0.7;
      const points = [
        [cross, -0.01], [sign * (edge + 0.01), -0.01],
        [sign * (edge + 0.01), 0.73], [sign * (lid + 0.01), 0.73],
        [sign * (lid + 0.01), 1.17 + upper], [cross, 1.17 + upper]
      ];
      const positions = [], indices = [];
      const path = [points[0]];
      for (let i = 1; i < points.length; i++) {
        for (let j = 1; j <= 20; j++) {
          const t = j / 20;
          path.push([points[i - 1][0] * (1 - t) + points[i][0] * t,
            points[i - 1][1] * (1 - t) + points[i][1] * t]);
        }
      }
      path.forEach(function (point, i) {
        for (const side of [-1, 1]) {
          if (axis === 'z') positions.push(fixed + side * 0.13, point[1], point[0]);
          else positions.push(point[0], point[1], fixed + side * 0.13);
        }
        if (i) {
          const a = (i - 1) * 2, b = i * 2;
          indices.push(a, a + 1, b, a + 1, b + 1, b);
        }
      });
      const g = geometry(positions, indices);
      g.setDrawRange(0, 0);
      const mesh = new THREE.Mesh(g, satin);
      mesh.castShadow = true;
      group.add(mesh);
      bands.push(g);
    }
    band('z', -1, 0);
    band('z', 1, 0);
    band('x', -1, 0.003);
    band('x', 1, 0.003);

    const bow = new THREE.Group();
    bow.position.set(-1.0, 1.205, -0.7);
    group.add(bow);
    // Laço de frente para a câmera; a fita afina perto do nó e as pontas têm corte em V.
    bow.rotation.y = 0.62;
    const v = (x, y, z) => new THREE.Vector3(x, y, z);
    function strip(points, widths, cut) {
      const curve = new THREE.CatmullRomCurve3(points), N = 48, M = 6, pos = [], idx = [];
      for (let i = 0; i <= N; i++) {
        const t = i / N, c = curve.getPoint(t), tan = curve.getTangent(t);
        const w = widths(t) / 2, across = v(0, 0, 1).addScaledVector(tan, -tan.z).normalize();
        const normal = across.clone().cross(tan);
        for (let k = 0; k <= M; k++) {
          const u = (k / M) * 2 - 1, notch = cut ? 0.14 * (1 - Math.abs(u)) * Math.max(0, (t - 0.8) / 0.2) : 0;
          const q = c.clone().addScaledVector(across, u * w).addScaledVector(normal, 0.03 * u * u).addScaledVector(tan, -notch);
          pos.push(q.x, q.y, q.z);
          if (i && k) { const b = i * (M + 1) + k, a = b - M - 1; idx.push(a - 1, a, b - 1, a, b, b - 1); }
        }
      }
      const mesh = new THREE.Mesh(geometry(pos, idx), satin);
      mesh.castShadow = mesh.receiveShadow = !ctx.mobile;
      bow.add(mesh);
    }
    for (const s of [-1, 1]) {
      strip([v(0, 0.08, 0), v(s * 0.28, 0.34, 0), v(s * 0.62, 0.56, 0.02), v(s * 0.86, 0.5, 0.04), v(s * 0.84, 0.28, 0.05), v(s * 0.5, 0.12, 0.05), v(0, 0.07, 0.02)],
        (t) => 0.12 + 0.3 * Math.sin(Math.PI * t), false);
    }
    strip([v(0, 0.08, 0.04), v(-0.2, 0.15, 0.12), v(-0.42, 0.06, 0.3), v(-0.62, 0.03, 0.44)], (t) => 0.1 + 0.16 * t, true);
    strip([v(0, 0.08, 0.04), v(0.2, 0.15, 0.1), v(0.42, 0.06, 0.2), v(0.66, 0.03, 0.26)], (t) => 0.1 + 0.16 * t, true);
    const knotGeometry = new THREE.SphereGeometry(0.13, 20, 14);
    geometries.push(knotGeometry);
    const knot = new THREE.Mesh(knotGeometry, satin);
    knot.scale.set(0.85, 0.8, 1.25);
    knot.position.set(0, 0.1, 0.02);
    knot.castShadow = !ctx.mobile;
    bow.add(knot);

    const tag = new THREE.Group();
    tag.position.set(-1.0, 1.2, -0.7);
    group.add(tag);
    const cordGeometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v(0, 0.1, 0.06), v(0.12, 0.12, 0.35), v(0.17, 0.0, 0.68), v(0.17, 0.0, 0.8)]), 24, 0.011, 6, false);
    geometries.push(cordGeometry);
    cordMaterial.color.set(ctx.colors.satin);
    tag.add(new THREE.Mesh(cordGeometry, cordMaterial));
    // Etiqueta com cantos chanfrados e furo, como a do brandboard.
    const shape = new THREE.Shape();
    shape.moveTo(-0.07, 0); shape.lineTo(0.07, 0); shape.lineTo(0.14, -0.08); shape.lineTo(0.14, -0.46);
    shape.lineTo(-0.14, -0.46); shape.lineTo(-0.14, -0.08); shape.closePath();
    const hole = new THREE.Path(); hole.absarc(0, -0.07, 0.028, 0, Math.PI * 2, true); shape.holes.push(hole);
    const tagGeometry = new THREE.ExtrudeGeometry(shape, { depth: 0.014, bevelEnabled: false });
    tagGeometry.rotateX(-Math.PI / 2);
    geometries.push(tagGeometry);
    cream.color.set(ctx.colors.orange);
    const card = new THREE.Mesh(tagGeometry, cream);
    card.position.set(0.17, -0.015, 0.74);
    card.rotation.y = 0.15;
    card.castShadow = !ctx.mobile;
    tag.add(card);

    function clamp(t) { return Math.max(0, Math.min(1, t)); }
    function smooth(t) { t = clamp(t); return t * t * (3 - 2 * t); }
    function update(p) {
      const reveal = clamp((p - 0.80) / 0.12);
      bands.forEach(function (g) { g.setDrawRange(0, Math.floor(reveal * 100) * 6); });
      group.visible = p > 0.80;
      const t = clamp((p - 0.92) / 0.08);
      const growth = smooth(t);
      bow.visible = t > 0;
      bow.scale.setScalar(growth);
      bow.rotation.y = 0.62 + 0.12 * (1 - growth) * Math.sin(t * Math.PI * 3);
      tag.visible = t > 0.25;
      const landing = smooth((t - 0.25) / 0.75);
      tag.position.y = 1.2 + 0.25 * (1 - landing);
      tag.rotation.y = 0.35 * Math.sin(t * Math.PI * 4) * (1 - landing);
      tag.scale.setScalar(landing);
    }
    update(0);
    return { group: group, update: update, dispose: function () {
      geometries.forEach(function (g) { g.dispose(); });
      materials.forEach(function (m) { m.dispose(); });
    } };
  };
})();
