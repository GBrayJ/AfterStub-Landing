import { PALETTES } from './data/nights.js';

const W = 360;
const H = 480;

const sceneCache = new Map();

function createOffscreenCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

/**
 * Deterministic drawn concert/rave/festival scenes ported from Afterstub's
 * approved Glow Board prototype (docs/redesign/app.html).
 */
export function generateSceneCanvas(kind, paletteName = 'pink', seed = 1) {
  const cacheKey = `${kind}:${paletteName}:${seed}`;
  if (sceneCache.has(cacheKey)) return sceneCache.get(cacheKey);

  const pal = PALETTES[paletteName] || PALETTES.pink;
  const A = [pal[0], pal[1]];
  const B = [pal[2], pal[3], pal[4]];

  let sd = seed * 7919 + 13;
  const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;

  const c = createOffscreenCanvas(W, H);
  const g = c.getContext('2d');
  const K = '#07050a';

  const lin = (x, y, X, Y, ...stops) => {
    const q = g.createLinearGradient(x, y, X, Y);
    stops.forEach((v, i) => q.addColorStop(i / (stops.length - 1), v));
    return q;
  };

  const disc = (x, y, r, f) => {
    g.fillStyle = f;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  };

  const glow = (x, y, r, col, a = 1) => {
    const z = g.createRadialGradient(x, y, 0, x, y, r);
    z.addColorStop(0, col);
    z.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalAlpha = a;
    g.fillStyle = z;
    g.fillRect(0, 0, W, H);
    g.globalAlpha = 1;
  };

  const add = (fn) => {
    g.globalCompositeOperation = 'lighter';
    fn();
    g.globalCompositeOperation = 'source-over';
  };

  const beam = (x, y, an, s, L, col, a) => {
    const z = g.createLinearGradient(x, y, x + Math.cos(an) * L, y + Math.sin(an) * L);
    z.addColorStop(0, col);
    z.addColorStop(0.8, 'rgba(0,0,0,0)');
    g.globalAlpha = a;
    g.fillStyle = z;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(an - s) * L, y + Math.sin(an - s) * L);
    g.lineTo(x + Math.cos(an + s) * L, y + Math.sin(an + s) * L);
    g.fill();
    g.globalAlpha = 1;
  };

  const crowd = (top, R0 = 12, n0 = 4) => {
    for (let r = 0; r < n0; r++) {
      const R = R0 + r * 8;
      const Y = H * top + r * 44;
      const n = Math.ceil(W / (R * 2.1)) + 1;
      for (let i = 0; i < n; i++) {
        const x = i * R * 2.1 + rn() * R * 1.2 - R * 0.5;
        const y = Y + rn() * R * 0.9;
        const cc = ['#1a1120', '#120c17', '#0a070f', '#040306'][Math.min(3, r + 4 - n0)];
        g.fillStyle = cc;
        g.beginPath();
        g.ellipse(x, y + R * 2.1, R * 1.35, R * 1.5, 0, 0, Math.PI * 2);
        g.fill();
        g.beginPath();
        g.ellipse(x, y, R * 0.62, R * 0.78, 0, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = B[(i + r) % B.length];
        g.globalAlpha = 0.42;
        g.lineWidth = 1.5;
        g.beginPath();
        g.ellipse(x, y, R * 0.62, R * 0.78, 0, 3.6, 5.8);
        g.stroke();
        g.globalAlpha = 1;
        if (rn() < 0.36) {
          const s = rn() < 0.5 ? -1 : 1;
          const hx = x + s * R * (0.7 + rn() * 0.5);
          const hy = y - R * (1.5 + rn() * 1.3);
          g.strokeStyle = cc;
          g.lineCap = 'round';
          g.lineWidth = R * 0.4;
          g.beginPath();
          g.moveTo(x + s * R * 1.05, y + R * 1.4);
          g.quadraticCurveTo(x + s * R * 1.4, y, hx, hy);
          g.stroke();
          if (rn() < 0.3) {
            g.fillStyle = K;
            g.fillRect(hx - R * 0.4, hy - R * 0.95, R * 0.8, R * 1.15);
            g.fillStyle = B[0];
            g.fillRect(hx - R * 0.32, hy - R * 0.86, R * 0.64, R * 0.96);
          }
        }
      }
    }
  };

  const man = (x, y, s, up = 1) => {
    g.fillStyle = K;
    g.strokeStyle = K;
    disc(x, y - 34 * s, 7 * s, K);
    g.beginPath();
    g.moveTo(x - 11 * s, y);
    g.lineTo(x - 9 * s, y - 24 * s);
    g.lineTo(x + 9 * s, y - 24 * s);
    g.lineTo(x + 11 * s, y);
    g.fill();
    g.lineWidth = 5 * s;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x + 7 * s, y - 21 * s);
    g.lineTo(x + (up ? 22 : 16) * s, y - (up ? 48 : 8) * s);
    g.stroke();
  };

  const bust = (x, y, s, hair, rim) => {
    g.fillStyle = K;
    g.beginPath();
    g.moveTo(x - 105 * s, H + 9);
    g.bezierCurveTo(x - 105 * s, y + 92 * s, x - 62 * s, y + 80 * s, x - 22 * s, y + 62 * s);
    g.lineTo(x - 20 * s, y + 30 * s);
    g.lineTo(x + 20 * s, y + 30 * s);
    g.lineTo(x + 22 * s, y + 62 * s);
    g.bezierCurveTo(x + 62 * s, y + 80 * s, x + 105 * s, y + 92 * s, x + 105 * s, H + 9);
    g.fill();
    g.beginPath();
    g.ellipse(x, y, 33 * s, 43 * s, 0, 0, Math.PI * 2);
    g.fill();
    if (hair === 1) {
      for (let i = 0; i < 16; i++) {
        const a = Math.PI + (i / 15) * Math.PI;
        disc(x + Math.cos(a) * 36 * s, y - 6 * s + Math.sin(a) * 42 * s, (12 + rn() * 7) * s, K);
      }
    }
    if (hair === 2) disc(x, y - 52 * s, 18 * s, K);
    if (hair === 3) {
      g.beginPath();
      g.ellipse(x, y + 18 * s, 46 * s, 66 * s, 0, 0, Math.PI * 2);
      g.fill();
    }
    if (hair === 4) {
      g.beginPath();
      g.ellipse(x, y - 20 * s, 42 * s, 26 * s, 0, 0, Math.PI * 2);
      g.fill();
      g.fillRect(x - 60 * s, y - 18 * s, 120 * s, 7 * s);
    }
    g.strokeStyle = rim;
    g.lineWidth = 2.5 * s;
    g.globalAlpha = 0.78;
    g.shadowColor = rim;
    g.shadowBlur = 12;
    g.beginPath();
    g.ellipse(
      x,
      y - (hair === 1 ? 8 : 0) * s,
      (hair === 1 ? 49 : hair === 3 ? 46 : 34) * s,
      (hair === 1 ? 54 : 44) * s,
      0,
      3.5,
      5.9
    );
    g.stroke();
    g.shadowBlur = 0;
    g.globalAlpha = 1;
  };

  // Base vertical wash
  g.fillStyle = lin(0, 0, 0, H, A[0], A[1], A[1], '#050308');
  g.fillRect(0, 0, W, H);

  if (kind === 'stage' || kind === 'confetti' || kind === 'laser') {
    add(() => {
      glow(W * 0.5, H * 0.5, W * 0.75, B[1], 0.6);
      const isLaser = kind === 'laser';
      const n = isLaser ? 16 : 8;
      for (let i = 0; i < n; i++) {
        const x = isLaser ? W * 0.5 : (W * (i + 0.5)) / n;
        const y = isLaser ? H * 0.46 : H * 0.08;
        beam(
          x,
          y,
          isLaser ? (i / 16) * 6.28 + seed : 1.57 + Math.sin(i * 2.3 + seed) * 0.55,
          isLaser ? 0.018 : 0.075,
          H * 1.1,
          B[i % 3],
          isLaser ? 0.95 : 0.52
        );
        glow(x, y, 24, '#fff', 0.8);
      }
      if (kind === 'confetti') {
        for (let i = 0; i < 150; i++) {
          g.save();
          g.translate(rn() * W, rn() * H * 0.75);
          g.rotate(rn() * 6);
          g.fillStyle = [...B, '#fff'][i % 4];
          g.fillRect(0, 0, 3 + rn() * 7, 2 + rn() * 4);
          g.restore();
        }
      }
    });
    g.fillStyle = K;
    g.fillRect(0, H * 0.585, W, H * 0.03);
    man(W * 0.5, H * 0.59, 1.05);
    if (seed % 2) {
      man(W * 0.27, H * 0.59, 0.95, 0);
      man(W * 0.72, H * 0.59, 0.95, 0);
    }
    crowd(0.665);
  } else if (kind === 'sun' || kind === 'wheel') {
    const isWheel = kind === 'wheel';
    add(() => {
      if (!isWheel) {
        glow(W * 0.62, H * 0.3, W * 0.28, '#fff3c8');
        glow(W * 0.62, H * 0.3, W * 0.95, B[0], 0.7);
      } else {
        for (let i = 0; i < 60; i++) disc(rn() * W, rn() * H * 0.5, rn() * 1.4, '#fff');
        glow(W * 0.6, H * 0.38, W * 0.6, B[0], 0.5);
      }
    });
    if (isWheel) {
      const X = W * 0.6;
      const Y = H * 0.37;
      const R = 112;
      g.strokeStyle = K;
      g.lineWidth = 7;
      g.beginPath();
      g.moveTo(X - 60, H * 0.72);
      g.lineTo(X, Y);
      g.lineTo(X + 60, H * 0.72);
      g.stroke();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const x = X + Math.cos(a) * R;
        const y = Y + Math.sin(a) * R;
        g.strokeStyle = B[i % 3];
        g.lineWidth = 2;
        g.globalAlpha = 0.72;
        g.beginPath();
        g.moveTo(X, Y);
        g.lineTo(x, y);
        g.stroke();
        g.globalAlpha = 1;
        add(() => glow(x, y, 15, B[i % 3], 1));
        disc(x, y, 5, '#fff');
      }
      g.strokeStyle = B[0];
      g.lineWidth = 4;
      g.beginPath();
      g.arc(X, Y, R, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = '#120a18';
      g.beginPath();
      g.moveTo(-10, H * 0.7);
      g.lineTo(52, H * 0.52);
      g.lineTo(120, H * 0.7);
      g.fill();
    } else {
      g.fillStyle = '#140a14';
      g.beginPath();
      g.moveTo(W * 0.08, H * 0.66);
      g.lineTo(W * 0.15, H * 0.42);
      g.quadraticCurveTo(W * 0.36, H * 0.31, W * 0.57, H * 0.42);
      g.lineTo(W * 0.64, H * 0.66);
      g.fill();
      g.fillStyle = lin(0, H * 0.45, 0, H * 0.6, B[1], B[0]);
      g.fillRect(W * 0.2, H * 0.45, W * 0.32, H * 0.13);
      man(W * 0.36, H * 0.6, 0.6);
    }
    crowd(0.66);
  } else if (kind === 'sing') {
    add(() => {
      glow(W * 0.6, H * 0.28, W * 0.8, B[1], 0.9);
      glow(W * 0.62, H * 0.26, W * 0.34, '#fff', 0.7);
      for (let i = 0; i < 7; i++) beam(W * 0.62, H * 0.24, 0.6 + i * 0.33, 0.05, H, B[i % 3], 0.42);
    });
    const x = W * 0.46;
    const y = H * 0.42;
    bust(x, y, 1.35, 1 + (seed % 4), B[0]);
    g.strokeStyle = K;
    g.lineCap = 'round';
    g.lineWidth = 44;
    g.beginPath();
    g.moveTo(x + 128, H);
    g.quadraticCurveTo(x + 150, y + 140, x + 66, y + 78);
    g.stroke();
    g.strokeStyle = '#1b1620';
    g.lineWidth = 15;
    g.beginPath();
    g.moveTo(x + 70, y + 86);
    g.lineTo(x + 30, y + 44);
    g.stroke();
    disc(x + 24, y + 38, 16, '#3a3340');
    disc(x + 20, y + 33, 5, B[0]);
    disc(x + 66, y + 80, 25, K);
  } else if (kind === 'pals') {
    add(() => {
      glow(W * 0.5, H * 0.22, W * 0.9, B[1], 0.82);
      for (let i = 0; i < 6; i++) {
        beam((W * (i + 0.5)) / 6, 0, 1.57 + Math.sin(i * 1.9 + seed) * 0.5, 0.09, H * 0.9, B[i % 3], 0.52);
        glow((W * (i + 0.5)) / 6, 8, 30, '#fff', 0.8);
      }
    });
    g.fillStyle = K;
    g.fillRect(0, H * 0.4, W, 8);
    man(W * 0.5, H * 0.405, 0.6);
    for (let i = 0; i < 30; i++) disc(i * 13, H * 0.45 + rn() * 8, 8, '#120b16');
    const people = [
      [W * 0.2, H * 0.64, 0.95, 3],
      [W * 0.82, H * 0.62, 1, 1],
      [W * 0.51, H * 0.6, 1.05, 2 + (seed % 3)]
    ];
    people.forEach((q, i) => {
      if (i < 2 || seed % 2) {
        g.strokeStyle = K;
        g.lineWidth = 26;
        g.lineCap = 'round';
        const s = i ? 1 : -1;
        g.beginPath();
        g.moveTo(q[0] + s * 70, q[1] + 130);
        g.quadraticCurveTo(q[0] + s * 86, q[1] + 20, q[0] + s * 52, q[1] - 92);
        g.stroke();
        disc(q[0] + s * 50, q[1] - 100, 15, K);
      }
      bust(q[0], q[1], q[2], q[3], B[i % 3]);
    });
  } else if (kind === 'ball') {
    const X = W * 0.5;
    const Y = H * 0.3;
    const R = 92;
    add(() => {
      glow(X, Y, W * 0.8, B[1], 0.72);
      for (let i = 0; i < 95; i++) {
        const a = rn() * Math.PI * 2;
        const d = R * 1.25 + rn() * 250;
        g.save();
        g.translate(X + Math.cos(a) * d, Y + Math.sin(a) * d);
        g.rotate(a);
        g.globalAlpha = 0.25 + rn() * 0.6;
        g.fillStyle = B[i % 3];
        g.beginPath();
        g.ellipse(0, 0, 4 + d * 0.035, 3 + d * 0.012, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
    });
    g.fillStyle = '#ccc';
    g.fillRect(X - 1, 0, 2, Y - R);
    g.save();
    g.beginPath();
    g.arc(X, Y, R, 0, Math.PI * 2);
    g.clip();
    disc(X, Y, R, '#15101c');
    for (let i = -9; i < 9; i++) {
      for (let j = 0; j < 18; j++) {
        const p = (i / 9) * 1.57;
        const q = (j / 18) * Math.PI - 1.57 + seed * 0.1;
        const x = X + Math.cos(p) * Math.sin(q) * R;
        const y = Y + Math.sin(p) * R;
        const s = Math.cos(q) * Math.cos(p);
        if (s < 0.05) continue;
        g.globalAlpha = 0.25 + rn() * 0.75;
        g.fillStyle = rn() < 0.18 ? '#fff' : B[(i + j + 20) % 3];
        g.fillRect(x, y, 15 * s + 1, 13 * Math.cos(p) + 1);
      }
    }
    g.restore();
    g.globalAlpha = 1;
    add(() => glow(X - 30, Y - 34, 46, '#fff', 0.8));
    crowd(0.66);
  } else if (kind === 'wall') {
    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 7; j++) {
        const v = Math.sin(i * 0.8 + seed) + Math.cos(j * 0.9 + i * 0.3 + seed * 2);
        g.fillStyle = v > 0.9 ? '#fff' : v > 0.2 ? B[0] : v > -0.6 ? B[1] : A[0];
        g.globalAlpha = 0.55 + rn() * 0.45;
        g.fillRect(12 + i * 37.6, 34 + j * 34, 35, 31.4);
      }
    }
    g.globalAlpha = 1;
    add(() => glow(W * 0.5, H * 0.35, W * 0.8, B[0], 0.42));
    g.fillStyle = K;
    g.fillRect(0, H * 0.575, W, H * 0.035);
    [0.24, 0.42, 0.6, 0.78].forEach((x, i) => man(W * x, H * 0.58, 0.95, (i + seed) % 2));
    crowd(0.67);
  } else if (kind === 'phone') {
    g.filter = 'blur(7px)';
    g.drawImage(generateSceneCanvas('stage', paletteName, seed + 4), -40, -50, W + 80, H + 110);
    g.filter = 'none';
    g.save();
    g.translate(W * 0.5, H * 0.44);
    g.rotate(-0.07);
    g.fillStyle = '#050505';
    g.beginPath();
    g.roundRect(-92, -158, 184, 316, 24);
    g.fill();
    g.save();
    g.beginPath();
    g.roundRect(-84, -150, 168, 300, 17);
    g.clip();
    g.drawImage(generateSceneCanvas('sing', paletteName, seed), -112, -150, 224, 300);
    g.restore();
    disc(0, 128, 12, '#fff');
    g.restore();
    g.strokeStyle = '#0b0710';
    g.lineCap = 'round';
    g.lineWidth = 52;
    g.beginPath();
    g.moveTo(W * 0.7, H + 20);
    g.lineTo(W * 0.62, H * 0.82);
    g.stroke();
    g.lineWidth = 25;
    [0.62, 0.69, 0.76, 0.83].forEach((y) => {
      g.beginPath();
      g.moveTo(W * 0.88, H * y + 20);
      g.lineTo(W * 0.76, H * y);
      g.stroke();
    });
    g.lineWidth = 60;
    g.beginPath();
    g.moveTo(W * 0.9, H);
    g.lineTo(W * 0.86, H * 0.72);
    g.stroke();
  }

  // Subtle film grain texture so scenes feel warm and photographic, never flat vector
  g.globalAlpha = 0.06;
  for (let i = 0; i < 3200; i++) {
    g.fillStyle = i % 2 ? '#fff' : '#000';
    g.fillRect(rn() * W, rn() * H, 1.6, 1.6);
  }
  g.globalAlpha = 1;

  sceneCache.set(cacheKey, c);
  return c;
}

/**
 * Paint a drawn scene into a DOM <canvas> using cover-crop aspect math.
 */
export function paintSceneCanvas(canvas, kind, paletteName, seed = 1) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const src = generateSceneCanvas(kind, paletteName, seed);
  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W;
    canvas.height = H;
  }
  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(src, 0, 0, W, H);
}

/**
 * Hydrate all <canvas data-scene="..."> elements inside a root container.
 */
export function hydrateScenes(root = document) {
  const canvases = root.querySelectorAll('canvas[data-scene]');
  for (const canvas of canvases) {
    const kind = canvas.dataset.scene || 'stage';
    const pal = canvas.dataset.palette || 'pink';
    const seed = Number(canvas.dataset.seed || '1');
    paintSceneCanvas(canvas, kind, pal, seed);
  }
}
