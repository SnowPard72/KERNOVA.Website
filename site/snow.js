'use strict';
/* Neve leggera sull'hero. Due motori selezionabili:
   ?snow=2d    canvas 2D, zero dipendenze (default)
   ?snow=three three.js da CDN (richiede rete)
   Con prefers-reduced-motion la neve resta ferma, ma si vede. */
(() => {
  const canvas = document.getElementById('snow');
  if (!canvas) return;
  if (new URLSearchParams(location.search).get('hero') === 'dots') return;

  const host = canvas.closest('.hero') || canvas.parentElement;
  const mode = new URLSearchParams(location.search).get('snow') === 'three' ? 'three' : '2d';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 1, H = 1, DPR = 1;

  function measure() {
    const r = host.getBoundingClientRect();
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, Math.round(r.width));
    H = Math.max(1, Math.round(r.height));
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
  }

  /* ---------- 2D ---------- */
  function start2d() {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

    const flakes = Array.from({ length: 160 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.8 + Math.random() * 1.8,
      v: 0.00006 + Math.random() * 0.00018,
      d: (Math.random() - 0.5) * 0.00004,
      a: 0.30 + Math.random() * 0.50
    }));

    function paint() {
      ctx.clearRect(0, 0, W, H);
      for (const f of flakes) {
        ctx.beginPath();
        ctx.arc(f.x * W, f.y * H, f.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(230,243,252,' + f.a.toFixed(3) + ')';
        ctx.fill();
      }
    }

    if (reduce) { paint(); return; }

    let last = performance.now();
    function frame(now) {
      const dt = Math.min(50, now - last);
      last = now;
      for (const f of flakes) {
        f.y += f.v * dt;
        f.x += f.d * dt;
        if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
        if (f.x < -0.02) f.x = 1.02;
        if (f.x > 1.02) f.x = -0.02;
      }
      paint();
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ---------- three.js ---------- */
  async function startThree() {
    let THREE;
    try {
      THREE = await import('https://unpkg.com/three@0.185.0/build/three.module.js');
    } catch (e) {
      start2d();
      return;
    }
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(DPR);
    renderer.setSize(W, H, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 100);
    camera.position.z = 10;

    const N = 700;
    const pos = new Float32Array(N * 3);
    const speed = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 18;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 11;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 6;
      speed[i] = 0.004 + Math.random() * 0.012;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xe6f3fc,
      size: 0.045,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true
    });
    scene.add(new THREE.Points(geo, mat));

    renderer.render(scene, camera);
    if (reduce) return;

    function frame() {
      const p = geo.attributes.position.array;
      for (let i = 0; i < N; i++) {
        p[i * 3 + 1] -= speed[i];
        p[i * 3] += Math.sin(i + performance.now() * 0.0002) * 0.0006;
        if (p[i * 3 + 1] < -5.5) p[i * 3 + 1] = 5.5;
      }
      geo.attributes.position.needsUpdate = true;
      renderer.render(scene, camera);
      requestAnimationFrame(frame);
    }
    frame();
  }

  measure();
  if (mode === 'three' && !reduce) startThree(); else start2d();

  let t = 0;
  addEventListener('resize', () => {
    clearTimeout(t);
    t = setTimeout(() => location.reload(), 300);
  }, { passive: true });
})();
