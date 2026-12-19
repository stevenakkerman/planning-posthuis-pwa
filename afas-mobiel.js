/*
 * Planning Posthuis lokale app — AFAS-hulp op smalle schermen, ALLEEN in de app-build.
 * De tabellen "afas-lijn" (één regel per in te voeren regel, veel kolommen) vragen op de telefoon horizontaal scrollen.
 * In de native app krijgt elke cel het label van zijn kolomkop (data-label); app-stijl.css maakt van elke rij een compact
 * kaartje met de velden onder elkaar. De webapp (Apps Script) blijft ongewijzigd: dit bestand zit alleen in de app-bundel.
 */
(function () {
  'use strict';
  function labelTabellen(wortel) {
    var tabellen = (wortel || document).querySelectorAll('table.afas-lijn');
    [].forEach.call(tabellen, function (t) {
      var koppen = [].map.call(t.querySelectorAll('thead th'), function (th) { return (th.textContent || '').trim(); });
      [].forEach.call(t.querySelectorAll('tbody tr'), function (tr) {
        var cellen = tr.children, kol = 0;
        [].forEach.call(cellen, function (td) {
          var span = parseInt(td.getAttribute('colspan') || '1', 10) || 1;
          var label = koppen[kol] || '';
          if (label === '✓') label = '';
          if (td.getAttribute('data-label') !== label) td.setAttribute('data-label', label);
          kol += span;
        });
      });
    });
  }
  function start() {
    if (!document.documentElement.classList.contains('pp-native')) return; // alleen native app
    var gepland = false;
    function plan() { if (gepland) return; gepland = true; requestAnimationFrame(function () { gepland = false; labelTabellen(document); }); }
    new MutationObserver(plan).observe(document.body, { childList: true, subtree: true });
    labelTabellen(document);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.PP_AFAS_MOBIEL = { labelTabellen: labelTabellen };
})();
