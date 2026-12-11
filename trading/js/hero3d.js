/* Bannière d'accueil en 3D (thème « Ivoire & Or ») : cerveau noir et or, bougies, anneaux.
   Three.js est chargé seulement sur l'accueil. Sans WebGL ou avec les animations coupées,
   l'image fixe (affiche) reste à l'écran. */
window.M = window.M || {};
(function () {
  const LIB = "js/vendor/three-hero-0.187.min.js";
  let libPromise = null;
  function loadLib() {
    if (window.THREE3) return Promise.resolve(window.THREE3);
    if (!libPromise) libPromise = new Promise((ok, ko) => {
      const s = document.createElement("script");
      s.src = LIB; s.async = true;
      s.onload = () => window.THREE3 ? ok(window.THREE3) : ko(new Error("three"));
      s.onerror = () => { libPromise = null; ko(new Error("three")); };
      document.head.appendChild(s);
    });
    return libPromise;
  }
  function webglOK() {
    try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) { return false; }
  }

  // ---------- Bruit de simplex 3D (Stefan Gustavson, domaine public) ----------
  const G3 = [[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]];
  function makeNoise(seed) {
    const p = new Uint8Array(256);
    for (let i = 0; i < 256; i++) p[i] = i;
    let s = seed >>> 0;
    for (let i = 255; i > 0; i--) { s = (s * 1664525 + 1013904223) >>> 0; const j = s % (i + 1); const t = p[i]; p[i] = p[j]; p[j] = t; }
    const perm = new Uint8Array(512), pm = new Uint8Array(512);
    for (let i = 0; i < 512; i++) { perm[i] = p[i & 255]; pm[i] = perm[i] % 12; }
    const F = 1 / 3, Gc = 1 / 6;
    return function (x, y, z) {
      const s2 = (x + y + z) * F, i = Math.floor(x + s2), j = Math.floor(y + s2), k = Math.floor(z + s2);
      const t = (i + j + k) * Gc, x0 = x - i + t, y0 = y - j + t, z0 = z - k + t;
      let i1, j1, k1, i2, j2, k2;
      if (x0 >= y0) { if (y0 >= z0) { i1 = 1; j1 = 0; k1 = 0; i2 = 1; j2 = 1; k2 = 0; } else if (x0 >= z0) { i1 = 1; j1 = 0; k1 = 0; i2 = 1; j2 = 0; k2 = 1; } else { i1 = 0; j1 = 0; k1 = 1; i2 = 1; j2 = 0; k2 = 1; } }
      else { if (y0 < z0) { i1 = 0; j1 = 0; k1 = 1; i2 = 0; j2 = 1; k2 = 1; } else if (x0 < z0) { i1 = 0; j1 = 1; k1 = 0; i2 = 0; j2 = 1; k2 = 1; } else { i1 = 0; j1 = 1; k1 = 0; i2 = 1; j2 = 1; k2 = 0; } }
      const x1 = x0 - i1 + Gc, y1 = y0 - j1 + Gc, z1 = z0 - k1 + Gc, x2 = x0 - i2 + 2 * Gc, y2 = y0 - j2 + 2 * Gc, z2 = z0 - k2 + 2 * Gc;
      const x3 = x0 - 1 + 3 * Gc, y3 = y0 - 1 + 3 * Gc, z3 = z0 - 1 + 3 * Gc, ii = i & 255, jj = j & 255, kk = k & 255;
      let n = 0, tt, g;
      tt = 0.6 - x0 * x0 - y0 * y0 - z0 * z0; if (tt > 0) { g = G3[pm[ii + perm[jj + perm[kk]]]]; tt *= tt; n += tt * tt * (g[0] * x0 + g[1] * y0 + g[2] * z0); }
      tt = 0.6 - x1 * x1 - y1 * y1 - z1 * z1; if (tt > 0) { g = G3[pm[ii + i1 + perm[jj + j1 + perm[kk + k1]]]]; tt *= tt; n += tt * tt * (g[0] * x1 + g[1] * y1 + g[2] * z1); }
      tt = 0.6 - x2 * x2 - y2 * y2 - z2 * z2; if (tt > 0) { g = G3[pm[ii + i2 + perm[jj + j2 + perm[kk + k2]]]]; tt *= tt; n += tt * tt * (g[0] * x2 + g[1] * y2 + g[2] * z2); }
      tt = 0.6 - x3 * x3 - y3 * y3 - z3 * z3; if (tt > 0) { g = G3[pm[ii + 1 + perm[jj + 1 + perm[kk + 1]]]]; tt *= tt; n += tt * tt * (g[0] * x3 + g[1] * y3 + g[2] * z3); }
      return 32 * n;
    };
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  // ---------- Le cerveau : sphère déformée en deux hémisphères plissés ----------
  function brainGeometry(T, seg) {
    const geo = new T.SphereGeometry(1, seg, Math.round(seg * 0.72));
    const pos = geo.attributes.position, n = pos.count;
    const col = new Float32Array(n * 3);
    const noise = makeNoise(11), noise2 = makeNoise(29);
    const black = [0.004, 0.004, 0.005], gold = [0.82, 0.46, 0.08];   // espace linéaire
    for (let i = 0; i < n; i++) {
      let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const dx = x, dy = y, dz = z;
      // Forme générale : plus long d'avant en arrière, base aplatie, lobes temporaux
      x *= 0.86; y *= 0.74; z *= 1.1;
      if (y < -0.22) y = -0.22 + (y + 0.22) * 0.5;
      const temporal = Math.exp(-((y + 0.2) ** 2) / 0.03) * Math.exp(-((z - 0.15) ** 2) / 0.2);
      x *= 1 + 0.1 * temporal;
      z *= 1 - 0.06 * Math.exp(-((y + 0.3) ** 2) / 0.02) * (z < 0 ? 1 : 0);
      // Scissure entre les hémisphères
      const fis = Math.exp(-((dx / 0.07) ** 2)) * smooth(-0.35, 0.1, dy);
      const sx = dx >= 0 ? 1 : -1;
      x += sx * 0.03;
      // Circonvolutions : gyrus arrondis séparés par des sillons fins (bruit déformé)
      const q = 2.55;
      const wx = noise2(dx * 1.3, dy * 1.3, dz * 1.3) * 0.7, wy = noise2(dx * 1.3 + 7, dy * 1.3, dz * 1.3) * 0.7, wz = noise2(dx * 1.3, dy * 1.3 + 9, dz * 1.3) * 0.7;
      const a1 = Math.abs(noise(dx * q + wx, dy * q + wy, dz * q + wz));
      const a2 = Math.abs(noise(dx * q * 1.9 + wz + 3, dy * q * 1.9 + wx, dz * q * 1.9 + wy));
      const groove = Math.max(1 - smooth(0.03, 0.21, a1), 0.22 * (1 - smooth(0.0, 0.1, a2)));
      const crown = smooth(0.12, 0.55, a1);
      const folds = 1 - groove;
      // Sillon latéral (scissure de Sylvius)
      const syl = Math.exp(-((dy - (-0.08 + 0.32 * dz)) ** 2) / 0.004) * smooth(-0.45, 0.0, dz) * (1 - smooth(0.45, 0.8, dz)) * smooth(0.45, 0.75, Math.abs(dx));
      const disp = 0.03 * crown - 0.06 * groove - 0.05 * syl - 0.2 * fis;
      const len = Math.hypot(x, y, z) || 1;
      const k = 1 + disp / len;
      pos.setXYZ(i, x * k, y * k, z * k);
      // Couleur : noir brillant, or dans les sillons de l'hémisphère droit (effet circuit)
            const g = sx > 0 ? smooth(0.5, 0.92, groove) * (0.8 + 0.2 * smooth(-0.6, 0.6, dz)) : smooth(0.6, 1, groove) * 0.12;
      const m = clamp(g + (sx > 0 ? syl * 0.8 : 0), 0, 1);
      col[i * 3] = black[0] + (gold[0] - black[0]) * m;
      col[i * 3 + 1] = black[1] + (gold[1] - black[1]) * m;
      col[i * 3 + 2] = black[2] + (gold[2] - black[2]) * m;
    }
    geo.setAttribute("color", new T.BufferAttribute(col, 3));
    geo.computeVertexNormals();
    return geo;
  }
  function cerebellumGeometry(T, seg) {
    const geo = new T.SphereGeometry(1, seg, Math.round(seg * 0.6));
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const sx = x >= 0 ? 1 : -1;
      const groove = Math.sin(y * 26 + Math.sin(x * 5) * 0.6) * 0.022;
      const mid = Math.exp(-((x / 0.08) ** 2)) * 0.12;
      const k = 1 + groove - mid;
      pos.setXYZ(i, (x * 0.46 + sx * 0.02) * k, y * 0.24 * k, z * 0.3 * k);
    }
    geo.computeVertexNormals();
    return geo;
  }

  function build(T, host, opts) {
    const small = Math.min(host.clientWidth, host.clientHeight) < 420 || window.innerWidth < 760;
    const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.6 : 1.8));
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setClearColor(0x000000, 0);
    const cv = renderer.domElement;
    cv.className = "h3-gl";
    cv.setAttribute("aria-hidden", "true");
    host.appendChild(cv);

    const scene = new T.Scene();
    const pm = new T.PMREMGenerator(renderer);
    const env = pm.fromScene(new T.RoomEnvironment(), 0.035).texture;
    scene.environment = env;
    pm.dispose();

    const camera = new T.PerspectiveCamera(30, 1, 0.1, 60);
    const rig = new T.Group(); scene.add(rig);
    const brainG = new T.Group(); rig.add(brainG);

    const seg = small ? 200 : 340;
    const brainMat = new T.MeshPhysicalMaterial({ vertexColors: true, metalness: 0.5, roughness: 0.25, clearcoat: 0.55, clearcoatRoughness: 0.1, envMapIntensity: 0.8 });
    // Or métallique dans les sillons, laque noire ailleurs (masque lu dans la couleur du sommet)
    brainMat.onBeforeCompile = sh => {
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\n  float goldMask = smoothstep(0.08, 0.45, vColor.r);\n  metalnessFactor = mix(0.08, 1.0, goldMask);")
        .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n  roughnessFactor = mix(0.2, 0.28, smoothstep(0.08, 0.45, vColor.r));")
        .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n  totalEmissiveRadiance += vec3(0.42, 0.26, 0.05) * smoothstep(0.08, 0.45, vColor.r);");
    };
    const brain = new T.Mesh(brainGeometry(T, seg), brainMat);
    brainG.add(brain);
    const cereb = new T.Mesh(cerebellumGeometry(T, small ? 70 : 110), new T.MeshPhysicalMaterial({ color: 0x0b0b0d, metalness: 0.7, roughness: 0.34, clearcoat: 0.7 }));
    cereb.position.set(0, -0.36, -0.62); cereb.rotation.x = 0.25;
    brainG.add(cereb);
    const stem = new T.Mesh(new T.CylinderGeometry(0.1, 0.07, 0.55, 24), new T.MeshPhysicalMaterial({ color: 0x0d0d10, metalness: 0.6, roughness: 0.4 }));
    stem.position.set(0, -0.6, -0.32); stem.rotation.x = 0.35;
    brainG.add(stem);
    brainG.rotation.set(0.32, -0.9, 0); brainG.scale.setScalar(1.0);

    // Anneaux d'or en orbite
    const goldMat = new T.MeshStandardMaterial({ color: 0xE7B04A, metalness: 1, roughness: 0.22, emissive: 0x3A2402, envMapIntensity: 1.4 });
    const ring1 = new T.Mesh(new T.TorusGeometry(1.62, 0.012, 12, 240), goldMat);
    const ring2 = new T.Mesh(new T.TorusGeometry(1.84, 0.007, 10, 240), goldMat);
    ring1.rotation.set(1.28, 0.1, -0.35); ring2.rotation.set(1.18, -0.2, 0.3);
    rig.add(ring1, ring2);

    // Bougies : tendance haussière qui tourne autour du cerveau
    const N = small ? 34 : 56;
    const body = new T.BoxGeometry(1, 1, 1);
    const bullM = new T.MeshStandardMaterial({ color: 0xE3A83C, metalness: 0.9, roughness: 0.28, envMapIntensity: 1.3 });
    const bearM = new T.MeshPhysicalMaterial({ color: 0x111114, metalness: 0.6, roughness: 0.25, clearcoat: 1 });
    const candles = [];
    const rnd = makeNoise(5);
    let price = 0;
    for (let i = 0; i < N; i++) {
      const up = rnd(i * 0.37, 1.3, 2.1) > -0.28;
      const h = 0.14 + Math.abs(rnd(i * 0.9, 4.1, 0.2)) * 0.45;
      price += (up ? 1 : -1) * h * 0.55 + 0.012;
      candles.push({ up, h, base: price });
    }
    const minP = Math.min(...candles.map(c => c.base)), maxP = Math.max(...candles.map(c => c.base));
    const imB = new T.InstancedMesh(body, bullM, N), imR = new T.InstancedMesh(body, bearM, N);
    const wkB = new T.InstancedMesh(body, bullM, N), wkR = new T.InstancedMesh(body, bearM, N);
    rig.add(imB, imR, wkB, wkR);
    const Q = new T.Object3D(), Wk = new T.Object3D();
    const R = 2.35;
    candles.forEach((c, i) => {
      const a = -0.55 + (i / (N - 1)) * 2.2;               // arc derrière et à droite du cerveau
      c.x = Math.sin(a) * R * 1.15; c.z = -Math.cos(a) * R * 0.75 - 0.25;
      c.y = -1.15 + ((c.base - minP) / ((maxP - minP) || 1)) * 2.7;
      c.w = 0.1; c.delay = i / N;
    });
    function placeCandles(t) {
      let ib = 0, ir = 0;
      candles.forEach(c => {
        const g = smooth(c.delay * 0.9, c.delay * 0.9 + 0.25, t);    // apparition en cascade
        const hh = Math.max(0.0001, c.h * g);
        Q.position.set(c.x, c.y, c.z); Q.rotation.set(0, 0, 0); Q.scale.set(c.w, hh, c.w); Q.updateMatrix();
        const wick = Wk;
        wick.position.set(c.x, c.y, c.z); wick.scale.set(0.016, Math.max(0.0001, (c.h + 0.16) * g), 0.012); wick.updateMatrix();
        if (c.up) { imB.setMatrixAt(ib, Q.matrix); wkB.setMatrixAt(ib, wick.matrix); ib++; }
        else { imR.setMatrixAt(ir, Q.matrix); wkR.setMatrixAt(ir, wick.matrix); ir++; }
      });
      imB.count = wkB.count = ib; imR.count = wkR.count = ir;
      imB.instanceMatrix.needsUpdate = imR.instanceMatrix.needsUpdate = wkB.instanceMatrix.needsUpdate = wkR.instanceMatrix.needsUpdate = true;
    }

    // Poussière d'or
    const P = small ? 140 : 260, pp = new Float32Array(P * 3);
    for (let i = 0; i < P; i++) {
      const a = Math.random() * Math.PI * 2, r = 1.2 + Math.random() * 1.9;
      pp[i * 3] = Math.cos(a) * r; pp[i * 3 + 1] = (Math.random() - 0.5) * 2.4; pp[i * 3 + 2] = Math.sin(a) * r * 0.7;
    }
    const pg = new T.BufferGeometry(); pg.setAttribute("position", new T.BufferAttribute(pp, 3));
    const dust = new T.Points(pg, new T.PointsMaterial({ color: 0xD9A03A, size: small ? 0.026 : 0.02, transparent: true, opacity: 0.85, depthWrite: false }));
    rig.add(dust);

    // Lumières : clé chaude, contre-jour doré
    const key = new T.DirectionalLight(0xffffff, 2.2); key.position.set(3, 4, 5); scene.add(key);
    const rim = new T.PointLight(0xFFB648, 18, 9, 1.6); rim.position.set(-1.8, 1.2, -2.2); scene.add(rim);
    const rim2 = new T.PointLight(0xFFD58A, 10, 8, 1.6); rim2.position.set(2.4, -0.6, -1.5); scene.add(rim2);
    scene.add(new T.HemisphereLight(0xffffff, 0x2a2018, 0.6));

    // ---------- Mise en scène ----------
    let W = 1, H = 1, offX = 0;
    function resize() {
      W = host.clientWidth || 1; H = host.clientHeight || 1;
      renderer.setSize(W, H, false);
      cv.style.width = W + "px"; cv.style.height = H + "px";
      camera.aspect = W / H;
      // Sur grand écran, le sujet se place à droite du texte
      offX = camera.aspect > 1.25 ? Math.min(2.3, (camera.aspect - 1) * 1.45) : 0;
      camera.fov = camera.aspect < 1 ? 38 : 30;
      camera.updateProjectionMatrix();
    }
    resize();

    const still = !!opts.still;
    let t0 = performance.now(), raf = 0, running = false, visible = true, mx = 0, my = 0, tx = 0, ty = 0, scrollP = 0;
    const INTRO = 2.6;
    function frame(now) {
      const t = still ? 99 : (now - t0) / 1000;
      const intro = smooth(0, INTRO, t);
      const ease = 1 - Math.pow(1 - intro, 3);
      tx += (mx - tx) * 0.05; ty += (my - ty) * 0.05;
      // Caméra : travelling avant puis légère respiration ; le défilement fait tourner la scène
      const dist = 9.2 - 3.5 * ease + scrollP * 0.9;
      const orb = -0.35 + 0.35 * ease + tx * 0.18 + scrollP * 0.55;
      camera.position.set(Math.sin(orb) * dist, 0.35 - 0.2 * ease + ty * 0.25 + scrollP * 0.6, Math.cos(orb) * dist);
      camera.lookAt(0, 0.05 + scrollP * 0.25, 0);
      rig.position.x = offX;
      // Le cerveau pivote doucement pour montrer la face dorée
      brainG.rotation.y = -0.25 - 0.7 * ease + Math.sin(t * 0.35) * 0.2 * intro;
      brainG.position.y = Math.sin(t * 0.8) * 0.035;
      ring1.rotation.z = -0.35 + t * 0.12; ring2.rotation.z = 0.3 - t * 0.09;
      rig.rotation.y = Math.sin(t * 0.12) * 0.06;
      dust.rotation.y = t * 0.03;
      placeCandles(still ? 99 : t / INTRO);
      renderer.render(scene, camera);
      if (running) raf = requestAnimationFrame(frame);
    }
    function start() { if (still || running || !visible || document.hidden) return; running = true; raf = requestAnimationFrame(frame); }
    function stop() { running = false; cancelAnimationFrame(raf); }

    const onMove = e => { const r = host.getBoundingClientRect(); mx = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1); my = clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1); };
    const onScroll = () => { const r = host.getBoundingClientRect(); scrollP = clamp(-r.top / Math.max(1, r.height), 0, 1); if (still) frame(performance.now()); };
    const onVis = () => document.hidden ? stop() : start();
    let ro = null;
    const onResize = () => { resize(); if (!running) frame(performance.now()); };
    if (window.ResizeObserver) { ro = new ResizeObserver(onResize); ro.observe(host); } else window.addEventListener("resize", onResize);
    const io = window.IntersectionObserver ? new IntersectionObserver(es => { visible = es[0].isIntersecting; visible ? start() : stop(); }, { threshold: 0.02 }) : null;
    if (io) io.observe(host);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVis);

    frame(performance.now());
    start();
    return function dispose() {
      stop();
      if (io) io.disconnect();
      if (ro) ro.disconnect(); else window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVis);
      scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => m.dispose()); });
      body.dispose(); env.dispose(); renderer.dispose();
      if (renderer.forceContextLoss) renderer.forceContextLoss();
      cv.remove();
    };
  }

  /* Monte la scène dans `host`. Renvoie une fonction de nettoyage. */
  M.Hero3D = {
    mount(host) {
      let dead = false, dispose = null;
      const motionOff = document.documentElement.getAttribute("data-motion") === "off" || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
      if (!host || !webglOK()) return () => {};
      loadLib().then(T => {
        if (dead || !host.isConnected) return;
        try {
          dispose = build(T, host, { still: motionOff });
          requestAnimationFrame(() => host.classList.add("gl-on"));
        } catch (e) { console.warn("Bannière 3D indisponible", e); }
      }).catch(() => {});
      return () => { dead = true; if (dispose) dispose(); };
    }
  };
})();
