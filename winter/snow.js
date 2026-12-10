const snowCanvas = document.querySelector(".snow");
const snowControl = document.querySelector(".snow-toggle");
const snowContext = snowCanvas.getContext("2d");

if (snowContext) startSnow(snowCanvas, snowContext, snowControl);

function startSnow(canvas, ctx, control) {
  const hero = canvas.closest(".hero");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const range = (min, max) => min + Math.random() * (max - min);
  const edge = 16;
  const layers = [
    { share: .55, size: [1.45, 3.25], speed: [18, 42], opacity: [.38, .71], wind: .57, softness: .31 },
    { share: .34, size: [2.5, 5.15], speed: [33, 79], opacity: [.42, .8], wind: .93, softness: .45 },
    { share: .11, size: [4.8, 9.2], speed: [68, 139], opacity: [.35, .65], wind: 1.37, softness: .64 }
  ];

  for (const layer of layers) {
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 32;
    const brush = sprite.getContext("2d");
    const glow = brush.createRadialGradient(16, 16, 0, 16, 16, 16);
    glow.addColorStop(0, "#f5f9ff");
    glow.addColorStop(1 - layer.softness, "rgba(232, 243, 255, .86)");
    glow.addColorStop(1, "rgba(219, 235, 255, 0)");
    brush.fillStyle = glow;
    brush.fillRect(0, 0, 32, 32);
    layer.sprite = sprite;
    layer.particles = [];
  }

  let width = 0;
  let height = 0;
  let seconds = 0;
  let previousFrame = null;
  let frame = null;
  let inView = false;
  let paused = false;

  function paint(step) {
    seconds += step;
    const gust = 9 + 13 * Math.sin(seconds * .46) + 7 * Math.sin(seconds * .17 + .8);
    ctx.clearRect(0, 0, width, height);

    for (const layer of layers) {
      for (const flake of layer.particles) {
        const sway = Math.sin(seconds * flake.frequency + flake.phase);
        const flutter = Math.cos(seconds * flake.frequency * 1.7 + flake.phase);
        flake.x += (gust * layer.wind + flake.drift + sway * flake.sway) * step;
        flake.y += flake.speed * (1 + flutter * .14) * step;

        if (flake.y > height + edge) {
          flake.y = -edge - range(0, 18);
          flake.x = range(-edge, width + edge);
        } else if (flake.x < -edge) {
          flake.x = width + edge;
        } else if (flake.x > width + edge) {
          flake.x = -edge;
        }

        const radius = flake.size / 2;
        ctx.globalAlpha = flake.opacity * (.94 + .06 * sway);
        ctx.drawImage(layer.sprite, flake.x - radius, flake.y - radius, flake.size, flake.size);
      }
    }
    ctx.globalAlpha = 1;
  }

  function sizeCanvas() {
    const nextWidth = hero.clientWidth;
    const nextHeight = hero.clientHeight;
    if (motion.matches || !nextWidth || !nextHeight) return;
    if (width === nextWidth && height === nextHeight) return;

    const ratio = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(3400000 / (nextWidth * nextHeight)));
    const count = Math.max(200, Math.min(470, Math.round(150 + nextWidth * nextHeight / 4250)));

    for (const layer of layers) {
      for (const flake of layer.particles) {
        flake.x *= nextWidth / width;
        flake.y *= nextHeight / height;
      }
      const target = Math.round(count * layer.share);
      if (layer.particles.length > target) layer.particles.length = target;
      while (layer.particles.length < target) {
        layer.particles.push({
          x: range(0, nextWidth),
          y: range(0, nextHeight),
          size: range(...layer.size),
          speed: range(...layer.speed),
          opacity: range(...layer.opacity),
          drift: range(-12, 12),
          sway: range(5, 24),
          frequency: range(.85, 2.7),
          phase: range(0, 2 * Math.PI)
        });
      }
    }

    width = nextWidth;
    height = nextHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    paint(0);
  }

  function tick(now) {
    const step = previousFrame === null ? 0 : Math.min((now - previousFrame) / 1000, .05);
    previousFrame = now;
    paint(step);
    frame = requestAnimationFrame(tick);
  }

  function syncAnimation() {
    control.hidden = motion.matches;
    const canAnimate = width && height && inView && !document.hidden && !motion.matches && !paused;
    if (canAnimate && frame === null) {
      frame = requestAnimationFrame(tick);
    } else if (!canAnimate && frame !== null) {
      cancelAnimationFrame(frame);
      frame = null;
      previousFrame = null;
    }
  }

  new ResizeObserver(sizeCanvas).observe(hero);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    syncAnimation();
  }).observe(hero);

  document.addEventListener("visibilitychange", syncAnimation);
  motion.addEventListener("change", () => {
    sizeCanvas();
    syncAnimation();
  });
  control.addEventListener("click", () => {
    paused = !paused;
    control.setAttribute("aria-pressed", String(paused));
    syncAnimation();
  });

  sizeCanvas();
  syncAnimation();
}
