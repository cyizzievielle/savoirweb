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
})();
