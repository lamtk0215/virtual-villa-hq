/* =========================================================
   Second Brain · Glass Villa — Rich 3D Architectural Cutaway
   Mobile Portrait Adaptive Camera | Stable Transparent Glass
   9 Distinct Furnished Offices | 9 Specialists | 2 Roaming Dogs
   ========================================================= */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

export function createVilla3D(container, callbacks = {}) {
  const { onSelectRoom, onSelectDog, onSelectPenthouse, onSelectRose } = callbacks;

  const width = Math.max(container.clientWidth, window.innerWidth || 320);
  const height = Math.max(container.clientHeight, window.innerHeight || 560);

  // ── Renderer (ACESFilmic, Exposure 0.9, Soft Shadows) ──
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;
  container.innerHTML = "";
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();

  // ── Environment Reflection Map ──
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.fog = new THREE.FogExp2("#283044", 0.005);

  // ── Mobile Portrait Adaptive Camera Distance ──
  const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 260);
  const controls = new OrbitControls(camera, renderer.domElement);
  renderer.domElement.style.touchAction = "none";
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enableRotate = true;
  controls.enableZoom = true;
  controls.enablePan = true;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.minPolarAngle = 0.1;
  controls.minDistance = 6.5;
  controls.maxDistance = 85;

  function getPortraitScale() {
    const aspect = Math.max(container.clientWidth || width, 1) / Math.max(container.clientHeight || height, 1);
    if (aspect < 1) {
      return Math.min(2.25, Math.max(1.75, 1.08 / aspect));
    }
    return 1.0;
  }

  function getPresetCamera(presetKey) {
    const ps = getPortraitScale();
    const base = {
      all: { pos: [0, 6.8, 33.8 * ps], target: [0, 5.4, 0] },
      "all-in": { pos: [0, 5.8, 20.5 * ps], target: [0, 5.6, 0] },
      "3/F": { pos: [1.0, 9.8, 12.5 * Math.min(ps, 1.55)], target: [0.3, 7.6, -0.4] },
      "2/F": { pos: [-1.4, 6.4, 12.5 * Math.min(ps, 1.55)], target: [-0.3, 4.4, -0.4] },
      "1/F": { pos: [1.2, 3.0, 12.8 * Math.min(ps, 1.55)], target: [0, 1.3, -0.3] },
      garden: { pos: [-3.8, 4.2, 15.5 * Math.min(ps, 1.45)], target: [0, 0.6, 5.2] }
    };
    return base[presetKey] || base.all;
  }

  const initCam = getPresetCamera("all");
  camera.position.set(...initCam.pos);
  controls.target.set(...initCam.target);
  controls.update();

  // ── Subtle Post-Processing (Bloom tuned low so nothing washes out) ──
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.24, 0.35, 0.88);
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());

  // ── Cinematic Gradient Sky Dome ──
  const skyUniforms = {
    uTop: { value: new THREE.Color("#1f2847") },
    uMid: { value: new THREE.Color("#564860") },
    uBottom: { value: new THREE.Color("#c88e64") }
  };
  scene.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(120, 32, 20),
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
            vec3 col = mix(uBottom, uMid, smoothstep(-0.08, 0.22, h));
            col = mix(col, uTop, smoothstep(0.20, 0.72, h));
            gl_FragColor = vec4(col, 1.0);
          }
        `
      })
    )
  );

  // ── Procedural Canvas Textures ──
  function makeCandlestickTexture() {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 128;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#101824";
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = "rgba(120,160,190,0.18)";
    for (let y = 24; y < 128; y += 24) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
    }
    let y = 78;
    for (let i = 0; i < 18; i++) {
      const up = Math.random() > 0.42;
      const h = 10 + Math.random() * 26;
      const ny = up ? Math.max(18, y - h * 0.55) : Math.min(108, y + h * 0.55);
      ctx.strokeStyle = up ? "#3dd68c" : "#f06a6a";
      ctx.fillStyle = ctx.strokeStyle;
      ctx.fillRect(14 + i * 13, Math.min(y, ny), 7, Math.max(6, Math.abs(ny - y)));
      ctx.beginPath();
      ctx.moveTo(17.5 + i * 13, Math.min(y, ny) - 6);
      ctx.lineTo(17.5 + i * 13, Math.max(y, ny) + 6);
      ctx.stroke();
      y = ny;
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeMapTexture() {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 160;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#e8dec7";
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = "#8aa57f";
    ctx.beginPath(); ctx.ellipse(90, 82, 46, 28, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(178, 72, 34, 24, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#b5653a";
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(78, 74); ctx.quadraticCurveTo(132, 38, 178, 72); ctx.stroke();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeLawnTexture() {
    const c = document.createElement("canvas");
    c.width = 512; c.height = 512;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#485d3a";
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 4200; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? "rgba(104,132,74,0.22)" : "rgba(42,56,30,0.22)";
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 3 + Math.random() * 6, 2 + Math.random() * 4);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const klineTex = makeCandlestickTexture();
  const mapTex = makeMapTexture();
  const lawnTex = makeLawnTexture();

  // ── Materials (NO transmission: 0.92 whiteout!) ──
  const matPlaster = new THREE.MeshStandardMaterial({ color: "#e5dfd4", roughness: 0.78, metalness: 0.02 });
  const matWalnut = new THREE.MeshStandardMaterial({ color: "#4d3626", roughness: 0.58, metalness: 0.04 });
  const matSlate = new THREE.MeshStandardMaterial({ color: "#344150", roughness: 0.65, metalness: 0.06 });
  const matLightOak = new THREE.MeshStandardMaterial({ color: "#c2a178", roughness: 0.55, metalness: 0.04 });
  const matChampagne = new THREE.MeshStandardMaterial({ color: "#cbb898", roughness: 0.3, metalness: 0.72 });
  const matDarkMetal = new THREE.MeshStandardMaterial({ color: "#22242a", roughness: 0.35, metalness: 0.75 });
  const matIvory = new THREE.MeshStandardMaterial({ color: "#e6dfd4", roughness: 0.88 });
  const matRugDark = new THREE.MeshStandardMaterial({ color: "#3b3532", roughness: 0.95 });
  const matRugWarm = new THREE.MeshStandardMaterial({ color: "#a4927a", roughness: 0.95 });
  const matStone = new THREE.MeshStandardMaterial({ color: "#88837b", roughness: 0.78 });
  const matLawn = new THREE.MeshStandardMaterial({ map: lawnTex, roughness: 0.94 });
  const matLed2700K = new THREE.MeshStandardMaterial({ color: "#ffe9bc", emissive: "#ffc970", emissiveIntensity: 1.5, roughness: 0.2 });

  // Stable crisp transparent glass (never hides rooms or dogs on mobile!)
  const matGlass = new THREE.MeshPhysicalMaterial({
    color: "#d4e8f2",
    transparent: true,
    opacity: 0.14,
    roughness: 0.08,
    metalness: 0.1,
    depthWrite: false
  });

  // ── Lights ──
  const hemiLight = new THREE.HemisphereLight("#c9d9ee", "#423428", 0.42);
  scene.add(hemiLight);

  const dirLight = new THREE.DirectionalLight("#ffd8a6", 1.5);
  dirLight.position.set(20, 22, 14);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.set(2048, 2048);
  dirLight.shadow.camera.near = 2;
  dirLight.shadow.camera.far = 75;
  const sd = 20;
  dirLight.shadow.camera.left = -sd; dirLight.shadow.camera.right = sd;
  dirLight.shadow.camera.top = sd; dirLight.shadow.camera.bottom = -sd;
  dirLight.shadow.bias = -0.0003;
  scene.add(dirLight);

  // Stars
  const starsGeo = new THREE.BufferGeometry();
  const sPos = new Float32Array(220 * 3);
  for (let i = 0; i < 220; i++) {
    sPos[i * 3] = (Math.random() - 0.5) * 110;
    sPos[i * 3 + 1] = 16 + Math.random() * 44;
    sPos[i * 3 + 2] = -32 - Math.random() * 40;
  }
  starsGeo.setAttribute("position", new THREE.BufferAttribute(sPos, 3));
  const starsMat = new THREE.PointsMaterial({ color: "#f6f0e2", size: 0.3, transparent: true, opacity: 0.2 });
  scene.add(new THREE.Points(starsGeo, starsMat));

  // ── Ground Terrace & Garden ──
  const ground = new THREE.Mesh(new THREE.CylinderGeometry(20.5, 22, 1.2, 48), matLawn);
  ground.position.y = -0.6;
  ground.receiveShadow = true;
  scene.add(ground);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(19.2, 0.28, 11.4), matStone);
  plinth.position.set(0, 0.14, 0.5);
  plinth.receiveShadow = true;
  scene.add(plinth);

  for (let i = 0; i < 4; i++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.1, 0.95), matPlaster);
    step.position.set(-2.4, 0.06, 7.0 + i * 1.28);
    step.receiveShadow = true;
    scene.add(step);
  }

  // Garden bollards
  const bollardLights = [];
  [
    [-8.4, 5.4],
    [-4.6, 8.8],
    [-0.1, 8.8],
    [6.6, 6.2]
  ].forEach(([bx, bz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.85, 10), matDarkMetal);
    post.position.set(bx, 0.42, bz);
    scene.add(post);
    const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.14, 10), matLed2700K);
    bulb.position.set(bx, 0.84, bz);
    scene.add(bulb);
    const pl = new THREE.PointLight("#ffd28e", 1.1, 7);
    pl.position.set(bx, 1.0, bz);
    scene.add(pl);
    bollardLights.push(pl);
  });

  // ── Sleek Thin Floor Slabs ──
  function addSlab(w, d, y, offsetX, offsetZ) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(w, 0.2, d), matPlaster);
    slab.position.set(offsetX, y + 0.1, offsetZ);
    slab.castShadow = true;
    slab.receiveShadow = true;
    scene.add(slab);

    const floor = new THREE.Mesh(new THREE.BoxGeometry(w - 0.4, 0.04, d - 0.4), matLightOak);
    floor.position.set(offsetX, y + 0.22, offsetZ);
    floor.receiveShadow = true;
    scene.add(floor);

    const rim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.05, 0.06), matChampagne);
    rim.position.set(offsetX, y + 0.18, offsetZ + d / 2 - 0.02);
    scene.add(rim);

    const led = new THREE.Mesh(new THREE.BoxGeometry(w - 1.0, 0.035, 0.07), matLed2700K);
    led.position.set(offsetX, y - 0.02, offsetZ + d / 2 - 0.22);
    scene.add(led);
  }

  addSlab(16.4, 7.5, 0.28, 0.0, 0.0);
  addSlab(15.2, 6.7, 3.5, -0.7, -0.2);
  addSlab(14.0, 6.1, 6.75, 0.65, -0.35);

  // Substantial Modern Cantilevered Flat Roof + Rooftop Terrace (no sliced-box look)
  const roofY = 9.85;
  const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(15.4, 0.44, 7.2), matPlaster);
  roofSlab.position.set(0.45, roofY + 0.22, -0.35);
  roofSlab.castShadow = true;
  roofSlab.receiveShadow = true;
  scene.add(roofSlab);

  const roofFascia = new THREE.Mesh(new THREE.BoxGeometry(15.65, 0.28, 7.42), matDarkMetal);
  roofFascia.position.set(0.45, roofY + 0.34, -0.35);
  scene.add(roofFascia);

  const roofChampagneTrim = new THREE.Mesh(new THREE.BoxGeometry(15.72, 0.06, 7.5), matChampagne);
  roofChampagneTrim.position.set(0.45, roofY + 0.49, -0.35);
  scene.add(roofChampagneTrim);

  // Rooftop indirect 2700K eave LED strip
  const roofLed = new THREE.Mesh(new THREE.BoxGeometry(14.4, 0.04, 0.09), matLed2700K);
  roofLed.position.set(0.45, roofY - 0.02, 3.05);
  scene.add(roofLed);

  // Rooftop wooden deck inlay
  const roofDeck = new THREE.Mesh(new THREE.BoxGeometry(13.8, 0.06, 5.8), matLightOak);
  roofDeck.position.set(0.45, roofY + 0.5, -0.35);
  roofDeck.receiveShadow = true;
  scene.add(roofDeck);

  // Rooftop glass balustrade railings
  const rRailFront = new THREE.Mesh(new THREE.BoxGeometry(14.6, 0.72, 0.05), matGlass);
  rRailFront.position.set(0.45, roofY + 0.88, 2.95);
  scene.add(rRailFront);
  const rCapFront = new THREE.Mesh(new THREE.BoxGeometry(14.66, 0.045, 0.08), matChampagne);
  rCapFront.position.set(0.45, roofY + 1.25, 2.95);
  scene.add(rCapFront);
  [-6.8, 7.7].forEach((rx) => {
    const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.72, 6.4), matGlass);
    sideR.position.set(rx, roofY + 0.88, -0.25);
    scene.add(sideR);
  });

  // Rooftop warm bollards & planters
  const winterSnowGroup = new THREE.Group();
  winterSnowGroup.visible = false;
  scene.add(winterSnowGroup);
  const matSnow = new THREE.MeshStandardMaterial({ color: "#f2f6fa", roughness: 0.9, metalness: 0.02 });
  const roofSnow = new THREE.Mesh(new THREE.BoxGeometry(15.5, 0.1, 7.25), matSnow);
  roofSnow.position.set(0.45, roofY + 0.56, -0.35);
  winterSnowGroup.add(roofSnow);

  [-4.6, 0.6, 5.2].forEach((bx) => {
    const rPost = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.62, 10), matDarkMetal);
    rPost.position.set(bx, roofY + 0.82, 2.1);
    scene.add(rPost);
    const rBulb = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.14, 10), matLed2700K);
    rBulb.position.set(bx, roofY + 1.12, 2.1);
    scene.add(rBulb);
  });
  [
    [-5.8, -1.6],
    [6.1, -1.5]
  ].forEach(([px, pz]) => {
    const rp = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.42, 0.75), matStone);
    rp.position.set(px, roofY + 0.7, pz);
    scene.add(rp);
    const shrubM = new THREE.MeshStandardMaterial({ color: "#4e6d44", roughness: 0.88 });
    const sh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 1), shrubM);
    sh.scale.set(1.2, 0.75, 0.9);
    sh.position.set(px, roofY + 1.05, pz);
    scene.add(sh);
  });

  // Back wall + subtle timber louvers
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(16.0, 9.6, 0.34), matPlaster);
  backWall.position.set(0, 5.1, -3.4);
  backWall.receiveShadow = true;
  scene.add(backWall);

  for (let i = 0; i < 8; i++) {
    const louver = new THREE.Mesh(new THREE.BoxGeometry(0.08, 6.4, 0.22), matLightOak);
    louver.position.set(-7.9, 3.55, -2.5 + i * 0.72);
    scene.add(louver);
  }

  // ── Back Exterior Concrete Wall: Texture-Mapped Infinity Graffiti Mural Slot ──
  // Drop your custom pastel spray-paint PNG into: public/assets/graffiti/infinity-wall.png
  const graffitiLoader = new THREE.TextureLoader();
  const muralMat = new THREE.MeshStandardMaterial({
    transparent: true,
    opacity: 0.9,
    roughness: 0.92,
    metalness: 0.02,
    depthWrite: false
  });
  const muralPlane = new THREE.Mesh(new THREE.PlaneGeometry(14.8, 8.8), muralMat);
  muralPlane.position.set(0, 5.1, -3.59);
  muralPlane.rotation.y = Math.PI;
  muralPlane.receiveShadow = true;
  muralPlane.visible = false;
  scene.add(muralPlane);

  graffitiLoader.load(
    "./public/assets/graffiti/infinity-wall.png",
    (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      muralMat.map = tex;
      muralMat.needsUpdate = true;
      muralPlane.visible = true;
    },
    undefined,
    () => {
      // Keep cleanly hidden until user places infinity-wall.png
      muralPlane.visible = false;
    }
  );

  // Ultra-slim transparent glass bays
  function addGlassBay(x, y, z, w, h) {
    const glass = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), matGlass);
    glass.position.set(x, y, z);
    scene.add(glass);
    [
      [w, 0.045, 0.08, 0, h / 2],
      [w, 0.045, 0.08, 0, -h / 2],
      [0.045, h, 0.08, -w / 2, 0],
      [0.045, h, 0.08, w / 2, 0]
    ].forEach(([pw, ph, pd, ox, oy]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(pw, ph, pd), matChampagne);
      m.position.set(x + ox, y + oy, z);
      scene.add(m);
    });
  }
  addGlassBay(2.1, 1.9, 3.6, 4.6, 3.0);
  addGlassBay(-2.2, 5.15, 3.0, 4.4, 3.0);
  addGlassBay(2.5, 8.35, 2.55, 4.8, 2.85);

  // Curved glass-railing spiral staircase
  const stairCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(6.6, 0.4, 2.2),
    new THREE.Vector3(7.4, 1.95, 0.2),
    new THREE.Vector3(6.1, 3.65, -1.2),
    new THREE.Vector3(7.1, 5.3, 0.7),
    new THREE.Vector3(5.8, 6.95, 1.5)
  ]);
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(stairCurve, 56, 0.045, 10, false), matChampagne));
  const stairTreadPositions = [];
  for (let i = 0; i <= 18; i++) {
    const p = stairCurve.getPoint(i / 18);
    const tread = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.06, 0.38), matLightOak);
    tread.position.set(p.x - 0.16, p.y - 0.22, p.z);
    tread.rotation.y = Math.sin(i * 0.32) * 0.38;
    tread.castShadow = true;
    scene.add(tread);
    stairTreadPositions.push(new THREE.Vector3(tread.position.x, tread.position.y + 0.03, tread.position.z));
  }

  // ── Helper: Populate Rich Colorful Bookcase ──
  function addBookcase(g, x, y, z, frameMat) {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.3, 2.2, 0.3), frameMat);
    shelf.position.set(x, y + 1.1, z);
    shelf.castShadow = true;
    g.add(shelf);
    const bookColors = ["#b55239", "#3b6e8c", "#d8b882", "#557a55", "#7a5b82", "#d9894a"];
    for (let row = 0; row < 3; row++) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.03, 0.04), matLed2700K);
      strip.position.set(x, y + 0.55 + row * 0.62, z + 0.16);
      g.add(strip);
      for (let b = 0; b < 7; b++) {
        const bh = 0.24 + Math.random() * 0.16;
        const book = new THREE.Mesh(
          new THREE.BoxGeometry(0.18, bh, 0.18),
          new THREE.MeshStandardMaterial({ color: bookColors[(row * 7 + b) % bookColors.length], roughness: 0.75 })
        );
        book.position.set(x - 0.8 + b * 0.26, y + 0.34 + row * 0.62 + bh / 2, z + 0.08);
        g.add(book);
      }
    }
  }

  // Helper: Glass-Cloche Red Rose (The Little Prince / B612 Easter Egg)
  const roseGlowMats = [];
  function addPottedPlant(g, x, y, z) {
    const roseGrp = new THREE.Group();
    roseGrp.position.set(x, y, z);

    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.21, 0.08, 12),
      new THREE.MeshStandardMaterial({ color: "#5c4332", roughness: 0.78 })
    );
    base.position.y = 0.04;

    const stemMat = new THREE.MeshStandardMaterial({ color: "#2f5d32", roughness: 0.82 });
    const leafMat = new THREE.MeshStandardMaterial({ color: "#3d7a40", roughness: 0.75 });

    // Slender, slightly curved dark-green stem
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.07, 0),
      new THREE.Vector3(0.015, 0.18, 0.008),
      new THREE.Vector3(-0.012, 0.29, -0.006),
      new THREE.Vector3(0, 0.37, 0)
    ]);
    const stem = new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 12, 0.013, 6, false), stemMat);

    // 2 small angled green leaves jutting out from the stem
    const leafGeo = new THREE.BoxGeometry(0.09, 0.016, 0.045);
    const leaf1 = new THREE.Mesh(leafGeo, leafMat);
    leaf1.position.set(0.048, 0.19, 0.01);
    leaf1.rotation.set(0.15, 0.35, 0.45);
    const leaf2 = new THREE.Mesh(leafGeo, leafMat);
    leaf2.position.set(-0.046, 0.25, -0.01);
    leaf2.rotation.set(-0.12, -0.4, -0.48);

    // Small green calyx/cup directly under the bloom
    const calyx = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.016, 0.042, 7), stemMat);
    calyx.position.y = 0.375;

    // Multi-layered blooming rose head (deeper red inner core + curled inner petals + flared outer petals)
    const bloomGrp = new THREE.Group();
    bloomGrp.position.y = 0.415;

    const deepRedMat = new THREE.MeshStandardMaterial({
      color: "#9e1928",
      emissive: "#6e0f1a",
      emissiveIntensity: 0.4,
      roughness: 0.42
    });
    const crimsonMat = new THREE.MeshStandardMaterial({
      color: "#d92b40",
      emissive: "#a81d2e",
      emissiveIntensity: 0.48,
      roughness: 0.4
    });
    const outerRedMat = new THREE.MeshStandardMaterial({
      color: "#e63b4f",
      emissive: "#b32436",
      emissiveIntensity: 0.45,
      roughness: 0.42
    });
    roseGlowMats.push(deepRedMat, crimsonMat, outerRedMat);

    // Tightly curled inner bud core
    const core = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.068, 0.055), deepRedMat);
    core.position.y = 0.018;
    core.rotation.y = Math.PI / 4;
    bloomGrp.add(core);

    // Inner ring of 4 curled petals
    const innerPetalGeo = new THREE.BoxGeometry(0.058, 0.068, 0.02);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.35;
      const p = new THREE.Mesh(innerPetalGeo, crimsonMat);
      p.position.set(Math.cos(a) * 0.036, 0.016, Math.sin(a) * 0.036);
      p.rotation.y = -a + Math.PI / 2;
      p.rotation.x = -0.22; // gently cupped inward
      bloomGrp.add(p);
    }

    // Outer ring of 6 slightly flared petals
    const outerPetalGeo = new THREE.BoxGeometry(0.072, 0.064, 0.022);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const p = new THREE.Mesh(outerPetalGeo, outerRedMat);
      p.position.set(Math.cos(a) * 0.064, 0.002, Math.sin(a) * 0.064);
      p.rotation.y = -a + Math.PI / 2;
      p.rotation.x = 0.42; // flared outward for crisp rose silhouette
      bloomGrp.add(p);
    }

    const dome = new THREE.Mesh(
      new THREE.CylinderGeometry(0.17, 0.17, 0.52, 16, 1, false),
      new THREE.MeshPhysicalMaterial({
        color: "#eef6fc",
        transparent: true,
        opacity: 0.26,
        roughness: 0.08,
        depthWrite: false
      })
    );
    dome.position.y = 0.34;

    const hitRose = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.65, 8),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    hitRose.position.y = 0.34;
    hitRose.userData = {
      type: "rose",
      floor: "B612",
      roomName: "Rose of the Day",
      roleName: "Glass-Cloche Rose",
      roleTitle: "Click to read today's quote"
    };

    roseGrp.add(base, stem, leaf1, leaf2, calyx, bloomGrp, dome, hitRose);
    g.add(roseGrp);
    if (typeof interactiveMeshes !== "undefined") interactiveMeshes.push(hitRose);
  }

  // ── Unified Matte Voxel Helper (roughness: 0.7, metalness: 0.05, zero outlines) ──
  const voxelMatCache = new Map();
  function vMat(hex, opts = {}) {
    const key = `${hex}|${opts.emissive || ""}|${opts.ei || 0}`;
    if (!voxelMatCache.has(key)) {
      voxelMatCache.set(
        key,
        new THREE.MeshStandardMaterial({
          color: hex,
          roughness: opts.roughness ?? 0.7,
          metalness: opts.metalness ?? 0.05,
          emissive: opts.emissive || "#000000",
          emissiveIntensity: opts.ei || 0
        })
      );
    }
    return voxelMatCache.get(key);
  }
  function vBox(parent, w, h, d, hex, x = 0, y = 0, z = 0, opts = {}) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), vMat(hex, opts));
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  // ── 9 Distinct Articulated Voxel Specialists ──
  function addSpecialist(g, id) {
    const root = new THREE.Group();
    root.position.set(0.0, 0.0, 0.25);

    const head = new THREE.Group();
    head.position.set(0, 0.74, 0);
    head.scale.setScalar(1.1);
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.34, 0.62, 0);
    const rightArm = new THREE.Group();
    rightArm.position.set(0.34, 0.62, 0);
    const tail = new THREE.Group();
    tail.position.set(0, 0.34, -0.22);
    root.scale.setScalar(1.18);
    root.add(head, leftArm, rightArm, tail);

    if (id === "ai-lab") {
      // 02 AI 工具實驗室 — AI 機械人: silver-white + matte black, cyan visor eyes, antenna
      vBox(root, 0.5, 0.52, 0.34, "#dde3e8", 0, 0.44, 0);
      vBox(root, 0.16, 0.2, 0.16, "#2c3138", -0.14, 0.1, 0);
      vBox(root, 0.16, 0.2, 0.16, "#2c3138", 0.14, 0.1, 0);
      vBox(head, 0.54, 0.42, 0.38, "#e6ebf0", 0, 0.21, 0);
      vBox(head, 0.44, 0.2, 0.05, "#1a2538", 0, 0.21, 0.18);
      vBox(head, 0.1, 0.08, 0.03, "#00e5ff", -0.11, 0.22, 0.205, { emissive: "#00e5ff", ei: 1.2 });
      vBox(head, 0.1, 0.08, 0.03, "#00e5ff", 0.11, 0.22, 0.205, { emissive: "#00e5ff", ei: 1.2 });
      vBox(head, 0.05, 0.18, 0.05, "#2c3138", 0, 0.5, 0);
      vBox(head, 0.09, 0.09, 0.09, "#00e5ff", 0, 0.62, 0, { emissive: "#00e5ff", ei: 1.3 });
      vBox(leftArm, 0.14, 0.38, 0.14, "#cbd3da", -0.05, -0.14, 0);
      vBox(rightArm, 0.14, 0.38, 0.14, "#cbd3da", 0.05, -0.14, 0);
    } else if (id === "articulation") {
      // 01 自我進修學院 — 地理學家: white/grey hair, glasses, brown robe, globe & thick book
      vBox(root, 0.52, 0.68, 0.38, "#6e4e35", 0, 0.34, 0); // brown robe
      vBox(root, 0.34, 0.56, 0.06, "#856247", 0, 0.34, 0.18); // robe trim
      vBox(head, 0.44, 0.38, 0.36, "#f0cbb0", 0, 0.19, 0); // face
      // White/grey hair & beard
      vBox(head, 0.48, 0.16, 0.4, "#d8dbe0", 0, 0.36, -0.02);
      vBox(head, 0.1, 0.24, 0.28, "#cfd3d9", -0.24, 0.22, -0.02);
      vBox(head, 0.1, 0.24, 0.28, "#cfd3d9", 0.24, 0.22, -0.02);
      vBox(head, 0.28, 0.14, 0.08, "#e2e5ea", 0, 0.05, 0.18); // white beard
      // Glasses
      vBox(head, 0.14, 0.1, 0.04, "#3b322c", -0.11, 0.21, 0.19);
      vBox(head, 0.14, 0.1, 0.04, "#3b322c", 0.11, 0.21, 0.19);
      vBox(head, 0.06, 0.03, 0.04, "#3b322c", 0, 0.21, 0.19);
      vBox(head, 0.07, 0.06, 0.04, "#e6f2ff", -0.11, 0.21, 0.205);
      vBox(head, 0.07, 0.06, 0.04, "#e6f2ff", 0.11, 0.21, 0.205);
      vBox(leftArm, 0.14, 0.38, 0.14, "#6e4e35", -0.04, -0.14, 0);
      vBox(rightArm, 0.14, 0.38, 0.14, "#6e4e35", 0.04, -0.14, 0);
      // Thick book in right hand
      vBox(rightArm, 0.18, 0.24, 0.08, "#4a3322", 0.1, -0.24, 0.12);
      vBox(rightArm, 0.14, 0.2, 0.05, "#f2ead8", 0.1, -0.24, 0.15);
      // Mini globe beside him
      vBox(root, 0.16, 0.04, 0.16, "#5a422e", -0.52, 0.02, 0.12);
      vBox(root, 0.04, 0.18, 0.04, "#b89650", -0.52, 0.12, 0.12);
      const globe = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 12, 12),
        new THREE.MeshStandardMaterial({ color: "#4f8fa8", roughness: 0.55 })
      );
      globe.position.set(-0.58, 0.46, 0.12);
      globe.castShadow = true;
      root.add(globe);
    } else if (id === "philosophy") {
      // 03 靈感與思維 — 小狐狸: orange-red body, pointed ears, big white tail tip
      vBox(root, 0.44, 0.46, 0.34, "#d95b2b", 0, 0.34, 0);
      vBox(root, 0.26, 0.28, 0.05, "#faf5ec", 0, 0.32, 0.16);
      vBox(root, 0.12, 0.14, 0.14, "#3b2318", -0.12, 0.07, 0.02);
      vBox(root, 0.12, 0.14, 0.14, "#3b2318", 0.12, 0.07, 0.02);
      vBox(head, 0.48, 0.36, 0.36, "#e36434", 0, 0.14, 0);
      vBox(head, 0.3, 0.12, 0.06, "#faf5ec", 0, 0.04, 0.17);
      // Pointed ears
      vBox(head, 0.12, 0.24, 0.1, "#d95b2b", -0.16, 0.4, 0);
      vBox(head, 0.12, 0.24, 0.1, "#d95b2b", 0.16, 0.4, 0);
      vBox(head, 0.06, 0.14, 0.04, "#2e1b12", -0.16, 0.4, 0.05);
      vBox(head, 0.06, 0.14, 0.04, "#2e1b12", 0.16, 0.4, 0.05);
      vBox(head, 0.09, 0.04, 0.04, "#2e1b12", -0.11, 0.16, 0.19);
      vBox(head, 0.09, 0.04, 0.04, "#2e1b12", 0.11, 0.16, 0.19);
      vBox(head, 0.08, 0.06, 0.06, "#2e1b12", 0, 0.06, 0.2);
      // Big fluffy orange tail with prominent white tip
      vBox(tail, 0.22, 0.24, 0.42, "#e36434", 0, 0.08, -0.18);
      vBox(tail, 0.24, 0.24, 0.2, "#ffffff", 0, 0.12, -0.44);
      vBox(leftArm, 0.12, 0.3, 0.12, "#d95b2b", -0.02, -0.12, 0);
      vBox(rightArm, 0.12, 0.3, 0.12, "#d95b2b", 0.02, -0.12, 0);
      // Lush golden wheat / straw field around the fox (grounded on room group g)
      const wheatGrp = new THREE.Group();
      wheatGrp.position.set(0, 0, 0.25);
      // Soft golden straw bedding patch
      vBox(wheatGrp, 2.2, 0.04, 1.5, "#d4a63a", 0, 0.02, 0);
      const wheatColors = ["#f2cd5c", "#e8b948", "#d9a438", "#f7dc7a"];
      for (let i = 0; i < 32; i++) {
        const angle = (i / 32) * Math.PI * 2 + (i % 3) * 0.25;
        const r = 0.55 + (i % 4) * 0.22;
        const wx = Math.cos(angle) * r * 1.15;
        const wz = Math.sin(angle) * r * 0.72;
        const wh = 0.26 + (i % 5) * 0.08;
        const col = wheatColors[i % wheatColors.length];
        const stalk = vBox(wheatGrp, 0.045, wh, 0.045, col, wx, wh * 0.5, wz);
        stalk.rotation.z = Math.sin(i * 1.7) * 0.22;
        stalk.rotation.x = Math.cos(i * 1.3) * 0.16;
        // Golden wheat head tip
        vBox(wheatGrp, 0.075, 0.12, 0.075, "#f7dc7a", wx + Math.sin(stalk.rotation.z) * -0.04, wh + 0.04, wz);
      }
      g.add(wheatGrp);
    } else if (id === "trading") {
      // 05 投資教練・市場訓練場 — 國王: gold crown, bright red cape with white fur trim
      vBox(root, 0.5, 0.58, 0.34, "#8a1c1c", 0, 0.42, 0); // tunic
      vBox(root, 0.62, 0.66, 0.12, "#c62828", 0, 0.36, -0.18); // bright red cape
      vBox(root, 0.64, 0.12, 0.14, "#f7f5f0", 0, 0.08, -0.18); // white fur bottom trim
      vBox(root, 0.58, 0.14, 0.4, "#f7f5f0", 0, 0.68, -0.02); // white fur collar
      vBox(root, 0.16, 0.14, 0.16, "#2c2420", -0.14, 0.07, 0);
      vBox(root, 0.16, 0.14, 0.16, "#2c2420", 0.14, 0.07, 0);
      vBox(head, 0.46, 0.38, 0.36, "#f0cbb0", 0, 0.19, 0);
      vBox(head, 0.06, 0.06, 0.04, "#1f1d1b", -0.11, 0.21, 0.19);
      vBox(head, 0.06, 0.06, 0.04, "#1f1d1b", 0.11, 0.21, 0.19);
      vBox(head, 0.22, 0.06, 0.06, "#5c4a3e", 0, 0.1, 0.19); // mustache
      // Gold crown
      vBox(head, 0.44, 0.14, 0.38, "#f5c542", 0, 0.43, 0, { metalness: 0.45, roughness: 0.3 });
      vBox(head, 0.09, 0.12, 0.09, "#ffd966", -0.16, 0.52, 0.12, { metalness: 0.45, roughness: 0.3 });
      vBox(head, 0.09, 0.14, 0.09, "#ffd966", 0, 0.53, 0.12, { metalness: 0.45, roughness: 0.3 });
      vBox(head, 0.09, 0.12, 0.09, "#ffd966", 0.16, 0.52, 0.12, { metalness: 0.45, roughness: 0.3 });
      vBox(leftArm, 0.14, 0.36, 0.14, "#b71c1c", -0.04, -0.14, 0);
      vBox(rightArm, 0.14, 0.36, 0.14, "#b71c1c", 0.04, -0.14, 0);
    } else if (id === "tax") {
      // 07 預留空間 — 沙漠小蛇: golden/soft yellow coiled voxel snake quietly resting on warm sand
      vBox(root, 1.05, 0.06, 0.85, "#e6d2aa", 0, 0.03, 0.45); // warm desert sand pad
      vBox(root, 0.85, 0.04, 0.65, "#eddcb9", 0, 0.07, 0.45);
      // Coiled golden snake body (outer ring segments)
      vBox(root, 0.68, 0.16, 0.18, "#e5b83b", 0, 0.16, 0.72); // front coil
      vBox(root, 0.18, 0.16, 0.56, "#d9a92f", -0.26, 0.16, 0.46); // left coil
      vBox(root, 0.68, 0.16, 0.18, "#e5b83b", 0, 0.16, 0.2); // back coil
      vBox(root, 0.18, 0.16, 0.52, "#d9a92f", 0.26, 0.16, 0.44); // right coil
      // Upper inner coil
      vBox(root, 0.42, 0.14, 0.36, "#f2cf5c", 0, 0.28, 0.45);
      // Cute raised snake head facing forward
      vBox(root, 0.16, 0.28, 0.16, "#f2cf5c", 0.08, 0.46, 0.56); // neck
      vBox(root, 0.26, 0.2, 0.28, "#f7dc7a", 0.08, 0.62, 0.62); // head
      vBox(root, 0.05, 0.05, 0.03, "#2b2116", 0.0, 0.64, 0.76); // eye L
      vBox(root, 0.05, 0.05, 0.03, "#2b2116", 0.16, 0.64, 0.76); // eye R
      vBox(root, 0.06, 0.03, 0.08, "#d95b5b", 0.08, 0.56, 0.78); // tiny tongue
      head.visible = false;
      leftArm.visible = false;
      rightArm.visible = false;
      tail.visible = false;
    } else if (id === "wealth") {
      // 06 財富總部・資產配置 — 商人: dark suit, top hat, tie, stack of gold coins/ledger
      vBox(root, 0.48, 0.56, 0.34, "#23272e", 0, 0.42, 0); // dark suit
      vBox(root, 0.18, 0.34, 0.05, "#f5f4f0", 0, 0.46, 0.16); // shirt
      vBox(root, 0.08, 0.28, 0.06, "#8c2d2d", 0, 0.42, 0.18); // tie
      vBox(root, 0.16, 0.16, 0.16, "#1b1d22", -0.14, 0.08, 0);
      vBox(root, 0.16, 0.16, 0.16, "#1b1d22", 0.14, 0.08, 0);
      vBox(head, 0.44, 0.38, 0.36, "#f0cbb0", 0, 0.19, 0);
      vBox(head, 0.06, 0.06, 0.04, "#1b1d22", -0.1, 0.21, 0.19);
      vBox(head, 0.06, 0.06, 0.04, "#1b1d22", 0.1, 0.21, 0.19);
      // Top hat
      vBox(head, 0.56, 0.06, 0.48, "#1b1d22", 0, 0.39, 0);
      vBox(head, 0.36, 0.26, 0.32, "#23272e", 0, 0.54, 0);
      vBox(head, 0.38, 0.05, 0.34, "#d4af37", 0, 0.44, 0); // gold hat band
      vBox(leftArm, 0.13, 0.36, 0.13, "#23272e", -0.04, -0.14, 0);
      vBox(rightArm, 0.13, 0.36, 0.13, "#23272e", 0.04, -0.14, 0);
      // Stack of gold coins + ledger beside him
      vBox(root, 0.14, 0.06, 0.14, "#e6b83a", 0.52, 0.03, 0.18, { metalness: 0.6, roughness: 0.25 });
      vBox(root, 0.14, 0.06, 0.14, "#f0c850", 0.52, 0.09, 0.18, { metalness: 0.6, roughness: 0.25 });
      vBox(root, 0.14, 0.06, 0.14, "#e6b83a", 0.52, 0.15, 0.18, { metalness: 0.6, roughness: 0.25 });
      vBox(root, 0.24, 0.06, 0.18, "#3e2e22", -0.5, 0.03, 0.16); // ledger
      // Tiny glowing stars on the back wall behind him for counting
      const starCoords = [
        [-0.95, 1.55], [-0.55, 1.85], [-0.2, 1.65], [0.22, 1.9], [0.6, 1.7], [0.95, 1.5],
        [-0.78, 1.28], [-0.36, 1.42], [0.05, 1.32], [0.45, 1.46], [0.82, 1.22],
        [-0.12, 2.02], [0.48, 2.05], [-0.62, 2.06]
      ];
      starCoords.forEach(([sx, sy]) => {
        vBox(root, 0.06, 0.06, 0.04, "#ffe066", sx, sy, -1.05, { emissive: "#ffd43b", ei: 1.4 });
      });
    } else if (id === "career-brand") {
      // 04 個人職涯 Studio — 點燈人: dark cap, dark blue/grey uniform, glowing golden street lamp
      vBox(root, 0.48, 0.56, 0.34, "#2f3d52", 0, 0.42, 0); // dark blue uniform
      vBox(root, 0.16, 0.16, 0.16, "#1f242c", -0.14, 0.08, 0);
      vBox(root, 0.16, 0.16, 0.16, "#1f242c", 0.14, 0.08, 0);
      vBox(head, 0.44, 0.38, 0.36, "#f0cbb0", 0, 0.19, 0);
      vBox(head, 0.06, 0.06, 0.04, "#1f242c", -0.1, 0.21, 0.19);
      vBox(head, 0.06, 0.06, 0.04, "#1f242c", 0.1, 0.21, 0.19);
      // Dark uniform cap
      vBox(head, 0.48, 0.14, 0.38, "#1f2937", 0, 0.38, 0);
      vBox(head, 0.34, 0.05, 0.14, "#111827", 0, 0.32, 0.22); // cap visor
      vBox(leftArm, 0.13, 0.36, 0.13, "#2f3d52", -0.04, -0.14, 0);
      vBox(rightArm, 0.13, 0.36, 0.13, "#2f3d52", 0.04, -0.14, 0);
      // Glowing golden/warm yellow street lamp held in right hand
      vBox(root, 0.05, 1.05, 0.05, "#262b33", 0.56, 0.52, 0.16);
      vBox(root, 0.22, 0.24, 0.22, "#ffd966", 0.56, 1.08, 0.16, { emissive: "#ffb703", ei: 1.5 });
      vBox(root, 0.26, 0.05, 0.26, "#1f242c", 0.56, 1.22, 0.16);
    } else if (id === "australia") {
      // 08 旅遊與世界探索 — 飛行員: brown aviator cap, goggles, scarf, light brown flight jacket
      vBox(root, 0.48, 0.54, 0.34, "#a67c52", 0, 0.44, 0); // light brown jacket
      vBox(root, 0.14, 0.24, 0.16, "#4a3c31", -0.14, 0.12, 0); // left boot
      vBox(root, 0.14, 0.24, 0.16, "#4a3c31", 0.14, 0.12, 0); // right boot
      vBox(root, 0.5, 0.1, 0.36, "#c89b6e", 0, 0.68, 0.02); // scarf collar
      vBox(root, 0.14, 0.3, 0.06, "#c89b6e", 0.16, 0.56, 0.19); // scarf tail
      vBox(head, 0.44, 0.38, 0.36, "#f0cbb0", 0, 0.19, 0); // face
      vBox(head, 0.06, 0.06, 0.04, "#241d16", -0.1, 0.17, 0.19);
      vBox(head, 0.06, 0.06, 0.04, "#241d16", 0.1, 0.17, 0.19);
      // Brown aviator cap + ear flaps
      vBox(head, 0.48, 0.18, 0.4, "#5c3b24", 0, 0.36, -0.01);
      vBox(head, 0.08, 0.24, 0.28, "#5c3b24", -0.25, 0.2, 0);
      vBox(head, 0.08, 0.24, 0.28, "#5c3b24", 0.25, 0.2, 0);
      // Aviator goggles on forehead
      vBox(head, 0.44, 0.05, 0.04, "#2b211a", 0, 0.31, 0.19);
      vBox(head, 0.15, 0.11, 0.06, "#b8d4e3", -0.11, 0.31, 0.21, { emissive: "#6ba4c4", ei: 0.35 });
      vBox(head, 0.15, 0.11, 0.06, "#b8d4e3", 0.11, 0.31, 0.21, { emissive: "#6ba4c4", ei: 0.35 });
      vBox(leftArm, 0.14, 0.38, 0.14, "#966d46", -0.04, -0.14, 0);
      vBox(rightArm, 0.14, 0.38, 0.14, "#966d46", 0.04, -0.14, 0);
      // Small wrench in right hand for repair animation
      vBox(rightArm, 0.05, 0.22, 0.04, "#b0bec5", 0.06, -0.32, 0.1, { metalness: 0.65, roughness: 0.3 });
      vBox(rightArm, 0.1, 0.06, 0.04, "#90a4ae", 0.06, -0.42, 0.1, { metalness: 0.65, roughness: 0.3 });
      // Mini voxel airplane beside him
      vBox(root, 0.56, 0.16, 0.18, "#d9c3a3", 0.68, 0.18, 0.22); // fuselage
      vBox(root, 0.14, 0.05, 0.68, "#c9a87c", 0.62, 0.28, 0.22); // upper wing
      vBox(root, 0.14, 0.05, 0.62, "#b89668", 0.62, 0.1, 0.22); // lower wing
      vBox(root, 0.12, 0.16, 0.05, "#8b5e3c", 0.94, 0.28, 0.22); // tail fin
      vBox(root, 0.04, 0.24, 0.04, "#3b2c20", 0.39, 0.18, 0.22); // propeller
    } else {
      // 09 資訊雷達站 — 天文學家: pointed dark blue starry hat, dark blue robe, telescope beside him
      vBox(root, 0.5, 0.68, 0.36, "#1e2e52", 0, 0.34, 0); // dark blue robe
      vBox(root, 0.16, 0.14, 0.16, "#141d33", -0.14, 0.07, 0);
      vBox(root, 0.16, 0.14, 0.16, "#141d33", 0.14, 0.07, 0);
      vBox(head, 0.44, 0.38, 0.36, "#f0cbb0", 0, 0.19, 0);
      vBox(head, 0.06, 0.06, 0.04, "#1e2e52", -0.1, 0.2, 0.19);
      vBox(head, 0.06, 0.06, 0.04, "#1e2e52", 0.1, 0.2, 0.19);
      // Pointed dark blue starry hat
      vBox(head, 0.58, 0.06, 0.5, "#162442", 0, 0.38, 0);
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(0.24, 0.52, 8),
        vMat("#1e315c")
      );
      cone.position.set(0, 0.64, 0);
      cone.castShadow = true;
      head.add(cone);
      vBox(head, 0.06, 0.06, 0.06, "#ffd966", 0.08, 0.6, 0.14, { emissive: "#ffd966", ei: 0.9 });
      vBox(head, 0.05, 0.05, 0.05, "#ffd966", -0.1, 0.5, 0.16, { emissive: "#ffd966", ei: 0.9 });
      vBox(leftArm, 0.13, 0.36, 0.13, "#1e2e52", -0.04, -0.14, 0);
      vBox(rightArm, 0.13, 0.36, 0.13, "#1e2e52", 0.04, -0.14, 0);
      // Telescope beside him
      vBox(root, 0.06, 0.54, 0.06, "#5c4332", 0.56, 0.27, 0.16);
      const scope = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.08, 0.62, 10),
        vMat("#c9a24d", { metalness: 0.5, roughness: 0.35 })
      );
      scope.position.set(0.56, 0.62, 0.22);
      scope.rotation.x = Math.PI / 3;
      scope.castShadow = true;
      root.add(scope);
    }

    g.add(root);
    return { group: root, head, leftArm, rightArm, tail };
  }

  // ── 9 Distinct Furnished Offices ──
  const ZONES = [
    // Top Floor (01–03)
    { id: "articulation", pos: [-3.8, 7.02, -0.5], kind: "study", body: "#9a7d5e", accent: "#e5c891" },
    { id: "ai-lab", pos: [0.3, 7.02, -0.7], kind: "ai", body: "#f0f4f8", accent: "#4cc9f0" },
    { id: "philosophy", pos: [4.1, 7.02, -0.5], kind: "zen", body: "#df8547", accent: "#f2c179" },
    // Middle Floor (04–06)
    { id: "career-brand", pos: [-4.4, 3.76, -0.4], kind: "studio", body: "#d9944e", accent: "#f2b872" },
    { id: "trading", pos: [-0.3, 3.76, -0.6], kind: "trading", body: "#8c6245", accent: "#3bd18b" },
    { id: "wealth", pos: [3.8, 3.76, -0.4], kind: "executive", body: "#2f3b4d", accent: "#d8b882" },
    // Bottom Floor (07–09)
    { id: "tax", pos: [-4.6, 0.54, -0.3], kind: "study", body: "#cfd8e3", accent: "#6d9bc4" },
    { id: "australia", pos: [-0.2, 0.54, -0.5], kind: "travel", body: "#c68854", accent: "#8cb07f" },
    { id: "travel-life", pos: [4.0, 0.54, -0.3], kind: "radar", body: "#cc6641", accent: "#e89a6a" }
  ];

  const interactiveMeshes = [];
  const roomLights = [];
  const roomDesks = [];
  const specialists = [];
  const serverLedMats = [];
  const aiHoloMeshes = [];
  const tradingMonMats = [];
  const zoneGroups = new Map();
  const roomGrowthMap = new Map();

  function makeTierGroup(parent) {
    const tg = new THREE.Group();
    parent.add(tg);
    return tg;
  }

  ZONES.forEach((z) => {
    const g = new THREE.Group();
    g.position.set(z.pos[0], z.pos[1], z.pos[2]);
    scene.add(g);
    zoneGroups.set(z.id, g);

    const tier1 = makeTierGroup(g); // 1–2 notes
    const tier2 = makeTierGroup(g); // 3–5 notes
    const tier3 = makeTierGroup(g); // 6+ notes
    const dynamicBooks = [];

    // Complete warm base furnishings (ALWAYS visible even when noteCount === 0!)
    const rug = new THREE.Mesh(
      new THREE.BoxGeometry(3.0, 0.03, 2.3),
      z.kind === "trading" || z.kind === "executive" ? matRugDark : matRugWarm
    );
    rug.position.set(0, 0.015, -0.1);
    g.add(rug);

    const deskGrp = new THREE.Group();
    const baseDesk = new THREE.Mesh(
      new THREE.BoxGeometry(1.98, 0.12, 0.78),
      z.kind === "trading" || z.kind === "executive" ? matWalnut : matLightOak
    );
    baseDesk.position.set(0, 0.48, 0.34);
    baseDesk.castShadow = true;
    baseDesk.receiveShadow = true;
    deskGrp.add(baseDesk);

    // 4 solid dark-metal legs grounded at y = 0
    const legGeo = new THREE.BoxGeometry(0.08, 0.42, 0.08);
    [
      [-0.88, 0.21, -0.31],
      [0.88, 0.21, -0.31],
      [-0.88, 0.21, 0.31],
      [0.88, 0.21, 0.31]
    ].forEach(([lx, ly, lz]) => {
      const leg = new THREE.Mesh(legGeo, matDarkMetal);
      leg.position.set(lx, ly, 0.34 + lz);
      leg.castShadow = true;
      deskGrp.add(leg);
    });
    deskGrp.visible = false; // Default hidden so characters & custom animations shine
    roomDesks.push(deskGrp);
    g.add(deskGrp);

    const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.08, 0.44), matIvory);
    chairSeat.position.set(0, 0.44, -0.45);
    const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.46, 0.08), matIvory);
    chairBack.position.set(0, 0.66, -0.65);
    g.add(chairSeat, chairBack);

    const baseCeilingLed = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.04, 0.08), matLed2700K);
    baseCeilingLed.position.set(0, 2.48, -1.7);
    g.add(baseCeilingLed);

    addPottedPlant(g, -1.2, 0, -1.35);

    // Room-specific rich furniture layered into growth tiers
    if (z.kind === "ai") {
      // Lv.1 starter screen
      const scr = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.44, 0.04), new THREE.MeshBasicMaterial({ color: "#4cc9f0" }));
      scr.position.set(-0.2, 1.06, -0.95);
      tier1.add(scr);
      // Lv.2 glowing server rack + hologram prism
      const rack = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.0, 0.55), matDarkMetal);
      rack.position.set(1.15, 1.0, -1.65);
      tier2.add(rack);
      const ledColors = ["#00e5ff", "#3bd18b", "#4cc9f0", "#76f2ff"];
      for (let i = 0; i < 4; i++) {
        const lm = new THREE.MeshBasicMaterial({ color: ledColors[i % ledColors.length], transparent: true, opacity: 0.9 });
        const led = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.06, 0.04), lm);
        led.position.set(1.15, 0.55 + i * 0.36, -1.36);
        tier2.add(led);
        serverLedMats.push({ mat: lm, phase: i * 1.4 });
      }
      const holo = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.24, 0),
        new THREE.MeshBasicMaterial({ color: "#5ce1e6", wireframe: true })
      );
      holo.position.set(-0.2, 1.38, -0.78);
      tier2.add(holo);
      aiHoloMeshes.push(holo);
      // Lv.3 extra plant + warm LED strip
      addPottedPlant(tier3, -1.18, 0, -0.8);
      const cove3 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.05, 0.08), matLed2700K);
      cove3.position.set(0, 2.45, -1.6);
      tier3.add(cove3);
    } else if (z.kind === "trading") {
      const monMat = new THREE.MeshBasicMaterial({ map: klineTex, color: "#ffffff" });
      tradingMonMats.push(monMat);
      // Lv.1 single monitor
      const mon1 = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.62, 0.05), monMat);
      mon1.position.set(-0.3, 1.15, -1.02);
      tier1.add(mon1);
      // Lv.2 dual angled monitor + big K-line data wall
      const mon2 = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.54, 0.05), monMat);
      mon2.position.set(0.68, 1.12, -0.88);
      mon2.rotation.y = -0.35;
      tier2.add(mon2);
      const wallBar = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.4, 0.06), monMat);
      wallBar.position.set(0, 1.65, -2.0);
      tier2.add(wallBar);
      // Lv.3 warm ambient strip + plant
      addPottedPlant(tier3, 1.15, 0, -0.5);
      const cove3 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.05, 0.08), matLed2700K);
      cove3.position.set(0, 2.45, -1.6);
      tier3.add(cove3);
    } else if (z.kind === "zen") {
      const tatami = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.04, 24), matRugWarm);
      tatami.position.set(0, 0.025, 0.1);
      tier1.add(tatami);
      const table = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.52, 0.28, 18), matLightOak);
      table.position.set(-0.4, 0.18, -0.55);
      tier2.add(table);
      const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 14), matLed2700K);
      lantern.position.set(1.05, 1.1, -1.4);
      tier2.add(lantern);
      addPottedPlant(tier3, -1.15, 0, -1.35);
      const cove3 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.05, 0.08), matLed2700K);
      cove3.position.set(0, 2.45, -1.6);
      tier3.add(cove3);
    } else if (z.kind === "travel") {
      const caseMesh = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.42, 0.28), new THREE.MeshStandardMaterial({ color: "#8c5230", roughness: 0.6 }));
      caseMesh.position.set(1.05, 0.21, -0.6);
      tier1.add(caseMesh);
      const mapWall = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.35, 0.06), new THREE.MeshBasicMaterial({ map: mapTex }));
      mapWall.position.set(0, 1.65, -2.0);
      tier2.add(mapWall);
      addPottedPlant(tier3, -1.1, 0, -1.2);
      const cove3 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.05, 0.08), matLed2700K);
      cove3.position.set(0, 2.45, -1.6);
      tier3.add(cove3);
    } else if (z.kind === "studio") {
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), matLed2700K);
      lamp.position.set(1.1, 1.45, -0.7);
      tier1.add(lamp);
      const board = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.2, 0.08), matIvory);
      board.position.set(0, 1.5, -1.95);
      tier2.add(board);
      addPottedPlant(tier3, -1.15, 0, -1.1);
      const cove3 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.05, 0.08), matLed2700K);
      cove3.position.set(0, 2.45, -1.6);
      tier3.add(cove3);
    } else if (z.kind === "radar") {
      const sofa = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.36, 0.7), matIvory);
      sofa.position.set(-0.2, 0.22, -0.7);
      tier1.add(sofa);
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 14), new THREE.MeshStandardMaterial({ color: "#3b6e8c", roughness: 0.45 }));
      globe.position.set(0.95, 0.95, -0.9);
      tier2.add(globe);
      addPottedPlant(tier3, -1.1, 0, -1.2);
      const cove3 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.05, 0.08), matLed2700K);
      cove3.position.set(0, 2.45, -1.6);
      tier3.add(cove3);
    } else {
      // Study / Executive (articulation, tax, wealth) with dynamic per-note book scaling
      const frameMat = z.kind === "executive" ? matWalnut : matSlate;
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.3, 2.2, 0.3), frameMat);
      shelf.position.set(0, 1.1, -1.9);
      tier1.add(shelf);
      const bookColors = ["#b55239", "#3b6e8c", "#d8b882", "#557a55", "#7a5b82", "#d9894a"];
      for (let row = 0; row < 3; row++) {
        for (let b = 0; b < 7; b++) {
          const bh = 0.24 + ((row * 7 + b) % 4) * 0.04;
          const book = new THREE.Mesh(
            new THREE.BoxGeometry(0.18, bh, 0.18),
            new THREE.MeshStandardMaterial({ color: bookColors[(row * 7 + b) % bookColors.length], roughness: 0.75 })
          );
          book.position.set(-0.8 + b * 0.26, 0.34 + row * 0.62 + bh / 2, -1.82);
          tier1.add(book);
          dynamicBooks.push(book);
        }
      }
      const sofa = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.32, 0.62), matIvory);
      sofa.position.set(-0.9, 0.2, 0.45);
      tier2.add(sofa);
      addPottedPlant(tier3, 1.15, 0, -0.4);
      const cove3 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.05, 0.08), matLed2700K);
      cove3.position.set(0, 2.45, -1.6);
      tier3.add(cove3);
    }

    // Articulated Voxel Specialist
    const figObj = addSpecialist(g, z.id);
    specialists.push({ ...figObj, roomId: z.id, phase: Math.random() * Math.PI * 2 });

    // Champagne-gold floor hover halo ring
    const haloMat = new THREE.MeshBasicMaterial({
      color: "#e6cb99",
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const haloRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.92, 32), haloMat);
    haloRing.rotation.x = -Math.PI / 2;
    haloRing.position.set(0, 0.04, 0.25);
    g.add(haloRing);

    const ROOM_META = {
      "articulation": { floor: "01", roomName: "自我進修學院", roleName: "地理學家", roleTitle: "翻閱百科全書的學者" },
      "ai-lab": { floor: "02", roomName: "AI 工具實驗室", roleName: "AI 機械人", roleTitle: "工具實驗與自動化助手" },
      "philosophy": { floor: "03", roomName: "靈感與思維", roleName: "小狐狸", roleTitle: "坐於書堆旁思考的夥伴" },
      "career-brand": { floor: "04", roomName: "個人職涯 Studio", roleName: "點燈人", roleTitle: "守住街燈的實踐者" },
      "trading": { floor: "05", roomName: "投資教練・市場訓練場", roleName: "國王", roleTitle: "掌控規則與紀律" },
      "wealth": { floor: "06", roomName: "財富總部・資產配置", roleName: "商人", roleTitle: "點算星星資產" },
      "tax": { floor: "07", roomName: "預留空間", roleName: "沙漠小蛇", roleTitle: "靈感孵化與沉靜轉折之地" },
      "australia": { floor: "08", roomName: "旅遊與世界探索", roleName: "飛行員", roleTitle: "世界航線與探索紀錄" },
      "travel-life": { floor: "09", roomName: "資訊雷達站", roleName: "天文學家", roleTitle: "觀察外界動態" }
    };
    const meta = ROOM_META[z.id] || { floor: "", roomName: z.id, roleName: z.id, roleTitle: "" };

    // Click & Hover Hitbox with full userData
    const hit = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.7, 2.8), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.set(0, 1.25, 0);
    hit.userData = { type: "room", roomId: z.id, ...meta, noteCount: 0 };
    g.add(hit);
    interactiveMeshes.push(hit);

    // Warm 2700K Interior Light (intensity scales with room growth)
    const pl = new THREE.PointLight("#ffd28e", 1.2, 9.5);
    pl.position.set(0, 2.25, 0.25);
    g.add(pl);
    roomLights.push(pl);

    roomGrowthMap.set(z.id, { tier1, tier2, tier3, dynamicBooks, light: pl, hit, haloMat, count: 0 });
  });

  // ── 3.5F Nordic Curved Glass Penthouse / Conservatory Dome (Personal Command Center) ──
  const phGroup = new THREE.Group();
  const phBaseY = roofY + 0.52;
  phGroup.position.set(0.45, phBaseY, -0.55);
  scene.add(phGroup);

  const phW = 9.0;
  const phD = 4.4;
  const phWallH = 1.25;
  const phArchR = phD / 2;

  const phFloor = new THREE.Mesh(new THREE.BoxGeometry(phW, 0.08, phD), matLightOak);
  phFloor.position.set(0, 0.04, 0);
  phFloor.receiveShadow = true;
  phGroup.add(phFloor);

  const phBackWall = new THREE.Mesh(
    new THREE.BoxGeometry(phW - 0.16, phWallH + 0.9, 0.14),
    new THREE.MeshStandardMaterial({ color: "#ece6dc", roughness: 0.9, metalness: 0.02 })
  );
  phBackWall.position.set(0, (phWallH + 0.9) / 2, -phD / 2 + 0.07);
  phBackWall.receiveShadow = true;
  phGroup.add(phBackWall);

  const phGlassMat = new THREE.MeshPhysicalMaterial({
    color: "#dceaf5",
    transparent: true,
    opacity: 0.22,
    roughness: 0.08,
    metalness: 0.08,
    depthWrite: false
  });
  const phFrameMat = new THREE.MeshStandardMaterial({ color: "#e9e3d8", roughness: 0.45, metalness: 0.12 });

  [-phW / 2, phW / 2].forEach((sx) => {
    const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(0.05, phWallH, phD), phGlassMat);
    sideGlass.position.set(sx, phWallH / 2 + 0.06, 0);
    phGroup.add(sideGlass);
    const semiCap = new THREE.Mesh(new THREE.CircleGeometry(phArchR, 28, 0, Math.PI), phGlassMat);
    semiCap.position.set(sx, phWallH + 0.06, 0);
    semiCap.rotation.y = sx < 0 ? -Math.PI / 2 : Math.PI / 2;
    phGroup.add(semiCap);
  });

  const domeGeo = new THREE.CylinderGeometry(phArchR, phArchR, phW, 28, 1, true, 0, Math.PI);
  domeGeo.rotateZ(Math.PI / 2);
  const domeRoof = new THREE.Mesh(domeGeo, phGlassMat);
  domeRoof.position.set(0, phWallH + 0.06, 0);
  phGroup.add(domeRoof);

  [-phW / 2, -phW * 0.25, 0, phW * 0.25, phW / 2].forEach((rx) => {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(phArchR, 0.045, 8, 32, Math.PI), phFrameMat);
    rib.position.set(rx, phWallH + 0.06, 0);
    rib.rotation.y = Math.PI / 2;
    phGroup.add(rib);
  });
  const ridgeBar = new THREE.Mesh(new THREE.BoxGeometry(phW + 0.1, 0.06, 0.08), phFrameMat);
  ridgeBar.position.set(0, phWallH + phArchR + 0.06, 0);
  phGroup.add(ridgeBar);
  const frontEave = new THREE.Mesh(new THREE.BoxGeometry(phW + 0.1, 0.06, 0.08), phFrameMat);
  frontEave.position.set(0, phWallH + 0.06, phArchR);
  phGroup.add(frontEave);

  const phLight = new THREE.PointLight("#ffd89b", 1.8, 11, 1.8);
  phLight.position.set(0, phWallH + 1.0, 0.3);
  phGroup.add(phLight);
  for (let i = -3; i <= 3; i++) {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), matLed2700K);
    bulb.position.set(i * 1.15, phWallH + phArchR - 0.14, 0.22);
    phGroup.add(bulb);
  }

  // Single unique B612 Glass-Cloche Red Rose on the right side of the rooftop (100% of Little Prince's height)
  const rightRoseWrap = new THREE.Group();
  rightRoseWrap.position.set(3.7, 0.08, 1.1);
  rightRoseWrap.scale.set(2.15, 2.15, 2.15);
  addPottedPlant(rightRoseWrap, 0, 0, 0);
  phGroup.add(rightRoseWrap);

  // Center: Minimal Light Oak Desk + Personal Voxel Avatar (breathing/typing)
  const phDesk = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.1, 0.68), matLightOak);
  phDesk.position.set(0, 0.56, 0.45);
  phDesk.castShadow = true;
  phGroup.add(phDesk);
  [[-0.75, 0.28, -0.25], [0.75, 0.28, -0.25], [-0.75, 0.28, 0.25], [0.75, 0.28, 0.25]].forEach(([lx, ly, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.5, 0.06), matDarkMetal);
    leg.position.set(lx, ly, 0.45 + lz);
    phGroup.add(leg);
  });

  const myAvatar = new THREE.Group();
  myAvatar.position.set(0, 0.08, -0.18);
  const avCoatMat = new THREE.MeshStandardMaterial({ color: "#4f7952", roughness: 0.72 });
  const avTorso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 0.28), avCoatMat);
  avTorso.position.y = 0.58;
  const avHead = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.36), new THREE.MeshStandardMaterial({ color: "#f6e1d3", roughness: 0.68 }));
  avHead.position.y = 1.08;
  const avHair = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.42), new THREE.MeshStandardMaterial({ color: "#f2c94c", roughness: 0.76 }));
  avHair.position.y = 1.28;
  // Flowing golden-yellow scarf
  const avScarfMat = new THREE.MeshStandardMaterial({ color: "#f4c542", roughness: 0.65, emissive: "#b88918", emissiveIntensity: 0.12 });
  const avScarfCollar = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.12, 0.36), avScarfMat);
  avScarfCollar.position.set(0, 0.87, 0);
  const avScarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.56), avScarfMat);
  avScarfTail.position.set(0.28, 0.82, -0.24);
  const avArmL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.32, 0.12), avCoatMat);
  avArmL.position.set(-0.28, 0.62, 0.16);
  const avArmR = avArmL.clone();
  avArmR.position.set(0.28, 0.62, 0.16);
  myAvatar.add(avTorso, avHead, avHair, avScarfCollar, avScarfTail, avArmL, avArmR);
  phGroup.add(myAvatar);

  function makeMiniCalendarTex() {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 176;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#1e2633";
    ctx.fillRect(0, 0, 256, 176);
    ctx.fillStyle = "#d9b06a";
    ctx.fillRect(0, 0, 256, 30);
    ctx.strokeStyle = "rgba(255,255,255,0.2)";
    ctx.lineWidth = 2;
    for (let r = 0; r < 4; r++) {
      for (let col = 0; col < 7; col++) {
        ctx.strokeRect(14 + col * 33, 42 + r * 30, 27, 24);
      }
    }
    ctx.fillStyle = "#f87171"; ctx.beginPath(); ctx.arc(60, 84, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fbbf24"; ctx.beginPath(); ctx.arc(159, 114, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#60a5fa"; ctx.beginPath(); ctx.arc(225, 144, 5, 0, Math.PI * 2); ctx.fill();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // Right (-Z back wall): Glowing Calendar Hotspot (x = +2.45)
  const calFrameMat = new THREE.MeshStandardMaterial({ color: "#f6d598", emissive: "#d9b06a", emissiveIntensity: 0.25, roughness: 0.4 });
  const calBoardFrame = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.22, 0.08), calFrameMat);
  calBoardFrame.position.set(2.45, 1.15, -phD / 2 + 0.2);
  const calBoardFace = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.08), new THREE.MeshBasicMaterial({ map: makeMiniCalendarTex() }));
  calBoardFace.position.set(2.45, 1.15, -phD / 2 + 0.25);
  phGroup.add(calBoardFrame, calBoardFace);

  // Left (-Z back wall): Corkboard Vision Board Hotspot (x = -2.45)
  const vbBoardFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 1.22, 0.08),
    new THREE.MeshStandardMaterial({ color: "#b6875a", roughness: 0.88, emissive: "#8a5f37", emissiveIntensity: 0.12 })
  );
  vbBoardFrame.position.set(-2.45, 1.15, -phD / 2 + 0.2);
  phGroup.add(vbBoardFrame);
  [
    { x: -2.9, y: 1.32, c: "#f6e7c8", r: -0.08 },
    { x: -2.42, y: 1.28, c: "#dbe8f2", r: 0.06 },
    { x: -2.0, y: 1.3, c: "#e6dff0", r: -0.05 },
    { x: -2.65, y: 0.92, c: "#dcebd9", r: 0.05 },
    { x: -2.18, y: 0.9, c: "#f3ddd5", r: -0.04 }
  ].forEach((p) => {
    const card = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.28), new THREE.MeshBasicMaterial({ color: p.c }));
    card.position.set(p.x, p.y, -phD / 2 + 0.26);
    card.rotation.z = p.r;
    phGroup.add(card);
  });

  function addPhHitbox(x, y, z, w, h, d, target, roomName, roleName, roleTitle) {
    const hb = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    hb.position.set(x, y, z);
    hb.userData = {
      type: "penthouse",
      target,
      roomId: `ph-${target}`,
      floor: "3.5/F",
      roomName,
      roleName,
      roleTitle,
      noteCount: 0
    };
    phGroup.add(hb);
    interactiveMeshes.push(hb);
  }
  addPhHitbox(0, 0.85, -0.05, 1.5, 1.6, 1.2, "avatar", "個人指揮中心", "My Avatar", "今日 Focus & Motto（點擊編輯）");
  addPhHitbox(-2.45, 1.15, -phD / 2 + 0.35, 1.9, 1.4, 0.6, "vision", "Bingo & 最終願景版", "Vision Board", "點擊打開 5×5 Bingo 與願景版");
  addPhHitbox(2.45, 1.15, -phD / 2 + 0.35, 1.9, 1.4, 0.6, "calendar", "本週焦點 & 月曆", "Calendar Hotspot", "點擊打開本週重點與月曆");

  function updateRoomGrowth(countsMap = {}) {
    roomGrowthMap.forEach((info, id) => {
      const n = Number(countsMap[id] || 0);
      info.count = n;
      if (info.hit && info.hit.userData) info.hit.userData.noteCount = n;
      info.tier1.visible = n >= 1;
      info.tier2.visible = n >= 3;
      info.tier3.visible = n >= 6;
      const booksToShow = n >= 6 ? info.dynamicBooks.length : Math.min(info.dynamicBooks.length, n * 3);
      info.dynamicBooks.forEach((b, idx) => {
        b.visible = idx < booksToShow;
      });
    });
  }

  // ── Elegant Architectural Branching Trees with InstancedMesh Leaf Canopies (ZERO Spheres!) ──
  const leafGeo = new THREE.PlaneGeometry(0.32, 0.2);
  const leafMat = new THREE.MeshStandardMaterial({
    color: "#ffffff",
    roughness: 0.78,
    metalness: 0.02,
    side: THREE.DoubleSide
  });
  const treeFoliageInstances = [];
  const trunkMat = new THREE.MeshStandardMaterial({ color: "#4e392a", roughness: 0.88 });
  const dummy = new THREE.Object3D();

  const treeSpecs = [
    [-11.6, 0, -2.0, 1.35],
    [-10.4, 0, 3.8, 1.08],
    [11.0, 0, -1.2, 1.4],
    [11.4, 0, 4.4, 1.0],
    [-7.4, 0, 7.2, 0.88],
    [8.2, 0, -5.2, 1.25],
    [-4.8, 0, -6.2, 1.3]
  ];

  treeSpecs.forEach(([tx, ty, tz, s]) => {
    // Slender multi-segment slightly curved trunk
    const trunkLower = new THREE.Mesh(new THREE.CylinderGeometry(0.11 * s, 0.2 * s, 1.9 * s, 8), trunkMat);
    trunkLower.position.set(tx, ty + 0.95 * s, tz);
    trunkLower.rotation.z = (Math.random() - 0.5) * 0.1;
    trunkLower.castShadow = true;
    scene.add(trunkLower);

    const trunkUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * s, 0.11 * s, 1.5 * s, 7), trunkMat);
    trunkUpper.position.set(tx + 0.12 * s, ty + 2.4 * s, tz);
    trunkUpper.rotation.z = -0.14;
    trunkUpper.castShadow = true;
    scene.add(trunkUpper);

    // Forking limbs
    for (let b = 0; b < 3; b++) {
      const angle = (b / 3) * Math.PI * 2 + 0.4;
      const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.03 * s, 0.065 * s, 1.4 * s, 6), trunkMat);
      limb.position.set(tx + Math.cos(angle) * 0.55 * s, ty + 2.75 * s, tz + Math.sin(angle) * 0.55 * s);
      limb.rotation.z = Math.cos(angle) * -0.68;
      limb.rotation.x = Math.sin(angle) * 0.58;
      scene.add(limb);
    }

    // Airy InstancedMesh leaf canopy (~90 small tilted flat blades per tree)
    const leafCount = 90;
    const inst = new THREE.InstancedMesh(leafGeo, leafMat.clone(), leafCount);
    inst.castShadow = true;
    const offsets = [];
    for (let i = 0; i < leafCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const rad = (0.35 + Math.random() * 1.45) * s;
      const ly = ty + (2.6 + Math.random() * 1.65) * s;
      dummy.position.set(tx + Math.cos(a) * rad, ly, tz + Math.sin(a) * rad * 0.9);
      dummy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      const ls = (0.75 + Math.random() * 0.75) * s;
      dummy.scale.set(ls, ls, ls);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
      offsets.push(Math.random());
    }
    inst.instanceMatrix.needsUpdate = true;
    scene.add(inst);
    treeFoliageInstances.push({ inst, offsets });
  });

  // ── 4-Season Dynamic Particle Atmosphere ──
  const PARTICLE_COUNT = 120;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(PARTICLE_COUNT * 3);
  const pVel = [];
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 30;
    pPos[i * 3 + 1] = Math.random() * 14;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 20;
    pVel.push({ sx: (Math.random() - 0.5) * 0.6, sy: 0.55 + Math.random() * 0.75, phase: Math.random() * Math.PI * 2 });
  }
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({ color: "#e07a3d", size: 0.24, transparent: true, opacity: 0.9 });
  const seasonalParticles = new THREE.Points(pGeo, pMat);
  scene.add(seasonalParticles);

  // Subtle autumn drizzle lines
  const rainCount = 90;
  const rPos = new Float32Array(rainCount * 6);
  for (let i = 0; i < rainCount; i++) {
    const rx = (Math.random() - 0.5) * 30;
    const ry = Math.random() * 14;
    const rz = (Math.random() - 0.5) * 18;
    rPos[i * 6] = rx; rPos[i * 6 + 1] = ry; rPos[i * 6 + 2] = rz;
    rPos[i * 6 + 3] = rx - 0.12; rPos[i * 6 + 4] = ry - 0.65; rPos[i * 6 + 5] = rz;
  }
  const rGeo = new THREE.BufferGeometry();
  rGeo.setAttribute("position", new THREE.BufferAttribute(rPos, 3));
  const rainLines = new THREE.LineSegments(rGeo, new THREE.LineBasicMaterial({ color: "#c8d8e8", transparent: true, opacity: 0.22 }));
  scene.add(rainLines);

  // Minimal white gliding birds for Spring
  const birdsGroup = new THREE.Group();
  birdsGroup.visible = false;
  const birdMat = new THREE.MeshBasicMaterial({ color: "#f8f6f0", side: THREE.DoubleSide });
  [0, 1].forEach((bi) => {
    const b = new THREE.Group();
    const wL = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.12), birdMat);
    wL.position.x = -0.22; wL.rotation.z = 0.28;
    const wR = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.12), birdMat);
    wR.position.x = 0.22; wR.rotation.z = -0.28;
    b.add(wL, wR);
    b.position.set(-8 + bi * 6, 12.2 + bi * 1.1, -3 + bi * 2);
    birdsGroup.add(b);
  });
  scene.add(birdsGroup);

  let currentSeasonName = "autumn";

  // ── 3 Articulated Voxel Dogs (Husky, Golden Retriever, Sheepdog) ──
  function makeVoxelDog(key) {
    const g = new THREE.Group();
    const head = new THREE.Group();
    head.position.set(0, 0.78, 0.42);
    const tail = new THREE.Group();
    tail.position.set(0, 0.66, -0.44);
    const frontLeftLeg = new THREE.Group();
    frontLeftLeg.position.set(-0.18, 0.42, 0.3);
    const frontRightLeg = new THREE.Group();
    frontRightLeg.position.set(0.18, 0.42, 0.3);
    const backLeftLeg = new THREE.Group();
    backLeftLeg.position.set(-0.18, 0.42, -0.3);
    const backRightLeg = new THREE.Group();
    backRightLeg.position.set(0.18, 0.42, -0.3);
    g.add(head, tail, frontLeftLeg, frontRightLeg, backLeftLeg, backRightLeg);

    if (key === "husky") {
      // Charcoal gray + cream white, pointed ears, ice-blue voxel eyes, curled tail
      vBox(g, 0.52, 0.4, 0.86, "#4f5863", 0, 0.56, 0);
      vBox(g, 0.46, 0.24, 0.78, "#efeae2", 0, 0.46, 0.02);
      vBox(head, 0.46, 0.42, 0.44, "#efeae2", 0, 0.14, 0.16);
      vBox(head, 0.48, 0.18, 0.46, "#4f5863", 0, 0.28, 0.14);
      vBox(head, 0.22, 0.14, 0.24, "#f5f1ea", 0, 0.04, 0.42);
      vBox(head, 0.08, 0.07, 0.06, "#1f2226", 0, 0.08, 0.54);
      vBox(head, 0.09, 0.09, 0.04, "#5ce1ff", -0.13, 0.16, 0.38, { emissive: "#38bdf8", ei: 0.6 });
      vBox(head, 0.09, 0.09, 0.04, "#5ce1ff", 0.13, 0.16, 0.38, { emissive: "#38bdf8", ei: 0.6 });
      vBox(head, 0.12, 0.2, 0.1, "#4f5863", -0.15, 0.44, 0.12);
      vBox(head, 0.12, 0.2, 0.1, "#4f5863", 0.15, 0.44, 0.12);
      vBox(tail, 0.14, 0.28, 0.14, "#4f5863", 0, 0.14, -0.06);
      vBox(tail, 0.14, 0.14, 0.16, "#efeae2", 0, 0.26, 0.04);
      [frontLeftLeg, frontRightLeg, backLeftLeg, backRightLeg].forEach((leg) => {
        vBox(leg, 0.14, 0.42, 0.14, "#efeae2", 0, -0.21, 0);
      });
    } else if (key === "golden") {
      // Warm sand gold + cream white, floppy ears, dark brown eyes, fluffy tail
      vBox(g, 0.54, 0.42, 0.9, "#d6a45c", 0, 0.56, 0);
      vBox(g, 0.46, 0.2, 0.72, "#efe2c8", 0, 0.46, 0.06);
      vBox(head, 0.48, 0.4, 0.46, "#dfa960", 0, 0.14, 0.16);
      vBox(head, 0.24, 0.16, 0.24, "#efe2c8", 0, 0.04, 0.42);
      vBox(head, 0.08, 0.07, 0.06, "#2c221a", 0, 0.09, 0.54);
      vBox(head, 0.08, 0.08, 0.04, "#3b2818", -0.13, 0.17, 0.39);
      vBox(head, 0.08, 0.08, 0.04, "#3b2818", 0.13, 0.17, 0.39);
      vBox(head, 0.12, 0.28, 0.14, "#c28c42", -0.28, 0.08, 0.16);
      vBox(head, 0.12, 0.28, 0.14, "#c28c42", 0.28, 0.08, 0.16);
      vBox(tail, 0.16, 0.16, 0.42, "#d6a45c", 0, 0.06, -0.2);
      vBox(tail, 0.14, 0.14, 0.16, "#efe2c8", 0, 0.08, -0.42);
      [frontLeftLeg, frontRightLeg, backLeftLeg, backRightLeg].forEach((leg) => {
        vBox(leg, 0.15, 0.42, 0.15, "#d6a45c", 0, -0.21, 0);
      });
    } else {
      // Sheepdog: classic black & cream fluffy coat, big fluffy head with bangs
      vBox(g, 0.62, 0.48, 0.9, "#36383b", 0, 0.58, 0);
      vBox(g, 0.56, 0.46, 0.42, "#efece6", 0, 0.58, 0.26);
      vBox(head, 0.54, 0.46, 0.48, "#efece6", 0, 0.16, 0.16);
      vBox(head, 0.56, 0.16, 0.24, "#d8d3c9", 0, 0.26, 0.32); // fluffy bangs
      vBox(head, 0.12, 0.26, 0.18, "#36383b", -0.3, 0.1, 0.14);
      vBox(head, 0.12, 0.26, 0.18, "#36383b", 0.3, 0.1, 0.14);
      vBox(head, 0.1, 0.08, 0.08, "#222426", 0, 0.06, 0.42);
      vBox(tail, 0.22, 0.22, 0.34, "#efece6", 0, 0.08, -0.16);
      [frontLeftLeg, frontRightLeg, backLeftLeg, backRightLeg].forEach((leg) => {
        vBox(leg, 0.18, 0.44, 0.18, "#efece6", 0, -0.22, 0);
      });
    }

    // Floating 3D voxel heart block shown on click
    const heart = vBox(g, 0.22, 0.22, 0.12, "#e8636d", 0, 1.55, 0.1, { emissive: "#e8636d", ei: 0.9 });
    heart.visible = false;

    const hit = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.15, 1.15), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.y = 0.65;
    hit.userData = { type: "dog", dogKey: key };
    g.add(hit);
    interactiveMeshes.push(hit);

    scene.add(g);
    return {
      group: g, head, tail, frontLeftLeg, frontRightLeg, backLeftLeg, backRightLeg, heart,
      key,
      t: key === "husky" ? 0.05 : key === "golden" ? 0.38 : 0.72,
      speed: key === "husky" ? 0.028 : key === "golden" ? 0.023 : 0.02,
      jumpVel: 0, jumpY: 0, heartTimer: 0
    };
  }

  // ── Weighted Random Roaming (~78% Garden/1F, ~22% 2F/3F via real right-side staircase) ──
  const gardenSpots = [
    new THREE.Vector3(-6.0, 0.04, 5.2),
    new THREE.Vector3(-2.5, 0.04, 5.8),
    new THREE.Vector3(1.8, 0.04, 5.4),
    new THREE.Vector3(4.8, 0.04, 4.4),
    new THREE.Vector3(-4.2, 0.54, 1.8), // 1/F left
    new THREE.Vector3(0.0, 0.54, 1.6),  // 1/F mid
    new THREE.Vector3(3.8, 0.54, 1.8)   // 1/F right
  ];
  const floor2Spots = [
    new THREE.Vector3(3.6, 3.76, 1.4),
    new THREE.Vector3(-0.2, 3.76, 1.5),
    new THREE.Vector3(-3.8, 3.76, 1.4)
  ];
  const floor3Spots = [
    new THREE.Vector3(3.8, 7.02, 1.2),
    new THREE.Vector3(0.2, 7.02, 1.2),
    new THREE.Vector3(-3.4, 7.02, 1.2)
  ];

  function stairSlice(fromIdx, toIdx) {
    const pts = [];
    const step = fromIdx <= toIdx ? 1 : -1;
    for (let i = fromIdx; i !== toIdx + step; i += step) {
      if (stairTreadPositions[i]) pts.push(stairTreadPositions[i].clone());
    }
    return pts;
  }

  const FLOOR_TOP_Y = { "1/F": 0.04, "2/F": 3.76, "3/F": 7.02 };

  function assignNextDogRoute(d) {
    const roll = Math.random();
    const q = [];
    let targetLevel = "1/F";
    if (roll < 0.89) targetLevel = "1/F";
    else if (roll < 0.96) targetLevel = "2/F";
    else targetLevel = "3/F";

    const currentIdx = d.level === "3/F" ? 18 : d.level === "2/F" ? 9 : 0;
    const targetIdx = targetLevel === "3/F" ? 18 : targetLevel === "2/F" ? 9 : 0;

    if (currentIdx !== targetIdx) {
      // Step 1: Walk horizontally on current floor to the right-side stair entrance
      const entry = stairTreadPositions[currentIdx];
      if (entry) {
        q.push(new THREE.Vector3(entry.x, d.group.position.y - d.jumpY, entry.z));
      }
      // Step 2: Follow every real tread strictly on the right-side spiral staircase
      q.push(...stairSlice(currentIdx, targetIdx));
      // Step 3: Step horizontally onto target floor before walking to destination
      const exit = stairTreadPositions[targetIdx];
      if (exit) {
        q.push(new THREE.Vector3(exit.x, FLOOR_TOP_Y[targetLevel], exit.z));
      }
    }

    const pool = targetLevel === "3/F" ? floor3Spots : targetLevel === "2/F" ? floor2Spots : gardenSpots;
    const dest = pool[Math.floor(Math.random() * pool.length)];
    q.push(dest.clone());

    d.level = targetLevel;
    d.queue = q;
  }

  const dogs = [
    makeVoxelDog("golden"),
    makeVoxelDog("sheepdog")
  ];

  // Stagger initial positions & independent timers in the garden
  const initCoords = [
    new THREE.Vector3(-3.8, 0.04, 5.4),
    new THREE.Vector3(2.8, 0.04, 5.8)
  ];
  dogs.forEach((d, idx) => {
    d.group.position.copy(initCoords[idx]);
    d.level = "1/F";
    d.queue = [];
    d.pauseTimer = idx * 1.1; // staggered so they don't queue up together
    d.moveSpeed = (1.9 + idx * 0.25) * 0.5 * 0.25;
    d.state = "walk"; // 'walk' | 'sleep' | 'play' | 'eat'
    d.stateTimer = 4 + Math.random() * 6;
    d.playPartner = null;
    d.playCooldown = 0;

    // Minimalist SVG-style 'Z' Sprite for sleeping state (zero mobile emojis)
    const zCanvas = document.createElement("canvas");
    zCanvas.width = 64;
    zCanvas.height = 64;
    const zCtx = zCanvas.getContext("2d");
    zCtx.fillStyle = "rgba(255, 240, 200, 0.95)";
    zCtx.font = "700 42px Inter, sans-serif";
    zCtx.textAlign = "center";
    zCtx.textBaseline = "middle";
    zCtx.fillText("Z", 32, 34);
    const zTex = new THREE.CanvasTexture(zCanvas);
    const zMat = new THREE.SpriteMaterial({ map: zTex, transparent: true, opacity: 0.9, depthWrite: false });
    const zSprite = new THREE.Sprite(zMat);
    zSprite.scale.set(0.55, 0.55, 1);
    zSprite.position.set(0.25, 1.35, 0);
    zSprite.visible = false;
    d.group.add(zSprite);
    d.zSprite = zSprite;
  });

  /* ── Upgrade 2: Stepping-Stone Path, Low Bollards, Colorful Flower Field & 1/F Dog Bowl ── */
  const gardenUpgradeGroup = new THREE.Group();
  scene.add(gardenUpgradeGroup);

  // Configurable flower palette & dog state transition frequencies
  const FLOWER_COLORS = ["#d9534f", "#f2c14e", "#ea86a4", "#9b72cf", "#5c9ce6"];
  const DOG_BEHAVIOR_CONFIG = {
    sleepChance: 0.22,
    eatChance: 0.18,
    playChance: 0.008, // checked per frame when two dogs are close
    playDistance: 2.6
  };

  // Curved stepping-stone path extending forward from front entrance
  const stoneMatPath = new THREE.MeshStandardMaterial({ color: "#b8bec4", roughness: 0.88, metalness: 0.04 });
  const stonePts = [
    [0.0, 3.8], [0.25, 4.9], [-0.1, 6.0], [-0.45, 7.1],
    [-0.15, 8.2], [0.35, 9.3], [0.55, 10.4]
  ];
  stonePts.forEach(([sx, sz], i) => {
    const stone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62 + (i % 2) * 0.1, 0.68, 0.08, 7),
      stoneMatPath
    );
    stone.position.set(sx, 0.04, sz);
    stone.rotation.y = i * 0.45;
    stone.scale.set(1.15, 1, 0.85);
    stone.receiveShadow = true;
    gardenUpgradeGroup.add(stone);
  });

  // Low warm-glowing garden bollard lights along both sides of the path
  const bollardPostMat = new THREE.MeshStandardMaterial({ color: "#2b3038", roughness: 0.45, metalness: 0.65 });
  const bollardGlowMat = new THREE.MeshStandardMaterial({
    color: "#ffe4b5",
    emissive: "#ffbe6b",
    emissiveIntensity: 1.6,
    roughness: 0.2
  });
  const pathBollards = [];
  const bollardCoords = [
    [-1.4, 4.5], [1.5, 5.2], [-1.7, 6.8], [1.3, 7.6], [-1.4, 9.1], [1.8, 9.8]
  ];
  bollardCoords.forEach(([bx, bz]) => {
    const post = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.62, 8), bollardPostMat);
    base.position.y = 0.31;
    base.castShadow = true;
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.14, 8), bollardGlowMat);
    lamp.position.y = 0.64;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 8), bollardPostMat);
    cap.position.y = 0.73;
    const pl = new THREE.PointLight("#ffd080", 0.55, 3.8, 2);
    pl.position.y = 0.66;
    post.add(base, lamp, cap, pl);
    post.position.set(bx, 0.02, bz);
    gardenUpgradeGroup.add(post);
    pathBollards.push(pl);
  });

  // Dense colorful low ground-hugging flower clusters in front lawn & sides
  const flowerStems = [];
  const stemMat = new THREE.MeshStandardMaterial({ color: "#4d7a44", roughness: 0.85 });
  const flowerGeo = new THREE.DodecahedronGeometry(0.09, 0);
  const flowerZones = [
    { xMin: -8.5, xMax: -1.9, zMin: 4.0, zMax: 9.8, count: 88 },
    { xMin: 1.9, xMax: 8.5, zMin: 4.0, zMax: 9.8, count: 88 },
    { xMin: -10.5, xMax: -6.5, zMin: 1.0, zMax: 4.5, count: 40 },
    { xMin: 6.5, xMax: 10.5, zMin: 1.0, zMax: 4.5, count: 40 }
  ];
  flowerZones.forEach((zone) => {
    for (let i = 0; i < zone.count; i++) {
      const fx = zone.xMin + Math.random() * (zone.xMax - zone.xMin);
      const fz = zone.zMin + Math.random() * (zone.zMax - zone.zMin);
      const h = 0.06 + Math.random() * 0.07; // 30%-35% of previous height, well below bollards
      const cluster = new THREE.Group();
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, h, 5), stemMat);
      stem.position.y = h * 0.5;
      const col = FLOWER_COLORS[Math.floor(Math.random() * FLOWER_COLORS.length)];
      const head = new THREE.Mesh(
        flowerGeo,
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.68, metalness: 0.02 })
      );
      head.position.y = h;
      const s = 0.75 + Math.random() * 0.55;
      head.scale.set(s * 0.95, s * 0.48, s * 0.95);
      cluster.add(stem, head);
      cluster.position.set(fx, 0.02, fz);
      cluster.userData = { phase: Math.random() * Math.PI * 2, swaySpeed: 1.2 + Math.random() * 0.8 };
      gardenUpgradeGroup.add(cluster);
      flowerStems.push(cluster);
    }
  });

  // 1/F Dog Bowl with Kibble (dogs walk here during 'eat' state)
  const DOG_BOWL_POS = new THREE.Vector3(-3.2, 0.06, 2.2);
  const bowlGroup = new THREE.Group();
  const bowlMat = new THREE.MeshStandardMaterial({ color: "#d8cfc2", roughness: 0.45, metalness: 0.1 });
  const bowlRim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.14, 16), bowlMat);
  bowlRim.position.y = 0.07;
  bowlRim.castShadow = true;
  const kibbleMat = new THREE.MeshStandardMaterial({ color: "#6e472b", roughness: 0.9 });
  const kibble = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 12), kibbleMat);
  kibble.position.y = 0.12;
  bowlGroup.add(bowlRim, kibble);
  bowlGroup.position.copy(DOG_BOWL_POS);
  gardenUpgradeGroup.add(bowlGroup);

  let targetCamPos = null;
  let targetLookAt = null;

  function focusCamera(presetKey) {
    const p = getPresetCamera(presetKey);
    targetCamPos = new THREE.Vector3(...p.pos);
    targetLookAt = new THREE.Vector3(...p.target);
  }

  // ── Themes (Lowered Exposure, Rich Contrast) ──
  const THEME_CONFIG = {
    day: {
      top: "#4e7ca8", mid: "#8ea8c2", bottom: "#d6cab8", fog: "#bfc5ca",
      hemiInt: 0.58, dirCol: "#fff0d6", dirInt: 1.65,
      roomLight: 0.9, bollard: 0.0, led: 0.7, bloom: 0.18, stars: 0.0, exposure: 0.92
    },
    dusk: {
      top: "#1d2642", mid: "#564860", bottom: "#c88e64", fog: "#3e3745",
      hemiInt: 0.34, dirCol: "#ffbd7c", dirInt: 1.15,
      roomLight: 2.4, bollard: 1.4, led: 1.6, bloom: 0.24, stars: 0.35, exposure: 0.9
    },
    night: {
      top: "#0c1222", mid: "#1a223a", bottom: "#2c2b3a", fog: "#121828",
      hemiInt: 0.18, dirCol: "#6d88b5", dirInt: 0.35,
      roomLight: 3.4, bollard: 2.4, led: 2.0, bloom: 0.3, stars: 1.0, exposure: 0.9
    }
  };
  let currentTheme = THEME_CONFIG.dusk;

  function setTheme(mode) {
    currentTheme = THEME_CONFIG[mode] || THEME_CONFIG.dusk;
  }

  const SEASON_COLORS = {
    spring: { lawn: "#5e7849", particle: "#f5b8c8", pSize: 0.22, pOpacity: 0.9, leaves: ["#f2a6b8", "#f7c9d4", "#8db56d", "#e8b4c4"] },
    summer: { lawn: "#3f5830", particle: "#ffe082", pSize: 0.2, pOpacity: 0.85, leaves: ["#3c6632", "#4e7c3e", "#335429", "#5c8c48"] },
    autumn: { lawn: "#4b5b3a", particle: "#e07a3d", pSize: 0.24, pOpacity: 0.92, leaves: ["#8c2f27", "#b84a27", "#d48332", "#e0a448"] },
    winter: { lawn: "#8b9499", particle: "#f4f8fc", pSize: 0.22, pOpacity: 0.88, leaves: ["#d6dfe6", "#c4d0d9", "#e6edf2", "#b8c7d1"] }
  };

  function setSeason(season) {
    currentSeasonName = season;
    const sc = SEASON_COLORS[season] || SEASON_COLORS.autumn;
    matLawn.color.set(sc.lawn);
    pMat.color.set(sc.particle);
    pMat.size = sc.pSize;
    pMat.opacity = sc.pOpacity;
    winterSnowGroup.visible = season === "winter";
    rainLines.visible = season === "autumn";
    birdsGroup.visible = season === "spring";

    const tmpC = new THREE.Color();
    treeFoliageInstances.forEach(({ inst, offsets }) => {
      for (let i = 0; i < offsets.length; i++) {
        const hex = sc.leaves[i % sc.leaves.length];
        tmpC.set(hex).offsetHSL(0, 0, (offsets[i] - 0.5) * 0.08);
        inst.setColorAt(i, tmpC);
      }
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    });
  }
  setSeason("autumn");

  // ── Raycaster (Hover Tooltip + Click Focus) ──
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downX = 0, downY = 0;
  let hoveredRoomId = null;

  const tooltipEl = document.getElementById("hoverTooltip");
  const htFloor = document.getElementById("htFloor");
  const htRole = document.getElementById("htRole");
  const htMeta = document.getElementById("htMeta");

  function focusRoom(roomId) {
    const z = ZONES.find((x) => x.id === roomId);
    if (!z) return;
    targetLookAt = new THREE.Vector3(z.pos[0], z.pos[1] + 0.9, z.pos[2]);
    targetCamPos = new THREE.Vector3(z.pos[0] + 1.0, z.pos[1] + 2.4, z.pos[2] + 8.6);
  }

  renderer.domElement.addEventListener("pointermove", (e) => {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(interactiveMeshes, false);

    if (hits.length > 0) {
      const data = hits[0].object.userData;
      renderer.domElement.style.cursor = "pointer";
      if (data.type === "room") {
        hoveredRoomId = data.roomId;
        if (tooltipEl) {
          htFloor.textContent = `${data.floor} · ${data.roomName}`;
          htRole.textContent = `${data.roleName} — ${data.roleTitle}`;
          htMeta.textContent = `${data.noteCount ?? 0} 份筆記 · 點擊查看`;
          tooltipEl.style.left = `${Math.min(e.clientX, window.innerWidth - 260)}px`;
          tooltipEl.style.top = `${Math.max(e.clientY, 80)}px`;
          tooltipEl.hidden = false;
        }
      } else if (data.type === "rose") {
        hoveredRoomId = null;
        if (tooltipEl) {
          htFloor.textContent = `${data.floor} · ${data.roomName}`;
          htRole.textContent = `${data.roleName}`;
          htMeta.textContent = `${data.roleTitle}`;
          tooltipEl.style.left = `${Math.min(e.clientX, window.innerWidth - 260)}px`;
          tooltipEl.style.top = `${Math.max(e.clientY, 80)}px`;
          tooltipEl.hidden = false;
        }
      } else {
        hoveredRoomId = null;
        if (tooltipEl) tooltipEl.hidden = true;
      }
    } else {
      hoveredRoomId = null;
      renderer.domElement.style.cursor = "grab";
      if (tooltipEl) tooltipEl.hidden = true;
    }
  });

  renderer.domElement.addEventListener("pointerleave", () => {
    hoveredRoomId = null;
    if (tooltipEl) tooltipEl.hidden = true;
  });

  renderer.domElement.addEventListener("pointerdown", (e) => { downX = e.clientX; downY = e.clientY; });
  renderer.domElement.addEventListener("pointerup", (e) => {
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 7) return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(interactiveMeshes, false);
    if (hits.length > 0) {
      const data = hits[0].object.userData;
      if (data.type === "rose" && onSelectRose) {
        onSelectRose();
      } else if (data.type === "penthouse" && onSelectPenthouse) {
        onSelectPenthouse(data.target);
      } else if (data.type === "room" && onSelectRoom) {
        focusRoom(data.roomId);
        onSelectRoom(data.roomId);
      } else if (data.type === "dog") {
        const d = dogs.find((x) => x.key === data.dogKey);
        if (d) {
          d.jumpVel = 0.14;
          d.heartTimer = 2.2;
        }
        if (onSelectDog) onSelectDog(data.dogKey);
      }
    }
  });

  // Double-click / double-tap toggles zoom in & zoom out
  let isZoomedIn = false;
  function toggleZoom() {
    isZoomedIn = !isZoomedIn;
    const dir = camera.position.clone().sub(controls.target).normalize();
    const ps = getPortraitScale();
    const dist = isZoomedIn ? 18.5 * ps : 30.5 * ps;
    targetLookAt = controls.target.clone();
    targetCamPos = controls.target.clone().addScaledVector(dir, dist);
  }
  renderer.domElement.addEventListener("dblclick", toggleZoom);

  let lastTapTime = 0;
  renderer.domElement.addEventListener("pointerup", (e) => {
    if (e.pointerType !== "touch") return;
    const now = Date.now();
    if (now - lastTapTime < 280) {
      toggleZoom();
      lastTapTime = 0;
    } else {
      lastTapTime = now;
    }
  });

  window.addEventListener("resize", () => {
    const w = Math.max(container.clientWidth, window.innerWidth || 300);
    const h = Math.max(container.clientHeight, window.innerHeight || 360);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    composer.setSize(w, h);
  });

  // ── Render Loop ──
  const clock = new THREE.Clock();
  const cTop = new THREE.Color(), cMid = new THREE.Color(), cBot = new THREE.Color(), cFog = new THREE.Color(), cDir = new THREE.Color();

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;

    cTop.set(currentTheme.top); cMid.set(currentTheme.mid); cBot.set(currentTheme.bottom);
    cFog.set(currentTheme.fog); cDir.set(currentTheme.dirCol);
    skyUniforms.uTop.value.lerp(cTop, 0.04);
    skyUniforms.uMid.value.lerp(cMid, 0.04);
    skyUniforms.uBottom.value.lerp(cBot, 0.04);
    scene.fog.color.lerp(cFog, 0.04);
    dirLight.color.lerp(cDir, 0.04);
    hemiLight.intensity += (currentTheme.hemiInt - hemiLight.intensity) * 0.05;
    dirLight.intensity += (currentTheme.dirInt - dirLight.intensity) * 0.05;
    starsMat.opacity += (currentTheme.stars - starsMat.opacity) * 0.05;
    renderer.toneMappingExposure += (currentTheme.exposure - renderer.toneMappingExposure) * 0.05;
    matLed2700K.emissiveIntensity += (currentTheme.led - matLed2700K.emissiveIntensity) * 0.06;
    bloomPass.strength += (currentTheme.bloom - bloomPass.strength) * 0.05;

    roomLights.forEach((pl) => { pl.intensity += (currentTheme.roomLight - pl.intensity) * 0.06; });
    bollardLights.forEach((pl) => { pl.intensity += (currentTheme.bollard - pl.intensity) * 0.06; });

    const animE = elapsed * 0.25;
    specialists.forEach((sp) => {
      const t = animE * 2.1 + sp.phase;
      const targetScale = sp.roomId === hoveredRoomId ? 1.3 : 1.18;
      const s = sp.group.scale.x + (targetScale - sp.group.scale.x) * 0.14;
      sp.group.scale.setScalar(s);

      // Reset base transforms each frame
      sp.group.position.x = 0;
      sp.group.position.y = Math.sin(t) * 0.03;
      sp.group.rotation.x = 0;

      if (sp.roomId === "articulation") {
        // 01 地理學家: spin globe continuously, nod head gently to record
        if (sp.head) sp.head.rotation.x = Math.sin(t * 0.9) * 0.12;
        if (sp.head) sp.head.rotation.y = Math.sin(t * 0.5) * 0.14;
        if (sp.rightArm) sp.rightArm.rotation.x = -0.35 + Math.sin(t * 1.6) * 0.12;
        sp.group.children.forEach((c) => {
          if (c.isMesh && c.geometry && c.geometry.type === "SphereGeometry") {
            c.rotation.y = animE * 0.9;
          }
        });
      } else if (sp.roomId === "ai-lab") {
        // 02 AI 機械人: gentle hover/sway + cyan glow breathing
        sp.group.position.y = 0.06 + Math.sin(t * 1.1) * 0.07;
        sp.group.rotation.z = Math.sin(t * 0.6) * 0.04;
        if (sp.head) sp.head.rotation.y = Math.sin(t * 0.8) * 0.22;
        if (sp.leftArm) sp.leftArm.rotation.x = Math.sin(t * 1.8) * 0.25;
        if (sp.rightArm) sp.rightArm.rotation.x = -Math.sin(t * 1.8) * 0.25;
      } else if (sp.roomId === "philosophy") {
        // 03 小狐狸: alternate between lounging in the golden wheat and jumping happily on it
        const cycle = Math.sin(animE * 0.55 + sp.phase);
        if (cycle < 0) {
          // Lying down resting in the golden straw
          sp.group.position.y = -0.1;
          if (sp.head) sp.head.rotation.x = 0.14;
          if (sp.tail) sp.tail.rotation.y = Math.sin(t * 0.9) * 0.12;
        } else {
          // Playfully jumping on top of the golden wheat & wagging tail
          sp.group.position.y = 0.04 + Math.abs(Math.sin(t * 2.2)) * 0.24;
          sp.group.position.x = Math.sin(animE * 0.9 + sp.phase) * 0.22;
          if (sp.head) sp.head.rotation.x = -0.06;
          if (sp.head) sp.head.rotation.y = Math.sin(t * 0.8) * 0.2;
          if (sp.tail) sp.tail.rotation.y = Math.sin(t * 4.2) * 0.45;
        }
      } else if (sp.roomId === "career-brand") {
        // 04 點燈人: repeatedly light up & dim the golden street lamp
        const lampOn = Math.sin(animE * 1.3 + sp.phase) > -0.15;
        sp.group.position.x = Math.sin(animE * 0.7 + sp.phase) * 0.25;
        if (sp.rightArm) sp.rightArm.rotation.x = lampOn ? -0.55 : -0.15;
        sp.group.children.forEach((c) => {
          if (c.isMesh && c.material && c.material.emissive && c.material.color && c.material.color.getHexString() === "ffd966") {
            c.material.emissiveIntensity = lampOn ? 1.8 : 0.08;
          }
        });
      } else if (sp.roomId === "trading") {
        // 05 國王: impatiently pacing left and right briskly
        const pace = Math.sin(animE * 1.9 + sp.phase);
        sp.group.position.x = pace * 0.65;
        sp.group.position.y = Math.abs(Math.sin(animE * 7.6)) * 0.04;
        sp.group.rotation.y = Math.cos(animE * 1.9 + sp.phase) > 0 ? 0.35 : -0.35;
        if (sp.leftArm) sp.leftArm.rotation.x = Math.sin(animE * 7.6) * 0.25;
        if (sp.rightArm) sp.rightArm.rotation.x = -Math.sin(animE * 7.6) * 0.25;
      } else if (sp.roomId === "wealth") {
        // 06 商人: counting stars gesture
        if (sp.head) sp.head.rotation.y = Math.sin(t * 0.8) * 0.25;
        if (sp.head) sp.head.rotation.x = -0.12 + Math.sin(t * 1.2) * 0.08;
        if (sp.rightArm) sp.rightArm.rotation.x = -0.9 + Math.sin(t * 2.4) * 0.32;
        if (sp.leftArm) sp.leftArm.rotation.x = -0.3;
      } else if (sp.roomId === "tax") {
        // 07 沙漠小蛇: slow gentle breathing pulse on coiled body
        sp.group.position.y = 0;
        const breathe = 1.0 + Math.sin(animE * 1.4 + sp.phase) * 0.035;
        sp.group.scale.set(s, s * breathe, s);
      } else if (sp.roomId === "australia") {
        // 08 飛行員: crouching/leaning forward repairing with waving tool arm
        sp.group.position.y = -0.08 + Math.sin(t * 2.2) * 0.025;
        sp.group.rotation.x = 0.22;
        if (sp.rightArm) sp.rightArm.rotation.x = -0.8 + Math.sin(animE * 5.2) * 0.38;
        if (sp.leftArm) sp.leftArm.rotation.x = -0.45;
      } else if (sp.roomId === "travel-life") {
        // 09 天文學家: observing through telescope with subtle pan
        if (sp.head) sp.head.rotation.y = Math.sin(animE * 0.7 + sp.phase) * 0.22;
        if (sp.head) sp.head.rotation.x = -0.16;
        sp.group.children.forEach((c) => {
          if (c.isMesh && c.geometry && c.geometry.type === "CylinderGeometry") {
            c.rotation.y = Math.sin(animE * 0.7 + sp.phase) * 0.28;
          }
        });
      }
    });

    roomGrowthMap.forEach((info, id) => {
      if (info.haloMat) {
        const targetOp = id === hoveredRoomId ? 0.85 : 0.0;
        info.haloMat.opacity += (targetOp - info.haloMat.opacity) * 0.16;
      }
    });

    // Seasonal dynamic particle animation
    const posArr = pGeo.attributes.position.array;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const v = pVel[i];
      if (currentSeasonName === "summer") {
        // Gentle drifting fireflies
        posArr[i * 3] += Math.sin(elapsed * 0.9 + v.phase) * dt * 0.45;
        posArr[i * 3 + 1] = 0.8 + (Math.sin(elapsed * 1.1 + v.phase) * 0.5 + 0.5) * 4.2;
      } else {
        posArr[i * 3] += Math.sin(elapsed * 0.8 + v.phase) * dt * (currentSeasonName === "autumn" ? 0.9 : 0.45);
        posArr[i * 3 + 1] -= dt * v.sy * (currentSeasonName === "winter" ? 0.7 : 1.0);
        if (posArr[i * 3 + 1] < 0.05) {
          posArr[i * 3 + 1] = 12.5 + Math.random() * 2;
          posArr[i * 3] = (Math.random() - 0.5) * 30;
        }
      }
    }
    pGeo.attributes.position.needsUpdate = true;

    if (rainLines.visible) {
      const ra = rGeo.attributes.position.array;
      for (let i = 0; i < rainCount; i++) {
        ra[i * 6 + 1] -= dt * 11;
        ra[i * 6 + 4] -= dt * 11;
        if (ra[i * 6 + 1] < 0) {
          const ny = 13 + Math.random() * 2;
          ra[i * 6 + 1] = ny;
          ra[i * 6 + 4] = ny - 0.65;
        }
      }
      rGeo.attributes.position.needsUpdate = true;
    }

    if (birdsGroup.visible) {
      birdsGroup.children.forEach((b, idx) => {
        b.position.x = ((elapsed * (1.2 + idx * 0.35) + idx * 8) % 32) - 16;
        b.children[0].rotation.z = 0.25 + Math.sin(elapsed * 5 + idx) * 0.28;
        b.children[1].rotation.z = -0.25 - Math.sin(elapsed * 5 + idx) * 0.28;
      });
    }

    // Gentle wind sway for front garden flower field
    for (let i = 0; i < flowerStems.length; i++) {
      const f = flowerStems[i];
      f.rotation.z = Math.sin(elapsed * f.userData.swaySpeed + f.userData.phase) * 0.1;
      f.rotation.x = Math.cos(elapsed * (f.userData.swaySpeed * 0.7) + f.userData.phase) * 0.06;
    }

    // Subtle day/dusk/night intensity for path bollard lights
    const curTheme = document.body.getAttribute("data-theme") || "dusk";
    const bollardTarget = curTheme === "day" ? 0.05 : curTheme === "dusk" ? 0.75 : 1.35;
    bollardGlowMat.emissiveIntensity += (bollardTarget * 1.4 - bollardGlowMat.emissiveIntensity) * 0.05;
    for (let i = 0; i < pathBollards.length; i++) {
      pathBollards[i].intensity += (bollardTarget - pathBollards[i].intensity) * 0.05;
    }

    // Play-fight proximity check between pairs of dogs on the same level
    for (let a = 0; a < dogs.length; a++) {
      for (let b = a + 1; b < dogs.length; b++) {
        const dA = dogs[a];
        const dB = dogs[b];
        if (
          dA.state === "walk" &&
          dB.state === "walk" &&
          dA.playCooldown <= 0 &&
          dB.playCooldown <= 0 &&
          Math.abs(dA.group.position.y - dB.group.position.y) < 0.6 &&
          dA.group.position.distanceTo(dB.group.position) < DOG_BEHAVIOR_CONFIG.playDistance &&
          Math.random() < DOG_BEHAVIOR_CONFIG.playChance
        ) {
          dA.state = "play";
          dB.state = "play";
          dA.playPartner = dB;
          dB.playPartner = dA;
          dA.stateTimer = 3.2 + Math.random() * 1.5;
          dB.stateTimer = dA.stateTimer;
        }
      }
    }

    dogs.forEach((d) => {
      if (d.playCooldown > 0) d.playCooldown -= dt;
      d.jumpY += d.jumpVel;
      if (d.jumpY > 0) d.jumpVel -= 0.012;
      else { d.jumpY = 0; d.jumpVel = 0; }

      let moving = false;
      if (d.zSprite) d.zSprite.visible = false;

      if (d.state === "sleep") {
        d.stateTimer -= dt;
        // Lie low with gentle breathing pulse (NEVER tilt root rotation.x / rotation.z)
        d.group.rotation.x = 0;
        d.group.rotation.z = 0;
        d.group.scale.y += (0.72 + Math.sin(elapsed * 2.2) * 0.03 - d.group.scale.y) * 0.1;
        if (d.zSprite) {
          d.zSprite.visible = true;
          d.zSprite.position.y = 1.25 + ((elapsed * 0.35) % 0.45);
          d.zSprite.material.opacity = 0.45 + Math.sin(elapsed * 2.8) * 0.4;
        }
        if (d.stateTimer <= 0) {
          d.state = "walk";
          d.pauseTimer = 0.4;
        }
      } else if (d.state === "play" && d.playPartner) {
        d.stateTimer -= dt;
        d.group.scale.y += (1.0 - d.group.scale.y) * 0.15;
        d.group.rotation.x = 0;
        d.group.rotation.z = 0;
        // Circle & hop excitedly facing play partner using yaw-only rotation.y
        const pdx = d.playPartner.group.position.x - d.group.position.x;
        const pdz = d.playPartner.group.position.z - d.group.position.z;
        d.group.rotation.y = Math.atan2(pdx, pdz);
        const angle = elapsed * 4.5 + (d.key === "husky" ? 0 : Math.PI);
        d.group.position.x += Math.cos(angle) * 0.015;
        d.group.position.z += Math.sin(angle) * 0.015;
        if (d.jumpY <= 0 && Math.random() < 0.06) d.jumpVel = 0.095;
        moving = true;
        if (d.stateTimer <= 0) {
          d.state = "walk";
          d.playPartner = null;
          d.playCooldown = 12;
          assignNextDogRoute(d);
        }
      } else if (d.state === "eat") {
        d.group.scale.y += (1.0 - d.group.scale.y) * 0.15;
        d.group.rotation.x = 0;
        d.group.rotation.z = 0;
        const dx = DOG_BOWL_POS.x - d.group.position.x;
        const dz = DOG_BOWL_POS.z - d.group.position.z;
        const distToBowl = Math.hypot(dx, dz);
        if (distToBowl > 0.72) {
          moving = true;
          const stepLen = d.moveSpeed * dt;
          d.group.position.x += (dx / distToBowl) * stepLen;
          d.group.position.z += (dz / distToBowl) * stepLen;
          d.group.rotation.y = Math.atan2(dx, dz);
        } else {
          // Bob head down repeatedly to eat
          d.stateTimer -= dt;
          d.group.rotation.y = Math.atan2(dx, dz);
          if (d.head) d.head.rotation.x = 0.35 + Math.sin(elapsed * 9) * 0.22;
          if (d.stateTimer <= 0) {
            if (d.head) d.head.rotation.x = 0;
            d.state = "walk";
            assignNextDogRoute(d);
          }
        }
      } else {
        // 'walk' state
        d.group.scale.y += (1.0 - d.group.scale.y) * 0.12;
        d.group.rotation.x = 0;
        d.group.rotation.z = 0;
        if (d.head) d.head.rotation.x *= 0.9;
        if (d.pauseTimer > 0) {
          d.pauseTimer -= dt;
        } else if (d.queue && d.queue.length > 0) {
          moving = true;
          const target = d.queue[0];
          const dx = target.x - d.group.position.x;
          const dy = target.y - (d.group.position.y - d.jumpY);
          const dz = target.z - d.group.position.z;
          const dist = Math.hypot(dx, dy, dz);
          const stepLen = d.moveSpeed * dt;
          if (dist <= stepLen + 0.05) {
            d.group.position.set(target.x, Math.max(0.04, target.y) + d.jumpY, target.z);
            d.queue.shift();
            if (d.queue.length === 0) {
              const r = Math.random();
              if (r < DOG_BEHAVIOR_CONFIG.sleepChance) {
                d.state = "sleep";
                d.stateTimer = 4.5 + Math.random() * 4.5;
              } else if (d.level === "1/F" && r < DOG_BEHAVIOR_CONFIG.sleepChance + DOG_BEHAVIOR_CONFIG.eatChance) {
                d.state = "eat";
                d.stateTimer = 3.2 + Math.random() * 2.0;
              } else {
                d.pauseTimer = 1.6 + Math.random() * 2.8;
              }
            }
          } else {
            d.group.position.x += (dx / dist) * stepLen;
            d.group.position.y = Math.max(0.04, (d.group.position.y - d.jumpY) + (dy / dist) * stepLen) + d.jumpY;
            d.group.position.z += (dz / dist) * stepLen;
            if (Math.hypot(dx, dz) > 0.01) {
              d.group.rotation.y = Math.atan2(dx, dz);
            }
          }
        } else {
          assignNextDogRoute(d);
        }
      }

      // Hard safety lock: never upside down, never sink under floor
      d.group.rotation.x = 0;
      d.group.rotation.z = 0;
      if (d.group.position.y < 0.04) d.group.position.y = 0.04;

      if (moving) {
        const stride = elapsed * 5.25;
        const swing = Math.sin(stride) * 0.45;
        if (d.frontLeftLeg) d.frontLeftLeg.rotation.x = swing;
        if (d.backRightLeg) d.backRightLeg.rotation.x = swing;
        if (d.frontRightLeg) d.frontRightLeg.rotation.x = -swing;
        if (d.backLeftLeg) d.backLeftLeg.rotation.x = -swing;
      } else {
        if (d.frontLeftLeg) d.frontLeftLeg.rotation.x *= 0.85;
        if (d.backRightLeg) d.backRightLeg.rotation.x *= 0.85;
        if (d.frontRightLeg) d.frontRightLeg.rotation.x *= 0.85;
        if (d.backLeftLeg) d.backLeftLeg.rotation.x *= 0.85;
      }
      d.tail.rotation.y = Math.sin(elapsed * (d.state === "sleep" ? 1.2 : moving || d.state === "eat" ? 6 : 3.2)) * (d.state === "sleep" ? 0.12 : 0.45);

      if (d.heart) {
        if (d.heartTimer > 0) {
          d.heartTimer -= dt;
          d.heart.visible = true;
          d.heart.position.y = 1.55 + Math.sin(elapsed * 6) * 0.1;
          d.heart.rotation.y = elapsed * 3;
        } else {
          d.heart.visible = false;
        }
      }
    });

    // 3.5F Penthouse personal avatar subtle breathing & typing
    if (myAvatar) {
      myAvatar.position.y = 0.08 + Math.sin(elapsed * 2.1) * 0.015;
      avHead.rotation.x = Math.sin(elapsed * 1.4) * 0.04;
      avArmL.rotation.x = Math.sin(elapsed * 6.5) * 0.08;
      avArmR.rotation.x = Math.sin(elapsed * 6.5 + 1.8) * 0.08;
    }

    if (targetCamPos && targetLookAt) {
      camera.position.lerp(targetCamPos, 0.07);
      controls.target.lerp(targetLookAt, 0.07);
      if (camera.position.distanceTo(targetCamPos) < 0.08) {
        targetCamPos = null;
        targetLookAt = null;
      }
    }

    controls.update();
    composer.render();
  }
  animate();

  return {
    focusCamera,
    focusRoom,
    setTheme,
    setSeason,
    updateRoomGrowth,
    setShowDesks(visible) {
      roomDesks.forEach((d) => { d.visible = !!visible; });
    },
    highlightRooms(ids) {
      zoneGroups.forEach((g, id) => {
        const hit = !ids || ids.length === 0 || ids.includes(id);
        g.scale.setScalar(hit && ids && ids.length > 0 ? 1.06 : 1.0);
      });
    }
  };
}
