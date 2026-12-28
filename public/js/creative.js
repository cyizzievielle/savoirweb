/* Savoir Creative Layer: 3D Constellation Space + Rich GLSL Aurora Shader */
(() => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced || !window.THREE) return;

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

  // Rich GLSL Aurora / Nebula Shader
  const shaderUniforms = {
    uTime: { value: 0 },
    uScroll: { value: 0 },
    uMouse: { value: new THREE.Vector2(0.5, 0.5) },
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
        float t = uTime * 0.22;

        float w1 = sin(uv.x * 3.5 + t + uScroll * 2.5) * cos(uv.y * 2.8 - t * 0.7);
        float w2 = sin(uv.x * 6.0 - t * 1.1 + uv.y * 4.0) * 0.5;
        float wave = (w1 + w2) * 0.5 + 0.5;

        float dist = distance(uv, uMouse);
        float mouseGlow = smoothstep(0.55, 0.0, dist) * 0.35;

        vec3 violet = vec3(0.48, 0.32, 0.96);
        vec3 cream  = vec3(0.92, 0.80, 0.62);
        vec3 cyan   = vec3(0.18, 0.68, 0.88);
        vec3 rose   = vec3(0.85, 0.38, 0.62);

        vec3 col = mix(violet, cyan, wave);
        col = mix(col, cream, clamp(uScroll * 0.85, 0.0, 0.75));
        col = mix(col, rose, smoothstep(0.7, 1.0, wave) * 0.45);

        float alpha = 0.09 + 0.10 * wave + mouseGlow;
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.42));
      }
    `,
  });

  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), shaderMat);
  quad.frustumCulled = false;
  scene.add(quad);

  // 3D Starfield
  const starCount = 550;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    starPos[i * 3] = (Math.random() - 0.5) * 65;
    starPos[i * 3 + 1] = (Math.random() - 0.5) * 65;
    starPos[i * 3 + 2] = (Math.random() - 0.5) * 85;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xead7b7, size: 0.17, transparent: true, opacity: 0.85 });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // 3D Constellation Nodes + Connecting Lines
  const nodeCount = 36;
  const nodes = [];
  for (let i = 0; i < nodeCount; i++) {
    nodes.push(new THREE.Vector3(
      (Math.random() - 0.5) * 32,
      (Math.random() - 0.5) * 24,
      (Math.random() - 0.5) * 34 - 4
    ));
  }
  const linePositions = [];
  for (let i = 0; i < nodeCount; i++) {
    for (let j = i + 1; j < nodeCount; j++) {
      if (nodes[i].distanceTo(nodes[j]) < 11) {
        linePositions.push(nodes[i].x, nodes[i].y, nodes[i].z, nodes[j].x, nodes[j].y, nodes[j].z);
      }
    }
  }
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(linePositions, 3));
  const lineMat = new THREE.LineBasicMaterial({ color: 0xc7b0ff, transparent: true, opacity: 0.18 });
  const constellation = new THREE.LineSegments(lineGeo, lineMat);
  scene.add(constellation);

  // Floating 3D Geometric Crystals
  const crystals = [];
  const geos = [
    new THREE.IcosahedronGeometry(0.85, 0),
    new THREE.OctahedronGeometry(0.75, 0),
    new THREE.TorusGeometry(0.6, 0.18, 8, 20),
  ];
  for (let i = 0; i < 18; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: i % 3 === 0 ? 0xc7b0ff : i % 3 === 1 ? 0xead7b7 : 0x6bc5ff,
      wireframe: true,
      transparent: true,
      opacity: 0.36,
    });
    const mesh = new THREE.Mesh(geos[i % geos.length], mat);
    mesh.position.set(
      (Math.random() - 0.5) * 30,
      (Math.random() - 0.5) * 22,
      (Math.random() - 0.5) * 34 - 5
    );
    mesh.userData = {
      rx: (Math.random() - 0.5) * 0.014,
      ry: (Math.random() - 0.5) * 0.014,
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
    targetX = nx * 2.5;
    targetY = ny * 1.6;
    shaderUniforms.uMouse.value.set(e.clientX / window.innerWidth, 1 - e.clientY / window.innerHeight);
  }, { passive: true });

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  const clock = new THREE.Clock();
  function animate3D() {
    requestAnimationFrame(animate3D);
    const t = clock.getElapsedTime();
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const scrollNorm = window.scrollY / maxScroll;

    shaderUniforms.uTime.value = t;
    shaderUniforms.uScroll.value = scrollNorm;

    camera.position.x += (targetX - camera.position.x) * 0.05;
    camera.position.y += (targetY - camera.position.y) * 0.05;
    camera.position.z = 18 - scrollNorm * 24;
    camera.lookAt(0, 0, camera.position.z - 15);

    stars.rotation.y = t * 0.02 + scrollNorm * 0.45;
    constellation.rotation.y = t * 0.015 - scrollNorm * 0.25;
    crystals.forEach((c) => {
      c.rotation.x += c.userData.rx;
      c.rotation.y += c.userData.ry;
      c.position.y = c.userData.baseY + Math.sin(t + c.userData.phase) * 0.7;
    });

    renderer.render(scene, camera);
  }
  animate3D();

  // Spotlight & 3D Tilt on Cards (Bento / Glassmorphism)
  const tiltCards = document.querySelectorAll(".stat, .event, .mc-card, .dc-app, .chat-win");
  tiltCards.forEach((card) => {
    card.classList.add("creative-card");
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty("--mx", `${x}px`);
      card.style.setProperty("--my", `${y}px`);
      if (window.innerWidth > 760 && (card.classList.contains("stat") || card.classList.contains("event"))) {
        const rx = ((y / rect.height) - 0.5) * -6;
        const ry = ((x / rect.width) - 0.5) * 6;
        card.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-3px)`;
      }
    });
    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });

  // Kinetic Marquee Strip
  const statsSection = document.querySelector(".stats");
  if (statsSection && !document.querySelector(".kinetic-marquee")) {
    const marquee = document.createElement("div");
    marquee.className = "kinetic-marquee";
    marquee.setAttribute("aria-hidden", "true");
    const items = "SAVOIR ✦ CHILL ✦ GAMING ✦ MUSIC ✦ STAGE ✦ COMMUNITY ✦ EVENTS ✦ ";
    marquee.innerHTML = `<div class="km-track"><span>${items.repeat(4)}</span><span>${items.repeat(4)}</span></div>`;
    statsSection.parentNode.insertBefore(marquee, statsSection);
  }
})();
