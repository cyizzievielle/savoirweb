/* Savoir Creative Layer: 3D Space + GLSL Shader + Cinematic Scroll + Physics Playground */
(() => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced) return;

  // 1. THREE.JS 3D INTERACTIVE SPACE + GLSL SHADER
  if (window.THREE) {
    const canvas = document.createElement("canvas");
    canvas.id = "savoirSpace";
    canvas.setAttribute("aria-hidden", "true");
    document.body.prepend(canvas);

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 200);
    camera.position.z = 18;

    // Custom GLSL Shader Aurora Plane
    const shaderUniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
    };

    const shaderMat = new THREE.ShaderMaterial({
      uniforms: shaderUniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uScroll;
        uniform vec2 uMouse;
        varying vec2 vUv;

        void main() {
          vec2 uv = vUv;
          float t = uTime * 0.25;
          float dist = distance(uv, uMouse);
          float wave = sin(uv.x * 4.0 + t + uScroll * 3.0) * cos(uv.y * 3.0 - t * 0.8);
          float glow = smoothstep(0.65, 0.0, dist) * 0.22;

          vec3 colA = vec3(0.45, 0.35, 0.95);
          vec3 colB = vec3(0.95, 0.78, 0.55);
          vec3 colC = vec3(0.20, 0.75, 0.85);

          vec3 mixCol = mix(colA, colB, clamp(uScroll, 0.0, 1.0));
          mixCol = mix(mixCol, colC, 0.5 + 0.5 * wave);

          float alpha = (0.045 + 0.03 * wave) + glow;
          gl_FragColor = vec4(mixCol, clamp(alpha, 0.0, 0.28));
        }
      `,
    });

    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), shaderMat);
    quad.frustumCulled = false;
    scene.add(quad);

    // 3D Starfield
    const starCount = 420;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 60;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 60;
      starPos[i * 3 + 2] = (Math.random() - 0.5) * 80;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xead7b7, size: 0.14, transparent: true, opacity: 0.75 });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Floating 3D Crystals
    const crystals = [];
    const crystalGeo = new THREE.OctahedronGeometry(0.65, 0);
    for (let i = 0; i < 14; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xc7b0ff : 0xead7b7,
        wireframe: true,
        transparent: true,
        opacity: 0.28,
      });
      const mesh = new THREE.Mesh(crystalGeo, mat);
      mesh.position.set(
        (Math.random() - 0.5) * 28,
        (Math.random() - 0.5) * 20,
        (Math.random() - 0.5) * 30 - 5
      );
      mesh.userData = {
        rx: (Math.random() - 0.5) * 0.012,
        ry: (Math.random() - 0.5) * 0.012,
        baseY: mesh.position.y,
        phase: Math.random() * Math.PI * 2,
      };
      scene.add(mesh);
      crystals.push(mesh);
    }

    let targetX = 0, targetY = 0;
    window.addEventListener("pointermove", (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      targetX = nx * 2.2;
      targetY = ny * 1.4;
      shaderUniforms.uMouse.value.set(e.clientX / window.innerWidth, 1 - e.clientY / window.innerHeight);
    }, { passive: true });

    window.addEventListener("resize", () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      shaderUniforms.uResolution.value.set(window.innerWidth, window.innerHeight);
    });

    const clock = new THREE.Clock();
    function animate3D() {
      requestAnimationFrame(animate3D);
      const t = clock.getElapsedTime();
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const scrollNorm = window.scrollY / maxScroll;

      shaderUniforms.uTime.value = t;
      shaderUniforms.uScroll.value = scrollNorm;

      // Cinematic scroll depth
      camera.position.x += (targetX - camera.position.x) * 0.05;
      camera.position.y += (targetY - camera.position.y) * 0.05;
      camera.position.z = 18 - scrollNorm * 22;
      camera.lookAt(0, 0, camera.position.z - 15);

      stars.rotation.y = t * 0.02 + scrollNorm * 0.4;
      crystals.forEach((c) => {
        c.rotation.x += c.userData.rx;
        c.rotation.y += c.userData.ry;
        c.position.y = c.userData.baseY + Math.sin(t + c.userData.phase) * 0.6;
      });

      renderer.render(scene, camera);
    }
    animate3D();
  }

  // 2. PHYSICS PLAYGROUND MODE
  const playBtn = document.createElement("button");
  playBtn.className = "play-toggle";
  playBtn.type = "button";
  playBtn.innerHTML = "<span>✦</span> Play Mode";
  document.body.appendChild(playBtn);

  let playActive = false;
  let physCanvas = null;
  let rafId = null;

  const LABELS = [
    { text: "SAVOIR ✦", bg: "#ead7b7", fg: "#111318" },
    { text: "SAVOIXMAS", bg: "#c7b0ff", fg: "#111318" },
    { text: "MOVIE NIGHT", bg: "#3fbf76", fg: "#0b1410" },
    { text: "STAGE", bg: "#ff8c6b", fg: "#180d0a" },
    { text: "NIGHT OWL", bg: "#6bc5ff", fg: "#09131a" },
    { text: "CHILL", bg: "#f4f4f6", fg: "#111318" },
    { text: "GAMER", bg: "#ffd166", fg: "#181307" },
  ];

  function startPhysics() {
    physCanvas = document.createElement("canvas");
    physCanvas.id = "savoirPhysics";
    document.body.appendChild(physCanvas);
    const ctx = physCanvas.getContext("2d");

    function resize() {
      physCanvas.width = window.innerWidth;
      physCanvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    const bodies = [];
    function spawn(x, y) {
      const item = LABELS[Math.floor(Math.random() * LABELS.length)];
      const w = 120 + item.text.length * 4;
      const h = 42;
      bodies.push({
        x: x ?? Math.random() * (physCanvas.width - w) + w / 2,
        y: y ?? -40 - Math.random() * 120,
        vx: (Math.random() - 0.5) * 8,
        vy: Math.random() * 2,
        w,
        h,
        angle: (Math.random() - 0.5) * 0.4,
        va: (Math.random() - 0.5) * 0.05,
        ...item,
      });
    }

    for (let i = 0; i < 12; i++) spawn();

    let dragged = null;
    let lastMouse = { x: 0, y: 0 };

    physCanvas.addEventListener("pointerdown", (e) => {
      const rect = physCanvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      lastMouse = { x: mx, y: my };
      for (let i = bodies.length - 1; i >= 0; i--) {
        const b = bodies[i];
        if (Math.abs(mx - b.x) < b.w / 2 && Math.abs(my - b.y) < b.h / 2) {
          dragged = b;
          b.vx = 0;
          b.vy = 0;
          return;
        }
      }
      spawn(mx, my);
    });

    window.addEventListener("pointermove", (e) => {
      if (!dragged) return;
      const mx = e.clientX;
      const my = e.clientY;
      dragged.vx = (mx - lastMouse.x) * 0.6;
      dragged.vy = (my - lastMouse.y) * 0.6;
      dragged.x = mx;
      dragged.y = my;
      lastMouse = { x: mx, y: my };
    });

    window.addEventListener("pointerup", () => { dragged = null; });

    function step() {
      ctx.clearRect(0, 0, physCanvas.width, physCanvas.height);
      const gravity = 0.45;
      const bounce = 0.72;

      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];
        if (b !== dragged) {
          b.vy += gravity;
          b.x += b.vx;
          b.y += b.vy;
          b.angle += b.va;

          if (b.y + b.h / 2 > physCanvas.height) {
            b.y = physCanvas.height - b.h / 2;
            b.vy *= -bounce;
            b.vx *= 0.96;
            b.va *= 0.92;
          }
          if (b.x - b.w / 2 < 0) {
            b.x = b.w / 2;
            b.vx *= -bounce;
          } else if (b.x + b.w / 2 > physCanvas.width) {
            b.x = physCanvas.width - b.w / 2;
            b.vx *= -bounce;
          }
        }

        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.angle);
        ctx.fillStyle = b.bg;
        ctx.beginPath();
        ctx.roundRect(-b.w / 2, -b.h / 2, b.w, b.h, 999);
        ctx.fill();
        ctx.fillStyle = b.fg;
        ctx.font = "700 13px system-ui, -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(b.text, 0, 1);
        ctx.restore();
      }
      rafId = requestAnimationFrame(step);
    }
    step();
  }

  function stopPhysics() {
    if (rafId) cancelAnimationFrame(rafId);
    if (physCanvas) {
      physCanvas.remove();
      physCanvas = null;
    }
  }

  playBtn.addEventListener("click", () => {
    playActive = !playActive;
    playBtn.classList.toggle("active", playActive);
    playBtn.innerHTML = playActive ? "<span>✕</span> Exit Play" : "<span>✦</span> Play Mode";
    if (playActive) startPhysics();
    else stopPhysics();
  });
})();
