(function (root) {
  'use strict';
  var api = root.AfettoBox = root.AfettoBox || { parts: {} };
  api.parts = api.parts || {};
  api.mount = function (canvas, options) {
    var T = root.THREE;
    if (!T || !canvas) return null;
    var renderer;
    try {
      renderer = new T.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    } catch (error) { return null; }
    var mobile = !!(options && options.mobile);
    var scene = new T.Scene();
    var camera = new T.PerspectiveCamera(26, 1, 0.1, 100);
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = !mobile;
    if (T.PCFShadowMap !== undefined) renderer.shadowMap.type = T.PCFShadowMap;
    var hemisphere = new T.HemisphereLight(0xfff7ed, 0x9b7980, 1.5);
    scene.add(hemisphere);
    var key = new T.DirectionalLight(0xffdfbc, 2.2);
    key.position.set(4.5, 8, 3.5);
    key.castShadow = !mobile;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -6; key.shadow.camera.right = 6;
    key.shadow.camera.top = 6; key.shadow.camera.bottom = -6;
    key.shadow.camera.near = 0.1; key.shadow.camera.far = 30;
    key.shadow.bias = -0.0002;
    scene.add(key);
    var fill = new T.DirectionalLight(0xfff4ed, 0.8);
    fill.position.set(-4, 4, 6);
    scene.add(fill);
    var table = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ color: 0x5a0a2c, opacity: 0.24 }));
    table.rotation.x = -Math.PI / 2;
    table.position.y = -0.01;
    table.receiveShadow = !mobile;
    scene.add(table);
    var parts = [], frame = null, visible = true, lost = false, disposed = false, progress = 0;
    function requestRender() {
      if (!disposed && visible && !lost && frame === null) frame = root.requestAnimationFrame(draw);
    }
    var ctx = { mobile: mobile, colors: { wine: 0x8a0338, satin: 0xa30d49, cream: 0xfff5ed, orange: 0xf47b32, pink: 0xef91aa, yellow: 0xffd45c, leaf: 0x56804f }, requestRender: requestRender };
    ['carton', 'flowers', 'lid', 'ribbon'].forEach(function (name) {
      if (typeof api.parts[name] === 'function') {
        var part = api.parts[name](T, ctx);
        parts.push(part);
        scene.add(part.group);
      }
    });
    // Região do canvas (em frações) onde a caixa deve caber.
    function focus() { return options && options.focus || { x: 0.5, y: 0.5, w: 1, h: 1 }; }
    function mix(a, b, t) { return a + (b - a) * t; }
    function smooth(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
    function positionCamera(p) {
      var poses = [
        { p: 0, x: 0.01, y: 12, z: 6, target: 0, span: 8.2 },
        { p: 0.34, x: 7, y: 7, z: 9, target: 0.45, span: 7.3 },
        { p: 0.5, x: 5, y: 9, z: 7, target: 0.9, span: 6 },
        { p: 0.64, x: 4, y: 9, z: 6.5, target: 0.6, span: 5.3 },
        { p: 0.69, x: 5, y: 8.5, z: 7.5, target: 1.1, span: 5.9 },
        { p: 1, x: 7, y: 8, z: 9, target: 0.6, span: 5.6 }
      ];
      var i = 0;
      while (i < poses.length - 2 && p > poses[i + 1].p) i++;
      var a = poses[i], b = poses[i + 1], t = smooth((p - a.p) / (b.p - a.p));
      var aspect = (canvas.clientWidth || canvas.width || 1) / (canvas.clientHeight || canvas.height || 1);
      var ty = mix(a.target, b.target, t), span = mix(a.span, b.span, t);
      // Distância que faz caber "span" na altura e na largura.
      var fit = focus(), dist = span / 2 / Math.tan(camera.fov * Math.PI / 360) * Math.max(1 / fit.h, 1 / (aspect * fit.w));
      camera.position.set(mix(a.x, b.x, t), mix(a.y, b.y, t), mix(a.z, b.z, t)).normalize().multiplyScalar(dist);
      camera.position.y += ty;
      camera.aspect = aspect;
      var vw = canvas.clientWidth || 1, vh = canvas.clientHeight || 1;
      camera.setViewOffset(vw, vh, (0.5 - fit.x) * vw, (0.5 - fit.y) * vh, vw, vh);
      camera.lookAt(0, ty, 0);
      camera.updateProjectionMatrix();
    }
    function draw() {
      frame = null;
      if (!disposed && visible && !lost) renderer.render(scene, camera);
    }
    function setProgress(p) {
      progress = Number.isFinite(p) ? Math.max(0, Math.min(1, p)) : 0;
      parts.forEach(function (part) { part.update(progress); });
      positionCamera(progress);
      requestRender();
    }
    function resize() {
      if (disposed) return;
      var width = canvas.clientWidth || canvas.width || 1, height = canvas.clientHeight || canvas.height || 1;
      renderer.setPixelRatio(Math.min(root.devicePixelRatio || 1, mobile ? 1.5 : 1.75));
      renderer.setSize(width, height, false);
      positionCamera(progress);
      requestRender();
    }
    function onLost(event) { event.preventDefault(); lost = true; if (frame !== null) root.cancelAnimationFrame(frame); frame = null; }
    function onRestored() { lost = false; requestRender(); }
    canvas.addEventListener('webglcontextlost', onLost, false);
    canvas.addEventListener('webglcontextrestored', onRestored, false);
    setProgress(0); resize();
    return {
      setProgress: setProgress,
      resize: resize,
      setVisible: function (value) { visible = !!value; if (!visible && frame !== null) { root.cancelAnimationFrame(frame); frame = null; } if (visible) requestRender(); },
      project: function (x, y, z) { // ponto da cena em fração do canvas
        camera.updateMatrixWorld();
        var v = new T.Vector3(x, y, z).project(camera);
        return { x: (v.x + 1) / 2, y: (1 - v.y) / 2 };
      },
      renderOnce: function () { if (disposed || lost) return; if (frame !== null) root.cancelAnimationFrame(frame); frame = null; renderer.render(scene, camera); },
      dispose: function () {
        if (disposed) return;
        disposed = true;
        if (frame !== null) root.cancelAnimationFrame(frame);
        canvas.removeEventListener('webglcontextlost', onLost, false);
        canvas.removeEventListener('webglcontextrestored', onRestored, false);
        parts.forEach(function (part) { part.dispose(); });
        table.geometry.dispose(); table.material.dispose();
        key.shadow.dispose(); renderer.dispose();
      }
    };
  };
}(window));
