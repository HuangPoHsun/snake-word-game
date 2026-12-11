/*! 蛇蛇單字冒險 Snake Word Adventure
 *  © 2026 小魚爹學習樂園 All Rights Reserved.
 *  https://nickblog.space | nickpower0511@gmail.com
 *  未經授權禁止複製、修改或散佈。
 */
/* ════════════════════════════════════════════
   scene3d.js — Three.js 斜角 3D 冒險場景引擎
   ════════════════════════════════════════════ */

const Scene3D = (() => {
  let available = false;
  let renderer = null;
  let scene = null;
  let camera = null;
  let canvasEl = null;

  // 攝影機與選單模式狀態
  const camTarget = { x: 0, z: -1.2 };
  const baseCamOffset = { x: 0, y: 24.5, z: 14.5 };
  let snakeHeadWorld = { x: 0, z: 0 };
  let menuMode = false;
  let previewSnakeMode = false;

  // 場景物件群組
  let boardGroup = null;
  let propsGroup = null;
  let snakeGroup = null;
  let snakeHeadGroup = null;
  let snakeTongueMesh = null;
  let snakeEyeGroups = [];
  let snakeBuffRing = null;
  let snakeSegMeshes = [];
  let rivalGroup = null;
  let rivalHeadGroup = null;
  let rivalIceCube = null;
  let rivalSegMeshes = [];
  let letterGroup = null;
  let letterMeshes = [];
  let powerupGroup = null;
  let powerupMesh = null;
  let powerupSprite = null;
  let powerupRing = null;
  const powerupTexMap = {};
  let particleGroup = null;
  let particles = [];
  let shockwaves = [];
  let weatherPoints = null;
  let weatherPositions = null;
  let cloudsGroup = null;
  let clouds = [];
  let lastTrailTime = 0;

  // 蛇心情動畫
  let snakeMood = 'normal'; // 'normal' | 'happy' | 'dizzy'
  let snakeMoodTimer = 0;

  // 共用幾何體與材質快取
  let segGeo = null;
  let headGeo = null;
  let letterBoxGeo = null;
  let ringGeo = null;
  let pointerGeo = null;
  let particleGeo = null;
  let snakeHeadMat = null;
  let snakeBodyMatA = null;
  let snakeBodyMatB = null;
  let rivalHeadMat = null;
  let rivalBodyMatA = null;
  let rivalBodyMatB = null;
  let crownGroup = null;
  let pandaEarsGroup = null;
  let currentBiomeKey = '';
  let currentSkinId = 'classic';

  // 生態系材質參考
  let meadowMat = null;
  let baseMat = null;
  let lightTileMat = null;
  let darkTileMat = null;
  let leavesMat = null;
  let bushMat = null;

  const BIOMES = {
    forest: {
      sky: '#4e8fc2', meadow: '#5c9e56', base: '#6d4c3d',
      light: '#a3e49c', dark: '#87d37c', leaves: '#2e7d32', bush: '#43a047',
    },
    desert: {
      sky: '#e79e65', meadow: '#dfc07c', base: '#9c6644',
      light: '#f6d58e', dark: '#e5be67', leaves: '#2a9d8f', bush: '#48b5a3',
    },
    snow: {
      sky: '#96c8d8', meadow: '#d7eaf0', base: '#5c7a89',
      light: '#f1faee', dark: '#cfe8ef', leaves: '#457b9d', bush: '#6497b1',
    },
    night: {
      sky: '#16213e', meadow: '#1f2e4d', base: '#3d3d5c',
      light: '#2d406b', dark: '#233256', leaves: '#2ec4b6', bush: '#3dd6c7',
    },
  };
  const letterTexCache = new Map();

  let animTime = 0;

  function isAvailable() { return available; }

  function _gridToWorld(gx, gy) {
    const cols = Config.GRID.cols;
    const rows = Config.GRID.rows;
    return {
      x: gx - (cols - 1) / 2,
      z: gy - (rows - 1) / 2,
    };
  }

  function init() {
    if (typeof THREE === 'undefined') {
      available = false;
      return false;
    }

    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.1;

      canvasEl = renderer.domElement;
      canvasEl.id = 'threeCanvas';
      canvasEl.style.display = 'none';

      const container = document.getElementById('game-container');
      const gameCanvas = document.getElementById('gameCanvas');
      container.insertBefore(canvasEl, gameCanvas);

      scene = new THREE.Scene();
      scene.background = new THREE.Color('#4e8fc2');
      scene.fog = new THREE.Fog('#4e8fc2', 34, 68);

      camera = new THREE.PerspectiveCamera(42, 14 / 22.5, 0.5, 120);
      camera.position.set(baseCamOffset.x, baseCamOffset.y, baseCamOffset.z);
      camera.lookAt(camTarget.x, 0, camTarget.z);

      _setupLights();
      _setupSharedAssets();
      _buildBoard();
      _buildEnvironmentProps();
      _buildClouds();
      _buildWeatherParticles();

      snakeGroup = new THREE.Group();
      scene.add(snakeGroup);
      _buildSnakeHead();

      rivalGroup = new THREE.Group();
      rivalGroup.visible = false;
      scene.add(rivalGroup);
      _buildRivalHead();

      letterGroup = new THREE.Group();
      scene.add(letterGroup);

      _buildPowerupNode();

      particleGroup = new THREE.Group();
      scene.add(particleGroup);

      available = true;
      return true;
    } catch (e) {
      available = false;
      return false;
    }
  }

  function _setupLights() {
    const hemi = new THREE.HemisphereLight('#dff3ff', '#3a6b35', 0.9);
    scene.add(hemi);

    const dir = new THREE.DirectionalLight('#fff8e7', 1.15);
    dir.position.set(10, 22, 12);
    dir.castShadow = true;
    dir.shadow.mapSize.width = 1024;
    dir.shadow.mapSize.height = 1024;
    dir.shadow.camera.near = 2;
    dir.shadow.camera.far = 55;
    const d = 16;
    dir.shadow.camera.left = -d;
    dir.shadow.camera.right = d;
    dir.shadow.camera.top = d + 4;
    dir.shadow.camera.bottom = -d - 4;
    dir.shadow.bias = -0.001;
    scene.add(dir);
  }

  function _setupSharedAssets() {
    segGeo = new THREE.SphereGeometry(0.47, 18, 14);
    headGeo = new THREE.SphereGeometry(0.51, 22, 18);
    letterBoxGeo = new THREE.BoxGeometry(0.76, 0.76, 0.76);
    ringGeo = new THREE.RingGeometry(0.42, 0.58, 28);
    pointerGeo = new THREE.ConeGeometry(0.22, 0.42, 12);
    particleGeo = new THREE.BoxGeometry(0.16, 0.16, 0.16);

    snakeHeadMat = new THREE.MeshStandardMaterial({
      color: '#4f7cff',
      roughness: 0.32,
      metalness: 0.08,
      transparent: true,
    });
    snakeBodyMatA = new THREE.MeshStandardMaterial({
      color: '#3b62d9',
      roughness: 0.4,
      metalness: 0.06,
      transparent: true,
    });
    snakeBodyMatB = new THREE.MeshStandardMaterial({
      color: '#5e88ff',
      roughness: 0.4,
      metalness: 0.06,
      transparent: true,
    });
    rivalHeadMat = new THREE.MeshStandardMaterial({
      color: '#ff6b35',
      roughness: 0.32,
      metalness: 0.08,
    });
    rivalBodyMatA = new THREE.MeshStandardMaterial({
      color: '#e85d04',
      roughness: 0.4,
      metalness: 0.06,
    });
    rivalBodyMatB = new THREE.MeshStandardMaterial({
      color: '#f48c06',
      roughness: 0.4,
      metalness: 0.06,
    });
  }

  function _buildBoard() {
    boardGroup = new THREE.Group();
    const cols = Config.GRID.cols;
    const rows = Config.GRID.rows;

    // 延伸草地大平面，消除四周深色空洞
    const meadowGeo = new THREE.PlaneGeometry(90, 90);
    meadowMat = new THREE.MeshStandardMaterial({ color: '#5c9e56', roughness: 0.95 });
    const meadow = new THREE.Mesh(meadowGeo, meadowMat);
    meadow.rotation.x = -Math.PI / 2;
    meadow.position.y = -0.58;
    meadow.receiveShadow = true;
    boardGroup.add(meadow);

    // 外圍木質底座邊框（提示可穿牆邊界）
    const baseGeo = new THREE.BoxGeometry(cols + 0.8, 0.5, rows + 0.8);
    baseMat = new THREE.MeshStandardMaterial({ color: '#6d4c3d', roughness: 0.85 });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.y = -0.35;
    baseMesh.receiveShadow = true;
    baseMesh.castShadow = true;
    boardGroup.add(baseMesh);

    // 交錯草地格（InstancedMesh）
    const tileGeo = new THREE.BoxGeometry(0.96, 0.2, 0.96);
    lightTileMat = new THREE.MeshStandardMaterial({ color: '#a3e49c', roughness: 0.72 });
    darkTileMat = new THREE.MeshStandardMaterial({ color: '#87d37c', roughness: 0.72 });

    const total = cols * rows;
    const lightCount = Math.ceil(total / 2);
    const darkCount = Math.floor(total / 2);
    const lightInst = new THREE.InstancedMesh(tileGeo, lightTileMat, lightCount);
    const darkInst = new THREE.InstancedMesh(tileGeo, darkTileMat, darkCount);
    lightInst.receiveShadow = true;
    darkInst.receiveShadow = true;

    const dummy = new THREE.Object3D();
    let li = 0, di = 0;
    for (let x = 0; x < cols; x++) {
      for (let y = 0; y < rows; y++) {
        const w = _gridToWorld(x, y);
        dummy.position.set(w.x, -0.1, w.z);
        dummy.updateMatrix();
        if ((x + y) % 2 === 0) {
          lightInst.setMatrixAt(li++, dummy.matrix);
        } else {
          darkInst.setMatrixAt(di++, dummy.matrix);
        }
      }
    }
    lightInst.instanceMatrix.needsUpdate = true;
    darkInst.instanceMatrix.needsUpdate = true;
    boardGroup.add(lightInst, darkInst);

    // 發光邊框線
    const edgeGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(cols + 0.1, 0.06, rows + 0.1));
    const edgeMat = new THREE.LineBasicMaterial({ color: '#f1c40f', transparent: true, opacity: 0.5 });
    const edgeLine = new THREE.LineSegments(edgeGeo, edgeMat);
    edgeLine.position.y = 0.03;
    boardGroup.add(edgeLine);

    scene.add(boardGroup);
  }

  function _buildEnvironmentProps() {
    propsGroup = new THREE.Group();

    const trunkGeo = new THREE.CylinderGeometry(0.18, 0.24, 0.9, 8);
    const trunkMat = new THREE.MeshStandardMaterial({ color: '#795548', roughness: 0.9 });
    const leavesGeo1 = new THREE.ConeGeometry(0.85, 1.4, 7);
    const leavesGeo2 = new THREE.ConeGeometry(0.65, 1.1, 7);
    leavesMat = new THREE.MeshStandardMaterial({ color: '#2e7d32', roughness: 0.78 });
    const bushGeo = new THREE.DodecahedronGeometry(0.55, 0);
    bushMat = new THREE.MeshStandardMaterial({ color: '#43a047', roughness: 0.8 });
    const rockGeo = new THREE.DodecahedronGeometry(0.45, 0);
    const rockMat = new THREE.MeshStandardMaterial({ color: '#78909c', roughness: 0.85 });

    const addTree = (x, z, scale = 1) => {
      const g = new THREE.Group();
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.y = 0.45;
      trunk.castShadow = true;
      const c1 = new THREE.Mesh(leavesGeo1, leavesMat);
      c1.position.y = 1.35;
      c1.castShadow = true;
      const c2 = new THREE.Mesh(leavesGeo2, leavesMat);
      c2.position.y = 2.05;
      c2.castShadow = true;
      g.add(trunk, c1, c2);
      g.position.set(x, -0.58, z);
      g.scale.setScalar(scale);
      propsGroup.add(g);
    };

    const addBush = (x, z, scale = 1) => {
      const m = new THREE.Mesh(bushGeo, bushMat);
      m.position.set(x, -0.35, z);
      m.scale.set(scale * 1.2, scale * 0.85, scale);
      m.castShadow = true;
      m.receiveShadow = true;
      propsGroup.add(m);
    };

    const addRock = (x, z, scale = 1) => {
      const m = new THREE.Mesh(rockGeo, rockMat);
      m.position.set(x, -0.4, z);
      m.rotation.set(0.4, x, 0.2);
      m.scale.set(scale * 1.1, scale * 0.75, scale);
      m.castShadow = true;
      m.receiveShadow = true;
      propsGroup.add(m);
    };

    // 棋盤四周裝飾（避開 14x19 本體與木框）
    const treeCoords = [
      [-9.2, -9.5, 1.15], [-9.6, -2.5, 0.95], [-9.0, 5.2, 1.2], [-9.4, 10.5, 1.0],
      [9.2, -8.8, 1.1], [9.5, -1.0, 1.25], [9.1, 6.4, 0.95], [9.4, 10.8, 1.1],
      [-5.2, -11.6, 1.05], [0.5, -12.0, 1.2], [5.8, -11.5, 0.95],
      [-5.5, 11.8, 1.0], [5.2, 11.7, 1.1],
    ];
    treeCoords.forEach(([x, z, s]) => addTree(x, z, s));

    const bushCoords = [
      [-8.6, -6.2, 1.0], [-8.5, 1.8, 1.15], [8.6, -5.0, 1.1], [8.7, 2.8, 0.9],
      [-2.5, -11.3, 1.0], [3.2, -11.4, 1.1], [-1.2, 11.4, 1.0],
    ];
    bushCoords.forEach(([x, z, s]) => addBush(x, z, s));

    const rockCoords = [
      [-8.7, 8.0, 1.0], [8.8, -7.2, 0.9], [8.5, 8.6, 1.15], [-7.5, -11.4, 0.85],
    ];
    rockCoords.forEach(([x, z, s]) => addRock(x, z, s));

    scene.add(propsGroup);
  }

  function _buildSnakeHead() {
    snakeHeadGroup = new THREE.Group();
    const headMesh = new THREE.Mesh(headGeo, snakeHeadMat);
    headMesh.castShadow = true;
    headMesh.receiveShadow = true;
    snakeHeadGroup.add(headMesh);

    const eyeGeo = new THREE.SphereGeometry(0.14, 12, 10);
    const eyeMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const pupilGeo = new THREE.SphereGeometry(0.07, 10, 8);
    const pupilMat = new THREE.MeshBasicMaterial({ color: '#1e272e' });

    snakeEyeGroups = [];
    [-1, 1].forEach(side => {
      const eyeG = new THREE.Group();
      eyeG.position.set(side * 0.21, 0.22, 0.36);
      const eye = new THREE.Mesh(eyeGeo, eyeMat);
      const pupil = new THREE.Mesh(pupilGeo, pupilMat);
      pupil.position.set(0, 0.02, 0.09);
      eyeG.add(eye, pupil);
      snakeHeadGroup.add(eyeG);
      snakeEyeGroups.push(eyeG);
    });

    // 可愛腮紅
    const cheekGeo = new THREE.SphereGeometry(0.09, 10, 8);
    const cheekMat = new THREE.MeshBasicMaterial({ color: '#ff7eb3', transparent: true, opacity: 0.75 });
    [-1, 1].forEach(side => {
      const cheek = new THREE.Mesh(cheekGeo, cheekMat);
      cheek.position.set(side * 0.34, 0.02, 0.32);
      cheek.scale.set(1, 0.65, 0.6);
      snakeHeadGroup.add(cheek);
    });

    // 紅色小舌頭
    const tongueGeo = new THREE.BoxGeometry(0.08, 0.03, 0.28);
    const tongueMat = new THREE.MeshBasicMaterial({ color: '#ff4757' });
    snakeTongueMesh = new THREE.Mesh(tongueGeo, tongueMat);
    snakeTongueMesh.position.set(0, -0.08, 0.52);
    snakeTongueMesh.visible = false;
    snakeHeadGroup.add(snakeTongueMesh);

    // 黃金龍皇冠頭飾
    crownGroup = new THREE.Group();
    const crownMat = new THREE.MeshStandardMaterial({ color: '#ffd700', roughness: 0.25, metalness: 0.5 });
    const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.14, 8), crownMat);
    crownGroup.add(crownBase);
    const spikeGeo = new THREE.ConeGeometry(0.06, 0.15, 6);
    [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].forEach(ang => {
      const sp = new THREE.Mesh(spikeGeo, crownMat);
      sp.position.set(Math.cos(ang) * 0.14, 0.12, Math.sin(ang) * 0.14);
      crownGroup.add(sp);
    });
    crownGroup.position.set(0, 0.52, 0);
    crownGroup.visible = false;
    snakeHeadGroup.add(crownGroup);

    // 熊貓黑耳朵頭飾
    pandaEarsGroup = new THREE.Group();
    const earGeo = new THREE.SphereGeometry(0.16, 12, 10);
    const earMat = new THREE.MeshStandardMaterial({ color: '#1e272e', roughness: 0.6 });
    [-1, 1].forEach(side => {
      const ear = new THREE.Mesh(earGeo, earMat);
      ear.position.set(side * 0.34, 0.38, -0.05);
      pandaEarsGroup.add(ear);
    });
    pandaEarsGroup.visible = false;
    snakeHeadGroup.add(pandaEarsGroup);

    // Buff 腳底光環（雙倍 / 減速）
    const buffMat = new THREE.MeshBasicMaterial({
      color: '#f1c40f',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75,
    });
    snakeBuffRing = new THREE.Mesh(ringGeo, buffMat);
    snakeBuffRing.rotation.x = -Math.PI / 2;
    snakeBuffRing.position.y = -0.44;
    snakeBuffRing.visible = false;
    snakeHeadGroup.add(snakeBuffRing);

    snakeGroup.add(snakeHeadGroup);
  }

  function _buildRivalHead() {
    rivalHeadGroup = new THREE.Group();
    const headMesh = new THREE.Mesh(headGeo, rivalHeadMat);
    headMesh.castShadow = true;
    headMesh.receiveShadow = true;
    rivalHeadGroup.add(headMesh);

    const eyeGeo = new THREE.SphereGeometry(0.14, 12, 10);
    const eyeMat = new THREE.MeshBasicMaterial({ color: '#ffeaa7' });
    const pupilGeo = new THREE.SphereGeometry(0.07, 10, 8);
    const pupilMat = new THREE.MeshBasicMaterial({ color: '#2d3436' });

    [-1, 1].forEach(side => {
      const eye = new THREE.Mesh(eyeGeo, eyeMat);
      eye.position.set(side * 0.21, 0.22, 0.36);
      const pupil = new THREE.Mesh(pupilGeo, pupilMat);
      pupil.position.set(0, 0.02, 0.09);
      eye.add(pupil);
      rivalHeadGroup.add(eye);
    });

    // AI 被冰凍時的 3D 冰晶方塊
    const iceGeo = new THREE.BoxGeometry(1.15, 1.15, 1.15);
    const iceMat = new THREE.MeshStandardMaterial({
      color: '#74b9ff',
      emissive: '#0984e3',
      emissiveIntensity: 0.25,
      transparent: true,
      opacity: 0.48,
      roughness: 0.1,
      metalness: 0.2,
    });
    rivalIceCube = new THREE.Mesh(iceGeo, iceMat);
    rivalIceCube.visible = false;
    rivalHeadGroup.add(rivalIceCube);

    rivalGroup.add(rivalHeadGroup);
  }

  function _buildClouds() {
    cloudsGroup = new THREE.Group();
    const cloudGeo = new THREE.SphereGeometry(1, 10, 8);
    const cloudMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.9,
      transparent: true,
      opacity: 0.38,
    });

    const configs = [
      { x: -14, y: 10, z: -15, s: 1.3, speed: 0.45 },
      { x: -2,  y: 11.5, z: -18, s: 1.6, speed: 0.32 },
      { x: 11,  y: 9.5, z: -14, s: 1.15, speed: 0.55 },
      { x: -18, y: 10.5, z: 3, s: 1.25, speed: 0.38 },
      { x: 16,  y: 11, z: 6, s: 1.4, speed: 0.4 },
    ];

    configs.forEach(cfg => {
      const cg = new THREE.Group();
      const puffs = [
        [0, 0, 0, 1.2], [-1.0, -0.2, 0.2, 0.9], [1.0, -0.15, -0.1, 0.95], [0.3, 0.45, 0, 0.85],
      ];
      puffs.forEach(([px, py, pz, r]) => {
        const m = new THREE.Mesh(cloudGeo, cloudMat);
        m.position.set(px, py, pz);
        m.scale.set(r * 1.3, r * 0.75, r);
        cg.add(m);
      });
      cg.position.set(cfg.x, cfg.y, cfg.z);
      cg.scale.setScalar(cfg.s);
      cloudsGroup.add(cg);
      clouds.push({ group: cg, speed: cfg.speed });
    });

    scene.add(cloudsGroup);
  }

  function _buildWeatherParticles() {
    const count = 120;
    const geo = new THREE.BufferGeometry();
    weatherPositions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      weatherPositions[i * 3] = (Math.random() - 0.5) * 26;
      weatherPositions[i * 3 + 1] = 0.5 + Math.random() * 10;
      weatherPositions[i * 3 + 2] = (Math.random() - 0.5) * 28;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(weatherPositions, 3));
    const mat = new THREE.PointsMaterial({
      color: '#ffeaa7',
      size: 0.22,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    weatherPoints = new THREE.Points(geo, mat);
    scene.add(weatherPoints);
  }

  function _buildPowerupNode() {
    powerupGroup = new THREE.Group();
    powerupGroup.visible = false;

    const gemGeo = new THREE.OctahedronGeometry(0.38, 0);
    const gemMat = new THREE.MeshStandardMaterial({
      color: '#f1c40f',
      emissive: '#f1c40f',
      emissiveIntensity: 0.4,
      roughness: 0.2,
      metalness: 0.3,
    });
    powerupMesh = new THREE.Mesh(gemGeo, gemMat);
    powerupMesh.position.y = 0.55;
    powerupMesh.castShadow = true;
    powerupGroup.add(powerupMesh);

    const rMat = new THREE.MeshBasicMaterial({
      color: '#f1c40f',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.7,
    });
    powerupRing = new THREE.Mesh(ringGeo, rMat);
    powerupRing.rotation.x = -Math.PI / 2;
    powerupRing.position.y = 0.04;
    powerupGroup.add(powerupRing);

    // 載入道具圖片貼圖（來自 sibling 專案的閃電與寶石）
    const loader = new THREE.TextureLoader();
    const texFiles = {
      double: 'assets/images/item_lightning.webp',
      slow: 'assets/images/gem_slow.webp',
      freeze: 'assets/images/gem_ice.webp',
    };
    for (const [k, url] of Object.entries(texFiles)) {
      const tex = loader.load(url);
      tex.colorSpace = THREE.SRGBColorSpace;
      powerupTexMap[k] = tex;
    }
    const spMat = new THREE.SpriteMaterial({ map: powerupTexMap.double, transparent: true });
    powerupSprite = new THREE.Sprite(spMat);
    powerupSprite.position.y = 0.72;
    powerupSprite.scale.set(0.95, 0.95, 1);
    powerupGroup.add(powerupSprite);

    scene.add(powerupGroup);
  }

  function _getLetterTexture(char, isTarget) {
    const key = `${char}|${isTarget ? 1 : 0}`;
    if (letterTexCache.has(key)) return letterTexCache.get(key);

    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const g = c.getContext('2d');

    // 外底色
    g.fillStyle = isTarget ? '#f9e79f' : '#d6eaf8';
    g.fillRect(0, 0, 128, 128);

    // 圓角積木內卡
    g.fillStyle = isTarget ? '#fef9e7' : '#ffffff';
    g.beginPath();
    g.roundRect(10, 10, 108, 108, 22);
    g.fill();

    g.strokeStyle = isTarget ? '#f39c12' : '#3498db';
    g.lineWidth = 8;
    g.stroke();

    // 字母
    g.fillStyle = isTarget ? '#b7791f' : '#2c3e50';
    g.font = 'bold 72px sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(char, 64, 67);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    letterTexCache.set(key, tex);
    return tex;
  }

  function resize(logicalW, logicalH) {
    if (!available) return;
    renderer.setSize(logicalW, logicalH, false);
    canvasEl.style.width = logicalW + 'px';
    canvasEl.style.height = logicalH + 'px';
    camera.aspect = logicalW / logicalH;
    camera.updateProjectionMatrix();
  }

  function setVisible(visible) {
    if (!available || !canvasEl) return;
    canvasEl.style.display = visible ? 'block' : 'none';
  }

  function setBiome(biomeOrLevel) {
    if (!available) return;
    const keys = Object.keys(BIOMES);
    let key = 'forest';
    if (biomeOrLevel === 'random') {
      const others = keys.filter(k => k !== currentBiomeKey);
      key = others[Math.floor(Math.random() * others.length)] || 'forest';
    } else if (BIOMES[biomeOrLevel]) {
      key = biomeOrLevel;
    } else {
      const lv = Number(biomeOrLevel) || 1;
      if (lv >= 10) key = 'night';
      else if (lv >= 7) key = 'snow';
      else if (lv >= 4) key = 'desert';
    }

    if (key === currentBiomeKey) return;
    currentBiomeKey = key;
    const b = BIOMES[key];
    scene.background.set(b.sky);
    scene.fog.color.set(b.sky);
    if (meadowMat) meadowMat.color.set(b.meadow);
    if (baseMat) baseMat.color.set(b.base);
    if (lightTileMat) lightTileMat.color.set(b.light);
    if (darkTileMat) darkTileMat.color.set(b.dark);
    if (leavesMat) leavesMat.color.set(b.leaves);
    if (bushMat) bushMat.color.set(b.bush);

    if (weatherPoints) {
      const wColors = { forest: '#ffeaa7', desert: '#f6d58e', snow: '#ffffff', night: '#4ecca3' };
      weatherPoints.material.color.set(wColors[key] || '#ffeaa7');
      weatherPoints.material.size = key === 'snow' ? 0.28 : 0.22;
    }

    // 同步切換外層網頁插畫背景
    const bgMap = {
      forest: 'assets/images/forest_bg.webp',
      desert: 'assets/images/menu_bg.webp',
      snow:   'assets/images/ice_bg.webp',
      night:  'assets/images/lava_bg.webp',
    };
    if (document.body && bgMap[key]) {
      document.body.style.backgroundImage =
        `linear-gradient(rgba(10, 18, 32, 0.72), rgba(10, 18, 32, 0.85)), url('${bgMap[key]}')`;
    }
  }

  function setSkin(skinId) {
    if (!available) return;
    const skin = (Config.SKINS || []).find(s => s.id === skinId) || Config.SKINS[0];
    if (!skin) return;
    currentSkinId = skin.id;
    if (snakeHeadMat) snakeHeadMat.color.set(skin.head);
    if (snakeBodyMatA) snakeBodyMatA.color.set(skin.bodyA);
    if (snakeBodyMatB) snakeBodyMatB.color.set(skin.bodyB);
    if (crownGroup) crownGroup.visible = skin.id === 'golden';
    if (pandaEarsGroup) pandaEarsGroup.visible = skin.id === 'panda';
  }

  function setMenuMode(isMenu, showPreviewSnake = false) {
    menuMode = isMenu;
    previewSnakeMode = isMenu && showPreviewSnake;
    if (snakeGroup) snakeGroup.visible = !isMenu || showPreviewSnake;
    if (rivalGroup && isMenu) rivalGroup.visible = false;
    if (powerupGroup && isMenu) powerupGroup.visible = false;
    if (letterGroup) letterGroup.visible = !isMenu;
  }

  function _getInterpWorld(body, prevBody, interp, i) {
    const seg = body[i];
    let gx = seg.x, gy = seg.y;
    if (prevBody && prevBody[i] && interp < 1) {
      const dx = seg.x - prevBody[i].x;
      const dy = seg.y - prevBody[i].y;
      if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) {
        gx = prevBody[i].x + dx * interp;
        gy = prevBody[i].y + dy * interp;
      }
    }
    return _gridToWorld(gx, gy);
  }

  function triggerSnakeMood(mood, durationMs = 700) {
    snakeMood = mood;
    snakeMoodTimer = durationMs;
  }

  function updateSnake(body, prevBody, interp, direction, invincible, buffState = null) {
    if (!available || !body || body.length === 0) return;

    const blinkAlpha = (invincible && Math.floor(Date.now() / 100) % 2 === 0) ? 0.35 : 1.0;
    snakeHeadMat.opacity = blinkAlpha;
    snakeBodyMatA.opacity = blinkAlpha;
    snakeBodyMatB.opacity = blinkAlpha;

    // 確保身體節點數量足夠（雙色交替）
    const bodyCount = body.length - 1;
    while (snakeSegMeshes.length < bodyCount) {
      const idx = snakeSegMeshes.length;
      const mat = idx % 2 === 0 ? snakeBodyMatA : snakeBodyMatB;
      const m = new THREE.Mesh(segGeo, mat);
      m.castShadow = true;
      m.receiveShadow = true;
      snakeGroup.add(m);
      snakeSegMeshes.push(m);
    }
    for (let i = 0; i < snakeSegMeshes.length; i++) {
      snakeSegMeshes[i].visible = i < bodyCount;
    }

    // 蛇頭位置與心情彈跳
    const hw = _getInterpWorld(body, prevBody, interp, 0);
    const hop = (snakeMood === 'happy' && snakeMoodTimer > 0)
      ? Math.sin((snakeMoodTimer / 700) * Math.PI) * 0.25
      : 0;
    snakeHeadGroup.position.set(hw.x, 0.5 + hop, hw.z);
    snakeHeadWorld.x = hw.x;
    snakeHeadWorld.z = hw.z;

    const targetYaw = {
      up: Math.PI,
      down: 0,
      left: -Math.PI / 2,
      right: Math.PI / 2,
    }[direction] ?? 0;
    snakeHeadGroup.rotation.y = targetYaw;

    // 舌頭偶爾吐信或開心時伸出
    if (snakeTongueMesh) {
      const periodicFlick = Math.sin(animTime * 4) > 0.85;
      snakeTongueMesh.visible = (snakeMood === 'happy' && snakeMoodTimer > 0) || periodicFlick;
    }

    // 暈眩時眼睛縮扁
    const eyeScaleY = (snakeMood === 'dizzy' && snakeMoodTimer > 0) ? 0.25 : 1.0;
    snakeEyeGroups.forEach(eg => { eg.scale.y = eyeScaleY; });

    // Buff 腳底光環
    if (snakeBuffRing) {
      if (buffState && (buffState.double || buffState.slow)) {
        snakeBuffRing.visible = true;
        snakeBuffRing.material.color.set(buffState.double ? '#f1c40f' : '#2ecc71');
        snakeBuffRing.scale.setScalar(1.25 + Math.sin(animTime * 8) * 0.15);
      } else {
        snakeBuffRing.visible = false;
      }
    }

    // 蛇尾微光拖尾（每 90ms 留下一個漸隱小光點）
    const now = Date.now();
    if (!menuMode && now - lastTrailTime > 90 && body.length > 0) {
      lastTrailTime = now;
      const tail = _getInterpWorld(body, prevBody, interp, body.length - 1);
      const tColor = (buffState && buffState.double) ? '#f1c40f' : snakeHeadMat.color.getStyle();
      const mat = new THREE.MeshBasicMaterial({ color: tColor, transparent: true, opacity: 0.55 });
      const mesh = new THREE.Mesh(particleGeo, mat);
      mesh.position.set(tail.x, 0.25, tail.z);
      mesh.scale.setScalar(0.8);
      particleGroup.add(mesh);
      particles.push({
        mesh, vx: 0, vy: 0.4, vz: 0, life: 0.35, maxLife: 0.35, noGravity: true,
      });
    }

    // 蛇身
    for (let i = 1; i < body.length; i++) {
      const sw = _getInterpWorld(body, prevBody, interp, i);
      const mesh = snakeSegMeshes[i - 1];
      const scale = Math.max(0.72, 1 - (i / body.length) * 0.22);
      mesh.scale.setScalar(scale);
      mesh.position.set(sw.x, 0.45 * scale, sw.z);
    }
  }

  function updateRival(body, prevBody, interp, direction, visible, frozen = false) {
    if (!available || !rivalGroup) return;
    if (!visible || !body || body.length === 0) {
      rivalGroup.visible = false;
      return;
    }
    rivalGroup.visible = true;
    if (rivalIceCube) rivalIceCube.visible = frozen;

    const bodyCount = body.length - 1;
    while (rivalSegMeshes.length < bodyCount) {
      const idx = rivalSegMeshes.length;
      const mat = idx % 2 === 0 ? rivalBodyMatA : rivalBodyMatB;
      const m = new THREE.Mesh(segGeo, mat);
      m.castShadow = true;
      m.receiveShadow = true;
      rivalGroup.add(m);
      rivalSegMeshes.push(m);
    }
    for (let i = 0; i < rivalSegMeshes.length; i++) {
      rivalSegMeshes[i].visible = i < bodyCount;
    }

    const hw = _getInterpWorld(body, prevBody, interp, 0);
    rivalHeadGroup.position.set(hw.x, 0.5, hw.z);
    rivalHeadGroup.rotation.y = {
      up: Math.PI,
      down: 0,
      left: -Math.PI / 2,
      right: Math.PI / 2,
    }[direction] ?? 0;

    for (let i = 1; i < body.length; i++) {
      const sw = _getInterpWorld(body, prevBody, interp, i);
      const mesh = rivalSegMeshes[i - 1];
      const scale = Math.max(0.72, 1 - (i / body.length) * 0.22);
      mesh.scale.setScalar(scale);
      mesh.position.set(sw.x, 0.45 * scale, sw.z);
    }
  }

  function updateLetters(tiles, targetChar, difficulty) {
    if (!available) return;

    const sig = tiles.map(t => `${t.x},${t.y},${t.char},${t.isCorrect ? 1 : 0}`).join(';');
    const isEasy = difficulty === Config.DIFFICULTY.EASY;
    const fullSig = `${sig}|${isEasy ? targetChar : ''}`;

    if (letterGroup.userData.sig !== fullSig) {
      letterGroup.userData.sig = fullSig;
      while (letterGroup.children.length > 0) {
        letterGroup.remove(letterGroup.children[0]);
      }
      letterMeshes = [];

      tiles.forEach((tile, idx) => {
        const isTarget = isEasy && tile.isCorrect && tile.char === targetChar;
        const g = new THREE.Group();
        const w = _gridToWorld(tile.x, tile.y);
        g.position.set(w.x, 0, w.z);

        const tex = _getLetterTexture(tile.char, isTarget);
        const mat = new THREE.MeshStandardMaterial({
          map: tex,
          roughness: 0.35,
          metalness: 0.05,
          emissive: isTarget ? new THREE.Color('#f1c40f') : new THREE.Color('#000000'),
          emissiveIntensity: isTarget ? 0.22 : 0,
        });
        const box = new THREE.Mesh(letterBoxGeo, mat);
        box.position.y = 0.48;
        box.castShadow = true;
        box.receiveShadow = true;
        g.add(box);

        let ring = null;
        let pointer = null;
        if (isTarget) {
          const rMat = new THREE.MeshBasicMaterial({
            color: '#f1c40f',
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.85,
          });
          ring = new THREE.Mesh(ringGeo, rMat);
          ring.rotation.x = -Math.PI / 2;
          ring.position.y = 0.04;
          g.add(ring);

          const pMat = new THREE.MeshBasicMaterial({ color: '#f1c40f' });
          pointer = new THREE.Mesh(pointerGeo, pMat);
          pointer.rotation.x = Math.PI; // 朝下指
          pointer.position.y = 1.32;
          g.add(pointer);
        }

        letterGroup.add(g);
        letterMeshes.push({ group: g, box, ring, pointer, phase: idx * 0.9 });
      });
    }
  }

  function updatePowerup(item) {
    if (!available || !powerupGroup) return;
    if (!item) {
      powerupGroup.visible = false;
      return;
    }
    const blinkHide = item.ttl < 2500 && Math.floor(Date.now() / 120) % 2 === 0;
    powerupGroup.visible = !blinkHide;
    const w = _gridToWorld(item.x, item.y);
    powerupGroup.position.set(w.x, 0, w.z);
    const col = Powerups.TYPES[item.type]?.color || '#f1c40f';
    powerupMesh.material.color.set(col);
    powerupMesh.material.emissive.set(col);
    powerupRing.material.color.set(col);
    if (powerupSprite && powerupTexMap[item.type]) {
      powerupSprite.material.map = powerupTexMap[item.type];
      powerupSprite.material.needsUpdate = true;
      powerupMesh.visible = false;
    }
  }

  function spawnShockwave(gx, gy, colorHex) {
    if (!available) return;
    const w = _gridToWorld(gx, gy);
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
    });
    const mesh = new THREE.Mesh(ringGeo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(w.x, 0.05, w.z);
    particleGroup.add(mesh);
    shockwaves.push({ mesh, life: 0.45, maxLife: 0.45 });
  }

  function spawnFireworks() {
    if (!available) return;
    const colors = ['#f1c40f', '#2ecc71', '#3498db', '#ff6b35', '#e84393'];
    for (let burst = 0; burst < 4; burst++) {
      const bx = (Math.random() - 0.5) * 9;
      const by = 4.0 + Math.random() * 2.5;
      const bz = (Math.random() - 0.5) * 10;
      const col = colors[burst % colors.length];
      for (let i = 0; i < 20; i++) {
        const mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 1 });
        const mesh = new THREE.Mesh(particleGeo, mat);
        mesh.position.set(bx, by, bz);
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI;
        const speed = 2.5 + Math.random() * 4.5;
        particleGroup.add(mesh);
        particles.push({
          mesh,
          vx: Math.sin(phi) * Math.cos(theta) * speed,
          vy: Math.cos(phi) * speed + 1.5,
          vz: Math.sin(phi) * Math.sin(theta) * speed,
          life: 1.0 + Math.random() * 0.4,
          maxLife: 1.4,
        });
      }
    }
  }

  function spawnParticles(gx, gy, colorHex, count = 18) {
    if (!available) return;
    const w = _gridToWorld(gx, gy);
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 1,
      });
      const mesh = new THREE.Mesh(particleGeo, mat);
      mesh.position.set(w.x, 0.5, w.z);
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.5 + Math.random() * 3.5;
      particleGroup.add(mesh);
      particles.push({
        mesh,
        vx: Math.cos(angle) * speed,
        vy: 3.0 + Math.random() * 3.5,
        vz: Math.sin(angle) * speed,
        life: 0.65 + Math.random() * 0.25,
        maxLife: 0.9,
      });
    }
  }

  function render(dt, shakeOffset) {
    if (!available || canvasEl.style.display === 'none') return;

    animTime += dt * 0.001;
    if (snakeMoodTimer > 0) {
      snakeMoodTimer = Math.max(0, snakeMoodTimer - dt);
      if (snakeMoodTimer === 0) snakeMood = 'normal';
    }

    // 浮動字母與目標箭頭動畫
    for (const item of letterMeshes) {
      item.box.position.y = 0.48 + Math.sin(animTime * 3.2 + item.phase) * 0.07;
      item.box.rotation.y = Math.sin(animTime * 1.6 + item.phase) * 0.2;
      if (item.ring) {
        const pulse = 1 + Math.sin(animTime * 6) * 0.16;
        item.ring.scale.setScalar(pulse);
        item.ring.material.opacity = 0.55 + Math.sin(animTime * 6) * 0.3;
      }
      if (item.pointer) {
        item.pointer.position.y = 1.32 + Math.sin(animTime * 6) * 0.14;
        item.pointer.rotation.y = animTime * 2.5;
      }
    }

    // 道具寶石旋轉與浮動
    if (powerupGroup && powerupGroup.visible) {
      const bobY = 0.65 + Math.sin(animTime * 4) * 0.1;
      powerupMesh.position.y = bobY;
      powerupMesh.rotation.y = animTime * 2.5;
      if (powerupSprite) powerupSprite.position.y = bobY + 0.05;
      const pScale = 1 + Math.sin(animTime * 6) * 0.15;
      powerupRing.scale.setScalar(pScale);
    }

    // 粒子更新
    const sec = dt * 0.001;
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= sec;
      if (p.life <= 0) {
        particleGroup.remove(p.mesh);
        p.mesh.material.dispose();
        particles.splice(i, 1);
        continue;
      }
      if (!p.noGravity) p.vy -= 12 * sec;
      p.mesh.position.x += p.vx * sec;
      p.mesh.position.y = Math.max(0.08, p.mesh.position.y + p.vy * sec);
      p.mesh.position.z += p.vz * sec;
      p.mesh.rotation.x += 6 * sec;
      p.mesh.rotation.y += 6 * sec;
      const ratio = p.life / p.maxLife;
      p.mesh.scale.setScalar(Math.max(0.1, ratio));
      p.mesh.material.opacity = Math.min(1, ratio * 1.4);
    }

    // 衝擊波光環更新
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.life -= sec;
      if (sw.life <= 0) {
        particleGroup.remove(sw.mesh);
        sw.mesh.material.dispose();
        shockwaves.splice(i, 1);
        continue;
      }
      const progress = 1 - sw.life / sw.maxLife;
      sw.mesh.scale.setScalar(0.6 + progress * 2.8);
      sw.mesh.material.opacity = (1 - progress) * 0.9;
    }

    // 遠景雲朵飄動
    for (const c of clouds) {
      c.group.position.x += c.speed * sec;
      if (c.group.position.x > 24) c.group.position.x = -24;
    }

    // 生態系動態天氣粒子
    if (weatherPoints && weatherPositions) {
      const count = weatherPositions.length / 3;
      for (let i = 0; i < count; i++) {
        const ix = i * 3;
        if (currentBiomeKey === 'snow') {
          weatherPositions[ix + 1] -= 1.8 * sec;
          weatherPositions[ix] += Math.sin(animTime + i) * 0.4 * sec;
          if (weatherPositions[ix + 1] < 0.2) weatherPositions[ix + 1] = 10.5;
        } else if (currentBiomeKey === 'desert') {
          weatherPositions[ix] += 2.6 * sec;
          weatherPositions[ix + 1] += Math.sin(animTime * 2 + i) * 0.3 * sec;
          if (weatherPositions[ix] > 13) weatherPositions[ix] = -13;
        } else {
          // forest / night 螢火蟲與花粉微粒
          weatherPositions[ix] += Math.sin(animTime * 0.8 + i) * 0.4 * sec;
          weatherPositions[ix + 1] += Math.cos(animTime * 1.1 + i * 0.5) * 0.35 * sec;
          if (weatherPositions[ix + 1] < 0.5) weatherPositions[ix + 1] = 8.5;
          if (weatherPositions[ix + 1] > 10.5) weatherPositions[ix + 1] = 1.0;
        }
      }
      weatherPoints.geometry.attributes.position.needsUpdate = true;
    }

    if (menuMode && previewSnakeMode) {
      // 造型圖鑑：適當距離環繞完整 3 節預覽蛇，讓整條蛇完整置中於上方 3D 展示窗
      const angle = animTime * 0.65;
      const centerX = snakeHeadWorld.x;
      const centerZ = snakeHeadWorld.z - 0.8;
      camera.position.set(
        centerX + Math.sin(angle) * 8.2,
        5.2,
        centerZ + Math.cos(angle) * 8.2
      );
      camera.lookAt(centerX, -1.65, centerZ);
    } else if (menuMode) {
      // 主選單背景：緩慢環繞 3D 森林草地棋盤
      const angle = animTime * 0.22;
      camera.position.set(Math.sin(angle) * 16, 18, Math.cos(angle) * 16);
      camera.lookAt(0, 0, 0);
    } else {
      // 遊戲中：微幅跟隨蛇頭（15% 權重），保持完整棋盤在視野內
      const desiredX = snakeHeadWorld.x * 0.15;
      const desiredZ = snakeHeadWorld.z * 0.15 - 1.2;
      const lerpFactor = Math.min(1, dt * 0.005);
      camTarget.x += (desiredX - camTarget.x) * lerpFactor;
      camTarget.z += (desiredZ - camTarget.z) * lerpFactor;

      const sx = (shakeOffset?.x || 0) * 0.03;
      const sy = (shakeOffset?.y || 0) * 0.03;
      camera.position.set(
        camTarget.x + baseCamOffset.x + sx,
        baseCamOffset.y + sy,
        camTarget.z + baseCamOffset.z
      );
      camera.lookAt(camTarget.x, 0, camTarget.z);
    }

    renderer.render(scene, camera);
  }

  return {
    init, isAvailable, resize, setVisible, setMenuMode, setBiome, setSkin,
    triggerSnakeMood, updateSnake, updateRival, updateLetters, updatePowerup,
    spawnParticles, spawnShockwave, spawnFireworks, render,
  };
})();
