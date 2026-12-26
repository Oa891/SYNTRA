
/* =========================================
   SYNTRA - Advanced Animation Engine
   Version: 1.0.0
   ========================================= */

(() => {
  "use strict";

  const CANVAS_ID = "syntra-particle-canvas";

  let canvas = null;
  let ctx = null;

  let particles = [];
  let animationId = null;

  let width = 0;
  let height = 0;
  let pixelRatio = 1;

  let primaryColor = "#19cfff";
  let initialized = false;

  let reducedMotion = false;
  let mediaQuery = null;

  let resizeHandler = null;
  let visibilityHandler = null;
  let motionHandler = null;

  const CONFIG = {
    minParticles: 20,
    maxParticles: 65,
    areaPerParticle: 18000,
    maxConnectionDistance: 125,
    particleSpeed: 0.35,
    minRadius: 0.7,
    maxRadius: 2.2,
    connectionOpacity: 0.22
  };

  /* ---------- Color ---------- */

  function getColor(config, fieldId) {
    const field = config?.fields?.find(
      item => item.id === fieldId
    );

    if (field?.color) {
      return field.color;
    }

    return "#19cfff";
  }

  /* ---------- Canvas ---------- */

  function createCanvas() {
    if (canvas) return true;

    canvas = document.createElement("canvas");
    canvas.id = CANVAS_ID;
    canvas.setAttribute("aria-hidden", "true");

    Object.assign(canvas.style, {
      position: "fixed",
      inset: "0",
      width: "100%",
      height: "100%",
      zIndex: "0",
      pointerEvents: "none"
    });

    document.body.prepend(canvas);

    ctx = canvas.getContext("2d", {
      alpha: true
    });

    if (!ctx) {
      canvas.remove();
      canvas = null;

      console.error(
        "SYNTRA Animations: Canvas is unavailable."
      );

      return false;
    }

    return true;
  }

  /* ---------- Particle Creation ---------- */

  function createParticle() {
    return {
      x: Math.random() * width,
      y: Math.random() * height,

      vx: (Math.random() - 0.5) *
        CONFIG.particleSpeed,

      vy: (Math.random() - 0.5) *
        CONFIG.particleSpeed,

      radius:
        Math.random() *
        (CONFIG.maxRadius - CONFIG.minRadius) +
        CONFIG.minRadius,

      alpha: Math.random() * 0.5 + 0.25
    };
  }

  function createParticles() {
    particles = [];

    const area = width * height;

    const count = Math.max(
      CONFIG.minParticles,
      Math.min(
        CONFIG.maxParticles,
        Math.floor(area / CONFIG.areaPerParticle)
      )
    );

    for (let i = 0; i < count; i++) {
      particles.push(createParticle());
    }
  }

  /* ---------- Canvas Resize ---------- */

  function resizeCanvas() {
    if (!canvas || !ctx) return;

    width = window.innerWidth;
    height = window.innerHeight;

    pixelRatio = Math.min(
      window.devicePixelRatio || 1,
      1.5
    );

    canvas.width = Math.floor(width * pixelRatio);
    canvas.height = Math.floor(height * pixelRatio);

    ctx.setTransform(
      pixelRatio,
      0,
      0,
      pixelRatio,
      0,
      0
    );

    createParticles();
    draw();
  }

  /* ---------- Particle Movement ---------- */

  function updateParticle(particle) {
    if (reducedMotion) return;

    particle.x += particle.vx;
    particle.y += particle.vy;

    if (particle.x < 0 || particle.x > width) {
      particle.vx *= -1;
    }

    if (particle.y < 0 || particle.y > height) {
      particle.vy *= -1;
    }

    particle.x = Math.max(
      0,
      Math.min(width, particle.x)
    );

    particle.y = Math.max(
      0,
      Math.min(height, particle.y)
    );
  }

  /* ---------- Connection Lines ---------- */

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      const first = particles[i];

      for (let j = i + 1; j < particles.length; j++) {
        const second = particles[j];

        const dx = first.x - second.x;
        const dy = first.y - second.y;

        const distance = Math.sqrt(
          dx * dx + dy * dy
        );

        if (distance >= CONFIG.maxConnectionDistance) {
          continue;
        }

        const opacity =
          (1 - distance / CONFIG.maxConnectionDistance) *
          CONFIG.connectionOpacity;

        ctx.beginPath();

        ctx.moveTo(first.x, first.y);
        ctx.lineTo(second.x, second.y);

        ctx.strokeStyle = primaryColor;
        ctx.globalAlpha = opacity;
        ctx.lineWidth = 0.7;

        ctx.stroke();
      }
    }

    ctx.globalAlpha = 1;
  }

  /* ---------- Particle Rendering ---------- */

  function drawParticles() {
    for (const particle of particles) {
      ctx.beginPath();

      ctx.arc(
        particle.x,
        particle.y,
        particle.radius,
        0,
        Math.PI * 2
      );

      ctx.fillStyle = primaryColor;
      ctx.globalAlpha = particle.alpha;

      ctx.fill();
    }

    ctx.globalAlpha = 1;
  }

  /* ---------- Main Drawing ---------- */

  function draw() {
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);

    for (const particle of particles) {
      updateParticle(particle);
    }

    drawConnections();
    drawParticles();

    ctx.globalAlpha = 1;
  }

  /* ---------- Animation Loop ---------- */

  function animate() {
    animationId = null;

    if (
      !initialized ||
      document.hidden ||
      reducedMotion
    ) {
      return;
    }

    draw();

    animationId = requestAnimationFrame(animate);
  }

  function startAnimation() {
    if (
      !initialized ||
      document.hidden ||
      reducedMotion ||
      animationId !== null
    ) {
      return;
    }

    animationId = requestAnimationFrame(animate);
  }

  function stopAnimation() {
    if (animationId !== null) {
      cancelAnimationFrame(animationId);
      animationId = null;
    }
  }

  /* ---------- Reduced Motion ---------- */

  function handleMotionChange(event) {
    reducedMotion = event.matches;

    stopAnimation();

    if (reducedMotion) {
      draw();
    } else {
      startAnimation();
    }
  }

  /* ---------- Visibility ---------- */

  function handleVisibilityChange() {
    if (document.hidden) {
      stopAnimation();
    } else {
      draw();
      startAnimation();
    }
  }

  /* ---------- Initialization ---------- */

  function init(options = {}) {
    if (initialized) return;

    const config = options.config || window.SYNTRA_CONFIG;
    const fieldId = options.currentField || "";

    primaryColor = getColor(config, fieldId);

    if (!createCanvas()) return;

    initialized = true;

    mediaQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    reducedMotion = mediaQuery.matches;

    resizeHandler = resizeCanvas;
    visibilityHandler = handleVisibilityChange;
    motionHandler = handleMotionChange;

    window.addEventListener(
      "resize",
      resizeHandler,
      { passive: true }
    );

    document.addEventListener(
      "visibilitychange",
      visibilityHandler
    );

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener(
        "change",
        motionHandler
      );
    } else {
      mediaQuery.addListener(motionHandler);
    }

    resizeCanvas();

    if (!reducedMotion) {
      startAnimation();
    }

    console.log(
      "SYNTRA: Animation engine initialized."
    );
  }

  /* ---------- Cleanup ---------- */

  function destroy() {
    if (!initialized) return;

    stopAnimation();

    window.removeEventListener(
      "resize",
      resizeHandler
    );

    document.removeEventListener(
      "visibilitychange",
      visibilityHandler
    );

    if (mediaQuery?.removeEventListener) {
      mediaQuery.removeEventListener(
        "change",
        motionHandler
      );
    } else {
      mediaQuery?.removeListener(motionHandler);
    }

    canvas?.remove();

    canvas = null;
    ctx = null;
    particles = [];

    initialized = false;

    console.log(
      "SYNTRA: Animation engine stopped."
    );
  }

  /* ---------- Public API ---------- */

  window.SYNTRA_ANIMATIONS = {
    init,
    destroy,
    start: startAnimation,
    stop: stopAnimation
  };

})();
