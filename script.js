const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let width, height, cols, rows;
let particles = [];
let revealProgress = 0;
let time = 0;
const pointer = { x: -9999, y: -9999, active: false };

const img = new Image();
img.crossOrigin = "Anonymous";
img.src = PORTRAIT_DATA.imageSrc;

function initParticles() {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;

  const cell = PORTRAIT_DATA.cellSize;
  cols = Math.floor(width / cell);
  rows = Math.floor(height / cell);

  // Offscreen canvas par photo ko center-crop aur sample karein
  const offCanvas = document.createElement("canvas");
  offCanvas.width = cols;
  offCanvas.height = rows;
  const offCtx = offCanvas.getContext("2d");

  const imgAspect = img.width / img.height;
  const canvasAspect = cols / rows;

  let drawW, drawH, offsetX, offsetY;
  if (imgAspect > canvasAspect) {
    drawH = rows;
    drawW = rows * imgAspect;
    offsetX = (cols - drawW) / 2;
    offsetY = 0;
  } else {
    drawW = cols;
    drawH = cols / imgAspect;
    offsetX = 0;
    offsetY = (rows - drawH) / 2.6; // Face ko upper-center mein focus rakhne ke liye
  }

  offCtx.fillStyle = "#000";
  offCtx.fillRect(0, 0, cols, rows);
  offCtx.drawImage(img, offsetX, offsetY, drawW, drawH);

  const imageData = offCtx.getImageData(0, 0, cols, rows).data;
  const chars = PORTRAIT_DATA.asciiChars;
  particles = [];

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const idx = (y * cols + x) * 4;
      const r = imageData[idx];
      const g = imageData[idx + 1];
      const b = imageData[idx + 2];

      // Grayscale + Contrast adjustment
      let lum = 0.299 * r + 0.587 * g + 0.114 * b;
      lum = (lum - 128) * PORTRAIT_DATA.contrast + 128 + PORTRAIT_DATA.brightness;
      lum = Math.max(0, Math.min(255, lum));

      const normalized = lum / 255;
      if (normalized < 0.08) continue; // Pure dark background skip karein

      const charIndex = Math.floor(normalized * (chars.length - 1));

      // Top-center se outward wave reveal order
      const dx = (x - cols / 2) / cols;
      const dy = (y - rows * 0.35) / rows;
      const dist = Math.sqrt(dx * dx + dy * dy) + (Math.random() * 0.12);

      particles.push({
        baseX: x * cell + cell / 2,
        baseY: y * cell + cell / 2,
        brightness: normalized,
        baseCharIdx: charIndex,
        delay: dist,
        phase: Math.random() * Math.PI * 2
      });
    }
  }
}

function animate() {
  ctx.fillStyle = "rgba(0, 0, 0, 0.88)";
  ctx.fillRect(0, 0, width, height);

  const cell = PORTRAIT_DATA.cellSize;
  const chars = PORTRAIT_DATA.asciiChars;
  ctx.font = `bold ${cell + 1}px "Courier New", monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  if (revealProgress < 1.5) {
    revealProgress += PORTRAIT_DATA.revealSpeed;
  }
  time += 0.05;

  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    if (revealProgress < p.delay) continue;

    const appear = Math.min(1, (revealProgress - p.delay) * 4);

    // Subtle living shimmer effect
    const wave = Math.sin(time + p.phase + p.baseY * 0.03);
    const shift = Math.round(wave * PORTRAIT_DATA.shimmerIntensity * 3);
    const cIdx = Math.max(1, Math.min(chars.length - 1, p.baseCharIdx + shift));
    const ch = chars[cIdx];

    // Cursor / Touch interaction
    let offsetX = 0;
    let offsetY = 0;
    if (pointer.active) {
      const dx = p.baseX - pointer.x;
      const dy = p.baseY - pointer.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const radius = 110;
      if (dist < radius && dist > 0) {
        const force = (1 - dist / radius) * 14;
        offsetX = (dx / dist) * force;
        offsetY = (dy / dist) * force;
      }
    }

    const alpha = Math.min(1, (0.25 + p.brightness * 0.85) * appear);
    const shade = Math.floor(170 + p.brightness * 85);
    ctx.fillStyle = `rgba(${shade}, ${shade}, ${shade}, ${alpha})`;
    ctx.fillText(ch, p.baseX + offsetX, p.baseY + offsetY);
  }

  requestAnimationFrame(animate);
}

img.onload = () => {
  initParticles();
  animate();
};

window.addEventListener("resize", () => {
  if (img.complete) initParticles();
});

window.addEventListener("mousemove", (e) => {
  pointer.x = e.clientX;
  pointer.y = e.clientY;
  pointer.active = true;
});

window.addEventListener("mouseleave", () => {
  pointer.active = false;
});

window.addEventListener("touchmove", (e) => {
  if (e.touches.length > 0) {
    pointer.x = e.touches[0].clientX;
    pointer.y = e.touches[0].clientY;
    pointer.active = true;
  }
}, { passive: true });

window.addEventListener("touchend", () => {
  pointer.active = false;
});

