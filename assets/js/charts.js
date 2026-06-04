/* SEvO 5-in-30 playbook charts (Chart.js v4). All numbers are a planning
   MODEL, labelled as such on-page. Tune the assumptions to your reality. */
(function () {
  'use strict';
  if (typeof Chart === 'undefined') return;

  var C = { text: '#F4F6FB', muted: '#99A1B3', mint: '#34E5A4', violet: '#8B7CFF', amber: '#FFC861', rose: '#FF7A8A', grid: 'rgba(255,255,255,0.05)' };
  Chart.defaults.font.family = "'Inter', system-ui, sans-serif";
  Chart.defaults.font.size = 12;
  Chart.defaults.color = C.muted;
  Chart.defaults.plugins.legend.display = false;
  Chart.defaults.plugins.tooltip.backgroundColor = '#171A25';
  Chart.defaults.plugins.tooltip.borderColor = 'rgba(255,255,255,0.12)';
  Chart.defaults.plugins.tooltip.borderWidth = 1;
  Chart.defaults.plugins.tooltip.titleColor = C.text;
  Chart.defaults.plugins.tooltip.bodyColor = C.muted;
  Chart.defaults.plugins.tooltip.padding = 12;
  Chart.defaults.plugins.tooltip.cornerRadius = 10;
  Chart.defaults.plugins.tooltip.displayColors = false;
  Chart.defaults.maintainAspectRatio = false;

  function grad(ctx, area, c1, c2) {
    if (!area) return c1;
    var g = ctx.createLinearGradient(area.left, 0, area.right, 0);
    g.addColorStop(0, c1); g.addColorStop(1, c2); return g;
  }
  var axis = function (extra) {
    return Object.assign({ grid: { color: C.grid, drawBorder: false }, border: { display: false }, ticks: { color: C.muted, padding: 8 } }, extra || {});
  };

  var F = {};

  // Where the 5 clients come from (target mix)
  F['chart-sources'] = function (cv) {
    return new Chart(cv, {
      type: 'doughnut',
      data: { labels: ['Teardown outbound', 'Signal outbound', 'Warm / referral', 'Inbound / content'],
        datasets: [{ data: [2, 1, 1, 1], borderWidth: 0, hoverOffset: 8,
          backgroundColor: [C.mint, C.violet, C.amber, 'rgba(255,255,255,0.18)'] }] },
      options: { cutout: '64%', plugins: { tooltip: { callbacks: { label: function (c) { return c.label + ': ' + c.parsed + ' of 5 clients'; } } } } }
    });
  };

  // Daily activity targets (peak weeks)
  F['chart-activity'] = function (cv) {
    return new Chart(cv, {
      type: 'bar',
      data: { labels: ['Teardowns built', 'New touches', 'Follow-ups', 'Calls held'],
        datasets: [{ data: [3, 12, 10, 2], borderRadius: 7,
          backgroundColor: function (c) { return grad(c.chart.ctx, c.chart.chartArea, C.mint, C.violet); } }] },
      options: { scales: { x: axis({ grid: { display: false } }), y: axis({ ticks: { precision: 0, color: C.muted } }) },
        plugins: { tooltip: { callbacks: { label: function (c) { return c.parsed.y + ' per working day (peak weeks)'; } } } } }
    });
  };

  // 30-day burn-up: cumulative signed engagements vs target
  F['chart-burnup'] = function (cv) {
    return new Chart(cv, {
      type: 'line',
      data: { labels: ['Start', 'End W1', 'End W2', 'End W3', 'End W4'],
        datasets: [
          { label: 'Target', data: [0, 1, 2, 4, 5], borderColor: C.mint, borderWidth: 2.5, tension: 0.35, pointRadius: 3, pointBackgroundColor: C.mint, fill: true,
            backgroundColor: function (c) { var a = c.chart.chartArea; if (!a) return 'rgba(52,229,164,0.12)'; var g = c.chart.ctx.createLinearGradient(0, a.top, 0, a.bottom); g.addColorStop(0, 'rgba(52,229,164,0.20)'); g.addColorStop(1, 'rgba(52,229,164,0)'); return g; } },
          { label: 'Stretch', data: [0, 1, 3, 5, 7], borderColor: C.violet, borderWidth: 2, borderDash: [5, 4], tension: 0.35, pointRadius: 0, fill: false }
        ] },
      options: { interaction: { mode: 'index', intersect: false },
        scales: { x: axis({ grid: { display: false } }), y: axis({ suggestedMin: 0, suggestedMax: 7, ticks: { precision: 0, color: C.muted } }) },
        plugins: { tooltip: { callbacks: { label: function (c) { return c.dataset.label + ': ' + c.parsed.y + ' signed'; } } } } }
    });
  };

  // Daily time blocks (focused hours)
  F['chart-time'] = function (cv) {
    return new Chart(cv, {
      type: 'bar',
      data: { labels: ['Teardown production', 'Outbound + follow-up', 'Sales calls', 'Content', 'Pipeline + admin'],
        datasets: [{ data: [1.5, 1.5, 1.5, 0.5, 0.5], borderRadius: 6,
          backgroundColor: [C.mint, '#5BD7B0', C.violet, C.amber, 'rgba(255,255,255,0.2)'] }] },
      options: { indexAxis: 'y',
        scales: { x: axis({ ticks: { color: C.muted, callback: function (v) { return v + 'h'; } } }), y: axis({ grid: { display: false } }) },
        plugins: { tooltip: { callbacks: { label: function (c) { return c.parsed.x + ' focused hours / day'; } } } } }
    });
  };

  var built = {};
  function build(cv) { var id = cv.id; if (built[id] || !F[id]) return; built[id] = true; try { F[id](cv); } catch (e) {} }
  var canvases = document.querySelectorAll('canvas[id]');
  function buildAll() { canvases.forEach(build); }

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { build(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.2, rootMargin: '0px 0px 80px 0px' });
    canvases.forEach(function (cv) { io.observe(cv); });
    ioHealthCheck(function (ok) { if (!ok) buildAll(); });
  } else { buildAll(); }

  function ioHealthCheck(cb) {
    try {
      var probe = document.createElement('div');
      probe.setAttribute('aria-hidden', 'true');
      probe.style.cssText = 'position:fixed;top:0;left:0;width:2px;height:2px;opacity:0;pointer-events:none';
      document.body.appendChild(probe);
      var done = false;
      var pio = new IntersectionObserver(function () { if (done) return; done = true; pio.disconnect(); probe.remove(); cb(true); });
      pio.observe(probe);
      setTimeout(function () { if (done) return; done = true; try { pio.disconnect(); probe.remove(); } catch (e) {} cb(false); }, 400);
    } catch (e) { cb(false); }
  }
})();
