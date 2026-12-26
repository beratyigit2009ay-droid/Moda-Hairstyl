/* Kamerafahrt auf "Über uns": durch die Null von 2008, vorbei an der Logo-Münze, bis das ganze Team nebeneinander steht.
   Nur transform und opacity, keine fremde Bibliothek außer GSAP. */
(function () {
  'use strict';
  var kf = document.getElementById('kf'), gsap = window.gsap, ST = window.ScrollTrigger;
  if (!kf || !gsap || !ST || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gsap.registerPlugin(ST);
  var buehne = kf.querySelector('.kf-buehne'), zahl = kf.querySelector('.kf-zahl'), muenze = kf.querySelector('.kf-muenze'), staub = kf.querySelector('.kf-staub');
  var fotos = [].slice.call(kf.querySelectorAll('.kf-foto')), texte = [].slice.call(kf.querySelectorAll('.kf-text')), balken = kf.querySelector('.kf-leiste b');
  var i, el;
  for (i = 13; i >= -1; i--) { el = document.createElement('span'); el.textContent = '2008'; el.className = i === 0 ? 'vorn' : i < 0 ? 'vorn vorn2' : ''; el.dataset.t = i; if (i > 0) el.style.color = 'rgb(' + [186 - i * 10.4, 137 - i * 8, 54 - i * 3.4].map(Math.round).join(',') + ')'; zahl.appendChild(el); }
  for (i = 0; i < 11; i++) { el = document.createElement('div'); el.className = 'kante'; el.style.transform = 'translateZ(' + (i - 5) * 1.6 + 'px)'; muenze.appendChild(el); }
  [0, 180].forEach(function (g) { var f = document.createElement('div'); f.style.transform = 'rotateY(' + g + 'deg) translateZ(9px)'; f.className = 'seite'; f.innerHTML = '<img src="logo/moda-badge-2008.webp" alt="">'; muenze.appendChild(f); f = document.createElement('div'); f.className = 'schein'; f.style.transform = 'rotateY(' + g + 'deg) translateZ(9.6px)'; muenze.appendChild(f); });
  var seiten = muenze.querySelectorAll('.seite'), scheine = muenze.querySelectorAll('.schein');
  kf.classList.add('laeuft');

  var W, H, schmal, hochkant, tl, null0 = 0, F, maus = [0, 0], mausZ = [0, 0], tempo = 0, letzterP = 0, zustand = { zx: 0, zz: 0, zr: 0, zo: 1, mz: 0, mo: 0, mr: 0, mx: 0, my: 0 };
  function bauen() {
    if (tl) { if (tl.scrollTrigger) tl.scrollTrigger.kill(); tl.kill(); }
    W = buehne.clientWidth; H = buehne.clientHeight; schmal = W <= 760; hochkant = schmal || H > W * 1.05;   // Handy und aufrechtes Tablet: Fotos einzeln groß, am Ende zwei Reihen
    var kopf = 84, unten = schmal ? 84 : 58;
    // Platz für den längsten Text messen, der Rest gehört dem Bild
    var hoch = Math.max.apply(null, texte.map(function (t) { return t.offsetHeight; }));
    var oben = Math.max(H * (schmal ? 0.36 : 0.5), Math.min(H * (schmal ? 0.5 : 0.62), H - unten - hoch));
    var frei = oben - kopf - (schmal ? 20 : 34), mitte = kopf + (schmal ? 10 : 14) + frei / 2;
    buehne.style.setProperty('--mitte', mitte + 'px'); buehne.style.setProperty('--textoben', oben + 'px');
    var zs = Math.min(W * (schmal ? 0.385 : 0.30), frei * 1.12), mg = Math.min(frei * 0.98, schmal ? 250 : 430);
    F = hochkant ? Math.min(W * 0.46, frei / 1.27) : Math.min(W * 0.158, frei / 1.3);
    buehne.style.setProperty('--zahl', zs + 'px'); buehne.style.setProperty('--muenze', mg + 'px'); buehne.style.setProperty('--foto', F + 'px');
    [].forEach.call(zahl.children, function (s) { var t = +s.dataset.t; s.style.transform = 'translate(-50%,' + (t > 0 ? -53.5 : -52.19) + '%) translateZ(' + (t < 0 ? 0.6 : -t * zs * 0.0195).toFixed(1) + 'px)' + (t > 0 ? '' : ' scale(.625)'); });
    // Mitte der ersten Null suchen, dort fliegt die Kamera hindurch
    var v = zahl.querySelector('.vorn'), r = document.createRange(); r.setStart(v.firstChild, 1); r.setEnd(v.firstChild, 2);
    var halt = zahl.style.transform; zahl.style.transform = 'none'; var a = r.getBoundingClientRect(), b = zahl.getBoundingClientRect(); zahl.style.transform = halt;
    null0 = a.left + a.width / 2 - b.left;
    gsap.set(muenze, { xPercent: -50, yPercent: -50 }); gsap.set(fotos, { xPercent: -50, yPercent: -50 });

    // Aufstellung: Bogen, danach nahtlos nebeneinander (am Handy zwei Reihen)
    var R = hochkant ? F * 1.55 : F * 2.1, sp = hochkant ? 3 : 6, z6 = hochkant ? Math.min(W * 0.94 / 3, frei / 2.5) : Math.min((W - 2 * 40) / 6, frei / 1.25), sk = z6 / F;
    var weit = (W - 110 - F) / 5, tiefe = [-70, 20, -40, 30, -60, 10], hoehe = [10, -14, 8, -10, 14, -8];
    var bogen = function (k, dreh) {
      if (!hochkant) { var m = k - 2.5; return { x: m * weit + dreh, y: hoehe[k], z: tiefe[k] - m * m * 9, rotationY: -m * 7, o: 1 }; }
      var g = ((k - 2.5) * 60 + dreh) * Math.PI / 180; return { x: Math.sin(g) * F * 1.55, y: 0, z: (Math.cos(g) - 1) * F * 1.55, rotationY: 0, o: Math.max(0, Math.cos(g) * 1.25) };
    };
    tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: kf, start: 'top top', end: 'bottom bottom', scrub: 0.6, onUpdate: function (s) { tempo = s.progress - letzterP; letzterP = s.progress; balken.style.transform = 'scaleX(' + s.progress.toFixed(4) + ')'; } } });
    var zeig = function (n, von, bis) { tl.fromTo(texte[n], { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: 2.4, ease: 'power2.out' }, von); if (bis) tl.to(texte[n], { opacity: 0, y: -26, duration: 2, ease: 'power1.in' }, bis); };
    gsap.set(texte[0], { opacity: 1, y: 0 });
    tl.to(texte[0], { opacity: 0, y: -26, duration: 2, ease: 'power1.in' }, 5);
    Object.assign(zustand, { zx: 0, zz: 0, zr: 0, zo: 1, mz: -5200, mo: 0, mr: -540, mx: 0, my: 0 });
    tl.fromTo(zustand, { zr: -20 }, { zr: 18, duration: 19 }, 0);
    zeig(1, 7.4, 18);
    tl.to(zustand, { zx: -null0, duration: 7, ease: 'power2.inOut' }, 17).to(zustand, { zr: 0, duration: 5, ease: 'power1.inOut' }, 19);
    tl.to(zustand, { zz: 1240, duration: 11, ease: 'power3.in' }, 18.5).to(zustand, { zo: 0, duration: 1.8 }, 28);
    tl.to(zustand, { mo: 1, duration: 4 }, 22).to(zustand, { mz: 0, duration: 14, ease: 'power2.out' }, 22).to(zustand, { mr: -12, duration: 15, ease: 'power2.out' }, 22);
    zeig(2, 30, 46);
    tl.to(zustand, { mr: 14, duration: 10 }, 37).to(zustand, { mz: 1150, mx: -W * 0.5, mr: 80, duration: 7, ease: 'power2.in' }, 47).to(zustand, { mo: 0, duration: 1.6 }, 52.4);
    fotos.forEach(function (f, k) {
      var z = bogen(k, hochkant ? 150 : 0), start = 49 + k * (hochkant ? 0.4 : 1.4), e = bogen(k, hochkant ? -90 : -16);
      tl.fromTo(f, { x: (k % 2 ? 1 : -1) * W * (0.5 + 0.12 * k), y: (k % 3 - 1) * H * 0.35, z: -5200, rotationY: (k % 2 ? -50 : 50), rotationX: 14, scale: 1, autoAlpha: 0 }, { x: z.x, y: z.y, z: z.z, rotationY: z.rotationY, rotationX: 0, duration: 9.5, ease: 'power3.out' }, start);
      tl.to(f, { autoAlpha: z.o, duration: 2.4 }, start);
      var fahrt = { t: hochkant ? 150 : 0 }, ziel = hochkant ? -150 : 34;
      if (!hochkant) tl.to(fahrt, { t: -34, duration: 8, ease: 'sine.inOut', onUpdate: function () { var q = bogen(k, fahrt.t); if (tl.time() > 64 && tl.time() < 81.05) gsap.set(f, { x: q.x, y: q.y, z: q.z, rotationY: q.rotationY }); } }, 64);
      tl.to(fahrt, { t: ziel, duration: hochkant ? 20.5 : 8.5, ease: 'sine.inOut', onUpdate: function () { var q = bogen(k, fahrt.t); if (tl.time() > (hochkant ? 60.5 : 64) && tl.time() < 81.05) gsap.set(f, { x: q.x, y: q.y, z: q.z, rotationY: q.rotationY, autoAlpha: q.o }); } }, hochkant ? 60.4 : 72.3);
      e = bogen(k, ziel);
      var zx = hochkant ? (k % 3 - 1) * z6 : (k - 2.5) * z6, zy = hochkant ? (k < 3 ? -0.5 : 0.5) * z6 * 1.25 : 0;
      tl.fromTo(f, { x: e.x, y: e.y, z: e.z, rotationY: e.rotationY, scale: 1, autoAlpha: e.o }, { x: zx, y: zy, z: 0, rotationY: 0, scale: sk * 1.003, autoAlpha: 1, duration: 8, ease: 'power2.inOut', immediateRender: false }, 81.2);
    });
    zeig(3, 55, 67.5); zeig(4, 69, 81); zeig(5, 84.5);
    tl.to({}, { duration: 6 }, 94);
  }

  var g = staub.getContext('2d'), punkte = [], d = Math.min(1.5, window.devicePixelRatio || 1);
  for (i = 0; i < (window.innerWidth <= 760 ? 46 : 95); i++) punkte.push([Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random(), 0.5 + Math.random()]);
  function malStaub(dt) {
    var sch = 0.018 * dt + Math.max(-0.05, Math.min(0.05, tempo * 3.2)); tempo *= 0.86;
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); g.lineCap = 'round';
    punkte.forEach(function (p) {
      var alt = p[2]; p[2] -= sch * p[3]; if (p[2] < 0.04) { p[2] = 1; alt = 1; } if (p[2] > 1) { p[2] = 0.05; alt = 0.05; }
      var x = W / 2 + p[0] * W * 0.5 / p[2], y = H * 0.4 + p[1] * H * 0.5 / p[2], x2 = W / 2 + p[0] * W * 0.5 / alt, y2 = H * 0.4 + p[1] * H * 0.5 / alt;
      if (x < -50 || x > W + 50 || y < -50 || y > H + 50) return;
      g.globalAlpha = Math.min(0.75, (1 - p[2]) * 0.9); g.strokeStyle = '#ecd391'; g.lineWidth = Math.min(3.2, 0.7 / p[2] * p[3] * 0.6); g.beginPath(); g.moveTo(x2, y2); g.lineTo(x + 0.1, y + 0.1); g.stroke();
    });
  }
  function takt(z, ms) {
    if (!da) return; var dt = Math.min(0.05, ms / 1000);
    mausZ[0] += (maus[0] - mausZ[0]) * Math.min(1, dt * 4); mausZ[1] += (maus[1] - mausZ[1]) * Math.min(1, dt * 4);
    var q = zustand, wieg = Math.sin(z * 0.6) * 2.2;
    zahl.style.opacity = q.zo > 0.995 ? '' : Math.max(0.001, q.zo);   // nie ganz verstecken: Chrome malt die großen Ebenen sonst beim Zurückscrollen nur halb
    var naehe = Math.max(0, 1 - q.zz / 500);
    zahl.style.transform = 'translate3d(' + q.zx.toFixed(1) * 1 + 'px,0,' + q.zz.toFixed(1) + 'px) rotateX(' + (-mausZ[1] * 7 * naehe).toFixed(2) + 'deg) rotateY(' + (q.zr + (wieg + mausZ[0] * 10) * naehe).toFixed(2) + 'deg)';
    if (q.zo > 0.01) glanz.style.opacity = (0.5 - 0.5 * Math.cos((q.zr + mausZ[0] * 14 + wieg * 2 + 24) * 0.075)).toFixed(3);
    muenze.style.opacity = q.mo > 0.995 ? '' : q.mo; muenze.style.visibility = q.mo > 0.01 ? 'visible' : 'hidden';
    gsap.set(muenze, { x: q.mx, y: q.my, z: q.mz, rotationY: q.mr + mausZ[0] * 14 + wieg, rotationX: -mausZ[1] * 9 });
    var vorn = Math.cos((q.mr + mausZ[0] * 14 + wieg) * Math.PI / 180) > 0 ? 0 : 1;
    if (vorn !== seite) { seite = vorn; for (var n = 0; n < 2; n++) seiten[n].style.visibility = scheine[n].style.visibility = n === vorn ? '' : 'hidden'; }
    if (q.mo > 0.01) { var sch = Math.round(50 - (q.mr + mausZ[0] * 14 + wieg * 3) * 2.4) + '%'; if (sch !== scheinAlt) { scheinAlt = sch; scheine[0].style.setProperty('--schein', sch); scheine[1].style.setProperty('--schein', sch); } }
    // ganz nah sieht man die hinteren Kanten nicht mehr, also auch nicht malen
    var nah = q.zz > 380; if (nah !== nahAlt) { nahAlt = nah; [].forEach.call(zahl.children, function (e) { if (+e.dataset.t > 4) e.style.visibility = nah ? 'hidden' : ''; }); }
    // was näher ist, liegt vorn: erst die Zahl vor der Münze, später die Münze vor den Fotos
    muenze.style.zIndex = q.mz > 60 ? 9000 : 1; zahl.style.zIndex = 2;
    fotos.forEach(function (f) { var n = 6000 + Math.round(gsap.getProperty(f, 'z')); if (f._z !== n) { f._z = n; f.style.zIndex = n; } });
    malStaub(dt);
  }
  var da = true, breite = 0, seite = -1, scheinAlt = '', nahAlt = false, glanz = zahl.querySelector('.vorn2');
  if ('IntersectionObserver' in window) new IntersectionObserver(function (l) { da = l[l.length - 1].isIntersecting; }).observe(kf);
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) window.addEventListener('pointermove', function (e) { maus = [e.clientX / window.innerWidth * 2 - 1, e.clientY / window.innerHeight * 2 - 1]; }, { passive: true });
  function neu() { bauen(); staub.width = Math.round(W * d); staub.height = Math.round(H * d); breite = window.innerWidth; ST.refresh(); }
  (document.fonts && document.fonts.ready ? Promise.race([document.fonts.load('700 100px "Playfair Display"').then(function () { return document.fonts.ready; }), new Promise(function (r) { setTimeout(r, 1500); })]) : Promise.resolve()).then(function () {
    neu(); gsap.ticker.add(takt);
    var warte; window.addEventListener('resize', function () { clearTimeout(warte); warte = setTimeout(function () { if (window.innerWidth !== breite || Math.abs(buehne.clientHeight - H) > 120) neu(); }, 200); });
  });
})();
