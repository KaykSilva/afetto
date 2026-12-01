(function () {
  'use strict';

  (window.AfettoBox ||= { parts: {} }).parts.lid = function (THREE, ctx) {
    const group = new THREE.Group();
    const geometries = [];
    const materials = [];
    const textures = [];
    let disposed = false;
    let logo = null;
    const topCanvas = document.createElement('canvas');
    topCanvas.width = 1660;
    topCanvas.height = 1160;
    const topPaint = topCanvas.getContext('2d');
    const frontCanvas = document.createElement('canvas');
    frontCanvas.width = 1660;
    frontCanvas.height = 210;
    const frontPaint = frontCanvas.getContext('2d');
    const colors = ['#f47b32', '#8a0338', '#ef91aa'];
    const cream = '#fff5ed';

    function makeTexture(canvas) {
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 8;
      textures.push(texture);
      return texture;
    }
    const topTexture = makeTexture(topCanvas);
    const frontTexture = makeTexture(frontCanvas);
    function paintTop() {
      topPaint.fillStyle = cream;
      topPaint.fillRect(0, 0, 1660, 1160);
      // As ondas chegam à frente nas mesmas posições da parede.
      colors.forEach(function (color, i) {
        topPaint.strokeStyle = color;
        topPaint.lineWidth = 54;
        topPaint.beginPath();
        topPaint.moveTo(1660, 650 + i * 65);
        topPaint.bezierCurveTo(1510, 720 + i * 45, 1440, 900, 1320 + i * 70, 1160);
        topPaint.stroke();
      });
      if (logo) topPaint.drawImage(logo, 550, 394, 860, 573);
      topTexture.needsUpdate = true;
    }
    function paintFront() {
      frontPaint.fillStyle = cream;
      frontPaint.fillRect(0, 0, 1660, 210);
      colors.forEach(function (color, i) {
        frontPaint.strokeStyle = color;
        frontPaint.lineWidth = 54;
        frontPaint.beginPath();
        frontPaint.moveTo(1320 + i * 70, 0);
        frontPaint.bezierCurveTo(1280 + i * 70, 65, 1360 + i * 70, 145, 1320 + i * 70, 210);
        frontPaint.stroke();
      });
      frontTexture.needsUpdate = true;
    }
    paintTop();
    paintFront();
    if (window.AFETTO_LOGO) {
      const image = new Image();
      image.onload = function () {
        if (disposed) return;
        logo = image;
        paintTop();
        ctx.requestRender();
      };
      image.src = window.AFETTO_LOGO;
    }

    const creamMaterial = new THREE.MeshStandardMaterial({ color: ctx.colors.cream, roughness: 0.82 });
    const topMaterial = new THREE.MeshStandardMaterial({ map: topTexture, roughness: 0.82 });
    const frontMaterial = new THREE.MeshStandardMaterial({ map: frontTexture, roughness: 0.82 });
    materials.push(creamMaterial, topMaterial, frontMaterial);
    function box(w, h, d, faces, x, y, z) {
      const geometry = new THREE.BoxGeometry(w, h, d);
      geometries.push(geometry);
      const mesh = new THREE.Mesh(geometry, faces);
      mesh.position.set(x, y, z);
      mesh.castShadow = mesh.receiveShadow = true;
      group.add(mesh);
    }
    box(3.32, 0.04, 2.32, [creamMaterial, creamMaterial, topMaterial, creamMaterial, creamMaterial, creamMaterial], 0, -0.02, 0);
    box(3.32, 0.38, 0.04, [creamMaterial, creamMaterial, creamMaterial, creamMaterial, frontMaterial, creamMaterial], 0, -0.23, 1.14);
    box(3.32, 0.38, 0.04, creamMaterial, 0, -0.23, -1.14);
    box(0.04, 0.38, 2.24, creamMaterial, -1.64, -0.23, 0);
    box(0.04, 0.38, 2.24, creamMaterial, 1.64, -0.23, 0);

    function smooth(t) {
      t = Math.max(0, Math.min(1, t));
      return t * t * (3 - 2 * t);
    }
    function update(p) {
      const t = Math.max(0, Math.min(1, (p - 0.66) / 0.14));
      const approach = smooth(t / 0.55);
      const seat = smooth((t - 0.55) / 0.45);
      group.visible = p >= 0.66;
      group.position.y = 2.7 - 1.08 * approach - 0.46 * seat;
      group.rotation.z = 0.14 * (1 - approach);
      group.rotation.x = -0.1 * (1 - approach);
    }
    update(0);
    return {
      group: group,
      update: update,
      dispose: function () {
        disposed = true;
        geometries.forEach(function (geometry) { geometry.dispose(); });
        materials.forEach(function (material) { material.dispose(); });
        textures.forEach(function (texture) { texture.dispose(); });
      }
    };
  };
})();
