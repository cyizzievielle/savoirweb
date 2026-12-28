/* Savoir Creative 3D: Architectural Glass Sculpture + Subtle Depth */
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

  // Studio Lighting (Warm Champagne + Cool Rim)
  const ambient = new THREE.AmbientLight(0xffffff, 0.35);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xead7b7, 1.8);
  keyLight.position.set(6, 8, 6);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x9bb4ff, 0.9);
  rimLight.position.set(-6, -4, -4);
  scene.add(rimLight);

  // Centerpiece Architectural 3D TorusKnot Sculpture
  const sculptureGeo = new THREE.TorusKnotGeometry(2.1, 0.58, 180, 32, 2, 3);
  const sculptureMat = new THREE.MeshStandardMaterial({
    color: 0x161820,
    metalness: 0.85,
    roughness: 0.22,
  });
  const sculpture = new THREE.Mesh(sculptureGeo, sculptureMat);
  sculpture.position.set(0, 0.2, -2);
  scene.add(sculpture);

  // Subtle Fine-Grain Dust Particles (Monochrome)
  const dustCount = 220;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 30;
    dustPos[i * 3 + 1] = (Math.random() - 0.5) * 24;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 24 - 4;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({ color: 0xead7b7, size: 0.06, transparent: true, opacity: 0.45 });
  const dust = new THREE.Points(dustGeo, dustMat);
  scene.add(dust);

  let targetX = 0, targetY = 0;
  window.addEventListener("pointermove", (e) => {
    targetX = ((e.clientX / window.innerWidth) * 2 - 1) * 0.45;
    targetY = (-(e.clientY / window.innerHeight) * 2 + 1) * 0.35;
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

    sculpture.rotation.x = t * 0.14 + scrollNorm * 2.2;
    sculpture.rotation.y = t * 0.18 + targetX * 0.8;
    sculpture.position.y = 0.2 - scrollNorm * 2.5;
    sculpture.position.z = -2 - scrollNorm * 6;

    camera.position.x += (targetX - camera.position.x) * 0.04;
    camera.position.y += (targetY - camera.position.y) * 0.04;
    camera.lookAt(0, 0, -2);

    dust.rotation.y = t * 0.015;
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
