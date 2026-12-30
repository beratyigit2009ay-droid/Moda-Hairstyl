/* Fliegende Friseur-Objekte als SVG: Schere, Kamm, Rasiermesser, Föhn, Rundbürste, Barber-Säule,
   die Waben-Lichtdecke aus dem Salon und funkelnde Lichtpunkte.
   Sie drehen sich langsam, schweben, bewegen sich beim Scrollen unterschiedlich schnell (Tiefe)
   und folgen am Computer leicht der Maus. Rein dekorativ (aria-hidden). */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Zeichnungen (viewBox 0 0 100 100) ---------- */
  function hexPath(cx, cy, r) {
    var d = '';
    for (var i = 0; i < 6; i++) {
      var a = Math.PI / 3 * i;
      d += (i ? 'L' : 'M') + (cx + r * Math.cos(a)).toFixed(1) + ' ' + (cy + r * Math.sin(a)).toFixed(1);
    }
    return d + 'Z';
  }
  var teeth = '';
  for (var x = 13, k = 0; x <= 87; x += 6, k++) teeth += 'M' + x + ' 48v' + (k % 2 ? 20 : 27);
  var bristles = '';
  for (var y = 16; y <= 56; y += 6) bristles += 'M33 ' + y + 'H40M60 ' + y + 'H67';
  var hexes = '';
  [[29, 40], [50, 27.9], [50, 52.1], [71, 40]].forEach(function (c) { hexes += hexPath(c[0], c[1], 13.5) + hexPath(c[0], c[1], 10.5); });

  var SYMBOLS = {
    schere: '<circle cx="32" cy="79" r="11"/><circle cx="68" cy="79" r="11"/><path d="M40 70L72 7L57 45Z"/><path d="M60 70L28 7L43 45Z"/><circle cx="50" cy="49" r="2.6" fill="currentColor" stroke="none"/>',
    kamm: '<path d="M12 36h76a4 4 0 0 1 4 4v8H8v-8a4 4 0 0 1 4-4z"/><path d="' + teeth + '"/>',
    messer: '<path d="M10 44H66Q78 44 80 52L78 56H18Q10 56 10 48Z"/><path d="M66 46Q86 40 94 70Q88 75 83 70Q78 53 66 52"/><circle cx="68" cy="49" r="2.4" fill="currentColor" stroke="none"/>',
    foehn: '<circle cx="38" cy="38" r="22"/><circle cx="38" cy="38" r="9"/><path d="M59 28H90V48H59"/><path d="M90 30V46"/><path d="M31 59L27 89Q27 93 31 93H40Q44 93 44 89L46 59"/>',
    buerste: '<path d="M50 92V60"/><rect x="40" y="10" width="20" height="50" rx="4"/><path d="' + bristles + '"/>',
    maschine: '<path d="M37 14V6M43 14V6M49 14V6M55 14V6M61 14V6"/><path d="M33 14H67V24H33Z"/><path d="M31 24H69L65 86Q64 94 56 94H44Q36 94 35 86Z"/><path d="M45 38H55V54H45Z"/><path d="M41 66H59M42 74H58"/>',
    pole: '<circle cx="50" cy="7" r="3.5"/><path d="M37 12H63V18H37ZM37 82H63V88H37Z"/><path d="M41 18H59V82H41Z"/><path d="M41 30L59 21M41 44L59 35M41 58L59 49M41 72L59 63M41 82L59 77"/>',
    licht: '<path d="' + hexes + '"/>',
    funke: '<path fill="currentColor" stroke="none" d="M50 8Q54 46 92 50Q54 54 50 92Q46 54 8 50Q46 46 50 8Z"/>'
  };

  // Unsichtbarer Vorrat, aus dem alle Figuren per <use> gezeichnet werden
  var defs = document.createElementNS(NS, 'svg');
  defs.setAttribute('aria-hidden', 'true');
  defs.setAttribute('focusable', 'false');
  defs.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  var html = '';
  Object.keys(SYMBOLS).forEach(function (id) { html += '<symbol id="fx-' + id + '" viewBox="0 0 100 100">' + SYMBOLS[id] + '</symbol>'; });
  defs.innerHTML = html;
  document.body.insertBefore(defs, document.body.firstChild);

  /* ---------- Wo was fliegt: [Figur, links %, oben %, Größe px, Farbe, Tiefe, Drehrichtung] ---------- */
  // Goldene Friseur-Werkzeuge als feine Linien, halb vom Rand und rund um die Bilder.
  // Die ersten zwei pro Bereich sind auch am Handy zu sehen, die weiteren nur am Computer.
  var PLAN = {
    '#start':     [['licht', 99, 18, 190, 'gold-licht', 0.5, 1], ['schere', 2, 82, 120, 'gold-licht', 0.8, -1],
                   ['kamm', 47, 93, 96, 'gold-licht', 0.6, 1], ['funke', 58, 10, 26, 'gold-licht', 0.3, 1]],
    '#leistungen':[['schere', 97, 4.5, 130, 'gold', 0.7, 1], ['foehn', 3, 50, 130, 'gold', 0.6, -1],
                   ['buerste', 98, 72, 112, 'gold', 0.9, 1], ['funke', 50, 3, 26, 'gold', 0.3, 1],
                   ['maschine', 2, 90, 104, 'gold', 0.5, 1], ['schere', 4, 14, 84, 'gold', 0.4, -1]],
    '#besuch':    [['schere', 97, 30, 104, 'gold', 0.6, 1], ['maschine', 3, 72, 96, 'gold', 0.7, -1]],
    '#produkte':  [['foehn', 97, 30, 120, 'gold', 0.6, 1], ['kamm', 3, 84, 110, 'gold', 0.8, -1],
                   ['schere', 3, 20, 96, 'gold', 0.6, 1], ['maschine', 97, 86, 96, 'gold', 0.7, -1]],
    '#stimmen':   [['licht', 1, 86, 170, 'weiss-licht', 0.6, 1], ['schere', 97, 18, 110, 'gold-licht', 0.7, -1],
                   ['maschine', 97, 80, 96, 'gold-licht', 0.5, 1]],
    '#fragen':    [['messer', 3, 22, 120, 'gold', 0.7, 1], ['schere', 97, 70, 100, 'gold', 0.6, -1]],
    '#kontakt':   [['kamm', 2, 12, 118, 'gold', 0.6, -1], ['pole', 98, 88, 116, 'gold', 0.8, 1],
                   ['schere', 97, 10, 100, 'gold', 0.6, 1], ['maschine', 3, 80, 96, 'gold', 0.7, -1]],
    '.foot':      [['licht', 98, 14, 150, 'weiss-licht', 0.6, -1]]
  };

  var flies = [];
  Object.keys(PLAN).forEach(function (sel) {
    var host = document.querySelector(sel);
    if (!host) return;
    host.classList.add('has-fly');
    var zone = document.createElement('div');
    zone.className = 'flyzone';
    zone.setAttribute('aria-hidden', 'true');
    PLAN[sel].forEach(function (f, i) {
      var el = document.createElement('span');
      el.className = 'fly fly--' + f[0] + ' fly--' + f[4] + (i > 1 ? ' fly--extra' : '');
      el.style.left = f[1] + '%';
      el.style.top = f[2] + '%';
      el.style.setProperty('--sz', f[3] + 'px');
      el.style.setProperty('--dur', (f[0] === 'funke' ? 3.2 : 22 + (i * 7 + f[3]) % 19) + 's');
      el.style.setProperty('--dir', f[6] > 0 ? 'normal' : 'reverse');
      el.style.setProperty('--bob', (5 + (i * 3 + f[3]) % 5) + 's');
      el.style.setProperty('--tilt', ((f[3] * 7) % 50 - 25) + 'deg');
      el.innerHTML = '<span class="fly__bob"><svg class="fly__spin" viewBox="0 0 100 100"><use href="#fx-' + f[0] + '"/></svg></span>';
      zone.appendChild(el);
      flies.push({ el: el, depth: f[5], host: host });
    });
    host.insertBefore(zone, host.firstChild);
  });

  if (reduce || !flies.length) return;

  /* ---------- Scrollen: jede Figur fliegt in ihrer eigenen Tiefe ---------- */
  var gsap = window.gsap, ST = window.ScrollTrigger;
  function setupScroll() {
    gsap = window.gsap; ST = window.ScrollTrigger;
    if (!gsap || !ST) return;
    gsap.registerPlugin(ST);
    flies.forEach(function (f) {
      gsap.fromTo(f.el, { y: 90 * f.depth, rotation: -20 * f.depth }, {
        y: -90 * f.depth, rotation: 20 * f.depth, ease: 'none',
        scrollTrigger: { trigger: f.host, start: 'top bottom', end: 'bottom top', scrub: 0.6 }
      });
    });
  }
  // GSAP wird mit "defer" geladen – nach dem Laden einrichten
  if (document.readyState === 'complete') setupScroll(); else window.addEventListener('load', setupScroll);

  /* ---------- Maus: leichtes Mitbewegen (nur mit Maus) ---------- */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var mx = 0, my = 0, cx = 0, cy = 0, running = false;
    window.addEventListener('pointermove', function (e) {
      mx = e.clientX / window.innerWidth - 0.5;
      my = e.clientY / window.innerHeight - 0.5;
      if (!running) { running = true; requestAnimationFrame(step); }
    }, { passive: true });
    function step() {
      cx += (mx - cx) * 0.06; cy += (my - cy) * 0.06;
      flies.forEach(function (f) {
        var b = f.el.firstChild;
        b.style.translate = (cx * -40 * f.depth).toFixed(1) + 'px ' + (cy * -28 * f.depth).toFixed(1) + 'px';
      });
      if (Math.abs(mx - cx) > 0.001 || Math.abs(my - cy) > 0.001) requestAnimationFrame(step); else running = false;
    }
  }
})();
