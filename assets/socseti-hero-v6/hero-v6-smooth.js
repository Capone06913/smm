import * as THREE from './three.module.min.js';

function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function smoothstep(e0, e1, x) {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
}
function easeOutExpo(t) { return t >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp01(t)); }
function easeOutBack(t, s = 1.65) {
  const x = clamp01(t) - 1;
  return 1 + (s + 1) * x * x * x + s * x * x;
}

function cubicBezier(x1, y1, x2, y2) {
  return function (x) {
    x = clamp01(x);
    if (x === 0 || x === 1) return x;
    let lo = 0, hi = 1, t = x;
    for (let i = 0; i < 18; i++) {
      t = (lo + hi) / 2;
      const v = 3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t;
      if (v < x) lo = t; else hi = t;
    }
    return 3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t;
  };
}
const easeOutSoft = cubicBezier(.16, 1, .3, 1);

// A damped spring with a single subtle overshoot.
function softSpring(t) {
  t = clamp01(t);
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const u = 1 - Math.pow(1 - t, 1.35);
  const raw = (v) => 1 - Math.exp(-6.8 * v) * (Math.cos(5.4 * v) + .55 * Math.sin(5.4 * v));
  return raw(u) + (1 - raw(1)) * smoothstep(.7, 1, u);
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

function roundedFaceGeometry(w, h, r) {
  const g = new THREE.ShapeGeometry(roundedRectShape(w, h, r), 32);
  const pos = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5);
  }
  uv.needsUpdate = true;
  return g;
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

function loadImg(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function createPunchyStudioEnv(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0xDCD5CA);

  const addPanel = (color, w, h, pos, rot, intensity = 1) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide })
    );
    m.position.set(pos[0], pos[1], pos[2]);
    m.rotation.set(rot[0], rot[1], rot[2]);
    envScene.add(m);
  };

  addPanel(0xFFFFFF, 9, 6, [-6, 8, 7], [0.6, 0.5, 0], 2.2);
  addPanel(0xFFFFFF, 12, 1.5, [0, 10, 1], [Math.PI / 2, 0, 0], 2.4);
  addPanel(0x1E1C1A, 10, 8, [9, 0, -5], [0, -Math.PI / 2.2, 0], 1.0);
  addPanel(0xFF7A38, 6, 4, [7, -2, 4], [0, -1.2, 0], 1.2);
  addPanel(0x3B74FF, 6, 4, [-8, -1, -4], [0, 1.3, 0], 1.1);

  const rt = pmrem.fromScene(envScene, 0.03);
  pmrem.dispose();
  return rt.texture;
}

function makeShockwaveTex(c1, c2, c3) {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = S; c.height = S;
  const ctx = c.getContext('2d');
  const cx = S / 2, cy = S / 2, r = S / 2;
  const g = ctx.createRadialGradient(cx, cy, r * 0.70, cx, cy, r);
  g.addColorStop(0.0, 'rgba(255,255,255,0)');
  g.addColorStop(0.42, c1);
  g.addColorStop(0.64, c2);
  g.addColorStop(0.78, c3);
  g.addColorStop(1.0, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeEdgeGlowTex() {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = S; c.height = S;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2 - 2);
  g.addColorStop(0.0, 'rgba(255,77,0,0.90)');
  g.addColorStop(0.35, 'rgba(255,95,20,0.66)');
  g.addColorStop(0.62, 'rgba(255,120,60,0.20)');
  g.addColorStop(0.76, 'rgba(0,71,255,0.14)');
  g.addColorStop(1.0, 'rgba(0,71,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeBrandTileTex(logoImg, bgHex, rimHex = 'rgba(255,255,255,0.42)') {
  const S = 1024;
  const c = document.createElement('canvas');
  c.width = S; c.height = S;
  const ctx = c.getContext('2d');
  ctx.scale(2, 2);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 512);

  if (logoImg) {
    // Fill the underlying tile first so differently rounded logo corners never form a second edge.
    ctx.drawImage(logoImg, 0, 0, 512, 512);
  }

  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0.0, 'rgba(255,255,255,0.20)');
  grad.addColorStop(0.28, 'rgba(255,255,255,0.03)');
  grad.addColorStop(0.68, 'rgba(0,0,0,0)');
  grad.addColorStop(1.0, 'rgba(0,0,0,0.16)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = rimHex;
  ctx.lineWidth = 5;
  drawRoundedRect(ctx, 10, 10, 492, 492, 112);
  ctx.stroke();

  ctx.save();
  ctx.globalCompositeOperation = 'destination-in';
  drawRoundedRect(ctx, 0, 0, 512, 512, 120);
  ctx.fillStyle = '#fff';
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// High-contrast 3D notification popup bubble attached above brand icons
function makeNotifTex(label, dotHex) {
  const W = 540, H = 124;
  const M = 40;
  const c = document.createElement('canvas');
  c.width = (W + M * 2) * 2; c.height = (H + M * 2) * 2;
  c.getContext('2d').setTransform(2, 0, 0, 2, M * 2, M * 2);
  const ctx = c.getContext('2d');

  ctx.clearRect(0, 0, W, H);

  // Soft shadow
  ctx.save();
  ctx.shadowColor = 'rgba(18,17,16,0.22)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, 14, 12, W - 28, H - 30, 46);
  ctx.fill();
  ctx.restore();

  // Border
  ctx.strokeStyle = dotHex;
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, 14, 12, W - 28, H - 30, 46);
  ctx.stroke();

  // Live accent dot
  ctx.fillStyle = dotHex;
  ctx.beginPath();
  ctx.arc(58, (H - 6) / 2, 13, 0, Math.PI * 2);
  ctx.fill();

  // Text
  ctx.fillStyle = '#121110';
  ctx.font = '800 32px Montserrat, Inter, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 88, (H - 4) / 2);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

class ReactionBadgeTex {
  constructor(kind, baseCount, suffix, accentHex, inverted = false) {
    this.kind = kind;
    this.baseCount = baseCount;
    this.suffix = suffix;
    this.accentHex = accentHex;
    this.inverted = inverted;
    this.W = 512;
    this.H = inverted ? 512 : 216;
    this.canvas = document.createElement('canvas');
    this.canvas.width = this.W;
    this.canvas.height = this.H;
    this.ctx = this.canvas.getContext('2d');
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = 8;
    this.lastVal = -1;
    this.draw(0);
  }

  draw(delta) {
    const val = this.baseCount + delta;
    if (val === this.lastVal) return;
    this.lastVal = val;
    const ctx = this.ctx, W = this.W, H = this.H;

    const bg = ctx.createLinearGradient(0, 0, 0, H);
    if (this.inverted) {
      bg.addColorStop(0, '#FF5A0A');
      bg.addColorStop(1, '#E63D00');
    } else {
      bg.addColorStop(0, '#FFFFFF');
      bg.addColorStop(1, '#F2ECE3');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    if (this.kind === 'plus') {
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 236px Montserrat, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('+' + val, W / 2, H / 2 + 12);
    } else {
      const ix = 94, iy = H / 2;
      ctx.save();
      ctx.translate(ix, iy);
      ctx.fillStyle = this.accentHex;
      ctx.strokeStyle = this.accentHex;
      ctx.lineWidth = 11;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (this.kind === 'like') {
        ctx.beginPath();
        ctx.moveTo(0, 34);
        ctx.bezierCurveTo(-44, 6, -46, -28, -22, -34);
        ctx.bezierCurveTo(-6, -38, 0, -21, 0, -17);
        ctx.bezierCurveTo(0, -21, 6, -38, 22, -34);
        ctx.bezierCurveTo(46, -28, 44, 6, 0, 34);
        ctx.fill();
      } else if (this.kind === 'comment') {
        drawRoundedRect(ctx, -36, -29, 72, 48, 16);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-12, 18); ctx.lineTo(-24, 36); ctx.lineTo(6, 18);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(-17, -11, 34, 6);
        ctx.fillRect(-17, 1, 22, 6);
      } else if (this.kind === 'repost') {
        ctx.beginPath();
        ctx.moveTo(6, -30); ctx.lineTo(38, -2); ctx.lineTo(6, 26); ctx.lineTo(6, 10);
        ctx.bezierCurveTo(-18, 10, -30, 18, -38, 32);
        ctx.bezierCurveTo(-34, -2, -16, -16, 6, -16);
        ctx.closePath(); ctx.fill();
      } else if (this.kind === 'views') {
        ctx.beginPath();
        ctx.moveTo(-42, 0);
        ctx.quadraticCurveTo(0, -34, 42, 0);
        ctx.quadraticCurveTo(0, 34, -42, 0);
        ctx.closePath(); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      const txt = this.suffix ? (val / 10).toFixed(1).replace('.', ',') + ' ' + this.suffix : String(val);
      ctx.fillStyle = '#121110';
      ctx.font = '900 72px Montserrat, Inter, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(txt, 162, H / 2 + 4);
    }

    ctx.strokeStyle = this.inverted ? 'rgba(255,255,255,0.32)' : 'rgba(18,17,16,0.10)';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, W - 6, H - 6);

    ctx.save();
    ctx.globalCompositeOperation = 'destination-in';
    if (this.kind === 'plus') {
      ctx.beginPath(); ctx.arc(W / 2, H / 2, W / 2, 0, Math.PI * 2);
    } else {
      drawRoundedRect(ctx, 0, 0, W, H, H / 2 * 0.94);
    }
    ctx.fillStyle = '#fff'; ctx.fill();
    ctx.restore();

    this.texture.needsUpdate = true;
  }
}

// Ultra-crisp high-res 768x960 post card texture (zero haze, sharp faces, portrait-aware crop!)
function makePostCardTex(photoImg, brand, sub, likes, comments, badgeHex, portraitBias = 0.22) {
  const W = 768, H = 960;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);

  const pad = 34;
  ctx.save();
  ctx.beginPath();
  ctx.arc(pad + 34, pad + 34, 34, 0, Math.PI * 2);
  ctx.clip();
  if (photoImg) ctx.drawImage(photoImg, pad, pad, 68, 68);
  ctx.restore();

  ctx.fillStyle = '#121110';
  ctx.font = '800 36px Montserrat, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(brand, pad + 88, pad + 4);

  ctx.fillStyle = '#5A5651';
  ctx.font = '600 25px Inter, sans-serif';
  ctx.fillText(sub, pad + 88, pad + 46);

  ctx.fillStyle = badgeHex;
  ctx.beginPath();
  ctx.arc(W - pad - 16, pad + 34, 15, 0, Math.PI * 2);
  ctx.fill();

  const imgY = pad + 94, imgH = 668;
  ctx.save();
  drawRoundedRect(ctx, pad, imgY, W - pad * 2, imgH, 28);
  ctx.clip();
  if (photoImg) {
    const ar = photoImg.width / photoImg.height;
    const tr = (W - pad * 2) / imgH;
    let sx = 0, sy = 0, sw = photoImg.width, sh = photoImg.height;
    if (ar > tr) {
      sw = photoImg.height * tr;
      sx = (photoImg.width - sw) / 2;
    } else {
      sh = photoImg.width / tr;
      sy = (photoImg.height - sh) * portraitBias;
    }
    ctx.filter = 'contrast(1.07) saturate(1.10)';
    ctx.drawImage(photoImg, sx, sy, sw, sh, pad, imgY, W - pad * 2, imgH);
    ctx.filter = 'none';
  } else {
    ctx.fillStyle = '#EFE8DD';
    ctx.fillRect(pad, imgY, W - pad * 2, imgH);
  }
  ctx.restore();

  const fy = imgY + imgH + 46;
  ctx.fillStyle = '#FF4D00';
  ctx.beginPath();
  ctx.moveTo(pad + 20, fy + 16);
  ctx.bezierCurveTo(pad - 6, fy + 2, pad - 6, fy - 18, pad + 8, fy - 22);
  ctx.bezierCurveTo(pad + 16, fy - 24, pad + 20, fy - 14, pad + 20, fy - 10);
  ctx.bezierCurveTo(pad + 20, fy - 14, pad + 24, fy - 24, pad + 32, fy - 22);
  ctx.bezierCurveTo(pad + 46, fy - 18, pad + 46, fy + 2, pad + 20, fy + 16);
  ctx.fill();

  ctx.fillStyle = '#121110';
  ctx.font = '800 32px Inter, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(likes, pad + 56, fy - 2);

  ctx.fillStyle = '#5A5651';
  ctx.fillText('💬 ' + comments, pad + 185, fy - 2);

  ctx.strokeStyle = 'rgba(18,17,16,0.09)';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, W - 6, H - 6);

  ctx.save();
  ctx.globalCompositeOperation = 'destination-in';
  drawRoundedRect(ctx, 0, 0, W, H, 74);
  ctx.fillStyle = '#fff';
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  return tex;
}

class LivePhoneScreen {
  constructor(photos, logoVK) {
    this.W = 512; this.H = 1080;
    this.canvas = document.createElement('canvas');
    this.canvas.width = this.W; this.canvas.height = this.H;
    this.ctx = this.canvas.getContext('2d');
    this.photos = photos;
    this.logoVK = logoVK;
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = 8;
    this.posts = [
      { img: photos[0], brand: 'Кофейня Утро', tag: 'Сегодня · 10:15', likes: '248', com: '19', cap: 'Свежая обжарка и утренний свет' },
      { img: photos[1], brand: 'Студия Линия', tag: 'Вчера · 18:40', likes: '312', com: '27', cap: 'Свободные окна на субботу' },
      { img: photos[2], brand: 'Шоурум Лён', tag: 'Вчера · 14:20', likes: '419', com: '34', cap: 'Новая весенняя капсула' },
      { img: photos[3], brand: 'Цветы Ботаника', tag: '2 дня назад', likes: '526', com: '41', cap: 'Букеты с доставкой за час' },
      { img: photos[4], brand: 'Пекарня Тёплая', tag: '3 дня назад', likes: '289', com: '22', cap: 'Круассаны из печи в 8:00' },
    ];
    this.render(0, 0, 0);
  }

  render(scrollPx, energy, flash) {
    const ctx = this.ctx, W = this.W, H = this.H;
    ctx.save();
    ctx.fillStyle = '#F7F3EC';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, W, 118);
    ctx.fillStyle = '#121110';
    ctx.beginPath();
    drawRoundedRect(ctx, W / 2 - 72, 20, 144, 34, 17);
    ctx.fill();

    if (this.logoVK) ctx.drawImage(this.logoVK, 26, 66, 36, 36);
    ctx.fillStyle = '#121110';
    ctx.font = '800 24px Montserrat, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('Лента · 7/0', 74, 84);
    ctx.fillStyle = '#0047FF';
    ctx.font = '800 18px Inter, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('KLIQ', W - 26, 84);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 118, W, H - 118);
    ctx.clip();

    const cardH = 490, gap = 22, step = cardH + gap;
    const total = this.posts.length * step;
    const offset = ((scrollPx % total) + total) % total;

    for (let i = -1; i <= 3; i++) {
      const idx = ((Math.floor(scrollPx / step) + i) % this.posts.length + this.posts.length) % this.posts.length;
      const p = this.posts[idx];
      const y = 134 + i * step - (offset % step);
      if (y > H + 40 || y + cardH < 90) continue;

      ctx.fillStyle = '#FFFFFF';
      drawRoundedRect(ctx, 20, y, W - 40, cardH, 26);
      ctx.fill();

      ctx.fillStyle = '#121110';
      ctx.font = '800 20px Montserrat, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(p.brand, 38, y + 18);

      ctx.fillStyle = '#5A5651';
      ctx.font = '600 15px Inter, sans-serif';
      ctx.fillText(p.tag, 38, y + 44);

      ctx.save();
      drawRoundedRect(ctx, 36, y + 74, W - 72, 316, 18);
      ctx.clip();
      if (p.img) {
        const ar = p.img.width / p.img.height;
        const tr = (W - 72) / 316;
        let sx = 0, sy = 0, sw = p.img.width, sh = p.img.height;
        if (ar > tr) { sw = p.img.height * tr; sx = (p.img.width - sw) / 2; }
        else { sh = p.img.width / tr; sy = (p.img.height - sh) * 0.2; }
        ctx.drawImage(p.img, sx, sy, sw, sh, 36, y + 74, W - 72, 316);
      }
      ctx.restore();

      ctx.fillStyle = '#FF4D00';
      ctx.font = '800 20px Inter, sans-serif';
      ctx.fillText('♥ ' + p.likes, 38, y + 408);
      ctx.fillStyle = '#5A5651';
      ctx.fillText('💬 ' + p.com, 146, y + 408);

      ctx.fillStyle = '#121110';
      ctx.font = '600 16px Inter, sans-serif';
      ctx.fillText(p.cap, 38, y + 442);
    }
    ctx.restore();

    // Glowing edge energy during 0.7s buildup!
    if (energy > 0.01) {
      const gr = ctx.createRadialGradient(W / 2, H / 2, 55, W / 2, H / 2, W * 0.85);
      gr.addColorStop(0, 'rgba(255,77,0,' + (energy * 0.14).toFixed(3) + ')');
      gr.addColorStop(0.55, 'rgba(255,77,0,' + (energy * 0.62).toFixed(3) + ')');
      gr.addColorStop(1, 'rgba(0,71,255,' + (energy * 0.88).toFixed(3) + ')');
      ctx.fillStyle = gr;
      ctx.fillRect(0, 0, W, H);
    }
    if (flash > 0.01) {
      ctx.fillStyle = 'rgba(255,255,255,' + clamp01(flash * 0.96).toFixed(3) + ')';
      ctx.fillRect(0, 0, W, H);
    }

    ctx.restore();
    ctx.save();
    ctx.globalCompositeOperation = 'destination-in';
    drawRoundedRect(ctx, 0, 0, W, H, 62);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.restore();
    this.texture.needsUpdate = true;
  }
}

function makeRenderer(container, pixelRatio) {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(pixelRatio);
  r.toneMapping = THREE.NoToneMapping;
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.shadowMap.autoUpdate = true;
  r.domElement.style.cssText = 'width:100%;height:100%;display:block;';
  container.innerHTML = '';
  container.appendChild(r.domElement);
  return r;
}

export async function initHeroV6(backContainer, frontContainer, opts = {}) {
  if (!backContainer || !frontContainer) return null;
  const reducedMotion = opts.reducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = () => window.innerWidth <= 960;

  let pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  let backRenderer, frontRenderer;
  try {
    backRenderer = makeRenderer(backContainer, pixelRatio);
    frontRenderer = makeRenderer(frontContainer, pixelRatio);
  } catch (e) {
    return null;
  }

  const backScene = new THREE.Scene();
  const frontScene = new THREE.Scene();
  backScene.environment = createPunchyStudioEnv(backRenderer);
  frontScene.environment = createPunchyStudioEnv(frontRenderer);

  const camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 45);

  function addStudioLights(sc) {
    sc.add(new THREE.HemisphereLight(0xFFFFFF, 0xD8CFC2, 0.95));
    const key = new THREE.DirectionalLight(0xFFFDF8, 1.55);
    key.position.set(-5, 9, 8);
    key.castShadow = true;
    key.shadow.mapSize.set(512, 512);
    key.shadow.radius = 3;
    key.shadow.bias = -0.0008;
    sc.add(key);
    const rim = new THREE.DirectionalLight(0xE8F0FF, 0.85);
    rim.position.set(7, 4, -5);
    sc.add(rim);
  }
  addStudioLights(backScene);
  addStudioLights(frontScene);

  const assetBase = 'assets/socseti-hero-v6/';
  const logoBase = 'assets/logos/';
  const [
    imgCoffee, imgBeauty, imgShowroom, imgFlorist, imgBakery, imgCeramics,
    logoVK, logoMAX, logoDzen, logoTG
  ] = await Promise.all([
    loadImg(assetBase + 'coffee.webp'),
    loadImg(assetBase + 'beauty.webp'),
    loadImg(assetBase + 'showroom.webp'),
    loadImg(assetBase + 'florist.webp'),
    loadImg(assetBase + 'bakery.webp'),
    loadImg(assetBase + 'ceramics.webp'),
    loadImg(assetBase + 'icon-vk.svg'),
    loadImg(assetBase + 'icon-max.svg'),
    loadImg(assetBase + 'icon-dzen.svg'),
    loadImg(logoBase + 'telegram-app.svg'),
  ]);

  // Soft studio drop shadow texture
  const shCanvas = document.createElement('canvas');
  shCanvas.width = 256; shCanvas.height = 256;
  const sctx = shCanvas.getContext('2d');
  const sg = sctx.createRadialGradient(128, 128, 16, 128, 128, 124);
  sg.addColorStop(0, 'rgba(18,17,16,0.34)');
  sg.addColorStop(0.35, 'rgba(18,17,16,0.23)');
  sg.addColorStop(0.65, 'rgba(18,17,16,0.09)');
  sg.addColorStop(0.85, 'rgba(18,17,16,0.02)');
  sg.addColorStop(1, 'rgba(18,17,16,0)');
  sctx.fillStyle = sg; sctx.fillRect(0, 0, 256, 256);
  const shadowTex = new THREE.CanvasTexture(shCanvas);

  // =========================================================================
  // 1. BIGGER HERO 3D SMARTPHONE (Hero of the frame!)
  // =========================================================================
  const phoneGroup = new THREE.Group();
  frontScene.add(phoneGroup);

  const phoneW = 1.62, phoneH = 3.32, phoneD = 0.15;
  const chassisGeo = new THREE.ExtrudeGeometry(roundedRectShape(phoneW, phoneH, 0.25), {
    depth: phoneD, bevelEnabled: true, bevelThickness: 0.028, bevelSize: 0.024, bevelSegments: 5, curveSegments: 20,
  });
  chassisGeo.center();
  const titaniumMat = new THREE.MeshPhysicalMaterial({
    color: 0x262423, metalness: 0.88, roughness: 0.22, clearcoat: 0.55, clearcoatRoughness: 0.12,
  });
  phoneGroup.add(new THREE.Mesh(chassisGeo, titaniumMat));

  const pwr = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.36, 0.05), titaniumMat);
  pwr.position.set(phoneW / 2 + 0.026, 0.42, 0);
  phoneGroup.add(pwr);

  const bezelGeo = new THREE.ExtrudeGeometry(roundedRectShape(phoneW - 0.06, phoneH - 0.06, 0.22), {
    depth: 0.015, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 3, curveSegments: 16,
  });
  bezelGeo.center();
  const bezel = new THREE.Mesh(bezelGeo, new THREE.MeshPhysicalMaterial({ color: 0x09090B, roughness: 0.06, clearcoat: 1.0 }));
  bezel.position.z = phoneD / 2 + 0.018;
  phoneGroup.add(bezel);

  const screenW = phoneW - 0.14, screenH = phoneH - 0.15;
  const screenGeo = new THREE.PlaneGeometry(screenW, screenH, 16, 32);
  const screenBasePos = Float32Array.from(screenGeo.attributes.position.array);
  const liveScreen = new LivePhoneScreen([imgCoffee, imgBeauty, imgShowroom, imgFlorist, imgBakery], logoVK);
  const screenMesh = new THREE.Mesh(screenGeo, new THREE.MeshBasicMaterial({ map: liveScreen.texture, transparent: true }));
  screenMesh.position.z = phoneD / 2 + 0.036;
  phoneGroup.add(screenMesh);

  // Fiery edge energy halo behind phone during buildup & mini-launches!
  const phoneGlowMat = new THREE.MeshBasicMaterial({
    map: makeEdgeGlowTex(), transparent: true, opacity: 0, depthWrite: false,
  });
  const phoneGlowMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 5.2), phoneGlowMat);
  phoneGlowMesh.position.set(0, 0, -0.18);
  phoneGroup.add(phoneGlowMesh);

  const phoneShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.5, 4.9),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.88, depthWrite: false })
  );
  phoneShadow.position.set(0.18, -0.25, -0.35);
  phoneGroup.add(phoneShadow);

  // =========================================================================
  // 2. SHOCKWAVE RINGS
  // =========================================================================
  const shockWaves = [];
  const waveSpecs = [
    { tex: makeShockwaveTex('rgba(255,77,0,0.12)', 'rgba(255,77,0,0.92)', 'rgba(255,140,60,0.32)'), delay: 0.0, maxSc: 10.4 },
    { tex: makeShockwaveTex('rgba(0,71,255,0.08)', 'rgba(0,71,255,0.82)', 'rgba(90,150,255,0.26)'), delay: 0.05, maxSc: 8.8 },
    { tex: makeShockwaveTex('rgba(255,77,0,0.04)', 'rgba(255,77,0,0.55)', 'rgba(255,140,60,0.12)'), delay: 0.12, maxSc: 7.2 },
  ];
  const waveGeo = new THREE.PlaneGeometry(1.6, 1.6);
  waveSpecs.forEach((ws) => {
    const mat = new THREE.MeshBasicMaterial({ map: ws.tex, transparent: true, opacity: 0, depthWrite: false });
    const mesh = new THREE.Mesh(waveGeo, mat);
    mesh.position.set(0, 0, -0.4);
    backScene.add(mesh);
    shockWaves.push({ mesh, mat, delay: ws.delay, maxSc: ws.maxSc });
  });

  // =========================================================================
  // 3. VOLUMETRIC 3D OBJECTS (Brand Tiles + 3 Large Hero Posts + Reactions)
  // =========================================================================
  const items = [];
  const liveBadges = [];

  function addDropShadow(parent, w, h, opacity = 0.55) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity, depthWrite: false })
    );
    m.position.set(0.08, -0.14, -0.14);
    parent.add(m);
  }

  const tileSize = 0.72, tileD = 0.13;
  const tileGeo = new THREE.ExtrudeGeometry(roundedRectShape(tileSize, tileSize, 0.18), {
    depth: tileD, bevelEnabled: true, bevelThickness: 0.036, bevelSize: 0.032, bevelSegments: 5, curveSegments: 18,
  });
  tileGeo.center();
  const tileFaceGeo = roundedFaceGeometry(tileSize - 0.04, tileSize - 0.04, 0.160);

  const cardW = 1.08, cardH = 1.34, cardD = 0.06;
  const cardGeo = new THREE.ExtrudeGeometry(roundedRectShape(cardW, cardH, 0.11), {
    depth: cardD, bevelEnabled: true, bevelThickness: 0.016, bevelSize: 0.014, bevelSegments: 4, curveSegments: 14,
  });
  cardGeo.center();
  const cardFaceGeo = roundedFaceGeometry(cardW - 0.02, cardH - 0.02, 0.100);
  const ceramicWhite = new THREE.MeshPhysicalMaterial({ color: 0xFFFFFF, roughness: 0.20, metalness: 0.02, clearcoat: 0.75 });

  const pillW = 0.96, pillH = 0.42, pillD = 0.09;
  const pillGeo = new THREE.ExtrudeGeometry(roundedRectShape(pillW, pillH, 0.20), {
    depth: pillD, bevelEnabled: true, bevelThickness: 0.022, bevelSize: 0.02, bevelSegments: 4, curveSegments: 14,
  });
  pillGeo.center();
  const pillFaceGeo = roundedFaceGeometry(pillW - 0.06, pillH - 0.06, 0.176);

  const puckW = 0.56, puckH = 0.56;
  const puckGeo = new THREE.ExtrudeGeometry(roundedRectShape(puckW, puckH, 0.27), {
    depth: pillD, bevelEnabled: true, bevelThickness: 0.026, bevelSize: 0.024, bevelSegments: 4, curveSegments: 18,
  });
  puckGeo.center();
  const puckFaceGeo = roundedFaceGeometry(puckW - 0.08, puckH - 0.08, 0.239);

  // 4 Primary Brand Icons + 2 Back-layer Echoes (safe margins for 1280x800 & 1440x900!)
  const brandSpecs = [
    { id: 'vk', img: logoVK, hex: '#0077FF', col: 0x006AE6, layer: 'front', fx: -4.15, fy: 1.65, fz: 1.15, sc: 1.18, halfW: 0.52, halfH: 0.52, rx: 0.12, ry: 0.30, rz: -0.16, mobX: -1.36, mobY: -0.18, mobSc: 0.74 },
    { id: 'max', img: logoMAX, hex: '#0092FC', col: 0x0084E8, layer: 'front', fx: 4.18, fy: 1.56, fz: 1.15, sc: 1.18, halfW: 0.52, halfH: 0.52, rx: 0.10, ry: -0.28, rz: 0.14, mobX: 1.36, mobY: -0.18, mobSc: 0.74 },
    { id: 'dzen', img: logoDzen, hex: '#121110', col: 0x121110, layer: 'front', fx: 4.15, fy: -1.60, fz: 1.05, sc: 1.16, halfW: 0.50, halfH: 0.50, rx: -0.12, ry: -0.26, rz: -0.12, mobX: 1.32, mobY: -2.45, mobSc: 0.74 },
    { id: 'tg', img: logoTG, hex: '#2AABEE', col: 0x1D9CE0, layer: 'front', fx: -4.15, fy: -1.58, fz: 1.15, sc: 1.18, halfW: 0.52, halfH: 0.52, rx: -0.10, ry: 0.28, rz: 0.14, mobX: -1.32, mobY: -2.45, mobSc: 0.74 },
    { id: 'vk2', img: logoVK, hex: '#0077FF', col: 0x006AE6, layer: 'back', fx: 1.65, fy: 1.85, fz: -0.85, sc: 0.86, halfW: 0.40, halfH: 0.40, rx: 0.18, ry: -0.22, rz: 0.20, mobX: 0.68, mobY: -0.05, mobSc: 0.52 },
    { id: 'max2', img: logoMAX, hex: '#0092FC', col: 0x0084E8, layer: 'back', fx: -1.95, fy: -1.85, fz: -0.90, sc: 0.84, halfW: 0.40, halfH: 0.40, rx: -0.16, ry: 0.24, rz: -0.18, mobX: -0.68, mobY: -2.62, mobSc: 0.52 },
  ];

  const brandMap = {};
  brandSpecs.forEach((bs, idx) => {
    const g = new THREE.Group();
    addDropShadow(g, 1.42, 1.42, bs.layer === 'front' ? 0.58 : 0.30);
    const sideMat = new THREE.MeshPhysicalMaterial({ color: bs.col, roughness: 0.18, metalness: 0.06, clearcoat: 0.90, clearcoatRoughness: 0.08 });
    g.add(new THREE.Mesh(tileGeo, sideMat));
    const front = new THREE.Mesh(tileFaceGeo, new THREE.MeshBasicMaterial({ map: makeBrandTileTex(bs.img, bs.hex) }));
    front.position.z = tileD / 2 + 0.037;
    g.add(front);
    (bs.layer === 'front' ? frontScene : backScene).add(g);

    const item = {
      group: g, ...bs, delay: idx * 0.025, phase: idx * 1.3,
      orbitAmpX: 0.18, orbitAmpY: 0.15, orbitSpeed: 0.88 + idx * 0.11,
      vortexAngle: idx * 1.05,
    };
    items.push(item);
    brandMap[bs.id] = item;
  });

  // 3 LARGE HERO POST CARDS (Кофейня, Бьюти, Шоурум, crisp, clear faces, zero headline overlap!) + 2 back depth cards
  const cardSpecs = [
    { img: imgBeauty, brand: 'Студия Линия', sub: 'MAX · сегодня', likes: '312', com: '27', hex: '#0092FC', bias: 0.16, layer: 'front', fx: -4.25, fy: 0.18, fz: 0.52, sc: 1.16, halfW: 0.66, halfH: 0.82, rx: 0.03, ry: 0.22, rz: -0.07, mobX: -1.35, mobY: -0.95, mobSc: 0.56 },
    { img: imgCoffee, brand: 'Кофейня Утро', sub: 'ВКонтакте · 7/0', likes: '248', com: '19', hex: '#0077FF', bias: 0.28, layer: 'front', fx: -3.05, fy: -1.48, fz: 0.62, sc: 1.16, halfW: 0.66, halfH: 0.82, rx: -0.03, ry: 0.20, rz: 0.06, mobX: -1.35, mobY: -1.92, mobSc: 0.56 },
    { img: imgShowroom, brand: 'Шоурум Лён', sub: 'ВКонтакте · 7/0', likes: '419', com: '34', hex: '#0077FF', bias: 0.14, layer: 'front', fx: 4.18, fy: -0.26, fz: 0.58, sc: 1.18, halfW: 0.68, halfH: 0.84, rx: -0.03, ry: -0.22, rz: -0.05, mobX: 1.35, mobY: -1.55, mobSc: 0.58 },
    { img: imgFlorist, brand: 'Цветы Ботаника', sub: 'Telegram · 7/0', likes: '526', com: '41', hex: '#2AABEE', bias: 0.25, layer: 'back', fx: 1.85, fy: -1.62, fz: -0.75, sc: 0.88, halfW: 0.52, halfH: 0.62, rx: -0.06, ry: -0.18, rz: 0.08, mobX: 1.15, mobY: -2.35, mobSc: 0.44 },
    { img: imgBakery, brand: 'Пекарня Тёплая', sub: 'Дзен · статья', likes: '289', com: '22', hex: '#121110', bias: 0.30, layer: 'back', fx: -1.95, fy: 1.72, fz: -0.82, sc: 0.86, halfW: 0.50, halfH: 0.60, rx: 0.06, ry: 0.18, rz: -0.09, mobX: -1.10, mobY: -0.45, mobSc: 0.44 },
  ];

  cardSpecs.forEach((cs, idx) => {
    const g = new THREE.Group();
    addDropShadow(g, 2.05, 2.45, cs.layer === 'front' ? 0.52 : 0.26);
    g.add(new THREE.Mesh(cardGeo, ceramicWhite));
    const front = new THREE.Mesh(cardFaceGeo, new THREE.MeshBasicMaterial({ map: makePostCardTex(cs.img, cs.brand, cs.sub, cs.likes, cs.com, cs.hex, cs.bias) }));
    front.position.z = cardD / 2 + 0.017;
    g.add(front);
    (cs.layer === 'front' ? frontScene : backScene).add(g);

    items.push({
      group: g, ...cs, delay: 0.02 + idx * 0.03, phase: idx * 1.5 + 0.4,
      orbitAmpX: 0.14, orbitAmpY: 0.12, orbitSpeed: 0.72 + idx * 0.09,
      vortexAngle: idx * 1.25 + 0.4,
    });
  });

  // 6 Reaction Badges (with interactive hover-pulsing heart Like!)
  const orangeMat = new THREE.MeshPhysicalMaterial({ color: 0xFF4D00, roughness: 0.18, metalness: 0.04, clearcoat: 0.90 });
  const reactSpecs = [
    { kind: 'like', base: 248, suf: '', hex: '#FF4D00', inv: false, puck: false, layer: 'front', fx: -1.92, fy: -1.42, fz: 1.32, sc: 1.15, halfW: 0.58, halfH: 0.28, rx: -0.06, ry: 0.18, rz: -0.07, mobX: -0.95, mobY: -2.18, mobSc: 0.66 },
    { kind: 'comment', base: 42, suf: '', hex: '#0047FF', inv: false, puck: false, layer: 'front', fx: 3.18, fy: 1.18, fz: 1.25, sc: 1.08, halfW: 0.54, halfH: 0.26, rx: 0.06, ry: -0.20, rz: 0.07, mobX: 1.05, mobY: -0.68, mobSc: 0.64 },
    { kind: 'repost', base: 19, suf: '', hex: '#121110', inv: false, puck: false, layer: 'back', fx: -2.75, fy: 1.65, fz: -0.35, sc: 0.96, halfW: 0.48, halfH: 0.24, rx: 0.05, ry: 0.16, rz: 0.08, mobX: -1.18, mobY: -0.58, mobSc: 0.54 },
    { kind: 'views', base: 34, suf: 'тыс.', hex: '#121110', inv: false, puck: false, layer: 'front', fx: 2.85, fy: -1.48, fz: 1.12, sc: 1.05, halfW: 0.54, halfH: 0.26, rx: -0.06, ry: -0.16, rz: -0.05, mobX: 1.02, mobY: -2.18, mobSc: 0.62 },
    { kind: 'plus', base: 1, suf: '', hex: '#FF4D00', inv: true, puck: true, layer: 'front', fx: -2.92, fy: 1.82, fz: 1.32, sc: 1.02, halfW: 0.34, halfH: 0.34, rx: 0.08, ry: 0.22, rz: -0.14, mobX: -0.68, mobY: -0.02, mobSc: 0.56 },
    { kind: 'plus', base: 1, suf: '', hex: '#FF4D00', inv: true, puck: true, layer: 'front', fx: 3.45, fy: 0.35, fz: 1.38, sc: 1.02, halfW: 0.34, halfH: 0.34, rx: -0.08, ry: -0.22, rz: 0.12, mobX: 0.85, mobY: -2.55, mobSc: 0.62 },
  ];

  let likeItem = null;
  reactSpecs.forEach((rs, idx) => {
    const g = new THREE.Group();
    addDropShadow(g, rs.puck ? 1.12 : 1.72, rs.puck ? 1.12 : 0.92, 0.48);
    g.add(new THREE.Mesh(rs.puck ? puckGeo : pillGeo, rs.inv ? orangeMat : ceramicWhite));
    const badgeTex = new ReactionBadgeTex(rs.kind, rs.base, rs.suf, rs.hex, rs.inv);
    liveBadges.push(badgeTex);
    const front = new THREE.Mesh(rs.puck ? puckFaceGeo : pillFaceGeo, new THREE.MeshBasicMaterial({ map: badgeTex.texture }));
    front.position.z = pillD / 2 + 0.027;
    g.add(front);
    (rs.layer === 'front' ? frontScene : backScene).add(g);

    const item = {
      group: g, ...rs, delay: 0.03 + idx * 0.028, phase: idx * 1.6 + 0.9,
      orbitAmpX: 0.20, orbitAmpY: 0.16, orbitSpeed: 1.0 + idx * 0.12,
      isReaction: true,
      vortexAngle: idx * 1.15 + 0.8,
    };
    items.push(item);
    if (rs.kind === 'like') likeItem = item;
  });

  // =========================================================================
  // 4. LIVING POST-EXPLOSION FEATURES:
  //    (A) Periodic new post launching out of the phone into orbit!
  //    (B) Pop-up notification pills on brand icons ("новый комментарий", etc.)!
  // =========================================================================
  const launchTextures = [
    makePostCardTex(imgCeramics, 'Керамика Форма', 'Telegram · новый пост', '374', '29', '#2AABEE', 0.25),
    makePostCardTex(imgFlorist, 'Цветы Ботаника', 'ВКонтакте · новый пост', '526', '41', '#0077FF', 0.22),
    makePostCardTex(imgBakery, 'Пекарня Тёплая', 'Дзен · новый пост', '289', '22', '#121110', 0.28),
  ];
  const launchGroup = new THREE.Group();
  addDropShadow(launchGroup, 1.85, 2.25, 0.44);
  launchGroup.add(new THREE.Mesh(cardGeo, ceramicWhite));
  const launchFaceMat = new THREE.MeshBasicMaterial({ map: launchTextures[0] });
  const launchFace = new THREE.Mesh(cardFaceGeo, launchFaceMat);
  launchFace.position.z = cardD / 2 + 0.017;
  launchGroup.add(launchFace);
  launchGroup.visible = false;
  frontScene.add(launchGroup);
  let lastLaunchIdx = -1;

  // Notification popups anchored above VK, MAX, Telegram, Dzen
  const notifSpecs = [
    { parentId: 'vk', label: 'новый комментарий', hex: '#0077FF', startOffset: 0.0, ox: 0.35, oy: 0.66 },
    { parentId: 'max', label: '+12 лайков', hex: '#FF4D00', startOffset: 1.6, ox: -0.35, oy: 0.66 },
    { parentId: 'tg', label: 'репост поста', hex: '#2AABEE', startOffset: 3.2, ox: 0.38, oy: 0.64 },
    { parentId: 'dzen', label: 'новый подписчик', hex: '#121110', startOffset: 4.8, ox: -0.38, oy: 0.64 },
  ];
  const notifGeo = new THREE.PlaneGeometry(1.56 * 620 / 540, 0.36 * 204 / 124);
  const notifs = notifSpecs.map((ns) => {
    const mat = new THREE.MeshBasicMaterial({ map: makeNotifTex(ns.label, ns.hex), transparent: true, opacity: 0, depthWrite: false });
    const mesh = new THREE.Mesh(notifGeo, mat);
    mesh.visible = false;
    frontScene.add(mesh);
    return { ...ns, mesh, mat };
  });

  // Independent materials allow each object to fade in without affecting others.
  function prepareFade(group) {
    const entries = [];
    const seen = new Map();
    group.traverse((o) => {
      if (!o.isMesh) return;
      const make = (m) => {
        if (seen.has(m)) return seen.get(m);
        const c = m.clone();
        if (c.map && o.geometry && o.geometry.type === 'ShapeGeometry') {
          c.transparent = true;
          c.alphaTest = 0.01;
        }
        seen.set(m, c);
        entries.push({ mat: c, opacity: c.opacity, transparent: c.transparent });
        return c;
      };
      o.material = Array.isArray(o.material) ? o.material.map(make) : make(o.material);
      o.userData.fade = true;
      if (!Array.isArray(o.material) && o.material.map === shadowTex) {
        o.renderOrder = -1;
      }
    });
    return entries;
  }

  function setFade(entries, alpha) {
    alpha = clamp01(alpha);
    for (const e of entries) {
      const m = e.mat;
      const tr = e.transparent || alpha < 0.999;
      if (m.transparent !== tr) {
        m.transparent = tr;
        m.needsUpdate = true;
      }
      m.opacity = e.opacity * alpha;
    }
  }

  items.forEach((it, idx) => {
    it.fade = prepareFade(it.group);
    // Three overlapping streams, each releasing an object every 70 ms.
    if (idx < 6) it.delay = idx * .07;
    else if (idx < 11) it.delay = .035 + (idx - 6) * .07;
    else it.delay = .07 + (idx - 11) * .07;
    it.duration = idx < 4 ? 1.02 : .94 + (idx % 3) * .025;
    it.index = idx;
  });

  const phoneFade = [];
  phoneGroup.traverse((o) => {
    if (o.isMesh) {
      const m = o.material;
      if (!phoneFade.some(e => e.mat === m)) {
        phoneFade.push({ mat: m, opacity: m.opacity, transparent: m.transparent });
      }
      if (m.map === shadowTex) o.renderOrder = -1;
    }
  });

  const launchFade = prepareFade(launchGroup);
  // The launch loop replaces this material's texture, so use the cloned material.
  const launchFaceMaterial = launchFace.material;

  // Short-lived translucent copies follow the flight path only during the release.
  const trailSection = backContainer.closest('section') || backContainer.parentElement;
  items.forEach((it, idx) => {
    it.trails = [];
    if (reducedMotion) return;
    const face = it.group.children[it.group.children.length - 1];
    const count = idx < 4 ? 2 : 1;
    for (let k = 0; k < count; k++) {
      const mat = new THREE.MeshBasicMaterial({
        map: face.material.map,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        color: idx % 2 ? 0xC9D8FF : 0xFFD2BE
      });
      const mesh = new THREE.Mesh(face.geometry, mat);
      mesh.visible = false;
      mesh.renderOrder = 2;
      (it.layer === 'back' ? backScene : frontScene).add(mesh);
      it.trails.push({ mesh, mat });
    }
  });

  function burstCurve(t) {
    t = clamp01(t);
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    // Fast initial release followed by a visible but damped overshoot.
    const u = 1 - Math.pow(1 - t, 1.12);
    const f = (v) => 1 - Math.exp(-6.1 * v) * (Math.cos(6.8 * v) + .24 * Math.sin(6.8 * v));
    const value = f(u) + (1 - f(1)) * smoothstep(.65, 1, u);
    return value;
  }

  function softSpringFlight(t) {
    t = clamp01(t);
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    return 1 - Math.cos(t * Math.PI * 1.5) * Math.pow(1 - t, 2.1);
  }

  function addWithin(base, delta, lo, hi) {
    if (delta > 0) {
      const room = Math.max(0, hi - base);
      return room > 0 ? base + room * (1 - Math.exp(-delta / room)) : base;
    }
    if (delta < 0) {
      const room = Math.max(0, base - lo);
      return room > 0 ? base - room * (1 - Math.exp(delta / room)) : base;
    }
    return base;
  }

  const motionMedia = window.matchMedia('(prefers-reduced-motion: reduce)');
  const touchMedia = window.matchMedia('(hover: none) and (pointer: coarse)');
  const parallax = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, active: false };
  let parallaxDt = 0;
  const pointerSection = trailSection;
  function parallaxAllowed() {
    return !reducedMotion && !motionMedia.matches && !isMobile() && !touchMedia.matches;
  }
  function releaseParallax() {
    parallax.active = false;
    parallax.tx = 0;
    parallax.ty = 0;
  }

  // Mouse tracking + interactive Like hover heartbeat!
  const pointer = { x: 0, y: 0, tx: 0, ty: 0, active: false };
  let forcedLikeHover = false;
  window.addEventListener('pointermove', (e) => {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = -((e.clientY / window.innerHeight) * 2 - 1);
    pointer.active = true;

    if (!parallaxAllowed() || e.pointerType === 'touch') {
      releaseParallax();
      return;
    }
    const rect = pointerSection.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) {
      releaseParallax();
      return;
    }
    parallax.active = true;
    parallax.tx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1));
    parallax.ty = Math.max(-1, Math.min(1, -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1)));
  }, { passive: true });
  pointerSection.addEventListener('pointerleave', () => {
    releaseParallax();
    pointer.active = false;
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', releaseParallax, { passive: true });
  window.addEventListener('blur', releaseParallax);
  window.addEventListener('pointerleave', () => {
    pointer.active = false; pointer.tx = 0; pointer.ty = 0;
    releaseParallax();
  });

  // Scroll transition state (smoothly linked to scrollY, bidirectional!)
  let scrollTarget = 0;
  let scrollP = 0;
  let manualScroll = false;

  function readScrollFromWindow() {
    if (manualScroll) return;
    const heroH = Math.max(300, frontContainer.clientHeight || window.innerHeight);
    scrollTarget = clamp01(window.scrollY / (heroH * 0.90));
  }
  window.addEventListener('scroll', readScrollFromWindow, { passive: true });
  readScrollFromWindow();

  function resize() {
    const w = frontContainer.clientWidth || window.innerWidth;
    const h = frontContainer.clientHeight || window.innerHeight;
    backRenderer.setSize(w, h, false);
    frontRenderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    readScrollFromWindow();
  }
  resize();
  window.addEventListener('resize', resize);

  const projVec = new THREE.Vector3();
  let lastBoom = false;
  let lastTickStep = -1;
  let lastScreenMs = -1e9;
  const SCREEN_FRAME_MS = 1000 / 24;
  let lastFrameMs = 0;
  let forceScreen = false;
  let slowFrames = 0;

  // Timeline constants:
  // 0.00 - 0.45s: Slam-in of phone + title
  // Phone rises from depth; the feed releases icons when the phone has settled.
  const PHONE_IN = 0.94;
  const BOOM_T = 0.86;
  const INTRO_END = 2.40;
  let lastBlur = '';

  function applyState(tRaw) {
    const t = Math.max(0, tRaw);
    const mob = isMobile();

    const canParallax = parallaxAllowed();
    if (!canParallax) {
      releaseParallax();
      parallax.x = parallax.y = parallax.vx = parallax.vy = 0;
    } else if (t <= INTRO_END) {
      parallax.x = parallax.y = parallax.vx = parallax.vy = 0;
    } else if (parallaxDt > 0) {
      const k = 1 - Math.exp(-parallaxDt * 6.8);
      const txm = parallax.active ? parallax.tx : 0;
      const tym = parallax.active ? parallax.ty : 0;
      parallax.vx = lerp(parallax.vx, txm, k);
      parallax.vy = lerp(parallax.vy, tym, k);
      parallax.x = lerp(parallax.x, parallax.vx, k);
      parallax.y = lerp(parallax.y, parallax.vy, k);
      if (!parallax.active && Math.abs(parallax.x) + Math.abs(parallax.y) < .0001) {
        parallax.x = parallax.y = parallax.vx = parallax.vy = 0;
      }
    }
    const interaction = canParallax ? smoothstep(INTRO_END, INTRO_END + .45, t) * (1 - smoothstep(0, .45, scrollP)) : 0;
    const mouseX = parallax.x * interaction;
    const mouseY = parallax.y * interaction;

    scrollP = manualScroll ? scrollTarget : lerp(scrollP, scrollTarget, 0.16);

    // Aspect-adaptive framing so 1280x800 and 1440x900 keep ALL outer icons 100% inside the viewport!
    const aspect = camera.aspect || 1.77;
    const narrowT = mob ? 0 : clamp01((1.94 - aspect) / 0.36); // 0 on >=1.94 (1920x960), 1 on <=1.58 (1280x800/1440x900)
    const spreadX = mob ? 1.0 : lerp(1.0, 0.79, narrowT);
    const baseCamZ = mob ? 10.8 : lerp(8.75, 9.75, narrowT);

    const phoneP = clamp01((t - .04) / (PHONE_IN - .04));
    const enter = 1 - Math.pow(1 - phoneP, 3);
    const phoneAlpha = smoothstep(.02, .38, t);
    const boomDt = t - BOOM_T;
    const buildup = .65 * smoothstep(.48, BOOM_T, t) * (1 - smoothstep(BOOM_T, BOOM_T + .70, t));
    const flash = 0;

    // Periodic post launch out of phone every 2.8s starting at t = 2.8s
    const launchPeriod = 2.8;
    const postLifeT = Math.max(0, t - 2.6);
    const launchCycleIdx = Math.floor(postLifeT / launchPeriod);
    const launchLocalT = postLifeT - launchCycleIdx * launchPeriod;
    const launchPulse = (t > 2.6 && launchLocalT < 0.50) ? Math.sin((launchLocalT / 0.50) * Math.PI) : 0;

    // Continuous counter ticks every ~2.4s after boom
    const tickStep = boomDt > 0 ? Math.floor(boomDt / 2.4) : 0;
    if (tickStep !== lastTickStep) {
      lastTickStep = tickStep;
      liveBadges.forEach((b, i) => {
        if (b.kind === 'plus') b.draw(0);
        else b.draw(tickStep * (i === 0 ? 7 : i === 1 ? 3 : 2));
      });
    }

    // Keep the existing title and release effects on their own timeline.
    const isBoom = t >= BOOM_T - 0.02 && t <= BOOM_T + 0.52;
    if (isBoom !== lastBoom) {
      lastBoom = isBoom;
      if (opts.onBoomChange) opts.onBoomChange(isBoom, t);
    }
    if (opts.onTime) opts.onTime(t, flash, buildup, scrollP, mouseX, mouseY);

    // Scroll transition curves (smooth, bidirectional!)
    const suckP = smoothstep(0.0, 0.64, scrollP);
    const exitP = smoothstep(0.32, 1.0, scrollP);

    // Stable camera: objects themselves respond to the cursor according to depth.
    const camX = 0, camY = 0;
    const camZ = baseCamZ;
    camera.position.set(camX, camY, camZ);
    camera.lookAt(0, 0, 0);

    // --- BIGGER HERO 3D SMARTPHONE ---
    const phoneHomeX = mob ? 0.0 : (2.68 * spreadX);
    const phoneHomeY = mob ? -1.32 : -0.10;
    const phoneHomeZ = mob ? 0.0 : 0.36;

    let px = phoneHomeX - mouseX * .035;
    let py = lerp(phoneHomeY - (mob ? .85 : 1.05), phoneHomeY, enter) - mouseY * .025 - exitP * (mob ? 3.8 : 4.3);
    let pz = lerp(phoneHomeZ - 2.15, phoneHomeZ, enter) - exitP * 0.8;

    const phoneSpring = Math.sin(phoneP * Math.PI) * (1 - phoneP);
    const turn = enter + phoneSpring * .16;
    let prY = -.26 - (25 * Math.PI / 180) * (1 - turn) + Math.sin(t * .65) * .035 * smoothstep(.8, 2, t) + mouseX * .045;
    let prX = -.06 + (12 * Math.PI / 180) * (1 - turn) + exitP * .48 - mouseY * .035;
    let prZ = lerp(-.20, -.08, enter) - exitP * .18 - mouseX * .012;

    if (launchPulse > 0.01 && scrollP < 0.15) {
      pz += launchPulse * 0.07;
    }

    phoneGroup.position.set(px, py, pz);
    phoneGroup.rotation.set(prX, prY, prZ);
    const basePhoneSc = mob ? 0.76 : lerp(1.05, 0.94, narrowT);
    phoneGroup.scale.setScalar(basePhoneSc * lerp(.78, 1, enter) * (1 - exitP * 0.22));
    phoneGroup.visible = phoneAlpha > .001;

    // Glowing halo behind phone during buildup, suction, or post-launch!
    const glowAmt = Math.max(buildup * .75, launchPulse * .24, suckP * (1 - exitP) * .72);
    screenMesh.material.color.setRGB(
      lerp(.30, 1, smoothstep(.16, .48, t)),
      lerp(.32, 1, smoothstep(.16, .48, t)),
      lerp(.40, 1, smoothstep(.16, .48, t))
    );
    setFade(phoneFade, phoneAlpha);
    phoneGlowMat.opacity = clamp01(glowAmt) * phoneAlpha;
    phoneGlowMesh.scale.setScalar(.95 + glowAmt * .35);
    const shadowAmt = smoothstep(.05, .94, t);
    phoneShadow.material.opacity = .88 * shadowAmt;
    phoneShadow.scale.setScalar(lerp(.65, 1, enter));
    phoneShadow.position.set(lerp(.08, .18, enter), lerp(-.10, -.25, enter), -.35);

    // Blur only at the very beginning, before any front-layer icons are released.
    const blur = t < BOOM_T ? 4 * (1 - smoothstep(0, .42, t)) : 0;
    const filter = blur > .04 ? 'blur(' + blur.toFixed(2) + 'px)' : '';
    if (filter !== lastBlur) {
      frontContainer.style.filter = filter;
      lastBlur = filter;
    }

    const pa = screenGeo.attributes.position;
    for (let i = 0; i < pa.count; i++) {
      const bx = screenBasePos[i * 3], by = screenBasePos[i * 3 + 1];
      const nx = bx / (screenW * .5), ny = by / (screenH * .5);
      const dome = Math.max(0, 1 - nx * nx * .7) * Math.max(0, 1 - ny * ny * .7);
      pa.setZ(i, dome * launchPulse * .025);
    }
    pa.needsUpdate = true;
    const screenNow = performance.now();
    if (forceScreen || screenNow - lastScreenMs >= SCREEN_FRAME_MS) {
      liveScreen.render(t * 165 + 1536 * easeOutSoft((t - .18) / .76) + suckP * 900, buildup * .16 + launchPulse * .12 + suckP * .35, 0);
      lastScreenMs = screenNow;
    }

    // Soft expanding ripples accompany the release.
    shockWaves.forEach((sw, idx) => {
      const dt = boomDt - sw.delay;
      if (dt > 0 && dt < 1.25 && scrollP < 0.35 && !reducedMotion) {
        const p = dt / 1.25;
        sw.mesh.position.set(phoneHomeX, phoneHomeY, -0.5);
        const e = 1 - Math.pow(1 - p, 2.6);
        sw.mesh.scale.setScalar(lerp(.9, sw.maxSc * (idx === 2 ? .65 : .95), e));
        sw.mat.opacity = smoothstep(0, .08, p) * Math.pow(1 - p, 1.45) * (idx === 2 ? .38 : .82) * (1 - scrollP * 2.5);
      } else if (launchPulse > 0.01 && sw.delay === 0 && scrollP < 0.15) {
        sw.mesh.position.set(px, py, -0.5);
        sw.mesh.scale.setScalar(1.2 + launchPulse * 3.0);
        sw.mat.opacity = launchPulse * .12;
      } else {
        sw.mat.opacity = 0;
      }
    });

    // Exact frustum safety helper so 1280x800 & 1440x900 NEVER clip outer icons!
    const tanHalfFov = Math.tan((camera.fov * Math.PI) / 360);

    // --- ALL 17 ORBITAL 3D OBJECTS ---
    items.forEach((it) => {
      const dt = boomDt - it.delay;
      if (dt <= 0 || suckP >= 0.99) {
        it.group.visible = false;
        it.trails.forEach((tr) => { tr.mesh.visible = false; });
        return;
      }
      it.group.visible = true;

      let tx = mob ? it.mobX : (it.fx * spreadX);
      let ty = mob ? it.mobY : it.fy;
      const tz = mob ? (it.fz * 0.55) : it.fz;
      const scBase = mob ? it.mobSc : (it.sc * lerp(1.0, 0.92, narrowT));

      // Clamp target coordinates inside exact visible camera frustum at depth tz!
      const distZ = Math.max(2.0, camZ - tz);
      const visHalfH = distZ * tanHalfFov;
      const visHalfW = visHalfH * aspect;
      const padX = (it.halfW || 0.5) * (scBase / (it.sc || 1)) + 0.16;
      const padY = (it.halfH || 0.5) * (scBase / (it.sc || 1)) + 0.16;
      tx = Math.max(-visHalfW + padX, Math.min(visHalfW - padX, tx));
      ty = Math.max(-visHalfH + padY, Math.min(visHalfH - padY, ty));

      const p = clamp01(dt / it.duration);
      const ease = burstCurve(p);

      // Gentle floating fades in only after the object has reached its place.
      const floatT = Math.max(0, dt - .65);
      const floatIn = smoothstep(0, 1.35, floatT);
      const dx = (Math.sin(floatT * .62 + it.phase) - Math.sin(it.phase)) * it.orbitAmpX * .36 * floatIn;
      const dy = Math.sin(floatT * .72 + it.phase * .5) * it.orbitAmpY * .48 * floatIn;

      const loX = -visHalfW + padX, hiX = visHalfW - padX;
      const loY = -visHalfH + padY, hiY = visHalfH - padY;
      const tx2 = Math.max(loX, Math.min(hiX, tx + dx));
      const ty2 = Math.max(loY, Math.min(hiY, ty + dy));

      const depth = clamp01((it.fz + .9) / 2.28);
      const depthDir = it.layer === 'back' ? -1 : 1;
      const depthAmt = depthDir * lerp(.28, 1, depth);
      const mx = mouseX * .25 * depthAmt;
      const my = mouseY * .16 * depthAmt;
      const targetX = addWithin(tx2, mx, loX, hiX);
      const targetY = addWithin(ty2, my, loY, hiY);

      const vx = targetX - phoneHomeX, vy = targetY - phoneHomeY;
      const len = Math.max(.001, Math.hypot(vx, vy));
      const bend = it.index % 2 === 0 ? 1 : -1;
      const arcAmt = (mob ? .30 : .65 + .30 * depth) * bend;
      const overX = vx === 0 ? 1 : Math.min(1, Math.max(.12, (Math.abs(vx) > 0 ?
        (vx > 0 ? hiX - tx : tx - loX) + .20 : .20) / (Math.abs(vx) * .30)));
      const overY = vy === 0 ? 1 : Math.min(1, Math.max(.12,
        ((vy > 0 ? hiY - ty : ty - loY) + .12) / (Math.abs(vy) * .30)));
      const pathAt = (q) => {
        const qc = clamp01(q);
        const e = burstCurve(qc);
        const ex = e > 1 ? 1 + (e - 1) * overX : e;
        const ey = e > 1 ? 1 + (e - 1) * overY : e;
        const arc = Math.sin(Math.PI * qc) * Math.pow(1 - qc, .45);
        let ax = lerp(phoneHomeX - .02, targetX, ex) + (-vy / len) * arcAmt * arc;
        let ay = lerp(phoneHomeY, targetY, ey) + (vx / len) * arcAmt * arc + .20 * arc;
        // Preserve the bounce while keeping enlarged, rotating objects inside the scene.
        const az = lerp(phoneHomeZ + .32, tz, clamp01(e)) + (mob ? .25 : .45) * arc;
        const flightWeight = 1 - smoothstep(.92, 1, qc);
        if (flightWeight > 0) {
          const hh = Math.max(1, camZ - az) * tanHalfFov;
          const hw = hh * aspect;
          const bx = Math.max(.1, hw - padX * 1.12 - .10);
          const by = Math.max(.1, hh - padY * 1.12 - .04);
          const contain = (v, limit) => {
            const a = Math.abs(v), soft = .22;
            if (a <= limit - soft) return v;
            return Math.sign(v) * (limit - soft + soft * (1 - Math.exp(-(a - limit + soft) / soft)));
          };
          ax = lerp(ax, contain(ax, bx), flightWeight);
          ay = lerp(ay, contain(ay, by), flightWeight);
        }
        return [ax, ay, az];
      };
      let [x, y, z] = pathAt(p);

      // Scroll suction vortex: pull icons & posts smoothly back INTO the phone!
      if (suckP > 0.001) {
        const sw = Math.sin(suckP * Math.PI) * 0.75;
        const ang = it.vortexAngle + suckP * 2.4;
        x = lerp(x, px, suckP) + Math.cos(ang) * sw * (1 - suckP);
        y = lerp(y, py, suckP) + Math.sin(ang) * sw * (1 - suckP);
        z = lerp(z, pz + 0.1, suckP);
      }

      // Heartbeat pulse when mouse hovers near Like badge!
      let heartBoost = 1.0;
      if (it === likeItem && !mob && scrollP < 0.15) {
        projVec.set(x, y, z).project(camera);
        const dHover = Math.hypot(pointer.tx - projVec.x, pointer.ty - projVec.y);
        const isHovering = forcedLikeHover || (pointer.active && dHover < 0.30);
        it.hover = lerp(it.hover || 0, isHovering ? 1 : 0, .12);
        if (it.hover > .001) {
          const beatPhase = (t * 2.2) % 1;
          const beat = Math.exp(-Math.pow((beatPhase - 0.14) / 0.07, 2)) + 0.72 * Math.exp(-Math.pow((beatPhase - 0.34) / 0.08, 2));
          heartBoost = 1 + (0.12 + beat * 0.22) * it.hover;
          z += 0.35 * it.hover;
        }
      }

      it.group.position.set(x, y, z);

      const popScale = it.isReaction ? (1 + launchPulse * .035) : 1.0;
      const suckScale = 1 - Math.pow(suckP, 1.35);
      const grow = burstCurve(clamp01(dt / (it.duration * .78)));
      const finalSc = scBase * lerp(.12, 1, grow) * popScale * heartBoost * suckScale;
      it.group.scale.setScalar(Math.max(0.001, finalSc));
      setFade(it.fade, smoothstep(0, .16, dt));

      const spinLeft = 1 - softSpringFlight(p);
      const dir = it.index % 2 === 0 ? 1 : -1;
      const tilt = lerp(.07, .21, depth);
      it.group.rotation.set(
        it.rx + Math.sin(floatT * .58 + it.phase) * .035 * floatIn + spinLeft * .72 * dir + suckP * 1.4 - mouseY * tilt * .72,
        it.ry + Math.cos(floatT * .52 + it.phase) * .045 * floatIn + spinLeft * 1.35 * dir + suckP * 2.1 + mouseX * tilt,
        it.rz + Math.sin(floatT * .48 + it.phase) * .025 * floatIn + spinLeft * .48 * dir + suckP * 1.8 - mouseX * tilt * .16
      );

      it.trails.forEach((tr, k) => {
        const lag = .065 + k * .06;
        const q = p - lag / it.duration * 1.0;
        const visible = p < .88 && q > 0 && suckP < .01 && !reducedMotion;
        tr.mesh.visible = visible;
        if (!visible) return;
        const pos = pathAt(q);
        tr.mesh.position.set(pos[0], pos[1], pos[2] - .08 - k * .04);
        tr.mesh.rotation.set(it.group.rotation.x, it.group.rotation.y, it.group.rotation.z);
        const g = burstCurve(clamp01(q / .78));
        tr.mesh.scale.setScalar(Math.max(.001, scBase * lerp(.12, 1, g) * (.94 - k * .08)));
        tr.mat.opacity = (k === 0 ? .30 : .15) * Math.sin(Math.PI * clamp01(p / .88)) * smoothstep(0, .12, dt);
      });
    });

    // --- (A) PERIODIC NEW POST LAUNCHING OUT OF PHONE INTO ORBIT ---
    if (t >= 2.6 && suckP < 0.85) {
      const texIdx = launchCycleIdx % launchTextures.length;
      if (texIdx !== lastLaunchIdx) {
        lastLaunchIdx = texIdx;
        launchFaceMaterial.map = launchTextures[texIdx];
        launchFaceMaterial.needsUpdate = true;
      }
      launchGroup.visible = true;

      const flyIn = softSpring(clamp01(launchLocalT / 1.10));
      const fadeOut = launchLocalT > 2.10 ? smoothstep(2.10, launchPeriod, launchLocalT) : 0;
      const orbitX = mob ? 0.0 : (0.78 * spreadX);
      const orbitY = mob ? 0.28 : 1.82;
      const orbitZ = mob ? 0.55 : 0.92;

      const arcY = Math.sin(clamp01(launchLocalT / 1.10) * Math.PI) * 0.25;
      let lx = lerp(px, orbitX + Math.sin(launchLocalT * 1.5) * 0.14, flyIn);
      let ly = lerp(py + 0.2, orbitY + Math.cos(launchLocalT * 1.3) * 0.10, flyIn) + arcY + fadeOut * 0.7;
      let lz = lerp(pz + 0.2, orbitZ, clamp01(flyIn));

      if (suckP > 0.001) {
        lx = lerp(lx, px, suckP);
        ly = lerp(ly, py, suckP);
        lz = lerp(lz, pz, suckP);
      }

      const launchInteraction = smoothstep(.15, .9, launchLocalT) * (1 - suckP);
      launchGroup.position.set(lx + mouseX * .12 * launchInteraction, ly + mouseY * .08 * launchInteraction, lz);
      const lBaseSc = mob ? 0.42 : (0.76 * lerp(1.0, 0.90, narrowT));
      const lSc = lBaseSc * lerp(.30, 1, easeOutSoft(launchLocalT / 1.0)) * (1 - .18 * fadeOut) * (1 - suckP);
      launchGroup.scale.setScalar(Math.max(0.001, lSc));
      setFade(launchFade, smoothstep(0, .40, launchLocalT) * (1 - fadeOut));
      launchGroup.rotation.set(
        0.04 + (1 - easeOutSoft(launchLocalT / 1.1)) * 0.20,
        -0.12 + (1 - easeOutSoft(launchLocalT / 1.1)) * 0.35 + Math.sin(launchLocalT * .9) * 0.06,
        0.06 - fadeOut * 0.25
      );
      launchGroup.rotation.x -= mouseY * .08 * launchInteraction;
      launchGroup.rotation.y += mouseX * .12 * launchInteraction;
    } else {
      launchGroup.visible = false;
    }

    // --- (B) POP-UP NOTIFICATION BUBBLES ON BRAND ICONS ---
    notifs.forEach((nf) => {
      const parent = brandMap[nf.parentId];
      if (!parent || !parent.group.visible || boomDt < 0.75 || suckP > 0.25) {
        nf.mesh.visible = false;
        return;
      }
      const cyclePos = ((boomDt - 0.75 - nf.startOffset) % 6.4 + 6.4) % 6.4;
      if (cyclePos < 0 || cyclePos > 2.2) {
        nf.mesh.visible = false;
        return;
      }
      nf.mesh.visible = true;
      const inP = easeOutSoft(clamp01(cyclePos / 0.65));
      const outP = cyclePos > 1.65 ? smoothstep(1.65, 2.2, cyclePos) : 0;
      const vis = smoothstep(0, .40, cyclePos) * (1 - outP) * (1 - suckP * 4);

      const nSc = (mob ? 0.64 : lerp(0.95, 0.86, narrowT)) * lerp(.82, 1, inP);
      nf.mesh.scale.setScalar(nSc);
      nf.mat.opacity = clamp01(vis);

      const pos = parent.group.position;
      let nx = pos.x + nf.ox * (mob ? 0.55 : 1.0);
      let ny = pos.y + nf.oy * (mob ? 0.70 : 1.0) + (1 - vis) * -0.12;
      const nz = pos.z + 0.32;

      // Keep notification bubble inside frustum too!
      const dZ = Math.max(2.0, camZ - nz);
      const vH = dZ * tanHalfFov;
      const vW = vH * aspect;
      nx = Math.max(-vW + 0.85 * nSc, Math.min(vW - 0.85 * nSc, nx));
      ny = Math.max(-vH + 0.28 * nSc, Math.min(vH - 0.28 * nSc, ny));
      if (!mob && nf.parentId === 'max') {
        const cornerW = frontContainer.clientWidth || window.innerWidth;
        const cornerH = frontContainer.clientHeight || window.innerHeight;
        const reservedX = vW - (112 / cornerW) * 2 * vW;
        const reservedY = vH - (112 / cornerH) * 2 * vH;
        if (nx + .78 * nSc > reservedX && ny + .16 * nSc > reservedY) {
          nx = reservedX - .78 * nSc;
        }
      }

      nf.mesh.position.set(nx, ny, nz);
    });

    backRenderer.render(backScene, camera);
    frontRenderer.render(frontScene, camera);
  }

  let rafId = 0;
  let startMs = performance.now();
  let manual = false;
  let currentT = 0;
  let loopOn = false;
  let heroInView = true;
  let pageVisible = document.visibilityState !== 'hidden';
  const heroRoot = backContainer.closest('section') || backContainer.parentElement || backContainer;

  function applyPixelRatio(next) {
    const clamped = Math.max(1, Math.min(2, next));
    if (Math.abs(clamped - pixelRatio) < 0.01) return;
    pixelRatio = clamped;
    backRenderer.setPixelRatio(pixelRatio);
    frontRenderer.setPixelRatio(pixelRatio);
    resize();
  }

  function adaptPixelRatio(now) {
    if (lastFrameMs) {
      const dt = now - lastFrameMs;
      if (dt > 28) slowFrames += 1;
      else slowFrames = Math.max(0, slowFrames - 1);
      if (slowFrames >= 10 && pixelRatio > 1) {
        applyPixelRatio(pixelRatio - 0.25);
        slowFrames = 0;
      }
    }
    lastFrameMs = now;
  }

  function shouldRun() {
    return !reducedMotion && heroInView && pageVisible;
  }

  function stopLoop() {
    loopOn = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    lastFrameMs = 0;
  }

  function startLoop() {
    if (loopOn || !shouldRun()) return;
    loopOn = true;
    startMs = performance.now() - currentT * 1000;
    rafId = requestAnimationFrame(tick);
  }

  function syncLoop() {
    if (shouldRun()) startLoop();
    else stopLoop();
  }

  window.__KLIQ_V6__ = {
    setManual(f) { manual = !!f; if (manual) stopLoop(); else syncLoop(); },
    setTime(sec) {
      parallaxDt = manual ? (sec > currentT ? Math.min(.1, sec - currentT) : 1 / 60) : 0;
      currentT = sec;
      forceScreen = true;
      applyState(sec);
      forceScreen = false;
      parallaxDt = 0;
    },
    setScroll(p) {
      manualScroll = true;
      scrollTarget = clamp01(p);
      scrollP = scrollTarget;
      applyState(currentT);
    },
    releaseScroll() { manualScroll = false; readScrollFromWindow(); },
    setLikeHover(f) { forcedLikeHover = !!f; },
    inspect() {
      camera.updateMatrixWorld(true);
      const rect = frontContainer.getBoundingClientRect();
      const measure = (group) => {
        group.updateMatrixWorld(true);
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        group.traverse((o) => {
          if (!o.isMesh || o.material.map === shadowTex || o === phoneGlowMesh) return;
          const pos = o.geometry.attributes.position;
          for (let k = 0; k < pos.count; k++) {
            const v = new THREE.Vector3().fromBufferAttribute(pos, k).applyMatrix4(o.matrixWorld).project(camera);
            const x = rect.left + (v.x + 1) * .5 * rect.width;
            const y = rect.top + (1 - v.y) * .5 * rect.height;
            minX = Math.min(minX, x); maxX = Math.max(maxX, x);
            minY = Math.min(minY, y); maxY = Math.max(maxY, y);
          }
        });
        return [minX, minY, maxX, maxY].map(v => Math.round(v * 10) / 10);
      };
      return {
        section: [rect.left, rect.top, rect.right, rect.bottom],
        pixelRatio,
        parallax: { x: parallax.x, y: parallax.y, active: parallax.active },
        phoneTilt: [phoneGroup.rotation.x, phoneGroup.rotation.y, phoneGroup.position.x, phoneGroup.position.y],
        trailsVisible: items.reduce((n, it) => n + it.trails.filter(tr => tr.mesh.visible).length, 0),
        phone: { visible: phoneGroup.visible, opacity: phoneFade[0].mat.opacity, scale: phoneGroup.scale.x, bounds: measure(phoneGroup) },
        icons: items.filter(it => it.id).map(it => ({ id: it.id, visible: it.group.visible, opacity: it.fade[1].mat.opacity, bounds: measure(it.group) }))
      };
    },
  };

  if (reducedMotion) {
    currentT = 4.0;
    forceScreen = true;
    applyState(4.0);
    forceScreen = false;
    return { destroy() { backRenderer.dispose(); frontRenderer.dispose(); } };
  }

  function tick(now) {
    if (!loopOn) {
      rafId = 0;
      return;
    }
    rafId = requestAnimationFrame(tick);
    if (manual) return;
    const previousT = currentT;
    currentT = (now - startMs) / 1000;
    parallaxDt = Math.max(0, Math.min(.1, currentT - previousT));
    applyState(currentT);
    parallaxDt = 0;
    adaptPixelRatio(now);
  }

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      heroInView = entries[0] ? entries[0].isIntersecting : true;
      if (heroInView) applyState(currentT);
      syncLoop();
    }, { rootMargin: '60px 0px', threshold: 0 });
    io.observe(heroRoot);
  }

  const onVis = () => {
    pageVisible = document.visibilityState !== 'hidden';
    if (pageVisible && heroInView) applyState(currentT);
    syncLoop();
  };
  document.addEventListener('visibilitychange', onVis);

  applyState(0);
  syncLoop();

  return {
    destroy() {
      stopLoop();
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', readScrollFromWindow);
      backRenderer.dispose();
      frontRenderer.dispose();
    },
  };
}
