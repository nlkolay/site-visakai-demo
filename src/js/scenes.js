/* VISAKAI generative scenes. Canvas visuals drawn in code: they follow the theme, pause off-screen
   and render one still frame when the visitor prefers reduced motion. */
(function () {
  'use strict';
  var W = window, D = document, R = D.documentElement;
  var RM = W.matchMedia('(prefers-reduced-motion: reduce)');
  var DARKQ = W.matchMedia('(prefers-color-scheme: dark)');
  var C = {}, list = [], raf = 0, last = 0, io = null, mo = null;
  var FONT = '"Inter Variable", Inter, system-ui, sans-serif';

  /* ---------- colour helpers ---------- */
  function hex(h) { h = String(h).trim().replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); var n = parseInt(h, 16); return isNaN(n) ? [128, 128, 128] : [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (a < 0 ? 0 : a > 1 ? 1 : a).toFixed(3) + ')'; }
  function mix(a, b, t) { return [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)]; }
  function colors() {
    var cs = getComputedStyle(R);
    ['bg', 'bg2', 'bg3', 'line', 'line2', 'ink', 'ink2', 'ink3', 'acc', 'sig', 'ok', 'warn', 'ac2'].forEach(function (k) { C[k] = hex(cs.getPropertyValue('--' + k)); });
    var e = R.getAttribute('data-eff');
    C.dark = e ? e === 'dark' : DARKQ.matches;
    C.g1 = C.dark ? hex('#7d95ff') : hex('#2849c4');
    C.g2 = C.dark ? hex('#ff5a5d') : hex('#e0262b');
    C.gm = mix(C.g1, C.g2, 0.5);
    C.cy = C.dark ? hex('#6ccaec') : hex('#ff4d6d');
    C.glow = C.dark ? 1 : 0.7;
  }

  /* ---------- small maths ---------- */
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function seeded(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
  function noise2(seed) {
    var r = seeded(seed), P = new Float32Array(512 * 2), i;
    for (i = 0; i < 512; i++) { var a = r() * Math.PI * 2; P[i * 2] = Math.cos(a); P[i * 2 + 1] = Math.sin(a); }
    function g(ix, iy, x, y) { var h = ((ix * 374761393 + iy * 668265263) ^ seed) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; var k = (h & 511) * 2; return P[k] * (x - ix) + P[k + 1] * (y - iy); }
    function f(t) { return t * t * t * (t * (t * 6 - 15) + 10); }
    return function (x, y) {
      var x0 = Math.floor(x), y0 = Math.floor(y), u = f(x - x0), v = f(y - y0);
      var a = g(x0, y0, x, y), b = g(x0 + 1, y0, x, y), c = g(x0, y0 + 1, x, y), d = g(x0 + 1, y0 + 1, x, y);
      return (a + (b - a) * u) + ((c + (d - c) * u) - (a + (b - a) * u)) * v;
    };
  }

  /* ---------- scene implementations ---------- */
  var S = {};

  // Contour map with a flight route: the aircraft follows waypoints and scans the ground.
  S.topo = {
    resize: function (s) {
      var w = s.w, h = s.h, cell = 7, nz = noise2(911), cols = Math.ceil(w / cell) + 2, rows = Math.ceil(h / cell) + 2, F = new Float32Array(cols * rows), x, y;
      for (y = 0; y < rows; y++) for (x = 0; x < cols; x++) { var X = x * cell / 260, Y = y * cell / 260; F[y * cols + x] = nz(X, Y) * 0.65 + nz(X * 2.1 + 7, Y * 2.1 + 3) * 0.28 + nz(X * 4.3 + 11, Y * 4.3 + 5) * 0.12; }
      var off = D.createElement('canvas'), dpr = s.dpr; off.width = Math.round(w * dpr); off.height = Math.round(h * dpr);
      var o = off.getContext('2d'); o.scale(dpr, dpr); o.lineJoin = 'round';
      for (var L = -0.6; L <= 0.6; L += 0.075) {
        var major = Math.abs(Math.round(L / 0.075) % 4) === 0;
        o.strokeStyle = rgba(major ? C.ink3 : C.line2, major ? 0.55 : 0.85); o.lineWidth = major ? 1.1 : 0.8; o.beginPath();
        for (y = 0; y < rows - 1; y++) for (x = 0; x < cols - 1; x++) {
          var a = F[y * cols + x], b = F[y * cols + x + 1], c = F[(y + 1) * cols + x + 1], d = F[(y + 1) * cols + x];
          var idx = (a > L ? 8 : 0) | (b > L ? 4 : 0) | (c > L ? 2 : 0) | (d > L ? 1 : 0); if (idx === 0 || idx === 15) continue;
          var x0 = x * cell, y0 = y * cell, T = [x0 + cell * (L - a) / (b - a), y0], Rr = [x0 + cell, y0 + cell * (L - b) / (c - b)], B = [x0 + cell * (L - d) / (c - d), y0 + cell], Lf = [x0, y0 + cell * (L - a) / (d - a)];
          var segs = { 1: [Lf, B], 2: [B, Rr], 3: [Lf, Rr], 4: [T, Rr], 5: [Lf, T, B, Rr], 6: [T, B], 7: [Lf, T], 8: [Lf, T], 9: [T, B], 10: [Lf, B, T, Rr], 11: [T, Rr], 12: [Lf, Rr], 13: [B, Rr], 14: [Lf, B] }[idx];
          for (var k = 0; k < segs.length; k += 2) { o.moveTo(segs[k][0], segs[k][1]); o.lineTo(segs[k + 1][0], segs[k + 1][1]); }
        }
        o.stroke();
      }
      s.off = off;
      var r = seeded(42), wp = [];
      var nw = 6; for (var i = 0; i < nw; i++) wp.push([w * (0.1 + 0.8 * i / (nw - 1)), h * (0.25 + r() * 0.5)]);
      var pts = [];
      for (i = 0; i < wp.length - 1; i++) {
        var p0 = wp[Math.max(0, i - 1)], p1 = wp[i], p2 = wp[i + 1], p3 = wp[Math.min(wp.length - 1, i + 2)];
        for (var u = 0; u < 1; u += 0.02) { var u2 = u * u, u3 = u2 * u; pts.push([0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * u + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * u2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * u3), 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * u + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * u2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * u3)]); }
      }
      pts.push(wp[wp.length - 1]);
      var len = [0]; for (i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      s.wp = wp; s.pts = pts; s.len = len;
    },
    frame: function (s, ctx, t) {
      var w = s.w, h = s.h, ox = (s.mx - 0.5) * -14, oy = (s.my - 0.5) * -10, i;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(s.off, ox, oy, w, h);
      var L = s.len[s.len.length - 1], pos = (t * 0.06) % (L * 1.15);
      // route
      ctx.setLineDash([6, 7]); ctx.lineDashOffset = -t * 0.02; ctx.strokeStyle = rgba(C.ink2, 0.7); ctx.lineWidth = 1.4; ctx.beginPath();
      s.pts.forEach(function (p, k) { if (k) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.stroke(); ctx.setLineDash([]);
      // flown part
      var k2 = 0; while (k2 < s.len.length - 1 && s.len[k2 + 1] < pos) k2++;
      var g = ctx.createLinearGradient(0, 0, w, 0); g.addColorStop(0, rgba(C.g1, 1)); g.addColorStop(1, rgba(C.g2, 1));
      ctx.strokeStyle = g; ctx.lineWidth = 2.4; ctx.beginPath();
      for (i = 0; i <= k2 && i < s.pts.length; i++) { if (i) ctx.lineTo(s.pts[i][0], s.pts[i][1]); else ctx.moveTo(s.pts[i][0], s.pts[i][1]); }
      var dp = pos >= L ? s.pts[s.pts.length - 1] : null;
      if (!dp) { var a = s.pts[k2], b = s.pts[Math.min(k2 + 1, s.pts.length - 1)], seg = (s.len[k2 + 1] - s.len[k2]) || 1, u = (pos - s.len[k2]) / seg; dp = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; var ang = Math.atan2(b[1] - a[1], b[0] - a[0]); s.ang = ang; }
      ctx.lineTo(dp[0], dp[1]); ctx.stroke();
      // waypoints
      ctx.font = '600 10px ' + FONT; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      s.wp.forEach(function (p, k) { var done = s.len[Math.min(s.len.length - 1, Math.round(k * (s.pts.length - 1) / (s.wp.length - 1)))] <= pos; ctx.fillStyle = rgba(C.bg, 1); ctx.strokeStyle = rgba(done ? C.g1 : C.ink3, 1); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.rect(p[0] - 4, p[1] - 4, 8, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = rgba(C.ink3, 1); ctx.fillText('WP' + (k + 1), p[0] + 8, p[1] - 8); });
      // scan and aircraft
      var sc = (t % 1600) / 1600;
      ctx.strokeStyle = rgba(C.cy, 0.7 * (1 - sc)); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(dp[0], dp[1], 8 + sc * 40, 0, 6.283); ctx.stroke();
      ctx.save(); ctx.translate(dp[0], dp[1]); ctx.rotate(s.ang || 0);
      ctx.fillStyle = rgba(C.ink, 1); ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-7, -7); ctx.lineTo(-3, 0); ctx.lineTo(-7, 7); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  };

  // A lattice whose basis slowly turns; the pointer is a target, the nearest lattice point is found.
  S.lattice = {
    resize: function (s) { s.sc = clamp(Math.min(s.w, s.h) / 9, 26, 60); },
    frame: function (s, ctx, t) {
      var w = s.w, h = s.h, sc = s.sc, a = t * 0.00005, sh = Math.sin(t * 0.00007) * 0.35;
      var b1 = [Math.cos(a) * sc, Math.sin(a) * sc], b2 = [(Math.cos(a + 1.2 + sh)) * sc * 1.1, (Math.sin(a + 1.2 + sh)) * sc * 1.1];
      var ox = w * 0.5, oy = h * 0.5, det = b1[0] * b2[1] - b1[1] * b2[0];
      ctx.clearRect(0, 0, w, h);
      var tx = s.inside ? s.px : ox + Math.cos(t * 0.00031) * w * 0.3, ty = s.inside ? s.py : oy + Math.sin(t * 0.00043) * h * 0.3;
      var N = Math.ceil(Math.hypot(w, h) / sc) + 2, i, j;
      ctx.strokeStyle = rgba(C.line2, C.dark ? 0.6 : 0.9); ctx.lineWidth = 0.8; ctx.beginPath();
      for (i = -N; i <= N; i++) { ctx.moveTo(ox + i * b2[0] - N * b1[0], oy + i * b2[1] - N * b1[1]); ctx.lineTo(ox + i * b2[0] + N * b1[0], oy + i * b2[1] + N * b1[1]); }
      ctx.stroke();
      for (i = -N; i <= N; i++) for (j = -N; j <= N; j++) {
        var x = ox + i * b1[0] + j * b2[0], y = oy + i * b1[1] + j * b2[1]; if (x < -10 || y < -10 || x > w + 10 || y > h + 10) continue;
        var dd = Math.hypot(x - tx, y - ty), near = clamp(1 - dd / (sc * 3), 0, 1);
        ctx.fillStyle = rgba(near > 0 ? mix(C.ink3, C.g1, near) : C.ink3, 0.75 + near * 0.25); var rr = 1.5 + near * 1.6; ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2);
      }
      ctx.fillStyle = rgba(C.g1, C.dark ? 0.12 : 0.08); ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + b1[0], oy + b1[1]); ctx.lineTo(ox + b1[0] + b2[0], oy + b1[1] + b2[1]); ctx.lineTo(ox + b2[0], oy + b2[1]); ctx.closePath(); ctx.fill();
      // target: pointer or a slow drift
      var rx = tx - ox, ry2 = ty - oy, ci = Math.round((rx * b2[1] - ry2 * b2[0]) / det), cj = Math.round((b1[0] * ry2 - b1[1] * rx) / det);
      var lx = ox + ci * b1[0] + cj * b2[0], ly = oy + ci * b1[1] + cj * b2[1];
      var g = ctx.createLinearGradient(ox, oy, lx, ly); g.addColorStop(0, rgba(C.g1, 1)); g.addColorStop(1, rgba(C.g2, 1));
      ctx.strokeStyle = rgba(C.g1, 0.9); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + b1[0], oy + b1[1]); ctx.moveTo(ox, oy); ctx.lineTo(ox + b2[0], oy + b2[1]); ctx.stroke();
      ctx.strokeStyle = g; ctx.lineWidth = 1.6; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(lx, ly); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = rgba(C.sig, 0.9); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(lx, ly); ctx.stroke();
      ctx.fillStyle = rgba(C.sig, 1); ctx.beginPath(); ctx.arc(tx, ty, 4, 0, 6.283); ctx.fill();
      ctx.fillStyle = rgba(C.bg, 1); ctx.strokeStyle = rgba(C.g1, 1); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(lx, ly, 6, 0, 6.283); ctx.fill(); ctx.stroke();
      ctx.fillStyle = rgba(C.ink, 1); ctx.beginPath(); ctx.arc(ox, oy, 3.2, 0, 6.283); ctx.fill();
    }
  };

  // Route optimisation: a tour over random points improves step by step (2-opt), then starts again.
  S.route = {
    resize: function (s) { this.reset(s); },
    reset: function (s) {
      var n = s.w < 420 ? 22 : 30, m = 20;
      s.pt = Array.from({ length: n }, function () { return [rnd(m, s.w - m), rnd(m, s.h - m)]; });
      s.tour = s.pt.map(function (_, i) { return i; }).sort(function () { return Math.random() - 0.5; });
      s.stall = 0; s.done = 0;
    },
    len: function (s, i, j) { var a = s.pt[s.tour[i]], b = s.pt[s.tour[j]]; return Math.hypot(a[0] - b[0], a[1] - b[1]); },
    frame: function (s, ctx, t, dt) {
      var n = s.tour.length, k;
      if (!s.done) {
        for (k = 0; k < 40; k++) {
          var i = 1 + ((Math.random() * (n - 2)) | 0), j = i + 1 + ((Math.random() * (n - i - 1)) | 0); if (j >= n) continue;
          var jn = (j + 1) % n, d = this.len(s, i - 1, j) + this.len(s, i, jn) - this.len(s, i - 1, i) - this.len(s, j, jn);
          if (d < -0.01) { var seg = s.tour.slice(i, j + 1).reverse(); for (var q = 0; q < seg.length; q++) s.tour[i + q] = seg[q]; s.stall = 0; break; } else s.stall++;
        }
        if (s.stall > 3500) s.done = t;
      } else if (t - s.done > 2600) this.reset(s);
      ctx.clearRect(0, 0, s.w, s.h);
      var g = ctx.createLinearGradient(0, 0, s.w, s.h); g.addColorStop(0, rgba(C.g1, 1)); g.addColorStop(1, rgba(C.g2, 1));
      ctx.strokeStyle = s.done ? g : rgba(C.ink2, 0.75); ctx.lineWidth = s.done ? 2.2 : 1.3; ctx.lineJoin = 'round'; ctx.beginPath();
      for (k = 0; k <= n; k++) { var p = s.pt[s.tour[k % n]]; if (k) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }
      ctx.stroke();
      s.pt.forEach(function (p2) { ctx.fillStyle = rgba(C.bg, 1); ctx.strokeStyle = rgba(C.ink, 0.9); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(p2[0], p2[1], 3.2, 0, 6.283); ctx.fill(); ctx.stroke(); });
    }
  };

  // Load and keys spread from the busiest nodes until every node carries a fair share.
  S.dist = {
    resize: function (s) {
      var n = 8, R = Math.min(s.w, s.h) * 0.36;
      s.cx = s.w / 2; s.cy = s.h / 2; s.R = R;
      s.nd = Array.from({ length: n }, function (_, i) { var a = i / n * 6.283 - 1.57; return { x: s.cx + Math.cos(a) * R, y: s.cy + Math.sin(a) * R * 0.82, v: Math.random() }; });
      s.pk = []; s.rest = 0;
    },
    frame: function (s, ctx, t, dt) {
      var nd = s.nd, avg = nd.reduce(function (a, b) { return a + b.v; }, 0) / nd.length, i;
      var hi = nd.reduce(function (a, b) { return b.v > a.v ? b : a; }), lo = nd.reduce(function (a, b) { return b.v < a.v ? b : a; });
      if (hi.v - lo.v > 0.06 && s.pk.length < 10 && Math.random() < dt / 120) { hi.v -= 0.05; s.pk.push({ a: hi, b: lo, u: 0 }); }
      if (hi.v - lo.v <= 0.06 && !s.pk.length) { if (!s.rest) s.rest = t; else if (t - s.rest > 2200) { nd.forEach(function (q) { q.v = Math.random(); }); s.rest = 0; } }
      ctx.clearRect(0, 0, s.w, s.h);
      ctx.strokeStyle = rgba(C.line2, 1); ctx.lineWidth = 1;
      nd.forEach(function (q) { ctx.beginPath(); ctx.moveTo(s.cx, s.cy); ctx.lineTo(q.x, q.y); ctx.stroke(); });
      for (i = s.pk.length - 1; i >= 0; i--) {
        var p = s.pk[i]; p.u += dt / 900; var A = p.u < 0.5 ? p.a : { x: s.cx, y: s.cy }, B = p.u < 0.5 ? { x: s.cx, y: s.cy } : p.b, u = p.u < 0.5 ? p.u * 2 : (p.u - 0.5) * 2;
        if (p.u >= 1) { p.b.v += 0.05; s.pk.splice(i, 1); continue; }
        ctx.fillStyle = rgba(mix(C.g1, C.g2, p.u), 1); ctx.beginPath(); ctx.arc(A.x + (B.x - A.x) * u, A.y + (B.y - A.y) * u, 3, 0, 6.283); ctx.fill();
      }
      nd.forEach(function (q) {
        var bw = 10, bh = 34, x = q.x - bw / 2, y = q.y - bh / 2;
        ctx.fillStyle = rgba(C.dark ? C.bg2 : C.bg, 1); ctx.strokeStyle = rgba(C.ink3, 0.9); ctx.lineWidth = 1.2; ctx.fillRect(x, y, bw, bh); ctx.strokeRect(x, y, bw, bh);
        var fh = clamp(q.v, 0.02, 1) * (bh - 4); ctx.fillStyle = rgba(Math.abs(q.v - avg) < 0.08 ? C.g1 : C.g2, 0.9); ctx.fillRect(x + 2, y + bh - 2 - fh, bw - 4, fh);
      });
      var gr = ctx.createLinearGradient(s.cx - 16, s.cy - 16, s.cx + 16, s.cy + 16); gr.addColorStop(0, rgba(C.g1, 1)); gr.addColorStop(1, rgba(C.g2, 1));
      ctx.fillStyle = rgba(C.dark ? C.bg2 : C.bg, 1); ctx.beginPath(); ctx.arc(s.cx, s.cy, 13, 0, 6.283); ctx.fill(); ctx.strokeStyle = gr; ctx.lineWidth = 2.4; ctx.stroke();
    }
  };

  // Parallel streams: one lane speeds up while the rest keep their pace.
  S.flow = {
    resize: function (s) {
      var lanes = clamp(Math.round(s.h / 18), 8, 18);
      s.L = Array.from({ length: lanes }, function (_, i) { return { y: (i + 0.5) / lanes * s.h, v: rnd(0.02, 0.04), ps: Array.from({ length: 5 }, function () { return Math.random() * s.w; }) }; });
      s.fast = 0; s.ft = 0;
    },
    frame: function (s, ctx, t, dt) {
      if (t - s.ft > 2600) { s.fast = (Math.random() * s.L.length) | 0; s.ft = t; }
      ctx.clearRect(0, 0, s.w, s.h);
      s.L.forEach(function (l, i) {
        var f = i === s.fast, v = f ? 0.6 : l.v;
        ctx.strokeStyle = rgba(C.line2, f ? 1 : 0.8); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, l.y); ctx.lineTo(s.w, l.y); ctx.stroke();
        l.ps = l.ps.map(function (x) { x += v * dt; return x > s.w + 40 ? -40 : x; });
        l.ps.forEach(function (x) {
          if (f) { var g = ctx.createLinearGradient(x - 60, 0, x, 0); g.addColorStop(0, rgba(C.g1, 0)); g.addColorStop(1, rgba(C.g2, 1)); ctx.strokeStyle = g; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x - 60, l.y); ctx.lineTo(x, l.y); ctx.stroke(); }
          else { ctx.fillStyle = rgba(C.ink3, 0.9); ctx.fillRect(x - 3, l.y - 1, 6, 2); }
        });
      });
    }
  };

  /* ---------- unmanned systems: civil applications drawn as small systems that can share one map ---------- */
  function drone(ctx, x, y, a, r, col, alpha) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI / 4);
    ctx.strokeStyle = rgba(col, alpha == null ? 1 : alpha); ctx.fillStyle = rgba(col, alpha == null ? 1 : alpha); ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-r, -r); ctx.lineTo(r, r); ctx.moveTo(r, -r); ctx.lineTo(-r, r); ctx.stroke();
    ctx.lineWidth = 1;
    [[-r, -r], [r, -r], [r, r], [-r, r]].forEach(function (q) { ctx.beginPath(); ctx.arc(q[0], q[1], r * 0.52, 0, 6.283); ctx.stroke(); });
    ctx.fillRect(-r * 0.38, -r * 0.38, r * 0.76, r * 0.76);
    ctx.restore();
  }
  function label(ctx, x, y, text) {
    if (!text) return;
    ctx.font = '500 12px ' + FONT; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    var w = ctx.measureText(text).width + 18;
    ctx.fillStyle = rgba(C.dark ? C.bg2 : C.bg, 0.9); ctx.strokeStyle = rgba(C.cy, 0.8); ctx.lineWidth = 1;
    ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, 24, 12); else ctx.rect(x, y, w, 24); ctx.fill(); ctx.stroke();
    ctx.fillStyle = rgba(C.ink2, 1); ctx.fillText(text, x + 9, y + 12.5);
  }
  function bez(p0, p1, p2, u) { var v = 1 - u; return [v * v * p0[0] + 2 * v * u * p1[0] + u * u * p2[0], v * v * p0[1] + 2 * v * u * p1[1] + u * u * p2[1]]; }
  function bezA(p0, p1, p2, u) { var dx = 2 * (1 - u) * (p1[0] - p0[0]) + 2 * u * (p2[0] - p1[0]), dy = 2 * (1 - u) * (p1[1] - p0[1]) + 2 * u * (p2[1] - p1[1]); return Math.atan2(dy, dx); }

  // Delivery: a hub and several drop points; drones fly out with a parcel and come back empty.
  function mkDeliver(x, y, w, h) {
    var hub = [x + w * 0.17, y + h * 0.58], F = [[0.6, 0.2], [0.88, 0.34], [0.7, 0.66], [0.9, 0.84]];
    var dest = F.map(function (f) { return [x + w * f[0], y + h * f[1]]; });
    var ctl = dest.map(function (d) { var mx = (hub[0] + d[0]) / 2, my = (hub[1] + d[1]) / 2; return [mx, my - Math.min(w, h) * 0.22]; });
    var len = dest.map(function (d) { return Math.hypot(d[0] - hub[0], d[1] - hub[1]) * 1.12; });
    var ds = [{ d: 0, ph: 'out', u: 0, t0: 0, wait: 0 }, { d: 2, ph: 'wait', u: 0, t0: 0, wait: 1700 }], drops = [], next = 1;
    var r0 = clamp(Math.min(w, h) * 0.035, 5, 9);
    return {
      draw: function (ctx, t, dt) {
        var i;
        ctx.setLineDash([4, 6]); ctx.lineWidth = 1.2; ctx.strokeStyle = rgba(C.line2, 1);
        for (i = 0; i < dest.length; i++) { ctx.beginPath(); ctx.moveTo(hub[0], hub[1]); ctx.quadraticCurveTo(ctl[i][0], ctl[i][1], dest[i][0], dest[i][1]); ctx.stroke(); }
        ctx.setLineDash([]);
        // drop points
        for (i = 0; i < dest.length; i++) {
          var d = dest[i];
          ctx.fillStyle = rgba(C.dark ? C.bg2 : C.bg, 1); ctx.strokeStyle = rgba(C.ink3, 1); ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.arc(d[0], d[1], 6, 0, 6.283); ctx.fill(); ctx.stroke();
          ctx.fillStyle = rgba(C.ink3, 1); ctx.beginPath(); ctx.arc(d[0], d[1], 2, 0, 6.283); ctx.fill();
        }
        for (i = drops.length - 1; i >= 0; i--) {
          var q = drops[i], a = (t - q.t) / 1800; if (a > 1) { drops.splice(i, 1); continue; }
          ctx.strokeStyle = rgba(C.g2, (1 - a) * 0.8); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(q.x, q.y, 6 + a * 18, 0, 6.283); ctx.stroke();
          ctx.fillStyle = rgba(C.g2, 1 - a); ctx.fillRect(q.x - 3.5, q.y - 3.5 + 10, 7, 7);
        }
        // hub
        var hs = clamp(Math.min(w, h) * 0.07, 10, 18), g = ctx.createLinearGradient(hub[0] - hs, hub[1] - hs, hub[0] + hs, hub[1] + hs); g.addColorStop(0, rgba(C.g1, 1)); g.addColorStop(1, rgba(C.g2, 1));
        ctx.fillStyle = rgba(C.dark ? C.bg2 : C.bg, 1); ctx.strokeStyle = g; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(hub[0] - hs, hub[1] - hs * 0.3); ctx.lineTo(hub[0], hub[1] - hs); ctx.lineTo(hub[0] + hs, hub[1] - hs * 0.3); ctx.lineTo(hub[0] + hs, hub[1] + hs * 0.8); ctx.lineTo(hub[0] - hs, hub[1] + hs * 0.8); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = rgba(C.ink3, 1); ctx.fillRect(hub[0] - hs * 0.3, hub[1] + hs * 0.2, hs * 0.6, hs * 0.6);
        // drones
        ds.forEach(function (q) {
          if (q.ph === 'wait') { q.wait -= dt; if (q.wait <= 0) { q.ph = 'out'; q.u = 0; q.d = next; next = (next + 1) % dest.length; } return; }
          var k = q.d, sp = 0.11 / len[k] * dt;
          if (q.ph === 'out') { q.u += sp; if (q.u >= 1) { q.u = 1; q.ph = 'drop'; q.t0 = t; drops.push({ x: dest[k][0], y: dest[k][1], t: t }); } }
          else if (q.ph === 'drop') { if (t - q.t0 > 650) q.ph = 'back'; }
          else if (q.ph === 'back') { q.u -= sp; if (q.u <= 0) { q.u = 0; q.ph = 'wait'; q.wait = 500; } }
          var p = bez(hub, ctl[k], dest[k], q.u), a2 = bezA(hub, ctl[k], dest[k], Math.min(0.999, Math.max(0.001, q.u))) + (q.ph === 'back' ? Math.PI : 0);
          var lift = q.ph === 'drop' ? -4 : 0;
          if (q.ph === 'out') { ctx.fillStyle = rgba(C.g2, 1); ctx.fillRect(p[0] - 3, p[1] + r0 * 0.9, 6, 6); }
          drone(ctx, p[0], p[1] + lift, a2, r0, C.ink, 1);
        });
      }
    };
  }

  // Agriculture: crop rows inside a field, the drone covers it pass by pass and the treated swath fills in.
  function mkAgri(x, y, w, h) {
    var th = -0.13, a = [Math.cos(th), Math.sin(th)], b = [-Math.sin(th), Math.cos(th)];
    var L = w * 0.78, Wd = h * 0.66, c = [x + w / 2, y + h / 2], O = [c[0] - a[0] * L / 2 - b[0] * Wd / 2, c[1] - a[1] * L / 2 - b[1] * Wd / 2];
    function P(u, v) { return [O[0] + a[0] * u + b[0] * v, O[1] + a[1] * u + b[1] * v]; }
    var rs = clamp(Wd / 14, 5, 11), sw = rs * 2.6, n = Math.ceil(Wd / sw), ext = sw * 0.6, path = [], i;
    for (i = 0; i < n; i++) {
      var v = Math.min(Wd - sw * 0.3, i * sw + sw / 2), even = i % 2 === 0;
      path.push([even ? -ext : L + ext, v], [even ? L + ext : -ext, v]);
    }
    var cum = [0]; for (i = 1; i < path.length; i++) cum.push(cum[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
    var total = cum[cum.length - 1], dist = 0, hold = 0, spray = [], r0 = clamp(Math.min(w, h) * 0.035, 5, 9);
    function poly(pts) { ctx0.beginPath(); pts.forEach(function (p, k) { if (k) ctx0.lineTo(p[0], p[1]); else ctx0.moveTo(p[0], p[1]); }); ctx0.closePath(); }
    var ctx0;
    return {
      draw: function (ctx, t, dt) {
        ctx0 = ctx;
        if (hold) { if (t - hold > 1800) { hold = 0; dist = 0; } } else { dist += 0.075 * dt; if (dist >= total) { dist = total; hold = t; } }
        // field and rows
        poly([P(0, 0), P(L, 0), P(L, Wd), P(0, Wd)]); ctx.fillStyle = rgba(C.dark ? C.bg2 : C.bg, 0.85); ctx.fill(); ctx.strokeStyle = rgba(C.ink3, 0.9); ctx.lineWidth = 1.3; ctx.stroke();
        ctx.strokeStyle = rgba(C.line2, 1); ctx.lineWidth = 1; ctx.beginPath();
        for (var v2 = rs; v2 < Wd; v2 += rs) { var p1 = P(0, v2), p2 = P(L, v2); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); }
        ctx.stroke();
        // treated area
        var seg = 0; while (seg < path.length - 2 && cum[seg + 1] < dist) seg++;
        var pass = Math.floor(seg / 2), col = rgba(C.ok, C.dark ? 0.26 : 0.2);
        ctx.fillStyle = col;
        for (i = 0; i < n; i++) {
          var v0 = i * sw, v1 = Math.min(Wd, (i + 1) * sw); if (i === n - 1) v1 = Wd;
          var u0, u1;
          if (i < pass || (i === pass && seg % 2 === 1)) { u0 = 0; u1 = L; }
          else if (i === pass) { var q = path[seg], r = path[seg + 1], f = (dist - cum[seg]) / ((cum[seg + 1] - cum[seg]) || 1), uu = q[0] + (r[0] - q[0]) * f; if (i % 2 === 0) { u0 = 0; u1 = clamp(uu, 0, L); } else { u0 = clamp(uu, 0, L); u1 = L; } }
          else continue;
          if (u1 > u0) { poly([P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)]); ctx.fill(); }
        }
        // drone position
        var k = 0; while (k < path.length - 2 && cum[k + 1] < dist) k++;
        var A = path[k], B = path[k + 1], fr = clamp((dist - cum[k]) / ((cum[k + 1] - cum[k]) || 1), 0, 1);
        var lu = A[0] + (B[0] - A[0]) * fr, lv = A[1] + (B[1] - A[1]) * fr, dp = P(lu, lv);
        var dir = Math.atan2((B[0] - A[0]) * a[1] + (B[1] - A[1]) * b[1], (B[0] - A[0]) * a[0] + (B[1] - A[1]) * b[0]);
        if (!hold && lu > 0 && lu < L && k % 2 === 0 && Math.random() < dt / 22) spray.push({ u: lu, v: lv + rnd(-sw / 2, sw / 2), t: t });
        for (i = spray.length - 1; i >= 0; i--) { var s2 = spray[i], age = (t - s2.t) / 700; if (age > 1) { spray.splice(i, 1); continue; } var sp = P(s2.u, s2.v); ctx.fillStyle = rgba(C.ok, (1 - age) * 0.9); ctx.fillRect(sp[0] - 1, sp[1] - 1, 2, 2); }
        drone(ctx, dp[0], dp[1], dir, r0, C.ink, 1);
      }
    };
  }

  // Patrol and analysis: the drone flies around a site, its camera sweeps inside and marks what it checked.
  function mkPatrol(x, y, w, h) {
    var c = [x + w / 2, y + h / 2], fw = w * 0.5, fh = h * 0.46, m = Math.min(w, h) * 0.14, r = seeded(17);
    var bld = [[-0.34, -0.3, 0.3, 0.26], [0.06, -0.32, 0.26, 0.36], [-0.3, 0.12, 0.44, 0.2], [0.2, 0.14, 0.14, 0.18]].map(function (q) { return [c[0] + q[0] * fw, c[1] + q[1] * fh, q[2] * fw, q[3] * fh]; });
    var poi = [];
    for (var i = 0; i < 7; i++) poi.push({ x: c[0] + (r() - 0.5) * fw * 1.05, y: c[1] + (r() - 0.5) * fh * 1.05, seen: -1e9, bad: i === 2 });
    var px0 = c[0] - fw / 2 - m, py0 = c[1] - fh / 2 - m, pw = fw + 2 * m, ph = fh + 2 * m, per = 2 * (pw + ph);
    function at(d) { d = ((d % per) + per) % per; if (d < pw) return [px0 + d, py0, 0]; d -= pw; if (d < ph) return [px0 + pw, py0 + d, Math.PI / 2]; d -= ph; if (d < pw) return [px0 + pw - d, py0 + ph, Math.PI]; d -= pw; return [px0, py0 + ph - d, -Math.PI / 2]; }
    var r0 = clamp(Math.min(w, h) * 0.035, 5, 9);
    return {
      draw: function (ctx, t) {
        // patrol route
        ctx.setLineDash([4, 6]); ctx.strokeStyle = rgba(C.ink3, 0.7); ctx.lineWidth = 1.1; ctx.strokeRect(px0, py0, pw, ph); ctx.setLineDash([]);
        // fence and buildings
        ctx.strokeStyle = rgba(C.ink3, 1); ctx.lineWidth = 1.4; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(c[0] - fw / 2, c[1] - fh / 2, fw, fh, 6); else ctx.rect(c[0] - fw / 2, c[1] - fh / 2, fw, fh); ctx.stroke();
        bld.forEach(function (q) { ctx.fillStyle = rgba(C.dark ? C.bg3 : C.bg3, 1); ctx.strokeStyle = rgba(C.line2, 1); ctx.lineWidth = 1; ctx.fillRect(q[0], q[1], q[2], q[3]); ctx.strokeRect(q[0], q[1], q[2], q[3]); });
        var p = at(t * 0.055), dx = c[0] - p[0], dy = c[1] - p[1], ang = Math.atan2(dy, dx), len = Math.max(fw, fh) * 0.75, half = 0.42;
        // camera field of view
        var g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], len); g.addColorStop(0, rgba(C.cy, C.dark ? 0.3 : 0.24)); g.addColorStop(1, rgba(C.g1, 0));
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.arc(p[0], p[1], len, ang - half, ang + half); ctx.closePath(); ctx.fill();
        poi.forEach(function (q) {
          var qx = q.x - p[0], qy = q.y - p[1], dd = Math.hypot(qx, qy), da = Math.abs(((Math.atan2(qy, qx) - ang + 9.42) % 6.283) - 3.14);
          if (dd < len && da < half) q.seen = t;
          var age = (t - q.seen) / 2600, col = q.bad ? C.sig : C.g1;
          ctx.fillStyle = rgba(C.ink3, 0.9); ctx.beginPath(); ctx.arc(q.x, q.y, 1.8, 0, 6.283); ctx.fill();
          if (age < 1) {
            var s = 7, al = 1 - age * age; ctx.strokeStyle = rgba(col, al); ctx.lineWidth = 1.5; ctx.beginPath();
            [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (k) { var cx2 = q.x + k[0] * s, cy2 = q.y + k[1] * s; ctx.moveTo(cx2, cy2 - k[1] * 3.5); ctx.lineTo(cx2, cy2); ctx.lineTo(cx2 - k[0] * 3.5, cy2); });
            ctx.stroke();
            if (q.bad) { ctx.fillStyle = rgba(C.sig, al * (0.5 + 0.5 * Math.sin(t * 0.012))); ctx.beginPath(); ctx.arc(q.x, q.y, 3, 0, 6.283); ctx.fill(); }
          }
        });
        drone(ctx, p[0], p[1], p[2], r0, C.ink, 1);
      }
    };
  }

  // Protection of a site from unauthorised drones: detection at the zone edge, tracking, interception.
  function mkIntercept(x, y, w, h) {
    var S0 = [x + w / 2, y + h * 0.9], R = Math.min(w * 0.44, h * 0.8), st = null, r0 = clamp(Math.min(w, h) * 0.032, 5, 8);
    function spawn(t) {
      var ph = Math.PI + 0.35 + Math.random() * (Math.PI - 0.7), dx = Math.cos(ph), dy = Math.sin(ph), k = 2000;
      if (dx < 0) k = Math.min(k, (S0[0] - x - 8) / -dx); if (dx > 0) k = Math.min(k, (x + w - 8 - S0[0]) / dx); if (dy < 0) k = Math.min(k, (S0[1] - y - 8) / -dy);
      st = { ix: S0[0] + dx * k, iy: S0[1] + dy * k, ph: 'in', t0: t, cx: S0[0], cy: S0[1], wob: Math.random() * 6 };
    }
    return {
      draw: function (ctx, t, dt) {
        if (!st) spawn(t);
        // zones
        ctx.lineWidth = 1;
        [1, 0.66, 0.33].forEach(function (f, k) { ctx.strokeStyle = rgba(k ? C.line2 : C.cy, k ? 1 : 0.85); ctx.setLineDash(k ? [] : [5, 5]); ctx.beginPath(); ctx.arc(S0[0], S0[1], R * f, Math.PI, 2 * Math.PI); ctx.stroke(); });
        ctx.setLineDash([]);
        // sensor sweep
        var sa = Math.PI + ((t * 0.0011) % Math.PI), g = ctx.createLinearGradient(S0[0], S0[1], S0[0] + Math.cos(sa) * R, S0[1] + Math.sin(sa) * R);
        g.addColorStop(0, rgba(C.cy, 0.6)); g.addColorStop(1, rgba(C.cy, 0)); ctx.strokeStyle = g; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(S0[0], S0[1]); ctx.lineTo(S0[0] + Math.cos(sa) * R, S0[1] + Math.sin(sa) * R); ctx.stroke();
        // intruder movement
        var dxs = S0[0] - st.ix, dys = S0[1] - st.iy, dist = Math.hypot(dxs, dys), vx = 0, vy = 0;
        if (st.ph === 'in' || st.ph === 'det' || st.ph === 'chase') { var sp = 0.03; vx = dxs / dist * sp + Math.sin(t * 0.003 + st.wob) * 0.012; vy = dys / dist * sp; st.ix += vx * dt; st.iy += vy * dt; }
        if (st.ph === 'in' && dist < R) { st.ph = 'det'; st.t0 = t; }
        if (st.ph === 'det' && t - st.t0 > 700) { st.ph = 'chase'; st.cx = S0[0]; st.cy = S0[1]; }
        if (st.ph === 'chase') {
          var ex = st.ix - st.cx, ey = st.iy - st.cy, ed = Math.hypot(ex, ey), csp = 0.15, lead = ed / csp;
          var tx = st.ix + vx * lead * 0.6, ty = st.iy + vy * lead * 0.6, tdx = tx - st.cx, tdy = ty - st.cy, td = Math.hypot(tdx, tdy) || 1;
          st.cx += tdx / td * csp * dt; st.cy += tdy / td * csp * dt; st.ca = Math.atan2(tdy, tdx);
          if (ed < 7) { st.ph = 'done'; st.t0 = t; }
        }
        if (st.ph === 'done' && t - st.t0 > 2200) { st = null; return; }
        // tracking line
        if (st.ph === 'det' || st.ph === 'chase') { ctx.setLineDash([3, 4]); ctx.strokeStyle = rgba(C.sig, 0.6); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(S0[0], S0[1]); ctx.lineTo(st.ix, st.iy); ctx.stroke(); ctx.setLineDash([]); }
        // site
        var gs = ctx.createLinearGradient(S0[0] - 12, S0[1] - 12, S0[0] + 12, S0[1]); gs.addColorStop(0, rgba(C.g1, 1)); gs.addColorStop(1, rgba(C.g2, 1));
        ctx.fillStyle = rgba(C.dark ? C.bg2 : C.bg, 1); ctx.strokeStyle = gs; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(S0[0] - 13, S0[1]); ctx.lineTo(S0[0] - 13, S0[1] - 10); ctx.lineTo(S0[0], S0[1] - 17); ctx.lineTo(S0[0] + 13, S0[1] - 10); ctx.lineTo(S0[0] + 13, S0[1]); ctx.closePath(); ctx.fill(); ctx.stroke();
        // intruder
        var done = st.ph === 'done', fade = done ? 1 - (t - st.t0) / 2200 : 1;
        if (st.ph === 'det') { var pu = ((t - st.t0) % 700) / 700; ctx.strokeStyle = rgba(C.sig, 1 - pu); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(st.ix, st.iy, 8 + pu * 16, 0, 6.283); ctx.stroke(); }
        drone(ctx, st.ix, st.iy, Math.atan2(dys, dxs), r0, done ? C.ink3 : C.sig, Math.max(0, fade));
        // interceptor
        if (st.ph === 'chase' || done) {
          if (done) { var u = (t - st.t0) / 600; if (u < 1) { ctx.strokeStyle = rgba(C.g1, 1 - u); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(st.ix, st.iy, 6 + u * 22, 0, 6.283); ctx.stroke(); }
            ctx.strokeStyle = rgba(C.g1, Math.max(0, fade) * 0.8); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(st.ix, st.iy, 11, 0, 6.283); ctx.moveTo(st.ix - 11, st.iy); ctx.lineTo(st.ix + 11, st.iy); ctx.moveTo(st.ix, st.iy - 11); ctx.lineTo(st.ix, st.iy + 11); ctx.stroke(); }
          else drone(ctx, st.cx, st.cy, st.ca || -1.57, r0 * 0.85, C.g1, 1);
        }
      }
    };
  }

  function single(make) {
    return {
      resize: function (s) { s.sys = make(0, 0, s.w, s.h); },
      frame: function (s, ctx, t, dt) { ctx.clearRect(0, 0, s.w, s.h); s.sys.draw(ctx, t, dt, s); }
    };
  }
  S.deliver = single(mkDeliver);
  S.agri = single(mkAgri);
  S.patrol = single(mkPatrol);
  S.intercept = single(mkIntercept);

  // One map, several civil missions at once: fields, patrol of a site, deliveries.
  S.fleet = {
    resize: function (s) {
      S.topo.resize(s);
      var w = s.w, h = s.h, nm = (s.el.getAttribute('data-names') || '').split('|');
      if (w < 700) s.sys = [[mkAgri, 0.01, 0.16, 0.48, 0.8, nm[0]], [mkDeliver, 0.51, 0.16, 0.48, 0.8, nm[2]]];
      else s.sys = [[mkAgri, 0.03, 0.2, 0.3, 0.74, nm[0]], [mkPatrol, 0.35, 0.14, 0.3, 0.8, nm[1]], [mkDeliver, 0.67, 0.14, 0.31, 0.8, nm[2]]];
      s.sys = s.sys.map(function (q) { return { o: q[0](w * q[1], h * q[2], w * q[3], h * q[4]), x: w * q[1], y: h * q[2] - 28, l: q[5] }; });
    },
    frame: function (s, ctx, t, dt) {
      ctx.clearRect(0, 0, s.w, s.h);
      ctx.globalAlpha = 0.8; ctx.drawImage(s.off, (s.mx - 0.5) * -12, (s.my - 0.5) * -8, s.w, s.h); ctx.globalAlpha = 1;
      s.sys.forEach(function (q) { q.o.draw(ctx, t, dt, s); label(ctx, q.x + 12, Math.max(10, q.y), q.l); });
    }
  };

  S.dust = {
    every: 3,
    resize: function (s) {
      var n = clamp(Math.round(s.w * s.h / 32000), 14, 44);
      s.p = Array.from({ length: n }, function () { return { x: Math.random(), y: Math.random(), d: rnd(0.04, 0.32), r: rnd(0.6, 1.8), v: rnd(0.000004, 0.000014), ph: rnd(0, 6.28) }; });
    },
    frame: function (s, ctx, t, dt) {
      var w = s.w, h = s.h, sy = W.scrollY || 0, i, j, q = [];
      ctx.clearRect(0, 0, w, h);
      for (i = 0; i < s.p.length; i++) {
        var p = s.p[i]; p.y -= p.v * dt; if (p.y < -0.05) p.y += 1.1;
        var y = ((p.y * h - sy * p.d) % (h * 1.1) + h * 1.1) % (h * 1.1) - h * 0.05, x = p.x * w + Math.sin(t * 0.0003 + p.ph) * 12 * p.d * 3;
        q.push([x, y, p]);
      }
      ctx.lineWidth = 0.7;
      for (i = 0; i < q.length; i++) for (j = i + 1; j < q.length; j++) {
        var dx = q[i][0] - q[j][0], dy = q[i][1] - q[j][1], d = dx * dx + dy * dy; if (d > 13000) continue;
        ctx.strokeStyle = rgba(C.cy, (1 - d / 13000) * (C.dark ? 0.14 : 0.1)); ctx.beginPath(); ctx.moveTo(q[i][0], q[i][1]); ctx.lineTo(q[j][0], q[j][1]); ctx.stroke();
      }
      for (i = 0; i < q.length; i++) { var a = (C.dark ? 0.35 : 0.28) + q[i][2].d; ctx.fillStyle = rgba(i % 4 ? C.cy : C.ac2, Math.min(0.8, a)); ctx.beginPath(); ctx.arc(q[i][0], q[i][1], q[i][2].r + q[i][2].d * 2, 0, 6.283); ctx.fill(); }
    }
  };

  /* ---------- data center: the facility grows stage by stage, from an empty plot to a running site ---------- */
  S.dcbuild = {
    resize: function (s) {
      var w = s.w, h = s.h, compact = s.el.getAttribute('data-mode') === 'card';
      function pr(X, Y, Z) { return [(X - Y) * 0.94, (X + Y) * 0.36 - Z * 0.92]; }
      var pts = [[0, 0, 0], [16, 0, 0], [0, 11, 0], [16, 11, 0], [0, 0, 2.8], [16, 0, 2.8]], minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
      pts.forEach(function (q) { var p = pr(q[0], q[1], q[2]); minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); });
      var u = Math.min(w * (compact ? 0.9 : 0.8) / (maxX - minX), h * (compact ? 0.8 : 0.82) / (maxY - minY));
      s.u = u; s.ox = w / 2 - (minX + maxX) / 2 * u; s.oy = h / 2 - (minY + maxY) / 2 * u + h * 0.02;
      s.racks = []; [[3.2, 7.2], [8.6, 12.6]].forEach(function (hx) { for (var r = 0; r < 3; r++) for (var c = 0; c < 4; c++) s.racks.push({ x: hx[0] + c * 1.0, y: 3.4 + r * 1.6, k: s.racks.length, led: Math.random() * 6 }); });
      s.stage = s.stage || 0; s.st0 = s.st0 || 0; s.auto = !s.el.hasAttribute('data-follow');
      s.caps = (s.el.getAttribute('data-caps') || '').split('|'); s.capEl = s.el.parentNode.querySelector('.dc-cap');
      s.alert = { t: 0, k: 0 };
    },
    frame: function (s, ctx, t, dt) {
      var u = s.u, ox = s.ox + (s.mx - 0.5) * 8, oy = s.oy + (s.my - 0.5) * 5, i;
      if (RM.matches) { s.stage = s.auto ? 6 : +(s.el.getAttribute('data-stage') || 0); s.st0 = t - 30000; }
      else if (s.auto) {
        var hold = [3200, 3200, 3200, 4200, 4400, 4200, 7000], dur = 0; for (i = 0; i < 7; i++) dur += hold[i];
        var tt = t % dur, acc = 0, st = 0; for (i = 0; i < 7; i++) { if (tt < acc + hold[i]) { st = i; break; } acc += hold[i]; }
        if (st !== s.stage || !s.st0) { s.stage = st; s.st0 = t - (tt - acc); }
      } else {
        var want = +(s.el.getAttribute('data-stage') || 0); if (want !== s.stage) { s.stage = want; s.st0 = t; }
        if (!s.st0) s.st0 = t;
      }
      if (s.capEl && s.capIdx !== s.stage) { s.capIdx = s.stage; s.capEl.textContent = s.caps[s.stage] || ''; s.capEl.setAttribute('data-i', s.stage + 1); }
      var S0 = s.stage, el = t - s.st0;
      function ease(x) { x = clamp(x, 0, 1); return 1 - Math.pow(1 - x, 3); }
      function on(k, delay, d) { return S0 > k ? 1 : S0 === k ? ease((el - (delay || 0)) / (d || 900)) : 0; }
      function only(a, b) { return S0 >= a && S0 <= b ? 1 : 0; }
      function P(X, Y, Z) { return [ox + (X - Y) * 0.94 * u, oy + ((X + Y) * 0.36 - Z * 0.92) * u]; }
      function poly(pp, fill, stroke, lw) { ctx.beginPath(); pp.forEach(function (p, k) { if (k) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.lineWidth = lw || 1; ctx.strokeStyle = stroke; ctx.stroke(); } }
      function line(a, b, col, lw, dash) { ctx.strokeStyle = col; ctx.lineWidth = lw || 1; ctx.setLineDash(dash || []); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.setLineDash([]); }
      function box(x, y, z, dx, dy, dz, a, cols) {
        if (dz <= 0.001 || a <= 0) return;
        var top = rgba(cols[0], a), left = rgba(cols[1], a), right = rgba(cols[2], a), edge = rgba(C.ink3, 0.55 * a);
        poly([P(x, y + dy, z), P(x + dx, y + dy, z), P(x + dx, y + dy, z + dz), P(x, y + dy, z + dz)], left, edge);
        poly([P(x + dx, y, z), P(x + dx, y + dy, z), P(x + dx, y + dy, z + dz), P(x + dx, y, z + dz)], right, edge);
        poly([P(x, y, z + dz), P(x + dx, y, z + dz), P(x + dx, y + dy, z + dz), P(x, y + dy, z + dz)], top, edge);
      }
      var SOL = C.dark ? [C.bg3, C.bg2, mix(C.bg2, C.bg3, 0.5)] : [C.bg, C.bg3, C.bg2], ACC = C.cy;
      ctx.clearRect(0, 0, s.w, s.h);
      // plot and grid
      poly([P(0, 0, 0), P(16, 0, 0), P(16, 11, 0), P(0, 11, 0)], rgba(C.ink, C.dark ? 0.03 : 0.025), rgba(C.line2, 0.9));
      ctx.lineWidth = 1; ctx.strokeStyle = rgba(C.line2, 0.35); ctx.beginPath();
      for (i = 1; i < 16; i++) { var a1 = P(i, 0, 0), b1 = P(i, 11, 0); ctx.moveTo(a1[0], a1[1]); ctx.lineTo(b1[0], b1[1]); }
      for (i = 1; i < 11; i++) { var a2 = P(0, i, 0), b2 = P(16, i, 0); ctx.moveTo(a2[0], a2[1]); ctx.lineTo(b2[0], b2[1]); }
      ctx.stroke();
      // stage 0: survey pins and utility markers
      var sv = only(0, 1) * (S0 === 0 ? ease(el / 600) : 1 - ease(el / 800));
      if (sv > 0) [[1, 1], [15, 1], [15, 10], [1, 10], [8, 5.5]].forEach(function (q, k) {
        var b = P(q[0], q[1], 0), tp = P(q[0], q[1], 1.2), pu = ((t + k * 300) % 1600) / 1600;
        line(b, tp, rgba(ACC, 0.9 * sv), 1.5); ctx.fillStyle = rgba(ACC, sv); ctx.beginPath(); ctx.arc(tp[0], tp[1], 3.5, 0, 6.283); ctx.fill();
        ctx.strokeStyle = rgba(ACC, (1 - pu) * 0.7 * sv); ctx.beginPath(); ctx.ellipse(b[0], b[1], 6 + pu * 26, (6 + pu * 26) * 0.5, 0, 0, 6.283); ctx.stroke();
      });
      // utility lines: power from the right, fiber from the front, both appear as dashed survey lines first
      var ut = Math.max(sv, on(1, 0, 700));
      if (ut > 0) {
        line(P(16, 9.5, 0), P(13.6, 9.5, 0), rgba(C.warn, 0.8 * ut), 1.6, S0 < 5 ? [6, 5] : []);
        line(P(6, 11, 0), P(6, 8, 0), rgba(C.ac2, 0.8 * ut), 1.6, S0 < 5 ? [4, 4] : []);
        line(P(7, 11, 0), P(7, 8, 0), rgba(C.ac2, 0.8 * ut), 1.6, S0 < 5 ? [4, 4] : []);
      }
      // stage 1: calculated volumes and capacity bars
      var cv = only(1, 2) * (S0 === 1 ? ease(el / 900) : S0 === 2 ? 1 - ease((el - 1600) / 800) : 1);
      if (cv > 0) {
        ctx.setLineDash([5, 5]);
        [[2, 2, 12, 6, 2.6], [13.6, 2.5, 1.8, 6.6, 1.2], [0.4, 2.5, 1.2, 6, 1.4]].forEach(function (b) {
          var x = b[0], y = b[1], dx = b[2], dy = b[3], dz = b[4] * cv;
          [[P(x, y, 0), P(x, y, dz)], [P(x + dx, y, 0), P(x + dx, y, dz)], [P(x + dx, y + dy, 0), P(x + dx, y + dy, dz)], [P(x, y + dy, 0), P(x, y + dy, dz)]].forEach(function (l) { line(l[0], l[1], rgba(ACC, 0.7 * cv), 1, [5, 5]); });
          poly([P(x, y, dz), P(x + dx, y, dz), P(x + dx, y + dy, dz), P(x, y + dy, dz)], rgba(ACC, 0.05 * cv), rgba(ACC, 0.7 * cv));
        });
        ctx.setLineDash([]);
        if (S0 === 1) [[14.5, 1.2, C.warn], [1, 1.2, C.cy], [8, 1, C.ac2]].forEach(function (b, k) { var hh = 2.6 * ease((el - 300 - k * 250) / 1400); box(b[0], b[1], 0, 0.5, 0.5, hh, 0.9 * cv, [b[2], mix(b[2], C.bg, 0.3), mix(b[2], C.bg, 0.15)]); });
      }
      // stage 2: blueprint on the ground
      var bp = only(2, 3) * (S0 === 2 ? ease(el / 1000) : 1 - ease((el - 600) / 900));
      if (bp > 0) {
        var bc = rgba(ACC, 0.85 * bp);
        poly([P(2, 2, 0.01), P(14, 2, 0.01), P(14, 8, 0.01), P(2, 8, 0.01)], rgba(ACC, 0.06 * bp), bc, 1.4);
        line(P(8, 2, 0), P(8, 8, 0), bc, 1.2);
        s.racks.forEach(function (r) { poly([P(r.x, r.y, 0.01), P(r.x + 0.8, r.y, 0.01), P(r.x + 0.8, r.y + 0.6, 0.01), P(r.x, r.y + 0.6, 0.01)], null, bc, 1); });
        ctx.setLineDash([6, 4]); line(P(13.6, 5, 0), P(14, 5, 0), rgba(C.warn, bp), 1.4); line(P(1.6, 5, 0), P(2, 5, 0), rgba(C.cy, bp), 1.4); ctx.setLineDash([]);
      }
      // stage 3+: slab, back walls, racks, yards
      var sl = on(3, 0, 700);
      if (sl > 0) {
        box(2, 2, 0, 12, 6, 0.18 * sl, 1, SOL);
        var wh = 2.4 * on(3, 300, 1400);
        if (wh > 0) {
          poly([P(2, 2, 0.18), P(14, 2, 0.18), P(14, 2, wh), P(2, 2, wh)], rgba(C.dark ? C.bg3 : C.bg2, 0.92), rgba(C.ink3, 0.6));
          poly([P(2, 2, 0.18), P(2, 8, 0.18), P(2, 8, wh), P(2, 2, wh)], rgba(C.dark ? C.bg2 : C.bg3, 0.92), rgba(C.ink3, 0.6));
          poly([P(8, 2, 0.18), P(8, 8, 0.18), P(8, 8, wh * 0.9), P(8, 2, wh * 0.9)], rgba(C.dark ? C.bg2 : C.bg3, 0.55), rgba(C.ink3, 0.45));
          // front walls only as a low parapet, so the halls stay visible
          line(P(2, 8, 0.5 * (wh / 2.4)), P(14, 8, 0.5 * (wh / 2.4)), rgba(C.ink3, 0.6), 1);
          line(P(14, 2, 0.5 * (wh / 2.4)), P(14, 8, 0.5 * (wh / 2.4)), rgba(C.ink3, 0.6), 1);
        }
        // cooling yard on the left, power yard on the right
        [0, 1, 2].forEach(function (k) { var a = on(3, 500 + k * 220, 700); box(0.4, 2.6 + k * 2, 0, 1.2, 1.5, 1.1 * a, a, SOL); });
        box(13.9, 2.6, 0, 1.6, 1.8, 1.3 * on(3, 900, 700), on(3, 900, 700), SOL);
        [0, 1].forEach(function (k) { var a = on(3, 1100 + k * 220, 700); box(14.1, 5.2 + k * 1.9, 0, 1.3, 1.5, 1 * a, a, SOL); });
      }
      // crane during construction
      var cr = S0 === 3 ? Math.min(ease(el / 600), 1 - ease((el - 3600) / 500)) : 0;
      if (cr > 0) {
        var base = P(8, 9.5, 0), top = P(8, 9.5, 5.2), ang = Math.sin(t * 0.0008) * 0.6, jx = top[0] + Math.cos(ang) * 70 * (u / 22), jy = top[1] + Math.sin(ang) * 18 * (u / 22);
        line(base, top, rgba(C.warn, cr), 2); line(top, [jx, jy], rgba(C.warn, cr), 2); line([jx, jy], [jx, jy + 40 * (u / 22)], rgba(C.warn, 0.7 * cr), 1);
      }
      // fit-out: cable trays over the rows, then servers slide into every cabinet
      var tr = on(4, 0, 900);
      if (tr > 0) [4.1, 5.7, 7.3].forEach(function (yy, k) {
        [[3.2, 7.0], [8.6, 12.4]].forEach(function (hx) { var x1 = hx[0] + (hx[1] - hx[0]) * Math.min(1, tr * 1.2 - k * 0.1); if (x1 > hx[0]) line(P(hx[0], yy - 0.1, 1.95), P(x1, yy - 0.1, 1.95), rgba(C.ac2, 0.75 * Math.min(1, tr * 1.4)), 2); });
      });
      if (S0 === 4) {
        var cartK = Math.min(s.racks.length - 1, Math.max(0, Math.floor((el - 500) / 140))), rc = s.racks[cartK], cx = rc.x + 0.1, cy = rc.y + 0.95;
        box(cx, cy, 0.18, 0.6, 0.4, 0.35, 0.95, [C.warn, mix(C.warn, C.bg, 0.3), mix(C.warn, C.bg, 0.15)]);
      }
      // racks rise one after another, servers go in at fit-out, lights come on at commissioning
      s.racks.forEach(function (r, k) {
        var a = on(3, 1200 + k * 90, 500); if (a <= 0) return;
        box(r.x, r.y, 0.18, 0.8, 0.6, 1.5 * a, 1, SOL);
        var fill = on(4, 500 + k * 140, 420);
        if (fill > 0) for (var q = 0; q < 5; q++) {
          var fq = clamp(fill * 5 - q, 0, 1); if (fq <= 0) break;
          var z0 = 0.3 + q * 0.26, slide = (1 - fq) * 0.5;
          poly([P(r.x + 0.06, r.y + 0.6 + slide, z0), P(r.x + 0.74, r.y + 0.6 + slide, z0), P(r.x + 0.74, r.y + 0.6 + slide, z0 + 0.18), P(r.x + 0.06, r.y + 0.6 + slide, z0 + 0.18)], rgba(C.dark ? C.ink3 : C.ink2, 0.28 * fq + 0.12), rgba(ACC, 0.55 * fq), 0.8);
        }
        var lit = on(5, 200 + k * 60, 300);
        if (lit > 0) for (var j = 0; j < 4; j++) {
          var lp = P(r.x + 0.15 + (j % 2) * 0.4, r.y + 0.6, 0.45 + Math.floor(j / 2) * 0.55), bad = S0 === 6 && s.alert.k === k && t - s.alert.t < 1600;
          var fl = (Math.sin(t * 0.004 + r.led + j) + 1) / 2;
          ctx.fillStyle = rgba(bad ? C.sig : (j === 3 ? C.cy : C.ok), lit * (0.4 + fl * 0.6)); ctx.fillRect(lp[0] - 1.6, lp[1] - 1, 3.2, 2);
        }
      });
      // commissioning and operation: power, coolant, fiber and heat
      var fw = on(5, 400, 900);
      if (fw > 0) {
        var pw = [P(16, 9.5, 0), P(14.8, 9.5, 0), P(14.8, 5.6, 0.3), P(8, 5.6, 0.3), P(2.6, 5.6, 0.3)], ff = [P(6.5, 11, 0), P(6.5, 8, 0), P(6.5, 5, 2.2)], cl = [P(1, 5, 0.5), P(2.2, 5, 0.5), P(13.5, 5, 2.2)];
        [[pw, C.warn, 0.0009], [ff, C.ac2, 0.0013], [cl, C.cy, 0.0007]].forEach(function (L) {
          var pts = L[0], len = [0]; for (var k = 1; k < pts.length; k++) len.push(len[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
          ctx.strokeStyle = rgba(L[1], 0.35 * fw); ctx.lineWidth = 1.4; ctx.beginPath(); pts.forEach(function (p, k) { if (k) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.stroke();
          for (var m = 0; m < 5; m++) {
            var d = ((t * L[2] + m / 5) % 1) * len[len.length - 1], k2 = 0; while (k2 < len.length - 2 && len[k2 + 1] < d) k2++;
            var f = (d - len[k2]) / ((len[k2 + 1] - len[k2]) || 1), x = pts[k2][0] + (pts[k2 + 1][0] - pts[k2][0]) * f, y = pts[k2][1] + (pts[k2 + 1][1] - pts[k2][1]) * f;
            ctx.fillStyle = rgba(L[1], fw); ctx.beginPath(); ctx.arc(x, y, 2.4, 0, 6.283); ctx.fill();
          }
        });
        // fans on the cooling units turn
        [0, 1, 2].forEach(function (k) { var c = P(1, 3.35 + k * 2, 1.1), rr = 0.42 * u, ang = t * 0.006 + k; ctx.strokeStyle = rgba(C.cy, 0.8 * fw); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(c[0], c[1], rr, rr * 0.5, 0, 0, 6.283); ctx.stroke(); for (var b = 0; b < 3; b++) { var aa = ang + b * 2.094; line(c, [c[0] + Math.cos(aa) * rr, c[1] + Math.sin(aa) * rr * 0.5], rgba(C.cy, 0.8 * fw), 1.2); } });
        // warm air rising from the hot aisles
        for (var m2 = 0; m2 < 10; m2++) { var hz = ((t * 0.0005 + m2 * 0.1) % 1), hx = 3.6 + (m2 % 5) * 2.2, hp = P(hx, 4.7 + (m2 % 2) * 1.6, 1.7 + hz * 1.4); ctx.fillStyle = rgba(C.sig, (1 - hz) * 0.5 * fw); ctx.fillRect(hp[0] - 1, hp[1] - 1, 2, 2); }
      }
      // operation: monitoring pulse from the control room; a short alert is found and cleared
      if (S0 === 6) {
        var noc = P(3, 7.6, 0.4), pu2 = (t % 2400) / 2400;
        box(2.4, 7.2, 0.18, 1.2, 0.6, 0.5, 1, [ACC, mix(ACC, C.bg, 0.3), mix(ACC, C.bg, 0.15)]);
        ctx.strokeStyle = rgba(ACC, (1 - pu2) * 0.8); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(noc[0], noc[1], 10 + pu2 * 60, (10 + pu2 * 60) * 0.5, 0, 0, 6.283); ctx.stroke();
        if (t - s.alert.t > 5200) s.alert = { t: t, k: (Math.random() * s.racks.length) | 0 };
        if (t - s.alert.t < 1600) { var r2 = s.racks[s.alert.k], ap = P(r2.x + 0.4, r2.y + 0.3, 2.2), pa = (t - s.alert.t) / 1600; ctx.strokeStyle = rgba(pa < 0.6 ? C.sig : C.ok, 1 - pa * 0.6); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(ap[0], ap[1], 6 + pa * 6, 0, 6.283); ctx.stroke(); }
      }
    }
  };

  /* ---------- IT products: a cluster that keeps workloads running when a node fails ---------- */
  S.cluster = {
    resize: function (s) {
      var w = s.w, h = s.h, compact = s.el.getAttribute('data-mode') === 'card';
      var n = compact ? (w < 520 ? 3 : 4) : w < 520 ? 3 : w < 900 ? 4 : 6, gap = Math.max(10, w * 0.016), mx = compact ? 18 : Math.max(16, w * 0.04);
      var hw = (w - mx * 2 - gap * (n - 1)) / n, top = h * (compact ? 0.12 : 0.16), hh = h * (compact ? 0.58 : 0.56);
      s.cols = hw > 150 ? 4 : 3; s.rows = 3;
      var old = s.H;
      s.H = Array.from({ length: n }, function (_, i) { return { x: mx + i * (hw + gap), y: top, w: hw, h: hh, st: 'up', t: 0 }; });
      s.sy = top + hh + h * 0.05; s.sh = Math.min(h * 0.12, 40);
      var types = ['virt', 'vdi', 'mail', 'link'], r = seeded(11), W2 = [];
      s.H.forEach(function (hs, i) { for (var k = 0; k < s.cols * s.rows; k++) if (r() < 0.62) W2.push({ h: i, k: k, ty: types[(r() * 4) | 0] }); });
      s.W = W2; s.mv = []; s.ev = { t: 1800, ph: 'idle', h: -1 }; s.compact = compact;
      s.chunks = []; for (var c = 0; c < n * 3; c++) { var a = c % n, b = (a + 1 + ((r() * (n - 1)) | 0)) % n; if (b === a) b = (a + 1) % n; s.chunks.push({ c: c, on: [a, b, (b + 1) % n === a ? (b + 2) % n : (b + 1) % n] }); }
      s.msgs = (s.el.getAttribute('data-msgs') || '').split('|'); s.stEl = s.el.parentNode.querySelector('.cl-st');
      if (!s.bound) { s.bound = true; s.el.addEventListener('click', function (e) { var rc = s.el.getBoundingClientRect(), x = e.clientX - rc.left, y = e.clientY - rc.top; s.H.forEach(function (hs, i) { if (x > hs.x && x < hs.x + hs.w && y > hs.y && y < hs.y + hs.h && s.ev.ph === 'idle') { s.ev = { t: s.now || 0, ph: 'maint', h: i }; s.drain(i, true); } }); }); }
      s.drain = function (hi, live) {
        var free = []; s.H.forEach(function (hs, i) { if (i === hi || hs.st !== 'up') return; for (var k = 0; k < s.cols * s.rows; k++) if (!s.W.some(function (q) { return q.h === i && q.k === k; })) free.push([i, k]); });
        free.sort(function () { return Math.random() - 0.5; });
        s.W.filter(function (q) { return q.h === hi; }).forEach(function (q, j) { var f = free[j]; if (!f) { q.wait = true; return; } s.mv.push({ q: q, fh: q.h, fk: q.k, th: f[0], tk: f[1], t0: (s.now || 0) + j * 90, live: live }); q.h = f[0]; q.k = f[1]; });
        s.H[hi].st = live ? 'maint' : 'down'; s.H[hi].t = s.now || 0;
      };
      s.slot = function (hi, k) { var hs = s.H[hi], pad = 10, cw = (hs.w - pad * 2) / s.cols, rh = (hs.h - 30 - pad) / s.rows, c = k % s.cols, rr = Math.floor(k / s.cols); return [hs.x + pad + c * cw + cw / 2, hs.y + 26 + rr * rh + rh / 2, Math.min(cw, rh) * 0.72]; };
      if (old) s.ev = { t: 1800, ph: 'idle', h: -1 };
    },
    frame: function (s, ctx, t, dt) {
      s.now = t; var i, ev = s.ev;
      var COL = { virt: C.cy, vdi: C.ac2, mail: C.warn, link: C.ok };
      function msg(k) { if (s.stEl && s.msgK !== k) { s.msgK = k; s.stEl.textContent = s.msgs[k] || ''; } }
      // event cycle: fail a node, restart its workloads elsewhere, recover, rebalance
      if (ev.ph === 'idle') { msg(0); if (t - ev.t > 4200 && !RM.matches) { var up = s.H.map(function (h, k) { return k; }); var hi = up[(Math.random() * up.length) | 0]; s.ev = ev = { t: t, ph: 'down', h: hi }; s.drain(hi, false); } }
      else if (ev.ph === 'down') { msg(t - ev.t < 1600 ? 1 : 2); if (t - ev.t > 4200) { s.H[ev.h].st = 'up'; s.W.forEach(function (q) { q.wait = false; }); s.ev = ev = { t: t, ph: 'back', h: ev.h }; } }
      else if (ev.ph === 'maint') { msg(5); if (t - ev.t > 4200) { s.H[ev.h].st = 'up'; s.W.forEach(function (q) { q.wait = false; }); s.ev = ev = { t: t, ph: 'back', h: ev.h }; } }
      else if (ev.ph === 'back') {
        msg(3);
        if (t - ev.t > 900 && !ev.reb) {
          ev.reb = true; var target = ev.h, cnt = 0;
          s.W.slice().sort(function () { return Math.random() - 0.5; }).forEach(function (q) { if (cnt >= Math.round(s.cols * s.rows * 0.5) || q.h === target) return; var used = s.W.filter(function (z) { return z.h === target; }).map(function (z) { return z.k; }); for (var k = 0; k < s.cols * s.rows; k++) if (used.indexOf(k) < 0) { s.mv.push({ q: q, fh: q.h, fk: q.k, th: target, tk: k, t0: t + cnt * 120, live: true }); q.h = target; q.k = k; cnt++; break; } });
        }
        if (t - ev.t > 2600) msg(4);
        if (t - ev.t > 4200) s.ev = ev = { t: t, ph: 'idle', h: -1 };
      }
      ctx.clearRect(0, 0, s.w, s.h);
      // hosts
      s.H.forEach(function (hs, k) {
        var down = hs.st === 'down', mt = hs.st === 'maint', ec = down ? C.sig : mt ? C.warn : C.line2;
        ctx.fillStyle = rgba(C.dark ? C.bg2 : C.bg, 0.92); ctx.strokeStyle = rgba(ec, down || mt ? 0.9 : 1); ctx.lineWidth = down || mt ? 1.6 : 1;
        ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(hs.x, hs.y, hs.w, hs.h, 12); else ctx.rect(hs.x, hs.y, hs.w, hs.h); ctx.fill(); ctx.stroke();
        if (s.inside && s.px > hs.x && s.px < hs.x + hs.w && s.py > hs.y && s.py < hs.y + hs.h && !s.compact) { ctx.strokeStyle = rgba(C.cy, 0.8); ctx.stroke(); }
        // header strip with status light and vents
        ctx.fillStyle = rgba(C.ink3, 0.18); ctx.fillRect(hs.x + 10, hs.y + 12, hs.w * 0.4, 3); ctx.fillRect(hs.x + 10, hs.y + 17, hs.w * 0.25, 3);
        var blink = down ? (Math.sin(t * 0.02) > 0 ? 1 : 0.3) : 1; ctx.fillStyle = rgba(down ? C.sig : mt ? C.warn : C.ok, blink); ctx.beginPath(); ctx.arc(hs.x + hs.w - 14, hs.y + 15, 4, 0, 6.283); ctx.fill();
        // empty slots
        for (var q = 0; q < s.cols * s.rows; q++) { var sp = s.slot(k, q); ctx.strokeStyle = rgba(C.line2, 0.6); ctx.lineWidth = 1; ctx.setLineDash([2, 3]); ctx.strokeRect(sp[0] - sp[2] / 2, sp[1] - sp[2] / 2, sp[2], sp[2]); ctx.setLineDash([]); }
        if (down) { ctx.fillStyle = rgba(C.sig, 0.06); ctx.fillRect(hs.x + 1, hs.y + 1, hs.w - 2, hs.h - 2); }
      });
      // workloads (moving ones are drawn along a curve)
      var moving = {};
      for (i = s.mv.length - 1; i >= 0; i--) { var m = s.mv[i], u = (t - m.t0) / 900; if (u >= 1) { s.mv.splice(i, 1); continue; } moving[s.W.indexOf(m.q)] = m; }
      s.W.forEach(function (q, j) {
        if (q.gone || q.wait) return;
        var m = moving[j], p, sz, col = COL[q.ty];
        if (m) {
          var u = clamp((t - m.t0) / 900, 0, 1), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2, a = s.slot(m.fh, m.fk), b = s.slot(m.th, m.tk), mxp = (a[0] + b[0]) / 2, myp = Math.min(a[1], b[1]) - s.h * 0.18;
          p = [(1 - e) * (1 - e) * a[0] + 2 * (1 - e) * e * mxp + e * e * b[0], (1 - e) * (1 - e) * a[1] + 2 * (1 - e) * e * myp + e * e * b[1]]; sz = b[2];
          if (m.live) { ctx.strokeStyle = rgba(col, 0.35); ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(mxp, myp, p[0], p[1]); ctx.stroke(); ctx.setLineDash([]); }
          if (u < 0) p = a;
        } else { var sl = s.slot(q.h, q.k); p = [sl[0], sl[1]]; sz = sl[2]; }
        var act = (Math.sin(t * 0.003 + j) + 1) / 2;
        ctx.fillStyle = rgba(col, 0.2 + act * 0.1); ctx.strokeStyle = rgba(col, 0.95); ctx.lineWidth = 1.3;
        ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(p[0] - sz / 2, p[1] - sz / 2, sz, sz, 4); else ctx.rect(p[0] - sz / 2, p[1] - sz / 2, sz, sz); ctx.fill(); ctx.stroke();
        ctx.fillStyle = rgba(col, 0.9); ctx.fillRect(p[0] - sz * 0.25, p[1] + sz * 0.12, sz * 0.5 * (0.3 + act * 0.7), 2);
      });
      // distributed storage: each data block lives on three nodes; lost copies are rebuilt elsewhere
      var sy = s.sy, sh = s.sh;
      ctx.fillStyle = rgba(C.ink3, 0.12); ctx.strokeStyle = rgba(C.line2, 0.8); ctx.lineWidth = 1;
      s.H.forEach(function (hs) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(hs.x, sy, hs.w, sh, 8); else ctx.rect(hs.x, sy, hs.w, sh); ctx.fill(); ctx.stroke(); });
      var per = {};
      s.chunks.forEach(function (c, ci) {
        c.on.forEach(function (hi, ri) {
          var hs = s.H[hi], idx = per[hi] = (per[hi] || 0) + 1, cs = Math.min(sh * 0.5, hs.w / 12), x = hs.x + 8 + (idx - 1) * (cs + 4), y = sy + sh / 2 - cs / 2;
          if (x + cs > hs.x + hs.w - 6) return;
          var lost = hs.st === 'down';
          ctx.fillStyle = rgba(lost ? C.ink3 : [C.cy, C.ac2, C.ok][ci % 3], lost ? 0.25 : 0.85); ctx.fillRect(x, y, cs, cs);
        });
      });
      if (ev.ph === 'down' && t - ev.t > 1200 && t - ev.t < 3600) {
        var fh = s.H[ev.h], k2 = (ev.h + 1) % s.H.length, th = s.H[k2], pu = ((t - ev.t - 1200) % 800) / 800;
        ctx.strokeStyle = rgba(C.cy, 0.7); ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(th.x + th.w * 0.3, sy + sh); ctx.quadraticCurveTo((th.x + fh.x) / 2 + th.w / 2, sy + sh + 26, th.x + th.w * 0.7 + (k2 > ev.h ? 0 : 0), sy + sh); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = rgba(C.cy, 1 - pu); ctx.beginPath(); ctx.arc(th.x + th.w * 0.5, sy + sh + 14 * (1 - pu), 3, 0, 6.283); ctx.fill();
      }
      // requests from users arrive at running workloads
      if (!s.compact) {
        s.req = s.req || [];
        if (Math.random() < dt / 160) { var q2 = s.W[(Math.random() * s.W.length) | 0]; if (q2 && !q2.gone && s.H[q2.h].st === 'up') s.req.push({ q: q2, t: t }); }
        for (i = s.req.length - 1; i >= 0; i--) { var r = s.req[i], uu = (t - r.t) / 700; if (uu > 1) { s.req.splice(i, 1); continue; } var sl2 = s.slot(r.q.h, r.q.k); ctx.fillStyle = rgba(COL[r.q.ty], 1 - uu * 0.3); ctx.beginPath(); ctx.arc(sl2[0], s.H[0].y - 30 + (sl2[1] - s.H[0].y + 30) * uu, 2.2, 0, 6.283); ctx.fill(); }
      }
    }
  };

  /* ---------- runtime ---------- */
  function make(el) {
    var kind = el.getAttribute('data-scene'), impl = S[kind]; if (!impl || el.__scene) return null;
    var c = D.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); el.appendChild(c);
    var s = { el: el, c: c, ctx: c.getContext('2d'), impl: impl, w: 0, h: 0, dpr: 1, mx: 0.5, my: 0.5, tmx: 0.5, tmy: 0.5, hov: 0, th: 0, vis: false, inside: false, px: -999, py: -999, t0: performance.now() };
    var host = el.closest('[data-scene-host]') || el;
    function pm(e) { var r = el.getBoundingClientRect(); s.px = e.clientX - r.left; s.py = e.clientY - r.top; s.inside = s.px >= 0 && s.py >= 0 && s.px <= r.width && s.py <= r.height; s.tmx = clamp(s.px / r.width, 0, 1); s.tmy = clamp(s.py / r.height, 0, 1); s.th = 1; }
    function pl() { s.inside = false; s.tmx = 0.5; s.tmy = 0.5; s.th = 0; }
    host.addEventListener('pointermove', pm, { passive: true }); host.addEventListener('pointerleave', pl);
    s.resize = function () {
      var r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return;
      var dpr = el.hasAttribute('data-lo') ? 1 : Math.min(W.devicePixelRatio || 1, el.hasAttribute('data-hi') ? 2 : 1.5);
      s.w = r.width; s.h = r.height; s.dpr = dpr; c.width = Math.round(s.w * dpr); c.height = Math.round(s.h * dpr);
      s.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      impl.resize(s); s.ready = true; draw(s, RM.matches ? 9000 : performance.now() - s.t0, 16);
    };
    s.ro = 'ResizeObserver' in W ? new ResizeObserver(function () { s.resize(); }) : null;
    if (s.ro) s.ro.observe(el); else W.addEventListener('resize', s.resize);
    el.__scene = s; list.push(s);
    if (io) io.observe(el); else s.vis = true;
    s.resize();
    return s;
  }
  function draw(s, t, dt) {
    if (!s.ready) return;
    s.mx += (s.tmx - s.mx) * 0.06; s.my += (s.tmy - s.my) * 0.06; s.hov += (s.th - s.hov) * 0.08;
    s.ctx.save(); try { s.impl.frame(s, s.ctx, t, dt); } catch (e) { /* a single scene must not stop the others */ } s.ctx.restore();
  }
  // phones and small CPUs draw every other frame (about 30 per second)
  // all scenes run at 60% speed; slow layers draw every few frames
  var SPEED = 0.6, fc = 0;
  var SLOW = (W.matchMedia && W.matchMedia('(pointer: coarse)').matches) || (W.navigator.hardwareConcurrency || 8) <= 4, odd = false;
  function loop(now) {
    raf = 0; var any = false;
    odd = !odd;
    if (SLOW && odd) { for (var j = 0; j < list.length; j++) if (list[j].vis && !D.hidden) { any = true; break; } if (any && !RM.matches) raf = W.requestAnimationFrame(loop); return; }
    var dt = Math.min(64, now - (last || now)); last = now; fc++;
    for (var i = 0; i < list.length; i++) {
      var s = list[i]; if (!s.vis || D.hidden) continue; any = true;
      var ev = s.impl.every || 1; s.acc = (s.acc || 0) + dt;
      if (fc % ev) continue;
      draw(s, (now - s.t0) * SPEED, s.acc * SPEED); s.acc = 0;
    }
    if (any && !RM.matches) raf = W.requestAnimationFrame(loop);
  }
  function kick() { if (!raf && !RM.matches) { last = 0; raf = W.requestAnimationFrame(loop); } }
  function refresh() { colors(); list.forEach(function (s) { if (s.ready) s.resize(); }); }

  W.VKScenes = {
    mount: function (root) {
      colors();
      if (!io && 'IntersectionObserver' in W) io = new W.IntersectionObserver(function (es) { es.forEach(function (e) { var s = e.target.__scene; if (s) s.vis = e.isIntersecting; }); kick(); }, { rootMargin: '80px' });
      if (!mo) { mo = new MutationObserver(refresh); mo.observe(R, { attributes: true, attributeFilter: ['data-eff'] }); DARKQ.addEventListener && DARKQ.addEventListener('change', refresh); }
      Array.prototype.forEach.call((root || D).querySelectorAll('[data-scene]'), make);
      kick();
    },
    paint: function (el) { var s = el && el.__scene; if (s && s.ready) draw(s, performance.now() - s.t0, 16); },
    destroy: function () {
      list.forEach(function (s) { if (io) io.unobserve(s.el); if (s.ro) s.ro.disconnect(); s.el.__scene = null; if (s.c && s.c.parentNode) s.c.parentNode.removeChild(s.c); });
      list = []; if (raf) { W.cancelAnimationFrame(raf); raf = 0; }
    }
  };
  D.addEventListener('visibilitychange', function () { if (!D.hidden) kick(); });
})();
