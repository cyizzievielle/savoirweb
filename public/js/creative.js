/* Savoir Creative 3D: Interactive Architectural Sculpture + Orbiting Satellites + Scroll Mood */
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
  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 12;

  // Studio Lighting + Dynamic Mouse PointLight
  scene.add(new THREE.AmbientLight(0xffffff, 0.65));

  const keyLight = new THREE.DirectionalLight(0xead7b7, 3.4);
  keyLight.position.set(5, 7, 6);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xa78bfa, 2.6);
  rimLight.position.set(-6, -4, 3);
  scene.add(rimLight);

  const mouseLight = new THREE.PointLight(0xead7b7, 4.5, 22);
  mouseLight.position.set(0, 0, 5);
  scene.add(mouseLight);

  // Centerpiece 3D Faceted Crystal Core (Architectural Flat-Shaded Icosahedron)
  const sculptureGeo = new THREE.IcosahedronGeometry(2.35, 1);
  const sculptureMat = new THREE.MeshStandardMaterial({
    color: 0x1e202b,
    emissive: 0x100e1a,
    metalness: 0.85,
    roughness: 0.18,
    flatShading: true,
  });
  const sculpture = new THREE.Mesh(sculptureGeo, sculptureMat);
  sculpture.position.set(0, 0.2, -1.5);
  scene.add(sculpture);

  const wireMat = new THREE.MeshBasicMaterial({
    color: 0xead7b7,
    wireframe: true,
    transparent: true,
    opacity: 0.09,
  });
  sculpture.add(new THREE.Mesh(sculptureGeo, wireMat));

  // Orbital Rings + Glowing Satellite Spheres
  const rings = [];
  const satellites = [];
  const satGeo = new THREE.SphereGeometry(0.11, 16, 16);

  for (let i = 0; i < 3; i++) {
    const radius = 4.4 + i * 1.75;
    const rGeo = new THREE.TorusGeometry(radius, 0.016, 8, 100);
    const rMat = new THREE.MeshBasicMaterial({
      color: i === 1 ? 0xead7b7 : 0xa78bfa,
      transparent: true,
      opacity: 0.18 - i * 0.03,
    });
    const ring = new THREE.Mesh(rGeo, rMat);
    ring.rotation.x = Math.PI / 2.6 + i * 0.35;
    ring.rotation.y = i * 0.5;
    ring.position.z = -3;
    scene.add(ring);
    rings.push(ring);

    // Add 2 orbiting satellites per ring
    for (let s = 0; s < 2; s++) {
      const satMat = new THREE.MeshBasicMaterial({ color: s === 0 ? 0xead7b7 : 0xa78bfa });
      const sat = new THREE.Mesh(satGeo, satMat);
      ring.add(sat);
      satellites.push({ mesh: sat, radius, speed: (0.4 + i * 0.15) * (s === 0 ? 1 : -1), offset: s * Math.PI + i });
    }
  }

  // Starfield / Dust Particles
  const dustCount = 460;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 34;
    dustPos[i * 3 + 1] = (Math.random() - 0.5) * 26;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 26 - 3;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({ color: 0xead7b7, size: 0.11, transparent: true, opacity: 0.65 });
  const dust = new THREE.Points(dustGeo, dustMat);
  scene.add(dust);

  let targetX = 0, targetY = 0;
  let clickImpulse = 0;

  window.addEventListener("pointermove", (e) => {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = -(e.clientY / window.innerHeight) * 2 + 1;
    targetX = nx * 0.65;
    targetY = ny * 0.45;
    mouseLight.position.set(nx * 7, ny * 5, 5);
  }, { passive: true });

  window.addEventListener("pointerdown", () => {
    clickImpulse = 1.0;
  }, { passive: true });

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  const colViolet = new THREE.Color(0xa78bfa);
  const colCream = new THREE.Color(0xead7b7);
  const colIce = new THREE.Color(0x7dd3fc);

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const scrollNorm = window.scrollY / maxScroll;

    // Decay click impulse
    clickImpulse *= 0.92;

    // Scroll-driven rim light mood
    if (scrollNorm < 0.5) {
      rimLight.color.copy(colViolet).lerp(colCream, scrollNorm * 2);
    } else {
      rimLight.color.copy(colCream).lerp(colIce, (scrollNorm - 0.5) * 2);
    }
    mouseLight.intensity = 4.5 + clickImpulse * 6.0;

    sculpture.rotation.x = t * 0.22 + scrollNorm * 2.8 + clickImpulse * 0.8;
    sculpture.rotation.y = t * 0.28 + targetX * 1.1 + clickImpulse * 1.2;
    const pulse = 1 + Math.sin(t * 1.1) * 0.04 + clickImpulse * 0.12;
    sculpture.scale.set(pulse, pulse, pulse);
    sculpture.position.y = 0.2 + Math.sin(t * 0.8) * 0.25 - scrollNorm * 2.2;
    sculpture.position.z = -1.5 - scrollNorm * 5;

    rings.forEach((r, idx) => {
      r.rotation.z = t * (0.12 + idx * 0.04) * (idx % 2 === 0 ? 1 : -1);
      r.rotation.x = Math.PI / 2.6 + idx * 0.35 + Math.sin(t * 0.5 + idx) * 0.12;
      r.position.y = -scrollNorm * (1.5 + idx * 0.5);
    });

    satellites.forEach((s) => {
      const a = t * s.speed + s.offset;
      s.mesh.position.set(Math.cos(a) * s.radius, Math.sin(a) * s.radius, 0);
    });

    camera.position.x += (targetX - camera.position.x) * 0.04;
    camera.position.y += (targetY - camera.position.y) * 0.04;
    camera.lookAt(0, 0, -2);

    dust.rotation.y = t * 0.02 + scrollNorm * 0.3 + targetX * 0.15;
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
