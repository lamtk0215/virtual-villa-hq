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
  const { onSelectRoom, onSelectDog } = callbacks;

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
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.maxPolarAngle = Math.PI * 0.48;
  controls.minPolarAngle = 0.12;
  controls.minDistance = 6.5;
  controls.maxDistance = 65;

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
      all: { pos: [16.5 * ps * 0.85, 10.2 + (ps - 1) * 4.5, 22.0 * ps], target: [0, 3.8, 0.8] },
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
  for (let i = 0; i <= 18; i++) {
    const p = stairCurve.getPoint(i / 18);
    const tread = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.06, 0.38), matLightOak);
    tread.position.set(p.x - 0.16, p.y - 0.22, p.z);
    tread.rotation.y = Math.sin(i * 0.32) * 0.38;
    tread.castShadow = true;
    scene.add(tread);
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

  // Helper: Potted Plant
  function addPottedPlant(g, x, y, z) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.28, 10), matIvory);
    pot.position.set(x, y + 0.14, z);
    g.add(pot);
    const leafMat = new THREE.MeshStandardMaterial({ color: "#4d7348", roughness: 0.8 });
    [
      [0, 0.45, 0, 0.24],
      [-0.14, 0.36, 0.1, 0.18],
      [0.14, 0.38, -0.08, 0.19]
    ].forEach(([ox, oy, oz, r]) => {
      const lf = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), leafMat);
      lf.position.set(x + ox, y + oy, z + oz);
      g.add(lf);
    });
  }

  // Helper: Stylized 3D Specialist Figurine
  function addSpecialist(g, color, accentColor) {
    const fig = new THREE.Group();
    fig.position.set(0.0, 0.0, 0.25);
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.38, 8, 14), new THREE.MeshStandardMaterial({ color, roughness: 0.55 }));
    body.position.y = 0.48;
    body.castShadow = true;
    fig.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 16), new THREE.MeshStandardMaterial({ color, roughness: 0.5 }));
    head.position.y = 0.96;
    head.castShadow = true;
    fig.add(head);
    const badge = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), new THREE.MeshStandardMaterial({ color: accentColor, emissive: accentColor, emissiveIntensity: 0.45 }));
    badge.position.set(0, 0.56, 0.28);
    fig.add(badge);
    const eyeMat = new THREE.MeshBasicMaterial({ color: "#222222" });
    [-0.11, 0.11].forEach((ex) => {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), eyeMat);
      e.position.set(ex, 0.98, 0.27);
      fig.add(e);
    });
    g.add(fig);
    return fig;
  }

  // ── 9 Distinct Furnished Offices ──
  const ZONES = [
    { id: "ai-lab", pos: [-3.8, 7.02, -0.5], kind: "ai", body: "#f0f4f8", accent: "#4cc9f0" },
    { id: "articulation", pos: [0.3, 7.02, -0.7], kind: "study", body: "#9a7d5e", accent: "#e5c891" },
    { id: "philosophy", pos: [4.1, 7.02, -0.5], kind: "zen", body: "#df8547", accent: "#f2c179" },
    { id: "trading", pos: [-4.4, 3.76, -0.4], kind: "trading", body: "#8c6245", accent: "#3bd18b" },
    { id: "tax", pos: [-0.3, 3.76, -0.6], kind: "study", body: "#cfd8e3", accent: "#6d9bc4" },
    { id: "wealth", pos: [3.8, 3.76, -0.4], kind: "executive", body: "#2f3b4d", accent: "#d8b882" },
    { id: "career-brand", pos: [-4.6, 0.54, -0.3], kind: "studio", body: "#d9944e", accent: "#f2b872" },
    { id: "australia", pos: [-0.2, 0.54, -0.5], kind: "travel", body: "#c68854", accent: "#8cb07f" },
    { id: "travel-life", pos: [4.0, 0.54, -0.3], kind: "radar", body: "#cc6641", accent: "#e89a6a" }
  ];

  const interactiveMeshes = [];
  const roomLights = [];
  const specialists = [];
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

    const baseDesk = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.08, 0.84), z.kind === "trading" || z.kind === "executive" ? matWalnut : matLightOak);
    baseDesk.position.set(0, 0.72, -0.78);
    baseDesk.castShadow = true;
    g.add(baseDesk);

    const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.08, 0.44), matIvory);
    chairSeat.position.set(0, 0.44, -0.16);
    const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.46, 0.08), matIvory);
    chairBack.position.set(0, 0.66, 0.04);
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
      for (let i = 0; i < 4; i++) {
        const led = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.06, 0.04), new THREE.MeshBasicMaterial({ color: "#4cc9f0" }));
        led.position.set(1.15, 0.55 + i * 0.36, -1.36);
        tier2.add(led);
      }
      const holo = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.24, 0),
        new THREE.MeshBasicMaterial({ color: "#5ce1e6", wireframe: true })
      );
      holo.position.set(-0.2, 1.38, -0.78);
      tier2.add(holo);
      // Lv.3 extra plant + warm LED strip
      addPottedPlant(tier3, -1.18, 0, -0.8);
      const cove3 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.05, 0.08), matLed2700K);
      cove3.position.set(0, 2.45, -1.6);
      tier3.add(cove3);
    } else if (z.kind === "trading") {
      const monMat = new THREE.MeshBasicMaterial({ map: klineTex });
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

    // Specialist Figurine (always visible)
    const fig = addSpecialist(g, z.body, z.accent);
    specialists.push({ group: fig, phase: Math.random() * Math.PI * 2 });

    // Click Hitbox
    const hit = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.7, 2.8), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.set(0, 1.25, 0);
    hit.userData = { type: "room", roomId: z.id };
    g.add(hit);
    interactiveMeshes.push(hit);

    // Warm 2700K Interior Light (intensity scales with room growth)
    const pl = new THREE.PointLight("#ffd28e", 1.2, 9.5);
    pl.position.set(0, 2.25, 0.25);
    g.add(pl);
    roomLights.push(pl);

    roomGrowthMap.set(z.id, { tier1, tier2, tier3, dynamicBooks, light: pl, count: 0 });
  });

  function updateRoomGrowth(countsMap = {}) {
    roomGrowthMap.forEach((info, id) => {
      const n = Number(countsMap[id] || 0);
      info.count = n;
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

  // ── Two Clearly Visible Courtyard Dogs (Husky & Golden Retriever) ──
  function makeCourtyardDog(key, coatHex, patchHex, eyeHex) {
    const g = new THREE.Group();
    const coat = new THREE.MeshStandardMaterial({ color: coatHex, roughness: 0.72 });
    const patch = new THREE.MeshStandardMaterial({ color: patchHex, roughness: 0.72 });

    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.72, 8, 14), coat);
    body.rotation.x = Math.PI / 2;
    body.position.y = 0.56;
    body.castShadow = true;
    g.add(body);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 14), coat);
    head.position.set(0, 0.84, 0.56);
    head.castShadow = true;
    g.add(head);

    const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.24), new THREE.MeshStandardMaterial({ color: "#f6f4ef", roughness: 0.7 }));
    muzzle.position.set(0, 0.76, 0.84);
    g.add(muzzle);

    // Legs
    [
      [-0.18, 0.28, 0.34],
      [0.18, 0.28, 0.34],
      [-0.18, 0.28, -0.34],
      [0.18, 0.28, -0.34]
    ].forEach(([lx, ly, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.42, 8), coat);
      leg.position.set(lx, ly, lz);
      g.add(leg);
    });

    // Ears
    [-0.18, 0.18].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 8), patch);
      ear.position.set(ex, 1.15, 0.52);
      if (key === "golden") ear.rotation.z = ex < 0 ? 2.4 : -2.4;
      g.add(ear);
    });

    // Eyes
    [-0.12, 0.12].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), new THREE.MeshBasicMaterial({ color: eyeHex }));
      eye.position.set(ex, 0.88, 0.86);
      g.add(eye);
    });

    // Tail
    const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.36, 6, 8), patch);
    tail.position.set(0, 0.78, -0.58);
    tail.rotation.x = -0.68;
    g.add(tail);

    const hit = new THREE.Mesh(new THREE.SphereGeometry(0.95, 10, 10), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.y = 0.65;
    hit.userData = { type: "dog", dogKey: key };
    g.add(hit);
    interactiveMeshes.push(hit);

    scene.add(g);
    return { group: g, tail, key, t: key === "husky" ? 0.15 : 0.6, speed: key === "husky" ? 0.032 : 0.025, jumpVel: 0, jumpY: 0 };
  }

  const gardenLoop = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-6.4, 0.02, 5.4),
    new THREE.Vector3(-1.0, 0.02, 6.2),
    new THREE.Vector3(4.8, 0.02, 5.6),
    new THREE.Vector3(6.2, 0.02, 3.6),
    new THREE.Vector3(0.5, 0.02, 4.0),
    new THREE.Vector3(-5.2, 0.02, 3.8)
  ], true);

  const dogs = [
    makeCourtyardDog("husky", "#e8eef2", "#3a4552", "#4cc9f0"),
    makeCourtyardDog("golden", "#e6b462", "#c88d3a", "#2b1d0e")
  ];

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

  // ── Raycaster ──
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downX = 0, downY = 0;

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
      if (data.type === "room" && onSelectRoom) {
        onSelectRoom(data.roomId);
      } else if (data.type === "dog") {
        const d = dogs.find((x) => x.key === data.dogKey);
        if (d) d.jumpVel = 0.14;
        if (onSelectDog) onSelectDog(data.dogKey);
      }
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

    specialists.forEach((sp) => {
      sp.group.position.y = Math.sin(elapsed * 2.2 + sp.phase) * 0.05;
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

    dogs.forEach((d) => {
      d.t = (d.t + dt * d.speed) % 1;
      const pos = gardenLoop.getPointAt(d.t);
      const next = gardenLoop.getPointAt((d.t + 0.01) % 1);
      d.jumpY += d.jumpVel;
      if (d.jumpY > 0) d.jumpVel -= 0.012;
      else { d.jumpY = 0; d.jumpVel = 0; }
      const bob = Math.abs(Math.sin(elapsed * 9)) * 0.08;
      d.group.position.set(pos.x, pos.y + bob + d.jumpY, pos.z);
      d.group.lookAt(next.x, next.y + bob + d.jumpY, next.z);
      d.tail.rotation.y = Math.sin(elapsed * 12) * 0.55;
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
    composer.render();
  }
  animate();

  return {
    focusCamera,
    setTheme,
    setSeason,
    updateRoomGrowth,
    highlightRooms(ids) {
      zoneGroups.forEach((g, id) => {
        const hit = !ids || ids.length === 0 || ids.includes(id);
        g.scale.setScalar(hit && ids && ids.length > 0 ? 1.06 : 1.0);
      });
    }
  };
}
