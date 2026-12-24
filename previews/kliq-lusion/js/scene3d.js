/* KLIQ | КЛИК — Three.js 3D Studio Mass, Scroll Tunnel, Blue Room & Finale */
(function () {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile = window.innerWidth < 820;

  if (typeof THREE === "undefined") {
    window.KLIQ_3D = { setTunnelProgress: function () {} };
    return;
  }

  // Create rich studio softbox environment texture via PMREMGenerator
  function createStudioEnv(renderer) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x141828);

    const panels = [
      { pos: [0, 8, 4], rot: [Math.PI / 2.4, 0, 0], size: [14, 10], color: 0xffffff },
      { pos: [-9, 2, 5], rot: [0, Math.PI / 2.4, 0], size: [10, 10], color: 0xc9d8ff },
      { pos: [9, -2, 6], rot: [0, -Math.PI / 2.4, 0], size: [10, 8], color: 0x5c78ff },
      { pos: [0, -8, 2], rot: [-Math.PI / 2, 0, 0], size: [12, 12], color: 0x1e2648 }
    ];
    panels.forEach((p) => {
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(p.size[0], p.size[1]),
        new THREE.MeshBasicMaterial({ color: p.color, side: THREE.DoubleSide })
      );
      mesh.position.set(...p.pos);
      mesh.rotation.set(...p.rot);
      envScene.add(mesh);
    });
    const rt = pmrem.fromScene(envScene, 0.04);
    pmrem.dispose();
    return rt.texture;
  }

  // Build sculpted Lusion-style 3D hollow-ended cross prism (Group of 3 axes)
  function createSculptedCrossGroup(material, darkCapMat) {
    const g = new THREE.Group();
    const cylGeo = new THREE.CylinderGeometry(0.42, 0.42, 2.25, 22, 1, false);
    const capGeo = new THREE.CylinderGeometry(0.16, 0.16, 2.28, 16);

    const ax1 = new THREE.Mesh(cylGeo, material);
    const ax2 = new THREE.Mesh(cylGeo, material);
    ax2.rotation.z = Math.PI / 2;
    const ax3 = new THREE.Mesh(cylGeo, material);
    ax3.rotation.x = Math.PI / 2;

    const c1 = new THREE.Mesh(capGeo, darkCapMat);
    const c2 = new THREE.Mesh(capGeo, darkCapMat);
    c2.rotation.z = Math.PI / 2;
    const c3 = new THREE.Mesh(capGeo, darkCapMat);
    c3.rotation.x = Math.PI / 2;

    g.add(ax1, ax2, ax3, c1, c2, c3);
    return g;
  }

  // =========================================================================
  // 1. HERO 3D PHYSICAL MASS SCENE
  // =========================================================================
  function initHeroScene() {
    const canvas = document.getElementById("heroCanvas");
    const stage = document.getElementById("heroStage");
    if (!canvas || !stage) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
    } catch (e) {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x141722);
    const envMap = createStudioEnv(renderer);
    scene.environment = envMap;

    const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 100);
    camera.position.set(0, 0, 13.5);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(6, 9, 10);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x6e8bff, 1.4);
    rimLight.position.set(-8, -5, 6);
    scene.add(rimLight);

    const amb = new THREE.AmbientLight(0xdce4ff, 0.55);
    scene.add(amb);

    // Palette matching Lusion + KLIQ (porcelain white, ultramarine, obsidian, 3 warm accents)
    const matPorcelain = new THREE.MeshPhysicalMaterial({ color: 0xeef1fa, roughness: 0.16, metalness: 0.04, clearcoat: 0.85, clearcoatRoughness: 0.14 });
    const matUltra = new THREE.MeshPhysicalMaterial({ color: 0x1e32f0, roughness: 0.18, metalness: 0.06, clearcoat: 0.9, clearcoatRoughness: 0.12 });
    const matObsidian = new THREE.MeshPhysicalMaterial({ color: 0x151824, roughness: 0.14, metalness: 0.2, clearcoat: 1.0, clearcoatRoughness: 0.08 });
    const matIndigo = new THREE.MeshPhysicalMaterial({ color: 0x16256b, roughness: 0.2, metalness: 0.1, clearcoat: 0.8 });
    const matAccent = new THREE.MeshPhysicalMaterial({ color: 0xff5b00, roughness: 0.2, metalness: 0.05, clearcoat: 0.85 });
    const matHole = new THREE.MeshStandardMaterial({ color: 0x090b12, roughness: 0.7 });

    const count = isMobile ? 22 : 44;
    const bodies = [];
    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    for (let i = 0; i < count; i++) {
      let mat = matPorcelain;
      if (i % 9 === 0 && i < 27) mat = matAccent;
      else if (i % 4 === 1) mat = matUltra;
      else if (i % 4 === 2) mat = matObsidian;
      else if (i % 4 === 3) mat = matIndigo;

      const mesh = createSculptedCrossGroup(mat, matHole);
      const scale = 0.78 + (i % 5) * 0.13;
      mesh.scale.setScalar(scale);

      const angle = (i / count) * Math.PI * 2 * 3.1;
      const rad = 1.2 + Math.sqrt(i / count) * (isMobile ? 4.4 : 6.6);
      const x = Math.cos(angle) * rad * 1.45;
      const y = Math.sin(angle) * rad * 0.72;
      const z = ((i % 7) - 3) * 0.85;

      mesh.position.set(x, y, z);
      mesh.rotation.set(i * 0.7, i * 1.1, i * 0.4);
      worldGroup.add(mesh);

      bodies.push({
        mesh,
        home: new THREE.Vector3(x, y, z),
        vel: new THREE.Vector3(),
        rotVel: new THREE.Vector3((Math.random() - 0.5) * 0.012, (Math.random() - 0.5) * 0.012, (Math.random() - 0.5) * 0.01),
        radius: 1.32 * scale
      });
    }

    const pointer = new THREE.Vector3(999, 999, 0);
    let pointerActive = false;

    function updatePointer(clientX, clientY) {
      const rect = stage.getBoundingClientRect();
      const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((clientY - rect.top) / rect.height) * 2 - 1);
      pointer.set(nx * 8.2, ny * 4.6, 1.0);
      pointerActive = true;
    }

    stage.addEventListener("pointermove", (e) => updatePointer(e.clientX, e.clientY));
    stage.addEventListener("pointerleave", () => { pointerActive = false; });

    function resize() {
      const w = stage.clientWidth || 1280;
      const h = stage.clientHeight || 560;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }
    resize();
    window.addEventListener("resize", resize);

    let isVisible = true;
    new IntersectionObserver((entries) => {
      isVisible = entries[0].isIntersecting;
    }, { threshold: 0.01 }).observe(stage);

    const diff = new THREE.Vector3();
    let clock = 0;

    function tick() {
      requestAnimationFrame(tick);
      if (!isVisible) return;
      clock += 0.016;

      if (!prefersReduced) {
        for (let i = 0; i < bodies.length; i++) {
          const b = bodies[i];
          const p = b.mesh.position;

          // Gentle breathing target around home
          const tx = b.home.x + Math.sin(clock * 0.7 + i) * 0.25;
          const ty = b.home.y + Math.cos(clock * 0.6 + i * 1.3) * 0.22;
          const tz = b.home.z + Math.sin(clock * 0.5 + i * 0.7) * 0.2;

          b.vel.x += (tx - p.x) * 0.022;
          b.vel.y += (ty - p.y) * 0.022;
          b.vel.z += (tz - p.z) * 0.022;

          // Cursor physical repulsion
          if (pointerActive) {
            diff.subVectors(p, pointer);
            const dist = diff.length();
            if (dist < 4.2 && dist > 0.001) {
              const force = (1 - dist / 4.2) * 0.42;
              diff.normalize();
              b.vel.addScaledVector(diff, force);
              b.rotVel.x += diff.y * 0.008;
              b.rotVel.y -= diff.x * 0.008;
            }
          }
        }

        // Pairwise soft collision separation
        for (let i = 0; i < bodies.length; i++) {
          for (let j = i + 1; j < bodies.length; j++) {
            const a = bodies[i], b = bodies[j];
            diff.subVectors(b.mesh.position, a.mesh.position);
            const minD = (a.radius + b.radius) * 0.78;
            const d2 = diff.lengthSq();
            if (d2 < minD * minD && d2 > 0.0001) {
              const d = Math.sqrt(d2);
              const push = ((minD - d) / minD) * 0.09;
              diff.divideScalar(d);
              a.vel.addScaledVector(diff, -push);
              b.vel.addScaledVector(diff, push);
            }
          }
        }

        for (let i = 0; i < bodies.length; i++) {
          const b = bodies[i];
          b.vel.multiplyScalar(0.86);
          b.mesh.position.add(b.vel);
          b.rotVel.multiplyScalar(0.96);
          b.mesh.rotation.x += 0.0035 + b.rotVel.x;
          b.mesh.rotation.y += 0.0042 + b.rotVel.y;
          b.mesh.rotation.z += b.rotVel.z;
        }
      }

      renderer.render(scene, camera);
    }
    tick();
  }

  // =========================================================================
  // 2. ACT 4: 3D SCROLL-DRIVEN COLOR-CHANGING TUNNEL (Lusion signature!)
  // =========================================================================
  let tunnelProgress = 0;

  function initTunnelScene() {
    const canvas = document.getElementById("tunnelCanvas");
    const section = document.getElementById("tunnel");
    if (!canvas || !section) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
    } catch (e) {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.2 : 1.6));

    const scene = new THREE.Scene();
    const bgColor = new THREE.Color(0x0a0b10);
    scene.background = bgColor;
    scene.fog = new THREE.FogExp2(0x0a0b10, 0.036);

    const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 140);
    camera.position.set(0, 0, 6);

    const rings = [];
    const ringCount = isMobile ? 22 : 34;
    const spacing = 3.2;

    const frameMat = new THREE.LineBasicMaterial({ color: 0x4c68ff, transparent: true, opacity: 0.85 });
    const glowMat = new THREE.MeshBasicMaterial({ color: 0x2e44ff, transparent: true, opacity: 0.22, wireframe: false, side: THREE.DoubleSide });
    const prismMat = new THREE.MeshStandardMaterial({ color: 0xeef1fa, roughness: 0.2, metalness: 0.5 });

    const dirLight = new THREE.DirectionalLight(0xffffff, 2.0);
    dirLight.position.set(0, 4, 8);
    scene.add(dirLight);
    const ptLight = new THREE.PointLight(0x2e44ff, 6, 42);
    scene.add(ptLight);

    // Architectural rectangular mirror-portal frames
    const boxEdges = new THREE.EdgesGeometry(new THREE.BoxGeometry(10.5, 6.4, 0.25));
    const innerRingGeo = new THREE.RingGeometry(4.6, 4.78, 4);

    for (let i = 0; i < ringCount; i++) {
      const group = new THREE.Group();
      const edges = new THREE.LineSegments(boxEdges, frameMat);
      const plate = new THREE.Mesh(innerRingGeo, glowMat);
      plate.rotation.z = Math.PI / 4;
      group.add(edges, plate);

      // Small sculpted shards along tunnel walls (Lusion mirror reflections)
      if (i % 2 === 0) {
        const shard = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 1.4), prismMat);
        const side = (i % 4 === 0) ? 1 : -1;
        shard.position.set(side * (3.6 + (i % 3) * 0.4), ((i % 5) - 2) * 0.9, 0);
        group.add(shard);
      }

      group.position.z = -i * spacing;
      scene.add(group);
      rings.push(group);
    }

    // Center hero emblem flying ahead inside the tunnel
    const heroCross = createSculptedCrossGroup(
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.16, metalness: 0.25 }),
      new THREE.MeshStandardMaterial({ color: 0x0a0b10 })
    );
    heroCross.scale.setScalar(0.75);
    scene.add(heroCross);

    const paletteStops = [
      { bg: new THREE.Color(0x0a0b10), line: new THREE.Color(0x5a70ff), light: new THREE.Color(0x3a54ff) },
      { bg: new THREE.Color(0x101c52), line: new THREE.Color(0x7c96ff), light: new THREE.Color(0x2e44ff) },
      { bg: new THREE.Color(0x241208), line: new THREE.Color(0xff7a29), light: new THREE.Color(0xff5b00) },
      { bg: new THREE.Color(0x16256b), line: new THREE.Color(0xdde4ff), light: new THREE.Color(0x2e44ff) }
    ];

    let mx = 0, my = 0;
    window.addEventListener("pointermove", (e) => {
      mx = (e.clientX / window.innerWidth - 0.5) * 1.4;
      my = -(e.clientY / window.innerHeight - 0.5) * 0.9;
    });

    function resize() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }
    resize();
    window.addEventListener("resize", resize);

    let isVisible = false;
    new IntersectionObserver((entries) => {
      isVisible = entries[0].isIntersecting;
    }, { threshold: 0.01 }).observe(section);

    let smoothP = 0;
    const tmpBg = new THREE.Color();
    const tmpLine = new THREE.Color();
    const tmpLight = new THREE.Color();

    function tick() {
      requestAnimationFrame(tick);
      if (!isVisible) return;

      smoothP += (tunnelProgress - smoothP) * 0.09;
      const totalLen = ringCount * spacing;
      const travel = smoothP * totalLen * 0.85;

      // Interpolate tunnel color across 4 cinematic phases
      const scaled = smoothP * (paletteStops.length - 1);
      const idx = Math.min(paletteStops.length - 2, Math.floor(scaled));
      const frac = scaled - idx;
      tmpBg.copy(paletteStops[idx].bg).lerp(paletteStops[idx + 1].bg, frac);
      tmpLine.copy(paletteStops[idx].line).lerp(paletteStops[idx + 1].line, frac);
      tmpLight.copy(paletteStops[idx].light).lerp(paletteStops[idx + 1].light, frac);

      scene.background.copy(tmpBg);
      scene.fog.color.copy(tmpBg);
      frameMat.color.copy(tmpLine);
      glowMat.color.copy(tmpLight);
      ptLight.color.copy(tmpLight);

      camera.position.x += (mx - camera.position.x) * 0.06;
      camera.position.y += (my - camera.position.y) * 0.06;
      camera.rotation.z = Math.sin(smoothP * Math.PI * 2) * 0.14;

      for (let i = 0; i < rings.length; i++) {
        let z = -i * spacing + travel;
        while (z > 8) z -= totalLen;
        while (z < -totalLen + 8) z += totalLen;
        rings[i].position.z = z;
        rings[i].rotation.z = Math.sin(smoothP * 4 + i * 0.18) * 0.18;
      }

      heroCross.position.set(mx * 0.4, my * 0.3, -5.5);
      heroCross.rotation.x += 0.01;
      heroCross.rotation.y += 0.014;
      ptLight.position.set(mx * 2, my * 2, -2);

      renderer.render(scene, camera);
    }
    tick();
  }

  // =========================================================================
  // 3. ACT 5 & ACT 6: LIGHTWEIGHT ARCHITECTURAL 2D CANVAS BACKDROPS
  //    (Floating porcelain rings in Blue Room + 3D crosses in Finale)
  // =========================================================================
  function initBlueRoomCanvas() {
    const canvas = document.getElementById("blueRoomCanvas");
    const section = document.getElementById("packages");
    if (!canvas || !section) return;
    const ctx = canvas.getContext("2d");
    let vis = false;
    new IntersectionObserver((e) => { vis = e[0].isIntersecting; }).observe(section);

    function resize() {
      canvas.width = section.clientWidth;
      canvas.height = section.clientHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    let t = 0;
    function draw() {
      requestAnimationFrame(draw);
      if (!vis) return;
      t += 0.008;
      const w = canvas.width, h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
      for (let i = 0; i < 6; i++) {
        const cx = w * (0.12 + (i % 3) * 0.38) + Math.sin(t + i) * 30;
        const cy = h * (0.18 + Math.floor(i / 3) * 0.56) + Math.cos(t * 0.8 + i) * 26;
        const r = 90 + (i % 3) * 55;
        ctx.lineWidth = 18 - (i % 3) * 4;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    draw();
  }

  function initFinaleCanvas() {
    const canvas = document.getElementById("finaleCanvas");
    const section = document.getElementById("finale");
    if (!canvas || !section) return;
    const ctx = canvas.getContext("2d");
    let vis = false;
    new IntersectionObserver((e) => { vis = e[0].isIntersecting; }).observe(section);

    function resize() {
      canvas.width = section.clientWidth;
      canvas.height = section.clientHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    let mx = 0, my = 0;
    window.addEventListener("pointermove", (e) => {
      mx = (e.clientX / window.innerWidth - 0.5) * 40;
      my = (e.clientY / window.innerHeight - 0.5) * 30;
    });

    const orbs = [
      { bx: 0.14, by: 0.24, r: 44, col: "#2E44FF", speed: 1.0 },
      { bx: 0.86, by: 0.22, r: 52, col: "#EEF1FA", speed: 0.8 },
      { bx: 0.12, by: 0.76, r: 38, col: "#FF5B00", speed: 1.2 },
      { bx: 0.88, by: 0.74, r: 46, col: "#2E44FF", speed: 0.9 },
      { bx: 0.26, by: 0.50, r: 28, col: "#EEF1FA", speed: 1.4 },
      { bx: 0.76, by: 0.48, r: 32, col: "#5F78FF", speed: 1.1 }
    ];

    let t = 0;
    function draw() {
      requestAnimationFrame(draw);
      if (!vis) return;
      t += 0.014;
      const w = canvas.width, h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      orbs.forEach((o, i) => {
        const x = w * o.bx + Math.sin(t * o.speed + i) * 28 - mx * (0.4 + i * 0.1);
        const y = h * o.by + Math.cos(t * o.speed * 0.9 + i) * 24 - my * (0.4 + i * 0.1);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(t * 0.4 * (i % 2 === 0 ? 1 : -1));
        ctx.fillStyle = o.col;
        ctx.globalAlpha = 0.86;
        ctx.beginPath();
        ctx.roundRect(-o.r, -o.r * 0.34, o.r * 2, o.r * 0.68, o.r * 0.32);
        ctx.roundRect(-o.r * 0.34, -o.r, o.r * 0.68, o.r * 2, o.r * 0.32);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, 0, o.r * 0.16, 0, Math.PI * 2);
        ctx.fillStyle = "#0A0B10";
        ctx.fill();
        ctx.restore();
      });
    }
    draw();
  }

  initHeroScene();
  initTunnelScene();
  initBlueRoomCanvas();
  initFinaleCanvas();

  window.KLIQ_3D = {
    setTunnelProgress: function (p) {
      tunnelProgress = Math.max(0, Math.min(1, p));
    }
  };
})();
