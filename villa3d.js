/* =========================================================
   Second Brain Virtual Villa HQ — Architectural Visualization
   Modern Cantilevered Glass Luxury Villa x Subtle Gaudí Curves
   Three.js | PMREMGenerator + RoomEnvironment | ACESFilmic
   ========================================================= */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export function createVilla3D(container, callbacks = {}) {
  const { onSelectRoom, onSelectDog } = callbacks;

  // ── Renderer (ACESFilmic + Soft Shadows) ──
  const width = Math.max(container.clientWidth, 320);
  const height = Math.max(container.clientHeight, 380);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  container.innerHTML = "";
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();

  // ── PMREMGenerator + RoomEnvironment (crucial for realistic glass & steel!) ──
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.fog = new THREE.FogExp2("#283044", 0.011);

  // ── Camera & OrbitControls ──
  const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 220);
  camera.position.set(17.5, 11.2, 21.5);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.maxPolarAngle = Math.PI * 0.48;
  controls.minPolarAngle = 0.12;
  controls.minDistance = 6.5;
  controls.maxDistance = 42;
  controls.target.set(0, 4.0, 0);
  controls.update();

  // ── Cinematic Gradient Sky Dome ──
  const skyUniforms = {
    uTop: { value: new THREE.Color("#2a3556") },
    uMid: { value: new THREE.Color("#6b525c") },
    uBottom: { value: new THREE.Color("#c88e5d") }
  };
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(95, 32, 20),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: skyUniforms,
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uTop;
        uniform vec3 uMid;
        uniform vec3 uBottom;
        varying vec3 vWorldPos;
        void main() {
          float h = normalize(vWorldPos).y;
          vec3 col = mix(uBottom, uMid, smoothstep(-0.08, 0.25, h));
          col = mix(col, uTop, smoothstep(0.22, 0.72, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `
    })
  );
  scene.add(skyDome);

  // ── Procedural Architectural Textures (Travertine Stone & Fluted Walnut) ──
  function makeTravertineTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#d9d1c3";
    ctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 2) {
      const a = 0.03 + Math.random() * 0.06;
      ctx.fillStyle = Math.random() > 0.5 ? `rgba(125,112,96,${a})` : `rgba(255,250,242,${a})`;
      ctx.fillRect(0, y, 512, 1 + Math.random() * 2);
    }
    ctx.strokeStyle = "rgba(95,86,75,0.22)";
    ctx.lineWidth = 1.5;
    for (let y = 64; y < 512; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeFlutedWalnutTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    for (let x = 0; x < 256; x += 8) {
      ctx.fillStyle = "#493324";
      ctx.fillRect(x, 0, 5, 256);
      ctx.fillStyle = "#261a12";
      ctx.fillRect(x + 5, 0, 3, 256);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 1);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const travertineTex = makeTravertineTexture();
  const walnutTex = makeFlutedWalnutTexture();

  // ── High-End PBR Materials ──
  const matTravertine = new THREE.MeshStandardMaterial({ map: travertineTex, roughness: 0.72, metalness: 0.04 });
  const matWalnutSlat = new THREE.MeshStandardMaterial({ map: walnutTex, roughness: 0.58, metalness: 0.06 });
  const matMatteSteel = new THREE.MeshStandardMaterial({ color: "#1c1c1e", roughness: 0.34, metalness: 0.78 });
  const matBronze = new THREE.MeshStandardMaterial({ color: "#8c6d45", roughness: 0.32, metalness: 0.85 });
  const matWoodFloor = new THREE.MeshStandardMaterial({ color: "#6e5139", roughness: 0.48, metalness: 0.05 });
  const matConcrete = new THREE.MeshStandardMaterial({ color: "#6f6c66", roughness: 0.82, metalness: 0.04 });
  const matLawn = new THREE.MeshStandardMaterial({ color: "#4a593a", roughness: 0.94, metalness: 0.0 });
  const matLedStrip = new THREE.MeshStandardMaterial({ color: "#ffe4b5", emissive: "#ffcc80", emissiveIntensity: 1.4, roughness: 0.2 });

  // True physical floor-to-ceiling glass
  const matGlass = new THREE.MeshPhysicalMaterial({
    color: "#dcebf2",
    transmission: 0.86,
    opacity: 1,
    transparent: true,
    roughness: 0.05,
    ior: 1.5,
    reflectivity: 0.9,
    thickness: 0.12
  });

  // Low-saturation Gaudí stained glass accents
  const stainedMats = ["#2e5f5d", "#9e7738", "#355c47"].map(
    (col) =>
      new THREE.MeshPhysicalMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.32,
        roughness: 0.18,
        metalness: 0.1,
        transparent: true,
        opacity: 0.68
      })
  );

  // ── Lights ──
  const hemiLight = new THREE.HemisphereLight("#d8e4f5", "#4c3e33", 0.55);
  scene.add(hemiLight);

  const dirLight = new THREE.DirectionalLight("#ffd9a8", 1.15);
  dirLight.position.set(18, 22, 16);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.set(1024, 1024);
  dirLight.shadow.camera.near = 2;
  dirLight.shadow.camera.far = 70;
  const sd = 20;
  dirLight.shadow.camera.left = -sd;
  dirLight.shadow.camera.right = sd;
  dirLight.shadow.camera.top = sd;
  dirLight.shadow.camera.bottom = -sd;
  dirLight.shadow.bias = -0.0004;
  scene.add(dirLight);

  // Stars (fade in at Night)
  const starsGeo = new THREE.BufferGeometry();
  const sPos = new Float32Array(220 * 3);
  for (let i = 0; i < 220; i++) {
    sPos[i * 3] = (Math.random() - 0.5) * 110;
    sPos[i * 3 + 1] = 16 + Math.random() * 44;
    sPos[i * 3 + 2] = -32 - Math.random() * 40;
  }
  starsGeo.setAttribute("position", new THREE.BufferAttribute(sPos, 3));
  const starsMat = new THREE.PointsMaterial({ color: "#f5efe0", size: 0.3, transparent: true, opacity: 0.15 });
  scene.add(new THREE.Points(starsGeo, starsMat));

  // ── Ground Terrace & Stone Plinth ──
  const ground = new THREE.Mesh(new THREE.CylinderGeometry(20, 21.5, 1.2, 48), matLawn);
  ground.position.y = -0.6;
  ground.receiveShadow = true;
  scene.add(ground);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(19.5, 0.36, 11.8), matConcrete);
  plinth.position.set(0, 0.18, 0.6);
  plinth.receiveShadow = true;
  scene.add(plinth);

  // Entry stone stepping path
  for (let i = 0; i < 4; i++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.12, 1.05), matTravertine);
    step.position.set(-2.5, 0.08, 7.2 + i * 1.35);
    step.receiveShadow = true;
    scene.add(step);
  }

  // Garden linear bollards (warm glow)
  const bollardLights = [];
  [
    [-8.5, 5.2],
    [-4.8, 7.2],
    [0.2, 7.2],
    [6.5, 6.2]
  ].forEach(([bx, bz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.9, 0.14), matMatteSteel);
    post.position.set(bx, 0.45, bz);
    post.castShadow = true;
    scene.add(post);
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.16), matLedStrip);
    led.position.set(bx, 0.85, bz);
    scene.add(led);
    const pl = new THREE.PointLight("#ffcc80", 0.8, 6.5);
    pl.position.set(bx, 1.0, bz);
    scene.add(pl);
    bollardLights.push(pl);
  });

  // ── Helper: Cantilevered Luxury Slab with Subtle Curved Fascia & Linear LED ──
  function addCantileverSlab(w, d, y, offsetX, offsetZ) {
    const s = new THREE.Shape();
    s.moveTo(-w / 2, -d / 2);
    s.lineTo(w / 2, -d / 2);
    s.bezierCurveTo(w / 2 + 0.35, -d / 4, w / 2 + 0.25, d / 2, w / 2 - 0.5, d / 2);
    s.lineTo(-w / 2 + 0.4, d / 2);
    s.bezierCurveTo(-w / 2 - 0.35, d / 2, -w / 2 - 0.25, 0, -w / 2, -d / 2);

    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.34, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 2 });
    geo.rotateX(-Math.PI / 2);
    const slab = new THREE.Mesh(geo, matTravertine);
    slab.position.set(offsetX, y, offsetZ);
    slab.castShadow = true;
    slab.receiveShadow = true;
    scene.add(slab);

    // Warm wood interior floor inlay
    const floor = new THREE.Mesh(new THREE.BoxGeometry(w - 0.6, 0.06, d - 0.6), matWoodFloor);
    floor.position.set(offsetX, y + 0.36, offsetZ);
    floor.receiveShadow = true;
    scene.add(floor);

    // Slim matte-black steel fascia rim
    const rim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.1, 0.14), matMatteSteel);
    rim.position.set(offsetX, y + 0.32, offsetZ + d / 2 - 0.05);
    scene.add(rim);

    // Indirect linear LED strip under front overhang
    const led = new THREE.Mesh(new THREE.BoxGeometry(w - 1.2, 0.04, 0.08), matLedStrip);
    led.position.set(offsetX, y - 0.02, offsetZ + d / 2 - 0.3);
    scene.add(led);
  }

  // Asymmetrical 3-level cantilevered structure (with double-height feel & outdoor terraces)
  addCantileverSlab(16.6, 7.6, 0.36, 0.0, 0.0); // 1/F
  addCantileverSlab(15.2, 6.8, 3.65, -0.9, -0.2); // 2/F cantilevered left
  addCantileverSlab(13.8, 6.2, 6.95, 0.85, -0.4); // 3/F cantilevered right
  // Sculptural curved top roof canopy
  addCantileverSlab(14.8, 6.8, 10.1, 0.6, -0.4);

  // Back travertine architectural wall + vertical fluted walnut accent wings
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(16.2, 9.8, 0.45), matTravertine);
  backWall.position.set(0, 5.25, -3.5);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  scene.add(backWall);

  const slatLeft = new THREE.Mesh(new THREE.BoxGeometry(0.42, 6.6, 6.6), matWalnutSlat);
  slatLeft.position.set(-8.1, 3.65, -0.2);
  slatLeft.castShadow = true;
  scene.add(slatLeft);

  const slatUpper = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.2, 0.42), matWalnutSlat);
  slatUpper.position.set(-4.2, 8.6, 2.5);
  slatUpper.castShadow = true;
  scene.add(slatUpper);

  // Subtle low-saturation Gaudí stained glass side accent strips
  [
    [-7.8, 8.5, -1.6, 0],
    [7.4, 5.3, -1.4, 1],
    [-7.7, 2.1, 1.4, 2]
  ].forEach(([gx, gy, gz, mi]) => {
    const sg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.7, 1.25), stainedMats[mi]);
    sg.position.set(gx, gy, gz);
    scene.add(sg);
  });

  // Floor-to-ceiling glass curtain wall panels + slim matte-black steel mullions
  function addGlassBay(x, y, z, w, h) {
    const glass = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.08), matGlass);
    glass.position.set(x, y, z);
    scene.add(glass);
    // Top, bottom, left, right ultra-slim matte-black steel frames
    const posts = [
      [w, 0.08, 0.14, 0, h / 2],
      [w, 0.08, 0.14, 0, -h / 2],
      [0.08, h, 0.14, -w / 2, 0],
      [0.08, h, 0.14, w / 2, 0]
    ];
    posts.forEach(([pw, ph, pd, ox, oy]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(pw, ph, pd), matMatteSteel);
      m.position.set(x + ox, y + oy, z);
      scene.add(m);
    });
  }
  addGlassBay(2.2, 2.0, 3.65, 4.4, 2.95);
  addGlassBay(-2.4, 5.3, 3.05, 4.2, 2.95);
  addGlassBay(2.6, 8.55, 2.55, 4.8, 2.8);

  // Glass terrace railings
  const rail1 = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.9, 0.06), matGlass);
  rail1.position.set(4.6, 4.45, 3.05);
  scene.add(rail1);
  const railCap1 = new THREE.Mesh(new THREE.BoxGeometry(4.25, 0.06, 0.1), matBronze);
  railCap1.position.set(4.6, 4.92, 3.05);
  scene.add(railCap1);

  // ── Floating Curved Sculptural Staircase (Bronze Gaudí Handrail) ──
  const stairCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(6.6, 0.5, 2.2),
    new THREE.Vector3(7.4, 2.1, 0.3),
    new THREE.Vector3(6.2, 3.85, -1.2),
    new THREE.Vector3(7.1, 5.45, 0.7),
    new THREE.Vector3(5.8, 7.15, 1.5)
  ]);
  const handrail = new THREE.Mesh(new THREE.TubeGeometry(stairCurve, 48, 0.075, 10, false), matBronze);
  handrail.castShadow = true;
  scene.add(handrail);

  for (let i = 0; i <= 18; i++) {
    const p = stairCurve.getPoint(i / 18);
    const tread = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 0.42), matWalnutSlat);
    tread.position.set(p.x - 0.18, p.y - 0.25, p.z);
    tread.rotation.y = Math.sin(i * 0.32) * 0.38;
    tread.castShadow = true;
    tread.receiveShadow = true;
    scene.add(tread);
  }

  // ── 9 Knowledge Zones: Minimalist Furniture + Floating Crystal Beacons ──
  const ZONES = [
    { id: "ai-lab", pos: [-3.8, 7.36, -0.5], color: "#7cc8e8" },
    { id: "articulation", pos: [0.4, 7.36, -0.8], color: "#d8b882" },
    { id: "philosophy", pos: [4.2, 7.36, -0.5], color: "#c98b5b" },
    { id: "trading", pos: [-4.6, 4.06, -0.4], color: "#6ec49c" },
    { id: "tax", pos: [-0.4, 4.06, -0.7], color: "#8ba6c4" },
    { id: "wealth", pos: [3.8, 4.06, -0.4], color: "#d8b882" },
    { id: "career-brand", pos: [-4.8, 0.76, -0.3], color: "#c9966b" },
    { id: "australia", pos: [-0.2, 0.76, -0.5], color: "#9eb38c" },
    { id: "travel-life", pos: [4.0, 0.76, -0.3], color: "#b56e57" }
  ];

  const interactiveMeshes = [];
  const roomLights = [];
  const beacons = [];
  const zoneGroups = new Map();

  ZONES.forEach((z) => {
    const g = new THREE.Group();
    g.position.set(z.pos[0], z.pos[1], z.pos[2]);
    scene.add(g);
    zoneGroups.set(z.id, g);

    // Minimalist walnut desk & low credenza
    const desk = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 0.95), matWalnutSlat);
    desk.position.set(0, 0.72, -0.7);
    desk.castShadow = true;
    desk.receiveShadow = true;
    g.add(desk);

    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 0.8), matMatteSteel);
    legL.position.set(-0.95, 0.36, -0.7);
    const legR = legL.clone();
    legR.position.x = 0.95;
    g.add(legL, legR);

    // Sleek floating crystal beacon (replaces low-poly toy figurines)
    const beaconGroup = new THREE.Group();
    beaconGroup.position.set(0, 1.35, 0.25);
    const crystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.24, 0),
      new THREE.MeshPhysicalMaterial({
        color: z.color,
        emissive: z.color,
        emissiveIntensity: 0.65,
        roughness: 0.12,
        metalness: 0.2,
        transparent: true,
        opacity: 0.9
      })
    );
    beaconGroup.add(crystal);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.38, 0.02, 8, 28),
      new THREE.MeshBasicMaterial({ color: z.color, transparent: true, opacity: 0.55 })
    );
    ring.rotation.x = Math.PI / 2;
    beaconGroup.add(ring);
    g.add(beaconGroup);
    beacons.push({ group: beaconGroup, crystal, ring, phase: Math.random() * Math.PI * 2 });

    // Invisible click hitbox
    const hit = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.7, 2.8), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.set(0, 1.25, 0);
    hit.userData = { type: "room", roomId: z.id };
    g.add(hit);
    interactiveMeshes.push(hit);

    // Warm interior point light spilling out onto terraces
    const pl = new THREE.PointLight("#ffcc80", 1.8, 9.5);
    pl.position.set(0, 2.35, 0.35);
    g.add(pl);
    roomLights.push(pl);
  });

  // ── Low-Saturation Architectural Autumn Trees (no bright toy spheres) ──
  const treeFoliageMats = [];
  [
    [-11.8, 0, -2.2, 1.25],
    [-10.6, 0, 3.6, 1.0],
    [11.2, 0, -1.0, 1.3],
    [11.4, 0, 4.2, 0.9],
    [-7.4, 0, 6.8, 0.85]
  ].forEach(([tx, ty, tz, s]) => {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11 * s, 0.2 * s, 2.6 * s, 10), matWalnutSlat);
    trunk.position.set(tx, ty + 1.3 * s, tz);
    trunk.castShadow = true;
    scene.add(trunk);

    const crownMat = new THREE.MeshStandardMaterial({ color: "#7a3529", roughness: 0.88 });
    [
      [0, 3.1, 0, 1.15],
      [-0.65, 2.65, 0.4, 0.78],
      [0.65, 2.75, -0.35, 0.82]
    ].forEach(([ox, oy, oz, r]) => {
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r * s, 1), crownMat);
      m.position.set(tx + ox * s, ty + oy * s, tz + oz * s);
      m.castShadow = true;
      scene.add(m);
    });
    treeFoliageMats.push(crownMat);
  });

  // ── Subtle Sleek Companion Dogs (Muted Architectural Tone) ──
  function makeDog(key, coatHex, accentHex, eyeHex) {
    const g = new THREE.Group();
    const coat = new THREE.MeshStandardMaterial({ color: coatHex, roughness: 0.76 });
    const acc = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.74 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.48, 8, 12), coat);
    body.rotation.x = Math.PI / 2;
    body.position.y = 0.36;
    body.castShadow = true;
    g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 14, 14), coat);
    head.position.set(0, 0.54, 0.38);
    g.add(head);
    const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.24, 6, 8), acc);
    tail.position.set(0, 0.5, -0.38);
    tail.rotation.x = -0.65;
    g.add(tail);
    [-0.08, 0.08].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), new THREE.MeshBasicMaterial({ color: eyeHex }));
      eye.position.set(ex, 0.58, 0.59);
      g.add(eye);
    });
    const hit = new THREE.Mesh(new THREE.SphereGeometry(0.6, 10, 10), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.y = 0.45;
    hit.userData = { type: "dog", dogKey: key };
    g.add(hit);
    interactiveMeshes.push(hit);
    scene.add(g);
    return { group: g, tail, key, t: key === "husky" ? 0.08 : 0.52, speed: key === "husky" ? 0.028 : 0.021, jumpVel: 0, jumpY: 0 };
  }

  const dogPath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-6.8, 0.05, 5.2),
    new THREE.Vector3(0.4, 0.05, 5.6),
    new THREE.Vector3(6.6, 0.42, 2.2),
    new THREE.Vector3(7.3, 2.0, 0.3),
    new THREE.Vector3(6.0, 3.85, -1.1),
    new THREE.Vector3(-0.2, 4.08, 1.8),
    new THREE.Vector3(-4.5, 4.08, 1.5),
    new THREE.Vector3(5.6, 7.2, 1.5),
    new THREE.Vector3(-3.2, 7.36, 1.2),
    new THREE.Vector3(4.5, 0.5, 3.4)
  ], true);

  const dogs = [
    makeDog("husky", "#c8cdd1", "#4a525a", "#6ec2e6"),
    makeDog("golden", "#c49659", "#9c7038", "#2d2115")
  ];

  // ── Camera Presets ──
  const CAMERA_PRESETS = {
    all: { pos: [17.5, 11.2, 21.5], target: [0, 4.0, 0] },
    "3/F": { pos: [1.2, 10.6, 13.8], target: [0.5, 8.2, -0.4] },
    "2/F": { pos: [-1.8, 6.8, 13.8], target: [-0.4, 4.8, -0.4] },
    "1/F": { pos: [1.4, 3.4, 14.0], target: [0, 1.5, -0.3] },
    garden: { pos: [-5.5, 4.8, 16.5], target: [-0.5, 0.6, 5.2] }
  };
  let targetCamPos = null;
  let targetLookAt = null;

  function focusCamera(presetKey) {
    const p = CAMERA_PRESETS[presetKey] || CAMERA_PRESETS.all;
    targetCamPos = new THREE.Vector3(...p.pos);
    targetLookAt = new THREE.Vector3(...p.target);
  }

  // ── Theme Presets (Day / Dusk / Night) ──
  const THEME_CONFIG = {
    day: {
      top: "#5b83ad", mid: "#9cb6cf", bottom: "#dcd6cc", fog: "#c7ced4",
      hemiInt: 0.9, dirCol: "#fff1d8", dirInt: 1.5,
      roomLight: 0.35, bollard: 0.0, led: 0.35, stars: 0.0, exposure: 1.08
    },
    dusk: {
      top: "#262f4d", mid: "#6b505a", bottom: "#cc8c5a", fog: "#423a44",
      hemiInt: 0.52, dirCol: "#ffbd80", dirInt: 1.0,
      roomLight: 1.8, bollard: 1.1, led: 1.5, stars: 0.3, exposure: 1.05
    },
    night: {
      top: "#0e1526", mid: "#1c253d", bottom: "#2e2d3b", fog: "#161d2e",
      hemiInt: 0.25, dirCol: "#6d88b5", dirInt: 0.35,
      roomLight: 3.1, bollard: 2.2, led: 2.1, stars: 1.0, exposure: 1.02
    }
  };
  let currentTheme = THEME_CONFIG.dusk;

  function setTheme(mode) {
    currentTheme = THEME_CONFIG[mode] || THEME_CONFIG.dusk;
  }

  // ── 4 Seasons (Muted Low-Saturation Palette) ──
  const SEASON_COLORS = {
    spring: { lawn: "#586e46", tree: ["#b0848c", "#6f8556", "#a37b86", "#647a4d", "#7b8f62"] },
    summer: { lawn: "#3f5432", tree: ["#394f2d", "#455c35", "#334729", "#4b633a", "#3d5430"] },
    autumn: { lawn: "#4a593a", tree: ["#6e2c26", "#9e4c2a", "#a67c46", "#804029", "#5c613b"] },
    winter: { lawn: "#7a8285", tree: ["#9ea6a8", "#8a9496", "#aeb5b8", "#969fa1", "#7e878a"] }
  };
  function setSeason(season) {
    const sc = SEASON_COLORS[season] || SEASON_COLORS.autumn;
    matLawn.color.set(sc.lawn);
    treeFoliageMats.forEach((m, i) => m.color.set(sc.tree[i % sc.tree.length]));
  }
  setSeason("autumn");

  // ── Raycaster Click Handling ──
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downX = 0, downY = 0;

  renderer.domElement.addEventListener("pointerdown", (e) => {
    downX = e.clientX;
    downY = e.clientY;
  });
  renderer.domElement.addEventListener("pointerup", (e) => {
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 7) return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(interactiveMeshes, false);
    if (hits.length > 0) {
      const data = hits[0].object.userData;
      if (data.type === "room" && onSelectRoom) {
        onSelectRoom(data.roomId);
      } else if (data.type === "dog") {
        const d = dogs.find((x) => x.key === data.dogKey);
        if (d) d.jumpVel = 0.13;
        if (onSelectDog) onSelectDog(data.dogKey);
      }
    }
  });

  // ── Resize ──
  window.addEventListener("resize", () => {
    const w = Math.max(container.clientWidth, 300);
    const h = Math.max(container.clientHeight, 360);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });

  // ── Render Loop ──
  const clock = new THREE.Clock();
  const cTop = new THREE.Color(), cMid = new THREE.Color(), cBot = new THREE.Color(), cFog = new THREE.Color(), cDir = new THREE.Color();

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;

    // Smooth cinematic lighting lerp
    cTop.set(currentTheme.top);
    cMid.set(currentTheme.mid);
    cBot.set(currentTheme.bottom);
    cFog.set(currentTheme.fog);
    cDir.set(currentTheme.dirCol);
    skyUniforms.uTop.value.lerp(cTop, 0.04);
    skyUniforms.uMid.value.lerp(cMid, 0.04);
    skyUniforms.uBottom.value.lerp(cBot, 0.04);
    scene.fog.color.lerp(cFog, 0.04);
    dirLight.color.lerp(cDir, 0.04);
    hemiLight.intensity += (currentTheme.hemiInt - hemiLight.intensity) * 0.05;
    dirLight.intensity += (currentTheme.dirInt - dirLight.intensity) * 0.05;
    starsMat.opacity += (currentTheme.stars - starsMat.opacity) * 0.05;
    renderer.toneMappingExposure += (currentTheme.exposure - renderer.toneMappingExposure) * 0.05;
    matLedStrip.emissiveIntensity += (currentTheme.led - matLedStrip.emissiveIntensity) * 0.06;

    roomLights.forEach((pl) => { pl.intensity += (currentTheme.roomLight - pl.intensity) * 0.06; });
    bollardLights.forEach((pl) => { pl.intensity += (currentTheme.bollard - pl.intensity) * 0.06; });

    // Floating crystal beacons breathing
    beacons.forEach((b) => {
      b.group.position.y = 1.32 + Math.sin(elapsed * 2.0 + b.phase) * 0.09;
      b.crystal.rotation.y = elapsed * 0.9 + b.phase;
      b.ring.rotation.z = -elapsed * 0.6;
    });

    // Dogs running smoothly across garden, 1/F, floating staircase, 2/F, 3/F
    dogs.forEach((d) => {
      d.t = (d.t + dt * d.speed) % 1;
      const pos = dogPath.getPointAt(d.t);
      const next = dogPath.getPointAt((d.t + 0.01) % 1);
      d.jumpY += d.jumpVel;
      if (d.jumpY > 0) d.jumpVel -= 0.011;
      else { d.jumpY = 0; d.jumpVel = 0; }
      const bob = Math.abs(Math.sin(elapsed * 8.5)) * 0.07;
      d.group.position.set(pos.x, pos.y + bob + d.jumpY, pos.z);
      d.group.lookAt(next.x, next.y + bob + d.jumpY, next.z);
      d.tail.rotation.y = Math.sin(elapsed * 11) * 0.5;
    });

    if (targetCamPos && targetLookAt) {
      camera.position.lerp(targetCamPos, 0.07);
      controls.target.lerp(targetLookAt, 0.07);
      if (camera.position.distanceTo(targetCamPos) < 0.08) {
        targetCamPos = null;
        targetLookAt = null;
      }
    }

    controls.update();
    renderer.render(scene, camera);
  }
  animate();

  return {
    focusCamera,
    setTheme,
    setSeason,
    highlightRooms(ids) {
      zoneGroups.forEach((g, id) => {
        const hit = !ids || ids.length === 0 || ids.includes(id);
        g.scale.setScalar(hit && ids && ids.length > 0 ? 1.07 : 1.0);
      });
    }
  };
}
