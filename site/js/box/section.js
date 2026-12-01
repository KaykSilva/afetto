(function (root) {
  'use strict';
  var api = root.AfettoBox = root.AfettoBox || { parts: {} };
  api.setupSection = function (section, options) {
    if (!section || !root.THREE || !root.gsap || !root.ScrollTrigger || !api.mount ||
        !['carton', 'flowers', 'lid', 'ribbon'].every(function (name) { return typeof api.parts[name] === 'function'; })) return null;
    var canvas = section.querySelector('.box3d');
    var steps = section.querySelectorAll('.steps li');
    if (!canvas || !root.IntersectionObserver) return null;
    var stage = null, disposed = false, failed = false, visible = false, contextLost = false;
    var state = { progress: 0 };
    function paint() {
      if (!stage || contextLost) return;
      stage.setProgress(state.progress);
      var active = state.progress < 0.35 ? 0 : state.progress < 0.80 ? 1 : 2;
      steps.forEach(function (step, index) { step.style.opacity = index === active ? '1' : '0.5'; });
    }
    api.scene = { stage: function () { return contextLost ? null : stage; }, progress: function () { return state.progress; } };
    function resize() { if (stage) stage.resize(); }
    function lost() { contextLost = true; section.classList.remove('is-mounted'); steps.forEach(function (step) { step.style.opacity = ''; }); }
    function restored() { if (stage && !disposed) { contextLost = false; section.classList.add('is-mounted'); paint(); root.ScrollTrigger.refresh(); } }
    var animation = root.gsap.to(state, {
      progress: 1, ease: 'none', onUpdate: paint,
      scrollTrigger: {
        trigger: section, start: 'top top',
        end: options.wide ? '+=420%' : 'bottom bottom', pin: !!options.wide, scrub: 0.6
      }
    });
    var near = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting || stage || failed || disposed) return;
      try { stage = api.mount(canvas, { mobile: !options.wide, focus: options.wide ? { x: 0.35, y: 0.55, w: 0.6, h: 0.86 } : { x: 0.5, y: 0.6, w: 1, h: 0.78 } }); } catch (error) { stage = null; }
      if (!stage) {
        failed = true;
        animation.scrollTrigger.kill(); animation.kill();
        root.ScrollTrigger.refresh();
        return;
      }
      section.classList.add('is-mounted');
      stage.setVisible(visible);
      paint(); resize();
      near.disconnect();
      root.ScrollTrigger.refresh();
    }, { rootMargin: Math.ceil(root.innerHeight * 1.5) + 'px 0px' });
    var onScreen = new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (stage) stage.setVisible(visible);
    });
    canvas.addEventListener('webglcontextlost', lost);
    canvas.addEventListener('webglcontextrestored', restored);
    root.addEventListener('resize', resize);
    onScreen.observe(section);
    near.observe(section);
    return function () {
      disposed = true;
      near.disconnect(); onScreen.disconnect();
      root.removeEventListener('resize', resize);
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', restored);
      api.scene = null;
      if (stage) stage.dispose();
      section.classList.remove('is-mounted');
      steps.forEach(function (step) { step.style.opacity = ''; });
    };
  };
}(window));
