// Läuft vor dem ersten Rendern: aktiviert JS-Stile und das Intro (einmal pro Sitzung).
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  var seen = false;
  try { seen = sessionStorage.getItem('moda-intro') === '1'; } catch (e) {}
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!seen && !reduce && !location.hash) {
    root.classList.add('intro-on');
    try { sessionStorage.setItem('moda-intro', '1'); } catch (e) {}
  }
  // Nach einem Seitenwechsel: roter Vorhang fährt weg
  try {
    if (sessionStorage.getItem('moda-wipe') === '1') {
      sessionStorage.removeItem('moda-wipe');
      if (!reduce && !root.classList.contains('intro-on')) root.classList.add('wipe-in');
    }
  } catch (e) {}
})();
