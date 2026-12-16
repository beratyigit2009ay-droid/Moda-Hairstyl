/* Steht direkt hinter dem Intro-Block und läuft vor allen anderen Skripten:
   Der Intro-Film fängt sofort an zu laden (vor Herren-Film, Bildern usw.), damit er ohne Hänger startet.
   AV1 (halbe Dateigröße) nur, wenn das Gerät es mit Hardware abspielt – sonst H.264, das überall flüssig läuft.
   Gestartet wird der Film in js/viral.js, sobald er geladen ist. */
(function () {
  'use strict';
  var root = document.documentElement;
  var v = document.querySelector('#intro .introfilm');
  if (!v || !root.classList.contains('intro-on')) return;

  // Datensparmodus oder sehr langsames Netz: kein Film
  var c = navigator.connection;
  if (c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || ''))) { v.setAttribute('data-skip', '1'); return; }

  var narrow = window.matchMedia('(max-aspect-ratio: 1/1)').matches;
  var kind = narrow ? 'narrow' : 'wide';
  var kino = !!v.closest('.loader--kino');
  v.setAttribute('data-kind', kind);
  // Kino-Intro: der schwarze Vorhang deckt das Standbild ab – also gar nicht erst laden, der Film kommt schneller
  if (!kino) v.poster = v.getAttribute(narrow ? 'data-poster-narrow' : 'data-poster');
  v.muted = true;
  v.preload = 'auto';

  var done = false;
  function start(av1) {
    if (done) return;
    done = true;
    v.setAttribute('data-codec', av1 ? 'av1' : 'h264');
    v.src = v.getAttribute('data-' + kind + (av1 ? '-av1' : ''));
  }
  var mc = navigator.mediaCapabilities;
  // Keine AV1-Fassung vorhanden (Kino-Intro ist klein genug als H.264): direkt laden
  if (!v.hasAttribute('data-' + kind + '-av1') || !mc || !mc.decodingInfo) { start(false); return; }
  try {
    mc.decodingInfo({
      type: 'file',
      video: { contentType: 'video/mp4; codecs="av01.0.08M.10"', width: narrow ? 1080 : 1920, height: 1080, bitrate: 4500000, framerate: 24 }
    }).then(function (r) { start(!!(r && r.supported && r.smooth && r.powerEfficient)); }, function () { start(false); });
  } catch (e) { start(false); }
  // Antwortet die Abfrage nicht schnell, sofort H.264 laden
  setTimeout(function () { start(false); }, 250);
})();
