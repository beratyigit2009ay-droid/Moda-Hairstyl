(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  /* Intro: Überspringen per Knopf, Klick oder Escape */
  var intro = document.getElementById('intro');
  function endIntro() {
    if (!root.classList.contains('intro-on')) return;
    root.classList.remove('intro-on');
    // js/viral.js startet daraufhin weiches Scrollen und den Einstieg der Video-Bühne
    document.dispatchEvent(new Event('moda:introend'));
  }
  if (intro && root.classList.contains('intro-on')) {
    intro.addEventListener('click', endIntro);
    var skip = document.getElementById('introskip');
    if (skip) {
      skip.addEventListener('click', endIntro);
      skip.focus({ preventScroll: true });
    }
    document.addEventListener('keydown', function onKey(e) {
      if (e.key === 'Escape') { endIntro(); document.removeEventListener('keydown', onKey); }
    });
    // Sicherheitsnetz: Film (8 s) + Laden + Vorhang; js/viral.js beendet das Intro normalerweise selbst
    setTimeout(endIntro, 18000);
  }

  /* Seitenwechsel: roter Vorhang fährt hoch, dann wird die neue Seite geladen */
  if (!reduce) {
    document.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a[href]') : null;
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if ((a.target && a.target !== '_self') || a.hasAttribute('download')) return;
      var url;
      try { url = new URL(a.getAttribute('href'), location.href); } catch (err) { return; }
      if (url.origin !== location.origin || !/(\.html|\/)$/.test(url.pathname)) return;
      if (url.pathname === location.pathname) return; // Sprung innerhalb der Seite
      e.preventDefault();
      try { sessionStorage.setItem('moda-wipe', '1'); } catch (err) {}
      var w = document.createElement('div');
      w.className = 'pagewipe';
      w.setAttribute('aria-hidden', 'true');
      document.body.appendChild(w);
      var gone = false;
      var go = function () { if (!gone) { gone = true; location.href = url.href; } };
      w.addEventListener('animationend', go);
      setTimeout(go, 750);
    });
    // Ankommender Vorhang: sicherheitshalber nach der Animation ganz entfernen
    if (root.classList.contains('wipe-in')) setTimeout(function () { root.classList.remove('wipe-in'); }, 1400);
    // Zurück-Taste: Vorhang aus dem Zwischenspeicher entfernen
    window.addEventListener('pageshow', function (e) {
      if (!e.persisted) return;
      var w = document.querySelector('.pagewipe');
      if (w) w.remove();
    });
  }

  /* Kopfzeile wird beim Scrollen fest */
  var head = document.getElementById('head');
  if (head && !head.classList.contains('head--static')) {
    var onScroll = function () { head.classList.toggle('is-solid', window.scrollY > 24); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* Mobiles Menü */
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    head.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.querySelector('.sr').textContent = open ? 'Menü schließen' : 'Menü';
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (burger && nav && head) {
    burger.addEventListener('click', function () {
      setMenu(burger.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        burger.focus();
      }
    });
    // Wird das Fenster breit, verschwindet das Handy-Menü: Sperre wieder lösen
    var wideMQ = window.matchMedia('(min-width: 1101px)');
    if (wideMQ.addEventListener) wideMQ.addEventListener('change', function () { if (wideMQ.matches) setMenu(false); });
  }

  /* Videos: passende Datei für Handy (hochkant) oder Computer (quer) */
  var narrowMQ = window.matchMedia('(max-aspect-ratio: 1/1)');
  // 4K-Film nur für große Bildschirme (ab 2400 echten Pixeln Breite), Browser mit AV1 und ohne Datensparmodus
  var uhdOK = (function () {
    try {
      var c = navigator.connection;
      if (c && (c.saveData || /(^|-)2g|3g/.test(c.effectiveType || ''))) return false;
      var px = Math.max(screen.width, screen.height) * (window.devicePixelRatio || 1);
      return px >= 2400 && !!document.createElement('video').canPlayType('video/mp4; codecs="av01.0.12M.08"');
    } catch (e) { return false; }
  })();
  function pickSource(v) {
    var n = narrowMQ.matches;
    var src = (n && v.getAttribute('data-narrow')) || (!n && uhdOK && v.getAttribute('data-uhd')) || v.getAttribute('data-wide');
    var poster = (n && v.getAttribute('data-poster-narrow')) || v.getAttribute('data-poster');
    if (poster && v.getAttribute('poster') !== poster) v.setAttribute('poster', poster);
    if (src && v.getAttribute('src') !== src) { v.setAttribute('src', src); return true; }
    return false;
  }
  function tryPlay(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }

  /* Video-Bühne oben: Herren und Damen im Wechsel */
  var stage = document.querySelector('.stage');
  if (stage) {
    var vids = Array.prototype.slice.call(stage.querySelectorAll('.stage__video'));
    var tabs = Array.prototype.slice.call(stage.querySelectorAll('.stage__tab'));
    var vidbtn = document.getElementById('vidbtn');
    var cur = 0, userPaused = reduce, inView = true, started = false;
    // Mit Intro: die großen Filme erst laden, wenn der Intro-Film fertig geladen ist (sonst teilen sie sich das Netz und das Intro hängt)
    var srcsSet = false;
    var setSrcs = function () { if (srcsSet) return; srcsSet = true; vids.forEach(pickSource); };
    if (root.classList.contains('intro-on')) {
      ['moda:filmready', 'moda:reveal', 'moda:introend'].forEach(function (n) { document.addEventListener(n, setSrcs); });
    } else setSrcs();

    var bars = tabs.map(function (t) { return t.querySelector('.stage__prog i'); });
    var setBar = function (i, p) { if (bars[i]) bars[i].style.transform = 'scaleX(' + clamp01(p).toFixed(4) + ')'; };
    (function loop() {
      var v = vids[cur];
      if (inView && v && v.duration) setBar(cur, v.currentTime / v.duration);
      requestAnimationFrame(loop);
    })();

    var playCurrent = function () {
      if (!started || userPaused || !inView) return;
      tryPlay(vids[cur]);
    };
    var show = function (i) {
      if (i === cur) return;
      var prev = vids[cur], next = vids[i];
      vids.forEach(function (v) { v.classList.remove('is-prev'); });
      prev.classList.remove('is-on');
      prev.classList.add('is-prev');
      next.preload = 'auto';
      try { next.currentTime = 0; } catch (e) {}
      next.classList.add('is-on');
      tabs.forEach(function (t, k) { t.classList.toggle('is-on', k === i); t.setAttribute('aria-selected', String(k === i)); });
      setBar(i, 0);
      cur = i;
      playCurrent();
      setTimeout(function () {
        if (vids[cur] !== prev) { prev.pause(); prev.classList.remove('is-prev'); setBar(vids.indexOf(prev), 0); }
      }, 1150);
    };
    vids.forEach(function (v, i) {
      v.addEventListener('ended', function () { if (i === cur) show((cur + 1) % vids.length); });
    });
    // Das zweite Video vorladen, sobald das erste läuft
    vids[0].addEventListener('playing', function () { if (vids[1]) vids[1].preload = 'auto'; }, { once: true });
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(i); });
      t.addEventListener('mouseenter', function () { if (window.matchMedia('(hover: hover)').matches) show(i); });
    });
    if (vidbtn) {
      if (userPaused) { vidbtn.textContent = 'Video abspielen'; vidbtn.setAttribute('aria-pressed', 'true'); }
      vidbtn.addEventListener('click', function () {
        userPaused = !userPaused;
        vidbtn.textContent = userPaused ? 'Video abspielen' : 'Video anhalten';
        vidbtn.setAttribute('aria-pressed', String(userPaused));
        if (userPaused) vids[cur].pause(); else playCurrent();
      });
    }
    if ('IntersectionObserver' in window) {
      var stageIO = new IntersectionObserver(function (en) {
        inView = en[0].isIntersecting;
        if (inView) playCurrent(); else vids[cur].pause();
      });
      stageIO.observe(stage);
    }
    if (narrowMQ.addEventListener) narrowMQ.addEventListener('change', function () {
      if (!srcsSet) return;
      vids.forEach(function (v) { if (pickSource(v) && v === vids[cur]) playCurrent(); });
    });
    // Mit Intro: erst starten, wenn der Vorhang die Seite freigibt
    var go = function () {
      if (started) return;
      started = true;
      setSrcs();
      try { vids[cur].currentTime = 0; } catch (err) {}
      playCurrent();
      stage.classList.add('is-cine');
    };
    if (root.classList.contains('intro-on')) {
      document.addEventListener('moda:reveal', go);
      document.addEventListener('moda:introend', go);
    } else go();
  }

  /* Logo: kippt leicht mit der Maus (3D) */
  var badge = document.getElementById('badge');
  if (badge && !reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var tilted = [badge.querySelector('.badge__img'), badge.querySelector('.badge__shine')].filter(Boolean);
    badge.addEventListener('pointermove', function (e) {
      var r = badge.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      var t = 'rotateY(' + (x * 18).toFixed(2) + 'deg) rotateX(' + (y * -18).toFixed(2) + 'deg) scale(1.03)';
      tilted.forEach(function (el) { el.style.transform = t; });
    });
    badge.addEventListener('pointerleave', function () { tilted.forEach(function (el) { el.style.transform = ''; }); });
  }

  /* Videos in den Bereichen: laden und spielen erst, wenn sie im Bild sind */
  var clips = document.querySelectorAll('.clipvid');
  var cutsPaused = reduce; // Haarschnitt-Videos: bei „weniger Bewegung“ erst auf Knopfdruck
  if (clips.length && 'IntersectionObserver' in window) {
    var clipIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting) {
          pickSource(v);
          if (cutsPaused && v.closest('.cuts')) return;
          if (!reduce || v.closest('.cuts')) tryPlay(v);
        } else if (!v.paused) v.pause();
      });
    }, { rootMargin: '200px 0px' });
    clips.forEach(function (v) { clipIO.observe(v); });
  } else {
    clips.forEach(function (v) { pickSource(v); });
  }
  var cutsBtns = document.querySelectorAll('.cuts__btn'); // je ein Knopf bei Damen und Herren, beide schalten alle Videos
  if (cutsBtns.length) {
    var cutVids = document.querySelectorAll('.cuts .clipvid');
    var cutsLabel = function () { cutsBtns.forEach(function (b) { b.textContent = cutsPaused ? 'Videos abspielen' : 'Videos anhalten'; }); };
    cutsLabel();
    cutsBtns.forEach(function (b) { b.addEventListener('click', function () {
      cutsPaused = !cutsPaused;
      cutsLabel();
      cutVids.forEach(function (v) {
        if (cutsPaused) { v.pause(); return; }
        var r = v.getBoundingClientRect();
        if (r.right > 0 && r.left < window.innerWidth && r.bottom > 0 && r.top < window.innerHeight) { pickSource(v); tryPlay(v); }
      });
    }); });
  }

  /* Einblenden beim Scrollen */
  var revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); revealIO.unobserve(en.target); }
      });
    }, window.matchMedia('(max-width: 760px)').matches ? { threshold: 0, rootMargin: '0px 0px -50px 0px' } : { threshold: 0.15 }); // Handy: lange Listen sofort zeigen, sonst bleibt der Bildschirm kurz leer
    revealItems.forEach(function (el) { revealIO.observe(el); });
  } else {
    revealItems.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* Leitsatz: Wörter leuchten beim Scrollen nacheinander auf; Ablauf: Linie füllt sich */
  var statement = document.getElementById('statement');
  var words = [];
  if (statement && !reduce) {
    var text = statement.textContent.trim();
    statement.setAttribute('aria-label', text);
    statement.textContent = '';
    text.split(/\s+/).forEach(function (w, i) {
      var s = document.createElement('span');
      s.className = 'w';
      s.setAttribute('aria-hidden', 'true');
      s.textContent = w;
      if (i) statement.appendChild(document.createTextNode(' '));
      statement.appendChild(s);
      words.push(s);
    });
  }
  var flow = document.getElementById('flow');
  var flowSteps = flow ? flow.querySelectorAll('.flow__step') : [];
  var ticking = false;
  function update() {
    ticking = false;
    var vh = window.innerHeight;
    if (words.length) {
      var sr = statement.getBoundingClientRect();
      var lit = clamp01((vh * 0.82 - sr.top) / (sr.height + vh * 0.36)) * (words.length + 1);
      for (var i = 0; i < words.length; i++) words[i].classList.toggle('on', i < lit);
    }
    if (flow) {
      var fr = flow.getBoundingClientRect();
      var fp = reduce ? 1 : clamp01((vh * 0.78 - fr.top) / (fr.height + vh * 0.18));
      flow.style.setProperty('--p', fp.toFixed(3));
      for (var k = 0; k < flowSteps.length; k++) {
        flowSteps[k].classList.toggle('is-on', fp >= (k + 0.35) / flowSteps.length);
      }
    }
  }
  function requestUpdate() {
    if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
  }
  if (words.length || flow) {
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    update();
  }

  /* Galerie und Produkte: Bild groß ansehen (Lightbox mit Pfeiltasten und Wischen) */
  var lb = document.getElementById('lightbox');
  var galItems = [].slice.call(document.querySelectorAll('#gal .gal__btn, [data-lb] [data-full]'));
  if (galItems.length && lb && typeof lb.showModal === 'function') {
    var lbImg = lb.querySelector('.lightbox__img'), lbCap = lb.querySelector('.lightbox__cap');
    var at = 0, lastFocus = null, allItems = galItems;
    var showItem = function (i) {
      at = (i + galItems.length) % galItems.length;
      var b = galItems[at], img = b.querySelector('img');
      lbImg.src = b.getAttribute('data-full');
      lbImg.alt = img ? img.alt : '';
      lbCap.textContent = b.getAttribute('data-cap') || '';
      // Nachbarbilder vorladen, damit Blättern ohne Warten geht
      [at - 1, at + 1].forEach(function (n) {
        var nb = galItems[(n + galItems.length) % galItems.length];
        var pre = new Image(); pre.decoding = 'async'; pre.src = nb.getAttribute('data-full');
      });
    };
    allItems.forEach(function (b) {
      b.addEventListener('click', function () {
        lastFocus = b;
        // Blättern bleibt im eigenen Bereich (Galerie, Damen oder Herren)
        var area = b.closest('#gal, [data-lb]');
        galItems = allItems.filter(function (x) { return area.contains(x); });
        showItem(galItems.indexOf(b));
        lb.showModal();
        root.classList.add('lb-open');
      });
    });
    lb.addEventListener('close', function () { root.classList.remove('lb-open'); if (lastFocus) lastFocus.focus(); });
    lb.addEventListener('click', function (e) {
      if (e.target === lb || e.target.closest('[data-close]')) lb.close();
      else if (e.target.closest('[data-prev]')) showItem(at - 1);
      else if (e.target.closest('[data-next]')) showItem(at + 1);
    });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') showItem(at - 1);
      if (e.key === 'ArrowRight') showItem(at + 1);
    });
    var sx = null;
    lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50) showItem(at + (dx < 0 ? 1 : -1));
      sx = null;
    });
  }

  /* Karte: Google Maps erst nach Klick laden (Datenschutz) */
  var mapBtn = document.getElementById('mapload');
  if (mapBtn) {
    mapBtn.addEventListener('click', function () {
      var box = document.getElementById('map');
      if (box.classList.contains('is-loaded')) return;
      var f = document.createElement('iframe');
      f.src = 'https://www.google.com/maps?q=Moda+Hair+Style,+Fraunhoferstra%C3%9Fe+8,+87700+Memmingen&output=embed';
      f.title = 'Karte: Moda Hair Style, Fraunhoferstraße 8, 87700 Memmingen';
      f.loading = 'lazy';
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      f.className = 'map__frame';
      box.appendChild(f);
      box.classList.add('is-loaded');
    });
  }

  /* Handy: Leiste mit Anrufen und Route, sobald der große Anruf-Knopf oben aus dem Bild ist (nie zwei Anruf-Knöpfe übereinander) */
  var actionbar = document.getElementById('actionbar');
  if (actionbar) {
    if (stage && 'IntersectionObserver' in window) {
      var barIO = new IntersectionObserver(function (en) {
        root.classList.toggle('show-actions', !en[0].isIntersecting);
      }, { rootMargin: '-84px 0px 100000px 0px' }); // alles unterhalb zählt als „noch nicht vorbei“
      barIO.observe(document.querySelector('.opener .cta-row') || stage);
    } else {
      root.classList.add('show-actions');
    }
  }

  /* Vorher-Nachher-Regler (wird aktiv, sobald echte Bilder eingesetzt sind) */
  document.querySelectorAll('[data-ba]').forEach(function (ba) {
    var range = ba.querySelector('.ba__range');
    if (!range) return;
    var set = function () { ba.style.setProperty('--pos', range.value + '%'); };
    range.addEventListener('input', set);
    set();
  });

  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* Goldene Linie ganz oben: zeigt, wie weit man auf der Seite ist */
  var progBar = document.createElement('div');
  progBar.className = 'scrollbar';
  progBar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(progBar);
  var progBusy = false;
  var progSet = function () {
    progBusy = false;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    progBar.style.transform = 'scaleX(' + (max > 0 ? clamp01(window.scrollY / max) : 0).toFixed(4) + ')';
  };
  var progAsk = function () { if (!progBusy) { progBusy = true; requestAnimationFrame(progSet); } };
  window.addEventListener('scroll', progAsk, { passive: true });
  window.addEventListener('resize', progAsk);
  progSet();

  var canIO = 'IntersectionObserver' in window;

  /* Schnittlinie und Laufband anhalten, solange sie nicht zu sehen sind */
  if (canIO) {
    var offIO = new IntersectionObserver(function (list) {
      list.forEach(function (en) { en.target.classList.toggle('is-off', !en.isIntersecting); });
    }, { rootMargin: '120px 0px' });
    document.querySelectorAll('.ticker, .snipline').forEach(function (el) { offIO.observe(el); });
  }

  /* Echte Zahlen (4,7 und 217) zählen einmal hoch, wenn sie ins Bild kommen; der Endwert steht schon im HTML */
  var counts = document.querySelectorAll('[data-count]');
  if (counts.length && canIO && !reduce) {
    var runCount = function (el) {
      var txt = el.textContent.trim();
      var dec = (txt.split(',')[1] || '').length;
      var end = parseFloat(txt.replace(',', '.'));
      if (isNaN(end)) return;
      var t0 = null;
      var step = function (t) {
        if (t0 === null) t0 = t;
        var p = clamp01((t - t0) / 1600);
        var v = end * (1 - Math.pow(1 - p, 3));
        el.textContent = p < 1 ? v.toFixed(dec).replace('.', ',') : txt;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    var countIO = new IntersectionObserver(function (list) {
      list.forEach(function (en) {
        if (!en.isIntersecting) return;
        countIO.unobserve(en.target);
        runCount(en.target);
      });
    }, { threshold: 0.6 });
    counts.forEach(function (el) { countIO.observe(el); });
  }

  /* Nur mit Maus: goldener Lichtkegel in den dunklen Bereichen, Galerie-Bilder kippen leicht mit */
  var finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* Scheren-Mauszeiger schneidet beim Klicken (Bild dafür in css/style.css) */
  if (finePointer) {
    var snipOff = function () { root.classList.remove('is-snip'); };
    window.addEventListener('pointerdown', function () { root.classList.add('is-snip'); }, { passive: true });
    window.addEventListener('pointerup', snipOff, { passive: true });
    window.addEventListener('pointercancel', snipOff, { passive: true });
    window.addEventListener('blur', snipOff);
  }
  if (finePointer && !reduce) {
    document.querySelectorAll('.reviews, .outro').forEach(function (sec) {
      sec.addEventListener('pointermove', function (e) {
        var r = sec.getBoundingClientRect();
        sec.style.setProperty('--mx', Math.round(e.clientX - r.left) + 'px');
        sec.style.setProperty('--my', Math.round(e.clientY - r.top) + 'px');
        sec.classList.add('is-spot');
      });
      sec.addEventListener('pointerleave', function () { sec.classList.remove('is-spot'); });
    });
    document.querySelectorAll('.gal__btn').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = 'perspective(900px) rotateX(' + (-y * 7).toFixed(2) + 'deg) rotateY(' + (x * 7).toFixed(2) + 'deg)';
      });
      card.addEventListener('pointerleave', function () { card.style.transform = ''; });
    });
  }
})();
