/* Savoir Creative 3D: Flowing 3D Particle Wave + Deep Starfield */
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
  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 120);
  camera.position.set(0, 4.5, 16);

  // Flowing 3D Particle Wave Grid
  const cols = 48;
  const rows = 32;
  const count = cols * rows;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  const cCream = new THREE.Color(0xead7b7);
  const cViolet = new THREE.Color(0xa78bfa);

  let idx = 0;
  for (let x = 0; x < cols; x++) {
    for (let z = 0; z < rows; z++) {
      positions[idx * 3] = (x - cols / 2) * 0.85;
      positions[idx * 3 + 1] = 0;
      positions[idx * 3 + 2] = (z - rows / 2) * 0.85;

      const mix = cCream.clone().lerp(cViolet, z / rows);
      colors[idx * 3] = mix.r;
      colors[idx * 3 + 1] = mix.g;
      colors[idx * 3 + 2] = mix.b;
      idx++;
    }
  }

  const waveGeo = new THREE.BufferGeometry();
  waveGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  waveGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const waveMat = new THREE.PointsMaterial({
    size: 0.11,
    vertexColors: true,
    transparent: true,
    opacity: 0.72,
  });
  const wave = new THREE.Points(waveGeo, waveMat);
  wave.position.y = -2.8;
  scene.add(wave);

  // Subtle Ambient Stars
  const starCount = 260;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    starPos[i * 3] = (Math.random() - 0.5) * 45;
    starPos[i * 3 + 1] = Math.random() * 20 - 2;
    starPos[i * 3 + 2] = (Math.random() - 0.5) * 35 - 5;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.08, transparent: true, opacity: 0.4 });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  let targetX = 0, targetY = 0;
  let mouseWorldX = 999, mouseWorldZ = 999;
  let clickX = 0, clickZ = 0, clickTime = -10;

  window.addEventListener("pointermove", (e) => {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = -(e.clientY / window.innerHeight) * 2 + 1;
    targetX = nx * 1.4;
    targetY = ny * 0.8;
    mouseWorldX = nx * 16;
    mouseWorldZ = -ny * 10;
  }, { passive: true });

  window.addEventListener("touchmove", (e) => {
    if (!e.touches[0]) return;
    const nx = (e.touches[0].clientX / window.innerWidth) * 2 - 1;
    const ny = -(e.touches[0].clientY / window.innerHeight) * 2 + 1;
    targetX = nx * 1.4;
    targetY = ny * 0.8;
    mouseWorldX = nx * 16;
    mouseWorldZ = -ny * 10;
  }, { passive: true });

  window.addEventListener("deviceorientation", (e) => {
    if (e.gamma == null || e.beta == null) return;
    targetX = Math.max(-1, Math.min(1, e.gamma / 30)) * 1.4;
    targetY = Math.max(-1, Math.min(1, (e.beta - 45) / 30)) * 0.8;
  }, { passive: true });

  window.addEventListener("pointerdown", (e) => {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = -(e.clientY / window.innerHeight) * 2 + 1;
    clickX = nx * 16;
    clickZ = -ny * 10;
    clickTime = clock.getElapsedTime();
  }, { passive: true });

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const scrollNorm = window.scrollY / maxScroll;

    const pos = waveGeo.attributes.position.array;
    const dtClick = t - clickTime;
    let i = 0;
    for (let x = 0; x < cols; x++) {
      for (let z = 0; z < rows; z++) {
        const px = pos[i * 3];
        const pz = pos[i * 3 + 2];

        let y =
          Math.sin(x * 0.28 + t * 1.3) * 0.75 +
          Math.cos(z * 0.32 + t * 1.1) * 0.75;

        // Cursor magnetic lift
        const dx = px - mouseWorldX;
        const dz = pz - mouseWorldZ;
        const dist = Math.sqrt(dx * dx + dz * dz);
        if (dist < 5.5) {
          y += Math.cos((dist / 5.5) * Math.PI * 0.5) * 2.1;
        }

        // Expanding click shockwave ring
        if (dtClick >= 0 && dtClick < 2.2) {
          const cdx = px - clickX;
          const cdz = pz - clickZ;
          const cdist = Math.sqrt(cdx * cdx + cdz * cdz);
          const ringRadius = dtClick * 12.0;
          const ringDiff = Math.abs(cdist - ringRadius);
          if (ringDiff < 2.5) {
            y += Math.cos((ringDiff / 2.5) * Math.PI * 0.5) * (1 - dtClick / 2.2) * 2.6;
          }
        }

        pos[i * 3 + 1] = y;
        i++;
      }
    }
    waveGeo.attributes.position.needsUpdate = true;

    camera.position.x += (targetX - camera.position.x) * 0.04;
    camera.position.y += (4.5 + targetY - scrollNorm * 2.5 - camera.position.y) * 0.04;
    camera.lookAt(0, -1, 0);

    stars.rotation.y = t * 0.015;
    renderer.render(scene, camera);
  }
  animate();

  // Subtle Spotlight Border on Cards
  document.querySelectorAll(".stat, .event, .mc-card, .dc-app, .chat-win").forEach((card) => {
    card.classList.add("creative-card");
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
  });
})();
