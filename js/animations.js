
/* =========================================
   SYNTRA - Advanced Animation Engine
   Version: 2.0.0
   ========================================= */

(() => {
  "use strict";

  const CANVAS_ID = "syntra-particle-canvas";

  const CONFIG = {
    minParticles: 18,
    maxParticles: 52,
    areaPerParticle: 22000,

    maxConnectionDistance: 125,

    particleSpeed: 0.32,
    minRadius: 0.7,
    maxRadius: 2,

    connectionOpacity: 0.2,
    maxPixelRatio: 1.25,

    frameRate: 30
  };

  let canvas = null;
  let ctx = null;

  let particles = [];

  let width = 0;
  let height = 0;
  let pixelRatio = 1;

  let primaryColor = "#19cfff";

  let initialized = false;
  let reducedMotion = false;

  let animationId = null;
  let lastFrameTime = 0;

  let mediaQuery = null;

  let resizeHandler = null;
  let visibilityHandler = null;
  let motionHandler = null;

  /* ---------- Color ---------- */

  function getColor(config, fieldId) {
    const field = config?.fields?.find(
      item => item.id === fieldId
    );

    return field?.color || "#19cfff";
  }

  function setColor(color) {
    if (
      typeof color !== "string" ||
      !color.trim()
    ) {
      return false;
    }

    primaryColor = color.trim();

    if (initialized) {
      draw();
    }

    return true;
  }

  /* ---------- Canvas ---------- */

  function createCanvas() {
    if (canvas) return true;

    const existingCanvas =
      document.getElementById(CANVAS_ID);

    if (existingCanvas) {
      console.error(
        "SYNTRA Animations: Canvas ID already exists. Remove the duplicate canvas before initialization."
      );

      return false;
    }

    canvas = document.createElement("canvas");

    canvas.id = CANVAS_ID;

    canvas.setAttribute(
      "aria-hidden",
      "true"
    );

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
    const angle = Math.random() * Math.PI * 2;

    const speed =
      Math.random() * CONFIG.particleSpeed;

    return {
      x: Math.random() * width,
      y: Math.random() * height,

      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,

      radius:
        CONFIG.minRadius +
        Math.random() *
        (CONFIG.maxRadius - CONFIG.minRadius),

      alpha: 0.25 + Math.random() * 0.4
    };
  }

  function createParticles() {
    particles = [];

    const area = width * height;

    const count = Math.max(
      CONFIG.minParticles,
      Math.min(
        CONFIG.maxParticles,
        Math.floor(
          area / CONFIG.areaPerParticle
        )
      )
    );

    for (let i = 0; i < count; i++) {
      particles.push(createParticle());
    }
  }

  /* ---------- Resize ---------- */

  function resizeCanvas() {
    if (!canvas || !ctx) return;

    width = window.innerWidth;
    height = window.innerHeight;

    pixelRatio = Math.min(
      window.devicePixelRatio || 1,
      CONFIG.maxPixelRatio
    );

    canvas.width = Math.floor(
      width * pixelRatio
    );

    canvas.height = Math.floor(
      height * pixelRatio
    );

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

    if (
      particle.x < 0 ||
      particle.x > width
    ) {
      particle.vx *= -1;
    }

    if (
      particle.y < 0 ||
      particle.y > height
    ) {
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

  /* ---------- Connections ---------- */

  function drawConnections() {
    if (particles.length < 2) return;

    ctx.lineWidth = 0.7;
    ctx.strokeStyle = primaryColor;

    for (
      let i = 0;
      i < particles.length;
      i++
    ) {
      const first = particles[i];

      for (
        let j = i + 1;
        j < particles.length;
        j++
      ) {
        const second = particles[j];

        const dx = first.x - second.x;
        const dy = first.y - second.y;

        const distanceSquared =
          dx * dx + dy * dy;

        const maxDistanceSquared =
          CONFIG.maxConnectionDistance *
          CONFIG.maxConnectionDistance;

        if (
          distanceSquared >= maxDistanceSquared
        ) {
          continue;
        }

        const distance = Math.sqrt(
          distanceSquared
        );

        const opacity =
          (1 - distance / CONFIG.maxConnectionDistance) *
          CONFIG.connectionOpacity;

        ctx.globalAlpha = opacity;

        ctx.beginPath();

        ctx.moveTo(first.x, first.y);
        ctx.lineTo(second.x, second.y);

        ctx.stroke();
      }
    }

    ctx.globalAlpha = 1;
  }

  /* ---------- Particles ---------- */

  function drawParticles() {
    ctx.fillStyle = primaryColor;

    for (const particle of particles) {
      ctx.globalAlpha = particle.alpha;

      ctx.beginPath();

      ctx.arc(
        particle.x,
        particle.y,
        particle.radius,
        0,
        Math.PI * 2
      );

      ctx.fill();
    }

    ctx.globalAlpha = 1;
  }

  /* ---------- Draw ---------- */

  function draw() {
    if (!ctx) return;

    ctx.clearRect(
      0,
      0,
      width,
      height
    );

    for (const particle of particles) {
      updateParticle(particle);
    }

    drawConnections();
    drawParticles();

    ctx.globalAlpha = 1;
  }

  /* ---------- Animation Loop ---------- */

  function animate(timestamp) {
    animationId = null;

    if (
      !initialized ||
      document.hidden ||
      reducedMotion
    ) {
      return;
    }

    const frameInterval =
      1000 / CONFIG.frameRate;

    if (
      timestamp - lastFrameTime <
      frameInterval
    ) {
      animationId =
        requestAnimationFrame(animate);

      return;
    }

    lastFrameTime = timestamp;

    draw();

    animationId =
      requestAnimationFrame(animate);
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

    lastFrameTime = 0;

    animationId =
      requestAnimationFrame(animate);
  }

  function stopAnimation() {
    if (animationId === null) return;

    cancelAnimationFrame(animationId);

    animationId = null;
  }

  /* ---------- Reduced Motion ---------- */

  function handleMotionChange(event) {
    reducedMotion = event.matches;

    stopAnimation();

    draw();

    if (!reducedMotion) {
      startAnimation();
    }
  }

  /* ---------- Visibility ---------- */

  function handleVisibilityChange() {
    if (document.hidden) {
      stopAnimation();
      return;
    }

    draw();
    startAnimation();
  }

  /* ---------- Initialization ---------- */

  function init(options = {}) {
    if (initialized) return;

    const config =
      options.config || window.SYNTRA_CONFIG;

    const fieldId =
      options.currentField ||
      document.body.dataset.field ||
      "";

    primaryColor =
      options.color ||
      getColor(config, fieldId);

    if (!createCanvas()) return;

    initialized = true;

    mediaQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    reducedMotion = mediaQuery.matches;

    resizeHandler = resizeCanvas;

    visibilityHandler =
      handleVisibilityChange;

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

  /* ---------- Field Color ---------- */

  function setField(fieldId) {
    const config = window.SYNTRA_CONFIG;

    const color = getColor(
      config,
      fieldId
    );

    return setColor(color);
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
      mediaQuery?.removeListener(
        motionHandler
      );
    }

    canvas?.remove();

    canvas = null;
    ctx = null;

    particles = [];

    mediaQuery = null;

    initialized = false;
    reducedMotion = false;

    console.log(
      "SYNTRA: Animation engine destroyed."
    );
  }

  /* ---------- Public API ---------- */

  window.SYNTRA_ANIMATIONS = {
    init,
    destroy,

    start: startAnimation,
    stop: stopAnimation,

    setColor,
    setField
  };

})();
