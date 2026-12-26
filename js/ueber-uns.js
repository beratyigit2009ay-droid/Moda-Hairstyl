/* Seite "Über uns": zeichnet die Haare. Alles rein dekorativ (aria-hidden), der Text steht im HTML.
   Beim Scrollen werden nur Ebenen verschoben, nichts neu gemalt: bleibt auch auf schwachen Geräten flüssig. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var top = document.getElementById('ug-top'), hist = document.getElementById('ug-hist'), zopf = document.getElementById('ug-zopf');
  if (!top || !hist || !zopf) return;
  var gsap = window.gsap, ST = window.ScrollTrigger;
  var ruhig = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var bewegt = !!(gsap && ST) && !ruhig;
  var nodes = [].slice.call(hist.querySelectorAll('.ug-ch__node'));
  var chs = [].slice.call(hist.querySelectorAll('.ug-ch'));
  function weich(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
  function linie(fn, a, b, step) {
    var d = '';
    for (var y = a; ; y = Math.min(b, y + step)) { d += (d ? 'L' : 'M') + fn(y).toFixed(1) + ' ' + y.toFixed(1); if (y >= b) break; }
    return d;
  }
  function pfad(svg, d, cls, w, o) {
    var p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d);
    if (cls) p.setAttribute('class', cls);
    if (w) p.setAttribute('stroke-width', w);
    if (o) p.setAttribute('stroke-opacity', o);
    svg.appendChild(p);
    return p;
  }
  function leeren(svg, w, h) { svg.textContent = ''; svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h); svg.setAttribute('preserveAspectRatio', 'none'); }

  /* ---------- Einstieg: eine Haarsträhne; das rote Haar löst sich und läuft in die Geschichte ---------- */
  var gold = top.querySelector('.ug-hair--gold'), rot = top.querySelector('.ug-hair--red');
  var schonDa = false;
  function malEinstieg(xAus) {
    var W = top.clientWidth, H = top.clientHeight, schmal = W <= 760, N = schmal ? 20 : 34;
    leeren(gold, W, H); leeren(rot, W, H);
    var mitte = function (y) { return W * ((schmal ? 0.74 : 0.77) + 0.055 * Math.sin(y / H * 4.2 + 0.5)); };
    var breit = W * (schmal ? 0.62 : 0.36);
    var haar = function (t) {
      return function (y) {
        var p = y / H;
        return mitte(y) + (t - 0.5) * breit * Math.cos(p * 4.1 - 0.55 + (t - 0.5) * 0.9) + 7 * Math.sin(p * 9 + t * 21);
      };
    };
    var alle = [];
    for (var i = 0; i < N; i++) {
      var t = i / (N - 1);
      alle.push(pfad(gold, linie(haar(t), -10, H + 10, 14), '', (0.8 + 0.8 * Math.abs(Math.sin(i * 2.4))).toFixed(2), ((schmal ? 0.2 : 0.34) + 0.4 * Math.abs(Math.sin(i * 1.7 + 1)) * (schmal ? 0.6 : 1)).toFixed(2)));
    }
    var eigen = haar(0.62);
    var textAb = Math.max(60, top.querySelector('.eyebrow').getBoundingClientRect().top - top.getBoundingClientRect().top - 16);
    var r = pfad(rot, linie(function (y) {
      if (schmal) { // Handy: über dem Text nach links, dann am Rand entlang nach unten, nie durch die Schrift
        var a = weich(y / textAb), b = weich((y / H - 0.88) / 0.12);
        return (eigen(y) * (1 - a) + 9 * a) * (1 - b) + xAus * b;
      }
      var k = weich((y / H - 0.5) / 0.5);
      return eigen(y) * (1 - k) + xAus * k;
    }, -10, H, 8));
    if (!bewegt || schonDa) { gold.classList.add('is-fertig'); return; }
    schonDa = true;
    alle.concat(r).forEach(function (p) { var l = p.getTotalLength() + 2; p.style.strokeDasharray = l; p.style.strokeDashoffset = l; });
    gsap.timeline({ onComplete: function () {
      alle.concat(r).forEach(function (p) { p.style.strokeDasharray = p.style.strokeDashoffset = ''; });
      gold.classList.add('is-fertig');
    } })
      .to(alle, { strokeDashoffset: 0, duration: 1.9, ease: 'power2.inOut', stagger: { each: 0.022, from: 'center' } }, 0.1)
      .to(r, { strokeDashoffset: 0, duration: 2.1, ease: 'power2.inOut' }, 0.5);
  }

  /* ---------- Geschichte: 1 Haar, dann 2, dann 3, dann viele; an jedem Kapitel treffen sie sich ---------- */
  var svgH = hist.querySelector('.ug-strands svg'), huelle = hist.querySelector('.ug-strands'), innen = hist.querySelector('.ug-strands__in'), tip = hist.querySelector('.ug-tip');
  var H = 0, X = 0, rotX = function () { return 0; }, ys = [];
  function malGeschichte() {
    var box = hist.getBoundingClientRect(), W = hist.clientWidth;
    H = hist.clientHeight;
    ys = nodes.map(function (n) { var r = n.getBoundingClientRect(); X = r.left + r.width / 2 - box.left; return r.top + r.height / 2 - box.top; });
    var A = W <= 760 ? 11 : Math.min(58, W * 0.04);
    var st = [0].concat(ys, H);
    // Welle von Punkt zu Punkt: m = halbe Schwünge pro Abschnitt
    var welle = function (ab, m, amp) {
      return function (y) {
        for (var s = 0; s < st.length - 2 && y > st[s + 1]; s++);
        var u = (y - st[s]) / (st[s + 1] - st[s]);
        return X + amp * Math.sin(Math.PI * m * (s + u)) * (s >= ab ? 1 : 0);
      };
    };
    rotX = welle(0, 1, A);
    leeren(svgH, W, H);
    [[1, 1, -A], [2, 2, A * 0.62], [3, 1, A * 0.5], [3, 1, -A * 0.5], [3, 2, -A * 0.62], [3, 3, A * 0.5]].forEach(function (s) {
      pfad(svgH, linie(welle(s[0], s[1], s[2]), st[s[0]], H, 8));
    });
    pfad(svgH, linie(rotX, 0, H, 8), 'rot');
    return X;
  }
  function bisHier(p) {
    var y = p * H;
    huelle.style.transform = 'translate3d(0,' + (y - H).toFixed(1) + 'px,0)';
    innen.style.transform = 'translate3d(0,' + (H - y).toFixed(1) + 'px,0)';
    tip.style.transform = 'translate3d(' + rotX(y).toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
    tip.style.opacity = p > 0.002 && p < 0.995 ? '1' : '0';
    chs.forEach(function (c, i) {
      var da = y >= ys[i] - 4;
      if (da && !c.classList.contains('is-da')) { c.classList.add('is-da'); zurueck(c); }
      else if (!da) c.classList.remove('is-da');
    });
  }
  /* Jahreszahl läuft einmal von heute zurück bis 2008 */
  function zurueck(c) {
    var el = c.querySelector('[data-jahr]');
    if (!el || el.getAttribute('data-lief')) return;
    el.setAttribute('data-lief', '1');
    var z = { j: new Date().getFullYear() }, ziel = +el.getAttribute('data-jahr');
    gsap.to(z, { j: ziel, duration: 1.9, ease: 'power3.out', onUpdate: function () { el.textContent = String(Math.round(z.j)); }, onComplete: function () { el.textContent = String(ziel); } });
  }

  /* ---------- Zopf: links lose Haare, rechts fest geflochten ---------- */
  var cv = zopf.querySelector('canvas'), zopfIn = zopf.querySelector('.ug-zopf__in');
  function malZopf() {
    var W = zopf.clientWidth, Hc = cv.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(Hc * dpr);
    var g = cv.getContext('2d');
    g.scale(dpr, dpr); g.lineCap = 'round'; g.lineJoin = 'round';
    var mitte = Hc / 2, A = Hc * 0.17, L = Hc * 1.15, J = W <= 760 ? 6 : 8, dick = Hc * 0.2, w0 = W * 0.08, w1 = W * 0.52;
    var om = 2 * Math.PI / L;
    var ph = function (k, x) { return om * x + k * 2 * Math.PI / 3; };
    // Höhe von Haar j im Strang k: lose Wellen gehen weich in den Zopf über
    var y = function (k, j, x) {
      var f = weich((x - w0) / (w1 - w0)), i = k * J + j, t = i / (3 * J - 1) - 0.5;
      var lose = mitte + t * Hc * 0.94 + 9 * Math.sin(x / W * 11 + i * 1.9) * (1 - f);
      var fest = mitte + A * Math.sin(ph(k, x)) + (j / (J - 1) - 0.5) * dick * (0.62 + 0.38 * Math.abs(Math.cos(ph(k, x))));
      return lose * (1 - f) + fest * f;
    };
    var farbe = ['#c9a052', '#b98d3f', '#d8b468'];
    var st = L / 26;
    for (var x = 0; x < W; x += st) {
      var fest = (x - w0) / (w1 - w0) > 0.8;
      var ord = [0, 1, 2].sort(function (a, b) { return Math.sin(2 * ph(a, x)) - Math.sin(2 * ph(b, x)); });
      ord.forEach(function (k) {
        var a = x - 0.6, b = Math.min(W, x + st + 0.6), n = 4, s, q;
        if (fest) { // vorne liegender Strang deckt den hinteren ab
          g.globalCompositeOperation = 'destination-out'; g.beginPath();
          for (s = 0; s <= n; s++) { q = a + (b - a) * s / n; g[s ? 'lineTo' : 'moveTo'](q, y(k, 0, q) - 2.5); }
          for (s = n; s >= 0; s--) { q = a + (b - a) * s / n; g.lineTo(q, y(k, J - 1, q) + 2.5); }
          g.closePath(); g.fill(); g.globalCompositeOperation = 'source-over';
        }
        for (var j = 0; j < J; j++) {
          var rotes = k === 1 && j === (J >> 1);
          g.strokeStyle = rotes ? '#d90f1c' : farbe[(j + k) % 3]; g.lineWidth = rotes ? 2.2 : 1.35;
          g.beginPath();
          for (s = 0; s <= n; s++) { q = a + (b - a) * s / n; g[s ? 'lineTo' : 'moveTo'](q, y(k, j, q)); }
          g.stroke();
        }
      });
    }
  }
  function zopfBis(p) {
    var x = (100 - p * 100).toFixed(2);
    zopf.style.transform = 'translate3d(-' + x + '%,0,0)';
    zopfIn.style.transform = 'translate3d(' + x + '%,0,0)';
  }

  /* ---------- Ablauf ---------- */
  var breiteAlt = 0;
  function malen() { malEinstieg(malGeschichte()); malZopf(); breiteAlt = window.innerWidth; }
  function start() {
    malen();
    if (bewegt) {
      gsap.registerPlugin(ST);
      ST.create({ trigger: hist, start: 'top 62%', end: 'bottom 62%', onUpdate: function (s) { bisHier(s.progress); }, onRefresh: function (s) { bisHier(s.progress); } });
      ST.create({ trigger: zopf, start: 'top 92%', end: 'top 34%', onUpdate: function (s) { zopfBis(s.progress); }, onRefresh: function (s) { zopfBis(s.progress); } });
      ST.addEventListener('refreshInit', function () { if (window.innerWidth !== breiteAlt || hist.clientHeight !== H) malen(); });
      ST.refresh();
    } else {
      chs.forEach(function (c) { c.classList.add('is-da'); });
      var warte;
      window.addEventListener('resize', function () { clearTimeout(warte); warte = setTimeout(function () { if (window.innerWidth !== breiteAlt || hist.clientHeight !== H) malen(); }, 200); });
    }
  }
  var schrift = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  Promise.race([schrift, new Promise(function (r) { setTimeout(r, 1500); })]).then(start);
})();
