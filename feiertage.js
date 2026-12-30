/*!
 * Feiertags-Deko · Websites Creator · Version 2
 * Zeigt automatisch passende, dezente Deko je nach Datum (Uhr des Besuchers).
 * Kein fremder Server, keine Cookies, blockiert keine Klicks.
 *
 *   Weihnachten      1.–26.12.                      Schnee mit Tiefe + warme Lichterkette
 *   Silvester        31.12.–1.1.                    ruhiges Feuerwerk (6 kleine Raketen pro Besuch)
 *   Ostern           Karfreitag–Ostermontag         bemalte Eier + Kirschblüten (Datum wird selbst berechnet)
 *   Fasching         Weiberfastnacht–Dienstag       Papier-Konfetti
 *   Muttertag        2. Sonntag im Mai + Samstag    Rosenblätter
 *   Valentinstag     13.–14.2.                      aufsteigende Herzen
 *   Halloween        29.–31.10.                     Fledermäuse, Spinnennetz, Spinne
 *   Zuckerfest / Opferfest (islamischer Kalender, Vortag + Festtage)   Laternen, Mond und Sterne
 *
 * Einbinden:  <script src="feiertage.js" defer></script>
 *   data-feste="ostern,halloween"   nur diese Feste (Standard: alle)
 *   data-gruss="aus"                ohne Gruß-Karte unten links
 * Vorschau:   ?deko=weihnachten (silvester, ostern, ...)  ·  ?deko=aus schaltet ab
 */
(function () {
  'use strict';
  if (typeof window === 'undefined' || window.__feiertageDeko) return;
  window.__feiertageDeko = true;

  var skript = document.currentScript;
  var ALLE = ['silvester', 'weihnachten', 'ostern', 'zuckerfest', 'opferfest', 'fasching', 'muttertag', 'valentinstag', 'halloween'];

  function erlaubteFeste() {
    var roh = skript && skript.getAttribute('data-feste');
    if (!roh || roh.trim() === 'alle') return ALLE;
    var w = roh.toLowerCase().split(/[\s,]+/);
    return ALLE.filter(function (f) { return w.indexOf(f) >= 0; });
  }

  /* ================= Datum ================= */
  function tag(j, m, t) { return new Date(j, m - 1, t); }
  function gleich(a, b) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }
  function plus(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function zwischen(d, von, bis) { var x = tag(d.getFullYear(), d.getMonth() + 1, d.getDate()); return x >= von && x <= bis; }
  function ostersonntag(j) { // Meeus/Jones/Butcher
    var a = j % 19, b = Math.floor(j / 100), c = j % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25),
      g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4,
      l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
      monat = Math.floor((h + l - 7 * m + 114) / 31), t = ((h + l - 7 * m + 114) % 31) + 1;
    return tag(j, monat, t);
  }
  function islamisch(d) { // {monat, tag} im islamischen Kalender (Umm al-Qura)
    try {
      var teile = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric' }).formatToParts(d);
      var m = 0, t = 0;
      teile.forEach(function (p) { if (p.type === 'month') m = parseInt(p.value, 10); if (p.type === 'day') t = parseInt(p.value, 10); });
      return m && t ? { monat: m, tag: t } : null;
    } catch (e) { return null; }
  }
  function festVon(d, alle) {
    var j = d.getFullYear(), m = d.getMonth() + 1, t = d.getDate();
    var ostern = ostersonntag(j);
    var mai1 = tag(j, 5, 1), muttertag = plus(plus(mai1, (7 - mai1.getDay()) % 7), 7);
    var isl = islamisch(d), islMorgen = islamisch(plus(d, 1));
    var treffer = {
      silvester: (m === 12 && t === 31) || (m === 1 && t === 1),
      weihnachten: m === 12 && t >= 1 && t <= 26,
      ostern: zwischen(d, plus(ostern, -2), plus(ostern, 1)),
      zuckerfest: !!isl && ((isl.monat === 10 && isl.tag <= 3) || (!!islMorgen && islMorgen.monat === 10 && islMorgen.tag === 1)),
      opferfest: !!isl && isl.monat === 12 && isl.tag >= 9 && isl.tag <= 13,
      fasching: zwischen(d, plus(ostern, -52), plus(ostern, -47)),
      muttertag: gleich(d, muttertag) || gleich(d, plus(muttertag, -1)),
      valentinstag: m === 2 && (t === 13 || t === 14),
      halloween: m === 10 && t >= 29
    };
    var erlaubt = alle ? ALLE : erlaubteFeste();
    for (var i = 0; i < ALLE.length; i++) if (treffer[ALLE[i]] && erlaubt.indexOf(ALLE[i]) >= 0) return ALLE[i];
    return null;
  }

  function grussVon(fest, d) {
    var j = d.getFullYear(), t = d.getDate(), m = d.getMonth() + 1;
    switch (fest) {
      case 'weihnachten': return t >= 24 ? ['Frohe Weihnachten', 'Schöne und erholsame Feiertage!'] : ['Schöne Adventszeit', 'Eine besinnliche Vorweihnachtszeit!'];
      case 'silvester': return m === 12 ? ['Guten Rutsch!', 'Alles Gute für ' + (j + 1) + '.'] : ['Frohes neues Jahr', 'Alles Gute für ' + j + '!'];
      case 'ostern': return ['Frohe Ostern', 'Schöne Feiertage!'];
      case 'zuckerfest': return ['Bayramınız mübarek olsun', 'Frohes Zuckerfest!'];
      case 'opferfest': return ['Kurban Bayramınız mübarek olsun', 'Frohes Opferfest!'];
      case 'fasching': return ['Helau & Alaaf!', 'Eine schöne Faschingszeit!'];
      case 'muttertag': return ['Alles Liebe zum Muttertag', 'Danke an alle Mamas!'];
      case 'valentinstag': return ['Schönen Valentinstag', 'Für alle Verliebten.'];
      case 'halloween': return ['Happy Halloween', 'Süßes oder Saures!'];
    }
    return null;
  }

  window.FeiertagsDeko = { festVon: festVon, ostersonntag: ostersonntag, gruss: grussVon, version: 3 };

  /* ================= Start ================= */
  var frage = '';
  try { frage = (new URLSearchParams(location.search).get('deko') || '').toLowerCase(); } catch (e) { /* alter Browser */ }
  if (frage === 'aus') return;
  var vorlauf = 0;
  try { vorlauf = Math.min(10, parseFloat(new URLSearchParams(location.search).get('vorlauf')) || 0); } catch (e) { /* alt */ }
  var heute = new Date();
  var fest = ALLE.indexOf(frage) >= 0 ? frage : festVon(heute);
  if (!fest) return;

  var ruhig = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  var B = 0, H = 0, ctx = null, klein = false, BLENDE = 0, OBEN = 0;

  var AKZENT = { weihnachten: '#e9b44c', silvester: '#f7c948', ostern: '#6fbf73', zuckerfest: '#e3b65b', opferfest: '#e3b65b', fasching: '#ff5c8a', muttertag: '#ff7fa0', valentinstag: '#ff4d6d', halloween: '#ff8a1f' };
  var ICONS = {
    weihnachten: 'M12 2v20M3.34 7l17.32 10M3.34 17l17.32-10M9.5 3.5 12 5l2.5-1.5M9.5 20.5 12 19l2.5 1.5M4 10.2l2.6.1-1.1 2.4M20 13.8l-2.6-.1 1.1-2.4',
    silvester: 'M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8',
    ostern: 'M12 3c-3.6 0-6.5 5.2-6.5 9.6A6.5 6.5 0 0 0 12 19.5a6.5 6.5 0 0 0 6.5-6.9C18.5 8.2 15.6 3 12 3zM5.8 12.6l2.1-1.4 2 1.4 2.1-1.4 2 1.4 2.1-1.4 1.9 1.3',
    zuckerfest: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5zM17 3l.6 1.4L19 5l-1.4.6L17 7l-.6-1.4L15 5l1.4-.6z',
    opferfest: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5zM17 3l.6 1.4L19 5l-1.4.6L17 7l-.6-1.4L15 5l1.4-.6z',
    fasching: 'M4 20l4.5-12 7.5 7.5zM14 4l1 2M19 7l-2 1M17.5 3v2.2M20 11h-2.2',
    muttertag: 'M12 21v-8M12 13c-3.5 0-5.5-2.5-5.5-6.5l2.5 1.5L12 4l3 4 2.5-1.5c0 4-2 6.5-5.5 6.5zM12 17.5c-2 0-3.5-1-4.5-2.5M12 18.5c2 0 3.5-1 4.5-2.5',
    valentinstag: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
    halloween: 'M12 7c-4.4 0-7.5 2.9-7.5 6.5S7.6 20 12 20s7.5-2.9 7.5-6.5S16.4 7 12 7zM12 7V4.5l2-1M9.5 7.6c-.9 1.8-1.1 9.4 0 11.9M14.5 7.6c.9 1.8 1.1 9.4 0 11.9'
  };

  /* ================= Hilfen ================= */
  function zufall(a, b) { return a + Math.random() * (b - a); }
  function wahl(l) { return l[Math.floor(Math.random() * l.length)]; }
  function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function hexA(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; }

  // Einmal vorgezeichnete Bilder (scharf auf Retina), danach nur noch schnell kopiert
  function sprite(w, h, malen) {
    var c = document.createElement('canvas');
    c.width = Math.ceil(w * DPR); c.height = Math.ceil(h * DPR);
    var x = c.getContext('2d'); x.scale(DPR, DPR); malen(x, w, h);
    c.bw = w; c.bh = h; return c;
  }
  // Sprite mittig bei (x, y) zeichnen; breite in px, sx/sy für 3D-Kippen
  function mal(s, x, y, breite, winkel, alpha, sx, sy) {
    var k = breite / s.bw, co = Math.cos(winkel || 0), si = Math.sin(winkel || 0);
    sx = (sx == null ? 1 : sx) * k; sy = (sy == null ? 1 : sy) * k;
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha * BLENDE));
    ctx.setTransform(DPR * co * sx, DPR * si * sx, -DPR * si * sy, DPR * co * sy, DPR * x, DPR * y);
    ctx.drawImage(s, -s.bw / 2, -s.bh / 2, s.bw, s.bh);
  }
  function welt() { ctx.setTransform(DPR, 0, 0, DPR, 0, 0); }
  var KOPF = 0; // Unterkante der Kopfzeile (Logo, Menü) der Website
  function kopfMessen() {
    var unten = 0, liste = document.querySelectorAll('header, [role="banner"], .header, #header, nav');
    for (var i = 0; i < liste.length && i < 8; i++) {
      var r = liste[i].getBoundingClientRect();
      if (r.top <= 8 && r.bottom > unten && r.bottom < 170 && r.width > B * 0.5) unten = r.bottom;
    }
    KOPF = (window.pageYOffset || 0) > 40 ? Math.max(KOPF, unten) : unten;
  }
  function schein(farbeInnen, farbeMitte) {
    return sprite(64, 64, function (c) {
      var g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, farbeInnen); g.addColorStop(0.22, farbeMitte); g.addColorStop(0.55, 'rgba(255,180,90,.08)'); g.addColorStop(1, 'rgba(255,180,90,0)');
      c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    });
  }

  // Allgemein: fallende oder aufsteigende Teile mit Wind, Schaukeln und 3D-Taumeln
  function teilchen(anzahl, machen) {
    var teile = [];
    function neu(start) {
      var p = { x: zufall(-20, B + 20), y: 0, ph: zufall(0, 6.3), fr: zufall(0.5, 1.2), rot: zufall(0, 6.3), vr: zufall(-0.8, 0.8),
        kipp: zufall(0, 6.3), vk: zufall(1.2, 3), sway: zufall(10, 30), a: 1, g: 10 };
      machen(p);
      p.y = start ? zufall(-40, H + 20) : (p.vy > 0 ? zufall(-90, -30) : H + zufall(30, 90));
      return p;
    }
    for (var i = 0; i < anzahl; i++) teile.push(neu(true));
    return function (dt, t, wind) {
      for (var i = 0; i < teile.length; i++) {
        var p = teile[i];
        p.y += p.vy * dt; p.x += ((wind || 0) + Math.sin(t * p.fr + p.ph) * p.sway) * dt;
        p.rot += p.vr * dt; p.kipp += p.vk * dt;
        if ((p.vy > 0 && p.y > H + 70) || (p.vy < 0 && p.y < -70)) teile[i] = p = neu(false);
        if (p.x > B + 60) p.x -= B + 120; else if (p.x < -60) p.x += B + 120;
        var winkel = p.wack ? Math.sin(t * p.fr + p.ph) * p.wack : p.rot;
        var sx = p.flip ? Math.cos(p.kipp) : 1, sy = p.flipY ? 0.4 + 0.6 * Math.abs(Math.cos(p.kipp * 0.63 + 1)) : 1;
        mal(p.s, p.x, p.y, p.g, winkel, p.a, sx, sy);
      }
    };
  }

  /* ================= Weihnachten: Schnee + Lichterkette ================= */
  function fxSchnee() {
    var weich = sprite(32, 32, function (c) {
      var g = c.createRadialGradient(16, 16, 0, 16, 16, 16);
      g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.42, 'rgba(255,255,255,.96)');
      g.addColorStop(0.68, 'rgba(232,240,250,.6)'); g.addColorStop(0.86, 'rgba(130,155,190,.2)'); g.addColorStop(1, 'rgba(130,155,190,0)');
      c.fillStyle = g; c.fillRect(0, 0, 32, 32);
    });
    var bokeh = sprite(64, 64, function (c) {
      var g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, 'rgba(255,255,255,.62)'); g.addColorStop(0.55, 'rgba(255,255,255,.38)');
      g.addColorStop(0.82, 'rgba(190,208,232,.16)'); g.addColorStop(1, 'rgba(190,208,232,0)');
      c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    });
    var kristall = sprite(48, 48, function (c) {
      c.translate(24, 24); c.lineCap = 'round';
      c.shadowColor = 'rgba(60,90,130,.55)'; c.shadowBlur = 2.5;
      c.strokeStyle = 'rgba(255,255,255,.98)';
      for (var i = 0; i < 6; i++) {
        c.save(); c.rotate(i * Math.PI / 3);
        c.lineWidth = 1.7; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -20); c.stroke();
        c.lineWidth = 1.3; c.beginPath();
        c.moveTo(0, -8); c.lineTo(-5, -12.5); c.moveTo(0, -8); c.lineTo(5, -12.5);
        c.moveTo(0, -14); c.lineTo(-3.6, -17.4); c.moveTo(0, -14); c.lineTo(3.6, -17.4);
        c.stroke(); c.restore();
      }
      c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 2.6, 0, 6.283); c.fill();
    });
    var flocken = [], n = klein ? 46 : 90;
    function neu(start) {
      var z = Math.pow(Math.random(), 1.5);
      var f = { z: z, x: zufall(-20, B + 20), y: start ? zufall(-20, H) : zufall(-70, -15), ph: zufall(0, 6.3), fr: zufall(0.4, 1.1), rot: zufall(0, 6.3), vr: zufall(-0.6, 0.6) };
      if (z > 0.93) { f.s = bokeh; f.g = zufall(20, 36); f.a = zufall(0.28, 0.48); f.vy = zufall(70, 100); }
      else if (z > 0.7 && Math.random() < 0.45) { f.s = kristall; f.g = zufall(9, 15); f.a = zufall(0.8, 0.95); f.vy = zufall(38, 58); }
      else { f.s = weich; f.g = 3 + z * 8; f.a = 0.5 + z * 0.45; f.vy = 16 + z * 46; }
      return f;
    }
    for (var i = 0; i < n; i++) flocken.push(neu(true));
    flocken.sort(function (a, b) { return a.z - b.z; }); // hinten zuerst
    var kette = lichterkette();
    return function (dt, t) {
      var wind = 14 * Math.sin(t * 0.13) + 9 * Math.sin(t * 0.37 + 1.7);
      for (var i = 0; i < flocken.length; i++) {
        var f = flocken[i];
        f.y += f.vy * dt;
        f.x += (wind * (0.35 + f.z) + Math.sin(t * f.fr + f.ph) * (6 + 14 * f.z)) * dt;
        f.rot += f.vr * dt;
        if (f.y > H + 40) flocken[i] = f = neu(false);
        if (f.x > B + 40) f.x -= B + 80; else if (f.x < -40) f.x += B + 80;
        mal(f.s, f.x, f.y, f.g, f.rot, f.a);
      }
      kette(dt, t);
    };
  }

  function lichterkette() {
    function birne(farbe) {
      var dunkel = farbe.map(function (v) { return Math.round(v * 0.7); });
      return sprite(16, 26, function (c) {
        var gf = c.createLinearGradient(5, 0, 11, 0);
        gf.addColorStop(0, '#1c261c'); gf.addColorStop(0.5, '#3f503b'); gf.addColorStop(1, '#172017');
        c.fillStyle = gf; c.beginPath();
        if (c.roundRect) c.roundRect(5, 1, 6, 7.5, 1.5); else c.rect(5, 1, 6, 7.5);
        c.fill();
        var g = c.createRadialGradient(7, 14, 0.5, 8, 15.5, 9.5);
        g.addColorStop(0, 'rgba(255,255,250,1)'); g.addColorStop(0.32, rgba(farbe, 1)); g.addColorStop(1, rgba(dunkel, 0.96));
        c.fillStyle = g; c.beginPath();
        c.moveTo(5.2, 8); c.bezierCurveTo(1.5, 12, 2.5, 21.5, 8, 24.8); c.bezierCurveTo(13.5, 21.5, 14.5, 12, 10.8, 8); c.closePath(); c.fill();
        c.fillStyle = 'rgba(255,255,255,.78)'; c.beginPath(); c.ellipse(6.1, 13.2, 1.1, 2.9, 0.25, 0, 6.283); c.fill();
      });
    }
    var licht = schein('rgba(255,214,140,.85)', 'rgba(255,196,110,.36)');
    var sorten = [[255, 228, 176], [255, 228, 176], [255, 184, 78], [255, 238, 210]].map(birne);
    var daten = [];
    return function (dt, t) {
      var boegen = klein ? 3 : Math.max(4, Math.round(B / 300)), pro = klein ? 5 : 7, durch = klein ? 15 : 22, gb = klein ? 10 : 12.5;
      var oy = OBEN - 3, x0, x1, xm, b;
      welt(); ctx.globalAlpha = BLENDE; ctx.lineCap = 'round';
      for (var ader = 0; ader < 2; ader++) { // zwei verdrillte Adern
        ctx.beginPath();
        for (b = 0; b < boegen; b++) {
          x0 = b * B / boegen; x1 = (b + 1) * B / boegen; xm = (x0 + x1) / 2;
          if (b === 0) ctx.moveTo(x0, oy + ader * 0.9);
          ctx.quadraticCurveTo(xm, oy + durch * 2 - ader * 0.9, x1, oy + ader * 0.9);
        }
        ctx.strokeStyle = ader ? 'rgba(80,98,74,.55)' : 'rgba(22,30,22,.85)'; ctx.lineWidth = ader ? 0.9 : 1.4; ctx.stroke();
      }
      var k = 0;
      for (b = 0; b < boegen; b++) {
        x0 = b * B / boegen; x1 = (b + 1) * B / boegen; xm = (x0 + x1) / 2;
        for (var i = 0; i < pro; i++, k++) {
          var u = (i + 0.5) / pro, mu = 1 - u;
          var px = mu * mu * x0 + 2 * mu * u * xm + u * u * x1, py = oy + 4 * mu * u * durch;
          var tx = 2 * mu * (xm - x0) + 2 * u * (x1 - xm), ty = 4 * durch * (mu - u);
          var d = daten[k] || (daten[k] = { ph: zufall(0, 6.3), fr: zufall(0.6, 1.6), s: k % 4 === 2 ? 2 : (k % 7 === 3 ? 3 : 0) });
          var w = Math.atan2(ty, tx) * 0.6 + Math.sin(t * 1.3 + k) * 0.05;
          var hell = 0.78 + 0.22 * Math.sin(t * d.fr + d.ph);
          var hoehe = gb * 26 / 16, mitte = hoehe / 2, glas = hoehe * 0.6;
          ctx.globalCompositeOperation = 'lighter';
          mal(licht, px - Math.sin(w) * glas, py + Math.cos(w) * glas, gb * 4.4, 0, 0.6 * hell);
          ctx.globalCompositeOperation = 'source-over';
          mal(sorten[d.s], px - Math.sin(w) * mitte, py + Math.cos(w) * mitte, gb, w, 0.78 + 0.22 * hell);
        }
      }
    };
  }

  /* ================= Silvester: Feuerwerk ================= */
  function fxFeuerwerk() {
    var raketen = [], funken = [], blitze = [], warte = 1.5, G = 300;
    var RUHE = 0.6, uebrig = 6; // Berat, 31.12.2026: weniger Feuerwerk. Nur 6 kleine Raketen pro Besuch, dann ist Ruhe
    var FARBEN = [[255, 200, 90], [255, 226, 170], [255, 255, 255]]; // Gold und Weiß
    function zuendung(x, y) {
      var art = wahl(['kugel', 'kugel', 'weide', 'ring', 'glitzer']);
      var c1 = art === 'weide' ? [255, 198, 100] : wahl(FARBEN), c2 = Math.random() < 0.4 ? wahl(FARBEN) : c1;
      var n = Math.round((art === 'ring' ? 30 : art === 'weide' ? 40 : 48) * (klein ? 0.7 : 1));
      var tempo = (art === 'weide' ? zufall(65, 85) : zufall(80, 110)) * (klein ? 0.8 : 1);
      for (var i = 0; i < n; i++) {
        var w = Math.random() * 6.283, v;
        if (art === 'ring') { w = (i / n) * 6.283; v = tempo; }
        else { var u = Math.random() * 2 - 1; v = tempo * Math.sqrt(1 - u * u) * zufall(0.9, 1.05); }
        var leben = art === 'weide' ? zufall(2.4, 3.2) : zufall(1.3, 2);
        funken.push({ x: x, y: y, vx: Math.cos(w) * v, vy: Math.sin(w) * v, l: leben, max: leben, c: i % 2 ? c2 : c1, art: art, br: art === 'weide' ? 0.5 : 0.32 });
      }
      blitze.push({ x: x, y: y, l: 0.3, c: c1 });
    }
    return function (dt) {
      warte -= dt;
      if (warte <= 0 && uebrig > 0 && !raketen.length) {
        var ziel = zufall(H * 0.14, H * 0.3);
        // am PC nur links und rechts am Rand, damit der Text frei bleibt
        var platz = klein ? zufall(0.15, 0.85) : (uebrig % 2 ? zufall(0.05, 0.17) : zufall(0.83, 0.95));
        raketen.push({ x: B * platz, y: H + 10, vx: zufall(-6, 6), vy: -Math.sqrt(2 * G * (H + 10 - ziel)) });
        uebrig--; warte = zufall(6, 9);
      }
      welt(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
      var i;
      for (i = raketen.length - 1; i >= 0; i--) {
        var r = raketen[i];
        r.x += r.vx * dt; r.y += r.vy * dt; r.vy += G * dt;
        funken.push({ x: r.x, y: r.y + 2, vx: zufall(-8, 8), vy: zufall(10, 30), l: 0.45, max: 0.45, c: [255, 190, 120], art: 'schweif', br: 0.3 });
        if (r.vy >= -30) { zuendung(r.x, r.y); raketen.splice(i, 1); }
      }
      for (i = blitze.length - 1; i >= 0; i--) {
        var bl = blitze[i]; bl.l -= dt;
        if (bl.l <= 0) { blitze.splice(i, 1); continue; }
        var rad = 55 * (1.2 - bl.l / 0.3);
        var gr = ctx.createRadialGradient(bl.x, bl.y, 0, bl.x, bl.y, rad);
        gr.addColorStop(0, rgba(bl.c, 0.16 * (bl.l / 0.3))); gr.addColorStop(1, rgba(bl.c, 0));
        ctx.globalAlpha = BLENDE; ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(bl.x, bl.y, rad, 0, 6.283); ctx.fill();
      }
      for (i = funken.length - 1; i >= 0; i--) {
        var f = funken[i];
        f.l -= dt;
        if (f.l <= 0) { funken.splice(i, 1); continue; }
        var bremse = Math.pow(f.br, dt);
        f.vx *= bremse; f.vy *= bremse; f.vy += (f.art === 'weide' ? 55 : 75) * dt;
        f.x += f.vx * dt; f.y += f.vy * dt;
        var rest = f.l / f.max, al = Math.pow(rest, 1.3);
        if (f.art === 'glitzer' && rest < 0.55) al *= Math.random() < 0.5 ? 1.4 : 0.1;
        var c = f.c, m = 1 - rest; // glüht zum Ende warm aus
        var farbe = [Math.round(c[0] + (255 - c[0]) * m * 0.5), Math.round(c[1] + (170 - c[1]) * m * 0.6), Math.round(c[2] + (80 - c[2]) * m * 0.7)];
        var lang = f.art === 'weide' ? 0.09 : 0.05, xa = f.x - f.vx * lang, ya = f.y - f.vy * lang;
        ctx.globalAlpha = Math.min(1, al * BLENDE * RUHE);
        ctx.strokeStyle = rgba(farbe, 0.2); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(xa, ya); ctx.lineTo(f.x, f.y); ctx.stroke();
        ctx.strokeStyle = rgba(farbe, 1); ctx.lineWidth = f.art === 'schweif' ? 1 : 1.5; ctx.beginPath(); ctx.moveTo(xa, ya); ctx.lineTo(f.x, f.y); ctx.stroke();
      }
      ctx.globalCompositeOperation = 'source-over';
    };
  }

  /* ================= Blütenblätter (Ostern, Muttertag) ================= */
  function blatt(basis, spitze, kerbe) {
    return sprite(22, 26, function (c) {
      var g = c.createLinearGradient(11, 24.5, 11, 1);
      g.addColorStop(0, basis); g.addColorStop(1, spitze);
      c.fillStyle = g; c.beginPath();
      c.moveTo(11, 24.5); c.bezierCurveTo(2, 18, 0.5, 7, 5.5, 2.5);
      if (kerbe) { c.quadraticCurveTo(8.5, 0.8, 11, 5); c.quadraticCurveTo(13.5, 0.8, 16.5, 2.5); }
      else c.quadraticCurveTo(11, -1.2, 16.5, 2.5);
      c.bezierCurveTo(21.5, 7, 20, 18, 11, 24.5); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.32)'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(11, 22); c.quadraticCurveTo(10.4, 14, 11, 7); c.stroke();
    });
  }

  /* ================= Ostern ================= */
  function eiSprite(basis, muster, farbe2) {
    return sprite(40, 52, function (c) {
      var cx = 20, rx = 17, rO = 28, rU = 21, cy = 30;
      function pfad() { c.beginPath(); c.ellipse(cx, cy, rx, rO, 0, Math.PI, 2 * Math.PI); c.ellipse(cx, cy, rx, rU, 0, 0, Math.PI); c.closePath(); }
      pfad(); c.fillStyle = basis; c.fill();
      c.save(); pfad(); c.clip();
      c.fillStyle = farbe2; c.strokeStyle = farbe2; c.lineWidth = 2.2; c.lineJoin = 'round';
      var x;
      if (muster === 'zickzack') {
        c.beginPath(); for (x = 0; x <= 40; x += 5) c.lineTo(x, cy - 2 + ((x / 5) % 2 ? -4 : 4)); c.stroke();
        c.fillRect(0, cy - 15, 40, 2.4); c.fillRect(0, cy + 9, 40, 2.4);
      } else if (muster === 'punkte') {
        for (var yy = 9, z = 0; yy < 52; yy += 8, z++) for (var xx = (z % 2) * 4 + 3; xx < 40; xx += 8) { c.beginPath(); c.arc(xx, yy, 1.9, 0, 6.283); c.fill(); }
      } else if (muster === 'streifen') {
        c.fillRect(0, cy - 12, 40, 4); c.fillRect(0, cy - 3, 40, 2); c.fillRect(0, cy + 4, 40, 4);
      } else {
        c.beginPath(); for (x = 0; x <= 40; x++) c.lineTo(x, cy - 6 + Math.sin(x / 3.2) * 3); c.stroke();
        c.beginPath(); for (x = 0; x <= 40; x++) c.lineTo(x, cy + 6 + Math.sin(x / 3.2 + 2) * 3); c.stroke();
      }
      var g = c.createRadialGradient(cx - 6, cy - 12, 2, cx, cy, 34); // Licht von oben links
      g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(0.35, 'rgba(255,255,255,.08)'); g.addColorStop(0.75, 'rgba(0,0,0,.06)'); g.addColorStop(1, 'rgba(0,0,0,.3)');
      c.fillStyle = g; c.fillRect(0, 0, 40, 52);
      c.restore();
      c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(cx - 7, cy - 14, 2, 4.5, 0.4, 0, 6.283); c.fill();
    });
  }
  function fxOstern() {
    var eier = [
      eiSprite('#a9d8f5', 'zickzack', '#ffffff'), eiSprite('#f7b2cb', 'streifen', '#fff4f8'), eiSprite('#ffd978', 'punkte', '#f08c2a'),
      eiSprite('#b4e8c8', 'welle', '#3f9c68'), eiSprite('#d3bdf5', 'punkte', '#ffffff'), eiSprite('#ffb39f', 'zickzack', '#ffffff')
    ];
    var bl = [blatt('#ec8aab', '#ffe4ed', true), blatt('#f19bb8', '#fff3f7', true), blatt('#e77fa2', '#ffd9e5', true)];
    var eierFall = teilchen(klein ? 4 : 8, function (p) { p.s = wahl(eier); p.g = zufall(18, 28); p.a = 0.96; p.vy = zufall(28, 46); p.vr = zufall(-0.5, 0.5); p.sway = zufall(8, 18); });
    var blFall = teilchen(klein ? 12 : 24, function (p) { p.s = wahl(bl); p.g = zufall(9, 15); p.a = zufall(0.75, 0.95); p.vy = zufall(22, 40); p.flip = true; p.flipY = true; p.sway = zufall(20, 40); });
    return function (dt, t) { var w = 10 * Math.sin(t * 0.2); blFall(dt, t, w); eierFall(dt, t, w * 0.3); };
  }

  /* ================= Zuckerfest / Opferfest: Laternen, Mond, Sterne ================= */
  function fxLaternen() {
    function gold(c, y0, y1) { var g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#f7dc8f'); g.addColorStop(0.5, '#d9a443'); g.addColorStop(1, '#9c6a22'); return g; }
    var laterne = sprite(36, 80, function (c) {
      c.lineJoin = 'round';
      c.strokeStyle = '#d6a64a'; c.lineWidth = 1.5; c.beginPath(); c.arc(18, 4, 2.8, 0, 6.283); c.stroke();
      c.fillStyle = gold(c, 6, 19); c.beginPath(); c.moveTo(7, 19); c.quadraticCurveTo(8, 9, 18, 6.5); c.quadraticCurveTo(28, 9, 29, 19); c.closePath(); c.fill();
      c.fillStyle = gold(c, 18, 22); c.fillRect(6, 18, 24, 3);
      function pfad() { c.beginPath(); c.moveTo(9, 21); c.lineTo(27, 21); c.lineTo(31, 31); c.lineTo(31, 50); c.lineTo(27, 60); c.lineTo(9, 60); c.lineTo(5, 50); c.lineTo(5, 31); c.closePath(); }
      var g = c.createRadialGradient(18, 42, 1, 18, 40, 22);
      g.addColorStop(0, 'rgba(255,246,214,1)'); g.addColorStop(0.3, 'rgba(255,205,110,.97)'); g.addColorStop(0.72, 'rgba(222,128,40,.93)'); g.addColorStop(1, 'rgba(128,56,16,.96)');
      pfad(); c.fillStyle = g; c.fill();
      c.strokeStyle = '#d2a046'; c.lineWidth = 1.5; pfad(); c.stroke();
      c.lineWidth = 1.1; c.strokeStyle = 'rgba(160,108,36,.95)'; c.beginPath();
      c.moveTo(5, 31); c.lineTo(31, 31); c.moveTo(5, 50); c.lineTo(31, 50);
      c.moveTo(13.5, 21); c.lineTo(12.5, 60); c.moveTo(22.5, 21); c.lineTo(23.5, 60); c.stroke();
      c.strokeStyle = 'rgba(150,96,30,.75)'; c.lineWidth = 0.9; c.beginPath();
      c.arc(18, 45, 3.6, Math.PI, 0); c.moveTo(14.4, 45); c.lineTo(14.4, 50); c.moveTo(21.6, 45); c.lineTo(21.6, 50); c.stroke();
      c.fillStyle = gold(c, 60, 63); c.fillRect(7, 60, 22, 3);
      c.fillStyle = gold(c, 63, 74); c.beginPath(); c.moveTo(10, 63); c.lineTo(26, 63); c.lineTo(18, 73.5); c.closePath(); c.fill();
      c.fillStyle = '#d6a64a'; c.beginPath(); c.arc(18, 76, 2, 0, 6.283); c.fill();
      c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(7.5, 32, 2.2, 17);
    });
    var mond = sprite(30, 30, function (c) {
      var g = c.createLinearGradient(3, 3, 27, 27); g.addColorStop(0, '#fbe3a1'); g.addColorStop(0.5, '#e8b85a'); g.addColorStop(1, '#b98432');
      c.fillStyle = g; c.beginPath(); c.arc(15, 15, 12.5, 0, 6.283); c.fill();
      c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(20, 13.5, 10.5, 0, 6.283); c.fill();
    });
    var stern = sprite(20, 20, function (c) {
      var g = c.createLinearGradient(2, 2, 18, 18); g.addColorStop(0, '#fff0bf'); g.addColorStop(0.5, '#ebbd5d'); g.addColorStop(1, '#b98432');
      c.fillStyle = g; c.beginPath();
      for (var k = 0; k < 10; k++) { var w = k * Math.PI / 5 - Math.PI / 2, r = k % 2 ? 3.8 : 9; c.lineTo(10 + Math.cos(w) * r, 10.5 + Math.sin(w) * r); }
      c.closePath(); c.fill();
    });
    var glanz = sprite(16, 16, function (c) {
      var g = c.createRadialGradient(8, 8, 0, 8, 8, 8); g.addColorStop(0, 'rgba(255,240,200,1)'); g.addColorStop(1, 'rgba(255,215,140,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(8, 0); c.quadraticCurveTo(9, 7, 16, 8); c.quadraticCurveTo(9, 9, 8, 16); c.quadraticCurveTo(7, 9, 0, 8); c.quadraticCurveTo(7, 7, 8, 0); c.fill();
    });
    var licht = schein('rgba(255,210,130,.9)', 'rgba(255,175,80,.36)');
    // tief = Abstand unter der Kopfzeile der Website, damit nichts über Logo oder Menü hängt
    var haenger = klein ? [
      { art: 'laterne', xr: 0.055, tief: 18, g: 0.6 }, { art: 'mond', xr: 0.885, tief: 10, g: 0.75 }, { art: 'stern', xr: 0.955, tief: 34, g: 0.65 }
    ] : [
      { art: 'laterne', xr: 0.024, tief: 64, g: 0.95 }, { art: 'stern', xr: 0.062, tief: 16, g: 0.85 },
      { art: 'stern', xr: 0.905, tief: 46, g: 0.75 }, { art: 'mond', xr: 0.94, tief: 14, g: 1 }, { art: 'laterne', xr: 0.976, tief: 36, g: 0.9 }
    ];
    haenger.forEach(function (h) { h.ph = zufall(0, 6.3); h.fr = zufall(0.8, 1.25); });
    var funkeln = [];
    for (var i = 0; i < (klein ? 8 : 16); i++) funkeln.push({ xr: Math.random(), yr: zufall(0.06, 0.6), ph: zufall(0, 6.3), fr: zufall(0.8, 1.8), g: zufall(7, 13) });
    return function (dt, t) {
      var i;
      for (i = 0; i < funkeln.length; i++) {
        var f = funkeln[i], a = Math.max(0, Math.sin(t * f.fr + f.ph));
        mal(glanz, f.xr * B, f.yr * H, f.g * (0.6 + 0.4 * a), 0, a * 0.8);
      }
      for (i = 0; i < haenger.length; i++) {
        var h = haenger[i], x = h.xr * B, w = Math.sin(t * h.fr + h.ph) * 0.045, co = Math.cos(w), si = Math.sin(w);
        h.l = (KOPF || 64) + h.tief;
        ctx.globalAlpha = 0.85 * BLENDE;
        ctx.setTransform(DPR * co, DPR * si, -DPR * si, DPR * co, DPR * x, DPR * OBEN);
        ctx.strokeStyle = '#c9a052'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, h.l + 1); ctx.stroke();
        var dy, s, breite;
        if (h.art === 'laterne') { breite = 36 * h.g; dy = h.l + 40 * h.g; s = laterne; }
        else if (h.art === 'mond') { breite = 30 * h.g; dy = h.l + 13 * h.g; s = mond; }
        else { breite = 20 * h.g; dy = h.l + 9 * h.g; s = stern; }
        var mx = x - si * dy, my = OBEN + co * dy;
        if (h.art === 'laterne') {
          var flackern = 0.82 + 0.12 * Math.sin(t * 7.1 + h.ph) + 0.06 * Math.sin(t * 12.7 + h.ph * 2);
          ctx.globalCompositeOperation = 'lighter'; mal(licht, mx, my + 2 * h.g, 150 * h.g, 0, 0.5 * flackern);
          ctx.globalCompositeOperation = 'source-over'; mal(s, mx, my, breite, w, 1);
          ctx.globalCompositeOperation = 'lighter'; mal(licht, mx, my + h.g, 34 * h.g, 0, 0.45 * flackern);
          ctx.globalCompositeOperation = 'source-over';
        } else mal(s, mx, my, breite, w + Math.sin(t * 0.7 + h.ph) * 0.15, 1);
      }
    };
  }

  /* ================= Fasching: Papier-Konfetti ================= */
  function fxKonfetti() {
    var FARBEN = [[255, 77, 109], [255, 183, 3], [58, 134, 255], [131, 56, 236], [6, 214, 160], [255, 123, 0], [247, 37, 133]];
    var teile = [], n = klein ? 38 : 80;
    function neu(start) {
      return { x: zufall(-10, B + 10), y: start ? zufall(-20, H) : zufall(-60, -10), vy: zufall(45, 85), ph: zufall(0, 6.3), fr: zufall(1, 2.4), sway: zufall(15, 35),
        rot: zufall(0, 6.3), vr: zufall(-3, 3), kipp: zufall(0, 6.3), vk: zufall(3, 7), w: zufall(6, 10), h: zufall(3.5, 6), c: wahl(FARBEN), rund: Math.random() < 0.25 };
    }
    for (var i = 0; i < n; i++) teile.push(neu(true));
    return function (dt, t) {
      var wind = 12 * Math.sin(t * 0.25);
      for (var i = 0; i < teile.length; i++) {
        var p = teile[i]; p.kipp += p.vk * dt; p.rot += p.vr * dt;
        var k = Math.cos(p.kipp);
        p.y += p.vy * (0.75 + 0.25 * (1 - Math.abs(k))) * dt;
        p.x += (wind + Math.sin(t * p.fr + p.ph) * p.sway) * dt;
        if (p.y > H + 30) teile[i] = p = neu(false);
        if (p.x > B + 30) p.x -= B + 60; else if (p.x < -30) p.x += B + 60;
        var hell = 0.62 + 0.38 * Math.abs(k), c = p.c, co = Math.cos(p.rot), si = Math.sin(p.rot);
        ctx.globalAlpha = 0.92 * BLENDE;
        ctx.setTransform(DPR * co, DPR * si, -DPR * si * k, DPR * co * k, DPR * p.x, DPR * p.y);
        ctx.fillStyle = 'rgb(' + Math.round(c[0] * hell) + ',' + Math.round(c[1] * hell) + ',' + Math.round(c[2] * hell) + ')';
        if (p.rund) { ctx.beginPath(); ctx.arc(0, 0, p.h * 0.7, 0, 6.283); ctx.fill(); } else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
    };
  }

  /* ================= Muttertag: Rosenblätter ================= */
  function fxRosen() {
    var bl = [blatt('#c9304f', '#ff8a9f', false), blatt('#d9415e', '#ffa3b5', false), blatt('#e85d7a', '#ffc6d2', false), blatt('#f08aa4', '#ffe3ea', false)];
    var fall = teilchen(klein ? 14 : 28, function (p) { p.s = wahl(bl); p.g = zufall(11, 18); p.a = zufall(0.82, 0.96); p.vy = zufall(22, 38); p.flip = true; p.flipY = true; p.sway = zufall(20, 40); });
    return function (dt, t) { fall(dt, t, 8 * Math.sin(t * 0.18)); };
  }

  /* ================= Valentinstag: Herzen ================= */
  function fxHerzen() {
    function herz(hell, basis, dunkel) {
      return sprite(44, 40, function (c) {
        c.translate(2, 3);
        var g = c.createRadialGradient(13, 10, 1, 18, 16, 30); g.addColorStop(0, hell); g.addColorStop(0.5, basis); g.addColorStop(1, dunkel);
        c.fillStyle = g; c.beginPath(); c.moveTo(20, 34);
        c.bezierCurveTo(6, 25, 0, 17, 0, 10.5); c.bezierCurveTo(0, 4.5, 4.5, 0, 10.5, 0); c.bezierCurveTo(14.5, 0, 18, 2.2, 20, 5.5);
        c.bezierCurveTo(22, 2.2, 25.5, 0, 29.5, 0); c.bezierCurveTo(35.5, 0, 40, 4.5, 40, 10.5); c.bezierCurveTo(40, 17, 34, 25, 20, 34);
        c.closePath(); c.fill();
        c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(10.5, 8, 4.5, 2.6, -0.6, 0, 6.283); c.fill();
      });
    }
    var arten = [herz('#ff9aaf', '#ff4d6d', '#b3123a'), herz('#ffb3c4', '#ff6b88', '#c81e4a'), herz('#ff8fa3', '#e63950', '#99102f')];
    var steigen = teilchen(klein ? 9 : 18, function (p) {
      var z = Math.random(); p.s = wahl(arten); p.g = 10 + z * 18; p.a = 0.45 + z * 0.5; p.vy = -(18 + z * 30); p.sway = zufall(10, 22); p.wack = zufall(0.15, 0.3);
    });
    return function (dt, t) { steigen(dt, t, 0); };
  }

  /* ================= Halloween: Fledermäuse, Netz, Spinne ================= */
  function fxHalloween() {
    var netz = sprite(110, 110, function (c) {
      c.strokeStyle = 'rgba(70,70,80,.55)'; c.lineWidth = 0.8;
      var ox = 110, strahlen = 7, winkel = [], i;
      for (i = 0; i < strahlen; i++) winkel.push(Math.PI / 2 + (i / (strahlen - 1)) * (Math.PI / 2));
      c.beginPath(); winkel.forEach(function (w) { c.moveTo(ox, 0); c.lineTo(ox + Math.cos(w) * 108, Math.sin(w) * 108); }); c.stroke();
      for (var r = 1; r <= 6; r++) {
        var rad = r * 16 + (r > 3 ? (r - 3) * 2 : 0);
        c.beginPath();
        for (var k = 0; k < strahlen; k++) {
          var x1 = ox + Math.cos(winkel[k]) * rad, y1 = Math.sin(winkel[k]) * rad;
          if (k === 0) c.moveTo(x1, y1);
          else { var wm = (winkel[k - 1] + winkel[k]) / 2, rm = rad * 0.86; c.quadraticCurveTo(ox + Math.cos(wm) * rm, Math.sin(wm) * rm, x1, y1); }
        }
        c.stroke();
      }
    });
    function fledermaus(s, f) {
      var o = -f * 0.5;
      ctx.beginPath();
      ctx.moveTo(-0.12 * s, -0.1 * s);
      ctx.quadraticCurveTo(-0.6 * s, (-0.55 + o) * s, -1.25 * s, (-0.25 + o) * s);
      ctx.quadraticCurveTo(-1.05 * s, o * 0.6 * s, -0.95 * s, (0.2 + o * 0.4) * s);
      ctx.quadraticCurveTo(-0.78 * s, (0.02 + o * 0.4) * s, -0.62 * s, (0.22 + o * 0.3) * s);
      ctx.quadraticCurveTo(-0.45 * s, (0.05 + o * 0.2) * s, -0.3 * s, (0.24 + o * 0.1) * s);
      ctx.quadraticCurveTo(-0.2 * s, 0.1 * s, -0.1 * s, 0.18 * s);
      ctx.quadraticCurveTo(0, 0.42 * s, 0.1 * s, 0.18 * s);
      ctx.quadraticCurveTo(0.2 * s, 0.1 * s, 0.3 * s, (0.24 + o * 0.1) * s);
      ctx.quadraticCurveTo(0.45 * s, (0.05 + o * 0.2) * s, 0.62 * s, (0.22 + o * 0.3) * s);
      ctx.quadraticCurveTo(0.78 * s, (0.02 + o * 0.4) * s, 0.95 * s, (0.2 + o * 0.4) * s);
      ctx.quadraticCurveTo(1.05 * s, o * 0.6 * s, 1.25 * s, (-0.25 + o) * s);
      ctx.quadraticCurveTo(0.6 * s, (-0.55 + o) * s, 0.12 * s, -0.1 * s);
      ctx.lineTo(0.13 * s, -0.32 * s); ctx.lineTo(0.17 * s, -0.52 * s); ctx.lineTo(0.06 * s, -0.4 * s);
      ctx.lineTo(-0.06 * s, -0.4 * s); ctx.lineTo(-0.17 * s, -0.52 * s); ctx.lineTo(-0.13 * s, -0.32 * s);
      ctx.closePath(); ctx.fill();
    }
    function spinne(x, y, s) {
      ctx.fillStyle = '#16121c'; ctx.strokeStyle = '#16121c'; ctx.lineWidth = 1.1 * s; ctx.lineCap = 'round';
      ctx.beginPath();
      for (var seite = -1; seite <= 1; seite += 2) for (var b = 0; b < 4; b++) {
        var hy = b - 1.5;
        ctx.moveTo(x + seite * 2 * s, y + hy * 1.6 * s);
        ctx.quadraticCurveTo(x + seite * 8 * s, y + hy * 3 * s - 6 * s, x + seite * (10.5 + Math.abs(hy)) * s, y + hy * 4.4 * s + 3 * s);
      }
      ctx.stroke();
      ctx.beginPath(); ctx.ellipse(x, y + 3 * s, 4.4 * s, 5.2 * s, 0, 0, 6.283); ctx.fill();
      ctx.beginPath(); ctx.arc(x, y - 3 * s, 2.8 * s, 0, 6.283); ctx.fill();
    }
    var tiere = [], n = klein ? 3 : 6;
    function neu(mitten) {
      var z = Math.random(), links = Math.random() < 0.5;
      return { z: z, x: mitten ? zufall(B * 0.1, B * 0.9) : (links ? -60 : B + 60), y: zufall(H * 0.08, H * 0.55), vx: (links ? 1 : -1) * (45 + z * 70),
        ph: zufall(0, 6.3), s: 9 + z * 11, fr: zufall(9, 13), auf: zufall(0.6, 1.2) };
    }
    for (var i = 0; i < n; i++) tiere.push(neu(true));
    return function (dt, t) {
      var gross = klein ? 72 : 96, anker = B - (klein ? 30 : 44);
      mal(netz, B - gross / 2, OBEN + gross / 2, gross, 0, 0.75);
      var sx = anker + Math.sin(t * 0.9) * 1.5, sy = OBEN + (klein ? 70 : 100) + Math.sin(t * 0.33) * (klein ? 28 : 44);
      welt(); ctx.globalAlpha = 0.55 * BLENDE; ctx.strokeStyle = 'rgba(80,80,92,.8)'; ctx.lineWidth = 0.7;
      ctx.beginPath(); ctx.moveTo(anker, OBEN); ctx.lineTo(sx, sy - 6); ctx.stroke();
      ctx.globalAlpha = 0.92 * BLENDE; spinne(sx, sy, klein ? 0.85 : 1);
      ctx.fillStyle = '#17121d';
      for (var i = 0; i < tiere.length; i++) {
        var f = tiere[i]; f.x += f.vx * dt; f.y += Math.sin(t * f.auf + f.ph) * 22 * dt;
        if (f.x < -90 || f.x > B + 90) tiere[i] = f = neu(false);
        ctx.globalAlpha = (0.55 + 0.4 * f.z) * BLENDE;
        ctx.setTransform(DPR * (f.vx > 0 ? 1 : -1), 0, 0, DPR, DPR * f.x, DPR * f.y);
        fledermaus(f.s, Math.sin(t * f.fr + f.ph));
      }
    };
  }

  var EFFEKTE = { weihnachten: fxSchnee, silvester: fxFeuerwerk, ostern: fxOstern, zuckerfest: fxLaternen, opferfest: fxLaternen,
    fasching: fxKonfetti, muttertag: fxRosen, valentinstag: fxHerzen, halloween: fxHalloween };

  /* ================= Gruß-Karte ================= */
  var CSS = '' +
    '.fd-ebene{position:fixed;inset:0;pointer-events:none;z-index:2147482000}' +
    '.fd-ebene canvas{position:absolute;inset:0;width:100%;height:100%}' +
    '.fd-gruss{position:fixed;left:16px;bottom:16px;z-index:2147482001;display:flex;align-items:center;gap:12px;box-sizing:border-box;' +
    'max-width:min(400px,calc(100vw - 32px));padding:14px 10px 14px 14px;border-radius:16px;background:rgba(17,17,21,.97);' +
    '-webkit-backdrop-filter:blur(14px) saturate(150%);backdrop-filter:blur(14px) saturate(150%);color:#fff;' +
    'font-family:inherit;font-size:18px;line-height:1.3;letter-spacing:normal;text-transform:none;text-align:left;' +
    'box-shadow:0 12px 32px rgba(0,0,0,.28),inset 0 0 0 1px rgba(255,255,255,.08);' +
    'opacity:0;transform:translateY(14px) scale(.98);transition:opacity .45s cubic-bezier(.2,.8,.2,1),transform .45s cubic-bezier(.2,.8,.2,1),bottom .3s ease;pointer-events:auto}' +
    '.fd-gruss.fd-da{opacity:1;transform:none}' +
    '.fd-gruss::before{content:"";position:absolute;left:16px;right:16px;top:0;height:1px;background:linear-gradient(90deg,transparent,var(--fd-akzent),transparent);opacity:.75}' +
    '.fd-icon{flex:none;display:grid;place-items:center;width:42px;height:42px;border-radius:11px;color:var(--fd-akzent);background:var(--fd-akzent-bg)}' +
    '.fd-icon svg{display:block}' +
    '.fd-text{display:flex;flex-direction:column;gap:2px;min-width:0}' +
    '.fd-text b{font-weight:600;letter-spacing:-.005em;color:#fff}' +
    '.fd-text small{font-size:15px;color:rgba(255,255,255,.88)}' +
    '.fd-zu{all:unset;box-sizing:border-box;flex:none;display:grid;place-items:center;width:36px;height:36px;border-radius:8px;color:rgba(255,255,255,.75);cursor:pointer}' +
    '.fd-zu:hover{color:#fff;background:rgba(255,255,255,.1)}' +
    '.fd-zu:focus-visible{outline:2px solid var(--fd-akzent);outline-offset:2px}' +
    '@media (prefers-reduced-motion:reduce){.fd-gruss{transition:none}}' +
    '@media print{.fd-ebene,.fd-gruss{display:none!important}}';

  // Feste Leisten unten auf der Website (z. B. "Anrufen / Bestellen") nicht verdecken
  function untenBelegt() {
    var extra = 0, alle = document.body.getElementsByTagName('*');
    for (var i = alle.length - 1, n = 0; i >= 0 && n < 8000; i--, n++) { // von hinten: feste Leisten stehen meist am Ende
      var el = alle[i];
      if (el.className && typeof el.className === 'string' && el.className.indexOf('fd-') === 0) continue;
      var cs = getComputedStyle(el);
      if (cs.position !== 'fixed' && cs.position !== 'sticky') continue;
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.1) continue;
      var r = el.getBoundingClientRect();
      if (r.height > 0 && r.top > H * 0.5 && r.bottom >= H - 6 && r.left < 40 && r.width > 120) extra = Math.max(extra, H - r.top);
    }
    return Math.min(extra, 200);
  }

  // Freie Ecke suchen: Der Gruß soll keine Knöpfe, Links oder Überschriften verdecken
  function freieEcke(box, unten) {
    var ziele = [], alle = document.querySelectorAll('a,button,input,select,h1,h2'), i;
    for (i = 0; i < alle.length; i++) {
      if (box.contains(alle[i])) continue;
      var r = alle[i].getBoundingClientRect();
      if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > H || r.right < 0 || r.left > B || r.width * r.height > B * H * 0.35) continue;
      if (getComputedStyle(alle[i]).visibility === 'hidden') continue;
      ziele.push({ r: r, g: /^H/.test(alle[i].tagName) ? 3 : r.height >= 34 && r.width >= 90 ? 6 : 2 }); // echte Knöpfe zählen am meisten
    }
    var orte = [['left', 'bottom'], ['right', 'bottom'], ['left', 'top'], ['right', 'top']], beste = null;
    function setze(o) {
      ['left', 'right', 'top', 'bottom'].forEach(function (s) { box.style.removeProperty(s); });
      if (o[0] === 'right') { box.style.setProperty('left', 'auto', 'important'); box.style.setProperty('right', '16px', 'important'); }
      if (o[1] === 'top') { box.style.setProperty('bottom', 'auto', 'important'); box.style.setProperty('top', Math.round(Math.min(H * 0.2, 130)) + 'px', 'important'); }
      else box.style.bottom = unten() + 'px';
    }
    orte.forEach(function (o) {
      setze(o);
      var b = box.getBoundingClientRect(), punkte = o[1] === 'top' ? 4 : 0; // oben nur zur Not, da sind oft Gesichter und Fotos
      ziele.forEach(function (z) { if (z.r.left < b.right + 4 && z.r.right > b.left - 4 && z.r.top < b.bottom + 4 && z.r.bottom > b.top - 18) punkte += z.g; });
      if (!beste || punkte < beste.p) beste = { o: o, p: punkte };
    });
    setze(beste.o);
    return beste.o;
  }

  function zeigeGruss() {
    if (skript && skript.getAttribute('data-gruss') === 'aus') return;
    var text = grussVon(fest, heute);
    if (!text) return;
    // Nur beim Reinkommen zeigen, nicht beim Weiterklicken (es wird nichts gespeichert, siehe Datenschutz)
    if (document.referrer && document.referrer.indexOf(location.origin) === 0) return;
    var akz = AKZENT[fest];
    var box = document.createElement('div');
    box.className = 'fd-gruss'; box.setAttribute('role', 'status');
    box.style.setProperty('--fd-akzent', akz); box.style.setProperty('--fd-akzent-bg', hexA(akz, 0.16));
    box.innerHTML = '<span class="fd-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + ICONS[fest] + '"/></svg></span>' +
      '<span class="fd-text"><b></b><small></small></span>' +
      '<button type="button" class="fd-zu" aria-label="Gruß schließen"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
    box.querySelector('b').textContent = text[0];
    box.querySelector('small').textContent = text[1];
    var unten = function () { var frei = untenBelegt(); return frei ? frei + 12 : 16; };
    document.body.appendChild(box);
    var ort = freieEcke(box, unten);
    var setzen = function () { if (ort[1] === 'bottom') box.style.bottom = unten() + 'px'; };
    setTimeout(function () { ort = freieEcke(box, unten); }, 1100); setTimeout(setzen, 3000); // falls die Leiste erst nach einem Intro erscheint
    var weg = function () { box.classList.remove('fd-da'); setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 500); };
    box.querySelector('.fd-zu').addEventListener('click', weg);
    if (vorlauf) { box.style.transition = 'none'; box.classList.add('fd-da'); }
    else setTimeout(function () { box.classList.add('fd-da'); }, 1200);
    setTimeout(weg, 12000);
  }

  /* ================= Los geht's ================= */
  function los() {
    // Styles einbauen. Zuerst als "adoptierte" Stylesheet: klappt auch auf Seiten mit strenger
    // Sicherheitsregel (Content-Security-Policy ohne 'unsafe-inline', z. B. Moda Hair Style).
    var fertig = false;
    try {
      if (window.CSSStyleSheet && 'adoptedStyleSheets' in document) {
        var blatt = new CSSStyleSheet(); blatt.replaceSync(CSS);
        document.adoptedStyleSheets = document.adoptedStyleSheets.concat([blatt]); fertig = true;
      }
    } catch (e) { /* ältere Browser */ }
    if (!fertig) { var stil = document.createElement('style'); stil.textContent = CSS; document.head.appendChild(stil); }
    var ebene = document.createElement('div');
    ebene.className = 'fd-ebene'; ebene.setAttribute('aria-hidden', 'true');
    var canvas = document.createElement('canvas');
    ebene.appendChild(canvas); document.body.appendChild(ebene);
    ctx = canvas.getContext('2d');
    if (!ctx) return;
    function groesse() {
      B = window.innerWidth; H = window.innerHeight; klein = Math.min(B, H) < 600;
      canvas.width = Math.round(B * DPR); canvas.height = Math.round(H * DPR);
    }
    groesse(); kopfMessen();
    window.addEventListener('resize', function () { groesse(); kopfMessen(); });
    setTimeout(kopfMessen, 1500); // falls Schriften/Bilder die Kopfzeile noch verändern
    var effekt = EFFEKTE[fest]();
    zeigeGruss();

    var letzte = 0, id = 0, laeuft = false, t0 = performance.now();
    if (vorlauf && !ruhig) {
      t0 -= vorlauf * 1000; BLENDE = 1;
      for (var schritt = 0; schritt < vorlauf * 60; schritt++) {
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); effekt(1 / 60, schritt / 60);
      }
    }
    function bild(jetzt) {
      var dt = letzte ? Math.min((jetzt - letzte) / 1000, 0.05) : 1 / 60;
      letzte = jetzt;
      var t = (jetzt - t0) / 1000;
      OBEN = -Math.min(window.pageYOffset || 0, 260); // Deko oben scrollt mit der Seite weg
      BLENDE = ruhig ? 1 : Math.min(1, t / 1.6);
      if (vorlauf) BLENDE = 1;       // sanft einblenden
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      effekt(ruhig ? 0 : dt, ruhig ? 2 : t);
      if (laeuft) id = requestAnimationFrame(bild);
    }
    if (ruhig) { // "Weniger Bewegung": ein stilles Bild, nur bei Scrollen/Größe neu zeichnen
      bild(performance.now());
      var wartet = false;
      var neu = function () { if (wartet) return; wartet = true; requestAnimationFrame(function (j) { wartet = false; bild(j); }); };
      window.addEventListener('scroll', neu, { passive: true }); window.addEventListener('resize', neu);
      return;
    }
    function start() { if (laeuft) return; laeuft = true; letzte = 0; id = requestAnimationFrame(bild); }
    function stop() { laeuft = false; cancelAnimationFrame(id); }
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
    if (!document.hidden) start();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', los);
  else los();
})();
