/* ============================================================
   charts.js — Canvas chart components for ResumeAI
   Market signal bars · Score donut · Sparklines
   ============================================================ */

const Charts = {

  /* ---- Color helpers ---- */
  _tierColor(tier) {
    if (tier === 'green') return { main: '#10b981', light: '#d1fae5', gradient: ['#10b981', '#059669'] };
    if (tier === 'red') return { main: '#ef4444', light: '#fee2e2', gradient: ['#ef4444', '#dc2626'] };
    return { main: '#f59e0b', light: '#fef3c7', gradient: ['#f59e0b', '#d97706'] };
  },

  _barColor(pct) {
    if (pct >= 80) return { start: '#10b981', end: '#059669' };
    if (pct >= 50) return { start: '#3b82f6', end: '#2563eb' };
    return { start: '#94a3b8', end: '#64748b' };
  },

  /* ========================================================
     renderMarketSignals — horizontal bar chart
     data = [{ skill, frequency }, …]
     ======================================================== */
  renderMarketSignals(containerId, data) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';

    const dpr = window.devicePixelRatio || 1;
    const barHeight = 28;
    const gap = 12;
    const labelWidth = 100;
    const valueWidth = 50;
    const padTop = 8;
    const padBottom = 8;
    const totalHeight = padTop + data.length * (barHeight + gap) - gap + padBottom;
    const containerWidth = container.clientWidth || 500;

    const canvas = document.createElement('canvas');
    canvas.style.width = containerWidth + 'px';
    canvas.style.height = totalHeight + 'px';
    canvas.width = containerWidth * dpr;
    canvas.height = totalHeight * dpr;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', 'Market signal frequency chart');
    container.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    const barAreaWidth = containerWidth - labelWidth - valueWidth - 24;
    let progress = 0;
    const duration = 900;
    let startTime = null;

    function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }

    function drawFrame(timestamp) {
      if (!startTime) startTime = timestamp;
      progress = Math.min((timestamp - startTime) / duration, 1);

      ctx.clearRect(0, 0, containerWidth, totalHeight);

      data.forEach(function (item, i) {
        const stagger = Math.min(Math.max((progress - i * 0.04) / 0.6, 0), 1);
        const easedProgress = easeOutCubic(stagger);
        const y = padTop + i * (barHeight + gap);
        const barW = (item.frequency / 100) * barAreaWidth * easedProgress;
        const colors = Charts._barColor(item.frequency);

        /* Label */
        ctx.font = '500 13px Inter, sans-serif';
        ctx.fillStyle = '#cbd5e1';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(item.skill, labelWidth, y + barHeight / 2);

        /* Bar background track */
        const barX = labelWidth + 12;
        ctx.fillStyle = 'rgba(148,163,184,0.08)';
        Charts._roundRect(ctx, barX, y + 4, barAreaWidth, barHeight - 8, 4);
        ctx.fill();

        /* Bar fill */
        if (barW > 2) {
          const grad = ctx.createLinearGradient(barX, 0, barX + barAreaWidth, 0);
          grad.addColorStop(0, colors.start);
          grad.addColorStop(1, colors.end);
          ctx.fillStyle = grad;
          Charts._roundRect(ctx, barX, y + 4, barW, barHeight - 8, 4);
          ctx.fill();
        }

        /* Value */
        ctx.font = '600 13px "Space Grotesk", sans-serif';
        ctx.fillStyle = '#f1f5f9';
        ctx.textAlign = 'left';
        ctx.fillText(Math.round(item.frequency * easedProgress) + '%', barX + barAreaWidth + 8, y + barHeight / 2);
      });

      if (progress < 1) {
        requestAnimationFrame(drawFrame);
      }
    }

    requestAnimationFrame(drawFrame);
  },

  /* ========================================================
     renderScoreDonut — animated donut with score text
     ======================================================== */
  renderScoreDonut(containerId, score, tier) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';

    const dpr = window.devicePixelRatio || 1;
    const size = Math.min(container.clientWidth || 200, 200);
    const canvas = document.createElement('canvas');
    canvas.style.width = size + 'px';
    canvas.style.height = size + 'px';
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', 'Resume score: ' + score + ' percent');
    container.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    const cx = size / 2;
    const cy = size / 2;
    const outerR = size / 2 - 10;
    const lineW = 14;
    const innerR = outerR - lineW;
    const colors = Charts._tierColor(tier);

    let progress = 0;
    const duration = 1200;
    let startTime = null;

    function easeOutQuart(t) { return 1 - Math.pow(1 - t, 4); }

    function drawFrame(timestamp) {
      if (!startTime) startTime = timestamp;
      progress = Math.min((timestamp - startTime) / duration, 1);
      const easedProgress = easeOutQuart(progress);
      const currentScore = score * easedProgress;
      const angle = (currentScore / 100) * Math.PI * 2;

      ctx.clearRect(0, 0, size, size);

      /* Background track */
      ctx.beginPath();
      ctx.arc(cx, cy, outerR - lineW / 2, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(148,163,184,0.1)';
      ctx.lineWidth = lineW;
      ctx.lineCap = 'round';
      ctx.stroke();

      /* Filled arc */
      if (angle > 0.01) {
        const startAngle = -Math.PI / 2;
        const grad = ctx.createLinearGradient(0, 0, size, size);
        grad.addColorStop(0, colors.gradient[0]);
        grad.addColorStop(1, colors.gradient[1]);

        ctx.beginPath();
        ctx.arc(cx, cy, outerR - lineW / 2, startAngle, startAngle + angle);
        ctx.strokeStyle = grad;
        ctx.lineWidth = lineW;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      /* Score text */
      ctx.fillStyle = '#f1f5f9';
      ctx.font = '700 42px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(Math.round(currentScore), cx, cy - 6);

      /* Label */
      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 12px Inter, sans-serif';
      ctx.fillText('out of 100', cx, cy + 22);

      if (progress < 1) {
        requestAnimationFrame(drawFrame);
      }
    }

    requestAnimationFrame(drawFrame);
  },

  /* ========================================================
     renderSparkline — mini line chart with gradient fill
     dataPoints = [number, …]
     ======================================================== */
  renderSparkline(containerId, dataPoints) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';

    const dpr = window.devicePixelRatio || 1;
    const width = container.clientWidth || 120;
    const height = container.clientHeight || 40;

    const canvas = document.createElement('canvas');
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', 'Trend sparkline');
    container.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    if (!dataPoints || dataPoints.length < 2) return;

    const pad = 4;
    const minV = Math.min.apply(null, dataPoints);
    const maxV = Math.max.apply(null, dataPoints);
    const range = maxV - minV || 1;
    const stepX = (width - pad * 2) / (dataPoints.length - 1);

    function toY(v) { return pad + (1 - (v - minV) / range) * (height - pad * 2); }

    let progress = 0;
    const duration = 700;
    let startTime = null;

    function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

    function drawFrame(timestamp) {
      if (!startTime) startTime = timestamp;
      progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = easeOut(progress);
      const drawCount = Math.max(2, Math.ceil(dataPoints.length * eased));

      ctx.clearRect(0, 0, width, height);

      /* Line */
      ctx.beginPath();
      for (let i = 0; i < drawCount; i++) {
        const x = pad + i * stepX;
        const y = toY(dataPoints[i]);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke();

      /* Gradient fill below line */
      const lastX = pad + (drawCount - 1) * stepX;
      ctx.lineTo(lastX, height);
      ctx.lineTo(pad, height);
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, 'rgba(59,130,246,0.25)');
      grad.addColorStop(1, 'rgba(59,130,246,0.02)');
      ctx.fillStyle = grad;
      ctx.fill();

      /* Endpoint dot */
      const endIdx = drawCount - 1;
      const ex = pad + endIdx * stepX;
      const ey = toY(dataPoints[endIdx]);
      ctx.beginPath();
      ctx.arc(ex, ey, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#3b82f6';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex, ey, 5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(59,130,246,0.25)';
      ctx.fill();

      if (progress < 1) {
        requestAnimationFrame(drawFrame);
      }
    }

    requestAnimationFrame(drawFrame);
  },

  /* ---- Utility: rounded rect ---- */
  _roundRect(ctx, x, y, w, h, r) {
    if (w < 2 * r) r = w / 2;
    if (h < 2 * r) r = h / 2;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
};
