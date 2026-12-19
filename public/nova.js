// KERNØVA hero (site 1, from site3): the Leaping Leopard nebula (Simeis 3-210) rebuilt with particles. While the page scrolls,
// the nebula and the Ø of the title gather into a big Ø, which explodes into a nova.
// Plain WebGL 1, no libraries. Every particle has a source (a point of the nebula's filaments, or the title's Ø),
// a place in the big Ø and a place in the nova; the vertex shader blends them with values driven by scroll.
// Nebula photograph: Mark Hanson (hansonastronomy.com); only a 300 px sample is used, to place and colour particles.
// Idea after ds4's star (dwarfstar.sh, MIT); the code is ours.
(() => {
  const star = document.querySelector('.hero.star');
  const canvas = star && star.querySelector('canvas.nova');
  const titleO = null;
  const video = star && star.querySelector('.hero-video');  // owner 24/11: the title's Ø stays still; all particles come from the nebula
  if (video) {  /* owner 24/11: the leopard video plays with its sound. Browsers allow sound only after a click, tap or key on the page:
                   until then the video plays muted, and the first click, tap or key turns the sound on. */
    /* the page always starts the video muted (it always plays); the sound is turned on only when the browser allows it */
    const evs = ['pointerdown', 'keydown', 'touchend'];
    const sound = () => { video.muted = false; video.play().catch(() => { video.muted = true; video.play().catch(() => {}); }); };
    const unlock = e => { if (e && e.target && e.target.closest && e.target.closest('.sound-toggle')) return; evs.forEach(e => removeEventListener(e, unlock, true)); sound(); };
    video.muted = true; video.play().catch(() => {});
    if (navigator.getAutoplayPolicy && navigator.getAutoplayPolicy(video) === 'allowed') sound();
    else evs.forEach(e => addEventListener(e, unlock, true));
    /* owner 24/11: a visible speaker button turns the sound on and off */
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'sound-toggle';
    const paint = () => { const on = !video.muted; btn.textContent = on ? '🔊 Audio attivo' : '🔇 Attiva audio'; btn.setAttribute('aria-pressed', on); };
    btn.addEventListener('click', e => { e.stopPropagation(); evs.forEach(x => removeEventListener(x, unlock, true));
      if (video.muted) sound(); else video.muted = true; });
    video.addEventListener('volumechange', paint); paint();
    document.body.appendChild(btn);
  }
  if (!canvas || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl) return;
  const img = new Image();
  img.onload = () => start(img);
  img.src = 'assets/simeis-sample.jpg';

  function start(img) {
    const small = matchMedia('(max-width: 900px)').matches;
    const N = small ? 11000 : 24000;   // fewer, larger grains: each one reads on its own (owner 24/11)
    const N_TITLE = 0;

    let seed = 20261124;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const gauss = () => { let u = 0, v = 0; while (u === 0) u = rnd(); while (v === 0) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    const hex = h => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
    const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    const C = { cyan: hex('#8de6ee'), cyanHi: hex('#c6f6f9'), o3: hex('#6fe0e8'), blue: hex('#93b6ff'), white: [1, .97, .92],
                ember: hex('#ff8f52'), ha: hex('#ff6a5c'), deep: hex('#9e1844'), crimson: hex('#ee2f63'), rose: hex('#ff5c8a'), navy: hex('#2b6cb0'), azure: hex('#4fa3e8'), sky: hex('#6cc0f0'), /* the nebula's own red (photo median 130,47,75) */ gold: hex('#ffd27e'), dwarf: hex('#e6eeff') };

    // --- read the nebula sample: weight = brightness x colour saturation (filaments), stars apart ---
    const S = img.naturalWidth, T = img.naturalHeight;
    const cv = document.createElement('canvas'); cv.width = S; cv.height = T;
    const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, 0, 0);
    const px = cx.getImageData(0, 0, S, T).data;
    const neb = new Float64Array(S * T), sta = new Float64Array(S * T);
    let nebSum = 0, staSum = 0;
    for (let y = 0; y < T; y++) for (let x = 0; x < S; x++) {
      const i = (y * S + x) * 4, r = px[i] / 255, g = px[i + 1] / 255, b = px[i + 2] / 255;
      if (x > S * .78 && y > T * .95) continue;                       // photographer's signature
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx > 0 ? (mx - mn) / mx : 0;
      const wn = Math.pow(Math.max(0, mx - .12), 1.4) * Math.pow(sat, 1.3);
      const ws = sat < .35 && mx > .55 ? Math.pow(mx, 4) : 0;
      nebSum += wn; neb[y * S + x] = nebSum; staSum += ws; sta[y * S + x] = staSum;
    }
    const pickCdf = (cdf, sum) => { const t = rnd() * sum; let lo = 0, hi = cdf.length - 1;
      while (lo < hi) { const m = (lo + hi) >> 1; if (cdf[m] < t) lo = m + 1; else hi = m; } return lo; };
    const E = small ? 3.2 : 3.52;   // +10% (owner 24/11)                                      // world size of the nebula square
    const GRID = small ? 90 : 135, used = new Uint8Array(GRID * GRID);   // one grain per cell

    const src = new Float32Array(N * 3), glyph = new Float32Array(N * 3), nova = new Float32Array(N * 3);
    const colS = new Float32Array(N * 3), colG = new Float32Array(N * 3), colN = new Float32Array(N * 3);
    const size = new Float32Array(N * 3), alpha = new Float32Array(N * 2), kind = new Float32Array(N), sd = new Float32Array(N), from = new Float32Array(N);

    let rMax = 0;   // radius of the visible nebula, used to stop the growth at the right edge
    for (let i = 0; i < N; i++) {
      const k3 = i * 3, k2 = i * 2;
      // glyph Ø: an oval ring (75%) and the slash (25%)
      let gx, gy;
      if (rnd() < .75) { const th = rnd() * Math.PI * 2, r = 1 + (rnd() - .5) * .17; gx = r * .86 * Math.cos(th); gy = r * Math.sin(th); }
      else { const t = rnd() * 2 - 1, w = (rnd() - .5) * .13, len = Math.hypot(.98, 1.22); gx = t * .98 + w * (-1.22 / len); gy = t * 1.22 + w * (.98 / len); }
      glyph[k3] = gx; glyph[k3 + 1] = gy; glyph[k3 + 2] = gauss() * .035;
      const hot = Math.pow(rnd(), 3), cg = mixc(C.cyan, C.cyanHi, hot);
      colG[k3] = cg[0]; colG[k3 + 1] = cg[1]; colG[k3 + 2] = cg[2];

      // source: the title's Ø (first 10%), otherwise a point of the nebula
      let sSize, sAlpha;
      if (i < N_TITLE) {
        from[i] = 1; src[k3] = gx; src[k3 + 1] = gy; src[k3 + 2] = 0;
        colS[k3] = cg[0]; colS[k3 + 1] = cg[1]; colS[k3 + 2] = cg[2]; sSize = 1; sAlpha = .5;
      } else {
        // owner 24/11: separate grains with black between them, like ds4's star. A grain takes a cell of a grid
        // only if the cell is free; particles that find no room stay hidden in the nebula and appear in the Ø.
        const isStar = rnd() < .03 && staSum > 0;
        let p = 0, placed = false;
        for (let tries = 0; tries < 14 && !placed; tries++) {
          p = isStar ? pickCdf(sta, staSum) : pickCdf(neb, nebSum);
          const cell = ((((p / S) | 0) * GRID / T) | 0) * GRID + (((p % S) * GRID / S) | 0);
          if (!used[cell]) { used[cell] = 1; placed = true; }
        }
        const x = p % S, y = (p / S) | 0, q = p * 4;
        const r = px[q] / 255, g = px[q + 1] / 255, b = px[q + 2] / 255, mx = Math.max(r, g, b, .01);
        src[k3] = ((x + rnd()) / S - .5) * E; src[k3 + 1] = -((y + rnd()) / T - .5) * E; src[k3 + 2] = isStar ? gauss() * .7 : (mx - .45) * .9 + gauss() * .22;   // depth: bright filaments in front, faint ones behind (site3)
        let c;
        if (isStar) c = [r / mx, g / mx, b / mx];
        else {
          // mostly red and ember on black; cyan only where oxygen clearly wins
          // site3 (owner 24/11): colours spread like the photo, about 60% crimson and 40% blue, interleaved
          const oxygen = (b > r * 1.0 && rnd() < .9) || rnd() < .14;
          const t = rnd();
          c = oxygen ? (t < .25 ? C.navy : t < .7 ? C.azure : t < .9 ? C.sky : C.o3) : t < .34 ? C.deep : t < .88 ? C.crimson : C.rose;
        }
        colS[k3] = c[0]; colS[k3 + 1] = c[1]; colS[k3 + 2] = c[2];
        sSize = isStar ? 2.2 + rnd() * 1.2 : 2.9 + rnd() * 1.95;
        sAlpha = !placed ? 0 : isStar ? .85 : Math.min(1, (.6 + .5 * mx) * (.6 + rnd() * .6));
        if (placed) rMax = Math.max(rMax, Math.hypot(src[k3], src[k3 + 1]));
      }

      // nova: core 4%, spiral disk 51%, gas shell 45%
      const pick = rnd();
      let nx, ny, nz, cn, sN, aN, kd;
      if (pick < .04) { nx = gauss() * .09; ny = gauss() * .09; nz = gauss() * .09; cn = mixc(C.white, C.cyanHi, rnd() * .5); sN = 1.7; aN = .55; kd = 0; }
      else if (pick < .55) {
        const r = .3 + Math.pow(rnd(), .85) * 1.55, arm = rnd() < .5 ? 0 : Math.PI;
        const a = arm + 1.15 * Math.log(r + .2) + gauss() * (.18 + .12 * r) + rnd() * .6;
        nx = r * Math.cos(a); nz = r * Math.sin(a); ny = gauss() * .035 * (1 + r);
        const t = Math.min(1, (r - .3) / 1.55);
        cn = t < .35 ? mixc(C.cyanHi, C.cyan, t / .35) : t < .7 ? mixc(C.cyan, C.o3, (t - .35) / .35) : mixc(C.o3, C.blue, (t - .7) / .3);
        sN = 1.25; aN = .85; kd = 1;
      } else {
        const v = rnd() * 2 - 1, p2 = rnd() * Math.PI * 2, sv = Math.sqrt(1 - v * v);
        const dx = sv * Math.cos(p2), dy = v, dz = sv * Math.sin(p2);
        const clump = 1 + .16 * Math.sin(dx * 7.3 + dy * 3.1) * Math.sin(dy * 5.7 - dz * 4.1) + .05 * gauss();
        const r = (2.05 + gauss() * .2) * clump;
        nx = dx * r; ny = dy * r; nz = dz * r;
        const c = rnd(); cn = c < .32 ? C.deep : c < .86 ? C.crimson : c < .95 ? C.rose : C.dwarf; sN = 2.1; aN = .62; kd = 2;
      }
      nova[k3] = nx; nova[k3 + 1] = ny; nova[k3 + 2] = nz;
      colN[k3] = cn[0]; colN[k3 + 1] = cn[1]; colN[k3 + 2] = cn[2];
      size[k3] = sSize; size[k3 + 1] = 2.1 + hot * 1.2; size[k3 + 2] = sN * 1.8 * (.7 + rnd() * .6);
      alpha[k2] = sAlpha; alpha[k2 + 1] = aN;
      kind[i] = kd; sd[i] = rnd();
    }

    const vs = `
      attribute vec3 aSrc, aGlyph, aNova, aColS, aColG, aColN, aSize; attribute vec2 aAlpha; attribute float aKind, aSeed, aFrom;
      uniform float uForm, uBlast, uTime, uScale, uPR, uTitleAlpha, uAspect, uDist, uOriginScale, uGrow, uTilt, uTurn, uNebAlpha; uniform vec2 uShift, uOrigin;
      varying vec3 vColor; varying float vAlpha; varying float vSize;
      vec3 rotY(vec3 p, float a){ float c=cos(a), s=sin(a); return vec3(c*p.x+s*p.z, p.y, -s*p.x+c*p.z); }
      vec3 rotX(vec3 p, float a){ float c=cos(a), s=sin(a); return vec3(p.x, c*p.y-s*p.z, s*p.y+c*p.z); }
      vec3 rotZ(vec3 p, float a){ float c=cos(a), s=sin(a); return vec3(c*p.x-s*p.y, s*p.x+c*p.y, p.z); }
      void main(){
        float title = step(.5, aFrom);
        float f = clamp(uForm*1.35 - aSeed*.35, 0., 1.); f = f*f*(3.-2.*f);
        // source: the nebula breathes and turns a little; the title particles sit on the letter
        vec3 neb = rotY(rotZ(aSrc * uGrow, uTime*.0135), sin(uTime*.034)*.16) + .012*vec3(sin(uTime*.195+aSeed*31.), cos(uTime*.165+aSeed*19.), 0.);
        neb = rotY(rotX(neb, uTilt), uTurn);   // site3: scrolling turns the nebula to show it from another angle
        vec3 s = mix(neb, vec3(uOrigin, 0.) + aSrc * uOriginScale, title);
        vec3 g = aGlyph + .018*vec3(sin(uTime*1.3+aSeed*41.), cos(uTime*1.1+aSeed*23.), sin(uTime*.9+aSeed*17.));
        g = rotY(g, sin(uTime*.35)*.28);
        float arc = sin(f*3.14159);
        vec3 p0 = mix(s, g, f) + vec3(0., arc*.45*(.4+aSeed), arc*.8*(aSeed-.5));
        vec3 n = aNova;
        if (aKind < 1.5) n = rotY(n, uTime*.12 + .25*sin(uTime*.2 + length(n.xz)*1.7)/(.6+length(n.xz)));
        else n = rotY(n, uTime*.03);
        n = rotZ(rotX(n, 1.12), .38);
        float k = clamp(uBlast*1.18 - aSeed*.18, 0., 1.); k = k*k*(3.-2.*k);
        float burst = sin(clamp(uBlast,0.,1.)*3.14159) * (.45 + aSeed*.9);
        vec3 pos = mix(p0, n, k) + normalize(n + vec3(1e-4)) * burst * (1. - .4*k);
        vec3 v = pos - vec3(0., 0., uDist);
        float fl = 2.75;
        gl_Position = vec4(v.x*fl/uAspect + uShift.x*(-v.z), v.y*fl + uShift.y*(-v.z), 0., -v.z);
        float sz = mix(mix(aSize.x, aSize.y, f), aSize.z, k);
        gl_PointSize = sz * (1. + burst*.5) * uScale * uPR / -v.z;
        vSize = gl_PointSize;
        vColor = mix(mix(aColS, aColG, f), aColN, k) + vec3(.55,.32,.18)*burst*.45;
        float a0 = mix(aAlpha.x, .6, f*f) * mix(1., uTitleAlpha, title);
        vAlpha = mix(a0, aAlpha.y, k) * uNebAlpha;
      }`;
    const fs = `
      precision mediump float; varying vec3 vColor; varying float vAlpha; varying float vSize;
      // sharper grain (from site2, owner 24/11): same apparent size, an edge about one device pixel wide
      void main(){ vec2 c = gl_PointCoord - .5; float d = dot(c,c)*4.; float r = sqrt(d);
        float e = clamp(2. / max(vSize, 1.), .05, .4);
        float a = (1. - smoothstep(.78 - e*.5, .78 + e*.5, r)) * (.75 + .25*(1.-r)); a *= vAlpha;
        gl_FragColor = vec4(vColor*a, a); }`;
    const sh = (type, code) => { const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const prog = gl.createProgram();
    try { gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs)); }
    catch (e) { console.warn('nova:', e.message); return; }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn('nova:', gl.getProgramInfoLog(prog)); return; }
    gl.useProgram(prog);
    const attr = (name, data, n) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, name); if (loc < 0) return; gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 0, 0); };
    attr('aSrc', src, 3); attr('aGlyph', glyph, 3); attr('aNova', nova, 3); attr('aColS', colS, 3); attr('aColG', colG, 3); attr('aColN', colN, 3);
    attr('aSize', size, 3); attr('aAlpha', alpha, 2); attr('aKind', kind, 1); attr('aSeed', sd, 1); attr('aFrom', from, 1);
    const U = {}; ['uForm', 'uBlast', 'uTime', 'uScale', 'uPR', 'uTitleAlpha', 'uAspect', 'uDist', 'uShift', 'uOrigin', 'uOriginScale', 'uGrow', 'uTilt', 'uTurn', 'uNebAlpha'].forEach(n => U[n] = gl.getUniformLocation(prog, n));
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR); /* screen: grains glow but overlaps do not burn to white */ gl.disable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0);

    let pr = 1, w = 0, h = 0;
    const resize = () => { pr = Math.min(window.devicePixelRatio || 1, 2.5); /* full screen resolution, no resampling blur */ w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = Math.round(w * pr); canvas.height = Math.round(h * pr); gl.viewport(0, 0, canvas.width, canvas.height); };
    const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    let progress = 0, beyond = 0;   // beyond: pixels scrolled past the end of the story (owner 19/12: the nebula keeps turning under the next sections)
    const upright = matchMedia("(max-width: 899px) and (orientation: portrait)");
    const onScroll = () => {
      const r = (star.querySelector(".story") || star).getBoundingClientRect(), span = Math.max(1, r.height - innerHeight) + 80;
      progress = Math.min(1, Math.max(0, (80 - r.top) / span)); beyond = Math.max(0, innerHeight - r.bottom);
      if (titleO) titleO.style.opacity = (1 - sm(.0, .03, progress)).toFixed(3);
      // site 1 (owner 24/11): the leopard video on top; scrolling, the video fades and the nebula takes its place
      if (video) { const o = 1 - sm(.03, .26, progress); video.style.opacity = o.toFixed(3); video.volume = o; const sb = document.querySelector(".sound-toggle"); if (sb) sb.hidden = o < .05; }   /* cross-fade from 30% to 56% of the run, slower and earlier (owner 24/11); the sound fades with the picture */
      /* owner 26/11: phone held upright, the leopard band scrolls away with the page instead of staying under the text */
      if (video) { const up = upright.matches ? Math.max(0, 80 - r.top) : 0; video.style.transform = up ? `translateY(${-up}px)` : ""; }
      if (progress > .03 && growStart < 0) growStart = performance.now();
    };

    let visible = true, raf = 0;
    new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !raf) raf = requestAnimationFrame(draw); }).observe(star);
    const t0 = performance.now();
    let growStart = -1;   // the nebula starts growing when it first appears
    function draw(now) {
      raf = 0;
      if (!visible) return;
      const narrow = w < 900;
      gl.clear(gl.COLOR_BUFFER_BIT);
      const dist = narrow ? 7.5 : 6, fl = 2.75, sx = narrow ? 0 : .46, sy = narrow ? -.06 : .16, aspect = w / Math.max(1, h);
      if (titleO) {
        const cr = canvas.getBoundingClientRect(), r = titleO.getBoundingClientRect(), sr = star.getBoundingClientRect();
        const back = Math.max(0, -sr.top);
        const nx = ((r.left + r.width / 2 - cr.left) / w) * 2 - 1, ny = 1 - ((r.top + back + r.height * .56 - cr.top) / h) * 2;
        gl.uniform2f(U.uOrigin, (nx - sx) * aspect * dist / fl, (ny - sy) * dist / fl);
        gl.uniform1f(U.uOriginScale, r.height * .8 * dist / (fl * h));
      }
      gl.uniform1f(U.uTitleAlpha, sm(0, .03, progress));
      gl.uniform1f(U.uForm, 0);   // owner 24/11: no Ø stage, the nebula turns straight into the nova
      gl.uniform1f(U.uBlast, 0);   // owner 24/11: for now only the nebula, turning; no nova
      gl.uniform1f(U.uTime, (now - t0) / 1000);
      gl.uniform1f(U.uScale, 13 * Math.max(.7, h / 900));
      gl.uniform1f(U.uPR, pr);
      gl.uniform1f(U.uAspect, aspect);
      gl.uniform1f(U.uDist, dist);
      // owner 24/11: on arrival the nebula slowly grows until its outermost grain reaches the right edge, then stops
      const target = Math.max(1, ((1 - sx) * aspect * dist / fl) / Math.max(.01, rMax));
      const gt = growStart < 0 ? 0 : Math.min(1, (now - growStart) / 16000), ease = 1 - Math.pow(1 - gt, 3);
      gl.uniform1f(U.uGrow, 1 + (target - 1) * ease);
      const turn = sm(.03, 1, progress);   // turns as soon as the galaxy appears, as in site2
      gl.uniform1f(U.uNebAlpha, sm(.03, .26, progress));
      gl.uniform1f(U.uTilt, turn * .62);     // about 35 degrees forward (slower turn, owner 24/11)
      gl.uniform1f(U.uTurn, turn * -.5 - beyond / 1400 * .5);     // and about 30 degrees sideways
      gl.uniform2f(U.uShift, sx, sy);
      gl.drawArrays(gl.POINTS, 0, N);
      raf = requestAnimationFrame(draw);
    }
    addEventListener('resize', () => { resize(); onScroll(); });
    addEventListener('scroll', onScroll, { passive: true });
    resize(); onScroll(); raf = requestAnimationFrame(draw);
    star.classList.add('has-nova');
  }
})();
