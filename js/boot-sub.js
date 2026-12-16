// Unterseiten: aktiviert die JS-Stile (kein Intro) und den roten Vorhang nach einem Seitenwechsel.
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  try {
    if (sessionStorage.getItem('moda-wipe') === '1') {
      sessionStorage.removeItem('moda-wipe');
      if (!reduce) root.classList.add('wipe-in');
    }
  } catch (e) {}
})();
