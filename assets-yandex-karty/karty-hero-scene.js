import * as THREE from './three.module.min.js';

function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function smoothstep(e0, e1, x) {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
}
function easeOutExpo(t) { return t >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp01(t)); }
function easeOutBack(t, s = 1.55) {
  const x = clamp01(t) - 1;
  return 1 + (s + 1) * x * x * x + s * x * x;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

function roundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  const rr = Math.min(r, w / 2, h / 2);
  s.moveTo(x + rr, y);
  s.lineTo(x + w - rr, y);
  s.quadraticCurveTo(x + w, y, x + w, y + rr);
  s.lineTo(x + w, y + h - rr);
  s.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  s.lineTo(x + rr, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - rr);
  s.lineTo(x, y + rr);
  s.quadraticCurveTo(x, y, x + rr, y);
  return s;
}

function drawCoverImage(ctx, img, x, y, w, h, r) {
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, r);
  ctx.clip();
  if (img && img.complete && img.naturalWidth) {
    const ir = img.naturalWidth / img.naturalHeight;
    const br = w / h;
    let dw = w, dh = h, dx = x, dy = y;
    if (ir > br) { dw = h * ir; dx = x - (dw - w) / 2; }
    else { dh = w / ir; dy = y - (dh - h) / 2; }
    ctx.drawImage(img, dx, dy, dw, dh);
  } else {
    ctx.fillStyle = '#EFE8DD';
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
}

function createMapTexture() {
  const c = document.createElement('canvas');
  c.width = 1400;
  c.height = 960;
  const ctx = c.getContext('2d');

  // Warm paper base
  ctx.fillStyle = '#F5EFE5';
  ctx.fillRect(0, 0, c.width, c.height);

  // Soft parks
  ctx.fillStyle = '#E8E4D6';
  const parks = [
    [90, 90, 260, 170, 28],
    [950, 120, 320, 200, 32],
    [160, 650, 290, 210, 30],
    [1020, 640, 260, 200, 26],
  ];
  for (const [x, y, w, h, r] of parks) {
    drawRoundedRect(ctx, x, y, w, h, r);
    ctx.fill();
  }

  // City blocks (light warm cream with soft drop shadow)
  const blocks = [
    [70, 310, 180, 120], [290, 310, 210, 120], [540, 290, 190, 140], [770, 280, 150, 150],
    [70, 470, 200, 140], [310, 470, 190, 140], [540, 470, 210, 130], [790, 470, 190, 140],
    [1020, 360, 220, 120], [1020, 510, 200, 100],
    [390, 100, 220, 150], [650, 90, 240, 150],
    [500, 650, 230, 170], [770, 650, 210, 170],
  ];
  for (const [x, y, w, h] of blocks) {
    ctx.fillStyle = 'rgba(18,17,16,0.05)';
    drawRoundedRect(ctx, x + 5, y + 7, w, h, 14);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    drawRoundedRect(ctx, x, y, w, h, 14);
    ctx.fill();
    ctx.strokeStyle = 'rgba(18,17,16,0.06)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Streets
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const roads = [
    [[0, 275], [1400, 265], 24],
    [[0, 450], [1400, 450], 26],
    [[0, 630], [1400, 625], 22],
    [[275, 0], [285, 960], 22],
    [[520, 0], [520, 960], 28],
    [[760, 0], [770, 960], 22],
    [[995, 0], [995, 960], 26],
  ];
  for (const [a, b, lw] of roads) {
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.lineWidth = lw + 4;
    ctx.strokeStyle = 'rgba(18,17,16,0.06)';
    ctx.stroke();
    ctx.lineWidth = lw;
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();
  }

  // Subtle street labels
  ctx.fillStyle = 'rgba(18,17,16,0.34)';
  ctx.font = '600 17px Inter, sans-serif';
  ctx.fillText('Малая Бронная ул.', 555, 444);
  ctx.fillText('Тверской бульвар', 295, 260);
  ctx.fillText('Покровка', 1015, 444);

  // Subtle POI dots
  const pois = [
    [160, 360, '#0047FF'], [410, 175, '#0047FF'], [640, 535, '#FF4D00'],
    [870, 725, '#0047FF'], [1120, 415, '#FF4D00'], [380, 540, '#0047FF'],
  ];
  for (const [x, y, col] of pois) {
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = col;
    ctx.globalAlpha = 0.45;
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

const PLACES = [
  {
    name: 'Кофейня «Утро»',
    cat: 'Кофейня · Свежая обжарка',
    rating: '4,9',
    reviews: '142 отзыва',
    time: '7 мин пешком',
    entry: 'Вход с улицы, первый этаж',
    imgKey: 'coffee',
  },
  {
    name: 'Салон «Шёлковые локоны»',
    cat: 'Салон красоты · Уход и укладка',
    rating: '5,0',
    reviews: '128 отзывов',
    time: '5 мин пешком',
    entry: 'Парковка у входа · 10:00-21:00',
    imgKey: 'beauty',
  },
  {
    name: 'Студия «Линия»',
    cat: 'Цветочная мастерская',
    rating: '4,9',
    reviews: '96 отзывов',
    time: '6 мин пешком',
    entry: 'Открыто ежедневно до 22:00',
    imgKey: 'florist',
  },
  {
    name: 'Пекарня «Хлеб и сад»',
    cat: 'Пекарня · Завтраки и выпечка',
    rating: '4,9',
    reviews: '184 отзыва',
    time: '4 мин пешком',
    entry: 'Вход со стороны бульвара',
    imgKey: 'bakery',
  },
];

function drawPlaceCardCanvas(ctx, w, h, place, imgs) {
  ctx.clearRect(0, 0, w, h);

  // Card surface
  drawRoundedRect(ctx, 10, 10, w - 20, h - 20, 44);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = 'rgba(18,17,16,0.08)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Top photo
  drawCoverImage(ctx, imgs[place.imgKey], 28, 28, w - 56, 360, 30);

  // Floating rating pill on photo
  drawRoundedRect(ctx, 48, 48, 162, 54, 27);
  ctx.fillStyle = 'rgba(255,255,255,0.96)';
  ctx.fill();
  ctx.fillStyle = '#FF4D00';
  ctx.font = '900 28px Montserrat, sans-serif';
  ctx.fillText('★', 66, 84);
  ctx.fillStyle = '#121110';
  ctx.font = '900 26px Montserrat, sans-serif';
  ctx.fillText(place.rating, 102, 84);
  ctx.fillStyle = '#5A5651';
  ctx.font = '600 18px Inter, sans-serif';
  ctx.fillText('Топ', 158, 82);

  // Open badge
  drawRoundedRect(ctx, w - 216, 48, 168, 54, 27);
  ctx.fillStyle = '#0047FF';
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 20px Inter, sans-serif';
  ctx.fillText('Открыто', w - 172, 82);

  // Title & category
  ctx.fillStyle = '#121110';
  ctx.font = '900 32px Montserrat, sans-serif';
  ctx.font='900 32px Montserrat, sans-serif';
  while(ctx.measureText(place.name).width > w-68 && parseFloat(ctx.font.split(' ')[1]) > 22){ctx.font='900 '+(parseFloat(ctx.font.split(' ')[1])-1)+'px Montserrat, sans-serif';}
  ctx.fillText(place.name, 34, 442);

  ctx.fillStyle = '#5A5651';
  ctx.font = '600 21px Inter, sans-serif';
  ctx.fillText(place.cat, 34, 478);

  // Stars row
  ctx.fillStyle = '#FF4D00';
  ctx.font = '900 24px Montserrat, sans-serif';
  ctx.fillText('★★★★★', 34, 524);
  ctx.fillStyle = '#121110';
  ctx.font = '700 21px Inter, sans-serif';
  ctx.fillText(place.reviews, 168, 523);

  // Entry info row
  drawRoundedRect(ctx, 32, 550, w - 64, 58, 18);
  ctx.fillStyle = '#FAF6F0';
  ctx.fill();
  ctx.fillStyle = '#0047FF';
  ctx.beginPath();
  ctx.arc(62, 579, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#121110';
  ctx.font = '600 20px Inter, sans-serif';
  ctx.fillText(place.entry, 86, 586);

  // Blue Route CTA bar inside card visual
  drawRoundedRect(ctx, 32, 628, w - 64, 72, 36);
  ctx.fillStyle = '#0047FF';
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 23px Montserrat, sans-serif';
  ctx.fillText('Маршрут  ·  ' + place.time, 74, 672);

  // Arrow circle
  ctx.beginPath();
  ctx.arc(w - 76, 664, 22, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 24px Inter, sans-serif';
  ctx.fillText('↗', w - 85, 672);
}

function createPhotoTileTexture(img, label, rating) {
  const c = document.createElement('canvas');
  c.width = 420;
  c.height = 480;
  const ctx = c.getContext('2d');

  drawRoundedRect(ctx, 6, 6, 408, 468, 34);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = 'rgba(18,17,16,0.08)';
  ctx.lineWidth = 3;
  ctx.stroke();

  drawCoverImage(ctx, img, 22, 22, 376, 346, 24);

  ctx.fillStyle = '#121110';
  ctx.font = '800 24px Montserrat, sans-serif';
  ctx.fillText(label, 28, 412);

  ctx.fillStyle = '#FF4D00';
  ctx.font = '900 22px Montserrat, sans-serif';
  ctx.fillText('★ ' + rating, 28, 448);

  ctx.fillStyle = '#0047FF';
  ctx.font = '700 19px Inter, sans-serif';
  ctx.fillText('Маршрут ↗', 268, 447);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createBadgeTexture(text, sub, accentBg, accentText) {
  const c = document.createElement('canvas');
  c.width = 460;
  c.height = 148;
  const ctx = c.getContext('2d');

  drawRoundedRect(ctx, 8, 8, 444, 132, 42);
  ctx.fillStyle = accentBg || '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = accentBg ? 'rgba(255,255,255,0.22)' : 'rgba(18,17,16,0.09)';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = accentText || '#121110';
  ctx.font = '900 40px Montserrat, sans-serif';
  ctx.fillText(text, 38, sub ? 74 : 88);

  if (sub) {
    ctx.fillStyle = accentBg ? 'rgba(255,255,255,0.88)' : '#5A5651';
    ctx.font = '600 23px Inter, sans-serif';
    ctx.fillText(sub, 38, 112);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createPinMesh(colorHex) {
  const group = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(0, -1.05);
  shape.bezierCurveTo(-0.22, -0.58, -0.78, -0.18, -0.78, 0.34);
  shape.absarc(0, 0.34, 0.78, Math.PI, 0, true);
  shape.bezierCurveTo(0.78, -0.18, 0.22, -0.58, 0, -1.05);

  const hole = new THREE.Path();
  hole.absarc(0, 0.34, 0.3, 0, Math.PI * 2, false);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 5,
    curveSegments: 28,
  });
  geo.center();

  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.28,
    metalness: 0.08,
  });
  const pin = new THREE.Mesh(geo, mat);
  group.add(pin);

  // White inner disk for crisp contrast
  const dotGeo = new THREE.CylinderGeometry(0.31, 0.31, 0.32, 24);
  dotGeo.rotateX(Math.PI / 2);
  const dotMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 });
  const dot = new THREE.Mesh(dotGeo, dotMat);
  dot.position.set(0, 0.16, 0);
  group.add(dot);

  return group;
}

function createNavArrowMesh() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.72);
  shape.lineTo(0.62, -0.62);
  shape.lineTo(0, -0.32);
  shape.lineTo(-0.62, -0.62);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 4,
  });
  geo.center();

  const mat = new THREE.MeshStandardMaterial({
    color: 0x0047ff,
    roughness: 0.25,
    metalness: 0.1,
  });
  return new THREE.Mesh(geo, mat);
}

function createStarMesh(colorHex) {
  const shape = new THREE.Shape();
  const outer = 0.56, inner = 0.24, spikes = 5;
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i * Math.PI) / spikes - Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.18,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 3,
  });
  geo.center();
  return new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.26, metalness: 0.14 })
  );
}

function initKartyHero() {
  const section = document.getElementById('karty-intro');
  const backHost = document.getElementById('kmIntroBack');
  const frontHost = document.getElementById('kmIntroFront');
  const poster = document.getElementById('kmIntroPoster');
  const flash = document.getElementById('kmIntroFlash');
  if (!section || !backHost || !frontHost) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const assetBase = 'assets-yandex-karty/';

  // Load business photos
  const imgKeys = ['coffee', 'beauty', 'florist', 'bakery', 'showroom'];
  const imgs = {};
  let loadedCount = 0;
  const onAssetReadyCallbacks = [];
  imgKeys.forEach((k) => {
    const im = new Image();
    im.crossOrigin = 'anonymous';
    im.onload = () => {
      loadedCount++;
      onAssetReadyCallbacks.forEach((fn) => fn());
    };
    im.src = assetBase + k + '.webp';
    imgs[k] = im;
  });

  // WebGL renderers
  let backRenderer, frontRenderer;
  try {
    backRenderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    frontRenderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch (e) {
    section.classList.add('is-live');
    return;
  }

  let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  backRenderer.setPixelRatio(dpr);
  frontRenderer.setPixelRatio(dpr);
  let lastFrameMs = 0;
  let slowFrames = 0;
  function applyPixelRatio(next) {
    const clamped = Math.max(1, Math.min(1.5, next));
    if (Math.abs(clamped - dpr) < 0.01) return;
    dpr = clamped;
    backRenderer.setPixelRatio(dpr);
    frontRenderer.setPixelRatio(dpr);
    resize();
  }
  function adaptPixelRatio(now) {
    if (lastFrameMs) {
      const dt = now - lastFrameMs;
      if (dt > 28) slowFrames += 1;
      else slowFrames = Math.max(0, slowFrames - 1);
      if (slowFrames >= 10 && dpr > 1) {
        applyPixelRatio(dpr - 0.25);
        slowFrames = 0;
      }
    }
    lastFrameMs = now;
  }
  backRenderer.outputColorSpace = THREE.SRGBColorSpace;
  frontRenderer.outputColorSpace = THREE.SRGBColorSpace;

  backHost.appendChild(backRenderer.domElement);
  frontHost.appendChild(frontRenderer.domElement);

  const backScene = new THREE.Scene();
  const frontScene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 100);
  camera.position.set(0, 0, 14.5);

  function addLights(sc) {
    const amb = new THREE.AmbientLight(0xfff9f0, 1.55);
    sc.add(amb);
    const key = new THREE.DirectionalLight(0xffffff, 1.25);
    key.position.set(6, 9, 12);
    sc.add(key);
    const rim = new THREE.DirectionalLight(0x0047ff, 0.45);
    rim.position.set(-9, -4, 6);
    sc.add(rim);
    const warm = new THREE.DirectionalLight(0xff4d00, 0.38);
    warm.position.set(8, -6, 5);
    sc.add(warm);
  }
  addLights(backScene);
  addLights(frontScene);

  // === BACK SCENE: Tilted 3D City Map + Animated Blue Route ===
  const mapGroup = new THREE.Group();
  backScene.add(mapGroup);

  const mapTex = createMapTexture();
  const slabGeo = new THREE.BoxGeometry(11.6, 7.6, 0.24);
  const slabSideMat = new THREE.MeshStandardMaterial({ color: 0xe6ddd0, roughness: 0.6 });
  const slabTopMat = new THREE.MeshStandardMaterial({ map: mapTex, roughness: 0.65, metalness: 0.02 });
  const mapSlab = new THREE.Mesh(slabGeo, [
    slabSideMat, slabSideMat, slabSideMat, slabSideMat, slabTopMat, slabSideMat
  ]);
  mapGroup.add(mapSlab);

  // Animated 3D Blue Route Curve on top of map
  const routePts = [
    new THREE.Vector3(-4.3, -3.15, 0.2),
    new THREE.Vector3(-2.6, -3.15, 0.2),
    new THREE.Vector3(-1.3, -2.85, 0.2),
    new THREE.Vector3(0.4, -2.85, 0.2),
    new THREE.Vector3(1.5, -2.45, 0.2),
    new THREE.Vector3(2.9, -2.45, 0.2),
  ];
  const routeCurve = new THREE.CatmullRomCurve3(routePts);
  const routeTubeGeo = new THREE.TubeGeometry(routeCurve, 96, 0.095, 10, false);
  const routeMat = new THREE.MeshStandardMaterial({
    color: 0x0047ff,
    emissive: 0x0033cc,
    emissiveIntensity: 0.28,
    roughness: 0.25,
  });
  const routeMesh = new THREE.Mesh(routeTubeGeo, routeMat);
  mapGroup.add(routeMesh);

  // Moving navigator orb along route
  const navOrb = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 20, 20),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x0047ff, emissiveIntensity: 0.7 })
  );
  mapGroup.add(navOrb);

  // Pulse rings at destination on map
  const destPt = routePts[routePts.length - 1];
  const rings = [];
  for (let i = 0; i < 2; i++) {
    const rGeo = new THREE.RingGeometry(0.28, 0.37, 36);
    const rMat = new THREE.MeshBasicMaterial({
      color: 0xff4d00,
      transparent: true,
      opacity: 0.5,
      side: THREE.DoubleSide,
    });
    const rMesh = new THREE.Mesh(rGeo, rMat);
    rMesh.position.set(destPt.x, destPt.y, 0.16);
    mapGroup.add(rMesh);
    rings.push(rMesh);
  }

  // === FRONT SCENE: Rising 3D Business Card + Big Pin + Floating Photos & Badges ===
  // 1. Main 3D Business Card
  const cardCanvas = document.createElement('canvas');
  cardCanvas.width = 560;
  cardCanvas.height = 730;
  const cardCtx = cardCanvas.getContext('2d');
  const cardTex = new THREE.CanvasTexture(cardCanvas);
  cardTex.colorSpace = THREE.SRGBColorSpace;
  cardTex.anisotropy = 8;

  let activePlaceIdx = 0;
  function redrawCard() {
    drawPlaceCardCanvas(cardCtx, cardCanvas.width, cardCanvas.height, PLACES[activePlaceIdx], imgs);
    cardTex.needsUpdate = true;
  }
  redrawCard();
  onAssetReadyCallbacks.push(redrawCard);

  const cardGroup = new THREE.Group();
  const cardW = 3.25, cardH = 4.24;
  const cardBodyGeo = new THREE.ExtrudeGeometry(roundedRectShape(cardW, cardH, 0.28), {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.02,
    bevelSegments: 3,
  });
  cardBodyGeo.center();
  const cardBody = new THREE.Mesh(
    cardBodyGeo,
    new THREE.MeshStandardMaterial({ color: 0xf7f2ea, roughness: 0.32, metalness: 0.06 })
  );
  cardGroup.add(cardBody);

  const cardFace = new THREE.Mesh(
    new THREE.PlaneGeometry(cardW - 0.04, cardH - 0.04),
    new THREE.MeshBasicMaterial({ map: cardTex, transparent: true })
  );
  cardFace.position.z = 0.115;
  cardGroup.add(cardFace);
  frontScene.add(cardGroup);

  // 2. Hero Orange 3D Pin
  const bigPin = createPinMesh(0xff4d00);
  bigPin.scale.setScalar(1.05);
  frontScene.add(bigPin);

  // 3. Secondary Blue Navigator Arrow
  const navArrow = createNavArrowMesh();
  navArrow.scale.setScalar(0.88);
  frontScene.add(navArrow);

  // 4. Floating Photo Cards (real business photos)
  const photoConfigs = [
    { key: 'beauty', label: 'Салон красоты', rating: '5,0', pos: [-5.15, 1.35, 0.6], mPos: [-2.1, -0.35, 0.3], rot: [0.08, 0.22, 0.14], scale: 1.0 },
    { key: 'florist', label: 'Цветочная студия', rating: '4,9', pos: [-4.65, -1.75, 0.9], mPos: [-1.85, -2.6, 0.5], rot: [-0.06, 0.18, -0.11], scale: 0.92 },
    { key: 'showroom', label: 'Шоурум одежды', rating: '4,9', pos: [1.15, 2.35, 0.4], mPos: [2.05, -0.45, 0.2], rot: [0.05, -0.16, -0.09], scale: 0.78 },
  ];
  const photoTiles = photoConfigs.map((cfg) => {
    const g = new THREE.Group();
    const w = 1.95, h = 2.22;
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, 0.08),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 })
    );
    g.add(base);
    const faceMat = new THREE.MeshBasicMaterial({ map: createPhotoTileTexture(imgs[cfg.key], cfg.label, cfg.rating), transparent: true });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.02, h - 0.02), faceMat);
    face.position.z = 0.045;
    g.add(face);
    g.scale.setScalar(cfg.scale);
    frontScene.add(g);

    onAssetReadyCallbacks.push(() => {
      faceMat.map = createPhotoTileTexture(imgs[cfg.key], cfg.label, cfg.rating);
      faceMat.needsUpdate = true;
    });

    return { group: g, cfg };
  });

  // 5. Floating 3D Notification Badges
  const badgeConfigs = [
    { text: '★ 4,9 · 128', sub: 'Новых отзывов', bg: '#FFFFFF', fg: '#121110', pos: [5.35, 2.25, 1.55], mPos: [1.75, -0.25, 1.2], rot: [0.04, -0.18, 0.1] },
    { text: '+1 маршрут', sub: 'Прямо к двери', bg: '#FF4D00', fg: '#FFFFFF', pos: [-2.85, -2.55, 1.45], mPos: [-1.55, -3.45, 1.15], rot: [-0.04, 0.16, -0.07] },
    { text: '7 мин пешком', sub: 'Вход отмечен', bg: '#0047FF', fg: '#FFFFFF', pos: [5.15, -2.25, 1.55], mPos: [1.6, -3.55, 1.15], rot: [0.05, -0.16, -0.08] },
  ];
  const badges = badgeConfigs.map((cfg) => {
    const g = new THREE.Group();
    const w = 2.45, h = 0.8;
    const tex = createBadgeTexture(cfg.text, cfg.sub, cfg.bg, cfg.fg);
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, 0.12),
      new THREE.MeshStandardMaterial({ color: cfg.bg === '#FFFFFF' ? 0xffffff : new THREE.Color(cfg.bg), roughness: 0.3 })
    );
    g.add(body);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.02, h - 0.02), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
    face.position.z = 0.065;
    g.add(face);
    frontScene.add(g);
    return { group: g, cfg };
  });

  // 6. Floating 3D Stars
  const stars = [
    { mesh: createStarMesh(0xff4d00), pos: [-3.7, 2.55, 0.7], mPos: [-1.9, 0.55, 0.4], s: 0.65, phase: 0.4 },
    { mesh: createStarMesh(0x0047ff), pos: [5.55, -0.25, 0.8], mPos: [2.1, -1.45, 0.5], s: 0.55, phase: 2.1 },
    { mesh: createStarMesh(0xff4d00), pos: [0.45, -2.55, 0.6], mPos: [0.2, -3.9, 0.4], s: 0.5, phase: 3.7 },
  ];
  stars.forEach((st) => {
    st.mesh.scale.setScalar(st.s);
    frontScene.add(st.mesh);
  });

  // Sizing
  let isMobile = false;
  function resize() {
    const rect = section.getBoundingClientRect();
    const w = Math.max(300, Math.round(rect.width));
    const h = Math.max(400, Math.round(rect.height));
    isMobile = window.innerWidth <= 960;
    camera.aspect = w / h;
    camera.fov = isMobile ? 46 : 36;
    camera.position.z = isMobile ? 16.5 : 14.5;
    camera.updateProjectionMatrix();
    backRenderer.setSize(w, h, false);
    frontRenderer.setSize(w, h, false);
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  // Scroll progress for smooth handoff
  let scrollP = 0;
  function updateScroll() {
    const rect = section.getBoundingClientRect();
    const h = Math.max(1, rect.height);
    scrollP = clamp01(-rect.top / (h * 0.85));
  }
  window.addEventListener('scroll', () => { updateScroll(); if (scrollP < 1 && isVisible && !document.hidden) { renderFrame(performance.now()); } }, { passive: true });
  updateScroll();

  document.fonts.ready.then(() => {
    const t = section.querySelector('.km-title');
    if (t) delete t.dataset.fit;
  });

  // Visibility pause: cancel the frame loop completely while off-screen or hidden
  let isVisible = true;
  let pageVisible = document.visibilityState !== 'hidden';
  let loopOn = false;
  let rafId = 0;
  const io = new IntersectionObserver((entries) => {
    isVisible = entries[0] ? entries[0].isIntersecting : true;
    if (isVisible && pageVisible) renderFrame(performance.now());
    syncLoop();
  }, { rootMargin: '60px 0px', threshold: 0 });
  io.observe(section);
  document.addEventListener('visibilitychange', () => {
    pageVisible = document.visibilityState !== 'hidden';
    if (pageVisible && isVisible) renderFrame(performance.now());
    syncLoop();
  });

  const startTime = performance.now();
  let boomFired = false;
  let lastPlaceSwitch = 0;
  let elapsedBase = 0;
  let runStarted = startTime;
  let clockRunning = true;

  function sceneMs(now) {
    return elapsedBase + (clockRunning ? Math.max(0, now - runStarted) : 0);
  }
  function pauseClock(now) {
    if (!clockRunning) return;
    elapsedBase += Math.max(0, now - runStarted);
    clockRunning = false;
  }
  function resumeClock(now) {
    if (clockRunning) return;
    runStarted = now;
    clockRunning = true;
  }

  function renderFrame(now) {
    const elapsed = reducedMotion ? 2.5 : Math.max(0, sceneMs(now) / 1000);

    // Periodic business card switch
    if (!reducedMotion && sceneMs(now) - lastPlaceSwitch > 4200) {
      lastPlaceSwitch = sceneMs(now);
      activePlaceIdx = (activePlaceIdx + 1) % PLACES.length;
      redrawCard();
    }

    // Intro choreography
    const mapIn = easeOutExpo(elapsed / 0.72);
    const routeDraw = smoothstep(0.08, 0.72, elapsed);
    const boomT = clamp01((elapsed - 0.68) / 0.65);
    const boomPop = easeOutBack(boomT, 1.45);

    if (!boomFired && elapsed >= 0.68) {
      boomFired = true;
      section.classList.add('is-live');
      if (!reducedMotion) {
        section.classList.add('is-boom');
        setTimeout(() => section.classList.remove('is-boom'), 420);
      }
    }

    if (flash && !reducedMotion) {
      const f = elapsed >= 0.68 && elapsed < 1.12 ? Math.sin(clamp01((elapsed - 0.68) / 0.44) * Math.PI) * 0.55 : 0;
      flash.style.opacity = f.toFixed(3);
    }

    // Scroll exit factor
    const sp = reducedMotion ? 0 : scrollP;

    // Poster subtle lift on scroll
    if (poster && !reducedMotion) {
      poster.style.transform = 'translate3d(0,' + (-sp * 42).toFixed(1) + 'px,0)';
      poster.style.opacity = (1 - sp * 0.55).toFixed(3);
    }

    // 1. Map slab in back scene
    mapGroup.position.set(
      isMobile ? 0 : 0.35,
      (isMobile ? -2.2 : -0.35) - (1 - mapIn) * 2.2 + sp * 1.4,
      -2.4 - sp * 1.8
    );
    mapGroup.rotation.set(
      lerp(-0.92, -0.58, mapIn) - sp * 0.2,
      lerp(-0.18, -0.06, mapIn),
      lerp(0.14, 0.08, mapIn)
    );
    const mapScale = (isMobile ? 0.62 : 1.04) * lerp(0.84, 1, mapIn);
    mapGroup.scale.setScalar(mapScale);

    // Route progress (TubeGeometry drawRange)
    const totalIdx = routeTubeGeo.index ? routeTubeGeo.index.count : 0;
    if (totalIdx) {
      routeTubeGeo.setDrawRange(0, Math.floor(totalIdx * routeDraw));
    }

    // Moving navigator orb along curve
    const orbT = reducedMotion ? 0.62 : ((elapsed * 0.32) % 1);
    const orbPos = routeCurve.getPointAt(clamp01(Math.min(orbT, Math.max(0.01, routeDraw))));
    navOrb.position.copy(orbPos);
    navOrb.visible = routeDraw > 0.05;

    // Destination pulse rings
    rings.forEach((r, idx) => {
      const p = reducedMotion ? (idx === 0 ? 0.45 : 0.8) : ((elapsed * 0.7 + idx * 0.5) % 1);
      const sc = 0.7 + p * 2.6;
      r.scale.setScalar(sc);
      r.material.opacity = (1 - p) * 0.55 * boomT;
    });

    // 2. Main 3D Business Card
    const cardTargetX = isMobile ? 0 : 3.25;
    const cardTargetY = isMobile ? -1.65 : -0.1;
    const cardScale = (isMobile ? 0.86 : 0.92) * lerp(0.25, 1, boomPop) * (1 - sp * 0.14);
    cardGroup.position.set(
      cardTargetX * (1 - sp * 0.28),
      cardTargetY - (1 - boomPop) * 2.6 + Math.sin(elapsed * 1.45) * 0.12 - sp * 1.2,
      0.95 - sp * 0.6
    );
    cardGroup.rotation.set(
      0.06 + Math.sin(elapsed * 1.1) * 0.03,
      (isMobile ? -0.06 : -0.26) + Math.cos(elapsed * 0.9) * 0.05,
      (isMobile ? 0.02 : 0.05) + Math.sin(elapsed * 1.2) * 0.02
    );
    cardGroup.scale.setScalar(Math.max(0.001, cardScale));

    // 3. Big Orange Pin
    const pinX = isMobile ? -2.05 : -3.45;
    const pinY = isMobile ? 0.35 : 2.1;
    bigPin.position.set(
      pinX * (1 - sp * 0.35),
      pinY + (1 - boomPop) * 2.8 + Math.sin(elapsed * 2.1 + 0.5) * 0.14 - sp * 0.9,
      1.4
    );
    bigPin.rotation.set(
      0.12,
      0.32 + Math.sin(elapsed * 1.3) * 0.16,
      -0.14 + Math.cos(elapsed * 1.6) * 0.05
    );
    bigPin.scale.setScalar(Math.max(0.001, (isMobile ? 0.72 : 1.04) * lerp(0.1, 1, boomPop)));

    // 4. Blue Navigator Arrow
    navArrow.position.set(
      (isMobile ? 2.1 : 5.35) * (1 - sp * 0.3),
      (isMobile ? 0.45 : 0.55) + Math.cos(elapsed * 1.9) * 0.14 - sp * 0.8,
      1.25
    );
    navArrow.rotation.set(0.15, -0.35 + Math.sin(elapsed * 1.4) * 0.14, -0.38);
    navArrow.scale.setScalar(Math.max(0.001, (isMobile ? 0.56 : 0.82) * lerp(0.1, 1, boomPop)));

    // 5. Floating Photo Tiles
    photoTiles.forEach((pt, idx) => {
      const p = isMobile ? pt.cfg.mPos : pt.cfg.pos;
      const delayT = clamp01((elapsed - 0.72 - idx * 0.07) / 0.62);
      const pop = easeOutBack(delayT, 1.35);
      const s = (isMobile ? pt.cfg.scale * 0.58 : pt.cfg.scale) * pop * (1 - sp * 0.25);
      pt.group.position.set(
        lerp(0, p[0], pop) * (1 - sp * 0.32),
        lerp(-0.5, p[1], pop) + Math.sin(elapsed * 1.3 + idx * 1.7) * 0.12 - sp * 1.0,
        p[2]
      );
      pt.group.rotation.set(
        pt.cfg.rot[0] + Math.sin(elapsed * 1.0 + idx) * 0.03,
        pt.cfg.rot[1] + Math.cos(elapsed * 0.85 + idx) * 0.04,
        pt.cfg.rot[2]
      );
      pt.group.scale.setScalar(Math.max(0.001, s));
    });

    // 6. Floating Badges
    badges.forEach((b, idx) => {
      const p = isMobile ? b.cfg.mPos : b.cfg.pos;
      const delayT = clamp01((elapsed - 0.78 - idx * 0.08) / 0.58);
      const pop = easeOutBack(delayT, 1.4);
      const s = (isMobile ? 0.62 : 0.96) * pop * (1 - sp * 0.22);
      b.group.position.set(
        lerp(0.8, p[0], pop) * (1 - sp * 0.3),
        lerp(0, p[1], pop) + Math.cos(elapsed * 1.5 + idx * 2.1) * 0.1 - sp * 0.9,
        p[2]
      );
      b.group.rotation.set(b.cfg.rot[0], b.cfg.rot[1], b.cfg.rot[2] + Math.sin(elapsed * 1.2 + idx) * 0.03);
      b.group.scale.setScalar(Math.max(0.001, s));
    });

    // 7. Floating Stars
    stars.forEach((st, idx) => {
      const p = isMobile ? st.mPos : st.pos;
      const pop = easeOutBack(clamp01((elapsed - 0.82 - idx * 0.06) / 0.55), 1.4);
      st.mesh.position.set(
        p[0] * (1 - sp * 0.3),
        p[1] + Math.sin(elapsed * 2.0 + st.phase) * 0.14 - sp * 0.8,
        p[2]
      );
      st.mesh.rotation.set(0.2, elapsed * (reducedMotion ? 0 : 0.8) + st.phase, 0.15);
      st.mesh.scale.setScalar(Math.max(0.001, (isMobile ? st.s * 0.65 : st.s) * pop));
    });


    // Separate the poster from all foreground objects using screen coordinates.
    {
      const W = section.clientWidth, H = section.clientHeight;
      const titleEl = section.querySelector('.km-title');
      const titleMaxW = W * (isMobile ? .84 : .435);
      const titleMaxH = H * (isMobile ? .30 : .70);
      const fitKey = [W,H,document.fonts.status].join(':');
      if (titleEl && titleEl.dataset.fit !== fitKey) {
        titleEl.style.removeProperty('--fit');
        section.style.setProperty('--km-fit','1');
        const lines = [...titleEl.children];
        const naturalW = Math.max(...lines.map(l => l.offsetWidth));
        const naturalH = titleEl.offsetHeight;
        const fit = Math.min(titleMaxW / naturalW, titleMaxH / naturalH, isMobile ? 1.25 : 1.08);
        section.style.setProperty('--km-fit', fit.toFixed(4));
        titleEl.dataset.fit = fitKey;
      }

      function place(o, x, y, z, size, base, pop, phase, axis='h') {
        const unit = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * (camera.position.z-z) / H;
        const floatY = reducedMotion ? 0 : Math.sin(elapsed*1.25+phase)*Math.min(4,H*.005);
        const entryY = (1-clamp01(pop))*H*.025;
        const px = x*W;
        const py = y*H + floatY + entryY - sp*H*.08;
        o.position.set((px-W/2)*unit,(H/2-py)*unit,z);
        o.scale.setScalar(Math.max(.001,size*unit/base*pop));
      }

      // Use height fractions constrained by available width on narrower screens.
      const sizeH = (hf, wf, aspect) => Math.min(H*hf, W*wf/aspect);
      const cardIn = clamp01(boomPop);
      if (!isMobile) {
        place(cardGroup,.765,.49,.95,sizeH(.65,.215,cardW/cardH),cardH,cardIn,0);
        place(bigPin,.095,.185,1.4,sizeH(.25,.10,.76),2.3,cardIn,.5);
        place(navArrow,.935,.60,1.25,sizeH(.11,.06,1),1.6,cardIn,1);
        const ph = [
          [.095,.495,.30,.125],
          [.095,.800,.27,.125],
          [.925,.285,.27,.105]
        ];
        photoTiles.forEach((pt,i)=>{
          const p=ph[i], d=clamp01((elapsed-.72-i*.07)/.62);
          place(pt.group,p[0],p[1],.6,sizeH(p[2],p[3],1.95/2.22),2.22,d, i*1.7);
        });
        const bh=[
          [.765,.078,.145],
          [.405,.905,.155],
          [.775,.900,.160]
        ];
        badges.forEach((b,i)=>{
          const p=bh[i], d=clamp01((elapsed-.78-i*.08)/.58);
          place(b.group,p[0],p[1],1.2,Math.min(W*p[2],310)/(2.45/.8),.8,d,i*2);
        });
        const sh=[[.415,.075,.065],[.94,.775,.065],[.595,.905,.05]];
        stars.forEach((st,i)=>{
          const p=sh[i],d=clamp01((elapsed-.82-i*.06)/.55);
          place(st.mesh,p[0],p[1],.7,sizeH(p[2],.035,1),1.25,d,st.phase);
        });
      } else {
        place(cardGroup,.50,.615,.95,sizeH(.435,.535,cardW/cardH),cardH,cardIn,0);
        place(bigPin,.12,.425,1.4,sizeH(.115,.15,.76),2.3,cardIn,.5);
        place(navArrow,.885,.425,1.25,sizeH(.07,.12,1),1.6,cardIn,1);
        const ph=[
          [.145,.595,.215,.23],
          [.19,.815,.19,.22],
          [.86,.595,.215,.23]
        ];
        photoTiles.forEach((pt,i)=>{
          const p=ph[i],d=clamp01((elapsed-.72-i*.07)/.62);
          place(pt.group,p[0],p[1],i===1?.4:.6,sizeH(p[2],p[3],1.95/2.22),2.22,d,i*1.7);
        });
        const bh=[
          [.81,.805,.34],
          [.275,.942,.43],
          [.735,.942,.43]
        ];
        badges.forEach((b,i)=>{
          const p=bh[i],d=clamp01((elapsed-.78-i*.08)/.58);
          place(b.group,p[0],p[1],1.2,W*p[2]/(2.45/.8),.8,d,i*2);
        });
        stars.forEach((st,i)=>{st.mesh.visible=false;});
      }
      if(!isMobile) stars.forEach(st=>st.mesh.visible=true);
    }

    backRenderer.render(backScene, camera);
    frontRenderer.render(frontScene, camera);
  }

  function shouldRun() {
    return !reducedMotion && isVisible && pageVisible;
  }
  function stopLoop() {
    loopOn = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    lastFrameMs = 0;
    pauseClock(performance.now());
  }
  function startLoop() {
    if (loopOn || !shouldRun()) return;
    resumeClock(performance.now());
    loopOn = true;
    rafId = requestAnimationFrame(loop);
  }
  function syncLoop() {
    if (shouldRun()) startLoop();
    else stopLoop();
  }
  function loop(now) {
    if (!loopOn) {
      rafId = 0;
      return;
    }
    rafId = requestAnimationFrame(loop);
    if (!isVisible || !pageVisible) return;
    renderFrame(now);
    adaptPixelRatio(now);
  }

  if (reducedMotion) {
    renderFrame(performance.now());
    onAssetReadyCallbacks.push(() => renderFrame(performance.now()));
  } else {
    syncLoop();
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initKartyHero, { once: true });
} else {
  initKartyHero();
}
