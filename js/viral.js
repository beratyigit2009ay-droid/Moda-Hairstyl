/* Bewegung auf der Startseite – ruhig und hochwertig:
   Intro-Film, weiches Scrollen (Lenis), Video-Bühne, Überschriften zeilenweise,
   sanfte Bild-Reveals und das Logo in der Einleitung.
   Ohne GSAP oder bei "weniger Bewegung" bleibt alles statisch und sichtbar. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var gsap = window.gsap, ST = window.ScrollTrigger, Split = window.SplitText;
  var loader = document.getElementById('intro');
  var introOn = root.classList.contains('intro-on');

  if (!gsap || !ST || reduce) {
    if (loader) {
      root.classList.remove('intro-on');
      var film = loader.querySelector('.introfilm');
      if (film && film.getAttribute('src')) { film.removeAttribute('src'); try { film.load(); } catch (e) {} }
    }
    document.dispatchEvent(new Event('moda:introend'));
    return;
  }

  gsap.registerPlugin(ST);
  if (Split) gsap.registerPlugin(Split);
  // Einmal abspielen, aber den Auslöser nicht löschen: "once: true" löscht sich beim Laden mitten auf der Seite
  // schon während des Aufbaus und brachte ScrollTrigger durcheinander (Kopfzeile blieb dann unsichtbar).
  var ONCE = 'play none none none';
  root.classList.add('has-gsap');

  /* ---------- Weiches Scrollen ---------- */
  var lenis = null;
  if (window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.11, anchors: { offset: -84 } });
    lenis.on('scroll', ST.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    if (introOn) lenis.stop();
  }

  /* ---------- Video-Bühne: Einstieg ---------- */
  var heroTl = gsap.timeline({ paused: true });
  function buildHero() {
    if (!document.querySelector('.stage')) return;
    heroTl
      .from('.stage__media', { scale: 1.08, duration: 2.4, ease: 'power3.out' }, 0)
      .fromTo('.stage__tab, .stage__tools > *', { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, stagger: 0.07, ease: 'power3.out' }, 0.3)
      .from('.head', { yPercent: -100, autoAlpha: 0, duration: 0.9, ease: 'power3.out', clearProps: 'transform,translate,rotate,scale' }, 0.15); // sonst bleibt das Handy-Menü in der Kopfzeile gefangen
  }

  /* ---------- Logo-Intro ---------- */
  var initDone = false, afterInit = [];
  function whenInit(fn) { if (initDone) fn(); else afterInit.push(fn); }

  function runIntro() {
    var v = loader.querySelector('.introfilm');
    var ended = false, leaving = false, tl = null, waitT = null, stallT = null, nameIn = false;
    var kino = loader.classList.contains('loader--kino');
    var q = function (s) { return loader.querySelectorAll(s); };
    var seam = q('.ik__l--t, .ik__l--b');
    var kinoTl = null;
    // Kino-Intro: Lichtlinie öffnet sich zum Goldrahmen, Wörter leuchten auf, dann das echte Logo (Film: 7 s)
    if (kino) {
      kinoTl = gsap.timeline({ paused: true })
        .to(seam, { scaleX: 1, duration: 0.4, ease: 'power2.out' }, 0)
        .to(q('.ik__bar--t'), { yPercent: -101, duration: 1.5, ease: 'expo.inOut' }, 0.3)
        .to(q('.ik__bar--b'), { yPercent: 101, duration: 1.5, ease: 'expo.inOut' }, 0.3)
        .to(q('.ik__l--t'), { top: '0%', duration: 1.5, ease: 'expo.inOut' }, 0.3)
        .to(q('.ik__l--b'), { top: '100%', duration: 1.5, ease: 'expo.inOut' }, 0.3)
        .to(seam, { boxShadow: '0px 0px 0px 0px rgba(236, 211, 145, 0)', duration: 1.2, ease: 'power1.out' }, 1.0)
        .fromTo(q('.ik__l--l, .ik__l--r'), { scaleY: 0 }, { scaleY: 1, duration: 1.0, ease: 'power3.inOut' }, 1.35)
        .fromTo(v, { scale: 1.1 }, { scale: 1, duration: 7.2, ease: 'power2.out' }, 0.3)
        .set(q('.ik__copy'), { autoAlpha: 1 }, 0.9)
        .fromTo(q('.ik__n'), { autoAlpha: 0, scale: 1.12, filter: 'blur(14px)' },
          { autoAlpha: 1, scale: 1, filter: 'blur(0px)', duration: 1.2, stagger: 0.18, ease: 'power3.out' }, 0.85)
        .fromTo(q('.ik__rule'), { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: 'power3.inOut' }, 1.25)
        .fromTo(q('.ik__w'), { autoAlpha: 0, yPercent: 35, filter: 'blur(12px)' },
          { autoAlpha: 1, yPercent: 0, filter: 'blur(0px)', duration: 0.8, stagger: 0.45, ease: 'power3.out' }, 1.3)
        .fromTo(q('.ik__credit'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8 }, 1.8)
        .to(q('.ik__copy'), { autoAlpha: 0, y: -26, filter: 'blur(10px)', duration: 0.6, ease: 'power2.in' }, 3.45)
        .to(q('.ik__shade'), { opacity: 1, duration: 1.1, ease: 'power1.inOut' }, 3.3)
        .fromTo(q('.ik__ring circle:first-child'), { strokeDashoffset: 610 }, { strokeDashoffset: 0, duration: 1.7, ease: 'power2.inOut' }, 4.0)
        .fromTo(q('.ik__logo'), { autoAlpha: 0, scale: 0.84 }, { autoAlpha: 1, scale: 1, duration: 1.5, ease: 'expo.out' }, 4.1)
        .fromTo(q('.ik__ring2'), { autoAlpha: 0, rotation: -50, transformOrigin: '50% 50%' }, { autoAlpha: 1, rotation: 0, duration: 1.8, ease: 'power3.out' }, 4.35)
        .fromTo(q('.ik__place'), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 1.0, ease: 'power3.out' }, 4.8)
        .fromTo(q('.ik__shine'), { backgroundPosition: '160% 0%' }, { backgroundPosition: '-60% 0%', duration: 1.3, ease: 'power2.inOut' }, 4.95);
    }
    // Während der Film lädt, wächst die Lichtlinie mit (bis 60 %, den Rest macht der Start)
    var lineTw = null;
    function loadLine() {
      if (!kino || !v.duration) return;
      var b = v.buffered;
      var r = b.length ? b.end(b.length - 1) / v.duration : 0;
      if (lineTw) lineTw.kill();
      lineTw = gsap.to(seam, { scaleX: Math.max(0.06, Math.min(1, r) * 0.6), duration: 0.5, ease: 'power2.out' });
    }
    function stopFilm() {
      gsap.ticker.remove(watch);
      clearTimeout(waitT); clearTimeout(stallT);
      if (v) { try { v.pause(); } catch (e) {} }
    }
    function finish() {
      if (ended) return;
      ended = true;
      stopFilm();
      if (kinoTl) kinoTl.kill();
      root.classList.remove('intro-on');
      // Film freigeben, damit er nicht weiter im Hintergrund lädt
      if (v) { v.removeAttribute('src'); try { v.load(); } catch (e) {} }
      if (lenis) lenis.start();
      document.dispatchEvent(new CustomEvent('moda:reveal', { detail: { t: 0 } }));
      ST.refresh();
    }
    // Abbruch (Überspringen, Klick, Escape, Zeitlimit in main.js)
    document.addEventListener('moda:introend', function () {
      if (ended) return;
      if (tl) tl.kill();
      finish();
      whenInit(function () { heroTl.progress(1); });
    });
    // Kurz vor Filmende (Logo steht) fährt der schwarze Vorhang mit dem Film nach oben weg
    function leave() {
      if (leaving || ended) return;
      leaving = true;
      clearTimeout(waitT); clearTimeout(stallT);
      tl = gsap.timeline({ onComplete: finish })
        .to(q('.introskip, .introfilm__name, .ik__credit'), { autoAlpha: 0, duration: 0.35, ease: 'power1.out' }, 0)
        .add(function () { document.dispatchEvent(new CustomEvent('moda:reveal', { detail: { t: 0 } })); }, 0.05)
        .to(loader, { yPercent: -100, duration: 1.0, ease: 'expo.inOut' }, 0.05)
        .add(function () { whenInit(function () { heroTl.play(); }); }, 0.25);
    }
    function watch() {
      if (!v.duration || leaving) return;
      var t = v.currentTime;
      // Schrift und Logo folgen der Filmzeit: hakt der Seitenstart, würde die Animation sonst vorspringen und der Name fehlen
      if (kinoTl && Math.abs(kinoTl.time() - t) > 0.25) kinoTl.time(t);
      // Alter Film, Handy: Name erscheint, sobald das Logo aus dem Lichtblitz kommt
      if (!kino && !nameIn && t > 5.5) {
        nameIn = true;
        gsap.fromTo('.introfilm__name > *', { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.12, ease: 'power3.out' });
      }
      if (t >= v.duration - 0.3) leave();
    }
    if (!v || v.getAttribute('data-skip')) { filmReady(); leave(); return; }

    // Quelle wählt js/intro.js (lädt schon während die Seite aufgebaut wird). Fehlt sie, hier nachholen.
    var kind = v.getAttribute('data-kind') || (window.matchMedia('(max-aspect-ratio: 1/1)').matches ? 'narrow' : 'wide');
    if (!v.getAttribute('src')) {
      v.poster = v.getAttribute(kind === 'narrow' ? 'data-poster-narrow' : 'data-poster');
      v.muted = true; v.preload = 'auto';
      v.setAttribute('data-codec', 'h264');
      v.src = v.getAttribute('data-' + kind);
    }

    // Erst starten, wenn der Film ganz geladen ist und die Seite ihre Startarbeit erledigt hat –
    // so läuft er vom ersten Bild an ohne Hänger. Bis dahin steht das erste Bild (Standbild) da.
    var t0 = Date.now(), started = false, pageReady = false;
    whenInit(function () { pageReady = true; check(); });
    function fullyLoaded() {
      var b = v.buffered;
      return !!(v.duration && b.length && b.end(b.length - 1) >= v.duration - 0.15);
    }
    var filmReadySent = false;
    function filmReady() {
      if (filmReadySent) return;
      filmReadySent = true;
      document.dispatchEvent(new Event('moda:filmready')); // main.js lädt erst jetzt die Filme der Startseite
    }
    function check() {
      if (started || leaving || ended) return;
      loadLine();
      if (fullyLoaded()) filmReady();
      var waited = Date.now() - t0;
      var enough = fullyLoaded() || (waited > 2600 && v.readyState >= 4) || (waited > 4200 && v.readyState >= 3);
      if (pageReady && enough && waited > 300) {
        started = true;
        clearTimeout(waitT);
        gsap.ticker.add(watch);
        if (lineTw) { lineTw.kill(); lineTw = null; } // sonst zieht die Lade-Linie die Öffnung wieder auf 60 % zurück
        if (kinoTl) kinoTl.play();
        var p = v.play();
        if (p && p.catch) p.catch(function (err) { if (!err || err.name !== 'AbortError') leave(); });
      } else if (waited > 6500) {
        filmReady(); leave(); // Netz zu langsam: ohne Film weiter
      }
    }
    ['loadedmetadata', 'progress', 'canplay', 'canplaythrough', 'suspend'].forEach(function (n) { v.addEventListener(n, check); });
    waitT = setInterval(check, 150);

    v.addEventListener('playing', function () {
      clearTimeout(stallT);
      if (kinoTl && started && !ended) kinoTl.play();
    });
    // Hängt der Film trotzdem länger, geht es ohne ihn weiter (die Schrift wartet so lange mit)
    v.addEventListener('waiting', function () {
      clearTimeout(stallT); stallT = setTimeout(leave, 2500);
      if (kinoTl && started && !leaving) kinoTl.pause();
    });
    v.addEventListener('ended', leave);
    v.addEventListener('error', function () {
      // AV1 klappt doch nicht: einmal mit H.264 versuchen
      if (v.getAttribute('data-codec') === 'av1') {
        v.setAttribute('data-codec', 'h264');
        v.src = v.getAttribute('data-' + kind);
        if (started) { var q = v.play(); if (q && q.catch) q.catch(leave); }
      } else { filmReady(); leave(); }
    });
    check();
  }

  /* ---------- Überschriften zeilenweise ---------- */
  function buildSplits() {
    if (!Split) return;
    document.querySelectorAll('main h1[data-split], main h2[data-split]').forEach(function (el) {
      Split.create(el, {
        type: 'lines', mask: 'lines', linesClass: 'ln', autoSplit: true,
        onSplit: function (self) {
          return gsap.from(self.lines, {
            yPercent: 105, duration: 1.0, stagger: 0.07, ease: 'power4.out',
            scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: ONCE }
          });
        }
      });
    });
  }

  /* ---------- Bilder: sanft aufziehen, leicht mitbewegen ---------- */
  function buildReveals() {
    gsap.utils.toArray('[data-reveal]').forEach(function (el) {
      var media = el.tagName === 'IMG' ? null : el.querySelector('img, video');
      // Danach den Zuschnitt entfernen, damit der Rahmen um das Bild sichtbar wird (fährt per CSS weich auf),
      // und die Skalierung am Bild löschen, damit der leichte Zoom beim Drüberfahren (CSS) greift
      var tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: 'top 90%', toggleActions: ONCE },
        onComplete: function () {
          gsap.set(el, { clearProps: 'clipPath' });
          if (media) gsap.set(media, { clearProps: 'transform,translate,rotate,scale' });
          el.classList.add('fr-on');
        }
      });
      tl.fromTo(el, { clipPath: 'inset(12% 0% 0% 0%)', autoAlpha: 0 }, { clipPath: 'inset(0% 0% 0% 0%)', autoAlpha: 1, duration: 1.2, ease: 'power3.out' });
      if (media) tl.fromTo(media, { scale: 1.12 }, { scale: 1, duration: 1.6, ease: 'power3.out' }, 0);
    });
    // Logo in der Einleitung
    if (document.getElementById('badge')) {
      gsap.timeline({ scrollTrigger: { trigger: '#badge', start: 'top 85%', toggleActions: ONCE } })
        .from('#badge', { scale: 0.86, autoAlpha: 0, duration: 1.6, ease: 'power3.out' })
        .from('#badge .badge__ring', { scale: 1.12, autoAlpha: 0, duration: 1.4, ease: 'power3.out' }, 0.1);
    }
    // Video-Bühne beim Wegscrollen: Film bleibt leicht zurück, Leiste blendet aus
    if (document.querySelector('.stage')) {
      gsap.to('.stage__media', { yPercent: 16, ease: 'none', scrollTrigger: { trigger: '.stage', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.stage__bar', { autoAlpha: 0, yPercent: -30, ease: 'none', scrollTrigger: { trigger: '.stage', start: 'top top', end: '50% top', scrub: true } });
    }
  }

  function init() {
    // Geht ein Teil schief, laufen die übrigen trotzdem (sonst bleiben Kopfzeile und Knöpfe versteckt)
    [buildHero, buildSplits, buildReveals].forEach(function (fn) {
      try { fn(); } catch (e) { if (window.console) console.warn('viral.js', e); }
    });
    try { ST.refresh(); } catch (e) {}
    initDone = true;
    afterInit.splice(0).forEach(function (fn) { fn(); });
    if (!(introOn && loader)) heroTl.play();
  }

  if (introOn && loader) runIntro();

  // Erst teilen, wenn die Schriften geladen sind, sonst stimmen die Zeilen nicht.
  var fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  Promise.race([fontsReady, new Promise(function (r) { setTimeout(r, 1500); })]).then(init);
})();
