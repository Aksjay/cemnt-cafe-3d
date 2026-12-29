/* ==========================================================================
   CEMNT 3D — Interactive Three.js Architectural Scenes (r188)
   1. Interactive 3D Cobalt Spiral Staircase  (index.html)
   2. Interactive 3D Drink Viewer             (menu.html)
   3. 3D Brutalist Concrete Monolith          (about.html)

   Built with lightweight procedural geometry + IntersectionObserver pausing
   so mobile phones stay cool, smooth, and fast ($0/month static hosting).
   ========================================================================== */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const COBALT = 0x0049af;
const COBALT_LIGHT = 0x1d5fd6;
const PLASTER_BG = 0xeae6de;
const CEMENT_COLOR = 0xd6d1c6;
const CHARCOAL = 0x1b1b1d;

const REDUCED_MOTION = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --------------------------------------------------------------------------
   Shared Utilities: Procedural Board-Formed Concrete Textures
   -------------------------------------------------------------------------- */
function createConcreteTextures({ panels = true, size = 512, warmth = 0 } = {}) {
  const cMap = document.createElement('canvas');
  cMap.width = cMap.height = size;
  const ctx = cMap.getContext('2d');

  const cBump = document.createElement('canvas');
  cBump.width = cBump.height = size;
  const bCtx = cBump.getContext('2d');

  // Base light architectural concrete
  ctx.fillStyle = `rgb(${214 + warmth}, ${210 + warmth}, ${201})`;
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = 'rgb(128,128,128)';
  bCtx.fillRect(0, 0, size, size);

  // Mottled mineral noise patches
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 420; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 10 + rand() * 48;
    const delta = (rand() - 0.5) * 28;
    const v = Math.max(150, Math.min(238, 210 + delta));
    ctx.fillStyle = `rgba(${v + warmth}, ${v - 2 + warmth}, ${v - 8}, 0.14)`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    const bv = Math.max(70, Math.min(185, 128 + delta * 1.1));
    bCtx.fillStyle = `rgba(${bv},${bv},${bv},0.16)`;
    bCtx.beginPath();
    bCtx.arc(x, y, r * 0.85, 0, Math.PI * 2);
    bCtx.fill();
  }

  // Fine aggregate speckles & air pores
  for (let i = 0; i < 2400; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const s = rand() < 0.88 ? 1 : 2.1;
    const dark = rand() < 0.65;
    ctx.fillStyle = dark ? 'rgba(90,92,98,0.12)' : 'rgba(255,255,255,0.18)';
    ctx.fillRect(x, y, s, s);
    bCtx.fillStyle = dark ? 'rgba(65,65,65,0.28)' : 'rgba(185,185,185,0.22)';
    bCtx.fillRect(x, y, s, s);
  }

  // Subtle architectural formwork seams + tie-rod dimples
  if (panels) {
    ctx.strokeStyle = 'rgba(120,118,112,0.24)';
    ctx.lineWidth = 2;
    bCtx.strokeStyle = 'rgba(70,70,70,0.45)';
    bCtx.lineWidth = 2.5;
    for (let y = size / 4; y < size; y += size / 4) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(size, y); ctx.stroke();
      bCtx.beginPath(); bCtx.moveTo(0, y); bCtx.lineTo(size, y); bCtx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(size / 2, 0); ctx.lineTo(size / 2, size); ctx.stroke();
    bCtx.beginPath(); bCtx.moveTo(size / 2, 0); bCtx.lineTo(size / 2, size); bCtx.stroke();

    for (const x of [size * 0.14, size * 0.36, size * 0.64, size * 0.86]) {
      for (const y of [size * 0.125, size * 0.375, size * 0.625, size * 0.875]) {
        ctx.fillStyle = 'rgba(92,92,96,0.34)';
        ctx.beginPath(); ctx.arc(x, y, 4.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.beginPath(); ctx.arc(x - 1, y - 1, 1.4, 0, Math.PI * 2); ctx.fill();
        bCtx.fillStyle = 'rgba(30,30,30,0.65)';
        bCtx.beginPath(); bCtx.arc(x, y, 4.5, 0, Math.PI * 2); bCtx.fill();
      }
    }
  }

  const map = new THREE.CanvasTexture(cMap);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(cBump);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap };
}

function createRenderer(container, { alpha = false } = {}) {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(container.clientWidth || 640, container.clientHeight || 480);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  if (alpha) renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);
  return renderer;
}

function makeRoomEnv(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  return env;
}

function bindLifecycle(container, renderer, camera, onFrame, { onResize } = {}) {
  let visible = true;
  let running = false;
  const timer = new THREE.Timer();
  timer.connect(document);

  function frame() {
    timer.update();
    const dt = Math.min(timer.getDelta(), 0.05);
    const elapsed = timer.getElapsed();
    onFrame(dt, elapsed);
  }

  function start() {
    if (running) return;
    running = true;
    renderer.setAnimationLoop(frame);
  }

  function stop() {
    if (!running) return;
    running = false;
    renderer.setAnimationLoop(null);
  }

  // Only render while visible on screen (huge mobile battery & FPS win)
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      visible = entries.some(e => e.isIntersecting);
      if (visible) start();
      else stop();
    }, { rootMargin: '120px 0px' });
    io.observe(container);
  } else {
    start();
  }

  const ro = new ResizeObserver(() => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    if (onResize) onResize(w, h);
    if (!running) frame();
  });
  ro.observe(container);

  // Render at least one immediate crisp frame
  frame();

  return { stop, start };
}

function showFallback(container) {
  container.classList.add('stage3d--fallback');
}

/* --------------------------------------------------------------------------
   SCENE 1 — INTERACTIVE 3D COBALT SPIRAL STAIRCASE (index.html)
   -------------------------------------------------------------------------- */
function initStaircaseScene(container) {
  let renderer;
  try {
    renderer = createRenderer(container);
  } catch {
    return showFallback(container);
  }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(PLASTER_BG);
  scene.fog = new THREE.Fog(PLASTER_BG, 14, 30);
  scene.environment = makeRoomEnv(renderer);
  scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(
    36,
    (container.clientWidth || 640) / (container.clientHeight || 480),
    0.1,
    100
  );
  camera.position.set(9.2, 5.5, 10.6);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enableZoom = false; // Keeps page scrolling effortless on phones
  controls.enablePan = false;
  controls.minPolarAngle = Math.PI * 0.18;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.target.set(0, 2.55, 0);
  controls.update();

  // Architectural studio sunlight
  const hemi = new THREE.HemisphereLight(0xf8f9ff, 0xcac3b6, 0.72);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff5e4, 2.65);
  sun.position.set(7, 12, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 28;
  sun.shadow.camera.left = -6.5;
  sun.shadow.camera.right = 6.5;
  sun.shadow.camera.top = 8;
  sun.shadow.camera.bottom = -4;
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  const rim = new THREE.DirectionalLight(0x7fb2ff, 0.8);
  rim.position.set(-7, 6, -5);
  scene.add(rim);

  // Materials
  const concreteTex = createConcreteTextures({ panels: true, size: 512 });
  concreteTex.map.repeat.set(2, 2);
  concreteTex.bumpMap.repeat.set(2, 2);

  const floorTex = createConcreteTextures({ panels: false, size: 512, warmth: 4 });
  const concreteMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: concreteTex.map,
    bumpMap: concreteTex.bumpMap,
    bumpScale: 0.028,
    roughness: 0.9,
    metalness: 0.02
  });

  const floorMat = new THREE.MeshStandardMaterial({
    color: 0xf0ede6,
    map: floorTex.map,
    bumpMap: floorTex.bumpMap,
    bumpScale: 0.015,
    roughness: 0.86,
    metalness: 0.02
  });

  const cobaltSteel = new THREE.MeshStandardMaterial({
    color: COBALT,
    roughness: 0.32,
    metalness: 0.42
  });

  const cobaltDark = new THREE.MeshStandardMaterial({
    color: 0x003786,
    roughness: 0.38,
    metalness: 0.5
  });

  const espressoCounterMat = new THREE.MeshStandardMaterial({
    color: CHARCOAL,
    roughness: 0.52,
    metalness: 0.15
  });

  // Hero Staircase Group
  const stairGroup = new THREE.Group();
  scene.add(stairGroup);

  // Circular architectural concrete plinth
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(4.1, 4.25, 0.38, 64), floorMat);
  plinth.position.y = -0.19;
  plinth.receiveShadow = true;
  stairGroup.add(plinth);

  // Subtle recessed cobalt edge ring around plinth
  const plinthRing = new THREE.Mesh(new THREE.TorusGeometry(4.12, 0.028, 12, 80), cobaltSteel);
  plinthRing.rotation.x = Math.PI / 2;
  plinthRing.position.y = -0.02;
  stairGroup.add(plinthRing);

  // Shadow-receiving curved concrete gallery backdrop arc
  const wallGeo = new THREE.CylinderGeometry(4.45, 4.45, 6.2, 48, 1, true, Math.PI * 0.72, Math.PI * 0.92);
  const wallMat = concreteMat.clone();
  wallMat.side = THREE.BackSide;
  const backWall = new THREE.Mesh(wallGeo, wallMat);
  backWall.position.y = 3.0;
  backWall.receiveShadow = true;
  stairGroup.add(backWall);

  // Central cobalt steel column
  const columnH = 5.45;
  const column = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, columnH, 28), cobaltDark);
  column.position.y = columnH / 2;
  column.castShadow = true;
  column.receiveShadow = true;
  stairGroup.add(column);

  // Concrete collar base under column
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.12, 24), concreteMat);
  collar.position.y = 0.06;
  collar.receiveShadow = true;
  stairGroup.add(collar);

  // Wedge tread ExtrudeGeometry shape
  const innerR = 0.18;
  const outerR = 1.92;
  const wedgeAngle = 0.265;
  const treadShape = new THREE.Shape();
  treadShape.absarc(0, 0, outerR, -wedgeAngle * 0.52, wedgeAngle * 0.52, false);
  treadShape.absarc(0, 0, innerR, wedgeAngle * 0.52, -wedgeAngle * 0.52, true);
  treadShape.closePath();

  const treadGeo = new THREE.ExtrudeGeometry(treadShape, {
    depth: 0.065,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 2,
    curveSegments: 16
  });
  treadGeo.rotateX(-Math.PI / 2);

  const totalSteps = 26;
  const risePerStep = 0.185;
  const angleStep = 0.255;
  const startAngle = -Math.PI * 0.35;
  const handrailPts = [];
  const innerRailPts = [];

  for (let i = 0; i < totalSteps; i++) {
    const a = startAngle + i * angleStep;
    const y = 0.18 + i * risePerStep;

    const tread = new THREE.Mesh(treadGeo, cobaltSteel);
    tread.position.y = y;
    tread.rotation.y = a;
    tread.castShadow = true;
    tread.receiveShadow = true;
    stairGroup.add(tread);

    // Outer steel vertical balusters (2 per step for crisp architectural rhythm)
    const bx = Math.cos(-a) * (outerR - 0.07);
    const bz = Math.sin(-a) * (outerR - 0.07);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.02, 10), cobaltDark);
    post.position.set(bx, y + 0.55, bz);
    post.castShadow = true;
    stairGroup.add(post);

    handrailPts.push(new THREE.Vector3(bx, y + 1.06, bz));
    innerRailPts.push(new THREE.Vector3(Math.cos(-a) * 0.29, y + 1.02, Math.sin(-a) * 0.29));
  }

  // Smooth continuous outer & inner cobalt spiral handrails
  const railCurve = new THREE.CatmullRomCurve3(handrailPts);
  const railMesh = new THREE.Mesh(new THREE.TubeGeometry(railCurve, 120, 0.036, 12, false), cobaltSteel);
  railMesh.castShadow = true;
  stairGroup.add(railMesh);

  // Subtle curved outer stringer fascia ribbon along tread tips
  const stringerPts = handrailPts.map(p => new THREE.Vector3(p.x, p.y - 1.01, p.z));
  const stringerCurve = new THREE.CatmullRomCurve3(stringerPts);
  const stringer = new THREE.Mesh(new THREE.TubeGeometry(stringerCurve, 100, 0.055, 10, false), cobaltDark);
  stringer.castShadow = true;
  stairGroup.add(stringer);

  // Minimal concrete upper mezzanine slab catching the spiral top
  const topY = 0.18 + (totalSteps - 1) * risePerStep;
  const mezz = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 1.65), concreteMat);
  const topA = startAngle + (totalSteps - 1) * angleStep;
  mezz.position.set(Math.cos(-topA) * 1.6, topY - 0.04, Math.sin(-topA) * 1.6 - 0.45);
  mezz.castShadow = true;
  mezz.receiveShadow = true;
  stairGroup.add(mezz);

  // Tiny minimalist concrete espresso counter & cup silhouette for real café scale
  const barGroup = new THREE.Group();
  const bar = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.96, 0.68), concreteMat);
  bar.position.y = 0.48;
  bar.castShadow = true;
  bar.receiveShadow = true;
  barGroup.add(bar);

  const machine = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.34, 0.36), espressoCounterMat);
  machine.position.set(-0.28, 1.13, 0);
  machine.castShadow = true;
  barGroup.add(machine);

  const cup1 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.09, 16), cobaltSteel);
  cup1.position.set(0.38, 1.005, 0.08);
  barGroup.add(cup1);

  const cup2 = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.036, 0.11, 16), floorMat);
  cup2.position.set(0.56, 1.015, -0.05);
  barGroup.add(cup2);

  barGroup.position.set(-2.05, 0, 1.35);
  barGroup.rotation.y = 0.38;
  stairGroup.add(barGroup);

  // Ground shadow catcher beyond plinth
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.14 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.38;
  ground.receiveShadow = true;
  scene.add(ground);

  // Track page scroll for subtle architectural rotation
  let scrollTarget = 0;
  let scrollSmooth = 0;
  let userDragging = false;
  controls.addEventListener('start', () => { userDragging = true; });
  controls.addEventListener('end', () => { userDragging = false; });

  function updateScrollTarget() {
    const rect = container.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    const progress = (vh - rect.top) / (vh + rect.height);
    scrollTarget = Math.max(0, Math.min(1, progress));
  }
  window.addEventListener('scroll', updateScrollTarget, { passive: true });
  updateScrollTarget();

  // Reset button support
  const resetBtn = document.querySelector('[data-reset-stair]');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      camera.position.set(9.2, 5.5, 10.6);
      controls.target.set(0, 2.55, 0);
      controls.update();
    });
  }

  bindLifecycle(container, renderer, camera, (dt) => {
    scrollSmooth += (scrollTarget - scrollSmooth) * Math.min(1, dt * 4.5);
    if (!REDUCED_MOTION && !userDragging) {
      stairGroup.rotation.y += dt * 0.11;
    }
    stairGroup.rotation.x = (scrollSmooth - 0.5) * 0.06;
    controls.update();
    renderer.render(scene, camera);
  });
}

/* --------------------------------------------------------------------------
   SCENE 2 — INTERACTIVE 3D DRINK VIEWER (menu.html)
   -------------------------------------------------------------------------- */
const DRINK_PRESETS = {
  vietnamese: {
    id: 'vietnamese-iced',
    name: 'Vietnamese Phin Iced Coffee',
    price: '₹270',
    unit: '280 ml · Iced',
    tag: 'Bestseller',
    tagStyle: 'cobalt',
    notes: 'Dark Caramel · Roasted Walnut · Velvety',
    base: 'House Phin Blend · Condensed Milk',
    description: 'Slow-dripped dark roast pulled over silky condensed milk and clear ice—spin the glass to see the signature layers.',
    bottomColor: 0xf4ead6, bottomH: 0.42, bottomOp: 0.98,
    midColor: 0x3b1f0e, midH: 1.05, midOp: 0.96,
    topColor: 0x9c6236, topH: 0.16, topOp: 0.92,
    glassH: 2.35, iceCount: 5, bigCube: false, berries: false, straw: true
  },
  matcha: {
    id: 'matcha-cloud',
    name: 'Ceremonial Matcha Latte',
    price: '₹320',
    unit: '300 ml · Iced',
    tag: 'Matcha',
    tagStyle: 'olive',
    notes: 'Sweet Grass · Creamy Umami · Clean',
    base: 'First-Harvest Uji Matcha · Oat Option',
    description: 'Vibrant hand-whisked ceremonial matcha poured gently over cold milk and crowned with a velvety micro-foam layer.',
    bottomColor: 0xf5f1e6, bottomH: 0.92, bottomOp: 0.97,
    midColor: 0x5c9b38, midH: 0.56, midOp: 0.94,
    topColor: 0xfbfaf4, topH: 0.22, topOp: 0.98,
    glassH: 2.35, iceCount: 5, bigCube: false, berries: false, straw: true
  },
  strawberry: {
    id: 'strawberry-matcha',
    name: 'Strawberry Matcha Layered',
    price: '₹340',
    unit: '320 ml · Iced',
    tag: 'Seasonal',
    tagStyle: 'rust',
    notes: 'Ripe Berry · Sweet Cream · Green Tea',
    base: 'House Compote · Milk · Uji Matcha',
    description: 'Three crisp architectural layers: macerated ruby strawberry compote, chilled milk, and emerald ceremonial matcha.',
    bottomColor: 0xa81f2b, bottomH: 0.48, bottomOp: 0.97,
    midColor: 0xf7f2ea, midH: 0.72, midOp: 0.98,
    topColor: 0x4f8c2d, topH: 0.52, topOp: 0.95,
    glassH: 2.35, iceCount: 4, bigCube: false, berries: true, straw: true
  },
  coldbrew: {
    id: 'classic-cold-brew',
    name: '18-Hour Black Cold Brew',
    price: '₹240',
    unit: '260 ml · Iced',
    tag: 'Vegan',
    tagStyle: 'olive',
    notes: 'Cacao Nib · Brown Sugar · Smooth',
    base: 'Medium-Dark Arabica · Crystal Ice Block',
    description: 'Steeped slow for eighteen hours and poured straight over one architectural square crystal ice cube.',
    bottomColor: 0x261207, bottomH: 0.55, bottomOp: 0.88,
    midColor: 0x45210e, midH: 0.62, midOp: 0.82,
    topColor: 0x70391a, topH: 0.08, topOp: 0.72,
    glassH: 1.68, iceCount: 0, bigCube: true, berries: false, straw: false
  }
};

function initDrinkScene(container) {
  let renderer;
  try {
    renderer = createRenderer(container);
  } catch {
    return showFallback(container);
  }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xe6e3dc);
  scene.environment = makeRoomEnv(renderer);
  scene.environmentIntensity = 0.78;

  const camera = new THREE.PerspectiveCamera(
    34,
    (container.clientWidth || 560) / (container.clientHeight || 480),
    0.1,
    100
  );
  camera.position.set(0, 2.7, 7.6);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.minPolarAngle = Math.PI * 0.16;
  controls.maxPolarAngle = Math.PI * 0.52;
  controls.target.set(0, 1.25, 0);
  controls.update();

  // Studio Lights
  scene.add(new THREE.HemisphereLight(0xffffff, 0xcac4b8, 0.72));
  const key = new THREE.DirectionalLight(0xfff6e8, 2.4);
  key.position.set(4.5, 8, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -3.5;
  key.shadow.camera.right = 3.5;
  key.shadow.camera.top = 4;
  key.shadow.camera.bottom = -2;
  scene.add(key);

  const fill = new THREE.DirectionalLight(0xbdd5ff, 0.85);
  fill.position.set(-5, 3, -3);
  scene.add(fill);

  // Raw concrete plinth + Cobalt ceramic coaster
  const cTex = createConcreteTextures({ panels: false, size: 512, warmth: 5 });
  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(2.15, 2.25, 0.42, 64),
    new THREE.MeshStandardMaterial({
      color: 0xeae6dd,
      map: cTex.map,
      bumpMap: cTex.bumpMap,
      bumpScale: 0.018,
      roughness: 0.88
    })
  );
  plinth.position.y = -0.21;
  plinth.receiveShadow = true;
  scene.add(plinth);

  const coaster = new THREE.Mesh(
    new THREE.CylinderGeometry(1.06, 1.1, 0.1, 48),
    new THREE.MeshStandardMaterial({ color: COBALT, roughness: 0.34, metalness: 0.08 })
  );
  coaster.position.y = 0.05;
  coaster.castShadow = true;
  coaster.receiveShadow = true;
  scene.add(coaster);

  // Drink Assembly
  const drinkGroup = new THREE.Group();
  drinkGroup.position.y = 0.1;
  scene.add(drinkGroup);

  // Outer fluted minimalist glass
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.22,
    roughness: 0.06,
    metalness: 0.02,
    reflectivity: 1.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  const glassWall = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.67, 1, 48, 1, true), glassMat);
  glassWall.position.y = 1.175;
  glassWall.scale.y = 2.35;
  glassWall.renderOrder = 4;
  drinkGroup.add(glassWall);

  // Subtle glass vertical ribs (fluted aesthetic)
  const ribGroup = new THREE.Group();
  const ribMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.14,
    roughness: 0.08,
    clearcoat: 1.0,
    depthWrite: false
  });
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.016, 1, 8), ribMat);
    rib.position.set(Math.cos(a) * 0.72, 0.5, Math.sin(a) * 0.72);
    rib.renderOrder = 5;
    ribGroup.add(rib);
  }
  ribGroup.scale.y = 2.25;
  drinkGroup.add(ribGroup);

  // Glass heavy bottom base
  const glassBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.67, 0.66, 0.16, 40),
    new THREE.MeshPhysicalMaterial({ color: 0xeaf0f7, transparent: true, opacity: 0.42, roughness: 0.08, clearcoat: 1.0 })
  );
  glassBase.position.y = 0.08;
  glassBase.castShadow = true;
  drinkGroup.add(glassBase);

  // Glass crisp rim torus
  const glassRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.755, 0.022, 12, 48),
    new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.58, roughness: 0.05, clearcoat: 1.0 })
  );
  glassRim.rotation.x = Math.PI / 2;
  glassRim.position.y = 2.35;
  glassRim.renderOrder = 6;
  drinkGroup.add(glassRim);

  // Three liquid layers (unit height cylinders smoothly morphed!)
  const makeLayerMat = (color, opacity) => new THREE.MeshStandardMaterial({
    color,
    roughness: 0.28,
    metalness: 0.02,
    transparent: opacity < 0.99,
    opacity
  });

  const bottomLayer = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.62, 1, 36), makeLayerMat(DRINK_PRESETS.vietnamese.bottomColor, 0.98));
  const midLayer = new THREE.Mesh(new THREE.CylinderGeometry(0.69, 0.65, 1, 36), makeLayerMat(DRINK_PRESETS.vietnamese.midColor, 0.96));
  const topLayer = new THREE.Mesh(new THREE.CylinderGeometry(0.71, 0.69, 1, 36), makeLayerMat(DRINK_PRESETS.vietnamese.topColor, 0.92));
  bottomLayer.castShadow = midLayer.castShadow = topLayer.castShadow = true;
  drinkGroup.add(bottomLayer, midLayer, topLayer);

  // Suspended strawberry compote pulp accents
  const berryGroup = new THREE.Group();
  const berryMat = new THREE.MeshStandardMaterial({ color: 0x6f0b17, roughness: 0.4 });
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 + (i % 3) * 0.2;
    const r = 0.22 + ((i * 37) % 10) * 0.036;
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.055 + (i % 3) * 0.015, 10, 10), berryMat);
    b.position.set(Math.cos(a) * r, 0.22 + (i % 4) * 0.08, Math.sin(a) * r);
    berryGroup.add(b);
  }
  berryGroup.visible = false;
  drinkGroup.add(berryGroup);

  // Ice cubes
  const iceMat = new THREE.MeshPhysicalMaterial({
    color: 0xeef6ff,
    transparent: true,
    opacity: 0.56,
    roughness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06
  });

  const iceGroup = new THREE.Group();
  const smallIcePositions = [
    [-0.24, 0, -0.14, 0.28, 0.25, 0.3],
    [0.24, 0.06, -0.18, 0.26, 0.24, 0.24],
    [0.02, 0.12, 0.25, 0.29, 0.23, 0.27],
    [-0.22, 0.18, 0.2, 0.23, 0.22, 0.24],
    [0.22, 0.18, 0.16, 0.25, 0.22, 0.25]
  ];
  const smallIceMeshes = smallIcePositions.map(([x, y, z, w, h, d], idx) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), iceMat);
    m.position.set(x, y, z);
    m.rotation.set(idx * 0.3, idx * 0.7, idx * 0.2);
    m.userData.baseY = y;
    m.renderOrder = 3;
    iceGroup.add(m);
    return m;
  });
  drinkGroup.add(iceGroup);

  // Single architectural clear ice block for Cold Brew
  const bigCube = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.68, 0.68), iceMat);
  bigCube.position.y = 0.72;
  bigCube.rotation.set(0.08, 0.55, 0.04);
  bigCube.visible = false;
  bigCube.renderOrder = 3;
  drinkGroup.add(bigCube);

  // Brushed stainless steel straw
  const straw = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 2.48, 16),
    new THREE.MeshStandardMaterial({ color: 0xd9dde2, metalness: 0.9, roughness: 0.22 })
  );
  straw.position.set(0.24, 1.4, -0.06);
  straw.rotation.z = -0.16;
  straw.castShadow = true;
  drinkGroup.add(straw);

  // State + smooth lerp transition
  let currentPreset = DRINK_PRESETS.vietnamese;
  const cur = {
    bCol: new THREE.Color(currentPreset.bottomColor),
    mCol: new THREE.Color(currentPreset.midColor),
    tCol: new THREE.Color(currentPreset.topColor),
    bH: currentPreset.bottomH,
    mH: currentPreset.midH,
    tH: currentPreset.topH,
    gH: currentPreset.glassH,
    bOp: currentPreset.bottomOp,
    mOp: currentPreset.midOp,
    tOp: currentPreset.topOp
  };
  const tgt = {
    bCol: cur.bCol.clone(),
    mCol: cur.mCol.clone(),
    tCol: cur.tCol.clone(),
    bH: cur.bH, mH: cur.mH, tH: cur.tH, gH: cur.gH,
    bOp: cur.bOp, mOp: cur.mOp, tOp: cur.tOp
  };

  function updateInfoPanel(preset) {
    const el = (id) => document.getElementById(id);
    if (el('d3Name')) el('d3Name').textContent = preset.name;
    if (el('d3Price')) el('d3Price').textContent = preset.price;
    if (el('d3Unit')) el('d3Unit').textContent = preset.unit;
    if (el('d3Base')) el('d3Base').textContent = preset.base;
    if (el('d3Notes')) el('d3Notes').textContent = preset.notes;
    if (el('d3Desc')) el('d3Desc').textContent = preset.description;
    if (el('d3Tag')) {
      el('d3Tag').textContent = preset.tag;
      el('d3Tag').className = `tag tag--${preset.tagStyle}`;
    }
    if (el('d3WhatsApp')) {
      el('d3WhatsApp').href = `https://wa.me/918019047383?text=${encodeURIComponent(`Hi CEMNT! I'd love to try the "${preset.name}" (${preset.price}).`)}`;
    }
  }

  function applyDrink(key) {
    const preset = DRINK_PRESETS[key];
    if (!preset) return;
    currentPreset = preset;
    tgt.bCol.setHex(preset.bottomColor);
    tgt.mCol.setHex(preset.midColor);
    tgt.tCol.setHex(preset.topColor);
    tgt.bH = preset.bottomH;
    tgt.mH = preset.midH;
    tgt.tH = preset.topH;
    tgt.gH = preset.glassH;
    tgt.bOp = preset.bottomOp;
    tgt.mOp = preset.midOp;
    tgt.tOp = preset.topOp;

    berryGroup.visible = preset.berries;
    smallIceMeshes.forEach((m, i) => { m.visible = i < preset.iceCount; });
    bigCube.visible = preset.bigCube;
    straw.visible = preset.straw;
    updateInfoPanel(preset);
  }

  document.querySelectorAll('[data-drink]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-drink]').forEach(b => b.classList.toggle('is-active', b === btn));
      applyDrink(btn.dataset.drink);
    });
  });

  applyDrink('vietnamese');

  let dragging = false;
  controls.addEventListener('start', () => { dragging = true; });
  controls.addEventListener('end', () => { dragging = false; });

  bindLifecycle(container, renderer, camera, (dt, elapsed) => {
    const k = Math.min(1, dt * 6.5);
    cur.bCol.lerp(tgt.bCol, k);
    cur.mCol.lerp(tgt.mCol, k);
    cur.tCol.lerp(tgt.tCol, k);
    cur.bH += (tgt.bH - cur.bH) * k;
    cur.mH += (tgt.mH - cur.mH) * k;
    cur.tH += (tgt.tH - cur.tH) * k;
    cur.gH += (tgt.gH - cur.gH) * k;
    cur.bOp += (tgt.bOp - cur.bOp) * k;
    cur.mOp += (tgt.mOp - cur.mOp) * k;
    cur.tOp += (tgt.tOp - cur.tOp) * k;

    bottomLayer.material.color.copy(cur.bCol);
    midLayer.material.color.copy(cur.mCol);
    topLayer.material.color.copy(cur.tCol);
    bottomLayer.material.opacity = cur.bOp;
    midLayer.material.opacity = cur.mOp;
    topLayer.material.opacity = cur.tOp;

    const baseOffset = 0.16;
    bottomLayer.scale.y = cur.bH;
    bottomLayer.position.y = baseOffset + cur.bH / 2;

    midLayer.scale.y = cur.mH;
    midLayer.position.y = baseOffset + cur.bH + cur.mH / 2;

    topLayer.scale.y = cur.tH;
    topLayer.position.y = baseOffset + cur.bH + cur.mH + cur.tH / 2;

    const totalFill = baseOffset + cur.bH + cur.mH + cur.tH;

    glassWall.scale.y = cur.gH;
    glassWall.position.y = cur.gH / 2 + 0.01;
    ribGroup.scale.y = Math.max(0.5, cur.gH - 0.1);
    ribGroup.position.y = 0.08;
    glassRim.position.y = cur.gH;

    iceGroup.position.y = totalFill - 0.22;
    if (!REDUCED_MOTION) {
      smallIceMeshes.forEach((m, i) => {
        m.position.y = m.userData.baseY + Math.sin(elapsed * 1.4 + i * 1.3) * 0.018;
      });
      bigCube.position.y = 0.72 + Math.sin(elapsed * 1.1) * 0.02;
      if (!dragging) drinkGroup.rotation.y += dt * 0.26;
    }

    controls.update();
    renderer.render(scene, camera);
  });
}

/* --------------------------------------------------------------------------
   SCENE 3 — 3D BRUTALIST CONCRETE MONOLITH LOGO CARD (about.html)
   -------------------------------------------------------------------------- */
function initMonolithScene(container) {
  let renderer;
  try {
    renderer = createRenderer(container);
  } catch {
    return showFallback(container);
  }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xe6e3dc);
  scene.environment = makeRoomEnv(renderer);
  scene.environmentIntensity = 0.68;

  const camera = new THREE.PerspectiveCamera(
    34,
    (container.clientWidth || 560) / (container.clientHeight || 480),
    0.1,
    100
  );
  camera.position.set(0, 0.25, 7.6);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.minPolarAngle = Math.PI * 0.24;
  controls.maxPolarAngle = Math.PI * 0.74;
  controls.update();

  scene.add(new THREE.HemisphereLight(0xf6f8ff, 0xc3bdb2, 0.72));
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(5, 6, 6);
  key.castShadow = true;
  scene.add(key);

  const cobaltRim = new THREE.DirectionalLight(0x3f84ff, 1.4);
  cobaltRim.position.set(-5, -1.5, -3);
  scene.add(cobaltRim);

  // Monolith assembly
  const monolith = new THREE.Group();
  scene.add(monolith);

  const concreteTex = createConcreteTextures({ panels: false, size: 512, warmth: 3 });
  const slabMat = new THREE.MeshStandardMaterial({
    color: 0xdad5ca,
    map: concreteTex.map,
    bumpMap: concreteTex.bumpMap,
    bumpScale: 0.032,
    roughness: 0.88,
    metalness: 0.03
  });

  const cobaltEdgeMat = new THREE.MeshStandardMaterial({
    color: COBALT,
    roughness: 0.26,
    metalness: 0.45
  });

  // Main thick brutalist slab
  const slab = new THREE.Mesh(new THREE.BoxGeometry(3.7, 2.35, 0.42), slabMat);
  slab.castShadow = true;
  slab.receiveShadow = true;
  monolith.add(slab);

  // Sharp cobalt anodized steel border band wrapping the slab perimeter
  const frameTop = new THREE.Mesh(new THREE.BoxGeometry(3.76, 0.07, 0.46), cobaltEdgeMat);
  frameTop.position.y = 1.185;
  const frameBot = frameTop.clone();
  frameBot.position.y = -1.185;
  const frameLeft = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.44, 0.46), cobaltEdgeMat);
  frameLeft.position.x = -1.86;
  const frameRight = frameLeft.clone();
  frameRight.position.x = 1.86;
  monolith.add(frameTop, frameBot, frameLeft, frameRight);

  // Front recessed cobalt steel face plate + real white CEMNT logo
  const frontPlate = new THREE.Mesh(new THREE.BoxGeometry(3.32, 1.96, 0.05), cobaltEdgeMat);
  frontPlate.position.z = 0.21;
  monolith.add(frontPlate);

  const loader = new THREE.TextureLoader();
  loader.load('assets/images/logo-white.png', (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    const aspect = tex.image.width / tex.image.height;
    const w = 2.42;
    const h = w / aspect;
    const logoMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true })
    );
    logoMesh.position.z = 0.245;
    monolith.add(logoMesh);
  });

  // Back plate: raw concrete embossed look with cobalt logo + coordinates
  const backCanvas = document.createElement('canvas');
  backCanvas.width = 1024;
  backCanvas.height = 600;
  const bctx = backCanvas.getContext('2d');
  bctx.fillStyle = '#E6E3DC';
  bctx.fillRect(0, 0, 1024, 600);
  bctx.strokeStyle = '#0049AF';
  bctx.lineWidth = 4;
  bctx.strokeRect(42, 42, 940, 516);
  bctx.fillStyle = '#0049AF';
  bctx.font = '700 22px "Space Grotesk", sans-serif';
  bctx.fillText('PLOT 59 · ROAD 51 · BNR HILLS', 84, 118);
  bctx.fillStyle = '#1B1B1D';
  bctx.font = '600 20px "Space Grotesk", sans-serif';
  bctx.fillText('HYDERABAD, TELANGANA 500081', 84, 156);
  bctx.fillText('OPEN DAILY  08:00 — 00:00', 84, 502);
  bctx.fillStyle = '#5A5D63';
  bctx.textAlign = 'right';
  bctx.fillText('17.4165° N  /  78.4148° E', 940, 502);

  const backTex = new THREE.CanvasTexture(backCanvas);
  backTex.colorSpace = THREE.SRGBColorSpace;
  const backPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(3.32, 1.96),
    new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.85 })
  );
  backPlate.rotation.y = Math.PI;
  backPlate.position.z = -0.218;
  monolith.add(backPlate);

  loader.load('assets/images/logo-cobalt.png', (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    const aspect = tex.image.width / tex.image.height;
    const w = 1.95;
    const h = w / aspect;
    const backLogo = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true })
    );
    backLogo.rotation.y = Math.PI;
    backLogo.position.set(0, -0.05, -0.228);
    monolith.add(backLogo);
  });

  // Subtle floating studio shadow plane below slab
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 5),
    new THREE.ShadowMaterial({ opacity: 0.16 })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = -1.72;
  shadowPlane.receiveShadow = true;
  scene.add(shadowPlane);

  // Subtle cursor tilt
  let mouseX = 0;
  let mouseY = 0;
  let dragging = false;
  controls.addEventListener('start', () => { dragging = true; });
  controls.addEventListener('end', () => { dragging = false; });

  container.addEventListener('pointermove', (e) => {
    if (dragging) return;
    const r = container.getBoundingClientRect();
    mouseX = ((e.clientX - r.left) / r.width - 0.5) * 2;
    mouseY = ((e.clientY - r.top) / r.height - 0.5) * 2;
  });
  container.addEventListener('pointerleave', () => {
    mouseX = 0;
    mouseY = 0;
  });

  bindLifecycle(container, renderer, camera, (dt, elapsed) => {
    if (!REDUCED_MOTION) {
      monolith.position.y = Math.sin(elapsed * 1.15) * 0.08;
      if (!dragging) {
        monolith.rotation.y += (mouseX * 0.28 + Math.sin(elapsed * 0.4) * 0.08 - monolith.rotation.y) * Math.min(1, dt * 4);
        monolith.rotation.x += (mouseY * 0.16 - monolith.rotation.x) * Math.min(1, dt * 4);
      }
    }
    controls.update();
    renderer.render(scene, camera);
  });
}

/* --------------------------------------------------------------------------
   Auto-Mount Any Scene Present on the Current Page
   -------------------------------------------------------------------------- */
document.querySelectorAll('[data-3d-scene]').forEach(el => {
  const kind = el.dataset['3dScene'];
  if (kind === 'staircase') initStaircaseScene(el);
  if (kind === 'drinks') initDrinkScene(el);
  if (kind === 'monolith') initMonolithScene(el);
});
