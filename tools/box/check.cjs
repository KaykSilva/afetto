'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');
const root = path.resolve(__dirname, '../..');
const dir = path.join(root, 'site/js/box');
const names = ['carton', 'flowers', 'lid', 'ribbon'];
const files = fs.readdirSync(dir).filter(name => name.endsWith('.js') && name !== 'stage.js' && name !== 'logo-data.js' && name !== 'section.js').sort();
let failed = false;
function fail(message) { failed = true; console.error('FAIL:', message); }
// Contexto 2D genérico: aceita qualquer método ou propriedade.
const ctx2d = () => new Proxy({}, { get: (o, k) => k in o ? o[k] : (...a) => k === 'measureText' ? { width: 0 } : k === 'getImageData' || k === 'createImageData' ? { data: new Uint8ClampedArray(4 * (a[k === 'getImageData' ? 2 : 0] || 1) * (a[k === 'getImageData' ? 3 : 1] || 1)) } : { addColorStop() {} }, set: (o, k, v) => { o[k] = v; return true; } });
const canvas = () => { const c = ctx2d(); return { width: 1, height: 1, style: {}, getContext: () => c, addEventListener() {}, removeEventListener() {} }; };
const sandbox = { console, document: { createElement: tag => tag === 'canvas' ? canvas() : {} }, setTimeout, clearTimeout };
sandbox.window = sandbox;
sandbox.self = sandbox;
vm.createContext(sandbox);
try { vm.runInContext(fs.readFileSync(path.join(root, 'site/vendor/three.min.js'), 'utf8'), sandbox, { filename: 'three.min.js' }); }
catch (e) { fail('three.min.js: ' + e.message); process.exit(1); }
sandbox.Image = class { set src(v) {} addEventListener() {} };
for (const file of files) {
  const source = fs.readFileSync(path.join(dir, file), 'utf8');
  if (/\bMath\s*(?:\.\s*random|\[\s*['"]random['"]\s*\])|\bDate\b|\bperformance\s*(?:\.\s*now|\[\s*['"]now['"]\s*\])/.test(source)) fail(file + ': fonte usa aleatoriedade ou relógio');
  try { vm.runInContext(source, sandbox, { filename: file }); }
  catch (e) { fail(file + ': ' + e.stack); }
}
const registered = sandbox.AfettoBox && sandbox.AfettoBox.parts || {};
for (const name of names) if (typeof registered[name] !== 'function') console.log('MISSING:', name);
const colors = { wine: 0x8a0338, satin: 0xa30d49, cream: 0xfff5ed, orange: 0xf47b32, pink: 0xef91aa, yellow: 0xffd45c, leaf: 0x56804f };
for (const mobile of [true, false]) {
  let instances = 0;
  for (const name of Object.keys(registered).sort()) {
    let part;
    try {
      if (typeof registered[name] !== 'function') throw new Error('fábrica inválida');
      part = registered[name](sandbox.THREE, { mobile, colors, requestRender() {} });
      if (!part || !part.group || typeof part.group.traverse !== 'function' || typeof part.update !== 'function' || typeof part.dispose !== 'function') throw new Error('contrato inválido');
      part.group.traverse(obj => { if (obj.isInstancedMesh) instances += obj.count; });
      const values = Array.from({ length: 21 }, (_, i) => i / 20);
      const snapshots = new Map();
      function snapshot(p) {
        part.update(p);
        part.group.updateMatrixWorld(true);
        const result = [];
        part.group.traverse(obj => {
          const h = crypto.createHash('sha1');
          const add = (a) => { for (const n of a) if (!Number.isFinite(n)) throw new Error('número não finito em p=' + p); h.update(Float64Array.from(a)); };
          add(obj.matrix.elements); add(obj.matrixWorld.elements);
          if (obj.isInstancedMesh) { add([obj.count]); add(obj.instanceMatrix.array); if (obj.instanceColor) add(obj.instanceColor.array); }
          if (obj.morphTargetInfluences) add(obj.morphTargetInfluences);
          if (obj.geometry) {
            const d = obj.geometry.drawRange; add([d.start, d.count === Infinity ? -1 : d.count]);
            for (const k in obj.geometry.attributes) add(obj.geometry.attributes[k].array);
            if (obj.geometry.index) add(obj.geometry.index.array);
          }
          for (const m of [].concat(obj.material || [])) {
            add([m.opacity, m.visible ? 1 : 0]);
            if (m.color) add([m.color.r, m.color.g, m.color.b]);
            for (const u in m.uniforms || {}) { const v = m.uniforms[u].value; if (typeof v === 'number') add([v]); else if (v && v.toArray) add(v.toArray()); }
          }
          result.push([obj.visible, h.digest('hex')]);
        });
        return JSON.stringify(result);
      }
      for (const p of values) snapshots.set(p, snapshot(p));
      const shuffled = values.slice().sort((a, b) => ((Math.round(a * 20) * 13) % 21) - ((Math.round(b * 20) * 13) % 21));
      for (const p of values.slice().reverse().concat(shuffled)) if (snapshot(p) !== snapshots.get(p)) throw new Error('resultado varia com a ordem em p=' + p);
      console.log('OK:', name, mobile ? 'mobile' : 'desktop');
    } catch (e) { fail(name + ' (' + (mobile ? 'mobile' : 'desktop') + '): ' + e.stack); }
    finally { if (part && typeof part.dispose === 'function') { try { part.dispose(); } catch (e) { fail(name + ': dispose: ' + e.message); } } }
  }
  const budget = mobile ? 9000 : 26000;
  console.log('INSTANCES:', mobile ? 'mobile' : 'desktop', instances, '/', budget);
  if (instances > budget) fail('orçamento de instâncias excedido');
}
process.exitCode = failed ? 1 : 0;
