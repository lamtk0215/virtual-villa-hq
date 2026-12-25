/* =========================================================
   Second Brain Virtual Villa HQ — Gaudí Organic 3D Scene
   Three.js + OrbitControls | Trencadís Mosaic | 4 Seasons x Day/Night
   ========================================================= */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export function createVilla3D(container, callbacks = {}) {
  const { onSelectRoom, onSelectDog } = callbacks;

  // ── Scene, Camera, Renderer ──
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#9bc8eb");
  scene.fog = new THREE.FogExp2("#cfe6f7", 0.012);

  const width = Math.max(container.clientWidth, 320);
  const height = Math.max(container.clientHeight, 380);

  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 180);
  camera.position.set(16, 13.5, 22);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  container.innerHTML = "";
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.maxPolarAngle = Math.PI * 0.47;
  controls.minPolarAngle = 0.15;
  controls.minDistance = 7;
  controls.maxDistance = 42;
  controls.target.set(0, 4.2, 0);
  controls.update();

  // ── Procedural Trencadís Mosaic CanvasTexture ──
  function makeTrencadisTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#f2eadb"; // warm grout
    ctx.fillRect(0, 0, 256, 256);
    const palette = ["#2a9d8f", "#48a97a", "#e9c46a", "#e76f51", "#f7f1e3", "#58a9c4", "#f4a261"];
    for (let i = 0; i < 240; i++) {
      const cx = Math.random() * 256;
      const cy = Math.random() * 256;
      const r = 6 + Math.random() * 14;
      const sides = 3 + Math.floor(Math.random() * 4);
      ctx.beginPath();
      for (let s = 0; s < sides; s++) {
        const a = (s / sides) * Math.PI * 2 + Math.random() * 0.5;
        const rr = r * (0.7 + Math.random() * 0.5);
        const x = cx + Math.cos(a) * rr;
        const y = cy + Math.sin(a) * rr;
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = palette[Math.floor(Math.random() * palette.length)];
      ctx.fill();
      ctx.strokeStyle = "rgba(248,242,230,0.85)";
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const mosaicTex = makeTrencadisTexture();

  // ── Materials ──
  const matSandstone = new THREE.MeshStandardMaterial({ color: "#f1e7d5", roughness: 0.78, metalness: 0.04 });
  const matMosaic = new THREE.MeshStandardMaterial({ map: mosaicTex, roughness: 0.28, metalness: 0.14 });
  const matWalnut = new THREE.MeshStandardMaterial({ color: "#6c4832", roughness: 0.62, metalness: 0.06 });
  const matWarmWood = new THREE.MeshStandardMaterial({ color: "#b6875e", roughness: 0.65, metalness: 0.04 });
  const matBrass = new THREE.MeshStandardMaterial({ color: "#d4a657", roughness: 0.32, metalness: 0.72 });
  const matLawn = new THREE.MeshStandardMaterial({ color: "#7ba05b", roughness: 0.92, metalness: 0.0 });
  const matGlass = new THREE.MeshPhysicalMaterial({
    color: "#bfe4f2",
    roughness: 0.12,
    metalness: 0.05,
    transparent: true,
    opacity: 0.38
  });

  const stainedGlassMats = ["#5ec4b8", "#f3c766", "#ee8b66", "#83b8e8"].map(
    (col) =>
      new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.1,
        roughness: 0.25,
        transparent: true,
        opacity: 0.78
      })
  );

  // ── Lighting (Hemisphere + Soft Directional + Room PointLights) ──
  const hemiLight = new THREE.HemisphereLight("#fff7e8", "#7da8c9", 0.95);
  scene.add(hemiLight);

  const dirLight = new THREE.DirectionalLight("#fff1d6", 1.35);
  dirLight.position.set(16, 26, 14);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.width = 1024;
  dirLight.shadow.mapSize.height = 1024;
  dirLight.shadow.camera.near = 2;
  dirLight.shadow.camera.far = 65;
  const d = 18;
  dirLight.shadow.camera.left = -d;
  dirLight.shadow.camera.right = d;
  dirLight.shadow.camera.top = d;
  dirLight.shadow.camera.bottom = -d;
  dirLight.shadow.bias = -0.0005;
  scene.add(dirLight);

  // Stars & Moon (fade in at night)
  const starsGeo = new THREE.BufferGeometry();
  const starCount = 160;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    starPos[i * 3] = (Math.random() - 0.5) * 90;
    starPos[i * 3 + 1] = 14 + Math.random() * 34;
    starPos[i * 3 + 2] = -25 - Math.random() * 30;
  }
  starsGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  const starsMat = new THREE.PointsMaterial({ color: "#fff6d9", size: 0.35, transparent: true, opacity: 0 });
  const stars = new THREE.Points(starsGeo, starsMat);
  scene.add(stars);

  const moonMat = new THREE.MeshBasicMaterial({ color: "#f6efd2", transparent: true, opacity: 0 });
  const moon = new THREE.Mesh(new THREE.SphereGeometry(1.8, 24, 24), moonMat);
  moon.position.set(-18, 22, -26);
  scene.add(moon);

  // ── Ground & Organic Lawn Island ──
  const islandShape = new THREE.Shape();
  islandShape.moveTo(-14, -7);
  islandShape.bezierCurveTo(-16, 2, -13, 9, -4, 9.5);
  islandShape.bezierCurveTo(6, 10, 15, 7, 15, -2);
  islandShape.bezierCurveTo(15, -9, 6, -11, -3, -10.5);
  islandShape.bezierCurveTo(-9, -10, -13, -9, -14, -7);
  const islandGeo = new THREE.ExtrudeGeometry(islandShape, { depth: 1.4, bevelEnabled: true, bevelThickness: 0.25, bevelSize: 0.25, bevelSegments: 3 });
  islandGeo.rotateX(-Math.PI / 2);
  const island = new THREE.Mesh(islandGeo, matLawn);
  island.position.y = -1.4;
  island.receiveShadow = true;
  scene.add(island);

  // Curved Mosaic Garden Low Wall
  const wallCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-11.5, 0.35, 6.2),
    new THREE.Vector3(-5.5, 0.55, 8.2),
    new THREE.Vector3(2.5, 0.45, 8.6),
    new THREE.Vector3(9.5, 0.35, 6.5)
  ]);
  const gardenWall = new THREE.Mesh(new THREE.TubeGeometry(wallCurve, 32, 0.36, 10, false), matMosaic);
  gardenWall.castShadow = true;
  gardenWall.receiveShadow = true;
  scene.add(gardenWall);

  // Garden Path Bollards (glow at dusk/night)
  const bollardLights = [];
  [
    [-8.2, 5.8],
    [-2.8, 7.1],
    [3.5, 7.2],
    [8.2, 5.4]
  ].forEach(([bx, bz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 1.0, 10), matWalnut);
    post.position.set(bx, 0.5, bz);
    scene.add(post);
    const bulbMat = new THREE.MeshStandardMaterial({ color: "#ffe7a3", emissive: "#ffcf66", emissiveIntensity: 0.1, roughness: 0.2 });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), bulbMat);
    bulb.position.set(bx, 1.05, bz);
    scene.add(bulb);
    const pl = new THREE.PointLight("#ffd075", 0, 7);
    pl.position.set(bx, 1.2, bz);
    scene.add(pl);
    bollardLights.push({ mat: bulbMat, light: pl });
  });

  // Garden Umbrella + Lounge Chair
  const umbrellaPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.2, 8), matBrass);
  umbrellaPole.position.set(-8.6, 1.1, 3.8);
  scene.add(umbrellaPole);
  const umbrellaTop = new THREE.Mesh(new THREE.ConeGeometry(1.4, 0.55, 16), new THREE.MeshStandardMaterial({ color: "#e76f51", roughness: 0.7 }));
  umbrellaTop.position.set(-8.6, 2.25, 3.8);
  umbrellaTop.castShadow = true;
  scene.add(umbrellaTop);

  // ── Helper: Organic Wavy Floor Slab ──
  function makeWavySlab(w, d, y, tiltX = 0) {
    const s = new THREE.Shape();
    s.moveTo(-w / 2, -d / 2);
    s.bezierCurveTo(-w / 2, d / 2 * 0.4, -w * 0.35, d / 2 + 0.6, 0, d / 2 + 0.3);
    s.bezierCurveTo(w * 0.35, d / 2, w / 2 + 0.4, d / 2 * 0.5, w / 2, -d / 2);
    s.bezierCurveTo(w * 0.2, -d / 2 - 0.5, -w * 0.2, -d / 2 - 0.4, -w / 2, -d / 2);
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.42, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.16, bevelSegments: 3 });
    geo.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geo, matSandstone);
    mesh.position.set(tiltX, y, 0);
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    scene.add(mesh);

    // Trencadís wavy terrace rim along the front edge
    const rimCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-w / 2 + tiltX, y + 0.55, d / 2 - 0.2),
      new THREE.Vector3(-w * 0.18 + tiltX, y + 0.75, d / 2 + 0.45),
      new THREE.Vector3(w * 0.2 + tiltX, y + 0.6, d / 2 + 0.15),
      new THREE.Vector3(w / 2 + tiltX, y + 0.52, d / 2 - 0.3)
    ]);
    const rim = new THREE.Mesh(new THREE.TubeGeometry(rimCurve, 26, 0.14, 8, false), matMosaic);
    rim.castShadow = true;
    scene.add(rim);
  }

  // 3 Staggered Organic Levels
  makeWavySlab(15.2, 6.2, 0.0, 0.0); // 1/F
  makeWavySlab(14.4, 5.8, 3.2, -0.35); // 2/F
  makeWavySlab(13.2, 5.2, 6.4, 0.35); // 3/F

  // Curved Organic Back Wall with Catenary Arches & Stained Glass Windows
  const backWallShape = new THREE.Shape();
  backWallShape.moveTo(-7.6, 0);
  backWallShape.lineTo(-7.6, 8.8);
  backWallShape.bezierCurveTo(-5.2, 10.6, -2.5, 9.5, 0, 10.8);
  backWallShape.bezierCurveTo(2.8, 9.6, 5.2, 10.8, 7.6, 8.6);
  backWallShape.lineTo(7.6, 0);
  backWallShape.closePath();

  const backWallGeo = new THREE.ExtrudeGeometry(backWallShape, { depth: 0.6, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.14, bevelSegments: 3 });
  const backWall = new THREE.Mesh(backWallGeo, matSandstone);
  backWall.position.set(0, 0, -3.1);
  backWall.receiveShadow = true;
  backWall.castShadow = true;
  scene.add(backWall);

  // Stained Glass Arched Windows on the Back Wall
  [
    [-4.2, 8.1, 0],
    [0.1, 8.4, 1],
    [4.4, 8.0, 2],
    [-4.4, 4.9, 3],
    [0.0, 5.0, 0],
    [4.3, 4.9, 1],
    [-4.2, 1.7, 2],
    [0.0, 1.7, 3],
    [4.2, 1.7, 0]
  ].forEach(([wx, wy, mi]) => {
    const frame = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.09, 10, 20, Math.PI), matBrass);
    frame.position.set(wx, wy - 0.1, -2.4);
    scene.add(frame);
    const pane = new THREE.Mesh(new THREE.CircleGeometry(0.92, 20, 0, Math.PI), stainedGlassMats[mi]);
    pane.position.set(wx, wy - 0.1, -2.42);
    scene.add(pane);
  });

  // ── Arborescent Branching Pillars ──
  function addBranchColumn(x, yBase, height, lean) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x, yBase, 1.8),
      new THREE.Vector3(x + lean * 0.4, yBase + height * 0.5, 1.7),
      new THREE.Vector3(x + lean, yBase + height, 1.6)
    ]);
    const col = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.18, 10, false), matSandstone);
    col.castShadow = true;
    scene.add(col);
    // Small upper Y-branch
    const bCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x + lean * 0.6, yBase + height * 0.68, 1.7),
      new THREE.Vector3(x + lean * 0.6 - 0.45, yBase + height, 1.4)
    ]);
    const branch = new THREE.Mesh(new THREE.TubeGeometry(bCurve, 8, 0.11, 8, false), matSandstone);
    scene.add(branch);
  }
  addBranchColumn(-6.5, 0.3, 3.0, 0.25);
  addBranchColumn(-2.2, 0.3, 3.0, -0.18);
  addBranchColumn(2.2, 0.3, 3.0, 0.22);
  addBranchColumn(-6.0, 3.5, 3.0, -0.2);
  addBranchColumn(-1.8, 3.5, 3.0, 0.2);
  addBranchColumn(2.6, 3.5, 3.0, -0.15);

  // ── Gaudí Dragon-Spine Undulating Roof & Chimneys ──
  const roofCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-7.6, 9.2, -2.5),
    new THREE.Vector3(-3.8, 10.7, -1.9),
    new THREE.Vector3(0.0, 11.4, -2.1),
    new THREE.Vector3(4.0, 10.6, -1.8),
    new THREE.Vector3(7.6, 9.0, -2.4)
  ]);
  const roofSpine = new THREE.Mesh(new THREE.TubeGeometry(roofCurve, 40, 0.65, 12, false), matMosaic);
  roofSpine.castShadow = true;
  scene.add(roofSpine);

  // Rounded Organic Chimneys
  [
    [-3.2, 11.0, -2.4],
    [3.1, 10.8, -2.2]
  ].forEach(([cx, cy, cz]) => {
    const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.46, 1.5, 12), matMosaic);
    ch.position.set(cx, cy, cz);
    ch.castShadow = true;
    scene.add(ch);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.4, 14, 14), matSandstone);
    cap.position.set(cx, cy + 0.8, cz);
    scene.add(cap);
  });

  // Fairy Lights along the front eave
  const fairyMats = [];
  const fairyColors = ["#ffd166", "#06d6a0", "#ef476f", "#6ec1e4", "#f4a261"];
  for (let i = 0; i < 14; i++) {
    const t = i / 13;
    const x = -6.8 + t * 13.6;
    const y = 9.4 + Math.sin(t * Math.PI * 2) * 0.35;
    const col = fairyColors[i % fairyColors.length];
    const m = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.15 });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), m);
    bulb.position.set(x, y, 2.3);
    scene.add(bulb);
    fairyMats.push(m);
  }

  // ── Flowing Curved Wave/Spiral Staircase (1/F → 2/F → 3/F) ──
  const stairCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(6.6, 0.45, 2.2),
    new THREE.Vector3(7.4, 1.8, 0.4),
    new THREE.Vector3(6.4, 3.55, -1.2),
    new THREE.Vector3(7.3, 5.1, 0.8),
    new THREE.Vector3(6.1, 6.75, 1.8)
  ]);
  const stairRail = new THREE.Mesh(new THREE.TubeGeometry(stairCurve, 44, 0.14, 8, false), matMosaic);
  stairRail.castShadow = true;
  scene.add(stairRail);

  for (let i = 0; i <= 18; i++) {
    const p = stairCurve.getPoint(i / 18);
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 0.46), matWarmWood);
    step.position.set(p.x - 0.15, p.y - 0.28, p.z);
    step.rotation.y = Math.sin(i * 0.35) * 0.4;
    step.castShadow = true;
    step.receiveShadow = true;
    scene.add(step);
  }

  // ── 9 Organic Rooms: Furniture, Room PointLights & 3D Specialist Figurines ──
  const ROOM_LAYOUT = [
    { id: "ai-lab", pos: [-4.2, 6.85, -0.4], color: "#5ec8ff", bodyColor: "#f0f4f8", label: "小智機械人" },
    { id: "articulation", pos: [0.2, 6.85, -0.5], color: "#c99b6a", bodyColor: "#9a7d5e", label: "博士貓頭鷹" },
    { id: "philosophy", pos: [4.2, 6.85, -0.4], color: "#e58d4e", bodyColor: "#df8547", label: "禪意小狐狸" },
    { id: "trading", pos: [-4.5, 3.65, -0.3], color: "#4ed192", bodyColor: "#9c6e4e", label: "交易員小熊" },
    { id: "tax", pos: [-0.2, 3.65, -0.4], color: "#7aa0c4", bodyColor: "#d8dfe6", label: "軍師貓咪" },
    { id: "wealth", pos: [4.1, 3.65, -0.3], color: "#e9c46a", bodyColor: "#2f3b4d", label: "管家企鵝" },
    { id: "career-brand", pos: [-4.4, 0.45, -0.2], color: "#e4a35d", bodyColor: "#d9944e", label: "經紀人柴犬" },
    { id: "australia", pos: [0.0, 0.45, -0.3], color: "#c99668", bodyColor: "#c68854", label: "墨爾本袋鼠" },
    { id: "travel-life", pos: [4.1, 0.45, -0.2], color: "#d46a4a", bodyColor: "#cc6641", label: "探險家小熊貓" }
  ];

  const interactiveMeshes = [];
  const roomLights = [];
  const screenMats = [];
  const specialists = [];
  const roomGroups = new Map();

  ROOM_LAYOUT.forEach((rm) => {
    const g = new THREE.Group();
    g.position.set(rm.pos[0], rm.pos[1], rm.pos[2]);
    scene.add(g);
    roomGroups.set(rm.id, g);

    // Desk / Low table
    const desk = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.14, 0.9), matWalnut);
    desk.position.set(0, 0.65, -0.7);
    desk.castShadow = true;
    desk.receiveShadow = true;
    g.add(desk);

    // Screen or Warm Lamp
    if (rm.id === "ai-lab" || rm.id === "trading") {
      const scrMat = new THREE.MeshStandardMaterial({
        color: "#6ecff6",
        emissive: rm.id === "ai-lab" ? "#4cc9f0" : "#3bd18b",
        emissiveIntensity: 0.35,
        roughness: 0.2
      });
      const scr = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.55, 0.08), scrMat);
      scr.position.set(0, 1.08, -0.82);
      g.add(scr);
      screenMats.push(scrMat);
    } else {
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.26, 12), matBrass);
      lamp.position.set(0.6, 0.85, -0.7);
      g.add(lamp);
    }

    // 3D Specialist Figurine
    const fig = new THREE.Group();
    fig.position.set(0, 0, 0.2);
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.42, 8, 16), new THREE.MeshStandardMaterial({ color: rm.bodyColor, roughness: 0.55 }));
    body.position.y = 0.54;
    body.castShadow = true;
    fig.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 18, 18), new THREE.MeshStandardMaterial({ color: rm.bodyColor, roughness: 0.5 }));
    head.position.y = 1.06;
    head.castShadow = true;
    fig.add(head);
    const accentBadge = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), new THREE.MeshStandardMaterial({ color: rm.color, emissive: rm.color, emissiveIntensity: 0.25 }));
    accentBadge.position.set(0, 0.62, 0.32);
    fig.add(accentBadge);
    // Cute eyes
    const eyeMat = new THREE.MeshBasicMaterial({ color: "#2b2623" });
    [-0.12, 0.12].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), eyeMat);
      eye.position.set(ex, 1.08, 0.3);
      fig.add(eye);
    });
    g.add(fig);
    specialists.push({ group: fig, phase: Math.random() * Math.PI * 2 });

    // Hitbox for smooth clicking
    const hit = new THREE.Mesh(new THREE.BoxGeometry(2.9, 2.5, 2.4), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.set(0, 1.1, 0);
    hit.userData = { type: "room", roomId: rm.id };
    g.add(hit);
    interactiveMeshes.push(hit);

    // Interior Warm PointLight (illuminates brightly at Dusk/Night)
    const pl = new THREE.PointLight("#ffd89b", 0, 7.5);
    pl.position.set(0, 2.1, 0.4);
    g.add(pl);
    roomLights.push(pl);
  });

  // ── Seasonal Foliage Trees ──
  const treeFoliageMats = [];
  const treePositions = [
    [-11.2, 0, -2.5, 1.3],
    [-10.8, 0, 2.6, 1.0],
    [10.8, 0, -1.5, 1.35],
    [11.4, 0, 3.2, 0.95],
    [-6.2, 0, 6.2, 0.85]
  ];
  treePositions.forEach(([tx, ty, tz, s]) => {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * s, 0.28 * s, 2.2 * s, 10), matWalnut);
    trunk.position.set(tx, ty + 1.1 * s, tz);
    trunk.castShadow = true;
    scene.add(trunk);
    const crownMat = new THREE.MeshStandardMaterial({ color: "#b5653a", roughness: 0.82 });
    const crown = new THREE.Mesh(new THREE.SphereGeometry(1.35 * s, 16, 16), crownMat);
    crown.position.set(tx, ty + 2.7 * s, tz);
    crown.castShadow = true;
    scene.add(crown);
    treeFoliageMats.push(crownMat);
  });

  // ── 2 Free-Roaming 3D Dogs (Husky & Golden Retriever) ──
  function makeDog(key, coatHex, earHex, eyeHex) {
    const g = new THREE.Group();
    const coat = new THREE.MeshStandardMaterial({ color: coatHex, roughness: 0.72 });
    const earM = new THREE.MeshStandardMaterial({ color: earHex, roughness: 0.7 });
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.56, 8, 12), coat);
    torso.rotation.x = Math.PI / 2;
    torso.position.y = 0.42;
    torso.castShadow = true;
    g.add(torso);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 14), coat);
    head.position.set(0, 0.62, 0.44);
    head.castShadow = true;
    g.add(head);

    [-0.14, 0.14].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 8), earM);
      ear.position.set(ex, 0.88, 0.42);
      if (key === "golden") ear.rotation.z = ex < 0 ? 2.4 : -2.4;
      g.add(ear);
    });

    const eyeM = new THREE.MeshBasicMaterial({ color: eyeHex });
    [-0.09, 0.09].forEach((ex) => {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), eyeM);
      e.position.set(ex, 0.66, 0.68);
      g.add(e);
    });

    const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.28, 6, 8), earM);
    tail.position.set(0, 0.56, -0.45);
    tail.rotation.x = -0.7;
    g.add(tail);

    const hit = new THREE.Mesh(new THREE.SphereGeometry(0.7, 10, 10), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.y = 0.5;
    hit.userData = { type: "dog", dogKey: key };
    g.add(hit);
    interactiveMeshes.push(hit);

    scene.add(g);
    return { group: g, tail, key, t: key === "husky" ? 0.1 : 0.55, speed: key === "husky" ? 0.032 : 0.024, jumpVel: 0, jumpY: 0 };
  }

  const dogPath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-6.2, 0.05, 5.2),
    new THREE.Vector3(0.5, 0.05, 5.8),
    new THREE.Vector3(6.4, 0.45, 2.2),
    new THREE.Vector3(7.2, 1.8, 0.4),
    new THREE.Vector3(6.2, 3.6, -1.2),
    new THREE.Vector3(0.0, 3.65, 1.6),
    new THREE.Vector3(-4.2, 3.65, 1.5),
    new THREE.Vector3(5.6, 6.75, 1.6),
    new THREE.Vector3(-3.6, 6.85, 1.2),
    new THREE.Vector3(4.5, 0.5, 3.2)
  ], true);

  const dogs = [
    makeDog("husky", "#e8eef2", "#5c6b78", "#5cc8ff"),
    makeDog("golden", "#e6b467", "#cf9444", "#3b2811")
  ];

  // ── Camera Presets (Smooth Lerp) ──
  const CAMERA_PRESETS = {
    all: { pos: [16, 13.5, 22], target: [0, 4.2, 0] },
    "3/F": { pos: [0.5, 10.5, 13.5], target: [0, 7.6, -0.5] },
    "2/F": { pos: [-1.5, 6.4, 13.5], target: [0, 4.4, -0.5] },
    "1/F": { pos: [1.5, 3.2, 13.5], target: [0, 1.4, -0.5] },
    garden: { pos: [-4, 5.2, 15.5], target: [0, 0.6, 5.5] }
  };
  let targetCamPos = null;
  let targetLookAt = null;

  function focusCamera(presetKey) {
    const p = CAMERA_PRESETS[presetKey] || CAMERA_PRESETS.all;
    targetCamPos = new THREE.Vector3(...p.pos);
    targetLookAt = new THREE.Vector3(...p.target);
  }

  // ── Theme (Day / Dusk / Night) & 4 Seasons Lerp Targets ──
  const THEME_CONFIG = {
    day: {
      bg: "#9bc8eb", fog: "#cfe6f7",
      hemiInt: 1.0, dirCol: "#fff2d9", dirInt: 1.4,
      roomLight: 0.0, bollard: 0.0, fairy: 0.15, stained: 0.12, screen: 0.35, stars: 0.0
    },
    dusk: {
      bg: "#c78580", fog: "#d99f86",
      hemiInt: 0.62, dirCol: "#ffad6e", dirInt: 0.95,
      roomLight: 1.3, bollard: 1.1, fairy: 0.9, stained: 0.55, screen: 0.85, stars: 0.25
    },
    night: {
      bg: "#121a30", fog: "#16223c",
      hemiInt: 0.28, dirCol: "#7da2d4", dirInt: 0.32,
      roomLight: 2.6, bollard: 2.2, fairy: 1.6, stained: 1.1, screen: 1.35, stars: 1.0
    }
  };
  let currentTheme = THEME_CONFIG.day;

  function setTheme(mode) {
    currentTheme = THEME_CONFIG[mode] || THEME_CONFIG.day;
  }

  const SEASON_COLORS = {
    spring: { lawn: "#88b86a", tree: ["#f2a6b3", "#88b86a", "#e8b4c4", "#7da65d", "#96c478"] },
    summer: { lawn: "#618c44", tree: ["#4a7838", "#5b8e42", "#436e32", "#639448", "#52823a"] },
    autumn: { lawn: "#7ba05b", tree: ["#b55239", "#d4883e", "#9e3f2d", "#c97b3a", "#7f8746"] },
    winter: { lawn: "#cfd9db", tree: ["#dce4e6", "#c6d3d6", "#d4dde0", "#e6ecee", "#b9c8cc"] }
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
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 7) return; // ignore drags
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

  // ── Resize ──
  function handleResize() {
    const w = Math.max(container.clientWidth, 300);
    const h = Math.max(container.clientHeight, 360);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener("resize", handleResize);

  // ── Animation Loop ──
  const clock = new THREE.Clock();
  const bgTarget = new THREE.Color();
  const fogTarget = new THREE.Color();
  const dirColTarget = new THREE.Color();

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;

    // Smooth Theme Lerp
    bgTarget.set(currentTheme.bg);
    fogTarget.set(currentTheme.fog);
    dirColTarget.set(currentTheme.dirCol);
    scene.background.lerp(bgTarget, 0.04);
    scene.fog.color.lerp(fogTarget, 0.04);
    dirLight.color.lerp(dirColTarget, 0.04);
    hemiLight.intensity += (currentTheme.hemiInt - hemiLight.intensity) * 0.05;
    dirLight.intensity += (currentTheme.dirInt - dirLight.intensity) * 0.05;
    starsMat.opacity += (currentTheme.stars - starsMat.opacity) * 0.05;
    moonMat.opacity += (currentTheme.stars - moonMat.opacity) * 0.05;

    roomLights.forEach((pl) => { pl.intensity += (currentTheme.roomLight - pl.intensity) * 0.06; });
    bollardLights.forEach((b) => {
      b.light.intensity += (currentTheme.bollard - b.light.intensity) * 0.06;
      b.mat.emissiveIntensity += ((currentTheme.bollard > 0.2 ? 1.5 : 0.1) - b.mat.emissiveIntensity) * 0.06;
    });
    fairyMats.forEach((m) => { m.emissiveIntensity += (currentTheme.fairy - m.emissiveIntensity) * 0.06; });
    stainedGlassMats.forEach((m) => { m.emissiveIntensity += (currentTheme.stained - m.emissiveIntensity) * 0.06; });
    screenMats.forEach((m) => { m.emissiveIntensity += (currentTheme.screen - m.emissiveIntensity) * 0.06; });

    // Specialists idle breathing
    specialists.forEach((sp) => {
      sp.group.position.y = Math.sin(elapsed * 2.4 + sp.phase) * 0.06;
    });

    // Dogs running smoothly across garden, 1/F, curved stairs, 2/F, 3/F
    dogs.forEach((d) => {
      d.t = (d.t + dt * d.speed) % 1;
      const pos = dogPath.getPointAt(d.t);
      const next = dogPath.getPointAt((d.t + 0.01) % 1);
      d.jumpY += d.jumpVel;
      if (d.jumpY > 0) d.jumpVel -= 0.012;
      else { d.jumpY = 0; d.jumpVel = 0; }
      const bob = Math.abs(Math.sin(elapsed * 9)) * 0.09;
      d.group.position.set(pos.x, pos.y + bob + d.jumpY, pos.z);
      d.group.lookAt(next.x, next.y + bob + d.jumpY, next.z);
      d.tail.rotation.y = Math.sin(elapsed * 12) * 0.55;
    });

    // Smooth camera preset lerp
    if (targetCamPos && targetLookAt) {
      camera.position.lerp(targetCamPos, 0.08);
      controls.target.lerp(targetLookAt, 0.08);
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
      roomGroups.forEach((g, id) => {
        const hit = !ids || ids.length === 0 || ids.includes(id);
        g.scale.setScalar(hit && ids && ids.length > 0 ? 1.08 : 1.0);
      });
    }
  };
}
