/**
 * HealthMate AI – Self-Contained Chart.js Compatible Canvas Engine
 * 
 * Provides native canvas rendering for 'bar', 'line', and 'doughnut' charts
 * with Chart.js API compatibility (new Chart(ctx, config), update(), destroy()).
 * Serves as reliable standalone fallback when external CDN is inaccessible.
 */

(function (global) {
  if (typeof global.Chart !== 'undefined') {
    return; // Official Chart.js is already loaded
  }

  function LocalChart(canvasOrCtx, config) {
    const canvas = canvasOrCtx.tagName ? canvasOrCtx : canvasOrCtx.canvas;
    if (!canvas) throw new Error('Invalid canvas element');

    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.config = config || {};
    this.type = (config.type || 'bar').toLowerCase();
    this.data = config.data || { labels: [], datasets: [] };
    this.options = config.options || {};

    // Adjust canvas resolution for high-DPI screens
    this.resize();
    this.render();

    // Resize listener
    this._onResize = () => {
      this.resize();
      this.render();
    };
    window.addEventListener('resize', this._onResize);
  }

  LocalChart.prototype.resize = function () {
    const dpr = window.devicePixelRatio || 1;
    const rect = this.canvas.parentElement ? this.canvas.parentElement.getBoundingClientRect() : this.canvas.getBoundingClientRect();
    const w = rect.width || this.canvas.width || 400;
    const h = rect.height || 260;

    this.canvas.width = w * dpr;
    this.canvas.height = h * dpr;
    this.canvas.style.width = w + 'px';
    this.canvas.style.height = h + 'px';
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.displayWidth = w;
    this.displayHeight = h;
  };

  LocalChart.prototype.update = function () {
    this.render();
  };

  LocalChart.prototype.destroy = function () {
    window.removeEventListener('resize', this._onResize);
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  };

  LocalChart.prototype.render = function () {
    const ctx = this.ctx;
    const w = this.displayWidth;
    const h = this.displayHeight;

    ctx.clearRect(0, 0, w, h);

    if (this.type === 'doughnut') {
      this.renderDoughnut(ctx, w, h);
    } else if (this.type === 'line') {
      this.renderLine(ctx, w, h);
    } else {
      this.renderBar(ctx, w, h);
    }
  };

  LocalChart.prototype.renderBar = function (ctx, w, h) {
    const labels = this.data.labels || [];
    const datasets = this.data.datasets || [];
    if (!labels.length || !datasets.length) return;

    const padLeft = 45;
    const padRight = 20;
    const padTop = 25;
    const padBottom = 35;
    const chartW = w - padLeft - padRight;
    const chartH = h - padTop - padBottom;

    // Find max value
    let maxVal = 10;
    datasets.forEach(ds => {
      (ds.data || []).forEach(v => {
        if (v > maxVal) maxVal = v;
      });
    });
    maxVal = Math.ceil(maxVal * 1.15);

    // Draw Grid Lines
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'right';

    const steps = 4;
    for (let i = 0; i <= steps; i++) {
      const val = Math.round((maxVal / steps) * i);
      const y = padTop + chartH - (i / steps) * chartH;
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(w - padRight, y);
      ctx.stroke();
      ctx.fillText(val >= 1000 ? (val / 1000).toFixed(1) + 'k' : val, padLeft - 8, y + 4);
    }
    ctx.setLineDash([]);

    // Draw Bars
    const groupW = chartW / labels.length;
    const numSets = datasets.length;
    const barW = Math.max(8, Math.min(28, (groupW * 0.7) / numSets));

    labels.forEach((label, lIdx) => {
      const groupX = padLeft + lIdx * groupW + groupW / 2;

      datasets.forEach((ds, dIdx) => {
        const val = (ds.data && ds.data[lIdx] !== undefined) ? ds.data[lIdx] : 0;
        const barH = (val / maxVal) * chartH;
        const xOffset = (dIdx - (numSets - 1) / 2) * (barW + 2);
        const x = groupX + xOffset - barW / 2;
        const y = padTop + chartH - barH;

        ctx.fillStyle = Array.isArray(ds.backgroundColor) ? ds.backgroundColor[lIdx] || '#0284c7' : (ds.backgroundColor || '#0284c7');
        
        // Rounded bar top
        ctx.beginPath();
        const r = Math.min(4, barW / 2);
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + barW - r, y);
        ctx.quadraticCurveTo(x + barW, y, x + barW, y + r);
        ctx.lineTo(x + barW, padTop + chartH);
        ctx.lineTo(x, padTop + chartH);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
        ctx.fill();
      });

      // Label
      ctx.fillStyle = '#64748b';
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, groupX, h - 12);
    });
  };

  LocalChart.prototype.renderLine = function (ctx, w, h) {
    const labels = this.data.labels || [];
    const datasets = this.data.datasets || [];
    if (!labels.length || !datasets.length) return;

    const padLeft = 45;
    const padRight = 20;
    const padTop = 25;
    const padBottom = 35;
    const chartW = w - padLeft - padRight;
    const chartH = h - padTop - padBottom;

    let maxVal = 10;
    datasets.forEach(ds => {
      (ds.data || []).forEach(v => {
        if (v > maxVal) maxVal = v;
      });
    });
    maxVal = Math.ceil(maxVal * 1.15);

    // Grid lines
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'right';

    const steps = 4;
    for (let i = 0; i <= steps; i++) {
      const val = (maxVal / steps * i).toFixed(1);
      const y = padTop + chartH - (i / steps) * chartH;
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(w - padRight, y);
      ctx.stroke();
      ctx.fillText(val, padLeft - 8, y + 4);
    }
    ctx.setLineDash([]);

    // Draw Lines
    const stepX = chartW / (labels.length - 1 || 1);

    datasets.forEach((ds) => {
      const color = ds.borderColor || '#0284c7';
      const pts = [];

      (ds.data || []).forEach((val, i) => {
        const x = padLeft + i * stepX;
        const y = padTop + chartH - (val / maxVal) * chartH;
        pts.push({ x, y, val });
      });

      if (!pts.length) return;

      // Fill area if requested
      if (ds.fill) {
        ctx.beginPath();
        ctx.moveTo(pts[0].x, padTop + chartH);
        pts.forEach(p => ctx.lineTo(p.x, p.y));
        ctx.lineTo(pts[pts.length - 1].x, padTop + chartH);
        ctx.closePath();
        ctx.fillStyle = ds.backgroundColor || 'rgba(14, 165, 233, 0.15)';
        ctx.fill();
      }

      // Stroke Line
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Points
      pts.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.stroke();
      });
    });

    // Labels
    ctx.fillStyle = '#64748b';
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'center';
    labels.forEach((label, i) => {
      const x = padLeft + i * stepX;
      ctx.fillText(label, x, h - 12);
    });
  };

  LocalChart.prototype.renderDoughnut = function (ctx, w, h) {
    const labels = this.data.labels || [];
    const ds = (this.data.datasets && this.data.datasets[0]) || { data: [] };
    const values = ds.data || [];
    const total = values.reduce((sum, v) => sum + (Number(v) || 0), 0) || 1;

    const centerX = w * 0.4;
    const centerY = h * 0.5;
    const outerR = Math.min(centerX - 10, centerY - 15);
    const innerR = outerR * 0.62;

    const colors = ds.backgroundColor || ['#10b981', '#38bdf8', '#fbbf24', '#f87171'];

    let startAngle = -Math.PI / 2;

    values.forEach((v, i) => {
      const sliceAngle = (v / total) * Math.PI * 2;
      const endAngle = startAngle + sliceAngle;

      ctx.beginPath();
      ctx.arc(centerX, centerY, outerR, startAngle, endAngle);
      ctx.arc(centerX, centerY, innerR, endAngle, startAngle, true);
      ctx.closePath();
      ctx.fillStyle = colors[i % colors.length];
      ctx.fill();

      startAngle = endAngle;
    });

    // Draw Legend on the right side
    const legendX = w * 0.72;
    const startY = h * 0.25;
    ctx.textAlign = 'left';
    ctx.font = '12px sans-serif';

    labels.forEach((lbl, i) => {
      const y = startY + i * 24;
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(legendX - 18, y - 9, 11, 11);

      ctx.fillStyle = '#334155';
      const pct = Math.round(((values[i] || 0) / total) * 100);
      ctx.fillText(`${lbl} (${pct}%)`, legendX, y);
    });
  };

  global.Chart = LocalChart;
})(typeof window !== 'undefined' ? window : this);
