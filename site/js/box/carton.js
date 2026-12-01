(function () {
  'use strict';

  (window.AfettoBox ||= { parts: {} }).parts.carton = function (THREE, ctx) {
    const group = new THREE.Group();
    const geometries = [];
    const materials = [];
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    const paint = canvas.getContext('2d');
    paint.fillStyle = '#ffffff';
    paint.fillRect(0, 0, 256, 256);
    let seed = 1927;
    function random() {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    // Fibras discretas e repetíveis no papel.
    for (let i = 0; i < 1800; i++) {
      const x = random() * 256, y = random() * 256;
      paint.strokeStyle = i % 2 ? 'rgba(70,20,35,0.045)' : 'rgba(255,220,230,0.12)';
      paint.lineWidth = 0.35 + random() * 0.45;
      paint.beginPath();
      paint.moveTo(x, y);
      paint.lineTo(x + 1 + random() * 5, y + (random() - 0.5) * 2);
      paint.stroke();
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    const outside = new THREE.MeshStandardMaterial({ color: ctx.colors.wine, map: texture, roughness: 0.86 });
    const inside = new THREE.MeshStandardMaterial({ color: 0xf0b3c3, map: texture, roughness: 0.88 });
    const edge = new THREE.MeshStandardMaterial({ color: 0x6d1736, roughness: 0.9 });
    const crease = new THREE.LineBasicMaterial({ color: 0x5e1732, transparent: true, opacity: 0.35 });
    materials.push(outside, inside, edge, crease);

    function box(w, h, d, faces, parent, x, y, z) {
      const geometry = new THREE.BoxGeometry(w, h, d);
      geometries.push(geometry);
      const mesh = new THREE.Mesh(geometry, faces);
      mesh.position.set(x, y, z);
      mesh.castShadow = mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    }
    function line(parent, points) {
      const geometry = new THREE.BufferGeometry().setFromPoints(points.map(p => new THREE.Vector3(...p)));
      geometries.push(geometry);
      parent.add(new THREE.Line(geometry, crease));
    }
    box(3.2, 0.04, 2.2, [edge, edge, inside, outside, edge, edge], group, 0, 0.02, 0);
    line(group, [[-1.56, 0.0405, -1.06], [1.56, 0.0405, -1.06], [1.56, 0.0405, 1.06], [-1.56, 0.0405, 1.06], [-1.56, 0.0405, -1.06]]);

    const ends = [];
    for (const sign of [1, -1]) {
      const axis = new THREE.Group();
      axis.position.set(sign * 1.56, 0.04, 0);
      axis.rotation.y = sign * Math.PI / 2;
      group.add(axis);
      const wall = new THREE.Group();
      axis.add(wall);
      box(2.04, 1.06, 0.04, [edge, edge, edge, edge, outside, inside], wall, 0, 0.53, 0.02);
      const flaps = [];
      for (const side of [-1, 1]) {
        const hinge = new THREE.Group();
        hinge.position.x = side * 1.02;
        wall.add(hinge);
        box(0.35, 1.06, 0.04, [edge, edge, edge, edge, outside, inside], hinge, side * 0.175, 0.53, 0.02);
        line(wall, [[side * 1.019, 0.015, -0.0005], [side * 1.019, 1.045, -0.0005]]);
        flaps.push({ hinge, side });
      }
      ends.push({ wall, flaps });
    }
    const sides = [];
    for (const sign of [1, -1]) {
      const axis = new THREE.Group();
      axis.position.set(0, 0.04, sign * 1.06);
      axis.rotation.y = sign === 1 ? 0 : Math.PI;
      group.add(axis);
      const wall = new THREE.Group();
      axis.add(wall);
      box(3.2, 1.06, 0.04, [edge, edge, edge, edge, outside, inside], wall, 0, 0.53, 0.02);
      sides.push(wall);
    }
    // O pequeno excesso termina antes da posição final.
    function fold(p, start, end) {
      const t = Math.max(0, Math.min(1, (p - start) / (end - start)));
      const eased = t * t * (3 - 2 * t);
      return eased + 0.006 * Math.sin(Math.PI * t) * t;
    }
    function update(p) {
      ends.forEach((end, i) => {
        end.wall.rotation.x = Math.PI / 2 * (1 - fold(p, 0.06 + i * 0.025, 0.205 + i * 0.025));
        end.flaps.forEach(({ hinge, side }) => {
          hinge.rotation.y = side * Math.PI / 2 * fold(p, 0.105 + i * 0.025, 0.225 + i * 0.025);
        });
      });
      sides.forEach((wall, i) => {
        wall.rotation.x = Math.PI / 2 * (1 - fold(p, 0.19 + i * 0.025, 0.315 + i * 0.025));
      });
    }
    update(0);
    return {
      group,
      update,
      dispose() {
        geometries.forEach(geometry => geometry.dispose());
        materials.forEach(material => material.dispose());
        texture.dispose();
      }
    };
  };
})();
