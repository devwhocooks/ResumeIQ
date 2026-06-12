/* ============================================================
   particles.js — Animated particle background for ResumeAI
   Adapts to candidate (blue/teal) or recruiter (indigo) theme
   ============================================================ */

let particleSystem = null;

function initParticles(theme) {
  if (theme === undefined || theme === null) theme = 'candidate';

  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  /* --- Cleanup previous system --- */
  if (particleSystem && particleSystem.animationId) {
    cancelAnimationFrame(particleSystem.animationId);
    particleSystem = null;
  }

  /* --- Theme palette --- */
  const palette = theme === 'recruiter'
    ? { colors: ['79,70,229', '99,102,241', '129,140,248'], baseOpacity: 0.15, lineOpacity: 0.04 }
    : { colors: ['37,99,235', '13,148,136', '59,130,246'], baseOpacity: 0.20, lineOpacity: 0.06 };

  /* --- Sizing --- */
  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();

  const resizeHandler = () => {
    resize();
    createParticles();
  };
  window.addEventListener('resize', resizeHandler);

  /* --- Particle pool --- */
  const CONNECTION_DIST = 120;
  let particles = [];

  function particleCount() {
    const area = canvas.width * canvas.height;
    if (area < 500000) return 40;
    if (area < 1200000) return 60;
    return 80;
  }

  function createParticles() {
    const count = particleCount();
    particles = [];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        radius: Math.random() * 2 + 1,
        color: palette.colors[Math.floor(Math.random() * palette.colors.length)],
        opacity: Math.random() * 0.5 + 0.3
      });
    }
  }
  createParticles();

  /* --- Mouse interaction (subtle parallax) --- */
  let mouse = { x: canvas.width / 2, y: canvas.height / 2 };
  function onMouseMove(e) {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  }
  window.addEventListener('mousemove', onMouseMove);

  /* --- Draw loop --- */
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const len = particles.length;

    /* Update positions */
    for (let i = 0; i < len; i++) {
      const p = particles[i];

      /* Subtle drift toward mouse */
      const dx = mouse.x - p.x;
      const dy = mouse.y - p.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 300) {
        p.vx += dx * 0.00002;
        p.vy += dy * 0.00002;
      }

      p.x += p.vx;
      p.y += p.vy;

      /* Damping */
      p.vx *= 0.999;
      p.vy *= 0.999;

      /* Wrap edges */
      if (p.x < -10) p.x = canvas.width + 10;
      if (p.x > canvas.width + 10) p.x = -10;
      if (p.y < -10) p.y = canvas.height + 10;
      if (p.y > canvas.height + 10) p.y = -10;
    }

    /* Draw connections */
    for (let i = 0; i < len; i++) {
      for (let j = i + 1; j < len; j++) {
        const a = particles[i];
        const b = particles[j];
        const ddx = a.x - b.x;
        const ddy = a.y - b.y;
        const d = Math.sqrt(ddx * ddx + ddy * ddy);
        if (d < CONNECTION_DIST) {
          const alpha = (1 - d / CONNECTION_DIST) * palette.lineOpacity;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = 'rgba(' + a.color + ',' + alpha + ')';
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }

    /* Draw particles */
    for (let i = 0; i < len; i++) {
      const p = particles[i];
      const alpha = p.opacity * palette.baseOpacity;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(' + p.color + ',' + alpha + ')';
      ctx.fill();

      /* Subtle glow */
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius * 3, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(' + p.color + ',' + (alpha * 0.15) + ')';
      ctx.fill();
    }

    particleSystem.animationId = requestAnimationFrame(draw);
  }

  particleSystem = { animationId: null, cleanup: null };

  particleSystem.cleanup = function () {
    if (particleSystem.animationId) {
      cancelAnimationFrame(particleSystem.animationId);
    }
    window.removeEventListener('resize', resizeHandler);
    window.removeEventListener('mousemove', onMouseMove);
  };

  draw();
}
