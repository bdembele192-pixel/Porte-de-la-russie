/* Bannière d'accueil en 3D (thème « Ivoire & Or ») : cerveau noir et or, bougies, anneaux.
   Three.js est chargé seulement sur l'accueil. Sans WebGL ou avec les animations coupées,
   l'image fixe (affiche) reste à l'écran. */
window.M = window.M || {};
(function () {
  const LIB = "js/vendor/three-hero-0.187.min.js", FOLDS = "js/hero3d-folds.js";
  let libPromise = null;
  function addScript(src, test) {
    if (test()) return Promise.resolve();
    return new Promise((ok, ko) => {
      const s = document.createElement("script");
      s.src = src; s.async = true;
      s.onload = () => test() ? ok() : ko(new Error(src));
      s.onerror = () => ko(new Error(src));
      document.head.appendChild(s);
    });
  }
  function loadLib() {
    if (!libPromise) libPromise = Promise.all([addScript(LIB, () => !!window.THREE3), addScript(FOLDS, () => !!window.BRAIN_FOLDS)])
      .then(() => window.THREE3).catch(e => { libPromise = null; throw e; });
    return libPromise;
  }

  // ---------- Circonvolutions pré-calculées (réaction-diffusion sur une sphère de Fibonacci) ----------
  let foldCache = null;
  function foldSampler() {
    if (foldCache) return foldCache;
    const F = window.BRAIN_FOLDS, N = F.n;
    const dec = b => { const t = atob(b), a = new Float32Array(t.length); for (let i = 0; i < t.length; i++) a[i] = t.charCodeAt(i) / 255; return a; };
    const pts = new Float32Array(N * 3), G = 36, cells = new Map(), ga = Math.PI * (3 - Math.sqrt(5));
    const key = (x, y, z) => ((x * G + y) * G + z);
    const cell = v => Math.min(G - 1, Math.max(0, Math.floor((v + 1) / 2 * G)));
    for (let i = 0; i < N; i++) {
      const y = 1 - 2 * (i + 0.5) / N, r = Math.sqrt(1 - y * y), ph = i * ga;
      const x = Math.cos(ph) * r, z = Math.sin(ph) * r;
      pts[i * 3] = x; pts[i * 3 + 1] = y; pts[i * 3 + 2] = z;
      const k = key(cell(x), cell(y), cell(z));
      let c = cells.get(k); if (!c) cells.set(k, c = []); c.push(i);
    }
    const R2 = Math.pow(2.1 * Math.sqrt(4 * Math.PI / N), 2);
    // Moyenne pondérée (gaussienne) des points voisins d'une direction de la sphère
    function at(field, x, y, z) {
      const cx = cell(x), cy = cell(y), cz = cell(z);
      let sw = 0, sv = 0;
      for (let a = cx - 1; a <= cx + 1; a++) for (let b = cy - 1; b <= cy + 1; b++) for (let c = cz - 1; c <= cz + 1; c++) {
        if (a < 0 || b < 0 || c < 0 || a >= G || b >= G || c >= G) continue;
        const l = cells.get(key(a, b, c)); if (!l) continue;
        for (const i of l) {
          const dx = pts[i * 3] - x, dy = pts[i * 3 + 1] - y, dz = pts[i * 3 + 2] - z, d2 = dx * dx + dy * dy + dz * dz;
          if (d2 > R2) continue;
          const w = Math.exp(-3 * d2 / R2); sw += w; sv += w * field[i];
        }
      }
      return sw ? sv / sw : 0.5;
    }
    return foldCache = { R: dec(F.R), L: dec(F.L), at };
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

  // ---------- Le cerveau : deux hémisphères séparés par la scissure ----------
  // Chaque hémisphère part d'une sphère : profil de cerveau (lobes frontal, pariétal, occipital,
  // temporal), face interne aplatie, puis circonvolutions tracées comme les lignes de niveau
  // d'un champ de bruit lisse (bandes sinueuses de largeur régulière, sillons fins et profonds).
  const gauss = (v, w) => Math.exp(-(v * v) / (w * w));
  function hemisphereGeometry(T, seg, side, goldSide) {
    const FS = foldSampler(), field = side > 0 ? FS.R : FS.L;
    const geo = new T.SphereGeometry(1, seg, Math.round(seg * 0.75));
    const pos = geo.attributes.position, n = pos.count;
    const col = new Float32Array(n * 3);
    const gold = [0.82, 0.46, 0.08];   // espace linéaire
    for (let i = 0; i < n; i++) {
      const ux = pos.getX(i), uy = pos.getY(i), uz = pos.getZ(i);
      // Profil latéral : dôme haut, front arrondi, arrière un peu pointé vers le bas
      // Coupe en « D » : face interne plate (pressée contre la scissure), sommet près du milieu
      const lat = smooth(-0.3, 1, ux);
      const X0 = ux * (0.52 + 0.33 * (1 - smooth(-0.6, 0.2, ux)));
      let X = 0.5 * (X0 - 0.47 + Math.sqrt((X0 + 0.47) ** 2 + 0.01));
      X *= 1 + 0.12 * lat * Math.max(-uy, 0);
      let Y = uy * 0.72 * (uy > 0 ? 1 - 0.32 * lat * uy : 1), Z = uz * 0.98;
      Y += 0.1 * gauss(uz + 0.15, 0.7) * Math.max(uy, 0);             // sommet pariétal
      Z += 0.06 * gauss(uy - 0.1, 0.6) * Math.max(uz, 0);             // lobe frontal
      if (uz < -0.4) Y -= 0.12 * (-uz - 0.4) * (uy > 0 ? 0.4 : 1);    // occipital
      // Base aplatie, sauf le lobe temporal qui descend sur le côté, à l'avant
      const temporal = gauss(uz - 0.12, 0.42) * lat;
      const floor = -0.26 - 0.2 * temporal;
      if (Y < floor) Y = floor + (Y - floor) * 0.28;
      X += 0.06 * temporal * gauss(uy + 0.5, 0.4);
      // Scissure de Sylvius : sillon profond entre lobe temporal et lobes frontal/pariétal
      const sylLine = uy - (-0.28 + 0.42 * (0.35 - uz));
      const syl = gauss(sylLine, 0.07) * gauss(uz - 0.05, 0.42) * lat;
      // Circonvolutions : sillon fin au cœur des bandes sombres du labyrinthe, gyrus arrondi ailleurs
      const fv = FS.at(field, ux, uy, uz);
      const groove = 1 - smooth(0.0, 0.17, fv);
      const crest = smooth(0.04, 0.42, fv);
      const medial = 0.4 + 0.6 * smooth(-0.7, -0.2, ux);              // face interne moins plissée
      const disp = medial * (0.03 * crest - 0.075 * groove) - 0.07 * syl;
      const len = Math.hypot(X, Y, Z) || 1, k = 1 + disp / len;
      pos.setXYZ(i, X * k + 0.5, Y * k, Z * k);
      // Or : fines lignes dans les sillons de l'hémisphère « or »
      let m = 0;
      if (goldSide) m = smooth(-0.5, -0.1, ux) * (1 - smooth(0.02, 0.16, fv));
      m = clamp(m, 0, 1);
      // Occlusion : sommets des gyrus en anthracite, fond des sillons noir profond
      const ao = 0.002 + 0.01 * crest;
      col[i * 3] = ao + (gold[0] - ao) * m;
      col[i * 3 + 1] = ao + (gold[1] - ao) * m;
      col[i * 3 + 2] = ao * 1.12 + (gold[2] - ao * 1.12) * m;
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

    const seg = small ? 180 : 280;
    const brainMat = new T.MeshPhysicalMaterial({ vertexColors: true, metalness: 0.5, roughness: 0.25, clearcoat: 0.55, clearcoatRoughness: 0.1, envMapIntensity: 0.8 });
    // Or métallique dans les sillons, laque noire ailleurs (masque lu dans la couleur du sommet)
    brainMat.onBeforeCompile = sh => {
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\n  float goldMask = smoothstep(0.08, 0.45, vColor.r);\n  metalnessFactor = mix(0.08, 1.0, goldMask);")
        .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n  roughnessFactor = mix(0.2, 0.28, smoothstep(0.08, 0.45, vColor.r));")
        .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n  totalEmissiveRadiance += vec3(0.42, 0.26, 0.05) * smoothstep(0.08, 0.45, vColor.r);");
    };
    const hemiR = new T.Mesh(hemisphereGeometry(T, seg, 1, true), brainMat);
    const hemiL = new T.Mesh(hemisphereGeometry(T, seg, -1, false), brainMat);
    hemiL.scale.x = -1;   // hémisphère gauche = miroir (Three.js garde les faces dans le bon sens)
    brainG.add(hemiR, hemiL);
    const cereb = new T.Mesh(cerebellumGeometry(T, small ? 70 : 110), new T.MeshPhysicalMaterial({ color: 0x0b0b0d, metalness: 0.7, roughness: 0.34, clearcoat: 0.7 }));
    cereb.position.set(0, -0.36, -0.66); cereb.rotation.x = 0.3; cereb.scale.set(1.05, 1.1, 1.05);
    brainG.add(cereb);
    const stem = new T.Mesh(new T.CylinderGeometry(0.1, 0.07, 0.55, 24), new T.MeshPhysicalMaterial({ color: 0x0d0d10, metalness: 0.6, roughness: 0.4 }));
    stem.position.set(0, -0.56, -0.3); stem.rotation.x = 0.4;
    brainG.add(stem);
    brainG.rotation.set(0.36, -0.6, 0); brainG.scale.setScalar(1.0);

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
      brainG.rotation.y = -0.4 - 0.85 * ease + Math.sin(t * 0.35) * 0.18 * intro;
      brainG.rotation.x = 0.36 + Math.sin(t * 0.27) * 0.05 * intro;
      brainG.position.y = Math.sin(t * 0.8) * 0.035;
      ring1.rotation.z = -0.35 + t * 0.12; ring2.rotation.z = 0.3 - t * 0.09;
      rig.rotation.y = Math.sin(t * 0.12) * 0.06;
      dust.rotation.y = t * 0.03;
      placeCandles(still ? 99 : t / INTRO);
      if (opts.pose) { brainG.rotation.set(opts.pose[0], opts.pose[1], 0); rig.position.x = 0; ring1.visible = ring2.visible = imB.visible = imR.visible = wkB.visible = wkR.visible = dust.visible = !opts.solo; }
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
    mount(host, extra) {
      let dead = false, dispose = null;
      const motionOff = document.documentElement.getAttribute("data-motion") === "off" || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
      if (!host || !webglOK()) return () => {};
      loadLib().then(T => {
        if (dead || !host.isConnected) return;
        try {
          dispose = build(T, host, Object.assign({ still: motionOff }, extra));
          requestAnimationFrame(() => host.classList.add("gl-on"));
        } catch (e) { console.warn("Bannière 3D indisponible", e); }
      }).catch(() => {});
      return () => { dead = true; if (dispose) dispose(); };
    }
  };
})();
