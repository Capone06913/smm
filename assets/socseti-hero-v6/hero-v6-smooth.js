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
    parallax.clientX = e.clientX;
    parallax.clientY = e.clientY;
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

function rectGap(a, b) {
  const dx = Math.max(a[0] - b[2], b[0] - a[2]);
  const dy = Math.max(a[1] - b[3], b[1] - a[3]);
  if (dx < 0 && dy < 0) return Math.max(dx, dy);
  if (dx < 0) return dy;
  if (dy < 0) return dx;
  return Math.hypot(dx, dy);
}

// Deterministic placement. Larger, more important objects choose first.
function solveLayout(nodes, obstacles, W, H, gap, edge) {
  const n = nodes.length;
  const pos = nodes.map(nd => [nd.px, nd.py]);
  const placed = new Array(n).fill(false);

  const box = (i, x, y) => [
    x - nodes[i].w / 2, y - nodes[i].h / 2,
    x + nodes[i].w / 2, y + nodes[i].h / 2
  ];

  function cost(i, x, y, useAll) {
    const nd = nodes[i];
    const b = box(i, x, y);
    let c = 0;
    for (let j = 0; j < obstacles.length; j++) {
      const o = obstacles[j];
      const dx = Math.max(b[0] - o[2], o[0] - b[2]);
      const dy = Math.max(b[1] - o[3], o[1] - b[3]);
      if (dx >= gap || dy >= gap) continue;
      const d = dx < 0 && dy < 0 ? Math.max(dx, dy) :
        (dx < 0 ? dy : (dy < 0 ? dx : Math.hypot(dx, dy)));
      if (d < gap) c += (gap - d + 2) * (gap - d + 2) * 2500;
    }
    for (let j = 0; j < n; j++) {
      if (j === i || (!useAll && !placed[j])) continue;
      const dx = Math.abs(x - pos[j][0]) - (nd.w + nodes[j].w) / 2;
      if (dx >= gap) continue;
      const dy = Math.abs(y - pos[j][1]) - (nd.h + nodes[j].h) / 2;
      if (dy >= gap) continue;
      const d = dx < 0 && dy < 0 ? Math.max(dx, dy) :
        (dx < 0 ? dy : (dy < 0 ? dx : Math.hypot(dx, dy)));
      if (d < gap) c += (gap - d + 2) * (gap - d + 2) * 2500;
    }
    const ax = x - nd.px, ay = y - nd.py;
    c += (ax * ax + ay * ay) * (nd.weight || 1);
    return c;
  }

  function limits(i) {
    return [
      edge + nodes[i].w / 2, W - edge - nodes[i].w / 2,
      edge + nodes[i].h / 2, H - edge - nodes[i].h / 2
    ];
  }
  function confine(i, x, y) {
    const l = limits(i);
    return [Math.max(l[0], Math.min(l[1], x)), Math.max(l[2], Math.min(l[3], y))];
  }

  const order = nodes.map((_, i) => i).sort((a, b) => (nodes[b].priority || 0) - (nodes[a].priority || 0));

  function search(i, useAll, full) {
    const [x0, x1, y0, y1] = limits(i);
    let best = confine(i, useAll ? pos[i][0] : nodes[i].px, useAll ? pos[i][1] : nodes[i].py);
    let bc = cost(i, best[0], best[1], useAll);
    const base = confine(i, nodes[i].px, nodes[i].py);
    const baseCost = cost(i, base[0], base[1], useAll);
    if (baseCost < bc) { best = base; bc = baseCost; }

    let step = full ? Math.max(12, Math.min(W, H) / 32) : Math.max(8, Math.min(W, H) / 48);
    const cx = best[0], cy = best[1];
    // Scan radial candidates around the preferred location first.
    const radius = full ? Math.max(W, H) : Math.max(90, Math.min(W, H) * .35);
    const origin = full ? base : [cx, cy];
    for (let ring = 0; ring <= 1; ring++) {
      const sx0 = Math.max(x0, origin[0] - radius), sx1 = Math.min(x1, origin[0] + radius);
      const sy0 = Math.max(y0, origin[1] - radius), sy1 = Math.min(y1, origin[1] + radius);
      for (let y = sy0; y <= sy1 + .01; y += step) {
        for (let x = sx0; x <= sx1 + .01; x += step) {
          // Lower bound: distance alone already worse.
          const lower = ((x - nodes[i].px) ** 2 + (y - nodes[i].py) ** 2) * (nodes[i].weight || 1);
          if (lower >= bc) continue;
          const c = cost(i, x, y, useAll);
          if (c < bc) { bc = c; best = [x, y]; }
        }
      }
      break;
    }
    for (let s = step / 2; s >= 2; s /= 2) {
      let improved = true;
      let guard = 0;
      while (improved && guard++ < 5) {
        improved = false;
        const ox = best[0], oy = best[1];
        for (let yy = -1; yy <= 1; yy++) for (let xx = -1; xx <= 1; xx++) {
          if (!xx && !yy) continue;
          const p = confine(i, ox + xx * s, oy + yy * s);
          const c = cost(i, p[0], p[1], useAll);
          if (c < bc - .001) {
            bc = c; best = p; improved = true;
          }
        }
      }
    }
    pos[i] = best;
  }

  for (const i of order) {
    search(i, false, true);
    placed[i] = true;
  }
  for (let sweep = 0; sweep < 4; sweep++) {
    const seq = sweep % 2 ? order.slice().reverse() : order;
    for (const i of seq) search(i, true, false);
  }

  // Move any remaining conflicting object to a free area.
  const conflict = i => cost(i, pos[i][0], pos[i][1], true) -
    ((pos[i][0] - nodes[i].px) ** 2 + (pos[i][1] - nodes[i].py) ** 2) * (nodes[i].weight || 1);
  for (let pass = 0; pass < 3; pass++) {
    let any = false;
    for (const i of order.slice().reverse()) {
      if (conflict(i) > 100) {
        any = true;
        search(i, true, true);
      }
    }
    if (!any) break;
  }

  let violations = 0;
  let minGap = Infinity;
  for (let i = 0; i < n; i++) {
    const a = box(i, pos[i][0], pos[i][1]);
    for (const o of obstacles) {
      const d = rectGap(a, o);
      minGap = Math.min(minGap, d);
      if (d < gap - .5) violations += gap - d;
    }
    for (let j = i + 1; j < n; j++) {
      const d = rectGap(a, box(j, pos[j][0], pos[j][1]));
      minGap = Math.min(minGap, d);
      if (d < gap - .5) violations += gap - d;
    }
  }
  return { pos, violations, minGap };
}

function spreadLayout(nodes, obstacles, W, H, initial, desired, edge, iterations=180) {
 const n=nodes.length;
 const pos=initial.map(p=>p.slice());
 for(let step=0;step<iterations;step++){
   const F=nodes.map(()=>[0,0]);
   const push=(i,a,b,other,strength)=>{
     const dx=a[0]-b[0],dy=a[1]-b[1];
     const sx=Math.abs(dx)-(a[2]+b[2])/2;
     const sy=Math.abs(dy)-(a[3]+b[3])/2;
     if(sx>=desired||sy>=desired)return null;
     let d;
     if(sx<0&&sy<0)d=Math.max(sx,sy);
     else if(sx<0)d=sy;
     else if(sy<0)d=sx;
     else d=Math.hypot(sx,sy);
     if(d>=desired)return null;
     let fx=0,fy=0;
     if(sx>0&&sy>0){
       fx=Math.sign(dx||1)*sx/d*(desired-d);
       fy=Math.sign(dy||1)*sy/d*(desired-d);
     }else if(sx>sy){
       fx=Math.sign(dx||1)*(desired-sx);
     }else{
       fy=Math.sign(dy||1)*(desired-sy);
     }
     F[i][0]+=fx*strength;F[i][1]+=fy*strength;
     return [fx,fy];
   };
   const A=nodes.map((nd,i)=>[pos[i][0],pos[i][1],nd.w,nd.h]);
   for(let i=0;i<n;i++){
     for(let j=i+1;j<n;j++){
       const f=push(i,A[i],A[j],j,.22);
       if(f){F[j][0]-=f[0]*.22;F[j][1]-=f[1]*.22;}
     }
     for(const o of obstacles){
       push(i,A[i],[(o[0]+o[2])/2,(o[1]+o[3])/2,o[2]-o[0],o[3]-o[1]],-1,.45);
     }
   }
   for(let i=0;i<n;i++){
     const nd=nodes[i];
     pos[i][0]=Math.max(edge+nd.w/2,Math.min(W-edge-nd.w/2,pos[i][0]+Math.max(-8,Math.min(8,F[i][0]))));
     pos[i][1]=Math.max(edge+nd.h/2,Math.min(H-edge-nd.h/2,pos[i][1]+Math.max(-8,Math.min(8,F[i][1]))));
   }
 }
 return pos;
}
function layoutScore(nodes,obstacles,pos,gap){
 let violations=0,minGap=Infinity;
 const box=i=>[pos[i][0]-nodes[i].w/2,pos[i][1]-nodes[i].h/2,pos[i][0]+nodes[i].w/2,pos[i][1]+nodes[i].h/2];
 for(let i=0;i<nodes.length;i++){
  const a=box(i);
  for(const o of obstacles){const d=rectGap(a,o);minGap=Math.min(minGap,d);if(d<gap)violations+=gap-d;}
  for(let j=i+1;j<nodes.length;j++){const d=rectGap(a,box(j));minGap=Math.min(minGap,d);if(d<gap)violations+=gap-d;}
 }
 return {violations,minGap};
}

  // Final positions are arranged on the screen; the release flights end at these points.
  const desktopLayout = [
    [.075,.155], [.845,.195], [.835,.725], [.075,.805],
    [.585,.105], [.275,.885],
    [.105,.490], [.205,.800], [.925,.450],
    [.535,.900], [.305,.120],
    [.405,.910], [.685,.100], [.175,.110],
    [.935,.610],
    [.185,.320], [.950,.885],
    [.435,.110], [.665,.920]
  ];
  const mobileLayout = [
    [.155,.375], [.835,.350], [.840,.825], [.155,.825],
    [.460,.310], [.850,.955],
    [.150,.555], [.155,.700], [.850,.575],
    [.650,.950], [.650,.315],
    [.300,.430], [.835,.455], [.200,.285],
    [.850,.705],
    [.120,.955], [.650,.435],
    [.475,.420], [.360,.950]
  ];
  const desktopFactors = [.96,.94,.91,.94,.88,.89,.84,.85,.84,.82,.82,.82,.82,.86,.81,.83,.81];
  const mobileFactors  = [1.0,.96,.95,.97,.90,.90,.90,.88,.88,.82,.84,.82,.82,.86,.82,.86,.84];
  const restingTilts = [-.20,.17,-.13,.20,.24,-.22,-.11,.10,.08,-.14,.13,-.11,.09,.12,-.08,-.20,.18];

  items.forEach((it, i) => {
    const f = (a, b, k) => a + (b - a) * (((i * k) % 17) / 16);
    it.rz = restingTilts[i];
    it.floatMotion = {
      ax: f(3.0, 6.2, 5),
      ay: f(3.2, 6.8, 7),
      sx: f(.48, 1.12, 3),
      sy: f(.55, 1.23, 11),
      sr: f(.43, 1.05, 13),
      px: (i * 2.39996 + .35) % (Math.PI * 2),
      py: (i * 1.713 + 1.2) % (Math.PI * 2),
      pr: (i * 2.897 + 2.1) % (Math.PI * 2),
      rot: f(.035, .078, 9)
    };
    // Keep distant objects calmer to preserve the sense of depth.
    if (it.layer === 'back') {
      it.floatMotion.ax *= .72;
      it.floatMotion.ay *= .72;
    }
    it.baseScale = { sc: it.sc, mobSc: it.mobSc };
    it.sc *= desktopFactors[i];
    it.mobSc *= mobileFactors[i];
  });

  const cornerEls = [
    trailSection.querySelector('#kv6DofTl'),
    trailSection.querySelector('#kv6DofBr')
  ];
  const cornerAngles = [-14 * Math.PI / 180, 12 * Math.PI / 180];

  const cornerCache = new WeakMap();
  function localBoxCorners(group) {
    if (cornerCache.has(group)) return cornerCache.get(group);
    group.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(group.matrixWorld).invert();
    const result = [];
    group.traverse(o => {
      if (!o.isMesh || !o.geometry || o.material.map === shadowTex || o === phoneGlowMesh) return;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      const b = o.geometry.boundingBox;
      // Use the actual vertices for rounded bodies; cache a reduced set of extremes below.
      const rel = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld);
      const p = o.geometry.attributes.position;
      // Sample vertices and always include directional extremes in local space.
      const pts = [];
      const step = Math.max(1, Math.floor(p.count / 96));
      for (let k = 0; k < p.count; k += step) {
        pts.push(new THREE.Vector3().fromBufferAttribute(p, k).applyMatrix4(rel));
      }
      const positions = [];
      for (let k = 0; k < p.count; k++) positions.push(new THREE.Vector3().fromBufferAttribute(p, k).applyMatrix4(rel));
      for (let a = 0; a < 24; a++) {
        const ang = a / 24 * Math.PI * 2;
        for (const dz of [-.35, 0, .35]) {
          const dx = Math.cos(ang), dy = Math.sin(ang);
          let best = null, value = -Infinity;
          for (const v of positions) {
            const q = v.x * dx + v.y * dy + v.z * dz;
            if (q > value) { value = q; best = v; }
          }
          if (best) pts.push(best);
        }
      }
      result.push(...pts);
    });
    const unique = new Map();
    for (const v of result) unique.set(v.x.toFixed(4) + ',' + v.y.toFixed(4) + ',' + v.z.toFixed(4), v);
    cornerCache.set(group, [...unique.values()]);
    return result;
  }

  const layoutMatrix = new THREE.Matrix4();
  const layoutQuat = new THREE.Quaternion();
  const layoutEuler = new THREE.Euler();
  const layoutPos = new THREE.Vector3();
  const layoutScale = new THREE.Vector3();
  const layoutVec = new THREE.Vector3();

  function boundsAt(group, x, y, z, sc, rx, ry, rz, view) {
    layoutEuler.set(rx, ry, rz, group.rotation.order);
    layoutQuat.setFromEuler(layoutEuler);
    layoutPos.set(x, y, z);
    layoutScale.set(sc, sc, sc);
    layoutMatrix.compose(layoutPos, layoutQuat, layoutScale);
    return projectPoints(localBoxCorners(group), layoutMatrix, view);
  }

  function projectPoints(points, matrix, view) {
    let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity;
    const tan = Math.tan(camera.fov * Math.PI / 360);
    for (let i = 0; i < points.length; i++) {
      layoutVec.copy(points[i]).applyMatrix4(matrix);
      const d = Math.max(.1, view.camZ - layoutVec.z) * tan;
      const x = view.W * .5 + layoutVec.x / (d * camera.aspect) * view.W * .5;
      const y = view.H * .5 - layoutVec.y / d * view.H * .5;
      if (x < l) l = x;
      if (x > r) r = x;
      if (y < t) t = y;
      if (y > b) b = y;
    }
    return [l, t, r, b];
  }

  function currentBounds(group, view) {
    group.updateMatrixWorld(true);
    return projectPoints(localBoxCorners(group), group.matrixWorld, view);
  }

  function finalDOMBounds(rect) {
    const lines = [...trailSection.querySelectorAll('.kv6-line')];
    const poster = trailSection.querySelector('.kv6-poster');
    const title = trailSection.querySelector('.kv6-title');
    const corners = cornerEls.filter(Boolean);
    const els = [...lines, poster, title, ...corners].filter(Boolean);
    const saved = els.map(el => el.getAttribute('style'));
    lines.forEach((line, idx) => {
      line.style.setProperty('animation', 'none', 'important');
      line.style.setProperty('transform', idx === 1 ? 'rotate(-2.2deg)' : 'none', 'important');
    });
    if (poster) poster.style.setProperty('transform', 'none', 'important');
    if (title) title.style.setProperty('animation', 'none', 'important');
    corners.forEach(el => {
      const idx = cornerEls.indexOf(el);
      el.style.setProperty('transform', 'rotate(' + (idx === 0 ? -14 : 12) + 'deg)', 'important');
    });
    const local = el => {
      const b = el.getBoundingClientRect();
      return [b.left - rect.left, b.top - rect.top, b.right - rect.left, b.bottom - rect.top];
    };
    const titles = lines.map(local);
    const cornerBoxes = cornerEls.map(el => {
      if (!el || getComputedStyle(el).display === 'none') return null;
      return local(el);
    });
    els.forEach((el, i) => {
      if (saved[i] === null) el.removeAttribute('style');
      else el.setAttribute('style', saved[i]);
    });
    return { titles, corners: cornerBoxes };
  }

  let sceneLayout = null;
  let layoutDirty = true;
  if (document.fonts) {
    document.fonts.ready.then(() => { layoutDirty = true; });
    if (document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { layoutDirty = true; });
  }

  function expandBounds(b, x, y = x) {
    return [b[0] - x, b[1] - y, b[2] + x, b[3] + y];
  }

  function getSceneLayout(view, mob, narrowT, spreadX) {
    const { W, H, camZ } = view;
    const key = [W, H, mob, camera.aspect.toFixed(4)].join(':');
    if (sceneLayout && sceneLayout.key === key && !layoutDirty) return sceneLayout;
    layoutDirty = false;

    const tan = Math.tan(camera.fov * Math.PI / 360);
    const toWorld = (x, y, z) => {
      const hh = (camZ - z) * tan;
      return [((x / W) * 2 - 1) * hh * camera.aspect, (1 - (y / H) * 2) * hh];
    };
    const toScreen = (x, y, z) => {
      const hh = (camZ - z) * tan;
      return [W / 2 + x / (hh * camera.aspect) * W / 2, H / 2 - y / hh * H / 2];
    };

    const dom = finalDOMBounds(view.rect);
    const phoneX = mob ? 0 : 2.68 * spreadX;
    const phoneY = mob ? -1.32 : -.10;
    const phoneZ = mob ? 0 : .36;
    const phoneSc = mob ? .76 : lerp(1.05, .94, narrowT);
    let phone = [Infinity, Infinity, -Infinity, -Infinity];
    for (const a of [-.035, .035]) {
      for (const dz of [0, .07]) {
        const b = boundsAt(phoneGroup, phoneX, phoneY, phoneZ + dz, phoneSc, -.06, -.26 + a, -.08, view);
        phone = [Math.min(phone[0], b[0]), Math.min(phone[1], b[1]), Math.max(phone[2], b[2]), Math.max(phone[3], b[3])];
      }
    }
    const obstacles = [expandBounds(phone, 5, 3), ...dom.titles.map(b => expandBounds(b, 3, 3))];
    dom.corners.forEach(b => { if (b) obstacles.push(expandBounds(b, 4, 4)); });

    const prefs = mob ? mobileLayout : desktopLayout;
    const descriptors = [];
    items.forEach((it, i) => {
      const z = mob ? it.fz * .55 : it.fz;
      const sc = mob ? it.mobSc : it.sc * lerp(1, .92, narrowT);
      const fm = it.floatMotion;
      const mobileMotion = mob ? .42 : 1;
      descriptors.push({
        group: it.group, z, sc, rx: it.rx, ry: it.ry, rz: it.rz,
        padX: fm.ax * mobileMotion + (mob ? 1.5 : 4),
        padY: fm.ay * mobileMotion + (mob ? 1.5 : 4),
        rot: fm.rot
      });
    });
    descriptors.push({
      group: launchGroup, z: mob ? .55 : .92,
      sc: (mob ? .36 : .62 * lerp(1, .90, narrowT)),
      rx: .04, ry: -.12, rz: .06,
      padX: mob ? 2 : 5, padY: mob ? 2 : 5, rot: .06
    });
    descriptors.push({
      group: notifs[0].mesh, z: 1.55,
      sc: mob ? .44 : .76 * lerp(1, .90, narrowT),
      rx: 0, ry: 0, rz: 0,
      padX: 2, padY: 2, rot: 0
    });

    const gap = mob ? 17 : 21;
    const edge = mob ? 9 : 16;
    let best = null;

    for (let attempt = 0; attempt < 5; attempt++) {
      const nodes = descriptors.map((d, i) => {
        // Secondary posts and reactions shrink first only if a viewport is unusually crowded.
        const factor = attempt === 0 ? 1 : Math.pow(i < 4 ? .96 : .91, attempt);
        const sc = d.sc * factor;
        const [wx, wy] = toWorld(W / 2, H / 2, d.z);
        let union = [Infinity, Infinity, -Infinity, -Infinity];
        const poses = [[0, 0, 0]];
        for (const ax of [-1, 1]) for (const ay of [-1, 1]) for (const az of [-1, 1]) poses.push([ax, ay, az]);
        for (const q of poses) {
          const b = boundsAt(d.group, wx, wy, d.z, sc * (i >= 11 && i < 17 ? 1.035 : 1),
            d.rx + q[0] * d.rot * .65, d.ry + q[1] * d.rot * .75, d.rz + q[2] * d.rot, view);
          union = [Math.min(union[0], b[0]), Math.min(union[1], b[1]), Math.max(union[2], b[2]), Math.max(union[3], b[3])];
        }
        const w = union[2] - union[0] + d.padX * 2;
        const h = union[3] - union[1] + d.padY * 2;
        return {
          w, h, sc, z: d.z,
          offsetX: (union[0] + union[2]) / 2 - W / 2,
          offsetY: (union[1] + union[3]) / 2 - H / 2,
          px: prefs[i][0] * W, py: prefs[i][1] * H,
          priority: (i < 4 ? 100000 : 0) + w * h,
          weight: i < 4 ? 1.5 : 1
        };
      });

      const solved = solveLayout(nodes, obstacles, W, H, gap, edge);
      let pos = spreadLayout(nodes, obstacles, W, H, solved.pos, mob ? 21 : 43, edge, mob ? 100 : 180);
      let score = layoutScore(nodes, obstacles, pos, gap);
      const originalScore = layoutScore(nodes, obstacles, solved.pos, gap);
      if (originalScore.violations + .1 < score.violations) {
        pos = solved.pos;
        score = originalScore;
      }
      const result = { nodes, pos, score };
      if (!best || score.violations < best.score.violations) best = result;
      if (score.violations < 1) break;
    }

    const entries = best.nodes.map((nd, i) => {
      const cx = best.pos[i][0], cy = best.pos[i][1];
      const [x, y] = toWorld(cx - nd.offsetX, cy - nd.offsetY, nd.z);
      return {
        x, y, z: nd.z, sc: nd.sc, cx, cy,
        w: nd.w, h: nd.h,
        box: [cx - nd.w / 2, cy - nd.h / 2, cx + nd.w / 2, cy + nd.h / 2]
      };
    });

    sceneLayout = {
      key, entries, toWorld, toScreen, obstacles, phone, corners: dom.corners,
      score: best.score
    };
    return sceneLayout;
  }

  function makeHover() {
    return {
      x: 0, y: 0, rx: 0, ry: 0, rz: 0, a: 0,
      v: { x: 0, y: 0, rx: 0, ry: 0, rz: 0, a: 0 },
      direct: false, pulseAt: -10, pulse: 0
    };
  }
  const itemHover = items.map(makeHover);
  const phoneHover = makeHover();
  const launchHover = makeHover();
  const cornerHover = [makeHover(), makeHover()];

  function stepHover(h, target, dt) {
    if (dt <= 0) return;
    const steps = Math.max(1, Math.ceil(dt / (1 / 120)));
    const s = dt / steps;
    const omega = 14.5;
    const damping = .76;
    for (const k of ['x', 'y', 'rx', 'ry', 'rz', 'a']) {
      const goal = target[k] || 0;
      for (let j = 0; j < steps; j++) {
        const acc = omega * omega * (goal - h[k]) - 2 * damping * omega * h.v[k];
        h.v[k] += acc * s;
        h[k] += h.v[k] * s;
      }
      if (Math.abs(goal - h[k]) < .0001 && Math.abs(h.v[k]) < .0001) {
        h[k] = goal;
        h.v[k] = 0;
      }
    }
  }

  function resetHover(h) {
    for (const k of ['x', 'y', 'rx', 'ry', 'rz', 'a']) {
      h[k] = 0;
      h.v[k] = 0;
    }
    h.direct = false;
    h.pulse = 0;
    h.pulseAt = -10;
  }

  const allHover = [...itemHover, phoneHover, launchHover, ...cornerHover];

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

    const viewRect = frontContainer.getBoundingClientRect();
    const view = {
      W: Math.max(1, frontContainer.clientWidth || window.innerWidth),
      H: Math.max(1, frontContainer.clientHeight || window.innerHeight),
      camZ: baseCamZ,
      rect: viewRect
    };
    camera.position.set(0, 0, baseCamZ);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld(true);
    const layout = getSceneLayout(view, mob, narrowT, spreadX);

    const interaction = canParallax ? smoothstep(INTRO_END, INTRO_END + .45, t) * (1 - smoothstep(0, .45, scrollP)) : 0;
    let cursorX = 0, cursorY = 0;
    let cursorInside = false;
    if (canParallax && parallax.active && interaction > 0) {
      cursorX = (parallax.clientX - viewRect.left) * view.W / Math.max(1, viewRect.width);
      cursorY = (parallax.clientY - viewRect.top) * view.H / Math.max(1, viewRect.height);
      cursorInside = cursorX >= 0 && cursorY >= 0 && cursorX <= view.W && cursorY <= view.H;
    }

    const candidates = [];
    items.forEach((it, i) => {
      candidates.push({ h: itemHover[i], box: it.baseBox || layout.entries[i].box, enabled: it.group.visible !== false });
    });
    candidates.push({ h: launchHover, box: launchGroup.userData.baseBox || layout.entries[17].box, enabled: launchGroup.visible && !!launchGroup.userData.settled });
    cornerEls.forEach((el, i) => {
      if (layout.corners[i] && !mob) {
        candidates.push({ h: cornerHover[i], box: layout.corners[i], enabled: true });
      }
    });

    const pointDistance = (x, y, b) => Math.hypot(
      Math.max(b[0] - x, 0, x - b[2]),
      Math.max(b[1] - y, 0, y - b[3])
    );
    let selected = null;
    let bestScore = Infinity;
    const phoneBox = phoneGroup.userData.baseBox || layout.phone;
    const overPhone = cursorInside && pointDistance(cursorX, cursorY, phoneBox) === 0;

    if (cursorInside && !overPhone) {
      for (const c of candidates) {
        if (!c.enabled) continue;
        const b = c.box;
        const w = Math.max(1, b[2] - b[0]), h = Math.max(1, b[3] - b[1]);
        const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
        const dist = Math.hypot(cursorX - cx, cursorY - cy);
        const outside = pointDistance(cursorX, cursorY, b);
        const reach = Math.max(w, h) * 1.5;
        // React near this object only. The closest object receives the response.
        const localReach = Math.min(reach, Math.hypot(w, h) * .5 + Math.max(w, h) * .75);
        if (dist > localReach) continue;
        const score = outside === 0 ? -1 + dist / Math.max(1, localReach) * .5 :
          dist / localReach + outside / Math.max(w, h) * .25;
        if (score < bestScore) {
          bestScore = score;
          selected = { ...c, cx, cy, w, height: h, dist, localReach, outside };
        }
      }
    }

    const hoverTargets = new Map();
    if (selected) {
      const c = selected;
      const dx = cursorX - c.cx, dy = cursorY - c.cy;
      const direct = c.outside === 0;
      const influence = (1 - smoothstep(c.localReach * .55, c.localReach, c.dist)) * interaction;
      const pull = Math.min(21, c.dist * .55) * influence;
      const ux = c.dist > .001 ? dx / c.dist : 0;
      const uy = c.dist > .001 ? dy / c.dist : 0;
      let nx = dx / Math.max(12, c.w * .62);
      let ny = dy / Math.max(12, c.height * .62);
      const norm = Math.hypot(nx, ny);
      if (norm > 1) { nx /= norm; ny /= norm; }
      const tilt = 18 * Math.PI / 180;
      hoverTargets.set(c.h, {
        x: ux * pull, y: uy * pull,
        rx: ny * tilt * influence,
        ry: nx * tilt * influence,
        rz: nx * .045 * influence,
        a: influence
      });
      if (direct && !c.h.direct) c.h.pulseAt = t;
    }
    for (const c of candidates) {
      c.h.direct = !!(selected && selected.h === c.h && selected.outside === 0);
    }

    if (overPhone) {
      const cx = (phoneBox[0] + phoneBox[2]) / 2, cy = (phoneBox[1] + phoneBox[3]) / 2;
      const nx = Math.max(-1, Math.min(1, (cursorX - cx) / Math.max(1, (phoneBox[2] - phoneBox[0]) / 2)));
      const ny = Math.max(-1, Math.min(1, (cursorY - cy) / Math.max(1, (phoneBox[3] - phoneBox[1]) / 2)));
      hoverTargets.set(phoneHover, { x: 0, y: 0, rx: ny * .075 * interaction, ry: nx * .10 * interaction, rz: 0, a: interaction });
    }

    for (const h of allHover) {
      if (!canParallax || t <= INTRO_END) {
        resetHover(h);
      } else {
        stepHover(h, hoverTargets.get(h) || {}, parallaxDt);
        const age = t - h.pulseAt;
        h.pulse = age >= 0 && age < .85 ? Math.sin(age / .85 * Math.PI * 2) * Math.exp(-age * 3.4) * interaction : 0;
      }
    }
    const mouseX = 0, mouseY = 0;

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
    if (opts.onTime) opts.onTime(t, flash, buildup, scrollP, mouseX, mouseY, cornerHover);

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

    let px = phoneHomeX;
    let py = lerp(phoneHomeY - (mob ? .85 : 1.05), phoneHomeY, enter) - exitP * (mob ? 3.8 : 4.3);
    let pz = lerp(phoneHomeZ - 2.15, phoneHomeZ, enter) - exitP * 0.8;

    const phoneSpring = Math.sin(phoneP * Math.PI) * (1 - phoneP);
    const turn = enter + phoneSpring * .16;
    let prY = -.26 - (25 * Math.PI / 180) * (1 - turn) + Math.sin(t * .65) * .035 * smoothstep(.8, 2, t);
    let prX = -.06 + (12 * Math.PI / 180) * (1 - turn) + exitP * .48;
    let prZ = lerp(-.20, -.08, enter) - exitP * .18;

    if (launchPulse > 0.01 && scrollP < 0.15) {
      pz += launchPulse * 0.07;
    }

    phoneGroup.position.set(px, py, pz);
    phoneGroup.rotation.set(prX, prY, prZ);
    const basePhoneSc = mob ? 0.76 : lerp(1.05, 0.94, narrowT);
    phoneGroup.scale.setScalar(basePhoneSc * lerp(.78, 1, enter) * (1 - exitP * 0.22));
    phoneGroup.visible = phoneAlpha > .001;
    if (t > INTRO_END && scrollP < .45) {
      phoneGroup.userData.baseBox = currentBounds(phoneGroup, view);
      phoneGroup.rotation.x += phoneHover.rx;
      phoneGroup.rotation.y += phoneHover.ry;
    } else {
      phoneGroup.userData.baseBox = null;
    }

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

      const home = layout.entries[it.index];
      const tx = home.x;
      const ty = home.y;
      const tz = home.z;
      const scBase = home.sc;

      const distZ = Math.max(2.0, camZ - tz);
      const visHalfH = distZ * tanHalfFov;
      const visHalfW = visHalfH * aspect;
      const unitsPerPixel = 2 * visHalfH / view.H;
      const padX = home.w * .5 * unitsPerPixel + .04;
      const padY = home.h * .5 * unitsPerPixel + .04;

      const p = clamp01(dt / it.duration);
      const ease = burstCurve(p);

      // Each object floats independently with its own amplitude, speed and phase.
      const floatT = Math.max(0, dt - .65);
      const floatIn = smoothstep(0, 1.35, floatT);
      const fm = it.floatMotion;
      const motionScale = mob ? .42 : 1;
      const dx = Math.sin(floatT * fm.sx + fm.px) * fm.ax * motionScale * unitsPerPixel * floatIn;
      const dy = Math.sin(floatT * fm.sy + fm.py) * fm.ay * motionScale * unitsPerPixel * floatIn;

      const loX = Math.min(-visHalfW + padX, tx - Math.abs(fm.ax * motionScale * unitsPerPixel));
      const hiX = Math.max(visHalfW - padX, tx + Math.abs(fm.ax * motionScale * unitsPerPixel));
      const loY = Math.min(-visHalfH + padY, ty - Math.abs(fm.ay * motionScale * unitsPerPixel));
      const hiY = Math.max(visHalfH - padY, ty + Math.abs(fm.ay * motionScale * unitsPerPixel));
      const tx2 = tx + dx;
      const ty2 = ty + dy;

      const depth = clamp01((it.fz + .9) / 2.28);
      const targetX = tx2;
      const targetY = ty2;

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

      const h = itemHover[it.index];
      const popScale = it.isReaction ? (1 + launchPulse * .035) : 1.0;
      const suckScale = 1 - Math.pow(suckP, 1.35);
      const grow = burstCurve(clamp01(dt / (it.duration * .78)));
      const finalSc = scBase * lerp(.12, 1, grow) * popScale * suckScale;

      const spinLeft = 1 - softSpringFlight(p);
      const dir = it.index % 2 === 0 ? 1 : -1;
      const baseRX = it.rx + Math.sin(floatT * fm.sy + fm.pr) * fm.rot * .65 * floatIn + spinLeft * .72 * dir + suckP * 1.4;
      const baseRY = it.ry + Math.cos(floatT * fm.sx + fm.px) * fm.rot * .75 * floatIn + spinLeft * 1.35 * dir + suckP * 2.1;
      const baseRZ = it.rz + Math.sin(floatT * fm.sr + fm.pr + .8) * fm.rot * floatIn + spinLeft * .48 * dir + suckP * 1.8;

      it.group.position.set(x, y, z);
      it.group.scale.setScalar(Math.max(.001, finalSc));
      it.group.rotation.set(baseRX, baseRY, baseRZ);
      setFade(it.fade, smoothstep(0, .16, dt));

      it.baseBox = currentBounds(it.group, view);
      const hoverActive = t > INTRO_END && suckP < .2 &&
        (Math.abs(h.x) + Math.abs(h.y) + Math.abs(h.a) * 20 + Math.abs(h.rx) + Math.abs(h.ry)) > .002;
      it.hoverPose = null;
      if (hoverActive) {
        const likeBeat = it === likeItem ? Math.sin(t * 8.8) * .008 * Math.max(0, h.a) : 0;
        it.hoverPose = {
          x, y, z, sc: finalSc, rx: baseRX, ry: baseRY, rz: baseRZ,
          dx: h.x * unitsPerPixel,
          dy: -h.y * unitsPerPixel,
          drx: h.rx, dry: h.ry,
          drz: h.rz + h.pulse * .11 * dir,
          ds: Math.max(-.02, Math.min(.12, h.a * .10 + likeBeat)),
          unitsPerPixel
        };
      }

      const shadow = it.group.children[0];
      if (shadow && shadow.material && shadow.material.map === shadowTex) {
        const lift = hoverActive ? Math.max(0, Math.min(1.12, h.a)) : 0;
        shadow.position.set(.08 + .07 * lift, -.14 - .10 * lift, -.14);
        shadow.scale.setScalar(1 + .10 * lift);
        shadow.material.opacity = clamp01(shadow.material.opacity * (1 + .38 * lift));
      }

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
      const launchHome = layout.entries[17];
      const orbitX = launchHome.x;
      const orbitY = launchHome.y;
      const orbitZ = launchHome.z;
      const launchUnit = 2 * (camZ - orbitZ) * tanHalfFov / view.H;

      const arcY = Math.sin(clamp01(launchLocalT / 1.10) * Math.PI) * .25;
      const destX = orbitX + Math.sin(launchLocalT * 1.5) * 3 * launchUnit;
      const destY = orbitY + Math.cos(launchLocalT * 1.3) * 3 * launchUnit;
      // Rise from the phone before moving across the upper part of the scene.
      const f = clamp01(flyIn);
      const extra = flyIn - f;
      const controlX = lerp(px, destX, .18);
      const controlY = destY;
      let lx = (1-f)*(1-f)*px + 2*(1-f)*f*controlX + f*f*destX + extra*(destX-px);
      let ly = (1-f)*(1-f)*(py+.2) + 2*(1-f)*f*controlY + f*f*destY + extra*(destY-py-.2);
      let lz = lerp(pz + .2, orbitZ, clamp01(flyIn));

      if (suckP > 0.001) {
        lx = lerp(lx, px, suckP);
        ly = lerp(ly, py, suckP);
        lz = lerp(lz, pz, suckP);
      }

      const launchInteraction = smoothstep(.15, .9, launchLocalT) * (1 - suckP);
      launchGroup.position.set(lx, ly, lz);
      const lBaseSc = launchHome.sc;
      const lSc = lBaseSc * lerp(.30, 1, easeOutSoft(launchLocalT / 1.0)) * (1 - .18 * fadeOut) * (1 - suckP);
      launchGroup.scale.setScalar(Math.max(.001, lSc));
      setFade(launchFade, smoothstep(0, .40, launchLocalT) * (1 - fadeOut));
      launchGroup.rotation.set(
        .04 + (1 - easeOutSoft(launchLocalT / 1.1)) * .20,
        -.12 + (1 - easeOutSoft(launchLocalT / 1.1)) * .35 + Math.sin(launchLocalT * .9) * .04,
        .06 - fadeOut * .25
      );
      if (suckP < .2) {
        const b = currentBounds(launchGroup, view);
        const shiftX = b[0] < 8 ? 8 - b[0] : (b[2] > view.W - 8 ? view.W - 8 - b[2] : 0);
        const shiftY = b[1] < 8 ? 8 - b[1] : (b[3] > view.H - 8 ? view.H - 8 - b[3] : 0);
        if (shiftX || shiftY) {
          const unit = 2 * (camZ - lz) * tanHalfFov / view.H;
          lx += shiftX * unit;
          ly -= shiftY * unit;
          launchGroup.position.set(lx, ly, lz);
        }
      }
      launchGroup.userData.settled = launchLocalT >= 1.10;
      launchGroup.userData.baseBox = currentBounds(launchGroup, view);
      if (launchGroup.userData.settled && suckP < .2) {
        const h = launchHover;
        launchGroup.position.x += h.x * launchUnit;
        launchGroup.position.y -= h.y * launchUnit;
        launchGroup.rotation.x += h.rx * .65;
        launchGroup.rotation.y += h.ry * .65;
        launchGroup.scale.setScalar(Math.max(.001, lSc * (1 + Math.max(0, h.a) * .08)));
        launchGroup.userData.hoverBase = {
          x: lx, y: ly, z: lz, sc: lSc,
          rx: launchGroup.rotation.x - h.rx * .65,
          ry: launchGroup.rotation.y - h.ry * .65,
          rz: .06 - fadeOut * .25,
          dx: h.x * launchUnit, dy: -h.y * launchUnit,
          drx: h.rx * .65, dry: h.ry * .65, drz: 0,
          ds: Math.max(0, h.a) * .08
        };
      } else {
        launchGroup.userData.hoverBase = null;
      }
    } else {
      launchGroup.visible = false;
    }

    // --- (B) POP-UP NOTIFICATIONS IN THEIR OWN FREE SPACE ---
    const notificationHome = layout.entries[18];
    notifs.forEach((nf, i) => {
      const parent = brandMap[nf.parentId];
      if (!parent || !parent.group.visible || boomDt < .75 || suckP > .25) {
        nf.mesh.visible = false;
        return;
      }
      const elapsed = boomDt - .75;
      const period = 2.4 * notifs.length;
      const cyclePos = ((elapsed - i * 2.4) % period + period) % period;
      if (cyclePos > 2.2 || (elapsed < period && elapsed < i * 2.4)) {
        nf.mesh.visible = false;
        return;
      }
      nf.mesh.visible = true;
      const inP = easeOutSoft(clamp01(cyclePos / .65));
      const outP = cyclePos > 1.65 ? smoothstep(1.65, 2.2, cyclePos) : 0;
      const vis = smoothstep(0, .40, cyclePos) * (1 - outP) * (1 - suckP * 4);
      nf.mesh.scale.setScalar(notificationHome.sc * lerp(.88, 1, inP));
      nf.mat.opacity = clamp01(vis);
      nf.mesh.position.set(notificationHome.x, notificationHome.y, notificationHome.z);
    });

    // Keep the hovered object clear of its neighbours while preserving its 3D response.
    if (t > INTRO_END && suckP < .2) {
      const moving = [];
      items.forEach((it, i) => {
        if (it.group.visible && it.hoverPose) moving.push({ group: it.group, pose: it.hoverPose });
      });
      if (launchGroup.visible && launchGroup.userData.hoverBase) {
        const h = launchHover;
        if (Math.abs(h.x) + Math.abs(h.y) + Math.abs(h.a) > .002) {
          moving.push({ group: launchGroup, pose: launchGroup.userData.hoverBase });
        } else {
          launchGroup.position.set(launchGroup.userData.hoverBase.x, launchGroup.userData.hoverBase.y, launchGroup.userData.hoverBase.z);
        }
      }

      const setPose = (group, q, amount, rotationOnly = false) => {
        group.position.set(q.x + q.dx * amount, q.y + q.dy * amount, q.z);
        const r = rotationOnly ? .35 : amount;
        group.rotation.set(q.rx + q.drx * r, q.ry + q.dry * r, q.rz + q.drz * r);
        group.scale.setScalar(Math.max(.001, q.sc * (1 + q.ds * amount)));
      };

      for (const m of moving) {
        const others = [...layout.obstacles];
        for (const it of items) {
          if (it.group.visible && it.group !== m.group) others.push(currentBounds(it.group, view));
        }
        if (launchGroup.visible && launchGroup !== m.group && launchGroup.userData.settled && launchLocalT < 2.35) {
          others.push(currentBounds(launchGroup, view));
        }
        for (const nf of notifs) {
          if (nf.mesh.visible && nf.mat.opacity > .1) others.push(currentBounds(nf.mesh, view));
        }

        const safe = amount => {
          setPose(m.group, m.pose, amount);
          const b = currentBounds(m.group, view);
          if (b[0] < 3 || b[1] < 3 || b[2] > view.W - 3 || b[3] > view.H - 3) return false;
          for (const o of others) {
            if (rectGap(b, o) < 16.6) return false;
          }
          return true;
        };

        if (!safe(1)) {
          let lo = 0, hi = 1;
          for (let k = 0; k < 9; k++) {
            const mid = (lo + hi) / 2;
            if (safe(mid)) lo = mid; else hi = mid;
          }
          // A small rotation can remain visible even when translation is limited.
          setPose(m.group, m.pose, lo);
          const baseTilt = Math.min(.45, lo + .25);
          const q = m.pose;
          const oldRX = m.group.rotation.x, oldRY = m.group.rotation.y;
          m.group.rotation.x = q.rx + q.drx * baseTilt;
          m.group.rotation.y = q.ry + q.dry * baseTilt;
          const b = currentBounds(m.group, view);
          if (others.some(o => rectGap(b, o) < 16.6) || b[0] < 3 || b[1] < 3 || b[2] > view.W - 3 || b[3] > view.H - 3) {
            m.group.rotation.x = oldRX;
            m.group.rotation.y = oldRY;
          }
        }
      }
    }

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
        hover: items.map((it, i) => ({ x: itemHover[i].x, y: itemHover[i].y, rx: itemHover[i].rx, ry: itemHover[i].ry, a: itemHover[i].a, rotation: [it.group.rotation.x, it.group.rotation.y, it.group.rotation.z] })),
        phoneHover: { rx: phoneHover.rx, ry: phoneHover.ry, a: phoneHover.a },
        layoutScore: sceneLayout ? sceneLayout.score : null,
        trailsVisible: items.reduce((n, it) => n + it.trails.filter(tr => tr.mesh.visible).length, 0),
        phone: { visible: phoneGroup.visible, opacity: phoneFade[0].mat.opacity, scale: phoneGroup.scale.x, bounds: measure(phoneGroup) },
        icons: items.filter(it => it.id).map(it => ({ id: it.id, visible: it.group.visible, opacity: it.fade[1].mat.opacity, bounds: measure(it.group) })),
        all: items.map((it, idx) => ({ idx, id: it.id || it.kind || it.brand || ('item'+idx), layer: it.layer, visible: it.group.visible, bounds: measure(it.group), pos: [it.group.position.x, it.group.position.y, it.group.position.z].map(v=>+v.toFixed(3)), scale: +it.group.scale.x.toFixed(3) })),
        notifs: notifs.map(nf => ({ id: nf.parentId, visible: nf.mesh.visible, opacity: +nf.mat.opacity.toFixed(2), bounds: measure(nf.mesh) })),
        launch: { visible: launchGroup.visible, bounds: measure(launchGroup) }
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
