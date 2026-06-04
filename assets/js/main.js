/* SEvO 5-in-30 playbook interactions: nav, scroll reveal, counters,
   TOC scroll-spy, persistent checklists, copy-to-clipboard, print.
   IntersectionObserver is used where helpful, with a fallback for renderers
   that expose it but never fire it. */
(function () {
  'use strict';

  // Sticky nav
  var nav = document.querySelector('.nav');
  if (nav) {
    var onScroll = function () { nav.classList.toggle('is-scrolled', window.scrollY > 12); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // Mobile drawer
  var toggle = document.querySelector('.nav__toggle');
  var drawer = document.querySelector('.drawer');
  if (toggle && drawer) {
    var setOpen = function (o) { drawer.classList.toggle('is-open', o); document.body.style.overflow = o ? 'hidden' : ''; };
    toggle.addEventListener('click', function () { setOpen(true); });
    drawer.addEventListener('click', function (e) {
      if (e.target.matches('.drawer__scrim, .drawer__close, .drawer__panel a')) setOpen(false);
    });
  }

  // Reveal + counters
  var reveals = document.querySelectorAll('.reveal');
  var revealAll = function () { reveals.forEach(function (el) { el.classList.add('is-in'); }); };
  if ('IntersectionObserver' in window && reveals.length) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else { revealAll(); }

  var counters = document.querySelectorAll('[data-count]');
  var animate = function (el) {
    if (el.dataset.counted) return;
    el.dataset.counted = '1';
    var target = parseFloat(el.getAttribute('data-count'));
    var dec = (target % 1 !== 0) ? 1 : 0;
    var prefix = el.getAttribute('data-prefix') || '';
    var suffix = el.getAttribute('data-suffix') || '';
    var dur = 1300, start = null;
    var step = function (ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var val = target * (1 - Math.pow(1 - p, 3));
      el.textContent = prefix + val.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  var countAll = function () { counters.forEach(animate); };
  if ('IntersectionObserver' in window && counters.length) {
    var co = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { animate(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { co.observe(el); });
  } else { countAll(); }

  // IO health probe: if inert, force-render so nothing sticks hidden.
  if ('IntersectionObserver' in window) {
    try {
      var probe = document.createElement('div');
      probe.setAttribute('aria-hidden', 'true');
      probe.style.cssText = 'position:fixed;top:0;left:0;width:2px;height:2px;opacity:0;pointer-events:none';
      document.body.appendChild(probe);
      var settled = false;
      var pio = new IntersectionObserver(function () { if (settled) return; settled = true; pio.disconnect(); probe.remove(); });
      pio.observe(probe);
      setTimeout(function () {
        if (settled) return; settled = true;
        try { pio.disconnect(); probe.remove(); } catch (e) {}
        revealAll(); countAll();
      }, 400);
    } catch (e) { revealAll(); countAll(); }
  }

  // TOC scroll-spy
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll('.pb__toc a'));
  var sections = tocLinks.map(function (a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
  if (sections.length) {
    var spy = function () {
      var y = window.scrollY + 120, current = sections[0];
      sections.forEach(function (s) { if (s.offsetTop <= y) current = s; });
      tocLinks.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + current.id); });
    };
    spy();
    window.addEventListener('scroll', spy, { passive: true });
  }

  // Persistent checklists
  var KEY = 'sevo-sprint-checks';
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
  document.querySelectorAll('.check input[type=checkbox]').forEach(function (box, i) {
    var id = box.id || ('chk-' + i);
    box.id = id;
    if (saved[id]) box.checked = true;
    box.addEventListener('change', function () {
      saved[id] = box.checked;
      try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {}
      updateProgress();
    });
  });
  function updateProgress() {
    var all = document.querySelectorAll('.check input[type=checkbox]');
    var done = document.querySelectorAll('.check input[type=checkbox]:checked');
    var el = document.querySelector('[data-progress]');
    if (el && all.length) el.textContent = done.length + ' / ' + all.length + ' done';
  }
  updateProgress();

  // Copy-to-clipboard for templates
  document.querySelectorAll('.copy-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = document.getElementById(btn.getAttribute('data-copy'));
      if (!target) return;
      var text = target.innerText;
      var done = function () { var o = btn.innerHTML; btn.innerHTML = 'Copied'; btn.classList.add('is-done'); setTimeout(function () { btn.innerHTML = o; btn.classList.remove('is-done'); }, 1600); };
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(done, done); }
      else { try { var r = document.createRange(); r.selectNode(target); var sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); document.execCommand('copy'); sel.removeAllRanges(); done(); } catch (e) {} }
    });
  });

  // Print
  var printBtn = document.querySelector('[data-print]');
  if (printBtn) printBtn.addEventListener('click', function () { window.print(); });

  // Mobile drawer / TOC anchor links should close the drawer
  var y = document.querySelector('[data-year]');
  if (y) y.textContent = new Date().getFullYear();
})();
