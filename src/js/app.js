/* VISAKAI site behaviour. No dependencies. Works for the static pages and for the single-file preview. */
(function () {
  'use strict';
  var D = document, R = D.documentElement, W = window;
  W.__vk = true;
  var RM = W.matchMedia('(prefers-reduced-motion: reduce)');
  var FINE = W.matchMedia('(hover: hover) and (pointer: fine)');
  var DARK = W.matchMedia('(prefers-color-scheme: dark)');
  var MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var VK = {}, off = [], scrollFns = [], ticking = false, pendingTo = null, started = false;
  var store = {
    get: function (k) { try { return W.localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { W.localStorage.setItem(k, v); } catch (e) { /* private mode */ } }
  };
  var sess = {
    get: function (k) { try { return W.sessionStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { W.sessionStorage.setItem(k, v); } catch (e) { /* private mode */ } },
    del: function (k) { try { W.sessionStorage.removeItem(k); } catch (e) { /* private mode */ } }
  };
  function $(s, c) { return (c || D).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || D).querySelectorAll(s)); }
  function t(k) { return (VK.i18n && VK.i18n[k]) || ''; }
  function el(tag, cls, text) { var n = D.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function nf(n, dec) { return new Intl.NumberFormat(VK.loc || 'en-US', { minimumFractionDigits: dec || 0, maximumFractionDigits: dec || 0 }).format(n); }

  /* ---------- theme ---------- */
  function scheme() { var s = store.get('vk-scheme'); return s === 'light' || s === 'dark' ? s : 'auto'; }
  function applyTheme(animate) {
    var s = scheme(), eff = s === 'auto' ? (DARK.matches ? 'dark' : 'light') : s;
    function set() {
      R.setAttribute('data-eff', eff);
      $$('[data-scheme]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-scheme') === s)); });
      $$('[data-theme-toggle]').forEach(function (b) { b.setAttribute('aria-pressed', String(eff === 'dark')); });
    }
    if (animate && D.startViewTransition && !RM.matches && R.getAttribute('data-eff') !== eff) { var vt = D.startViewTransition(set); [vt.ready, vt.finished].forEach(function (p) { if (p && p.catch) p.catch(function () {}); }); } else set();
  }
  if (DARK.addEventListener) DARK.addEventListener('change', function () { applyTheme(false); });

  /* ---------- scroll loop ---------- */
  function frame() { ticking = false; var y = W.scrollY || 0, vh = W.innerHeight; for (var i = 0; i < scrollFns.length; i++) scrollFns[i](y, vh); }
  function onScroll() { if (!ticking) { ticking = true; W.requestAnimationFrame(frame); } }
  W.addEventListener('scroll', onScroll, { passive: true });
  W.addEventListener('resize', onScroll);

  function go(id, instant) {
    var n = D.getElementById(id); if (!n) return;
    if (n.tagName === 'DETAILS') n.open = true;
    n.scrollIntoView({ behavior: instant || RM.matches ? 'auto' : 'smooth', block: 'start' });
  }

  /* ---------- text effects ---------- */
  function splitWords(h) {
    if (h.firstElementChild) return;
    var txt = h.textContent.replace(/[ \t\n]+/g, ' ').trim(); if (!txt) return;
    h.setAttribute('aria-label', txt);
    var wrap = el('span'); wrap.setAttribute('aria-hidden', 'true');
    txt.split(' ').forEach(function (w, i) {
      if (i) wrap.appendChild(D.createTextNode(' '));
      var o = el('span', 'w'), n = el('i', null, w); n.style.setProperty('--wi', i); o.appendChild(n); wrap.appendChild(o);
    });
    h.textContent = ''; h.appendChild(wrap);
  }
  function scrub() {
    var els = $$('[data-scrub]'); if (RM.matches || !els.length) return;
    els.forEach(function (p) {
      var words = p.textContent.replace(/[ \t\n]+/g, ' ').trim().split(' '); p.textContent = '';
      words.forEach(function (w, i) { if (i) p.appendChild(D.createTextNode(' ')); var s = el('span', 'sw', w); s.style.setProperty('--wi', i); p.appendChild(s); });
      p.style.setProperty('--wn', words.length);
    });
    scrollFns.push(function (y, vh) {
      els.forEach(function (p) {
        var r = p.getBoundingClientRect(); if (r.bottom < -200 || r.top > vh + 200) return;
        p.style.setProperty('--p', clamp((vh * 0.92 - r.top) / (r.height + vh * 0.42), 0, 1).toFixed(3));
      });
    });
  }
  function countUp(b) {
    if (b.getAttribute('data-done')) return; b.setAttribute('data-done', '1');
    var v = parseFloat(b.getAttribute('data-count')), dec = +b.getAttribute('data-dec') || 0, sfx = b.getAttribute('data-sfx') || '', pre = b.getAttribute('data-pre') || '', t0 = 0, dur = 1500;
    function step(ts) { if (!t0) t0 = ts; var p = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - p, 4); b.textContent = pre + nf(v * e, dec) + sfx; if (p < 1) W.requestAnimationFrame(step); }
    W.requestAnimationFrame(step);
  }
  function reveal() {
    var heads = $$('[data-split]'), els = $$('[data-r]').concat(heads);
    if (RM.matches || !('IntersectionObserver' in W)) { els.forEach(function (n) { n.classList.add('in'); }); return; }
    heads.forEach(splitWords);
    var io = new W.IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var n = e.target; io.unobserve(n); n.classList.add('in');
        if (n.hasAttribute('data-count')) countUp(n);
        $$('[data-count]', n).forEach(countUp);
        if (n.hasAttribute('data-r') && !n.classList.contains('wm')) {
          var d = parseFloat(n.style.getPropertyValue('--d')) || 0;
          W.setTimeout(function () { n.removeAttribute('data-r'); }, 1500 + d * 70);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    els.forEach(function (n) { io.observe(n); });
    off.push(function () { io.disconnect(); });
  }

  /* ---------- components ---------- */
  var C = {};
  C.hero = function (h) {
    scrollFns.push(function (y, vh) { if (y < vh * 1.3) h.style.setProperty('--sy', (y * 0.16).toFixed(1)); });
    if (FINE.matches && !RM.matches) h.addEventListener('pointermove', function (e) {
      var r = h.getBoundingClientRect();
      h.style.setProperty('--hx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      h.style.setProperty('--hy', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    });
  };
  C.par = function (s) {
    if (RM.matches) return;
    scrollFns.push(function (y, vh) {
      var r = s.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
      s.style.setProperty('--py', (-((r.top + r.height / 2) - vh / 2) / (vh / 2 + r.height / 2)).toFixed(3));
    });
  };
  C.spy = function (nav) {
    var btns = $$('button[data-scroll]', nav), secs = btns.map(function (b) { return D.getElementById(b.getAttribute('data-scroll')); }), cur = -2, box = btns[0] && btns[0].parentNode;
    scrollFns.push(function () {
      var line = nav.getBoundingClientRect().bottom + 96, idx = -1;
      secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= line) idx = i; });
      if (idx === cur) return; cur = idx;
      btns.forEach(function (b, i) { if (i === idx) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      if (idx >= 0 && box.scrollWidth > box.clientWidth) box.scrollTo({ left: btns[idx].offsetLeft - 24, behavior: RM.matches ? 'auto' : 'smooth' });
    });
  };
  C.tabs = function (root) {
    var bs = $$('[role=tab]', root), ps = $$('[role=tabpanel]', root), list = $('.tablist', root);
    function sel(i, focus) {
      bs.forEach(function (b, k) { var on = k === i; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; b.classList.toggle('done', k < i); ps[k].hidden = !on; });
      if (focus) bs[i].focus();
      if (list.scrollWidth > list.clientWidth) list.scrollTo({ left: bs[i].offsetLeft - 20, behavior: RM.matches ? 'auto' : 'smooth' });
      var sc = root.closest('section'), fo = sc && sc.querySelector('[data-follow]'); if (fo) { fo.setAttribute('data-stage', i); if (W.VKScenes && RM.matches) W.VKScenes.paint(fo); }
    }
    bs.forEach(function (b, i) {
      b.addEventListener('click', function () { sel(i); });
      b.addEventListener('keydown', function (e) {
        var n = bs.length, k = e.key;
        if (k === 'ArrowRight' || k === 'ArrowDown') { e.preventDefault(); sel((i + 1) % n, true); }
        else if (k === 'ArrowLeft' || k === 'ArrowUp') { e.preventDefault(); sel((i - 1 + n) % n, true); }
        else if (k === 'Home') { e.preventDefault(); sel(0, true); }
        else if (k === 'End') { e.preventDefault(); sel(n - 1, true); }
      });
    });
  };
  C.scenario = function (root) {
    var data = JSON.parse($('script', root).textContent), btns = $$('.scn-steps button', root), log = $('.scn-log', root), desc = $('.scn-desc', root), chips = {};
    $$('.chipc', root).forEach(function (c) { chips[c.getAttribute('data-k')] = c; });
    var cur = -1, timer = 0, auto = !RM.matches, visible = false;
    root.classList.toggle('auto', auto);
    function show(n, user) {
      W.clearTimeout(timer);
      if (user) { auto = false; root.classList.remove('auto'); }
      cur = n;
      btns.forEach(function (b, k) { b.classList.toggle('on', k === n); b.classList.toggle('done', k < n); if (k === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      desc.textContent = $('span', btns[n]).textContent;
      log.textContent = '';
      for (var k = 0; k <= n; k++) data[k].log.forEach(function (ln, j) {
        var s = el('span', k < n ? 'old' : (RM.matches ? '' : 'new'), ln);
        if (k === n) s.style.animationDelay = (j * 450) + 'ms';
        log.appendChild(s);
      });
      var st = data[n].st;
      Object.keys(st).forEach(function (key) { var c = chips[key]; if (!c) return; c.setAttribute('data-s', st[key][1]); $('em', c).textContent = t(st[key][0]); });
      var dur = n === data.length - 1 ? 5200 : 3600;
      root.style.setProperty('--dur', dur + 'ms');
      if (auto && visible) timer = W.setTimeout(function () { show((n + 1) % data.length); }, dur);
    }
    btns.forEach(function (b, k) { b.addEventListener('click', function () { show(k, true); }); });
    if ('IntersectionObserver' in W) {
      var io = new W.IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (visible) show(cur < 0 ? 0 : cur); else W.clearTimeout(timer);
      }, { threshold: 0.3 });
      io.observe(root);
      off.push(function () { io.disconnect(); W.clearTimeout(timer); });
    } else show(0);
  };
  C.soar = function (root) {
    var btns = $$('.mods button', root), info = $('.soar-info', root), ib = $('b', info), ip = $('p', info), auto = !RM.matches, timer = 0, idx = -1;
    function set(b, user) {
      if (user && auto) { auto = false; W.clearInterval(timer); }
      btns.forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
      ib.textContent = b.getAttribute('data-n'); ip.textContent = b.getAttribute('data-d');
    }
    btns.forEach(function (b) {
      b.addEventListener('mouseenter', function () { if (FINE.matches) set(b, true); });
      b.addEventListener('focus', function () { set(b, true); });
      b.addEventListener('click', function () { set(b, true); });
    });
    if (auto && 'IntersectionObserver' in W) {
      var io = new W.IntersectionObserver(function (es) {
        W.clearInterval(timer);
        if (es[0].isIntersecting && auto) timer = W.setInterval(function () { idx = (idx + 1) % btns.length; set(btns[idx]); }, 2600);
      }, { threshold: 0.35 });
      io.observe(root);
      off.push(function () { io.disconnect(); W.clearInterval(timer); });
    }
  };
  // SOC radar: red threats appear, the beam turns each one green as it passes, green points fade out
  C.radar = function (root) {
    var sw = $('.sw', root), layer = $('.thl', root);
    if (!sw || !layer || RM.matches) return;
    var NS = 'http://www.w3.org/2000/svg', PER = 10000, items = [], clock = 0, ang = 250, last = 0, next = 0, run = false, raf = 0;
    root.classList.add('live');
    while (layer.firstChild) layer.removeChild(layer.firstChild);
    function mk(tag, attrs, parent) { var e = D.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e; }
    function xy(a, r) { var q = a * Math.PI / 180; return [200 + r * Math.sin(q), 200 - r * Math.cos(q)]; }
    function spawn(ahead) {
      for (var tries = 0; tries < 12; tries++) {
        var a = (ang + ahead + Math.random() * 200) % 360, r = 92 + Math.random() * 84, p = xy(a, r), ok = true;
        items.forEach(function (it) { if (Math.hypot(it.x - p[0], it.y - p[1]) < 42) ok = false; });
        if (!ok) continue;
        var g = mk('g', { 'class': 'tq' }, layer);
        var it = { a: a, x: p[0], y: p[1], g: g, ring: mk('circle', { 'class': 'tqr', cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: 8 }, g), dot: mk('circle', { 'class': 'tqd', cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: 6 }, g), st: 0, t: clock };
        items.push(it); return;
      }
    }
    function passed(a0, a1, x) { var d1 = (a1 - a0 + 360) % 360, d2 = (x - a0 + 360) % 360; return d2 > 0 && d2 <= d1; }
    function frame(now) {
      if (!root.isConnected) { run = false; return; }
      var dt = last ? Math.min(now - last, 60) : 16; last = now; clock += dt;
      var prev = ang; ang = (ang + dt / PER * 360) % 360;
      sw.setAttribute('transform', 'rotate(' + ang.toFixed(2) + ' 200 200)');
      if (clock >= next) { var reds = items.filter(function (i) { return !i.st; }).length; if (reds < 3 && items.length < 7) spawn(60); next = clock + 1600 + Math.random() * 1400; }
      for (var k = items.length - 1; k >= 0; k--) {
        var it = items[k], age = clock - it.t;
        if (!it.st) {
          if (passed(prev, ang, it.a) && age > 300) { it.st = 1; it.t = clock; it.g.setAttribute('class', 'tq ok'); age = 0; }
          else {
            var ph = (age % 2200) / 2200, fin = Math.min(1, age / 700);
            it.g.setAttribute('opacity', fin.toFixed(2));
            it.ring.setAttribute('r', (8 + ph * 12).toFixed(1)); it.ring.setAttribute('opacity', ((1 - ph) * 0.85).toFixed(2));
            continue;
          }
        }
        var rp = Math.min(1, age / 1400), fade = age < 1200 ? 1 : Math.max(0, 1 - (age - 1200) / 3000);
        it.ring.setAttribute('r', (6 + rp * 18).toFixed(1)); it.ring.setAttribute('opacity', ((1 - rp) * 0.9).toFixed(2));
        it.g.setAttribute('opacity', fade.toFixed(2));
        if (fade <= 0) { layer.removeChild(it.g); items.splice(k, 1); }
      }
      if (run) raf = W.requestAnimationFrame(frame);
    }
    function start() { if (run) return; run = true; last = 0; raf = W.requestAnimationFrame(frame); }
    function stop() { run = false; W.cancelAnimationFrame(raf); }
    spawn(40); spawn(150); spawn(250); next = 1200;
    if ('IntersectionObserver' in W) { var io = new W.IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) start(); else stop(); }); }); io.observe(root); off.push(function () { io.disconnect(); stop(); }); }
    else { start(); off.push(stop); }
  };
  C.layers = function (root) {
    var bs = $$('.lay-list button', root), pls = $$('.pl, .dxp, .dx-leg li', root);
    function set(i) {
      bs.forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-i') === i)); });
      pls.forEach(function (p) { p.classList.toggle('on', +p.getAttribute('data-i') === i); });
    }
    bs.concat(pls).forEach(function (n) {
      var i = +n.getAttribute('data-i');
      n.addEventListener('click', function () { set(i); });
      n.addEventListener('mouseenter', function () { if (FINE.matches) set(i); });
      n.addEventListener('focus', function () { set(i); });
    });
    set(0);
  };
  C.plan = function (root) {
    var bs = $$('button[data-hl]', root), svg = $('.dplan', root);
    function set(b) { bs.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); svg.setAttribute('data-hl', b.getAttribute('data-hl')); }
    bs.forEach(function (b) {
      b.addEventListener('click', function () { set(b); });
      b.addEventListener('mouseenter', function () { if (FINE.matches) set(b); });
      b.addEventListener('focus', function () { set(b); });
    });
  };
  C.filter = function (root) {
    var chips = $$('[data-sector]', root), rows = $$('[data-s]', root);
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        var s = c.getAttribute('data-sector');
        chips.forEach(function (x) { x.setAttribute('aria-pressed', String(x === c)); });
        rows.forEach(function (r) { r.hidden = s !== 'all' && r.getAttribute('data-s') !== s; });
      });
    });
  };


  C.gfilter = function (root) {
    var chips = $$('.chip[data-g]', root), items = $$('.pmi', root);
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        var g = c.getAttribute('data-g');
        chips.forEach(function (x) { x.setAttribute('aria-pressed', String(x === c)); });
        items.forEach(function (it) { it.classList.toggle('dim', g !== 'all' && it.getAttribute('data-g') !== g); });
      });
    });
  };
  function selector(root, btnSel, attr, panelSel, onSet) {
    var bs = $$(btnSel, root), ps = panelSel ? $$(panelSel, root) : [];
    function set(b) {
      var v = b.getAttribute(attr);
      bs.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      ps.forEach(function (p) { p.hidden = p.getAttribute(attr) !== v; });
      if (onSet) onSet(v, b);
    }
    bs.forEach(function (b) {
      b.addEventListener('click', function () { set(b); });
      b.addEventListener('mouseenter', function () { if (FINE.matches && b.closest('[data-hover]')) set(b); });
    });
    return set;
  }
  C.funnel = function (root) { selector(root, '.fun-rows button', 'data-i', '.fun-panel p'); };
  C.dmt = function (root) { selector(root, '.seg button', 'data-m', null, function (v) { root.setAttribute('data-m', v); }); };
  C.qkd = function (root) { selector(root, '.seg button', 'data-mode', null, function (v) { root.setAttribute('data-mode', v); }); };
  C.mstep = function (root) {
    var auto = !RM.matches, i = 0, timer = 0, set = selector(root, '.mx-track button', 'data-s', '.mx-panel p', function (v) { root.setAttribute('data-s', v); });
    var bs = $$('.mx-track button', root);
    bs.forEach(function (b) { b.addEventListener('click', function () { auto = false; W.clearInterval(timer); }); });
    if (auto && 'IntersectionObserver' in W) {
      var io = new W.IntersectionObserver(function (es) {
        W.clearInterval(timer);
        if (es[0].isIntersecting && auto) timer = W.setInterval(function () { i = (i + 1) % bs.length; set(bs[i]); }, 2600);
      }, { threshold: 0.4 });
      io.observe(root); off.push(function () { io.disconnect(); W.clearInterval(timer); });
    }
  };
  C.mig = function (root) {
    var re = $('.mig-re', root);
    function go() { root.classList.remove('run'); void root.offsetWidth; root.classList.add('run'); }
    re.addEventListener('click', go);
    if ('IntersectionObserver' in W && !RM.matches) {
      var io = new W.IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); W.setTimeout(go, 400); } }, { threshold: 0.5 });
      io.observe(root); off.push(function () { io.disconnect(); });
    } else root.classList.add('run', 'done');
  };
  C.dots = function (root) {
    var n = +root.getAttribute('data-n') || 500, f = D.createDocumentFragment();
    for (var k = 0; k < n; k++) { var d = el('i'); d.style.setProperty('--k', k); f.appendChild(d); }
    root.appendChild(f);
  };
  C.dl = function (root) {
    var ms = $$('.dl-m', root);
    ms.forEach(function (m) {
      m.addEventListener('click', function () { var on = !m.classList.contains('on'); ms.forEach(function (x) { x.classList.remove('on'); }); m.classList.toggle('on', on); });
    });
  };
  C.icard = function (root) {
    var map = JSON.parse($('script', root).textContent), steps = $$('.ic-pb li', root), nodes = $$('.gn', root), timer = 0, k = 0;
    function reset() { W.clearTimeout(timer); k = 0; root.classList.remove('done'); steps.forEach(function (s) { s.classList.remove('on'); }); nodes.forEach(function (n) { n.classList.remove('on'); }); }
    function step() {
      if (k >= steps.length) { root.classList.add('done'); return; }
      steps[k].classList.add('on');
      map[k].forEach(function (i) { nodes[i].classList.add('on'); });
      k++; timer = W.setTimeout(step, RM.matches ? 0 : 900);
    }
    function run() { reset(); timer = W.setTimeout(step, 300); }
    $('.ic-re', root).addEventListener('click', run);
    if ('IntersectionObserver' in W) {
      var io = new W.IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); run(); } }, { threshold: 0.35 });
      io.observe(root); off.push(function () { io.disconnect(); W.clearTimeout(timer); });
    } else run();
  };
  C.rk = function (root) {
    var cfg = JSON.parse($('script', root).textContent), x = $('#rk-x', root), y = $('#rk-y', root), z = $('#rk-z', root), out = $('.rk-v', root), MAX = 55;
    function yw(n) { var f = cfg.yrs.split('|'); return n + '\u00a0' + (cfg.lang === 'en' ? f[n === 1 ? 0 : 1] : f[0]); }
    function upd() {
      var X = +x.value, Y = +y.value, Z = +z.value, bad = X + Y > Z;
      [x, y, z].forEach(function (i) { var o = i.parentNode.querySelector('output'); o.textContent = yw(+i.value); i.style.setProperty('--v', ((i.value - i.min) / (i.max - i.min) * 100).toFixed(1) + '%'); });
      root.style.setProperty('--x', (X / MAX * 100) + '%'); root.style.setProperty('--y', (Y / MAX * 100) + '%'); root.style.setProperty('--z', (Z / MAX * 100) + '%');
      root.classList.toggle('bad', bad);
      out.textContent = bad ? cfg.bad : cfg.ok.replace('{n}', yw(Z - X - Y));
    }
    [x, y, z].forEach(function (i) { i.addEventListener('input', upd); });
    upd();
  };

  /* ---------- forms ---------- */
  function mark(inp, msg) {
    var err = D.getElementById(inp.id + '-err'); if (err) err.textContent = msg || '';
    if (msg) inp.setAttribute('aria-invalid', 'true'); else inp.removeAttribute('aria-invalid');
    return !msg;
  }
  D.addEventListener('input', function (e) { var f = e.target; if (f && f.getAttribute && f.getAttribute('aria-invalid') === 'true' && f.id) mark(f, ''); });
  function validate(form) {
    var first = null;
    $$('input[required]', form).forEach(function (i) {
      var v = i.value.trim();
      if (!mark(i, !v ? t('e_req') : (i.type === 'email' && !MAIL.test(v) ? t('e_mail') : '')) && !first) first = i;
    });
    var c = $('input[id$=consent]', form);
    if (c && !mark(c, c.checked ? '' : t('e_consent')) && !first) first = c;
    return first;
  }
  function val(form, id) { var n = $('#' + id, form); return n ? n.value.trim() : ''; }
  function deliver(form, kind, subject, rows) {
    var res = $('.result', form), btn = $('button[type=submit]', form), text = rows.filter(function (r) { return r[1]; }).map(function (r) { return r[0] + ': ' + r[1]; }).join('\n');
    function done(title, body, withText) {
      res.textContent = '';
      res.appendChild(el('h4', null, title)); res.appendChild(el('p', null, body));
      if (withText) {
        res.appendChild(el('pre', null, text));
        var acts = el('div', 'acts'), a = el('a', 'btn sm', t('f_open')), b = el('button', 'btn ghost sm', t('copy'));
        a.href = 'mailto:' + VK.mail + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text);
        b.type = 'button'; b.setAttribute('data-copy', '');
        acts.appendChild(a); acts.appendChild(b); res.appendChild(acts);
      }
      res.classList.add('show');
      res.scrollIntoView({ behavior: RM.matches ? 'auto' : 'smooth', block: 'nearest' });
    }
    var trap = $('input[name=website]', form);
    if (trap && trap.value) { done(t('f_ok_h'), t('f_ok_p')); return; }
    if (!VK.endpoint) { done(t('f_mail_h'), t('f_mail_p'), true); return; }
    var tn = btn.firstChild && btn.firstChild.nodeType === 3 ? btn.firstChild : null;
    var label = tn ? tn.nodeValue : btn.textContent;
    btn.disabled = true;
    if (tn) tn.nodeValue = t('f_sending'); else btn.textContent = t('f_sending');
    var fields = {}; rows.forEach(function (r) { if (r[1]) fields[r[2] || r[0]] = r[1]; });
    var ac = typeof W.AbortController === 'function' ? new W.AbortController() : null;
    var to = ac ? W.setTimeout(function () { ac.abort(); }, 12000) : 0;
    var req = { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ form: kind, lang: VK.lang, page: W.location.href, subject: subject, message: text, fields: fields }) };
    if (ac) req.signal = ac.signal;
    W.fetch(VK.endpoint, req)
      .then(function (r) { if (!r.ok) throw new Error(String(r.status)); form.reset(); if (form.__render) form.__render(); done(t('f_ok_h'), t('f_ok_p')); })
      .catch(function () { done(t('f_mail_h'), t('f_fail'), true); })
      .then(function () { if (to) W.clearTimeout(to); btn.disabled = false; if (tn) tn.nodeValue = label; else btn.textContent = label; });
  }
  C.contact = function (form) {
    var topic = sess.get('vk-topic'), sel = $('#cf-topic', form);
    if (topic && sel) { sel.value = topic; sess.del('vk-topic'); }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = validate(form); if (bad) { bad.focus(); return; }
      deliver(form, 'contact', 'VISAKAI: ' + sel.options[sel.selectedIndex].text, [
        [t('fl_name'), val(form, 'cf-name'), 'name'], [t('fl_org'), val(form, 'cf-org'), 'organization'], [t('fl_pos'), val(form, 'cf-pos'), 'position'],
        [t('fl_mail'), val(form, 'cf-mail'), 'email'], [t('fl_phone'), val(form, 'cf-phone'), 'phone'],
        [sel.previousElementSibling.textContent, sel.options[sel.selectedIndex].text, 'topic'], [$('label[for=cf-msg]', form).textContent, val(form, 'cf-msg'), 'message']
      ]);
    });
  };
  C.quote = function (form) {
    var est = D.getElementById('est'), live = D.getElementById('est-live'), liveT = 0, shown = 0, raf = 0;
    function say() { W.clearTimeout(liveT); liveT = W.setTimeout(function () { if (live) { var n = $('.est-n', est); live.textContent = (n ? (t('est_h') + ': ') : '') + (n ? n.getAttribute('data-v') || n.textContent : ''); } }, 800); }
    // three volume inputs: users (Mail, Link, VDI), physical cores (Virt), terabytes (Storage)
    var V = { users: ['#q-range', '#q-users', ['mail', 'link', 'vdi']], virt: ['#q-crange', '#q-cores', ['virt']], storage: ['#q-trange', '#q-tb', ['storage']] };
    Object.keys(V).forEach(function (k) { V[k] = { range: $(V[k][0], form), num: $(V[k][1], form), ids: V[k][2], box: $('[data-for=' + k + ']', form) }; });
    function picked() { return $$('input[name=svc]:checked', form).map(function (i) { return i.value; }); }
    function qty(k) { var v = V[k]; return v.num ? clamp(parseInt(v.num.value, 10) || 1, 1, 1000000) : 0; }
    function volOf(id) { return id === 'virt' ? qty('virt') : id === 'storage' ? qty('storage') : qty('users'); }
    function dep() { var d = $('input[name=dep]:checked', form); return d ? d.value : 'dc'; }
    function depName() { var d = dep(); return d === 'dc' ? t('dep_dc') : d === 'onprem' ? t('dep_op') : t('q_unsure'); }
    function fill(r) { if (r) r.style.setProperty('--v', (clamp((r.value - r.min) / (r.max - r.min), 0, 1) * 100).toFixed(1) + '%'); }
    function money(v) { return new Intl.NumberFormat(VK.loc, { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(v); }
    function tween(node, to) {
      W.cancelAnimationFrame(raf);
      if (RM.matches) { shown = to; node.textContent = money(to); return; }
      var from = shown, t0 = 0;
      function step(ts) { if (!t0) t0 = ts; var p = Math.min(1, (ts - t0) / 420), e = 1 - Math.pow(1 - p, 3); shown = Math.round(from + (to - from) * e); node.textContent = money(shown); if (p < 1) raf = W.requestAnimationFrame(step); }
      raf = W.requestAnimationFrame(step);
    }
    function render() {
      say();
      var ids = picked(), P = VK.prices, list = VK.svc.filter(function (s) { return ids.indexOf(s.id) > -1; });
      Object.keys(V).forEach(function (k) { var v = V[k]; fill(v.range); if (v.box) v.box.hidden = !v.ids.some(function (id) { return ids.indexOf(id) > -1; }); });
      var num = $('.est-n', est);
      if (!num) {
        est.textContent = '';
        est.appendChild(el('p', 'est-h', P ? t('est_h') : t('est_req_h')));
        num = el('b', 'est-n', P ? money(0) : ''); est.appendChild(num);
        est.appendChild(el('ul')); est.appendChild(el('div', 'slot')); est.appendChild(el('p', 'small', P ? t('sample') : t('est_req_p')));
      }
      var ul = $('ul', est), slot = $('.slot', est); ul.textContent = ''; slot.textContent = '';
      if (!list.length) { ul.appendChild(el('li', null, t('est_none'))); if (P) tween(num, 0); return; }
      var total = 0;
      list.forEach(function (s) {
        var li = el('li'), q = volOf(s.id), name = el('span', null, s.name);
        name.appendChild(el('small', null, nf(q) + ' × ' + (P && P[s.id] ? money(P[s.id]) + ' ' : '') + t(s.unit)));
        li.appendChild(name);
        if (P && P[s.id]) { var sum = P[s.id] * q; total += sum; li.appendChild(el('span', 'm', money(sum))); }
        ul.appendChild(li);
      });
      var li = el('li'); li.appendChild(el('span', null, t('q_dep'))); li.appendChild(el('span', null, depName())); ul.appendChild(li);
      if (P) tween(num, total);
      if (dep() === 'onprem') slot.appendChild(el('p', 'hint', t('est_hw')));
      if (list.length >= 3) slot.appendChild(el('p', 'hint', t('est_bundle_on')));
    }
    form.__render = render;
    Object.keys(V).forEach(function (k) {
      var v = V[k]; if (!v.range || !v.num) return;
      v.range.addEventListener('input', function () { v.num.value = v.range.value; render(); });
      v.num.addEventListener('input', function () { v.range.value = clamp(qty(k), +v.range.min, +v.range.max); render(); });
    });
    form.addEventListener('change', function (e) { if (e.target.name === 'svc' || e.target.name === 'dep') { mark({ id: 'q-svc', setAttribute: function () {}, removeAttribute: function () {} }, ''); render(); } });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = validate(form), ids = picked();
      var err = D.getElementById('q-svc-err'); err.textContent = ids.length ? '' : t('e_svc');
      if (!ids.length) { $('input[name=svc]', form).focus(); return; }
      if (bad) { bad.focus(); return; }
      var names = VK.svc.filter(function (s) { return ids.indexOf(s.id) > -1; }).map(function (s) { return s.name + ': ' + volOf(s.id) + ' ' + t(s.unit); }).join('; ');
      deliver(form, 'quote', 'VISAKAI: ' + t('q_h'), [
        [t('q_svc'), names, 'services'], [t('q_dep'), depName(), 'deployment'],
        [t('q_co'), val(form, 'q-co'), 'organization'], [t('fl_name'), val(form, 'q-name'), 'name'], [t('fl_pos'), val(form, 'q-pos'), 'position'],
        [t('fl_mail'), val(form, 'q-mail'), 'email'], [t('fl_phone'), val(form, 'q-phone'), 'phone'], [$('label[for=q-cm]', form).textContent, val(form, 'q-cm'), 'comment']
      ]);
    });
    render();
  };
  function pick(id) {
    var form = D.getElementById('qf'); if (!form) return;
    var ids = id === 'all' ? VK.svc.map(function (s) { return s.id; }) : [id];
    $$('input[name=svc]', form).forEach(function (i) { i.checked = ids.indexOf(i.value) > -1; });
    if (form.__render) form.__render();
  }

  /* ---------- header ---------- */
  function closeMenus(except) {
    $$('.nv.open').forEach(function (n) { if (n !== except) { n.classList.remove('open'); $('[data-mega]', n).setAttribute('aria-expanded', 'false'); } });
    var l = $('.lang.open'); if (l && l !== except) { l.classList.remove('open'); $('[data-langbtn]', l).setAttribute('aria-expanded', 'false'); }
  }
  function mobileMenu(open) {
    var hd = D.getElementById('hd'); if (!hd) return;
    var was = hd.classList.contains('menu');
    hd.classList.toggle('menu', open); R.classList.toggle('lock', open);
    $$('main, footer').forEach(function (n) { n.inert = open; });
    var b = $('[data-menu]', hd);
    if (b) { b.setAttribute('aria-expanded', String(open)); var lb = b.getAttribute(open ? 'data-close' : 'data-open'); if (lb) b.textContent = lb; if (was && !open && hd.contains(D.activeElement) === false) b.focus(); }
  }
  function header() {
    var hd = D.getElementById('hd'); if (!hd) return;
    scrollFns.push(function (y) {
      hd.classList.toggle('over', y > 12);
      var max = R.scrollHeight - W.innerHeight; hd.style.setProperty('--sp', max > 0 ? (y / max).toFixed(4) : '0');
    });
    if (FINE.matches) $$('.nv', hd).forEach(function (nv) {
      var tm = 0, b = $('[data-mega]', nv);
      nv.addEventListener('mouseenter', function () { W.clearTimeout(tm); closeMenus(nv); nv.classList.add('open'); b.setAttribute('aria-expanded', 'true'); });
      nv.addEventListener('mouseleave', function () { tm = W.setTimeout(function () { nv.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); }, 140); });
    });
  }

  /* ---------- global events (bound once) ---------- */
  D.addEventListener('click', function (e) {
    var x = e.target.closest ? e.target : e.target.parentNode, n;
    if ((n = x.closest('[data-theme-toggle]'))) { store.set('vk-scheme', R.getAttribute('data-eff') === 'dark' ? 'light' : 'dark'); applyTheme(true); return; }
    if ((n = x.closest('[data-scheme]'))) { store.set('vk-scheme', n.getAttribute('data-scheme')); applyTheme(true); return; }
    if ((n = x.closest('[data-mega]'))) { var nv = n.parentNode, open = !nv.classList.contains('open'); closeMenus(nv); nv.classList.toggle('open', open); n.setAttribute('aria-expanded', String(open)); return; }
    if ((n = x.closest('[data-langbtn]'))) { var lg = n.parentNode, op = !lg.classList.contains('open'); closeMenus(lg); lg.classList.toggle('open', op); n.setAttribute('aria-expanded', String(op)); return; }
    if ((n = x.closest('[data-menu]'))) { mobileMenu(!D.getElementById('hd').classList.contains('menu')); return; }
    if ((n = x.closest('[data-copy]'))) {
      var pre = $('pre', n.closest('.result')), txt = pre ? pre.textContent : '';
      var ok = function () { n.textContent = t('copied'); W.setTimeout(function () { n.textContent = t('copy'); }, 1800); };
      if (W.navigator.clipboard && W.navigator.clipboard.writeText) W.navigator.clipboard.writeText(txt).then(ok, function () {});
      else { var r = D.createRange(); r.selectNodeContents(pre); var s = W.getSelection(); s.removeAllRanges(); s.addRange(r); try { D.execCommand('copy'); ok(); } catch (er) { /* manual copy */ } }
      return;
    }
    if (!x.closest('.nv') && !x.closest('.lang')) closeMenus();
    if ((n = x.closest('[data-lang]'))) store.set('vk-lang', n.getAttribute('data-lang'));
    if ((n = x.closest('[data-pick]'))) pick(n.getAttribute('data-pick'));
    if ((n = x.closest('[data-topic]'))) sess.set('vk-topic', n.getAttribute('data-topic'));
    if ((n = x.closest('[data-scroll]'))) { e.preventDefault(); go(n.getAttribute('data-scroll')); return; }
    if ((n = x.closest('a[href]'))) {
      if (x.closest('.mnav')) mobileMenu(false);
      closeMenus();
      if (VK.mode === 'preview') {
        var href = n.getAttribute('href'), to = n.getAttribute('data-to');
        if (href.charAt(0) === '#') {
          if (href === W.location.hash || (!W.location.hash && href === '#' + VK.lang + '-home')) { e.preventDefault(); if (to) go(to); else W.scrollTo({ top: 0, behavior: RM.matches ? 'auto' : 'smooth' }); }
          else pendingTo = to || null;
        }
      }
    }
  });
  D.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var a = D.activeElement, nv = a && a.closest ? a.closest('.nv.open, .lang.open') : null, hd = D.getElementById('hd'), inMenu = hd && hd.classList.contains('menu');
    closeMenus(); mobileMenu(false);
    if (nv) { var c = $('[data-mega], [data-langbtn]', nv); if (c) c.focus(); }
    else if (inMenu) { var mb = $('[data-menu]', hd); if (mb) mb.focus(); }
  });
  D.addEventListener('focusout', function (e) {
    var nv = e.target.closest ? e.target.closest('.nv.open, .lang.open') : null;
    if (nv && !nv.contains(e.relatedTarget)) { nv.classList.remove('open'); var c = $('[data-mega], [data-langbtn]', nv); if (c) c.setAttribute('aria-expanded', 'false'); }
  });
  D.addEventListener('pointermove', function (e) {
    if (!FINE.matches || !e.target.closest) return;
    var s = e.target.closest('.spot'); if (!s) return;
    var r = s.getBoundingClientRect(); s.style.setProperty('--mx', (e.clientX - r.left) + 'px'); s.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });

  /* ---------- local time in Ho Chi Minh City, magnetic buttons ---------- */
  function clock() {
    var c = $$('[data-clock]'); if (!c.length) return;
    var f; try { f = new Intl.DateTimeFormat(VK.loc || 'en-US', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Ho_Chi_Minh' }); } catch (e) { return; }
    function tick() { var s = f.format(new Date()); c.forEach(function (n) { n.textContent = s; }); }
    tick(); var id = W.setInterval(tick, 15000); off.push(function () { W.clearInterval(id); });
  }
  function magnet() {
    if (!FINE.matches || RM.matches) return;
    $$('.mag').forEach(function (b) {
      function mv(e) { var r = b.getBoundingClientRect(); b.style.setProperty('--tx', ((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1) + 'px'); b.style.setProperty('--ty', ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + 'px'); }
      function lv() { b.style.setProperty('--tx', '0px'); b.style.setProperty('--ty', '0px'); }
      b.addEventListener('pointermove', mv); b.addEventListener('pointerleave', lv);
      off.push(function () { b.removeEventListener('pointermove', mv); b.removeEventListener('pointerleave', lv); });
    });
  }

  /* ---------- page lifecycle ---------- */
  // comparison tables become stacked cards on phones: each cell gets its column name
  function stackTables() {
    $$('table.cmp').forEach(function (tb) {
      if (tb.classList.contains('stk')) return;
      var hs = $$('thead th', tb).map(function (th) { return th.textContent.trim(); });
      $$('tbody tr', tb).forEach(function (tr) {
        var cells = $$('th, td', tr);
        cells.forEach(function (c, i) { if (c.tagName === 'TD' && hs[i]) c.setAttribute('data-l', hs[i]); });
      });
      tb.classList.add('stk');
    });
  }
  // looping CSS animations play at 60% speed; one-off reveals keep their pace
  var CALM = 0.6;
  function calm(a) { try { if (a.animationName && !a.vkCalm && a.effect && a.effect.getTiming().iterations === Infinity) { a.playbackRate = CALM; a.vkCalm = 1; } } catch (e) { } }
  if (D.getAnimations) { D.addEventListener('animationstart', function (e) { if (e.target.getAnimations) e.target.getAnimations().forEach(calm); }, true); }
  function calmSvg() {
    $$('animateMotion, animate, animateTransform').forEach(function (a) {
      if (a.getAttribute('data-calm')) return; a.setAttribute('data-calm', '1');
      ['dur', 'begin'].forEach(function (k) { var v = a.getAttribute(k); if (v && /^[\d.]+s$/.test(v)) a.setAttribute(k, (parseFloat(v) / CALM).toFixed(2) + 's'); });
    });
    if (D.getAnimations) D.getAnimations().forEach(calm);
  }
  // long card lists on phones: show the first few, the rest behind one button
  function moreLists() {
    if (!W.matchMedia('(max-width: 640px)').matches) return;
    $$('[data-more]').forEach(function (box) {
      if (box.getAttribute('data-more-on')) return;
      var n = +box.getAttribute('data-more') || 4, kids = Array.prototype.slice.call(box.children);
      if (kids.length <= n + 1) return;
      box.setAttribute('data-more-on', '1');
      kids.slice(n).forEach(function (k) { k.hidden = true; });
      var b = el('button', 'btn ghost more-btn', t('more_all') + ' (' + kids.length + ')'); b.type = 'button';
      b.addEventListener('click', function () { kids.forEach(function (k) { k.hidden = false; k.classList.add('in'); }); b.remove(); if (kids[n]) { kids[n].setAttribute('tabindex', '-1'); kids[n].focus({ preventScroll: true }); } });
      box.insertAdjacentElement('afterend', b);
    });
  }
  function pauseOffscreen() {
    var svgs = $$('svg').filter(function (v) { return v.querySelector('animateMotion, animate, animateTransform') && v.pauseAnimations; });
    if (RM.matches) { svgs.forEach(function (v) { v.pauseAnimations(); }); return; }
    if (!('IntersectionObserver' in W)) return;
    var io = new W.IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var n = e.target;
        if (n.pauseAnimations) { if (e.isIntersecting) n.unpauseAnimations(); else n.pauseAnimations(); }
        else n.classList.toggle('off', !e.isIntersecting);
      });
    }, { rootMargin: '120px 0px' });
    svgs.forEach(function (v) { io.observe(v); });
    $$('main > section, .band').forEach(function (n) { io.observe(n); });
    off.push(function () { io.disconnect(); });
  }
  function page() {
    scrollFns = [];
    applyTheme(false);
    header();
    var bgx = $('.bgx'); if (!RM.matches && bgx) scrollFns.push(function (y) { bgx.style.setProperty('--bgy', Math.round(y)); });
    scrub();
    $$('[data-c]').forEach(function (n) { var f = C[n.getAttribute('data-c')]; if (f) f(n); });
    stackTables();
    moreLists();
    calmSvg();
    pauseOffscreen();
    reveal();
    if (W.VKScenes) W.VKScenes.mount(D);
    clock();
    magnet();
    frame();
    var h = W.location.hash.slice(1);
    if (VK.mode !== 'preview' && h && D.getElementById(h)) W.setTimeout(function () { go(h, true); }, 80);
  }
  function teardown() { if (W.VKScenes) W.VKScenes.destroy(); off.forEach(function (f) { f(); }); off = []; scrollFns = []; R.classList.remove('lock'); }

  /* ---------- preview router: one HTML file, pages kept in per-language bundles ---------- */
  function pickLang() {
    var l = store.get('vk-lang'); if (/^(vi|en)$/.test(l || '')) return l;
    var list = W.navigator.languages || [W.navigator.language || ''];
    for (var i = 0; i < list.length; i++) { var c = String(list[i]).slice(0, 2).toLowerCase(); if (c === 'vi' || c === 'en') return c; }
    return 'en';
  }
  function loadLang(l, cb) {
    if (W.__PAGES && W.__PAGES[l]) { cb(); return; }
    var s = D.createElement('script'); s.src = 'pages/' + l + '.js'; s.onload = cb; D.head.appendChild(s);
  }
  function show(lang, view) {
    loadLang(lang, function () {
      var pages = W.__PAGES[lang], pg = pages[view] || pages['404'], app = D.getElementById('app');
      function swap() {
        teardown();
        app.innerHTML = pg.header + '<main id="main">' + pg.main + '</main>' + pg.footer;
        R.lang = lang; D.title = pg.title; VK = pg.vk;
        W.scrollTo({ top: 0, behavior: 'instant' });
        page();
        if (pendingTo) { var id = pendingTo; pendingTo = null; W.setTimeout(function () { go(id, true); }, 90); }
      }
      if (started && D.startViewTransition && !RM.matches) { var vt = D.startViewTransition(swap); [vt.ready, vt.finished, vt.updateCallbackDone].forEach(function (p) { if (p && p.catch) p.catch(function () {}); }); } else swap();
      started = true;
    });
  }
  function route() {
    var m = /^#(ru|en|vi)-([a-z0-9-]+)$/.exec(W.location.hash);
    if (m && m[1] === 'ru') { try { W.history.replaceState(null, '', '#en-' + m[2]); } catch (e) {} m[1] = 'en'; }  /* the Russian version is closed, old links open English */
    if (!m) { if (started) return; show(pickLang(), 'home'); return; }
    show(m[1], m[2]);
  }

  var cfg = D.getElementById('vk');
  if (cfg) { VK = JSON.parse(cfg.textContent); page(); }
  else { W.addEventListener('hashchange', route); route(); }
})();
