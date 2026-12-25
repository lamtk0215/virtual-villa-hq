/* =========================================================
   Second Brain · Glass Villa — Architectural Gallery 3D
   Three.js | PMREMGenerator + RoomEnvironment | ACESFilmic
   EffectComposer + UnrealBloomPass (strength 0.35, radius 0.4, threshold 0.82)
   Ultra-slim Champagne/Titanium Frames | 2700K Warm Interiors
   ========================================================= */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

// Ready hook for realistic low-poly .glb dogs (no boxy primitive animals)
const MODEL_URLS = {
  husky: "./models/husky.glb",
  golden: "./models/golden.glb"
};

export function createVilla3D(container, callbacks = {}) {
  const { onSelectRoom, onSelectDog } = callbacks;

  const width = Math.max(container.clientWidth, window.innerWidth || 320);
  const height = Math.max(container.clientHeight, window.innerHeight || 560);

  // ── Renderer ──
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  container.innerHTML = "";
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();

  // ── Environment Reflection Map ──
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.fog = new THREE.FogExp2("#282e3f", 0.0095);

  // ── Camera & OrbitControls ──
  const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 220);
  camera.position.set(17.5, 10.6, 22.5);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.maxPolarAngle = Math.PI * 0.48;
  controls.minPolarAngle = 0.12;
  controls.minDistance = 6.5;
  controls.maxDistance = 42;
  controls.target.set(0, 4.1, 0);
  controls.update();

  // ── Post-Processing: EffectComposer + UnrealBloomPass ──
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.35, 0.4, 0.82);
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
      new THREE.SphereGeometry(98, 32, 20),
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

  // ── Subtle Procedural Architectural Textures ──
  function makeLimePlasterMaps() {
    const colC = document.createElement("canvas");
    const bmpC = document.createElement("canvas");
    colC.width = bmpC.width = 512;
    colC.height = bmpC.height = 512;
    const cCtx = colC.getContext("2d");
    const bCtx = bmpC.getContext("2d");

    cCtx.fillStyle = "#efeae2";
    cCtx.fillRect(0, 0, 512, 512);
    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 6500; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const a = 0.025 + Math.random() * 0.04;
      cCtx.fillStyle = Math.random() > 0.5 ? `rgba(145,134,120,${a})` : `rgba(255,253,248,${a})`;
      cCtx.fillRect(x, y, 2 + Math.random() * 8, 1 + Math.random() * 3);
      const bv = 116 + Math.floor(Math.random() * 26);
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.fillRect(x, y, 3, 2);
    }
    const map = new THREE.CanvasTexture(colC);
    const bumpMap = new THREE.CanvasTexture(bmpC);
    map.wrapS = map.wrapT = bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
    map.repeat.set(2, 2);
    bumpMap.repeat.set(2, 2);
    map.colorSpace = THREE.SRGBColorSpace;
    return { map, bumpMap };
  }

  function makeLawnTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#4d5e3e";
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 4500; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? "rgba(108,128,78,0.22)" : "rgba(44,56,34,0.22)";
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 3 + Math.random() * 7, 2 + Math.random() * 4);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeStonePaverTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#8a867f";
    ctx.fillRect(0, 0, 512, 512);
    for (let r = 0; r < 4; r++) {
      for (let col = 0; col < 4; col++) {
        const shade = 128 + Math.floor(Math.random() * 20);
        ctx.fillStyle = `rgb(${shade},${shade - 2},${shade - 5})`;
        ctx.fillRect(col * 128 + 3, r * 128 + 3, 122, 122);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 2);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const plaster = makeLimePlasterMaps();
  const lawnTex = makeLawnTexture();
  const paverTex = makeStonePaverTexture();

  // ── Refined Luxury Materials (Slim Champagne Gold / Titanium / Light Oak) ──
  const matPlaster = new THREE.MeshStandardMaterial({
    map: plaster.map,
    bumpMap: plaster.bumpMap,
    bumpScale: 0.025,
    roughness: 0.72,
    metalness: 0.02
  });
  const matChampagne = new THREE.MeshStandardMaterial({
    color: "#cbb898",
    roughness: 0.28,
    metalness: 0.78
  });
  const matTitanium = new THREE.MeshStandardMaterial({
    color: "#b4b8be",
    roughness: 0.3,
    metalness: 0.68
  });
  const matLightOak = new THREE.MeshStandardMaterial({
    color: "#c8a982",
    roughness: 0.56,
    metalness: 0.04
  });
  const matIvoryFabric = new THREE.MeshStandardMaterial({
    color: "#e6dfd4",
    roughness: 0.88,
    metalness: 0.0
  });
  const matRugWarm = new THREE.MeshStandardMaterial({
    color: "#9e9487",
    roughness: 0.96,
    metalness: 0.0
  });
  const matStone = new THREE.MeshStandardMaterial({
    map: paverTex,
    roughness: 0.68,
    metalness: 0.08
  });
  const matLawn = new THREE.MeshStandardMaterial({
    map: lawnTex,
    roughness: 0.94,
    metalness: 0.0
  });

  // 2700K Warm Gold Emissive LED Material (triggers subtle UnrealBloomPass)
  const matLed2700K = new THREE.MeshStandardMaterial({
    color: "#fff0d1",
    emissive: "#ffcf7c",
    emissiveIntensity: 1.8,
    roughness: 0.15
  });

  const matScreen = new THREE.MeshStandardMaterial({
    color: "#ccebf7",
    emissive: "#7ec8e8",
    emissiveIntensity: 1.0,
    roughness: 0.12
  });

  // Crystal-clear Floor-to-Ceiling Glass (transmission: 0.92, roughness: 0.05, envMapIntensity: 1.5)
  const matGlass = new THREE.MeshPhysicalMaterial({
    color: "#eef6fa",
    transmission: 0.92,
    opacity: 1,
    transparent: true,
    roughness: 0.05,
    metalness: 0.08,
    ior: 1.5,
    reflectivity: 0.95,
    envMapIntensity: 1.5,
    thickness: 0.08
  });

  // ── Lights ──
  const hemiLight = new THREE.HemisphereLight("#d8e4f5", "#4c3e32", 0.42);
  scene.add(hemiLight);

  const dirLight = new THREE.DirectionalLight("#ffd9aa", 1.75);
  dirLight.position.set(22, 22, 13);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.set(2048, 2048);
  dirLight.shadow.camera.near = 2;
  dirLight.shadow.camera.far = 75;
  const sd = 20;
  dirLight.shadow.camera.left = -sd;
  dirLight.shadow.camera.right = sd;
  dirLight.shadow.camera.top = sd;
  dirLight.shadow.camera.bottom = -sd;
  dirLight.shadow.bias = -0.0003;
  dirLight.shadow.normalBias = 0.02;
  scene.add(dirLight);

  // Subtle stars for Dusk/Night
  const starsGeo = new THREE.BufferGeometry();
  const sPos = new Float32Array(220 * 3);
  for (let i = 0; i < 220; i++) {
    sPos[i * 3] = (Math.random() - 0.5) * 110;
    sPos[i * 3 + 1] = 16 + Math.random() * 44;
    sPos[i * 3 + 2] = -32 - Math.random() * 40;
  }
  starsGeo.setAttribute("position", new THREE.BufferAttribute(sPos, 3));
  const starsMat = new THREE.PointsMaterial({ color: "#f6f0e2", size: 0.28, transparent: true, opacity: 0.2 });
  scene.add(new THREE.Points(starsGeo, starsMat));

  // ── Ground Terrace & Stone Stepping Path ──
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
    step.castShadow = true;
    scene.add(step);
  }

  // Garden bollards (soft warm bloom)
  const bollardLights = [];
  [
    [-8.4, 5.4],
    [-4.6, 8.8],
    [-0.1, 8.8],
    [6.6, 6.2]
  ].forEach(([bx, bz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.85, 12), matTitanium);
    post.position.set(bx, 0.42, bz);
    post.castShadow = true;
    scene.add(post);
    const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.14, 12), matLed2700K);
    bulb.position.set(bx, 0.84, bz);
    scene.add(bulb);
    const pl = new THREE.PointLight("#ffd28e", 1.1, 7);
    pl.position.set(bx, 1.0, bz);
    scene.add(pl);
    bollardLights.push(pl);
  });

  // ── Sleek Thin Cantilevered Floor Slabs with Champagne Trim & 2700K Cove LEDs ──
  function addSleekSlab(w, d, y, offsetX, offsetZ) {
    const s = new THREE.Shape();
    s.moveTo(-w / 2, -d / 2);
    s.lineTo(w / 2, -d / 2);
    s.bezierCurveTo(w / 2 + 0.3, -d / 4, w / 2 + 0.2, d / 2, w / 2 - 0.5, d / 2);
    s.lineTo(-w / 2 + 0.4, d / 2);
    s.bezierCurveTo(-w / 2 - 0.3, d / 2, -w / 2 - 0.2, 0, -w / 2, -d / 2);

    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 });
    geo.rotateX(-Math.PI / 2);
    const slab = new THREE.Mesh(geo, matPlaster);
    slab.position.set(offsetX, y, offsetZ);
    slab.castShadow = true;
    slab.receiveShadow = true;
    scene.add(slab);

    // Light oak floor inlay
    const floor = new THREE.Mesh(new THREE.BoxGeometry(w - 0.5, 0.04, d - 0.5), matLightOak);
    floor.position.set(offsetX, y + 0.22, offsetZ);
    floor.receiveShadow = true;
    scene.add(floor);

    // Ultra-slim champagne metal fascia trim
    const rim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.055, 0.06), matChampagne);
    rim.position.set(offsetX, y + 0.18, offsetZ + d / 2 - 0.02);
    scene.add(rim);

    // Warm 2700K indirect ceiling LED cove strip
    const led = new THREE.Mesh(new THREE.BoxGeometry(w - 1.2, 0.035, 0.06), matLed2700K);
    led.position.set(offsetX, y - 0.02, offsetZ + d / 2 - 0.22);
    scene.add(led);
  }

  addSleekSlab(16.4, 7.5, 0.28, 0.0, 0.0);
  addSleekSlab(15.2, 6.7, 3.5, -0.7, -0.2);
  addSleekSlab(14.0, 6.1, 6.75, 0.65, -0.35);
  addSleekSlab(14.8, 6.6, 9.85, 0.5, -0.35);

  // Subtle curved back wall & slim vertical timber louvers
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(16.0, 9.6, 0.34), matPlaster);
  backWall.position.set(0, 5.1, -3.4);
  backWall.receiveShadow = true;
  backWall.castShadow = true;
  scene.add(backWall);

  // Slim vertical light-oak architectural louvers on left facade
  for (let i = 0; i < 8; i++) {
    const louver = new THREE.Mesh(new THREE.BoxGeometry(0.08, 6.4, 0.22), matLightOak);
    louver.position.set(-7.9, 3.55, -2.5 + i * 0.72);
    louver.castShadow = true;
    scene.add(louver);
  }

  // Ultra-slim floor-to-ceiling glass bays (champagne/titanium mullions)
  function addGlassBay(x, y, z, w, h) {
    const glass = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), matGlass);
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

  // Glass terrace balustrade with slim champagne rail
  const tRail = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.86, 0.05), matGlass);
  tRail.position.set(4.5, 4.2, 3.0);
  scene.add(tRail);
  const tCap = new THREE.Mesh(new THREE.BoxGeometry(4.44, 0.045, 0.075), matChampagne);
  tCap.position.set(4.5, 4.64, 3.0);
  scene.add(tCap);

  // ── Elegant Curved Glass-Railing Spiral Staircase (Right Side) ──
  const stairCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(6.6, 0.4, 2.2),
    new THREE.Vector3(7.4, 1.95, 0.2),
    new THREE.Vector3(6.1, 3.65, -1.2),
    new THREE.Vector3(7.1, 5.3, 0.7),
    new THREE.Vector3(5.8, 6.95, 1.5)
  ]);
  const handrail = new THREE.Mesh(new THREE.TubeGeometry(stairCurve, 56, 0.045, 12, false), matChampagne);
  handrail.castShadow = true;
  scene.add(handrail);

  const glassRibbon = new THREE.Mesh(new THREE.TubeGeometry(stairCurve, 44, 0.24, 6, false), matGlass);
  glassRibbon.position.y = -0.22;
  scene.add(glassRibbon);

  for (let i = 0; i <= 18; i++) {
    const p = stairCurve.getPoint(i / 18);
    const tread = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.06, 0.38), matLightOak);
    tread.position.set(p.x - 0.16, p.y - 0.22, p.z);
    tread.rotation.y = Math.sin(i * 0.32) * 0.38;
    tread.castShadow = true;
    tread.receiveShadow = true;
    scene.add(tread);
  }

  // ── 9 Modern Warm Zones (Light Oak + Ivory + 2700K Glow) ──
  const ZONES = [
    { id: "ai-lab", pos: [-3.8, 7.02, -0.5], color: "#8bd1eb", hasScreen: true, hasSofa: false },
    { id: "articulation", pos: [0.3, 7.02, -0.7], color: "#e5c891", hasScreen: false, hasSofa: true },
    { id: "philosophy", pos: [4.1, 7.02, -0.5], color: "#d69d6e", hasScreen: false, hasSofa: true },
    { id: "trading", pos: [-4.4, 3.76, -0.4], color: "#7ccca6", hasScreen: true, hasSofa: false },
    { id: "tax", pos: [-0.3, 3.76, -0.6], color: "#9eb4cf", hasScreen: true, hasSofa: false },
    { id: "wealth", pos: [3.8, 3.76, -0.4], color: "#e5c891", hasScreen: false, hasSofa: true },
    { id: "career-brand", pos: [-4.6, 0.54, -0.3], color: "#d6a478", hasScreen: true, hasSofa: false },
    { id: "australia", pos: [-0.2, 0.54, -0.5], color: "#a8bd98", hasScreen: false, hasSofa: true },
    { id: "travel-life", pos: [4.0, 0.54, -0.3], color: "#c9836a", hasScreen: false, hasSofa: true }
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

    // Warm woven rug
    const rug = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.025, 2.1), matRugWarm);
    rug.position.set(0, 0.015, -0.1);
    rug.receiveShadow = true;
    g.add(rug);

    // Light-oak backlit architectural bookcase
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.15, 0.26), matLightOak);
    shelf.position.set(0, 1.08, -1.9);
    shelf.castShadow = true;
    g.add(shelf);
    for (let s = 0; s < 3; s++) {
      const cove = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.035, 0.05), matLed2700K);
      cove.position.set(0, 0.6 + s * 0.62, -1.76);
      g.add(cove);
    }

    // Minimalist light-oak desk with champagne legs
    const desk = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.07, 0.85), matLightOak);
    desk.position.set(0, 0.72, -0.75);
    desk.castShadow = true;
    desk.receiveShadow = true;
    g.add(desk);
    const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.72, 8), matChampagne);
    legL.position.set(-0.88, 0.36, -0.75);
    const legR = legL.clone();
    legR.position.x = 0.88;
    g.add(legL, legR);

    // Slim glowing monitor or warm floor lamp
    if (z.hasScreen) {
      const scr = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.46, 0.04), matScreen);
      scr.position.set(0, 1.05, -0.92);
      g.add(scr);
    } else {
      const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 1.55, 8), matChampagne);
      lampPole.position.set(-1.1, 0.78, -0.3);
      const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.22, 16), matLed2700K);
      lampShade.position.set(-1.1, 1.58, -0.3);
      g.add(lampPole, lampShade);
    }

    // Ivory minimalist lounge sofa
    if (z.hasSofa) {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.26, 0.66), matIvoryFabric);
      seat.position.set(-0.18, 0.22, 0.45);
      seat.castShadow = true;
      const back = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.42, 0.14), matIvoryFabric);
      back.position.set(-0.18, 0.48, 0.72);
      g.add(seat, back);
    }

    // Sleek floating champagne/zone-tinted crystal beacon
    const beaconGroup = new THREE.Group();
    beaconGroup.position.set(0.68, 1.38, 0.3);
    const crystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.18, 0),
      new THREE.MeshPhysicalMaterial({
        color: z.color,
        emissive: z.color,
        emissiveIntensity: 0.78,
        roughness: 0.08,
        metalness: 0.25,
        transparent: true,
        opacity: 0.92
      })
    );
    beaconGroup.add(crystal);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.3, 0.015, 8, 28),
      new THREE.MeshBasicMaterial({ color: z.color, transparent: true, opacity: 0.55 })
    );
    ring.rotation.x = Math.PI / 2;
    beaconGroup.add(ring);
    g.add(beaconGroup);
    beacons.push({ group: beaconGroup, crystal, ring, phase: Math.random() * Math.PI * 2 });

    // Hitbox for click-to-focus
    const hit = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.7, 2.8), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.set(0, 1.25, 0);
    hit.userData = { type: "room", roomId: z.id };
    g.add(hit);
    interactiveMeshes.push(hit);

    // 2700K warm golden interior light
    const pl = new THREE.PointLight("#ffd28e", 2.2, 9.5);
    pl.position.set(0, 2.35, 0.2);
    g.add(pl);
    roomLights.push(pl);
  });

  // ── Rounded Layered Autumn Maple Trees ──
  const treeFoliageMats = [];
  const trunkMat = new THREE.MeshStandardMaterial({ color: "#4e392a", roughness: 0.85 });
  [
    [-11.8, 0, -2.0, 1.25],
    [-10.5, 0, 3.8, 1.0],
    [11.2, 0, -1.0, 1.35],
    [11.5, 0, 4.4, 0.95],
    [-7.4, 0, 6.8, 0.85]
  ].forEach(([tx, ty, tz, s]) => {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08 * s, 0.18 * s, 2.7 * s, 10), trunkMat);
    trunk.position.set(tx, ty + 1.35 * s, tz);
    trunk.castShadow = true;
    scene.add(trunk);

    const crownMat = new THREE.MeshStandardMaterial({ color: "#8c422f", roughness: 0.84 });
    [
      [0, 3.3, 0, 1.25],
      [-0.72, 2.8, 0.35, 0.88],
      [0.75, 2.9, -0.3, 0.92],
      [0.12, 2.55, 0.62, 0.78]
    ].forEach(([ox, oy, oz, r]) => {
      const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 2), crownMat);
      puff.scale.set(1.15, 0.68, 1.05);
      puff.position.set(tx + ox * s, ty + oy * s, tz + oz * s);
      puff.castShadow = true;
      scene.add(puff);
    });
    treeFoliageMats.push(crownMat);
  });

  // ── GLTFLoader Ready Hook for Realistic Dogs ──
  const dogPath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-6.8, 0.05, 5.2),
    new THREE.Vector3(0.4, 0.05, 5.6),
    new THREE.Vector3(6.6, 0.42, 2.2),
    new THREE.Vector3(7.3, 2.0, 0.3),
    new THREE.Vector3(6.0, 3.65, -1.1),
    new THREE.Vector3(-0.2, 3.78, 1.8),
    new THREE.Vector3(-4.5, 3.78, 1.5),
    new THREE.Vector3(5.6, 6.9, 1.5),
    new THREE.Vector3(-3.2, 7.05, 1.2),
    new THREE.Vector3(4.5, 0.5, 3.4)
  ], true);

  const loadedDogs = [];
  const gltfLoader = new GLTFLoader();
  Object.entries(MODEL_URLS).forEach(([key, url], idx) => {
    gltfLoader.load(
      url,
      (gltf) => {
        const model = gltf.scene;
        model.scale.setScalar(0.55);
        model.traverse((node) => {
          if (node.isMesh) {
            node.castShadow = true;
            node.receiveShadow = true;
            node.userData = { type: "dog", dogKey: key };
            interactiveMeshes.push(node);
          }
        });
        scene.add(model);
        loadedDogs.push({
          group: model,
          key,
          t: idx === 0 ? 0.08 : 0.52,
          speed: idx === 0 ? 0.028 : 0.021,
          jumpVel: 0,
          jumpY: 0
        });
      },
      undefined,
      () => {}
    );
  });

  // ── Camera Presets ──
  const CAMERA_PRESETS = {
    all: { pos: [17.5, 10.6, 22.5], target: [0, 4.1, 0] },
    "3/F": { pos: [1.2, 10.2, 13.6], target: [0.5, 7.9, -0.4] },
    "2/F": { pos: [-1.6, 6.6, 13.6], target: [-0.4, 4.6, -0.4] },
    "1/F": { pos: [1.4, 3.2, 13.8], target: [0, 1.4, -0.3] },
    garden: { pos: [-5.5, 4.6, 16.5], target: [-0.5, 0.6, 5.2] }
  };
  let targetCamPos = null;
  let targetLookAt = null;

  function focusCamera(presetKey) {
    const p = CAMERA_PRESETS[presetKey] || CAMERA_PRESETS.all;
    targetCamPos = new THREE.Vector3(...p.pos);
    targetLookAt = new THREE.Vector3(...p.target);
  }

  // ── Day / Dusk / Night Themes ──
  const THEME_CONFIG = {
    day: {
      top: "#557fa8", mid: "#9bb3c9", bottom: "#e0d5c6", fog: "#c9ced1",
      hemiInt: 0.65, dirCol: "#fff2dc", dirInt: 1.85,
      roomLight: 0.5, bollard: 0.0, led: 0.5, bloom: 0.2, stars: 0.0, exposure: 1.0
    },
    dusk: {
      top: "#1f2847", mid: "#564860", bottom: "#c88e64", fog: "#3e3745",
      hemiInt: 0.4, dirCol: "#ffbe80", dirInt: 1.25,
      roomLight: 2.3, bollard: 1.4, led: 1.9, bloom: 0.35, stars: 0.32, exposure: 0.98
    },
    night: {
      top: "#0d1324", mid: "#1b223b", bottom: "#2d2c3c", fog: "#141a2b",
      hemiInt: 0.18, dirCol: "#6d88b5", dirInt: 0.38,
      roomLight: 3.5, bollard: 2.5, led: 2.5, bloom: 0.42, stars: 1.0, exposure: 1.04
    }
  };
  let currentTheme = THEME_CONFIG.dusk;

  function setTheme(mode) {
    currentTheme = THEME_CONFIG[mode] || THEME_CONFIG.dusk;
  }

  const SEASON_COLORS = {
    spring: { lawn: "#5e754a", tree: ["#c9969e", "#768f5d", "#b88a96", "#6a8252", "#849e6b"] },
    summer: { lawn: "#435934", tree: ["#3c5430", "#496338", "#354a2a", "#506b3d", "#405832"] },
    autumn: { lawn: "#4d5e3e", tree: ["#8c422f", "#b36234", "#b8864a", "#7a3529", "#636b42"] },
    winter: { lawn: "#7a8285", tree: ["#a4acb0", "#8f989c", "#b4bcbf", "#99a2a6", "#818a8e"] }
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
        const z = ZONES.find((x) => x.id === data.roomId);
        if (z) {
          targetLookAt = new THREE.Vector3(z.pos[0], z.pos[1] + 1.0, z.pos[2]);
          targetCamPos = new THREE.Vector3(z.pos[0] + 1.2, z.pos[1] + 2.6, z.pos[2] + 8.5);
        }
        onSelectRoom(data.roomId);
      } else if (data.type === "dog") {
        const d = loadedDogs.find((x) => x.key === data.dogKey);
        if (d) d.jumpVel = 0.13;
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

  // ── Render Loop (with EffectComposer + UnrealBloomPass) ──
  const clock = new THREE.Clock();
  const cTop = new THREE.Color(), cMid = new THREE.Color(), cBot = new THREE.Color(), cFog = new THREE.Color(), cDir = new THREE.Color();

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;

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
    matLed2700K.emissiveIntensity += (currentTheme.led - matLed2700K.emissiveIntensity) * 0.06;
    bloomPass.strength += (currentTheme.bloom - bloomPass.strength) * 0.05;

    roomLights.forEach((pl) => { pl.intensity += (currentTheme.roomLight - pl.intensity) * 0.06; });
    bollardLights.forEach((pl) => { pl.intensity += (currentTheme.bollard - pl.intensity) * 0.06; });

    beacons.forEach((b) => {
      b.group.position.y = 1.38 + Math.sin(elapsed * 2.0 + b.phase) * 0.08;
      b.crystal.rotation.y = elapsed * 0.9 + b.phase;
      b.ring.rotation.z = -elapsed * 0.6;
    });

    loadedDogs.forEach((d) => {
      d.t = (d.t + dt * d.speed) % 1;
      const pos = dogPath.getPointAt(d.t);
      const next = dogPath.getPointAt((d.t + 0.01) % 1);
      d.jumpY += d.jumpVel;
      if (d.jumpY > 0) d.jumpVel -= 0.011;
      else { d.jumpY = 0; d.jumpVel = 0; }
      const bob = Math.abs(Math.sin(elapsed * 8.5)) * 0.06;
      d.group.position.set(pos.x, pos.y + bob + d.jumpY, pos.z);
      d.group.lookAt(next.x, next.y + bob + d.jumpY, next.z);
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
    highlightRooms(ids) {
      zoneGroups.forEach((g, id) => {
        const hit = !ids || ids.length === 0 || ids.includes(id);
        g.scale.setScalar(hit && ids && ids.length > 0 ? 1.06 : 1.0);
      });
    }
  };
}
