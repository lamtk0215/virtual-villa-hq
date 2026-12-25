/* =========================================================
   Second Brain Virtual Villa HQ — Architectural Visualization
   Refined Pass: 2048px Soft Shadows | Travertine Bump | Warm LEDs
   Layered Autumn Maples | Minimalist Furniture | GLTFLoader Dogs
   ========================================================= */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

// Drop real low-poly .glb files into ./models/ to activate the 3D dogs automatically.
// Zero primitive box/sphere/cylinder "sausage dogs" are generated.
const MODEL_URLS = {
  husky: "./models/husky.glb",
  golden: "./models/golden.glb"
};

export function createVilla3D(container, callbacks = {}) {
  const { onSelectRoom, onSelectDog } = callbacks;

  // ── Renderer (ACESFilmic + High-Res Soft Shadows) ──
  const width = Math.max(container.clientWidth, 320);
  const height = Math.max(container.clientHeight, 380);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  container.innerHTML = "";
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();

  // ── PMREMGenerator + RoomEnvironment for Realistic Glass & Steel ──
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.fog = new THREE.FogExp2("#343440", 0.01);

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

  // ── Atmospheric Gradient Sky Dome ──
  const skyUniforms = {
    uTop: { value: new THREE.Color("#2a3552") },
    uMid: { value: new THREE.Color("#6d555e") },
    uBottom: { value: new THREE.Color("#d09668") }
  };
  scene.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(96, 32, 20),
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
            vec3 col = mix(uBottom, uMid, smoothstep(-0.06, 0.24, h));
            col = mix(col, uTop, smoothstep(0.22, 0.72, h));
            gl_FragColor = vec4(col, 1.0);
          }
        `
      })
    )
  );

  // ── Procedural Architectural Textures (with Bump Maps & Surface Variation) ──
  function makeTravertineMaps() {
    const colC = document.createElement("canvas");
    const bmpC = document.createElement("canvas");
    colC.width = bmpC.width = 512;
    colC.height = bmpC.height = 512;
    const cCtx = colC.getContext("2d");
    const bCtx = bmpC.getContext("2d");

    cCtx.fillStyle = "#dfd7c8";
    cCtx.fillRect(0, 0, 512, 512);
    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, 512, 512);

    for (let y = 0; y < 512; y += 2) {
      const a = 0.04 + Math.random() * 0.07;
      cCtx.fillStyle = Math.random() > 0.5 ? `rgba(115,102,86,${a})` : `rgba(255,250,242,${a})`;
      cCtx.fillRect(0, y, 512, 1 + Math.random() * 2);
      const bVal = 110 + Math.floor(Math.random() * 40);
      bCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      bCtx.fillRect(0, y, 512, 2);
    }
    cCtx.strokeStyle = "rgba(92,84,74,0.26)";
    bCtx.strokeStyle = "#3a3a3a";
    cCtx.lineWidth = bCtx.lineWidth = 1.6;
    for (let y = 64; y < 512; y += 64) {
      cCtx.beginPath(); cCtx.moveTo(0, y); cCtx.lineTo(512, y); cCtx.stroke();
      bCtx.beginPath(); bCtx.moveTo(0, y); bCtx.lineTo(512, y); bCtx.stroke();
    }
    const map = new THREE.CanvasTexture(colC);
    const bumpMap = new THREE.CanvasTexture(bmpC);
    map.wrapS = map.wrapT = bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
    map.repeat.set(2, 2);
    bumpMap.repeat.set(2, 2);
    map.colorSpace = THREE.SRGBColorSpace;
    return { map, bumpMap };
  }

  function makeFlutedWalnutTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    for (let x = 0; x < 256; x += 8) {
      ctx.fillStyle = "#4d3626";
      ctx.fillRect(x, 0, 5, 256);
      ctx.fillStyle = "#241810";
      ctx.fillRect(x + 5, 0, 3, 256);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 1);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeLawnTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#4b5a3b";
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 4200; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? "rgba(104,122,74,0.22)" : "rgba(46,58,34,0.22)";
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 3 + Math.random() * 6, 2 + Math.random() * 4);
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
    ctx.fillStyle = "#77746e";
    ctx.fillRect(0, 0, 512, 512);
    for (let r = 0; r < 4; r++) {
      for (let col = 0; col < 4; col++) {
        const shade = 108 + Math.floor(Math.random() * 24);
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

  const trav = makeTravertineMaps();
  const walnutTex = makeFlutedWalnutTexture();
  const lawnTex = makeLawnTexture();
  const paverTex = makeStonePaverTexture();

  // ── PBR Materials ──
  const matTravertine = new THREE.MeshStandardMaterial({
    map: trav.map,
    bumpMap: trav.bumpMap,
    bumpScale: 0.04,
    roughness: 0.78,
    metalness: 0.03
  });
  const matWalnutSlat = new THREE.MeshStandardMaterial({ map: walnutTex, roughness: 0.56, metalness: 0.06 });
  const matWalnutSolid = new THREE.MeshStandardMaterial({ color: "#3d2a1e", roughness: 0.52, metalness: 0.06 });
  const matMatteSteel = new THREE.MeshStandardMaterial({ color: "#1c1c1e", roughness: 0.3, metalness: 0.82 });
  const matBronze = new THREE.MeshStandardMaterial({ color: "#967346", roughness: 0.28, metalness: 0.88 });
  const matWoodFloor = new THREE.MeshStandardMaterial({ color: "#684c35", roughness: 0.46, metalness: 0.06 });
  const matConcrete = new THREE.MeshStandardMaterial({ map: paverTex, roughness: 0.84, metalness: 0.04 });
  const matLawn = new THREE.MeshStandardMaterial({ map: lawnTex, roughness: 0.94, metalness: 0.0 });
  const matSofa = new THREE.MeshStandardMaterial({ color: "#6a665f", roughness: 0.9, metalness: 0.0 });
  const matRug = new THREE.MeshStandardMaterial({ color: "#3a3532", roughness: 0.96, metalness: 0.0 });
  const matLedStrip = new THREE.MeshStandardMaterial({
    color: "#ffe4b5",
    emissive: "#ffd080",
    emissiveIntensity: 1.6,
    roughness: 0.2
  });
  const matScreen = new THREE.MeshStandardMaterial({
    color: "#76c6e8",
    emissive: "#4aa8d8",
    emissiveIntensity: 0.9,
    roughness: 0.15
  });

  // High-reflection physical floor-to-ceiling glass
  const matGlass = new THREE.MeshPhysicalMaterial({
    color: "#dcebf2",
    transmission: 0.85,
    opacity: 1,
    transparent: true,
    roughness: 0.04,
    metalness: 0.12,
    ior: 1.5,
    reflectivity: 0.92,
    envMapIntensity: 1.55,
    thickness: 0.12
  });

  const stainedMats = ["#2c5e5a", "#9e7738", "#355c47"].map(
    (col) =>
      new THREE.MeshPhysicalMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.35,
        roughness: 0.16,
        metalness: 0.12,
        transparent: true,
        opacity: 0.7
      })
  );

  // ── 45° Side Raking Key Light (2048x2048 Soft Shadows) + Subtle Fill ──
  const hemiLight = new THREE.HemisphereLight("#c9d9ee", "#423428", 0.38);
  scene.add(hemiLight);

  const dirLight = new THREE.DirectionalLight("#ffd8a6", 1.85);
  dirLight.position.set(22, 21, 12); // crisp 45° raking side light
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

  // Twinkling stars (visible at Dusk/Night)
  const starsGeo = new THREE.BufferGeometry();
  const sPos = new Float32Array(220 * 3);
  for (let i = 0; i < 220; i++) {
    sPos[i * 3] = (Math.random() - 0.5) * 110;
    sPos[i * 3 + 1] = 16 + Math.random() * 44;
    sPos[i * 3 + 2] = -32 - Math.random() * 40;
  }
  starsGeo.setAttribute("position", new THREE.BufferAttribute(sPos, 3));
  const starsMat = new THREE.PointsMaterial({ color: "#f5efe0", size: 0.3, transparent: true, opacity: 0.18 });
  scene.add(new THREE.Points(starsGeo, starsMat));

  // ── Ground Terrace, Stone Plinth & Planters ──
  const ground = new THREE.Mesh(new THREE.CylinderGeometry(20.5, 22, 1.2, 48), matLawn);
  ground.position.y = -0.6;
  ground.receiveShadow = true;
  scene.add(ground);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(19.6, 0.36, 12.0), matConcrete);
  plinth.position.set(0, 0.18, 0.6);
  plinth.receiveShadow = true;
  scene.add(plinth);

  // Stone stepping path with flanking dark planters & low shrubs
  const shrubMat = new THREE.MeshStandardMaterial({ color: "#34472c", roughness: 0.9 });
  for (let i = 0; i < 4; i++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.12, 1.05), matTravertine);
    step.position.set(-2.5, 0.08, 7.3 + i * 1.35);
    step.receiveShadow = true;
    step.castShadow = true;
    scene.add(step);
  }
  [
    [-4.8, 7.6],
    [-0.2, 7.6],
    [6.8, 5.4],
    [-8.6, 4.6]
  ].forEach(([px, pz]) => {
    const planter = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.42, 0.72), matConcrete);
    planter.position.set(px, 0.24, pz);
    planter.castShadow = true;
    planter.receiveShadow = true;
    scene.add(planter);
    for (let k = -1; k <= 1; k++) {
      const tuft = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28 + Math.random() * 0.08, 0), shrubMat);
      tuft.position.set(px + k * 0.3, 0.56, pz + (Math.random() - 0.5) * 0.1);
      tuft.scale.set(1.1, 0.75, 1.0);
      tuft.castShadow = true;
      scene.add(tuft);
    }
  });

  // Path bollards with warm amber glow
  const bollardLights = [];
  [
    [-8.5, 5.6],
    [-4.9, 9.2],
    [-0.1, 9.2],
    [6.6, 6.4]
  ].forEach(([bx, bz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.92, 0.14), matMatteSteel);
    post.position.set(bx, 0.46, bz);
    post.castShadow = true;
    scene.add(post);
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.16), matLedStrip);
    led.position.set(bx, 0.86, bz);
    scene.add(led);
    const pl = new THREE.PointLight("#ffd080", 1.1, 7);
    pl.position.set(bx, 1.0, bz);
    scene.add(pl);
    bollardLights.push(pl);
  });

  // ── Cantilevered Luxury Slabs with Warm Amber LED Ceiling Strips ──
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

    const floor = new THREE.Mesh(new THREE.BoxGeometry(w - 0.6, 0.06, d - 0.6), matWoodFloor);
    floor.position.set(offsetX, y + 0.36, offsetZ);
    floor.receiveShadow = true;
    scene.add(floor);

    const rim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.1, 0.14), matMatteSteel);
    rim.position.set(offsetX, y + 0.32, offsetZ + d / 2 - 0.05);
    scene.add(rim);

    // Warm Amber Indirect Linear LED Strip (#FFD080)
    const led = new THREE.Mesh(new THREE.BoxGeometry(w - 1.0, 0.05, 0.1), matLedStrip);
    led.position.set(offsetX, y - 0.025, offsetZ + d / 2 - 0.28);
    scene.add(led);
  }

  addCantileverSlab(16.6, 7.6, 0.36, 0.0, 0.0);
  addCantileverSlab(15.2, 6.8, 3.65, -0.9, -0.2);
  addCantileverSlab(13.8, 6.2, 6.95, 0.85, -0.4);
  addCantileverSlab(14.8, 6.8, 10.1, 0.6, -0.4);

  // Back travertine wall + vertical fluted walnut accent wings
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

  // Subtle low-saturation stained glass accents
  [
    [-7.8, 8.5, -1.6, 0],
    [7.4, 5.3, -1.4, 1],
    [-7.7, 2.1, 1.4, 2]
  ].forEach(([gx, gy, gz, mi]) => {
    const sg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.7, 1.25), stainedMats[mi]);
    sg.position.set(gx, gy, gz);
    scene.add(sg);
  });

  // Floor-to-ceiling reflective glass bays with ultra-slim matte-black frames
  function addGlassBay(x, y, z, w, h) {
    const glass = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.08), matGlass);
    glass.position.set(x, y, z);
    scene.add(glass);
    [
      [w, 0.08, 0.14, 0, h / 2],
      [w, 0.08, 0.14, 0, -h / 2],
      [0.08, h, 0.14, -w / 2, 0],
      [0.08, h, 0.14, w / 2, 0]
    ].forEach(([pw, ph, pd, ox, oy]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(pw, ph, pd), matMatteSteel);
      m.position.set(x + ox, y + oy, z);
      scene.add(m);
    });
  }
  addGlassBay(2.2, 2.0, 3.65, 4.4, 2.95);
  addGlassBay(-2.4, 5.3, 3.05, 4.2, 2.95);
  addGlassBay(2.6, 8.55, 2.55, 4.8, 2.8);

  // Glass terrace railing
  const rail1 = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.9, 0.06), matGlass);
  rail1.position.set(4.6, 4.45, 3.05);
  scene.add(rail1);
  const railCap1 = new THREE.Mesh(new THREE.BoxGeometry(4.25, 0.06, 0.1), matBronze);
  railCap1.position.set(4.6, 4.92, 3.05);
  scene.add(railCap1);

  // Floating Curved Sculptural Staircase (Bronze Gaudí Handrail)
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
    const tread = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 0.42), matWalnutSolid);
    tread.position.set(p.x - 0.18, p.y - 0.25, p.z);
    tread.rotation.y = Math.sin(i * 0.32) * 0.38;
    tread.castShadow = true;
    tread.receiveShadow = true;
    scene.add(tread);
  }

  // ── 9 Knowledge Zones: Rich Minimalist Furniture Silhouettes + Floating Crystal Beacons ──
  const ZONES = [
    { id: "ai-lab", pos: [-3.8, 7.36, -0.5], color: "#7cc8e8", hasScreen: true, hasSofa: false },
    { id: "articulation", pos: [0.4, 7.36, -0.8], color: "#d8b882", hasScreen: false, hasSofa: true },
    { id: "philosophy", pos: [4.2, 7.36, -0.5], color: "#c98b5b", hasScreen: false, hasSofa: true },
    { id: "trading", pos: [-4.6, 4.06, -0.4], color: "#6ec49c", hasScreen: true, hasSofa: false },
    { id: "tax", pos: [-0.4, 4.06, -0.7], color: "#8ba6c4", hasScreen: true, hasSofa: false },
    { id: "wealth", pos: [3.8, 4.06, -0.4], color: "#d8b882", hasScreen: false, hasSofa: true },
    { id: "career-brand", pos: [-4.8, 0.76, -0.3], color: "#c9966b", hasScreen: true, hasSofa: false },
    { id: "australia", pos: [-0.2, 0.76, -0.5], color: "#9eb38c", hasScreen: false, hasSofa: true },
    { id: "travel-life", pos: [4.0, 0.76, -0.3], color: "#b56e57", hasScreen: false, hasSofa: true }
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

    // Dark woven rug
    const rug = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.03, 2.2), matRug);
    rug.position.set(0, 0.02, -0.1);
    rug.receiveShadow = true;
    g.add(rug);

    // Tall dark walnut bookcase along back wall
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.2, 0.32), matWalnutSolid);
    shelf.position.set(0, 1.1, -1.9);
    shelf.castShadow = true;
    g.add(shelf);
    for (let s = 0; s < 3; s++) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.04, 0.06), matLedStrip);
      strip.position.set(0, 0.65 + s * 0.62, -1.74);
      g.add(strip);
    }

    // Long minimalist desk + matte-black steel legs
    const desk = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.09, 0.88), matWalnutSolid);
    desk.position.set(0, 0.72, -0.75);
    desk.castShadow = true;
    desk.receiveShadow = true;
    g.add(desk);
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 0.76), matMatteSteel);
    legL.position.set(-0.92, 0.36, -0.75);
    const legR = legL.clone();
    legR.position.x = 0.92;
    g.add(legL, legR);

    // Glowing monitor or curved brass pendant lamp
    if (z.hasScreen) {
      const scr = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.48, 0.05), matScreen);
      scr.position.set(0, 1.06, -0.92);
      g.add(scr);
    } else {
      const pendant = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.04, 8, 20), matBronze);
      pendant.rotation.x = Math.PI / 2;
      pendant.position.set(0, 2.25, -0.2);
      g.add(pendant);
    }

    // L-shaped fabric sofa silhouette in lounge zones
    if (z.hasSofa) {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.28, 0.68), matSofa);
      seat.position.set(-0.2, 0.22, 0.45);
      seat.castShadow = true;
      const back = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.44, 0.16), matSofa);
      back.position.set(-0.2, 0.48, 0.72);
      g.add(seat, back);
    }

    // Sleek floating crystal beacon
    const beaconGroup = new THREE.Group();
    beaconGroup.position.set(0.65, 1.38, 0.3);
    const crystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.2, 0),
      new THREE.MeshPhysicalMaterial({
        color: z.color,
        emissive: z.color,
        emissiveIntensity: 0.7,
        roughness: 0.1,
        metalness: 0.25,
        transparent: true,
        opacity: 0.92
      })
    );
    beaconGroup.add(crystal);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.018, 8, 28),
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

    // Warm interior point light (#FFD080)
    const pl = new THREE.PointLight("#ffd080", 2.0, 9.5);
    pl.position.set(0, 2.3, 0.2);
    g.add(pl);
    roomLights.push(pl);
  });

  // ── Architectural Layered Autumn Maple Trees (No Round Cotton-Candy Balls!) ──
  const treeFoliageMats = [];
  [
    [-11.8, 0, -2.0, 1.25],
    [-10.6, 0, 3.8, 1.0],
    [11.2, 0, -1.0, 1.35],
    [11.5, 0, 4.4, 0.92],
    [-7.5, 0, 7.0, 0.85]
  ].forEach(([tx, ty, tz, s]) => {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08 * s, 0.19 * s, 2.8 * s, 8), matWalnutSolid);
    trunk.position.set(tx, ty + 1.4 * s, tz);
    trunk.castShadow = true;
    scene.add(trunk);

    // Branching secondary limbs
    [-1, 1].forEach((side) => {
      const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.04 * s, 0.08 * s, 1.1 * s, 6), matWalnutSolid);
      limb.position.set(tx + side * 0.35 * s, ty + 2.2 * s, tz);
      limb.rotation.z = side * -0.58;
      scene.add(limb);
    });

    const crownMat = new THREE.MeshStandardMaterial({ color: "#7a3529", roughness: 0.9, flatShading: true });
    // Layered irregular flattened foliage planes (sculptural Japanese maple look)
    [
      [0, 3.5, 0, 1.35, 0.72],
      [-0.75, 2.85, 0.35, 1.05, 0.56],
      [0.8, 2.95, -0.3, 1.08, 0.58],
      [0.15, 2.55, 0.65, 0.95, 0.5]
    ].forEach(([ox, oy, oz, r, h]) => {
      const layer = new THREE.Mesh(new THREE.ConeGeometry(r * s, h * s, 7), crownMat);
      layer.position.set(tx + ox * s, ty + oy * s, tz + oz * s);
      layer.rotation.y = Math.random() * Math.PI;
      layer.castShadow = true;
      scene.add(layer);
    });
    treeFoliageMats.push(crownMat);
  });

  // ── GLTFLoader Ready Hook for Real Low-Poly Dogs (No Primitive Sausage Dogs!) ──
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
      () => {
        // Gracefully skip if ./models/*.glb has not been provided yet
      }
    );
  });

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

  // ── Day / Dusk / Night Themes ──
  const THEME_CONFIG = {
    day: {
      top: "#557fa8", mid: "#9cb5cb", bottom: "#dfd4c4", fog: "#c9cbc9",
      hemiInt: 0.62, dirCol: "#fff0d6", dirInt: 2.0,
      roomLight: 0.45, bollard: 0.0, led: 0.45, stars: 0.0, exposure: 1.08
    },
    dusk: {
      top: "#262f4d", mid: "#70535b", bottom: "#d4905c", fog: "#473b44",
      hemiInt: 0.38, dirCol: "#ffbe7d", dirInt: 1.35,
      roomLight: 2.2, bollard: 1.4, led: 1.7, stars: 0.32, exposure: 1.06
    },
    night: {
      top: "#0e1526", mid: "#1b243d", bottom: "#2e2c3a", fog: "#161d2e",
      hemiInt: 0.18, dirCol: "#6d88b5", dirInt: 0.42,
      roomLight: 3.4, bollard: 2.4, led: 2.3, stars: 1.0, exposure: 1.04
    }
  };
  let currentTheme = THEME_CONFIG.dusk;

  function setTheme(mode) {
    currentTheme = THEME_CONFIG[mode] || THEME_CONFIG.dusk;
  }

  const SEASON_COLORS = {
    spring: { lawn: "#586e46", tree: ["#b0848c", "#6f8556", "#a37b86", "#647a4d", "#7b8f62"] },
    summer: { lawn: "#3f5432", tree: ["#394f2d", "#455c35", "#334729", "#4b633a", "#3d5430"] },
    autumn: { lawn: "#4b5a3b", tree: ["#6e2c26", "#9e4c2a", "#a67c46", "#804029", "#5c613b"] },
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
        const d = loadedDogs.find((x) => x.key === data.dogKey);
        if (d) d.jumpVel = 0.13;
        if (onSelectDog) onSelectDog(data.dogKey);
      }
    }
  });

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
        g.scale.setScalar(hit && ids && ids.length > 0 ? 1.06 : 1.0);
      });
    }
  };
}
